import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeReadings } from "../shared/readings.js";
import { sourceContext, roomCatalog } from "../shared/context.js";
import { asOf, forecastFor, liveStatus, scanSignals, hvacFor, windowTarget, HOUR } from "../src/model.js";
import { demoPayload } from "./demo-context.js";
const from = Date.UTC(2026, 0, 1);
const input = (i, extra = {}) => ({
  room: "A",
  timestamp: new Date(from + i * 300000).toISOString(),
  capacity: 32,
  occupancy: 12,
  co2: 500,
  temperature: 24,
  humidity: 45,
  illuminance: 300,
  predicted_people_30min: 10,
  ...extra,
});
const records = (xs) => normalizeReadings(xs).rooms.get("A");

test("LIVE requires a current trustworthy timestamp and ends on selection, staleness or failure", () => {
  const ds = { ...sourceContext({ mode: "live", staleAfterSeconds: 60 }), zoned: true },
    r = records([input(0)])[0];
  assert.equal(liveStatus(ds, r, null, from, false), "LIVE");
  assert.equal(liveStatus(ds, r, r.time, from, false), "HISTORICAL");
  assert.equal(liveStatus(ds, r, null, from + 61000, false), "STALE");
  assert.equal(liveStatus(ds, r, null, from, true), "STALE");
  assert.equal(liveStatus({ ...ds, zoned: false }, r, null, from, false), "STALE");
  assert.equal(liveStatus({ ...ds, feedMode: "archive" }, r, null, from, false), "HISTORICAL");
  assert.equal(liveStatus(ds, { ...r, origin: "simulated" }, null, from, false), "HISTORICAL");
});
test("only forecasts issued at the selected reading are plotted and model bounds have priority", () => {
  const data = records([
    input(0, {
      forecast: [
        { minutes_ahead: 15, mean: 8, low: 6, high: 12 },
        { minutes_ahead: 30, mean: 10, low: 7, high: 14 },
      ],
    }),
    input(1, { predicted_people_30min: 25 }),
  ]);
  const view = forecastFor(data, 0);
  assert.deepEqual(
    view.points.map((p) => p.mean),
    [8, 10],
  );
  assert.deepEqual(
    view.points.map((p) => p.time),
    [from + 900000, from + 1800000],
  );
  assert.equal(view.points[1].low, 7);
  assert.equal(view.estimated, false);
  assert.throws(
    () => records([input(0, { forecast: [{ minutes_ahead: 30, mean: 9, low: 10, high: 20 }] })]),
    /bounds/,
  );
});
test("estimated envelope uses only matured forecasts and preserves missing bounds in early history", () => {
  const raw = Array.from({ length: 24 }, (_, i) => input(i));
  const series = records(raw);
  assert.equal(forecastFor(series, 6).estimated, false);
  const selected = forecastFor(series, 14);
  assert.equal(selected.matched, 9);
  assert.equal(selected.estimated, true);
  assert.deepEqual([selected.points[0].low, selected.points[0].high], [10, 12]);
  const changed = records(
    raw.map((r, i) => (i > 14 ? { ...r, occupancy: 32, predicted_people_30min: 30 } : r)),
  );
  assert.deepEqual(forecastFor(changed, 14), selected);
});
test("room switching is as-of and navigation advances across sparse history", () => {
  const other = records([input(0), input(36)]);
  assert.equal(asOf(other, from - 1), -1);
  assert.equal(asOf(other, from + 900000), 0);
  assert.equal(windowTarget(other, 0, HOUR), other[1].time);
  assert.equal(windowTarget(other, 1, -HOUR), other[0].time);
});
test("missing arrivals stay unknown, absent AI is distinguishable from a demo rule", () => {
  const data = records([
    input(0),
    input(1, {
      expected_arrivals_30min: 0,
      hvac: { state: "OFF", action: "Use standby.", reason: "Model response.", model: "building-model" },
    }),
  ]);
  assert.equal(data[0].arrivals, null);
  assert.equal(data[1].arrivals, 0);
  assert.equal(hvacFor(data[0], false), null);
  assert.equal(hvacFor(data[0], true).source, "Simulated");
  assert.equal(hvacFor(data[1], false).state, "OFF");
  assert.equal(hvacFor(data[1], false).source, "AI recommendation");
});
test("spikes and missing values are flagged only at the relevant reading", () => {
  const rows = records(
    Array.from({ length: 14 }, (_, i) => input(i, i === 12 ? { co2: 900, humidity: null } : {})),
  );
  const flags = scanSignals(rows);
  assert.equal(flags[11].length, 0);
  assert.deepEqual(
    flags[12].map((f) => [f.metric, f.severity]),
    [
      ["co2", "warning"],
      ["humidity", "info"],
    ],
  );
  assert.equal(flags[13].length, 0);
});
test("demo geography and synthetic rooms stay distinguishable from the original source", () => {
  const raw = [input(0), input(1)],
    demo = demoPayload(raw);
  const loaded = { ...normalizeReadings(demo.readings), ...sourceContext(demo) };
  assert.equal(loaded.rooms.size, 4);
  assert.equal(loaded.rooms.get("A")[0].origin, "recorded");
  assert.equal(loaded.rooms.get("demo-lab")[1].origin, "simulated");
  assert.equal(roomCatalog(loaded).find((r) => r.id === "demo-lab").building, "Science Hall");
  assert.equal(roomCatalog(normalizeReadings(raw))[0].building, "Building unassigned");
});
