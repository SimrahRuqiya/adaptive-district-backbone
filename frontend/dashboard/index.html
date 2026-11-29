import { clock, dayFmt } from "../../shared/time.js";
import { Icon } from "./Icon.jsx";
export function TimeControl({
  status,
  time,
  records,
  index,
  following,
  onSeek,
  onLatest,
  liveFeed,
  zoned,
  playing,
  onPlay,
}) {
  return (
    <aside className="time-dock" aria-label="Dashboard time control">
      <div className={"mode " + status.toLowerCase()}>
        <i />
        {status}
      </div>
      <div className="dock-date">
        <strong>{dayFmt.format(time)}</strong>
        <span>·</span>
        <b>{clock(time, true)}</b>
        <small>{zoned ? "UTC" : "source clock"}</small>
      </div>
      <div className="dock-actions">
        <button
          className="icon-btn"
          title={playing ? "Pause playback" : "Play recording"}
          aria-label={playing ? "Pause playback" : "Play recording"}
          disabled={records.length < 2}
          onClick={onPlay}
        >
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <button
          className="icon-btn"
          title="Previous reading"
          aria-label="Previous reading"
          disabled={index <= 0}
          onClick={() => onSeek(records[index - 1].time)}
        >
          <Icon name="previous" />
        </button>
        <button
          className="icon-btn"
          title="Next reading"
          aria-label="Next reading"
          disabled={index >= records.length - 1}
          onClick={() => onSeek(records[index + 1].time)}
        >
          <Icon name="next" />
        </button>
        <button className="latest-btn" disabled={following && status !== "STALE"} onClick={onLatest}>
          <Icon name="refresh" />
          {liveFeed ? "Return to live" : "Latest recording"}
        </button>
      </div>
    </aside>
  );
}
