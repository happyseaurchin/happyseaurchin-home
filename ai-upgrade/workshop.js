/* THE WORKSHOP, ILLUSTRATED: the art of each section (24 December 2026, lane workshop-snazzy.1). One world, the dose and the
   circuit: a dormant network woken by a small dose (the opening), your own AI upgraded and its trust travelling (why), the
   team's AIs hooked up to the beach with things made at once (hour 1), build, share outside the room, feedback, round again
   (hour 2), the KPI met and the light delivered (hour 3), a beach of your own with its gates (option), and the double-decker's
   two weeks ending in the party (option). Each plays only while on screen; with motion reduced each stands at its own
   finished frame. Nothing is read from the beach or written to it. */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, parent){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function clamp(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b){ return clamp((p - a) / (b - a)); }
  function easeOut(t){ return 1 - Math.pow(1 - t, 3); }
  function easeBack(t){ var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function rng(seed){ var s = seed; return function(){ s = s * 16807 % 2147483647; return s / 2147483647; }; }
  function paint(node, color){ node.style.fill = color || ''; }
  function stroke(node, color){ node.style.stroke = color || ''; }
  function label(svg, x, y, text, anchor, on){
    var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', 'class': 'a-label' + (on ? ' on' : '') }, svg);
    t.textContent = text;
    return t;
  }
  function lit(t, on){ t.setAttribute('class', 'a-label' + (on ? ' on' : '')); }
  function view(svg){ svg.setAttribute('viewBox', '0 0 480 380'); svg.setAttribute('role', 'presentation'); }

  var SCENES = {
    /* the opening: a dormant network, one dose, everything wakes, and the energy runs a circuit to one delivered light */
    dose: { still: 0.8, make: function(svg){
      view(svg);
      var r = rng(7), nodes = [], tries = 0;
      while (nodes.length < 34 && tries++ < 4000){
        var x = 28 + r() * 400, y = 28 + r() * 324;
        if (nodes.every(function(n){ return (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y) > 46 * 46; })) nodes.push({ x: x, y: y });
      }
      var lamp = { x: 440, y: 86 };
      var links = [], seen = {};
      nodes.forEach(function(a, i){
        nodes.map(function(b, j){ return { j: j, d: Math.hypot(a.x - b.x, a.y - b.y) }; })
          .filter(function(o){ return o.j !== i && o.d < 120; }).sort(function(u, v){ return u.d - v.d; }).slice(0, 3)
          .forEach(function(o){ var k = Math.min(i, o.j) + '-' + Math.max(i, o.j); if (!seen[k]){ seen[k] = 1; links.push([i, o.j]); } });
      });
      function nearest(px, py){ var best = 0; nodes.forEach(function(n, i){ if (Math.hypot(n.x - px, n.y - py) < Math.hypot(nodes[best].x - px, nodes[best].y - py)) best = i; }); return best; }
      var o = nearest(80, 280), end = nearest(lamp.x, lamp.y);
      var adj = nodes.map(function(){ return []; });
      links.forEach(function(l){ var d = Math.hypot(nodes[l[0]].x - nodes[l[1]].x, nodes[l[0]].y - nodes[l[1]].y); adj[l[0]].push([l[1], d]); adj[l[1]].push([l[0], d]); });
      var dist = nodes.map(function(){ return Infinity; }), prev = nodes.map(function(){ return -1; }), done = nodes.map(function(){ return false; });
      dist[o] = 0;
      for (;;){
        var u = -1;
        dist.forEach(function(d, i){ if (!done[i] && d < Infinity && (u < 0 || d < dist[u])) u = i; });
        if (u < 0 || u === end) break;
        done[u] = true;
        adj[u].forEach(function(e){ if (dist[u] + e[1] < dist[e[0]]){ dist[e[0]] = dist[u] + e[1]; prev[e[0]] = u; } });
      }
      var path = [];
      if (dist[end] < Infinity) for (var v = end; v >= 0; v = prev[v]) path.unshift(v); else path = [o];
      var gl = el('g', {}, svg), gn = el('g', {}, svg);
      var lines = links.map(function(l){ return el('line', { x1: nodes[l[0]].x, y1: nodes[l[0]].y, x2: nodes[l[1]].x, y2: nodes[l[1]].y, 'class': 'a-line' }, gl); });
      var dots = nodes.map(function(n){ return el('circle', { cx: n.x, cy: n.y, r: 4.2, 'class': 'a-dim' }, gn); });
      var ring = el('circle', { cx: nodes[o].x, cy: nodes[o].y, r: 0, fill: 'none', 'stroke-width': 2 }, svg); stroke(ring, 'var(--teal)');
      var pts = path.map(function(i){ return nodes[i]; }).concat([lamp]);
      var circuit = el('path', { d: 'M' + pts.map(function(q){ return q.x.toFixed(1) + ' ' + q.y.toFixed(1); }).join(' L'), fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      stroke(circuit, 'var(--coral)');
      var clen = circuit.getTotalLength ? circuit.getTotalLength() : 600;
      circuit.setAttribute('stroke-dasharray', clen.toFixed(1));
      var glow = el('circle', { cx: lamp.x, cy: lamp.y, r: 34 }, svg); paint(glow, 'var(--gold)');
      var bulb = el('circle', { cx: lamp.x, cy: lamp.y, r: 13, 'stroke-width': 2, fill: 'none' }, svg); stroke(bulb, 'var(--gold)');
      var ll = label(svg, lamp.x - 2, lamp.y + 36, 'delivered', 'end');
      var dl = label(svg, nodes[o].x, nodes[o].y + 22, 'the dose');
      var far = nodes.map(function(n){ return Math.hypot(n.x - nodes[o].x, n.y - nodes[o].y); });
      var maxD = Math.max.apply(null, far) + 10;
      return function(p){
        var fade = 1 - seg(p, 0.88, 1), wave = seg(p, 0.05, 0.45) * maxD;
        ring.setAttribute('r', wave.toFixed(1));
        ring.setAttribute('opacity', (p > 0.05 && p < 0.46 ? (1 - wave / maxD) * 0.9 : 0).toFixed(2));
        var on = far.map(function(d){ return clamp((wave - d) / 30) * fade; });
        dots.forEach(function(c, i){ var a = on[i]; paint(c, a > 0.05 ? 'var(--teal)' : ''); c.setAttribute('opacity', (a > 0.05 ? 0.35 + 0.65 * a : 1).toFixed(2)); c.setAttribute('r', (4.2 + 1.4 * a).toFixed(2)); });
        lines.forEach(function(l, k){ var a = Math.min(on[links[k][0]], on[links[k][1]]); stroke(l, a > 0.05 ? 'var(--teal)' : ''); l.setAttribute('opacity', (a > 0.05 ? 0.25 + 0.5 * a : 1).toFixed(2)); });
        circuit.setAttribute('stroke-dashoffset', (clen * (1 - seg(p, 0.45, 0.62))).toFixed(1));
        circuit.setAttribute('opacity', (p > 0.45 ? fade : 0).toFixed(2));
        var L = seg(p, 0.6, 0.7) * fade, breathe = p > 0.7 && p < 0.88 ? 0.12 * Math.sin((p - 0.7) * 40) : 0;
        glow.setAttribute('opacity', (L * (0.22 + breathe)).toFixed(2));
        paint(bulb, L > 0.02 ? 'var(--gold)' : 'none');
        bulb.setAttribute('opacity', (0.35 + 0.65 * L).toFixed(2));
        lit(ll, L > 0.5); lit(dl, p > 0.04 && fade > 0.5);
      };
    } },

    /* why: your own AI takes the dose, and its trust travels to the people around it, and on from them */
    upgrade: { still: 0.8, make: function(svg){
      view(svg);
      var C = { x: 240, y: 192 }, r1 = [], r2 = [], i;
      for (i = 0; i < 6; i++){ var a = -Math.PI / 2 + i * Math.PI / 3; r1.push({ x: C.x + 92 * Math.cos(a), y: C.y + 88 * Math.sin(a) }); }
      for (i = 0; i < 10; i++){ var b = -Math.PI / 2 + Math.PI / 10 + i * Math.PI / 5; r2.push({ x: C.x + 176 * Math.cos(b), y: C.y + 150 * Math.sin(b) }); }
      var near = r2.map(function(q){ var best = 0; r1.forEach(function(s, k){ if (Math.hypot(s.x - q.x, s.y - q.y) < Math.hypot(r1[best].x - q.x, r1[best].y - q.y)) best = k; }); return best; });
      var g = el('g', {}, svg);
      var L1 = r1.map(function(){ var l = el('line', { x1: C.x, y1: C.y, x2: C.x, y2: C.y, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g); stroke(l, 'var(--teal)'); return l; });
      var L2 = r2.map(function(q, k){ var s = r1[near[k]]; var l = el('line', { x1: s.x, y1: s.y, x2: s.x, y2: s.y, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g); stroke(l, 'var(--teal)'); return l; });
      var N1 = r1.map(function(q){ return el('circle', { cx: q.x, cy: q.y, r: 7, 'class': 'a-dim' }, svg); });
      var N2 = r2.map(function(q){ return el('circle', { cx: q.x, cy: q.y, r: 5, 'class': 'a-dim' }, svg); });
      var pulse = el('circle', { cx: C.x, cy: C.y, r: 0, fill: 'none', 'stroke-width': 2 }, svg); stroke(pulse, 'var(--coral)');
      var me = el('circle', { cx: C.x, cy: C.y, r: 15, 'class': 'a-dim' }, svg);
      var meL = label(svg, C.x, C.y + 38, 'your AI'), tL = label(svg, C.x, 22, 'trust that travels');
      return function(p){
        var fade = 1 - seg(p, 0.9, 1), dose = seg(p, 0, 0.16);
        pulse.setAttribute('r', (15 + 70 * dose).toFixed(1));
        pulse.setAttribute('opacity', (dose > 0 && dose < 1 ? 1 - dose : 0).toFixed(2));
        var on = seg(p, 0.04, 0.12) * fade;
        paint(me, on > 0.05 ? 'var(--coral)' : ''); me.setAttribute('opacity', (on > 0.05 ? 0.4 + 0.6 * on : 1).toFixed(2)); lit(meL, on > 0.5);
        L1.forEach(function(l, k){
          var s = easeOut(seg(p, 0.16 + k * 0.045, 0.24 + k * 0.045)), q = r1[k];
          l.setAttribute('x2', (C.x + (q.x - C.x) * s).toFixed(1)); l.setAttribute('y2', (C.y + (q.y - C.y) * s).toFixed(1));
          l.setAttribute('opacity', (s > 0 ? 0.75 * fade : 0).toFixed(2));
          var v = seg(p, 0.22 + k * 0.045, 0.26 + k * 0.045) * fade;
          paint(N1[k], v > 0.05 ? 'var(--teal)' : ''); N1[k].setAttribute('opacity', (v > 0.05 ? 0.4 + 0.6 * v : 1).toFixed(2));
        });
        L2.forEach(function(l, k){
          var s0 = r1[near[k]], q = r2[k], s = easeOut(seg(p, 0.46 + k * 0.025, 0.54 + k * 0.025));
          l.setAttribute('x2', (s0.x + (q.x - s0.x) * s).toFixed(1)); l.setAttribute('y2', (s0.y + (q.y - s0.y) * s).toFixed(1));
          l.setAttribute('opacity', (s > 0 ? 0.5 * fade : 0).toFixed(2));
          var v = seg(p, 0.52 + k * 0.025, 0.56 + k * 0.025) * fade;
          paint(N2[k], v > 0.05 ? 'var(--teal)' : ''); N2[k].setAttribute('opacity', (v > 0.05 ? 0.35 + 0.65 * v : 1).toFixed(2));
        });
        lit(tL, seg(p, 0.55, 0.6) * fade > 0.5);
      };
    } },

    /* hour 1: each person's AI drops onto the beach and connects, and things start rising at once, some before the rest land */
    hookup: { still: 0.62, make: function(svg){
      view(svg);
      var planeY = 300, restY = 230, xs = [70, 138, 206, 274, 342, 410];
      var plane = el('rect', { x: 30, y: planeY, width: 420, height: 30, rx: 15, 'stroke-width': 1.2 }, svg);
      plane.style.fill = 'color-mix(in srgb, var(--teal) 16%, transparent)'; stroke(plane, 'var(--teal)');
      label(svg, 240, planeY + 19, 'the beach', 'middle', true);
      var links = xs.map(function(x){ var l = el('line', { x1: x, y1: restY + 24, x2: x, y2: restY + 24, 'stroke-width': 1.6, 'stroke-dasharray': '3 4' }, svg); stroke(l, 'var(--teal)'); return l; });
      var devs = xs.map(function(x){
        var g = el('g', {}, svg);
        var body = el('rect', { x: -17, y: -24, width: 34, height: 48, rx: 7, 'stroke-width': 1.6 }, g); paint(body, 'var(--bg)'); stroke(body, 'var(--line2)');
        var scr = el('rect', { x: -12, y: -18, width: 24, height: 30, rx: 3 }, g); paint(scr, 'var(--node)');
        return { g: g, body: body, scr: scr, x: x };
      });
      var sparks = [];
      xs.forEach(function(x, i){ for (var k = 0; k < 3; k++){ var c = el('circle', { cx: x, cy: 0, r: 3.4 }, svg); paint(c, k === 1 ? 'var(--gold)' : 'var(--coral)'); sparks.push({ c: c, x: x + (k - 1) * 9, i: i, k: k }); } });
      label(svg, 240, 34, 'things being made', 'middle', true);
      return function(p){
        var fade = 1 - seg(p, 0.9, 1);
        devs.forEach(function(d, i){
          var s = easeOut(seg(p, 0.04 + i * 0.06, 0.14 + i * 0.06)), y = 60 + (restY - 60) * s;
          d.g.setAttribute('transform', 'translate(' + d.x + ' ' + y.toFixed(1) + ')');
          d.g.setAttribute('opacity', ((0.25 + 0.75 * s) * fade + (1 - fade) * 0.25).toFixed(2));
          var on = seg(p, 0.14 + i * 0.06, 0.18 + i * 0.06);
          paint(d.scr, on > 0.5 ? 'var(--teal)' : 'var(--node)'); stroke(d.body, on > 0.5 ? 'var(--teal)' : 'var(--line2)');
          links[i].setAttribute('y2', (restY + 24 + (planeY - restY - 24) * on).toFixed(1));
          links[i].setAttribute('opacity', (on * fade).toFixed(2));
        });
        sparks.forEach(function(s){
          var start = 0.2 + s.i * 0.06 + s.k * 0.1 - (s.i === 0 ? 0.06 : 0), q = seg(p, start, start + 0.2);
          s.c.setAttribute('cx', s.x); s.c.setAttribute('cy', (restY - 32 - 150 * easeOut(q)).toFixed(1));
          s.c.setAttribute('opacity', (q > 0 && q < 1 ? (1 - q) * fade : 0).toFixed(2));
        });
      };
    } },

    /* hour 2: build in the room, share outside it, feedback, round again, the made thing refined each time round */
    iterate: { still: 0.9, make: function(svg){
      view(svg);
      var room = el('rect', { x: 22, y: 40, width: 278, height: 300, rx: 22, fill: 'none', 'stroke-width': 1.4, 'stroke-dasharray': '6 7' }, svg); stroke(room, 'var(--line2)');
      label(svg, 38, 64, 'the room', 'start');
      var C = { x: 226, y: 190 }, R = 112;
      var loop = el('circle', { cx: C.x, cy: C.y, r: R, fill: 'none', 'stroke-width': 1.4 }, svg); stroke(loop, 'var(--line2)');
      var st = [{ a: Math.PI, t: 'build', at: 0 }, { a: 0, t: 'share', at: 0.5 }, { a: Math.PI / 2, t: 'feedback', at: 0.75 }];
      st.forEach(function(s){
        var x = C.x + R * Math.cos(s.a), y = C.y + R * Math.sin(s.a);
        s.dot = el('circle', { cx: x, cy: y, r: 7, 'class': 'a-dim' }, svg);
        s.lab = s.t === 'share' ? label(svg, x + 14, y - 8, s.t, 'start') : s.t === 'build' ? label(svg, x - 14, y + 4, s.t, 'end') : label(svg, x, y + 26, s.t, 'middle');
      });
      var out = label(svg, C.x + R + 14, C.y + 14, 'outside the room', 'start');
      var runner = el('circle', { r: 6 }, svg); paint(runner, 'var(--coral)');
      var shape = el('path', { 'stroke-width': 2 }, svg); stroke(shape, 'var(--gold)'); shape.style.fill = 'color-mix(in srgb, var(--gold) 18%, transparent)';
      function poly(n, r){
        if (n >= 24) return 'M' + (C.x + r) + ' ' + C.y + ' A' + r + ' ' + r + ' 0 1 0 ' + (C.x - r) + ' ' + C.y + ' A' + r + ' ' + r + ' 0 1 0 ' + (C.x + r) + ' ' + C.y + 'Z';
        var d = '';
        for (var i = 0; i < n; i++){ var a = -Math.PI / 2 + i * 2 * Math.PI / n; d += (i ? 'L' : 'M') + (C.x + r * Math.cos(a)).toFixed(1) + ' ' + (C.y + r * Math.sin(a)).toFixed(1); }
        return d + 'Z';
      }
      var sides = [3, 4, 6, 24];
      return function(p){
        var laps = 4, lapLen = 0.2, running = p < laps * lapLen;
        var lp = Math.min(p / lapLen, laps - 1e-6), lap = Math.floor(lp), f = lp - lap, a = Math.PI + f * 2 * Math.PI;
        runner.setAttribute('cx', (C.x + R * Math.cos(a)).toFixed(1)); runner.setAttribute('cy', (C.y + R * Math.sin(a)).toFixed(1));
        runner.setAttribute('opacity', running ? 1 : 0);
        st.forEach(function(s, i){
          /* each station lights as the runner passes; once the rounds are done, all three stand lit */
          var near = running ? (Math.abs(f - s.at) < 0.06 || (i === 0 && f > 0.94)) : true;
          paint(s.dot, near ? (i === 1 ? 'var(--teal)' : 'var(--coral)') : ''); lit(s.lab, near);
        });
        lit(out, running ? Math.abs(f - 0.5) < 0.1 : true);
        shape.setAttribute('d', poly(running ? sides[lap] : 24, running ? 26 + lap * 4 : 40));
      };
    } },

    /* hour 3: the needle meets your KPI, the light is delivered, and it ships */
    deliver: { still: 0.8, make: function(svg){
      view(svg);
      var C = { x: 210, y: 270 }, R = 150, target = 0.75;
      var arcD = 'M' + (C.x - R) + ' ' + C.y + ' A' + R + ' ' + R + ' 0 0 1 ' + (C.x + R) + ' ' + C.y;
      var track = el('path', { d: arcD, fill: 'none', 'stroke-width': 14, 'stroke-linecap': 'round' }, svg); stroke(track, 'var(--line)');
      var fill = el('path', { d: arcD, fill: 'none', 'stroke-width': 14, 'stroke-linecap': 'round' }, svg); stroke(fill, 'var(--coral)');
      var alen = Math.PI * R; fill.setAttribute('stroke-dasharray', alen.toFixed(1));
      for (var i = 0; i <= 10; i++){ var a = Math.PI + i * Math.PI / 10; el('line', { x1: C.x + (R - 26) * Math.cos(a), y1: C.y + (R - 26) * Math.sin(a), x2: C.x + (R - 18) * Math.cos(a), y2: C.y + (R - 18) * Math.sin(a), 'class': 'a-line' }, svg); }
      var ta = Math.PI + target * Math.PI;
      var tick = el('line', { x1: C.x + (R - 30) * Math.cos(ta), y1: C.y + (R - 30) * Math.sin(ta), x2: C.x + (R + 14) * Math.cos(ta), y2: C.y + (R + 14) * Math.sin(ta), 'stroke-width': 3 }, svg); stroke(tick, 'var(--gold)');
      label(svg, C.x + (R + 20) * Math.cos(ta) + 4, C.y + (R + 20) * Math.sin(ta) - 4, 'your KPI', 'start', true);
      var needle = el('line', { x1: C.x, y1: C.y, x2: C.x - R + 40, y2: C.y, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg); stroke(needle, 'var(--ink)');
      var hub = el('circle', { cx: C.x, cy: C.y, r: 8 }, svg); paint(hub, 'var(--ink)');
      var lamp = { x: 420, y: 230 };
      var glow = el('circle', { cx: lamp.x, cy: lamp.y, r: 40 }, svg); paint(glow, 'var(--gold)');
      var bulb = el('circle', { cx: lamp.x, cy: lamp.y, r: 16, 'stroke-width': 2, fill: 'none' }, svg); stroke(bulb, 'var(--gold)');
      var ll = label(svg, lamp.x, lamp.y + 44, 'delivered');
      var stamp = el('g', {}, svg);
      var sr = el('rect', { x: -64, y: -19, width: 128, height: 38, rx: 6, fill: 'none', 'stroke-width': 2 }, stamp); stroke(sr, 'var(--gold)');
      var stx = el('text', { x: 0, y: 6, 'text-anchor': 'middle', 'class': 'a-stamp' }, stamp); stx.textContent = 'SHIPPED';
      return function(p){
        var fade = 1 - seg(p, 0.9, 1), s = seg(p, 0.05, 0.45);
        var val = Math.max(0, target * easeBack(s)) * fade, a = Math.PI + Math.min(val, 1) * Math.PI;
        needle.setAttribute('x2', (C.x + (R - 40) * Math.cos(a)).toFixed(1)); needle.setAttribute('y2', (C.y + (R - 40) * Math.sin(a)).toFixed(1));
        fill.setAttribute('stroke-dashoffset', (alen * (1 - Math.min(val, 1))).toFixed(1));
        var L = seg(p, 0.48, 0.58) * fade;
        glow.setAttribute('opacity', (L * 0.25).toFixed(2)); paint(bulb, L > 0.02 ? 'var(--gold)' : 'none'); bulb.setAttribute('opacity', (0.35 + 0.65 * L).toFixed(2)); lit(ll, L > 0.5);
        var S = easeOut(seg(p, 0.58, 0.68)) * fade;
        stamp.setAttribute('transform', 'translate(210 336) rotate(-6) scale(' + (1.25 - 0.25 * S).toFixed(3) + ')'); stamp.setAttribute('opacity', S.toFixed(2));
      };
    } },

    /* a beach of your own: your ground, and the gates you choose to open, to company groups, customers, partners */
    gates: { still: 0.5, make: function(svg){
      view(svg);
      var island = el('path', { d: 'M150 212 C150 152 210 130 250 136 C300 142 338 172 332 216 C326 260 282 278 238 274 C190 270 150 254 150 212Z', 'stroke-width': 1.6 }, svg);
      island.style.fill = 'color-mix(in srgb, var(--gold) 16%, transparent)'; stroke(island, 'var(--gold)');
      var pole = el('line', { x1: 240, y1: 204, x2: 240, y2: 164, 'stroke-width': 2 }, svg); stroke(pole, 'var(--ink)');
      var flag = el('path', { d: 'M240 164 L266 172 L240 180Z' }, svg); paint(flag, 'var(--coral)');
      label(svg, 240, 238, 'your beach', 'middle', true);
      var groups = [{ x: 64, y: 92, t: 'company groups', lx: 40, ly: 64, an: 'start' }, { x: 418, y: 104, t: 'customers', lx: 424, ly: 76, an: 'middle' }, { x: 404, y: 316, t: 'partners', lx: 410, ly: 350, an: 'middle' }];
      var edge = [{ x: 172, y: 168 }, { x: 318, y: 178 }, { x: 302, y: 260 }];
      groups.forEach(function(g, i){
        g.dots = [[0, 0], [14, -8], [12, 10]].map(function(d){ return el('circle', { cx: g.x + d[0], cy: g.y + d[1], r: 5, 'class': 'a-dim' }, svg); });
        g.lab = label(svg, g.lx, g.ly, g.t, g.an);
        g.path = el('line', { x1: edge[i].x, y1: edge[i].y, x2: g.x, y2: g.y, 'stroke-width': 1.6, 'stroke-dasharray': '4 5' }, svg); stroke(g.path, 'var(--teal)');
        g.mx = (edge[i].x + g.x) / 2; g.my = (edge[i].y + g.y) / 2; g.ang = Math.atan2(g.y - edge[i].y, g.x - edge[i].x) * 180 / Math.PI;
        g.gate = el('line', { x1: -14, y1: 0, x2: 14, y2: 0, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg); stroke(g.gate, 'var(--coral)');
      });
      var plan = [[1, 0, 0], [1, 1, 0], [0, 1, 1]];
      return function(p){
        var third = Math.min(2, Math.floor(p * 3)), f = p * 3 - third, t = easeOut(clamp(f / 0.18));
        groups.forEach(function(g, i){
          var from = plan[(third + 2) % 3][i], to = plan[third][i], open = from + (to - from) * t;
          g.gate.setAttribute('transform', 'translate(' + g.mx.toFixed(1) + ' ' + g.my.toFixed(1) + ') rotate(' + (g.ang + 90 - 90 * open).toFixed(1) + ')');
          g.gate.setAttribute('opacity', (1 - 0.7 * open).toFixed(2));
          g.path.setAttribute('opacity', (0.15 + 0.85 * open).toFixed(2));
          g.dots.forEach(function(d){ paint(d, open > 0.5 ? 'var(--teal)' : ''); });
          lit(g.lab, open > 0.5);
        });
      };
    } },

    /* the double-decker: two weeks, two decks on day 1 and day 6, action cycles where they help, Friday mornings open, and the party */
    decker: { still: 0.92, make: function(svg){
      view(svg);
      var Y = 268, xs = [56, 96, 136, 176, 216, 276, 316, 356, 396, 436];
      el('line', { x1: 36, y1: Y, x2: 236, y2: Y, 'stroke-width': 2, 'class': 'a-line' }, svg);
      el('line', { x1: 256, y1: Y, x2: 456, y2: Y, 'stroke-width': 2, 'class': 'a-line' }, svg);
      xs.forEach(function(x, i){ el('line', { x1: x, y1: Y - 6, x2: x, y2: Y + 6, 'class': 'a-line' }, svg); label(svg, x, Y + 24, String(i + 1)); });
      label(svg, 136, Y + 50, 'week 1'); label(svg, 356, Y + 50, 'week 2');
      var decks = [0, 5].map(function(d, k){
        var x = xs[d], g = el('g', {}, svg);
        var lo = el('rect', { x: x - 26, y: Y - 30, width: 52, height: 22, rx: 6 }, g); paint(lo, 'var(--coral)');
        var hi = el('rect', { x: x - 26, y: Y - 56, width: 52, height: 22, rx: 6 }, g); paint(hi, 'var(--gold)');
        var lab = label(g, x, Y - 66, k ? 'day 6' : 'day 1', 'middle', true);
        return { g: g, lo: lo, hi: hi };
      });
      var cyc = [136, 356].map(function(x){ var c = el('circle', { cx: x, cy: Y - 128, r: 14, fill: 'none', 'stroke-width': 2, 'stroke-dasharray': '58 30' }, svg); stroke(c, 'var(--teal)'); return { c: c, x: x }; });
      label(svg, 246, Y - 124, 'action cycles');
      var fri = [4, 9].map(function(d){ var c = el('circle', { cx: xs[d], cy: Y - 36, r: 6 }, svg); paint(c, 'var(--teal)'); return c; });
      label(svg, xs[4], Y - 50, 'Fri open');
      var marker = el('circle', { cx: xs[0], cy: Y, r: 7 }, svg); paint(marker, 'var(--ink)');
      var r = rng(11), colors = ['var(--coral)', 'var(--gold)', 'var(--teal)'];
      var bits = []; for (var i = 0; i < 26; i++){ var e = el('rect', { x: -3, y: -3, width: 6, height: 6, rx: 1 }, svg); paint(e, colors[Math.floor(r() * 3)]); bits.push({ e: e, vx: (r() - 0.5) * 150, vy: -110 - r() * 150, rot: r() * 360 }); }
      var party = label(svg, 400, Y - 168, 'the party', 'middle', true);
      return function(p){
        var fade = 1 - seg(p, 0.95, 1);
        decks.forEach(function(d, k){ var s = easeOut(seg(p, k ? 0.45 : 0.05, k ? 0.55 : 0.15)); d.g.setAttribute('opacity', (s * fade).toFixed(2)); d.g.setAttribute('transform', 'translate(0 ' + (12 * (1 - s)).toFixed(1) + ')'); });
        var m = seg(p, 0.1, 0.85), idx = m * 9, i0 = Math.min(8, Math.floor(idx)), fr = idx - i0;
        marker.setAttribute('cx', (xs[i0] + (xs[i0 + 1] - xs[i0]) * fr).toFixed(1)); marker.setAttribute('opacity', fade.toFixed(2));
        cyc.forEach(function(c, k){ var active = k ? m > 0.55 && m < 1 : m > 0 && m < 0.45; c.c.setAttribute('opacity', ((active ? 1 : 0.25) * fade).toFixed(2)); c.c.setAttribute('transform', 'rotate(' + (p * 720).toFixed(1) + ' ' + c.x + ' ' + (Y - 128) + ')'); });
        fri.forEach(function(c, k){ c.setAttribute('opacity', (((k ? m >= 1 : m >= 4 / 9) ? 1 : 0.25) * fade).toFixed(2)); });
        var q = seg(p, 0.85, 0.97);
        bits.forEach(function(b){ var t = q * 1.15; b.e.setAttribute('transform', 'translate(' + (xs[9] - 20 + b.vx * t).toFixed(1) + ' ' + (Y - 34 + b.vy * t + 240 * t * t).toFixed(1) + ') rotate(' + (b.rot + 400 * t).toFixed(0) + ')'); b.e.setAttribute('opacity', (q > 0 ? (1 - q * 0.5) * fade : 0).toFixed(2)); });
        party.setAttribute('opacity', (seg(p, 0.86, 0.9) * fade).toFixed(2));
      };
    } }
  };

  var runners = [];
  Array.prototype.forEach.call(document.querySelectorAll('svg[data-anim]'), function(svg){
    var scene = SCENES[svg.getAttribute('data-anim')];
    if (!scene) return;
    var draw = scene.make(svg);
    var run = { svg: svg, draw: draw, still: scene.still, period: Number(svg.getAttribute('data-period')) || 8, t: 0, visible: false };
    /* moving, each section builds from its start once it is on screen; still, it stands finished */
    draw(reduce || !('IntersectionObserver' in window) ? scene.still : 0);
    runners.push(run);
  });

  var lamps = document.querySelector('.lamps');
  if (!reduce && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.target === lamps){ if (e.isIntersecting) lamps.classList.add('lit'); return; }
        runners.forEach(function(r){ if (r.svg === e.target) r.visible = e.isIntersecting; });
      });
    }, { threshold: 0.2 });
    runners.forEach(function(r){ io.observe(r.svg); });
    if (lamps) io.observe(lamps);
    var last = null;
    var frame = function(now){
      var dt = last == null ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      runners.forEach(function(r){ if (!r.visible) return; r.t += dt; r.draw((r.t % r.period) / r.period); });
      window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
  }

  /* the site's bar: this page is one of the site's own, standing in no one's handle */
  if (window.siteDoors) window.siteDoors({ handle: null, here: 'ai-upgrade', site: true });
})();
