"""
LSB (Least Significant Bit) Steganography - Baseline Method.
Hides message bits in the least significant bits of image pixels.
"""

import numpy as np


DELIMITER = "<<<END>>>"  # Message terminator


def text_to_bits(text: str) -> list:
    """Convert string to list of bits."""
    bits = []
    for char in (text + DELIMITER):
        byte = format(ord(char), '08b')
        bits.extend([int(b) for b in byte])
    return bits


def bits_to_text(bits: list) -> str:
    """Convert list of bits to string, stopping at delimiter."""
    chars = []
    for i in range(0, len(bits) - 7, 8):
        byte_bits = bits[i:i+8]
        val = int("".join(map(str, byte_bits)), 2)
        chars.append(chr(val))
        # Check if delimiter reached
        if "".join(chars[-len(DELIMITER):]) == DELIMITER:
            return "".join(chars[:-len(DELIMITER)])
    return "".join(chars)


def encode_lsb(img_arr: np.ndarray, message: str) -> np.ndarray:
    """
    Encode message into image using LSB substitution.
    Modifies the least significant bit of each channel value.
    """
    img_flat = img_arr.flatten().copy()
    bits = text_to_bits(message)

    if len(bits) > len(img_flat):
        raise ValueError(
            f"Message too long for image. Max bits: {len(img_flat)}, "
            f"Message bits: {len(bits)}"
        )

    # Embed each bit into LSB of pixel channel
    for i, bit in enumerate(bits):
        img_flat[i] = (img_flat[i] & 0xFE) | bit  # Clear LSB, set to bit

    return img_flat.reshape(img_arr.shape)


def decode_lsb(img_arr: np.ndarray) -> str:
    """
    Decode hidden message from LSB-encoded image.
    Reads LSB of each pixel channel until delimiter found.
    """
    img_flat = img_arr.flatten()
    bits = [int(pixel) & 1 for pixel in img_flat]  # Extract LSBs
    return bits_to_text(bits)
