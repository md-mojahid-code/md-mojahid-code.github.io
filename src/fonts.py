"""Cuts the site's two fonts from Commissioner (SIL Open Font License), so a visitor downloads only what the pages use.

  pip install fonttools brotli && npm i @fontsource-variable/commissioner
  python3 src/fonts.py node_modules/@fontsource-variable/commissioner/files/commissioner-latin-full-normal.woff2

commissioner-display.woff2  the headlines: one weight, with the flared, engraved-looking stroke ends
commissioner.woff2          everything else: weights 400 to 700, plain stroke ends
"""
import io, os, string, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts')
TEXT = string.ascii_letters + string.digits + string.punctuation + ' \u00a0–—‘’“”…·×−≤≥€£©éèüöäß²'
os.makedirs(out, exist_ok=True)


def cut(name, axes, features):
    font = instancer.instantiateVariableFont(TTFont(src), axes)
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = features; o.hinting = False; o.desubroutinize = True; o.name_IDs = [1, 2, 13, 14]
    s = subset.Subsetter(o); s.populate(text=TEXT); s.subset(font)
    file = os.path.join(out, name); subset.save_font(font, file, o); print(name, os.path.getsize(file) // 1024, 'KB')


cut('commissioner-display.woff2', {'wght': 800, 'FLAR': 100, 'VOLM': 100, 'slnt': 0}, ['kern', 'liga', 'mark', 'ccmp', 'locl'])
cut('commissioner.woff2', {'wght': (400, 700), 'FLAR': 0, 'VOLM': 0, 'slnt': 0}, ['kern', 'liga', 'mark', 'ccmp', 'locl', 'tnum', 'lnum', 'case'])
