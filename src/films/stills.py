"""One picture of every step, for the strip on the project pages: python3 src/films/stills.py <folder with the masters> [look]

The moment is a share of the step: late enough to show what it does, before the camera leaves. 'look' writes a sheet with choices.
"""
import json, os, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'assets', 'films')
FILMS = {'desk': 'ic-invoice-desk', 'sap': 'sap-journal-poster', 'bank': 'bank-statement-standardiser', 'close': 'close-suite'}
AT = {'desk': [0.751, 0.6, 0.636, 0.81, 0.591, 0.666], 'sap': [0.94, 0.87, 0.72, 0.87], 'bank': [0.8, 0.72, 0.94, 0.94, 0.94], 'close': [0.64, 0.98, 0.912, 0.8, 0.817]}


def grab(film, t):
    p = f'/tmp/still_{os.getpid()}.png'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', film, '-frames:v', '1', p], check=True); im = Image.open(p).convert('RGB'); os.remove(p); return im


folder = sys.argv[1]
for f, pid in FILMS.items():
    if len(sys.argv) > 3 and f not in sys.argv[3:]: continue
    j = json.load(open(f'{folder}/{f}.json')); ch = j['chapters'] + [{'t': j['dur'], 'n': None}]
    for k, a in enumerate(ch[:-1]):
        if not a.get('n'): continue
        a['n'] = int(a['n'])
        at = lambda s: a['t'] + (ch[k + 1]['t'] - a['t']) * s
        if 'look' in sys.argv:
            row = Image.new('RGB', (7 * 324, 200))
            for c, s in enumerate((0.45, 0.55, 0.64, 0.72, 0.8, 0.87, 0.94)): row.paste(grab(f'{folder}/{f}.mp4', at(s)).resize((320, 200), Image.LANCZOS), (c * 324, 0))
            row.save(f'/tmp/look_{f}_{a["n"]}.png'); continue
        im = grab(f'{folder}/{f}.mp4', at(AT[f][a['n'] - 1])).resize((640, 400), Image.LANCZOS); im.save(f'{OUT}/{pid}-{a["n"]}.avif', quality=60, speed=3); im.save(f'{OUT}/{pid}-{a["n"]}.webp', quality=82, method=6)
        print(pid, a['n'], os.path.getsize(f'{OUT}/{pid}-{a["n"]}.avif') // 1024, 'KB')
