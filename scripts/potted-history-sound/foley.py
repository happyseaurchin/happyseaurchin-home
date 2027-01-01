"""The noises, each on its own moment of the film. The recorded ones are all public domain (CC0); the rest are made in noises.py."""
from band import *
import json
TM = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'times.json'))); K = 'g:impact-sounds/'
def auto(x, t0, gain=None, pan=None): # loudness and place moving while it sounds: pairs of (film time, dB) and (film time, -1..1)
    x = x if x.ndim == 2 else np.stack([x, x], 1); t = t0 + np.arange(len(x)) / SR; x = x.copy()
    if gain: x *= dB(np.interp(t, gain[0::2], gain[1::2]))[:, None]
    if pan: p = np.interp(t, pan[0::2], pan[1::2]); mid = x.mean(1); s = (x[:, 0] - x[:, 1]) * .25; x = np.stack([(mid + s) * np.cos((p + 1) * np.pi / 4), (mid - s) * np.sin((p + 1) * np.pi / 4)], 1) * 1.414
    return x
def opening(x, t0, t1, f0, f1): # heard through a gap that widens
    a = nz.lp(x, f0, 2); b = nz.lp(x, (f0 * f1) ** .5, 2); n = len(x); u = np.clip((np.arange(n) / SR - t0) / (t1 - t0), 0, 1)[:, None]; return np.where(u < .5, a * (1 - 2 * u) + b * 2 * u, b * (2 - 2 * u) + x * (2 * u - 1))
def wood(d, off=0.): # birds, for as long as they are wanted: one recording, its second and third time round at another speed
    out = np.zeros((int(d * SR), 2)); t = 0.; i = 0; f = int(.8 * SR)
    while t < d:
        x = found('g:opengameart/forest-1', off if i == 0 else .01, None, (1., .93, 1.07)[i % 3]); x = x[:, ::-1] if i % 2 else x; x = x.copy(); n = min(len(x), len(out) - int(t * SR)); w = np.ones(len(x)); w[:f] = np.linspace(0, 1, f) if i else 1; w[-f:] = np.linspace(1, 0, f); out[int(t * SR):int(t * SR) + n] += (x * w[:, None])[:n]; t += len(x) / SR - .8; i += 1
    return out
def stamp(s, t, g, pan): s.put(found('f:mechanical/mechanical-latch-light'), t - .055, g - 9, pan, box=-10); s.put(found('m:029-stamp'), t, g, pan, box=-9); s.put(even(nz.stamp()), t - .045, g - 4, pan, box=-9)
def clock(s, a, b, g, pan=.1, gap=.5):
    for i, t in enumerate(np.arange(a, b, gap)): s.put(found('g:opengameart/clock_tick-%d' % (3 + i % 2)), t, g, pan, box=-9, width=.3)
def steps(s, kind, ts, g, p0, p1):
    for i, t in enumerate(ts): s.put(found(K + 'footstep_%s_00%d' % (kind, i * 2 % 5), 0., .3), t, g + R.normal(0, .8), p0 + (p1 - p0) * i / max(1, len(ts) - 1), box=-12 if kind != 'grass' else -99, width=.4)
def squeak(s, t, g, pan): s.put(even(nz.squeak(1)), t, g, pan, box=-9); s.put(even(nz.squeak(0)), t + .12, g - 1, pan, box=-9)

def noises():
    A = Sec(0, 3.02, .05); [A.put(found('f:pops/pop-small-bubble'), t, g, 0, box=-9) for t, g in ((.55, -9), (.74, -14), (.93, -12))]
    # the wood, and the road through it
    B = Sec(3.0, 13.62, .08, OPEN); w = wood(6, 1.0); B.put(auto(w, 3.0, (3.0, -60, 3.06, -1.5, 6.5, -1.5, 7.6, -10, 8.7, -50), (3, 0, 6.5, 0, 8.6, .95)), 3.0, 0, width=1); B.put(auto(even(nz.breeze(6)), 3.0, (3.0, -60, 3.1, -17, 6.8, -17, 8.5, -50)), 3.0)
    for i in range(9): B.put(found('g:opengameart/wing_flap-%d' % (1 + i % 2), 0., .14), 3.35 + i * .135, -19 + i * .4, .8 - i * .07)
    eng = found('g:freesound/generator-1', .3, 2.8, .62); B.put(auto(nz.lp(eng, 1900), 6.42, (6.42, -60, 6.6, -14, 7.4, -6, 8.3, -7, 9.15, -60), (6.5, -1, 8.9, 1)), 6.42); B.put(auto(even(nz.car(2.8)), 6.42, (6.42, -60, 6.6, -13, 7.4, -7, 8.3, -8, 9.15, -60), (6.5, -1, 8.9, 1)), 6.42); B.put(auto(even(nz.lp(nz.N(2.8, 3), 130)), 6.42, (6.42, -60, 6.6, -14, 7.4, -6, 8.3, -7, 9.15, -60), (6.5, -1, 8.9, 1)), 6.42)
    for i in range(4): t = 6.75 + i * .625; B.put(even(nz.chuff(i)), t, -15, -1 + (t - 6.5) * .8)
    for t, p, f in ((7.1, -.8, 78), (7.5, -.4, 64), (8.4, .5, 72), (8.64, .8, 60)): B.put(even(nz.thunk(f)), t, -6, p); B.put(found(K + 'impactPlank_medium_00%d' % (f % 5), 0., None, .62), t, -10, p)
    B.put(found('g:opengameart/bird-5', 0., .5), 10.02, -13, 0, box=-8, width=.2); B.put(found('g:opengameart/bird-5', 0., .26), 11.12, -17, 0, box=-6, width=.1)
    for t, g, big in ((10.5, -3, 0), (11.6, -1, 1)): B.put(even(nz.whoosh(.22, 1500, 260)), t - .215, -13, 0); B.put(found('f:cinematic-hits/cinematic-slam-big', 0., 1.3) if big else found('f:impacts/impact-deep-firm'), t, g - 1, 0, wet=-16 if not big else -99); B.put(even(nz.slam(1.3 if big else .9)), t, g - 3, 0, box=-8)
    B.put(auto(found('g:freesound/fridge-1', 1, 2.1), 11.6, (11.6, -60, 12.6, -23, 13.6, -21)), 11.6, width=.3); clock(B, 12.3, 13.5, -15)
    # there and back in the dark
    C = Sec(13.62, 21.68, .03); C.put(nz.lp(found('g:freesound/traffic-4', 2, 8.1), 1100), 13.6, -19, width=.6)
    C.put(found('g:ui-audio/switch7'), 13.865, -18, -.55); C.put(found('g:ui-audio/switch8'), 18.71, -18, -.55)
    steps(C, 'concrete', [13.74 + i * .1222 for i in range(10)], -14, -.5, .4); steps(C, 'concrete', [17.72 + i * .0995 for i in range(10)], -14, .4, -.5); C.put(nz.lp(found('m:057-typing', 0., 2.4), 2600), 15.1, -18, .5, width=.3)
    for d in range(3): b = 18.9 + .92 * d; steps(C, 'concrete', [b + x for x in (.03, .115, .2)], -15, -.5, .4); steps(C, 'concrete', [b + x for x in (.715, .8, .885)], -15, .4, -.5)
    # whatever got in
    D = Sec(21.68, 31.38, .03); clock(D, 21.75, 31.3, -18, .25)
    D.put(auto(even(nz.scurry(.72)), 21.8, None, (21.8, -.8, 22.5, -.3)), 21.8, -13, box=-10); squeak(D, 22.6, -14, -.3); D.put(found('g:rpg-audio/cloth2'), 22.78, -11, .3, box=-10); D.put(found(K + 'impactWood_medium_001'), 23.07, -6, .35, box=-9); D.put(found('g:rpg-audio/creak3'), 23.14, -17, .35, box=-10)
    stamp(D, 23.41, -2, -.35); D.put(auto(even(nz.scurry(.55, 21, 31)), 24.1, None, (24.1, -.3, 24.6, -.95)), 24.1, -13, box=-10)
    for i in range(8): D.put(nz.lp(found('g:opengameart/wing_flap-%d' % (1 + i % 2), 0., .12), 3200), 24.78 + i * .09, -23 + i * 1.7, -.5, box=-10)
    D.put(found(K + 'impactGlass_heavy_001'), 25.51, -7, -.45, box=-8); D.put(even(nz.glassknock()), 25.51, -6, -.45, box=-8); D.put(found('m:099-bonk', 0., .5), 25.51, -7, -.45, box=-8); D.put(nz.hp(found('f:foley/foley-glass-slide', 0., None, .52), 500), 25.95, -11, -.42, box=-8); stamp(D, 26.41, -3, -.4)
    D.put(found('g:opengameart/dig-1'), 27.58, -15, -.35, box=-10); stamp(D, 28.61, -2, -.35); steps(D, 'wood', (28.7, 28.9), -12, .2, -.3)
    for i, t in enumerate((29.08, 29.29, 29.5)): D.put(even(nz.brush(.21, i, 1900)), t, -9, -.4 + .4 * i, box=-10); D.put(found('f:writing-and-drawing/writing-wipe', .02 + .2 * i, .2), t, -10, -.4 + .4 * i, box=-10)
    D.put(even(nz.whoosh(.2, 500, 1700)), 29.71, -14, .5); D.put(found('g:rpg-audio/dropLeather'), 29.9, -11, .6, box=-9); D.put(found('g:rpg-audio/metalPot1', 0., .7), 29.96, -5, .6, box=-9); D.put(even(nz.lid()), 29.96, -9, .6, box=-9); D.put(even(nz.puff()), 30.0, -17, .6)
    # the one that was allowed to stay
    E = Sec(31.36, 36.28, .03); clock(E, 31.75, 34.7, -19, .25); E.put(found('f:risers-and-fallers/riser-1s-soft'), 33.52, -14, 0); E.put(found('f:impacts/impact-heavy-hard'), 34.78, -5, 0, box=-7); E.put(even(nz.slam(.8)), 34.78, -4, 0, box=-8); E.put(found('f:mechanical/mechanical-lock-heavy'), 34.8, -7, .1, box=-8); clock(E, 35.78, 36.2, -17, .25)
    # next door
    G = Sec(36.28, 44.37, .015); clock(G, 36.28, 44.3, -19, .25); G.put(auto(found('g:freesound/fridge-1', 2, 8.1), 36.26, (36.26, -25, 41, -25, 43, -22)), 36.26, width=.3)
    for i in range(6): G.put(found(K + 'footstep_carpet_00%d' % (i % 5)), 36.42 + i * .305, -12, -.6 + i * .22, box=-10)
    G.put(found(K + 'impactWood_medium_002'), 38.01, -7, .55, box=-8); G.put(found('m:099-bonk', 0., .4), 38.01, -13, .55, box=-8)
    for i, (t, p, gp) in enumerate(((40.0, -.8, .47), (40.5, .8, .53), (40.9, -.4, .44), (41.2, .55, .49), (41.5, -.95, .56), (41.7, .95, .46), (41.9, .05, .51), (42.1, -.6, .42), (42.3, .7, .54))): clock(G, t, 44.34, -23, p, gp)
    for n, (t, i, j) in enumerate(TM['pots'][:30]): G.put(found('f:pops/pop-%s-bubble' % ('large', 'medium', 'small')[n % 3]), t, -14 - n * .25, i * .4, box=-9)
    G.put(auto(nz.lp(found('g:freesound/traffic-4', 3, 4.2), 900), 40.2, (40.2, -60, 42, -24, 44.3, -18)), 40.2)
    # a person, actual size
    H = Sec(44.4, 49.88, .03); H.put(even(nz.rootpush(1.5)), 44.68, -10); H.put(found('g:opengameart/leaves-2'), 44.95, -14, .1); H.put(found('f:whooshes/whoosh-slow-soft'), 44.62, -11); H.put(auto(wood(3.5, 4.0), 45.2, (45.2, -40, 45.8, -4, 48.45, -3, 48.72, -60)), 45.2); H.put(found('f:everyday-props/props-zip'), 46.28, -18, -.85)
    H.put(found('f:reverse-whooshes/reverse-whoosh-short-strong'), 48.36, -8); H.put(found('f:pops/pop-large-in'), 48.83, -9); H.put(auto(nz.lp(found('g:freesound/traffic-4', 6, 1.1), 900), 48.8, (48.8, -50, 49.0, -20, 49.8, -19)), 48.8)
    # pot-bound
    I = Sec(49.88, 55.78, .03); I.put(found('m:166-pencil-write', .6, 1.3), 50.02, -12, 0, box=-10); [I.put(found('f:pops/pop-medium-in'), t, -12, p, box=-9) for t, p in ((51.42, -.25), (51.6, .25))]
    I.put(found('f:everyday-props/props-box-open'), 52.66, -5, .25, box=-9); I.put(found('f:bounce-spin-zoom/move-spring'), 52.76, -8, .3, box=-9); [I.put(found('m:133-servo'), t, -15, .3, box=-9) for t in (53.34, 53.69, 54.0)]; [I.put(found('m:134-servo', 0., .3), t, -18, .3, box=-9) for t in (54.52, 54.84, 55.16, 55.46)]
    # more
    J = Sec(55.78, 64.08, .02)
    for i, t in enumerate(TM['mail']): p = -.6 if i % 2 == 0 else .6; x = found('g:casino-audio/card-slide-%d' % (1 + i % 8)); J.put(auto(x, t, None, (t, p, t + .5, -p)), t, -10, box=-11)
    for i in range(12): J.put(found('g:casino-audio/card-place-%d' % (1 + i % 4)), 56.6 + i * .145, -19 + i * .25, R.uniform(-.7, .7), box=-10)
    for i, (t, x, a) in enumerate(TM['boxes']): p = (x - 540) / 420; J.put(found('g:rpg-audio/bookPlace%d' % (1 + i % 3), 0., None, .66 + .06 * (i % 4)), t, -8 + a, p, box=-10); J.put(found(K + 'impactSoft_heavy_00%d' % (i % 5), 0., .25, 1.25), t, -11 + a, p, box=-10)
    for f in range(9): t = 60.63 + .21 * f; J.put(found(K + 'impactPlank_medium_00%d' % (f % 5), 0., .3, .6 + .05 * f), t, -10, 0, box=-12)
    J.put(auto(nz.lp(found('g:freesound/traffic-4', 5, 2.3), 1500), 60.5, (60.5, -18, 62.0, -18, 62.66, -24, 62.7, -60)), 60.5); J.put(found('m:176-elevator-ding', 0., 1.), 62.36, -12, .2, box=-11)
    J.put(even(nz.whoosh(.2, 1300, 260)), 63.2, -14); J.put(found('f:impacts/impact-deep-soft'), 63.38, -3, 0, box=-8); J.put(found('g:rpg-audio/bookPlace2', 0., None, .55), 63.38, -4, 0, box=-8); J.put(even(nz.oof()), 63.43, -12, 0, box=-9)
    # what it did
    L = Sec(64.06, 76.68, .012); L.put(auto(even(nz.car(1.66)), 64.06, (64.06, -40, 64.12, -13, 65.66, -13, 65.71, -60)), 64.06, width=.5); [L.put(found('g:opengameart/bicycle_horn-1', 0., .2), t, -13, .2) for t in (65.0, 65.24)]
    L.put(auto(found('g:freesound/frying_sizzle-2', 2, 1.66), 65.71, (65.71, -40, 65.76, -16, 67.32, -15, 67.36, -60)), 65.71, pan=.4, width=.5); [L.put(found('f:swishes-and-zips/swish-soft'), t, -12, .5) for t in (65.8, 66.54)]; [L.put(even(nz.plap()), t, -9, .5, box=-10) for t in (66.37, 67.11)]
    from score import bleep
    for k, (t, n) in enumerate(zip([67.457 + .2424 * i for i in range(7)], 'D5 E5 F#5 G5 A5 B5 C#6'.split())): L.put(even(bleep(n, .07)), t, -13, -.3 + k * .15, box=-9); L.put(found(K + 'impactMetal_light_00%d' % (k % 5), 0., .12), t, -20, -.3 + k * .15, box=-9)
    for k, (t, n) in enumerate(zip((67.51, 67.76, 68.01, 68.26, 68.51, 68.76), 'A4 G4 F#4 E4 D4 C#4'.split())): L.put(even(bleep(n, .07)), t, -14, .6 - k * .15, box=-9)
    L.put(found('g:rpg-audio/cloth1'), 69.32, -7, -.1, box=-9); L.put(even(nz.sofa(.9)), 69.36, -14, -.1, box=-9); clock(L, 69.3, 75.3, -21, .2)
    for i in range(5): L.put(found('f:foley/foley-fabric-slide', 0., .26), 71.12 + i * .349, -12, .2 + .1 * (-1) ** i, box=-10)
    L.put(found('g:opengameart/leaves-1', 0., .4), 72.5, -15, .1, box=-10); stamp(L, 73.21, -4, .1); L.put(even(nz.brush(.24, 5, 1900)), 73.45, -8, .2, box=-10); L.put(found('f:writing-and-drawing/writing-wipe', .02, .26), 73.45, -9, .2, box=-10); L.put(found('f:foley/foley-paper-slide'), 73.66, -12, .5, box=-10)
    for i, t in enumerate((74.6, 74.82)): L.put(found('m:133-servo'), t - .05, -17, .2, box=-9); L.put(found(K + 'impactMetal_light_00%d' % i, 0., .15), t, -15, .2, box=-9)
    stamp(L, 75.41, 0, -.1); L.put(even(nz.slam(.7)), 75.41, -7, -.1, box=-8); clock(L, 75.8, 76.6, -18, .2); L.put(found('f:whooshes/whoosh-slow-soft'), 75.94, -13, .2)
    # a question, and a wall
    Q = Sec(76.68, 82.5, .5); clock(Q, 76.8, 80.75, -19, .2); Q.put(found('f:whooshes/whoosh-medium-soft'), 77.3, -18, .2); Q.put(found('m:134-servo', 0., .3), 77.56, -17, .15, box=-9); Q.put(found(K + 'impactPlank_medium_002', 0., None, 1.35), 80.21, -5, .2, box=-8); Q.put(even(nz.clatter()), 80.21, -8, .2, box=-8)
    for i, t in enumerate((80.02, 80.25, 80.48)): Q.put(found('m:133-servo'), t - .05, -18, .2 + .1 * i, box=-9); Q.put(found(K + 'impactMetal_light_00%d' % i, 0., .15), t, -16, .2 + .1 * i, box=-9)
    Q.put(even(nz.grind(1.5)), 80.8, -7, .5, box=-10); Q.put(found(K + 'impactPlank_medium_003', 0., None, .5), 80.82, -11, .5)
    # out
    O = Sec(80.9, LEN - .01, 1.1, OPEN); O.put(auto(opening(wood(34, 0.), .1, 1.5, 420, 9000), 80.9, (80.9, -60, 81.2, -16, 82.2, -1, 86, -4, 92, -6, 98, -8, 104.3, -9, 104.37, -40, 105.4, -18, 107.6, -3, 110.8, -4, 111.3, -8, 114.9, -11)), 80.9); O.put(auto(even(nz.breeze(34)), 80.9, (80.9, -60, 82.2, -17, 90, -19, 104.3, -20, 104.5, -26, 107.7, -20, 114.9, -26)), 80.9)
    O.put(found('g:casino-audio/card-slide-4'), 84.9, -13, 0); O.put(found('g:casino-audio/card-place-1'), 85.27, -12, .1); steps(O, 'grass', [83.72 + i * .2856 for i in range(10)], -15, -.3, .1)
    for i in range(30): O.put(found(K + 'footstep_grass_00%d' % (i % 5), 0., .25), 83.4 + i * .135, -22 + R.normal(0, 1), -.5 + i * .04)
    for i in range(8): O.put(found('g:opengameart/wing_flap-%d' % (1 + i % 2), 0., .14), 90.0 + i * .125, -21, -.8 + i * .07)
    squeak(O, 91.0, -21, .6)
    for i in range(46): t = 92.3 + i * .076; O.put(found(K + 'footstep_grass_00%d' % (i % 5), 0., .22), t, -20 + R.normal(0, 1.2), .7 * np.sin(t * 3.5))
    O.put(auto(nz.lp(found('g:opengameart/crowd-1', 1, 7.), 2600), 97.4, (97.4, -60, 99.6, -23, 103.6, -23, 104.33, -60)), 97.4); [O.put(found('m:172-cup-clink'), t, g, p) for t, g, p in ((100.9, -17, .3), (101.15, -20, .1), (102.9, -18, .4))]; O.put(auto(nz.lp(found('g:sci-fi-sounds/thrusterFire_000', 0., 5.), 1200), 99.2, (99.2, -60, 100, -27, 103, -28, 104.2, -60)), 99.2, 0, .5)
    O.put(auto(even(nz.crickets(3.)), 104.36, (104.36, -40, 104.5, -19, 105.6, -20, 107.2, -60)), 104.36); O.put(nz.lp(found('g:freesound/rooster-1'), 3000), 104.5, -19, -.6, wet=-2)
    O.put(found('f:pops/pop-small-bubble'), 111.5, -13, -.5); O.put(found('f:pops/pop-medium-bubble'), 111.74, -10, -.3); squeak(O, 111.95, -19, -.25); [O.put(found('f:pops/pop-small-in'), 112.2 + i * .06, -17 - i, -.5) for i in range(5)]
    return [A, B, C, D, E, G, H, I, J, L, Q, O]
