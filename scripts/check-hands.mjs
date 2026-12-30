#!/usr/bin/env node
/* check-hands.mjs — the people a page came through (hands.js), read as different readers would meet them.
 *
 * A stand-in for the beach holds made-up people: whoever made the page passes it to Ana and Dee, Ana to Ben and Fay, Ben to Cat,
 * Hal finds it for himself. Then the page is opened as its maker, before and after anybody has passed it on; as somebody who came
 * by Cat's link, before and after giving a number; as somebody nobody sent; as Ben, who's in the middle; and at the end of a line
 * of twelve. Who shows, in what order, whose numbers are held back, and that nothing runs off the side. Nothing is written.
 *
 *   NODE_PATH=/opt/npm-tools/node_modules node scripts/check-hands.mjs [/page]        /trifecta if none is named
 */
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), PAGE = process.argv[2] || '/trifecta', FAM = PAGE.slice(1), LIVE = 'https://happyseaurchin.com';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]), f = [p, p + '.html'].map((t) => join(ROOT, t)).find((x) => x.startsWith(ROOT) && existsSync(x) && statSync(x).isFile()); if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ORIGIN = 'http://127.0.0.1:' + server.address().port, { chromium } = require('playwright'), proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {}), writes = [];
const put = (tree, addr, line) => { let n = tree; const ds = addr.replace('.', '').split(''); ds.forEach((d, i) => { const k = d === '0' ? '_' : d; if (i === ds.length - 1) n[k] = line; else n = n[k] && typeof n[k] === 'object' ? n[k] : (n[k] = {}); }); return tree; };
const to = (at) => LIVE + '/string/' + at, D = '2026435111.123', A = '2026435112.234', B = '2026435113.345', C = '2026435114.456', E = '2026435115.567', F = '2026435116.678', H = '2026435117.789', maker = 'happyseaurchin';
const people = () => ({
  [maker]: put({}, D, `SHARE ${LIVE}${PAGE} — Have a look`), Ana: put(put({}, D, '🙏 — it made me laugh'), A, `SHARE ${to(D)} — You’ll like the letters`), Ben: put(put({}, A, '🙏'), B, `SHARE ${to(A)} — You next`), Cat: put(put({}, B, '🙏'), C, `SHARE ${to(B)} — And you <b>there</b>`),
  Dee: put(put({}, D, '🙏'), E, `SHARE ${to(D)}`), Fay: put(put({}, A, '🙏'), F, 'WITHDRAWN'), Hal: put({}, H, `SHARE ${LIVE}${PAGE} — Found this`), Ivy: put({}, H, '🙏 — odd, but yes'), Jo: put({}, D, `SHARE ${LIVE}/arcade — something else`) });
const twelve = () => { const s = {}; let was = ''; 'Ada Bea Col Dan Eve Flo Gil Hew Isa Jon Kay Lou'.split(' ').forEach((n, i) => { const at = '20264351' + (11 + Math.floor(i / 9) * 10 + i % 9) + '.111'; s[n] = put(was ? put({}, was, '🙏') : {}, at, `SHARE ${was ? to(was) : LIVE + PAGE} — on it goes`); was = at; }); return [s, was]; };
const gave = (n) => ({ 9: { 8: n + ' at 1.1' } }), NUMBERS = { [maker]: gave(6), Ana: gave(7), Ben: gave(9), Cat: gave(8), Dee: gave(0), Ivy: gave(10) }, [LINE, LAST] = twelve();
/* who's reading, what stands on the String, the link they came by, the number they've given, and what they should read: names in order, with their numbers */
const CASES = [
  ['its maker, and nobody has passed it on', { who: maker, v: 6, s: {} }, 'You 6, ?'],
  ['its maker, with everybody', { who: maker, v: 6, s: people() }, 'You 6, Ana 7, Ben 9, Cat 8, Fay, Dee 0, Hal, Ivy 10'],
  ['somebody who came by Cat’s link', { s: people(), via: C }, 'David Pinto ·, Ana ·, Ben ·, Cat ·, You, ?'],
  ['the same, once they’ve given theirs', { who: 'Robin', v: 8, s: people(), via: C }, 'David Pinto 6, Ana 7, Ben 9, Cat 8, You 8, ?'],
  ['somebody nobody sent', { s: people() }, 'David Pinto ·, You, ?'],
  ['Ben, in the middle', { who: 'ben', v: 9, s: people() }, 'David Pinto 6, Ana 7, You 9, Cat 8'],
  ['the end of a line of twelve', { who: 'Robin', v: 5, s: LINE, via: LAST }, 'David Pinto 6, Ada, +8, Jon, Kay, Lou, You 5, ?'],
  ['a card that was taken back', { who: 'Robin', v: 5, s: people(), via: F }, 'David Pinto 6, You 5, ?'],
];
let bad = 0; const say = (ok, what, why) => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${what}${ok ? '' : ' — ' + why.join('; ')}`); };
for (const [what, c, want] of CASES) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), store = {}, json = (x) => ({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(x) });
  if (c.who) store['render:who'] = c.who; if (c.v !== undefined) store['site:value:' + FAM] = c.who + ' ' + c.v;
  await ctx.addInitScript((kv) => { try { for (const k in kv) localStorage.setItem(k, kv[k]); } catch (e) { /* none kept */ } }, store);
  await ctx.route('**/*', async (r) => { const q = r.request(), u = q.url(); if (!['GET', 'HEAD'].includes(q.method())) { writes.push(q.method() + ' ' + u); return r.abort(); } if (u.includes('/api/mirrors?family=string')) return r.fulfill(json({ mirrors: c.s })); if (u.includes('/api/mirrors')) return r.fulfill(json({ mirrors: NUMBERS })); if (/\/api\/|block=(string|[\w-]+)(%3A|:)(ben|Robin|happyseaurchin)/.test(u)) return r.fulfill(json({})); if (u.startsWith(ORIGIN) || /beach\.happyseaurchin/.test(u)) return r.continue(); return r.abort(); });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(ORIGIN + PAGE + (c.via ? '?via=' + c.via : ''), { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => { const e = document.querySelector('[data-hands]'); return e && !e.hidden && e.querySelector('.hd-r'); }, null, { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => { const e = document.querySelector('[data-hands]').closest('.cut'); if (e && window.siteCuts) siteCuts.open(e); }); await page.waitForTimeout(1500);
  const got = await page.evaluate(() => { const e = document.querySelector('[data-hands]'), num = (r) => { const n = [...r.children].find((x) => x.classList.contains('hd-n')); return n ? ' ' + (n.textContent || '·') : ''; }, name = (r) => r.classList.contains('next') ? '?' : (r.querySelector(':scope>.hd-t b') || { textContent: (r.querySelector('.hd-f') || {}).textContent.trim() }).textContent; return { who: [...e.querySelectorAll('.hd-r')].filter((r) => !r.closest('details.after') || !e.contains(r.closest('details.after'))).map((r) => name(r) + num(r)).join(', '), html: /<b>there<\/b>/.test(e.innerHTML), off: [...e.querySelectorAll('*')].some((x) => x.getBoundingClientRect().right > innerWidth + 1) }; });
  const why = []; if (got.who !== want) why.push(`it reads ${got.who}, and should read ${want}`); if (got.html) why.push('somebody’s words were taken for markup'); if (got.off) why.push('something runs off the side'); if (errors.length) why.push(errors[0]); say(!why.length, what, why); await ctx.close();
}
if (writes.length) { bad++; console.log('  ✗ writes that got out: ' + writes.join(', ')); }
await browser.close(); server.close(); console.log(bad ? `\n${bad} failed.` : '\nAll well.'); process.exit(bad ? 1 : 0);
