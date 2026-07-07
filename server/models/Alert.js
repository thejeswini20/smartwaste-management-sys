import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    binId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bin",
      required: true,
      index: true,
    },
    message: { type: String, required: true },
    severity: {
      type: String,
      enum: ["warning", "critical"],
      default: "warning",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

alertSchema.index({ binId: 1, createdAt: -1 });

export const Alert = mongoose.model("Alert", alertSchema);
