import { jsPDF } from "jspdf";
import type { RouteResponse } from "../types";

/** Minimal PDF export for dispatch — route summary + ordered stops */
export function downloadRoutePdf(data: RouteResponse, title = "Route Optimization") {
  const doc = new jsPDF();
  const lineHeight = 7;
  let y = 18;

  doc.setFontSize(16);
  doc.text(title, 14, y);
  y += lineHeight * 2;

  doc.setFontSize(10);
  doc.text(`Total distance: ${data.totalDistanceKm} km`, 14, y);
  y += lineHeight;
  doc.text(`Naive baseline: ${data.naiveDistanceKm} km`, 14, y);
  y += lineHeight;
  doc.text(`Est. time: ${data.estimatedTimeMinutes} min`, 14, y);
  y += lineHeight;
  doc.text(`Fuel saved (est.): ${data.fuelSavedLiters} L`, 14, y);
  y += lineHeight * 2;

  doc.setFontSize(11);
  doc.text("Optimized stops", 14, y);
  y += lineHeight * 1.5;

  doc.setFontSize(9);
  data.legs.forEach((leg, i) => {
    if (y > 270) {
      doc.addPage();
      y = 18;
    }
    const row = `${i + 1}. ${leg.name} — ${leg.distanceFromPreviousKm} km from prev — ${leg.fillLevel}% (${leg.status})`;
    doc.text(row, 14, y);
    y += lineHeight;
  });

  doc.save(`route-${new Date().toISOString().slice(0, 10)}.pdf`);
}
