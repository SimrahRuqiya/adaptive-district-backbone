// Run the packaged production build with Node alone. Demo telemetry is served
// from the same SQLite route used by the Vite development server.
import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readingsRoute } from "./sqlite.js";
import "./seed-demo.js";
const dist = new URL("../dist/", import.meta.url);
const assets = new Map();
for (const filename of [
  "index.html",
  "dashboard-config.json",
  ...readdirSync(new URL("assets/", dist)).map((name) => "assets/" + name),
]) {
  const type = filename.endsWith(".js")
    ? "text/javascript"
    : filename.endsWith(".css")
      ? "text/css"
      : filename.endsWith(".json")
        ? "application/json"
        : "text/html";
  assets.set("/" + filename, { type, bytes: readFileSync(new URL(filename, dist)) });
}
assets.set("/", assets.get("/index.html"));
const api = readingsRoute({
  filename: fileURLToPath(new URL("./.local/demo.sqlite", import.meta.url)),
  source: "Sample database",
  demo: true,
});
const server = createServer((req, res) =>
  api(req, res, () => {
    const asset = assets.get(req.url.split("?")[0]);
    if (!asset || !["HEAD", "GET"].includes(req.method)) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader("Content-Type", asset.type + "; charset=utf-8");
    res.end(req.method === "HEAD" ? undefined : asset.bytes);
  }),
);
server.listen(Number(process.env.PORT || 0), "127.0.0.1", () =>
  console.log("Open http://127.0.0.1:" + server.address().port + "/  (Ctrl+C to stop)"),
);
