import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { MarketListing } from "@/models/MarketListing";
import MarketListingManager, { type ManagedMarketListing } from "@/components/admin/MarketListingManager";

export const dynamic = "force-dynamic";

type MarketListingRow = {
  _id: unknown;
  farmerName: string;
  commodity: string;
  category: string;
  volume: number;
  unit: "kg" | "kuintal";
  minPurchase: number;
  price: number;
  region: string;
  harvestDate: Date;
  whatsapp: string;
  hasPhoto?: boolean;
  photoUrl?: string;
  status: ManagedMarketListing["status"];
  reviewNote?: string;
  createdAt: Date;
};

export default async function AdminPasarPage() {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") redirect("/admin");

  await connectDB();
  const rows = (await MarketListing.find().sort({ createdAt: -1 }).lean()) as unknown as MarketListingRow[];
  const listings: ManagedMarketListing[] = rows.map((listing) => ({
    id: String(listing._id),
    farmerName: listing.farmerName,
    commodity: listing.commodity,
    category: listing.category,
    volume: listing.volume,
    unit: listing.unit,
    minPurchase: listing.minPurchase,
    price: listing.price,
    region: listing.region,
    harvestDate: new Date(listing.harvestDate).toISOString(),
    whatsapp: listing.whatsapp,
    photoUrl: listing.hasPhoto ? `/api/pasar/foto/${String(listing._id)}` : listing.photoUrl ?? "",
    status: listing.status,
    reviewNote: listing.reviewNote ?? "",
    createdAt: new Date(listing.createdAt).toISOString(),
  }));

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="text-headline-sm">Penawaran Hasil Panen</h1>
          <p className="text-body-md text-light-on-surface-variant">
            Periksa detail penawaran dan status langganan sebelum menyetujui. Penawaran hanya tayang selama langganan petani masih aktif.
          </p>
        </div>
        <Link href="/pasar/jual" className="rounded-full bg-lime-accent px-5 py-3 text-label-lg text-on-lime-accent hover:brightness-95">
          Buat penawaran
        </Link>
      </header>
      <section className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg">
        <MarketListingManager listings={listings} />
      </section>
    </>
  );
}
