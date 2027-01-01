"""The noises, all made from arithmetic: nothing recorded. Each gives back an array (n,) or (n, 2) whose peak is about 1."""
import numpy as np
from scipy.signal import butter, sosfilt, stft, istft
SR = 48000; TAU = 2 * np.pi
def T(d): return np.arange(int(d * SR)) / SR
def N(d, s): return np.random.default_rng(s).standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def nz(x): p = np.abs(x).max(); return x / p if p > 0 else x
def env(t, *p): return np.interp(t, p[0::2], p[1::2])
def fade(x, a=.002, b=.01):
    x = x.copy(); i, j = max(1, int(a * SR)), max(1, int(b * SR)); w = np.linspace(0, 1, i), np.linspace(1, 0, j)
    if x.ndim == 2: w = w[0][:, None], w[1][:, None]
    x[:i] *= w[0]; x[-j:] *= w[1]; return x
def modes(d, fs, ds, am, s=0): # struck things: each a handful of ringing partials
    t = T(d); r = np.random.default_rng(s); return sum(a * np.sin(TAU * f * t + r.uniform(0, TAU)) * np.exp(-6.9 * t / q) for f, q, a in zip(fs, ds, am))
def sweep(d, f0, f1, oct=.8, s=0, curve=1): # noise whose colour slides from one place to another
    x = N(d + .1, s); f, tt, S = stft(x, SR, nperseg=1024, noverlap=768); u = np.clip(tt / d, 0, 1) ** curve; fc = f0 * (f1 / f0) ** u; L = np.log2(np.maximum(f, 20))[:, None]
    _, y = istft(S * np.exp(-.5 * ((L - np.log2(fc)[None, :]) / (oct / 2)) ** 2), SR, nperseg=1024, noverlap=768); return y[:int(d * SR)]
def glide(fr): return np.sin(TAU * np.cumsum(fr) / SR)
def mix(d, *parts): # (time, sound, gain) laid on one strip
    out = np.zeros(int(d * SR))
    for t, x, g in parts:
        i = int(t * SR); x = x[:max(0, len(out) - i)]; out[i:i + len(x)] += x * g
    return out

# ---- out of doors
def chirp(kind, r): # one bird's phrase
    b = r.uniform(.9, 1.1)
    if kind == 0: # a warbler's run of falling notes
        out = []; f = 4300 * b
        for i in range(r.integers(4, 8)):
            d = r.uniform(.045, .075); t = T(d); out += [glide(f * (1.18 - .36 * t / d)) * np.sin(np.pi * t / d) ** .7, np.zeros(int(r.uniform(.02, .035) * SR))]; f *= r.uniform(.93, .985)
        return np.concatenate(out)
    if kind == 1: # two notes, high then low: a tit
        out = []
        for i in range(r.integers(2, 4)):
            for f, d in ((4650 * b, .11), (3500 * b, .13)): t = T(d); out += [(np.sin(TAU * f * t) + .12 * np.sin(TAU * 2 * f * t)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5, np.zeros(int(.035 * SR))]
        return np.concatenate(out)
    if kind == 2: # a blackbird: slow, round, low
        out = []
        for i in range(r.integers(3, 6)):
            d = r.uniform(.1, .24); t = T(d); f = r.choice([1750, 1960, 2200, 2350, 2640]) * b; out += [(glide(f * (1 + r.uniform(-.1, .1) * np.sin(np.pi * t / d)) ) + .08 * glide(2 * f * np.ones(len(t)))) * np.sin(np.pi * t / d) ** .6, np.zeros(int(r.uniform(.03, .09) * SR))]
        t = T(.18); return np.concatenate(out + [.5 * glide(4800 * b + 900 * np.sin(TAU * 31 * t)) * np.sin(np.pi * t / .18)])
    if kind == 3: # a trill
        d = r.uniform(.35, .6); t = T(d); return glide(5200 * b + 700 * np.sin(TAU * 24 * t)) * (.55 + .45 * np.sin(TAU * 24 * t + 1)) * np.sin(np.pi * t / d) ** .5
    d = .07; t = T(d); return glide(3900 * b * (1 + .5 * (t / d) ** 2)) * np.sin(np.pi * t / d)
def birds(d, rate=1.3, s=1, kinds=(0, 1, 2, 2, 3, 4)):
    r = np.random.default_rng(s); out = np.zeros((int((d + 2) * SR), 2)); t = r.uniform(0, .5 / rate)
    while t < d:
        c = chirp(int(r.choice(kinds)), r); far = r.uniform(.25, 1); p = r.uniform(-.9, .9); i = int(t * SR); c = lp(c, 3500 + 8000 * far) * far; n = min(len(c), len(out) - i); g = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4); out[i:i + n, 0] += c[:n] * g[0]; out[i:i + n, 1] += c[:n] * g[1]; t += r.exponential(1 / rate) + .08
    return out[:int(d * SR)]
def breeze(d, s=2):
    t = T(d); out = []
    for c in (0, 1):
        slow = .55 + .25 * np.sin(TAU * .17 * t + c + s) + .2 * np.sin(TAU * .31 * t + 2 * c + s * 2); out.append(bp(N(d, s * 10 + c), 180, 900, 1) * slow + .28 * bp(N(d, s * 10 + c + 5), 1800, 5200, 1) * slow ** 2)
    return nz(np.stack(out, 1))
def crickets(d, s=3):
    t = T(d); out = np.zeros((len(t), 2))
    for i, (f, per, ph, p) in enumerate(((4450, .62, .1, -.6), (4720, .71, .33, .7), (4210, .55, .05, .1))):
        u = (t + ph) % per; on = (u < .13) * np.clip(np.sin(TAU * 27 * u), 0, 1) ** .7; x = np.sin(TAU * f * t) * on; out[:, 0] += x * np.cos((p + 1) * np.pi / 4); out[:, 1] += x * np.sin((p + 1) * np.pi / 4)
    return nz(out)
def rustle(d, s=4): # leaves
    t = T(d); x = hp(N(d, s), 2200) * np.abs(lp(N(d, s + 1), 14)) ** 1.5; return nz(x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5)
def rootpush(d, s=5): # something growing fast: earth, then leaves
    return nz(1.2 * nz(sweep(d, 120, 1500, 1.6, s, .8)) * env(T(d), 0, 0, d * .35, 1, d, .2) + .5 * np.concatenate([np.zeros(int(d * .25 * SR)), rustle(d * .75, s)])[:int(d * SR)])

# ---- the town arrives
def roller(d, s=6):
    t = T(d); fire = 11.5; u = (t * fire) % 1; put = np.exp(-u * 7) * np.sin(TAU * 62 * u / fire * 3.1); body = lp(N(d, s), 160) * 3 + .55 * bp(N(d, s + 1), 240, 900, 1) * (.6 + .4 * np.sin(TAU * fire * t))
    crunch = bp(N(d, s + 2), 900, 3200, 1) * np.clip(np.abs(lp(N(d, s + 3), 30)) * 9 - .5, 0, 2); return nz(put * 1.1 + body * .5 + crunch * .16)
def chuff(s=7): t = T(.22); return nz(bp(N(.22, s), 300, 2400, 1) * env(t, 0, 0, .012, 1, .22, 0) ** 1.4)
def slam(w=1., s=8): # a wall coming down
    d = .9; t = T(d); f = 38 + 95 * np.exp(-t * 22); x = glide(f) * np.exp(-t * 6.5 / w) * 1.3 + lp(N(d, s), 480) * np.exp(-t * 19) * 2.2 + bp(N(d, s + 1), 700, 2600, 1) * np.exp(-t * 38) * .8 + .25 * lp(N(d, s + 2), 260) * np.exp(-t * 5); return nz(fade(np.tanh(x * 1.2), .0005, .05))
def thunk(f=70, s=9): d = .35; t = T(d); return nz(fade(glide(f * (1 + .9 * np.exp(-t * 45))) * np.exp(-t * 17) + lp(N(d, s), 900) * np.exp(-t * 60) * .7, .0005))
def whoosh(d, f0=300, f1=1800, s=10, peak=.8): t = T(d); return nz(sweep(d, f0, f1, 1.2, s) * env(t, 0, 0, d * peak, 1, d, 0) ** 1.6)

# ---- indoors
def tick(hi=1, s=11): d = .06; return nz(fade(modes(d, [2350 if hi else 1780, 3900 if hi else 3050, 5600], [.03, .018, .01], [1, .6, .3], s) + hp(N(d, s), 3000) * np.exp(-T(d) * 900) * .4, .0003))
def switch(s=12): return mix(.09, (0, nz(hp(N(.02, s), 1800) * np.exp(-T(.02) * 420)), .7), (.028, nz(modes(.05, [1450, 2900, 4300], [.02, .014, .01], [1, .7, .4], s)), 1.))
def scurry(d, rate=19, s=13): # small claws on a hard floor
    r = np.random.default_rng(s); out = np.zeros(int(d * SR)); t = 0
    while t < d - .03: k = bp(N(.016, r.integers(1e6)), 2600, 7000, 1) * np.exp(-T(.016) * 380); i = int(t * SR); out[i:i + len(k)] += nz(k) * r.uniform(.5, 1); t += 1 / rate * r.uniform(.75, 1.25)
    return out
def squeak(up=1, s=14): d = .11; t = T(d); f = 2500 * (1.5 ** (t / d if up else 1 - t / d)); return nz((glide(f) + .35 * glide(2 * f) + .15 * glide(3 * f)) * np.sin(np.pi * t / d) ** .6)
def stamp(s=15): # a label going on: the click of the machine, then the slap
    return nz(mix(.3, (0, nz(modes(.04, [2100, 3350, 5200], [.02, .015, .01], [1, .8, .5], s)), .45), (.045, nz(bp(N(.09, s), 500, 4200, 1) * np.exp(-T(.09) * 62)), 1.), (.045, nz(glide(95 + 130 * np.exp(-T(.2) * 40)) * np.exp(-T(.2) * 26)), .95)))
def wings(d, rate=13, s=16): t = T(d); u = (t * rate) % 1; return nz(bp(N(d, s), 350, 2600, 1) * np.sin(np.pi * u) ** 3 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .4)
def glassknock(s=17): d = .5; t = T(d); return nz(fade(modes(d, [410, 1120, 2240, 3480, 5100], [.16, .2, .13, .09, .05], [1, .75, .5, .3, .15], s) + lp(N(d, s), 1200) * np.exp(-t * 75) * .9, .0004))
def squeegee(d, s=18): # a slow slide down a window pane
    t = T(d); u = t / d; f = 1180 * 2 ** (-.95 * u) * (1 + .035 * np.sin(TAU * 7.5 * t + np.sin(TAU * 1.9 * t))); x = glide(f) + .5 * glide(2 * f) + .3 * glide(3 * f) + .12 * glide(5 * f); return nz(x * (.5 + .5 * np.sin(TAU * 8.7 * t) ** 2) * env(t, 0, 0, .06, 1, d * .8, .7, d, 0))
def brush(d=.2, s=19, f=2600): t = T(d); return nz(bp(N(d, s), f * .55, f * 2.3, 1) * np.sin(np.pi * t / d) ** 1.3 * (1 + .25 * np.sign(np.sin(TAU * 95 * t))))
def lid(s=20): # the tin lid of a bin
    d = .8; t = T(d); return nz(fade(modes(d, [412, 655, 1030, 1490, 2120, 2890, 3760, 5200], [.55, .42, .5, .33, .27, .2, .14, .1], [.8, .6, 1, .75, .6, .45, .3, .2], s) + bp(N(d, s), 900, 5000, 1) * np.exp(-t * 55) * 1.1, .0004))
def pop(f=420, s=21): d = .09; t = T(d); return nz(fade(glide(f * (1 + 1.1 * (t / d) ** .7)) * np.exp(-t * 42) + .12 * hp(N(d, s), 2500) * np.exp(-t * 500), .0008))
def pat(s=22): d = .07; return nz(lp(N(d, s), 620) * np.exp(-T(d) * 55))
def shoe(s=23): d = .06; return nz(bp(N(d, s), 260, 1700, 1) * np.exp(-T(d) * 75) + .6 * glide(110 * np.ones(int(d * SR))) * np.exp(-T(d) * 60))
def scribble(d, rate=10, s=24): t = T(d); w = np.abs(np.sin(np.pi * rate * t + 1.4 * np.sin(TAU * 1.3 * t))); return nz(bp(N(d, s), 1700, 6400, 1) * w ** 1.4 * env(t, 0, 0, .03, 1, d - .05, .9, d, 0))
def creak(d=.3, f=240, s=25): t = T(d); fr = f * (1 + .35 * t / d); u = np.cumsum(fr * .33) / SR % 1; return nz(bp(np.exp(-u * 16) - .2, 380, 2600, 1) * np.sin(np.pi * t / d) ** .7)

# ---- more
def flap(s=26): d = .14; t = T(d); return nz(bp(N(d, s), 260, 1900, 1) * env(t, 0, 0, .01, 1, .05, .35, .07, .7, d, 0))
def boing(f=165, d=.75, s=27): t = T(d); fr = f * (1 + .28 * np.sin(TAU * 9.5 * t * (1 + .25 * t)) * np.exp(-t * 3.4)); x = glide(fr) + .7 * glide(2.01 * fr) + .5 * glide(3.02 * fr) + .3 * glide(4.05 * fr) + .2 * glide(5.1 * fr); return nz(x * np.exp(-t * 5.2) * env(t, 0, 0, .004, 1, d, 1))
def letter(s=28): d = .1; t = T(d); return nz(bp(N(d, s), 1900, 7800, 1) * env(t, 0, 0, .008, 1, .03, .35, .05, .6, d, 0) ** 1.3)
def carton(w=1., s=29): # a cardboard box landing
    d = .28; t = T(d); return nz(fade(glide((120 / w) * (1 + .5 * np.exp(-t * 50))) * np.exp(-t * 24) + bp(N(d, s), 180, 1100, 1) * np.exp(-t * 40) * 1.5 + .2 * bp(N(d, s + 1), 1400, 4200, 1) * np.exp(-t * 30), .0005))
def car(d, s=30): t = T(d); f = 43.; u = t * f; x = np.sin(TAU * u) + .8 * np.sin(TAU * 2 * u + .6) + .55 * np.sin(TAU * 3 * u + 1.1) + .35 * np.sin(TAU * 4.5 * u) + .25 * np.sin(TAU * 6 * u); return nz(lp(x * (1 + .3 * np.sin(TAU * 11 * t)) + .5 * lp(N(d, s), 700), 1100) + .22 * bp(N(d, s + 1), 700, 2600, 1))
def horn(d=.14): t = T(d); x = sum(np.sign(np.sin(TAU * f * t)) * a for f, a in ((392, .6), (494, .5))); return nz(fade(bp(x, 350, 2600, 1), .006, .02))
def sizzle(d, s=31): r = np.random.default_rng(s); t = T(d); x = hp(N(d, s), 3600) * (.5 + .5 * np.abs(lp(N(d, s + 1), 40)) * 8); sp = np.zeros(len(t)); [sp.__setitem__(slice(i, i + 90), r.uniform(.5, 1.) * r.choice([-1, 1]) * np.exp(-np.arange(90) / 16)) for i in r.integers(0, len(t) - 100, int(70 * d))]; return nz(nz(x) * .55 + hp(sp, 1500) * .9)
def plap(s=32): d = .13; t = T(d); return nz(bp(N(d, s), 260, 2100, 1) * np.exp(-t * 58) + .7 * glide(170 + 100 * np.exp(-t * 60)) * np.exp(-t * 40))
def clank(s=33, k=1.): d = .16; return nz(fade(modes(d, [520 * k, 1290 * k, 2070 * k, 3330 * k], [.07, .09, .05, .03], [1, .7, .5, .3], s) + lp(N(d, s), 900) * np.exp(-T(d) * 70) * .9, .0004))
def sofa(d=1., s=34): t = T(d); return nz(bp(N(d, s), 220, 1500, 1) * env(t, 0, 0, .05, 1, .3, .5, d, 0) ** 1.3 + .6 * nz(lp(N(d, s + 1), 200)) * np.exp(-t * 8))
def clatter(s=35): # a broom handle falling over
    def rod(k, g): return nz(modes(.16, [610 * k, 1480 * k, 2710 * k, 4050 * k], [.08, .06, .04, .02], [1, .8, .5, .3], s) + bp(N(.16, s), 700, 3800, 1) * np.exp(-T(.16) * 110) * .6) * g
    return nz(mix(.75, (0, rod(1, 1), 1), (.115, rod(1.07, .6), 1), (.2, rod(.96, .42), 1), (.262, rod(1.1, .26), 1), (.305, rod(1.02, .16), 1), (.335, rod(1.05, .1), 1), (0, pat(s), .6)))
def grind(d, s=36): # stone on stone, rising
    t = T(d); rough = .55 + .45 * np.abs(lp(N(d, s + 1), 22)) * 9; x = lp(N(d, s), 210) * 3.2 + bp(N(d, s + 2), 260, 1300, 1) * rough * 1.1; x += .6 * glide(46 + 9 * t / d); return nz(np.tanh(nz(x) * 1.6) * env(t, 0, 0, .12, 1, d * .82, .8, d, 0))
def clink(s=37): return nz(modes(1.1, [2610, 2655, 5480, 7350], [.9, .8, .4, .2], [1, .7, .35, .15], s))
def rocket(d, s=38): t = T(d); return nz(sweep(d, 420, 1500, 2.2, s) * env(t, 0, 0, d * .12, 1, d * .5, .6, d, 0))
def oof(): d = .26; t = T(d); f = 300 * 2 ** (-.9 * t / d); return nz(lp(sum(glide(h * f) / h for h in range(1, 9)), 1100) * np.sin(np.pi * np.clip(t / d, 0, 1) ** .6) + 0)
def hum50(d, s=39): t = T(d); return nz(np.sin(TAU * 100 * t) + .5 * np.sin(TAU * 200 * t + .4) + .32 * np.sin(TAU * 300 * t + 1) + .2 * np.sin(TAU * 400 * t) + .5 * nz(lp(N(d, s), 240)))
def puff(s=40): t = T(.3); return nz(bp(N(.3, s), 400, 3000, 1) * env(t, 0, 0, .02, 1, .3, 0) ** 2)
def slide(f0, f1, d, s=41): # a swanee whistle
    t = T(d); u = .5 - .5 * np.cos(np.pi * np.clip(t / d, 0, 1)); f = f0 * (f1 / f0) ** u * (1 + .008 * np.sin(TAU * 6.3 * t)); return nz((glide(f) + .1 * glide(2 * f) + .05 * glide(3 * f) + .025 * bp(N(d, s), 900, 4000, 1)) * env(t, 0, 0, .03, 1, d - .05, .85, d, 0))
