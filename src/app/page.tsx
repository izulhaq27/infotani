import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import MarketSections, {
  type PublicBuyer,
  type PublicPrice,
} from "@/components/market/MarketSections";
import { connectDB } from "@/lib/mongodb";
import { normalizeWa, waLink } from "@/lib/wa";
import { Buyer } from "@/models/Buyer";
import { Price } from "@/models/Price";

async function LiveMarketData() {
  await connection();
  await connectDB();

  const [priceDocuments, buyerDocuments] = await Promise.all([
    Price.find().sort({ priceDate: -1 }).lean(),
    Buyer.find({ status: "verified" }).sort({ updatedAt: -1 }).lean(),
  ]);

  const prices: PublicPrice[] = priceDocuments.map((price) => ({
    id: String(price._id),
    commodity: price.commodity,
    category: String(price.category),
    region: price.region,
    market: price.market,
    unit: price.unit,
    isAvailable: price.isAvailable,
    price: typeof price.price === "number" ? price.price : null,
    source: price.source,
    pic: price.pic,
    priceDate: new Date(price.priceDate).toISOString(),
  }));

  const buyers: PublicBuyer[] = buyerDocuments.map((buyer) => ({
    id: String(buyer._id),
    name: buyer.name,
    region: buyer.region,
    address: buyer.address,
    commodities: buyer.commodities ?? [],
    minVolumeKg: buyer.minVolumeKg ?? 0,
    operatingHours: buyer.operatingHours ?? "",
    whatsapp: buyer.whatsapp,
  }));

  const contactNumber = process.env.TANIINFO_WA_NUMBER?.trim();
  const contactHref = contactNumber
    ? waLink(
        normalizeWa(contactNumber),
        "Halo TaniInfo, saya ingin bertanya tentang informasi harga hasil pertanian."
      )
    : undefined;

  return (
    <MarketSections
      prices={prices}
      buyers={buyers}
      contactHref={contactHref}
    />
  );
}

function PartnerIcon({
  name,
}: {
  name: "agriculture" | "support_agent" | "storefront" | "verified_user";
}) {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
    >
      {name === "agriculture" && (
        <>
          <path d="M4 20h16M12 20V9" />
          <path d="M12 14c-4.5 0-7-2.2-7-6 4.5 0 7 2.2 7 6ZM12 11c0-4 2.8-6.5 7-7 0 4.2-2.8 7-7 7Z" />
        </>
      )}
      {name === "support_agent" && (
        <>
          <circle cx="12" cy="8" r="3" />
          <path d="M5 20c0-3.7 2.8-6 7-6 2 0 3.6.5 4.7 1.5" />
          <path d="M4.5 12v-1a7.5 7.5 0 0 1 15 0v1M4.5 12H7v5H6a1.5 1.5 0 0 1-1.5-1.5V12Zm15 0H17v5h1a1.5 1.5 0 0 0 1.5-1.5V12Z" />
        </>
      )}
      {name === "storefront" && (
        <>
          <path d="M4 10v10h16V10M3 10l2-6h14l2 6" />
          <path d="M3 10c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0M9 20v-6h6v6" />
        </>
      )}
      {name === "verified_user" && (
        <>
          <circle cx="10" cy="8" r="3" />
          <path d="M4 19c0-3.2 2.4-5.5 6-5.5 1.5 0 2.7.3 3.7 1" />
          <path d="m17 13 4 1.5v3c0 2-1.7 3.5-4 4.5-2.3-1-4-2.5-4-4.5v-3L17 13Z" />
          <path d="m15.5 17.5 1.2 1.2 2-2.3" />
        </>
      )}
    </svg>
  );
}

function MarketLoading() {
  return (
    <section
      aria-label="Memuat data pasar"
      className="bg-light-surface-container-low px-[5vw] py-20"
    >
      <div className="w-full animate-pulse space-y-6">
        <div className="h-8 w-64 rounded-full bg-light-surface-container" />
        <div className="h-64 rounded-lg bg-light-surface-container" />
      </div>
    </section>
  );
}

export default function Home() {
  const contactNumber = process.env.TANIINFO_WA_NUMBER?.trim();
  const contactHref = contactNumber
    ? waLink(
        normalizeWa(contactNumber),
        "Halo TaniInfo, saya ingin bertanya tentang informasi harga hasil pertanian."
      )
    : "#mitra-pembeli";

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface">
      <header
        id="beranda"
        className="relative flex flex-col overflow-hidden bg-forest-green"
        style={{ minHeight: "max(100svh, 760px)" }}
      >
        <Image
          src="/sawah-taniinfo.jpg"
          alt="Petani bekerja di sawah dengan latar pegunungan"
          fill
          preload
          unoptimized
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "center 90%" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-dark-surface/75 via-dark-surface/20 to-dark-surface/85"
        />

        <nav
          aria-label="Navigasi utama"
          className="relative z-10 flex w-full items-center justify-between gap-4 px-[5vw] py-6"
        >
          <a
            href="#beranda"
            className="shrink-0 text-headline-sm font-semibold tracking-tight text-white"
          >
            TaniInfo.
          </a>
          <div className="hidden items-center gap-8 md:flex">
            <a className="text-body-md text-white transition-colors hover:text-lime-accent" href="#cek-harga">
              Cek Harga
            </a>
            <a className="text-body-md text-white transition-colors hover:text-lime-accent" href="#bandingkan">
              Bandingkan
            </a>
            <a className="text-body-md text-white transition-colors hover:text-lime-accent" href="#mitra-pembeli">
              Mitra Pembeli
            </a>
            <a className="text-body-md text-white transition-colors hover:text-lime-accent" href="#panduan">
              Panduan
            </a>
          </div>
          <a
            href={contactHref}
            className="inline-flex items-center justify-center rounded-full bg-lime-accent px-4 py-3 text-label-lg text-on-lime-accent transition-opacity hover:opacity-90 md:px-6"
          >
            Tanya via WhatsApp
          </a>
        </nav>

        <div className="relative z-10 w-full px-[5vw] pt-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-dark-surface/45 px-4 py-2 text-body-sm text-white backdrop-blur-md">
            <span aria-hidden="true" className="text-lime-accent">●</span>
            Dipercaya kelompok tani dan penyuluh lokal
          </span>
        </div>

        <div className="relative z-10 mt-auto flex w-full flex-col justify-between gap-8 px-[5vw] pb-14 pt-32 lg:flex-row lg:items-end">
          <div className="flex max-w-3xl flex-col items-start gap-5">
            <span className="rounded-full border border-white/30 bg-dark-surface/45 px-4 py-2 font-mono text-label-sm uppercase tracking-wide text-white backdrop-blur-md">
              Sistem informasi harga &amp; pemasaran hasil pertanian
            </span>
            <h1 className="max-w-3xl text-balance text-[32px] font-medium leading-[1.1] tracking-[-0.04em] text-white md:text-[64px]">
              Informasi harga dan pasar hasil panen dalam satu layanan.
            </h1>
            <p className="max-w-2xl text-pretty text-body-lg text-white/90">
              Data harga komoditas terstruktur lengkap dengan sumber, wilayah,
              dan tanggal pembaruan.
            </p>
          </div>
          <a
            href="#cek-harga"
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-lime-accent px-7 py-4 text-label-lg text-on-lime-accent transition-opacity hover:opacity-90"
          >
            Cek Harga Hari Ini <span aria-hidden="true">→</span>
          </a>
        </div>
      </header>

      <main>
        <section className="bg-light-surface px-[5vw] py-20 md:py-24">
          <div className="flex w-full flex-col items-center gap-8 text-center">
            <span className="rounded-full bg-lime-accent px-4 py-2 font-mono text-label-sm uppercase text-on-lime-accent">
              Tentang TaniInfo
            </span>
            <h2 className="text-balance text-[clamp(1.75rem,4vw,3rem)] font-medium leading-tight tracking-tight">
              Kami menghubungkan petani dengan data harga pasar yang jelas,
              transparan, dan sesuai wilayah.
            </h2>
            <div className="flex flex-wrap justify-center gap-x-10 gap-y-4 pt-3 text-light-outline">
              <span className="inline-flex items-center gap-2"><PartnerIcon name="agriculture" />Kelompok Tani</span>
              <span className="inline-flex items-center gap-2"><PartnerIcon name="support_agent" />Penyuluh Pertanian</span>
              <span className="inline-flex items-center gap-2"><PartnerIcon name="storefront" />Koperasi Lokal</span>
              <span className="inline-flex items-center gap-2"><PartnerIcon name="verified_user" />Dinas Terkait</span>
            </div>
          </div>
        </section>

        <Suspense fallback={<MarketLoading />}>
          <LiveMarketData />
        </Suspense>

        <section id="panduan" className="bg-light-surface-container-low px-[5vw] py-20 md:py-24">
          <div className="flex w-full flex-col gap-10">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="rounded-full bg-lime-accent px-4 py-2 font-mono text-label-sm uppercase text-on-lime-accent">
                  Cara penggunaan
                </span>
              </div>
              <h2 className="text-balance text-[clamp(1.625rem,4vw,2.5rem)] font-medium leading-tight lg:col-span-7">
                Akses informasi pasar itu mudah. Semua dimulai dari wilayah Anda.
              </h2>
            </div>

            <div className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
              <details className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-title-lg">
                  <span><span className="mr-8 font-mono text-body-sm text-light-on-surface-variant">01</span>Pilih komoditas dan wilayah</span>
                  <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pb-2 pl-0 pt-5 text-body-md text-light-on-surface-variant md:pl-14">
                  Pilih kategori dan wilayah untuk melihat harga acuan harian di
                  pasar terdekat.
                </p>
              </details>
              <details open className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-title-lg">
                  <span><span className="mr-8 font-mono text-body-sm text-light-on-surface-variant">02</span>Cek sumber, tanggal, dan bandingkan harga</span>
                  <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pb-2 pl-0 pt-5 text-body-md text-light-on-surface-variant md:pl-14">
                  Periksa sumber data serta waktu pembaruan sebelum mengambil
                  keputusan. Harga merupakan acuan dan dapat berubah menurut
                  kualitas, volume, dan lokasi transaksi.
                </p>
              </details>
              <details className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-title-lg">
                  <span><span className="mr-8 font-mono text-body-sm text-light-on-surface-variant">03</span>Hubungi mitra pembeli terverifikasi</span>
                  <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pb-2 pl-0 pt-5 text-body-md text-light-on-surface-variant md:pl-14">
                  Hubungi mitra pembeli yang sesuai dengan komoditas dan volume
                  panen Anda melalui WhatsApp.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface px-[5vw] pb-8 pt-14">
        <div className="flex w-full flex-col gap-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <h2 className="text-balance text-headline-md font-medium lg:col-span-5">
              Informasi pasar pertanian untuk mendukung keputusan jual petani.
            </h2>
            <div className="flex items-start gap-3 rounded-md border border-light-outline-variant bg-light-surface-container-low p-4 lg:col-span-7">
              <span aria-hidden="true" className="text-title-lg text-forest-green">ⓘ</span>
              <p className="text-body-sm text-light-on-surface-variant">
                <strong className="text-light-on-surface">Disclaimer:</strong>{" "}
                Data harga yang ditampilkan merupakan referensi pasar dan dapat
                berubah mengikuti kualitas hasil panen, volume pembelian, serta
                lokasi transaksi.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-5 border-t border-light-outline-variant py-6">
            <nav aria-label="Navigasi footer" className="flex flex-wrap gap-x-7 gap-y-3 text-body-sm text-light-on-surface-variant">
              <a href="#beranda" className="hover:text-light-on-surface">Beranda</a>
              <a href="#cek-harga" className="hover:text-light-on-surface">Cek Harga</a>
              <a href="#bandingkan" className="hover:text-light-on-surface">Pembanding Harga</a>
              <a href="#mitra-pembeli" className="hover:text-light-on-surface">Mitra Pembeli</a>
              <a href="#panduan" className="hover:text-light-on-surface">Panduan</a>
            </nav>
            <a href={contactHref} className="text-body-sm text-light-on-surface-variant hover:text-light-on-surface">
              Hubungi TaniInfo
            </a>
          </div>
          <div aria-hidden="true" className="overflow-hidden text-center text-[clamp(5rem,19vw,14rem)] font-bold leading-[0.8] tracking-[-0.08em] text-light-surface-container">
            TaniInfo.
          </div>
          <div className="flex flex-col items-center justify-between gap-3 border-t border-light-outline-variant pt-5 text-center font-mono text-label-sm uppercase text-light-outline sm:flex-row sm:text-left">
            <span>© 2026 TaniInfo Indonesia. Seluruh hak cipta dilindungi.</span>
            <span>Informasi harga pertanian</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
