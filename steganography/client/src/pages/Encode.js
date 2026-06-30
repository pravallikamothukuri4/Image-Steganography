import React, { useState } from "react";
import ImageDropZone from "../components/ImageDropZone";
import ModeSelector from "../components/ModeSelector";
import MetricsPanel from "../components/MetricsPanel";
import { encodeImage } from "../utils/api";

export default function Encode() {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [key, setKey] = useState("");
  const [mode, setMode] = useState("dl");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleFile = (file) => {
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
  };

  const handleEncode = async () => {
    if (!imageFile) return setError("Please upload a cover image.");
    if (!message.trim()) return setError("Please enter a message to hide.");

    // DL mode: 256 bits = 32 chars max
    if (mode === "dl" && message.length > 32) {
      return setError("Deep Learning mode supports up to 32 characters. Use LSB for longer messages.");
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await encodeImage(imageFile, message, key, mode);
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Encoding failed.");
    } finally {
      setLoading(false);
    }
  };

  const downloadStego = () => {
    if (!result?.stego_image) return;
    const a = document.createElement("a");
    a.href = `data:image/png;base64,${result.stego_image}`;
    a.download = "stego_image.png";
    a.click();
  };

  const charLimit = mode === "dl" ? 32 : 500;

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 28 }}>⬆</span>
          <h1 style={{ margin: 0, fontSize: "1.8rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Encode Message
          </h1>
          <span className={`badge ${mode === "dl" ? "badge-dl" : "badge-lsb"}`}>
            {mode === "dl" ? "🧠 DL" : "📊 LSB"}
          </span>
        </div>
        <p style={{ color: "var(--muted)", margin: 0, fontSize: "0.9rem" }}>
          Upload a cover image and hide your encrypted message inside it.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Left column — inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Image upload */}
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Cover Image
            </label>
            <ImageDropZone onFile={handleFile} preview={preview} />
            {imageFile && (
              <p style={{ margin: "8px 0 0", fontFamily: "'Space Mono', monospace", fontSize: "0.72rem", color: "var(--muted)" }}>
                {imageFile.name} · {(imageFile.size / 1024).toFixed(1)} KB
              </p>
            )}
          </div>

          {/* Mode selector */}
          <div className="card" style={{ padding: 20 }}>
            <ModeSelector mode={mode} onChange={(m) => { setMode(m); setResult(null); setError(""); }} />
          </div>
        </div>

        {/* Right column — message + key */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Message */}
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Secret Message
            </label>
            <textarea
              className="input"
              style={{ minHeight: 100, resize: "vertical" }}
              placeholder={`Enter message to hide (max ${charLimit} chars)…`}
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, charLimit))}
            />
            <div style={{ textAlign: "right", fontFamily: "'Space Mono', monospace", fontSize: "0.72rem", color: message.length >= charLimit ? "var(--error)" : "var(--muted)", marginTop: 6 }}>
              {message.length} / {charLimit}
            </div>
          </div>

          {/* Encryption key */}
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Encryption Key <span style={{ opacity: 0.5 }}>(optional)</span>
            </label>
            <input
              className="input"
              type="password"
              placeholder="XOR key — leave blank to skip encryption"
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
            <p style={{ margin: "8px 0 0", fontFamily: "'Space Mono', monospace", fontSize: "0.72rem", color: "var(--muted)" }}>
              Same key required for decoding. XOR cipher applied before embedding.
            </p>
          </div>

          {/* Encode button */}
          <button
            className="btn-primary"
            onClick={handleEncode}
            disabled={loading || !imageFile || !message}
            style={{ width: "100%", fontSize: "1rem", padding: "14px" }}
          >
            {loading ? "⏳ Encoding…" : "🔐 Encode & Hide"}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "40px 0" }}>
          <div className="spinner" />
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "0.85rem", color: "var(--muted)", margin: 0 }}>
            {mode === "dl" ? "Running CNN inference…" : "Applying LSB encoding…"}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="card animate-slide-in" style={{ padding: 16, marginTop: 24, borderColor: "var(--error)", background: "rgba(255,77,109,0.06)" }}>
          <span style={{ color: "var(--error)", fontFamily: "'Space Mono', monospace", fontSize: "0.85rem" }}>
            ⚠ {error}
          </span>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="card animate-fade-up" style={{ padding: 28, marginTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <span style={{ fontSize: 20 }}>✅</span>
            <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Encoding Successful</h2>
            <span className={`badge ${mode === "dl" ? "badge-dl" : "badge-lsb"}`}>
              {mode === "dl" ? "Deep Learning" : "LSB Baseline"}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
            {/* Original */}
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Original
              </div>
              <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
                <img src={preview} alt="Original" style={{ width: "100%", display: "block", maxHeight: 240, objectFit: "contain" }} />
              </div>
            </div>

            {/* Stego */}
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Stego Image
              </div>
              <div className="stego-img-wrapper" style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
                <img
                  src={`data:image/png;base64,${result.stego_image}`}
                  alt="Stego"
                  style={{ width: "100%", display: "block", maxHeight: 240, objectFit: "contain" }}
                />
              </div>
            </div>
          </div>

          {/* Metrics */}
          {result.metrics && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Image Quality Metrics
              </div>
              <MetricsPanel mse={result.metrics.mse} psnr={result.metrics.psnr} />
            </div>
          )}

          <button className="btn-primary" onClick={downloadStego}>
            ⬇ Download Stego Image
          </button>
        </div>
      )}
    </div>
  );
}
