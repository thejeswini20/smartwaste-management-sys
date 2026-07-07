import { motion, AnimatePresence } from "framer-motion";
import { Building2, Flag, MapPin } from "lucide-react";
import type { RouteLeg } from "../../types";
import { cn } from "../../lib/utils";

function statusBadge(status: RouteLeg["status"]) {
  const map = {
    empty: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
    medium: "bg-yellow-100 text-yellow-900 dark:bg-yellow-900/40 dark:text-yellow-100",
    full: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200",
  };
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        map[status]
      )}
    >
      {status}
    </span>
  );
}

type Props = {
  legs: RouteLeg[];
  highlightedIndex: number | null;
  onHoverIndex: (index: number | null) => void;
  loading?: boolean;
};

/**
 * Scrollable vertical list of optimized stops with segment distances.
 */
export function RouteStopsPanel({ legs, highlightedIndex, onHoverIndex, loading }: Props) {
  return (
    <div className="flex h-full min-h-[320px] flex-col rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-700 dark:bg-slate-900">
      <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Optimized stops</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Depot first · hover a row to highlight the bin on the map
        </p>
      </div>

      <div className="custom-scrollbar max-h-[min(70vh,560px)] flex-1 overflow-y-auto p-2">
        <AnimatePresence mode="popLayout">
          {loading ? (
            <motion.div
              key="sk"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2 p-2"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </motion.div>
          ) : (
            <ul className="space-y-1.5">
              <motion.li
                layout
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2.5 dark:border-emerald-900 dark:bg-emerald-950/40"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                  0
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                    <span className="font-semibold text-slate-900 dark:text-slate-100">Depot</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Start / fleet base</p>
                </div>
              </motion.li>

              {legs.map((leg, i) => {
                const isFirst = i === 0;
                const isLast = i === legs.length - 1;
                const isHi = highlightedIndex === i;
                return (
                  <motion.li
                    key={`${leg.binId}-${i}`}
                    layout
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onMouseEnter={() => onHoverIndex(i)}
                    onMouseLeave={() => onHoverIndex(null)}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors",
                      isHi
                        ? "border-emerald-400 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/50"
                        : "border-transparent bg-slate-50/80 hover:border-slate-200 hover:bg-white dark:bg-slate-800/50 dark:hover:border-slate-600 dark:hover:bg-slate-800",
                      isLast && "ring-1 ring-amber-200/80 dark:ring-amber-900/60"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white",
                        isFirst ? "bg-emerald-600" : "bg-slate-700 dark:bg-slate-600"
                      )}
                    >
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                          {leg.name}
                        </span>
                        {statusBadge(leg.status)}
                        {isLast && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-900 dark:bg-amber-900/50 dark:text-amber-100">
                            <Flag className="h-3 w-3" /> Last
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        ID: {String(leg.binId)}
                      </p>
                      <div className="mt-1 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>
                          +{leg.distanceFromPreviousKm.toFixed(2)} km from previous · {leg.fillLevel}%
                          fill
                        </span>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
