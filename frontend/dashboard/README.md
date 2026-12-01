# District Twin

A React dashboard for campus occupancy, environmental telemetry, HVAC recommendations and time-based inspection. Every panel uses the same selected room and observation. The API remains configurable at runtime.

## Open the packaged demo

Use Node.js 22.13 or newer. Extract the ZIP, open a terminal in the folder containing `package.json`, and run:

```sh
node server/start-demo.js
```

Open the local URL printed in the terminal. The ZIP includes the production build and the sample CSV. This command seeds the demo SQLite database, serves the compiled frontend locally, and reads the database for each API request.

For development:

```sh
npm ci
npm run demo
```

Use `npm test` for the data and time-selection tests. Run `npm run build` after source edits to update `dist/`. The `dev` command uses the configured backend. The `demo` command opts into the illustrative campus.

## Inspect a room

Choose campus, building, floor and room above the sticky time control. The top cards show the selected occupancy, forecast, HVAC recommendation and four environmental measurements. Hover or focus a question mark for metric definitions. Expand or collapse each section using its heading.

Click a recorded point in either detailed chart to select the nearest observation. Use the time bar to step through readings, play the recording or return to the latest data. Range controls cover six hours, one day, seven days or thirty days; previous and next window buttons move the selection by the chosen interval. The left and right arrow keys step through readings when a chart has focus.

The NOW marker is the selected observation. Recorded history ends there. The dotted line links the current occupancy to the model's future central estimates. Between issued horizons the line interpolates for display. The shaded area uses supplied lower and upper values. At the 30-minute horizon, missing bounds may be estimated from the minimum and maximum errors of at least six past forecasts whose exact target-time observations are already known. The interval includes the central estimate and is constrained to a feasible headcount when that estimate is within capacity. These empirical bounds are descriptive scenarios. The history and future portions use separately labeled time scales to keep a short forecast readable in a month view.

Click a building, floor or room in the schematic twin to drill down. Occupancy history and environmental history links open the corresponding section. Spatial navigation preserves the inspection timestamp. Rooms with asynchronous observations use the latest available reading at or before that time and display its timestamp. If there is no earlier reading, the dashboard shows that explicitly.

## Demo provenance

The original Room 1 recording comes from `sample/edge_predictions.csv`. Its sensor lineage is unspecified, so its values are labeled **Recorded field**. Three supplementary rooms use deterministic transformations of that recording for navigation demonstrations. They are labeled **Simulated**. Building and floor assignments in demo mode are illustrative. The room diagram illustrates the observed headcount rather than measured seat positions.

The recording has occupancy forecasts but lacks gross arrivals and HVAC decisions. Room 1 therefore shows arrivals as unavailable. The change between predicted and observed occupancy is displayed separately as net change. Demo HVAC decisions are labeled simulated, with the rule's action and rationale. This dashboard displays recommendations and does not send actuator commands.

## Connect the project database

Set `readingsUrl` in `public/dashboard-config.json` to your JSON endpoint, then run `npm run dev`. For deployment, serve `dist/` and update the deployed `dashboard-config.json`. Keep database credentials on the backend.

- **Existing backend on the same origin** — the default route is `GET /api/readings`.
- **Development proxy** — set `TWIN_API_ORIGIN` in `.env.local` to your local backend origin. Vite forwards requests under `/api`. Restart Vite after changing this setting. A cross-origin endpoint configured directly must allow the dashboard origin.
- **Local SQLite database** — set `TWIN_DB_PATH` to the database path and leave `TWIN_API_ORIGIN` unset. The adapter reads the `readings` table. The original schema in `server/schema.sql` works as supplied; optional columns from the contract below are picked up when present. For a real streaming SQLite source, set `TWIN_FEED_MODE=live` and supply zoned timestamps.
- **Manual CSV import** — a CSV is treated as an archive. Load API data reconnects to the configured backend.

### API response

Return an object with a `readings` array, an optional `source` name, and optional `mode` (`archive` or `live`). A bare array is also accepted as an archive. Each room ID should be globally unique. Return the history you want available to inspect.

```json
{
  "source": "Campus telemetry",
  "mode": "live",
  "staleAfterSeconds": 600,
  "locations": {
    "lab-a": { "campus": "University Campus", "building": "Engineering", "floor": "Level 1", "label": "Lab A" }
  },
  "readings": []
}
```

A live readings source is polled every 15 seconds. Green LIVE requires following the newest reading, a successful connection and a fresh zoned timestamp. The default freshness limit is ten minutes and is configurable through `staleAfterSeconds`. A stale or failed feed shows STALE. Selecting a timestamp, importing a recording or viewing a simulated room shows HISTORICAL. Returning to live requests a fresh snapshot. Archive sources offer Latest recording.

The current occupancy card and spatial room view also poll `GET /api/live-occupancy` every second. Set the optional `VITE_API_URL` environment variable to the API origin when this endpoint is hosted on another origin; otherwise it is requested from the dashboard's origin. The endpoint returns one room's live state:

```json
{
  "room": 1,
  "timestamp": "2026-12-01T16:10:00+04:00",
  "capacity": 32,
  "occupancy": 3
}
```

The timestamp must include a time zone, and room IDs are matched against the dashboard room ID and label. The latest received live occupancy remains displayed even when its timestamp is old, with that timestamp shown so its age is clear. If a request fails, the last successfully received count is kept and the error is reported. Historical charts, forecasts and the data log continue to use their selected readings.

| Reading fields | Meaning |
| --- | --- |
| `timestamp`, `room` | ISO timestamp and room ID. Use one zone convention per response and unique millisecond timestamps per room. |
| `capacity`, `occupancy` | Required whole-number capacity and recorded headcount. |
| `co2`, `temperature`, `humidity`, `illuminance` | Optional CO₂ in ppm, temperature in °C, relative humidity in %, illuminance in lux. |
| `predicted_people_30min`, `predicted_occupancy_ratio`, `predicted_class` | The existing 30-minute forecast, fraction of capacity, and class. |
| `expected_arrivals_30min` | Optional expected gross arrivals over the next 30 minutes. Zero is a valid forecast. |
| `forecast` | Optional array of future points issued at this row's timestamp. Each point has positive `minutes_ahead`, nonnegative `mean`, and optional paired `low` and `high` bracketing the mean. |
| `hvac` | Optional timestamp-aligned AI decision object with `state` (ON or OFF), `action`, `reason`, and optional `model` and `simulated`. |
| `alerts` | Optional array of objects with `message`, `severity` (warning or info) and optional sensor `metric` key. |
| `origin` | raw, processed or simulated. Omit when lineage is unknown. |
| `campus`, `building`, `floor`, `room_label` | Optional row-level location fields for CSV and SQLite. Response-level `locations` keyed by room ID take precedence. |

The nested forecast, HVAC and alert fields may also be JSON-encoded text in a CSV or SQLite column. Sensor and forecast fields may be null. Each reading carries the decision and forecast available at its timestamp.

Processed spike flags compare the selected reading with up to twelve earlier readings from the previous hour, requiring at least six valid values. A deviation must exceed both 4.5 times the median absolute deviation and a metric-specific minimum change. These flags identify unusual observations for inspection; they are independent of equipment safety limits.

## Source layout

`src/components/` contains the overview, timeline, charts, controls and spatial explorer. `src/model.js` handles forecast ranges, freshness, anomalies and time selection. `shared/` normalizes readings and source metadata. `src/api/readings.js` and `src/hooks/useReadings.js` fetch and refresh the data. Optional SQLite and demo adapters live in `server/`.