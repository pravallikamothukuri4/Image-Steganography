"""
Deep Learning Based Image Steganography - Flask AI Service
Uses CNN Encoder-Decoder to hide/extract messages in images.
"""

import os
import io
import base64
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch

from model import SteganographyModel
from steganography import encode_image_dl, decode_image_dl
from lsb import encode_lsb, decode_lsb
from encryption import encrypt_message, decrypt_message
from metrics import compute_mse, compute_psnr

app = Flask(__name__)
CORS(app)

# Initialize DL model (singleton)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = SteganographyModel().to(device)
# Hybrid model uses mathematical logic, no weights needed for extraction
# if os.path.exists(WEIGHTS_PATH):
#     print(f"[AI Service] Loading pre-trained weights from {WEIGHTS_PATH}")
#     model.load_state_dict(torch.load(WEIGHTS_PATH, map_location=device, weights_only=True))
# else:
#     print(f"[AI Service] No pre-trained weights found. Using random initialization.")
print("[AI Service] Hybrid LSB-Neural model ready.")

model.eval()

UPLOAD_FOLDER = "outputs"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def image_to_base64(pil_img: Image.Image) -> str:
    """Convert PIL image to base64 string."""
    buffer = io.BytesIO()
    pil_img.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def base64_to_image(b64_str: str) -> Image.Image:
    """Convert base64 string to PIL image."""
    image_data = base64.b64decode(b64_str)
    return Image.open(io.BytesIO(image_data)).convert("RGB")


@app.route("/", methods=["GET"])
def index():
    return jsonify({"message": "Steganography AI Service is running", "endpoints": ["/health", "/encode", "/decode"]})

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "device": str(device)})


@app.route("/encode", methods=["POST"])
def encode():
    """
    Encode a secret message into an image.
    Supports 'dl' (deep learning) and 'lsb' (baseline) modes.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON body received"}), 400

        # Parse inputs
        image_b64 = data.get("image")         # base64 encoded image
        message = data.get("message", "")      # plaintext message
        key = data.get("key", "")              # encryption key
        mode = data.get("mode", "dl")          # 'dl' or 'lsb'

        if not image_b64 or not message:
            return jsonify({"error": "image and message are required"}), 400

        # Load cover image
        cover_img = base64_to_image(image_b64)
        cover_arr = np.array(cover_img)

        # Encrypt message before embedding
        encrypted_msg = encrypt_message(message, key) if key else message

        if mode == "lsb":
            # Baseline LSB steganography
            stego_arr = encode_lsb(cover_arr.copy(), encrypted_msg)
        else:
            # Deep Learning encoding
            stego_arr = encode_image_dl(model, device, cover_arr, encrypted_msg)

        stego_img = Image.fromarray(stego_arr.astype(np.uint8))

        # Compute image quality metrics
        mse = compute_mse(cover_arr, stego_arr)
        psnr = compute_psnr(mse)

        # Save output
        output_path = os.path.join(UPLOAD_FOLDER, "stego_output.png")
        stego_img.save(output_path)

        return jsonify({
            "status": "success",
            "stego_image": image_to_base64(stego_img),
            "mode": mode,
            "metrics": {
                "mse": round(float(mse), 4),
                "psnr": round(float(psnr), 2)
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/decode", methods=["POST"])
def decode():
    """
    Decode a hidden message from a stego image.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON body received"}), 400

        image_b64 = data.get("image")
        key = data.get("key", "")
        mode = data.get("mode", "dl")

        if not image_b64:
            return jsonify({"error": "image is required"}), 400

        stego_img = base64_to_image(image_b64)
        stego_arr = np.array(stego_img)

        if mode == "lsb":
            extracted_msg = decode_lsb(stego_arr)
        else:
            extracted_msg = decode_image_dl(model, device, stego_arr)

        # Decrypt if key provided
        if key and extracted_msg:
            try:
                decrypted_msg = decrypt_message(extracted_msg, key)
            except Exception:
                decrypted_msg = extracted_msg  # Return raw if decryption fails
        else:
            decrypted_msg = extracted_msg

        return jsonify({
            "status": "success",
            "message": decrypted_msg,
            "mode": mode
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print(f"[AI Service] Starting on port 5001 | Device: {device}")
    app.run(host="0.0.0.0", port=5001, debug=False)
