/* games/crossing.js — THE CROSSING: one map of patches for a game, a body handed from patch to patch at the edge
 * (23 Dec 2026, lane delve-patches.1, at David's 'Doors at the edges'; the plan at pool:across-patches 15, the shape his
 * GO named at spine:across-patches 1.118: 'a stair's plain hand at the edge for Delve until the links are built'). A plain
 * script with no page of its own, defining window.Crossing; a hosted game loads it from inside its sandbox as
 * /games/crossing.js, beside /games/lobby.js and /games/patchwork.js. Delve's level 1 is its first user.
 *
 * THE CORE, the same for every game; each game sets beneath it what a patch is, where its edges are, what a body
 * carries and its number (Delve: keel's keep at every place, a door in each outer wall, a character as it stands, twelve).
 *   PLACES: a patch is a place on an endless grid, { x, y }, y growing southward; its word, 'x3y-2', is also its room's
 *     code, so the patch at a place is played in pool:<game>:<word>. step(place, dir) is the place beyond an edge, dir one
 *     of 'n' 'e' 's' 'w'; opp(dir) the edge a body comes in by; named(place) the place in words ('3 east, 2 north').
 *     A LEVEL ABOVE OR BELOW (24 Dec 2026, lane delve-levels.1, at David's 'the level above … or level 2'): a place may
 *     stand on a named level, { x, y, on: 'moor' }, its word then 'moor-x3y-2', so each level is an endless grid of its
 *     own, its patches on the one register, and the same x and y on another level is what a stair leads to: floor(place, on).
 *   THE REGISTER: patchwork:<game>, an open block (its law at the underscore, left open as a room's liquid is, so any
 *     patch's host writes it with no key), one line a played patch, kept by its host at once and every fifteen seconds:
 *     its words at the underscore, 1 its room, 2 its place's word, 3 when by the beach's clock, 4 how many phones are in
 *     it, 5 their names (a few), 7 what the game says of it now. A line not written for 45 seconds is a patch nobody plays;
 *     a blank line ('' at the underscore) a patch its last host left. Whose line is whose: A LINE KEPT, below.
 *   THE WAY IN: nearest(lines, need, max, on) is the place nearest the middle of a level with room for need more, ring by ring outward, so
 *     the middle fills first and players meet.
 *   A FULL PATCH: a line's count says so; the game closes its edge by its own world (Delve: a door barred from the far
 *     side), never by a notice saying full.
 *   THE HAND: hand(lobby, word) takes this phone out of its patch's room and into the next by the lobby's own
 *     online(word), the lobby kept hidden, as Peloton moves a group between rooms; the body it carries is the game's to
 *     send there, and the next room's host seats it at the matching edge, or, nobody there, this phone starts the patch.
 *   A PATCH LEFT: its last host writes the patch's state to patch:<game>:<word> (slot 1: in words what it is, then 1 the
 *     place, 3 when, 7 the state, packed), and whoever comes next loads it (David at spine:across-patches 1.118: nobody
 *     left, its state waits on the beach), for an hour; after that the patch begins again.
 * NEXT, NOT BUILT: rooms that travel with their bodies (spine:across-patches 1.117), linked host to host where they meet,
 * so a crossing costs no reconnect and two groups meeting in one patch become one room.
 *
 *   Crossing.word(p) · place(word) · step(p, dir) · floor(p, on) · opp(dir) · ring(r) · nearest(lines, need, max, on) · named(p)
 *   Crossing.register(game) → { read() → Promise<[line]>, lines(), keep(word, info) → Promise, leave() → Promise }
 *     line: { word, x, y, on, room, players, names, state, words, age, slot }   info: { room, players, names, state, words, now }
 *   Crossing.store(game) → { load(word) → Promise<state|null>, save(word, state) → Promise<bool> }
 *   Crossing.hand(lobby, word) → Promise<bool>
 *
 * Its own note is docs/pages/games-crossing-js.md. */
(function (root) {
  'use strict';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var FRESH = 45000, EVERY = 15000, SOON = 3000;
  var WAITS = 3600000;   // how long a patch nobody is in waits as it was left: an hour, then it begins again, so that no place is played out for good
  var DIRS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, OPP = { n: 's', e: 'w', s: 'n', w: 'e' };

  /* ---------- places: an endless grid, a word a place ---------- */
  function floor(p, on) { var q = { x: p.x | 0, y: p.y | 0 }; if (on) q.on = String(on); return q; }   // the same place on another level ('' the game's own first)
  function word(p) { return (p.on ? p.on + '-' : '') + 'x' + (p.x | 0) + 'y' + (p.y | 0); }
  function place(w) { var m = /^(?:([a-z][a-z0-9]*(?:-[a-z0-9]+)*)-)?x(-?\d{1,6})y(-?\d{1,6})$/.exec(String(w == null ? '' : w).trim().toLowerCase()); return m ? floor({ x: +m[2], y: +m[3] }, m[1]) : null; }
  function step(p, d) { var v = DIRS[d]; return p && v ? floor({ x: p.x + v[0], y: p.y + v[1] }, p.on) : null; }
  function opp(d) { return OPP[d] || ''; }
  function ring(r) {   // the places r steps out from the middle, nearest first, then north before south, west before east
    r = Math.max(0, r | 0);
    if (!r) return [{ x: 0, y: 0 }];
    var out = [], x, y;
    for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) if (Math.max(Math.abs(x), Math.abs(y)) === r) out.push({ x: x, y: y });
    out.sort(function (a, b) { return (Math.abs(a.x) + Math.abs(a.y)) - (Math.abs(b.x) + Math.abs(b.y)) || a.y - b.y || a.x - b.x; });
    return out;
  }
  function nearest(lines, need, max, on) {
    need = Math.max(1, need | 0); max = max > 0 ? max : 12;
    var by = {};
    (lines || []).forEach(function (l) { if (!by[l.word] || by[l.word].age > l.age) by[l.word] = l; });
    for (var r = 0; r < 1000; r++) {
      var rs = ring(r);
      for (var i = 0; i < rs.length; i++) { var at = floor(rs[i], on), l = by[word(at)]; if (!l || l.players + need <= max) return at; }
    }
    return floor({ x: 0, y: 0 }, on);
  }
  function named(p) {
    if (!p) return '';
    if (!p.x && !p.y) return 'the middle';
    var parts = [];
    if (p.x) parts.push(Math.abs(p.x) + (p.x > 0 ? ' east' : ' west'));
    if (p.y) parts.push(Math.abs(p.y) + (p.y > 0 ? ' south' : ' north'));
    return parts.join(', ');
  }

  /* ---------- the beach, and its clock ---------- */
  var clock = null;
  function stamp(r) {
    var h = r && r.headers && r.headers.get('X-Pscale-Now'), p = (h || '').split('|').map(function (x) { return x.trim(); });
    if (p.length === 3 && !isNaN(Date.parse(p[0]))) clock = { at: Date.parse(p[0]), here: Date.now() };
  }
  function now() { return clock ? clock.at + (Date.now() - clock.here) : Date.now(); }
  function iso() { return new Date(now()).toISOString(); }
  function clean(g) { return String(g || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); }
  function get(name) {
    return fetch(BEACH + '?block=' + encodeURIComponent(name), { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { stamp(r); if (r.status === 404) return null; if (!r.ok) throw new Error('the beach answered ' + r.status); return r.json(); });
  }
  function post(body) {
    return fetch(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { stamp(r); return r.json().catch(function () { return null; }).then(function (d) { return { ok: r.ok && !(d && d.error), slot: d && d.slot, status: r.status }; }); });
  }
  /* every line of the list, however deep the beach has nested it, each at the address the beach reads it by. When its nine
   * places are full the beach moves the whole list one level down, beneath the underscore, and the tenth line is 11; so the
   * walk steps into the underscore as a 0, and the first nine are 01 to 09. An address is written as the beach writes it: as
   * long as the list is deep, zeros filling its right, and none at its left, which the beach puts back for itself, so a line
   * keeps its number however often the list is nested again. A line has a time at its 3; a law, at the underscore, has none,
   * and is never taken for one (27 Dec 2026, lane group-lists.1; keel at pool:weft 1352). */
  function slots(b) {
    var out = [], floor = 1;
    for (var n = b; n && typeof n === 'object' && n._ && typeof n._ === 'object'; n = n._) floor++;
    (function walk(node, path) {
      '_123456789'.split('').forEach(function (k, d) {
        var s = node[k], at = path + d;
        if (!s || typeof s !== 'object') return;
        if (/^\d{4}-\d\d-\d\dT/.test(s['3']) && (typeof s['1'] === 'string' || s._ === '')) {
          while (at.length < floor) at += '0';
          out.push({ slot: at.replace(/^0+/, ''), e: s });
        } else walk(s, at);
      });
    })(b || {}, '');
    return out;
  }
  function fresh(e, t) { var age = t - Date.parse(e['3']); return typeof e._ === 'string' && e._ !== '' && age < FRESH && age > -FRESH; }

  /* ---------- the register: a line a played patch, kept by its host ---------- */
  /* A LINE KEPT, one text in every script that keeps one (27 Dec 2026, lane group-lists.1). The list says whose a line is,
   * never a phone's memory of where it wrote last, so the list is read before every write. A line gone silent is anybody's
   * to take, so a phone that slept may wake to another group on the line it held; and two groups who come in one moment may
   * both take the same free line. A group writes on its own line, its newest; where it had one and the list has none of its
   * own now, on a new one at the end, which the beach gives to nobody else; newly come, on the line free the longest, else
   * on a new one. So two groups are on one line only until the next look, which comes three seconds after a line is taken
   * and before every write from then on. Leaving blanks the line only as this phone last wrote it: one written since is
   * somebody else's. The room plug keeps a player's line the same way (button/room.js, at the beach). */
  function kept(name, own) {
    var slot = '', wrote = '', next = 0, writing = null, chain = Promise.resolve(), gone = false;
    function when(x) { return Date.parse(x.e['3']) || 0; }
    function turn(job) { return chain = chain.then(job).catch(function () { return null; }); }   // one thing at a time, in the order asked
    function write(say) {   // say(b): the line to write, asked for once the list, b, has been read
      if (writing) return writing;
      gone = false;
      return writing = turn(function () {
        return get(name).then(function (b) {
          if (gone) return null;   // left while it looked
          var e = say(b), t = now(), all = slots(b || {});
          var at = all.filter(function (x) { return own(x.e); }).sort(function (a, c) { return when(c) - when(a); })[0];
          if (!at && !wrote) at = all.filter(function (x) { return !fresh(x.e, t); }).sort(function (a, c) { return when(a) - when(c); })[0];
          return post(at ? { block: name, spindle: at.slot, content: e } : { block: name, append: true, content: e }).then(function (r) {
            if (r.ok) { slot = at ? at.slot : String(r.slot); wrote = JSON.stringify(e); }
            return r.ok && !!at && fresh(at.e, now());   // its own line, and never silent since it wrote it: nobody else can have taken it
          });
        });
      }).then(function (sure) { writing = null; next = Date.now() + (sure ? EVERY : SOON); return sure; });
    }
    function leave(say) {   // say(): the blank to leave there
      gone = true; next = 0;
      return turn(function () {
        if (!wrote) return null;
        return get(name).then(function (b) {
          var at = slots(b || {}).filter(function (x) { return JSON.stringify(x.e) === wrote; })[0];
          slot = wrote = '';
          return at ? post({ block: name, spindle: at.slot, content: say() }) : null;
        });
      });
    }
    return { write: write, leave: leave, due: function () { return !writing && Date.now() >= next; }, slot: function () { return slot; } };
  }
  function register(game) {
    var name = 'patchwork:' + clean(game), mine = null, cache = [];
    function linesOf(b) {
      var t = now(), seen = {};
      slots(b || {}).forEach(function (x) {
        var e = x.e; if (!fresh(e, t)) return;
        var p = place(e['2']); if (!p) return;
        var l = { word: word(p), x: p.x, y: p.y, on: p.on || '', room: String(e['1'] || ''), players: Math.max(0, Math.floor(+e['4'] || 0)), names: String(e['5'] || ''), state: String(e['7'] || ''), words: String(e._ || ''), age: t - Date.parse(e['3']), slot: x.slot };
        if (!seen[l.word] || seen[l.word].age > l.age) seen[l.word] = l;   // a place's newest line speaks for it
      });
      return Object.keys(seen).map(function (k) { return seen[k]; });
    }
    function read() { return get(name).then(function (b) { cache = linesOf(b); return cache; }, function () { return cache; }); }
    function line(w, o) {
      return { _: String(o.words || ('The keep at ' + named(place(w)) + (o.names ? ' · ' + o.names : ''))).slice(0, 200), 1: String(o.room || ''), 2: w, 3: iso(),
        4: String(Math.max(0, Math.floor(+o.players || 0))), 5: String(o.names || '').slice(0, 120), 7: String(o.state || '').slice(0, 80) };
    }
    function keep(w, o) {   // the host's line for its patch: at once when asked (o.now), else every fifteen seconds
      o = o || {};
      if (!mine || mine.word !== w) mine = Object.assign(kept(name, function (e) { return e['2'] === w; }), { word: w });
      if (!o.now && !mine.due()) return Promise.resolve(null);
      return mine.write(function (b) { cache = linesOf(b); return line(w, o); });
    }
    function leave() {   // this host's patch left: its line blanked
      var m = mine; mine = null;
      return m ? m.leave(function () { return { _: '', 1: '', 2: m.word, 3: iso() }; }) : Promise.resolve();
    }
    return { read: read, lines: function () { return cache; }, keep: keep, leave: leave, block: name };
  }

  /* ---------- a patch left: its state waits on the beach, for an hour ---------- */
  /* The beach keeps words, and refuses a structure sent as a string of JSON: so the line says in words what it is, and the
   * state rides at its 7 as the room plug's messages do, its JSON in base64. Until 27 December 2026 the JSON was sent bare,
   * every save was refused, and no place anybody left was ever found again */
  function pack(st) { return btoa(unescape(encodeURIComponent(JSON.stringify(st)))); }
  function unpack(s) { try { var st = JSON.parse(decodeURIComponent(escape(atob(s)))); return st && typeof st === 'object' ? st : null; } catch (e) { return null; } }
  function store(game) {
    var base = 'patch:' + clean(game) + ':';
    function load(w) {
      if (!place(w)) return Promise.resolve(null);
      return get(base + w).then(function (b) {
        var t = now(), left = slots(b || {}).filter(function (x) { return t - Date.parse(x.e['3']) < WAITS; }).sort(function (a, c) { return Date.parse(c.e['3']) - Date.parse(a.e['3']); })[0];
        return left ? unpack(left.e['7']) : null;
      }).catch(function () { return null; });
    }
    function save(w, st) {   // always the one line, 1; the beach makes the block the first time
      var p = place(w); if (!p || !st) return Promise.resolve(false);
      return post({ block: base + w, spindle: '1', content: { _: (p.on ? p.on + ', ' : '') + named(p) + ': as it stood when it was last played', 1: w, 3: iso(), 7: pack(st) } })
        .then(function (r) { return r.ok; }, function () { return false; });
    }
    return { load: load, save: save, block: function (w) { return base + w; } };
  }

  /* ---------- the hand: out of one patch's room, into the next ---------- */
  function hand(lobby, w) {
    if (!lobby || !place(w)) return Promise.resolve(false);
    try { lobby.hide(); } catch (e) { /* hidden already */ }
    return Promise.resolve(lobby.online(w)).then(function (ok) { try { lobby.hide(); } catch (e) { /* hidden already */ } return !!ok; }, function () { return false; });
  }

  var API = { word: word, place: place, step: step, floor: floor, opp: opp, ring: ring, nearest: nearest, named: named, register: register, store: store, hand: hand, now: now, FRESH: FRESH, EVERY: EVERY };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.Crossing = API;
})(typeof window !== 'undefined' ? window : this);
