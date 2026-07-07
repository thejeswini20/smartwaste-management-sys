import { useEffect, useRef } from "react";
import type { Bin } from "../types";
import { subscribeBinsUpdated } from "../lib/socketSingleton";

/**
 * Subscribes to Socket.io `bins:updated` and merges patches into bin list state.
 * Uses a shared socket connection (see `socketSingleton.ts`).
 */
export function useBinsSocket(onUpdate: (bins: Bin[]) => void, enabled = true) {
  const cbRef = useRef(onUpdate);
  cbRef.current = onUpdate;

  useEffect(() => {
    if (!enabled) return;
    return subscribeBinsUpdated((bins) => cbRef.current(bins));
  }, [enabled]);
}
