from PIL import Image, ImageDraw, ImageFont, ImageFilter


SRC = "assets/why-now-scene-edited.png"
OUT = "assets/why-now-scene-aligned.png"
FONT_BOLD = "C:/Windows/Fonts/msyhbd.ttc"
FONT_REG = "C:/Windows/Fonts/msyh.ttc"


def erase_white_text_strokes(img, box, threshold=168):
    """Remove only bright lettering strokes in a tight box, without painting a panel."""
    crop = img.crop(box).convert("RGBA")
    gray = crop.convert("L")
    mask = gray.point(lambda p: 255 if p > threshold else 0)
    mask = mask.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.7))

    # Darken only the old glyph pixels. This avoids rectangular patches.
    cover = Image.new("RGBA", crop.size, (13, 18, 34, 235))
    crop.paste(cover, (0, 0), mask)
    img.paste(crop, box[:2])


def make_clean_flow_text(angle=-17):
    layer = Image.new("RGBA", (286, 108), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    title_font = ImageFont.truetype(FONT_BOLD, 34)
    body_font = ImageFont.truetype(FONT_REG, 18)

    rows = [
        ("流程旧", title_font, 0, (255, 255, 255, 248)),
        ("工具能用，但还没有进入", body_font, 46, (244, 248, 255, 232)),
        ("企业流程。", body_font, 73, (244, 248, 255, 232)),
    ]
    for text, font, y, fill in rows:
        bbox = draw.textbbox((0, 0), text, font=font)
        x = (layer.width - (bbox[2] - bbox[0])) / 2
        draw.text((x, y), text, font=font, fill=fill)

    return layer.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)


def main():
    img = Image.open(SRC).convert("RGBA")

    # Only old title/body text zones; keep the icon and tile surface intact.
    erase_white_text_strokes(img, (1208, 400, 1375, 450), threshold=158)
    erase_white_text_strokes(img, (1150, 438, 1408, 526), threshold=158)

    text = make_clean_flow_text(angle=-17)
    center = (1282, 460)
    img.alpha_composite(text, (int(center[0] - text.width / 2), int(center[1] - text.height / 2)))
    img.save(OUT)


if __name__ == "__main__":
    main()
