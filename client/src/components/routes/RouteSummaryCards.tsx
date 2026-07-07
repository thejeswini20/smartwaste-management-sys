import { motion } from "framer-motion";
import { Route, Clock, Fuel, MapPinned } from "lucide-react";
import { cn } from "../../lib/utils";

type Props = {
  distanceKm: number;
  stops: number;
  estimatedMinutes: number;
  fuelSavedLiters: number;
  /** When false, show em-dash placeholders (no route loaded yet) */
  hasData: boolean;
  loading?: boolean;
};

const cardMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

/**
 * Four KPI tiles: distance, stops, ETA, fuel saved (vs naive baseline).
 */
export function RouteSummaryCards({
  distanceKm,
  stops,
  estimatedMinutes,
  fuelSavedLiters,
  hasData,
  loading,
}: Props) {
  const items = [
    {
      label: "Total distance",
      value: !hasData ? "—" : `${distanceKm.toFixed(2)} km`,
      sub: "Optimized path",
      icon: Route,
      accent: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Total stops",
      value: !hasData ? "—" : String(stops),
      sub: "Bins on route",
      icon: MapPinned,
      accent: "text-slate-700 dark:text-slate-200",
    },
    {
      label: "Estimated time",
      value: !hasData ? "—" : `${estimatedMinutes} min`,
      sub: "Drive + service",
      icon: Clock,
      accent: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Fuel saved",
      value: !hasData ? "—" : `${fuelSavedLiters.toFixed(2)} L`,
      sub: "Vs naive order",
      icon: Fuel,
      accent: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          variants={cardMotion}
          initial="initial"
          animate="animate"
          transition={{ delay: i * 0.05, duration: 0.35 }}
          whileHover={{ y: -2, boxShadow: "0 12px 24px -8px rgb(0 0 0 / 0.12)" }}
          className={cn(
            "rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft transition-shadow dark:border-slate-700 dark:bg-slate-900",
            loading && !hasData && "animate-pulse"
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {item.value}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
            </div>
            <item.icon className={cn("h-8 w-8 shrink-0 opacity-90", item.accent)} aria-hidden />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
