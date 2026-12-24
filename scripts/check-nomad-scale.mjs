// check-nomad-scale.mjs — does any block of NOMAD's world run hotter as more people play? Offline: whole worlds of 25, 250
// and 1,000 players, scattered over 729 holdings with a crowd at one door, play real rounds through nomad/engine.js, with
// scripted minds and a clock of its own (a round is forty seconds), and every write is counted against the block it lands in.
//
//   node scripts/check-nomad-scale.mjs [players …]
//
// It holds that forty times the players leave the busiest block within twice as busy (a write every four seconds at most,
// however many play in one village, is the engine's own bound: `pace`), and that every player costs the beach the same.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { beach } from './nomad-beach.mjs';
const N = createRequire(import.meta.url)('../nomad/engine.js'), LAW = JSON.parse(readFileSync(new URL('../nomad/law.json', import.meta.url), 'utf8')), HOME = 'http://toy/w/nomad', W = 'http://toy/w/world';
const Real = Date; let now = Real.parse('2026-12-24T12:00:00Z');
globalThis.Date = class extends Real { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } };
const nine = (f) => Object.fromEntries('123456789'.split('').map((d) => [d, f(d)]));
async function world(players, rounds) {
  const w = beach(), law = JSON.parse(JSON.stringify(LAW)), key = (b) => W + '|' + b;
  w.B[key('spatial:big')] = { _: { _: { _: 'A wide country.' } }, ...nine((a) => ({ _: `Valley ${a} — a day across.`, ...nine((b) => ({ _: `Fold ${a}${b} — a thousand lives.`, ...nine((c) => `Holding ${a}${b}${c} — six roofs (*:http://toy/w/world:spatial:hold:11 — the yard).`) })) })) };
  w.B[key('spatial:hold')] = { _: { _: 'A holding.' }, ...nine((a) => ({ _: `The ground ${a} — grass.`, ...nine((b) => `Room ${a}${b} — a wall.`) })) };
  w.B[key('temporal:big')] = Array.from({ length: 11 }).reduce((n) => ({ _: n }), 'the clock'); w.B[key('keeper:big')] = { _: 'keeper', 4: { _: 'The fence.' } };
  law['5'] = { _: 'the world', 1: 'ground *:http://toy/w/world:spatial:big', 2: 'hours *:http://toy/w/world:temporal:big:12000311150', 3: 'fence *:http://toy/w/world:keeper:big:4' };
  const names = (f) => [...f.input.matchAll(/^(P\d+) — /gm)].map((m) => m[1]);
  const mind = { can: true, ask: async (f) => ({ 11: 'You see it.', 13: names(f).map((n) => `${n} | ROLL | C+8 hand | D8 a wall`).join('\n'), 14: 'SEEN It happens.\nWHEN a minute', 15: 'STANDS as it was.\nDOES a boy · waits.\nABOVE It was heard.', 16: 'Nine things.' }[f.call] || 'x') };
  const all = [];
  for (let i = 0; i < players; i++) { const g = N.open({ wire: w, mind, home: HOME, law }), h = i % 5 === 0 ? '111' : [i * 7 % 9 + 1, i * 5 % 9 + 1, i % 9 + 1].join(''); await g.be('P' + i, 'k', { sheet: { _: 'a ditcher', 3: { _: 'Broad' } } }); await g.enter(`${h}-11`); all.push(g); now += 40000 / players; }
  const tables = {}; all.forEach((g) => (tables[g.me.place] = tables[g.me.place] || []).push(g));
  const due = {}; let n0 = 0;
  for (let r = -1; r < rounds; r++) {
    if (r === 0) { w.at = {}; n0 = w.writes; }   // the first round, when everybody has only just come in, is not counted
    for (const [place, t] of Object.entries(tables)) {
      now += 40000 / Object.keys(tables).length; if (!(due[place] > now)) due[place] = now + await t[0].mark(t.map((g) => g.me.name));
      for (const g of t) await g.say(`${g.me.name} tries the wall.`); const x = await t[(r + 1) % t.length].weave({ live: true }); if (!x.ok) throw new Error(x.why); await x.kept;
      for (const g of t) { const h = await g.hear(x.entry, x.slot, place); await g.tell(x.entry, x.slot, place, h && h.only); }
    }
  }
  const per = Object.entries(w.at).map(([b, n]) => [b, n / rounds]).sort((a, b) => b[1] - a[1]), kind = (k) => (per.find(([b]) => b.startsWith(k)) || ['', 0])[1];
  return { players, tables: Object.keys(tables).length, hottest: per[0], each: (w.writes - n0) / rounds / players, live: kind('live:'), lit: kind('lit:'), world: (per.find(([b]) => b === 'pool:0') || ['', 0])[1], wide: Math.max(0, ...per.filter(([b]) => /^pool:\d{1,3}$/.test(b)).map((x) => x[1])) };
}
const sizes = process.argv.slice(2).map(Number).filter(Boolean), out = [], f = (x) => x.toFixed(2).padStart(6);
console.log('players  tables   writes a round: busiest block | who is here | lights | widest news | the world’s own | each player');
for (const n of sizes.length ? sizes : [25, 250, 1000]) { const r = await world(n, n > 500 ? 6 : 10); out.push(r); console.log(`${String(n).padStart(7)}  ${String(r.tables).padStart(6)}   ${f(r.hottest[1])}  ${r.hottest[0].padEnd(24)} ${f(r.live)}   ${f(r.lit)}   ${f(r.wide)}   ${f(r.world)}   ${f(r.each)}`); }
const a = out[0], z = out[out.length - 1], good = out.length < 2 || (z.hottest[1] <= a.hottest[1] * 2 && z.each <= a.each * 1.3 && z.wide <= 6);
console.log(good ? '✓ no block runs hotter for a bigger world, and each player costs the same' : '✗ something runs hotter as the world fills'); process.exit(good ? 0 : 1);
