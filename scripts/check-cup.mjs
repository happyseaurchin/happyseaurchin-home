#!/usr/bin/env node
/* scripts/check-cup.mjs — the cup's rules, checked (games/cup.js; lane football.1, 8 Dec 2026, thread 184):
 *   node scripts/check-cup.mjs
 * The deadlines counted back from a final that never moves; the bracket sorting at every 2^n, the earliest teams the top
 * seeds (a third team pulls the second finalist back into a semi-final); a team past its deadline refused, a player past
 * the close refused; a result written before its match's time ignored, the first good one standing; and the winnings, in
 * the finals only (the last half of the rounds) with the bonus for being beaten by a team that reached them, adding up
 * exactly to the players' part: by the formula for full brackets of two teams to 2^20, and by cups of 2 to 1,000 teams
 * played out with byes and settled (settle), the unit never below the one shown before. Exits 1 on any failure.
 * And a cup anyone makes: the keeper's register first, then the open one, the first line for a name standing, a final
 * too soon or too far no cup; a made cup's terms the first terms line of its own log; and its maker's key, the hash of
 * which stands in its terms, the one thing that changes it or calls it off, once and then the next, and only before the
 * draw; the keeper's '<name> · off' calling any cup off.
 * And the tickets (10 Dec 2026, lane delve.1): an entry in pounds (the first cups' credits read the same), and the cup
 * ticket a made cup's terms name as spent, carried into the list so the next cup asks another.
 * And what is won, in points (24 Dec 2026, lane delve-levels.1, at David's 'it's not really money … It's points'): a hundred a
 * player whatever the entry costs, by the weightings' four symbols, in whole ones that add up exactly, in both kinds of cup.
 * The rules in full stand on the beach, spine:cup (https://happyseaurchin.com/text/cup). */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../games/cup.js');

let failed = 0, passed = 0;
function check(name, ok, note) { if (ok) passed++; else failed++; console.log('  ' + (ok ? '✓' : '✗') + ' ' + name + (note ? ' — ' + note : '')); }
const MIN = 60000;
const T = C.parseTerms('sunday · Sunday Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry 2 credits a player · weights 70 15 10 5');
const F = Date.parse('2026-12-13T21:00:00Z'), t0 = Date.parse('2026-12-13T09:00:00Z');
const hm = (ms) => new Date(ms).toISOString().slice(11, 16);
let L = [];
const team = (n, at, who) => L.push({ kind: 'team', team: n.toLowerCase(), teamName: n, name: who || n + ' one', at, slot: String(L.length) });
const join = (n, who, at) => L.push({ kind: 'join', team: n.toLowerCase(), name: who, at, slot: String(L.length) });
const result = (match, n, at, score) => L.push({ kind: 'result', match, team: n.toLowerCase(), detail: score || '1–0', at, slot: String(L.length) });
const pairs = (S, r) => S.rounds[r - 1].matches.map((m) => (m.a ? m.a.name : '?') + ' v ' + (m.b ? m.b.name : m.bye ? 'bye' : '?')).join(' | ');

console.log('\nTHE TERMS AND THE DEADLINES');
check('no limit unless the line names one', T.max === Infinity, 'max ' + T.max);
check('two teams: the draw five minutes before the final', hm(T.deadline(2)) === '20:55', hm(T.deadline(2)));
check('three or four: before the semi-finals at 20:40', hm(T.deadline(3)) === '20:35' && hm(T.deadline(4)) === '20:35');
check('five to eight: before the quarter-finals at 20:20', hm(T.deadline(5)) === '20:15' && hm(T.deadline(8)) === '20:15');
check('2^20 teams: twenty rounds, the first at 14:40', hm(T.deadline(1048576)) === '14:35', hm(T.deadline(1048576)));

console.log('\nTHE BRACKET SORTS AT EVERY 2^n');
['Cranes', 'Owls'].forEach((n, i) => team(n, t0 + i * MIN));
let S = C.fold(T, L, 'x', t0 + 10 * MIN);
check('two teams: a final', S.R === 1 && pairs(S, 1) === 'Cranes v Owls', pairs(S, 1));
team('Herons', t0 + 2 * MIN); S = C.fold(T, L, 'x', t0 + 10 * MIN);
check('a third team: the second finalist pulled back into a semi-final, the first keeping its place', S.R === 2 && pairs(S, 1) === 'Cranes v bye | Owls v Herons' && pairs(S, 2) === 'Cranes v ?', pairs(S, 1) + ' → ' + pairs(S, 2));
team('Rooks', t0 + 3 * MIN); S = C.fold(T, L, 'x', t0 + 10 * MIN);
check('four teams: 1 v 4, 2 v 3', pairs(S, 1) === 'Cranes v Rooks | Owls v Herons', pairs(S, 1));
team('Larks', t0 + 4 * MIN); S = C.fold(T, L, 'x', t0 + 10 * MIN);
check('five teams: quarter-finals, byes to the top three seeds', S.R === 3 && pairs(S, 1) === 'Cranes v bye | Rooks v Larks | Owls v bye | Herons v bye', pairs(S, 1));
check('the finals are the last half of the rounds, at least the final', S.W === 2 && C.fold(T, L.slice(0, 2), 'x', t0).W === 1);

console.log('\nTHE DEADLINE, THE CLOSE AND THE RESULTS');
team('Wrens', Date.parse('2026-12-13T20:16:00Z'));   // past the deadline for six teams (20:15)
S = C.fold(T, L, 'x', Date.parse('2026-12-13T20:16:30Z'));
check('a team past its deadline is refused', S.teams.length === 5 && !S.teams.some((x) => x.name === 'Wrens'));
join('Cranes', 'late player', Date.parse('2026-12-13T20:15:30Z'));
S = C.fold(T, L, 'x', Date.parse('2026-12-13T20:16:30Z'));
check('a player past the close is refused, and the draw is closed', S.closed && S.teams[0].members.length === 1);
result('sunday-r1m2', 'Rooks', Date.parse('2026-12-13T20:00:00Z'));   // before its match (20:20)
result('sunday-r1m2', 'Larks', Date.parse('2026-12-13T20:24:00Z'), '2–1');
result('sunday-r1m2', 'Rooks', Date.parse('2026-12-13T20:25:00Z'));
S = C.fold(T, L, 'x', Date.parse('2026-12-13T20:30:00Z'));
const m = S.rounds[0].matches[1];
check('a result before its match\'s time is ignored; the first good one stands', m.winner && m.winner.name === 'Larks' && m.score === '2–1', m.winner && m.winner.name + ' ' + m.score);
check('the winners go through to meet the top seed', S.rounds[1].matches[0].a.name === 'Cranes' && S.rounds[1].matches[0].b.name === 'Larks', pairs(S, 2));

console.log('\nTHE WINNINGS ADD UP');
/* a full bracket, by the formula: of the 2^(k-1) teams out k rounds from the end, one was beaten by the winners, one by
   the finalists, two by the semi-finalists … each taking its depth's prize and the bonus for how far its conqueror went */
for (const n of [2, 4, 16, 1024, 1048576]) {
  const W = C.winnings(T, n), R = W.R;
  let units = W.depth(0);
  for (let k = 1; k <= R; k++) for (let c = 0; c < k; c++) units += (c === 0 ? 1 : 2 ** (c - 1)) * (W.depth(k) + W.bonus(c));
  check(n + (n === 1048576 ? ' (2^20)' : '') + ' teams, every slot filled: ' + R + ' rounds, finals ' + W.finals + ', the prizes add up to the players\' part', Math.abs(units * W.u - W.players) < 1e-9 * W.players, (units * W.u).toFixed(2) + ' of ' + W.players.toFixed(2));
}
/* any size, byes and all: a cup played out with random results, then settled */
function playOut(n, seed) {
  let r = seed; const rand = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  const lines = [];
  for (let i = 0; i < n; i++) lines.push({ kind: 'team', team: 't' + i, teamName: 'Team ' + i, name: 'p' + i, at: t0 + i * 1000, slot: String(i) });
  const late = F + 60 * MIN;
  for (let guard = 0; guard < 40; guard++) {
    const S = C.fold(T, lines, 'x', late);
    if (S.champion) return S;
    S.rounds.forEach((rd) => rd.matches.forEach((m) => {
      if (m.a && m.b && !m.winner) lines.push({ kind: 'result', match: m.code, team: (rand() < 0.5 ? m.a : m.b).code, detail: '1–0', at: m.time, slot: 'r' + lines.length });
    }));
  }
  return null;
}
for (const n of [2, 3, 5, 6, 7, 11, 100, 1000]) {
  let worst = 0, shown = 0, paid = 0, players = 0;
  for (let seed = 1; seed <= 5; seed++) {
    const S = playOut(n, seed * 7919 + n), Z = C.settle(T, S);
    paid = Object.values(Z.prize).reduce((a, b) => a + b, 0); players = Z.players;
    worst = Math.max(worst, Math.abs(paid - players));
    shown = C.winnings(T, n).u;
    if (Z.u < shown - 1e-12) worst = Infinity;   // the unit only grows from the one shown before
  }
  check(n + ' teams, played out five ways: every prize adds up exactly to the players\' part, the unit never below the one shown', worst < 1e-9 * players, paid.toFixed(2) + ' of ' + players.toFixed(2));
}
const W20 = C.winnings(T, 1048576);
check('out in the first round of 2^20: nothing by position, a bonus only if beaten by a team that reached the finals', W20.at(1).lose[0] === 0 && W20.at(1).lose[1] > 0);
check('the winners twice the finalists; beaten by the winners, 1/16 of their prize', Math.abs(W20.depth(0) / W20.depth(1) - 2) < 1e-12 && Math.abs(W20.bonus(0) / W20.depth(0) - 1 / 16) < 1e-12);

console.log('\nMAKING A CUP: THE REGISTERS AND A CUP\'S OWN TERMS');
{
  const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, 'Z'), made = Date.parse('2026-12-09T10:00:00Z');
  const line = (name, title, finalMs) => name + ' · ' + title + ' · final ' + iso(finalMs) + ' · 2 a side · 3 min matches · every 20 min · entry 2 credits a player · weights 70 15 10 5';
  const keeper = { _: 'THE CUPS of Football (check)', 1: line('sunday', 'Sunday Cup', F), 2: line('trial', 'Trial Cup', F - 60 * MIN) };
  const open = { _: 'THE OPEN REGISTER (check)',
    1: { _: 'check · weft · a keyless line', 1: 'check', 3: iso(made - 60 * MIN), 4: 'weft' },
    2: { _: line('friday', 'Friday Cup', made + 2 * 24 * 60 * MIN), 1: 'cup', 3: iso(made), 4: 'ann' },
    3: { _: line('sunday', 'Not the keeper\'s', made + 3 * 60 * MIN), 1: 'cup', 3: iso(made + MIN), 4: 'eve' },
    4: { _: line('friday', 'A second Friday', made + 4 * 60 * MIN), 1: 'cup', 3: iso(made + 2 * MIN), 4: 'bob' },
    5: { _: line('soon', 'Too soon', made + 5 * MIN), 1: 'cup', 3: iso(made), 4: 'cat' },
    6: { _: line('far', 'Too far', made + 90 * 24 * 60 * MIN), 1: 'cup', 3: iso(made), 4: 'dan' },
    _x: 'ignored' };
  const list = C.cupsFrom(keeper, open), names = list.map((T) => T.name + (T.by ? '/' + T.by : '')).join(' ');
  check('the keeper\'s cups first, then the open register\'s, the first line for a name standing', names === 'sunday trial friday/ann', names);
  check('a final under 15 minutes or over 60 days after it was made is no cup, nor is a line of another kind', !list.some((T) => /soon|far|check/.test(T.name)));
  check('a register nested by the beach reads the same', C.cupsFrom(keeper, { _: { _: 'old', 1: open[2] }, 1: open[4] }).map((T) => T.name + '/' + (T.by || '')).join(' ') === 'sunday/ trial/ friday/ann');
  const log = { _: 'cup:football:friday at beach.happyseaurchin.com.',
    1: { _: line('friday', 'Friday Cup', made + 2 * 24 * 60 * MIN), 1: 'terms', 3: iso(made), 4: 'ann' },
    2: { _: 'Cranes · ann · a team for Friday Cup', 1: 'team', 2: 'cranes-11', 3: iso(made + 5 * MIN), 4: 'ann', 5: 'Cranes' },
    3: { _: line('friday', 'Friday Takeover', made + 20 * MIN), 1: 'terms', 3: iso(made + 6 * MIN), 4: 'mallory' } };
  const lines = C.linesOf(log), M = C.madeTerms(lines, 'friday');
  check('a made cup\'s terms are the first terms line of its own log; a later one is ignored', M && M.title === 'Friday Cup' && M.by === 'ann', M && M.title + ' by ' + M.by);
  check('a terms line is no sign-up: the cup folds one team', C.fold(M, lines, 'ann', made + 10 * MIN).teams.map((t) => t.name).join() === 'Cranes');
  check('a log whose first terms line names another cup, or comes too soon, makes no cup', C.madeTerms(lines, 'other') === null && C.madeTerms(C.linesOf({ 1: { _: line('quick', 'Quick', made + MIN), 1: 'terms', 3: iso(made), 4: 'x' } }), 'quick') === null);
  check('a cup\'s name from its title: lower case, a dash between words, never more than 24', C.cupSlug('Friday Cup!') === 'friday-cup' && C.cupSlug('  ') === 'cup' && C.cupSlug('The Very Long Name Of A Cup Indeed').length <= 24 && !/-$/.test(C.cupSlug('The Very Long Name Of A Cup Indeed')));
}

console.log('\nCHANGING A CUP: ITS MAKER\'S KEY');
{
  const { createHash } = await import('node:crypto');
  const same = ['', 'abc', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64), '0123456789abcdef0123456789abcdef'].every((t) => C.sha256(t) === createHash('sha256').update(t).digest('hex'));
  check('its SHA-256 is SHA-256 (against Node\'s, across the padding\'s edges)', same);
  const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, 'Z'), made = Date.parse('2026-12-09T10:00:00Z');
  const line = (title, fin, size) => 'strat · ' + title + ' · final ' + iso(fin) + ' · ' + (size || 2) + ' a side · 2 min matches · every 10 min · entry 0 credits a player · weights 70 15 10 5';
  const k1 = 'a1'.repeat(16), k2 = 'b2'.repeat(16), k3 = 'c3'.repeat(16), H = C.sha256;
  const entry = (at, words, kind, lock, key, who) => ({ _: words, 1: kind, 2: lock || '', 3: iso(at), 4: who || 'ann', 8: key || '' });
  const L = (...es) => C.linesOf(Object.fromEntries(es.map((e, i) => [String(i + 1), e])));
  const T0 = C.madeTerms(L(entry(made, line('Strat Cup', made + 11 * 3600e3), 'terms', H(k1))), 'strat');
  check('a made cup carries its maker\'s lock, the hash of a key on the phone that made it', T0 && T0.lock === H(k1) && T0.lock !== k1);
  const moved = C.madeTerms(L(entry(made, line('Strat Cup', made + 11 * 3600e3), 'terms', H(k1)), entry(made + 5 * 60e3, line('Strat Cup', made + 60 * 60e3), 'terms', H(k2), k1)), 'strat');
  check('its maker\'s key moves the final, and sets the next lock', moved && moved.final === made + 60 * 60e3 && moved.lock === H(k2) && moved.made === made, moved && iso(moved.final));
  const wrong = C.madeTerms(L(entry(made, line('Strat Cup', made + 11 * 3600e3), 'terms', H(k1)), entry(made + 5 * 60e3, line('Hijack', made + 20 * 60e3), 'terms', H(k3), k3, 'mallory')), 'strat');
  check('a change without the key is ignored', wrong && wrong.title === 'Strat Cup');
  const spent = C.madeTerms(L(entry(made, line('Strat Cup', made + 11 * 3600e3), 'terms', H(k1)), entry(made + 5 * 60e3, line('Strat Cup', made + 60 * 60e3), 'terms', H(k2), k1), entry(made + 6 * 60e3, line('Replay', made + 30 * 60e3), 'terms', H(k3), k1, 'mallory')), 'strat');
  check('a key once shown opens nothing again: the next change needs the next key', spent && spent.final === made + 60 * 60e3 && spent.title === 'Strat Cup');
  const team = (at, n) => ({ _: n, 1: 'team', 2: n.toLowerCase() + '-11', 3: iso(at), 4: n + ' one', 5: n });
  const late = C.madeTerms(L(entry(made, line('Strat Cup', made + 30 * 60e3), 'terms', H(k1)), team(made + 60e3, 'Cranes'), team(made + 2 * 60e3, 'Owls'), entry(made + 27 * 60e3, line('Strat Cup', made + 3 * 3600e3), 'terms', H(k2), k1)), 'strat');
  check('after the draw the cup plays as it stands: a change then is ignored', late && late.final === made + 30 * 60e3);
  const off = C.madeTerms(L(entry(made, line('Strat Cup', made + 11 * 3600e3), 'terms', H(k1)), entry(made + 5 * 60e3, 'strat · called off by its maker', 'off', '', k1)), 'strat');
  check('its maker\'s key calls it off', off && off.off === made + 5 * 60e3);
  const old = C.madeTerms(L(entry(made, line('Strat Cup', made + 11 * 3600e3), 'terms', ''), entry(made + 5 * 60e3, line('Strat Cup', made + 60 * 60e3), 'terms', H(k2), 'anything')), 'strat');
  check('a cup made with no lock (before 9 December) stands as it was made', old && old.final === made + 11 * 3600e3);
  const ix = (at, words, kind, lock, key) => ({ _: words, 1: kind, 2: lock || '', 3: iso(at), 4: 'ann', 8: key || '' });
  const open = { _: 'open (check)', 1: ix(made, line('Strat Cup', made + 11 * 3600e3), 'cup', H(k1)), 2: ix(made + 5 * 60e3, line('Strat Cup', made + 60 * 60e3), 'cup', H(k2), k1),
    3: ix(made + 6 * 60e3, 'other · Other Cup · final ' + iso(made + 5 * 3600e3) + ' · 2 a side · 3 min matches · every 20 min · entry 2 credits a player · weights 70 15 10 5', 'cup', H(k3)), 4: ix(made + 7 * 60e3, 'other · called off by its maker', 'off', '', k3) };
  const list = C.cupsFrom({ _: 'keeper (check)' }, open);
  check('the list shows a change, and a cup called off is gone from it', list.length === 1 && list[0].name === 'strat' && list[0].final === made + 60 * 60e3, list.map((T) => T.name + ' ' + iso(T.final)).join(', '));
  const K = { _: 'keeper (check)', 3: 'wednesday-strat-cup · Wednesday Strat Cup · final 2026-12-09T19:00:00Z · 2 a side · 2 min matches · every 10 min · entry 0 credits a player · weights 70 15 10 5' };
  const KT = C.keeperTerms(K, 'wednesday-strat-cup'), KL = C.cupsFrom(K, {})[0], hm2 = (ms) => new Date(ms).toISOString().slice(11, 16);
  check('a keeper\'s cup keeps its minutes between rounds wherever its line stands (the semi-final at 18:50, the draw for three at 18:45)', KT.slot === 10 * MIN && KL.slot === 10 * MIN && hm2(KT.final - KT.slot) === '18:50' && hm2(KT.deadline(3)) === '18:45' && KT.pos === '3', hm2(KT.final - KT.slot) + ', ' + hm2(KT.deadline(3)));
  const kept = C.cupsFrom({ _: 'keeper (check)', 1: 'strat · off' }, open), kt = C.keeperTerms({ 1: 'strat · off' }, 'strat');
  check('the keeper\'s line \'<name> · off\' calls any cup off, made or kept', kept.length === 0 && kt && kt.off === true);
}

console.log('\nTHE TICKETS: AN ENTRY IN POUNDS, AND THE CUP TICKET A MADE CUP SPENT (10 Dec 2026, ways:tickets 2.17)');
{
  const P = C.parseTerms('rig · Rig Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry £2 a player · weights 70 15 10 5 · ticket 2026-12-10T17:00:00.123Z');
  check('an entry said in pounds reads in pounds', P && P.entry === 2, P && P.entry);
  check('an entry the first cups said in credits reads the same, a credit a pound', T.entry === 2, T.entry);
  check('pence in an entry are kept', C.parseTerms('a · A · final 2026-12-13T21:00:00Z · entry £1.50 a player').entry === 1.5);
  check('a free cup asks nothing', C.parseTerms('a · A · final 2026-12-13T21:00:00Z · 2 a side').entry === 0);
  check('a made cup names the cup ticket its making spent', P && P.ticket === '2026-12-10T17:00:00.123Z', P && P.ticket);
  check('a cup with no ticket named spent none', T.ticket === '');
  const open = { _: 'the open register', 1: { _: P.line, 1: 'cup', 3: '2026-12-10T17:00:01Z', 4: 'ann' } };
  const listed = C.cupsFrom(null, open);
  check('the list carries the ticket a cup spent, so the next cup asks another', listed.length === 1 && listed[0].ticket === P.ticket, JSON.stringify(listed.map((x) => x.ticket)));
}

console.log('\nA RACE CUP: EVERY RIDER IN ONE RACE, HEATS PAST ITS SIZE, PRIZES BY PLACE (19 Dec 2026, lane peloton.1)');
{
  const RT = C.parseTerms('sunday-race · Sunday Race · final 2026-12-20T21:00:00Z · race of up to 12 riders · on city full · 1 a side · 7 min matches · every 15 min · entry £1 a player · weights 70 15 10 5');
  const F2 = Date.parse('2026-12-20T21:00:00Z'), r0 = Date.parse('2026-12-20T12:00:00Z');
  check('a race cup reads as a race of up to 12 riders, each a team of one, its course and its length', RT && RT.race && RT.field === 12 && RT.size === 1 && RT.course === 'city' && RT.length === 'full' && RT.entry === 1, RT && JSON.stringify({ f: RT.field, s: RT.size, c: RT.course, l: RT.length }));
  check('a cup with no race in its line is a knockout as before', !T.race && T.size === 2);
  check('the rounds: one race up to 12, two for 13 to 24, three for 25 to 48', C.raceRounds(1, 12) === 1 && C.raceRounds(12, 12) === 1 && C.raceRounds(13, 12) === 2 && C.raceRounds(24, 12) === 2 && C.raceRounds(25, 12) === 3 && C.raceRounds(48, 12) === 3 && C.raceRounds(49, 12) === 4);
  check('one race while the field fits: the start list closes five minutes before it', hm(RT.deadline(2)) === '20:55' && hm(RT.deadline(12)) === '20:55', hm(RT.deadline(12)));
  check('past 12 riders the heats come first, a round every 15 minutes back from the race', hm(RT.deadline(13)) === '20:40' && hm(RT.deadline(24)) === '20:40' && hm(RT.deadline(25)) === '20:25' && hm(RT.deadline(48)) === '20:25', hm(RT.deadline(13)) + ' ' + hm(RT.deadline(25)));
  check('an odd size is taken down to an even one, so heats halve cleanly', C.parseTerms('a · A · final 2026-12-20T21:00:00Z · race of up to 11 riders').field === 10);

  let RL = [];
  const rider = (n, at) => RL.push({ kind: 'team', team: n.toLowerCase(), teamName: n, name: n, at, slot: String(RL.length) });
  const won = (match, order, at) => RL.push({ kind: 'result', match, team: order[0].toLowerCase(), detail: order.map((x) => x.toLowerCase()).join(' '), at, slot: String(RL.length), words: match });
  ['Ann', 'Bob', 'Cy', 'Di', 'Ed'].forEach((n, i) => rider(n, r0 + i * MIN));
  RL.push({ kind: 'join', team: 'ann', name: 'Zed', at: r0 + 9 * MIN, slot: 'j' });
  let S = C.fold(RT, RL, 'Cy', F2 - 30 * MIN);
  check('five riders: one race of all five, each a team of one (a join takes nobody into a team of one)', S.R === 1 && S.rounds[0].matches.length === 1 && S.rounds[0].matches[0].riders.length === 5 && S.teams.every((x) => x.members.length === 1) && S.rounds[0].matches[0].name === 'The race');
  check('before the close nothing is due: no next race named', !S.closed && !S.next);
  S = C.fold(RT, RL, 'Cy', F2 + MIN);
  check('at its time: Cy\'s next race is the race, and it is live', S.closed && S.next && S.next.code === 'sunday-race-r1m1' && S.next.live);
  won('sunday-race-r1m1', ['Bob', 'Ann'], F2 - 5 * MIN);
  won('sunday-race-r1m1', ['Di', 'Cy', 'Ann', 'Ed'], F2 + 7 * MIN);
  won('sunday-race-r1m1', ['Ann', 'Di'], F2 + 8 * MIN);
  RL.push({ kind: 'result', match: 'sunday-race-r1m1', team: 'cy', detail: 'di cy', at: F2 + 6 * MIN, slot: 'bad', words: '' });
  S = C.fold(RT, RL, 'Cy', F2 + 9 * MIN);
  check('a result written before the race is ignored, one whose winner is not first in its order is ignored, and the first good one stands', S.champion && S.champion.name === 'Di' && S.final.order.map((x) => x.name).join(' ') === 'Di Cy Ann Ed', S.final.order && S.final.order.map((x) => x.name).join(' '));
  check('Cy placed second; Bob, missing from the order, did not ride', S.place === 2 && C.fold(RT, RL, 'Bob', F2 + 9 * MIN).place === 0);
  const W5 = C.winnings(RT, 5), set5 = C.settle(RT, S);
  check('five riders pay four places, the winner twice the second, third and fourth half the second', W5.race && W5.paid === 4 && W5.value(1) === 2 && W5.value(2) === 1 && W5.value(3) === 0.5 && W5.value(4) === 0.5 && W5.value(5) === 0);
  const sum = (o) => Object.keys(o).reduce((a, k) => a + o[k], 0);
  check('the prizes add up exactly to the riders\' part, £3.50 of the £5 pot', set5 && Math.abs(sum(set5.prize) - 3.5) < 1e-9 && Math.abs(set5.prize.di - 1.75) < 1e-9 && Math.abs(set5.prize.cy - 0.875) < 1e-9 && !set5.prize.bob, set5 && JSON.stringify(set5.prize));
  check('the places paid: two for up to four riders, four for up to sixteen, eight for up to sixty-four, no more than a race holds', [2, 4, 5, 16, 17, 64, 65, 1000].map((n) => C.winnings(RT, n).paid).join(' ') === '2 2 4 4 8 8 12 12', [2, 4, 5, 16, 17, 64, 65, 1000].map((n) => C.winnings(RT, n).paid).join(' '));
  const two = C.parseTerms('duel · Duel · final 2026-12-20T21:00:00Z · race of up to 12 riders · entry £1 a player');
  const L2 = [{ kind: 'team', team: 'ann', teamName: 'Ann', name: 'Ann', at: r0, slot: '1' }, { kind: 'team', team: 'bob', teamName: 'Bob', name: 'Bob', at: r0 + MIN, slot: '2' }, { kind: 'result', match: 'duel-r1m1', team: 'bob', detail: 'bob', at: F2 + 7 * MIN, slot: '3' }];
  const S2 = C.fold(two, L2, 'Ann', F2 + 8 * MIN), set2 = C.settle(two, S2);
  check('two entered and one rode: the one who rode takes the riders\' part', S2.champion && S2.champion.name === 'Bob' && set2 && Math.abs(set2.prize.bob - 1.4) < 1e-9 && !set2.prize.ann, set2 && JSON.stringify(set2.prize));
  const one = C.fold(two, L2.slice(0, 1), 'Ann', F2 + MIN);
  check('one rider is not enough: the cup is not ridden and nothing is due', one.closed && !one.enough && !one.next);

  /* thirty riders: four heats of seven or eight at 20:30, two semi-finals at 20:45, the race at 21:00 */
  let HL = [];
  const names = Array.from({ length: 30 }, (_, i) => 'R' + (i + 1));
  names.forEach((n, i) => HL.push({ kind: 'team', team: n.toLowerCase(), teamName: n, name: n, at: r0 + i * 1000, slot: String(i) }));
  let H = C.fold(RT, HL, 'R5', Date.parse('2026-12-20T20:20:00Z'));
  check('thirty riders: four heats, two semi-finals and the race, counted back 15 minutes a round', H.R === 3 && H.rounds[0].matches.length === 4 && H.rounds[1].matches.length === 2 && H.rounds[2].matches.length === 1 && H.times.map(hm).join(' ') === '20:30 20:45 21:00', H.times.map(hm).join(' '));
  check('the heats dealt in turn, the earliest entrants one to a heat: 8, 8, 7 and 7 riders', H.rounds[0].matches.map((m) => m.riders.length).join(' ') === '8 8 7 7' && H.rounds[0].matches.map((m) => m.riders[0].name).join(' ') === 'R1 R2 R3 R4' && H.rounds[0].matches[0].name === 'Heat 1' && H.rounds[1].matches[1].name === 'Semi-final 2');
  check('the start list closes at 20:25, before the heats; then R5 rides heat 1 next', !H.closed && hm(H.close) === '20:25' && (() => { const c = C.fold(RT, HL, 'R5', Date.parse('2026-12-20T20:26:00Z')); return c.closed && c.next && c.next.code === 'sunday-race-r1m1'; })(), hm(H.close));
  const heat = (i) => H.rounds[0].matches[i].riders.map((x) => x.name);
  won('sunday-race-r1m1', heat(0), Date.parse('2026-12-20T20:37:00Z'));
  won('sunday-race-r1m2', heat(1).slice().reverse(), Date.parse('2026-12-20T20:37:00Z'));
  won('sunday-race-r1m3', heat(2), Date.parse('2026-12-20T20:43:30Z'));
  won('sunday-race-r1m4', heat(3), Date.parse('2026-12-20T20:46:00Z'));
  HL = HL.concat(RL.slice(-4)); RL.splice(-4);
  H = C.fold(RT, HL, 'R5', Date.parse('2026-12-20T20:45:00Z'));
  const semi = H.rounds[1].matches;
  check('the first half of each heat goes on: four of eight from heats 1 and 2 into semi-final 1', semi[0].known && semi[0].riders.map((x) => x.name).join(' ') === 'R1 R5 R9 R13 R30 R26 R22 R18', semi[0].riders.map((x) => x.name).join(' '));
  check('a heat\'s result written after the next round\'s time counts for nothing: heat 4 sends nobody on', semi[1].known && semi[1].riders.map((x) => x.name).join(' ') === 'R3 R7 R11 R15', semi[1].riders.map((x) => x.name).join(' '));
  check('R5, through, rides semi-final 1 next; R17, fifth in heat 1, is out', H.next && H.next.code === 'sunday-race-r2m1' && C.fold(RT, HL, 'R17', Date.parse('2026-12-20T20:45:00Z')).out && C.fold(RT, HL, 'R17', Date.parse('2026-12-20T20:45:00Z')).out.name === 'Heat 1');
  won('sunday-race-r2m1', semi[0].riders.map((x) => x.name), Date.parse('2026-12-20T20:52:00Z'));
  won('sunday-race-r2m2', semi[1].riders.map((x) => x.name), Date.parse('2026-12-20T20:52:00Z'));
  HL = HL.concat(RL.slice(-2)); RL.splice(-2);
  H = C.fold(RT, HL, 'R5', Date.parse('2026-12-20T21:00:00Z'));
  check('the race: four from each semi-final, six in all (semi-final 2 had four riders, two go on)', H.final.name === 'Final' && H.final.known && H.final.riders.map((x) => x.name).join(' ') === 'R1 R5 R9 R13 R3 R7', H.final.riders.map((x) => x.name).join(' '));
  won('sunday-race-r3m1', ['R9', 'R1', 'R5', 'R3', 'R13', 'R7'], Date.parse('2026-12-20T21:07:00Z'));
  HL = HL.concat(RL.slice(-1)); RL.splice(-1);
  H = C.fold(RT, HL, 'R5', Date.parse('2026-12-20T21:08:00Z'));
  const set30 = C.settle(RT, H), W30 = C.winnings(RT, 30);
  check('thirty riders pay eight places, but six rode the race: all six are paid, the prizes adding up to £21', W30.paid === 8 && set30 && set30.paid === 6 && Math.abs(sum(set30.prize) - 21) < 1e-9 && H.place === 3 && H.champion.name === 'R9', set30 && JSON.stringify(set30.prize));
  check('the winner\'s prize shown before the race is never more than the one settled when fewer ride', W30.at(1) <= set30.prize.r9 + 1e-9, W30.at(1).toFixed(2) + ' ≤ ' + set30.prize.r9.toFixed(2));
}

console.log('\nWHAT IS WON IS POINTS: a hundred a player, whatever the entry costs');
{
  const race = (entry) => C.parseTerms('mine · Mine Cup · final 2026-12-26T21:00:00Z · race of up to 12 riders · on saltmine short · 1 a side · 5 min matches · every 15 min · ' + entry + ' · weights 70 15 10 5');
  const total = (o) => Object.values(o).reduce((a, b) => a + b, 0), ints = (o) => Object.values(o).every((v) => Number.isInteger(v));
  const six = ['entry £2 a player', 'entry £10 a player', 'entry £0 a player'].map((e) => C.winnings(C.inPoints(race(e)), 6));
  check('six in, at £2, at £10 or free: 420 stars, 90 hearts, 60 diamonds, 30 waves', six.every((W) => W.columns.players === 420 && W.columns.bringers === 90 && W.columns.makers === 60 && W.columns.beach === 30));
  check('the winner 210, twice the second, and more as more enter, while the same places have stars', six[0].at(1) === 210 && six[0].at(2) === 105 && [5, 7, 8, 9, 12].every((n, i, a) => !i || C.winnings(C.inPoints(race('entry £2 a player')), n).at(1) > C.winnings(C.inPoints(race('entry £2 a player')), a[i - 1]).at(1)));
  const RT2 = race('entry £2 a player'), names = ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay'], at = Date.parse('2026-12-26T12:00:00Z'), lines = names.map((n, i) => ({ kind: 'team', team: n.toLowerCase(), teamName: n, name: n, at: at + i * MIN, slot: String(i) }));
  lines.push({ kind: 'result', match: 'mine-r1m1', team: 'cat', detail: 'cat ann eve bob fay', at: RT2.final + 5 * MIN, slot: '9' });
  const SR = C.fold(RT2, lines, 'Ann', RT2.final + 6 * MIN), set = C.settle(C.inPoints(RT2), SR), w = C.whole(set.prize, set.players);
  check('whole stars that add up exactly: 210, 105, 53 and 52', ints(w) && total(w) === 420 && w.cat === 210 && w.ann === 105 && w.eve === 53 && w.bob === 52 && !w.fay, JSON.stringify(w));
  check('and the terms keep what the entry costs', RT2.entry === 2 && C.inPoints(RT2) !== RT2);
  const K = C.winnings(C.inPoints(T), 16); check('sixteen teams of two: 3,200 points, the winners 931 stars, the finalists 524', K.pot === 3200 && Math.round(2 * K.u) === 931 && Math.round((1 + 1 / 8) * K.u) === 524, (2 * K.u).toFixed(1) + ' ' + ((1 + 1 / 8) * K.u).toFixed(1));
  let bad = 0; for (let i = 0; i < 400; i++) { const n = 1 + (i * 7) % 60, o = {}; let left = 70 * n; for (let k = 0; k < 1 + (i * 13) % 17; k++) { const v = left * (((i * 31 + k * 17) % 97) / 97); o['t' + k] = v; left -= v; } const sum1 = Object.values(o).reduce((a, b) => a + b, 0), q = C.whole(o, sum1); if (!ints(q) || total(q) !== Math.round(sum1) || Object.keys(o).some((k) => Math.abs(q[k] - o[k]) >= 1 + 1e-6)) bad++; }
  check('four hundred other ways of sharing: whole, exact, and never one away from its true part', !bad, bad ? bad + ' wrong' : '');
}

console.log('\n' + (failed ? failed + ' of ' + (passed + failed) + ' checks failed' : passed + ' checks pass') + '\n');
process.exit(failed ? 1 : 0);
