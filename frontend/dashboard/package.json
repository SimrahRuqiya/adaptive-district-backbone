import { useMemo } from "react";
import { HOUR, periods, windowTarget, forecastFor } from "../model.js";
import { clock, dayFmt } from "../../shared/time.js";
import { Chart } from "./Chart.jsx";
export function Trends({ records, index, hours, setHours, onSeek, onStep }) {
  const row = records[index],
    now = row.time,
    start = now - hours * HOUR,
    history = useMemo(() => records.slice(0, index + 1), [records, index]);
  const forecast = useMemo(() => forecastFor(records, index), [records, index]);
  const hasBand = forecast.points.some((p) => p.low != null);
  return (
    <article className="panel timeline-card">
      <div className="panel-heading">
        <div>
          <h3>Occupancy timeline</h3>
          <p>Select a recorded point to inspect the room at that time.</p>
        </div>
        <div className="segmented" aria-label="Time range">
          {periods.map((p) => (
            <button key={p.hours} aria-pressed={hours === p.hours} onClick={() => setHours(p.hours)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="plot-legend">
        <span>
          <i className="solid" />
          Observed
        </span>
        <span>
          <i className="dotted" />
          Central forecast
        </span>
        {hasBand && (
          <span>
            <i className="band" />
            Forecast range
          </span>
        )}
        <small>People</small>
      </div>
      <Chart
        rows={history}
        start={start}
        now={now}
        forecast={forecast.points}
        capacity={row.capacity}
        unit="people"
        onSeek={onSeek}
        onStep={onStep}
        label="Historical occupancy and future forecast"
      />
      <div className="window-nav">
        <button
          aria-label="Previous time window"
          disabled={!index}
          onClick={() => onSeek(windowTarget(records, index, -hours * HOUR))}
        >
          ‹ Previous window
        </button>
        <span>
          {dayFmt.format(now)} · {clock(now)}
        </span>
        <button
          aria-label="Next time window"
          disabled={index === records.length - 1}
          onClick={() => onSeek(windowTarget(records, index, hours * HOUR))}
        >
          Next window ›
        </button>
      </div>
      <p className="annotation">
        {forecast.points.length
          ? "NOW marks the selected reading. History and forecast use separate time scales."
          : "No forecast was issued for this reading."}
        {forecast.estimated
          ? " Shading estimates the range from " +
            forecast.matched +
            " previously verified forecast errors."
          : hasBand
            ? " Shading shows the model’s lower and upper estimates."
            : forecast.points.length
              ? " No range is available at this time."
              : ""}
      </p>
    </article>
  );
}
