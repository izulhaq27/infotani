import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { Price } from "@/models/Price";
import { Buyer } from "@/models/Buyer";
import { MarketListing } from "@/models/MarketListing";
import { FarmerSubscription } from "@/models/FarmerSubscription";
import { formatUpdate, isStale } from "@/lib/price-utils";

export const dynamic = "force-dynamic";

type PriceRow = {
  commodity: string;
  region: string;
  source: string;
  pic: string;
  isAvailable: boolean;
  priceDate: Date;
};

type BuyerRow = {
  status: "pending" | "verified" | "rejected";
};

function MetricCard(props: { label: string; value: string; note: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg">
      <p className="text-label-lg text-light-on-surface-variant">{props.label}</p>
      <p className="text-headline-sm">{props.value}</p>
      <p className="text-body-sm text-light-on-surface-variant">{props.note}</p>
    </div>
  );
}

export default async function AdminPage() {
  await connectDB();

  const [prices, buyers] = await Promise.all([
    Price.find().sort({ priceDate: -1 }).lean() as unknown as Promise<PriceRow[]>,
    Buyer.find().select({ status: 1 }).lean() as unknown as Promise<BuyerRow[]>,
  ]);
  const [listings, subscriptions] = await Promise.all([
    MarketListing.find().select({ status: 1 }).lean() as unknown as Promise<{ status: string }[]>,
    FarmerSubscription.find().select({ status: 1 }).lean() as unknown as Promise<{ status: string }[]>,
  ]);
  const commodityNames = [...new Set(prices.map((price) => price.commodity))];
  const regionNames = [...new Set(prices.map((price) => price.region))];
  const withSource = prices.filter((price) => price.source && price.pic).length;
  const completeness = prices.length ? Math.round((withSource / prices.length) * 100) : 0;
  const staleCount = prices.filter((price) => price.isAvailable && isStale(price.priceDate)).length;
  const pendingCount = buyers.filter((buyer) => buyer.status === "pending").length;
  const verifiedCount = buyers.filter((buyer) => buyer.status === "verified").length;
  const pendingListingCount = listings.filter((listing) => listing.status === "pending").length;
  const pendingSubscriptionCount = subscriptions.filter((subscription) => subscription.status === "pending").length;
  const lastUpdate = prices.length ? formatUpdate(prices[0].priceDate) : "-";

  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="text-headline-sm">Ringkasan Operasional</h1>
          <p className="text-body-md text-light-on-surface-variant">
            {today} • Pantauan Harian {regionNames.length} Wilayah
          </p>
        </div>
        <Link
          href="/admin/harga#form-harga"
          className="rounded-full bg-lime-accent px-5 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
        >
          Input Harga Harian
        </Link>
      </header>

      <section aria-label="Metrik utama operasional" className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Total Komoditas Aktif"
          value={`${commodityNames.length} Komoditas`}
          note={`Tersebar di ${regionNames.length} wilayah pantauan`}
        />
        <MetricCard
          label="Kelengkapan Sumber"
          value={`${completeness}% Terlacak`}
          note="Wajib sumber & penanggung jawab"
        />
        <MetricCard
          label="Status Pembaruan"
          value={staleCount === 0 ? "Semua Tepat Waktu" : `${staleCount} >24 Jam`}
          note={`Update terakhir: ${lastUpdate}`}
        />
        <MetricCard
          label="Mitra Terverifikasi"
          value={`${verifiedCount} Mitra Aktif`}
          note={`${pendingCount} menunggu pengecekan identitas`}
        />
        <MetricCard
          label="Pasar Hasil Panen"
          value={`${pendingListingCount} Penawaran`}
          note={`${pendingSubscriptionCount} permintaan langganan menunggu pembayaran`}
        />
      </section>

      <section className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
        <Link
          href="/admin/harga"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-colors hover:bg-light-surface-container-low"
        >
          <h2 className="text-title-lg">Kelola Harga Komoditas</h2>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            Perbarui data harga dan sumber acuan. {prices.length} data harga saat ini.
          </p>
          <span className="mt-4 inline-block text-label-lg text-forest-green">Buka halaman harga →</span>
        </Link>
        <Link
          href="/admin/verifikasi"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-colors hover:bg-light-surface-container-low"
        >
          <h2 className="text-title-lg">Verifikasi Mitra Pembeli</h2>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            {pendingCount} mitra menunggu pengecekan identitas, lokasi gudang, dan nomor WhatsApp.
          </p>
          <span className="mt-4 inline-block text-label-lg text-forest-green">Buka antrean verifikasi →</span>
        </Link>
      </section>
      <section className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
        <Link
          href="/admin/pasar"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-colors hover:bg-light-surface-container-low"
        >
          <h2 className="text-title-lg">Kelola Penawaran Panen</h2>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            Verifikasi penawaran petani dan perbarui status stok.
          </p>
          <span className="mt-4 inline-block text-label-lg text-forest-green">Buka katalog admin →</span>
        </Link>
        <Link
          href="/admin/pasar/langganan"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-colors hover:bg-light-surface-container-low"
        >
          <h2 className="text-title-lg">Permintaan Langganan</h2>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            Konfirmasi pembayaran melalui WhatsApp, lalu aktifkan langganan petani.
          </p>
          <span className="mt-4 inline-block text-label-lg text-forest-green">Buka permintaan →</span>
        </Link>
        <Link
          href="/admin/pasar/paket"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg transition-colors hover:bg-light-surface-container-low"
        >
          <h2 className="text-title-lg">Atur Paket Langganan</h2>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            Buat, edit harga, durasi, batas penawaran, dan status paket.
          </p>
          <span className="mt-4 inline-block text-label-lg text-forest-green">Kelola paket →</span>
        </Link>
      </section>
    </>
  );
}
