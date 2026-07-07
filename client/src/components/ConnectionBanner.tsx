import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

/**
 * Polls `/api/health` — if the API is down (common: MongoDB not started or server not running),
 * shows a clear fix instead of silent Socket/API failures.
 */
export function ConnectionBanner() {
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function ping() {
      try {
        const res = await fetch("/api/health", { method: "GET" });
        if (!cancelled) setOk(res.ok);
      } catch {
        if (!cancelled) setOk(false);
      }
    }

    ping();
    const id = setInterval(ping, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (ok === true || ok === null) return null;

  return (
    <div
      className="flex items-start gap-3 border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-100 md:px-6"
      role="alert"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">Cannot reach the API (connection refused)</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-red-800">
          <li>
            Start MongoDB (required): run{" "}
            <code className="rounded bg-red-100 px-1 py-0.5 font-mono text-xs">
              docker compose up -d
            </code>{" "}
            from the project root, or install MongoDB locally on port 27017.
          </li>
          <li>
            Start the backend:{" "}
            <code className="rounded bg-red-100 px-1 py-0.5 font-mono text-xs">
              {`cd server && npm run dev`}
            </code>
          </li>
          <li>
            Or run both from root:{" "}
            <code className="rounded bg-red-100 px-1 py-0.5 font-mono text-xs">
              npm install
            </code>{" "}
            then{" "}
            <code className="rounded bg-red-100 px-1 py-0.5 font-mono text-xs">
              npm run dev
            </code>
          </li>
        </ol>
      </div>
    </div>
  );
}
