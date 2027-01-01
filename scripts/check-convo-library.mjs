#!/usr/bin/env node
/* check-convo-library.mjs — /convo-library, the real page in headless Chromium against the real beach handler on this
 * machine (1 Jan 2027, lane listening.1). Nothing reaches the live beach, and no key of anybody's is used. Two talks are
 * recorded in the real /convo on one phone (one locked, one opened in settings first), and others stand as older talks, a
 * talk that heard nothing and the beach's own trials do. It holds that:
 *   - every talk is a book: locked with its lock, open with its ribbon; one that heard nothing is counted, a trial left out;
 *   - the page never asks the beach for what was said, and never shows an open talk's words;
 *   - nobody's name is on a talk until they put it there, from the phone that began it, under their own key;
 *   - then everybody sees it, and can ask for the key: the words wait in the parlour's box, and never over somebody's draft;
 *   - a name comes off whole, leaving nothing at the second the talk began; somebody else's phone is never offered to put one on;
 *   - once it's been asked for, /convo says it for each new talk, with no question; its switch takes it off; a place the sea
 *     sent is offered, and put nowhere until it's tapped; a talk that's deleted takes its line with it.
 *
 *   BEACH_DIR=../pscale-beach NODE_PATH=$(npm root -g) node scripts/check-convo-library.mjs [--shots <dir>]
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH_DIR = resolve(process.env.BEACH_DIR || join(ROOT, '..', 'pscale-beach'));
const at = process.argv.indexOf('--shots'), SHOTS = at > 0 ? process.argv[at + 1] : '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
if (!existsSync(join(BEACH_DIR, 'scripts/local-beach.mjs'))) { console.error('no pscale-beach checkout at ' + BEACH_DIR + ' (set BEACH_DIR)'); process.exit(2); }
const { chromium } = (() => { try { return require('playwright'); } catch { return createRequire(join(process.env.NODE_PATH || '', 'x.js'))('playwright'); } })();

let pass = 0, fails = 0;
const ok = (c, m, more) => { if (c) pass++; else fails++; console.log((c ? '  ok   ' : '  FAIL ') + m + (c || more === undefined ? '' : ' — ' + String(more).replace(/\s+/g, ' ').slice(0, 600))); return !!c; };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms = 9000, step = 60) { const end = Date.now() + ms; for (;;) { const v = await f().catch(() => null); if (v) return v; if (Date.now() > end) return null; await wait(step); } }

const BP = 23000 + Math.floor(Math.random() * 900), dir = mkdtempSync(join(tmpdir(), 'convo-library-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts/local-beach.mjs'), '--dir', dir, '--port', String(BP), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
const LOCAL = 'http://127.0.0.1:' + BP, WIRE = LOCAL + '/.well-known/pscale-beach', LIVE = 'https://beach.happyseaurchin.com';
const real = globalThis.fetch; globalThis.fetch = (u, o) => real(String(u).replace(LIVE, LOCAL), o);      // the mirrors function reads this beach
const { default: mirrors } = await import('../api/mirrors.js');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
function under(root, p) { for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(root, t); if (f.startsWith(root) && existsSync(f) && statSync(f).isFile()) return f; } return null; }
const site = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/api/mirrors') { const res = { setHeader: (k, v) => s.setHeader(k, v), status(c) { s.statusCode = c; return res; }, json(b) { if (s.statusCode !== 200) console.log('  mirrors answered ' + s.statusCode + ' to ' + q.url + ': ' + JSON.stringify(b)); s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(b)); return res; }, end() { s.end(); return res; } }; return mirrors({ method: q.method, query: Object.fromEntries(u.searchParams), headers: q.headers }, res); }
  const f = under(ROOT, decodeURIComponent(u.pathname)) || (/^\/page\//.test(u.pathname) ? join(ROOT, 'page.html') : null);
  if (!f) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', etag: '"' + statSync(f).size + '"' }); s.end(q.method === 'HEAD' ? '' : readFileSync(f));
});
await new Promise(r => site.listen(0, '127.0.0.1', r));
const SITE = 'http://127.0.0.1:' + site.address().port;
await until(async () => (await fetch(WIRE)).ok);
const post = b => fetch(WIRE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json());
const get = async b => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(b)); return r.status === 404 ? null : r.json(); };
const deep = (t, n) => { let o = t; for (let i = 0; i < n; i++) o = { _: o }; return o; };

const browser = await chromium.launch();
const errors = [], asked = [];
async function phone(name, key) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 807 }, colorScheme: 'light', locale: 'en-GB', timezoneId: 'Europe/London' });
  const d = { ctx, name, prompts: 0 };
  await ctx.route('**/*', async route => {
    const q = route.request(), u = new URL(q.url());
    if (u.origin === SITE) return route.continue();
    if (u.origin !== LIVE) return route.abort();
    if (u.pathname.startsWith('/button/')) { const f = under(BEACH_DIR, u.pathname); return f ? route.fulfill({ status: 200, contentType: TYPES[extname(f)], body: readFileSync(f), headers: { 'access-control-allow-origin': '*' } }) : route.fulfill({ status: 404 }); }
    if (d.page && /convo-library/.test(d.page.url())) asked.push(q.method() + ' ' + u.search);
    const r = await real(LOCAL + u.pathname + u.search, { method: q.method(), headers: { 'content-type': 'application/json', accept: 'application/json' }, ...(q.postData() ? { body: q.postData() } : {}) }).catch(() => null);
    return r ? route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text(), headers: { 'access-control-allow-origin': '*' } }) : route.abort();
  });
  await ctx.addInitScript(() => {
    window.__ear = { on: null };
    window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { this.all = []; } start() { __ear.on = this; } stop() { __ear.on = null; setTimeout(() => this.onend && this.onend(), 20); } abort() { this.stop(); } };
    window.__say = t => { const e = __ear.on; if (!e) return false; const r = [{ transcript: t }]; r.isFinal = true; e.all.push(r); e.onresult({ results: e.all }); return true; };
  });
  const page = d.page = await ctx.newPage(); page.on('pageerror', e => errors.push(name + ': ' + e.message)); page.on('console', m => /the names in/.test(m.text()) && errors.push(name + ': ' + m.text()));
  page.on('dialog', x => { d.prompts++; return x.type() === 'prompt' ? x.accept(key || '') : x.accept(); });
  d.text = s => page.locator(s).first().innerText().catch(() => ''); d.seen = s => page.locator(s).first().isVisible().catch(() => false);
  /* a talk in the real /convo: opened in settings first, or private as it comes */
  d.talk = async (lines, open, from, first) => {
    await page.goto(SITE + '/convo' + (from || '')); await page.waitForFunction(() => window.convoSeal && window.convoHand && window.convoHand.talk(), null, { timeout: 15000 });
    if (open) { await page.evaluate(() => document.getElementById('c-set').click()); await page.locator('#who-on').waitFor(); await page.evaluate(() => document.getElementById('who-on').click()); await page.keyboard.press('Escape'); }
    if (first) await first();
    await page.click('#go'); await until(() => page.evaluate(() => !!window.__ear.on));
    for (let i = 0; i < lines.length; i++) { await page.evaluate(t => window.__say(t), lines[i]); await until(() => page.evaluate(n => document.querySelectorAll('#live .ln.landed').length >= n, i + 1)); await wait(1150); }
    const fam = await page.evaluate(() => window.convoHand.talk().fam);
    await page.click('#go'); await until(async () => { const t = JSON.stringify(await get(fam)); return /paused since/.test(t) && [...t.matchAll(/BEAT — [^"]*?UTC: (\d+) lines?/g)].reduce((n, m) => n + +m[1], 0) === lines.length; }); return fam;
  };
  d.library = async () => { await page.goto(SITE + '/convo-library'); await page.waitForSelector('.bk', { timeout: 15000 }); await until(() => page.evaluate(() => !!localStorage.getItem('convo-library:seen'))); await wait(250); };
  d.books = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.bk')].map(b => [b.dataset.w, { lock: !!b.querySelector('.lk'), ribbon: !!b.querySelector('.rb'), by: (b.querySelector('.by') || {}).textContent || '', now: b.classList.contains('now') }])));
  d.take = async w => { await page.click(`.bk[data-w="${w}"]`); await wait(450); return d.text('#card'); };
  d.shot = n => SHOTS ? page.screenshot({ path: join(SHOTS, n + '.png') }) : null;
  return d;
}

try {
  await post({ block: 'spine:convo-library', content: deep('SPINE — convo-library', 10), new_lock: 'k1' });
  await post({ block: 'spine:sea', content: deep('SPINE — sea', 10), new_lock: 'k1' });
  /* an older talk, its words in its voices' mirrors; one from before 5 December; a talk that heard nothing; trials; a proposal */
  await post({ block: 'spine:convo:raven-maple', content: deep('SPINE — the talk “raven-maple”, a convo … Begun Wednesday, 9 December 2026, 10:13 UTC (2026432248.611), at happyseaurchin.com/convo.', 10), new_lock: 'k2' });
  await post({ block: 'convo:raven-maple:voice-1', content: { _: deep('MIRROR — ' + 'the plimsoll is under the boat; '.repeat(90), 9) }, new_lock: 'k2' });
  await post({ block: 'spine:convo-mint-gull', content: deep('SPINE — the talk “mint-gull”, a convo … Begun Friday, 4 December 2026, 11:02 UTC, at happyseaurchin.com/convo.', 10), new_lock: 'k2' });
  await post({ block: 'spine:convo:fossil-hollow', content: deep('SPINE — the talk “fossil-hollow”, a convo … Begun Friday, 11 December 2026, 10:36 UTC (2026432449.837), at happyseaurchin.com/convo.', 10), new_lock: 'k2' });
  await post({ block: 'convo-mint-gull:voice-room', content: { _: deep('MIRROR — ' + 'the plimsoll is under the boat; '.repeat(90), 9) }, new_lock: 'k2' });
  /* one sealed in a colour that is no talk's own, as the first private ones were */
  await post({ block: 'spine:convo:orchid-river', content: deep('SPINE — the talk “orchid-river”, a convo.', 10), new_lock: 'k2' });
  await post({ block: 'convo:orchid-river', content: { _: deep('TALK — “orchid-river”, a convo begun Thursday, 24 December 2026 at 21:24 UTC (2026434391.317) at happyseaurchin.com/convo; paused since 23:07 UTC, Thursday, 24 December 2026. Every line is sealed in colour:quiet-water. ' + 'x'.repeat(2200), 9) }, new_lock: 'k2' });
  for (const t of ['convo:weft-trial', 'convo:keel-trial-two']) await post({ block: 'spine:' + t, content: deep('SPINE — a trial. Begun Friday, 4 December 2026, 11:02 UTC', 10), new_lock: 'k2' });
  await post({ block: 'spine:convo-app', content: { _: 'a proposal, and no talk' }, new_lock: 'k2' });
  await post({ block: 'sea:finn', content: { _: deep('MIRROR — finn’s dives', 9) }, new_lock: 'k3' });
  await post({ block: 'sea:finn', spindle: '2026432248.611', content: 'Sheffield Central, Sheffield, United Kingdom · a talk recorded here, convo:raven-maple — at *:https://earth.beach.happyseaurchin.com:spatial:earth:31131100000', secret: 'k3' });

  const a = await phone('a', 'the key of mara, made up'), b = await phone('b', 'another');
  const locked = await a.talk(['the quoxley is under the third stair', 'nobody has looked there yet', 'we could go tonight']), open = await a.talk(['this one anybody may read', 'the zephrine is at four'], true);
  const L = locked.replace(/^convo:/, ''), O = open.replace(/^convo:/, '');

  await a.library(); await a.shot('1-shelves');
  let k = await a.books();
  ok(Object.keys(k).sort().join() === [L, O, 'raven-maple', 'mint-gull', 'orchid-river'].sort().join(), 'every talk is a book: the two just recorded, two older ones, and one in a colour', Object.keys(k));
  ok(k[L] && k[L].lock && !k[L].ribbon && k[O] && k[O].ribbon && !k[O].lock, 'the private one has its lock, the open one its ribbon', JSON.stringify(k));
  ok(await a.text('#empties') === 'One more was begun, and heard nothing.', 'one that heard nothing is counted', await a.text('#empties'));
  ok(k['raven-maple'].by === 'finn' && !k[L].by && !k[O].by, 'a talk put at a place from the sea has its recorder’s name; the two new ones have nobody’s', JSON.stringify(k));
  ok(await a.page.evaluate(() => [...document.querySelectorAll('.month h2')].map(h => h.textContent).join('|')).then(t => /^[A-Z][a-z]+ \d{4}\|December 2026$|^December 2026$/.test(t)), 'the shelves are by month, newest first');
  ok(/This device began 2 of these, and your name isn’t on them\./.test(await a.text('#mine')), 'the phone that began them is told so', await a.text('#mine'));

  let card = await a.take('orchid-river'); ok(k['orchid-river'].lock && /sealed in a colour, quiet water/.test(card) && !/I have the key|Read it/.test(card), 'the one in a colour is locked, and no key of three digits and three words is asked for', card); await a.page.keyboard.press('Escape');
  card = await a.take(O); ok(/open: anybody can read it/.test(card) && /2 lines/.test(card) && /Read it/.test(card) && /Go on with it/.test(card) && /Put my name on it/.test(card), 'the open one taken down: when, how long, read it, go on with it', card);
  ok(!/zephrine|anybody may read|plimsoll/.test(await a.page.content()), 'its words are nowhere on the page');
  await a.page.keyboard.press('Escape'); ok(!await a.seen('#card') && await a.page.evaluate(w => document.activeElement.dataset.w === w, O), 'put back with Escape, and the focus with it');
  card = await a.take(L); ok(/locked/.test(card) && /3 lines/.test(card) && /Read it/.test(card) && !/I have the key/.test(card), 'the locked one opens here, where its key is kept', card); await a.page.keyboard.press('Escape');

  await b.library(); card = await b.take(L);
  ok(/locked/.test(card) && /Nobody’s put their name on it, so there’s nobody to ask\./.test(card) && /I have the key/.test(card) && !/Read it|Go on with it|Put my name/.test(card), 'on another phone it stays shut, and there’s nobody to ask', card); await b.page.keyboard.press('Escape');
  ok(!await b.seen('#mine'), 'and that phone isn’t offered to put a name on anything');

  /* the name */
  await a.page.click('#mine [data-do="all"]'); await wait(200); ok(!(await get('convo-library:mara')), 'nothing is written before a name is given');
  await a.page.fill('#m-name', 'mara'); await a.page.click('#mine [data-do="all"]');
  k = await until(async () => { const x = await a.books(); return x[L].by && x[O].by && x; }); ok(k && k[L].by === 'mara' && k[O].by === 'mara', 'a name, a key, and it’s on both', JSON.stringify(await a.books()) + ' ' + await a.text('#mine')); await a.shot('2-signed');
  const shelf = await get('convo-library:mara'), flat = JSON.stringify(shelf);
  ok(flat.includes('"began the talk, ' + locked + '"') && flat.includes('"began the talk, ' + open + '"') && !/quoxley|zephrine/.test(flat), 'her shelf says each, by its name', flat);
  ok(a.prompts === 1, 'the key asked for once', a.prompts);
  const wrong = await post({ block: 'convo-library:mara', spindle: '2027111111', content: 'not hers', secret: 'somebody else' }); ok(wrong.ok === false || wrong.error, 'and nobody else can write on it', JSON.stringify(wrong));
  ok(await a.page.evaluate(() => localStorage.getItem('convo:named')) === 'mara' && /Your name, mara, goes on each talk this device begins\./.test(await a.text('#named')) && !await a.seen('#mine'), 'and it says that her next talks will have it too', await a.text('#named'));

  /* asked for the key */
  await b.library(); card = await b.take(L); await b.shot('3-ask'); ok(/Begun by mara\./.test(card) && /Ask mara for the key/.test(card), 'another phone sees who began it, and can ask', card);
  await b.page.click('#card [data-do="ask"]'); await b.page.waitForURL(/\/page\/mara#parlour$/);
  const said = await b.page.evaluate(() => localStorage.getItem('draft:page:mara:parlour')); ok(new RegExp('^Could I have the key to “' + L.replace('-', ' ') + '”, the talk of .+\\? Please tell me it in private, not here\\.$').test(said), 'the words wait in her parlour’s box', said);
  await b.page.evaluate(() => localStorage.setItem('draft:page:mara:parlour', 'half a thought of mine')); await b.library(); await b.take(L); await b.page.click('#card [data-do="ask"]'); await b.page.waitForURL(/\/page\/mara#parlour$/);
  ok(await b.page.evaluate(() => localStorage.getItem('draft:page:mara:parlour')) === 'half a thought of mine', 'and never over something half written there');

  /* the name taken off */
  await a.library(); card = await a.take(L); ok(/Begun by mara\./.test(card) && !/Ask mara/.test(card) && /take my name off it/.test(card), 'her own phone doesn’t offer to ask her', card);
  await a.page.click('#card [data-do="unsign"]'); await until(async () => /Your name’s off it/.test(await a.text('#card'))); ok(!(await a.books())[L].by && (await a.books())[O].by === 'mara', 'her name comes off one and stays on the other', JSON.stringify(await a.books()));
  await a.page.keyboard.press('Escape'); await wait(1100); await a.library(); ok(!await a.seen('#mine') && !(await a.books())[L].by, 'nor is she asked about that one again');
  const left = JSON.stringify(await get('convo-library:mara')); ok(!left.includes(locked) && !/taken off/.test(left) && left.includes(open), 'and off her shelf on the beach, with nothing left where it stood', left); await wait(1100); await b.library(); ok(!(await b.books())[L].by, 'so nobody sees it');

  const reads = asked.filter(x => /^GET .*block=convo[:%-]/.test(x) && !/convo-library/.test(x)); ok(reads.length && reads.every(x => /&pscale=0$/.test(x)), 'a talk is only ever read at its first lines, never whole', reads.find(x => !/&pscale=0$/.test(x)));
  const n = asked.length; await b.library(); ok(asked.slice(n).filter(x => /block=convo[:%]/.test(x) && !/convo-library/.test(x)).length === 0, 'and one that hasn’t changed isn’t read again', asked.slice(n).join(' '));

  /* in /convo: said by itself once it's been asked for; its switch; a place from the sea; a talk deleted */
  const asks = a.prompts, third = await a.talk(['a third one', 'with its name on it already']);
  let now = await until(async () => { const t = JSON.stringify(await get('convo-library:mara')); return t.includes('"began the talk, ' + third + '"') && t; }); ok(now && a.prompts === asks, 'her next talk says it by itself, and asks nothing', a.prompts + ' ' + JSON.stringify(await get('convo-library:mara')));
  ok(/its name, when, and that you began it\./.test(await a.page.evaluate(() => document.getElementById('consent').textContent)), 'and Convo says that anybody can see it', await a.page.evaluate(() => document.getElementById('consent').textContent));
  await a.page.evaluate(() => document.getElementById('c-set').click()); await a.page.locator('#nm-on').waitFor({ state: 'attached' }); ok(await a.page.evaluate(() => document.getElementById('nm-on').checked) && /On: the library says that mara began this talk/.test(await a.text('#nm-says')), 'its switch is on, in settings', await a.text('#nm-says')); await a.shot('4-settings');
  await a.page.evaluate(() => document.getElementById('nm-on').click()); await until(async () => /^Off:/.test(await a.text('#nm-says'))); now = JSON.stringify(await get('convo-library:mara')); ok(!now.includes(third) && !/taken off/.test(now) && now.includes(open) && !await a.page.evaluate(() => localStorage.getItem('convo:named')), 'off: this one loses it, with nothing left where it stood, and the others keep theirs', now); await a.page.keyboard.press('Escape');
  const from = '?at=31131100000&place=' + encodeURIComponent('Sheffield Central, Sheffield');
  const fourth = await a.talk(['this one is somewhere', 'and nobody has said where'], false, from); await wait(900); ok(await a.seen('#t-at') && await a.text('#t-at') === 'put it at Sheffield Central, with my name' && !JSON.stringify(await get('convo-library:mara')).includes(fourth), 'from the sea, its place is offered, and nothing is said until it’s tapped', await a.text('#t-at')); await a.shot('5-place');
  await a.page.click('#t-at'); await until(async () => /^at Sheffield Central/.test(await a.text('#t-at'))); now = JSON.stringify(await get('convo-library:mara')); ok(now.includes('"Sheffield Central, Sheffield · began the talk, ' + fourth + ' — at *:https://earth.beach.happyseaurchin.com:spatial:earth:31131100000"') && a.prompts === asks, 'tapped, it stands at its place, in her name', now); await a.shot('6-placed');
  const fifth = await a.talk(['placed before a word of it', 'was said'], false, from, async () => { await a.page.click('#t-at'); await until(async () => await a.text('#t-at') === 'at Sheffield Central, begun by mara'); }); ok(await until(async () => JSON.stringify(await get('convo-library:mara')).includes('Sheffield · began the talk, ' + fifth + ' — at ')), 'tapped before the first press, it’s said as the talk begins');
  ok(!await a.page.evaluate(() => localStorage.getItem('convo:named')), 'and a place on one talk puts no name on the next');
  await a.library(); await wait(1100); ok(!await a.seen('#mine'), 'nothing to ask: one has her name, the other she took it off', await a.text('#mine')); card = await a.take(fourth.replace(/^convo:/, '')); ok(/Begun by mara, at Sheffield Central, Sheffield\./.test(card), 'the library says who began it, and where', card); await a.shot('7-place-card'); await a.page.keyboard.press('Escape');
  await a.take(fifth.replace(/^convo:/, '')); await a.page.click('#card >> text=Go on with it'); await a.page.waitForFunction(() => window.convoHand && window.convoHand.talk() && window.convoHand.talk().founded); ok(await a.page.evaluate(() => window.convoHand.talk().fam) === fifth, 'and goes on with it, in Convo', await a.page.evaluate(() => window.convoHand.talk().fam));
  await a.page.evaluate(() => document.getElementById('c-set').click()); await a.page.evaluate(() => document.getElementById('del-arm').click()); await a.page.evaluate(() => document.getElementById('del-go').click()); await until(async () => !(await get('spine:' + fifth)));
  ok(await until(async () => !JSON.stringify(await get('convo-library:mara')).includes(fifth)), 'a talk that’s deleted takes its line with it', JSON.stringify(await get('convo-library:mara')));
  const sixth = await b.talk(['somebody who was never asked', 'about any name']); await wait(900); ok(!(await (await fetch(WIRE)).json()).blocks.some(x => /^convo-library:(?!mara)/.test(x.name || x)) && !JSON.stringify(await get(sixth)).includes('mara'), 'and a phone that never asked says nobody’s name');
  /* somebody new to the beach, who says their name as they tap */
  const c = await phone('c', 'nell'), seventh = await c.talk(['her first time here', 'and she says where'], false, from, async () => { await c.page.click('#t-at'); await until(async () => await c.text('#t-at') === 'at Sheffield Central, begun by nell'); });
  ok(await until(async () => JSON.stringify(await get('convo-library:nell') || '').includes('Sheffield · began the talk, ' + seventh + ' — at ')) && c.prompts === 1, 'somebody new gives a name, is given a key, and it’s said as the talk begins', c.prompts + ' ' + await c.text('#hint') + ' ' + JSON.stringify(await get('convo-library:nell')));
  await c.page.click('#t-at'); await until(async () => /^put it at/.test(await c.text('#t-at'))); ok(!JSON.stringify(await get('convo-library:nell')).includes(seventh) && !/taken off/.test(JSON.stringify(await get('convo-library:nell'))) && c.prompts === 1, 'and comes off whole on the same page, with nothing more asked', c.prompts + ' ' + await c.text('#hint') + ' ' + JSON.stringify(await get('convo-library:nell')));
  await b.page.click('#t-talks'); await b.page.click('#talks-lib'); await b.page.waitForURL(/\/convo-library$/); await until(() => b.seen('#mine')); ok(/This device began one of these/.test(await b.text('#mine')), 'the library is under Convo’s talks, and offers to put a name on it', await b.text('#mine'));
  await b.page.click('#mine [data-do="leave"]'); ok(!await b.seen('#mine'), 'and lets it be'); await b.library(); ok(!await b.seen('#mine'), 'for good');
  ok(!errors.length, 'no script errors', errors.join(' | '));
} catch (e) { fails++; console.log('  FAIL ' + (e && e.stack || e) + (errors.length ? '\n  heard: ' + errors.join(' | ') : '')); }
finally { await browser.close(); site.close(); beach.kill(); rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${pass} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
