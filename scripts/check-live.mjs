#!/usr/bin/env node
/* check-live.mjs — when somebody says something on the beach, does the page show it, and how soon?
 * (28 December 2026, lane live-pages.1. David had sat with someone whose first answer never appeared on the crafted
 * page they were looking at, and appeared on the plain one only after a hard refresh.)
 *
 * Serves this repo as Vercel serves it, at the site's own address, lets each page read the live beach (every block once), refuses every write,
 * and answers the page's reads of its own family with one more hand among the real ones, a stranger's, holding a line
 * at every place of the family's spine. The reader is somebody who has said nothing here. For each page:
 *   SHOWN    where the stranger's lines are: shown (in the open), folded (behind a fold the reader can see and tap),
 *            hidden (behind anything else: a tile, a tab, or nothing at all) or none in the page
 *   SIGN     where none is shown or folded, whether anything in sight changed because the stranger spoke: a count, a
 *            chip, a name. A page with neither tells its reader that nobody has said anything
 *   LIVE     the stranger then changes every line. The page's clock is run on, nobody touches the page and nothing is
 *            reloaded: the seconds until the page holds the new words, or never
 *   NEW      and somebody else answers for the first time: the seconds until the page holds theirs
 *   TOLD     and whether anything on the reader's own screen says so at that moment, without a tap: the place alight, or
 *            the line at the foot (theme.js, siteLive.follow)
 *   KEPT     what the reader was in the middle of when it changed: words half written in a box and the cursor in it, the
 *            folds they had opened, and where they had scrolled to
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-live.mjs [page …] --beach <folder> [--within 6] [--jobs 8] [--json <file>]
 *
 * --beach is a folder of the beach's blocks, as the daily backup keeps them (beach-mirror/beach.happyseaurchin.com): with it
 * every page can be run in a couple of minutes and the live beach is asked nothing. Without it the live beach is read,
 * politely, for a page or two.
 *
 * It fails a page that shows no line and no sign of one, that takes longer than --within seconds to show a change, that
 * says nothing of it on the screen, or that takes something out of the reader's hands to show it.
 */
import { readFileSync, existsSync, statSync, readdirSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const taken = new Set(['within', 'jobs', 'json', 'beach'].flatMap((n) => { const i = args.indexOf('--' + n); return i >= 0 ? [i, i + 1] : []; }));
const named = args.filter((a, i) => !taken.has(i) && !a.startsWith('--'));
const WITHIN = Number(flag('within', 6)), JOBS = Number(flag('jobs', 8)), JSON_OUT = flag('json', ''), FOLDER = flag('beach', '');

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
/* and at its own address, each request answered here, so a page that asks where it stands is told the truth */
const ORIGIN = 'https://happyseaurchin.com';
function serve(route, url) {
  const f = resolve(new URL(url).pathname);
  return f ? route.fulfill({ status: 200, headers: { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }, body: readFileSync(f) })
    : route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' });
}

/* ── the pages: every page that is a family's face and reads what people said, and the plain page ── */
const PAGES = [];
for (const dir of ['', 'animations']) {
  for (const f of readdirSync(join(ROOT, dir)).filter((n) => n.endsWith('.html'))) {
    const s = readFileSync(join(ROOT, dir, f), 'utf8'), tag = /<html[^>]*>/i.exec(s)?.[0] || '';
    if (!s.includes('/api/mirrors')) continue;
    if (/data-(proposal|family|meeting)=/.test(tag) || dir) PAGES.push('/' + (dir ? dir + '/' : '') + f.replace(/\.html$/, ''));
  }
}
const pages = named.length ? named.map((p) => (p.startsWith('/') ? p : '/' + p)) : [...PAGES.sort(), '/proposal/tai-chi', '/proposal/field-equations'];

/* ── the stranger: a line at every place the family's spine holds ── */
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const WHO = 'probe-heron', LATE = 'probe-egret';
function places(spine) {
  const out = [];
  (function walk(n, ds) {
    if (ds.length > 16) return;
    for (const k of '123456789') if (n && typeof n === 'object' && n[k] !== undefined) { const at = [...ds, k]; at.word = k === '8' ? wordOf(voiceOf(n[k])) : ''; out.push(at); walk(n[k], at); }
  })(spine, []);
  return out.slice(0, 400);
}
/* a decision (an 8) is answered in one of its own words, the first of those its line closes on ('… GO, NOT YET or CHANGE.'), else GO */
const voiceOf = (n) => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n : ''; };
function wordOf(text) {
  const last = String(text).trim().split(/(?<=[.?!;])\s+/).reverse().find((x) => /\b[A-Z]{2,}[A-Z ]*\b\s*(?:\([^)]*\))?\s*(?:,|or\b)/.test(x)) || '';
  return (last.match(/\b[A-Z]{2,}(?: [A-Z]{2,})*\b/) || ['GO'])[0];
}
const spell = (ds) => ds[0] + (ds.length > 1 ? '.' + ds.slice(1).join('') : '');
function mirror(list, mark) {
  const b = { _: 'a line at every place, for check-live.mjs' };
  for (const ds of list) {
    let n = b;
    ds.forEach((k, i) => {
      const last = i === ds.length - 1, words = `${ds.word ? ds.word + ' — ' : ''}probe ${mark} at ${spell(ds)}`;
      if (n[k] === undefined) n[k] = last ? words : {};
      else if (last) { if (typeof n[k] === 'object') n[k]._ = words; else n[k] = words; }
      else if (typeof n[k] === 'string') n[k] = { _: n[k] };
      n = n[k];
    });
  }
  return b;
}

/* where each of the marked lines is on the page: in the open, behind a fold the reader can see, or hidden */
const SEE = (mark) => {
  const best = {}, rank = { hidden: 1, folded: 2, shown: 3 };
  const re = new RegExp('probe ' + mark + ' at ([0-9.]*[0-9])', 'g');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const el = w.currentNode.parentElement;
    if (!el || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(el.tagName) || el.closest('[data-meta], .site-build, .site-said')) continue;   // Builder's layer is not the reader's
    let m; re.lastIndex = 0;
    while ((m = re.exec(w.currentNode.nodeValue))) {
      let state = 'hidden';
      if (el.checkVisibility({ visibilityProperty: true })) state = 'shown';
      else {
        let top = null;
        for (let d = el.closest('details:not([open])'); d; d = d.parentElement && d.parentElement.closest('details:not([open])')) top = d;
        const s = top && top.querySelector(':scope > summary');
        if (s && s.checkVisibility({ visibilityProperty: true })) state = 'folded';
      }
      if (!best[m[1]] || rank[state] > rank[best[m[1]]]) best[m[1]] = state;
    }
  }
  return best;
};

const { chromium } = require('playwright');
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
const KEPT = new Map();                      // each address of the live beach read once for the whole run
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce' });
/* or a folder stands in for it (--beach <folder>), one file a block as the daily backup keeps them, <its name, encoded>.json:
 * then nothing is asked of the live beach at all, and the beach's own scripts come from a pscale-beach checkout beside this
 * one. The way to run it over every page */
const SHUT = { status: 404, type: 'application/json', body: '{"error":"not found","code":"not_found"}' };
const NAMES = FOLDER ? readdirSync(FOLDER).filter((f) => f.endsWith('.json')).map((f) => decodeURIComponent(f.slice(0, -5))) : [];
const said = (body) => ({ status: 200, type: 'application/json', body: JSON.stringify(body) });
const onShelf = (name) => { try { return JSON.parse(readFileSync(join(FOLDER, encodeURIComponent(name) + '.json'), 'utf8')); } catch { return undefined; } };
function standIn(url) {
  const u = new URL(url), then = '2026-12-27T13:07:00.000Z';
  if (u.pathname.startsWith('/button/')) { const f = join(ROOT, '..', 'pscale-beach', u.pathname); return existsSync(f) ? { status: 200, type: TYPES[extname(f)] || 'text/plain', body: readFileSync(f, 'utf8') } : SHUT; }
  if (u.pathname === '/api/mirrors') {
    const fam = u.searchParams.get('family') || '', mine = NAMES.filter((n) => n.startsWith(fam + ':') && !n.includes(':', fam.length + 1));
    const by = (v) => Object.fromEntries(mine.map((n) => [n.slice(fam.length + 1), v(n)]));
    return said({ family: fam, mirrors: by(onShelf), touched: by(() => then), born: by(() => then), fold: onShelf(fam) || null, now: { iso: then } });
  }
  if (!u.pathname.endsWith('/.well-known/pscale-beach') || u.pathname.startsWith('/w/')) return SHUT;
  const name = u.searchParams.get('block');
  if (!name) return said({ _: 'a folder of blocks', origin: 'beach.happyseaurchin.com', blocks: NAMES, touched: Object.fromEntries(NAMES.map((n) => [n, then])), born: {}, now: { iso: then, address: '2026434667', voicing: '' } });
  let b = onShelf(name);
  for (const d of (u.searchParams.get('spindle') || '').replace(/[^1-9]/g, '')) b = b && typeof b === 'object' ? b[d] : undefined;
  return b === undefined ? SHUT : said(b);
}
/* and kept an hour on this machine, for every run: the beach is asked once, not once a page, and politely, three reads at a
 * time and about seven a second. A burst of reads from one place is taken for an attack and refused with a challenge (403),
 * as it was the day this was written; a refusal is waited out and never kept */
const SHELF = join(tmpdir(), 'check-live');
mkdirSync(SHELF, { recursive: true });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const LANES = [Promise.resolve(), Promise.resolve(), Promise.resolve()];
let lane = 0;
function polite(ask) {
  const i = lane++ % LANES.length, turn = LANES[i].then(ask);
  LANES[i] = turn.catch(() => {}).then(() => wait(150));
  return turn;
}
async function live(url) {
  if (FOLDER) return standIn(url);
  if (!KEPT.has(url)) KEPT.set(url, (async () => {
    const at = join(SHELF, createHash('sha1').update(url).digest('hex') + '.json');
    try { if (Date.now() - statSync(at).mtimeMs < 3600e3) return JSON.parse(readFileSync(at, 'utf8')); } catch { /* not kept yet */ }
    let last = 'no answer';
    for (let i = 0; i < 5; i++) {
      try {
        const r = await polite(() => ctx.request.get(url, { headers: { Accept: 'application/json' }, timeout: 25000 }));
        if (r.status() === 200 || r.status() === 404) {
          const got = { status: r.status(), type: r.headers()['content-type'] || 'application/json', body: await r.text() };
          try { writeFileSync(at + '.' + process.pid, JSON.stringify(got)); renameSync(at + '.' + process.pid, at); } catch { /* read again next time */ }
          return got;
        }
        last = 'answered ' + r.status();
      } catch (e) { last = String(e.message || e).split('\n')[0]; }
      await wait(3000 * (i + 1));
    }
    console.log('  (could not read ' + url.slice(-70) + ': ' + last + ')');
    return { status: 502, type: 'text/plain', body: '' };
  })());
  return KEPT.get(url);
}
async function spineOf(fam) { const r = await live(BEACH + '?block=' + encodeURIComponent('spine:' + fam)); try { return r.status === 200 ? JSON.parse(r.body) : null; } catch { return null; } }

/* what is in sight, line by line, the moving numbers of a clock left out */
const SIGHT = () => document.body.innerText.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l && !/^\d{1,2}:\d{2}/.test(l));

async function check(path, quiet = false) {
  const out = { path, family: '', places: 0, shown: 0, folded: 0, hidden: 0, sign: '', live: null, fresh: null, told: '', lost: '', asks: 0, errors: [], hiddenAt: [] };
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const STATE = {};                          // family → { mirrors to add, stamp }
  const stampOf = (n) => new Date(Date.UTC(2026, 11, 28, 2, 0, n)).toISOString();
  let turn = 0;
  async function added(fam) {
    if (!STATE[fam]) STATE[fam] = (async () => ({ list: places(await spineOf(fam)), mark: 'one', late: false }))();
    const s = await STATE[fam], add = {};
    if (quiet) return add;
    if (s.list.length) add[WHO] = mirror(s.list, s.mark);
    if (s.late) add[LATE] = mirror(s.list, 'late');
    return add;
  }
  await c.clock.install();
  await c.route('**/*', async (route) => {
    const req = route.request(), url = req.url();
    try {
      if (req.method() !== 'GET' && req.method() !== 'HEAD') return url.startsWith(ORIGIN) ? route.fulfill({ status: 503, body: '' }) : route.abort();
      if (url.startsWith(ORIGIN + '/api/')) {
        const u = new URL(url);
        if (u.pathname === '/api/mirrors') {
          const fam = u.searchParams.get('family') || '';
          if (own ? fam === own : !out.family) out.family = fam;   // the page's own family, never the kit's (a page's Value asks for its own)
          const real = await live('https://happyseaurchin.com/api/mirrors?family=' + encodeURIComponent(fam));
          let d = {}; try { d = JSON.parse(real.body); } catch {}
          const add = await added(fam), touched = { ...(d.touched || {}) };
          for (const h of Object.keys(add)) touched[h] = stampOf(turn + (h === LATE ? 1 : 0));
          const body = JSON.stringify({ family: fam, mirrors: { ...(d.mirrors || {}), ...add }, touched, born: d.born || {}, fold: d.fold || null, now: d.now || null });
          const tag = 'W/"' + fam + '-' + turn + '"';
          const same = req.headers()['if-none-match'] === tag;
          await route.fulfill(same ? { status: 304, headers: { etag: tag } } : { status: 200, contentType: 'application/json', headers: { etag: tag }, body });
          if (fam === out.family) out.asks++;
          return;
        }
        const r = await live('https://happyseaurchin.com' + u.pathname + u.search);
        return route.fulfill({ status: r.status, contentType: r.type, body: r.body });
      }
      if (url.startsWith(ORIGIN + '/')) return serve(route, url);
      if (url.startsWith('https://beach.happyseaurchin.com/')) {
        const block = new URL(url).searchParams.get('block');
        const m = /^([a-z0-9-]+):(probe-heron|probe-egret)$/.exec(block || '');
        if (m) { const add = await added(m[1]); return route.fulfill({ status: add[m[2]] ? 200 : 404, contentType: 'application/json', body: JSON.stringify(add[m[2]] || { error: 'not found' }) }); }
        const r = await live(url);
        return route.fulfill({ status: r.status, contentType: r.type, headers: { 'access-control-allow-origin': '*' }, body: r.body });
      }
      if (/fonts\.(googleapis|gstatic)\.com/.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
      return route.abort();
    } catch { try { await route.abort(); } catch {} }
  });
  const src = readFileSync(resolve(path) || join(ROOT, 'index.html'), 'utf8');
  const map = /^\/schematic\/([a-z0-9-]+)/.exec(path)?.[1] || /<html[^>]*data-schematic="([^"]+)"/i.exec(src)?.[1];
  const own = /^\/proposal\//.test(path) ? path.split('/')[2] : map ? map.replace(/-schematic$/, '') + '-schematic' : /<html[^>]*data-(?:proposal|family|meeting)="([^"]+)"/i.exec(src)?.[1] || /\bFAM = '([a-z0-9-]+)'/.exec(src)?.[1] || '';
  const page = await c.newPage();
  page.on('pageerror', (e) => out.errors.push(String(e.message || e).slice(0, 140)));
  const sum = (o) => Object.values(o).reduce((a, s) => { a[s]++; return a; }, { shown: 0, folded: 0, hidden: 0 });
  try {
    await page.goto(ORIGIN + path, { waitUntil: 'domcontentloaded', timeout: 30000 });
    for (let i = 0; i < 80 && !out.asks; i++) await page.waitForTimeout(150);
    await page.waitForTimeout(900);
    if (!out.asks) { out.note = 'never asks for its family'; return out; }
    const st = await STATE[out.family]; out.places = st ? st.list.length : 0;
    if (!out.places) { out.note = 'no spine stands'; return out; }
    if (quiet) { out.sight = await page.evaluate(SIGHT); return out; }
    let first = {};
    for (let i = 0; i < 14; i++) { first = await page.evaluate(SEE, 'one'); if (Object.keys(first).length) break; await page.waitForTimeout(250); }
    const n = sum(first);
    Object.assign(out, n); out.hiddenAt = Object.keys(first).filter((a) => first[a] === 'hidden');
    if (n.shown + n.folded === 0) {
      const now = await page.evaluate(SIGHT), was = {};
      for (const l of (await check(path, true)).sight || []) was[l] = (was[l] || 0) + 1;
      out.sign = now.filter((l) => !(was[l]-- > 0)).slice(0, 3).join(' | ').slice(0, 120);
    }
    /* the page has drawn all it draws at its start, and the reader is in the middle of something */
    await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    const HELD = await page.evaluate(() => {
      document.querySelectorAll('details').forEach((d) => { if (!d.closest('[class*="site-"], [class*="aid-"], nav, header') && d.querySelector('summary')?.checkVisibility()) d.open = true; });
      const box = [...document.querySelectorAll('textarea')].find((b) => !b.readOnly && !b.disabled && b.checkVisibility({ visibilityProperty: true }));
      if (box) { box.scrollIntoView({ block: 'center', behavior: 'instant' }); box.focus({ preventScroll: true }); box.value = 'half a thou'; box.dispatchEvent(new Event('input', { bubbles: true })); box.setSelectionRange(4, 4); box.setAttribute('data-held', ''); }
      document.querySelectorAll('details[open]').forEach((d) => d.setAttribute('data-was-open', ''));
      return { box: !!box, open: document.querySelectorAll('details[open]').length, y: Math.round(box ? box.getBoundingClientRect().top : window.scrollY) };
    });
    await page.waitForTimeout(150);
    /* the stranger changes every line, and somebody new answers */
    st.mark = 'two'; st.late = true; turn += 2;
    let at = 0;
    for (const step of [2, 3, 5, 20, 30, 30, 30, 60]) {
      await c.clock.fastForward(step * 1000); at += step;
      for (let i = 0; i < 4 && (out.live === null || out.fresh === null); i++) {
        await page.waitForTimeout(140);
        const two = await page.evaluate(SEE, 'two'), late = await page.evaluate(SEE, 'late');
        /* a page that opens what others said only once you have said yours holds no words of theirs: there the line at the foot tells */
        const foot = await page.evaluate(() => (document.querySelector('.site-said') || {}).textContent || '');
        if (out.live === null && (Object.keys(two).length || foot.includes('probe-'))) out.live = at;
        if (out.fresh === null && (Object.keys(late).length || foot.includes('probe-'))) out.fresh = at;
      }
      if (out.live !== null && out.fresh !== null) break;
    }
    await page.waitForTimeout(200);
    out.told = await page.evaluate(() => {
      const on = (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight && r.bottom > 0; };
      const foot = document.querySelector('.site-said > div');
      return foot && on(foot) ? 'foot' : [...document.querySelectorAll('.site-just')].some(on) ? 'alight' : '';
    });
    const now = await page.evaluate(() => {
      const on = document.activeElement, box = document.querySelector('[data-held]') || (on && on.tagName === 'TEXTAREA' ? on : null);   // a page may have made the box afresh
      return { value: box ? box.value : '', focus: !!box && document.activeElement === box, caret: box ? box.selectionStart : 0,
        shut: [...document.querySelectorAll('[data-was-open]')].filter((d) => !d.open).length, open: document.querySelectorAll('details[open]').length, y: Math.round(box ? box.getBoundingClientRect().top : window.scrollY) };
    });
    const lost = [];
    if (HELD.box) {
      if (now.value !== 'half a thou') lost.push('the words half written');
      else if (!now.focus) lost.push('the cursor');
      else if (now.caret !== 4) lost.push('the place in the words');
      if (Math.abs(now.y - HELD.y) > 200) lost.push('the place on the page (' + (now.y - HELD.y) + 'px)');
    }
    if (now.shut || now.open < HELD.open) lost.push((now.shut || HELD.open - now.open) + ' open folds');
    out.lost = lost.join(', ');
  } catch (e) { out.note = String(e.message || e).split('\n')[0].slice(0, 140); }
  finally { await c.close().catch(() => {}); }
  return out;
}

const results = [], queue = [...pages], t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
  while (queue.length) {
    const r = await check(queue.shift());
    r.ok = !r.note && (r.shown + r.folded > 0 || !!r.sign) && r.live !== null && r.live <= WITHIN && r.fresh !== null && r.fresh <= WITHIN && !!r.told && !r.lost && !r.errors.length;
    results.push(r);
    console.log(`${r.ok ? '✓' : '✗'} ${r.path.padEnd(36)} ${r.note ? r.note : `shown ${r.shown} folded ${r.folded} hidden ${r.hidden}${r.shown + r.folded ? '' : r.sign ? ' sign ‘' + r.sign + '’' : ' NO SIGN'} · change ${r.live === null ? 'never' : r.live + 's'} · new hand ${r.fresh === null ? 'never' : r.fresh + 's'}${r.live === null ? '' : r.told ? ' · told: ' + r.told : ' · NOT TOLD'}${r.lost ? ' · LOST ' + r.lost : ''}`}${r.errors.length ? ' · ' + r.errors[0] : ''}`);
  }
}));
await browser.close();
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(results, null, 1));
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length - bad.length} of ${results.length} pages show what a stranger says, and show it within ${WITHIN}s (${Math.round((Date.now() - t0) / 1000)}s to check)`);
process.exit(bad.length ? 1 : 0);
