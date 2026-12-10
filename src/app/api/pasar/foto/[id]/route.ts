import { isValidObjectId } from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { FarmerSubscription } from "@/models/FarmerSubscription";
import { MarketListing } from "@/models/MarketListing";

type ListingPhotoRow = {
  photoData?: Buffer;
  photoContentType?: string;
  subscriptionId: unknown;
};

const imageTypes = new Set(["image/jpeg", "image/png"]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isValidObjectId(id)) return new Response("Foto tidak ditemukan.", { status: 404 });

  const session = await auth();
  const isAdmin =
    (session?.user as { role?: string } | undefined)?.role === "admin";

  await connectDB();
  const listing = (await MarketListing.findOne(isAdmin ? { _id: id } : { _id: id, status: "approved" })
    .select("+photoData +photoContentType")
    .lean()) as unknown as ListingPhotoRow | null;
  if (!listing?.photoData || !listing.photoContentType || !imageTypes.has(listing.photoContentType)) {
    return new Response("Foto tidak ditemukan.", { status: 404 });
  }

  if (!isAdmin) {
    const now = new Date();
    const subscription = await FarmerSubscription.exists({
      _id: listing.subscriptionId,
      status: "active",
      startsAt: { $lte: now },
      expiresAt: { $gt: now },
    });
    if (!subscription) return new Response("Foto tidak ditemukan.", { status: 404 });
  }

  const image = Buffer.from(listing.photoData);
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": listing.photoContentType,
      "Content-Length": String(image.byteLength),
      "Cache-Control": isAdmin ? "private, no-store" : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
