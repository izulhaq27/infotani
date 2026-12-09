import { Schema, model, models } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "editor"], default: "editor" },
    regionScope: { type: String, default: "" }, // mis. "Admin Wilayah"
  },
  { timestamps: true }
);

export const User = models.User || model("User", userSchema);
