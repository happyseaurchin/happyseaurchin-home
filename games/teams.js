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
 * team is in the game): put(info) writes at once when what it says changes and every fifteen seconds while it stands, the
 * list read before each (whose line is whose: A LINE KEPT, below); leave() blanks the slot. A successor keeper finds the
 * team's slot by its room and takes it up.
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
  var FRESH = 45000, EVERY = 15000, SOON = 3000;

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
    var said = '', info = null, line = kept(block(game), function (e) { return e['1'] === String(info.room); });
    function words(o) {
      var s = [o.team || 'A team', o.names || '', o.state === 'looking' ? 'looking for a game' : (o.state || 'playing'), o.echo || ''].filter(Boolean).join(' · ');
      return { _: s.slice(0, 200), 1: String(o.room || ''), 2: String(o.state || 'looking').slice(0, 80), 3: new Date(now()).toISOString(), 4: String(o.players || 1), 5: String(o.names || '').slice(0, 120), 6: String(o.team || '').slice(0, 40), 7: String(o.code || ''), 8: String(o.echo || '').slice(0, 120) };
    }
    function saying(e) { return JSON.stringify([e._, e[2], e[4], e[5], e[6], e[8]]); }
    function put(o) {
      if (o) info = Object.assign({}, info || {}, o);
      if (!info || !info.room || (saying(words(info)) === said && !line.due())) return Promise.resolve(null);
      return line.write(function () { var e = words(info); said = saying(e); return e; });
    }
    function leave() {
      said = '';
      return line.leave(function () { return { _: '', 1: String(info.room), 3: new Date(now()).toISOString() }; });
    }
    return { put: put, leave: leave, slot: line.slot };
  }

  var API = { read: read, keeper: keeper, block: block, teamsOf: teamsOf, now: now, FRESH: FRESH, EVERY: EVERY };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.TeamRegister = API;
})(typeof window !== 'undefined' ? window : this);
