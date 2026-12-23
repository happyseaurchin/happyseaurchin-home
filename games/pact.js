/* THE PACT — a game within the game: in the middle of any game played together, players, or groups who came in together,
 * join by agreement and play as one while the pact holds, and any of them may leave and join another (spine:pacts, built
 * at David's 'GO as recommended', 23 December 2026; https://happyseaurchin.com/pacts). One shared piece for every game, as
 * games/cup.js carries cups: the asking, the agreeing, the leaving, who sees an approach, and the moment a change takes
 * effect. Each game adds a hook or two of its own, what allies may not do to each other in it and what they share (Go's,
 * games/go: a stone never takes a pact-mate's group, and a pact counts together); a pact changes who is a friend, never
 * the game's own rules.
 *
 * THE RULES (spine:pacts 1.1 and 1.11; David's words on them, said in chat, stand in pacts:weft):
 * - each person chooses one other side at a time, a tap on its colour, and may change or withdraw it; a choice of anyone
 *   in a pact is a choice of the whole pact;
 * - two join, a side into a pact or two pacts into one, when everyone in both has chosen the other (David: 'everybody
 *   chooses the same one'); where a pact's people choose different sides nothing joins and the pact stays as it is, each
 *   of them free to leave alone (STAY, 1.18);
 * - anyone may leave alone, a side of several people when all of them agree; a side the computer plays leaves its pact,
 *   and the computer asks and agrees to nothing;
 * - a change takes effect at the game's own moment (Go's: a round's close, after its stones have gone down): those leaving
 *   leave first, then those who have all chosen each other join;
 * - a choice is seen by the chooser's pact and by the pact of the side chosen (PACT, 1.118), a leave by the leaver's own
 *   pact, and a pact by everyone;
 * - a pact has no limit of size: a pact of everyone is a peace.
 *
 * A table's pacts are { p: [[k, …], …] (each pact two or more sides), ch: { person: k } (each person's one choice),
 * lv: { person: 1 } (each person leaving) }; the sides are the game's, [{ k, ids: [person, …], ai }], k its own number
 * for a side (Go's: its colour's), a person's id a string.
 *
 *   GamePact.fresh() · GamePact.choose(t, sides, person, k) · GamePact.leave(t, sides, person, on)
 *   GamePact.resolve(t, sides, name) → { words, changed }, at the game's moment · GamePact.pactOf(t, k) · GamePact.same(t)
 *   GamePact.seen(t, sides, person) → what that person may see · GamePact.strip(el, view, act), the strip to tap
 *
 * Its own note is docs/pages/games-pact-js.md, its rules checked by scripts/check-pact.mjs. weft, lane pacts.1. */
(function (root) {
  'use strict';

  var byNum = function (a, b) { return a - b; };
  function fresh() { return { p: [], ch: {}, lv: {} }; }
  function sideOf(sides, id) { id = String(id); for (var j = 0; j < sides.length; j++) if (!sides[j].ai && sides[j].ids.indexOf(id) >= 0) return sides[j]; return null; }
  function sideAt(sides, k) { for (var j = 0; j < sides.length; j++) if (sides[j].k === k) return sides[j]; return null; }
  /* the sides of k's pact, k's alone where it stands in none */
  function pactOf(t, k) { for (var j = 0; j < t.p.length; j++) if (t.p[j].indexOf(k) >= 0) return t.p[j].slice(); return [k]; }
  /* the game's hook: whether two sides stand in one pact (never a side with itself) */
  function same(t) {
    var at = {};
    t.p.forEach(function (q, j) { q.forEach(function (k) { at[k] = j + 1; }); });
    return function (a, b) { return a !== b && !!at[a] && at[a] === at[b]; };
  }

  /* a person's choice: another side, neither of their own pact nor the computer's; -1 withdraws it, and a side they may not
     choose changes nothing. Returns the choice standing, the side or -1 */
  function choose(t, sides, id, k) {
    id = String(id); k = +k;
    var s = sideOf(sides, id);
    if (!s) return -1;
    if (k === -1) delete t.ch[id];
    else { var to = sideAt(sides, k); if (to && !to.ai && pactOf(t, s.k).indexOf(k) < 0) t.ch[id] = k; }
    return t.ch[id] != null ? t.ch[id] : -1;
  }
  /* a person leaving their pact (on), or staying after all; nothing for a side alone. Returns whether they are leaving */
  function leave(t, sides, id, on) {
    id = String(id);
    var s = sideOf(sides, id);
    if (s && on && pactOf(t, s.k).length > 1) t.lv[id] = 1; else delete t.lv[id];
    return !!t.lv[id];
  }

  function list(ks, name) { var n = ks.map(name); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
  /* THE GAME'S MOMENT: those leaving first, a side every one of whose people is leaving, or that the computer plays now;
     then those who have all chosen each other join: each pact, a side alone counting as a pact of one, whose every person
     chooses into one other joins it where everyone there chooses back, so each joins one other at most and nothing hangs
     on the order things are read in. A choice fulfilled and a leave done are cleared, every other stands; a person no
     longer seated is forgotten. name(k) names a side for the words. Returns the words of what changed */
  function resolve(t, sides, name) {
    name = name || String;
    var by = {}, seat = {}, words = [];
    sides.forEach(function (s) { by[s.k] = s; if (!s.ai) s.ids.forEach(function (id) { seat[id] = s.k; }); });
    Object.keys(t.ch).forEach(function (id) { var c = by[t.ch[id]]; if (seat[id] == null || !c || c.ai) delete t.ch[id]; });
    Object.keys(t.lv).forEach(function (id) { if (seat[id] == null) delete t.lv[id]; });
    var forget = function (k) { by[k].ids.forEach(function (id) { delete t.lv[id]; }); };
    var kept = [];
    t.p.forEach(function (q) {
      q = q.filter(function (k) { return by[k]; });
      var gone = q.filter(function (k) { var s = by[k]; return s.ai || !s.ids.length || s.ids.every(function (id) { return t.lv[id]; }); });
      var stay = q.filter(function (k) { return gone.indexOf(k) < 0; });
      gone.forEach(forget);
      if (gone.length) words.push(list(gone, name) + (gone.length > 1 ? ' leave' : ' leaves') + (stay.length ? ' the pact with ' + list(stay, name) : ' their pact'));
      if (stay.length > 1) kept.push(stay); else stay.forEach(forget);
    });
    var units = kept.slice(), inP = {}, unitOf = {};
    kept.forEach(function (q) { q.forEach(function (k) { inP[k] = 1; }); });
    sides.forEach(function (s) { if (!inP[s.k]) units.push([s.k]); });
    units.forEach(function (u, j) { u.forEach(function (k) { unitOf[k] = j; }); });
    var aim = units.map(function (u, j) {
      var to = -1, people = 0;
      for (var a = 0; a < u.length; a++) {
        var s = by[u[a]];
        if (s.ai) return -1;
        for (var b = 0; b < s.ids.length; b++) {
          var c = t.ch[s.ids[b]], v = c == null ? null : unitOf[c];
          if (v == null || v === j) return -1;
          if (to < 0) to = v; else if (to !== v) return -1;
          people++;
        }
      }
      return people ? to : -1;
    });
    var out = [], done = {};
    units.forEach(function (u, j) {
      if (done[j]) return;
      var o = aim[j];
      if (o >= 0 && aim[o] === j) {
        done[j] = done[o] = 1;
        var v = units[o], all = u.concat(v).sort(byNum);
        out.push(all);
        words.push((u.length === 1 && v.length === 1 ? list(all, name) + ' make a pact' : u.length === 1 ? name(u[0]) + ' joins ' + list(v, name) : v.length === 1 ? name(v[0]) + ' joins ' + list(u, name) : list(all, name) + ' make one pact') + (all.length === sides.length ? ': a peace' : ''));
        all.forEach(function (k) { by[k].ids.forEach(function (id) { if (all.indexOf(t.ch[id]) >= 0) delete t.ch[id]; }); });
      } else if (u.length > 1) out.push(u.slice().sort(byNum));
    });
    out.sort(function (a, b) { return a[0] - b[0]; });
    var changed = JSON.stringify(out) !== JSON.stringify(t.p);
    t.p = out;
    return { words: words, changed: changed };
  }

  /* what one person may see of the choosing (PACT, 1.118): every choice from their own pact or into it, as [from, to, how
     many of the from side's people, of how many], the leaves of their own pact as [side, how many, of how many], and their
     own choice and leave, me: [k or -1, 1 or 0]. Someone watching sees none of it */
  function seen(t, sides, id) {
    id = String(id);
    var s = sideOf(sides, id), out = { ch: [], lv: [], me: [-1, 0] };
    if (!s) return out;
    var mine = pactOf(t, s.k), ch = {}, lv = {};
    out.me = [t.ch[id] != null ? t.ch[id] : -1, t.lv[id] ? 1 : 0];
    sides.forEach(function (f) {
      if (f.ai) return;
      f.ids.forEach(function (pid) {
        var to = t.ch[pid], key = f.k + '>' + to;
        if (to != null && (mine.indexOf(f.k) >= 0 || mine.indexOf(to) >= 0)) (ch[key] = ch[key] || [f.k, to, 0, f.ids.length])[2]++;
        if (t.lv[pid] && mine.indexOf(f.k) >= 0) (lv[f.k] = lv[f.k] || [f.k, 0, f.ids.length])[1]++;
      });
    });
    out.ch = Object.keys(ch).map(function (x) { return ch[x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    out.lv = Object.keys(lv).map(function (x) { return lv[x]; }).sort(function (a, b) { return a[0] - b[0]; });
    return out;
  }

  /* THE STRIP, drawn into an element the game gives (its row of colours): each side a button to tap, a pact's sides side
     by side on a band of its hue, the choices this phone sees as lines from the chooser to the chosen (dashed while only
     some of a side's people have chosen), this phone's own choice ringed in its colour, a side leaving outlined, and on
     its own pact's band Leave pact, lit while it is leaving. The game says what a tap does; the strip draws and hands it on.
       view: { sides: [{ k, html, color, ai, me }], p: pacts, seen: seen(…), can: whether this phone may choose, hues }
       act:  { choose(k), leave(on) }
     Returns whether it drew afresh (the same view again draws nothing) */
  var HUES = ['#5ce1e6', '#c39bff', '#a6e35c', '#ff8fc8'];
  var CSS = '.gp-strip{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:4px 5px;padding:1px 0 10px;pointer-events:auto}' +
    '.gp-side{font:inherit;color:inherit;background:none;border:0;border-radius:999px;min-height:32px;padding:0 8px;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.gp-side:disabled{cursor:default;opacity:1}.gp-side>*{pointer-events:none}' +
    '.gp-side[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--gp-c,#e9b44c)}' +
    '.gp-side.gp-going{outline:1.5px dashed #ff7a5c;outline-offset:-3px}' +
    '.gp-band{display:inline-flex;flex-wrap:wrap;align-items:center;gap:0 1px;border-radius:999px;padding:0 2px}' +
    '.gp-leave{font:inherit;font-size:12px;font-weight:650;color:inherit;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.25);border-radius:999px;min-height:28px;padding:0 10px;margin:2px 3px;cursor:pointer}' +
    '.gp-leave[aria-pressed=true]{border-color:#ff7a5c;color:#ff7a5c}' +
    '.gp-lines{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}';
  function rgba(hex, a) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); return m ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')' : hex; }
  function attr(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var drawn = [];
  function strip(el, view, act) {
    if (!el || typeof document === 'undefined') return;
    if (!document.getElementById('gp-style')) { var st = document.createElement('style'); st.id = 'gp-style'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); }
    /* drawn afresh when its shape changes (the sides, the pacts, the choices seen); a side's own words alone (a tick, a
       count) change in place, so a tap under way is never lost to someone else's move */
    var key = JSON.stringify([view.sides.map(function (s) { return [s.k, s.color, !!s.ai, !!s.me]; }), view.p, view.seen, !!view.can]), words = JSON.stringify(view.sides.map(function (s) { return s.html; }));
    var had = el.__gp, root = el.querySelector('.gp-strip');
    if (had && root && had.key === key) {
      had.act = act; had.view = view;
      if (had.words === words) return false;
      had.words = words;
      view.sides.forEach(function (s) { var b = root.querySelector('.gp-side[data-k="' + s.k + '"]'); if (b && b.__h !== s.html) { b.innerHTML = s.html; b.__h = s.html; } });
      lines(el);
      return true;
    }
    var first = !el.__gpOn;
    el.__gpOn = 1; el.__gp = { key: key, words: words, act: act, view: view };
    var sides = view.sides, hues = view.hues || HUES, seen = view.seen || { ch: [], lv: [], me: [-1, 0] }, me = null, colour = {}, going = {};
    sides.forEach(function (s) { colour[s.k] = s.color; if (s.me) me = s; });
    seen.lv.forEach(function (l) { going[l[0]] = l; });
    var mine = me ? pactOf({ p: view.p || [] }, me.k) : [];
    var units = (view.p || []).map(function (q) { return q.slice(); }), inP = {};
    units.forEach(function (q) { q.forEach(function (k) { inP[k] = 1; }); });
    sides.forEach(function (s) { if (!inP[s.k]) units.push([s.k]); });
    var order = {}; sides.forEach(function (s, j) { order[s.k] = j; });
    units.forEach(function (u) { u.sort(function (a, b) { return order[a] - order[b]; }); });
    units.sort(function (a, b) { return order[a[0]] - order[b[0]]; });
    var chip = function (k) {
      var s = sideAt(sides, k), l = going[k], own = mine.indexOf(k) >= 0, off = !view.can || s.ai || own;
      return '<button type="button" class="gp-side' + (s.me ? ' on' : '') + (l ? ' gp-going' : '') + '" data-k="' + k + '" aria-pressed="' + (seen.me[0] === k) + '"' +
        (me ? ' style="--gp-c:' + attr(me.color) + '"' : '') + (off ? ' disabled' : '') + (l ? ' title="leaving ' + l[1] + '/' + l[2] + '"' : '') + '>' + s.html + '</button>';
    };
    var html = '', hueAt = {};
    (view.p || []).forEach(function (q, j) { q.forEach(function (k) { hueAt[k] = j; }); });   /* a pact's hue by its place among the pacts, as the game rings its stones */
    units.forEach(function (u) {
      if (u.length < 2) { html += chip(u[0]); return; }
      var h = hues[(hueAt[u[0]] || 0) % hues.length], ours = me && u.indexOf(me.k) >= 0;
      html += '<span class="gp-band" data-pact="' + attr(u.join(' ')) + '" style="background:' + rgba(h, 0.17) + ';box-shadow:inset 0 0 0 1.5px ' + attr(h) + '">' + u.map(chip).join('') +
        (ours && view.can ? '<button type="button" class="gp-leave" aria-pressed="' + (seen.me[1] === 1) + '">' + (seen.me[1] === 1 ? 'Leaving' : 'Leave pact') + '</button>' : '') + '</span>';
    });
    el.innerHTML = '<div class="gp-strip" role="group" aria-label="The colours: tap one to choose it for a pact">' + html + '<svg class="gp-lines" aria-hidden="true"></svg></div>';
    sides.forEach(function (s) { var b = el.querySelector('.gp-side[data-k="' + s.k + '"]'); if (b) b.__h = s.html; });
    lines(el);
    if (first) {
      el.addEventListener('click', function (e) {
        var g = el.__gp, b = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!g || !b || b.disabled || !el.contains(b)) return;
        if (b.classList.contains('gp-leave')) { if (g.act && g.act.leave) g.act.leave(b.getAttribute('aria-pressed') !== 'true'); }
        else if (b.classList.contains('gp-side')) { if (g.act && g.act.choose) g.act.choose(+b.getAttribute('data-k')); }
      });
      drawn.push(el);
    }
    return true;
  }
  /* the lines of approach, drawn once the strip stands, and again when the screen changes size */
  function lines(el) {
    var g = el.__gp, svg = el.querySelector('.gp-lines'), box = svg && svg.parentNode.getBoundingClientRect();
    if (!g || !svg || !box) return;
    var colour = {}; g.view.sides.forEach(function (s) { colour[s.k] = s.color; });
    var out = '';
    ((g.view.seen && g.view.seen.ch) || []).forEach(function (c) {
      var a = el.querySelector('.gp-side[data-k="' + c[0] + '"]'), b = el.querySelector('.gp-side[data-k="' + c[1] + '"]');
      if (!a || !b) return;
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var x1 = ra.left + ra.width / 2 - box.left, y1 = ra.bottom - box.top - 3, x2 = rb.left + rb.width / 2 - box.left, y2 = rb.bottom - box.top - 3;
      var mx = (x1 + x2) / 2, my = Math.max(y1, y2) + Math.min(10, 4 + Math.abs(x2 - x1) * 0.05), dx = x2 - mx, dy = y2 - my, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d, w = 4.5;
      var col = attr(colour[c[0]] || '#e9b44c'), part = c[2] < c[3];
      out += '<path class="gp-line" data-from="' + c[0] + '" data-to="' + c[1] + '" data-n="' + c[2] + '/' + c[3] + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"' + (part ? ' stroke-dasharray="4 3"' : '') + '/>' +
        '<path d="M' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'L' + (x2 - ux * 2 * w - uy * w).toFixed(1) + ' ' + (y2 - uy * 2 * w + ux * w).toFixed(1) + 'L' + (x2 - ux * 2 * w + uy * w).toFixed(1) + ' ' + (y2 - uy * 2 * w - ux * w).toFixed(1) + 'Z" fill="' + col + '"/>';
    });
    svg.innerHTML = out;
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', function () { drawn.forEach(function (el) { if (el.isConnected) lines(el); }); });

  var API = { fresh: fresh, choose: choose, leave: leave, resolve: resolve, pactOf: pactOf, same: same, seen: seen, strip: strip, sideOf: sideOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.GamePact = API;
})(typeof window !== 'undefined' ? window : this);
