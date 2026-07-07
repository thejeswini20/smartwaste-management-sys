import { fillLevelToStatus } from "../models/Bin.js";

/** Derive status from fill level for API responses */
export function applyFillMeta(fillLevel) {
  return {
    fillLevel,
    status: fillLevelToStatus(fillLevel),
  };
}
