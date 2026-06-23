from PIL import Image, ImageDraw, ImageFont, ImageFilter


IMG = "assets/why-now-scene-edited.png"
FONT = "C:/Windows/Fonts/simhei.ttf"


def main():
    image = Image.open(IMG).convert("RGBA")
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))

    # Small patch only over the bottom-right card body text, aligned to the card.
    patch = Image.new("RGBA", (430, 86), (0, 0, 0, 0))
    d = ImageDraw.Draw(patch)
    d.rounded_rectangle((0, 0, 429, 85), radius=8, fill=(12, 15, 25, 198))
    patch = patch.filter(ImageFilter.GaussianBlur(0.3))
    patch = patch.rotate(-7, resample=Image.Resampling.BICUBIC, expand=True)
    overlay.alpha_composite(patch, (1036, 886))
    image.alpha_composite(overlay)

    text = Image.new("RGBA", (470, 110), (0, 0, 0, 0))
    td = ImageDraw.Draw(text)
    f = ImageFont.truetype(FONT, 24)
    td.text((0, 0), "数据权限、知识库和系统", font=f, fill=(255, 255, 255, 235))
    td.text((0, 32), "边界没有理顺。", font=f, fill=(255, 255, 255, 235))
    text = text.rotate(-7, resample=Image.Resampling.BICUBIC, expand=True)
    image.alpha_composite(text, (1058, 884))
    image.save(IMG)


if __name__ == "__main__":
    main()
