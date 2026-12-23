"""Shoots a film frame by frame and encodes it.

  python3 src/films/render.py desk tall [--still 3.2,9 | --sheet 24] [--out file]     writes a master, encode.sh makes the web files

The page only knows one moment at a time, so the result has exactly 60 even frames a second on any machine. The scenery
and the windows are shot apart: while the camera moves, the windows of a frame are the average of twelve moments inside
it (the motion blur of a real camera) and the scenery behind them stands still, which also keeps the files small.
Needs: playwright, opencv-python, numpy, ffmpeg, and node_modules with gsap and @fontsource-variable/inter.
"""
import argparse, base64, json, os, queue, subprocess, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import cv2, numpy as np
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
NM = os.environ.get('NODE_MODULES', os.path.join(SITE, 'node_modules')); FPS, SAMPLES, SHUTTER = 60, 12, 0.8


class Serve(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?')[0]
        return os.path.join(NM, p[4:]) if p.startswith('/nm/') else super().translate_path(path)

    def log_message(self, *a): pass


def main():
    a = argparse.ArgumentParser(); a.add_argument('film'); a.add_argument('format', choices=['tall', 'wide']); a.add_argument('--still'); a.add_argument('--sheet', type=int); a.add_argument('--out'); a.add_argument('--crf', default='9'); a.add_argument('--preset', default='veryfast'); a.add_argument('--from', dest='t0', type=float, default=0); a.add_argument('--to', dest='t1', type=float); a = a.parse_args()
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Serve, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    w, h = (864, 1080) if a.format == 'tall' else (1600, 900)
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--font-render-hinting=none', '--disable-lcd-text', '--disable-gpu-vsync', '--disable-frame-rate-limit']); page = b.new_page(viewport={'width': w, 'height': h})
        page.on('console', lambda m: m.type == 'error' and print('page:', m.text[:600], file=sys.stderr)); page.on('pageerror', lambda e: print('page:', str(e)[:600], file=sys.stderr))
        page.goto(f'http://127.0.0.1:{srv.server_port}/src/films/stage.html?film={a.film}&f={a.format}'); page.wait_for_function('window.READY||window.BROKEN', timeout=60000)
        if page.evaluate('window.BROKEN||""'): print(page.evaluate('window.BROKEN')); sys.exit(1)
        info = page.evaluate('READY'); cdp = page.context.new_cdp_session(page); cap = info['cap']
        shot = lambda: cdp.send('Page.captureScreenshot', {'format': 'png', 'optimizeForSpeed': True})['data']
        read = lambda s: cv2.imdecode(np.frombuffer(base64.b64decode(s), np.uint8), cv2.IMREAD_UNCHANGED)
        cdp.send('Emulation.setDefaultBackgroundColorOverride', {'color': {'r': 0, 'g': 0, 'b': 0, 'a': 0}}); sunny = info['sunny']
        shines = lambda t: any(x - 0.02 <= t <= y + 0.05 for x, y in sunny)

        def scenery(): page.evaluate("FILM.layer('behind')"); s = shot(); page.evaluate("FILM.layer('front')"); return read(s)[..., :3]

        def finish(img, rel, back):
            if img.shape[2] == 3: return img
            al = img[..., 3]
            if not rel:
                m = cv2.merge([al, al, al]); return cv2.add(cv2.multiply(img[..., :3], m, scale=1 / 255), cv2.multiply(back, 255 - m, scale=1 / 255))
            f = img.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; zone = f[cap:]; acc = np.zeros(zone.shape, np.float32)
            for q, tx, ty in rel: cv2.accumulate(cv2.warpAffine(zone, np.float32([[q, 0, tx], [0, q, ty]]), (zone.shape[1], zone.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), acc)
            f[cap:] = acc / len(rel); return np.clip(f[..., :3] + back.astype(np.float32) * (1 - f[..., 3:] / 255) + 0.5, 0, 255).astype(np.uint8)

        def moment(t): page.evaluate('t=>FILM.seek(t)', t); back = scenery(); return finish(read(shot()), page.evaluate('([t,d,n])=>FILM.relative(t,d,n)', [t, SHUTTER / FPS, SAMPLES]), back)

        if a.still or a.sheet:
            times = [float(x) for x in a.still.split(',')] if a.still else [info['dur'] * (i + 0.5) / a.sheet for i in range(a.sheet)]
            shots = [moment(t) for t in sorted(times)]
            if a.still and not a.sheet:
                for t, s in zip(sorted(times), shots): cv2.imwrite((a.out or '/tmp/still') + f'_{t:g}.png', s)
            else:
                cols = 8 if a.format == 'tall' else 5; k = 0.36 if a.format == 'tall' else 0.32; small = [cv2.resize(s, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) for s in shots]
                for s, t in zip(small, sorted(times)): cv2.putText(s, f'{t:.1f}', (6, s.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 3); cv2.putText(s, f'{t:.1f}', (6, s.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 1)
                while len(small) % cols: small.append(np.full_like(small[0], 128))
                cv2.imwrite(a.out or '/tmp/sheet.jpg', np.vstack([np.hstack(small[i:i + cols]) for i in range(0, len(small), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 90])
            print(json.dumps({'dur': info['dur'], 'chapters': info['chapters']})); return

        n0, n1 = round(a.t0 * FPS), round((a.t1 or info['dur']) * FPS); moving = info['spans']; out = a.out or f'/tmp/{a.film}-{a.format}.mp4'; part = out[:-4] + '.part.mp4'
        keys = ','.join(f"{c['t']:.3f}" for c in info['chapters'])
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', a.preset, '-tune', 'animation', '-profile:v', 'high', '-crf', a.crf, '-g', '180', '-force_key_frames', keys, '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', '-an', part], stdin=subprocess.PIPE)
        q = queue.Queue(24)

        def work():
            last = None
            while (job := q.get()) is not None:
                if job[0] is not None: last = finish(read(job[0]), job[1], job[2]).tobytes()
                enc.stdin.write(last)
        th = threading.Thread(target=work); th.start(); drawn = 0; page.evaluate('FILM.seek(0)'); back = scenery()
        still = lambda t: not any(x - 0.034 <= t <= y + 0.034 for x, y in moving)
        for i in range(n0, n1):
            t = i / FPS
            if i > n0 and still(t) and still(t - 1 / FPS): q.put((None, None, None)); continue
            page.evaluate('t=>FILM.seek(t)', t)
            if shines(t): back = scenery()
            s = shot(); q.put((s, page.evaluate('([t,d,n])=>FILM.relative(t,d,n)', [t, SHUTTER / FPS, SAMPLES]), back)); drawn += 1
        q.put(None); th.join(); enc.stdin.close()
        if enc.wait(): sys.exit('encoder stopped')
        os.replace(part, out); print(json.dumps({'file': out, 'kb': os.path.getsize(out) // 1024, 'seconds': (n1 - n0) / FPS, 'drawn': drawn, 'of': n1 - n0})); json.dump({'dur': info['dur'], 'chapters': info['chapters']}, open(out[:-4] + '.json', 'w'))


main()
