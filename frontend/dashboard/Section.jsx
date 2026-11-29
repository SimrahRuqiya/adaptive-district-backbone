import { Chart } from "./Chart.jsx";
import { metrics, HOUR, originLabel } from "../model.js";
export function Environment({ records, index, metric, setMetric, hours, flags, onSeek, onStep }) {
  const m = metrics.find((item) => item.key === metric),
    r = records[index],
    history = records.slice(0, index + 1);
  const unusual = new Set(
    history
      .filter((_, i) => flags[i].some((f) => f.metric === metric && f.severity === "warning"))
      .map((p) => p.time),
  );
  return (
    <article className="panel">
      <div className="panel-heading">
        <div>
          <h3>Sensor history</h3>
          <p>{m.tip}</p>
        </div>
        <select
          className="control"
          aria-label="Environmental metric"
          value={metric}
          onChange={(e) => setMetric(e.target.value)}
        >
          {metrics.map((v) => (
            <option key={v.key} value={v.key}>
              {v.name}
            </option>
          ))}
        </select>
      </div>
      <div className="plot-legend">
        <span>
          <i className="solid" />
          {originLabel(r.origin)}
        </span>
        <span>
          <i className="flag-dot" />
          Unusual reading
        </span>
        <small>{m.unit}</small>
      </div>
      <Chart
        rows={history}
        field={metric}
        start={r.time - hours * HOUR}
        now={r.time}
        unit={m.unit}
        flags={unusual}
        onSeek={onSeek}
        onStep={onStep}
        label={m.name + " history"}
      />
    </article>
  );
}
export function Alerts({ flags, records, index, onInspect }) {
  const current = flags[index];
  return (
    <article className="panel alerts">
      <div className="panel-heading">
        <div>
          <h3>Alerts at this reading</h3>
          <p>Source alerts and unusual sensor values.</p>
        </div>
        <span className="count">{current.length}</span>
      </div>
      {current.length ? (
        <ul>
          {current.map((flag, i) => (
            <li key={i} className={flag.severity === "warning" ? "warning" : ""}>
              <strong>
                {flag.severity === "warning" ? "Warning" : "Notice"} · {flag.source || "API"}
              </strong>
              <p>{flag.message}</p>
              {metrics.some((m) => m.key === flag.metric) && (
                <button className="text-btn" onClick={() => onInspect(flag.metric)}>
                  Inspect trend
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="quiet-state">
          <span>✓</span>
          <strong>No alerts at this time</strong>
        </div>
      )}
      <p className="annotation">
        Spike checks compare each value with up to 12 earlier readings in the past hour. Missing values
        appear as notices.
      </p>
    </article>
  );
}
