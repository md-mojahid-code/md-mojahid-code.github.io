"""Shoots a film, picture by picture.

  python3 render.py desk [--wide] [--sheet 24 | --still 3.2,9] [--from 2 --to 5] [--out file]     without --sheet or --still a master is written

If the film runs a real program, a real mouse moves over it and clicks, and the program's clock is stepped together with the film.
"""
import argparse, base64, json, os, queue, subprocess, sys, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import cv2, numpy as np
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, '..', '..'); NM = os.path.join(SITE, 'node_modules'); OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
FPS, SAMPLES, SHUTTER = 60, 9, 0.8


class Serve(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?')[0]; return os.path.join(NM, p[4:]) if p.startswith('/nm/') else os.path.join(SITE, p[1:]) if p.startswith('/assets/') else super().translate_path(path)
    def log_message(self, *a): pass


a = argparse.ArgumentParser(); a.add_argument('film'); a.add_argument('--tall', action='store_true'); a.add_argument('--fast', action='store_true'); a.add_argument('--still'); a.add_argument('--sheet', type=int); a.add_argument('--cols', type=int, default=8); a.add_argument('--out'); a.add_argument('--from', dest='t0', type=float, default=0); a.add_argument('--to', dest='t1', type=float); a.add_argument('--size', type=float, default=0.3); a.add_argument('--blur', type=int, default=SAMPLES); a = a.parse_args()
srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Serve, directory=HERE)); threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{srv.server_port}'
CLOCK = open(os.path.join(HERE, 'clock.js')).read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--font-render-hinting=none', '--disable-lcd-text', '--disable-gpu-vsync', '--disable-frame-rate-limit']); W, H = (1080, 1350) if a.tall else (1920, 1080); page = b.new_page(viewport={'width': W, 'height': H})
    page.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and print('page:', m.text[:500], file=sys.stderr)); page.on('pageerror', lambda e: print('page error:', str(e)[:500], file=sys.stderr))
    page.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(content_type='text/css', body=f"@font-face{{font-family:Inter;src:url({base}/nm/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2) format('woff2');font-weight:100 900}}")); page.route('https://fonts.gstatic.com/**', lambda r: r.abort())
    page.add_init_script('if(/app\\.html/.test(location.href)){' + CLOCK + '}')
    page.goto(f'{base}/studio.html?film={a.film}' + ('&tall=1' if a.tall else '')); page.wait_for_function('window.READY||window.BROKEN', timeout=90000)
    if page.evaluate('window.BROKEN||""'): print(page.evaluate('window.BROKEN')); sys.exit(1)
    info = page.evaluate('READY'); cdp = page.context.new_cdp_session(page); prog = next((f for f in page.frames if 'app.html' in f.url), None)
    tick = lambda n=1: [prog.evaluate('__tick(%f)' % (1000 / FPS)) for _ in range(n)] if prog else None
    shot = lambda: cv2.imdecode(np.frombuffer(base64.b64decode(cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 97, 'optimizeForSpeed': True} if a.fast else {'format': 'png', 'optimizeForSpeed': True})['data']), np.uint8), cv2.IMREAD_COLOR)

    def moment(t, draw=True):
        s = page.evaluate('t=>STUDIO.seek(t)', t); n = 0
        while s.get('wait'):                    # the program is not that far yet: the film stands still until it is
            n += 1
            if n > 150: raise RuntimeError(f'{t:.2f}s: ' + s['wait'])
            time.sleep(0.06); tick(); s = page.evaluate('t=>STUDIO.seek(t)', t)
        if n: print(f'waited {n} times at {t:.2f}s', flush=True)
        if prog:
            if s['move']: page.mouse.move(*s['move'])
            for x in s['press']: (page.mouse.down if x == 'down' else page.mouse.up)()
            if s['press'] and not draw: time.sleep(0.12)
            tick()
        if not draw: return None
        img = shot(); rel = page.evaluate('([t,d,n])=>STUDIO.relative(t,d,n)', [t, SHUTTER / FPS, a.blur])
        if not rel: return img
        acc = np.zeros(img.shape, np.float32)
        for q, tx, ty in rel: cv2.accumulate(cv2.warpAffine(img, np.float32([[q, 0, tx], [0, q, ty]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), acc)
        return np.clip(acc / len(rel) + 0.5, 0, 255).astype(np.uint8)

    if prog:
        for _ in range(40): tick(3); time.sleep(0.02)
    total = int(round(info['dur'] * FPS)); print(json.dumps({x: info[x] for x in ('dur', 'beat', 'beats', 'app')}))
    if a.sheet or a.still:
        t0, t1 = a.t0, a.t1 or info['dur']; want = [float(x) for x in a.still.split(',')] if a.still else [t0 + (t1 - t0) * (i + 0.5) / a.sheet for i in range(a.sheet)]; at = {int(round(t * FPS)): t for t in want}; got = []
        for i in range(max(at) + 1):
            if prog or i in at: x = moment(i / FPS, i in at)
            if i in at: got.append((at[i], x))
        if a.still and not a.sheet and a.size >= 1:
            for t, x in got: cv2.imwrite(f"{a.out or OUT + '/still'}_{t:g}.png", x)
        else:
            w, h = int(W * a.size), int(H * a.size); cols = min(a.cols, len(got)); rows = -(-len(got) // cols); o = np.full((rows * (h + 26), cols * (w + 8), 3), 255, np.uint8)
            for n, (t, x) in enumerate(got):
                y, z = (n // cols) * (h + 26), (n % cols) * (w + 8); o[y + 22:y + 22 + h, z:z + w] = cv2.resize(x, (w, h), interpolation=cv2.INTER_AREA); cv2.putText(o, f'{t:.2f}', (z + 2, y + 16), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1, cv2.LINE_AA)
            cv2.imwrite(a.out or f'{OUT}/sheet_{a.film}.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 88]); print(o.shape)
    else:
        out = a.out or f"{OUT}/{a.film}{'_t' if a.tall else ''}.mp4"; n0, n1 = int(a.t0 * FPS), int((a.t1 or info['dur']) * FPS); q = queue.Queue(8)
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_inp+bicubic', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
        def feed():
            while (x := q.get()) is not None: ff.stdin.write(x.tobytes())
            ff.stdin.close()
        th = threading.Thread(target=feed); th.start(); s = time.time()
        for i in range(n1):
            x = moment(i / FPS, i >= n0)
            if x is not None: q.put(x)
            if i % 120 == 119: print(f'{i + 1}/{total} pictures, {(time.time() - s) / (i + 1) * 1000:.0f} ms each', flush=True)
        q.put(None); th.join(); ff.wait(); print(out, round(os.path.getsize(out) / 1e6, 1), 'MB', round(time.time() - s), 's')
    json.dump(page.evaluate('STUDIO.report()'), open(f"{OUT}/{a.film}{'_t' if a.tall else ''}.json", 'w')); b.close()
