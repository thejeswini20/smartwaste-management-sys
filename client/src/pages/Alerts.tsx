import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { fetchAlerts } from "../services/api";
import type { AlertItem } from "../types";
import { cn } from "../lib/utils";
import { useToast } from "../context/ToastContext";

export function AlertsPage() {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const t = setInterval(async () => {
      try {
        const data = await fetchAlerts();
        if (!cancelled) setAlerts(data);
      } catch {
        toast("Failed to refresh alerts", "destructive");
      }
    }, 8000);

    (async () => {
      try {
        const data = await fetchAlerts();
        if (!cancelled) setAlerts(data);
      } catch {
        toast("Could not load alerts", "destructive");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [toast]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Alerts</h1>
        <p className="text-slate-600">
          Bins above 80% fill. Critical alerts are highlighted for urgent collection.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Capacity warnings</CardTitle>
          <CardDescription>Auto-refresh every 8s · Sorted by severity</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : alerts.length === 0 ? (
            <p className="text-slate-600">No active alerts — all bins within acceptable levels.</p>
          ) : (
            <ul className="space-y-3">
              {alerts.map((a) => (
                <li
                  key={a._id}
                  className={cn(
                    "flex flex-col gap-1 rounded-xl border p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between",
                    a.severity === "critical"
                      ? "border-red-300 bg-red-50"
                      : "border-amber-200 bg-amber-50/80"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className={cn(
                        "mt-0.5 h-5 w-5 shrink-0",
                        a.severity === "critical" ? "text-red-600" : "text-amber-600"
                      )}
                    />
                    <div>
                      <p className="font-semibold text-slate-900">{a.binName}</p>
                      <p className="text-sm text-slate-700">{a.message}</p>
                      <p className="text-xs text-slate-500">
                        {a.area} · Fill {a.fillLevel}% · Alert at{" "}
                        {new Date(a.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "mt-2 inline-flex self-start rounded-full px-2 py-0.5 text-xs font-semibold uppercase sm:mt-0",
                      a.severity === "critical" ? "bg-red-600 text-white" : "bg-amber-600 text-white"
                    )}
                  >
                    {a.severity}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
