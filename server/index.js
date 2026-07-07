import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Server } from "socket.io";
import { Bin, fillLevelToStatus } from "./models/Bin.js";
import { Alert } from "./models/Alert.js";

import authRoutes from "./routes/authRoutes.js";
import binRoutes from "./routes/binRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import routeRoutes from "./routes/routeRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smart-waste";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

/** Browsers may use localhost or 127.0.0.1 — allow both for dev */
const ALLOWED_ORIGINS = [
  CLIENT_ORIGIN,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const app = express();
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.set("io", io);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "smart-waste-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/bins", binRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/routes", routeRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/chat", chatRoutes);

/** Random IoT simulation: nudge random bins every few seconds */
const SIM_INTERVAL_MS = 4000;
let simulationTimer = null;

async function simulateRandomBinTick() {
  try {
    const count = await Bin.countDocuments();
    if (!count) return;
    const skip = Math.floor(Math.random() * count);
    const bin = await Bin.findOne().skip(skip);
    if (!bin) return;

    const delta = Math.random() * 24 - 8;
    bin.fillLevel = Math.max(0, Math.min(100, Math.round((bin.fillLevel + delta) * 10) / 10));
    bin.status = fillLevelToStatus(bin.fillLevel);
    bin.lastUpdated = new Date();
    await bin.save();

    if (bin.fillLevel > 80) {
      await Alert.create({
        binId: bin._id,
        message: `Bin "${bin.name}" is ${bin.fillLevel.toFixed(0)}% full`,
        severity: bin.fillLevel >= 95 ? "critical" : "warning",
      });
    }

    const payload = {
      _id: bin._id,
      name: bin.name,
      area: bin.area,
      location: bin.location,
      fillLevel: bin.fillLevel,
      status: bin.status,
      lastUpdated: bin.lastUpdated,
    };
    io.emit("bins:updated", { bins: [payload] });
  } catch (err) {
    console.error("Simulation tick error:", err.message);
  }
}

async function connectMongoWithRetry(uri, maxAttempts = 12, delayMs = 2500) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await mongoose.connect(uri);
      console.log("MongoDB connected");
      return;
    } catch (err) {
      lastErr = err;
      console.error(
        `[MongoDB] attempt ${attempt}/${maxAttempts} failed: ${err.message}`
      );
      if (attempt < maxAttempts) {
        console.error(
          `         Retrying in ${delayMs / 1000}s… (start MongoDB or run: docker compose up -d)`
        );
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  console.error("\nCould not connect to MongoDB. Fix:");
  console.error("  • Windows: install MongoDB Community, or");
  console.error("  • Docker:  docker compose up -d   (from project root)\n");
  throw lastErr;
}

async function start() {
  await connectMongoWithRetry(MONGODB_URI);

  simulationTimer = setInterval(simulateRandomBinTick, SIM_INTERVAL_MS);

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`API + Socket.io → http://localhost:${PORT} (all interfaces)`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
