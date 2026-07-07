/**
 * Seed MongoDB with sample bins (GeoJSON), trucks, and a default admin user.
 * Run: npm run seed (from server directory)
 */
import "dotenv/config";
import mongoose from "mongoose";
import { Bin, fillLevelToStatus } from "../models/Bin.js";
import { Truck } from "../models/Truck.js";
import { User, hashPassword } from "../models/User.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smart-waste";

/** Sample points around [77.59, 12.97] (Bengaluru center) */
const SAMPLE_BINS = [
  { name: "BIN-001", area: "Indiranagar", lng: 77.6415, lat: 12.9719, fill: 22 },
  { name: "BIN-002", area: "Indiranagar", lng: 77.628, lat: 12.978, fill: 45 },
  { name: "BIN-003", area: "Koramangala", lng: 77.6245, lat: 12.9352, fill: 78 },
  { name: "BIN-004", area: "Koramangala", lng: 77.615, lat: 12.927, fill: 88 },
  { name: "BIN-005", area: "MG Road", lng: 77.6067, lat: 12.9755, fill: 15 },
  { name: "BIN-006", area: "MG Road", lng: 77.61, lat: 12.97, fill: 55 },
  { name: "BIN-007", area: "Whitefield", lng: 77.7499, lat: 12.9698, fill: 92 },
  { name: "BIN-008", area: "Whitefield", lng: 77.735, lat: 12.96, fill: 35 },
  { name: "BIN-009", area: "Jayanagar", lng: 77.583, lat: 12.925, fill: 67 },
  { name: "BIN-010", area: "Jayanagar", lng: 77.59, lat: 12.93, fill: 41 },
  { name: "BIN-011", area: "HSR Layout", lng: 77.647, lat: 12.912, fill: 83 },
  { name: "BIN-012", area: "HSR Layout", lng: 77.635, lat: 12.908, fill: 19 },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected. Clearing collections...");

  await Bin.deleteMany({});
  await Truck.deleteMany({});
  await User.deleteMany({});

  const bins = await Bin.insertMany(
    SAMPLE_BINS.map((b) => ({
      name: b.name,
      area: b.area,
      location: { type: "Point", coordinates: [b.lng, b.lat] },
      fillLevel: b.fill,
      status: fillLevelToStatus(b.fill),
      lastUpdated: new Date(),
    }))
  );
  console.log(`Inserted ${bins.length} bins`);

  await Truck.insertMany([
    { name: "TRUCK-A", isActive: true },
    { name: "TRUCK-B", isActive: true },
    { name: "TRUCK-C", isActive: true },
    { name: "TRUCK-D", isActive: false },
  ]);
  console.log("Inserted trucks");

  const passwordHash = await hashPassword("admin123");
  await User.create({ username: "admin", passwordHash });
  console.log('Created user: admin / admin123');

  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
