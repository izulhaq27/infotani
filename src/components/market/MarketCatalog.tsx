"use client";

import { useMemo, useState } from "react";
import { waLink } from "@/lib/wa";
import type { MarketListingItem } from "@/lib/market-data";

const categoryLabels: Record<string, string> = {
  "padi-beras": "Padi & beras",
  hortikultura: "Hortikultura",
  palawija: "Palawija",
};

const numberFormat = new Intl.NumberFormat("id-ID");
const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function MarketCatalog({ listings }: { listings: MarketListingItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const regions = useMemo(
    () => [...new Set(listings.map((listing) => listing.region))].sort((a, b) => a.localeCompare(b, "id")),
    [listings]
  );
  const filtered = listings.filter((listing) => {
    const matchesQuery = `${listing.commodity} ${listing.farmerName} ${listing.region}`
      .toLocaleLowerCase("id")
      .includes(query.trim().toLocaleLowerCase("id"));
    return (
      matchesQuery &&
      (!category || listing.category === category) &&
      (!region || listing.region === region)
    );
  });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
        <label className="flex flex-col gap-1 text-label-lg">
          Cari komoditas atau petani
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Mis. gabah, cabai, Sleman"
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green"
          />
        </label>
        <label className="flex flex-col gap-1 text-label-lg">
          Kategori
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green"
          >
            <option value="">Semua kategori</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-label-lg">
          Wilayah
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green"
          >
            <option value="">Semua wilayah</option>
            {regions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg bg-light-surface-container-low p-gutter-lg text-body-md text-light-on-surface-variant">
          {listings.length === 0
            ? "Belum ada hasil panen terverifikasi yang tersedia."
            : "Tidak ada penawaran yang sesuai dengan pencarian."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((listing) => {
            const message = [
              `Halo ${listing.farmerName}, saya tertarik dengan penawaran ${listing.commodity} di TaniInfo.`,
              `Di katalog tercantum stok ${numberFormat.format(listing.volume)} ${listing.unit}, harga ${currencyFormat.format(listing.price)}/${listing.unit}, minimal pembelian ${numberFormat.format(listing.minPurchase)} ${listing.unit}, dan perkiraan panen ${new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(listing.harvestDate))}.`,
              "Mohon konfirmasi apakah stok dan harga tersebut masih berlaku.",
              "Jumlah yang saya butuhkan: [isi jumlah dan satuan].",
              "Mohon informasikan juga kualitas/grade, lokasi serah terima atau pengiriman beserta biayanya, waktu panen, cara penimbangan, dan metode pembayaran.",
            ].join("\n\n");
            return (
              <article key={listing.id} className="flex flex-col overflow-hidden rounded-lg border border-light-outline-variant bg-white">
                {listing.photoUrl ? (
                  // External image URLs are validated before they are saved.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.photoUrl}
                    alt={`${listing.commodity} hasil panen ${listing.farmerName}`}
                    className="h-52 w-full bg-light-surface-container object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-light-surface-container-low text-body-sm text-light-on-surface-variant">
                    Foto belum tersedia
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-gutter-md p-gutter-lg">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-label-sm uppercase text-forest-green">{categoryLabels[listing.category]}</p>
                      <h2 className="mt-1 text-title-lg">{listing.commodity}</h2>
                      <p className="text-body-sm text-light-on-surface-variant">{listing.region} · {listing.farmerName}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-lime-accent px-3 py-1 text-label-sm text-on-lime-accent">
                      Tersedia
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-light-outline-variant pt-gutter-md text-body-sm">
                    <div>
                      <dt className="text-light-on-surface-variant">Harga</dt>
                      <dd className="mt-1 font-semibold">{currencyFormat.format(listing.price)}/{listing.unit}</dd>
                    </div>
                    <div>
                      <dt className="text-light-on-surface-variant">Stok</dt>
                      <dd className="mt-1">{numberFormat.format(listing.volume)} {listing.unit}</dd>
                    </div>
                    <div>
                      <dt className="text-light-on-surface-variant">Min. pembelian</dt>
                      <dd className="mt-1">{numberFormat.format(listing.minPurchase)} {listing.unit}</dd>
                    </div>
                    <div>
                      <dt className="text-light-on-surface-variant">Perkiraan panen</dt>
                      <dd className="mt-1">
                        {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(listing.harvestDate))}
                      </dd>
                    </div>
                  </dl>
                  <a
                    href={waLink(listing.whatsapp, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex w-fit rounded-full bg-forest-green px-5 py-2.5 text-label-lg text-white transition-colors hover:brightness-110"
                  >
                    Tanya petani via WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
