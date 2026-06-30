"""
Image Quality Metrics: MSE and PSNR for steganography evaluation.
"""

import numpy as np


def compute_mse(original: np.ndarray, stego: np.ndarray) -> float:
    """
    Mean Squared Error between original and stego image.
    Lower is better (less distortion).
    """
    orig = original.astype(np.float64)
    steg = stego.astype(np.float64)
    # Resize stego to match original if needed
    if orig.shape != steg.shape:
        from PIL import Image
        steg_pil = Image.fromarray(steg.astype(np.uint8))
        steg_pil = steg_pil.resize((orig.shape[1], orig.shape[0]), Image.LANCZOS)
        steg = np.array(steg_pil, dtype=np.float64)
    return float(np.mean((orig - steg) ** 2))


def compute_psnr(mse: float, max_val: float = 255.0) -> float:
    """
    Peak Signal-to-Noise Ratio (dB).
    Higher is better (>30dB is generally acceptable).
    Returns infinity if MSE is 0 (identical images).
    """
    if mse == 0:
        return float("inf")
    return float(10 * np.log10((max_val ** 2) / mse))
