export type BuyerCardItem = {
  id: string;
  name: string;
  region: string;
  address: string;
  commodities: string[];
  minVolumeKg: number;
  operatingHours: string;
  waHref: string;
};

export default function BuyerDirectory({ buyers }: { buyers: BuyerCardItem[] }) {
  if (buyers.length === 0) {
    return (
      <p className="rounded-lg bg-dark-surface-container p-gutter-xl text-body-md text-dark-on-surface-variant">
        Belum ada mitra pembeli yang terverifikasi. Mitra tampil di sini setelah lolos pengecekan identitas dan gudang.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-gutter-md lg:grid-cols-2">
      {buyers.map((b) => (
        <article
          key={b.id}
          className="flex flex-col gap-gutter-md rounded-lg border border-dark-outline-variant bg-dark-surface-container p-gutter-lg"
        >
          <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
            <div>
              <h3 className="text-title-lg">{b.name}</h3>
              <p className="text-body-sm text-dark-on-surface-variant">{b.region}</p>
            </div>
            <span className="rounded-full bg-lime-accent px-3 py-1 text-label-sm font-mono text-on-lime-accent">
              Terverifikasi
            </span>
          </div>

          <p className="text-body-md text-dark-on-surface-variant">{b.address}</p>

          {b.commodities.length > 0 && (
            <p className="text-body-md">Menyerap {b.commodities.join(", ")}.</p>
          )}

          <dl className="grid grid-cols-2 gap-gutter-md border-t border-dark-outline-variant pt-gutter-md text-body-sm">
            <div>
              <dt className="text-dark-on-surface-variant">Jam operasional</dt>
              <dd className="mt-1 text-body-md">{b.operatingHours || "Hubungi mitra"}</dd>
            </div>
            <div>
              <dt className="text-dark-on-surface-variant">Volume minimal</dt>
              <dd className="mt-1 font-mono text-body-md">
                {b.minVolumeKg > 0
                  ? `${new Intl.NumberFormat("id-ID").format(b.minVolumeKg)} kg`
                  : "Tidak ada"}
              </dd>
            </div>
          </dl>

          <a
            href={b.waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
          >
            Hubungi via WhatsApp
          </a>
        </article>
      ))}
    </div>
  );
}
