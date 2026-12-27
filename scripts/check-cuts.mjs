#!/usr/bin/env node
/* check-cuts.mjs — a page in parts, cut where one gives way to the next, and the number its reader gives it
 * (cuts.js and value.js; function:proposal 2.1 and 3.1; lane corner.1, 27 December 2026).
 *
 * Serves this repo as Vercel serves it (check-two-layers.mjs's server), lets the pages read the live beach, and stands a
 * stub in for the beach's voice, so nothing is ever said; any other write to the beach is refused and counted. For each
 * page with a section[data-cut], on a small phone, a phone in the dark and a desktop in the light:
 *   - every cut is a question above a line, shut when the page comes, and no scissors are missing;
 *   - a tap parts it, and what shows holds the page's own card with its words, each of which does something when pressed;
 *   - the cut marked 'value' has the row, 0 to 10, and the one marked 'share' a link to the String with this page in it;
 *   - 'Close it' shuts it with the paper below where it was, and the keyboard opens and shuts it;
 *   - no script error and no sideways scroll.
 * Then the number, once: given by somebody the page knows, it is said at 9.8 of the family and the button in the corner
 * says it back; taken back, it is said WITHDRAWN; given by a newcomer, a name is proposed first; and where something else
 * stands at 9.8 it is never written over.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-cuts.mjs [page …] [--shots <dir>]
 */
import http from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), shotsAt = args.indexOf('--shots'), SHOTS = shotsAt >= 0 ? args[shotsAt + 1] : '';
const named = args.filter((a, i) => !a.startsWith('--') && (shotsAt < 0 || i !== shotsAt + 1));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
const REWRITES = (vercel.rewrites || []).filter((r) => !/^\/api\//.test(r.destination)).map((r) => ({ re: new RegExp('^' + r.source.replace(/:[a-z]+/gi, '[^/]+') + '/?$'), to: r.destination }));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const file = (p) => { for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(ROOT, t); if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) return f; } return null; };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/\/+$/, '') || '/';
  let f = file(p); if (!f) { const r = REWRITES.find((x) => x.re.test(p)); if (r) f = file(r.to); }
  if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ORIGIN = 'http://127.0.0.1:' + server.address().port;
const pages = named.length ? named : readdirSync(ROOT).filter((n) => n.endsWith('.html') && /<section[^>]*\sdata-cut=/.test(readFileSync(join(ROOT, n), 'utf8'))).map((n) => '/' + n.replace(/\.html$/, ''));

/* the voice that says nothing: it records, answers as the beach would, and gives a newcomer a name and a key */
const STUB = `window.__said=[];(function(){var base={say:function(o){window.__said.push({field:o.field,at:o.at,text:o.text,name:o.name||''});return Promise.resolve({ok:true,name:o.name||'starling-1234'})},
 propose:function(){return Promise.resolve('starling-1234')},enter:function(o){window.__in=1;return Promise.resolve({ok:true,name:o.name||'starling-1234'})},made:function(o){if(!window.__in)return null;window.__in=0;return{name:o.name,key:'made-for-you'}},
 button:{shown:function(){return false}},onButton:function(){}};window.beachVoice=new Proxy(base,{get:function(t,k){return k in t?t[k]:k==='then'?undefined:function(){return Promise.resolve(null)}}})})();`;
const { chromium } = require('playwright');
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {});
const writes = [];
async function open(path, view, store = {}, own = null) {
  const touch = view.width < 700;
  const ctx = await browser.newContext({ viewport: { width: view.width, height: view.height }, colorScheme: view.theme, isMobile: touch, hasTouch: touch, serviceWorkers: 'block' });
  await ctx.addInitScript((kv) => { try { localStorage.clear(); for (const k in kv) localStorage.setItem(k, kv[k]); } catch (e) { /* none kept */ } }, { 'view:theme': view.theme, ...store });
  await ctx.route('**/*', (route) => {
    const req = route.request(), url = req.url();
    if (url.startsWith('https://beach.happyseaurchin.com/button/voice.js')) return route.fulfill({ status: 200, contentType: 'text/javascript', body: STUB });
    if (url.startsWith(ORIGIN + '/api/mirrors')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ mirrors: { ana: { 9: { 8: '6 — so far' } }, bo: { 9: { 8: '9' } } }, touched: {}, born: {}, fold: null }) });
    if (own && url.startsWith('https://beach.happyseaurchin.com/') && /%3Atester|:tester/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(own) });
    if (req.method() !== 'GET' && req.method() !== 'HEAD' && /beach\.happyseaurchin\.com|bsp\.hermitcrab\.me/.test(url)) { writes.push(req.method() + ' ' + url); return route.abort(); }
    return route.continue();
  });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(ORIGIN + path, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(900);
  return { ctx, page, errors };
}
const at = (page, cut, y) => page.evaluate(([c, y]) => window.scrollBy({ top: c.getBoundingClientRect().top - y, behavior: 'instant' }), [cut, y]).then(() => page.waitForTimeout(500));
const isOpen = (cut) => cut.evaluate((c) => { const d = c.querySelector('details.cut-d'); return !!(d && d.open && c.querySelector('.cut-gap').getBoundingClientRect().height > 60); });
const VIEWS = [{ name: 'phone-320', width: 320, height: 640, theme: 'light' }, { name: 'phone-dark', width: 390, height: 844, theme: 'dark' }, { name: 'desktop-light', width: 1280, height: 800, theme: 'light' }];
let bad = 0;
const say = (ok, what, probs) => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${what}${probs && probs.length ? ' — ' + probs.join('; ') : ''}`); };

for (const path of pages) for (const view of VIEWS) {
  const { ctx, page, errors } = await open(path, view), probs = [], kinds = [];
  const cuts = await page.$$('section[data-cut]');
  if (!cuts.length) probs.push('no section[data-cut]');
  for (const [i, cut] of cuts.entries()) {
    const n = 'cut ' + (i + 1), kind = await cut.getAttribute('data-cut'); kinds.push(kind || 'neither');
    const first = await cut.evaluate((c) => ({ q: (c.querySelector('.cut-q') || {}).innerText || '', laid: c.classList.contains('cut') && !!c.querySelector('.cut-sn'), open: !!(c.querySelector('details.cut-d') || {}).open }));
    if (!first.laid) { probs.push(n + ' was never laid (is /cuts.js on the page, and has the section a heading?)'); continue; }
    if (!/\?\s*$/.test(first.q.trim())) probs.push(n + ' asks no question: ' + first.q.trim().slice(0, 40));
    if (first.open) probs.push(n + ' is open when the page comes');
    await at(page, cut, 240); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2300);
    if (!(await isOpen(cut))) { probs.push(n + ' did not part at a tap'); continue; }
    if (kind === 'value' && (await cut.$$('.sv-row button')).length !== 11) probs.push(n + ' has no row from 0 to 10');
    if (kind === 'share') { const to = await cut.evaluate((c) => (c.querySelector('.cut-share') || {}).href || ''); if (!to.includes('/string?add=') || !decodeURIComponent(to).includes(path)) probs.push(n + ' shares ' + (to || 'nothing')); }
    const words = []; for (const b of await cut.$$('.cut-in button')) if (await b.evaluate((e) => /^(yes|questioning|unfounded|too far|not yet|go|change)$/i.test(e.innerText.trim()) && !e.closest('.sv'))) words.push(b);
    if (words.length < 2) probs.push(n + ' holds no question to answer');
    const was = []; for (const b of words) { await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(120); was.push(await cut.evaluate((c) => c.querySelector('.cut-in').innerText.replace(/\s+/g, ' ').length)); if ((await b.getAttribute('aria-pressed')) !== 'true') probs.push(n + ': ' + (await b.innerText()) + ' does not say it is pressed'); }
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) probs.push(n + ' pushes the page sideways');
    if (SHOTS) { await at(page, cut, 60); await page.screenshot({ path: join(SHOTS, path.replace(/\W/g, '') + '-' + view.name + '-' + (i + 1) + '.png') }); }
    const shut = await cut.$('.cut-shut'); await shut.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
    const y0 = await cut.evaluate((c) => c.getBoundingClientRect().bottom); await shut.click(); await page.waitForTimeout(700); const y1 = await cut.evaluate((c) => c.getBoundingClientRect().bottom);
    if (await isOpen(cut)) probs.push(n + ' did not close'); else if (Math.abs(y1 - y0) > 3) probs.push(n + ' closed and moved the page ' + Math.round(y1 - y0) + 'px');
    await cut.evaluate((c) => c.querySelector('summary').focus()); await page.keyboard.press('Enter'); await page.waitForTimeout(900); const k = await isOpen(cut); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
    if (!k || await isOpen(cut)) probs.push(n + ' does not open and shut from the keyboard');
  }
  if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | '));
  say(!probs.length, `${path} · ${view.name} (${cuts.length} cuts: ${kinds.join(', ')})`, probs); await ctx.close();
}

/* the number, given from the corner on the first of these pages */
if (pages.length) {
  const path = pages[0], view = VIEWS[1], fam = path.split('/').pop(), said = (p) => p.evaluate(() => window.__said || []), pill = (p) => p.innerText('.aid-value');
  {
    const { ctx, page, errors } = await open(path, view, { 'render:who': 'tester' }, { _: 'MIRROR — tester' }), probs = [];
    await page.click('.aid-value'); await page.waitForSelector('.sv-pop [data-n="7"]'); await page.waitForTimeout(700);
    if (!/2 have been given/.test(await page.innerText('.sv-pop'))) probs.push('it does not say how many have been given'); if (/bo 9|ana 6/.test(await page.innerText('.sv-pop'))) probs.push('it shows what others gave before this reader has given');
    await page.click('.sv-pop [data-n="7"]'); await page.waitForTimeout(700); let s = await said(page);
    if (!s.length || s[0].field !== fam || s[0].at !== '9.8' || s[0].text !== '7' || s[0].name !== 'tester') probs.push('said ' + JSON.stringify(s)); if ((await pill(page)).trim() !== '7/10') probs.push('the button says ' + (await pill(page)));
    if (!/bo 9, ana 6/.test(await page.innerText('.sv-pop'))) probs.push('it does not show the others once given');
    await page.click('.sv-pop [data-do="back"]'); await page.waitForTimeout(700); s = await said(page); if ((s[1] || {}).text !== 'WITHDRAWN') probs.push('taking it back said ' + JSON.stringify(s[1])); if ((await pill(page)).trim() !== 'Value') probs.push('taken back, the button says ' + (await pill(page)));
    if (errors.length) probs.push('errors: ' + errors[0]); say(!probs.length, path + ' · a number given and taken back', probs); await ctx.close();
  }
  {
    const { ctx, page, errors } = await open(path, view), probs = [];
    await page.click('.aid-value'); await page.click('.sv-pop [data-n="4"]'); await page.waitForTimeout(500); if ((await said(page)).length) probs.push('said before there was a name'); if ((await page.inputValue('.sv-pop input')) !== 'starling-1234') probs.push('no name was proposed');
    await page.click('.sv-pop .sv-name button'); await page.waitForTimeout(900); const s = await said(page); if (!s.length || s[0].text !== '4' || s[0].name !== 'starling-1234') probs.push('said ' + JSON.stringify(s)); if (!/made-for-you/.test(await page.innerText('.sv-pop'))) probs.push('the key made was never shown');
    if (errors.length) probs.push('errors: ' + errors[0]); say(!probs.length, path + ' · a number from a newcomer', probs); await ctx.close();
  }
  {
    const { ctx, page } = await open(path, view, { 'render:who': 'tester' }, { _: 'MIRROR — tester', 9: { 8: 'GO — something else' } }), probs = [];
    await page.click('.aid-value'); await page.click('.sv-pop [data-n="7"]'); await page.waitForTimeout(700); if ((await said(page)).length) probs.push('it wrote over what stood there'); say(!probs.length, path + ' · nothing else is written over', probs); await ctx.close();
  }
}
if (writes.length) { bad++; console.log('  ✗ writes that got out: ' + writes.join(', ')); }
await browser.close(); server.close();
console.log(bad ? `\n${bad} failed.` : `\nAll well: ${pages.length} page${pages.length === 1 ? '' : 's'}.`); process.exit(bad ? 1 : 0);
