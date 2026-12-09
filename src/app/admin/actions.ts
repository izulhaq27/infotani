"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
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
    category: d.category,
    unit: d.unit,
    isAvailable: d.isAvailable,
    price: d.isAvailable ? d.price : undefined,
    source: d.source,
    pic: d.pic,
    priceDate: new Date(),
  };

  try {
    await connectDB();
    const existing = await Price.findOne({
      commodity: d.commodity,
      region: d.region,
      market: d.market,
    });

    if (existing) {
      existing.set(data);
      await existing.save();
    } else {
      await Price.create({ commodity: d.commodity, region: d.region, market: d.market, ...data });
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Gagal menyimpan data." };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  return {
    ok: true,
    message: d.isAvailable
      ? "Harga tersimpan."
      : "Ditandai tidak tersedia. Tidak ada harga yang ditampilkan.",
  };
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

  revalidatePath("/admin");
  revalidatePath("/");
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

  revalidatePath("/admin");
  return { ok: true, message: "Mitra ditolak." };
}
