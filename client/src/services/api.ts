import axios from "axios";
import type {
  AlertItem,
  AnalyticsData,
  Bin,
  ChatRequest,
  ChatResponse,
  DashboardSummary,
  RouteResponse,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "";

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = String(err.config?.url ?? "");
    if (status === 401 && !url.includes("/api/auth/login")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/login");
    }
    return Promise.reject(err);
  }
);

export async function login(username: string, password: string) {
  const { data } = await api.post<{ token: string; user: { id: string; username: string } }>(
    "/api/auth/login",
    { username, password }
  );
  return data;
}

export async function fetchBins(): Promise<Bin[]> {
  const { data } = await api.get<Bin[]>("/api/bins");
  return data;
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>("/api/dashboard/summary");
  return data;
}

export async function fetchAlerts(): Promise<AlertItem[]> {
  const { data } = await api.get<AlertItem[]>("/api/alerts");
  return data;
}

export async function fetchRoute(fullOnly?: boolean): Promise<RouteResponse> {
  const { data } = await api.get<RouteResponse>("/api/routes", {
    params: fullOnly ? { full: "1" } : {},
  });
  return data;
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  const { data } = await api.get<AnalyticsData>("/api/analytics");
  return data;
}

export async function simulateBinUpdate(): Promise<Bin> {
  const { data } = await api.post<Bin>("/api/bins/update", {});
  return data;
}

/**
 * Chat API call.
 * Step 4 connector: frontend chat window -> backend /api/chat.
 */
export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const payload: ChatRequest = { message };
  const { data } = await api.post<ChatResponse>("/api/chat", payload);
  return data;
}
