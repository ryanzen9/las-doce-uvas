"""Run with Python + Pillow + fontTools. Pass a directory containing NotoSansSC
and NotoEmoji variable fonts (.ttf) and matching licenses (.txt) from
https://github.com/google/fonts/tree/main/ofl (rename files to family names).
"""
from pathlib import Path
import sys
import zlib
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

source = Path(sys.argv[1])
target = Path(__file__).resolve().parents[1] / "public" / "og-font"
target.mkdir(exist_ok=True)
# Each page contains 256 records of one advance byte and a 32x36 alpha mask.
record = 1 + 32 * 36
pages = {}
for family, weight in [("NotoSansSC", 800), ("NotoEmoji", 500)]:
    path = source / (family + ".ttf")
    (target / (family + ".txt")).write_bytes((source / (family + ".txt")).read_bytes())
    font = ImageFont.truetype(path, 26 if family == "NotoSansSC" else 21, layout_engine=ImageFont.Layout.BASIC)
    font.set_variation_by_axes([weight])
    for cp in TTFont(path).getBestCmap():
        page, index = divmod(cp, 256)
        if page not in pages:
            pages[page] = bytearray(256 * record)
        data = pages[page]
        start = index * record
        if data[start]:
            continue
        char = chr(cp)
        mask = Image.new("L", (32, 36))
        ImageDraw.Draw(mask).text((3, 28), char, font=font, anchor="ls", fill=255)
        data[start] = min(26, max(1, round(font.getlength(char))))
        data[start+1:start+record] = mask.point(lambda a: round(a / 17) * 17).tobytes()

for page, data in pages.items():
    (target / f"{page:x}.bin").write_bytes(zlib.compress(data, 9))
