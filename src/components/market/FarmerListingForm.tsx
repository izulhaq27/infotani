"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { submitMarketListing, type PublicActionResult } from "@/app/pasar/actions";

const inputClass =
  "rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green";

export default function FarmerListingForm() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<PublicActionResult | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const response = await submitMarketListing(formData);
      setResult(response);
      if (response.ok) form.reset();
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-gutter-md rounded-lg border border-light-outline-variant bg-white p-gutter-lg md:grid-cols-2">
      <label className="flex flex-col gap-1 text-label-lg">
        Nama petani
        <input name="farmerName" required minLength={2} maxLength={100} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Nomor WhatsApp langganan
        <input name="whatsapp" type="tel" required placeholder="08xxxxxxxxxx" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Nama komoditas
        <input name="commodity" required minLength={2} maxLength={100} placeholder="Contoh: Gabah Kering Panen" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Kategori
        <select name="category" required defaultValue="" className={inputClass}>
          <option value="" disabled>Pilih kategori</option>
          <option value="padi-beras">Padi &amp; beras</option>
          <option value="hortikultura">Hortikultura</option>
          <option value="palawija">Palawija</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Perkiraan jumlah panen
        <input name="volume" type="number" min="0.1" step="0.1" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Satuan
        <select name="unit" defaultValue="kg" className={inputClass}>
          <option value="kg">Kilogram (kg)</option>
          <option value="kuintal">Kuintal</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Harga yang ditawarkan (Rp per satuan)
        <input name="price" type="number" min="1" step="1" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Minimal pembelian
        <input name="minPurchase" type="number" min="0.1" step="0.1" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Wilayah / lokasi panen
        <input name="region" required minLength={2} maxLength={100} placeholder="Kabupaten atau kecamatan" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Perkiraan tanggal panen
        <input name="harvestDate" type="date" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-label-lg md:col-span-2">
        Foto hasil panen (JPG, JPEG, atau PNG; maksimal 2 MB)
        <input
          name="photo"
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          required
          className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-forest-green file:px-4 file:py-2 file:text-label-sm file:text-white`}
        />
      </label>
      <p className="text-body-sm text-light-on-surface-variant md:col-span-2">
        Penawaran akan diperiksa admin sebelum tampil. Transaksi dan kesepakatan harga dilakukan langsung dengan pembeli.
      </p>
      <div className="flex flex-wrap items-center gap-gutter-md md:col-span-2">
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Mengirim penawaran…" : "Kirim untuk diverifikasi"}
        </button>
        {result && <p role="status" className={`text-body-sm ${result.ok ? "text-forest-green" : "text-red-700"}`}>{result.message}</p>}
      </div>
      {result && !result.ok && result.message.includes("langganan aktif") && (
        <p className="text-body-sm md:col-span-2">
          <Link href="/pasar/langganan" className="font-semibold underline underline-offset-4">Pilih paket langganan</Link>
        </p>
      )}
    </form>
  );
}
