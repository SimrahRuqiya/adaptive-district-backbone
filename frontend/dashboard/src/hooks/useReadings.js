import { useCallback, useEffect, useRef, useState } from "react";
import { fetchReadings } from "../api/readings.js";
import { csvRecords } from "../../shared/csv.js";
import { normalizeReadings } from "../../shared/readings.js";
import { sourceContext } from "../../shared/context.js";

export function useReadings() {
  const [result, setResult] = useState({ dataset: null, loading: true, error: "", kind: "api" });
  const active = useRef(null);
  const load = useCallback(async (file = null) => {
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    setResult((previous) => ({ ...previous, loading: true, error: "" }));
    try {
      const dataset = file
        ? { ...normalizeReadings(csvRecords(await file.text())), ...sourceContext(), source: file.name }
        : await fetchReadings(request.signal);
      if (!request.signal.aborted)
        setResult({
          dataset,
          loading: false,
          error: "",
          disconnected: false,
          kind: file ? "csv" : "api",
        });
    } catch (error) {
      if (!request.signal.aborted) {
        const prefix = file ? "CSV import failed. " : "Could not load the readings API. ";
        setResult((previous) => ({
          ...previous,
          loading: false,
          error: prefix + error.message,
          disconnected: file ? previous.disconnected : true,
        }));
      }
    }
  }, []);
  useEffect(() => {
    load();
    return () => active.current?.abort();
  }, [load]);
  useEffect(() => {
    if (result.kind !== "api" || result.dataset?.feedMode !== "live" || result.loading) return;
    const timer = setTimeout(() => load(), 15000);
    return () => clearTimeout(timer);
  }, [result, load]);
  return { ...result, load };
}
