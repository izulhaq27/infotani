import { Schema, model, models } from "mongoose";

const subscriptionPackageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    listingLimit: { type: Number, default: null, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

subscriptionPackageSchema.index({ isActive: 1, price: 1 });

export const SubscriptionPackage =
  models.SubscriptionPackage || model("SubscriptionPackage", subscriptionPackageSchema);
