import { useState } from "react";
import { metrics, originLabel, forecast30, HOUR } from "../model.js";
import { clock, dayFmt, number, FORECAST_HORIZON_MS } from "../../shared/time.js";
import { Icon } from "./Icon.jsx";
import { Hint } from "./Section.jsx";

function Spark({ rows, field, label }) {
  const [hover, setHover] = useState(null);
  const vals = rows.map((r) => (field === "forecast" ? forecast30(r) : r[field])),
    valid = vals.filter((v) => v != null);
  if (!valid.length) return <div className="spark-empty">No recent values</div>;
  const lo = valid.reduce((a, b) => Math.min(a, b)),
    hi = valid.reduce((a, b) => Math.max(a, b)),
    last = rows.length - 1;
  const x = (i) => 4 + (192 * (rows[i].time - rows[0].time)) / (rows[last].time - rows[0].time || 1);
  const y = (v) => (hi === lo ? 16 : 27 - (22 * (v - lo)) / (hi - lo));
  let path = "",
    next = true;
  vals.forEach((v, i) => {
    if (v == null) {
      next = true;
      return;
    }
    path += (next ? "M" : "L") + x(i) + " " + y(v) + " ";
    next = false;
  });
  function point(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * 200;
    setHover(rows.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
  }
  const active = hover != null && hover < rows.length;
  return (
    <div className="micro">
      <svg
        viewBox="0 0 200 32"
        preserveAspectRatio="none"
        role="img"
        aria-label={label + " trend over the prior hour"}
        onPointerMove={point}
        onPointerLeave={() => setHover(null)}
      >
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          vectorEffect="non-scaling-stroke"
        />
        {vals[last] != null && <circle cx={x(last)} cy={y(vals[last])} r="2.4" fill="currentColor" />}
        {active && (
          <line x1={x(hover)} x2={x(hover)} y1="0" y2="32" stroke="currentColor" strokeDasharray="2 2" />
        )}
      </svg>
      {active && (
        <small className="micro-tip">
          {clock(rows[hover].time)} · {number(vals[hover])}
        </small>
      )}
    </div>
  );
}
export function Overview({ records, index, decision, flags, liveOccupancy }) {
  const r = records[index];
  let first = index;
  while (first > 0 && r.time - records[first - 1].time <= HOUR) first--;
  const samples = records.slice(first, index + 1);
  const expected = forecast30(r),
    delta = expected == null ? null : expected - r.occupancy;
  const sourceType = originLabel(r.origin),
    occupancy = liveOccupancy?.occupancy ?? r.occupancy,
    capacity = liveOccupancy?.capacity ?? r.capacity,
    occupancyPercent = (occupancy / capacity) * 100;
  return (
    <>
      <div className="headline-grid">
        <article className="headline-card occupied-card">
          <header>
            <Icon name="users" />
            <h3>Current occupancy</h3>
            {liveOccupancy && <span className="tag">Live</span>}
            <Hint
              text={
                liveOccupancy
                  ? "Latest live people count for this room. Historical charts and forecasts remain tied to the selected reading."
                  : "People present at the selected reading. Seat locations are illustrative."
              }
            />
          </header>
          <div className="large-number">
            {number(occupancy)} <small>/ {number(capacity)}</small>
          </div>
          <div
            className="occ-meter"
            role="meter"
            aria-label="Occupancy relative to capacity"
            aria-valuemin={0}
            aria-valuemax={capacity}
            aria-valuenow={Math.min(capacity, occupancy)}
            aria-valuetext={occupancy + " out of " + capacity}
          >
            <i style={{ width: Math.min(100, occupancyPercent) + "%" }} />
          </div>
          <div className="card-caption">
            {number(occupancyPercent)}% of capacity ·{" "}
            {liveOccupancy
              ? "Updated " + dayFmt.format(liveOccupancy.time) + " · " + clock(liveOccupancy.time)
              : sourceType}
          </div>
          <Spark rows={samples} field="occupancy" label="Occupancy" />
        </article>
        <article className="headline-card forecast-card">
          <header>
            <Icon name="trend" />
            <h3>Occupancy forecast</h3>
            <span className="tag">Predicted</span>
          </header>
          <div className="large-number">
            {number(expected)} <small>people at {clock(r.time + FORECAST_HORIZON_MS)}</small>
          </div>
          <div className="flow-line">
            Expected arrivals <strong>{r.arrivals == null ? "Unavailable" : number(r.arrivals)}</strong>
            <Hint text="Gross arrivals count people entering in the next 30 minutes. A change in occupancy also includes departures." />
          </div>
          <div className="card-caption">
            {delta == null
              ? "No 30-minute estimate"
              : (delta > 0 ? "+" : "") + number(delta) + " net change over 30 min"}
            {r.predicted_class ? " · Class: " + r.predicted_class : ""}
          </div>
          <Spark rows={samples} field="forecast" label="30-minute occupancy forecast" />
        </article>
        <article className="headline-card hvac-card">
          <header>
            <Icon name="wind" />
            <h3>HVAC decision</h3>
            <span className="tag">{decision?.source ?? "AI feed"}</span>
          </header>
          <div className="hvac-state">
            <i className={decision?.state === "ON" ? "fan-on" : ""} />
            {decision?.state ?? "Unavailable"}
          </div>
          <strong className="action">
            {decision?.action ?? "Awaiting a decision for this reading."}
          </strong>
          <div className="decision-reason">
            {decision?.reason ??
              "Connect timestamped HVAC recommendations to see the action and reasoning."}
          </div>
          {decision?.model && <small>{decision.model}</small>}
        </article>
      </div>
      <div className="sensor-grid">
        {metrics.map((m) => (
          <article className="metric-card" key={m.key}>
            <header>
              <Icon name={m.icon} />
              <h3>{m.name}</h3>
              <Hint text={m.tip} />
            </header>
            <div className="metric-number">
              {number(r[m.key])} <small>{m.unit}</small>
            </div>
            <div className="card-caption">
              {sourceType}
              {flags.some((f) => f.metric === m.key && f.severity === "warning") && (
                <b className="warn-text"> · Unusual reading</b>
              )}
            </div>
            <Spark rows={samples} field={m.key} label={m.name} />
          </article>
        ))}
      </div>
    </>
  );
}
