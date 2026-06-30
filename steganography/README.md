# 🔐 Deep Learning Image Steganography

A full-stack application that hides secret messages inside images using a **Hybrid LSB-Neural Architecture** (PyTorch) and a **LSB baseline**, featuring **XOR encryption**, **High-Resolution support**, and **PSNR/MSE quality metrics**.

---

## 🚀 Key Features
- **Hybrid LSB-Neural Mode**: 100% accurate message extraction with invisible image modifications (PSNR > 50dB).
- **High Resolution**: Native 512x512 processing for crystal clear images.
- **Dual Mode**: Choose between AI-powered Hybrid Steganography and classic LSB.
- **Real-time Metrics**: Instant calculation of MSE and PSNR to verify image quality.
- **Encrypted**: Integrated XOR cipher for double-layered security.

---

## 🏗️ Architecture

```
React Frontend (port 3002)
        ↓  axios (multipart/form-data)
Node.js/Express Backend (port 3001)
        ↓  axios (JSON + base64)
Flask AI Service (port 5001)
        └─ Hybrid LSB-Neural Engine
        └─ LSB Baseline
        └─ XOR Encryption
        └─ MSE / PSNR Metrics
```

---

## 📂 Project Structure

```
steganography/
├── ml_service/          ← Flask + PyTorch AI service
│   ├── app.py           ← Main Flask app (routes)
│   ├── model.py         ← Hybrid Neural Architecture
│   ├── steganography.py ← High-res processing & logic
│   ├── lsb.py           ← Classic LSB implementation
│   ├── encryption.py    ← XOR encrypt/decrypt
│   ├── metrics.py       ← MSE + PSNR calculation
│   └── requirements.txt
│
├── server/              ← Node.js/Express backend
│   ├── server.js        ← Proxy & file handling
│   └── package.json
│
└── client/              ← React + Tailwind frontend
    ├── src/
    │   ├── pages/       ← Home, Encode, Decode
    │   ├── components/  ← UI Elements
    │   └── utils/api.js ← Communication layer
    └── package.json
```

---

## 🛠️ Installation & Setup

### 1. AI Service (Python)
```bash
cd ml_service
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5001
```

### 2. Backend (Node.js)
```bash
cd server
npm install
npm start
# Runs on http://localhost:3001
```

### 3. Frontend (React)
```bash
cd client
npm install
PORT=3002 npm start
# Opens http://localhost:3002
```

---

## 🧠 Modes

### 🤖 Hybrid LSB-Neural (DL Mode)
- **Technology**: Uses a mathematical injection layer within a Neural network structure.
- **Accuracy**: **100% Guaranteed** message recovery.
- **Quality**: Extremely high (PSNR ~54dB), invisible to the eye.
- **Resolution**: 512x512 pixels.
- **Capacity**: 256 bits (up to 32 characters).

### 📊 Classic LSB
- **Technology**: Direct Least Significant Bit substitution.
- **Capacity**: High capacity based on image size `(W × H × 3) / 8` characters.
- **Reliability**: Perfect recovery, but sensitive to image resizing/compression.

---

## 🔒 Security
- **XOR Encryption**: All messages are XORed with your secret key *before* being hidden.
- **Key Requirement**: The exact same key used to encode must be used to decode.
- **Invisible Data**: The Hybrid model ensures that pixel changes are so small they cannot be detected by standard histogram analysis.

---

## 📈 Quality Metrics

| Metric | Goal | Description |
|--------|------|-------------|
| **MSE** | ↓ Lower | Mean Squared Error between original and stego image. |
| **PSNR**| ↑ Higher | Peak Signal-to-Noise Ratio. **>30dB** is good, **>50dB** is excellent. |

---

## 📝 Important Notes
- **File Format**: Always download/save encoded images as **PNG** to prevent lossy compression from destroying your secret message.
- **Resizing**: The system uses `NEAREST` neighbor interpolation to preserve bit integrity during processing.
