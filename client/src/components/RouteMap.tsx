import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import type { Bin } from "../types";
import { fixLeafletDefaultIcons } from "../lib/leaflet";
import type { LatLngExpression } from "leaflet";

function statusColor(status: Bin["status"]) {
  switch (status) {
    case "empty":
      return "#16a34a";
    case "medium":
      return "#ca8a04";
    case "full":
      return "#dc2626";
    default:
      return "#64748b";
  }
}

function FitRoute({
  line,
  bins,
}: {
  line: [number, number][];
  bins: Bin[];
}) {
  const map = useMap();
  useEffect(() => {
    import("leaflet").then((L) => {
      const pts: LatLngExpression[] = [
        ...line.map(([lng, lat]) => [lat, lng] as LatLngExpression),
        ...bins.map((b) => [b.location.coordinates[1], b.location.coordinates[0]] as LatLngExpression),
      ];
      if (!pts.length) return;
      const bounds = L.latLngBounds(pts);
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    });
  }, [line, bins, map]);
  return null;
}

export function RouteMap({
  bins,
  lineCoordinates,
  depot,
}: {
  bins: Bin[];
  lineCoordinates: [number, number][];
  depot: [number, number];
}) {
  useEffect(() => {
    fixLeafletDefaultIcons();
  }, []);

  const center: [number, number] = [depot[1], depot[0]];
  const polyline: [number, number][] = lineCoordinates.map(([lng, lat]) => [lat, lng]);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[hsl(var(--border))]">
      <MapContainer center={center} zoom={12} className="h-[320px] w-full md:h-[420px]" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitRoute line={lineCoordinates} bins={bins} />
        {polyline.length > 1 && (
          <Polyline
            positions={polyline}
            pathOptions={{ color: "#059669", weight: 4, opacity: 0.85 }}
          />
        )}
        <CircleMarker
          center={[depot[1], depot[0]]}
          radius={8}
          pathOptions={{ color: "#fff", weight: 2, fillColor: "#0f766e", fillOpacity: 1 }}
        >
          <Popup>Depot / start</Popup>
        </CircleMarker>
        {bins.map((bin, idx) => {
          const [lng, lat] = bin.location.coordinates;
          return (
            <CircleMarker
              key={bin._id}
              center={[lat, lng]}
              radius={9}
              pathOptions={{
                color: "#fff",
                weight: 2,
                fillColor: statusColor(bin.status),
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <span className="font-semibold">#{idx + 1}</span> {bin.name} — {bin.fillLevel}%
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
