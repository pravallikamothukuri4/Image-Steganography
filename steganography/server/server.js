/**
 * Deep Learning Steganography - Node.js Backend
 * Acts as a proxy between the React frontend and Flask AI service.
 */

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:5001";

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Multer: store uploaded files in memory as buffers
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and WebP images are allowed"), false);
    }
  },
});

// ── Helper ──────────────────────────────────────────────────────────────────
/**
 * Forward a request to the Flask AI service.
 * @param {string} endpoint - AI service endpoint path
 * @param {object} payload   - JSON payload to send
 */
async function forwardToAI(endpoint, payload) {
  const response = await axios.post(`${AI_SERVICE_URL}${endpoint}`, payload, {
    headers: { "Content-Type": "application/json" },
    timeout: 60000, // 60s timeout for ML inference
  });
  return response.data;
}

// ── Routes ──────────────────────────────────────────────────────────────────

/**
 * GET /api/health
 * Check backend + AI service status
 */
app.get("/api/health", async (req, res) => {
  try {
    const aiHealth = await axios.get(`${AI_SERVICE_URL}/health`, { timeout: 5000 });
    res.json({ backend: "ok", ai_service: aiHealth.data });
  } catch {
    res.json({ backend: "ok", ai_service: "unreachable" });
  }
});

/**
 * POST /api/encode
 * Upload cover image + message → receive stego image
 *
 * Form fields:
 *   - image (file):   Cover image file
 *   - message (text): Secret message to hide
 *   - key (text):     Encryption key (optional)
 *   - mode (text):    'dl' or 'lsb'
 */
app.post("/api/encode", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }
    const { message, key = "", mode = "dl" } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message is required" });
    }

    // Convert image buffer to base64
    const imageBase64 = req.file.buffer.toString("base64");

    // Forward to AI service
    const result = await forwardToAI("/encode", {
      image: imageBase64,
      message: message.trim(),
      key: key.trim(),
      mode,
    });

    res.json(result);
  } catch (err) {
    console.error("[/api/encode] Error:", err.message);
    const detail = err.response?.data?.error || err.message;
    res.status(500).json({ error: `Encoding failed: ${detail}` });
  }
});

/**
 * POST /api/decode
 * Upload stego image → receive hidden message
 *
 * Form fields:
 *   - image (file): Stego image file
 *   - key (text):   Decryption key (optional)
 *   - mode (text):  'dl' or 'lsb'
 */
app.post("/api/decode", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }
    const { key = "", mode = "dl" } = req.body;

    const imageBase64 = req.file.buffer.toString("base64");

    const result = await forwardToAI("/decode", {
      image: imageBase64,
      key: key.trim(),
      mode,
    });

    res.json(result);
  } catch (err) {
    console.error("[/api/decode] Error:", err.message);
    const detail = err.response?.data?.error || err.message;
    res.status(500).json({ error: `Decoding failed: ${detail}` });
  }
});

// ── Error handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("[Global Error]", err.message);
  res.status(500).json({ error: err.message });
});

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[Backend] Running on http://localhost:${PORT}`);
  console.log(`[Backend] AI Service: ${AI_SERVICE_URL}`);
});
