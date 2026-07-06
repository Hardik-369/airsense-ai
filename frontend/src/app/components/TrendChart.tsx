"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendData } from "../types";

interface Props {
  data: TrendData | null;
  loading: boolean;
}

export default function TrendChart({ data, loading }: Props) {
  if (loading) {
    return (
      <div className="card" style={{ padding: "22px 24px" }}>
        <div className="animate-pulse">
          <div style={{ height: 10, width: "25%", background: "rgba(255,255,255,0.04)", borderRadius: 4, marginBottom: 16 }} />
          <div style={{ height: 160, background: "rgba(255,255,255,0.02)", borderRadius: 8 }} />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const isAnomaly = data.trend_flag === "rising" || data.trend_flag === "escalation";
  const isImproving = data.trend_flag === "improving";
  const strokeColor = isAnomaly ? "#f87171" : isImproving ? "#34d399" : "#fbbf24";
  const gradientColor = isAnomaly ? "#f87171" : isImproving ? "#34d399" : "#fbbf24";
  const lastValue = data.series?.[data.series.length - 1]?.aqi || 0;

  const badge = isAnomaly
    ? { text: "Anomaly", color: "#f87171", bg: "rgba(248,113,113,0.08)", border: "rgba(248,113,113,0.15)" }
    : isImproving
    ? { text: "Improving", color: "#34d399", bg: "rgba(52,211,153,0.08)", border: "rgba(52,211,153,0.15)" }
    : { text: "Stable", color: "#fbbf24", bg: "rgba(251,191,36,0.08)", border: "rgba(251,191,36,0.15)" };

  return (
    <div className="card" style={{ padding: "22px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>
          {data.city} &middot; 7-Day Trend
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-mono)" }}>
            Latest: <span style={{ color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>{lastValue}</span>
          </span>
          <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", padding: "3px 8px", borderRadius: 4, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
            {badge.text}
          </span>
        </div>
      </div>

      {isAnomaly && data.trend_summary && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", marginBottom: 12, borderRadius: 6, background: "rgba(248,113,113,0.04)", border: "1px solid rgba(248,113,113,0.1)", fontSize: 11, color: "rgba(248,113,113,0.6)" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          {data.trend_summary}
        </div>
      )}

      <div style={{ height: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.series} margin={{ top: 5, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={gradientColor} stopOpacity={0.12} />
                <stop offset="100%" stopColor={gradientColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: "rgba(255,255,255,0.15)" }} tickLine={false} axisLine={false}
              tickFormatter={(v: string) => { const d = new Date(v); return `${d.getDate()}/${d.getMonth()+1}`; }} />
            <YAxis tick={{ fontSize: 9, fill: "rgba(255,255,255,0.15)" }} tickLine={false} axisLine={false} domain={[0, "auto"]} width={30} />
            <Tooltip contentStyle={{ background: "rgba(5,7,10,0.95)", backdropFilter: "blur(16px)", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)", fontSize: 11, color: "#f0f0f0", boxShadow: "0 8px 32px rgba(0,0,0,0.5)", padding: "8px 12px" }}
              labelFormatter={(v) => new Date(v as string).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })} />
            <Area type="monotone" dataKey="aqi" stroke={strokeColor} strokeWidth={2} fill="url(#tg)" dot={{ r: 2, fill: strokeColor, stroke: "#05070a", strokeWidth: 1.5 }} activeDot={{ r: 4, fill: strokeColor, stroke: "#05070a", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {data.projected_next_24h && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.2)" }}>Projected next 24h</span>
          <span style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)", color: "rgba(255,255,255,0.5)", fontVariantNumeric: "tabular-nums" }}>{data.projected_next_24h} AQI</span>
        </div>
      )}
    </div>
  );
}
