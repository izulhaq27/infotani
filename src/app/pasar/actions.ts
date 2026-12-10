"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { FarmerSubscription } from "@/models/FarmerSubscription";
import { MarketListing } from "@/models/MarketListing";
import { SubscriptionPackage } from "@/models/SubscriptionPackage";
import { normalizeWa, waLink } from "@/lib/wa";

export type PublicActionResult = {
  ok: boolean;
  message: string;
  waHref?: string;
};

const requestSchema = z.object({
  farmerName: z.string().trim().min(2, "Nama petani wajib diisi").max(100),
  whatsapp: z.string().regex(/^62\d{8,13}$/, "Nomor WhatsApp tidak valid"),
  packageId: z.string().refine(isValidObjectId, "Paket langganan tidak valid"),
});

export async function requestFarmerSubscription(formData: FormData): Promise<PublicActionResult> {
  const parsed = requestSchema.safeParse({
    farmerName: formData.get("farmerName"),
    whatsapp: normalizeWa(String(formData.get("whatsapp") ?? "")),
    packageId: String(formData.get("packageId") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Periksa kembali data Anda." };
  }

  const adminWhatsapp = process.env.TANIINFO_WA_NUMBER?.replace(/\D/g, "");
  if (!adminWhatsapp || !/^62\d{8,13}$/.test(adminWhatsapp)) {
    return { ok: false, message: "Nomor WhatsApp admin belum dikonfigurasi dengan benar." };
  }

  try {
    await connectDB();
    const subscriptionPackage = await SubscriptionPackage.findOne({
      _id: parsed.data.packageId,
      isActive: true,
    });
    if (!subscriptionPackage) {
      return { ok: false, message: "Paket tidak tersedia. Muat ulang halaman dan pilih paket aktif." };
    }

    const subscription = new FarmerSubscription({
      farmerName: parsed.data.farmerName,
      whatsapp: parsed.data.whatsapp,
      packageId: subscriptionPackage._id,
      packageName: subscriptionPackage.name,
      price: subscriptionPackage.price,
      durationDays: subscriptionPackage.durationDays,
      listingLimit: subscriptionPackage.listingLimit,
      status: "pending",
    });
    await subscription.save();

    const listingLimit = subscriptionPackage.listingLimit
      ? `${subscriptionPackage.listingLimit} penawaran`
      : "tanpa batas penawaran";
    const message = [
      "Halo Admin TaniInfo, saya ingin berlangganan paket petani.",
      `ID permintaan: ${String(subscription._id)}`,
      `Nama: ${parsed.data.farmerName}`,
      `WhatsApp petani: ${parsed.data.whatsapp}`,
      `Paket: ${subscriptionPackage.name}`,
      `Harga: Rp${new Intl.NumberFormat("id-ID").format(subscriptionPackage.price)}`,
      `Durasi: ${subscriptionPackage.durationDays} hari`,
      `Batas penawaran: ${listingLimit}`,
      "Mohon kirim instruksi pembayaran. Saya memahami langganan aktif setelah pembayaran dikonfirmasi admin.",
    ].join("\n");

    revalidatePath("/admin/pasar/langganan");
    revalidatePath("/admin");
    return {
      ok: true,
      message: "Permintaan tersimpan. Lanjutkan percakapan dan pembayaran dengan admin melalui WhatsApp.",
      waHref: waLink(adminWhatsapp, message),
    };
  } catch (error) {
    console.error("Gagal membuat permintaan langganan petani:", error);
    return { ok: false, message: "Permintaan langganan gagal disimpan. Silakan coba lagi." };
  }
}

const listingSchema = z
  .object({
    farmerName: z.string().trim().min(2, "Nama petani wajib diisi").max(100),
    whatsapp: z.string().regex(/^62\d{8,13}$/, "Nomor WhatsApp tidak valid"),
    commodity: z.string().trim().min(2, "Nama komoditas wajib diisi").max(100),
    category: z.enum(["padi-beras", "hortikultura", "palawija"], {
      message: "Pilih kategori komoditas",
    }),
    volume: z.number().finite().min(0.1, "Jumlah panen minimal 0,1"),
    unit: z.enum(["kg", "kuintal"]),
    minPurchase: z.number().finite().min(0.1, "Minimal pembelian minimal 0,1"),
    price: z.number().finite().min(1, "Harga harus lebih dari 0"),
    region: z.string().trim().min(2, "Wilayah wajib diisi").max(100),
    harvestDate: z.iso.date("Tanggal panen tidak valid"),
  })
  .refine((value) => value.minPurchase <= value.volume, {
    message: "Minimal pembelian tidak boleh melebihi jumlah panen",
    path: ["minPurchase"],
  });

export async function submitMarketListing(formData: FormData): Promise<PublicActionResult> {
  const parsed = listingSchema.safeParse({
    farmerName: formData.get("farmerName"),
    whatsapp: normalizeWa(String(formData.get("whatsapp") ?? "")),
    commodity: formData.get("commodity"),
    category: formData.get("category"),
    volume: Number(formData.get("volume")),
    unit: formData.get("unit"),
    minPurchase: Number(formData.get("minPurchase")),
    price: Number(formData.get("price")),
    region: formData.get("region"),
    harvestDate: formData.get("harvestDate"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Periksa kembali data penawaran." };
  }

  const uploadedPhoto = formData.get("photo");
  if (!(uploadedPhoto instanceof File) || !uploadedPhoto.name || uploadedPhoto.size === 0) {
    return { ok: false, message: "Foto hasil panen wajib diunggah." };
  }
  if (uploadedPhoto.size > 2 * 1024 * 1024) {
    return { ok: false, message: "Ukuran foto maksimal 2 MB." };
  }

  const extension = uploadedPhoto.name.toLowerCase().split(".").pop();
  const isJpeg = uploadedPhoto.type === "image/jpeg" && ["jpg", "jpeg"].includes(extension ?? "");
  const isPng = uploadedPhoto.type === "image/png" && extension === "png";
  if (!isJpeg && !isPng) {
    return { ok: false, message: "Format foto harus JPG, JPEG, atau PNG." };
  }

  let photoData: Buffer;
  try {
    photoData = Buffer.from(await uploadedPhoto.arrayBuffer());
  } catch (error) {
    console.error("Gagal membaca foto penawaran:", error);
    return { ok: false, message: "Foto gagal dibaca. Silakan pilih ulang berkas JPG atau PNG." };
  }
  const hasJpegSignature =
    photoData.length >= 3 &&
    photoData[0] === 0xff &&
    photoData[1] === 0xd8 &&
    photoData[2] === 0xff;
  const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const hasPngSignature =
    photoData.length >= pngSignature.length &&
    pngSignature.every((byte, index) => photoData[index] === byte);
  if ((isJpeg && !hasJpegSignature) || (isPng && !hasPngSignature)) {
    return { ok: false, message: "Isi file tidak sesuai dengan format foto yang dipilih." };
  }

  try {
    await connectDB();
    const now = new Date();
    const subscription = await FarmerSubscription.findOne({
      whatsapp: parsed.data.whatsapp,
      status: "active",
      startsAt: { $lte: now },
      expiresAt: { $gt: now },
    }).sort({ expiresAt: -1 });

    if (!subscription) {
      return {
        ok: false,
        message: "Nomor WhatsApp belum memiliki langganan aktif. Silakan selesaikan pembayaran paket melalui WhatsApp admin terlebih dahulu.",
      };
    }

    await MarketListing.create({
      ...parsed.data,
      harvestDate: new Date(`${parsed.data.harvestDate}T00:00:00.000Z`),
      hasPhoto: true,
      photoData,
      photoContentType: uploadedPhoto.type,
      photoUrl: "",
      subscriptionId: subscription._id,
      status: "pending",
    });

    revalidatePath("/admin/pasar");
    revalidatePath("/admin");
    return { ok: true, message: "Penawaran terkirim dan menunggu verifikasi admin." };
  } catch (error) {
    console.error("Gagal mengirim penawaran hasil panen:", error);
    return { ok: false, message: "Penawaran gagal dikirim. Silakan coba lagi." };
  }
}
