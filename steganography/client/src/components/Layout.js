import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const NAV_LINKS = [
  { to: "/",       label: "Home" },
  { to: "/encode", label: "Encode" },
  { to: "/decode", label: "Decode" },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{ position: "relative", zIndex: 1, minHeight: "100vh" }}>
      {/* Nav */}
      <nav style={{
        borderBottom: "1px solid var(--border)",
        background: "rgba(5,10,14,0.85)",
        backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto",
          padding: "0 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 64,
        }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32,
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16,
            }}>🔐</div>
            <span style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: "0.9rem", fontWeight: 700,
              color: "var(--text)",
              letterSpacing: "-0.02em",
            }}>
              STEG<span style={{ color: "var(--accent)" }}>AI</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div style={{ display: "flex", gap: 8 }} className="desktop-nav">
            {NAV_LINKS.map(({ to, label }) => (
              <Link key={to} to={to} style={{
                padding: "8px 16px",
                borderRadius: 6,
                textDecoration: "none",
                fontFamily: "'Space Mono', monospace",
                fontSize: "0.82rem",
                fontWeight: location.pathname === to ? 700 : 400,
                color: location.pathname === to ? "var(--accent)" : "var(--muted)",
                background: location.pathname === to ? "rgba(0,229,255,0.07)" : "transparent",
                border: `1px solid ${location.pathname === to ? "rgba(0,229,255,0.2)" : "transparent"}`,
                transition: "all 0.2s",
              }}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Page content */}
      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: "center",
        padding: "24px",
        borderTop: "1px solid var(--border)",
        fontFamily: "'Space Mono', monospace",
        fontSize: "0.75rem",
        color: "var(--muted)",
      }}>
        Deep Learning Image Steganography · CNN Encoder–Decoder + LSB Baseline
      </footer>
    </div>
  );
}
