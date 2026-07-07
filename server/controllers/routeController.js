import { Bin } from "../models/Bin.js";
import {
  nearestNeighborRoute,
  DEFAULT_DEPOT,
  buildLegs,
  naiveOrderById,
  distanceFromDepotThroughOrder,
  coordinatesLineFromDepot,
} from "../utils/routeOptimizer.js";

/** Urban truck avg speed (km/h) and minutes per stop for ETA heuristic */
const AVG_SPEED_KMH = 38;
const SERVICE_MIN_PER_STOP = 5;
/** Liters saved vs naive ordering (diesel ≈ 0.12 L/km for medium truck — demo constant) */
const FUEL_L_PER_KM_SAVED = 0.12;

/**
 * GET /api/routes — bins needing pickup (>50%) or all; nearest-neighbor from depot.
 * Includes legs, ETA, fuel saved vs naive ID order, and comparison polyline for UI.
 */
export async function getOptimizedRoute(req, res) {
  try {
    const onlyFull = req.query.full === "1" || req.query.full === "true";
    const query = onlyFull ? { fillLevel: { $gt: 80 } } : { fillLevel: { $gt: 50 } };
    let bins = await Bin.find(query).lean();
    if (!bins.length) {
      bins = await Bin.find().lean();
    }

    const depotLng = parseFloat(req.query.depotLng);
    const depotLat = parseFloat(req.query.depotLat);
    const depot =
      Number.isFinite(depotLng) && Number.isFinite(depotLat)
        ? [depotLng, depotLat]
        : DEFAULT_DEPOT;

    const { orderedBins, totalDistanceKm, coordinatesLine } = nearestNeighborRoute(
      bins,
      depot
    );

    const naiveBins = naiveOrderById(bins);
    const naiveDistanceKm = distanceFromDepotThroughOrder(depot, naiveBins);
    const legs = buildLegs(depot, orderedBins);
    const travelMinutes = (totalDistanceKm / AVG_SPEED_KMH) * 60;
    const serviceMinutes = orderedBins.length * SERVICE_MIN_PER_STOP;
    const estimatedTimeMinutes = Math.round(travelMinutes + serviceMinutes);
    const fuelSavedLiters =
      Math.round(
        Math.max(0, naiveDistanceKm - totalDistanceKm) * FUEL_L_PER_KM_SAVED * 100
      ) / 100;

    const comparisonLine = coordinatesLineFromDepot(depot, naiveBins);

    res.json({
      depot,
      orderedBins: orderedBins.map((b) => ({
        _id: b._id,
        name: b.name,
        area: b.area,
        location: b.location,
        fillLevel: b.fillLevel,
        status: b.status,
      })),
      totalDistanceKm,
      naiveDistanceKm,
      estimatedTimeMinutes,
      fuelSavedLiters,
      legs,
      routeGeoJSON: {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: coordinatesLine,
        },
      },
      comparisonRouteGeoJSON: {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: comparisonLine,
        },
      },
    });
  } catch (e) {
    res.status(500).json({ error: "Route optimization failed" });
  }
}
