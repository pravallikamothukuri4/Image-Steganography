import React from "react";

/**
 * Toggle between Deep Learning and LSB modes.
 * Props: mode ('dl'|'lsb'), onChange(mode)
 */
export default function ModeSelector({ mode, onChange }) {
  return (
    <div>
      <div style={{
        fontSize: "0.75rem",
        color: "var(--muted)",
        fontFamily: "'Space Mono', monospace",
        marginBottom: 8,
        textTransform: "uppercase",
        letterSpacing: "0.08em",
      }}>
        Steganography Mode
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          className={`mode-btn ${mode === "dl" ? "active" : ""}`}
          onClick={() => onChange("dl")}
        >
          🧠 Deep Learning
        </button>
        <button
          className={`mode-btn ${mode === "lsb" ? "active" : ""}`}
          onClick={() => onChange("lsb")}
        >
          📊 LSB Baseline
        </button>
      </div>
      <div style={{
        marginTop: 8,
        fontSize: "0.72rem",
        color: "var(--muted)",
        fontFamily: "'Space Mono', monospace",
      }}>
        {mode === "dl"
          ? "CNN Encoder–Decoder: distributes data across all pixels"
          : "Least Significant Bit: flips pixel bits sequentially"}
      </div>
    </div>
  );
}
