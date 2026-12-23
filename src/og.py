"""Draws the pictures that show when a link is shared: python3 src/og.py http://127.0.0.1:8103 (needs Playwright and the site running there)"""
import os, subprocess, sys, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'assets', 'og'); BASE = sys.argv[1]
get = lambda code: json.loads(subprocess.run(['node', '--input-type=module', '-e', code], cwd=HERE, capture_output=True, text=True, check=True).stdout)
projects = get("import {PROJECTS} from './content.mjs';import {ART} from './art.mjs';console.log(JSON.stringify(PROJECTS.map(p=>({id:p.id,title:p.title,lead:p.lead,result:p.result,art:ART[p.id]||''}))))")
CSS = """@font-face{font-family:N;src:url(/assets/fonts/newsreader.woff2);font-weight:400 500}@font-face{font-family:I;src:url(/assets/fonts/inter.woff2);font-weight:400 600}
:root{--blue:#1d3fc7;--paper:#fbf1e1;--card:#fff8ec;--mute:#5a6283}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#fbf1e1;color:#12204f;font-family:I;overflow:hidden;position:relative}
h1{font:400 92px/.98 N;letter-spacing:-.022em;margin:0;text-wrap:balance}p{margin:0}.by{display:flex;align-items:center;gap:16px;font-size:25px;font-weight:500}.by img{width:60px;height:60px;border-radius:50%;box-shadow:0 0 0 3px #fbf1e1,0 0 0 5px #12204f}.by span{color:#5a6283;font-weight:400}
.hatch{position:absolute;left:0;right:0;bottom:0;height:22px;border-top:1px solid #e6d6bb;background:repeating-linear-gradient(-45deg,transparent 0 9px,#ead9bc 9px 10.5px)}"""
home = f"""<style>{CSS}.pl{{position:absolute;inset:0 0 auto 0;height:250px;overflow:hidden;border-bottom:1px solid #e6d6bb}}.pl img{{width:100%;height:120%;object-fit:cover;object-position:22% 50%}}.b{{position:absolute;left:64px;right:64px;top:286px}}</style>
<div class="pl"><img src="/assets/parley.jpg"></div><div class="b"><h1>I close the books,<br>then automate the close.</h1><div class="by" style="margin-top:34px"><img src="/assets/av-loop-first.webp"><div>Md Mojahid<br><span>Record to Report and finance automation</span></div></div></div><div class="hatch"></div>"""


def project(p):
    pic = ('<img class="s" src="/assets/work/ic-invoice-desk-1600.webp">' if p['id'] == 'ic-invoice-desk' else f'<div class="a">{p["art"]}</div>')
    size = 92 if len(p['title']) < 16 else 78 if len(p['title']) < 24 else 66
    return f"""<style>{CSS}.t{{position:absolute;left:64px;top:64px;width:520px}}h1{{font-size:{size}px}}.l{{font:400 30px/1.35 N;color:#5a6283;margin-top:24px}}.r{{font:500 30px/1.3 N;color:#1d3fc7;margin-top:22px}}.by{{position:absolute;left:64px;bottom:56px}}.s{{position:absolute;left:640px;top:74px;width:900px;border-radius:16px 0 0 0;border:1px solid #d5c6aa;box-shadow:0 40px 70px -30px rgba(8,26,85,.5)}}.a{{position:absolute;left:640px;right:0;top:0;bottom:22px;background:#fff8ec;border-left:1px solid #e6d6bb;display:grid;place-items:center}}.a svg{{width:530px;height:auto}}</style>
<div class="t"><h1>{p['title']}</h1><p class="l">{p['lead']}</p><p class="r">{p['result']}</p></div>{pic}<div class="by"><img src="/assets/av-loop-first.webp"><div>Md Mojahid<br><span>md-mojahid-code.github.io</span></div></div><div class="hatch"></div>"""


os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(); page = b.new_page(viewport={'width': 1200, 'height': 630})
    page.goto(BASE + '/404.html')
    for name, body in [('home', home)] + [(p['id'], project(p)) for p in projects]:
        page.evaluate('h=>{document.documentElement.innerHTML="<head></head><body>"+h+"</body>"}', body)
        page.evaluate('document.fonts.ready'); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)
        page.screenshot(path=os.path.join(OUT, name + '.jpg'), type='jpeg', quality=84)
        print(name, os.path.getsize(os.path.join(OUT, name + '.jpg')) // 1024, 'KB')
    b.close()
