"""Cuts the three fonts down to the characters and weights the site uses.
   npm i @fontsource-variable/inter @fontsource-variable/newsreader @fontsource-variable/doto
   python3 src/fonts.py <node_modules folder>     (all three fonts are under the SIL Open Font License)"""
import io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = os.path.join(sys.argv[1], '@fontsource-variable')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts')
TEXT = ''.join(chr(c) for c in range(0x20, 0x7f)) + '\u00a0©·×–—‘’“”…•→←↑↓é&€£'


def make(path, limits, name, chars, features):
    font = instancer.instantiateVariableFont(TTFont(os.path.join(SRC, path)), limits)
    raw = io.BytesIO(); font.flavor = None; font.save(raw); raw.seek(0)      # a fresh read, or the subsetter trips over the cut axes
    font = TTFont(raw)
    opt = subset.Options(); opt.flavor, opt.layout_features, opt.hinting, opt.name_IDs = 'woff2', features, False, [1, 2]
    cut = subset.Subsetter(opt); cut.populate(text=chars); cut.subset(font)
    font.flavor = 'woff2'; font.save(os.path.join(OUT, name))
    print(name, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


make('inter/files/inter-latin-wght-normal.woff2', {'wght': (400, 600)}, 'inter.woff2', TEXT, ['kern', 'liga', 'calt', 'tnum', 'ccmp', 'mark'])
make('newsreader/files/newsreader-latin-standard-normal.woff2', {'wght': (400, 500), 'opsz': (14, 72)}, 'newsreader.woff2', TEXT, ['kern', 'liga', 'ccmp', 'mark', 'lnum', 'tnum'])
make('doto/files/doto-latin-wght-normal.woff2', {'wght': 800}, 'doto.woff2', ''.join(chr(c) for c in range(0x30, 0x3a)) + ' .,&-ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', ['kern'])
