/* games/teams.js — TEAMS LOOKING FOR A GAME: the register a team lists itself in, so another team can find it and play
 * it (8 Dec 2026, lane football.1, at David's word on hosting Football: 'We have to make it so that, for example, 2 or 3
 * or 4 players gather together as a team, and then they go online and play against another team … That decision, I
 * don't think, has been covered in the new process, and we may have to create that too.'). A plain script with no page
 * of its own, defining window.TeamRegister; a hosted game loads it from inside its sandbox as /games/teams.js, as it
 * loads /games/lobby.js and /games/patchwork.js, and the lobby (games/lobby.js, its team step) drives it.
 *
 * A TEAM is everyone in one game of friends who chose One team on the lobby's team step: the game's own code is the
 * team's address (pool:<game>:<code>), so a team is found where it already plays, and another team comes to it.
 *
 * THE REGISTER, on the beach: teams:<game>, an open block (founded by weft with this law at its underscore, left open as
 * a room's liquid is, so any team's keeper writes it with no key), one slot a team, in the room plug's slot shape: its
 * words at the underscore ('Cranes · Ann, Bob · looking for a game · 3 a side'), 1 the team's room
 * (pool:football:calm-crane-12), 2 its state ('looking', or 'playing' with whom), 3 when, by the beach's clock (its
 * X-Pscale-Now), 4 how many play, 5 their names (five at most), 6 the team's name, 7 its code, 8 what the game says of
 * it (a short echo: '3 a side · steady'). A slot not written for 45 seconds is a team gone; a blank slot ('' at the
 * underscore) a team that stopped looking, and either is the next team's to take before anyone appends.
 *
 * THE KEEPER, one a team, kept by the lowest id among the game's own players (the room plug's host, when no visiting
 * team is in the game): put(info) writes at once when what it says changes and every fifteen seconds while it stands;
 * leave() blanks the slot. A successor keeper finds the team's slot by its room and takes it up.
 *
 *   TeamRegister.read(game) → Promise<{ teams: [{ room, code, state, team, players, names, echo, words, age, slot }], at }>
 *   TeamRegister.keeper(game) → { put(info), leave(), slot() }     info: { room, code, team, state, players, names, echo }
 *   TeamRegister.now()          the beach's clock, as its last answer stamped it (a team's set-off time, so two teams
 *                               arriving at one game settle alike on every phone)
 *
 * Its own note is docs/pages/games-teams-js.md. */
(function (root) {
  'use strict';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var FRESH = 45000, EVERY = 15000;

  /* ---------- the beach, and its clock ---------- */
  var clock = null;
  function stamp(r) {
    var h = r && r.headers && r.headers.get('X-Pscale-Now'), p = (h || '').split('|').map(function (x) { return x.trim(); });
    if (p.length === 3 && !isNaN(Date.parse(p[0]))) clock = { at: Date.parse(p[0]), here: Date.now() };
  }
  function now() { return clock ? clock.at + (Date.now() - clock.here) : Date.now(); }
  function block(game) { return 'teams:' + String(game || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); }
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
  function teamsOf(b) {
    var t = now(), seen = {}, out = [];
    slots(b || {}).forEach(function (x) {
      var e = x.e; if (!fresh(e, t)) return;
      var g = { room: String(e['1']), code: String(e['7'] || String(e['1']).split(':')[2] || ''), state: String(e['2'] || 'looking'), team: String(e['6'] || ''), players: Math.max(0, +e['4'] || 0), names: String(e['5'] || ''), echo: String(e['8'] || ''), words: String(e._ || ''), age: t - Date.parse(e['3']), slot: x.slot };
      if (!g.code || (seen[g.room] && seen[g.room].age <= g.age)) return;   // a room's newest slot speaks for it
      seen[g.room] = g;
    });
    Object.keys(seen).forEach(function (k) { out.push(seen[k]); });
    out.sort(function (a, b) { return (a.state === 'looking' ? 0 : 1) - (b.state === 'looking' ? 0 : 1) || a.age - b.age || (a.room < b.room ? -1 : 1); });
    return out;
  }
  function read(game) {
    return get(block(game)).then(function (b) { return { teams: teamsOf(b), at: now() }; }, function () { return { teams: [], at: now(), failed: true }; });
  }

  /* ---------- the keeper: a team's line, kept by one of its phones ---------- */
  function keeper(game) {
    var name = block(game), mine = { slot: '', said: '', last: 0 }, info = null, busy = null, gone = false;
    function line(o) {
      var words = [o.team || 'A team', o.names || '', o.state === 'looking' ? 'looking for a game' : (o.state || 'playing'), o.echo || ''].filter(Boolean).join(' · ');
      return { _: words.slice(0, 200), 1: String(o.room || ''), 2: String(o.state || 'looking').slice(0, 80), 3: new Date(now()).toISOString(), 4: String(o.players || 1), 5: String(o.names || '').slice(0, 120), 6: String(o.team || '').slice(0, 40), 7: String(o.code || ''), 8: String(o.echo || '').slice(0, 120) };
    }
    function settle(b) {   // the team's own slot, else a blank or long-silent one, else none (append)
      var t = now(), own = slots(b || {}).filter(function (x) { return x.e['1'] === info.room; });
      own.sort(function (a, c) { return (Date.parse(c.e['3']) || 0) - (Date.parse(a.e['3']) || 0); });
      if (own.length) { mine.slot = own[0].slot; return; }
      var free = slots(b || {}).filter(function (x) { return !fresh(x.e, t); });
      free.sort(function (a, c) { return (Date.parse(a.e['3']) || 0) - (Date.parse(c.e['3']) || 0); });
      if (free.length) mine.slot = free[0].slot;
    }
    function write() {
      var e = line(info), say = JSON.stringify([e._, e[2], e[4], e[5], e[6], e[8]]);
      var go = mine.slot ? post({ block: name, spindle: mine.slot, content: e }) : post({ block: name, append: true, content: e });
      return go.then(function (r) {
        if (r.ok) { mine.said = say; mine.last = Date.now(); if (!mine.slot && r.slot != null) mine.slot = String(r.slot); }
        else if (mine.slot && r.status === 404) mine.slot = '';
        return r;
      });
    }
    function put(o) {
      if (o) info = Object.assign({}, info || {}, o);
      if (!info || !info.room || busy) return busy || Promise.resolve(null);
      gone = false;
      var e = line(info), say = JSON.stringify([e._, e[2], e[4], e[5], e[6], e[8]]);
      if (mine.slot && say === mine.said && Date.now() - mine.last < EVERY) return Promise.resolve(null);
      busy = (mine.slot ? Promise.resolve(null) : get(name).then(settle, function () {})).then(function () { return gone ? null : write(); })
        .then(function (r) { busy = null; return r; }, function () { busy = null; return null; });
      return busy;
    }
    function leave() {   // a write still on its way lands first, then the slot it took is blanked, so it never stands the team back up
      gone = true;
      var room = info ? String(info.room || '') : '';
      return (busy || Promise.resolve()).then(function () {
        var s = mine.slot; mine.slot = ''; mine.said = '';
        if (!s) return null;
        return post({ block: name, spindle: s, content: { _: '', 1: room, 3: new Date(now()).toISOString() } });
      }).catch(function () {});
    }
    return { put: put, leave: leave, slot: function () { return mine.slot; } };
  }

  var API = { read: read, keeper: keeper, block: block, teamsOf: teamsOf, now: now, FRESH: FRESH, EVERY: EVERY };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.TeamRegister = API;
})(typeof window !== 'undefined' ? window : this);
