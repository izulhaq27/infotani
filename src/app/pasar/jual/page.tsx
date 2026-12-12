import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/landing/SiteShell";
import FarmerListingForm from "@/components/market/FarmerListingForm";

export const metadata: Metadata = { title: "Jual hasil panen | TaniInfo" };

export default function JualHasilPanenPage() {
  return (
    <SiteShell>
      <section className="mx-auto flex w-full max-w-[900px] flex-col gap-gutter-lg px-8 py-section">
        <header>
          <p className="font-mono text-label-sm uppercase tracking-wide text-forest-green">Pasar TaniInfo</p>
          <h1 className="mt-2 text-headline-sm md:text-[36px] md:leading-[44px]">Tawarkan hasil panen</h1>
          <p className="mt-gutter-md max-w-[720px] text-body-md text-light-on-surface-variant">
            Isi informasi panen dengan benar. Penawaran hanya tayang setelah diverifikasi admin dan akan tampil selama langganan masih aktif.
          </p>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md bg-light-warning-container p-gutter-md text-body-sm text-light-on-warning-container">
          <p>
            Belum memiliki langganan aktif? Langganan diperlukan untuk mengirim penawaran. Pembayaran paket dikonfirmasi manual oleh admin melalui WhatsApp.
          </p>
          <Link href="/pasar/langganan" className="inline-flex shrink-0 rounded-full bg-forest-green px-5 py-2.5 text-label-lg text-white transition-colors hover:brightness-110">
            Pilih paket langganan
          </Link>
        </div>
        <FarmerListingForm />
      </section>
    </SiteShell>
  );
}
