# The pictures shown when a link is shared: python3 src/og.py <address of a local copy>
# The home page shows itself without its bar and buttons, each project shows the first moment of its film.
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'assets', 'og'); url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8103/'
CSS = """.top,.words .cta,.now,.views{display:none!important}.poster{height:630px!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important}
.words{padding:46px 60px 0!important}.name{margin-bottom:14px!important}.name h1{font-size:36px!important}.words h2{font-size:104px!important}.nar{display:inline!important}.who{margin-top:20px!important;font-size:28px!important}
.world{margin-top:26px!important}.disc{left:850px!important;top:-322px!important;width:270px!important;height:270px!important}.av{right:14px!important;width:470px!important}"""

def save(im, name):
    p = os.path.join(out, name + '.jpg'); im.convert('RGB').save(p, quality=86, optimize=True, progressive=True); print(name, im.size, os.path.getsize(p) // 1024, 'KB')

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader']); c = b.new_context(viewport={'width': 1200, 'height': 630}, device_scale_factor=2, reduced_motion='reduce')
    c.route('**/abacus.jasoncameron.dev/**', lambda r: r.abort()); g = c.new_page(); g.goto(url); g.add_style_tag(content=CSS); g.wait_for_timeout(1500)
    save(Image.open(io.BytesIO(g.screenshot())).resize((1200, 630), Image.LANCZOS), 'home'); b.close()

films = os.path.join(here, '..', 'assets', 'films')
for f in sorted(os.listdir(films)):
    if f.endswith('-wide.webp'):
        im = Image.open(os.path.join(films, f)).convert('RGB'); w, h = im.size; cut = round(w * 630 / 1200); save(im.crop((0, 0, w, cut)).resize((1200, 630), Image.LANCZOS), f[:-len('-wide.webp')])
