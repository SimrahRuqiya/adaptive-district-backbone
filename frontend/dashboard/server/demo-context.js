// Deliberately fictional geography and rooms, available only in explicit demo mode.
export function demoPayload(recorded) {
  const first = recorded[0]?.room;
  if (first == null) return { mode: "archive", demo: true, readings: [], locations: {} };
  const rooms = [
    {
      id: "demo-studio",
      label: "Design studio",
      building: "Engineering Hall",
      floor: "Level 02",
      capacity: 24,
      factor: 0.63,
    },
    {
      id: "demo-lab",
      label: "Systems lab",
      building: "Science Hall",
      floor: "Level 01",
      capacity: 18,
      factor: 0.4,
    },
    {
      id: "demo-seminar",
      label: "Seminar room",
      building: "Engineering Hall",
      floor: "Level 01",
      capacity: 20,
      factor: 0.5,
    },
  ];
  const locations = Object.fromEntries(
    recorded.map((r) => [
      r.room,
      {
        campus: "University Campus",
        building: "Engineering Hall",
        floor: "Level 01",
        label: "Room " + r.room,
        illustrative: true,
      },
    ]),
  );
  const readings = [...recorded];
  for (const room of rooms) {
    locations[room.id] = {
      campus: "University Campus",
      building: room.building,
      floor: room.floor,
      label: room.label,
      illustrative: true,
    };
    for (const r of recorded.filter((r) => r.room === first)) {
      const occupancy = Math.min(room.capacity, Math.round(r.occupancy * room.factor));
      const mean =
        r.predicted_people_30min === null
          ? null
          : Math.min(room.capacity, Math.round(r.predicted_people_30min * room.factor * 100) / 100);
      const arrivals =
        mean === null ? null : Math.max(0, Math.round(mean - occupancy + occupancy * 0.25));
      readings.push({
        ...r,
        room: room.id,
        capacity: room.capacity,
        occupancy,
        origin: "simulated",
        co2: r.co2 === null ? null : Math.round(400 + (r.co2 - 400) * room.factor),
        temperature: r.temperature === null ? null : Number((r.temperature + room.factor).toFixed(2)),
        predicted_people_30min: mean,
        predicted_occupancy_ratio: mean === null ? null : mean / room.capacity,
        predicted_class: null,
        expected_arrivals_30min: arrivals,
      });
    }
  }
  return { mode: "archive", demo: true, locations, readings };
}
