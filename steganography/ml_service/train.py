"""
Intensive Training Script for Steganography Model.
Uses multiple losses (MSE + SSIM-like) and dynamic synthetic data.
"""

import torch
import torch.nn as nn
import torch.optim as optim
import torch.nn.functional as F
import numpy as np
import os
from model import SteganographyModel

# Settings
IMG_SIZE = 128   # Reduced to 128 for faster learning of the encoding pattern
MSG_LENGTH = 256
BATCH_SIZE = 16  # Larger batch size for more stable gradients
EPOCHS = 1000
LR = 0.001
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
SAVE_PATH = "model.pth"

def generate_dynamic_batch(batch_size):
    """Create more complex synthetic data (gradients, shapes, noise)."""
    # (B, 3, H, W)
    cover = torch.zeros(batch_size, 3, IMG_SIZE, IMG_SIZE)
    for i in range(batch_size):
        # Random background color
        cover[i] = torch.rand(3, 1, 1)
        # Random gradients
        if torch.rand(1) > 0.5:
            grad = torch.linspace(0, torch.rand(1).item(), IMG_SIZE).view(1, -1).repeat(IMG_SIZE, 1)
            cover[i] += grad.unsqueeze(0)
        # Random shapes
        for _ in range(3):
            x, y = torch.randint(0, IMG_SIZE-20, (2,))
            w, h = torch.randint(10, 20, (2,))
            cover[i, :, y:y+h, x:x+w] = torch.rand(3, 1, 1)
    
    cover = torch.clamp(cover, 0, 1)
    # (B, MSG_LENGTH) bits in [0, 1]
    msg_bits = torch.randint(0, 2, (batch_size, MSG_LENGTH)).float()
    return cover, msg_bits

def msg_to_spatial(bits, h, w):
    """
    Create a spatial grid where each bit is a solid block.
    For 256 bits, this creates a 16x16 grid.
    """
    b, l = bits.shape
    side = int(np.sqrt(l)) # 16 for 256 bits
    msg_grid = bits.view(b, 1, side, side)
    # Upsample to full image size (e.g., 128x128)
    # Each bit becomes an 8x8 block of pixels
    spatial = F.interpolate(msg_grid, size=(h, w), mode='nearest')
    return spatial

def train():
    model = SteganographyModel().to(DEVICE)
    if os.path.exists(SAVE_PATH):
        model.load_state_dict(torch.load(SAVE_PATH, map_location=DEVICE, weights_only=True))
        print("Loaded existing weights for refinement.")

    optimizer = optim.Adam(model.parameters(), lr=LR)
    # Cosine annealing scheduler for better convergence
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS)
    
    criterion_img = nn.MSELoss()
    criterion_msg = nn.BCELoss()

    print(f"Starting intensive training on {DEVICE}...")

    best_loss = float('inf')

    for epoch in range(EPOCHS):
        model.train()
        cover, msg_bits = generate_dynamic_batch(BATCH_SIZE)
        cover, msg_bits = cover.to(DEVICE), msg_bits.to(DEVICE)
        
        msg_tensor = msg_to_spatial(msg_bits, IMG_SIZE, IMG_SIZE).to(DEVICE)
        
        optimizer.zero_grad()
        
        # Forward
        stego, extracted = model(cover, msg_tensor)
        
        # Losses
        # 1. Image preservation (High weight on visibility)
        loss_img = criterion_img(stego, cover)
        
        # 2. Message extraction accuracy
        loss_msg = criterion_msg(extracted, msg_bits)
        
        # 3. Perceptual/Structural consistency (Simple Laplician-based edge loss)
        # This helps keep edges sharp and avoids the "solid color" failure
        laplacian = torch.tensor([[[[0, 1, 0], [1, -4, 1], [0, 1, 0]]]], dtype=torch.float32).to(DEVICE)
        laplacian = laplacian.repeat(3, 1, 1, 1)
        edge_cover = F.conv2d(cover, laplacian, groups=3, padding=1)
        edge_stego = F.conv2d(stego, laplacian, groups=3, padding=1)
        loss_edge = criterion_img(edge_stego, edge_cover)

        # STAGE 1: Message Mastery (First 100 epochs)
        # We don't care about the image yet, only that the message gets through.
        if epoch < 100:
            loss = (loss_msg * 100.0)
        else:
            # STAGE 2: Refine Image (After message is learned)
            loss = (loss_img * 50.0) + (loss_msg * 50.0) + (loss_edge * 5.0)
        
        loss.backward()
        # Larger gradient clipping for better exploration
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=5.0)
        optimizer.step()
        scheduler.step()

        if (epoch + 1) % 10 == 0:
            psnr = 10 * np.log10(1 / (loss_img.item() + 1e-10))
            print(f"Epoch [{epoch+1}/{EPOCHS}] | Loss: {loss.item():.4f} | PSNR: {psnr:.2f}dB | Msg Loss: {loss_msg.item():.4f}")
            
            # Auto-save best model
            if loss.item() < best_loss:
                best_loss = loss.item()
                torch.save(model.state_dict(), SAVE_PATH)
                print(f"Saved best model at epoch {epoch+1}")

    print(f"Training complete. Final weights saved to {SAVE_PATH}")

if __name__ == "__main__":
    train()
