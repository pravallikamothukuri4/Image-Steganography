"""
XOR Encryption/Decryption for steganography messages.
Uses base64-safe ciphertext so encrypted content can be embedded and decoded
through the DL/LSB pipelines without dropping non-printable bytes.
"""

import base64


def xor_bytes(data: bytes, key: bytes) -> bytes:
    """XOR raw data bytes with repeating key bytes."""
    if not key:
        return data
    return bytes([data[i] ^ key[i % len(key)] for i in range(len(data))])


def encrypt_message(plaintext: str, key: str) -> str:
    """Encrypt plaintext using XOR cipher and return base64 ciphertext."""
    if not key:
        return plaintext
    plaintext_bytes = plaintext.encode("utf-8")
    key_bytes = key.encode("utf-8")
    cipher_bytes = xor_bytes(plaintext_bytes, key_bytes)
    return base64.b64encode(cipher_bytes).decode("ascii")


def decrypt_message(ciphertext: str, key: str) -> str:
    """Decrypt base64 ciphertext using XOR cipher and return plaintext."""
    if not key:
        return ciphertext
    cipher_bytes = base64.b64decode(ciphertext)
    key_bytes = key.encode("utf-8")
    plaintext_bytes = xor_bytes(cipher_bytes, key_bytes)
    return plaintext_bytes.decode("utf-8", errors="replace")
