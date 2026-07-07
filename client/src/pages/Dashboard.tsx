import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Truck, AlertTriangle, TrendingUp } from "lucide-react";
import { BinMap } from "../components/BinMap";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { fetchBins, fetchDashboardSummary } from "../services/api";
import { useBinsSocket } from "../hooks/useSocket";
import type { Bin, DashboardSummary } from "../types";
import { useToast } from "../context/ToastContext";

function mergeBins(prev: Bin[], patch: Bin[]): Bin[] {
  const map = new Map(prev.map((b) => [b._id, b]));
  patch.forEach((b) => map.set(b._id, b));
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function DashboardPage() {
  const { toast } = useToast();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [bins, setBins] = useState<Bin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onSocketBins = useCallback((patch: Bin[]) => {
    setBins((prev) => mergeBins(prev, patch));
  }, []);

  useBinsSocket(onSocketBins, true);

  /** Reconcile summary counts with the live bin list (API + socket patches) */
  useEffect(() => {
    if (!summary || bins.length === 0) return;
    const fullBins = bins.filter((b) => b.fillLevel > 80).length;
    if (summary.totalBins === bins.length && summary.fullBins === fullBins) return;
    setSummary((prev) =>
      prev
        ? { ...prev, totalBins: bins.length, fullBins }
        : prev
    );
  }, [bins, summary]);

  /** Simple heuristic: bins trending toward overflow in ~24h (demo projection) */
  const predictiveAtRisk = useMemo(() => {
    return bins
      .map((b) => {
        const momentum = (b.fillLevel / 100) * 22;
        const predicted = Math.min(100, Math.round(b.fillLevel + momentum));
        return { bin: b, predicted };
      })
      .filter((x) => x.predicted > 80)
      .sort((a, b) => b.predicted - a.predicted)
      .slice(0, 5);
  }, [bins]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [s, b] = await Promise.all([fetchDashboardSummary(), fetchBins()]);
        if (!cancelled) {
          setSummary(s);
          setBins(b);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load dashboard. Is the API running?");
          toast("Failed to load dashboard", "destructive");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Live overview of bins, capacity, and fleet. Map updates in real time via Socket.io.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </>
        ) : error ? (
          <div className="col-span-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            {error}
          </div>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">Total bins</CardTitle>
                <Activity className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">{summary?.totalBins ?? 0}</p>
                <CardDescription>Registered smart bins</CardDescription>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">Full bins</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">{summary?.fullBins ?? 0}</p>
                <CardDescription>Above 80% capacity</CardDescription>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">Trucks active</CardTitle>
                <Truck className="h-4 w-4 text-amber-600" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">{summary?.activeTrucks ?? 0}</p>
                <CardDescription>On dispatch routes</CardDescription>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {!loading && !error && predictiveAtRisk.length > 0 && (
        <Card className="border-amber-200/80 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <div>
              <CardTitle>Predictive fill (24h outlook)</CardTitle>
              <CardDescription>
                Demo projection — bins most likely to exceed 80% soon
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {predictiveAtRisk.map(({ bin, predicted }) => (
                <li
                  key={bin._id}
                  className="rounded-2xl border border-amber-200 bg-white px-3 py-2 text-sm shadow-soft dark:border-amber-900 dark:bg-slate-900"
                >
                  <span className="font-medium text-slate-900 dark:text-slate-100">{bin.name}</span>
                  <span className="text-slate-500 dark:text-slate-400"> → ~{predicted}%</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Bin locations</CardTitle>
          <CardDescription>
            Green = empty, yellow = medium, red = full. Updates when IoT simulation runs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[320px] w-full md:h-[420px]" />
          ) : error ? null : (
            <BinMap bins={bins} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
