import { Bin } from "../models/Bin.js";
import { Truck } from "../models/Truck.js";

export async function getDashboardSummary(req, res) {
  try {
    const [totalBins, fullBins, activeTrucks] = await Promise.all([
      Bin.countDocuments(),
      Bin.countDocuments({ fillLevel: { $gt: 80 } }),
      Truck.countDocuments({ isActive: true }),
    ]);

    res.json({
      totalBins,
      fullBins,
      activeTrucks,
    });
  } catch {
    res.status(500).json({ error: "Failed to load summary" });
  }
}
