"""The tune of 'Where you put the ball'. Every time here is the film's own clock, in seconds.

The film checks one pass three ways, and so does the music.

  To your feet   a polka for plucked strings on two notes, D and A, passed there and back. It has no third in it, so it has no colour.
  Ahead of you   the guitar runs in 3 + 3 + 2, and the chord always changes two quavers early. Whoever's catching is there before the bar is.
  For the goal   B flat, C, D. The chord that's off to the side turns out to be on the way.

One note goes all the way through: G sharp. It's where the missed pass lands, and over D it's wrong. The film runs back, the same pass
lands on the same note, and the harmony has run on to E, so it's right. It's wrong again when the ball goes back to where he was, and it's
the note that ends up at your feet.

He's a bassoon and she's a clarinet, and they talk on them. The room's jig starts D A D: N, N+, N++."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
for p in (HERE, os.path.join(HERE, '..', 'potted-history-sound')): os.path.isdir(p) and p not in sys.path and sys.path.insert(0, p)
import band; band.LEN = 162.
from band import *
import inst
LEN = 162.
vp, ap, cp, bp, hp, mr, xy, gk = (Sfz(x) for x in ('ViolinEnsPizz', 'ViolaEnsPizz', 'CelloEnsPizz', 'ContrabassPizz', 'Harp', 'Marimba', 'Xylophone', 'Glockenspiel'))
bs, bl, cs, cl, os_, ol, fs, fl, tu = (Sfz(x) for x in ('BassoonStac', 'BassoonSus', 'ClarinetStac', 'ClarinetSus', 'OboeStac', 'OboeSusVib', 'FluteStac', 'FluteSusVib', 'TubaStac'))
vn, va, vc, cb = (Sfz(x) for x in ('ViolinEnsSusVib-Quiet', 'ViolaEnsSusVib-Quiet', 'CelloEnsSusVib-Quiet', 'ContrabassSusVB-Quiet'))
vt, vat = Sfz('ViolinEnsTrem'), Sfz('ViolaEnsTrem'); vx, ax, cx = Sfz('ViolinEnsSpic'), Sfz('ViolaEnsSpic'), Sfz('CelloEnsSpic')
fv, fx, pn = Sfz('SViolinVib'), Sfz('SViolinSpic'), Sfz('UprightPiano')
gt, sg, ab, ce, ac, wh = (Fluid(x) for x in ('acoustic_guitar_nylon', 'acoustic_guitar_steel', 'acoustic_bass', 'celesta', 'accordion', 'recorder'))
HE, SHE = -.34, .34 # where they stand
E = .1875 # a quaver, whenever anybody's running
DRY = dict(box=-9, wet=-19)

def he(s, t, k, d=.12, g=-6.5, p=HE, **kw): s.note(bs, k, t, d, g, p, **{**DRY, 'rel': .05, 'width': .3, **kw})
def she(s, t, k, d=.12, g=-7.5, p=SHE, **kw): s.note(cs, k, t, d, g, p, **{**DRY, 'rel': .05, 'width': .3, **kw})
def hel(s, t, k, d, g=-7, p=HE, **kw): s.note(bl, k, t, d, g, p, **{**DRY, 'rel': .08, 'width': .3, **kw}) # held
def shel(s, t, k, d, g=-8, p=SHE, **kw): s.note(cl, k, t, d, g, p, **{**DRY, 'rel': .08, 'width': .3, **kw})
def both(s, t, k, g=-6, p=0, d=None, **kw): s.note(vp if m(k) > 62 else ap if m(k) > 54 else cp, k, t, d, g, p, **{**DRY, **kw}); s.note(mr, k, t, None, g - 5, p, **{**DRY, **kw}) # a pluck with some wood in it
def strings(s, t, d, notes, g, att=.35, rel=.45, wet=-6):
    for k in notes.split(): k0 = m(k); I, p = (cb, .2) if k0 < 41 else (vc, .35) if k0 < 53 else (va, .12) if k0 < 64 else (vn, -.35); s.note(I, k, t, d, g, p, wet=wet, vel=50, rel=rel, att=att, lazy=-.02)
def strum(s, t, c, g, d=.5, I=None, gap=.011, pan=-.25, wet=-12, down=True):
    c = c.split(); c = c if down else c[::-1][:3]
    for i, k in enumerate(c): s.note(I or gt, k, t + i * gap, d, g - (0 if i else -1.2) - i * .35, pan, wet=wet, rel=.14, human=False)
def gliss(s, I, ks, t0, t1, g0, g1, curve=1., **kw):
    for i, k in enumerate(ks): u = i / max(1, len(ks) - 1); s.note(I, k, t0 + (t1 - t0) * u ** curve, None, g0 + (g1 - g0) * u, **kw)
def over(s, t, d, g=-12, p=(-.3, .3), a='D5', up=7, to=-6): # a ball in the air: up, over, and down onto the G sharp
    s.note(cl, a, t, d, g, .1, **{**DRY, 'wet': -12}, rel=.03, att=.03, bend=lambda u: up * 4 * np.clip(u / d, 0, 1) * (1 - np.clip(u / d, 0, 1)) + to * np.clip(u / d, 0, 1) ** 2, width=.3)
def wrong(s, t, g=-6.5): # the cross, in two strokes
    for dt, a, b in ((0, 'G#3', 'D4'), (.17, 'G3', 'C#4')): he(s, t + dt, a, .1 if not dt else .24, g, -.1); she(s, t + dt, b, .1 if not dt else .24, g - .5, .1)
def ting(s, t, k='A5', g=-15, p=.1): s.note(gk, k, t, None, g, p, wet=-8, human=False)

# ---- one ball, two people
def opening():
    s = Sec(0, 5.45, .2)
    for t, k in ((.3, 'D4'), (.5, 'A4'), (.7, 'D5'), (.98, 'E5')): both(s, t, k, -5, wet=-11)
    s.note(hp, 'E5', .98, None, -9, .1, wet=-6); s.note(cl, 'A5', 1.2, .76, -13, -.35, **DRY, bend=lambda u: -19 * np.clip(u / .76, 0, 1) ** 1.6, rel=.03, att=.08) # it drops
    for t, k, g in ((2.0, 'D4', -4), (2.62, 'B3', -7), (3.0, 'G#3', -9)): both(s, t, k, g, -.34)
    s.note(bp, 'D2', 2.0, .3, -8, -.2, **DRY)
    for t, k in ((3.775, 'D3'), (4.35, 'A2'), (4.925, 'D3')): s.note(cp, k, t, .2, -11, .05, **DRY); s.note(mr, m(k) + 12, t, None, -17, .05, **DRY) # are we ready?
    return [s]
def polka(s, t, T, r, g=0): # oom pah oom pah: a root, a fifth, and nothing that would tell you how it feels
    lo, hi, pah = {'D': ('D2', 'D3', 'A3 D4'), 'A': ('A1', 'A2', 'A3 E4')}[r]; s.note(bp, lo, t, .25, -7 + g, .05, **DRY); s.note(cp, hi, t, .2, -9 + g, .1, **DRY)
    for dt in (T * .25, .6 + (T - .6) * .5): [s.note(ap, k, t + dt, .1, -11.5 + g, .0, **DRY) for k in pah.split()]
def feet():
    s = Sec(5.3, 13.9, .05)
    for t, T, k, kicks in ((5.5, 1.3, 'D', 0), (6.8, 1.15, 'A', 1), (7.95, 1.15, 'D', 0), (9.1, 1.35, 'A', 1)): # kicked, and caught: the same note
        polka(s, t, T, k); both(s, t, k + '4', -8, SHE if kicks else HE); s.note(cp, k + '3', t + .6, .15, -10, .05, **DRY)
        if kicks: she(s, t, k + '4'); he(s, t + .6, k + '3', g=-8.5)
        else: he(s, t, k + '3'); she(s, t + .6, k + '4', g=-9)
    s.note(bp, 'D2', 10.45, .25, -7, .05, **DRY); he(s, 10.45, 'D3'); both(s, 10.45, 'D4', -8, HE); over(s, 10.47, .88); [s.note(ap, k, 10.76, .1, -16, 0, **DRY) for k in ('A3', 'D4')]
    for k, g in (('G#3', -4), ('G#2', -6)): both(s, 11.37, k, g, .5)
    s.note(bp, 'D2', 11.37, .3, -6, .05, **DRY); both(s, 11.62, 'G#3', -13, .55); wrong(s, 11.8)
    for t, k in ((12.62, 'D3'), (12.92, 'A2'), (13.22, 'D2')): s.note(cp, k, t, .25, -8, .05, **DRY); both(s, t, m(k) + 12, -9)
    s.note(bp, 'D2', 13.22, .3, -9, .05, **DRY)
    return [s]
def rewound(parts): # the same four seconds, backwards and in a hurry
    x, t0 = parts[0].out(); a, b = int((10.4 - t0) * SR), int((13.5 - t0) * SR); y = x[a:b][::-1]; n = int(.86 * SR); u = np.linspace(0, 1, n); pos = (u * u * (3 - 2 * u) * .6 + u * .4) * (len(y) - 1); y = np.stack([np.interp(pos, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1); y = nz.lp(y, 5200); y[:300] *= np.linspace(0, 1, 300)[:, None]; y[-900:] *= np.linspace(1, 0, 900)[:, None]
    s = Sec(13.92, 14.95, .03); s.put(y, 13.96, -1, 0, box=-9); return [s]

# ---- running. Everything that changes, changes at the sixth quaver, before the bar does
CH = {'D': 'D3 A3 D4 F#4', 'A/C#': 'C#3 A3 C#4 E4', 'A': 'A2 E3 A3 C#4', 'Bm': 'B2 F#3 B3 D4', 'G': 'G2 D3 B3 D4', 'E/G#': 'G#2 E3 B3 D4', 'As': 'A2 E3 A3 D4', 'Em/A': 'A2 E3 G3 B3', 'D/F#': 'F#2 D3 A3 D4', 'Bb': 'Bb2 F3 Bb3 D4', 'C': 'C3 G3 C4 E4', 'E': 'E2 B2 E3 G#3 B3'}
BASS = {'D': 'D2', 'A/C#': 'C#2', 'A': 'A1', 'Bm': 'B1', 'G': 'G1', 'E/G#': 'G#1', 'As': 'A1', 'Em/A': 'A1', 'D/F#': 'F#1', 'Bb': 'Bb1', 'C': 'C2', 'E': 'E2'}
def run(s, t, now, nxt, g=-11.5, bass=-8, n=8, e=E, frm=0): # a bar of it: three, three, and two that belong to what's coming
    a, b = CH[now].split(), CH[nxt].split(); P = [a[0], a[2], a[3], a[1], a[3], a[2], b[1], b[3]]
    for i in range(frm, n): s.note(gt, P[i], t + i * e, None, g + (2 if i in (0, 3, 6) else -1.5), -.25, wet=-11)
    for i, k, d in ((0, now, 2.6), (3, now, 2.4), (6, nxt, 1.8)):
        if frm <= i < n: s.note(bp, BASS[k], t + i * e, d * e, bass - (2.5 if i == 3 else 0), .08, wet=-14, box=-14)
def ahead():
    s = Sec(14.9, 24.56, .1, OPEN); s.note(ce, 'G#5', 15.02, None, -13, .35, wet=-4); s.note(ce, 'E6', 15.14, None, -15, .4, wet=-4) # where she's going to be
    for t, k in ((15.08, 'A2'), (15.28, 'E3'), (15.47, 'A3')): s.note(gt, k, t, None, -11, -.25, wet=-11)
    T = [15.65, 15.9625, 16.2571, 16.5339, 16.7929, 17.0339, 17.2571, 17.4625, 17.65] # and off they go
    for i, (c, k) in enumerate((('D', 'D3'), ('D', 'D4'), ('D', 'F#4'), ('E/G#', 'G#2'), ('E/G#', 'E4'), ('E/G#', 'B3'), ('A', 'A2'), ('A', 'E4'))):
        if i in (0, 3, 6): strum(s, T[i], {'D': 'D3 A3 D4 F#4', 'E/G#': 'G#2 E3 B3 E4', 'A': 'A2 E3 A3 C#4 E4'}[c], -9.5 + i * .25); s.note(bp, BASS[c], T[i], .5, -7, .08, wet=-14, box=-14)
        else: s.note(gt, k, T[i], None, -12.5, -.25, wet=-11)
    he(s, 15.65, 'D3', wet=-12); both(s, 15.65, 'D4', -8, HE, wet=-12); over(s, 15.67, .88)
    for k, g in (('G#3', -4), ('G#4', -7)): both(s, 16.57, k, g, .3, wet=-10) # the same note, and look
    strings(s, 16.5, .8, 'G#3 B3 E4', -13.5, .3, .3); strings(s, 17.25, 2.0, 'A2 E3 C#4 E4', -15, .25, .4); shel(s, 17.03, 'G#4', .2, -8, .2, wet=-9); shel(s, 17.257, 'A4', .42, -6.5, .22, wet=-9)
    run(s, 17.65, 'A', 'D'); run(s, 19.15, 'D', 'G'); run(s, 20.65, 'G', 'D', n=4)
    strings(s, 18.72, 2.0, 'D3 A3 F#4', -14.5, .3, .4); strings(s, 20.25, 1.15, 'G2 D3 B3 D4', -14.5, .3, .06)
    shel(s, 17.65, 'E5', .3, -7, wet=-9); [s.note(fs, k, 17.65 + i * E, .12, -13, .1, wet=-6) for i, k in ((3, 'C#5'), (4, 'D5'), (5, 'E5'))]; hel(s, 17.65 + 6 * E, 'F#4', .5, -6.5, wet=-9) # she plays it, and he's there
    hel(s, 19.17, 'F#4', .2, -7, wet=-9); [s.note(fs, k, 19.15 + i * E, .12, -13, -.1, wet=-6) for i, k in ((3, 'D5'), (4, 'E5'), (5, 'F#5'))]; shel(s, 19.15 + 6 * E, 'B4', .5, -7, wet=-9)
    shel(s, 20.66, 'B4', .2, -7, wet=-9); s.note(cl, 'B4', 20.68, .74, -13, 0, **DRY, rel=.03, att=.03, bend=lambda u: 5 * 4 * np.clip(u / .74, 0, 1) * (1 - np.clip(u / .74, 0, 1)) - 3 * np.clip(u / .74, 0, 1) ** 2, width=.3)
    for k, g in (('G#3', -4), ('G#2', -6)): both(s, 21.45, k, g, -.5) # where he was
    s.note(bp, 'D2', 21.45, .3, -6, .05, **DRY); wrong(s, 21.95)
    for i, k in enumerate('A2 D4 E4 E3 D4 A3 E3 C#4'.split()): s.note(gt, k, 23.1 + i * E, None, -14 + i * .5, -.25, wet=-10)
    s.note(bp, 'A1', 23.1, .6, -11, .08, wet=-14); s.note(bp, 'A1', 23.1 + 6 * E, .3, -10, .08, wet=-14); return [s]

# ---- and the goal
def jig_bars(s, t, bars, g=0, lead=('ac', 'fv')):
    for i, b in enumerate(bars): tune(s, t + i * 6 * E, b, g, lead); beat(s, t + i * 6 * E, b, g)
def goal():
    s = Sec(24.5, 40.1, 1.2, OPEN); run(s, 24.6, 'D', 'D', -11.5, -9.5); run(s, 26.1, 'D', 'Bb', -11.5, -9.5, n=5); strings(s, 24.6, 2.5, 'D3 A3 F#4', -13, .5, .4)
    he(s, 26.1, 'D3', wet=-12); both(s, 26.1, 'D4', -8, -.5, wet=-12); s.note(cl, 'D5', 26.12, .98, -14, 0, **DRY, rel=.03, att=.04, bend=lambda u: 6 * 4 * np.clip(u, 0, 1) * (1 - np.clip(u, 0, 1)) + 3 * np.clip(u, 0, 1) ** 2, width=.3)
    both(s, 27.15, 'F4', -6, .3, wet=-10); s.note(os_, 'F4', 27.15, .14, -8, .3, **DRY); strum(s, 27.225, 'Bb2 F3 Bb3 D4 F4', -8.5, None, gap=.02); s.note(bp, 'Bb1', 27.225, .9, -8, .08, wet=-12) # off to the side
    for k in ('D4', 'F4'): s.note(vat, k, 27.5, 2.7, -19, .1, wet=-6, att=.8, rel=.3)
    strings(s, 27.2, 3.0, 'Bb2 F3', -14, .5, .3)
    for t, k, d in ((27.72, 'F4', .11), (27.9, 'A4', .34)): s.note(os_ if d < .2 else ol, k, t, d, -8, .3, **DRY, rel=.06) # good?
    for t, k, d in ((28.62, 'F3', .11), (28.8, 'D3', .36)): (he if d < .2 else hel)(s, t, k, d, -7.5, -.35) # or bad?
    for i, k in enumerate('D5 F5 C6 D6 F6'.split()): s.note(ce, k, 29.62 + i * .11, None, -14 + i * .3, .3, wet=-4) # ah. there
    G = 32.35; b1, b2 = G - 12 * E, G - 6 * E # two bars to get there
    for i in range(12):
        c = ('Bb2', 'F3', 'D4', 'F3') if i < 6 else ('C3', 'G3', 'E4', 'G3'); u = i / 11; k = c[i % 2 + (2 if i % 3 == 2 else 0)]; s.note(cx if m(k) < 52 else ax, k, b1 + i * E, .1, -17 + 7 * u, .2, wet=-9); s.note(vx, ('F4', 'G4')[i > 5], b1 + i * E, .1, -19 + 7 * u, -.3, wet=-9)
    strings(s, b1, 1.15, 'Bb2 F3 D4 F4', -12, .7, .2); strings(s, b2, 1.1, 'C3 G3 E4 G4', -8.5, .25, .1); s.note(bp, 'Bb1', b1, .8, -8, .08, wet=-12); s.note(bp, 'C2', b2, .8, -6, .08, wet=-12); s.note(os_, 'F4', 31.0, .12, -7, .3, **DRY); both(s, 31.0, 'F4', -7, .3, wet=-12)
    gliss(s, hp, [m(k) for k in 'G3 A3 C4 D4 E4 G4 A4 C5 D5 E5 G5'.split()], 31.04, 31.95, -15, -8, pan=.15, wet=-6); gliss(s, fs, [m(k) for k in 'G4 A4 C5 D5 E5'.split()], 31.225, 31.79, -13, -9, pan=.1, wet=-7)
    both(s, 32.0, 'G5', -5, .45, wet=-10); s.note(fs, 'A5', 32.17, .1, -9, .3, wet=-7)
    jig_bars(s, G, (1, 2), 0, ('ac', 'fv', 'fl')); s.note(gk, 'D6', G, None, -13, .3, wet=-4); s.note(gk, 'A6', G + .09, None, -15, .35, wet=-4)
    t = G + 12 * E; strum(s, t, 'D2 A2 D3 A3 D4 F#4', -6, .28, sg); s.note(ab, 'D2', t, .26, -5); [s.note(ac, k, t, .24, -10, .3, wet=-10, rel=.05) for k in ('A4', 'D5', 'F#5')]; s.note(fv, 'D5', t, .24, -7, -.2, wet=-9, rel=.06)
    for t, k, lo, ch in ((35.3, 'D5', 'D2', 'D3 A3'), (36.5, 'A5', 'A1', 'A2 E4 A4'), (37.7, 'D6', 'D2', 'D3 A3 F#4 A4 E5')): # where you are, where you'll be, and where we'd all love to be
        s.note(ce, k, t, None, -6.5, 0, wet=-5, human=False); s.note(gk, k, t, None, -16, .1, wet=-4, human=False); s.note(hp, m(k) - 12, t, None, -9, 0, wet=-6); s.note(bp, lo, t, 1., -9, .05, wet=-11); strings(s, t - .05, 1.15 if t < 37 else 2.0, ch, -12 if t < 37 else -10, .2, .35 if t < 37 else 1.1)
    hel(s, 35.3, 'D3', .5, -10, wet=-9); shel(s, 36.5, 'A4', .5, -11, wet=-9); s.note(fl, 'F#5', 37.75, 1.5, -12, .15, wet=-5, rel=.5); s.note(cl, 'D5', 37.75, 1.5, -13, .1, wet=-5, rel=.5); gliss(s, hp, [m(k) for k in 'D4 F#4 A4 D5 E5 A5'.split()], 37.72, 38.2, -13, -12, pan=.2, wet=-5); return [s]

# ---- the book. The same polka, in the minor, and it goes by the clock
Q = .46; BT = lambda n: 40.98 + n * Q
def bar4(s, t, lo, hi, pah, g=0, q=Q, last=True):
    for i, k in ((0, lo), (2, hi)): s.note(cp, k, t + i * q, .2, -8.5 + g, .08, **DRY); (m(k) > 46 or i == 0) and s.note(bp, m(lo if i == 0 else hi) - 12, t + i * q, .2, -11 + g, .05, **DRY)
    for i in (1, 3):
        if i == 3 and not last: continue
        [s.note(ap, k, t + i * q, .08, -12 + g, -.05, **DRY) for k in pah.split()]
Dm, Gm, Bb, A7 = ('D3', 'A2', 'D4 F4'), ('G2', 'D3', 'D4 G4'), ('Bb2', 'F3', 'D4 F4'), ('A2', 'E3', 'C#4 E4')
def clock(s, ts, g=-13): [s.put(even(nz.tick((i + 1) % 2)), t, g - 2 * (i % 2), .12, box=-9, width=.2) for i, t in enumerate(ts)]
def by_the_book():
    s = Sec(40.3, 59.0, .03); clock(s, [BT(n) for n in range(39)])
    for n, c in enumerate((Dm, Dm, Dm, Gm, Bb, A7, A7, Dm)): bar4(s, BT(n * 4), *c, last=n != 6)
    for t, k in ((41.25, 'D3'), (41.486, 'D3'), (41.906, 'C#3'), (42.193, 'D3')): he(s, t, k) # two eggs, then the
    hel(s, 42.429, 'E3', .42, -6) # flour
    for t, k in ((41.51, 'D4'), (41.746, 'D4')): she(s, t, k, .1, -10.5)
    shel(s, 41.84, 'F4', .74, -11); shel(s, 42.69, 'E4', .5, -7.5) # milk. No: flour
    ting(s, 44.66, 'A5'); ting(s, 44.72, 'D6', -17); s.note(mr, 'D5', 44.66, None, -12, .2, **DRY)
    for t, k in ((47.3, 'E4'), (47.604, 'D4')): she(s, t, k)
    shel(s, 47.854, 'F4', .45, -6.5); hel(s, 47.27, 'G#3', .74, -11); hel(s, 48.114, 'F3', .5, -7.5); ting(s, 49.8, 'A5'); ting(s, 49.86, 'D6', -17); s.note(mr, 'D5', 49.8, None, -12, -.2, **DRY) # sugar. No: milk
    for t, k in ((51.4, 'F3'), (51.642, 'G3'), (51.989, 'F3'), (52.179, 'F3')): he(s, t, k) # now leave it an
    hel(s, 52.368, 'G#3', .55, -6); she(s, 51.7, 'F4', .09, -10.5); shel(s, 51.79, 'A4', .68, -11); she(s, 52.6, 'F4', .1, -8); shel(s, 52.75, 'G4', .42, -7.5, bend=lambda u: 1.6 * np.clip((u - .12) / .25, 0, 1)); wrong(s, 53.5, -5.5)
    for i in range(7): # and then everybody at once
        t = 55.7 + i * Q; f = (she, he)[i % 2]; b = (62 if i % 2 == 0 else 50) + i; u = i / 6
        for j, a in enumerate((0, 0, 2, 3)): f(s, t + j * .1, b + a, .075, -8 + 2 * u)
        s.note(cp, 50 + i, t, .2, -8 + 2 * u, .08, **DRY); s.note(bp, 38 + i, t, .2, -9 + 2 * u, .05, **DRY); [s.note(ap, 62 + i + a, t + Q / 2, .08, -14 + 3 * u, 0, **DRY) for a in (0, 3)]; s.note(xy, 74 + i, t + Q / 2, None, -18 + 3 * u, .2, **DRY)
        s.note(vat if i < 4 else vt, 62 + i, t, 58.95 - t, -22 + 4 * u, (-.5 + i / 6), wet=-12, att=.25, rel=.04)
    both(s, 58.92, 'G#4', -5, 0, .1); s.note(bp, 'D2', 58.92, .2, -5, .05, **DRY); return [s]
def knowing(): # to know you've heard it right, you have to know it already
    s = Sec(58.95, 64.4, .05); s.note(vt, 'G#5', 59.0, 1.5, -21, -.2, wet=-6, att=.02, rel=1.); clock(s, [59.84 + i * Q for i in range(10)], -12)
    for i, k in enumerate(('D3', 'A2', 'D3', 'A2', 'D3')): s.note(cp, k, 59.84 + i * 2 * Q, .2, -9, .08, **DRY); s.note(ap, 'D4', 59.84 + (i * 2 + 1) * Q, .08, -12, 0, **DRY)
    for t in (60.76, 62.6): he(s, t + Q / 2, 'D3', .1, -9); she(s, t + Q * 1.5, 'D4', .1, -10)
    ting(s, 62.6 + Q * 2, 'A5', -19); return [s]
def volumes(): # the same thing, faster
    s = Sec(64.4, 68.1, .05); [s.note(I, k, 64.55, d, g, 0, box=-8, wet=-12) for I, k, d, g in ((tu, 'D2', .7, -4), (bp, 'D1', .8, -4), (cp, 'D2', .8, -5), (mr, 'F2', None, -12))]; q = .26
    for b in (0, 4): bar4(s, 65.5 + b * q, *Dm, q=q)
    for i, k in enumerate('D5 D5 D5 D5 E5 E5 E5 F5 F5 G5 F5 F5 G5 A5 F5 E5'.split()): s.note(xy, k, 65.5 + i * q / 2, None, -11 - (i % 2) * 1.5, .15, **DRY); i % 2 == 0 and (she if i % 4 else he)(s, 65.5 + i * q / 2, m(k) - (12 if i % 4 else 24), .07, -10)
    s.note(cp, 'D3', 65.5 + 8 * q, .25, -7, .08, **DRY); s.note(bp, 'D2', 65.5 + 8 * q, .25, -8, .05, **DRY); s.note(xy, 'D5', 65.5 + 8 * q, None, -9, .15, **DRY); return [s]

# ---- birds. There's a merry-go-round in front, and the real thing behind it
HIGH = [74, 76, 78, 81, 83, 86, 88, 90, 93]
def far_birds(s, t0, t1, g, seed, notes, every=.21, pan=(1, -1)): # nobody's listening to this
    r = np.random.default_rng(seed); t = t0; i = 3; n = 0
    while t < t1:
        u = (t - t0) / (t1 - t0); i = int(np.clip(i + r.choice((-2, -1, 1, 1, 2)), 0, len(notes) - 1)); I = hp if n % 3 else ce; s.note(I, notes[i], t, None, g - 2 * abs(2 * u - 1) + r.normal(0, .8), pan[0] + (pan[1] - pan[0]) * u, wet=-3); t += every * r.choice((1, 1, 1, 2, .5)); n += 1
def first_look():
    s = Sec(68.2, 74.5, .4); far_birds(s, 68.35, 72.6, -15, 5, [74, 76, 81, 83, 86, 88, 93], pan=(.95, .1)); [s.note(fl, k, t, d, -16, p, wet=-3, rel=.2) for t, k, d, p in ((68.6, 'E5', .5, .8), (69.1, 'A5', .4, .6), (69.5, 'B5', .9, .45), (70.9, 'A5', .35, .3), (71.25, 'E6', .9, .2))]
    he(s, 69.9, 'D3', .14); he(s, 70.279, 'E3', .14); hel(s, 70.526, 'F3', .6, -7.5, bend=lambda u: -1.2 * np.clip((u - .25) / .3, 0, 1)) # they're sort of
    she(s, 70.86, 'D4', .1, -9); shel(s, 71.0, 'A4', .34, -8.5, bend=lambda u: 2.4 * np.clip((u - .08) / .22, 0, 1)) # ?
    for t, k in ((73.0, 'D3'), (73.241, 'E3'), (73.396, 'F3'), (73.68, 'E3'), (73.835, 'D3')): he(s, t, k)
    hel(s, 73.947, 'D3', .34, -7); return [s]
def carousel():
    s = Sec(74.5, 84.66, .02); bars = [74.65, 76.0, 77.35, 78.7, 80.05, 81.3, 82.4, 83.5, 84.6]; far_birds(s, 75.4, 84.4, -14.5, 9, [74, 76, 81, 83, 86, 88, 93, 95], pan=(.8, -.8)); [s.note(fl, k, t, d, -16.5, p, wet=-3, rel=.2) for t, k, d, p in ((76.3, 'A5', .5, .5), (77.7, 'B5', .6, .2), (79.1, 'E6', .8, 0), (80.5, 'D6', .5, -.3), (81.7, 'A5', .7, -.4), (82.9, 'E6', .9, -.6))]
    for i, (a, b) in enumerate(zip(bars, bars[1:])):
        q = (b - a) / 3; lo = ('D3', 'A2')[i % 2]; s.note(cp, lo, a, .22, -8, .08, **DRY); s.note(bp, m(lo) - 12, a, .22, -11, .05, **DRY)
        for j in (1, 2): [s.note(ap, k, a + j * q, .09, -12, -.05, **DRY) for k in ('D4', 'F4')]
        for j, k in enumerate((('D5', 'E5', 'F5'), ('E5', 'D5', 'A4'))[i % 2]): s.note(mr, k, a + j * q, None, -13, .1, **DRY) # round in a ring
        2 <= i <= 6 and (ting(s, a, 'A5') or ting(s, a + .06, 'D6', -17))
    for who, ts in ((1, (76.75, 76.87)), (0, (78.1, 78.184, 78.334)), (1, (79.45, 79.522, 79.75)), (0, (80.7,)), (1, (81.8,))): # a ring. A big ring. A ring, yes
        for j, t in enumerate(ts): (she if who else he)(s, t, 'D4' if who else 'D3', .07 if j < len(ts) - 1 else .2)
    return [s]

# ---- we're both watching them now
B0, BAR = 86.8, 1.5
def watching():
    s = Sec(85.5, 98.34, .09, OPEN); strings(s, 85.7, 1.6, 'D2 A2 D3 A3', -15, 1.0, .5); strings(s, 86.7, 1.9, 'D3 A3 F#4', -12.5, .6, .5) # the F sharp is the colour coming in
    gliss(s, hp, [m(k) for k in 'D4 E4 F#4 A4 B4 D5 E5 F#5'.split()], 86.15, 86.8, -17, -11, pan=.2, wet=-5)
    C = ['D', 'D', 'A/C#', 'Bm', 'G', 'E/G#', 'A', 'A', 'A']
    for b in range(8): run(s, B0 + b * BAR, C[b], C[b + 1], -12, -9, n=5 if b == 7 else 8)
    for b, d, n in ((1, 1.1, 'D3 A3 F#4'), (2, 1.5, 'C#3 A3 E4'), (3, 1.5, 'B2 F#3 D4'), (4, 1.5, 'G2 D3 B3 D4'), (5, 1.5, 'G#2 E3 B3 D4'), (6, 2.8, 'A2 E3 C#4 E4')): strings(s, B0 + b * BAR - (2 * E if b > 1 else 0) - .05, d, n, -15, .35, .4)
    for t, k in ((88.25, 'D3'), (88.483, 'F#3'), (88.675, 'A3'), (88.908, 'B3')): hel(s, t, k, .2, -4.5, wet=-10) # they all turn at
    hel(s, 89.058, 'C#4', .42, -4.5, wet=-9) # once: that's her chord already
    for t, k, d in ((89.45, 'C#5', .22), (89.694, 'D5', .14), (89.84, 'D5', .1), (89.96, 'E5', .15), (90.112, 'E5', .2)): shel(s, t, k, d, -5.5, wet=-10)
    shel(s, 90.33, 'F#5', .5, -5.5, wet=-8, bend=lambda u: -.6 * np.clip(1 - u / .12, 0, 1)) # and nobody's leading?
    for i, k in enumerate('B4 D5 F#5 A5 B5 D6 F#6'.split()): s.note(fs if i > 2 else hp, k, 91.3 + i * .075, .1, -12 + i * .3, .2 + .1 * i, wet=-5) # the tick goes off to join them
    s.note(fl, 'F#6', 91.85, .7, -15, .8, wet=-3, rel=.3); s.note(hp, 'B5', 92.1, None, -15, .6, wet=-3)
    for t, k in ((92.65, 'G3'), (92.798, 'B3'), (93.028, 'D4')): hel(s, t, k, .17, -4.5, wet=-10)
    hel(s, 93.299, 'E4', .4, -4.5, wet=-9) # so each one's watching
    for t, k, d in ((93.85, 'G#4', .2), (94.085, 'B4', .2), (94.32, 'D5', .15), (94.48, 'D5', .13)): shel(s, t, k, d, -5.5, wet=-10)
    shel(s, 94.64, 'E5', .55, -5, wet=-8) # the ones beside it?
    for i, k in enumerate('A4 C#5 E5 A5 C#6 E6 A6'.split()): s.note(fs if i > 2 else hp, k, 95.6 + i * .072, .1, -12 + i * .3, .1 - .13 * i, wet=-5)
    s.note(fl, 'E6', 96.15, .7, -15, -.7, wet=-3, rel=.3); s.note(hp, 'C#6', 96.5, None, -15, -.5, wet=-3); return [s]
def apart(): # two people who aren't after the same thing, in two keys
    s = Sec(97.6, 101.9, .5, OPEN)
    for t, k in ((97.8, 'Eb3'), (97.943, 'G3'), (98.05, 'G3'), (98.207, 'Bb3'), (98.39, 'Ab3'), (98.493, 'Bb3')): he(s, t, k, .11, -5.5, wet=-12)
    hel(s, 98.62, 'Eb3', .5, -7, wet=-10)
    for t, k in ((98.5, 'E4'), (98.65, 'G#4'), (98.8, 'B4'), (98.94, 'B4')): she(s, t, k, .11, -6.5, wet=-12)
    shel(s, 99.117, 'E5', .5, -7.5, wet=-10, bend=lambda u: 1.4 * np.clip((u - .15) / .3, 0, 1))
    r = np.random.default_rng(3); t = 98.3; i = 0
    while t < 101.2: # everybody for themselves, and down
        u = (t - 98.3) / 2.9; s.note((vp, hp, mr, fs, ap)[i % 5], int(round(86 - 24 * u + r.integers(-5, 6))), t, .12, -11 - 9 * u, float(np.clip((-1) ** i * (.2 + .8 * u), -1, 1)), wet=-5); t += .06 + .22 * u * r.uniform(.6, 1.5); i += 1
    return [s]
def asking(): # something they both want to know
    s = Sec(101.6, 110.2, .05, OPEN); a = B0 + 10 * BAR; strings(s, a - .1, 1.5, 'A1 A2 E3 B3 D4', -13, .9, .5); strings(s, a + 1.4, 1.15, 'A2 E3 A3 D4', -12.5, .4, .25); strings(s, a + 2.6, 1.4, 'A2 E3 A3 C#4', -12.5, .25, .15)
    for i, k in enumerate('A3 B3 D4 E4 G4 A4 B4 D5 E5 G5 A5 B5 A5 G5 E5'.split()): s.note(hp, k, 101.8 + i * .085, None, -14 + 3 * np.sin(np.pi * i / 14), -.4 + .06 * i, wet=-4) # up, and over, like the mark itself
    s.note(ce, 'A4', 103.35, None, -12, .3, wet=-4) # and its dot
    for b, (x, y) in enumerate((('As', 'A'), ('A', 'D'), ('D', 'G'), ('G', 'A'), ('A', 'A'))): run(s, a + (b + 1) * BAR, x, y, (-15, -13, -10, -10, -9.5)[b], (-12, -10, -7, -7, -7)[b], n=5 if b == 4 else 8)
    for t, k in ((104.25, 'A3'), (104.392, 'B3'), (104.575, 'D4')): hel(s, t, k, .17, -4.5, wet=-10)
    hel(s, 104.836, 'E4', .45, -4.5, wet=-9) # so who turns first?
    for t, k in ((105.4, 'C#5'), (105.66, 'E5')): shel(s, t, k, .2, -5, wet=-10)
    shel(s, 105.994, 'A5', .7, -5, wet=-8) # that one. Look!
    strings(s, 105.87, 1.5, 'D2 A2 D3 A3 F#4 A4', -11.5, .15, .35); strings(s, 107.37, 1.5, 'G2 D3 G3 B3 D4 G4', -12.5, .2, .35); strings(s, 108.87, 1.3, 'A2 E3 A3 C#4 E4', -11.5, .2, .1)
    for t, k, d in ((106.3, 'D5', 3), (106.3 + 3 * E, 'A5', 3), (106.3 + 6 * E, 'D6', 5), (106.3 + 11 * E, 'B5', 3), (106.3 + 14 * E, 'A5', 2), (109.3, 'E5', 3), (109.3 + 3 * E, 'A5', 3)): s.note(fl, k, t, d * E * .98, -5, .1, wet=-6, rel=.12); s.note(fv, m(k) - 12, t, d * E, -7, -.25, wet=-6, rel=.14, lazy=-.02)
    for b in (0, 1, 2): [s.note(hp, k, 106.3 + b * BAR + i * E, None, -14, .35, wet=-5) for i, k in enumerate((('D4 F#4 A4 D5 F#5 A5', 'G4 B4 D5 G5 D5 B4', 'A4 C#5 E5 A5 C#6'))[b].split())]
    return [s]

# ---- and everybody in the room. A jig in D, sixteen bars, and it starts on N, N+, N++
MEL = {1: 'D4:2 A4 D5:2 A4', 2: 'B4 G4 B4 A4:2 F#4', 3: 'G4:2 B4 A4 F#4 D4', 4: 'E4 F#4 G4 E4 C#4 A3', 5: 'D4:2 A4 D5:2 A4', 6: 'B4 C#5 D5 A4:2 F#4', 7: 'G4 B4 G4 E4 A4 C#5', 8: 'D5:3 D5 A4 C#5',
       9: 'D5:2 C#5 B4:2 D5', 10: 'C#5:2 B4 A4:2 F#4', 11: 'G4 A4 B4 D5 C#5 B4', 12: 'C#5:2 E5 A4:2 E5', 13: 'F#5:2 E5 D5:2 A4', 14: 'B4 C#5 D5 G5:2 F#5', 15: 'F5:2 D5 G5:2 E5', 16: 'A5:5 r'}
LOW3 = {13: 'D5:2 C#5 A4:2 F#4', 14: 'G4 A4 B4 D5:2 D5', 15: 'D5:2 Bb4 E5:2 C5', 16: 'F#5:5 r'} # a third or so below
JC = {1: 'D D', 2: 'G D', 3: 'G D', 4: 'A A', 5: 'D D', 6: 'G D', 7: 'Em A', 8: 'D D', 9: 'Bm Bm', 10: 'F#m F#m', 11: 'G G', 12: 'A A', 13: 'D D', 14: 'G G', 15: 'Bb C', 16: 'D D'}
JV = {'D': 'D3 A3 D4 F#4', 'G': 'G2 D3 G3 B3 G4', 'A': 'A2 E3 A3 C#4 E4', 'Em': 'E2 B2 E3 G3 B3', 'Bm': 'B2 F#3 B3 D4 F#4', 'F#m': 'F#2 C#3 F#3 A3 C#4', 'Bb': 'Bb2 F3 Bb3 D4 F4', 'C': 'C3 G3 C4 E4 G4'}
JB = {'D': ('D2', 'A2'), 'G': ('G2', 'D2'), 'A': ('A1', 'E2'), 'Em': ('E2', 'B1'), 'Bm': ('B1', 'F#2'), 'F#m': ('F#1', 'C#2'), 'Bb': ('Bb1', 'F2'), 'C': ('C2', 'G2')}
SW = (0, .024, .007) # a jig isn't three equal quavers
at = lambda i: i * E + SW[int(i) % 3]
def cells(x):
    i = 0
    for w in x.split(): n, _, l = w.partition(':'); l = int(l or 1); n != 'r' and (yield i, l, m(n)); i += l
def tune(s, t, b, g=0, lead=('ac', 'fv'), part=MEL, oct=0):
    for i, l, k in cells(part[b]):
        a, d = t + at(i), at(i + l) - at(i); k += 12 * oct
        if 'ac' in lead: s.note(ac, k, a, d * .9, -5 + g, .25, wet=-14, box=-12, rel=.05, att=.008)
        if 'fv' in lead: s.note(fx, k, a, d * .8, -4 + g - (2 if l > 1 else 0), -.25, wet=-13, box=-12, rel=.05); l > 1 and s.note(fv, k, a, d * .92, -4.5 + g, -.25, wet=-13, box=-12, rel=.06)
        if 'fl' in lead: s.note(fl if l > 1 else fs, k + 12, a, d * .85, -10 + g, .1, wet=-11, box=-14, rel=.05)
        if 'wh' in lead: s.note(wh, k + 12, a, d * .88, -7 + g, .1, wet=-12, box=-13, rel=.04, att=.006)
        if 'cl' in lead: s.note(cl if l > 1 else cs, k, a, d * .88, -8 + g, .15, wet=-13, box=-12, rel=.05)
        if 'bn' in lead: s.note(bl if l > 1 else bs, k - 12, a, d * .9, -7 + g, 0, wet=-13, box=-12, rel=.06)
        if 'ce' in lead: s.note(ce, k + 12, a, None, -9 + g, 0, wet=-7, human=False)
def cut(s, t, k, g): s.note(fx, k, t - .045, .035, g - 3, -.25, wet=-14, box=-12, rel=.01) # a flick of the next finger before the note
PERC = {}
def perc(name, take=1): # the free orchestra's drums
    n = f'{name}_rr{take}_Sum.wav'
    if n not in PERC: import urllib.parse as up; sr, a = inst.read(inst.get(inst.VS + 'Percussion/' + up.quote(n), f'{inst.WAV}/perc_{n}')); a = inst.resample(a, int(len(a) * SR / sr), axis=0); e = np.abs(a).max(1); a = a[max(0, int(np.argmax(e > e.max() * .1)) - 40):]; PERC[n] = a[:int(1.2 * SR)] / loud(a[:int(.5 * SR)], .12) * .1
    return PERC[n]
def chords(s, t, b, g=0, hard=1): # dum, da-dum, da
    a, c = JC[b].split()
    for i, k, dg, dn in ((0, a, 0, 1), (2, a, -4.5, 0), (3, c, -1, 1), (5, c, -4.5, 0)): strum(s, t + at(i), JV[k], -11.5 + g + dg, .3 if i % 3 == 0 else .16, sg, .008, down=dn, pan=0, wet=-16)
def low(s, t, b, g=0):
    a, c = JC[b].split(); s.note(ab, JB[a][0], t, .46, -4 + g, 0, wet=-18, box=-14); s.note(ab, JB[c][0 if a != c else 1], t + at(3), .44, -6 + g, 0, wet=-18, box=-14)
def skin(s, t, b, g=0): # a hand drum
    for i, n, v in ((0, 'Tumba-HitN_v2', -9), (1, 'Conga-Tap1_v1', -19), (2, 'Conga-Tap1_v1', -15), (3, 'Tumba-HitN_v1', -12), (4, 'Conga-Tap1_v1', -19), (5, 'Conga-HitN_v1', -14)): s.put(perc(n, 1 + (b + i) % 2), t + at(i), v + g, 0, wet=-16, box=-12, width=.4)
def beat(s, t, b, g=0): chords(s, t, b, g); low(s, t, b, g); skin(s, t, b, g); [s.put(perc('Tamb1-Hit_v1'), t + at(i), v + g, .3, wet=-14) for i, v in ((2, -24), (3, -19), (5, -24))]
def piano(s, t, b, g=0):
    a, c = JC[b].split()
    for i, k in ((0, a), (3, c)): s.note(pn, JB[k][0], t + at(i), .3, -14 + g, 0, wet=-15, box=-12); [s.note(pn, q, t + at(i + 2), .12, -18 + g, 0, wet=-15, box=-12) for q in JV[k].split()[-3:]]

J0 = 122.7; JB_ = 6 * E # the first bar of it once we're in, and how long a bar is
TRACK = None
def places():
    global TRACK
    if TRACK is None: import json; TRACK = json.load(open(os.path.join(HERE, 'places.json')))
    return TRACK
def turned(x, t0, who, near=3.): # from where they are, as the view swings round
    P = places(); t = t0 + np.arange(len(x)) / SR; W = t - 110.2; q = np.array(P[who]); az = np.interp(W, P['t'], np.unwrap(q[:, 0])); d = np.interp(W, P['t'], q[:, 1]); inn = np.interp(t, [121.3, 122.6, 141.9, 142.], [0, 1, 1, 1]); p = np.sin(az) * .82 * inn; g = dB(inn * (2.5 * np.cos(az) - 1.5 - 1.6 * np.log2(np.maximum(d, .8) / 2)))
    mid = x.mean(1); sd = (x[:, 0] - x[:, 1]) * .3; return np.stack([(mid + sd) * np.cos((p + 1) * np.pi / 4), (mid - sd) * np.sin((p + 1) * np.pi / 4)], 1) * 1.414 * g[:, None]
def behind_glass(x, t0, F): # F: pairs of time and how much of it gets through. A wall, then a pane, then nothing
    V = [(f, nz.lp(nz.lp(x, f, 2), f, 2) if f < 9000 else x) for f in (450, 640, 1000, 1700, 3200, 16000)]; t = t0 + np.arange(len(x)) / SR; f = np.log2(np.interp(t, F[0::2], F[1::2])); L = [np.log2(v[0]) for v in V]; out = np.zeros_like(x)
    for i, (_, v) in enumerate(V): out += v * np.clip(np.minimum((f - L[i - 1]) / (L[i] - L[i - 1]) if i else 1, (L[i + 1] - f) / (L[i + 1] - L[i]) if i + 1 < len(L) else 1), 0, 1)[:, None]
    return out
def session():
    """The band, each of them where they'd be standing. Before the window goes up they're already at bar six."""
    N = {k: Sec(110.0, 143.2, .9) for k in ('box', 'fiddle', 'guitar', 'bass', 'piano', 'spoons', 'two', 'sleeper', 'joker', 'tale')}
    for n in range(11): b = 6 + n; t = J0 - (11 - n) * JB_; tune(N['box'], t, b, 0, ('ac',)); tune(N['fiddle'], t, b, -1, ('fv',)); chords(N['guitar'], t, b); low(N['bass'], t, b); piano(N['piano'], t, b); skin(N['bass'], t, b, -1)
    for k, dt in (('A4', 4), ('C#5', 5)): N['fiddle'].note(fx, k, J0 - JB_ + at(dt), .15, -6, 0, wet=-13, box=-12); N['box'].note(ac, k, J0 - JB_ + at(dt), .15, -7, 0, wet=-14, box=-12, rel=.05)
    for b in range(1, 17):
        t = J0 + (b - 1) * JB_; v = (b - 1) // 4
        if v == 0: tune(N['box'], t, b, 0, ('ac',)); tune(N['fiddle'], t, b, 0, ('fv',)); b > 2 and tune(N['two'], t, b, -3, ('fl',)); chords(N['guitar'], t, b); low(N['bass'], t, b); skin(N['bass'], t, b); piano(N['piano'], t, b, -2); spoon(N['spoons'], t, b, -5)
        if v == 1: tune(N['box'], t, b, -3, ('ac',)); tune(N['joker'], t, b, 1, ('wh',)); tune(N['fiddle'], t, b, -5, ('fv',)); chords(N['guitar'], t, b, -1); low(N['bass'], t, b); skin(N['bass'], t, b, -3); piano(N['piano'], t, b); spoon(N['spoons'], t, b, 0)
        if v == 2: # sh. He's asleep
            tune(N['sleeper'], t, b, 1, ('ce',)); tune(N['sleeper'], t, b, -1, ('bn',)); low(N['bass'], t, b, -3); a = JC[b].split()[0]; [N['box'].note(ac, k, t, JB_ * .96, -17, 0, wet=-10, box=-12, rel=.12, att=.1) for k in JV[a].split()[-3:]]; strum(N['guitar'], t, JV[a], -14, .8, sg, .02, wet=-12); b == 12 and [spoon1(N['spoons'], t + at(i), -12 + i) for i in range(6)]
        if v == 3: tune(N['box'], t, b, .5, ('ac',)); tune(N['fiddle'], t, b, .5, ('fv',)); tune(N['two'], t, b, -1, ('fl',)); tune(N['tale'], t, b, -1, ('cl',), LOW3); chords(N['guitar'], t, b, .5); low(N['bass'], t, b, .5); skin(N['bass'], t, b, 1); piano(N['piano'], t, b, 1); b < 16 and spoon(N['spoons'], t, b, -1)
    for b, k in ((1, 'E4'), (3, 'A4'), (5, 'E4'), (13, 'G5')): cut(N['fiddle'], J0 + (b - 1) * JB_, k, -6)
    t = J0 + 16 * JB_; strum(N['guitar'], t, 'D2 A2 D3 A3 D4 F#4', -7, .9, sg, .02); N['bass'].note(ab, 'D2', t, .9, -5, 0, wet=-14); [N['box'].note(ac, k, t, .3, -9, 0, wet=-9, rel=.1) for k in ('A4', 'D5', 'F#5')]; N['fiddle'].note(fv, 'D5', t, .8, -7, 0, wet=-9, rel=.2); [N['piano'].note(pn, k, t, .9, -12, 0, wet=-12) for k in ('D2', 'D3', 'A3', 'D4', 'F#4')]; spoon1(N['spoons'], t, -6)
    talk(N)
    mixd = None
    for who, s in N.items(): x, t0 = s.out(); y = turned(x, t0, who); mixd = y if mixd is None else mixd + y
    w = np.stack([fftconvolve(mixd[:, c], ROOMY[:, c])[:len(mixd)] for c in (0, 1)], 1) * dB(-15); x = mixd + w; x = behind_glass(x, t0, (110, 640, 115.7, 640, 116.9, 1500, 119.9, 1700, 120.85, 16000, 142.1, 16000, 142.9, 900)); g = np.interp(t0 + np.arange(len(x)) / SR, (110, 110.3, 110.8, 119.9, 121, 131.5, 132.2, 135.6, 136.4, 142, 143.2), (-60, -60, 4, 2, 0, 0, 2, 2, 0, 0, -50)); return x * dB(g)[:, None], t0
ROOMY = room((.7, .65, .55, .4), .012, 12)
def spoon1(s, t, g=0, hi=0): x = found('g:impact-sounds/impactWood_light_00%d' % (1 + int(t * 977) % 4), 0., .12, 1.25 if hi else 1.08); s.put(x, t, -9 + g, 0, wet=-16, box=-11, width=.3); s.put(perc('Claves1_Hit_v1', 1 + hi), t, -19 + g, 0, wet=-16, box=-12, width=.3)
def spoon(s, t, b, g=0): # left on the beat, right on the pick-up, and a rattle at the end of the line
    for i, v, h in ((0, 0, 0), (2, -4, 1), (3, -1, 0), (5, -4, 1)) + (((1, -7, 1), (4, -6, 1)) if b % 4 == 0 else ()): spoon1(s, t + at(i), g + v, h)
def talk(N): # what they say about each other. Everybody's in D by now
    for t, k, d in ((124.9, 'A4', .1), (125.059, 'B4', .1), (125.262, 'D5', .13)): N['two'].note(cs, k, t, d, -3.5, 0, **DRY)
    N['two'].note(cl, 'E5', 125.42, .3, -4, 0, **DRY, rel=.06, bend=lambda u: 1.8 * np.clip((u - .08) / .18, 0, 1)) # is she drumming?
    for t, k, d in ((128.8, 'D4', .22), (129.166, 'D4', .12), (129.416, 'F#4', .12), (129.55, 'A4', .34)): N['joker'].note(mt, k, t, d, -4, 0, **DRY, rel=.05) # look, he's asleep!
    for t, k in ((133.2, 'G4'), (133.489, 'G4'), (133.691, 'B4'), (133.936, 'A4'), (134.094, 'G4'), (134.252, 'A4')): N['tale'].note(os_, k, t, .1, -6, 0, **DRY)
    N['tale'].note(ol, 'E4', 134.453, .3, -7, 0, **DRY) # those two came in by the window
    for t, k, d in ((137.9, 'G3', .12), (138.09, 'B3', .14)): N['two'].note(bs, k, t, d, -3, 0, **DRY)
    N['two'].note(bl, 'D4', 138.362, .36, -3, 0, **DRY, rel=.06, bend=lambda u: 1.9 * np.clip((u - .1) / .18, 0, 1)) # and who's that?
mt = Sfz('TrumpetStraightMuteSus')

# ---- all three of them at once, and then it's your turn
def lasting():
    s = Sec(142.0, 156.62, .06, OPEN); strings(s, 142.3, 3.2, 'D3 A3', -15, .9, .8)
    for i, k in enumerate('D4 A4 D5 E5 A5'.split()): s.note(hp, k, 142.35 + i * .13, None, -12 - i * .4, .5 - .2 * i, wet=-5)
    for i, k in enumerate('G4 D5 E5 A5'.split()): s.note(hp, k, 144.2 + i * .13, None, -14 - i * .4, -.3 + .2 * i, wet=-5)
    polka(s, 146.5, 1.2, 'D', 0); he(s, 146.5, 'D3'); both(s, 146.5, 'D4', -8, -.5); she(s, 147.1, 'D4', g=-9, p=-.2); s.note(cp, 'D3', 147.1, .15, -10, .05, **DRY); polka(s, 147.7, 1.2, 'A', -1); he(s, 147.7, 'A2', g=-9); she(s, 148.3, 'A3', g=-11, p=-.2); s.note(cp, 'D3', 148.9, .2, -10, .05, **DRY); s.note(bp, 'D2', 148.9, .25, -10, .05, **DRY)
    for t, k in ((147.4, 'D5'), (151.4, 'A5'), (154.5, 'D6')): s.note(ce, k, t, None, -7, 0, wet=-6, human=False); s.note(gk, k, t, None, -17, .1, wet=-5, human=False) # N, N+, N++
    run(s, 149.9, 'D', 'A', -11, -8); run(s, 151.4, 'A', 'A', -11, -8); strings(s, 149.9, 1.1, 'D3 A3 F#4', -13, .3, .3); strings(s, 151.0, 1.95, 'A2 E3 C#4 E4', -12.5, .3, .25)
    she(s, 149.9, 'F#4', g=-8, p=-.2); both(s, 149.9, 'F#4', -9, -.2); s.note(cl, 'A4', 149.92, .88, -14, -.1, **DRY, rel=.03, att=.04, bend=lambda u: 7 * 4 * np.clip(u / .88, 0, 1) * (1 - np.clip(u / .88, 0, 1)), width=.3); both(s, 150.85, 'A4', -9, .1); shel(s, 151.06, 'A4', .5, -7, .1, wet=-9); [s.note(fs, k, 151.4 + i * E, .12, -13, .2, wet=-5) for i, k in ((3, 'C#5'), (4, 'E5'), (5, 'A5'), (6, 'C#6'))]
    a, c, d = 153.075, 153.6375, 154.2
    for t, ch, lo, g in ((a, 'Bb2 F3 Bb3 D4 F4', 'Bb1', -9), (c, 'C3 G3 C4 E4 G4', 'C2', -7.5)): strum(s, t, ch, g, .5, sg, pan=.3); s.note(ab, lo, t, .5, -6, .1, wet=-14); strings(s, t - .03, .58, ' '.join(ch.split()[1:]), -11 if t < c else -8.5, .12, .08)
    both(s, 153.3, 'F4', -7, .1); gliss(s, hp, [m(k) for k in 'F4 G4 C5 D5 E5 G5 A5'.split()], 153.34, 154.1, -13, -9, pan=.3, wet=-6)
    jig_bars(s, d, (1, 2), -1, ('ac', 'fv', 'fl')); return [s]
def yours():
    s = Sec(156.6, 162., 1.1, OPEN)
    for t, k, g in ((156.7, 'B4', -5), (157.5, 'A4', -6), (158.05, 'F#4', -8), (158.4, 'G#4', -8)): both(s, t, k, g, 0, wet=-8)
    shel(s, 158.42, 'G#4', 2.3, -14, .1, wet=-6, att=.05, rel=.8) # good or bad? It depends what comes in under it
    for i, k in enumerate('D3 B3 E4 G#4 B4 E5'.split()): s.note(hp, k, 159.15 + i * .09, None, -11 - i * .3, -.3 + .1 * i, wet=-4)
    s.note(bp, 'D2', 159.15, 1.5, -12, .05, wet=-10); strings(s, 159.1, 1.6, 'D3 B3 E4 B4', -13.5, .5, 1.1); return [s]
PARTS = (opening, feet, ahead, goal, by_the_book, knowing, volumes, first_look, carousel, watching, apart, asking, lasting, yours)
