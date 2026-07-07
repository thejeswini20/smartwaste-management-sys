import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Bin } from "../types";
import { subscribeBinsUpdated } from "../lib/socketSingleton";

export type NotificationKind = "full" | "warning" | "route" | "system";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  message: string;
  createdAt: number;
  read: boolean;
  binId?: string;
};

type NotificationContextValue = {
  items: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

const MAX_ITEMS = 80;
const FULL_COOLDOWN_MS = 90_000;
const WARN_COOLDOWN_MS = 120_000;

function genId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `n-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Derives alerts from bin patches: full (>80%), warning (70–80%).
 * Cooldown per bin avoids spam on repeated socket ticks.
 */
function useBinIngest(
  addNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void
) {
  const lastFull = useRef<Map<string, number>>(new Map());
  const lastWarn = useRef<Map<string, number>>(new Map());

  return useCallback(
    (bins: Bin[]) => {
      const now = Date.now();
      for (const b of bins) {
        const id = String(b._id);

        if (b.fillLevel > 80 || b.status === "full") {
          const prev = lastFull.current.get(id) ?? 0;
          if (now - prev > FULL_COOLDOWN_MS) {
            lastFull.current.set(id, now);
            addNotification({
              kind: "full",
              message: `Bin ${b.name} is full`,
              binId: id,
            });
          }
        } else if (b.fillLevel >= 70 && b.fillLevel <= 80) {
          const prev = lastWarn.current.get(id) ?? 0;
          if (now - prev > WARN_COOLDOWN_MS) {
            lastWarn.current.set(id, now);
            addNotification({
              kind: "warning",
              message: `Bin ${b.name} is ${Math.round(b.fillLevel)}% filled`,
              binId: id,
            });
          }
        }
      }
    },
    [addNotification]
  );
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<AppNotification[]>([]);

  const addNotification = useCallback(
    (n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
      const row: AppNotification = {
        ...n,
        id: genId(),
        createdAt: Date.now(),
        read: false,
      };
      setItems((prev) => [row, ...prev].slice(0, MAX_ITEMS));
    },
    []
  );

  const ingestBins = useBinIngest(addNotification);

  useEffect(() => {
    return subscribeBinsUpdated((bins) => ingestBins(bins));
  }, [ingestBins]);

  /** One-time per session — system channel */
  useEffect(() => {
    if (sessionStorage.getItem("sw-notify-boot") === "1") return;
    sessionStorage.setItem("sw-notify-boot", "1");
    addNotification({
      kind: "system",
      message: "Data refreshed — live bin updates active",
    });
  }, [addNotification]);

  const markAsRead = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, read: true } : x))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
  }, []);

  const unreadCount = useMemo(
    () => items.filter((x) => !x.read).length,
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
    }),
    [items, unreadCount, addNotification, markAsRead, markAllAsRead]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
