// ---------------------------------------------------------------- two phones, through the site's lobby (lane riposte.1, 10 Dec 2026)
/* Hosted at /games/riposte (scripts/build-riposte.mjs), keel's duel is fought across phones through the site's lobby
   (games/lobby.js; its note docs/pages/games-lobby-js.md), at David's word: 'plug it into the beach so that it enables
   multiplayer, i.e. basically 2 players fighting each other … allow an invite so I can play online, invite a person, and
   we can play together … consider how it can be set up for more than 2 players against each other'. Play online, on the
   first screen under the two masters, puts the player straight into a game of their own; Invite sends its link; Fight
   starts a duel on every phone at once.
   WHO FIGHTS: two at a time, the winner staying on. Everyone here stands in one line, the first two fight and everyone
   else watches the duel live; the loser goes to the back of the line and the winner fights the next, so with more than
   two everyone meets everyone in turn. Two of you: a duel and a rematch, as often as you like. Alone: the computer, as on
   keel's own Fight, while the link is out.
   HOW IT CROSSES: the duel is hosted by one of its two fighters, the one who presses Fight (a watcher's Fight asks the
   first of the two to start it). The host's phone runs keel's engine as it always has, fighter A its own; the other
   fighter's phone sends its taps, swipes, holds and steps to the host, and draws the host's duel twenty times a second
   (every word and sound with the state it belongs to, in order), seen from its own side: the squares mirrored left for
   right, as the engine's own canon turns a line for fighter B, so each fighter sees the other as keel drew them. Everyone
   else watches as keel's watching does, Blue below, Red above. The speed, the weapons and where they start are the lobby's
   buttons, the same for both; a pause pauses both phones.
   A CUP (games/cup.js, ?cup=<name>): a team of one a side; its match's two fencers fight with their own weapons at six
   times slower, everyone else in its room watches, and the host's phone writes the winner to the cup. A duel the cup's
   match length runs out on goes to the one with more life left; both falling, or level, is fought again. */
const NET = (() => {
  const N = { lobby: null, cup: null, round: null, line: [], champ: null, done: new Set(), liveAt: 0,
    k: 0, lastK: -1, sendAt: 0, evq: [], overSent: false, force: false, t0: 0, at0: 0, sp: '', cd: -1, askAt: 0, staleSaid: false };
  const MIR = E.DIRV.map(([x, y]) => E.DIRV.findIndex((v) => v[0] === -x && v[1] === y));   // a line turned left for right
  const DISTS = ['out', 'striking', 'close'];
  const FIGHTS = [['own', 'Your own weapons'], ['rapiers', 'Rapiers'], ['longswords', 'Longswords'], ['axes', 'Axes'],
    ['shieldaxe', 'Shield v Dane axe'], ['spear', 'Spear v dagger'], ['rapdag', 'Rapier and dagger v buckler'], ['plate', 'Hammer v sword, in plate']];
  const OUT = ['won', 'lost', 'both fell', 'fled', 'they fled', 'parted'];
  const SWAP_OUT = { won: 'lost', lost: 'won', fled: 'they fled', 'they fled': 'fled' };
  const HSTATE = ['idle', 'windup', 'recover', 'guard', 'parry'];
  const MOVES = ['in', 'out', 'slipL', 'slipR'];
  const EV_KEYS = ['type', 'fi', 'dmg', 'part', 'how', 'glance', 'wound', 'impl', 'heavy', 'late', 'never', 'why', 'move', 'band', 'r', 'c', 'dir', 'hk', 'hold', 'what', 'own', 'lunge'];
  const NEED_ATK = new Set(['launch', 'hit', 'blocked', 'parried', 'driven', 'beaten', 'short', 'evaded', 'glance']);
  const room = () => window.beachRoom || null;
  const fin = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const int3 = (x) => x === 0 || x === 1 || x === 2;
  const dir8 = (x) => Number.isInteger(x) && x >= 0 && x < 8;
  const inf = (x) => (x === Infinity ? -1 : Math.round(x));
  const unInf = (x) => (x === -1 ? Infinity : fin(x, 0));
  const nameOk = (v) => String(v == null ? '' : v).replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);

  /* ---------- what each fencer brings: their own weapons, as chosen under You on the first screen ---------- */
  function kit(x) {
    x = x || {};
    const main = MAINS.includes(x.main) ? x.main : 'rapier';
    const off = E.IMPL[main].hands === 2 ? null : (x.off && OFFS.includes(x.off) ? x.off : null);
    return { main, off, hand: x.hand === 'L' ? 'L' : 'R', armour: E.ARMOUR[x.armour] ? x.armour : 'none' };
  }
  const mine = () => ({ m: S.a.main, o: S.a.off || '', h: S.a.hand, r: S.a.armour });
  const theirs = (x) => kit(x ? { main: x.m, off: x.o, hand: x.h, armour: x.r } : null);
  function cleanCfg(c) {
    if (!c || typeof c !== 'object') return null;
    const side = (x) => (x && typeof x === 'object' ? Object.assign({ name: nameOk(x.name) || 'A fencer', control: 'human', skill: 0.55 }, kit(x)) : null);
    const a = side(c.a), b = side(c.b); if (!a || !b) return null;
    const out = { seed: (+c.seed >>> 0) || 1, pace: lim(fin(+c.pace, 6), 1, 12), approach: 'front', distance: DISTS.includes(c.distance) ? c.distance : 'out', a, b };
    if (c.limit) out.limit = lim(fin(+c.limit, 180000), 60000, 600000);
    return out;
  }
  const swapped = (c) => Object.assign({}, c, { a: c.b, b: c.a });

  /* ---------- the line: winner stays on ---------- */
  function syncLine(ps) {
    const here = ps.map((p) => p.id).sort();
    N.line = N.line.filter((id) => here.includes(id));
    for (const id of here) if (!N.line.includes(id)) N.line.push(id);
    if (N.champ && !here.includes(N.champ)) N.champ = null;
  }
  function nextPair(ps) {
    syncLine(ps);
    const L = N.line; if (L.length < 2) return null;
    if (N.champ) { const o = L.find((id) => id !== N.champ); return o ? [N.champ, o] : null; }
    return [L[0], L[1]];
  }
  function afterDuel(w, l, ids) {   // the loser to the back of the line, or both after a duel nobody won
    const back = w ? [l] : ids.slice();
    N.line = N.line.filter((id) => !back.includes(id)).concat(back.filter(Boolean));
    N.champ = w || null;
  }
  function busy() { return !!(FT && FT.net && !FT.ended && !FT.d.over) || Date.now() - N.liveAt < 2500; }

  /* ---------- the host's duel, packed for the wire ---------- */
  const packH = (H) => ({ s: H.state, u: inf(H.until), a: H.atk ? H.atk.id : 0 });
  const packF = (F) => ({ hp: Math.round(F.hp * 10) / 10, st: Math.round(F.st * 10) / 10, ex: F.exposed || '', dn: F.down ? 1 : 0, da: Math.round(F.downAt),
    sg: Math.round(F.staggerUntil), ri: Math.round(F.riposteUntil), w: F.wounds, ta: F.tally, hm: packH(F.hands.main), ho: packH(F.hands.off),
    ft: { s: F.feet.state, u: Math.round(F.feet.until), m: F.feet.move || '', l: Math.round(F.feet.lastSlipEnd), f: Math.round(F.feet.from || 0) } });
  const packA = (a) => ({ i: a.id, v: a.ver || 0, f: a.fi, h: a.hk, m: a.impl, d: a.kind, r: a.r, c: a.c, x: a.dir == null ? null : a.dir,
    s: Math.round(a.start), p: Math.round(a.impact), w: a.switchedAt == null ? null : Math.round(a.switchedAt) });
  function pack(d) {
    return { n: N.round.n, k: ++N.k, t: Math.round(d.now), pc: d.pace, b: d.band, p: N.sp,
      o: d.over ? { o: d.over.outcome, t: Math.round(d.over.t), by: d.over.by === 0 || d.over.by === 1 ? d.over.by : null } : null,
      f: d.f.map(packF),
      a: d.attacks.filter((a) => !a.done && !a.cancelled).slice(-16).map(packA),
      g: d.guards.filter((g) => !g.gone).slice(-8).map((g) => ({ i: g.id, f: g.fi, h: g.hk, m: d.implKey(d.f[g.fi], g.hk), r: g.r, c: g.c, y: Math.round(g.ready), u: inf(g.until), l: g.hold ? 1 : 0 })),
      q: d.parries.filter((p) => !p.gone).slice(-8).map((p) => ({ i: p.id, f: p.fi, h: p.hk, m: d.implKey(d.f[p.fi], p.hk), r: p.r, c: p.c, x: p.dir == null ? null : p.dir, md: Math.round(p.made), fr: Math.round(p.from), to: Math.round(p.to), us: p.used ? 1 : 0 })) };
  }
  function packE(e) {
    const o = {};
    for (const k of EV_KEYS) if (e[k] !== undefined && (typeof e[k] !== 'object' || e[k] === null)) o[k] = e[k];
    if (e.atk) o.atk = packA(e.atk);
    if (e.was) o.was = { r: e.was.r, c: e.was.c, x: e.was.dir == null ? null : e.was.dir, d: e.was.kind || null };
    return o;
  }

  /* ---------- the host's duel, unpacked on a phone that does not run it: mirrored for fighter B ---------- */
  function unA(x, mir) {
    if (!x || !E.IMPL[x.m] || !int3(x.r) || !int3(x.c) || (x.f !== 0 && x.f !== 1)) return null;
    const dir = dir8(x.x) ? x.x : null;
    return { id: x.i | 0, ver: x.v | 0, fi: mir ? 1 - x.f : x.f, hk: x.h === 'off' ? 'off' : 'main', impl: x.m, kind: x.d === 'cut' ? 'cut' : 'thrust',
      r: x.r, c: mir ? 2 - x.c : x.c, dir: dir == null ? null : mir ? MIR[dir] : dir, start: fin(x.s, 0), impact: fin(x.p, 0),
      switchedAt: x.w == null ? null : fin(x.w, 0), done: false, cancelled: false };
  }
  function unH(x, byId) { if (!x || !HSTATE.includes(x.s)) return { state: 'idle', until: 0 }; return { state: x.s, until: unInf(x.u), atk: byId[x.a] || null }; }
  function unF(F, x, byId) {
    if (!x || typeof x !== 'object') return;
    F.hp = lim(fin(x.hp, F.hp), 0, F.hpMax); F.st = lim(fin(x.st, F.st), 0, 100);
    F.exposed = x.ex === 'L' || x.ex === 'R' || x.ex === 'B' ? x.ex : null;
    F.down = !!x.dn; F.downAt = fin(x.da, 0); F.staggerUntil = fin(x.sg, 0); F.riposteUntil = fin(x.ri, 0);
    if (x.w && typeof x.w === 'object') F.wounds = { L: lim(x.w.L | 0, 0, 9), R: lim(x.w.R | 0, 0, 9), leg: lim(x.w.leg | 0, 0, 9), head: lim(x.w.head | 0, 0, 99) };
    if (x.ta && typeof x.ta === 'object') for (const k of Object.keys(F.tally)) F.tally[k] = fin(x.ta[k], F.tally[k]);
    F.hands.main = unH(x.hm, byId); F.hands.off = unH(x.ho, byId);
    if (x.ft && typeof x.ft === 'object') F.feet = { state: x.ft.s === 'moving' ? 'moving' : 'idle', until: fin(x.ft.u, 0), move: MOVES.includes(x.ft.m) ? x.ft.m : null, lastSlipEnd: fin(x.ft.l, -1e9), from: fin(x.ft.f, 0) };
  }
  function unG(x, mir) {
    if (!x || !E.IMPL[x.m] || !int3(x.r) || !int3(x.c) || (x.f !== 0 && x.f !== 1)) return null;
    return { id: x.i | 0, fi: mir ? 1 - x.f : x.f, hk: x.h === 'off' ? 'off' : 'main', im: E.IMPL[x.m], r: x.r, c: mir ? 2 - x.c : x.c,
      ready: fin(x.y, 0), until: unInf(x.u), hold: !!x.l, gone: false };
  }
  function unP(x, mir) {
    if (!x || !E.IMPL[x.m] || !int3(x.r) || !int3(x.c) || (x.f !== 0 && x.f !== 1)) return null;
    const dir = dir8(x.x) ? x.x : null;
    return { id: x.i | 0, fi: mir ? 1 - x.f : x.f, hk: x.h === 'off' ? 'off' : 'main', im: E.IMPL[x.m], r: x.r, c: mir ? 2 - x.c : x.c,
      dir: dir == null ? null : mir ? MIR[dir] : dir, made: fin(x.md, 0), from: fin(x.fr, 0), to: fin(x.to, 0), used: !!x.us, gone: false };
  }
  function unO(o, mir) {
    if (!o || !OUT.includes(o.o)) return null;
    const by = o.by === 0 || o.by === 1 ? (mir ? 1 - o.by : o.by) : undefined;
    return { outcome: mir && SWAP_OUT[o.o] ? SWAP_OUT[o.o] : o.o, t: fin(o.t, 0), by };
  }
  function unE(x, mir) {
    if (!x || typeof x.type !== 'string' || x.type.length > 20) return null;
    const e = {};
    for (const k of EV_KEYS) if (x[k] !== undefined && (typeof x[k] !== 'object' || x[k] === null)) e[k] = x[k];
    if (e.fi !== undefined) { if (e.fi !== 0 && e.fi !== 1) return null; if (mir) e.fi = 1 - e.fi; }
    if (e.c !== undefined && !int3(e.c)) delete e.c; else if (mir && e.c !== undefined) e.c = 2 - e.c;
    if (e.dir !== undefined && !dir8(e.dir)) delete e.dir; else if (mir && e.dir !== undefined) e.dir = MIR[e.dir];
    if (x.atk) { e.atk = unA(x.atk, mir); if (!e.atk) return null; }
    if (NEED_ATK.has(e.type) && !e.atk) return null;
    if (x.was && typeof x.was === 'object' && int3(x.was.r) && int3(x.was.c)) {
      const wd = dir8(x.was.x) ? x.was.x : null;
      e.was = { r: x.was.r, c: mir ? 2 - x.was.c : x.was.c, dir: wd == null ? null : mir ? MIR[wd] : wd, kind: x.was.d === 'cut' ? 'cut' : 'thrust' };
    }
    if (typeof e.part === 'string') e.part = e.part.slice(0, 40); else delete e.part;
    if (typeof e.why === 'string') e.why = e.why.slice(0, 140); else delete e.why;
    if (e.impl !== undefined && !E.IMPL[e.impl]) delete e.impl;
    if (e.move !== undefined && !MOVES.includes(e.move)) delete e.move;
    if (e.type === 'hit') { e.dmg = fin(e.dmg, 0); if (typeof e.how !== 'string') e.how = 'hit'; }
    return e;
  }
  function applyS(d, s, mir) {
    if (!s || typeof s !== 'object' || typeof s.k !== 'number' || s.k <= N.lastK) return false;   // an older state, overtaken
    N.lastK = s.k;
    d.pace = lim(fin(s.pc, d.pace), 0.5, 20);
    if ([0, 1, 2, 3].includes(s.b)) d.band = s.b;
    const at = Array.isArray(s.a) ? s.a.slice(0, 40).map((x) => unA(x, mir)).filter(Boolean) : [];
    const byId = {}; for (const a of at) byId[a.id] = a;
    d.attacks = at;
    if (Array.isArray(s.f) && s.f.length === 2) for (let k = 0; k < 2; k++) unF(d.f[mir ? 1 - k : k], s.f[k], byId);
    d.guards = (Array.isArray(s.g) ? s.g.slice(0, 20) : []).map((x) => unG(x, mir)).filter(Boolean);
    d.parries = (Array.isArray(s.q) ? s.q.slice(0, 20) : []).map((x) => unP(x, mir)).filter(Boolean);
    d.over = s.o ? unO(s.o, mir) : null;
    N.t0 = fin(s.t, d.now); N.at0 = performance.now(); N.sp = typeof s.p === 'string' ? nameOk(s.p) : '';
    if (Math.abs(S.speed - d.pace) > 0.01) { S.speed = d.pace; syncSpeed(); }
    return true;
  }

  /* ---------- the host: the other fighter's hands in, the duel out ---------- */
  function cleanG(g) {
    if (!g || typeof g !== 'object') return null;
    if (g.kind === 'tap' || g.kind === 'hold' || g.kind === 'slide') return int3(g.r) && int3(g.c) ? { kind: g.kind, r: g.r, c: g.c } : null;
    if (g.kind === 'release') return { kind: 'release' };
    if (g.kind === 'swipe') {
      if (!Array.isArray(g.cells) || !g.cells.length || g.cells.length > 9 || !dir8(g.dir)) return null;
      const cells = g.cells.filter((x) => Array.isArray(x) && int3(x[0]) && int3(x[1])).map((x) => [x[0], x[1]]);
      return cells.length ? { kind: 'swipe', cells, dir: g.dir } : null;
    }
    return null;
  }
  function mirG(g) {
    const o = Object.assign({}, g);
    if (o.c !== undefined) o.c = 2 - o.c;
    if (o.cells) o.cells = o.cells.map(([r, c]) => [r, 2 - c]);
    if (o.dir !== undefined) o.dir = MIR[o.dir];
    return o;
  }
  function cleanAct(a) {
    if (!a || typeof a !== 'object') return null;
    if (a.type === 'move' && MOVES.includes(a.move)) return { type: 'move', move: a.move };
    if (a.type === 'flee') return { type: 'flee' };
    return null;
  }
  function hostIn(from, m) {
    const R = N.round;
    if (!R || !FT || !FT.net || !FT.host || FT.ended || !m || typeof m !== 'object' || m.n !== R.n) return;
    const fi = R.ids.indexOf(from); if (fi < 0) return;
    const d = FT.d;
    if (m.p !== undefined) { if (!d.over) pausedBy(m.p ? R.names[fi] : ''); return; }
    if (m.v !== undefined) { const v = +m.v; if (v >= 1 && v <= 12 && !d.over) { d.setPace(v); S.speed = v; syncSpeed(); N.force = true; } return; }
    if (m.q) { if (!d.over) { d.finish('fled', fi); say(R.names[fi] + ' broke off.', fi === 0 ? 'them' : 'you'); } return; }
    if (paused || d.over || Date.now() < R.goAt) return;
    if (m.a) { const a = cleanAct(m.a); if (a) d.act(fi, a); return; }
    if (m.g) {
      let g = cleanG(m.g); if (!g) return;
      if (fi === 1) g = mirG(g);
      if (g.kind === 'hold' || g.kind === 'slide') { if (d.canGuard(fi, g.r, g.c)) d.interpret(fi, g); }
      else d.interpret(fi, g);
    }
  }
  function hostSend(d) {
    const h = room(), R = N.round; if (!h || !R) return;
    if (d.over && N.overSent) return;   // the end, said once, is said
    const t = performance.now(), evs = N.evq.splice(0, 60);
    const urgent = evs.length > 0 || !!d.over || N.force;
    if (!urgent && t - N.sendAt < (paused ? 250 : 50)) return;
    N.sendAt = t; N.force = false;
    const s = pack(d);
    if (d.over) N.overSent = true;
    if (urgent) { h.send('rp-ev', { n: R.n, s, ev: evs.map(packE) }); return; }   // ordered: every word and sound, with the state it belongs to
    for (const p of h.peers()) if (p.direct) h.send('rp-ws', s, { to: p.id, reliable: false });
  }
  function pausedBy(who) {   // the host: the duel stops for everyone, and the state says who stopped it
    N.sp = nameOk(who); paused = !!N.sp; $('#menu').hidden = !paused;
    if (paused) { syncToggles(); say(N.sp + ' paused the duel.', 'gold'); } else say('On again.', 'gold', true);
    N.force = true; if (FT && FT.d) hostSend(FT.d);
  }

  /* ---------- every phone: a start heard, the state and the end ---------- */
  function heard(x) {
    const b = x && x.body, lb = N.lobby;
    if (!b || b.rp !== 1 || !lb || !lb.joined() || !lb.me()) return;
    const me = lb.me();
    if (!Array.isArray(b.ids) || b.ids.length !== 2 || b.ids.some((id) => typeof id !== 'string' || id.length > 64) || b.ids[0] === b.ids[1]) return;
    if (N.done.has(b.n) || (N.round && N.round.n === b.n)) return;
    const R0 = N.round;
    if (R0 && FT && FT.net && !FT.ended) {   // two starts at once: the lower host's id stands, the same on every phone
      if (!(Date.now() < R0.goAt && String(x.from) < String(R0.host))) return;
    }
    const cfg = cleanCfg(b.cfg); if (!cfg) return;
    if (Array.isArray(b.line)) N.line = b.line.filter((id) => typeof id === 'string' && id.length <= 64).slice(0, 32);
    N.champ = typeof b.champ === 'string' ? b.champ : null;
    const fi = b.ids.indexOf(me);
    const R = N.round = { n: b.n, host: String(x.from), ids: b.ids.slice(), me: fi, mir: fi === 1, goAt: fin(x.at, Date.now() + 3000),
      cup: typeof b.cup === 'string' ? b.cup : '', sides: Array.isArray(b.sides) && b.sides.length === 2 ? b.sides.map((v) => (v === 1 ? 1 : 0)) : [0, 1], names: [cfg.a.name, cfg.b.name] };
    Object.assign(N, { k: 0, lastK: -1, evq: [], overSent: false, force: false, t0: 0, at0: performance.now(), sp: '', saidSp: false, cd: -1, askAt: 0, staleSaid: false, liveAt: Date.now() });
    if (N.own == null) N.own = S.speed;   // this phone's own speed, for the computer, given back when the duels are done
    S.speed = cfg.pace;   // the duel's speed, the same for both: the slider shows it
    Sound.init();
    startDuel(R.mir ? swapped(cfg) : cfg, { watch: fi < 0 });
    FT.net = true; FT.host = R.host === me;
    lb.phase('play');
  }
  function stateIn(from, b, withEv) {
    if (!b || typeof b !== 'object') return;
    const s = withEv ? b.s : b;
    if (s && typeof s === 'object') N.liveAt = s.o ? 0 : Date.now();
    const R = N.round;
    if (!R || !FT || !FT.net || FT.host || from !== R.host || !s || s.n !== R.n) return;
    applyS(FT.d, s, R.mir);
    if (withEv && Array.isArray(b.ev) && screen === 'fight' && !FT.ended) {
      const evs = b.ev.slice(0, 60).map((x) => unE(x, R.mir)).filter(Boolean);
      if (evs.length) handle(FT, evs, performance.now(), true);
    }
  }
  function endIn(from, m) {
    if (!m || typeof m !== 'object' || N.done.has(m.n)) return;
    const R = N.round;
    if (R && R.n === m.n && from !== R.host) return;
    N.done.add(m.n); N.liveAt = 0;
    const w = typeof m.w === 'string' ? m.w : null, l = typeof m.l === 'string' ? m.l : null;
    afterDuel(w, l, R && R.n === m.n ? R.ids : [w, l].filter(Boolean));
    const lb = N.lobby; if (!lb || !lb.joined()) return;
    const pr = nextPair(lb.players());
    if (pr) lb.float('Next: ' + lb.nameOf(pr[0]) + ' v ' + lb.nameOf(pr[1]) + ' · Again starts it', 6000);
  }
  function goneIn(p) {
    const R = N.round, id = p && p.id;
    if (!R || !id || !FT || !FT.net || FT.ended || FT.d.over) return;
    if (FT.host && R.ids.includes(id)) { const fi = R.ids.indexOf(id); FT.d.finish('fled', fi); say(R.names[fi] + ' left the duel.', 'gold'); }
    else if (!FT.host && id === R.host) { FT.ended = true; N.liveAt = 0; if (N.lobby) N.lobby.float(R.names[0] + ' left: the duel is off', 5000); players(); }
  }
  function goIn(from, b) {   // a watcher's Fight, asking this phone, the first of the two, to start the duel
    const lb = N.lobby;
    if (!lb || !lb.joined() || !b || !Array.isArray(b.ids) || b.ids.length !== 2 || b.ids[0] !== lb.me() || busy()) return;
    fight({ players: lb.players(), settings: lb.settings(), groups: lb.groups() }, b.ids);
  }
  function wire() {
    const h = room(); if (!h || N.wired) return; N.wired = true;
    h.on('start', heard);
    h.on('message', (m) => {
      if (!m || typeof m.kind !== 'string' || m.kind.slice(0, 3) !== 'rp-') return;
      if (m.kind === 'rp-in') hostIn(m.from, m.body);
      else if (m.kind === 'rp-ws') stateIn(m.from, m.body, false);
      else if (m.kind === 'rp-ev') stateIn(m.from, m.body, true);
      else if (m.kind === 'rp-end') endIn(m.from, m.body);
      else if (m.kind === 'rp-go') goIn(m.from, m.body);
    });
    h.on('gone', goneIn);
  }

  /* ---------- FIGHT, the lobby's Play: whoever presses it hosts, as fighter A ---------- */
  function alone() {
    const lb = N.lobby;
    lb.float('Nobody else is here yet: Invite sends the link. Meanwhile, the computer.', 5000);
    lb.phase('play');
    Sound.init(); startDuel(cfgFromSettings(false), {}); FT.lobby = true;
  }
  function fight(ctx, forced) {
    const lb = N.lobby, h = room(); if (!lb || !h || !lb.joined()) return;
    wire();
    const me = lb.me(), ps = (ctx && ctx.players) || lb.players(), M = lb.match && lb.match();
    const ready = (id) => ps.some((p) => p.id === id && p.ready);
    let pr = null, sides = [0, 1];
    if (M) {
      const gs = (ctx && ctx.groups) || [], g0 = gs.find((g) => g.side === 0), g1 = gs.find((g) => g.side === 1);
      const a = g0 && g0.ids.find(ready), b = g1 && g1.ids.find(ready);
      if (!a || !b) { lb.float('Both fencers must be here to fight', 4000); return; }
      pr = [a, b];
    } else if (forced) {
      if (!forced.every(ready)) return;
      pr = forced.slice();
    } else {
      if (ps.length < 2) { alone(); return; }
      pr = nextPair(ps);
      if (!pr) return;
    }
    if (!pr.includes(me)) {   // a watcher's Fight: the first of the two starts it, so a duel is always hosted by a fighter
      h.send('rp-go', { ids: pr }, { to: pr[0] });
      lb.float('Starting it: ' + lb.nameOf(pr[0]) + ' v ' + lb.nameOf(pr[1]), 3000);
      return;
    }
    if (pr[1] === me) { pr = [pr[1], pr[0]]; sides = [1, 0]; }
    const s = (ctx && ctx.settings) || lb.settings();
    const choice = M ? 'own' : String(s.fight || 'own'), pre = PRESETS.find((p) => p.id === choice && (!p.b || !p.b.body));
    const side = (i) => {
      if (pre) return kit(Object.assign({ main: 'sword', off: '', hand: 'R', armour: 'none' }, i === 0 ? pre.a : pre.b));
      if (pr[i] === me) return kit(S.a);
      const p = ps.find((x) => x.id === pr[i]); return theirs(p && p.x);
    };
    const cfg = { seed: (Math.random() * 4294967296) >>> 0, pace: M ? 6 : lim(+s.pace || 6, 1, 12), approach: 'front',
      distance: M ? 'out' : DISTS.includes(s.dist) ? s.dist : 'out',
      a: Object.assign({ name: nameOk(lb.nameOf(pr[0])) || 'A fencer', control: 'human', skill: 0.55 }, side(0)),
      b: Object.assign({ name: nameOk(lb.nameOf(pr[1])) || 'A fencer', control: 'human', skill: 0.55 }, side(1)) };
    if (M) cfg.limit = lim(+M.len || 3, 1, 10) * 60000;
    const n = Date.now() * 10 + Math.floor(Math.random() * 10);
    h.start({ in: 3000, body: { rp: 1, n, ids: pr, cfg, line: N.line.slice(0, 32), champ: N.champ, cup: M ? String(M.code || '') : '', sides } });
  }

  /* ---------- keel's page, across phones: its hands, its loop, its pause and its end ---------- */
  function input(m) {
    const R = N.round; if (!R || !FT || FT.ended || Date.now() < R.goAt) return;
    if (FT.host) {   // the host's own hands, fighter A's, as keel's page has always played them
      if (R.me !== 0 || FT.d.over) return;
      if (m.g) FT.d.interpret(0, m.g); else if (m.a) FT.d.act(0, m.a);
      return;
    }
    if (R.me < 0) return;
    const h = room(); if (h) h.send('rp-in', Object.assign({ n: R.n }, m), { to: R.host });
  }
  function hold(P) {
    const R = N.round; if (!R || !FT || FT.ended || Date.now() < R.goAt) return false;
    const g = { kind: 'hold', r: P.cell[0], c: P.cell[1] };
    if (FT.host) return R.me === 0 && !FT.d.over && !!FT.d.interpret(0, g).ok;
    const t = performance.now(), key = g.r * 3 + g.c;
    if (P.sent === key && t - (P.sentAt || 0) < 200) return true;   // asked a moment ago: the host's next state says
    P.sent = key; P.sentAt = t; input({ g });
    return true;
  }
  function frameNet(d, dt, now) {
    const R = N.round; if (!R) return;
    const wait = R.goAt - Date.now();
    if (wait > 0) {   // the start lands together on every phone: a countdown until it does
      const sec = Math.ceil(wait / 1000);
      if (sec !== N.cd) { N.cd = sec; say(R.names[0] + ' against ' + R.names[1] + ' · ' + sec, 'gold'); }
      return;
    }
    if (N.cd !== 0) { N.cd = 0; say(FT.watch ? R.names[0] + ' in blue, below; ' + R.names[1] + ' in red, above.' : 'Fight!', 'gold'); }
    if (FT.host) {
      if (!paused && !FT.ended) { heldPresses(); d.step(dt); }
      const ev = d.drain();
      if (ev.length) { handle(FT, ev, now, true); N.evq.push(...ev); }
      hostSend(d);
      return;
    }
    if (!FT.ended) heldPresses();
    if (performance.now() - N.askAt > 700 && !FT.watch && !!N.sp !== paused) { paused = !!N.sp; $('#menu').hidden = !paused; if (paused) { syncToggles(); say(N.sp + ' paused the duel.', 'gold'); } }
    if (FT.watch && !!N.sp !== N.saidSp) { N.saidSp = !!N.sp; say(N.sp ? N.sp + ' paused the duel.' : 'On again.', 'gold'); }
    const idle = performance.now() - N.at0;
    if (N.lastK >= 0 && !d.over && idle > 2500 && !N.staleSaid) { N.staleSaid = true; say('Waiting for ' + R.names[0] + '…', 'mute'); }
    if (idle < 2500) N.staleSaid = false;
    const h = room(), hp = h && h.peers().find((p) => p.id === R.host), ping = hp && hp.ping && fin(hp.ping.direct, 0) || 0;
    d.now = N.t0 + (N.sp || d.over || N.lastK < 0 ? 0 : Math.min(120, idle) + Math.min(150, ping / 2));
  }
  function pause(on) {
    const R = N.round; if (!R || !FT || FT.ended || FT.d.over) return;
    if (FT.watch) { $('#menu').hidden = !on; if (on) syncToggles(); return; }   // a watcher's menu, the duel going on
    if (FT.host) { pausedBy(on ? R.names[0] : ''); return; }
    N.askAt = performance.now(); paused = on; $('#menu').hidden = !on; if (on) syncToggles();
    input({ p: on ? 1 : 0 });
  }
  function pace(v) {
    const R = N.round; if (!R || !FT || FT.ended || FT.d.over || Math.abs(FT.d.pace - v) < 0.01) return;
    if (FT.host) { FT.d.setPace(v); N.force = true; } else if (R.me >= 0) input({ v });
  }
  function quit() {
    paused = false; $('#menu').hidden = true;
    const R = N.round;
    if (R && FT && FT.net && !FT.ended && !FT.d.over) {
      if (FT.host) { FT.d.finish('fled', 0); return; }   // the end follows as any end does
      if (R.me >= 0) { input({ q: 1 }); setTimeout(() => { if (FT && FT.net && !FT.ended && !FT.d.over) { FT.ended = true; players(); } }, 3000); return; }
    }
    if (FT) FT.ended = true;
    players();
  }
  function ended() {
    const lone = FT && FT.lobby && N.lobby && N.lobby.joined();
    $('#again').textContent = 'Again';
    $('#change').textContent = FT && (FT.net || lone) ? 'Players' : 'Change the fight';
    const R = N.round;
    if (FT && FT.net && FT.watch && R) {   // a watcher's end by the fencers' names, where keel's watching says Blue and Red
      const o = FT.d.over ? FT.d.over.outcome : 'parted', [na, nb] = R.names;
      $('#endWord').textContent = { won: na + ' won', lost: nb + ' won', 'both fell': 'Both fell', fled: na + ' broke off', 'they fled': nb + ' broke off' }[o] || 'Parted';
      $('#endYou').textContent = na; $('#endThem').textContent = nb;
    }
    if (!FT || !FT.net || !FT.host || !R || N.done.has(R.n)) return;
    const d = FT.d, o = d.over ? d.over.outcome : 'parted';
    let w = o === 'won' || o === 'they fled' ? 0 : o === 'lost' || o === 'fled' ? 1 : null;
    if (w == null && R.cup && o === 'parted') {   // a cup's match out of time: the one with more life left
      const la = d.f[0].hp / d.f[0].hpMax, lb = d.f[1].hp / d.f[1].hpMax;
      if (Math.abs(la - lb) > 0.005) w = la > lb ? 0 : 1;
    }
    const msg = { n: R.n, w: w == null ? null : R.ids[w], l: w == null ? null : R.ids[1 - w] };
    const h = room(); if (h) h.send('rp-end', msg);
    endIn(R.host, msg);
    const lb = N.lobby, M = R.cup && lb && lb.match && lb.match();
    if (M) {
      if (w == null) lb.matchDrawn();
      else { const hs = [d.f[0].tally.hits, d.f[1].tally.hits]; lb.matchResult(R.sides[w], hs[w] + '–' + hs[1 - w] + ' hits'); }
    }
  }
  function players() {
    paused = false; $('#menu').hidden = true;
    if (N.own != null) { S.speed = N.own; N.own = null; save(); syncSpeed(); }
    show('setup');
    if (N.lobby && N.lobby.joined()) N.lobby.show();
  }
  function again() {
    const lb = N.lobby;
    if (!lb || !lb.joined()) { show('setup'); return; }
    players(); lb.play();
  }

  /* ---------- the lobby, made once, its Play online on the first screen under the two masters ---------- */
  const THEME = { '--lb-bg': 'color-mix(in srgb, var(--bg) 97%, transparent)', '--lb-ink': 'var(--ink)', '--lb-mute': 'var(--mute)', '--lb-line': 'var(--rule)',
    '--lb-chip': 'var(--panel)', '--lb-accent': 'var(--ult)', '--lb-on': 'var(--bg)', '--lb-disp': '"Grenze Gotisch", Georgia, serif', '--lb-font': '"EB Garamond", Garamond, Georgia, serif' };
  const slot = document.createElement('div');
  { const capEl = $('#setup .cap'); if (capEl) capEl.parentNode.insertBefore(slot, capEl.nextSibling); }
  if (window.GameLobby) N.lobby = window.GameLobby.make({
    game: 'riposte', title: 'Riposte', thing: 'fencer', play: 'Fight', max: 8,
    settings: [
      { id: 'pace', label: 'Speed', choices: [[3, '3× slower'], [4, '4× slower'], [6, '6× slower'], [8, '8× slower'], [12, '12× slower']], def: 6,
        note: 'than real steel, both of you the same: eyes and thumbs catch up about four to six times slower.' },
      { id: 'fight', label: 'Weapons', choices: FIGHTS, def: 'own',
        note: (v) => (v === 'own' ? 'each of you with what you chose under You on the first screen.' : 'both of you as this fight is set: the one who presses Fight takes the first side.') },
      { id: 'dist', label: 'They start', choices: [['out', 'Out of distance'], ['striking', 'At striking distance'], ['close', 'Close']], def: 'out', hidden: true, note: 'how far apart a duel begins.' }
    ],
    groups: (ps) => {
      const R = N.round, on = busy() && R && R.ids.every((id) => ps.some((p) => p.id === id));
      const pr = on ? R.ids : nextPair(ps);
      if (!pr) return ps.length ? [{ key: 'all', team: 0, name: 'Waiting for someone to fight', color: null, ids: ps.map((p) => p.id) }] : null;
      syncLine(ps);
      const rest = N.line.filter((id) => !pr.includes(id) && ps.some((p) => p.id === id));
      const g = [{ key: 'duel', team: 0, name: on ? 'Fighting now' : N.champ ? 'Next: the winner stays on' : 'Next duel', color: 'var(--ult)', ids: pr.slice() }];
      if (rest.length) g.push({ key: 'wait', team: 1, name: on ? 'Watching' : 'Then, in turn', color: null, ids: rest });
      return g;
    },
    pick: false,
    needReady: true,
    mine,
    inviteText: 'Fight me at Riposte: a duel on nine squares, each of us on our own phone.',
    theme: THEME,
    front: { into: slot, label: 'Play online', small: 'a duel with a friend, each on your own phone',
      extras: [{ label: 'Cups', small: 'enter one, or make your own', act: () => { if (N.cup) N.cup.list(); } }] },
    status: () => {
      if (busy()) return { line: 'a duel is on', busy: 'A duel is on here: watch it, and fight the next one.', playLine: 'a duel is on' };
      const lb = N.lobby; if (!lb || !lb.joined()) return null;
      const ps = lb.players(), pr = ps.length > 1 ? nextPair(ps) : null;
      return { playLine: pr ? lb.nameOf(pr[0]) + ' v ' + lb.nameOf(pr[1]) : 'the computer, while the link is out' };
    },
    onPlay: (ctx) => fight(ctx),
    onPhase: (p) => {
      if (p === 'invite') wire();
      if (p === 'front') { N.round = null; if (FT && !FT.ended && (FT.net || FT.lobby)) FT.ended = true; if (screen !== 'setup') show('setup'); }
    }
  });
  if (N.lobby) {
    wire();
    /* a weapon changed under You is said to the others at once */
    $('#youFields').addEventListener('change', () => { if (N.lobby.joined()) N.lobby.tell(); });
    $('#presets').addEventListener('click', () => { if (N.lobby.joined()) setTimeout(() => N.lobby.tell(), 0); });
    N.cup = window.GameCup ? window.GameCup.make({ game: 'riposte', title: 'Riposte', lobby: N.lobby, theme: THEME, size: 1, sizes: [1], onClose: () => {} }) : null;
  }
  window.__rpLobby = N.lobby;
  window.__rpCup = N.cup;
  return { input, hold, frame: frameNet, pause, pace, quit, ended, players, again, state: N };
})();
