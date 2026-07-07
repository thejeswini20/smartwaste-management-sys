/**
 * Haversine distance between two [lng, lat] points in kilometers.
 */
export function haversineKm(a, b) {
  const R = 6371;
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/**
 * Nearest-neighbor TSP heuristic: start at depot (or first bin), repeatedly visit closest unvisited bin.
 * @param {Array<{ _id, location: { coordinates: [number, number] } }>} bins
 * @param {[number, number] | null} depotLngLat - optional start point [lng, lat]
 * @returns {Object} { orderedBins, totalDistanceKm, coordinatesLine: [[lng,lat], ...] }
 */
export function nearestNeighborRoute(bins, depotLngLat = null) {
  if (!bins?.length) {
    return { orderedBins: [], totalDistanceKm: 0, coordinatesLine: [] };
  }

  const remaining = bins.map((b) => ({
    id: String(b._id),
    coords: b.location.coordinates,
    doc: b,
  }));

  const ordered = [];
  let current = depotLngLat
    ? { coords: depotLngLat }
    : { coords: remaining[0].coords };

  if (!depotLngLat) {
    ordered.push(remaining.shift());
  }

  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = haversineKm(current.coords, remaining[0].coords);
    for (let i = 1; i < remaining.length; i++) {
      const d = haversineKm(current.coords, remaining[i].coords);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    current = next;
  }

  let totalDistanceKm = 0;
  const coordsLine = depotLngLat ? [depotLngLat] : [];

  for (let i = 0; i < ordered.length; i++) {
    const pt = ordered[i].coords;
    coordsLine.push(pt);
    if (i > 0) {
      totalDistanceKm += haversineKm(ordered[i - 1].coords, pt);
    } else if (depotLngLat) {
      totalDistanceKm += haversineKm(depotLngLat, pt);
    }
  }

  return {
    orderedBins: ordered.map((o) => o.doc),
    totalDistanceKm: Math.round(totalDistanceKm * 1000) / 1000,
    coordinatesLine: coordsLine,
  };
}

/** Default depot near sample data center (Bengaluru-ish); override via query later */
export const DEFAULT_DEPOT = [77.5946, 12.9716];

/** Total road-ish distance (haversine) following a fixed bin order from depot */
export function distanceFromDepotThroughOrder(depot, binsOrdered) {
  if (!binsOrdered?.length) return 0;
  let total = 0;
  let prev = depot;
  for (const bin of binsOrdered) {
    const c = bin.location.coordinates;
    total += haversineKm(prev, c);
    prev = c;
  }
  return Math.round(total * 1000) / 1000;
}

/** Per-stop segment from previous point (depot or prior bin) */
export function buildLegs(depot, orderedBins) {
  const legs = [];
  let prev = depot;
  for (let i = 0; i < orderedBins.length; i++) {
    const bin = orderedBins[i];
    const c = bin.location.coordinates;
    const d = haversineKm(prev, c);
    legs.push({
      index: i,
      binId: bin._id,
      name: bin.name,
      area: bin.area,
      fillLevel: bin.fillLevel,
      status: bin.status,
      distanceFromPreviousKm: Math.round(d * 1000) / 1000,
    });
    prev = c;
  }
  return legs;
}

/** Naive baseline: visit in Mongo ObjectId lexicographic order (proxy for “unsorted” planning) */
export function naiveOrderById(bins) {
  return [...bins].sort((a, b) => String(a._id).localeCompare(String(b._id)));
}

/** Polyline vertices [lng,lat] starting at depot through each bin in order */
export function coordinatesLineFromDepot(depot, orderedBins) {
  const line = [depot];
  for (const b of orderedBins) {
    line.push(b.location.coordinates);
  }
  return line;
}
