import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio

# Video parameters - 30 SEC BRAG REEL
WIDTH, HEIGHT = 1080, 1920
FPS = 30
DURATION_SEC = 30
TOTAL_FRAMES = FPS * DURATION_SEC  # 900 frames

OUTPUT_PATH = r"c:\Users\jadha\OneDrive\Desktop\OrderWise\brag-output\OrderWise_30s_BragReel.mp4"

# Color Palette - Bold & Brag
BG_COLOR = (8, 9, 13)            # #08090D
SURFACE_COLOR = (22, 22, 22)     # #161616
SURFACE_2_COLOR = (28, 28, 28)   # #1C1C1C
BORDER_COLOR = (42, 42, 42)      # #2A2A2A
PRIMARY_RED = (225, 29, 50)      # #E11D32
DARK_RED = (198, 40, 40)         # #C62828
GREEN_FULFILLED = (74, 222, 128) # #4ADE80
RED_DEFERRED = (255, 122, 122)   # #FF7A7A
YELLOW_NUM = (248, 180, 61)      # accent for big numbers

# Fonts
try:
    font_hero = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 80)
    font_title = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 56)
    font_sub = ImageFont.truetype("C:\\Windows\\Fonts\\segoeui.ttf", 36)
    font_card_head = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 40)
    font_body = ImageFont.truetype("C:\\Windows\\Fonts\\segoeui.ttf", 30)
    font_mono = ImageFont.truetype("C:\\Windows\\Fonts\\consolab.ttf", 32)
    font_brand = ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 42)
except Exception:
    font_hero = ImageFont.load_default()
    font_title = ImageFont.load_default()
    font_sub = ImageFont.load_default()
    font_card_head = ImageFont.load_default()
    font_body = ImageFont.load_default()
    font_mono = ImageFont.load_default()
    font_brand = ImageFont.load_default()

def draw_header(draw, frame_idx):
    """Top brand bar with animated glow"""
    top_y = 80
    # Animated glow pulse
    pulse = 0.85 + 0.15 * math.sin(frame_idx * 0.1)
    r = int(225 * pulse)
    g = int(29 * pulse)
    b = int(50 * pulse)

    # Red logo badge with glow
    draw.rounded_rectangle([40, top_y, 40 + 56, top_y + 56], radius=14, fill=(r, g, b))
    draw.text((44, top_y + 8), "O", fill=(255, 255, 255), font=font_brand)

    # Brand name - OrderWise
    draw.text((110, top_y + 12), "Order", fill=(242, 242, 242), font=font_brand)
    draw.text((210, top_y + 12), "Wise", fill=(r, g, b), font=font_brand)

def draw_footer(draw, frame_idx):
    """Bottom info bar"""
    bot_y = 1750
    draw.text((70, bot_y), "@OrderWiseAI", fill=(161, 161, 170), font=font_body)
    draw.text((650, bot_y), "30s Brag Reel", fill=(161, 161, 170), font=font_mono)

def draw_pulse_bg(draw):
    """Subtle animated pulse circles"""
    # Left side pulse
    cx, cy = 200, 1200
    radius = 140 + 30 * math.sin(cx * 0.01)
    alpha = (150 + 100 * math.sin(0.08)) / 255
    fill = (int(225 * alpha), int(40 * alpha), int(40 * alpha))
    draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=fill)

def draw_number_card(draw, x, y, value, unit, color):
    """Big bold number card"""
    # Background pill
    draw.rounded_rectangle([x, y, x + 300, y + 140], radius=70, fill=DARK_RED)
    # Value large
    val_text = f"{value:,}"
    draw.text((x + 150, y + 30), val_text, fill=(255, 255, 255), font=font_hero)
    # Unit small
    draw.text((x + 150, y + 100), unit, fill=(242, 242, 242), font=font_sub)

def render_frame(frame_idx):
    img = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
    draw = ImageDraw.Draw(img)

    # Animated pulse bg
    draw_pulse_bg(draw)

    # Header & Footer
    draw_header(draw, frame_idx)
    draw_footer(draw, frame_idx)

    time_sec = frame_idx / 30.0

    # =========================================================
    # SCENE 1: THE HOOK (0.0s – 4.0s) - "40 vs 75"
    # =========================================================
    if time_sec < 4.0:
        # Big impact numbers
        draw.text((70, 320), "40 Units in Stock.", fill=(248, 180, 61), font=font_hero)
        draw.text((70, 420), "75 Units Ordered", fill=PRIMARY_RED, font=font_hero)
        draw.text((70, 520), "Someone loses. We decide who.", fill=(161, 161, 170), font=font_title)

        # Big cards showing the conflict
        # Stock card
        draw.rounded_rectangle([70, 620, 320, 720], radius=20, fill=(50, 15, 20), outline=PRIMARY_RED, width=2)
        draw.text((120, 640), "ON HAND", fill=(161, 161, 170), font=font_mono)
        draw.text((120, 670), "40", fill=YELLOW_NUM, font=font_hero)

        # Demand card
        draw.rounded_rectangle([760, 620, 1010, 720], radius=20, fill=(30, 10, 20), outline=PRIMARY_RED, width=2)
        draw.text((810, 640), "ORDERED", fill=(161, 161, 170), font=font_mono)
        draw.text((810, 670), "75", fill=PRIMARY_RED, font=font_hero)

        # 3 competing orders on right
        orders = [
            ("Charlie", "30", "HIGH", PRIMARY_RED),
            ("Alice", "25", "HIGH", PRIMARY_RED),
            ("Bob", "20", "MED", (180, 180, 180)),
        ]
        for idx, (name, qty, prio, col) in enumerate(orders):
            y = 800 + idx * 120
            draw.rounded_rectangle([70, y, 970, y + 90], radius=16, fill=SURFACE_2_COLOR, outline=BORDER_COLOR, width=1)
            draw.text((100, y + 20), f"{name} (Petrochemical)", fill=(242, 242, 242), font=font_body)
            draw.text((350, y + 25), f"Requested: {qty}", fill=YELLOW_NUM, font=font_mono)
            draw.text((550, y + 25), f"Priority: {prio}", fill=col, font=font_mono)

    # =========================================================
    # SCENE 2: THE FLEX (4.0s – 9.0s) - "Rules Decide"
    # =========================================================
    elif time_sec < 9.0:
        # Rule hierarchy
        draw.text((70, 320), "Deterministic Allocation", fill=(242, 242, 242), font=font_hero)
        draw.text((70, 400), "Priority > Deadline > FIFO > ID", fill=(161, 161, 170), font=font_title)

        # Queue resolution cards - Charlie gets his
        queue = [
            ("Charlie ✓", "30/30 FULFILLED", GREEN_FULFILLED, "All units allocated"),
            ("Alice ⚠️", "0/25 DEFERRED", RED_DEFERRED, "10 left < min 15"),
            ("Bob ❌", "0/20 DEFERRED", RED_DEFERRED, "0 stock. No partial"),
        ]
        for idx, (name, status, col, reason) in enumerate(queue):
            y = 500 + idx * 240
            draw.rounded_rectangle([70, y, 970, y + 180], radius=20, fill=SURFACE_COLOR, outline=BORDER_COLOR, width=2)
            draw.text((100, y + 25), name, fill=(242, 242, 242), font=font_card_head)
            draw.text((550, y + 25), status, fill=col, font=font_hero)
            draw.text((150, y + 70), reason, fill=(161, 161, 170), font=font_body)

    # =========================================================
    # SCENE 3: AI FLEX (9.0s – 15.0s) - "AI Recommends"
    # =========================================================
    elif time_sec < 15.0:
        draw.text((70, 320), "AI Reads Business Notes", fill=(242, 242, 242), font=font_hero)
        draw.text((70, 400), "Humans Approve", fill=(161, 161, 170), font=font_title)

        # AI recommendation card
        card_y = 480
        draw.rounded_rectangle([70, card_y, 970, card_y + 700], radius=24, fill=SURFACE_COLOR, outline=PRIMARY_RED, width=2)

        # AI badge
        draw.rounded_rectangle([110, card_y + 30, 350, card_y + 80], radius=12, fill=(45, 12, 18))
        draw.text((130, card_y + 45), "⚡ GROQ LLAMA-3 VERIFIED", fill=PRIMARY_RED, font=font_mono)

        # Sample note
        draw.rounded_rectangle([120, card_y + 120, 960, card_y + 350], radius=16, fill=SURFACE_2_COLOR, outline=BORDER_COLOR, width=1)
        draw.text((150, card_y + 155), "NOTE:", fill=(161, 161, 170), font=font_mono)
        draw.text((150, card_y + 195), "\"Urgent: Refinery unit shutdown if not received by Friday\"", fill=(242, 242, 242), font=font_body)

        # Recommendation result
        draw.text((150, card_y + 280), "RECOMMENDATION:", fill=(161, 161, 170), font=font_mono)
        draw.text((150, card_y + 320), "Elevate Bob to CRITICAL", fill=PRIMARY_RED, font=font_card_head)

        # Approval button
        btn_y = card_y + 580
        draw.rounded_rectangle([120, btn_y, 960, btn_y + 100], radius=50, fill=DARK_RED)
        draw.text((250, btn_y + 35), "✓ HUMAN APPROVAL APPLIED", fill=(255, 255, 255), font=font_card_head)

        # After approval - rerun shows different outcome
        draw.text((120, btn_y + 150), "Rerun allocation → Bob FULFILLED (20/20)", fill=GREEN_FULFILLED, font=font_body)

    # =========================================================
    # SCENE 4: PROOF (15.0s – 23.0s) - "$18,400 Saved"
    # =========================================================
    elif time_sec < 23.0:
        draw.text((70, 320), "What-If Simulation", fill=(242, 242, 242), font=font_hero)
        draw.text((70, 400), "+20 Units = $18,400 ARR Protected", fill=GREEN_FULFILLED, font=font_title)

        # Before/After diff card
        card_y = 480
        draw.rounded_rectangle([70, card_y, 970, card_y + 680], radius=24, fill=SURFACE_COLOR, outline=GREEN_FULFILLED, width=3)

        draw.text((120, card_y + 40), "SCENARIO: +20 Emergency Units Added", fill=(242, 242, 242), font=font_card_head)

        # Before
        draw.text((150, card_y + 100), "BEFORE:", fill=(161, 161, 170), font=font_mono)
        draw.text((150, card_y + 140), "Alice: DEFERRED 0/25", fill=RED_DEFERRED, font=font_body)

        # After
        draw.text((150, card_y + 200), "AFTER:", fill=GREEN_FULFILLED, font=font_mono)
        draw.text((150, card_y + 240), "Alice: FULFILLED 25/25 ✓", fill=GREEN_FULFILLED, font=font_body)

        # Protected revenue badge
        draw.rounded_rectangle([120, card_y + 320, 450, card_y + 410], radius=20, fill=(20, 100, 20))
        draw.text((145, card_y + 360), "$18,400 ARR", fill=(255, 255, 255), font=font_hero)
        draw.text((145, card_y + 395), "Revenue Saved", fill=(242, 242, 242), font=font_sub)

        # Safety note
        draw.text((120, card_y + 470), "Live DB untouched during simulation", fill=(161, 161, 170), font=font_body)

    # =========================================================
    # SCENE 5: LOGO + CTA (23.0s – 30.0s)
    # =========================================================
    else:
        # Grand logo mark
        logo_y = 520
        draw.rounded_rectangle([440, logo_y, 440 + 200, logo_y + 200], radius=44, fill=DARK_RED)
        draw.text((490, logo_y + 35), "O", fill=(255, 255, 255), font=ImageFont.truetype("C:\\Windows\\Fonts\\segoeuib.ttf", 120))

        # Main tagline
        draw.text((180, 800), "Allocate Smarter.", fill=(242, 242, 242), font=font_hero)
        draw.text((160, 890), "Fulfill What Matters.", fill=PRIMARY_RED, font=font_hero)

        # Features
        badges = [
            "✓ Deterministic Business Rules",
            "✓ Governed AI Priority Co-Pilot",
            "✓ Immutable Audit Explanations"
        ]
        for b_idx, b_text in enumerate(badges):
            b_y = 1050 + b_idx * 90
            draw.rounded_rectangle([120, b_y, 960, b_y + 60], radius=30, fill=SURFACE_COLOR, outline=BORDER_COLOR, width=1)
            draw.text((160, b_y + 18), b_text, fill=(242, 242, 242), font=font_body)

        # CTA Button
        draw.rounded_rectangle([340, 1450, 740, 1580], radius=60, fill=DARK_RED)
        draw.text((410, 1490), "EXPLORE ORDERWISE", fill=(255, 255, 255), font=font_title)
        draw.text((480, 1600), "orderwise.com", fill=(161, 161, 170), font=font_mono)

    return np.array(img)

def main():
    print(f"Rendering OrderWise 30s Brag Reel ({WIDTH}x{HEIGHT} @ {FPS}fps)...")
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

    writer = imageio.get_writer(OUTPUT_PATH, fps=FPS, codec='libx264', quality=8)

    for f in range(TOTAL_FRAMES):
        frame = render_frame(f)
        writer.append_data(frame)
        if (f + 1) % 75 == 0:
            print(f"Rendered frame {f + 1}/{TOTAL_FRAMES} ({((f + 1) // 30)}s)...")

    writer.close()
    print(f"[OK] Reel saved to: {OUTPUT_PATH}")

    # Copy to Desktop root as well
    desktop_copy = r"c:\Users\jadha\OneDrive\Desktop\OrderWise_30s_BragReel.mp4"
    import shutil
    shutil.copy2(OUTPUT_PATH, desktop_copy)
    print(f"[OK] Copied to Desktop: {desktop_copy}")

if __name__ == "__main__":
    main()