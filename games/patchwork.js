/* games/patchwork.js — THE PATCHWORK WORLD: one world for a game, a tile for each group in it (7 Dec 2026, lane
 * multiplayer-flow.1, at David's word: 'Another option is to play in a shared world … the world expands/tiles according
 * to torus surface … 1*1, 1*2, 2*2, 2*3, 3*3, 3*4, 4*4 etc … If there are no worlds, then JOIN is replaced with Create.
 * Once world is created, there is only one that accumulates', then 'Forage will scale in this patchwork way, I think. And
 * coil. Not the others. Go ahead and implement'). A plain script with no page of its own, defining window.Patchwork; a
 * hosted game loads it from inside its sandbox as /games/patchwork.js, as it loads /games/world.js and /games/lobby.js.
 *
 * ONE WORLD A GAME, NEVER SEVERAL: it stands while any group is in it, so 'Create' is only the first group's arriving,
 * and nothing is made on the beach but that group's line. Each group keeps its own game for live play (small and quick,
 * the room plug's own room); in the world it holds ONE TILE, and every group sees the others on the world's map.
 *
 * THE TILES never move: the world is the smallest of 1×1, 2×1, 2×2, 3×2, 3×3, 4×3, 4×4 … (columns × rows) that holds the
 * highest tile held, growing by a column, then a row, so a tile keeps its place as the world grows round it; its edges
 * wrap, east into west and north into south, so every tile has eight neighbours. at(i) is a tile's column and row,
 * dims(n) the world that holds n tiles, near(i, n) a tile's neighbours.
 *
 * THE REGISTER, on the beach: patchwork:<game>, an open block (founded by weft with this law at its underscore, left open
 * as a room's liquid is, so any group's host writes it with no key), one slot a group, in the room plug's slot shape:
 * its words at the underscore ('Ann, Bob · tile 3 · flying 2.4 km'), 1 the group's room (pool:forage:calm-wren-12),
 * 2 its tile, 3 when, by the beach's clock, 4 how many play, 5 their names (five at most), 6 when the tile was first
 * claimed, 7 what the game says of it now (a short line, the echo the map draws). A slot not written for 45 seconds is a
 * group gone; a blank slot ('' at the underscore) a group that left.
 *
 * THE KEEPER, one a group, kept by its host (the room's lowest id): claim() reads the list and writes the group's line at
 * once, on its own tile, else the lowest no fresh line holds; put() does so again every fifteen seconds, and three seconds
 * after a line is taken (whose line is whose: A LINE KEPT, below); where two groups claimed one tile in the same moments,
 * the earlier claim keeps it and the later moves to the next free tile, and a group gone silent has no claim on a tile
 * another has taken since; leave() blanks the line.
 *
 *   Patchwork.dims(n) → { w, h }        Patchwork.at(i) → { col, row }        Patchwork.near(i, n) → [tile …]
 *   Patchwork.read(game) → Promise<{ groups: [{ room, tile, col, row, players, names, state, words, age, slot }], n, w, h }>
 *   Patchwork.keeper(game) → { claim(info) → Promise<tile>, put(info), leave(), tile() }   info: { room, players, names, state, words }
 *   Patchwork.drawMap(el, world, mine)  the world's map, a cell a tile, each group's names and echo, yours lit
 *
 * Its own note is docs/pages/games-patchwork-js.md. */
(function (root) {
  'use strict';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var FRESH = 45000, EVERY = 15000, SOON = 3000;

  /* ---------- the tiles: fixed places in a world that grows by a column, then a row ---------- */
  var placed = [{ col: 0, row: 0 }], stages = [{ w: 1, h: 1, cap: 1 }];
  function grow() {
    var s = stages[stages.length - 1], w = s.w, h = s.h, r, c;
    if (w === h) { for (r = 0; r < h; r++) placed.push({ col: w, row: r }); w++; }
    else { for (c = 0; c < w; c++) placed.push({ col: c, row: h }); h++; }
    stages.push({ w: w, h: h, cap: w * h });
  }
  function at(i) { i = Math.max(0, Math.floor(+i || 0)); while (placed.length <= i) grow(); return { col: placed[i].col, row: placed[i].row }; }
  function dims(n) {
    n = Math.max(1, Math.floor(+n || 1));
    while (stages[stages.length - 1].cap < n) grow();
    for (var k = 0; k < stages.length; k++) if (stages[k].cap >= n) return { w: stages[k].w, h: stages[k].h };
    return { w: 1, h: 1 };
  }
  function indexAt(col, row, n) {   // the tile at a column and row of the world that holds n tiles, or -1 where none is placed yet
    var d = dims(n); col = ((col % d.w) + d.w) % d.w; row = ((row % d.h) + d.h) % d.h;
    for (var i = 0; i < d.w * d.h; i++) { var p = at(i); if (p.col === col && p.row === row) return i; }
    return -1;
  }
  function near(i, n) {
    var p = at(i), d = dims(Math.max(n, i + 1)), out = [];
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      var j = indexAt(p.col + dx, p.row + dy, d.w * d.h);
      if (j >= 0 && j !== i && out.indexOf(j) < 0) out.push(j);
    }
    return out;
  }

  /* ---------- the beach, and its clock ---------- */
  var clock = null;
  function stamp(r) {
    var h = r && r.headers && r.headers.get('X-Pscale-Now'), p = (h || '').split('|').map(function (x) { return x.trim(); });
    if (p.length === 3 && !isNaN(Date.parse(p[0]))) clock = { at: Date.parse(p[0]), here: Date.now() };
  }
  function now() { return clock ? clock.at + (Date.now() - clock.here) : Date.now(); }
  function block(game) { return 'patchwork:' + String(game || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); }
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
  function fresh(e, t) { var age = t - Date.parse(e['3']); return typeof e._ === 'string' && e._ !== '' && typeof e['1'] === 'string' && age < FRESH && age > -FRESH; }
  function groupsOf(b) {
    var t = now(), seen = {}, out = [];
    slots(b || {}).forEach(function (x) {
      var e = x.e; if (!fresh(e, t)) return;
      var tile = Math.floor(+e['2']); if (!(tile >= 0 && tile < 400)) return;
      var g = { room: e['1'], tile: tile, players: Math.max(0, +e['4'] || 0), names: String(e['5'] || ''), state: String(e['7'] || ''), words: String(e._ || ''), claimed: Date.parse(e['6']) || Date.parse(e['3']), age: t - Date.parse(e['3']), slot: x.slot };
      if (seen[g.room] && seen[g.room].age <= g.age) return;   // a room's newest slot speaks for it
      seen[g.room] = g;
    });
    Object.keys(seen).forEach(function (k) { out.push(seen[k]); });
    out.sort(function (a, b) { return a.tile - b.tile || a.claimed - b.claimed; });
    return out;
  }
  /* who holds a tile: the earlier claim, then the room's name, so every page settles alike */
  function first(g, o) { return !o || (g !== o && (g.claimed - o.claimed || (g.room < o.room ? -1 : 1)) < 0); }   // g's claim before o's; o not on the list comes after all who are
  function holderOf(gs, tile) { return gs.filter(function (g) { return g.tile === tile; }).reduce(function (a, g) { return !a || first(g, a) ? g : a; }, null); }
  function worldOf(gs) {
    var top = -1; gs.forEach(function (g) { if (g.tile > top) top = g.tile; });
    var n = top + 1, d = dims(Math.max(1, n));
    gs.forEach(function (g) { var p = at(g.tile); g.col = p.col; g.row = p.row; });
    return { groups: gs, n: n, w: d.w, h: d.h, at: now() };
  }
  function read(game) {
    return get(block(game)).then(function (b) { return worldOf(groupsOf(b)); }, function () { return { groups: [], n: 0, w: 1, h: 1, at: now(), failed: true }; });
  }

  /* ---------- the keeper: a group's line, kept by its host ---------- */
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
  function keeper(game) {
    var mine = { tile: -1, claimed: '' }, info = null, line = kept(block(game), function (e) { return e['1'] === String(info.room || ''); });
    function words(o, tile) {
      return { _: String(o.words || ((o.names || 'A group') + ' · tile ' + (tile + 1))).slice(0, 200), 1: String(o.room || ''), 2: String(tile), 3: new Date(now()).toISOString(), 4: String(o.players || 1), 5: String(o.names || '').slice(0, 120), 6: mine.claimed || new Date(now()).toISOString(), 7: String(o.state || '').slice(0, 200) };
    }
    function settle(b) {   // the tile to hold: one's own, unless somebody else's claim on it stands first; else a free one
      var gs = groupsOf(b), own = gs.filter(function (g) { return g.room === info.room; })[0];
      var tile = own ? own.tile : mine.tile, h = tile >= 0 && holderOf(gs, tile);
      if (h && h.room !== info.room) tile = -1;   // not on the list, a group has no claim on a tile another is seen to hold: whoever took a sleeper's keeps it
      if (tile < 0) {   // those with a tile to find take the lowest free in turn, in the order they claimed, so any number who come at once are settled at the next look
        var held = {}, turn = gs.filter(function (g) { return holderOf(gs, g.tile) !== g && first(g, own); }).length;
        gs.forEach(function (g) { if (g.room !== info.room) held[g.tile] = 1; });
        tile = 0; while (held[tile] || turn-- > 0) tile++;
        mine.claimed = new Date(now()).toISOString();
      }
      if (own && own.claimed && tile === own.tile) mine.claimed = new Date(own.claimed).toISOString();
      mine.tile = tile;
      return tile;
    }
    function claim(o) {
      info = Object.assign({}, info || {}, o || {});
      return line.write(function (b) { return words(info, settle(b)); }).then(function () { return mine.tile; });
    }
    function put(o) {
      if (o) info = Object.assign({}, info || {}, o);
      if (info && line.due()) claim();   // every put reads the register again, so a later claim on the same tile is seen and moved off it
    }
    function leave() {
      mine.tile = -1; mine.claimed = '';
      return line.leave(function () { return { _: '', 1: String(info.room || ''), 3: new Date(now()).toISOString() }; });
    }
    return { claim: claim, put: put, leave: leave, tile: function () { return mine.tile; }, slot: line.slot };
  }

  /* ---------- the map: the world as a grid of tiles, each group where it stands, yours lit ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function drawMap(el, world, mine) {
    if (!el) return;
    var w = Math.max(1, world.w), h = Math.max(1, world.h), byTile = {};
    (world.groups || []).forEach(function (g) { if (!byTile[g.tile] || byTile[g.tile].claimed > g.claimed) byTile[g.tile] = g; });
    var cells = [];
    for (var row = 0; row < h; row++) for (var col = 0; col < w; col++) {
      var i = indexAt(col, row, w * h), g = i >= 0 ? byTile[i] : null, me = i >= 0 && i === mine;
      cells.push('<div class="pw-t' + (g ? ' pw-held' : '') + (me ? ' pw-mine' : '') + '" title="tile ' + (i + 1) + '">'
        + '<b>' + (me ? 'You' : g ? esc(g.names.split(',')[0] || 'A group') : '') + '</b>'
        + (g ? '<span>' + esc((g.players > 1 ? g.players + ' · ' : '') + (g.state || '')) + '</span>' : '<span>' + (i >= 0 ? 'free' : '') + '</span>')
        + '</div>');
    }
    el.innerHTML = '<div class="pw-grid" style="grid-template-columns:repeat(' + w + ',minmax(0,1fr))">' + cells.join('') + '</div>';
  }
  var CSS = '.pw-grid{display:grid;gap:3px;padding:3px;border-radius:12px;background:var(--lb-line,rgba(127,127,127,.25))}'
    + '.pw-t{min-height:38px;border-radius:9px;padding:4px 6px;display:flex;flex-direction:column;justify-content:center;background:var(--lb-chip,rgba(127,127,127,.08));border:1px dashed var(--lb-line,rgba(127,127,127,.35));overflow:hidden}'
    + '.pw-t b{font-size:12.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pw-t span{font-size:11px;line-height:1.2;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pw-t.pw-held{border-style:solid}'
    + '.pw-t.pw-mine{border:2px solid var(--lb-accent,#ffcf7a)}';
  function style() { if (typeof document === 'undefined' || document.getElementById('pw-style')) return; var s = document.createElement('style'); s.id = 'pw-style'; s.textContent = CSS; document.head.appendChild(s); }

  var API = { dims: dims, at: at, near: near, indexAt: indexAt, read: read, keeper: keeper, drawMap: drawMap, style: style, block: block, groupsOf: groupsOf, worldOf: worldOf, FRESH: FRESH, EVERY: EVERY };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Patchwork = API;
})(typeof window !== 'undefined' ? window : this);
