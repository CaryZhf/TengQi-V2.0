import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path


PPT = Path(r"C:\Users\Cary\Desktop\腾旗AI服务宣传材料-V1.0.pptx")
OUT = Path(r"C:\Users\Cary\Documents\Codex\2026-05-18\codex-2\outputs\manual-20260611-tengqi-ai-site\ppt_extract")
MEDIA_DIR = OUT / "media"

NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
}
REL_NS = "{http://schemas.openxmlformats.org/package/2006/relationships}"


def normalize_ooxml_path(base: str, target: str) -> str:
    parts = []
    for part in f"{base}/{target}".split("/"):
        if part == "..":
            if parts:
                parts.pop()
        elif part and part != ".":
            parts.append(part)
    return "/".join(parts)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    MEDIA_DIR.mkdir(exist_ok=True)
    slides = []

    with zipfile.ZipFile(PPT) as zf:
        names = zf.namelist()
        slide_names = sorted(
            [name for name in names if re.match(r"ppt/slides/slide\d+\.xml$", name)],
            key=lambda name: int(re.search(r"slide(\d+)\.xml", name).group(1)),
        )

        for slide_name in slide_names:
            num = int(re.search(r"slide(\d+)\.xml", slide_name).group(1))
            root = ET.fromstring(zf.read(slide_name))
            texts = [
                node.text.strip()
                for node in root.findall(".//a:t", NS)
                if node.text and node.text.strip()
            ]

            rel_map = {}
            rel_path = f"ppt/slides/_rels/slide{num}.xml.rels"
            if rel_path in names:
                rel_root = ET.fromstring(zf.read(rel_path))
                for rel in rel_root:
                    rid = rel.attrib.get("Id")
                    target = rel.attrib.get("Target", "")
                    rel_type = rel.attrib.get("Type", "")
                    if rid and "image" in rel_type:
                        rel_map[rid] = normalize_ooxml_path("ppt/slides", target)

            images = []
            for blip in root.findall(".//a:blip", NS):
                rid = blip.attrib.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed")
                src = rel_map.get(rid)
                if src and src in names:
                    dest = MEDIA_DIR / f"slide{num:02d}_{Path(src).name}"
                    if not dest.exists():
                        dest.write_bytes(zf.read(src))
                    images.append(str(dest))

            slides.append({"slide": num, "text": "\n".join(texts), "images": images})

    (OUT / "slides_text.json").write_text(
        json.dumps(slides, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (OUT / "slides_text.txt").write_text(
        "\n\n".join(
            f"--- slide {item['slide']} ---\n{item['text']}\nimages: {len(item['images'])}"
            for item in slides
        ),
        encoding="utf-8",
    )
    print(json.dumps({"slides": len(slides), "out": str(OUT), "media": len(list(MEDIA_DIR.iterdir()))}, ensure_ascii=False))


if __name__ == "__main__":
    main()
