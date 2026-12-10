"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  deleteSubscriptionPackage,
  saveSubscriptionPackage,
  type ActionResult,
} from "@/app/admin/actions";

export type ManagedSubscriptionPackage = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationDays: number;
  listingLimit: number | null;
  isActive: boolean;
};

const inputClass =
  "rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green";
const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function PackageForm({
  subscriptionPackage,
  onSaved,
  onCancel,
}: {
  subscriptionPackage?: ManagedSubscriptionPackage;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const response = await saveSubscriptionPackage(formData);
      setResult(response);
      if (response.ok) {
        form.reset();
        onSaved(response.message);
      }
    });
  }

  const errors = result?.errors ?? {};
  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
      {subscriptionPackage && <input type="hidden" name="id" value={subscriptionPackage.id} />}
      <label className="flex flex-col gap-1 text-label-lg">
        Nama paket
        <input name="name" required minLength={2} maxLength={80} defaultValue={subscriptionPackage?.name ?? ""} className={inputClass} />
        {errors.name && <span className="text-body-sm font-normal text-red-700">{errors.name}</span>}
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Harga (Rp)
        <input name="price" type="number" min="0" step="1" required defaultValue={subscriptionPackage?.price ?? ""} className={inputClass} />
        {errors.price && <span className="text-body-sm font-normal text-red-700">{errors.price}</span>}
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Durasi (hari)
        <input name="durationDays" type="number" min="1" max="3650" step="1" required defaultValue={subscriptionPackage?.durationDays ?? 30} className={inputClass} />
        {errors.durationDays && <span className="text-body-sm font-normal text-red-700">{errors.durationDays}</span>}
      </label>
      <label className="flex flex-col gap-1 text-label-lg">
        Batas penawaran (kosong = tanpa batas)
        <input name="listingLimit" type="number" min="1" step="1" defaultValue={subscriptionPackage?.listingLimit ?? ""} className={inputClass} />
        {errors.listingLimit && <span className="text-body-sm font-normal text-red-700">{errors.listingLimit}</span>}
      </label>
      <label className="flex flex-col gap-1 text-label-lg md:col-span-2">
        Deskripsi (opsional)
        <textarea name="description" rows={2} maxLength={300} defaultValue={subscriptionPackage?.description ?? ""} className={inputClass} />
        {errors.description && <span className="text-body-sm font-normal text-red-700">{errors.description}</span>}
      </label>
      <label className="flex items-center gap-2 text-label-lg md:col-span-2">
        <input type="checkbox" name="isActive" defaultChecked={subscriptionPackage?.isActive ?? true} className="size-4 accent-forest-green" />
        Paket aktif dan dapat dipilih petani
      </label>
      <div className="flex flex-wrap items-center gap-gutter-md md:col-span-2">
        <button type="submit" disabled={pending} className="rounded-full bg-lime-accent px-5 py-2.5 text-label-lg text-on-lime-accent transition-colors hover:brightness-95 disabled:opacity-40">
          {pending ? "Menyimpan…" : subscriptionPackage ? "Simpan Perubahan" : "Tambah Paket"}
        </button>
        {subscriptionPackage && (
          <button type="button" onClick={onCancel} disabled={pending} className="rounded-full border border-light-outline-variant px-5 py-2.5 text-label-lg transition-colors hover:bg-light-surface-container-low">
            Batal
          </button>
        )}
        {result && !result.ok && <p role="status" className="text-body-sm text-red-700">{result.message}</p>}
      </div>
    </form>
  );
}

export default function SubscriptionPackageManager({
  packages,
}: {
  packages: ManagedSubscriptionPackage[];
}) {
  const [editing, setEditing] = useState<ManagedSubscriptionPackage | undefined>();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<ActionResult | null>(null);

  function remove(subscriptionPackage: ManagedSubscriptionPackage) {
    if (!window.confirm(`Hapus paket ${subscriptionPackage.name}?`)) return;
    setNotice(null);
    startTransition(async () => {
      setNotice(await deleteSubscriptionPackage(subscriptionPackage.id));
    });
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      {notice && (
        <p role="status" className={`text-body-sm ${notice.ok ? "text-forest-green" : "text-red-700"}`}>
          {notice.message}
        </p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-light-outline-variant text-label-sm font-mono uppercase text-light-on-surface-variant">
              <th className="py-3 pr-4 font-medium">Paket</th>
              <th className="py-3 pr-4 font-medium">Harga</th>
              <th className="py-3 pr-4 font-medium">Durasi</th>
              <th className="py-3 pr-4 font-medium">Batas</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {packages.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-body-md text-light-on-surface-variant">Belum ada paket langganan.</td></tr>
            ) : packages.map((subscriptionPackage) => (
              <tr key={subscriptionPackage.id} className="border-b border-light-outline-variant last:border-0">
                <td className="py-4 pr-4">
                  <p className="text-title-md">{subscriptionPackage.name}</p>
                  {subscriptionPackage.description && <p className="text-body-sm text-light-on-surface-variant">{subscriptionPackage.description}</p>}
                </td>
                <td className="py-4 pr-4 text-body-md">{currencyFormat.format(subscriptionPackage.price)}</td>
                <td className="py-4 pr-4 text-body-md">{subscriptionPackage.durationDays} hari</td>
                <td className="py-4 pr-4 text-body-md">{subscriptionPackage.listingLimit ?? "Tanpa batas"}</td>
                <td className="py-4 pr-4 text-body-md">{subscriptionPackage.isActive ? "Aktif" : "Nonaktif"}</td>
                <td className="py-4">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => { setEditing(subscriptionPackage); setNotice(null); }} className="rounded-full border border-light-outline-variant px-3 py-2 text-label-sm hover:bg-light-surface-container-low">
                      Edit
                    </button>
                    <button type="button" onClick={() => remove(subscriptionPackage)} disabled={pending} className="rounded-full border border-red-200 px-3 py-2 text-label-sm text-red-700 hover:bg-red-50 disabled:opacity-40">
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-lg">
        <div>
          <h2 className="text-title-lg">{editing ? `Edit Paket: ${editing.name}` : "Tambah Paket Langganan"}</h2>
          <p className="text-body-sm text-light-on-surface-variant">Paket yang sudah pernah diminta tidak dapat dihapus; nonaktifkan jika tidak lagi ditawarkan.</p>
        </div>
        <PackageForm
          key={editing?.id ?? "new-package"}
          subscriptionPackage={editing}
          onSaved={(message) => { setNotice({ ok: true, message }); setEditing(undefined); }}
          onCancel={() => setEditing(undefined)}
        />
      </div>
    </div>
  );
}
