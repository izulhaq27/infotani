import type { Metadata } from "next";
import SiteShell from "@/components/landing/SiteShell";
import BuyerDirectory from "@/components/landing/BuyerDirectory";
import { getPublicBuyers } from "@/lib/public-data";

export const revalidate = 300;
export const metadata: Metadata = { title: "Mitra pembeli | TaniInfo" };

export default async function MitraPage() {
  const buyers = await getPublicBuyers();
  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1280px] px-8 py-section">
        <div className="rounded-xl bg-dark-surface p-gutter-lg text-white md:p-gutter-xl">
          <h1 className="max-w-[720px] text-[28px] font-medium leading-[34px] tracking-[-0.5px] md:text-[48px] md:leading-[56px] md:tracking-[-1px]">
            Mitra pembeli terverifikasi
          </h1>
          <p className="mb-gutter-xl mt-gutter-md max-w-[620px] text-body-lg text-dark-on-surface-variant">
            Setiap mitra sudah dicek identitas, alamat gudang, dan nomor WhatsApp-nya sebelum tampil di sini.
          </p>
          <BuyerDirectory buyers={buyers} />
        </div>
      </section>
    </SiteShell>
  );
}
