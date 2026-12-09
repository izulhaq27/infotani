"use client";

import { useState, useTransition, type FormEvent } from "react";
import { savePrice, type ActionResult } from "@/app/admin/actions";

const inputClass =
  "rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-normal outline-none focus:border-forest-green disabled:bg-light-surface-container disabled:text-light-on-surface-variant";

const sources = [
  "Dinas Perdagangan",
  "Panel Harga Pangan",
  "Koperasi Tani Makmur",
  "Penyuluh Pertanian",
];

export type EditablePrice = {
  id: string;
  commodity: string;
  category: string;
  region: string;
  market: string;
  unit: string;
  isAvailable: boolean;
  price?: number;
  source: string;
  pic: string;
};

function Field(props: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-label-lg">
      {props.label}
      {props.children}
      {props.error && <span className="text-body-sm font-normal text-red-700">{props.error}</span>}
    </label>
  );
}

export default function PriceForm(props: {
  defaultPic: string;
  commodities: string[];
  regions: string[];
  markets: string[];
  initialPrice?: EditablePrice;
  onSaved?: (message: string) => void;
  onCancel?: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [source, setSource] = useState(props.initialPrice?.source ?? "");
  const [pic, setPic] = useState(props.initialPrice?.pic ?? props.defaultPic);
  const [unavailable, setUnavailable] = useState(props.initialPrice?.isAvailable === false);

  const canSave = source.trim() !== "" && pic.trim() !== "" && !pending;
  const errors = result?.errors ?? {};

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await savePrice(fd);
      setResult(res);
      if (res.ok) {
        form.reset();
        setSource("");
        setPic(props.defaultPic);
        setUnavailable(false);
        props.onSaved?.(res.message);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
      {props.initialPrice && <input type="hidden" name="id" value={props.initialPrice.id} />}

      <Field label="Komoditas" error={errors.commodity}>
        <input
          name="commodity"
          list="dl-commodities"
          defaultValue={props.initialPrice?.commodity ?? ""}
          required
          className={inputClass}
          placeholder="mis. Gabah Kering Panen"
        />
      </Field>

      <Field label="Kategori" error={errors.category}>
        <select name="category" defaultValue={props.initialPrice?.category ?? ""} required className={inputClass}>
          <option value="" disabled>— Pilih kategori —</option>
          <option value="padi-beras">Padi &amp; Beras</option>
          <option value="hortikultura">Hortikultura</option>
          <option value="palawija">Palawija</option>
        </select>
      </Field>

      <Field label="Wilayah" error={errors.region}>
        <input
          name="region"
          list="dl-regions"
          defaultValue={props.initialPrice?.region ?? ""}
          required
          className={inputClass}
          placeholder="mis. Sleman"
        />
      </Field>

      <Field label="Pasar Acuan" error={errors.market}>
        <input
          name="market"
          list="dl-markets"
          defaultValue={props.initialPrice?.market ?? ""}
          required
          className={inputClass}
          placeholder="mis. Pasar Induk Sleman"
        />
      </Field>

      <Field label="Harga (Rp)" error={errors.price}>
        <input
          name="price"
          type="number"
          min={0}
          step={1}
          required={!unavailable}
          disabled={unavailable}
          defaultValue={props.initialPrice?.price ?? ""}
          className={inputClass}
          placeholder={unavailable ? "Tidak ditampilkan" : "mis. 6500"}
        />
      </Field>

      <Field label="Satuan" error={errors.unit}>
        <select name="unit" defaultValue={props.initialPrice?.unit ?? "kg"} required className={inputClass}>
          <option value="kg">kg</option>
          <option value="ton">ton</option>
          <option value="ikat">ikat</option>
        </select>
      </Field>

      <Field label="Sumber Data Wajib *" error={errors.source}>
        <select
          name="source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          required
          className={inputClass}
        >
          <option value="">— Pilih Sumber Data —</option>
          {props.initialPrice?.source && !sources.includes(props.initialPrice.source) && (
            <option value={props.initialPrice.source}>{props.initialPrice.source}</option>
          )}
          {sources.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </Field>

      <Field label="Nama Penanggung Jawab *" error={errors.pic}>
        <input
          name="pic"
          value={pic}
          onChange={(e) => setPic(e.target.value)}
          required
          className={inputClass}
        />
      </Field>

      <label className="md:col-span-2 flex items-start gap-2 text-body-md">
        <input
          type="checkbox"
          name="unavailable"
          checked={unavailable}
          onChange={(e) => setUnavailable(e.target.checked)}
          className="mt-1 size-4 accent-forest-green"
        />
        Tandai data sedang tidak tersedia di pasar hari ini (tidak menampilkan harga fiktif)
      </label>

      <div className="md:col-span-2 flex flex-wrap items-center gap-gutter-md">
        <button
          type="submit"
          disabled={!canSave}
          className="rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending
            ? "Menyimpan…"
            : props.initialPrice
              ? "Simpan Perubahan"
              : "Simpan Harga Terverifikasi"}
        </button>
        {props.initialPrice && props.onCancel && (
          <button
            type="button"
            onClick={props.onCancel}
            disabled={pending}
            className="rounded-full border border-light-outline-variant px-5 py-3 text-label-lg transition-colors hover:bg-light-surface-container-low disabled:opacity-40"
          >
            Batal
          </button>
        )}
        {result && !result.ok && (
          <p className="text-body-md text-red-700" role="status">
            {result.message}
          </p>
        )}
      </div>

      <datalist id="dl-commodities">
        {props.commodities.map((c) => <option key={c} value={c} />)}
      </datalist>
      <datalist id="dl-regions">
        {props.regions.map((r) => <option key={r} value={r} />)}
      </datalist>
      <datalist id="dl-markets">
        {props.markets.map((m) => <option key={m} value={m} />)}
      </datalist>
    </form>
  );
}
