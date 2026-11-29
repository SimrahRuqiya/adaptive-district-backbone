const asNumber = (value) => (value == null || value === "" ? null : Number(value));
function optionalNumber(value, name) {
  if (value != null && typeof value !== "number" && typeof value !== "string")
    throw Error("Invalid " + name + ".");
  const n = asNumber(value);
  if (n !== null && (!Number.isFinite(n) || n < 0)) throw Error("Invalid " + name + ".");
  return n;
}
function structured(value) {
  if (typeof value === "string" && value.trim()) return JSON.parse(value);
  return value || null;
}
const text = (value) => (typeof value === "string" ? value.trim() : "");
export function readingContext(raw) {
  const forecast = structured(raw.forecast) ?? [];
  if (!Array.isArray(forecast)) throw Error("forecast must be an array of future horizons.");
  const points = forecast
    .map((p) => {
      const minutes = optionalNumber(p.minutes_ahead, "forecast horizon");
      const mean = optionalNumber(p.mean, "forecast mean"),
        low = optionalNumber(p.low, "forecast low"),
        high = optionalNumber(p.high, "forecast high");
      if (
        !minutes ||
        mean === null ||
        (low === null) !== (high === null) ||
        (low !== null && (low > mean || high < mean))
      )
        throw Error("Invalid forecast point or bounds.");
      return { minutes, mean, low, high };
    })
    .sort((a, b) => a.minutes - b.minutes);
  if (points.some((p, i) => i && p.minutes === points[i - 1].minutes))
    throw Error("Duplicate forecast horizon.");
  const decision = structured(raw.hvac);
  if (
    decision &&
    (!["ON", "OFF"].includes(decision.state) || !text(decision.action) || !text(decision.reason))
  )
    throw Error("HVAC decisions require state, action and reason.");
  const alerts = structured(raw.alerts) ?? [];
  if (!Array.isArray(alerts)) throw Error("alerts must be an array.");
  return {
    forecast: points,
    arrivals: optionalNumber(raw.expected_arrivals_30min, "expected arrivals"),
    hvac: decision
      ? {
          state: decision.state,
          action: decision.action,
          reason: decision.reason,
          model: text(decision.model),
          simulated: decision.simulated === true,
        }
      : null,
    alerts: alerts
      .filter((a) => a && text(a.message))
      .map((a) => ({
        message: a.message,
        metric: text(a.metric),
        severity: a.severity === "warning" ? "warning" : "info",
      })),
    origin: ["raw", "processed", "simulated"].includes(raw.origin) ? raw.origin : "recorded",
    campus: text(raw.campus),
    building: text(raw.building),
    floor: text(raw.floor),
    label: text(raw.room_label),
  };
}
export function sourceContext(payload = {}) {
  return {
    feedMode: payload?.mode === "live" ? "live" : "archive",
    demo: payload?.demo === true,
    locations: payload?.locations && typeof payload.locations === "object" ? payload.locations : {},
    staleAfterMs:
      Number.isFinite(payload?.staleAfterSeconds) && payload.staleAfterSeconds > 0
        ? payload.staleAfterSeconds * 1000
        : 600000,
  };
}
export function roomCatalog(dataset) {
  return dataset.roomIds.map((id) => {
    const r = dataset.rooms.get(id)[0],
      l = dataset.locations?.[id] || {};
    return {
      id,
      campus: text(l.campus) || r.campus || "University Campus",
      building: text(l.building) || r.building || "Building unassigned",
      floor: text(l.floor) || r.floor || "Floor unassigned",
      label: text(l.label) || r.label || "Room " + id,
      illustrative: l.illustrative === true,
    };
  });
}
