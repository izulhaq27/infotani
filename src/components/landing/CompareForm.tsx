"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export type CompareOption = { id: string; commodity: string; label: string };

const selectClass =
  "rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md font-normal outline-none focus:border-forest-green";

export default function CompareForm(props: {
  commodities: string[];
  options: CompareOption[];
  initialCommodity: string;
  initialBase: string;
}) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [commodity, setCommodity] = useState(props.initialCommodity);
  const [base, setBase] = useState(props.initialBase);

  const markets = props.options.filter((o) => o.commodity === commodity);

  function onCommodityChange(value: string) {
    setCommodity(value);
    setBase(props.options.find((o) => o.commodity === value)?.id ?? "");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!commodity || !base) return;
    startTransition(() => {
      router.push(`/bandingkan?komoditas=${encodeURIComponent(commodity)}&acuan=${base}`);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 items-end gap-gutter-md rounded-lg bg-light-surface-container-low p-gutter-lg md:grid-cols-[1fr_1fr_auto]"
    >
      <label className="flex flex-col gap-1 text-label-lg">
        Komoditas
        <select value={commodity} onChange={(e) => onCommodityChange(e.target.value)} className={selectClass}>
          <option value="">— Pilih komoditas —</option>
          {props.commodities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-label-lg">
        Pasar acuan (pasar Anda)
        <select
          value={base}
          onChange={(e) => setBase(e.target.value)}
          disabled={!commodity}
          className={`${selectClass} disabled:bg-light-surface-container`}
        >
          <option value="">— Pilih pasar —</option>
          {markets.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        disabled={!commodity || !base || isNavigating}
        aria-busy={isNavigating}
        className="rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isNavigating ? "Memuat…" : "Bandingkan"}
      </button>
    </form>
  );
}
