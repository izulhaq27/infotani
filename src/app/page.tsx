import Link from "next/link";
import Image from "next/image";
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
    <SiteShell heroUnderHeader>
      <section className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-forest-green text-white md:min-h-[680px]">
        <Image
          src="/sawah-taniinfo.jpg"
          alt="Petani bekerja di sawah dengan latar pegunungan"
          fill
          preload
          sizes="100vw"
          className="object-cover"
          style={{
            objectPosition: "center 100%",
            transform: "scale(1.15)",
            transformOrigin: "center bottom",
          }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-dark-surface/35 to-dark-surface/35" />
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-8 pb-16 pt-28 md:pb-24">
          <span className="inline-flex rounded-full border border-white/35 bg-dark-surface/35 px-4 py-2 font-mono text-label-sm uppercase tracking-wide backdrop-blur-sm">
            Informasi harga &amp; pemasaran hasil pertanian
          </span>
          <h1 className="mt-gutter-lg max-w-[900px] text-balance text-[32px] font-medium leading-[38px] tracking-[-0.75px] md:text-[64px] md:leading-[70px] md:tracking-[-1.5px]">
            Harga dan pasar hasil panen, dalam satu layanan.
          </h1>
          <p className="mt-gutter-lg max-w-[620px] text-body-lg text-white/85">
            Temukan informasi harga komoditas beserta sumber, wilayah, dan tanggal pembaruan untuk membantu mengambil keputusan.
          </p>
          <div className="mt-gutter-xl flex flex-wrap gap-gutter-md">
            <Link
              href="/pasar"
              className="inline-flex rounded-full bg-lime-accent px-7 py-4 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
            >
              Lihat pasar hasil panen <span aria-hidden="true" className="ml-2">→</span>
            </Link>
            <Link
              href="/harga"
              className="inline-flex rounded-full border border-white/50 px-7 py-4 text-label-lg text-white transition-colors duration-150 ease-out hover:bg-white/10"
            >
              Cek harga acuan
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Ringkasan data TaniInfo" className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-gutter-lg px-8 py-section md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.l} className="border-t border-light-outline-variant pt-gutter-md">
            <p className="font-mono text-[40px] font-medium leading-[48px]">{s.n}</p>
            <p className="text-body-md text-light-on-surface-variant">{s.l}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="panduan-pembeli" className="mx-auto w-full max-w-[1280px] px-8 pb-section">
        <div className="grid grid-cols-1 gap-gutter-xl rounded-xl bg-light-surface-container-low p-gutter-lg md:grid-cols-[0.8fr_1.2fr] md:p-gutter-xl">
          <div className="flex flex-col items-start">
            <p className="font-mono text-label-sm uppercase tracking-wide text-forest-green">Untuk pembeli</p>
            <h2 id="panduan-pembeli" className="mt-2 text-[26px] font-medium leading-[32px] md:text-[36px] md:leading-[44px]">
              Cari panen, lalu sepakati langsung dengan petani.
            </h2>
            <p className="mt-gutter-md text-body-md text-light-on-surface-variant">
              TaniInfo membantu menemukan penawaran. Pembelian, pembayaran, dan pengiriman diatur langsung dengan penjual.
            </p>
            <Link
              href="/pasar"
              className="mt-gutter-lg inline-flex rounded-full bg-forest-green px-6 py-3 text-label-lg text-white transition-colors hover:brightness-110"
            >
              Lihat pasar <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
          <ol className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
            {[
              {
                title: "Cari penawaran",
                body: "Pilih komoditas dan wilayah. Perhatikan satuan harga, stok, minimal pembelian, dan perkiraan panen.",
              },
              {
                title: "Tanya petani",
                body: "Hubungi penjual lewat WhatsApp untuk mengecek ketersediaan dan menyampaikan jumlah yang Anda butuhkan.",
              },
              {
                title: "Sepakati detail",
                body: "Pastikan kualitas, harga akhir, lokasi, pengiriman, penimbangan, dan cara pembayaran sebelum bertransaksi.",
              },
            ].map((step, index) => (
              <li key={step.title} className="rounded-lg border border-light-outline-variant bg-white p-gutter-md">
                <p className="font-mono text-label-sm text-forest-green">LANGKAH {index + 1}</p>
                <h3 className="mt-2 text-title-md">{step.title}</h3>
                <p className="mt-2 text-body-sm text-light-on-surface-variant">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-8 pb-section">
        <div className="mb-gutter-lg flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wide text-forest-green">Pantauan pasar</p>
            <h2 className="mt-2 text-[26px] font-medium leading-[32px] tracking-[-0.5px] md:text-[40px] md:leading-[48px]">
              Harga terbaru
            </h2>
          </div>
          <Link href="/harga" className="text-label-lg underline underline-offset-4">
            Lihat semua harga →
          </Link>
        </div>
        <div className="relative mb-gutter-lg flex min-h-[240px] items-end overflow-hidden rounded-lg bg-forest-green p-6 text-white md:min-h-[300px] md:p-10">
          <Image
            src="/komoditas-prioritas.jpg"
            alt="Aneka komoditas hasil pertanian segar"
            fill
            sizes="(min-width: 1280px) 1216px, 95vw"
            className="object-cover"
            style={{ objectPosition: "center 58%" }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-dark-surface/80 via-dark-surface/35 to-transparent" />
          <div className="relative z-10 max-w-xl">
            <span className="rounded-full bg-lime-accent px-3 py-1.5 font-mono text-label-sm uppercase text-on-lime-accent">
              Komoditas prioritas
            </span>
            <p className="mt-4 text-title-lg md:text-headline-sm">
              Pantau harga hasil panen dengan informasi pasar yang lebih jelas.
            </p>
          </div>
        </div>
        <PriceTable items={prices.slice(0, 5)} />
      </section>

      <section className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-gutter-md px-8 pb-section md:grid-cols-3">
        <Link href="/bandingkan" className="group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-lg bg-forest-green p-gutter-xl text-white">
          <Image
            src="/pembanding-harga.jpg"
            alt="Petani memeriksa tanaman untuk membandingkan hasil pertanian"
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-dark-surface/35 to-transparent" />
          <div className="relative z-10">
            <h3 className="text-title-lg">Bandingkan harga antar pasar →</h3>
            <p className="mt-2 text-body-md text-white/85">Lihat selisih harga pasar Anda dengan pasar lain.</p>
          </div>
        </Link>
        <Link href="/panduan" className="flex min-h-[300px] flex-col justify-end rounded-lg bg-light-surface-container-low p-gutter-xl transition-colors duration-150 ease-out hover:bg-light-surface-container">
          <span className="mb-auto font-mono text-label-sm uppercase tracking-wide text-forest-green">Panduan TaniInfo</span>
          <h3 className="text-title-lg">Cara menggunakan TaniInfo →</h3>
          <p className="mt-2 text-body-md text-light-on-surface-variant">Tiga langkah membaca harga dan menghubungi pembeli.</p>
        </Link>
        <Link href="/mitra" className="group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-lg bg-dark-surface p-gutter-xl text-white">
          <Image
            src="/mitra-pembeli.jpg"
            alt="Fasilitas mitra pembeli hasil pertanian"
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-dark-surface/35 to-transparent" />
          <div className="relative z-10">
            <h3 className="text-title-lg">Mitra pembeli terverifikasi →</h3>
            <p className="mt-2 text-body-md text-white/85">{buyers.length} mitra siap dihubungi lewat WhatsApp.</p>
          </div>
        </Link>
      </section>
    </SiteShell>
  );
}
