import React, { useState } from "react";
import ImageDropZone from "../components/ImageDropZone";
import ModeSelector from "../components/ModeSelector";
import { decodeImage } from "../utils/api";

export default function Decode() {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [key, setKey] = useState("");
  const [mode, setMode] = useState("dl");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleFile = (file) => {
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
  };

  const handleDecode = async () => {
    if (!imageFile) return setError("Please upload a stego image.");
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await decodeImage(imageFile, key, mode);
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Decoding failed.");
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = () => {
    navigator.clipboard.writeText(result?.message || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 28 }}>⬇</span>
          <h1 style={{ margin: 0, fontSize: "1.8rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Decode Message
          </h1>
          <span className={`badge ${mode === "dl" ? "badge-dl" : "badge-lsb"}`}>
            {mode === "dl" ? "🧠 DL" : "📊 LSB"}
          </span>
        </div>
        <p style={{ color: "var(--muted)", margin: 0, fontSize: "0.9rem" }}>
          Upload a stego image to extract the hidden encrypted message.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Left — image upload */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Stego Image
            </label>
            <ImageDropZone
              onFile={handleFile}
              preview={preview}
              label="Drop stego image here or click to browse"
            />
            {imageFile && (
              <p style={{ margin: "8px 0 0", fontFamily: "'Space Mono', monospace", fontSize: "0.72rem", color: "var(--muted)" }}>
                {imageFile.name} · {(imageFile.size / 1024).toFixed(1)} KB
              </p>
            )}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <ModeSelector mode={mode} onChange={(m) => { setMode(m); setResult(null); setError(""); }} />
          </div>
        </div>

        {/* Right — key + decode */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: "0.78rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Decryption Key <span style={{ opacity: 0.5 }}>(if used during encoding)</span>
            </label>
            <input
              className="input"
              type="password"
              placeholder="Enter XOR key used during encoding…"
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
            <p style={{ margin: "8px 0 0", fontFamily: "'Space Mono', monospace", fontSize: "0.72rem", color: "var(--muted)" }}>
              Leave blank if no key was used. Wrong key will produce garbled output.
            </p>
          </div>

          {/* Info card */}
          <div className="card" style={{ padding: 20, background: "rgba(0,229,255,0.03)" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "0.78rem", color: "var(--muted)", lineHeight: 1.8 }}>
              <div style={{ color: "var(--accent)", fontWeight: 700, marginBottom: 8 }}>⚠ Important</div>
              <div>• Use the same <strong>mode</strong> as encoding</div>
              <div>• Use the same <strong>key</strong> as encoding</div>
              <div>• DL mode: works on any image size</div>
              <div>• LSB mode: exact pixel values must match</div>
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={handleDecode}
            disabled={loading || !imageFile}
            style={{ width: "100%", fontSize: "1rem", padding: "14px" }}
          >
            {loading ? "⏳ Decoding…" : "🔓 Extract Message"}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "40px 0" }}>
          <div className="spinner" />
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "0.85rem", color: "var(--muted)", margin: 0 }}>
            {mode === "dl" ? "Running CNN decoder…" : "Reading LSB bits…"}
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
            <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Message Extracted</h2>
            <span className={`badge ${mode === "dl" ? "badge-dl" : "badge-lsb"}`}>
              {mode === "dl" ? "Deep Learning" : "LSB Baseline"}
            </span>
          </div>

          {/* Extracted message display */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: "0.75rem", color: "var(--muted)", fontFamily: "'Space Mono', monospace", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Extracted Message
            </div>
            <div style={{
              background: "rgba(0,229,255,0.04)",
              border: "1px solid rgba(0,229,255,0.15)",
              borderRadius: 10,
              padding: 20,
              fontFamily: "'Space Mono', monospace",
              fontSize: "1rem",
              color: "var(--text)",
              wordBreak: "break-all",
              lineHeight: 1.6,
              minHeight: 60,
              position: "relative",
            }}>
              {result.message && result.message.trim() !== ""
                ? result.message
                : <span style={{ color: "var(--muted)", fontStyle: "italic" }}>
                    No readable message found. Wrong mode or key?
                  </span>
              }
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
            <div className="metric-chip">
              <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: 2 }}>Characters</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "var(--accent)" }}>
                {result.message?.length || 0}
              </div>
            </div>
            <div className="metric-chip">
              <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: 2 }}>Mode</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "var(--accent)" }}>
                {result.mode === "dl" ? "Deep Learning" : "LSB"}
              </div>
            </div>
            <div className="metric-chip">
              <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: 2 }}>Decryption</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, color: key ? "var(--success)" : "var(--muted)" }}>
                {key ? "XOR Applied" : "None"}
              </div>
            </div>
          </div>

          {result.message && result.message.trim() !== "" && (
            <button className="btn-ghost" onClick={copyMessage}>
              {copied ? "✓ Copied!" : "📋 Copy Message"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
