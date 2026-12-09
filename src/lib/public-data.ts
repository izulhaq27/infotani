import { connectDB } from "@/lib/mongodb";
import { Price } from "@/models/Price";
import { Buyer } from "@/models/Buyer";
import { formatUpdate, isStale } from "@/lib/price-utils";
import { waLink } from "@/lib/wa";
import type { PriceItem } from "@/components/landing/PriceTable";
import type { BuyerCardItem } from "@/components/landing/BuyerDirectory";

type PriceRow = {
  _id: unknown;
  commodity: string;
  region: string;
  market: string;
  unit: string;
  isAvailable: boolean;
  price?: number;
  source: string;
  priceDate: Date;
};

type BuyerRow = {
  _id: unknown;
  name: string;
  region: string;
  address: string;
  commodities?: string[];
  minVolumeKg?: number;
  operatingHours?: string;
  whatsapp: string;
};

// Nomor WhatsApp TaniInfo dari .env.local (format 6281234567890)
export function taniWaHref(text: string): string | undefined {
  const n = process.env.TANIINFO_WA_NUMBER;
  return n ? waLink(n, text) : undefined;
}

export async function getPublicPrices(): Promise<PriceItem[]> {
  await connectDB();
  const rows = (await Price.find().sort({ commodity: 1, region: 1 }).lean()) as unknown as PriceRow[];
  return rows.map((p) => ({
    id: String(p._id),
    commodity: p.commodity,
    market: p.market,
    region: p.region,
    unit: p.unit,
    price: p.price,
    isAvailable: p.isAvailable,
    stale: isStale(p.priceDate),
    source: p.source,
    updated: formatUpdate(p.priceDate),
    waHref: taniWaHref(`Halo TaniInfo, saya ingin cek harga ${p.commodity} di ${p.region}.`),
    compareHref: `/bandingkan?komoditas=${encodeURIComponent(p.commodity)}&acuan=${String(p._id)}`,
  }));
}

export async function getPublicBuyers(): Promise<BuyerCardItem[]> {
  await connectDB();
  const rows = (await Buyer.find({ status: "verified" }).sort({ name: 1 }).lean()) as unknown as BuyerRow[];
  return rows.map((b) => ({
    id: String(b._id),
    name: b.name,
    region: b.region,
    address: b.address,
    commodities: b.commodities ?? [],
    minVolumeKg: b.minVolumeKg ?? 0,
    operatingHours: b.operatingHours ?? "",
    waHref: waLink(b.whatsapp, `Halo ${b.name}, saya menemukan Anda di TaniInfo dan ingin menawarkan hasil panen.`),
  }));
}
