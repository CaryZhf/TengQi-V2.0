from PIL import Image, ImageDraw, ImageFont, ImageFilter


SRC = "assets/why-now-scene.jpg"
OUT = "assets/why-now-scene-edited.jpg"
FONT = "C:/Windows/Fonts/simhei.ttf"


def font(size):
    return ImageFont.truetype(FONT, size=size)


def wrap_text(draw, text, fnt, max_width):
    lines = []
    current = ""
    for ch in text:
        trial = current + ch
        if draw.textbbox((0, 0), trial, font=fnt)[2] <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = ch
    if current:
        lines.append(current)
    return lines


def rotated_patch(base, center, size, angle, fill):
    w, h = size
    patch = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pd = ImageDraw.Draw(patch)
    pd.rounded_rectangle((0, 0, w - 1, h - 1), radius=10, fill=fill)
    patch = patch.filter(ImageFilter.GaussianBlur(0.35))
    rotated = patch.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    x = int(center[0] - rotated.width / 2)
    y = int(center[1] - rotated.height / 2)
    base.alpha_composite(rotated, (x, y))


def rotated_text(base, origin, angle, title, body, width, title_size=32, body_size=16, max_lines=2):
    title_font = font(title_size)
    body_font = font(body_size)
    scratch_h = 160
    scratch = Image.new("RGBA", (width, scratch_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(scratch)
    d.text((0, 0), title, font=title_font, fill=(255, 255, 255, 248))
    y = title_size + 10
    for line in wrap_text(d, body, body_font, width)[:max_lines]:
        d.text((0, y), line, font=body_font, fill=(236, 244, 255, 222))
        y += body_size + 6
    rotated = scratch.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    base.alpha_composite(rotated, origin)


def replace_card_text(base, *, patch_center, patch_size, angle, text_origin, title, body, width, title_size=32, body_size=16, fill=(9, 14, 27, 188), max_lines=2):
    # The patch only covers the original text area inside the existing card.
    rotated_patch(base, patch_center, patch_size, angle, fill)
    rotated_text(base, text_origin, angle, title, body, width, title_size, body_size, max_lines)


def main():
    image = Image.open(SRC).convert("RGBA")

    replace_card_text(
        image,
        patch_center=(292, 495),
        patch_size=(280, 86),
        angle=-16,
        text_origin=(168, 425),
        title="场景散",
        body="想做的场景很多，优先级不清，试点容易变散。",
        width=280,
        title_size=32,
        body_size=15,
        fill=(8, 14, 27, 205),
        max_lines=2,
    )

    replace_card_text(
        image,
        patch_center=(780, 238),
        patch_size=(160, 72),
        angle=7,
        text_origin=(720, 191),
        title="运营弱",
        body="上线后缺少持续调优和业务复盘。",
        width=160,
        title_size=24,
        body_size=12,
        fill=(9, 14, 28, 198),
        max_lines=2,
    )

    replace_card_text(
        image,
        patch_center=(968, 378),
        patch_size=(245, 94),
        angle=14,
        text_origin=(862, 292),
        title="流程旧",
        body="工具能用，但还没有进入企业流程。",
        width=245,
        title_size=30,
        body_size=14,
        fill=(8, 13, 27, 205),
        max_lines=2,
    )

    replace_card_text(
        image,
        patch_center=(894, 642),
        patch_size=(310, 100),
        angle=-8,
        text_origin=(760, 565),
        title="数据难",
        body="数据权限、知识库和系统边界没有理顺。",
        width=300,
        title_size=32,
        body_size=15,
        fill=(8, 13, 27, 205),
        max_lines=2,
    )

    image.convert("RGB").save(OUT, quality=94, subsampling=0)


if __name__ == "__main__":
    main()
