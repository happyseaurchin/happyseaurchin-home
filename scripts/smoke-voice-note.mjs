#!/usr/bin/env node
/* smoke-voice-note.mjs — a voice note left at a place in the sea, end to end (1 Jan 2027, lane listening.1; function:voice-note).
 *
 * Serves this repo as Vercel serves it, stands the real beach handler (a pscale-beach checkout) in for beach.happyseaurchin.com on
 * this machine, reads the earth map live and writes nothing to it, and stands in for Google: its sign-in, its Drive, and the
 * recordings kept there. The browser's own made-up microphone is recorded. Nothing reaches the live beach or anybody's Drive.
 * It holds that:
 *   - the microphone opens a card: a voice, or the same in words, or a longer talk in Convo, told the place;
 *   - a recording is kept on the device with its own fingerprint, and heard back; the card closed while it records keeps it;
 *   - nothing is written without a sound anybody can hear: no link, a link to nothing, to a file not shared, to another recording;
 *   - gone off for its link and back, it waits, at the place it was said, with its words; then one line stands, its link at 1 and its
 *     fingerprint at 2, and nothing of it stays on the device;
 *   - with the site's Google client, one press puts it in a folder of its own, seeing nothing else of the Drive, and leaves it;
 *   - somebody else there sees two, plays one straight from its maker's Drive with no cookie, and is told when a byte of it has
 *     changed, when its size has, when it isn't shared, and when it has gone;
 *   - its own link opens on it for anybody; its person takes it away, asked once more, and its link goes with it;
 *   - a talk put at the place stands in the same list and leads to its book;
 *   - what anybody may have written in a line or a link is shown as words, never run.
 *
 *   BEACH_DIR=../pscale-beach NODE_PATH=$(npm root -g) node scripts/smoke-voice-note.mjs [--shots <dir>]
 */
import http from 'node:http';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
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
const BP = 20000 + Math.floor(Math.random() * 900), RP = BP + 1000, dir = mkdtempSync(join(tmpdir(), 'voice-note-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts/local-beach.mjs'), '--dir', dir, '--port', String(BP), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
const LOCAL = 'http://127.0.0.1:' + BP, WIRE = LOCAL + '/.well-known/pscale-beach', LIVE = 'https://beach.happyseaurchin.com';
await until(async () => (await fetch(WIRE)).ok);
const put = (block, content, new_lock) => fetch(WIRE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ block, content, new_lock }) });
const names = async () => ((await (await fetch(WIRE)).json()).blocks || []).map(b => typeof b === 'string' ? b : b.name);

/* ── the browsers: each a device of its own, everything it sends the beach kept to be looked through ── */
const SENT = [];
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
async function device(name, { width = 390, height = 844, dark = true } = {}) {
  const rules = [];   // what this device's beach answers late, or not at all: { of: what the request must match, ms, drop }
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'en-GB', timezoneId: 'Europe/London', colorScheme: dark ? 'dark' : 'light', permissions: ['clipboard-read', 'clipboard-write', 'microphone'], deviceScaleFactor: 1 });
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
const text = (d, sel) => d.page.locator(sel).innerText().catch(() => '');
const seen = (d, sel) => d.page.locator(sel).isVisible().catch(() => false);



/* ── the walk ── */
const deep = (t, n) => { let o = t; for (let i = 0; i < n; i++) o = { _: o }; return o; };
const get = async b => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(b)); return r.status === 404 ? null : r.json(); };
const EARTH = {}; const DRIVE = { files: {}, n: 0, log: [] }; const ALIVE = {}; let CLIENT = '';
const pic = async (d, n, sizes = [[412, 807], [320, 568], [844, 390], [1280, 800]]) => { if (!SHOTS) return; const was = d.page.viewportSize(); for (const [w, h] of sizes) { await d.page.setViewportSize({ width: w, height: h }); await wait(350); await d.page.screenshot({ path: join(SHOTS, n + '-' + w + '.png') }); } await d.page.setViewportSize(was); await wait(200); };
async function world(d) {
  await d.ctx.route(u => u.hostname === 'earth.beach.happyseaurchin.com', async r => { const u = r.request().url(); if (r.request().method() !== 'GET') return r.abort(); EARTH[u] ||= execFileSync('curl', ['-s', u], { maxBuffer: 64 * 1048576 }); return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: EARTH[u] }); });
  await d.ctx.route(u => u.pathname === '/api/mirrors', async r => { const f = new URL(r.request().url()).searchParams.get('family'), mirrors = {}; for (const n of (await names()).filter(x => x.startsWith(f + ':'))) mirrors[n.slice(f.length + 1)] = await get(n); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ family: f, mirrors, now: { iso: new Date().toISOString() } }) }); });
  await d.ctx.route(u => u.pathname === '/api/alive', r => { const u = new URL(r.request().url()).searchParams.get('u'), id = (/\/d\/([^/]+)/.exec(u) || [])[1], f = DRIVE.files[id]; DRIVE.log.push('alive ' + id); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ALIVE[id] || (f ? (f.shared ? { state: 'here', size: f.body.length, type: f.type, play: 'https://drive.usercontent.google.com/download?id=' + id + '&export=download' } : { state: 'closed' }) : { state: 'gone' })) }); });
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
  await d.ctx.route(u => u.hostname === 'drive.usercontent.google.com', r => { const id = new URL(r.request().url()).searchParams.get('id'), f = DRIVE.files[id]; DRIVE.log.push('play ' + id + ' ' + (r.request().headers().cookie || '-')); return f && f.shared ? r.fulfill({ status: 200, contentType: f.type, headers: cors, body: f.body }) : r.fulfill({ status: 404, headers: cors }); });
  await d.ctx.route(u => u.hostname === 'accounts.google.com', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: `window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken(){window.__asked=(window.__asked||0)+1;window.__scope=o.scope;setTimeout(()=>o.callback({access_token:'tok'}),30)}})}}}` }));
  await d.ctx.route(u => u.hostname === 'www.googleapis.com', async r => {
    const q = r.request(), u = new URL(q.url()), m = q.method(); DRIVE.log.push(m + ' ' + u.pathname); const j = (b, h = {}) => r.fulfill({ status: 200, contentType: 'application/json', headers: { ...cors, ...h }, body: JSON.stringify(b) });
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (u.pathname === '/drive/v3/files' && m === 'GET') return j({ files: [] });
    if (u.pathname === '/drive/v3/files' && m === 'POST') { DRIVE.folder = JSON.parse(q.postData()); return j({ id: 'folder1' }); }
    if (u.pathname === '/upload/drive/v3/files' && m === 'POST') { DRIVE.meta = JSON.parse(q.postData()); return j({}, { location: 'https://www.googleapis.com/upload/session/1' }); }
    if (u.pathname === '/upload/session/1') { const id = 'DRIVEFILE' + String(++DRIVE.n).padStart(12, '0'); DRIVE.files[id] = { body: q.postDataBuffer(), type: DRIVE.meta.mimeType, shared: false }; return j({ id, webViewLink: 'https://drive.google.com/file/d/' + id + '/view?usp=drivesdk' }); }
    const p = /files\/([^/]+)\/permissions/.exec(u.pathname); if (p) { DRIVE.files[p[1]].shared = true; return j({ id: 'anyone' }); }
    return r.fulfill({ status: 404, headers: cors });
  });
}
const enter = async (d, who, key, q = '') => { await d.page.goto(SITE + '/sea' + q); if (who) { await d.page.evaluate(async ([w, k]) => { await siteKeys.ready(); localStorage.setItem('render:who', w); await siteKeys.set('passport-latch:' + w, k); }, [who, key]); await d.page.reload(); await until(() => d.page.evaluate(w => document.getElementById('bar-who').textContent.includes(w), who), 20000); } await wait(1200); };
const place = async (d, name) => { await d.page.fill('#place-words', name); await d.page.keyboard.press('Enter'); return until(async () => (await text(d, '#pn')).includes(name), 8000); };
const takeBytes = d => d.page.evaluate(async () => { const a = await worldPremiere.kit.takes(), t = a.filter(x => x.sea && !x.left)[0]; const b = new Uint8Array(await t.blob.arrayBuffer()); return { id: t.id, meta: t.meta, peaks: t.peaks.length, bytes: Array.from(b) }; });
const line = async h => { const b = await get('sea:' + h), out = []; (function walk(n, p) { if (p.length === 13) return out.push({ at: p.slice(0, 10) + '.' + p.slice(10), n }); if (n && typeof n === 'object') for (const k of Object.keys(n)) { if (k === '_' && typeof n._ !== 'object') continue; walk(n[k], p + (k === '_' ? '0' : k)); } })(b, ''); return out; };
try {
  await put('spine:sea', deep('SPINE — sea', 10), 'k1'); await put('spine:convo-library', deep('SPINE — convo-library', 10), 'k1');
  await put('passport:mara', { _: 'mara — made up for a test' }, 'maras key'); await put('passport:finn', { _: 'finn — made up for a test' }, 'finns key'); await put('function:world-premiere', { _: 'LAW' }, 'k1'); await put('function:voice-note', { _: 'LAW', 4: { _: 'the site’s Google client', 1: 'not yet' } }, 'k2');
  const A = await device('A', { width: 412, height: 807, dark: true }); await world(A); await enter(A, 'mara', 'maras key'); await place(A, 'Sheffield Central');
  ok(await seen(A, '#rec') && /leave your voice here/.test(await A.page.getAttribute('#rec', 'aria-label')), 'the microphone says that it leaves your voice'); ok(!await seen(A, '#left-go'), 'nothing left here yet, and nothing said of it'); await pic(A, '1-sea');
  await A.page.click('#rec'); ok(await until(() => seen(A, '.vn-ring')), 'its card opens'); ok(/^at Sheffield Central/.test(await text(A, '.vn-at')) && /public/.test(await text(A, '.vn-at')), 'saying where, and that it’s public', await text(A, '.vn-at'));
  const else_ = await A.page.evaluate(() => [...document.querySelectorAll('.vn-else:not([hidden]) > *')].map(e => e.textContent + (e.href ? ' ' + e.getAttribute('href') : ''))); ok(else_.length === 2 && else_[0] === 'say it in words' && /^a longer talk, in Convo \/convo\?at=311311\d{5}&place=Sheffield%20Central/.test(else_[1]), 'or in words, or a longer talk in Convo, told the place', else_); await pic(A, '2-card');
  await A.page.click('.vn-ring'); ok(await until(() => A.page.evaluate(() => document.querySelector('.vn-ring').classList.contains('on'))), 'a tap records'); await wait(2400); await pic(A, '3-recording', [[412, 807]]); ok(/^0:0[2-4]$/.test(await text(A, '.vn-ring .t')), 'its time runs', await text(A, '.vn-ring .t'));
  await A.page.click('.vn-ring'); ok(await until(() => seen(A, '.vn-play')), 'another stops it, to listen back'); const t1 = await takeBytes(A); ok(t1.meta.size === t1.bytes.length && createHash('sha256').update(Buffer.from(t1.bytes)).digest('hex') === t1.meta.sha256, 'kept on the phone with its own fingerprint'); await pic(A, '4-made');
  await A.page.click('.vn-play button'); ok(await until(async () => await text(A, '.vn-play button') === '❚❚'), 'it plays back'); ok(await until(() => A.page.evaluate(() => document.querySelectorAll('.vn-bars i.on').length > 3)), 'its bars fill as it does'); await until(async () => await text(A, '.vn-play button') === '▶', 9000);
  await A.page.fill('.vn [data-words]', 'the tea here: is good'); await wait(600); await A.page.click('.vn [data-two]'); ok(/Paste its link first/.test(await text(A, '.vn-msg')), 'without a home for its sound, nothing is left', await text(A, '.vn-msg'));
  await A.page.fill('.vn [data-link]', 'https://drive.google.com/file/d/NOTHINGTHERE0000000/view'); await A.page.click('.vn [data-two]'); ok(await until(async () => /Nothing is at that link/.test(await text(A, '.vn-msg'))), 'nor with a link to nothing', await text(A, '.vn-msg'));
  DRIVE.files.MINE00000000000001 = { body: Buffer.from(t1.bytes), type: t1.meta.mime, shared: false }; DRIVE.files.OTHER0000000000001 = { body: Buffer.from('another'), type: 'audio/mp4', shared: true };
  await A.page.fill('.vn [data-link]', 'https://drive.google.com/file/d/MINE00000000000001/view'); await A.page.click('.vn [data-two]'); ok(await until(async () => /isn’t shared yet/.test(await text(A, '.vn-msg'))), 'nor with one nobody else could hear', await text(A, '.vn-msg'));
  await A.page.fill('.vn [data-link]', 'https://drive.google.com/file/d/OTHER0000000000001/view'); await A.page.click('.vn [data-two]'); ok(await until(async () => /another recording/.test(await text(A, '.vn-msg'))), 'nor with another recording', await text(A, '.vn-msg')); ok(!await get('sea:mara'), 'and nothing has been written');
  // gone off to the Drive and back: the page opened again
  await A.page.reload(); await until(() => A.page.evaluate(() => document.getElementById('bar-who').textContent.includes('mara')), 20000); await wait(1500); ok(await A.page.evaluate(() => document.getElementById('rec').classList.contains('waits')), 'back from the Drive, the microphone says one waits'); await place(A, 'Nether Edge');
  await A.page.click('#rec'); ok(await until(() => seen(A, '.vn-play')) && /^at Sheffield Central/.test(await text(A, '.vn-at')) && await A.page.inputValue('.vn [data-words]') === 'the tea here: is good', 'and it stands in the card, at the place it was said, with its words', await text(A, '.vn-at')); await pic(A, '5-waiting', [[412, 807], [320, 568]]);
  DRIVE.files.MINE00000000000001.shared = true; await A.page.fill('.vn [data-link]', 'https://drive.google.com/file/d/MINE00000000000001/view'); await A.page.click('.vn [data-two]'); ok(await until(() => seen(A, '.vn [data-send]')), 'its link good, it’s left', await text(A, '.vn-msg')); await pic(A, '6-left');
  const L = (await line('mara'))[0]; ok(L && L.n._.startsWith('Sheffield Central, ') && / · a voice note, \d seconds?: the tea here: is good — at \*:https:\/\/earth\.beach\.happyseaurchin\.com:spatial:earth:311311\d{5}$/.test(L.n._) && L.n['1'] === 'https://drive.google.com/file/d/MINE00000000000001/view' && L.n['2'] === `sha256:${t1.meta.sha256} · ${t1.meta.size} bytes · ${t1.meta.mime}`, 'one line, at its moment: its link at 1, its fingerprint at 2', JSON.stringify(L));
  await A.page.click('.vn [data-close]'); const aft = await A.page.evaluate(async () => ({ sheet: !document.getElementById('sheet-back').classList.contains('hidden'), waits: document.getElementById('rec').classList.contains('waits'), takes: (await worldPremiere.kit.takes()).length })); ok(!aft.sheet && !aft.waits && !aft.takes, 'done: nothing waits, and nothing of it stays on the phone', JSON.stringify(aft));
  // mara again, by one press
  CLIENT = '12345-abcdef.apps.googleusercontent.com'; await fetch(WIRE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ block: 'function:voice-note', spindle: '4.1', content: CLIENT, secret: 'k2' }) });
  await A.page.reload(); await until(() => A.page.evaluate(() => document.getElementById('bar-who').textContent.includes('mara')), 20000); await wait(1200); await place(A, 'Sheffield Central'); ok(await text(A, '#left-go') === '1 left here', 'the place says that something’s left here', await text(A, '#left-go')); await pic(A, '7-placed');
  await A.page.click('#rec'); await until(() => seen(A, '.vn-ring')); await wait(500); await A.page.click('.vn-ring'); await wait(1900); await A.page.click('.vn-ring'); ok(await until(() => seen(A, '.vn [data-one]')) && !await seen(A, '.vn [data-two]'), 'with the site’s Google client, one press leaves it'); await pic(A, '8-onepress', [[412, 807], [320, 568]]);
  await A.page.click('.vn [data-one]'); ok(await until(() => seen(A, '.vn [data-send]')), 'pressed: saved, shared and left', await text(A, '.vn-msg')); ok(DRIVE.folder.name === 'Voice notes' && /^voice-note-sheffield-central-\d{4}-\d\d-\d\d-\d\d-\d\d\.(m4a|webm)$/.test(DRIVE.meta.name) && await A.page.evaluate(() => window.__scope) === 'https://www.googleapis.com/auth/drive.file', 'into a folder of its own, seeing nothing else of the Drive', JSON.stringify([DRIVE.folder.name, DRIVE.meta.name]));
  ok((await line('mara')).length === 2, 'a second line stands'); await A.page.click('.vn [data-close]');
  // the card closed while it records: kept, and waiting
  await A.page.click('#rec'); await until(() => seen(A, '.vn-ring')); await A.page.click('.vn-ring'); await wait(1700); await A.page.click('#sheet-x'); ok(await until(() => A.page.evaluate(() => document.getElementById('rec').classList.contains('waits'))), 'the card closed while it records: kept, and the microphone says so'); await A.page.click('#rec'); ok(await until(() => seen(A, '.vn-play')) && /not left yet/.test(await text(A, '.vn-msg')), 'and there when it opens again', await text(A, '.vn-msg')); await A.page.click('.vn [data-drop]'); ok(await until(() => seen(A, '.vn-ring')) && (await A.page.evaluate(async () => (await worldPremiere.kit.takes()).length)) === 0, 'deleted at a tap'); await A.page.click('#sheet-x'); ok(!await A.page.evaluate(() => document.getElementById('rec').classList.contains('waits')), 'and nothing waits');
  // finn comes by
  const B = await device('B', { width: 412, height: 807, dark: false }); await world(B); await enter(B, 'finn', 'finns key'); await place(B, 'Sheffield Central'); ok(await text(B, '#left-go') === '2 left here', 'somebody else, there: two left here', await text(B, '#left-go')); await B.page.click('#left-go'); await until(async () => (await B.page.locator('.lf').count()) === 2); await wait(500); await pic(B, '9-list');
  ok(/mara/.test(await text(B, '.lf >> nth=1')) && /the tea here: is good/.test(await text(B, '.lf >> nth=1')) && /\d seconds? · today, \d\d:\d\d/.test(await text(B, '.lf >> nth=1')) && !/take it away/.test(await text(B, '#left-list')), 'whose, how long, when and its words; and not hers to take away', await text(B, '.lf >> nth=1'));
  await B.page.click('.lf >> nth=1 >> .lfp'); ok(await until(async () => await text(B, '.lf >> nth=1 >> .lfp') === '❚❚'), 'a tap plays it'); ok(DRIVE.log.some(l => l === 'play MINE00000000000001 -') && await text(B, '.lf >> nth=1 >> .st') === '', 'straight from her Drive, with no cookie, and as it was left', await text(B, '.lf >> nth=1 >> .st')); await pic(B, '10-playing', [[412, 807]]); ok(await until(async () => await text(B, '.lf >> nth=1 >> .lfp') === '▶', 9000), 'and ends');
  // changed, closed, gone
  const same = DRIVE.files.MINE00000000000001, other = Buffer.from(same.body); other[other.length - 9] ^= 1; DRIVE.files.MINE00000000000001 = { ...same, body: other }; await B.page.click('.lf >> nth=1 >> .lfp'); ok(await until(async () => /isn’t the recording that was left here/.test(await text(B, '.lf >> nth=1 >> .st'))), 'one byte of it changed, its size the same: said as it’s played', await text(B, '.lf >> nth=1 >> .st')); await B.page.click('#sheet-x');
  const look = async (n, want, dis) => { await B.page.reload(); await until(() => B.page.evaluate(() => document.getElementById('bar-who').textContent.includes('finn')), 20000); await wait(1200); await place(B, 'Sheffield Central'); await B.page.click('#left-go'); ok(await until(async () => want.test(await text(B, '.lf >> nth=1 >> .st'))) && await B.page.locator('.lf >> nth=1 >> .lfp').isDisabled() === dis, n, await text(B, '.lf >> nth=1 >> .st')); };
  DRIVE.files.MINE00000000000001 = { ...same, body: Buffer.from('a longer or a shorter one') }; await look('another size: said as the list opens', /^Its sound has been changed since it was left\.$/, false);
  DRIVE.files.MINE00000000000001 = { ...same, shared: false }; await look('no longer shared: said, and not to be pressed', /^Its sound isn’t shared any more\.$/, true);
  delete DRIVE.files.MINE00000000000001; await look('gone: said, and not to be pressed', /^Its sound has gone\.$/, true); await pic(B, '11-gone');
  // its own link, for somebody with no name here; then mara takes it away
  const url = '/sea?at=' + /earth:(\d{11})$/.exec(L.n._)[1] + '&left=mara:' + L.at; const C = await device('C', { width: 412, height: 807, dark: true }); await world(C); await C.page.goto(SITE + url); ok(await until(() => C.page.evaluate(() => document.querySelector('.lf') && document.querySelector('.lf').classList.contains('want')), 20000) && /the tea here/.test(await text(C, '.lf >> nth=0')), 'its own link opens on it, for anybody', await text(C, '.lf >> nth=0')); await pic(C, '12-link', [[412, 807], [320, 568]]);
  await A.page.reload(); await until(() => A.page.evaluate(() => document.getElementById('bar-who').textContent.includes('mara')), 20000); await wait(1200); await place(A, 'Sheffield Central'); await A.page.click('#left-go'); ok(await until(async () => /Its sound has gone\. You can take the note away\./.test(await text(A, '.lf >> nth=1 >> .st'))), 'to its own person, what can be done', await text(A, '.lf >> nth=1 >> .st')); await A.page.click('.lf >> nth=1 >> [data-do=take]'); ok(/yes, take it away/.test(await text(A, '.lf >> nth=1')) && (await line('mara')).filter(x => x.n._).length === 2, 'asked once more first'); await A.page.click('.lf >> nth=1 >> [data-do=take]'); ok(await until(async () => (await line('mara')).filter(x => x.n && x.n._).length === 1), 'then its line goes, and its link with it', JSON.stringify(await line('mara'))); ok(!JSON.stringify(await get('sea:mara')).includes('MINE0000'), 'nothing of it on the beach'); ok(await until(async () => await text(A, '#left-go') === '1 left here'), 'and the place counts one', await text(A, '#left-go')); await A.page.click('#sheet-x');
  // a talk at the place, and a note in words; the words instead of a voice
  const now = L.at.slice(0, 10) + '.999'; const shelf = deep('MIRROR — finn’s talks', 10); let n = shelf; const ds = now.replace('.', '').split(''); ds.forEach((d, i) => { const k = d === '0' ? '_' : d; if (i === ds.length - 1) n[k] = 'Sheffield Central, United Kingdom · began the talk, convo:copper-heron — at *:https://earth.beach.happyseaurchin.com:spatial:earth:' + /earth:(\d{11})$/.exec(L.n._)[1]; else { if (typeof n[k] !== 'object') n[k] = n[k] === undefined ? {} : { _: n[k] }; n = n[k]; } }); await put('convo-library:finn', shelf, 'finns key');
  await A.page.click('#rec'); await until(() => seen(A, '.vn-else [data-type]')); await A.page.click('[data-type]'); ok(await until(() => A.page.evaluate(() => window.__ear && window.__ear.on)) && !await seen(A, '#sheet-back'), 'or in words: the card goes and the box listens'); await A.page.evaluate(() => window.__say('a note in words')); await until(async () => /a note in words/.test(await A.page.inputValue('#words'))); await A.page.click('#say-note'); ok(await until(async () => /your note said here|your note is said here/.test(await text(A, '#hint')), 12000), 'said, as before', await text(A, '#hint'));
  await A.page.reload(); await until(() => A.page.evaluate(() => document.getElementById('bar-who').textContent.includes('mara')), 20000); await wait(1800); await A.page.click('#left-go'); await wait(600); const all = await A.page.evaluate(() => [...document.querySelectorAll('.lf')].map(l => l.innerText.replace(/\s+/g, ' '))); ok(all.some(t => /finn began a talk, copper heron/.test(t)), 'a talk put here stands in the list', all); await pic(A, '13-all');
  // what anybody may have written is shown as words, never run
  const bad = (x) => { const r = deep('MIRROR', 10); let m = r; now.replace('.', '').split('').forEach((d, i, all) => { const k = d === '0' ? '_' : d; if (i === all.length - 1) m[k] = x; else { if (typeof m[k] !== 'object') m[k] = m[k] === undefined ? {} : { _: m[k] }; m = m[k]; } }); return r; }, P = /earth:(\d{11})$/.exec(L.n._)[1], E = ' — at *:https://earth.beach.happyseaurchin.com:spatial:earth:' + P;
  await put('sea:evil', bad({ _: 'Sheffield Central · a voice note, 3 seconds: "><img src=x onerror="window.__ran=1">' + E, 1: 'https://a.example/"onmouseover="window.__ran=1', 2: 'x' }), 'e'); await put('sea:worse', bad({ _: 'Sheffield Central · a voice note, 3" onmouseover="window.__ran=1' + E, 1: 'https://a.example/' }), 'e'); await put('sea:worst', bad({ _: 'Sheffield Central · a voice note, 3 seconds' + E, 1: 'javascript:window.__ran=1' }), 'e');
  await A.page.reload(); await until(() => A.page.evaluate(() => document.getElementById('bar-who').textContent.includes('mara')), 20000); await wait(1500); await A.page.click('#left-go'); await wait(700); await A.page.hover('.lf >> nth=0 >> .lfp'); await A.page.evaluate(() => [...document.querySelectorAll('.lf')].find(l => /evil/.test(l.innerText)).querySelector('.lfp').click()); await until(async () => /can’t be played here/.test(await text(A, '#left-list')));
  const odd = await A.page.evaluate(() => ({ ran: !!window.__ran, img: document.querySelectorAll('#left-list img').length, on: [...document.querySelectorAll('#left-list *')].filter(e => [...e.attributes].some(t => /^on/.test(t.name))).length, who: [...document.querySelectorAll('.lf .who > a')].map(a => a.textContent) })); ok(!odd.ran && !odd.img && !odd.on && odd.who.includes('evil') && !odd.who.includes('worse') && !odd.who.includes('worst'), 'what anybody may have written is shown as words and never run, and a line of another shape isn’t listed', JSON.stringify(odd));
  const href = await A.page.evaluate(() => [...document.querySelectorAll('.lf a')].map(a => a.getAttribute('href'))); ok(href.includes('/convo-library?talk=copper-heron'), 'and leads to its book', href);
  ok(!errors.length, 'no page error', errors.join(' | '));
} catch (e) { console.log('STOPPED', e.stack);   ok(false, 'the walk stopped'); } finally {
  await browser.close().catch(() => {}); site.close(); beach.kill('SIGTERM'); rmSync(dir, { recursive: true, force: true });
  console.log(`\n${pass} passed, ${fails} failed`);
}
process.exit(fails || errors.length ? 1 : 0);
