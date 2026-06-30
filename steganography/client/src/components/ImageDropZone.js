import React, { useRef, useState } from "react";

/**
 * Drag-and-drop + click image upload zone.
 * Props:
 *   onFile(file) - called when valid image selected
 *   preview      - current preview URL (or null)
 *   label        - placeholder text
 */
export default function ImageDropZone({ onFile, preview, label = "Drop image here or click to browse" }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      onFile(file);
    }
  };

  return (
    <div
      className={`drop-zone ${dragging ? "active" : ""}`}
      style={{
        minHeight: 180,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        gap: 12,
      }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {preview ? (
        <div className="stego-img-wrapper" style={{ width: "100%", maxHeight: 240 }}>
          <img
            src={preview}
            alt="Preview"
            style={{
              width: "100%", maxHeight: 240,
              objectFit: "contain", borderRadius: 8,
              display: "block",
            }}
          />
        </div>
      ) : (
        <>
          <div style={{ fontSize: 36 }}>🖼️</div>
          <p style={{
            color: "var(--muted)",
            fontFamily: "'Space Mono', monospace",
            fontSize: "0.8rem",
            textAlign: "center",
            margin: 0,
          }}>{label}</p>
          <span style={{
            fontSize: "0.75rem",
            color: "var(--muted)",
            opacity: 0.6,
            fontFamily: "'Space Mono', monospace",
          }}>JPG · PNG · WebP</span>
        </>
      )}
    </div>
  );
}
