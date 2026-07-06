"use client";

import { useState, useEffect } from "react";
import { CurrentData, CATEGORY_META, CITIES } from "../types";
import { API_BASE } from "../lib/config";

interface Props {
  activeCity: string;
  onSelect: (c: string) => void;
}

const AQI_DOTS: Record<string, string> = {
  Good: "#34d399", Satisfactory: "#a3e635", Moderate: "#fbbf24",
  Poor: "#fb923c", "Very Poor": "#f87171", Severe: "#a78bfa",
};

export default function CitiesGrid({ activeCity, onSelect }: Props) {
  const [cities, setCities] = useState<CurrentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const results = await Promise.all(
          CITIES.map(async (c) => {
            const r = await fetch(`${API_BASE}/api/current?city=${encodeURIComponent(c.name)}`);
            return r.json() as Promise<CurrentData>;
          })
        );
        setCities(results);
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const sorted = [...cities].sort((a, b) => b.aqi - a.aqi);

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span>All Tracked Cities</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "rgba(255,255,255,0.15)" }}>{cities.length} cities</span>
      </div>
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="animate-pulse" style={{ height: 40, borderRadius: 8, background: "rgba(255,255,255,0.03)" }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 6 }}>
          {sorted.map((c) => {
            const dotColor = AQI_DOTS[c.category] || "#fff";
            const isActive = c.city === activeCity;
            return (
              <button key={c.city} onClick={() => onSelect(c.city)}
                style={{
                  padding: "10px 14px", borderRadius: 8, cursor: "pointer", border: `1px solid ${isActive ? "rgba(251,191,36,0.2)" : "rgba(255,255,255,0.04)"}`,
                  background: isActive ? "rgba(251,191,36,0.06)" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.15s",
                }}
                onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; } }}
                onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.background = "transparent"; } }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: dotColor }} />
                  <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? "#f0f0f0" : "rgba(255,255,255,0.4)" }}>{c.city}</span>
                </div>
                <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", fontWeight: 600, color: isActive ? "#f0f0f0" : "rgba(255,255,255,0.3)", fontVariantNumeric: "tabular-nums" }}>
                  {c.aqi}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
