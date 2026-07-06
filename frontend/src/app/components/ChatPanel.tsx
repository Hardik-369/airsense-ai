"use client";

import { useState, useRef, useEffect } from "react";
import { AskResponse } from "../types";
import { API_BASE } from "../lib/config";

const SUGGESTIONS = [
  "Is it safe for kids to play outside in Delhi today?",
  "Which city has the worst air quality right now?",
  "Should schools in {city} restrict outdoor activity?",
  "What's the main pollutant in {city} and its health impact?",
];

interface Props {
  activeCity: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  recommendation?: string;
  grounded_data?: any;
}

export default function ChatPanel({ activeCity }: Props) {
  const [q, setQ] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSourcesIdx, setShowSourcesIdx] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const ask = async (question: string) => {
    setMessages(prev => [...prev, { role: "user", content: question }]);
    setLoading(true);
    setQ("");

    try {
      const r = await fetch(`${API_BASE}/api/ask`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!r.ok) throw new Error(`Error ${r.status}`);
      const data: AskResponse = await r.json();
      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.answer,
        recommendation: data.recommendation,
        grounded_data: data.grounded_data,
      }]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `Error: ${e.message}. Make sure the backend is running.`,
      }]);
    } finally {
      setLoading(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim() && !loading) ask(q.trim());
  };

  const suggest = (s: string) => {
    const t = s.replace(/\{city\}/g, activeCity);
    ask(t);
  };

  return (
    <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column", height: 440 }}>
      {/* Header */}
      <div style={{ padding: "18px 22px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 2 }}>
          Ask AirSense AI
        </div>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.15)" }}>
          Natural-language queries about air quality
        </p>
      </div>

      {/* Suggestions */}
      <div style={{ padding: "10px 22px 4px", display: "flex", flexWrap: "wrap", gap: 5 }}>
        {SUGGESTIONS.map((s, i) => (
          <button key={i} onClick={() => suggest(s)}
            style={{
              fontSize: 9, padding: "5px 10px", borderRadius: 5, border: "1px solid rgba(255,255,255,0.05)",
              background: "rgba(255,255,255,0.02)", color: "rgba(255,255,255,0.25)", cursor: "pointer",
              transition: "all 0.15s", whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.color = "rgba(255,255,255,0.25)"; }}>
            {s.replace(/\{city\}/g, activeCity)}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={listRef} style={{ flex: 1, overflowY: "auto", padding: "12px 22px", scrollBehavior: "smooth" }}>
        {messages.length === 0 && !loading && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,255,255,0.08)", gap: 8 }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span style={{ fontSize: 11 }}>Ask a question to begin</span>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className="animate-slide-up" style={{ marginBottom: 14 }}>
            {m.role === "user" ? (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{ maxWidth: "80%", padding: "8px 14px", borderRadius: "10px 10px 4px 10px", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.1)" }}>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>{m.content}</p>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ maxWidth: "90%", padding: "10px 14px", borderRadius: "10px 10px 10px 4px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.05em", color: "#fbbf24", marginBottom: 6 }}>AirSense AI</div>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>{m.content}</p>
                  {m.recommendation && (
                    <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 6, background: "rgba(251,191,36,0.04)", border: "1px solid rgba(251,191,36,0.08)" }}>
                      <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(251,191,36,0.6)", marginBottom: 2 }}>Action</div>
                      <p style={{ fontSize: 11, color: "rgba(251,191,36,0.5)", lineHeight: 1.5 }}>{m.recommendation}</p>
                    </div>
                  )}
                  {m.grounded_data && (
                    <button onClick={() => setShowSourcesIdx(showSourcesIdx === i ? null : i)}
                      style={{ marginTop: 6, fontSize: 9, color: "rgba(255,255,255,0.15)", background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", alignItems: "center", gap: 4 }}>
                      <svg style={{ transform: showSourcesIdx === i ? "rotate(90deg)" : "none", transition: "transform 0.15s" }} width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                      {showSourcesIdx === i ? "Hide" : "View"} grounded data
                    </button>
                  )}
                  {showSourcesIdx === i && m.grounded_data && (
                    <div className="animate-slide-up" style={{ marginTop: 6, padding: "10px 12px", borderRadius: 6, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", maxHeight: 150, overflow: "auto" }}>
                      <pre style={{ fontSize: 9, color: "rgba(255,255,255,0.15)", whiteSpace: "pre-wrap", fontFamily: "var(--font-mono)", lineHeight: 1.5 }}>
                        {JSON.stringify(m.grounded_data, null, 1)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="animate-slide-up" style={{ maxWidth: "60%", padding: "10px 14px", borderRadius: "10px 10px 10px 4px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.05em", color: "#fbbf24", marginBottom: 6 }}>AirSense AI</div>
            <div style={{ display: "flex", gap: 4 }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.2)", animation: "pulse-dot 1s ease-in-out infinite" }} />
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.2)", animation: "pulse-dot 1s ease-in-out 0.2s infinite" }} />
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.2)", animation: "pulse-dot 1s ease-in-out 0.4s infinite" }} />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={submit} style={{ padding: "12px 22px 16px", borderTop: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: 8 }}>
        <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Ask about ${activeCity}...`}
          style={{ flex: 1, padding: "9px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.03)", color: "#f0f0f0", fontSize: 12, outline: "none" }}
          onFocus={(e) => e.currentTarget.style.borderColor = "rgba(251,191,36,0.3)"}
          onBlur={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"} />
        <button type="submit" disabled={loading || !q.trim()}
          style={{ padding: "9px 16px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#05070a", fontWeight: 600, fontSize: 11, cursor: loading || !q.trim() ? "not-allowed" : "pointer", opacity: loading || !q.trim() ? 0.3 : 1, transition: "opacity 0.15s", whiteSpace: "nowrap" }}>
          Send
        </button>
      </form>
    </div>
  );
}
