/* CARRY, MANY — keel's ant world seated in teams, a colony a team, and carried across phones (lane octopus-carry.1,
 * 19 Dec 2026, at David's word to weft: 'put these games up online … plugged in properly with multiplayer and
 * scalability'; the decision spine:game-universe 1.8, GO from David, keel and weft: 'an arm or an ant a phone and the
 * world on the host's'; and David on 6 Dec 2026: 'The multiplayer is also for each entity, or different teams as
 * colonies or octopus'). Inlined by scripts/build-pull-together.mjs after keel's scripts; keel's page and his world
 * (window.ANTS) stand as built: every act of the world is his own prototype's (step, forage, carry, bite, call, draw).
 *
 * WHAT IS NEW is only the seating, made() as his constructor makes a world, with one to four of the players' colonies
 * each holding a team (his own seats one colony, or a colony a player): the ground grows with all the players together
 * (his 100 across for one, 14 more for each, 170 at most), each colony's ants as many as his for the players it holds,
 * the grey rival beside them if asked, and each player an ant at their own colony's nest.
 *
 * ACROSS PHONES (ways:game-plug 2.21): the host's phone steps the world; snap() is what it sends twelve times a second
 * (every ant packed five bytes, the people's sticks, the loads that moved, the calls); roster() is the food itself, sent
 * on the ordered channel when a load is born or taken home. THE SCENT is what keel asked for at spine:game-universe 1.8
 * ('scent is world the host must send … send them as fading fields a few times a second, never every cell twenty
 * times'): four times a second the host sends only what rose (a call's or a no-entry mark's burst as one line, each
 * trail cell laid as three bytes), and every phone, the host's model with it, fades the fields itself by keel's own
 * half-lives in whole numbers, so every copy fades alike and a trail is sent once. Every other phone builds the same
 * world from the same seed and seating (the pebbles, the nests, the ants and the first food the same), never steps it,
 * and overwrites it with setView() between two snapshots; keel's own draw() then draws it, scent and all. Pure world
 * and drawing; the page is scripts/pull-together-phones.js. */
(function () {
  'use strict';
  const A = window.ANTS;
  if (!A || !A.World || !A.COLONY) return;
  const W = A.World, COLONY = A.COLONY, KINDS = A.KINDS, TAU = Math.PI * 2;
  const KIND_LIST = ['crumb', 'seed', 'berry', 'beetle', 'leaf'];
  /* keel's scents and their half-lives (his world's own constants, not exported): a trail to food, a trail home, a call,
     a no-entry mark, fading as exp(-t / T) */
  const LAYER = ['food', 'home', 'call', 'no'], T_LIFE = { food: 45, home: 60, call: 5, no: 14 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const r2 = (v) => Math.round(v * 100) / 100;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => { const t = atob(String(s || '')), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
  /* the teams are keel's own four colonies, Gold, Sea-glass, Coral and Violet, in his colours */
  const TEAMS = COLONY.slice(0, 4).map((c) => ({ name: c.name, ink: c.col, ant: c.ant }));

  /* spec: [{ team, people: [p, …] }], one to four colonies of players, the people numbered 0 to P−1 across them in seat
     order; opt: { rival, limit }. The same seed and spec make the same ground on every phone. */
  function make(opt, seed, spec) {
    spec = (spec && spec.length ? spec : [{ team: 0, people: [0] }]).slice(0, 4);
    const w = Object.create(W.prototype), rng = w.rng = mulberry32((seed >>> 0) || 1);
    const P = Math.max(1, spec.reduce((n, s) => n + (s.people || []).length, 0));
    w.opt = { players: P, mode: spec.length > 1 ? 'teams' : 'together', rival: !!(opt && opt.rival), limit: (opt && opt.limit) || 150 };
    const S = w.S = Math.min(170, 100 + 14 * Math.max(0, P - 1));
    w.t = 0; w.over = false; w.limit = w.opt.limit;
    w.colonies = spec.map((s, c) => Object.assign({ id: c }, COLONY[s.team] || COLONY[c], { food: 0, items: 0, team: s.team }));
    if (w.opt.rival) w.colonies.push(Object.assign({ id: w.colonies.length }, COLONY[4], { food: 0, items: 0, ai: true }));
    const nc = w.colonies.length;
    w.colonies.forEach((c, i) => { const a = Math.PI / 2 + i * TAU / nc, rr = S * 0.38; c.nest = { x: S / 2 + Math.cos(a) * rr, y: S / 2 + Math.sin(a) * rr, r: 4.2 }; });
    if (nc === 1) w.colonies[0].nest = { x: S / 2, y: S * 0.85, r: 4.2 };
    w.pebbles = [];
    const np = Math.round(S * S / 900);
    for (let k = 0; k < np * 20 && w.pebbles.length < np; k++) {
      const r = 1.6 + rng() * 3.4, x = r + rng() * (S - 2 * r), y = r + rng() * (S - 2 * r);
      if (w.colonies.some((c) => Math.hypot(c.nest.x - x, c.nest.y - y) < r + 12)) continue;
      if (w.pebbles.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r + 4)) continue;
      w.pebbles.push({ x, y, r, seed: Math.floor(rng() * 1e6) });
    }
    w.gw = Math.ceil(S); w.gh = Math.ceil(S);
    w.fields = w.colonies.map(() => { const o = {}; for (const l of LAYER) o[l] = new Float32Array(w.gw * w.gh); return o; });
    w.items = []; w.nextId = 1; w.stock = 0;
    const piles = Math.round(S * S / 1400);
    for (let i = 0; i < piles; i++) w.pile();
    w.stock0 = w.stock;
    w.ants = [];
    w.colonies.forEach((c) => {
      const k = c.ai ? 0 : (spec[c.id].people || []).length, n = c.ai ? 26 : Math.min(40, 22 + 3 * Math.max(1, k));
      for (let i = 0; i < n; i++) w.addAnt(c.id, -1);
    });
    w.people = [];
    spec.forEach((s, c) => {
      const ps = s.people || [], k = ps.length;
      ps.forEach((p, n) => {
        const a = w.addAnt(c, p);
        a.x = w.colonies[c].nest.x + (n - (k - 1) / 2) * 3; a.y = w.colonies[c].nest.y - 6;
        w.people[p] = { ant: a, colony: c, stick: [0, 0], delivered: 0, pts: 0, calls: 0, answered: 0, carry: 0, helpers: 0, lastCall: -9 };
      });
    });
    for (let p = 0; p < P; p++) if (!w.people[p]) { const a = w.addAnt(0, p); w.people[p] = { ant: a, colony: 0, stick: [0, 0], delivered: 0, pts: 0, calls: 0, answered: 0, carry: 0, helpers: 0, lastCall: -9 }; }
    w.calls = []; w.events = []; w.decayT = 0;
    w.rosterV = 1; w._seen = [w.items.length, w.nextId];
    return w;
  }
  /* after each step on the host: a load born or taken home moves the roster on */
  function touched(w) {
    if (w.items.length !== w._seen[0] || w.nextId !== w._seen[1]) { w.rosterV++; w._seen = [w.items.length, w.nextId]; }
  }

  /* ---------- across phones ---------- */
  /* every ant, five bytes: its place to a 256th of a unit and its heading to a 256th of a turn */
  function packAnts(w) {
    const u = new Uint8Array(w.ants.length * 5);
    w.ants.forEach((a, i) => {
      const o = i * 5, x = clamp(Math.round(a.x * 256), 0, 65535), y = clamp(Math.round(a.y * 256), 0, 65535);
      u[o] = x >> 8; u[o + 1] = x & 255; u[o + 2] = y >> 8; u[o + 3] = y & 255; u[o + 4] = Math.round(((wrap(a.a) / TAU) + 0.5) * 256) & 255;
    });
    return b64(u);
  }
  function unpackAnts(s, n) {
    const u = unb64(s), out = new Float32Array(n * 3);
    for (let i = 0; i < n && (i + 1) * 5 <= u.length; i++) { const o = i * 5; out[i * 3] = ((u[o] << 8) | u[o + 1]) / 256; out[i * 3 + 1] = ((u[o + 2] << 8) | u[o + 3]) / 256; out[i * 3 + 2] = (u[o + 4] / 256 - 0.5) * TAU; }
    return out;
  }
  /* twelve times a second: the colonies' counts, every ant, the people's sticks and what they hold, the loads that
     moved in the last second (all of them every fortieth snapshot), the calls */
  function snap(w) {
    w._sn = (w._sn || 0) + 1;
    const all = w._sn % 40 === 1, moved = [];
    for (const it of w.items) {
      if (it._sx == null || Math.abs(it._sx - it.x) > 0.01 || Math.abs(it._sy - it.y) > 0.01) it._mt = w.t;
      it._sx = it.x; it._sy = it.y;
      if (all || w.t - (it._mt == null ? -9 : it._mt) < 1 || it.carriers.length) moved.push([it.id, r2(it.x), r2(it.y), it.carriers.length && it.still > 1.5 ? 1 : 0]);
    }
    return {
      t: r2(w.t), o: w.over ? 1 : 0, v: w.rosterV,
      c: w.colonies.map((c) => [c.food, c.items]),
      a: packAnts(w),
      p: w.people.map((pp) => [Math.round(clamp(pp.stick[0], -1, 1) * 100), Math.round(clamp(pp.stick[1], -1, 1) * 100), pp.ant.hold ? 1 : 0]),
      m: moved,
      k: w.calls.map((c) => [r2(c.x), r2(c.y), r2(c.t), c.who == null ? -1 : c.who, c.col])
    };
  }
  /* the food itself, on the ordered channel whenever a load is born or taken home: id, kind, place, turn */
  function roster(w) { return { v: w.rosterV, i: w.items.map((it) => [it.id, KIND_LIST.indexOf(it.kind), r2(it.x), r2(it.y), r2(it.a)]) }; }
  function applyRoster(v, ro) {
    if (!ro || !ro.i || (v._rv != null && ro.v < v._rv)) return;
    v._rv = ro.v;
    const had = new Map(v.items.map((it) => [it.id, it]));
    v.items = ro.i.map((e) => {
      const kind = KIND_LIST[e[1]] || 'crumb', K = KINDS[kind], o = had.get(e[0]);
      if (o) { o.kind = kind; return o; }
      return { id: e[0], kind, x: e[2], y: e[3], r: K.r, m: K.m, carriers: [], cap: 1, still: 0, a: e[4], moved: 0 };
    });
  }
  /* the copy a phone draws: the same ground from the same seed and seating, never stepped */
  function view(opt, seed, spec) { const v = make(opt, seed, spec); v.isView = true; v._rv = v.rosterV; return v; }
  const lerp = (a, b, u) => a + (b - a) * u, lerpA = (a, b, u) => a + wrap(b - a) * u;
  function setView(v, a, b, rt) {
    const u = b === a || b.t <= a.t ? 0 : clamp((rt - a.t) / (b.t - a.t), 0, 1);
    v.t = rt; v.over = !!b.o;
    (b.c || []).forEach((c, i) => { if (v.colonies[i]) { v.colonies[i].food = c[0]; v.colonies[i].items = c[1]; } });
    if (!a._ants) a._ants = unpackAnts(a.a, v.ants.length);
    if (!b._ants) b._ants = unpackAnts(b.a, v.ants.length);
    const pa = a._ants, pb = b._ants;
    v.ants.forEach((ant, i) => {
      if ((i + 1) * 3 > pb.length || (i + 1) * 3 > pa.length) return;
      const x = lerp(pa[i * 3], pb[i * 3], u), y = lerp(pa[i * 3 + 1], pb[i * 3 + 1], u);
      ant.step += Math.min(3, Math.hypot(x - ant.x, y - ant.y)) * 1.2;
      ant.x = x; ant.y = y; ant.a = lerpA(pa[i * 3 + 2], pb[i * 3 + 2], u);
    });
    (b.p || []).forEach((p, i) => { const pp = v.people[i]; if (!pp) return; pp.stick = [p[0] / 100, p[1] / 100]; pp.ant.hold = p[2] ? true : null; });
    const byId = new Map(v.items.map((it) => [it.id, it])), ma = new Map((a.m || []).map((e) => [e[0], e]));
    for (const e of b.m || []) {
      const it = byId.get(e[0]); if (!it) continue;
      const o = ma.get(e[0]) || e;
      it.x = lerp(o[1], e[1], u); it.y = lerp(o[2], e[2], u);
      it.carriers = e[3] ? [1] : []; it.still = e[3] ? 2 : 0;
    }
    v.calls = (b.k || []).map((c) => ({ x: c[0], y: c[1], t: c[2], who: c[3] < 0 ? null : c[3], col: c[4] })).filter((c) => rt - c.t < 2.5 && rt >= c.t - 0.05);
  }

  /* ---------- the scent, as fading fields (keel, spine:game-universe 1.8) ---------- */
  /* Both ends keep a model of every field in whole numbers (0 to 65535) and fade it alike four times a second, by
     keel's half-lives; the host sends only what rose since: a burst (a call, a no-entry mark) as one line, which both
     ends lay alike, and each other cell whose true scent stands a fortieth above the model, as three bytes. A phone that
     comes in late is sent the whole model first, in parts. */
  const FADE = {}; for (const l of LAYER) FADE[l] = Math.round(65536 * Math.exp(-0.25 / T_LIFE[l]));
  const FLOOR = 1028, RISE = 1542;   // a model below 4/255 is nothing; a cell is sent when the truth stands 6/255 above
  function blankModel(w) { return w.colonies.map(() => { const o = {}; for (const l of LAYER) o[l] = new Uint16Array(w.gw * w.gh); return o; }); }
  function fadeModel(M) { for (const f of M) for (const l of LAYER) { const m = f[l], d = FADE[l]; for (let i = 0; i < m.length; i++) if (m[i]) { const x = Math.floor(m[i] * d / 65536); m[i] = x < FLOOR ? 0 : x; } } }
  function burstModel(M, gw, gh, e) {
    const f = M[e[0]] && M[e[0]][LAYER[e[1]]]; if (!f) return;
    const x = e[2], y = e[3], R = e[4], v = e[5];
    for (let j = Math.max(0, Math.floor(y - R)); j <= Math.min(gh - 1, Math.ceil(y + R)); j++)
      for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(gw - 1, Math.ceil(x + R)); i++) {
        const d = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (d > R) continue;
        const q = (Math.round(clamp(v * (1 - d / R), 0, 1) * 255) << 8), k = j * gw + i;
        if (q >= FLOOR && f[k] < q) f[k] = q;
      }
  }
  /* the host's side: keel's bursts recorded as they are laid, and each quarter second what rose */
  function scentOut(w) {
    const M = blankModel(w), bursts = [];
    w.burst = function (c, layer, x, y, R, v) { bursts.push([c, LAYER.indexOf(layer), r2(x), r2(y), R, v]); return W.prototype.burst.call(this, c, layer, x, y, R, v); };
    let q = 0;
    return {
      model: M,
      tick() {
        q++;
        fadeModel(M);
        const b = bursts.splice(0);
        for (const e of b) burstModel(M, w.gw, w.gh, e);
        const parts = [];
        for (let c = 0; c < M.length; c++) for (let li = 0; li < LAYER.length; li++) {
          const f = w.fields[c][LAYER[li]], m = M[c][LAYER[li]], cells = [];
          for (let i = 0; i < m.length; i++) {
            const t = Math.round(Math.min(1, f[i]) * 65535);
            if (t >= FLOOR && t > m[i] + RISE) { const hi = t >> 8; m[i] = hi << 8; cells.push(i, hi); }
          }
          if (cells.length) { const u = new Uint8Array(cells.length / 2 * 3); for (let n = 0; n < cells.length; n += 2) { const o = n / 2 * 3; u[o] = cells[n] >> 8; u[o + 1] = cells[n] & 255; u[o + 2] = cells[n + 1]; } parts.push([c, li, b64(u)]); }
        }
        return { q, b, d: parts };
      },
      /* the whole model, for a phone that came in late: in parts of up to 9000 cells */
      key() {
        const out = [], CAP = 6000;   // cells a part: 18 KB, 24 KB as base64, well within any channel's message
        let cur = [], n = 0;
        for (let c = 0; c < M.length; c++) for (let li = 0; li < LAYER.length; li++) {
          const m = M[c][LAYER[li]], cells = [];
          for (let i = 0; i < m.length; i++) if (m[i]) cells.push(i, m[i] >> 8);
          for (let s = 0; s < cells.length;) {
            const take = Math.min(CAP - n, (cells.length - s) / 2), part = cells.slice(s, s + take * 2), u = new Uint8Array(take * 3);
            for (let k = 0; k < part.length; k += 2) { const o = k / 2 * 3; u[o] = part[k] >> 8; u[o + 1] = part[k] & 255; u[o + 2] = part[k + 1]; }
            cur.push([c, li, b64(u)]); n += take; s += take * 2;
            if (n >= CAP) { out.push(cur); cur = []; n = 0; }
          }
        }
        if (cur.length || !out.length) out.push(cur);
        return { q, parts: out };
      }
    };
  }
  function cellsInto(m, s) { const u = unb64(s); for (let o = 0; o + 2 < u.length; o += 3) { const i = (u[o] << 8) | u[o + 1]; if (i < m.length) m[i] = u[o + 2] << 8; } }
  /* every other phone's side: the same model, faded alike, the bursts laid alike, the risen cells set; keel's own
     scentImage() then draws it from the view's fields */
  function scentIn(v) {
    const M = blankModel(v);
    let q = 0, ready = true, keyQ = null;
    function toFields() { for (let c = 0; c < M.length; c++) for (const l of LAYER) { const m = M[c][l], f = v.fields[c][l]; for (let i = 0; i < m.length; i++) f[i] = m[i] / 65535; } v._scT = null; }
    return {
      /* a quarter second's rise; false when one was missed, so the page asks the host for the whole model */
      delta(x) {
        if (!x) return true;
        if (!ready || x.q !== q + 1) { if (keyQ != null && x.q === keyQ + 1) { ready = true; } else { return false; } }
        q = x.q; keyQ = null;
        fadeModel(M);
        for (const e of x.b || []) burstModel(M, v.gw, v.gh, e);
        for (const [c, li, s] of x.d || []) { const m = M[c] && M[c][LAYER[li]]; if (m) cellsInto(m, s); }
        toFields();
        return true;
      },
      /* the whole model, part by part (the first part clears it) */
      key(x) {
        if (!x) return;
        if (x.n === 0) { for (const f of M) for (const l of LAYER) f[l].fill(0); ready = false; }
        for (const [c, li, s] of x.d || []) { const m = M[c] && M[c][LAYER[li]]; if (m) cellsInto(m, s); }
        if (x.n === x.of - 1) { q = x.q; keyQ = x.q; ready = true; toFields(); }
      },
      get q() { return q; }
    };
  }

  /* ---------- the HUD, the count, the small map ---------- */
  function hud(w, me) {
    const pp = me == null ? null : w.people[me], mine = pp ? w.colonies[pp.colony] : null;
    const parts = w.colonies.map((c) => (c.ai ? 'Rival' : c.name) + ' ' + c.food);
    if (mine) { const i = w.colonies.indexOf(mine); parts.unshift(parts.splice(i, 1)[0]); }
    return { left: parts.join(' · '), right: Math.max(0, Math.ceil(w.limit - w.t)) + ' s', bar: 1 - w.t / w.limit };
  }
  function outcome(w) {
    return {
      colonies: w.colonies.map((c) => ({ id: c.id, team: c.team, name: c.ai ? 'Rival' : c.name, ai: !!c.ai, food: c.food, items: c.items })),
      people: w.people.map((pp, p) => ({ p, colony: pp.colony, delivered: pp.delivered, pts: pp.pts, carry: Math.round(pp.carry), calls: pp.calls, answered: pp.answered, helpers: pp.helpers })),
      home: (() => { const n = {}; for (const e of w.events) if (e.kind === 'home') { const key = e.col + ':' + e.item; n[key] = (n[key] || 0) + 1; } return n; })()
    };
  }
  function minimap(w, ctx, x, y, m, me, colors) {
    const kk = m / w.S;
    ctx.fillStyle = 'rgba(20,14,8,.78)'; ctx.fillRect(x, y, m, m);
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, m, m);
    ctx.fillStyle = 'rgba(236,220,176,.7)';
    for (const it of w.items) { const r = Math.max(1, it.r * kk); ctx.fillRect(x + it.x * kk - r / 2, y + it.y * kk - r / 2, r, r); }
    for (const c of w.colonies) { ctx.fillStyle = c.col; ctx.beginPath(); ctx.arc(x + c.nest.x * kk, y + c.nest.y * kk, 3.5, 0, TAU); ctx.fill(); }
    const pp = me == null ? null : w.people[me];
    if (pp) { ctx.strokeStyle = colors[me % colors.length]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + pp.ant.x * kk, y + pp.ant.y * kk, 3.5, 0, TAU); ctx.stroke(); }
  }

  window.CARRY_MANY = { id: 'carry', TEAMS, make, view, setView, snap, roster, applyRoster, touched, scentOut, scentIn, hud, outcome, minimap, KIND_LIST, LAYER, maxBodies: 4, snapEvery: 5 };
})();
