"""Cuts the landscapes of the four projects from the drawings: python3 src/scenes.py

Phones get the middle of a drawing; its lower edge fades out, so the picture melts into the plain ground the page draws under it. Wide
screens get a panorama: the whole drawing, carried on to the right with its own quiet side, turned round and back again so no seam
shows. Where the laptop stands the foreground calms down to plain ground, so it has something to stand on and nothing repeats at its
feet. The sky stays see-through. Writes assets/w-<project>-p and -w as avif and webp, and -pn and -wn for the night.
"""
import os
import numpy as np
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


for pid, (src, (x0, x1), fp, quiet) in CUTS.items():
    im = Image.open(f'{HERE}/art/{src}.webp').convert('RGBA'); w, h = im.size
    p = im.crop((int(w * x0), 0, int(w * x1), h)); p = p.resize((1180, round(p.height * 1180 / p.width)), Image.LANCZOS)
    tone = ground(im); wide = calm(pan(im, quiet), tone, 760)
    save(fade(p, fp), f'w-{pid}-p', 50); save(fade(moon(p), fp), f'w-{pid}-pn', 50); save(wide, f'w-{pid}-w', 48); save(moon(wide), f'w-{pid}-wn', 48)
    t = tone.astype(np.uint8); n = np.asarray(moon(Image.fromarray(np.dstack([t[None, None], np.full((1, 1), 255, np.uint8)]))))[0, 0, :3]; print('   ground by day #%02x%02x%02x, by night #%02x%02x%02x' % (*t, *n))
