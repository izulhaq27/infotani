"use client";

import { useState, useTransition, type FormEvent } from "react";
import { deleteBuyer, saveBuyer, type ActionResult } from "@/app/admin/actions";
import { displayWa } from "@/lib/wa";

export type ManagedBuyer = {
  id: string;
  name: string;
  region: string;
  address: string;
  commodities: string[];
  minVolumeKg: number;
  operatingHours: string;
  whatsapp: string;
  status: "pending" | "verified" | "rejected";
};

const inputClass =
  "rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md outline-none focus:border-forest-green";

function BuyerForm({
  buyer,
  onSaved,
  onCancel,
}: {
  buyer?: ManagedBuyer;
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
      const response = await saveBuyer(formData);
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
      {buyer && <input type="hidden" name="id" value={buyer.id} />}

      <label className="flex flex-col gap-1 text-label-lg">
        Nama mitra
        <input name="name" defaultValue={buyer?.name ?? ""} required className={inputClass} />
        {errors.name && <span className="text-body-sm font-normal text-red-700">{errors.name}</span>}
      </label>

      <label className="flex flex-col gap-1 text-label-lg">
        Wilayah
        <input name="region" defaultValue={buyer?.region ?? ""} required className={inputClass} />
        {errors.region && <span className="text-body-sm font-normal text-red-700">{errors.region}</span>}
      </label>

      <label className="flex flex-col gap-1 text-label-lg md:col-span-2">
        Alamat
        <input name="address" defaultValue={buyer?.address ?? ""} required className={inputClass} />
        {errors.address && <span className="text-body-sm font-normal text-red-700">{errors.address}</span>}
      </label>

      <label className="flex flex-col gap-1 text-label-lg md:col-span-2">
        Komoditas yang diterima
        <textarea
          name="commodities"
          defaultValue={buyer?.commodities.join(", ") ?? ""}
          rows={2}
          placeholder="Pisahkan dengan koma, mis. Gabah, Jagung"
          className={inputClass}
        />
        {errors.commodities && <span className="text-body-sm font-normal text-red-700">{errors.commodities}</span>}
      </label>

      <label className="flex flex-col gap-1 text-label-lg">
        Volume minimum (kg)
        <input
          name="minVolumeKg"
          type="number"
          min={0}
          step={1}
          defaultValue={buyer?.minVolumeKg ?? 0}
          className={inputClass}
        />
        {errors.minVolumeKg && <span className="text-body-sm font-normal text-red-700">{errors.minVolumeKg}</span>}
      </label>

      <label className="flex flex-col gap-1 text-label-lg">
        WhatsApp
        <input
          name="whatsapp"
          type="tel"
          defaultValue={buyer ? displayWa(buyer.whatsapp) : ""}
          required
          placeholder="081234567890"
          className={inputClass}
        />
        {errors.whatsapp && <span className="text-body-sm font-normal text-red-700">{errors.whatsapp}</span>}
      </label>

      <label className="flex flex-col gap-1 text-label-lg md:col-span-2">
        Jam operasional (opsional)
        <input
          name="operatingHours"
          defaultValue={buyer?.operatingHours ?? ""}
          placeholder="Senin–Sabtu, 07.00–16.00 WIB"
          className={inputClass}
        />
        {errors.operatingHours && (
          <span className="text-body-sm font-normal text-red-700">{errors.operatingHours}</span>
        )}
      </label>

      <div className="flex flex-wrap items-center gap-gutter-md md:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-lime-accent px-5 py-2.5 text-label-lg text-on-lime-accent transition-colors hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Menyimpan…" : buyer ? "Simpan Perubahan" : "Tambah Mitra"}
        </button>
        {buyer && (
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="rounded-full border border-light-outline-variant px-5 py-2.5 text-label-lg transition-colors hover:bg-light-surface-container-low disabled:opacity-40"
          >
            Batal
          </button>
        )}
        {result && !result.ok && (
          <p role="status" className="text-body-sm text-red-700">{result.message}</p>
        )}
      </div>
    </form>
  );
}

export default function BuyerManager({ buyers }: { buyers: ManagedBuyer[] }) {
  const [editing, setEditing] = useState<ManagedBuyer | undefined>();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<ActionResult | null>(null);

  function removeBuyer(buyer: ManagedBuyer) {
    if (!window.confirm(`Hapus mitra ${buyer.name}? Tindakan ini juga menghapusnya dari daftar publik.`)) {
      return;
    }

    setNotice(null);
    startTransition(async () => {
      setNotice(await deleteBuyer(buyer.id));
    });
  }

  const statusLabel = {
    pending: "Menunggu",
    verified: "Terverifikasi",
    rejected: "Ditolak",
  };
  const statusClass = {
    pending: "bg-light-warning-container text-light-on-warning-container",
    verified: "bg-lime-accent text-on-lime-accent",
    rejected: "bg-light-surface-container text-light-on-surface-variant",
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {notice && (
        <p
          role="status"
          className={`text-body-sm ${notice.ok ? "text-forest-green" : "text-red-700"}`}
        >
          {notice.message}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] text-left">
          <thead>
            <tr className="border-b border-light-outline-variant text-label-sm font-mono uppercase text-light-on-surface-variant">
              <th className="py-3 pr-4 font-medium">Nama mitra</th>
              <th className="py-3 pr-4 font-medium">Wilayah</th>
              <th className="py-3 pr-4 font-medium">Komoditas</th>
              <th className="py-3 pr-4 font-medium">Volume min.</th>
              <th className="py-3 pr-4 font-medium">Jam operasional</th>
              <th className="py-3 pr-4 font-medium">WhatsApp</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {buyers.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-body-md text-light-on-surface-variant">
                  Belum ada data mitra.
                </td>
              </tr>
            ) : (
              buyers.map((buyer) => (
                <tr key={buyer.id} className="border-b border-light-outline-variant last:border-0">
                  <td className="py-4 pr-4">
                    <p className="text-title-md">{buyer.name}</p>
                    <p className="text-body-sm text-light-on-surface-variant">{buyer.address}</p>
                  </td>
                  <td className="py-4 pr-4 text-body-md">{buyer.region}</td>
                  <td className="py-4 pr-4 text-body-md">{buyer.commodities.join(", ") || "—"}</td>
                  <td className="py-4 pr-4 text-body-md">{buyer.minVolumeKg.toLocaleString("id-ID")} kg</td>
                  <td className="py-4 pr-4 text-body-md">{buyer.operatingHours || "—"}</td>
                  <td className="py-4 pr-4 text-body-md">{displayWa(buyer.whatsapp)}</td>
                  <td className="py-4 pr-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-label-sm ${statusClass[buyer.status]}`}>
                      {statusLabel[buyer.status]}
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(buyer);
                          setNotice(null);
                          document.getElementById("form-mitra")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="rounded-full border border-light-outline-variant px-3 py-2 text-label-sm transition-colors hover:bg-light-surface-container-low"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBuyer(buyer)}
                        disabled={pending}
                        className="rounded-full border border-red-200 px-3 py-2 text-label-sm text-red-700 transition-colors hover:bg-red-50 disabled:opacity-40"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div id="form-mitra" className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-lg">
        <div>
          <h3 className="text-title-md">{editing ? `Edit Mitra: ${editing.name}` : "Tambah Mitra Pembeli"}</h3>
          <p className="text-body-sm text-light-on-surface-variant">
            Mitra baru masuk antrean verifikasi. Perubahan data tidak mengubah status verifikasi yang sudah ada.
          </p>
        </div>
        <BuyerForm
          key={editing?.id ?? "new-buyer"}
          buyer={editing}
          onSaved={(message) => {
            setNotice({ ok: true, message });
            setEditing(undefined);
          }}
          onCancel={() => setEditing(undefined)}
        />
      </div>
    </div>
  );
}
