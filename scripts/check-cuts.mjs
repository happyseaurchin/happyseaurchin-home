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
 * Then the number, once: given by somebody the page knows, it is said at 9.8 of the family and its line in the corner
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
 * is found again, with who has answered it. THE LAST PART, which is no cut and has no line or scissors (set into the page for
 * the test, where it has none of its own): whoever speaks is named, ideas show at once and what others will do only once this
 * reader has said, one idea taken up, one left, and one line taken back. On /trifecta it's what the two cuts open.
 * And A LINE OF FOUR people, each opening what the one before had sent, read back whole from its far end.
 * And THE PLAIN FORM (data-plain; 31 December 2026, David: 'just nice and clear, 1 to 10, and then comment. That's it. And just
 * share. That's it'): ten squares, a comment and one button; then a comment and one button; nothing else to press and nowhere to
 * go; what each says and where; who sent the reader here said in the line under the button; changed, and taken back.
 * And THE CUTS NOBODY WROTE: laid by themselves from a family's own words on the beach, on a page that has none and on the plain
 * page of any proposal in parts.
 *
 *   BLOCKS=<folder>, to try words before they stand on the beach
 *   NODE_PATH=$(npm root -g) node scripts/check-cuts.mjs [page …] [--shots <dir>] [--view phone-dark: that one, and no more; --view line: the line of four]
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
  let f = file(p) || (/^\/proposal\//.test(p) ? file('/proposal') : null); if (!f) { const r = REWRITES.find((x) => x.re.test(p)); if (r) f = file(r.to); }
  if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ORIGIN = 'http://127.0.0.1:' + server.address().port;
const pages = named.length ? named : readdirSync(ROOT).filter((n) => n.endsWith('.html') && n !== 'proposal.html' && /<section[^>]*\sdata-cut=/.test(readFileSync(join(ROOT, n), 'utf8'))).map((n) => '/' + n.replace(/\.html$/, ''));

/* the voice that says nothing: it records, answers as the beach would, and gives a newcomer a name and a key */
const STUB = `window.__said=[];(function(){var base={beach:'https://beach.happyseaurchin.com',say:function(o){window.__said.push({field:o.field,at:o.at,text:o.text,name:o.name||''});return Promise.resolve({ok:true,name:o.name||'starling-1234'})},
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
    if (url.startsWith('https://beach.happyseaurchin.com/') && /block=(string|spine)(%3A|:)(string|tester|starling-1234|ivy|joe|kit|lou)\b/.test(url)) return route.fulfill({ status: o.mine ? 200 : 404, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'X-Pscale-Now', 'x-pscale-now': new Date().toISOString() + ' | now | now' }, body: JSON.stringify(o.mine || { error: 'no such block' }) });
    if (o.strip && url.split('?')[0] === ORIGIN + path) return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: o.strip(readFileSync(file(path), 'utf8')) });
    /* BLOCKS=<folder>: blocks read from files there, <kind>-<name>.json, so that words can be tried before they stand on the beach */
    { const m = process.env.BLOCKS && /block=(spine|function)(?:%3A|:)([\w-]+)/.exec(url), f = m && join(process.env.BLOCKS, m[1] + '-' + m[2] + '.json'); if (f && existsSync(f)) return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: readFileSync(f, 'utf8') }); }
    if (own && url.startsWith('https://beach.happyseaurchin.com/') && /%3Atester|:tester/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(own) });
    if (req.method() !== 'GET' && req.method() !== 'HEAD' && /beach\.happyseaurchin\.com|bsp\.hermitcrab\.me/.test(url)) { writes.push(req.method() + ' ' + url); return route.abort(); }
    /* a read of the beach that fails on the way is asked for again */
    if (url.includes('/.well-known/pscale-beach?')) return (async () => { for (let k = 0; ; k++) { try { const r = await route.fetch({ timeout: 20000 }); if (r.status() < 500 || k > 1) return await route.fulfill({ response: r }); } catch (e) { if (k > 1) return route.abort().catch(() => {}); } } })();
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
/* the proposal a page answers for is the one its <html> names, which needn't be the page's own name (/2027 answers for in-our-hands) */
function famOf(path) { const n = path.split('/').pop(), f = join(ROOT, n + '.html'), m = existsSync(f) && /<html[^>]*\sdata-proposal="([^"]+)"/.exec(readFileSync(f, 'utf8')); return m ? m[1] : n; }
const VIEWS = [{ name: 'phone-320', width: 320, height: 640, theme: 'light' }, { name: 'phone-dark', width: 390, height: 844, theme: 'dark' }, { name: 'desktop-light', width: 1280, height: 800, theme: 'light' }];
let bad = 0;
const say = (ok, what, probs) => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${what}${probs && probs.length ? ' — ' + probs.join('; ') : ''}`); };

for (const path of pages) for (const view of VIEWS.filter((v) => !ONLY || v.name === ONLY)) {
  const { ctx, page, errors } = await open(path, view), probs = [], kinds = [];
  const cuts = await page.$$('section[data-cut]');
  if (!cuts.length) probs.push('no section[data-cut]');
  { /* what they're for is said once, at the foot of the page, wherever one asks for a value or a share, and not on the page that says it */
    const w = await page.evaluate(() => ({ asks: document.querySelectorAll('section[data-cut="value"],section[data-cut="share"]').length, foot: [...document.querySelectorAll('footer .cut-why a')].filter((a) => a.getClientRects().length).map((a) => a.pathname) }));
    if (w.foot.join() !== (w.asks && path !== '/trifecta' ? '/trifecta' : '')) probs.push('the foot says ' + (w.foot.join() || 'nothing') + ' of what the scissors are for'); }
  for (const [i, cut] of cuts.entries()) {
    const n = 'cut ' + (i + 1), kind = await cut.getAttribute('data-cut'); kinds.push(kind || 'neither');
    /* where the parts are over there's no line and no scissors: it stands open, or behind the page's own way in */
    if (kind === 'do') {
      if (await cut.$('.cut-sn, .cut-q')) probs.push(n + ' is drawn as a cut, and there’s nothing left to cut'); if (!(await cut.isVisible())) { const way = await page.$('#tg'); if (way) { await way.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await way.click(); await page.waitForTimeout(2300); } }
      if (!(await cut.isVisible())) { probs.push(n + ' can’t be got to'); continue; }
      await at(page, cut, 80); await page.waitForSelector('section[data-cut="do"] .svd textarea', { timeout: 6000 }).catch(() => {}); await page.waitForTimeout(500);
      const boxes = await cut.$$eval('textarea', (l) => l.filter((e) => e.getClientRects().length > 0).length); if (boxes !== 1) probs.push(n + ' has ' + boxes + ' boxes to type in'); if (await cut.$('.sv-row, .svp')) probs.push(n + ' asks for a number or a share, and neither belongs there');
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) probs.push(n + ' pushes the page sideways'); if (SHOTS) await page.screenshot({ path: join(SHOTS, path.replace(/\W/g, '') + '-' + view.name + '-' + (i + 1) + '.png') }); continue;
    }
    const first = await cut.evaluate((c) => ({ q: (c.querySelector('.cut-q') || {}).innerText || '', laid: c.classList.contains('cut') && !!c.querySelector('.cut-sn'), open: !!(c.querySelector('details.cut-d') || {}).open }));
    if (!first.laid) { probs.push(n + ' was never laid (is /cuts.js on the page, and has the section a heading?)'); continue; }
    if (!/\?\s*$/.test(first.q.trim())) probs.push(n + ' asks no question: ' + first.q.trim().slice(0, 40));
    if (first.open) probs.push(n + ' is open when the page comes');
    await at(page, cut, 240); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2300);
    if (!(await isOpen(cut))) { probs.push(n + ' did not part at a tap'); continue; }
    const plain = await cut.evaluate((c) => c.hasAttribute('data-plain'));
    if (plain) { /* the asking and nothing more */
      const more = await cut.$$eval('.cut-in :is(button, a)', (l) => l.filter((e) => e.getClientRects().length > 0 && !e.closest('.sv-row, .dictate')).map((e) => e.innerText.trim())); if (more.join() !== (kind === 'value' ? 'Send' : 'Share')) probs.push(n + ' has more to press than it should: ' + more.join(', '));
      if (kind === 'share' && (await cut.$eval('.svp textarea', (e) => e.value))) probs.push(n + ' puts words in the reader’s box');
    }
    if (kind === 'value') {
      if ((await cut.$$('.sv-row button')).length !== (plain ? 10 : 11)) probs.push(n + ' has no row from ' + (plain ? 1 : 0) + ' to 10'); if (!(await cut.$('.sv-f textarea'))) probs.push(n + ' has no box for a line');
      if (await cut.$('.cut-share, .svp, a[href*="/string?add="]')) probs.push(n + ' offers to share, and only the second cut does');
    }
    if (kind === 'share') { const box = await cut.$('.svp textarea'); if (!box || (!plain && (await box.inputValue()).trim().length < 8)) probs.push(n + ' has no line ready to send'); if (!(await cut.$('.svp [data-do="pass"]'))) probs.push(n + ' has no button to share it with'); }
    const words = []; for (const b of await cut.$$('.cut-in button')) if (await b.evaluate((e) => (/^(yes|questioning|unfounded|too far|not yet|go|change)$/i.test(e.innerText.trim()) || e.hasAttribute('aria-pressed')) && e.getClientRects().length > 0 && !e.closest('.sv'))) words.push(b);
    if (words.length < 2 && await cut.$('.cut-in :is(.card,.decide,[data-decide])')) probs.push(n + ' holds no question to answer');
    /* one box to a cut: the asking's (function:proposal 2.1). The pages cut before 29 December's evening have a card of their own that takes a line too */
    if (kind && !(await cut.$('.cut-in :is(.card,.decide,[data-decide])'))) { const boxes = await cut.$$eval('.cut-in textarea:not([readonly])', (l) => l.filter((e) => e.getClientRects().length > 0 && !e.closest('[data-meta]')).length); if (boxes !== 1) probs.push(n + ' has ' + boxes + ' boxes to type in'); }
    const was = []; for (const b of words) { await b.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await b.click({ timeout: 4000 }).catch(() => b.evaluate((e) => e.click())); await page.waitForTimeout(120); was.push(await cut.evaluate((c) => c.querySelector('.cut-in').innerText.replace(/\s+/g, ' ').length)); if ((await b.getAttribute('aria-pressed')) !== 'true') probs.push(n + ': ' + (await b.innerText()) + ' does not say it is pressed'); }
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) probs.push(n + ' pushes the page sideways');
    if (SHOTS) { await at(page, cut, 60); await page.screenshot({ path: join(SHOTS, path.replace(/\W/g, '') + '-' + view.name + '-' + (i + 1) + '.png') }); }
    /* clear of the corner's buttons and the bar above, or the browser moves the page itself to reach it */
    const shut = await cut.$(plain ? '.cut-q' : '.cut-shut'), edge = plain ? 'top' : 'bottom'; await shut.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(900);
    const y0 = await cut.evaluate((c, k) => c.getBoundingClientRect()[k], edge); await shut.click(); await page.waitForTimeout(700); const y1 = await cut.evaluate((c, k) => c.getBoundingClientRect()[k], edge);
    if (await isOpen(cut)) probs.push(n + ' did not close'); else if (Math.abs(y1 - y0) > 3) probs.push(n + ' closed and moved the page ' + Math.round(y1 - y0) + 'px');
    await cut.evaluate((c) => c.querySelector('summary').focus()); await page.keyboard.press('Enter'); await page.waitForTimeout(900); const k = await isOpen(cut); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
    if (!k || await isOpen(cut)) probs.push(n + ' does not open and shut from the keyboard');
  }
  if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | '));
  say(!probs.length, `${path} · ${view.name} (${cuts.length} cuts: ${kinds.join(', ')})`, probs); await ctx.close();
}

/* the number, given from the corner on the first of these pages: its button, then Value, whose line says it back (theme.js, THE CORNER) */
const corner = async (p) => { await p.click('.aid-more'); await p.click('.aid-value'); };
if (pages.length && !ONLY) {
  const path = pages[0], view = VIEWS[1], fam = famOf(path), said = (p) => p.evaluate(() => window.__said || []), pill = (p) => p.textContent('.aid-value .aid-how');
  {
    const { ctx, page, errors } = await open(path, view, { 'render:who': 'tester' }, { _: 'MIRROR — tester' }), probs = [];
    await corner(page); await page.waitForSelector('.sv-pop [data-n="7"]'); await page.waitForTimeout(700);
    if (!/2 have been given/.test(await page.innerText('.sv-pop'))) probs.push('it does not say how many have been given'); if (/bo 9|ana 6/.test(await page.innerText('.sv-pop'))) probs.push('it shows what others gave before this reader has given');
    await page.click('.sv-pop [data-n="7"]'); await page.waitForTimeout(700); let s = await said(page);
    if (!s.length || s[0].field !== fam || s[0].at !== '9.8' || s[0].text !== '7' || s[0].name !== 'tester') probs.push('said ' + JSON.stringify(s)); if ((await pill(page)).trim() !== '7/10') probs.push('its line says ' + (await pill(page)));
    if (!/bo 9, ana 6/.test(await page.innerText('.sv-pop'))) probs.push('it does not show the others once given');
    await page.click('.sv-pop [data-do="back"]'); await page.waitForTimeout(700); s = await said(page); if ((s[1] || {}).text !== 'WITHDRAWN') probs.push('taking it back said ' + JSON.stringify(s[1])); if ((await pill(page)).trim() !== '0 to 10') probs.push('taken back, its line says ' + (await pill(page)));
    if (errors.length) probs.push('errors: ' + errors[0]); say(!probs.length, path + ' · a number given and taken back', probs); await ctx.close();
  }
  {
    const { ctx, page, errors } = await open(path, view), probs = [];
    await corner(page); await page.click('.sv-pop [data-n="4"]'); await page.waitForTimeout(500); if ((await said(page)).length) probs.push('said before there was a name'); if ((await page.inputValue('.sv-pop input')) !== 'starling-1234') probs.push('no name was proposed');
    await page.click('.sv-pop .sv-name button'); await page.waitForTimeout(900); const s = await said(page); if (!s.length || s[0].text !== '4' || s[0].name !== 'starling-1234') probs.push('said ' + JSON.stringify(s)); if (!/made-for-you/.test(await page.innerText('.sv-pop'))) probs.push('the key made was never shown');
    if (errors.length) probs.push('errors: ' + errors[0]); say(!probs.length, path + ' · a number from a newcomer', probs); await ctx.close();
  }
  {
    const { ctx, page } = await open(path, view, { 'render:who': 'tester' }, { _: 'MIRROR — tester', 9: { 8: 'GO — something else' } }), probs = [];
    await corner(page); await page.click('.sv-pop [data-n="7"]'); await page.waitForTimeout(700); if ((await said(page)).length) probs.push('it wrote over what stood there'); say(!probs.length, path + ' · nothing else is written over', probs); await ctx.close();
  }
}

/* the two cuts, on the first of these pages that has them, and the plain ones wherever they are */
const PLAIN = (p) => /data-cut="value"[^>]*\sdata-plain/.test(readFileSync(file(p), 'utf8'));
if (!ONLY) for (const path of pages.filter((p) => { const t = readFileSync(file(p), 'utf8'); return !PLAIN(p) && /data-cut="value"/.test(t) && /data-cut="share"/.test(t); }).slice(0, named.length ? undefined : 1)) {
  const view = VIEWS[1], fam = famOf(path), said = (p) => p.evaluate(() => window.__said || []), sent = (p) => p.evaluate(() => window.__shared || []);
  const ON = { 'render:who': 'tester' }, NOBODY = { _: 'MIRROR — tester' }, shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, fam + '-' + name + '.png') }); };
  const cutOpen = async (page, kind) => { const cut = await page.$('section[data-cut="' + kind + '"]'); await at(page, cut, 240); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2600); const f = await cut.$(kind === 'value' ? '.sv-f' : '.svp'); await at(page, f, 90); return f; };
  const is = (got, want, what, probs) => { for (const k in want) if (want[k] instanceof RegExp ? !want[k].test((got || {})[k]) : (got || {})[k] !== want[k]) probs.push(what + ': ' + k + ' is ' + JSON.stringify((got || {})[k]) + ', not ' + want[k]); };
  const test = async (what, store, own, o, f) => { const { ctx, page, errors } = await open(path, view, store, own, o), probs = []; await f(page, probs); if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | ')); say(!probs.length, path + ' · ' + what, probs); await ctx.close(); };

  /* a number given at a cut says which: the turn's own address */
  const where = (p) => p.$eval('section[data-cut="value"]', (e) => e.getAttribute('data-step'));
  await test('the first cut, by a link that was passed on', ON, NOBODY, { query: '?via=' + VIA, strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'value'), text = () => f.innerText(); let t = await text(); await shot(page, 'first-1');
    if (!/ana passed you this: “This made me think of you”/.test(t)) probs.push('it does not say who passed it on: ' + t.slice(0, 90)); if (/so far\b[^,?]*$|\bbo\b/m.test(t.replace(/worth to you so far/g, ''))) probs.push('it shows what others gave before this reader has');
    if (!/to ana as your thanks/.test(t)) probs.push('it does not say the line goes to ana');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(200); if ((await said(page)).length) probs.push('it was said without a number'); if (!/a number/.test(await text())) probs.push('it does not ask for the number');
    await (await f.$('[data-n="8"]')).click(); await (await f.$('textarea')).fill('It turned a corner for me'); await shot(page, 'first-2'); await (await f.$('.sv-go')).click(); await page.waitForTimeout(900);
    let s = await said(page); is(s[0], { field: fam, at: '9.8', text: '8 at ' + (await where(page)) + ' — It turned a corner for me', name: 'tester' }, 'the number and the line', probs); is(s[1], { field: 'string', at: VIA, text: '🙏 — It turned a corner for me', name: 'tester' }, 'the thanks', probs); if (s.length !== 2) probs.push('said ' + s.length + ' things');
    t = await text(); await shot(page, 'first-3'); if (!/tester\s+8\s+It turned a corner for me/.test(t) || !/ana\s+6\s+so far/.test(t) || !/bo\s+9/.test(t)) probs.push('it does not show everybody’s: ' + t.replace(/\s+/g, ' ').slice(0, 160)); if (!/ana has your thanks/.test(t)) probs.push('it does not say ana was thanked');
    if (await f.evaluate((e, a) => !e.querySelector('a[href="https://happyseaurchin.com/string/' + a + '"]'), VIA)) probs.push('no way to where the thanks stand');
    if ((await page.textContent('.aid-value .aid-how')).trim() !== '8/10') probs.push('its line in the corner does not say 8/10');
    await (await f.$('[data-do="change"]')).click(); await page.waitForTimeout(150); if ((await (await f.$('textarea')).inputValue()) !== 'It turned a corner for me' || (await f.$eval('[data-n="8"]', (b) => b.getAttribute('aria-pressed'))) !== 'true') probs.push('changing it does not begin from what was said');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(800); await (await f.$('[data-do="back"]')).click(); await page.waitForTimeout(800); s = await said(page); const w = s.filter((x) => x.text === 'WITHDRAWN').map((x) => x.field + ' ' + x.at).join(', '); if (!w.includes(fam + ' 9.8')) probs.push('taking it back said ' + JSON.stringify(s.slice(-2)));
  });
  await test('the first cut, a number and no line, by a newcomer', {}, null, { strings: strings(path) }, async (page, probs) => {
    const f = await cutOpen(page, 'value'); if (/passed you this/.test(await f.innerText())) probs.push('it says somebody passed it on, and nobody did'); if (await (await f.$('.sv-nm')).isVisible()) probs.push('it asks for a name before they’ve begun');
    await (await f.$('[data-n="10"]')).click(); await page.waitForTimeout(300); if ((await (await f.$('.sv-nm input')).inputValue()) !== 'starling-1234') probs.push('no name was proposed'); await shot(page, 'first-new-1');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(900); const s = await said(page); is(s[0], { field: fam, at: '9.8', text: '10 at ' + (await where(page)), name: 'starling-1234' }, 'the number', probs); if (s.length !== 1) probs.push('said ' + JSON.stringify(s)); await shot(page, 'first-new-2'); if (!/made-for-you/.test(await f.innerText())) probs.push('the key made was never shown');
  });
  await test('a new number from the corner keeps the line', ON, { _: 'MIRROR — tester', 9: { 8: '8 at 1.1 — and why' } }, { strings: strings(path) }, async (page, probs) => { await corner(page); await page.waitForTimeout(600); await page.click('.sv-pop [data-n="5"]'); await page.waitForTimeout(700); is((await said(page))[0], { text: '5 — and why', at: '9.8' }, 'the new number', probs); });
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
  { const far = put({}, FAR, 'SHARE ' + LIVE + '/string/' + MINE + ' — And from me'); await test('somebody at the far end of a line is told who passed it to them', ON, NOBODY, { query: '?via=' + FAR, strings: { ana: put({}, VIA, 'SHARE ' + LIVE + path + ' — first'), bo: put({}, MINE, 'SHARE ' + LIVE + '/string/' + VIA + ' — second'), cy: far } }, async (page, probs) => { const f = await cutOpen(page, 'value'), t = await f.innerText(); if (!/cy passed you this: “And from me”/.test(t)) probs.push('it says ' + t.slice(0, 80)); const l = await page.evaluate(() => (document.querySelector('.aid-passed') || {}).innerText || ''); if (!/cy had it from bo, and passed it on/.test(l) || !/bo had it from ana, and passed it on/.test(l) || !/ana passed it on/.test(l)) probs.push('the page’s own list has ' + l.replace(/\s+/g, ' ').slice(0, 160)); }); }
  await test('the second cut, in their own words, where the sheet refuses', ON, NOBODY, { strings: strings(path), sheet: 'refuses' }, async (page, probs) => { const f = await cutOpen(page, 'share'); await (await f.$('textarea')).fill('  You asked me\n about this  '); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1100); is((await said(page))[0], { text: 'SHARE ' + LIVE + path + ' — You asked me about this' }, 'the share', probs); if (!(await (await f.$('[data-do="wa"]')).isVisible())) probs.push('no other way to send it'); if (await f.$('.sv-say.bad')) probs.push('it calls that a fault'); });
  await test('the second cut, with nothing left on the beach', {}, null, { strings: strings(path) }, async (page, probs) => { const f = await cutOpen(page, 'share'); await page.waitForTimeout(400); if ((await (await f.$('.sv-nm input')).inputValue()) !== 'starling-1234') probs.push('no name was proposed'); await shot(page, 'second-new'); await (await f.$('[data-do="plain"]')).click(); await page.waitForTimeout(400); const g = await sent(page); is(g[0], { url: LIVE + path }, 'what the sheet was given', probs); if ((await said(page)).length) probs.push('something was said'); });
  await test('the second cut, by a newcomer', {}, null, { strings: strings(path), sheet: 'none' }, async (page, probs) => { const f = await cutOpen(page, 'share'); await page.waitForTimeout(400); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1100); is((await said(page))[0], { field: 'string', name: 'starling-1234', text: /^SHARE / }, 'the share', probs); if (!/made-for-you/.test(await f.innerText())) probs.push('the key made was never shown'); if (await (await f.$('[data-do="send"]')).isVisible()) probs.push('it offers a sheet this browser hasn’t got'); });
  /* the last part, 'do': the page's own where it has one, else set into it here, since a page's own is its author's to write */
  { const has = (/data-step="([\d.]+)"[^>]*\sdata-cut="do"/.exec(readFileSync(file(path), 'utf8')) || [])[1], W = (has || '1.111') + '8', I = (has || '1.111') + '6', people = { ana: put({ 9: { 8: '6' } }, W, 'I’ll ring my brother'), bo: put({}, I, 'Somebody could ask the school') };
    await test('the last part: who says what, what they’ll do, and what somebody could', ON, NOBODY, { strings: strings(path), people }, async (page, probs) => {
      if (!has) await page.evaluate(() => { const s = document.createElement('section'); s.setAttribute('data-step', '1.111'); s.setAttribute('data-cut', 'do'); s.setAttribute('data-who', 'bo=who keeps the gate'); s.innerHTML = '<h2>What now?</h2><div><p>Beneath.</p></div>'; const last = [...document.querySelectorAll('section[data-cut]')].pop(); last.after(s); window.siteCuts.lay(s); });
      const cut = await page.$('section[data-cut="do"]'); if (!(await cut.isVisible())) { await page.click('#tg'); await page.waitForTimeout(2300); } await at(page, cut, 80); await page.waitForSelector('section[data-cut="do"] .svd textarea', { timeout: 6000 }); await page.waitForTimeout(700); const f = await cut.$('.svd'), l = await cut.$('.svd-l'); await shot(page, 'third-1');
      if (/ring my brother/.test(await cut.innerText())) probs.push('it shows what others will do before this reader has said'); if (!/^\s*B\s+bo(, who keeps the gate,)? says:\s+“Somebody could ask the school”/.test(await l.innerText())) probs.push('it isn’t plain whose idea it is: ' + (await l.innerText()).replace(/\s+/g, ' ').slice(0, 120)); if (!/And you\?/.test(await f.innerText())) probs.push('the reader’s own box isn’t said to be theirs');
      await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(150); if ((await said(page)).length) probs.push('said with nothing in it');
      await (await f.$('textarea')).fill('I will bake on Friday'); await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(800); is((await said(page))[0], { field: fam, at: W, text: 'I’ll bake on Friday', name: 'tester' }, 'what they’ll do', probs); await shot(page, 'third-2'); if (!/You said:\s+“I’ll bake on Friday”/.test(await f.innerText())) probs.push('it doesn’t show it as theirs'); if (!/ana says:\s+“I’ll ring my brother”/.test(await f.innerText())) probs.push('it does not show what others will do');
      await (await l.$('[data-do="take"]')).click(); await page.waitForTimeout(300); if ((await (await f.$('textarea')).inputValue()) !== 'ask the school' || !/You’re taking up bo’s idea/.test(await f.innerText())) probs.push('taking an idea up gives ' + (await (await f.$('textarea')).inputValue())); await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(800); is((await said(page))[1], { at: W, text: 'I’ll ask the school (bo’s idea)' }, 'an idea taken up', probs);
      await (await f.$('[data-do="other"][data-w="idea"]')).click(); await page.waitForTimeout(200); await (await f.$('textarea')).fill('Somebody could bring soup'); await (await f.$('[data-do="say"]')).click(); await page.waitForTimeout(800); is((await said(page))[2], { at: I, text: 'Somebody could bring soup' }, 'an idea left', probs); if (!/“Somebody could bring soup”/.test(await f.innerText())) probs.push('their own idea isn’t in their own bubble');
      await (await f.$('[data-do="back"][data-w="will"]')).click(); await page.waitForTimeout(600); is((await said(page))[3], { at: W, text: 'WITHDRAWN' }, 'taken back', probs); }); }
  { const own = put({}, MINE, 'SHARE ' + LIVE + path + ' — For you'); await test('a share made before is found again, with who has answered it', ON, NOBODY, { strings: strings(path, { tester: own, bo: put({}, MINE, '🙏 — It got me through Monday') }), mine: own }, async (page, probs) => { const f = await cutOpen(page, 'share'), t = await f.innerText(); await shot(page, 'second-again'); if (!/“For you”/.test(t)) probs.push('it does not find it: ' + t.slice(0, 90)); if (!/bo\s+🙏\s+It got me through Monday/.test(t)) probs.push('it does not show who answered'); if (!decodeURIComponent(await f.$eval('[data-do="wa"]', (a) => a.href)).includes('?via=' + MINE)) probs.push('its link is another’s'); if ((await said(page)).length) probs.push('something was said'); }); }
}
/* THE PLAIN FORM: a number from 1 to 10, a comment and Send; then a comment and Share */
if (!ONLY) for (const path of pages.filter(PLAIN)) {
  const view = VIEWS[1], fam = famOf(path), ON = { 'render:who': 'tester' }, NOBODY = { _: 'MIRROR — tester' }, said = (p) => p.evaluate(() => window.__said || []), sent = (p) => p.evaluate(() => window.__shared || []), flat = async (f) => (await f.innerText()).replace(/\s+/g, ' ').trim();
  const pull = async (page, kind) => { const cut = await page.$('section[data-cut="' + kind + '"]'); await at(page, cut, 240); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2600); const f = await cut.$(kind === 'value' ? '.sv-f' : '.svp'); await at(page, f, 90); return f; };
  const test = async (what, store, own, o, f) => { const { ctx, page, errors } = await open(path, view, store, own, o), probs = []; await f(page, probs); if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | ')); say(!probs.length, path + ' · plain · ' + what, probs); await ctx.close(); };
  const step = await (async () => { const { ctx, page } = await open(path, view); const a = await page.$eval('section[data-cut="value"]', (e) => e.getAttribute('data-step')); await ctx.close(); return a; })();
  await test('a number and a comment, by somebody who was sent here', ON, NOBODY, { query: '?via=' + VIA, strings: strings(path) }, async (page, probs) => {
    const f = await pull(page, 'value'); let t = await flat(f); if (/passed you this|\bbo\b/.test(t)) probs.push('it says more than it was asked to: ' + t.slice(0, 120)); if (!/and to ana, who sent you this/.test(t)) probs.push('it does not say that it goes to ana too: ' + t);
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(200); if ((await said(page)).length || !/Tap a number/.test(await flat(f))) probs.push('no number is asked for');
    await (await f.$('[data-n="1"]')).click(); await (await f.$('[data-n="8"]')).click(); await (await f.$('textarea')).fill('It turned a corner'); await (await f.$('.sv-go')).click(); await page.waitForTimeout(900);
    let s = await said(page); if (s.length !== 2 || s[0].field !== fam || s[0].at !== '9.8' || s[0].text !== '8 at ' + step + ' — It turned a corner' || s[1].field !== 'string' || s[1].at !== VIA || s[1].text !== '🙏 — It turned a corner') probs.push('said ' + JSON.stringify(s));
    t = await flat(f); if (!/^tester 8 It turned a corner bo 9 ana 6 so far Change it$/.test(t) && !/^tester 8 It turned a corner ana 6 so far bo 9 Change it$/.test(t)) probs.push('then it shows: ' + t);
    await (await f.$('[data-do="change"]')).click(); await page.waitForTimeout(150); if ((await (await f.$('textarea')).inputValue()) !== 'It turned a corner' || (await f.$eval('[data-n="8"]', (b) => b.getAttribute('aria-pressed'))) !== 'true') probs.push('changing it does not begin from what was said');
    await (await f.$('.sv-bk')).click(); await page.waitForTimeout(900); s = await said(page); if (!s.some((x) => x.field === fam && x.at === '9.8' && x.text === 'WITHDRAWN')) probs.push('taking it back said ' + JSON.stringify(s.slice(-2)));
  });
  await test('a number alone, by a newcomer', {}, null, { strings: strings(path) }, async (page, probs) => {
    const f = await pull(page, 'value'); if (await (await f.$('.sv-nm')).isVisible()) probs.push('it asks for a name before they’ve begun'); await (await f.$('[data-n="10"]')).click(); await page.waitForTimeout(300); if ((await (await f.$('.sv-nm input')).inputValue()) !== 'starling-1234') probs.push('no name was proposed');
    await (await f.$('.sv-go')).click(); await page.waitForTimeout(900); const s = await said(page); if (s.length !== 1 || s[0].text !== '10 at ' + step || s[0].name !== 'starling-1234') probs.push('said ' + JSON.stringify(s)); if (!/made-for-you/.test(await flat(f))) probs.push('the key made was never shown');
  });
  await test('a comment and Share', ON, NOBODY, { strings: strings(path) }, async (page, probs) => {
    const f = await pull(page, 'share'); await (await f.$('textarea')).fill('You asked me\n about this'); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1200); const s = await said(page), g = await sent(page);
    if (s.length !== 1 || s[0].field !== 'string' || !/^\d{10}\.\d{3}$/.test(s[0].at) || s[0].text !== 'SHARE ' + LIVE + path + ' — You asked me about this') probs.push('said ' + JSON.stringify(s)); if (g.length !== 1 || g[0].text !== 'You asked me about this' || g[0].url !== LIVE + path + '?via=' + (s[0] || {}).at) probs.push('the sheet was given ' + JSON.stringify(g));
    if ((await flat(f)) !== 'Shared, under tester. “You asked me about this” Share it again Take it back') probs.push('then it shows: ' + (await flat(f))); await (await f.$('[data-do="back"]')).click(); await page.waitForTimeout(600); if (((await said(page))[1] || {}).text !== 'WITHDRAWN' || !(await (await f.$('textarea')).isVisible())) probs.push('taken back, it says ' + (await flat(f)));
  });
  await test('Share with no comment, where there’s no sheet', ON, NOBODY, { strings: strings(path), sheet: 'none' }, async (page, probs) => {
    const f = await pull(page, 'share'); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1300); const s = await said(page), c = await page.evaluate(() => window.__copied); if ((s[0] || {}).text !== 'SHARE ' + LIVE + path) probs.push('said ' + JSON.stringify(s)); if (c !== LIVE + path + '?via=' + (s[0] || {}).at) probs.push('copied ' + c); if (!/Copied\. Paste it to whoever you like\./.test(await flat(f))) probs.push('it says ' + (await flat(f)));
  });
}
/* A LINE OF FOUR, one after another, each of them opening what the one before had sent: ivy begins it at the second cut; joe thanks
   her and passes it on; kit thanks nobody and uses Share in the corner, which opens the String's own box; and lou reads the whole
   line back from the second cut (29 December 2026; David: 'Are the shares linked? Can we trace who shares with who?') */
if ((!ONLY || ONLY === 'line') && pages.some((p) => !PLAIN(p))) {
  const path = pages.find((p) => { const t = readFileSync(file(p), 'utf8'); return !PLAIN(p) && /data-cut="value"/.test(t) && /data-cut="share"/.test(t); }) || pages.find((p) => !PLAIN(p)), view = VIEWS[1], S = {}, probs = [], errs = [];
  const hears = (list) => list.forEach((s) => { if (s.field === 'string') put(S[s.name] = S[s.name] || {}, s.at, s.text); }), said = (p) => p.evaluate(() => window.__said || []);
  const as = async (who, query, f, to = path) => { const { ctx, page, errors } = await open(to, view, { 'render:who': who }, null, { query, strings: JSON.parse(JSON.stringify(S)), mine: S[who] || {} }); const out = await f(page); hears(await said(page)); errs.push(...errors); await ctx.close(); return out; };
  const cut = async (page, kind) => { const c = await page.$('section[data-cut="' + kind + '"]'); await at(page, c, 240); await (await c.$('.cut-q')).click(); await page.waitForTimeout(2600); return c.$(kind === 'value' ? '.sv-f' : '.svp'); };
  const pass = async (page, line) => { const f = await cut(page, 'share'); await (await f.$('textarea')).fill(line); await (await f.$('[data-do="pass"]')).click(); await page.waitForTimeout(1300); const u = new URL(((await page.evaluate(() => window.__shared || []))[0] || { url: LIVE }).url); /* a page that draws the people it came through (hands.js) says it there, and any other says it in words under the form */
    const drawn = await page.evaluate(() => { const e = document.querySelector('[data-hands]'); return e && !e.hidden ? [...e.querySelectorAll('.hd-t b')].filter((b) => !b.closest('details.after') || !e.contains(b.closest('details.after'))).map((b) => b.textContent).join(' > ') : ''; }); return { via: u.search, says: (await f.innerText()).replace(/\s+/g, ' '), drawn }; };
  const told = (x, words, names) => (x.drawn ? names.test(x.drawn) : words.test(x.says));
  const a = await as('ivy', '', (p) => pass(p, 'For you, joe')); if (!told(a, /begins with you/, /^[^>]+ > You > /)) probs.push('ivy isn’t told that it begins with her: ' + (a.drawn || a.says.slice(0, 200)));
  const b = await as('joe', a.via, async (p) => { const f = await cut(p, 'value'); await (await f.$('[data-n="8"]')).click(); await (await f.$('textarea')).fill('It arrived'); await (await f.$('.sv-go')).click(); await p.waitForTimeout(900); return pass(p, 'Your turn, kit'); });
  if (!told(b, /You had it from ivy\./, / > ivy > You > /)) probs.push('joe isn’t told whose hand it came by: ' + (b.drawn || b.says.slice(0, 200))); if (!Object.values(S.joe || {}).length || !JSON.stringify(S.joe).includes('🙏 — It arrived')) probs.push('ivy was never thanked');
  const box = await as('kit', b.via, async (p) => { await p.waitForSelector('.aid-share', { state: 'attached' }); return p.$eval('.aid-share', (e) => e.getAttribute('href')); });
  if (!decodeURIComponent(box).endsWith('/string/' + b.via.replace('?via=', ''))) probs.push('Share in the corner hands on ' + decodeURIComponent(box));
  const c = await as('kit', box.slice(box.indexOf('?')), async (p) => { await p.waitForTimeout(1200); const head = await p.innerText('#composeHead'), what = await p.innerText('#pass-what'); if (!/Pass this card on/.test(head) || !/joe/.test(what)) probs.push('the String’s box says ' + head + ' / ' + what.slice(0, 60)); await p.fill('#why', 'And from me'); if (SHOTS) await p.screenshot({ path: join(SHOTS, 'line-string-box.png') }); await p.click('#send'); await p.waitForTimeout(1500); const s = (await said(p)).filter((x) => /^SHARE/.test(x.text)).pop() || {}; return { via: '?via=' + s.at, text: s.text }; }, '/string');
  if (!(c.text || '').startsWith('SHARE ' + LIVE + '/string/' + b.via.replace('?via=', '') + ' — And from me')) probs.push('kit passed on ' + c.text);
  const d = await as('lou', c.via, async (p) => { const r = await pass(p, 'Last one'); const f = await p.$('.svp'); await at(p, f, 90); if (SHOTS) await p.screenshot({ path: join(SHOTS, 'line-of-four.png') }); return r; });
  if (!told(d, /You had it from kit, who had it from joe, who had it from ivy, who began it\./, / > ivy > joe > kit > You > /)) probs.push('lou isn’t told the whole line: ' + (d.drawn || d.says.slice(0, 260)));
  const again = await as('ivy', '?add=' + encodeURIComponent(LIVE + '/string/' + a.via.replace('?via=', '')), async (p) => { await p.waitForTimeout(1200); return p.evaluate(() => [document.getElementById('composeHead').textContent, document.getElementById('url').value]); }, '/string');
  if (again[0] !== 'Share a link' || again[1] !== LIVE + path) probs.push('ivy passing on her own card is offered ' + again.join(' / '));
  if (errs.length) probs.push('errors: ' + errs.slice(0, 2).join(' | ')); say(!probs.length, path + ' · a line of four, read back from its far end, one of whom thanked nobody and used Share in the corner', probs);
}
/* THE CUTS NOBODY WROTE. A family's law names its turns, and where a page has none of its own they're laid out of the beach's
   words (cuts.js): /trifecta with its own taken out has two cuts again and the open place after them, each between the steps it
   stands between, each asking for its own thing, with what a cut's for above the line and what it does opening once it's done. And the plain page of a proposal in
   parts draws its turns as cuts, a turn at a step's side among them (29 December 2026; David: 'so that new proposals can include
   them automatically'). */
if (!ONLY && (!named.length || named.includes('/trifecta')) && file('/trifecta')) {
  const bare = (h) => h.replace(/<section class="(?:turn|table)"[\s\S]*?<\/section>\n?/g, ''), probs = [], view = VIEWS[1];
  const { ctx, page, errors } = await open('/trifecta', view, { 'render:who': 'tester' }, { _: 'MIRROR — tester' }, { strip: bare, strings: strings('/trifecta'), people: { ana: { 9: { 8: '6 — so far' } } } });
  await page.waitForFunction(() => document.querySelectorAll('.cut.laid').length === 3, null, { timeout: 15000 }).catch(() => {});
  const laid = await page.$$eval('.cut.laid', (l) => { const steps = [...document.querySelectorAll('[data-step]')].filter((s) => !s.closest('.laid')); return l.map((e) => [e.dataset.step, e.dataset.cut, (steps.filter((s) => s.compareDocumentPosition(e) & 4).pop() || { dataset: {} }).dataset.step, !!e.querySelector('.cut-before'), (e.querySelector('.cut-q') || {}).innerText].join('|')); });
  if (laid.join('\n') !== ['1.1|value|1|true|What’s your initial evaluation?', '1.111|share|1.11|true|Who came to mind?', '1.11111|do|1.1111|false|'].join('\n')) probs.push('laid: ' + laid.join(' · '));
  const cut = await page.$('.cut.laid[data-cut="value"]'); if (cut) {
    await at(page, cut, 200); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2600); if (await cut.$eval('details[data-after]', (d) => d.open)) probs.push('what it did is open before it’s done');
    await (await cut.$('[data-n="8"]')).click(); await (await cut.$('.sv-go')).click(); await page.waitForTimeout(1200); if (!(await cut.$eval('details[data-after]', (d) => d.open))) probs.push('what it did doesn’t open once it’s done');
    const said = await page.evaluate(() => window.__said || []); if (!said.some((s) => s.field === 'trifecta' && s.at === '9.8' && s.text === '8 at 1.1')) probs.push('the number went nowhere: ' + JSON.stringify(said)); await (await cut.$('.cut-shut')).click(); await page.waitForTimeout(700); if (!/You gave it 8\./.test(await cut.innerText())) probs.push('the shut line doesn’t say what was given');
  }
  if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | ')); say(!probs.length, '/trifecta · with its cuts taken out, laid again from the beach', probs); await ctx.close();
}
/* THE LAST PART IS WHAT THE TWO CUTS BUY (/trifecta): a street of signs, and past it open ground, with a switch between the two. It turns
   by itself in front of whoever has passed the page on, says why, and goes either way at anybody's hand (David, 30 December, of the
   flap that was there before: 'it folded away, and so I thought I'd missed something … the person can toggle it back') */
if (!ONLY && (!named.length || named.includes('/trifecta')) && file('/trifecta')) {
  const probs = [], view = VIEWS[1], people = { ana: { 9: { 8: '6 — so far' } }, bo: { 9: { 8: '9' } } }, { ctx, page, errors } = await open('/trifecta', view, { 'render:who': 'tester' }, { _: 'MIRROR — tester' }, { strings: strings('/trifecta'), people });
  const look = (p = page) => p.evaluate(() => { const $ = (i) => document.getElementById(i); return { on: $('three').dataset.on === '1' && $('tg').getAttribute('aria-checked') === 'true', street: !$('street').hidden, inside: !$('inside').hidden && !$('cut-3').hidden, note: $('tg-n').innerText.replace(/\s+/g, ' '), here: $('here-so').innerText.replace(/\s+/g, ' ') }; });
  const pull = async (kind) => { const c = await page.$('section[data-cut="' + kind + '"]'); await at(page, c, 240); await (await c.$('.cut-q')).click(); await page.waitForTimeout(2600); return c; };
  const out = (s) => !s.on && s.street && !s.inside, over = (s) => s.on && !s.street && s.inside;
  let s = await look(); if (!out(s)) probs.push('it isn’t the street to begin with: ' + JSON.stringify(s)); if (!/turns by itself once you’ve passed this page on/.test(s.note)) probs.push('at first it says ' + s.note);
  let c = await pull('value'); await (await c.$('[data-n="8"]')).click(); await (await c.$('.sv-go')).click(); await page.waitForTimeout(1200); await at(page, await page.$('#gate'), 60); await page.waitForTimeout(2600); s = await look(); if (!out(s)) probs.push('a number alone turns it');
  c = await pull('share'); await (await c.$('[data-do="pass"]')).click(); await page.waitForTimeout(1500); s = await look(); if (!out(s) || !/Watch the switch/.test(s.note)) probs.push('it doesn’t wait for the reader to be there: ' + s.note);
  await at(page, await page.$('#gate'), 60); await page.waitForTimeout(3600); s = await look(); if (!over(s)) probs.push('it doesn’t turn once the page is passed on'); if (!/^You gave it 8, .*You passed it on, .*what turned the switch\. You can turn it back/.test(s.note)) probs.push('it says ' + s.note); if (!/ana/.test(s.here) || /\bbo\b/.test(s.here) || !/You/.test(s.here)) probs.push('who’s here: ' + s.here); if (SHOTS) await page.screenshot({ path: join(SHOTS, 'trifecta-opened.png') });
  await page.click('#tg'); await page.waitForTimeout(3600); s = await look(); if (!out(s) || !/what you’ve come out of/.test(s.note)) probs.push('it won’t go back and stay there: ' + s.note); await page.click('#tg-1'); await page.waitForTimeout(400); if (!over(await look())) probs.push('the words beside it don’t turn it');
  if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | ')); say(!probs.length, '/trifecta · the switch turns once the page is passed on, and goes back', probs); await ctx.close();
  const b = await open('/trifecta', view, {}, null, { people }), p2 = []; await b.page.click('#tg'); await b.page.waitForTimeout(2300); s = await look(b.page); if (!over(s)) p2.push('it doesn’t turn'); if (!/^You’re looking in\./.test(s.note)) p2.push('it says ' + s.note);
  await b.page.evaluate(() => { document.getElementById('tg').click(); location.hash = '#benefits'; }); await b.page.waitForTimeout(700); if (!over(await look(b.page))) p2.push('a link to what’s inside leaves it shut'); const four = await b.page.evaluate(() => [...document.querySelectorAll('.bens details')].map((d) => (d.open ? 'open: ' : '') + d.querySelector('summary').innerText.split(':')[0]).join()); if (four !== 'Economic,Psychological,Relational,Social') p2.push('the benefits are ' + four);
  if (b.errors.length) p2.push('errors: ' + b.errors.slice(0, 2).join(' | ')); say(!p2.length, '/trifecta · anybody can look in, and four benefits stand folded there', p2); await b.ctx.close();
}
if (!ONLY && !named.length) for (const [fam, want] of [['one-stream', '1.111 value, 1.1111111 share'], ['practice-network', '1.11112 value, 1.111111112 share']]) {
  const { ctx, page, errors } = await open('/proposal/' + fam, VIEWS[0], { 'render:who': 'tester' }, { _: 'MIRROR — tester' }), probs = [];
  await page.waitForSelector('section.turn.cut', { timeout: 15000 }).catch(() => {});
  const got = await page.$$eval('section.turn.cut', (l) => l.map((e) => e.dataset.at + ' ' + e.dataset.cut).join(', ')); if (got !== want) probs.push('drawn: ' + (got || 'none'));
  const cut = await page.$('section.turn.cut'); if (cut) { await at(page, cut, 200); await (await cut.$('.cut-q')).click(); await page.waitForTimeout(2600); if (!(await cut.$('.decide .q')) || !(await cut.$('.sv-row'))) probs.push('no question, or no number'); }
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) probs.push('sideways'); if (errors.length) probs.push('errors: ' + errors.slice(0, 2).join(' | ')); say(!probs.length, '/proposal/' + fam + ' · the plain page cuts itself', probs); await ctx.close();
}
if (writes.length) { bad++; console.log('  ✗ writes that got out: ' + writes.join(', ')); }
await browser.close(); server.close();
console.log(bad ? `\n${bad} failed.` : `\nAll well: ${pages.length} page${pages.length === 1 ? '' : 's'}.`); process.exit(bad ? 1 : 0);
