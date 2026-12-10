import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { FarmerSubscription } from "@/models/FarmerSubscription";
import { SubscriptionPackage } from "@/models/SubscriptionPackage";
import FarmerSubscriptionManager, {
  type ManagedFarmerSubscription,
} from "@/components/admin/FarmerSubscriptionManager";
import type { PublicSubscriptionPackage } from "@/lib/market-data";

export const dynamic = "force-dynamic";

type FarmerSubscriptionRow = {
  _id: unknown;
  farmerName: string;
  whatsapp: string;
  packageName: string;
  price: number;
  durationDays: number;
  listingLimit?: number | null;
  usedListings?: number;
  status: ManagedFarmerSubscription["status"];
  createdAt: Date;
  startsAt?: Date | null;
  expiresAt?: Date | null;
};

export default async function AdminLanggananPetaniPage() {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") redirect("/admin");

  await connectDB();
  const [rows, packageRows] = await Promise.all([
    FarmerSubscription.find().sort({ createdAt: -1 }).lean() as unknown as Promise<FarmerSubscriptionRow[]>,
    SubscriptionPackage.find({ isActive: true }).sort({ price: 1 }).lean() as unknown as Promise<
      Array<{
        _id: unknown;
        name: string;
        description?: string;
        price: number;
        durationDays: number;
        listingLimit?: number | null;
      }>
    >,
  ]);
  const packages: PublicSubscriptionPackage[] = packageRows.map((subscriptionPackage) => ({
    id: String(subscriptionPackage._id),
    name: subscriptionPackage.name,
    description: subscriptionPackage.description ?? "",
    price: subscriptionPackage.price,
    durationDays: subscriptionPackage.durationDays,
    listingLimit: subscriptionPackage.listingLimit ?? null,
  }));
  const subscriptions: ManagedFarmerSubscription[] = rows.map((subscription) => ({
    id: String(subscription._id),
    farmerName: subscription.farmerName,
    whatsapp: subscription.whatsapp,
    packageName: subscription.packageName,
    price: subscription.price,
    durationDays: subscription.durationDays,
    listingLimit: subscription.listingLimit ?? null,
    usedListings: subscription.usedListings ?? 0,
    status: subscription.status,
    createdAt: new Date(subscription.createdAt).toISOString(),
    startsAt: subscription.startsAt ? new Date(subscription.startsAt).toISOString() : null,
    expiresAt: subscription.expiresAt ? new Date(subscription.expiresAt).toISOString() : null,
  }));

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="text-headline-sm">Langganan Petani</h1>
          <p className="text-body-md text-light-on-surface-variant">
            Cocokkan permintaan dengan percakapan WhatsApp dan transaksi masuk. Konfirmasikan pembayaran sebelum mengaktifkan masa langganan.
          </p>
        </div>
      </header>
      <section className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg">
        <FarmerSubscriptionManager subscriptions={subscriptions} packages={packages} />
      </section>
    </>
  );
}
