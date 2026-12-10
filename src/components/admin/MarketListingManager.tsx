"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  approveMarketListing,
  deleteMarketListing,
  rejectMarketListing,
  updateMarketListing,
  updateMarketListingStatus,
  type ActionResult,
} from "@/app/admin/actions";
import AdminDateFilter from "@/components/admin/AdminDateFilter";
import { adminDateLabel, matchesAdminDate, type AdminDatePeriod } from "@/lib/admin-date";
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
  createdAt: string;
};

const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const numberFormat = new Intl.NumberFormat("id-ID");
const inputClass =
  "rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-sm outline-none focus:border-forest-green";

const statusLabel: Record<ManagedMarketListing["status"], string> = {
  pending: "Menunggu verifikasi",
  approved: "Tayang",
  rejected: "Ditolak",
  sold: "Terjual",
  inactive: "Tidak aktif",
};

function ListingEditForm({
  listing,
  onCancel,
  onSaved,
}: {
  listing: ManagedMarketListing;
  onCancel: () => void;
  onSaved: (result: ActionResult) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const response = await updateMarketListing(formData);
      setResult(response);
      if (response.ok) onSaved(response);
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-gutter-sm border-t border-light-outline-variant pt-gutter-md md:grid-cols-2">
      <input type="hidden" name="id" value={listing.id} />
      <label className="flex flex-col gap-1 text-label-sm">Nama petani
        <input name="farmerName" required defaultValue={listing.farmerName} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">WhatsApp
        <input name="whatsapp" type="tel" required defaultValue={listing.whatsapp} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Komoditas
        <input name="commodity" required defaultValue={listing.commodity} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Kategori
        <select name="category" defaultValue={listing.category} className={inputClass}>
          <option value="padi-beras">Padi &amp; beras</option>
          <option value="hortikultura">Hortikultura</option>
          <option value="palawija">Palawija</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Jumlah panen
        <input name="volume" type="number" min="0.1" step="0.1" required defaultValue={listing.volume} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Satuan
        <select name="unit" defaultValue={listing.unit} className={inputClass}>
          <option value="kg">kg</option>
          <option value="kuintal">kuintal</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Harga per satuan (Rp)
        <input name="price" type="number" min="1" step="1" required defaultValue={listing.price} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Minimal pembelian
        <input name="minPurchase" type="number" min="0.1" step="0.1" required defaultValue={listing.minPurchase} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Wilayah
        <input name="region" required defaultValue={listing.region} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Perkiraan tanggal panen
        <input name="harvestDate" type="date" required defaultValue={listing.harvestDate.slice(0, 10)} className={inputClass} />
      </label>
      <div className="flex flex-wrap gap-gutter-sm md:col-span-2">
        <button type="submit" disabled={pending} className="rounded-full bg-lime-accent px-4 py-2 text-label-sm text-on-lime-accent disabled:opacity-40">
          {pending ? "Menyimpan…" : "Simpan perubahan"}
        </button>
        <button type="button" onClick={onCancel} disabled={pending} className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm">
          Batal
        </button>
        {result && !result.ok && <p role="status" className="text-body-sm text-red-700">{result.message}</p>}
      </div>
    </form>
  );
}

function ListingCard({
  listing,
  onDeleted,
}: {
  listing: ManagedMarketListing;
  onDeleted: (result: ActionResult) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [editing, setEditing] = useState(false);

  function approve() {
    startTransition(async () => setResult(await approveMarketListing(listing.id)));
  }

  function reject() {
    startTransition(async () => setResult(await rejectMarketListing({ id: listing.id, note })));
  }

  function setStatus(status: "sold" | "inactive") {
    startTransition(async () => setResult(await updateMarketListingStatus({ id: listing.id, status })));
  }

  function remove() {
    if (!window.confirm("Hapus penawaran ini? Jika penawaran pernah tayang, kuota langganan yang terpakai tidak dikembalikan.")) return;
    startTransition(async () => {
      const response = await deleteMarketListing(listing.id);
      setResult(response);
      if (response.ok) onDeleted(response);
    });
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
      <p className="text-body-sm text-light-on-surface-variant">Diajukan: {adminDateLabel(listing.createdAt)}</p>
      {editing ? (
        <ListingEditForm
          listing={listing}
          onCancel={() => setEditing(false)}
          onSaved={(response) => { setEditing(false); setResult(response); }}
        />
      ) : (
        <>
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
        </>
      )}
      {!editing && (
        <div className="flex flex-wrap gap-gutter-sm">
          <button type="button" onClick={() => setEditing(true)} disabled={pending} className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm disabled:opacity-40">
            Edit
          </button>
          <button type="button" onClick={remove} disabled={pending} className="rounded-full border border-red-200 px-4 py-2 text-label-sm text-red-700 disabled:opacity-40">
            Hapus
          </button>
        </div>
      )}
      {result && <p role="status" className={`text-body-sm ${result.ok ? "text-forest-green" : "text-red-700"}`}>{result.message}</p>}
    </article>
  );
}

export default function MarketListingManager({ listings }: { listings: ManagedMarketListing[] }) {
  const [filter, setFilter] = useState("pending");
  const [datePeriod, setDatePeriod] = useState<AdminDatePeriod>("all");
  const [selectedDate, setSelectedDate] = useState("");
  const statusFilteredListings = filter === "all" ? listings : listings.filter((listing) => listing.status === filter);
  const visibleListings = statusFilteredListings.filter((listing) =>
    matchesAdminDate(listing.createdAt, datePeriod, selectedDate)
  );
  const counts = {
    pending: listings.filter((listing) => listing.status === "pending").length,
    approved: listings.filter((listing) => listing.status === "approved").length,
    all: listings.length,
  };
  const todayCount = listings.filter((listing) => matchesAdminDate(listing.createdAt, "today", "")).length;
  const yesterdayCount = listings.filter((listing) => matchesAdminDate(listing.createdAt, "yesterday", "")).length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <p className="text-body-sm text-light-on-surface-variant">
        Penawaran masuk: {todayCount} hari ini · {yesterdayCount} kemarin · {listings.length} total.
      </p>
      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "all"] as const).map((value) => (
          <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`rounded-full px-4 py-2 text-label-sm ${filter === value ? "bg-forest-green text-white" : "border border-light-outline-variant hover:bg-light-surface-container-low"}`}>
            {value === "pending" ? `Menunggu (${counts.pending})` : value === "approved" ? `Tayang (${counts.approved})` : `Semua (${counts.all})`}
          </button>
        ))}
      </div>
      <AdminDateFilter
        period={datePeriod}
        selectedDate={selectedDate}
        onPeriodChange={setDatePeriod}
        onDateChange={setSelectedDate}
      />
      {visibleListings.length === 0 ? (
        <p className="rounded-md bg-light-surface-container-low p-gutter-lg text-body-md text-light-on-surface-variant">
          {datePeriod === "custom" && !selectedDate
            ? "Pilih tanggal pada kalender untuk melihat penawaran."
            : "Tidak ada penawaran pada status dan tanggal ini."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
          {visibleListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onDeleted={(response) => {
                if (response.ok) setFilter("all");
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
