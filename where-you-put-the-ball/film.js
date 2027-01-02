/* Where you put the ball: the whole drawing (docs/pages/where-you-put-the-ball.md). Every picture is worked out from the time alone, so any moment can be
   drawn again. First the pen, the people, the book and the birds, then the ten parts of the film, and at the end FILM, which puts them in order with what's
   said and drawn at each line. The words are in each part's caps. Times are in seconds from the start of that part, and the soundtrack goes by them too
   (scripts/where-you-put-the-ball-sound), so a moment that's moved here has to be moved there. */
/* ---------- the pen ----------
   Units: a little person is 100 tall, the ground is y = 0 and up is negative.
   Every line is redrawn a little differently a few times a second, so it stays alive. */
const PAPER = '#F7F3EA', INK = '#211E1C', SEA = '#1F8F88', SUN = '#F7A823', PANE = '#DCEBEA';
const RED = '#D5402B', CORAL = '#EE6B4D', PLUM = '#8257A0', SKY = '#4C9BD1', LEAF = '#79A63C', ROSE = '#F0949F', SAND = '#E9DFC9';
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const io = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const out = t => 1 - Math.pow(1 - clamp(t), 3);
const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const bump = (a, b, x) => x <= a || x >= b ? 0 : Math.sin(Math.PI * (x - a) / (b - a));
const hash = n => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const vn = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), h = k => hash((Math.imul(k, 374761393) + Math.imul(s | 0, 668265263)) | 0); return lerp(h(i), h(i + 1), u) * 2 - 1; };

let ctx, BOIL = 0;                 // BOIL: which of the redrawings we are on
let M = 1;                         // 1 is ink on paper; towards 0 a drawing thins out into dots
let GAP = 4.6;                     // how far apart those dots are
let LIFE = 1;                      // how much colour there is: 0 is ink and grey, 1 is all of it
const MIXED = {}, rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const k = a + b + Math.round(t * 30); if (MIXED[k]) return MIXED[k]; const p = rgb(a), q = rgb(b), u = Math.round(t * 30) / 30; return MIXED[k] = '#' + p.map((v, i) => Math.round(lerp(v, q[i], u)).toString(16).padStart(2, '0')).join(''); };
const greyed = c => { const k = 'g' + c; if (MIXED[k]) return MIXED[k]; const p = rgb(c), v = lerp(p[0] * .3 + p[1] * .59 + p[2] * .11, 255, .46); return MIXED[k] = '#' + [v, v * .975, v * .915].map(n => Math.round(n).toString(16).padStart(2, '0')).join(''); };
const hue = c => LIFE >= 1 || c === INK || c === PAPER || c === RED || c[0] !== '#' ? c : mix(greyed(c), c, clamp(LIFE));
/* draw something with its own amount of colour */
const lit = (k, f) => { const o = LIFE; LIFE = k; f(); LIFE = o; };

/* a smooth run of evenly spaced points through the given ones */
let STEP = 1;                      // far-off things are drawn with fewer points
function samp(P, close, step = 3) {
  step *= STEP;
  const n = P.length; if (n < 3 && !close) { const o = []; for (let i = 0; i < n - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), k = Math.max(1, Math.round(d / step)); for (let j = 0; j < k; j++) o.push([lerp(P[i][0], P[i + 1][0], j / k), lerp(P[i][1], P[i + 1][1], j / k)]); } o.push(P[n - 1]); return o; }
  const at = i => close ? P[(i % n + n) % n] : P[clamp(i, 0, n - 1)], o = [], m = close ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      o.push([.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
              .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]);
    }
  }
  if (!close) o.push(P[n - 1]);
  return o;
}
function trace(S, close) { ctx.beginPath(); ctx.moveTo(S[0][0], S[0][1]); for (let i = 1; i < S.length; i++) ctx.lineTo(S[i][0], S[i][1]); if (close) ctx.closePath(); }

/* one pen line: wobbles, swells and tapers. With M below 1 it breaks up into dots. */
function ink(P, { w = 2, c = INK, close = false, r = .75, seed = 1, raw = false, taper = .5, dash = 0 } = {}) {
  let S = raw ? P : samp(P, close); if (S.length < 2) return;
  if (close) S = S.concat(S.slice(0, Math.min(4, S.length)));      // the pen runs on a little past where it began
  const n = S.length, sd = (seed * 131 + BOIL * 17) | 0, L = [], R = [];
  ctx.fillStyle = c;
  if (M < 1 || dash) {
    if (!dash && c === INK && M < .8) c = SEA;
    const gap = dash ? dash * 1.9 : GAP, on = dash ? dash : lerp(.01, gap, M * M); let d = 0, next = 0;
    ctx.strokeStyle = c; ctx.lineWidth = w * (dash ? .95 : lerp(1.15, 1, M)); ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 1; i < n; i++) { const a = S[i - 1], b = S[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let q = 0;
      while (d + l - q > next && l > 0) { const t = clamp((next - d) / l), ox = vn((next) / 13, sd) * r, oy = vn(next / 13 + 40, sd) * r, x = lerp(a[0], b[0], t) + ox, y = lerp(a[1], b[1], t) + oy, k = on / l; ctx.moveTo(x, y); ctx.lineTo(x + (b[0] - a[0]) * Math.min(k, 1.6) + .01, y + (b[1] - a[1]) * Math.min(k, 1.6)); next += gap; if (next > d + l) break; }
      d += l; }
    ctx.stroke(); return;
  }
  let d = 0;
  for (let i = 0; i < n; i++) {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], p = S[i];
    if (i) d += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]);
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const e = Math.min(i, n - 1 - i), tp = e > 3 ? 1 : lerp(1 - taper, 1, e / 4);
    const h = w * .5 * (.86 + .3 * vn(d / 21 + 7, seed * 29 + 3)) * tp;
    const x = p[0] + vn(d / 15, sd) * r, y = p[1] + vn(d / 15 + 60, sd) * r;
    L.push([x - ty * h, y + tx * h]); R.push([x + ty * h, y - tx * h]);
  }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();
}
/* flat colour, printed a shade out of register */
function tint(S, c, { dx = -1.7, dy = 1.3, a = 1 } = {}) {
  if (M < .5) return;
  ctx.save(); ctx.translate(dx, dy); ctx.globalAlpha *= a * ss(.5, 1, M); ctx.fillStyle = hue(c); trace(S, true); ctx.fill(); ctx.restore();
}
/* a closed form: hides what is behind it, takes its colour, gets its line */
function form(P, { fill = null, seed = 1, w = 2, c = INK, line = true, raw = false, r, inside = null, solid = false, hide = true } = {}) {
  const S = raw ? P : samp(P, true);
  if (M >= .5 && hide) { ctx.save(); ctx.globalAlpha *= ss(.5, .9, M); ctx.fillStyle = PAPER; trace(S, true); ctx.fill(); ctx.restore(); }
  if (solid) { if (M < 1) { ctx.save(); ctx.globalAlpha *= .16 + .7 * M; ctx.fillStyle = M < .8 ? SEA : INK; trace(S, true); ctx.fill(); ctx.restore(); ink(S, { w, c, close: true, seed, raw: true, r }); return; } ctx.fillStyle = c; const sd = seed * 131 + BOIL * 17; trace(S.map((p, i) => [p[0] + vn(i / 5, sd) * .5, p[1] + vn(i / 5 + 30, sd) * .5]), true); ctx.fill(); return; }
  if (fill) tint(S, fill);
  if (inside && M >= .5) { ctx.save(); trace(S, true); ctx.clip(); inside(); ctx.restore(); }
  if (line) ink(S, { w, c, close: true, seed, raw: true, r });
}
const ring = (x, y, rx, ry = rx, n = 12, a0 = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * TAU) * rx, y + Math.sin(a0 + i / n * TAU) * ry]);
function dot(x, y, r, c = INK) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
/* a bent, tapering limb from a through b to c; the top is left open where it joins the body */
function limb(a, b, c, w0, w1, { fill = null, seed = 1, w = 2, inside = null } = {}) {
  const q = .55, kx = lerp(b[0], 2 * b[0] - (a[0] + c[0]) / 2, q), ky = lerp(b[1], 2 * b[1] - (a[1] + c[1]) / 2, q), L = [], R = [], n = 11;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, x = u * u * a[0] + 2 * u * t * kx + t * t * c[0], y = u * u * a[1] + 2 * u * t * ky + t * t * c[1];
    let tx = 2 * u * (kx - a[0]) + 2 * t * (c[0] - kx), ty = 2 * u * (ky - a[1]) + 2 * t * (c[1] - ky); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const h = lerp(w0, w1, t) / 2; L.push([x - ty * h, y + tx * h]); R.push([x + ty * h, y - tx * h]);
  }
  const S = L.concat(R.reverse());
  if (M >= .5) { ctx.save(); ctx.globalAlpha *= ss(.5, .9, M); ctx.fillStyle = PAPER; trace(S, true); ctx.fill(); ctx.restore(); }
  if (fill) tint(S, fill);
  if (inside && M >= .5) { ctx.save(); trace(S, true); ctx.clip(); inside(t => { const i = clamp(Math.round(t * n), 0, n); return [L[i], S[S.length - 1 - i]]; }); ctx.restore(); }
  ink(S, { w, seed, raw: true, taper: .2 });
}

/* not there yet: the same drawing, seen through a screen of dots. level 0 is barely there, 1 is all there. */
const HZ = document.createElement('canvas'), SCREENS = {};
function screenDots(level, px) {
  const r = lerp(.15, .56, clamp(level)), key = Math.round(r * 60) + '|' + px; if (SCREENS[key]) return SCREENS[key];
  const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.fillStyle = '#000';
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { x.beginPath(); x.arc(a * px, b * px, Math.round(r * 60) / 60 * px, 0, TAU); x.fill(); }
  return SCREENS[key] = c;
}
function haze(level, draw, x0, y0, x1, y1, pitch = 5) {
  const main = ctx, T = main.getTransform(), k = Math.hypot(T.a, T.b), X0 = Math.floor(Math.max(0, T.a * x0 + T.e)), Y0 = Math.floor(Math.max(0, T.d * y0 + T.f)), X1 = Math.ceil(Math.min(main.canvas.width, T.a * x1 + T.e)), Y1 = Math.ceil(Math.min(main.canvas.height, T.d * y1 + T.f)), w = X1 - X0, h = Y1 - Y0;
  if (w < 2 || h < 2) return;
  if (HZ.width < w || HZ.height < h) { HZ.width = Math.max(HZ.width, w); HZ.height = Math.max(HZ.height, h); }
  const o = HZ.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, HZ.width, HZ.height);
  o.setTransform(T.a, 0, 0, T.d, T.e - X0, T.f - Y0); ctx = o; draw(); ctx = main;
  if (level < .99) { const px = Math.max(3, Math.round(pitch * k)), q = o.createPattern(screenDots(level, px), 'repeat'); o.setTransform(1, 0, 0, 1, ((T.e - X0) % px + px) % px, ((T.f - Y0) % px + px) % px); o.globalCompositeOperation = 'destination-in'; o.globalAlpha = 1; o.fillStyle = q; o.fillRect(-px, -px, w + 2 * px, h + 2 * px); o.globalCompositeOperation = 'source-over'; }
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.drawImage(HZ, 0, 0, w, h, X0, Y0, w, h); main.restore();
}

/* ---------- the little people ----------
   Four of them. A walk or a run is worked out from the ground they have covered,
   so a foot that is down stays where it is put. */
const HIP = 38, TORSO = 29, HEAD = 13.6;
const WHO = [
  { hair: 'curls', top: 'plain', legs: null },
  { hair: 'tail', top: 'stripe', legs: null },
  { hair: 'hat', top: 'coat', legs: null },
  { hair: 'beard', top: 'bib', legs: SEA },
];
/* where the knee or elbow goes */
function joint(a, c, l1, l2, bend) {
  const dx = c[0] - a[0], dy = c[1] - a[1], D = Math.hypot(dx, dy) || .01, d = Math.min(D, l1 + l2 - .05), e = [a[0] + dx / D * d, a[1] + dy / D * d];
  const t = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return { b: [a[0] + Math.cos(t + k * bend) * l1, a[1] + Math.sin(t + k * bend) * l1], e };
}
/* feet, hips and hands for having come `dist` along. run: 0 a walk, 1 a run. amp: 0 standing, 1 going. */
function gait(dist, run = 0, amp = 1) {
  const L = lerp(52, 88, run), ds = lerp(.6, .36, run);
  const foot = off => {
    const p = ((dist / L + off) % 1 + 1) % 1, h = ds * L / 2; let x, y, t;
    if (p < ds) { x = lerp(h, -h, p / ds); y = 0; t = p / ds > .7 ? (p / ds - .7) * lerp(.9, 1.6, run) : 0; if (t > 0) y = t * 5; }
    else { const u = (p - ds) / (1 - ds), e = u * u * (3 - 2 * u); x = lerp(-h, h, e) + Math.sin(Math.PI * u) * run * 3; y = Math.sin(Math.PI * Math.pow(u, .85)) * lerp(6.5, 17, run) + run * 7 * bump(0, .6, u); t = lerp(lerp(.5, .95, run), -.35, Math.pow(u, .8)); }
    return [x * amp, y * amp, t * amp];
  };
  const a = foot(0), b = foot(.5), c = Math.cos(dist / L * TAU), b2 = Math.cos(dist / L * TAU * 2 + .6);
  return { foot: [[lerp(5, 0, amp) + a[0], a[1], a[2]], [lerp(-5, 0, amp) + b[0], b[1], b[2]]], hip: HIP + amp * (b2 * lerp(.9, 2.4, run) - lerp(.6, 1.2, run)), lean: amp * lerp(.03, .2, run), swing: c * amp, run: run * amp };
}
/* draw one. p: x, d (way faced), who, look [x,y], g (from gait), and anything that overrides it. */
function little(p) {
  const { x, y = 0, who = 0, s = 1, seed = 1 } = p, d = p.d ?? 1, f = p.face ?? d, W = WHO[who], C = p.col || kit(W), g = p.g || gait(0, 0, 0), sd = seed * 40 + who * 7, lw = (p.w || 2) / s ** .55;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (p.a != null) ctx.globalAlpha *= p.a;
  const breathe = Math.sin((p.t || 0) * 2.1 + who * 1.7) * .5 * (1 - g.run);
  const hipH = (p.hip ?? g.hip) + (p.up || 0), lean = (p.lean ?? g.lean), hip = [(p.hx || 0), -hipH], dn = d < 0 ? -1 : 1;
  const nk = [hip[0] + Math.sin(lean) * TORSO * dn, hip[1] - Math.cos(lean) * TORSO + breathe];
  const feet = [0, 1].map(i => { const o = p.foot && p.foot[i]; return o ? [o[0], o[1], o[2] || 0] : [g.foot[i][0] * dn, g.foot[i][1] + (p.up || 0), g.foot[i][2]]; });
  const sh = [nk[0], nk[1] + 5.5], coat = W.top === 'coat';
  const legs = i => {
    const q = feet[i], a = [hip[0] + (i ? -1 : 1) * 2.4 * dn, hip[1] + 1], t = q[2] * dn, ank = [q[0] - dn * Math.sin(Math.abs(q[2])) * 3, -q[1] - 4.2], k = joint(a, ank, 17.7, 17.2, -dn);
    limb(a, k.b, k.e, 11, 7.6, { fill: W.top === 'bib' ? C : null, seed: sd + 3 + i, w: lw });
    const e = k.e, c = Math.cos(t), n = Math.sin(t), X = (u, v) => [e[0] + (u * c - v * n) * 1, e[1] + (u * n + v * c)];      // the shoe
    form([X(-4.4 * dn, -2.2), X(-4.8 * dn, 2.4), X(0, 4.3), X(7 * dn, 4.3), X(10.2 * dn, 2.8), X(8.6 * dn, -.4), X(3.4 * dn, -2.9)], { solid: true, seed: sd + 9 + i, w: lw });
  };
  const arm = i => {
    const sw = (i ? 1 : -1) * g.swing, h = p.hand && p.hand[i];
    const a = [sh[0] + (i ? -1 : 1) * (p.wide ? 7.4 : 1.5) * dn, sh[1] + .5], c = h || [a[0] + dn * (lerp(2, 7, g.run) + sw * lerp(8, 13, g.run)), a[1] + lerp(24.5, 12.5, g.run) - Math.abs(sw) * lerp(1, 4, g.run) - (sw > 0 ? sw * 5 * g.run : 0)];
    const k = joint(a, c, 12.8, 12.6, (p.elbow ? p.elbow[i] : 1) * dn), e = k.e;
    form(ring(e[0], e[1], 3.5, 3.3, 8), { seed: sd + 21 + i, w: lw * .9, r: .4 });
    const m = [lerp(k.b[0], e[0], .86), lerp(k.b[1], e[1], .86)];
    limb(a, k.b, m, 8.6, 6.4, { fill: W.top === 'bib' ? null : W.top === 'stripe' ? null : C, seed: sd + 17 + i, w: lw });
  };
  if (!p.wide) arm(1); legs(1); legs(0);
  /* body */
  const ax = [nk[0] - hip[0], nk[1] - hip[1]], al = Math.hypot(ax[0], ax[1]), ux = ax[0] / al, uy = ax[1] / al, Bp = (u, v) => [hip[0] + ux * u - uy * v, hip[1] + uy * u + ux * v];
  const wd = lerp(.9, 1, Math.abs(d)), hem = coat ? -15 : -5.5, hw = (coat ? 15.5 : 11.4) * wd, sway = coat ? -g.swing * 2.2 : 0;
  const body = [Bp(al + 1, -4.2), Bp(al - 2.5, -8.2 * wd), Bp(al * .5, -10.2 * wd), Bp(hem + 2, -hw + sway), Bp(hem - 1.2, -hw * .45 + sway), Bp(hem - 1.2, hw * .45 + sway), Bp(hem + 2, hw + sway), Bp(al * .5, 10.2 * wd), Bp(al - 2.5, 8.2 * wd), Bp(al + 1, 4.2)];
  const band = (u0, u1) => { const P = []; for (let v = -18; v <= 18; v += 6) P.push(Bp(u0 + Math.cos(v / 10) * 1.2, v)); for (let v = 18; v >= -18; v -= 6) P.push(Bp(u1 + Math.cos(v / 10) * 1.2, v)); return P; };
  form(body, { fill: W.top === 'plain' || coat ? C : null, seed: sd + 1, w: lw, inside: W.top === 'stripe' ? () => { for (const u of [-4.5, 4, 12.5, 21]) tint(samp(band(u, u + 4.3), true), C, { dx: -1, dy: .8 }); }
    : W.top === 'bib' ? () => { tint(samp([Bp(-9, -14), Bp(-9, 14), Bp(6, 13), Bp(6, 4 + 3 * f), Bp(17, 3.6 + 3 * f), Bp(17, -6.6 + 3 * f), Bp(6, -7 + 3 * f), Bp(6, -14)], true, 2), C, { dx: -1, dy: .8 }); } : null });
  if (W.top === 'bib') { ink([Bp(17, -6 + 3 * f), Bp(al - 1, -5 + 1.5 * f)], { w: lw * .8, seed: sd + 31 }); ink([Bp(17, 3 + 3 * f), Bp(al - 1, 4 + 1.5 * f)], { w: lw * .8, seed: sd + 32 }); }
  if (coat) { ink([Bp(al - 4, 5 * f), Bp(al * .4, 6.4 * f), Bp(hem + .5, 7.4 * f + sway)], { w: lw * .8, seed: sd + 33 }); dot(...Bp(al * .62, 2.6 * f), 1.05); dot(...Bp(al * .32, 3 * f), 1.05); }
  if (p.wide) { arm(1); arm(0); }
  const hp = [nk[0] + Math.sin(lean) * 9 * dn + (p.nodx || 0), nk[1] - 11.6 + (p.nody || 0)];
  if (who > 3 || p.big) { const k = HEAD / HR; ctx.save(); ctx.translate(hp[0], hp[1]); ctx.scale(k, k); const q = { ...p, yaw: p.yaw ?? f * 62 }; headAt(q, W, 0, 0, sd, lw / k * .82, 1); headAt(q, W, 0, 0, sd, lw / k * .82); ctx.restore(); }
  else head(p, hp, f, W, sd, lw, g);
  if (!p.wide) arm(0);
  ctx.restore();
}
function head(p, h, f, W, sd, lw, g) {
  const R = HEAD, L = p.look, wx = L ? L[0] - p.x - h[0] * (p.s || 1) : f * 60, wy = L ? (L[1] - (p.y || 0)) - h[1] * (p.s || 1) : 4, wl = Math.hypot(wx, wy) || 1, gx = wx / wl, gy = wy / wl;
  const til = clamp(gy, -1, 1) * .34 * (f || .001) / Math.max(.3, Math.abs(f)) * Math.min(1, Math.abs(f)) + (p.tilt || 0), c = Math.cos(til), n = Math.sin(til), H = (u, v) => [h[0] + u * c - v * n, h[1] + u * n + v * c];
  const af = Math.abs(f), sg = f < 0 ? -1 : 1, t = p.t || 0;
  const vel = p.v || 0;
  if (W.hair === 'tail') {                                          // the ponytail flies behind
    const b = H(-sg * af * 10.5, -5.5), k = clamp(vel / 130, -1, 1), wv = Math.sin(t * 9 + sd) * (1.2 + 3 * Math.abs(k)), q = [b[0] - sg * af * 7 - k * 9, b[1] + 5 - Math.abs(k) * 5 + wv * .4], e = [b[0] - sg * af * 7 - k * 21, b[1] + 21 - Math.abs(k) * 17 + wv];
    const dx = e[0] - b[0], dy = e[1] - b[1], l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l;
    form([[b[0] + px * 2.2, b[1] + py * 2.2], [q[0] + px * 4.6, q[1] + py * 4.6], [e[0], e[1]], [q[0] - px * 3.8, q[1] - py * 3.8], [b[0] - px * 2.2, b[1] - py * 2.2]], { solid: true, seed: sd + 41, w: lw });
  }
  /* skull with a button nose on the side it faces */
  const S = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, na = Math.atan2(Math.sin(a - .14), Math.cos(a - .14)), nz = af * 3 * Math.exp(-Math.pow(na / .235, 4)); const r = R * (1 + .03 * Math.cos(2 * a)) + nz; S.push(H(sg * Math.cos(a) * r, Math.sin(a) * r * 1.02)); }
  form(S, { seed: sd + 51, w: lw, raw: true, r: .5 });
  /* hair */
  const back0 = (a, r) => H(sg * lerp(Math.sin(a), Math.sin(a), af) * r, -Math.cos(a) * r);       // a: 0 on top, + towards the face
  if (W.hair === 'curls') { const A0 = lerp(1.5, .78, af), A1 = lerp(-1.5, -2.25, af), N = 8; for (let i = 0; i < N; i++) { const a = lerp(A0, A1, i / (N - 1)), q = back0(a, R * .98), r = 5.1 + 1.1 * hash(i * 7 + 3); form(ring(q[0], q[1], r, r, 9, i), { solid: true, seed: sd + 60 + i, w: lw }); } const q = back0(-.5, R * .55); dot(q[0], q[1], M < 1 ? 0 : 7); }
  if (W.hair === 'tail' || W.hair === 'bob') { const A0 = lerp(1.45, 1.05, af), A1 = lerp(-1.45, -2.0, af), P = []; for (let i = 0; i <= 9; i++) P.push(back0(lerp(A0, A1, i / 9), R + 1.8)); P.push(back0(lerp(-1.5, -1.9, af), R * .62)); P.push(H(-sg * af * 3.4, -3.2)); P.push(H(sg * af * 3, -6.6)); P.push(back0(lerp(1.45, .98, af), R * .84)); form(P, { solid: true, seed: sd + 70, w: lw }); }
  if (W.hair === 'hat') {
    const P = []; for (let i = 0; i <= 8; i++) P.push(back0(lerp(1.38, -1.5, i / 8), R + 3.2)); P.push(H(-sg * R * .9, -2.5)); P.push(H(0, -5.6)); P.push(H(sg * R * .95, -5));
    form(ring(...H(-sg * af * 2.5, -R - 6.6), 5, 5, 9), { seed: sd + 81, w: lw * .9, r: .9 });
    form(P, { fill: kit(W), seed: sd + 80, w: lw }); ink([H(sg * (R + 1.2), -4.8), H(sg * 3, -6.6), H(-sg * (R + .8), -1.6)], { w: lw * 2.4, seed: sd + 82 });
  }
  if (W.hair === 'beard') {
    const P = []; for (let i = 0; i <= 8; i++) { const a = lerp(lerp(1.55, 1.95, af), lerp(4.73, 4.35, af), i / 8); P.push(back0(a, R + 1.6 + (i > 1 && i < 7 ? 1.6 : 0))); } P.push(H(-sg * af * 5.5, 2.4)); P.push(H(sg * af * 1.5, 5.6)); P.push(H(sg * af * 7, 3.6));
    form(P, { solid: true, seed: sd + 90, w: lw }); if (af > .3) form([back0(-1.35, R + 1), back0(-1.8, R + 2.2), back0(-2.1, R + .8), H(-sg * 9, 0), H(-sg * 8.5, -4)], { solid: true, seed: sd + 91, w: lw });
  }
  /* eyes, brow, mouth */
  const ex = f * 5.2 + gx * 1.5, ey = -1.2 + gy * 1.6, blink = p.blink ?? (Math.sin(t * .9 + sd) > .992), eo = lerp(4.6, 3.5, af);
  for (const e of [-1, 1]) { const q = H(ex + e * eo, ey); if (blink || p.shut) ink([H(ex + e * eo - 1.6, ey), H(ex + e * eo + 1.6, ey)], { w: lw * .8, seed: sd + 95 }); else if (M < 1) dot(q[0], q[1], 1.2); else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(q[0], q[1], 1.45, 1.95, til, 0, TAU); ctx.fill(); } }
  if (p.brow) for (const e of [-1, 1]) ink([H(ex + e * eo - 2, ey - 5.2 - p.brow * (e * sg > 0 ? 1.2 : .6)), H(ex + e * eo + 2, ey - 5.2 - p.brow * (e * sg > 0 ? .6 : 1.2))], { w: lw * .75, seed: sd + 97 + e });
  if (af < .45) ink([H(f * 6 - 1.2, 2), H(f * 6 + .6, 3.2), H(f * 6 + 1.6, 2)], { w: lw * .75, seed: sd + 99 });                   // nose, seen from the front
  const mx = f * 6 + gx * .8, my = 6.6 + gy * .6, m = p.mouth || 'smile', mc = W.hair === 'beard' ? PAPER : INK;
  if (m === 'smile') ink([H(mx - 3, my - .6), H(mx, my + 1.1), H(mx + 3, my - .7)], { w: lw * .8, c: mc, seed: sd + 101, r: .3 });
  else if (m === 'flat') ink([H(mx - 2.6, my), H(mx + 2.6, my + .2)], { w: lw * .8, c: mc, seed: sd + 101, r: .3 });
  else if (m === 'grin') { const P = [H(mx - 3.6, my - 1.2), H(mx, my - .5), H(mx + 3.6, my - 1.3), H(mx + 2, my + 2.4), H(mx - 1.8, my + 2.5)]; ctx.fillStyle = mc; trace(samp(P, true, 1.5), true); ctx.fill(); }
  else { ctx.fillStyle = mc; ctx.beginPath(); const q = H(mx, my + .6), o = p.open ?? 1; ctx.ellipse(q[0], q[1], 1.9, 1.1 + 1.6 * o, til, 0, TAU); ctx.fill(); }
  if (p.headAt) p.headAt([p.x + h[0] * (p.s || 1), (p.y || 0) + h[1] * (p.s || 1)]);
}
/* what gets passed */
function ball(x, y, rot = 0, { r = 8, sx = 1, seed = 300, a = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; if (sx !== 1) ctx.scale(sx, 1 / Math.sqrt(sx));
  lit(1, () => form(ring(0, 0, r, r, 12), { fill: SUN, seed, r: .5 }));
  if (M >= .5) { const c = Math.cos(rot), n = Math.sin(rot), q = (u, v) => [(u * c - v * n) * r, (u * n + v * c) * r]; ink([q(-.93, -.25), q(-.2, -.38), q(.35, .1), q(.42, .88)], { w: 1.4, seed: seed + 1, r: .25 }); ink([q(.35, .1), q(.94, -.18)], { w: 1.4, seed: seed + 2, r: .25 }); }
  ctx.restore();
}

/* ---------- the same people, close to ----------
   A head is a ball. Hair, eyes and nose are put on it by how far round and how far up they are,
   so it can turn, look up, and be seen from behind. */
const HR = 26, GREYHAIR = '#B3ACA0';
Object.assign(WHO[0], { col: SEA }); Object.assign(WHO[1], { col: CORAL }); Object.assign(WHO[2], { col: PLUM }); Object.assign(WHO[3], { col: SKY });
WHO.push(
  { hair: 'bun', top: 'plain', col: ROSE, specs: 1, hc: GREYHAIR },        // 4
  { hair: 'crop', top: 'stripe', col: SKY },                               // 5
  { hair: 'long', top: 'plain', col: LEAF },                               // 6
  { hair: 'afro', top: 'bib', col: PLUM },                                 // 7
  { hair: 'tash', top: 'coat', col: SEA, specs: 1 },                       // 8
  { hair: 'scarf', top: 'plain', col: SKY, sc: SUN },                      // 9
  { hair: 'cap', top: 'stripe', col: LEAF },                               // 10, a child
  { hair: 'crop', top: 'coat', col: CORAL },                               // 11
);
let KIT = 1;                       // 0: everybody in the same green; 1: everybody in their own colour
const kit = W => KIT >= 1 ? W.col : mix(SEA, W.col, KIT), coat = W => hue(kit(W));
const span = a => ((a + 180) % 360 + 360) % 360 - 180;

/* where the hair stops, in degrees up from the middle of the head, going round it. 0 is the nose, 180 the back */
const bend = P => a => { a = Math.abs(span(a)); let i = 0; while (i < P.length - 2 && a > P[i + 1][0]) i++; return lerp(P[i][1], P[i + 1][1], ss(P[i][0], P[i + 1][0], a)); };
const LINE = {
  curls: bend([[0, 34], [48, 30], [78, 2], [110, -34], [180, -40]]),
  tail: bend([[0, 46], [26, 38], [62, 24], [84, 0], [112, -30], [180, -42]]),
  hat: bend([[0, 20], [70, 17], [180, 4]]),
  bun: bend([[0, 44], [40, 34], [72, 14], [92, -8], [120, -36], [180, -44]]),
  crop: bend([[0, 42], [52, 38], [72, 14], [96, -6], [130, -26], [180, -30]]),
  long: bend([[0, 50], [30, 36], [60, 10], [80, -24], [100, -60], [180, -70]]),
  afro: bend([[0, 36], [50, 32], [80, 2], [105, -40], [140, -78], [180, -80]]),
  cap: bend([[0, 24], [70, 18], [180, 8]]),
};

function headAt(p, W, hx, hy, sd, lw, part = 0) {
  const t = p.t || 0, yaw = span(p.yaw || 0), pitch = (p.pitch || 0) * RAD, tl = p.tilt || 0, c = Math.cos(tl), n = Math.sin(tl), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const put = (X, Y) => [hx + X * c - Y * n, hy + X * n + Y * c];
  /* a place on the head: how far round, how far up, how far out */
  const at = (lon, lat, r = HR) => { const L = (lon + yaw) * RAD, B = lat * RAD, X = Math.cos(B) * Math.sin(L), Y0 = Math.sin(B), Z0 = Math.cos(B) * Math.cos(L), Y = Y0 * cp + Z0 * sp, Z = Z0 * cp - Y0 * sp, q = put(X * r, -Y * r * 1.03); q.push(Z); return q; };
  const hc = W.hc || INK, solidHair = P => { if (W.hc) { form(P, { seed: sd + 9, w: lw, raw: true, hide: false, line: false }); tint(P, W.hc, { dx: -1, dy: .8 }); ink(P, { w: lw, seed: sd + 9, raw: true, close: true }); } else form(P, { solid: true, seed: sd + 9, raw: true }); };
  /* the part of the head above a line that goes round it */
  const above = (line, vol, k = 0) => {
    const P = []; for (let v = -90; v <= 90; v += 9) { const q = at(v - yaw, line(v - yaw)); P.push([q[0], q[1]]); }
    const loc = q => { const X = q[0] - hx, Y = q[1] - hy; return [X * c + Y * n, -X * n + Y * c]; }, a = loc(P[P.length - 1]), b = loc(P[0]);
    let a0 = Math.atan2(a[1], a[0]), a1 = Math.atan2(b[1], b[0]); if (a0 > Math.PI / 2) a0 -= TAU; if (a1 > 0 && a1 < TAU) a1 = a1 - TAU; if (a1 > a0) a1 -= TAU;
    const V = typeof vol === 'function' ? vol : () => vol, m = 26, O = [];
    for (let i = 0; i <= m; i++) { const A = lerp(a0, a1, i / m), e = Math.min(1, Math.min(i, m - i) / 3), r = HR + V(A) * (.25 + .75 * e); O.push(put(Math.cos(A) * r, Math.sin(A) * r * 1.03)); }
    return k ? O : P.concat(O);
  };
  const strip = (from, hi, lo, q0) => { let A = [], B = [], run = 0; const close = () => { if (A.length > 1) form(samp(A.concat(B.reverse()), true, 4), { solid: true, raw: true, seed: sd + q0 + run }); A = []; B = []; run++; };
    for (let v = -90; v <= 90; v += 7.5) { const L = v - yaw, k = Math.abs(span(L)); if (k < from) { close(); continue; } const a = at(L, hi(k), HR + 1.6), b = at(L, lo(k), HR + 1.6); A.push([a[0], a[1]]); B.push([b[0], b[1]]); } close(); };
  const H = W.hair, line = LINE[H], backy = Math.abs(yaw) > 96, sy = Math.sin(yaw * RAD), cy = Math.cos(yaw * RAD), curl = (x, y, r, i) => form(ring(x, y, r * (1 + .1 * vn(i * 3, sd)), r, 9, i), { solid: true, seed: sd + 60 + i });
  const sway = Math.sin(t * 1.7 + sd) * 1.2 + (p.sway || 0);

  /* what hangs behind */
  const tail = () => { const b = at(180, 14, HR + 1), k = -sy, e = [b[0] + k * 13 + sway * 2, b[1] + 41 - Math.abs(k) * 5], q = [b[0] + k * 15 + sway, b[1] + 17], P = samp([[b[0] - 3, b[1] - 5], [b[0] + 5 + k * 3, b[1] - 3], [q[0] + 9, q[1]], [e[0] + 1.5, e[1]], [q[0] - 8, q[1] + 2]], true);
    if (backy) { ctx.fillStyle = PAPER; ctx.save(); ctx.lineWidth = 3.4; ctx.strokeStyle = PAPER; trace(P, true); ctx.stroke(); ctx.restore(); } form(P, { solid: true, raw: true, seed: sd + 12 }); ink([[b[0] - 4, b[1] - .5], [b[0] + 4, b[1] + 1]], { w: 3, c: backy ? PAPER : coat(W), seed: sd + 13 }); };
  const falls = () => { const w = lerp(31, 24, Math.abs(sy)), x0 = -sy * 9, P = samp([put(-w * .8 + x0, -14), put(-w + x0, 10), put(-w * 1.02 + x0 + sway, 38), put(-w * .3 + x0 + sway, 43), put(w * .4 + x0 + sway, 42), put(w * 1.02 + x0 + sway, 37), put(w + x0, 10), put(w * .8 + x0, -14)], true); form(P, { solid: true, raw: true, seed: sd + 14 }); if (backy) for (const u of [-.5, .05, .55]) ink([put(w * u + x0, 2), put(w * u * 1.15 + x0 + sway * .6, 34)], { w: 1.2, c: PAPER, seed: sd + 15 + u * 9 }); };
  const bun = () => { const b = at(180, 62, HR + 8); const P = ring(b[0], b[1], 10, 9.4, 12); form(P, { seed: sd + 16, w: lw }); tint(samp(P, true), W.hc || INK, { dx: -1, dy: .8 }); ink(samp(P, true), { w: lw, raw: true, close: true, seed: sd + 16 }); ink([[b[0] - 5, b[1] + 1], [b[0], b[1] - 4], [b[0] + 5, b[1]]], { w: 1.3, seed: sd + 17 }); };
  if (part === 1) { if (H === 'tail' && !backy) tail(); if (H === 'long' && !backy) falls(); return; }
  if (H === 'bun') bun();
  if (H === 'afro') { const P = samp(ring(hx, hy - 4, HR + 14, HR + 12, 14), true); form(P.map((q, i) => [q[0] + Math.cos(i * 1.1) * 1.4, q[1] + Math.sin(i * 1.3) * 1.4]), { solid: true, raw: true, seed: sd + 18 }); }
  const ear = s => { const q = at(s * 90, -2, HR - .5); if (q[2] < -.35 || Math.abs(Math.sin((s * 90 + yaw) * RAD)) < .2 && backy) return; const w = Math.max(.35, Math.abs(Math.cos((s * 90 + yaw) * RAD))) * 3 + 2.4; form(ring(q[0] + Math.sign(Math.sin((s * 90 + yaw) * RAD)) * 1.5, q[1], w, 5.6, 9), { seed: sd + 20 + s, w: lw * .9 }); };
  const bare = H === 'beard' || H === 'tash' || H === 'crop' || H === 'cap' || H === 'hat'; if (bare) { ear(-1); ear(1); }

  /* the head itself */
  form(samp(ring(hx, hy, HR, HR * 1.03, 22), true), { seed: sd + 1, w: lw, raw: true, r: .55 });
  if (H === 'scarf') {
    form(samp(ring(hx, hy - 1, HR + 4.5, HR + 5.5, 18), true), { fill: W.sc, seed: sd + 2, w: lw, raw: true });
    if (Math.abs(yaw) < 125) { const P = []; for (let i = 0; i < 22; i++) { const A = i / 22 * TAU, la = -5 + 50 * Math.sin(A), lo = 44 * Math.cos(A) / Math.cos(la * RAD * .6), q = at(lo, la, HR); if (q[2] < 0) { const X = q[0] - hx, Y = q[1] - hy, l = Math.hypot(X, Y) || 1; if (sy * X < 0) { P.push([hx + sy * HR, q[1]]); continue; } P.push([hx + X / l * (HR + 2), hy + Y / l * (HR + 2)]); } else P.push([q[0], q[1]]); } form(samp(P, true), { seed: sd + 3, w: lw * .9, raw: true }); }
    else for (const u of [-.5, 0, .5]) ink([put(u * 14, -22), put(u * 30, 2), put(u * 34, 22)], { w: 1.4, seed: sd + 4 + u * 2 });
  }
  /* the nose: a small bump that comes round with the face */
  if (!backy || Math.abs(yaw) < 108) { const q = at(0, -5, HR + lerp(.5, 2.6, Math.abs(sy))); if (q[2] > -.25) { const dx = sy * 1.3, dy = .9, a = Math.atan2(dy, dx || .001), P = []; for (let i = 0; i <= 10; i++) { const A = a + lerp(-1.75, 1.75, i / 10); P.push([q[0] + Math.cos(A) * 4.6, q[1] + Math.sin(A) * 4.2]); } ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(q[0] - Math.sign(sy) * Math.abs(sy) * .6, q[1], 4.5, 0, TAU); ctx.fill(); ink(P, { w: lw * .85, seed: sd + 5, r: .3, taper: .7 }); } }

  /* hair */
  if (H === 'curls') { solidHair(above(line, 3)); const O = above(line, 2.5, 1); for (let i = 0; i < O.length; i += 2) curl(O[i][0], O[i][1], 7.6, i); for (let v = -78; v <= 78; v += 19) { const lo = v - yaw, q = at(lo, line(lo) + 4); if (q[2] > .05) curl(q[0], q[1], 6.6, 40 + Math.round(lo)); }
    for (let i = 0; i < 7; i++) { const v = -66 + i * 22, q = at(v - yaw, 52 + 14 * vn(i * 5, sd), HR + 3), a = hash(i * 31) * 6; if (q[2] > -.1 || backy) ink([[q[0] + Math.cos(a) * 3.4, q[1] + Math.sin(a) * 3.4], [q[0] + Math.cos(a + 1.5) * 3.4, q[1] + Math.sin(a + 1.5) * 3.4], [q[0] + Math.cos(a + 3.1) * 3.2, q[1] + Math.sin(a + 3.1) * 3.2]], { w: 1.3, c: PAPER, seed: sd + 80 + i, r: .4 }); }
    if (backy) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 5 + i * 1.9, x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r; ink([[x - 3, y], [x, y - 3], [x + 3, y - .5]], { w: 1.3, c: PAPER, seed: sd + 90 + i, r: .4 }); } }
  if (H === 'tail' || H === 'bun') { solidHair(samp(above(line, 2.4), true, 4)); for (const lo of [-34, 8, 40]) { const P = []; for (let k = 0; k <= 5; k++) { const q = at(lerp(lo, lo > 0 ? 165 : -165, k / 5 * .8), lerp(line(lo) + 8, 34, k / 5), HR + 2); if (q[2] > .12) P.push([q[0], q[1]]); } if (P.length > 2) ink(P, { w: 1.3, c: W.hc ? INK : PAPER, seed: sd + 70 + lo }); } }
  if (H === 'long') { solidHair(samp(above(line, 3), true, 4)); for (const s of [-1, 1]) { const q = at(s * 70, 18, HR + 1), e = at(s * 78, -40, HR + 4); if (q[2] > .1) form(samp([[q[0], q[1]], [e[0] + s * 1, lerp(q[1], e[1], .5)], [e[0] + s * 2 + sway * .4, e[1] + 12], [e[0] - s * 5 * Math.abs(cy), e[1] + 6], [q[0] - s * 5 * Math.abs(cy), q[1] + 6]], true), { solid: true, raw: true, seed: sd + 24 + s }); } const a = at(0, 52, HR + 3), b = at(0, 86, HR + 3); if (!backy) ink([[a[0], a[1]], [b[0], b[1]]], { w: 1.2, c: PAPER, seed: sd + 26 }); }
  if (H === 'afro') { solidHair(above(line, 8)); for (let i = 0; i < 8; i++) { const a = -Math.PI + i * .45, r = HR + 6; ink([[hx + Math.cos(a) * r - 2, hy - 4 + Math.sin(a) * r], [hx + Math.cos(a) * r, hy - 6 + Math.sin(a) * r], [hx + Math.cos(a) * r + 2, hy - 4 + Math.sin(a) * r]], { w: 1.2, c: PAPER, seed: sd + 84 + i, r: .4 }); } }
  if (H === 'crop') { const up = A => 2.2 + (backy ? 1.6 : 5.5) * Math.exp(-Math.pow((A + Math.PI / 2 - sy * .5) / .75, 2)); solidHair(samp(above(line, up), true, 4)); for (const lo of [-20, 6, 30]) { const a = at(lo, 50, HR + 3), b = at(lo + 6, 72, HR + 6); if (a[2] > 0) ink([[a[0], a[1]], [b[0], b[1]]], { w: 1.3, c: PAPER, seed: sd + 74 + lo }); } }
  if (H === 'hat') {
    strip(72, () => 14, k => lerp(-6, -34, ss(72, 125, k)), 28);
    const pom = put(-sy * 2, -HR - 15 - (pitch > 0 ? 0 : 0)); form(ring(pom[0], pom[1], 9.4, 9, 11), { seed: sd + 30, w: lw, r: 1.3 }); for (let i = 0; i < 5; i++) ink([[pom[0] + Math.cos(i * 1.3) * 3, pom[1] + Math.sin(i * 1.3) * 3], [pom[0] + Math.cos(i * 1.3) * 6, pom[1] + Math.sin(i * 1.3) * 6]], { w: 1.2, seed: sd + 31 + i });
    form(samp(above(a => line(a) + 9, 6.5), true, 4), { fill: kit(W), seed: sd + 36, w: lw, raw: true });
    const lo = [], hi = []; for (let v = -90; v <= 90; v += 10) { const a = at(v - yaw, line(v - yaw) - 2, HR + 3), b = at(v - yaw, line(v - yaw) + 13, HR + 5.5); lo.push([a[0], a[1]]); hi.push([b[0], b[1]]); } form(samp(lo.concat(hi.reverse()), true, 4), { seed: sd + 37, w: lw, raw: true }); for (let i = 2; i < lo.length - 1; i += 2) ink([lo[i], hi[lo.length - 1 - i]], { w: 1.4, seed: sd + 38 + i });
  }
  if (H === 'cap') {
    strip(70, () => 14, k => lerp(-4, -32, ss(70, 125, k)), 28);
    form(samp(above(line, 5), true, 4), { fill: kit(W), seed: sd + 36, w: lw, raw: true }); const q = at(0, 24, HR + 9); if (q[2] > -.4) form(samp([at(-52, 22, HR + 2), at(-30, 17, HR + 14), at(0, 15, HR + 17), at(30, 17, HR + 14), at(52, 22, HR + 2), at(0, 31, HR + 3)].map(z => [z[0], z[1]]), true), { fill: kit(W), seed: sd + 37, w: lw, raw: true });
  }
  if (H === 'beard' || H === 'tash') strip(76, k => lerp(20, 2, ss(95, 180, k)), k => lerp(-8, -44, ss(76, 130, k)), 40);
  if (H === 'beard') {
    const bl = bend([[0, -15], [16, -12], [34, -20], [58, -12], [84, 8], [90, 8]]), P = []; let first = null, lst = null;
    for (let v = -90; v <= 90; v += 7.5) { const L = span(v - yaw); if (Math.abs(L) > 88) continue; const q = at(L, bl(L), HR + .8); P.push([q[0], q[1]]); if (first === null) first = v; lst = v; }
    if (P.length > 2) {
      const ang = q => { const X = q[0] - hx, Y = q[1] - hy; return Math.atan2(-X * n + Y * c, X * c + Y * n); }, jaw = v => { const o = []; for (let k = 1; k <= 5; k++) { const q = at(v - yaw, lerp(bl(v - yaw), -72, k / 5), HR + .8); o.push([q[0], q[1]]); } return o; };
      let A = P; if (lst < 89) A = A.concat(jaw(lst)); const B = first > -89 ? jaw(first).reverse() : []; let a0 = ang(A[A.length - 1]), a1 = ang(B.length ? B[0] : P[0]); if (a0 < -2) a0 += TAU; if (a1 < a0 - .01) a1 += TAU;
      const arcs = []; for (let i = 0; i <= 18; i++) { const Q = lerp(a0, a1, i / 18), e = Math.min(1, Math.min(i, 18 - i) / 4), r = HR + e * (1.5 + 5.5 * Math.max(0, Math.sin(Q))); arcs.push(put(Math.cos(Q) * r, Math.sin(Q) * r * 1.03)); }
      form(samp(A.concat(arcs, B), true, 4), { solid: true, raw: true, seed: sd + 44 }); }
  }

  if (backy) { if (H === 'tail') tail(); if (H === 'long') falls(); return; }

  /* eyes, brows, mouth */
  const gx = p.gaze ? p.gaze[0] : 0, gy = p.gaze ? p.gaze[1] : 0, blink = p.shut || Math.sin(t * 1.1 + sd) > .988;
  for (const e of [-1, 1]) {
    const q = at(e * 20 + gx * 7, 5 + gy * 7), k = Math.max(0, q[2]); if (q[2] < .12) continue; const w = 2.9 * Math.pow(k, .5), a = tl;
    if (blink || p.happy) ink(p.happy ? [[q[0] - w * 1.5, q[1] + 1.4], [q[0], q[1] - 1.6], [q[0] + w * 1.5, q[1] + 1.4]] : [[q[0] - w * 1.4, q[1] + .6], [q[0] + w * 1.4, q[1] + .6]], { w: lw * .85, seed: sd + 50 + e, r: .25 });
    else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(q[0], q[1], w, 3.9, a, 0, TAU); ctx.fill(); }
    if (W.specs) { const o = at(e * 21, 4, HR + 1.5); ink(ring(o[0], o[1], 8.6 * Math.pow(k, .6), 8.8, 12), { w: 1.7, seed: sd + 53 + e, close: true, r: .3 }); }
    if (p.brow != null) { const a0 = at(e * 30, 21 - p.brow * 5 * -1 * .0, HR + .5), b0 = at(e * 11, 21, HR + .5), lift = 2.5 + Math.abs(p.brow) * 1.5; ink([[a0[0], a0[1] - lift + (p.brow > 0 ? -1 : 1.5) * Math.abs(p.brow) * 1.6], [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2 - lift - .9], [b0[0], b0[1] - lift + (p.brow > 0 ? 2 : -2) * Math.abs(p.brow)]], { w: lw * .9, seed: sd + 56 + e, r: .3 }); }
  }
  if (W.specs && Math.abs(yaw) < 62) { const a = at(-9, 5, HR + 2), b = at(9, 5, HR + 2); ink([[a[0], a[1]], [(a[0] + b[0]) / 2, a[1] - 1.6], [b[0], b[1]]], { w: 1.6, seed: sd + 59, r: .2 }); }
  if (H === 'tash') { const a = at(-24, -19, HR + 1), m = at(0, -13, HR + 3), b = at(24, -19, HR + 1), d = at(0, -20, HR + 2); if (m[2] > .05) form(samp([[a[0], a[1] + 1], [lerp(a[0], m[0], .6), lerp(a[1], m[1], .8) - 1.5], [m[0], m[1] + .8], [lerp(b[0], m[0], .6), lerp(b[1], m[1], .8) - 1.5], [b[0], b[1] + 1], [lerp(b[0], d[0], .55), d[1] + 1.6], [d[0], d[1] - .6], [lerp(a[0], d[0], .55), d[1] + 1.6]], true, 2), { solid: true, raw: true, seed: sd + 62 }); }
  const m = at(0, H === 'tash' ? -29 : -27, HR), mk = Math.pow(Math.max(0, m[2] + .12), .6); if (m[2] > -.12) {
    const mc = H === 'beard' ? PAPER : INK, L = 9.5 * mk, mm = p.mouth || 'smile', O = p.open ?? 1, mx = m[0] - sy * (2.2 + 4.6 * (1 - Math.abs(cy))), Q = (u, v) => [mx + u * L * c - v * n, m[1] + u * L * n + v * c];
    if (mm === 'smile') ink([Q(-1, -2.4), Q(-.45, .6), Q(.45, .6), Q(1, -2.6)], { w: lw * .9, c: mc, seed: sd + 64, r: .35 });
    else if (mm === 'flat') ink([Q(-.8, 0), Q(0, .4), Q(.8, -.1)], { w: lw * .9, c: mc, seed: sd + 64, r: .35 });
    else if (mm === 'wavy') ink([Q(-1, .8), Q(-.5, -1.2), Q(0, .9), Q(.5, -1.1), Q(1, .8)], { w: lw * .9, c: mc, seed: sd + 64, r: .3 });
    else if (mm === 'frown') ink([Q(-.9, 2.6), Q(-.4, -.4), Q(.4, -.4), Q(.9, 2.8)], { w: lw * .9, c: mc, seed: sd + 64, r: .35 });
    else if (mm === 'grin') { const P = samp([Q(-1.15, -2.6), Q(0, -1), Q(1.15, -2.8), Q(.72, 5.6), Q(0, 7.4), Q(-.72, 5.6)], true, 1.5); ctx.fillStyle = mc; trace(P, true); ctx.fill(); if (mc === INK) { ctx.save(); trace(P, true); ctx.clip(); ctx.fillStyle = hue(CORAL); ctx.beginPath(); ctx.ellipse(mx, m[1] + 7.4, L * .6, 3.6, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    else { ctx.fillStyle = mc; ctx.beginPath(); ctx.ellipse(mx, m[1] + .6, 4.6 * mk, 1.3 + 4.2 * O, tl, 0, TAU); ctx.fill(); if (O > .45 && mc === INK) { ctx.save(); ctx.clip(); ctx.fillStyle = hue(CORAL); ctx.beginPath(); ctx.ellipse(mx, m[1] + 4.6 * O + 1.5, 3.4 * mk, 2.4, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
  }
  if (p.cheeks) for (const e of [-1, 1]) { const q = at(e * 40, -14); if (q[2] > .2) { ctx.save(); ctx.globalAlpha *= .75 * p.cheeks; ctx.fillStyle = hue(ROSE); ctx.beginPath(); ctx.ellipse(q[0], q[1], 4.6 * q[2], 3.4, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
  if (p.sweat) { const q = at(-52, 30, HR + 6); ink([[q[0], q[1] - 5], [q[0] - 2.6, q[1] + .5], [q[0], q[1] + 3], [q[0] + 2.6, q[1] + .5]], { w: 1.5, close: true, seed: sd + 68, r: .2 }); }
}

/* head, shoulders and hands. x, y is the middle of the shoulders. */
function bust(p) {
  const { x, y = 0, s = 1, who = 0, t = 0 } = p, W = WHO[who], sd = 1000 + who * 97 + (p.seed || 0) * 7, lw = (p.w || 2.5) / s ** .5, turn = span(p.turn ?? (p.yaw || 0) * .3);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (p.fx || 1), s); if (p.a != null) ctx.globalAlpha *= p.a;
  const br = Math.sin(t * 1.9 + who * 1.9) * .6, ts = Math.sin(turn * RAD), tc = Math.cos(turn * RAD), behind = tc < -.1, lean = p.lean || 0, C = coat(W), raw = kit(W), top = W.top, w = 21 * lerp(1, .74, Math.abs(ts)), B = (u, v) => [u + lean * (84 - v) * .25, v + br * (1 - v / 84)];
  const own = top === 'plain' || top === 'coat', sleeve = own ? raw : null, bands = top === 'stripe' ? Q => { for (let u = .12; u < .95; u += .2) { const a = Q(u), b = Q(u + .1); ctx.fillStyle = C; trace([a[0], a[1], b[1], b[0]], true); ctx.fill(); } } : null;
  const hands = p.hands || [[-13, 62], [13, 60]], armed = i => { const g = i ? 1 : -1, a = B(g * w * .84, 14), h = hands[i]; if (!h) return; const k = joint(a, h, 29, 28, (p.bend ? p.bend[i] : -g)), e = k.e, m = [lerp(k.b[0], e[0], .84), lerp(k.b[1], e[1], .84)];
    if (p.hold && p.hold[i]) p.hold[i](e[0], e[1]);
    form(samp(ring(e[0], e[1], 6.8, 6.4, 9), true), { seed: sd + 110 + i, w: lw * .92, r: .5, raw: true }); if (!p.nothumb) ink([[e[0] - g * 2.5, e[1] - 5.6], [e[0] - g * 5.4, e[1] - 7.6], [e[0] - g * 6.6, e[1] - 3]], { w: lw * .8, seed: sd + 112 + i, r: .3 });
    limb(a, k.b, m, 16, 12.5, { fill: sleeve, seed: sd + 114 + i, w: lw, inside: bands }); };
  headAt(p, W, lean * 84 * .25 + ts * 2.5 + (p.hx || 0), -29 + (p.nod || 0) + br * 2, sd, lw, 1);
  const arms = p.armsBack ? () => { armed(0); armed(1); } : null; if (arms) arms();
  if (p.legs) { const st = p.step || 0; for (const g of [-1, 1]) { const f = [g * 9 + (p.sx || 0) * g, 142 - Math.max(0, g * st) * 1], a = [g * 9, 82]; limb(a, [g * 10 + g * 2, 112], f, 14, 11, { fill: top === 'bib' ? raw : null, seed: sd + 130 + g, w: lw }); form(samp([[f[0] - 6, f[1] - 4], [f[0] + 6 + ts * 4, f[1] - 4], [f[0] + 9 + ts * 6, f[1] + 3], [f[0] - 8 + ts * 2, f[1] + 3]], true), { solid: true, raw: true, seed: sd + 133 + g }); } }
  const P = samp([B(-5, -3), B(-w * .62, 1), B(-w - .5, 11), B(-w - 1.5, 42), B(-w - 3, 86), B(w + 3, 86), B(w + 1.5, 42), B(w + .5, 11), B(w * .62, 1), B(5, -3)], true);
  const bib = () => { const q = (lo, v) => B(Math.sin((lo + turn) * RAD) * w * 1.02, v), vis = lo => Math.cos((lo + turn) * RAD); const lo0 = Math.max(-58, -88 - turn), lo1 = Math.min(58, 88 - turn); ctx.fillStyle = C; if (behind) { trace([B(-w - 6, 46), B(w + 6, 46), B(w + 6, 90), B(-w - 6, 90)], true); ctx.fill(); for (const g of [-1, 1]) { trace([q(180 + g * 52, 0), q(180 + g * 34, 0), q(180 - g * 20, 48), q(180 - g * 38, 48)], true); ctx.fill(); } } else { trace([B(-w - 6, 50), q(lo0, 50), q(lo0 * .72, 24), q(lo1 * .72, 24), q(lo1, 50), B(w + 6, 50), B(w + 6, 90), B(-w - 6, 90)], true); ctx.fill(); for (const g of [-1, 1]) if (vis(g * 38) > 0) { trace([q(g * 50, 0), q(g * 36, 0), q(g * 30, 26), q(g * 44, 26)], true); ctx.fill(); } } };
  form(P, { fill: own ? raw : null, seed: sd + 100, w: lw, raw: true, inside: top === 'stripe' ? () => { ctx.save(); ctx.translate(-1.2, 1); ctx.fillStyle = C; for (let v = 9; v < 90; v += 13.5) { const A = []; for (let u = -1; u <= 1; u += .25) A.push(B(u * (w + 7), v + Math.cos(u * 1.4) * 3)); for (let u = 1; u >= -1; u -= .25) A.push(B(u * (w + 7), v + 7 + Math.cos(u * 1.4) * 3)); trace(A, true); ctx.fill(); } ctx.restore(); } : top === 'bib' ? () => { ctx.save(); ctx.translate(-1.2, 1); bib(); ctx.restore(); } : null });
  if (top === 'bib' && !behind) { const q = (lo, v) => B(Math.sin((lo + turn) * RAD) * w * 1.02, v); for (const g of [-1, 1]) if (Math.cos((g * 40 + turn) * RAD) > .1) { const b = q(g * 37, 27); dot(b[0], b[1], 1.9); } if (Math.abs(turn) < 50) ink([q(-16, 38), q(-15, 47), q(15, 47), q(16, 38)], { w: lw * .6, seed: sd + 103 }); }
  if (top === 'coat' && !behind) { const q = (lo, v) => B(Math.sin((lo + turn) * RAD) * w, v); ink([q(6, 2), q(7, 40), q(6, 84)], { w: lw * .8, seed: sd + 104 }); for (const v of [17, 33, 49]) { const b = q(-6, v); dot(b[0], b[1], 1.8); } ink([q(-46, 0), q(-20, 12), q(5, 3)], { w: lw * .8, seed: sd + 105 }); ink([q(8, 3), q(26, 12), q(46, 0)], { w: lw * .8, seed: sd + 106 }); }
  if (top === 'plain' && W.hair !== 'scarf') ink([B(-9, -1), B(0 + ts * 4, 3.4), B(9, -1)], { w: lw * .85, seed: sd + 107 });
  if (W.hair === 'scarf') form(samp([B(-15, -6), B(-19, 6), B(-9, 15), B(3, 17), B(16, 9), B(17, -4)], true), { fill: W.sc, seed: sd + 108, w: lw, raw: true });
  const hp = B(0, 0), HY = -29 + (p.nod || 0);
  if (!p.armsBack && p.armsUnder) { armed(0); armed(1); }
  headAt(p, W, hp[0] + ts * 2.5 + (p.hx || 0), HY + br, sd, lw);
  if (!p.armsBack && !p.armsUnder) { armed(0); armed(1); }
  if (p.over) p.over();
  ctx.restore();
}

/* ---------- what gets said, and what gets thought ---------- */
const LAID = {}; let FONTED = 0;     // FONTED goes up when the lettering has loaded, so that lines are measured again
const hand = (sz, wt = 700) => `${wt} ${sz}px Hand, "Chalkboard SE", "Comic Sans MS", cursive`;
/* words into centred lines: [{x, y, w}], and how big the block is */
function lay(words, sz, max) {
  const key = FONTED + '|' + sz + '|' + max + '|' + words.join(' '); if (LAID[key]) return LAID[key];
  ctx.save(); ctx.font = hand(sz); const W = words.map(w => ctx.measureText(w).width), sp = ctx.measureText(' ').width * 1.05; ctx.restore();
  const L = [[]]; let x = 0; words.forEach((w, i) => { if (x > 0 && x + W[i] > max) { L.push([]); x = 0; } L[L.length - 1].push([i, x]); x += W[i] + sp; });
  const lh = sz * 1.2, o = []; let bw = 0; L.forEach((l, r) => { const e = l[l.length - 1], w = e[1] + W[e[0]]; bw = Math.max(bw, w); l.forEach(([i, q]) => o[i] = { x: q - w / 2, y: (r - (L.length - 1) / 2) * lh, w: W[i], r }); });
  return LAID[key] = { at: o, w: bw, h: L.length * lh };
}
/* a line of talk as words with times. spoken: evenly over its length. */
function spoken(text, t0, t1) { const W = text.split(' '), n = W.map(w => w.length + 1.6 + (/[,.…?]$/.test(w) ? 1.6 : 0)), all = n.reduce((a, b) => a + b, 0); let s = 0; return W.map((w, i) => { const at = lerp(t0, t1, s / all); s += n[i]; return { w, at }; }); }
/* the same line being built in somebody's head. (word) is a guess that turns out wrong; ~word is a guess that turns out right */
function heard(text, said, { lag = .26, lead = .6 } = {}) { let i = 0; return text.split(' ').map(w => { const s = said[Math.min(i, said.length - 1)].at; if (w[0] === '(') return { w: w.slice(1, -1), g: s - lead, x: s + .18 }; i++; if (w[0] === '~') return { w: w.slice(1), g: s - lead, at: s + .1 }; return { w, at: s + lag }; }); }
function letters(T, x, y, t, { sz = 16, max = 140, c = INK } = {}) {
  const L = lay(T.map(q => q.w), sz, max); ctx.save(); ctx.font = hand(sz); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  T.forEach((q, i) => {
    const from = q.g ?? q.at; if (t < from) return; const k = back((t - from) / .18), p = L.at[i], firm = q.at != null && t >= q.at, jx = vn(i * 7 + BOIL * 3, 4) * .35, jy = vn(i * 5 + BOIL * 3, 9) * .35;
    ctx.save(); ctx.translate(x + p.x + p.w / 2 + jx, y + p.y + jy + 1); ctx.rotate(vn(i * 3, 6) * .022); ctx.scale(k, k); ctx.fillStyle = firm ? c : '#A39C8F'; ctx.fillText(q.w, -p.w / 2, 0);
    if (q.x != null && t > q.x) ink(part(samp([[-p.w / 2 - 3, 2], [0, -1], [p.w / 2 + 4, -2.5]]), (t - q.x) / .16), { w: 2.2, raw: true, seed: 50 + i, taper: .2 });
    ctx.restore();
  });
  ctx.restore();
}
/* the first k of a line */
const part = (S, k) => S.slice(0, Math.max(2, Math.ceil(S.length * clamp(k))));
const box = (w, h, n = 30, q = .58) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), q) * w / 2, Math.sign(s) * Math.pow(Math.abs(s), q) * h / 2]; });
/* somebody saying it */
function balloon(x, y, w, h, tail, { k = 1, fill = SUN, seed = 1100, lw = 2.2, a = 1, soft = 0 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(tail[0], tail[1]); ctx.scale(k, k); ctx.translate(x - tail[0], y - tail[1]); ctx.globalAlpha *= a;
  const S = samp(box(w, h), true, 4), tx = tail[0] - x, ty = tail[1] - y, bx = clamp(tx, -w * .3, w * .3), up = ty < 0 ? -1 : 1, O = []; let done = false;
  for (const p of S) { if (up * p[1] > 0 && Math.abs(p[0] - bx) < 8.5 && Math.abs(p[1]) > h * .3) { if (!done) { O.push([bx + 8.5 * up, up * h / 2], [lerp(bx, tx, .5) + 2.5 * up, lerp(up * h / 2, ty, .55)], [tx, ty], [lerp(bx, tx, .45) - 3.5 * up, lerp(up * h / 2, ty, .45)], [bx - 8.5 * up, up * h / 2]); done = true; } } else O.push(p); }
  form(O, { raw: true, seed, w: lw, fill }); ctx.restore();
}
/* somebody thinking it */
function cloud(x, y, w, h, head, { k = 1, fill = null, seed = 1150, lw = 2, a = 1 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  const dx = x - head[0], dy = y + h / 2 - head[1]; [[.2, 2.6], [.55, 4.2]].forEach(([u, r], i) => { const e = back(clamp(k * 2.4 - i * .5)); if (e > 0) form(ring(head[0] + dx * u * .55, head[1] + dy * u, r * e, r * e, 8), { seed: seed + 1 + i, w: lw * .85 }); });
  const q = back(clamp(k * 1.7 - .7)); if (q > 0) { ctx.translate(x, y); ctx.scale(q, q); const n = Math.max(9, Math.round((w + h) / 24)), P = box(w, h, n, .66), S = []; for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, l = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / l, ny = -(B[0] - A[0]) / l, o = l * .46; for (let j = 0; j < 7; j++) { const u = j / 7, v = 1 - u; S.push([v * v * A[0] + 2 * u * v * (mx + nx * o) + u * u * B[0], v * v * A[1] + 2 * u * v * (my + ny * o) + u * u * B[1]]); } } form(S, { raw: true, seed, w: lw, fill }); }
  ctx.restore();
}
/* ---------- the red pen ---------- */
const TICK = samp([[-.52, -.02], [-.36, .16], [-.16, .44], [.1, -.06], [.36, -.42], [.72, -.78]]), CROSS = [samp([[-.44, -.46], [0, .02], [.46, .44]]), samp([[.44, -.5], [.02, .0], [-.46, .48]])];
const big = (S, x, y, s, rot = 0) => { const c = Math.cos(rot), n = Math.sin(rot); return S.map(p => [x + (p[0] * c - p[1] * n) * s, y + (p[0] * n + p[1] * c) * s]); };
const dense = (P, n = 16) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)); o.push([lerp(P[j][0], P[j + 1][0], u - j), lerp(P[j][1], P[j + 1][1], u - j)]); } return o; };
const TK = dense([[-.52, -.02], [-.38, .12], [-.27, .27], [-.17, .44], [-.06, .24], [.06, .02], [.2, -.2], [.36, -.42], [.53, -.61], [.72, -.78]], 22), XA = dense([[-.44, -.46], [-.2, -.2], [.02, .03], [.24, .24], [.46, .44]], 12), XB2 = dense([[.44, -.5], [.22, -.22], [.0, .02], [-.22, .26], [-.46, .48]], 12), QM = dense([[-.34, -.42], [-.3, -.68], [-.1, -.86], [.16, -.86], [.37, -.66], [.34, -.38], [.14, -.16], [.03, .04], [.01, .24]], 26);
function tickOff(x, y, s, k, { c = RED, w = 4.2, seed = 1200 } = {}) { if (k <= 0) return; ink(big(part(TK, io(k)), x, y, s), { raw: true, w, c, seed, taper: .5, r: .5 }); }
function crossOut(x, y, s, k, { c = RED, w = 4.2, seed = 1210 } = {}) { if (k <= 0) return; ink(big(part(XA, k * 2), x, y, s), { raw: true, w, c, seed, r: .5 }); if (k > .5) ink(big(part(XB2, k * 2 - 1), x, y, s), { raw: true, w, c, seed: seed + 1, r: .5 }); }
function ask(x, y, s, k, { c = RED, w = 4, seed = 1220 } = {}) { if (k <= 0) return; ink(big(part(QM, k * 1.25), x, y, s), { raw: true, w, c, seed, r: .5 }); if (k > .82) dot(x + .02 * s, y + .52 * s, w * .62 * back((k - .82) / .18), c); }
/* a dotted line from one thing to another, drawn as somebody looks across */
const bow = (a, b, h) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, cx = mx - dy / l * h, cy = my + dx / l * h, o = [], n = Math.max(6, Math.round(l / 3)); for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]); } return o; };
function look(a, b, k, { h = 0, c = RED, w = 1.9, dash = 4.2, seed = 1230, a: al = 1 } = {}) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= al; ink(part(bow(a, b, h), io(k)), { raw: true, dash, w, c, seed, r: .5 }); ctx.restore(); }

/* ---------- the book ----------
   It stands at the front, where you can just see the top of it. L and R are the lines on its two pages: [words, marked] */
function book(x, y, s, { L = [], R = [], title = '', title2 = '', t = 0, seed = 1300, low = 74, draw = null, sz = 12.5 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = 98;
  const page = g => samp([[0, 5], [g * 20, -5], [g * 54, -6.5], [g * w, 0], [g * (w + 2), low * .5], [g * (w + 4), low], [g * 40, low], [0, low]].map(p => p), true, 4);
  form([[-w - 7, 5], [-w - 5, -1], [0, 8], [w + 5, -1], [w + 7, 5], [w + 11, low + 2], [-w - 11, low + 2]], { raw: true, solid: true, seed: seed });
  for (const g of [-1, 1]) { const P = [[0, 5]]; for (let i = 1; i <= 12; i++) { const u = i / 12; P.push([g * w * u, 5 - 13 * Math.sin(Math.PI * Math.pow(u, .62)) * (1 - u * .35) - 5 * u]); } const O = P.concat([[g * (w + 4), low], [0, low]]); form(O, { raw: true, seed: seed + 3 + g, w: 2 }); for (const d of [3, 5.6]) ink([[g * (w + d * .4), 1 + d], [g * (w + 3 + d * .4), low - 2]], { w: 1, seed: seed + 6 + d + g }); }
  ink([[0, 5], [.6, low * .5], [0, low]], { w: 1.8, seed: seed + 8 });
  ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  if (title) { ctx.font = hand(sz * 1.14); ctx.save(); ctx.translate(-w + 10, 11); ctx.rotate(.02); ctx.fillText(title, 0, 0); ctx.restore(); ink([[-w + 9, 20], [-w + 9 + ctx.measureText(title).width * 1.03, 20.6]], { w: 1.3, seed: seed + 9 }); }
  if (title2) { ctx.font = hand(sz * 1.14); ctx.save(); ctx.translate(14, 9); ctx.rotate(-.02); ctx.fillText(title2, 0, 0); ctx.restore(); ink([[13, 19], [15 + ctx.measureText(title2).width * 1.03, 18]], { w: 1.3, seed: seed + 10 }); }
  ctx.font = hand(sz, 500); [[L, -w + 11, title ? 31 : 13], [R, 13, title2 ? 31 : 13]].forEach(([Q, x0, y0], j) => Q.forEach(([txt, mk, kind], i) => { const yy = y0 + i * 17.5; if (txt === '~') { ink([[x0, yy], [x0 + 20, yy - 1.5], [x0 + 44, yy + 1], [x0 + 62, yy - .6]], { w: 1.3, seed: seed + 20 + i + j * 9 }); return; } ctx.fillStyle = INK; ctx.fillText(txt, x0, yy); if (mk > 0) { const ww = ctx.measureText(txt).width; if (kind !== 'x') ink(part(samp([[x0 - 2, yy + 7.5], [x0 + ww * .5, yy + 8.4], [x0 + ww + 3, yy + 7]]), mk), { raw: true, w: 2.1, c: RED, seed: seed + 40 + i + j * 7 }); else ink(part(samp(ring(x0 + ww / 2, yy, ww / 2 + 7, 9.5, 14, -2), true).slice(0, -3), mk), { raw: true, w: 1.9, c: RED, seed: seed + 50 + i + j * 7 }); } }));
  if (draw) draw(); ctx.restore();
}
/* the near edge of the table, or the wall they lean on */
function edge(y, { half = HALF, seed = 1400, fill = true } = {}) { const a = Math.floor((-half - 20) / 8) * 8, L = [], R = []; for (let x = a; x <= half + 20; x += 8) { const q = y + vn(x / 52, seed) * 1.3 + vn(x / 14, seed + BOIL) * .4, h = 1.3 + .4 * vn(x / 33, seed + 9); L.push([x, q - h]); R.push([x, q + h]); } if (fill) { ctx.fillStyle = PAPER; ctx.fillRect(a, y, half * 2 + 60, 900); } ctx.fillStyle = INK; trace(L.concat(R.reverse()), true); ctx.fill(); }

/* ---------- the birds ----------
   Nobody leads them. Each one's place is worked out from the time alone: somewhere along a path that keeps turning,
   a little before or behind the others, and round and round inside the ribbon that makes. */
const NB = 190, BIRD = Array.from({ length: NB }, (_, i) => { const h = k => hash(i * 7919 + k * 104729 + 11); let u, v, w; for (let k = 0; ; k++) { u = h(k * 3 + 1) * 2 - 1; v = h(k * 3 + 2) * 2 - 1; w = h(k * 3 + 3) * 2 - 1; if (u * u + v * v + w * w < 1 || k > 20) break; } return { u, v, w, l: h(90) * TAU, r: .16 + .3 * h(91), f: 9 + 5 * h(92), p: h(93) * TAU, q: h(94), z: .8 + .45 * h(95), g: Math.floor(h(96) * 5), a: h(97) * TAU, n: h(98), m: h(99) }; });
const PAL = [SUN, CORAL, ROSE, PLUM, SKY, SEA];
const way = s => [Math.sin(s * .47 + 1.1) * .72 + Math.sin(s * 1.03 + 2.3) * .34, Math.sin(s * .71 + .4) * .62 + Math.sin(s * 1.37 + 1.9) * .32, Math.sin(s * .59 + 2)];
/* the question they make between them */
const QPTS = (() => { const S = [], L = []; for (let i = 0; i < QM.length - 1; i++) for (let j = 0; j < 6; j++) S.push([lerp(QM[i][0], QM[i + 1][0], j / 6), lerp(QM[i][1], QM[i + 1][1], j / 6)]); return S; })();
function birdAt(i, T, o) {
  const b = BIRD[i], ph = b.l + T * b.r, sn = Math.sin(ph), lg = 1.75 * (.2 * sn + .8 * Math.asin(sn * .995) / 1.5708), s = T - lg, c = way(s), th = (.4 + .13 * Math.sin(T * .53 + lg * .8)) * Math.sqrt(1.06 - .86 * Math.pow(lg / 1.75, 2)), A = T * .8 + lg * 1.7, ca = Math.cos(A), sa = Math.sin(A);
  let x = c[0] + (b.u * ca - b.w * sa) * th * 1.15 + .05 * Math.sin(T * 2.3 + b.p), y = c[1] * .8 + b.v * th * .62 + .07 * Math.sin(lg * 5 - T * 3.1) + .03 * Math.sin(T * 3.1 + b.p), z = c[2] * .6 + (b.u * sa + b.w * ca) * th;
  x *= o.w; y *= o.h;
  if (o.apart > 0) { const a = [-3.05, -2.75, -.35, -.08, -1.57][b.g] + (b.q - .5) * .7, d = o.apart * (150 + 120 * b.n); x += Math.cos(a) * d * 1.3; y += Math.sin(a) * d * .5; }
  if (o.ask > 0) { const k = io(clamp(o.ask * 1.7 - b.q * .7)), dotty = i % 9 === 0, n = QPTS.length - 1, P = dotty ? [.02, .52] : QPTS[Math.round(b.m * n)], S = o.as || 92, qx = P[0] * S + (dotty ? b.u * 8 : b.u * 7) + Math.sin(T * 2.1 + b.p) * 1.6, qy = (P[1] + .17) * S + (dotty ? b.v * 8 : b.v * 7) + Math.cos(T * 1.9 + b.p) * 1.6; x = lerp(x, qx + (o.ax || 0), k); y = lerp(y, qy + (o.ay || 0), k); z = lerp(z, 0, k); }
  return [x + (o.x || 0), y + (o.y || 0), z];
}
/* one bird, head to (1, 0): wings f open */
function wing(x, y, s, a, f, c) { const C = Math.cos(a) * s, N = Math.sin(a) * s, X = (u, v) => [x + u * C - v * N, y + u * N + v * C]; ctx.fillStyle = c; ctx.beginPath(); const m = (u, v) => ctx.moveTo(...X(u, v)), q = (a1, b1, u, v) => ctx.quadraticCurveTo(...X(a1, b1), ...X(u, v)); m(1.05, 0); q(.35, .2, .3, .16 + .1 * f); q(.1, .9 * f, -.55, 1.5 * f); q(-.2, .6 * f, -.32, .2); q(-.7, .16, -1.15, .22); ctx.lineTo(...X(-1.0, 0)); ctx.lineTo(...X(-1.15, -.22)); q(-.7, -.16, -.32, -.2); q(-.2, -.6 * f, -.55, -1.5 * f); q(.1, -.9 * f, .3, -.16 - .1 * f); q(.35, -.2, 1.05, 0); ctx.fill(); }
const shade = (i, T) => { const b = BIRD[i]; return PAL[Math.floor(((b.l / TAU) * 2 + b.q * .55) * 6 / 2.55) % 6]; };
function flock(T, o) {
  const n = o.n || NB, dt = .05, S = o.s || 4.4; ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  for (let i = 0; i < n; i++) {
    const p = birdAt(i, T, o), q = birdAt(i, T - dt, { ...o, ...(o.was ? o.was : {}) }), b = BIRD[i]; let vx = (p[0] - q[0]) / dt, vy = (p[1] - q[1]) / dt; const sp = Math.hypot(vx, vy); let a = Math.atan2(vy, vx); if (o.ask > .6) a = b.p * .1 - .5 + .5 * Math.sin(T + b.p);
    const top = o.roof ?? ROOF, hi = ss(top - 6, top + 16, p[1]); if (hi <= 0) continue; if (hi < 1) { ctx.save(); ctx.globalAlpha *= hi; }
    const s = S * b.z * (1 + p[2] * .32), f = .42 + .58 * Math.abs(Math.sin(T * b.f + b.p)); wing(p[0], p[1], s, a, f, hue(i % 11 === 3 ? INK : shade(i, T))); if (hi < 1) ctx.restore();
  }
  ctx.restore();
}
/* what the book makes of them: blobs, in a ring, a few times a second */
function blobs(x, y, r, t, { n = 7, s = 1, sq = .46 } = {}) { const q = Math.floor(t * 3); for (let i = 0; i < n; i++) { const a = i / n * TAU + q * .3, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * sq, k = s * (4.1 + .5 * hash(i + q * 3)); form(ring(X, Y, k, k * .86, 7, i), { solid: true, seed: 1500 + i }); const f = (i + q) % 2 ? -1 : .6; ink([[X - k * 2.1, Y + f * k * .9], [X - k * .5, Y - k * .3]], { w: 1.9 * s, seed: 1510 + i }); ink([[X + k * .5, Y - k * .3], [X + k * 2.1, Y + f * k * .9]], { w: 1.9 * s, seed: 1520 + i }); } }
/* a tick that turns out to be a bird. m: 0 a tick, 1 a bird; f: how the wings are held */
function tickBird(x, y, s, m, f, c, rot = 0) { const S = TK.map((p, i) => { const u = i / (TK.length - 1) * 2 - 1, v = Math.abs(u); return [lerp(p[0], u * .78, m), lerp(p[1], .16 - (v * .62 - v * v * .22) * f * 1.25, m)]; }); ink(big(S, x, y, s, rot), { raw: true, w: lerp(4.2, 3.6, m), c, seed: 1240, taper: .6, r: .5 }); }

/* ---------- the film ----------
   Each scene is drawn from its own clock alone, so it can be stopped, skipped or run back. */
let HALF = 190;                    // half the width we can see, in units (the phone is the narrowest: 180)
let ROOF = -262;                   // the underside of the caption
let TOP = -330, LOW = 110;         // how far up and down we can see

/* smooth, never overshooting path through [time, value] pairs */
function keys(K) {
  const n = K.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
  m.push(0); for (let i = 1; i < n - 1; i++) { const a = d[i - 1], b = d[i]; m.push(a * b <= 0 ? 0 : 2 * a * b / (a + b)); } m.push(0);
  return t => {
    if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
    let i = 0; while (t > K[i + 1][0]) i++;
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return K[i][1] * (2 * u3 - 3 * u2 + 1) + m[i] * h * (u3 - 2 * u2 + u) + K[i + 1][1] * (-2 * u3 + 3 * u2) + m[i + 1] * h * (u3 - u2);
  };
}
/* somebody moving along X(t) */
function actor(who, X, t, o = {}) {
  const x = X(t), v = (X(t + .04) - X(t - .04)) / .08, d = o.d ?? 1, sp = Math.abs(v), run = o.run ?? ss(58, 105, sp), amp = o.amp ?? clamp(sp / lerp(20, 46, run));
  const g = o.g || gait((o.dist ? o.dist(t) : x + (o.off || 0)) * d, run, amp), dn = d < 0 ? -1 : 1;
  let foot = o.foot || null;
  for (const k of o.kicks || []) {
    const q = (t - k) / (o.quick || 1); if (q < -.26 || q > .44) continue;
    const rest = [g.foot[0][0], g.foot[0][1], g.foot[0][2]], P = [[-.26, rest], [-.1, [-15, 11, .9]], [0, [12, 4, 0]], [.13, [21, 17, -.55]], [.44, rest]];
    let i = 0; while (q > P[i + 1][0]) i++; const u = ss(P[i][0], P[i + 1][0], q), f = P[i][1].map((a, j) => lerp(a, P[i + 1][1][j], u));
    foot = [[f[0] * dn, f[1], f[2]], null];
  }
  little({ x, who, d, g, v: v * d > 0 ? sp : -sp, t, ...o, foot });
  return x;
}
/* the ball from a to b, rising h */
const arc = (u, a, b, h) => { u = clamp(u); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - h * 4 * u * (1 - u)]; };

/* a ball played into the space ahead: it comes down early, skips on a little, and somebody runs onto it */
function ahead(t, t0, tl, t1, from, land, stop, h) { if (t < tl) return arc((t - t0) / (tl - t0), [from, -8], [land, -8], h); const u = clamp((t - tl) / (t1 - tl)); return [lerp(land, stop, out(u)), -8 - Math.abs(Math.sin(u * Math.PI * 2)) * 12 * (1 - u)]; }

function ground(cam, { reach = 1, half = HALF, seed = 500 } = {}) {
  const a = Math.floor((cam - half) / 8) * 8 - 8, b = cam - half + (half * 2 + 24) * reach, L = [], R = [];
  for (let x = a; x <= b; x += 8) { const y = vn(x / 52, seed) * 1.5 + vn(x / 14, seed + BOIL) * .4, h = 1.15 + .4 * vn(x / 33, seed + 9); L.push([x, y - h]); R.push([x, y + h]); }
  if (L.length < 2) return;
  ctx.fillStyle = INK; trace(L.concat(R.reverse()), true); ctx.fill();
  for (let k = Math.floor(a / 44); k * 44 < b; k++) {                                                   // a few blades and pebbles
    const h = hash(k * 91 + 5), x = k * 44 + hash(k * 17) * 30, y = 12 + hash(k * 53) * 62; if (h < .42 || x > b - 10) continue;
    if (h < .8) { ink([[x - 3, y], [x - 4.5, y - 5]], { w: 1.4, seed: k }); ink([[x, y], [x + .5, y - 7.5]], { w: 1.4, seed: k + 1 }); ink([[x + 3, y], [x + 5, y - 4.6]], { w: 1.4, seed: k + 2 }); }
    else ink(ring(x, y, 3, 2, 7), { w: 1.3, seed: k, close: true });
  }
}
/* the spot somebody is going to be */
function spot(x, y, k, seed = 700) { if (k <= 0) return; const e = back(k); ctx.save(); ctx.globalAlpha *= clamp(k * 2); ink(ring(x, y + 2, 17 * e, 5 * e, 16), { w: 1.9, dash: 5, close: true, seed, c: SUN }); ctx.restore(); }
/* little lines where something lands or meets */
function burst(x, y, u, n = 6, r0 = 12, r1 = 24, c = INK, a0 = -Math.PI, a1 = 0) { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : .5), p = lerp(r0, r1, out(u)), q = lerp(r0, r1, out(clamp(u * 1.9 - .9))); if (p - q > .6) ink([[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a) * p, y + Math.sin(a) * p]], { w: 1.9, c, seed: 40 + i, taper: .3 }); } }

/* run f in its own amount of colour */
const tone1 = (life, kitv, f) => { const a = LIFE, b = KIT; LIFE = life; KIT = kitv; f(); LIFE = a; KIT = b; };

/* ---------- 1. a ball, two people ---------- */
const nearF = 1.14, AX = -118, BX = 8, BA = AX + 16, BB = BX - 16, WIDE = 98;
const sOpen = {
  name: 'The ball', dur: 4.6,
  caps: [[.2, 'Where do you put the ball?', '']],
  draw(t) { tone1(0, 0, () => {
    ctx.save(); ctx.scale(nearF, nearF); ground(0, { reach: io(t / 1.1) });
    const B = t < 2.62 ? arc((t - 2.0) / .62, [BA, -8], [BA, -8], 40) : t < 3.0 ? arc((t - 2.62) / .38, [BA, -8], [BA, -8], 13) : [BA, -8];
    if (t < 2.0) B[1] = lerp(-400, -8, Math.pow(clamp((t - 1.2) / .8), 2));
    const look = t < 3.0 ? B : t < 3.9 ? [BX, -80] : [BA, -10];
    actor(0, keys([[.1, -HALF - 40], [1.9, AX]]), t, { look: t > 1.2 ? look : null, mouth: t > 1.2 && t < 2.1 ? 'o' : 'smile' });
    actor(1, keys([[.1, HALF + 40], [1.9, BX]]), t, { d: -1, look: t > 1.2 ? (t < 3.0 ? B : [BA, -40]) : null, mouth: t > 1.2 && t < 2.1 ? 'o' : 'smile' });
    if (t > 1.2) ball(B[0], B[1], 0); burst(BA, 0, (t - 2.0) / .35, 5, 12, 22); ctx.restore();
  }); },
};

/* ---------- 2. to your feet ---------- */
const KF = [[.9, BA, BB], [2.2, BB, BA], [3.35, BA, BB], [4.5, BB, BA]], MISS = 5.85;
function ballF(t) { if (t >= MISS) { const p = ahead(t, MISS, MISS + .92, MISS + 1.45, BA, WIDE, WIDE + 14, 124); return [p[0], p[1]]; } for (let i = KF.length - 1; i >= 0; i--) if (t >= KF[i][0]) { const u = clamp((t - KF[i][0]) / .6), e = 1 - Math.pow(1 - u, 1.35); return [lerp(KF[i][1], KF[i][2], e), -8 - 4 * Math.sin(Math.PI * u)]; } return [BA, -8]; }
function feet(t) {
  const B = ballF(t), trap = (i) => { let f = null; KF.forEach(([k, a, b], j) => { if ((j % 2 ? 0 : 1) !== i) return; const d = i ? -1 : 1, arr = k + .6, nx = (KF[j + 1] || [MISS])[0], q = ss(arr - .2, arr, t) * (1 - ss(nx - .42, nx - .24, t)); if (q > 0) f = [[lerp(5, 14, q) * d, lerp(0, 11.5, q), -.28 * q], null]; }); return f; };
  actor(0, () => AX, t, { look: B, kicks: [KF[0][0], KF[2][0], MISS], foot: trap(0), mouth: t > MISS + .7 && t < MISS + 1.9 ? 'o' : 'smile', open: .5, t, brow: t > MISS + 1.1 ? .6 : 0 });
  const over = ss(MISS + .45, MISS + .85, t), shr = ss(MISS + 1.25, MISS + 1.6, t) * (1 - ss(MISS + 2.6, MISS + 3, t)), f = lerp(-1, 1, over) * (1 - .55 * shr);
  actor(1, () => BX, t, { d: -1, face: f || .02, look: B, kicks: [KF[1][0], KF[3][0]], foot: trap(1), t, mouth: t > MISS + .4 ? t > MISS + 1.2 ? 'flat' : 'o' : 'smile', open: .7, lean: lerp(0, -.1, over), ...(shr > 0 ? { wide: 1, elbow: [1, -1], hand: [[lerp(-9, -23, shr), lerp(-38, -56, shr)], [lerp(9, 23, shr), lerp(-38, -56, shr)]] } : {}) });
  ball(B[0], B[1], B[0] / 8); burst(WIDE, 0, (t - MISS - .92) / .3, 4, 9, 17);
  tickOff(BB + 2, 30, 19, (t - 1.6) / .35); tickOff(BA + 2, 30, 19, (t - 2.9) / .35, { seed: 1201 }); crossOut(WIDE + 12, 31, 19, (t - MISS - 1.35) / .4);
}
const sFeet = {
  name: 'To your feet', dur: 9.3, join: true, letter: 'C',
  caps: [[.1, 'To your feet.', 'You’re there, so that’s where it goes.'], [4.6, 'Miss them, and it’s a bad pass.', 'Easy to mark. Just look at the feet.']],
  draw(t) { tone1(0, 0, () => { ctx.save(); ctx.scale(nearF, nearF); ground(0); feet(t); ctx.restore(); }); },
};

/* ---------- 3. ahead of you ---------- */
const TV = .75, TB = [4.5, 6], XB = j => 162 + 150 * j, BACKT = 7.5;       // the old film's clock runs .75 ahead of this one
const camB = keys([[0, 0], [2.4, 0], [3.9, 74], [4.5, 128], [6, 290], [7.5, 440], [8.3, 486], [9.2, 496], [14, 500]]);
const zoomB = keys([[0, nearF], [3.2, nearF], [4.5, 1], [8, 1], [9, 1.06], [14, 1.06]]);
const runA = keys([[0, AX], [2.95, AX], [4.5, 62], [5.6, 281], [6, 300], [7.1, 367], [7.5, 407], [8.25, 536], [8.9, 588], [9.5, 592], [14, 592]]);
const runB = keys([[0, BX], [1.95, BX], [3.4, 78], [3.9, 112], [4.5, 150], [5.6, 217], [6, 257], [7.1, 430], [7.5, 450], [8.2, 484], [14, 484]]);
function ballB(t) {
  if (t < 2.5) return [BA, -8]; if (t < 3.9) return ahead(t, 2.5, 3.42, 3.9, BA, WIDE, 124, 124); if (t < 4.5) { const u = (t - 3.9) / .6; return [lerp(124, 162, u), -8 - 4 * Math.sin(Math.PI * u)]; }
  if (t >= BACKT) return ahead(t, BACKT, BACKT + .8, BACKT + 1.25, XB(2), 398, 388, 74);
  for (let j = 1; j >= 0; j--) if (t >= TB[j]) { const r = TB[j] + 1.1; if (t < r) return ahead(t, TB[j], TB[j] + .78, r, XB(j), XB(j) + 120, XB(j) + 130, 112); const u = (t - r) / .4; if (u < 1 || j === 0) return [lerp(XB(j) + 130, XB(j + 1), clamp(u)), -8 - 3 * Math.sin(Math.PI * clamp(u))]; }
}
const sAhead = {
  name: 'Ahead of you', dur: 10.7, join: true, letter: 'B',
  caps: [[.2, 'Now do it again, and run.', 'It’s the same pass. This time it’s a good one.'], [6.3, 'Now your feet are the wrong place.', 'That’s where you were.']],
  draw(t0) {
    if (t0 < 1) { const u = io(t0 / .95), b = lerp(9.3, MISS - .05, u); tone1(0, 0, () => { ctx.save(); ctx.scale(nearF, nearF); ground(0); feet(b); if (t0 > .08 && t0 < .85) for (let i = 0; i < 7; i++) { const y = -170 + i * 27 + 6 * hash(i + BOIL * 9), x = -140 + 280 * hash(i * 5 + BOIL * 3); ink([[x, y], [x + 34 + 20 * hash(i), y]], { w: 1.6, seed: i, c: '#A39C8F' }); } ctx.restore(); }); return; }
    const t = t0 + TV, cam = camB(t), B = ballB(t), z = zoomB(t);
    tone1(ss(1.9, 3.9, t), 0, () => {
      ctx.save(); ctx.scale(z, z); ctx.translate(-cam, 0); ground(cam);
      spot(114, 0, ss(1.85, 2.2, t) * (1 - ss(3.85, 4.05, t))); TB.forEach((k, j) => spot(XB(j) + 122, 0, ss(k - .3, k, t) * (1 - ss(k + 1.05, k + 1.2, t))));
      if (t > 1.8 && t < 3.95) { const k = ss(1.85, 2.3, t), v = (runB(3.94) - runB(3.86)) / .08; tone1(1, 0, () => haze(.32 * k + .14 * ss(2.5, 3.9, t), () => little({ x: 112, who: 1, d: 1, g: gait(runB(3.9), ss(58, 105, v), 1), v, t: 3.9, seed: 5 }), 70, -112, 150, 6, 3.6)); }
      const turned = ss(1.8, 2.1, t), lb = ss(8.15, 8.55, t), stop = ss(8.9, 9.25, t), sh = ss(9.3, 9.6, t) * (1 - ss(10.6, 11, t));
      const A = { kicks: [2.5, 6], look: t < 2.4 ? [124, -50] : B, t, mouth: t > 8.2 ? t < 9.3 ? 'o' : 'flat' : t > 4 ? 'grin' : 'smile', open: .6 };
      if (t > 8.1) { A.face = lerp(1, -1, lb); if (stop > .5) A.d = -1; if (sh > 0) { A.wide = 1; A.face = -.5; A.elbow = [1, -1]; A.hand = [[lerp(-9, -23, sh), lerp(-38, -56, sh)], [lerp(9, 23, sh), lerp(-38, -56, sh)]]; } }
      const Z = { kicks: [4.5, 7.5], d: turned < .5 ? -1 : 1, face: lerp(-1, 1, turned) || .02, look: t < 2.5 ? [lerp(BA, 130, turned), -40] : B, mouth: t > 8.9 ? 'flat' : t > 3.5 ? 'grin' : 'smile', t }; if (t > 7.8) { Z.face = lerp(1, t > 9 ? .75 : -1, t > 9 ? ss(9, 9.4, t) : ss(7.8, 8.1, t)); if (t <= 9) Z.face = lerp(1, -1, ss(7.8, 8.1, t)); else Z.face = lerp(-1, .8, ss(9, 9.4, t)); Z.look = t > 9 ? [592, -80] : B; Z.mouth = t > 9 ? 'flat' : 'o'; Z.open = .5; }
      if (runA(t) > runB(t)) { actor(1, runB, t, Z); actor(0, runA, t, A); } else { actor(0, runA, t, A); actor(1, runB, t, Z); }
      ball(B[0], B[1], B[0] / 8); burst(WIDE, 0, (t - 3.42) / .28, 4, 9, 17); burst(120, -6, (t - 3.9) / .4, 6, 14, 28); TB.forEach((k, j) => burst(XB(j) + 120, 0, (t - k - .78) / .28, 4, 9, 17)); burst(398, 0, (t - BACKT - .8) / .28, 4, 9, 17);
      tickOff(118, 31, 20, (t - 4.05) / .35); crossOut(390, 32, 20, (t - 8.8) / .4); ctx.restore();
    });
  },
};

/* ---------- 4. the goal ---------- */
const LZ = 58, lane = z => z * LZ, ls = z => 1 + .17 * z, P3 = (x, z, h) => [x, lane(z) - h];
function goal(x, front, sag = 0) {
  const n = [x, 34], f = [x + 17, -5], H = 84, back0 = [x + 38, 34], back1 = [x + 53, -5], T = (p, h) => [p[0], p[1] - h];
  if (!front) {
    const net = (a, b, c, d, nu, nv) => { for (let i = 0; i <= nu; i++) { const u = i / nu; ink([[lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(d[0], c[0], u), lerp(d[1], c[1], u)]], { w: .9, c: '#A39C8F', seed: 1600 + i, r: .3 }); } for (let i = 0; i <= nv; i++) { const v = i / nv; ink([[lerp(a[0], d[0], v), lerp(a[1], d[1], v)], [lerp(b[0], c[0], v), lerp(b[1], c[1], v)]], { w: .9, c: '#A39C8F', seed: 1620 + i, r: .3 }); } };
    const tb0 = [x + 16 + sag * .5, 34 - H], tb1 = [x + 33 + sag * .5, -5 - H]; net([back1[0] + sag, back1[1] - 30], [back0[0] + sag, back0[1] - 30], back0, back1, 4, 3); net(tb1, tb0, [back0[0] + sag, back0[1] - 30], [back1[0] + sag, back1[1] - 30], 4, 5); net(T(f, H), tb1, back1, f, 3, 7);
    ink([f, T(f, H)], { w: 3.6, seed: 1640 }); return;
  }
  ink([T(f, H), T(n, H)], { w: 4, seed: 1641 }); ink([T(n, H), n], { w: 4.2, seed: 1642 }); ink([n, back0, back1], { w: 1.5, seed: 1643 });
}
/* paper bits, for when it goes in */
function bits(t, x, y, n = 34, seed = 0) { if (t <= 0) return; for (let i = 0; i < n; i++) { const h = k => hash(i * 31 + k * 977 + seed), a = lerp(-2.7, -.45, h(1)), v = lerp(120, 250, h(2)), q = t, px = x + Math.cos(a) * v * (1 - Math.exp(-q * 1.7)) / 1.7 + Math.sin(q * 4 + i) * 4, py = y + Math.sin(a) * v * (1 - Math.exp(-q * 1.7)) / 1.7 + 34 * q * q / (1 + .35 * q), al = clamp(3.2 - q); if (al <= 0) continue; ctx.save(); ctx.globalAlpha *= al; ctx.translate(px, py); ctx.rotate(q * lerp(-6, 6, h(4)) + i); ctx.scale(1, Math.abs(Math.cos(q * 7 * h(5) + i)) * .8 + .2); ctx.fillStyle = PAL[i % 6]; ctx.fillRect(-3, -2, 6, 4); ctx.restore(); } }
const mark = (s, x, y, k, sz = 32, c = INK) => { if (k <= 0) return; const e = back(k); ctx.save(); ctx.translate(x + vn(BOIL * 3, 7) * .5, y + vn(BOIL * 3, 8) * .5); ctx.scale(e, e); ctx.font = hand(sz); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sz * .26; ctx.strokeStyle = PAPER; ctx.strokeText(s, 0, 0); ctx.fillStyle = c; ctx.fillText(s, 0, 0); ctx.restore(); };
const GX = 200, WX = 12, camG = keys([[0, -62], [4.9, -62], [6.1, 32], [60, 32]]);
const zoomG = t => lerp(1.2, clamp(HALF / 226, .78, .92), io((t - 4.9) / 1.2));
function ballG(t) { if (t < 1.5) { const x = gA(t) + 17; return [x, .25, 8 + 3 * Math.abs(Math.sin(t * 5))]; } if (t < 2.55) { const u = (t - 1.5) / 1.05; return [lerp(gA(1.5) + 17, WX, u), lerp(.25, 1, u), 8 + 58 * 4 * u * (1 - u)]; } if (t < 6.4) { const u = clamp((t - 2.55) / .45); return [lerp(WX, WX + 15, u), 1, 8 + 7 * Math.sin(Math.PI * u)]; } if (t < 7.4) { const u = t - 6.4; return [lerp(WX + 15, 156, u), lerp(1, .12, u), lerp(8, 112, u) + 46 * 4 * u * (1 - u)]; } if (t < 7.75) { const u = (t - 7.4) / .35; return [lerp(156, GX + 36, u), lerp(.12, .3, u), lerp(112, 40, u)]; } const u = clamp((t - 7.75) / .5); return [lerp(GX + 36, GX + 29, u), .3, lerp(40, 8, u * u)]; }
const gA = keys([[0, -200], [1.3, -158], [2.2, -146], [7.9, -146], [9.7, 78], [60, 78]]), gC = keys([[0, -140], [1.3, -82], [2.6, WX - 6], [3, WX], [7.9, WX], [9.2, 118], [60, 118]]), gB = keys([[5, -96], [5.9, -58], [6.7, 52], [7.35, 148], [7.9, 156], [60, 156]]);
const sGoal = {
  name: 'The goal', dur: 15.6, letter: 'A',
  caps: [[.2, 'Off to the side. Good or bad?', 'You can’t say, till you know where we’re going.'], [5, 'Ah. There.', 'Out wide, then in. Now it’s a good pass.'], [10.3, 'N, N+, N++', 'Where you are, where you’ll be, and where we’d all love to be.']],
  draw(t) {
    const z = zoomG(t), cam = camG(t), B = ballG(t), b = P3(...B), cheer = ss(7.7, 8, t), won = ss(7.6, 8.4, t);
    tone1(1, won, () => {
      ctx.save(); ctx.scale(z, z); ctx.translate(-cam, 0); ground(cam, { half: HALF / z });
      if (t > 4.6) goal(GX, false, 12 * bump(7.72, 8.4, t));
      spot(WX + 6, lane(1), ss(.9, 1.25, t) * (1 - ss(2.5, 2.7, t)));
      const inGoal = t > 7.4; if (inGoal) ball(b[0], b[1], b[0] / 8);
      if (t > 4.6) goal(GX, true);
      const hop = i => 11 * Math.abs(Math.sin(t * 7.5 + i * 1.3)) * cheer, arms = (i, hp) => cheer > .5 ? { wide: 1, up: hp, foot: [[6, hp, 0], [-6, hp * .8, 0]], elbow: [1, -1], hand: [[25 + Math.sin(t * 11 + i) * 2, -84 - hp], [-25 + Math.sin(t * 10 + i) * 2, -84 - hp]], mouth: 'grin' } : {};
      const L = [];
      /* two in the way */
      if (t > 4.6) [[84, .2, 5], [116, .5, 11]].forEach(([x, q, who], i) => L.push([q, () => { const j = bump(6.9, 7.6, t) * 16; little({ x, y: lane(q), s: ls(q) * .96, who, col: '#8C867B', d: t < 7.5 ? -1 : 1, face: t < 7.5 ? -.8 : .7, t: t + i, up: j, foot: [[6, j, 0], [-6, j, 0]], look: b, yaw: lerp(-52, 46, ss(7.2, 7.6, t)), mouth: t > 7.7 ? 'frown' : 'flat', hand: j > 2 ? [[-14, -84 - j], [12, -82 - j]] : undefined }); }]));
      if (t > 10.5) { const k1 = ss(10.5, 11, t) * .5, k2 = ss(11.7, 12.2, t) * .5; haze(k1, () => little({ x: -146, y: lane(.24), s: ls(.24), who: 0, d: 1, t: 1, seed: 7 }), -190, -110, -105, 30, 3.8); if (k2 > 0) haze(k2, () => little({ x: WX, y: lane(1), s: ls(1), who: 2, d: 1, t: 1, seed: 8 }), WX - 40, -90, WX + 40, 72, 3.8); }
      L.push([.24, () => actor(0, gA, t, { y: lane(.24), s: ls(.24), kicks: [1.5], look: b, t, mouth: cheer ? 'grin' : 'smile', ...(t > 9.6 ? arms(0, hop(0)) : {}) })]);
      L.push([1, () => { const wait = t > 3 && t < 6.2, pt = ss(3.4, 3.8, t) * (1 - ss(5.9, 6.2, t)); actor(2, gC, t, { y: lane(1), s: ls(1), kicks: [6.4], look: t > 3.2 && t < 5.2 ? [WX + 20, -40] : t < 6.3 && t > 5 ? [150, -40] : b, t, foot: wait ? [[13, 11 * ss(2.9, 3.2, t), -.28], null] : undefined, mouth: cheer ? 'grin' : 'smile', ...(t > 9.1 ? arms(2, hop(2)) : {}) }); }]);
      if (t > 4.6) L.push([.12, () => { const j = 40 * Math.sin(Math.PI * clamp((t - 6.95) / .9)) * (t > 6.95 && t < 7.85 ? 1 : 0), h = cheer > .5 ? hop(1) : 0; actor(1, gB, t, { y: lane(.12), s: ls(.12), look: t < 7.5 ? b : [GX + 30, 0], t, up: j, mouth: 'grin', ...(j > 1 ? { foot: [[9, j + 5, .4], [-9, j + 9, .8]], lean: .12, hand: [[-12, -56 - j], [14, -60 - j]] } : {}), ...(cheer > .5 && j < 1 ? arms(1, h) : {}) }); }]);
      L.sort((p, q) => p[0] - q[0]).forEach(q => q[1]());
      if (!inGoal) ball(b[0], b[1], b[0] / 8, { r: 8 * ls(B[1]) });
      burst(WX, lane(1), (t - 2.55) / .3, 4, 9, 18); burst(156, lane(.12) - 112, (t - 7.4) / .35, 7, 12, 24); bits(t - 7.75, GX + 8, -20, 40);
      const q = ss(5.6, 6, t); ask(WX + 8, -76, 30, (t - 3) / .5 * (1 - q), { w: 5 }); tickOff(WX + 6, lane(1) + 34, 23, (t - 8.5) / .35 * (t < 10.5 ? 1 : 0), { w: 5 });
      if (t > 10.4) { const at = [[-146, 26], [WX, 86], [GX + 12, 62]], S = 36; look([-130, 14], [WX - 14, 60], (t - 11.3) / .6, { h: -10, c: SUN, w: 3, dash: 6 }); look([WX + 18, 56], [GX - 4, 20], (t - 12.5) / .6, { h: -10, c: SUN, w: 3, dash: 6 }); spot(-146, lane(.24), ss(10.5, 10.9, t)); spot(WX, lane(1), ss(11.7, 12.1, t)); mark('N', at[0][0], at[0][1] + 24, (t - 10.7) / .35, S); mark('N+', at[1][0], at[1][1] + 2, (t - 11.9) / .35, S); mark('N++', at[2][0], at[2][1] + 4, (t - 13.1) / .35, S); }
      ctx.restore();
    });
  },
};

/* ---------- 5. talking, by the book ---------- */
const PY = 16, PX = 82, EDGE = 106;                       // where their shoulders are, and the near edge of the table
/* how open a mouth is while these words are being said */
const sayingAt = (S, t) => { let m = 0; for (const q of S) { const u = t - q.at; if (u > -.03 && u < .24) m = Math.max(m, Math.sin(Math.PI * clamp((u + .03) / .25)) * (.45 + .1 * Math.min(6, q.w.length))); } return Math.min(1, m); };
/* somebody at the table. i: 0 on the left, 1 on the right */
function sitter(i, t, o = {}) { const g = i ? -1 : 1; bust({ x: (i ? 1 : -1) * PX, y: PY, who: i, t, yaw: g * 14, hands: [[-15, 66], [15, 66]], ...o }); }
/* where something said goes as more gets said after it */
const behind = r => { const q = Math.pow(.64, r), room = -ROOF - 172; return { s: r <= 0 ? 1 : lerp(1, .47, clamp(r)) * Math.pow(.66, Math.max(0, r - 1)), x: lerp(86, 50, clamp(r)) * Math.pow(.7, Math.max(0, r - 1)), y: r <= 1 ? lerp(-112, -172 - room * .22, clamp(r)) : -172 - room * (.22 + .78 * (1 - Math.pow(.58, r - 1))) }; };
const B1 = spoken('Two eggs, then the flour.', 1.05, 2.7), B2 = spoken('Then the milk.', 7.1, 8.1), B3 = spoken('Now leave it an hour.', 11.2, 12.6);
const SAID = [
  { who: 0, t0: .85, S: B1, H: heard('Two eggs, ~then ~the (milk) flour.', B1), w: 158, cw: 150, done: 6.3, tm: 4.45 },
  { who: 1, t0: 6.9, S: B2, H: heard('~Then ~the (sugar) milk.', B2), w: 138, cw: 146, done: 10.5, tm: 9.6 },
  { who: 0, t0: 11.0, S: B3, H: [{ w: 'Now', at: 11.5 }, { w: 'fry', g: 11.5, x: 12.3 }, { w: 'it.', g: 11.6, x: 12.3 }, { w: 'Leave', at: 12.4 }, { w: 'it?', at: 12.55 }], w: 156, cw: 146, done: 15.35, tm: 13.3, bad: 1 },
];
const RUSH = Array.from({ length: 7 }, (_, i) => ({ who: (i + 1) % 2, t0: 15.5 + i * .46 }));
const LATER = [6.3, 10.5, 15.35, ...RUSH.slice(1).map(r => r.t0)];
/* how many things have been said since, sliding from one to the next */
const since = (t, j) => { let r = 0; for (let i = j; i < LATER.length; i++) r += io((t - LATER[i]) / (i > 2 ? .4 : .75)); return r; };
/* and when there's too much of it, a pile */
const pile = (r, i, who) => { const g = who ? 1 : -1, room = -ROOF - 128; return [g * lerp(88, 64 + 62 * hash(i * 77 + 5), clamp(r)) * Math.pow(.96, r) + clamp(r) * vn(i * 3.3, 21) * 26, -106 - room * (1 - Math.pow(.8, r)) * 1.06, .74 * Math.pow(.9, r)]; };
const PANCAKES = (a, b, c) => ({ title: 'Pancakes', L: [['1. Two eggs'], ['2. Flour', a]], R: [['3. Milk', b], ['4. Fry it', c, 'x']] });
const thread = (a, b, k, h, al = .9) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.setLineDash([4.5, 4.5]); const S = part(bow(a, b, h + BOIL % 2), k); trace(S); ctx.stroke(); ctx.restore(); };
const scrawl = (w, n, seed) => { for (let j = 0; j < n; j++) { const y = (j - (n - 1) / 2) * 13, q = w * (j === n - 1 ? .5 : .8), P = []; for (let k = 0; k <= 8; k++) P.push([-q / 2 + q * k / 8, y + vn(k * 1.7, seed + j) * 3.6]); ink(P, { w: 2.6, seed: seed + j }); } };
function saidPair(u, t, j) {
  if (t < u.t0) return; const r = since(t, j), b = behind(r), g = u.who ? 1 : -1, e = clamp(r), head = [g * (PX - 12), -58], hh = [-g * (PX - 4), -50], k = back((t - u.t0) / .3), ck = clamp((t - u.t0 - .1) / .45), fade = clamp(1.25 - r * .09);
  const put = (x, f) => { ctx.save(); ctx.globalAlpha *= fade; ctx.translate(x, b.y); ctx.scale(b.s, b.s); f(); ctx.restore(); };
  put(g * b.x, () => { lit(1 - e, () => balloon(0, 0, u.w, 60, [lerp(head[0] - g * 86, 0, e * .6), lerp(54, 46, e)], { k: r > 0 ? 1 : k, seed: 1100 + j, lw: 2.2 / Math.pow(b.s, .5) })); letters(u.S, 0, 0, t, { max: u.w - 20 }); });
  put(-g * b.x, () => { cloud(0, 0, u.cw, 64, [hh[0] + g * 86, lerp(60, 52, e)], { k: ck, seed: 1150 + j, lw: 2 / Math.pow(b.s, .5) }); if (ck > .75) letters(u.H, 0, -1, t, { max: u.cw - 26 }); const m = (t - u.tm) / .38; if (u.bad) crossOut(-g * 58 * 0 + 56, 26, 21, m, { w: 5 }); else tickOff(58, 24, 21, m, { w: 5 }); });
}
const sBook = {
  name: 'By the book', dur: 28, letters: [[0, 'C'], [24, 'C+']],
  caps: [[.1, 'Talking’s a pass as well.', 'One says it. The other builds it, guessing ahead.'], [3.4, 'Does it match the book? Tick.', 'That’s a pass to the feet.'], [6.4, 'Your turn. What I said goes behind us.', 'Now there’s that to check with, as well as the book.'], [10.9, 'No match? Cross.', 'It’s a bad pass, whoever’s right.'], [15.3, 'The more that’s said, the more to check.', 'Ten things said, fifty-five checks.'], [20.2, 'And you have to know it already', 'to know you’ve heard it right.'], [24.1, 'So we get a bigger book.', 'The same thing, faster.']],
  draw(t) { tone1(0, 1, () => {
    const now = SAID.findIndex((u, j) => t >= u.t0 && t < u.done), u = SAID[now], rush = t > 15.35, thud = t - 24.35, shake = thud > 0 && thud < .35 ? Math.sin(thud * 60) * 5 * (1 - thud / .35) : 0;
    ctx.save(); ctx.translate(0, shake);
    /* what's been said, going away behind them */
    const fall = thud > 0 ? thud * thud * 420 : 0;
    if (fall < 420) { ctx.save(); ctx.translate(0, fall);
      const P = i => { const r = since(t, i); if (i < 3) { const b = behind(r), q = pile(r, i, SAID[i].who), m = ss(15.4, 17.4, t); return [lerp((SAID[i].who ? 1 : -1) * b.x * .9, q[0], m), lerp(b.y, q[1], m), lerp(b.s, q[2], m)]; } return pile(r, i, RUSH[i - 3].who); };
      if (rush) { for (let i = 1; i < 10; i++) { const ti = i < 3 ? 15.3 : RUSH[i - 3].t0; for (let j = 0; j < i; j++) thread(P(i), P(j), (t - ti) / .35, (j % 2 ? 1 : -1) * (10 + 5 * (i - j)), .85); } for (let i = 0; i < 10; i++) { const ti = i < 3 ? 15.3 + i * .05 : RUSH[i - 3].t0, a = P(i); thread([a[0], a[1] + 20 * a[2]], [(i % 4 - 1.5) * 34, 60], (t - ti) / .35, 14, .7); } }
      for (let j = 0; j < 3; j++) { if (!rush) { saidPair(SAID[j], t, j); continue; } const m = ss(15.35, 16.4, t), a = P(j), r0 = behind(since(t, j)); if (m < 1) { ctx.save(); ctx.globalAlpha *= 1 - m; saidPair(SAID[j], t, j); ctx.restore(); } if (m > 0) { ctx.save(); ctx.globalAlpha *= m; ctx.translate(a[0], a[1]); ctx.scale(a[2], a[2]); lit(0, () => balloon(0, 0, 128, 54, [0, 44], { seed: 1160 + j, lw: 2.2 / Math.pow(a[2], .5) })); scrawl(128, 2, 1230 + j * 3); ctx.restore(); } }
      RUSH.forEach((r, i) => { if (t < r.t0) return; const a = P(i + 3), k = back((t - r.t0) / .22), g = r.who ? 1 : -1, rk = since(t, i + 3); ctx.save(); ctx.translate(a[0], a[1]); const q = a[2]; ctx.scale(q, q); lit(clamp(1 - rk), () => balloon(0, 0, 128, 54, [-g * -6, 44], { k, seed: 1170 + i, lw: 2.2 / Math.pow(q, .5) })); if (k > .6) scrawl(128, 2, 1180 + i * 3); ctx.restore(); });
      ctx.restore(); }
    /* the two of them */
    const big1 = ss(0, .2, thud), face = i => {
      const o = {}; if (thud > 0) { const q = Math.floor((t - 24.6) / .26); return { yaw: (i ? -1 : 1) * (t > 25 ? 10 + 16 * Math.sin(t * 9 + i * 2) : 6), pitch: -10, brow: t < 25 ? .9 : -.2, mouth: 'flat', gaze: [0, -.6] }; }
      if (rush) { const r = RUSH.filter(r => r.t0 <= t && t < r.t0 + .46).pop(), mine = r && r.who === i, daze = ss(18.9, 19.4, t); o.mouth = daze > .5 ? 'wavy' : mine ? 'o' : 'flat'; o.open = .5 + .5 * Math.abs(Math.sin(t * 17)); o.yaw = (i ? -1 : 1) * lerp(mine ? 30 : 12, 6 + 5 * Math.sin(t * 2 + i), daze); o.pitch = lerp(0, 16, daze); o.gaze = daze > .5 ? [Math.sin(t * 2.3 + i) * .8, .8 + .3 * Math.cos(t * 2.3 + i)] : null; o.brow = -.8 * daze; o.sweat = daze > .5 ? 1 : 0; return o; }
      if (!u) return o; const sp = u.who === i, m = sp ? sayingAt(u.S, t) : 0, chk = ss(u.tm - .95, u.tm - .65, t) * (1 - ss(u.tm + .05, u.tm + .3, t)), after = t > u.tm + .15, g = i ? -1 : 1;
      o.yaw = g * lerp(sp ? 24 : 12, 9, chk); o.pitch = -13 * chk; o.mouth = m > .12 ? 'o' : after ? (u.bad ? (sp ? 'flat' : 'frown') : sp ? 'smile' : 'grin') : chk > .5 ? 'flat' : 'smile'; o.open = m; if (!sp && !chk && !after) { o.gaze = [-g * .5, .9]; o.pitch = 7; } if (after && !sp && !u.bad) o.nod = 2.2 * Math.abs(Math.sin((t - u.tm) * 7)) * (1 - ss(u.tm + .8, u.tm + 1.1, t)); if (after && u.bad) o.brow = sp ? -.7 : 1;
      if (sp && t < u.S[u.S.length - 1].at + .5) { const k = ss(u.t0 - .1, u.t0 + .3, t) * (1 - ss(u.S[u.S.length - 1].at + .15, u.S[u.S.length - 1].at + .5, t)), y = lerp(66, 36 + 5 * Math.sin(t * 6), k); o.hands = i ? [[-15, 66], [lerp(15, 27, k), y]] : [[lerp(-15, -27, k), y], [15, 66]]; }
      return o; };
    sitter(0, t, face(0)); sitter(1, t, face(1));
    /* the book, and then the bigger one */
    if (thud < .22) { const a = ss(3.7, 4.2, t) * (1 - ss(6.3, 6.6, t)), b = ss(9.0, 9.4, t) * (1 - ss(10.5, 10.8, t)), c = ss(12.8, 13.2, t) * (1 - ss(15.2, 15.5, t)); book(0, 42 + Math.max(0, thud) * 160, 1, PANCAKES(a, b, c)); }
    if (thud > -.25) { const d = lerp(-420, 0, Math.pow(clamp((thud + .25) / .25), 2)), n = Math.floor((t - 25.3) / .26); ctx.save(); ctx.translate(0, 8 + d); book(0, 0, 1.62, { title: 'Pancakes', title2: 'Vols. 1 to 9', L: [['~'], ['~'], ['~']], R: [['~'], ['~'], ['~']], low: 74, seed: 1330 }); ctx.restore(); for (let i = 0; i < 9; i++) tickOff([-52, 62, -76, 96, -30, 40, 118, -104, 74][i], [66, 34, 92, 62, 90, 90, 90, 60, 88][i], 17, (t - 25.3 - i * .26) / .2, { w: 4, seed: 1250 + i }); }
    /* who checks with what */
    if (u && !rush) { const g = u.who ? 1 : -1, k = (t - u.tm + .85) / .4, off = 1 - ss(u.done - .2, u.done, t), at = [[-34, 84], [10, 53], [5, 68]][now], a2 = [[-40, 88], [58, 53], [3, 73]][now]; look([-g * (PX - [26, 26, 50][now]), -74], at, k, { h: [26, -14, 10][now], a: off }); look([g * (PX - 25), -4], a2, k - .15, { h: [8, -14, 12][now], a: off * .9 }); for (let j = 0; j < now; j++) { const b = behind(since(t, j)), w = SAID[j].who ? 1 : -1; look([-g * (PX + 20), -146], [w * b.x + (w === -g ? 0 : -w * 30), b.y + 16 * b.s], (t - u.tm + 1.25 + j * .12) / .4, { h: g * 12, a: off }); } }
    if (rush && thud < 0) { const n = 3 + RUSH.filter(r => r.t0 <= t).length, k = (t - (n > 3 ? RUSH[n - 4].t0 : 15.3)) / .16; mark(String(n * (n + 1) / 2), 0, -24, t > 15.4 ? lerp(.7, 1, clamp(k)) : 0, 40, RED); }
    edge(EDGE); ctx.restore();
  }); },
};

/* ---------- 6. the birds, by the book ---------- */
const E1 = spoken('They’re sort of…', 1.7, 2.6), E2 = spoken('They go round in a ring.', 4.8, 6.1);
const RINGS = [['A ring.', 1, 8.4], ['A big ring.', 0, 9.75], ['A ring, yes.', 1, 11.1], ['Ring.', 0, 12.35], ['Ring.', 1, 13.45]].map(([s, who, t0]) => ({ who, t0, S: spoken(s, t0 + .15, t0 + .65), tm: t0 + .75 }));
const gone6 = [8.3, ...RINGS.slice(1).map(r => r.t0 - .1)], since6 = (t, j) => { let r = 0; for (let i = j; i < gone6.length; i++) r += io((t - gone6[i]) / .55); return r; };
const OVERHEAD = t => ({ w: lerp(105, 138, ss(6, 13, t)), h: lerp(58, 92, ss(6, 13, t)), x: lerp(HALF + 150, 0, ss(-.9, 1.9, t)), y: lerp(ROOF + 82, -140, ss(8, 13, t)), s: lerp(4.3, 6.2, ss(6, 14, t)) });
function ringPair(t, who, t0, S, tm, r, seed, w) {
  const b = behind(r), g = who ? 1 : -1, e = clamp(r), k = back((t - t0) / .25), ck = clamp((t - t0 - .12) / .4);
  const put = (x, f) => { ctx.save(); ctx.translate(x, b.y); ctx.scale(b.s, b.s); f(); ctx.restore(); };
  put(g * b.x, () => { lit(1 - e, () => balloon(0, 0, w, 52, [-g * 14, lerp(54, 42, e)], { k: r > 0 ? 1 : k, seed, lw: 2.2 / Math.pow(b.s, .5) })); letters(S, 0, 0, t, { max: w - 18 }); });
  put(-g * b.x, () => { cloud(0, 0, 124, 60, [g * 8, lerp(60, 48, e)], { k: ck, seed: seed + 50, lw: 2 / Math.pow(b.s, .5) }); if (ck > .8) blobs(0, 1, 32, t, { n: 6, s: .8, sq: .48 }); tickOff(50, 22, 21, (t - tm) / .3, { w: 5 }); });
}
function byTheBook(t) {
  const wrote = (t - 6.2) / .9, q = RINGS.filter(r => t >= r.t0).pop();
  flock(t + 4, { ...OVERHEAD(t) });
  tone1(0, 1, () => {
    if (t > 4.6) ringPair(t, 0, 4.6, E2, 99, since6(t, 0), 1700, 150);
    RINGS.forEach((r, i) => { if (t > r.t0) ringPair(t, r.who, r.t0, r.S, r.tm, since6(t, i + 1), 1710 + i * 4, [104, 128, 128, 92, 92][i]); });
    if (t > 1.55 && t < 4.6) { const a = 1 - ss(4.3, 4.6, t); ctx.save(); ctx.globalAlpha *= a; lit(1, () => balloon(-86, -106, 142, 52, [-70, -54], { k: back((t - 1.55) / .25), seed: 1690 })); letters(E1, -86, -106, t, { max: 130 }); cloud(86, -108, 96, 62, [78, -50], { k: clamp((t - 2.1) / .45), seed: 1695 }); ask(86, -106, 27, (t - 2.6) / .45, { w: 4.6 }); ctx.restore(); }
    const face = i => {
      const up = ss(.5, 1, t) * (1 - ss(4.2, 4.6, t)), g = i ? -1 : 1, o = { yaw: g * lerp(12, 30, up), pitch: 20 * up, gaze: up > .5 ? [g * .3, .7] : null, mouth: up > .5 && t < 1.6 ? 'o' : 'smile', open: .4 };
      if (t > 1.6 && t < 4.5) { if (i === 0) { const m = sayingAt(E1, t); o.mouth = m > .12 ? 'o' : 'flat'; o.open = m; } else o.mouth = 'flat'; o.brow = -.5; }
      const S = t >= 8.3 ? q : t > 4.6 ? { who: 0, S: E2, tm: 7, t0: 4.6 } : null;
      if (S) { const sp = S.who === i, m = sp ? sayingAt(S.S, t) : 0, dn = t > 6.3 ? 1 : 0; o.pitch = -11 * dn * (.7 + .3 * Math.sin(t * 2 + i)); o.yaw = g * (sp ? 20 : 11); o.mouth = m > .12 ? 'o' : 'smile'; o.open = m; o.gaze = dn ? [0, -.5] : null; if (!sp && t > S.tm) { o.nod = 2.2 * Math.abs(Math.sin((t - S.tm) * 7)) * (1 - ss(S.tm + .6, S.tm + .8, t)); o.shut = t < S.tm + .7; } }
      return o; };
    sitter(0, t, face(0)); sitter(1, t, face(1));
    const a = ss(8.4, 8.9, t); book(0, 42, 1, { sz: 11.6, title: 'Birds', L: t > 6.2 ? [['They go round', clamp(a)], ['in a ring.', clamp(a * 2 - 1)]].slice(0, wrote > .5 ? 2 : 1) : [], draw: () => { if (t > 6.5) { const k = back((t - 6.5) / .35); ctx.save(); ctx.translate(50, 34); ctx.scale(k, k); blobs(0, 0, 30, t, { n: 7, s: .78, sq: .55 }); ctx.restore(); } } });
    if (q) { const g = q.who ? 1 : -1, k = (t - q.tm + .4) / .25, off = 1 - ss(q.t0 + 1.05, q.t0 + 1.2, t); look([-g * (PX - 26), -74], [-g * 24, 46], k, { h: -g * 12, a: off }); look([g * (PX - 25), -4], [g * 30, 46], k, { h: g * 8, a: off }); }
    edge(EDGE);
  });
}
const sBlobs = {
  name: 'The birds, by the book', dur: 16.4, letter: 'C',
  caps: [[.1, 'Now try something that won’t keep still.', 'It isn’t in the book.'], [4.6, 'So whoever speaks first becomes the book.', 'It’s all there is to check with.'], [8.5, 'After that, it’s ticks all round.', 'And nobody’s looking at the birds.']],
  draw(t) { ctx.save(); byTheBook(t); ctx.restore(); },
};

/* ---------- 7. the birds ---------- */
/* one thing said by two people: the second picks it up where the first leaves off */
function joined(t, { t0, a, b, first = 0, y = -34, w = 296, h = 56, heads, end }) {
  if (t < t0 || t > end + .4) return; const A = a, B = b, tb = B[0].at - .25, g = first ? 1 : -1, k = back((t - t0) / .25), o = io((t - tb) / .35), out1 = ss(end, end + .35, t);
  ctx.save(); ctx.globalAlpha *= 1 - out1; ctx.translate(0, -14 * out1); ctx.translate(g * w * .25, y); ctx.scale(k, k); ctx.translate(-g * w * .25, -y);
  const S = samp(box(w, h, 34, .5), true, 4), tails = [-1, 1].map(s => [s * w * .24, heads[s < 0 ? 0 : 1]]), O = [], done = {};
  for (const p of S) { let hit = null; tails.forEach(([bx], i) => { if (p[1] > h * .3 && Math.abs(p[0] - bx) < 8.5) hit = i; }); if (hit != null) { if (!done[hit]) { const [bx, H] = tails[hit], ty = H[1] - y, tx = H[0]; O.push([bx + 8.5, h / 2], [lerp(bx, tx, .55) + 2.6, lerp(h / 2, ty, .55)], [tx, ty], [lerp(bx, tx, .45) - 3.2, lerp(h / 2, ty, .45)], [bx - 8.5, h / 2]); done[hit] = 1; } } else O.push(p); }
  ctx.translate(0, y); const edgeX = lerp(0, -g * (w / 2 + 14), o), seam = Array.from({ length: 13 }, (_, i) => { const v = lerp(-h / 2 - 14, h / 2 + 14, i / 12); return [edgeX + Math.sin(v * .22) * 5 * (1 - o), v]; });
  ctx.save(); ctx.beginPath(); ctx.moveTo(g * (w / 2 + 20), -h); for (const q of seam) ctx.lineTo(q[0], q[1]); ctx.lineTo(g * (w / 2 + 20), h + 30); ctx.closePath(); ctx.clip(); form(O, { raw: true, seed: 1800 + Math.round(t0), w: 2.2, fill: SUN }); ctx.restore();
  if (o < .98) ink(seam.slice(2, -2), { raw: true, w: 2, dash: 4, seed: 1805 });
  letters(A, g * w * .25, 0, t, { max: w * .43 }); if (t > tb) letters(B, -g * w * .25, 0, t, { max: w * .43 }); ctx.restore();
}
const J1 = { t0: 3.5, first: 0, a: spoken('They all turn at once…', 3.65, 4.8), b: spoken('…and nobody’s leading?', 4.85, 6), end: 7.1, tm: 6.25 };
const J2 = { t0: 7.9, first: 0, a: spoken('So each one’s watching…', 8.05, 9.2), b: spoken('…the ones beside it?', 9.25, 10.3), end: 11.5, tm: 10.55 };
const J3 = { t0: 19.5, first: 0, a: spoken('So who turns first?', 19.65, 20.6), b: spoken('That one. Look!', 20.8, 21.7), end: 23.2, tm: 99 };
const W1 = spoken('My uncle had a parrot.', 13.2, 14.3), W2 = spoken('Is it nearly lunch?', 13.9, 14.9);
const skyMid = () => (ROOF - 54) / 2, skyHalf = () => (-60 - ROOF - 12) / 2;
const FLY = t => ({ w: lerp(lerp(138, 150, ss(0, 3, t)), 190, ss(21.5, 24, t)), h: lerp(92, skyHalf() * .92, ss(0, 3, t)), x: lerp(0, HALF * .9 + 60, ss(23.6, 25.8, t)), y: lerp(lerp(-140, skyMid(), ss(.6, 2.4, t)), -60, ss(23.6, 25.8, t)), s: lerp(lerp(6.2, 7, ss(.6, 2.4, t)), 9.5, ss(22.6, 25.4, t)), apart: ss(13.5, 16, t) * (1 - ss(17, 18.4, t)), ask: ss(17.1, 18.9, t) * (1 - ss(21.9, 23.3, t)), ay: -4, as: skyHalf() * 1.13 });
/* which bird is nearest to here, then */
const NEAR = {}, nearest = (x, t) => { const k = x + '|' + t + '|' + Math.round(HALF); if (NEAR[k] != null) return NEAR[k]; let b = 0, m = 1e9; for (let i = 0; i < NB; i++) { const p = birdAt(i, t + 20.4, FLY(t)), d = Math.abs(p[0] - x) + Math.abs(p[1] + 150) * .6; if (d < m) { m = d; b = i; } } return NEAR[k] = b; };
const sBirds = {
  name: 'The birds', dur: 25.6, join: true, letter: 'B',
  caps: [[.1, 'So put the book down', 'and turn round.'], [3.4, 'I say a bit. You finish it.', 'We’re both watching the birds, not the words.'], [7.9, 'A tick just means I’m with you.', 'Then it’s gone, and there’s the next bit.'], [12.9, 'It can go wrong, too.', 'If we’re not after the same thing, it flies apart.'], [17, 'So pick something you both want to know.', 'It’s a goal, for now. Then you pick the next one.']],
  draw(t) {
    const col = ss(1.1, 2.6, t), turn = io((t - .75) / .85), down = io((t - .9) / 1.3), T = t + 20.4, F = FLY(t), px = lerp(PX, 66, down), py = lerp(PY, 64, down), shutB = ss(.15, .6, t);
    lit(lerp(1, .45, F.apart), () => flock(T, F));
    /* from what's said, to them */
    const see = (x, y, id, k, a = 1, h = 0) => { const b = birdAt(id, T, F); look([x, y], [lerp(x, b[0], .94), lerp(y, b[1], .94)], k, { c: SUN, w: 2.4, dash: 5, h, a }); };
    [J1, J2].forEach(J => { const a = 1 - ss(J.end, J.end + .3, t); if (t > J.t0 && a > 0) { const g = J.first ? 1 : -1; see(g * 74, -64, nearest(g * 70, J.t0 + 1.8), (t - J.t0 - .5) / .6, a); see(-g * 74, -64, nearest(-g * 70, J.t0 + 2.4), (t - J.b[0].at) / .6, a); } });
    if (t > 13.2 && t < 17) { const a = 1 - ss(16.4, 16.9, t); see(-88, -66, 3, (t - 13.8) / .5, a); see(88, -60, 9, (t - 14.4) / .5, a); }
    tone1(col * lerp(1, .55, F.apart), 1, () => {
      const H = i => [(i ? 1 : -1) * (px - 8), py - 62];
      if (t > 2) { joined(t, { ...J1, heads: [H(0), H(1)] }); joined(t, { ...J2, heads: [H(0), H(1)] }); joined(t, { ...J3, heads: [H(0), H(1)] }); }
      lit(1, () => {
    /* ticks that got away */
    [J1, J2].forEach((J, i) => { const q = t - J.tm; if (q < 0 || q > 2.4) return; const u = clamp((q - .55) / 1.7), e = u * u * (3 - 2 * u), a = [132, -13], b = birdAt(17 + i * 40, T, F), m = ss(.4, .75, q), x = lerp(a[0], b[0], e) + 34 * Math.sin(u * Math.PI), y = lerp(a[1], b[1], e); ctx.globalAlpha = 1 - ss(.93, 1, u); tickBird(x, y, lerp(20, 8, e) * (q < .3 ? back(q / .25) : 1), m, lerp(1, Math.cos(q * 17), m), i ? PLUM : SEA, lerp(0, -.5, m * (1 - u))); ctx.globalAlpha = 1; });
      });
      if (t > 13 && t < 17) { const a = 1 - ss(16.5, 16.9, t); ctx.save(); ctx.globalAlpha *= a; balloon(-92, -40, 148, 54, H(0), { k: back((t - 13.05) / .25), seed: 1820 }); letters(W1, -92, -40, t, { max: 130 }); balloon(92, -32, 136, 54, H(1), { k: back((t - 13.75) / .25), seed: 1822 }); letters(W2, 92, -32, t, { max: 120 }); ctx.restore(); }
      for (const i of [0, 1]) {
        const g = i ? -1 : 1, o = { yaw: g * lerp(11, 180, turn), turn: g * lerp(4, 180, turn), pitch: lerp(-8, 0, turn) }; let to = 180;
        /* looking up at them, across at each other, and off on their own */
        const tog = Math.max(bump(2.5, 3.5, t), bump(5.2, 6.9, t) * .9, bump(9.9, 11.3, t) * .9, bump(17.0, 18.5, t), bump(21.2, 22.2, t) * .7), own = ss(13.3, 13.9, t) * (1 - ss(16.7, 17.2, t)); to = lerp(180, 96, ss(.15, .6, tog)); to = lerp(to, 250, own);
        if (turn > .98) o.yaw = g * to; const S = i ? [J1.b, J2.b, W2, J3.b] : [J1.a, J2.a, W1, J3.a], m = Math.max(...S.map(q => sayingAt(q, t))); o.mouth = m > .12 ? 'o' : own > .5 ? 'flat' : 'smile'; o.open = m; o.nod = m * 2; o.cheeks = col * (1 - own) * .9; o.hands = [[-17, 70], [17, 70]];
        if (i === 1 && t > 20.9 && t < 23.4) { const k = ss(20.9, 21.2, t) * (1 - ss(22.9, 23.3, t)); o.hands = [[-17, 70], [lerp(17, 44, k), lerp(70, -26, k)]]; }
        bust({ x: -g * px, y: py, who: i, t, s: 1, ...o });
      }
      if (shutB < 1) { ctx.save(); ctx.globalAlpha *= 1 - ss(.8, 1, shutB); ctx.restore(); tone1(0, 1, () => book(0, 42 + 190 * shutB * shutB, 1, { sz: 11.6, title: 'Birds', L: [['They go round', 1], ['in a ring.', 1]], draw: () => blobs(50, 34, 30, t, { n: 7, s: .78, sq: .55 }) })); }
      if (t < .8) { const k = 1 - ss(.05, .5, t); if (k > 0) tone1(0, 1, () => { [[0, 4.6, E2, 1700, 150]].concat(RINGS.map((r, i) => [r.who, r.t0, r.S, 1710 + i * 4, [104, 128, 128, 92, 92][i]])).forEach(([who, t0, S, seed, w], i) => { ctx.save(); const b = behind(since6(16.4, i)), cy = b.y; ctx.translate(0, cy); ctx.scale(k, k); ctx.translate(0, -cy); ringPair(16.4, who, t0, S, t0 + .75, since6(16.4, i), seed, w); ctx.restore(); }); }); }
    });
    edge(EDGE + 6 * down);
  },
};

/* ---------- a room you can turn round in ----------
   Metres, with the window in the wall at z = 0 and the bar at the far end. y is up. */
const CAM = { x: 0, y: .95, z: -3.1, th: 0, f: 330, hy: 0 }, NEAR0 = .16;
const rel = (X, Y, Z) => { const dx = X - CAM.x, dz = Z - CAM.z, c = Math.cos(CAM.th), s = Math.sin(CAM.th); return [dx * c - dz * s, Y - CAM.y, dx * s + dz * c]; };
const flat3 = r => [r[0] * CAM.f / r[2], CAM.hy - r[1] * CAM.f / r[2]];
const pj = (X, Y, Z) => { const r = rel(X, Y, Z); return [...flat3(r), r[2]]; };
/* a line through the room, cut off where it passes behind us */
function line3(P, o = {}) { let run = []; const out = () => { if (run.length > 1) ink(o.soft ? samp(run) : run.flatMap((p, i) => i ? dense([run[i - 1], p], Math.max(1, Math.min(40, Math.round(Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]) / 9)))).slice(1) : [p]), { raw: true, w: 2, r: .6, ...o }); run = []; }; for (let i = 0; i < P.length - 1; i++) { let a = rel(...P[i]), b = rel(...P[i + 1]); if (a[2] < NEAR0 && b[2] < NEAR0) { out(); continue; } const cut = (p, q) => { const k = (NEAR0 - p[2]) / (q[2] - p[2]); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k), NEAR0]; }; if (a[2] < NEAR0) { out(); a = cut(a, b); } const last = b[2] < NEAR0; if (last) b = cut(a, b); if (!run.length) run.push(flat3(a)); run.push(flat3(b)); if (last) out(); } out(); }
/* a flat shape in the room */
function face3(P, fill, { dx = 0, dy = 0, a = 1, hide = false } = {}) { const R = P.map(p => rel(...p)), O = []; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length], i1 = p[2] >= NEAR0, i2 = q[2] >= NEAR0; if (i1) O.push(flat3(p)); if (i1 !== i2) { const k = (NEAR0 - p[2]) / (q[2] - p[2]); O.push(flat3([lerp(p[0], q[0], k), lerp(p[1], q[1], k), NEAR0])); } } if (O.length < 3) return null; ctx.save(); ctx.globalAlpha *= a; ctx.translate(dx, dy); ctx.fillStyle = hide ? PAPER : hue(fill); trace(O, true); ctx.fill(); ctx.restore(); return O; }
const outline = (O, o = {}) => { if (!O) return; const P = []; O.forEach((a, i) => { const b = O[(i + 1) % O.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); P.push(...dense([a, b], Math.max(1, Math.min(40, Math.round(d / 8)))).slice(0, -1)); }); ink(P, { raw: true, close: true, w: 2, r: .5, ...o }); };
const RX = 3.4, RZ = 4.9, RH = 2.65, DADO = .95, WIN = { x: 1.5, y0: .85, y1: 2.45, mid: 1.66 };
const WALLC = '#FBE1A8', DADOC = '#2C9A90', FLOORC = '#EFD2B0', ROOFC = '#FFF3D6';
const rect = (a, b, y0, y1) => [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]];
const CORNER = [[-RX, 0], [-RX, RZ], [RX, RZ], [RX, 0]];
function walls(inside) {
  face3([[-RX, 0, 0], [-RX, 0, RZ], [RX, 0, RZ], [RX, 0, 0]], FLOORC); face3([[-RX, RH, 0], [-RX, RH, RZ], [RX, RH, RZ], [RX, RH, 0]], ROOFC);
  const W = [[CORNER[0], CORNER[1]], [CORNER[1], CORNER[2]], [CORNER[2], CORNER[3]]]; if (inside) W.push([CORNER[3], CORNER[0]]);
  for (const [a, b] of W) { face3(rect(a, b, DADO, RH), WALLC); face3(rect(a, b, 0, DADO), DADOC); }
  if (inside) { const w = WIN.x, O = face3(rect([-w, 0], [w, 0], WIN.y0, WIN.y1), PAPER); if (O) { ctx.save(); trace(O, true); ctx.clip(); return O; } }
}
function wallLines(inside) {
  const W = inside ? [...CORNER, CORNER[0]] : CORNER, at = y => W.map(c => [c[0], y, c[1]]);
  line3(at(0), { w: 2.2, seed: 2001 }); line3(at(DADO), { w: 1.6, seed: 2002 }); line3(at(RH), { w: 1.8, seed: 2003 }); CORNER.forEach((c, i) => line3([[c[0], 0, c[1]], [c[0], RH, c[1]]], { w: 1.8, seed: 2004 + i }));
  /* bunting, pictures, the bar */
  const str = (a, b, n, y, sag, s0) => { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([lerp(a[0], b[0], u), y - sag * 4 * u * (1 - u), lerp(a[1], b[1], u)]); } for (let i = 0; i < n; i++) { const u = (i + .5) / n, v = .32 / n, p = u => [lerp(a[0], b[0], u), y - sag * 4 * u * (1 - u), lerp(a[1], b[1], u)], A = p(u - v), B = p(u + v), C = p(u); C[1] -= .2; const o = face3([A, B, C], PAL[(i + s0) % 6], { dx: -1, dy: .8 }); outline(o, { w: 1.3, seed: 2050 + i + s0, r: .3 }); } line3(P, { w: 1.4, seed: 2040 + s0 }); };
  const e = .05; str([-RX + e, .2], [-RX + e, RZ - .2], 11, 2.4, .2, 0); str([-RX + .2, RZ - e], [RX - .2, RZ - e], 15, 2.42, .2, 2); str([RX - e, RZ - .2], [RX - e, .2], 11, 2.4, .2, 4);
  const pic = (a, b, y0, y1, c, s0) => { const o = face3(rect(a, b, y0, y1), c); outline(o, { w: 1.8, seed: s0, r: .4 }); };
  pic([-RX + e, 1.1], [-RX + e, 1.7], 1.3, 1.85, SKY, 2100); pic([-RX + e, 3.1], [-RX + e, 3.55], 1.25, 1.9, ROSE, 2101); pic([RX - e, 1.9], [RX - e, 1.2], 1.25, 1.85, CORAL, 2102); pic([RX - e, 3.7], [RX - e, 3.2], 1.35, 1.95, LEAF, 2103);
  for (const y of [1.35, 1.78]) line3([[-1.5, y, RZ - e], [1.5, y, RZ - e]], { w: 2.2, seed: 2110 + y * 10 });
  for (let i = 0; i < 20; i++) { const x = -1.38 + (i % 10) * .305, y = i < 10 ? 1.35 : 1.78, h = .2 + .1 * hash(i * 7), w = .045 + .03 * hash(i * 3); const o = face3(rect([x - w, RZ - e], [x + w, RZ - e], y, y + h), PAL[(i * 5) % 6], { dx: -.6, dy: .5 }); outline(o, { w: 1.1, seed: 2120 + i, r: .2 }); }
}
function windowIn() { const w = WIN.x, z = .02, R = (x0, x1, y0, y1, s, k = 3.2) => line3([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], { w: k, seed: s }); R(-w, w, WIN.y0, WIN.y1, 2200, 3.6); R(-w + .06, w - .06, WIN.mid, WIN.y1 - .05, 2201, 2); line3([[0, WIN.mid, z], [0, WIN.y1 - .05, z]], { w: 2, seed: 2202 }); line3([[-w - .12, WIN.y0, .1], [w + .12, WIN.y0, .1]], { w: 4, seed: 2203 }); }
/* a round table with a cloth on it */
function table3(x, z, r, c, seed) { const top = .74, n = 22, T = [], B = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; T.push(pj(x + Math.cos(a) * r, top, z + Math.sin(a) * r)); B.push(pj(x + Math.cos(a) * r * 1.07, .3 + .03 * Math.sin(a * 7 + seed), z + Math.sin(a) * r * 1.07)); } if (Math.min(...T.map(p => p[2])) < NEAR0 * 1.5) return; const mx = T.reduce((q, p) => q + p[1], 0) / n, front = T.map((p, i) => [p, B[i]]).filter(q => q[0][1] >= mx - .5).sort((q, w) => q[0][0] - w[0][0]), up = front.map(q => q[0]), low = front.map(q => q[1]).reverse();
  form([...up.map(p => [p[0], p[1]]), ...low.map(p => [p[0], p[1]])], { raw: true, fill: c, seed, w: 2.2 }); for (const u of [.24, .5, .74]) { const a = up[Math.round(u * (up.length - 1))], b = low[Math.round((1 - u) * (low.length - 1))]; if (a && b) ink([[a[0], a[1] + 4], [lerp(a[0], b[0], .6), lerp(a[1], b[1], .85)]], { w: 1.2, seed: seed + 5 + u * 9 }); }
  form(samp(T.map(p => [p[0], p[1]]), true, 5), { raw: true, seed: seed + 1, w: 2.2 }); }
/* something small standing on a table */
function glass3(x, y, z, c, seed, tilt = 0) { const p = pj(x, y, z); if (p[2] < .4) return; const k = CAM.f / p[2], w = .042 * k, h = .15 * k; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(tilt); form([[-w, -h], [w, -h], [w * .78, 0], [-w * .78, 0]], { raw: true, seed, w: 1.7 }); ctx.fillStyle = hue(c); ctx.beginPath(); ctx.moveTo(-w * .9, -h * .68); ctx.lineTo(w * .9, -h * .68); ctx.lineTo(w * .74, -1); ctx.lineTo(-w * .74, -1); ctx.fill(); ink([[-w, -h], [w, -h], [w * .78, 0], [-w * .78, 0]], { raw: true, close: true, seed, w: 1.7, r: .3 }); ctx.restore(); }
function lamp3(x, y, z, t, seed) { const sw = Math.sin(t * 1.3 + seed) * .03, a = pj(x, RH, z), b = pj(x + sw, y, z); if (b[2] < .5 || a[2] < .5) return; const k = CAM.f / b[2]; ctx.save(); ctx.globalAlpha *= .5 * LIFE * ss(.8, 1.5, b[2]); ctx.fillStyle = '#FFD978'; ctx.beginPath(); ctx.arc(b[0], b[1] + .06 * k, .42 * k, 0, TAU); ctx.fill(); ctx.restore(); const top = Math.max(a[1], CAM.z < -.22 ? -1e9 : ROOF + 2); if (b[1] - .1 * k - top > 4) ink([[lerp(b[0], a[0], .5), top], [b[0], b[1] - .1 * k]], { w: 1.6, seed }); form(samp([[b[0] - .05 * k, b[1] - .12 * k], [b[0] + .05 * k, b[1] - .12 * k], [b[0] + .19 * k, b[1] + .05 * k], [b[0], b[1] + .075 * k], [b[0] - .19 * k, b[1] + .05 * k]], true), { fill: SUN, seed: seed + 1, w: 2, raw: true }); }
/* somebody in the room. face: the way they're facing, in degrees round from the far wall; h: how high their shoulders are */
function who3(o) { const r = rel(o.x, o.h ?? .92, o.z); if (r[2] < .42) return; const p = flat3(r), k = CAM.f / r[2], b = Math.atan2(CAM.x - o.x, CAM.z - o.z) / RAD, yw = span(b - o.face), st = STEP; STEP = k * .0086 < .6 ? 1.9 : 1; bust({ ...o, x: p[0], y: p[1], s: k * .0086, yaw: span(yw + (o.turnHead || 0)), turn: span(yw * .999), w: o.w || (k * .0086 < .6 ? 2 : 2.5) }); STEP = st; }
const placed = [];
const put3 = (x, z, f) => placed.push([rel(x, 0, z)[2], f]);
function drawPlaced() { placed.sort((a, b) => b[0] - a[0]).forEach(p => { if (p[0] > .1) p[1](); }); placed.length = 0; }
const toward = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD;
/* the three tables, and where two people sit at each so that they face the middle of the room */
const SEAT = (c, to) => { const a = toward(c, to) * RAD, dx = Math.sin(a), dz = Math.cos(a), px = dz, pz = -dx; return { face: a / RAD, a: [c[0] + px * .47 - dx * .12, c[1] + pz * .47 - dz * .12], b: [c[0] - px * .47 - dx * .12, c[1] - pz * .47 - dz * .12], t: [c[0] + dx * .5, c[1] + dz * .5] }; };
const T0 = SEAT([0, .55], [0, 3]), T1 = SEAT([1.85, 2.75], [-.7, 1.5]), T2 = SEAT([-1.85, 2.9], [.7, 1.6]);
/* everybody who was there already. o: what each pair is doing at this moment */
/* the tune in there has a beat every .5625 seconds, and one of them falls 12.5 seconds after we get to the window. Left spoon on the beat, right spoon on the way to the next */
const BEAT = .5625, onBeat = (t, late = 0) => { const u = (t - 12.5 - late) / BEAT; return (u - Math.round(u)) * BEAT; };
function company(t, o = {}) {
  const beat = Math.cos((t - 12.5) / BEAT * Math.PI), hit = i => Math.exp(-Math.pow(onBeat(t, i ? .382 : 0) / .075, 2)), drum = i => [i ? 31 : -31, 32 + 11 * hit(i)];
  /* two wooden spoons, in front of everything else of hers */
  const spoons = () => { for (const i of [0, 1]) { const g = i ? 1 : -1, [hx, hy] = drum(i), q = hit(i), e = [hx - g * (17 + 5 * q), hy - 27 + 38 * q], dx = e[0] - hx, dy = e[1] - hy, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l, h0 = [hx - dx / l * 9, hy - dy / l * 9]; form([[h0[0] + px * 1.9, h0[1] + py * 1.9], [e[0] + px * 1.9, e[1] + py * 1.9], [e[0] + dx / l * 4 + px * 6, e[1] + dy / l * 4 + py * 6], [e[0] + dx / l * 13 + px * 4.6, e[1] + dy / l * 13 + py * 4.6], [e[0] + dx / l * 16, e[1] + dy / l * 16], [e[0] + dx / l * 13 - px * 4.6, e[1] + dy / l * 13 - py * 4.6], [e[0] + dx / l * 4 - px * 6, e[1] + dy / l * 4 - py * 6], [e[0] - px * 1.9, e[1] - py * 1.9], [h0[0] - px * 1.9, h0[1] - py * 1.9]], { raw: true, fill: '#D69A55', seed: 2300 + i, w: 2 }); form(ring(hx, hy, 6.8, 6.4, 9), { seed: 2304 + i, w: 2.3 }); } };
  const note = (x, y, a, n) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; form(ring(x, y, 4.2, 3.3, 8), { solid: true, seed: 830 + n }); ink([[x + 3.4, y - 1], [x + 4.2, y - 17]], { w: 1.8, seed: 831 + n }); if (n !== 1) ink([[x + 4.2, y - 17], [x + 9, y - 12], [x + 8, y - 8]], { w: 2, seed: 833 + n }); ctx.restore(); };
  const a = T1, j = o.one || {}; /* she drums, he laughs */
  put3(a.a[0], a.a[1], () => who3({ x: a.a[0], z: a.a[1], who: 4, face: a.face, t, hands: [drum(0), drum(1)], over: () => { spoons(); for (const n of [0, 1, 2]) { const u = (t * .45 + n / 3) % 1; note(-44 - 10 * Math.sin(u * 5 + n * 2), -34 - u * 46, bump(0, 1, u), n); } }, mouth: 'grin', nod: Math.abs(beat) * 2, turnHead: 14, cheeks: LIFE, ...j.a }));
  put3(a.b[0], a.b[1], () => who3({ x: a.b[0], z: a.b[1], who: 8, face: a.face, t, mouth: 'smile', nod: 1.6 * Math.abs(beat), turnHead: -22, cheeks: LIFE, hands: [[-16, 60], [16, 58]], ...j.b }));
  put3(a.t[0], a.t[1], () => { table3(a.t[0], a.t[1], .56, ROSE, 2310); glass3(a.t[0] - .2, .74, a.t[1] + .22, SUN, 2315, beat * .05); glass3(a.t[0] + .3, .74, a.t[1] - .18, SUN, 2317, -beat * .05); });
  const b = T2, q = o.two || {};
  put3(b.a[0], b.a[1], () => who3({ x: b.a[0], z: b.a[1], who: 2, face: b.face, t, turnHead: 26, mouth: 'smile', cheeks: LIFE, hands: [[-16, 60], [16, 58]], ...q.a }));
  put3(b.b[0], b.b[1], () => who3({ x: b.b[0], z: b.b[1], h: .8, who: 3, face: b.face, t, shut: 1, tilt: .42, nod: 9 + 1.6 * Math.sin(t * 2), mouth: 'o', open: .25 + .2 * Math.sin(t * 2), turnHead: -8, hands: [[-20, 44], [20, 46]], lean: .06, ...q.b }));
  put3(b.t[0], b.t[1], () => { table3(b.t[0], b.t[1], .56, SKY, 2320); glass3(b.t[0] + .25, .74, b.t[1] + .2, CORAL, 2325); });
  /* and the rest of them */
  const sway = i => Math.sin((t - 12.5) / BEAT * Math.PI / 2 + i * 1.7), up = i => ({ legs: 1, h: 1.22, step: 7 * Math.max(0, sway(i)), cheeks: LIFE });
  put3(-.1, 4.55, () => who3({ x: -.1, z: 4.55, who: 5, face: 180, t, h: 1.24, mouth: 'smile', turnHead: 18 * sway(3), hands: [[-24, 44], [22, 40 + 4 * sway(1)]] }));
  put3(0, 4.25, () => { const y = 1.05; const o1 = face3(rect([-1.45, 4.3], [1.45, 4.3], 0, y), PLUM); outline(o1, { w: 2, seed: 2330 }); line3([[-1.55, y, 4.24], [1.55, y, 4.24]], { w: 4.2, seed: 2331 }); for (const x of [-.9, -.3, .3, .9]) line3([[x, .12, 4.3], [x, y - .1, 4.3]], { w: 1.2, seed: 2332 + x * 9 }); glass3(.55, y, 4.3, SUN, 2335); glass3(.75, y, 4.3, CORAL, 2336); });
  put3(.75, 3.75, () => who3({ x: .75, z: 3.75, who: 6, face: -70, t, ...up(0), mouth: 'o', open: .3 + .3 * Math.abs(Math.sin(t * 5)), hands: [[-22, 46], [26, 30 + 8 * sway(2)]] }));
  put3(-.55, 3.8, () => who3({ x: -.55, z: 3.8, who: 7, face: 70, t, ...up(1), mouth: 'grin', hands: [[-26, 34 + 6 * sway(0)], [20, 52]] }));
  put3(2.65, 1.25, () => who3({ x: 2.65, z: 1.25, who: 9, face: -60, t, ...up(2), mouth: 'grin', hands: [[-32, 20 + 6 * sway(4)], [32, 18 - 6 * sway(4)]] }));
  put3(2.0, .75, () => who3({ x: 2.0, z: .75, who: 10, face: 55, t, legs: 1, h: .82 + .07 * Math.abs(Math.sin((t - 12.5) / BEAT * Math.PI)), mouth: 'grin', cheeks: LIFE, hands: [[-32, 14 + 8 * sway(1)], [32, 12 - 8 * sway(1)]] }));
  put3(-2.7, 1.15, () => who3({ x: -2.7, z: 1.15, who: 11, face: 75, t, ...up(5), mouth: 'smile', hands: [[-20, 50], [26, 26 + 5 * sway(2)]], hold: [null, (x, y) => { form([[x - 5, y - 20], [x + 5, y - 20], [x + 4, y - 4], [x - 4, y - 4]], { raw: true, fill: SUN, seed: 2340, w: 1.8 }); }] }));
  lampsAt(t);
}
const lampsAt = t => { [[1.5, 2.05, 2.3], [-1.5, 2.05, 2.4], [0, 2.1, 1.3], [0, 2.1, 3.5]].forEach((l, i) => put3(l[0], l[2], () => lamp3(l[0], l[1], l[2], t, 2350 + i * 3))); };

/* ---------- 8 and 9. through the window, and in ----------
   One clock for both: W is how long since we got to the window. */
const SASH = W => io((W - 9.75) / .8), HOP = i => 10.75 + i * .22;
const camF = keys([[0, 749], [10.9, 749], [11.75, 420], [12.3, 330], [60, 330]]), camZ = keys([[0, -7], [10.9, -7], [11.7, -2.3], [12.3, .7], [13.1, 2.45], [13.7, 2.9], [17, 2.9], [17.9, 1.5], [21.5, 1.5], [22.4, 1.6], [26, 1.6], [26.9, 2.9], [60, 2.9]]), camX = keys([[0, 0], [17, 0], [17.9, -.7], [21.5, -.7], [22.4, .7], [26, .7], [26.9, 0], [60, 0]]), camY = keys([[0, .8], [10.9, .8], [12.3, 1.3], [13.7, 1.2], [60, 1.2]]), camHY = keys([[0, 0], [10.9, 0], [12.6, -25], [60, -25]]);
const camTH = W => { let a = lerp(0, -180, io((W - 12.1) / 1.5)); a = lerp(a, -297, io((W - 17) / .95)); a = lerp(a, -422, io((W - 21.5) / .95)); return lerp(a, -540, io((W - 26) / .95)); };
const Q1 = spoken('Is she drumming?', 14.7, 15.6), Q2 = spoken('Look, he’s asleep!', 18.6, 19.6), Q3 = spoken('Those two came in by the window.', 23, 24.7), Q4 = spoken('And who’s that?', 27.7, 28.5);
function us(W, t) {
  /* the two of them: outside, over the sill, and sat down */
  return [0, 1].map(i => { const g = i ? 1 : -1, s = g < 0 ? T0.b : T0.a, u = clamp((W - HOP(i)) / .8), e = io(u), x = lerp(g * .5, s[0], e), z = lerp(-.45, s[1], e), h = lerp(.45, .92, e) + .66 * Math.sin(Math.PI * u) * (1 - .3 * u), inn = W > 12.5; const o = { x, z, h, who: i, face: 0, t, cheeks: ss(5.4, 6.6, W) };
    const S = inn ? (i ? Q1 : Q4) : null, m = S ? sayingAt(S, W) : 0, toLeft = ss(14.5, 14.9, W) * (1 - ss(16.9, 17.2, W)), at = W > 26.5;
    o.mouth = m > .12 ? 'o' : inn ? 'grin' : 'smile'; o.open = m; if (inn) { o.turnHead = at ? 0 : lerp(i ? 20 : -20, -62, toLeft) * 1; o.nod = m * 2 + (at && W > 28.6 ? 2 * Math.abs(Math.sin(W * 8 + i)) : 0); if (at && W > 28.8) { o.mouth = 'grin'; o.happy = Math.sin(W * 3 + i) > .2; } }
    o.hands = u > .02 && u < 1 ? [[-30, 20], [30, 20]] : inn ? [[-16, 60], [16, 60]] : [[-18, 62], [18, 62]];
    if (inn && i === 1 && toLeft > 0) o.hands = [[-16, 60], [lerp(16, -52, toLeft), lerp(60, 14, toLeft)]];
    if (inn && i === 0 && at) { const k = ss(27.5, 27.9, W) * (1 - ss(28.9, 29.3, W)); if (k > 0) o.hands = [[lerp(-16, -6, k), lerp(60, 40, k)], [16, 60]]; }
    if (at && W > 29) { const k = ss(29.1, 29.38, W) * (1 - .12 * ss(29.5, 29.8, W) * Math.abs(Math.sin(W * 4))), met = Math.exp(-Math.pow((W - 29.38) / .09, 2)) * 5.5, hx = lerp(16, 44, k) + met, hy = lerp(60, 2, k); o.hands = i ? [[-16, 60], [hx, hy]] : [[-hx, hy], [16, 60]]; o.bend = [i ? 1 : -1, i ? 1 : -1]; const mug = (x, y) => form([[x - 6, y - 26], [x + 6, y - 26], [x + 4.6, y - 3], [x - 4.6, y - 3]], { raw: true, fill: i ? CORAL : SUN, seed: 2360 + i, w: 1.9 }); o.hold = i ? [null, mug] : [mug, null]; }
    if (!inn && u <= .02) { const up = ss(9.7, 9.95, W) * (1 - ss(10.5, 10.7, W)); if (up > 0) o.hands = [[lerp(-18, -22, up), lerp(62, lerp(14, -62, SASH(W)), up)], [lerp(18, 22, up), lerp(62, lerp(14, -62, SASH(W)), up)]]; }
    return o; });
}
function inRoom(W) {
  CAM.x = camX(W); CAM.y = camY(W); CAM.z = camZ(W); CAM.th = camTH(W) * RAD; CAM.hy = camHY(W); CAM.f = camF(W);
  const out = CAM.z < -.22, byBook = W < 5.3, tt = byBook ? Math.floor(W * 3) / 3 : W, life = W < 5.3 ? 0 : lerp(0, lerp(.72, 1, ss(9.8, 10.6, W)), ss(5.4, 6.7, W)), pair = us(W, W), say = (o, text, S, { dx = 0, w = 140, h = 54, up = 1, t0 }) => { const p = pj(o.x, o.h, o.z); if (p[2] < .5) return; const k = CAM.f / p[2] * .0086, hx = p[0], hy = p[1] - 62 * k, a = 1 - ss(S[S.length - 1].at + 1.5, S[S.length - 1].at + 1.75, W); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; balloon(hx + dx, hy - 50, w, h, [hx + Math.sign(dx || 1) * 4, hy - 4], { k: back((W - t0) / .25), seed: 2400 + Math.round(t0) }); letters(S, hx + dx, hy - 50, W, { max: w - 18 }); ctx.restore(); };
  tone1(life, 1, () => {
    const one = { b: { mouth: sayingAt(Q2, W) > .12 ? 'o' : 'grin', open: sayingAt(Q2, W), turnHead: lerp(-22, 50, ss(18.3, 18.7, W) * (1 - ss(20.6, 21, W))) } }, two = { a: { mouth: sayingAt(Q3, W) > .12 ? 'o' : 'smile', open: sayingAt(Q3, W) * .7, turnHead: lerp(26, W > 22 ? 58 : 26, ss(22.9, 23.3, W)) } };
    if (W > 18.3 && W < 21.2) { const k = ss(18.3, 18.7, W) * (1 - ss(20.6, 21, W)); one.b.hands = [[lerp(-16, -50, k), lerp(60, 14, k)], [16, 58]]; }
    if (W > 22.9 && W < 25.9) { const k = ss(22.9, 23.3, W); two.a.hands = [[lerp(-16, -48, k), lerp(60, 18, k)], [16, 58]]; }
    const scene = () => { const o = out ? walls(0) : walls(1); if (o) { lit(1, () => flock(W + 30, { w: 90, h: 40, x: 0, y: -90, s: 3.6 })); ctx.restore(); } wallLines(!out); if (!out) windowIn(); company(tt, { one, two });
      if (!out || W > HOP(0)) pair.forEach((p, i) => { if (!out || W > HOP(i) + .42) put3(p.x, p.z, () => who3(p)); });
      put3(T0.t[0], T0.t[1], () => { table3(T0.t[0], T0.t[1], .56, LEAF, 2370); if (W < 29.15) { glass3(T0.t[0] - .3, .74, T0.t[1] + .1, SUN, 2375); glass3(T0.t[0] + .28, .74, T0.t[1] + .16, CORAL, 2377); } }); drawPlaced(); };
    if (!out) scene();
    else {
      /* what there is of it, through the window */
      const w = WIN.x, q = (x, y) => pj(x, y, 0), O = [q(-w, WIN.y0), q(w, WIN.y0), q(w, WIN.y1), q(-w, WIN.y1)]; ctx.save(); trace(O, true); ctx.clip(); ctx.fillStyle = PAPER; ctx.fill(); scene();
      const up = SASH(W) * (WIN.y1 - WIN.mid - .03), pane3 = (y0, y1) => { const a = q(-w, y0), b = q(w, y1); ctx.fillStyle = 'rgba(206,228,228,.34)'; ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); ctx.save(); ctx.beginPath(); ctx.rect(a[0], b[1], b[0] - a[0], a[1] - b[1]); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, ww] of [[-.62, 26], [-.44, 9], [.3, 22]]) { const X = lerp(a[0], b[0], (x + 1) / 2); ctx.beginPath(); ctx.moveTo(X + 60, b[1]); ctx.lineTo(X + 60 + ww, b[1]); ctx.lineTo(X - 50 + ww, a[1]); ctx.lineTo(X - 50, a[1]); ctx.fill(); } ctx.restore(); };
      pane3(WIN.mid, WIN.y1); pane3(WIN.y0 + up, WIN.mid + up); ctx.restore();
      const k = CAM.f / -CAM.z, L = (a, b, o) => ink(dense([a, b], 24), { raw: true, r: .6, ...o }), rectq = (x0, y0, x1, y1, o) => { const A = q(x0, y0), B = q(x1, y0), C = q(x1, y1), D = q(x0, y1); outline([A, B, C, D], o); };
      tone1(0, 1, () => {
        /* the front of the place */
        rectq(-w, WIN.mid - .02, w, WIN.y1, { w: 2.6, seed: 2410 }); L(q(0, WIN.mid), q(0, WIN.y1), { w: 2, seed: 2411 }); rectq(-w + .02, WIN.y0 + up, w - .02, WIN.mid + .03 + up, { w: 3, seed: 2412 }); L(q(0, WIN.y0 + up), q(0, WIN.mid + up), { w: 2, seed: 2413 }); rectq(-w - .09, WIN.y0 - .02, w + .09, WIN.y1 + .07, { w: 3.4, seed: 2414 });
        form([q(-w - .2, WIN.y0 - .02), q(w + .2, WIN.y0 - .02), q(w + .22, WIN.y0 - .12), q(-w - .22, WIN.y0 - .12)].map(p => [p[0], p[1]]), { raw: true, seed: 2415, w: 2.4 });
        form([q(-1.05, 2.57), q(1.05, 2.57), q(1.05, 2.88), q(-1.05, 2.88)].map(p => [p[0], p[1]]), { raw: true, solid: true, seed: 2416 }); const c = q(0, 2.725); ctx.save(); ctx.fillStyle = PAPER; ctx.font = hand(.235 * k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('The Flock', c[0], c[1] + 1); ctx.restore();
        for (let i = 0; i < 26; i++) { const x = lerp(-HALF / k, HALF / k, hash(i * 13 + 2)), y = lerp(-.4, 3.2, hash(i * 29 + 5)); if (Math.abs(x) < w + .32 && y > WIN.y0 - .3 && y < 3.05) continue; const p = q(x, y), bw = .2 * k, bh = .075 * k; if (p[1] < ROOF + 6) continue; ink([[p[0], p[1]], [p[0] + bw, p[1]]], { w: 1.3, seed: 2420 + i }); if (i % 2) ink([[p[0] + bw, p[1]], [p[0] + bw, p[1] + bh]], { w: 1.3, seed: 2450 + i }); }
      });
      tone1(life, 1, () => pair.forEach((p, i) => { if (W <= HOP(i) + .42) who3(p); }));
      /* the book they brought with them */
      const d = clamp((W - 5.15) / .7); if (d < 1) { const y = 46 + d * d * 260; tone1(0, 1, () => { ctx.save(); ctx.translate(0, y); ctx.rotate(d * .35); form([[-58, -4], [-2, 3], [0, 3], [2, 3], [58, -4], [60, 70], [2, 78], [-2, 78], [-60, 70]], { raw: true, solid: true, seed: 2480 }); ctx.fillStyle = PAPER; ctx.font = hand(15); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('People', 30, 30); ink([[0, 4], [0, 77]], { w: 1.4, c: PAPER, seed: 2481 }); ink([[10, 44], [50, 42]], { w: 1.4, c: PAPER, seed: 2482 }); ctx.restore(); }); }
    }
    /* what they say about each other */
    if (!out) { const p3 = (s, h = .92) => ({ x: s[0], z: s[1], h }); if (W > 14.55 && W < 17.3) say(pair[1], '', Q1, { dx: 30, w: 120, t0: 14.55 }); if (W > 18.45 && W < 21.8) say(p3(T1.b), '', Q2, { dx: -24, w: 132, t0: 18.45 }); if (W > 22.85 && W < 26.5) say(p3(T2.a), '', Q3, { dx: 30, w: 182, t0: 22.85 }); if (W > 27.55) say(pair[0], '', Q4, { dx: -28, w: 128, t0: 27.55 });
      if (W > 21.6 && W < 26.9) { const p = pj(T2.b[0], 1.35, T2.b[1]); if (p[2] > .5) for (let i = 0; i < 3; i++) { const u = (W * .4 + i / 3) % 1; mark('z', p[0] + 20 + 30 * u, p[1] - 6 - 46 * u, bump(0, 1, u), 13 + 11 * u); } }
      const sp = Math.abs(camTH(W + .03) - camTH(W - .03)) / .06; if (sp > 60) for (let i = 0; i < 12; i++) { const y = lerp(-250, 110, hash(i * 7 + BOIL)), x = lerp(-HALF, HALF, hash(i * 3 + BOIL * 5)), l = clamp(sp / 260) * (50 + 60 * hash(i)); ink([[x - l, y], [x + l, y + 1]], { w: 2, c: PAPER, seed: 2490 + i }); }
      bits(W - 29.2, 0, -40, 44, 7); }
  });
}
const sWindow = {
  name: 'At the window', dur: 10.9, letters: [[0, 'C'], [5.3, 'B']],
  caps: [[.2, 'Now it’s people.', 'By the book, they’re a noise behind a window.'], [5.1, 'Put the book down, and there’s colour.', 'You’re still outside, though.'], [9.3, 'So lose the glass.', '']],
  draw(t) { inRoom(t); },
};
const IN = 10.9;
const sRoom = {
  name: 'In the room', dur: 20.9, join: true, letter: 'A',
  caps: [[.1, 'And you’re in it.', 'Nobody’s marking anybody.'], [5.9, 'They’re talking about them,', ''], [10.5, 'who are talking about them,', ''], [15, 'who are talking about you.', '']],
  draw(t) { inRoom(IN + t); },
};

/* ---------- 10. all of it at once ---------- */
const Z0 = () => clamp(HALF / 300, .58, .66), FEET = -190, SPACE = 28, FAR = 200, PS = 1.3, BALL = { k1: 4.5, k2: 7.9, k3: 11.3, out: 14.7 };
/* the goal, with the room in it */
function roomGoal(t, cheer) {
  const x0 = FAR - 90, x1 = FAR + 90, H = 178;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, -H, x1 - x0, H); ctx.clip(); const R = (x, y, w, h, c) => { ctx.fillStyle = hue(c); ctx.fillRect(x, y, w, h); };
  R(x0, -H, 180, H, WALLC); R(x0, -74, 180, 64, DADOC); R(x0, -12, 180, 14, FLOORC); ink([[x0, -74], [x1, -74]], { w: 1.8, seed: 2501 });
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = lerp(x0, x1, u), y = -H + 5 + 9 * 4 * u * (1 - u), O = [[x - 7, y], [x + 7, y], [x, y + 14]]; ctx.fillStyle = hue(PAL[i % 6]); trace(O, true); ctx.fill(); ink(O, { w: 1.3, close: true, raw: true, seed: 2510 + i }); }
  ctx.fillStyle = 'rgba(255,217,120,.55)'; ctx.beginPath(); ctx.arc(FAR, -132, 34, 0, TAU); ctx.fill(); ink([[FAR, -H], [FAR, -142]], { w: 1.8, seed: 2520 }); form(samp([[FAR - 5, -142], [FAR + 5, -142], [FAR + 18, -127], [FAR, -124], [FAR - 18, -127]], true), { fill: SUN, seed: 2521, raw: true, w: 2.4 });
  const P = [[-64, 8, 1, 2], [64, 4, -1, 1], [-34, 7, 1, 0], [35, 2, -1, 3], [-1, 0, .3, 4]];
  P.forEach(([dx, who, d, ph], i) => { const hp = (3 + 9 * cheer) * Math.abs(Math.sin(t * lerp(3, 7.5, cheer) + ph)), w = Math.sin(t * 7 + ph) * 3, one = i === 2 || i === 4 ? 1 : 0; little({ x: FAR + dx, y: -1, who, big: 1, d: d < 0 ? -1 : 1, yaw: d * 34 * (1 - ss(BALL.out, BALL.out + .7, t)), s: 1, t: t + i, up: hp, foot: [[6, hp, 0], [-6, hp * .8, 0]], wide: 1, face: d * .3, elbow: [1, -1], hand: (d < 0 ? [[-26 - w, -82 - hp], [26 - w, -82 - hp]] : [[26 + w, -82 - hp], [-26 + w, -82 - hp]]), mouth: 'grin', cheeks: 1, w: 2.1 }); });
  ctx.restore();
  ink([[x0, 1], [x0, -H]], { w: 5, seed: 2530 }); ink([[x0 - 2, -H], [x1 + 2, -H]], { w: 5, seed: 2531 }); ink([[x1, -H], [x1, 1]], { w: 5, seed: 2532 });
}
function ballL(t) {
  const a = [FEET - 26, -8], b = [FEET + 26, -8], c = [SPACE + 14, -8], g = [FAR + 2, -64];
  if (t < BALL.k1) return a; if (t < BALL.k2) { const u = clamp((t - BALL.k1) / .6); return [lerp(a[0], b[0], 1 - Math.pow(1 - u, 1.35)), -8 - 4 * Math.sin(Math.PI * u)]; }
  if (t < BALL.k3) return ahead(t, BALL.k2, BALL.k2 + .95, BALL.k2 + 1.35, b[0], SPACE, SPACE + 14, 120); const u = clamp((t - BALL.k3) / .9); return arc(u, c, g, 58);
}
const lastZ = t => lerp(1.55, Z0(), io((t - .1) / 2.1)), lastX = t => lerp(FAR, 4, io((t - .1) / 2.1));
const sLast = {
  name: 'So was it a good pass?', dur: 20, letters: [[4.1, 'C'], [7.5, 'B'], [10.9, 'A']],
  caps: [[.2, 'So was it a good pass?', 'It depends what you check it with.'], [4.1, 'Your feet, or the book.', 'What we know already.'], [7.5, 'The space, or the birds.', 'What’s happening, and what’s coming.'], [10.9, 'The goal, or the room.', 'Where we’d all love to be.'], [14.8, 'So where are you looking?', '']],
  draw(t) {
    const z = lastZ(t), cx = lastX(t), B = ballL(t), T = t + 46, you = ss(15, 15.8, t), cheer = ss(12.1, 12.4, t) * (1 - .5 * ss(14, 15, t)), away = t >= BALL.out;
    ctx.save(); ctx.scale(z, z); ctx.translate(-cx, 0); ground(cx, { half: HALF / z + 4 });
    /* what we'd love: the far end */
    tone1(1, 1, () => { roomGoal(t, cheer); if (t > BALL.k3 + .55 && !away) { const u = clamp((t - BALL.k3 - .9) / .35), q = t < BALL.k3 + .9 ? B : [B[0], lerp(-64, -8, u * u)]; ball(q[0], q[1], q[0] / 8, { r: 7 }); } bits(t - 12.15, FAR, -80, 30, 3); });
    /* what's happening: the space, and the birds over it */
    flock(T, { w: lerp(120, 176, ss(0, 3, t)), h: 66, x: -6, y: -292, s: 8.6, roof: ROOF / z });
    tone1(1, 1, () => {
      spot(SPACE + 6, 0, ss(2.6, 3, t) * (t < 9.2 ? 1 : 1 - ss(9.2, 9.4, t) * .0));
      const X1 = keys([[0, SPACE - 74], [7.9, SPACE - 74], [9.25, SPACE - 8], [60, SPACE - 8]]), lookUp = t < 7.8 || t > 9.6 && t < 11, up = [SPACE + 30, -300];
      actor(1, X1, t, { s: PS, big: 1, off: 20, kicks: [BALL.k3], look: lookUp ? up : B, t, yaw: lookUp ? 50 : undefined, pitch: lookUp && !you ? 26 : 0, mouth: t > 9 ? 'grin' : 'smile', cheeks: 1, ...(you > 0 ? { yaw: lerp(62, 0, you), face: lerp(1, .05, you) } : {}) });
    });
    /* what we know: feet, and a book */
    tone1(0, 1, () => {
      const ck = t > 2 && t < 7.6; ctx.save(); ctx.translate(FEET, 15); ctx.scale(.4, .4); form([[-104, 16], [-96, -14], [-4, -6], [4, -6], [96, -14], [104, 16], [4, 26], [-4, 26]], { raw: true, solid: true, seed: 2540 }); for (const g of [-1, 1]) { form([[0, -4], [g * 30, -18], [g * 70, -19], [g * 92, -14], [g * 99, 10], [g * 60, 6], [g * 26, 8], [0, 20]], { raw: true, seed: 2541 + g, w: 5 }); for (let i = 0; i < 3; i++) ink([[g * 20, -9 + i * 6], [g * 80, -11 + i * 6]], { w: 4, seed: 2543 + i + g * 4 }); } ctx.restore();
      actor(0, () => FEET - 46, t, { s: PS, big: 1, kicks: [BALL.k1], look: [FEET, 20], yaw: lerp(50, 0, you), pitch: -16 * (1 - you), t, mouth: 'smile', face: lerp(1, .05, you) });
      actor(1, () => FEET + 46, t, { s: PS, big: 1, d: -1, kicks: [], face: lerp(-1, -.05, you), yaw: lerp(-50, 0, you), pitch: -16 * (1 - you), look: [FEET, 20], t, mouth: 'smile', foot: t > BALL.k1 + .4 && t < BALL.k2 - .25 ? [[-13, 11 * ss(BALL.k1 + .4, BALL.k1 + .6, t), .28], null] : t > BALL.k2 - .2 && t < BALL.k2 + .4 ? [[lerp(-14, 16, ss(BALL.k2 - .2, BALL.k2 + .1, t)), 9, 0], null] : undefined });
      tickOff(FEET + 36, 48, 26, (t - 5.2) / .35, { w: 5 });
    });
    if (t < BALL.k3 + .55) ball(B[0], B[1], B[0] / 8); burst(SPACE, 0, (t - BALL.k2 - .95) / .3, 4, 9, 18); burst(FAR, -66, (t - BALL.k3 - .9) / .4, 8, 12, 30, SUN, -Math.PI, Math.PI);
    const S = 42; mark('N', FEET - 6, 53, (t - 5.4) / .35, S); mark('N+', SPACE + 6, 42, (t - 9.4) / .35, S); mark('N++', FAR, 42, (t - 12.5) / .35, S);
    ctx.restore();
    /* and out it comes, to you */
    if (away) { const P = [[BALL.out, (FAR - 4) * z, -40 * z, 7 * z], [15.5, 62, 44, 12], [16.05, 18, 62, 17.5], [16.4, 0, 74, 21]], H = [84, 30, 8]; let i = 0; while (i < 2 && t > P[i + 1][0]) i++; const q = clamp((t - P[i][0]) / (P[i + 1][0] - P[i][0])), p = P[i], n = P[i + 1], b = arc(q, [p[1], p[2]], [n[1], n[2]], H[i]), r = lerp(p[3], n[3], q), k = r / 21;
      ctx.save(); ctx.globalAlpha = .13 * clamp(k * 1.4); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(b[0], (t < 16.4 ? lerp(p[2], n[2], q) : 74) + 21 * k, 21 * k, 4.5 * k, 0, 0, TAU); ctx.fill(); ctx.restore(); ball(b[0], b[1], Math.min(t, 16.4) * 2 + b[0] / 14, { r });
      if (t > 16.6) { const u = ((t - 16.6) % 2.2) / 2.2; ctx.save(); ctx.globalAlpha = .9 * (1 - u); ink(ring(0, 74, 24 + 15 * u, 24 + 15 * u, 18), { w: 1.8, dash: 5, close: true, c: SUN, seed: 960 }); ctx.restore(); } }
  },
};

const FILM = [sOpen, sFeet, sAhead, sGoal, sBook, sBlobs, sBirds, sWindow, sRoom, sLast];
/* what's drawn and what's said at each line, for anybody who can't see it */
[
  ['Two small people in ink, and a ball that drops at one person’s feet.'],
  ['They pass it to each other’s feet and a red pen ticks each pass.', 'The next pass goes over her head and lands behind her. She shrugs, and the red pen gives it a cross.'],
  ['The film runs backwards to the kick. This time she’s running, the ball lands in exactly the same place as she gets there, and it’s ticked. Colour comes into the picture.', 'Running along, they pass ahead of each other. Then one pass goes to where he was, lands behind him, and gets a cross.'],
  ['He plays it out to somebody on the near side. A red question mark hangs over the ball.', 'The view widens. There’s a goal, and two people in the way. The ball comes in from the side, she heads it, and it’s in. The pass out wide gets its tick.', 'A dotted line on the ground runs from N, where the ball started, to N+, out wide, to N++, the goal.'],
  ['Two people at a table with a cookery book open at Pancakes. He says: Two eggs, then the flour. She thinks: Two eggs, then the milk. Milk is crossed out, and she puts flour.', 'Dotted lines run from both of them to the book. Flour is underlined, and her thought gets a red tick.', 'She says: Then the milk. He thinks sugar, crosses it out, and puts milk. What was said before is behind them now, smaller and grey, and a dotted line goes back to it.', 'He says: Now leave it an hour. She thought he’d say fry it, which is what the book says. It gets a cross, and she frowns.', 'More and more is said. Dotted lines join everything to everything, and a red number climbs to 55.', 'They both look dazed.', 'An enormous book lands in front of them, Pancakes, volumes 1 to 9. Only their eyes show over the top, and it’s ticked faster and faster.'],
  ['A flock of birds in every colour comes over behind them. He says: They’re sort of. She thinks a question mark. The page of the book headed Birds is empty.', 'He says: They go round in a ring. The book now says so, with a picture of some black blobs in a ring.', 'A ring. A big ring. A ring, yes. Each gets a tick from the book. Behind them the birds are magnificent.'],
  ['They turn their backs to us and look up at the birds, and colour comes into them.', 'He says: They all turn at once. She finishes it: and nobody’s leading? It’s one speech bubble, made by both of them.', 'The tick grows wings and flies off to join the birds. He says: So each one’s watching. She finishes it: the ones beside it?', 'He says: My uncle had a parrot. She says: Is it nearly lunch? The birds scatter and lose their colour.', 'The birds come back together and make a question mark in the sky. He says: So who turns first? She says: That one. Look!'],
  ['The two of them stand outside the window of The Flock, holding a book called People. Inside is grey and jerky.', 'The book drops. Inside there’s colour now, behind the shine on the glass.', 'They push the window up.'],
  ['They hop in over the sill and the view goes in after them and turns round. The whole picture’s in colour. They’re at a table, laughing. She says: Is she drumming?', 'The view swings round to a woman drumming on a table with two spoons. The man beside her says: Look, he’s asleep!', 'It swings round to a man with his head down, snoring. His friend says: Those two came in by the window.', 'It swings round to the first two. He looks out of the picture and says: And who’s that? They raise their glasses.'],
  ['One wide picture. On the left, two people in grey, a ball and a book. In the middle, a space on the grass with the birds over it. On the right, a goal with the lit room inside it.', 'The ball’s passed to her feet, beside the book, and it gets a tick. Underneath it says N.', 'The ball’s played ahead, under the birds, and somebody runs onto it. Underneath it says N+.', 'The ball goes into the goal, where the room is, and everybody cheers. Underneath it says N++.', 'The ball bounces out of the picture towards you. Everybody looks at you.'],
].forEach((a, i) => a.forEach((x, j) => { FILM[i].caps[j][3] = x; }));
