"use client";

import { useState, useTransition } from "react";
import { approveBuyer, rejectBuyer, type ActionResult } from "@/app/admin/actions";
import { displayWa } from "@/lib/wa";

export type BuyerItem = {
  id: string;
  name: string;
  region: string;
  address: string;
  commodities: string[];
  minVolumeKg: number;
  whatsapp: string;
};

function BuyerCard({ buyer }: { buyer: BuyerItem }) {
  const [pending, startTransition] = useTransition();
  const [identityValid, setIdentity] = useState(false);
  const [warehouseConfirmed, setWarehouse] = useState(false);
  const [waActive, setWa] = useState(false);
  const [note, setNote] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);

  const allChecked = identityValid && warehouseConfirmed && waActive;

  function approve() {
    startTransition(async () => {
      setResult(await approveBuyer({ id: buyer.id, identityValid, warehouseConfirmed, waActive }));
    });
  }

  function reject() {
    startTransition(async () => {
      setResult(await rejectBuyer({ id: buyer.id, note }));
    });
  }

  const checks = [
    { label: "Identitas Valid", checked: identityValid, set: setIdentity },
    { label: "Alamat Gudang Terkonfirmasi", checked: warehouseConfirmed, set: setWarehouse },
    { label: "Nomor WA Aktif", checked: waActive, set: setWa },
  ];

  return (
    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
      <div>
        <h3 className="text-title-lg">{buyer.name}</h3>
        <p className="text-body-sm text-light-on-surface-variant">{buyer.region} • {buyer.address}</p>
      </div>

      <p className="text-body-md">
        {buyer.commodities.join(" & ") || "—"} • Min. {new Intl.NumberFormat("id-ID").format(buyer.minVolumeKg)} kg
      </p>
      <p className="text-body-md font-mono">WhatsApp: {displayWa(buyer.whatsapp)}</p>

      <div className="flex flex-col gap-2">
        {checks.map((c) => (
          <label key={c.label} className="flex items-center gap-2 text-body-md">
            <input
              type="checkbox"
              checked={c.checked}
              onChange={(e) => c.set(e.target.checked)}
              className="size-4 accent-forest-green"
            />
            {c.label}
          </label>
        ))}
      </div>

      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Catatan jika ditolak (opsional)"
        className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md outline-none focus:border-forest-green"
      />

      <div className="flex flex-wrap gap-gutter-sm">
        <button
          type="button"
          onClick={approve}
          disabled={!allChecked || pending}
          className="rounded-full bg-lime-accent px-5 py-2.5 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Setujui &amp; Tayangkan
        </button>
        <button
          type="button"
          onClick={reject}
          disabled={pending}
          className="rounded-full border border-light-outline-variant px-5 py-2.5 text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container disabled:opacity-40"
        >
          Tolak / Minta Data Ulang
        </button>
      </div>

      {result && !result.ok && <p className="text-body-sm text-red-700">{result.message}</p>}
    </article>
  );
}

export default function BuyerQueue({ buyers }: { buyers: BuyerItem[] }) {
  if (buyers.length === 0) {
    return <p className="text-body-md text-light-on-surface-variant">Tidak ada mitra yang menunggu verifikasi.</p>;
  }
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-md">
      {buyers.map((b) => (
        <BuyerCard key={b.id} buyer={b} />
      ))}
    </div>
  );
}
