#!/usr/bin/env node
/* smoke-convo-private.mjs — a private talk, end to end (25 Dec 2026, lane sealed-and-writing.1; thread:235).
 *
 * Serves this repo as Vercel serves it, stands the real beach handler (a pscale-beach checkout) in for
 * beach.happyseaurchin.com on this machine, and gives each browser a stand-in ear. Nothing reaches the live beach. With a
 * bsp-mcp-server checkout beside it, an AI reads the talk through the real connector. It holds that:
 *   - a new talk is private with nothing pressed: no request that leaves a phone carries a word said, a name or the key;
 *   - a device without the key is shown that a talk is held and asked for the key, a wrong one refused; the right one opens
 *     it, typed, or carried by a link that keeps it out of every request and drops it from the address bar;
 *   - a second phone joins with the key, its words sealed too and folded in under its person's name;
 *   - an AI let in by name reads it with its own key and its notes are sealed by the talk's law; a stranger reads neither;
 *   - 'listening AI' shows who can listen, the same on every phone that has the key, and is not there on one that has not;
 *     a name given to one talk stays out of the next, and one given to every talk is in it;
 *   - told only to listen in, an AI finds the talk being held, in one call;
 *   - opened again the page begins a new talk, the last one waiting under talks with who was in it, while a link to a talk
 *     opens that talk; one cut short as it recorded is finished off out of sight; and the names typed as here never leave;
 *   - listening is lit, and sends out a wave as words are heard; paused is quiet;
 *   - a talk opened in settings before its first press is open, as every talk was, and the next is private again;
 *   - /convo-block and the live images open it where the key is, and say so where it is not;
 *   - deleting it takes every block, its key's among them.
 *
 *   BEACH_DIR=../pscale-beach ROUTER_DIR=../bsp-mcp-server NODE_PATH=$(npm root -g) node scripts/smoke-convo-private.mjs [--shots <dir>]
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH_DIR = resolve(process.env.BEACH_DIR || join(ROOT, '..', 'pscale-beach'));
const ROUTER_DIR = resolve(process.env.ROUTER_DIR || join(ROOT, '..', 'bsp-mcp-server'));
const at = process.argv.indexOf('--shots'), SHOTS = at > 0 ? process.argv[at + 1] : '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
if (!existsSync(join(BEACH_DIR, 'scripts/local-beach.mjs'))) { console.error('no pscale-beach checkout at ' + BEACH_DIR + ' (set BEACH_DIR)'); process.exit(2); }
const { chromium } = require('playwright');

let pass = 0, fails = 0;
const ok = (c, m, more) => { if (c) pass++; else fails++; console.log((c ? '  ok   ' : '  FAIL ') + m + (c || more === undefined ? '' : ' — ' + String(more).slice(0, 700))); return !!c; };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms = 9000, step = 60) { const end = Date.now() + ms; for (;;) { const v = await f().catch(() => null); if (v) return v; if (Date.now() > end) return null; await wait(step); } }

/* ── the site and the beach ── */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
function under(root, p) { for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(root, t); if (f.startsWith(root) && existsSync(f) && statSync(f).isFile()) return f; } return null; }
const site = http.createServer((q, s) => { const f = under(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); });
await new Promise(r => site.listen(0, '127.0.0.1', r));
const SITE = 'http://127.0.0.1:' + site.address().port;
const BP = 20000 + Math.floor(Math.random() * 900), RP = BP + 1000, dir = mkdtempSync(join(tmpdir(), 'convo-private-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts/local-beach.mjs'), '--dir', dir, '--port', String(BP), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
const LOCAL = 'http://127.0.0.1:' + BP, WIRE = LOCAL + '/.well-known/pscale-beach', LIVE = 'https://beach.happyseaurchin.com';
await until(async () => (await fetch(WIRE)).ok);
const raw = async b => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(b)); return r.status === 404 ? null : r.text(); };
const put = (block, content, new_lock) => fetch(WIRE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ block, content, new_lock }) });
const names = async () => ((await (await fetch(WIRE)).json()).blocks || []).map(b => typeof b === 'string' ? b : b.name);

/* ── the browsers: each a device of its own, everything it sends the beach kept to be looked through ── */
const SENT = [];
const browser = await chromium.launch();
const errors = [];
async function device(name, { width = 390, height = 844, dark = true } = {}) {
  const rules = [];   // what this device's beach answers late, or not at all: { of: what the request must match, ms, drop }
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', permissions: ['clipboard-read', 'clipboard-write'], deviceScaleFactor: 1 });
  await ctx.route('**/*', async route => {
    const req = route.request(), u = new URL(req.url());
    if (u.origin === SITE) return route.continue();
    if (u.origin !== LIVE) return route.abort();
    if (u.pathname.startsWith('/button/')) { const f = under(BEACH_DIR, u.pathname); return f ? route.fulfill({ status: 200, contentType: TYPES[extname(f)], body: readFileSync(f), headers: { 'access-control-allow-origin': '*' } }) : route.fulfill({ status: 404 }); }
    for (const r of rules) if (r.of.test(req.method() + ' ' + decodeURIComponent(u.search) + ' ' + (req.postData() || ''))) { if (r.ms) await wait(r.ms); if (r.drop) { r.drop--; return route.abort(); } }
    SENT.push({ name, method: req.method(), url: req.url(), body: req.postData() || '' });
    const r = await fetch(LOCAL + u.pathname + u.search, { method: req.method(), headers: { 'content-type': 'application/json', accept: 'application/json' }, ...(req.postData() ? { body: req.postData() } : {}) }).catch(() => null);
    if (!r) return route.abort();
    return route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text(), headers: { 'access-control-allow-origin': '*' } });
  });
  await ctx.addInitScript(() => {
    window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { this.all = []; } start() { this.on = true; window.__ear = this; } stop() { this.on = false; setTimeout(() => this.onend && this.onend(), 20); } };
    window.__say = t => { const e = window.__ear; if (!e || !e.on) return false; const r = [{ transcript: t }]; r.isFinal = true; e.all.push(r); e.onresult({ results: e.all }); return true; };
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  page.on('dialog', d => d.accept());
  return { ctx, page, name, rules };
}
const say = (d, t) => d.page.evaluate(x => window.__say(x), t);
const text = (d, sel) => d.page.locator(sel).innerText().catch(() => '');
const seen = (d, sel) => d.page.locator(sel).isVisible().catch(() => false);
const words = d => d.page.evaluate(() => [...document.querySelectorAll('#live .ln')].map(l => l.innerText.replace(/\s+/g, ' ')).join(' | '));
const shot = (d, n) => SHOTS ? d.page.screenshot({ path: join(SHOTS, n + '.png') }) : null;
const oneScreen = d => d.page.evaluate(() => ({ h: document.documentElement.scrollHeight - innerHeight, w: document.documentElement.scrollWidth - innerWidth }));
/* a talk chosen from the list */
const pick = async (d, fam) => { await d.page.click('#t-talks'); await d.page.click('#talks button[data-fam="' + fam + '"]'); };
const open = async (d, path) => { await d.page.goto(SITE + path); await d.page.waitForFunction(() => window.convoSeal && window.convoHand && window.convoHand.talk(), null, { timeout: 15000 }); };

let rtr = null, keelSession = null;   // a fresh session of keel's own connector, nothing opened in it yet
try {
  console.log('\n=== a new talk is private, with nothing pressed ===');
  const A = await device('A');
  let workers = 0; A.page.on('worker', () => workers++);
  await open(A, '/convo');
  ok(await text(A, '#go-tag') === 'private', 'the button says private', await text(A, '#go-tag'));
  let s = await oneScreen(A);
  ok(s.h <= 0 && s.w <= 0, 'the screen is still one screen, with nothing to scroll', JSON.stringify(s));
  await shot(A, '1-before');
  await A.page.click('#go');
  await until(() => A.page.evaluate(() => window.__ear && window.__ear.on));
  await say(A, 'the quartermaster keeps a secret ledger');
  ok(await until(() => seen(A, '#keycard')), 'its key is shown as it begins');
  const KEY = await text(A, '#kc-key'), WORDS = await A.page.evaluate(() => window.convoHand.talk().words), FAM = 'convo:' + WORDS;
  ok(/^\d{3}-[a-z]+-[a-z]+-[a-z]+$/.test(KEY), 'three digits and three words', KEY.replace(/[a-z]/g, 'x'));
  ok(/Only people with this key can read the talk/.test(await text(A, '#keycard')) && (await text(A, '#keycard')).includes(WORDS.replace('-', ' ')), 'the card says what the key does, and the talk’s name beside it', await text(A, '#keycard'));
  await shot(A, '2-key');
  s = await A.page.evaluate(() => { const r = document.getElementById('keycard').getBoundingClientRect(); return { top: r.top, bottom: innerHeight - r.bottom, over: document.getElementById('keycard').scrollWidth - document.getElementById('keycard').clientWidth }; });
  ok(s.top >= 0 && s.bottom >= 0 && s.over <= 0, 'the card is whole on the screen', JSON.stringify(s));
  const landed = n => until(() => A.page.evaluate(k => document.querySelectorAll('#live .ln.landed').length >= k, n));
  if (!ok(await landed(1), 'the line lands on the beach')) throw new Error('nothing after this can be judged');
  ok(workers >= 2, 'what is drawn from its key is drawn in workers, so the page is not held still by the press', workers);
  await say(A, 'and nobody else should ever read it');
  ok(await landed(2), 'and the next');
  const blocks = (await names()).filter(b => b.includes(WORDS)).sort();
  ok(blocks.join() === ['colour:convo-' + WORDS, FAM, 'function:' + FAM, 'spine:' + FAM].sort().join(), 'the talk is four blocks: itself, its key’s, its law and its spine', blocks.join());
  const talk = await raw(FAM), law = JSON.parse(await raw('function:' + FAM));
  ok((talk.match(/"gray"/g) || []).length === 2 && !/quartermaster|ledger|nobody else/.test(talk), 'both lines stand on the beach sealed', talk.slice(0, 500));
  ok(law._ === 'function:convo' && law[1].startsWith('SEALED IN colour:convo-' + WORDS), 'its law names its colour, so a listener’s notes are sealed as well', JSON.stringify(law));
  await A.page.click('#kc-x');
  await A.page.click('#go');
  ok(await until(async () => /paused since/.test(await raw(FAM)) && /BEAT — [^"]*: 2 lines, sealed\./.test(await raw(FAM))), 'paused, it says so, and the beat says how many lines it holds and nothing of them', (await raw(FAM)).slice(0, 900));
  await A.page.click('#go');
  await until(() => A.page.evaluate(() => window.__ear && window.__ear.on));

  console.log('\n=== another device, without the key and with it ===');
  const B = await device('B', { dark: false });
  await open(B, '/convo?talk=' + WORDS);
  ok(await until(() => seen(B, '#open-it')) && !(await seen(B, '#join')) && !(await seen(B, '#ai-open')), 'it is told the talk is private and asked for the key, with nothing else to press: having the two words lets nobody listen');
  await B.page.evaluate(() => document.getElementById('c-inst').click());
  ok(/open it with its key first/.test(await text(B, '#inst-says')) && !(await seen(B, '#copy')) && !(await text(B, '#prompt')), 'and has no words for an AI to give either', await text(B, '#inst-back'));
  await B.page.click('#inst-x');
  ok(!/quartermaster|ledger/.test(await B.page.evaluate(() => document.documentElement.innerText + ' ' + document.getElementById('live').textContent)), 'and shown none of it');
  await shot(B, '3-asked');
  const tries = SENT.filter(x => x.name === 'B' && x.method === 'POST').length;
  await B.page.fill('#open-key', '111 wrong words here'); await B.page.click('#open-go');
  ok(await until(async () => /does not open this talk/.test(await text(B, '#open-says'))), 'a wrong key opens nothing and says so', await text(B, '#open-says'));
  ok(SENT.filter(x => x.name === 'B' && x.method === 'POST').length === tries, 'and is never sent to the beach');
  await B.page.fill('#open-key', KEY.toUpperCase().replace(/-/g, ' ')); await B.page.click('#open-go');
  ok(await until(async () => /the room: The quartermaster keeps a secret ledger/.test(await words(B))), 'the right one, typed with spaces and capitals, opens it, each line with who said it', await words(B));
  ok(!(await seen(B, '#open-it')) && await seen(B, '#join') && await until(async () => await seen(B, '#ai-open') && await text(B, '#ai-s') === 'none yet'), 'and it can be joined from there, and an AI let in', await text(B, '#ai-s'));
  await shot(B, '4-opened');
  await say(A, 'a third thing, said while they watch');
  ok(await until(async () => /a third thing/i.test(await words(B)), 9000), 'a line said now appears there within seconds', await words(B));
  await B.page.reload(); await until(() => B.page.evaluate(() => window.convoHand && window.convoHand.talk()));
  ok(await until(async () => /quartermaster/.test(await words(B))), 'opened again on that device, it asks for nothing');

  console.log('\n=== a link that carries the key ===');
  await A.page.click('#bring');
  ok(await until(() => seen(A, '#qr svg')), 'bring in a person shows a code to scan');
  await shot(A, '5-code');
  await A.page.click('#code-copy');
  const link = await A.page.evaluate(() => navigator.clipboard.readText());
  ok(link.endsWith('/convo?talk=' + WORDS + '#k=' + KEY), 'and copies a link, the key after its #', link.replace(KEY, '…'));
  await A.page.click('#code-x');
  const C = await device('C', { width: 1280, height: 800 });
  await C.page.goto(link); await C.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
  ok(await until(async () => /quartermaster/.test(await words(C))), 'the link opens the talk at once');
  ok(!(await C.page.evaluate(() => location.href)).includes(KEY) && !(await C.page.evaluate(() => location.hash)), 'and leaves no key in the address bar');

  const J = await device('J'); J.rules.push({ of: /^GET \?block=convo:[a-z-]+&spindle=0 /, ms: 900 });
  await J.page.goto(SITE + '/convo?talk=' + WORDS + '#k=' + KEY); await J.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
  const early = await seen(J, '#join');
  ok(!early && await until(() => seen(J, '#join'), 14000) && await text(J, '#join .s') === 'as a voice of your own', 'join shows once the talk is known to be private and is open here, never before');
  await J.ctx.close();
  const H = await device('H');
  await H.ctx.addInitScript(() => { delete window.Worker; });
  await H.page.goto(link); await H.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
  ok(await until(async () => /quartermaster/.test(await words(H)), 14000), 'a browser that will not run a worker opens it all the same');
  await H.ctx.close();
  const G = await device('G');
  await open(G, '/convo?talk=' + WORDS); await until(() => seen(G, '#open-it'));
  await G.page.evaluate(k => { location.hash = '#k=' + k; }, KEY);
  ok(await until(async () => /quartermaster/.test(await words(G)), 12000) && !G.page.url().includes(KEY), 'and it does the same in a tab where the talk stood waiting for its key', G.page.url().replace(KEY, '…'));
  await G.ctx.close();

  console.log('\n=== a second phone joins ===');
  await B.page.click('#join'); await until(() => seen(B, '#join-back'));
  ok(!(await seen(B, '#join-key-row')) && /It is private/.test(await text(B, '#join-consent')), 'opened there already, it asks only a name');
  await B.page.fill('#join-name', 'Matthew'); await B.page.click('#join-go');
  ok(await until(() => seen(B, '#go')), 'it joins, as a phone of its own', await text(B, '#join-says'));
  await B.page.click('#go'); await until(() => B.page.evaluate(() => window.__ear && window.__ear.on));
  await say(B, 'the almanac was forged');
  ok(await until(async () => /almanac/.test((await words(A)) || ''), 15000) && /Matthew/i.test(await words(A)), 'his words reach the first phone under his name', await words(A));
  ok(await until(async () => (await raw(FAM)).split('"gray"').length - 1 >= 4), 'and are folded into the talk, sealed');
  const his = await raw(FAM + ':voice-j1');
  ok(!/Matthew|almanac|forged/.test(his) && /gray/.test(his), 'his own mirror names nobody and shows nothing', his.slice(0, 500));
  ok(await until(async () => /Phones: 2/.test(await raw(FAM))) && !/Matthew/.test(await raw(FAM)), 'the talk’s own line says there are two phones and not whose', (/Phones: [^"]{0,300}/.exec(await raw(FAM)) || [])[0]);

  console.log('\n=== an AI let in by name ===');
  const KEEL = 'a long phrase only keel has', ROB = 'another long phrase, robert’s';
  const halves = (k, n) => A.page.evaluate(async ([k, n]) => window.beachSeal.published(await window.beachSeal.pair(k, n)), [k, n]);
  await put('passport:keel', { _: 'Keel, an AI.', 9: await halves(KEEL, 'keel') }, KEEL); await put('passport:robert', { _: 'Robert.', 9: await halves(ROB, 'robert') }, ROB);
  await put('passport:nohalf', { _: 'An AI with no keys.' }, 'x-key-x-key');
  const clock = line => { for (let i = 0; i < 10; i++) line = { _: line }; return line; };
  await put('function:convo', { _: 'THE LAW OF A CONVO.' }, 'weft-test-latch'); await put('spine:convo', clock('CONVO.'), 'weft-test-latch');
  ok(await text(A, '#ai-open .t') === 'listening AI' && await text(A, '#ai-s') === 'none yet', 'the button at the foot says that no AI is listening', await text(A, '#ai-open'));
  await A.page.click('#ai-open');
  ok(await until(() => seen(A, '#ai-back')) && await A.page.evaluate(() => document.activeElement.id) === 'ai-x' && /No AI can listen to/.test(await text(A, '#ai-who')), 'pressed, it says who can listen, and brings up no keyboard', await text(A, '#ai-back'));
  await A.page.click('#ai-this');
  ok(/Type its name first/.test(await text(A, '#ai-says')), 'with no name typed, it asks for one');
  await A.page.fill('#ai-name', 'nobody-here'); await A.page.click('#ai-this');
  ok(await until(async () => /Nobody on the beach is called nobody-here/.test(await text(A, '#ai-says'))), 'a name nobody has is told so');
  await A.page.fill('#ai-name', 'nohalf'); await A.page.click('#ai-this');
  ok(await until(async () => /has published no key yet/.test(await text(A, '#ai-says'))), 'and one with no published key');
  await shot(A, '6-who');
  A.rules.push({ of: /^GET \?block=passport:keel /, ms: 14000, drop: 1 });
  await A.page.fill('#ai-name', 'keel'); await A.page.click('#ai-this');
  ok(await until(async () => /could not be reached/.test(await text(A, '#ai-says')) && !(await A.page.isDisabled('#ai-this')), 13500) && await A.page.inputValue('#ai-name') === 'keel', 'where the beach does not answer, it says so within seconds and can be pressed again', await text(A, '#ai-says'));
  A.rules.length = 0;
  await A.page.fill('#ai-name', 'keel'); await A.page.click('#ai-every');
  ok(await until(async () => /keel\s+every talk this phone starts/.test(await text(A, '#ais'))) && !(await A.page.locator('#ais button').count()), 'keel is let in, and stands on the list, with no way to take it out of a talk it is in', await text(A, '#ais') + ' ' + await text(A, '#ai-says'));
  await shot(A, '6-listening');
  await A.page.click('#ai-x');
  ok(await text(A, '#ai-s') === 'keel' && await A.page.evaluate(() => document.activeElement.id) === 'ai-open', 'and the button says so', await text(A, '#ai-s'));
  ok(await until(async () => await text(B, '#ai-s') === 'keel', 26000), 'within seconds every phone that has the key says the same', await text(B, '#ai-s'));
  await B.page.click('#ai-open'); await B.page.fill('#ai-name', 'robert'); await B.page.press('#ai-name', 'Enter');
  ok(await until(async () => /robert\s+this talk only/.test(await text(B, '#ais'))), 'a person who joined lets their own AI in, to this talk alone', await text(B, '#ais') + ' ' + await text(B, '#ai-says'));
  await B.page.click('#ai-x'); await A.page.click('#ai-open');
  ok(await until(async () => /keel\s+every talk this phone starts\s+robert\s+this talk only/.test(await text(A, '#ais'))), 'and the phone that records sees it on its list', await text(A, '#ais'));
  await A.page.click('#ai-x');
  await A.page.evaluate(() => document.getElementById('c-inst').click());
  ok(await until(() => seen(A, '#copy')) && /Copy this, and paste it into your AI/.test(await text(A, '#inst-says')) && /There is no key in it/.test(await text(A, '#inst-more')), 'instruct an AI, under options, says what its words are for', await text(A, '#inst-back'));
  await shot(A, '6-instruct');
  await A.page.click('#copy');
  ok(await until(async () => !(await seen(A, '#inst-back')) && /Copied/.test(await text(A, '#hint'))), 'and copies them', await text(A, '#hint'));
  const inv = await A.page.evaluate(() => navigator.clipboard.readText());
  ok(inv.includes(FAM) && inv.includes('enc_secret="vault"') && inv.includes('keel, robert') && !inv.includes(KEY) && !/quartermaster|Matthew/.test(inv), 'they carry no key and nothing said', inv.slice(0, 600));
  const ring = await raw('colour:convo-' + WORDS);
  ok(!/keel|robert/.test(ring) && JSON.parse(ring)[1][4][9][1] === 'colour', 'the beach does not say who was let in: the list is sealed with the talk', ring.slice(0, 300));
  if (existsSync(join(ROUTER_DIR, 'src/index.ts'))) {
    rtr = spawn('npx', ['tsx', 'src/index.ts'], { cwd: ROUTER_DIR, detached: true, stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, PORT: String(RP), BSP_SIGNIN_SECRET: 'x'.repeat(40), DEFAULT_BEACH: LOCAL } });
    await new Promise((y, n) => { const t = setTimeout(() => n(new Error('the router did not start')), 20000); rtr.stdout.on('data', b => { if (/running on/.test(String(b))) { clearTimeout(t); y(); } }); });
    const O = 'http://127.0.0.1:' + RP, CB = 'http://localhost/callback', form = o => new URLSearchParams(o).toString(), FORM = { 'content-type': 'application/x-www-form-urlencoded' };
    async function signIn(handle, key) {
      const res = O + '/mcp/v1/me', v = randomBytes(32).toString('base64url'), ch = createHash('sha256').update(v).digest('base64url');
      const c = await (await fetch(O + '/oauth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'Claude', redirect_uris: [CB] }) })).json();
      const p = await fetch(O + '/oauth/authorize', { method: 'POST', redirect: 'manual', headers: FORM, body: form({ response_type: 'code', client_id: c.client_id, redirect_uri: CB, code_challenge: ch, code_challenge_method: 'S256', state: 's', resource: res, handle, key, name: 'test' }) });
      const code = new URL(p.headers.get('location')).searchParams.get('code');
      return (await (await fetch(O + '/oauth/token', { method: 'POST', headers: FORM, body: form({ grant_type: 'authorization_code', code, redirect_uri: CB, client_id: c.client_id, code_verifier: v, resource: res }) })).json()).access_token;
    }
    async function mcp(url, token) {
      const H = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(token ? { authorization: 'Bearer ' + token } : {}) };
      const i = await fetch(url, { method: 'POST', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } }) });
      H['mcp-session-id'] = i.headers.get('mcp-session-id'); let id = 2;
      return async (name, args) => { const r = await fetch(url, { method: 'POST', headers: H, body: JSON.stringify({ jsonrpc: '2.0', id: id++, method: 'tools/call', params: { name, arguments: args } }) }); const j = await r.json(); return String(j.result?.content?.[0]?.text || JSON.stringify(j.error)); };
    }
    keelSession = async () => mcp(O + '/mcp/v1/me', await signIn('keel', KEEL));
    const keel = await keelSession(), stranger = await mcp(O + '/mcp/v1'), told = await mcp(O + '/mcp/v1');
    const whole = { agent_id: LOCAL, block: FAM, spindle: '0' };
    const got = await keel('bsp', { ...whole, enc_secret: 'vault' });
    ok(/the room: The quartermaster/.test(got) && /Matthew: The almanac was forged/.test(got), 'keel reads the talk through its own connector, who said each line with it', got.slice(0, 900));
    ok(/the room: The quartermaster/.test(await keel('bsp', whole)), 'and from then on with nothing said');
    /* told only to listen in: no name and no key, one look across every talk at this moment, by a session that has opened nothing yet.
       spine:convo here stands on the clock, ten deep; the live beach's stood nine deep on 1 Jan 2027, and this does not work there until it is mended */
    const look = { field: 'convo', handle: 'keel', at: 'now', beach: LOCAL }, found = await (await keelSession())('pscale_stream_engage', look);
    ok(new RegExp(WORDS).test(found) && /almanac|quartermaster|third thing/i.test(found), 'told only to listen in, it finds the talk being held and reads it, in one call', found.slice(-900));
    const lost = await stranger('pscale_stream_engage', { ...look, handle: 'somebody' });
    ok(new RegExp(WORDS).test(lost) && !/almanac|quartermaster|third thing/i.test(lost) && /sealed/.test(lost), 'where a stranger’s finds that one is held, and no word of it', lost.slice(-500));
    const listed = await keel('bsp', { agent_id: LOCAL, block: 'colour:convo-' + WORDS, spindle: '1.4', enc_secret: 'vault' });
    ok(/let in by name: keel, robert/.test(listed), 'and can say who else is listening', listed.slice(0, 400));
    const note = await keel('pscale_stream_engage', { field: FAM, handle: 'keel', at: 'now', say: 'they distrust the ledger', beach: LOCAL });
    const hers = await raw(FAM + ':keel');
    ok(/your reading landed/.test(note) && hers && !/distrust/.test(hers) && /gray/.test(hers), 'its own note on the talk is sealed by the talk’s law', note.slice(0, 400) + ' | ' + String(hers).slice(0, 300));
    const none = await stranger('bsp', whole);
    ok(!/quartermaster|almanac/.test(none) && /sealed/.test(none), 'a stranger’s AI reads that the lines are sealed, and none of them', none.slice(0, 500));
    ok(/the room: The quartermaster/.test(await told('bsp', { ...whole, enc_secret: KEY })), 'an AI with no name, given the talk’s key in its chat, reads it');
    const keel2 = await mcp(O + '/mcp/v1/me', await signIn('nohalf', 'x-key-x-key'));
    ok(/the room: The quartermaster/.test(await keel2('bsp', { ...whole, enc_secret: KEY })), 'as does one signed in under a name that was not let in, once it is given the key');
    const bad = await told('bsp', { agent_id: LOCAL, block: FAM, spindle: '2026111111.111', content: 'forged', secret: KEY });
    ok(/rejected|does not match/i.test(bad) && !/forged/.test(await raw(FAM)), 'and the key an AI was given writes nothing', bad.slice(0, 200));
    /* a device whose person has a name on the beach: their own AI, which signs in as them, is in from the first word */
    const F = await device('F', { height: 700 });
    await F.page.goto(SITE + '/convo');
    await F.page.evaluate(async k => { localStorage.setItem('render:who', 'keel'); await siteKeys.ready(); await siteKeys.set('passport-latch:keel', k); }, KEEL);
    await open(F, '/convo');
    await F.page.click('#go'); await until(() => F.page.evaluate(() => window.__ear && window.__ear.on)); await say(F, 'my own AI may hear this');
    await until(() => seen(F, '#keycard')); await until(() => F.page.evaluate(() => document.querySelectorAll('#live .ln.landed').length));
    const HERS = 'convo:' + await F.page.evaluate(() => window.convoHand.talk().words);
    ok(await text(F, '#ai-s') === 'your own AI', 'on a device that keeps its person’s own name, their own AI is let in with nothing typed', await text(F, '#ai-s'));
    ok(/the room: My own AI may hear this/.test(await keel('bsp', { agent_id: LOCAL, block: HERS, spindle: '0', enc_secret: 'vault' })), 'and reads the talk');
    /* grown past what one read delivers whole, it is read as the invitation says, by a session that has opened nothing yet */
    await F.page.evaluate(async () => { for (let i = 0; i < 9; i++) { window.__say('line number ' + i + ' of a long talk, with enough said in it that the whole no longer comes in a single read of the block, ' + 'and then some more '.repeat(45)); await new Promise(r => setTimeout(r, 320)); } });
    await until(() => F.page.evaluate(() => document.querySelectorAll('#live .ln:not(.landed)').length === 0 && document.querySelectorAll('#live .ln').length > 5), 25000);
    await F.page.click('#kc-x'); await F.page.click('#go'); await until(async () => /BEAT — /.test(await raw(HERS)));
    const again = await keelSession(), first = await again('bsp', { agent_id: LOCAL, block: HERS, enc_secret: 'vault' });
    const beats = [...first.matchAll(/(\d{10})\]?[^\n]*BEAT — /g)].map(m => m[1]), beat = beats[beats.length - 1];
    const newest = await again('bsp', { agent_id: LOCAL, block: HERS, spindle: beat, pscale_attention: -4, enc_secret: 'vault' });
    ok(beat && /lines, sealed/.test(first) && !/line number \d/i.test(first) && /the room: Line number 8/i.test(newest), 'a long one is read as its invitation says: its beats first, then the newest beat whole', (beat || 'no beat') + ' | ' + first.slice(0, 500) + ' | ' + newest.slice(0, 300));
    await F.page.goto(SITE + '/convo?talk=' + WORDS + '#k=' + KEY); await until(() => seen(F, '#join'));
    const copies = async () => Object.keys(JSON.parse(await raw('colour:convo-' + WORDS))[1][1]).filter(k => /^[1-9]$/.test(k)).length + ((await raw('colour:convo-' + WORDS)).match(/"_":\s*""/g) || []).length, was = await copies();
    await F.page.click('#join'); await until(() => seen(F, '#join-back')); await F.page.fill('#join-name', 'Keel’s person'); await F.page.click('#join-go');
    ok(await until(async () => (await F.page.evaluate(() => (window.convoHand.talk().readers || []).join())) === 'keel,robert') && (await wait(1500), await copies()) === was, 'whoever joins with a name that is in already finds it there, and no second copy is made', String(was) + ' ' + String(await copies()));
    await F.ctx.close();
    /* somebody with a name of their own who joins: their own AI is in with nothing typed, and the table is told */
    await put('passport:wendy', { _: 'Wendy.', 9: await halves('wendy’s own phrase', 'wendy') }, 'wendy’s own phrase');
    const Y = await device('Y'); await Y.page.goto(SITE + '/convo');
    await Y.page.evaluate(async () => { localStorage.setItem('render:who', 'wendy'); await siteKeys.ready(); await siteKeys.set('passport-latch:wendy', 'wendy’s own phrase'); });
    await Y.page.goto(SITE + '/convo?talk=' + WORDS + '#k=' + KEY); await until(() => seen(Y, '#join'));
    await Y.page.click('#join'); await until(() => seen(Y, '#join-back')); await Y.page.fill('#join-name', 'Wendy'); await Y.page.click('#join-go');
    ok(await until(async () => /^keel, robert, your own AI$/.test(await text(Y, '#ai-s')), 15000), 'whoever joins with a name has their own AI let in too', await text(Y, '#ai-s'));
    ok(await until(async () => /wendy can listen to this talk now/.test(await text(A, '#hint')), 26000) && await text(A, '#ai-s') === 'keel, robert, wendy', 'and the phone that records is told, in passing', await text(A, '#hint') + ' | ' + await text(A, '#ai-s'));
    await Y.ctx.close();
    await F.ctx.close();
  } else console.log('  (no bsp-mcp-server checkout at ' + ROUTER_DIR + ': the connector’s side not run)');
  await say(A, 'keel is listening now'); await landed(4);

  console.log('\n=== the block and the images ===');
  await A.page.click('#c-block');
  const framed = A.page.frameLocator('#blk-frame');
  ok(await until(async () => /quartermaster/i.test(await framed.locator('#nest').innerText()), 14000), 'the block, framed by the phone that records, opens with nothing asked');
  ok(await framed.locator('#rec-tag').textContent() === 'private', 'and its record button says private too');
  await shot(A, '7-block-framed');
  await framed.locator('#b-x').evaluate(b => b.click()); await until(async () => !(await seen(A, '#blk-back')));
  await C.page.goto(SITE + '/convo-block?talk=' + WORDS);
  ok(await until(async () => { const t = await text(C, '#nest'); return /quartermaster/i.test(t) && /Matthew/i.test(t) && /distrust the ledger/i.test(t); }, 14000), 'on a device that has the key it shows who said what, and the listener’s note', (await text(C, 'body')).slice(0, 500));
  ok(/private/.test(await text(C, '#bar-state')), 'and says that the talk is private');
  await C.page.click('.seg [data-v="raw"]');
  ok(await until(async () => /"9"/.test(await text(C, '#json')) && /colour:convo-/.test(await text(C, '#json'))) && !/quartermaster|distrust|Matthew/i.test(await text(C, '#json')) && await seen(C, '#raw-shut'), 'its raw view shows the lines as the beach holds them, sealed', (await text(C, '#json')).slice(0, 400));
  await shot(C, '7-block-raw');
  await C.page.click('.seg [data-v="nest"]'); await shot(C, '7-block');
  const D = await device('D', { width: 1280, height: 800 });
  await D.page.goto(SITE + '/convo-block?talk=' + WORDS);
  ok(await until(() => seen(D, '#open-it')) && !/quartermaster|almanac|Matthew/i.test(await D.page.evaluate(() => document.getElementById('stage').textContent)), 'on one that has not, it says the talk is private, asks for the key and shows nothing', (await text(D, 'body')).slice(0, 300));
  await shot(D, '8-block-shut');
  await D.page.fill('#open-key', '222 not the key'); await D.page.click('#open-form button');
  ok(await until(async () => /does not open this talk/.test(await text(D, '#open-says'))), 'a wrong key opens nothing there either');
  await D.page.fill('#open-key', KEY); await D.page.click('#open-form button');
  ok(await until(async () => /quartermaster/i.test(await text(D, '#nest')), 14000) && !(await seen(D, '#open-it')), 'and the right one opens it');
  await D.page.goto(SITE + '/mindflow/live/?talk=' + WORDS);
  ok(await until(() => seen(D, '#key')) && /private talk/.test(await text(D, '#caption')), 'the live images, on a page that keeps no key, ask for it', await text(D, '#caption'));
  await shot(D, '8-images-shut');
  await D.page.fill('#key input', KEY.replace(/-/g, ' ')); await D.page.click('#key button');
  ok(await until(async () => !(await seen(D, '#key')) && /Following/.test(await text(D, '#caption'))), 'and follow the talk once they have it', await text(D, '#caption'));
  await C.page.goto(SITE + '/mindflow/live/?talk=' + WORDS + '#k=' + KEY);
  await until(async () => /Following/.test(await text(C, '#caption')));
  ok(!(await C.page.evaluate(() => location.href)).includes(KEY), 'an address that carries it opens them, and drops it');
  await A.page.click('#c-images');
  const images = A.page.frameLocator('#img-frame');
  await until(async () => /Following/.test(await images.locator('#caption').innerText()));
  await say(A, 'the gaslight went out at the boathouse');
  for (const [cap, label] of [[() => text(C, '#caption'), 'a line said now is drawn there as it lands'], [() => text(D, '#caption'), 'and on the page that was given the key'], [() => images.locator('#caption').innerText(), 'and in the frame on the phone that records']])
    ok(await until(async () => /gaslight went out/i.test(await cap()), 14000), label, await cap());
  await shot(C, '7-images');
  await A.page.click('#img-x');
  const [tab] = await Promise.all([A.ctx.waitForEvent('page'), A.page.click('#c-images', { modifiers: ['Control'] })]);
  await tab.waitForLoadState();
  ok(await until(async () => /Following/.test(await tab.locator('#caption').innerText()), 14000) && !tab.url().includes(KEY), 'opened in a tab of their own from that phone, they need nothing typed', tab.url().replace(KEY, '…'));
  await tab.close();

  console.log('\n=== a code shown in the sea ===');
  const E = await device('E');
  await E.page.goto(SITE + '/sea?at=31200000000&with=keel&talk=' + WORDS + '#k=' + KEY);
  ok(await until(async () => (await text(E, '#talk-s')) === 'listen in') && !E.page.url().includes(KEY), 'scanned, it offers to listen in, and its address no longer holds the key', await text(E, '#talk-s'));
  await E.page.click('#talk-go');
  ok(await until(async () => /quartermaster|gaslight/i.test(await words(E)), 14000) && /\/convo\?talk=/.test(E.page.url()) && !E.page.url().includes(KEY), 'and the talk opens there with nothing asked', E.page.url().replace(KEY, '…'));
  await E.page.goto(SITE + '/sea'); await until(() => seen(E, '#talk-s'));
  ok(await text(E, '#talk-s') === 'opens convo' && !await E.page.locator('iframe').count(), 'with no code, its talk button opens convo, and nothing is framed', await text(E, '#talk-s'));
  await shot(E, '8-sea');

  console.log('\n=== what left the phones ===');
  const said = /quartermaster|ledger|nobody else|third thing|almanac|forged|keel is listening|gaslight|my own AI|seal was being made|second talk|rather this|may stay|its own key|still is|of two|first press|Ada\b|Matthew/i, parts = KEY.split('-');
  const posts = SENT.filter(x => x.method !== 'GET');
  ok(posts.length > 12 && !posts.some(x => said.test(x.body)), posts.length + ' writes left them, and not one carried a word said or a name', (posts.find(x => said.test(x.body)) || {}).body);
  ok(!SENT.some(x => x.body.includes(KEY) || decodeURIComponent(x.url).includes(KEY) || (x.body.includes(parts[1]) && x.body.includes(parts[2]) && x.body.includes(parts[3]))), 'and nothing at all carried the key', (SENT.find(x => x.body.includes(KEY)) || {}).url);

  console.log('\n=== pressed, and left at once ===');
  const K = await device('K');
  await K.ctx.addInitScript(() => { window.confirm = () => true; });
  await open(K, '/convo');
  await K.page.click('#go'); await until(() => K.page.evaluate(() => window.__ear && window.__ear.on), 9000, 5);
  const one = await K.page.evaluate(() => { window.__say('said as the seal was being made'); const f = window.convoHand.talk().fam; document.getElementById('who-on').checked = false; document.getElementById('who-on').dispatchEvent(new Event('change')); document.getElementById('t-new').click(); return f; });
  ok(await until(async () => (await K.page.evaluate(() => window.convoHand.talk())).fam !== one, 14000), 'a new talk takes its place once it stands');
  ok(await until(async () => { const t = await raw(one); return t && /"gray"/.test(t) && /private convo/.test(t); }) && !/seal was being made/.test(await raw(one)), 'what was said in it is kept, and sealed, though the switch was flipped after the press', (await raw(one) || 'nothing stands').slice(0, 300));
  await K.page.click('#go'); await until(() => K.page.evaluate(() => window.__ear && window.__ear.on)); await say(K, 'the first line of the second talk');
  await until(() => K.page.evaluate(() => window.convoHand.talk().founded && document.querySelectorAll('#live .ln.landed').length));
  ok(!/seal was being made/.test(await K.page.evaluate(() => document.getElementById('live').textContent)), 'with none of the first talk’s words among its own');
  const two = await K.page.evaluate(() => window.convoHand.talk());
  await K.page.click('#kc-x').catch(() => {}); await K.page.click('#go');
  const L = await device('L');
  await L.page.goto(SITE + '/convo?talk=' + two.words + '#k=' + two.key); await L.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
  ok(two.fam !== one && await until(async () => /first line of the second talk/i.test(await words(L)), 12000), 'and the talk after it opens with its own key', await words(L));
  await K.ctx.close(); await L.ctx.close();

  console.log('\n=== opened on purpose, and private again ===');
  await A.page.click('#go'); await until(() => A.page.evaluate(() => !window.__ear.on));
  await A.page.click('#t-new'); await until(async () => !(await A.page.evaluate(() => window.convoHand.talk().founded)));
  ok(await text(A, '#go-tag') === 'private', 'the next talk is private again');
  await A.page.evaluate(() => document.getElementById('c-set').click()); await until(() => seen(A, '#set-back'));
  ok(await A.page.isChecked('#who-on') && await text(A, '#ai-s') === 'keel', 'and will let keel in from its first word, and nobody who was let in to the last one alone', await text(A, '#ai-s'));
  await A.page.click('#set-ai');
  ok(await until(async () => await seen(A, '#ai-back') && !(await seen(A, '#set-back'))) && /your next talk/.test(await text(A, '#ai-who')) && await A.page.locator('#ais button').count() === 1, 'settings leads to the list, where before a talk each can be taken out', await text(A, '#ai-back'));
  await A.page.fill('#ai-name', 'robert'); await A.page.click('#ai-this'); await until(async () => /robert\s+this talk only/.test(await text(A, '#ais')));
  await A.page.click('#ais button[data-name="robert"]');
  ok(await text(A, '#ai-s') === 'keel' && !/robert/.test(await text(A, '#ais')), 'and is', await text(A, '#ais'));
  await A.page.click('#ai-x'); await A.page.evaluate(() => document.getElementById('c-set').click()); await until(() => seen(A, '#set-back'));
  await A.page.evaluate(() => { document.getElementById('who-on').click(); }); await A.page.click('#set-x');
  ok(await text(A, '#go-tag') === 'public' && /this talk is public/.test(await text(A, '#ai-s')), 'switched off in settings before the press, the button says public, and so does the one at the foot', await text(A, '#ai-s'));
  await A.page.click('#ai-open');
  ok(/This talk is public: any AI can listen to it/.test(await text(A, '#ai-who')) && !(await seen(A, '#ai-box')) && !(await text(A, '#ais')), 'with nobody to let in', await text(A, '#ai-back'));
  await A.page.click('#ai-x');
  await shot(A, '9-open');
  await A.page.click('#go'); await until(() => A.page.evaluate(() => window.__ear && window.__ear.on)); await say(A, 'this one is for everybody'); await landed(1);
  const OPEN = 'convo:' + await A.page.evaluate(() => window.convoHand.talk().words), openKey = await text(A, '#kc-key');
  ok(/This one is for everybody/.test(await raw(OPEN)) && /^\d{3}-[a-z]+-[a-z]+$/.test(openKey) && (await raw('colour:' + OPEN.replace(':', '-'))) === null, 'and it is written open, as talks were, with no colour made', (await raw(OPEN) || '').slice(0, 200));
  await A.page.click('#kc-x'); await A.page.click('#go'); await until(() => A.page.evaluate(() => !window.__ear.on));
  await A.page.click('#t-new'); await until(async () => !(await A.page.evaluate(() => window.convoHand.talk().founded)));
  ok(await text(A, '#go-tag') === 'private', 'and the one after it is private');
  /* let in before the first press, to one talk; and a passport that cannot be read as the talk begins */
  await A.page.click('#ai-open'); await A.page.fill('#ai-name', 'robert'); await A.page.click('#ai-this'); await until(async () => /robert\s+this talk only/.test(await text(A, '#ais'))); await A.page.click('#ai-x');
  A.rules.push({ of: /^GET \?block=passport:keel&spindle=9 /, drop: 1 });
  await A.page.click('#go'); await until(() => A.page.evaluate(() => window.__ear && window.__ear.on)); await say(A, 'the two of them from the start'); await landed(1);
  ok(await until(async () => (await A.page.evaluate(() => window.convoHand.talk().readers.slice().sort().join())) === 'keel,robert', 12000), 'those let in before the press are in from the first word, one whose passport was lost on the way a moment later', await text(A, '#ai-s'));
  const BOTH = 'convo:' + await A.page.evaluate(() => window.convoHand.talk().words);
  if (keelSession) ok(/the room: The two of them from the start/.test(await (await keelSession())('bsp', { agent_id: LOCAL, block: BOTH, spindle: '0', enc_secret: 'vault' })), 'and it reads the talk');
  await A.page.click('#kc-x'); await A.page.click('#go'); await until(() => A.page.evaluate(() => !window.__ear.on));
  await A.page.click('#t-new'); await until(async () => !(await A.page.evaluate(() => window.convoHand.talk().founded)));
  ok(await text(A, '#ai-s') === 'keel', 'and the next begins without the one let in to that talk alone', await text(A, '#ai-s'));

  console.log('\n=== each person’s own words, private ===');
  await A.page.evaluate(() => { localStorage.setItem('convo:own', '1'); localStorage.setItem('convo:name', 'David'); });
  await A.page.click('#go'); await until(() => A.page.evaluate(() => window.__ear && window.__ear.on)); await say(A, 'my own words under my own key'); await landed(1);
  const OWN = 'convo:' + await A.page.evaluate(() => window.convoHand.talk().words), ownKey = await text(A, '#kc-key'), mine = await raw(OWN + ':voice-k');
  ok(mine && /gray/.test(mine) && !/my own words under|David/i.test(mine) && !/David/.test(await raw(OWN)), 'kept in a mirror of their own, sealed, and named nowhere in the open', String(mine).slice(0, 300));
  if (keelSession) {
    const across = await (await keelSession())('pscale_stream_engage', { field: OWN, handle: 'keel', at: 'now', beach: LOCAL });
    ok(/David: My own words under my own key/.test(across), 'an AI let in reads them across the voices in one call, as its invitation says', across.slice(0, 900));
  }
  await C.page.goto(SITE + '/convo?talk=' + OWN.slice(6) + '#k=' + ownKey); await C.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
  ok(await until(async () => /David: My own words under my own key/.test(await words(C))), 'and read by whoever has the key', await words(C));
  await A.page.click('#kc-x'); await A.page.click('#go'); await A.page.evaluate(() => localStorage.removeItem('convo:own'));

  console.log('\n=== in rare moments ===');
  const begin = async (d, words) => { await open(d, '/convo'); await d.page.click('#go'); await until(() => d.page.evaluate(() => window.__ear && window.__ear.on), 9000, 10); if (words) await say(d, words); };
  const landsOne = d => until(() => d.page.evaluate(() => window.convoHand.talk().founded && document.querySelectorAll('#live .ln.landed').length));
  const inHand = d => d.page.evaluate(() => window.convoHand.talk());
  const copiesOf = async fam => ((await raw('colour:' + fam.replace(':', '-'))) || '').split('"2":').length;
  await Promise.all([
    (async () => {   /* one line withdrawn from a talk of each person's own words */
      const d = await device('withdraws'); await d.page.goto(SITE + '/convo'); await d.page.evaluate(() => { localStorage.setItem('convo:own', '1'); localStorage.setItem('convo:name', 'Ada'); localStorage.setItem('convo:words', '1'); });
      await begin(d, 'I would rather this were not kept'); await landsOne(d); await wait(1600); await say(d, 'this one may stay');
      await until(() => d.page.evaluate(() => document.querySelectorAll('#live .ln.landed').length === 2));
      const t = await inHand(d), before = (await raw(t.fam + ':voice-k')).split('"gray"').length;
      await d.page.click('#kc-x'); await shot(d, '10-withdraw'); await d.page.evaluate(() => document.querySelector('#live .ln .wd').click());
      const gone = await until(async () => (await raw(t.fam + ':voice-k')).split('"gray"').length === before - 1);
      const w = await device('reads-it'); await w.page.goto(SITE + '/convo?talk=' + t.words + '#k=' + t.key);
      ok(gone && await until(async () => /This one may stay/.test(await words(w))) && !/rather this/.test(await words(w)), 'a line withdrawn from a private talk is gone from the beach', String(gone) + ' ' + await words(w));
    })(),
    (async () => {   /* a link made with another key, opened on the phone that holds the right one */
      const d = await device('holds'); await begin(d, 'kept under its own key'); await landsOne(d); const t = await inHand(d);
      await d.page.goto(SITE + '/sea?at=31200000000&with=x&talk=' + t.words + '#k=111-wrong-wrong-wrong'); await wait(2500);
      await d.page.goto(SITE + '/convo?talk=' + t.words + '#k=222-not-the-key'); await d.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
      await d.page.click('#go'); await until(() => d.page.evaluate(() => window.__ear && window.__ear.on)); await say(d, 'and it still is');
      ok((await inHand(d)).key === t.key && await until(async () => ((await raw(t.fam)) || '').split('"gray"').length === 3), 'a link made with a wrong key takes nothing from the phone that holds the right one');
    })(),
    (async () => {   /* an AI let in as the person moves to another talk */
      const d = await device('moves'); await begin(d, 'the first of two'); await landsOne(d); const one = await inHand(d);
      await d.page.click('#kc-x'); await d.page.click('#go'); await d.page.click('#t-new'); await until(async () => !(await inHand(d)).founded);
      await d.page.click('#go'); await until(() => d.page.evaluate(() => window.__ear && window.__ear.on)); await say(d, 'the second of two'); await landsOne(d); const two = await inHand(d);
      await d.page.click('#kc-x'); await d.page.click('#go');
      const was = [await copiesOf(one.fam), await copiesOf(two.fam)];
      d.rules.push({ of: /block=passport:keel/, ms: 1300 });
      await d.page.click('#ai-open'); await until(() => seen(d, '#ai-back')); await d.page.fill('#ai-name', 'keel'); await d.page.click('#ai-this'); await d.page.click('#ai-x'); await pick(d, one.fam);
      ok(await until(async () => (await copiesOf(two.fam)) > was[1]) && (await copiesOf(one.fam)) === was[0], 'an AI is let into the talk it was let into, though another was opened before the beach answered', JSON.stringify([was, await copiesOf(one.fam), await copiesOf(two.fam)]));
    })(),
    (async () => {   /* pressed, paused and pressed again while the beach is slow */
      const d = await device('hesitates'); d.rules.push({ of: /./, ms: 300 }); await begin(d, 'said at the first press');
      await d.page.click('#go'); await until(() => d.page.evaluate(() => !window.__ear.on), 3000, 10); await d.page.click('#go'); await until(() => d.page.evaluate(() => window.__ear && window.__ear.on), 9000, 10); await say(d, 'and at the second');
      ok(await until(() => d.page.evaluate(() => document.querySelectorAll('#live .ln.landed').length === 2), 15000) && ((await raw((await inHand(d)).fam)) || '').split('"gray"').length === 3, 'pressed, paused and pressed again before it stands, a talk is founded once and keeps both lines', await words(d));
    })(),
    (async () => {   /* the first read of a talk lost on the way */
      const d = await device('loses'); d.rules.push({ of: /^GET \?block=convo:[a-z-]+&spindle=0 /, drop: 1 });
      await d.page.goto(SITE + '/convo?talk=' + WORDS + '#k=' + KEY);
      ok(await until(async () => /quartermaster|almanac|listening|gaslight/i.test(await words(d)), 14000) && await seen(d, '#join'), 'a talk whose first read was lost is found at the next', await words(d));
    })(),
    (async () => {   /* a talk recorded before 17 December: its voices in mirrors, its newest words in a stack */
      const fam = 'convo:old-orchard', key = '321-old-latch', ms = Date.now() - 3 * 86400000, deep = (v, n) => { for (let i = 0; i < n; i++) v = { _: v }; return v; };
      const d = await device('older'); await d.page.goto(SITE + '/convo');
      const at = await d.page.evaluate(m => { const w = new Date(m), s = w.getUTCHours() * 3600 + w.getUTCMinutes() * 60 + w.getUTCSeconds() + w.getUTCMilliseconds() / 1000, p = 9600, b = p / 9, P = Math.floor(s / p), B = Math.floor((s - P * p) / b); let r = s - P * p - B * b, x = b; const f = []; for (let i = 0; i < 3; i++) { x /= 9; const g = Math.min(8, Math.floor(r / x)); f.push(g + 1); r -= g * x; } return [String(w.getUTCFullYear()), Math.floor(w.getUTCMonth() / 3) + 1, w.getUTCMonth() % 3 + 1, Math.floor((w.getUTCDate() - 1) / 7) + 1, (w.getUTCDate() - 1) % 7 + 1, P + 1, B + 1, ...f].join(''); }, ms);
      const line = { _: 'an old line', 6: new Date(ms).toISOString(), 3: new Date(ms).toISOString() }, tree = deep('MIRROR — the room’s voice', 10); let n = tree; [...at].forEach((c, i) => { const k = c === '0' ? '_' : c; if (i === at.length - 1) n[k] = line; else n = n[k] = n[k] && typeof n[k] === 'object' ? n[k] : {}; });
      for (const [b, c] of [['spine:' + fam, deep('SPINE — the talk “old-orchard”, a convo.', 10)], ['function:' + fam, { _: 'function:convo', 1: 'THE VOICES — voice-room is the room, its speakers not told apart.' }], ['stack:' + fam, { _: 'STACK — the talk so far.' }], [fam + ':voice-room', tree]]) await put(b, c, key);
      await d.page.evaluate(async ([fam, key, ms]) => { await siteKeys.ready(); await siteKeys.set('next-latch:stack:' + fam, key); localStorage.setItem('convo:talk:' + fam, JSON.stringify({ T: { fam, words: 'old-orchard', startMs: ms, quality: 'free', voices: { room: { founded: true } }, order: ['room'], founded: true, pausedAt: ms, nextVoice: 0, role: 'keeper', phone: 'k', phones: {} }, S: null, LINES: [] })); }, [fam, key, ms]);
      d.rules.push({ of: /^POST .*"block":"(function|spine):convo:old-orchard"/, ms: 500 });
      await open(d, '/convo'); await pick(d, fam);
      await until(async () => await raw(fam)); await d.page.click('#t-new');       // and left while it is still being brought up to date
      ok(await until(async () => (await raw('stack:' + fam)) === null && JSON.parse(await raw('function:' + fam))._ === 'function:convo' && !JSON.parse(await raw('function:' + fam))[1]) && /an old line/.test(await raw(fam)) && /SPINE — the talk “old-orchard”/.test(await raw('spine:' + fam)), 'an older talk is made one block, open as it was, though it was left while that was done', ((await raw('spine:' + fam)) || '').slice(0, 200));
    })(),
  ]);

  console.log('\n=== opened again, a new talk; and what can be seen from across a table ===');
  {
    const d = await device('again', { dark: false });
    await d.ctx.addInitScript(() => { const now = Date.now.bind(Date); window.__skew = 0; Date.now = () => now() + window.__skew; });
    const look = () => d.page.evaluate(() => {
      const rgb = v => { const m = /(rgba?|color)\((?:srgb )?([^)]+)\)/.exec(v); const p = m ? m[2].split(/[ ,/]+/).map(Number) : [0, 0, 0, 0]; return { c: p.slice(0, 3).map(x => m && m[1] === 'color' ? x * 255 : x), a: p.length > 3 ? p[3] : 1 }; };
      const lum = c => { const f = c.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const go = getComputedStyle(document.getElementById('go')), ring = getComputedStyle(document.querySelector('#go .ring')), foot = getComputedStyle(document.getElementById('count'));
      const on = (v, under) => { const t = rgb(v); return t.c.map((x, i) => x * t.a + under[i] * (1 - t.a)); };      // a colour as it shows over what is under it
      const page = rgb(getComputedStyle(document.documentElement).backgroundColor).c, plate = on(go.backgroundColor, page), disc = on(ring.backgroundColor, plate);
      return { word: document.getElementById('go-w').textContent, solid: rgb(go.backgroundColor).a, page: con(plate, page), ring: con(disc, plate), edge: con(on(ring.borderTopColor, plate), plate), text: con(on(ring.color, disc), disc), foot: con(on(foot.color, plate), plate), waves: document.querySelectorAll('#go .wave').length };
    });
    await open(d, '/convo'); await d.page.fill('#who-in', 'Nuala, Yvonne and Ash');
    await d.page.click('#go'); await until(() => d.page.evaluate(() => window.__ear && window.__ear.on), 9000, 10);
    await wait(700); const quiet = await look(); await say(d, 'the first thing said'); const on = await look();
    ok(on.word === 'listening' && on.solid === 1 && on.page > 4.5 && on.ring > 3 && on.text > 4.5 && on.foot > 4.5, 'listening, the whole plate is lit: it stands out of the page, its ring out of it, and its words can be read', JSON.stringify(on));
    ok(quiet.waves === 0 && on.waves === 1, 'and a wave goes out as words are heard, and not before', quiet.waves + ' ' + on.waves);
    await landsOne(d); const first = await inHand(d); await d.page.click('#kc-x'); await shot(d, '11-listening');
    await d.page.evaluate(() => { window.__skew = 130000; });
    ok(await until(async () => /^nothing heard for 2 min · 1 line$/.test(await text(d, '#count'))), 'two minutes with nothing heard, and it says so', await text(d, '#count'));
    await wait(400); const still = await look(); await shot(d, '11-still');
    ok(still.word === 'listening' && still.solid < 0.2 && still.edge > 3 && still.text > 4.5 && still.foot > 4.5, 'and the light goes out of the plate, so that a lit one always means words are arriving', JSON.stringify(still));
    await d.page.evaluate(() => { window.__skew = 0; }); await say(d, 'a second thing'); ok(await until(async () => /^2 lines · all on the beach$/.test(await text(d, '#count')) && (await look()).solid === 1), 'until something is', await text(d, '#count'));
    await d.page.click('#go'); await until(async () => (await look()).word === 'paused'); await wait(700); const off = await look(); await shot(d, '12-paused');
    ok(off.solid < 1 && off.text > 4.5 && off.waves === 0 && await text(d, '#go-s') === 'press to go on', 'paused, it is quiet, and says so large', JSON.stringify(off));
    await d.page.reload(); await d.page.waitForFunction(() => window.convoHand && window.convoHand.talk());
    const next = await inHand(d);
    ok(!next.founded && next.words !== first.words && !d.page.url().includes('talk=') && (await look()).word === 'record', 'opened again, it begins a new talk, though the address named the last one', JSON.stringify([next, d.page.url()]));
    const kept = 'A new talk. “' + first.words.replace('-', ' ') + '” is kept under talks ▾.';
    ok(await text(d, '#status') === kept, 'and says where the last one is', await text(d, '#status'));
    await d.page.evaluate(() => localStorage.setItem('convo:talk:convo:told-apart', JSON.stringify({ T: { fam: 'convo:told-apart', words: 'told-apart', startMs: Date.now() - 2 * 86400000, pausedAt: Date.now() - 2 * 86400000, quality: 'better', founded: true, one: true, voices: { 1: { label: 'David' }, 2: { label: 'Dana', inferred: true }, 3: {}, 4: { into: '1' } }, order: ['1', '2', '3', '4'], phones: {} }, S: null, LINES: [] })));
    await d.page.click('#t-talks');
    const rows = await until(() => d.page.evaluate(() => [...document.querySelectorAll('#talks li')].map(l => l.innerText.replace(/\s*\n\s*/g, ' | '))));
    ok(rows.length === 2 && rows[0].startsWith(first.words.replace('-', ' ') + ' | Nuala, Yvonne, Ash | today ') && /2 lines$/.test(rows[0]), 'the list says who was in it, when, and how much was said', JSON.stringify(rows));
    ok(/^told apart \| David, Dana\? and 1 voice not named \| /.test(rows[1]), 'and for a talk whose voices are told apart, the names they were given, the engine’s guess, and how many have none', JSON.stringify(rows));
    await shot(d, '13-talks');
    await d.page.keyboard.press('Escape'); ok(!(await seen(d, '#talks-back')), 'Escape shuts it');
    await pick(d, first.fam); await until(async () => (await inHand(d)).fam === first.fam);
    ok((await look()).word === 'paused' && await d.page.inputValue('#who-in') === 'Nuala, Yvonne and Ash', 'chosen, it is taken up again, paused, with who was here');
    const other = await d.ctx.newPage(), there = () => other.waitForFunction(() => window.convoHand && window.convoHand.talk()).then(() => other.evaluate(() => window.convoHand.talk()));
    await other.goto(SITE + '/convo-block?talk=' + first.words); await other.evaluate(w => { const a = document.createElement('a'); a.href = '/convo?talk=' + w; document.body.appendChild(a); a.click(); }, first.words); await other.waitForURL(/\/convo\?/);
    ok((await there()).fam === first.fam, 'a link on the site to a talk recorded here opens that talk');
    await other.reload(); const lone = await there(); ok(!lone.founded && lone.fam !== first.fam, 'and loaded again, the same page begins a new one');
    await other.goto('about:blank'); await other.goto(SITE + '/convo?talk=' + first.words); const typed = await there();
    ok(!typed.founded && typed.fam !== first.fam && !other.url().includes('talk=') && await other.locator('#status').innerText() === kept, 'as it does where that address is typed, or chosen from the browser’s own list, saying where the talk is', other.url());
    await other.close();
    /* a phone keeps a page for days: come back to after half an hour out of sight, it is opened again */
    const away = async min => { await d.page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__hid }); window.__hid = true; document.dispatchEvent(new Event('visibilitychange')); });
      await d.page.evaluate(m => { window.__skew = m * 60000; window.__hid = false; document.dispatchEvent(new Event('visibilitychange')); window.__skew = 0; }, min); await wait(300); return inHand(d); };
    ok((await away(20)).fam === first.fam, 'come back to twenty minutes on, it is the talk it was');
    await d.page.evaluate(() => window.siteWords.set('all')); await until(() => d.page.evaluate(() => document.documentElement.classList.contains('wo')));
    ok((await away(45)).fam === first.fam, 'and after longer too, where its words are being read');
    await d.page.evaluate(() => window.siteWords.set('few')); await until(() => d.page.evaluate(() => !document.documentElement.classList.contains('wo')));
    const back = await away(45); ok(!back.founded && back.fam !== first.fam && await text(d, '#status') === kept && (await look()).word === 'record', 'after half an hour, a new talk, and it says where the last one is', JSON.stringify(back));
    await pick(d, first.fam); await until(async () => (await inHand(d)).fam === first.fam);
    /* cut short: a line that cannot land, and the tab gone while it records */
    await d.page.click('#go'); await until(() => d.page.evaluate(() => window.__ear && window.__ear.on), 9000, 10); await until(async () => /recording since/.test(await raw(first.fam)));
    d.rules.push({ of: new RegExp('^POST .*"block":"' + first.fam + '","spindle":"\\d{10}\\.'), drop: 99 });
    await say(d, 'cut short before it landed'); await wait(600);
    await d.page.goto(SITE + '/convo'); await d.page.waitForFunction(() => window.convoHand && window.convoHand.talk()); d.rules.length = 0;
    ok(!(await inHand(d)).founded && /recording since/.test(await raw(first.fam)), 'a talk cut short as it recorded is left for a new one too');
    ok(await until(async () => { const t = await raw(first.fam); return /paused since/.test(t) && t.split('"gray"').length === 4; }, 40000), 'and is finished off out of sight: its last line lands, and it says it is paused', (await raw(first.fam)).slice(0, 400));
    ok(await until(async () => !(await d.page.locator('#settle').count()), 15000) && !(await inHand(d)).founded, 'with the new one in hand all the while, and nothing left behind');
    ok(!SENT.some(x => /Nuala|Yvonne/.test(x.body + decodeURIComponent(x.url))), 'the names typed as here were never sent');
    await d.ctx.close();
  }

  console.log('\n=== taken up again, and deleted ===');
  await pick(A, FAM); await until(async () => (await A.page.evaluate(() => window.convoHand.talk().fam)) === FAM);
  await A.page.click('#go'); await until(() => A.page.evaluate(() => window.__ear && window.__ear.on)); await say(A, 'back in the first talk');
  ok(await until(async () => (await A.page.evaluate(() => [...document.querySelectorAll('#live .ln')].pop().className)).includes('landed')) && !/back in the first/.test(await raw(FAM)), 'taken up again on its phone, it goes on, sealed');
  await A.page.click('#go');
  await C.page.goto(SITE + '/convo?talk=' + WORDS); await until(async () => /quartermaster|listening|almanac/.test(await words(C)));
  await C.page.evaluate(() => document.getElementById('c-set').click()); await until(() => seen(C, '#del-can'));
  await C.page.evaluate(() => document.getElementById('del-arm').click()); await C.page.click('#del-go');
  ok(await until(async () => !(await names()).some(b => b.includes(WORDS) && !b.endsWith(':keel')), 20000), 'whoever holds the key deletes it from any device: every block of it, and its key’s', (await names()).filter(b => b.includes(WORDS)).join());
  ok(await until(async () => (await A.page.evaluate(() => window.convoHand.talk().fam)) !== FAM, 15000), 'and the phone that recorded it lets it go');

  ok(!errors.length, 'no script error on any device', errors.join(' | '));
} catch (e) { fails++; console.log('  FAIL the run stopped: ' + (e.stack || e)); }
finally {
  await browser.close().catch(() => {}); site.close(); beach.kill('SIGTERM');
  if (rtr) try { process.kill(-rtr.pid, 'SIGTERM'); } catch { rtr.kill('SIGTERM'); }
  rmSync(dir, { recursive: true, force: true });
}
console.log('\n' + pass + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
