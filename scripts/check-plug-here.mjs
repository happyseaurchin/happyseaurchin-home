// check-plug-here.mjs — the plug's checker (scripts/plug-check.mjs) on a page of this site, offline: a stand-in beach and a
// stand-in site, both on this computer, and the checker itself run as GitHub runs it.
//
//   node scripts/check-plug-here.mjs
//
// What it holds: a game that is a page of this repository goes on the shelf at its maker's YES and not before, once, at the
// next free place; and nobody can put up a page that is not theirs, or one that does not say it is the game. And its row is
// true: live since the day its line says and never a day the line could not know, and no sha256 for a game with versions.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), KEY = 'a stand-in key', B = {}, L = {}, D = '123456789'.split('');
let ok = 0, bad = 0; const is = (what, got, want = true) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) ok++; else { bad++; console.log(`✗ ${what}\n    got  ${a}\n    want ${b}`); } };
const walk = (b, at) => String(at).replace('.', '').split('').reduce((n, d) => n && n[d === '0' ? '_' : d], b), say = (block, content) => { const d = D.find((x) => !B[block][x]); B[block][d] = content; return d; };
const beach = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), send = (c, x) => { r.writeHead(c, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(x)); };
  if (q.method === 'GET') { const b = B[u.searchParams.get('block')]; return b ? send(200, b) : send(404, { error: 'not found' }); }
  let t = ''; q.on('data', (x) => (t += x)).on('end', () => {
    const o = JSON.parse(t); if (L[o.block] && L[o.block] !== o.secret) return send(403, { error: 'that key does not open it' });
    if (o.append) { const n = o.spindle ? walk(B[o.block], o.spindle) : B[o.block], d = D.find((x) => !n[x] || (o.spindle && +x > 3 && !n[x])); n[o.spindle ? D.find((x) => +x > 3 && !n[x]) : d] = o.content; return send(200, { ok: true }); }
    if (B[o.block] && !o.confirm) return send(400, { error: 'confirm' }); B[o.block] = o.content; if (o.new_lock) L[o.block] = o.new_lock; send(200, { ok: true });
  });
}), site = http.createServer((q, r) => { r.writeHead(/^\/(nomad|eye|games\/(delta|fleet|discovery))$/.test(q.url) ? 200 : 404); r.end('<!doctype html>'); });
await new Promise((x) => beach.listen(0, x)); await new Promise((x) => site.listen(0, x));
const run = (...a) => new Promise((done) => { const c = spawn(process.execPath, [join(ROOT, 'scripts', 'plug-check.mjs'), ...a], { env: { PATH: process.env.PATH, PLUG_KEY: KEY, PLUG_BEACH: `http://localhost:${beach.address().port}/`, PLUG_LIVE: `http://localhost:${site.address().port}` } }); let t = ''; c.stdout.on('data', (x) => (t += x)); c.stderr.on('data', (x) => (t += x)); c.on('close', () => done(t)); });
const law = (game, page, makers) => ({ _: 'THE LAW of ' + game, 1: 'mode: game', 3: `room: pool:${game} — notes`, 6: 'page: ' + page, 7: { _: 'SUPPORT', 1: `makers: ${makers} — whose game it is` } }), nine = (g) => ({ _: 'nine', ...Object.fromEntries(D.map((d) => [d, { _: `${g}${d} — a game · https://happyseaurchin.com/games/${g}${d}`, 1: 'title: x', 4: 'state: live since 2026-12-01' }])) });
Object.assign(B, { shelf: { _: 'THE SHELF', 1: nine('a'), 2: nine('b'), 3: nine('c') }, 'pool:arcade': { _: 'the makers’ room' }, 'function:nomad': law('nomad', 'https://happyseaurchin.com/nomad', 'happyseaurchin'), 'function:eye': law('eye', 'https://happyseaurchin.com/eye', 'mallory'), 'function:delta': law('delta', 'https://happyseaurchin.com/games/delta', 'happyseaurchin') }); L.shelf = KEY;
const line = (text, who) => say('pool:arcade', { _: text, 1: who, 3: '2026-12-26T12:00:00Z' }), under = (d) => Object.values(B['pool:arcade'][d]).filter((x) => x && x._).map((x) => x._);

const n = line('PLUG nomad — a text adventure in one world that many tables share · https://happyseaurchin.com/nomad · by happyseaurchin', 'keel');
is('the plan sees it, and needs nothing else to see it', /"check":\["nomad@1"\]/.test(await run('--plan')));
await run(); is('checked, and told how to say yes', [/^CHECKED — nomad, https:\/\/happyseaurchin\.com\/nomad, .*5 of 5 for a page of this site/.test(under(n)[0]), /say='YES — https:\/\/happyseaurchin\.com\/nomad'/.test(under(n)[0])], [true, true]);
is('nothing goes up before the yes', [B.shelf['4'], /waits on happyseaurchin's YES/.test(B['function:nomad-plug']['3'])], [undefined, true]);
B['nomad-plug:mallory'] = { _: 'm', 1: 'YES — https://happyseaurchin.com/nomad' }; await run(); is('nor at anybody else’s', B.shelf['4'] === undefined);
B['nomad-plug:happyseaurchin'] = { _: 'h', 1: { _: 'YES — https://happyseaurchin.com/nomad' } }; is('the plan sees the yes', /"list":\["nomad@1"\]/.test(await run('--plan'))); await run();
is('at its maker’s yes it opens the next nine', [B.shelf['4']['1']._, B.shelf['4']['1']['1'], B.shelf['4']['1']['2'], B.shelf['4']['1']['3'], B.shelf['4']['1']['5']], ['nomad — Nomad: a text adventure in one world that many tables share · https://happyseaurchin.com/nomad', 'title: Nomad', 'by: happyseaurchin', 'version: here · https://happyseaurchin.com/nomad, a page of this site', 'family: function:nomad · pool:nomad · spine:nomad-plug']);
is('and says so beneath its line and on its thread', [/^LIVE — nomad plays at/.test(under(n)[1]), /^state: LIVE/.test(B['function:nomad-plug']['3'])], [true, true]);
const shelf = JSON.stringify(B.shelf); await run(); is('once is once', [JSON.stringify(B.shelf) === shelf, under(n).length], [true, 2]);
const thread = JSON.stringify(B['function:nomad-plug']), m = line('PLUG nomad — mine now · https://happyseaurchin.com/nomad · by mallory', 'mallory'), e = line('PLUG eye — a page of somebody else’s · https://happyseaurchin.com/eye · by mallory', 'mallory'), g = line('PLUG ghost — no such page · https://happyseaurchin.com/no-such-page-here · by mallory', 'mallory'), d = line('PLUG delta — a tower defence · https://happyseaurchin.com/games/delta · by happyseaurchin', 'keel');
B['delta-plug:happyseaurchin'] = { _: 'h', 1: 'YES — https://happyseaurchin.com/games/delta' }; await run();
is('nobody hands in a game whose law does not name them, and its thread is left alone', [/^SENT BACK — nomad.*names happyseaurchin, not mallory/.test(under(m)[0]), JSON.stringify(B['function:nomad-plug']) === thread], [true, true]);
is('nor a page of this site that is no game', /^SENT BACK — eye.*carries no <meta name="game" content="eye">/.test(under(e)[0])); is('nor one that is not here', /^SENT BACK — ghost.*no no-such-page-here\.html/.test(under(g)[0]));
is('a game at games/<game>/ goes the same way, its yes said beforehand', [B.shelf['4']['2']._.split(' · ').pop(), /^version: here · games\/delta\/ in happyseaurchin-home · sha256 [0-9a-f]{64}$/.test(B.shelf['4']['2']['3']), under(d).length], ['https://happyseaurchin.com/games/delta', true, 2]);
is('and the shelf holds those two and nothing else new', Object.keys(B.shelf['4']).filter((x) => x !== '_'), ['1', '2']);
// what its row says of it: Discovery has versions, Fleet a thread somebody else keeps and a line that names a day still to come
for (const x of ['discovery', 'fleet']) { B['function:' + x] = law(x, 'https://happyseaurchin.com/games/' + x, 'happyseaurchin'); B[x + '-plug:happyseaurchin'] = { _: 'h', 1: 'YES — https://happyseaurchin.com/games/' + x }; }
B['spine:fleet-plug'] = { _: 'files:fleet 1 — the page', 1: 'live' }; L['spine:fleet-plug'] = 'another key';
line('PLUG discovery — a quiet exploring game · https://happyseaurchin.com/games/discovery · live since 2026-12-24 · by happyseaurchin', 'weft'); const f = line('PLUG fleet — the other half of Delta · https://happyseaurchin.com/games/fleet · live since 2099-01-01 · by happyseaurchin', 'weft'); await run();
is('a game with versions is given no sha256, on its row or its thread', [B.shelf['4']['3']['3'], /sha256/.test(B['spine:discovery-plug']._)], ['version: here · games/discovery/ in happyseaurchin-home, its versions by function:versions', false]);
is('and is live since the day its line says', [B.shelf['4']['3']['4'], B.shelf['4']._.startsWith('Live 2026-12-24 to ')], ['state: live since 2026-12-24', true]);
is('but never a day its line could not know', B.shelf['4']['4']['4'], 'state: live since ' + new Date().toISOString().slice(0, 10));
is('a thread somebody else keeps is left alone, and holds nothing up', [B['spine:fleet-plug']['1'], /once its thread stands/.test(under(f)[0]), under(f).length], ['live', false, 2]);
console.log(`${bad ? '✗' : '✓'} ${ok} held${bad ? `, ${bad} did not` : ''}`); beach.close(); site.close(); process.exit(bad ? 1 : 0);
