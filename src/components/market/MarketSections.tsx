"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { formatRupiah, formatUpdate, priceStatus } from "@/lib/price-utils";
import { waLink } from "@/lib/wa";

export type PublicPrice = {
  id: string;
  commodity: string;
  category: string;
  region: string;
  market: string;
  unit: string;
  isAvailable: boolean;
  price: number | null;
  source: string;
  pic: string;
  priceDate: string;
};

export type PublicBuyer = {
  id: string;
  name: string;
  region: string;
  address: string;
  commodities: string[];
  minVolumeKg: number;
  operatingHours: string;
  whatsapp: string;
};

const categories = [
  { id: "padi-beras", label: "Padi & Beras" },
  { id: "hortikultura", label: "Hortikultura" },
  { id: "palawija", label: "Palawija" },
] as const;

type CategoryId = (typeof categories)[number]["id"];
type CategoryFilter = CategoryId | "all";

const categoryLabel = (category: string) =>
  categories.find((item) => item.id === category)?.label ?? "Komoditas";

function StatusBadge({ price }: { price: PublicPrice }) {
  const status = priceStatus(price);
  const toneClass = {
    ok: "bg-lime-accent text-on-lime-accent",
    warning: "bg-light-warning-container text-light-on-warning-container",
    neutral: "bg-light-surface-container text-light-on-surface-variant",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 font-mono text-label-sm ${toneClass[status.tone]}`}>
      {status.label}
    </span>
  );
}

export default function MarketSections({
  prices,
  buyers,
  contactHref,
}: {
  prices: PublicPrice[];
  buyers: PublicBuyer[];
  contactHref?: string;
}) {
  const [priceCategory, setPriceCategory] = useState<CategoryFilter>("all");
  const [buyerCategory, setBuyerCategory] = useState<CategoryFilter>("all");
  const [region, setRegion] = useState("all");
  const [compareCommodity, setCompareCommodity] = useState(
    prices.find((price) => price.isAvailable && price.price !== null)?.commodity ?? ""
  );

  const regions = useMemo(
    () => [...new Set(prices.map((price) => price.region))].sort((a, b) => a.localeCompare(b, "id")),
    [prices]
  );
  const filteredPrices = prices.filter(
    (price) =>
      (priceCategory === "all" || price.category === priceCategory) &&
      (region === "all" || price.region === region)
  );
  const availablePrices = prices.filter(
    (price) => price.isAvailable && price.price !== null
  );
  const comparablePrices = availablePrices.filter(
    (price) => price.commodity === compareCommodity
  );
  const availableCommodities = [
    ...new Set(availablePrices.map((price) => price.commodity)),
  ].sort((a, b) => a.localeCompare(b, "id"));
  const featuredPrices = availablePrices.slice(0, 2);
  const completeness = prices.length
    ? Math.round(
        (prices.filter((price) => price.source.trim() && price.pic.trim()).length /
          prices.length) *
          100
      )
    : 0;
  const lowestPrice = comparablePrices.reduce<PublicPrice | null>(
    (lowest, price) =>
      !lowest || (price.price ?? Infinity) < (lowest.price ?? Infinity)
        ? price
        : lowest,
    null
  );
  const highestPrice = comparablePrices.reduce<PublicPrice | null>(
    (highest, price) =>
      !highest || (price.price ?? -Infinity) > (highest.price ?? -Infinity)
        ? price
        : highest,
    null
  );

  const commoditiesByCategory = new Map<CategoryId, Set<string>>(
    categories.map(({ id }) => [
      id,
      new Set(
        prices
          .filter((price) => price.category === id)
          .map((price) => price.commodity.toLocaleLowerCase("id-ID"))
      ),
    ])
  );
  const filteredBuyers =
    buyerCategory === "all"
      ? buyers
      : buyers.filter((buyer) =>
          buyer.commodities.some((commodity) =>
            commoditiesByCategory
              .get(buyerCategory)
              ?.has(commodity.toLocaleLowerCase("id-ID"))
          )
        );
  const primaryContact = contactHref ?? (buyers[0]
    ? waLink(
        buyers[0].whatsapp,
        `Halo ${buyers[0].name}, saya ingin bertanya tentang pembelian hasil pertanian.`
      )
    : "#mitra-pembeli");

  return (
    <>
      <section id="cek-harga" className="bg-light-surface-container-low px-[5vw] py-20">
        <div className="flex w-full flex-col gap-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="flex max-w-2xl flex-col items-start gap-4">
              <span className="rounded-full bg-lime-accent px-4 py-2 font-mono text-label-sm uppercase text-on-lime-accent">
                Data pasar terkini
              </span>
              <h2 className="text-balance text-[clamp(1.625rem,4vw,2.5rem)] font-medium leading-tight">
                Pantau harga komoditas, bandingkan pasar, dan temukan pembeli.
              </h2>
            </div>
            <a
              href="#daftar-harga"
              className="inline-flex shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface px-6 py-3 text-label-lg transition-colors hover:bg-light-surface-container"
            >
              Lihat semua harga
            </a>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <article className="flex flex-col gap-4 lg:col-span-6">
              <div
                className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br from-[#a9a16d] via-[#687f48] to-[#193c29] p-6"
              >
                <Image
                  src="/komoditas-prioritas.jpg"
                  alt="Aneka hasil panen berupa cabai, tomat, dan sayuran"
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                  style={{ objectPosition: "center 68%" }}
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-dark-surface/20 to-transparent" />
                <span className="relative z-10 w-fit rounded-full bg-light-surface px-4 py-2 font-mono text-label-sm uppercase">
                  Komoditas prioritas
                </span>
                <div className="relative z-10 flex flex-wrap gap-2">
                  {featuredPrices.length ? (
                    featuredPrices.map((price) => (
                      <span key={price.id} className="rounded-full bg-dark-surface/75 px-3 py-2 font-mono text-label-sm text-white">
                        {price.commodity} · {formatRupiah(price.price ?? 0)}/{price.unit}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full bg-dark-surface/75 px-3 py-2 text-body-sm text-white">
                      Harga terbaru akan tampil di sini
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-3 px-1">
                <h3 className="max-w-xl text-title-lg">
                  Daftar harga harian per wilayah, lengkap dengan sumber dan pembaruan.
                </h3>
                <span className="font-mono text-body-sm text-light-on-surface-variant">
                  {prices.length} data
                </span>
              </div>
            </article>

            <article className="flex min-h-[250px] flex-col justify-between rounded-lg bg-dark-surface p-7 text-white lg:col-span-3">
              <div>
                <p className="text-[clamp(2rem,4vw,4rem)] font-medium tabular-nums">
                  {completeness}%
                </p>
                <p className="mt-2 text-body-sm text-dark-on-surface-variant">
                  Kelengkapan sumber dan penanggung jawab pada data harga.
                </p>
              </div>
              <div className="flex items-end justify-between gap-4 pt-8">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-dark-surface-container text-xl text-lime-accent" aria-hidden="true">
                  ✓
                </span>
                <p className="text-right font-mono text-label-sm uppercase text-dark-on-surface-variant">
                  {regions.length} wilayah pantauan
                </p>
              </div>
            </article>

            <article
              id="bandingkan"
              className="relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br from-[#71836b] via-[#465c47] to-dark-surface p-5 text-white lg:col-span-3"
            >
              <Image
                src="/pembanding-harga.jpg"
                alt="Petani memeriksa tanaman di rumah kaca"
                fill
                unoptimized
                sizes="(min-width: 1024px) 25vw, 100vw"
                className="object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-dark-surface/40 to-dark-surface/80" />
              <span className="relative z-10 w-fit rounded-full bg-light-surface px-4 py-2 font-mono text-label-sm uppercase text-light-on-surface">
                Pembanding harga
              </span>
              <div className="relative z-10 flex flex-col gap-3">
                {availableCommodities.length > 0 && (
                  <label className="flex flex-col gap-1 font-mono text-label-sm text-white">
                    Pilih komoditas
                    <select
                      value={compareCommodity}
                      onChange={(event) => setCompareCommodity(event.target.value)}
                      className="rounded-sm border border-white/40 bg-light-surface px-3 py-2 font-sans text-body-sm text-light-on-surface"
                    >
                      {availableCommodities.map((commodity) => (
                        <option key={commodity} value={commodity} className="bg-white text-[#111311]">
                          {commodity}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {lowestPrice && highestPrice && comparablePrices.length > 1 ? (
                  <div className="flex flex-col gap-2 text-body-sm">
                    <p>Terendah: {formatRupiah(lowestPrice.price ?? 0)} · {lowestPrice.market}</p>
                    <p>Tertinggi: {formatRupiah(highestPrice.price ?? 0)} · {highestPrice.market}</p>
                  </div>
                ) : lowestPrice ? (
                  <p className="text-body-sm">
                    {compareCommodity}: {formatRupiah(lowestPrice.price ?? 0)} · {lowestPrice.market}
                    <span className="block text-white/75">Belum ada harga komoditas ini dari pasar lain.</span>
                  </p>
                ) : (
                  <p className="text-body-sm">Harga untuk perbandingan belum tersedia.</p>
                )}
              </div>
            </article>
          </div>

          <section id="daftar-harga" className="scroll-mt-6 rounded-lg border border-light-outline-variant bg-light-surface p-5 md:p-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <h3 className="text-headline-sm">Harga komoditas</h3>
                <p className="mt-2 text-body-sm text-light-on-surface-variant">
                  Harga acuan disertai pasar, sumber data, dan waktu pembaruan.
                </p>
              </div>
              <label className="flex flex-col gap-2 text-label-lg">
                Wilayah
                <select
                  value={region}
                  onChange={(event) => setRegion(event.target.value)}
                  className="min-w-52 rounded-full border border-light-outline-variant bg-light-surface px-4 py-3 text-body-md"
                >
                  <option value="all">Semua wilayah</option>
                  {regions.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter kategori harga">
              <button
                type="button"
                aria-pressed={priceCategory === "all"}
                onClick={() => setPriceCategory("all")}
                className={`rounded-full px-4 py-2 text-label-lg transition-colors ${priceCategory === "all" ? "bg-lime-accent text-on-lime-accent" : "border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:bg-light-surface-container"}`}
              >
                Semua komoditas
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={priceCategory === item.id}
                  onClick={() => setPriceCategory(item.id)}
                  className={`rounded-full px-4 py-2 text-label-lg transition-colors ${priceCategory === item.id ? "bg-lime-accent text-on-lime-accent" : "border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:bg-light-surface-container"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant font-mono text-label-sm uppercase text-light-on-surface-variant">
                    <th className="py-3 pr-4 font-medium">Komoditas</th>
                    <th className="py-3 pr-4 font-medium">Pasar / Wilayah</th>
                    <th className="py-3 pr-4 font-medium">Harga</th>
                    <th className="py-3 pr-4 font-medium">Sumber &amp; pembaruan</th>
                    <th className="py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrices.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-body-md text-light-on-surface-variant">
                        {prices.length
                          ? "Belum ada harga untuk filter yang dipilih."
                          : "Data harga belum tersedia. Silakan cek kembali nanti."}
                      </td>
                    </tr>
                  ) : (
                    filteredPrices.map((price) => (
                      <tr key={price.id} className="border-b border-light-outline-variant last:border-0">
                        <td className="py-4 pr-4">
                          <p className="text-title-md">{price.commodity}</p>
                          <p className="text-body-sm text-light-on-surface-variant">
                            {categoryLabel(price.category)} · per {price.unit}
                          </p>
                        </td>
                        <td className="py-4 pr-4">
                          <p className="text-body-md">{price.market}</p>
                          <p className="text-body-sm text-light-on-surface-variant">{price.region}</p>
                        </td>
                        <td className="py-4 pr-4 font-mono text-body-md tabular-nums">
                          {price.isAvailable && price.price !== null
                            ? formatRupiah(price.price)
                            : "Belum tersedia"}
                        </td>
                        <td className="py-4 pr-4">
                          <p className="text-body-md">{price.source}</p>
                          <p className="text-body-sm text-light-on-surface-variant">
                            {price.pic} · {formatUpdate(price.priceDate)}
                          </p>
                        </td>
                        <td className="py-4"><StatusBadge price={price} /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>

      <section id="mitra-pembeli" className="bg-dark-surface py-12">
        <div className="flex w-full flex-col gap-10 bg-dark-surface px-[5vw] py-6 text-white md:py-12">
          <div className="flex flex-col justify-between gap-5 border-b border-dark-outline-variant pb-7 lg:flex-row lg:items-end">
            <h2 className="max-w-2xl text-balance text-[clamp(1.75rem,4vw,3rem)] font-medium leading-tight">
              Mitra pembeli terverifikasi dan siap bermitra.
            </h2>
            <p className="max-w-md text-body-md text-dark-on-surface-variant">
              Mitra yang ditampilkan telah melewati proses verifikasi identitas,
              alamat, dan kontak.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-6 border-b border-dark-outline-variant pb-8 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter kategori mitra">
                <button
                  type="button"
                  aria-pressed={buyerCategory === "all"}
                  onClick={() => setBuyerCategory("all")}
                  className={`rounded-full px-4 py-2 font-mono text-label-sm transition-colors ${buyerCategory === "all" ? "bg-lime-accent text-on-lime-accent" : "border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant hover:text-white"}`}
                >
                  Semua
                </button>
                {categories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={buyerCategory === item.id}
                    onClick={() => setBuyerCategory(item.id)}
                    className={`rounded-full px-4 py-2 font-mono text-label-sm transition-colors ${buyerCategory === item.id ? "bg-lime-accent text-on-lime-accent" : "border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant hover:text-white"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="mt-4 max-w-md text-body-sm text-dark-on-surface-variant">
                Hubungi mitra secara langsung untuk menanyakan kapasitas serap dan
                kebutuhan komoditas.
              </p>
            </div>
            <a
              href={primaryContact}
              target={primaryContact.startsWith("https://") ? "_blank" : undefined}
              rel={primaryContact.startsWith("https://") ? "noopener noreferrer" : undefined}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-opacity hover:opacity-90"
            >
              Chat WhatsApp TaniInfo <span aria-hidden="true">↗</span>
            </a>
          </div>

          {filteredBuyers.length === 0 ? (
            <p className="rounded-md border border-dark-outline-variant bg-dark-surface-container p-6 text-body-md text-dark-on-surface-variant">
              {buyers.length
                ? "Belum ada mitra terverifikasi untuk kategori tersebut."
                : "Belum ada mitra pembeli terverifikasi. Silakan cek kembali nanti."}
            </p>
          ) : (
            <div className="grid gap-6">
              {filteredBuyers.map((buyer) => {
                const message = `Halo ${buyer.name}, saya ingin bertanya tentang pembelian ${buyer.commodities.join(", ")}.`;
                const whatsappHref = waLink(buyer.whatsapp, message);

                return (
                  <article key={buyer.id} className="grid gap-7 border-b border-dark-outline-variant pb-8 last:border-0 last:pb-0 lg:grid-cols-12 lg:items-center">
                    <div className="flex flex-col gap-3 lg:col-span-4">
                      <h3 className="text-headline-sm">{buyer.name}</h3>
                      <p className="font-mono text-label-sm uppercase text-dark-on-surface-variant">{buyer.region}</p>
                      <p className="flex items-start gap-2 text-body-sm text-dark-on-surface-variant">
                        <span aria-hidden="true" className="text-lime-accent">⌖</span>
                        {buyer.address}
                      </p>
                    </div>
                    <div className="flex flex-col gap-4 lg:col-span-5">
                      <span className="w-fit rounded-full bg-lime-accent px-4 py-2 font-mono text-label-sm uppercase text-on-lime-accent">
                        Terverifikasi
                      </span>
                      <p className="text-body-md text-dark-on-surface-variant">
                        Menyerap {buyer.commodities.length
                          ? buyer.commodities.join(", ")
                          : "hasil pertanian"}.
                      </p>
                      <div className="flex flex-wrap gap-x-8 gap-y-3 text-body-sm">
                        {buyer.operatingHours && (
                          <p>
                            <span className="block font-mono text-label-sm text-dark-on-surface-variant">Operasional</span>
                            {buyer.operatingHours}
                          </p>
                        )}
                        <p>
                          <span className="block font-mono text-label-sm text-dark-on-surface-variant">Min. volume</span>
                          {buyer.minVolumeKg.toLocaleString("id-ID")} kg / transaksi
                        </p>
                      </div>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-2 rounded-full border border-dark-outline-variant px-5 py-2.5 text-label-lg transition-colors hover:border-lime-accent hover:text-lime-accent"
                      >
                        Hubungi {buyer.name} <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                    <div
                      className="relative min-h-52 overflow-hidden rounded-lg border border-dark-outline-variant bg-gradient-to-br from-[#c5bd8d] to-[#4f6648] lg:col-span-3"
                    >
                      <Image
                        src="/mitra-pembeli.jpg"
                        alt={`Gudang mitra pembeli ${buyer.name}`}
                        fill
                        unoptimized
                        sizes="(min-width: 1024px) 25vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
