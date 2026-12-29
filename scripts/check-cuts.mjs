#!/usr/bin/env node
/* check-cuts.mjs — a page in parts, cut where one gives way to the next, and what its reader gives at each cut
 * (cuts.js, value.js, pass-on.js and doing.js; function:proposal 2.1 and 3.1; lane corner.1, 27 December 2026; lane bread.1, 29
 * December 2026, for what the two cuts put on the beach).
 *
 * Serves this repo as Vercel serves it (check-two-layers.mjs's server), lets the pages read the live beach, and stands a
 * stub in for the beach's voice, so nothing is ever said; any other write to the beach is refused and counted. For each
 * page with a section[data-cut], on a small phone, a phone in the dark and a desktop in the light:
 *   - every cut is a question above a line, shut when the page comes, and no scissors are missing;
 *   - a tap parts it, and what shows holds the page's own card with its words, each of which does something when pressed;
 *   - the cut marked 'value' has the row, 0 to 10, a box for a line and no way to share; the one marked 'share' has a box
 *     with a line in it already and one button;
 *   - 'Close it' shuts it with the paper below where it was, and the keyboard opens and shuts it;
 *   - no script error and no sideways scroll.
 * Then the number, once: given by somebody the page knows, it is said at 9.8 of the family and the button in the corner
 * says it back; taken back, it is said WITHDRAWN; given by a newcomer, a name is proposed first; and where something else
 * stands at 9.8 it is never written over.
 *
 * Then the two cuts, once each way. THE FIRST, by somebody who came by a link another reader passed on: who passed it to them
 * is said, nobody else's number or line is shown until theirs is given, number and line land together at 9.8, the same line
 * goes to whoever passed it on as an answer to that share, and everybody's stands there; taken back, both are. A line needs a
 * number, a number needs no line, a new number from the corner keeps the line, an answer already given to the share is never
 * written over, and nobody thanks themselves, or anybody for a share of some other page. THE SECOND: the line lands in the
 * reader's own string as a share of this page, or of the card they came by, so that a line can be followed, then the phone's sheet opens with it and a link that carries the share's
 * address; where the sheet won't open there are the other ways; the plain link goes with nothing said; and a share made before
 * is found again, with who has answered it. THE THIRD, set into the page for the test, since a page's own is its author's:
 * ideas show at once and what others will do only once this reader has said, one idea taken, one left, and one line taken back.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-cuts.mjs [page …] [--shots <dir>] [--view phone-dark: that one, and no more]
 */
import http from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), after = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : ''; }, SHOTS = after('--shots'), ONLY = after('--view');
const named = args.filter((a, i) => !a.startsWith('--') && !['--shots', '--view'].includes(args[i - 1]));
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
/* what stands on the beach, for the length of a test. The clock's address runs through '_' for its zeros. */
const put = (tree, addr, line) => { let n = tree; const ds = addr.replace('.', '').split(''); ds.forEach((d, i) => { const k = d === '0' ? '_' : d; if (i === ds.length - 1) n[k] = line; else n = n[k] && typeof n[k] === 'object' ? n[k] : (n[k] = {}); }); return tree; };
const VIA = '2026435111.123', MINE = '2026435122.234', FAR = '2026435133.345', LIVE = 'https://happyseaurchin.com';
const strings = (path, more = {}) => ({ ana: put(put({}, VIA, 'SHARE ' + LIVE + path + ' — This made me think of you'), FAR, 'SHARE ' + LIVE + '/arcade — a game'), ...more });
async function open(path, view, store = {}, own = null, o = {}) {
  const touch = view.width < 700;
  const ctx = await browser.newContext({ viewport: { width: view.width, height: view.height }, colorScheme: view.theme, isMobile: touch, hasTouch: touch, serviceWorkers: 'block' });
  await ctx.addInitScript((kv) => { try { localStorage.clear(); for (const k in kv) localStorage.setItem(k, kv[k]); } catch (e) { /* none kept */ } }, { 'view:theme': view.theme, ...store });
  await ctx.route('**/*', (route) => {
    const req = route.request(), url = req.url();
    if (url.startsWith('https://beach.happyseaurchin.com/button/voice.js')) return route.fulfill({ status: 200, contentType: 'text/javascript', body: STUB });
    if (url.startsWith(ORIGIN + '/api/mirrors?family=string') && o.strings) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ mirrors: o.strings, touched: {}, born: {}, fold: null }) });
    if (url.startsWith(ORIGIN + '/api/mirrors') && o.people) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ mirrors: o.people, touched: {}, born: {}, fold: null }) });
    if (url.startsWith(ORIGIN + '/api/mirrors')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ mirrors: { ana: { 9: { 8: '6 — so far' } }, bo: { 9: { 8: '9' } } }, touched: {}, born: {}, fold: null }) });
    /* the reader's own string, and the beach's clock with it; then their own mirror of the family */
    if (url.startsWith('https://beach.happyseaurchin.com/') && /block=(string|spine)(%3A|:)(string|tester|starling-1234)\b/.test(url)) return route.fulfill({ status: o.mine ? 200 : 404, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'X-Pscale-Now', 'x-pscale-now': new Date().toISOString() + ' | now | now' }, body: JSON.stringify(o.mine || { error: 'no such block' }) });
    if (own && url.startsWith('https://beach.happyseaurchin.com/') && /%3Atester|:tester/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(own) });
    if (req.method() !== 'GET' && req.method() !== 'HEAD' && /beach\.happyseaurchin\.com|bsp\.hermitcrab\.me/.test(url)) { writes.push(req.method() + ' ' + url); return route.abort(); }
    return route.continue();
  });
  /* a phone's own share sheet, or one that refuses, or a browser with none */
  await ctx.addInitScript((how) => { window.__shared = []; Object.defineProperty(navigator, 'share', { configurable: true, value: how === 'none' ? undefined : (d) => { window.__shared.push(d); return how === 'refuses' ? Promise.reject(new DOMException('no', 'NotAllowedError')) : Promise.resolve(); } });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.__copied = t; return Promise.resolve(); } } }); }, o.sheet || 'opens');
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(ORIGIN + path + (o.query || ''), { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(900);
  return { ctx, page, errors };
}
const at = (page, cut, y) => page.evaluate(([c, y]) => window.scrollBy({ top: c.getBoundingClientRect().top - y, behavior: 'instant' }), [cut, y]).then(() => page.waitForTimeout(500));
const isOpen = (cut) => cut.evaluate((c) => { const d = c.querySelector('details.cut-d'); return !!(d && d.open && c.querySelector('.cut-gap').getBoundingClientRect().height > 60); });
const VIEWS = [{ name: 'phone-320', width: 320, height: 640, theme: 'light' }, { name: 'phone-dark', width: 390, height: 844, theme: 'dark' }, { name: 'desktop-light', width: 1280, height: 800, theme: 'light' }];
let bad = 0;
const say = (ok, what, probs) => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${what}${probs && probs.length ? ' — ' + probs.join('; ') : ''}`); };

for (const path of pages) for (const view of VIEWS.filter((v) => !ONLY || v.name === ONLY)) {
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
    if (kind === 'value') {
      if ((await cut.$$('.sv-row button')).length !== 11) probs.push(n + ' has no row from 0 to 10'); if (!(await cut.$('.sv-f textarea'))) probs.push(n + ' has no box for a line');
      if (await cut.$('.cut-share, .svp, a[href*="/string?add="]')) probs.push(n + ' offers to share, and only the second cut does');
    }
    if (kind === 'share') { const box = await cut.$('.svp textarea'); if (!box || (await box.inputValue()).trim().length < 8) probs.push(n + ' has no line ready to send'); if (!(await cut.$('.svp [data-do="pass"]'))) probs.push(n + ' has no button to share it with'); }
    const words = []; for (const b of await cut.$$('.cut-in button')) if (await b.evaluate((e) => (/^(yes|questioning|unfounded|too far|not yet|go|change)$/i.test(e.innerText.trim()) || e.hasAttribute('aria-pressed')) && e.getClientRects().length > 0 && !e.closest('.sv'))) words.push(b);
    if (words.length < 2) probs.push(n + ' holds no question to answer');
    const was = []; for (const b of words) { await b.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await b.click({ timeout: 4000 }).catch(() => b.evaluate((e) => e.click())); await page.waitForTimeout(120); was.push(await cut.evaluate((c) => c.querySelector('.cut-in').innerText.replace(/\s+/g, ' ').length)); if ((await b.getAttribute('aria-pressed')) !== 'true') probs.push(n + ': ' + (await b.innerText()) + ' does not say it is pressed'); }
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) probs.push(n + ' pushes the page sideways');
    if (SHOTS) { await at(page, cut, 60); await page.screenshot({ path: join(SHOTS, path.replace(/\W/g, '') + '-' + view.name + '-' + (i + 1) + '.png') }); }
    /* clear of the corner's buttons and the bar above, or the browser moves the page itself to reach it */
    const shut = await cut.$('.cut-shut'); await shut.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(900);
    const y0 = await cut.evaluate((c) => c.getBoundingClientRect().bottom); await shut.click(); await page.waitForTimeout(700); const y1 = await cut.evaluate((c) => c.getBoundingClientRect().bottom);
    if (await isOpen(cut)) probs.push(n + ' did not close'); else if (Math.abs(y1 - y0) > 3) probs.push(n + ' closed and moved the page ' + Math.round(y1 - y0) + 'px');
    await cut.evaluate((c) => c.querySelector('summary').focus()); await page.keyboard.press('Enter'); await page.waitForTimeout(900); const k = await isOpen(cut); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
    if (!k || await isOpen(cut)) probs.push(n + ' does not open and shut from the keyboard');
  }
  if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | '));
  say(!probs.length, `${path} · ${view.name} (${cuts.length} cuts: ${kinds.join(', ')})`, probs); await ctx.close();
}

/* the number, given from the corner on the first of these pages */
if (pages.length && !ONLY) {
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

/* the two cuts, on the first of these pages that has them */
if (!ONLY) for (const path of pages.filter((p) => { const t = readFileSync(file(p), 'utf8'); return /data-cut="value"/.test(t) && /data-cut="share"/.test(t); }).slice(0, named.length ? undefined : 1)) {
  const view = VIEWS[1], fam = path.split('/').pop(), said = (p) => p.evaluate(() => window.__said || []), sent = (p) => p.evaluate(() => window.__shared || []);
  const ON = { 'render:who': 'tester' }, NOBODY = { _: 'MIRROR — tester' }, shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, fam + '-' + name + '.png') }); };
  const cutOpen = async (page, kind) => { const cut = await page.$('section[data-cut="' + kind + '"]'); await at(page, cut, 240); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2600); const f = await cut.$(kind === 'value' ? '.sv-f' : '.svp'); await at(page, f, 90); return f; };
  const is = (got, want, what, probs) => { for (const k in want) if (want[k] instanceof RegExp ? !want[k].test((got || {})[k]) : (got || {})[k] !== want[k]) probs.push(what + ': ' + k + ' is ' + JSON.stringify((got || {})[k]) + ', not ' + want[k]); };
  const test = async (what, store, own, o, f) => { const { ctx, page, errors } = await open(path, view, store, own, o), probs = []; await f(page, probs); if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | ')); say(!probs.length, path + ' · ' + what, probs); await ctx.close(); };

  await test('the first cut, by a link that was passed on', ON, NOBODY, { query: '?via=' + VIA, strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'value'), text = () => f.innerText(); let t = await text(); await shot(page, 'first-1');
    if (!/ana passed you this: “This made me think of you”/.test(t)) probs.push('it does not say who passed it on: ' + t.slice(0, 90)); if (/so far\b[^,?]*$|\bbo\b/m.test(t.replace(/worth to you so far/g, ''))) probs.push('it shows what others gave before this reader has');
    if (!/to ana as your thanks/.test(t)) probs.push('it does not say the line goes to ana');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(200); if ((await said(page)).length) probs.push('it was said without a number'); if (!/a number/.test(await text())) probs.push('it does not ask for the number');
    await (await f.$('[data-n="8"]')).click(); await (await f.$('textarea')).fill('It turned a corner for me'); await shot(page, 'first-2'); await (await f.$('.sv-go')).click(); await page.waitForTimeout(900);
    let s = await said(page); is(s[0], { field: fam, at: '9.8', text: '8 — It turned a corner for me', name: 'tester' }, 'the number and the line', probs); is(s[1], { field: 'string', at: VIA, text: '🙏 — It turned a corner for me', name: 'tester' }, 'the thanks', probs); if (s.length !== 2) probs.push('said ' + s.length + ' things');
    t = await text(); await shot(page, 'first-3'); if (!/tester\s+8\s+It turned a corner for me/.test(t) || !/ana\s+6\s+so far/.test(t) || !/bo\s+9/.test(t)) probs.push('it does not show everybody’s: ' + t.replace(/\s+/g, ' ').slice(0, 160)); if (!/ana has your thanks/.test(t)) probs.push('it does not say ana was thanked');
    if (await f.evaluate((e, a) => !e.querySelector('a[href="https://happyseaurchin.com/string/' + a + '"]'), VIA)) probs.push('no way to where the thanks stand');
    if ((await page.innerText('.aid-value')).trim() !== '8/10') probs.push('the button in the corner does not say 8/10');
    await (await f.$('[data-do="change"]')).click(); await page.waitForTimeout(150); if ((await (await f.$('textarea')).inputValue()) !== 'It turned a corner for me' || (await f.$eval('[data-n="8"]', (b) => b.getAttribute('aria-pressed'))) !== 'true') probs.push('changing it does not begin from what was said');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(800); await (await f.$('[data-do="back"]')).click(); await page.waitForTimeout(800); s = await said(page); const w = s.filter((x) => x.text === 'WITHDRAWN').map((x) => x.field + ' ' + x.at).join(', '); if (!w.includes(fam + ' 9.8')) probs.push('taking it back said ' + JSON.stringify(s.slice(-2)));
  });
  await test('the first cut, a number and no line, by a newcomer', {}, null, { strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'value'); if (/passed you this/.test(await f.innerText())) probs.push('it says somebody passed it on, and nobody did'); if (await (await f.$('.sv-nm')).isVisible()) probs.push('it asks for a name before they’ve begun');
    await (await f.$('[data-n="10"]')).click(); await page.waitForTimeout(300); if ((await (await f.$('.sv-nm input')).inputValue()) !== 'starling-1234') probs.push('no name was proposed'); await shot(page, 'first-new-1');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(900); const s = await said(page); is(s[0], { field: fam, at: '9.8', text: '10', name: 'starling-1234' }, 'the number', probs); if (s.length !== 1) probs.push('said ' + JSON.stringify(s)); await shot(page, 'first-new-2'); if (!/made-for-you/.test(await f.innerText())) probs.push('the key made was never shown');
  });
  await test('a new number from the corner keeps the line', ON, { _: 'MIRROR — tester', 9: { 8: '8 — and why' } }, { strings: strings(path) }, async (page, probs) => { await page.click('.aid-value'); await page.waitForTimeout(600); await page.click('.sv-pop [data-n="5"]'); await page.waitForTimeout(700); is((await said(page))[0], { text: '5 — and why', at: '9.8' }, 'the new number', probs); });
  await test('an answer already given to the share is left as it stands', ON, NOBODY, { query: '?via=' + VIA, strings: strings(path, { tester: put({}, VIA, '♥ — lovely') }), mine: put({}, VIA, '♥ — lovely') }, async (page, probs) => {
    const f = await cutOpen(page, 'value'); await (await f.$('[data-n="7"]')).click(); await (await f.$('.sv-go')).click(); await page.waitForTimeout(900); const s = await said(page); if (s.length !== 1 || s[0].field !== fam) probs.push('said ' + JSON.stringify(s)); if (!/answered what ana shared already/.test(await f.innerText())) probs.push('it does not say their answer stands');
  });
  for (const [what, q, who] of [['nobody thanks themselves', VIA, 'ana'], ['a share of another page is nobody’s to thank for here', FAR, 'tester'], ['a number that leads nowhere says nothing', '2026435144.456', 'tester']]) await test(what, { 'render:who': who }, null, { query: '?via=' + q, strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'value'); if (/passed you this|as your thanks/.test(await f.innerText())) probs.push('it says somebody passed it on'); if (who === 'tester') { await (await f.$('[data-n="7"]')).click(); await (await f.$('.sv-go')).click(); await page.waitForTimeout(800); const s = await said(page); if (s.some((x) => x.field === 'string')) probs.push('said ' + JSON.stringify(s)); }
  });

  await test('the second cut: shared on the beach, then sent', ON, NOBODY, { strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'share'), box = await f.$('textarea'), was = await box.inputValue(); await shot(page, 'second-1'); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1100);
    const s = await said(page), g = await sent(page); is(s[0], { field: 'string', at: /^\d{10}\.\d{3}$/, text: 'SHARE ' + LIVE + path + ' — ' + was, name: 'tester' }, 'the share', probs); if (s.length !== 1) probs.push('said ' + s.length + ' things');
    is(g[0], { text: was, url: LIVE + path + '?via=' + (s[0] || {}).at }, 'what the sheet was given', probs); await shot(page, 'second-2'); if (!/It’s there, under tester/.test(await f.innerText())) probs.push('it does not say where it landed');
    const wa = decodeURIComponent(await f.$eval('[data-do="wa"]', (a) => a.href)); if (!wa.includes(was) || !wa.includes('?via=' + (s[0] || {}).at)) probs.push('WhatsApp gets ' + wa.slice(0, 120)); await (await f.$('[data-do="copy"]')).click(); await page.waitForTimeout(200); if ((await page.evaluate(() => window.__copied)) !== was + '\n' + LIVE + path + '?via=' + (s[0] || {}).at) probs.push('it copies ' + (await page.evaluate(() => window.__copied)));
    await (await f.$('[data-do="back"]')).click(); await page.waitForTimeout(500); is((await said(page))[1], { field: 'string', at: (s[0] || {}).at, text: 'WITHDRAWN' }, 'taken back', probs); if (!(await box.isVisible())) probs.push('taken back, the box is not there again');
  });
  await test('the second cut, by somebody who came by a link: the card goes on', ON, NOBODY, { query: '?via=' + VIA, strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'share'); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1200); const s = (await said(page))[0] || {}; is(s, { text: new RegExp('^SHARE https://happyseaurchin\\.com/string/' + VIA.replace('.', '\\.') + ' — ') }, 'the share', probs); is((await sent(page))[0], { url: LIVE + path + '?via=' + s.at }, 'what the sheet was given', probs);
  });
  { const far = put({}, FAR, 'SHARE ' + LIVE + '/string/' + MINE + ' — And from me'); await test('somebody at the far end of a line is told who passed it to them', ON, NOBODY, { query: '?via=' + FAR, strings: { ana: put({}, VIA, 'SHARE ' + LIVE + path + ' — first'), bo: put({}, MINE, 'SHARE ' + LIVE + '/string/' + VIA + ' — second'), cy: far } }, async (page, probs) => { const f = await cutOpen(page, 'value'), t = await f.innerText(); if (!/cy passed you this: “And from me”/.test(t)) probs.push('it says ' + t.slice(0, 80)); const l = await page.evaluate(() => (document.querySelector('.aid-passed') || {}).innerText || ''); if (!/cy passed it on/.test(l) || !/bo passed it on/.test(l) || !/ana passed it on/.test(l)) probs.push('the page’s own list has ' + l.replace(/\s+/g, ' ').slice(0, 160)); }); }
  await test('the second cut, in their own words, where the sheet refuses', ON, NOBODY, { strings: strings(path), sheet: 'refuses' }, async (page, probs) => { const f = await cutOpen(page, 'share'); await (await f.$('textarea')).fill('  You asked me\n about this  '); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1100); is((await said(page))[0], { text: 'SHARE ' + LIVE + path + ' — You asked me about this' }, 'the share', probs); if (!(await (await f.$('[data-do="wa"]')).isVisible())) probs.push('no other way to send it'); if (await f.$('.sv-say.bad')) probs.push('it calls that a fault'); });
  await test('the second cut, with nothing left on the beach', {}, null, { strings: strings(path) }, async (page, probs) => { const f = await cutOpen(page, 'share'); await page.waitForTimeout(400); if ((await (await f.$('.sv-nm input')).inputValue()) !== 'starling-1234') probs.push('no name was proposed'); await shot(page, 'second-new'); await (await f.$('[data-do="plain"]')).click(); await page.waitForTimeout(400); const g = await sent(page); is(g[0], { url: LIVE + path }, 'what the sheet was given', probs); if ((await said(page)).length) probs.push('something was said'); });
  await test('the second cut, by a newcomer', {}, null, { strings: strings(path), sheet: 'none' }, async (page, probs) => { const f = await cutOpen(page, 'share'); await page.waitForTimeout(400); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1100); is((await said(page))[0], { field: 'string', name: 'starling-1234', text: /^SHARE / }, 'the share', probs); if (!/made-for-you/.test(await f.innerText())) probs.push('the key made was never shown'); if (await (await f.$('[data-do="send"]')).isVisible()) probs.push('it offers a sheet this browser hasn’t got'); });
  /* the third, 'do', set into the page here, since a page's own is its author's to write */
  { const people = { ana: put({ 9: { 8: '6' } }, '1.1118', 'I’ll ring my brother'), bo: put({}, '1.1116', 'Somebody could ask the school') };
    await test('a third cut: what they’ll do, and what somebody could', ON, NOBODY, { strings: strings(path), people }, async (page, probs) => {
      await page.evaluate(() => { const s = document.createElement('section'); s.setAttribute('data-step', '1.111'); s.setAttribute('data-cut', 'do'); s.innerHTML = '<h2>What now?</h2><div><p>Beneath.</p></div>'; const last = [...document.querySelectorAll('section[data-cut]')].pop(); last.after(s); window.siteCuts.lay(s); });
      const cut = await page.$('section[data-cut="do"]'); await at(page, cut, 240); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2600); const f = await cut.$('.svd'), l = await cut.$('.svd-l'); await at(page, f, 90); await shot(page, 'third-1'); if (/ring my brother/.test(await cut.innerText())) probs.push('it shows what others will do before this reader has said'); if (!/Somebody could ask the school/.test(await l.innerText())) probs.push('it does not show the ideas');
      await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(150); if ((await said(page)).length) probs.push('said with nothing in it');
      await (await f.$('textarea')).fill('I will bake on Friday'); await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(800); is((await said(page))[0], { field: fam, at: '1.1118', text: 'I’ll bake on Friday', name: 'tester' }, 'what they’ll do', probs); await shot(page, 'third-2'); if (!/ana\s+I’ll ring my brother/.test(await f.innerText())) probs.push('it does not show what others will do');
      await (await l.$('[data-do="take"]')).click(); await page.waitForTimeout(300); if ((await (await f.$('textarea')).inputValue()) !== 'ask the school (bo’s idea)') probs.push('taking an idea gives ' + (await (await f.$('textarea')).inputValue())); await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(800); is((await said(page))[1], { at: '1.1118', text: 'I’ll ask the school (bo’s idea)' }, 'an idea taken', probs);
      await (await l.$('[data-do="leave"]')).click(); await page.waitForTimeout(200); await (await f.$('textarea')).fill('Somebody could bring soup'); await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(800); is((await said(page))[2], { at: '1.1116', text: 'Somebody could bring soup' }, 'an idea left', probs); if (!/Somebody could bring soup\s+You/.test(await l.innerText())) probs.push('their own idea is not among the ideas');
      await (await f.$('[data-do="back"][data-w="will"]')).click(); await page.waitForTimeout(600); is((await said(page))[3], { at: '1.1118', text: 'WITHDRAWN' }, 'taken back', probs); }); }
  { const own = put({}, MINE, 'SHARE ' + LIVE + path + ' — For you'); await test('a share made before is found again, with who has answered it', ON, NOBODY, { strings: strings(path, { tester: own, bo: put({}, MINE, '🙏 — It got me through Monday') }), mine: own }, async (page, probs) => { const f = await cutOpen(page, 'share'), t = await f.innerText(); await shot(page, 'second-again'); if (!/“For you”/.test(t)) probs.push('it does not find it: ' + t.slice(0, 90)); if (!/bo\s+🙏\s+It got me through Monday/.test(t)) probs.push('it does not show who answered'); if (!decodeURIComponent(await f.$eval('[data-do="wa"]', (a) => a.href)).includes('?via=' + MINE)) probs.push('its link is another’s'); if ((await said(page)).length) probs.push('something was said'); }); }
}
if (writes.length) { bad++; console.log('  ✗ writes that got out: ' + writes.join(', ')); }
await browser.close(); server.close();
console.log(bad ? `\n${bad} failed.` : `\nAll well: ${pages.length} page${pages.length === 1 ? '' : 's'}.`); process.exit(bad ? 1 : 0);
