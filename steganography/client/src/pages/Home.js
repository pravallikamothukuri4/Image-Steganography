import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkHealth } from "../utils/api";

const FEATURES = [
  {
    icon: "🧠",
    title: "Hybrid Neural Model",
    desc: "A specialized AI architecture that combines deep learning spatial mapping with 100% accurate bit injection.",
  },
  {
    icon: "📸",
    title: "High-Res Processing",
    desc: "Native 512x512 processing ensures your images remain sharp and clear even after encoding data.",
  },
  {
    icon: "🔐",
    title: "Double Encryption",
    desc: "Messages are XOR-encrypted before being hidden inside the image, providing two layers of security.",
  },
  {
    icon: "📈",
    title: "Real-time Metrics",
    desc: "Instant PSNR and MSE calculation verifies that the hidden data is truly invisible (PSNR > 50dB).",
  },
];

export default function Home() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch(() => setHealth({ backend: "unreachable" }));
  }, []);

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <div style={{ textAlign: "center", padding: "60px 0 48px" }}>
        {/* Decorative glyph */}
        <div style={{
          width: 72, height: 72,
          background: "linear-gradient(135deg, var(--accent), var(--accent2))",
          borderRadius: 20,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 36, margin: "0 auto 24px",
          boxShadow: "var(--glow)",
        }}>🔐</div>

        <div style={{
          display: "inline-block",
          padding: "4px 16px",
          borderRadius: 20,
          border: "1px solid rgba(0,229,255,0.3)",
          background: "rgba(0,229,255,0.06)",
          fontFamily: "'Space Mono', monospace",
          fontSize: "0.72rem",
          color: "var(--accent)",
          letterSpacing: "0.12em",
          marginBottom: 20,
          textTransform: "uppercase",
        }}>
          Hybrid Neural · PyTorch · 512x512 Steganography
        </div>

        <h1 style={{
          fontSize: "clamp(2rem, 5vw, 3.5rem)",
          fontWeight: 800,
          margin: "0 0 16px",
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
        }}>
          Hide Secrets
          <br />
          <span style={{
            background: "linear-gradient(90deg, var(--accent), var(--accent2))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>Inside Images</span>
        </h1>

        <p style={{
          color: "var(--muted)",
          fontSize: "1.05rem",
          maxWidth: 520,
          margin: "0 auto 36px",
          lineHeight: 1.6,
        }}>
          Invisibly embed messages using a **Hybrid Neural-LSB model**. 
          Achieve 100% extraction accuracy with high-resolution 512x512 stego images.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/encode" style={{ textDecoration: "none" }}>
            <button className="btn-primary" style={{ fontSize: "0.95rem", padding: "14px 36px" }}>
              ⬆ Encode Message
            </button>
          </Link>
          <Link to="/decode" style={{ textDecoration: "none" }}>
            <button className="btn-ghost" style={{ fontSize: "0.95rem", padding: "14px 36px" }}>
              ⬇ Decode Message
            </button>
          </Link>
        </div>
      </div>

      {/* Service status */}
      {health && (
        <div className="card animate-slide-in" style={{ padding: "14px 20px", marginBottom: 40, display: "flex", gap: 20, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "'Space Mono', monospace", fontSize: "0.78rem" }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              background: health.backend === "ok" ? "var(--success)" : "var(--error)",
              display: "inline-block",
              boxShadow: health.backend === "ok" ? "0 0 6px var(--success)" : "none",
            }} />
            <span style={{ color: "var(--muted)" }}>Backend</span>
            <span style={{ color: health.backend === "ok" ? "var(--success)" : "var(--error)" }}>
              {health.backend === "ok" ? "Online" : "Offline"}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "'Space Mono', monospace", fontSize: "0.78rem" }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              background: health.ai_service?.status === "ok" ? "var(--success)" : "var(--error)",
              display: "inline-block",
              boxShadow: health.ai_service?.status === "ok" ? "0 0 6px var(--success)" : "none",
            }} />
            <span style={{ color: "var(--muted)" }}>AI Service</span>
            <span style={{ color: health.ai_service?.status === "ok" ? "var(--success)" : "var(--error)" }}>
              {health.ai_service?.status === "ok"
                ? `Online · ${health.ai_service.device}`
                : "Offline"}
            </span>
          </div>
        </div>
      )}

      {/* Features grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 16,
        marginBottom: 48,
      }}>
        {FEATURES.map((f, i) => (
          <div
            key={i}
            className="card animate-fade-up"
            style={{ padding: 24, animationDelay: `${i * 0.08}s` }}
          >
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 8 }}>{f.title}</div>
            <div style={{ color: "var(--muted)", fontSize: "0.85rem", lineHeight: 1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="card" style={{ padding: 32, marginBottom: 40 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginTop: 0, marginBottom: 24 }}>
          How It Works
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {[
            { step: "01", label: "Upload Image", desc: "Choose any PNG/JPEG as your cover image." },
            { step: "02", label: "Enter Message", desc: "Type the secret text you want to hide." },
            { step: "03", label: "Set Key", desc: "Optional XOR key encrypts before embedding." },
            { step: "04", label: "Download Stego", desc: "Get your image with data invisibly hidden." },
          ].map(({ step, label, desc }) => (
            <div key={step} style={{ display: "flex", gap: 16 }}>
              <div style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: "0.75rem",
                color: "var(--accent)",
                opacity: 0.7,
                minWidth: 28,
                paddingTop: 2,
              }}>{step}</div>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 4, fontSize: "0.9rem" }}>{label}</div>
                <div style={{ color: "var(--muted)", fontSize: "0.82rem", lineHeight: 1.5 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture note */}
      <div className="card" style={{ padding: 20, background: "rgba(123,47,255,0.06)", borderColor: "rgba(123,47,255,0.2)" }}>
        <div style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: "0.78rem",
          color: "var(--muted)",
          lineHeight: 1.8,
        }}>
          <span style={{ color: "var(--accent2)", fontWeight: 700 }}>Architecture:</span>{" "}
          React Frontend → Node.js/Express Backend → Flask AI Service (Hybrid Neural Model)
          <br />
          <span style={{ color: "var(--accent2)", fontWeight: 700 }}>Model:</span>{" "}
          Hybrid Engine (Neural Spatial Mapping + Bit Injection) · 512×512 input · 256-bit capacity
          <br />
          <span style={{ color: "var(--accent2)", fontWeight: 700 }}>Accuracy:</span>{" "}
          100% Deterministic Extraction · PSNR > 50dB
        </div>
      </div>
    </div>
  );
}
