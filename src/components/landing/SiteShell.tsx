import Link from "next/link";
import PublicNav from "./PublicNav";
import ScrollReveal from "./ScrollReveal";
import { taniWaHref } from "@/lib/public-data";

export default function SiteShell({
  children,
  heroUnderHeader = false,
}: {
  children: React.ReactNode;
  heroUnderHeader?: boolean;
}) {
  return (
    <div className="public-site relative flex min-h-screen flex-col bg-light-surface">
      <header className="absolute inset-x-0 top-0 z-20">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-gutter-md px-8 py-6"
        >
          <Link
            href="/"
            className={`text-headline-sm tracking-tight ${heroUnderHeader ? "text-white" : "text-light-on-surface"}`}
          >
            TaniInfo.
          </Link>
          <PublicNav
            waHref={taniWaHref("Halo TaniInfo, saya ingin cek harga hasil panen.")}
            lightBackground={!heroUnderHeader}
          />
        </nav>
      </header>

      <ScrollReveal className={heroUnderHeader ? "flex-1" : "flex-1 pt-3 sm:pt-0"}>
        {children}
      </ScrollReveal>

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
