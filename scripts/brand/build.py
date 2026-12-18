#!/usr/bin/env python3
"""
Builds every file in public/brand/ from one definition of the mark.

    python3 scripts/brand/build.py                 # rewrite public/brand/
    python3 scripts/brand/build.py --out /tmp/kit  # write somewhere else, to look first

Needs Python 3 with numpy and Pillow (the stock wheels: raqm for kerning, WebP).
The wordmark is set in the site's own Manrope, read from node_modules, so run
`npm install` first. The name and role come from src/site.ts, so the kit can
never spell them differently from the page.

How the mark is drawn
---------------------
The K is three round-ended bars: a stem, an arm and a leg. Nothing is traced or
painted. Each bar is a signed distance field (how far a pixel is from the bar's
edge), and everything visible is derived from those fields:

  * stem + arm are merged into ONE piece, so the blue face runs through the
    join with no seam. That merge is why it reads as a single object.
  * the same piece again, a little larger and pushed down-right, is the light
    wall. It shows only where the face does not cover it: under the arm, down
    the right of the stem, around the bottom.
  * the leg is a separate, darker bar that comes out from under the arm, with
    the arm's shadow falling on it.
  * the soft rounding on the face is real shading from the field's slope:
    lighter toward the top-left, darker toward the bottom-right.

Because it is a formula, the mark can be rendered at any size with clean edges.
To change the letter, edit the numbers in the geometry block below and run this
file again.
"""
import argparse
import math
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / 'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'

# ---------------------------------------------------------------------------
# colour: the page ground and inks are the tokens in src/styles/global.css;
# the blues of the mark were sampled from the previous mark so the family holds
# ---------------------------------------------------------------------------
VOID = '#02081c'
INK = '#ffffff'
INK_MUTED = '#9fc4dd'
FROST = '#caf0f8'       # flat tab icon: stem and arm
FLAT_BLUE = '#0096c7'   # flat tab icon: leg

FACE_TOP, FACE_BOT = '#1877c4', '#145f9c'
WALL_TOP, WALL_LOW, WALL_FOLD = '#60dfea', '#4aaed2', '#3590bf'
LEG_NEAR, LEG_FAR, LEG_SHADOW = '#0f4a80', '#1466a8', '#0b3157'

# ---------------------------------------------------------------------------
# geometry, on a 1000-unit square
# ---------------------------------------------------------------------------
R = 104.0                                   # half the thickness of every bar
STEM = ((288.0, 113.0 + R), (288.0, 887.0 - R))
ARM = ((310.0, 615.0), (708.0, 217.0))      # starts inside the stem: no visible end
LEG = ((494.0, 431.0), (697.0, 783.0))      # starts on the arm's axis: hidden under it
BBOX = (184.0, 113.0, 812.0, 887.0)         # what the three bars occupy

WALL = 22.0                                 # thickness of the light wall
FACE_SHIFT = (-1.0 * WALL, -0.42 * WALL)    # the face sits up-left on the wall
K_BODY, K_FACE, K_FACE_NOTCH, K_SHADE = 12.0, 14.0, 1.5, 80.0   # softness of the joins
LIGHT = (-0.66, -0.75)                      # where the light comes from


def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255


def sd_capsule(X, Y, seg, r):
    (ax, ay), (bx, by) = seg
    pax, pay, bax, bay = X - ax, Y - ay, bx - ax, by - ay
    h = np.clip((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1)
    return np.hypot(pax - bax * h, pay - bay * h) - r


def smin(a, b, k):
    """Union of two fields with the inside corner rounded by about k."""
    k = np.maximum(k, 1e-4)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    return a + (b - a) * t[..., None]


def bevel(field, width, gain_light, gain_dark):
    """Brightness factor for a softly rounded edge, from the slope of a field."""
    gy, gx = np.gradient(field)
    n = np.maximum(np.hypot(gx, gy), 1e-6)
    lit = (gx / n) * LIGHT[0] + (gy / n) * LIGHT[1]
    slope = np.clip(1 + field / width, 0, 1) ** 1.5
    return 1 + slope * np.where(lit > 0, lit * gain_light, lit * gain_dark)


def render(view, width, height):
    """The shaded mark over `view` (x0, y0, x1, y1 in design units).

    Returns premultiplied RGB and alpha as float arrays, so the caller can
    composite or resize without dark fringes.
    """
    x0, y0, x1, y1 = view
    s = width / (x1 - x0)
    ys, xs = np.mgrid[0:height, 0:width].astype(np.float32)
    X = x0 + (xs + 0.5) / s
    Y = y0 + (ys + 0.5) / s

    def piece(X, Y, k):
        return smin(sd_capsule(X, Y, STEM, R), sd_capsule(X, Y, ARM, R), k)

    d_body = piece(X, Y, K_BODY)
    d_leg = sd_capsule(X, Y, LEG, R)

    rf = R - WALL
    Xf, Yf = X - FACE_SHIFT[0], Y - FACE_SHIFT[1]
    d_fs, d_fa = sd_capsule(Xf, Yf, STEM, rf), sd_capsule(Xf, Yf, ARM, rf)
    # crisp where the wall tucks behind the arm in the upper notch, soft at the elbow
    d_face = smin(d_fs, d_fa, K_FACE_NOTCH + (K_FACE - K_FACE_NOTCH) * sstep(430, 540, Y))
    # shading reads a smoother copy, so no crease shows where stem and arm meet
    d_face_soft = smin(d_fs, d_fa, K_SHADE)

    top, bot = BBOX[1], BBOX[3]
    tg = np.clip((Y - top) / (bot - top), 0, 1)

    # leg: darkest where it leaves the arm, lighter toward its end, plus the arm's shadow
    (jx, jy), (ex, ey) = LEG
    tl = np.clip(((X - jx) * (ex - jx) + (Y - jy) * (ey - jy)) / ((ex - jx) ** 2 + (ey - jy) ** 2), 0, 1)
    leg = mix(hexc(LEG_NEAR), hexc(LEG_FAR), sstep(0.2, 1.0, tl))
    cast = 1 - sstep(-7, 7, piece(X - 16, Y - 26, K_BODY))
    near = 1 - sstep(0, 60, d_body)
    leg = mix(leg, hexc(LEG_SHADOW), np.clip(cast * 0.80 + near * 0.35, 0, 1))

    # wall: bright at the top, deeper low down, bluer in the fold where the leg tucks in
    wall = mix(hexc(WALL_TOP), hexc(WALL_LOW), sstep(0, 1, tg))
    fx, fy = (ARM[0][0] + LEG[0][0]) / 2, (ARM[0][1] + LEG[0][1]) / 2
    wall = mix(wall, hexc(WALL_FOLD), (1 - sstep(0.45 * R, 2.0 * R, np.hypot(X - fx, Y - fy))) * 0.55)
    wall = wall * bevel(piece(X, Y, K_SHADE), 0.62 * R, 0.05, 0.12)[..., None]

    face = mix(hexc(FACE_TOP), hexc(FACE_BOT), tg)
    face = face * bevel(d_face_soft, 0.62 * rf, 0.07, 0.20)[..., None]

    aa = lambda d: np.clip(0.5 - d * s, 0, 1)
    a_leg, a_body = aa(d_leg), aa(d_body)
    a_face = aa(d_face) * a_body               # the face never pokes out of the wall
    P = leg * a_leg[..., None]
    A = a_leg
    P = P * (1 - a_body)[..., None] + wall * a_body[..., None]
    A = A * (1 - a_body) + a_body
    P = P * (1 - a_face)[..., None] + face * a_face[..., None]
    A = A * (1 - a_face) + a_face
    return np.clip(P, 0, 1), np.clip(A, 0, 1)


def to_image(P, A):
    rgb = np.where(A[..., None] > 1e-4, P / np.maximum(A, 1e-4)[..., None], 0)
    arr = np.dstack([rgb, A])
    return Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


def resize(im, size):
    """Lanczos on premultiplied pixels: straight alpha would smear dark edges."""
    return im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')


# master proportions: 13 wide to 16 tall, the bars plus a hair of clear space
MASTER = (1300, 1600)
_master_cache = {}


def mark(height):
    """The cut-out mark, `height` px tall, 13:16."""
    height = int(height)
    if 'big' not in _master_cache:
        w, h = MASTER[0] * 2, MASTER[1] * 2
        vh = (BBOX[3] - BBOX[1]) + 3.0
        vw = vh * w / h
        cx, cy = (BBOX[0] + BBOX[2]) / 2, (BBOX[1] + BBOX[3]) / 2
        _master_cache['big'] = to_image(*render((cx - vw / 2, cy - vh / 2, cx + vw / 2, cy + vh / 2), w, h))
    if height not in _master_cache:
        _master_cache[height] = resize(_master_cache['big'], (round(height * MASTER[0] / MASTER[1]), height))
    return _master_cache[height]


def optical_shift(im):
    """How far to nudge the mark right so its weight, not its box, is centred."""
    a = np.asarray(im)[..., 3].astype(np.float64)
    centroid = (a.sum(0) * np.arange(a.shape[1])).sum() / a.sum()
    return round((a.shape[1] / 2 - centroid) * 0.5)


# ---------------------------------------------------------------------------
# plain type: Manrope 700 at -0.038em, the same setting as .foot__mark
# ---------------------------------------------------------------------------
def wordmark(text, size, colour, weight=700, tracking=-0.038):
    """Returns (image, cap_top, baseline): the text cut out, and where its caps sit."""
    ss = 4                                    # draw large, shrink: sub-pixel spacing survives
    font = ImageFont.truetype(str(FONT), size * ss)
    font.set_variation_by_axes([weight])
    # pen positions with real kerning (raqm reads GPOS), then tracking on top
    pens = [font.getlength(text[:i + 1]) - font.getlength(ch) + tracking * size * ss * i for i, ch in enumerate(text)]
    width = pens[-1] + font.getlength(text[-1])
    ascent, descent = font.getmetrics()
    pad = size * ss // 4
    mask = Image.new('L', (math.ceil(width) + pad * 2, ascent + descent + pad * 2), 0)
    d = ImageDraw.Draw(mask)
    for x, ch in zip(pens, text):
        d.text((pad + x, pad + ascent), ch, font=font, fill=255, anchor='ls')
    cap = -font.getbbox('H', anchor='ls')[1]
    l, t, r, b = mask.getbbox()
    mask = mask.crop((l, 0, r, mask.height))
    w, h = max(1, round(mask.width / ss)), max(1, round(mask.height / ss))
    mask = mask.resize((w, h), Image.LANCZOS)
    im = Image.new('RGBA', (w, h), tuple(int(c * 255) for c in hexc(colour)) + (0,))
    im.putalpha(mask)
    baseline = (pad + ascent) / ss
    return im, baseline - cap / ss, baseline


# ---------------------------------------------------------------------------
# the name with the mark as its K, as the site draws it (src/wordmark.ts and
# .name-k in src/styles/global.css). The numbers are the same ones:
#   the mark is 0.95em tall (1.32 x Manrope's 0.72em cap height), stands on
#   the baseline with 0.01em of overshoot for its round feet, takes the letter
#   K's 0.07em side bearing on the left and 0.03em more than the letter on
#   the right.
# ---------------------------------------------------------------------------
K_HEIGHT, K_SINK, K_BEFORE, K_AFTER = 0.95, 0.01, 0.07, 0.03


def split_at_k(text):
    """Where the mark goes: the first letter of the last word, which must be K."""
    at = text.rfind(' ') + 1
    if text[at:at + 1] != 'K':
        raise SystemExit(f'The mark stands in for a K, but "{text}" has "{text[at:at + 1]}" there.')
    return at


def wordmark_k(text, size, colour, tracking=-0.038):
    """The text with the mark in place of its K. Returns (image, top, baseline).

    `top` is the highest ink, which is the mark's top, so a caller centring on
    it centres what the eye sees."""
    ss = 4
    font = ImageFont.truetype(str(FONT), size * ss)
    font.set_variation_by_axes([700])
    at = split_at_k(text)
    m = mark(round(size * K_HEIGHT))
    # the letters after the K move over by however much wider the mark and its
    # margins are than the letter K was
    shift = (K_BEFORE + K_AFTER) * size * ss + m.width * ss - font.getlength('K')
    pens = []
    for i, ch in enumerate(text):
        x = font.getlength(text[:i + 1]) - font.getlength(ch) + tracking * size * ss * i
        pens.append(x + (shift if i > at else 0))
    width = pens[-1] + font.getlength(text[-1])
    ascent, descent = font.getmetrics()
    pad = size * ss // 2
    mask = Image.new('L', (math.ceil(width) + pad * 2, ascent + descent + pad * 2), 0)
    d = ImageDraw.Draw(mask)
    for i, (x, ch) in enumerate(zip(pens, text)):
        if i != at:
            d.text((pad + x, pad + ascent), ch, font=font, fill=255, anchor='ls')
    w, h = round(mask.width / ss), round(mask.height / ss)
    mask = mask.resize((w, h), Image.LANCZOS)
    im = Image.new('RGBA', (w, h), tuple(int(c * 255) for c in hexc(colour)) + (0,))
    im.putalpha(mask)
    baseline = (pad + ascent) / ss
    mx = round((pad + pens[at]) / ss + K_BEFORE * size)
    my = round(baseline + K_SINK * size - m.height)
    im.alpha_composite(m, (mx, my))
    l, t, r, b = im.getbbox()
    return im.crop((l, t, r, b)), 0.0, baseline - t


def lockup_horizontal(size, colour):
    """The name on one line, the mark as its K, cut out tight to the ink."""
    return wordmark_k(NAME, size, colour)[0]


def lockup_stacked(size, colour):
    """The name on two lines, left-aligned. The mark leads the second line and
    rises toward the first; its stem lines up with the H's, since both keep
    the same 0.07em side bearing."""
    at = split_at_k(NAME)
    first, first_top, first_base = wordmark(NAME[:at].rstrip(), size, colour)
    second, second_top, second_base = wordmark_k(NAME[at:], size, colour)
    leading = round(size * 1.12)                  # the mark needs room above line two
    y2 = round(first_base - first_top) + leading  # line two's baseline
    height = y2 + round(second.height - second_base)
    canvas = Image.new('RGBA', (max(first.width, second.width), height), (0, 0, 0, 0))
    canvas.alpha_composite(first, (0, round(-first_top)))
    canvas.alpha_composite(second, (0, round(y2 - second_base)))
    return canvas.crop(canvas.getbbox())


def lockup_with_role(size, colour, role):
    """The name on one line, the role under it in the muted ink."""
    name, _, name_base = wordmark_k(NAME, size, colour)
    sub, sub_top, sub_base = wordmark(role, round(size * 0.36), INK_MUTED, weight=500, tracking=0.0)
    gap = round(size * 0.42)                      # name baseline to role cap top
    width = max(name.width, sub.width)
    height = round(name_base + gap + (sub.height - sub_top))
    canvas = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    canvas.alpha_composite(name, ((width - name.width) // 2, 0))
    canvas.alpha_composite(sub, ((width - sub.width) // 2, round(name_base + gap - sub_top)))
    return canvas.crop(canvas.getbbox())


def panel(size, content, bg=VOID):
    """`content` centred on a solid ground that fills the whole canvas."""
    canvas = Image.new('RGBA', size, tuple(int(c * 255) for c in hexc(bg)) + (255,))
    canvas.alpha_composite(content, ((size[0] - content.width) // 2, (size[1] - content.height) // 2))
    return canvas


def tile(size, mark_frac, shape='square'):
    """The mark on the dark ground: a full square, a rounded app tile, or a circle."""
    ss = 4
    big = Image.new('RGBA', (size * ss, size * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    ground = tuple(int(c * 255) for c in hexc(VOID)) + (255,)
    if shape == 'circle':
        d.ellipse((0, 0, size * ss - 1, size * ss - 1), fill=ground)
    elif shape == 'app':
        d.rounded_rectangle((0, 0, size * ss - 1, size * ss - 1), radius=round(size * ss * 0.208), fill=ground)
    else:
        d.rectangle((0, 0, size * ss, size * ss), fill=ground)
    canvas = big.resize((size, size), Image.LANCZOS)
    m = mark(round(size * mark_frac))
    canvas.alpha_composite(m, ((size - m.width) // 2 + optical_shift(m), (size - m.height) // 2))
    return canvas


# ---------------------------------------------------------------------------
# the tab icon: the same K, flat, as three round-capped strokes. At 16px the
# shaded mark has no room for its shading; two flat tones survive the shrink.
# ---------------------------------------------------------------------------
def flat_geometry():
    s = 62.0 / (BBOX[3] - BBOX[1])            # the K is 62 of 100 units tall
    ox = 50 - (BBOX[0] + BBOX[2]) / 2 * s + 1.2   # nudged right: the stem is the heavy side
    oy = 50 - (BBOX[1] + BBOX[3]) / 2 * s
    pt = lambda p: (round(p[0] * s + ox, 1), round(p[1] * s + oy, 1))
    return [tuple(pt(p) for p in seg) for seg in (STEM, ARM, LEG)], round(2 * R * s, 1)


def favicon_svg():
    (stem, arm, leg), w = flat_geometry()
    line = lambda seg: f'M{seg[0][0]} {seg[0][1]}L{seg[1][0]} {seg[1][1]}'
    stroke = f'fill="none" stroke-width="{w}" stroke-linecap="round"'
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
        f'<rect width="100" height="100" rx="22" fill="{VOID}"/>'
        f'<path d="{line(leg)}" {stroke} stroke="{FLAT_BLUE}"/>'
        f'<path d="{line(stem)}{line(arm)}" {stroke} stroke="{FROST}"/>'
        '</svg>\n'
    )


def favicon_png(px):
    """The flat icon rasterised from the same numbers the SVG is written from."""
    (stem, arm, leg), w = flat_geometry()
    n = px * 8
    ys, xs = np.mgrid[0:n, 0:n].astype(np.float32)
    X, Y = (xs + 0.5) * 100 / n, (ys + 0.5) * 100 / n
    qx, qy = np.abs(X - 50) - 28, np.abs(Y - 50) - 28
    d_tile = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 22
    aa = lambda d: np.clip(0.5 - d * n / 100, 0, 1)
    a_tile = aa(d_tile)
    a_leg = aa(sd_capsule(X, Y, leg, w / 2))
    a_top = aa(np.minimum(sd_capsule(X, Y, stem, w / 2), sd_capsule(X, Y, arm, w / 2)))
    P = hexc(VOID) * a_tile[..., None]
    P = P * (1 - a_leg * a_tile)[..., None] + hexc(FLAT_BLUE) * (a_leg * a_tile)[..., None]
    P = P * (1 - a_top * a_tile)[..., None] + hexc(FROST) * (a_top * a_tile)[..., None]
    return resize(to_image(P, a_tile), (px, px))


# ---------------------------------------------------------------------------
def site_value(key):
    text = (ROOT / 'src/site.ts').read_text(encoding='utf8')
    return re.search(rf"\b{key}:\s*'([^']+)'", text).group(1)


NAME = site_value('name')
ROLE = site_value('role')


def build(out):
    out.mkdir(parents=True, exist_ok=True)
    save = lambda im, name, **kw: im.save(out / name, **kw)

    # the mark alone
    master = mark(MASTER[1])
    save(master, 'mark.png', optimize=True)
    save(master, 'mark.webp', quality=90, method=6)
    save(mark(750), 'mark-750.png', optimize=True)
    big_tile = tile(1024, 0.60)
    save(big_tile, 'mark-tile-1024.png', optimize=True)
    save(tile(1024, 0.78), 'mark-tile-tight-1024.png', optimize=True)
    save(tile(512, 0.60), 'mark-tile-512.png', optimize=True)
    save(tile(256, 0.60), 'mark-tile-256.png', optimize=True)
    save(tile(1024, 0.66, 'circle'), 'avatar-round-1024.png', optimize=True)
    save(tile(400, 0.66, 'circle'), 'avatar-round-400.png', optimize=True)
    save(tile(1024, 0.60, 'app'), 'app-icon-1024.png', optimize=True)

    # with the name
    for colour, suffix in ((INK, ''), (VOID, '-darktext')):
        lock = lockup_horizontal(210, colour)
        save(lock, f'lockup-horizontal{suffix}.png', optimize=True)
        save(lock, f'lockup-horizontal{suffix}.webp', quality=92, method=6)
    save(panel((1700, 480), lockup_horizontal(160, INK)), 'lockup-horizontal-black.png', optimize=True)
    save(lockup_stacked(220, INK), 'lockup-stacked.png', optimize=True)
    save(panel((1100, 900), lockup_stacked(200, INK)), 'lockup-stacked-black.png', optimize=True)

    # long containers
    banner = panel((2400, 600), lockup_horizontal(210, INK))
    save(banner, 'banner-2400x600.png', optimize=True)
    save(banner, 'banner-2400x600.webp', quality=92, method=6)
    # small enough to leave a margin: some scrapers crop the edges of the card
    card = panel((1200, 630), lockup_with_role(118, INK, ROLE))
    save(card, 'og-card.png', optimize=True)
    save(card.convert('RGB'), 'og-card.jpg', quality=92, optimize=True)

    # platform icons
    save(tile(180, 0.72), 'apple-touch-icon.png', optimize=True)
    save(tile(192, 0.72), 'icon-192.png', optimize=True)
    save(tile(512, 0.72), 'icon-512.png', optimize=True)
    save(favicon_png(32), 'favicon-32.png', optimize=True)
    save(favicon_png(16), 'favicon-16.png', optimize=True)
    (out / 'favicon-mark.svg').write_text(favicon_svg(), encoding='utf8')

    for f in sorted(out.iterdir()):
        if f.suffix in ('.png', '.webp', '.jpg'):
            with Image.open(f) as im:
                print(f'{f.name:34s} {im.size[0]:>5}x{im.size[1]:<5} {f.stat().st_size / 1024:7.1f} kB')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('--out', type=Path, default=ROOT / 'public' / 'brand')
    build(ap.parse_args().out)
