import mongoose from "mongoose";

/**
 * Bin document with GeoJSON Point for map queries and route optimization.
 * status is derived from fillLevel: empty (0–33), medium (34–80), full (81–100).
 */
const binSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    area: { type: String, default: "Central" },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (v) => Array.isArray(v) && v.length === 2,
          message: "coordinates must be [lng, lat]",
        },
      },
    },
    fillLevel: { type: Number, min: 0, max: 100, default: 0 },
    status: {
      type: String,
      enum: ["empty", "medium", "full"],
      default: "empty",
    },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

binSchema.index({ location: "2dsphere" });

/** Sync status string from numeric fill level */
export function fillLevelToStatus(fillLevel) {
  if (fillLevel <= 33) return "empty";
  if (fillLevel <= 80) return "medium";
  return "full";
}

binSchema.pre("save", function (next) {
  this.status = fillLevelToStatus(this.fillLevel);
  this.lastUpdated = new Date();
  next();
});

export const Bin = mongoose.model("Bin", binSchema);
