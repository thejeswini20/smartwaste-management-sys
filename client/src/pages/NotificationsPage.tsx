import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { useNotifications, type AppNotification, type NotificationKind } from "../context/NotificationContext";
import { formatTimeAgo } from "../lib/timeAgo";
import { cn } from "../lib/utils";
import { AlertTriangle, RefreshCw, Route } from "lucide-react";

function kindIcon(kind: NotificationKind) {
  switch (kind) {
    case "full":
      return <AlertTriangle className="h-5 w-5 text-red-600" />;
    case "warning":
      return <AlertTriangle className="h-5 w-5 text-amber-500" />;
    case "route":
      return <Route className="h-5 w-5 text-blue-600" />;
    case "system":
    default:
      return <RefreshCw className="h-5 w-5 text-blue-600" />;
  }
}

function Row({ n, timeLabel, onRead }: { n: AppNotification; timeLabel: string; onRead: () => void }) {
  return (
    <button
      type="button"
      onClick={onRead}
      className={cn(
        "flex w-full gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-left shadow-soft transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800/80",
        !n.read && "ring-1 ring-blue-200/60 dark:ring-blue-900/50"
      )}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
        {kindIcon(n.kind)}
      </div>
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm text-slate-900 dark:text-slate-100", !n.read && "font-semibold")}>
          {n.message}
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{timeLabel}</span>
          {!n.read && (
            <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Unread
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

export function NotificationsPage() {
  const { items, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Notifications
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            {unreadCount > 0 ? `${unreadCount} unread` : "You’re all caught up"}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          disabled={unreadCount === 0}
          onClick={markAllAsRead}
        >
          Mark all as read
        </Button>
      </div>

      <Card className="rounded-2xl border-slate-200/80 shadow-card dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-slate-500" />
            All activity
          </CardTitle>
          <CardDescription>Same feed as the bell — full bins, warnings, routes, system</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                <Bell className="h-8 w-8 text-slate-400" />
              </div>
              <p className="font-medium text-slate-700 dark:text-slate-300">No notifications yet</p>
              <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
                When bins change or routes are generated, entries will appear here in real time.
              </p>
            </div>
          ) : (
            items.map((n) => (
              <Row
                key={n.id}
                n={n}
                timeLabel={formatTimeAgo(n.createdAt, now)}
                onRead={() => markAsRead(n.id)}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
