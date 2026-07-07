import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import type { Bin } from "../types";
import { fixLeafletDefaultIcons } from "../lib/leaflet";

function statusColor(status: Bin["status"]) {
  switch (status) {
    case "empty":
      return "#16a34a";
    case "medium":
      return "#facc15";
    case "full":
      return "#ef4444";
    default:
      return "#64748b";
  }
}

/** Re-fit bounds when bins change */
function FitBounds({ bins }: { bins: Bin[] }) {
  const map = useMap();
  useEffect(() => {
    if (!bins.length) return;
    import("leaflet").then((L) => {
      const bounds = L.latLngBounds(
        bins.map((b) => [b.location.coordinates[1], b.location.coordinates[0]] as [number, number])
      );
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    });
  }, [bins, map]);
  return null;
}

export function BinMap({ bins, height = "min-h-[320px]" }: { bins: Bin[]; height?: string }) {
  useEffect(() => {
    fixLeafletDefaultIcons();
  }, []);

  const center: [number, number] =
    bins.length > 0
      ? [bins[0].location.coordinates[1], bins[0].location.coordinates[0]]
      : [12.9716, 77.5946];

  return (
    <div className={`w-full overflow-hidden rounded-xl border border-[hsl(var(--border))] ${height}`}>
      <MapContainer
        center={center}
        zoom={12}
        className="h-[320px] w-full md:h-[420px]"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds bins={bins} />
        {bins.map((bin) => {
          const [lng, lat] = bin.location.coordinates;
          return (
            <CircleMarker
              key={bin._id}
              center={[lat, lng]}
              radius={10}
              pathOptions={{
                color: "#fff",
                weight: 2,
                fillColor: statusColor(bin.status),
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold">{bin.name}</p>
                  <p className="text-slate-600">{bin.area}</p>
                  <p>
                    Fill: <strong>{bin.fillLevel}%</strong> · {bin.status}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
