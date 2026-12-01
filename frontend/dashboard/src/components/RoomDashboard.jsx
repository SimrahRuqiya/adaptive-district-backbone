import { useEffect, useMemo, useState } from "react";
import { roomCatalog } from "../../shared/context.js";
import { clock, dayFmt } from "../../shared/time.js";
import {
  asOf,
  hvacFor,
  scanSignals,
  liveStatus,
  originLabel,
  liveOccupancyForRoom,
} from "../model.js";
import { fetchLiveOccupancy } from "../api/liveOccupancy.js";
import { Hierarchy } from "./Hierarchy.jsx";
import { TimeControl } from "./TimeControl.jsx";
import { Overview } from "./Overview.jsx";
import { Trends } from "./Trends.jsx";
import { Environment, Alerts } from "./Environment.jsx";
import { SpatialExplorer } from "./SpatialExplorer.jsx";
import { DataLog } from "./DataLog.jsx";
import { Section } from "./Section.jsx";

export function RoomDashboard({ dataset, view, onView, onRefresh, failed }) {
  const catalog = useMemo(() => roomCatalog(dataset), [dataset]);
  const [liveOccupancy, setLiveOccupancy] = useState(null);
  const [liveOccupancyError, setLiveOccupancyError] = useState("");
  const [roomId, setRoom] = useState(null),
    [cursor, setCursor] = useState(null),
    [hours, setHours] = useState(6),
    [metric, setMetric] = useState("co2");
  const [playing, setPlaying] = useState(false);
  function seek(t) {
    setPlaying(false);
    setCursor(t);
  }
  const [envOpen, setEnvOpen] = useState(true),
    [timelineOpen, setTimelineOpen] = useState(true),
    [wall, setWall] = useState(Date.now);
  const room = catalog.find((r) => r.id === roomId) ?? catalog[0],
    records = dataset.rooms.get(room.id);
  const last = records.at(-1),
    time = cursor ?? last.time,
    index = asOf(records, time),
    reading = records[index];
  const signals = useMemo(() => scanSignals(records), [records]);
  useEffect(() => {
    if (!playing) return;
    if (index >= records.length - 1 || view !== "overview") {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setCursor(records[index + 1].time), 900);
    return () => clearTimeout(timer);
  }, [playing, index, records, view]);
  useEffect(() => {
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  useEffect(() => {
    setWall(Date.now());
    const tick = setInterval(() => setWall(Date.now()), 5000);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    const request = new AbortController();
    let timer;
    async function poll() {
      try {
        const latest = await fetchLiveOccupancy(request.signal);
        if (!request.signal.aborted) {
          setLiveOccupancy(latest);
          setLiveOccupancyError("");
        }
      } catch (error) {
        if (!request.signal.aborted) {
          setLiveOccupancyError(
            error instanceof Error ? error.message : "Unknown live occupancy error.",
          );
        }
      }
      if (!request.signal.aborted) timer = setTimeout(poll, 1000);
    }
    poll();
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, []);
  const status = liveStatus(dataset, reading, cursor, wall, failed),
    liveFeed = dataset.feedMode === "live" && !dataset.demo && last.origin !== "simulated";
  const roomLiveOccupancy = liveOccupancyForRoom(liveOccupancy, room),
    currentOccupancy = roomLiveOccupancy;
  const liveOccupancyNotice = liveOccupancyError
    ? `Live occupancy unavailable: ${liveOccupancyError}${
        currentOccupancy
          ? " Keeping the last received live count."
          : " Showing the selected reading instead."
      }`
    : liveOccupancy && !roomLiveOccupancy
      ? `No live occupancy is available for ${room.label}. Showing the selected reading instead.`
      : "";
  function selectRoom(id) {
    setPlaying(false);
    if (id === room.id) return;
    if (cursor === null && dataset.rooms.get(id).at(-1).time !== time) seek(time);
    setRoom(id);
  }
  function showSection(id) {
    if (id === "timeline") setTimelineOpen(true);
    else setEnvOpen(true);
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  const step = (direction) =>
    seek(records[Math.max(0, Math.min(records.length - 1, index + direction))].time);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="kicker">Adaptive District Backbone</span>
          <h1>{view === "log" ? "Data log" : "Room overview"}</h1>
        </div>
        <div className="source">
          <span className="source-mark" /> {dataset.source}
          {dataset.demo && <small>Demo session</small>}
        </div>
      </div>
      <Hierarchy catalog={catalog} room={room} onRoom={selectRoom} />
      <TimeControl
        status={status}
        time={time}
        records={records}
        index={index}
        following={cursor === null}
        liveFeed={liveFeed}
        zoned={dataset.zoned}
        onSeek={seek}
        onLatest={() => {
          seek(null);
          if (liveFeed) onRefresh();
        }}
        playing={playing}
        onPlay={() => {
          if (view !== "overview") onView("overview");
          if (!playing && (index < 0 || index === records.length - 1)) setCursor(records[0].time);
          setPlaying(!playing);
        }}
      />
      {liveOccupancyNotice && (
        <p className="notice error" role="alert">
          {liveOccupancyNotice}
        </p>
      )}
      {reading && reading.time !== time && (
        <p className="notice">
          Latest available room reading at this selection: {dayFmt.format(reading.time)} ·{" "}
          {clock(reading.time, true)}.
        </p>
      )}
      {!reading ? (
        <p className="notice">
          This room has no reading at or before the selected time. Choose the latest reading or another
          room.
        </p>
      ) : view === "log" ? (
        <DataLog
          records={records.slice(0, index + 1)}
          source={dataset.source}
          onSelect={(t) => {
            seek(t);
            onView("overview");
            window.scrollTo(0, 0);
          }}
        />
      ) : (
        <>
          <Section id="overview" title="Room snapshot" meta={room.label}>
            <Overview
              records={records}
              index={index}
              decision={hvacFor(reading, dataset.demo)}
              flags={signals[index]}
              liveOccupancy={currentOccupancy}
            />
          </Section>
          <Section
            id="timeline"
            title="Occupancy trends"
            meta="History & forecast"
            open={timelineOpen}
            onToggle={setTimelineOpen}
          >
            <Trends
              records={records}
              index={index}
              hours={hours}
              setHours={setHours}
              onSeek={seek}
              onStep={step}
            />
          </Section>
          <Section
            id="environment"
            title="Environmental detail"
            meta={signals[index].length + (signals[index].length === 1 ? " alert" : " alerts")}
            open={envOpen}
            onToggle={setEnvOpen}
          >
            <div className="detail-grid">
              <Environment
                records={records}
                index={index}
                metric={metric}
                setMetric={setMetric}
                hours={hours}
                flags={signals}
                onSeek={seek}
                onStep={step}
              />
              <Alerts flags={signals} index={index} onInspect={setMetric} />
            </div>
          </Section>
          <Section id="spatial" title="Spatial twin" meta="Campus to room">
            <div onPointerDown={() => setPlaying(false)} onKeyDown={() => setPlaying(false)}>
              <SpatialExplorer
                catalog={catalog}
                room={room}
                reading={reading}
                liveOccupancy={currentOccupancy}
                onRoom={selectRoom}
                onHistory={() => showSection("timeline")}
                onEnvironment={() => showSection("environment")}
              />
            </div>
          </Section>
          <Section id="provenance" title="Data provenance" meta="Sources & methods" initial={false}>
            <dl className="provenance panel">
              <dt>Source</dt>
              <dd>
                {dataset.source} · {originLabel(reading.origin)}.{" "}
                {reading.origin === "recorded"
                  ? "The recording does not declare whether these fields were raw, processed or simulated."
                  : ""}
              </dd>
              <dt>Processed</dt>
              <dd>
                Occupancy percentage, net occupancy change, spike flags and historical error ranges are
                calculated from the selected room’s readings.
              </dd>
              <dt>Predicted</dt>
              <dd>
                The central forecast comes from the model. Supplied bounds take priority. At the 30-minute
                horizon, an estimated range can use prior matched errors. Gross arrivals appear only when
                supplied.
              </dd>
              <dt>Simulated</dt>
              <dd>
                {dataset.demo
                  ? "Engineering Hall and Science Hall are illustrative locations. Supplementary rooms and demo HVAC rules are simulated."
                  : "Simulated room readings and HVAC decisions are identified by source metadata."}{" "}
                Seat positions and geometry are illustrative.
              </dd>
            </dl>
          </Section>
        </>
      )}
      <footer>
        <span>District Twin · Campus operations</span>
        <span>
          {dataset.count} readings across {catalog.length} {catalog.length === 1 ? "room" : "rooms"}
        </span>
      </footer>
    </>
  );
}
