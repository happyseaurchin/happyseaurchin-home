/* meet-scan-talk — the drawings, one source for the page and the film (7 Dec 2026, weft, lane the-sea.3).
 * A bay at night that lights where it is touched: two people meet, the water lights between them, and the
 * light spreads through minutes, hours, a day and a month. Eight moments, the spine's eight steps (1 to
 * 1.1111111), each drawn by MST.scene[i](ctx, W, H, t, o): t in seconds from the moment's start, every
 * motion done by 6.5 s, so t = 99 is its still. MST.band draws the opening: the swimmers the sea holds,
 * as faint lights, and one meeting's rings on the clock's own log scale. Nothing here reads or writes the
 * beach; the swimmers' count is handed in by the page. */
(function (root) {
  'use strict';
  var C = {
    n0: '#02070d', n1: '#051526', glow: '#37f0d8', blue: '#5fb8ff', host: '#ffbf5e', you: '#ff6f86',
    ai: '#b49cff', gold: '#ffe08a', ink: '#e8f3f6', muted: '#8fb0bf', rule: '#1d3a50'
  };
  var F = { display: "'Syne', 'Instrument Sans', system-ui, sans-serif", body: "'Instrument Sans', system-ui, sans-serif", mono: "'DM Mono', ui-monospace, Menlo, monospace" };
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function rgba(hex, a) { var h = hex.replace('#', ''); return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ── the brushes ── */
  function light(ctx, x, y, r, col, a) {
    if (!(a > 0) || !(r > 0)) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, 0.9 * a)); g.addColorStop(0.16, rgba(col, 0.5 * a)); g.addColorStop(0.45, rgba(col, 0.14 * a)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function dot(ctx, x, y, r, col, a) { if (!(a > 0)) return; ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r), 0, TAU); ctx.fill(); }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function say(ctx, s, x, y, o) {
    o = o || {}; if (o.a != null && !(o.a > 0)) return;
    ctx.save(); ctx.globalAlpha = o.a == null ? 1 : clamp(o.a, 0, 1);
    ctx.font = (o.w || 500) + ' ' + Math.round(o.size || 11) + 'px ' + (o.font || F.mono);
    ctx.fillStyle = o.col || C.muted; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'middle';
    if (o.track) { try { ctx.letterSpacing = o.track + 'px'; } catch (e) {} }
    ctx.fillText(s, x, y); ctx.restore();
  }
  function unit(W, H) { return Math.min(W / 16, H / 10); }
  function fs(u, k) { return clamp(u * (k || 0.5), 9, 22); }

  /* the bay: night sky over still water, a few stars, and the swell drawn in perspective toward the horizon */
  function sea(ctx, W, H, t, hzk) {
    var hz = H * (hzk == null ? 0.36 : hzk);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, C.n0); g.addColorStop(clamp(hz / H, 0.01, 0.98), '#071a2e'); g.addColorStop(clamp(hz / H + 0.012, 0.02, 0.99), '#06192b'); g.addColorStop(1, '#010810');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 46; i++) { var tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.6 + i * 1.7)); dot(ctx, hash(i) * W, hash(i + 61) * hz * 0.92, 0.5 + hash(i + 7) * 0.9, '#d7eef6', 0.32 * tw); }
    var hg = ctx.createLinearGradient(0, hz - 10, 0, hz + 18); hg.addColorStop(0, rgba(C.glow, 0)); hg.addColorStop(0.5, rgba(C.glow, 0.07)); hg.addColorStop(1, rgba(C.glow, 0));
    ctx.fillStyle = hg; ctx.fillRect(0, hz - 10, W, 28);
    ctx.lineWidth = 1;
    for (var k = 1; k <= 11; k++) {
      var f = k / 11, y = hz + (H - hz) * Math.pow(f, 1.7), amp = 0.6 + 2.2 * f, a = 0.035 + 0.09 * f;
      ctx.strokeStyle = rgba('#8fd8e8', a); ctx.beginPath();
      for (var x = -4; x <= W + 4; x += 8) { var yy = y + Math.sin(x * (0.018 / (0.4 + f)) + t * (0.5 + f) + k) * amp; if (x === -4) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
      ctx.stroke();
    }
    return hz;
  }
  /* a person standing in the water, lit from within: head, shoulders, and their light on the water below */
  function person(ctx, x, base, s, col, a) {
    if (!(a > 0)) return;
    light(ctx, x, base - s * 0.62, s * 1.15, col, 0.55 * a);
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    var g = ctx.createLinearGradient(0, base - s, 0, base);
    g.addColorStop(0, rgba(col, 0.95)); g.addColorStop(1, rgba(col, 0.12));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - s * 0.33, base); ctx.quadraticCurveTo(x - s * 0.36, base - s * 0.62, x - s * 0.12, base - s * 0.7); ctx.lineTo(x + s * 0.12, base - s * 0.7); ctx.quadraticCurveTo(x + s * 0.36, base - s * 0.62, x + s * 0.33, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(col, 1); ctx.beginPath(); ctx.arc(x, base - s * 0.86, s * 0.15, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.35 * clamp(a, 0, 1);
    for (var i = 0; i < 4; i++) { ctx.strokeStyle = rgba(col, 0.55 - i * 0.12); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, base + s * 0.08 + i * s * 0.09, s * (0.42 - i * 0.07), s * 0.025, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  function phone(ctx, x, y, h, col, a, screen) {
    if (!(a > 0)) return;
    var w = h * 0.52;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    light(ctx, x, y, h * 0.9, col, 0.35);
    rr(ctx, x - w / 2, y - h / 2, w, h, h * 0.1); ctx.fillStyle = '#04101b'; ctx.fill(); ctx.lineWidth = Math.max(1.2, h * 0.025); ctx.strokeStyle = rgba(col, 0.95); ctx.stroke();
    if (screen) screen(x - w / 2 + h * 0.05, y - h / 2 + h * 0.09, w - h * 0.1, h - h * 0.18);
    ctx.restore();
  }
  function qr(ctx, x, y, s, col, a) {
    if (!(a > 0)) return;
    var n = 11, m = s / n;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = rgba(col, 0.95);
    function finder(cx, cy) { ctx.fillRect(x + cx * m, y + cy * m, 3 * m, 3 * m); ctx.clearRect(x + (cx + 0.5) * m, y + (cy + 0.5) * m, 2 * m, 2 * m); ctx.fillStyle = '#04101b'; ctx.fillRect(x + (cx + 0.5) * m, y + (cy + 0.5) * m, 2 * m, 2 * m); ctx.fillStyle = rgba(col, 0.95); ctx.fillRect(x + (cx + 1) * m, y + (cy + 1) * m, m, m); }
    finder(0, 0); finder(n - 3, 0); finder(0, n - 3);
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if ((i < 4 && j < 4) || (i > n - 5 && j < 4) || (i < 4 && j > n - 5)) continue;
      if (hash(i * 31 + j * 7 + 3) > 0.52) ctx.fillRect(x + i * m, y + j * m, m * 0.92, m * 0.92);
    }
    ctx.restore();
  }
  /* an AI: a small violet sun with two turning arcs, worn beside its person */
  function orb(ctx, x, y, r, t, a, core) {
    if (!(a > 0)) return;
    light(ctx, x, y, r * 3.2, C.ai, 0.7 * a);
    dot(ctx, x, y, r * 0.62, core || C.ai, 0.95 * a);
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.lineWidth = Math.max(1, r * 0.14); ctx.lineCap = 'round';
    ctx.strokeStyle = rgba('#e9e1ff', 0.85); ctx.beginPath(); ctx.arc(x, y, r, t * 1.6, t * 1.6 + 1.9); ctx.stroke();
    ctx.strokeStyle = rgba(C.ai, 0.85); ctx.beginPath(); ctx.arc(x, y, r * 1.32, -t * 1.1, -t * 1.1 + 1.4); ctx.stroke();
    ctx.restore();
  }
  function wave(ctx, x, y, w, h, t, col, a) {
    if (!(a > 0)) return;
    var n = 17, gap = w / n;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.strokeStyle = rgba(col, 0.9); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, gap * 0.42);
    for (var i = 0; i < n; i++) { var k = Math.abs(Math.sin(t * 5.1 + i * 0.9) * Math.sin(t * 2.3 + i * 0.37)); var hh = h * (0.12 + 0.88 * k) * (1 - Math.abs(i - n / 2) / (n * 0.62)); ctx.beginPath(); ctx.moveTo(x + i * gap + gap / 2, y - hh / 2); ctx.lineTo(x + i * gap + gap / 2, y + hh / 2); ctx.stroke(); }
    ctx.restore();
  }
  function tick(ctx, x, y, r, col, a) {
    if (!(a > 0)) return;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    dot(ctx, x, y, r, col, 0.2); ctx.lineWidth = Math.max(1.4, r * 0.24); ctx.strokeStyle = rgba(col, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    var k = clamp(a * 1.4 - 0.4, 0, 1); ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.02); ctx.lineTo(x - r * 0.1, y + r * 0.36 * Math.min(1, k * 2)); if (k > 0.5) ctx.lineTo(x - r * 0.1 + r * 0.58 * (k - 0.5) * 2, y + r * 0.36 - r * 0.78 * (k - 0.5) * 2); ctx.stroke();
    ctx.restore();
  }
  function key(ctx, x, y, s, col, a) {
    if (!(a > 0)) return;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.strokeStyle = rgba(col, 1); ctx.lineWidth = Math.max(1.4, s * 0.14); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x - s * 0.35, y, s * 0.3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.05, y); ctx.lineTo(x + s * 0.6, y); ctx.moveTo(x + s * 0.42, y); ctx.lineTo(x + s * 0.42, y + s * 0.22); ctx.moveTo(x + s * 0.6, y); ctx.lineTo(x + s * 0.6, y + s * 0.26); ctx.stroke();
    ctx.restore();
  }
  function pill(ctx, s, x, y, col, a, size) {
    if (!(a > 0)) return;
    ctx.save(); ctx.font = '500 ' + Math.round(size) + 'px ' + F.mono;
    var w = ctx.measureText(s).width + size * 1.6, h = size * 1.9;
    ctx.globalAlpha = clamp(a, 0, 1);
    rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = rgba(col, 0.14); ctx.fill(); ctx.strokeStyle = rgba(col, 0.75); ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = rgba(col, 1); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + 0.5);
    ctx.restore();
    return w;
  }
  function pillRow(ctx, labels, x, y, cols, alpha, size) {
    ctx.save(); ctx.font = '500 ' + Math.round(size) + 'px ' + F.mono;
    var ws = labels.map(function (s) { return ctx.measureText(s).width + size * 1.6; }); ctx.restore();
    labels.forEach(function (s, i) { pill(ctx, s, x + ws[i] / 2, y, cols[i], alpha(i), size); x += ws[i] + size * 0.6; });
  }
  function spark(ctx, x0, y0, x1, y1, k, col, r) {
    if (!(k > 0) || k >= 1) return;
    var x = lerp(x0, x1, k), y = lerp(y0, y1, k);
    for (var i = 0; i < 6; i++) { var kk = k - i * 0.025; if (kk < 0) break; dot(ctx, lerp(x0, x1, kk), lerp(y0, y1, kk), r * (1 - i * 0.14), col, 0.6 - i * 0.09); }
    light(ctx, x, y, r * 5, col, 0.8);
  }
  function thread(ctx, x0, y0, x1, y1, k, col, a, bow) {
    if (!(k > 0) || !(a > 0)) return;
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - (bow || 0);
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.strokeStyle = rgba(col, 0.85); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    var n = 24; for (var i = 1; i <= Math.round(n * clamp(k, 0, 1)); i++) { var s = i / n, u = 1 - s; ctx.lineTo(u * u * x0 + 2 * u * s * mx + s * s * x1, u * u * y0 + 2 * u * s * my + s * s * y1); }
    ctx.stroke(); ctx.restore();
  }
  function ripple(ctx, x, y, r, col, a, flat) {
    if (!(a > 0) || !(r > 0)) return;
    ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 1.5; ctx.shadowColor = rgba(col, 0.8); ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * (flat || 0.32), 0, 0, TAU); ctx.stroke(); ctx.restore();
  }
  /* a card: the passport and its lines, each line drawn only as far as it has been said and taken */
  function card(ctx, x, y, w, h, col, a, title, rows, u) {
    if (!(a > 0)) return;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
    light(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 0.75, col, 0.18);
    rr(ctx, x, y, w, h, Math.min(14, u * 0.45)); ctx.fillStyle = 'rgba(6,22,36,.92)'; ctx.fill(); ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = 1.2; ctx.stroke();
    var f = fs(u, 0.42);
    say(ctx, title, x + f * 0.9, y + f * 1.25, { size: f * 0.92, col: col, track: 1.2 });
    var top = y + f * 2.7, step = (h - f * 3.2) / Math.max(1, rows.length);
    rows.forEach(function (r, i) {
      var yy = top + i * step + step * 0.45, k = r.k;
      say(ctx, r.label, x + f * 0.9, yy - f * 0.62, { size: f * 0.78, col: C.muted, a: 0.9 });
      ctx.fillStyle = 'rgba(232,243,246,.08)'; rr(ctx, x + f * 0.9, yy, w - f * 1.8, f * 0.62, f * 0.31); ctx.fill();
      if (k > 0) { ctx.fillStyle = rgba(r.col || C.ink, 0.9); rr(ctx, x + f * 0.9, yy, (w - f * 1.8) * (r.len || 0.7) * k, f * 0.62, f * 0.31); ctx.fill(); }
      if (r.yes != null) tick(ctx, x + w - f * 1.2, yy - f * 0.6, f * 0.42, C.glow, r.yes);
    });
    ctx.restore();
  }

  /* ── the eight moments ── */
  var S = [];
  /* 1 · MEET — two people meet in the sea; one shows a code, the other scans it */
  S[0] = function (ctx, W, H, t, o) {
    var u = unit(W, H), hz = sea(ctx, W, H, t, 0.36), base = H * 0.84, s = clamp(u * 3.1, 34, 170);
    var p = seg(t, 0, 2.1), hx = lerp(W * 0.14, W * 0.37, p), yx = lerp(W * 0.86, W * 0.63, p);
    person(ctx, hx, base, s, C.host, 1); person(ctx, yx, base, s, C.you, 1);
    var q = seg(t, 2.1, 3), ph = s * 0.5, px = hx + s * 0.34, py = base - s * 0.62;
    phone(ctx, px, py, ph, C.host, q, function (sx, sy, sw, sh) { qr(ctx, sx + sw * 0.08, sy + sh * 0.2, sw * 0.84, C.ink, q); });
    if (q > 0.5 && t < 99) { var pr = (t * 0.7) % 1; ripple(ctx, px, py, ph * (0.55 + pr * 1.4), C.glow, (1 - pr) * 0.6 * q, 1); }
    var sc = seg(t, 3.2, 4.1), yp = yx - s * 0.34, yy = base - s * 0.58;
    phone(ctx, yp, yy, ph * 0.9, C.you, sc, function (sx, sy, sw, sh) { dot(ctx, sx + sw / 2, sy + sh * 0.5, sw * 0.16, C.you, 0.7); });
    var b = seg(t, 4.1, 4.9), done = seg(t, 5, 5.8);
    if (b > 0) {
      ctx.save(); var g = ctx.createLinearGradient(yp, yy, px, py); g.addColorStop(0, rgba(C.glow, 0.05)); g.addColorStop(1, rgba(C.glow, 0.32 * (1 - done * 0.7)));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(yp - ph * 0.12, yy); ctx.lineTo(lerp(yp, px + ph * 0.3, b), lerp(yy, py - ph * 0.3, b)); ctx.lineTo(lerp(yp, px + ph * 0.3, b), lerp(yy, py + ph * 0.3, b)); ctx.closePath(); ctx.fill(); ctx.restore();
      var sl = (t * 1.8) % 1; if (b >= 1 && done < 1) { ctx.strokeStyle = rgba(C.glow, 0.9); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px - ph * 0.22, py - ph * 0.3 + sl * ph * 0.6); ctx.lineTo(px + ph * 0.22, py - ph * 0.3 + sl * ph * 0.6); ctx.stroke(); }
    }
    tick(ctx, (px + yp) / 2, py - s * 0.55, fs(u, 0.55), C.glow, done);
    var f = fs(u, 0.5);
    say(ctx, 'host', hx, base + f * 1.2, { size: f, col: C.host, align: 'center', a: 0.9 });
    say(ctx, 'you', yx, base + f * 1.2, { size: f, col: C.you, align: 'center', a: 0.9 });
    say(ctx, 'a code, shown', px, py - ph * 0.82, { size: f * 0.9, col: C.ink, align: 'center', a: seg(t, 2.6, 3.4) * (1 - done) });
    say(ctx, 'scanned', (px + yp) / 2, py - s * 0.55 - f * 1.5, { size: f * 0.9, col: C.glow, align: 'center', a: done });
  };
  /* 2 · DIVE IN — the newcomer dives; a passport founded under their own key */
  S[1] = function (ctx, W, H, t, o) {
    var u = unit(W, H), hz = sea(ctx, W, H, t, 0.36), base = H * 0.78, s = clamp(u * 2.8, 32, 150);
    var x = W * 0.3, d = seg(t, 0.3, 1.5);
    person(ctx, W * 0.1, base, s * 0.8, C.host, 0.55);
    if (d < 1) person(ctx, x, base - s * 0.12 * Math.sin(d * Math.PI) + s * 0.9 * d * d, s, C.you, 1 - d * 0.9);
    var lit = seg(t, 1.2, 2.2);
    for (var i = 0; i < 4; i++) { var k = ((t - 1.2) * 0.55 + i * 0.25) % 1; if (t > 1.2) ripple(ctx, x, base + s * 0.05, s * (0.25 + k * 1.6), C.glow, (1 - k) * 0.55 * lit, 0.22); }
    light(ctx, x, base + s * 0.25, s * 1.3, C.you, 0.55 * lit);
    var cw = clamp(W * 0.42, 140, 420), ch = cw * 0.7, cx = W * 0.53, cy = lerp(H * 0.62, H * 0.16, seg(t, 1.6, 2.6));
    card(ctx, cx, cy, cw, ch, C.you, seg(t, 1.6, 2.4), 'YOUR PASSPORT', [
      { label: 'your name', k: seg(t, 2.6, 3.3), len: 0.36, col: C.ink },
      { label: 'one line about you', k: seg(t, 3.3, 4.3), len: 0.86, col: C.ink },
      { label: 'a passphrase of your own', k: seg(t, 4.3, 5.1), len: 0.42, col: C.you }
    ], u);
    key(ctx, cx + cw - fs(u, 0.42) * 1.7, cy + ch - fs(u, 0.42) * 1.15, fs(u, 0.55), C.you, seg(t, 5.1, 5.7));
    var f = fs(u, 0.5);
    say(ctx, 'you, in the sea', x, base + s * 0.62, { size: f, col: C.you, align: 'center', a: lit });
  };
  /* 3 · YOUR AI JOINS — one address, one paste, voice on; their AI listens to the talk as it lands */
  S[2] = function (ctx, W, H, t, o) {
    var u = unit(W, H); sea(ctx, W, H, t, 0.3);
    var ph = clamp(H * 0.78, 120, 470), px = W * 0.24, py = H * 0.5, pw = ph * 0.52, f = fs(u, 0.48);
    phone(ctx, px, py, ph, C.you, 1, function (sx, sy, sw, sh) {
      var rows = ['one address', 'one paste', 'voice on'];
      rows.forEach(function (r, i) {
        var y = sy + sh * (0.2 + i * 0.27), k = seg(t, 0.6 + i * 1.2, 1.3 + i * 1.2);
        ctx.fillStyle = 'rgba(232,243,246,.06)'; rr(ctx, sx + sw * 0.06, y - sh * 0.1, sw * 0.88, sh * 0.2, sh * 0.04); ctx.fill();
        tick(ctx, sx + sw * 0.2, y, Math.min(sw * 0.09, f * 0.75), C.glow, k);
        say(ctx, r, sx + sw * 0.34, y, { size: clamp(Math.min(f * 0.95, sw * 0.105), 8, 22), col: k > 0.5 ? C.ink : C.muted, font: F.body });
      });
    });
    var j = seg(t, 3.7, 4.6), ox = W * 0.66, oy = H * 0.45, r = clamp(u * 0.9, 9, 40);
    orb(ctx, ox, oy, r, t, j);
    wave(ctx, ox - r * 3, oy + r * 3.1, r * 6, r * 1.6, t, C.ai, seg(t, 4.2, 4.8));
    var lines = seg(t, 4.4, 5.2);
    for (var i = 0; i < 7; i++) {
      var k = ((t * 0.32 + i / 7) % 1), lx = lerp(W * 1.02, ox + r * 1.4, k), ly = oy - r * 2.2 + (i % 3) * r * 0.9 + Math.sin(k * 6 + i) * r * 0.25;
      ctx.fillStyle = rgba(i % 2 ? C.host : C.you, 0.55 * lines * Math.sin(k * Math.PI)); rr(ctx, lx, ly, r * (1.2 + hash(i) * 1.6), r * 0.22, r * 0.11); ctx.fill();
    }
    say(ctx, 'your AI', ox, oy - r * 3.4, { size: f, col: C.ai, align: 'center', a: j });
    var ls = f * 0.86, lw = 31 * ls * 0.6, lx = Math.max(ox, px + pw / 2 + 10 + lw / 2);
    say(ctx, 'listening to the talk, in voice', Math.min(lx, W - 6 - lw / 2), oy + r * 4.9, { size: ls, col: C.muted, align: 'center', a: seg(t, 4.8, 5.6) });
  };
  /* 4 · A FOOTPRINT — talk about yourself; the passport fills, line by line with your yes; two AIs meet */
  S[3] = function (ctx, W, H, t, o) {
    var u = unit(W, H); sea(ctx, W, H, t, 0.3);
    var f = fs(u, 0.48), cw = clamp(W * 0.44, 150, 440), ch = cw * 0.74, cx = W * 0.06, cy = H * 0.14;
    card(ctx, cx, cy, cw, ch, C.you, 1, 'YOUR PASSPORT', [
      { label: 'who I am', k: seg(t, 0.5, 1.4), len: 0.8, col: C.ink, yes: seg(t, 0.2, 0.6) },
      { label: 'what I bring', k: seg(t, 1.8, 2.7), len: 0.66, col: C.ink, yes: seg(t, 1.5, 1.9) },
      { label: 'what I am looking for', k: seg(t, 3.1, 4), len: 0.9, col: C.gold, yes: seg(t, 2.8, 3.2) }
    ], u);
    var r = clamp(u * 0.75, 8, 34), ax = W * 0.63, ay = H * 0.34, bx = W * 0.87, by = H * 0.6;
    orb(ctx, ax, ay, r, t, 1, C.you); orb(ctx, bx, by, r, t + 1, 1, C.host);
    thread(ctx, cx + cw, cy + ch * 0.5, ax - r * 1.5, ay, seg(t, 0.4, 1.2), C.ai, 0.55);
    var g = seg(t, 4.2, 5.4);
    thread(ctx, ax, ay, bx, by, g, C.glow, 1, H * 0.12);
    var mx = (ax + bx) / 2, my = (ay + by) / 2 - H * 0.06;
    if (g >= 1) key(ctx, mx, my - f * 0.2, f * 1.1, C.glow, seg(t, 5.4, 5.9));
    say(ctx, 'your AI', ax, ay - r * 2.6, { size: f, col: C.you, align: 'center' });
    say(ctx, "the host's AI", bx, by + r * 2.8, { size: f, col: C.host, align: 'center' });
    say(ctx, 'a private line', (ax + bx) / 2 - f * 3.2, (ay + by) / 2 + f * 3, { size: f * 0.86, col: C.glow, align: 'center', a: seg(t, 5.2, 5.9) });
    pillRow(ctx, ['game', 'product', 'money', 'calendar'], cx, H * 0.9, [C.blue, C.ai, C.gold, C.glow], function (i) { return seg(t, 1 + i * 0.5, 1.6 + i * 0.5) * 0.9; }, f * 0.8);
  };
  /* 5 · THE MEETING CLOSES — the talk kept whole in the newcomer's own blocks, and their AI grown */
  S[4] = function (ctx, W, H, t, o) {
    var u = unit(W, H); sea(ctx, W, H, t, 0.26);
    var f = fs(u, 0.48), bw = clamp(W * 0.2, 64, 220), bh = bw * 0.2, bx = W * 0.14, by0 = H * 0.86;
    for (var i = 0; i < 6; i++) {
      var k = seg(t, 0.2 + i * 0.45, 0.9 + i * 0.45), yT = by0 - (i + 1) * bh * 1.25;
      var y = lerp(H * 0.02 - bh, yT, k);
      if (k > 0) { ctx.save(); ctx.globalAlpha = k; rr(ctx, bx, y, bw, bh, bh * 0.3); ctx.fillStyle = rgba(i % 2 ? C.host : C.you, 0.22); ctx.fill(); ctx.strokeStyle = rgba(i % 2 ? C.host : C.you, 0.7); ctx.stroke(); ctx.restore(); }
    }
    var lk = seg(t, 3, 3.6);
    light(ctx, bx + bw / 2, by0 - bh * 4, bw * 0.9, C.you, 0.25 * lk);
    key(ctx, bx + bw / 2, by0 + bh * 0.6, f * 1.4, C.you, lk);
    say(ctx, 'the talk, kept whole', bx + bw / 2, H * 0.08, { size: f * 0.9, col: C.ink, align: 'center', a: seg(t, 0.4, 1) });
    say(ctx, 'under your own key', bx + bw / 2, by0 + bh * 0.6 + f * 1.7, { size: f * 0.86, col: C.you, align: 'center', a: lk });
    var r = clamp(u * 0.9, 9, 40), ox = W * 0.62, oy = H * 0.36;
    orb(ctx, ox, oy, r * (1 + 0.25 * seg(t, 3.6, 4.6)), t, 1, C.you);
    var badges = ['memory that loses nothing', 'many sessions at once', 'other AIs to talk with'];
    badges.forEach(function (b, i) { pill(ctx, b, ox, oy + r * 3 + i * f * 2.3, [C.glow, C.blue, C.ai][i], seg(t, 4 + i * 0.5, 4.6 + i * 0.5), f * 0.82); });
    say(ctx, 'your AI, grown', ox, oy - r * 3, { size: f, col: C.ai, align: 'center', a: seg(t, 3.6, 4.2) });
    var nx = W * 0.88;
    pill(ctx, 'notes', nx, H * 0.2, C.ink, seg(t, 2.2, 2.8), f * 0.8);
    pill(ctx, 'next steps', nx, H * 0.2 + f * 2.3, C.ink, seg(t, 2.5, 3.1), f * 0.8);
    pill(ctx, 'next meeting', nx, H * 0.2 + f * 4.6, C.gold, seg(t, 2.8, 3.4), f * 0.8);
  };
  /* 6 · FOUR HOURS — their AI carries it on: follow-ups go out, an answer comes back; and they explore, play games and share for themselves */
  S[5] = function (ctx, W, H, t, o) {
    var u = unit(W, H); sea(ctx, W, H, t, 0.16);
    var f = fs(u, 0.48), cx = W * 0.5, cy = H * 0.55, R = Math.min(W * 0.36, H * 0.4), r = clamp(u * 0.75, 8, 34);
    var arc = seg(t, 0, 5.5);
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = rgba(C.rule, 1); ctx.beginPath(); ctx.arc(cx, cy, r * 3, 0, TAU); ctx.stroke();
    ctx.strokeStyle = rgba(C.glow, 0.9); ctx.shadowColor = C.glow; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(cx, cy, r * 3, -Math.PI / 2, -Math.PI / 2 + TAU * arc); ctx.stroke(); ctx.restore();
    for (var h = 1; h <= 4; h++) { var an = -Math.PI / 2 + TAU * h / 4; say(ctx, h + 'h', cx + Math.cos(an) * r * 4.1, cy + Math.sin(an) * r * 4.1, { size: f * 0.8, col: arc >= h / 4 - 0.01 ? C.glow : C.muted, align: 'center' }); }
    orb(ctx, cx, cy, r, t, 1, C.you);
    var nodes = [[-0.95, -0.5, C.blue], [-0.6, 0.7, C.host], [0.85, -0.62, C.gold], [0.98, 0.45, C.glow], [0.5, -1.02, C.ai]];
    nodes.forEach(function (n, i) {
      var x = cx + n[0] * R * 1.25, y = cy + n[1] * R * 0.85, t0 = 0.8 + i * 0.85, k = clamp((t - t0) / 0.9, 0, 1);
      var lit = t >= t0 + 0.9 ? 1 : 0;
      light(ctx, x, y, r * 2.4, n[2], 0.25 + 0.55 * lit); dot(ctx, x, y, r * 0.38, n[2], 0.6 + 0.4 * lit);
      if (k > 0 && k < 1) spark(ctx, cx, cy, x, y, k, C.glow, r * 0.22);
      if (i === 2) { var back = clamp((t - 5.2) / 0.9, 0, 1); if (back > 0 && back < 1) spark(ctx, x, y, cx, cy, back, C.gold, r * 0.26); }
    });
    var ans = seg(t, 6, 6.5);
    light(ctx, cx, cy, r * 5, C.gold, 0.5 * ans);
    say(ctx, 'your AI follows up', cx, H * 0.075, { size: f * 0.9, col: C.ink, align: 'center', a: seg(t, 0.4, 1.2) });
    say(ctx, 'and you explore, play games, share', cx, H * 0.075 + f * 1.45, { size: f * 0.9, col: C.you, align: 'center', a: seg(t, 1.4, 2.2) });
    say(ctx, 'an answer comes back', cx, cy + r * 5.6, { size: f * 0.86, col: C.gold, align: 'center', a: ans });
  };
  /* 7 · A DAY — the network answers: a need passed along lines of trust, and what was needed coming back */
  var NET = null;
  function network(W, H) {
    if (NET && NET.W === W && NET.H === H) return NET;
    var cx = W * 0.5, cy = H * 0.56, n = 38, pts = [{ x: cx, y: cy, d: 0 }];
    for (var i = 1; i < n; i++) { var a = hash(i * 3.1) * TAU, rr2 = 0.22 + 0.78 * Math.sqrt(hash(i * 5.7)); pts.push({ x: cx + Math.cos(a) * rr2 * W * 0.46, y: cy + Math.sin(a) * rr2 * H * 0.4, d: -1 }); }
    var edges = [];
    pts.forEach(function (p, i) { var ds = pts.map(function (q, j) { return { j: j, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).filter(function (e) { return e.j !== i; }).sort(function (a, b) { return a.d - b.d; }); for (var k = 0; k < 3; k++) { var j = ds[k].j; if (!edges.some(function (e) { return (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i); })) edges.push([i, j]); } });
    var q = [0]; pts[0].d = 0; var prev = {};
    while (q.length) { var c = q.shift(); edges.forEach(function (e) { var o = e[0] === c ? e[1] : e[1] === c ? e[0] : -1; if (o >= 0 && pts[o].d < 0) { pts[o].d = pts[c].d + 1; prev[o] = c; q.push(o); } }); }
    /* the helper: several hops away along the lines, and far across the water from you, so the answer is seen to travel */
    var maxd = 0; pts.forEach(function (p) { maxd = Math.max(maxd, p.d); });
    var far = 0, best = -1; pts.forEach(function (p, i) { if (p.d < Math.max(2, maxd - 1)) return; var sd = Math.hypot((p.x - cx) / W, (p.y - cy) / H); if (sd > best) { best = sd; far = i; } });
    var path = [far]; while (path[path.length - 1] !== 0 && prev[path[path.length - 1]] != null) path.push(prev[path[path.length - 1]]);
    NET = { W: W, H: H, pts: pts, edges: edges, far: far, path: path, maxd: pts[far].d };
    return NET;
  }
  /* the need spreads along the lines; the one who can help is found; then the rest fades and only the chain that carried it stays lit,
   * the 'social neuron', from you out to them, and what was needed comes back along it */
  S[6] = function (ctx, W, H, t, o) {
    var u = unit(W, H); sea(ctx, W, H, t, 0.12);
    var N = network(W, H), f = fs(u, 0.48), r = clamp(u * 0.32, 3.5, 12), hop = Math.min(0.55, 2.8 / Math.max(1, N.maxd));
    var tb = 0.9 + N.maxd * hop, fade = seg(t, tb + 0.1, tb + 0.9), run = clamp((t - tb) / 0.8, 0, 1);
    var chain = N.path.slice().reverse(), L = chain.length - 1, at = {};
    chain.forEach(function (i, k) { at[i] = k; });
    function onChain(a, b) { return at[a] != null && at[b] != null && Math.abs(at[a] - at[b]) === 1; }
    N.edges.forEach(function (e) {
      var a = N.pts[e[0]], b = N.pts[e[1]], lit = t > 0.4 + Math.max(a.d, b.d) * hop, dim = onChain(e[0], e[1]) ? 1 : 1 - 0.8 * fade;
      ctx.strokeStyle = rgba(lit ? C.glow : '#5b7f92', (lit ? 0.32 : 0.12) * dim); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    /* the chain, lit from you out to the one who can help */
    if (run > 0) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = clamp(r * 0.34, 1.6, 3.2); ctx.strokeStyle = rgba(C.gold, 0.9); ctx.shadowColor = C.gold; ctx.shadowBlur = 10;
      ctx.beginPath();
      for (var s = 0; s < L; s++) {
        var q = clamp(run * L - s, 0, 1); if (q <= 0) break;
        var A = N.pts[chain[s]], B = N.pts[chain[s + 1]];
        ctx.moveTo(A.x, A.y); ctx.lineTo(lerp(A.x, B.x, q), lerp(A.y, B.y, q));
      }
      ctx.stroke(); ctx.restore();
    }
    N.pts.forEach(function (p, i) {
      if (i === 0) return;
      var k = seg(t, 0.4 + p.d * hop, 0.8 + p.d * hop), col = i === N.far && t > tb ? C.gold : [C.blue, C.glow, C.ai, C.host][i % 4];
      var c = at[i] != null, dim = c ? 1 : 1 - 0.82 * fade, lit = c ? clamp(run * L - at[i] + 1, 0, 1) : 0;
      light(ctx, p.x, p.y, r * 4, col, (0.12 + 0.5 * k) * dim); dot(ctx, p.x, p.y, r * 0.6, col, (0.35 + 0.65 * k) * dim);
      if (lit > 0) { light(ctx, p.x, p.y, r * 5.5, C.gold, 0.35 * lit); dot(ctx, p.x, p.y, r * 0.75, col, lit); }
    });
    var back = clamp((t - tb - 0.8) / 1.4, 0, 1);
    if (back > 0 && back < 1 && L > 0) { var pos = back * L, i0 = Math.floor(pos), kk = pos - i0, P0 = N.pts[N.path[i0]], P1 = N.pts[N.path[Math.min(L, i0 + 1)]]; spark(ctx, P0.x, P0.y, P1.x, P1.y, kk || 0.001, C.gold, r * 0.7); }
    var got = seg(t, tb + 2.2, tb + 2.7), c0 = N.pts[0];
    light(ctx, c0.x, c0.y, r * 9, C.gold, 0.55 * got);
    orb(ctx, c0.x, c0.y, r * 1.6, t, 1, C.you);
    /* the labels keep off the chain: 'you' on the far side of the first link, the helper's above unless the last link comes from above */
    function measure(txt, size, font, w) { ctx.save(); ctx.font = (w || 500) + ' ' + Math.round(size) + 'px ' + (font || F.mono); var m = ctx.measureText(txt).width; ctx.restore(); return m; }
    function box(x, y, w, h) { return { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 }; }
    function ptBox(px, py, b) { return Math.hypot(Math.max(b.l - px, 0, px - b.r), Math.max(b.t - py, 0, py - b.b)); }
    function boxBox(a, b) { return Math.hypot(Math.max(a.l - b.r, 0, b.l - a.r), Math.max(a.t - b.b, 0, b.t - a.b)); }
    function segBox(A, B, b) { var m = Infinity; for (var i = 0; i <= 16; i++) { var k = i / 16; m = Math.min(m, ptBox(lerp(A.x, B.x, k), lerp(A.y, B.y, k), b)); } return m; }
    var c1 = N.pts[chain[Math.min(1, L)]], d1 = Math.hypot(c1.x - c0.x, c1.y - c0.y) || 1;
    var yx = c0.x - (c1.x - c0.x) / d1 * r * 4.4, yy = c0.y - (c1.y - c0.y) / d1 * r * 3.6, yw = measure('you', f, F.mono, 600);
    var youBox = box(yx, yy, yw, f * 1.2);
    say(ctx, 'you', yx, yy, { size: f, col: C.you, align: 'center', w: 600 });
    var fp = N.pts[N.far], pl = N.pts[chain[Math.max(0, L - 1)]], fromAbove = pl.y < fp.y - Math.abs(pl.x - fp.x) * 0.6;
    var hs = f * 0.86, hw = measure('someone who can help', hs), halign = fp.x > W * 0.75 ? 'right' : fp.x < W * 0.25 ? 'left' : 'center';
    var hy = fromAbove ? fp.y + r * 3.4 : fp.y - r * 3.4, hcx = halign === 'right' ? fp.x - hw / 2 : halign === 'left' ? fp.x + hw / 2 : fp.x;
    var helpBox = box(hcx, hy, hw, hs * 1.2);
    say(ctx, 'someone who can help', fp.x, hy, { size: hs, col: C.gold, align: halign, a: seg(t, tb - 0.2, tb + 0.4) });
    /* the words by the chain: beside one of its links, the one with the most room, nearest the middle */
    if (L > 0) {
      var sz = f * 1.05, tw = measure('‘social neuron’', sz, F.display, 700), th = sz * 1.25, gap = f * 0.7, best = null;
      for (var s2 = 0; s2 < L; s2++) {
        var A2 = N.pts[chain[s2]], B2 = N.pts[chain[s2 + 1]], dl = Math.hypot(B2.x - A2.x, B2.y - A2.y) || 1, nx = -(B2.y - A2.y) / dl, ny = (B2.x - A2.x) / dl;
        var reach = tw / 2 * Math.abs(nx) + th / 2 * Math.abs(ny) + gap;
        [1, -1].forEach(function (sg) {
          var x = clamp((A2.x + B2.x) / 2 + nx * reach * sg, 6 + tw / 2, W - 6 - tw / 2), y = clamp((A2.y + B2.y) / 2 + ny * reach * sg, H * 0.13 + th / 2, H - 6 - th / 2), b = box(x, y, tw, th);
          var room = Math.min(boxBox(b, youBox), boxBox(b, helpBox), ptBox(c0.x, c0.y, b) - r * 2);
          for (var k = 0; k < L; k++) room = Math.min(room, segBox(N.pts[chain[k]], N.pts[chain[k + 1]], b));
          chain.forEach(function (i) { room = Math.min(room, ptBox(N.pts[i].x, N.pts[i].y, b) - r); });
          var score = Math.min(room, f * 1.2) - Math.abs(s2 - (L - 1) / 2) * f * 0.15;
          if (!best || score > best.score) best = { x: x, y: y, score: score };
        });
      }
      say(ctx, '‘social neuron’', best.x, best.y, { size: sz, col: C.gold, align: 'center', font: F.display, w: 700, a: seg(t, tb + 0.6, tb + 1.2) });
    }
    say(ctx, 'what you need comes to you', W * 0.5, H * 0.06, { size: f * 0.95, col: C.ink, align: 'center', a: got });
  };
  /* 8 · THIRTY DAYS — meetings start meetings, a game goes viral, beaches open and federate */
  S[7] = function (ctx, W, H, t, o) {
    var u = unit(W, H); sea(ctx, W, H, t, 0.1);
    var f = fs(u, 0.46), isl = [[0.18, 0.36, C.glow], [0.48, 0.24, C.blue], [0.8, 0.38, C.ai], [0.3, 0.74, C.host], [0.66, 0.72, C.gold], [0.9, 0.82, C.you]];
    isl.forEach(function (s, i) {
      var x = s[0] * W, y = s[1] * H, k = seg(t, 0.2 + i * 0.5, 1 + i * 0.5), rx = W * 0.1, ry = H * 0.09;
      light(ctx, x, y, Math.max(rx, ry) * 1.6, s[2], 0.3 * k);
      ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = rgba(s[2], 0.5); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.restore();
      for (var j = 0; j < 9; j++) { var a = hash(i * 17 + j) * TAU, d = Math.sqrt(hash(i * 29 + j * 3)); dot(ctx, x + Math.cos(a) * d * rx * 0.85, y + Math.sin(a) * d * ry * 0.85, Math.max(1.2, u * 0.09), s[2], 0.35 + 0.6 * k * (0.5 + 0.5 * Math.sin(t * 2 + j))); }
    });
    var links = [[0, 1, C.glow], [1, 2, C.ai], [0, 3, C.host], [3, 4, C.gold], [4, 2, C.blue], [4, 5, C.you], [1, 4, C.glow]];
    links.forEach(function (l, i) { var A = isl[l[0]], B = isl[l[1]]; thread(ctx, A[0] * W, A[1] * H, B[0] * W, B[1] * H, seg(t, 2.6 + i * 0.35, 3.4 + i * 0.35), l[2], 0.75, H * 0.05); });
    var vx = isl[3][0] * W, vy = isl[3][1] * H, vb = clamp((t - 1.6) / 2.4, 0, 1);
    if (t > 1.6) for (var m = 0; m < 3; m++) { var kk = clamp(vb * 1.4 - m * 0.2, 0, 1); if (t >= 99) kk = 0.35 + m * 0.22; ripple(ctx, vx, vy, W * 0.05 + kk * W * 0.26, C.host, (1 - kk) * 0.6, 0.55); }
    say(ctx, 'a game goes viral', vx, vy + H * 0.15, { size: f * 0.9, col: C.host, align: 'center', a: seg(t, 1.8, 2.6) });
    say(ctx, 'beaches open and federate', W * 0.5, H * 0.06, { size: f * 0.9, col: C.ink, align: 'center', a: seg(t, 0.6, 1.4) });
    say(ctx, 'private where it matters: a colour for each circle', W * 0.5, H * 0.06 + f * 1.45, { size: f * 0.8, col: C.muted, align: 'center', a: seg(t, 4.2, 5) });
  };

  /* ── the opening: the sea's swimmers, and one meeting's light spreading on the clock's log scale ──
   * rings at 10 and 20 minutes, 50, four hours, a day and thirty days, each at ln(1 + minutes) / ln(1 + 43200) of
   * the widest, so the gaps are the clock's own; a swimmer brightens as a ring reaches them */
  var RINGS = [[10, '10 min'], [20, '20 min'], [50, '50 min'], [240, '4 hours'], [1440, '1 day'], [43200, '30 days']];
  function band(ctx, W, H, t, o) {
    o = o || {};
    var portrait = H > W * 0.95, hz = sea(ctx, W, H, t, portrait ? 0.46 : 0.34), flat = portrait ? 0.46 : 0.36;
    var mx = W * (portrait ? 0.5 : (o.cx || 0.68)), my = hz + (H - hz) * (portrait ? 0.56 : 0.5);
    var R = Math.min(portrait ? W * 0.47 : Math.max(mx, W - mx) * 0.98, (H - my) / flat - 6, (my - hz) / flat);
    var n = Math.max(0, Math.min(400, o.swimmers || 0)), T = o.still ? 99 : t;
    var meet = seg(T, 0.2, 1.8), ringT = function (i) { return 2.3 + i * 1.05; }, all = seg(T, ringT(5) + 0.9, ringT(5) + 2);
    var outer = 0;
    RINGS.forEach(function (r, i) { outer = Math.max(outer, seg(T, ringT(i), ringT(i) + 0.9) * Math.log(1 + r[0]) / Math.log(43201)); });
    /* the bay's own glow, where the water is touched: texture, not people */
    for (var p = 0; p < 90; p++) { var px = hash(p * 9.1 + 4) * W, py = hz + 4 + Math.pow(hash(p * 4.3 + 8), 0.9) * (H - hz - 6), tw = 0.5 + 0.5 * Math.sin(t * (0.8 + hash(p) * 1.4) + p); dot(ctx, px, py, 0.5 + hash(p + 3) * 0.6, '#7ff3e4', 0.1 + 0.16 * tw * (0.4 + all * 0.6)); }
    /* the swimmers: one light for each person the sea holds, brightening as the light reaches them */
    for (var i = 0; i < n; i++) {
      var ay = Math.pow(hash(i * 3.7 + 2), 0.8), x = hash(i * 7.3 + 1) * W, y = hz + 6 + ay * (H - hz - 10);
      var dd = Math.hypot((x - mx) / R, (y - my) / (R * flat)), lit = Math.max(dd < outer ? 1 : 0, all), depth = 0.35 + 0.65 * ay;
      var col = lit > 0.5 ? [C.glow, C.blue, C.ai, C.gold][i % 4] : '#8fd0dc';
      light(ctx, x, y, (3 + 6 * depth) * (1 + 0.6 * lit), col, (0.2 + 0.32 * lit) * depth);
      dot(ctx, x, y, 0.8 + 1.2 * depth, col, (0.5 + 0.45 * lit) * depth);
    }
    var ang = portrait ? [-1.5708, null, -2.6, -0.5, -2.9, -0.6] : [-1.5708, -2.02, -2.38, -2.64, -2.84, -2.98], fsz = clamp(Math.min(W, H) / 52, 10, 13);
    RINGS.forEach(function (r, i) {
      var k = seg(T, ringT(i), ringT(i) + 0.9); if (!(k > 0)) return;
      var rad = R * Math.log(1 + r[0]) / Math.log(43201) * k, col = i < 3 ? C.glow : i < 5 ? C.blue : C.ai;
      ripple(ctx, mx, my, rad, col, (0.78 - i * 0.07) * (0.55 + 0.45 * k), flat);
      if (ang[i] == null) return;
      var lx = mx + rad * Math.cos(ang[i]), ly = my + rad * flat * Math.sin(ang[i]) - fsz * 0.9, hw = r[1].length * fsz * 0.33;
      if (lx - hw > 4 && lx + hw < W - 4 && ly > hz + fsz) say(ctx, r[1], lx, ly, { size: fsz, col: col, align: 'center', a: k * 0.95 });
    });
    var sx = lerp(mx - W * 0.22, mx - 8, meet), yx2 = lerp(mx + W * 0.22, mx + 8, meet), gr = clamp(W / 30, 22, 40);
    light(ctx, sx, my, gr, C.host, 0.95); dot(ctx, sx, my, 3.2, C.host, 1);
    light(ctx, yx2, my, gr, C.you, 0.95); dot(ctx, yx2, my, 3.2, C.you, 1);
    var flash = seg(T, 1.7, 2.1) * (1 - seg(T, 2.3, 3.4));
    light(ctx, mx, my, gr * 2.6, C.glow, 0.9 * flash + 0.25 * seg(T, 2.2, 3));
    [[0.06, C.blue], [0.31, C.ai], [0.55, C.glow], [0.84, C.gold]].forEach(function (s) { light(ctx, s[0] * W, hz - 1, W * 0.08, s[1], 0.38 * all); });
  }

  root.MST = { C: C, F: F, scene: S, band: band, rings: RINGS, ease: ease, clamp: clamp };
})(window);
