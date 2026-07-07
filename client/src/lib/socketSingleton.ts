import { io, type Socket } from "socket.io-client";
import type { Bin } from "../types";

type BinsUpdatedPayload = { bins: Bin[] };

function getSocketUrl(): string | undefined {
  const fromEnv = import.meta.env.VITE_SOCKET_URL;
  if (fromEnv) return fromEnv;
  if (import.meta.env.DEV) return typeof window !== "undefined" ? window.location.origin : undefined;
  return undefined;
}

const socketOpts = {
  path: "/socket.io",
  transports: ["websocket", "polling"] as ("websocket" | "polling")[],
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 20,
  reconnectionDelay: 1000,
};

let sharedSocket: Socket | null = null;

/** Single Socket.io connection for the SPA — multiple subscribers share it */
export function getSharedSocket(): Socket {
  if (!sharedSocket) {
    const url = getSocketUrl();
    sharedSocket = url ? io(url, socketOpts) : io(socketOpts);
  }
  return sharedSocket;
}

/**
 * Subscribe to `bins:updated`. Returns unsubscribe. Does not disconnect the socket.
 */
export function subscribeBinsUpdated(cb: (bins: Bin[]) => void): () => void {
  const s = getSharedSocket();
  const handler = (payload: BinsUpdatedPayload) => {
    if (payload?.bins?.length) cb(payload.bins);
  };
  s.on("bins:updated", handler);
  return () => {
    s.off("bins:updated", handler);
  };
}
