import React from "react";

/**
 * Display MSE + PSNR metrics.
 * Props: mse (number), psnr (number)
 */
export default function MetricsPanel({ mse, psnr }) {
  const psnrGood = psnr >= 30;
  const psnrColor = psnr >= 40 ? "var(--success)" : psnr >= 30 ? "var(--accent)" : "var(--error)";

  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      {/* MSE */}
      <div className="metric-chip" style={{ flex: 1, minWidth: 140 }}>
        <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: 4 }}>
          MSE (↓ better)
        </div>
        <div style={{
          fontSize: "1.3rem", fontWeight: 700,
          fontFamily: "'Space Mono', monospace",
          color: mse < 5 ? "var(--success)" : mse < 20 ? "var(--accent)" : "var(--error)",
        }}>
          {typeof mse === "number" ? mse.toFixed(4) : "—"}
        </div>
        <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginTop: 4 }}>
          Mean Squared Error
        </div>
      </div>

      {/* PSNR */}
      <div className="metric-chip" style={{ flex: 1, minWidth: 140 }}>
        <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: 4 }}>
          PSNR (↑ better)
        </div>
        <div style={{
          fontSize: "1.3rem", fontWeight: 700,
          fontFamily: "'Space Mono', monospace",
          color: psnrColor,
        }}>
          {psnr === Infinity || psnr > 999 ? "∞" : typeof psnr === "number" ? `${psnr.toFixed(2)} dB` : "—"}
        </div>
        <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginTop: 4 }}>
          {psnrGood ? "✓ Good quality (≥30dB)" : "⚠ Below threshold"}
        </div>
      </div>
    </div>
  );
}
