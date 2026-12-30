#!/usr/bin/env node
/* check-two-layers.mjs — a page's two layers, and only two (ways:proposal 1.113 and 1.118; lane two-layers.1,
 * 12 December 2026, at David's word: 'the main inline entry points of text. Then we've got the build mirror … only
 * visible when the build button enables it, so the user can make comments about the actual page … And those are the 2').
 *
 * THE FIRST LAYER is the page's own: ONE text entry a step (a decision's card, the step's own field, or one comment
 * box), said at the step's own address or its decision's 8, shown to every reader. THE SECOND is builder's: a place
 * under the page's opening and under every step for what should change on the page, shown only while Builder is on and
 * only from plex 2, said at the 9 beneath the part (theme.js, BUILDER'S PLACES; the plain page draws its own).
 *
 * Serves this repo as Vercel serves it (smoke-door.mjs's server), lets the pages read the live beach, gives them known
 * lines as /api/mirrors would, and stands a stub in for the beach's voice, so nothing is ever said; any other write to
 * the beach is refused and counted. For each page, at a phone in the dark and a desktop in the light:
 *   - every section[data-step] holds exactly one text box to type in outside builder's places (the first layer; a read-only
 *     box of words to copy is not one), or none where it runs straight into a cut, which has the one box for both;
 *   - builder off: no builder place shows; builder on at plex 1: none shows; on at plex 2: one under the opening and
 *     one under every step, each naming the 9 beneath its part, none of them above its step's own words;
 *   - on /field-equations, the lines given are read back where they belong (a comment point's, a builder place's, the
 *     reader's own given back in its box) and a say from each layer lands at its own address;
 *   - on /proposal/field-equations, the plain page: a comment point on every step with no card, builder's places at
 *     the 9s, and what stands at a part's own address shown in builder's place where no first-layer entry shows it;
 *   - the pen (plex 2, and no pen at plex 1): a tap opens its window, on the screen whole; the switch in it shows the comments and hides them again,
 *     and it stays open meanwhile; it says how many stand on the page; and it says where the scissors are explained on a page
 *     with cuts, and nowhere else (David, 30 December 2026);
 *   - no script error and no sideways scroll.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-two-layers.mjs [page …] [--shots <dir>]
 */
import http from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const shotsAt = args.indexOf('--shots');
const SHOTS = shotsAt >= 0 ? args[shotsAt + 1] : '';
const named = args.filter((a, i) => !a.startsWith('--') && (shotsAt < 0 || i !== shotsAt + 1));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

/* ── the site, as Vercel serves it (as smoke-door.mjs serves it) ── */
const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
const REWRITES = (vercel.rewrites || []).map((r) => (/^\/api\/text\?proposal=/.test(r.destination) ? { ...r, destination: '/proposal' } : r))
  .filter((r) => !/^\/api\//.test(r.destination)).map((r) => ({ re: new RegExp('^' + r.source.replace(/:[a-z]+/gi, '[^/]+') + '/?$'), to: r.destination }));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
function file(p) {
  for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(ROOT, t); if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) return f; }
  return null;
}
function resolve(url) {
  const p = decodeURIComponent(url.split('?')[0]).replace(/\/+$/, '') || '/';
  let f = file(p);
  if (!f) { const r = REWRITES.find((x) => x.re.test(p)); if (r) f = file(r.to); }
  return f;
}
const server = http.createServer((req, res) => {
  const f = resolve(req.url);
  if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ORIGIN = 'http://127.0.0.1:' + server.address().port;

/* ── the lines given: field-equations' mirrors as /api/mirrors would hand them over; every other family's empty ── */
function put(b, addr, text) {
  const ds = String(addr).replace('.', '').split('');
  let n = b;
  for (let i = 0; i < ds.length - 1; i++) {
    const k = ds[i];
    if (typeof n[k] === 'string') n[k] = { _: n[k] }; else if (!n[k] || typeof n[k] !== 'object') n[k] = {};
    n = n[k];
  }
  const last = ds[ds.length - 1];
  if (n[last] && typeof n[last] === 'object') n[last]._ = text; else n[last] = text;
}
const ME = 'tester';
const FE = { alice: { _: 'MIRROR — alice' }, [ME]: { _: 'MIRROR — ' + ME } };
put(FE.alice, '1', 'Alice on step one: the history is clear.');
put(FE.alice, '1.11', 'Go further with Machus, it is thin.');       // a comment opening with 'Go', never a GO
put(FE.alice, '1.18', 'GO — yes, as a way');
put(FE.alice, '9', 'The title is too long for a phone.');           // builder, the page as a whole
put(FE.alice, '1.19', 'The clocks picture needs labels.');          // builder, step two
put(FE[ME], '1.111', 'My comment on the beach step.');              // the reader's own comment, given back
put(FE[ME], '1.11113', 'My reflexive run.');                        // the reader's own run, its way in chosen
put(FE[ME], '1.1119', 'The slider is hard to use on a phone.');     // the reader's own builder line, step four
const MIRRORS = { 'field-equations': FE };

/* ── the browser: reads reach the beach; the voice is a stub that records; any other write is refused ── */
const { chromium } = require('playwright');
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {});
/* the stub voice: say() records and answers as the beach would; anything else asked of it (theme.js's beach button asks
   setting('9.2'), and others more) answers nothing, so a page never meets a voice that is missing a part; never 'then',
   or Promise.resolve(beachVoice) would take the voice for a promise and wait on it for ever */
const STUB = 'window.__said = []; (function () { var base = { say: function (op) { window.__said.push({ field: op.field, at: op.at, text: op.text }); ' +
  'return Promise.resolve({ ok: true, name: op.name || ' + JSON.stringify(ME) + ' }); }, button: { shown: function () { return false; } }, onButton: function () {} }; ' +
  'window.beachVoice = typeof Proxy === "function" ? new Proxy(base, { get: function (t, k) { return k in t ? t[k] : k === \"then\" ? undefined : function () { return Promise.resolve(null); }; } }) : base; })();';
const VIEWS = [
  { name: 'phone-dark', viewport: { width: 390, height: 844 }, theme: 'dark' },
  { name: 'desktop-light', viewport: { width: 1280, height: 800 }, theme: 'light' },
];
const writes = [];
async function open(path, view, store) {
  const ctx = await browser.newContext({ viewport: view.viewport, colorScheme: view.theme, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.addInitScript((kv) => { try { localStorage.clear(); for (const k in kv) localStorage.setItem(k, kv[k]); } catch (e) {} }, { 'view:theme': view.theme, ...store });
  await ctx.route('**/*', (route) => {
    const req = route.request(), url = req.url();
    if (url.startsWith('https://beach.happyseaurchin.com/button/voice.js')) return route.fulfill({ status: 200, contentType: 'text/javascript', body: STUB });
    if (url.startsWith(ORIGIN + '/api/mirrors')) {
      const fam = new URL(url).searchParams.get('family') || '';
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ family: fam, mirrors: MIRRORS[fam] || {}, touched: {}, born: {}, fold: null }) });
    }
    const own = /[?&]block=([^&]+)/.exec(url), name = own ? decodeURIComponent(own[1]) : '';
    const m = /^([a-z0-9-]+):([A-Za-z0-9_ -]+)$/.exec(name);
    if (url.startsWith('https://beach.happyseaurchin.com/') && m && MIRRORS[m[1]] && m[2] === ME) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MIRRORS[m[1]][ME]) });
    }
    if (req.method() !== 'GET' && req.method() !== 'HEAD' && /beach\.happyseaurchin\.com|bsp\.hermitcrab\.me/.test(url)) { writes.push(req.method() + ' ' + url); return route.abort(); }
    return route.continue();
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(ORIGIN + path, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(900);
  return { ctx, page, errors };
}
/* each builder place shown, brought to the middle of the screen: is it what the reader meets there, or does something of
   the page's own (a sticky picture, a bar) lie over it? */
const COVERED = () => {
  const out = [];
  for (const p of document.querySelectorAll('.site-build')) {
    if (!p.getBoundingClientRect().height) continue;
    p.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = p.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 120), y = r.top + Math.min(r.height / 2, 40);
    const top = document.elementFromPoint(x, y);
    if (top && !p.contains(top) && !top.closest('.aid-more, .aid-talk, .aid-alone, .aid-list, .aid-row, [class*="site-"], iframe')) out.push(p.getAttribute('data-build-part') + ' under ' + top.tagName.toLowerCase() + (top.className && typeof top.className === 'string' ? '.' + top.className.split(' ')[0] : ''));
  }
  return out;
};
/* what a page shows of its two layers */
const LOOK = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const inBuild = (el) => !!el.closest('.site-build, .build-under[data-meta], [data-meta]');
  /* the steps a reader meets: a copy folded away (a set-up's summary in a closed drop-down) is neither counted nor given a place */
  const drawn = (s) => s.getClientRects().length > 0 && !(s.parentElement && s.parentElement.closest('details:not([open])'));
  /* a cut has one box, the asking's, which comes when it's opened (cuts.js), and its question takes a tap; a step that runs
     straight into one is asked there, so it needs none of its own (function:proposal 2.1; ways:proposal 1.113; 29 December 2026) */
  const secs = [...document.querySelectorAll('section[data-step]')].filter(drawn), asks = (s) => !!s && s.hasAttribute('data-cut') && !!s.querySelector('[data-ask]');
  const steps = secs.map((s, i) => ({
    at: s.getAttribute('data-step'), cutNext: asks(secs[i + 1]),
    boxes: [...s.querySelectorAll('textarea:not([readonly])')].filter((t) => !inBuild(t) && !(asks(s) && t.closest('.card, .decide, [data-decide], [data-ask]'))).length + (asks(s) ? 1 : 0),   /* a read-only box of words to copy is no entry */
  }));
  const places = [...document.querySelectorAll('.site-build, .build-under[data-meta]')].map((p) => {
    const part = p.getAttribute('data-build-part');
    const sec = part && part !== '_' ? document.querySelector('section[data-step="' + part + '"]') : null;
    const t = sec && (sec.querySelector('[data-part="title"]') || sec);
    return { at: p.getAttribute('data-build-at'), part, shown: vis(p),
      above: !!(t && vis(p) && p.getBoundingClientRect().top < t.getBoundingClientRect().bottom - 1) };
  });
  return { steps, places, wide: document.documentElement.scrollWidth - window.innerWidth, builder: document.documentElement.getAttribute('data-builder') };
};
const nineOf = (a) => (!a || a === '_' ? '9' : a.indexOf('.') < 0 ? a + '.9' : a + '9');

/* ── the pages: every crafted page that marks its steps, and the plain page of field-equations ── */
const crafted = [];
for (const f of readdirSync(ROOT).filter((n) => n.endsWith('.html'))) {
  const s = readFileSync(join(ROOT, f), 'utf8'), tag = /<html[^>]*>/i.exec(s)?.[0] || '';
  if (/data-(proposal|family)=/.test(tag) && /<section[^>]*data-step=/.test(s)) crafted.push('/' + f.replace(/\.html$/, ''));
}
const pages = named.length ? named : ['/field-equations', '/proposal/field-equations', ...crafted.filter((p) => p !== '/field-equations').sort()];
const results = [];
for (const path of pages) {
  for (const view of VIEWS) {
    const probs = [];
    const plain = path.startsWith('/proposal/');
    const fe = path === '/field-equations';
    /* 1. builder off at plex 2: the first layer alone */
    let o = await open(path, view, { 'site:plex': '2', 'site:builder': 'off', 'site:builder:told': '1', 'render:who': ME });
    let look = await o.page.evaluate(LOOK);
    if (look.wide > 1) probs.push('sideways scroll, builder off (' + look.wide + 'px)');
    if (look.places.some((p) => p.shown)) probs.push('a builder place shows with builder off');
    if (!plain) for (const s of look.steps) if (s.boxes !== 1 && !(s.boxes === 0 && s.cutNext)) probs.push('step ' + s.at + ' has ' + s.boxes + ' text boxes, not one');
    if (plain) {
      const one = await o.page.evaluate(() => [...document.querySelectorAll('.build-under.one-entry')].map((p) => ({ at: p.getAttribute('data-build-at'),
        shown: p.getBoundingClientRect().height > 0, lines: p.querySelectorAll('.bu-lines li').length })));
      /* every step answers on its card or, with none (its own or a side-room's), on one comment point; never both, never neither */
      const per = await o.page.evaluate(() => [...document.querySelectorAll('section.step[data-at]')].map((s) => ({ at: s.getAttribute('data-at'),
        cards: s.querySelectorAll('.decide').length, points: s.querySelectorAll('.build-under.one-entry').length })));
      if (!per.length) probs.push('the plain page drew no steps');
      for (const s of per) if ((s.cards ? 0 : 1) !== s.points) probs.push('plain page step ' + s.at + ': ' + s.cards + ' card(s) and ' + s.points + ' comment point(s)');
      if (one.some((p) => !p.shown)) probs.push('a comment point is hidden with builder off');
      if (path === '/proposal/field-equations') {
        const ats = one.map((p) => p.at).join(' ');
        if (ats !== '1 1.11 1.111 1.1111 1.11111 1.111111 1.1111111') probs.push('comment points at ' + ats + ', not the seven steps without a card');
        if (!(one.find((p) => p.at === '1') || {}).lines) probs.push('alice\'s comment at 1 is not read back on the plain page');
      }
    }
    if (fe) {
      const fx = await o.page.evaluate(() => {
        const cp = (at) => document.querySelector('.cpoint[data-at="' + at + '"]');
        const way = document.querySelector('.cform[data-ways]');
        return {
          one: (cp('1').querySelector('.answers') || {}).textContent || '',
          oneChip: (cp('1').querySelector('.tally') || {}).textContent || '',
          goChip: (cp('1.11').querySelector('.tally') || {}).textContent || '',
          ownBox: cp('1.111').querySelector('textarea').value, ownBtn: cp('1.111').querySelector('.send').textContent,
          wayPressed: [...way.querySelectorAll('.ways button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent).join(','),
          wayBox: way.querySelector('textarea').value, wayBtn: way.querySelector('.send').textContent,
          decTally: (document.querySelector('.tally[data-at="1.18"]') || {}).textContent || '',
        };
      });
      if (!/Alice on step one/.test(fx.one)) probs.push('alice\'s comment at 1 is not read back');
      if (!/one comment/.test(fx.oneChip)) probs.push('step one\'s tally says "' + fx.oneChip + '"');
      if (!/one comment/.test(fx.goChip)) probs.push('a comment opening with Go is tallied as "' + fx.goChip + '"');
      if (fx.ownBox !== 'My comment on the beach step.' || fx.ownBtn !== 'Change my comment') probs.push('the reader\'s own comment is not given back (' + fx.ownBox + ' / ' + fx.ownBtn + ')');
      if (fx.wayPressed !== 'Reflexive reading' || fx.wayBox !== 'My reflexive run.' || fx.wayBtn !== 'Change my run') probs.push('step five\'s own run is not given back (' + fx.wayPressed + ' / ' + fx.wayBox + ' / ' + fx.wayBtn + ')');
      if (!/GO 1/.test(fx.decTally)) probs.push('the decision\'s tally says "' + fx.decTally + '"');
    }
    /* 1b. the pen's window, opened and used, and the page left as it was */
    const pen = await o.page.$('.aid-build:not([hidden])');   /* a line of the list under More, which is shut until it's asked for */
    if (pen) {
      const win = () => o.page.evaluate(() => {
        const p = document.querySelector('.aid-buildpop'); if (!p || p.hidden) return null;
        const r = p.getBoundingClientRect(), cuts = document.querySelectorAll('section[data-cut="value"],section[data-cut="share"]').length;
        return { on: p.querySelector('.bp-sw').getAttribute('aria-checked') === 'true', text: p.innerText.replace(/\s+/g, ' '), go: p.querySelector('.bp-go').getClientRects().length > 0,
          cuts, link: [...p.querySelectorAll('a[href="/trifecta"]')].filter((a) => a.getClientRects().length).length, off: r.left < 0 || r.right > window.innerWidth + 1 || r.top < 0 || r.bottom > window.innerHeight,
          shown: [...document.querySelectorAll('.step-readings,[data-meta]')].filter((e) => e.getClientRects().length).length, places: document.querySelectorAll('.step-readings,[data-meta]').length };
      });
      await o.page.click('.aid-more'); await o.page.click('.aid-build'); await o.page.waitForTimeout(700);
      let s = await win();
      if (!s) probs.push('a tap on the pen opens no window');
      else {
        if (s.on || s.shown || s.go) probs.push('the pen\'s window opens with the comments showing');
        if (s.off) probs.push('the pen\'s window runs off the screen');
        if (fe && !/Three comments so far, on three parts\./.test(s.text)) probs.push('the pen\'s window counts wrong: ' + s.text);
        if (s.link !== (s.cuts && path !== '/trifecta' ? 1 : 0)) probs.push('the pen\'s window says ' + (s.link ? 'where the scissors are explained, on a page without cuts' : 'nothing of the scissors, on a page with ' + s.cuts + ' cuts'));
        await o.page.click('.bp-sw'); await o.page.waitForTimeout(500); s = await win();
        if (!s) probs.push('the pen\'s window goes when the switch is turned');
        else {
          if (!s.on || (s.places && !s.shown)) probs.push('the switch doesn\'t show the comments');
          if (s.places && !s.go) probs.push('no way from the pen\'s window to the comments');
          await o.page.click('.bp-sw'); await o.page.waitForTimeout(400); s = await win();
          if (!s || s.on || s.shown) probs.push('the switch doesn\'t hide them again');
        }
        await o.page.keyboard.press('Escape'); if (await win()) probs.push('Escape leaves the pen\'s window open');
      }
    }
    if (o.errors.length) probs.push('script error, builder off: ' + o.errors[0]);
    await o.ctx.close();

    /* 2. builder on at plex 1: still the first layer alone (the switch's own rung) */
    o = await open(path, view, { 'site:plex': '1', 'site:builder': 'on', 'site:builder:told': '1', 'render:who': ME });
    look = await o.page.evaluate(LOOK);
    if (look.places.some((p) => p.shown) && !plain) probs.push('a builder place shows at plex 1');
    if (await o.page.evaluate(() => [...document.querySelectorAll('.aid-build')].some((b) => !b.hidden) && document.documentElement.getAttribute('data-builder-default') !== 'on')) probs.push('the pen shows at plex 1');
    await o.ctx.close();

    /* 3. builder on at plex 2: the second layer, under the opening and every step, at the 9s */
    o = await open(path, view, { 'site:plex': '2', 'site:builder': 'on', 'site:builder:told': '1', 'render:who': ME });
    look = await o.page.evaluate(LOOK);
    if (look.wide > 1) probs.push('sideways scroll, builder on (' + look.wide + 'px)');
    if (await o.page.evaluate(() => [...document.querySelectorAll('.site-build .sb-at')].some((a) => a.getClientRects().length))) probs.push('an address shows in a comment box at plex 2');
    const shown = look.places.filter((p) => p.shown);
    if (!plain) {
      const want = ['_', ...new Set(look.steps.map((s) => s.at))];
      const got = shown.map((p) => p.part);
      for (const a of want) if (!got.includes(a)) probs.push('no builder place for ' + (a === '_' ? 'the page as a whole' : 'step ' + a));
      for (const p of shown) if (p.at !== nineOf(p.part)) probs.push('builder place for ' + p.part + ' says at ' + p.at);
      for (const p of shown) if (p.above) probs.push('builder place for ' + p.part + ' stands above its step\'s words');
      for (const c of await o.page.evaluate(COVERED)) probs.push('a builder place is covered: ' + c);
    } else {
      if (!shown.length) probs.push('the plain page shows no builder place with builder on');
      if (shown.some((p) => !/9$/.test(p.at))) probs.push('a plain page builder place is not at a 9: ' + shown.filter((p) => !/9$/.test(p.at)).map((p) => p.at).join(' '));
      if (await o.page.evaluate(() => document.querySelectorAll('.site-build').length)) probs.push('the kit laid places on the plain page');
      if (path === '/proposal/field-equations') {
        const pl = await o.page.evaluate(() => {
          const slot = (at) => document.querySelector('.build-under[data-meta][data-build-at="' + at + '"]');
          return { whole: (slot('9') || {}).textContent || '', two: (slot('1.19') || {}).textContent || '', also: (slot('1.19') || { getAttribute: () => '' }).getAttribute('data-also-at') };
        });
        if (!/too long for a phone/.test(pl.whole)) probs.push('alice\'s note on the page as a whole is not read back on the plain page');
        if (!/clocks picture/.test(pl.two) || pl.also !== '1.1') probs.push('step two\'s builder place on the plain page is wrong (' + pl.also + ')');
      }
    }
    if (fe) {
      const fx = await o.page.evaluate(() => {
        const at = (a) => document.querySelector('.site-build[data-build-at="' + a + '"]');
        return { whole: (at('9') || {}).textContent || '', two: (at('1.19') || {}).textContent || '',
          fourBox: at('1.1119') ? at('1.1119').querySelector('textarea').value : '', fourSum: at('1.1119') ? at('1.1119').querySelector('summary').textContent : '' };
      });
      if (!/too long for a phone/.test(fx.whole)) probs.push('alice\'s note on the page as a whole is not read back');
      if (!/clocks picture needs labels/.test(fx.two)) probs.push('alice\'s note on step two is not read back');
      if (fx.fourBox !== 'The slider is hard to use on a phone.' || !/Change what you said/.test(fx.fourSum)) probs.push('the reader\'s own builder line is not given back (' + fx.fourBox + ')');
      /* the says, each through the stub: a comment at its step, a builder note at its 9, a run at its way in */
      await o.page.fill('.cpoint[data-at="1"] textarea', 'A test comment on step one.');
      await o.page.click('.cpoint[data-at="1"] .send');
      await o.page.click('.site-build[data-build-at="1.111119"] summary');
      await o.page.fill('.site-build[data-build-at="1.111119"] textarea', 'A test note: the tabs are hard to find.');
      await o.page.click('.site-build[data-build-at="1.111119"] .sb-send');
      await o.page.click('.cform[data-ways] .ways button[data-way="1.11112"]');
      const cleared = await o.page.evaluate(() => document.querySelector('.cform[data-ways] textarea').value);
      if (cleared) probs.push('choosing XQ kept the reflexive run in the box');
      await o.page.fill('.cform[data-ways] textarea', 'A test XQ run.');
      await o.page.click('.cform[data-ways] .send');
      await o.page.waitForTimeout(600);
      const said = await o.page.evaluate(() => window.__said || []);
      const at = (t) => (said.find((x) => x.text === t) || {}).at;
      if (at('A test comment on step one.') !== '1') probs.push('the comment at step one was said at ' + at('A test comment on step one.'));
      if (at('A test note: the tabs are hard to find.') !== '1.111119') probs.push('the builder note on step six was said at ' + at('A test note: the tabs are hard to find.'));
      if (at('A test XQ run.') !== '1.11112') probs.push('the XQ run was said at ' + at('A test XQ run.'));
      if (said.some((x) => x.field !== 'field-equations')) probs.push('a say went to another family');
    }
    if (SHOTS) await o.page.screenshot({ path: join(SHOTS, (path.replace(/\//g, '_') || '_root') + '-' + view.name + '.png'), fullPage: true });
    if (o.errors.length) probs.push('script error, builder on: ' + o.errors[0]);
    await o.ctx.close();
    results.push({ path, view: view.name, probs });
    console.log((probs.length ? 'FAIL ' : 'ok   ') + path + ' · ' + view.name + (probs.length ? '\n       - ' + probs.join('\n       - ') : ''));
  }
}
await browser.close();
server.close();
const failed = results.filter((r) => r.probs.length);
console.log('\n' + (results.length - failed.length) + ' of ' + results.length + ' passed' + (writes.length ? '; writes refused: ' + writes.length : '; no write reached the beach'));
process.exit(failed.length ? 1 : 0);
