import type { Metadata } from "next";
import SiteShell from "@/components/landing/SiteShell";
import PageHeading from "@/components/landing/PageHeading";
import PriceTable from "@/components/landing/PriceTable";
import { getPublicPrices } from "@/lib/public-data";

export const revalidate = 300;
export const metadata: Metadata = { title: "Harga komoditas | TaniInfo" };

export default async function HargaPage() {
  const prices = await getPublicPrices();
  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1280px] px-8 py-section">
        <PageHeading
          title="Harga harian per pasar"
          description="Bandingkan harga antar pasar sebelum menjual panen. Setiap baris mencantumkan sumber dan waktu pembaruan."
        />
        <PriceTable items={prices} />
      </section>
    </SiteShell>
  );
}
