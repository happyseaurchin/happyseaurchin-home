/* OCTOPUS, MANY — keel's octopus world forked to hold one to four octopuses on one seabed, each a team of arms
 * (lane octopus-carry.1, 19 Dec 2026, at David's word to weft: 'put these games up online … plugged in properly with
 * multiplayer and scalability'; the decision spine:game-universe 1.8, GO from David, keel and weft: 'an arm or an ant a
 * phone and the world on the host's'; and David on 6 Dec 2026: 'The multiplayer is also for each entity, or different
 * teams as colonies or octopus'). Inlined by scripts/build-pull-together.mjs after keel's scripts; keel's page and its
 * world (window.OCTO) stand as built, and this reads only what they export (KINDS, World, L).
 *
 * KEEL'S PHYSICS, PER BODY: each arm's stick says where its tip should be from the middle of its own octopus; Grip takes
 * hold of what is under the tip; holding, the arm pulls the grip towards the stick and the body the other way, so a light
 * thing comes to the mouth, a heavy one or the seabed draws the body to it unless its other arms hold it, sand gives under
 * a hard pull and rock holds. His numbers are kept as his world states them (its constants are not exported). What is
 * new is only what several bodies need: a seabed that grows with them (200 across for one, 260 for two, 300 for three or
 * four, its rocks and food in proportion), the octopuses shouldering each other apart, a crab fleeing whichever is
 * nearest, a thing eaten by the octopus whose mouth it reaches while one of that octopus's arms holds it (a tug of war
 * between two octopuses is the strongest haul's), and each body's own lead for the arms nobody holds.
 *
 * ACROSS PHONES (ways:game-plug 2.21): the host's phone steps this world; snap() is what it sends twenty times a second,
 * small (the bodies, every arm packed seven bytes, the things that moved, the gulps); roster() is the things themselves,
 * sent on the ordered channel when one is eaten or born; every other phone builds the same world from the same seed and
 * seating (the rocks and the first things the same), never steps it, and overwrites it with setView() between two
 * snapshots. draw() is keel's drawing for several bodies, each in its team's colour, the arm this phone holds marked.
 * Pure world and drawing; the page is scripts/pull-together-phones.js. */
(function () {
  'use strict';
  const O = window.OCTO;
  if (!O || !O.World || !O.KINDS) return;
  const KINDS = O.KINDS, L = O.L || 15, TAU = Math.PI * 2;
  /* keel's numbers (his world's own constants, not exported): arm stiffness and strength, what sand and rock hold before
     they give, the body's weight, drag and seabed friction, its radius */
  const K_ARM = 7, F_MAX = 36, SAND = 28, ROCK = 200, M_BODY = 2, DRAG = 0.28, FRIC = 8, R_BODY = 3.2;
  const ORDER = [0, 4, 2, 6, 1, 5, 3, 7];   // keel's deal of arms round the body, the people's first
  const KIND_LIST = ['shell', 'crab', 'clam'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const r2 = (v) => Math.round(v * 100) / 100;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => { const t = atob(String(s || '')), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };

  /* the teams: keel's coral octopus first, then three more, each its body's two tones and its arms' colour */
  const TEAMS = [
    { name: 'Coral', ink: '#ff8a6a', hi: '#ff9a7e', lo: '#b8503a', arm: '#c9583f' },
    { name: 'Violet', ink: '#b9a3ff', hi: '#cdbbff', lo: '#5b45a6', arm: '#7a61c2' },
    { name: 'Teal', ink: '#5fe0cf', hi: '#93f2e5', lo: '#1b7d76', arm: '#27958b' },
    { name: 'Amber', ink: '#ffcf5a', hi: '#ffe293', lo: '#a3701c', arm: '#bf8a2a' }
  ];
  const SIZES = [200, 200, 260, 300, 300];
  const SPOTS = [[[0, 0]], [[-0.2, 0], [0.2, 0]], [[-0.2, -0.2], [0.2, 0.2], [0.2, -0.2]], [[-0.2, -0.2], [0.2, 0.2], [0.2, -0.2], [-0.2, 0.2]]];

  /* spec: [{ team, people: [p, …] }], one to four bodies, each its players' person numbers in seat order; opt: { spare:
     'follow' | 'help' | 'limp', limit: seconds }. The same seed and spec make the same seabed on every phone. */
  function World(opt, seed, spec) {
    const rng = this.rng = mulberry32((seed >>> 0) || 1);
    spec = (spec && spec.length ? spec : [{ team: 0, people: [] }]).slice(0, 4);
    this.opt = Object.assign({ spare: 'follow', limit: 120 }, opt || {});
    const B = spec.length, S = this.S = SIZES[B], c = S / 2, k = (S * S) / 40000;
    this.k = k; this.t = 0; this.over = false; this.limit = this.opt.limit; this.score = 0; this.nextId = 1;
    this.bodies = spec.map((s, j) => ({ j, team: s.team | 0, x: c + SPOTS[B - 1][j][0] * S, y: c + SPOTS[B - 1][j][1] * S, vx: 0, vy: 0, a: -Math.PI / 2, score: 0, eaten: [0, 0, 0], lead: null, leadT: -9, fx: 0, fy: 0, arms: [] }));
    this.rocks = [];
    const nRocks = Math.round(26 * k);
    for (let n = 0; n < 600 * k && this.rocks.length < nRocks; n++) {
      const r = 3 + rng() * 7, x = r + rng() * (S - 2 * r), y = r + rng() * (S - 2 * r);
      if (this.bodies.some((b) => Math.hypot(x - b.x, y - b.y) < r + 14)) continue;
      if (this.rocks.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r + 8)) continue;
      this.rocks.push({ x, y, r, seed: Math.floor(rng() * 1e6) });
    }
    this.items = [];
    const ns = Math.round(26 * k), nc = Math.round(12 * k), nk = Math.round(8 * k);
    this.clams0 = nk; this.minFood = Math.round(32 * k);
    for (let i = 0; i < ns + nc + nk; i++) this.spawn(i < ns ? 'shell' : i < ns + nc ? 'crab' : 'clam');
    this.arms = [];
    this.bodies.forEach((b, j) => {
      for (let q = 0; q < 8; q++) {
        const root = -Math.PI / 2 + q * TAU / 8;
        const arm = { i: j * 8 + q, q, body: j, root, tip: [b.x + Math.cos(root) * R_BODY * 2, b.y + Math.sin(root) * R_BODY * 2], ctl: [Math.cos(root) * 0.25, Math.sin(root) * 0.25], want: false, grip: null, person: -1, phase: q / 8, slip: 0, snapTo: null, stats: { grips: 0, gripT: 0, hauled: 0, brought: 0, pts: 0 } };
        this.arms.push(arm); b.arms.push(arm);
      }
      (spec[j].people || []).slice(0, 8).forEach((p, n) => { b.arms[ORDER[n]].person = p; });
    });
    this.events = []; this.fx = []; this.rosterV = 1;
  }
  World.prototype.spawn = function (kind) {
    const rng = this.rng, K = KINDS[kind], S = this.S;
    for (let n = 0; n < 200; n++) {
      const x = 6 + rng() * (S - 12), y = 6 + rng() * (S - 12);
      if (this.bodies.some((b) => Math.hypot(x - b.x, y - b.y) < 20)) continue;
      if (this.rocks.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + K.r + 2)) continue;
      const it = { id: this.nextId++, kind, x, y, vx: 0, vy: 0, r: K.r, m: K.m, held: 0, a: rng() * TAU, seed: Math.floor(rng() * 1e6), scare: 0 };
      this.items.push(it); this.rosterV = (this.rosterV || 0) + 1;
      return it;
    }
  };
  World.prototype.onRock = function (x, y) { for (const q of this.rocks) if (Math.hypot(x - q.x, y - q.y) < q.r) return true; return false; };
  World.prototype.itemAt = function (x, y) {
    let best = null, bd = Infinity;
    for (const it of this.items) { const d = Math.hypot(it.x - x, it.y - y); if (d < it.r + 1.6 && d - it.r < bd) { bd = d - it.r; best = it; } }
    return best;
  };
  World.prototype.gripPoint = function (g) { return g.item ? [g.item.x + g.off[0], g.item.y + g.off[1]] : [g.x, g.y]; };
  World.prototype.armOf = function (p) { return this.arms.find((a) => a.person === p) || null; };
  /* a player's control: where their arm's tip should be (a stick up to one), whether to hold on, and, as Grip goes down
     on a phone that drew its own tip ahead of the host, where that phone saw the tip, so the grip lands where it was
     seen (within eight units of the host's tip: no further) */
  World.prototype.control = function (p, stick, want, at) {
    const arm = this.armOf(p); if (!arm) return;
    if (stick && isFinite(stick[0]) && isFinite(stick[1])) { const m = Math.hypot(stick[0], stick[1]); arm.ctl = m > 1 ? [stick[0] / m, stick[1] / m] : [stick[0], stick[1]]; }
    if (want && !arm.want && !arm.grip && at && isFinite(at[0]) && isFinite(at[1])) arm.snapTo = [at[0], at[1]];
    arm.want = !!want;
  };
  /* the arms nobody holds, keel's helper for each body: take what comes in reach, or walk the body (following its
     players' lead, or towards the nearest food), each arm a step behind the last */
  World.prototype.helper = function (arm) {
    const b = this.bodies[arm.body];
    if (this.opt.spare === 'limp') { arm.want = false; const sw = 0.25 * Math.sin(this.t * 0.7 + arm.i * 1.7); arm.ctl = [Math.cos(arm.root + sw) * 0.55, Math.sin(arm.root + sw) * 0.55]; return; }
    const follow = this.opt.spare === 'follow';
    if (arm.grip && arm.grip.item) {
      arm.want = true;
      const g = this.gripPoint(arm.grip), dx = g[0] - b.x, dy = g[1] - b.y, d = Math.hypot(dx, dy) || 1, pull = Math.max(0, d / L - 0.45);
      arm.ctl = [dx / d * pull, dy / d * pull];
      return;
    }
    if (arm.claim && (arm.claim.gone || arm.claim.held)) { arm.claim.claimBy = null; arm.claim = null; }
    if (!arm.claim && !follow) {
      let best = null, bd = Infinity;
      for (const it of this.items) {
        if (it.held || it.claimBy != null) continue;
        const d = Math.hypot(it.x - b.x, it.y - b.y); if (d > L * 0.95) continue;
        const da = Math.abs(wrap(Math.atan2(it.y - b.y, it.x - b.x) - arm.root));
        if (da < bd) { bd = da; best = it; }
      }
      if (best && bd < 1.2) { arm.claim = best; best.claimBy = arm.i; }
    }
    if (arm.claim) {
      const it = arm.claim;
      if (arm.grip) { arm.want = false; return; }
      arm.ctl = [(it.x - b.x) / L, (it.y - b.y) / L];
      arm.want = Math.hypot(arm.tip[0] - it.x, arm.tip[1] - it.y) < it.r + 0.8;
      if (Math.hypot(it.x - b.x, it.y - b.y) > L * 1.05) { it.claimBy = null; arm.claim = null; }
      return;
    }
    let ga;
    if (follow) {
      if (b.lead == null || this.t - b.leadT > 2.5) { arm.want = !!arm.grip && !arm.grip.item; arm.ctl = arm.grip ? arm.ctl : [Math.cos(arm.root) * 0.5, Math.sin(arm.root) * 0.5]; return; }
      ga = b.lead;
    } else {
      const spare = b.arms.filter((a) => a.person < 0 || a.gone).length;
      let goal = null, gd = Infinity;
      for (const it of this.items) { if (it.kind === 'clam' && it.held === 0 && spare < 4) continue; const d = Math.hypot(it.x - b.x, it.y - b.y); if (d < gd) { gd = d; goal = it; } }
      if (!goal) { arm.want = false; return; }
      ga = Math.atan2(goal.y - b.y, goal.x - b.x);
    }
    const a = ga + clamp(wrap(arm.root - ga) * 0.35, -0.7, 0.7);
    const ph = ((this.t / 1.5 + arm.phase) % 1 + 1) % 1;
    if (ph < 0.3) { arm.want = false; arm.ctl = [Math.cos(a) * 0.95, Math.sin(a) * 0.95]; }
    else if (ph < 0.85) { arm.want = true; const f = (ph - 0.3) / 0.55, reach = 0.95 - 1.3 * f; arm.ctl = [Math.cos(a) * reach, Math.sin(a) * reach]; }
    else { arm.want = false; arm.ctl = [Math.cos(a) * -0.2, Math.sin(a) * -0.2]; }
  };
  World.prototype.step = function (dt) {
    if (this.over) { this.t += dt; return; }
    let left = dt;
    while (left > 1e-9) { const h = Math.min(1 / 120, left); left -= h; this.sub(h); }
    const before = this.items.length;
    this.items = this.items.filter((it) => !it.gone);
    if (this.items.length !== before) this.rosterV++;
    while (this.items.filter((i) => i.kind !== 'clam').length < this.minFood) { if (!this.spawn(this.rng() < 0.6 ? 'shell' : 'crab')) break; }
    this.fx = this.fx.filter((f) => this.t - f.t < f.life);
    if (this.t >= this.limit) { this.over = true; this.events.push({ t: this.t, kind: 'end' }); }
  };
  World.prototype.sub = function (h) {
    this.t += h;
    const rng = this.rng;
    for (const b of this.bodies) {
      let lx = 0, ly = 0;
      for (const arm of b.arms) if (arm.person >= 0 && !arm.gone) { const m = Math.hypot(arm.ctl[0], arm.ctl[1]); if (m > 0.45) { lx += arm.ctl[0] / m; ly += arm.ctl[1] / m; } }
      if (Math.hypot(lx, ly) > 0.3) { b.lead = Math.atan2(ly, lx); b.leadT = this.t; }
      b.fx = 0; b.fy = 0;
    }
    for (const arm of this.arms) if (arm.person < 0 || arm.gone) this.helper(arm);   // an arm whose player left is the octopus's own again
    for (const it of this.items) { it.fx = 0; it.fy = 0; }
    for (const arm of this.arms) {
      const b = this.bodies[arm.body];
      arm.slip = Math.max(0, (arm.slip || 0) - h);
      const cm = Math.hypot(arm.ctl[0], arm.ctl[1]), cx = cm > 1 ? arm.ctl[0] / cm : arm.ctl[0], cy = cm > 1 ? arm.ctl[1] / cm : arm.ctl[1];
      const want = [b.x + cx * L, b.y + cy * L];
      if (arm.grip && !arm.want) { if (arm.grip.item) arm.grip.item.held--; arm.grip = null; }
      if (!arm.grip) {
        const dx = want[0] - arm.tip[0], dy = want[1] - arm.tip[1], d = Math.hypot(dx, dy), sp = 38 * h;
        if (d > sp) { arm.tip[0] += dx / d * sp; arm.tip[1] += dy / d * sp; } else { arm.tip[0] = want[0]; arm.tip[1] = want[1]; }
        if (arm.want && arm.snapTo) {   // the grip lands where its phone saw the tip, within eight units of this one
          const sx = b.x + arm.snapTo[0], sy = b.y + arm.snapTo[1];
          if (Math.hypot(sx - arm.tip[0], sy - arm.tip[1]) < 8 && Math.hypot(arm.snapTo[0], arm.snapTo[1]) <= L + 0.01) { arm.tip[0] = sx; arm.tip[1] = sy; }
        }
        arm.snapTo = null;
        const rx = arm.tip[0] - b.x, ry = arm.tip[1] - b.y, rd = Math.hypot(rx, ry);
        if (rd > L) { arm.tip[0] = b.x + rx / rd * L; arm.tip[1] = b.y + ry / rd * L; }
        if (arm.want) {
          const it = this.itemAt(arm.tip[0], arm.tip[1]);
          if (it) { arm.grip = { item: it, off: [arm.tip[0] - it.x, arm.tip[1] - it.y] }; it.held++; }
          else arm.grip = { x: arm.tip[0], y: arm.tip[1], rock: this.onRock(arm.tip[0], arm.tip[1]) };
          arm.stats.grips++;
        }
        continue;
      }
      const g = this.gripPoint(arm.grip);
      let Fx = K_ARM * (g[0] - want[0]), Fy = K_ARM * (g[1] - want[1]);
      const Fm = Math.hypot(Fx, Fy);
      if (Fm > F_MAX) { Fx *= F_MAX / Fm; Fy *= F_MAX / Fm; }
      if (Math.hypot(g[0] - b.x, g[1] - b.y) > L * 1.25) { if (arm.grip.item) arm.grip.item.held--; arm.grip = null; continue; }
      if (arm.grip.item) { arm.grip.item.fx -= Fx; arm.grip.item.fy -= Fy; }
      else {
        const lim = arm.grip.rock ? ROCK : SAND, f = Math.hypot(Fx, Fy);
        if (f > lim) { const s = (f - lim) / K_ARM * 4 * h; arm.grip.x -= Fx / f * s; arm.grip.y -= Fy / f * s; Fx *= lim / f; Fy *= lim / f; arm.slip = 0.2; }
        arm.stats.hauled += Math.max(0, (b.vx * Fx + b.vy * Fy) / (Math.hypot(Fx, Fy) || 1)) * h;
      }
      b.fx += Fx; b.fy += Fy;
      arm.stats.gripT += h;
      arm.tip = this.gripPoint(arm.grip);
    }
    for (const b of this.bodies) {
      const F = Math.hypot(b.fx, b.fy), sp = Math.hypot(b.vx, b.vy);
      if (sp < 0.3 && F < FRIC * M_BODY) { b.vx = 0; b.vy = 0; }
      else {
        const ux = sp > 1e-6 ? b.vx / sp : 0, uy = sp > 1e-6 ? b.vy / sp : 0, dec = DRAG * sp * sp + FRIC;
        b.vx += (b.fx / M_BODY - ux * dec) * h; b.vy += (b.fy / M_BODY - uy * dec) * h;
        if (sp > 1e-6 && b.vx * ux + b.vy * uy <= 0 && F < FRIC * M_BODY) { b.vx = 0; b.vy = 0; }
      }
      b.x += b.vx * h; b.y += b.vy * h;
      if (Math.hypot(b.vx, b.vy) > 0.5) b.a = Math.atan2(b.vy, b.vx);
      this.collide(b, R_BODY);
    }
    /* the octopuses shoulder each other apart */
    for (let i = 0; i < this.bodies.length; i++) for (let j = i + 1; j < this.bodies.length; j++) {
      const p = this.bodies[i], q = this.bodies[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), m = R_BODY * 2.2;
      if (d < m && d > 1e-6) { const s = (m - d) / 2, ux = dx / d, uy = dy / d; p.x -= ux * s; p.y -= uy * s; q.x += ux * s; q.y += uy * s; }
    }
    for (const it of this.items) {
      const K = KINDS[it.kind];
      let ax = it.fx, ay = it.fy;
      if (it.kind === 'crab') {
        let nb = null, nd = Infinity;
        for (const b of this.bodies) { const d = Math.hypot(it.x - b.x, it.y - b.y); if (d < nd) { nd = d; nb = b; } }
        if (nb && nd < 18) { const dx = it.x - nb.x, dy = it.y - nb.y, d = nd || 1, side = (it.seed % 2) ? 1 : -1; ax += (dx / d * 0.6 - dy / d * side) * 9; ay += (dy / d * 0.6 + dx / d * side) * 9; it.scare += h; }
        if (it.held) { ax += (rng() - 0.5) * 30; ay += (rng() - 0.5) * 30; }
      }
      if (it.held) {
        let ate = null;
        for (const b of this.bodies) {
          if (Math.hypot(it.x - b.x, it.y - b.y) < R_BODY + it.r * 0.6 && b.arms.some((a) => a.grip && a.grip.item === it)) { ate = b; break; }
        }
        if (ate) { this.eat(it, ate); continue; }
      }
      const f = Math.hypot(ax, ay), hold = K.stick;
      if (f <= hold && Math.hypot(it.vx, it.vy) < 0.3) { it.vx = 0; it.vy = 0; continue; }
      const sc = f > 0 ? Math.max(0, f - hold) / f : 0;
      it.vx += (ax * sc / it.m - 2.5 * it.vx) * h; it.vy += (ay * sc / it.m - 2.5 * it.vy) * h;
      it.x += it.vx * h; it.y += it.vy * h;
      this.collide(it, it.r);
    }
  };
  World.prototype.collide = function (o, r) {
    for (const q of this.rocks) {
      const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy), m = q.r + r * 0.6;
      if (d < m && d > 1e-6) { o.x = q.x + dx / d * m; o.y = q.y + dy / d * m; const vn = o.vx * dx / d + o.vy * dy / d; if (vn < 0) { o.vx -= vn * dx / d; o.vy -= vn * dy / d; } }
    }
    o.x = clamp(o.x, r, this.S - r); o.y = clamp(o.y, r, this.S - r);
  };
  /* eaten by the octopus whose mouth it reached: its points that octopus's, credited to its own arms that held it */
  World.prototype.eat = function (it, b) {
    const K = KINDS[it.kind], ki = KIND_LIST.indexOf(it.kind);
    it.gone = true; this.score += K.pts; b.score += K.pts; if (ki >= 0) b.eaten[ki]++;
    const holders = this.arms.filter((a) => a.grip && a.grip.item === it);
    for (const a of holders) { a.grip = null; if (a.body === b.j) { a.stats.brought++; a.stats.pts += K.pts; } }
    const mine = holders.filter((a) => a.body === b.j);
    this.events.push({ t: this.t, kind: 'eat', item: it.kind, pts: K.pts, body: b.j, arms: mine.map((a) => a.i), people: mine.filter((a) => a.person >= 0).map((a) => a.person) });
    this.fx.push({ kind: 'gulp', x: it.x, y: it.y, t: this.t, life: 0.5 });
  };
  World.prototype.hud = function (me) {
    const arm = me == null ? null : this.armOf(me), mine = arm ? this.bodies[arm.body] : null;
    const others = this.bodies.filter((b) => b !== mine).map((b) => TEAMS[b.team].name + ' ' + b.score);
    return { left: (mine ? 'Points ' + mine.score : 'Points ' + this.score) + (others.length && mine ? ' · ' + others.join(' · ') : ''), right: Math.max(0, Math.ceil(this.limit - this.t)) + ' s', bar: 1 - this.t / this.limit };
  };
  /* what each octopus and each arm did: the host's count, sent to every phone at the end */
  World.prototype.outcome = function () {
    return {
      bodies: this.bodies.map((b) => ({ j: b.j, team: b.team, score: b.score, eaten: b.eaten.slice() })),
      arms: this.arms.filter((a) => a.person >= 0).map((a) => ({ person: a.person, body: a.body, q: a.q, brought: a.stats.brought, pts: a.stats.pts, grips: a.stats.grips, gripT: Math.round(a.stats.gripT), hauled: Math.round(a.stats.hauled / 6.4 * 10) / 10 })),
      spare: (() => { const s = this.arms.filter((a) => a.person < 0); return { n: s.length, brought: s.reduce((x, a) => x + a.stats.brought, 0), pts: s.reduce((x, a) => x + a.stats.pts, 0) }; })()
    };
  };

  /* ---------- across phones: what the host sends, and the copy every other phone draws ---------- */
  /* the arms, seven bytes each: the tip (a two-hundredth of a unit), the stick (to a hundred and twenty-seventh), and
     whether it holds, holds rock, slips, holds a thing */
  function packArms(w) {
    const u = new Uint8Array(w.arms.length * 7);
    w.arms.forEach((a, i) => {
      const o = i * 7, tx = clamp(Math.round(a.tip[0] * 200), 0, 65535), ty = clamp(Math.round(a.tip[1] * 200), 0, 65535);
      u[o] = tx >> 8; u[o + 1] = tx & 255; u[o + 2] = ty >> 8; u[o + 3] = ty & 255;
      u[o + 4] = clamp(Math.round(a.ctl[0] * 127), -127, 127) & 255; u[o + 5] = clamp(Math.round(a.ctl[1] * 127), -127, 127) & 255;
      u[o + 6] = (a.grip ? 1 : 0) | (a.grip && a.grip.rock ? 2 : 0) | (a.slip > 0 ? 4 : 0) | (a.grip && a.grip.item ? 8 : 0) | (a.want ? 16 : 0);
    });
    return b64(u);
  }
  function unpackArms(s, n) {
    const u = unb64(s), out = [];
    for (let i = 0; i < n && (i + 1) * 7 <= u.length; i++) {
      const o = i * 7, i8 = (v) => (v > 127 ? v - 256 : v);
      out.push([((u[o] << 8) | u[o + 1]) / 200, ((u[o + 2] << 8) | u[o + 3]) / 200, i8(u[o + 4]) / 127, i8(u[o + 5]) / 127, u[o + 6]]);
    }
    return out;
  }
  /* twenty times a second: the bodies, the arms, the things that moved in the last second (all of them every second
     snapshot in forty), the gulps. Small: about 420 characters for one octopus, 1.1 KB for four. */
  World.prototype.snap = function () {
    this._sn = (this._sn || 0) + 1;
    const all = this._sn % 40 === 1, moved = [];
    for (const it of this.items) {
      const was = it._sx == null ? null : [it._sx, it._sy];
      if (!was || Math.abs(was[0] - it.x) > 0.01 || Math.abs(was[1] - it.y) > 0.01) it._mt = this.t;
      it._sx = it.x; it._sy = it.y;
      if (all || this.t - (it._mt == null ? -9 : it._mt) < 1) moved.push([it.id, r2(it.x), r2(it.y)]);
    }
    return {
      t: r2(this.t), o: this.over ? 1 : 0, v: this.rosterV,
      b: this.bodies.map((b) => [r2(b.x), r2(b.y), r2(b.a), b.score]),
      a: packArms(this), m: moved,
      f: this.fx.map((f) => [r2(f.x), r2(f.y), r2(f.t)])
    };
  };
  /* the things themselves, on the ordered channel whenever one is eaten or born: id, kind, place, turn, seed */
  World.prototype.roster = function () { return { v: this.rosterV, i: this.items.map((it) => [it.id, KIND_LIST.indexOf(it.kind), r2(it.x), r2(it.y), r2(it.a), it.seed]) }; };
  function applyRoster(v, ro) {
    if (!ro || !ro.i || (v._rv != null && ro.v < v._rv)) return;
    v._rv = ro.v;
    const had = new Map(v.items.map((it) => [it.id, it]));
    v.items = ro.i.map((e) => {
      const kind = KIND_LIST[e[1]] || 'shell', K = KINDS[kind], o = had.get(e[0]);
      if (o) { o.kind = kind; return o; }
      return { id: e[0], kind, x: e[2], y: e[3], vx: 0, vy: 0, r: K.r, m: K.m, held: 0, a: e[4], seed: e[5], scare: 0 };
    });
  }
  /* the copy a phone draws: the same seabed from the same seed and seating, never stepped */
  function view(opt, seed, spec) { const v = new World(opt, seed, spec); v.isView = true; v._rv = v.rosterV; return v; }
  const lerp = (a, b, u) => a + (b - a) * u, lerpA = (a, b, u) => a + wrap(b - a) * u;
  /* the view at the host's moment rt, between snapshots a and b (b may be a) */
  function setView(v, a, b, rt) {
    const u = b === a || b.t <= a.t ? 0 : clamp((rt - a.t) / (b.t - a.t), 0, 1);
    v.t = rt; v.over = !!b.o;
    v.bodies.forEach((bd, j) => {
      const x = a.b[j], y = b.b[j] || x; if (!x) return;
      bd.x = lerp(x[0], y[0], u); bd.y = lerp(x[1], y[1], u); bd.a = lerpA(x[2], y[2], u); bd.score = y[3];
    });
    if (!a._arms) a._arms = unpackArms(a.a, v.arms.length);
    if (!b._arms) b._arms = unpackArms(b.a, v.arms.length);
    v.arms.forEach((arm, i) => {
      const x = a._arms[i], y = b._arms[i] || x; if (!x) return;
      const jump = (x[4] & 1) !== (y[4] & 1);
      arm.tip = jump ? [y[0], y[1]] : [lerp(x[0], y[0], u), lerp(x[1], y[1], u)];
      arm.ctl = [lerp(x[2], y[2], u), lerp(x[3], y[3], u)];
      const fl = y[4];
      arm.grip = fl & 1 ? (fl & 8 ? { item: true, x: arm.tip[0], y: arm.tip[1] } : { x: arm.tip[0], y: arm.tip[1], rock: !!(fl & 2) }) : null;
      arm.slip = fl & 4 ? 0.2 : 0; arm.want = !!(fl & 16);
    });
    const byId = new Map(v.items.map((it) => [it.id, it]));
    const pa = new Map((a.m || []).map((e) => [e[0], e])), pb = new Map((b.m || []).map((e) => [e[0], e]));
    for (const [id, e] of pb) {
      const it = byId.get(id); if (!it) continue;
      const o = pa.get(id) || e;
      it.x = lerp(o[1], e[1], u); it.y = lerp(o[2], e[2], u);
    }
    v.fx = (b.f || []).map((f) => ({ kind: 'gulp', x: f[0], y: f[1], t: f[2], life: 0.5 })).filter((f) => rt - f.t < f.life && rt >= f.t - 0.05);
  }

  /* ---------- drawing: keel's seabed and octopus, for several octopuses ---------- */
  function seabed(S, k) {
    const c = document.createElement('canvas'); c.width = Math.ceil(S * k); c.height = Math.ceil(S * k);
    const g = c.getContext('2d'), rng = mulberry32(11);
    g.fillStyle = '#c9b48a'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < S * S * 0.35; i++) {
      const x = rng() * c.width, y = rng() * c.height, r = (0.2 + rng() * 0.5) * k;
      g.fillStyle = `hsla(${38 + rng() * 14},${25 + rng() * 20}%,${55 + rng() * 22}%,${0.25 + rng() * 0.3})`;
      g.beginPath(); g.ellipse(x, y, r * 1.5, r, rng() * 3, 0, TAU); g.fill();
    }
    g.strokeStyle = 'rgba(120,100,70,.12)'; g.lineWidth = Math.max(1, k * 0.3);
    for (let y = 0; y < c.height; y += k * 5) { g.beginPath(); for (let x = 0; x <= c.width; x += k * 2) g.lineTo(x, y + Math.sin(x / (k * 7) + y) * k * 1.2); g.stroke(); }
    return c;
  }
  /* view: { x0, y0 } the world's corner at ox, oy; k pixels a unit; colors the people's; me the person this phone is,
     whose arm is marked and whose tip and stick may be drawn ahead of the host's (own: { tip, ctl }) */
  World.prototype.draw = function (ctx, ox, oy, k, view, colors, me, own) {
    const X = (x) => ox + (x - view.x0) * k, Y = (y) => oy + (y - view.y0) * k, t = this.t;
    const gk = Math.min(k, 2400 / this.S);
    if (!this._g || this._gk !== gk) { this._g = seabed(this.S, gk); this._gk = gk; }
    ctx.drawImage(this._g, X(0), Y(0), this.S * k, this.S * k);
    ctx.save(); ctx.globalAlpha = 0.12;
    for (let i = 0; i < Math.round(6 * this.S / 200); i++) { const x = X((i * 37 + t * 3) % this.S); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, Y(this.S / 2), 6 * k, this.S * k, 0.3, 0, TAU); ctx.fill(); }
    ctx.restore();
    const vw = ctx.canvas.width, vh = ctx.canvas.height, off = (x, y, r) => x + r < -20 || y + r < -20 || x - r > vw + 20 || y - r > vh + 20;
    for (const q of this.rocks) {
      if (off(X(q.x), Y(q.y), q.r * k * 1.2)) continue;
      const rng = mulberry32(q.seed), pts = [];
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9; pts.push([X(q.x) + Math.cos(a) * q.r * k * (0.85 + rng() * 0.3), Y(q.y) + Math.sin(a) * q.r * k * (0.85 + rng() * 0.3)]); }
      ctx.beginPath(); pts.forEach((p, i) => { const n = pts[(i + 1) % 9], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2; if (!i) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my); });
      const p0 = pts[0], p1 = pts[1]; ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); ctx.closePath();
      ctx.fillStyle = '#6f7a74'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(120,170,110,.35)'; ctx.beginPath(); ctx.arc(X(q.x) - q.r * k * 0.3, Y(q.y) - q.r * k * 0.25, q.r * k * 0.35, 0, TAU); ctx.fill();
    }
    for (const it of this.items) {
      const x = X(it.x), y = Y(it.y), r = it.r * k, K = KINDS[it.kind];
      if (off(x, y, r * 2)) continue;
      if (it.kind === 'shell') { ctx.fillStyle = K.col; ctx.beginPath(); ctx.moveTo(x, y + r * 0.6); ctx.arc(x, y + r * 0.6, r * 1.2, -Math.PI * 0.85, -Math.PI * 0.15); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(140,100,60,.6)'; ctx.lineWidth = 1; for (let q = -2; q <= 2; q++) { const a = -Math.PI / 2 + q * 0.3; ctx.beginPath(); ctx.moveTo(x, y + r * 0.6); ctx.lineTo(x + Math.cos(a) * r * 1.15, y + r * 0.6 + Math.sin(a) * r * 1.15); ctx.stroke(); } }
      else if (it.kind === 'crab') {
        ctx.strokeStyle = '#a8442a'; ctx.lineWidth = Math.max(1, k * 0.25);
        for (let q = -1; q <= 1; q++) for (const sd of [-1, 1]) { const w = Math.sin(t * 14 + q + it.seed) * 0.2; ctx.beginPath(); ctx.moveTo(x + sd * r * 0.5, y + q * r * 0.35); ctx.lineTo(x + sd * r * 1.4, y + q * r * 0.55 + w * r); ctx.stroke(); }
        ctx.fillStyle = K.col; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.75, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.55, Math.max(1, r * 0.13), 0, TAU); ctx.arc(x + r * 0.3, y - r * 0.55, Math.max(1, r * 0.13), 0, TAU); ctx.fill();
      } else { ctx.fillStyle = K.col; ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r * 0.85, it.a, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,60,.5)'; ctx.lineWidth = 1.2; for (let q = 1; q <= 3; q++) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.2 * q / 3.4, r * 0.85 * q / 3.4, it.a, 0, TAU); ctx.stroke(); } }
    }
    const rings = [];
    for (const b of this.bodies) {
      const T = TEAMS[b.team] || TEAMS[0];
      for (const arm of b.arms) {
        const isMe = me != null && arm.person === me, useOwn = isMe && own && own.tip;
        const tipX = useOwn ? own.tip[0] : arm.tip[0], tipY = useOwn ? own.tip[1] : arm.tip[1];
        const rx = b.x + Math.cos(arm.root) * R_BODY * 0.8, ry = b.y + Math.sin(arm.root) * R_BODY * 0.8, tx = tipX, ty = tipY;
        const dx = tx - rx, dy = ty - ry, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
        const bend = (arm.grip ? 0.08 : 0.25) * d * Math.sin(t * 2 + arm.i), mx = (rx + tx) / 2 + nx * bend, my = (ry + ty) / 2 + ny * bend;
        const col = arm.person >= 0 && !arm.gone ? colors[arm.person % colors.length] : null;   // an arm whose player left is the octopus's own
        const N = 16, pts = [], wave = (arm.grip ? 0.03 : 0.11) * d;
        for (let q = 0; q <= N; q++) {
          const f = q / N, a1 = (1 - f) * (1 - f), a2 = 2 * f * (1 - f), a3 = f * f, w = wave * f * (1 - f * 0.6) * Math.sin(Math.PI * 1.7 * f + t * 3 + arm.i * 1.3);
          pts.push([a1 * rx + a2 * mx + a3 * tx + nx * w, a1 * ry + a2 * my + a3 * ty + ny * w]);
        }
        for (let q = 0; q < N; q++) { const f = q / N; ctx.strokeStyle = T.arm; ctx.lineWidth = Math.max(1.5, (1.2 - 0.95 * f) * k); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(pts[q][0]), Y(pts[q][1])); ctx.lineTo(X(pts[q + 1][0]), Y(pts[q + 1][1])); ctx.stroke(); }
        if (col) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, (isMe ? 0.4 : 0.28) * k); ctx.beginPath(); for (let q = 1; q <= N; q++) { const P = pts[q]; if (q === 1) ctx.moveTo(X(P[0]), Y(P[1])); else ctx.lineTo(X(P[0]), Y(P[1])); } ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,228,205,.6)';
        for (let q = 3; q < N; q += 2) { ctx.beginPath(); ctx.arc(X(pts[q][0]), Y(pts[q][1]), Math.max(0.8, 0.18 * k), 0, TAU); ctx.fill(); }
        if (arm.grip) { ctx.strokeStyle = arm.slip > 0 && arm.person >= 0 ? '#ff4a3a' : (arm.grip.rock ? '#ffffff' : 'rgba(255,255,255,.8)'); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(X(tx), Y(ty), 0.9 * k, 0, TAU); ctx.stroke(); }
        if (col) {
          const c0 = isMe && own && own.ctl ? own.ctl : arm.ctl, cm = Math.hypot(c0[0], c0[1]), cx = cm > 1 ? c0[0] / cm : c0[0], cy = cm > 1 ? c0[1] / cm : c0[1];
          if (isMe || arm.person >= 0) rings.push([col, X(b.x + cx * L), Y(b.y + cy * L), 1.1 * k, 1.8, true, isMe], [col, X(tx), Y(ty), 1.5 * k, isMe ? 3.4 : 2.6, false, isMe]);
        }
      }
    }
    for (const b of this.bodies) {
      const T = TEAMS[b.team] || TEAMS[0];
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(b.x), Y(b.y), L * k, 0, TAU); ctx.stroke();
      const g = ctx.createRadialGradient(X(b.x) - k, Y(b.y) - k * 1.5, k * 0.5, X(b.x), Y(b.y), R_BODY * k * 1.3);
      g.addColorStop(0, T.hi); g.addColorStop(1, T.lo);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(X(b.x), Y(b.y), R_BODY * k, R_BODY * k * 1.1, 0, 0, TAU); ctx.fill();
      for (const s of [-1, 1]) { const ex = X(b.x) + s * R_BODY * k * 0.4, ey = Y(b.y) - R_BODY * k * 0.1; ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.ellipse(ex, ey, R_BODY * k * 0.24, R_BODY * k * 0.28, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(ex + Math.cos(b.a) * R_BODY * k * 0.08, ey + Math.sin(b.a) * R_BODY * k * 0.1, R_BODY * k * 0.12, 0, TAU); ctx.fill(); }
      if (this.bodies.length > 1) { ctx.font = '600 ' + Math.max(11, Math.round(k * 1.6)) + 'px Inter,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(10,14,24,.55)'; ctx.fillText(String(b.score), X(b.x) + 1, Y(b.y) - R_BODY * k * 1.5 + 1); ctx.fillStyle = T.ink; ctx.fillText(String(b.score), X(b.x), Y(b.y) - R_BODY * k * 1.5); }
    }
    for (const [col, x, y, r, w, dash, isMe] of rings) {
      ctx.globalAlpha = dash ? (isMe ? 0.85 : 0.6) : 1; ctx.setLineDash(dash ? [3, 4] : []);
      ctx.strokeStyle = 'rgba(10,14,24,.55)'; ctx.lineWidth = w + 2.4; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.setLineDash([]);
    for (const f of this.fx) { const a = (t - f.t) / f.life; if (a < 0 || a > 1) continue; ctx.strokeStyle = `rgba(255,255,255,${1 - a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), (1 + a * 4) * k, 0, TAU); ctx.stroke(); }
  };
  /* the small map in the corner: the rocks, the things, every octopus in its colour, this phone's ringed */
  World.prototype.minimap = function (ctx, x, y, m, mineBody) {
    const kk = m / this.S;
    ctx.fillStyle = 'rgba(30,40,50,.7)'; ctx.fillRect(x, y, m, m); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, m, m);
    ctx.fillStyle = 'rgba(160,170,165,.8)'; for (const q of this.rocks) { ctx.beginPath(); ctx.arc(x + q.x * kk, y + q.y * kk, Math.max(1, q.r * kk), 0, TAU); ctx.fill(); }
    for (const it of this.items) { ctx.fillStyle = it.kind === 'crab' ? '#d9603b' : it.kind === 'clam' ? '#b9b3d0' : '#f1dfbd'; ctx.fillRect(x + it.x * kk - 1, y + it.y * kk - 1, 2, 2); }
    for (const b of this.bodies) {
      ctx.fillStyle = (TEAMS[b.team] || TEAMS[0]).ink; ctx.beginPath(); ctx.arc(x + b.x * kk, y + b.y * kk, 3.2, 0, TAU); ctx.fill();
      if (b.j === mineBody) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + b.x * kk, y + b.y * kk, 5, 0, TAU); ctx.stroke(); }
    }
  };

  window.OCTO_MANY = { id: 'octopus', TEAMS, World, view, setView, applyRoster, L, R_BODY, ORDER, KIND_LIST, perBody: 8, maxBodies: 4, snapEvery: 3 };
})();
