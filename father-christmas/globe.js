/* globe.js: the lantern. The world as a paper globe with a light inside it: a pinprick for every place he calls, a bright one
 * where a house has asked, and red wool for the way he goes: solid where he has been, dotted where he is going.
 *   const g = Globe(canvas, { onTap(address), onDrag(), sleigh: an image });
 *   g.set({ fold, mine, wool, sleigh, pad })            what to show
 *   g.go(address, ms)                                   bring a rung into view; '3' is the whole of it
 * d3-geo (ISC, Mike Bostock) does the sphere; the coastlines are Natural Earth's. */
(function (root) {
  'use strict';
  const d3 = root.d3g, FC = root.FC, PI = Math.PI, rad = PI / 180;
  const C = { sea0: '#2c7a78', sea1: '#0c3a3d', land: '#43897b', landn: '#2f7267', land2: '#76bba8', edge: '#a9d8c8', shade: '#08292b', light: '#fff0c4', wool: '#d8334a', ink: '#fff3da', dim: '#bfe0d5' };
  // ── the coastlines, unpacked ──
  const undo = (s, f) => { const out = []; let i = 0, x = 0, y = 0; const next = () => { let b, r = 0, k = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << k; k += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < s.length) { x += next(); y += next(); out.push([x / f, y / f]); } const a = out[0], z = out[out.length - 1]; if (a[0] !== z[0] || a[1] !== z[1]) out.push(a.slice()); return out; };
  const v3 = (p) => { const l = p[0] * rad, f = p[1] * rad; return [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)]; };
  const mean = (ps) => { const s = [0, 0, 0]; for (const p of ps) { const v = v3(p); s[0] += v[0]; s[1] += v[1]; s[2] += v[2]; } return [Math.atan2(s[1], s[0]) / rad, Math.atan2(s[2], Math.hypot(s[0], s[1])) / rad]; };
  const piece = (rings, f) => { const co = rings.map((r) => undo(r, f)).filter((r) => r.length > 3), c = mean(co[0]); let r = 0; for (const p of co[0]) r = Math.max(r, d3.geoDistance(c, p)); return { g: { type: 'Polygon', coordinates: co }, c, r }; };
  let LO = null, FINE = null;
  const land = () => { if (LO) return; const L = root.FC_LAND; LO = { type: 'MultiPolygon', coordinates: L.lo.map((p) => p.map((r) => undo(r, 10)).filter((r) => r.length > 3)) }; FINE = [...L.mid.map((p) => piece(p, 40)), ...L.isles.map((p) => piece(p, 200))]; };

  function Globe(cv, o = {}) {
    land();
    const x = cv.getContext('2d'), V = { lon: 8, lat: 28, ang: PI / 2 }, still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = { fold: { at: {} }, mine: null, wool: null, sleigh: null, at: '3', pad: { t: 0, b: 0 } };
    let w = 0, h = 0, dpr = 1, go = null, raf = 0, moving = 0, spin = 0, hits = [], tick = 0;
    const proj = d3.geoOrthographic().clipAngle(90).precision(0.6), path = d3.geoPath(proj, x), grat = d3.geoGraticule10();
    const base = () => Math.max(8, Math.min(w, h - S.pad.t - S.pad.b) / 2 * 0.88);
    const aim = () => { proj.scale(base() / Math.sin(Math.min(V.ang, PI / 2))).translate([w / 2, S.pad.t + (h - S.pad.t - S.pad.b) / 2]).rotate([-V.lon, -V.lat]); };
    const seen = (p) => d3.geoDistance([V.lon, V.lat], p) < Math.min(PI / 2 - 0.02, V.ang * 2.6);
    const size = () => { const b = cv.getBoundingClientRect(); dpr = Math.min(root.devicePixelRatio || 1, 2); w = Math.max(1, b.width); h = Math.max(1, b.height); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); draw(); };
    const later = () => { if (!raf) raf = requestAnimationFrame(frame); };

    /** Where to stand to see a rung: the middle of its stops, and far enough back to hold them all. */
    function fit(a) {
      if (a === '3') return { lon: V.lon, lat: 22, ang: PI / 2 };
      const n = FC.node(a), ks = n.kids.length > 1 ? n.kids.map(FC.node) : null;
      if (!ks) { const up = n.a.length >= 6 || /^311/.test(n.a) ? 0.021 : 0.16; return { lon: n.lon, lat: n.lat, ang: up }; }
      const ps = ks.map((k) => [k.lon, k.lat]), c = mean(ps); let r = 0; for (const p of ps) r = Math.max(r, d3.geoDistance(c, p));
      return { lon: c[0], lat: c[1], ang: Math.min(PI / 2, Math.max(r * 1.24, 0.0012)) };
    }

    // ── drawing ──
    const dotAt = (p, r, c, al = 1) => { x.globalAlpha = al; x.fillStyle = c; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.globalAlpha = 1; };
    const glow = (p, r, c, al) => { const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, c); g.addColorStop(1, c.length === 7 ? c + '00' : 'rgba(0,0,0,0)'); x.globalAlpha = al; x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.globalAlpha = 1; };
    const wool = (line, al, wd, dash) => { x.globalAlpha = al; x.strokeStyle = C.wool; x.lineWidth = wd; x.lineCap = x.lineJoin = 'round'; x.setLineDash(dash || []); x.beginPath(); path({ type: 'LineString', coordinates: line }); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; };
    function label(p, t, r, taken, strong) {
      x.font = `${strong ? 700 : 400} ${strong ? 15 : 13}px Andika, sans-serif`; const tw = x.measureText(t).width, th = strong ? 18 : 16, m = r + 5;
      const at = [[p[0] + m, p[1] - th / 2], [p[0] - m - tw, p[1] - th / 2], [p[0] - tw / 2, p[1] - m - th], [p[0] - tw / 2, p[1] + m], [p[0] + m * 0.7, p[1] - m - th * 0.7], [p[0] - m * 0.7 - tw, p[1] + m * 0.5], [p[0] + m * 0.7, p[1] + m * 0.5], [p[0] - m * 0.7 - tw, p[1] - m - th * 0.6]];
      const over = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
      let best = null, cost = 1e9;
      at.forEach((q, i) => { const b = [q[0], q[1], tw, th]; let c = i * 3; for (const t2 of taken) c += over(b, t2) * 3; c += Math.max(0, 6 - b[0]) * 60 + Math.max(0, b[0] + tw + 6 - w) * 60 + Math.max(0, S.pad.t - b[1]) * 60 + Math.max(0, b[1] + th - (h - S.pad.b)) * 60; if (c < cost) { cost = c; best = b; } });
      if (!strong && cost > 260) return; taken.push(best);
      x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = 'rgba(8,41,43,.85)'; x.textBaseline = 'middle'; x.strokeText(t, best[0], best[1] + th / 2 + 1); x.fillStyle = strong ? C.ink : C.dim; x.fillText(t, best[0], best[1] + th / 2 + 1);
    }

    function draw() {
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); aim(); hits = [];
      const [cx, cy] = proj.translate(), R = proj.scale(), far = V.ang > 1.2, busy = moving || go;
      if (R < Math.max(w, h) * 1.2) { glow([cx, cy], R * 1.35, '#ffd98f', 0.3 * Math.min(1, V.ang)); }
      const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.05, cx, cy, R); g.addColorStop(0, C.sea0); g.addColorStop(1, C.sea1);
      x.fillStyle = R > 4 * Math.max(w, h) ? '#1c5c5c' : g; x.beginPath(); path({ type: 'Sphere' }); x.fill();
      if (V.ang > 0.35) { x.strokeStyle = 'rgba(191,224,213,.12)'; x.lineWidth = 1; x.beginPath(); path(grat); x.stroke(); }
      const parts = far && busy ? [{ g: LO }] : FINE.filter((p) => d3.geoDistance(p.c, [V.lon, V.lat]) - p.r < Math.min(PI / 2, V.ang * 2.2));
      x.beginPath(); for (const p of parts) path(p.g);
      x.save(); x.translate(1.5, 2.5); x.fillStyle = 'rgba(4,28,30,.45)'; x.fill(); x.restore();
      x.fillStyle = V.ang < 0.35 ? C.landn : C.land; x.fill(); x.strokeStyle = C.edge; x.globalAlpha = 0.55; x.lineWidth = 1; x.stroke(); x.globalAlpha = 1;

      const kids = FC.node(S.at).kids, taken = [], near = V.ang < 0.9;
      // every place he calls: a pinprick
      const all = []; for (const p of root.FC_PLACES) { const n = FC.node(p[0]); if (n.kids.length && !(S.fold.at[n.a] && S.fold.at[n.a].own)) continue; const q = [n.lon, n.lat]; if (!seen(q)) continue; const s = proj(q); if (!s || s[0] < -40 || s[1] < -40 || s[0] > w + 40 || s[1] > h + 40) continue; all.push([n, s]); }
      if (S.wool) {
        const l = S.wool, k = S.sleigh ? S.sleigh.i : l.length, gone = l.slice(0, k).map((s) => [FC.node(s.a).lon, FC.node(s.a).lat]), rest = l.slice(Math.max(0, k - 1)).map((s) => [FC.node(s.a).lon, FC.node(s.a).lat]);
        if (S.sleigh && S.sleigh.p) { if (gone.length) gone.push(S.sleigh.p); rest.splice(0, 1, S.sleigh.p); }
        if (rest.length > 1) wool(rest, near ? 0.3 : 0.42, 1.6, [1, 6]); if (gone.length > 1) wool(gone, 0.95, near ? 2.6 : 2.1);
      }
      for (const [n, s] of all) { const f = S.fold.at[n.a], own = f ? f.own || 0 : 0; if (!own) dotAt(s, near ? 2.4 : 1.4, C.light, near ? 0.6 : 0.42); }
      for (const [n, s] of all) {
        const f = S.fold.at[n.a], own = f ? f.own || 0 : 0; if (!own) continue;
        const crowd = all.length > 60, r = (near ? 9 : 6) + Math.log10(own + 1) * (near ? 5 : 2.2); glow(s, r * (crowd ? 1.5 : 2.4), '#ffdc8c', own > 99 ? 0.5 : 0.75);
        const m = Math.min(own, near ? 24 : 7); for (let i = 0; i < m; i++) { const t = i * 2.39996, d = i ? Math.sqrt(i) * (near ? 3.6 : 1.9) : 0; dotAt([s[0] + Math.cos(t) * d, s[1] + Math.sin(t) * d], near ? 2.4 : 1.5, C.light); }
      }
      for (const [n, s] of all) { const f = S.fold.at[n.a]; if (f && f.lights) { const t = near ? 9 : 5; dotAt([s[0] + t, s[1] - t], near ? 4 : 2.4, '#e8485e'); } }
      if (S.mine) { const n = FC.node(S.mine), q = [n.lon, n.lat]; if (seen(q)) { const s = proj(q), pulse = still ? 0.5 : (Math.sin(tick / 420) + 1) / 2; x.strokeStyle = C.light; x.globalAlpha = 0.9 - pulse * 0.6; x.lineWidth = 2; x.beginPath(); x.arc(s[0], s[1], 9 + pulse * 9, 0, 7); x.stroke(); x.globalAlpha = 1; dotAt(s, 3.6, '#fff'); taken.push([s[0] - 10, s[1] - 10, 20, 20]); if (near) label(s, n.n, 12, taken, true); } }
      if (S.sleigh && S.sleigh.p && seen(S.sleigh.p)) { const s = proj(S.sleigh.p); glow(s, 26, '#ffdc8c', 0.55); if (o.sleigh && o.sleigh.complete && o.sleigh.width) { const k = near ? 74 : 58; x.save(); x.translate(s[0], s[1]); if (S.sleigh.west) x.scale(-1, 1); x.drawImage(o.sleigh, -k * 0.32, -k * 0.52, k, k * 0.42); x.restore(); } else dotAt(s, 5, C.wool); hits.push({ a: 'sleigh', p: s, r: 26 }); }
      // the names of this rung's own places
      for (const k of kids) { const n = FC.node(k), q = [n.lon, n.lat]; if (!seen(q)) continue; const s = proj(q); if (s[0] < 0 || s[1] < S.pad.t * 0.6 || s[0] > w || s[1] > h - S.pad.b * 0.6) continue; hits.push({ a: k, p: s, r: 30 }); const f = S.fold.at[k]; if (far && busy) continue; if (k !== S.mine) label(s, FC.name(k).replace(/^the /, '') + (f && f.houses ? ' ' + FC.say(f.houses) : ''), n.kids.length ? 4 : 8, taken, false); }
      if (near && !kids.length) for (const [n, s] of all.map((q) => [...q, Math.hypot(q[1][0] - w / 2, q[1][1] - h / 2)]).sort((p, q) => p[2] - q[2]).slice(0, 9)) if (n.a !== S.mine) label(s, n.n, 5, taken, false);
    }
    function frame(t) {
      raf = 0; tick = t;
      if (go) { const u = Math.min(1, (t - go.t0) / go.ms), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, p = go.way(e); V.lon = p[0]; V.lat = p[1]; V.ang = Math.min(PI / 2, Math.exp(Math.log(go.a0) + (Math.log(go.a1) - Math.log(go.a0)) * e + go.hop * Math.sin(PI * e))); if (u >= 1) { const f = go.done; go = null; if (f) f(); } later(); }
      else if (moving && !drag) { V.lon += spin; spin *= 0.94; if (Math.abs(spin) < 0.02) moving = 0; later(); }
      draw(); if (S.mine && !still && !go && cv.offsetParent !== null) later();
    }
    // ── hands ──
    let drag = null;
    const point = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const hit = (p) => { let b = null, d = 1e9; for (const q of hits) { const e = Math.hypot(q.p[0] - p[0], q.p[1] - p[1]); if (e < q.r && e < d) { d = e; b = q.a; } } return b; };
    cv.addEventListener('pointerdown', (e) => { const p = point(e); drag = { p, at: p, n: 0 }; spin = 0; try { cv.setPointerCapture(e.pointerId); } catch (x2) { /* a finger already gone */ } });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; const p = point(e), dx = p[0] - drag.at[0], dy = p[1] - drag.at[1]; drag.n = Math.max(drag.n, Math.hypot(p[0] - drag.p[0], p[1] - drag.p[1]));
      if (drag.n > 5) { const k = Math.min(0.7, 60 / proj.scale() ); V.lon -= dx * k; V.lat = Math.max(-80, Math.min(84, V.lat + dy * k)); spin = -dx * k; moving = 1; drag.at = p; go = null; o.onDrag && o.onDrag(); later(); } });
    const up = (e) => { if (!drag) return; const d = drag; drag = null; if (d.n < 8) { const a = hit(point(e)); if (a && o.onTap) o.onTap(a); } later(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    if (root.ResizeObserver) new ResizeObserver(size).observe(cv); size();
    return {
      set(s) { Object.assign(S, s); later(); },
      /** Bring a rung into view, going out and in again when it is far off. */
      go(a, ms = 1400) { return new Promise((ok) => { const f = fit(a); S.at = a; if (still || !ms) { Object.assign(V, f); draw(); return ok(); } const p = [V.lon, V.lat], q = [f.lon, f.lat], d = d3.geoDistance(p, q); go = { t0: performance.now(), ms, a0: V.ang, a1: f.ang, way: d < 1e-4 ? () => q : d3.geoInterpolate(p, q), hop: Math.min(2.2, Math.max(0, Math.log((d + 0.02) / Math.max(V.ang, f.ang)))) * 0.9, done: ok }; later(); }); },
      /** Look at a point from so far off (1.57 is the whole globe). */
      look(lon, lat, ang, ms = 1400) { const f = { lon, lat: Math.max(-80, Math.min(84, lat)), ang: Math.min(PI / 2, ang) }; S.at = '3'; if (still || !ms) { go = null; Object.assign(V, f); draw(); return; } const p = [V.lon, V.lat], q = [f.lon, f.lat], d = d3.geoDistance(p, q); go = { t0: performance.now(), ms, a0: V.ang, a1: f.ang, way: d < 1e-4 ? () => q : d3.geoInterpolate(p, q), hop: 0 }; later(); }, at: () => S.at, view: V, draw, size, hits: () => hits,
    };
  }
  root.Globe = Globe;
})(typeof globalThis !== 'undefined' ? globalThis : this);
