#!/usr/bin/env python3
"""Reference shop images -> optimized site assets (JPG + WebP, <=1200px)."""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

SRC = Path("work/_ref")
OUT = Path("work/mirea-3dprint/assets/img")
OUT.mkdir(parents=True, exist_ok=True)

MAP = {
    "101137_L.jpg": ("form-4", 900),
    "101217_L.jpg": ("form-4l", 900),
    "100553_L.jpg": ("fuse-1", 700),
    "101348_L.jpg": ("fuse-x1", 800),
    "101381_L.jpg": ("form-studio-1", 800),
    "101384_L.jpg": ("wash-cure", 800),
}


def trim(im, pad=12, thresh=248):
    """Trim near-white margins of a product shot on white."""
    rgb = im.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg).convert("L").point(lambda p: 255 if p > (255 - thresh) else 0)
    box = diff.getbbox()
    if not box:
        return rgb
    left, top, right, bottom = box
    left = max(0, left - pad)
    top = max(0, top - pad)
    right = min(rgb.width, right + pad)
    bottom = min(rgb.height, bottom + pad)
    return rgb.crop((left, top, right, bottom))


def fit(im, max_side):
    w, h = im.size
    if max(w, h) <= max_side:
        return im
    scale = max_side / max(w, h)
    return im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)


for src, (name, max_side) in MAP.items():
    im = Image.open(SRC / src)
    im = fit(trim(im), max_side)
    im.save(OUT / f"{name}.jpg", "JPEG", quality=86, optimize=True, progressive=True)
    im.save(OUT / f"{name}.webp", "WEBP", quality=82, method=6)
    print(name, im.size)

# --- Open Graph card 1200x630 ---
W, H = 1200, 630
og = Image.new("RGB", (W, H), (16, 19, 24))
d = ImageDraw.Draw(og)
for y in range(H):  # subtle vertical gradient
    t = y / H
    c = (int(16 + 14 * t), int(19 + 16 * t), int(24 + 20 * t))
    d.line([(0, y), (W, y)], fill=c)
# right white panel
d.rounded_rectangle([700, 70, 1140, 560], radius=28, fill=(255, 255, 255))
prod = fit(trim(Image.open(SRC / "101217_L.jpg")), 800)
pw = 400
prod = prod.resize((pw, round(prod.height * pw / prod.width)), Image.LANCZOS)
og.paste(prod, (700 + (440 - prod.width) // 2, 70 + (490 - prod.height) // 2))

font_bold = "/workspace/work/fonts3d/NanumGothic-ExtraBold.ttf"
font_reg = "/workspace/work/fonts3d/NanumGothic-Regular.ttf"
f1 = ImageFont.truetype(font_bold, 62)
f2 = ImageFont.truetype(font_reg, 27)
f3 = ImageFont.truetype(font_bold, 22)

d.rounded_rectangle([70, 96, 300, 140], radius=22, fill=(240, 90, 40))
d.text((94, 106), "산업용 3D프린팅", font=f3, fill=(255, 255, 255))

d.text((70, 190), "3D프린트", font=f1, fill=(255, 255, 255))
d.text((70, 262), "(미래교역)", font=f1, fill=(240, 90, 40))
d.text((70, 366), "시제품에서 양산까지", font=f2, fill=(214, 219, 227))
d.text((70, 406), "Formlabs SLA · SLS 도입 상담", font=f2, fill=(214, 219, 227))
d.text((70, 520), "ecoceo32@gmail.com", font=f2, fill=(150, 158, 170))

og.save(OUT / "og.jpg", "JPEG", quality=88, optimize=True, progressive=True)
og.save(OUT / "og.webp", "WEBP", quality=84, method=6)
print("og", og.size)
