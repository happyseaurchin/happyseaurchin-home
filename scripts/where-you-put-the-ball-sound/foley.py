"""The noises of 'Where you put the ball', each on its own moment of the film. What's recorded is public domain (CC0). The rest is arithmetic,
from ../potted-history-sound/noises.py."""
from score import *
K = 'g:impact-sounds/'; PEN = 'f:writing-and-drawing/writing-marker-'; rnd = np.random.default_rng(21)
def auto(x, t0, gain=None, pan=None, lowpass=None): # loudness and place moving while it sounds: film time and dB, film time and -1 to 1
    x = (x if x.ndim == 2 else np.stack([x, x], 1)).copy(); t = t0 + np.arange(len(x)) / SR
    if lowpass: x = behind_glass(x, t0, lowpass)
    if gain: x *= dB(np.interp(t, gain[0::2], gain[1::2]))[:, None]
    if pan: p = np.interp(t, pan[0::2], pan[1::2]); mid = x.mean(1); d = (x[:, 0] - x[:, 1]) * .25; x = np.stack([(mid + d) * np.cos((p + 1) * np.pi / 4), (mid - d) * np.sin((p + 1) * np.pi / 4)], 1) * 1.414
    return x
def lasts(name, d, at=0., speeds=(1., .94, 1.06)): # as much of one recording as it takes, each time round at another speed
    out = np.zeros((int(d * SR), 2)); t = 0.; i = 0; f = int(.7 * SR)
    while t < d:
        x = found(name, at if i == 0 else .02, None, speeds[i % len(speeds)]); x = (x[:, ::-1] if i % 2 else x).copy(); n = min(len(x), len(out) - int(t * SR)); w = np.ones(len(x)); w[-f:] = np.linspace(1, 0, f)
        if i: w[:f] = np.linspace(0, 1, f)
        out[int(t * SR):int(t * SR) + n] += (x * w[:, None])[:n]; t += len(x) / SR - .7; i += 1
    return out
def kick(s, t, g=-8, p=0., hard=0): s.put(found('f:impacts/impact-medium-soft', 0., None, 1.06), t, g, p, wet=-20, width=.3); s.put(even(nz.thunk(104 if hard else 92)), t, g - 5, p, width=.2); hard and s.put(found(K + 'impactPunch_medium_000', 0., .2, 1.15), t, g - 7, p, wet=-20, width=.3)
def trap(s, t, g=-15, p=0.): s.put(found('f:impacts/impact-light-soft', 0., None, 1.1), t, g, p, wet=-22, width=.3)
def land(s, t, g=-10, p=0., grass=1): s.put(found('f:impacts/impact-light-soft', 0., None, .84), t, g, p, wet=-20, width=.3); s.put(even(nz.thunk(76)), t, g - 6, p); grass and s.put(found(K + 'footstep_grass_002', 0., .2), t, g - 9, p, width=.4)
def tick(s, t, g=-9, p=0., rate=1.): s.put(found(PEN + 'tick', 0., None, rate), t - .03, g, p, box=-12, width=.3)
def cross(s, t, g=-8, p=0.): s.put(found(PEN + 'draw', 0., .4, 2.3), t - .01, g, p, box=-12, width=.3); s.put(found(PEN + 'draw', .5, .5, 2.3), t + .17, g, p, box=-12, width=.3)
def strike(s, t, g=-13, p=0.): s.put(found(PEN + 'draw', 0., .4, 1.9), t - .02, g, p, box=-12, width=.3) # a word crossed out
def grass(s, ts, g, p0, p1):
    for i, t in enumerate(ts): s.put(found(K + 'footstep_grass_00%d' % (i % 5), 0., .2), t, g + rnd.normal(0, 1), p0 + (p1 - p0) * i / max(1, len(ts) - 1), width=.4)
def pop(s, t, g=-15, p=0., big=1): s.put(found('f:pops/pop-%s-bubble' % ('medium' if big else 'small')), t, g, p, box=-11, width=.2)
def turn(s, t, g=-15): s.put(found('f:whooshes/whoosh-medium-soft', 0., None, .8), t, g, 0, width=.8) # one part of the film slides in over another
def book(s, t, g=-5, p=0.): s.put(found('f:everyday-props/props-book-close', 0., None, .9), t - .05, g, p, wet=-20); s.put(found('g:rpg-audio/bookPlace1', 0., None, .8), t - .05, g - 2, p, wet=-20)
def flock(d, seed=1, lo=260, hi=1900): # a great many wings a long way off: air, coming and going. (Flap by flap it sounds like gunfire)
    t = nz.T(d); out = []
    for c in (0, 1): sw = .5 + .3 * np.sin(TAU * .21 * t + seed + c * .7) + .2 * np.sin(TAU * .47 * t + 2 * seed + c); out.append(nz.bp(nz.sweep(d, lo * 1.6, hi * .6, 2.6, seed * 10 + c), lo, hi, 1) * np.clip(sw, .1, 1) ** 1.3)
    return even(nz.nz(np.stack(out, 1)))
def air(d, seed=2): return even(nz.breeze(d, seed))
def snore(up=1): return nz.hp(found('g:freesound/snore-2', 1.5, 1.55, .92) if up else found('g:freesound/snore-2', .1, .85, .9), 120) # in through the nose, and out again
def murmur(d, at=1.): a, b = lasts('g:opengameart/crowd-1', d, at, (1., .9, 1.08)), lasts('g:opengameart/crowd-1', d, at + 6.3, (1.1, 1.02, .93)); return (a + b[:, ::-1]) * .7 # a whole room of it, and nobody in particular
TAU = 2 * np.pi

def noises():
    # ---- the football. It's out of doors, and quiet
    A = Sec(0, 40.2, .25, OPEN); A.put(auto(air(41), 0, (0, -60, .8, -33, 24.6, -33, 32.3, -36, 39, -33, 40.2, -60)), 0); A.put(auto(nz.lp(lasts('g:opengameart/forest-3', 41), 5000), 0, (0, -60, 1, -36, 31, -36, 32.4, -50, 35, -38, 40.2, -60)), 0)
    grass(A, [.25 + i * .31 for i in range(6)], -25, -.9, -.45); grass(A, [.4 + i * .31 for i in range(5)], -25, .9, .15); turn(A, 24.58, -19)
    for t, g in ((2.0, -7), (2.62, -12), (3.0, -17)): land(A, t, g, -.34, 0)
    for t, p, q in ((5.5, HE, .1), (6.8, .1, HE), (7.95, HE, .1), (9.1, .1, HE)): kick(A, t, -9, p); trap(A, t + .6, -17, q)
    tick(A, 6.2, -12, .05); tick(A, 7.5, -12, -.35); kick(A, 10.45, -7, HE, 1); land(A, 11.37, -8, .5); land(A, 11.68, -19, .55); cross(A, 11.8, -9, .5); A.put(found('g:rpg-audio/cloth1'), 11.95, -21, .1, width=.3)
    A.put(even(nz.whoosh(.84, 700, 3200, peak=.9)), 13.96, -17); [A.put(found('f:interface/click-rocker-soft'), t, -19) for t in (13.95, 14.84)] # the film, wound back
    kick(A, 15.65, -7, HE, 1); land(A, 16.57, -10, .3); trap(A, 17.05, -13, .25); tick(A, 17.2, -10, .25); A.put(found('f:pops/pop-small-in'), 15.02, -21, .35)
    grass(A, [15.2 + i * .19 for i in range(10)], -23, .1, .3); grass(A, [17.15 + i * .172 for i in range(32)], -23, -.5, .0); grass(A, [17.25 + i * .172 for i in range(32)], -24, .2, .4)
    for t, a, b in ((17.65, .2, .3), (19.15, .1, .3)): kick(A, t, -9, a); land(A, t + .78, -16, b); trap(A, t + 1.1, -16, b)
    kick(A, 20.65, -8, .2); land(A, 21.45, -8, -.5); cross(A, 21.95, -9, -.5); grass(A, (22.0, 22.25, 22.5), -22, .3, .5); A.put(found('g:rpg-audio/cloth1'), 22.5, -22, .3, width=.3)
    for t in (24.75, 25.38, 25.95): trap(A, t, -22, -.5)
    kick(A, 26.1, -8, -.5); land(A, 27.15, -13, .3); trap(A, 27.6, -19, .33); A.put(found(PEN + 'write', 0., .55, 1.2), 27.58, -11, .3, box=-12)
    grass(A, [29.7 + i * .165 for i in range(15)], -23, -.5, .4); kick(A, 31.0, -8, .3); A.put(found('f:impacts/impact-light-firm', 0., None, 1.2), 32.0, -8, .45, wet=-18); kick(A, 32.0, -14, .45)
    A.put(found('f:swishes-and-zips/swish-soft', 0., None, .85), 32.36, -9, .6, wet=-14); A.put(found('f:celebration/celebration-popper'), 32.42, -19, .5, wet=-14); A.put(auto(nz.hp(murmur(4, 2.), 250), 32.3, (32.3, -60, 32.45, -11, 33.4, -14, 35.2, -60)), 32.3, wet=-12); A.put(auto(found('g:opengameart/applause-1', 2., 3.), 32.5, (32.5, -60, 32.8, -18, 33.8, -20, 35.2, -60)), 32.5, wet=-14); A.put(found('m:083-laugh-track', 0., None, 1.12), 33.5, -20, .4, wet=-12)
    tick(A, 33.1, -13, .15); [tick(A, t, -19, p, .8) for t, p in ((35.28, -.5), (36.48, .1), (37.68, .6))]
    # ---- the book
    B = Sec(40.1, 68.3, .1); turn(B, 40.18, -17)
    for t, p in ((41.05, HE), (47.1, SHE), (51.2, HE)): pop(B, t, -15, p); pop(B, t + .17, -21, -p, 0)
    strike(B, 42.609, -12, SHE); strike(B, 48.034, -12, HE); strike(B, 52.5, -12, SHE); tick(B, 44.65, -8, SHE); tick(B, 49.8, -8, HE); cross(B, 53.5, -7, SHE)
    for a, p in ((46.5, 0), (50.7, 0)): B.put(found('f:swishes-and-zips/swish-soft', 0., None, .8), a, -21, p)
    for i in range(7): t = 55.7 + i * .46; pop(B, t, -17 + i * .6, SHE if i % 2 == 0 else HE); B.put(found('f:interface/click-tap-soft'), t + .05, -17, 0, box=-12)
    B.put(even(nz.whoosh(.42, 1900, 260, peak=.92)), 64.14, -11); B.put(found('f:impacts/impact-deep-firm'), 64.55, -3, 0, box=-9); book(B, 64.55, -1); B.put(found('f:booms-and-bass/boom-hit-soft', 0., 1.), 64.55, -9); B.put(found('g:opengameart/page_turn-2', 0., .6), 64.72, -18, .2, box=-12)
    for i in range(9): tick(B, 65.5 + i * .26, -9 + (i % 2), (-.3, .35, -.4, .5, -.15, .2, .6, -.55, .4)[i], 1.25)
    # ---- the birds, by the book
    C = Sec(68.1, 84.7, .1, OPEN); turn(C, 68.18, -17); C.put(auto(flock(17, 4), 68.1, (68.1, -60, 68.5, -14, 70.5, -17, 73, -23, 79, -22, 84.7, -21), (68.1, 1, 70.1, 0, 84.7, -.1)), 68.1, wet=-14); C.put(auto(lasts('g:opengameart/forest-1', 16.5, 2.), 68.1, (68.1, -60, 68.6, -19, 71, -22, 73, -27, 84.7, -25), (68.1, .9, 70.1, 0)), 68.1)
    pop(C, 69.75, -16, HE); pop(C, 70.3, -20, SHE, 0); pop(C, 72.8, -15, HE); C.put(found('f:writing-and-drawing/writing-pencil-write', 0., .9, 1.1), 74.45, -11, 0, box=-12)
    for i, (t, a) in enumerate(((76.6, 77.35), (77.95, 78.7), (79.3, 80.05), (80.55, 81.3), (81.65, 82.4))): p = HE if i % 2 else SHE; pop(C, t, -17, p); tick(C, a, -10, -p)
    # ---- and the birds
    D = Sec(84.6, 110.3, .12, OPEN); D.put(found('g:opengameart/page_turn-1', 0., .4), 84.72, -17); book(D, 85.1, -7); D.put(found('g:rpg-audio/cloth2'), 85.4, -19, -.3, width=.3); D.put(found('g:rpg-audio/cloth1'), 85.62, -19, .3, width=.3)
    D.put(auto(air(26.5), 84.6, (84.6, -60, 86.2, -31, 97.8, -32, 98.8, -25, 101, -25, 102.5, -32, 110.2, -32)), 84.6); D.put(auto(lasts('g:opengameart/forest-1', 26, 3.), 85, (85, -60, 86.4, -22, 89, -25, 97.6, -25, 98.5, -60, 102, -60, 103.4, -29, 105.6, -29, 106.4, -22, 109, -22, 110.2, -30)), 85)
    D.put(auto(flock(14.2, 7), 85.4, (85.4, -60, 86.0, -15, 87.5, -19, 97.8, -20, 98.25, -11, 99.3, -20, 99.5, -60), (85.4, 0, 88, -.5, 91, .5, 94, -.4, 97.8, 0)), 85.4, wet=-12)
    D.put(auto(flock(9.4, 8), 101, (101, -60, 101.8, -21, 103.2, -16, 104.2, -22, 106, -21, 107.8, -13, 109.2, -15, 110.2, -40), (101, -.2, 106, 0, 110.2, 1)), 101, wet=-12)
    for t, p in ((88.1, HE), (92.5, HE), (104.1, HE), (97.72, HE), (98.42, SHE)): pop(D, t, -17, p)
    for t, p in ((90.85, .4), (95.15, .4)): tick(D, t, -10, p); [D.put(nz.lp(found('g:opengameart/wing_flap-2', 0., None, 1.25 + .05 * i), 2400), t + .46 + i * .125, -20 - i, p + .07 * i, wet=-10) for i in range(6)]
    # ---- at the window, over the sill, and in
    F = Sec(110.1, 142.0, .2, ROOMY); turn(F, 110.18, -17); F.put(auto(air(12), 110.2, (110.2, -60, 111, -31, 119.9, -31, 121.4, -60)), 110.2)
    TH = (110, 640, 115.7, 640, 116.9, 1500, 119.9, 1700, 120.85, 16000, 143, 16000)
    F.put(auto(murmur(33), 110.2, (110.2, -60, 110.8, -13, 119.9, -13, 121, -15, 131.5, -15, 132.2, -20, 135.8, -20, 136.5, -15, 139.5, -14, 140.2, -11, 141.5, -14, 142, -30), None, TH), 110.2, width=1.); F.put(auto(found('g:opengameart/dishes-2'), 113.2, None, (113, .3, 115, .4), TH), 113.2, -8)
    book(F, 115.72, -8); F.put(found('f:mechanical/mechanical-slider-heavy', 0., None, .86), 119.95, -8, 0, wet=-18); F.put(found('g:rpg-audio/creak2'), 120.0, -18, .1); F.put(found(K + 'impactWood_medium_001', 0., None, .9), 120.74, -7, 0, wet=-16)
    for t, p in ((121.16, -.3), (121.38, .3)): F.put(found('g:rpg-audio/cloth3'), t, -13, p, width=.3); F.put(found('f:swishes-and-zips/swish-soft', 0., None, .9), t + .1, -17, p); F.put(found(K + 'footstep_wood_00%d' % (2 if p < 0 else 4)), t + .82, -8, p, wet=-15)
    F.put(found('f:whooshes/whoosh-slow-soft', 0., None, 1.), 122.35, -17); [F.put(auto(found('f:whooshes/whoosh-medium-soft', 0., None, .62), t, None, (t, .8, t + .85, -.8)), t, -14) for t in (127.2, 131.7, 136.2)]
    for t, g, p, k in ((123.95, -20, .7, 171), (126.3, -22, -.6, 172), (130.3, -21, .5, 172), (135.3, -23, -.5, 171), (137.3, -21, .6, 171)): F.put(found('m:%d-cup-clink' % k), t, g, p, wet=-12)
    F.put(found('m:083-laugh-track', 0., None, .94), 129.98, -15, .15, wet=-14); F.put(found('m:083-laugh-track', 0., None, 1.08), 139.98, -16, .3, wet=-14); F.put(found('m:083-laugh-track', 0., None, .86), 140.15, -17, -.4, wet=-14)
    for t, up, g in ((131.95, 1, -10), (133.25, 0, -14), (134.25, 1, -9), (135.5, 0, -15)): F.put(snore(up), t, g, .12, wet=-16) # he's still asleep
    for t, k, p in ((139.575, 171, -.05), (139.61, 172, .06)): F.put(found('m:%d-cup-clink' % k), t, -9, p, wet=-10)
    F.put(found('f:celebration/celebration-popper'), 139.5, -20, 0, wet=-12); F.put(auto(found('f:celebration/celebration-applause-small'), 139.7, (139.7, -60, 139.9, -17, 141.2, -19, 142, -40)), 139.7, wet=-12)
    # ---- all of it at once
    G = Sec(141.9, 162.0, .8, OPEN); turn(G, 141.98, -18); G.put(auto(lasts('g:opengameart/crowd-1', 15, 4.), 142, (142, -14, 144.2, -25, 153.9, -27, 154.25, -13, 155.4, -16, 156.6, -40), (142, 0, 144.2, .55, 157, .55), (142, 3200, 144.2, 700, 153.9, 700, 154.2, 5000, 156.6, 2500)), 142, wet=-14)
    G.put(auto(air(20), 142, (142, -60, 144, -33, 160.5, -33, 162, -60)), 142); G.put(auto(flock(20, 11), 142, (142, -60, 143.5, -26, 149.8, -24, 152, -27, 162, -31), (142, 0, 152, -.3, 162, .3)), 142, wet=-12); G.put(auto(lasts('g:opengameart/forest-1', 20, 6.), 142, (142, -60, 144.5, -29, 149.5, -29, 150, -25, 152.8, -25, 153.3, -33, 156.5, -33, 157, -27, 162, -28)), 142)
    kick(G, 146.5, -10, -.65); trap(G, 147.1, -17, -.45); tick(G, 147.2, -12, -.5); kick(G, 149.9, -9, -.45); land(G, 150.85, -15, .05); trap(G, 151.25, -16, .1); grass(G, [150.0 + i * .19 for i in range(7)], -24, -.1, .1); kick(G, 153.3, -8, .1, 1)
    G.put(found('f:swishes-and-zips/swish-soft', 0., None, .85), 154.2, -12, .6, wet=-14); G.put(found('f:celebration/celebration-popper'), 154.2, -21, .6, wet=-12); G.put(auto(found('f:celebration/celebration-applause-small'), 154.3, (154.3, -60, 154.5, -19, 155.8, -22, 156.6, -40), (154, .5, 157, .5)), 154.3, wet=-14); G.put(found('m:083-laugh-track', 0., None, 1.02), 155.1, -20, .6, wet=-12)
    kick(G, 156.7, -5, .2, 1); G.put(even(nz.whoosh(.7, 420, 1500, peak=.8)), 156.78, -15); land(G, 157.5, -8, .05, 0); land(G, 158.05, -11, 0, 0); land(G, 158.4, -15, 0, 0)
    return [A, B, C, D, F, G]
