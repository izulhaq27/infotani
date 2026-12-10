import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/landing/SiteShell";
import SubscriptionRequestForm from "@/components/market/SubscriptionRequestForm";
import { getPublicSubscriptionPackages } from "@/lib/market-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Langganan petani | TaniInfo" };

export default async function LanggananPage() {
  const packages = await getPublicSubscriptionPackages();
  return (
    <SiteShell>
      <section className="mx-auto flex w-full max-w-[900px] flex-col gap-gutter-lg px-8 py-section">
        <header>
          <p className="font-mono text-label-sm uppercase tracking-wide text-forest-green">Untuk petani</p>
          <h1 className="mt-2 text-headline-sm md:text-[36px] md:leading-[44px]">Pilih paket langganan</h1>
          <p className="mt-gutter-md text-body-md text-light-on-surface-variant">
            Ajukan paket, lanjutkan pembayaran bersama admin lewat WhatsApp, lalu admin mengaktifkan langganan setelah pembayaran diterima.
          </p>
        </header>
        {packages.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-low p-gutter-lg">
            <p className="text-body-md text-light-on-surface-variant">Belum ada paket langganan yang tersedia saat ini.</p>
            <Link href="/pasar" className="mt-gutter-md inline-block text-label-lg underline underline-offset-4">Kembali ke Pasar</Link>
          </div>
        ) : (
          <>
            <SubscriptionRequestForm
              packages={packages}
              whatsappAvailable={Boolean(process.env.TANIINFO_WA_NUMBER)}
            />
            <p className="text-body-sm text-light-on-surface-variant">
              Pembayaran dan konfirmasi dilakukan langsung dengan admin. TaniInfo tidak memproses pembayaran otomatis.
            </p>
          </>
        )}
      </section>
    </SiteShell>
  );
}
