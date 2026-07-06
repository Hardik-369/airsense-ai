"use client";

import { useState, useEffect, useCallback } from "react";
import CityStrip from "./components/CityStrip";
import AqiHero from "./components/AqiHero";
import TrendChart from "./components/TrendChart";
import ChatPanel from "./components/ChatPanel";
import ActionPlanPanel from "./components/ActionPlanPanel";
import CitiesGrid from "./components/CitiesGrid";
import { CurrentData, TrendData } from "./types";
import { API_BASE } from "./lib/config";

export default function Home() {
  const [city, setCity] = useState("Delhi");
  const [customCity, setCustomCity] = useState("");
  const [current, setCurrent] = useState<CurrentData | null>(null);
  const [trend, setTrend] = useState<TrendData | null>(null);
  const [loadingCurrent, setLoadingCurrent] = useState(false);
  const [loadingTrend, setLoadingTrend] = useState(false);
  const [error, setError] = useState("");

  const activeCity = customCity || city;

  const fetchCurrent = useCallback(async (c: string) => {
    setLoadingCurrent(true); setError("");
    try {
      const r = await fetch(`${API_BASE}/api/current?city=${encodeURIComponent(c)}`);
      if (!r.ok) throw new Error(`Error ${r.status}`);
      setCurrent(await r.json());
    } catch (e: any) { setError(e.message); setCurrent(null); }
    finally { setLoadingCurrent(false); }
  }, []);

  const fetchTrend = useCallback(async (c: string) => {
    setLoadingTrend(true);
    try {
      const r = await fetch(`${API_BASE}/api/trend?city=${encodeURIComponent(c)}&days=7`);
      if (!r.ok) throw new Error();
      setTrend(await r.json());
    } catch { setTrend(null); }
    finally { setLoadingTrend(false); }
  }, []);

  useEffect(() => { fetchCurrent(activeCity); fetchTrend(activeCity); }, [activeCity, fetchCurrent, fetchTrend]);

  const isAnomaly = trend?.trend_flag === "rising" || trend?.trend_flag === "escalation";

  const handleCustomCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (customCity.trim()) {
      setCity(customCity.trim());
    }
  };

  return (
    <div className="relative" style={{ zIndex: 1 }}>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50" style={{ background: "rgba(5,7,10,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <div className="mx-auto" style={{ maxWidth: 1440, padding: "12px 32px" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div style={{ width: 26, height: 26, borderRadius: 6, background: "linear-gradient(135deg, #fbbf24, #f59e0b)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em", color: "#f0f0f0" }}>AirSense<span style={{ color: "#fbbf24", fontWeight: 800 }}>AI</span></span>
            </div>
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase" }}>Live</span>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#2dd4bf", boxShadow: "0 0 8px rgba(45,212,191,0.4)", animation: "pulse-dot 2s ease-in-out infinite" }} />
            </div>
          </div>
        </div>
      </header>

      <main style={{ paddingTop: 58 }}>
        <div className="mx-auto" style={{ maxWidth: 1440, padding: "20px 32px 60px" }}>
          {/* City Selection + Custom City Input */}
          <div className="animate-slide-up" style={{ marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <CityStrip active={city} onSelect={(c) => { setCity(c); setCustomCity(""); }} />
            </div>
            <form onSubmit={handleCustomCity} style={{ display: "flex", gap: 6, flexShrink: 0 }}>
              <input
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="Any city..."
                style={{
                  width: 140, padding: "7px 12px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)",
                  background: "rgba(255,255,255,0.03)", color: "#f0f0f0", fontSize: 12, outline: "none",
                  fontFamily: "var(--font-mono)", letterSpacing: "0.02em",
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = "rgba(251,191,36,0.3)"}
                onBlur={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
              />
              <button type="submit"
                style={{ padding: "7px 12px", borderRadius: 6, border: "none", background: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#05070a", fontWeight: 600, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}>
                Go
              </button>
            </form>
          </div>

          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", marginBottom: 16, borderRadius: 8, background: "rgba(248,113,113,0.05)", border: "1px solid rgba(248,113,113,0.12)", fontSize: 12, color: "#fca5a5" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {/* Row 1: AQI Hero + Pollutant Sidebar */}
          <div className="animate-slide-up" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, marginBottom: 14 }}>
            <AqiHero data={current} loading={loadingCurrent} />
            <PollutantCard data={current} loading={loadingCurrent} />
          </div>

          {/* Row 2: Trend Chart (full width) */}
          <div className="animate-slide-up delay-100" style={{ marginBottom: 14 }}>
            <TrendChart data={trend} loading={loadingTrend} />
          </div>

          {/* Row 3: Chat + Action Plan */}
          <div className="animate-slide-up delay-200" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, marginBottom: 20 }}>
            <ChatPanel activeCity={activeCity} />
            <ActionPlanPanel
              activeCity={activeCity}
              showTrigger={isAnomaly}
              trendSummary={trend?.trend_summary || ""}
              currentAqi={current?.aqi || 0}
              currentCategory={current?.category || ""}
            />
          </div>

          {/* Row 4: All Cities */}
          <div className="animate-slide-up delay-300">
            <CitiesGrid activeCity={city} onSelect={(c) => { setCity(c); setCustomCity(""); }} />
          </div>
        </div>
      </main>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.04)", padding: "24px 32px", position: "relative", zIndex: 1 }}>
        <div className="mx-auto" style={{ maxWidth: 1440, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.15)" }}>Live CPCB data via WAQI &middot; Google Gemini</span>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.1)", fontStyle: "italic" }}>BigQuery &rarr; Vertex AI &rarr; Looker</span>
        </div>
      </footer>
    </div>
  );
}

function PollutantCard({ data, loading }: { data: CurrentData | null; loading: boolean }) {
  if (loading) {
    return (
      <div className="card" style={{ padding: "22px 24px" }}>
        <div className="animate-pulse space-y-4">
          <div style={{ height: 12, width: "50%", background: "rgba(255,255,255,0.04)", borderRadius: 4 }} />
          {[1,2,3,4].map(i => <div key={i} style={{ height: 32, background: "rgba(255,255,255,0.03)", borderRadius: 6 }} />)}
        </div>
      </div>
    );
  }

  if (!data?.pollutants || Object.keys(data.pollutants).length === 0) {
    return (
      <div className="card" style={{ padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.15)", fontSize: 12 }}>
        No pollutant data
      </div>
    );
  }

  const LABELS: Record<string, string> = { pm25: "PM₂.₅", pm10: "PM₁₀", no2: "NO₂", so2: "SO₂", co: "CO", o3: "O₃" };

  return (
    <div className="card" style={{ padding: "22px 24px" }}>
      <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 16 }}>
        Pollutant Levels
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {Object.entries(data.pollutants).filter(([k]) => ["pm25","pm10","no2","so2","co","o3"].includes(k)).map(([key, val]) => {
          const maxVal = key === "pm25" ? 250 : key === "pm10" ? 350 : key === "no2" ? 200 : key === "so2" ? 200 : key === "co" ? 50 : 180;
          const pct = Math.min((val / maxVal) * 100, 100);
          const barColor = pct < 30 ? "#2dd4bf" : pct < 60 ? "#fbbf24" : pct < 80 ? "#fb923c" : "#f87171";
          return (
            <div key={key}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-mono)" }}>{LABELS[key] || key}</span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", fontWeight: 600, fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" }}>{val}</span>
              </div>
              <div style={{ height: 4, background: "rgba(255,255,255,0.04)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 2, transition: "width 0.6s ease" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
