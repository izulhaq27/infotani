"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  activateFarmerSubscription,
  createFarmerSubscription,
  deleteFarmerSubscription,
  rejectFarmerSubscription,
  updateFarmerSubscription,
  type ActionResult,
} from "@/app/admin/actions";
import AdminDateFilter from "@/components/admin/AdminDateFilter";
import { adminDateLabel, matchesAdminDate, type AdminDatePeriod } from "@/lib/admin-date";
import type { PublicSubscriptionPackage } from "@/lib/market-data";
import { waLink } from "@/lib/wa";

export type ManagedFarmerSubscription = {
  id: string;
  farmerName: string;
  whatsapp: string;
  packageName: string;
  price: number;
  durationDays: number;
  listingLimit: number | null;
  usedListings: number;
  status: "pending" | "active" | "rejected";
  createdAt: string;
  startsAt: string | null;
  expiresAt: string | null;
};

const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const inputClass =
  "rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-sm outline-none focus:border-forest-green";

function CreateSubscriptionRequestForm({
  packages,
  onSaved,
  onCancel,
}: {
  packages: PublicSubscriptionPackage[];
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const response = await createFarmerSubscription(formData);
      setResult(response);
      if (response.ok) {
        form.reset();
        onSaved(response.message);
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md md:grid-cols-3">
      <label className="flex flex-col gap-1 text-label-sm">Nama petani
        <input name="farmerName" required minLength={2} maxLength={100} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">WhatsApp
        <input name="whatsapp" type="tel" required placeholder="08xxxxxxxxxx" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Paket
        <select name="packageId" required defaultValue="" className={inputClass}>
          <option value="" disabled>Pilih paket aktif</option>
          {packages.map((subscriptionPackage) => (
            <option key={subscriptionPackage.id} value={subscriptionPackage.id}>
              {subscriptionPackage.name} — {currencyFormat.format(subscriptionPackage.price)}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-gutter-sm md:col-span-3">
        <button type="submit" disabled={pending || packages.length === 0} className="rounded-full bg-lime-accent px-4 py-2 text-label-sm text-on-lime-accent disabled:opacity-40">
          {pending ? "Menyimpan…" : "Tambah permintaan"}
        </button>
        <button type="button" onClick={onCancel} disabled={pending} className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm">
          Batal
        </button>
        {packages.length === 0 && <p className="text-body-sm text-light-on-surface-variant">Buat paket aktif sebelum menambahkan permintaan.</p>}
        {result && !result.ok && <p role="status" className="text-body-sm text-red-700">{result.message}</p>}
      </div>
    </form>
  );
}

function SubscriptionEditForm({
  subscription,
  onCancel,
  onSaved,
}: {
  subscription: ManagedFarmerSubscription;
  onCancel: () => void;
  onSaved: (result: ActionResult) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const response = await updateFarmerSubscription(formData);
      setResult(response);
      if (response.ok) onSaved(response);
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-gutter-sm border-t border-light-outline-variant pt-gutter-md md:grid-cols-2">
      <input type="hidden" name="id" value={subscription.id} />
      <label className="flex flex-col gap-1 text-label-sm">Nama petani
        <input name="farmerName" required defaultValue={subscription.farmerName} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">WhatsApp
        <input name="whatsapp" type="tel" required defaultValue={subscription.whatsapp} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Paket
        <input name="packageName" required defaultValue={subscription.packageName} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Harga (Rp)
        <input name="price" type="number" min="0" step="1" required defaultValue={subscription.price} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Durasi (hari)
        <input name="durationDays" type="number" min="1" step="1" required defaultValue={subscription.durationDays} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-sm">Batas penawaran (kosong = tanpa batas)
        <input name="listingLimit" type="number" min="1" step="1" defaultValue={subscription.listingLimit ?? ""} className={inputClass} />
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

function SubscriptionCard({ subscription }: { subscription: ManagedFarmerSubscription }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [editing, setEditing] = useState(false);
  const expired = subscription.status === "active" && subscription.expiresAt !== null && new Date(subscription.expiresAt) <= new Date();
  const label = expired ? "Kedaluwarsa" : {
    pending: "Menunggu pembayaran",
    active: "Aktif",
    rejected: "Ditolak",
  }[subscription.status];

  function activate() {
    startTransition(async () => setResult(await activateFarmerSubscription(subscription.id)));
  }

  function reject() {
    if (!window.confirm(`Tolak permintaan langganan ${subscription.farmerName}?`)) return;
    startTransition(async () => setResult(await rejectFarmerSubscription(subscription.id)));
  }

  function remove() {
    if (!window.confirm(`Hapus permintaan langganan ${subscription.farmerName}?`)) return;
    startTransition(async () => setResult(await deleteFarmerSubscription(subscription.id)));
  }

  const waMessage = `Halo ${subscription.farmerName}, terkait permintaan langganan paket ${subscription.packageName} (ID ${subscription.id}) di TaniInfo.`;

  return (
    <article className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-white p-gutter-lg">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-title-lg">{subscription.farmerName}</h3>
          <p className="text-body-sm text-light-on-surface-variant">{subscription.packageName} · {currencyFormat.format(subscription.price)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-label-sm ${subscription.status === "active" && !expired ? "bg-lime-accent text-on-lime-accent" : subscription.status === "pending" ? "bg-light-warning-container text-light-on-warning-container" : "bg-light-surface-container text-light-on-surface-variant"}`}>
          {label}
        </span>
      </div>
      <p className="text-body-sm text-light-on-surface-variant">Diajukan: {adminDateLabel(subscription.createdAt)}</p>
      {editing ? (
        <SubscriptionEditForm
          subscription={subscription}
          onCancel={() => setEditing(false)}
          onSaved={(response) => { setEditing(false); setResult(response); }}
        />
      ) : (
      <>
      <dl className="grid grid-cols-2 gap-gutter-md text-body-sm">
        <div><dt className="text-light-on-surface-variant">WhatsApp</dt><dd className="mt-1 font-mono">{subscription.whatsapp}</dd></div>
        <div><dt className="text-light-on-surface-variant">Durasi</dt><dd className="mt-1">{subscription.durationDays} hari</dd></div>
        <div><dt className="text-light-on-surface-variant">Batas tayang</dt><dd className="mt-1">{subscription.usedListings} / {subscription.listingLimit ?? "tanpa batas"}</dd></div>
        {subscription.expiresAt && (
          <div className="col-span-2"><dt className="text-light-on-surface-variant">Masa aktif sampai</dt><dd className="mt-1">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(subscription.expiresAt))}</dd></div>
        )}
      </dl>
      <div className="flex flex-wrap gap-gutter-sm">
        <a href={waLink(subscription.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm hover:bg-light-surface-container-low">
          Hubungi petani
        </a>
        {subscription.status === "pending" && (
          <>
            <button type="button" onClick={activate} disabled={pending} className="rounded-full bg-lime-accent px-4 py-2 text-label-sm text-on-lime-accent disabled:opacity-40">
              {pending ? "Memproses…" : "Konfirmasi pembayaran & aktifkan"}
            </button>
            <button type="button" onClick={reject} disabled={pending} className="rounded-full border border-red-200 px-4 py-2 text-label-sm text-red-700 disabled:opacity-40">
              Tolak
            </button>
          </>
        )}
        {subscription.status === "pending" && (
          <button type="button" onClick={() => setEditing(true)} disabled={pending} className="rounded-full border border-light-outline-variant px-4 py-2 text-label-sm disabled:opacity-40">
            Edit
          </button>
        )}
        {subscription.status !== "active" && (
          <button type="button" onClick={remove} disabled={pending} className="rounded-full border border-red-200 px-4 py-2 text-label-sm text-red-700 disabled:opacity-40">
            Hapus
          </button>
        )}
      </div>
      </>
      )}
      {result && <p role="status" className={`text-body-sm ${result.ok ? "text-forest-green" : "text-red-700"}`}>{result.message}</p>}
    </article>
  );
}

export default function FarmerSubscriptionManager({
  subscriptions,
  packages,
}: {
  subscriptions: ManagedFarmerSubscription[];
  packages: PublicSubscriptionPackage[];
}) {
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ManagedFarmerSubscription["status"]>("all");
  const [datePeriod, setDatePeriod] = useState<AdminDatePeriod>("all");
  const [selectedDate, setSelectedDate] = useState("");
  const pendingCount = subscriptions.filter((subscription) => subscription.status === "pending").length;
  const todayCount = subscriptions.filter((subscription) => matchesAdminDate(subscription.createdAt, "today", "")).length;
  const yesterdayCount = subscriptions.filter((subscription) => matchesAdminDate(subscription.createdAt, "yesterday", "")).length;
  const visibleSubscriptions = subscriptions.filter((subscription) =>
    (statusFilter === "all" || subscription.status === statusFilter) &&
    matchesAdminDate(subscription.createdAt, datePeriod, selectedDate)
  );
  return (
    <div className="flex flex-col gap-gutter-md">
      {notice && <p role="status" className="text-body-sm text-forest-green">{notice}</p>}
      {!creating ? (
        <button type="button" onClick={() => setCreating(true)} className="w-fit rounded-full bg-lime-accent px-5 py-2.5 text-label-lg text-on-lime-accent hover:brightness-95">
          Tambah permintaan langganan
        </button>
      ) : (
        <CreateSubscriptionRequestForm
          packages={packages}
          onCancel={() => setCreating(false)}
          onSaved={(message) => { setNotice(message); setCreating(false); }}
        />
      )}
      <p className="text-body-sm text-light-on-surface-variant">
        {pendingCount} menunggu pembayaran · {todayCount} masuk hari ini · {yesterdayCount} kemarin · {subscriptions.length} total.
      </p>
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "active", "rejected"] as const).map((value) => (
          <button key={value} type="button" onClick={() => setStatusFilter(value)} aria-pressed={statusFilter === value} className={`rounded-full px-4 py-2 text-label-sm ${statusFilter === value ? "bg-forest-green text-white" : "border border-light-outline-variant hover:bg-light-surface-container-low"}`}>
            {value === "all" ? `Semua (${subscriptions.length})` : value === "pending" ? `Menunggu (${pendingCount})` : value === "active" ? `Aktif (${subscriptions.filter((subscription) => subscription.status === "active").length})` : `Ditolak (${subscriptions.filter((subscription) => subscription.status === "rejected").length})`}
          </button>
        ))}
      </div>
      <AdminDateFilter
        period={datePeriod}
        selectedDate={selectedDate}
        onPeriodChange={setDatePeriod}
        onDateChange={setSelectedDate}
      />
      {visibleSubscriptions.length === 0 ? (
        <p className="rounded-md bg-light-surface-container-low p-gutter-lg text-body-md text-light-on-surface-variant">
          {datePeriod === "custom" && !selectedDate
            ? "Pilih tanggal pada kalender untuk melihat permintaan langganan."
            : "Tidak ada permintaan langganan pada status dan tanggal ini."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
          {visibleSubscriptions.map((subscription) => <SubscriptionCard key={subscription.id} subscription={subscription} />)}
        </div>
      )}
    </div>
  );
}
