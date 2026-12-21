#!/usr/bin/env node
/* scripts/smoke-games.mjs — a hosted game played in a browser before it is pushed (ways:game-plug 4.91; lane plug.1, 27 Oct 2026).
 * This repository is served as Vercel serves it (clean URLs, and the header vercel.json gives /games/<game>/game, read
 * from vercel.json itself), and the game is opened at /games/<game> in headless Chromium:
 *
 *   NODE_PATH=$(npm root -g) node scripts/smoke-games.mjs <game>                  the game plugged at games/<game>/
 *   NODE_PATH=$(npm root -g) node scripts/smoke-games.mjs <game> --file <page>    a page as handed in, hosted in memory
 *   … --json                                                                        also the verdict as one line, SMOKE-JSON {…},
 *                                                                                   for the plug's checker (scripts/plug-check.mjs)
 *
 * It proves the frame does what the service promises: the game runs in its own opaque origin and cannot read what
 * this site keeps (a name and a key set beforehand at the site's origin read as nothing inside); what the game keeps
 * lands with the frame page under games:<game>: and comes back after a reload; it can reach the beach and nowhere else;
 * the beach's two tags load under the sandbox and the plug answers (and the room plug, for a game played live); a touch
 * starts a run and a minute of the game's clock passes with nothing thrown. It reads the beach (the law, the board) and
 * writes nothing to it: every write, a live game's slot in its room's liquid among them, is answered here and goes
 * nowhere. Exits 1 if any check fails. Needs playwright and chromium, as the beach's own smoke tests do. This is where
 * the bridge is proven before production: on a protected Vercel preview a sandboxed frame carries no login cookie, so
 * the preview's sign-in answers /games/bridge.js and the header refuses it, and a game there keeps nothing between
 * visits (27 Oct 2026, cairn). */
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { hostedPage, framePage } from './plug-host.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const GAME = String(args[0] || '');
const FILE = args.includes('--file') ? args[args.indexOf('--file') + 1] : null;
if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME)) { console.error('usage: node scripts/smoke-games.mjs <game> [--file <page>]'); process.exit(2); }
if (!FILE && !existsSync(join(ROOT, 'games', GAME, 'game.html'))) { console.error('no games/' + GAME + '/game.html: plug it first, or pass --file'); process.exit(2); }

/* the header vercel.json gives a hosted game */
const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
const rule = (vercel.headers || []).find((h) => h.source === '/games/:game/game');
if (!rule) { console.error('vercel.json gives /games/:game/game no header'); process.exit(1); }
const GAME_HEADERS = Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));

/* in memory, for --file: the page hosted as the service would host it, and its frame */
const MEMORY = {};
if (FILE) {
  const html = readFileSync(FILE, 'utf8');
  const title = ((/<title>([^<]*)<\/title>/i.exec(html) || [])[1] || GAME).trim();
  MEMORY['/games/' + GAME + '/game'] = hostedPage(html);
  MEMORY['/games/' + GAME] = framePage({ game: GAME, title, what: '', by: 'the smoke test' });
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
function resolve(path) {   // clean URLs, as vercel.json's cleanUrls serves them
  const p = decodeURIComponent(path.split('?')[0]).replace(/\/+$/, '') || '/';
  if (MEMORY[p]) return { body: MEMORY[p], type: TYPES['.html'], path: p };
  const tries = [p, p + '.html', join(p, 'index.html')];
  for (const t of tries) { const f = join(ROOT, t); if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) return { file: f, type: TYPES[extname(f)] || 'application/octet-stream', path: p }; }
  return null;
}
const server = http.createServer((req, res) => {
  const hit = resolve(req.url);
  if (!hit) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  const headers = { 'Content-Type': hit.type, 'Cache-Control': 'no-store' };
  if (/^\/games\/[a-z0-9][a-z0-9-]*\/game$/.test(hit.path)) Object.assign(headers, GAME_HEADERS);
  res.writeHead(200, headers);
  res.end(hit.body != null ? hit.body : readFileSync(hit.file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ORIGIN = 'http://127.0.0.1:' + server.address().port;

const results = [];
async function check(name, fn) {
  try { const note = await fn(); results.push({ name, ok: true, note }); }
  catch (e) { results.push({ name, ok: false, note: (e && e.message) || String(e) }); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const { chromium } = require('playwright');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e && e.message || e)));
let writes = 0;
try {
  // every write to the beach is answered here as the beach would answer it, and goes nowhere; every read is the beach's
  // own (a game played live joins its room as it opens, through the room plug, and writes its slot in the room's liquid)
  await page.route('https://beach.happyseaurchin.com/.well-known/pscale-beach**', (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    writes++;
    const body = JSON.parse(route.request().postData() || '{}');
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(body.append ? { ok: true, slot: '99' } : { ok: true, born: !body.spindle }) });
  });
  // what this site keeps for its own pages, which a game must never read
  await page.goto(ORIGIN + '/games/bridge.js');
  await page.evaluate(() => { localStorage.setItem('render:who', 'site-name'); localStorage.setItem('next-latch:now:site-name', 'site-key'); });
  await page.clock.install();
  await page.goto(ORIGIN + '/games/' + GAME, { waitUntil: 'load' });
  const frameEl = await page.waitForSelector('iframe#game');
  const frame = await frameEl.contentFrame();
  await frame.waitForLoadState('load');
  await page.clock.runFor(1500);

  await check('the game runs in its own origin, sandboxed', async () => {
    const o = await frame.evaluate(() => self.origin);
    assert(o === 'null', 'its origin is ' + o);
    return 'origin ' + o;
  });
  await check('it reads nothing this site keeps in the browser', async () => {
    const seen = await frame.evaluate(() => [localStorage.getItem('render:who'), localStorage.getItem('next-latch:now:site-name'), localStorage.length]);
    assert(seen[0] === null && seen[1] === null, 'it read ' + JSON.stringify(seen));
    return 'the site\'s name and key read as nothing inside';
  });
  await check('what it keeps lands with its frame, under games:' + GAME + ':, and comes back', async () => {
    await frame.evaluate(() => localStorage.setItem('smoke-kept', 'yes'));
    await page.clock.runFor(200);
    const outside = await page.evaluate((g) => localStorage.getItem('games:' + g + ':smoke-kept'), GAME);
    assert(outside === 'yes', 'the frame page kept ' + outside);
    await page.reload({ waitUntil: 'load' });
    const f2 = await (await page.waitForSelector('iframe#game')).contentFrame();
    await f2.waitForLoadState('load');
    const back = await f2.evaluate(() => localStorage.getItem('smoke-kept'));
    assert(back === 'yes', 'after a reload it reads ' + back);
    await f2.evaluate(() => localStorage.removeItem('smoke-kept'));
    await page.clock.runFor(200);
    const gone = await page.evaluate((g) => localStorage.getItem('games:' + g + ':smoke-kept'), GAME);
    assert(gone === null, 'a removal did not reach the frame page');
    return 'kept, read back after a reload, and removed';
  });
  let f = await (await page.waitForSelector('iframe#game')).contentFrame();   // let: the newcomer's check reloads the page and hands on its new frame
  await check('the beach\'s tags load under the sandbox, and the plug answers', async () => {
    const got = await f.evaluate(() => ({ game: window.beachGame && window.beachGame.game, voice: !!window.beachVoice, today: window.beachGame && window.beachGame.today(),
      live: [...document.scripts].some((s) => /\/button\/room\.js$/.test(s.src)), room: !!window.beachRoom }));
    assert(got.game === GAME, 'beachGame.game is ' + got.game);
    assert(got.voice, 'no beachVoice');
    assert(/^\d{8}00$/.test(got.today || ''), 'today() is ' + got.today);
    assert(!got.live || got.room, 'the page carries the room plug, and no beachRoom stands');
    return 'beachGame.game ' + got.game + ', today ' + got.today + (got.live ? ', and beachRoom from the room plug' : '');
  });
  await check('it can reach the beach, and nowhere else', async () => {
    const beach = await f.evaluate(() => fetch('https://beach.happyseaurchin.com/.well-known/pscale-beach?block=function:' + window.beachGame.game).then((r) => r.status, (e) => 'refused: ' + e.message));
    const elsewhere = await f.evaluate(() => fetch('https://example.com/').then((r) => 'reached: ' + r.status, () => 'refused'));
    assert(typeof beach === 'number', 'the beach: ' + beach);
    assert(elsewhere === 'refused', 'example.com was ' + elsewhere);
    return 'the beach answered ' + beach + '; example.com refused';
  });
  await check('a touch starts a run, and a minute of its clock passes with nothing thrown', async () => {
    /* a canvas game is touched on its canvas; a game drawn in SVG (The Genie's Maze, 30 Nov 2026) on its scene */
    const canvas = (await f.$('canvas')) || (await f.$('svg#scene')) || (await f.$('main svg, .stage svg, svg[role]'));
    assert(canvas, 'no canvas or scene to touch');
    await canvas.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true });
    for (let i = 0; i < 65; i++) await page.clock.runFor(1000);
    const thrown = errors.filter((e) => !/Failed to load resource|favicon|ERR_|net::|example\.com/i.test(e));   // example.com: refused above, on purpose
    assert(!thrown.length, thrown.join(' | '));
    return '65 s of the game\'s clock';
  });
  await check('a newcomer keeps a run in one tap, its name and key made and kept through the frame (writes held back)', async () => {
    const law = await f.evaluate(() => window.beachGame.law());
    if (!law || law.ok === false) return 'skipped: no law for ' + GAME + ' on the beach yet, so its family is not founded';
    if (!(await f.evaluate(() => window.ENGINE && typeof window.ENGINE.level === 'function' && typeof window.ENGINE.bot === 'function')))
      return 'skipped: its engine offers no level and bot (not the Arcade\'s shape), so no run can be played for it here; its own flight proves the keep (Forage, games-forage.md)';
    const before = writes;
    const kept = await f.evaluate(async () => {
      /* a game of stops (ENGINE.STOPS) keeps its run at its first stop, a daily game at today */
      const g = window.beachGame, E = window.ENGINE, day = (Array.isArray(E.STOPS) && E.STOPS.length ? String(E.STOPS[0]) : g.today()), L = await g.law();
      const b = E.bot(E.level(day)), proof = E.encode(day, b.steps, b.moves), r = E.rerun(proof);
      const line = L.board.word === 'FINISHED' ? 'FINISHED ' + r.time + 's' : L.board.word + ' ' + r.steps;
      const out = await g.result({ at: day, line, proof, tries: '1' });
      /* a page carrying the plug's <beach-claim> has the card say the key, and made() then hands back nothing (pscale-beach
         #121, 1 Dec 2026, lane game.3): the key is read from the card there */
      const card = document.querySelector('beach-claim'), shown = card && card.querySelector('.key');
      const made = g.made() || (shown ? { name: out.name, key: shown.textContent.trim() } : null);
      return { out, made, again: g.made(), name: g.name() };
    });
    const held = writes - before;
    assert(kept.out && kept.out.ok, 'result: ' + JSON.stringify(kept.out));
    assert(kept.out.made && kept.out.said, 'not made and said: ' + JSON.stringify(kept.out));
    /* a key made for a newcomer was three words and two digits, digits first since late November 2026
       ('44-octave-mettled-edged'; 29 Nov 2026, lane bridge-factory.1), and is three digits and two words from 1 December
       2026 ('472-amber-otter', pscale-beach #121, at David's word): every one of those shapes is the made key */
    assert(kept.made && kept.made.name === kept.out.name && /^(?:[a-z]+-[a-z]+-[a-z]+-\d\d|\d\d-[a-z]+-[a-z]+-[a-z]+|[1-9]\d\d-[a-z]+-[a-z]+)$/.test(kept.made.key || ''), 'made() gave ' + JSON.stringify(kept.made));
    assert(kept.again === null, 'made() said the key twice');
    assert(kept.name === kept.out.name, 'the device signs as ' + kept.name);
    await page.clock.runFor(200);
    /* the key a write kept stands where the voice keeps it, beach-key:<block>, WRAPPED (the seal's 'w1.' form, never plain:
       voice.js's A KEY IS NEVER KEPT IN PLAIN TEXT), the frame page wrapping it for the sandbox (games/bridge.js and
       games/frame.js, THE SEAL'S KEEPING, 21 Dec 2026); until then the check read next-latch:, a name the voice no longer
       writes, and every hosted game failed it. The wrap is a round trip between the two windows, so it is waited for. */
    const at = 'games:' + GAME + ':beach-key:' + GAME + ':' + kept.out.name;
    let outside = null;
    for (let i = 0; i < 40; i++) {
      outside = await page.evaluate(([g, at, plainKey]) => {
        const v = localStorage.getItem(at); let plain = false;
        for (let j = 0; j < localStorage.length; j++) { const k = localStorage.key(j); if (plainKey && String(localStorage.getItem(k)).includes(plainKey)) plain = true; }
        return { who: localStorage.getItem('games:' + g + ':render:who'), key: typeof v === 'string' && v.indexOf('w1.') === 0, plain, site: localStorage.getItem('render:who') };
      }, [GAME, at, kept.made && kept.made.key]);
      if (outside.who === kept.out.name && outside.key) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    assert(outside.who === kept.out.name && outside.key, 'the frame page kept ' + JSON.stringify(outside));
    assert(!outside.plain, 'the key stands in plain text in the frame page\'s storage');
    assert(outside.site === 'site-name', 'the site\'s own name changed to ' + outside.site);
    /* and it comes back: on the next visit the voice opens what it kept through the seal's keep.unwrap, the frame page
       answering, so the reloaded game, asking as the voice asks, reads its own key again */
    if (kept.made && kept.made.key) {
      await page.reload({ waitUntil: 'load' });
      const again = await (await page.waitForSelector('iframe#game')).contentFrame();
      await again.waitForFunction(() => !!window.beachGame, null, { timeout: 15000 });
      const back = await again.evaluate(async (inner) => {
        if (!window.beachSeal) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://beach.happyseaurchin.com/button/seal.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
        return window.beachSeal.keep.unwrap(localStorage.getItem(inner));
      }, 'beach-key:' + GAME + ':' + kept.out.name);
      assert(back === kept.made.key, 'after a reload the kept key opens as ' + (back === null ? 'nothing' : 'another'));
      f = again;
    }
    return kept.out.name + ' made and keyed in one tap, the run in the room and the line said (' + held + ' writes held back); the name kept, and the key kept wrapped, under games:' + GAME + ':, never plain, and opened again after a reload; the site\'s own name untouched';
  });
  await check('the board and the room draw', async () => {
    /* the board reads the beach as it opens, so a page just reloaded is given its moment to draw */
    await f.waitForFunction(() => { const b = document.querySelector('beach-board'); return !b || b.textContent.trim().length > 0; }, null, { timeout: 15000 }).catch(() => {});
    const drawn = await f.evaluate(() => {
      const b = document.querySelector('beach-board'), r = document.querySelector('beach-room');
      return { board: b ? b.textContent.trim().slice(0, 80) : null, room: r ? r.textContent.trim().slice(0, 80) : null };
    });
    assert(drawn.board === null || drawn.board.length, 'the board drew nothing');
    return 'board: ' + (drawn.board === null ? '(none on the page)' : drawn.board) + ' · room: ' + (drawn.room === null ? '(none)' : drawn.room);
  });
} finally {
  await browser.close();
  server.close();
}

console.log('\n' + GAME + ' — played at /games/' + GAME + (FILE ? ' (' + FILE + ', hosted in memory)' : '') + '\n');
const skipped = (r) => r.ok && /^skipped/.test(r.note || '');
for (const r of results) console.log('  ' + (skipped(r) ? '–' : r.ok ? '✓' : '✗') + ' ' + r.name + (r.note ? '\n      ' + r.note : ''));
const failed = results.filter((r) => !r.ok), passed = results.filter((r) => r.ok && !skipped(r));
console.log('\n  ' + (failed.length ? failed.length + ' of ' + results.length + ' checks failed' : passed.length + ' checks pass' + (passed.length < results.length ? ', ' + (results.length - passed.length) + ' skipped' : '')) + '\n');
if (args.includes('--json')) console.log('SMOKE-JSON ' + JSON.stringify({ game: GAME, total: results.length, passed: passed.length,
  skipped: results.length - passed.length - failed.length, failed: failed.map((r) => ({ name: r.name, note: r.note })) }));
process.exit(failed.length ? 1 : 0);
