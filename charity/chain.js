/* chain.js: a paper chain hung across the top of the page, drawn in WebGL2 with nothing but arithmetic.
 *
 * Every link is one strip of paper bent round and glued. The people who passed the page on hang from the left, the charity from the
 * right, and between them is a strip that is still open: the reader's. close() bends it round, and the chain runs from one side to the
 * other. open() lets it go again.
 *
 *   const c = PaperChain(canvas, { colours: ['#..', …], bits: 'snow', scale: 30 })
 *   c.set({ people: ['Ana', 'David'], charity: 'Oxfam', strip: { left, mid, right }, colours, bits })   nearest the reader first
 *   c.close()  c.open()  c.still(true)  c.shot()
 *
 * Lengths are in radii of a link: a link is 1 across from its centre, a strip 2π long. y is down the page from the canvas's top. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, W = 0.98, THICK = 0.05, SPAN = 1.84, OPEN = 5.3, EYE = 22, WALL = -1.55, SEG = 72, SHADOW = 1536;
  const VS = `#version 300 es
  layout(location=0) in vec4 g;                       // u along the strip, v across it, which side of the paper, which face
  uniform vec3 C, T, V, A; uniform float bend; uniform vec4 view; uniform mat4 light; uniform bool depth; uniform vec3 bit; uniform float isBit;
  out vec2 uv; out vec3 n, p; out vec4 sh; flat out float face;
  void main() {
    vec3 q, nn;
    if (isBit > .5) { q = C + T * g.x * bit.x + A * g.y * bit.y; nn = V; uv = g.xy; face = 9.; }
    else {
      float b = max(bend, .004), r = 1. / b, a = ${TAU} * b * (g.x - .5), lap = smoothstep(.93, .97, g.x) * bend * .05, s = g.z * ${THICK / 2} + lap;
      float x = (r + s) * sin(a), z = (r + s) * cos(a) - r + smoothstep(0., 1., bend) * 1.;
      q = C + T * x * mix(1., 1.03, bend) + V * z * mix(1., .93, bend) + A * g.y * ${W};
      nn = g.w < .5 ? normalize(V * cos(a) + T * sin(a)) * g.z : A * sign(g.y);
      uv = vec2(g.x, .5 - g.y); face = g.w < .5 ? (g.z > 0. ? 0. : 1.) : 2.;
    }
    n = nn; p = q; sh = light * vec4(q + nn * .03, 1.);
    if (depth) { gl_Position = light * vec4(q, 1.); return; }
    float w = 1. - q.z / ${EYE.toFixed(1)};
    gl_Position = vec4(q.x * view.x, q.y * view.y + w * view.z + (1. - w) * view.w, -q.z * .12 * w, w);
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec2 uv; in vec3 n, p; in vec4 sh; flat in float face;
  uniform vec3 paper, sun; uniform sampler2D print; uniform float printed, isBit, shape; uniform bool depth; uniform sampler2DShadow shade;
  out vec4 o;
  float h(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
  float noise(vec2 q) { vec2 i = floor(q), f = fract(q); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
  float cut(vec2 q) {
    if (shape < .5) return length(q) - .46;                                                   // snow
    if (shape < 1.5) return max(abs(q.x) - .06, abs(q.y) - .5);                               // rain
    if (shape < 2.5) return max(length(q * vec2(1.25, 1.)) - .48, .1 - length(q - vec2(0., .5)));    // a petal
    if (shape < 3.5) return max(-q.y - .42, abs(q.x) * .9 + q.y * .5 - .24);                  // a pennant
    return max(length(q - vec2(.42, 0.)) - .66, length(q + vec2(.42, 0.)) - .66);             // a leaf
  }
  float lit(vec4 s, float soft) { vec3 c = s.xyz / s.w * .5 + .5; c.z -= .0016; float t = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * 2.4, r = sqrt(float(i) + .5) * soft; t += texture(shade, vec3(c.xy + r * vec2(cos(a), sin(a)), c.z)); } return t / 8.; }
  void main() {
    if (isBit > .5 && cut(uv) > 0.) discard;
    if (depth) { o = vec4(1); return; }
    vec3 N = normalize(gl_FrontFacing || isBit < .5 ? n : -n), c = paper;
    if (printed > .5 && face < .5) { vec4 t = texture(print, vec2(uv.x, uv.y)); c = mix(c, t.rgb / max(t.a, .001), t.a); }
    vec2 g = isBit > .5 ? uv * 2. : vec2(uv.x * 6.283, uv.y);
    float fibre = noise(g * vec2(26., 90.)) * .5 + noise(g * vec2(120., 34.)) * .3 + noise(g * 210.) * .2;
    c *= .955 + fibre * .085;
    if (face > 1.5 && face < 3.) c = mix(c, vec3(1), .28);
    if (face > .5 && face < 1.5) c = mix(c, c * c, .12);
    float d = dot(N, sun), s = lit(sh, .0022), l = max(d, 0.) * mix(.18, 1., s), through = max(-d, 0.) * .22;
    vec3 day = vec3(1.03, 1., .95), sky = vec3(.63, .66, .72);
    vec3 k = sky * (.80 + .2 * N.y) + day * (l * .70 + through);
    k *= face > .5 && face < 1.5 ? .92 : 1.;
    o = vec4(pow(clamp(c * k, 0., 1.), vec3(.96)), 1.);
  }`;
  const WVS = `#version 300 es
  layout(location=0) in vec2 g; uniform vec4 view; uniform mat4 light; out vec4 sh;
  void main() { gl_Position = vec4(g, .999, 1.); float w = 1. - ${WALL.toFixed(2)} / ${EYE.toFixed(1)}; vec3 q = vec3(g.x * w / view.x, (g.y * w - w * view.z - (1. - w) * view.w) / view.y, ${WALL.toFixed(2)}); sh = light * vec4(q, 1.); }`;
  const WFS = `#version 300 es
  precision highp float; precision highp sampler2DShadow; in vec4 sh; uniform sampler2DShadow shade; uniform float dark; out vec4 o;
  float h(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
  void main() { vec3 c = sh.xyz * .5 + .5; c.z -= .001; float t = 0., j = h(gl_FragCoord.xy) * 6.28; for (int i = 0; i < 20; i++) { float a = float(i) * 2.39996 + j, r = sqrt((float(i) + .5) / 20.) * .0135; t += texture(shade, vec3(c.xy + r * vec2(cos(a), sin(a)), c.z)); } o = vec4(0, 0, 0, (1. - t / 20.) * dark); }`;
  const hex = (s) => { const v = parseInt(s.slice(1), 16); return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const BITS = { snow: 0, rain: 1, petal: 2, pennant: 3, leaf: 4 };

  function PaperChain(canvas, opt) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opt.keep });
    if (!gl) return null;
    const program = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    let P, Q; try { P = program(VS, FS); Q = program(WVS, WFS); } catch (e) { console.warn('chain:', e.message); return null; }

    // ── one strip of paper: outside, inside and its two long edges ──
    const vert = [], idx = []; const sheet = (f) => { const base = vert.length / 4; for (let i = 0; i <= SEG; i++) { const u = i / SEG; vert.push(...f(u, 0), ...f(u, 1)); if (i < SEG) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } };
    sheet((u, k) => [u, k - 0.5, 1, 0]); sheet((u, k) => [u, k - 0.5, -1, 0]); sheet((u, k) => [u, -0.5, k * 2 - 1, 1]); sheet((u, k) => [u, 0.5, k * 2 - 1, 1]);
    const strip = { n: idx.length, at: 0 }, base = vert.length / 4; vert.push(-0.5, -0.5, 0, 0, 0.5, -0.5, 0, 0, -0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0); const quad = { n: 6, at: idx.length * 2 }; idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vert), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const wall = gl.createVertexArray(); gl.bindVertexArray(wall); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const shade = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shade); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // ── what is written on the paper ──
    const pad = document.createElement('canvas'), ink = opt.ink || '#22252e';
    function printed(old, draw) {
      pad.width = 1024; pad.height = 160; const x = pad.getContext('2d'); x.clearRect(0, 0, 1024, 160); draw(x);
      const t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    }
    const PEN = '"Shantell Sans", "Comic Neue", "Chalkboard SE", cursive', DISP = '"Young Serif", Georgia, serif';
    /** Words as big as they'll go in a box of the strip, on one line or two. */
    function fit(x, words, cx, cy, w, h, face, weight, two) {
      const lines = two && words.includes(' ') && words.length > 9 ? (() => { const s = words.split(' '); let best = 1, d = 1e9; for (let i = 1; i < s.length; i++) { const k = Math.abs(s.slice(0, i).join(' ').length - s.slice(i).join(' ').length); if (k < d) { d = k; best = i; } } return [s.slice(0, best).join(' '), s.slice(best).join(' ')]; })() : [words];
      let size = h / lines.length * (lines.length > 1 ? 0.92 : 0.84); x.font = `${weight} ${size}px ${face}`; const m = Math.max(...lines.map((l) => x.measureText(l).width)); if (m > w) size *= w / m;
      x.font = `${weight} ${size}px ${face}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; lines.forEach((l, i) => x.fillText(l, cx, cy + size * 0.34 + (i - (lines.length - 1) / 2) * size * 1.0));
    }
    const named = (t, words, c) => printed(t, (x) => { x.fillStyle = c && 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] < 0.56 ? '#fffdf6' : ink; x.save(); x.translate(512, 80); x.rotate(-0.018); fit(x, words, 0, 0, 268, 128, PEN, 700, true); x.restore(); });
    const ticket = (t, s) => printed(t, (x) => {
      x.fillStyle = x.strokeStyle = ink; x.lineWidth = 5; x.setLineDash([3, 13]); x.lineCap = 'round'; for (const px of [324, 700]) { x.beginPath(); x.moveTo(px, 10); x.lineTo(px, 152); x.stroke(); }
      fit(x, s.mid || '', 512, 80, 330, 118, DISP, 400); fit(x, s.left || '', 214, 80, 176, 100, PEN, 700, true); fit(x, s.right || '', 810, 80, 176, 100, PEN, 700, true);
    });

    // ── the state: joints on a string, the paper between them ──
    let S = 30, w = 0, h = 0, dpr = 1, J = [], L = [], bend = 0.05, want = 0.05, from = 0.05, moved = 1, time = 0, quiet = false, seen = true, bits = [], st = { people: [], charity: '', strip: {}, colours: opt.colours || ['#d8432f'], bits: opt.bits || 'snow' }, tex = {}, push = null;
    const sun = unit([-0.5, 0.72, 1.05]);
    const spanOf = (b) => OPEN + (SPAN - OPEN) * Math.min(1, Math.max(0, (b - 0.05) / 0.95));
    function lay() {
      const half = w / 2 / S, top = -(opt.top || 0.5), side = half + 1.25, low = -Math.min(h / S - 2.95, 6.2), dx = side - OPEN / 2, m = Math.max(2, Math.round(Math.hypot(dx, low - top) * 1.035 / SPAN));
      J = []; L = []; const add = (x, y, pin) => J.push({ p: [x, y, 0], q: [x, y, 0], pin: !!pin });
      for (let i = 0; i <= m; i++) { const k = i / m; add(-side + dx * k, top + (low - top) * Math.sin(k * 1.35) / Math.sin(1.35), i === 0); }
      for (let i = m; i >= 0; i--) { const k = i / m; add(side - dx * k, top + (low - top) * Math.sin(k * 1.35) / Math.sin(1.35), i === 0); }
      for (let i = 0; i < J.length - 1; i++) { const you = i === m, d = you ? 0 : i < m ? m - i : i - m; L.push({ you, left: i < m, d, turn: you ? 0 : (d % 2 ? Math.PI / 2 : 0) + (rnd(i + 3) - 0.5) * (d % 2 ? 0.95 : 0.34) }); }
      dress(); for (let i = 0; i < 260; i++) step(1 / 60, true);
    }
    function dress() {
      const c = st.colours; for (const l of L) { l.c = hex(l.you ? (opt.strip || '#fffdf6') : c[(l.left ? l.d * 2 : l.d * 2 + 1) % c.length]); l.t = null; if (l.you) { l.t = tex.you = ticket(tex.you, st.strip); } else if (l.d % 2 === 0) { const k = l.d / 2 - 1; if (l.left && st.people[k]) l.t = tex['p' + k] = named(tex['p' + k], st.people[k], l.c); if (!l.left && k === 0 && st.charity) { l.t = tex.c = named(tex.c, st.charity); l.c = hex(opt.theirs || '#ffffff'); } } }
      const n = opt.many || Math.round(12 + w * h / 16000), half = w / 2 / S; bits = Array.from({ length: Math.min(n, 60) }, (_, i) => ({ x: (rnd(i * 3 + 1) * 2 - 1) * (half + 1), y: -rnd(i * 5 + 2) * (h / S + 1), z: -1.2 + rnd(i * 7 + 3) * 2.2, s: 0.13 + rnd(i * 11 + 4) * 0.17, a: rnd(i) * 7, v: 0.35 + rnd(i * 13) * 0.5, k: i }));
    }
    const kind = () => BITS[st.bits] || 0, bitColour = (b) => (st.bits === 'snow' ? [1, 1, 1] : st.bits === 'rain' ? [0.82, 0.91, 1] : hex(st.colours[b.k % st.colours.length]));
    function step(dt, dry) {
      const g = -15 * dt * dt, n = J.length;
      for (let i = 0; i < n; i++) { const j = J[i]; if (j.pin) continue; const vx = (j.p[0] - j.q[0]) * 0.982, vy = (j.p[1] - j.q[1]) * 0.982, vz = (j.p[2] - j.q[2]) * 0.965; j.q = j.p.slice(); const wind = dry || quiet ? 0 : Math.sin(time * 0.9 + j.p[0] * 0.35) * 0.8 + Math.sin(time * 1.7 + j.p[0] * 0.8 + 2) * 0.4; j.p[0] += vx + wind * 0.22 * dt * dt; j.p[1] += vy + g; j.p[2] += vz + (wind * 0.8 - j.p[2] * 6) * dt * dt;
        if (push && !dry) { const dx = j.p[0] - push.x, dy = j.p[1] - push.y, d = Math.hypot(dx, dy); if (d < 2.4) { const f = (1 - d / 2.4) * 0.9; j.p[0] += push.vx * f * dt; j.p[1] += push.vy * f * dt; j.p[2] -= f * 1.1 * dt; } } }
      for (let it = 0; it < 16; it++) for (let i = 0; i < n - 1; i++) { const a = J[i], b = J[i + 1], want = L[i].you ? spanOf(bend) : SPAN, d = sub(b.p, a.p), l = Math.hypot(...d) || 1e-6, k = (l - want) / l, wa = a.pin ? 0 : 1, wb = b.pin ? 0 : 1, s = wa + wb; if (!s) continue; for (let c = 0; c < 3; c++) { a.p[c] += d[c] * k * wa / s; b.p[c] -= d[c] * k * wb / s; } }
    }
    function pose(l, i) {
      const a = J[i].p, b = J[i + 1].p, T = unit(sub(b, a)), z = [0, 0, 1], N = unit(sub(z, T.map((v) => v * dot(z, T)))), B = cross(N, T), c = Math.cos(l.turn), s = Math.sin(l.turn), V = [0, 1, 2].map((k) => N[k] * c + B[k] * s);
      return { C: mix3(a, b, 0.5), T, V, A: cross(V, T).map((v) => -v), bend: l.you ? bend : 1 };
    }
    // looking from the sun, wide enough for everything that shows
    function lightOf() {
      const f = sun.map((v) => -v), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), half = w / 2 / S + 2.5, tall = h / S / 2 + 2.5, c = [0, -h / S / 2, -0.4], k = [1 / half, 1 / tall, 1 / 8];
      const M = [r[0] * k[0], u[0] * k[1], f[0] * k[2], 0, r[1] * k[0], u[1] * k[1], f[1] * k[2], 0, r[2] * k[0], u[2] * k[1], f[2] * k[2], 0, -dot(r, c) * k[0], -dot(u, c) * k[1], -dot(f, c) * k[2], 1]; return new Float32Array(M);
    }
    function draw() {
      if (!w || !h) return;
      const view = [2 * S / w, 2 * S / h, 1, 0], light = lightOf(), poses = L.map(pose);
      const paper = (deep) => {
        gl.useProgram(P.p); gl.bindVertexArray(vao); gl.uniformMatrix4fv(P.u.light, false, light); gl.uniform4fv(P.u.view, view); gl.uniform1i(P.u.depth, deep ? 1 : 0); gl.uniform1i(P.u.shade, 1); gl.uniform1i(P.u.print, 0); gl.uniform3fv(P.u.sun, sun); gl.uniform1f(P.u.isBit, 0);
        L.forEach((l, i) => { const q = poses[i]; gl.uniform3fv(P.u.C, q.C); gl.uniform3fv(P.u.T, q.T); gl.uniform3fv(P.u.V, q.V); gl.uniform3fv(P.u.A, q.A); gl.uniform1f(P.u.bend, q.bend); if (!deep) { gl.uniform3fv(P.u.paper, l.c); gl.uniform1f(P.u.printed, l.t ? 1 : 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, l.t || tex.none); } gl.drawElements(gl.TRIANGLES, strip.n, gl.UNSIGNED_SHORT, strip.at); });
        gl.uniform1f(P.u.isBit, 1); gl.uniform1f(P.u.printed, 0); gl.uniform1f(P.u.shape, kind());
        for (const b of bits) { const a = b.a, rain = st.bits === 'rain', flat = st.bits === 'snow'; const T = rain ? [0.98, -0.2, 0] : flat ? [1, 0, 0] : unit([Math.cos(a), Math.sin(a * 0.7) * 0.7, Math.sin(a) * 0.6]), N = unit([Math.sin(a * 0.8) * 0.5, Math.cos(a * 0.6) * 0.4, 1]), A = rain ? [0.2, 0.98, 0] : flat ? [0, 1, 0] : unit(cross(N, T)); gl.uniform3fv(P.u.C, [b.x, b.y, b.z]); gl.uniform3fv(P.u.T, T); gl.uniform3fv(P.u.A, A); gl.uniform3fv(P.u.V, rain || flat ? [0, 0, 1] : unit(cross(T, A))); gl.uniform3fv(P.u.bit, [b.s * (rain ? 0.9 : 1), b.s * (rain ? 2.6 : flat ? 1 : 1.35), 0].map((v) => v * (rain || flat ? 1 : 1.75))); gl.uniform3fv(P.u.paper, bitColour(b)); gl.drawElements(gl.TRIANGLES, quad.n, gl.UNSIGNED_SHORT, quad.at); }
      };
      if (!tex.none) tex.none = printed(null, () => {});
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SHADOW, SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT); paper(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shade);
      gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.p); gl.bindVertexArray(wall); gl.uniform4fv(Q.u.view, view); gl.uniformMatrix4fv(Q.u.light, false, light); gl.uniform1i(Q.u.shade, 1); gl.uniform1f(Q.u.dark, opt.dark || 0.34); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); paper(false);
    }
    // ── time ──
    let last = 0, raf = 0, closed = null;
    function frame(t) {
      raf = 0; const dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t; time += dt;
      if (moved < 1) { moved = Math.min(1, moved + dt / 1.7); bend = from + (want - from) * ease(moved); if (moved === 1 && closed) { const f = closed; closed = null; f(); } }
      for (let i = 0; i < 2; i++) step(dt / 2);
      if (push) { push.vx *= 0.86; push.vy *= 0.86; }
      for (const b of bits) { b.y -= b.v * dt * (st.bits === 'rain' ? 9 : 1); b.x += Math.sin(time * 0.6 + b.k) * dt * (st.bits === 'rain' ? 0 : 0.22) - (st.bits === 'rain' ? b.v * dt * 1.8 : 0); b.a += dt * (0.5 + b.v); if (b.y < -h / S - 0.6) { b.y = 0.6; } const half = w / 2 / S + 1; if (b.x < -half) b.x = half; }
      draw(); run();
    }
    const run = () => { if (!raf && seen && !document.hidden && (!quiet || moved < 1)) raf = requestAnimationFrame(frame); };
    const once = () => { if (quiet && !raf) { for (let i = 0; i < 120; i++) step(1 / 60, true); draw(); } else run(); };
    function size() {
      const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return; const nw = Math.round(r.width), nh = Math.round(r.height), nd = Math.min(root.devicePixelRatio || 1, 2); if (nw === w && nh === h && nd === dpr) return;
      w = nw; h = nh; dpr = nd; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); S = opt.scale ? opt.scale(w, h) : 30; lay(); once();
    }
    new ResizeObserver(size).observe(canvas); if (root.IntersectionObserver) new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; last = performance.now(); run(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { last = performance.now(); run(); });
    const at = (e) => { const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - w / 2) / S, y = -(e.clientY - r.top) / S; if (push) { push.vx = Math.max(-26, Math.min(26, (x - push.x) * 26)); push.vy = Math.max(-26, Math.min(26, (y - push.y) * 26)); push.x = x; push.y = y; } else push = { x, y, vx: 0, vy: 0 }; };
    canvas.addEventListener('pointermove', at, { passive: true }); canvas.addEventListener('pointerleave', () => { push = null; }); canvas.addEventListener('pointerdown', at, { passive: true });
    let sy = root.scrollY; root.addEventListener('scroll', () => { const d = Math.max(-60, Math.min(60, root.scrollY - sy)); sy = root.scrollY; if (seen && !quiet) for (const j of J) if (!j.pin) j.q[1] -= d * 0.00055 * (1 + rnd(j.p[0] * 9)); }, { passive: true });
    const lost = () => { if (opt.lost) opt.lost(); }; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost(); });
    const bendTo = (b, now) => new Promise((ok) => { if (closed) closed(); from = bend; want = b; if (now || quiet) { bend = b; moved = 1; for (let i = 0; i < 260; i++) step(1 / 60, true); draw(); ok(); return; } moved = 0; closed = ok; last = performance.now(); run(); });
    size();
    return { set(s) { Object.assign(st, s); if (L.length) dress(); if (!raf) draw(); run(); }, close: (now) => bendTo(1, now), open: (now) => bendTo(0.05, now), still(v) { quiet = !!v; once(); }, get closed() { return want === 1; }, size, draw };
  }
  root.PaperChain = PaperChain;
})(typeof window !== 'undefined' ? window : globalThis);
