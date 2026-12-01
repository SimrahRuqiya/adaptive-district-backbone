import { readTimestamp } from "../../shared/time.js";

const apiBase = (import.meta.env?.VITE_API_URL ?? "").replace(/\/+$/, "");

export function normalizeLiveOccupancy(data) {
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("The live occupancy endpoint must return a JSON object.");
  if (
    !(
      (typeof data.room === "string" && data.room.trim()) ||
      Number.isSafeInteger(data.room)
    )
  )
    throw new Error("The live occupancy response must include a room.");
  const timestamp = typeof data.timestamp === "string" && readTimestamp(data.timestamp);
  if (!timestamp?.zoned) throw new Error("The live occupancy timestamp must include a time zone.");
  if (!Number.isSafeInteger(data.occupancy) || data.occupancy < 0)
    throw new Error("The live occupancy response must include a nonnegative whole-number occupancy.");
  if (!Number.isSafeInteger(data.capacity) || data.capacity <= 0)
    throw new Error("The live occupancy response must include a positive whole-number capacity.");
  return {
    room: String(data.room).trim(),
    timestamp: data.timestamp,
    time: timestamp.time,
    occupancy: data.occupancy,
    capacity: data.capacity,
  };
}

export async function fetchLiveOccupancy(signal) {
  const response = await fetch(`${apiBase}/api/live-occupancy`, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      typeof body?.error === "string"
        ? body.error
        : `Live occupancy request failed (HTTP ${response.status}).`,
    );
  }
  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("The live occupancy endpoint returned invalid JSON.");
  }
  return normalizeLiveOccupancy(data);
}
