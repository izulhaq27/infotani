import Link from "next/link";
import { formatRupiah } from "@/lib/price-utils";

export type PriceItem = {
  id: string;
  commodity: string;
  market: string;
  region: string;
  unit: string;
  price?: number;
  isAvailable: boolean;
  stale: boolean;
  source: string;
  updated: string;
  waHref?: string;
  compareHref?: string;
};

export default function PriceTable({ items }: { items: PriceItem[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg bg-light-surface-container-low p-gutter-xl text-body-md text-light-on-surface-variant">
        Data harga belum tersedia. Silakan cek lagi nanti.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface">
      <table className="w-full min-w-[920px] text-left">
        <thead>
          <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-label-lg text-light-on-surface-variant">
            <th className="px-gutter-lg py-3 font-semibold">Komoditas</th>
            <th className="px-4 py-3 font-semibold">Pasar</th>
            <th className="px-4 py-3 font-semibold">Harga</th>
            <th className="px-4 py-3 font-semibold">Sumber &amp; pembaruan</th>
            <th className="px-gutter-lg py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} className="border-b border-light-outline-variant last:border-0">
              <td className="px-gutter-lg py-4">
                <p className="text-title-md">{p.commodity}</p>
                <p className="text-body-sm text-light-on-surface-variant">per {p.unit}</p>
              </td>
              <td className="px-4 py-4">
                <p className="text-body-md">{p.market}</p>
                <p className="text-body-sm text-light-on-surface-variant">{p.region}</p>
              </td>
              <td className="px-4 py-4">
                {p.isAvailable && p.price != null ? (
                  <span className="font-mono text-title-md">{formatRupiah(p.price)}</span>
                ) : (
                  <span className="text-body-sm text-light-on-surface-variant">Data belum tersedia</span>
                )}
              </td>
              <td className="px-4 py-4">
                <p className="text-body-md">{p.source}</p>
                <p className="text-body-sm text-light-on-surface-variant">
                  {p.updated}
                  {p.stale && p.isAvailable && (
                    <span className="ml-2 rounded-full bg-light-warning-container px-2 py-0.5 text-light-on-warning-container">
                      Perlu pembaruan
                    </span>
                  )}
                </p>
              </td>
              <td className="whitespace-nowrap px-gutter-lg py-4 text-right">
                {p.compareHref && (
                  <Link
                    href={p.compareHref}
                    className="mr-2 inline-flex rounded-full bg-lime-accent px-4 py-2 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
                  >
                    Bandingkan
                  </Link>
                )}
                {p.waHref && (
                  <a
                    href={p.waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-light-outline-variant px-4 py-2 text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low"
                  >
                    Tanya via WhatsApp
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
