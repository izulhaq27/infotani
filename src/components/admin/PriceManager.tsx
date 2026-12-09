"use client";

import { useState, useTransition } from "react";
import { deletePrice, type ActionResult } from "@/app/admin/actions";
import { formatRupiah, formatUpdate, priceStatus } from "@/lib/price-utils";
import PriceForm, { type EditablePrice } from "./PriceForm";

type ManagedPrice = EditablePrice & { priceDate: string };

export default function PriceManager({
  prices,
  defaultPic,
  commodities,
  regions,
  markets,
  canDelete,
}: {
  prices: ManagedPrice[];
  defaultPic: string;
  commodities: string[];
  regions: string[];
  markets: string[];
  canDelete: boolean;
}) {
  const [editing, setEditing] = useState<ManagedPrice | undefined>();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<ActionResult | null>(null);

  function removePrice(price: ManagedPrice) {
    if (!window.confirm(`Hapus harga ${price.commodity} di ${price.market}?`)) return;
    setNotice(null);
    startTransition(async () => {
      setNotice(await deletePrice(price.id));
    });
  }

  return (
    <>
      {notice && (
        <p
          role="status"
          className={`text-body-sm ${notice.ok ? "text-forest-green" : "text-red-700"}`}
        >
          {notice.message}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left">
          <thead>
            <tr className="border-b border-light-outline-variant text-label-sm font-mono uppercase text-light-on-surface-variant">
              <th className="py-3 pr-4 font-medium">Komoditas</th>
              <th className="py-3 pr-4 font-medium">Wilayah / Pasar</th>
              <th className="py-3 pr-4 font-medium">Harga</th>
              <th className="py-3 pr-4 font-medium">Sumber</th>
              <th className="py-3 pr-4 font-medium">PJ &amp; Update</th>
              <th className="py-3 pr-4 font-medium">Status Data</th>
              <th className="py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {prices.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-body-md text-light-on-surface-variant">
                  Belum ada data harga.
                </td>
              </tr>
            ) : (
              prices.map((price) => {
                const status = priceStatus(price);
                const toneClass = {
                  ok: "bg-lime-accent text-on-lime-accent",
                  warning: "bg-light-warning-container text-light-on-warning-container",
                  neutral: "bg-light-surface-container text-light-on-surface-variant",
                };

                return (
                  <tr key={price.id} className="border-b border-light-outline-variant last:border-0">
                    <td className="py-4 pr-4">
                      <p className="text-title-md">{price.commodity}</p>
                      <p className="text-body-sm text-light-on-surface-variant">per {price.unit}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="text-body-md">{price.market}</p>
                      <p className="text-body-sm text-light-on-surface-variant">{price.region}</p>
                    </td>
                    <td className="py-4 pr-4 font-mono text-body-md">
                      {price.isAvailable && price.price != null ? formatRupiah(price.price) : "—"}
                    </td>
                    <td className="py-4 pr-4 text-body-md">{price.source}</td>
                    <td className="py-4 pr-4 text-body-md">
                      {price.pic} • {formatUpdate(price.priceDate)}
                    </td>
                    <td className="py-4 pr-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-label-sm font-mono ${toneClass[status.tone]}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(price);
                            setNotice(null);
                            document.getElementById("form-harga")?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="rounded-full border border-light-outline-variant px-3 py-2 text-label-sm transition-colors hover:bg-light-surface-container-low"
                        >
                          Edit
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => removePrice(price)}
                            disabled={pending}
                            className="rounded-full border border-red-200 px-3 py-2 text-label-sm text-red-700 transition-colors hover:bg-red-50 disabled:opacity-40"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div id="form-harga" className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-lg">
        <div>
          <h3 className="text-title-md">
            {editing ? `Edit Harga: ${editing.commodity}` : "Tambah atau Perbarui Harga"}
          </h3>
          <p className="text-body-sm text-light-on-surface-variant">
            Setiap harga wajib mencantumkan sumber resmi dan nama penanggung jawab.
          </p>
        </div>
        <PriceForm
          key={editing?.id ?? "new-price"}
          defaultPic={defaultPic}
          commodities={commodities}
          regions={regions}
          markets={markets}
          initialPrice={editing}
          onSaved={(message) => {
            setNotice({ ok: true, message });
            setEditing(undefined);
          }}
          onCancel={() => setEditing(undefined)}
        />
      </div>
    </>
  );
}
