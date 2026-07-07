import mongoose from "mongoose";

/** Simple fleet model for dashboard "active trucks" count */
const truckSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Truck = mongoose.model("Truck", truckSchema);
