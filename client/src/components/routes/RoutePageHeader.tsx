import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "../ui/button";

type Props = {
  onGenerate: () => void;
  onReset: () => void;
  loading: boolean;
};

export function RoutePageHeader({ onGenerate, onReset, loading }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4 border-b border-slate-200/80 pb-6 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-card">
          <Sparkles className="h-6 w-6" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-3xl">
            Route Optimization
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            AI-powered route planning for waste collection — nearest-neighbor optimization from depot,
            live map, and comparison to a naive baseline.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={loading}
          className="rounded-xl"
        >
          Reset
        </Button>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            type="button"
            onClick={onGenerate}
            disabled={loading}
            className="min-w-[160px] rounded-xl bg-[#16a34a] px-6 shadow-card hover:bg-[#15803d]"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating…
              </span>
            ) : (
              "Generate route"
            )}
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
