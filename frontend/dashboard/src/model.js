import { FORECAST_HORIZON_MS } from "../shared/time.js";
export const HOUR = 3600000;
export const periods = [
  { label: "6 h", hours: 6 },
  { label: "1 day", hours: 24 },
  { label: "1 week", hours: 168 },
  { label: "1 month", hours: 720 },
];
export const metrics = [
  {
    key: "co2",
    name: "Carbon dioxide",
    short: "CO₂",
    unit: "ppm",
    icon: "wind",
    tip: "Carbon dioxide concentration in parts per million.",
  },
  {
    key: "temperature",
    name: "Temperature",
    short: "Temperature",
    unit: "°C",
    icon: "temperature",
    tip: "Air temperature in degrees Celsius.",
  },
  {
    key: "humidity",
    name: "Relative humidity",
    short: "Humidity",
    unit: "%",
    icon: "drop",
    tip: "Water vapour relative to the saturation level at this temperature.",
  },
  {
    key: "illuminance",
    name: "Illuminance",
    short: "Illuminance",
    unit: "lx",
    icon: "sun",
    tip: "Light falling on a surface, measured in lux (lumens per square metre).",
  },
];
export function asOf(rows, time) {
  let lo = 0,
    hi = rows.length;
  while (lo < hi) {
    const m = (lo + hi) >>> 1;
    if (rows[m].time <= time) lo = m + 1;
    else hi = m;
  }
  return lo - 1;
}
export function nearest(rows, time) {
  if (!rows.length) return null;
  const i = asOf(rows, time);
  if (i < 0) return rows[0];
  if (i === rows.length - 1 || time - rows[i].time <= rows[i + 1].time - time) return rows[i];
  return rows[i + 1];
}
export function windowTarget(rows, index, delta) {
  const point = nearest(rows, rows[index].time + delta);
  if (point.time !== rows[index].time) return point.time;
  return rows[Math.max(0, Math.min(rows.length - 1, index + Math.sign(delta)))].time;
}
export function liveStatus(dataset, row, cursor, now, failed) {
  if (cursor !== null || dataset.feedMode !== "live" || dataset.demo || row?.origin === "simulated")
    return "HISTORICAL";
  if (!row || !dataset.zoned || failed || now < row.time || now - row.time > dataset.staleAfterMs)
    return "STALE";
  return "LIVE";
}
function roomKey(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/^room[\s_-]*/, "")
    .replace(/[\s_-]+/g, "");
}
export function liveOccupancyForRoom(liveOccupancy, room) {
  if (!liveOccupancy) return null;
  const key = roomKey(liveOccupancy.room);
  return [room.id, room.label].some((value) => roomKey(value) === key) ? liveOccupancy : null;
}
export function forecast30(row) {
  return row.forecast?.find((p) => p.minutes === 30)?.mean ?? row.predicted_people_30min;
}
// Use only errors whose verifying observation already existed at the selected time.
export function forecastFor(rows, index) {
  const row = rows[index];
  const points = (row.forecast || []).map((p) => ({ ...p, time: row.time + p.minutes * 60000 }));
  if (!points.some((p) => p.minutes === 30) && row.predicted_people_30min !== null)
    points.push({
      minutes: 30,
      time: row.time + FORECAST_HORIZON_MS,
      mean: row.predicted_people_30min,
      low: null,
      high: null,
    });
  points.sort((a, b) => a.minutes - b.minutes);
  let estimated = false,
    matched = 0;
  const target = points.find((p) => p.minutes === 30);
  if (target && target.low === null) {
    const actuals = new Map(rows.slice(0, index + 1).map((r) => [r.time, r.occupancy]));
    let minError = 0,
      maxError = 0;
    for (let i = 0; i <= index; i++) {
      const prior = rows[i],
        forecast = forecast30(prior),
        actual = actuals.get(prior.time + FORECAST_HORIZON_MS);
      if (forecast == null || actual === undefined) continue;
      const error = actual - forecast;
      minError = Math.min(error, minError);
      maxError = Math.max(error, maxError);
      matched++;
    }
    if (matched >= 6) {
      target.low = Math.max(0, target.mean + minError);
      target.high = Math.max(target.mean, Math.min(row.capacity, target.mean + maxError));
      estimated = true;
    }
  }
  return { points, estimated, matched };
}
function median(values) {
  const a = values.slice().sort((x, y) => x - y);
  const mid = a.length >> 1;
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}
export function scanSignals(rows) {
  const floors = { co2: 20, temperature: 0.2, humidity: 1, illuminance: 30 };
  return rows.map((row, i) => {
    const flags = [...row.alerts];
    for (const metric of metrics) {
      const value = row[metric.key];
      if (value === null) {
        flags.push({
          metric: metric.key,
          severity: "info",
          message: metric.name + " reading missing.",
          source: "Processed",
        });
        continue;
      }
      const prior = rows
        .slice(Math.max(0, i - 12), i)
        .filter((r) => row.time - r.time <= HOUR)
        .map((r) => r[metric.key])
        .filter((v) => v !== null);
      if (prior.length < 6) continue;
      const baseline = median(prior),
        mad = median(prior.map((v) => Math.abs(v - baseline)));
      if (Math.abs(value - baseline) > Math.max(4.5 * mad, floors[metric.key]))
        flags.push({
          metric: metric.key,
          severity: "warning",
          source: "Processed",
          message:
            metric.name +
            " shifted from a recent median of " +
            Number(baseline.toFixed(2)) +
            " to " +
            value +
            " " +
            metric.unit +
            ".",
        });
    }
    return flags;
  });
}
export function hvacFor(row, demo) {
  if (row.hvac) return { ...row.hvac, source: row.hvac.simulated ? "Simulated" : "AI recommendation" };
  if (!demo) return null;
  const predicted = forecast30(row),
    occupied = row.occupancy > 0,
    needed = occupied || (predicted ?? 0) > 0;
  if (!occupied && predicted == null) return null;
  return {
    state: needed ? "ON" : "OFF",
    source: "Simulated",
    action: needed ? "Enable occupied-mode ventilation." : "Use the unoccupied schedule.",
    reason: occupied
      ? "The room has recorded occupants. The demo rule requests occupied mode."
      : needed
        ? "The next forecast anticipates occupants. The demo rule requests ventilation."
        : "Both the room count and the 30-minute forecast are zero.",
  };
}
export const originLabel = (origin) =>
  ({ raw: "Raw sensor", processed: "Processed", simulated: "Simulated", recorded: "Recorded field" })[
    origin
  ] || "Recorded field";
