"use client";

import { useState, useTransition } from "react";
import {
  approveMarketListing,
  rejectMarketListing,
  updateMarketListingStatus,
  type ActionResult,
} from "@/app/admin/actions";
import { waLink } from "@/lib/wa";

export type ManagedMarketListing = {
  id: string;
  farmerName: string;
  commodity: string;
  category: string;
  volume: number;
  unit: "kg" | "kuintal";
  minPurchase: number;
  price: number;
  region: string;
  harvestDate: string;
  whatsapp: string;
  photoUrl: string;
  status: "pending" | "approved" | "rejected" | "sold" | "inactive";
  reviewNote: string;
};

const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const numberFormat = new Intl.NumberFormat("id-ID");

const statusLabel: Record<ManagedMarketListing["status"], string> = {
  pending: "Menunggu verifikasi",
  approved: "Tayang",
  rejected: "Ditolak",
  sold: "Terjual",
  inactive: "Tidak aktif",
};

function ListingCard({ listing }: { listing: ManagedMarketListing }) {
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);

  function approve() {
    startTransition(async () => setResult(await approveMarketListing(listing.id)));
  }

  function reject() {
    startTransition(async () => setResult(await rejectMarketListing({ id: listing.id, note })));
  }

  function setStatus(status: "sold" | "inactive") {
    startTransition(async () => setResult(await updateMarketListingStatus({ id: listing.id, status })));
  }

  return (
    <article className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-white p-gutter-lg">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <h3 className="text-title-lg">{listing.commodity}</h3>
          <p className="text-body-sm text-light-on-surface-variant">{listing.farmerName} · {listing.region}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-label-sm ${listing.status === "approved" ? "bg-lime-accent text-on-lime-accent" : listing.status === "pending" ? "bg-light-warning-container text-light-on-warning-container" : "bg-light-surface-container text-light-on-surface-variant"}`}>
          {statusLabel[listing.status]}
        </span>
      </div>
      <p className="text-body-md">
        {currencyFormat.format(listing.price)} / {listing.unit} · {numberFormat.format(listing.volume)} {listing.unit}
        {" "}· minimum {numberFormat.format(listing.minPurchase)} {listing.unit}
      </p>
      <p className="text-body-sm text-light-on-surface-variant">
        Panen: {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(listing.harvestDate))}
        {" "}· WA: {listing.whatsapp}
      </p>
      {listing.photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={listing.photoUrl} alt={`Foto ${listing.commodity}`} className="h-48 w-full rounded-md bg-light-surface-container object-cover" loading="lazy" />
      )}
      {listing.reviewNote && <p className="text-body-sm text-red-700">Catatan: {listing.reviewNote}</p>}
      <div className="flex flex-wrap gap-gutter-sm">
        <a href={waLink(listing.whatsapp, `Halo ${listing.farmerName}, kami sedang memeriksa penawaran ${listing.commodity} yang Anda kirim ke TaniInfo.`)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm hover:bg-light-surface-container-low">
          Hubungi petani
        </a>
        {listing.status === "pending" && (
          <>
            <button type="button" onClick={approve} disabled={pending} className="rounded-full bg-lime-accent px-4 py-2 text-label-sm text-on-lime-accent disabled:opacity-40">
              Setujui &amp; tayangkan
            </button>
            <button type="button" onClick={reject} disabled={pending} className="rounded-full border border-red-200 px-4 py-2 text-label-sm text-red-700 disabled:opacity-40">
              Tolak
            </button>
          </>
        )}
        {listing.status === "approved" && (
          <>
            <button type="button" onClick={() => setStatus("sold")} disabled={pending} className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm disabled:opacity-40">
              Tandai terjual
            </button>
            <button type="button" onClick={() => setStatus("inactive")} disabled={pending} className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm disabled:opacity-40">
              Sembunyikan
            </button>
          </>
        )}
      </div>
      {listing.status === "pending" && (
        <label className="flex flex-col gap-1 text-label-sm">
          Catatan jika ditolak (opsional)
          <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={300} className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-sm outline-none focus:border-forest-green" />
        </label>
      )}
      {result && <p role="status" className={`text-body-sm ${result.ok ? "text-forest-green" : "text-red-700"}`}>{result.message}</p>}
    </article>
  );
}

export default function MarketListingManager({ listings }: { listings: ManagedMarketListing[] }) {
  const [filter, setFilter] = useState("pending");
  const visibleListings = filter === "all" ? listings : listings.filter((listing) => listing.status === filter);
  const counts = {
    pending: listings.filter((listing) => listing.status === "pending").length,
    approved: listings.filter((listing) => listing.status === "approved").length,
    all: listings.length,
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "all"] as const).map((value) => (
          <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`rounded-full px-4 py-2 text-label-sm ${filter === value ? "bg-forest-green text-white" : "border border-light-outline-variant hover:bg-light-surface-container-low"}`}>
            {value === "pending" ? `Menunggu (${counts.pending})` : value === "approved" ? `Tayang (${counts.approved})` : `Semua (${counts.all})`}
          </button>
        ))}
      </div>
      {visibleListings.length === 0 ? (
        <p className="rounded-md bg-light-surface-container-low p-gutter-lg text-body-md text-light-on-surface-variant">
          Tidak ada penawaran pada status ini.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
          {visibleListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        </div>
      )}
    </div>
  );
}
