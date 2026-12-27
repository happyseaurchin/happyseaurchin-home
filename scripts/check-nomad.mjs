// check-nomad.mjs — NOMAD's core (nomad/engine.js) and its law (nomad/law.json), offline: no network, no model.
//
//   node scripts/check-nomad.mjs
//
// A small beach in memory keeps the wire's rules the engine leans on (append and supernest, one weaving of a window, a
// latch), a toy world stands where URB does, and the minds are scripted. What it proves is named in each line it prints:
// the walk and what a node keeps, the head's spindle and what it owes, the clock, the dice against the beach's own roller,
// the outcome's words, the scaling law exactly, the fence (what each call is never given), and the loop end to end.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { beach } from './nomad-beach.mjs';
const require = createRequire(import.meta.url), N = require('../nomad/engine.js');
const LAW = JSON.parse(readFileSync(new URL('../nomad/law.json', import.meta.url), 'utf8'));
let ok = 0, bad = 0;
const is = (what, got, want = true) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) ok++; else { bad++; console.log(`✗ ${what}\n    got  ${a}\n    want ${b}`); } };
const head = (t) => console.log('· ' + t);

// ── a toy world: a county, a village with its own map, an empty valley beside it ──
const HOME = 'http://toy/w/nomad', WORLD = 'http://toy/w/world', MILL = 'http://toy/w/mill';
function toy() {
  const w = beach();
  w.B[WORLD + '|spatial:toy'] = { _: { _: { _: { _: 'TOY entire — a flat wet country.' } } },
    1: { _: 'The March — reed and ditch, a day across.', 1: { _: 'Low Fen — a thousand lives.', 1: { _: 'Millbeck — a mill and six roofs (*:http://toy/w/mill:spatial:mill:11 — the yard, where the road comes in); a scenario stands on it.' }, 2: 'Eel Hythe — a landing of black posts.' }, 2: 'The Upland — sheep and wind.' } };
  w.B[MILL + '|spatial:mill'] = { _: { _: 'Map of Millbeck.' },
    1: { _: { _: 'The Mill — a wheel, not turning.', 1: 'SECRET-WHEEL the miller has jammed it himself.' }, 1: { _: { _: 'The yard — cobbles, a cart with no wheel.', 1: 'SECRET-YARD a purse is under the third cobble.' }, 1: { _: { _: 'A cart, one axle down.', 1: 'SECRET-CART the axle is sawn.' } } }, 2: 'The loft — sacks, and the light coming through the boards.' },
    2: { _: 'The Lane — a hedge both sides.', 1: 'The stile.' } };
  w.B[MILL + '|keeper:mill'] = { _: 'notes', 2: 'SECRET-STATE the sluice goes tonight.', 4: { _: 'SECRET-ARC the miller means to drown the beck.', 1: 'SECRET-ARC-ONE' }, 5: 'SECRET-WAYS' };
  w.B[MILL + '|roster:mill'] = { _: 'roles', 1: { _: 'The ditcher — mud to the knee and in no hurry.', 1: 'about 7; best (~9) with a spade; poor (~4) at talk', 2: 'To be paid.', 3: 'Broad, wet, unbothered.', 4: { 1: 'ditches', 2: 'eels' } } };
  const T = {}, voice = (addr, line) => { let n = T; for (const d of addr) { const k = d === '0' ? '_' : d; n = n[k] = n[k] || {}; } n._ = line; };
  [['12000300000', 'The third season.'], ['12000310000', 'The harvest.'], ['12000311000', 'First week.'], ['12000311100', 'The first day — low cloud.'], ['12000311150', 'Dusk — the light failing.']].forEach(([a, l]) => voice(a.replace(/0+$/, ''), l));
  T._ = Array.from({ length: 10 }).reduce((n) => ({ _: n }), 'the clock');
  w.B[WORLD + '|temporal:toy'] = T;
  w.B[WORLD + '|keeper:toy'] = { _: 'keeper', 4: { _: 'The fence of toy.', 1: 'No dragons.' } };
  const law = JSON.parse(JSON.stringify(LAW));
  law['5'] = { _: law['5']._, 1: 'ground *:http://toy/w/world:spatial:toy', 2: 'hours *:http://toy/w/world:temporal:toy:12000311150', 3: 'fence *:http://toy/w/world:keeper:toy:4' };
  return { w, law };
}
const WEIGH = (o) => Object.entries(o).map(([n, v]) => `${n} | ${v}`).join('\n');
function minds(script) {
  const asked = [];
  return { asked, can: true, ask: async (f) => { asked.push(f); const s = script[f.call]; if (s === undefined) throw new Error('no script for ' + f.call); return typeof s === 'function' ? s(f, asked) : s; } };
}
const table = (w, law, mind, more) => N.open({ wire: w, mind, home: HOME, law, ...(more || {}) });

head('the law: a pscale block, and everything it names exists');
{
  const wrong = []; (function go(n, p) { if (typeof n === 'string') { if (!n.trim()) wrong.push(p + ' is empty'); return; } Object.keys(n).forEach((k) => { if (!/^(_|[1-9])$/.test(k)) wrong.push(p + k); go(n[k], p + (k === '_' ? '0' : k)); }); if (!N.face(n)) wrong.push(p + ' has no line'); })(LAW, '');
  is('only _ and 1 to 9, and every node has its line', wrong, []);
  const { w, law } = toy(), t = table(w, law, minds({}));
  for (const call of ['11', '12', '13', '14', '15', '16', '21', '22', '25', '41']) { const L = N.at(LAW, call), given = L['1']; is(`${call} names its size and length`, /^(small|large) \d+$/.test(L['3'])); is(`${call} says its shape`, typeof L['2'] === 'string'); is(`${call} is given something`, Object.keys(given).length > 1); }
  t.me.sheet = { _: 'x' }; const f = await t.frame('15', { place: '1110-11', t: t.start(), actors: [], lines: [], moment: 'm' });
  is('every organ a call names is one the engine keeps', [...new Set(['11', '12', '13', '14', '15', '16', '21', '22', '25', '41'].flatMap((c) => Object.entries(N.at(LAW, c)['1']).filter(([k]) => k !== '_').map(([, v]) => v.split(' — ')[0])))].every((o) => /^(place|hour|self|mine|moment|question|rules|above|actors|window|record|dice|uncovered|ways|fence|arc|kept|near|before|nine|spindle|ground|never|beside|coming|asked|stretch|form|lines)$/.test(o)));
  is('a frame carries the call\'s own words', f.system.includes('Keep the world true after a moment'));
}

head('physics: faces, what a node keeps, an accumulator and what it owes');
{
  const n = { _: { _: 'face', 1: 'held', 2: { _: 'more', 1: 'deep' } }, 1: 'child' };
  is('a face is what the underscores end in', N.face(n), 'face'); is('what it keeps', N.kept(n), ['held', 'more', 'deep']); is('a child is not kept', N.kept({ _: 'f', 1: 'c' }), []);
  const w = beach(); for (let i = 1; i <= 200; i++) await w.append('b', { block: 'p', content: { _: 'e' + i, 3: 'now' } });
  const b = w.B['b|p'], all = N.entries(b);
  is('200 entries in order', all.map((x) => N.face(x.e)).join() === Array.from({ length: 200 }, (_, i) => 'e' + (i + 1)).join());
  is('their addresses are the beach\'s', [all[8].slot, all[9].slot, all[89].slot, all[90].slot], ['9', '11', '99', '111']);
  is('the newest container is at most nine', N.head(b).now.length <= 9);
  const w2 = beach(), paid = []; for (let i = 1; i <= 100; i++) { await w2.append('b', { block: 'p', content: { _: 'e' + i } }); for (const o of N.owed(w2.B['b|p'])) { paid.push(o.address); await w2.write('b', { block: 'p', spindle: o.address, content: `S(${o.nine.length})` }); } }
  is('the dues fall at 10, 20 … 90, then 100 and 110', paid, ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '110', '120'].slice(0, paid.length));
  is('after them the head carries the span before it', N.head(w2.B['b|p']).before.length >= 1);
}

head('the clock: breaths, minutes, beats, the seven parts of a day, and carrying');
{
  const c = N.makeClock([9, 9, 9, 7, 7, 5, 3, 4]);
  is('a day named whole begins at its first moment', c.first('12000311150'), '12000311151.11');
  is('a breath', c.step('12000311151.11', N.RUNG.breath), '12000311151.12'); is('nine breaths make a minute', c.step('12000311151.19', N.RUNG.breath), '12000311151.21');
  is('a beat', c.step('12000311151.34', N.RUNG.beat), '12000311152.11'); is('a part of the day', c.step('12000311159.99', N.RUNG.part), '12000311161.11'); is('after deep night, the next day', c.step('12000311171.11', N.RUNG.part), '12000311211.11');
  is('a week', c.step('12000311171.11', N.RUNG.week), '12000312111.11'); is('the later of two', N.later('12000311151.12', '12000311151.11'), '12000311151.12');
}

head('the dice: the beach\'s own fair roller, and the word an outcome earns');
{
  const theirs = (seed) => { let h = createHash('sha256').update(seed).digest(), i = 0; const byte = () => { for (;;) { if (i >= h.length) { h = createHash('sha256').update(h).digest(); i = 0; } const b = h[i++]; if (b < 250) return b; } }, die = () => { let t = 0, r; do { r = byte() % 10 + 1; t += r; } while (r === 10); return t; }; const pos = die(), neg = die(); return { pos, neg }; };
  let same = true; for (let i = 0; i < 400; i++) { const a = await N.roll('s' + i), b = theirs('s' + i); if (a.pos !== b.pos || a.neg !== b.neg) same = false; }
  is('400 seeds roll as bsp-mcp\'s deterministicLuck does', same);
  const bands = Array.from({ length: 7 }, (_, i) => /^(-?\d+)\s+(.+?)\s+—\s+(.*)$/.exec(LAW['3']['3'][i + 1])).map((m) => ({ edge: +m[1], word: m[2], means: m[3] }));
  const word = (O) => N.outcome(O, 5, 5, bands, 10).band;
  is('the bands\' edges', [11, 10, 5, 4, 1, 0, -1, -4, -5, -10, -11].map(word), ['overwhelming', 'clear', 'clear', 'marginal', 'marginal', 'stalemate', 'minor failure', 'minor failure', 'significant failure', 'significant failure', 'catastrophic']);
  is('past ten reaches one scale, past twenty two', [10, 11, 20, 21, -11, -21].map((O) => N.outcome(O, 5, 5, bands, 10).reach), [0, 1, 1, 2, -1, -2]);
  const r = N.readWeighing('**Bram** | ROLL | C+8 seasoned climber | C-1 cold hands | S+1 old rope | S-3 rain | D5 a wall | SEEKS\nAda | SIMPLE\nNobody | ROLL', ['Ada', 'Bram']);
  is('the sums are the code\'s', [r.Bram.E, r.Bram.seeks, r.Ada.roll, Object.keys(r).length], [0, true, false, 2]);
}

head('the scaling law: every rung of the world hears the same number of lines');
{
  const die = {}; for (let k = 0; k < 9; k++) for (let f = 1; f <= 9; f++) die[10 * k + f] = 10 ** -(k + 1);
  const luck = {}; for (const a in die) for (const b in die) luck[a - b] = (luck[a - b] || 0) + die[a] * die[b];
  const heard = (E, j) => 10 ** j * Object.entries(luck).reduce((s, [l, p]) => s + (Math.abs(E + +l) >= 10 * j + 1 ? p : 0), 0);
  is('evenly matched, a rung holding 10^j people hears 10/11 of a line a round, whatever j', [1, 2, 3, 4, 5].map((j) => +heard(0, j).toFixed(3)), [0.909, 0.909, 0.909, 0.909, 0.909]);
  is('with skill in the world the number is higher, and still the same at every wide rung', new Set([2, 3, 4, 5].map((j) => heard(6, j).toFixed(2))).size, 1);
}

head('an echo is not news: what already presses on an act is never told again');
{
  const bands = [{ edge: 1, word: 'done', means: '' }, { edge: -999, word: 'not', means: '' }], r = (E, pos, neg, T) => N.outcome(E, pos, neg, bands, 10, T).reach;
  is('a failure under the press of the last one stays where it is', [r(-13, 1, 8, -10), r(-13, 1, 8, 0)], [0, -1]);
  is('the same thing done against that press is heard', [r(-13, 25, 3, -10), r(-3, 13, 3, 0)], [1, 0]);
  const C = N.makeClock([9, 9, 9, 7, 7, 5, 3, 4]); is('breaths in a minute, a beat, a part, a day', [C.turn(-1), C.turn(0), C.turn(1), C.turn(2)], [9, 81, 729, 5103]);
  is('and between two moments', [C.since('12000311151.21', '12000311151.31'), C.since('12000311159.99', '12000311161.11')], [9, 1]);
}

head('the fence: what each call is given, and what it is never given');
{
  const { w, law } = toy(), t = table(w, law, minds({}));
  t.me.name = 'Ada'; t.me.sheet = { _: 'a ditcher', 3: { _: 'broad' } };
  const c = { place: '1110-11', t: t.start(), actors: [], lines: [], moment: 'The cart creaks.', dice: {} }, F = async (call, x) => { const f = await t.frame(call, { ...c, ...x }); return f.system + f.input; };
  for (const call of ['11', '12', '13', '14', '41']) is(`${call} holds nothing the place keeps`, /SECRET/.test(await F(call)), false);
  is('the weaver is given what the place keeps when an act that sought it comes off', /SECRET-YARD/.test(await F('14', { found: true })));
  is('and never the arc', /SECRET-(ARC|STATE)/.test(await F('14', { found: true })), false);
  const h = await F('15'); is('the keeper is given all of it', ['SECRET-YARD', 'SECRET-CART', 'SECRET-WHEEL', 'SECRET-ARC', 'SECRET-STATE', 'No dragons'].every((x) => h.includes(x)));
  is('a reference in a line never reaches a mind', /\*:http/.test(h + (await F('11')) + (await F('21', { ground: '1120' }))), false);
  is('the place is told widest first, to the thing in the room', (() => 1)() && (await t.frame('11', c)).input.indexOf('Low Fen') < (await t.frame('11', c)).input.indexOf('The yard'));
  is('the hour is the world\'s', (await t.frame('11', c)).input.includes('Dusk — the light failing.'));
  is('an hour nobody wrote is still named', (await t.hours('12000311261.11')).part, 'dark');
  const ways = await t.ways('1110-11'); is('ways: the room beside, the lane, then the next holding, each longer', ways.map((x) => [x.name, x.to, x.takes]), [['The loft', '1110-12', 'breath'], ['The Lane', '1110-21', 'minute'], ['Low Fen', '1100', 'beat'], ['Eel Hythe', '1120', 'beat'], ['The Upland', '1200', 'part']]);
  is('a newcomer\'s doors are the lines that carry ground of their own', (await t.doors()).map((d) => [d.name, d.place]), [['Millbeck', '1110-11']]);
}

head('the loop: two say, one weaves, the rest read it, the world answers');
{
  const { w, law } = toy(), said = [];
  const script = {
    13: WEIGH({ Ada: 'ROLL | C+9 strong back | S+30 the whole yard helping | D5 a cart | SEEKS', Bram: 'SIMPLE' }),
    14: 'SEEN Ada sets her shoulder to the cart and it goes over. “Mind your feet, all of you,” says Bram.\nTO Ada The axle was sawn.\nTO Bram You see her smile.\nWAY Bram 1110-21\nGAINS Ada a wheel-pin · from the cart\nWHEN minute',
    15: 'STANDS The cart lies on its side.\nDOES the miller · comes to the door with a lamp\nDOES Bram · walks into the beck\nABOVE A cart went over at the mill as if it were hay.',
    11: (f) => 'You heard it: “Mind your feet, all of you.” ' + (f.input.includes('The axle was sawn') ? 'KNOWS' : 'DOES-NOT-KNOW'), 16: 'nine passed',
  };
  const mA = minds(script), mB = minds(script), A = table(w, law, mA, (k) => said.push(k)), B = table(w, law, mB);
  const role = (await A.roles('1110-11'))[0]; is('a role the holding offers', [role.name, role.sheet['1'].slice(0, 7)], ['The ditcher', 'about 7']);
  is('taken up under a key', (await A.be('Ada', 'key-ada', role)).ok); is('a taken name is refused', (await B.be('Ada', 'x', role)).taken, true); is('and a wrong key', (await B.be('Ada', 'wrong')).ok, false);
  await B.be('Bram', 'key-bram', { sheet: { _: 'a carter', 3: { _: 'Thin, red-eared.' } } });
  const e = await A.enter('1110'); await B.enter('1110-11'); is('a holding is entered at its door', [e.place, e.name, e.quiet], ['1110-11', 'The yard', true]);
  is('an arrival is seen by its look, not its name', N.face(e.entry), 'Someone comes in off the road: broad, wet, unbothered.');
  await A.say('Ada heaves at the cart.'); await B.say('“Mind your feet, all of you,” says Bram.'); await A.say('Ada heaves at the cart with her shoulder.');
  is('one line a hand, the last one standing', (await A.lines('1110-11', 0)).map((l) => l.text), ['Ada heaves at the cart with her shoulder.', '“Mind your feet, all of you,” says Bram.']);
  const [a, b] = await Promise.all([A.weave(), B.weave()]), win = a.ok ? a : b, lose = a.ok ? b : a; is('one weaving of a window', [win.ok, lose.ok, lose.lost], [true, false, true]);
  await win.kept;
  const p = win.entry['5']; is('what only each one had', [p['1']._, p['2']._], ['The axle was sawn.', 'You see her smile.']); is('who goes where, and when they arrive', [p['2']['3'], p['1']['3']], ['1110-21', undefined]);
  is('the clock moved a minute', win.entry['2'], '12000311151.21'); is('the numbers are kept beside the words', /^C\+9 strong back, S\+30 .*, D5 a cart; dice \d+ − \d+; \+\d+, overwhelming$/.test(p['1']['2']));
  is('an act that sought and came off opened what the place keeps', mA.asked.concat(mB.asked).some((f) => f.call === '14' && f.input.includes('SECRET-YARD')));
  const ha = await A.hear(win.entry, win.slot, '1110-11'), hb = await B.hear(win.entry, win.slot, '1110-11');
  is('each applies only what is theirs', [ha.next, hb.next, A.carried(A.me.sheet).pop(), B.carried(B.me.sheet).some((x) => /pin/.test(x))], ['', '1110-21', 'a wheel-pin — from the cart', false]);
  is('and never twice', await A.hear(win.entry, win.slot, '1110-11'), null);
  const ta = await A.tell(win.entry, win.slot, '1110-11', ha.only), tb = await B.tell(win.entry, win.slot, '1110-11', hb.only); is('one is told what she found, the other is not', [/ KNOWS/.test(ta), / DOES-NOT-KNOW/.test(tb)], [true, true]);
  is('a telling is kept as their own story, latched', [N.entries(w.B[HOME + '|history:Ada']).length, w.L[HOME + '|history:Ada']], [1, 'key-ada']);
  A.forget('stands:1110-11'); is('the place stands as the moment left it', await A.stands('1110-11'), 'The cart lies on its side.');
  is('the place\'s people are already about to', (await A.lines('1110-11', 0)).filter((l) => l.kind === 'figure').map((l) => l.who + ': ' + l.text)[0], 'the miller: comes to the door with a lamp');
  const O = +/; ([+−]?)(\d+), /.exec(p['1']['2'])[2], n = Math.floor((O - 1) / 10), up = ['1110-10', '1110', '1100', '1000', '0'];
  for (let j = 0; j < 5; j++) is(`reach ${j + 1} of ${n}`, N.entries(w.B[HOME + '|pool:' + up[j]]).filter((x) => x.e['4'] === 'event').map((x) => x.e['7']), j < Math.min(n, 5) ? ['+' + (Math.min(n, 5) - j)] : []);
  A.forget('pool:1110-10'); is('and the next weighing is pressed by it, ten for one', /The Mill, \+\d, .*: A cart went over at the mill/.test((await A.frame('13', { place: '1110-11', t: A.me.t, actors: ['Ada'], lines: [] })).input));
}

head('a line that is lost is asked for again; a telling that invents a voice is not kept');
{
  const { w, law } = toy(); let n = 0, k = 0;
  const m = minds({ 13: 'Ada | SIMPLE', 14: () => (n++ ? 'SEEN “Is anyone there at all?” Nobody is.' : 'SEEN She calls out.'), 15: 'STANDS quiet', 11: () => (k++ ? 'You call.' : 'You call. “Only the ghosts, my dear.”'), 16: 'x' }), A = table(w, law, m);
  await A.be('Ada', 'k', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } }); await A.enter('1110-11'); await A.say('“Is anyone there at all?”'); const r = await A.weave(); await r.kept;
  is('woven twice, the second time with what was said', [n, N.face(r.entry).includes('Is anyone there at all?')], [2, true]); is('told twice, the invented voice gone', [await A.tell(r.entry, r.slot, '1110-11', ''), k], ['You call.', 2]);
}

head('a line that lands while somebody is weaving is nobody\'s lost word');
{
  const { w, law } = toy(); let B; const slow = async () => { await B.stage('1110-11', 'Bram', 'Bram shouts.', 'character'); const l = w.B[HOME + '|liquid:pool:1110-11']; N.entries(l).filter((x) => x.e['1'] === 'Bram').forEach((x) => { x.e['6'] = '2000-01-01T00:00:00.000Z'; }); return 'SEEN She waits.'; };
  const m = minds({ 13: 'Ada | SIMPLE', 14: 'SEEN She waits.', 15: 'STANDS still', 11: 'x', 16: 'x' }), ask0 = m.ask; m.ask = async (f) => (f.call === '14' ? slow() : ask0(f)); const A = table(w, law, m); B = table(w, law, m);
  await A.be('Ada', 'k', { sheet: { _: 'a', 3: { _: 'Broad' } } }); await B.be('Bram', 'k', { sheet: { _: 'b', 3: { _: 'Thin' } } }); await A.enter('1110-11'); await B.enter('1110-11'); await A.say('Ada waits.');
  const r = await A.weave(); await r.kept; is('it was not woven', Object.values(r.entry['5']).map((x) => x['1']), ['Ada']); is('and it still stands for the next moment', (await A.lines('1110-11', 0)).filter((l) => l.kind === 'character').map((l) => l.who + ': ' + l.text), ['Bram: Bram shouts.']);
}

head('a mind that fails a newcomer shows them the place in its own words, never its instructions');
{
  const { w, law } = toy(), m = minds({ 15: 'STANDS still' }); m.ask = async (f) => { if (f.call === '11') throw new Error('gone'); return 'STANDS still'; }; const A = table(w, law, m); await A.be('Ada', 'k', { sheet: { _: 'a', 3: { _: 'Broad' } } });
  is('the yard, as it is written', await A.look(await A.enter('1110-11')), 'The yard — cobbles, a cart with no wheel.');
}

head('ground nobody has written is written once, from the lines above it');
{
  const { w, law } = toy(), m = minds({ 21: '0 | Black posts in slack water. | The ferryman, Orl, has not been seen since the frost.\n1 | The landing | \n11 | The top of the steps. | A rope still wet.\n12 | The net loft. | Orl is in it.', 15: 'STANDS still' }), A = table(w, law, m);
  await A.be('Ada', 'k', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } }); const e = await A.enter('1120');
  is('entered at the room the road comes in by', [e.place, e.name], ['1120-11', 'The top of the steps.']); is('it was written from the spindle above', m.asked[0].input.includes('Eel Hythe') && m.asked[0].input.includes('Low Fen'));
  const given = async (call, found) => { const t = (await A.frame(call, { place: '1120-11', t: A.me.t, moment: 'x', actors: [], lines: [], found })).input; return [/rope still wet/.test(t), /Orl is in it/.test(t)]; };
  is('what the room you stand in keeps, and the next one, is in no telling', await given('11'), [false, false]); is('nor given to whoever weaves', await given('14', false), [false, false]);
  is('until an act that sought it comes off, and then only here', await given('14', true), [true, false]); is('and the keeper has it always', (await given('15'))[0]);
  const B = table(w, law, minds({ 15: '' })); await B.be('Bram', 'k', { sheet: { _: 'b' } }); is('the next to come finds the same ground', (await B.enter('1120')).name, 'The top of the steps.');
}

head('with no mind in the room the two dice still answer');
{
  const { w, law } = toy(), A = table(w, law, { can: false }); await A.be('Ada', 'k', { sheet: { _: 'a ditcher' } }); await A.enter('1110-11'); await A.say('Ada tries the door.');
  const tick = () => new Promise((r) => setTimeout(r, 4)), way = async (t) => { await tick(); await A.say(t); const r = await A.weave(); return r.entry['5']['1']['3']; };
  is('and a way can still be taken, without the dice', [await way('I take the way to the Lane.'), await way('I take the way to nowhere.')], ['1110-21', undefined]); await tick(); await A.say('Ada tries the door.');
  const r = await A.weave(); is('a yes or a no, and how far', [r.ok, /^Ada tries the door\.\n— [^;]+\.$/.test(N.face(r.entry))], [true, true]);
}

head('a crowd at one door sits at many tables, and no block runs hotter for it');
{
  const { w, law } = toy(), quiet = minds({ 11: 'You see the yard.', 15: 'STANDS still', 16: 'x' }), all = [];
  for (let i = 0; i < 23; i++) { const g = table(w, law, quiet); await g.be('P' + i, 'k', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } }); await g.enter('1110-11'); all.push(g); }
  const at = {}; all.forEach((g) => { at[g.me.place] = (at[g.me.place] || 0) + 1; });
  is('five to a table, the next table opened as each fills', at, { '1110-11': 5, '1110-11-2': 5, '1110-11-3': 5, '1110-11-4': 5, '1110-11-5': 3 });
  all[0].forget('live:1110'); is('one line a table, in the holding\'s own block', (await all[0].living('1110')).map((l) => l.names.length), [5, 5, 5, 5, 3]);
  is('a second table hears the room it is in before anything wider', (await all[9].wider('1110-11-2')).map((x) => x.place), ['1110-11', '1110-10', '1110', '1100', '1000', '0']);
  is('and stands in the same room', [all[9].roomOf(all[9].me.place), N.nameOf(((await all[9].chain('1110-11-2')).pop() || {}).face)], ['1110-11', 'The yard']);
  const top = await all[0].lights('0'); is('one light a rung, from the whole world down', [top.below.length, top.below[0].name, (await all[0].lights('1100')).below[0].place], [1, 'The March', '1110']);
  all[0].forget('live:1110'); is('two who go together are found one table', [await all[0].seat('1110-11', 2), await all[0].seat('1110-11', 3)].map((x) => x.split('-')[2]), ['5', '6']);
  is('a crowd is scales of its own: table 34 has the thirties above it, then the room', (await all[0].wider('1110-11-34')).slice(0, 3).map((x) => x.place), ['1110-11-30', '1110-11', '1110-10']);
  // the wider rungs are written by whoever finds them stale, never by everybody
  const n0 = w.writes; for (const g of all) await g.mark(['x']); is('twenty-three tables keeping their lines write about once each', w.writes - n0 <= 23 + 4, true);
}

head('the author, the designer and the observer each have a hand, and only the block it lands in is different');
{
  const { w, law } = toy(), m = minds({ 11: 'x', 13: 'Ada | SIMPLE', 14: 'SEEN She waits.', 15: 'STANDS still', 16: 'x', 41: (f) => (f.input.includes('SECRET') ? 'LEAK' : 'A ballad of the yard.') }), A = table(w, law, m);
  await A.be('Ada', 'k', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } }); await A.enter('1110-11');
  await A.happen('1110-10', 'A cart went over.', -1); const near = async (t) => /A cart went over/.test((await A.frame('13', { place: '1110-11', t, actors: ['Ada'], lines: [] })).input), t0 = A.me.t; is('news of the next room is stale in a beat', [await near(t0), await near(A.clock().step(A.clock().step(t0, 0), 0))], [true, false]);
  await A.happen('1100', 'Smoke on the ridge.', -2); is('an author\'s event presses on every place beneath it', /Low Fen, −2, .*: Smoke on the ridge\./.test((await A.frame('13', { place: '1110-11', t: A.me.t, actors: ['Ada'], lines: [] })).input));
  await A.write('1110', '11', 'The yard — flooded to the step.', 'NEW-SECRET an eel-trap'); const f11 = (await A.frame('11', { place: '1110-11', t: A.me.t, moment: 'x' })).input, f15 = (await A.frame('15', { place: '1110-11', t: A.me.t, moment: 'x', actors: [], lines: [] })).input;
  is('a line of ground is rewritten at this table, over the world\'s own', [f11.includes('flooded to the step'), f11.includes('NEW-SECRET'), f15.includes('NEW-SECRET')], [true, false, true]);
  await A.write('1110', '13', 'The cart shed — dry.', ''); is('and a place added beside it', (await A.ways('1110-11')).some((x) => x.name === 'The cart shed'));
  is('the world\'s own block is untouched', JSON.stringify(w.B[MILL + '|spatial:mill']).includes('flooded'), false);
  const L = JSON.parse(JSON.stringify(A.law())); L['3']['7']['1'] = 'seats 2'; A.setLaw(L); is('a designer\'s number is read where it stands', A.dial('371', 'seats', 5), 2);
  await A.say('Ada waits.'); const r = await A.weave(); await r.kept; is('an observer is given the record and nothing a place keeps', await A.show('1110-11', 'a ballad'), 'A ballad of the yard.');
}

head('what cannot be done is not done, and no dice are thrown for it');
{
  const { w, law } = toy(); let given = ''; const m = minds({ 13: (f) => { given = f.input; return 'Ada | CANNOT | nobody here flies\nBram | CANNOT | he carries no seal.'; }, 14: (f) => { given += '\n====\n' + f.input; return 'SEEN Ada beats her arms. Bram holds out an empty hand.\nTO Ada You feel foolish.'; }, 15: 'STANDS still', 16: 'x' }), A = table(w, law, m), B = table(w, law, m);
  is('read as it is said', N.readWeighing('Ada | CANNOT | nobody here flies.\nBram | **CANNOT** — he carries no seal\nCy | ROLL | C+3 x | D5 y', ['Ada', 'Bram', 'Cy']), { Ada: { cannot: 'nobody here flies', forces: [], E: 0 }, Bram: { cannot: 'he carries no seal', forces: [], E: 0 }, Cy: { roll: true, seeks: false, forces: [{ k: 'C', v: 3, why: 'x' }], D: 5, asks: 'y', E: -2 } });
  for (const [g, n] of [[A, 'Ada'], [B, 'Bram']]) { await g.be(n, 'k', { sheet: { _: 'a ditcher', 3: { _: 'Broad' }, 4: 'a spade' } }); await g.enter('1110-11'); } await A.say('Ada flies over the mill.'); await B.say('Bram takes out the seal he always had.');
  const r = await A.weave(); await r.kept; is('the judge is shown what the world does not hold, and what each one carries', [/No dragons\./.test(given.split('====')[0]), /carries: a spade/.test(given.split('====')[0])], [true, true]);
  is('the weaver is told so plainly', /Ada: CANNOT, nobody here flies\.\nBram: CANNOT, he carries no seal\./.test(given.split('====')[1])); is('and it is kept beside their name, with no dice', [r.entry['5']['1']['2'], r.reach], ['cannot: nobody here flies', 0]);
}

head('what people carry is a list the code keeps: a thing is in one place at a time');
{
  is('a line of belongings, taken apart', N.kit('bread (a heel less, for the watch), a blanket, a knife; unhurt'), { list: ['bread (a heel less, for the watch)', 'a blanket', 'a knife'], hurt: '' });
  is('each with where it came from, and a hurt told from a thing', N.kit('a staff — cut at a crossroads, years ago; a bowl — his mother’s; a gash on the left hand'), { list: ['a staff — cut at a crossroads, years ago', 'a bowl — his mother’s'], hurt: 'a gash on the left hand' });
  const many = Array.from({ length: 23 }, (_, i) => 'thing ' + i); is('any number of things, nine to a digit', N.unpack(N.pack(many)), many);
  const W = { Ada: ['a worn blade — from the start', 'bread — from the start'], Bram: ['a rope — from the start'] }, L = (said, lying) => { const r = N.ledger(W, lying || [], said, 'the yard'); return [r.people.Ada, r.people.Bram, r.lying]; };
  const gave = [{ got: [], lost: ['a worn blade — from the start'] }, { got: ['a worn blade — from Ada'], lost: [] }, []];
  is('given, told from the giver’s side', L({ lost: [{ who: 'Ada', thing: 'the blade', to: 'Bram' }] }), gave); is('or from the taker’s', L({ got: [{ who: 'Bram', thing: 'her worn blade', from: 'Ada' }] }), gave);
  is('or from both, and still only once', L({ lost: [{ who: 'Ada', thing: 'the blade', to: 'Bram' }], got: [{ who: 'Bram', thing: 'the worn blade', from: 'Ada' }] }), gave);
  const none = { got: [], lost: [] };
  is('nobody hands on or loses what they have not got', L({ got: [{ who: 'Bram', thing: 'a crown', from: 'Ada' }], lost: [{ who: 'Bram', thing: 'a crown', to: 'gone' }] }), [none, none, []]);
  is('a heel of the bread is not the bread', L({ lost: [{ who: 'Ada', thing: 'a heel of bread', to: 'Bram' }], got: [{ who: 'Bram', thing: 'a heel of bread', from: 'Ada' }] }), [none, { got: ['a heel of bread — from Ada'], lost: [] }, []]);
  is('put down, it lies there', L({ lost: [{ who: 'Bram', thing: 'the rope', to: 'left here' }] }), [none, { got: [], lost: ['a rope — from the start'] }, ['a rope']]);
  is('and anyone may pick it up', L({ got: [{ who: 'Ada', thing: 'the rope', from: 'here' }] }, ['a rope']), [{ got: ['a rope — picked up at the yard'], lost: [] }, none, []]);
  is('used up, it is nowhere', L({ lost: [{ who: 'Ada', thing: 'the bread', to: 'gone, eaten' }] }), [{ got: [], lost: ['bread — from the start'] }, none, []]);
  is('what comes from the world comes with where from', L({ got: [{ who: 'Ada', thing: 'a brass key', from: 'the miller' }] })[0].got, ['a brass key — from the miller']);
  // and at a table, over several moments, on everybody's own sheet
  const { w, law } = toy(), given = []; let i = 0; const script = ['SEEN Ada gives Bram her knife, and it catches her palm.\nTO Ada It stings.\nGAINS Bram the knife · from Ada\nHURT Ada a shallow cut across the palm', 'SEEN Bram lets the blanket fall by the cart. Cleo has watched him do it.\nLOSES Bram the blanket · to left here\nGAINS Bram bread · from Cleo', 'SEEN Ada takes up the blanket. Her palm has closed.\nGAINS Ada the blanket · from here\nHURT Ada unhurt'];
  const m = minds({ 13: (f) => { given.push(f.input); return 'Ada | SIMPLE\nBram | SIMPLE'; }, 14: (f) => { given.push(f.input); return script[i++]; }, 15: 'STANDS the yard, quiet', 11: 'x', 16: 'x' }), T = {};
  for (const [n, k] of [['Ada', 'a'], ['Bram', 'b'], ['Cleo', 'c']]) { T[n] = table(w, law, m); await T[n].be(n, k, { sheet: { _: n + ' of the fen', 3: { _: 'Broad' }, 4: '' } }); await T[n].enter('1110-11'); }
  await T.Ada.mark(['Ada', 'Bram', 'Cleo']); const has = (n) => T[n].carried(T[n].me.sheet).map(N.what), stood = async (n) => { const t = table(w, law, m); await t.be(n, n[0].toLowerCase()); return t.carried(t.me.sheet).map(N.what); };
  is('everybody begins with a list', has('Ada'), ['bread', 'a blanket', 'a knife', 'the plain tools of their trade']);
  const turn = async () => { await T.Ada.say('Ada does a thing.'); await T.Bram.say('Bram does a thing.'); const r = await T.Ada.weave(); await r.kept; const h = {}; for (const n of ['Ada', 'Bram']) h[n] = await T[n].hear(r.entry, r.slot, r.place); return { r, h }; };
  const one = await turn(); is('a knife given: hers no more, and his', [has('Ada').filter((x) => /knife/.test(x)), has('Bram').filter((x) => /knife/.test(x)), one.h.Bram.turn.got.pop()], [[], ['a knife', 'a knife'], 'a knife — from Ada']);
  is('she is hurt, and it is told her', [T.Ada.hurtOf(T.Ada.me.sheet), one.h.Ada.turn.hurt, one.h.Ada.turn.lost], ['a shallow cut across the palm', 'a shallow cut across the palm', ['a knife']]);
  given.length = 0; const two = await turn(); is('the hurt stays, and whoever weighs the next act is given it', [/hurt: a shallow cut across the palm/.test(given[0]), T.Ada.hurtOf(T.Ada.me.sheet)], [true, 'a shallow cut across the palm']);
  is('one who only stood by is in the book too, and no line of theirs is spent', Object.values(two.r.entry['5']).filter((x) => x['1'] === 'Cleo').map((x) => [x['6'], N.unpack(x['5']['2'])]), [['stood by', ['bread — from the start']]]);
  is('what was put down lies at the place, for everyone to see', [await table(w, law, m).lying('1110-11'), /Lying here, for anyone to take: a blanket\./.test(await table(w, law, m).stands('1110-11'))], [['a blanket'], true]);
  await T.Cleo.hear(two.r.entry, two.r.slot, two.r.place); is('and her own page settles her own sheet', [has('Cleo').includes('bread'), await stood('Cleo')], [false, ['a blanket', 'a knife', 'the plain tools of their trade']]);
  given.length = 0; await turn(); is('picked up, it is hers and lies there no longer; and the hurt has closed', [has('Ada').filter((x) => /blanket/.test(x)).length, await table(w, law, m).lying('1110-11'), T.Ada.hurtOf(T.Ada.me.sheet)], [2, [], '']);
  is('what is kept on the beach is what the page shows', await stood('Ada'), has('Ada'));
  const old = table(w, law, m); w.B[HOME + '|passport:Old'] = { _: 'a monk', 3: { _: 'Tall', 1: '1110-11' }, 4: 'a staff of pale wood, a wooden bowl; a bruised shin' }; await old.be('Old', 'k'); is('a sheet from before is read as a list', [old.carried(old.me.sheet), old.hurtOf(old.me.sheet)], [['a staff of pale wood', 'a wooden bowl'], 'a bruised shin']);
}

head('what a quick mind does wrong, and the engine puts right: old lines staged again, “none” said for nothing, and who “you” is');
{
  const { w, law } = toy(); let n = 0; const OLD = 'Ada sits down on the cold step of the mill.\nThe miller looks up from the sluice and says nothing at all.\nA dog comes round the corner of the yard and lies down.';
  const m = minds({ 11: 'You sit.', 13: 'Ada | ROLL | C+8 a steady hand | C0 nothing much | S-2 rain | D5 an old lock', 14: () => (++n === 1 ? `SEEN ${OLD}\nTO Ada none\nGAINS none\nHURT Ada none` : n === 2 ? `SEEN ${OLD}\nAda asks the miller for his key.\nThe miller shakes his head and turns his back on her.` : 'SEEN Ada asks the miller for his key.\nThe miller puts down his spade.'), 15: 'STANDS She is on the step.\nNEWS none\nGONE none', 16: 'x' }), A = table(w, law, m);
  await A.be('Ada', 'k', { sheet: { _: 'The ditcher — mud to the knee.', 3: { _: 'Broad' } } }); await A.enter('1110-11'); const go = async (t) => { await new Promise((ok) => setTimeout(ok, 15)); await A.say(t); const r = await A.weave({ play: async () => ({ pos: 4, neg: 2 }) }); await r.kept; return r; };
  const a = await go('I sit down on the step.'), b = await go('I ask the miller for his key.'), c = await go('I ask the miller for his key.');
  is('the first time it is all told', N.face(a.entry), OLD); is('staged again, it is dropped, and what is new stays', N.face(b.entry), 'Ada asks the miller for his key.\nThe miller shakes his head and turns his back on her.'); is('one line alone may well be the same thing done twice', N.face(c.entry), 'Ada asks the miller for his key.\nThe miller puts down his spade.');
  is('“none” is nothing: no private word, no hurt, nobody’s news', [N.face(a.entry['5']['1']), a.entry['5']['1']['5'], Object.values(w.B[HOME + '|liquid:pool:1110-11'] || {}).some((x) => /none/i.test(N.face(x)))], ['', undefined, false]);
  is('a force of nothing is no force', a.dice.Ada.forces.map((f) => f.why), ['a steady hand', 'rain']); is('whoever is told is told by name', /\[WHO YOU ARE[^\]]*\]\nAda — The ditcher/.test((await A.frame('11', { place: '1110-11', t: A.me.t, moment: 'x' })).input));
}

head('a place is written by saying what is wanted there, by whoever may write it, and another hand sees that it has changed');
{
  const { w, law } = toy(), m = minds({ 25: (f) => (f.input.includes('nonsense') && !f.input.includes('NOT KEPT') ? 'Certainly! A lovely idea.' : 'Here it is:\n110 | The yard — swept, and a cart with one new wheel.\n12 | The loft — sacks, and a bell-rope through the boards. | The rope is new.\n3 | The bell tower — a stub of stone.\n31 | The foot of the ladder — straw. | A boot print too small for anybody here.\n301 | Nowhere — it has a nought in it.\n11111 | Too deep — by far.') });
  const A = table(w, law, m), B = table(w, law, minds({})), kept15 = async (g) => (await g.frame('15', { place: '1110-11', t: g.start(), moment: 'x', actors: [], lines: [] })).input, was = await B.written('1110');
  const r = await A.scribe('1110-11', 'A bell tower beyond the mill, and mend that cart'), f = m.asked[0].input;
  is('the pen is given every line with its address, what it keeps, and what was said', [/^11 \| The yard — cobbles, a cart with no wheel\. \| SECRET-YARD/m.test(f), /^0 \| Map of Millbeck\./m.test(f), f.includes('A bell tower beyond the mill'), f.includes('No dragons')], [true, true, true, true]);
  is('only lines that have a place are written', [r.ok, r.done.map((x) => x.path)], [true, ['11', '12', '3', '31']]);
  is('a line changed keeps its secret, a new one brings its own, and what stands beneath is not lost', [(await kept15(A)).includes('one new wheel'), (await kept15(A)).includes('SECRET-YARD'), (await kept15(A)).includes('SECRET-CART') || JSON.stringify((await A.surface('1110')).b).includes('SECRET-CART'), N.kept(N.at((await A.surface('1110')).b, '31'))], [true, true, true, ['A boot print too small for anybody here.']]);
  is('it can be walked to', (await A.ways('1110-11')).some((x) => x.name === 'The bell tower')); is('no secret in what a player is told', (await A.frame('11', { place: '1110-11', t: A.start(), moment: 'x' })).input.includes('SECRET'), false);
  B.forget('ground:1110'); is('another page sees that it has changed', (await B.written('1110')) !== was); is('an answer with no line in it is asked for again', [(await A.scribe('1110-11', 'nonsense')).ok, m.asked.length], [true, 3]);
  const { w: w2, law: l2 } = toy(); l2['3']['7']['5'] = 'keepers Wren'; const n = minds({ 25: '11 | The yard — under snow.' }), O = table(w2, l2, n, { open: true }); await O.be('Ada', 'key-ada', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } });
  is('in the open world a player is refused before their AI is asked', [(await O.scribe('1110-11', 'snow')).ok, n.asked.length], [false, 0]); const wren = { name: 'Wren', key: 'key-wren' }; await O.pen('Wren', 'key-wren');
  is('and a keeper writes by it under their own key', [(await O.scribe('1110-11', 'snow', wren)).ok, N.face(N.at(w2.B[HOME + '|ground:Wren'], '111011')), w2.L[HOME + '|ground:Wren']], [true, 'The yard — under snow.', 'key-wren']);
}

head('who may write is a rule: anyone at a table of your own, and in the open world only the names it gives');
{
  const { w, law } = toy(); law['3']['7']['5'] = 'keepers Wren, Moss'; const m = minds({ 11: 'x', 15: 'STANDS still', 16: 'x', 21: '0 | Black posts. | OLD-SECRET\n1 | The landing | \n11 | The steps. | A rope still wet.' }), open = { open: true };
  const O = table(w, law, m, open), own = table(w, law, m), sees = async (g, p) => { g.forget('ground:Wren'); g.forget('ground:1110'); g.forget('events:Wren'); return (await g.frame('11', { place: p || '1110-11', t: g.start(), moment: 'x' })).input; };
  is('the names, and anyone', [O.writers(), own.writers(), O.may('Ada'), own.may('Ada')], [['Wren', 'Moss'], null, false, true]);
  await O.be('Ada', 'key-ada', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } });
  is('a player there may not', [(await O.write('1110', '11', 'A palace.', undefined)).ok, (await O.happen('1100', 'A flood.', -2)).ok, (await O.pen('Ada', 'key-ada')).ok], [false, false, false]);
  w.B[HOME + '|ground:1110'] = { _: { _: { _: 'x' } }, 1: { 1: { _: 'GRAFFITI' } } }; is('and what somebody slips past the page is not heard', (await sees(O)).includes('GRAFFITI'), false); is('though at a table of their own it would be', (await sees(own)).includes('GRAFFITI'));
  delete w.B[HOME + '|ground:1110']; own.forget('ground:1110'); const wren = { name: 'Wren', key: 'key-wren' };
  is('a keeper takes up the pen with their key', [(await O.pen('Wren', 'key-wren')).ok, w.L[HOME + '|ground:Wren'], (await O.pen('Wren', 'another')).ok], [true, 'key-wren', false]);
  is('and writes over the world, at the world\'s own addresses', [(await O.write('1110', '11', 'The yard — flooded to the step.', undefined, wren)).ok, (await sees(O)).includes('flooded to the step'), N.face(N.at(w.B[HOME + '|ground:Wren'], '111011'))], [true, true, 'The yard — flooded to the step.']);
  is('what that line keeps is still kept, though nobody spoke of it', [(await sees(O)).includes('SECRET-YARD'), (await O.frame('15', { place: '1110-11', t: O.start(), moment: 'x', actors: [], lines: [] })).input.includes('SECRET-YARD')], [false, true]);
  await O.happen('1100', 'Smoke on the ridge.', -2, wren); is('what a keeper sets going presses on every place beneath it', /Low Fen, −2, .*: Smoke on the ridge\./.test((await O.frame('13', { place: '1110-11', t: O.start(), actors: ['Ada'], lines: [] })).input)); is('and stands in their own block, under their key', [N.entries(w.B[HOME + '|events:Wren']).length, w.L[HOME + '|events:Wren']], [1, 'key-wren']);
  await O.enter('1120'); is('ground first walked there is locked as it is made', w.L[HOME + '|ground:1120'], 'key-ada'); is('and a keeper may write over that too', [(await O.write('1120', '11', 'The steps — gone.', 'A new secret.', wren)).ok, (await sees(O, '1120-11')).includes('The steps — gone.'), (await sees(O, '1120-11')).includes('A new secret')], [true, true, false]);
  await own.write('1110', '11', 'The yard — swept.', undefined); is('at a table of your own a line changed keeps its secret too', (await own.frame('15', { place: '1110-11', t: own.start(), moment: 'x', actors: [], lines: [] })).input.includes('SECRET-YARD')); await own.write('1110', '11', 'The yard — swept.', ''); is('until it is taken away on purpose', (await own.frame('15', { place: '1110-11', t: own.start(), moment: 'x', actors: [], lines: [] })).input.includes('SECRET-YARD'), false);
}

head('a scene knows it is watched, and what is made of it goes out by a word that says nothing of the table');
{
  const { w, law } = toy(), m = minds({ 11: 'x', 13: 'Ada | SIMPLE', 14: 'SEEN She waits.', 15: 'STANDS still', 16: 'x', 41: 'The Yard\nA ballad of it.' }), A = table(w, law, m, { shelf: 'http://toy/w/shelf' }), O = table(w, law, m, { shelf: 'http://toy/w/shelf' }); await A.be('Ada', 'k', { sheet: { _: 'a', 3: { _: 'Broad' } } }); await A.enter('1110-11'); await A.say('Ada waits.'); await (await A.weave()).kept;
  is('nobody, then two', [await A.eyes('1110-11'), (await O.eye('1110-11', 'w1', ''), await O.eye('1110-11', 'w2', 'Moss'), A.forget('eyes:1110-11'), await A.eyes('1110-11'))], [[], ['someone', 'Moss']]); await O.eye('1110-11', 'w1', '', true); A.forget('eyes:1110-11'); is('and one goes', await A.eyes('1110-11'), ['Moss']);
  await O.eye('1110-11', 'w3', 'Reed'); is('a watcher takes a place somebody left', N.entries(w.B[HOME + '|eyes:1110-11']).length, 2);
  const text = await O.show('1110-11', 'a ballad'); is('kept', await O.keepTale('amber-cairn-reed', { text, form: 'a ballad', place: '1110-11', by: 'Moss' }, 'tk'), { ok: true, word: 'amber-cairn-reed' });
  const t = await A.tale('amber-cairn-reed'); is('read by its word alone, with where and when it was', [t.text, t.by, t.form, /^the yard, /.test(t.where)], ['The Yard\nA ballad of it.', 'Moss', 'a ballad', true]); is('and nothing in it leads to the table', JSON.stringify(w.B['http://toy/w/shelf|tale:amber-cairn-reed']).includes('nomad'), false);
  is('the table has a line of what was told of it', (await A.tales()).map((x) => [x.word, x.form]), [['amber-cairn-reed', 'a ballad']]); is('only its maker takes it down', [(await A.dropTale('amber-cairn-reed', 'no')).ok, (await O.dropTale('amber-cairn-reed', 'tk')).ok, await O.tale('amber-cairn-reed'), (await O.tales()).length], [false, true, null, 0]);
}

console.log(`${bad ? '✗' : '✓'} ${ok} held${bad ? `, ${bad} did not` : ''}`);
process.exit(bad ? 1 : 0);
