import { useState } from "react";
import { DrawingCanvas } from "./DrawingCanvas.jsx";
import { drawRoom } from "../graphics/room.js";
import { Icon } from "./Icon.jsx";
import { originLabel } from "../model.js";
import { clock, dayFmt } from "../../shared/time.js";
// The same geometry responds to mouse, touch and keyboard selection. Only
// navigation callbacks reach the parent. The explorer never seeks the timeline.
function Block({ x, y, w, d, h, selected, label, onPick, index, level }) {
  const u = [w * 0.82, w * 0.32],
    v = [-d * 0.82, d * 0.32];
  const pt = (a, b, z = 0) => [x + u[0] * a + v[0] * b, y + u[1] * a + v[1] * b - z].join(",");
  const roof = [pt(0, 0, h), pt(1, 0, h), pt(1, 1, h), pt(0, 1, h)].join(" ");
  const tile = (a, b, c, d, z) => [pt(a, b, z), pt(c, b, z), pt(c, d, z), pt(a, d, z)].join(" ");
  function faceWindows(side) {
    return [0.14, 0.39, 0.64].flatMap((a) =>
      [0.18, 0.53].map((z) => {
        const corners =
          side === "front"
            ? [
                pt(a, 1, h * z),
                pt(a + 0.17, 1, h * z),
                pt(a + 0.17, 1, h * (z + 0.22)),
                pt(a, 1, h * (z + 0.22)),
              ]
            : [
                pt(1, a, h * z),
                pt(1, a + 0.17, h * z),
                pt(1, a + 0.17, h * (z + 0.22)),
                pt(1, a, h * (z + 0.22)),
              ];
        return (
          <polygon
            key={side + a + z}
            points={corners.join(" ")}
            fill="#b8d3c8"
            stroke="#708b7d"
            strokeWidth=".55"
          />
        );
      }),
    );
  }
  return (
    <g
      role="button"
      tabIndex="0"
      aria-label={label}
      className={"model-object" + (selected ? " selected" : "")}
      onClick={onPick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick();
        }
      }}
    >
      <title>{label}</title>
      <polygon points={tile(-0.08, -0.08, 1.09, 1.1, -1)} fill="#c7d3c2" stroke="none" />
      <polygon className="face-left" points={[pt(0, 1), pt(1, 1), pt(1, 1, h), pt(0, 1, h)].join(" ")} />
      <polygon className="face-right" points={[pt(1, 0), pt(1, 1), pt(1, 1, h), pt(1, 0, h)].join(" ")} />
      <polygon className="roof" points={roof} />
      {level === "Campus" ? (
        <>
          {faceWindows("front")}
          {faceWindows("right")}
          <polygon
            points={tile(0.07, 0.07, 0.93, 0.93, h + 0.7)}
            fill="none"
            stroke="#8ca180"
            strokeWidth=".7"
          />
          {[0.15, 0.38, 0.61].map((a) => (
            <polygon
              key={a}
              points={tile(a, 0.18, a + 0.16, 0.43, h + 1)}
              fill="#718c88"
              stroke="#d4dfcd"
              strokeWidth=".6"
            />
          ))}
        </>
      ) : (
        <>
          {[0.34, 0.68].map((a) => (
            <polyline
              key={a}
              points={[pt(a, 0.04, h + 1), pt(a, 0.96, h + 1)].join(" ")}
              fill="none"
              stroke="#859982"
            />
          ))}
          <polyline points={[pt(0.04, 0.49, h + 1), pt(0.96, 0.49, h + 1)].join(" ")} stroke="#8a9c84" />
        </>
      )}
      <text x={x + (u[0] + v[0]) / 2} y={y + (u[1] + v[1]) * 0.72 - h + 3} textAnchor="middle">
        {index + 1}
      </text>
    </g>
  );
}
export function SpatialExplorer({
  catalog,
  room,
  reading,
  liveOccupancy,
  onRoom,
  onHistory,
  onEnvironment,
}) {
  const [level, setLevel] = useState("Campus");
  const stages = ["Campus", "Building", "Floor", "Room"];
  const campus = catalog.filter((r) => r.campus === room.campus),
    building = campus.filter((r) => r.building === room.building),
    floor = building.filter((r) => r.floor === room.floor);
  const field = level === "Campus" ? "building" : level === "Building" ? "floor" : "id";
  const roomReading = liveOccupancy
    ? {
        ...reading,
        occupancy: liveOccupancy.occupancy,
        capacity: liveOccupancy.capacity,
      }
    : reading;
  const candidates = level === "Campus" ? campus : level === "Building" ? building : floor;
  const objects = [...new Map(candidates.map((r) => [r[field], r])).keys()].map((key) =>
    candidates.find((r) => r[field] === key),
  );
  const pick = (r) => {
    const target = r[field] === room[field] ? room : r;
    onRoom(target.id);
    setLevel(stages[Math.min(3, stages.indexOf(level) + 1)]);
  };
  const cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(objects.length)))),
    rows = Math.ceil(objects.length / cols);
  const viewW = Math.max(300, cols * 130 + 55),
    viewH = Math.max(160, rows * 95 + 53);
  return (
    <article className="panel spatial-panel">
      <div className="panel-heading">
        <div>
          <h3>Campus explorer</h3>
          <p>
            {room.illustrative
              ? "Illustrative demo hierarchy and geometry."
              : "Schematic geometry for the available location metadata."}
          </p>
        </div>
        <div className="segmented" aria-label="Spatial detail level">
          {stages.map((s) => (
            <button key={s} aria-pressed={s === level} onClick={() => setLevel(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="explorer-grid">
        <div className="map-stage">
          {level === "Room" ? (
            <DrawingCanvas
              label={"Illustrative seat layout in " + room.label}
              draw={(c) => drawRoom(c, roomReading)}
            />
          ) : (
            <svg
              viewBox={`0 0 ${viewW} ${viewH}`}
              role="group"
              aria-label={"Interactive " + level.toLowerCase() + " model"}
            >
              {objects.map((r, i) => {
                const col = i % cols,
                  gridRow = Math.floor(i / cols);
                const x = (viewW - (cols - 1) * 128) / 2 + col * 128 - 10;
                const y = 54 + gridRow * 88;
                return (
                  <Block
                    key={r[field]}
                    level={level}
                    index={i}
                    x={x}
                    y={y}
                    w={74}
                    d={54}
                    h={level === "Campus" ? 37 : level === "Building" ? 17 : 10}
                    label={"Select " + (field === "id" ? r.label : r[field])}
                    selected={room[field] === r[field]}
                    onPick={() => pick(r)}
                  />
                );
              })}
            </svg>
          )}
        </div>
        <aside className="map-inspector">
          <span className="kicker">
            {level === "Room"
              ? "Selected room"
              : level === "Campus"
                ? "Buildings"
                : level === "Building"
                  ? "Floors"
                  : "Rooms"}
          </span>
          {level === "Room" ? (
            <>
              <h4>{room.label}</h4>
              <p>
                {room.building} · {room.floor}
              </p>
              <p>
                {liveOccupancy
                  ? "Live occupancy updated " +
                    dayFmt.format(liveOccupancy.time) +
                    " · " +
                    clock(liveOccupancy.time) +
                    " determines the filled seats."
                  : originLabel(reading.origin) + " occupancy determines the filled seats."}
              </p>
            </>
          ) : (
            <div className="object-list">
              {objects.map((r, i) => (
                <button key={r[field]} onClick={() => pick(r)}>
                  <b>{i + 1}</b>
                  {field === "id" ? r.label : r[field]}
                  <span>›</span>
                </button>
              ))}
            </div>
          )}
          <div className="map-links">
            <button onClick={onHistory}>Occupancy history</button>
            <button onClick={onEnvironment}>Environmental history</button>
          </div>
        </aside>
      </div>
    </article>
  );
}
