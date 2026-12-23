#!/usr/bin/env node
/* scripts/check-pact.mjs — the pact's rules, checked (games/pact.js; lane pacts.1, 23 Dec 2026, thread:229, at David's 'GO
 * as recommended'):
 *   node scripts/check-pact.mjs
 * THE AGREEING: two join when everyone in both has chosen the other, one side choosing nothing; the worked example of
 * spine:pacts 1.12 played through, round by round; a pact taking a third only when all of it chooses the third; people of
 * one pact choosing different sides joining nothing, the pact staying (STAY, 1.18); a side of several people choosing and
 * leaving only when all of them do; a leave first, then a join, at one moment; two pacts making one; each joining one
 * other at most, whatever order; a peace. THE COMPUTER: never chosen, never joining, and a side it takes over leaving its
 * pact. WHO SEES (PACT, 1.118): a choice seen by the chooser's pact and the chosen's, never by a third, a leave by the
 * leaver's own pact, nothing by someone watching.
 * GO'S HOOKS (games/go/game.html, its rules block read out of the page and run here): a stone never takes a pact-mate's
 * group, and is refused where it would leave one with no empty point, once the groups it takes are off; it may fill a
 * pact-mate's other empty point; every group still lives by its own empty points (OWN, 1.1118), so with the pact gone the
 * same stone takes; and the count, an empty region whose edge touches one pact alone the pact's (SPLIT, 1.11118).
 * Exits 1 on any failure. */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const P = require('../games/pact.js');

let failed = 0, passed = 0;
function check(name, ok, note) { if (ok) passed++; else failed++; console.log('  ' + (ok ? '✓' : '✗') + ' ' + name + (note ? ' — ' + note : '')); }
const NAMES = ['Black', 'White', 'Red', 'Blue', 'Green', 'Gold', 'Violet', 'Orange'];
const name = (k) => NAMES[k];
const side = (k, ids, ai) => ({ k, ids: ids.map(String), ai: !!ai });
const shown = (t) => JSON.stringify(t.p);

console.log('\nTWO JOIN WHEN BOTH CHOOSE');
let S = [side(2, ['r']), side(3, ['b']), side(4, ['g']), side(5, ['o']), side(1, ['w'])];
let t = P.fresh();
P.choose(t, S, 'r', 3);
let r = P.resolve(t, S, name);
check('one choosing is not enough', shown(t) === '[]' && !r.changed && t.ch.r === 3, shown(t));
P.choose(t, S, 'b', 2);
r = P.resolve(t, S, name);
check('both choosing: a pact at the moment', shown(t) === '[[2,3]]' && r.words[0] === 'Red and Blue make a pact', r.words.join(' · '));
check('their choices, fulfilled, are cleared', t.ch.r == null && t.ch.b == null);
check('a pact-mate cannot be chosen again', P.choose(t, S, 'r', 3) === -1 && t.ch.r == null);
check('a choice withdrawn', P.choose(t, S, 'g', 2) === 2 && P.choose(t, S, 'g', -1) === -1 && t.ch.g == null);

console.log('\nTHE WORKED EXAMPLE, spine:pacts 1.12');
t = P.fresh();
P.choose(t, S, 'r', 3); P.choose(t, S, 'b', 2); P.resolve(t, S, name);
P.choose(t, S, 'g', 2);   // Green chooses the pact, by tapping Red
P.choose(t, S, 'r', 4);   // Red chooses Green, Blue not yet
r = P.resolve(t, S, name);
check('Green chooses the pact, Red chooses Green, Blue not yet: nothing', shown(t) === '[[2,3]]' && !r.words.length && t.ch.g === 2 && t.ch.r === 4);
P.choose(t, S, 'b', 4);
r = P.resolve(t, S, name);
check('a round later Blue chooses Green too, and Green joins: a pact of three', shown(t) === '[[2,3,4]]' && r.words[0] === 'Green joins Red and Blue', r.words.join(' · '));
P.choose(t, S, 'o', 3);   // Gold chooses Blue
const seenBy = (id) => JSON.stringify(P.seen(t, S, id).ch);
check('Gold chooses Blue: Red, Blue and Green see it, as Gold does', ['r', 'b', 'g', 'o'].every((id) => seenBy(id) === '[[5,3,1,1]]'), seenBy('r'));
check('… and White, in neither pact, does not', seenBy('w') === '[]');
P.leave(t, S, 'b', true); P.choose(t, S, 'b', 5);   // Blue taps Leave and chooses Gold
check('Blue leaving is seen by its own pact, never by Gold', JSON.stringify(P.seen(t, S, 'r').lv) === '[[3,1,1]]' && JSON.stringify(P.seen(t, S, 'o').lv) === '[]');
r = P.resolve(t, S, name);
check('at the next moment Blue leaves first, Red and Green stay a pact of two, Blue and Gold make their own', shown(t) === '[[2,4],[3,5]]' && r.words.join(' · ') === 'Blue leaves the pact with Red and Green · Blue and Gold make a pact', r.words.join(' · '));
check('the leave done is cleared', !t.lv.b);

console.log('\nEVERYBODY CHOOSES THE SAME ONE, AND STAY');
t = P.fresh(); P.choose(t, S, 'r', 3); P.choose(t, S, 'b', 2); P.resolve(t, S, name);
P.choose(t, S, 'r', 4); P.choose(t, S, 'g', 2);
r = P.resolve(t, S, name);
check('a pact of two takes a third only when both choose it', shown(t) === '[[2,3]]' && !r.words.length);
P.choose(t, S, 'b', 5); P.choose(t, S, 'o', 3);
r = P.resolve(t, S, name);
check('its people choosing different sides: nothing joins, the pact stays (STAY)', shown(t) === '[[2,3]]' && !r.words.length && t.ch.r === 4 && t.ch.b === 5);
P.choose(t, S, 'b', 4);
r = P.resolve(t, S, name);
check('once both choose Green, and Green them, Green joins', shown(t) === '[[2,3,4]]' && r.words[0] === 'Green joins Red and Blue', r.words.join(' · '));
check("Gold's choice of Blue, unanswered, still stands", t.ch.o === 3);

console.log('\nA COLOUR OF SEVERAL PEOPLE, AS ONE');
S = [side(0, ['a1', 'a2']), side(1, ['w']), side(2, ['r'])];
t = P.fresh();
P.choose(t, S, 'a1', 1); P.choose(t, S, 'w', 0);
P.resolve(t, S, name);
check('one of two choosing is not the colour choosing', shown(t) === '[]');
P.choose(t, S, 'a2', 1);
r = P.resolve(t, S, name);
check('both of them choosing: Black and White make a pact', shown(t) === '[[0,1]]', r.words.join(' · '));
check('a choice seen as one of two, then two of two', (() => { const u = P.fresh(); P.choose(u, S, 'a1', 2); const one = JSON.stringify(P.seen(u, S, 'r').ch); P.choose(u, S, 'a2', 2); return one === '[[0,2,1,2]]' && JSON.stringify(P.seen(u, S, 'r').ch) === '[[0,2,2,2]]'; })());
P.leave(t, S, 'a1', true);
r = P.resolve(t, S, name);
check('one of two leaving: Black stays, the leave kept for the other', shown(t) === '[[0,1]]' && t.lv.a1 === 1 && !r.words.length);
P.leave(t, S, 'a2', true);
r = P.resolve(t, S, name);
check('both leaving: Black leaves', shown(t) === '[]' && r.words[0] === 'Black leaves the pact with White' && !t.lv.a1 && !t.lv.a2, r.words.join(' · '));
check('a side alone has nothing to leave', P.leave(t, S, 'r', true) === false);

console.log('\nTWO PACTS INTO ONE, ONE JOIN EACH, AND A PEACE');
S = [0, 1, 2, 3, 4].map((k) => side(k, ['p' + k]));
t = P.fresh();
P.choose(t, S, 'p0', 1); P.choose(t, S, 'p1', 0); P.choose(t, S, 'p2', 3); P.choose(t, S, 'p3', 2);
P.resolve(t, S, name);
P.choose(t, S, 'p0', 2); P.choose(t, S, 'p1', 3); P.choose(t, S, 'p2', 1); P.choose(t, S, 'p3', 0);
r = P.resolve(t, S, name);
check('every person of each choosing into the other, by any of its colours: one pact of four', shown(t) === '[[0,1,2,3]]' && r.words[0] === 'Black, White, Red and Blue make one pact', r.words.join(' · '));
t = P.fresh();
P.choose(t, S, 'p0', 1); P.choose(t, S, 'p1', 0); P.choose(t, S, 'p2', 0);
r = P.resolve(t, S, name);
check('Black and White choosing each other, Red choosing Black: only Black and White join', shown(t) === '[[0,1]]' && t.ch.p2 === 0);
const t2 = P.fresh(), S2 = S.slice().reverse();
P.choose(t2, S2, 'p0', 1); P.choose(t2, S2, 'p1', 0); P.choose(t2, S2, 'p2', 0);
P.resolve(t2, S2, name);
check('the same, the sides read in the other order', shown(t2) === '[[0,1]]');
P.choose(t, S, 'p0', 2); P.choose(t, S, 'p1', 2);
P.choose(t, S, 'p3', 4); P.choose(t, S, 'p4', 3);
r = P.resolve(t, S, name);
check('Red joins Black and White while Blue and Green make a pact, at one moment', shown(t) === '[[0,1,2],[3,4]]' && r.words.join(' · ') === 'Red joins Black and White · Blue and Green make a pact', r.words.join(' · '));
[0, 1, 2].forEach((k) => P.choose(t, S, 'p' + k, 3)); [3, 4].forEach((k) => P.choose(t, S, 'p' + k, 0));
r = P.resolve(t, S, name);
check('a pact of everyone is a peace', shown(t) === '[[0,1,2,3,4]]' && /: a peace$/.test(r.words[0]), r.words.join(' · '));
check('a pact has no limit of size', P.pactOf(t, 4).length === 5);

console.log('\nTHE COMPUTER ASKS AND AGREES TO NOTHING');
S = [side(0, ['a']), side(1, ['w']), side(2, [], true)];
t = P.fresh();
check('a computer side cannot be chosen', P.choose(t, S, 'a', 2) === -1);
P.choose(t, S, 'a', 1); P.choose(t, S, 'w', 0); P.resolve(t, S, name);
S[1] = side(1, [], true);   // White's player goes; the computer plays White
r = P.resolve(t, S, name);
check('a side the computer takes over leaves its pact at the moment', shown(t) === '[]' && r.words[0] === 'White leaves the pact with Black', r.words.join(' · '));
S = [side(0, ['a']), side(1, ['w']), side(2, ['r'])];
t = P.fresh(); P.choose(t, S, 'a', 1); P.choose(t, S, 'w', 0);
S[0] = side(0, ['a']); S.splice(1, 1, side(1, ['x']));   // White's seat now someone else's
r = P.resolve(t, S, name);
check('a person no longer seated is forgotten, their choice with them', shown(t) === '[]' && t.ch.w == null && t.ch.a === 1);

console.log('\nWHO SEES (PACT)');
S = [0, 1, 2, 3].map((k) => side(k, ['p' + k]));
t = P.fresh(); P.choose(t, S, 'p0', 1); P.choose(t, S, 'p1', 0); P.resolve(t, S, name);
P.choose(t, S, 'p3', 2);
check('Blue choosing Red, both alone: Red and Blue see it, Black and White do not', JSON.stringify(P.seen(t, S, 'p2').ch) === '[[3,2,1,1]]' && JSON.stringify(P.seen(t, S, 'p3').ch) === '[[3,2,1,1]]' && JSON.stringify(P.seen(t, S, 'p0').ch) === '[]' && JSON.stringify(P.seen(t, S, 'p1').ch) === '[]');
P.choose(t, S, 'p3', 1);
check('Blue choosing White: Black sees one of its pact approached, Red no longer sees anything', JSON.stringify(P.seen(t, S, 'p0').ch) === '[[3,1,1,1]]' && JSON.stringify(P.seen(t, S, 'p2').ch) === '[]');
P.choose(t, S, 'p0', 2);
check("a pact sees its own people's choices: White sees Black's choice of Red", JSON.stringify(P.seen(t, S, 'p1').ch) === '[[0,2,1,1],[3,1,1,1]]', JSON.stringify(P.seen(t, S, 'p1').ch));
check('each sees their own choice and leave', JSON.stringify(P.seen(t, S, 'p0').me) === '[2,0]' && JSON.stringify(P.seen(t, S, 'p2').me) === '[-1,0]');
check('someone watching sees nothing', JSON.stringify(P.seen(t, S, 'nobody')) === '{"ch":[],"lv":[],"me":[-1,0]}');
check('same(): one pact, never a side with itself, never a side alone', (() => { const f = P.same(t); return f(0, 1) && f(1, 0) && !f(0, 0) && !f(0, 2) && !f(2, 3); })());

/* GO'S HOOKS: the rules block of Go's page, pure, run here as the page runs it */
console.log("\nGO'S HOOKS (games/go/game.html)");
const page = readFileSync(new URL('../games/go/game.html', import.meta.url), 'utf8');
const block = (/\/\* GO RULES BEGIN[\s\S]*?\*\/([\s\S]*?)\/\* GO RULES END \*\//.exec(page) || [])[1];
const ctx = {};
if (block) vm.runInNewContext(block + '\nthis.Go = Go;', ctx);
const Go = ctx.Go;
check('the rules block is read out of the page', !!(Go && Go.place && Go.areas));
if (Go && Go.place) {
  const N = 9, at = (s) => { const x = 'ABCDEFGHJ'.indexOf(s[0]), y = N - +s.slice(1); return y * N + x; };
  const board = (stones) => { const b = Array(N * N).fill(0); for (const [c, pts] of Object.entries(stones)) pts.forEach((p) => { b[at(p)] = +c; }); return b; };
  const pact = (...qs) => { const tt = { p: qs, ch: {}, lv: {} }, s = P.same(tt); return (a, b) => s(a - 1, b - 1); };   // board colours are k + 1
  const RB = pact([2, 3]);   // Red (3 on the board) and Blue (4) in a pact
  // David's case (spine:pacts 1.1112): Red's two at A9 and B9, their one empty point A8 shared with Blue's group
  let b = board({ 3: ['A9', 'B9'], 4: ['C9', 'C8', 'B8', 'B7', 'A7'] });
  let o = Go.place(N, b, at('A8'), 4, RB);
  check("Blue's stone on the shared point is refused: it would leave its pact-mate Red with no empty point", !o.ok && o.why === 'mate', JSON.stringify(o.why));
  o = Go.place(N, b, at('A8'), 4);
  check('without the pact the same stone takes Red’s two', o.ok && o.caps === 2 && o.b[at('A9')] === 0);
  o = Go.place(N, b, at('A8'), 3, RB);
  check("Red's own stone there is refused, its own group left with none (as in Go for two)", !o.ok && o.why === 'none');
  o = Go.place(N, b, at('A8'), 1, RB);
  check('White, in no pact, takes Red’s two there', o.ok && o.caps === 2);
  b = board({ 3: ['A9'], 4: ['C9'] });
  o = Go.place(N, b, at('B9'), 4, RB);
  check("a stone may fill a pact-mate's other empty point (poor play, not refused)", o.ok && o.b[at('A9')] === 3, 'Red keeps A8');
  b = board({ 3: ['A9'], 2: ['B9'] });
  o = Go.place(N, b, at('A8'), 4, RB);
  check('pact-mates’ stones never join: Blue at A8 is refused, leaving Red at A9 with none, though together they would breathe', !o.ok && o.why === 'mate');
  b = board({ 3: ['A9'], 4: ['A7'], 1: ['B9', 'A6', 'B7'] });
  o = Go.place(N, b, at('A8'), 2, RB);
  check('a stone of another colour takes two pact-mates’ groups, each left alone with none', o.ok && o.caps === 2 && o.b[at('A9')] === 0 && o.b[at('A7')] === 0);
  b = board({ 3: ['B9'], 2: ['C9', 'A8', 'B8'], 4: ['A7', 'B7', 'C8'] });
  o = Go.place(N, b, at('A9'), 4, RB);
  check("a stone that takes first, then leaves its pact-mate breathing, stands: the mate's group checked once the taken are off", o.ok && o.caps === 2, 'caps ' + o.caps);
  // the count: an empty region whose edge touches Red and Blue alone is the pact's, never Red's nor Blue's
  b = board({ 3: ['A7', 'B7', 'C7', 'C8'], 4: ['C9'], 2: ['J1'] });
  const plain = Go.areas(N, b, 8), pk = (c) => (c === 3 || c === 4 ? 0 : null), withP = Go.areas(N, b, 8, pk);
  check('without pacts the corner bordered by Red and Blue is nobody’s', plain.terr[2] === 0 && plain.terr[3] === 0);
  check('with Red and Blue in a pact it is the pact’s: 4 points', withP.pact && withP.pact[0] === 4 && withP.terr[2] === 0 && withP.terr[3] === 0, JSON.stringify(withP.pact));
}

console.log('\n' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed ? 1 : 0);
