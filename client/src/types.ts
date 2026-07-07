export type BinStatus = "empty" | "medium" | "full";

export interface Bin {
  _id: string;
  name: string;
  area: string;
  location: { type: "Point"; coordinates: [number, number] };
  fillLevel: number;
  status: BinStatus;
  lastUpdated: string;
}

export interface AlertItem {
  _id: string;
  binId: string;
  binName: string;
  area: string;
  fillLevel: number;
  status: BinStatus;
  message: string;
  severity: "warning" | "critical";
  createdAt: string;
  location: Bin["location"];
}

export interface DashboardSummary {
  totalBins: number;
  fullBins: number;
  activeTrucks: number;
}

export interface RouteLeg {
  index: number;
  binId: string;
  name: string;
  area: string;
  fillLevel: number;
  status: BinStatus;
  distanceFromPreviousKm: number;
}

export interface RouteResponse {
  depot: [number, number];
  orderedBins: Bin[];
  totalDistanceKm: number;
  naiveDistanceKm: number;
  estimatedTimeMinutes: number;
  fuelSavedLiters: number;
  legs: RouteLeg[];
  routeGeoJSON: {
    type: "Feature";
    geometry: { type: "LineString"; coordinates: [number, number][] };
  };
  comparisonRouteGeoJSON: {
    type: "Feature";
    geometry: { type: "LineString"; coordinates: [number, number][] };
  };
}

export interface AnalyticsData {
  daily: { date: string; collectedKg: number }[];
  fillTrends: { label: string; avgFill: number }[];
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
  source: "rule-based" | "ai";
}
