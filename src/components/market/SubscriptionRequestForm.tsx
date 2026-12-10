"use client";

import { useState, useTransition, type FormEvent } from "react";
import { requestFarmerSubscription, type PublicActionResult } from "@/app/pasar/actions";
import type { PublicSubscriptionPackage } from "@/lib/market-data";

const inputClass =
  "rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green";
const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function SubscriptionRequestForm({
  packages,
  whatsappAvailable,
}: {
  packages: PublicSubscriptionPackage[];
  whatsappAvailable: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<PublicActionResult | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      setResult(await requestFarmerSubscription(formData));
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-white p-gutter-lg">
      <label className="flex flex-col gap-1 text-label-lg">
        Nama petani
        <input name="farmerName" required minLength={2} maxLength={100} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Nomor WhatsApp aktif
        <input name="whatsapp" type="tel" required placeholder="08xxxxxxxxxx" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Paket langganan
        <select name="packageId" required defaultValue="" className={inputClass}>
          <option value="" disabled>Pilih paket</option>
          {packages.map((subscriptionPackage) => (
            <option key={subscriptionPackage.id} value={subscriptionPackage.id}>
              {subscriptionPackage.name} — {currencyFormat.format(subscriptionPackage.price)}
            </option>
          ))}
        </select>
      </label>
      <p className="text-body-sm text-light-on-surface-variant">
        Permintaan akan dicatat, lalu WhatsApp admin terbuka dengan ringkasan paket. Langganan baru aktif setelah admin mengonfirmasi pembayaran.
      </p>
      <button
        type="submit"
        disabled={pending || !whatsappAvailable || packages.length === 0}
        className="w-fit rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Membuat permintaan…" : "Lanjut ke WhatsApp admin"}
      </button>
      {!whatsappAvailable && (
        <p role="status" className="text-body-sm text-red-700">
          Nomor WhatsApp admin belum dikonfigurasi. Silakan hubungi pengelola TaniInfo.
        </p>
      )}
      {result && (
        <div role="status" className={`flex flex-col gap-2 text-body-sm ${result.ok ? "text-forest-green" : "text-red-700"}`}>
          <p>{result.message}</p>
          {result.ok && result.waHref && (
            <a href={result.waHref} target="_blank" rel="noopener noreferrer" className="w-fit font-semibold underline underline-offset-4">
              Buka WhatsApp admin
            </a>
          )}
        </div>
      )}
    </form>
  );
}
