import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      // REST API
      "/api": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
      },
      // Socket.io (HTTP long-poll + WebSocket upgrade) — must match server path
      "/socket.io": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
