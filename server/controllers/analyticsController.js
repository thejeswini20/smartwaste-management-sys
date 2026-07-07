import { Bin } from "../models/Bin.js";

/**
 * Demo analytics: daily collection (synthetic series) + fill trend buckets from current fleet.
 * In production, persist time-series in a metrics store.
 */
export async function getAnalytics(req, res) {
  try {
    const days = 14;
    const daily = [];
    const base = 950;
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const wave = Math.sin(i / 3) * 120;
      daily.push({
        date: d.toISOString().slice(0, 10),
        collectedKg: Math.round(base + wave + (Math.random() * 80 - 40)),
      });
    }

    const bins = await Bin.find().lean();
    const avgFill =
      bins.length > 0
        ? bins.reduce((s, b) => s + b.fillLevel, 0) / bins.length
        : 45;

    const fillTrends = Array.from({ length: 8 }, (_, i) => ({
      label: `T${i + 1}`,
      avgFill: Math.round(
        Math.max(5, Math.min(95, avgFill + (Math.sin(i / 2) * 15 + (Math.random() * 8 - 4))))
      ),
    }));

    res.json({ daily, fillTrends });
  } catch {
    res.status(500).json({ error: "Failed to load analytics" });
  }
}
