import bcrypt from "bcryptjs";
import { connectDB } from "../src/lib/mongodb";
import { User } from "../src/models/User";
import { Price } from "../src/models/Price";
import { Buyer } from "../src/models/Buyer";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL / ADMIN_PASSWORD belum diatur");

  const conn = await connectDB();

  await User.deleteMany({});
  await Price.deleteMany({});
  await Buyer.deleteMany({});

  await User.create({
    name: "Budi Santoso",
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: "admin",
    regionScope: "Admin Wilayah",
  });

  const now = new Date();
  const kemarin = new Date(now.getTime() - 26 * 60 * 60 * 1000);

  await Price.create([
    {
      commodity: "Gabah Kering Panen", category: "padi-beras", region: "Sleman",
      market: "Pasar Induk Sleman", unit: "kg", price: 6500,
      source: "Koperasi Tani Makmur", pic: "Budi S.", priceDate: now,
    },
    {
      commodity: "Cabai Merah Keriting", category: "hortikultura", region: "Magelang",
      market: "Pasar Agro Magelang", unit: "kg", price: 34000,
      source: "Panel Harga Pangan", pic: "Siti R.", priceDate: now,
    },
    {
      commodity: "Bawang Merah Brebes", category: "hortikultura", region: "Bantul",
      market: "Pasar Induk Bantul", unit: "kg", price: 28500,
      source: "Dinas Perdagangan", pic: "Agus P.", priceDate: kemarin,
    },
    {
      commodity: "Kedelai Lokal", category: "palawija", region: "Boyolali",
      market: "Pasar Agro Boyolali", unit: "kg", isAvailable: false,
      source: "Penyuluh Boyolali", pic: "Budi S.", priceDate: now,
    },
  ]);

  await Buyer.create([
    {
      name: "Koperasi Tani Makmur", region: "Sleman & Magelang",
      address: "Jl. Magelang Km 12, Sleman, DI Yogyakarta",
      commodities: ["Gabah Kering Panen", "Beras Medium", "Cabai Merah Keriting"],
      minVolumeKg: 500, operatingHours: "Senin–Sabtu, 07.00–16.00 WIB",
      whatsapp: "6281200000001",
      checks: { identityValid: true, warehouseConfirmed: true, waActive: true },
      status: "verified",
    },
    {
      name: "UD Sumber Pangan Jaya", region: "Sleman",
      address: "Alamat gudang contoh (data seed)",
      commodities: ["Gabah Kering Panen", "Jagung"],
      minVolumeKg: 1000, whatsapp: "6281234567890", status: "pending",
    },
    {
      name: "Koperasi Agro Sejahtera", region: "Magelang",
      address: "Alamat gudang contoh (data seed)",
      commodities: ["Cabai Merah Keriting", "Bawang Merah"],
      minVolumeKg: 250, whatsapp: "6285790123344", status: "pending",
    },
  ]);

  console.log("Seed selesai.");
  await conn.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
