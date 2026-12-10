import { connectDB } from "@/lib/mongodb";
import { FarmerSubscription } from "@/models/FarmerSubscription";
import { MarketListing } from "@/models/MarketListing";
import { SubscriptionPackage } from "@/models/SubscriptionPackage";

export type MarketListingItem = {
  id: string;
  farmerName: string;
  commodity: string;
  category: string;
  volume: number;
  unit: "kg" | "kuintal";
  minPurchase: number;
  price: number;
  region: string;
  harvestDate: string;
  whatsapp: string;
  photoUrl: string;
  hasPhoto?: boolean;
};

export type PublicSubscriptionPackage = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationDays: number;
  listingLimit: number | null;
};

type MarketListingRow = {
  _id: unknown;
  farmerName: string;
  commodity: string;
  category: string;
  volume: number;
  unit: "kg" | "kuintal";
  minPurchase: number;
  price: number;
  region: string;
  harvestDate: Date;
  whatsapp: string;
  hasPhoto?: boolean;
  photoUrl?: string;
};

type SubscriptionPackageRow = {
  _id: unknown;
  name: string;
  description?: string;
  price: number;
  durationDays: number;
  listingLimit?: number | null;
};

export async function getPublicMarketListings(): Promise<MarketListingItem[]> {
  await connectDB();
  const now = new Date();
  const activeSubscriptions = await FarmerSubscription.find({
    status: "active",
    startsAt: { $lte: now },
    expiresAt: { $gt: now },
  })
    .select({ _id: 1 })
    .lean();
  const subscriptionIds = activeSubscriptions.map((subscription) => subscription._id);
  if (subscriptionIds.length === 0) return [];

  const rows = (await MarketListing.find({
    status: "approved",
    subscriptionId: { $in: subscriptionIds },
  })
    .sort({ createdAt: -1 })
    .lean()) as unknown as MarketListingRow[];

  return rows.map((listing) => ({
    id: String(listing._id),
    farmerName: listing.farmerName,
    commodity: listing.commodity,
    category: listing.category,
    volume: listing.volume,
    unit: listing.unit,
    minPurchase: listing.minPurchase,
    price: listing.price,
    region: listing.region,
    harvestDate: new Date(listing.harvestDate).toISOString(),
    whatsapp: listing.whatsapp,
    photoUrl: listing.hasPhoto ? `/api/pasar/foto/${String(listing._id)}` : listing.photoUrl ?? "",
    hasPhoto: listing.hasPhoto ?? false,
  }));
}

export async function getPublicSubscriptionPackages(): Promise<PublicSubscriptionPackage[]> {
  await connectDB();
  const rows = (await SubscriptionPackage.find({ isActive: true })
    .sort({ price: 1, durationDays: 1 })
    .lean()) as unknown as SubscriptionPackageRow[];

  return rows.map((subscriptionPackage) => ({
    id: String(subscriptionPackage._id),
    name: subscriptionPackage.name,
    description: subscriptionPackage.description ?? "",
    price: subscriptionPackage.price,
    durationDays: subscriptionPackage.durationDays,
    listingLimit: subscriptionPackage.listingLimit ?? null,
  }));
}
