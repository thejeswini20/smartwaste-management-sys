import { Alert } from "../models/Alert.js";
import { Bin } from "../models/Bin.js";

export async function getAlerts(req, res) {
  try {
    const alerts = await Alert.find()
      .sort({ createdAt: -1 })
      .populate("binId", "name area location fillLevel status lastUpdated")
      .lean();

    const result = alerts
      .filter((a) => a.binId && (a.binId.fillLevel ?? 0) > 80)
      .map((a) => ({
        _id: a._id,
        binId: a.binId._id,
        binName: a.binId.name,
        area: a.binId.area,
        fillLevel: a.binId.fillLevel,
        status: a.binId.status,
        message: a.message,
        severity: a.severity,
        createdAt: a.createdAt,
        location: a.binId.location,
      }));

    res.json(result);
  } catch {
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
}

/** Latest alert per bin above threshold — used for dashboard list */
export async function getCriticalBins(req, res) {
  try {
    const bins = await Bin.find({ fillLevel: { $gt: 80 } })
      .sort({ fillLevel: -1 })
      .lean();
    res.json(bins);
  } catch {
    res.status(500).json({ error: "Failed to fetch critical bins" });
  }
}
