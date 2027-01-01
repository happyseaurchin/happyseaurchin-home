"""The tune. Four notes, A B D F#: 'Once there was room.' The rooms take them away one at a time; the baby keeps asking the first three;
the fourth comes back when the wall lifts. In the open it swings in six; indoors it has been squared off to four."""
from band import *
import json
vp, ap, cp, bp = (Sfz(x) for x in ('ViolinEnsPizz', 'ViolaEnsPizz', 'CelloEnsPizz', 'ContrabassPizz'))
hp, mr, cl, cs, bs, bl, fl, fs, gk = (Sfz(x) for x in ('Harp', 'Marimba', 'ClarinetSus', 'ClarinetStac', 'BassoonStac', 'BassoonSus', 'FluteSusVib', 'FluteStac', 'Glockenspiel'))
vn, va, vc = (Sfz(x) for x in ('ViolinEnsSusVib', 'ViolaEnsSusVib', 'CelloEnsSusVib'))
gt, ce, ep, vb, ab, rc = (Fluid(x) for x in ('acoustic_guitar_nylon', 'celesta', 'electric_piano_1', 'vibraphone', 'acoustic_bass', 'recorder'))
TIMES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'times.json')))
def hz(k): return 440 * 2 ** ((m(k) - 69) / 12)
def bleep(k, d=.1, soft=0, up=0): # the robot's voice
    t = nz.T(d + .03); u = np.clip(t / d, 0, 1); f = hz(k) * 2 ** (up * np.clip((u - .3) / .6, 0, 1) ** 1.5 / 12); p = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(h * p) / h ** (1.9 if soft else 1.25) for h in (1, 3, 5, 7) if h * hz(k) < 9000) + .25 * np.sin(2 * p); return x * np.interp(t, [0, .005, d, d + .03], [0, 1, .75, 0])
def gliss(s, I, ks, t0, t1, g0, g1, curve=1., **kw):
    for i, k in enumerate(ks): u = i / (len(ks) - 1); s.note(I, k, t0 + (t1 - t0) * u ** curve, None, g0 + (g1 - g0) * u, **kw)
def strings(s, t, d, notes, g, att=.35, rel=.4, wet=-7): # low to high across the three sections
    for k in notes.split(): k0 = m(k); I, p = (vc, .35) if k0 < 52 else (va, .12) if k0 < 63 else (vn, -.35); s.note(I, k, t, d, g, p, wet=wet, vel=50, rel=rel, att=att, lazy=-.02)
def strum(s, t, ch, g, d=.5, down=True, gap=.011, pan=-.28, wet=-13):
    c = ch.split(); c = c if down else c[::-1][:3]
    for i, k in enumerate(c): s.note(gt, k, t + i * gap, d, g - (0 if i else -1.5) - i * .4, pan, wet=wet, rel=.14, human=False)
PENT = [62, 64, 66, 69, 71]; scale = lambda a, b: [o * 12 + p for o in range(-3, 5) for p in PENT if a <= o * 12 + p <= b]
CH = {'D': 'D3 A3 D4 F#4', 'G': 'G2 D3 G3 B3', 'D/F#': 'F#2 D3 A3 D4', 'A': 'A2 E3 A3 C#4 E4', 'Em': 'E2 B2 G3 D4', 'Bm': 'B2 F#3 B3 D4', 'As': 'A2 E3 A3 D4', 'Gj': 'G2 D3 B3 F#4'}
PAD = {'D': 'D3 A3 F#4', 'G': 'G2 D3 B3 G4', 'D/F#': 'F#2 A3 D4', 'A': 'A2 E3 C#4', 'Em': 'E2 B3 G4', 'Bm': 'B2 F#3 D4', 'As': 'A2 E3 D4'}
LOW = {'D': ('D2', 'A2'), 'G': ('G2', 'D2'), 'D/F#': ('F#2', 'A2'), 'A': ('A1', 'E2'), 'Em': ('E2', 'B1'), 'Bm': ('B1', 'F#2'), 'As': ('A1', 'E2')}

def title():
    s = Sec(0, 3.02, .1)
    for t, k in ((.56, 'A4'), (.75, 'B4'), (.94, 'D5')): s.note(vp, k, t, None, -4, box=-8, wet=-15); s.note(mr, k, t, None, -9, box=-8, wet=-15)
    s.note(cl, 'D5', 2.2, .64, -9, .05, box=-8, wet=-16, bend=lambda u: -8.5 * np.clip(u / .6, 0, 1) ** 1.4, rel=.05); return [s]
def forest():
    s = Sec(2.98, 8.1, 1.7, OPEN); e = 1 / 3; s.line(cl, 3.0, e, 'A4 B4 D5 F#5!:3 E5:2 D5 B4:3 D5:2 B4', -3.5, 1.02, pan=-.15, wet=-5); s.line(fl, 4.0, e, 'F#5:3 E5:2 D5 B4:3', -9, 1.02, pan=.2, wet=-4)
    for i, k in enumerate('D3 A3 D4 F#4 D4 A3 D3 A3 D4 F#4 D4 A3 G2 D3 G3 B3 G3 D3'.split()): s.note(gt, k, 2.0 + 1 + i * e, None, -9 + (1.5 if i % 3 == 0 else 0), -.25, wet=-8)
    strings(s, 3.0, 3.1, 'D3 A3 F#4', -11, .5); strings(s, 6.0, 2, 'G2 D3 B3', -11, .3); gliss(s, hp, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 3.98, 4.14, -10, -8, pan=.3, wet=-4); return [s]
def rooms():
    s = Sec(8.2, 13.6, .3)
    for t0, gap, ks, wet in ((8.32, .215, 'A4 B4 D5 F5', -14), (9.5, .2, 'A4 B4 D5', -20), (10.64, .2, 'A4 B4', -99), (11.78, 0, 'A4', -99)): # four notes, three, two, one
        for i, k in enumerate(ks.split()): s.note(vp, k, t0 + i * gap, .22, -4, box=-9, wet=wet, width=.3); s.note(mr, k, t0 + i * gap, .3, -8, box=-9, wet=wet, width=.3); s.note(cp, m(k) - 12, t0 + i * gap, .22, -8, box=-9, width=.3)
    return [s]
def commute():
    s = Sec(13.6, 21.67, .04, OPEN); st = .1222; go = 'D3 A3 F3 A3 D3 A3 E3 A3 D3 A3'.split()
    for i, k in enumerate(go): t = 13.74 + i * st; s.note(cp, k, t, .1, -4 if i % 2 == 0 else -7, .0 + .05 * i - .3, box=-9, width=.3); i % 2 or s.note(bs, m(k) - 12 if i % 4 else 'D2', t, .09, -11, box=-9, width=.3)
    for i, k in enumerate(go[::-1]): t = 17.72 + i * .0995; s.note(cp, k, t, .09, -7 if i % 2 == 0 else -4, .3 - .05 * i, box=-9, width=.3); i % 2 == 0 or s.note(bs, m(k) - 12 if i % 4 != 1 else 'D2', t, .08, -12, box=-9, width=.3)
    for t, k, d, g in ((15.08, 'A4', .26, -10), (15.33, 'B4', .26, -9), (15.58, 'D5', .26, -8), (15.83, 'F#5', 1.0, -7), (16.86, 'D5', .27, -10), (17.12, 'B4', .27, -12), (17.38, 'A4', .3, -14)): s.note(fl, k, t, d, g, -.3 + .6 * (t - 15.08) / 2.4, wet=-2, rel=.12) # the sun knows the whole tune
    for d in range(3):
        b = 18.9 + .92 * d
        for dt, k in ((.03, 'D3'), (.115, 'A3'), (.2, 'D4'), (.715, 'D4'), (.8, 'A3'), (.885, 'D3')): s.note(cp, k, b + dt, .08, -5, box=-9, width=.3)
        s.note(fs, 'F#5', b + .43, .1, -11 - d, .1, wet=-5)
    return [s]
def intruders():
    s = Sec(21.66, 31.37, .04)
    for i in range(8): k = ['A5', 'B5', 'D6'][i % 3]; t = 21.83 + i * .084; p = -.7 + i * .06; s.note(vp, k, t, .07, -8, p, box=-9); s.note(mr, k, t, .1, -11, p, box=-9) # the mouse
    s.note(fs, 'D6', 22.6, .07, -13, -.3, box=-8); s.note(fs, 'D6', 22.72, .07, -13, -.3, box=-8)
    gliss(s, ap, ['D4', 'F4', 'A4', 'C5', 'E5'], 22.78, 23.06, -9, -5, pan=.25, box=-9)
    for i, k in enumerate('D6 B5 A5 F5 D5 B4 A4'.split()): s.note(vp, k, 24.12 + i * .068, .07, -8 - i * .6, -.2 - i * .1, box=-9); s.note(mr, k, 24.12 + i * .068, .1, -12 - i * .6, -.2 - i * .1, box=-9)
    for i, k in enumerate('A5 B5 D6'.split()): s.note(fs, k, 24.86 + i * .19, .1, -8, -.55, wet=-12, box=-9) # the bird
    s.note(cl, 'D5', 25.95, 1.22, -12, -.4, box=-8, bend=lambda u: -13 * np.clip(u / 1.2, 0, 1) ** 1.2 + .25 * np.sin(u * 42), rel=.04)
    for i, k in enumerate('A2 B2 D3'.split()): s.note(bl, k, 27.68 + i * .29, .3, -6, -.3, box=-9, rel=.06); s.note(cp, k, 27.68 + i * .29, .3, -9, -.3, box=-9) # the soil
    for t, a in ((30.2, ('A2', 'A3')), (30.74, ('D2', 'D3'))): [s.note(cp if m(k) > 37 else bp, k, t, .2, -5, box=-9, width=.3) for k in a]
    return [s]
def pot():
    s = Sec(31.36, 34.79, .015); s.line(cl, 31.62, .42, 'A3 B3 D4 F4:3.4', -8, .98, box=-8, wet=-18, width=.3); s.note(cp, 'D3', 32.88, .3, -11, box=-9)
    gliss(s, hp, 'D3 F3 A3 B3 D4 F4 A4 B4 D5 F5 A5 B5 D6'.split(), 33.55, 34.72, -15, -6, .75, wet=-12, box=-10); strings(s, 33.3, 1.6, 'D3 A3 F4', -10, 1.3, .05, -14)
    u = Sec(34.8, 36.27, .05); u.note(bp, 'D2', 35.5, .5, -7, box=-9, width=.3); u.note(cp, 'D3', 35.5, .3, -10, box=-9, width=.3); return [s, u]
def tower():
    s = Sec(36.27, 44.37, .02)
    for t, k in ((36.44, 'A4'), (36.74, 'B4'), (37.05, 'D5'), (37.36, 'A4'), (37.66, 'B4')): s.note(rc, k, t, .17, -8, -.5 + (t - 36.44) * .6, box=-8, rel=.05)
    for t, k, d, b in ((38.76, 'A4', .16, 0), (38.95, 'B4', .16, 0), (39.14, 'D5', .55, 1.6)): s.note(rc, k, t, d, -6, .35, box=-8, wet=-18, rel=.06, bend=(lambda u: 1.6 * np.clip((u - .2) / .33, 0, 1) ** 1.5) if b else None)
    # next door, the same: the same three notes, each in its own box
    for t, p, I, o, g in ((40.1, .6, cs, 0, -12), (40.62, -.7, vp, 0, -12), (41.02, .1, cp, -12, -12), (41.3, .8, fs, 12, -15), (41.52, -.4, bs, -24, -14)):
        for i, k in enumerate(('A4', 'B4', 'D5')): s.note(I, m(k) + o, t + i * .17, .1, g, p, box=-7, width=.2)
    K = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81]
    for t, i, j in TIMES['pots']: d = np.hypot(i, j * .9); k = K[int(np.clip(6 - j, 0, 13))]; s.note(mr if (i + j) % 2 else ap if k < 74 else vp, k, t, .12, -13 - d * 1.1, i * .4, box=-9, width=.2, human=False)
    for t, k, g in ((43.1, 'D2', -9), (43.1, 'D3', -10), (43.62, 'D2', -12)): s.note(bp if m(k) < 40 else cp, k, t, .3, g, box=-9, width=.3)
    return [s]
def tree():
    s = Sec(44.6, 48.82, .3, HALL); gliss(s, hp, scale(50, 88), 44.72, 45.44, -14, -7, .8, pan=.2, wet=-5)
    strings(s, 44.72, 1.78, 'D2 D3 A3 F#4 A4', -7, .62, .2); strings(s, 46.46, 1.1, 'G2 D3 B3 D4 G4', -6.5, .12, .2); strings(s, 47.5, 1.5, 'A2 E3 A3 C#4 G4', -6.5, .12, .2)
    mel = ((44.72, 'A4', .25), (44.96, 'B4', .25), (45.2, 'D5', .25), (45.44, 'F#5', 1.03), (46.46, 'B5', .7), (47.15, 'A5', .36), (47.5, 'G5', .7), (48.2, 'E5', .6))
    for t, k, d in mel: s.note(vn, k, t, d, -5, -.3, wet=-5, vel=90, rel=.14, lazy=-.03); s.note(fl, k, t, d, -6, .15, wet=-5, rel=.1); s.note(cl, m(k) - 12, t, d, -9, .0, wet=-6, rel=.1)
    for t, k in ((45.44, 'D2'), (46.46, 'G2'), (47.5, 'A1')): s.note(bp, k, t, .9, -5, .1, wet=-10)
    for i, k in enumerate('D6 F#6 A6 G6 B6 G6 E6'.split()): s.note(gk, k, 45.5 + i * .34, None, -15, .4, wet=-4)
    return [s]
def bound():
    s = Sec(49.86, 51.97, .04); s.note(bs, 'D2', 49.95, .2, -7, box=-8); s.note(cp, 'D3', 49.95, .2, -9, box=-8); k = [62, 63, 65, 63, 62, 60, 62, 63, 65, 66, 65, 63, 62, 63, 65, 66, 68, 66, 65, 63]
    for i, q in enumerate(k): s.note(ap, q, 50.06 + i * .064, .05, -15 + i * .2, .5 * np.sin(i * .9), box=-8, width=.2)
    s.note(cp, 'A2', 51.42, .15, -8, -.2, box=-8); s.note(cp, 'D2', 51.6, .2, -7, .2, box=-8); return [s]
def robot():
    s = Sec(51.96, 55.8, .04)
    for i in range(7): s.note(ap, 'D4', 52.22 + i * .066, .05, -19 + i * 1.4, .2, box=-8, width=.2)
    for t, ks, gap, g in ((53.0, 'A4 B4 D5', .085, -11), (53.37, 'A5', 0, -14), (53.72, 'D5', 0, -14), (54.02, 'A5', 0, -14), (54.52, 'A4 B4 D5', .075, -11), (54.77, 'A4 B4 D5', .075, -10.5), (55.02, 'A4 B4 D5', .075, -10), (55.27, 'B4 D5 E5', .075, -9.5), (55.52, 'D5 E5 G5', .075, -9)):
        for i, k in enumerate(ks.split()): s.put(even(bleep(k, .06 if gap else .07)), t + i * gap, g, .35, box=-9)
    return [s]
def more():
    s = Sec(55.8, 63.42, .012); N = 'D4 A4 E4 A4 F4 A4 G4 A4 A4 D5 Bb4 D5 C5 E5 D5'.split()
    for i, (t, k) in enumerate(zip(TIMES['mail'], N)): s.note(mr, k, t, .2, -7, -.6 if i % 2 == 0 else .6, box=-9, width=.3); s.note(vp if m(k) > 66 else ap, k, t, .1, -9, -.6 if i % 2 == 0 else .6, box=-9, width=.3)
    q = .105; t0 = 60.63 - 22 * q; fl9 = [74, 76, 77, 79, 81, 82, 84, 86, 88]
    for i in range(40): # the machine: round and round, and then up with the floors
        t = t0 + i * q; f = max(0, (i - 22) // 2); up = 0 if i < 22 else fl9[min(f, 8)] - 74; k = [62, 69, 65, 69][i % 4] + (up if i >= 22 else 0); s.note(mr, k, t, .12, -10 + i * .09, .25 * (-1) ** i, box=-9, width=.3)
        if i % 2 == 0: s.note(bs, [38, 45, 41, 45][i // 2 % 4] + min(up, 12), t, .09, -11 + i * .07, -.15, box=-9, width=.3)
        if i % 4 == 0: s.note(cp, [38, 45][i // 4 % 2] + min(up, 12), t, .2, -7, .1, box=-9, width=.3)
    for f in range(9): t = 60.63 + .21 * f; s.note(vp, fl9[f], t, .16, -7 + f * .35, -.2, box=-9); s.note(gk, fl9[f], t, .3, -15 + f * .3, .3, box=-9); s.note(ap, fl9[f] - 12, t, .16, -10 + f * .35, .2, box=-9)
    return [s]
LB = .4125; L0 = 64.06
def lift(): # what they play while you wait
    s = Sec(64.0, 75.41, .008); bars = [('D2', 'A2', 'F#3 A3 C#4 E4', 'D2', 'A2', 'F#3 A3 C#4 E4'), ('E2', 'B2', 'G3 B3 D4 F#4', 'A1', 'E2', 'G3 C#4 E4 F#4'), ('F#2', 'C#3', 'A3 C#4 E4', 'B1', 'F#2', 'A3 D#4 F#4'), ('E2', 'B2', 'G3 B3 D4 F#4', 'A1', 'E2', 'G3 C#4 F#4')]; prog = [0, 1, 2, 3, 0, 1, 0]
    mel = ['A4 B4 D5 F#5:3 E5 D5', 'E5:3 B4 D5:3 C#5', 'A4 B4 D5 F#5:3 A5 F#5', 'G5:3 F#5 E5:4', 'A4 B4 D5 F#5:3 E5 D5', 'E5:3 B4 D5:3 C#5', 'A4 B4 D5 F#5:3 E5 D5']; h = LB / 2
    for b, c in enumerate(prog):
        r1, f1, c1, r2, f2, c2 = bars[c]; t = L0 + b * 4 * LB
        for o, k, d in ((0, r1, 2.6), (3, f1, .9), (4, r2, 2.6), (7, f2, .9)): s.note(ab, k, t + o * h, d * h, -6 if o in (0, 4) else -9, width=0)
        for o, c_, d in ((0, c1, 1.6), (3, c1, .7), (5, c2, 1.4), (7, c2, .6)): [s.note(ep, k, t + o * h, d * h, -12, width=0, rel=.08) for k in c_.split()]
        s.line(vb, t, h, mel[b], -5, 1.1, width=0, rel=.25)
        for o in range(8): s.put(even(nz.brush(.05, b * 8 + o, 5200)), t + o * h - .01, -21 if o % 2 == 0 else -17)
    x, t0 = s.out(); y = nz.bp(x.mean(1), 260, 4300, 1); w = Sec(64.0, 75.41, .008, BOX); w.put(y * 1.5, t0, 0, 0, box=-5); return [w]
def question():
    s = Sec(76.7, 82.0, 1.0)
    for t, k, d, b in ((77.21, 'A4', .17, 0), (77.41, 'B4', .17, 0), (77.61, 'D5', .5, 1)): s.note(rc, k, t, d, -5, .35, box=-8, wet=-20, rel=.06, bend=(lambda u: 1.6 * np.clip((u - .18) / .3, 0, 1) ** 1.5) if b else None)
    for t, k, d, b in ((78.06, 'A4', .13, 0), (78.23, 'B4', .13, 0), (78.4, 'D5', .34, 1.6)): s.put(even(bleep(k, d, up=b)), t, -11, .1, box=-8)
    return [s]

E6 = 2 * np.pi / 10 / 3; B0 = 95.76 - 15 * E6 # the dancers land on every third of these
def finale():
    s = Sec(79.2, LEN - .01, 1.3, HALL); e = 1 / 3
    strings(s, 79.3, 3.1, 'A2 E3', -16, 1.6, .3, -5); strings(s, 80.9, 1.5, 'A3 D4', -11, 1.1, .3, -5); strings(s, 81.3, 1.1, 'G4', -10, .9, .2, -5)
    gliss(s, hp, [x for x in range(52, 90) if x % 12 in (9, 11, 2, 4)], 81.5, 82.25, -15, -7, .8, pan=.25, wet=-5)
    for I, o, g, p in ((rc, 0, -6, .3), (cl, 0, -7, -.1), (fl, 0, -9, .1)): # the question again, and this time the fourth note
        for i, k in enumerate(('A4', 'B4', 'D5')): s.note(I, k, 81.26 + i * e, .32, g + i, p, wet=-5)
    s.note(rc, 'F#5', 82.26, .95, -6, .3, wet=-4); s.note(fl, 'F#5', 82.26, 1.0, -6, .15, wet=-4); s.note(vn, 'F#5', 82.24, 1.3, -6, -.35, wet=-4, vel=90, rel=.5); strings(s, 82.24, 1.9, 'D2 D3 A3 F#4 A4', -7, .05, .6, -5); s.note(bp, 'D2', 82.26, 1.5, -4, wet=-9)
    for i, k in enumerate('A5 D6 F#6 A6'.split()): s.note(gk, k, 82.28 + i * .11, None, -15, .4, wet=-3)
    s.line(cl, 82.26, e, 'F#5!:3 E5:2 D5 B4:3 D5:2 B4', -4, 1.02, pan=-.15, wet=-6); s.line(fl, 86.26, e, 'A4:3 A4 B4 D5 E5!:3 A4 B4 D5', -5, 1.02, pan=.15, wet=-5); s.line(cl, 86.26, e, 'F#4:3 F#4 G4 B4 A4:3 E4 G4 B4', -11, 1.02, pan=-.15, wet=-6)
    arp = (('D3 A3 D4 F#4 D4 A3', 82.26), ('G2 D3 G3 B3 G3 D3', 84.26), ('F#2 D3 A3 D4 A3 D3', 86.26), ('A2 E3 A3 D4 C#4 A3', 88.26))
    for a, t in arp: [s.note(gt, k, t + i * e, None, -7 + (1.8 if i % 3 == 0 else 0), -.28, wet=-10) for i, k in enumerate(a.split())]
    for k, t in (('G2', 84.26), ('F#2', 86.26), ('A1', 88.26)): s.note(bp, k, t, 1.6, -7, .1, wet=-12)
    strings(s, 84.2, 2.1, 'G2 D3 B3', -14, .6); strings(s, 86.2, 2.1, 'F#2 D3 A3 D4', -12, .4); strings(s, 88.2, 2.1, 'A2 E3 A3', -10.5, .4)
    for a, t in (('D4 F#4 A4 D5', 86.26), ('E4 A4 B4 E5', 88.26)): gliss(s, hp, a.split(), t, t + .14, -13, -11, pan=.3, wet=-5)
    # held
    strings(s, 90.22, 2.2, 'G2 D3 B3 D4 F#4', -9.5, .25, .5); s.note(vn, 'F#5', 90.24, 2.1, -11, -.35, wet=-4, rel=.5); s.note(fl, 'F#5', 90.26, 1.5, -6.5, .15, wet=-4, rel=.4); s.note(cl, 'B4', 90.26, 1.5, -10, -.1, wet=-5, rel=.4); s.note(bp, 'G2', 90.26, 1.6, -6, wet=-10); gliss(s, gt, CH['Gj'].split(), 90.26, 90.4, -7, -8, pan=-.28, wet=-9)
    for i, k in enumerate('D5 F#5 B5 D6 F#6'.split()): s.note(ce, k, 90.5 + i * .21, None, -11 - i * .6, .35, wet=-4)
    # away round the tree: six to the bar, two to a step
    chords = 'D G D/F# As D G As D Em Bm G As D G A D'.split(); q = E6
    s.line(fl, B0 - 3 * q, q, 'A4 B4 D5', -6, .8, pan=.15, wet=-9); s.line(rc, B0 - 3 * q, q, 'A4 B4 D5', -11, .8, pan=.3, wet=-9); s.note(bp, 'A1', B0 - 3 * q, .4, -8, wet=-12)
    A = 'F#5!:3 E5:2 D5 B4:3 D5:2 B4 A4:3 A4 B4 D5 E5!:3 A4 B4 D5 '; A2 = 'F#5!:3 A5:2 F#5 D5:2 E5 D5:2 B4 A4:2 D5 F#5:2 E5 D5!:4 r:2 '; B = 'G5!:3 F#5:2 E5 F#5:3 D5:2 B4 A4 B4 D5 E5!:3 E5:3 A4! B4! D5! '; C = 'F#5!:3 A5:2 F#5 B5!:3 A5:2 F#5 E5:2 F#5 E5:2 C#5 D5!:6'
    s.line(fl, B0, q, A + A2 + B + C, -1.8, .93, pan=.15, wet=-8, rel=.07)
    low = 'D5:3 F#5:2 D5 B4:2 C#5 B4:2 G4 F#4:2 A4 D5:2 C#5 D5:4 r:2 '; s.line(cl, B0 + 24 * q, q, low, -6.5, .95, pan=-.2, wet=-8, rel=.07) # the second time, a friend a third below
    s.line(cl, B0 + 48 * q, q, 'E5:3 D5:2 C#5 D5:3 B4:2 F#4', -9, .98, pan=-.2, wet=-8); s.line(cl, B0 + 72 * q, q, 'D5!:3 F#5:2 D5 G5!:3 F#5:2 D5 C#5:2 D5 C#5:2 A4 F#4!:6', -6, .96, pan=-.2, wet=-8)
    for b, c in enumerate(chords):
        t = B0 + b * 6 * q; night = b in (9, 10, 11); g = -12 if b < 4 else -11 if b < 9 else -13 if night else -10
        if b == 15: strum(s, t, 'D2 A2 D3 A3 D4 F#4', -5, None, gap=.03); s.note(bp, 'D2', t, None, -3, wet=-9); continue
        if b == 9: strum(s, t, CH[c], g); s.note(bp, LOW[c][0], t, .6, -7, .1, wet=-12); continue
        if night: [s.note(gt, k, t + i * q, None, g + b - 10, -.28, wet=-9) for i, k in enumerate((CH[c].split() * 2)[:6])]; s.note(bp, LOW[c][0], t, .9, -7, .1, wet=-12); b == 11 and s.note(bp, LOW[c][1], t + 3 * q, .5, -6, .1, wet=-12); continue
        for o, dg, dn in ((0, 0, 1), (2, -5, 0), (3, -2, 1), (5, -5, 0)): strum(s, t + o * q, CH[c], g + dg, .42, dn)
        s.note(bp, LOW[c][0], t, .5, -3 if b >= 4 else -4.5, .1, wet=-14); s.note(bp, LOW[c][1], t + 3 * q, .42, -7 if b >= 4 else -8.5, .1, wet=-14)
        if b >= 4: strings(s, t - .03, 6 * q + .05, PAD[c], -14 if b < 9 else -7, .16, .25, -7)
    strings(s, 104.3, .95, 'B2 F#3 D4', -12, .4, .3); strings(s, B0 + 60 * q - .05, 6 * q + .1, 'G2 D3 B3 D4', -12, .5, .3); strings(s, B0 + 66 * q - .05, 3 * q + .08, 'A2 E3 A3 D4 G4', -10, .35, .2); strings(s, B0 + 69 * q - .03, 3 * q, 'A2 E3 A3 D4 G4 A4', -7.5, .35, .12)
    for b, ks in ((10, 'G3 B3 D4 G4 B4 D5'), (11, 'A3 D4 E4 A4 D5 E5')): [s.note(hp, k, B0 + (b * 6 + i) * q, None, -13 + i * .5 + (b - 10) * 2, .3, wet=-5) for i, k in enumerate(ks.split())]
    gliss(s, hp, [x for x in range(57, 91) if x % 12 in (9, 11, 2, 4)], B0 + 69.4 * q, B0 + 72 * q, -14, -8, .9, pan=.3, wet=-5)
    # everybody sees
    s.line(vn, B0 + 69 * q, q, 'A4 B4 D5 ' + C, -1.5, 1.0, pan=-.35, wet=-6, vel=90, rel=.16, lazy=-.035); s.line(rc, B0 + 72 * q, q, C, -8, .9, pan=.35, wet=-7)
    for b, ks in ((12, 'D6 A6 F#6 A6'), (13, 'D6 B6 G6 B6'), (14, 'E6 A6 C#6 A6')): [s.note(gk, k, B0 + (b * 6 + i * 1.5) * q, None, -17, .45, wet=-5) for i, k in enumerate(ks.split())]
    strings(s, B0 + 90 * q - .03, 1.5, 'D2 D3 A3 D4 F#4 A4', -8.5, .1, .9)
    for i in range(44): # the machines keep the time now, and have the tune's own notes to do it with
        t = 95.76 + i * q / 2 * 2; g = np.interp(t, [95.76, 96.4, 98.4, 100.5, 105], [-20, -14.5, -15, -20, -25]); s.put(even(bleep(['D5', 'A5', 'F#5', 'D5', 'B5', 'A5'][i % 6], .07, 1)), t, g, .5, wet=-10)
    for t, k, g in ((112.72, 'A5', -9), (112.95, 'B5', -9), (113.18, 'D6', -8.5), (113.46, 'F#6', -7)): s.note(ce, k, t, None, g, .1, wet=-5, human=False); s.note(gk, k, t, None, g - 9, .1, wet=-4, human=False)
    return [s]
PARTS = (title, forest, rooms, commute, intruders, pot, tower, tree, bound, robot, more, lift, question, finale)
