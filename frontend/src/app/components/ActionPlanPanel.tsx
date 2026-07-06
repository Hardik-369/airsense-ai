"use client";

import { useState } from "react";
import { ActionPlanResponse } from "../types";
import { API_BASE } from "../lib/config";

interface Props {
  activeCity: string;
  showTrigger: boolean;
  trendSummary: string;
  currentAqi: number;
  currentCategory: string;
}

export default function ActionPlanPanel({ activeCity, showTrigger, trendSummary, currentAqi, currentCategory }: Props) {
  const [plan, setPlan] = useState<ActionPlanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setLoading(true); setError("");
    try {
      const r = await fetch(`${API_BASE}/api/action-plan`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: activeCity, issue: trendSummary || `AQI is ${currentAqi} (${currentCategory})` }),
      });
      if (!r.ok) throw new Error(`Error ${r.status}`);
      setPlan(await r.json());
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 4 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)" }}>
            Action Plan
          </div>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 2 }}>Municipal & citizen response</p>
        </div>
        {showTrigger && (
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "4px 10px", borderRadius: 6, background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)" }}>
            Alert
          </span>
        )}
      </div>

      {showTrigger && trendSummary && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", marginTop: 14, marginBottom: 16, borderRadius: 8, background: "rgba(248,113,113,0.05)", border: "1px solid rgba(248,113,113,0.12)", fontSize: 11, color: "rgba(248,113,113,0.6)" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          {trendSummary}
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        <button onClick={generate} disabled={loading}
          style={{ width: "100%", padding: "12px 20px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#05070a", fontWeight: 600, fontSize: 12, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.4 : 1, transition: "opacity 0.2s" }}>
          {loading ? "Generating..." : "Generate Action Plan"}
        </button>
      </div>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", marginTop: 16, borderRadius: 8, background: "rgba(248,113,113,0.05)", border: "1px solid rgba(248,113,113,0.12)", fontSize: 12, color: "#fca5a5" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {error}
        </div>
      )}

      {plan && (
        <div className="animate-slide-up" style={{ marginTop: 24 }}>
          <div style={{ paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 14 }}>
              Official Action Plan
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {plan.official_action_plan.map((step, i) => (
                <div key={i} style={{ display: "flex", gap: 10 }}>
                  <span style={{ flexShrink: 0, width: 22, height: 22, borderRadius: 6, background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.15)", color: "#fbbf24", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)" }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", lineHeight: 1.5, paddingTop: 2 }}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 20, padding: 18, borderRadius: 8, background: "rgba(52,211,153,0.05)", border: "1px solid rgba(52,211,153,0.12)" }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#34d399", marginBottom: 6 }}>Citizen Advisory</div>
            <div style={{ fontSize: 12, color: "rgba(52,211,153,0.7)", lineHeight: 1.6 }}>{plan.citizen_advisory}</div>
          </div>
        </div>
      )}
    </div>
  );
}
