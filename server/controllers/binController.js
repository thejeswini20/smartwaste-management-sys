import { Bin, fillLevelToStatus } from "../models/Bin.js";
import { Alert } from "../models/Alert.js";

function binToJSON(bin) {
  const o = bin.toObject ? bin.toObject() : bin;
  return {
    _id: o._id,
    name: o.name,
    area: o.area,
    location: o.location,
    fillLevel: o.fillLevel,
    status: o.status,
    lastUpdated: o.lastUpdated,
  };
}

export async function getBins(req, res) {
  try {
    const bins = await Bin.find().sort({ name: 1 }).lean();
    res.json(bins.map(binToJSON));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch bins" });
  }
}

/**
 * POST /api/bins/update — simulate IoT: optional binId, or random bin; optional fillLevel
 */
export async function updateBin(req, res) {
  const io = req.app.get("io");
  try {
    const { binId, fillLevel: bodyFill } = req.body;
    let bin;
    if (binId) {
      bin = await Bin.findById(binId);
    } else {
      const count = await Bin.countDocuments();
      if (!count) return res.status(404).json({ error: "No bins in database" });
      const skip = Math.floor(Math.random() * count);
      bin = await Bin.findOne().skip(skip);
    }
    if (!bin) return res.status(404).json({ error: "Bin not found" });

    let fill =
      typeof bodyFill === "number"
        ? Math.max(0, Math.min(100, bodyFill))
        : Math.max(0, Math.min(100, bin.fillLevel + (Math.random() * 30 - 10)));

    bin.fillLevel = Math.round(fill * 10) / 10;
    bin.status = fillLevelToStatus(bin.fillLevel);
    bin.lastUpdated = new Date();
    await bin.save();

    if (bin.fillLevel > 80) {
      await Alert.create({
        binId: bin._id,
        message: `Bin "${bin.name}" is ${bin.fillLevel.toFixed(0)}% full — collection needed`,
        severity: bin.fillLevel >= 95 ? "critical" : "warning",
      });
    }

    const payload = binToJSON(bin);
    io?.emit("bins:updated", { bins: [payload] });
    res.json(payload);
  } catch (e) {
    res.status(500).json({ error: "Update failed" });
  }
}
