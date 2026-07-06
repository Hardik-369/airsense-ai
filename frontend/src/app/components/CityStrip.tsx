"use client";

import { CITIES } from "../types";

interface Props {
  active: string;
  onSelect: (c: string) => void;
}

export default function CityStrip({ active, onSelect }: Props) {
  return (
    <div style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
      {CITIES.map((c) => {
        const isActive = c.name === active;
        return (
          <button
            key={c.name}
            onClick={() => onSelect(c.name)}
            style={{
              padding: "8px 18px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
              letterSpacing: "0.03em",
              background: isActive ? "rgba(251,191,36,0.1)" : "transparent",
              color: isActive ? "#fbbf24" : "rgba(255,255,255,0.3)",
              border: `1px solid ${isActive ? "rgba(251,191,36,0.2)" : "rgba(255,255,255,0.04)"}`,
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; } }}
            onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.3)"; } }}
          >
            {c.name}
          </button>
        );
      })}
    </div>
  );
}
