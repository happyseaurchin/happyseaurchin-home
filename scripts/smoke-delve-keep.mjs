#!/usr/bin/env node
/* smoke-delve-keep.mjs — a keep of Delve left, and found by whoever comes next (27 Dec 2026, lane group-lists.1).
 *
 * Serves this repo as Vercel serves it, stands the real beach handler (a pscale-beach checkout) in for
 * beach.happyseaurchin.com on this machine, and plays Delve's world in browsers that reach nothing else. It holds that:
 *   - the last player out of a keep leaves it on the beach as it stands, its line on the register given up;
 *   - the next to come finds it so: the chest emptied, the foes slain, the arrow on the floor; and so on another level,
 *     where the land is the same land;
 *   - left more than an hour, it has begun again;
 *   - anybody may write a keep on the beach, so one tampered with puts nothing into the page but a chest and what is a thing,
 *     and one that makes no sense does not stop the game;
 *   - the beach refuses nothing the game writes, and nothing is thrown.
 *
 *   BEACH_DIR=../pscale-beach NODE_PATH=$(npm root -g) node scripts/smoke-delve-keep.mjs
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), BEACH_DIR = resolve(process.env.BEACH_DIR || join(ROOT, '..', 'pscale-beach'));
if (!existsSync(join(BEACH_DIR, 'scripts/local-beach.mjs'))) { console.error('no pscale-beach checkout at ' + BEACH_DIR + ' (set BEACH_DIR)'); process.exit(2); }
const { chromium } = createRequire(import.meta.url)('playwright');

let passed = 0, failed = 0;
const ok = (c, m, more) => { if (c) passed++; else failed++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (c || more === undefined ? '' : ' — ' + String(more).slice(0, 500))); return !!c; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const until = async (f, ms = 20000) => { const end = Date.now() + ms; for (;;) { const v = await f().catch(() => null); if (v) return v; if (Date.now() > end) return null; await wait(80); } };

// ── the site, and the beach ──
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const under = (root, p) => { for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(root, t); if (f.startsWith(root) && existsSync(f) && statSync(f).isFile()) return f; } return null; };
const site = http.createServer((q, s) => { const f = under(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); });
await new Promise((r) => site.listen(0, '127.0.0.1', r));
const SITE = 'http://127.0.0.1:' + site.address().port, PORT = 20000 + Math.floor(Math.random() * 9000), dir = mkdtempSync(join(tmpdir(), 'delve-keep-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts/local-beach.mjs'), '--dir', dir, '--port', String(PORT), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
const LOCAL = 'http://127.0.0.1:' + PORT, WIRE = LOCAL + '/.well-known/pscale-beach', LIVE = 'https://beach.happyseaurchin.com';
await until(async () => (await fetch(WIRE)).ok);
const block = async (n) => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(n)); return r.status === 404 ? null : r.json(); };
const put = (block, spindle, content) => fetch(WIRE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(spindle ? { block, spindle, content } : { block, content }) });
const register = async () => { const b = await block('patchwork:delve'); return Object.keys(b).filter((k) => k !== '_').map((k) => b[k]); };

// ── a player: a browser of their own, straight into a place of the world ──
const browser = await chromium.launch(), thrown = [], refused = [];
let writes = 0;
async function player(name) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 } });
  await ctx.route('**/*', async (route) => {
    const q = route.request(), u = new URL(q.url());
    if (u.origin === SITE) return route.continue();
    if (u.origin !== LIVE) return route.abort();
    const f = u.pathname.startsWith('/button/') && under(BEACH_DIR, u.pathname);
    if (f) return route.fulfill({ status: 200, contentType: TYPES[extname(f)], body: readFileSync(f), headers: { 'access-control-allow-origin': '*' } });
    const r = await fetch(LOCAL + u.pathname + u.search, { method: q.method(), headers: { 'content-type': 'application/json' }, ...(q.postData() ? { body: q.postData() } : {}) }).catch(() => null);
    if (!r) return route.abort();
    if (q.method() === 'POST') { writes++; if (!r.ok) refused.push(r.status + ' ' + q.postData().slice(0, 120)); }
    return route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text(), headers: { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'X-Pscale-Now', 'x-pscale-now': r.headers.get('x-pscale-now') || '' } }).catch(() => {});
  });
  const page = await ctx.newPage(); page.on('pageerror', (e) => thrown.push(name + ': ' + e.message));
  await page.goto(SITE + '/games/delve/game.html'); await page.waitForFunction(() => window.__delveNet && window.beachRoom, null, { timeout: 20000 });
  const there = (word) => until(() => page.evaluate((w) => { const N = window.__delveNet; return N.RD && !N.RD.done && N.RD.lv === w && N.RD.isHost && !!N.world() && N.world().heroes.length > 0; }, word), 25000);
  return {
    page, there,
    into: async (word) => { await page.evaluate((w) => { const N = window.__delveNet, p = window.Crossing.place(w); return N.level.load(p.on || 'keep').then(() => N.goTo(w, { k: 'fighter' })); }, word); return there(word); },
    out: (d) => page.evaluate((d) => { const N = window.__delveNet, w = N.world(), h = w.heroes[0], at = N.doors()[d].at; h.hp = h.hpMax; h.x = d === 'w' ? 0.4 : w.W - 0.3; h.y = at[1]; h.vx = h.vy = 0; }, d),   // by its west door or its east one
    sees: () => page.evaluate(() => { const N = window.__delveNet, w = N.world(), s = N.slowOf(w); return { land: w.dz.rows.join('\n'), tiles: s.g, chests: s.c.map((c) => [c[1], c[2], c[3], c[4], c[5].map((i) => i[1])]), slain: w.foes.filter((f) => f.dead).map((f) => f.id), arrows: s.ar }; }),
    away: () => ctx.close(),
  };
}

try {
  await put('patchwork:delve', '', { _: 'THE REGISTER of Delve’s world, for this check alone' });
  console.log('\na keep left, and found');
  const ann = await player('Ann');
  ok(await ann.into('x0y0') && await until(async () => (await register()).some((l) => l['2'] === 'x0y0' && l._)), 'Ann starts the middle keep, its line on the register');
  await ann.page.evaluate(() => { const w = window.__delveNet.world(); w.conts[0].opened = true; w.conts[0].items = []; w.foes.slice(0, 5).forEach((f) => { f.dead = true; f.deadT = 9; f.act = null; }); w.arrows.push({ x: 5.5, y: 5.5, a: 1 }); });
  const was = await ann.sees(); await ann.out('w');
  ok(await ann.there('x-1y0'), 'she empties a chest, slays five and goes out by its west door, the last in it');
  const left = await until(() => block('patch:delve:x0y0'), 6000);
  ok(left && left['1'] && left['1']._ === 'the middle: as it stood when it was last played', 'the keep waits on the beach, saying so in words', JSON.stringify(left).slice(0, 300));
  ok(await until(async () => { const l = await register(); return l.some((x) => x['2'] === 'x-1y0' && x._) && !l.some((x) => x['2'] === 'x0y0' && x._); }), 'its line is given up, and the next keep’s stands', JSON.stringify(await register()).slice(0, 400));
  const bob = await player('Bob');
  ok(await bob.into('x0y0') && same(await bob.sees(), was) && was.slain.length === 5, 'Bob comes in after: the chest empty, the five slain, the arrow on the floor', JSON.stringify(await bob.sees()).slice(-400));
  await bob.out('w'); await until(async () => (await bob.page.evaluate(() => window.__delveNet.RD.lv)) !== 'x0y0'); await wait(600);
  const line = (await block('patch:delve:x0y0'))['1']; await put('patch:delve:x0y0', '1', { ...line, 3: new Date(Date.now() - 61 * 60000).toISOString() });
  const cat = await player('Cat'), fresh = (await cat.into('x0y0')) && await cat.sees();
  ok(fresh && !fresh.slain.length && !fresh.arrows.length && fresh.chests[0][4].length > 0, 'an hour and a minute on, Cat finds it begun again', JSON.stringify(fresh).slice(-300));
  await Promise.all([ann.away(), bob.away(), cat.away()]);

  console.log('\nanother level');
  const dan = await player('Dan'); ok(await dan.into('moor-x1y0'), 'Dan starts a place on the moor');
  await dan.page.evaluate(() => { window.__delveNet.world().foes.slice(0, 3).forEach((f) => { f.dead = true; f.deadT = 9; f.act = null; }); });
  const moor = await dan.sees(); await dan.out('e'); ok(await dan.there('moor-x2y0'), 'and walks off its east edge, the last there');
  const eve = await player('Eve'); ok(await eve.into('moor-x1y0') && same(await eve.sees(), moor), 'Eve comes there after: the same land, as he left it');
  await Promise.all([dan.away(), eve.away()]);

  console.log('\na keep somebody else has written');
  const write = (word, st) => put('patch:delve:' + word, '1', { _: 'left', 1: word, 3: new Date().toISOString(), 7: Buffer.from(JSON.stringify(st)).toString('base64') });
  const harm = '<img src=x onerror="window.__harm=1">', quote = '"><img src=x onerror="window.__harm=1">';
  await write('x3y3', { v: 1, cg: '', s: { c: [[901, harm, 3, 5, 1, [[quote, 'ruby', harm], [903, 'coins', 40], [904, harm, 1]]]] }, f: [], fl: [] });
  await write('x5y5', { v: 1, cg: '', s: { c: [[1, 'chest', 3, 5, 1, 'no list']], g: [[3, 3, '☃'], [2, 2, 'constructor'], 7], ar: 9, mk: {} }, f: [['m1', 0, 'a', 'b', 'c']], fl: [null, [1, 2, 3, null]] });
  const fay = await player('Fay'); ok(await fay.into('x3y3'), 'Fay comes into one tampered with');
  await fay.page.evaluate(() => { const w = window.__delveNet.world(), h = w.heroes[0], c = w.conts[0]; h.x = c.x + 0.5; h.y = c.y + 0.5; w.cmdInteract(h.id, { o: 'cont', id: c.id }); });
  await until(() => fay.page.evaluate(() => !document.querySelector('#sheet').hidden), 6000); await wait(500);
  const sheet = await fay.page.evaluate(() => ({ open: !document.querySelector('#sheet').hidden, things: document.querySelectorAll('#sheetIn .item').length, marked: document.querySelectorAll('#sheetIn img').length, harm: window.__harm || 0, says: document.querySelector('#sheetIn h3').textContent }));
  ok(sheet.open && !sheet.marked && !sheet.harm && /^The sack/.test(sheet.says), 'and opens its chest: a sack and what is a thing, and nothing of the rest in the page', JSON.stringify(sheet));
  const guy = await player('Guy'); ok(await guy.into('x5y5'), 'Guy comes into one that makes no sense'); await wait(1200);
  const w = await guy.page.evaluate(() => { const w = window.__delveNet.world(); return { going: w.t > 0.3, foes: w.foes.filter((f) => isFinite(f.x) && isFinite(f.y) && isFinite(f.hp)).length, tiles: w.g.every((r) => r.every((c) => typeof c === 'string' && c.length === 1 && c !== '☃')) }; });
  ok(w.going && w.foes === 15 && w.tiles, 'and it goes on, its foes and its floor whole', JSON.stringify(w));

  console.log('');
  ok(!thrown.length, 'nothing thrown', thrown.join(' | ')); ok(!refused.length, 'nothing the game wrote refused by the beach (' + writes + ' writes)', refused.slice(0, 3).join(' | '));
} catch (e) { ok(false, 'the run', e.stack); }
console.log('\n' + passed + ' passed, ' + failed + ' failed');
await browser.close(); beach.kill(); site.close(); rmSync(dir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
