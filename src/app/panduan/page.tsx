import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/landing/SiteShell";
import PageHeading from "@/components/landing/PageHeading";

export const metadata: Metadata = { title: "Panduan | TaniInfo" };

const steps = [
  { title: "Pilih komoditas dan wilayah", body: "Tentukan hasil panen Anda, lalu lihat harga acuan di pasar terdekat." },
  {
    title: "Cek sumber, tanggal, dan bandingkan",
    body: "Setiap harga mencantumkan sumber dan waktu pembaruan. Harga hanya acuan harian dan bisa berubah menurut kadar air, kualitas, dan volume.",
  },
  { title: "Hubungi pembeli terverifikasi", body: "Pilih mitra yang sesuai dengan volume panen Anda, atau tanya TaniInfo lewat WhatsApp." },
];

export default function PanduanPage() {
  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1280px] px-8 py-section">
        <PageHeading title="Cara menggunakan TaniInfo" description="Tiga langkah dari cek harga sampai bertemu pembeli." />
        <ol className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-lg bg-light-surface-container-low p-gutter-lg">
              <p className="font-mono text-label-sm text-light-on-surface-variant">Langkah {i + 1}</p>
              <h2 className="mt-2 text-title-lg">{s.title}</h2>
              <p className="mt-2 text-body-md text-light-on-surface-variant">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-gutter-xl flex flex-wrap gap-gutter-md">
          <Link href="/harga" className="rounded-full bg-lime-accent px-6 py-3 text-label-lg text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95">
            Cek harga
          </Link>
          <Link href="/mitra" className="rounded-full border border-light-outline-variant px-6 py-3 text-label-lg transition-colors duration-150 ease-out hover:bg-light-surface-container-low">
            Lihat mitra pembeli
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
