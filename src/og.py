# The pictures shown when a link is shared: python3 src/og.py <address of a local copy>
# The home page shows its poster, each project the laptop in its landscape at a good moment of the film. Both without bar and buttons.
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'assets', 'og'); url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8103/'
HOME = """.top,.words .cta,.now,.views,.gull{display:none!important}.poster{height:630px!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important}
.words{padding:46px 60px 0!important}.name{margin-bottom:14px!important}.name h1{font-size:36px!important}.words h2{font-size:78px!important}.who{margin-top:20px!important;font-size:28px!important}
.world{margin-top:26px!important}.disc{left:930px!important;top:-250px!important;width:230px!important;height:230px!important}.av{right:0!important;width:400px!important}"""
WORK = """.top,.cta,.cap,.up,.made{display:none!important}.show,.stage{height:630px!important;min-height:0!important;margin:0!important}.show{--px:52px!important;--top:30px!important;--lw:660px!important;--lt:130px!important;--gh:300px!important;--cw:430px!important}.prj h1{font-size:62px!important}.prj header p{font-size:23px!important;margin-top:20px!important;line-height:1.4!important}"""
GOOD = {'ic-invoice-desk': 0.652, 'sap-journal-poster': 0.53, 'bank-statement-standardiser': 0.5, 'close-suite': 0.608}   # share of the film


def save(im, name):
    p = os.path.join(out, name + '.jpg'); im.convert('RGB').resize((1200, 630), Image.LANCZOS).save(p, quality=86, optimize=True, progressive=True); print(name, os.path.getsize(p) // 1024, 'KB')


with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport={'width': 1200, 'height': 630}, device_scale_factor=2, reduced_motion='reduce')
    c.route('**/abacus.jasoncameron.dev/**', lambda r: r.abort()); g = c.new_page()
    g.goto(url); g.add_style_tag(content=HOME); g.wait_for_timeout(1500); save(Image.open(io.BytesIO(g.screenshot())), 'home')
    for pid, share in GOOD.items():
        g.goto(url + 'work/' + pid + '/'); g.add_style_tag(content=WORK); g.wait_for_timeout(900)
        g.evaluate("""async (k) => { const v = document.querySelector('.scr video'), s = document.querySelector('.scr'); v.preload = 'auto'; v.src = document.querySelector('.prj').dataset.film + '.mp4'; await new Promise((ok) => v.addEventListener('loadeddata', ok, { once: true })); v.currentTime = v.duration * k; await new Promise((ok) => v.addEventListener('seeked', ok, { once: true })); s.classList.add('live'); document.querySelector('.pp').remove(); }""", share)
        g.wait_for_timeout(400); save(Image.open(io.BytesIO(g.screenshot())), pid)
    b.close()
