"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { normalizeWa } from "@/lib/wa";
import { Price } from "@/models/Price";
import { Buyer } from "@/models/Buyer";
import { SubscriptionPackage } from "@/models/SubscriptionPackage";
import { FarmerSubscription } from "@/models/FarmerSubscription";
import { MarketListing } from "@/models/MarketListing";

export type ActionResult = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
};

async function getUser() {
  const session = await auth();
  return (session?.user as { name?: string | null; role?: string } | undefined) ?? null;
}

const priceSchema = z
  .object({
    commodity: z.string().trim().min(2, "Nama komoditas wajib diisi"),
    category: z.enum(["padi-beras", "hortikultura", "palawija"], {
      message: "Pilih kategori",
    }),
    region: z.string().trim().min(2, "Wilayah wajib diisi"),
    market: z.string().trim().min(2, "Pasar acuan wajib diisi"),
    unit: z.string().trim().min(1, "Satuan wajib diisi"),
    source: z.string().trim().min(2, "Sumber data wajib diisi"),
    pic: z.string().trim().min(2, "Nama penanggung jawab wajib diisi"),
    isAvailable: z.boolean(),
    price: z.number().min(0, "Harga tidak boleh negatif").optional(),
  })
  .refine((d) => !d.isAvailable || d.price !== undefined, {
    message: "Harga wajib diisi (atau tandai data tidak tersedia)",
    path: ["price"],
  });

export async function savePrice(fd: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };

  const id = String(fd.get("id") ?? "").trim();
  if (id && !isValidObjectId(id)) return { ok: false, message: "ID harga tidak valid." };

  const rawPrice = String(fd.get("price") ?? "").trim();
  const parsed = priceSchema.safeParse({
    commodity: fd.get("commodity"),
    category: fd.get("category"),
    region: fd.get("region"),
    market: fd.get("market"),
    unit: fd.get("unit"),
    source: fd.get("source"),
    pic: fd.get("pic"),
    isAvailable: fd.get("unavailable") !== "on",
    price: rawPrice === "" ? undefined : Number(rawPrice),
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, message: "Periksa kembali isian Anda.", errors };
  }

  const d = parsed.data;
  const data = {
    commodity: d.commodity,
    category: d.category,
    region: d.region,
    market: d.market,
    unit: d.unit,
    isAvailable: d.isAvailable,
    price: d.isAvailable ? d.price : undefined,
    source: d.source,
    pic: d.pic,
    priceDate: new Date(),
  };

  try {
    await connectDB();
    const existing = id
      ? await Price.findById(id)
      : await Price.findOne({
          commodity: d.commodity,
          region: d.region,
          market: d.market,
        });

    if (id && !existing) return { ok: false, message: "Data harga tidak ditemukan." };

    const duplicate = await Price.findOne({
      commodity: d.commodity,
      region: d.region,
      market: d.market,
      ...(existing ? { _id: { $ne: existing._id } } : {}),
    });
    if (duplicate) {
      return {
        ok: false,
        message: "Harga untuk komoditas, wilayah, dan pasar tersebut sudah ada.",
      };
    }

    if (existing) {
      existing.set(data);
      await existing.save();
    } else {
      await Price.create(data);
    }
  } catch (error) {
    console.error("Gagal menyimpan harga:", error);
    return { ok: false, message: "Gagal menyimpan data harga. Silakan coba lagi." };
  }

  revalidatePricePaths();
  return {
    ok: true,
    message: d.isAvailable
      ? "Harga tersimpan."
      : "Ditandai tidak tersedia. Tidak ada harga yang ditampilkan.",
  };
}

export async function deletePrice(id: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh menghapus data harga." };
  }
  if (!isValidObjectId(id)) return { ok: false, message: "ID harga tidak valid." };

  try {
    await connectDB();
    const deleted = await Price.findByIdAndDelete(id);
    if (!deleted) return { ok: false, message: "Data harga tidak ditemukan." };
  } catch (error) {
    console.error("Gagal menghapus harga:", error);
    return { ok: false, message: "Gagal menghapus data harga. Silakan coba lagi." };
  }

  revalidatePricePaths();
  return { ok: true, message: "Data harga berhasil dihapus." };
}

const buyerSchema = z.object({
  name: z.string().trim().min(2, "Nama mitra wajib diisi"),
  region: z.string().trim().min(2, "Wilayah wajib diisi"),
  address: z.string().trim().min(5, "Alamat wajib diisi"),
  commodities: z.array(z.string().trim().min(2)).max(30, "Maksimal 30 komoditas"),
  minVolumeKg: z.number().finite().min(0, "Volume minimum tidak boleh negatif"),
  operatingHours: z.string().trim().max(100, "Jam operasional terlalu panjang"),
  whatsapp: z.string().regex(/^62\d{8,13}$/, "Nomor WhatsApp tidak valid"),
});

export async function saveBuyer(fd: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh mengelola data mitra." };
  }

  const id = String(fd.get("id") ?? "").trim();
  if (id && !isValidObjectId(id)) return { ok: false, message: "ID mitra tidak valid." };
  const rawVolume = String(fd.get("minVolumeKg") ?? "").trim();
  const commodities = String(fd.get("commodities") ?? "")
    .split(/[,\n]/)
    .map((commodity) => commodity.trim())
    .filter(Boolean);
  const parsed = buyerSchema.safeParse({
    name: fd.get("name"),
    region: fd.get("region"),
    address: fd.get("address"),
    commodities: [...new Set(commodities)],
    minVolumeKg: rawVolume === "" ? 0 : Number(rawVolume),
    operatingHours: fd.get("operatingHours") ?? "",
    whatsapp: normalizeWa(String(fd.get("whatsapp") ?? "")),
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, message: "Periksa kembali isian mitra.", errors };
  }

  try {
    await connectDB();
    const buyer = id ? await Buyer.findById(id) : new Buyer({ status: "pending" });
    if (!buyer) return { ok: false, message: "Mitra tidak ditemukan." };

    buyer.set(parsed.data);
    await buyer.save();
  } catch (error) {
    console.error("Gagal menyimpan mitra:", error);
    return { ok: false, message: "Gagal menyimpan data mitra. Silakan coba lagi." };
  }

  revalidateBuyerPaths();
  return { ok: true, message: id ? "Data mitra berhasil diperbarui." : "Mitra berhasil ditambahkan." };
}

export async function deleteBuyer(id: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh menghapus data mitra." };
  }
  if (!isValidObjectId(id)) return { ok: false, message: "ID mitra tidak valid." };

  try {
    await connectDB();
    const deleted = await Buyer.findByIdAndDelete(id);
    if (!deleted) return { ok: false, message: "Mitra tidak ditemukan." };
  } catch (error) {
    console.error("Gagal menghapus mitra:", error);
    return { ok: false, message: "Gagal menghapus data mitra. Silakan coba lagi." };
  }

  revalidateBuyerPaths();
  return { ok: true, message: "Data mitra berhasil dihapus." };
}

function revalidatePricePaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/harga");
  revalidatePath("/");
  revalidatePath("/harga");
  revalidatePath("/bandingkan");
}

function revalidateBuyerPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/verifikasi");
  revalidatePath("/admin/mitra");
  revalidatePath("/");
  revalidatePath("/mitra");
}

export async function approveBuyer(input: {
  id: string;
  identityValid: boolean;
  warehouseConfirmed: boolean;
  waActive: boolean;
}): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh memverifikasi mitra." };
  }
  if (!isValidObjectId(input.id)) return { ok: false, message: "ID mitra tidak valid." };

  if (!(input.identityValid === true && input.warehouseConfirmed === true && input.waActive === true)) {
    return { ok: false, message: "Ketiga poin validasi harus tercentang." };
  }

  try {
    await connectDB();
    const buyer = await Buyer.findById(input.id);
    if (!buyer) return { ok: false, message: "Mitra tidak ditemukan." };

    buyer.checks.identityValid = true;
    buyer.checks.warehouseConfirmed = true;
    buyer.checks.waActive = true;
    buyer.status = "verified";
    buyer.rejectNote = "";
    await buyer.save();
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Gagal menyetujui mitra." };
  }

  revalidateBuyerPaths();
  return { ok: true, message: "Mitra disetujui dan ditayangkan." };
}

export async function rejectBuyer(input: { id: string; note: string }): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh memverifikasi mitra." };
  }
  if (!isValidObjectId(input.id)) return { ok: false, message: "ID mitra tidak valid." };

  try {
    await connectDB();
    const buyer = await Buyer.findById(input.id);
    if (!buyer) return { ok: false, message: "Mitra tidak ditemukan." };

    buyer.status = "rejected";
    buyer.rejectNote = String(input.note ?? "").trim().slice(0, 300);
    await buyer.save();
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Gagal menolak mitra." };
  }

  revalidatePath("/admin/verifikasi");
  return { ok: true, message: "Mitra ditolak." };
}

const subscriptionPackageSchema = z.object({
  name: z.string().trim().min(2, "Nama paket wajib diisi").max(80),
  description: z.string().trim().max(300, "Deskripsi maksimal 300 karakter"),
  price: z.number().finite().min(0, "Harga tidak boleh negatif"),
  durationDays: z.number().int().min(1, "Durasi minimal 1 hari").max(3650),
  listingLimit: z.number().int().positive().nullable(),
  isActive: z.boolean(),
});

export async function saveSubscriptionPackage(fd: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh mengelola paket langganan." };
  }

  const id = String(fd.get("id") ?? "").trim();
  if (id && !isValidObjectId(id)) return { ok: false, message: "ID paket tidak valid." };
  const rawListingLimit = String(fd.get("listingLimit") ?? "").trim();
  const parsed = subscriptionPackageSchema.safeParse({
    name: fd.get("name"),
    description: fd.get("description") ?? "",
    price: Number(fd.get("price")),
    durationDays: Number(fd.get("durationDays")),
    listingLimit: rawListingLimit === "" ? null : Number(rawListingLimit),
    isActive: fd.get("isActive") === "on",
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, message: "Periksa kembali data paket.", errors };
  }

  try {
    await connectDB();
    const subscriptionPackage = id
      ? await SubscriptionPackage.findById(id)
      : new SubscriptionPackage();
    if (!subscriptionPackage) return { ok: false, message: "Paket langganan tidak ditemukan." };
    subscriptionPackage.set(parsed.data);
    await subscriptionPackage.save();
  } catch (error) {
    console.error("Gagal menyimpan paket langganan:", error);
    return { ok: false, message: "Gagal menyimpan paket langganan. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: id ? "Paket langganan berhasil diperbarui." : "Paket langganan berhasil dibuat." };
}

export async function deleteSubscriptionPackage(id: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh mengelola paket langganan." };
  }
  if (!isValidObjectId(id)) return { ok: false, message: "ID paket tidak valid." };

  try {
    await connectDB();
    const referenced = await FarmerSubscription.exists({ packageId: id });
    if (referenced) {
      return {
        ok: false,
        message: "Paket sudah digunakan pada permintaan langganan. Nonaktifkan paket agar riwayat tetap utuh.",
      };
    }
    const deleted = await SubscriptionPackage.findByIdAndDelete(id);
    if (!deleted) return { ok: false, message: "Paket langganan tidak ditemukan." };
  } catch (error) {
    console.error("Gagal menghapus paket langganan:", error);
    return { ok: false, message: "Gagal menghapus paket langganan. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: "Paket langganan berhasil dihapus." };
}

export async function activateFarmerSubscription(id: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh mengaktifkan langganan." };
  }
  if (!isValidObjectId(id)) return { ok: false, message: "ID permintaan langganan tidak valid." };

  try {
    await connectDB();
    const subscription = await FarmerSubscription.findOne({ _id: id, status: "pending" });
    if (!subscription) return { ok: false, message: "Permintaan tidak ditemukan atau sudah diproses." };

    const startsAt = new Date();
    const expiresAt = new Date(startsAt.getTime() + subscription.durationDays * 24 * 60 * 60 * 1000);
    const activated = await FarmerSubscription.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: { status: "active", startsAt, expiresAt, usedListings: 0 } },
      { new: true }
    );
    if (!activated) return { ok: false, message: "Permintaan sudah diproses admin lain." };
  } catch (error) {
    console.error("Gagal mengaktifkan langganan petani:", error);
    return { ok: false, message: "Gagal mengaktifkan langganan. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: "Pembayaran dikonfirmasi dan langganan berhasil diaktifkan." };
}

export async function rejectFarmerSubscription(id: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh memproses permintaan langganan." };
  }
  if (!isValidObjectId(id)) return { ok: false, message: "ID permintaan langganan tidak valid." };

  try {
    await connectDB();
    const rejected = await FarmerSubscription.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: { status: "rejected" } },
      { new: true }
    );
    if (!rejected) return { ok: false, message: "Permintaan tidak ditemukan atau sudah diproses." };
  } catch (error) {
    console.error("Gagal menolak permintaan langganan:", error);
    return { ok: false, message: "Gagal memproses permintaan langganan. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: "Permintaan langganan ditolak." };
}

export async function approveMarketListing(id: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh memverifikasi penawaran." };
  }
  if (!isValidObjectId(id)) return { ok: false, message: "ID penawaran tidak valid." };

  let reservedSubscriptionId: string | undefined;
  try {
    await connectDB();
    const listing = await MarketListing.findOne({ _id: id, status: "pending" });
    if (!listing) return { ok: false, message: "Penawaran tidak ditemukan atau sudah diproses." };

    const now = new Date();
    const subscription = await FarmerSubscription.findOneAndUpdate(
      {
        _id: listing.subscriptionId,
        status: "active",
        startsAt: { $lte: now },
        expiresAt: { $gt: now },
        $or: [
          { listingLimit: null },
          { listingLimit: { $exists: false } },
          { $expr: { $lt: ["$usedListings", "$listingLimit"] } },
        ],
      },
      { $inc: { usedListings: 1 } },
      { new: true }
    );
    if (!subscription) {
      return {
        ok: false,
        message: "Langganan sudah berakhir atau batas penawarannya tercapai. Perpanjang langganan sebelum menayangkan penawaran.",
      };
    }
    reservedSubscriptionId = String(subscription._id);

    const approved = await MarketListing.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: { status: "approved", reviewNote: "" } },
      { new: true }
    );
    if (!approved) {
      await FarmerSubscription.updateOne({ _id: reservedSubscriptionId }, { $inc: { usedListings: -1 } });
      reservedSubscriptionId = undefined;
      return { ok: false, message: "Penawaran sudah diproses admin lain." };
    }
    reservedSubscriptionId = undefined;
  } catch (error) {
    if (reservedSubscriptionId) {
      try {
        await FarmerSubscription.updateOne({ _id: reservedSubscriptionId }, { $inc: { usedListings: -1 } });
      } catch (rollbackError) {
        console.error("Gagal mengembalikan kuota langganan:", rollbackError);
      }
    }
    console.error("Gagal menyetujui penawaran hasil panen:", error);
    return { ok: false, message: "Gagal menyetujui penawaran. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: "Penawaran disetujui dan ditayangkan." };
}

export async function rejectMarketListing(input: { id: string; note: string }): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh memverifikasi penawaran." };
  }
  if (!isValidObjectId(input.id)) return { ok: false, message: "ID penawaran tidak valid." };

  try {
    await connectDB();
    const rejected = await MarketListing.findOneAndUpdate(
      { _id: input.id, status: "pending" },
      { $set: { status: "rejected", reviewNote: String(input.note ?? "").trim().slice(0, 300) } },
      { new: true }
    );
    if (!rejected) return { ok: false, message: "Penawaran tidak ditemukan atau sudah diproses." };
  } catch (error) {
    console.error("Gagal menolak penawaran hasil panen:", error);
    return { ok: false, message: "Gagal memproses penawaran. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: "Penawaran ditolak." };
}

export async function updateMarketListingStatus(
  input: { id: string; status: "sold" | "inactive" }
): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  if (user.role !== "admin") {
    return { ok: false, message: "Hanya admin yang boleh mengubah status penawaran." };
  }
  if (!isValidObjectId(input.id) || !["sold", "inactive"].includes(input.status)) {
    return { ok: false, message: "Data perubahan status tidak valid." };
  }

  try {
    await connectDB();
    const updated = await MarketListing.findOneAndUpdate(
      { _id: input.id, status: "approved" },
      { $set: { status: input.status } },
      { new: true }
    );
    if (!updated) return { ok: false, message: "Penawaran aktif tidak ditemukan." };
  } catch (error) {
    console.error("Gagal mengubah status penawaran:", error);
    return { ok: false, message: "Gagal mengubah status penawaran. Silakan coba lagi." };
  }

  revalidateMarketPaths();
  return { ok: true, message: input.status === "sold" ? "Penawaran ditandai terjual." : "Penawaran disembunyikan." };
}

function revalidateMarketPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/pasar");
  revalidatePath("/admin/pasar/paket");
  revalidatePath("/admin/pasar/langganan");
  revalidatePath("/pasar");
  revalidatePath("/pasar/jual");
  revalidatePath("/pasar/langganan");
}
