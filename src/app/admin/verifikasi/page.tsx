import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { Buyer } from "@/models/Buyer";
import BuyerQueue, { type BuyerItem } from "@/components/admin/BuyerQueue";

export const dynamic = "force-dynamic";

type BuyerRow = {
  _id: unknown;
  name: string;
  region: string;
  address: string;
  commodities?: string[];
  minVolumeKg?: number;
  whatsapp: string;
};

export default async function AdminVerifikasiPage() {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") redirect("/admin");

  await connectDB();
  const pendingRaw = await Buyer.find({ status: "pending" }).sort({ createdAt: -1 }).lean() as unknown as BuyerRow[];
  const pendingBuyers: BuyerItem[] = pendingRaw.map((buyer) => ({
    id: String(buyer._id),
    name: buyer.name,
    region: buyer.region,
    address: buyer.address,
    commodities: buyer.commodities ?? [],
    minVolumeKg: buyer.minVolumeKg ?? 0,
    whatsapp: buyer.whatsapp,
  }));

  return (
    <>
      <header>
        <h1 className="text-headline-sm">Antrean Verifikasi Mitra Pembeli</h1>
        <p className="text-body-md text-light-on-surface-variant">
          Pastikan identitas, alamat gudang, dan nomor WhatsApp valid sebelum menayangkan mitra.
        </p>
      </header>
      <section className="flex flex-col gap-gutter-md rounded-lg bg-dark-surface p-gutter-lg text-white">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="text-title-lg">Mitra menunggu pemeriksaan</h2>
          <span className="rounded-full bg-lime-accent px-3 py-1 text-label-sm font-mono uppercase text-on-lime-accent">
            {pendingBuyers.length} menunggu
          </span>
        </div>
        <div className="rounded-md bg-light-surface p-gutter-md text-light-on-surface">
          <BuyerQueue buyers={pendingBuyers} />
        </div>
      </section>
    </>
  );
}
