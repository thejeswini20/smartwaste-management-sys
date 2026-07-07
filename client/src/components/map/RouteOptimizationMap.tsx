import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  Marker,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { Bin } from "../../types";
import { fixLeafletDefaultIcons } from "../../lib/leaflet";
import { cn } from "../../lib/utils";

/** Design tokens: primary green, warning yellow, danger red */
const COLORS = {
  empty: "#16a34a",
  medium: "#facc15",
  full: "#ef4444",
  route: "#16a34a",
  routeCompare: "#94a3b8",
  depot: "#0f766e",
} as const;

function statusFill(status: Bin["status"]) {
  switch (status) {
    case "empty":
      return COLORS.empty;
    case "medium":
      return COLORS.medium;
    case "full":
      return COLORS.full;
    default:
      return "#64748b";
  }
}

const truckIcon = L.divIcon({
  className: "truck-marker",
  html: `<div style="font-size:22px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))">🚛</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

/**
 * Fits map to depot + bins; re-runs when `recenterTick` increments (Center Map button).
 */
function FitBounds({
  depot,
  bins,
  recenterTick,
}: {
  depot: [number, number];
  bins: Bin[];
  recenterTick: number;
}) {
  const map = useMap();
  useEffect(() => {
    import("leaflet").then((Leaflet) => {
      const pts: [number, number][] = [
        [depot[1], depot[0]],
        ...bins.map(
          (b) => [b.location.coordinates[1], b.location.coordinates[0]] as [number, number]
        ),
      ];
      if (!pts.length) return;
      const bounds = Leaflet.latLngBounds(pts);
      map.fitBounds(bounds, { padding: [52, 52], maxZoom: 14 });
    });
  }, [map, depot, bins, recenterTick]);
  return null;
}

type RouteOptimizationMapProps = {
  depot: [number, number];
  bins: Bin[];
  /** [lng, lat][] optimized path including depot as first vertex */
  optimizedLineLngLat: [number, number][];
  /** Naive / baseline path for comparison */
  comparisonLineLngLat: [number, number][];
  showComparison: boolean;
  /** Highlighted bin index in `bins` order (0..n-1) when hovering the step list */
  highlightedStopIndex: number | null;
  recenterTick: number;
  /** When route is generating — map dims slightly */
  loading?: boolean;
  className?: string;
};

export function RouteOptimizationMap({
  depot,
  bins,
  optimizedLineLngLat,
  comparisonLineLngLat,
  showComparison,
  highlightedStopIndex,
  recenterTick,
  loading,
  className,
}: RouteOptimizationMapProps) {
  useEffect(() => {
    fixLeafletDefaultIcons();
  }, []);

  const center: [number, number] = [depot[1], depot[0]];

  const optimizedPoly = useMemo(
    () => optimizedLineLngLat.map(([lng, lat]) => [lat, lng] as [number, number]),
    [optimizedLineLngLat]
  );

  const comparisonPoly = useMemo(
    () => comparisonLineLngLat.map(([lng, lat]) => [lat, lng] as [number, number]),
    [comparisonLineLngLat]
  );

  /** Simulated truck position along optimized route vertices */
  const [truckVertex, setTruckVertex] = useState(0);
  useEffect(() => {
    if (optimizedPoly.length < 2) return;
    const id = window.setInterval(() => {
      setTruckVertex((v) => (v + 1) % optimizedPoly.length);
    }, 900);
    return () => window.clearInterval(id);
  }, [optimizedPoly.length]);

  const truckPos = optimizedPoly[truckVertex] ?? optimizedPoly[0] ?? center;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-700 dark:bg-slate-900",
        loading && "pointer-events-none opacity-60",
        className
      )}
    >
      <MapContainer
        center={center}
        zoom={12}
        className="z-0 h-[min(70vh,560px)] w-full min-h-[320px]"
        scrollWheelZoom
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
        <FitBounds depot={depot} bins={bins} recenterTick={recenterTick} />

        {showComparison && comparisonPoly.length > 1 && (
          <Polyline
            positions={comparisonPoly}
            pathOptions={{
              color: COLORS.routeCompare,
              weight: 3,
              opacity: 0.55,
              dashArray: "8 10",
            }}
          />
        )}

        {optimizedPoly.length > 1 && (
          <Polyline
            positions={optimizedPoly}
            pathOptions={{
              color: COLORS.route,
              weight: 5,
              opacity: 0.92,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        )}

        <CircleMarker
          center={[depot[1], depot[0]]}
          radius={11}
          pathOptions={{
            color: "#fff",
            weight: 3,
            fillColor: COLORS.depot,
            fillOpacity: 1,
          }}
        >
          <Popup>
            <div className="text-sm font-medium">Depot</div>
            <p className="text-xs text-slate-600">Start / end point</p>
          </Popup>
        </CircleMarker>

        {bins.map((bin, idx) => {
          const [lng, lat] = bin.location.coordinates;
          const isHi = highlightedStopIndex === idx;
          const isFull = bin.status === "full";
          return (
            <CircleMarker
              key={bin._id}
              center={[lat, lng]}
              radius={isHi ? 14 : isFull ? 12 : 10}
              pathOptions={{
                color: isHi ? "#0f172a" : "#fff",
                weight: isHi ? 4 : 2,
                fillColor: statusFill(bin.status),
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <div className="min-w-[140px] text-sm">
                  <p className="font-semibold text-slate-900">{bin.name}</p>
                  <p className="text-xs text-slate-500">ID: {bin._id}</p>
                  <p className="mt-1">
                    Fill: <strong>{bin.fillLevel}%</strong>
                  </p>
                  <p className="text-xs capitalize text-slate-600">{bin.status}</p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {optimizedPoly.length > 1 && (
          <Marker position={truckPos} icon={truckIcon}>
            <Popup>
              <span className="text-sm font-medium">Live truck (simulated)</span>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px] dark:bg-slate-950/40">
          <div className="rounded-full bg-white px-4 py-2 text-sm font-medium shadow-lg dark:bg-slate-800 dark:text-slate-100">
            Calculating route…
          </div>
        </div>
      )}
    </div>
  );
}
