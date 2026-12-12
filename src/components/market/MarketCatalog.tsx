"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { waLink } from "@/lib/wa";
import type { MarketListingItem } from "@/lib/market-data";

type CartLine = {
  listing: MarketListingItem;
  quantity: number;
};

const categoryLabels: Record<string, string> = {
  "padi-beras": "Padi & beras",
  hortikultura: "Hortikultura",
  palawija: "Palawija",
};

const numberFormat = new Intl.NumberFormat("id-ID");
const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function MarketCatalog({ listings }: { listings: MarketListingItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartNotice, setCartNotice] = useState("");
  const [scrollToCart, setScrollToCart] = useState(false);
  const cartRef = useRef<HTMLElement>(null);
  const [listingToRemove, setListingToRemove] = useState<MarketListingItem | null>(null);
  const removeDialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = removeDialogRef.current;
    if (!dialog) return;
    if (listingToRemove && !dialog.open) dialog.showModal();
    else if (!listingToRemove && dialog.open) dialog.close();
  }, [listingToRemove]);
  const regions = useMemo(
    () => [...new Set(listings.map((listing) => listing.region))].sort((a, b) => a.localeCompare(b, "id")),
    [listings]
  );
  const cartLines = useMemo(
    () => listings.flatMap((listing) => {
      const quantity = cart[listing.id];
      return quantity ? [{ listing, quantity }] : [];
    }),
    [cart, listings]
  );
  const sellerGroups = useMemo(() => {
    const groups = new Map<string, { farmerName: string; whatsapp: string; lines: CartLine[] }>();
    for (const line of cartLines) {
      const seller = groups.get(line.listing.whatsapp) ?? {
        farmerName: line.listing.farmerName,
        whatsapp: line.listing.whatsapp,
        lines: [],
      };
      seller.lines.push(line);
      groups.set(line.listing.whatsapp, seller);
    }
    return [...groups.values()];
  }, [cartLines]);
  useEffect(() => {
    if (!scrollToCart || cartLines.length === 0) return;

    const frame = window.requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      cartRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
      setScrollToCart(false);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [cartLines.length, scrollToCart]);

  const filtered = listings.filter((listing) => {
    const matchesQuery = `${listing.commodity} ${listing.farmerName} ${listing.region}`
      .toLocaleLowerCase("id")
      .includes(query.trim().toLocaleLowerCase("id"));
    return (
      matchesQuery &&
      (!category || listing.category === category) &&
      (!region || listing.region === region)
    );
  });

  function addToCart(listing: MarketListingItem) {
    setCart((current) => {
      return current[listing.id] ? current : { ...current, [listing.id]: listing.minPurchase };
    });
    setCartNotice(`${listing.commodity} ditambahkan ke keranjang.`);
    setScrollToCart(true);
  }

  function updateQuantity(listing: MarketListingItem, requestedQuantity: number) {
    if (!Number.isFinite(requestedQuantity)) return;
    const quantity = Math.min(listing.volume, Math.max(listing.minPurchase, requestedQuantity));
    setCart((current) => ({ ...current, [listing.id]: quantity }));
  }

  function removeFromCart(listing: MarketListingItem) {
    setCart((current) => {
      const next = { ...current };
      delete next[listing.id];
      return next;
    });
    setCartNotice(`${listing.commodity} dihapus dari keranjang.`);
  }

  function checkoutMessage(farmerName: string, lines: CartLine[]) {
    const estimatedTotal = lines.reduce(
      (total, line) => total + line.quantity * line.listing.price,
      0
    );
    return [
      `Halo ${farmerName}, saya ingin memesan hasil panen melalui TaniInfo:`,
      ...lines.map(({ listing, quantity }) =>
        `- ${listing.commodity}: ${numberFormat.format(quantity)} ${listing.unit} × ${currencyFormat.format(listing.price)}/${listing.unit}`
      ),
      `Perkiraan subtotal: ${currencyFormat.format(estimatedTotal)}. Harga dan stok akan saya konfirmasi kembali.`,
      "Mohon informasikan kualitas/grade, lokasi serah terima atau pengiriman beserta biayanya, cara penimbangan, dan metode pembayaran.",
    ].join("\n");
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
        <label className="flex flex-col gap-1 text-label-lg">
          Cari komoditas atau petani
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Mis. gabah, cabai, Sleman"
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green"
          />
        </label>
        <label className="flex flex-col gap-1 text-label-lg">
          Kategori
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green"
          >
            <option value="">Semua kategori</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-label-lg">
          Wilayah
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="rounded-sm border border-light-outline-variant bg-white px-3 py-2 text-body-md outline-none focus:border-forest-green"
          >
            <option value="">Semua wilayah</option>
            {regions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>

      {cartLines.length > 0 && (
        <section ref={cartRef} id="keranjang" aria-labelledby="judul-keranjang" className="scroll-mt-24 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="judul-keranjang" className="text-title-lg">Keranjang belanja</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              {cartLines.length} jenis hasil panen · checkout WhatsApp dipisah per petani
            </p>
          </div>
          <p aria-live="polite" className="sr-only">{cartNotice}</p>
          <div className="mt-gutter-md flex flex-col gap-gutter-md">
            {sellerGroups.map((seller) => {
              const estimatedTotal = seller.lines.reduce(
                (total, line) => total + line.quantity * line.listing.price,
                0
              );
              return (
                <section key={seller.whatsapp} className="rounded-md border border-light-outline-variant bg-white p-gutter-md">
                  <h3 className="text-label-lg">Pesanan dari {seller.farmerName}</h3>
                  <ul className="mt-gutter-sm divide-y divide-light-outline-variant">
                    {seller.lines.map(({ listing, quantity }) => (
                      <li key={listing.id} className="flex flex-wrap items-center justify-between gap-gutter-md py-gutter-sm">
                        <div>
                          <p className="text-body-md font-semibold">{listing.commodity}</p>
                          <p className="text-body-sm text-light-on-surface-variant">
                            {currencyFormat.format(listing.price)}/{listing.unit} · stok {numberFormat.format(listing.volume)} {listing.unit}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          <div className="flex items-center gap-2 text-body-sm">
                            <span>Jumlah</span>
                            <button
                              type="button"
                              disabled={quantity <= listing.minPurchase}
                              onClick={() => updateQuantity(listing, quantity - listing.minPurchase)}
                              aria-label={`Kurangi jumlah ${listing.commodity}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-light-outline-variant text-title-md disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min={listing.minPurchase}
                              max={listing.volume}
                              step="any"
                              value={quantity}
                              onChange={(event) => updateQuantity(listing, event.currentTarget.valueAsNumber)}
                              aria-label={`Jumlah ${listing.commodity}`}
                              className="w-24 rounded-sm border border-light-outline-variant px-2 py-1 text-body-md"
                            />
                            <button
                              type="button"
                              disabled={quantity >= listing.volume}
                              onClick={() => updateQuantity(listing, quantity + listing.minPurchase)}
                              aria-label={`Tambah jumlah ${listing.commodity}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-light-outline-variant text-title-md disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              +
                            </button>
                            <span>{listing.unit}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setListingToRemove(listing)}
                            className="text-body-sm text-light-on-surface-variant underline underline-offset-4 hover:text-light-on-surface"
                          >
                            Hapus
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
                    <p className="text-body-sm">
                      Perkiraan subtotal: <strong>{currencyFormat.format(estimatedTotal)}</strong>
                      <span className="text-light-on-surface-variant"> · belum termasuk ongkos kirim</span>
                    </p>
                    <a
                      href={waLink(seller.whatsapp, checkoutMessage(seller.farmerName, seller.lines))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-full bg-forest-green px-5 py-2.5 text-label-lg text-white transition-colors hover:brightness-110"
                    >
                      Checkout via WhatsApp
                    </a>
                  </div>
                </section>
              );
            })}
          </div>
          <p className="mt-gutter-md text-body-sm text-light-on-surface-variant">
            Total hanya perkiraan. Konfirmasikan ketersediaan, harga akhir, dan biaya pengiriman langsung dengan petani.
          </p>
        </section>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-lg bg-light-surface-container-low p-gutter-lg text-body-md text-light-on-surface-variant">
          {listings.length === 0
            ? "Belum ada hasil panen terverifikasi yang tersedia."
            : "Tidak ada penawaran yang sesuai dengan pencarian."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((listing) => {
            const message = [
              `Halo ${listing.farmerName}, saya tertarik dengan penawaran ${listing.commodity} di TaniInfo.`,
              `Di katalog tercantum stok ${numberFormat.format(listing.volume)} ${listing.unit}, harga ${currencyFormat.format(listing.price)}/${listing.unit}, minimal pembelian ${numberFormat.format(listing.minPurchase)} ${listing.unit}, dan perkiraan panen ${new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(listing.harvestDate))}.`,
              "Mohon konfirmasi apakah stok dan harga tersebut masih berlaku.",
              "Jumlah yang saya butuhkan: [isi jumlah dan satuan].",
              "Mohon informasikan juga kualitas/grade, lokasi serah terima atau pengiriman beserta biayanya, waktu panen, cara penimbangan, dan metode pembayaran.",
            ].join("\n\n");
            return (
              <article key={listing.id} className="flex flex-col overflow-hidden rounded-lg border border-light-outline-variant bg-white">
                {listing.photoUrl ? (
                  // External image URLs are validated before they are saved.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.photoUrl}
                    alt={`${listing.commodity} hasil panen ${listing.farmerName}`}
                    className="h-52 w-full bg-light-surface-container object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-light-surface-container-low text-body-sm text-light-on-surface-variant">
                    Foto belum tersedia
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-gutter-md p-gutter-lg">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-label-sm uppercase text-forest-green">{categoryLabels[listing.category]}</p>
                      <h2 className="mt-1 text-title-lg">{listing.commodity}</h2>
                      <p className="text-body-sm text-light-on-surface-variant">{listing.region} · {listing.farmerName}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-lime-accent px-3 py-1 text-label-sm text-on-lime-accent">
                      Tersedia
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-light-outline-variant pt-gutter-md text-body-sm">
                    <div>
                      <dt className="text-light-on-surface-variant">Harga</dt>
                      <dd className="mt-1 font-semibold">{currencyFormat.format(listing.price)}/{listing.unit}</dd>
                    </div>
                    <div>
                      <dt className="text-light-on-surface-variant">Stok</dt>
                      <dd className="mt-1">{numberFormat.format(listing.volume)} {listing.unit}</dd>
                    </div>
                    <div>
                      <dt className="text-light-on-surface-variant">Min. pembelian</dt>
                      <dd className="mt-1">{numberFormat.format(listing.minPurchase)} {listing.unit}</dd>
                    </div>
                    <div>
                      <dt className="text-light-on-surface-variant">Perkiraan panen</dt>
                      <dd className="mt-1">
                        {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(listing.harvestDate))}
                      </dd>
                    </div>
                  </dl>
                  {cart[listing.id] ? (
                    <p className="mt-auto text-body-sm font-semibold text-forest-green">
                      Sudah di keranjang · ubah jumlah di keranjang
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(listing)}
                      disabled={listing.minPurchase > listing.volume}
                      className="mt-auto inline-flex w-fit rounded-full border border-forest-green px-5 py-2.5 text-label-lg text-forest-green transition-colors hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {listing.minPurchase > listing.volume ? "Stok di bawah minimum" : "Tambah ke keranjang"}
                    </button>
                  )}
                  <a
                    href={waLink(listing.whatsapp, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit rounded-full bg-forest-green px-5 py-2.5 text-label-lg text-white transition-colors hover:brightness-110"
                  >
                    Tanya petani via WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <dialog
        ref={removeDialogRef}
        onCancel={() => setListingToRemove(null)}
        aria-labelledby="judul-konfirmasi-hapus"
        aria-describedby="deskripsi-konfirmasi-hapus"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-light-outline-variant bg-white p-gutter-lg text-light-on-surface shadow-xl backdrop:bg-black/50"
      >
        {listingToRemove && (
          <>
            <h2 id="judul-konfirmasi-hapus" className="text-title-lg">Hapus dari keranjang?</h2>
            <p id="deskripsi-konfirmasi-hapus" className="mt-gutter-sm text-body-md text-light-on-surface-variant">
              Yakin ingin menghapus {listingToRemove.commodity} dari keranjang?
            </p>
            <div className="mt-gutter-lg flex justify-end gap-gutter-sm">
              <button
                type="button"
                autoFocus
                onClick={() => setListingToRemove(null)}
                className="rounded-full border border-light-outline-variant px-5 py-2.5 text-label-lg transition-colors hover:bg-light-surface-container-low"
              >
                Tidak, batal
              </button>
              <button
                type="button"
                onClick={() => {
                  removeFromCart(listingToRemove);
                  setListingToRemove(null);
                }}
                className="rounded-full bg-forest-green px-5 py-2.5 text-label-lg text-white transition-colors hover:brightness-110"
              >
                Ya, hapus
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
