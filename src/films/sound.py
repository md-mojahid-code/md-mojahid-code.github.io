"""Makes the sound of a film from its event list: a beat of its own, and every click, key and landing exactly where the picture has it.

  python3 src/films/sound.py <film>.json <style> <out.wav>       styles: sap, desk, bank, close

Everything is synthesised here, no samples and no borrowed music. The arrangement follows the film: a slow, muffled beat with a ticking
clock while the work is done by hand, a break under every title, the full groove once the tool works, and a bright end. Things that land
play notes of the chord that sounds at that moment, so the clicks belong to the music. The last bar leads back into the first.
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(7)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def fade(x, a=0.002, r=0.004):
    n, m = max(1, int(a * SR)), max(1, int(r * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x


# ---------- drums ----------
def kick(deep=48, top=128, d=0.34, soft=0.0):
    t = tt(d); f = deep + (top - deep) * np.exp(-t / 0.028); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.115)
    x += filt(noise(d), 'low', 2600) * np.exp(-t / 0.004) * 0.22 * (1 - soft); return fade(np.tanh(x * 1.5) / 1.1, 0.001, 0.03)

def snap(tone=1750, d=0.2):
    t = tt(d); n = filt(noise(d), 'band', [1100, 5200]); e = np.zeros_like(t)
    for k, a in ((0, 0.5), (0.011, 0.7), (0.021, 1)): e += np.where(t >= k, a * np.exp(-np.maximum(t - k, 0) / (0.006 if a < 1 else 0.05)), 0)
    return fade(n * e * 0.75 + np.sin(2 * np.pi * tone * t) * np.exp(-t / 0.012) * 0.25, 0.0005, 0.02)

def rim(f=820, d=0.09):
    t = tt(d); return fade((np.sin(2 * np.pi * f * t) * np.exp(-t / 0.011) + 0.6 * np.sin(2 * np.pi * f * 2.41 * t) * np.exp(-t / 0.006) + 0.25 * filt(noise(d), 'high', 2500) * np.exp(-t / 0.004)) * 0.8, 0.0005, 0.01)

def hat(d=0.055, bright=7600, open_=False):
    d = 0.24 if open_ else d; t = tt(d); return fade(filt(noise(d), 'high', bright, 4) * np.exp(-t / (0.07 if open_ else 0.014)), 0.0008, 0.01)

def shaker(d=0.1):
    t = tt(d); return fade(filt(noise(d), 'band', [5200, 9800]) * np.sin(np.pi * np.minimum(t / 0.075, 1)) ** 2, 0.004, 0.02)

def clock(hi):
    d = 0.07; t = tt(d); f = 2100 if hi else 1580; return fade((np.sin(2 * np.pi * f * t) * np.exp(-t / 0.009) + 0.45 * np.sin(2 * np.pi * f * 1.51 * t) * np.exp(-t / 0.005)) * 0.8, 0.0004, 0.01)


# ---------- notes ----------
def keys(m, d=1.6, vel=1.0):                 # an electric piano: a soft tone with a bell on top of it
    t = tt(d); f = hz(m); i = 1.35 * vel * np.exp(-t / 0.32) + 0.28; x = np.sin(2 * np.pi * f * t + i * np.sin(2 * np.pi * f * t)) * np.exp(-t / (0.85 if m < 60 else 0.6))
    x += 0.16 * vel * np.sin(2 * np.pi * f * 7.01 * t) * np.exp(-t / 0.06); return fade(x * (1 + 0.1 * np.sin(2 * np.pi * 5.1 * t)), 0.004, 0.08)

def mallet(m, d=0.5, wood=0.5):              # a marimba
    t = tt(d); f = hz(m); return fade(np.sin(2 * np.pi * f * t) * np.exp(-t / (0.17 * (72 / m) ** 2)) + wood * 0.42 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.032) + 0.1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.01), 0.0015, 0.03)

def pluck(m, d=0.42):                        # a short synth string
    t = tt(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (5 + 7 * k)) for k in range(1, 7)); return fade(x * 0.8, 0.002, 0.04)

def bass(m, d, grit=0.25):
    t = tt(d); f = hz(m); x = np.sin(2 * np.pi * f * t) + 0.32 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.25) + grit * 0.3 * np.sin(6 * np.pi * f * t) * np.exp(-t / 0.12); return fade(np.tanh(x * 1.1) * np.exp(-t / (d * 1.5)), 0.006, min(0.06, d / 3))

def pad(ms, d, cut=900):
    t = tt(d); L = np.zeros_like(t); R = np.zeros_like(t)
    for m in ms:
        for c, p in ((-0.07, 0.25), (0.0, 0.5), (0.08, 0.75)):
            f = hz(m + c); ph = rng.uniform(0, 6.28); w = sum(np.sin(2 * np.pi * f * k * t + ph * k) / k for k in range(1, 9)); L += w * (1 - p); R += w * p
    a = np.minimum(t / min(0.5, d * 0.3), 1) * np.minimum((d - t) / min(0.5, d * 0.3), 1); return np.stack([filt(L, 'low', cut) * a, filt(R, 'low', cut) * a]) / (len(ms) * 2.2)


# ---------- the room ----------
def room(d=1.5, dark=4200):
    t = tt(d); ir = [filt(filt(noise(d), 'low', dark), 'high', 240) * np.exp(-t / (d / 5.2)) for _ in range(2)]; ir = np.stack(ir); ir[:, :int(0.011 * SR)] *= 0.15; return ir / np.sqrt((ir ** 2).sum(1, keepdims=True))


class Track:
    def __init__(s, dur): s.n = int(round(dur * SR)); s.x = np.zeros((2, s.n + SR * 4))
    def put(s, w, at, g=1.0, pan=0.0):
        i = int(round(at * SR)); w = np.asarray(w)
        if i < 0: w = w[..., -i:]; i = 0
        if w.ndim == 1: a = (pan + 1) * np.pi / 4; w = np.stack([w * np.cos(a), w * np.sin(a)]) * 1.2
        e = min(i + w.shape[1], s.x.shape[1]); s.x[:, i:e] += w[:, :e - i] * g
    def loop(s):                              # what rings on after the end belongs to the beginning: the film has no seam
        o = s.x[:, :s.n].copy(); tail = s.x[:, s.n:]; o[:, :tail.shape[1]] += tail[:, :o.shape[1]]; return o


# ---------- one style per film: chords (root, notes), feel, colour ----------
STYLES = {
    # crisp and dry, a typewriter that found a groove. D minor to F major
    'sap': dict(hand=[(38, [57, 60, 64, 65]), (38, [57, 60, 64, 65]), (45, [55, 61, 64, 67])], tool=[(34, [57, 60, 62, 65]), (36, [55, 60, 62, 64]), (33, [55, 60, 64, 67]), (38, [57, 60, 64, 65])], end=[(41, [57, 60, 64, 67]), (36, [55, 60, 62, 65])], kick=[0, 1, 2, 3], snap=[1, 3], bass=[(0, 0.7, 0), (0.75, 0.2, 12), (1.5, 0.4, 0), (2.5, 0.35, 7), (3.25, 0.3, 12)], stab=[(0, 1), (1.5, 0.7), (2.75, 0.8)], hats=2, swing=0.0, voice='pluck', lead='pluck'),
    # warm and rolling. A minor to C major
    'desk': dict(hand=[(33, [55, 60, 64, 71]), (33, [55, 60, 64, 71]), (40, [56, 62, 65, 71])], tool=[(41, [57, 60, 64, 67]), (43, [57, 59, 62, 64]), (40, [55, 59, 62, 67]), (33, [55, 60, 64, 71])], end=[(36, [55, 59, 62, 64]), (43, [57, 60, 62, 65])], kick=[0, 1.75, 2, 3.5], snap=[1, 3], bass=[(0, 0.9, 0), (1.75, 0.25, 0), (2, 0.6, 0), (3, 0.3, 7), (3.5, 0.4, 12)], stab=[(0, 1), (0.75, 0.6), (2.5, 0.75)], hats=2, swing=0.12, voice='keys', lead='mallet'),
    # wooden and light, marimbas that sort themselves. E minor to G major
    'bank': dict(hand=[(40, [55, 59, 62, 66]), (40, [55, 59, 62, 66]), (35, [57, 61, 63, 66])], tool=[(36, [55, 59, 62, 64]), (38, [57, 60, 62, 66]), (35, [57, 59, 62, 66]), (40, [55, 59, 62, 66])], end=[(43, [55, 59, 62, 66]), (38, [57, 60, 64, 66])], kick=[0, 1.5, 2, 3], snap=[1, 3], bass=[(0, 0.5, 0), (0.75, 0.3, 0), (1.5, 0.4, 7), (2.5, 0.5, 0), (3.5, 0.3, 12)], stab=[(0.5, 0.7), (1.25, 0.6), (2.5, 0.7), (3.25, 0.5)], hats=4, swing=0.08, voice='mallet', lead='mallet'),
    # deep and calm, four to the floor. G minor to B flat major
    'close': dict(hand=[(31, [55, 58, 62, 69]), (31, [55, 58, 62, 69]), (38, [54, 60, 62, 69])], tool=[(39, [55, 58, 62, 65]), (41, [57, 60, 62, 67]), (38, [57, 60, 62, 65]), (31, [55, 58, 62, 69])], end=[(34, [57, 60, 62, 65]), (41, [57, 60, 63, 67])], kick=[0, 1, 2, 3], snap=[1, 3], bass=[(0.5, 0.35, 0), (1.5, 0.35, 0), (2.5, 0.35, 12), (3.5, 0.35, 0)], stab=[(0.75, 0.8), (2.25, 0.7)], hats=2, swing=0.05, voice='keys', lead='pluck'),
}


def make(film, style):
    S, B, dur, ev = STYLES[style], film['beat'], film['dur'], film['events']; N = int(round(dur / B)); bar = 4; b = lambda n: n * B
    ch = film['chapters']; titles = [e['at'] - 0.04 for e in ev if e['kind'] == 'title']; soft = [(e['at'], min(dur, e['at'] + e['d'])) for e in ev if e['kind'] == 'blur']; by = [e['at'] for e in ev if e['kind'] == 'tool']; hand_end = b(int(round(by[0] / B))) if by else b(int(np.ceil(soft[0][1] / B))); end_at = b(int(round(ch[-1]['t'] / B)))
    # beats that lie under a title card: the drums breathe there
    quiet = lambda t: any(a - 1e-3 <= t < z - 1e-3 for a, z in soft[1:] if abs(a - end_at) > B)
    part = lambda t: 'hand' if t < hand_end - 1e-3 else 'end' if t >= end_at - 1e-3 else 'tool'
    k0 = int(round(hand_end / B)); k1 = int(round(end_at / B))
    def chord(t):
        n = int(np.floor(t / B + 1e-3)); p = part(t)
        if n >= N: n = 0; p = 'hand'
        i = (n // bar) if p == 'hand' else (n - k0) // bar if p == 'tool' else (n - k1) // bar; c = S[p]; return c[min(i, len(c) - 1)] if p == 'hand' else c[i % len(c)]
    drum, muffled, music, fx, wet = (Track(dur) for _ in range(5)); kicks = []; voice = dict(keys=keys, mallet=mallet, pluck=pluck)[S['voice']]; lead = dict(mallet=mallet, pluck=pluck)[S['lead']]
    sw = lambda s: S['swing'] * B * 0.5 if int(round(s * 4)) % 2 else 0.0

    # drums
    K, K2 = kick(), kick(44, 92, 0.3, 1); SN, RM = snap(), rim()
    for n in range(N):
        t = b(n); p = part(t); q = quiet(t); beat = (n - k1) % bar if p == 'end' else n % bar
        if p == 'hand':
            if beat in (0, 2) and not q: muffled.put(K2, t, 0.78); kicks.append((t, 0.5))
            if t > 0.05 or True: drum.put(clock(n % 2 == 0), t, 0.3 if q else 0.42, -0.25); drum.put(clock(False), t + B / 2, 0.14, 0.25)
            if beat == 3 and not q: muffled.put(SN, t, 0.7)
            continue
        if q:
            if any(abs(t - a) < 0.02 for a in titles): drum.put(K, t, 0.75); kicks.append((t, 0.8))
            else: drum.put(RM, t, 0.4, 0.2)
            for h in (0.5,): drum.put(hat(), t + h * B, 0.16, 0.3)
            continue
        for s in S['kick']:
            if int(s) == beat: a = t + (s - beat) * B + sw(s); drum.put(K, a, 0.88); kicks.append((a, 1))
        if beat in S['snap']: drum.put(SN, t, 0.72 * 1.5, 0.05); wet.put(SN, t, 0.3); drum.put(RM, t, 0.36 * 1.5, -0.15)
        for h in range(S['hats'] * (2 if p == 'end' else 1)):
            s = (h + 0.5) / S['hats'] if S['hats'] < 4 and p != 'end' else h / (S['hats'] * (2 if p == 'end' else 1)); drum.put(hat(), t + s * B + sw(beat + s), (0.4 if abs(s - 0.5) < 0.01 else 0.22) * 1.5 * rng.uniform(0.85, 1.1), rng.uniform(0.15, 0.4))
        for h in range(4): drum.put(shaker(), t + h * B / 4 + sw(h / 4), (0.24, 0.1, 0.18, 0.1)[h] * 1.5, -0.35)
        if beat == 3 and rng.random() < 0.5: drum.put(hat(open_=True), t + B / 2 + sw(0.5), 0.2, 0.3)

    # chords, bass, a soft bed
    for n in range(0, N):
        t = b(n); p = part(t); root, notes = chord(t); start = n == 0 or n == k0 or n == k1 or ((n - (k0 if p == 'tool' else k1 if p == 'end' else 0)) % bar == 0); beat = (n - (k0 if p == 'tool' else k1 if p == 'end' else 0)) % bar
        if start:
            left = min(bar, N - n, *(x - n for x in (k0, k1) if x > n)) * B; w = pad(notes, left + 0.35, 900 if p == 'hand' else 1500 if p == 'tool' else 2200); (muffled if p == 'hand' else music).put(w, t, 0.4 if p == 'hand' else 0.46 if p == 'tool' else 0.62)
            if p == 'hand': [muffled.put(keys(m, 2.2, 0.5), t + i * 0.02, 0.3, (-0.3, 0.3, -0.1, 0.1)[i % 4]) for i, m in enumerate(notes)]
        if p == 'hand':
            if beat == 0: muffled.put(bass(root, B * 1.7, 0.5), t, 0.46)
            continue
        if quiet(t): continue
        for s, d, up in S['bass']:
            if int(s) == beat: music.put(bass(root + up if root + up < 50 else root + up - 12, d * B, 0.6), t + (s - beat) * B + sw(s), 0.4)
        for s, v in S['stab']:
            if int(s) == beat:
                for i, m in enumerate(notes): w = voice(m + (12 if S['voice'] == 'mallet' else 0), 1.1) if S['voice'] != 'keys' else voice(m, 1.4, v); music.put(w, t + (s - beat) * B + sw(s) + i * 0.006, (0.36 if S['voice'] == 'keys' else 0.44) * v, (-0.45, 0.45, -0.15, 0.2)[i % 4]); wet.put(w, t + (s - beat) * B + sw(s), 0.13 * v)
        if p == 'end':                            # the bright end: the chord runs up and down in sixteenths
            up = sorted(notes) + [notes[0] + 12, notes[2] + 12]; seq = [0, 2, 4, 1, 3, 5, 2, 4]
            for h in range(4): m = up[seq[(beat * 4 + h) % 8]] + 12; w = lead(m); music.put(w, t + h * B / 4 + sw(h / 4), 0.25, (-0.5, 0.5)[h % 2]); wet.put(w, t + h * B / 4, 0.16)

    # what the picture does
    def click(up=False):
        d = 0.03; t = tt(d); x = filt(noise(d), 'band', [1500, 7000]) * np.exp(-t / 0.0016) * 0.8
        for f, a, c in ((1900, 0.5, 0.0045), (3300, 0.4, 0.003), (5600, 0.25, 0.002), (420, 0.45, 0.006)): x += a * np.sin(2 * np.pi * f * (1.13 if up else 1) * t) * np.exp(-t / c)
        return fade(x, 0.0002, 0.006)
    def tap():
        d = 0.045; t = tt(d); v = rng.uniform(0.9, 1.12); x = filt(noise(d), 'band', [1300 * v, 5200 * v]) * np.exp(-t / 0.0028) * 0.7 + 0.5 * np.sin(2 * np.pi * 265 * v * t) * np.exp(-t / 0.01) + 0.18 * np.sin(2 * np.pi * 2350 * v * t) * np.exp(-t / 0.003); return fade(x, 0.0003, 0.01)
    def whoosh(d, lo, hi, peak=0.7):
        n = noise(d); t = np.linspace(0, 1, len(n)); a, c = filt(n, 'band', [lo, lo * 2.2]), filt(n, 'band', [hi, min(hi * 2.2, 20000)]); e = np.where(t < peak, (t / peak) ** 2.4, ((1 - t) / (1 - peak)) ** 1.8); return (a * (1 - t) + c * t) * e
    scale = lambda t, i: sorted(chord(t)[1])[i % 4] + 12 * (1 + i // 4); steps = 0
    for e in ev:
        t, k = e['at'], e['kind']
        if k == 'click': fx.put(click(), t, 0.8); fx.put(click(True), t + 0.085, 0.46); wet.put(click(), t, 0.05)
        elif k == 'keys':
            n = e['n']; m = min(n, int(e['d'] * 17) + 2); u = (np.arange(m) + 0.5) / max(m, 1); u = u ** (0.62 if e.get('rush') else 1)
            for x in u: fx.put(tap(), t + x * e['d'] + rng.uniform(-0.008, 0.008), rng.uniform(0.5, 0.85) * (0.8 if e.get('rush') else 1.7 if n > 50 * e['d'] else 1), rng.uniform(-0.25, 0.25))
        elif k == 'title':
            fx.put(lead(scale(t, 1)), t, 0.36, -0.1); fx.put(lead(scale(t, 3)), t + B / 4, 0.3, 0.15); wet.put(lead(scale(t, 3)), t, 0.3)
        elif k == 'cut':
            if t > 0.2: fx.put(whoosh(0.26, 500, 2600, 0.86), t - 0.225, 0.3 if e.get('soft') else 0.42)
        elif k == 'move': fx.put(whoosh(e['d'] * 0.95, 340, 1700 if e.get('up') else 900, 0.45), t, 0.34)
        elif k == 'blur' and t > 0.1: fx.put(whoosh(0.5, 1500, 260, 0.3), t, 0.3)
        elif k == 'scroll':
            fx.put(whoosh(e['d'], 700, 1500, 0.5), t, 0.2)
            for j in range(9): fx.put(hat(0.03, 5200), t + e['d'] * (0.12 + 0.76 * j / 8), 0.13 * np.sin(np.pi * (j + 0.7) / 9.4), 0.2)
        elif k == 'pop': fx.put(mallet(scale(t, 2), 0.3, 0.2), t, 0.36); fx.put(whoosh(0.16, 900, 2600, 0.3), t, 0.16)
        elif k in ('row', 'land'):
            i = e.get('i', steps); steps += 1; w = lead(scale(t, i % 7 if k == 'row' else (0, 2, 1, 3, 2, 4)[i % 6])); fx.put(w, t, 0.42 if k == 'land' else 0.38, (-0.3, 0.3)[i % 2]); wet.put(w, t, 0.08)
            if k == 'land': fx.put(tap(), t, 0.2)
        elif k == 'paper': d = 0.62; w = whoosh(d, 620, 3400, 0.62); u = np.arange(len(w)) / SR; fx.put(w * (0.7 + 0.3 * np.sin(2 * np.pi * (13 * u + 9 * u * u))), t - 0.22, 0.5, 0.5 * (e.get('x', 0.5) - 0.5))
        elif k == 'pen': fx.put(whoosh(0.15, 2600, 4800, 0.35), t, 0.2)
        elif k == 'right': fx.put(mallet(scale(t, 4)), t, 0.46, -0.1); fx.put(mallet(scale(t, 6)), t + 0.085, 0.5, 0.12); wet.put(mallet(scale(t, 6)), t + 0.085, 0.36)
        elif k == 'wrong':
            r = chord(t)[0] + 24
            for j in (0, 0.13): x = tt(0.2); fx.put(fade((np.sin(2 * np.pi * hz(r - 1) * x) + 0.7 * np.sin(2 * np.pi * hz(r - 6) * x)) * np.exp(-x / 0.05), 0.003, 0.03), t + j, 0.42)
        elif k == 'count':
            m = max(6, int(e['d'] * 20))
            for j in range(m): x = tt(0.02); fx.put(fade(np.sin(2 * np.pi * (1300 + 900 * j / m) * x) * np.exp(-x / 0.004), 0.0004, 0.005), t + e['d'] * (j + 0.5) / m, 0.11, 0.2)
        elif k == 'stream':
            for j in range(0, e['n'], 2): fx.put(tap(), t + j * e['step'], 0.11, rng.uniform(-0.2, 0.2))

    # mix: the beat makes room for the kick, the hand part sounds as if it came from the next room
    n = drum.n; duck = np.ones(n + SR * 4)
    for a, g in kicks: i = int(a * SR); m = int(0.26 * SR); e = min(i + m, len(duck)); duck[i:e] = np.minimum(duck[i:e], 1 - 0.5 * g * np.exp(-np.arange(m)[:e - i] / (0.085 * SR)))
    mu = muffled.x; mu = np.stack([filt(mu[0], 'low', 1250, 2), filt(mu[1], 'low', 1250, 2)]); music.x *= duck; IR = room(); wx = np.stack([fftconvolve(wet.x[i], IR[i])[:wet.x.shape[1]] for i in range(2)]); wet.x = wx
    music.x += mu * 1.7; band = drum.loop() * 0.85 + music.loop() * 0.45
    # when the picture goes out of focus, so does the music: as if a door were pulled to
    t = np.arange(band.shape[1]) / SR; a = np.zeros_like(t); ease = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    for p, z in soft:
        if abs(p - end_at) <= B: continue
        a = np.maximum(a, np.minimum(ease((t - p) / 0.3) if p > 0.05 else 1, 1 - ease((t - z) / 0.4) if z < dur - 0.05 else 1))
    far = np.stack([filt(o, 'low', 520, 2) for o in band]) * 1.35; band = band * (1 - a) + far * a
    out = band + fx.loop() * 0.95 + wet.loop() * 0.5
    out = np.stack([filt(o, 'high', 32) for o in out]); rms = np.sqrt((out ** 2).mean()); out *= 10 ** (-19.5 / 20) / rms; out = np.tanh(out * 1.05) / 1.05; pk = np.abs(out).max(); out *= min(1, 0.84 / pk)
    n = int(0.003 * SR); r = np.linspace(0, 1, n); out[:, :n] *= r; out[:, -n:] *= r[::-1]; return out      # no click where the loop closes


if __name__ == '__main__':
    from scipy.io import wavfile
    film = json.load(open(sys.argv[1])); x = make(film, sys.argv[2]); wavfile.write(sys.argv[3], SR, (x.T * 32767).astype(np.int16)); print(sys.argv[3], round(x.shape[1] / SR, 3), 's  rms %.1f dB  peak %.2f' % (20 * np.log10(np.sqrt((x ** 2).mean())), np.abs(x).max()))
