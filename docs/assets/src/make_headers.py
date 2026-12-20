#!/usr/bin/env python3
"""
Generates the two animated documentation headers:

    docs/assets/retl-readme-header.gif
    docs/assets/retl-contributing-header.gif

Everything is drawn from scratch with Pillow (no stock art, no external images). The only
asset reused is the project's own emblem (public/brand/retl-emblem-tight.png).
All motion is periodic over the frame count, so the GIFs loop seamlessly.

Usage (from the repository root):
    pip install Pillow
    python3 docs/assets/src/make_headers.py

Fonts (SIL Open Font License, see ./fonts): Manrope ExtraBold and DM Mono Medium.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "docs" / "assets"
EMBLEM = ROOT / "public" / "brand" / "retl-emblem-tight.png"
F_TITLE = str(HERE / "fonts" / "manrope-latin-800-normal.woff")
F_MONO = str(HERE / "fonts" / "dm-mono-latin-500-normal.woff")

W, H = 1200, 320          # final size
S = 2                      # supersampling factor
N = 30                     # frames per loop
DELAY = 96                 # ms per frame  (~2.9 s loop)

BG0, BG1 = (8, 7, 12), (20, 14, 32)
PURPLE, DEEP, LIGHT, MUTED, GRID = (168, 117, 255), (117, 65, 199), (239, 230, 255), (154, 143, 176), (30, 22, 46)


def font(path, size):
    return ImageFont.truetype(path, int(size * S))


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def background():
    base = Image.new("RGB", (W * S, H * S), BG0)
    px = ImageDraw.Draw(base)
    for y in range(H * S):
        px.line([(0, y), (W * S, y)], fill=lerp(BG0, BG1, y / (H * S)))
    return base


BG = background()


def glow(size, color, radius, alpha):
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).ellipse([size[0] / 2 - radius, size[1] / 2 - radius, size[0] / 2 + radius, size[1] / 2 + radius],
                                  fill=color + (alpha,))
    return layer.filter(ImageFilter.GaussianBlur(radius * 0.55))


def grid(img, t):
    d = ImageDraw.Draw(img)
    step = 40 * S
    off = int((t / N) * step)
    for x in range(-step, W * S + step, step):
        d.line([(x - off, 0), (x - off, H * S)], fill=GRID, width=1)
    for y in range(0, H * S, step):
        d.line([(0, y), (W * S, y)], fill=GRID, width=1)


def fit_title(text, max_w, start=54):
    size = start
    while size > 20:
        f = font(F_TITLE, size)
        if f.getlength(text) <= max_w * S:
            return f, size
        size -= 1
    return font(F_TITLE, 20), 20


def shimmer_text(img, xy, text, fnt, t):
    """Title in light colour with a soft highlight band sweeping across it (seamless loop)."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).text(xy, text, font=fnt, fill=LIGHT + (255,))
    mask = layer.split()[3]
    # purple under-glow
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text(xy, text, font=fnt, fill=PURPLE + (200,))
    img.paste(sh.filter(ImageFilter.GaussianBlur(10 * S)), (0, 0), sh.filter(ImageFilter.GaussianBlur(10 * S)))
    img.paste(layer, (0, 0), layer)
    # moving band
    bx = int(-300 * S + (t / N) * (W * S + 600 * S))
    band = Image.new("L", img.size, 0)
    bd = ImageDraw.Draw(band)
    for i in range(0, 220 * S, 2):
        a = int(150 * math.sin(math.pi * i / (220 * S)) ** 2)
        bd.line([(bx + i, 0), (bx + i - 60 * S, H * S)], fill=a, width=3)
    band = ImageChops.multiply(band, mask)
    img.paste(Image.new("RGB", img.size, (255, 255, 255)), (0, 0), band)


def corners(d):
    c, m, L = PURPLE, 14 * S, 26 * S
    for (x, y, sx, sy) in [(m, m, 1, 1), (W * S - m, m, -1, 1), (m, H * S - m, 1, -1), (W * S - m, H * S - m, -1, -1)]:
        d.line([(x, y), (x + sx * L, y)], fill=c, width=2)
        d.line([(x, y), (x, y + sy * L)], fill=c, width=2)


def scanline(img, t):
    y = int(((t / N) * (H + 60) - 30) * S)
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for k in range(-14 * S, 14 * S):
        a = int(34 * (1 - abs(k) / (14 * S)))
        od.line([(0, y + k), (W * S, y + k)], fill=PURPLE + (a,))
    img.paste(ov, (0, 0), ov)


def place_emblem(img, cx, cy, height, t, pulse=True):
    em = Image.open(EMBLEM).convert("RGBA")
    scale = height * S / em.height
    em = em.resize((int(em.width * scale), int(em.height * scale)), Image.LANCZOS)
    k = 0.5 + 0.5 * math.sin(2 * math.pi * t / N) if pulse else 0.6
    g = glow((em.width * 2, em.height * 2), PURPLE, int(em.height * 0.55), int(70 + 70 * k))
    img.paste(g, (int(cx * S - g.width / 2), int(cy * S - g.height / 2)), g)
    img.paste(em, (int(cx * S - em.width / 2), int(cy * S - em.height / 2)), em)


def caret(t):
    return t % N < N // 2


def finish(img):
    return img.resize((W, H), Image.LANCZOS)


# ------------------------------------------------------------------------------------------
# README banner: connected nodes + drifting code, "RETL | DEVELOPER PORTFOLIO"
# ------------------------------------------------------------------------------------------
rng = random.Random(11)
NODES = [dict(x=rng.uniform(660, W - 30), y=rng.uniform(24, H - 24), r=rng.uniform(8, 22), ph=rng.uniform(0, 6.28), ax=rng.choice([1, 2])) for _ in range(20)]
CODE = ["const idea = () => build();", "git commit -m \"ship it\"", "def solve(problem):", "npm run build", "<Island lazy />", "return value;", "import { RETL } from 'dev';", "if (curious) explore();"]
CODE_POS = [(rng.uniform(660, W - 230), rng.uniform(0, H + 60)) for _ in range(len(CODE))]


def readme_frame(t):
    img = BG.copy()
    grid(img, t)
    d = ImageDraw.Draw(img, "RGBA")

    # drifting code (one full wrap per loop)
    cf = font(F_MONO, 13)
    for (txt, (x, y0)) in zip(CODE, CODE_POS):
        y = (y0 - (t / N) * (H + 60)) % (H + 60) - 30
        d.text((x * S, y * S), txt, font=cf, fill=PURPLE + (46,))

    # connected nodes
    pts = []
    for n in NODES:
        a = 2 * math.pi * (t / N) * n["ax"] + n["ph"]
        pts.append((n["x"] + math.cos(a) * n["r"], n["y"] + math.sin(a) * n["r"] * 0.7))
    for i in range(len(pts)):
        for j in range(i + 1, len(pts)):
            dist = math.dist(pts[i], pts[j])
            if dist < 170:
                al = int(110 * (1 - dist / 170))
                d.line([(pts[i][0] * S, pts[i][1] * S), (pts[j][0] * S, pts[j][1] * S)], fill=PURPLE + (al,), width=2)
    for k, (x, y) in enumerate(pts):
        tw = 0.5 + 0.5 * math.sin(2 * math.pi * (t / N) * NODES[k]["ax"] + NODES[k]["ph"])
        r = (3 + 2 * tw) * S
        d.ellipse([x * S - r * 2.2, y * S - r * 2.2, x * S + r * 2.2, y * S + r * 2.2], fill=PURPLE + (26,))
        d.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], fill=lerp(DEEP, LIGHT, tw))

    place_emblem(img, 150, H / 2, 150, t)
    # left fade so text stays readable over the nodes
    fade = Image.new("RGBA", img.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fade)
    for x in range(int(280 * S), int(700 * S)):
        a = int(150 * (1 - (x - 280 * S) / (420 * S)))
        fd.line([(x, 0), (x, H * S)], fill=BG0 + (a,))
    img.paste(fade, (0, 0), fade)

    d = ImageDraw.Draw(img, "RGBA")
    tx = 300
    d.text((tx * S, 82 * S), "DEVELOPER  ·  SOFTWARE ENGINEERING", font=font(F_MONO, 15), fill=PURPLE + (255,))
    tf, _ = fit_title("RETL | DEVELOPER PORTFOLIO", W - tx - 40)
    shimmer_text(img, (tx * S, 112 * S), "RETL | DEVELOPER PORTFOLIO", tf, t)
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle([tx * S, 190 * S, (tx + 70) * S, 193 * S], radius=2 * S, fill=PURPLE + (255,))
    tag = "Building ideas into real things." + ("_" if caret(t) else " ")
    d.text((tx * S, 210 * S), tag, font=font(F_MONO, 24), fill=MUTED + (255,))
    corners(d)
    scanline(img, t)
    return finish(img)


# ------------------------------------------------------------------------------------------
# CONTRIBUTING banner: git branches and merges, diff snippets
# ------------------------------------------------------------------------------------------
LANES = [246, 272, 298]
PERIOD = 360
DIFFS = [("+", "a11y: visible focus ring"), ("-", "TODO: fix later"), ("+", "perf: lazy-mount islands"), ("+", "docs: clearer setup"), ("-", "console.log(debug)"), ("+", "fix: keep deck from throwing")]
DIFF_POS = [(rng.uniform(520, W - 420), rng.uniform(0, H + 60)) for _ in DIFFS]


def bez(p0, p1, p2, p3, n=24):
    out = []
    for i in range(n + 1):
        u = i / n
        out.append(((1 - u) ** 3 * p0[0] + 3 * (1 - u) ** 2 * u * p1[0] + 3 * (1 - u) * u ** 2 * p2[0] + u ** 3 * p3[0],
                    (1 - u) ** 3 * p0[1] + 3 * (1 - u) ** 2 * u * p1[1] + 3 * (1 - u) * u ** 2 * p2[1] + u ** 3 * p3[1]))
    return out


def contributing_frame(t):
    img = BG.copy()
    grid(img, t)
    d = ImageDraw.Draw(img, "RGBA")

    cf = font(F_MONO, 13)
    for (sign, txt), (x, y0) in zip(DIFFS, DIFF_POS):
        y = (y0 - (t / N) * (H + 60)) % (H + 60) - 30
        col = (120, 220, 160) if sign == "+" else (255, 120, 140)
        d.text((x * S, y * S), f"{sign} {txt}", font=cf, fill=col + (60,))

    shift = (t / N) * PERIOD
    for base in range(-PERIOD, W + PERIOD, PERIOD):
        x0 = base - shift
        main, feat, fix = LANES[1], LANES[0], LANES[2]
        # feature branch (up) and fix branch (down), each branches off and merges back into main
        for lane, off in ((feat, 20), (fix, 170)):
            a = bez((x0 + off, main), (x0 + off + 40, main), (x0 + off + 20, lane), (x0 + off + 60, lane))
            b = bez((x0 + off + 120, lane), (x0 + off + 160, lane), (x0 + off + 140, main), (x0 + off + 180, main))
            d.line([(x * S, y * S) for x, y in a], fill=DEEP + (255,), width=2 * S)
            d.line([((x0 + off + 60) * S, lane * S), ((x0 + off + 120) * S, lane * S)], fill=DEEP + (255,), width=2 * S)
            d.line([(x * S, y * S) for x, y in b], fill=DEEP + (255,), width=2 * S)
            for cx in (x0 + off + 75, x0 + off + 105):
                d.ellipse([(cx - 5) * S, (lane - 5) * S, (cx + 5) * S, (lane + 5) * S], fill=BG0 + (255,), outline=PURPLE + (255,), width=2 * S)
            d.ellipse([(x0 + off + 180 - 8) * S, (main - 8) * S, (x0 + off + 180 + 8) * S, (main + 8) * S], fill=LIGHT + (255,), outline=PURPLE + (255,), width=2 * S)
    d.line([(0, LANES[1] * S), (W * S, LANES[1] * S)], fill=DEEP + (255,), width=2 * S)
    for base in range(-PERIOD, W + PERIOD, PERIOD):
        x0 = base - shift
        for cx in (x0 + 10, x0 + 250, x0 + 330):
            k = 0.5 + 0.5 * math.sin(2 * math.pi * t / N + cx / 90)
            d.ellipse([(cx - 7) * S, (LANES[1] - 7) * S, (cx + 7) * S, (LANES[1] + 7) * S], fill=lerp(DEEP, LIGHT, k) + (255,), outline=PURPLE + (255,), width=2 * S)

    # soften the graph behind the text
    fade = Image.new("RGBA", img.size, BG0 + (70,))
    img.paste(fade, (0, 0), fade)
    d = ImageDraw.Draw(img, "RGBA")

    place_emblem(img, 118, H / 2, 120, t)
    d = ImageDraw.Draw(img, "RGBA")
    tx = 230
    d.text((tx * S, 82 * S), "OPEN SOURCE  ·  COLLABORATION  ·  SOFTWARE ENGINEERING", font=font(F_MONO, 15), fill=PURPLE + (255,))
    title = "CONTRIBUTING TO RETL-PORTFOLIO"
    tf, _ = fit_title(title, W - tx - 40)
    shimmer_text(img, (tx * S, 112 * S), title, tf, t)
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle([tx * S, 190 * S, (tx + 70) * S, 193 * S], radius=2 * S, fill=PURPLE + (255,))
    tag = "Improve the experience. Build together." + ("_" if caret(t) else " ")
    d.text((tx * S, 210 * S), tag, font=font(F_MONO, 24), fill=MUTED + (255,))
    # merged chip pulses
    k = 0.5 + 0.5 * math.sin(2 * math.pi * t / N)
    cw = 150
    d.rounded_rectangle([(W - cw - 40) * S, 36 * S, (W - 40) * S, 64 * S], radius=14 * S, outline=(120, 220, 160, int(120 + 100 * k)), width=2 * S, fill=(18, 36, 32, 255))
    d.text(((W - cw - 40 + 18) * S, 42 * S), "PR · MERGED", font=font(F_MONO, 14), fill=(150, 235, 185, 255))
    corners(d)
    scanline(img, t)
    return finish(img)


def save(frames, path):
    # one shared palette for every frame -> no flicker, smaller file
    sheet = Image.new("RGB", (W, H * 4))
    for i, k in enumerate((0, N // 4, N // 2, 3 * N // 4)):
        sheet.paste(frames[k], (0, i * H))
    pal = sheet.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    q[0].save(path, save_all=True, append_images=q[1:], duration=DELAY, loop=0, optimize=True, disposal=1)
    print(f"{path.relative_to(ROOT)}: {len(frames)} frames, {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    save([readme_frame(t) for t in range(N)], OUT / "retl-readme-header.gif")
    save([contributing_frame(t) for t in range(N)], OUT / "retl-contributing-header.gif")
