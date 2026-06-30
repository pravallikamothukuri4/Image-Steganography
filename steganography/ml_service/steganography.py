"""
Deep Learning Steganography - encode and decode functions.
Handles image preprocessing, message conversion, and model inference.
"""

import numpy as np
import torch
from PIL import Image
from model import SteganographyModel

IMG_SIZE = 512   # High resolution for clarity
MSG_BITS = 256   # Max bits supported by model


def text_to_bits(text: str, num_bits: int = MSG_BITS) -> np.ndarray:
    """Convert string to fixed-length binary array (0/1 floats)."""
    bits = []
    for char in text:
        byte = format(ord(char), '08b')
        bits.extend([float(b) for b in byte])
    # Truncate or pad to num_bits
    bits = bits[:num_bits]
    bits += [0.0] * (num_bits - len(bits))
    return np.array(bits, dtype=np.float32)


def bits_to_text(bits: np.ndarray) -> str:
    """Convert binary array back to string."""
    bits_int = (bits > 0.5).astype(int)
    byte_values = []
    for i in range(0, len(bits_int) - 7, 8):
        byte = bits_int[i:i+8]
        val = int("".join(map(str, byte)), 2)
        byte_values.append(val)

    raw_bytes = bytes(byte_values)
    return raw_bytes.decode("utf-8", errors="ignore").rstrip("\x00")


def preprocess_image(img_arr: np.ndarray) -> torch.Tensor:
    """Resize and normalize image array to tensor (1, 3, H, W) in [0,1]."""
    pil = Image.fromarray(img_arr.astype(np.uint8)).convert("RGB")
    pil = pil.resize((IMG_SIZE, IMG_SIZE), Image.NEAREST) # Use NEAREST to avoid blurring LSB bits
    arr = np.array(pil, dtype=np.float32) / 255.0  # Normalize to [0,1]
    tensor = torch.from_numpy(arr).permute(2, 0, 1).unsqueeze(0)  # (1,3,H,W)
    return tensor


def postprocess_image(tensor: torch.Tensor, original_size) -> np.ndarray:
    """Convert model output tensor back to uint8 numpy array."""
    arr = tensor.squeeze(0).permute(1, 2, 0).detach().cpu().numpy()
    arr = np.clip(arr * 255.0, 0, 255).astype(np.uint8)
    pil = Image.fromarray(arr)
    pil = pil.resize(original_size, Image.NEAREST) # Use NEAREST to avoid blurring LSB bits
    return np.array(pil)


def msg_to_spatial_tensor(bits: np.ndarray, h: int, w: int) -> torch.Tensor:
    """
    Spread MSG_BITS across spatial dimensions using blocks.
    For 256 bits, each bit is an (H/16 x W/16) block.
    """
    side = int(np.sqrt(len(bits)))
    grid = bits.reshape(1, 1, side, side)
    grid_torch = torch.from_numpy(grid)
    # Scale up to full image size
    spatial = torch.nn.functional.interpolate(grid_torch, size=(h, w), mode='nearest')
    return spatial


def encode_image_dl(model: SteganographyModel, device, cover_arr: np.ndarray, message: str) -> np.ndarray:
    """
    Encode message into cover image using deep learning model.
    Returns stego image as uint8 numpy array (same size as input).
    """
    original_size = (cover_arr.shape[1], cover_arr.shape[0])  # (W, H)

    # Preprocess
    cover_tensor = preprocess_image(cover_arr).to(device)
    bits = text_to_bits(message, MSG_BITS)
    msg_tensor = msg_to_spatial_tensor(bits, IMG_SIZE, IMG_SIZE).to(device)

    # Inference
    with torch.no_grad():
        stego_tensor = model.encode(cover_tensor, msg_tensor)

    # Post-process back to original size
    stego_arr = postprocess_image(stego_tensor, original_size)
    return stego_arr


def decode_image_dl(model: SteganographyModel, device, stego_arr: np.ndarray) -> str:
    """
    Decode hidden message from stego image using deep learning model.
    Returns extracted message string.
    """
    stego_tensor = preprocess_image(stego_arr).to(device)

    with torch.no_grad():
        extracted_bits = model.decode(stego_tensor)

    bits_np = extracted_bits.squeeze(0).detach().cpu().numpy()
    return bits_to_text(bits_np)
