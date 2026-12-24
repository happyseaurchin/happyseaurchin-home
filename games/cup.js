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
 * Cups, on the game's front, lists the game's cups and offers Make a cup: a name and a final, chosen by a button (in 30
 * minutes, in an hour, today or tomorrow at 21:00, another time), the rest behind a drop-down (players a side, match
 * length, minutes between rounds, entry), the weights the beach's. Its terms are the first terms line of its own log,
 * cup:<game>:<name>, the first append founding it, so the first line for a name stands; its line in the open register,
 * cups:<game>:open, lists it. The keeper's register, cups:<game>, comes first, and '<name> · off' there calls a cup off.
 * CHANGING ONE (9 December: 'the final is at 9pm and I didn't see it as an option and I can't edit it'): a made cup's
 * terms carry its maker's lock, the SHA-256 of a key kept on the phone that made it; until the draw, that phone changes
 * the cup (a terms line showing the key, setting the next lock) or calls it off (an off line showing the key).
 *
 * ON THE BEACH: the cup's terms are one line in the game's register of cups, cups:<game>, latched by the service
 * ('sunday · Sunday Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry £2 a player ·
 * weights 70 15 10 5'; no limit on teams unless it says 'up to N teams'; an entry in credits, as the first cups said it, is
 * read in pounds); its sign-ups and results are lines appended to
 * cup:<game>:<name>, an open block, each
 * {_: words, 1: kind (team, join, leave, result), 2: the team's code, 3: when by the beach's clock, 4: the player's name,
 * 5: the team's name, 6: who brought them, 7: the match, 8: the score}. Appends are atomic, so nothing is overwritten,
 * and the cup is the fold of its lines, made alike on every phone.
 *
 * WHAT IS WON IS POINTS, never money (David, 24 December 2026: 'it's not really money that's going to be distributed. It's
 * points … the stars and everything else … that's all that the player is rewarded with. … The money delivery to a person is
 * an optional thing that we do personally'; the money law says it too, financial-engine 1.112 and 2.11: people see stars,
 * hearts, diamonds and waves, and pounds only at the shore). Every player who enters brings a hundred, whatever the entry
 * costs, shared by the weightings' four columns (weigh.js; 'weights: <players> <bringers> <makers> <beach>'): at 70 15 10 5,
 * 70 ★ for the players, 15 ♥ for whoever brought them, 10 ◆ for the makers and 5 ≈ for the beach, counted from the cup's own
 * lines each time and held by nobody. The page showed these sums in pounds from 10 December until then. The players'
 * stars are shared by David's TRONIC Winnings rule (2021), as he set it for any size on 8 December 2026: only the finals,
 * the last half of the rounds, pay by position (the winners twice the finalists, every finals round the same between its
 * losers); a team out before them wins only if the team that beat it reaches them, a bonus by how far that team went
 * (1/16 of the winners' prize for being beaten by the winners, halving each round back). The unit is set when the final
 * is won, so that every prize adds up exactly to the players' stars, in whole ones. The rules in full: spine:cup, at /text/cup.
 *
 * THE TICKETS (10 Dec 2026, lane delve.1, at David's 'And £10 to create a cup across any game? And then the creator of the
 * cup sets the ticket price for registering in a cup game? … The author sets the cost, because perhaps they want £100 or
 * £1000 for anyone to set up a tournament cup with their game'; ways:tickets 2.17), through games/ticket.js: MAKING a cup
 * asks a cup ticket where the game's law names one ('cup ticket: £10 a cup'), its price the game's maker's; the made cup's
 * terms name the ticket they spent (' · ticket <when it landed>'), so a ticket makes one cup, and one whose cup is called
 * off makes another. ENTERING asks an entry ticket where the cup's entry is above £0 (its maker's choice as they make
 * it), held by the player's name until the final: Create a team and Join both ask it. While the beach's money is a test
 * each is complimentary, one tap; once it is real, its page. The cup's maker is its distributor, the bringer of whoever
 * enters by its link: their hearts are its maker's.
 *
 * A RACE CUP (19 Dec 2026, lane peloton.1, at David's word on Peloton: 'definitely £1 playing, and then you all play, and
 * then there are winners'): a game whose round is a race (cfg.race) makes cups whose terms say 'race of up to <F> riders ·
 * on <course> [<length>]'. Each rider enters on their own (a team of one, named for them, its link the cup's), and every
 * rider rides one race at the final's time; past F riders the field is dealt into heats that count back from the final as
 * the knockout's rounds do, the first half of each heat going through, so the final is always one race. The host's phone
 * writes the order the race finished in ('<code> <code> …', the winner first), and the players' stars are shared by place
 * in the final by the same TRONIC rule as the knockout, a race read as the bracket of its field: the winner twice the
 * second, the next two half the second each, the next four a quarter, as far as the finals of a knockout of that many
 * would reach (two places for up to four riders, four for up to sixteen, eight for up to sixty-four).
 *
 * A GAME WHOSE RACE IS NOT RIDDEN (24 Dec 2026, lane delve-levels.1, at David's 'ensure we can run clean cups where people
 * pay to play and end up with rewards'): Delve's cups are this same race cup, everyone who entered going into one level at
 * its time and the order the gold each carried out. So the page's words are the game's to name (race.words, its labels;
 * race.says, its sentences, each given what the page knows), Peloton's where it names none; its courses may be a function,
 * read when they are shown, since what people make comes and goes; race.makers(course) names who made the course, whose the
 * diamonds are; race.fieldFor(course) says how many it holds at once, where that is fewer; and cfg.goes(m, watch, go) lets
 * it ask something first, a kind of character, say.
 *
 *   GameCup.make({ game, title, lobby, theme, size, sizes, goes, race: { courses, lengths, minutes(course, length), field, fieldFor, words, says, makers } })
 *     → { open(name, opts), list(), make({ course }), close(), refresh(), state() }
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
  /* a race cup's rounds: one race while the field fits it, else heats that halve it until it does (F riders a race) */
  function raceRounds(n, F) { return n <= F ? 1 : 1 + Math.ceil(Math.log2(n / F)); }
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
    /* the entry, a player, in pounds ('entry £2 a player'); the first cups said it in credits ('entry 2 credits a
       player'), read the same, a credit a pound */
    T.entry = Math.max(0, Math.min(1000, +((/entry\s+£\s*(\d+(?:\.\d{1,2})?)/.exec(s) || /entry\s+(\d+(?:\.\d+)?)\s+credits?/.exec(s) || [])[1] || 0)));
    var tk = /·\s*ticket\s+(\d{4}-\d\d-\d\dT[\d:.]+Z)/.exec(s); T.ticket = tk ? tk[1] : '';   // the cup ticket its making spent
    var w = /weights\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(s);
    T.weights = w ? w.slice(1, 5).map(Number) : [70, 15, 10, 5];   // players, bringers, makers, beach
    var cb = /closes\s+(\d+)\s*min before/.exec(s);
    T.margin = cb ? Math.min(60, +cb[1]) * MIN : CLOSE_BEFORE;
    /* A RACE: every match a race of every rider in it, each a team of one; F riders a race, an even number from 2 to 20;
       'on <course> [<length>]' the course the game rides, its own words */
    var rc = /·\s*race of up to\s+(\d+)\s+riders?\b/.exec(s);
    if (rc) {
      T.race = true; T.size = 1;
      T.field = Math.max(2, Math.min(20, +rc[1] || 12)); T.field -= T.field % 2;
      var on = /·\s*on\s+([a-z][a-z0-9-]{0,23})(?:\s+([a-z][a-z0-9-]{0,15}))?\s*(?:·|$)/.exec(s);
      T.course = on ? on[1] : ''; T.length = on && on[2] ? on[2] : '';
    }
    var rounds = T.race ? function (n) { return raceRounds(n, T.field); } : roundsFor;
    /* THE DEADLINE for a cup of n teams: its first round, the final less (R − 1) rounds, less the margin. A new team may
       enter while the first round its entry would make is still ahead; the draw closes at the deadline of the teams in */
    T.deadline = function (n) { return T.final - (rounds(n) - 1) * T.slot - T.margin; };
    T.close = T.deadline(2);   // where no team stands yet, the latest anything can close
    return T;
  }
  /* ---------- the registers: the keeper's, cups:<game>, and the open one, cups:<game>:open, anyone adds a cup to ---------- */
  /* every terms line a register holds, however deep the beach has nested it: the keeper's lines at its digits, the open
     register's entries {_: the terms line, 1: 'cup', 3: when, 4: who made it}, earliest first */
  /* SHA-256, small and synchronous: a made cup's terms carry the hash of a key kept on the phone that made it (its
     maker's lock), and a change shows that key and sets the next, so only that phone changes the cup */
  var SHA_K = [], SHA_H = [];
  (function () {
    var n = 2, c = 0, prime = function (x) { for (var f = 2; f * f <= x; f++) if (x % f === 0) return false; return true; };
    while (c < 64) { if (prime(n)) { if (c < 8) SHA_H[c] = (Math.pow(n, 1 / 2) * 4294967296) | 0; SHA_K[c] = (Math.pow(n, 1 / 3) * 4294967296) | 0; c++; } n++; }
  })();
  function sha256(text) {
    var rr = function (v, a) { return (v >>> a) | (v << (32 - a)); };
    var s = String(text), w = [], i, j, bits = s.length * 8, H = SHA_H.slice(0), out = '';
    s += '\x80'; while (s.length % 64 - 56) s += '\x00';
    for (i = 0; i < s.length; i++) w[i >> 2] |= (s.charCodeAt(i) & 255) << ((3 - i % 4) * 8);
    w.push((bits / 4294967296) | 0, bits | 0);
    for (j = 0; j < w.length; j += 16) {
      var W = w.slice(j, j + 16), a = H.slice(0);
      for (i = 0; i < 64; i++) {
        if (i >= 16) { var x = W[i - 15], y = W[i - 2]; W[i] = (W[i - 16] + (rr(x, 7) ^ rr(x, 18) ^ (x >>> 3)) + W[i - 7] + (rr(y, 17) ^ rr(y, 19) ^ (y >>> 10))) | 0; }
        var e = a[4], b = a[0];
        var t1 = (a[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & a[5]) ^ (~e & a[6])) + SHA_K[i] + W[i]) | 0;
        var t2 = ((rr(b, 2) ^ rr(b, 13) ^ rr(b, 22)) + ((b & a[1]) ^ (b & a[2]) ^ (a[1] & a[2]))) | 0;
        a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]];
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + a[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j >= 0; j--) { var v = (H[i] >>> (j * 8)) & 255; out += (v < 16 ? '0' : '') + v.toString(16); }
    return out;
  }

  /* the keeper's register: a cup a line at a digit, or '<name> · off', which calls that name's cup off, made or kept */
  function registerOf(b) {
    var out = [];
    (function walk(n, path) {
      if (!n || typeof n !== 'object') return;
      Object.keys(n).forEach(function (k) {
        if (!/^[1-9_]$/.test(k)) return;
        var v = n[k], line = typeof v === 'string' ? (k === '_' ? '' : v) : v && typeof v._ === 'string' ? v._ : '';
        var T = line ? parseTerms(line) : null, off = !T && line ? /^\s*([a-z0-9][a-z0-9-]{0,31})\s*·\s*off\b/.exec(line) : null;
        if (T) { T.pos = path + k; T.at = 0; out.push(T); }   // pos, its place: T.slot is the minutes between rounds
        else if (off) out.push({ name: off[1], title: off[1], off: true, pos: path + k, at: 0 });
        else if (v && typeof v === 'object') walk(v, path + (k === '_' ? '0' : k));
      });
    })(b, '');
    out.sort(function (a, c) { return a.pos < c.pos ? -1 : 1; });
    return out;
  }
  /* the open register's entries, earliest first: {_: terms, 1: 'cup', 2: the maker's lock, 3: when, 4: who, 8: the key a
     change shows}, or {_: '<name> · called off', 1: 'off', 3, 4, 8} */
  function openEntries(b) {
    var out = [];
    (function walk(n, path) {
      if (!n || typeof n !== 'object') return;
      Object.keys(n).forEach(function (k) {
        if (!/^[1-9_]$/.test(k)) return;
        var v = n[k]; if (!v || typeof v !== 'object') return;
        var kind = v['1'], words = typeof v._ === 'string' ? v._ : '';
        if (kind === 'cup' || kind === 'off') {
          var T = kind === 'cup' ? parseTerms(words) : null, at = Date.parse(v['3']) || 0;
          var name = T ? T.name : ((/^\s*([a-z0-9][a-z0-9-]{0,31})\s*·/.exec(words) || [])[1] || '');
          if (T) T.at = at;
          if (name) out.push({ kind: kind === 'cup' ? 'terms' : 'off', name: name, T: T, lock: String(v['2'] || ''), key: String(v['8'] || ''), at: at, by: String(v['4'] || ''), pos: path + k });
        } else walk(v, path + (k === '_' ? '0' : k));
      });
    })(b, '');
    out.sort(function (a, c) { return a.at - c.at || (a.pos < c.pos ? -1 : 1); });
    return out;
  }
  /* a made cup's final stands from 15 minutes to 60 days after it was made or changed (a minute or two for clocks) */
  function sane(T) { return T.at > 0 && T.final - T.at >= MADE_LEAD - 2 * MIN && T.final - T.at <= MADE_AHEAD + 24 * 60 * MIN; }
  /* A MADE CUP'S CHAIN: its first terms make it, under its maker's lock; a later line counts only if it shows the key
     whose hash the lock is, and then sets the next lock: new terms change the cup, 'off' calls it off. gate(T, e) may
     refuse one (the log's: none once the draw is made). A cup made before the lock (8 December) cannot be changed */
  function chainOf(es, gate) {
    var T = null, lock = '';
    for (var i = 0; i < es.length; i++) {
      var e = es[i];
      if (!T) { if (e.kind !== 'terms' || !e.T || !sane(e.T)) return null; T = e.T; T.made = e.at; T.by = e.by; lock = e.lock; continue; }
      if (!lock || !e.key || sha256(e.key) !== lock || (gate && !gate(T, e))) continue;
      if (e.kind === 'off') { T.off = e.at; break; }
      if (!e.T || e.T.name !== T.name || !sane(e.T)) continue;
      e.T.made = T.made; e.T.by = T.by; e.T.changed = e.at; T = e.T; lock = e.lock;
    }
    T.lock = lock;
    return T;
  }
  /* a game's cups: the keeper's first (a line '<name> · off' calls a name off), then the open register's, the first
     entry for a name making it and its maker's later ones changing it */
  function cupsFrom(keeper, open) {
    var seen = {}, out = [], chains = {}, order = [];
    registerOf(keeper).forEach(function (T) { if (seen[T.name]) return; seen[T.name] = 1; if (!T.off) out.push(T); });
    openEntries(open).forEach(function (e) {
      if (seen[e.name]) return;
      if (!chains[e.name]) { if (e.kind !== 'terms') return; chains[e.name] = []; order.push(e.name); }
      chains[e.name].push(e);
    });
    order.forEach(function (nm) { var T = chainOf(chains[nm]); if (T && !T.off) out.push(T); });
    return out;
  }
  function keeperTerms(b, name) { return registerOf(b).filter(function (T) { return T.name === name; })[0] || null; }
  /* a cup made on the page: its log's terms lines from the first, chained by its maker's lock; a change or a calling off
     counts only before the draw */
  function madeTerms(lines, name) {
    var es = [];
    (lines || []).forEach(function (l) {
      if (l.kind !== 'terms' && l.kind !== 'off') return;
      if (!es.length && l.kind !== 'terms') return;
      var T = l.kind === 'terms' ? parseTerms(l.words) : null;
      if (T) { if (T.name !== name) T = null; else T.at = l.at; }
      es.push({ kind: l.kind, T: T, lock: l.team, key: l.detail, at: l.at, by: l.name });
    });
    if (!es.length) return null;
    return chainOf(es, function (T, e) { return !fold(T, lines.filter(function (x) { return x.at <= e.at; }), '', e.at).closed; });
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
        if (typeof v['1'] === 'string' && typeof v['3'] === 'string' && /^(team|join|leave|result|terms|off)$/.test(v['1'])) {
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
    if (T.race) return raceFold(out, lines, t);   // a race cup: its rounds are races of every rider in them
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
    if (T.race) return raceWinnings(T, teamCount);   // a race cup's money is by place in its final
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
    if (S && S.race) return settleRace(T, S);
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

  /* ---------- A RACE CUP: its rounds, its places and its money ---------- */
  /* a race's name by its distance from the final: the first round of several is heats, then quarter- and semi-finals */
  function raceName(r, R, i, k) {
    var base = r === R ? (R === 1 ? 'The race' : 'Final') : r === 1 ? 'Heat' : R - r === 1 ? 'Semi-final' : R - r === 2 ? 'Quarter-final' : 'Round ' + r;
    return base + (k > 1 ? ' ' + (i + 1) : '');
  }
  /* THE ROUNDS of a race cup, from its riders in the order they entered: round r of R holds 2^(R − r) races, the first
     round's riders dealt across its heats in turn (the earliest entrants one to a heat), and each later race holds the first
     half of each of the two races that feed it. A race's result is the order it finished in, written by its host: the
     first result line from a minute before its time that names one of its riders as the winner stands, and for a heat
     only one written before the next round's time; a heat with no result by then sends nobody on. A rider missing from
     the order did not ride. The champion is the final's winner. */
  function raceFold(out, lines, t) {
    var T = out.terms, teams = out.teams, N = teams.length, F = T.field, R = raceRounds(N, F), i, r;
    out.race = true; out.R = R; out.W = 1;
    out.nextBy = N < T.max ? T.deadline(N + 1) : null;
    out.times = []; for (r = 1; r <= R; r++) out.times.push(T.final - (R - r) * T.slot);
    out.enough = N >= 2;
    var byCode = {}; teams.forEach(function (x) { byCode[x.code] = x; });
    var results = {};
    lines.forEach(function (l) { if (l.kind === 'result' && l.match) (results[l.match] = results[l.match] || []).push(l); });
    var prev = null;
    for (r = 1; r <= R; r++) {
      var k = Math.pow(2, R - r), ms = [];
      for (i = 0; i < k; i++) {
        var riders = [], known = true, j;
        if (r === 1) { for (j = i; j < N; j += k) riders.push(teams[j]); }
        else {
          [prev[2 * i], prev[2 * i + 1]].forEach(function (f) { if (!f) return; riders = riders.concat(f.through); if (!f.settled) known = false; });
          if (!out.closed) known = false;
        }
        var code = T.name + '-r' + r + 'm' + (i + 1), next = r < R ? out.times[r] : Infinity;
        var m = { code: code, round: r, index: i, name: raceName(r, R, i, k), time: out.times[r - 1], riders: riders, known: known, race: true,
          order: null, winner: null, score: '', through: [], settled: false, live: false };
        var ids = {}; riders.forEach(function (x) { ids[x.code] = x; });
        var res = (results[code] || []).filter(function (l) { return l.at >= m.time - MIN && l.at < next - MIN && ids[l.team]; })
          .map(function (l) {
            var seen = {}, ord = String(l.detail || '').split(/[\s,]+/).filter(function (c) { if (!ids[c] || seen[c]) return false; seen[c] = 1; return true; });
            return ord[0] === l.team ? { l: l, ord: ord } : null;
          }).filter(Boolean)[0];
        if (out.closed && known && res) {
          m.order = res.ord.map(function (c) { return ids[c]; }); m.winner = m.order[0]; m.score = res.l.words || '';
          m.through = r < R ? m.order.slice(0, Math.ceil(riders.length / 2)) : [];
          m.settled = true;
        } else if (out.closed && r < R && t >= next - MIN) m.settled = true;   // not ridden by the next round: nobody goes on
        m.live = out.closed && known && !m.order && riders.length > 0 && t >= m.time && t < next;
        ms.push(m);
      }
      out.rounds.push({ r: r, name: raceName(r, R, 0, 1) + (k > 1 ? 's' : ''), time: out.times[r - 1], matches: ms });
      prev = ms;
    }
    var fin = out.rounds[R - 1].matches[0];
    out.final = fin;
    if (fin.winner) out.champion = fin.winner;
    var mine = out.mine;
    out.place = 0;
    if (mine) out.rounds.forEach(function (rd) { rd.matches.forEach(function (m) {
      if (m.riders.indexOf(mine) < 0) return;
      if (!m.order) { if (out.closed && out.enough && !out.next && m.known) out.next = m; return; }
      if (rd.r === R) { out.place = m.order.indexOf(mine) + 1; out.placedIn = m; }
      else if (m.through.indexOf(mine) < 0) out.out = m;
    }); });
    return out;
  }
  /* THE MONEY of a race cup: the players' part of n riders' entries, shared by place in the final as the knockout of n
     teams would share it in its finals (the TRONIC rule read for a race): the winner 2, second 1, third and fourth a half
     each, fifth to eighth a quarter each, … as far as the finals of that knockout reach (the last half of its rounds) and
     no further than the race holds. value(p) is place p's share in units; at(p) in pounds */
  function raceWinnings(T, n) {
    var W = T.weights, sumW = W.reduce(function (a, b) { return a + b; }, 0) || 1;
    var pot = n * T.entry, players = pot * W[0] / sumW;
    var F2 = Math.max(1, Math.ceil(roundsFor(n) / 2)), paid = Math.max(1, Math.min(Math.pow(2, F2), Math.max(1, n), T.field || n));
    var value = function (p) { return p < 1 || p > paid ? 0 : p === 1 ? 2 : 1 / Math.pow(2, Math.ceil(Math.log2(p)) - 1); };
    var units = 0; for (var p = 1; p <= paid; p++) units += value(p);
    var u = units ? players / units : 0;
    return { race: true, R: raceRounds(n, T.field), pot: pot, players: players, paid: paid, u: u, value: value,
      columns: { players: players, bringers: pot * W[1] / sumW, makers: pot * W[2] / sumW, beach: pot * W[3] / sumW },
      at: function (q) { return value(q) * u; } };
  }
  /* THE SETTLEMENT of a race cup, once its final is ridden: each place's prize, the places paid no more than rode it, the
     unit fixed so that the prizes add up exactly to the players' part */
  function settleRace(T, S) {
    var fin = S && S.final; if (!fin || !fin.order || !fin.order.length) return null;
    var W = raceWinnings(T, S.teams.length), paid = Math.min(W.paid, fin.order.length), units = {}, total = 0, prize = {};
    fin.order.forEach(function (tm, q) { if (q < paid) { units[tm.code] = W.value(q + 1); total += units[tm.code]; } });
    var u = total ? W.players / total : 0;
    Object.keys(units).forEach(function (c) { prize[c] = units[c] * u; });
    return { u: u, prize: prize, units: units, players: W.players, paid: paid };
  }

  /* ---------- the page ---------- */
  var CSS = [
    /* the lobby's own colours as the page's defaults, so a game that names no theme still gets a solid page (19 Dec 2026,
       lane octopus-carry.1: Octopus and Carry took cups with none, and the page drew see-through); a theme overrides them */
    '.cup{--lb-bg:rgba(11,17,32,.97);--lb-ink:#eef2fb;--lb-mute:#a9b6d6;--lb-line:rgba(169,182,214,.24);--lb-chip:rgba(255,255,255,.06);--lb-accent:#ffcf7a;--lb-on:#1d1404;--lb-disp:"Josefin Sans",Inter,system-ui,sans-serif;--lb-font:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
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
    '.cup-form input[type=datetime-local]{color-scheme:dark}',
    '.cup-when{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin-top:5px}',
    '.cup-when b{font:600 24px/1.1 var(--lb-disp);color:var(--lb-accent)}',
    '.cup-when span{font-size:13px;color:var(--lb-mute)}'
  ].join('\n');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hhmm(ms) { try { return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { return new Date(ms).toISOString().slice(11, 16); } }
  function dayOf(ms) { try { return new Date(ms).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } }
  function inWords(ms) { var m = Math.round(ms / MIN); if (m <= 0) return 'now'; if (m < 60) return 'in ' + m + ' min'; var h = Math.floor(m / 60); return 'in ' + h + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20) || 'team'; }
  function gbp(v) { v = Math.round((+v || 0) * 100) / 100; return '£' + (v % 1 ? v.toFixed(2) : String(v)); }   // a sum in pounds: what a ticket costs
  /* what is won, in points: the four symbols (David's NAMES at experience-points 1.1128), a hundred a player in the place of
     the entry, in whole ones that add up exactly, the odd ones to the largest parts left over and then the higher place */
  var A_PLAYER = 100, STAR = '★', HEART = '♥', DIAMOND = '◆', WAVE = '≈';
  function inPoints(T) { return Object.assign({}, T, { entry: A_PLAYER }); }
  function count(v) { return String(Math.round(+v || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function stars(v) { return STAR + ' ' + count(v); }
  function whole(prize, total) {
    var out = {}, left = Math.round(total), over = Object.keys(prize).sort(function (a, b) { return prize[b] - prize[a]; }).map(function (k, i) { out[k] = Math.floor(prize[k] + 1e-9); left -= out[k]; return [prize[k] - out[k], i, k]; });
    over.sort(function (a, b) { return Math.abs(b[0] - a[0]) > 1e-9 ? b[0] - a[0] : a[1] - b[1]; }).forEach(function (o) { if (left > 0) { out[o[2]]++; left--; } });
    return out;
  }
  function fourth(T, i) { var W = T.weights, all = W[0] + W[1] + W[2] + W[3]; return count(A_PLAYER * W[i] / all); }   // of one player's hundred
  var BIRDS = ['Herons', 'Wrens', 'Finches', 'Kites', 'Rooks', 'Swifts', 'Terns', 'Owls', 'Cranes', 'Larks', 'Plovers', 'Curlews', 'Dunlins', 'Merlins', 'Ravens', 'Swallows'];

  function make(cfg) {
    cfg = cfg || {};
    var GAME = String(cfg.game || 'game'), L = cfg.lobby, TITLE = cfg.title || GAME;
    /* a game whose round is a race makes race cups: its courses and lengths, how long each race runs, how many a race */
    var RACE = cfg.race ? { get courses() { var c = typeof cfg.race.courses === 'function' ? cfg.race.courses() : cfg.race.courses; return c || []; }, lengths: cfg.race.lengths || [], field: Math.max(2, Math.min(20, +cfg.race.field || 12)),
      minutes: typeof cfg.race.minutes === 'function' ? cfg.race.minutes : function () { return 8; } } : null;
    /* what the page calls a race and who is in it: the game's own words, a rider's where it has none; and its sentences */
    var RW = Object.assign({ one: 'rider', many: 'riders', a: 'a race', race: 'race', races: 'races', the: 'The race', go: '▶ Ride', done: 'ridden', undone: 'not ridden', rode: 'rode', missed: 'You didn’t ride', course: 'The course', length: 'Its length', each: ' a rider', first: 'Be the first rider', leave: 'Leave the race', short: 'Not enough riders', off: 'the cup isn’t ridden' }, (cfg.race && cfg.race.words) || {});
    var says = function (k, x, dflt) { var f = cfg.race && cfg.race.says && cfg.race.says[k]; return f ? (typeof f === 'function' ? f(x) : f) : dflt; };
    var fieldOf = function (c) { var f = cfg.race && cfg.race.fieldFor ? +cfg.race.fieldFor(c) : 0; f = f > 1 ? Math.min(RACE.field, f) : RACE.field; return f - f % 2; };   // fewer at once where the course holds fewer
    var called = function (n) { return n === 'The race' ? RW.the : n; };   // a race of one round, in the game's own word
    var madeBy = function (T) { var f = cfg.race && cfg.race.makers, m = f && T && T.course ? f(T.course) : null; return Array.isArray(m) ? m.filter(Boolean) : []; };
    var C = { name: '', T: null, lines: [], read: 0, state: null, failed: '', creating: false, joinTo: '', from: '', words: false, more: false, busy: false, open: false,
      view: 'cup', cups: null, mk: null, made: '', sug: '', focus: '', html: '', painted: '', keeper: null, keeperRead: false, ask: null };   // view: a cup, the list of cups, or a new cup; ask: a ticket asked for
    var QS = (function () { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    if (!document.getElementById('cup-style')) { var st = document.createElement('style'); st.id = 'cup-style'; st.textContent = CSS; document.head.appendChild(st); }
    var el = document.createElement('div'); el.className = 'cup cup-off'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The cup');
    if (cfg.theme) Object.keys(cfg.theme).forEach(function (k) { el.style.setProperty(k, cfg.theme[k]); });
    document.body.appendChild(el);
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { el.addEventListener(t, function (e) { if (e.target && e.target.tagName === 'INPUT') e.stopPropagation(); }); });
    el.addEventListener('input', function (e) {   // another time for the final, as the picker is turned
      if (C.mk && e.target && e.target.getAttribute && e.target.getAttribute('data-i') === 'final') { C.mk.final = e.target.value; draw(); }
    });
    el.addEventListener('keydown', function (e) {   // Enter in a name: the team's creates it, the cup's makes it
      var k = e.key === 'Enter' && e.target && e.target.getAttribute ? e.target.getAttribute('data-i') : '';
      if (k === 'team') { e.preventDefault(); create(e.target.value); } else if (k === 'title') { e.preventDefault(); makeCup(); }
    });
    var myName = function () { return (L && L.name && L.name()) || 'Player'; };
    var float = function (t, ms) { if (L && L.float) L.float(t, ms); };

    /* ---------- THE TICKETS (games/ticket.js; ways:tickets 2.17): a cup ticket to make a cup, where the game's law
       names one; an entry ticket to enter, where the cup's entry is above £0. Complimentary while the beach's money is
       a test, one tap; once it is real, its page. Nothing is asked where nothing is set, or the engine cannot be read ---------- */
    var GT = function () { return root.GameTicket || null; };
    if (cfg.ticket !== false && typeof document !== 'undefined' && !GT() && !document.getElementById('lb-ticket-js')) {
      try { var tks = document.createElement('script'); tks.id = 'lb-ticket-js'; tks.src = '/games/ticket.js'; tks.async = true; document.head.appendChild(tks); } catch (e) { /* no gate here */ }
    }
    function whenTicket() {
      if (GT() || cfg.ticket === false) return Promise.resolve(GT());
      return new Promise(function (ok) { var t0 = Date.now(); (function look() { if (GT()) { ok(GT()); return; } if (Date.now() - t0 > 3000) { ok(null); return; } setTimeout(look, 100); })(); });
    }
    /* ENTERING: Create a team and Join a team ask an entry ticket where the cup's entry is above £0 */
    function entryGate(then) {
      var T = C.T; if (!T || !(T.entry > 0) || cfg.ticket === false) { then(); return; }
      C.busy = true; draw();
      whenTicket().then(function (G) {
        var who = G ? G.holder(myName()) : '';
        if (!G || !who) { C.busy = false; then(); return; }
        return G.check({ game: GAME, name: who, kind: 'entry', cup: C.name, price: Math.round(T.entry * 100) }).then(function (k) {
          C.busy = false;
          if (!k.ok || !k.gated || k.held) { then(); return; }
          C.ask = { kind: 'entry', k: k, then: then, name: who, cup: C.name }; draw();
        });
      });
    }
    /* MAKING: a cup ticket where the game's law names one; one the holder's cups have not spent is used first */
    function cupGate(then) {
      if (cfg.ticket === false) { then(''); return; }
      whenTicket().then(function (G) {
        var who = G ? G.holder(myName()) : '';
        if (!G || !who) { then(''); return; }
        return Promise.all([G.check({ game: GAME, name: who, kind: 'cup' }), C.cups ? null : readList()]).then(function (r) {
          var k = r[0];
          if (!k.ok || !k.gated) { then(''); return; }
          var spent = {}; (C.cups || []).forEach(function (T) { if (T.ticket) spent[T.ticket] = 1; });
          var free = (k.tickets || []).filter(function (t) { return t.landed && !spent[t.landed]; })[0];
          if (free) { then(free.landed); return; }
          C.ask = { kind: 'cup', k: k, then: then, name: who }; C.busy = false; draw();
        });
      });
    }
    function takeTicket() {
      var A = C.ask, G = GT(); if (!A || !G || C.busy) return;
      if (!A.k.free) { try { window.open(A.k.door, '_blank', 'noopener'); } catch (e) { float('Its page: ' + A.k.door, 8000); } C.ask = null; draw(); return; }
      C.busy = true; draw();
      var until = A.kind === 'entry' && C.T ? new Date(C.T.final + 24 * 60 * MIN).toISOString().slice(0, 10) : '';
      G.take({ game: GAME, name: A.name, kind: A.kind, cup: A.cup || '', until: until }).then(function (r) {
        C.busy = false;
        if (!r.ok) { float('The ticket didn’t land: ' + (r.error || 'try again'), 5000); draw(); return; }
        C.ask = null; draw();
        float(A.kind === 'entry' ? 'Your entry: held until the final' : 'Your cup ticket: making the cup', 3500);
        A.then(A.kind === 'cup' ? r.landed : undefined);
      });
    }
    function askHtml() {
      var A = C.ask; if (!A) return '';
      var k = A.k, pr = gbp((k.price || 0) / 100);
      return '<div class="cup-hero"><div class="k">' + (A.kind === 'entry' ? 'Entry: a ticket' : 'A cup: a ticket') + '</div><h3>' + esc(pr) + (A.kind === 'entry' ? ' a player' : ' a cup') + '</h3><p>' + (k.free ? 'free for now · ' : '') + esc(A.name) + '</p>'
        + '<div class="cup-acts"><button type="button" class="main" data-c="tk-take"' + (C.busy ? ' disabled' : '') + '>' + (C.busy ? 'Taking it…' : k.free ? 'Take it, free' : 'Get a ticket ›') + '</button><button type="button" data-c="tk-no">Not now</button></div></div>'
        + '<p class="cup-w">' + esc(A.kind === 'entry'
          ? 'A place in this cup is a ticket, its price set by the cup’s maker, held by your name here until the final. It pays for the game and the beach it runs on; what you can win is points, not money. ' + (k.free ? 'While the beach’s money is a test it is complimentary: one tap, nothing charged.' : 'Get a ticket opens its page; once you hold one, tap again.')
          : 'Making a cup of ' + TITLE + ' is a ticket, its price set by the game’s maker: it pays them for the game your cup is played with. A ticket makes one cup. ' + (k.free ? 'While the beach’s money is a test it is complimentary: one tap, nothing charged.' : 'Get a ticket opens its page; once you hold one, tap again.')) + '</p>';
    }

    /* a cup: the keeper's register (once) and its own log, whose first terms line a made cup's terms are */
    function read() {
      if (C.view !== 'cup') return readList();
      if (!C.name) return Promise.resolve();
      var name = C.name;
      return Promise.all([C.keeperRead ? null : get('cups:' + GAME), get('cup:' + GAME + ':' + name)]).then(function (r) {
        if (name !== C.name) return;
        if (!C.keeperRead) { C.keeper = keeperTerms(r[0], name); C.keeperRead = true; }
        var lines = linesOf(r[1]), T = C.keeper || madeTerms(lines, name);   // a made cup's terms read afresh: its maker may change them
        C.read = Date.now();
        if (T && T.off) { C.T = null; C.failed = (T.title || name) + ' is called off.'; draw(); return; }
        if (!T) { C.T = null; C.failed = 'No cup called ' + name + ' stands for ' + TITLE + '.'; draw(); return; }
        C.T = T; C.lines = lines; C.failed = ''; draw();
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
      entryGate(function () {
        C.creating = false;
        add({ kind: 'team', team: code, teamName: tn, name: myName(), from: C.from, words: tn + ' · ' + myName() + ' · a team for ' + T.title });
      });
    }
    /* A RACE: a rider enters on their own, a team of one under their own name, by the cup's link */
    function enter() {
      var S = C.state, T = C.T; if (!S || !T || S.closed || C.busy) return;
      if (S.mine) { float('You’re in'); return; }
      if (S.teams.length >= T.max || (S.nextBy && now() >= S.nextBy)) { float('The start list is closed', 4000); return; }
      var me = myName();
      if (S.teams.some(function (x) { return x.members.some(function (y) { return norm(y) === norm(me); }); })) { float('A ' + RW.one + ' called ' + me + ' is in already: change your name in the game’s players first', 6000); return; }
      var code = slug(me) + '-' + (10 + Math.floor(Math.random() * 90));
      entryGate(function () { add({ kind: 'team', team: code, teamName: me.slice(0, 24), name: me, from: C.from, words: me + (RW.one === 'rider' ? ' · rides in ' : ' · enters ') + T.title }); });
    }
    function join(team) {
      var S = C.state, T = C.T; if (!S || !T || !team || S.closed || C.busy) return;
      if (team.members.length >= T.size) { float(team.name + ' is full'); return; }
      entryGate(function () { add({ kind: 'join', team: team.code, name: myName(), from: C.from, words: myName() + ' · joins ' + team.name }); });
    }
    function leaveTeam() {
      var S = C.state; if (!S || !S.mine || S.closed || C.busy) return;
      add({ kind: 'leave', team: S.mine.code, name: myName(), words: myName() + ' · leaves ' + S.mine.name });
    }
    function play(m, watch) {
      if (!L || !m) return;
      if (cfg.goes) { cfg.goes(m, !!watch, function () { playNow(m, watch); }); return; }   // the game asks something first
      playNow(m, watch);
    }
    function playNow(m, watch) {
      if (m.race) {   // a race: its riders by the names they entered under, everyone else watching
        L.cupMatch({ code: m.code, cup: C.name, name: called(m.name), time: m.time, watch: !!watch, size: 1, len: C.T.len, back: function () { open(C.name); },
          race: { riders: m.riders.map(function (x) { return { code: x.code, name: x.name, names: x.members.map(norm) }; }), course: C.T.course, length: C.T.length, field: C.T.field },
          report: report });
        close();
        L.online(m.code, { keepMatch: true });
        if (L.show) L.show();
        return;
      }
      var a = m.a, b = m.b;
      L.cupMatch({ code: m.code, cup: C.name, name: m.name, time: m.time, watch: !!watch, size: C.T.size, len: C.T.len, back: function () { open(C.name); },
        a: a ? { code: a.code, name: a.name, names: a.members.map(norm) } : null, b: b ? { code: b.code, name: b.name, names: b.members.map(norm) } : null,
        report: report });
      close();
      L.online(m.code, { keepMatch: true });
      if (L.show) L.show();
    }
    /* MAKING A CUP: its name and its final, the rest from the drop-down; its terms written as the first line of its own
       log (the first append founds it, and the first line for a name stands), then its line in the open register. Its
       terms carry its maker's lock, the hash of a key kept on this phone, so this phone can change it or call it off */
    function defaultFinal() { var d = new Date(now()); d.setHours(21, 0, 0, 0); if (d.getTime() - now() < 2 * 60 * MIN) d.setDate(d.getDate() + 1); return d; }
    function localValue(d) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); }
    function dayName(d) { try { return d.toLocaleDateString('en-GB', { weekday: 'long' }); } catch (e) { return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]; } }
    function iso(ms) { return new Date(ms).toISOString(); }
    /* the final's choices, set as the form opens: soon, this evening, tomorrow evening, or another time */
    function finalChoices() {
      var t = now(), r5 = function (ms) { return Math.ceil(ms / (5 * MIN)) * 5 * MIN; };
      var today = new Date(t); today.setHours(21, 0, 0, 0); var tom = new Date(today.getTime()); tom.setDate(tom.getDate() + 1);
      var out = [{ label: 'In 30 min', ms: r5(t + 30 * MIN) }, { label: 'In 1 hour', ms: r5(t + 60 * MIN) }];
      if (today.getTime() - t >= 20 * MIN) out.push({ label: 'Today ' + hhmm(today.getTime()), ms: today.getTime() });
      out.push({ label: 'Tomorrow ' + hhmm(tom.getTime()), ms: tom.getTime() });
      return out;
    }
    function whenWords(ms) {
      var d = new Date(ms), t = new Date(now()), tm = new Date(t.getTime()); tm.setDate(tm.getDate() + 1);
      var same = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
      return (same(d, t) ? 'Today' : same(d, tm) ? 'Tomorrow' : dayOf(ms)) + ', ' + hhmm(ms);
    }
    /* the maker's keys for a cup, kept on this phone (the game's own storage), the newest last */
    var MEM = {};
    function keysOf(nm) {
      if (MEM[nm]) return MEM[nm];
      var ks = []; try { ks = JSON.parse(window.localStorage.getItem('cup.keys.' + nm) || '[]') || []; } catch (e) { ks = []; }
      return (MEM[nm] = Array.isArray(ks) ? ks : []);
    }
    function keepKey(nm, k) {
      var ks = MEM[nm] = keysOf(nm).concat(k).slice(-6);
      try { window.localStorage.setItem('cup.keys.' + nm, JSON.stringify(ks)); } catch (e) { /* kept for this visit only */ }
    }
    function keyFor(T) {   // the key this phone holds for the cup's present lock, if any
      if (!T || !T.lock) return '';
      var ks = keysOf(T.name); for (var i = ks.length - 1; i >= 0; i--) if (sha256(ks[i]) === T.lock) return ks[i];
      return '';
    }
    function newKey() {
      var a = new Uint8Array(16), s = '', i;
      try { window.crypto.getRandomValues(a); } catch (e) { for (i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256); }
      for (i = 0; i < 16; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16);
      return s;
    }
    function formValues() {
      var ti = el.querySelector('[data-i=title]'), fi = el.querySelector('[data-i=final]');
      var title = String(ti ? ti.value : C.mk.title).replace(/[<>·|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32);
      if (!title) { float('Your cup needs a name'); return null; }
      var fin = Date.parse(C.mk.other && fi ? fi.value : C.mk.final);   // the day and time as the phone tells it, its own zone
      if (isNaN(fin)) { float('When is the final?'); return null; }
      fin = Math.round(fin / MIN) * MIN;
      if (fin - now() < MADE_LEAD) { float('The final needs to be at least 15 minutes ahead', 4000); return null; }
      if (fin - now() > MADE_AHEAD) { float('The final needs to be within 60 days', 4000); return null; }
      return { title: title, fin: fin };
    }
    function termsLine(nm, title, fin, mk, ticket) {
      var race = mk.race ? ' · race of up to ' + mk.field + ' riders' + (mk.course ? ' · on ' + mk.course + (mk.length ? ' ' + mk.length : '') : '') : '';
      return nm + ' · ' + title + ' · final ' + iso(fin).replace(/\.\d+Z$/, 'Z') + race + ' · ' + mk.size + ' a side · ' + mk.len + ' min matches · every ' + mk.slot + ' min · entry ' + gbp(mk.entry) + ' a player · weights 70 15 10 5' + (ticket ? ' · ticket ' + ticket : '');
    }
    /* a race cup's race length, from the game's own word for its course, rounded up, a minute to spare */
    function raceLen(mk) { var m = 8; try { m = +RACE.minutes(mk.course, mk.length) || 8; } catch (e) { m = 8; } return Math.max(2, Math.min(10, Math.ceil(m) + 1)); }
    function makeCup() {
      if (C.busy || !C.mk) return;
      var v = formValues(); if (!v) return;
      C.busy = true; draw();
      cupGate(function (ticket) { C.busy = false; makeNow(v, ticket || ''); });
    }
    function makeNow(v, ticket) {
      if (C.busy || !C.mk) return;
      var title = v.title, fin = v.fin;
      var base = cupSlug(title), taken = {}, names = [base], k;
      (C.cups || []).forEach(function (T) { taken[T.name] = 1; });
      for (k = 2; k <= 6; k++) names.push(base.slice(0, 21).replace(/-+$/, '') + '-' + k);
      names = names.filter(function (n) { return !taken[n]; });
      var at = iso(now()), me = myName(), mk = C.mk, key = newKey(), lock = sha256(key);
      C.busy = true; draw();
      (function tryName(i) {
        var nm = names[i] || base.slice(0, 19).replace(/-+$/, '') + '-' + (100 + Math.floor(Math.random() * 900));
        if (i > 9) throw new Error('no free name');
        return get('cup:' + GAME + ':' + nm).then(function (b) {
          if (b) return tryName(i + 1);   // a cup stands under that name already
          var line = termsLine(nm, title, fin, mk, ticket);
          var T = parseTerms(line); if (!T || T.name !== nm || T.final !== fin) throw new Error('its terms did not read back');
          keepKey(nm, key);   // kept before it is written, so this phone can always change what it made
          return post({ block: 'cup:' + GAME + ':' + nm, append: true, content: { _: line, 1: 'terms', 2: lock, 3: at, 4: me } }).then(function (r) {
            if (!r.ok) throw new Error(r.error || r.status);
            return get('cup:' + GAME + ':' + nm).then(function (b2) {
              var M = madeTerms(linesOf(b2), nm);
              if (!M || M.line !== line) return tryName(i + 1);   // made a moment before by someone else: the next name
              var entry = { block: 'cups:' + GAME + ':open', append: true, content: { _: line, 1: 'cup', 2: lock, 3: at, 4: me } };
              post(entry).then(function (x) { if (!x.ok) return post(entry); });   // listed: a miss costs only the listing
              C.busy = false; C.made = nm; C.cups = null;
              open(nm);
              float(title + ' is made: share its link', 4000);
            });
          });
        });
      })(0).catch(function (e) { C.busy = false; float('That didn’t go through: ' + ((e && e.message) || e) + '. Try again.', 5000); draw(); });
    }
    /* CHANGING A CUP, on the phone that made it, until the draw: new terms under the same name, or calling it off; each
       shows the key of the present lock and sets the next. A change may not leave a team that is in out of time */
    function changeView() {
      var T = C.T; if (!T || !keyFor(T)) return;
      C.mk = { title: T.title, final: localValue(new Date(T.final)), size: T.size, len: T.len, slot: T.slot / MIN, entry: T.entry, edit: T.name, other: false, sure: false, choices: finalChoices() };
      if (T.race) { C.mk.race = true; C.mk.field = T.field; C.mk.course = T.course; C.mk.length = T.length; }
      C.view = 'make'; C.more = false; C.busy = false; C.focus = '';
      reveal();
    }
    function saveChange() {
      var T = C.T, mk = C.mk; if (!T || !mk || !mk.edit || C.busy) return;
      var k = keyFor(T); if (!k) { float('Only the phone that made this cup can change it', 4000); return; }
      var v = formValues(); if (!v) return;
      var line = termsLine(T.name, v.title, v.fin, mk, T.ticket), N = parseTerms(line); if (!N) return;
      var S = fold(T, C.lines, '', now()), S2 = fold(N, C.lines, '', now());
      if (S.closed) { float('The draw is made: the cup can’t change now', 4000); return; }
      if (S2.teams.length < S.teams.length || S2.close - now() < 2 * MIN) { float('Too soon for the teams already in: choose a later final', 4500); return; }
      var k2 = newKey(), lock2 = sha256(k2), at = iso(now()), me = myName();
      keepKey(T.name, k2);
      C.busy = true; draw();
      post({ block: 'cup:' + GAME + ':' + T.name, append: true, content: { _: line, 1: 'terms', 2: lock2, 3: at, 4: me, 8: k } }).then(function (r) {
        if (!r.ok) throw new Error(r.error || r.status);
        var ix = { block: 'cups:' + GAME + ':open', append: true, content: { _: line, 1: 'cup', 2: lock2, 3: at, 4: me, 8: k } };
        post(ix).then(function (x) { if (!x.ok) return post(ix); });
        C.busy = false; C.cups = null; open(T.name);
        float('Changed: the final ' + whenWords(v.fin), 4000);
      }).catch(function (e) { C.busy = false; float('That didn’t go through: ' + ((e && e.message) || e) + '. Try again.', 5000); draw(); });
    }
    function callOff() {
      var T = C.T, mk = C.mk; if (!T || !mk || !mk.edit || C.busy) return;
      var k = keyFor(T); if (!k) return;
      if (fold(T, C.lines, '', now()).closed) { float('The draw is made: the cup plays on', 4000); return; }
      if (!mk.sure) { mk.sure = true; draw(); return; }   // a second tap calls it off
      var at = iso(now()), me = myName(), words = T.name + ' · called off by its maker';
      C.busy = true; draw();
      post({ block: 'cup:' + GAME + ':' + T.name, append: true, content: { _: words, 1: 'off', 3: at, 4: me, 8: k } }).then(function (r) {
        if (!r.ok) throw new Error(r.error || r.status);
        var ix = { block: 'cups:' + GAME + ':open', append: true, content: { _: words, 1: 'off', 3: at, 4: me, 8: k } };
        post(ix).then(function (x) { if (!x.ok) return post(ix); });
        C.busy = false; C.cups = null; float(T.title + ' is called off', 4000); list();
      }).catch(function (e) { C.busy = false; float('That didn’t go through: ' + ((e && e.message) || e) + '. Try again.', 5000); draw(); });
    }
    function shareCup() {
      if (!C.T) return;
      share(linkFor(null), C.T.title + ' · ' + TITLE + ' · the final ' + dayOf(C.T.final) + ', ' + hhmm(C.T.final));
    }

    /* the result, written by the match's host: the winners' code and the score (or a walkover) */
    function report(match, winner, score) {
      if (!match || !winner || !C.name) return Promise.resolve(false);
      var S = C.state; if (S) { var known = false; S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) { if (m.code === match && m.winner) known = true; }); }); if (known) return Promise.resolve(true); }
      if (C.T && C.T.race) {   // a race: the order it finished in, its codes in detail and its names in words
        var nm = {}; (S ? S.teams : []).forEach(function (x) { nm[x.code] = x.name; });
        var said = String(score || '').split(/\s+/).filter(Boolean).map(function (c, i) { return (i + 1) + ' ' + (nm[c] || c); }).join(', ');
        return add({ kind: 'result', match: match, team: winner.code, detail: score, name: myName(), words: match + ' · ' + said });
      }
      return add({ kind: 'result', match: match, team: winner.code, detail: score, name: myName(), words: match + ' · ' + winner.name + ' ' + score });
    }

    /* ---------- drawing ---------- */
    function steps(at) { return '<ol class="cup-steps" aria-label="Where you are">' + ['Register', 'Link', 'Play'].map(function (s, i) { return '<li class="' + (i < at ? 'done' : i === at ? 'on' : '') + '">' + s + '</li>'; }).join('') + '</ol>'; }
    function worth(W, r) {   // the stars a match is worth, won and lost, from the least to the most
      if (!W) return '';
      var x = W.at(r);
      var range = function (v) { return Math.round(v[0]) === Math.round(v[1]) ? stars(v[0]) : stars(v[0]) + '–' + count(v[1]); };
      return '<div class="cup-money"><div class="w">win<b>' + range(x.win) + '</b></div><div>lose<b>' + range(x.lose) + '</b></div></div>';
    }
    function entryWords(T, each) { return T.entry ? gbp(T.entry) + each : 'free'; }
    function winRow(T, top, each) { return '<div class="cup-money"><div class="w">win the cup<b>' + stars(top) + '</b></div><div>entry<b>' + esc(entryWords(T, each)) + '</b></div></div>'; }
    function fourOf(W) { var c = W.columns; return '<span aria-label="' + count(c.players) + ' stars for the players, ' + count(c.bringers) + ' hearts for whoever brought them, ' + count(c.makers) + ' diamonds for the makers, ' + count(c.beach) + ' waves for the beach">' + [[STAR, c.players], [HEART, c.bringers], [DIAMOND, c.makers], [WAVE, c.beach]].map(function (x) { return x[0] + ' ' + count(x[1]); }).join(' · ') + '</span>'; }
    function pointWords(T, who, made) { return 'What is won is points, not money. Everyone who enters brings a hundred: ' + fourth(T, 0) + ' ' + STAR + ' for the ' + who + ', ' + fourth(T, 1) + ' ' + HEART + ' for whoever brought them, ' + fourth(T, 2) + ' ' + DIAMOND + ' for ' + made + ' and ' + fourth(T, 3) + ' ' + WAVE + ' for the beach. '; }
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
      if (C.T && C.T.race) return raceHtml();
      var T = C.T, h = '';
      var head = '<div class="cup-bar"><div><h2>' + esc(T ? T.title : 'A cup') + '</h2><small>' + esc(T ? T.size + ' a side · final ' + dayOf(T.final) + ', ' + hhmm(T.final) + ' · ' + TITLE : TITLE) + '</small></div><button type="button" class="cup-sm" data-c="more" aria-expanded="' + C.more + '">more ' + (C.more ? '▴' : '▾') + '</button><button type="button" class="cup-x" data-c="x" aria-label="Leave the cup’s page">×</button></div>';
      var more = C.more ? '<div class="cup-more"><button type="button" data-c="words">' + (C.words ? 'Hide the words' : 'Show the words') + '</button>' + (T ? '<button type="button" data-c="sharecup">Share the cup</button>' : '') + (C.state && C.state.mine && !C.state.closed ? '<button type="button" data-c="leave">Leave ' + esc(C.state.mine.name) + '</button>' : '') + (T && keyFor(T) && !(C.state && C.state.closed) ? '<button type="button" data-c="change">Change this cup</button>' : '') + '<button type="button" data-c="list">All cups</button><button type="button" data-c="newcup">Make a cup</button><button type="button" data-c="x">' + esc(TITLE) + ' without the cup</button></div>' : '';
      if (!T) return head + more + '<div class="cup-hero"><h3>' + esc(C.failed || 'Opening the cup…') + '</h3>' + (C.failed ? '<div class="cup-acts"><button type="button" class="main" data-c="list">All cups</button></div>' : '') + '</div>';
      var S = C.state = fold(T, C.lines, myName(), now()), t = S.now, P = inPoints(T), W = winnings(P, Math.max(2, S.teams.length)), mine = S.mine;
      var hero = '', step = 0, words = '';
      if (!S.closed) {
        step = mine ? 1 : 0;
        if (mine) {
          var space = T.size - mine.members.length;
          hero = '<div class="k">' + esc(mine.name) + '</div><h3>' + esc(mine.members.join(', ')) + '</h3><p>' + mine.members.length + ' of ' + T.size + (space ? ' · room for ' + space + ' more' : ' · your team is full') + '</p><p>Draw <b>' + hhmm(S.close) + '</b> · your first match from ' + hhmm(S.times[0]) + '</p>'
            + '<div class="cup-acts">' + (space ? '<button type="button" class="main" data-c="invite">Invite</button>' : '<button type="button" class="main" data-c="invite">Share the cup</button>') + '</div>'
            + winRow(T, W.u * 2, ' a player');
          words = 'Invite sends your team’s link: whoever opens it joins ' + mine.name + ' in one tap. At the draw your matches are set; come back here on the day.';
        } else if (C.joinTo) {
          var tj = S.teams.filter(function (x) { return x.code === C.joinTo; })[0];
          hero = tj ? '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>Join ' + esc(tj.name) + '</h3><p>' + esc(tj.members.join(', ')) + ' · ' + tj.members.length + ' of ' + T.size + '</p><div class="cup-acts"><button type="button" class="main" data-c="join" data-t="' + esc(tj.code) + '"' + (tj.members.length >= T.size ? ' disabled' : '') + '>Join</button><button type="button" data-c="create">Own team</button></div>'
            : '<h3>That team isn’t in this cup</h3><div class="cup-acts"><button type="button" class="main" data-c="create">Create a team</button></div>';
          words = 'You play as ' + myName() + ' (change it in the game’s players before you join). Join puts you in this team.';
        } else if ((C.made === C.name || keyFor(T)) && !C.creating) {   // made on this phone: share it, make your team, or change it
          hero = '<div class="k">Your cup</div><h3>' + esc(T.title) + '</h3><p>Final <b>' + esc(dayOf(T.final)) + ', ' + hhmm(T.final) + '</b> · ' + T.size + ' a side</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="sharecup">Share it</button><button type="button" data-c="create">Your team</button>' + (keyFor(T) ? '<button type="button" data-c="change">Change</button>' : '') + '</div>';
          words = 'Share sends the cup’s link: whoever opens it can make a team or join one until the draw. Make your own team too, and invite your teammates by its link. Change moves its final or its settings, or calls it off, until the draw.';
        } else {
          hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + (S.teams.length ? S.teams.length + (S.teams.length === 1 ? ' team in' : ' teams in') : 'Be the first team') + '</h3><p>' + (S.nextBy && now() < S.nextBy ? 'Enter by <b>' + hhmm(S.nextBy) + '</b> · ' : '') + 'the draw at ' + hhmm(S.close) + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="create"' + (S.nextBy && now() < S.nextBy ? '' : ' disabled') + '>Create a team</button><button type="button" data-c="joinlist"' + (S.teams.some(function (x) { return x.members.length < T.size; }) ? '' : ' disabled') + '>Join a team</button></div>'
            + winRow(T, W.u * 2, ' a player');
          words = 'Create a team and invite your teammates by its link, or join a team with room. You play as ' + myName() + '.';
        }
        if (C.creating) {
          if (!C.sug) { var taken = {}; S.teams.forEach(function (x) { taken[norm(x.name)] = 1; }); C.sug = BIRDS.filter(function (b) { return !taken[norm(b)]; })[Math.floor(Math.random() * 4)] || 'Our team'; }
          hero = '<div class="k">A new team</div><h3>Its name</h3><div class="cup-form"><input data-i="team" maxlength="24" autocomplete="off" spellcheck="false" value="' + esc(C.sug) + '" aria-label="The team’s name"><button type="button" data-c="make">Create</button></div><div class="cup-acts"><button type="button" data-c="cancel">Back</button></div>';
        }
        h += '<div class="cup-lab">Teams <em>' + T.size + ' a side' + (T.entry ? ' · ' + gbp(T.entry) + ' a player' : '') + '</em></div><div class="cup-chips">'
          + (S.teams.length ? S.teams.map(function (x) { var room = x.members.length < T.size && !mine; return '<button type="button" class="cup-chip' + (mine && mine.code === x.code ? ' mine' : room ? ' open' : '') + '" data-c="' + (room ? 'jointo' : 'none') + '" data-t="' + esc(x.code) + '">' + esc(x.name) + '<i>' + x.members.length + '/' + T.size + '</i></button>'; }).join('') : '<span class="cup-chip">none yet</span>')
          + '</div>';
        h += S.teams.length >= 2 ? bracket(S, mine) : '<div class="cup-lab">The day <em>counted back from the final</em></div><div class="cup-grid"><div class="cup-m mine"><span>Final</span><span class="s">' + hhmm(T.final) + '</span></div></div>';
      } else {
        var nx = S.next, ready = nx && nx.a && nx.b, set = settle(P, S); if (set) set.prize = whole(set.prize, set.players);
        if (S.champion && mine && S.champion.code === mine.code) { step = 2; hero = '<div class="k">' + esc(mine.name) + '</div><h3>Champions</h3><p>' + (set ? 'Yours: <b>' + stars(set.prize[mine.code]) + '</b>' : 'You won the cup.') + '</p>'; }
        else if (nx) {
          step = ready && t >= nx.time - PLAY_FROM ? 2 : 1;
          var opp = nx.a && mine && nx.a.code === mine.code ? nx.b : nx.a;
          hero = '<div class="k">' + esc(mine.name + ' · ' + mine.members.join(', ')) + '</div><h3>' + esc(nx.name) + ' v ' + esc(opp ? opp.name : 'to be decided') + '</h3><p><b>' + hhmm(nx.time) + '</b> · ' + (t >= nx.time ? 'now' : inWords(nx.time - t)) + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="play" data-m="' + esc(nx.code) + '"' + (ready && t >= nx.time - PLAY_FROM ? '' : ' disabled') + '>▶ Play</button></div>'
            + worth(W, nx.round);
          words = 'Play opens ten minutes before the match: it takes you to the match’s room, where your team plays and everyone else watches. The match kicks off by itself at its time.';
        } else if (S.out && mine) {
          step = 2; var k = S.R - S.out.round + 1, wc = S.out.winner.code, c = reached(S, wc), last = null;
          S.rounds.forEach(function (rd) { rd.matches.forEach(function (m) { if ((m.a && m.a.code === wc) || (m.b && m.b.code === wc)) last = m; }); });
          var still = !S.champion && last && !last.winner, on = still && c - 1 <= S.W;   // they play on, and a win would raise it
          var so = set ? set.prize[mine.code] || 0 : (W.depth(k) + W.bonus(c)) * W.u;   // settled, else what stands so far
          hero = '<div class="k">' + esc(mine.name) + '</div><h3>Out in the ' + esc(S.out.name.toLowerCase()) + '</h3><p>Beaten by ' + esc(S.out.winner.name)
            + (set ? ' · yours: <b>' + stars(so) + '</b>' : so >= 0.5 ? ' · yours so far <b>' + stars(so) + '</b>' + (on ? ', more as they go on' : '') : still ? ' · yours if they reach the finals' : '') + '</p>';
        } else {
          hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + (S.teams.length < 2 ? 'Not enough teams' : S.champion ? esc(S.champion.name) + ' won' : 'Registration closed') + '</h3><p>' + S.teams.length + ' teams · final <b>' + hhmm(T.final) + '</b></p>';
          words = 'Tap a match being played to watch it.';
        }
        h += bracket(S, mine);
      }
      var nT = S.teams.length ? S.teams.length + (S.teams.length === 1 ? ' team' : ' teams') : 'no teams yet';
      var pot = '<span>' + nT + ' · ' + (T.entry ? gbp(T.entry) + ' a player' : 'free') + '</span>' + (S.teams.length ? fourOf(winnings(P, S.teams.length)) : '<span></span>');
      var rules = RULES;
      var details = '<details data-d="how"><summary>How it works</summary><p>Register: create a team and send its link, or join one. There is no limit: the final never moves (' + hhmm(T.final) + '), and the rounds count back from it, ' + (T.slot / MIN) + ' minutes apart, as many as the teams need: two teams play a final, three or four semi-finals, five to eight quarter-finals, and so on, the bracket sorting each time the teams pass a power of two. The earliest teams are the top seeds. A new team can enter while the first round it would make is still ahead. On the day, open this page: your match, its time and Play. Your team plays, everyone else can watch. A match kicks off by itself at its time; a team that isn’t there five minutes later loses; a draw is played again. ' + rules + '.</p></details>'
        + '<details data-d="win"><summary>Winnings</summary><p>' + pointWords(T, 'players', 'the makers and referees') + 'The stars go in the finals, the last half of the rounds (here ' + S.W + ' of ' + S.R + '): every finals round has the same, the winners twice the finalists. A team out before the finals wins only if the team that beat it reaches them: a bonus, the most for being beaten by the winners, halving for each round they went out sooner. ' + rules + '.</p></details>';
      if (C.ask && C.ask.kind === 'entry' && C.ask.cup === C.name) return head + more + steps(step) + askHtml() + h + '<div class="cup-fill"></div>' + details + '<p class="cup-foot">' + pot + '</p>';
      return head + more + steps(step) + '<div class="cup-hero">' + hero + '</div><p class="cup-w">' + esc(words) + '</p>' + h + '<div class="cup-fill"></div>' + details + '<p class="cup-foot">' + pot + '</p>';
    }
    /* ---------- A RACE CUP'S PAGE: enter, the start list, your race on the day, and the places ---------- */
    function ordinal(n) { var v = n % 100; return n + (v >= 11 && v <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
    function courseWords(T) { return [T.course ? labelOf(RACE && RACE.courses, T.course) : '', T.length ? labelOf(RACE && RACE.lengths, T.length) : ''].filter(Boolean).join(', '); }
    function riderNames(list, max) { var n = list.map(function (x) { return x.name; }); return n.length > max ? n.slice(0, max).join(', ') + ' and ' + (n.length - max) + ' more' : n.join(', '); }
    /* the races from the final down: each a button to watch while it is ridden, its riders, and its order once ridden */
    function racesHtml(S, mine) {
      var h = '';
      for (var r = S.R; r >= 1; r--) {
        var rd = S.rounds[r - 1]; if (!rd) continue;
        var many = rd.matches.length > 1;
        h += '<div class="cup-lab">' + esc(r === S.R ? (S.R > 1 ? 'The final' : RW.the) : rd.name) + ' <em>' + hhmm(rd.time) + (many ? ' · ' + rd.matches.length + ' ' + RW.races : '') + (r < S.R ? ' · the first half of each goes on' : '') + '</em></div><div class="cup-list">';
        rd.matches.forEach(function (m) {
          var me2 = mine && m.riders.indexOf(mine) >= 0;
          var who = m.order ? m.order.slice(0, 6).map(function (x, q) { return (q + 1) + ' ' + esc(x.name); }).join(' · ') + (m.order.length > 6 ? ' …' : '')
            : !m.known ? (r === 1 ? 'the ' + RW.many + ' as they enter' : 'the first half of the ' + RW.races + ' before') : m.riders.length ? esc(riderNames(m.riders, 5)) : 'nobody';
          var st = m.order ? RW.done : m.live ? '● live' : !m.known ? '' : m.settled ? RW.undone : m.riders.length + ' ' + (m.riders.length === 1 ? RW.one : RW.many);
          h += '<button type="button" class="cup-m' + (me2 ? ' mine' : '') + (m.live ? ' live' : '') + (r === S.R ? ' final' : '') + '" data-c="watch" data-m="' + esc(m.code) + '"><span>' + (many ? '<i>' + esc(called(m.name)) + '</i> · ' : '') + who + '</span><span class="s">' + st + '</span></button>';
        });
        h += '</div>';
      }
      return h;
    }
    function raceHtml() {
      var T = C.T, S = C.state = fold(T, C.lines, myName(), now()), t = S.now, mine = S.mine, N = S.teams.length;
      var P = inPoints(T), W = raceWinnings(P, Math.max(2, N)), cw = courseWords(T), set = S.closed ? settleRace(P, S) : null, h = ''; if (set) set.prize = whole(set.prize, set.players);
      var head = '<div class="cup-bar"><div><h2>' + esc(T.title) + '</h2><small>' + esc(RW.a + ' · final ' + dayOf(T.final) + ', ' + hhmm(T.final) + (cw ? ' · ' + cw : '') + ' · ' + TITLE) + '</small></div><button type="button" class="cup-sm" data-c="more" aria-expanded="' + C.more + '">more ' + (C.more ? '▴' : '▾') + '</button><button type="button" class="cup-x" data-c="x" aria-label="Leave the cup’s page">×</button></div>';
      var more = C.more ? '<div class="cup-more"><button type="button" data-c="words">' + (C.words ? 'Hide the words' : 'Show the words') + '</button><button type="button" data-c="sharecup">Share the cup</button>' + (mine && !S.closed ? '<button type="button" data-c="leave">' + esc(RW.leave) + '</button>' : '') + (keyFor(T) && !S.closed ? '<button type="button" data-c="change">Change this cup</button>' : '') + '<button type="button" data-c="list">All cups</button><button type="button" data-c="newcup">Make a cup</button><button type="button" data-c="x">' + esc(TITLE) + ' without the cup</button></div>' : '';
      var winning = winRow(T, W.at(1), RW.each);
      var hero = '', step = 0, words = '';
      if (!S.closed) {
        step = mine ? 1 : 0;
        var open2 = !S.nextBy || now() < S.nextBy;
        if (mine) {
          hero = '<div class="k">You’re in</div><h3>' + esc(myName()) + '</h3><p>The start list closes <b>' + hhmm(S.close) + '</b> · ' + (S.R > 1 ? 'the heats ' + hhmm(S.times[0]) + ', the final ' : 'the ' + RW.race + ' ') + hhmm(T.final) + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="sharecup">Share the cup</button></div>' + winning;
          words = says('in', { T: T }, 'Share sends the cup’s link: whoever opens it can enter too, and you are the one who brought them. Come back here on the day: Ride opens ten minutes before.');
        } else if ((C.made === C.name || keyFor(T)) && !C.creating) {
          hero = '<div class="k">Your cup</div><h3>' + esc(T.title) + '</h3><p>' + RW.the + ' <b>' + esc(dayOf(T.final)) + ', ' + hhmm(T.final) + '</b>' + (cw ? ' · ' + esc(cw) : '') + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="sharecup">Share it</button><button type="button" data-c="enter"' + (open2 ? '' : ' disabled') + '>Enter</button>' + (keyFor(T) ? '<button type="button" data-c="change">Change</button>' : '') + '</div>';
          words = says('yours', { T: T }, 'Share sends the cup’s link: whoever opens it can enter until the start list closes. Enter puts you in the race too. Change moves its time or its course, or calls it off, until then.');
        } else {
          hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + (N ? N + ' ' + (N === 1 ? RW.one : RW.many) + ' in' : esc(RW.first)) + '</h3><p>' + (open2 && S.nextBy ? 'Enter by <b>' + hhmm(S.nextBy) + '</b> · ' : '') + 'the ' + RW.race + ' ' + hhmm(T.final) + '</p>'
            + '<div class="cup-acts"><button type="button" class="main" data-c="enter"' + (open2 ? '' : ' disabled') + '>Enter</button></div>' + winning;
          words = says('enter', { T: T, name: myName() }, 'Enter puts you in the race as ' + myName() + ' (change your name in the game’s players before you enter). Everyone who enters rides the same race at its time.');
        }
      } else if (!S.enough) {
        hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + esc(RW.short) + '</h3><p>' + (N === 1 ? 'One ' + RW.one + ' entered' : 'Nobody entered') + ': ' + esc(RW.off) + '.</p>';
      } else if (S.place) {
        step = 2; var pr = set ? set.prize[mine.code] || 0 : 0;
        hero = '<div class="k">' + esc(mine.name) + '</div><h3>' + (S.place === 1 ? 'You won the cup' : 'You were ' + ordinal(S.place)) + '</h3><p>' + esc(called(S.final.name)) + ' · ' + S.final.order.length + ' ' + RW.rode + (set ? (pr ? ' · yours: <b>' + stars(pr) + '</b>' : ' · outside the places with stars') : '') + '</p>';
      } else if (S.next) {
        var nx = S.next, can = t >= nx.time - PLAY_FROM;
        step = can ? 2 : 1;
        hero = '<div class="k">' + esc(mine.name) + '</div><h3>' + esc(called(nx.name)) + '</h3><p><b>' + hhmm(nx.time) + '</b> · ' + (t >= nx.time ? 'now' : inWords(nx.time - t)) + ' · ' + nx.riders.length + ' ' + RW.many + '</p>'
          + '<div class="cup-acts"><button type="button" class="main" data-c="play" data-m="' + esc(nx.code) + '"' + (can ? '' : ' disabled') + '>' + esc(RW.go) + '</button></div>' + winning;
        words = says('go', { T: T }, 'Ride opens ten minutes before the race: it takes you to the race’s room, where everyone in it rides and anyone else watches. The race starts by itself at its time.');
      } else if (S.out && mine) {
        step = 2; var q = S.out.order.indexOf(mine);
        hero = '<div class="k">' + esc(mine.name) + '</div><h3>Out in ' + esc(S.out.name.toLowerCase()) + '</h3><p>' + (q >= 0 ? ordinal(q + 1) + ' of ' + S.out.order.length : RW.one === 'rider' ? 'Not ridden' : 'Nothing carried out') + ' · the first ' + S.out.through.length + ' went on</p>';
      } else if (mine && S.final && S.final.order) {
        step = 2; hero = '<div class="k">' + esc(mine.name) + '</div><h3>' + esc(RW.missed) + '</h3><p>' + esc(S.champion ? S.champion.name + ' won' : RW.the + ' is ' + RW.done) + '</p>';
      } else {
        hero = '<div class="k">' + esc(dayOf(T.final)) + '</div><h3>' + (S.champion ? esc(S.champion.name) + ' won' : S.final && S.final.live ? RW.the + ' is on' : 'The start list is closed') + '</h3><p>' + N + ' ' + RW.many + ' · the ' + RW.race + ' <b>' + hhmm(T.final) + '</b></p>';
        words = says('watch', { T: T }, 'Tap a race being ridden to watch it.');
      }
      h += '<div class="cup-lab">' + RW.many.charAt(0).toUpperCase() + RW.many.slice(1) + ' <em>' + N + (T.entry ? ' · ' + gbp(T.entry) + RW.each : ' · free') + '</em></div><div class="cup-chips">'
        + (N ? S.teams.map(function (x) { var pr2 = set && set.prize[x.code]; return '<span class="cup-chip' + (mine && mine.code === x.code ? ' mine' : '') + '">' + esc(x.name) + (pr2 ? '<i>' + stars(pr2) + '</i>' : '') + '</span>'; }).join('') : '<span class="cup-chip">none yet</span>') + '</div>';
      h += racesHtml(S, mine);
      var paidWords = W.paid === 1 ? 'the winner alone' : 'the first ' + W.paid;
      var details = '<details data-d="how"><summary>How it works</summary><p>' + says('how', { T: T, at: hhmm(T.final), course: cw, rules: RULES }, 'Enter, and send the cup’s link to anyone you’d like to race. Everyone who enters rides one race at its time (' + hhmm(T.final) + ')' + (cw ? ', ' + esc(cw) : '') + ', each on their own phone, the rest of the field the computer’s. There is no limit: past ' + T.field + ' riders, heats come first, counted back from the race ' + (T.slot / MIN) + ' minutes a round, the first half of each heat going on, so the final is still one race. The start list closes ' + (T.margin / MIN) + ' minutes before the first race. On the day open this page: Ride opens ten minutes before, and the race starts by itself at its time. ' + RULES + '.') + '</p></details>'
        + '<details data-d="win"><summary>Winnings</summary><p>' + says('win', { T: T, n: Math.max(2, N), paid: paidWords, by: madeBy(T), rules: RULES, points: pointWords }, pointWords(T, 'riders', 'the makers') + 'The stars go by place in the final: the winner twice the second, third and fourth half the second each, the next four a quarter, and so on. With ' + Math.max(2, N) + ' riders that is ' + paidWords + (W.paid === 1 ? '' : ' places') + '. ' + RULES + '.') + '</p></details>';
      var pot = '<span>' + (N ? N + ' ' + (N === 1 ? RW.one : RW.many) : 'no ' + RW.many + ' yet') + ' · ' + (T.entry ? gbp(T.entry) + esc(RW.each) : 'free') + '</span>' + (N ? fourOf(raceWinnings(P, N)) : '<span></span>');
      if (C.ask && C.ask.kind === 'entry' && C.ask.cup === C.name) return head + more + steps(step) + askHtml() + h + '<div class="cup-fill"></div>' + details + '<p class="cup-foot">' + pot + '</p>';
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
      var details = '<details data-d="cups"><summary>How cups work</summary><p>' + (RACE
        ? says('cups', { field: RACE.field }, 'A cup is a race at a time that never moves. Make one with its name, its time and its course, then share its link: anyone can enter until the start list closes, and on the day everyone who entered rides the same race, each on their own phone; past ' + RACE.field + ' riders, heats come first. What is won is points, not money: ' + STAR + ' for the riders by where they finish, ' + HEART + ' for whoever brought them. ')
        : 'A cup is a knockout counted back from a final that never moves. Make one with its name and its final, then share its link: anyone can make a team or join one until the draw, and on the day Play takes each team to its match. What is won is points, not money: ' + STAR + ' for the players, ' + HEART + ' for whoever brought them. ') + RULES + '.</p></details>';
      return head + '<div class="cup-hero">' + hero + '</div>' + h + '<div class="cup-fill"></div>' + details;
    }
    /* A NEW CUP: its name and its final first; players a side, match length, minutes between rounds and the entry behind
       one drop-down, which says what they are */
    function makeHtml() {
      var mk = C.mk, sizes = cfg.sizes || [1, 2, 3, 4, 5], edit = !!mk.edit, fin = Date.parse(mk.final);
      var chip = function (k, v, label) { return '<button type="button" class="cup-opt" data-c="opt" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (mk[k] === v) + '">' + label + '</button>'; };
      var head = '<div class="cup-bar"><div><h2>' + (edit ? 'Change the cup' : 'A new cup') + '</h2><small>' + esc(edit && C.T ? C.T.title + ' · ' + TITLE : TITLE) + '</small></div><button type="button" class="cup-x" data-c="' + (edit ? 'back' : 'x') + '" aria-label="' + (edit ? 'Back to the cup' : 'Back to the game') + '">×</button></div>';
      var when = '<div class="cup-when"><b>' + (isNaN(fin) ? 'Choose a time' : esc(whenWords(fin))) + '</b>' + (isNaN(fin) ? '' : '<span>' + esc(inWords(fin - now())) + '</span>') + '</div>'
        + '<div class="cup-opts">' + mk.choices.map(function (c, i) { return '<button type="button" class="cup-opt" data-c="when" data-v="' + i + '" aria-pressed="' + (!mk.other && localValue(new Date(c.ms)) === mk.final) + '">' + esc(c.label) + '</button>'; }).join('')
        + '<button type="button" class="cup-opt" data-c="whenother" aria-pressed="' + !!mk.other + '">Another time</button></div>'
        + (mk.other ? '<div class="cup-form"><input data-i="final" type="datetime-local" value="' + esc(mk.final) + '" aria-label="The final’s day and time"></div>' : '');
      var hero = '<div class="k">Its name</div><div class="cup-form"><input data-i="title" type="text" maxlength="32" autocomplete="off" spellcheck="false" value="' + esc(mk.title) + '" aria-label="The cup’s name"></div>'
        + '<div class="k">Its final</div>' + when
        + '<div class="cup-acts"><button type="button" class="main" data-c="' + (edit ? 'saveit' : 'makeit') + '"' + (C.busy ? ' disabled' : '') + '>' + (C.busy ? (edit ? 'Saving…' : 'Making it…') : edit ? 'Save the change' : 'Make the cup') + '</button><button type="button" data-c="' + (edit ? 'back' : 'list') + '">Back</button></div>';
      var sets = mk.race ? raceSets(mk, chip) : '<details data-d="set"><summary>' + esc(mk.size + ' a side · ' + mk.len + ' min matches · every ' + mk.slot + ' min · ' + (mk.entry ? 'entry ' + gbp(mk.entry) : 'free entry')) + '</summary>'
        + '<div class="cup-opts"><span>Players a side</span>' + sizes.map(function (v) { return chip('size', v, v); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Each match</span>' + [2, 3, 5].map(function (v) { return chip('len', v, v + ' min'); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Rounds every</span>' + [10, 20, 30, 45].map(function (v) { return chip('slot', v, v + ' min'); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Entry, a player</span>' + [0, 1, 2, 5, 10].map(function (v) { return chip('entry', v, v ? gbp(v) : 'free'); }).join('') + '</div>'
        + '<p>The final never moves once the draw is made: the rounds count back from it, as many as the teams need, so the more teams, the earlier the first round. Share the cup’s link and anyone can make a team or join one until the draw. The phone that made the cup can change it, or call it off, until then. The entry is a ticket at the price you set here. What is won is points, not money: ' + STAR + ' for the players by how far they go, and 15 ' + HEART + ' for you for everyone who enters by your link.</p></details>';
      var off = edit ? '<div class="cup-acts"><button type="button" data-c="calloff"' + (C.busy ? ' disabled' : '') + '>' + (mk.sure ? 'Tap again to call it off' : 'Call it off') + '</button></div>' : '';
      return head + '<div class="cup-hero">' + hero + '</div>' + (C.ask && C.ask.kind === 'cup' && !edit ? askHtml() : '') + sets + off + '<div class="cup-fill"></div>';
    }
    /* a race cup's settings: the game's courses and lengths, the minutes between heats, the entry */
    function labelOf(list, v) { var f = (list || []).filter(function (x) { return x[0] === v; })[0]; return f ? f[1] : v; }
    function raceSets(mk, chip) {
      var chipS = function (k, v, label) { return '<button type="button" class="cup-opt" data-c="opts" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (mk[k] === v) + '">' + esc(label) + '</button>'; };
      var sum = [mk.course ? labelOf(RACE.courses, mk.course) : '', mk.length ? labelOf(RACE.lengths, mk.length) : '', mk.entry ? 'entry ' + gbp(mk.entry) : 'free entry'].filter(Boolean).join(' · ');
      return '<details data-d="set"><summary>' + esc(sum) + '</summary>'
        + (RACE.courses.length ? '<div class="cup-opts"><span>' + esc(RW.course) + '</span>' + RACE.courses.map(function (c) { return chipS('course', c[0], c[1]); }).join('') + '</div>' : '')
        + (RACE.lengths.length ? '<div class="cup-opts"><span>' + esc(RW.length) + '</span>' + RACE.lengths.map(function (c) { return chipS('length', c[0], c[1]); }).join('') + '</div>' : '')
        + '<div class="cup-opts"><span>Entry, a ' + RW.one + '</span>' + [0, 1, 2, 5, 10].map(function (v) { return chip('entry', v, v ? gbp(v) : 'free'); }).join('') + '</div>'
        + '<div class="cup-opts"><span>Past ' + mk.field + ' ' + RW.many + ', heats first, every</span>' + [10, 15, 20, 30].map(function (v) { return chip('slot', v, v + ' min'); }).join('') + '</div>'
        + '<p>' + says('make', { field: mk.field }, 'Every rider rides one race at the final’s time, on the course chosen here, each on their own phone. Past ' + mk.field + ' riders, heats come first, counted back from the final, the first half of each going on, so the final is still one race. The entry is a ticket at the price you set here. What is won is points, not money: ' + STAR + ' for the riders by where they finish in the final, and 15 ' + HEART + ' for you for everyone who enters by your link.') + '</p></details>';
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
      else if (a === 'joinlist') { var roomy = S && S.teams.filter(function (x) { return x.members.length < C.T.size; }); if (roomy && roomy.length === 1) { C.joinTo = roomy[0].code; draw(); } else float('Tap a team with room below'); }
      else if (a === 'jointo') { C.joinTo = b.getAttribute('data-t'); C.creating = false; draw(); }
      else if (a === 'join') { join(teamOf(b.getAttribute('data-t'))); }
      else if (a === 'leave') { C.more = false; leaveTeam(); }
      else if (a === 'invite') { share(linkFor(S && S.mine), 'Join ' + (S && S.mine ? S.mine.name : 'my team') + ' in ' + (C.T ? C.T.title : 'the cup')); }
      else if (a === 'play') { play(matchOf(b.getAttribute('data-m')), false); }
      else if (a === 'watch') { var m = matchOf(b.getAttribute('data-m'));
        if (m && m.race) { if (m.known && m.riders.length && !m.order && S.closed) play(m, !(S.mine && m.riders.indexOf(S.mine) >= 0)); }
        else if (m && m.a && m.b && !m.winner) play(m, !(S.mine && ((m.a.code === S.mine.code) || (m.b.code === S.mine.code)))); }
      else if (a === 'enter') { enter(); }
      else if (a === 'opts') { C.mk[b.getAttribute('data-k')] = b.getAttribute('data-v'); if (C.mk.race) { C.mk.len = raceLen(C.mk); if (b.getAttribute('data-k') === 'course') C.mk.field = fieldOf(C.mk.course); } draw(); }
      else if (a === 'list') { list(); }
      else if (a === 'newcup') { newCup(); }
      else if (a === 'makeit') { makeCup(); }
      else if (a === 'opt') { C.mk[b.getAttribute('data-k')] = +b.getAttribute('data-v'); draw(); }
      else if (a === 'when') { var c = C.mk.choices[+b.getAttribute('data-v')]; if (c) { C.mk.final = localValue(new Date(c.ms)); C.mk.other = false; draw(); } }
      else if (a === 'whenother') { C.mk.other = true; draw(); }
      else if (a === 'change') { changeView(); }
      else if (a === 'saveit') { saveChange(); }
      else if (a === 'calloff') { callOff(); }
      else if (a === 'back') { open(C.mk && C.mk.edit ? C.mk.edit : C.name); }
      else if (a === 'opencup') { open(b.getAttribute('data-n')); }
      else if (a === 'sharecup') { shareCup(); }
      else if (a === 'tk-take') { takeTicket(); }
      else if (a === 'tk-no') { C.ask = null; C.busy = false; draw(); }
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
      if (nm !== C.name) { C.T = null; C.lines = []; C.state = null; C.joinTo = ''; C.creating = false; C.failed = ''; C.ask = null; }
      C.name = nm; C.view = 'cup'; C.more = false; C.keeperRead = false;
      if (op.team) C.joinTo = String(op.team).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
      if (op.from) C.from = String(op.from).replace(/[^a-z0-9_\s-]/gi, '').trim().slice(0, 24);
      reveal(); read();
    }
    /* the game's cups, and a new one */
    function list() {
      C.view = 'list'; C.name = ''; C.T = null; C.lines = []; C.state = null; C.more = false; C.failed = ''; C.creating = false; C.ask = null;
      reveal(); readList();
    }
    function newCup(o) {   // o.course: the course it opens on
      var d = defaultFinal(), on = o && o.course;
      C.mk = { title: dayName(d) + ' Cup', final: localValue(d), size: cfg.size || 2, len: 3, slot: 20, entry: 1, edit: '', other: false, sure: false, choices: finalChoices() };
      if (RACE) { C.mk.race = true; C.mk.size = 1; C.mk.slot = 15; C.mk.course = on && RACE.courses.some(function (c) { return c[0] === on; }) ? on : (RACE.courses[0] || [''])[0]; C.mk.field = fieldOf(C.mk.course); C.mk.length = (RACE.lengths[0] || [''])[0]; C.mk.len = raceLen(C.mk); }
      C.view = 'make'; C.name = ''; C.T = null; C.state = null; C.more = false; C.failed = ''; C.busy = false; C.focus = 'title'; C.ask = null;
      reveal(); if (!C.cups) readList();
    }
    function close(toFront) {
      C.open = false; el.classList.add('cup-off'); clearInterval(timer);
      if (toFront) { C.name = ''; tellFrame(); if (cfg.onClose) { try { cfg.onClose(); } catch (e) { /* the game's */ } } }
    }
    if (cfg.auto !== false) { var qc = QS.get('cup'); if (qc) setTimeout(function () { open(qc, { team: QS.get('team'), from: QS.get('from') }); }, 0); }
    return { open: open, list: list, make: newCup, close: close, refresh: read, state: function () { return C.state; }, name: function () { return C.name; }, view: function () { return C.view; }, report: report, show: function () { if (C.name) open(C.name); } };
  }

  var API = { make: make, fold: fold, parseTerms: parseTerms, winnings: winnings, settle: settle, reached: reached, linesOf: linesOf, now: now, raceRounds: raceRounds, inPoints: inPoints, whole: whole,
    registerOf: registerOf, openEntries: openEntries, cupsFrom: cupsFrom, madeTerms: madeTerms, keeperTerms: keeperTerms, cupSlug: cupSlug, sha256: sha256 };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.GameCup = API;
})(typeof window !== 'undefined' ? window : this);
