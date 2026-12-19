/* games/nearness.js — THE FIRST RUNG OF THE LADDER OF NEARNESS (19 Dec 2026, lane world-crossing.1, thread:226, at David's
 * GO on all seven decisions of spine:across-patches and his choice for Migration at thread:226.113: 'Shared dawn ...
 * Definitely multiple roosts. So they crisscross. Own routes.'). Rooms that share one place on a game's map see each
 * other's bodies: each room's host keeps one line in the place's block on the beach, and reads the others' lines, more
 * often the nearer they are (David at across-patches:happyseaurchin 1.1118: 'Scalable use of p-scale in terms of the
 * iterative rate of checking seems sensible based on proximity of players'). The play itself stays in each room, phone
 * to phone; what crosses between rooms here is where their bodies are, a second or two old, which is the next rung up
 * (spine:across-patches 1.111). A pure module with no page of its own, loaded as a plain script (window.Nearness), so a
 * hosted game loads it from inside its sandbox as /games/nearness.js through the header's script-src 'self'.
 *
 *   Nearness.keeper(block)     one room's line in a place's block, kept by its host:
 *     k.put(o)                 write the line now: o = { room, day, place, bodies: [[x, y, vx, vy], ...], words, note }
 *                              (false, and nothing written, while a write is still on its way)
 *     k.read()                 the other rooms' live lines in the block: [{ room, day, place, at, age, bodies, words,
 *                              note, host }], newest first
 *     k.leave()                blank the line (a room ended)
 *   Nearness.now()             the beach's clock, ms, from the X-Pscale-Now it answers with: a dawn every phone agrees on
 *   Nearness.synced()          whether the beach has answered yet, so now() is its clock and not only this phone's;
 *   Nearness.sync(block)       one read to learn it (a promise of synced())
 *   Nearness.pack(bodies)      bodies to a short string, 'x,y,vx,vy;x,y,vx,vy', whole numbers; unpack(s) the reverse
 *
 * A LINE stands in one slot of the place's block, the room plug's slot in shape (button/room.js at the beach): { _: its
 * words ('24 birds bound for Sedge Mere · Ana, Bob'), 1: the room (pool:migration:calm-wren-12), 2: the day, 3: when it
 * was written by the beach's clock, 4: the room's place in the shared map (Migration's lane, 'c1.3'), 5: its bodies,
 * packed, 6: the host's id, 7: a note of the game's own (where it goes) }. A blank line ('' at the underscore) is a room
 * ended; a line silent for twenty seconds is a room gone; either slot is the next room's to take before anything is
 * appended, its own room's slot first, so a host handing over hands its line on. Plain fetch, no key, as games/census.js:
 * it runs in a sandboxed game that reaches the beach and nothing else. The block is open, as a room's liquid is. */
(function (root) {
  'use strict';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var GONE = 20000;
  var skew = 0, synced = false;
  function stamp(r) { try { var t = Date.parse(String(r.headers.get('X-Pscale-Now') || '').split('|')[0].trim()); if (!isNaN(t)) { skew = t - Date.now(); synced = true; } } catch (e) {} }
  function now() { return Date.now() + skew; }
  function read(block) {
    return fetch(BEACH + '?block=' + encodeURIComponent(block), { cache: 'no-store', headers: { Accept: 'application/json' } }).then(function (r) {
      stamp(r);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('the beach answered ' + r.status);
      return r.json();
    });
  }
  function post(body) {
    return fetch(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) {
        stamp(r);
        return r.json().catch(function () { return null; }).then(function (d) {
          return { ok: r.ok && !(d && d.error), status: r.status, slot: d && d.slot };
        });
      });
  }
  /* every line of a block, however deep the beach has nested its slots (the room plug's walk) */
  function slots(block) {
    var found = [];
    (function walk(node, path) {
      if (!node || typeof node !== 'object') return;
      Object.keys(node).forEach(function (k) {
        if (!/^[1-9]$/.test(k) && k !== '_') return;
        var s = node[k], at = path + (k === '_' ? '0' : k);
        if (s && typeof s === 'object' && typeof s['1'] === 'string' && typeof s['3'] === 'string') found.push({ slot: at.replace(/^0+/, ''), entry: s });
        else if (s && typeof s === 'object') walk(s, at);
      });
    })(block, '');
    return found;
  }
  function alive(e, t) { var age = t - Date.parse(e['3']); return typeof e._ === 'string' && e._ !== '' && age < GONE && age > -GONE; }
  function pack(bodies) {
    var out = [];
    for (var i = 0; i < (bodies || []).length && i < 80; i++) {
      var b = bodies[i]; if (!b) continue;
      out.push(Math.round(b[0]) + ',' + Math.round(b[1]) + ',' + Math.round(b[2] || 0) + ',' + Math.round(b[3] || 0));
    }
    return out.join(';');
  }
  function unpack(s) {
    var out = [];
    String(s || '').split(';').forEach(function (q) {
      var a = q.split(','); if (a.length < 2) return;
      var x = +a[0], y = +a[1], vx = +a[2] || 0, vy = +a[3] || 0;
      if (isFinite(x) && isFinite(y)) out.push([x, y, vx, vy]);
    });
    return out;
  }

  function keeper(block) {
    var slot = '', room = '', writing = null, wrote = 0, stopped = false;
    function entry(o, blank) {
      var e = { _: blank ? '' : String(o.words || 'here'), 1: String(o.room), 2: String(o.day || ''), 3: new Date(now()).toISOString() };
      if (!blank) {
        e['4'] = String(o.place || '');
        e['5'] = pack(o.bodies);
        if (o.host != null) e['6'] = String(o.host);
        if (o.note) e['7'] = String(o.note).slice(0, 60);
      }
      return e;
    }
    /* a slot in the block: this room's own, else a blank or silent one, the longest silent first, else '' to append */
    function claim(rm) {
      return read(block).then(function (b) {
        var t = now(), mine = null, free = [];
        slots(b || {}).forEach(function (x) { if (x.entry['1'] === rm) { if (!mine) mine = x; } else if (!alive(x.entry, t)) free.push(x); });
        free.sort(function (a, c) { return (Date.parse(a.entry['3']) || 0) - (Date.parse(c.entry['3']) || 0); });
        return mine ? mine.slot : free.length ? free[0].slot : '';
      }, function () { return ''; });
    }
    function write(at, e) {
      return (at ? post({ block: block, spindle: at, content: e }) : post({ block: block, append: true, content: e })).then(function (r) {
        if (r.ok && !at && r.slot != null) return String(r.slot);
        if (r.ok) return at;
        if (at && r.status === 404) return post({ block: block, append: true, content: e }).then(function (r2) { return r2.ok && r2.slot != null ? String(r2.slot) : ''; });
        return '';
      }, function () { return at; });
    }
    return {
      put: function (o) {
        if (stopped || writing || !o || !o.room) return false;
        var rm = String(o.room), fresh = !slot || rm !== room || Date.now() - wrote > GONE * 2 / 3;   // a slot held through a silence may have been taken
        var e = entry(o, false);
        room = rm;
        writing = (fresh ? claim(rm) : Promise.resolve(slot)).then(function (at) { return write(at, e); }).then(function (at) {
          slot = at; wrote = Date.now(); writing = null;
          if (stopped && slot) return post({ block: block, spindle: slot, content: entry({ room: room }, true) }).catch(function () {});
        }, function () { writing = null; });
        return true;
      },
      read: function () {
        return read(block).then(function (b) {
          var t = now(), out = [];
          slots(b || {}).forEach(function (x) {
            var e = x.entry; if (!alive(e, t) || e['1'] === room) return;
            var at = Date.parse(e['3']);
            out.push({ room: e['1'], day: String(e['2'] || ''), place: String(e['4'] || ''), at: at, age: t - at, bodies: unpack(e['5']), words: e._, host: String(e['6'] || ''), note: String(e['7'] || ''), slot: x.slot });
          });
          out.sort(function (a, c) { return c.at - a.at; });
          return out;
        }, function () { return []; });
      },
      leave: function () {
        stopped = true;
        return (writing || Promise.resolve()).then(function () {
          if (!slot) return;
          var at = slot; slot = '';
          return post({ block: block, spindle: at, content: entry({ room: room }, true) }).catch(function () {});
        });
      },
      get slot() { return slot; }
    };
  }

  function sync(block) { return read(block || 'near:sync').then(function () { return synced; }, function () { return synced; }); }
  var api = { keeper: keeper, now: now, synced: function () { return synced; }, sync: sync, pack: pack, unpack: unpack, GONE: GONE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Nearness = api;
})(typeof window !== 'undefined' ? window : globalThis);
