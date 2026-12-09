import Link from "next/link";
import PublicNav from "./PublicNav";
import { taniWaHref } from "@/lib/public-data";

export default function SiteShell({
  children,
  overlayHeader = false,
}: {
  children: React.ReactNode;
  overlayHeader?: boolean;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-light-surface">
      <header
        className={
          overlayHeader
            ? "absolute inset-x-0 top-0 z-20 bg-dark-surface/20 text-white backdrop-blur-sm"
            : "bg-forest-green text-white"
        }
      >
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-gutter-md px-8 py-6"
        >
          <Link href="/" className="text-headline-sm tracking-tight">TaniInfo.</Link>
          <PublicNav waHref={taniWaHref("Halo TaniInfo, saya ingin cek harga hasil panen.")} />
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-light-outline-variant">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-gutter-md px-8 py-gutter-xl">
          <p className="text-title-lg">TaniInfo.</p>
          <p className="max-w-[720px] text-body-sm text-light-on-surface-variant">
            Seluruh harga yang tampil adalah acuan pasar dan dapat berubah mengikuti kualitas panen, kadar air,
            volume pembelian, dan lokasi transaksi.
          </p>
          <p className="text-body-sm text-light-on-surface-variant">© 2026 TaniInfo Indonesia.</p>
        </div>
      </footer>
    </div>
  );
}
