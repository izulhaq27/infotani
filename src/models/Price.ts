import { Schema, model, models, type InferSchemaType } from "mongoose";

const priceSchema = new Schema(
  {
    commodity: { type: String, required: true, trim: true },
    category: { type: String, enum: ["padi-beras", "hortikultura", "palawija"], required: true },
    region: { type: String, required: true, trim: true },   // mis. Sleman
    market: { type: String, required: true, trim: true },   // mis. Pasar Induk Sleman
    unit: { type: String, required: true, default: "kg" },
    isAvailable: { type: Boolean, default: true },
    price: {
      type: Number,
      min: 0,
      required: function (this: { isAvailable: boolean }) {
        return this.isAvailable; // boleh kosong hanya jika data tidak tersedia
      },
    },
    source: { type: String, required: true, trim: true },   // wajib, tanpa pengecualian
    pic: { type: String, required: true, trim: true },      // penanggung jawab
    priceDate: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

priceSchema.index({ commodity: 1, region: 1, market: 1, priceDate: -1 });

export type PriceDoc = InferSchemaType<typeof priceSchema>;
export const Price = models.Price || model("Price", priceSchema);
