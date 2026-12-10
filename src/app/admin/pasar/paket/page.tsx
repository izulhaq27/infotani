import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { SubscriptionPackage } from "@/models/SubscriptionPackage";
import SubscriptionPackageManager, {
  type ManagedSubscriptionPackage,
} from "@/components/admin/SubscriptionPackageManager";

export const dynamic = "force-dynamic";

type PackageRow = {
  _id: unknown;
  name: string;
  description?: string;
  price: number;
  durationDays: number;
  listingLimit?: number | null;
  isActive: boolean;
};

export default async function AdminPaketLanggananPage() {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") redirect("/admin");

  await connectDB();
  const rows = (await SubscriptionPackage.find().sort({ createdAt: -1 }).lean()) as unknown as PackageRow[];
  const packages: ManagedSubscriptionPackage[] = rows.map((subscriptionPackage) => ({
    id: String(subscriptionPackage._id),
    name: subscriptionPackage.name,
    description: subscriptionPackage.description ?? "",
    price: subscriptionPackage.price,
    durationDays: subscriptionPackage.durationDays,
    listingLimit: subscriptionPackage.listingLimit ?? null,
    isActive: subscriptionPackage.isActive,
  }));

  return (
    <>
      <header>
        <h1 className="text-headline-sm">Paket Langganan Petani</h1>
        <p className="text-body-md text-light-on-surface-variant">
          Atur harga, durasi, batas penawaran, dan ketersediaan paket yang tampil di halaman Pasar.
        </p>
      </header>
      <section className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg">
        <SubscriptionPackageManager packages={packages} />
      </section>
    </>
  );
}
