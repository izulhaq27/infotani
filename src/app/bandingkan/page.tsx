import type { Metadata } from "next";
import SiteShell from "@/components/landing/SiteShell";
import PageHeading from "@/components/landing/PageHeading";
import CompareForm from "@/components/landing/CompareForm";
import type { PriceItem } from "@/components/landing/PriceTable";
import { getPublicPrices } from "@/lib/public-data";
import { formatRupiah } from "@/lib/price-utils";

export const metadata: Metadata = { title: "Bandingkan harga | TaniInfo" };

const hasPrice = (p: PriceItem) => p.isAvailable && p.price != null;

function pctText(diff: number, base: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(Math.abs((diff / base) * 100));
}

function Diff({ diff, base }: { diff: number; base: number }) {
  if (diff === 0) {
    return (
      <span className="inline-flex rounded-full bg-light-surface-container px-3 py-1 text-label-sm font-mono text-light-on-surface-variant">
        Sama dengan acuan
      </span>
    );
  }
  const up = diff > 0;
  return (
    <div>
      <span
        className={`inline-flex rounded-full px-3 py-1 text-label-sm font-mono ${
          up ? "bg-lime-accent text-on-lime-accent" : "bg-light-surface-container text-light-on-surface-variant"
        }`}
      >
        {up ? "+" : "−"}
        {formatRupiah(Math.abs(diff))} ({pctText(diff, base)}%)
      </span>
      <p className="mt-1 text-body-sm text-light-on-surface-variant">
        {up ? "lebih tinggi dari acuan" : "lebih rendah dari acuan"}
      </p>
    </div>
  );
}

export default async function BandingkanPage({
  searchParams,
}: {
  searchParams: Promise<{ komoditas?: string; acuan?: string }>;
}) {
  const { komoditas = "", acuan = "" } = await searchParams;
  const prices = await getPublicPrices();

  const commodities = [...new Set(prices.map((p) => p.commodity))].sort();
  const options = prices.map((p) => ({
    id: p.id,
    commodity: p.commodity,
    label: `${p.market} — ${p.region}`,
  }));

  const rows = komoditas ? prices.filter((p) => p.commodity === komoditas) : [];
  const base = rows.find((p) => p.id === acuan);
  const others = base ? rows.filter((p) => p.id !== base.id) : [];
  const sameUnit = base ? others.filter((p) => p.unit === base.unit) : [];
  const otherUnitCount = others.length - sameUnit.length;
  const comparable = sameUnit.filter(hasPrice).sort((a, b) => (a.price as number) - (b.price as number));
  const missing = sameUnit.filter((p) => !hasPrice(p));
  const baseOk = base ? hasPrice(base) : false;
  const basePrice = (base?.price ?? 0) as number;
  const highest = comparable.length ? comparable[comparable.length - 1] : undefined;

  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1280px] px-8 py-section">
        <PageHeading
          title="Bandingkan harga antar pasar"
          description="Pilih komoditas dan pasar Anda, lalu lihat selisih harganya dengan pasar lain."
        />

        <CompareForm
          commodities={commodities}
          options={options}
          initialCommodity={base ? komoditas : ""}
          initialBase={base ? base.id : ""}
        />

        <div className="mt-gutter-xl">
          {!base && (
            <p className="rounded-lg border border-light-outline-variant p-gutter-xl text-body-md text-light-on-surface-variant">
              Pilih komoditas dan pasar acuan untuk memulai perbandingan.
            </p>
          )}

          {base && !baseOk && (
            <p className="rounded-lg bg-light-warning-container p-gutter-lg text-body-md text-light-on-warning-container">
              Harga {base.commodity} di {base.market} belum tersedia, jadi belum bisa dibandingkan.
            </p>
          )}

          {base && baseOk && (
            <div className="flex flex-col gap-gutter-lg">
              <div className="rounded-lg bg-forest-green p-gutter-lg text-white">
                <p className="text-label-sm font-mono uppercase text-white/70">Pasar acuan</p>
                <p className="mt-1 text-title-lg">{base.market} • {base.region}</p>
                <p className="mt-2 font-mono text-[32px] font-medium leading-[38px]">
                  {formatRupiah(basePrice)} <span className="text-body-md text-white/70">per {base.unit}</span>
                </p>
                <p className="mt-1 text-body-sm text-white/70">
                  {base.source} • {base.updated}
                </p>
              </div>

              {comparable.length === 0 ? (
                <p className="rounded-lg border border-light-outline-variant p-gutter-xl text-body-md text-light-on-surface-variant">
                  Belum ada pasar lain dengan harga {base.commodity} untuk dibandingkan.
                </p>
              ) : (
                <>
                  {highest && (
                    <p className="text-body-lg">
                      {(highest.price as number) > basePrice ? (
                        <>
                          Harga tertinggi ada di <strong>{highest.market}</strong>, selisih{" "}
                          <strong>+{formatRupiah((highest.price as number) - basePrice)}</strong> per {base.unit} dari pasar acuan.
                        </>
                      ) : (
                        <>Pasar acuan Anda sudah yang tertinggi di antara pasar yang dipantau.</>
                      )}
                    </p>
                  )}

                  <div className="overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface">
                    <table className="w-full min-w-[760px] text-left">
                      <thead>
                        <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-label-lg text-light-on-surface-variant">
                          <th className="px-gutter-lg py-3 font-semibold">Pasar</th>
                          <th className="px-4 py-3 font-semibold">Harga</th>
                          <th className="px-4 py-3 font-semibold">Selisih dari acuan</th>
                          <th className="px-gutter-lg py-3 font-semibold">Sumber &amp; pembaruan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparable.map((p) => (
                          <tr key={p.id} className="border-b border-light-outline-variant last:border-0">
                            <td className="px-gutter-lg py-4">
                              <p className="text-title-md">{p.market}</p>
                              <p className="text-body-sm text-light-on-surface-variant">{p.region}</p>
                            </td>
                            <td className="px-4 py-4 font-mono text-title-md">{formatRupiah(p.price as number)}</td>
                            <td className="px-4 py-4">
                              <Diff diff={(p.price as number) - basePrice} base={basePrice} />
                            </td>
                            <td className="px-gutter-lg py-4">
                              <p className="text-body-md">{p.source}</p>
                              <p className="text-body-sm text-light-on-surface-variant">
                                {p.updated}
                                {p.stale && (
                                  <span className="ml-2 rounded-full bg-light-warning-container px-2 py-0.5 text-light-on-warning-container">
                                    Perlu pembaruan
                                  </span>
                                )}
                              </p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {missing.length > 0 && (
                <p className="text-body-sm text-light-on-surface-variant">
                  Harga belum tersedia di: {missing.map((p) => p.market).join(", ")}.
                </p>
              )}
              {otherUnitCount > 0 && (
                <p className="text-body-sm text-light-on-surface-variant">
                  {otherUnitCount} pasar tidak ditampilkan karena memakai satuan berbeda dari pasar acuan.
                </p>
              )}
              <p className="text-body-sm text-light-on-surface-variant">
                Selisih belum memperhitungkan ongkos angkut, kualitas, dan volume. Harga hanya acuan.
              </p>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
