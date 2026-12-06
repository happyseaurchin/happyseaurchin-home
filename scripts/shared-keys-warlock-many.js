/* WARLOCK, MANY WARLOCKS — the world for play across phones (lane arcade-games.1, 6 Dec 2026, at David's word:
 * 'different warlocks, different tanks with different teams of players'). keel's Warlock (games:keel 9.96) holds one
 * warlock; this is the same rooms with one to four, each the body of a team whose players hold its keys on their own
 * phones. Its rules, monsters, nests, drawing and numbers are keel's, forked here so keel's one-screen game stands as
 * built; what is new is the many. TOGETHER: every warlock in the same rooms, the monsters going for the nearest, the
 * nests a few more and the brood a little larger for each warlock past the first, no warlock hurting another; a warlock
 * that falls lies where it fell until the room is cleared, and rises in the next with half its health, so a team is
 * never out for long; the round ends when every warlock has fallen at once. It runs on the host's phone alone (whoever
 * pressed Start); every other phone draws it from snap(), through view() and setView(). Pure world and drawing. */
(function (root) {
  'use strict';
  const K = root.Keys;
  const TAU = Math.PI * 2, W = 100, H = 100, WALL = 3;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const snap8 = (a) => Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
  const r2 = (v) => Math.round(v * 100) / 100, r1 = (v) => Math.round(v * 10) / 10;

  const TEAMS = [
    { name: 'Violet', robe: '#6b3fa0', inner: '#3c2160', ink: '#c3a8ff' },
    { name: 'Teal', robe: '#2f7f7a', inner: '#1b4a47', ink: '#79e3d6' },
    { name: 'Amber', robe: '#a4702a', inner: '#5e3f14', ink: '#ffcf7a' },
    { name: 'Rose', robe: '#a2405e', inner: '#5a2134', ink: '#ff9ed2' }
  ];
  const MODES = [['together', 'Together', 'Every warlock in the same rooms: break the nests and clear room after room. A warlock that falls rises in the next room.']];
  const KINDS = { ghoul: { r: 2.0, speed: 9, hp: 1, dmg: 1, pts: 1 }, bat: { r: 1.6, speed: 17, hp: 1, dmg: 0.6, pts: 1 }, brute: { r: 3.0, speed: 6.5, hp: 4, dmg: 2.5, pts: 3 }, archer: { r: 2.0, speed: 8, hp: 1, dmg: 1, pts: 2 } };
  const KIND = ['ghoul', 'bat', 'brute', 'archer'], FX = ['puff', 'burst', 'heal'];
  const DIR8 = K.DIR8;
  function mix(level) {
    if (level <= 1) return [['ghoul', 1]];
    if (level === 2) return [['ghoul', 0.7], ['bat', 0.3]];
    if (level === 3) return [['ghoul', 0.5], ['bat', 0.25], ['brute', 0.15], ['archer', 0.1]];
    return [['ghoul', 0.4], ['bat', 0.25], ['brute', 0.2], ['archer', 0.15]];
  }
  const TORCHES = [[25, 1.5], [75, 1.5], [25, 98.5], [75, 98.5], [1.5, 30], [1.5, 70], [98.5, 30], [98.5, 70]];

  function World(opt, seed, teams, mode) {
    this.rng = K.mulberry32((seed >>> 0) || 1);
    this.opt = Object.assign({ facing: 'shared' }, opt || {});
    this.teams = (teams && teams.length ? teams : [0]).slice(0, 4);
    this.mode = 'together';
    this.t = 0; this.over = false; this.won = false; this.winner = -1; this.nid = 0;
    this.ps = this.teams.map((team, i) => ({ i, team, x: 50, y: 50, r: 2.3, hp: 20, max: 20, face: -Math.PI / 2, swing: 0, swingA: 0, swordCool: 0, bowCool: {}, hurt: 0, vx: 0, vy: 0, walk: 0, dead: false, at: 0, score: 0 }));
    this.level = 0; this.kills = 0; this.nests = 0; this.credits = []; this.events = []; this.torches = TORCHES;
    this.newLevel();
  }
  World.prototype.alive = function () { return this.ps.filter((p) => !p.dead); };
  World.prototype.newLevel = function () {
    const rng = this.rng, n = this.ps.length; this.level++;
    this.enemies = []; this.arrows = []; this.bolts = []; this.fx = []; this.drops = []; this.pillars = []; this.gens = [];
    this.ps.forEach((p, i) => {
      const a = -Math.PI / 2 + i * TAU / n, rr = n > 1 ? 6 : 0;
      p.x = 50 + Math.cos(a) * rr; p.y = 50 + Math.sin(a) * rr; p.vx = 0; p.vy = 0; p.swing = 0;
      if (this.level > 1) { if (p.dead) { p.dead = false; p.hp = p.max / 2; } else p.hp = Math.min(p.max, p.hp + 5); }
    });
    const np = 4 + Math.min(3, this.level);
    for (let tries = 0; this.pillars.length < np && tries < 600; tries++) {
      const w = 5 + rng() * 7, h = 5 + rng() * 7, x = 10 + rng() * (80 - w), y = 10 + rng() * (80 - h);
      const r = [x, y, x + w, y + h];
      if (r[0] < 62 && r[2] > 38 && r[1] < 62 && r[3] > 38) continue;
      if (this.pillars.some((q) => !(r[2] + 7 < q[0] || r[0] - 7 > q[2] || r[3] + 7 < q[1] || r[1] - 7 > q[3]))) continue;
      this.pillars.push(r);
    }
    const ng = Math.min(10, 2 + this.level + (n - 1));
    for (let tries = 0; this.gens.length < ng && tries < 800; tries++) {
      const x = 10 + rng() * 80, y = 10 + rng() * 80;
      if (Math.hypot(x - 50, y - 50) < 28 || this.inPillar(x, y, 6) || this.gens.some((g) => Math.hypot(g.x - x, g.y - y) < 18)) continue;
      const hp = 8 + this.level * 2;
      this.gens.push({ id: ++this.nid, x, y, r: 3.4, hp, max: hp, cool: 1 + rng() * 2.5, hit: 0, seed: Math.floor(rng() * 1e6) });
    }
    this.clearAt = null;
    this.events.push({ t: this.t, kind: 'level', n: this.level });
  };
  World.prototype.inPillar = function (x, y, pad) {
    for (const q of this.pillars) if (x > q[0] - pad && x < q[2] + pad && y > q[1] - pad && y < q[3] + pad) return true;
    return false;
  };
  World.prototype.collide = function (b, r) {
    let hit = false;
    for (const q of this.pillars) {
      const cx = clamp(b.x, q[0], q[2]), cy = clamp(b.y, q[1], q[3]), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d < r) {
        if (d > 1e-6) { b.x = cx + dx / d * r; b.y = cy + dy / d * r; }
        else { const l = b.x - q[0], rr = q[2] - b.x, u = b.y - q[1], dn = q[3] - b.y, m = Math.min(l, rr, u, dn); if (m === l) b.x = q[0] - r; else if (m === rr) b.x = q[2] + r; else if (m === u) b.y = q[1] - r; else b.y = q[3] + r; }
        hit = true;
      }
    }
    for (const g of this.gens) {
      if (g.dead) continue;
      const dx = b.x - g.x, dy = b.y - g.y, d = Math.hypot(dx, dy), m = g.r + r;
      if (d < m && d > 1e-6) { b.x = g.x + dx / d * m; b.y = g.y + dy / d * m; hit = true; }
    }
    const lo = WALL + r, hiX = W - WALL - r, hiY = H - WALL - r;
    if (b.x < lo) { b.x = lo; hit = true; } if (b.x > hiX) { b.x = hiX; hit = true; }
    if (b.y < lo) { b.y = lo; hit = true; } if (b.y > hiY) { b.y = hiY; hit = true; }
    return hit;
  };
  World.prototype.nearest = function (x, y) {
    let best = null, bd = Infinity;
    for (const p of this.ps) { if (p.dead) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  };
  World.prototype.spawnFrom = function (g) {
    const rng = this.rng, m = mix(this.level);
    let u = rng(), kind = m[0][0];
    for (const [k, wgt] of m) { if (u < wgt) { kind = k; break; } u -= wgt; }
    const K0 = KINDS[kind], n = kind === 'bat' ? 2 + Math.floor(rng() * 2) : 1;
    for (let i = 0; i < n; i++) {
      const a = rng() * TAU;
      const e = { id: ++this.nid, kind, x: g.x + Math.cos(a) * (g.r + K0.r + 0.5), y: g.y + Math.sin(a) * (g.r + K0.r + 0.5), r: K0.r, hp: K0.hp, max: K0.hp, speed: K0.speed * (0.85 + rng() * 0.3), dmg: K0.dmg, pts: K0.pts, bite: 0, cool: 1.5 + rng() * 1.5, wob: rng() * TAU, hit: 0, face: 0 };
      this.collide(e, e.r);
      this.enemies.push(e);
    }
    return n;
  };
  World.prototype.credit = function (by, keys, pts, kind, how) {
    const p = this.ps[by]; if (!p) return;
    p.score += pts;
    this.credits.push({ t: this.t, body: by, keys: keys.slice(), pts, kind, how });
  };
  World.prototype.hurtEnemy = function (e, dmg, by, keys, how, kx, ky) {
    e.hp -= dmg; e.hit = 0.15;
    if (kx != null) { e.x += kx; e.y += ky; this.collide(e, e.r); }
    if (e.hp <= 0 && !e.dead) {
      e.dead = true; this.kills++;
      this.credit(by, keys, e.pts, e.kind, how);
      this.fx.push({ kind: 'puff', x: e.x, y: e.y, r: e.r, col: KIND.indexOf(e.kind), t: this.t, life: 0.45 });
      if (this.rng() < 0.03) this.drops.push({ x: e.x, y: e.y, heal: 4, t: this.t });
    }
  };
  World.prototype.hurtGen = function (g, dmg, by, keys, how) {
    g.hp -= dmg; g.hit = 0.15;
    if (g.hp <= 0 && !g.dead) {
      g.dead = true; this.nests++;
      this.credit(by, keys, 5, 'nest', how);
      this.fx.push({ kind: 'burst', x: g.x, y: g.y, t: this.t, life: 0.7 });
      this.drops.push({ x: g.x, y: g.y, heal: 6, t: this.t });
    }
  };
  World.prototype.swing = function (p, a, keys) {
    p.swing = 0.18; p.swingA = a; p.face = a; p.swordCool = 0.32;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d > 10 + e.r || Math.abs(wrap(Math.atan2(dy, dx) - a)) > 1.15) continue;
      this.hurtEnemy(e, 2, p.i, keys, 'sword', dx / (d || 1) * 3, dy / (d || 1) * 3);
    }
    for (const g of this.gens) {
      if (g.dead) continue;
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy);
      if (d <= 10 + g.r && Math.abs(wrap(Math.atan2(dy, dx) - a)) <= 1.15) this.hurtGen(g, 2, p.i, keys, 'sword');
    }
  };
  World.prototype.shoot = function (p, a, keys) {
    this.arrows.push({ x: p.x + Math.cos(a) * 3, y: p.y + Math.sin(a) * 3, vx: Math.cos(a) * 78, vy: Math.sin(a) * 78, life: 1, keys: keys.slice(), by: p.i });
  };
  World.prototype.step = function (dt, keysOf) {
    this.t += dt;
    const rng = this.rng, n = this.ps.length;
    if (!this.over) {
      for (const p of this.ps) {
        if (p.dead) { p.swing = 0; continue; }
        const keys = (keysOf && keysOf[p.i]) || {}, on = (k) => !!keys[k];
        let mx = 0, my = 0;
        for (const d of DIR8) if (on('m' + d.k)) { mx += Math.cos(d.a); my += Math.sin(d.a); }
        const m = Math.hypot(mx, my);
        if (m > 1) { mx /= m; my /= m; }
        p.vx = mx * 24; p.vy = my * 24;
        p.x += p.vx * dt; p.y += p.vy * dt; p.walk += Math.hypot(p.vx, p.vy) * dt;
        this.collide(p, p.r);
        p.swordCool -= dt; p.swing -= dt; p.hurt -= dt;
        for (const k in p.bowCool) p.bowCool[k] -= dt;
        if (this.opt.facing === 'split') {
          let sx = 0, sy = 0; const sk = [];
          for (const d of DIR8) if (on('s' + d.k)) { sx += Math.cos(d.a); sy += Math.sin(d.a); sk.push('s' + d.k); }
          if (sk.length && Math.hypot(sx, sy) > 0.1 && p.swordCool <= 0) this.swing(p, snap8(Math.atan2(sy, sx)), sk);
          for (const d of DIR8) {
            const k = 'b' + d.k;
            if (on(k) && !(p.bowCool[k] > 0)) { this.shoot(p, d.a, [k]); p.bowCool[k] = 0.3; if (!sk.length && p.swing <= 0) p.face = d.a; }
          }
        } else {
          let fx = 0, fy = 0; const fk = [];
          for (const d of DIR8) if (on('f' + d.k)) { fx += Math.cos(d.a); fy += Math.sin(d.a); fk.push('f' + d.k); }
          if (fk.length && Math.hypot(fx, fy) > 0.1) p.face = snap8(Math.atan2(fy, fx));
          if (on('strike') && p.swordCool <= 0) this.swing(p, p.face, ['strike'].concat(fk));
          if (on('shoot') && !(p.bowCool.shoot > 0)) { this.shoot(p, p.face, ['shoot'].concat(fk)); p.bowCool.shoot = 0.26; }
        }
      }
      // warlocks keep their elbows apart
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = this.ps[i], b = this.ps[j]; if (a.dead || b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), mm = a.r + b.r;
        if (d < mm && d > 1e-6) { const push = (mm - d) / 2; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; this.collide(a, a.r); this.collide(b, b.r); }
      }
      // the nests breed, a little more for each warlock past the first
      const cap = Math.min(240, 50 + this.level * 25 + (n - 1) * 30);
      let live = 0; for (const e of this.enemies) if (!e.dead) live++;
      for (const g of this.gens) {
        if (g.dead) continue;
        g.cool -= dt; g.hit -= dt;
        if (g.cool <= 0 && live < cap) { live += this.spawnFrom(g); g.cool = Math.max(0.8, 2 - 0.15 * this.level) * (0.7 + rng() * 0.6); }
      }
      this.enemiesStep(dt);
      for (const q of this.drops) {
        if (q.taken) continue;
        const p = this.ps.find((w) => !w.dead && Math.hypot(q.x - w.x, q.y - w.y) < w.r + 2.4);
        if (p) { q.taken = true; p.hp = Math.min(p.max, p.hp + q.heal); this.fx.push({ kind: 'heal', x: p.x, y: p.y, t: this.t, life: 0.7 }); }
      }
      this.drops = this.drops.filter((q) => !q.taken && this.t - q.t < 30);
      if (!this.gens.some((g) => !g.dead) && !this.enemies.some((e) => !e.dead)) {
        if (this.clearAt == null) { this.clearAt = this.t; this.events.push({ t: this.t, kind: 'clear', n: this.level }); }
        else if (this.t - this.clearAt > 1.6) this.newLevel();
      }
      for (const p of this.ps) if (!p.dead && p.hp <= 0) { p.hp = 0; p.dead = true; p.at = this.t; this.events.push({ t: this.t, kind: 'fell', body: p.i }); this.fx.push({ kind: 'burst', x: p.x, y: p.y, t: this.t, life: 1 }); }
      if (!this.alive().length) { this.over = true; this.events.push({ t: this.t, kind: 'lost' }); }
    }
    for (const a of this.arrows) {
      if (a.dead) continue;
      a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
      if (a.life <= 0 || a.x < WALL || a.x > W - WALL || a.y < WALL || a.y > H - WALL || this.inPillar(a.x, a.y, 0)) { a.dead = true; continue; }
      for (const g of this.gens) if (!g.dead && Math.hypot(g.x - a.x, g.y - a.y) < g.r) { this.hurtGen(g, 1, a.by, a.keys, 'bow'); a.dead = true; break; }
      if (a.dead) continue;
      for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - a.x, e.y - a.y) < e.r + 0.4) { this.hurtEnemy(e, 1, a.by, a.keys, 'bow', a.vx * 0.012, a.vy * 0.012); a.dead = true; break; }
    }
    this.arrows = this.arrows.filter((a) => !a.dead);
    for (const b of this.bolts) {
      if (b.dead) continue;
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || this.inPillar(b.x, b.y, 0) || b.x < WALL || b.x > W - WALL || b.y < WALL || b.y > H - WALL) { b.dead = true; continue; }
      if (this.over) continue;
      const p = this.ps.find((w) => !w.dead && Math.hypot(w.x - b.x, w.y - b.y) < w.r + 0.6);
      if (p) { p.hp -= b.dmg; p.hurt = 0.25; b.dead = true; }
    }
    this.bolts = this.bolts.filter((b) => !b.dead);
    this.fx = this.fx.filter((f) => this.t - f.t < f.life);
    this.enemies = this.enemies.filter((e) => !e.dead);
  };
  World.prototype.enemiesStep = function (dt) {
    const rng = this.rng, E = this.enemies;
    const cell = 5, grid = new Map(), key = (i, j) => i * 64 + j;
    for (const e of E) { if (e.dead) continue; const k = key(Math.floor(e.x / cell), Math.floor(e.y / cell)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e); }
    for (const e of E) {
      if (e.dead) continue;
      e.hit -= dt; e.bite -= dt;
      const p = this.nearest(e.x, e.y); if (!p) break;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      let mx = dx / d, my = dy / d;
      if (e.kind === 'bat') { e.wob += dt * 7; mx += -my * Math.sin(e.wob) * 0.9; my += mx * Math.sin(e.wob) * 0.9; }
      if (e.kind === 'archer') {
        if (d < 22) { mx = -mx; my = -my; } else if (d < 32) { const s = Math.sin(this.t * 0.7 + e.wob) > 0 ? 1 : -1; const tx = -my * s, ty = mx * s; mx = tx; my = ty; }
        e.cool -= dt;
        if (d < 45 && e.cool <= 0) { const a = Math.atan2(dy, dx) + (rng() - 0.5) * 0.2; this.bolts.push({ x: e.x, y: e.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, life: 1.6, dmg: 1 }); e.cool = 2.2 + rng() * 1.2; }
      }
      const ci = Math.floor(e.x / cell), cj = Math.floor(e.y / cell);
      for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
        const a = grid.get(key(i, j)); if (!a) continue;
        for (const o of a) {
          if (o === e) continue;
          const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy), mm = e.r + o.r;
          if (od < mm && od > 1e-6) { mx += ox / od * (mm - od) / mm * 1.6; my += oy / od * (mm - od) / mm * 1.6; }
        }
      }
      const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
      e.x += mx * e.speed * dt; e.y += my * e.speed * dt; e.face = Math.atan2(dy, dx);
      this.collide(e, e.r);
      if (e.bite <= 0) for (const w of this.ps) {
        if (w.dead || Math.hypot(w.x - e.x, w.y - e.y) >= e.r + w.r + 0.3) continue;
        w.hp -= e.dmg; w.hurt = 0.2; e.bite = 0.7; break;
      }
    }
  };
  World.prototype.hud = function (i) {
    const p = this.ps[i], nests = this.gens.filter((g) => !g.dead).length, up = this.alive().length;
    const left = 'Room ' + this.level + ' · ' + (nests ? nests + (nests === 1 ? ' nest' : ' nests') : 'clear') + ' · ' + this.enemies.length + ' foes' + (this.ps.length > 1 && up < this.ps.length ? ' · ' + up + '/' + this.ps.length + ' up' : '');
    return { left, right: p ? (p.dead ? 'Fallen: up next room' : 'Score ' + Math.round(p.score)) : 'Watching', bar: p ? p.hp / p.max : 0 };
  };
  World.prototype.outcome = function () {
    const teams = this.ps.map((p) => ({ body: p.i, team: p.team, name: TEAMS[p.team].name, score: Math.round(p.score), hp: Math.round(p.hp), alive: !p.dead, at: p.dead ? Math.round(p.at) : null }));
    const byScore = this.ps.slice().sort((a, b) => b.score - a.score), best = byScore[0];
    const most = this.ps.length > 1 && best && best.score > 0 && best.score > byScore[1].score ? best : null;   // a team scored most only where one did
    return { head: 'Fell in room ' + this.level, line: 'Together: ' + this.kills + ' monsters and ' + this.nests + ' nests, in ' + Math.round(this.t) + ' s' + (most ? '; ' + TEAMS[most.team].name + ' scored most.' : '.'), teams, winner: most ? most.i : -1 };
  };

  /* ---------- across phones: what the host sends, and the world every other phone draws from it ---------- */
  World.prototype.init = function () { return { teams: this.teams, mode: this.mode, opt: this.opt }; };
  World.prototype.snap = function () {
    return {
      t: r2(this.t), o: this.over ? 1 : 0, lv: [this.level, this.clearAt == null ? 0 : 1],
      b: this.ps.map((p) => [r2(p.x), r2(p.y), r2(p.face), r2(Math.max(0, p.swing)), r2(p.swingA), r2(p.hp), (p.hurt > 0 ? 1 : 0) | (p.dead ? 2 : 0), r2(p.score)]),
      e: this.enemies.filter((e) => !e.dead).map((e) => [e.id, KIND.indexOf(e.kind), r1(e.x), r1(e.y), r1(e.face), e.hp, e.hit > 0 ? 1 : 0, r1(e.wob)]),
      g: this.gens.filter((g) => !g.dead).map((g) => [g.id, r1(g.x), r1(g.y), g.hp, g.max, g.hit > 0 ? 1 : 0]),
      pl: this.pillars.map((q) => q.map(r1)),
      a: this.arrows.map((a) => [r1(a.x), r1(a.y), r1(a.vx), r1(a.vy)]),
      bo: this.bolts.map((b) => [r1(b.x), r1(b.y), r1(b.vx), r1(b.vy)]),
      d: this.drops.map((q) => [r1(q.x), r1(q.y)]),
      f: this.fx.map((f) => [FX.indexOf(f.kind), r1(f.x), r1(f.y), r1(f.r || 0), r2(f.t), r2(f.life), f.col == null ? -1 : f.col])
    };
  };
  function view(init) {
    const v = Object.create(World.prototype);
    Object.assign(v, { opt: init.opt, teams: init.teams, mode: init.mode, t: 0, over: false, level: 1, clearAt: null, torches: TORCHES,
      ps: init.teams.map((team, i) => ({ i, team, x: 50, y: 50, r: 2.3, hp: 20, max: 20, face: -Math.PI / 2, swing: 0, swingA: 0, hurt: 0, dead: false, score: 0 })),
      enemies: [], gens: [], pillars: [], arrows: [], bolts: [], drops: [], fx: [], kills: 0, nests: 0 });
    return v;
  }
  const lerp = (a, b, u) => a + (b - a) * u, lerpA = (a, b, u) => a + wrap(b - a) * u;
  function setView(v, a, b, rt) {
    const u = b === a || b.t <= a.t ? 0 : clamp((rt - a.t) / (b.t - a.t), 0, 1);
    const same = a.lv[0] === b.lv[0];   // a new room: no gliding from the last one's places
    v.t = rt; v.over = !!b.o; v.level = b.lv[0]; v.clearAt = b.lv[1] ? rt : null;
    v.ps.forEach((p, i) => {
      const x = same ? a.b[i] : b.b[i], y = b.b[i] || x; if (!x) return;
      p.x = lerp(x[0], y[0], u); p.y = lerp(x[1], y[1], u); p.face = lerpA(x[2], y[2], u); p.swing = y[3]; p.swingA = y[4];
      p.hp = y[5]; p.hurt = y[6] & 1 ? 1 : 0; p.dead = !!(y[6] & 2); p.score = y[7];
    });
    const was = new Map(a.e.map((e) => [e[0], e]));
    v.enemies = b.e.map((e) => {
      const o = (same && was.get(e[0])) || e, kd = KINDS[KIND[e[1]]];
      return { id: e[0], kind: KIND[e[1]], x: lerp(o[2], e[2], u), y: lerp(o[3], e[3], u), face: lerpA(o[4], e[4], u), r: kd.r, hp: e[5], max: kd.hp, hit: e[6], wob: e[7] };
    });
    v.gens = b.g.map((g) => ({ id: g[0], x: g[1], y: g[2], r: 3.4, hp: g[3], max: g[4], hit: g[5] }));
    v.pillars = b.pl;
    const ds = Math.max(0, rt - b.t);
    v.arrows = b.a.map((q) => ({ x: q[0] + q[2] * ds, y: q[1] + q[3] * ds, vx: q[2], vy: q[3] }));
    v.bolts = b.bo.map((q) => ({ x: q[0] + q[2] * ds, y: q[1] + q[3] * ds, vx: q[2], vy: q[3] }));
    v.drops = b.d.map((q) => ({ x: q[0], y: q[1] }));
    v.fx = b.f.map((f) => ({ kind: FX[f[0]], x: f[1], y: f[2], r: f[3], t: f[4], life: f[5], col: f[6] })).filter((f) => rt >= f.t && rt - f.t < f.life);
  }

  /* ---------- drawing: keel's, with each warlock in its team's robe and the one this phone moves ringed ---------- */
  function floor(k) {
    const c = document.createElement('canvas'); c.width = Math.ceil(100 * k); c.height = Math.ceil(100 * k);
    const g = c.getContext('2d'), rng = K.mulberry32(91), s = 6 * k;
    g.fillStyle = '#23212b'; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < c.height; y += s) for (let x = ((y / s) % 2) * s / 2 - s; x < c.width; x += s) {
      const l = 15 + rng() * 6; g.fillStyle = `hsl(${245 + rng() * 20},${8 + rng() * 6}%,${l}%)`; g.fillRect(x + 1, y + 1, s - 2, s - 2);
    }
    return c;
  }
  const ECOL = { ghoul: ['#5f9e57', '#3d6b37'], bat: ['#c2493f', '#7e2a24'], brute: ['#8a6a45', '#5a4229'], archer: ['#ddd6c4', '#9c9584'] };
  World.prototype.draw = function (ctx, ox, oy, k, mine) {
    const X = (x) => ox + x * k, Y = (y) => oy + y * k, t = this.t;
    if (!this._f || this._fk !== k) { this._f = floor(k); this._fk = k; }
    ctx.drawImage(this._f, ox, oy, 100 * k, 100 * k);
    for (const q of this.torches) {
      const fl = 0.8 + 0.2 * Math.sin(t * 11 + q[0]) * Math.sin(t * 7 + q[1]);
      const g = ctx.createRadialGradient(X(q[0]), Y(q[1]), 0, X(q[0]), Y(q[1]), 22 * k * fl);
      g.addColorStop(0, 'rgba(255,170,80,.22)'); g.addColorStop(1, 'rgba(255,170,80,0)');
      ctx.fillStyle = g; ctx.fillRect(X(q[0]) - 22 * k, Y(q[1]) - 22 * k, 44 * k, 44 * k);
    }
    ctx.fillStyle = '#3b3646';
    ctx.fillRect(ox, oy, 100 * k, WALL * k); ctx.fillRect(ox, Y(H - WALL), 100 * k, WALL * k); ctx.fillRect(ox, oy, WALL * k, 100 * k); ctx.fillRect(X(W - WALL), oy, WALL * k, 100 * k);
    for (const q of this.torches) { ctx.fillStyle = '#ffb35c'; ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), (0.9 + 0.2 * Math.sin(t * 13 + q[0])) * k, 0, TAU); ctx.fill(); }
    for (const q of this.pillars) {
      ctx.fillStyle = '#4a4458'; ctx.fillRect(X(q[0]), Y(q[1]), (q[2] - q[0]) * k, (q[3] - q[1]) * k);
      ctx.fillStyle = '#5d566e'; ctx.fillRect(X(q[0]), Y(q[1]), (q[2] - q[0]) * k, 1.2 * k);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.strokeRect(X(q[0]), Y(q[1]), (q[2] - q[0]) * k, (q[3] - q[1]) * k);
    }
    for (const g of this.gens) {
      if (g.dead) continue;
      const x = X(g.x), y = Y(g.y), r = g.r * k;
      const gl = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2); gl.addColorStop(0, 'rgba(170,90,255,.45)'); gl.addColorStop(1, 'rgba(170,90,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fill();
      ctx.fillStyle = g.hit > 0 ? '#f0e8ff' : '#2c2236'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#b37bff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r * 0.65, t * 2, t * 2 + TAU * 0.7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 2, -Math.PI / 2, -Math.PI / 2 + TAU); ctx.stroke();
      ctx.strokeStyle = '#ff8a7a'; ctx.beginPath(); ctx.arc(x, y, r + 2, -Math.PI / 2, -Math.PI / 2 + TAU * g.hp / g.max); ctx.stroke();
    }
    for (const q of this.drops) {
      const x = X(q.x), y = Y(q.y), s = 1.6 * k * (1 + 0.08 * Math.sin(t * 6));
      ctx.fillStyle = '#e0465a'; ctx.beginPath(); ctx.arc(x, y + s * 0.3, s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c9c2d8'; ctx.fillRect(x - s * 0.35, y - s * 1.3, s * 0.7, s * 0.8);
    }
    for (const e of this.enemies) {
      const x = X(e.x), y = Y(e.y), r = e.r * k, c = ECOL[e.kind];
      ctx.fillStyle = e.hit > 0 ? '#ffffff' : c[0];
      if (e.kind === 'bat') {
        const flap = Math.sin(t * 22 + e.wob) * 0.5;
        ctx.beginPath(); ctx.moveTo(x - r * 1.8, y - r * flap); ctx.quadraticCurveTo(x - r * 0.8, y - r * 0.9, x, y); ctx.quadraticCurveTo(x + r * 0.8, y - r * 0.9, x + r * 1.8, y - r * flap); ctx.quadraticCurveTo(x, y + r * 0.9, x - r * 1.8, y - r * flap); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(x - Math.cos(e.face) * r * 0.25, y - Math.sin(e.face) * r * 0.25, r * 0.6, 0, TAU); ctx.fill(); }
      ctx.fillStyle = e.kind === 'archer' ? '#1a1820' : '#ffe98a';
      for (const s of [-1, 1]) { const a = e.face + s * 0.45; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, Math.max(1, r * 0.17), 0, TAU); ctx.fill(); }
      if (e.kind === 'archer') { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r * 1.25, e.face - 0.8, e.face + 0.8); ctx.stroke(); }
      if (e.max > 1) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - r, y - r - 4, 2 * r, 2.5); ctx.fillStyle = '#ff8a7a'; ctx.fillRect(x - r, y - r - 4, 2 * r * e.hp / e.max, 2.5); }
    }
    for (const b of this.bolts) { ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(b.x), Y(b.y)); ctx.lineTo(X(b.x - b.vx * 0.03), Y(b.y - b.vy * 0.03)); ctx.stroke(); }
    for (const p of this.ps) {
      const T = TEAMS[p.team] || TEAMS[0], x = X(p.x), y = Y(p.y), r = p.r * k;
      if (p.dead) {   // fallen: a dim robe on the floor until the next room
        ctx.globalAlpha = 0.45; ctx.fillStyle = T.inner; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r * 0.8, 0.4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        continue;
      }
      if (p.i === mine) { ctx.strokeStyle = T.ink; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      if (p.swing > 0) {
        const a = p.swingA, prog = 1 - p.swing / 0.18;
        ctx.fillStyle = `rgba(230,220,255,${0.35 * (1 - prog * 0.6)})`;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 10 * k, a - 1.15, a + 1.15); ctx.closePath(); ctx.fill();
        const sa = a - 1.15 + 2.3 * prog;
        ctx.strokeStyle = '#f4f0ff'; ctx.lineWidth = Math.max(2, 0.6 * k); ctx.beginPath(); ctx.moveTo(x + Math.cos(sa) * r, y + Math.sin(sa) * r); ctx.lineTo(x + Math.cos(sa) * 9 * k, y + Math.sin(sa) * 9 * k); ctx.stroke();
      }
      ctx.fillStyle = p.hurt > 0 ? '#ffd0d0' : T.robe;
      ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, TAU); ctx.fill();
      ctx.fillStyle = T.inner; ctx.beginPath(); ctx.arc(x - Math.cos(p.face) * r * 0.25, y - Math.sin(p.face) * r * 0.25, r * 0.72, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd27a';
      for (const s of [-1, 1]) { const a = p.face + s * 0.4; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, Math.max(1, r * 0.16), 0, TAU); ctx.fill(); }
      if (p.swing <= 0) { ctx.strokeStyle = '#cfc8e8'; ctx.lineWidth = Math.max(1.6, 0.45 * k); ctx.beginPath(); ctx.moveTo(x + Math.cos(p.face + 0.9) * r, y + Math.sin(p.face + 0.9) * r); ctx.lineTo(x + Math.cos(p.face + 0.5) * r * 2.6, y + Math.sin(p.face + 0.5) * r * 2.6); ctx.stroke(); }
      if (this.ps.length > 1) {
        ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - r * 1.6, y - r * 2.3, r * 3.2, Math.max(2, 0.5 * k));
        ctx.fillStyle = T.ink; ctx.fillRect(x - r * 1.6, y - r * 2.3, r * 3.2 * Math.max(0, p.hp / p.max), Math.max(2, 0.5 * k));
      }
    }
    for (const a of this.arrows) {
      const x = X(a.x), y = Y(a.y), l = 0.035;
      ctx.strokeStyle = '#f2e3b3'; ctx.lineWidth = Math.max(1.6, 0.4 * k); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - a.vx * l * k, y - a.vy * l * k); ctx.stroke();
    }
    for (const f of this.fx) {
      const a = (t - f.t) / f.life, x = X(f.x), y = Y(f.y);
      if (a < 0 || a > 1) continue;
      if (f.kind === 'puff') { ctx.fillStyle = `rgba(200,200,220,${0.5 * (1 - a)})`; ctx.beginPath(); ctx.arc(x, y, (f.r + a * 3) * k, 0, TAU); ctx.fill(); }
      else if (f.kind === 'burst') { ctx.strokeStyle = `rgba(190,120,255,${1 - a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (3 + a * 9) * k, 0, TAU); ctx.stroke(); }
      else if (f.kind === 'heal') { ctx.strokeStyle = `rgba(255,120,140,${1 - a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (3 + a * 5) * k, 0, TAU); ctx.stroke(); }
    }
  };
  const api = { id: 'warlock', body: 'warlock', TEAMS, MODES, World, view, setView, snapEvery: 4, maxTeams: 4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MANY = api;
})(typeof window !== 'undefined' ? window : this);
