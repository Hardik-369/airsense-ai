"use client";

import { CurrentData } from "../types";

const CAT_COLORS: Record<string, string> = {
  Good: "#34d399", Satisfactory: "#a3e635", Moderate: "#fbbf24",
  Poor: "#fb923c", "Very Poor": "#f87171", Severe: "#a78bfa",
};

interface Props {
  data: CurrentData | null;
  loading: boolean;
}

export default function AqiHero({ data, loading }: Props) {
  if (loading) {
    return (
      <div className="card" style={{ padding: "24px 28px" }}>
        <div className="animate-pulse">
          <div style={{ height: 10, width: "30%", background: "rgba(255,255,255,0.04)", borderRadius: 4, marginBottom: 12 }} />
          <div style={{ height: 72, width: "35%", background: "rgba(255,255,255,0.04)", borderRadius: 6, marginBottom: 6 }} />
          <div style={{ height: 14, width: "45%", background: "rgba(255,255,255,0.04)", borderRadius: 4 }} />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card" style={{ padding: "36px 28px", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.1)", fontSize: 12 }}>
        Select a city
      </div>
    );
  }

  const color = CAT_COLORS[data.category] || "#fff";

  return (
    <div className="card" style={{ padding: "24px 28px", borderLeft: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontSize: 8, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 8 }}>
          {data.city} &middot; {data.station_name.replace(data.city, "").trim() || "Live"}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 2 }}>
          <span style={{ fontSize: 72, fontWeight: 800, lineHeight: 1, color: "#f0f0f0", fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums", letterSpacing: "-0.04em" }}>
            {data.aqi}
          </span>
          <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.2)", marginLeft: 4, letterSpacing: "0.05em" }}>AQI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, boxShadow: `0 0 10px ${color}40` }} />
          <span style={{ fontSize: 11, fontWeight: 500, color }}>{data.category}</span>
          {data.dominant_pollutant && data.dominant_pollutant !== "N/A" && (
            <>
              <span style={{ color: "rgba(255,255,255,0.1)", fontSize: 11 }}>&middot;</span>
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>
                Dominant: <span style={{ fontWeight: 600, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", fontFamily: "var(--font-mono)" }}>{data.dominant_pollutant}</span>
              </span>
            </>
          )}
        </div>
      </div>
      <div style={{ textAlign: "right", alignSelf: "flex-start" }}>
        <div style={{ fontSize: 8, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 4 }}>Updated</div>
        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-mono)" }}>
          {new Date(data.timestamp).toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}
        </div>
      </div>
    </div>
  );
}
