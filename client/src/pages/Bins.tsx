import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { NativeSelect } from "../components/ui/native-select";
import { Skeleton } from "../components/ui/skeleton";
import { fetchBins } from "../services/api";
import { useBinsSocket } from "../hooks/useSocket";
import type { Bin, BinStatus } from "../types";
import { cn } from "../lib/utils";
import { useToast } from "../context/ToastContext";

function mergeBins(prev: Bin[], patch: Bin[]): Bin[] {
  const map = new Map(prev.map((b) => [b._id, b]));
  patch.forEach((b) => map.set(b._id, b));
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function statusBadge(status: BinStatus) {
  const map: Record<BinStatus, string> = {
    empty: "bg-emerald-100 text-emerald-800",
    medium: "bg-amber-100 text-amber-900",
    full: "bg-red-100 text-red-800",
  };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", map[status])}>
      {status}
    </span>
  );
}

export function BinsPage() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const qFromUrl = searchParams.get("q") ?? "";
  const [bins, setBins] = useState<Bin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(qFromUrl);
  const [area, setArea] = useState<string>("all");
  const [fillFilter, setFillFilter] = useState<"all" | "low" | "mid" | "high">("all");

  const onSocketBins = useCallback((patch: Bin[]) => {
    setBins((prev) => mergeBins(prev, patch));
  }, []);
  useBinsSocket(onSocketBins, true);

  useEffect(() => {
    if (qFromUrl) setSearch(qFromUrl);
  }, [qFromUrl]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchBins();
        if (!cancelled) setBins(data);
      } catch {
        if (!cancelled) {
          setError("Failed to load bins.");
          toast("Could not load bins", "destructive");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const areas = useMemo(() => {
    const s = new Set(bins.map((b) => b.area));
    return ["all", ...Array.from(s).sort()];
  }, [bins]);

  const filtered = useMemo(() => {
    return bins.filter((b) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        b._id.toLowerCase().includes(q);
      const matchArea = area === "all" || b.area === area;
      let matchFill = true;
      if (fillFilter === "low") matchFill = b.fillLevel <= 33;
      else if (fillFilter === "mid") matchFill = b.fillLevel > 33 && b.fillLevel <= 80;
      else if (fillFilter === "high") matchFill = b.fillLevel > 80;
      return matchSearch && matchArea && matchFill;
    });
  }, [bins, search, area, fillFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Bins</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Search, filter by area and fill level. Live updates enabled.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Refine the list of smart bins</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by ID, name, or area…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search bins"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <NativeSelect
              value={area}
              onChange={(e) => setArea(e.target.value)}
              aria-label="Filter by area"
            >
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a === "all" ? "All areas" : a}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              value={fillFilter}
              onChange={(e) => setFillFilter(e.target.value as typeof fillFilter)}
              aria-label="Filter by fill level"
            >
              <option value="all">All fill levels</option>
              <option value="low">Empty (0–33%)</option>
              <option value="mid">Medium (34–80%)</option>
              <option value="high">Full (81–100%)</option>
            </NativeSelect>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All bins</CardTitle>
          <CardDescription>Showing {filtered.length} of {bins.length}</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Bin ID</th>
                  <th className="pb-3 pr-4 font-medium">Location</th>
                  <th className="pb-3 pr-4 font-medium">Fill %</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Last updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500">{b._id}</td>
                    <td className="py-3 pr-4">
                      <span className="font-medium text-slate-900">{b.name}</span>
                      <span className="block text-xs text-slate-500">{b.area}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              b.fillLevel <= 33 && "bg-emerald-500",
                              b.fillLevel > 33 && b.fillLevel <= 80 && "bg-[#facc15]",
                              b.fillLevel > 80 && "bg-red-500"
                            )}
                            style={{ width: `${b.fillLevel}%` }}
                          />
                        </div>
                        <span>{b.fillLevel}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">{statusBadge(b.status)}</td>
                    <td className="py-3 text-slate-600">
                      {new Date(b.lastUpdated).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
