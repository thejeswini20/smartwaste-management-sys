import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crosshair, Download, GitCompare, Map } from "lucide-react";
import { RouteOptimizationMap } from "../components/map/RouteOptimizationMap";
import { RouteSummaryCards } from "../components/routes/RouteSummaryCards";
import { RouteStopsPanel } from "../components/routes/RouteStopsPanel";
import { RoutePageHeader } from "../components/routes/RoutePageHeader";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { fetchRoute } from "../services/api";
import { useToast } from "../context/ToastContext";
import { useNotifications } from "../context/NotificationContext";
import { downloadRoutePdf } from "../lib/downloadRoutePdf";
import type { RouteResponse } from "../types";

export function RoutesPage() {
  const { toast } = useToast();
  const { addNotification } = useNotifications();
  const [data, setData] = useState<RouteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [recenterTick, setRecenterTick] = useState(0);
  const [showComparison, setShowComparison] = useState(true);
  const [mapReveal, setMapReveal] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true);
    setMapReveal(false);
    try {
      const res = await fetchRoute(true);
      setData(res);
      toast("Route generated successfully");
      addNotification({
        kind: "route",
        message: "New route generated",
      });
      requestAnimationFrame(() => setMapReveal(true));
    } catch {
      toast("Failed to generate route", "destructive");
    } finally {
      setLoading(false);
    }
  }, [toast, addNotification]);

  const reset = useCallback(() => {
    setData(null);
    setHighlighted(null);
    setShowComparison(true);
    setMapReveal(false);
  }, []);

  const onDownloadPdf = useCallback(() => {
    if (!data) return;
    try {
      downloadRoutePdf(data);
      toast("PDF downloaded");
    } catch {
      toast("Could not create PDF", "destructive");
    }
  }, [data, toast]);

  const optimizedLine = (data?.routeGeoJSON?.geometry?.coordinates ?? []) as [number, number][];
  const comparisonLine = (data?.comparisonRouteGeoJSON?.geometry?.coordinates ??
    []) as [number, number][];

  return (
    <div className="space-y-8">
      <RoutePageHeader onGenerate={generate} onReset={reset} loading={loading} />

      <RouteSummaryCards
        distanceKm={data?.totalDistanceKm ?? 0}
        stops={data?.orderedBins.length ?? 0}
        estimatedMinutes={data?.estimatedTimeMinutes ?? 0}
        fuelSavedLiters={data?.fuelSavedLiters ?? 0}
        hasData={!!data}
        loading={loading}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={showComparison ? "default" : "outline"}
          className="rounded-xl"
          onClick={() => setShowComparison((v) => !v)}
          disabled={!data}
        >
          <GitCompare className="mr-2 h-4 w-4" />
          {showComparison ? "Hide" : "Show"} naive route
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={() => setRecenterTick((t) => t + 1)}
          disabled={!data}
        >
          <Crosshair className="mr-2 h-4 w-4" />
          Center map
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={onDownloadPdf}
          disabled={!data}
        >
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
        {data && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Naive baseline: <strong>{data.naiveDistanceKm} km</strong> → Optimized:{" "}
            <strong>{data.totalDistanceKm} km</strong>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-10">
        <div className="xl:col-span-7">
          <AnimatePresence mode="wait">
            {!data && !loading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/80 p-10 text-center dark:border-slate-700 dark:bg-slate-900/40"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <Map className="h-8 w-8" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Click Generate Route to begin
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                  You&apos;ll get an optimized path, distance &amp; fuel estimates, a naive baseline
                  comparison, and a simulated truck on the map.
                </p>
              </motion.div>
            )}

            {!data && loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <Skeleton className="h-[min(70vh,560px)] w-full min-h-[320px] rounded-2xl" />
                <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                  Computing nearest-neighbor route…
                </p>
              </motion.div>
            )}

            {data && (
              <motion.div
                key="map"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: mapReveal ? 1 : 0.35, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <RouteOptimizationMap
                  depot={data.depot}
                  bins={data.orderedBins}
                  optimizedLineLngLat={optimizedLine}
                  comparisonLineLngLat={comparisonLine}
                  showComparison={showComparison}
                  highlightedStopIndex={highlighted}
                  recenterTick={recenterTick}
                  loading={loading}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="xl:col-span-3">
          <RouteStopsPanel
            legs={data?.legs ?? []}
            highlightedIndex={highlighted}
            onHoverIndex={setHighlighted}
            loading={loading && !data}
          />
          {!loading && data && data.legs.length === 0 && (
            <p className="mt-2 text-center text-xs text-slate-500">No stops in this route.</p>
          )}
        </div>
      </div>
    </div>
  );
}
