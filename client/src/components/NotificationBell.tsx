import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Bell, RefreshCw, Route } from "lucide-react";
import { useNotifications, type AppNotification, type NotificationKind } from "../context/NotificationContext";
import { formatTimeAgo } from "../lib/timeAgo";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";

function kindIcon(kind: NotificationKind) {
  switch (kind) {
    case "full":
      return <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden />;
    case "warning":
      return <AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden />;
    case "route":
      return <Route className="h-4 w-4 text-blue-600" aria-hidden />;
    case "system":
    default:
      return <RefreshCw className="h-4 w-4 text-blue-600" aria-hidden />;
  }
}

function kindAccent(kind: NotificationKind) {
  switch (kind) {
    case "full":
      return "border-l-red-500 bg-red-50/90 dark:bg-red-950/40";
    case "warning":
      return "border-l-amber-400 bg-amber-50/90 dark:bg-amber-950/35";
    case "route":
    case "system":
    default:
      return "border-l-blue-500 bg-blue-50/80 dark:bg-blue-950/30";
  }
}

function NotificationRow({
  n,
  onRead,
  timeLabel,
}: {
  n: AppNotification;
  onRead: () => void;
  timeLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={onRead}
      className={cn(
        "flex w-full gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors",
        "border-l-4 hover:bg-slate-100/90 dark:hover:bg-slate-800/80",
        kindAccent(n.kind),
        n.read && "opacity-70 border-l-slate-300 bg-slate-50/50 dark:bg-slate-900/50"
      )}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-900">
        {kindIcon(n.kind)}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-sm text-slate-900 dark:text-slate-100",
            !n.read && "font-medium"
          )}
        >
          {n.message}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">{timeLabel}</span>
          {!n.read && (
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-blue-500"
              title="Unread"
              aria-hidden
            />
          )}
        </div>
      </div>
    </button>
  );
}

export function NotificationBell() {
  const { items, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const rootRef = useRef<HTMLDivElement>(null);
  const prevUnread = useRef(unreadCount);
  const [badgePulse, setBadgePulse] = useState(false);

  useEffect(() => {
    if (unreadCount > prevUnread.current) {
      setBadgePulse(true);
      const t = window.setTimeout(() => setBadgePulse(false), 650);
      return () => window.clearTimeout(t);
    }
    prevUnread.current = unreadCount;
  }, [unreadCount]);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="relative z-50" ref={rootRef}>
      <button
        type="button"
        className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Bell className="h-5 w-5" />
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key={unreadCount}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{
                scale: badgePulse ? [1, 1.35, 1] : 1,
                opacity: 1,
              }}
              transition={{ duration: 0.45 }}
              className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-[hsl(var(--card))]"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 mt-2 w-[min(100vw-1.5rem,22rem)] origin-top-right overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-700 dark:bg-[hsl(var(--card))]"
            role="dialog"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Notifications
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
                disabled={unreadCount === 0}
                onClick={() => markAllAsRead()}
              >
                Mark all as read
              </Button>
            </div>

            <div className="max-h-[min(60vh,360px)] overflow-y-auto custom-scrollbar px-2 py-2">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                    <Bell className="h-8 w-8 text-slate-400" aria-hidden />
                  </div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    No notifications yet
                  </p>
                  <p className="max-w-[14rem] text-xs text-slate-500 dark:text-slate-400">
                    Alerts for full bins, warnings, routes, and system updates will show up here live.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {items.map((n) => (
                    <li key={n.id}>
                      <NotificationRow
                        n={n}
                        timeLabel={formatTimeAgo(n.createdAt, now)}
                        onRead={() => markAsRead(n.id)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-slate-100 px-2 py-2 dark:border-slate-800">
              <Link
                to="/notifications"
                className="block rounded-xl px-3 py-2 text-center text-sm font-medium text-blue-600 hover:bg-slate-50 dark:text-blue-400 dark:hover:bg-slate-800/80"
                onClick={() => setOpen(false)}
              >
                View all notifications
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
