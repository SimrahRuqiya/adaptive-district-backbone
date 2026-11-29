import { Icon } from "./Icon.jsx";
export function Hierarchy({ catalog, room, onRoom }) {
  const levels = [
    ["campus", "Campus"],
    ["building", "Building"],
    ["floor", "Floor"],
    ["id", "Room"],
  ];
  return (
    <nav className="hierarchy" aria-label="Campus location">
      {levels.map(([key, label], i) => {
        const candidates = catalog.filter((r) =>
          levels.slice(0, i).every(([field]) => r[field] === room[field]),
        );
        const values = [
          ...new Map(candidates.map((r) => [r[key], key === "id" ? r.label : r[key]])).entries(),
        ];
        return (
          <div className="location" key={key}>
            <label>
              <span>{label}</span>
              <select
                value={room[key]}
                aria-label={"Select " + label.toLowerCase()}
                onChange={(e) => onRoom(candidates.find((r) => r[key] === e.target.value).id)}
              >
                {values.map(([v, name]) => (
                  <option key={v} value={v}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <Icon name="chevron" />
          </div>
        );
      })}
    </nav>
  );
}
