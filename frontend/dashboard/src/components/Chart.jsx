import { useLayoutEffect, useRef, useState } from "react";
import { clock, dayFmt, number } from "../../shared/time.js";
import { nearest } from "../model.js";

export function Chart({
  rows,
  field = "occupancy",
  start,
  now,
  forecast = [],
  capacity,
  unit,
  flags = new Set(),
  onSeek,
  onStep,
  label,
}) {
  const host = useRef(null),
    [width, setWidth] = useState(800),
    [hover, setHover] = useState(null);
  useLayoutEffect(() => {
    const el = host.current;
    const resize = () => setWidth(Math.max(230, el.clientWidth));
    resize();
    const ob = new ResizeObserver(resize);
    ob.observe(el);
    return () => ob.disconnect();
  }, []);
  const height = 208,
    left = 42,
    right = width - 16,
    top = 26,
    bottom = height - 29;
  const split = forecast.length ? Math.round(left + (right - left) * 0.76) : right;
  const end = forecast.length ? forecast.at(-1).time : now;
  const x = (t) =>
    t <= now
      ? left + ((t - start) / (now - start || 1)) * (split - left)
      : split + ((t - now) / (end - now || 1)) * (right - split);
  const data = rows.filter((r) => r.time >= start && r.time <= now);
  let lo = Infinity,
    hi = -Infinity;
  function measure(v) {
    if (v != null) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  }
  data.forEach((r) => measure(r[field]));
  forecast.forEach((p) => {
    measure(p.low);
    measure(p.mean);
    measure(p.high);
  });
  if (!Number.isFinite(lo)) {
    lo = 0;
    hi = 1;
  }
  if (field === "occupancy") {
    lo = 0;
    hi = Math.max(4, hi, capacity || 0);
    hi = Math.ceil(hi / 4) * 4;
  } else {
    const pad = Math.max((hi - lo) * 0.12, Math.abs(hi) * 0.002, 0.1);
    lo -= pad;
    hi += pad;
  }
  const y = (v) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
  function path(points, key) {
    let d = "",
      move = true;
    for (const p of points) {
      if (p[key] == null) {
        move = true;
        continue;
      }
      d += (move ? "M" : "L") + x(p.time) + " " + y(p[key]) + " ";
      move = false;
    }
    return d;
  }
  const current = rows.at(-1),
    anchor = { time: now, mean: current[field], low: current[field], high: current[field] };
  const projected = [anchor, ...forecast];
  const bands = [];
  for (let i = 1; i < projected.length; i++) {
    const a = projected[i - 1],
      b = projected[i];
    if (a.low != null && b.low != null) bands.push([a, b]);
  }
  function locate(e) {
    const rect = e.currentTarget.getBoundingClientRect(),
      px = Math.max(left, Math.min(right, e.clientX - rect.left));
    if (px > split && forecast.length) {
      const p = nearest(forecast, now + ((px - split) / (right - split)) * (end - now));
      return { p, px, value: p.mean, kind: "Forecast" };
    }
    const time = start + ((px - left) / (split - left)) * (now - start),
      p = nearest(data, time);
    return p ? { p, px, value: p[field], kind: "Recorded" } : null;
  }
  const active = hover?.now === now && hover?.field === field && hover?.start === start ? hover : null;
  const ticks = width < 500 ? 3 : 5;
  const timeLabel = (t) => (now - start > 86400000 ? dayFmt.format(t).slice(0, 6) : clock(t));
  return (
    <div className="plot" ref={host}>
      <svg
        role="img"
        aria-label={label + ". Click a historical point or use the left and right arrow keys."}
        tabIndex={0}
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        onPointerMove={(e) => {
          const hit = locate(e);
          setHover(hit ? { ...hit, now, field, start } : null);
        }}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          const hit = locate(e);
          if (hit?.kind === "Recorded") onSeek(hit.p.time);
        }}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            onStep(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {forecast.length > 0 && (
          <rect x={split} y={top} width={right - split} height={bottom - top} fill="#f1f5eb" />
        )}
        {[0, 1, 2, 3, 4].map((i) => {
          const v = lo + (i * (hi - lo)) / 4;
          return (
            <g key={i}>
              <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke="#e0e7df" />
              <text x={left - 7} y={y(v) + 4} textAnchor="end">
                {number(Number(v.toFixed(field === "occupancy" ? 0 : 1)))}
              </text>
            </g>
          );
        })}
        {Array.from({ length: ticks }, (_, i) => {
          const t = start + ((now - start) * i) / (ticks - 1);
          return (
            <text
              key={i}
              x={x(t)}
              y={height - 8}
              textAnchor={i === 0 ? "start" : i === ticks - 1 ? "end" : "middle"}
            >
              {timeLabel(t)}
            </text>
          );
        })}
        {forecast.length > 0 && (
          <text x={right} y={height - 8} textAnchor="end">
            +{forecast.at(-1).minutes} min
          </text>
        )}
        {bands.map(([a, b]) => (
          <polygon
            key={b.time}
            points={[
              [a.time, a.low],
              [b.time, b.low],
              [b.time, b.high],
              [a.time, a.high],
            ]
              .map(([t, v]) => x(t) + "," + y(v))
              .join(" ")}
            fill="#bad3a8"
            opacity=".78"
          />
        ))}
        <path
          d={path(data, field)}
          fill="none"
          stroke="#286447"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {data.length === 1 && data[0][field] != null && (
          <circle cx={x(data[0].time)} cy={y(data[0][field])} r="3" fill="#286447" />
        )}
        {forecast.length > 0 && (
          <>
            <path
              d={path(projected, "mean")}
              fill="none"
              stroke="#486b33"
              strokeWidth="2.6"
              strokeDasharray="2 5"
              strokeLinecap="round"
            />
            {forecast.map((p) => (
              <circle key={p.time} cx={x(p.time)} cy={y(p.mean)} r="3.2" fill="#486b33" />
            ))}
          </>
        )}
        {data
          .filter((p) => flags.has(p.time) && p[field] != null)
          .map((p) => (
            <circle key={p.time} cx={x(p.time)} cy={y(p[field])} r="3.5" fill="#ae6324">
              <title>
                Unusual reading · {number(p[field])} {unit}
              </title>
            </circle>
          ))}
        <line x1={split} x2={split} y1={top - 4} y2={bottom} stroke="#355245" strokeDasharray="3 3" />
        <g transform={`translate(${Math.min(split, right - 20)} 1)`}>
          <rect x="-20" y="0" width="40" height="18" rx="4" fill="#244f3b" />
          <text className="now-label" y="13" textAnchor="middle">
            NOW
          </text>
        </g>
        {active && (
          <g>
            <line x1={active.px} x2={active.px} y1={top} y2={bottom} stroke="#708477" />
            {active.value != null && (
              <circle cx={x(active.p.time)} cy={y(active.value)} r="4" fill="#254b37" stroke="white" />
            )}
          </g>
        )}
      </svg>
      {active && (
        <div className="hover-tip" style={{ left: Math.max(0, Math.min(width - 175, active.px + 8)) }}>
          {dayFmt.format(active.p.time)} · {clock(active.p.time)}
          <br />
          {active.kind} · {number(active.value)} {unit}
          {active.kind === "Forecast" && active.p.low != null && (
            <>
              <br />
              Range · {number(active.p.low)}–{number(active.p.high)}
            </>
          )}
        </div>
      )}
    </div>
  );
}
