#!/usr/bin/env node
/* check-corner.mjs — the word on the button in the corner (theme.js, THE CORNER; function:settings 9.5; lane talk-pill.1,
 * 30 December 2026, at David's word: 'let the user decide what term for it', 'maybe it should show the user handle', 'I thought
 * we have a way to save page configurations across devices').
 *
 * Offline but for the beach's own voice (button/voice.js and what it loads), on a page of its own: the beach is stood in for,
 * so nothing is read from it or written to it, and a question to the person (window.prompt) is a failure wherever it comes.
 *   - somebody with no name sees 'Do it', goes round four words, and nothing is sent;
 *   - somebody with a name sees it, goes round five, and the one they stop at is sent once, at 9.5 of their settings, under
 *     the key this device keeps, whether they have settings yet or not;
 *   - another device that knows their name takes the word up, and asks the beach once in five minutes;
 *   - a device that keeps no key for the name sends nothing, asks nothing, and keeps its own word whatever the beach says;
 *   - a long name is cut short: the button and its list stay on a phone 320 wide, and the list keeps its width.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-corner.mjs      (about twenty seconds)
 */
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = '<!doctype html><html lang="en" data-proposal="demo"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>demo</title><script src="/theme.js"></script></head><body><h1>Demo</h1><p style="height:1600px">A page.</p></body></html>';
const server = http.createServer((q, r) => { const js = /\.js$/.test(q.url.split('?')[0]); let body = PAGE; if (js) { try { body = readFileSync(join(ROOT, q.url.split('?')[0])); } catch (e) { r.writeHead(404); return r.end(); } } r.writeHead(/^\/api\//.test(q.url) ? 404 : 200, { 'Content-Type': js ? 'text/javascript' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(body); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ORIGIN = 'http://127.0.0.1:' + server.address().port, WIRE = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const { chromium } = require('playwright'), proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {});
let bad = 0;
const say = (what, probs) => { if (probs.length) bad++; console.log((probs.length ? '✗ ' : '✓ ') + what + (probs.length ? ' — ' + probs.join('; ') : '')); };

/* a device: its name, whether it keeps the key, what the beach holds for it */
async function device({ name = '', key = '', settings = null, width = 390, store = {} }) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const D = { ctx, sent: [], read: 0, asked: 0, settings, errors: [] };
  await ctx.route('**/*', async (route) => {
    const q = route.request(), u = q.url();
    if (u.startsWith(ORIGIN) || u.startsWith('https://beach.happyseaurchin.com/button/')) return route.continue();
    if (!u.startsWith(WIRE)) return route.abort();
    const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
    if (q.method() === 'POST') { D.sent.push(JSON.parse(q.postData() || '{}')); return route.fulfill({ status: 200, headers: h, json: { ok: true } }); }
    const block = new URL(u).searchParams.get('block');
    if (block && block.startsWith('settings:')) { D.read++; if (D.settings) return route.fulfill({ status: 200, headers: h, json: D.settings }); }
    return block ? route.fulfill({ status: 404, headers: h, json: { error: 'not found', code: 'not_found' } }) : route.fulfill({ status: 200, headers: h, json: { _: 'a beach stood in for', blocks: [], touched: {}, born: {} } });
  });
  const page = D.page = await ctx.newPage();
  page.on('dialog', (d) => { D.asked++; d.dismiss().catch(() => {}); });
  page.on('pageerror', (e) => D.errors.push(String(e).slice(0, 140)));
  await page.goto(ORIGIN + '/demo');
  await page.evaluate(async ([n, k, s]) => { if (n) localStorage.setItem('render:who', n); for (const x in s) localStorage.setItem(x, s[x]); if (k) await window.siteKeys.set('passport-latch:' + n, k); }, [name, key, store]);
  D.sent.length = 0; D.read = 0;
  D.word = () => page.evaluate(() => document.querySelector('.aid-more').innerText.trim());
  D.go = async (path = '/demo') => { await page.goto(ORIGIN + path); await page.waitForSelector('.aid-more'); };
  D.tap = async (n) => { if (await page.evaluate(() => document.querySelector('.aid-list').hidden)) await page.tap('.aid-more'); const seen = []; for (let i = 0; i < n; i++) { await page.tap('.aid-term'); seen.push(await D.word()); } return seen; };
  await D.go();
  return D;
}
const quiet = (D, probs) => { if (D.asked) probs.push('it asked the person something'); if (D.errors.length) probs.push('script error: ' + D.errors[0]); };
const same = (got, want, what, probs) => { if (JSON.stringify(got) !== JSON.stringify(want)) probs.push(what + ' ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };

await Promise.all([
  (async () => {
    const D = await device({}), P = []; same(await D.word(), 'Do it', 'it says', P);
    same(await D.tap(4), ['Act', 'Plex 0', '', 'Do it'], 'it goes round', P); await D.page.waitForTimeout(2200);
    if (D.sent.length || D.read) P.push('the beach was asked for nobody'); quiet(D, P); say('with no name: Do it, four words, nothing sent', P); await D.ctx.close();
  })(),
  (async () => {
    const D = await device({ name: 'nell', key: 'nells-own-key', settings: { _: 'SETTINGS', 9: { _: 'Pages', 2: 'light' } } }), P = []; same(await D.word(), 'nell', 'it says', P);
    same(await D.tap(5), ['Do it', 'Act', 'Plex 0', '', 'nell'], 'it goes round', P); same(await D.tap(2), ['Do it', 'Act'], 'then', P); await D.page.waitForTimeout(4200);
    const w = D.sent.filter((x) => String(x.block).startsWith('settings:')); same(w.map((x) => [x.block, String(x.spindle), x.content]), [['settings:nell', '9.5', 'act']], 'sent', P);
    if (w[0] && !w[0].secret) P.push('sent with no key'); if (await D.page.evaluate(() => localStorage.getItem('site:corner:here'))) P.push('still marked as this device’s alone'); quiet(D, P); say('with a name and its key: the name, five words, the last kept once with their settings', P); await D.ctx.close();
  })(),
  (async () => {
    const D = await device({ name: 'nell', key: 'nells-own-key' }), P = []; await D.tap(1); await D.page.waitForTimeout(4200);
    const w = D.sent.filter((x) => String(x.block).startsWith('settings:')); same(w.map((x) => [x.block, x.content && x.content['9'] && x.content['9']['5'], !!x.new_lock]), [['settings:nell', 'do', true]], 'sent', P); quiet(D, P); say('with no settings yet: they’re founded with it, under their key', P); await D.ctx.close();
  })(),
  (async () => {
    const D = await device({ name: 'nell', settings: { _: 'SETTINGS', 9: { 5: 'act' } } }), P = []; await D.page.waitForFunction(() => document.querySelector('.aid-more').innerText.trim() === 'Act', null, { timeout: 6000 }).catch(() => P.push('the word was not taken up'));
    const n = D.read; await D.go('/another'); same(await D.word(), 'Act', 'the next page says', P); await D.page.waitForTimeout(1500); if (D.read !== n) P.push('the beach was asked again within five minutes'); if (D.sent.length) P.push('it wrote'); quiet(D, P); say('another device of theirs: the word taken up, the beach asked once', P); await D.ctx.close();
  })(),
  (async () => {
    const D = await device({ name: 'nell', settings: { _: 'SETTINGS', 9: { 5: 'act' } }, store: { 'site:corner': 'plex', 'site:corner:here': '1' } }), P = []; await D.page.waitForTimeout(3600); same(await D.word(), 'Plex 0', 'it says', P); await D.tap(1); await D.page.waitForTimeout(2600);
    if (D.sent.length) P.push('something was sent with no key'); await D.go(); await D.page.waitForTimeout(2800); same(await D.word(), '', 'after a reload it says', P); quiet(D, P); say('a device with no key for the name: nothing sent, nothing asked, its own word kept', P); await D.ctx.close();
  })(),
  (async () => {
    const long = 'a-very-long-name-that-goes-on-and', D = await device({ name: long.slice(0, 32), width: 320 }), P = [], L = () => D.page.evaluate(() => { const m = document.querySelector('.aid-more').getBoundingClientRect(), l = document.querySelector('.aid-list').getBoundingClientRect(); return { m: Math.round(m.right), l: [Math.round(l.left), Math.round(l.right)], side: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    await D.page.tap('.aid-more'); const a = await L(), widths = new Set([a.l[1] - a.l[0]]); if (a.m > 312 || a.l[0] < 0 || a.l[1] > 320 || a.side > 0) P.push('off the screen ' + JSON.stringify(a)); for (let i = 0; i < 5; i++) { await D.page.tap('.aid-term'); const b = await L(); widths.add(b.l[1] - b.l[0]); } if (widths.size > 1) P.push('the list changed its width: ' + [...widths]); quiet(D, P); say('a name 32 long on a phone 320 wide: cut short, the list steady', P); await D.ctx.close();
  })(),
]);
await browser.close(); server.close();
console.log(bad ? '\n' + bad + ' failed' : '\nall well'); process.exit(bad ? 1 : 0);
