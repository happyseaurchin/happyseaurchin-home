"""The band: notes placed in time, tuned, levelled and given a room. Loudness by the broadcast curve (BS.1770)."""
import os, sys, tarfile, urllib.request, warnings; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); warnings.filterwarnings('ignore')
import numpy as np, subprocess
from scipy.signal import fftconvolve, butter, sosfilt, lfilter
from inst import Sfz, Fluid, m, SR, WORK
import noises as nz
SOLO = None; LEN = 3449 / 30; dB = lambda d: 10 ** (d / 20); R = np.random.default_rng(11); R0 = R.bit_generator.state
def kw(x): x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], x, axis=0)
def lufs(x): return -.691 + 10 * np.log10(np.mean((kw(x) ** 2).sum(1)) + 1e-12)
def loud(x, win=.2): # the loudest fifth of a second, as the ear weighs it
    k = (kw(x) ** 2).sum(1) if x.ndim == 2 else 2 * kw(x) ** 2; w = int(win * SR); c = np.concatenate([[0], np.cumsum(k)]); return np.sqrt((c[w:] - c[:-w]).max() / w + 1e-12) if len(k) > w else np.sqrt(k.sum() / w + 1e-12)
def cents(a, k): # how far off its note a recording is
    x = a.mean(1); i = int(.1 * SR) if len(x) > .5 * SR else int(.02 * SR); w = x[i:i + int(.45 * SR)]; w = w * np.hanning(len(w)); S = np.abs(np.fft.rfft(w, 2 ** 18)); fr = np.fft.rfftfreq(2 ** 18, 1 / SR); near = 440 * 2 ** ((k - 69) / 12); c = near * 2 ** (np.arange(-70, 71) / 1200); v = [sum(np.interp(f * h, fr, S) / h ** .3 for h in range(1, 6)) for f in c]; return float(np.arange(-70, 71)[int(np.argmax(v))])
_p = {}
def prep(I, k, vel): # one recording made ready: in tune, its start found, its loudness known
    a = I.raw(k, vel); key = (I.name, round(k, 3), len(a), float(a[len(a) // 7, 0]))
    if key not in _p:
        c = cents(a, k); c = 0 if abs(c) < 4 or abs(c) > 62 else c
        if c: n = int(len(a) * 2 ** (c / 1200)); pos = np.linspace(0, len(a) - 1, n); a = np.stack([np.interp(pos, np.arange(len(a)), a[:, j]) for j in (0, 1)], 1)
        e = np.sqrt(np.convolve((a ** 2).mean(1), np.ones(240) / 240, 'same')); p = e[:SR].max(); on = int(np.argmax(e > p * (.22 if 'Sus' in I.name else .3))); _p[key] = (a, on, .1 / loud(a[:int(1.6 * SR)], .35 if 'Sus' in I.name else .16))
    return _p[key]
def room(t60, pre, seed, n=None, bright=1.): # a room's answer: noise dying away, the top faster than the bottom
    d = max(t60) * 1.15; N = int(d * SR); r = np.random.default_rng(seed); out = np.zeros((N + int(pre * SR), 2)); t = np.arange(N) / SR
    for (lo, hi), q in zip(((60, 250), (250, 1000), (1000, 3500), (3500, 11000)), t60):
        for c in (0, 1): out[int(pre * SR):, c] += sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), r.standard_normal(N)) * np.exp(-6.9 * t / q) * (bright if lo > 3000 else 1)
    at = int(pre * SR); out[at:at + 400] *= np.linspace(0, 1, 400)[:, None]; return out / np.sqrt((out ** 2).sum(0)).mean()
HALL = room((2.3, 2.2, 1.7, 1.0), .022, 5); OPEN = room((1.5, 1.7, 1.5, 1.0), .034, 6, bright=1.2); BOX = room((.22, .2, .16, .1), .004, 7)
def side(x, pan, width=1.):
    if x.ndim == 1: return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.1
    mid, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * width; return np.stack([(mid + s) * np.cos((pan + 1) * np.pi / 4), (mid - s) * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
class Sec:
    """A stretch of the film with its own air. Everything in it, echoes too, stops at t1 over `fin` seconds."""
    def __init__(s, t0, t1, fin=.03, hall=HALL): s.t0, s.t1, s.fin, s.hall = t0 - .6, t1, fin, hall; n = int((t1 - s.t0 + .1) * SR); s.d, s.w, s.b = (np.zeros((n, 2)) for _ in range(3)); s.log = []
    def put(s, x, t, g=0., pan=0., wet=-99, box=-99, width=1.):
        x = side(x, pan, width) * dB(g); i = int(round((t - s.t0) * SR))
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), len(s.d) - i)
        if n <= 0: return
        s.d[i:i + n] += x[:n]
        if wet > -90: s.w[i:i + n] += x[:n] * dB(wet)
        if box > -90: s.b[i:i + n] += x[:n] * dB(box)
    def note(s, I, k, t, dur=None, g=-6., pan=0., wet=-99, box=-99, vel=70, rel=.09, att=0., bend=None, width=.7, lazy=.005, human=True):
        if SOLO is not None and I.name not in SOLO: return
        k = m(k); a, on, n = prep(I, k, vel); sus = 'Sus' in I.name; lead = min(on, int(.12 * SR)) if sus else on; x = a[max(0, on - lead):]
        if sus and on > .12 * SR: x = a[on - int(.12 * SR):]
        if bend is not None: L = int((dur + rel + .2) * SR) if dur else len(x); tt = np.arange(L) / SR - lead / SR; pos = np.cumsum(2 ** (np.array([bend(u) for u in tt[::240]]).repeat(240)[:L] / 12)); pos = pos[pos < len(x) - 1]; x = np.stack([np.interp(pos, np.arange(len(x)), x[:, j]) for j in (0, 1)], 1)
        if dur: L = min(len(x), lead + int((dur + rel) * SR)); x = x[:L].copy(); r0 = lead + int(dur * SR); x[r0:] *= np.exp(-4.6 * np.arange(max(0, L - r0)) / max(1, rel * SR))[:, None]; f = min(len(x), 480); x[-f:] *= np.linspace(1, 0, f)[:, None]
        else: x = x.copy()
        q = int(max(att, .0015) * SR); q = min(q, len(x)); x[:q] *= np.linspace(0, 1, q)[:, None]
        j = R.normal(0, .004) if human else 0; v = R.normal(0, .5) if human else 0; s.put(x * n * 10, t - lead / SR + j + lazy, g - 20 + v, pan, wet, box, width); s.log.append((round(t, 3), I.name, k, dur))
    def line(s, I, t, e, notes, g=-6., leg=1.0, **kw): # "F#5:3 E5:2 D5 r:2": a letter, and how many of the small beats it lasts; ! leans on it, , lets it go
        for w in notes.split():
            n, _, l = w.partition(':'); l = float(l or 1); d = g
            while n[-1] in '!,': d += 2.2 if n[-1] == '!' else -2.5; n = n[:-1]
            if n != 'r': s.note(I, n, t, l * e * leg, d, **kw)
            t += l * e
        return t
    def out(s):
        x = s.d.copy()
        for w, ir in ((s.w, s.hall), (s.b, BOX)):
            if np.abs(w).max() > 0: x += np.stack([fftconvolve(w[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
        e = len(x); k = int((s.t1 - s.t0) * SR); f = max(1, int(s.fin * SR)); g = np.ones(e); g[max(0, k - f):k] = np.linspace(1, 0, f) ** 1.3 if k - f >= 0 else 0; g[k:] = 0; return x * g[:, None], s.t0
class Reel: # the whole strip
    def __init__(s): s.x = np.zeros((int((LEN + 1) * SR), 2))
    def lay(s, x, t0, g=0.):
        i = int(round(t0 * SR))
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), len(s.x) - i); s.x[i:i + n] += x[:n] * dB(g)
PACK = {'g': ('game-sound-effects', '0.2.6', 'public/sounds/%s.mp3'), 'm': ('media-cut-workbench-sounds-sfx', '0.1.0', 'audio/%s.wav'), 'f': ('@fastmotion/sfx', '0.7.0', 'sounds/%s.flac')}; _f = {}
def pack(k): # the public-domain noises come in three npm packages: fetched once, and only unpacked
    n, v, sub = PACK[k]; d = f'{WORK}/found/{k}'
    if not os.path.isdir(d + '/package'):
        os.makedirs(d, exist_ok=True); p = d + '.tgz'; urllib.request.urlretrieve(f"https://registry.npmjs.org/{n}/-/{n.split('/')[-1]}-{v}.tgz", p)
        with tarfile.open(p) as t: t.extractall(d, filter='data')
        os.remove(p)
    return f'{d}/package/{sub}'
def found(name, a=0., b=None, rate=1.): # a recorded noise, from its own start, at a known loudness
    key = (name, a, b, rate)
    if key not in _f:
        p = pack(name[0]) % name[2:]
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(int(SR / rate)), '-f', 'f32le', '-'], capture_output=True).stdout; x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
        if a == 0.: e = np.abs(x).max(1); x = x[max(0, int(np.argmax(e > e.max() * .08)) - 60):]
        else: x = x[int(a / rate * SR):]
        if b: x = x[:int(b * SR)].copy(); f = min(len(x), int(.03 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
        _f[key] = x / loud(x, .12) * .1
    return _f[key]
def even(x): return x / loud(x if x.ndim == 2 else np.stack([x, x], 1), .12) * .1 # my own noises, at the same known loudness
