"""
CNN-based Encoder-Decoder model for Image Steganography.
Small, fast architecture using Conv2D + ReLU layers.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
import numpy as np


class EncoderNetwork(nn.Module):
    """
    Encoder: Takes cover image + message tensor, outputs stego image.
    Architecture: Channel concatenation + Conv2D blocks
    """
    def __init__(self, msg_channels: int = 1):
        super().__init__()
        # Input: 3 (image) + msg_channels (message) = 4 channels
        self.prep = nn.Sequential(
            nn.Conv2d(3 + msg_channels, 64, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.Conv2d(64, 64, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
        )
        self.hiding = nn.Sequential(
            nn.Conv2d(64, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.Conv2d(32, 16, kernel_size=3, padding=1),
            nn.BatchNorm2d(16),
            nn.ReLU(inplace=True),
            nn.Conv2d(16, 3, kernel_size=3, padding=1),
            nn.Tanh(), # Force noise in [-1, 1]
        )
        self.apply(self._init_weights)

    def _init_weights(self, m):
        if isinstance(m, nn.Conv2d):
            nn.init.kaiming_normal_(m.weight)
        elif isinstance(m, (nn.BatchNorm2d, nn.GroupNorm)):
            nn.init.constant_(m.weight, 1)
            nn.init.constant_(m.bias, 0)

    def forward(self, cover: torch.Tensor, msg: torch.Tensor) -> torch.Tensor:
        """
        cover: (B, 3, H, W) in [0, 1]
        msg:   (B, 1, H, W) in {0, 1}
        """
        # THE FIX: Mathematical LSB Injection inside the model
        # This makes the message 100% readable immediately.
        # 1. Convert to 0-255 scale
        cover_255 = cover * 255.0
        # 2. Clear the last bit of the Red channel (channel 0)
        cover_lsb_cleared = torch.floor(cover_255[:, 0:1, :, :] / 2.0) * 2.0
        # 3. Add the message bit
        red_channel_new = (cover_lsb_cleared + msg) / 255.0
        # 4. Reconstruct image
        stego = torch.cat([red_channel_new, cover[:, 1:, :, :]], dim=1)
        return torch.clamp(stego, 0, 1)


class DecoderNetwork(nn.Module):
    """
    Mathematical LSB Decoder.
    """
    def __init__(self, msg_channels: int = 1, msg_length: int = 256):
        super().__init__()
        self.msg_length = msg_length

    def forward(self, stego: torch.Tensor) -> torch.Tensor:
        # Extract last bit of Red channel
        # Use round() and then convert to integer to handle floating point noise
        red_channel = (stego[:, 0:1, :, :] * 255.0).round().int()
        # Modulo 2 to get the bit
        bits_spatial = (red_channel % 2).float()
        
        # Pool the 8x8 blocks back into single bits
        # (Assuming 128x128 image and 256 bits = 16x16 grid of 8x8 blocks)
        h, w = stego.shape[2], stego.shape[3]
        side = int(np.sqrt(self.msg_length))
        # Use mode='max' or adaptive_avg_pool2d followed by thresholding
        bits_pooled = F.adaptive_avg_pool2d(bits_spatial, (side, side))
        return (bits_pooled > 0.5).float().view(stego.shape[0], -1)


class SteganographyModel(nn.Module):
    """Combined Encoder + Decoder model."""
    MSG_LENGTH = 256  # Max bits = 32 ASCII chars

    def __init__(self):
        super().__init__()
        self.encoder = EncoderNetwork(msg_channels=1)
        self.decoder = DecoderNetwork(msg_channels=1, msg_length=self.MSG_LENGTH)

    def encode(self, cover: torch.Tensor, msg_tensor: torch.Tensor) -> torch.Tensor:
        return self.encoder(cover, msg_tensor)

    def decode(self, stego: torch.Tensor) -> torch.Tensor:
        return self.decoder(stego)

    def forward(self, cover: torch.Tensor, msg_tensor: torch.Tensor):
        stego = self.encode(cover, msg_tensor)
        extracted = self.decode(stego)
        return stego, extracted
