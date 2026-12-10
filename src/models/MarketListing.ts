import { Schema, model, models } from "mongoose";

const marketListingSchema = new Schema(
  {
    farmerName: { type: String, required: true, trim: true },
    commodity: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["padi-beras", "hortikultura", "palawija"],
      required: true,
    },
    volume: { type: Number, required: true, min: 0.1 },
    unit: { type: String, enum: ["kg", "kuintal"], required: true },
    minPurchase: { type: Number, required: true, min: 0.1 },
    price: { type: Number, required: true, min: 1 },
    region: { type: String, required: true, trim: true },
    harvestDate: { type: Date, required: true },
    whatsapp: { type: String, required: true },
    hasPhoto: { type: Boolean, default: false },
    photoData: { type: Buffer, select: false },
    photoContentType: { type: String, enum: ["image/jpeg", "image/png", ""], default: "" },
    photoUrl: { type: String, default: "" },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "FarmerSubscription",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "sold", "inactive"],
      default: "pending",
    },
    reviewNote: { type: String, default: "" },
  },
  { timestamps: true }
);

marketListingSchema.index({ status: 1, category: 1, region: 1, createdAt: -1 });
marketListingSchema.index({ subscriptionId: 1, status: 1 });

export const MarketListing = models.MarketListing || model("MarketListing", marketListingSchema);
