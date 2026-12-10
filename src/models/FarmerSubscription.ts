import { Schema, model, models } from "mongoose";

const farmerSubscriptionSchema = new Schema(
  {
    farmerName: { type: String, required: true, trim: true },
    whatsapp: { type: String, required: true },
    packageId: { type: Schema.Types.ObjectId, ref: "SubscriptionPackage", required: true },
    packageName: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    listingLimit: { type: Number, default: null, min: 1 },
    usedListings: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["pending", "active", "rejected"],
      default: "pending",
    },
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

farmerSubscriptionSchema.index({ whatsapp: 1, status: 1, expiresAt: 1 });

export const FarmerSubscription =
  models.FarmerSubscription || model("FarmerSubscription", farmerSubscriptionSchema);
