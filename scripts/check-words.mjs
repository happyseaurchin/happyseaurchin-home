#!/usr/bin/env node
/* check-words.mjs — does the site's one words switch do anything on a page? (ways:proposal 1.1191, ways:low-word 9.1;
 * lane show-words.1, 15 December 2026, at David's word: 'review proposals so that the hide/show words is actually
 * useful. For snazzy pages, we want image rich with most text under more/read drop down headings').
 *
 * Until the site's fold (theme.js, THE FOLD, the same evening) the switch hid only what a page marked
 * (data-words-part, and data-few-only for the one-line stand-ins), so a page made without marking wore the switch and
 * cut nothing: /llm-clerk showed the same 22,469 characters and scrolled the same length either way. This check finds
 * such pages by measuring them, never by reading their markup alone (ways:low-word 8).
 *
 * Serves this repo as Vercel serves it (smoke-door.mjs's server), lets the pages read the live beach and refuses every
 * write, and loads each crafted page (an <html> naming data-proposal or data-family) twice at each width, once with
 * the words hidden (site:words few, the default) and once shown (all). For each it counts:
 *   - the words a reader can see: text rendered and not inside a closed drop-down, with any read-only box of words to
 *     copy that shows (the site's own corner and foot are counted in both, so they cancel);
 *   - the page's length in screens, and where its first step stands (section[data-step], else .step), in screens;
 *   - the share of the page that is picture (canvas, img, video, an svg of any size), with the words hidden;
 *   - the marks the page carries (data-words-part, data-few-only) and its 'Read on' drop-downs (details.more).
 * It names a FAULT where the hidden words are more than 80 in every 100 of the shown (the switch cuts almost
 * nothing), and a LATE where, on a phone with the words hidden, the first step starts below the second screen.
 *
 * And the switch itself, where it stands beside the page's ◐ (30 December 2026, lane talk-pill.1): a SWITCH where its words
 * spill out of it or can't be read on it (under 4.5 to 1), or where it or the ◐ stands off the side of the screen. Until that
 * day /connect-your-ai, /shore, /weightings and /value-weightings squeezed it into a circle 38 pixels wide, some thirty pages
 * lost its words white on white once it was pressed, and six had their ◐ pushed off a phone. The phone is a phone here
 * (isMobile), where innerWidth grows with whatever stands past the edge: without it those six had passed.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-words.mjs [page …] [--phone] [--json <file>] [--shots <dir>] [--jobs <n>]
 *     --phone      only the phone (390 by 844, dark), the width a newcomer meets first; the desktop (1280 by 800,
 *                  light) is measured too unless this is given
 *     --json       write every measure to a file
 *     --shots      a screenshot of each page's first screen, hidden and shown
 *     --jobs       pages measured at once (4)
 */
import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : ''; };
const SHOTS = opt('--shots'), JSON_OUT = opt('--json'), JOBS = Math.max(1, parseInt(opt('--jobs') || '4', 10));
const PHONE_ONLY = args.includes('--phone');
const valued = new Set(['--shots', '--json', '--jobs']);
const named = args.filter((a, i) => !a.startsWith('--') && !valued.has(args[i - 1]));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

/* ── the site, as Vercel serves it (smoke-door.mjs) ── */
const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
const REWRITES = (vercel.rewrites || []).map((r) => (/^\/api\/text\?proposal=/.test(r.destination) ? { ...r, destination: '/proposal' } : r))
  .filter((r) => !/^\/api\//.test(r.destination)).map((r) => ({
  re: new RegExp('^' + r.source.replace(/:[a-z]+/gi, '[^/]+') + '/?$'),
  to: r.destination,
}));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function file(p) {
  for (const t of [p, p + '.html', join(p, 'index.html')]) {
    const f = join(ROOT, t);
    if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) return f;
  }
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

/* ── the pages: every crafted page, the face of a family ── */
const faces = [];
for (const f of readdirSync(ROOT).filter((n) => n.endsWith('.html'))) {
  const tag = /<html[^>]*>/i.exec(readFileSync(join(ROOT, f), 'utf8'))?.[0] || '';
  if (/data-(proposal|family)=/.test(tag)) faces.push('/' + f.replace(/\.html$/, ''));
}
const pages = named.length ? named.map((p) => (p.startsWith('/') ? p : '/' + p)) : faces.sort();

/* ── what a reader sees, measured in the page ── */
const MEASURE = () => {
  const H = window.innerHeight, W = window.innerWidth, y0 = window.scrollY;
  const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;
  /* text inside a closed drop-down is not seen, its summary apart; drop-downs nest */
  function folded(el) {
    let n = el;
    while (n) {
      const d = n.closest('details:not([open])');
      if (!d) return false;
      const s = d.querySelector(':scope > summary');
      if (!(s && s.contains(n))) return true;
      n = d.parentElement;
    }
    return false;
  }
  function seen(el) { return el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  let words = 0, first = 0;
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode, s = t.nodeValue;
    if (!/\S/.test(s)) continue;
    const el = t.parentElement;
    if (!el || el.closest('script,style,noscript,template,textarea') || !seen(el) || folded(el)) continue;
    const n = (s.match(WORD) || []).length;
    if (!n) continue;
    words += n;
    const r = document.createRange(); r.selectNodeContents(t); const b = r.getBoundingClientRect();
    if (b.width && b.top + y0 < H) first += n;
  }
  for (const ta of document.querySelectorAll('textarea[readonly]')) {
    if (seen(ta) && !folded(ta)) words += (ta.value.match(WORD) || []).length;
  }
  const doc = document.documentElement, total = Math.max(doc.scrollHeight, document.body.scrollHeight);
  const step = document.querySelector('section[data-step]') || document.querySelector('.step');
  const stepAt = step && seen(step) ? (step.getBoundingClientRect().top + y0) / H : null;
  let pic = 0, pics = 0;
  for (const el of document.querySelectorAll('canvas, img, video, svg')) {
    if (el.closest('svg') && el.closest('svg') !== el) continue;
    if (!seen(el) || folded(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 80) continue;
    pics++;
    pic += Math.min(r.width, W) * r.height;
  }
  return {
    words, first, screens: total / H, stepAt, pics, picShare: pic / (total * W),
    parts: document.querySelectorAll('[data-words-part]').length,
    fewOnly: document.querySelectorAll('[data-few-only]').length,
    more: document.querySelectorAll('details.more').length,
    mode: doc.getAttribute('data-words'), switchAt: doc.getAttribute('data-words-site') || '',
    sideways: doc.scrollWidth - doc.clientWidth, sw: SWITCH(doc.clientWidth),
  };
  /* what is wrong with the switch as it stands beside the ◐, if anything */
  function SWITCH(wide) {
    const a = document.querySelector('.aid-wordstool'), th = document.querySelector('#btn-theme, .theme-toggle');
    if (!a) return '';
    const q = a.getBoundingClientRect(), t = th.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(a);
    const w = rg.getBoundingClientRect(), cs = getComputedStyle(a), rgb = (v) => (/rgba?\(([^)]*)\)/.exec(v) || ['', ''])[1].split(/[ ,/]+/).map(Number);
    if (Math.min(w.left - q.left, q.right - w.right) < 3) return 'its words spill out of it';
    if (q.right > wide || t.right > wide || q.left < 0) return 'it, or the ◐, stands off the side of the screen';
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const bg = rgb(cs.backgroundColor), ink = rgb(cs.color);
    if (bg.length < 3 || ink.length < 3 || (bg.length > 3 && bg[3] < 0.9)) return '';
    const A = lum(bg), B = lum(ink), k = (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05);
    return k < 4.5 ? 'its words can’t be read on it (' + k.toFixed(1) + ' to 1)' : '';
  }
};

/* ── the browser: reads reach the beach through the proxy; every write is refused ── */
const { chromium } = require('playwright');
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {});
const VIEWS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, theme: 'dark', touch: true },
  { name: 'desktop', viewport: { width: 1280, height: 800 }, theme: 'light', touch: false },
].filter((v) => !PHONE_ONLY || v.name === 'phone');
const writes = [];
const contexts = {};
for (const view of VIEWS) for (const words of ['few', 'all']) {
  const context = await browser.newContext({ viewport: view.viewport, deviceScaleFactor: 1, hasTouch: view.touch, isMobile: view.touch, reducedMotion: 'reduce' });
  await context.addInitScript(([t, w]) => { try { localStorage.setItem('view:theme', t); localStorage.setItem('site:words', w); localStorage.removeItem('render:who'); } catch (e) {} }, [view.theme, words]);
  await context.route('**/*', (route) => {
    const r = route.request();
    if (r.method() !== 'GET' && r.method() !== 'HEAD' && !r.url().startsWith(ORIGIN)) { writes.push(r.method() + ' ' + r.url()); return route.abort(); }
    return route.continue();
  });
  contexts[view.name + ':' + words] = context;
}
async function measure(path, view, words) {
  const page = await contexts[view.name + ':' + words].newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String((e && e.message) || e)));
  try {
    await page.goto(ORIGIN + path, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(2200);
    /* the site's fold runs as the page paints; asked once more here, so a page that painted late is measured folded */
    await page.evaluate(() => { try { if (window.siteWords && window.siteWords.fold) window.siteWords.fold(); } catch (e) {} });
    const m = await page.evaluate(MEASURE);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, path.slice(1).replace(/\//g, '_') + '-' + view.name + '-' + (words === 'few' ? 'hidden' : 'shown') + '.png') });
    return { ...m, errors };
  } catch (e) {
    return { error: String((e && e.message) || e).split('\n')[0], errors };
  } finally { await page.close(); }
}

/* ── each page, each width, hidden and shown ── */
const rows = [];
const queue = pages.slice();
async function worker() {
  while (queue.length) {
    const path = queue.shift();
    const row = { page: path };
    for (const view of VIEWS) {
      const [h, s] = await Promise.all([measure(path, view, 'few'), measure(path, view, 'all')]);
      row[view.name] = { hidden: h, shown: s };
    }
    const p = row.phone || row.desktop, h = p.hidden, s = p.shown;
    const notes = [];
    if (h.error || s.error) notes.push('ERROR ' + (h.error || s.error));
    else {
      const ratio = s.words ? h.words / s.words : 1;
      row.ratio = ratio;
      if (ratio > 0.8) notes.push(h.parts + h.fewOnly + h.more ? 'FAULT cuts little' : 'FAULT marks nothing');
      if (row.phone && h.stepAt != null && h.stepAt > 2) notes.push('LATE step one at ' + h.stepAt.toFixed(1) + ' screens');
      for (const v of VIEWS) for (const k of ['hidden', 'shown']) if (row[v.name][k].sideways > 1) notes.push('SIDEWAYS ' + v.name + ' ' + k);
      for (const v of VIEWS) for (const k of ['hidden', 'shown']) if (row[v.name][k].sw) notes.push('SWITCH ' + v.name + ' ' + k + ': ' + row[v.name][k].sw);
      const errs = [...new Set(VIEWS.flatMap((v) => [...row[v.name].hidden.errors, ...row[v.name].shown.errors]))];
      if (errs.length) notes.push('SCRIPT ' + errs.slice(0, 2).join(' | ').slice(0, 160));
    }
    row.verdict = notes.length ? notes.join('; ') : 'ok';
    rows.push(row);
    const f = (x) => (x == null ? '—' : x.toFixed(1));
    console.log(`${row.verdict.startsWith('FAULT') || row.verdict.startsWith('ERROR') ? '✗' : '✓'} ${path} · words ${h.words ?? '?'} hidden / ${s.words ?? '?'} shown` +
      ` (${row.ratio != null ? Math.round(row.ratio * 100) + '%' : '?'}) · ${f(h.screens)} / ${f(s.screens)} screens · step one at ${f(h.stepAt)}` +
      ` · pictures ${h.pics ?? '?'} (${h.picShare != null ? Math.round(h.picShare * 100) + '%' : '?'} of the page) · marks ${h.parts ?? 0}+${h.fewOnly ?? 0}, read on ${h.more ?? 0}` +
      (row.verdict !== 'ok' ? ' — ' + row.verdict : ''));
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, pages.length) }, worker));
await browser.close();
server.close();

rows.sort((a, b) => a.page.localeCompare(b.page));
const faults = rows.filter((r) => /FAULT|ERROR/.test(r.verdict)), shapes = rows.filter((r) => /SWITCH/.test(r.verdict));
console.log(`\n${rows.length} pages measured${PHONE_ONLY ? ' at the phone' : ' at the phone and the desktop'}; ${faults.length} where the switch cuts almost nothing or the page failed to load; ${rows.filter((r) => /LATE/.test(r.verdict)).length} with step one below the second phone screen; ${writes.length} writes refused.`);
if (faults.length) console.log('Cuts almost nothing: ' + faults.map((r) => r.page).join(' '));
if (shapes.length) console.log('The switch itself is wrong on: ' + shapes.map((r) => r.page).join(' '));
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ measured: new Date().toISOString(), views: VIEWS.map((v) => v.name), rows, writes }, null, 1));
process.exit(faults.length || shapes.length ? 1 : 0);
