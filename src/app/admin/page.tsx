import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { Price } from "@/models/Price";
import { Buyer } from "@/models/Buyer";
import { formatRupiah, formatUpdate, isStale, priceStatus } from "@/lib/price-utils";
import PriceForm from "@/components/admin/PriceForm";
import BuyerQueue, { type BuyerItem } from "@/components/admin/BuyerQueue";

export const dynamic = "force-dynamic";

type PriceRow = {
  _id: unknown;
  commodity: string;
  region: string;
  market: string;
  unit: string;
  isAvailable: boolean;
  price?: number;
  source: string;
  pic: string;
  priceDate: Date;
};

type BuyerRow = {
  _id: unknown;
  name: string;
  region: string;
  address: string;
  commodities?: string[];
  minVolumeKg?: number;
  whatsapp: string;
};

const toneClass = {
  ok: "bg-lime-accent text-on-lime-accent",
  warning: "bg-light-warning-container text-light-on-warning-container",
  neutral: "bg-light-surface-container text-light-on-surface-variant",
};

function MetricCard(props: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg flex flex-col gap-2">
      <p className="text-label-lg text-light-on-surface-variant">{props.label}</p>
      <p className="text-headline-sm">{props.value}</p>
      <p className="text-body-sm text-light-on-surface-variant">{props.note}</p>
    </div>
  );
}

export default async function AdminPage() {
  const session = await auth();
  const userName = session?.user?.name ?? "";

  await connectDB();

  const [prices, verifiedCount, pendingRaw] = await Promise.all([
    Price.find().sort({ priceDate: -1 }).lean() as unknown as Promise<PriceRow[]>,
    Buyer.countDocuments({ status: "verified" }),
    Buyer.find({ status: "pending" }).sort({ createdAt: 1 }).lean() as unknown as Promise<BuyerRow[]>,
  ]);

  const pendingBuyers: BuyerItem[] = pendingRaw.map((b) => ({
    id: String(b._id),
    name: b.name,
    region: b.region,
    address: b.address,
    commodities: b.commodities ?? [],
    minVolumeKg: b.minVolumeKg ?? 0,
    whatsapp: b.whatsapp,
  }));
  const pendingCount = pendingBuyers.length;

  const commodityNames = [...new Set(prices.map((p) => p.commodity))];
  const regionNames = [...new Set(prices.map((p) => p.region))];
  const marketNames = [...new Set(prices.map((p) => p.market))];

  const withSource = prices.filter((p) => p.source && p.pic).length;
  const completeness = prices.length ? Math.round((withSource / prices.length) * 100) : 0;
  const staleCount = prices.filter((p) => p.isAvailable && isStale(p.priceDate)).length;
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
      <header id="ringkasan" className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="text-headline-sm">Ringkasan Operasional &amp; Validasi Data</h1>
          <p className="text-body-md text-light-on-surface-variant">
            {today} • Pantauan Harian {regionNames.length} Wilayah
          </p>
        </div>
        <a
          href="#form-harga"
          className="rounded-full bg-lime-accent px-5 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
        >
          Input Harga Harian
        </a>
      </header>

      <section aria-label="Metrik utama operasional" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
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
      </section>

      <section id="kelola-harga" className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="text-headline-sm">Kelola Harga Komoditas</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Setiap harga wajib mencantumkan sumber resmi dan penanggung jawab.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-light-outline-variant text-label-sm font-mono uppercase text-light-on-surface-variant">
                <th className="py-3 pr-4 font-medium">Komoditas</th>
                <th className="py-3 pr-4 font-medium">Wilayah / Pasar</th>
                <th className="py-3 pr-4 font-medium">Harga</th>
                <th className="py-3 pr-4 font-medium">Sumber</th>
                <th className="py-3 pr-4 font-medium">PJ &amp; Update</th>
                <th className="py-3 font-medium">Status Data</th>
              </tr>
            </thead>
            <tbody>
              {prices.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-body-md text-light-on-surface-variant">
                    Belum ada data harga.
                  </td>
                </tr>
              )}
              {prices.map((p) => {
                const status = priceStatus(p);
                return (
                  <tr key={String(p._id)} className="border-b border-light-outline-variant last:border-0">
                    <td className="py-4 pr-4">
                      <p className="text-title-md">{p.commodity}</p>
                      <p className="text-body-sm text-light-on-surface-variant">per {p.unit}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="text-body-md">{p.market}</p>
                      <p className="text-body-sm text-light-on-surface-variant">{p.region}</p>
                    </td>
                    <td className="py-4 pr-4 font-mono text-body-md">
                      {p.isAvailable && p.price != null ? formatRupiah(p.price) : "—"}
                    </td>
                    <td className="py-4 pr-4 text-body-md">{p.source}</td>
                    <td className="py-4 pr-4 text-body-md">
                      {p.pic} • {formatUpdate(p.priceDate)}
                    </td>
                    <td className="py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-label-sm font-mono ${toneClass[status.tone]}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section id="form-harga" className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="text-headline-sm">Tambah atau Perbarui Harga</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Tombol Simpan nonaktif otomatis jika kolom Sumber Data Wajib masih kosong.
          </p>
        </div>
        <PriceForm
          defaultPic={userName}
          commodities={commodityNames}
          regions={regionNames}
          markets={marketNames}
        />
      </section>

      <section id="verifikasi-mitra" className="rounded-lg bg-dark-surface p-gutter-lg flex flex-col gap-gutter-md text-white">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="text-headline-sm">Antrean Verifikasi Mitra Pembeli</h2>
          <span className="rounded-full bg-lime-accent px-3 py-1 text-label-sm font-mono uppercase text-on-lime-accent">
            {pendingCount} menunggu
          </span>
        </div>
        <p className="text-body-md text-dark-on-surface-variant">
          Pastikan ketiga poin validasi identitas dan lokasi gudang tercentang sebelum menayangkan mitra ke publik.
        </p>
        <div className="rounded-md bg-light-surface p-gutter-md text-light-on-surface">
          <BuyerQueue buyers={pendingBuyers} />
        </div>
      </section>
    </>
  );
}
