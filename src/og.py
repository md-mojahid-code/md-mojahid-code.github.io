# The pictures shown when a link is shared: python3 src/og.py <address of a local copy>
# The home page shows its poster, each project its film in its landscape, at a good moment. Both without bar and buttons.
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'assets', 'og'); url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8103/'
HOME = """.top,.words .cta,.now,.views,.gull{display:none!important}.poster{height:630px!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important}
.words{padding:46px 60px 0!important}.name{margin-bottom:14px!important}.name h1{font-size:36px!important}.words h2{font-size:78px!important}.who{margin-top:20px!important;font-size:28px!important}
.world{margin-top:26px!important}.disc{left:930px!important;top:-250px!important;width:230px!important;height:230px!important}.av{right:0!important;width:400px!important}"""
WORK = """.top,.prj .cta,.up,.prj .made,.snd,.lsc,.marks{display:none!important}.front{height:630px!important;min-height:0!important;margin:0!important;padding:0!important;--px:48px!important;--lw:680px!important;--gh:300px!important}.prj{min-height:630px!important;height:630px!important;column-gap:40px!important}.prj header{padding-top:58px!important}.prj h1{font-size:58px!important}.tell{font-size:22px!important;margin-top:20px!important;line-height:1.4!important;min-height:0!important}"""
GOOD = {'ic-invoice-desk': 0.486, 'sap-journal-poster': 0.829, 'bank-statement-standardiser': 0.665, 'close-suite': 0.892}   # share of the film


def save(im, name):
    p = os.path.join(out, name + '.jpg'); im.convert('RGB').resize((1200, 630), Image.LANCZOS).save(p, quality=86, optimize=True, progressive=True); print(name, os.path.getsize(p) // 1024, 'KB')


with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport={'width': 1200, 'height': 630}, device_scale_factor=2, reduced_motion='reduce')
    c.route('**/abacus.jasoncameron.dev/**', lambda r: r.abort()); g = c.new_page()
    g.goto(url); g.add_style_tag(content=HOME); g.wait_for_timeout(1500); save(Image.open(io.BytesIO(g.screenshot())), 'home')
    for pid, share in (GOOD.items() if len(sys.argv) < 3 else ()):
        g.goto(url + 'work/' + pid + '/'); g.add_style_tag(content=WORK); g.wait_for_timeout(900)
        g.evaluate("""async (k) => { const c = document.querySelector('.film'); document.querySelectorAll('.film video').forEach((v) => v.remove()); const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = c.dataset.film + '.mp4'; c.prepend(v); c.querySelector('img').remove(); await new Promise((ok) => v.addEventListener('loadeddata', ok, { once: true })); v.currentTime = v.duration * k; await new Promise((ok) => v.addEventListener('seeked', ok, { once: true })); c.classList.add('live'); c.querySelector('.wide1').remove(); }""", share)
        g.wait_for_timeout(400); save(Image.open(io.BytesIO(g.screenshot())), pid)
    b.close()
