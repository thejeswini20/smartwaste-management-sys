/**
 * Stable, dependency-free rule engine for chatbot fallback.
 * Used by backend API and can also be mirrored on frontend.
 */
export function getRuleBasedChatReply(rawMessage) {
  const message = String(rawMessage || "").toLowerCase().trim();
  if (!message) {
    return "Please enter a message so I can help.";
  }

  // Greeting / small talk
  if (/\b(hi|hello|hey|good morning|good evening)\b/.test(message)) {
    return "Hello! I can help with bins, alerts, routes, analytics, and dashboard summary.";
  }

  // Full bins intent: supports natural phrasing
  if (
    /\b(full|overflow|critical)\b/.test(message) &&
    /\b(bin|bins|container|containers|dustbin|dustbins)\b/.test(message)
  ) {
    return "Bins above 80% are considered full. Open Alerts to see critical bins, or ask: 'how many full bins now?'.";
  }
  if (/\bhow many\b.*\bfull\b.*\bbin/.test(message) || /\bfull bins\b/.test(message)) {
    return "Current snapshot: about 7 bins are above 80% capacity (demo).";
  }

  // Warning / medium fill intent
  if (
    /\b(warning|warn|medium|70|80|almost full|near full)\b/.test(message) &&
    /\b(bin|bins)\b/.test(message)
  ) {
    return "Warning bins are usually between 70% and 80% fill. Check Bins page filter: Medium (34–80%).";
  }

  // Alerts intent
  if (/\b(alert|alerts|critical alert|alarm)\b/.test(message)) {
    return "Open Alerts page to see bins above 80% with latest timestamps.";
  }

  // Route optimization intent
  if (/\b(route|routing|optimi[sz]e|path|truck)\b/.test(message)) {
    return "Go to Routes page and click 'Generate route' for nearest-neighbor optimized stops.";
  }

  // Dashboard/KPI intent
  if (/\b(dashboard|kpi|summary|total bins|trucks active|full bins)\b/.test(message)) {
    return "Dashboard shows total bins, full bins, and active trucks with live updates.";
  }

  // Analytics intent
  if (/\b(analytics|trend|chart|report|graph)\b/.test(message)) {
    return "Analytics page provides daily waste collection and fill-level trend charts.";
  }

  // Notification intent
  if (/\b(notification|notifications|bell)\b/.test(message)) {
    return "Click the bell icon in top navbar to view unread notifications and mark all as read.";
  }

  // Help fallback
  return "I can help with: full bins, alerts, routes, dashboard summary, analytics, and notifications. Try: 'show full bins' or 'generate route help'.";
}

