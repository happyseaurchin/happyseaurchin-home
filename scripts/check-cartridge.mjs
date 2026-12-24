#!/usr/bin/env node
/* scripts/check-cartridge.mjs — a level for Delve, checked before anyone plays it (lane delve-levels.1, 24 Dec 2026):
 *   node scripts/check-cartridge.mjs moor                      cartridge:moor as it stands on the beach
 *   node scripts/check-cartridge.mjs saltmine --file s.json    one not on the beach yet
 *   … --maps 60      how many maps to make and walk (24 unless said)
 *   … --map 7        and draw one of them, seed 7, in letters
 *   … --play         and let a simple party of three go over it, beside the keep, to see how hard it is (about a minute)
 *   node scripts/check-cartridge.mjs --ways                    the instructions, ways:cartridge, held against the engine
 *                                                              (--file <its json> for a draft not on the beach yet)
 * keel, at spine:delve-world: 'the engine walks it first … the walk decides whether it can be played'. The engine is the
 * page's own: keel's data and world taken from games/delve/game.html, scripts/delve-levels.js beside them, both run in node
 * with no page. What it prints first is Levels.report, the same words a maker sees at /games/delve?level=<name>&check: every
 * line the engine could not read, with its address; a run of maps made and walked, every chest, creature, key and wheel
 * reached; the treasure; who is met, and what never turns up. Then the same map made twice, letter for letter, because every
 * phone makes its own. Nothing is written. Exits 1 where the level cannot be played, or where two makings differ.
 * --ways: every word the instructions give is one the engine knows and every word it knows is given (its lands, its lives,
 * its traits, its bodies, its tiles, its sounds), the middling values and ends as they say, and a level made of their own
 * examples reads clean and is walked, so the block and scripts/delve-levels.js cannot drift apart unseen. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const args = process.argv.slice(2), after = (f) => { const i = args.indexOf(f); return i < 0 ? null : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : ''; };
const WAYS = args.includes('--ways'), name = WAYS ? 'ways' : (args[0] || '').replace(/^cartridge:/, '');
if (!/^[a-z][a-z0-9-]{0,17}$/.test(name)) { console.error('which level? node scripts/check-cartridge.mjs <name> [--file <its json>] [--maps 24] [--map <seed>] [--play]\n             node scripts/check-cartridge.mjs --ways\na name is small letters, digits and dashes, eighteen at most'); process.exit(2); }

/* the engine, as the page has it */
function engine() {
  const page = readFileSync(join(ROOT, 'games', 'delve', 'game.html'), 'utf8'), a = page.indexOf('// data.js — what the dungeon'), b = page.indexOf('// view.js — draws the world');
  if (a < 0 || b < 0) throw new Error('games/delve/game.html no longer holds keel\'s data and world where this looks for them');
  const ctx = vm.createContext({ console, Math, JSON, Object, Uint8Array, Float32Array, Float64Array, Int32Array });
  vm.runInContext(page.slice(a, b) + '\n;this.DATA = DATA; this.World = World;', ctx, { filename: 'keel.js' });
  vm.runInContext(readFileSync(join(ROOT, 'scripts', 'delve-levels.js'), 'utf8') + '\n;this.Levels = Levels;', ctx, { filename: 'delve-levels.js' });
  return ctx;
}

/* the cartridge, or the instructions: from a file, else from the beach */
let raw;
if (after('--file')) raw = JSON.parse(readFileSync(after('--file'), 'utf8'));
else {
  const block = WAYS ? 'ways:cartridge' : 'cartridge:' + name, r = await fetch(BEACH + '?block=' + encodeURIComponent(block), { headers: { Accept: 'application/json' } });
  if (!r.ok) { console.error(block + ' answered ' + r.status + (r.status === 404 ? ': there is no such block on the beach yet (try --file)' : '')); process.exit(1); }
  raw = await r.json();
}

if (WAYS) process.exit(ways(raw, engine()) ? 0 : 1);
/* a level that varies another: the other read first, from the beach, and the two made one, as the page does */
async function whole(b, deep) {
  const of = engine().Levels.variesOf(b); if (!of || deep > 3) return b;
  const r = await fetch(BEACH + '?block=' + encodeURIComponent('cartridge:' + of), { headers: { Accept: 'application/json' } });
  return r.ok ? engine().Levels.weave(await whole(await r.json(), deep + 1), b) : b;
}
raw = await whole(raw, 0);
const E = engine(), LV = E.Levels, L = LV.read(name, raw), many = Math.max(4, +after('--maps') || 24), rep = LV.report(L, many);
console.log('\n' + rep.lines.join('\n'));

/* the same map on every phone: two engines apart, the same seeds and places */
LV.install(L); const F = engine(); F.Levels.add(name, JSON.parse(JSON.stringify(raw)));
const same = [1, 2, 3, 4, 5, 6].every((s) => { const w = s % 2 ? '' : 'x' + s + 'y-1', q = (e) => { const d = e.Levels.make(name, s, w); return JSON.stringify([d.rows, d.things, d.foes, d.braziers, d.start]); }; return q(E) === q(F); });
console.log(same ? 'The same map on every phone that makes it.' : 'TWO PHONES WOULD MAKE DIFFERENT MAPS of it: the engine at fault, not the level.');

/* one map in letters: its tiles as the cartridge writes them, C a chest, c another holder of things, ! a fire, a creature by its number */
if (after('--map') != null) {
  const d = LV.make(name, +after('--map') || 1), g = d.rows.map((r) => r.split(''));
  const kinds = Object.keys(L.kinds), no = (k) => '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'.charAt(Math.max(0, kinds.indexOf(k)) % 20);
  d.things.forEach((t) => { g[t.y][t.x] = t.look === 'chest' || t.look === 'altar' ? 'C' : 'c'; }); d.braziers.forEach((b) => { g[b[1]][b[0]] = '!'; }); d.foes.forEach((f) => { g[f[2]][f[1]] = no(f[0].split('/').pop()); });
  console.log('\nseed ' + d.seed + ', ' + d.foes.length + ' creatures, ' + d.things.length + ' holders of things' + (d.walk.ok ? '' : ', NOT WALKED: ' + d.walk.why.join('; ')) + '\n' + g.map((r) => r.join('')).join('\n') + '\n' + kinds.map((k) => no(k) + ' ' + L.kinds[k].name).join('  ') + '  C a chest or an altar  c a crate, a sack, an urn, bones  ! a fire');
}

/* how hard it is: a party of three led by a simple hand (it goes to the nearest chest, fights what sees it, guards six blows in
   ten, drinks when low) over a few maps, and the same hand in the keep, which is keel's own measure of a fair delve */
function play(level, seed, secs) {
  const w = LV.world(level, { party: ['fighter', 'rogue', 'mage'], seed }), R = LV.randOf(seed * 7 + 1), D = E.DATA, near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), last = {};
  let goals = w.conts.slice(), g = null, left = 0, falls = 0, lost = 0, tries = 0; w.heroes.forEach((h) => { h.bag.push(w.item('draught')); last[h.id] = h.hp; });
  for (let i = 0; i < secs * 60 && !w.over; i++) {
    const lead = w.leader(); if (!lead) break;
    if (i % 8 === 0) {
      const blow = w.foes.find((f) => !f.dead && f.act && ((/windup|aim/.test(f.act.k) && f.act.target === lead.id && f.act.dur - f.act.t < 0.22 && near(f, lead) < 3) || (f.act.k === 'rush' && near(f, lead) < 2.4)));
      const foe = w.foes.filter((f) => !f.dead && !f.up && f.ai.target && near(f, lead) < 7 && w.visible(f)).sort((a, b) => near(a, lead) - near(b, lead))[0];
      w.heroes.forEach((h) => {
        if (w.standing(h) && h.hp < h.hpMax * 0.35) { const p = h.bag.find((it) => D.ITEMS[it.k].heal); if (p) w.use(h, p); }
        if (h.down) { const o = w.heroes.find((x) => w.standing(x) && w.carries(x, 'draught')); if (o && o.ctrl.m !== 'interact') w.cmdInteract(o.id, { o: 'hero', id: h.id }); }
      });
      if (blow && R() < 0.6) w.cmdDefend(lead.id, false);
      else if (foe) { if (lead.ctrl.foe !== foe.id) w.cmdAttack(lead.id, foe.id); g = null; }
      else if (!g || left <= 0) {
        if (g) goals = goals.filter((x) => x !== g);
        g = goals.filter((c) => w.conts.includes(c) && !c.opened).sort((a, b) => near(a, lead) - near(b, lead))[0] || null; left = 2400; tries = 0;
        if (g) w.cmdInteract(lead.id, { o: 'cont', id: g.id }); else break;
      } else { left -= 8; if (g.opened) g = null; else if (lead.ctrl.m === 'idle' && !lead.act) { if (++tries > 30) left = 0; else w.cmdInteract(lead.id, { o: 'cont', id: g.id }); } }
    }
    w.step(1 / 60);
    w.ev.forEach((e) => { if (e.t === 'choose' && e.kind === 'lock') w.doorAction(e.hero, e.x, e.y, (e.opts.find((o) => o.k === 'key') || e.opts.find((o) => o.k === 'pick') || e.opts[0]).k); if (e.t === 'socket' && e.name === 'lock') w.socketDone('lock', { ok: true, x: e.x, y: e.y }); });
    w.ev.length = w.dirty.length = w.fresh.length = 0;
    w.heroes.forEach((h) => { if (h.hp < last[h.id]) lost += last[h.id] - h.hp; if (h.hp <= 0 && last[h.id] > 0) falls++; last[h.id] = h.hp; });
  }
  return { mins: w.t / 60, falls, lost, slain: w.foes.filter((f) => f.dead).length, foes: w.foes.length, opened: w.conts.filter((c) => c.opened && c.look !== 'pile').length, conts: w.conts.filter((c) => c.look !== 'pile').length };
}
if (args.includes('--play')) {
  const SEEDS = [1, 2, 3, 4, 5, 6], go = (lv) => SEEDS.map((s) => play(lv, s, 300)), sum = (a, k) => a.reduce((n, x) => n + x[k], 0), of = (a) => ({ lost: sum(a, 'lost') / sum(a, 'mins'), falls: sum(a, 'falls') / a.length, text: 'life lost ' + (sum(a, 'lost') / sum(a, 'mins')).toFixed(0) + ' a minute, ' + (sum(a, 'falls') / a.length).toFixed(1) + ' falls a delve, ' + Math.round(100 * sum(a, 'slain') / sum(a, 'foes')) + ' in 100 creatures slain, ' + Math.round(100 * sum(a, 'opened') / sum(a, 'conts')) + ' in 100 holders opened, ' + (sum(a, 'mins') / a.length).toFixed(1) + ' minutes' });
  const here = of(go(name)), keep = of(go(LV.KEEP)), x = here.lost / Math.max(0.5, keep.lost);
  console.log('\nPlayed by a simple party of three, ' + SEEDS.length + ' maps:\n  here      ' + here.text + '\n  the keep  ' + keep.text + '\n  ' + (x > 1.8 ? 'MUCH HARDER than the keep: ease the blows (hurts), the numbers (lives) or the speed.' : x > 1.25 ? 'harder than the keep' : x < 0.5 ? 'much gentler than the keep' : x < 0.8 ? 'gentler than the keep' : 'about as hard as the keep') + ' (' + x.toFixed(1) + ' times the life lost).');
}
console.log('\n' + (rep.ok && same ? (rep.clean ? 'READY' : 'IT PLAYS, with something to put right') + ': https://happyseaurchin.com/games/delve?level=' + name : 'NOT TO BE PLAYED YET') + '\n');
process.exit(rep.ok && same ? 0 : 1);

/* the instructions held against the engine */
function ways(W, E) {
  const LV = E.Levels, src = readFileSync(join(ROOT, 'scripts', 'delve-levels.js'), 'utf8'), KNOWN = Function('return ' + /var KNOWN = (\{[\s\S]*?\n  \});/.exec(src)[1])(), F = W[2]; let wrong = 0;
  const all = (n) => (typeof n === 'string' ? n : Object.values(n || {}).map(all).join('\n')), has = (t, w) => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(all(t)), say = (n, ok, note) => { if (!ok) wrong++; console.log('  ' + (ok ? '✓' : '✗') + ' ' + n + (note ? ' — ' + note : '')); };
  const given = (n, words, where) => { const miss = words.filter((w) => !has(where, w)); say(n + ', all ' + words.length + ' given', !miss.length, miss.join(', ')); }, one = (re, t) => { const m = re.exec(all(t)); if (!m) throw new Error('ways:cartridge no longer gives the example ' + re); return m[1]; };
  console.log('\nways:cartridge against scripts/delve-levels.js');
  [['wilds', 1], ['halls', 2], ['caves', 3]].forEach(([m, at]) => given('the land of ' + m, KNOWN.land[m].split(' '), F[1][3][at]));
  given('where a creature lives', KNOWN.where.split(' '), F[2][5]); given('the ways it comes at you', ['comes', 'swarms', 'packs', 'charges', 'shoots', 'swims', 'flies', 'drifts', 'sidles'], F[2][1]); given('what it throws', [...LV.SHOTS], F[2][1][3]);
  given('its numbers and traits', [...src.slice(src.indexOf('function creatureOf'), src.indexOf('function thingOf')).matchAll(/case '([a-z]+)':/g)].map((m) => m[1]), F[2]); given('the bodies and what they wear', [...LV.PLANS].concat(Object.values(KNOWN.wears).join(' ').split(' ')), F[2][6][1]);
  given('the words of a thing', [...src.slice(src.indexOf('function thingOf'), src.indexOf('var LOOKS')).matchAll(/k === '([a-z]+)'/g)].map((m) => m[1]), F[3]); given('the holders of things', [...LV.LOOKS, 'with'], F[5][1]); given('the words of 6', KNOWN.said.split(' ').concat('tip'), F[6]); given('the keep\'s own things', Object.keys(E.DATA.ITEMS).filter((k) => !k.includes('/') && k !== 'key'), F[3]);
  given('the colours', [...src.slice(src.indexOf('var LOOK0'), src.indexOf('var LOOK0') + 420).matchAll(/([a-z]+): '#/g)].map((m) => m[1]), F[1][6]);
  const sounds = one(/THE SOUNDS: ([a-z, ]+)\./, F[2][6][2]).split(', '), deaf = sounds.filter((w) => !has(KNOWN.sound, w)); say('the ' + sounds.length + ' sounds named are sounds', !deaf.length, deaf.join(', '));
  const undrawn = Object.keys(E.DATA.TILES).filter((t) => !'su$nR'.includes(t) && !all(F[5][2]).includes(t + ' ')); say('every tile a maker may draw', !undrawn.length, undrawn.join(' '));
  const kind = (words) => LV.read('x', { 2: { 1: 'a: A · ' + words } }).kinds.a, mid = kind('comes'), top = kind('shoots stone 2-4 · hp 9999 · speed 99 · turn 99 · size 9 · reach 9 · wind 9 · sight 99 · smell 99 · range 99 · every 99 · knocks 9 · hurts 0-99'), low = kind('shoots stone 2-4 · hp 0 · speed 0 · turn 0 · size 0 · wind 0 · range 0 · every 0'), N = all(F[2][2]);
  const nums = (k) => [k.hp, k.speed, k.turn, k.r, k.atk.reach, k.atk.wind]; say('the middling values and the ends', nums(mid).join() === '12,2.4,6,0.3,0.55,0.5' && nums(top).join() === '400,6,14,0.85,2.2,2.5' && nums(low).slice(0, 4).join() === '1,0,0.5,0.12' && /hp 12, 1 to 400\. speed 2\.4, tiles a second, 0 to 6/.test(N) && /turn 6, 0\.5 to 14/.test(N) && /size 0\.3, 0\.12 to 0\.85/.test(N) && /reach 0\.55, up to 2\.2/.test(N) && /wind 0\.5, the warning before it falls, in seconds, 0\.15 to 2\.5/.test(N), nums(mid) + ' | ' + nums(top) + ' | ' + nums(low));
  /* and a level made of the block's own examples, in each of the three made lands */
  const land = (at) => 'land: ' + all(F[1][3][at]).replace(/^[A-Z]+: /, '').replace(/\. (The|Its) [\s\S]*$/, '').split(' · ').map((p) => p.split(/[ ,.]+/)).filter((p) => p.length > 1).map((p) => p[0] + ' ' + p[1]).join(' · ');
  [['wilds 62 by 46', 1], ['halls 56 by 44', 2], ['caves 56 by 44', 3]].forEach(([made, at]) => {
    const sky = at === 1, floor = (s) => (sky ? s : s.replace(/lives (open|wood|near \w+)/g, 'lives floor').replace(' · night', '')), C = { _: 'ALL OF IT — every example the instructions give.', 1: { 1: one(/(stands: below saltmine)/, F[1]), 6: one(/(by: rowan)/, F[1][9]), 7: one(/(open: for its cups only)/, F[1][9]), 2: 'made: ' + made, 3: land(at), 4: sky ? 'sky: ' + one(/(day 210 · dusk 40 · night 150 · dawn 40)/, F[1][5]) : 'sky: none', 5: at === 2 ? one(/(works: sluice 2 75)/, F[1][4]) : 'hands: 1 to 12' },
      2: { 1: floor(one(/'(wolf: [^']*whine)'/, F[2])), 2: floor('boar: Boar · charges 5-8 · holds 1.2 · chills 2 · douses · shell 0.7 · lives wood 2'), 3: floor('thing: Thing · shoots stone 2-4 · drains 6 · steals · latches · shield 0.85 · regrows 1 · bones · lives open 2x3'), 4: floor('lord: Lord · comes · big · heavy · tolls 5-8 3.3 8 · throws 8-12 9 6 · bursts 4-7 1.6 · hides water · roams 5 · watches · wary · night · home bog · wakes 9 · glows #8ff0c0 3 · says The camp is up · carries bronzekey, silver:30 · lives near den · look man #aabbcc #112233 #ffffff crown cloak blade · sound roar rubble · blood #223344') },
      3: { 1: one(/'(torc: [^']*)'/, F[3]), 2: one(/'(bronzekey: [^']*)'/, F[3]), 3: 'silver: Silver · treasure 20', 4: 'gold: Gold · treasure 90 · takes 2 · says heavy', 5: 'ale: Ale · heals 8 · stamina 60 · mana 4', 6: one(/'(truffle: [^']*)'/, F[3]), 7: 'cap: Cold cap · food · sickens 5' }, 4: { 1: one(/'(hard: [^']*)'/, F[4]), 2: one(/'(plain: [^']*)'/, F[4]), 3: 'plain: ale, truffle, cap' }, 5: { 1: one(/'(den: [\s\S]*?@ )'\./, F[5]), 2: 'table: one · 1 altar with ale, torc · 2 wolf\n,,,,,\n,2,2,\n,,1,@\n,,,,,' }, 6: { 1: 'hello: in', 2: 'tip: a tip' } };
    const L = LV.read('all', C), r = LV.report(L, 12); say('a level of its own examples, in ' + made.split(' ')[0] + ', reads clean and is walked', !L.faults.length && r.ok, L.faults.concat(r.ok ? [] : r.lines.slice(3, 6)).join(' | '));
  });
  /* one that varies another, by the block's own words for it */
  const moor = JSON.parse(readFileSync(join(ROOT, 'scripts', 'delve-cartridges', 'moor.json'), 'utf8')), V = LV.read('winter', LV.weave(moor, { _: 'WINTER — the moor under snow.', 1: { 1: 'varies: moor', 2: 'by: rowan' }, 2: { 1: one(/(wolf: Snow wolf · hp 14 · no wary)/, F[1][8]), 2: one(/(adder: none)/, F[1][8]) } })), M = LV.read('moor', moor);
  say('a level that varies another changes what it says and keeps the rest', V.varies === 'moor' && V.kinds.wolf.name === 'Snow wolf' && V.kinds.wolf.hp === 14 && !V.kinds.wolf.tr.wary && V.kinds.wolf.way === 'packs' && V.kinds.wolf.speed === M.kinds.wolf.speed && !V.kinds.adder && V.kinds.boar.hp === M.kinds.boar.hp && V.look.leaf === M.look.leaf && V.pieces.length === M.pieces.length && V.by.join() === 'rowan' && !V.stands, V.faults.join(' | '));
  console.log(wrong ? '\n' + wrong + ' WRONG: mend the block, or the engine\n' : '\nTHE INSTRUCTIONS AND THE ENGINE AGREE\n'); return !wrong;
}
