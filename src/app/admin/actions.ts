"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { normalizeWa } from "@/lib/wa";
import { Price } from "@/models/Price";
import { Buyer } from "@/models/Buyer";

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
