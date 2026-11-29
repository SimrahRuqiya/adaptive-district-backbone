import { useId, useState } from "react";
import { Icon } from "./Icon.jsx";
export function Section({ id, title, meta, children, open, onToggle, initial = true }) {
  const [expanded, set] = useState(initial),
    area = useId(),
    shown = open ?? expanded;
  return (
    <section id={id} className="dashboard-section">
      <h2 className="section-title">
        <button
          aria-expanded={shown}
          aria-controls={area}
          onClick={() => (onToggle ? onToggle(!shown) : set(!shown))}
        >
          <span>{title}</span>
          <span className="section-meta">{meta}</span>
          <span className={shown ? "fold open" : "fold"}>
            <Icon name="chevron" />
          </span>
        </button>
      </h2>
      <div id={area} hidden={!shown}>
        {children}
      </div>
    </section>
  );
}
export function Hint({ text }) {
  const [open, set] = useState(false),
    id = useId();
  return (
    <span className="hint">
      <button
        aria-label={text}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => set(!open)}
        onBlur={() => set(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        ?
      </button>
      <span id={id} role="tooltip" className={open ? "hint-text shown" : "hint-text"}>
        {text}
      </span>
    </span>
  );
}
