import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { Price } from "@/models/Price";
import PriceManager from "@/components/admin/PriceManager";

export const dynamic = "force-dynamic";

type PriceRow = {
  _id: unknown;
  commodity: string;
  category: string;
  region: string;
  market: string;
  unit: string;
  isAvailable: boolean;
  price?: number;
  source: string;
  pic: string;
  priceDate: Date;
};

export default async function AdminHargaPage() {
  const session = await auth();
  await connectDB();

  const prices = await Price.find().sort({ priceDate: -1 }).lean() as unknown as PriceRow[];
  const managedPrices = prices.map((price) => ({
    id: String(price._id),
    commodity: price.commodity,
    category: price.category,
    region: price.region,
    market: price.market,
    unit: price.unit,
    isAvailable: price.isAvailable,
    price: price.price,
    source: price.source,
    pic: price.pic,
    priceDate: new Date(price.priceDate).toISOString(),
  }));
  const commodityNames = [...new Set(prices.map((price) => price.commodity))];
  const regionNames = [...new Set(prices.map((price) => price.region))];
  const marketNames = [...new Set(prices.map((price) => price.market))];

  return (
    <>
      <header>
        <h1 className="text-headline-sm">Kelola Harga Komoditas</h1>
        <p className="text-body-md text-light-on-surface-variant">
          Setiap harga wajib mencantumkan sumber resmi dan penanggung jawab.
        </p>
      </header>
      <section className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg">
        <PriceManager
          prices={managedPrices}
          defaultPic={session?.user?.name ?? ""}
          commodities={commodityNames}
          regions={regionNames}
          markets={marketNames}
          canDelete={(session?.user as { role?: string } | undefined)?.role === "admin"}
        />
      </section>
    </>
  );
}
