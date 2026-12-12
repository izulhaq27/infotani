import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/landing/SiteShell";
import MarketCatalog from "@/components/market/MarketCatalog";
import { getPublicMarketListings } from "@/lib/market-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Beli hasil panen | TaniInfo" };

export default async function PasarPage() {
  const listings = await getPublicMarketListings();

  return (
    <SiteShell>
      <section className="mx-auto flex w-full max-w-[1280px] flex-col gap-section px-8 py-section">
        <header className="rounded-xl bg-dark-surface p-gutter-xl text-white md:p-section">
          <p className="font-mono text-label-sm uppercase tracking-wide text-lime-accent">Beli hasil panen</p>
          <h1 className="mt-gutter-md max-w-[760px] text-[32px] font-medium leading-[38px] tracking-[-0.75px] md:text-[48px] md:leading-[56px]">
            Temukan hasil panen untuk dibeli.
          </h1>
          <p className="mt-gutter-md max-w-[680px] text-body-lg text-dark-on-surface-variant">
            Cari penawaran yang sudah ditinjau admin. Hubungi petani untuk memastikan ketersediaan dan menyepakati transaksi.
          </p>
          <div className="mt-gutter-xl flex flex-wrap gap-gutter-md">
            <Link href="/pasar/jual" className="rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors hover:brightness-95">
              Jual hasil panen
            </Link>
          </div>
        </header>

        <section aria-labelledby="alur-pembelian" className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-lg md:p-gutter-xl">
          <div className="max-w-[760px]">
            <p className="font-mono text-label-sm uppercase tracking-wide text-forest-green">Panduan pembeli</p>
            <h2 id="alur-pembelian" className="mt-2 text-[24px] font-medium leading-[30px] md:text-[32px] md:leading-[40px]">
              Alur membeli hasil panen
            </h2>
          </div>
          <ol className="mt-gutter-lg grid grid-cols-1 gap-gutter-md md:grid-cols-3">
            {[
              {
                title: "Pilih penawaran",
                body: "Cari komoditas dan wilayah. Harga ditampilkan per kg atau kuintal; cek juga stok, minimal pembelian, dan perkiraan tanggal panen.",
              },
              {
                title: "Hubungi petani",
                body: "Tekan tombol WhatsApp pada kartu penawaran. Isi jumlah yang dibutuhkan dan tanyakan kembali stok serta harga terbaru.",
              },
              {
                title: "Pastikan kesepakatan",
                body: "Sebelum membayar, sepakati kualitas, jumlah dan satuan, harga akhir, lokasi serah terima, ongkos kirim, penimbangan, dan metode pembayaran.",
              },
            ].map((step, index) => (
              <li key={step.title} className="rounded-lg border border-light-outline-variant bg-white p-gutter-md">
                <p className="font-mono text-label-sm text-forest-green">LANGKAH {index + 1}</p>
                <h3 className="mt-2 text-title-md">{step.title}</h3>
                <p className="mt-2 text-body-sm text-light-on-surface-variant">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-gutter-lg rounded-md bg-light-warning-container p-gutter-md text-body-sm text-light-on-warning-container">
            TaniInfo meninjau penawaran sebelum ditampilkan, tetapi tidak menjamin stok, kualitas, atau harga terbaru. Pembayaran dan pengiriman disepakati langsung antara pembeli dan petani; TaniInfo tidak menerima pembayaran transaksi.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-lg">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wide text-forest-green">Katalog</p>
            <h2 className="mt-2 text-[26px] font-medium leading-[32px] md:text-[36px] md:leading-[44px]">Hasil panen tersedia</h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Informasi di katalog adalah penawaran awal. Konfirmasikan kembali detailnya sebelum membuat kesepakatan.
            </p>
          </div>
          <MarketCatalog listings={listings} />
        </section>
      </section>
    </SiteShell>
  );
}
