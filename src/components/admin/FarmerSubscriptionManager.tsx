"use client";

import { useState, useTransition } from "react";
import { activateFarmerSubscription, rejectFarmerSubscription, type ActionResult } from "@/app/admin/actions";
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

function SubscriptionCard({ subscription }: { subscription: ManagedFarmerSubscription }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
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
      <dl className="grid grid-cols-2 gap-gutter-md text-body-sm">
        <div><dt className="text-light-on-surface-variant">WhatsApp</dt><dd className="mt-1 font-mono">{subscription.whatsapp}</dd></div>
        <div><dt className="text-light-on-surface-variant">Durasi</dt><dd className="mt-1">{subscription.durationDays} hari</dd></div>
        <div><dt className="text-light-on-surface-variant">Batas tayang</dt><dd className="mt-1">{subscription.usedListings} / {subscription.listingLimit ?? "tanpa batas"}</dd></div>
        <div><dt className="text-light-on-surface-variant">Diajukan</dt><dd className="mt-1">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(subscription.createdAt))}</dd></div>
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
      </div>
      {result && <p role="status" className={`text-body-sm ${result.ok ? "text-forest-green" : "text-red-700"}`}>{result.message}</p>}
    </article>
  );
}

export default function FarmerSubscriptionManager({
  subscriptions,
}: {
  subscriptions: ManagedFarmerSubscription[];
}) {
  const pendingCount = subscriptions.filter((subscription) => subscription.status === "pending").length;
  return (
    <div className="flex flex-col gap-gutter-md">
      <p className="text-body-sm text-light-on-surface-variant">
        {pendingCount} permintaan menunggu konfirmasi pembayaran. Aktifkan hanya setelah dana benar-benar diterima.
      </p>
      {subscriptions.length === 0 ? (
        <p className="rounded-md bg-light-surface-container-low p-gutter-lg text-body-md text-light-on-surface-variant">Belum ada permintaan langganan.</p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md xl:grid-cols-2">
          {subscriptions.map((subscription) => <SubscriptionCard key={subscription.id} subscription={subscription} />)}
        </div>
      )}
    </div>
  );
}
