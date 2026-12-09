import { Schema, model, models } from "mongoose";

const buyerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    region: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    commodities: { type: [String], default: [] },
    minVolumeKg: { type: Number, min: 0, default: 0 },
    operatingHours: { type: String, default: "" },
    whatsapp: { type: String, required: true }, // sudah dinormalisasi: 62xxxxxxxxxx
    checks: {
      identityValid: { type: Boolean, default: false },
      warehouseConfirmed: { type: Boolean, default: false },
      waActive: { type: Boolean, default: false },
    },
    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    rejectNote: { type: String, default: "" },
  },
  { timestamps: true }
);

// Mitra tidak boleh tayang jika ketiga poin validasi belum lengkap
buyerSchema.pre("validate", function () {
  if (this.status === "verified") {
    const c = this.checks;
    if (!(c?.identityValid && c?.warehouseConfirmed && c?.waActive)) {
      throw new Error("Mitra hanya bisa diverifikasi jika ketiga poin validasi tercentang.");
    }
  }
});

export const Buyer = models.Buyer || model("Buyer", buyerSchema);
