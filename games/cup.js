/* games/cup.js — A CUP: register, link, play (8 Dec 2026, lane football.1, thread 184, at David's word: 'Register
 * (create, and invite/join), and then on the day, getting to the right room and hitting a link and because registered,
 * they can play.'). A plain script with no page of its own, defining window.GameCup; a hosted game loads it from inside
 * its sandbox as /games/cup.js, beside /games/lobby.js, and opens it at /games/<game>?cup=<name>: one screen, the
 * tournament's page, for registering, for the day, and for watching.
 *
 *   REGISTER   Create a team (named, you its first player) or Join one (a team's link, ?team=<code>, carries its
 *              sender as ?from=<name>, the bringer); a team holds the cup's size; leave and join again before it closes.
 *   LINK       At the close the draw is made, the same on every phone, and the rounds count back from the final, which
 *              never moves: round r of R plays at the final's time less (R − r) slots. Your next match, its time and
 *              what it is worth, win or lose, stand at the top; its room is named by its place (<cup>-r<round>m<match>).
 *   PLAY       Ten minutes before, Play lights: it takes you into the match's room, where the two teams' registered
 *              players play, by the name they registered, and everyone else watches. The match kicks off by itself at its
 *              time once both teams have someone there; a team with nobody there five minutes later loses by walkover;
 *              a draw is played again. Its host's phone writes the result, and the winners' next match lights up.
 *
 * MAKING ONE, anyone, on the page (David, 8 December 2026: 'Go with your recommendation and build it', thread 184.4111):
 * Cups, on the game's front, lists the game's cups and offers Make a cup: a name and a final, the rest behind a drop-down
 * (players a side, match length, minutes between rounds, entry), the weights the beach's. Its terms are the first terms
 * line of its own log, cup:<game>:<name>, the first append founding it, so the first line for a name stands; its line in
 * the open register, cups:<game>:open, lists it. The keeper's register, cups:<game>, comes first.
 *
 * ON THE BEACH: the cup's terms are one line in the game's register of cups, cups:<game>, latched by the service
 * ('sunday · Sunday Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry 2 credits a player ·
 * weights 70 15 10 5'; no limit on teams unless it says 'up to N teams'); its sign-ups and results are lines appended to
 * cup:<game>:<name>, an open block, each
 * {_: words, 1: kind (team, join, leave, result), 2: the team's code, 3: when by the beach's clock, 4: the player's name,
 * 5: the team's name, 6: who brought them, 7: the match, 8: the score}. Appends are atomic, so nothing is overwritten,
 * and the cup is the fold of its lines, made alike on every phone.
 *
 * THE MONEY is the weightings' four columns (weigh.js; 'weights: <players> <bringers> <makers> <beach>'), and the players'
 * part is shared by David's TRONIC Winnings rule (2021), as he set it for any size on 8 December 2026: only the finals,
 * the last half of the rounds, pay by position (the winners twice the finalists, every finals round the same between its
 * losers); a team out before them wins only if the team that beat it reaches them, a bonus by how far that team went
 * (1/16 of the winners' prize for being beaten by the winners, halving each round back). The unit is set when the final
 * is won, so that every prize adds up exactly to the players' part. The rules in full: spine:cup, at /text/cup.
 *
 *   GameCup.make({ game, title, lobby, theme, size, sizes }) → { open(name, opts), list(), make(), close(), refresh(), state() }
 *   GameCup.fold(terms, lines, myName, nowMs) · GameCup.parseTerms(line) · GameCup.winnings(terms, teams) ·
 *   GameCup.settle(terms, folded) · GameCup.linesOf(block) · GameCup.cupsFrom(keeper, open) · GameCup.madeTerms(lines, name)
 *
 * Its own note is docs/pages/games-cup-js.md. */
(function (root) {
  'use strict';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var MIN = 60000, CLOSE_BEFORE = 5 * MIN, PLAY_FROM = 10 * MIN, WALKOVER = 5 * MIN;
  var MADE_LEAD = 15 * MIN, MADE_AHEAD = 60 * 24 * 60 * MIN, LISTED_PAST = 24 * 60 * MIN;   // a made cup's final: 15 minutes to 60 days on

  /* ---------- the beach, and its clock ---------- */
  var clock = null;
  function stamp(r) {
    var h = r && r.headers && r.headers.get('X-Pscale-Now'), p = (h || '').split('|').map(function (x) { return x.trim(); });
    if (p.length === 3 && !isNaN(Date.parse(p[0]))) clock = { at: Date.parse(p[0]), here: Date.now() };
  }
  function now() { return clock ? clock.at + (Date.now() - clock.here) : Date.now(); }
  function get(name) {
    return fetch(BEACH + '?block=' + encodeURIComponent(name), { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { stamp(r); if (r.status === 404) return null; if (!r.ok) throw new Error('the beach answered ' + r.status); return r.json(); });
  }
  function post(body) {
    return fetch(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { stamp(r); return r.json().catch(function () { return null; }).then(function (d) { return { ok: r.ok && !(d && d.error), slot: d && d.slot, status: r.status, error: d && d.error }; }); });
  }

  /* ---------- the terms: one line of cups:<game> ---------- */
  function roundsFor(n) { return Math.max(1, Math.ceil(Math.log2(Math.max(2, n)))); }
  /* the standard bracket: seed 1 and seed 2 meet only in the final, and every round halves (1 v 8, 4 v 5, 2 v 7, 3 v 6 …) */
  function seedOrder(size) { var o = [1]; while (o.length < size) { var m = o.length * 2, nx = []; o.forEach(function (x) { nx.push(x, m + 1 - x); }); o = nx; } return o; }
  function parseTerms(line) {
    var s = String(line || ''), T = { line: s };
    var m = /^\s*([a-z0-9][a-z0-9-]{0,31})\s*·\s*([^·]+?)\s*·/.exec(s); if (!m) return null;
    T.name = m[1]; T.title = m[2].trim();
    var f = /final\s+(\d{4}-\d\d-\d\dT[\d:.]+Z)/.exec(s); if (!f || isNaN(Date.parse(f[1]))) return null;
    T.final = Date.parse(f[1]);
    T.size = Math.max(1, Math.min(8, +((/(\d+)\s+a side/.exec(s) || [])[1] || 2)));
    T.slot = Math.max(1, Math.min(120, +((/every\s+(\d+)\s*min/.exec(s) || [])[1] || 20))) * MIN;
    var mx = /up to\s+(\d+)\s+teams/.exec(s); T.max = mx ? Math.max(2, +mx[1]) : Infinity;   // no limit unless the line names one
    T.len = Math.max(1, Math.min(10, +((/(\d+)\s*min matches/.exec(s) || [])[1] || 3)));
    T.entry = Math.max(0, +((/entry\s+(\d+(?:\.\d+)?)\s+credits?/.exec(s) || [])[1] || 0));
    var w = /weights\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(s);
    T.weights = w ? w.slice(1, 5).map(Number) : [70, 15, 10, 5];   // players, bringers, makers, beach
    var cb = /closes\s+(\d+)\s*min before/.exec(s);
    T.margin = cb ? Math.min(60, +cb[1]) * MIN : CLOSE_BEFORE;
    /* THE DEADLINE for a cup of n teams: its first round, the final less (R − 1) rounds, less the margin. A new team may
       enter while the first round its entry would make is still ahead; the draw closes at the deadline of the teams in */
    T.deadline = function (n) { return T.final - (roundsFor(n) - 1) * T.slot - T.margin; };
    T.close = T.deadline(2);   // where no team stands yet, the latest anything can close
    return T;
  }
  /* ---------- the registers: the keeper's, cups:<game>, and the open one, cups:<game>:open, anyone adds a cup to ---------- */
  /* every terms line a register holds, however deep the beach has nested it: the keeper's lines at its digits, the open
     register's entries {_: the terms line, 1: 'cup', 3: when, 4: who made it}, earliest first */
  function registerOf(b, open) {
    var out = [];
    (function walk(n, path) {
      if (!n || typeof n !== 'object') return;
      Object.keys(n).forEach(function (k) {
        if (!/^[1-9_]$/.test(k)) return;
        var v = n[k];
        if (typeof v === 'string') { var T0 = k !== '_' && !open ? parseTerms(v) : null; if (T0) { T0.slot = path + k; T0.at = 0; out.push(T0); } return; }
        if (!v || typeof v !== 'object') return;
        var T = typeof v._ === 'string' && (!open || v['1'] === 'cup') ? parseTerms(v._) : null;
        if (T) { T.slot = path + k; T.at = Date.parse(v['3']) || 0; T.by = String(v['4'] || ''); if (!open || sane(T)) out.push(T); }
        else walk(v, path + (k === '_' ? '0' : k));
      });
    })(b, '');
    out.sort(function (a, c) { return a.at - c.at || (a.slot < c.slot ? -1 : 1); });
    return out;
  }
  /* a made cup's final stands from 15 minutes to 60 days after it was made (a minute or two either way for clocks) */
  function sane(T) { return T.at > 0 && T.final - T.at >= MADE_LEAD - 2 * MIN && T.final - T.at <= MADE_AHEAD + 24 * 60 * MIN; }
  /* a game's cups: the keeper's first, then the open register's, the first line for a name standing */
  function cupsFrom(keeper, open) {
    var seen = {}, out = [];
    registerOf(keeper, false).concat(registerOf(open, true)).forEach(function (T) { if (seen[T.name]) return; seen[T.name] = 1; out.push(T); });
    return out;
  }
  function keeperTerms(b, name) { return registerOf(b, false).filter(function (T) { return T.name === name; })[0] || null; }
  /* a cup made on the page: the first terms line of its own log, written as it was made; any later one is ignored */
  function madeTerms(lines, name) {
    var l = (lines || []).filter(function (x) { return x.kind === 'terms'; })[0]; if (!l) return null;
    var T = parseTerms(l.words); if (!T || T.name !== name) return null;
    T.at = l.at; T.by = l.name; return sane(T) ? T : null;
  }
  function cupSlug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 24).replace(/-+$/, '') || 'cup'; }

  /* ---------- the log: every line of cup:<game>:<name>, however deep the beach has nested it ---------- */
  function linesOf(b) {
    var out = [];
    (function walk(n, path) {
      if (!n || typeof n !== 'object') return;
      Object.keys(n).forEach(function (k) {
        var v = n[k];
        if (!/^[1-9_]$/.test(k) || !v || typeof v !== 'object') return;
        if (typeof v['1'] === 'string' && typeof v['3'] === 'string' && /^(team|join|leave|result|terms)$/.test(v['1'])) {
          out.push({ kind: v['1'], team: String(v['2'] || ''), at: Date.parse(v['3']) || 0, name: String(v['4'] || ''), teamName: String(v['5'] || ''), from: String(v['6'] || ''), match: String(v['7'] || ''), detail: String(v['8'] || ''), words: typeof v._ === 'string' ? v._ : '', slot: path + k });
        } else walk(v, path + (k === '_' ? '0' : k));
      });
    })(b, '');
    out.sort(function (a, c) { return a.at - c.at || (a.slot < c.slot ? -1 : 1); });
    return out;
  }
  var norm = function (s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); };

  /* ---------- the draw: the same on every phone, from the cup's name and its teams ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var ROUND_NAMES = ['Final', 'Semi-final', 'Quarter-final'];
  function roundName(r, R) { var k = R - r; return ROUND_NAMES[k] || ('Round ' + r); }

  /* ---------- the fold: teams, the draw, the bracket and where I stand ---------- */
  function fold(T, lines, myName, t) {
    t = t == null ? now() : t;
    var teams = [], byCode = {}, seat = {};
    function drop(nm) { var c = seat[nm]; if (!c || !byCode[c]) return; byCode[c].members = byCode[c].members.filter(function (x) { return norm(x) !== nm; }); delete seat[nm]; }
    var live = function () { return teams.filter(function (x) { return x.members.length; }).length; };
    lines.forEach(function (l) {
      if (l.kind !== 'team' && l.kind !== 'join' && l.kind !== 'leave') return;   // results are read below; a terms line is the cup's own
      var nm = norm(l.name), n = live();
      /* a new team enters only while the first round its entry would make is still ahead; a player joins or leaves a
         team until the draw closes, at the deadline of the teams in */
      if (l.kind === 'team' ? (l.at >= T.deadline(n + 1) || n >= T.max) : l.at >= T.deadline(Math.max(n, 2))) return;
      if (l.kind === 'team') {
        if (!nm || !l.team || byCode[l.team]) return;
        drop(nm);
        var tm = { code: l.team, name: l.teamName || l.team, members: [l.name.trim()], at: l.at, from: l.from };
        teams.push(tm); byCode[l.team] = tm; seat[nm] = tm.code;
      } else if (l.kind === 'join') {
        var j = byCode[l.team]; if (!j || !nm || seat[nm] === j.code || j.members.length >= T.size) return;
        drop(nm); j.members.push(l.name.trim()); seat[nm] = j.code;
      } else if (l.kind === 'leave') { if (seat[nm] === l.team) drop(nm); }
    });
    teams = teams.filter(function (x) { return x.members.length; });
    var me = norm(myName), mine = seat[me] ? byCode[seat[me]] : null;
    var close = T.deadline(Math.max(2, teams.length));
    var out = { terms: T, teams: teams, mine: mine, me: myName, close: close, closed: t >= close, now: t, rounds: [], next: null, out: null, champion: null };
    out.R = roundsFor(teams.length);
    out.W = Math.max(1, Math.ceil(out.R / 2));   // THE FINALS: the last half of the rounds, at least the final
    out.nextBy = teams.length < T.max ? T.deadline(teams.length + 1) : null;   // the latest the next team may enter
    out.times = []; for (var r = 1; r <= out.R; r++) out.times.push(T.final - (out.R - r) * T.slot);
    if (teams.length < 2) return out;
    /* THE BRACKET, sorting at every 2^n as teams come: seeds in order of entry, placed so seed 1 and seed 2 meet only in
       the final, byes to the top seeds (a third team pulls the second finalist back into a semi-final, seed 1 keeping its
       place). It stands from the first two teams and is final at the close; swapping and seeding are for later */
    var R = out.R, slots = Math.pow(2, R), so = seedOrder(slots), pairs = [], i;
    for (i = 0; i < slots / 2; i++) { var s1 = teams[so[2 * i] - 1] || null, s2 = teams[so[2 * i + 1] - 1] || null; pairs.push(s1 ? [s1, s2] : [s2, null]); }
    var results = {};   // every result line a match has, in time order: the first that names one of its teams once its time has come stands
    lines.forEach(function (l) { if (l.kind === 'result' && l.match) (results[l.match] = results[l.match] || []).push(l); });
    var prev = null;
    for (r = 1; r <= R; r++) {
      var ms = [], n = Math.pow(2, R - r);
      for (i = 0; i < n; i++) {
        var a = r === 1 ? pairs[i][0] : prev[2 * i].winner || prev[2 * i].through || null, b = r === 1 ? pairs[i][1] : prev[2 * i + 1].winner || prev[2 * i + 1].through || null;
        if (r > 1 && !out.closed) { a = prev[2 * i].through || null; b = prev[2 * i + 1].through || null; }
        var code = T.name + '-r' + r + 'm' + (i + 1), m = { code: code, round: r, index: i, name: roundName(r, R), time: out.times[r - 1], a: a || null, b: b || null, winner: null, score: '', bye: false };
        if (r === 1 && a && !b) { m.bye = true; m.winner = out.closed ? a : null; m.through = a; }
        else if (a && b && results[code]) {
          var res = results[code].filter(function (l) { return l.at >= m.time - MIN && (l.team === a.code || l.team === b.code); })[0];
          if (res) { m.winner = res.team === a.code ? a : b; m.score = res.detail; }
        }
        m.live = out.closed && !m.winner && !!(a && b) && t >= m.time;
        ms.push(m);
      }
      out.rounds.push({ r: r, name: roundName(r, R), time: out.times[r - 1], matches: ms });
      prev = ms;
    }
    var fin = out.rounds[R - 1].matches[0];
    if (fin.winner) out.champion = fin.winner;
    if (mine && out.closed) {
      out.rounds.forEach(function (rd) { rd.matches.forEach(function (m) {
        var inIt = (m.a && m.a.code === mine.code) || (m.b && m.b.code === mine.code);
        if (!inIt) return;
        if (m.winner && m.winner.code !== mine.code) out.out = m;
        else if (!m.winner && !out.next) out.next = m;
      }); });
      if (!out.next && !out.out) {   // through a round whose next match is not yet known: the match it feeds
        for (r = 1; r < R && !out.next; r++) out.rounds[r].matches.forEach(function (m) {
          var feeds = out.rounds[r - 1].matches.slice(2 * m.index, 2 * m.index + 2);
          if (feeds.some(function (f) { return f.winner && f.winner.code === mine.code; }) && !m.winner) out.next = m;
        });
      }
    }
    return out;
  }

  /* ---------- the money: the players' part, by the TRONIC rule ---------- */
  /* depth k: how many rounds from the end a team went out (0 the winners, 1 the finalists …); the finals are the last W
     rounds (half of R, at least the final), and only they pay by position: the winners 2, each finals round's losers 1
     between them; any team beaten by a team that reached the finals takes a bonus by how far that team went, 1/8 for
     being beaten by the winners (1/16 of their 2), halving at each round back. All scaled to the players' part */
  function winnings(T, teamCount) {
    var R = roundsFor(teamCount), F = Math.max(1, Math.ceil(R / 2)), W = T.weights, sumW = W.reduce(function (a, b) { return a + b; }, 0) || 1;
    var pot = teamCount * T.size * T.entry, players = pot * W[0] / sumW;
    var depth = function (k) { return k === 0 ? 2 : k <= F ? 1 / Math.pow(2, k - 1) : 0; };
    var bonus = function (c) { return c >= 0 && c <= F ? 1 / (8 * Math.pow(2, c)) : 0; };
    var units = depth(0), k, c;
    for (k = 1; k <= R; k++) units += Math.pow(2, k - 1) * depth(k);
    for (c = 0; c <= F && c < R; c++) units += (c === 0 ? 1 : Math.pow(2, c - 1)) * (R - c) * bonus(c);
    var u = players / units;
    return { R: R, finals: F, pot: pot, players: players, u: u, depth: depth, bonus: bonus,
      columns: { players: players, bringers: pot * W[1] / sumW, makers: pot * W[2] / sumW, beach: pot * W[3] / sumW },
      /* what a team in round r wins, or takes if it loses there, its conqueror going on as far as it may */
      at: function (r) {
        var k2 = R - r + 1;   // rounds from the end at which a loss here stands (1: the final)
        var lose = [depth(k2) + bonus(k2 - 1), depth(k2) + bonus(0)].map(function (x) { return x * u; });
        var win = r === R ? [2 * u, 2 * u] : [(depth(k2 - 1) + bonus(k2 - 2)) * u, 2 * u];
        return { win: win, lose: lose };
      } };
  }
  /* how far a team has gone so far: 0 the winners, else the depth of the latest round it stands in (1 the final) */
  function reached(S, code) {
    if (S.champion && S.champion.code === code) return 0;
    var k = S.R + 1;
    S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) { if ((m.a && m.a.code === code) || (m.b && m.b.code === code)) k = Math.min(k, S.R - rd.r + 1); }); });
    return k;
  }
  /* THE SETTLEMENT, once the final is won: every team's prize, by how far it went and how far the team that beat it went,
     the unit fixed so that all of them add up exactly to the players' part (a bye leaves a bonus unearned, so the unit
     only grows from the one shown before) */
  function settle(T, S) {
    if (!S || !S.champion) return null;
    var W = winnings(T, S.teams.length), R = S.R, k = {}, by = {}, units = {}, total = 0;
    S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) {
      if (!m.winner || m.bye || !m.a || !m.b) return;
      var lost = m.winner.code === m.a.code ? m.b : m.a;
      k[lost.code] = R - rd.r + 1; by[lost.code] = m.winner.code;
    }); });
    k[S.champion.code] = 0;
    S.teams.forEach(function (tm) {
      if (!(tm.code in k)) return;
      var x = W.depth(k[tm.code]) + (tm.code in by ? W.bonus(k[by[tm.code]]) : 0);
      units[tm.code] = x; total += x;
    });
    var u = total ? W.players / total : 0, prize = {};
    Object.keys(units).forEach(function (c) { prize[c] = units[c] * u; });
    return { u: u, prize: prize, units: units, players: W.players };
  }

  /* ---------- the page ---------- */
  var CSS = [
    '.cup{position:fixed;inset:0;z-index:35;display:flex;flex-direction:column;gap:9px;overflow-y:auto;box-sizing:border-box;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:linear-gradient(var(--lb-bg),var(--lb-bg)),var(--cup-solid,#0b1220);color:var(--lb-ink);font:15px/1.35 var(--lb-font);-webkit-user-select:none;user-select:none}',
    '.cup.cup-off{display:none}',
    '@media (max-width:759px){.cup{padding-left:max(30px,env(safe-area-inset-left))}}',
    '@media (min-width:760px){.cup{left:50%;right:auto;width:560px;margin-left:-280px;border-left:1px solid var(--lb-line);border-right:1px solid var(--lb-line)}}',
    '.cup *{box-sizing:border-box}',
    '.cup button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.cup button:focus-visible{outline:2px solid var(--lb-accent);outline-offset:2px}',
    '.cup [hidden]{display:none!important}',
    '.cup-bar{display:flex;align-items:center;gap:8px}',
    '.cup-bar>div{flex:1;min-width:0}',
    '.cup-bar h2{margin:0;font:600 28px/1 var(--lb-disp);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cup-bar h2 span{color:var(--lb-accent)}',
    '.cup-bar small{display:block;color:var(--lb-mute);font-size:13px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cup-sm{min-height:38px;padding:6px 13px;border-radius:999px;border:1px solid var(--lb-line);background:transparent;font-size:14px;flex:none}',
    '.cup-x{width:38px;height:38px;border-radius:50%;border:1px solid var(--lb-line);background:transparent;font-size:19px;line-height:1;padding:0;flex:none}',
    '.cup-steps{display:flex;gap:6px;list-style:none;margin:0;padding:0}',
    '.cup-steps li{flex:1;text-align:center;font-size:13px;padding:6px 4px;border-radius:999px;border:1px solid var(--lb-line);color:var(--lb-mute)}',
    '.cup-steps li.on{background:var(--lb-accent);color:var(--lb-on);border-color:transparent;font-weight:600}',
    '.cup-steps li.done{color:var(--lb-ink)}',
    '.cup-steps li.done::before{content:"\\2713  "}',
    '.cup-hero{border-radius:18px;padding:13px;border:1.5px solid var(--lb-accent);background:var(--lb-chip)}',
    '.cup-hero .k{font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--lb-accent);font-weight:700}',
    '.cup-hero h3{margin:4px 0 2px;font:600 27px/1.05 var(--lb-disp)}',
    '.cup-hero p{margin:0;color:var(--lb-ink);font-size:14.5px}',
    '.cup-hero p b{color:var(--lb-accent)}',
    '.cup-acts{display:flex;gap:8px;margin-top:10px}',
    '.cup-acts button{flex:1;min-height:52px;border-radius:14px;border:1px solid var(--lb-line);background:var(--lb-chip);font:600 19px/1.1 var(--lb-disp)}',
    '.cup-acts button.main{background:var(--lb-accent);color:var(--lb-on);border-color:transparent;font-size:21px}',
    '.cup-acts button[disabled]{opacity:.45;cursor:default}',
    '.cup-form{display:flex;gap:6px;margin-top:10px}',
    '.cup-form input{flex:1;min-width:0;min-height:46px;padding:8px 12px;border-radius:12px;border:1px solid var(--lb-line);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px;-webkit-user-select:text;user-select:text}',
    '.cup-form button{min-height:46px;padding:0 16px;border-radius:12px;border:0;background:var(--lb-accent);color:var(--lb-on);font-weight:600}',
    '.cup-money{display:flex;gap:8px;margin-top:9px}',
    '.cup-money div{flex:1;border-radius:11px;padding:5px 10px;background:rgba(0,0,0,.2);font-size:12.5px;color:var(--lb-mute)}',
    '.cup-money b{display:block;font:600 18px/1.15 var(--lb-disp);color:var(--lb-ink)}',
    '.cup-money .w b{color:var(--lb-accent)}',
    '.cup-lab{display:flex;justify-content:space-between;align-items:baseline;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--lb-mute);font-weight:700;margin:2px 2px 5px}',
    '.cup-lab em{font-style:normal;text-transform:none;letter-spacing:0;font-weight:500;color:var(--lb-ink)}',
    '.cup-chips{display:flex;flex-wrap:wrap;gap:6px}',
    '.cup-chip{border-radius:999px;border:1px solid var(--lb-line);background:var(--lb-chip);padding:6px 11px;font-size:14px}',
    '.cup-chip i{font-style:normal;color:var(--lb-mute);margin-left:5px}',
    '.cup-chip.open{border-style:dashed;border-color:var(--lb-accent)}',
    '.cup-chip.mine{border-color:var(--lb-accent);color:var(--lb-accent)}',
    '.cup-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}',
    '.cup-m{border-radius:12px;border:1px solid var(--lb-line);background:var(--lb-chip);padding:7px 9px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 6px;align-items:center;font-size:14px;text-align:left;width:100%}',
    '.cup-m span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cup-m .s{font-weight:600;color:var(--lb-mute);text-align:right}',
    '.cup-m i{font-style:normal}',
    '.cup-m .lost{color:var(--lb-mute);text-decoration:line-through}',
    '.cup-m.mine{border:1.5px solid var(--lb-accent)}',
    '.cup-m.live{border-color:#7fd88f}',
    '.cup-m.live .s{color:#7fd88f}',
    '.cup-m.final{grid-column:1/3;border-style:dashed;border-color:var(--lb-accent)}',
    '.cup-m .v{color:var(--lb-mute);margin:0 4px}',
    '.cup details{border-radius:12px;border:1px solid var(--lb-line);padding:8px 12px;font-size:14px;line-height:1.45}',
    '.cup details summary{cursor:pointer;font-weight:600;list-style:none}',
    '.cup details summary::after{content:" \\25BE";color:var(--lb-mute)}',
    '.cup details p{margin:7px 0 0;color:var(--lb-mute)}',
    '.cup-foot{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--lb-mute);margin:0 2px}',
    '.cup-w{display:none;margin:0 2px;font-size:12.5px;color:var(--lb-mute)}',
    '.cup.cup-words .cup-w{display:block}',
    '.cup-more{display:grid;gap:6px}',
    '.cup-more button{min-height:42px;border-radius:12px;border:1px solid var(--lb-line);background:var(--lb-chip);text-align:left;padding:0 12px}',
    '.cup-fill{flex:1 1 auto}',
    '.cup-list{display:grid;gap:6px}',
    '.cup-list .cup-m{min-height:46px;font-size:15px}',
    '.cup-opts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:9px}',
    '.cup-opts>span{flex:0 0 100%;font-size:12.5px;color:var(--lb-mute)}',
    '.cup-opt{min-height:40px;min-width:52px;padding:0 12px;border-radius:999px;border:1px solid var(--lb-line);background:var(--lb-chip)}',
    '.cup-opt[aria-pressed=true]{background:var(--lb-accent);color:var(--lb-on);border-color:transparent;font-weight:600}',
    '.cup-hero .k+.cup-form{margin-top:5px}',
    '.cup-hero .cup-form+.k{margin-top:11px}',
    '.cup-form input[type=datetime-local]{color-scheme:dark}'
  ].join('\n');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hhmm(ms) { try { return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { return new Date(ms).toISOString().slice(11, 16); } }
  function dayOf(ms) { try { return new Date(ms).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } }
  function inWords(ms) { var m = Math.round(ms / MIN); if (m <= 0) return 'now'; if (m < 60) return 'in ' + m + ' min'; var h = Math.floor(m / 60); return 'in ' + h + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20) || 'team'; }
  var BIRDS = ['Herons', 'Wrens', 'Finches', 'Kites', 'Rooks', 'Swifts', 'Terns', 'Owls', 'Cranes', 'Larks', 'Plovers', 'Curlews', 'Dunlins', 'Merlins', 'Ravens', 'Swallows'];

  function make(cfg) {
    cfg = cfg || {};
    var GAME = String(cfg.game || 'game'), L = cfg.lobby, TITLE = cfg.title || GAME;
    var C = { name: '', T: null, lines: [], read: 0, state: null, failed: '', creating: false, joinTo: '', from: '', words: false, more: false, busy: false, open: false,
      view: 'cup', cups: null, mk: null, made: '', sug: '', focus: '', html: '', painted: '' };   // view: a cup, the list of cups, or a new cup
    var QS = (function () { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    if (!document.getElementById('cup-style')) { var st = document.createElement('style'); st.id = 'cup-style'; st.textContent = CSS; document.head.appendChild(st); }
    var el = document.createElement('div'); el.className = 'cup cup-off'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The cup');
    if (cfg.theme) Object.keys(cfg.theme).forEach(function (k) { el.style.setProperty(k, cfg.theme[k]); });
    document.body.appendChild(el);
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { el.addEventListener(t, function (e) { if (e.target && e.target.tagName === 'INPUT') e.stopPropagation(); }); });
    el.addEventListener('keydown', function (e) {   // Enter in a name: the team's creates it, the cup's makes it
      var k = e.key === 'Enter' && e.target && e.target.getAttribute ? e.target.getAttribute('data-i') : '';
      if (k === 'team') { e.preventDefault(); create(e.target.value); } else if (k === 'title') { e.preventDefault(); makeCup(); }
    });
    var myName = function () { return (L && L.name && L.name()) || 'Player'; };
    var float = function (t, ms) { if (L && L.float) L.float(t, ms); };

    /* a cup: the keeper's register (once) and its own log, whose first terms line a made cup's terms are */
    function read() {
      if (C.view !== 'cup') return readList();
      if (!C.name) return Promise.resolve();
      var name = C.name;
      return Promise.all([C.T ? null : get('cups:' + GAME), get('cup:' + GAME + ':' + name)]).then(function (r) {
        if (name !== C.name) return;
        var lines = linesOf(r[1]);
        if (!C.T) C.T = keeperTerms(r[0], name) || madeTerms(lines, name);
        C.read = Date.now();
        if (!C.T) { C.failed = 'No cup called ' + name + ' stands for ' + TITLE + '.'; draw(); return; }
        C.lines = lines; C.failed = ''; draw();
      }).catch(function (e) { C.read = Date.now(); C.failed = 'The cup can’t be read just now: ' + ((e && e.message) || e); draw(); });
    }
    /* the game's cups: the keeper's register and the open one */
    function readList() {
      return Promise.all([get('cups:' + GAME), get('cups:' + GAME + ':open')]).then(function (r) {
        C.cups = cupsFrom(r[0], r[1]); C.read = Date.now(); C.failed = ''; draw();
      }).catch(function (e) { C.read = Date.now(); C.failed = 'The cups can’t be read just now: ' + ((e && e.message) || e); draw(); });
    }
    function add(line) {
      var e = { _: line.words, 1: line.kind, 2: line.team || '', 3: new Date(now()).toISOString(), 4: line.name || '', 5: line.teamName || '', 6: line.from || '', 7: line.match || '', 8: line.detail || '' };
      C.busy = true; draw();
      return post({ block: 'cup:' + GAME + ':' + C.name, append: true, content: e }).then(function (r) {
        C.busy = false;
        if (!r.ok) { float('That didn’t go through: ' + (r.error || r.status) + '. Try again.', 5000); draw(); return false; }
        return read().then(function () { return true; });
      }, function () { C.busy = false; float('The beach can’t be reached just now. Try again.', 5000); draw(); return false; });
    }
    function tellFrame() {
      try { if (window.parent !== window) window.parent.postMessage({ bridge: 'games', game: GAME, op: 'with', value: L && L.kind && L.kind() === 'bubble' && L.joined() ? L.code() : '', cup: C.open ? C.name : '' }, new URL(location.href).origin); } catch (e) { /* not framed */ }
    }
    function linkFor(team) {
      try {
        var u = new URL(location.href); u.pathname = u.pathname.replace(/\/game$/, ''); u.search = '';
        u.searchParams.set('cup', C.name); if (team) u.searchParams.set('team', team.code); u.searchParams.set('from', myName());
        return u.toString().replace(/^null/, '');
      } catch (e) { return ''; }
    }
    function share(url, text) {
      if (!url) return;
      if (navigator.share) { navigator.share({ title: C.T ? C.T.title : TITLE, text: text, url: url }).then(function () { float('Sent'); }, function (e) { if (e && e.name !== 'AbortError') copy(url); }); return; }
      copy(url);
    }
    function copy(url) {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { float('Link copied: send it to your teammates', 4000); }, function () { float('The link: ' + url, 8000); });
      else float('The link: ' + url, 8000);
    }

    /* ---------- the acts ---------- */
    function create(name) {
      var S = C.state, T = C.T; if (!S || !T || S.closed || C.busy) return;
      var tn = String(name || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (!tn) { float('Your team needs a name'); return; }
      if (S.teams.some(function (x) { return norm(x.name) === norm(tn); })) { float('A team is already called ' + tn); return; }
      if (S.teams.length >= T.max || (S.nextBy && now() >= S.nextBy)) { float('No more teams can enter now: join a team with room', 5000); return; }
      var code = slug(tn) + '-' + (10 + Math.floor(Math.random() * 90));
      C.creating = false;
      add({ kind: 'team', team: code, teamName: tn, name: myName(), from: C.from, words: tn + ' · ' + myName() + ' · a team for ' + T.title });
    }
    function join(team) {
      var S = C.state, T = C.T; if (!S || !T || !team || S.closed || C.busy) return;
      if (team.members.length >= T.size) { float(team.name + ' is full'); return; }
      add({ kind: 'join', team: team.code, name: myName(), from: C.from, words: myName() + ' · joins ' + team.name });
    }
    function leaveTeam() {
      var S = C.state; if (!S || !S.mine || S.closed || C.busy) return;
      add({ kind: 'leave', team: S.mine.code, name: myName(), words: myName() + ' · leaves ' + S.mine.name });
    }
    function play(m, watch) {
      if (!L || !m) return;
      var a = m.a, b = m.b;
      L.cupMatch({ code: m.code, cup: C.name, name: m.name, time: m.time, watch: !!watch, size: C.T.size, len: C.T.len, back: function () { open(C.name); },
        a: a ? { code: a.code, name: a.name, names: a.members.map(norm) } : null, b: b ? { code: b.code, name: b.name, names: b.members.map(norm) } : null,
        report: report });
      close();
      L.online(m.code, { keepMatch: true });
      if (L.show) L.show();
    }
    /* MAKING A CUP: its name and its final, the rest from the drop-down; its terms written as the first line of its own
       log (the first append founds it, and the first line for a name stands), then its line in the open register */
    function defaultFinal() { var d = new Date(now()); d.setHours(21, 0, 0, 0); if (d.getTime() - now() < 2 * 60 * MIN) d.setDate(d.getDate() + 1); return d; }
    function localValue(d) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); }
    function dayName(d) { try { return d.toLocaleDateString('en-GB', { weekday: 'long' }); } catch (e) { return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]; } }
    function makeCup() {
      if (C.busy || !C.mk) return;
      var ti = el.querySelector('[data-i=title]'), fi = el.querySelector('[data-i=final]');
      var title = String(ti ? ti.value : C.mk.title).replace(/[<>·|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32);
      if (!title) { float('Your cup needs a name'); return; }
      var fin = Date.parse(fi ? fi.value : C.mk.final);   // the day and time as the phone tells it, its own zone
      if (isNaN(fin)) { float('When is the final?'); return; }
      fin = Math.round(fin / MIN) * MIN;
      if (fin - now() < MADE_LEAD) { float('The final needs to be at least 15 minutes ahead', 4000); return; }
      if (fin - now() > MADE_AHEAD) { float('The final needs to be within 60 days', 4000); return; }
      var base = cupSlug(title), taken = {}, names = [base], k;
      (C.cups || []).forEach(function (T) { taken[T.name] = 1; });
      for (k = 2; k <= 6; k++) names.push(base.slice(0, 21).replace(/-+$/, '') + '-' + k);
      names = names.filter(function (n) { return !taken[n]; });
      var at = new Date(now()).toISOString(), me = myName(), mk = C.mk;
      C.busy = true; draw();
      (function tryName(i) {
        var nm = names[i] || base.slice(0, 19).replace(/-+$/, '') + '-' + (100 + Math.floor(Math.random() * 900));
        if (i > 9) throw new Error('no free name');
        return get('cup:' + GAME + ':' + nm).then(function (b) {
          if (b) return tryName(i + 1);   // a cup stands under that name already
          var line = nm + ' · ' + title + ' · final ' + new Date(fin).toISOString().replace(/\.\d+Z$/, 'Z') + ' · ' + mk.size + ' a side · ' + mk.len + ' min matches · every ' + mk.slot + ' min · entry ' + mk.entry + ' credits a player · weights 70 15 10 5';
          var T = parseTerms(line); if (!T || T.name !== nm || T.final !== fin) throw new Error('its terms did not read back');
          return post({ block: 'cup:' + GAME + ':' + nm, append: true, content: { _: line, 1: 'terms', 3: at, 4: me } }).then(function (r) {
            if (!r.ok) throw new Error(r.error || r.status);
            return get('cup:' + GAME + ':' + nm).then(function (b2) {
              var M = madeTerms(linesOf(b2), nm);
              if (!M || M.line !== line) return tryName(i + 1);   // made a moment before by someone else: the next name
              var entry = { block: 'cups:' + GAME + ':open', append: true, content: { _: line, 1: 'cup', 3: at, 4: me } };
              post(entry).then(function (x) { if (!x.ok) return post(entry); });   // listed: a miss costs only the listing
              C.busy = false; C.made = nm; C.cups = null;
              open(nm);
              float(title + ' is made: share its link', 4000);
            });
          });
        });
      })(0).catch(function (e) { C.busy = false; float('That didn’t go through: ' + ((e && e.message) || e) + '. Try again.', 5000); draw(); });
    }
    function shareCup() {
      if (!C.T) return;
      share(linkFor(null), C.T.title + ' · ' + TITLE + ' · the final ' + dayOf(C.T.final) + ', ' + hhmm(C.T.final));
    }

    /* the result, written by the match's host: the winners' code and the score (or a walkover) */
    function report(match, winner, score) {
      if (!match || !winner || !C.name) return Promise.resolve(false);
      var S = C.state; if (S) { var known = false; S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) { if (m.code === match && m.winner) known = true; }); }); if (known) return Promise.resolve(true); }
      return add({ kind: 'result', match: match, team: winner.code, detail: score, name: myName(), words: match + ' · ' + winner.name + ' ' + score });
    }

    /* ---------- drawing ---------- */
    function steps(at) { return '<ol class="cup-steps" aria-label="Where you are">' + ['Register', 'Link', 'Play'].map(function (s, i) { return '<li class="' + (i < at ? 'done' : i === at ? 'on' : '') + '">' + s + '</li>'; }).join('') + '</ol>'; }
    function money(W, r) {
      if (!W || !C.T.entry) return '';
      var x = W.at(r), f = function (v) { return Math.round(v * 100) / 100 + ' cr'; };
      var range = function (v) { return Math.abs(v[0] - v[1]) < 0.005 ? f(v[0]) : f(v[0]) + '–' + f(v[1]); };
      return '<div class="cup-money"><div class="w">win<b>' + range(x.win) + '</b></div><div>lose<b>' + range(x.lose) + '</b></div></div>';
    }
    /* the bracket from the final down: the last three rounds match by match, earlier rounds a line each; before the close
       it is the bracket as it stands, sorting at each 2^n as teams come, the finals' rounds marked */
    function bracket(S, mine) {
      var h = '';
      for (var r = S.R; r >= 1; r--) {
        var rd = S.rounds[r - 1]; if (!rd) continue;
        var fin = S.R - r < S.W ? ' · the finals' : '';
        if (r < S.R - 2) { var played = rd.matches.filter(function (m) { return m.winner && !m.bye; }).length; h += '<div class="cup-m"><span>' + esc(rd.name) + ' · ' + rd.matches.length + (rd.matches.length === 1 ? ' match' : ' matches') + fin + '</span><span class="s">' + (S.closed ? played + ' played · ' : '') + hhmm(rd.time) + '</span></div>'; continue; }
        h += '<div class="cup-lab">' + esc(rd.name + (rd.matches.length > 1 ? 's' : '')) + ' <em>' + hhmm(rd.time) + fin + '</em></div><div class="cup-grid">';
        rd.matches.forEach(function (m) {
          var me2 = mine && ((m.a && m.a.code === mine.code) || (m.b && m.b.code === mine.code));
          var nm = function (x) { return x ? '<i class="' + (m.winner && m.winner.code !== x.code ? 'lost' : '') + '">' + esc(x.name) + '</i>' : '<i>?</i>'; };
          h += '<button type="button" class="cup-m' + (me2 ? ' mine' : '') + (m.live ? ' live' : '') + (rd.matches.length === 1 ? ' final' : '') + '" data-c="watch" data-m="' + esc(m.code) + '">'
            + '<span>' + nm(m.a) + (m.bye ? '' : '<b class="v">v</b>' + nm(m.b)) + '</span><span class="s">' + (m.bye ? 'bye' : m.winner ? esc(m.score || 'won') : m.live ? '● live' : '') + '</span></button>';
        });
        h += '</div>';
      }
      return h;
    }
    function draw() {
      if (!C.open) return;
      el.classList.toggle('cup-words', C.words);
      paint(C.view === 'list' ? listHtml() : C.view === 'make' ? makeHtml() : cupHtml());
    }
    /* the page is drawn every second and painted only when it changed, keeping what is typed, which drop-downs are open
       and where the reader has scrolled to, so a name half typed or a drop-down opened stays as it was */
    function paint(html) {
      if (html === C.html) return;
      var view = C.view + ':' + C.name, same = view === C.painted; C.painted = view;   // another view starts afresh, at its top
      var keep = {}, opened = {}, act = document.activeElement, top = same ? el.scrollTop : 0;
      if (!same) { C.html = html; el.innerHTML = html; el.scrollTop = 0; focusNew(); return; }
      [].forEach.call(el.querySelectorAll('[data-i]'), function (i) { keep[i.getAttribute('data-i')] = { v: i.value, f: act === i, s: i.selectionStart, e: i.selectionEnd }; });
      [].forEach.call(el.querySelectorAll('details[data-d]'), function (d) { opened[d.getAttribute('data-d')] = d.open; });
      C.html = html; el.innerHTML = html;
      Object.keys(keep).forEach(function (k) {
        var i = el.querySelector('[data-i="' + k + '"]'); if (!i) return;
        i.value = keep[k].v;
        if (keep[k].f) { try { i.focus(); if (i.type === 'text') i.setSelectionRange(keep[k].s, keep[k].e); } catch (e) { /* a picker */ } }
      });
      [].forEach.call(el.querySelectorAll('details[data-d]'), function (d) { var k = d.getAttribute('data-d'); if (k in opened) d.open = opened[k]; });
      el.scrollTop = top;
      focusNew();
    }
    function focusNew() {   // at once, inside the tap, so a phone's keyboard opens
      if (!C.focus) return;
      var f = el.querySelector('[data-i="' + C.focus + '"]'); C.focus = '';
      if (f) { try { f.focus(); f.select(); } catch (e) { /* no keyboard */ } }
    }
    var RULES = '<a href="https://happyseaurchin.com/text/cup" target="_blank" rel="noopener" style="color:var(--lb-accent)">The rules in full</a>';
    function cupHtml() {
      var T = C.T, h = '';
      var head = '<div class="cup-bar"><div><h2>' + esc(T ? T.title : 'A cup') + '</h2><small>' + esc(T ? T.size + ' a side · final ' + dayOf(T.final) + ', ' + hhmm(T.final) + ' · ' + TITLE : TITLE) + '</small></div><button type="button" class="cup-sm" data-c="more" aria-expanded="' + C.more + '">more ' + (C.more ? '▴' : '▾') + '</button><button type="button" class="cup-x" data-c="x" aria-label="Leave the cup’s page">×</button></div>';
      var more = C.more ? '<div class="cup-more"><button type="button" data-c="words">' + (C.words ? 'Hide the words' : 'Show the words') + '</button>' + (T ? '<button type="button" data-c="sharecup">Share the cup</button>' : '') + (C.state && C.state.mine && !C.state.closed ? '<button type="button" data-c="leave">Leave ' + esc(C.state.mine.name) + '</button>' : '') + '<button type="button" data-c="list">All cups</button><button type="button" data-c="newcup">Make a cup</button><button type="button" data-c="x">' + esc(TITLE) + ' without the cup</button></div>' : '';
      if (!T) return head + more + '<div class="cup-hero"><h3>' + esc(C.failed || 'Opening the cup…') + '</h3>' + (C.failed ? '<div class="cup-acts"><button type="button" class="main" data-c="list">All cups</button></div>' : '') + '</div>';
      var S = C.state = fold(T, C.lines, myName(), now()), t = S.now, W = winnings(T, Math.max(2, S.teams.length)), mine = S.mine;
      var hero = '', step = 0, words = '';
      if (!S.closed) {
        step = mine ? 1 : 0;
        if (mine) {
          var space = T.size - mine.members.length;
          hero = '<div class="k">' + esc(mine.name) + '</div><h3>' + esc(mine.members.join(', ')) + '</h3><p>' + mine.members.length + ' of ' + T.size + (space ? ' · room for ' + space + ' more' : ' · your team is full') + '</p><p>Draw <b>' + hhmm(S.close) + '</b> · your first match from ' + hhmm(S.times[0]) + '</p>'
            + '<div class="cup-acts">' + (space ? '<button type="button" class="main" data-c="invite">Invite</button>' : '<button type="button" class="main" data-c="invite">Share the cup</button>') + '</div>'
            + (W.pot ? '<div class="cup-money"><div class="w">win the cup<b>' + (Math.round(W.u * 200) / 100) + ' cr</b></div><div>entry<b>' + T.entry + ' cr a player</b></div></div>' : '');
          words = 'Invite sends your team’s link: whoever opens it joins ' + mine.name + ' in one tap. At the draw your matches are set; come back here on the day.';
        } else if (C.joinTo) {
          var tj = S.teams.filter(function (x) { return x.code === C.joinTo; })[0];
          hero = tj ? '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>Join ' + esc(tj.name) + '</h3><p>' + esc(tj.members.join(', ')) + ' · ' + tj.members.length + ' of ' + T.size + '</p><div class="cup-acts"><button type="button" class="main" data-c="join" data-t="' + esc(tj.code) + '"' + (tj.members.length >= T.size ? ' disabled' : '') + '>Join</button><button type="button" data-c="create">Own team</button></div>'
            : '<h3>That team isn’t in this cup</h3><div class="cup-acts"><button type="button" class="main" data-c="create">Create a team</button></div>';
          words = 'You play as ' + myName() + ' (change it in the game’s players before you join). Join puts you in this team.';
        } else if (C.made === C.name && !C.creating) {   // just made here: share it, and make your own team
          hero = '<div class="k">Your cup</div><h3>' + esc(T.title) + '</h3><p>Final <b>' + esc(dayOf(T.final)) + ', ' + hhmm(T.final) + '</b> · ' + T.size + ' a side</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="sharecup">Share it</button><button type="button" data-c="create">Your team</button></div>';
          words = 'Share sends the cup’s link: whoever opens it can make a team or join one until the draw. Make your own team too, and invite your teammates by its link.';
        } else {
          hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + (S.teams.length ? S.teams.length + (S.teams.length === 1 ? ' team in' : ' teams in') : 'Be the first team') + '</h3><p>' + (S.nextBy && now() < S.nextBy ? 'Enter by <b>' + hhmm(S.nextBy) + '</b> · ' : '') + 'the draw at ' + hhmm(S.close) + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="create"' + (S.nextBy && now() < S.nextBy ? '' : ' disabled') + '>Create a team</button><button type="button" data-c="joinlist"' + (S.teams.some(function (x) { return x.members.length < T.size; }) ? '' : ' disabled') + '>Join a team</button></div>'
            + (W.pot ? '<div class="cup-money"><div class="w">win the cup<b>' + (Math.round(W.u * 200) / 100) + ' cr</b></div><div>entry<b>' + T.entry + ' cr a player</b></div></div>' : '');
          words = 'Create a team and invite your teammates by its link, or join a team with room. You play as ' + myName() + '.';
        }
        if (C.creating) {
          if (!C.sug) { var taken = {}; S.teams.forEach(function (x) { taken[norm(x.name)] = 1; }); C.sug = BIRDS.filter(function (b) { return !taken[norm(b)]; })[Math.floor(Math.random() * 4)] || 'Our team'; }
          hero = '<div class="k">A new team</div><h3>Its name</h3><div class="cup-form"><input data-i="team" maxlength="24" autocomplete="off" spellcheck="false" value="' + esc(C.sug) + '" aria-label="The team’s name"><button type="button" data-c="make">Create</button></div><div class="cup-acts"><button type="button" data-c="cancel">Back</button></div>';
        }
        h += '<div class="cup-lab">Teams <em>' + T.size + ' a side' + (T.entry ? ' · ' + T.entry + ' cr a player' : '') + '</em></div><div class="cup-chips">'
          + (S.teams.length ? S.teams.map(function (x) { var room = x.members.length < T.size && !mine; return '<button type="button" class="cup-chip' + (mine && mine.code === x.code ? ' mine' : room ? ' open' : '') + '" data-c="' + (room ? 'jointo' : 'none') + '" data-t="' + esc(x.code) + '">' + esc(x.name) + '<i>' + x.members.length + '/' + T.size + '</i></button>'; }).join('') : '<span class="cup-chip">none yet</span>')
          + '</div>';
        h += S.teams.length >= 2 ? bracket(S, mine) : '<div class="cup-lab">The day <em>counted back from the final</em></div><div class="cup-grid"><div class="cup-m mine"><span>Final</span><span class="s">' + hhmm(T.final) + '</span></div></div>';
      } else {
        var nx = S.next, ready = nx && nx.a && nx.b, set = W.pot ? settle(T, S) : null, cr = function (v) { return Math.round(v * 100) / 100 + ' cr'; };
        if (S.champion && mine && S.champion.code === mine.code) { step = 2; hero = '<div class="k">' + esc(mine.name) + '</div><h3>Champions</h3><p>' + (set ? 'Yours: <b>' + cr(set.prize[mine.code] || 0) + '</b>' : 'You won the cup.') + '</p>'; }
        else if (nx) {
          step = ready && t >= nx.time - PLAY_FROM ? 2 : 1;
          var opp = nx.a && mine && nx.a.code === mine.code ? nx.b : nx.a;
          hero = '<div class="k">' + esc(mine.name + ' · ' + mine.members.join(', ')) + '</div><h3>' + esc(nx.name) + ' v ' + esc(opp ? opp.name : 'to be decided') + '</h3><p><b>' + hhmm(nx.time) + '</b> · ' + (t >= nx.time ? 'now' : inWords(nx.time - t)) + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="play" data-m="' + esc(nx.code) + '"' + (ready && t >= nx.time - PLAY_FROM ? '' : ' disabled') + '>▶ Play</button></div>'
            + money(W, nx.round);
          words = 'Play opens ten minutes before the match: it takes you to the match’s room, where your team plays and everyone else watches. The match kicks off by itself at its time.';
        } else if (S.out && mine) {
          step = 2; var k = S.R - S.out.round + 1, wc = S.out.winner.code, c = reached(S, wc), last = null;
          S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) { if ((m.a && m.a.code === wc) || (m.b && m.b.code === wc)) last = m; }); });
          var still = !S.champion && last && !last.winner, on = still && c - 1 <= S.W;   // they play on, and a win would raise it
          var so = set ? set.prize[mine.code] || 0 : (W.depth(k) + W.bonus(c)) * W.u;   // settled, else what stands so far
          hero = '<div class="k">' + esc(mine.name) + '</div><h3>Out in the ' + esc(S.out.name.toLowerCase()) + '</h3><p>Beaten by ' + esc(S.out.winner.name)
            + (!W.pot ? '' : set ? ' · yours: <b>' + cr(so) + '</b>' : so > 0.004 ? ' · yours so far <b>' + cr(so) + '</b>' + (on ? ', more as they go on' : '') : still ? ' · yours if they reach the finals' : '') + '</p>';
        } else {
          hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + (S.teams.length < 2 ? 'Not enough teams' : S.champion ? esc(S.champion.name) + ' won' : 'Registration closed') + '</h3><p>' + S.teams.length + ' teams · final <b>' + hhmm(T.final) + '</b></p>';
          words = 'Tap a match being played to watch it.';
        }
        h += bracket(S, mine);
      }
      var nT = S.teams.length ? S.teams.length + (S.teams.length === 1 ? ' team' : ' teams') : 'no teams yet';
      var pot = W.pot && S.teams.length ? '<span>' + nT + ' · ' + T.entry + ' cr a player</span><span>pot ' + (S.teams.length * T.size * T.entry) + ' cr · players ' + (Math.round(S.teams.length * T.size * T.entry * T.weights[0] / T.weights.reduce(function (a, b) { return a + b; }, 0) * 100) / 100) + '</span>' : '<span>' + nT + (T.entry ? ' · ' + T.entry + ' cr a player' : '') + '</span><span>' + (T.entry ? '' : 'a free cup') + '</span>';
      var rules = RULES;
      var details = '<details data-d="how"><summary>How it works</summary><p>Register: create a team and send its link, or join one. There is no limit: the final never moves (' + hhmm(T.final) + '), and the rounds count back from it, ' + (T.slot / MIN) + ' minutes apart, as many as the teams need: two teams play a final, three or four semi-finals, five to eight quarter-finals, and so on, the bracket sorting each time the teams pass a power of two. The earliest teams are the top seeds. A new team can enter while the first round it would make is still ahead. On the day, open this page: your match, its time and Play. Your team plays, everyone else can watch. A match kicks off by itself at its time; a team that isn’t there five minutes later loses; a draw is played again. ' + rules + '.</p></details>'
        + '<details data-d="win"><summary>Winnings</summary><p>The entries make the pot, shared by the weightings’ four columns: players ' + T.weights[0] + ', the people who bring them ' + T.weights[1] + ', the makers and referees ' + T.weights[2] + ', the servers ' + T.weights[3] + '. The players’ part pays in the finals, the last half of the rounds (here ' + S.W + ' of ' + S.R + '): every finals round pays the same, the winners twice the finalists. A team out before the finals wins only if the team that beat it reaches them: a bonus, the most for being beaten by the winners, halving for each round they went out sooner. ' + rules + '.</p></details>';
      return head + more + steps(step) + '<div class="cup-hero">' + hero + '</div><p class="cup-w">' + esc(words) + '</p>' + h + '<div class="cup-fill"></div>' + details + '<p class="cup-foot">' + pot + '</p>';
    }
    /* THE CUPS: every cup of the game coming up, soonest first, and those played in the last day; Make a cup */
    function listHtml() {
      var t = now(), all = (C.cups || []).filter(function (T) { return T.final > t - LISTED_PAST; });
      var on = all.filter(function (T) { return T.final > t - 30 * MIN; }).sort(function (a, b) { return a.final - b.final; }).slice(0, 60);
      var played = all.filter(function (T) { return T.final <= t - 30 * MIN; }).sort(function (a, b) { return b.final - a.final; }).slice(0, 20);
      var row = function (T) { return '<button type="button" class="cup-m" data-c="opencup" data-n="' + esc(T.name) + '"><span>' + esc(T.title) + '</span><span class="s">' + esc(dayOf(T.final)) + ', ' + hhmm(T.final) + '</span></button>'; };
      var head = '<div class="cup-bar"><div><h2>Cups</h2><small>' + esc(TITLE) + '</small></div><button type="button" class="cup-x" data-c="x" aria-label="Back to the game">×</button></div>';
      var hero = '<div class="k">' + esc(TITLE) + '</div><h3>' + (!C.cups ? (C.failed ? esc(C.failed) : 'Reading the cups…') : on.length ? on.length + (on.length === 1 ? ' cup' : ' cups') + ' coming up' : 'No cups coming up') + '</h3><p>Enter one, or make your own.</p>'
        + '<div class="cup-acts"><button type="button" class="main" data-c="newcup">Make a cup</button></div>';
      var h = (on.length ? '<div class="cup-lab">Coming up <em>tap one to enter</em></div><div class="cup-list">' + on.map(row).join('') + '</div>' : '')
        + (played.length ? '<div class="cup-lab">Played <em>the last day</em></div><div class="cup-list">' + played.map(row).join('') + '</div>' : '');
      var details = '<details data-d="cups"><summary>How cups work</summary><p>A cup is a knockout counted back from a final that never moves. Make one with its name and its final, then share its link: anyone can make a team or join one until the draw, and on the day Play takes each team to its match. Its winnings are shared from the entries. ' + RULES + '.</p></details>';
      return head + '<div class="cup-hero">' + hero + '</div>' + h + '<div class="cup-fill"></div>' + details;
    }
    /* A NEW CUP: its name and its final first; players a side, match length, minutes between rounds and the entry behind
       one drop-down, which says what they are */
    function makeHtml() {
      var mk = C.mk, sizes = cfg.sizes || [1, 2, 3, 4, 5];
      var chip = function (k, v, label) { return '<button type="button" class="cup-opt" data-c="opt" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (mk[k] === v) + '">' + label + '</button>'; };
      var head = '<div class="cup-bar"><div><h2>A new cup</h2><small>' + esc(TITLE) + '</small></div><button type="button" class="cup-x" data-c="x" aria-label="Back to the game">×</button></div>';
      var hero = '<div class="k">Its name</div><div class="cup-form"><input data-i="title" type="text" maxlength="32" autocomplete="off" spellcheck="false" value="' + esc(mk.title) + '" aria-label="The cup’s name"></div>'
        + '<div class="k">Its final</div><div class="cup-form"><input data-i="final" type="datetime-local" value="' + esc(mk.final) + '" aria-label="The final’s day and time"></div>'
        + '<div class="cup-acts"><button type="button" class="main" data-c="makeit"' + (C.busy ? ' disabled' : '') + '>' + (C.busy ? 'Making it…' : 'Make the cup') + '</button><button type="button" data-c="list">Back</button></div>';
      var sets = '<details data-d="set"><summary>' + esc(mk.size + ' a side · ' + mk.len + ' min matches · every ' + mk.slot + ' min · ' + (mk.entry ? 'entry ' + mk.entry + ' cr' : 'free')) + '</summary>'
        + '<div class="cup-opts"><span>Players a side</span>' + sizes.map(function (v) { return chip('size', v, v); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Each match</span>' + [2, 3, 5].map(function (v) { return chip('len', v, v + ' min'); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Rounds every</span>' + [10, 20, 30, 45].map(function (v) { return chip('slot', v, v + ' min'); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Entry, a player</span>' + [0, 1, 2, 5].map(function (v) { return chip('entry', v, v ? v + ' cr' : 'free'); }).join('') + '</div>'
        + '<p>The final never moves: the rounds count back from it, as many as the teams need, so the more teams, the earlier the first round. Share the cup’s link and anyone can make a team or join one until the draw. On credits: no money moves.</p></details>';
      return head + '<div class="cup-hero">' + hero + '</div>' + sets + '<div class="cup-fill"></div>';
    }
    el.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-c]') : null; if (!b || !el.contains(b) || b.disabled) return;
      var a = b.getAttribute('data-c'), S = C.state;
      var teamOf = function (code) { return S ? S.teams.filter(function (x) { return x.code === code; })[0] : null; };
      var matchOf = function (code) { var f = null; if (S) S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) { if (m.code === code) f = m; }); }); return f; };
      if (a === 'x') { close(true); }
      else if (a === 'more') { C.more = !C.more; draw(); }
      else if (a === 'words') { C.words = !C.words; draw(); }
      else if (a === 'create') { C.creating = true; C.joinTo = ''; C.sug = ''; C.focus = 'team'; draw(); }
      else if (a === 'cancel') { C.creating = false; draw(); }
      else if (a === 'make') { var i = el.querySelector('[data-i=team]'); create(i ? i.value : ''); }
      else if (a === 'joinlist') { var open = S && S.teams.filter(function (x) { return x.members.length < C.T.size; }); if (open && open.length === 1) { C.joinTo = open[0].code; draw(); } else float('Tap a team with room below'); }
      else if (a === 'jointo') { C.joinTo = b.getAttribute('data-t'); C.creating = false; draw(); }
      else if (a === 'join') { join(teamOf(b.getAttribute('data-t'))); }
      else if (a === 'leave') { C.more = false; leaveTeam(); }
      else if (a === 'invite') { share(linkFor(S && S.mine), 'Join ' + (S && S.mine ? S.mine.name : 'my team') + ' in ' + (C.T ? C.T.title : 'the cup')); }
      else if (a === 'play') { play(matchOf(b.getAttribute('data-m')), false); }
      else if (a === 'watch') { var m = matchOf(b.getAttribute('data-m')); if (m && m.a && m.b && !m.winner) play(m, !(S.mine && ((m.a.code === S.mine.code) || (m.b.code === S.mine.code)))); }
      else if (a === 'list') { list(); }
      else if (a === 'newcup') { newCup(); }
      else if (a === 'makeit') { makeCup(); }
      else if (a === 'opt') { C.mk[b.getAttribute('data-k')] = +b.getAttribute('data-v'); draw(); }
      else if (a === 'opencup') { open(b.getAttribute('data-n')); }
      else if (a === 'sharecup') { shareCup(); }
    });

    /* ---------- open and close ---------- */
    var timer = 0;
    function reveal() {
      C.open = true; el.classList.remove('cup-off');
      if (L && L.hide) L.hide();
      tellFrame(); draw();
      clearInterval(timer); timer = setInterval(function () { if (!C.open || document.hidden) return; if (Date.now() - C.read > (C.view === 'cup' ? 12000 : 30000)) read(); else draw(); }, 1000);
    }
    function open(name, op) {
      op = op || {};
      var nm = String(name || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32); if (!nm) return;
      if (nm !== C.name) { C.T = null; C.lines = []; C.state = null; C.joinTo = ''; C.creating = false; C.failed = ''; }
      C.name = nm; C.view = 'cup'; C.more = false;
      if (op.team) C.joinTo = String(op.team).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
      if (op.from) C.from = String(op.from).replace(/[^a-z0-9_\s-]/gi, '').trim().slice(0, 24);
      reveal(); read();
    }
    /* the game's cups, and a new one */
    function list() {
      C.view = 'list'; C.name = ''; C.T = null; C.lines = []; C.state = null; C.more = false; C.failed = ''; C.creating = false;
      reveal(); readList();
    }
    function newCup() {
      var d = defaultFinal();
      C.mk = { title: dayName(d) + ' Cup', final: localValue(d), size: cfg.size || 2, len: 3, slot: 20, entry: 2 };
      C.view = 'make'; C.name = ''; C.T = null; C.state = null; C.more = false; C.failed = ''; C.busy = false; C.focus = 'title';
      reveal(); if (!C.cups) readList();
    }
    function close(toFront) {
      C.open = false; el.classList.add('cup-off'); clearInterval(timer);
      if (toFront) { C.name = ''; tellFrame(); if (cfg.onClose) { try { cfg.onClose(); } catch (e) { /* the game's */ } } }
    }
    if (cfg.auto !== false) { var qc = QS.get('cup'); if (qc) setTimeout(function () { open(qc, { team: QS.get('team'), from: QS.get('from') }); }, 0); }
    return { open: open, list: list, make: newCup, close: close, refresh: read, state: function () { return C.state; }, name: function () { return C.name; }, view: function () { return C.view; }, report: report, show: function () { if (C.name) open(C.name); } };
  }

  var API = { make: make, fold: fold, parseTerms: parseTerms, winnings: winnings, settle: settle, reached: reached, linesOf: linesOf, now: now,
    registerOf: registerOf, cupsFrom: cupsFrom, madeTerms: madeTerms, cupSlug: cupSlug };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.GameCup = API;
})(typeof window !== 'undefined' ? window : this);
