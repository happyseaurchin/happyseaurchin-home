/* A potted history: the pen, the colours and the cast.
   Everything is drawn from the time alone, so any frame can be drawn again. */
window.POTTED = (() => {
'use strict';
const W = 1080, H = 1350, TAU = Math.PI * 2;
let c = null;      // the canvas context being drawn on
let T = 0;         // seconds since the film began
let K = 0;         // how much colour there is: 0 grey, 1 full
let Z = 1;         // how far the pen is zoomed in, so that lines never vanish
let sd = 0, bl = 0; // the hand's wobble: a running seed, and which of four drawings we are on

/* ---------- numbers ---------- */
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, f) => a + (b - a) * f;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const out3 = x => 1 - Math.pow(1 - x, 3);
const in3 = x => x * x * x;
const back = x => { x = clamp(x) - 1; return x * x * (2.9 * x + 1.9) + 1; };
const spring = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.cos(x * 11) * Math.exp(-5.5 * x);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const on = (t, a, b) => t >= a && t < b;
const sin = Math.sin, cos = Math.cos, PI = Math.PI;

const NZ = new Float32Array(4096);
{ let s = 20270101; for (let i = 0; i < 4096; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; NZ[i] = s / 0x3fffffff - 1; } }
const nz = () => NZ[(sd++ * 7 + bl * 1013) & 4095];
const S = n => { sd = n * 101; };

/* ---------- colours: what each thing is in the grey world, and out of it ---------- */
const PAL = {
  ink: ['#1c1c1e', '#2a1d18'], paper: ['#e4e4e1', '#fff6df'], white: ['#f6f6f4', '#fffdf5'],
  skin: ['#f6f6f4', '#f0c3a0'], skinB: ['#f6f6f4', '#8d5a3b'], skinC: ['#f6f6f4', '#c98b5f'], skinD: ['#f6f6f4', '#f7d9bd'], skinE: ['#f6f6f4', '#5f3a28'],
  shirt: ['#a9a9a7', '#e5533d'], blue: ['#8f8f8e', '#2f7fc4'], yellow: ['#cfcfcc', '#ffc534'], pink: ['#bdbdba', '#f27ea0'], teal: ['#9a9a98', '#1ea08d'], violet: ['#7f7f7e', '#8a5cc2'], orange: ['#b5b5b2', '#f58a2c'],
  leaf: ['#b4b4b1', '#4fae4a'], leafB: ['#9b9b99', '#2f8f46'], leafC: ['#cbcbc8', '#8fcc4d'], stem: ['#1c1c1e', '#2f7d3b'],
  bark: ['#8a8a88', '#8a5636'], barkB: ['#747472', '#6f4229'], petal: ['#f6f6f4', '#ff7d9a'], petalB: ['#f6f6f4', '#fff3d6'], eye: ['#c9c9c6', '#ffc534'],
  clay: ['#c4c4c1', '#d8764a'], clayB: ['#adadaa', '#b85d36'], soil: ['#6b6b6a', '#6a4130'], soilB: ['#575757', '#553225'],
  sky: ['#e4e4e1', '#bfe6ef'], skyB: ['#e4e4e1', '#fdeec4'], hill: ['#d3d3d0', '#a6d79b'], hillB: ['#c6c6c3', '#7cc47a'], grass: ['#bcbcb9', '#5db254'], grassB: ['#a9a9a7', '#469a49'],
  metal: ['#f6f6f4', '#fffdf5'], screen: ['#1c1c1e', '#21343b'], glow: ['#f6f6f4', '#8ff2d3'], road: ['#55555a', '#55555a'], card: ['#cfcfcc', '#dcb384'], cardB: ['#bababa', '#c89b6a'],
  wall: ['#f0f0ee', '#fdf1cf'], sun: ['#f6f6f4', '#ffcf3f'], cheek: ['#e4e4e1', '#f09a86'], bird: ['#8f8f8e', '#e5533d'], fur: ['#a9a9a7', '#a98467'],
  bread: ['#cfcfcc', '#e0a45a'], cloth: ['#f6f6f4', '#fffdf5']
};
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const MEMO = new Map();
function mix(a, b, f) {
  f = Math.round(clamp(f) * 40) / 40;
  const key = a + b + f; let v = MEMO.get(key);
  if (!v) { const p = rgb(a), q = rgb(b); v = '#' + p.map((x, i) => Math.round(lerp(x, q[i], f)).toString(16).padStart(2, '0')).join(''); MEMO.set(key, v); }
  return v;
}
function k(n) { const p = PAL[n]; return p ? K <= 0 ? p[0] : K >= 1 ? p[1] : mix(p[0], p[1], K) : n; }
const tint = (q, fn) => { const o = K; K = q; fn(); K = o; };

/* ---------- the pen ---------- */
const lw = w => Z > 1 ? w / Math.sqrt(Z) : Math.max(w, 1.5 / Z);
function at(x, y, s, fn, r = 0, sy) {
  c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, sy === undefined ? Math.abs(s) : sy);
  const z = Z; Z *= Math.abs(s) || 1e-4; fn(); Z = z; c.restore();
}
function paint(f, s, w) {
  if (f) { c.fillStyle = k(f); c.fill(); }
  if (s !== 0) { c.strokeStyle = k(s || 'ink'); c.lineWidth = lw(w || 6); c.stroke(); }
}
function wob(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.min(14, Math.round(L * Z / 90)));
  const a = Math.max(1.5, .45 / Z), nx = -dy / L * a, ny = dx / L * a;
  let px = x1, py = y1;
  for (let i = 1; i <= n; i++) {
    const f = i / n, e = i < n ? nz() : 0, qx = x1 + dx * f + nx * e, qy = y1 + dy * f + ny * e, m = nz() * 1.5;
    c.quadraticCurveTo((px + qx) / 2 + nx * m, (py + qy) / 2 + ny * m, qx, qy); px = qx; py = qy;
  }
}
// straight-sided shapes; corners stay sharp
function poly(p, f, s, w, open) {
  const a = Math.max(1.1, .35 / Z), q = [];
  for (let i = 0; i < p.length; i += 2) q.push(p[i] + nz() * a, p[i + 1] + nz() * a);
  c.beginPath(); c.moveTo(q[0], q[1]);
  for (let i = 2; i < q.length; i += 2) wob(q[i - 2], q[i - 1], q[i], q[i + 1]);
  if (!open) { wob(q[q.length - 2], q[q.length - 1], q[0], q[1]); c.closePath(); }
  paint(f, s, w);
}
const line = (x1, y1, x2, y2, w, s) => poly([x1, y1, x2, y2], 0, s, w, 1);
const box = (x, y, w, h, f, s, t) => poly([x, y, x + w, y, x + w, y + h, x, y + h], f, s, t);
// smooth shapes through points
function curve(p, f, s, w, closed, calm = 1) {
  const n = p.length / 2, a = Math.max(1.3, .45 / Z) * calm, q = [];
  for (let i = 0; i < p.length; i++) q.push(p[i] + nz() * a);
  const X = i => q[2 * (closed ? (i + n) % n : clamp(i, 0, n - 1))], Y = i => q[2 * (closed ? (i + n) % n : clamp(i, 0, n - 1)) + 1];
  c.beginPath(); c.moveTo(X(0), Y(0));
  for (let i = 0; i < (closed ? n : n - 1); i++)
    c.bezierCurveTo(X(i) + (X(i + 1) - X(i - 1)) / 6, Y(i) + (Y(i + 1) - Y(i - 1)) / 6, X(i + 1) - (X(i + 2) - X(i)) / 6, Y(i + 1) - (Y(i + 2) - Y(i)) / 6, X(i + 1), Y(i + 1));
  if (closed) c.closePath();
  paint(f, s, w);
}
function oval(x, y, rx, ry, f, s, w) {
  const p = [], n = rx * Z > 60 ? 10 : 8;
  for (let i = 0; i < n; i++) p.push(x + cos(i / n * TAU) * rx, y + sin(i / n * TAU) * ry);
  curve(p, f, s, w, 1, clamp(Math.min(rx, ry) / 26, .22, 1));
}
const blob = (x, y, rx, ry, f = 'ink') => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = k(f); c.fill(); };
const dot = (x, y, r, f = 'ink') => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = k(f); c.fill(); };
function rbox(x, y, w, h, r, f, s, t) {
  const a = Math.max(1, .3 / Z); x += nz() * a; y += nz() * a; w += nz() * a; h += nz() * a;
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); paint(f, s, t);
}
// a leaf from its foot; ang is where it points (0 right, -90° up)
function leaf(x, y, len, ang, wid, f = 'leaf', w = 5) {
  at(x, y, 1, () => {
    const a = nz() * 1.5, b = nz() * 1.5;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .28, -wid * 1.25 + a, len * .72, -wid + b, len, 0); c.bezierCurveTo(len * .72, wid * .8 + a, len * .28, wid * 1.05 + b, 0, 0); paint(f, 0);
    c.strokeStyle = k('ink'); c.lineWidth = lw(w); c.stroke();
    if (len * Z > 26) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .4, a, len * .7, 0); c.lineWidth = lw(w * .55); c.stroke(); }
  }, ang);
}
// limbs of a tree: a run of round strokes that taper, first all in ink, then all in bark
function limbs(list, g, f = 'bark', edge = 11) {
  for (const pass of [0, 1]) {
    c.strokeStyle = k(pass ? f : 'ink'); c.lineCap = 'round';
    for (const L of list) {
      const e = seg(g, L.a, L.b); if (e <= 0) continue;
      const n = L.p.length / 2 - 1, m = e * n;
      for (let i = 0; i < m; i++) {
        const h = Math.min(1, m - i), x1 = L.p[2 * i], y1 = L.p[2 * i + 1], x2 = lerp(x1, L.p[2 * i + 2], h), y2 = lerp(y1, L.p[2 * i + 3], h);
        const wd = lerp(L.w, L.v, (i + .5) / n) * lerp(.45, 1, clamp(g * 1.2)); // thickens as it grows
        c.lineWidth = pass ? wd : wd + edge; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
    }
  }
}
function bez(x0, y0, x1, y1, x2, y2, x3, y3, n = 12) {
  const p = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; p.push(v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3); } return p;
}
// foliage: every clump outlined first, then every clump filled, so that only the outer edge shows
function clump(x, y, r, n, sq = .86) {
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, b = (i - .5) / n * TAU, R = r * (1 + nz() * .012);
    const px = x + cos(a) * R, py = y + sin(a) * R * sq;
    if (!i) c.moveTo(px, py); else c.quadraticCurveTo(x + cos(b) * R * 1.3, y + sin(b) * R * 1.3 * sq, px, py);
  }
  c.closePath();
}
function foliage(list, edge = 12, grow = null) {
  const s0 = sd;
  for (const pass of [0, 1]) {
    sd = s0;
    for (let i = 0; i < list.length; i++) {
      const [x, y, r, f] = list[i], g = grow ? grow(i) : 1; if (g <= 0) { sd += 12; continue; }
      const sw = sin(T * 1.1 + i * 1.7) * 3; clump(x + sw, y, r * g, 9 + i % 3);
      if (pass) { c.fillStyle = k(f); c.fill(); } else { c.strokeStyle = k('ink'); c.lineWidth = lw(edge); c.stroke(); }
    }
  }
}

/* ---------- words ---------- */
function say(str, x, y, size, o = {}) {
  c.font = size + 'px ' + (o.font || 'Hand'); c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = k(o.col || 'ink'); c.fillText(str, x, y);
}
// a strip from the label maker, slapped on
function label(str, x, y, s, r, t) {
  if (t < 0) return; const q = t < .11 ? lerp(2.5, 1, t / .11) : 1 + .07 * sin((t - .11) * 30) * Math.exp(-(t - .11) * 9);
  at(x, y, s * q, () => {
    c.font = '46px Label'; const w = c.measureText(str).width + str.length * 7 + 40;
    c.fillStyle = '#131314'; c.fillRect(-w / 2, -36, w, 70); c.fillStyle = '#3b3b3e'; c.fillRect(-w / 2, -36, w, 7); c.fillRect(-w / 2, 27, w, 7);
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const n = str.length, p = (w - 40) / n;
    for (let i = 0; i < n; i++) c.fillText(str[i], -w / 2 + 20 + p * (i + .5), 16);
  }, r);
}

/* ---------- the cast ---------- */
const deg = a => a * PI / 180;
// what grows on a head: it droops, stands up in fright, and flowers out of doors. perk runs -1 to 1
function hair(type, perk, bloom = 0) {
  const e = perk, sw = sin(T * 2.2) * .04;
  if (type === 'sprout' || type === 'sprout1') {
    const a = e > 0 ? lerp(74, 30, e) : lerp(74, 128, -e), y = -3; line(0, 4, 0, y - 9, 6, 'stem');
    leaf(0, y - 7, 50, deg(-90 - a) + sw, 13, 'leaf'); if (type === 'sprout') leaf(0, y - 7, 46, deg(-90 + a) + sw, 13, 'leafC');
  } else if (type === 'cactus') {
    for (let i = -3; i <= 3; i++) { const a = deg(-90 + i * 21), q = 15 + (e > .5 ? 12 : 0); line(cos(a) * 50, 47 + sin(a) * 46, cos(a) * (50 + q), 47 + sin(a) * (46 + q), 5); }
  } else if (type === 'fern') {
    for (let i = -2; i <= 2; i++) { const a = i * 24, L = 52 - Math.abs(i) * 5, x = sin(deg(a)) * L * 1.15, y = -cos(deg(a)) * L * lerp(.55, 1, (e + 1) / 2); curve([0, 8, x * .5, y * .9, x, y + (e < 0 ? 24 * -e : 0)], 0, 'stem', 7); for (let j = 1; j < 4; j++) { const f = j / 4; leaf(x * f, y * f * 1.05 + 4, 19, deg(a < 0 ? 200 : -20), 6, 'leafB', 3.5); } }
  } else if (type === 'tulip') {
    line(0, 6, 0, -12, 6, 'stem'); curve([-20, -14, -23, -42, -11, -34, 0, -50, 11, -34, 23, -42, 20, -14, 0, -7], 'petal', 'ink', 5, 1);
  } else if (type === 'ivy') {
    for (const d of [-1, 1]) { curve([0, 2, d * 34, 6, d * 53, 36, d * 50, 76, d * 60, 108], 0, 'stem', 7); for (let j = 0; j < 4; j++) leaf(d * (40 + j * 5 + (j > 1 ? 4 : 0)), 16 + j * 26, 22, deg(d > 0 ? 30 + j * 12 : 150 - j * 12), 8, 'leaf', 4); }
  } else if (type === 'daisy') {
    for (let i = 0; i < 9; i++) { const a = deg(-195 + i * 26.2); at(0, 47, 1, () => { curve([44, -9, 66, -12, 74, 0, 66, 12, 44, 9], 'petalB', 'ink', 5, 1); }, a); }
  }
  if (bloom > 0) {
    const fl = (x, y, s, col) => at(x, y, s * bloom, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; oval(cos(a) * 11, sin(a) * 11, 8.5, 8.5, col, 'ink', 3.5); } dot(0, 0, 6.5, 'eye'); });
    if (type === 'sprout' || type === 'sprout1') fl(2, -20, 1, 'petal'); else if (type === 'cactus') fl(6, -20, 1.1, 'petal'); else if (type === 'fern') fl(20, -8, .9, 'yellow'); else if (type === 'ivy') { fl(-34, 6, .9, 'petalB'); fl(26, 0, .8, 'petal'); } else if (type === 'daisy') fl(0, -20, .01, 'petal');
  }
}
const smile = (x, y, w, m, t = 4.8) => { c.beginPath(); c.moveTo(x - w, y - m * 3.5); c.quadraticCurveTo(x, y + m * 9, x + w, y - m * 3.5); c.strokeStyle = k('ink'); c.lineWidth = lw(t); c.stroke(); };
function face(o) {
  const [lx, ly] = o.look || [0, 0], x = lx * 15, y = ly * 11, sh = (T * .31 + hash(o.id || 1)) % 1 < .035 || o.shut;
  const ey = -230 + y, g = 17 - Math.abs(lx) * 2;
  if (K > .5 && !o.nocheek) { c.globalAlpha *= .75; blob(x - 29, -214 + y, 9, 6, 'cheek'); blob(x + 29, -214 + y, 9, 6, 'cheek'); c.globalAlpha = 1; }
  for (const d of [-1, 1]) {
    if (sh) curve([x + d * g - 7, ey + (o.shut ? -1 : 0), x + d * g, ey + 4, x + d * g + 7, ey + (o.shut ? -1 : 0)], 0, 'ink', 4.5);
    else if (o.wide) { oval(x + d * g, ey, 11, 13, '#ffffff', 'ink', 4); dot(x + d * g + lx * 3, ey + ly * 4, 4.5); }
    else dot(x + d * g, ey, 5.8);
    if (o.brow) line(x + d * (g - 8), ey - 17 - (o.brow < 0 ? 6 : -5) * Math.abs(o.brow), x + d * (g + 8), ey - 17 + (o.brow < 0 ? 4 : -4) * Math.abs(o.brow), 4.5);
  }
  const m = o.mouth ?? 0, my = -207 + y;
  if (m === 'eek') blob(x, my + 3, 13, 15); else if (m === 'o') blob(x, my, 6, 7);
  else if (m === 'grin') { curve([x - 15, my - 5, x, my - 2, x + 15, my - 5, x + 9, my + 8, x, my + 11, x - 9, my + 8], 'ink', 'ink', 4, 1); }
  else smile(x, my, 11, m);
}
const limb = (x1, y1, x2, y2, bx, by, w = 8, s = 'ink') => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + bx + nz() * 1.4, (y1 + y2) / 2 + by + nz() * 1.4, x2, y2); c.strokeStyle = k(s); c.lineWidth = lw(w); c.stroke(); };
/* a person, feet at x,y, about 300 tall at s = 1.
   dir -1 left, 0 front, 1 right · walk phase · hair perk bloom · shirt skin · look mouth brow · L R hands · sit · lean · back · mark */
function person(x, y, s, o = {}) {
  at(x, y, s, () => {
    S(o.id || 3);
    const d = o.dir || 0, wk = o.walk != null, ph = o.walk || 0, hip = o.sit ? o.sit === 'chair' ? 60 : 22 : 78, dy = 78 - hip + (wk ? Math.abs(sin(ph)) * -8 : 0) + (o.bob || 0);
    const sk = o.skin || 'skin', sh = o.shirt || 'shirt', shoe = o.shoe || 'ink';
    const foot = (fx, fy, dd, r = 0) => at(fx, fy, 1, () => oval(dd * 8, -6, 16, 7.5, shoe, 0), r);
    const q = o.look || [d * .85, 0];
    // legs
    if (o.sit === 'ground') { // legs out in front
    } else if (o.sit === 'side') { const e = d || 1; limb(6 * e, -20, 78 * e, -14, 0, -16); limb(2 * e, -14, 66 * e, -8, 0, -10); oval(84 * e, -18, 8, 14, shoe, 0); oval(72 * e, -12, 8, 14, shoe, 0); }
    else if (o.sit === 'chair') { limb(-17, -56, -23, -6, -7, 0); limb(17, -56, 23, -6, 7, 0); foot(-23, 0, -1); foot(23, 0, 1); }
    else if (wk) {
      for (const j of [PI, 0]) { const a = ph + j, fx = sin(a) * 34 * (d || 1), fy = -Math.max(0, cos(a)) * 20; limb(j ? -5 : 5, -74 + dy, fx, fy - 6, 9 * (d || 1), -2); foot(fx, fy, d || 1, -Math.max(0, cos(a)) * .5 * (d || 1)); }
    } else if (!o.legs) { limb(-16, -74, -19, -6, -2, 0); limb(16, -74, 19, -6, 2, 0); foot(-19, 0, d || -1); foot(19, 0, d || 1); }
    c.save(); c.translate(0, dy); if (o.lean) { c.translate(0, -74); c.rotate(o.lean); c.translate(0, 74); }
    // arms: the far one behind
    const arm = (i, hx, hy) => { const sx = i * 27, up = hy < -170; limb(sx, -166, hx, hy, i * (up ? 15 : 12), up ? 6 : 0); oval(hx, hy, 9.5, 9.5, sk, 'ink', 5); };
    const sw = wk ? sin(ph) * 36 : 0, bz = o.still ? 0 : sin(T * 2 + (o.id || 0)) * 2;
    const Lh = o.L || (wk ? [-34 - sw * (d || 1) * .95, -104 - Math.abs(sw) * .25] : [-63, -98 + bz]), Rh = o.R || (wk ? [34 + sw * (d || 1) * .95, -104 - Math.abs(sw) * .25] : [63, -98 + bz]);
    if (o.under) o.under();
    if (!o.armsFront) { arm(-1, Lh[0], Lh[1]); arm(1, Rh[0], Rh[1]); }
    // body
    curve([-21, -190, -35, -142, -45, -72, 0, -65, 45, -72, 35, -142, 21, -190], sh, 'ink', 7, 1);
    if (o.sit === 'ground' && !o.back) for (const e of [-1, 1]) { limb(e * 16, -74, e * 34, -64, e * 4, -4, 9); oval(e * 38, -66, 11, 15, shoe, 0); }
    if (o.armsFront) { arm(-1, Lh[0], Lh[1]); arm(1, Rh[0], Rh[1]); }
    // head
    c.save(); c.translate(0, -188); c.rotate((o.tilt || 0)); c.translate(0, 188 + (o.nod || 0));
    if (o.hair === 'ivy' || o.hair === 'daisy') at(0, -277, 1, () => hair(o.hair, o.perk ?? -.4, 0));
    oval(0, -230, 50, 46, sk, 'ink', 7);
    if (!o.back) face(Object.assign({}, o, { look: q }));
    if (o.hair !== 'ivy' && o.hair !== 'daisy') at(0, -277, 1, () => hair(o.hair || 'sprout', o.perk ?? -.4, o.bloom || 0)); else if (o.bloom) at(0, -277, 1, () => { if (o.hair === 'ivy') { S(91); oval(-30, 4, 9, 9, 'petal', 'ink', 4); oval(-16, -4, 9, 9, 'petalB', 'ink', 4); oval(24, 0, 9, 9, 'yellow', 'ink', 4); } });
    if (o.mark) o.mark();
    c.restore();
    if (o.over) o.over();
    c.restore();
  });
}
function tuft(e, s = 1) { const a = e > 0 ? lerp(70, 28, e) : lerp(70, 120, -e); at(0, 0, s, () => { line(0, 3, 0, -9, 5, 'stem'); leaf(0, -8, 27, deg(-90 - a), 8, 'leaf', 4); leaf(0, -8, 25, deg(-90 + a), 8, 'leafC', 4); }); }
// the baby: crawls, sits, sleeps
function baby(x, y, s, o = {}) {
  const d = o.dir || 1, ph = o.crawl ?? 0, sk = o.skin || 'skin', sh = o.shirt || 'yellow';
  at(x, y, s * d, () => {
    S(41);
    if (o.pose === 'sleep') {
      oval(-16, -27, 42, 26, sh, 'ink', 6); limb(-50, -14, -22, -6, 0, 10); oval(-20, -7, 10, 6, sk, 'ink', 4.5); oval(-46, -30, 17, 20, 'white', 'ink', 5);
      oval(34, -36, 34, 31, sk, 'ink', 6.5); if (K > .5) blob(50, -24, 8, 5, 'cheek');
      curve([34, -34, 40, -29, 46, -34], 0, 'ink', 4.5); curve([54, -34, 59, -30, 63, -34], 0, 'ink', 4.5); curve([44, -19, 50, -16, 56, -19], 0, 'ink', 4); limb(12, -20, 44, -10, 0, 9); oval(46, -11, 7, 7, sk, 'ink', 4.5);
      at(26, -66, 1, () => tuft(o.perk ?? .5), -.35); return;
    }
    if (o.pose === 'sit') {
      const [lx, ly] = o.look || [0, 0];
      oval(0, -35, 33, 31, sh, 'ink', 6); oval(0, -17, 30, 15, 'white', 'ink', 5);
      oval(-27, -9, 19, 9.5, sk, 'ink', 5.5); oval(27, -9, 19, 9.5, sk, 'ink', 5.5);
      const A = o.L || [-37, -34], B = o.R || [37, -34]; limb(-23, -50, A[0], A[1], -6, 4, 7); oval(A[0], A[1], 7.5, 7.5, sk, 'ink', 4.5); limb(23, -50, B[0], B[1], 6, 4, 7); oval(B[0], B[1], 7.5, 7.5, sk, 'ink', 4.5);
      oval(0, -88, 36, 33, sk, 'ink', 6.5);
      const ex = lx * 11, ey = -87 + ly * 9; if (K > .5) { blob(ex - 22, ey + 11, 7, 4.5, 'cheek'); blob(ex + 22, ey + 11, 7, 4.5, 'cheek'); }
      const bk = (T * .37) % 1 < .04; for (const e of [-1, 1]) bk ? line(ex + e * 13 - 5, ey, ex + e * 13 + 5, ey, 4) : dot(ex + e * 13, ey, 5);
      const m = o.mouth ?? .6; if (m === 'o') blob(ex, ey + 15, 4.8, 6); else if (m === 'grin') curve([ex - 9, ey + 11, ex, ey + 13, ex + 9, ey + 11, ex + 5, ey + 19, ex - 5, ey + 19], 'ink', 'ink', 3, 1); else smile(ex, ey + 14, 6.5, m * .8, 4);
      at(0, -120, 1, () => tuft(o.perk ?? .6)); return;
    }
    const a = sin(ph) * 11, b = cos(ph) * 3;
    limb(-30, -24, -50 - a, -6, -6, 4, 9); oval(-60 - a, -6, 11, 6.5, sk, 'ink', 5); limb(16, -34, 20 - a, -5, 6, 0, 7.5); oval(23 - a, -5, 8, 6, sk, 'ink', 4.5);
    oval(-13, -37 + b * .4, 41, 25, sh, 'ink', 6.5); oval(-37, -35 + b * .4, 20, 23, 'white', 'ink', 5.5);
    limb(-26, -20, -40 + a, -6, 5, 5, 9); oval(-50 + a, -6, 11, 6.5, sk, 'ink', 5); limb(14, -28, 30 + a, -5, 4, 2, 7.5); oval(33 + a, -5, 8, 6, sk, 'ink', 4.5);
    at(0, b * .5 + (o.nod || 0), 1, () => {
      oval(36, -66, 35, 32, sk, 'ink', 6.5); const [lx, ly] = o.look || [.6, 0], ex = 38 + lx * 11, ey = -65 + ly * 9;
      if (K > .5) { blob(ex - 18, ey + 11, 6.5, 4.5, 'cheek'); blob(ex + 18, ey + 11, 6.5, 4.5, 'cheek'); }
      const bk = (T * .37) % 1 < .04; for (const e of [-1, 1]) bk ? line(ex + e * 11 - 5, ey, ex + e * 11 + 5, ey, 4) : dot(ex + e * 11, ey, 5);
      const m = o.mouth ?? .5; if (m === 'o') blob(ex + 1, ey + 14, 4.8, 6); else if (m === 'grin') curve([ex - 8, ey + 10, ex, ey + 12, ex + 8, ey + 10, ex + 5, ey + 18, ex - 5, ey + 18], 'ink', 'ink', 3, 1); else smile(ex, ey + 13, 6.5, m * .8, 4);
      at(31, -97, 1, () => tuft(o.perk ?? .6), -.12);
    });
  }, o.rot || 0);
}
function ask(x, y, s, t, col = 'ink') { if (t < 0) return; const q = back(seg(t, 0, .28)); at(x, y, s * q, () => say('?', 0, 0, 120, { font: 'HandB', col }), sin(t * 3) * .09); }
function mouse(x, y, s, o = {}) {
  at(x, y, s * (o.dir || 1), () => {
    S(61); const r = o.run || 0, up = o.up || 0;
    curve([-34, -14, -62, -8 + sin(r) * 6, -84, -22 - sin(r) * 8, -104, -12], 0, 'ink', 4.5);
    if (up) {
      oval(0, -27, 21, 27, 'fur', 'ink', 6); oval(3, -22, 11, 16, 'petalB', 0); oval(-13, -78, 12, 13, 'fur', 'ink', 5); oval(18, -80, 12, 13, 'white', 'ink', 5);
      oval(4, -60, 22, 19, 'fur', 'ink', 6); dot(2, -63, 3.8); dot(16, -63, 3.8); dot(12, -54, 4.6);
      const wv = up > .5 ? sin(T * 13) * 9 : -18; limb(16, -38, 36, -54 - wv, 8, 6, 5); limb(-14, -36, -26, -22, -5, 0, 5); line(-12, -2, -20, 0, 7); line(12, -2, 20, 0, 7); return;
    }
    c.save();
    curve([-38, -6, -40, -30, -14, -42, 18, -34, 42, -14, 30, -4], 'fur', 'ink', 6, 1);
    oval(8, -43, 12, 13, 'fur', 'ink', 5); oval(22, -38, 10, 11, 'white', 'ink', 5); dot(26, -22, 3.8); dot(43, -14, 4.6);
    c.restore();
    if (r) { line(-20 + sin(r) * 7, -5, -24 + sin(r) * 9, 0, 5); line(18 - sin(r) * 7, -5, 20 - sin(r) * 9, 0, 5); } else { line(-22, -4, -14, 0, 5); if (!up) line(14, -4, 22, 0, 5); }
  });
}
function bird(x, y, s, o = {}) {
  at(x, y, s * (o.dir || 1), () => {
    S(71); const f = o.flap == null ? null : sin(o.flap);
    poly([-26, -2, -56, -12, -54, 6], 'bird', 'ink', 5); curve([-30, 0, -18, -20, 8, -24, 28, -12, 26, 10, 4, 20, -18, 14], 'bird', 'ink', 6, 1); oval(8, 8, 13, 10, 'petalB', 0);
    poly([27, -8, 46, -2, 27, 5], 'yellow', 'ink', 4.5); dot(16, -8, 4.4);
    if (f == null) { curve([-16, -6, -4, 8, -28, 8], 'bird', 'ink', 5, 1); line(-2, 19, -2, 30, 4); line(8, 18, 8, 30, 4); } else curve([-8, -8, 6, -6, -4, -12 - f * 40, -30, -10 - f * 46], 'bird', 'ink', 5.5, 1);
  }, o.rot || 0);
}
/* the machine. The same one all the way through: what changes is what it is asked */
function robot(x, y, s, o = {}) {
  at(x, y, s, () => {
    S(o.id || 81); const d = o.dir || 0, wk = o.walk != null, ph = o.walk || 0, bob = wk ? Math.abs(sin(ph)) * -5 : o.bob || 0, [lx, ly] = o.look || [d * .8, 0];
    const ft = (fx, fy) => rbox(fx - 15 + d * 5, fy - 12, 30, 12, 4, 'ink', 0);
    if (!o.nolegs) { if (wk) for (const j of [PI, 0]) { const a = ph + j, fx = sin(a) * 30 * (d || 1), fy = -Math.max(0, cos(a)) * 17; line(j ? -14 : 14, -58 + bob, fx, fy - 10, 7); ft(fx, fy); } else { line(-20, -58, -20, -8, 7); line(20, -58, 20, -8, 7); ft(-20, 0); ft(20, 0); } }
    c.save(); c.translate(0, bob);
    const claw = (i, hx, hy) => { limb(i * 47, -120, hx, hy, i * 10, 7, 7); at(hx, hy, 1, () => { c.beginPath(); c.arc(0, 0, 11, .6, TAU - .6); c.strokeStyle = k('ink'); c.lineWidth = lw(7); c.stroke(); }, o.claw ?? (i > 0 ? .4 : 2.7)); };
    const Lh = o.L || [-66, -72], Rh = o.R || [66, -72];
    if (o.under) o.under();
    if (!o.armsFront) { claw(-1, Lh[0], Lh[1]); claw(1, Rh[0], Rh[1]); }
    rbox(-48, -144, 96, 88, 14, 'metal', 'ink', 7); line(-24, -84, 24, -84, 4.5); line(-24, -72, 10, -72, 4.5);
    if (o.armsFront) { claw(-1, Lh[0], Lh[1]); claw(1, Rh[0], Rh[1]); }
    c.save(); c.translate(0, -150); c.rotate(o.tilt || 0); c.translate(0, 150); line(0, -150, 0, -144, 14);
    line(0, -226, 0, -252, 5.5); if (o.leaf) { at(0, -250, 1, () => { leaf(0, 0, 34 * o.leaf, deg(-140), 11, 'leaf', 4.5); leaf(0, 0, 32 * o.leaf, deg(-40), 11, 'leafC', 4.5); }); } else dot(0, -256, 8);
    rbox(-60, -226, 120, 78, 17, 'metal', 'ink', 7); rbox(-45, -212, 90, 50, 11, 'screen', 0);
    const ex = lx * 15, ey = -187 + ly * 8, bk = (T * .29 + hash(o.id || 1)) % 1 < .03; c.fillStyle = k('glow'); c.strokeStyle = k('glow'); c.lineWidth = lw(6);
    if (o.face === '?') say('?', 0, -168, 52, { font: 'HandB', col: 'glow' });
    else if (o.face === 'happy') for (const e of [-1, 1]) { c.beginPath(); c.arc(ex + e * 19, ey + 4, 8.5, PI, TAU); c.stroke(); }
    else if (o.face === 'more') { c.beginPath(); c.moveTo(-9, ey); c.lineTo(9, ey); c.moveTo(0, ey - 9); c.lineTo(0, ey + 9); c.stroke(); }
    else for (const e of [-1, 1]) { if (bk) { c.beginPath(); c.moveTo(ex + e * 19 - 8, ey); c.lineTo(ex + e * 19 + 8, ey); c.stroke(); } else { c.beginPath(); c.arc(ex + e * 19, ey, 7.5, 0, TAU); c.fill(); } }
    c.restore(); if (o.over) o.over(); c.restore();
  });
}
/* a pot, its foot at x,y; 170 tall at s = 1 */
function pot(x, y, s, o = {}) {
  at(x, y, s, () => { S(o.id || 101); oval(0, -165, 92, 13, 'soil', 'ink', 6); poly([-82, -132, -60, 0, 60, 0, 82, -132], 'clay', 'ink', 7); poly([-96, -168, -92, -128, 92, -128, 96, -168], o.openTop ? 'clayB' : 'clayB', 'ink', 7, 0); }, o.rot || 0);
}
// what stands in the pot, rooted at 0,0
function plant(type, d = 0) {
  const sw = sin(T * 1.6) * .02 + d;
  if (type === 'sprout') { curve([0, 0, 3, -60, 0, -120], 0, 'stem', 8); leaf(0, -118, 74, deg(-132) + sw, 20, 'leaf', 6); leaf(0, -118, 70, deg(-48) + sw, 20, 'leafC', 6); }
  else if (type === 'cactus') { curve([-34, 0, -36, -110, 0, -150, 36, -110, 34, 0], 'leafB', 'ink', 7, 0); curve([-34, -60, -62, -62, -62, -96], 0, 'ink', 20); curve([-34, -60, -62, -62, -62, -96], 0, 'leafB', 9); for (let i = 0; i < 9; i++) { const x = -20 + (i % 3) * 20, y = -30 - Math.floor(i / 3) * 36; line(x, y, x + 5, y - 9, 4); } oval(4, -156, 14, 11, 'petal', 'ink', 5); }
  else if (type === 'fern') for (let i = -3; i <= 3; i++) { const x = i * 42, y = -130 + Math.abs(i) * 22; curve([0, 0, x * .5, y * 1.05, x, y + 26], 0, 'stem', 7); for (let j = 1; j < 4; j++) { const f = j / 4; leaf(x * f, y * f * 1.1, 30, deg(i < 0 ? 205 : -25), 9, 'leafB', 4); } }
  else if (type === 'tulip') { curve([0, 0, -3, -70, 0, -134], 0, 'stem', 8); leaf(0, -6, 92, deg(-118), 15, 'leaf', 6); leaf(0, -6, 84, deg(-64), 15, 'leafC', 6); at(0, -118, 1.7, () => curve([-20, -14, -23, -42, -11, -34, 0, -50, 11, -34, 23, -42, 20, -14, 0, -7], 'petal', 'ink', 4, 1)); }
  else if (type === 'ivy') for (const e of [-1, 1]) { curve([0, 0, e * 50, -46, e * 98, -10, e * 106, 70, e * 120, 120], 0, 'stem', 7); for (let j = 0; j < 5; j++) leaf(e * (38 + j * 19), -36 + j * j * 9, 32, deg(e > 0 ? 20 + j * 14 : 160 - j * 14), 11, 'leaf', 5); if (e > 0) { curve([0, 0, 8, -60, -12, -92], 0, 'stem', 7); leaf(-10, -88, 34, deg(-120), 12, 'leafC', 5); } }
  else if (type === 'daisy') { curve([0, 0, 8, -70, 0, -130], 0, 'stem', 8); leaf(3, -40, 58, deg(-160), 15, 'leaf', 6); leaf(4, -56, 56, deg(-24), 15, 'leafC', 6); for (let i = 0; i < 9; i++) at(0, -150, 1, () => curve([16, -7, 42, -11, 52, 0, 42, 11, 16, 7], 'petalB', 'ink', 5, 1), i / 9 * TAU); oval(0, -150, 19, 18, 'eye', 'ink', 6); }
}
const KIND = ['sprout', 'cactus', 'fern', 'tulip', 'ivy', 'daisy'];
/* ---------- things on the set ---------- */
const RX = 150, RY = 330, RW = 780, RH = 700, FL = 1030; // the room
const flood = f => { c.fillStyle = k(f); c.fillRect(-6000, -6000, 13000, 13000); };
function cam(x, y, s, fn, sx = 540, sy = 640) { c.save(); c.translate(sx, sy); c.scale(s, s); c.translate(-x, -y); const z = Z; Z *= s; fn(); Z = z; c.restore(); }
function jolt(t, t0, a = 11) { const u = t - t0; return u < 0 || u > .34 ? [0, 0] : [sin(u * 91) * a * .5 * (1 - u / .34), cos(u * 73) * a * (1 - u / .34)]; }
function fit(str, size, font, max) { c.font = size + 'px ' + font; const w = c.measureText(str).width; return w > max ? size * max / w : size; }
function cap(t, a, b, str, o = {}) {
  if (!on(t, a, b)) return; const q = out3(seg(t, a, a + .2)), s = fit(str, o.size || 64, 'Hand', 1000);
  c.globalAlpha = q; say(str, o.x || 540, (o.y || 1264) + (1 - q) * 14, s, { col: o.col || 'ink' }); c.globalAlpha = 1;
}
const plate = a => { c.globalAlpha = a; c.fillStyle = k('paper'); c.fillRect(-10, 1176, 1100, 200); S(99); line(-20, 1176, 1100, 1176, 8); c.globalAlpha = 1; };
const shell = () => { S(400); box(RX, RY, RW, RH, 'wall', 'ink', 12); };
const pane = (x, y, w, h, f) => { S(410); box(x, y, w, h, f || 'white', 0); };
const frame = (x, y, w, h) => { S(411); line(x + w / 2, y, x + w / 2, y + h, 5); line(x, y + h * .5, x + w, y + h * .5, 5); box(x, y, w, h, 0, 'ink', 8); box(x - 16, y + h, w + 32, 17, 'white', 'ink', 6); };
const chair = (x, y, s) => at(x, y, s, () => { S(420); line(-34, 0, -30, -110, 8); line(34, 0, 32, -110, 8); line(34, -118, 42, -246, 8); line(-4, -118, 2, -240, 8); line(0, -236, 43, -240, 8); line(-1, -184, 38, -188, 6); box(-42, -124, 86, 16, 'white', 'ink', 7); });
function armchair(x, y, s, fn) {
  at(x, y, s, () => {
    S(430); curve([-104, -16, -116, -150, -104, -252, -60, -284, 0, -288, 60, -284, 104, -252, 116, -150, 104, -16], 'violet', 'ink', 8, 1); box(-92, -84, 184, 62, 'pink', 'ink', 7);
    fn(); S(431); for (const e of [-1, 1]) { curve([e * 84, -10, e * 82, -104, e * 96, -132, e * 126, -134, e * 144, -106, e * 142, -10], 'violet', 'ink', 8, 1); line(e * 120, -8, e * 120, 0, 10); }
  });
}
const clock = (x, y, r, h) => { S(440); oval(x, y, r, r, 'white', 'ink', 7); line(x, y, x + sin(h * TAU) * r * .68, y - cos(h * TAU) * r * .68, 6); line(x, y, x + sin(h * TAU / 12) * r * .42, y - cos(h * TAU / 12) * r * .42, 7); dot(x, y, 5); };
function parcel(x, y, w, h, i, r = 0) { at(x + w / 2, y + h / 2, 1, () => { S(500 + i); box(-w / 2, -h / 2, w, h, i % 3 ? 'card' : 'cardB', 'ink', 6); line(-w * .06, -h / 2, -w * .06, h / 2, 3.5); line(w * .06, -h / 2, w * .06, h / 2, 3.5); if (w > 90) { box(w * .16, -h * .3, w * .22, h * .22, 'white', 'ink', 3.5); } }, r); }
const post = (x, y, s, r, i = 0) => at(x, y, s, () => { S(600 + i); box(-38, -25, 76, 50, 'white', 'ink', 5.5); poly([-38, -25, 0, 6, 38, -25], 0, 'ink', 4.5, 1); }, r);
const bin = (x, y, s, lid = 0) => at(x, y, s, () => { S(450); poly([-54, -122, -43, 0, 43, 0, 54, -122], 'pink', 'ink', 7); line(-22, -104, -18, -16, 4.5); line(0, -104, 0, -16, 4.5); line(22, -104, 18, -16, 4.5); at(56, -128, 1, () => { curve([-120, 0, -104, -22, -56, -32, -8, -22, 8, 0], 'pink', 'ink', 7, 1); line(-68, -34, -44, -34, 8); }, lid); });
const broom = (x, y, s, r) => at(x, y, s, () => { S(460); line(0, -56, 0, -292, 9); poly([-20, -62, -44, 0, 44, 0, 20, -62], 'card', 'ink', 6); line(-14, -40, -22, -4, 3.5); line(0, -42, 0, -4, 3.5); line(14, -40, 22, -4, 3.5); }, r);
const heap = (x, y, s, green = 0) => at(x, y, s, () => { S(470); curve([-66, 0, -44, -24, -16, -42, 14, -44, 42, -26, 66, 0], 'soil', 'ink', 6, 1); dot(-20, -14, 3, 'white'); dot(16, -22, 3, 'white'); dot(30, -8, 2.5, 'white'); at(0, -44, 1, () => tint(Math.max(K, green), () => tuft(.7, 1.15))); });
function house(x, y, w, h, f, cols, rows, i, lit) { // a block with windows
  S(700 + i); box(x, y - h, w, h, f, 'ink', 7); const gx = w / cols, gy = h / rows;
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const u = hash(i * 31 + a * 7 + b * 13); c.fillStyle = lit ? lit(a, b, u) : u > .5 ? '#f6f6f4' : '#8d8d8c'; c.fillRect(x + gx * (a + .24), y - h + gy * (b + .26), gx * .52, gy * .48); if (gx * Z > 30) { c.strokeStyle = k('ink'); c.lineWidth = lw(4); c.strokeRect(x + gx * (a + .24), y - h + gy * (b + .26), gx * .52, gy * .48); } }
}
function tree(x, y, s, i) {
  at(x, y, s, () => {
    S(300 + i);
    if (i % 3 === 1) { poly([-13, 0, -9, -80, 9, -80, 13, 0], 'bark', 'ink', 6); for (let j = 0; j < 3; j++) { const w = 104 - j * 24, b = -58 - j * 84; curve([-w, b, -w * .5, b - 10, 0, b + 6, w * .5, b - 10, w, b, w * .42, b - 66, 0, b - 136, -w * .42, b - 66], j === 1 ? 'leaf' : 'leafB', 'ink', 6.5, 1); } }
    else { poly([-15, 0, -9, -170, 9, -170, 15, 0], 'bark', 'ink', 6); line(0, -120, 32, -168, 8, 'bark'); foliage([[-52, -192, 62, 'leafB'], [54, -196, 64, 'leafB'], [0, -250, 76, i % 2 ? 'leaf' : 'leafB'], [-22, -272, 44, i % 2 ? 'leafC' : 'leaf'], [44, -222, 34, 'leaf']], 13); }
  });
}
const HERO = [
  { p: bez(-20, 10, -90, -6, -150, 26, -226, 34), w: 50, v: 12 }, { p: bez(20, 10, 100, -6, 160, 24, 236, 36), w: 50, v: 12 }, { p: bez(0, 14, -40, 18, -70, 40, -104, 54), w: 40, v: 10 }, { p: bez(0, 14, 50, 18, 80, 40, 120, 52), w: 40, v: 10 },
  { p: bez(0, 26, -10, -110, 12, -260, 0, -420), w: 112, v: 70 }, { p: bez(-6, -320, -30, -420, -120, -460, -215, -560), w: 54, v: 20 }, { p: bez(6, -320, 40, -420, 130, -460, 220, -550), w: 52, v: 20 }, { p: bez(0, -400, -10, -500, -40, -580, -70, -680), w: 56, v: 18 }, { p: bez(0, -400, 20, -500, 60, -570, 90, -670), w: 52, v: 18 }
].map(L => Object.assign(L, { a: 0, b: .01 }));
const CROWN = [[-262, -552, 118, 'leafB'], [262, -552, 118, 'leafB'], [-132, -545, 118, 'leafB'], [132, -540, 118, 'leafB'], [0, -590, 136, 'leafB'], [-212, -672, 128, 'leaf'], [212, -672, 128, 'leaf'], [-82, -762, 134, 'leaf'], [86, -768, 134, 'leaf'], [0, -690, 130, 'leaf'], [-128, -786, 82, 'leafC'], [50, -822, 88, 'leafC'], [-252, -706, 66, 'leafC'], [176, -724, 64, 'leafC']];
function hero(x, y, s, o = {}) {
  at(x, y, s, () => {
    S(320); limbs(o.limbs || HERO, 2, 'bark', 13);
    c.strokeStyle = k('barkB'); c.lineWidth = lw(5); for (const [a, b, d] of [[-22, -60, 70], [14, -130, 90], [-8, -240, 60], [28, -40, 50]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a - 6, b - d / 2, a + 3, b - d); c.stroke(); }
    if (o.under) o.under(); if (o.bare) return;
    foliage(CROWN, 15);
    c.strokeStyle = k('ink'); c.lineWidth = lw(4.5); S(321);
    for (const [a, b] of [[-240, -600], [-150, -690], [-40, -640], [70, -720], [180, -620], [-60, -800], [120, -820], [250, -680], [20, -560], [-190, -520], [150, -510], [-130, -780]]) { c.beginPath(); c.arc(a + nz() * 2, b, 13, .25, PI - .25); c.stroke(); }
    for (const [a, b, f] of [[-200, -640, 'petal'], [-20, -745, 'petal'], [140, -700, 'petalB'], [230, -560, 'petal'], [-110, -560, 'petalB'], [70, -600, 'petal'], [-270, -560, 'petalB'], [60, -850, 'petalB']]) at(a, b, 1.15, () => { for (let j = 0; j < 5; j++) { const q = j / 5 * TAU; dot(cos(q) * 9, sin(q) * 9, 7.5, f); } dot(0, 0, 5, 'eye'); });
  });
}
const flower = (x, y, s, i) => at(x, y, s, () => { S(340 + i); const sw = sin(T * 1.7 + i) * 4; curve([0, 0, 2, -22, sw, -44], 0, 'stem', 5); leaf(1, -14, 20, deg(-30), 6, 'leafC', 3.5); for (let j = 0; j < 5; j++) { const q = j / 5 * TAU; oval(sw + cos(q) * 10, -48 + sin(q) * 10, 7.5, 7.5, ['petal', 'petalB', 'yellow', 'violet', 'orange'][i % 5], 'ink', 3.2); } dot(sw, -48, 5.5, i % 5 === 2 ? 'orange' : 'eye'); });
const blades = (x, y, s = 1) => { c.strokeStyle = k('leafB'); c.lineWidth = lw(5 * s); for (const d of [-9, 0, 9]) { c.beginPath(); c.moveTo(x + d * .5 * s, y); c.quadraticCurveTo(x + d * .6 * s, y - 12 * s, x + d * 1.3 * s, y - 24 * s); c.stroke(); } };
const butterfly = (x, y, s, i) => at(x + sin(T * 1.3 + i) * 40, y + cos(T * 1.9 + i * 2) * 26, s, () => { S(350 + i); const f = Math.abs(sin(T * 9 + i)); for (const e of [-1, 1]) curve([0, 0, e * 26 * f, -24, e * 34 * f, -4, e * 14 * f, 4, e * 22 * f, 20, 0, 8], ['yellow', 'petal', 'violet'][i % 3], 'ink', 4, 1); line(0, -8, 0, 12, 5); }, .3);
const cloud = (x, y, s) => { c.fillStyle = k('white'); c.beginPath(); for (const [a, b, r] of [[-70, 0, 34], [-28, -22, 46], [26, -16, 42], [70, 2, 32]]) { c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.rect(x - 70 * s, y, 140 * s, 33 * s); c.fill(); };
function sunface(x, y, r, o = {}) {
  at(x, y, r / 60, () => {
    S(360); c.strokeStyle = k('ink'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + T * .25, q = i % 2 ? 88 : 98; line(cos(a) * 74, sin(a) * 74, cos(a) * q, sin(a) * q, 7, o.ray || 'ink'); }
    oval(0, 0, 60, 60, 'sun', 'ink', 7); const [lx, ly] = o.look || [0, 0];
    for (const e of [-1, 1]) { if (o.shut) { c.beginPath(); c.arc(lx * 16 + e * 18, ly * 12 - 4, 8, PI, TAU); c.lineWidth = lw(5); c.stroke(); } else dot(lx * 16 + e * 18, ly * 12 - 6, 6.5); }
    smile(lx * 16, ly * 12 + 16, 13, o.mouth ?? .6, 5.5); if (K > .5) { blob(lx * 16 - 32, ly * 12 + 10, 9, 6, 'orange'); blob(lx * 16 + 32, ly * 12 + 10, 9, 6, 'orange'); }
  });
}

/* ---------- part one: potted ---------- */
function sTitle(t) {
  K = 0; flood('paper'); const g = back(seg(t, .5, 1.05)), dr = ease(seg(t, 2.2, 2.9));
  say('A potted history', 540, 300, fit('A potted history', 132, 'HandB', 940), { font: 'HandB' });
  pot(540, 1030, 2.1); if (g > 0) at(540, 1030 - 165 * 2.1, 2.1 * g, () => { S(200); const a = lerp(42, 112, dr); curve([0, 0, 3, -50, 0, -96], 0, 'stem', 8); leaf(0, -94, 74, deg(-90 - a) + sin(T * 2) * .03, 20, 'leaf', 6); leaf(0, -94, 70, deg(-90 + a) + sin(T * 2) * .03, 20, 'leafC', 6); });
  say('of civilisation', 540, 1190, 76);
}
function wood(t) { // where we started
  flood('sky'); const g = c.createLinearGradient(0, 200, 0, 900); g.addColorStop(0, k('sky')); g.addColorStop(1, k('skyB')); c.fillStyle = g; c.fillRect(-50, -50, 1200, 1100);
  cloud(760 + t * 6, 190, 1.2); cloud(960 + t * 4, 330, .8);
  S(310); curve([-80, 760, 120, 640, 380, 720, 640, 590, 860, 690, 1160, 600, 1160, 1100, -80, 1100], 'hill', 'ink', 5, 1); curve([-80, 860, 200, 770, 500, 850, 800, 740, 1160, 830, 1160, 1100, -80, 1100], 'hillB', 'ink', 5, 1);
  for (const [x, y, s, i] of [[60, 890, .55, 1], [560, 900, .62, 1], [660, 905, .5, 0], [830, 880, .6, 4], [1030, 900, .62, 1]]) tree(x, y, s, i);
  S(311); curve([-80, 985, 200, 972, 540, 990, 880, 974, 1160, 988, 1160, 1500, -80, 1500], 'grass', 'ink', 7, 1);
  tree(720, 992, 1.0, 1); tree(930, 1000, 1.35, 3); tree(560, 986, .9, 2);
  S(312); curve([-80, 1150, 200, 1136, 540, 1154, 880, 1138, 1160, 1150, 1160, 1500, -80, 1500], 'soil', 'ink', 6, 1); for (let i = 0; i < 16; i++) blob(40 + i * 69, 1185 + hash(i) * 130, 5 + hash(i + 9) * 5, 4, 'soilB');
  hero(255, 1010, 1.0);
  person(425, 1040, .92, { sit: 'side', dir: 1, shut: 1, mouth: .7, perk: .9, bloom: 1, lean: -.14, look: [.3, .2], L: [-30, -60], R: [44, -60], id: 11 });
  baby(lerp(560, 690, ease(seg(t, 0, 2.6))), 1078, .95, { crawl: seg(t, 0, 2.6) * 15, perk: .8, mouth: t > 1.5 ? 'grin' : .7 });
  mouse(850, 1086, .95, { dir: -1, up: t > 1.2 ? 1 : 0 });
  const b = out3(seg(t, .3, 1.9)); bird(lerp(1180, 600, b), lerp(560, 930, b) - sin(b * PI) * 60, .95, { dir: -1, flap: b < 1 ? t * 26 : null });
  flower(90, 1096, 1, 0); flower(160, 1118, .9, 2); flower(960, 1112, 1, 1); flower(1020, 1086, .85, 4); flower(480, 1120, .8, 3); butterfly(560, 760, .8, 0); butterfly(880, 860, .7, 1); blades(330, 1120); blades(740, 1124); blades(620, 1020); blades(1000, 1040);
}
function sForest(t) { K = 1; wood(t); cap(t, .5, 9, 'Once there was room.', { col: '#fff6df' }); }
function roller(x, y, t) {
  at(x, y, 1, () => {
    S(480); const r = t * 9; oval(0, -84, 84, 84, 'violet', 'ink', 9); for (let i = 0; i < 3; i++) { const a = r + i / 3 * TAU; line(cos(a) * 20, -84 + sin(a) * 20, cos(a) * 62, -84 + sin(a) * 62, 7); } dot(0, -84, 12);
    line(0, -84, -120, -150, 15); rbox(-330, -210, 230, 130, 12, 'pink', 'ink', 9); line(-130, -210, -130, -300, 14); for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; c.globalAlpha = 1 - q; oval(-130 - q * 70, -318 - q * 100, 12 + q * 26, 12 + q * 24, 'shirt', 'ink', 5); } c.globalAlpha = 1;
    at(-235, -196, .74, () => person(0, 76, 1, { dir: 1, hair: 'cactus', shirt: 'blue', id: 12, look: [.9, 0], mouth: .5, R: [66, -150], legs: 1 })); rbox(-334, -140, 238, 62, 10, 'pink', 'ink', 9); line(-318, -210, -318, -420, 8); line(-148, -210, -148, -420, 8); poly([-345, -420, -120, -420, -132, -448, -333, -448], 'violet', 'ink', 8);
    oval(-262, -56, 58, 58, 'blue', 'ink', 9); for (let i = 0; i < 4; i++) { const a = r * 1.5 + i / 4 * TAU; line(-262, -56, -262 + cos(a) * 40, -56 + sin(a) * 40, 5); } dot(-262, -56, 10);
  });
}
function patch(x, w, kind, q = 1) { // what is left of it, with its colour
  tint(q, () => {
    S(490); c.save(); c.beginPath(); c.rect(x, 300, w, 716); c.clip(); c.fillStyle = k('sky'); c.fillRect(x, 300, w, 700); S(491); curve([x - 30, 960, x + w / 2, 940, x + w + 30, 960, x + w + 30, 1100, x - 30, 1100], 'grass', 'ink', 6, 1); c.restore();
    if (kind === 'park') { tree(x + 78, 966, .74, 2); tree(x + 178, 958, .92, 3); tree(x + 268, 968, .72, 1); flower(x + 40, 1000, .8, 0); flower(x + 220, 1004, .8, 2); } else tree(x + w / 2, 972, .62, 3);
  });
  S(492); box(x, 300, w, 720, 0, 'ink', 7);
  if (kind === 'park') { for (let i = 0; i <= 11; i++) line(x + 8 + i * (w - 16) / 11, 1020, x + 8 + i * (w - 16) / 11, 936, 6); line(x, 952, x + w, 952, 6); at(x + w / 2, 985, 1, () => { S(493); box(-84, -38, 168, 60, '#f6f6f4', 'ink', 5); say('KEEP OFF', 0, 9, 31, { font: 'Label', col: '#1c1c1e' }); }); }
  else for (let i = 0; i < 5; i++) { const px = x + 14 + i * (w - 28) / 4; poly([px - 9, 1020, px - 9, 962, px, 950, px + 9, 962, px + 9, 1020], 'white', 'ink', 5); }
}
function sTarmac(t) {
  const X = lerp(-120, 1560, seg(t, 0, 2.4)), slam = (a, t0) => t < t0 - .2 ? null : lerp(-1500, 0, in3(seg(t, t0 - .2, t0))), z = ease(seg(t, 5.75, 7.0));
  let [jx, jy] = jolt(t, 4.0, 16); const j2 = jolt(t, 5.1, 26); jx += j2[0]; jy += j2[1];
  K = 1; if (X < 1130) wood(4 + t);
  cam(lerp(540, 562, z), lerp(675, 690, z), lerp(1, 3.1, z), () => {
    c.save(); c.beginPath(); c.rect(-300, -2000, X + 300, 5000); c.clip(); K = 0; flood('paper');
    for (const [x, w, h, cl, rw, i] of [[-30, 120, 380, 2, 5, 1], [96, 110, 300, 2, 4, 2], [330, 130, 420, 2, 6, 3], [470, 120, 350, 2, 5, 4], [600, 140, 450, 3, 6, 5], [870, 110, 360, 2, 5, 6], [985, 140, 430, 2, 6, 7]]) { const q = spring(seg(t, .15 + x / 760, .75 + x / 760)); if (q > 0) at(0, 985, 1, () => house(x, 0, w, h * q, '#d6d6d3', cl, rw, i, (a, b, u) => u > .6 ? '#e9e9e6' : '#bebebb')); }
    c.fillStyle = '#55555a'; c.fillRect(-300, 1020, 1900, 66); S(311); line(-300, 1020, 1400, 1020, 8); line(-300, 1086, 1400, 1086, 7); for (let i = -2; i < 12; i++) line(i * 120, 1053, i * 120 + 56, 1053, 7, '#e4e4e1');
    for (const [x, w, h, cl, rw, i, t0] of [[-50, 155, 500, 2, 5, 11, .42], [118, 262, 690, 3, 6, 12, .82], [742, 160, 590, 2, 6, 13, 1.72], [914, 220, 740, 3, 7, 14, 1.96]]) {
      const q = spring(seg(t, t0, t0 + .6)); if (q <= 0) continue; house(x, 1020, w, h * q, ['#c2c2bf', '#b4b4b1'][i % 2], cl, rw, i);
      if (i === 12 && q > .8) { const wx = x + 54, wy = 1020 - 300 * q; S(495); box(wx, wy, 154, 128, '#f6f6f4', 'ink', 7); c.save(); c.beginPath(); c.rect(wx + 3, wy + 3, 148, 122); c.clip(); person(wx + 50, wy + 194, .6, { id: 11, perk: -.5, mouth: -.3, look: [.5, 0], wide: t < 2.6 }); baby(wx + 112, wy + 128, .66, { pose: 'sit', look: [.5, -.2], mouth: 'o', perk: .4 }); c.restore(); S(496); box(wx, wy, 154, 128, 0, 'ink', 7); }
    }
    if (t < 5.3) { if (t < 4.0) patch(396, 330, 'park'); else patch(505, 112, 'garden'); }
    const a = slam(0, 4.0); if (a !== null) { house(392, 1020 + a, 112, 640, '#a9a9a7', 2, 7, 21); house(618, 1020 + a, 112, 600, '#a9a9a7', 2, 7, 22); }
    const b = slam(0, 5.1); if (b !== null) at(0, b, 1, () => {
      S(497); box(352, 210, 420, 810, '#cdcdca', 'ink', 9); for (let i = 0; i < 3; i++) for (let r = 0; r < 5; r++) if (!(r > 1 && r < 4) ) { c.fillStyle = hash(i * 5 + r) > .5 ? '#f6f6f4' : '#8d8d8c'; c.fillRect(392 + i * 124, 246 + r * 156, 92, 96); c.strokeStyle = '#1c1c1e'; c.lineWidth = lw(5); c.strokeRect(392 + i * 124, 246 + r * 156, 92, 96); }
      pane(452, 560, 220, 250); tint(1 - ease(seg(t, 6.2, 6.9)), () => { pot(562, 810, .62); at(562, 810 - 102, .62, () => { S(200); plant('sprout', 0); }); }); frame(452, 560, 220, 250);
    });
    c.restore();
  }, 540 + jx, 675 + jy);
  if (X < 1560) { K = 0; roller(X, 1022, t); }
  K = 0; cap(t, 1.75, 2.95, 'Then there were rooms.'); cap(t, 2.95, 4.0, 'A park.'); cap(t, 4.05, 5.1, 'A garden.'); if (t < 6.1) cap(t, 5.15, 6.1, 'A pot.');
}
const SLOW = 5.3, FAST = .92; // one slow day, then three quick ones
function winter(t) { let u, day = 0; if (t < SLOW) u = t / SLOW; else { const q = (t - SLOW) / FAST; day = 1 + Math.floor(q); u = q % 1; } return { u, day, v: ease(seg(u, .25, .33)) * (1 - ease(seg(u, .69, .77))) }; }
function sCommute(t) {
  K = 0; const slow = SLOW, fast = FAST, { u, day, v } = winter(t), night = mix('#3c3c43', '#e4e4e1', v);
  c.fillStyle = night; c.fillRect(-20, -20, 1120, 960); c.fillStyle = mix('#b4b4b2', '#e4e4e1', v); c.fillRect(-20, 940, 1120, 440);
  if (v < .9) { c.globalAlpha = 1 - v; for (let i = 0; i < 22; i++) dot(40 + hash(i) * 1000, 40 + hash(i + 40) * 560, 2.5 + hash(i + 80) * 2.5, '#f6f6f4'); c.beginPath(); c.arc(520, 230, 58, 0, TAU); c.fillStyle = '#f6f6f4'; c.fill(); c.beginPath(); c.arc(548, 214, 50, 0, TAU); c.fillStyle = night; c.fill(); c.globalAlpha = 1; }
  const w = seg(u, .27, .75), f = .5 + 4 * Math.pow(w - .5, 3), top = on(w, .3, .74);
  if (w > 0 && w < 1) sunface(540 - cos(PI * f) * 440, 940 - sin(PI * f) * 690, 66, { look: w < .3 ? [.5, -.3] : w < .46 ? [-1, .9] : w < .62 ? [1, .9] : w < .74 ? [0, 1] : [.4, .8], mouth: w < .46 ? .8 : w < .62 ? .1 : -.8 });
  // home, and the office
  const dim = mix('#8f8f92', '#f6f6f4', v), atwork = on(u, .25, .76), lamp = u < .05 || u > .965 ? '#ffffff' : mix('#5c5c62', '#bababa', v);
  S(510); box(48, 720, 236, 222, dim, 'ink', 8); poly([22, 726, 166, 594, 310, 726], mix('#6e6e74', '#a9a9a7', v), 'ink', 8); box(78, 774, 76, 72, lamp, 'ink', 7); line(116, 774, 116, 846, 5); box(196, 800, 66, 142, mix('#55555b', '#7c7c7c', v), 'ink', 7); dot(208, 876, 5);
  house(716, 942, 320, 700, mix('#7d7d83', '#cdcdca', v), 4, 8, 31, (a, b, h) => atwork || h > .72 ? '#ffffff' : mix('#4b4b52', '#8d8d8c', v));
  S(511); box(742, 792, 76, 150, mix('#55555b', '#7c7c7c', v), 'ink', 7); box(846, 560, 162, 132, '#ffffff', 'ink', 8);
  c.save(); c.beginPath(); c.rect(850, 564, 154, 124); c.clip(); if (atwork) { S(512); box(930, 606, 56, 44, 'violet', 'ink', 5); line(958, 650, 958, 668, 6); person(892, 742, .58, { back: 1, perk: -.9, id: 11, R: [60, -130], L: [-50, -110] }); S(513); box(836, 668, 190, 50, 'cardB', 'ink', 6); } else { c.fillStyle = mix('#4b4b52', '#bababa', v); c.fillRect(840, 560, 180, 140); } c.restore(); S(514); box(846, 560, 162, 132, 0, 'ink', 8);
  c.fillStyle = '#55555a'; c.fillRect(-20, 944, 1120, 70); S(515); line(-20, 943, 1100, 943, 8); line(-20, 1014, 1100, 1014, 7);
  const go = seg(u, .02, .25), home = seg(u, .77, .965); if ((go > 0 && go < 1) || (home > 0 && home < 1)) { const g = go < 1 ? go : 1 - home, x = lerp(232, 778, g); person(x, 944, .66, { dir: go < 1 ? 1 : -1, walk: x / 17, perk: -.8, id: 11, mouth: -.5, lean: go < 1 ? .1 : -.1, look: [go < 1 ? .8 : -.8, .7], over: () => { const e = go < 1 ? 1 : -1; S(516); rbox(-62 * e - 26, -98, 52, 40, 6, 'blue', 'ink', 6); } }); }
  cap(t, .15, 1.5, 'In before it’s light.'); cap(t, 1.75, 2.95, 'The sun came up.'); cap(t, 2.95, 4.3, 'Nobody saw.'); if (day > 0 && day < 4) cap(t, slow + (day - 1) * fast, slow + day * fast, ['', 'December.', 'January.', 'February.'][day]);
}
const indoors = (j, fn) => at(540 - 540 * 1.2 + j[0], 1094 - FL * 1.2 + j[1], 1.2, fn); // the room, close to
function sIntruders(t) { // the mouse, the bird and the soil come to call
  K = 0; flood('paper'); const A = 3.0, B = 5.9; let j = [0, 0];
  for (const [q, a] of [[1.75, 12], [3.85, 18], [4.75, 10], [6.95, 12], [8.3, 14]]) { const z = jolt(t, q, a); j = [j[0] + z[0], j[1] + z[1]]; }
  indoors(j, () => {
    shell(); const wx = 222, wy = 430, ww = 226, wh = 262;
    pane(wx, wy, ww, wh, '#dcdcd9');
    if (t >= A && t < B) { // the bird, outside
      const u = t - A, fly = seg(u, .1, .85), hit = u >= .85, sl = ease(seg(u, 1.25, 2.6)) * 58; c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
      if (!hit) bird(lerp(wx + 20, wx + 118, fly), lerp(wy + 40, wy + 100, fly) - sin(fly * PI) * 20, lerp(.12, 1.35, in3(fly)), { flap: t * 30 });
      else at(wx + 118, wy + 100 + sl, 1, () => { S(71); oval(0, 0, 46, 38, 'bird', 'ink', 7); oval(0, 12, 26, 20, 'white', 0); for (const e of [-1, 1]) curve([e * 30, -10, e * 74, -40, e * 88, -14, e * 68, 8, e * 34, 14], 'bird', 'ink', 6, 1); line(-14, -14, -6, -6, 4.5); line(-6, -14, -14, -6, 4.5); line(6, -14, 14, -6, 4.5); line(14, -14, 6, -6, 4.5); poly([-8, 2, 8, 2, 0, 14], 'yellow', 'ink', 4.5); line(-12, 36, -18, 52, 5); line(12, 36, 18, 52, 5); });
      c.restore(); if (hit && u < 1.15) { S(412); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; line(wx + 118 + cos(a) * 92, wy + 100 + sin(a) * 84, wx + 118 + cos(a) * 128, wy + 100 + sin(a) * 118, 7); } }
    }
    frame(wx, wy, ww, wh); if (t >= A && t < B) label('MESS', wx + 112, wy + 232, .95, -.06, t - 4.75);
    bin(872, FL - 4, .95, t > 7.75 && t < 8.3 ? -1.15 : 0);
    if (t < A) { // the mouse says hello
      const inn = ease(seg(t, .15, .85)), off = in3(seg(t, 2.45, 2.95)), mx = lerp(110, 318, inn) - off * 260, up = t > .9 && t < 2.3;
      c.save(); c.beginPath(); c.rect(RX + 6, RY, RW, RH + 20); c.clip(); mouse(mx, FL - 6, 1.35, { dir: off > 0 ? -1 : 1, run: inn < 1 || off > 0 ? t * 30 : 0, up: up ? t < 1.75 ? 1 : .3 : 0 }); c.restore();
      if (off < .6) label('PEST', 300 - off * 260, FL - 62, .82, -.09, t - 1.75);
      baby(486, FL - 6, 1.2, { pose: 'sit', look: [-.8, .1], mouth: t > 1.0 && t < 1.75 ? 'grin' : t >= 1.75 ? 'o' : .7, L: t > 1.0 && t < 1.75 ? [-54, -84 + sin(t * 16) * 12] : [-37, -34], perk: t > 1.75 ? 0 : .8 });
      const jump = seg(t, 1.1, 1.42), jy = lerp(0, 124, out3(jump)) + sin(jump * PI) * 90, jx = lerp(655, 745, jump); chair(750, FL - 6, 1.0);
      person(jx, FL - 6 - jy, 1.12, { id: 11, look: [-.9, t > 1.1 ? .6 : .2], wide: t > .95, mouth: t > .95 ? 'eek' : -.2, brow: t > .95 ? -1 : 0, perk: t > .95 ? 1 : -.5, L: t > 1.1 ? [-66 + sin(t * 40) * 4, -258] : null, R: t > 1.1 ? [66 - sin(t * 40) * 4, -258] : null });
    } else if (t < B) {
      const u = t - A; baby(560, FL - 6, 1.2, { pose: 'sit', look: [-.8, -.9], mouth: u > .85 ? 'o' : 'grin', L: [-50, -112 + sin(t * 9) * 5], R: [34, -118 + cos(t * 9) * 5], perk: u > .85 ? .1 : .9 }); chair(770, FL - 6, 1.0);
      person(690, FL - 6, 1.12, { id: 11, look: [-.9, -.1], shut: u > .85 && u < 1.2, brow: u > .6 ? -.8 : 0, mouth: u > .85 ? -.9 : -.2, perk: u > .85 ? .6 : -.5, L: u > .85 ? [-38, -196] : null, R: u > .85 ? [38, -196] : null, armsFront: 1, lean: u > .85 ? .07 : 0 });
    } else { // the soil: the baby has made a friend
      const walk = seg(t, 7.0, 7.35), push = ease(seg(t, 7.4, 8.05)), bx = lerp(690, 262, ease(walk)), px = push > 0 ? lerp(262, 742, push) : bx, hx = lerp(352, 846, push), gone = push >= 1;
      baby(500, FL - 6, 1.2, { pose: 'sit', look: t < 7.4 ? [-.9, .5] : [clamp((hx - 500) / 250, -.9, .9), .5], mouth: t < 6.9 ? 'grin' : 'o', L: t < 6.9 ? [-62, -40 + sin(t * 8) * 8] : t < 8 ? [-37, -34] : null, perk: t < 6.9 ? .9 : lerp(.5, -.7, seg(t, 7.4, 8.4)) });
      if (!gone) { person(px, FL - 6, 1.12, { id: 11, dir: walk > 0 && walk < 1 ? -1 : push > 0 ? 1 : 0, walk: (walk > 0 && walk < 1) || push > 0 ? t * 15 : null, look: push > 0 ? [.9, .7] : [-.9, .6], wide: t < 7, brow: 1, mouth: t < 6.95 ? 'o' : -.7, perk: -.2, R: push > 0 ? [64, -150] : null, L: push > 0 ? [40, -116] : null, over: push > 0 || walk > .2 ? () => broom(push > 0 ? 92 : 56, 0, .84, push > 0 ? -.2 + sin(t * 30) * .06 : .05) : null }); }
      else person(700, FL - 6, 1.12, { id: 11, look: [0, 0], mouth: .5, perk: -.4, L: [-60, -84], R: [60, -84] });
      const drop = seg(t, 8.05, 8.25); if (drop < 1) { heap(hx + drop * 26, FL - 6 - sin(drop * PI * .8) * 190, 1.25 * (1 - drop * .45)); label('DIRT', hx - 4, FL - 112, .82, .07, drop > 0 ? -1 : t - 6.95); }
      if (t > 8.3 && t < 8.6) for (let i = 0; i < 5; i++) { const q = (t - 8.3) / .3; c.globalAlpha = 1 - q; oval(872 + (i - 2) * 34 * (1 + q), 872 - q * 60 - Math.abs(i - 2) * -8, 10 + q * 9, 9 + q * 8, 'white', 'ink', 4); c.globalAlpha = 1; }
    }
  });
  cap(t, .25, 2.9, 'Whatever got in was given a name.'); cap(t, 8.45, 99, 'There. Clean.');
}

/* the plant becomes the person, and the pot becomes the room: m runs 0 to 1 */
function plantPerson(m, t) {
  const s = 1.3, F = FL - 6, e = ease(m), base = lerp(722, F, e), hx = lerp(606, 540, e), hy = lerp(446, F - 230 * s, e), hr = lerp(40, 50 * s, e), sway = sin(t * 1.7) * 5 * (1 - m), nx = hx + sway - (1 - e) * 8, ny = hy + lerp(28, 50, e), hipY = lerp(base - 4, F - 72 * s, e), hipX = lerp(534, 540, e);
  S(1); const wd = (a, b) => lerp(a, b * s, e);
  if (e > .02) for (const d of [-1, 1]) { line(hipX + d * 16 * s * e, hipY, 540 + d * 20 * s * e, F - 6, lerp(9, 10.5, e)); if (e > .6) blob(540 + d * 28 * s * e, F - 6 * s, 16 * s * e, 7.5 * s * e); }
  const mx = lerp(524, 540, e), my = (ny + hipY) / 2; // stem, then coat
  for (const d of [-1, 1]) { // leaves, then arms
    const ax = lerp(mx + d * 4, 540 + d * 27 * s, e), ay = lerp(my + 18 + d * 16, F - 166 * s, e), bx = lerp(mx + d * 128, 540 + d * 63 * s, e), by = lerp(my + 44 + d * 18, F - 98 * s, e), L = Math.hypot(bx - ax, by - ay), an = Math.atan2(by - ay, bx - ax), q = lerp(26, 0, seg(e, .15, .8));
    if (q > 2) leaf(ax, ay, L, an, q, d > 0 ? 'leaf' : 'leafC', 7); else limb(ax, ay, bx, by, d * 15, 0, 10.5); if (e > .7) oval(bx, by, 12.5 * seg(e, .7, 1), 12.5 * seg(e, .7, 1), 'skin', 'ink', 6);
  }
  const w1 = wd(4, 21), w2 = wd(4, 35), w3 = wd(4, 45); curve([nx - w1, ny, mx - w2, my, hipX - w3, hipY, hipX, hipY + wd(0, 7), hipX + w3, hipY, mx + w2, my, nx + w1, ny], 'shirt', 'ink', 9, 1);
  const pl = 1 - seg(e, .25, .85); if (pl > 0) for (let i = 0; i < 9; i++) at(hx + sway, hy, 1, () => curve([hr * .5, -9, hr + 34 * pl, -15, hr + 48 * pl, 0, hr + 34 * pl, 15, hr * .5, 9], 'petal', 'ink', 6.5, 1), i / 9 * TAU + .5 + sin(t) * .03);
  oval(hx + sway, hy, hr, hr * .93, 'skin', 'ink', 9);
  if (e > .75) { const q = seg(e, .75, 1); for (const d of [-1, 1]) q < .5 ? line(540 + d * 17 * s - 8, hy + 8, 540 + d * 17 * s + 8, hy + 8, 6) : dot(540 + d * 17 * s, hy + 9, 7.5); smile(540, hy + 40, 15, -.5, 6.5); }
  const tf = seg(e, .45, .95); if (tf > 0) at(540 + sway, hy - 46 * s, s * tf, () => hair('sprout', -.75));
}
const phone = { look: [0, .9], mouth: -.3, perk: -.75, armsFront: 1, L: [-15, -124], R: [17, -122], over: () => { S(520); rbox(-15, -152, 30, 46, 5, 'ink', 0); } };
function sPot(t) {
  K = 0; flood('paper'); const m = seg(t, 2.15, 3.35), e = back(m), j = jolt(t, 3.42, 20);
  indoors(j, () => {
    const L = lerp(540 - 190, RX, e), R = lerp(540 + 190, RX + RW, e), top = lerp(704, RY, e), bl2 = lerp(540 - 124, RX, e), br = lerp(540 + 124, RX + RW, e);
    S(400); if (m > 0) { poly([L, top, bl2, FL, br, FL, R, top], 'wall', 0); }
    if (m < 1) { const sy = lerp(722, FL, ease(m)), f = (sy - top) / (FL - top); poly([lerp(L, bl2, f), sy, bl2, FL, br, FL, lerp(R, br, f), sy], 'soil', 0); }
    if (m <= 0) { S(101); } plantPerson(m, t);
    S(400); if (m <= 0) { poly([540 - 168, 768, 540 - 124, FL, 540 + 124, FL, 540 + 168, 768], 'clay', 'ink', 12); poly([L, top, L + 9, 776, R - 9, 776, R, top], 'clayB', 'ink', 12); }
    else { poly([L, top, bl2, FL, br, FL, R, top], 0, 'ink', 12, 1); const lid = seg(t, 3.2, 3.42); if (lid > 0) { const a = lerp(-1.25, 0, in3(lid)); at(RX, RY, 1, () => line(0, 0, RW, 0, 12), a); } }
  });
  cap(t, .2, 2.3, 'One plant was allowed to stay.'); cap(t, 3.5, 99, 'Us.');
}

/* the tower: every cell a room, every room a pot */
const PX = 812, PY = 724;
function far(n, tx) { // a pot seen from across the street
  const y = FL - 6; c.fillStyle = k('wall'); c.fillRect(RX, RY, RW, RH); c.strokeStyle = k('ink'); c.lineWidth = lw(12); c.strokeRect(RX, RY, RW, RH); c.lineWidth = lw(8);
  const put = (f, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (f) { c.fillStyle = k(f); c.fill(); } c.stroke(); }, top = y - 245, leafy = (a, b, r, q = .55) => { c.beginPath(); c.ellipse(tx + a, top + b, r, r * q, a * .006, 0, TAU); c.fillStyle = k('leaf'); c.fill(); c.stroke(); }, stem = h => { c.beginPath(); c.moveTo(tx, top); c.lineTo(tx, top - h); c.stroke(); };
  put('clay', tx - 123, y - 198, tx - 90, y, tx + 90, y, tx + 123, y - 198); put('clayB', tx - 144, y - 250, tx - 138, y - 192, tx + 138, y - 192, tx + 144, y - 250);
  if (n === 0) { stem(170); leafy(-52, -205, 56, .4); leafy(52, -205, 56, .4); } else if (n === 1) { c.beginPath(); c.ellipse(tx, top - 96, 54, 116, 0, 0, TAU); c.fillStyle = k('leafB'); c.fill(); c.stroke(); } else if (n === 2) { for (const a of [-120, -62, 0, 62, 120]) leafy(a, -60 - (120 - Math.abs(a)) * .7, 50, .6); } else if (n === 3) { stem(190); put('petal', tx - 42, top - 200, tx - 46, top - 268, tx, top - 236, tx + 46, top - 268, tx + 42, top - 200); leafy(-44, -60, 60, .3); leafy(44, -60, 60, .3); } else if (n === 4) { for (const e of [-1, 1]) { leafy(e * 90, -40, 46); leafy(e * 150, 50, 40); leafy(e * 165, 130, 34); } } else { stem(200); leafy(-46, -70, 50, .35); leafy(46, -92, 50, .35); c.beginPath(); c.arc(tx, top - 226, 62, 0, TAU); c.fillStyle = k('petalB'); c.fill(); c.stroke(); dot(tx, top - 226, 26, 'eye'); }
}
function cell(i, j, t, flip, home) {
  at(i * PX, j * PY, 1, () => {
    if (!home && flip >= 1 && Z < .16) { far(Math.floor(hash(i * 17 + j * 53 + 5) * 6), 540 + (hash(i * 7 + j * 3) - .5) * 260); return; }
    shell(); if (home) { home(1 - 2 * flip); if (flip < .5) return; }
    const n = Math.floor(hash(i * 17 + j * 53 + 5) * 6), ty = home ? 0 : n, tx = 540 + (home ? 0 : (hash(i * 7 + j * 3) - .5) * 260);
    if (flip < .5) { const q = 1 - 2 * flip; if (!home) at(tx, FL - 6, 1, () => at(0, 0, 1.2, () => person(0, 0, 1, { hair: KIND[ty], shirt: ['shirt', 'blue', 'teal', 'yellow', 'violet', 'orange'][(n + i + 9) % 6], id: 20 + n + i * 5 + j, perk: -.7, mouth: -.4, look: [0, .6] }), 0), 0); if (q < 0) return; }
    else { const q = back((flip - .5) * 2); pot(tx, FL - 6, 1.5 * q); at(tx, FL - 6 - 160 * 1.5 * q, 1.5 * q, () => { S(200 + n); plant(KIND[ty], 0); }); }
  });
}
function city(s) { // grey blocks standing round the tower
  const g = 1030 + 6 * PY + 26; S(530); c.fillStyle = '#55555a'; c.fillRect(-60000, g, 120000, 900); line(-60000, g, 60000, g, 30);
  for (const [x, w, h, cl, rw, i] of [[-9200, 3000, 5200, 5, 9, 1], [-5600, 3200, 8200, 5, 14, 2], [3400, 3000, 6900, 5, 12, 3], [7000, 3300, 9400, 5, 16, 4], [-13800, 3900, 7600, 6, 12, 5], [11000, 3800, 6100, 6, 10, 6], [-18600, 4000, 5400, 6, 9, 7], [15600, 4200, 8000, 6, 13, 8]]) house(x, g, w, h, i % 2 ? '#cdcdca' : '#bdbdba', cl, rw, i, (a, b, u) => u > .62 ? '#f6f6f4' : '#9c9c9a');
}
function tower(t, s, wave, home) {
  const X0 = RX - 2 * PX - 40, TW = 4 * PX + RW + 80, Y0 = RY - 7 * PY - 40; S(531); box(X0, Y0, TW, 13 * PY + RH + 66, '#9c9c9a', 'ink', 14);
  const hw = 560 / s, hh = 760 / s;
  for (let j = -7; j <= 6; j++) for (let i = -2; i <= 2; i++) { if (Math.abs(i * PX) - 420 > hw || Math.abs(j * PY) - 420 > hh) continue; const d = Math.hypot(i, j * .9), q = wave(d); cell(i, j, t, q, i || j ? null : home); }
}
function homeRoom(t, q = 1) { // the baby crosses the floor, and meets the wall
  const go = seg(t, .1, 1.75), x = lerp(236, 806, go), hit = t > 1.75; const ph = ease(seg(t, .15, .5)); if (q > 0) at(540, FL - 6, 1, () => { c.scale(q, 1); person(0, 0, 1.3, Object.assign({ id: 11 }, phone, { look: [0, .9 * ph], L: [lerp(-63, -15, ph), lerp(-98, -124, ph)], R: [lerp(63, 17, ph), lerp(-98, -122, ph)], over: ph > .6 ? phone.over : null })); });
  if (t < 2.35) baby(x - (hit ? Math.exp(-(t - 1.75) * 5) * 14 : 0), FL - 6, 1.25, { crawl: go * 17, look: hit ? [.9, -.2] : [.6 + sin(t * 3) * .2, sin(t * 2.3) * .5], mouth: hit ? 'o' : .5, perk: hit ? .1 : .8 });
  else baby(836, FL - 6, 1.25, { pose: 'sit', look: t < 3.0 ? [.9, -.3] : [-.8, -.7], R: t < 3.0 ? [52, -70 + sin(t * 15) * 8] : [37, -34], mouth: 'o', perk: .5 });
  if (hit && t < 2.1) { S(521); for (let i = 0; i < 3; i++) { const a = -2.6 + i * .42; line(918 + cos(a) * 40, 862 + sin(a) * 40, 918 + cos(a) * 72, 862 + sin(a) * 72, 7); } }
  ask(t > 2.35 ? 836 : 880, 800, 1.0, t - 2.5);
}
function sTower(t) { // one long pull-back: the wall, the neighbours, the tower
  K = 0; flood('paper'); const z = ease(seg(t, 3.5, 7.6)), s = Math.exp(lerp(Math.log(1.2), Math.log(.104), z));
  cam(540, lerp(1030, 330, z), s, () => { if (s < .9) { city(s); tower(t, s, d => ease(seg(t, 5.3 + d * .16, 5.75 + d * .16)), q => homeRoom(t, q)); } else { shell(); homeRoom(t); } }, 540, lerp(1094, 620, z));
  plate(seg(t, 4.3, 4.5)); cap(t, 4.35, 5.8, 'Next door, the same.'); cap(t, 5.85, 99, 'Everybody got their own.');
}
/* what a person is */
const HUMAN = (() => {
  const L = (p, w, v, a, b) => ({ p, w, v, a, b }), R = [];
  R.push(L(bez(0, 20, 6, -60, -8, -160, 0, -260, 10), 118, 92, 0, .3), L(bez(0, -20, -8, 70, 8, 150, 0, 240, 10), 118, 104, 0, .3));
  for (const e of [-1, 1]) R.push(L(bez(e * 8, -190, e * 70, -290, e * 210, -300, e * 370, -372), 64, 14, .22, .66), L(bez(e * 6, -240, e * 46, -350, e * 140, -420, e * 236, -520), 58, 13, .28, .74), L(bez(e * 3, -250, e * 14, -360, e * 34, -450, e * 66, -590), 54, 12, .3, .78), L(bez(e * 170, -310, e * 230, -370, e * 290, -420, e * 320, -480), 30, 9, .5, .84), L(bez(e * 90, -380, e * 110, -450, e * 120, -500, e * 150, -610), 30, 9, .52, .86),
    L(bez(e * 24, 200, e * 100, 262, e * 250, 250, e * 452, 322), 70, 9, .22, .8), L(bez(e * 16, 220, e * 80, 320, e * 210, 352, e * 350, 462), 58, 8, .28, .88), L(bez(e * 8, 236, e * 44, 350, e * 104, 410, e * 150, 536), 48, 8, .34, .94), L(bez(e * 240, 262, e * 300, 300, e * 380, 380, e * 440, 420), 26, 6, .58, .96), L(bez(e * 150, 336, e * 210, 380, e * 240, 440, e * 250, 510), 26, 6, .6, 1), L(bez(e * 320, 282, e * 380, 270, e * 430, 262, e * 490, 276), 20, 6, .62, .95), L(bez(e * 62, 370, e * 50, 430, e * 70, 480, e * 56, 540), 20, 6, .66, 1));
  R.push(L(bez(0, 230, -10, 330, 14, 430, -4, 560), 66, 8, .26, .96)); return R;
})();
const HCROWN = [[-370, -380, 104, 'leafB'], [370, -380, 104, 'leafB'], [-240, -420, 112, 'leafB'], [240, -420, 112, 'leafB'], [-110, -430, 112, 'leafB'], [110, -430, 112, 'leafB'], [0, -470, 120, 'leafB'], [-330, -490, 104, 'leaf'], [330, -490, 104, 'leaf'], [-210, -560, 118, 'leaf'], [210, -560, 118, 'leaf'], [-80, -610, 122, 'leaf'], [84, -616, 122, 'leaf'], [0, -540, 110, 'leaf'], [-250, -610, 66, 'leafC'], [-110, -664, 74, 'leafC'], [70, -680, 78, 'leafC'], [250, -600, 60, 'leafC'], [-360, -530, 52, 'leafC'], [372, -520, 46, 'leafC']];
function human(x, y, s, g, t) {
  at(x, y, s, () => {
    S(540); limbs(HUMAN, g, 'bark', 13);
    S(541); foliage(HCROWN, 15, i => back(seg(g, .5 + i * .02, .72 + i * .02)));
    if (g > .9) { const q = back(seg(g, .9, 1)); for (const [a, b, f] of [[-300, -450, 'petal'], [-160, -520, 'petalB'], [-30, -600, 'petal'], [130, -560, 'petalB'], [290, -470, 'petal'], [60, -470, 'petal'], [-90, -690, 'petalB'], [190, -640, 'petal'], [-370, -400, 'petalB'], [380, -390, 'petalB'], [-200, -400, 'petal']]) at(a, b, 1.3 * q, () => { for (let j = 0; j < 5; j++) { const r = j / 5 * TAU; dot(cos(r) * 9, sin(r) * 9, 7.5, f); } dot(0, 0, 5, 'eye'); }); }
  });
}
function sHuman(t) {
  K = 0; flood('paper'); const z = ease(seg(t, 0, 2.0)), s = Math.exp(lerp(Math.log(.104), Math.log(.047), z)), sy = lerp(620, 655, z);
  cam(540, lerp(330, 600, z), s, () => { city(s); tower(t + 9, s, () => 1, () => {}); }, 540, sy);
  const gy = sy + (1030 + 6 * PY + 26 - lerp(330, 600, z)) * s; c.fillStyle = '#c9c9c6'; c.fillRect(-10, gy + 14, 1100, 900); S(542); line(-20, gy, 1100, gy, 8);
  const g = t < 4.15 ? out3(seg(t, .35, 2.5)) : 1 - in3(seg(t, 4.15, 4.45)), px = 540, py = sy + (680 - lerp(330, 600, z)) * s;
  if (g > 0) { K = 1; human(px, py + 12, .86, g, t); const q = back(seg(g, .12, .4)); person(px, py + 96 * q, .6 * q, { id: 11, perk: 1, bloom: seg(g, .8, 1), mouth: 1, L: [-66, -250], R: [66, -250], still: 1 }); if (g > .95) { bird(px - 420 + seg(t, 2, 4.2) * 320, 90 + sin(t * 2) * 14, .8, { flap: t * 20 }); } K = 0; }
  if (t > 1.9 && t < 4.15) { const q = ease(seg(t, 1.9, 2.3)); S(543); const a = lerp(655, 22, q), b = lerp(655, 1152, q); line(46, a, 46, b, 5); line(26, a, 66, a, 5); line(26, b, 66, b, 5); }
  cap(t, 2.0, 4.15, 'A human, actual size.'); cap(t, 4.6, 99, 'Anyway.');
}
/* ---------- part two: pot-bound ---------- */
function sTitle2(t) {
  K = 0; flood('paper'); say('Pot-bound', 540, 300, 150, { font: 'HandB' });
  const P = [540 - 82 * 2.1, 1030 - 132 * 2.1, 540 - 60 * 2.1, 1030, 540 + 60 * 2.1, 1030, 540 + 82 * 2.1, 1030 - 132 * 2.1];
  S(101); poly(P, 'soil', 'ink', 15); c.save(); c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(P[2], P[3]); c.lineTo(P[4], P[5]); c.lineTo(P[6], P[7]); c.closePath(); c.clip();
  const g = ease(seg(t, .15, 1.5)); for (let n = 0; n < 4; n++) { const p = []; for (let i = 0; i <= 44 * g; i++) { const u = i / 44, w = lerp(150, 108, u) - 10; p.push(540 + sin(u * 23 + n * 1.7) * w * lerp(.15, 1, clamp(u * 2.4)), 752 + u * 270 + cos(u * 17 + n) * 12); } if (p.length > 4) { S(550 + n); curve(p, 0, '#f0f0ee', 9); } }
  c.restore(); S(101); poly(P, 0, 'ink', 15, 0); poly([540 - 202, 1030 - 353, 540 - 193, 1030 - 268, 540 + 193, 1030 - 268, 540 + 202, 1030 - 353], 'clayB', 'ink', 15);
  at(540, 1030 - 346, 2.1, () => { S(200); curve([0, 0, 4, -50, -2, -84], 0, 'stem', 8); leaf(-2, -82, 66, deg(-90 - 116) + sin(T * 2) * .03, 18, 'leaf', 6); leaf(-2, -82, 62, deg(-90 + 112) + sin(T * 2) * .03, 18, 'leafC', 6); });
  for (const [e, a] of [[-1, 1.05], [1, 1.2]]) { const q = ease(seg(t, a, a + .5)); if (q > 0) { S(560 + e); curve([540 + e * 46, 1030, 540 + e * 54, 1030 + 34 * q, 540 + e * (54 + 40 * q), 1030 + 46 * q, 540 + e * (54 + 74 * q), 1030 + 30 * q], 0, 'ink', 11); } }
}
function bubble(str, x, y, t, tx, ty) { if (t < 0) return; const q = back(seg(t, 0, .22)); at(x, y, q, () => { S(570); oval(0, 0, 118, 66, 'white', 'ink', 7); poly([-34, 52, tx - x, ty - y, 6, 60], 'white', 0); line(-34, 53, tx - x, ty - y, 7); line(tx - x, ty - y, 6, 60, 7); say(str, 0, 20, 62, { font: 'HandB' }); }); }
function sRobot(t) {
  K = 0; flood('paper'); const j = jolt(t, .78, 14);
  indoors(j, () => {
    shell(); const F = FL - 6, up = back(seg(t, .78, 1.2)), lk = t < 1.4 ? [0, 0] : t < 1.75 ? [-1, 0] : t < 2.05 ? [1, 0] : [-.9, 0];
    person(310, F, 1.25, { id: 11, look: [.9, t < 2.1 ? .3 : 0], wide: on(t, .78, 1.6), mouth: on(t, .78, 1.6) ? 'o' : on(t, 2.1, 2.5) ? 'o' : .5, perk: lerp(-.6, .5, seg(t, .78, .95)), R: t > 2.0 ? [104, -196] : null });
    baby(470, F, 1.15, { pose: 'sit', look: [.8, -.6], mouth: t > .8 ? 'o' : .4, perk: .7 });
    c.save(); c.beginPath(); c.rect(RX + 6, RY + 6, RW - 12, RH - 12); c.clip(); if (up > 0) robot(690, F + lerp(300, -46, up), 1.25, { look: lk, face: t > 2.55 ? 'more' : null, L: t > 2.55 ? [-92, -190 + sin(t * 20) * 6] : null, R: t > 2.55 ? [92, -190 - sin(t * 20) * 6] : null, id: 81 }); c.restore();
    S(580); const op = back(seg(t, .72, .95)); for (const e of [-1, 1]) at(690 + e * 130, F - 190, 1, () => { box(0, -8, e * -126, 14, 'cardB', 'ink', 6); }, e * lerp(0, 2.35, op));
    box(560, F - 190, 260, 190, 'card', 'ink', 9); say('AI', 690, F - 66, 92, { font: 'Label', col: '#1c1c1e' });
    bubble('More.', 400, 560, t - 2.1, 352, 690);
  });
  cap(t, .2, 2.0, 'Then we made something clever.'); cap(t, 2.1, 99, 'We asked it for more.');
}
const MAIL = (() => { const a = []; let q = .1, g = .4; while (q < 2.45) { a.push(q); q += g; g = Math.max(.06, g * .84); } return a; })();
const STACK = (() => { // boxes up both walls, floor to ceiling
  const all = []; for (const side of [0, 1]) { let y = FL - 8, r = 0; const x0 = side ? 616 : 157; while (y > RY + 30) { const h = Math.min(92 + hash(r * 3 + side * 50) * 40, y - RY - 8), cut = hash(r * 5 + side * 9) > .45 ? [.3 + hash(r + side) * .12, .36 + hash(r + 7 + side) * .1] : [.42 + hash(r + side * 3) * .16]; let x = x0; const ws = [...cut, 1 - cut.reduce((a, b) => a + b, 0)]; ws.forEach((w, i) => { all.push({ x, y: y - h, w: w * 307 - 4, h, o: r * 2 + side + i * .5 }); x += w * 307; }); y -= h; r++; } }
  return all.sort((a, b) => a.o - b.o);
})();
const within = fn => { c.save(); c.beginPath(); c.rect(RX + 6, RY + 6, RW - 12, RH + 10); c.clip(); fn(); c.restore(); };
function stack(t, t0, t1, upto) { const n = Math.round(STACK.length * upto); for (let i = 0; i < n; i++) { const b = STACK[i], tb = lerp(t0, t1, i / STACK.length), q = seg(t, tb, tb + .16); if (q > 0) parcel(b.x, lerp(b.y - 760, b.y, in3(q)), b.w, b.h, i); } }
function sMore(t) {
  K = 0; flood('paper'); const A = 2.55, B = 4.75, C = 6.9, F = FL - 6;
  if (t < A) { // two machines, writing to each other
    indoors([0, 0], () => {
      shell(); let p = 0; for (let i = 0; i < MAIL.length; i++) if (t >= MAIL[i]) { const f = seg(t, MAIL[i], MAIL[i] + .5); p = i % 2 ? 1 - 2 * f : 2 * f - 1; }
      person(540, F, 1.2, { id: 11, look: [p * 1.05, -.2], perk: .1, mouth: -.1 }); baby(650, F, 1.05, { pose: 'sit', look: [-p, -.5], mouth: 'o' });
      for (let i = 0; i < 70; i++) { const tp = .55 + i / 70 * 1.95, q = seg(t, tp, tp + .2); if (q <= 0) continue; const x = 300 + hash(i + 3) * 480, y = F - 16 - i * 1.9 * (.35 + .65 * hash(i * 3)); post(x, lerp(y - 360, y, q), .8, (hash(i * 7) - .5) * .9, i); }
      for (const e of [0, 1]) robot(e ? 842 : 238, F, 1.08, { id: 81 + e, dir: 0, look: [e ? -.9 : .9, 0], [e ? 'L' : 'R']: [e ? -84 : 84, -150 + sin(t * lerp(14, 40, t / A) + e * 2) * 46], [e ? 'R' : 'L']: [e ? 66 : -66, -96] });
      MAIL.forEach((m, i) => { const f = seg(t, m, m + .5); if (f <= 0 || f >= 1) return; const u = i % 2 ? 1 - f : f; post(lerp(335, 745, u), 800 - sin(f * PI) * (250 + hash(i) * 90), .95, f * 5 * (i % 2 ? -1 : 1), i); });
    });
    cap(t, .1, A, 'More post.');
  } else if (t < B) {
    const u = t - A; let j = [0, 0]; for (let i = 0; i < STACK.length * .68; i += 2) { const z = jolt(u, lerp(.05, 2.9, i / STACK.length) + .16, 9); j = [j[0] + z[0] * .6, j[1] + z[1] * .6]; }
    indoors(j, () => { shell(); person(540, F, 1.2, { id: 11, look: [sin(u * 9) * .9, -.9], wide: 1, mouth: 'o', brow: -.8, perk: .8, L: [-44, -196], R: [44, -196], armsFront: 1 }); baby(540, F, 1.0, { pose: 'sit', look: [0, -.9], mouth: 'o' }); within(() => stack(u, .05, 2.9, .68)); });
    cap(t, A + .05, B, 'More parcels.');
  } else if (t < C) floors(t - B);
  else { // no floor left
    const u = t - C, last = seg(u, .55, .72);
    indoors(jolt(u, .72, 20), () => {
      shell(); const sq = u > .72 ? 1 - .1 * Math.exp(-(u - .72) * 7) : 1;
      at(540, F, 1, () => { c.scale(1, sq); person(0, 0, 1.2, { id: 11, look: [0, last > 0 ? -.2 : -1], shut: on(u, .72, 1.0), mouth: -1, brow: -1, perk: -.9, L: [-36, -292], R: [36, -292], over: () => baby(0, -296, .84, { pose: 'sit', look: [0, u < .72 ? -1 : .3], mouth: 'o', perk: u > .72 ? -.8 : .6 }) }); });
      stack(9, 0, 1, 1); if (last > 0) within(() => parcel(470, lerp(-60, RY + 8, in3(last)), 142, 112, 5));
    });
    cap(t, C + .05, 99, 'Less floor.');
  }
}
function floors(u) { // the tower goes up and pushes the sun out of the picture
  const g = 1096, step = clamp((u - .12) / .21, 0, 9), n = Math.floor(step), f = back(seg(step % 1, 0, .55)), up = (4 + (n >= 9 ? 9 : n + f)) * 98, close = ease(seg(u, .2, 1.95)), j = jolt((u - .12) % .21, 0, u < 2.05 ? 7 : 0);
  at(j[0], j[1], 1, () => {
    const sy = g - up - 72; if (sy > -200) sunface(540, sy, 62, { look: [0, .9], mouth: -1 });
    const side = (x, w, h, i) => house(x, g, w, h, i % 2 ? '#c2c2bf' : '#d0d0cd', 4, Math.max(3, Math.round(h / 92)), i, (a, b, q) => q > .5 ? '#f6f6f4' : '#8d8d8c');
    side(lerp(-330, -40, close), 358, lerp(430, 1180, close), 41); side(lerp(1052, 762, close), 358, lerp(360, 1180, close), 42);
    c.save(); c.beginPath(); c.rect(300, -50, 480, g + 50); c.clip(); S(590); box(318, g - up, 444, up + 40, '#9c9c9a', 'ink', 10);
    for (let r = 0; r < 14; r++) { const y = g - up + 16 + r * 98; if (y > g) break; for (let a = 0; a < 3; a++) { const x = 340 + a * 138, h = hash(r * 3 + a + 2); S(600 + r * 3 + a); box(x, y, 122, 68, '#f0f0ee', 'ink', 5.5); c.fillStyle = k('card'); c.strokeStyle = k('ink'); c.lineWidth = 3.5; for (let b = 0; b < 3; b++) { const bw = 34, bh = 20 + hash(r + a * 5 + b * 3) * 34; c.fillRect(x + 6 + b * 37, y + 65 - bh, bw, bh); c.strokeRect(x + 6 + b * 37, y + 65 - bh, bw, bh); } if (h > .35) { const hx = x + 24 + Math.floor(h * 3) * 37; c.fillStyle = k('white'); c.beginPath(); c.arc(hx, y + 24, 14, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); dot(hx - 5, y + 24, 2.2); dot(hx + 5, y + 24, 2.2); } } }
    c.restore(); S(620); c.fillStyle = '#55555a'; c.fillRect(-20, g, 1120, 62); line(-20, g, 1100, g, 9); line(-20, g + 62, 1100, g + 62, 7);
    for (let i = 0; i < 16; i++) { const q = spring(seg(u, .1 + i * .1, .5 + i * .1)); if (q <= 0) continue; const x = [60, 130, 205, 95, 165, 250, 120, 40, 190, 820, 760, 1030, 790, 1000, 1060, 845][i], y = g - [0, 0, 0, 52, 54, 0, 104, 50, 50, 0, 0, 0, 52, 50, 0, 50][i]; at(x, y, q * .95, () => { S(630 + i); curve([-42, 0, -48, -34, -18, -62, 0, -70, 20, -60, 48, -32, 42, 0], i % 2 ? 'blue' : 'shirt', 'ink', 6, 1); line(-8, -72, -16, -84, 5); line(8, -72, 16, -84, 5); }); }
    bin(922, g, .95, .0); at(914, g - 148, 1.25, () => tint(ease(seg(u, .5, 1.1)), () => tuft(.8, back(seg(u, .35, .8)))));
    for (let i = 0; i < 8; i++) { const x = ((i * 190 - u * 150) % 1520 + 1520) % 1520 - 200; at(x, g + 52, .8, () => { S(650 + i); curve([-74, -12, -72, -34, -40, -40, -24, -64, 28, -64, 48, -38, 74, -32, 76, -12], i % 2 ? 'white' : 'pink', 'ink', 6, 1); dot(-42, -8, 13); dot(44, -8, 13); }); }
  });
  cap(u, .1, 99, 'More floors.');
}
function den(t, sitter, o = {}) { // boxes, the clock and the armchair
  for (let i = 0; i < STACK.length; i++) { const b = STACK[i]; if (b.x < 250 && b.x + b.w < 330) parcel(b.x, b.y, b.w, b.h, i); }
  clock(620, 480, 52, T * .4); armchair(o.x || 480, FL - 6, 1.12, () => person(0, 0, 1.1, Object.assign({ id: 11, sit: 'chair', perk: -.9, mouth: -.45, look: [0, .6], L: [-92, -116], R: [92, -116], armsFront: 1 }, sitter)));
}
function sDid(t) {
  K = 0; flood('paper'); const F = FL - 6, a = 1.65, b = 3.3, d = 4.95;
  if (t < a) { // the driving
    c.fillStyle = k('paper'); for (let i = 0; i < 9; i++) { const x = ((i * 210 - t * 520) % 1890 + 1890) % 1890 - 420; house(x, 960, 176, 330 + hash(i) * 420, i % 2 ? '#cdcdca' : '#bdbdba', 3, 6, i, (p, q, u) => u > .5 ? '#f0f0ee' : '#a9a9a7'); }
    c.fillStyle = '#55555a'; c.fillRect(-20, 960, 1120, 126); S(660); line(-20, 960, 1100, 960, 8); line(-20, 1086, 1100, 1086, 8); for (let i = 0; i < 8; i++) { const x = ((i * 190 - t * 900) % 1520 + 1520) % 1520 - 200; line(x, 1040, x + 90, 1040, 8, '#e4e4e1'); }
    at(540, 1040 + sin(t * 22) * 3, 1.12, () => {
      S(661); curve([-392, -86, -396, -190, -330, -222, -262, -232, -196, -400, -120, -428, 130, -428, 206, -396, 296, -236, 374, -214, 398, -170, 392, -86], 'white', 'ink', 10, 1);
      for (const [x0, x1, y0] of [[-214, -18, 0], [22, 250, 1]]) { c.save(); c.beginPath(); if (y0) { c.moveTo(22, -396); c.lineTo(150, -396); c.lineTo(252, -236); c.lineTo(22, -236); } else { c.moveTo(-160, -396); c.lineTo(-18, -396); c.lineTo(-18, -236); c.lineTo(-222, -236); } c.closePath(); c.fillStyle = '#c9c9c6'; c.fill(); c.save(); c.clip(); if (y0) robot(104, -128, .92, { look: [.9, 0], R: [96, -118], L: [70, -112], nolegs: 1 }); else { person(-92, -128, .74, { id: 11, perk: -.9, mouth: -.5, look: [-.8, .2] }); baby(-158, -214, .66, { pose: 'sit', look: [-.6, 0], mouth: .1 }); } c.restore(); c.strokeStyle = k('ink'); c.lineWidth = 8; c.stroke(); c.restore(); }
      S(662); line(188, -246, 214, -292, 9); line(2, -236, 2, -104, 6); line(-300, -150, -262, -150, 8); for (const x of [-236, 236]) { oval(x, -84, 74, 74, 'ink', 0); oval(x, -84, 38, 38, 'white', 'ink', 6); for (let i = 0; i < 3; i++) { const q = t * 20 + i * TAU / 3; line(x, -84, x + cos(q) * 34, -84 + sin(q) * 34, 6); } }
    });
    cap(t, .05, a, 'It did the driving.');
  } else if (t < b) { // the cooking
    const u = t - a; indoors([0, 0], () => {
      shell(); person(262, F, 1.2, { id: 11, look: [.9, -.2], perk: -.8, mouth: -.5, L: [-58, -96], R: [66, -128], over: () => { S(670); oval(84, -132, 36, 9, 'white', 'ink', 5); } }); baby(400, F, 1.0, { pose: 'sit', look: [.7, -.9], mouth: 'o' });
      const q = (u * 1.35) % 1, fl = clamp((q - .12) / .76), dip = q < .12 ? 14 : 0, py = 800 - sin(fl * PI) * 330; robot(648, F, 1.5, { look: [.8, fl > 0 && fl < 1 ? -1 : .3], R: [98, -152 + dip], L: [-66, -140], id: 82, face: null });
      S(671); box(470, F - 190, 454, 190, 'pink', 'ink', 9); box(498, F - 160, 180, 130, 'white', 'ink', 6); box(708, F - 160, 190, 130, 'white', 'ink', 6); line(518, F - 140, 658, F - 140, 7); line(728, F - 140, 878, F - 140, 7);
      S(672); oval(532, F - 192, 62, 10, 'white', 'ink', 5); for (let i = 0; i < 3 + Math.floor(u * 1.35 + .1); i++) { S(675 + i); oval(532, F - 204 - i * 17, 50, 11, 'card', 'ink', 5); }
      if (fl > 0 && fl < 1) at(838, py, 1, () => { S(674); oval(0, 0, 50, 11 + 7 * Math.abs(sin(fl * 9)), 'card', 'ink', 5.5); }, fl * TAU);
      S(673); line(762, 806 + dip, 800, 808 + dip, 13); curve([784, 798 + dip, 798, 828 + dip, 878, 828 + dip, 892, 798 + dip], 'ink', 'ink', 8, 1); if (fl <= 0 || fl >= 1) { S(674); oval(838, 798 + dip, 48, 9, 'card', 'ink', 5.5); }
    });
    cap(t, a + .05, b, 'It did the cooking.');
  } else if (t < d) { // the stairs
    const u = t - b; indoors([0, 0], () => {
      shell(); const st = i => [352 + i * 82, F - Math.max(0, i) * 62]; S(680); const p = [352, F]; for (let i = 0; i < 7; i++) { const [x, y] = st(i); p.push(x, y - 62, x + 82, y - 62); } p.push(926, F); poly(p, 'pink', 'ink', 9);
      person(242, F, 1.2, { id: 11, look: [.9, -.7], perk: -.8, mouth: -.3 }); baby(330, F, .9, { pose: 'sit', look: [.8, -.9], mouth: 'o' });
      for (const e of [0, 1]) { const w = e ? lerp(6.6, .2, seg(u, 0, 1.6)) : lerp(-.4, 6.2, seg(u, 0, 1.6)), i = Math.floor(w), f = w - i, h = k0 => F - clamp(k0 + 1, 0, 7) * 62, y = lerp(h(i), h(i + 1), ease(f)) - sin(f * PI) * 26; robot(393 + w * 82, y, .74, { id: 83 + e, dir: e ? -1 : 1, walk: u * 15 + e, look: [e ? -.8 : .8, 0], armsFront: 1, L: [-44, -112], R: [44, -112], over: () => parcel(-46, -140, 92, 70, e) }); }
    });
    cap(t, b + .05, d, 'It did the stairs.');
  } else { const u = t - d; indoors([0, 0], () => { shell(); den(t, { bob: 5 * ease(seg(u, .3, 1.4)), look: [0, .5] }); baby(800, F, 1.15, { pose: 'sit', look: [-.8, -.4], mouth: -.1, perk: .2 }); }); cap(t, d + .15, 99, 'We did the sitting.'); }
}
/* the broom from part one, in other hands */
const addj = (...a) => a.reduce((p, q) => [p[0] + q[0], p[1] + q[1]], [0, 0]);
function sBroom(t) {
  K = 0; flood('paper'); const F = FL - 6, fall = seg(t, .35, 1.5), away = ease(seg(t, 2.5, 3.1)), named = t > 4.35;
  indoors(addj(jolt(t, 2.15, 9), jolt(t, 4.35, 18)), () => {
    shell(); const rx = t < 1.5 ? 690 + sin(t * 9) * 8 : lerp(690, 664, ease(seg(t, 3.5, 3.9))), mv = on(t, 3.5, 3.9);
    den(t, { hair: t > .35 ? 'sprout1' : 'sprout', look: named ? [0, -1] : t > 3.5 ? [.8, -.1] : [0, .5], mouth: named ? 0 : -.45, brow: t > 3.7 ? -.8 : 0, bob: named ? 4 * Math.exp(-(t - 4.35) * 6) : 0, mark: () => label('DIRT', 0, -279, .7, -.07, t - 4.35) });
    const swing = t < 1.5 ? sin(t * 9) * .22 : on(t, 2.3, 3.0) ? lerp(.4, -.45, ease(seg(t, 2.4, 2.62))) : t > 4.9 ? lerp(0, -.75, ease(seg(t, 4.9, 5.4))) : .04, lx = 606 + away * 345;
    robot(rx, F, 1.2, { id: 81, walk: mv ? t * 14 : null, dir: 0, look: t < 1.5 ? [-.2, .7] : t < 2.5 ? [-.9, .9] : t < 3.15 ? [.9, .9] : t < 3.4 ? [0, 0] : [-.95, -.05], R: [64, -112], L: on(t, 2.0, 2.3) ? [-74, -40] : on(t, 4.15, 4.7) ? [-134, -236] : null, over: () => broom(on(t, 2.3, 3.0) ? lerp(-50, 70, ease(seg(t, 2.4, 2.62))) : 70, t > 4.9 ? -46 * ease(seg(t, 4.9, 5.4)) : 0, .84, swing) });
    baby(804, F, 1.1, { pose: 'sit', look: t < 1.5 ? [-.8, -.4 + fall * .8] : away > 0 && away < 1 ? [lerp(-.8, .9, away), .7] : t < 3.5 ? [.9, .5] : [-.8, -.7], mouth: t > 3.0 ? 'o' : .1, perk: .5 });
    if (t > .35 && away < 1) within(() => { const u = fall, x = lerp(506, 606, u) + sin(u * 9) * 48 * (1 - u), y = lerp(704, F - 5, u * u * .4 + u * .6); leaf(away > 0 ? lx - 24 : x - 24, away > 0 ? F - 8 - Math.abs(sin(away * 14)) * 16 : y, 52, (1 - u) * sin(u * 9 + 1) * .9 + (away > 0 ? sin(away * 16) * .5 : 0), 14, 'leafC', 6); label('DIRT', lx, F - 44, .58, -.08, t - 2.15); });
  });
  cap(t, .25, 3.1, 'Then it tidied up.');
}

/* ---------- part three: planted out ---------- */
const HX = 2030; // where the big tree stands
function earth() { c.fillStyle = k('soil'); c.fillRect(-10, 1176, 1100, 200); S(99); line(-20, 1176, 1100, 1176, 9); for (let i = 0; i < 14; i++) blob(30 + i * 80, 1200 + hash(i * 3) * 130, 5 + hash(i + 9) * 5, 4, 'soilB'); }
function air() { const g = c.createLinearGradient(0, 0, 0, 1050); g.addColorStop(0, k('sky')); g.addColorStop(1, k('skyB')); c.fillStyle = g; c.fillRect(-10, -10, 1100, 1400); }
function range(cx, y) { // hills behind, sliding slower than the ground
  S(310); const a = (cx - 540) * .62, b = (cx - 540) * .42, p = [], q = []; for (let i = -3; i < 16; i++) { p.push(a + i * 260, y - 330 - hash(i * 5 + 2) * 150); q.push(b + i * 300, y - 150 - hash(i * 3 + 7) * 110); }
  p.push(a + 4200, y + 300, a - 900, y + 300); q.push(b + 4800, y + 300, b - 1000, y + 300); curve(p, 'hill', 'ink', 5, 1); curve(q, 'hillB', 'ink', 5, 1); for (let i = 0; i < 10; i++) { const x = b + 900 + i * 260; tree(x, y - 90 - hash(i) * 40, .5 + hash(i * 2) * .16, i); }
}
function release(t, o) { // the room, its wall lifted by o.up, and what was behind it
  const F = FL - 6;
  if (K > 0) {
    air(); cloud(700 - (o.cx - 540) * .2, 170, 1.1); cloud(1120 - (o.cx - 540) * .3, 330, .9);
  } else flood('paper');
  cam(o.cx, FL, o.s, () => {
    if (K > 0) {
      range(o.cx, FL); S(311); c.fillStyle = k('grass'); c.fillRect(930, FL - 4, 3200, 300); line(930, FL - 4, 4200, FL - 4, 8);
      tree(1330, FL, .95, 1); tree(1560, FL, 1.1, 3); hero(HX, FL + 6, 1.05); for (let i = 0; i < 9; i++) flower(1010 + i * 128 + hash(i) * 60, FL + 34 + hash(i * 4) * 40, 1, i); for (let i = 0; i < 9; i++) blades(1060 + i * 140, FL + 30 + hash(i * 7) * 60); butterfly(1230, 760, 1, 0); butterfly(1500, 860, .9, 1);
      S(700); box(-1400, -3000, 2336, 3000 + FL + 6, '#d4d6d2', 0); line(936, -3000, 936, RY, 9); for (let a = -1; a < 2; a++) for (let b = 1; b < 4; b++) { const x = 180 + a * 400 - 30, y = RY - b * 330 + 20; box(x, y, 210, 200, '#fdf1cf', 'ink', 8); const n = a + b * 3 + 2; c.save(); c.beginPath(); c.rect(x + 4, y + 4, 202, 192); c.clip(); person(x + 105, y + 290, .95, { id: 30 + n, hair: KIND[(n + 5) % 6], shirt: ['orange', 'blue', 'teal', 'yellow', 'violet'][(n + 5) % 5], skin: ['skinC', 'skin', 'skinB', 'skinD', 'skinE'][(n + 5) % 5], look: [.9, .4], mouth: 'o', perk: .6 }); c.restore(); box(x, y, 210, 200, 0, 'ink', 8); }
      c.fillStyle = '#55555a'; c.fillRect(-1400, FL, 2336, 74); S(701); line(-1400, FL + 74, 936, FL + 74, 7); line(936, FL, 936, FL + 74, 7);
    }
    S(400); poly([RX, RY, RX + RW, RY, RX + RW, FL, RX, FL], 'wall', 0); poly([RX + RW, RY, RX, RY, RX, FL, RX + RW, FL], 0, 'ink', 12, 1);
    if (K > 0 && o.up > 20) { c.globalAlpha = .55; c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(930, FL - o.up); c.lineTo(930, FL - 6); c.lineTo(930 - o.up * 1.5, FL - 6); c.closePath(); c.fill(); c.globalAlpha = 1; }
    o.inside(F); S(402); if (o.up > 1) box(918, RY - o.up, 26, RH - 2, K > 0 ? '#d4d6d2' : 'white', 'ink', 9); else line(930, RY, 930, FL, 13); if (o.front) o.front(F);
  }, 540, o.y);
  if (K > 0) earth();
}
const liftBot = (t, F, up) => robot(838, F, 1.2, { id: 81, look: up > 0 ? [.7, -.8] : [.9, 0], face: up > 300 ? 'happy' : null, R: [78, -10 - up / 1.2], L: [48, lerp(-60, -4 - up / 1.2, seg(up, 0, 60))], claw: -PI / 2 });
function sQuestion(t) {
  const up = 400 * ease(seg(t, 4.15, 5.6)), rad = 1750 * Math.pow(seg(t, 4.35, 6.0), 1.7);
  const draw = () => release(t, {
    cx: 540, s: 1.2, y: 1094, up, inside: F => {
      den(t + 5.5, { hair: 'sprout1', look: t < 4.3 ? t > .8 ? [.8, .2] : [0, -1] : [.9, .1], mouth: t > 4.5 ? 'o' : -.1, brow: t > 4.5 ? 0 : -.8, wide: t > 4.5, mark: () => label('DIRT', 0, -279, .7, -.07, 9) });
      const drop = seg(t, 3.2, 3.55), walk = ease(seg(t, 3.3, 4.0)), rx = lerp(664, 838, walk);
      if (t < 3.2) robot(664, F, 1.2, { id: 81, look: t < .7 ? [-.95, -.05] : t < 2.55 ? [.7, .9] : [.95, .1], tilt: on(t, .9, 2.6) ? .16 * ease(seg(t, .9, 1.2)) : 0, face: on(t, 1.75, 2.55) ? '?' : null, R: [64, -112], over: () => broom(70, -46 * (1 - ease(seg(t, .7, 1.1))), .84, -.75 * (1 - ease(seg(t, .7, 1.1)))) });
      else { at(lerp(748, 664, drop), F - 2, 1, () => broom(0, 0, 1, lerp(0, -1.5, in3(drop)))); if (t < 4.05) robot(rx, F, 1.2, { id: 81, walk: walk > 0 && walk < 1 ? t * 14 : null, dir: 1, look: [.95, 0] }); else liftBot(t, F, up); }
      baby(804, F, 1.1, { pose: 'sit', look: t < 1.6 ? [-.8, -.9] : t < 2.5 ? [-.7, -.9] : [.95, t > 4.3 ? .2 : 0], mouth: t > 4.5 ? 'grin' : 'o', R: on(t, 2.2, 4.2) ? [62, -76 + sin(t * 9) * 4] : t > 4.5 ? [44, -116] : null, L: t > 4.5 ? [-44, -116] : null, perk: lerp(.5, 1, seg(t, 4.4, 4.7)) });
      if (t < 2.9) ask(812, 838, 1.05, t - .55);
    }
  });
  K = 0; draw(); cap(t, 1.75, 4.1, 'Nobody had asked it that.');
  if (rad > 2) { c.save(); c.beginPath(); c.arc(1010, 1060, rad, 0, TAU); c.clip(); K = 1; draw(); c.restore(); K = 0; c.beginPath(); c.arc(1010, 1060, rad, 0, TAU); c.strokeStyle = '#1c1c1e'; c.lineWidth = 8; c.stroke(); K = 1; }
}
function sOut(t) {
  K = 1; const z = ease(seg(t, .7, 4.0)), bx = lerp(804, 1660, seg(t, .15, 4.3)), up = ease(seg(t, .5, .9)), ax = lerp(480, 1330, clamp((t - .9) / 2.7)), still = t > 3.6, F = FL - 6, fell = seg(t, 2.15, 2.5);
  release(t, {
    cx: lerp(540, 1500, z), s: lerp(1.2, .98, z), y: lerp(1094, 1064, z), up: 400, inside: () => {
      if (t < .9) den(t, { hair: 'sprout1', look: [.9, 0], mouth: 'o', wide: 1, bob: -14 * up, mark: () => label('DIRT', 0, -279, .7, -.07, 9) }); else { for (let i = 0; i < STACK.length; i++) { const b = STACK[i]; if (b.x < 250 && b.x + b.w < 330) parcel(b.x, b.y, b.w, b.h, i); } clock(620, 480, 52, t * .4); armchair(480, F, 1.12, () => {}); }
      at(664, F - 2, 1, () => broom(0, 0, 1, -1.5)); liftBot(t, F, 400);
    }, front: () => {
      at(986, FL + 14, 1, () => { tuft(lerp(-.6, 1, seg(t, .6, 1.6)), 1.5 * back(seg(t, .4, 1.4))); }); label('DIRT', 1000, FL + 34, .46, -.12, 9);
      [[0, 'cactus', 'blue', 'skinC', .84], [1, 'daisy', 'orange', 'skinE', .9], [2, 'fern', 'teal', 'skinB', .86], [3, 'ivy', 'violet', 'skinD', .8]].forEach(([i, h, sh, sk, s]) => { const x = 760 + (t - 1.5 - i * .36) * 430; if (x > 900) person(x, F + 4, s, { id: 60 + i, hair: h, shirt: sh, skin: sk, dir: 1, walk: t * 13 + i, perk: 1, bloom: seg(x, 1100, 1300), mouth: 'grin', L: i % 2 ? [-60, -236] : null, R: i % 2 ? [66, -236] : null }); });
      if (t >= .9) person(ax, F + 14, 1.2, { id: 11, hair: t > 3.5 ? 'sprout' : 'sprout1', dir: still ? 0 : 1, walk: still ? null : t * 11, perk: lerp(-.8, 1, seg(t, 2.4, 3.7)), bloom: back(seg(t, 3.7, 4.1)), look: still ? [0, -.5] : [.8, -.2], mouth: t > 2.5 ? 1 : 'o', L: still ? [-74, lerp(-110, -258, back(seg(t, 3.65, 4.0)))] : null, R: still ? [74, lerp(-110, -258, back(seg(t, 3.65, 4.0)))] : null, mark: () => { if (t < 2.15) label('DIRT', 0, -279, .7, -.07, 9); } });
      if (t >= 2.15) { const lx = 480 + (2.15 - .9) / 2.7 * 850; label('DIRT', lx + 20, lerp(FL - 300, FL + 40, in3(fell)), .92, lerp(-.07, .5, fell), 9); }
      baby(bx, F + 44, 1.15, { crawl: t * 9, look: [.7, -.3], mouth: 'grin', perk: 1 });
    }
  });
  const q = out3(seg(t, 3.5, 3.8)); if (q > 0) { c.globalAlpha = q; say('Planted', 322, 250, 134, { font: 'HandB' }); say('out', 322, 372, 134, { font: 'HandB' }); c.globalAlpha = 1; }
}
/* the roots hold whoever comes: an open hand, then a cupped one */
function sHeld(t) {
  K = 1; air(); range(900, 1040); S(311); c.fillStyle = k('grass'); c.fillRect(-10, 1020, 1100, 200); line(-20, 1020, 1100, 1020, 8);
  const h = ease(seg(t, 1.35, 2.3)), z = { a: 0, b: .01 }, st = (list, e = 18) => limbs(list.map(L => Object.assign({}, z, L)), 2, 'bark', e);
  st([{ p: bez(880, 1040, 950, 1030, 1040, 1020, 1130, 1076), w: 120, v: 52 }, { p: bez(740, 1130, 748, 860, 770, 500, 760, -60), w: 300, v: 236 }, { p: bez(700, 330, 560, 230, 430, 190, 250, 110), w: 110, v: 50 },
    { p: bez(720, 930, 600, 872, 470, 892, lerp(330, 338, h), lerp(985, 996, h)), w: 110, v: 62 }, { p: bez(lerp(330, 338, h), lerp(985, 996, h), lerp(280, 296, h), lerp(1016, 1028, h), lerp(214, 240, h), lerp(1024, 980, h), lerp(140, 262, h), lerp(1022, 892, h)), w: 62, v: 22 }]);
  c.strokeStyle = k('barkB'); c.lineWidth = 7; S(322); for (const [a, b, d] of [[680, 820, 130], [760, 700, 170], [830, 880, 110], [720, 520, 120], [810, 430, 110]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a - 12, b - d / 2, a + 4, b - d); c.stroke(); }
  S(323); foliage([[60, 40, 150, 'leafB'], [300, 30, 150, 'leafB'], [520, 60, 140, 'leafB'], [980, 50, 160, 'leafB'], [180, -50, 160, 'leaf'], [430, -60, 170, 'leaf'], [700, -50, 170, 'leaf'], [1000, -60, 170, 'leaf']], 18);
  const go = seg(t, 0, 1.25); if (t < 1.4) baby(lerp(20, 436, ease(go)), 1032 - sin(seg(t, .3, .8) * PI) * 26, 1.75, { crawl: t * 13, look: [.7, -.1], mouth: 'grin', perk: 1 }); else baby(446, 1020 + sin(t * 2.2) * 2, 1.75, { pose: 'sleep', perk: lerp(1, .6, seg(t, 1.4, 1.9)) });
  st([{ p: bez(760, 1074, 600, 1092, 460, 1112, 330, lerp(1092, 1080, h)), w: 112, v: 64 }, { p: bez(330, lerp(1092, 1080, h), lerp(260, 268, h), lerp(1082, 1062, h), lerp(190, 204, h), lerp(1080, 1030, h), lerp(110, 216, h), lerp(1076, 946, h)), w: 64, v: 22 }]);
  c.strokeStyle = k('bark'); c.lineWidth = 116; c.beginPath(); c.moveTo(700, 1076); c.lineTo(770, 1066); c.stroke();
  const m = ease(seg(t, 1.5, 2.3)); mouse(lerp(1150, 920, m), 1030, 1.5, { dir: -1, run: m < 1 ? t * 26 : 0 }); const b = out3(seg(t, 1.3, 2.4)); bird(lerp(-120, 214, b), lerp(420, 908, b), 1.35, { flap: b < 1 ? t * 26 : null });
  flower(64, 1128, 1.5, 1); flower(1010, 1150, 1.4, 3); flower(560, 1166, 1.2, 2); blades(470, 1160, 1.5); blades(190, 1160, 1.4); earth(); cap(t, 1.6, 99, 'Held.', { col: '#fff6df' });
}
/* the same child, later */
const GANG = [['sprout', 'yellow', 'skin'], ['cactus', 'blue', 'skinC'], ['daisy', 'orange', 'skinE'], ['tulip', 'teal', 'skinD'], ['fern', 'violet', 'skinB']];
function sChildren(t) {
  K = 1; air(); cloud(180 + t * 8, 210, .9); cloud(930 + t * 6, 130, 1.1); range(1300, 1010); S(311); c.fillStyle = k('grass'); c.fillRect(-10, 985, 1100, 260); line(-20, 985, 1100, 985, 8);
  const kids = GANG.map(([h, sh, sk], i) => { // round and round, then away over the hill
    const a0 = 2.7 + i * .74, w = 3.5, n = Math.ceil((1.9 * w - a0 + 1.05) / TAU), te = (a0 - 1.05 + TAU * n) / w, a = a0 - w * Math.min(t, te), out = Math.max(0, t - te), x = 540 + cos(a) * 372 + out * 620, y = 1040 + sin(a) * 74 - Math.abs(sin(t * 10 + i)) * 20; return { h, sh, sk, i, x, y, a, out, dir: out > 0 || sin(a) > 0 ? 1 : -1 };
  }).sort((a, b) => a.y - b.y);
  const draw = q => person(q.x, q.y + 30, .74 + (q.y - 1040) / 74 * .05, { id: 70 + q.i, hair: q.h, shirt: q.sh, skin: q.sk, dir: q.dir, walk: t * 15 + q.i * 1.3, perk: 1, bloom: 1, mouth: 'grin', lean: q.dir * .13, L: q.i % 2 ? [-64, -232 + sin(t * 12 + q.i) * 12] : null, R: q.i % 2 ? [64, -232 - sin(t * 12 + q.i) * 12] : null });
  kids.filter(q => sin(q.a) <= 0 && !q.out).forEach(draw); hero(540, 1040, 1.12); kids.filter(q => !(sin(q.a) <= 0 && !q.out)).forEach(draw);
  for (let i = 0; i < 6; i++) flower([60, 190, 900, 1020, 330, 760][i], [1100, 1140, 1130, 1090, 1150, 1152][i], 1.1, i); blades(120, 1120, 1.2); blades(840, 1110, 1.2); butterfly(820, 760, 1.1, 0); butterfly(250, 800, 1, 2); earth(); cap(t, .35, 99, 'Room.', { col: '#fff6df' });
}
/* the city keeps itself; everybody else is out here */
function aiCity(t) {
  const B = ['#b7c6c8', '#a5b7bb', '#c6d2d2'];
  [[640, 62, 74], [700, 54, 112], [752, 48, 88], [872, 56, 124], [926, 50, 92], [976, 60, 70]].forEach(([x, w, h], i) => { S(800 + i); box(x, 474 - h, w, h, B[i % 3], 'ink', 4); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 20) - 1; b++) { c.fillStyle = sin(t * 3 + a * 2 + b * 1.7 + i * 2.3) > -.2 ? '#8ff2d3' : '#5f7d84'; c.fillRect(x + w * (.18 + a * .26), 484 - h + b * 20, w * .14, 9); } });
  S(806); line(836, 322, 836, 300, 4); at(836, 302, .55, () => { leaf(0, 0, 34, deg(-140), 11, 'leaf', 6); leaf(0, 0, 32, deg(-40), 11, 'leafC', 6); }); rbox(796, 322, 80, 152, 12, 'metal', 'ink', 5); rbox(805, 336, 62, 38, 8, 'screen', 0);
  const lk = sin(t * .9) * 7, bk = t % 2.3 < .1; c.fillStyle = k('glow'); for (const e of [-1, 1]) bk ? c.fillRect(836 + lk + e * 13 - 5, 354, 10, 3) : dot(836 + lk + e * 13, 355, 5.2, 'glow'); S(807); for (let i = 0; i < 4; i++) line(810, 396 + i * 17, 862, 396 + i * 17, 3);
}
const NOTE = (x, y, s, i) => at(x, y, s, () => { S(820 + i); blob(0, 0, 9, 7); line(8, -2, 8, -34, 4.5); curve([8, -34, 18, -30, 20, -18], 0, 'ink', 4.5); });
function plate2(x, y, s, i) { at(x, y, s, () => { S(830 + i); oval(0, 0, 30, 8, 'white', 'ink', 4.5); if (i % 3 === 0) oval(0, -9, 17, 9, 'bread', 'ink', 4); else if (i % 3 === 1) { dot(-8, -7, 8, 'petal'); dot(7, -8, 9, 'leafC'); } else dot(0, -8, 10, 'orange'); }); }
function everybody(t) {
  air(); cloud(300 + t * 3, 120, .8); cloud(930 + t * 3, 235, .7);
  S(840); at(590, 218, 1, () => { oval(0, 0, 84, 84, '#fff6df', 'ink', 6); blob(-34, 22, 15, 11, '#ecdcb6'); blob(30, 34, 19, 13, '#ecdcb6'); blob(38, -18, 10, 8, '#ecdcb6'); }); // the moon, and who lives there
  S(841); c.beginPath(); c.arc(624, 145, 21, PI, TAU); c.closePath(); c.fillStyle = '#bfe6ef'; c.fill(); c.strokeStyle = k('ink'); c.lineWidth = 4; c.stroke(); person(578, 137, .22, { id: 41, hair: 'tulip', shirt: 'teal', perk: 1, mouth: 1, R: [70, -240 + sin(t * 9) * 26] }); at(538, 152, .32, () => tree(0, 0, 1, 2));
  S(310); curve([-60, 560, 160, 452, 420, 520, 660, 470, 880, 474, 1140, 462, 1140, 900, -60, 900], 'hill', 'ink', 5, 1); aiCity(t);
  S(842); curve([-60, 640, 200, 560, 470, 590, 700, 510, 930, 500, 1140, 530, 1140, 1000, -60, 1000], 'hillB', 'ink', 5, 1);
  // two helpers on the path from the city
  const way = bez(806, 482, 640, 500, 470, 590, 560, 752, 24); S(852); curve(way.filter((_, i) => i % 6 < 2), 0, 'ink', 30, 0, .3); S(852); curve(way.filter((_, i) => i % 6 < 2), 0, '#f1dfae', 22, 0, .3);
  for (const i of [0, 1]) { const q = (t * .13 + i * .5) % 1, n = q * 23, j = Math.floor(n), f = n - j; at(lerp(way[2 * j], way[2 * j + 2], f), lerp(way[2 * j + 1], way[2 * j + 3], f) + 4, 1, () => robot(0, 0, .17 + q * .13, { id: 87 + i, dir: -1, walk: t * 9 + i, leaf: 1, armsFront: 1, L: [-40, -150], R: [40, -150], over: () => { S(853); box(-58, -176, 116, 34, 'bread', 'ink', 8); } })); }
  // the field, on the slope
  c.save(); S(843); curve([590, 706, 610, 600, 760, 548, 960, 540, 1110, 560, 1110, 712], '#b98652', 'ink', 5, 1); c.clip(); c.restore(); for (let i = 0; i < 4; i++) { S(844 + i); curve([604 - i * 4, 612 + i * 28, 780, 572 + i * 34, 960, 566 + i * 36, 1110, 582 + i * 36], 0, '#8a5a36', 5); for (let j = 0; j < 9; j++) at(630 + j * 54 + i * 9, 606 + i * 31 - sin(j / 8 * PI) * 30 - 2, .42, () => tuft(1, 1)); }
  person(730, 650, .36, { id: 42, hair: 'daisy', shirt: 'orange', skin: 'skinE', perk: 1, bloom: 1, mouth: .8, lean: .25 + sin(t * 3) * .12, look: [.6, .8], R: [70, -96], L: [44, -70], over: () => { S(850); line(40, -40, 88, -170, 8); line(28, -34, 56, -44, 11); } });
  person(900, 628, .34, { id: 43, hair: 'cactus', shirt: 'blue', skin: 'skinC', bloom: 1, mouth: .8, lean: -.2 - sin(t * 2.6) * .1, look: [-.6, .8], L: [-64, -66] }); robot(1016, 650, .36, { id: 86, leaf: 1, face: 'happy', look: [-.8, .4], L: [-88, -120], over: () => { S(851); box(-130, -138, 46, 38, 'teal', 'ink', 7); line(-130, -126, -158, -146, 7); for (let i = 0; i < 4; i++) { const q = (t * 1.6 + i / 4) % 1; dot(-164 - q * 20, -140 + q * 120, 5, '#4fb3d9'); } } });
  S(311); curve([-60, 742, 220, 712, 520, 738, 820, 722, 1140, 748, 1140, 1400, -60, 1400], 'grass', 'ink', 7, 1);
  hero(212, 905, .74); const sw = sin(t * 2.3) * .42; at(398, 520, 1, () => { S(854); line(-22, 0, -22, 246, 5); line(22, 0, 22, 246, 5); box(-34, 246, 68, 10, 'bark', 'ink', 4); at(0, 284, .44, () => person(0, 0, 1, { id: 44, hair: 'tulip', shirt: 'teal', skin: 'skinD', sit: 'ground', perk: 1, mouth: 'grin', L: [-52, -190], R: [52, -190], look: [sw, -.2] })); }, sw);
  person(96, 940, .5, { id: 11, sit: 'side', dir: 1, hair: 'sprout', perk: 1, bloom: 1, shut: sin(t * .8) > .2, mouth: .8, look: [.2, .2], L: [-20, -70], R: [56, -70] });
  // dinner
  const folk = [[486, 'ivy', 'violet', 'skinD'], [590, 'fern', 'teal', 'skinB'], [694, 'sprout', 'pink', 'skinC'], [798, 'daisy', 'yellow', 'skin'], [902, 'cactus', 'orange', 'skinE']];
  folk.forEach(([x, h, sh, sk], i) => { const talk = sin(t * 2 + i * 1.9), up = i === 1 || i === 3 ? clamp(sin(t * 1.5 + i) * 1.5) : 0; person(x, 1004, .56, { id: 50 + i, hair: h, shirt: sh, skin: sk, perk: 1, bloom: 1, look: [clamp(talk * 1.4, -.9, .9), .1], mouth: talk > .3 ? 'grin' : .9, tilt: talk * .07, R: [66, lerp(-120, -250, up)], L: [-62, -124], over: () => { if (up > .1) { S(856); box(56, lerp(-120, -250, up) - 34, 24, 32, 'eye', 'ink', 6); } } }); });
  S(860); box(420, 930, 560, 20, 'bark', 'ink', 6); curve([428, 950, 470, 985, 520, 952, 600, 988, 690, 954, 780, 988, 860, 952, 930, 986, 972, 950], 'cloth', 'ink', 5, 1); line(446, 980, 436, 1046, 9); line(954, 980, 964, 1046, 9); for (let i = 0; i < 5; i++) plate2(470 + i * 112, 926, .9, i); S(861); oval(700, 908, 40, 15, 'petalB', 'ink', 5); dot(684, 896, 10, 'shirt'); dot(706, 892, 11, 'orange'); dot(722, 898, 9, 'leafC'); rbox(596, 886, 26, 40, 6, '#9fd4e6', 'ink', 5);
  robot(1030, 1036, .56, { id: 89, leaf: 1, face: 'happy', look: [-.7, 0], L: [-76, -170], over: () => plate2(-90, -182, 1.5, 0) }); baby(560, 1122, .84, { crawl: t * 5, mouth: 'grin', perk: 1, look: [.6, -.3] });
  // music, and dancing to it
  S(862); rbox(70, 1108, 150, 40, 18, 'bark', 'ink', 6); person(146, 1146, .66, { id: 45, hair: 'fern', shirt: 'orange', skin: 'skinB', sit: 'chair', perk: 1, bloom: 1, mouth: 'grin', shut: sin(t * 1.3) > .5, tilt: sin(t * 4) * .06, armsFront: 1, L: [-78, -150], R: [14 + sin(t * 16) * 8, -104], under: () => {}, over: () => { S(863); at(6, -106, 1, () => { line(-20, -8, -104, -46, 11, 'bark'); curve([-26, -22, 2, -30, 20, -16, 44, -18, 48, 16, 20, 30, 0, 18, -24, 22], 'bread', 'ink', 6, 1); dot(8, 0, 9); }, 0); } });
  for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1; c.globalAlpha = sin(q * PI); NOTE(210 + q * 70 + sin(q * 9) * 14, 1010 - q * 150, .9, i); c.globalAlpha = 1; }
  for (const i of [0, 1]) person(330 + i * 120, 1146 - Math.abs(sin(t * 5 + i)) * 20, .62, { id: 46 + i, hair: ['daisy', 'sprout'][i], shirt: ['blue', 'yellow'][i], skin: ['skinC', 'skin'][i], perk: 1, bloom: 1, mouth: 'grin', tilt: sin(t * 5 + i) * .12, lean: sin(t * 5 + i * 2) * .12, L: [-72, i ? -170 : -250 + sin(t * 10) * 14], R: [72, i ? -250 - sin(t * 10) * 14 : -170] });
  // and computers, on the grass
  for (const i of [0, 1]) person(706 + i * 116, 1150, .62, { id: 48 + i, hair: ['cactus', 'ivy'][i], shirt: ['pink', 'teal'][i], skin: ['skinE', 'skinD'][i], sit: 'ground', perk: 1, bloom: 1, mouth: i ? 'grin' : .9, look: [i ? -.7 : .7, .5], armsFront: 1, L: [-34, -96], R: [34, -96] });
  S(866); poly([704, 1134, 824, 1134, 838, 1152, 690, 1152], 'metal', 'ink', 5); poly([712, 1066, 818, 1066, 824, 1132, 704, 1132], 'screen', 'ink', 6); at(764, 1100, .62, () => { const f = (t * .5) % 1; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t; dot(cos(a) * 20, sin(a) * 20, 11, i % 2 ? 'petal' : 'glow'); } dot(0, 0, 9, 'eye'); });
  for (let i = 0; i < 7; i++) flower([40, 246, 500, 626, 930, 1000, 1050][i], [1160, 1166, 1090, 1166, 1140, 1166, 1120][i], .9, i); blades(640, 1076); blades(900, 1160); blades(280, 1090); butterfly(560, 820, .8, 0); butterfly(930, 1060, .8, 1); butterfly(620, 640, .6, 2);
  // the evening rocket
  const q = ease(seg(t, 2.6, 8.4)), px = u => lerp(1010, 692, u) + sin(u * PI) * 60, py = u => lerp(470, 176, u); S(870); c.setLineDash([3, 17]); c.beginPath(); for (let i = 0; i <= 20; i++) { const u = q * i / 20; i ? c.lineTo(px(u), py(u)) : c.moveTo(px(u), py(u)); } c.strokeStyle = k('ink'); c.lineWidth = lw(5); c.stroke(); c.setLineDash([]);
  if (q > 0 && q < 1) { const a = Math.atan2(py(q + .01) - py(q), px(q + .01) - px(q)); at(px(q), py(q), .62, () => { S(871); poly([-40, -10, -66 - Math.abs(sin(t * 30)) * 16, 0, -40, 10], 'orange', 'ink', 5); curve([-38, -18, 10, -22, 46, 0, 10, 22, -38, 18], 'white', 'ink', 6, 1); dot(8, 0, 9, 'teal'); poly([-38, -18, -58, -32, -18, -20], 'shirt', 'ink', 5); poly([-38, 18, -58, 32, -18, 20], 'shirt', 'ink', 5); }, a); }
}
function sWide(t) {
  K = 1; flood('sky'); const z = ease(seg(t, 2.2, 4.3)), s = Math.exp(lerp(Math.log(2.75), 0, z)); cam(lerp(826, 540, z), lerp(408, 590, z), s, () => everybody(t), 540, lerp(600, 590, z)); earth();
  cap(t, .35, 2.45, 'It runs the city.', { col: '#fff6df' }); cap(t, 3.3, 99, 'We live here.', { col: '#fff6df' });
}
/* the sun again */
function sSunrise(t) {
  K = 1; const v = ease(seg(t, .2, 3.1)), g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, mix('#232b55', '#8fd0e8', v)); g.addColorStop(.6, mix('#4a4a86', '#ffe2a6', v)); g.addColorStop(1, mix('#8a5f8c', '#ffb476', v)); c.fillStyle = g; c.fillRect(-10, -10, 1100, 1400);
  c.globalAlpha = 1 - v; for (let i = 0; i < 40; i++) dot(hash(i) * 1080, hash(i + 40) * 640, 2 + hash(i + 80) * 2.5, '#fff6df'); c.globalAlpha = 1;
  const r = out3(seg(t, .5, 3.3)), sx = 590, sy = lerp(960, 520, r), seen = t > 2.9; c.globalAlpha = .28 * r; for (const q of [300, 215, 150]) { c.beginPath(); c.arc(sx, sy, q, 0, TAU); c.fillStyle = '#ffe79a'; c.fill(); } c.globalAlpha = 1;
  sunface(sx, sy, 92, { look: t < 1.7 ? [-.8, .2] : t < 2.5 ? [.8, .2] : [0, .9], mouth: seen ? 1.4 : t < 2.5 ? .2 : .7, shut: on(t, 5.3, 5.6) });
  S(310); curve([-60, 900, 150, 790, 380, 850, 600, 800, 860, 860, 1140, 770, 1140, 1100, -60, 1100], mix('#3a4d6d', '#a6d79b', v), 'ink', 5, 1); at(-560, 372, 1, () => aiCity(t));
  S(842); curve([-60, 930, 220, 880, 520, 930, 800, 890, 1140, 930, 1140, 1100, -60, 1100], mix('#31486a', '#7cc47a', v), 'ink', 5, 1);
  S(311); curve([-60, 1060, 260, 1000, 540, 986, 820, 1000, 1140, 1056, 1140, 1400, -60, 1400], mix('#2b4a58', '#5db254', v), 'ink', 7, 1);
  hero(1096, 1066, .9);
  const wave = (i, a) => t > 3.5 + i * .12 ? a + sin(t * 9 + i) * 12 : null;
  [[196, 'fern', 'teal', 'skinB', .8], [314, 'daisy', 'orange', 'skinE', .84], [428, 'cactus', 'blue', 'skinC', .8], [548, 'sprout', 'shirt', 'skin', .92], [672, 'ivy', 'violet', 'skinD', .84], [900, 'tulip', 'pink', 'skinC', .8]].forEach(([x, h, sh, sk, s], i) => { const y = 1052 - sin((x - 60) / 960 * PI) * 30, up = wave(i, -262); person(x, y, s, { id: 90 + i, hair: h, shirt: sh, skin: sk, back: 1, sit: 'ground', perk: lerp(.1, 1, v), bloom: 1, tilt: sin(t * 1.2 + i) * .05, L: up && i % 2 ? [-70, up] : [-66, -128], R: up && !(i % 2) ? [70, up] : [66, -128], id: 90 + i }); });
  robot(786, 1030, .78, { id: 95, leaf: 1, nolegs: 1, under: () => {}, over: () => { S(881); rbox(-60, -226, 120, 78, 17, 'metal', 'ink', 7); line(-30, -206, 30, -206, 5); line(-30, -192, 30, -192, 5); } });
  at(612, 1046, .84, () => { S(41); oval(0, -35, 33, 31, 'yellow', 'ink', 6); oval(0, -14, 30, 16, 'white', 'ink', 5); const up = t > 3.3 ? -116 + sin(t * 11) * 9 : -40; limb(-23, -50, -42, up, -6, 4, 7); limb(23, -50, 42, up, 6, 4, 7); oval(-42, up, 7.5, 7.5, 'skin', 'ink', 4.5); oval(42, up, 7.5, 7.5, 'skin', 'ink', 4.5); oval(0, -88, 36, 33, 'skin', 'ink', 6.5); at(0, -120, 1, () => tuft(1)); });
  mouse(742, 1094, .9, { dir: -1 }); const b = seg(t, 2.6, 6.4); for (let i = 0; i < 3; i++) bird(-100 + b * 900 + i * 92, 360 - b * 130 + i * 44 - (i === 1 ? 70 : 0), .72, { flap: t * 17 + i });
  for (let i = 0; i < 6; i++) flower([60, 150, 380, 500, 850, 1010][i], [1130, 1152, 1120, 1146, 1126, 1146][i], 1, i);
  if (v < 1) { c.globalAlpha = .46 * (1 - v); c.fillStyle = '#1b2250'; c.fillRect(-10, -10, 1100, 1400); c.globalAlpha = 1; }
  earth(); cap(t, .9, 3.15, 'The sun comes up.', { col: '#fff6df' }); cap(t, 3.35, 99, 'Everybody sees.', { col: '#fff6df' });
}
function sEnd(t) {
  K = 1; flood('paper'); S(311); curve([-60, 1030, 260, 1008, 540, 1020, 820, 1004, 1140, 1026, 1140, 1400, -60, 1400], 'grass', 'ink', 8, 1);
  say('A potted history', 540, 300, fit('A potted history', 132, 'HandB', 940), { font: 'HandB' });
  S(890); curve([300, 1034, 330, 990, 420, 1000, 470, 1040], 'soil', 'ink', 8, 1); at(770, 888, 2.05, () => { S(101); poly([-82, -132, -60, 0, 60, 0, 82, -132], 'clay', 'ink', 7); poly([-96, -168, -92, -128, 92, -128, 96, -168], 'clayB', 'ink', 7); oval(0, -168, 94, 15, 'soilB', 'ink', 6); }, -PI / 2 - .05);
  const pop = back(seg(t, .55, .9)); c.save(); if (pop < 1 || t < .95) { c.beginPath(); c.rect(0, 600, 440, 700); c.clip(); } mouse(lerp(560, 392, pop), 1044, 1.9, { dir: -1, up: t > 1.15 ? 1 : 0 }); c.restore();
  const g = back(seg(t, .2, .9)); at(196, 1046, 2.1 * g, () => { S(200); plant('sprout', 0); }); if (t > 1.0) at(196, 1046 - 120 * 2.1, 1.9 * back(seg(t, 1.0, 1.35)), () => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; oval(cos(a) * 15, sin(a) * 15, 11, 11, 'petal', 'ink', 4); } dot(0, 0, 9, 'eye'); });
  flower(900, 1080, 1.4, 2); flower(990, 1060, 1.2, 1); flower(90, 1096, 1.2, 3); flower(600, 1110, 1.2, 4); blades(700, 1096, 1.5); blades(480, 1130, 1.4); butterfly(700, 560, 1.4, 0); earth();
}
/* ---------- the film: what comes when ---------- */
const REEL = [
  [sTitle, 3.0], [sForest, 3.5], [sTarmac, 7.1], [sCommute, 8.06], [sIntruders, 9.7], [sPot, 4.9], [sTower, 8.1], [sHuman, 5.5],
  [sTitle2, 2.1], [sRobot, 3.8], [sMore, 8.3], [sDid, 7.0], [sBroom, 5.6],
  [sQuestion, 6.1], [sOut, 5.9], [sHeld, 3.6], [sChildren, 3.5], [sWide, 8.6], [sSunrise, 6.8], [sEnd, 3.8]
];
const LENGTH = REEL.reduce((a, r) => { r[2] = a; return a + r[1]; }, 0);
const PARTS = [['Potted', 0], ['Pot-bound', REEL[8][2]], ['Planted out', REEL[13][2]]];
function drawFilm(ctx, t) {
  c = ctx; t = clamp(t, 0, LENGTH - .001); T = t; bl = Math.floor(t * 8) % 4; Z = 1; K = 0;
  const r = REEL.find(q => t < q[2] + q[1]); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 1; r[0](t - r[2]); c.restore();
}
// the colour at the foot of the picture, which the page around it takes on
function footColour(t) {
  const r = REEL.find(q => t < q[2] + q[1]) || REEL[REEL.length - 1], u = t - r[2], i = REEL.indexOf(r), P = '#e4e4e1', E = '#6a4130';
  if (i === 1) return E; if (i === 2) return mix(E, P, seg(u, .2, 1.9)); if (i === 3) return mix('#b4b4b2', P, winter(u).v); if (i === 7) return '#c9c9c6'; if (i === 13) return mix(P, E, seg(u, 4.7, 5.6)); return i > 13 ? E : P;
}
/* ---------- the cuts: the line, the scissors, and what's under the paper ----------
   The grey world is a sheet of paper, and the garden's been under it the whole time. */
const PAPER = [null, { y: 972, seed: 901 }, { y: 582, seed: 907 }];
// the line the scissors follow isn't ruled
const edge = x => 7 * sin(x * .011) + 4 * sin(x * .029 + 1) + 2 * sin(x * .071);
function shears(x, y, s, open, turn = 0) {
  at(x, y, s, () => {
    for (const e of [1, -1]) at(0, 0, 1, () => {
      S(920 + e);
      poly([-22, -9 * e, 40, -11 * e, 136, -1 * e, 132, 5 * e, 30, 9 * e, -20, 10 * e], 'metal', 'ink', 6);
      c.lineCap = 'round';
      for (const [w, f] of [[27, 'ink'], [14, 'shirt']]) {
        c.strokeStyle = k(f); c.lineWidth = lw(w); c.beginPath(); c.moveTo(-18, 0); c.lineTo(-54, -14 * e); c.stroke();
        c.beginPath(); c.ellipse(-92, -28 * e, 36, 27, .16 * e, 0, TAU); c.stroke();
      }
    }, e * open);
    oval(0, 0, 8, 8, 'eye', 'ink', 5);
  }, turn);
}
/* the sheet still to be cut, dashed; the part that's been cut, sagging open; and the blades between them. p runs 0 to 1 */
function drawLine(ctx, n, p, now, lively) {
  c = ctx; K = 1; Z = 1; T = now / 1000; bl = Math.floor(T * 6) % 4; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 1;
  const y = PAPER[n].y, a = 150, b = W + 130, x = lerp(a, b, p), cut = p > 0 ? Math.min(x, W + 30) : -40, sag = Math.min(64, 190 * p);
  if (p > 0) {
    c.beginPath(); c.moveTo(-20, y + edge(-20)); for (let q = -10; q <= cut; q += 10) c.lineTo(q, y + edge(q));
    for (let q = cut; q >= -20; q -= 10) c.lineTo(q, y + edge(q) + sag * Math.pow(1 - (q + 20) / (cut + 20), .8)); c.closePath();
    c.fillStyle = '#bfe6ef'; c.fill(); c.strokeStyle = k('ink'); c.lineWidth = 6; c.stroke();
  }
  for (const [w, f] of [[19, '#f6f6f4'], [8, '#1c1c1e']]) {
    c.strokeStyle = f; c.lineWidth = w;
    for (let q = Math.max(44 - 54, Math.ceil((cut - 44) / 54) * 54 + 44); q < W; q += 54) { if (q < cut) continue; c.beginPath(); for (let i = 0; i <= 3; i++) { const u = q + i * 9; i ? c.lineTo(u, y + edge(u)) : c.moveTo(u, y + edge(u)); } c.stroke(); }
  }
  if (p <= 0) say('cut here', 884, y + 88, 48);
  const beat = p > 0 && p < 1 ? Math.abs(cos(p * PI * 5.5)) : lively ? Math.max(0, sin(((now / 1000) % 2.6) * 2 * PI / .65)) * (now / 1000 % 2.6 < .65 ? 1 : 0) : 0;
  shears(x, y + edge(x), 1.02, lerp(.1, .42, p > 0 && p < 1 ? beat : .55 - .5 * beat));
  c.restore();
}
/* one half of the picture as a piece of paper: what's above the line, or what's below it */
function drawHalf(ctx, film, n, lower) {
  const y = PAPER[n].y, h = ctx.canvas.height, s = ctx.canvas.width / W, over = 24, top = lower ? y - over : 0;
  const along = () => { for (let q = -10; q <= W + 10; q += 10) ctx.lineTo(q, y - top + edge(q)); };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, h); ctx.setTransform(s, 0, 0, s, 0, 0); ctx.lineJoin = 'round'; ctx.save();
  ctx.beginPath(); ctx.moveTo(-10, lower ? H + 20 : -20); along(); ctx.lineTo(W + 10, lower ? H + 20 : -20); ctx.closePath(); ctx.clip();
  ctx.drawImage(film, 0, -top, W, H); ctx.beginPath(); along(); ctx.strokeStyle = '#f6f6f4'; ctx.lineWidth = 30; ctx.stroke(); ctx.restore();
  ctx.beginPath(); along(); ctx.strokeStyle = '#1c1c1e'; ctx.lineWidth = 7; ctx.stroke();
}
/* the strip of garden at the foot of the gap, 330 deep */
const BED = 330;
function drawBed(ctx, n, now) {
  c = ctx; K = 1; Z = 1; T = now / 1000; bl = Math.floor(T * 6) % 4; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 1; c.clearRect(0, 0, W, BED);
  S(PAPER[n].seed); curve([-60, 196, 150, 178, 420, 198, 700, 176, 930, 194, 1140, 180, 1140, 460, -60, 460], 'grass', 'ink', 8, 1);
  if (n === 1) { mouse(866, 212, 1.5, { dir: -1, up: 1 }); flower(150, 236, 1.9, 0); flower(262, 262, 1.5, 2); flower(1000, 252, 1.6, 1); flower(560, 258, 1.3, 3); blades(80, 262, 1.6); blades(420, 258, 1.5); blades(700, 262, 1.6); butterfly(330, 96, 1.5, 0); }
  else {
    for (const [x, s, kind, i] of [[214, .78, 'sprout', 1], [404, .7, 'tulip', 2]]) { pot(x, 262, s, { id: 100 + i }); at(x, 262 - 166 * s, s * .82, () => { S(700 + i); plant(kind); }); }
    bird(824, 196, 1.55, { dir: -1 }); flower(960, 250, 1.7, 4); flower(70, 254, 1.4, 3); flower(640, 262, 1.3, 0); blades(540, 262, 1.5); blades(1030, 262, 1.6);
  }
  c.restore();
}
return { W, H, LENGTH, PARTS, PAPER, BED, drawFilm, footColour, drawLine, drawHalf, drawBed };
})();
