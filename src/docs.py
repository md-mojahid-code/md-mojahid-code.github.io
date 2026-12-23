#!/usr/bin/env python3
"""Prints the four sheets that fly from project to project: an invoice, a journal, a bank statement and a reconciliation.
All names and numbers are the invented ones of the films. Writes assets/docs.avif and assets/docs.webp, the sheets side by side."""
import base64, io, math, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H, S = 240, 312, 1.5

def rose(cx, cy, r, n, rings=9, a=.22):
    """a rosette as on security paper"""
    out = []
    for k in range(rings):
        p = []
        for i in range(0, 361, 2):
            t = math.radians(i); q = r * (.34 + .66 * k / (rings - 1)) * (1 + a * math.cos(n * t + k * .42))
            p.append(f'{cx + q * math.cos(t):.1f} {cy + q * math.sin(t):.1f}')
        out.append('M' + 'L'.join(p) + 'Z')
    return f'<path d="{"".join(out)}"/>'

def waves(y, h, lines=7):
    out = []
    for k in range(lines):
        out.append('M' + 'L'.join(f'{x} {y + h / 2 + math.sin(x / 13 + k * .5) * h * .42 * math.cos(k / lines * math.pi):.1f}' for x in range(0, W + 1, 4)))
    return f'<path d="{"".join(out)}"/>'

art = lambda s: f'<svg viewBox="0 0 {W} {H}">{s}</svg>'
row = lambda *c: '<li>' + ''.join(f'<span>{x}</span>' for x in c) + '</li>'
tick, ring = '<i class="ok"><svg viewBox="0 0 12 12"><path d="M2.500 6.500 5 9l4.500-6"/></svg></i>', '<i class="op"></i>'
SHEETS = [
    ('inv', art(rose(196, 46, 40, 9)), '<h1>Invoice</h1><h2>RE-70281</h2><p></p><p class="s"></p><ul>' + row('Freight', '9,120.00') + row('Handling', '2,988.41') + row('Tax', '2,300.40') + '</ul><footer><span>EUR</span><b>14,408.81</b></footer>'),
    ('jou', art(waves(-7, 24, 6) + waves(287, 28)), '<h1>Journal</h1><h2>C48 and F49</h2><ul class="t"><li class="h"><span>Debit</span><span>Credit</span></li>' + row('1,840.50', '') + row('', '1,840.50') + row('18.75', '') + row('', '18.75') + '</ul><div class="sum"><b>1,859.25</b><b>1,859.25</b></div>'),
    ('sta', art('<path d="M176 48h42M180 44v-17M190 44v-17M204 44v-17M214 44v-17M174 24l23-12 23 12z"/>') , '<h1>Statement</h1><h2>December</h2><ul>' + row('Card fee', '-2.50') + row('Orchard', '-1,240.00') + row('Pebble Lane', '3,600.00') + row('Payroll', '-18,250.75') + '</ul><footer><span>Closing balance</span><b>48,755.00</b></footer>'),
    ('rec', art(rose(204, 262, 58, 12, 11, .16)), '<h1>Reconciliation</h1><h2>Bank to ledger</h2><ul class="c">' + row(tick, 'Acme Traders', '52,400.00') + row(tick, 'SMS alert', '59.00') + row(ring, 'Sunrise Logistics', '118,000.00') + row(ring, 'Unknown', '7,500.00') + '</ul><div class="two"><b>2 matched</b><b class="o">2 open</b></div>'),
]
font = lambda f: 'data:font/woff2;base64,' + base64.b64encode((ROOT / 'assets/fonts' / f).read_bytes()).decode()
CSS = f"""@font-face{{font-family:Show;src:url({font('commissioner-display.woff2')});font-weight:800}}@font-face{{font-family:Com;src:url({font('commissioner.woff2')});font-weight:400 700}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{display:flex;width:{W * 4}px}}
section{{position:relative;width:{W}px;height:{H}px;padding:20px 18px;overflow:hidden;background:#fffaf0;color:#0b2064;font:600 13.500px/1 Com;font-variant-numeric:tabular-nums}}
svg{{position:absolute;inset:0;fill:none;stroke:#0a3fd0;stroke-width:.8}}.sta>svg{{stroke-width:2;stroke-linecap:round;stroke-linejoin:round}}section>svg{{opacity:.62}}
h1{{position:relative;font:800 27px/1 Show;letter-spacing:-.025em;color:#0a3fd0}}h2{{position:relative;margin-top:7px;font:600 13px/1 Com;opacity:.72}}
p{{height:4px;width:46%;margin-top:18px;border-radius:3px;background:rgba(11,32,100,.17)}}p.s{{width:34%;margin-top:6px}}
ul{{position:absolute;left:18px;right:18px;top:122px;list-style:none}}li{{display:flex;justify-content:space-between;align-items:center;height:31px;border-top:1px solid rgba(11,32,100,.2)}}li:last-child{{border-bottom:1px solid rgba(11,32,100,.2)}}
.jou ul,.sta ul,.rec ul{{top:80px}}li.h{{border:0;height:26px;color:#0a3fd0;font-weight:700}}.t li span{{width:50%;text-align:right;height:100%;display:flex;align-items:center;justify-content:flex-end}}.t li span:first-child{{border-right:1px solid rgba(11,32,100,.34);padding-right:12px}}
.sum{{position:absolute;left:18px;right:18px;bottom:50px;display:flex;border-top:1.500px solid;border-bottom:4px double;height:36px;align-items:center}}.sum b{{width:50%;text-align:right;font-weight:700;font-size:14.500px}}.sum b:first-child{{padding-right:12px}}
footer{{position:absolute;left:0;right:0;bottom:0;height:52px;padding:0 18px;background:#ffb52e;display:flex;align-items:center;justify-content:space-between}}footer b{{font:800 21px/1 Show;letter-spacing:-.02em}}
.c li span:nth-child(2){{flex:1;padding-left:9px}}i{{display:block;position:relative;width:17px;height:17px;border-radius:50%}}i.ok{{background:#1f9d5b}}i.ok svg{{inset:2.500px;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}}i.op{{border:2px solid #ffb52e}}
.two{{position:absolute;left:18px;bottom:20px;display:grid;gap:7px}}.two b{{font:800 21px/1 Show;letter-spacing:-.02em;color:#1f9d5b}}.two .o{{color:#c97f00}}"""
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': W * 4, 'height': H}, device_scale_factor=S)
    g.set_content(f'<style>{CSS}</style>' + ''.join(f'<section class="{c}">{a}{h}</section>' for c, a, h in SHEETS)); g.evaluate('document.fonts.ready'); g.wait_for_timeout(200)
    im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); b.close()
im.save(ROOT / 'assets/docs.webp', quality=74, method=6); im.save(ROOT / 'assets/docs.avif', quality=48, speed=2)
print(im.size, *[f'{f} {(ROOT / "assets" / f).stat().st_size / 1024:.1f} KB' for f in ('docs.webp', 'docs.avif')])
