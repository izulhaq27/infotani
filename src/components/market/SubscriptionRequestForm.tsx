"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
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
  const [selectedPackage, setSelectedPackage] = useState<PublicSubscriptionPackage | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!selectedPackage) return;

    const frame = window.requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      formRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [selectedPackage]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      setResult(await requestFarmerSubscription(formData));
    });
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section aria-labelledby="judul-pilihan-paket">
        <div className="mb-gutter-md">
          <h2 id="judul-pilihan-paket" className="text-title-lg">Pilih paket yang sesuai</h2>
          <p className="mt-1 text-body-sm text-light-on-surface-variant">
            Bandingkan harga dan masa aktif. Formulir pengajuan akan muncul setelah memilih paket.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
          {packages.map((subscriptionPackage) => (
            <article
              key={subscriptionPackage.id}
              className={`flex flex-col gap-gutter-md rounded-lg border bg-white p-gutter-lg ${
                selectedPackage?.id === subscriptionPackage.id
                  ? "border-forest-green ring-1 ring-forest-green"
                  : "border-light-outline-variant"
              }`}
            >
              <div>
                <h3 className="text-title-lg">{subscriptionPackage.name}</h3>
                <p className="mt-1 text-body-sm text-light-on-surface-variant">
                  {subscriptionPackage.description || "Akses untuk menawarkan hasil panen di katalog TaniInfo."}
                </p>
              </div>
              <p className="text-headline-sm">{currencyFormat.format(subscriptionPackage.price)}</p>
              <p className="text-body-sm text-light-on-surface-variant">
                {subscriptionPackage.durationDays} hari · {subscriptionPackage.listingLimit ? `${subscriptionPackage.listingLimit} penawaran` : "Tanpa batas penawaran"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPackage(subscriptionPackage);
                  setResult(null);
                }}
                aria-pressed={selectedPackage?.id === subscriptionPackage.id}
                className="mt-auto w-fit rounded-full bg-lime-accent px-7 py-4 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
              >
                {selectedPackage?.id === subscriptionPackage.id ? "Paket dipilih" : "Pilih paket ini"}
              </button>
            </article>
          ))}
        </div>
      </section>

      {selectedPackage && (
        <form ref={formRef} onSubmit={onSubmit} className="subscription-form-enter scroll-mt-24 flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg">
          <div className="flex flex-wrap items-start justify-between gap-gutter-md">
            <div>
              <h2 className="text-title-lg">Data pengajuan langganan</h2>
              <p className="mt-1 text-body-sm text-light-on-surface-variant">
                Paket {selectedPackage.name} · {currencyFormat.format(selectedPackage.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPackage(null);
                setResult(null);
              }}
              className="text-label-lg underline underline-offset-4"
            >
              Ganti paket
            </button>
          </div>
          <input type="hidden" name="packageId" value={selectedPackage.id} />
          <label className="flex flex-col gap-1 text-label-lg">
            Nama petani
            <input name="farmerName" required minLength={2} maxLength={100} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-label-lg">
            Nomor WhatsApp aktif
            <input name="whatsapp" type="tel" required placeholder="08xxxxxxxxxx" className={inputClass} />
          </label>
          <p className="text-body-sm text-light-on-surface-variant">
            Permintaan akan dicatat, lalu WhatsApp admin terbuka dengan ringkasan paket. Langganan baru aktif setelah admin mengonfirmasi pembayaran.
          </p>
          <button
            type="submit"
            disabled={pending || !whatsappAvailable}
            aria-busy={pending}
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
      )}
    </div>
  );
}
