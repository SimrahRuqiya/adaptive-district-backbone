import { useState } from "react";
import { useReadings } from "./hooks/useReadings.js";
import { Header } from "./components/Header.jsx";
import { RoomDashboard } from "./components/RoomDashboard.jsx";
export default function App() {
  const { dataset, loading, error, kind, load, disconnected } = useReadings(),
    [view, setView] = useState("overview");
  const hasData = Boolean(dataset?.count);
  return (
    <>
      <a className="skip" href="#main">
        Skip to dashboard
      </a>
      <Header
        view={view}
        onView={setView}
        onLoad={load}
        loading={loading}
        hasData={hasData}
        imported={kind === "csv"}
      />
      <main id="main" tabIndex={-1}>
        {loading && !hasData && (
          <p role="status" className="notice">
            Loading room readings…
          </p>
        )}
        {error && (
          <div className="notice error" role="alert">
            {error}
            {hasData ? " Showing the last loaded readings." : ""}
            <button onClick={() => load()}>Retry API</button>
          </div>
        )}
        {!loading && !error && !hasData && (
          <p className="notice">The data source returned no readings.</p>
        )}
        {hasData && (
          <RoomDashboard
            key={JSON.stringify([kind, dataset.source])}
            dataset={dataset}
            failed={disconnected}
            onRefresh={() => load()}
            view={view}
            onView={setView}
          />
        )}
      </main>
    </>
  );
}
