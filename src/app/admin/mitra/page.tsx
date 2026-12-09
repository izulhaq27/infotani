import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { Buyer } from "@/models/Buyer";
import BuyerManager, { type ManagedBuyer } from "@/components/admin/BuyerManager";

export const dynamic = "force-dynamic";

type BuyerRow = {
  _id: unknown;
  name: string;
  region: string;
  address: string;
  commodities?: string[];
  minVolumeKg?: number;
  operatingHours?: string;
  whatsapp: string;
  status: "pending" | "verified" | "rejected";
};

export default async function AdminMitraPage() {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") redirect("/admin");

  await connectDB();
  const allBuyerRaw = await Buyer.find().sort({ createdAt: -1 }).lean() as unknown as BuyerRow[];
  const managedBuyers: ManagedBuyer[] = allBuyerRaw.map((buyer) => ({
    id: String(buyer._id),
    name: buyer.name,
    region: buyer.region,
    address: buyer.address,
    commodities: buyer.commodities ?? [],
    minVolumeKg: buyer.minVolumeKg ?? 0,
    operatingHours: buyer.operatingHours ?? "",
    whatsapp: buyer.whatsapp,
    status: buyer.status,
  }));

  return (
    <>
      <header>
        <h1 className="text-headline-sm">Kelola Data Mitra Pembeli</h1>
        <p className="text-body-md text-light-on-surface-variant">
          Tambahkan, ubah, atau hapus data mitra. Mitra baru perlu diverifikasi sebelum tampil.
        </p>
      </header>
      <section className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg">
        <BuyerManager buyers={managedBuyers} />
      </section>
    </>
  );
}
