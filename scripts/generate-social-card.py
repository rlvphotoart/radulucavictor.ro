#!/usr/bin/env python3
"""Create the public1200x630 share card from retained website fonts/portrait.

The three focus areas describe the portfolio; they are not invented job titles.
No contact number or externally fetched assets are included.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'public/assets'
W, H = 1200, 630
S = 2
INK = (20, 39, 45)
SAGE = (180, 208, 174)
PAPER = (242, 244, 235)
MUTED = (171, 193, 187)


def font(name, size):
    return ImageFont.truetype(str(ASSETS / name), int(size * S))


def tracked(draw, xy, text, face, fill, spacing):
    x, y = xy
    for char in text:
        draw.text((int(x*S), int(y*S)), char, font=face, fill=fill)
        x += draw.textlength(char, font=face) / S + spacing
    return x


def main():
    im = Image.new('RGB', (W*S, H*S), INK)
    d = ImageDraw.Draw(im)
    # Gentle background depth, retained palette, understated assembly framework.
    for y in range(H*S):
        t = y / (H*S)
        d.line((0, y, W*S, y), fill=(int(17+5*t), int(36+7*t), int(42+8*t)))
    line = (39, 63, 67)
    for x in range(48, W, 96):
        d.line((x*S, 0, x*S, H*S), fill=(24, 46, 51), width=1*S)
    d.line((48*S, 93*S, 1152*S, 93*S), fill=line, width=1*S)
    d.line((48*S, 529*S, 1152*S, 529*S), fill=line, width=1*S)
    d.text((64*S, 35*S), 'RLV', font=font('manrope.ttf', 23), fill=PAPER)
    tracked(d, (133, 42), 'PROFESSIONAL PORTFOLIO', font('manrope.ttf', 10), MUTED, 1.7)
    tracked(d, (956, 42), 'BUCHAREST / RO', font('manrope.ttf', 10), MUTED, 1.4)

    # Large editorial identity stays legible when link previews are small.
    d.text((64*S, 137*S), 'Radu Luca', font=font('instrumentserif.ttf', 78), fill=PAPER)
    d.text((61*S, 209*S), 'Victor', font=font('instrumentserif.ttf', 150), fill=PAPER)
    name_width = d.textlength('Victor', font=font('instrumentserif.ttf', 150))
    d.text((61*S+name_width, 209*S), '.', font=font('instrumentserif.ttf', 150), fill=SAGE)
    tracked(d, (68, 403), 'FOCUS AREAS', font('manrope.ttf', 10), SAGE, 2)
    d.text((66*S, 430*S), 'Engineering Delivery', font=font('manrope.ttf', 22), fill=PAPER)
    d.text((66*S, 465*S), 'Digital Products  /  Applied AI', font=font('manrope.ttf', 22), fill=PAPER)

    # Retained real portrait; crop is a layout operation, not a generated likeness.
    px, py, side = 805, 139, 325
    d.rectangle(((px-12)*S, (py-12)*S, (px+side+12)*S, (py+side+12)*S), outline=(91, 126, 114), width=1*S)
    portrait = ImageOps.fit(Image.open(ASSETS/'portrait-960.webp').convert('RGB'), (side*S, side*S), method=Image.Resampling.LANCZOS)
    im.paste(portrait, (px*S, py*S))
    d = ImageDraw.Draw(im)
    for x, y in [(px-12, py-12), (px+side+12, py+side+12)]:
        d.rectangle(((x-3)*S, (y-3)*S, (x+3)*S, (y+3)*S), fill=SAGE)
    tracked(d, (805, 486), 'EXPERIENCE · PROJECTS · CV', font('manrope.ttf', 9), MUTED, 1.1)

    d.text((66*S, 553*S), 'radulucavictor.ro', font=font('manrope.ttf', 20), fill=SAGE)
    d.text((805*S, 559*S), 'Explore the portfolio', font=font('manrope.ttf', 13), fill=PAPER)
    # Code-native arrow avoids reliance on optional font glyph coverage.
    d.line((1090*S, 571*S, 1127*S, 571*S), fill=SAGE, width=2*S)
    d.line((1118*S, 562*S, 1127*S, 571*S, 1118*S, 580*S), fill=SAGE, width=2*S)
    im = im.resize((W, H), Image.Resampling.LANCZOS)
    target = ASSETS/'social.jpg'
    im.save(target, 'JPEG', quality=93, subsampling=0, optimize=True)
    assert im.size == (1200, 630)
    print(f'Created {target}:1200x630, {target.stat().st_size} bytes')


if __name__ == '__main__':
    main()
