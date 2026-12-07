/* TANK, MANY TANKS — the world for play across phones (lane arcade-games.1, 6 Dec 2026, at David's word: 'Multiple
 * players across different devices is the main idea. And with both, different warlocks, different tanks with different
 * teams of players'). keel's Tank (games:keel 9.96) holds one tank; this is the same world with one to four, each the
 * body of a team whose players hold its keys on their own phones. Its rules, physics, waves, drawing and numbers are
 * keel's, forked here so keel's one-screen game stands as built; what is new is the many: every body steered by the
 * keys its team holds, the enemy aiming at the nearest tank, tanks that shoulder each other, and two modes. BATTLE: the
 * tanks against each other on keel's field, a shell 2 armour and the machine gun 0.15 a round, repair crates now and
 * then, the last tank standing (five minutes, then the most armour). WAVES: every tank together against keel's six
 * waves, grown with the number of tanks, no tank hurting another. It runs on the host's phone alone (whoever pressed
 * Start); every other phone draws it from snap(), through view() and setView(). Pure world and drawing, no page. */
(function (root) {
  'use strict';
  const K = root.Keys;
  const TAU = Math.PI * 2, W = 100, H = 100;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const r2 = (v) => Math.round(v * 100) / 100;

  const TEAMS = [
    { name: 'Green', hull: '#5d6b34', top: '#7d8c46', ink: '#9fd36a' },
    { name: 'Sand', hull: '#8b7443', top: '#b59a5f', ink: '#ffcf7a' },
    { name: 'Blue', hull: '#3d5878', top: '#5b7fa8', ink: '#7ab8ff' },
    { name: 'Violet', hull: '#5b4a7a', top: '#7d68a6', ink: '#c3a8ff' }
  ];
  const MODES = [['battle', 'Battle', 'Your tanks against each other: the last tank standing wins.'], ['waves', 'Waves', 'Every tank together against six waves of soldiers, tanks and bunkers.']];
  const WAVES = [
    { inf: 8, tanks: 0, bunkers: 0 }, { inf: 10, tanks: 0, bunkers: 1 }, { inf: 12, tanks: 1, bunkers: 0 },
    { inf: 16, tanks: 1, bunkers: 1 }, { inf: 18, tanks: 2, bunkers: 0 }, { inf: 22, tanks: 3, bunkers: 0 }
  ];
  const POINTS = { inf: 1, tank: 5, bunker: 3 };
  const SHELL = 2, BULLET = 0.15, KO = 5, BATTLE_SECS = 300;
  const KINDS = ['inf', 'tank', 'bunker'], SHOTS = ['shell', 'mg', 'bullet', 'eshell'], FX = ['boom', 'spark', 'dust', 'mend', 'wreck'];

  /* where the tanks start: in battle round the field facing its middle, in waves side by side at the foot facing up */
  function spawns(n, mode) {
    if (mode === 'waves') return Array.from({ length: n }, (_, i) => ({ x: 50 + (i - (n - 1) / 2) * 13, y: 84, th: -Math.PI / 2 }));
    const at = n === 2 ? [[18, 82], [82, 18]] : n === 3 ? [[50, 86], [14, 22], [86, 22]] : [[16, 84], [84, 16], [84, 84], [16, 16]];
    return at.slice(0, n).map(([x, y]) => ({ x, y, th: Math.atan2(50 - y, 50 - x) }));
  }

  function World(opt, seed, teams, mode) {
    const rng = this.rng = K.mulberry32((seed >>> 0) || 1);
    this.opt = Object.assign({ turret: 'free', mg: 'free' }, opt || {});
    this.teams = (teams && teams.length ? teams : [0]).slice(0, 4);
    this.mode = this.teams.length > 1 && mode === 'battle' ? 'battle' : 'waves';
    this.t = 0; this.over = false; this.won = false; this.winner = -1; this.nid = 0;
    const n = this.teams.length, st = spawns(n, this.mode);
    this.ps = st.map((s, i) => ({ i, team: this.teams[i], x: s.x, y: s.y, th: s.th, tur: 0, mg: 0, v: 0, w: 0, hp: 12, max: 12, reload: 0, mgCool: 0, flash: 0, mflash: 0, hurt: 0, trL: 0, trR: 0, dead: false, at: 0, score: 0, lastMark: null }));
    this.rocks = []; this.walls = [];
    const clear = (x, y, d) => st.some((s) => Math.hypot(x - s.x, y - s.y) < d);
    for (let tries = 0; this.rocks.length < 6 && tries < 500; tries++) {
      const r = 2.5 + rng() * 3, x = 10 + rng() * 80, y = 10 + rng() * 80;
      if (clear(x, y, 18)) continue;
      if (this.rocks.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r + 9)) continue;
      this.rocks.push({ x, y, r, seed: Math.floor(rng() * 1e6) });
    }
    for (let tries = 0; this.walls.length < 3 && tries < 500; tries++) {
      const horiz = rng() < 0.55, len = 9 + rng() * 7, x = 14 + rng() * 72, y = 14 + rng() * 72;
      const r = horiz ? [x - len / 2, y - 1.3, x + len / 2, y + 1.3] : [x - 1.3, y - len / 2, x + 1.3, y + len / 2];
      if (clear(x, y, 22)) continue;
      if (this.rocks.some((q) => q.x > r[0] - q.r - 6 && q.x < r[2] + q.r + 6 && q.y > r[1] - q.r - 6 && q.y < r[3] + q.r + 6)) continue;
      if (this.walls.some((w) => !(r[2] + 6 < w[0] || r[0] - 6 > w[2] || r[3] + 6 < w[1] || r[1] - 6 > w[3]))) continue;
      this.walls.push(r);
    }
    this.enemies = []; this.shots = []; this.fx = []; this.marks = []; this.pickups = [];
    this.wave = 0; this.waveOn = false; this.next = 2.5; this.queue = []; this.waves = WAVES.length; this.crate = 12;
    this.kills = { inf: 0, tank: 0, bunker: 0 }; this.credits = []; this.events = [];
  }
  World.prototype.alive = function () { return this.ps.filter((p) => !p.dead); };
  World.prototype.blocked = function (x, y, pad) {
    pad = pad || 0;
    for (const q of this.rocks) if (Math.hypot(x - q.x, y - q.y) < q.r + pad) return true;
    for (const w of this.walls) if (x > w[0] - pad && x < w[2] + pad && y > w[1] - pad && y < w[3] + pad) return true;
    return false;
  };
  World.prototype.collide = function (b, r) {
    let hit = false;
    for (const q of this.rocks) {
      const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy), m = q.r + r;
      if (d < m && d > 1e-6) { b.x = q.x + dx / d * m; b.y = q.y + dy / d * m; hit = true; }
    }
    for (const w of this.walls) {
      const cx = clamp(b.x, w[0], w[2]), cy = clamp(b.y, w[1], w[3]), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d < r) {
        if (d > 1e-6) { b.x = cx + dx / d * r; b.y = cy + dy / d * r; }
        else { const l = b.x - w[0], rr = w[2] - b.x, u = b.y - w[1], dn = w[3] - b.y, m = Math.min(l, rr, u, dn); if (m === l) b.x = w[0] - r; else if (m === rr) b.x = w[2] + r; else if (m === u) b.y = w[1] - r; else b.y = w[3] + r; }
        hit = true;
      }
    }
    if (b.x < r) { b.x = r; hit = true; } if (b.x > W - r) { b.x = W - r; hit = true; }
    if (b.y < r) { b.y = r; hit = true; } if (b.y > H - r) { b.y = H - r; hit = true; }
    return hit;
  };
  World.prototype.nearest = function (x, y) {
    let best = null, bd = Infinity;
    for (const p of this.ps) { if (p.dead) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  };
  World.prototype.edgeSpot = function () {
    const rng = this.rng;
    for (let k = 0; k < 40; k++) {
      const e = Math.floor(rng() * 4), u = 6 + rng() * 88;
      const s = e === 0 ? [u, 2] : e === 1 ? [98, u] : e === 2 ? [u, 98] : [2, u];
      if (this.ps.some((p) => !p.dead && Math.hypot(s[0] - p.x, s[1] - p.y) < 40) || this.blocked(s[0], s[1], 5)) continue;
      return s;
    }
    return [50, 3];
  };
  /* keel's waves, grown with the tanks: half as many soldiers again for each tank past the first, and more tanks */
  World.prototype.startWave = function () {
    const n = this.ps.length, base = WAVES[this.wave], rng = this.rng; this.wave++; this.waveOn = true;
    const wv = { inf: Math.round(base.inf * (1 + 0.5 * (n - 1))), tanks: Math.round(base.tanks * (1 + 0.6 * (n - 1))), bunkers: Math.min(4, base.bunkers * n) };
    this.events.push({ t: this.t, kind: 'wave', n: this.wave });
    for (let b = 0; b < wv.bunkers; b++) {
      for (let k = 0; k < 80; k++) {
        const x = 12 + rng() * 76, y = 10 + rng() * 40;
        if (this.ps.some((p) => Math.hypot(x - p.x, y - p.y) < 30) || this.blocked(x, y, 7) || this.enemies.some((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 12)) continue;
        this.enemies.push({ id: ++this.nid, kind: 'bunker', x, y, hp: 2, max: 2, tur: Math.PI / 2, cool: 2 + rng() * 2, flash: 0, hit: 0 });
        break;
      }
    }
    for (let k = 0; k < wv.tanks; k++) this.queue.push({ t: this.t + 1.5 + k * 6 / Math.max(1, n * 0.75), kind: 'tank' });
    let left = wv.inf, tt = this.t + 0.6;
    while (left > 0) { const m = Math.min(left, 3 + Math.floor(rng() * 2)); this.queue.push({ t: tt, kind: 'squad', n: m }); left -= m; tt += (2.2 + rng() * 1.6) / Math.sqrt(n); }
    this.queue.sort((a, b) => a.t - b.t);
  };
  World.prototype.spawn = function (q) {
    const rng = this.rng, s = this.edgeSpot(), aim = this.nearest(s[0], s[1]) || { x: 50, y: 50 }, a = Math.atan2(aim.y - s[1], aim.x - s[0]);
    if (q.kind === 'tank') { this.enemies.push({ id: ++this.nid, kind: 'tank', x: s[0], y: s[1], th: a, tur: a, hp: 3, max: 3, cool: 3 + rng() * 2, side: rng() < 0.5 ? -1 : 1, flash: 0, hit: 0 }); return; }
    for (let i = 0; i < q.n; i++) this.enemies.push({ id: ++this.nid, kind: 'inf', x: clamp(s[0] + (rng() - 0.5) * 6, 2, 98), y: clamp(s[1] + (rng() - 0.5) * 6, 2, 98), hp: 1, speed: 5 + rng() * 2.5, range: 18 + rng() * 10, cool: 2 + rng() * 2, face: 0, flash: 0, step: rng() * 10 });
  };
  World.prototype.credit = function (by, keys, pts, kind, how) {
    const p = this.ps[by]; if (!p) return;
    p.score += pts;
    this.credits.push({ t: this.t, body: by, keys: keys.slice(), pts, kind, how });
  };
  World.prototype.kill = function (e, by, keys, how) {
    e.dead = true; e.at = this.t;
    this.kills[e.kind]++;
    this.credit(by, keys, POINTS[e.kind], e.kind, how);
    if (e.kind === 'inf') this.fx.push({ kind: 'dust', x: e.x, y: e.y, t: this.t, life: 0.7 });
    else {
      this.boom(e.x, e.y, e.kind === 'tank' ? 7 : 6);
      this.fx.push({ kind: 'wreck', x: e.x, y: e.y, th: e.th || 0, big: e.kind === 'tank', t: this.t, life: 18 });
      this.pickups.push({ x: e.x, y: e.y + 0.1, t: this.t });
    }
  };
  World.prototype.boom = function (x, y, r) { this.fx.push({ kind: 'boom', x, y, r, t: this.t, life: 0.55 }); };
  World.prototype.spark = function (x, y) { this.fx.push({ kind: 'spark', x, y, t: this.t, life: 0.18 }); };
  World.prototype.explode = function (s) {
    this.boom(s.x, s.y, s.own ? 5 : 4);
    if (!s.own) return;
    for (const e of this.enemies) if (!e.dead && e.kind === 'inf' && Math.hypot(e.x - s.x, e.y - s.y) < 5) this.kill(e, s.by, [s.key], 'shell');
  };
  /* a tank hurt: by an enemy (by < 0), or in battle by another tank, which is credited the armour it took and five for
     the tank it knocks out */
  World.prototype.hurtTank = function (p, dmg, by, key) {
    if (p.dead) return;
    const took = Math.min(p.hp, dmg);
    p.hp -= dmg; p.hurt = 0.3;
    if (by >= 0 && by !== p.i) this.credit(by, [key], took, 'armour', key === 'mf' ? 'mg' : 'shell');
    if (p.hp <= 0) {
      p.hp = 0; p.dead = true; p.at = this.t; this.boom(p.x, p.y, 9);
      this.fx.push({ kind: 'wreck', x: p.x, y: p.y, th: p.th, big: true, t: this.t, life: 60 });
      this.events.push({ t: this.t, kind: 'out', body: p.i, by });
      if (by >= 0 && by !== p.i) this.credit(by, [key], KO, 'knock-out', 'shell');
    }
  };
  World.prototype.step = function (dt, keysOf) {
    this.t += dt;
    const rng = this.rng, battle = this.mode === 'battle';
    if (!this.over) {
      for (const p of this.ps) {
        if (p.dead) continue;
        const keys = (keysOf && keysOf[p.i]) || {}, on = (k) => !!keys[k];
        const L = (on('lt+') ? 1 : 0) - (on('lt-') ? 1 : 0), R = (on('rt+') ? 1 : 0) - (on('rt-') ? 1 : 0);
        const tv = (L + R) / 2 * 15, tw = (L - R) / 2 * 1.8;
        p.v += (tv - p.v) * Math.min(1, dt * 5); p.w += (tw - p.w) * Math.min(1, dt * 7);
        p.trL += (p.v + p.w * 2.6) * dt; p.trR += (p.v - p.w * 2.6) * dt;
        p.th = wrap(p.th + p.w * dt);
        p.x += Math.cos(p.th) * p.v * dt; p.y += Math.sin(p.th) * p.v * dt;
        if (this.collide(p, 4)) p.v *= 0.6;
        if (Math.abs(p.v) > 1 || Math.abs(p.w) > 0.3) {
          if (!p.lastMark || Math.hypot(p.x - p.lastMark[0], p.y - p.lastMark[1]) > 1.3) { this.marks.push([p.x, p.y, p.th, this.t]); p.lastMark = [p.x, p.y]; if (this.marks.length > 400) this.marks.shift(); }
        }
        if (this.opt.turret === 'free') p.tur = wrap(p.tur + ((on('tr') ? 1 : 0) - (on('tl') ? 1 : 0)) * 1.5 * dt); else p.tur = 0;
        if (this.opt.mg === 'free') p.mg = clamp(p.mg + ((on('mr') ? 1 : 0) - (on('ml') ? 1 : 0)) * 1.6 * dt, -0.61, 0.61); else p.mg = 0;
        p.reload -= dt; p.flash -= dt; p.mflash -= dt; p.hurt -= dt;
        if (on('fire') && p.reload <= 0) {
          const a = p.th + p.tur, mx = p.x + Math.cos(a) * 6.6, my = p.y + Math.sin(a) * 6.6;
          this.shots.push({ kind: 'shell', x: mx, y: my, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, life: 1.25, key: 'fire', own: true, by: p.i });
          p.reload = 1.15; p.flash = 0.12; p.x -= Math.cos(a) * 0.35; p.y -= Math.sin(a) * 0.35;
        }
        if (this.opt.mg !== 'off' && on('mf')) {
          p.mgCool -= dt;
          if (p.mgCool <= 0) {
            const a = p.th + p.mg + (rng() - 0.5) * 0.06, fx = p.x + Math.cos(p.th) * 4.4, fy = p.y + Math.sin(p.th) * 4.4;
            this.shots.push({ kind: 'mg', x: fx, y: fy, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, life: 0.6, key: 'mf', own: true, by: p.i });
            p.mgCool = 0.11; p.mflash = 0.05;
          }
        } else p.mgCool = Math.max(0, p.mgCool - dt);
      }
      // tanks shoulder each other apart
      for (let i = 0; i < this.ps.length; i++) for (let j = i + 1; j < this.ps.length; j++) {
        const a = this.ps[i], b = this.ps[j]; if (a.dead || b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 8 && d > 1e-6) { const push = (8 - d) / 2; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; a.v *= 0.8; b.v *= 0.8; this.collide(a, 4); this.collide(b, 4); }
      }
      if (battle) {
        this.crate -= dt;
        if (this.crate <= 0) {
          this.crate = 14 + rng() * 8;
          if (this.pickups.length < 2) for (let k = 0; k < 40; k++) {
            const x = 10 + rng() * 80, y = 10 + rng() * 80;
            if (this.blocked(x, y, 5) || this.ps.some((p) => !p.dead && Math.hypot(p.x - x, p.y - y) < 14)) continue;
            this.pickups.push({ x, y, t: this.t }); break;
          }
        }
        const live = this.alive();
        if (live.length <= 1 || this.t >= BATTLE_SECS) {
          this.over = true;
          const best = live.length === 1 ? live[0] : live.slice().sort((a, b) => b.hp - a.hp || b.score - a.score)[0];
          this.winner = best ? best.i : -1; this.won = !!best;
          this.events.push({ t: this.t, kind: 'end', winner: this.winner });
        }
      } else {
        if (!this.waveOn) { this.next -= dt; if (this.next <= 0 && this.wave < WAVES.length) this.startWave(); }
        else {
          while (this.queue.length && this.queue[0].t <= this.t) this.spawn(this.queue.shift());
          if (!this.queue.length && !this.enemies.some((e) => !e.dead)) {
            this.waveOn = false; this.events.push({ t: this.t, kind: 'clear', n: this.wave });
            if (this.wave >= WAVES.length) { this.over = true; this.won = true; } else this.next = 3.5;
          }
        }
        this.enemiesStep(dt, keysOf);
        if (!this.over && !this.alive().length) { this.over = true; this.won = false; this.events.push({ t: this.t, kind: 'lost' }); }
      }
    }
    // shots
    for (const s of this.shots) {
      if (s.dead) continue;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      if (s.life <= 0) { if (s.kind === 'shell' || s.kind === 'eshell') this.explode(s); s.dead = true; continue; }
      if (s.x < 0 || s.x > W || s.y < 0 || s.y > H || this.blocked(s.x, s.y)) { if (s.kind === 'shell' || s.kind === 'eshell') this.explode(s); else this.spark(s.x, s.y); s.dead = true; continue; }
      if (s.own) {
        if (battle) {   // another tank in its way
          const p = this.ps.find((q) => !q.dead && q.i !== s.by && Math.hypot(q.x - s.x, q.y - s.y) < 4);
          if (p) { if (s.kind === 'mg') { this.hurtTank(p, BULLET, s.by, 'mf'); this.spark(s.x, s.y); } else { this.hurtTank(p, SHELL, s.by, 'fire'); this.explode(s); } s.dead = true; continue; }
        }
        for (const e of this.enemies) {
          if (e.dead) continue;
          const r = e.kind === 'inf' ? 1.5 : e.kind === 'tank' ? 4 : 3.4;
          if (Math.hypot(e.x - s.x, e.y - s.y) >= r) continue;
          if (s.kind === 'mg') { if (e.kind === 'inf') this.kill(e, s.by, [s.key], 'mg'); else this.spark(s.x, s.y); }
          else {
            if (e.kind === 'inf') this.kill(e, s.by, [s.key], 'shell');
            else { e.hp -= 1; e.hit = 0.25; if (e.hp <= 0) this.kill(e, s.by, [s.key], 'shell'); }
            this.explode(s);
          }
          s.dead = true; break;
        }
      } else if (!this.over) {
        const p = this.ps.find((q) => !q.dead && Math.hypot(q.x - s.x, q.y - s.y) < 4);
        if (p) { this.hurtTank(p, s.dmg, -1, ''); if (s.kind === 'eshell') this.boom(s.x, s.y, 4); else this.spark(s.x, s.y); s.dead = true; }
      }
    }
    this.shots = this.shots.filter((s) => !s.dead);
    for (const k of this.pickups) {
      if (k.taken || this.over) continue;
      const p = this.ps.find((q) => !q.dead && Math.hypot(k.x - q.x, k.y - q.y) < 4.6);
      if (p) { k.taken = true; p.hp = Math.min(p.max, p.hp + 3); this.fx.push({ kind: 'mend', x: p.x, y: p.y, t: this.t, life: 0.8 }); }
    }
    this.pickups = this.pickups.filter((k) => !k.taken && this.t - k.t < (battle ? 40 : 25));
    this.fx = this.fx.filter((f) => this.t - f.t < f.life);
    this.enemies = this.enemies.filter((e) => !e.dead || this.t - e.at < 0.1);
  };
  World.prototype.enemiesStep = function (dt, keysOf) {
    const rng = this.rng, drive = (q) => { const ks = (keysOf && keysOf[q.i]) || {}; const d = ['lt+', 'lt-', 'rt+', 'rt-'].filter((k) => ks[k]); return d.length ? d : ['lt+', 'rt+']; };
    for (const e of this.enemies) {
      if (e.dead) continue;
      const p = this.nearest(e.x, e.y); if (!p) break;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      e.flash -= dt; e.hit -= dt;
      if (e.kind === 'inf') {
        let mx = 0, my = 0;
        if (d > e.range) { mx = dx / d; my = dy / d; } else if (d < 10) { mx = -dx / d; my = -dy / d; }
        for (const o of this.enemies) {
          if (o === e || o.dead || o.kind !== 'inf') continue;
          const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy);
          if (od < 3 && od > 1e-6) { mx += ox / od * (3 - od) * 0.7; my += oy / od * (3 - od) * 0.7; }
        }
        const m = Math.hypot(mx, my);
        if (m > 1) { mx /= m; my /= m; }
        e.x += mx * e.speed * dt; e.y += my * e.speed * dt; e.step += m * dt * 9;
        this.collide(e, 1.2);
        e.face = Math.atan2(dy, dx);
        e.cool -= dt;
        if (d < e.range + 8 && e.cool <= 0) {
          const a = e.face + (rng() - 0.5) * 0.4;
          this.shots.push({ kind: 'bullet', x: e.x + Math.cos(a) * 1.6, y: e.y + Math.sin(a) * 1.6, vx: Math.cos(a) * 32, vy: Math.sin(a) * 32, life: 1.7, dmg: 0.2 });
          e.cool = 2.2 + rng() * 2; e.flash = 0.07;
        }
        for (const q of this.ps) {   // a tank driving over a soldier, credited to the tracks that drove it
          if (q.dead || Math.hypot(q.x - e.x, q.y - e.y) >= 4.8 || Math.abs(q.v) <= 2.5) continue;
          this.kill(e, q.i, drive(q), 'crush'); break;
        }
      } else if (e.kind === 'tank') {
        const want = Math.atan2(dy, dx) + (d < 34 ? Math.PI * 0.55 * e.side : 0), dth = wrap(want - e.th);
        e.th = wrap(e.th + clamp(dth, -1, 1) * 1.1 * dt);
        const sp = Math.abs(dth) < 0.8 ? (d > 30 ? 5 : 2.5) : 1.2;
        e.x += Math.cos(e.th) * sp * dt; e.y += Math.sin(e.th) * sp * dt;
        if (this.collide(e, 4)) e.side = -e.side;
        const da = wrap(Math.atan2(dy, dx) - e.tur);
        e.tur = wrap(e.tur + clamp(da, -1, 1) * 0.9 * dt);
        e.cool -= dt;
        if (Math.abs(da) < 0.07 && e.cool <= 0 && d < 60) {
          this.shots.push({ kind: 'eshell', x: e.x + Math.cos(e.tur) * 6, y: e.y + Math.sin(e.tur) * 6, vx: Math.cos(e.tur) * 40, vy: Math.sin(e.tur) * 40, life: 1.6, dmg: 1 });
          e.cool = 3.2 + rng() * 1.4; e.flash = 0.12;
        }
      } else {
        const da = wrap(Math.atan2(dy, dx) - e.tur);
        e.tur = wrap(e.tur + clamp(da, -1, 1) * 0.7 * dt);
        e.cool -= dt;
        if (Math.abs(da) < 0.07 && e.cool <= 0 && d < 55) {
          this.shots.push({ kind: 'eshell', x: e.x + Math.cos(e.tur) * 4.5, y: e.y + Math.sin(e.tur) * 4.5, vx: Math.cos(e.tur) * 38, vy: Math.sin(e.tur) * 38, life: 1.6, dmg: 0.8 });
          e.cool = 3.4 + rng() * 1.2; e.flash = 0.12;
        }
      }
    }
  };
  /* the words at the top of one phone, for the tank its player drives (i), or for one who watches (-1) */
  World.prototype.hud = function (i) {
    const p = this.ps[i], live = this.enemies.filter((e) => !e.dead).length, alive = this.alive().length;
    const left2 = Math.max(0, Math.ceil(BATTLE_SECS - this.t)), clock = Math.floor(left2 / 60) + ':' + String(left2 % 60).padStart(2, '0');
    const left = this.mode === 'battle' ? (alive === 1 ? 'Last tank standing' : alive + ' tanks') + ' · ' + clock
      : this.waveOn ? 'Wave ' + this.wave + '/' + this.waves + ' · ' + live + ' left' : this.wave ? (this.over ? '' : 'Wave ' + (this.wave + 1) + ' coming') : 'Get ready';
    return { left, right: p ? (p.dead ? 'Knocked out' : 'Score ' + Math.round(p.score)) : 'Watching', bar: p ? p.hp / p.max : 0 };
  };
  World.prototype.outcome = function () {
    const name = (p) => TEAMS[p.team].name;
    const teams = this.ps.map((p) => ({ body: p.i, team: p.team, name: name(p), score: Math.round(p.score * 10) / 10, hp: Math.round(p.hp), alive: !p.dead, at: p.dead ? Math.round(p.at) : null }));
    if (this.mode === 'battle') {
      const w = this.ps[this.winner];
      return { head: w ? name(w) + ' tank wins' : 'Every tank knocked out', line: (w ? 'The last tank standing, with ' + Math.round(w.hp) + ' of ' + w.max + ' armour left' : 'Nobody left standing') + ', after ' + Math.round(this.t) + ' s.', teams, winner: this.winner };
    }
    const k = this.kills, tally = k.inf + ' soldiers, ' + k.tank + ' tanks, ' + k.bunker + ' bunkers';
    if (this.won) return { head: 'All ' + this.waves + ' waves held', line: 'Together: ' + tally + ', in ' + Math.round(this.t) + ' s.', teams, winner: -1 };
    return { head: 'Knocked out in wave ' + this.wave, line: 'Together: ' + tally + ', in ' + Math.round(this.t) + ' s.', teams, winner: -1 };
  };

  /* ---------- across phones: what the host sends, and the world every other phone draws from it ---------- */
  World.prototype.init = function () { return { rocks: this.rocks.map((q) => [r2(q.x), r2(q.y), r2(q.r), q.seed]), walls: this.walls.map((w) => w.map(r2)), teams: this.teams, mode: this.mode, opt: this.opt }; };
  World.prototype.snap = function () {
    return {
      t: r2(this.t), o: this.over ? 1 : 0, wv: [this.wave, this.waveOn ? 1 : 0, this.queue.length, this.crate > 0 ? 1 : 0],
      b: this.ps.map((p) => [r2(p.x), r2(p.y), r2(p.th), r2(p.tur), r2(p.mg), r2(p.hp), (p.flash > 0 ? 1 : 0) | (p.mflash > 0 ? 2 : 0) | (p.hurt > 0 ? 4 : 0) | (p.dead ? 8 : 0), r2(Math.max(0, p.reload)), r2(p.trL), r2(p.trR), r2(p.score), r2(p.v)]),
      e: this.enemies.filter((e) => !e.dead).map((e) => [e.id, KINDS.indexOf(e.kind), r2(e.x), r2(e.y), r2(e.kind === 'inf' ? e.face : e.th || 0), r2(e.tur || 0), e.hp, (e.flash > 0 ? 1 : 0) | (e.hit > 0 ? 2 : 0)]),
      s: this.shots.map((s) => [SHOTS.indexOf(s.kind), r2(s.x), r2(s.y), r2(s.vx), r2(s.vy), s.own ? 1 : 0]),
      p: this.pickups.map((k) => [r2(k.x), r2(k.y), r2(k.t)]),
      f: this.fx.map((f) => [FX.indexOf(f.kind), r2(f.x), r2(f.y), r2(f.r || 0), r2(f.t), r2(f.life), r2(f.th || 0), f.big ? 1 : 0])
    };
  };
  function view(init) {
    const v = Object.create(World.prototype);
    Object.assign(v, { opt: init.opt, teams: init.teams, mode: init.mode, rocks: init.rocks.map((q) => ({ x: q[0], y: q[1], r: q[2], seed: q[3] })), walls: init.walls, t: 0, over: false,
      ps: init.teams.map((team, i) => ({ i, team, x: 50, y: 50, th: 0, tur: 0, mg: 0, hp: 12, max: 12, dead: false, flash: 0, mflash: 0, hurt: 0, reload: 0, trL: 0, trR: 0, score: 0, v: 0, lastMark: null })),
      enemies: [], shots: [], fx: [], marks: [], pickups: [], wave: 0, waveOn: false, waves: WAVES.length, queue: [], crate: 1, kills: { inf: 0, tank: 0, bunker: 0 } });
    return v;
  }
  const lerp = (a, b, u) => a + (b - a) * u, lerpA = (a, b, u) => a + wrap(b - a) * u;
  /* the view at the host's moment rt, between two snapshots a and b (b may be a itself) */
  function setView(v, a, b, rt) {
    const u = b === a || b.t <= a.t ? 0 : clamp((rt - a.t) / (b.t - a.t), 0, 1);
    v.t = rt; v.over = !!b.o; v.wave = b.wv[0]; v.waveOn = !!b.wv[1]; v.queue.length = b.wv[2];
    v.ps.forEach((p, i) => {
      const x = a.b[i], y = b.b[i] || x; if (!x) return;
      p.x = lerp(x[0], y[0], u); p.y = lerp(x[1], y[1], u); p.th = lerpA(x[2], y[2], u); p.tur = lerpA(x[3], y[3], u); p.mg = lerp(x[4], y[4], u);
      p.hp = y[5]; p.flash = y[6] & 1 ? 1 : 0; p.mflash = y[6] & 2 ? 1 : 0; p.hurt = y[6] & 4 ? 1 : 0; p.dead = !!(y[6] & 8);
      p.reload = y[7]; p.trL = lerp(x[8], y[8], u); p.trR = lerp(x[9], y[9], u); p.score = y[10]; p.v = y[11];
      if (!p.dead && Math.abs(p.v) > 1 && (!p.lastMark || Math.hypot(p.x - p.lastMark[0], p.y - p.lastMark[1]) > 1.3)) { v.marks.push([p.x, p.y, p.th, rt]); p.lastMark = [p.x, p.y]; if (v.marks.length > 400) v.marks.shift(); }
    });
    const was = new Map(a.e.map((e) => [e[0], e]));
    v.enemies = b.e.map((e) => {
      const o = was.get(e[0]) || e;
      return { id: e[0], kind: KINDS[e[1]], x: lerp(o[2], e[2], u), y: lerp(o[3], e[3], u), face: lerpA(o[4], e[4], u), th: lerpA(o[4], e[4], u), tur: lerpA(o[5], e[5], u), hp: e[6], max: e[1] === 1 ? 3 : e[1] === 2 ? 2 : 1, flash: e[7] & 1 ? 1 : 0, hit: e[7] & 2 ? 1 : 0 };
    });
    const ds = Math.max(0, rt - b.t);
    v.shots = b.s.map((s) => ({ kind: SHOTS[s[0]], x: s[1] + s[3] * ds, y: s[2] + s[4] * ds, vx: s[3], vy: s[4], own: !!s[5] }));
    v.pickups = b.p.map((k) => ({ x: k[0], y: k[1], t: k[2] }));
    v.fx = b.f.map((f) => ({ kind: FX[f[0]], x: f[1], y: f[2], r: f[3], t: f[4], life: f[5], th: f[6], big: !!f[7] })).filter((f) => rt - f.t < f.life && rt >= f.t);
  }

  /* ---------- drawing: keel's, with the tanks in their teams' colours and the one this phone drives ringed ---------- */
  function blobPath(ctx, cx, cy, r, seed, n) {
    const rng = K.mulberry32(seed), pts = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; pts.push([cx + Math.cos(a) * r * (0.82 + rng() * 0.32), cy + Math.sin(a) * r * (0.82 + rng() * 0.32)]); }
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my); }
    ctx.closePath();
  }
  function ground(k) {
    const c = document.createElement('canvas'); c.width = Math.ceil(100 * k); c.height = Math.ceil(100 * k);
    const g = c.getContext('2d'), rng = K.mulberry32(77);
    const gr = g.createLinearGradient(0, 0, c.width, c.height); gr.addColorStop(0, '#6b6a3e'); gr.addColorStop(1, '#5a5a34');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 1400; i++) {
      const x = rng() * c.width, y = rng() * c.height, r = 0.5 + rng() * 2.2;
      g.fillStyle = `hsla(${55 + rng() * 25},${18 + rng() * 22}%,${26 + rng() * 22}%,${0.18 + rng() * 0.3})`;
      g.beginPath(); g.ellipse(x, y, r * 1.6, r, rng() * 3, 0, TAU); g.fill();
    }
    return c;
  }
  function tankShape(ctx, x, y, th, tur, k, hull, top, trackOff, mg, flash, mflash) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(th);
    const L = 8 * k, Wd = 6 * k;
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#2b2b22'; ctx.fillRect(-L / 2, side * Wd / 2 - (side > 0 ? 1.6 * k : 0), L, 1.6 * k);
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      const off = ((side < 0 ? trackOff[0] : trackOff[1]) * k) % (1.6 * k);
      for (let s = -L / 2 + ((off % (1.6 * k)) + 1.6 * k) % (1.6 * k); s < L / 2; s += 1.6 * k) ctx.fillRect(s, side * Wd / 2 - (side > 0 ? 1.6 * k : 0), 0.4 * k, 1.6 * k);
    }
    ctx.fillStyle = hull; ctx.fillRect(-L / 2 + 0.6 * k, -Wd / 2 + 1.4 * k, L - 1.2 * k, Wd - 2.8 * k);
    if (mg) {
      ctx.save(); ctx.rotate(mg.a);
      ctx.strokeStyle = '#1c1c16'; ctx.lineWidth = Math.max(1.4, 0.55 * k); ctx.beginPath(); ctx.moveTo(L / 2 - 1.2 * k, 0); ctx.lineTo(L / 2 + 1.8 * k, 0); ctx.stroke();
      if (mflash > 0) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(L / 2 + 2.2 * k, 0, 0.8 * k, 0, TAU); ctx.fill(); }
      ctx.restore();
      if (mg.arc) { ctx.strokeStyle = 'rgba(255,240,180,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, L * 0.9, -0.61, 0.61); ctx.stroke(); }
    }
    ctx.rotate(tur);
    ctx.strokeStyle = '#1c1c16'; ctx.lineWidth = Math.max(2.4, 1.05 * k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6.6 * k, 0); ctx.stroke();
    if (flash > 0) { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(7.2 * k, 0, 1.4 * k, 0, TAU); ctx.fill(); }
    ctx.fillStyle = top; ctx.beginPath(); ctx.arc(0, 0, 2.2 * k, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  World.prototype.draw = function (ctx, ox, oy, k, mine) {
    const X = (x) => ox + x * k, Y = (y) => oy + y * k, t = this.t;
    if (!this._g || this._gk !== k) { this._g = ground(k); this._gk = k; }
    ctx.drawImage(this._g, ox, oy, 100 * k, 100 * k);
    for (const m of this.marks) {
      const age = t - m[3]; if (age > 14) continue;
      ctx.fillStyle = `rgba(40,36,20,${0.28 * (1 - age / 14)})`;
      for (const side of [-1, 1]) { const px = m[0] - Math.sin(m[2]) * side * 2.3, py = m[1] + Math.cos(m[2]) * side * 2.3; ctx.fillRect(X(px) - 0.6 * k, Y(py) - 0.6 * k, 1.2 * k, 1.2 * k); }
    }
    for (const f of this.fx) if (f.kind === 'wreck') {
      ctx.globalAlpha = Math.max(0, Math.min(1, (f.life - (t - f.t)) / 3));
      ctx.fillStyle = '#2a2622'; ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), (f.big ? 4 : 3.4) * k, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,60,.5)'; ctx.beginPath(); ctx.arc(X(f.x) + Math.sin(t * 9) * k * 0.4, Y(f.y), (0.8 + 0.3 * Math.sin(t * 13)) * k, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const q of this.rocks) { blobPath(ctx, X(q.x), Y(q.y), q.r * k, q.seed, 9); ctx.fillStyle = '#7c7768'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    for (const w of this.walls) {
      ctx.fillStyle = '#b39b6a'; ctx.fillRect(X(w[0]), Y(w[1]), (w[2] - w[0]) * k, (w[3] - w[1]) * k);
      ctx.strokeStyle = 'rgba(70,55,30,.6)'; ctx.lineWidth = 1;
      const horiz = w[2] - w[0] > w[3] - w[1];
      if (horiz) for (let x = w[0]; x < w[2]; x += 2) ctx.strokeRect(X(x), Y(w[1]), 2 * k, (w[3] - w[1]) * k);
      else for (let y = w[1]; y < w[3]; y += 2) ctx.strokeRect(X(w[0]), Y(y), (w[2] - w[0]) * k, 2 * k);
    }
    for (const q of this.pickups) {
      const x = X(q.x), y = Y(q.y), s = 2.4 * k, pulse = 1 + 0.08 * Math.sin(t * 6);
      ctx.fillStyle = '#2f7d4f'; ctx.fillRect(x - s * pulse, y - s * pulse, 2 * s * pulse, 2 * s * pulse);
      ctx.fillStyle = '#f2f6ee'; ctx.fillRect(x - s * 0.22, y - s * 0.7, s * 0.44, s * 1.4); ctx.fillRect(x - s * 0.7, y - s * 0.22, s * 1.4, s * 0.44);
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.kind === 'inf') {
        const x = X(e.x), y = Y(e.y), s = 1.2 * k;
        ctx.fillStyle = '#3c4048'; ctx.beginPath(); ctx.ellipse(x, y, s * 1.05, s * 0.8, e.face, 0, TAU); ctx.fill();
        ctx.fillStyle = '#5d6470'; ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#15171a'; ctx.lineWidth = Math.max(1, 0.35 * k); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(e.face) * s * 1.7, y + Math.sin(e.face) * s * 1.7); ctx.stroke();
        if (e.flash > 0) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(x + Math.cos(e.face) * s * 2, y + Math.sin(e.face) * s * 2, s * 0.5, 0, TAU); ctx.fill(); }
      } else if (e.kind === 'tank') {
        tankShape(ctx, X(e.x), Y(e.y), e.th, wrap(e.tur - e.th), k, e.hit > 0 ? '#c9b8a8' : '#4b4743', e.hit > 0 ? '#e8d8c8' : '#7a3b2e', [t * 3, t * 3], null, e.flash, 0);
        for (let h = 0; h < e.max; h++) { ctx.fillStyle = h < e.hp ? '#ff8a7a' : 'rgba(255,255,255,.2)'; ctx.fillRect(X(e.x) - 3 * k + h * 2.1 * k, Y(e.y) - 6 * k, 1.7 * k, 0.6 * k); }
      } else {
        const x = X(e.x), y = Y(e.y);
        ctx.fillStyle = e.hit > 0 ? '#d9d4cc' : '#8f8a80';
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16, r = 3.4 * k; if (!i) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#1c1c16'; ctx.lineWidth = Math.max(2, 0.9 * k); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(e.tur) * 4.6 * k, y + Math.sin(e.tur) * 4.6 * k); ctx.stroke();
        ctx.fillStyle = '#5a564f'; ctx.beginPath(); ctx.arc(x, y, 1.6 * k, 0, TAU); ctx.fill();
        if (e.flash > 0) { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x + Math.cos(e.tur) * 5.2 * k, y + Math.sin(e.tur) * 5.2 * k, 1.2 * k, 0, TAU); ctx.fill(); }
        for (let h = 0; h < e.max; h++) { ctx.fillStyle = h < e.hp ? '#ff8a7a' : 'rgba(255,255,255,.2)'; ctx.fillRect(x - 2.2 * k + h * 2.4 * k, y - 5 * k, 2 * k, 0.6 * k); }
      }
    }
    for (const p of this.ps) {
      if (p.dead) continue;
      const T = TEAMS[p.team] || TEAMS[0], x = X(p.x), y = Y(p.y);
      if (p.i === mine) { ctx.strokeStyle = T.ink; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6.4 * k, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      tankShape(ctx, x, y, p.th, p.tur, k, p.hurt > 0 ? '#d8d0a0' : T.hull, p.hurt > 0 ? '#efe6b8' : T.top, [p.trL, p.trR], this.opt.mg !== 'off' ? { a: p.mg, arc: this.opt.mg === 'free' && p.i === mine } : null, p.flash, p.mflash);
      if (p.reload > 0 && p.i === mine) { ctx.strokeStyle = 'rgba(255,214,150,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5.4 * k, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p.reload / 1.15)); ctx.stroke(); }
      if (this.ps.length > 1) {   // each tank's armour above it, in its team's colour
        ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - 4 * k, y - 7.2 * k, 8 * k, 0.9 * k);
        ctx.fillStyle = T.ink; ctx.fillRect(x - 4 * k, y - 7.2 * k, 8 * k * Math.max(0, p.hp / p.max), 0.9 * k);
      }
    }
    for (const s of this.shots) {
      const x = X(s.x), y = Y(s.y);
      if (s.kind === 'mg') { ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s.vx * 0.012 * k, y - s.vy * 0.012 * k); ctx.stroke(); }
      else if (s.kind === 'bullet') { ctx.fillStyle = '#ff9a8a'; ctx.beginPath(); ctx.arc(x, y, Math.max(1.4, 0.45 * k), 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = s.own ? '#ffcf7a' : '#ff6a4a'; ctx.beginPath(); ctx.arc(x, y, Math.max(2, 0.8 * k), 0, TAU); ctx.fill(); ctx.strokeStyle = s.own ? 'rgba(255,207,122,.4)' : 'rgba(255,106,74,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s.vx * 0.03 * k, y - s.vy * 0.03 * k); ctx.stroke(); }
    }
    for (const f of this.fx) {
      const a = (t - f.t) / f.life, x = X(f.x), y = Y(f.y);
      if (a < 0 || a > 1) continue;
      if (f.kind === 'boom') {
        ctx.fillStyle = `rgba(255,${Math.round(200 - 120 * a)},80,${0.85 * (1 - a)})`; ctx.beginPath(); ctx.arc(x, y, f.r * k * (0.4 + a), 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(60,55,45,${0.5 * (1 - a)})`; ctx.beginPath(); ctx.arc(x, y, f.r * k * (0.7 + a * 0.8), 0, TAU); ctx.fill();
      } else if (f.kind === 'spark') { ctx.fillStyle = `rgba(255,240,180,${1 - a})`; ctx.beginPath(); ctx.arc(x, y, 1.1 * k, 0, TAU); ctx.fill(); }
      else if (f.kind === 'dust') { ctx.fillStyle = `rgba(150,140,110,${0.6 * (1 - a)})`; ctx.beginPath(); ctx.arc(x, y, (1.2 + a * 2.2) * k, 0, TAU); ctx.fill(); }
      else if (f.kind === 'mend') { ctx.strokeStyle = `rgba(120,230,150,${1 - a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (5 + a * 4) * k, 0, TAU); ctx.stroke(); }
    }
  };
  const api = { id: 'tank', body: 'tank', TEAMS, MODES, World, view, setView, snapEvery: 3, maxTeams: 4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MANY = api;
})(typeof window !== 'undefined' ? window : this);
