/* town.js: a made-up town on a Christmas Eve to come, seen from above. The houses, the halls and the people are invented; who
 * carries what, and the way they go, is worked out by the engine (FC.evening), exactly, for nine doors or fewer at a time.
 *   const t = Town(canvas, { onTick(state) });  t.play(seconds);  t.stop();  t.stats */
(function (root) {
  'use strict';
  const FC = root.FC, HAT = ['#d8334a', '#2f8f6a', '#d8a443', '#4fa3a0', '#b8702c', '#a35a94'];
  function Town(cv, o = {}) {
    const x = cv.getContext('2d'), T = FC.town(o.seed || 'Christmas Eve 2027'), E = FC.evening(T), still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, k = 1, dpr = 1, raf = 0, t0 = 0, span = 46000, now = 0, base = null, running = false;
    // the evening's clock, in minutes from four o'clock: fetch, share out between the halls, take round, and he goes over
    const OUT = 175, ins = E.rounds.filter((r) => r.leg === 'in'), outs = E.rounds.filter((r) => r.leg === 'out'), HOP = 112, END = OUT + Math.max(...outs.map((r) => r.min)) + 6, SKY = END + 34;
    const lay = (r, from) => { let t = from, p = T.halls[r.hall]; r.legs = []; const pace = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * 1.3 / 4.5 * 60; for (const s of r.order) { const d = pace(p, s); r.legs.push({ a: p, b: s, t0: t, t1: t + d }); t += d + 2.5; s.at = t - 1.2; p = s; } const d = pace(p, T.halls[r.hall]); r.legs.push({ a: p, b: T.halls[r.hall], t0: t, t1: t + d }); r.end = t + d; };
    ins.forEach((r, i) => { lay(r, (i * 7) % 13); r.c = HAT[i % 6]; }); outs.forEach((r, i) => { lay(r, OUT + (i * 5) % 11); r.c = HAT[(i + 2) % 6]; });
    const pt = (p) => [w / 2 + p.x * k, h * 0.47 + p.y * k];
    const roof = (c, p, z, lit, wall) => { c.save(); c.translate(p[0], p[1]); c.scale(z, z); c.fillStyle = 'rgba(4,24,26,.45)'; c.fillRect(-7, 0, 17, 10); c.fillStyle = wall || '#5c4a44'; c.fillRect(-8, -3, 16, 11); c.fillStyle = '#e9f3ee'; c.beginPath(); c.moveTo(-11, -2); c.lineTo(0, -11); c.lineTo(11, -2); c.quadraticCurveTo(0, -5, -11, -2); c.fill(); c.fillStyle = lit ? '#ffdf94' : '#2b2a2c'; c.fillRect(-3, 0, 6, 5); c.restore(); };
    function ground() {
      base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; const c = base.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = '#123f40'; c.fillRect(0, 0, w, h); const r = FC.dice('streets');
      for (let i = 0; i < 26; i++) { const px = r() * w, py = r() * h, q = 60 + r() * 130, g = c.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, `rgba(233,243,238,${0.05 + r() * 0.05})`); g.addColorStop(1, 'rgba(233,243,238,0)'); c.fillStyle = g; c.fillRect(px - q, py - q, q * 2, q * 2); }
      T.halls.forEach((q, i) => { const p = pt(q); c.fillStyle = i % 2 ? 'rgba(127,184,170,.13)' : 'rgba(127,184,170,.19)'; c.beginPath(); for (let a = 0; a <= 24; a++) { const t = a / 24 * 6.2832, d = k * 0.74 * (0.92 + 0.12 * Math.sin(t * 3 + i) + 0.05 * Math.sin(t * 7 + i * 2)); c.lineTo(p[0] + Math.cos(t) * d, p[1] + Math.sin(t) * d * 0.95); } c.fill(); });
      const river = [[-0.1, 0.24], [0.16, 0.3], [0.31, 0.45], [0.36, 0.6], [0.6, 0.66], [0.78, 0.8], [1.02, 0.85], [1.3, 0.8]].map((q) => [q[0] * w, q[1] * h * 0.94]);
      const run = (wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...river[0]); for (let i = 1; i < river.length - 1; i++) c.quadraticCurveTo(...river[i], (river[i][0] + river[i + 1][0]) / 2, (river[i][1] + river[i + 1][1]) / 2); c.stroke(); }; run(k * 0.15 + 3, 'rgba(191,224,213,.22)'); run(k * 0.15, '#0a2f33');
      c.strokeStyle = 'rgba(255,243,218,.065)'; c.lineWidth = 1.2; T.halls.forEach((q, i) => { const p = pt(q), a0 = r() * 1; for (let a = 0; a < 7; a++) { const t = a0 + a / 7 * 6.2832; c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + Math.cos(t) * k * 0.68, p[1] + Math.sin(t) * k * 0.65); c.stroke(); } for (const d of [0.25, 0.48]) { c.beginPath(); c.ellipse(p[0], p[1], k * d, k * d * 0.94, 0, 0, 7); c.stroke(); } });
      c.strokeStyle = 'rgba(255,243,218,.12)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) for (const j of [i % 3 < 2 ? i + 1 : -1, i + 3]) if (j > 0 && j < 9) { c.beginPath(); c.moveTo(...pt(T.halls[i])); c.lineTo(...pt(T.halls[j])); c.stroke(); }
      const z = Math.max(0.5, k / 190); for (let i = 0; i < 54; i++) { const q = T.halls[i % 9], t = r() * 6.2832, d = 0.7 * Math.sqrt(r()); roof(c, pt({ x: q.x + Math.cos(t) * d, y: q.y + Math.sin(t) * d * 0.94 }), z * 0.86, false, '#3d4744'); }
    }
    const size = () => { const b = cv.getBoundingClientRect(); dpr = Math.min(root.devicePixelRatio || 1, 2); w = Math.max(1, b.width); h = Math.max(1, b.height); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); k = Math.min(w / 3.75, h / 3.95); ground(); draw(now); };
    const glow = (p, r, c, al) => { const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); x.globalAlpha = al; x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.globalAlpha = 1; };
    const parcel = (p, z, c) => { x.fillStyle = c; x.fillRect(p[0] - 3.4 * z, p[1] - 3 * z, 6.8 * z, 6 * z); x.fillStyle = '#ffe9bd'; x.fillRect(p[0] - 0.8 * z, p[1] - 3 * z, 1.6 * z, 6 * z); };
    const put = (l, t) => { const u = Math.max(0, Math.min(1, (t - l.t0) / (l.t1 - l.t0 || 1))); return { x: l.a.x + (l.b.x - l.a.x) * u, y: l.a.y + (l.b.y - l.a.y) * u }; };
    function draw(t) {
      if (!base) return; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(base, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const z = Math.max(0.6, k / 158), S = { got: 0, given: 0, out: 0 };
      // the wool each person has walked
      for (const r of E.rounds) { if (t < r.legs[0].t0) continue; const old = r.leg === 'in' && t > OUT - 10; x.strokeStyle = r.c; x.globalAlpha = t > r.end ? (old ? 0.1 : 0.5) : 0.95; x.lineWidth = t > r.end ? 1.4 : 2.1; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...pt(r.legs[0].a)); for (const l of r.legs) { if (t < l.t0) break; x.lineTo(...pt(put(l, t))); } x.stroke(); x.globalAlpha = 1; }
      for (const m of E.moves) { const a = T.halls[m.from], b = T.halls[m.to], u = (t - HOP) / 40; if (u < 0 || u > 1.6) continue; const q = put({ a, b, t0: 0, t1: 1 }, Math.min(1, u)); x.strokeStyle = '#ffe9bd'; x.setLineDash([2, 5]); x.lineWidth = 2; x.globalAlpha = u > 1 ? 1.6 - u : 0.9; x.beginPath(); x.moveTo(...pt(a)); x.lineTo(...pt(q)); x.stroke(); x.setLineDash([]); if (u < 1) parcel(pt(q), z * 1.3, '#b4243a'); x.globalAlpha = 1; }
      for (const g of T.gives) { const p = pt(g), had = t >= g.at; roof(x, p, z * 0.8, true, '#6b4a3c'); if (!had) parcel([p[0] + 9 * z, p[1] + 5 * z], z * 0.95, HAT[g.g % 6]); else S.got++; }
      for (const n of T.needs) { const p = pt(n), lit = n.at && t >= n.at; if (lit) { const fresh = Math.max(0, 1 - (t - n.at) / 14); glow(p, (17 + fresh * 22) * z, '#ffd98f', 0.55 + fresh * 0.35); S.given++; } roof(x, p, z * 0.92, lit, lit ? '#7c4a3a' : '#39413f'); if (lit) parcel([p[0] + 9 * z, p[1] + 5 * z], z * 0.8, HAT[n.g % 6]); }
      for (const q of T.halls) { const p = pt(q); glow(p, 34 * z, '#ffcf7a', 0.5); roof(x, p, z * 1.75, true, '#7c4a3a'); x.fillStyle = '#b4243a'; x.beginPath(); x.moveTo(p[0], p[1] - 19 * z); x.lineTo(p[0], p[1] - 31 * z); x.lineTo(p[0] + 11 * z, p[1] - 27 * z); x.lineTo(p[0], p[1] - 23 * z); x.fill(); x.strokeStyle = '#ffe9bd'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(p[0], p[1] - 18 * z); x.lineTo(p[0], p[1] - 32 * z); x.stroke(); }
      for (const r of E.rounds) { if (t < r.legs[0].t0 || t > r.end) continue; S.out++; let l = r.legs[0]; for (const q of r.legs) if (t >= q.t0) l = q; const p = pt(put(l, t)), y = Math.abs(Math.sin(t * 2.2 + r.hall)) * 1.6 * z; glow(p, 17 * z, '#ffe7a8', 0.6); x.fillStyle = '#eeb08a'; x.beginPath(); x.arc(p[0], p[1] - 4 * z - y, 3.2 * z, 0, 7); x.fill(); x.fillStyle = r.c; x.beginPath(); x.moveTo(p[0] - 4.4 * z, p[1] - 5 * z - y); x.quadraticCurveTo(p[0] - 1 * z, p[1] - 17 * z - y, p[0] + 6 * z, p[1] - 15 * z - y); x.lineTo(p[0] + 4.4 * z, p[1] - 5 * z - y); x.fill(); x.fillRect(p[0] - 3.4 * z, p[1] - 1.6 * z - y, 6.8 * z, 6 * z); }
      if (t > END + 6 && o.sleigh && o.sleigh.width) { const u = (t - END - 6) / 26, q = [-120 + u * (w + 240), h * 0.4 - Math.sin(u * 3) * h * 0.2]; x.strokeStyle = '#d8334a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-10, h * 0.42); x.quadraticCurveTo(q[0] * 0.5, q[1] - 24, q[0], q[1]); x.stroke(); x.drawImage(o.sleigh, q[0] - 40, q[1] - 46, 150, 63); }
      S.t = t; S.phase = t < 4 ? 0 : t < HOP - 6 ? 1 : t < OUT ? 2 : t < END ? 3 : 4; S.done = t >= SKY; o.onTick && o.onTick(S);
    }
    function frame(q) { if (!running) return; now = (q - t0) / span * SKY; if (now >= SKY) { now = SKY; running = false; } draw(now); if (running) raf = requestAnimationFrame(frame); }
    if (root.ResizeObserver) new ResizeObserver(size).observe(cv); size();
    return { stats: E, town: T, SKY, END, play(s = 46) { span = s * 1000; cancelAnimationFrame(raf); if (still) { now = END; draw(now); return; } if (now >= SKY) now = 0; t0 = performance.now() - now / SKY * span; running = true; raf = requestAnimationFrame(frame); }, stop() { running = false; cancelAnimationFrame(raf); }, at(t) { running = false; now = t; draw(t); }, get running() { return running; } };
  }
  root.Town = Town;
})(typeof globalThis !== 'undefined' ? globalThis : this);
