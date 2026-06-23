from PIL import Image, ImageDraw, ImageFont, ImageFilter


SRC = "assets/why-now-scene-edited.png"
OUT = "assets/why-now-scene-redrawn.png"
FONT_BOLD = "C:/Windows/Fonts/msyhbd.ttc"
FONT_REG = "C:/Windows/Fonts/msyh.ttc"


def erase_text_only(img, box, threshold=150):
    """Erase bright text strokes inside a tight box without drawing a block."""
    crop = img.crop(box)
    gray = crop.convert("L")
    mask = gray.point(lambda p: 255 if p > threshold else 0)
    mask = mask.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2))
    soft = crop.filter(ImageFilter.GaussianBlur(8))
    crop.paste(soft, (0, 0), mask)
    img.paste(crop, box[:2])


def draw_rotated_text(img, center, angle, title, lines, width=230, height=118, title_size=33, body_size=19):
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    title_font = ImageFont.truetype(FONT_BOLD, title_size)
    body_font = ImageFont.truetype(FONT_REG, body_size)

    title_box = draw.textbbox((0, 0), title, font=title_font)
    x = (width - (title_box[2] - title_box[0])) / 2
    draw.text((x, 2), title, font=title_font, fill=(255, 255, 255, 245))

    y = title_size + 15
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=body_font)
        x = (width - (bbox[2] - bbox[0])) / 2
        draw.text((x, y), line, font=body_font, fill=(242, 247, 255, 226))
        y += body_size + 9

    rotated = layer.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    x = int(center[0] - rotated.width / 2)
    y = int(center[1] - rotated.height / 2)
    img.alpha_composite(rotated, (x, y))


def main():
    img = Image.open(SRC).convert("RGBA")

    # Only text boxes; icons and acrylic card surfaces remain from the original image.
    erase_text_only(img, (890, 205, 1112, 330), threshold=145)
    erase_text_only(img, (1140, 388, 1410, 548), threshold=145)

    draw_rotated_text(
        img,
        center=(1000, 268),
        angle=-7.0,
        title="\u8fd0\u8425\u5f31",
        lines=["\u4e0a\u7ebf\u540e\u7f3a\u5c11\u6301\u7eed\u8c03\u4f18", "\u548c\u4e1a\u52a1\u590d\u76d8\u3002"],
        width=248,
        height=120,
        title_size=34,
        body_size=19,
    )
    draw_rotated_text(
        img,
        center=(1278, 470),
        angle=-8.0,
        title="\u6d41\u7a0b\u65e7",
        lines=["\u5de5\u5177\u80fd\u7528\uff0c\u4f46\u8fd8\u6ca1\u6709\u8fdb\u5165", "\u4f01\u4e1a\u6d41\u7a0b\u3002"],
        width=270,
        height=120,
        title_size=34,
        body_size=19,
    )

    img.save(OUT)


if __name__ == "__main__":
    main()
