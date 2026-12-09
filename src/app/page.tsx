import Link from "next/link";
import SiteShell from "@/components/landing/SiteShell";
import PriceTable from "@/components/landing/PriceTable";
import { getPublicPrices, getPublicBuyers } from "@/lib/public-data";

export const revalidate = 300;

export default async function BerandaPage() {
  const [prices, buyers] = await Promise.all([getPublicPrices(), getPublicBuyers()]);

  const stats = [
    { n: new Set(prices.map((p) => p.commodity)).size, l: "komoditas dipantau" },
    { n: new Set(prices.map((p) => p.region)).size, l: "wilayah pasar" },
    { n: buyers.length, l: "mitra pembeli terverifikasi" },
  ];

  return (
    <SiteShell>
      <section className="bg-forest-green text-white">
        <div className="mx-auto w-full max-w-[1280px] px-8 pb-section pt-gutter-xl">
          <h1 className="max-w-[900px] text-[32px] font-medium leading-[38px] tracking-[-0.75px] md:text-[64px] md:leading-[70px] md:tracking-[-1.5px]">
            Harga dan pasar hasil panen, dalam satu layanan.
          </h1>
          <p className="mt-gutter-lg max-w-[620px] text-body-lg text-white/80">
            Harga komoditas lengkap dengan sumber, wilayah, dan tanggal pembaruan, untuk petani, penyuluh, dan koperasi.
          </p>
          <Link
            href="/harga"
            className="mt-gutter-xl inline-flex rounded-full bg-lime-accent px-7 py-4 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
          >
            Cek harga hari ini
          </Link>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-gutter-lg px-8 py-section md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.l} className="border-t border-light-outline-variant pt-gutter-md">
            <p className="font-mono text-[40px] font-medium leading-[48px]">{s.n}</p>
            <p className="text-body-md text-light-on-surface-variant">{s.l}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-8 pb-section">
        <div className="mb-gutter-lg flex flex-wrap items-end justify-between gap-gutter-md">
          <h2 className="text-[26px] font-medium leading-[32px] tracking-[-0.5px] md:text-[40px] md:leading-[48px]">
            Harga terbaru
          </h2>
          <Link href="/harga" className="text-label-lg underline underline-offset-4">
            Lihat semua harga →
          </Link>
        </div>
        <PriceTable items={prices.slice(0, 5)} />
      </section>

      <section className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-gutter-md px-8 pb-section md:grid-cols-3">
        <Link href="/bandingkan" className="rounded-lg bg-lime-accent p-gutter-xl text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95">
          <h3 className="text-title-lg">Bandingkan harga antar pasar →</h3>
          <p className="mt-2 text-body-md">Lihat selisih harga pasar Anda dengan pasar lain.</p>
        </Link>
        <Link href="/panduan" className="rounded-lg bg-light-surface-container-low p-gutter-xl transition-colors duration-150 ease-out hover:bg-light-surface-container">
          <h3 className="text-title-lg">Cara menggunakan TaniInfo →</h3>
          <p className="mt-2 text-body-md text-light-on-surface-variant">Tiga langkah membaca harga dan menghubungi pembeli.</p>
        </Link>
        <Link href="/mitra" className="rounded-lg bg-dark-surface p-gutter-xl text-white transition-colors duration-150 ease-out hover:bg-dark-surface-container">
          <h3 className="text-title-lg">Mitra pembeli terverifikasi →</h3>
          <p className="mt-2 text-body-md text-dark-on-surface-variant">{buyers.length} mitra siap dihubungi lewat WhatsApp.</p>
        </Link>
      </section>
    </SiteShell>
  );
}
