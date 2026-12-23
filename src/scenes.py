"""Cuts the landscapes of the four projects from the drawings: python3 src/scenes.py [small]

Phones get the middle of a drawing; its lower edge fades out, so the picture melts into the plain ground the page draws under it. Wide
screens get a panorama: the whole drawing, carried on to the right with its own quiet side, turned round and back again so no seam
shows. Where the laptop stands the foreground calms down to plain ground, so it has something to stand on and nothing repeats at its
feet. The sky stays see-through. Writes assets/w-<project>-p and -w as avif and webp, and -pn and -wn for the night, a narrow strip
of each land for the rows further down (r-<project>), and the last picture: the rider, printed in the same ink as everything else.
"""
import os, sys
import cv2, numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'assets')
#  project: drawing, part for phones, share of its height that fades out, where the quiet side begins
CUTS = {'ic-invoice-desk': ('caravan', (0.16, 0.78), 0.3, 0.66), 'sap-journal-poster': ('outrider', (0.2, 0.82), 0.3, 0.7), 'bank-statement-standardiser': ('aboard', (0.22, 0.84), 0.3, 0.63), 'close-suite': ('wren', (0.19, 0.81), 0.26, 0.7)}


def save(im, name, q):
    im.save(f'{OUT}/{name}.avif', quality=q, speed=3); im.save(f'{OUT}/{name}.webp', quality=q + 22, method=6, alpha_quality=80); print(name, im.size, os.path.getsize(f'{OUT}/{name}.avif') // 1024, 'KB avif', os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB webp')


# by night the same drawing lies in moonlight: its tones run from midnight to pale blue instead of ink to cream
RAMP = np.array([[6, 16, 62], [16, 40, 122], [78, 104, 196], [160, 178, 232], [214, 224, 252]], float)


def moon(im):
    a = np.asarray(im).astype(float); l = (a[..., :3] @ [0.3, 0.55, 0.15]) / 255; l = np.clip((l - 0.12) / 0.8, 0, 1) * 4; i = np.minimum(l.astype(int), 3); f = (l - i)[..., None]
    return Image.fromarray(np.dstack([RAMP[i] * (1 - f) + RAMP[i + 1] * f, a[..., 3]]).round().astype(np.uint8))


def fade(im, share):
    a = np.asarray(im).copy(); h = a.shape[0]; n = int(h * share); t = np.linspace(1, 0, n) ** 1.0; t = t * t * (3 - 2 * t); a[h - n:, :, 3] = (a[h - n:, :, 3] * t[:, None]).astype(np.uint8); return Image.fromarray(a)


def pan(im, c, units=2.35, height=560):
    a = np.asarray(im); w = a.shape[1]; side = a[:, int(w * c):]; parts = [a]; turned = True
    while sum(p.shape[1] for p in parts) < w * units: parts.append(side[:, ::-1] if turned else side); turned = not turned
    o = Image.fromarray(np.concatenate(parts, 1)[:, :int(w * units)]); k = height / o.height; return o.resize((round(o.width * k), height), Image.LANCZOS)


def ground(im):
    """the plain tone of the lower edge"""
    w, h = im.size; low = np.asarray(im.crop((0, int(h * 0.9), w, h)).convert('RGBA')); low = low[low[..., 3] > 200][:, :3]; return np.median(low[low.sum(1) > np.percentile(low.sum(1), 55)], 0)


def calm(im, tone, start):
    """under the laptop, from start pixels on, the foreground melts into the plain ground"""
    a = np.asarray(im).astype(float).copy(); h, w = a.shape[:2]; ease = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
    m = (ease((np.arange(w) - start) / 420)[None] * ease((np.arange(h) / h - 0.66) / 0.2)[:, None])[..., None]; a[..., :3] = a[..., :3] * (1 - m) + tone * m; return Image.fromarray(a.round().astype(np.uint8))


# the strips: left, top and height of the part, 4.7 times as wide as high
STRIPS = {'ic-invoice-desk': (300, 95, 289), 'sap-journal-poster': (110, 46, 402), 'bank-statement-standardiser': (30, 58, 420), 'close-suite': (100, 8, 392)}
for pid, (x, y, n) in STRIPS.items():
    im = Image.open(f'{HERE}/art/{CUTS[pid][0]}.webp').convert('RGBA').crop((x, y, x + round(n * 4.7), y + n)).resize((940, 200), Image.LANCZOS)
    save(im, f'r-{pid}', 46); save(moon(im), f'r-{pid}n', 46)


def ink(ramp, glow):
    """the painted rider in four inks, light by light; only the mountains keep the colour of the sun"""
    a = np.asarray(Image.open(f'{HERE}/art/field.webp').convert('RGB')); h, w = a.shape[:2]; l = cv2.cvtColor(a, cv2.COLOR_RGB2LAB)[..., 0]
    soft = cv2.GaussianBlur(l, (0, 0), 46).astype(np.float32); d = np.clip((l.astype(np.float32) - soft) * 1.35 + soft * 0.92 + 14, 0, 255) / 255      # more bite in the small shapes, as in a print
    pts = np.array([0.1, 0.36, 0.64, 0.86]); out = np.dstack([np.interp(d, pts, ramp[:, c]) for c in range(3)])
    hsv = cv2.cvtColor(a, cv2.COLOR_RGB2HSV); top = np.arange(h)[:, None] < h * 0.17; warm = ((hsv[..., 0] < 17) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 88) & (hsv[..., 2] > 96) & top
    m = cv2.GaussianBlur(warm.astype(np.float32), (0, 0), 0.7)[..., None]; return Image.fromarray((out * (1 - m) + np.array(glow, float) * m).round().astype(np.uint8))


for name, ramp, glow in (('field', [[7, 20, 92], [10, 63, 208], [170, 186, 226], [251, 233, 210]], (255, 181, 46)), ('field-n', [[5, 13, 54], [15, 38, 122], [104, 128, 206], [206, 218, 250]], (255, 181, 46))):
    im = ink(np.array(ramp, float), glow)
    for x in (900, 1400, 2046): save(im.resize((x, round(im.height * x / im.width)), Image.LANCZOS), f'{name}-{x}', 44)
if 'small' in sys.argv: sys.exit()

for pid, (src, (x0, x1), fp, quiet) in CUTS.items():
    im = Image.open(f'{HERE}/art/{src}.webp').convert('RGBA'); w, h = im.size
    p = im.crop((int(w * x0), 0, int(w * x1), h)); p = p.resize((1180, round(p.height * 1180 / p.width)), Image.LANCZOS)
    tone = ground(im); wide = calm(pan(im, quiet), tone, 760)
    save(fade(p, fp), f'w-{pid}-p', 50); save(fade(moon(p), fp), f'w-{pid}-pn', 50); save(wide, f'w-{pid}-w', 48); save(moon(wide), f'w-{pid}-wn', 48)
    t = tone.astype(np.uint8); n = np.asarray(moon(Image.fromarray(np.dstack([t[None, None], np.full((1, 1), 255, np.uint8)]))))[0, 0, :3]; print('   ground by day #%02x%02x%02x, by night #%02x%02x%02x' % (*t, *n))
