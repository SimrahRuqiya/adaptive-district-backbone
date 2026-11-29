import { DatabaseSync } from "node:sqlite";
import { demoPayload } from "./demo-context.js";
import { readingFields } from "../shared/readings.js";

// Replace this adapter if your team hosts its database behind this Node service.
// An existing REST backend can be used directly through dashboard-config.json.
export function readSqliteRows(filename) {
  const db = new DatabaseSync(filename, { readOnly: true });
  try {
    const supported = new Set([
      ...readingFields,
      "origin",
      "campus",
      "building",
      "floor",
      "room_label",
      "forecast",
      "hvac",
      "expected_arrivals_30min",
      "alerts",
    ]);
    const fields = db
      .prepare("PRAGMA table_info(readings)")
      .all()
      .map((c) => c.name)
      .filter((key) => supported.has(key));
    return db.prepare(`SELECT ${fields.join(", ")} FROM readings ORDER BY room, timestamp`).all();
  } finally {
    db.close();
  }
}

export function readingsRoute({ filename, source = "SQLite database", demo = false, mode = "archive" }) {
  return function serveReadings(req, res, next) {
    if (req.url?.split("?")[0] !== "/api/readings") return next();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    function send(status, body) {
      res.statusCode = status;
      res.end(JSON.stringify(body));
    }
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return send(405, { error: "This endpoint accepts GET requests." });
    }
    if (!filename)
      return send(503, {
        error: "Configure the readings API, set TWIN_DB_PATH, or start the sample with npm run demo.",
      });
    try {
      const rows = readSqliteRows(filename);
      return send(200, { source, ...(demo ? demoPayload(rows) : { mode, readings: rows }) });
    } catch (error) {
      console.error("Could not query the readings database:", error.message);
      return send(503, {
        error: "Cannot read the configured database. Check the server connection and readings schema.",
      });
    }
  };
}
