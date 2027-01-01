#!/usr/bin/env node
/* check-convo-better.mjs — /convo on 'better', and what it does when ElevenLabs refuses (1 Jan 2027, lane listening.1).
 *
 * The real page in headless Chromium against the real beach handler on this machine, with a stand-in for ElevenLabs (its
 * token and its line, its messages as its event reference gives them), for the microphone (a made-up voice, or a quiet
 * room) and for the browser's own ear. Nothing reaches the live beach or ElevenLabs, and no key of anybody's is used. It
 * holds that:
 *   - refused at the press (credits, key, terms, not reached), the talk begins in free, in the same press, and says why;
 *   - refused while it records, it goes on in free, what ElevenLabs heard keeps its voices, and the law says both;
 *   - a line that only ran its time, or closed because nobody was talking, is joined again and nobody is moved;
 *   - one that keeps failing while somebody talks, or that sends no word back, is given up; on a quiet table it is not;
 *   - out of sight, free waits until the page is seen; where free will not start, it asks for a tap; where there is none, it says so;
 *   - the next talk tries ElevenLabs again.
 *
 *   BEACH_DIR=../pscale-beach NODE_PATH=$(npm root -g) node scripts/check-convo-better.mjs [--shots <dir>]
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
const ok = (c, m, more) => { if (c) pass++; else fails++; console.log((c ? '  ok   ' : '  FAIL ') + m + (c || more === undefined ? '' : ' — ' + String(more).slice(0, 600))); return !!c; };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms = 9000, step = 60) { const end = Date.now() + ms; for (;;) { const v = await f().catch(() => null); if (v) return v; if (Date.now() > end) return null; await wait(step); } }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
function under(root, p) { for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(root, t); if (f.startsWith(root) && existsSync(f) && statSync(f).isFile()) return f; } return null; }
const site = http.createServer((q, s) => { const f = under(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); });
await new Promise(r => site.listen(0, '127.0.0.1', r));
const SITE = 'http://127.0.0.1:' + site.address().port;
const BP = 22000 + Math.floor(Math.random() * 900), dir = mkdtempSync(join(tmpdir(), 'convo-better-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts/local-beach.mjs'), '--dir', dir, '--port', String(BP), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
const LOCAL = 'http://127.0.0.1:' + BP, WIRE = LOCAL + '/.well-known/pscale-beach', LIVE = 'https://beach.happyseaurchin.com';
await until(async () => (await fetch(WIRE)).ok);
const raw = async b => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(b)); return r.status === 404 ? null : r.text(); };

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];
/* a phone set to better, with a made-up key. token: how ElevenLabs answers when a token is asked for */
async function phone(name, { token, free = true, words = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 807 }, colorScheme: 'light' });
  const d = { ctx, name, token: token || (() => ({ status: 200, body: { token: 'once' } })), asked: 0 };
  await ctx.route('**/*', async route => {
    const q = route.request(), u = new URL(q.url());
    if (u.origin === SITE) return route.continue();
    if (u.origin === 'https://api.elevenlabs.io') { d.asked++; const a = d.token(d.asked); return a ? route.fulfill({ status: a.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(a.body) }) : route.abort(); }
    if (u.origin !== LIVE) return route.abort();
    if (u.pathname.startsWith('/button/')) { const f = under(BEACH_DIR, u.pathname); return f ? route.fulfill({ status: 200, contentType: TYPES[extname(f)], body: readFileSync(f), headers: { 'access-control-allow-origin': '*' } }) : route.fulfill({ status: 404 }); }
    const r = await fetch(LOCAL + u.pathname + u.search, { method: q.method(), headers: { 'content-type': 'application/json', accept: 'application/json' }, ...(q.postData() ? { body: q.postData() } : {}) }).catch(() => null);
    return r ? route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text(), headers: { 'access-control-allow-origin': '*' } }) : route.abort();
  });
  await ctx.addInitScript(free => {
    const now = Date.now.bind(Date); window.__skew = 0; Date.now = () => now() + window.__skew;
    /* the browser's own ear */
    window.__ear = { starts: 0, on: null, refuse: 0 };
    const Ear = class { constructor() { this.all = []; } start() { __ear.starts++; if (__ear.refuse) { __ear.refuse--; setTimeout(() => { this.onerror && this.onerror({ error: 'audio-capture' }); this.onend && this.onend(); }, 30); return; } __ear.on = this; } stop() { __ear.on = null; setTimeout(() => this.onend && this.onend(), 20); } };
    window.SpeechRecognition = window.webkitSpeechRecognition = free ? Ear : undefined;
    window.__say = t => { const e = __ear.on; if (!e) return false; const r = [{ transcript: t }]; r.isFinal = true; e.all.push(r); e.onresult({ results: e.all }); return true; };
    /* ElevenLabs' line */
    window.__el = { lines: [], greet: true, after: null, n: 0 };
    const Real = window.WebSocket;
    window.WebSocket = function (url, p) {
      if (!/api\.elevenlabs\.io/.test(url)) return new Real(url, p);
      const s = { url, readyState: 0, bufferedAmount: 0, sent: 0, send(x) { if (JSON.parse(x).audio_base_64) s.sent++; if (__el.after && s.sent) { const f = __el.after; setTimeout(() => s.readyState === 1 && f(s), 10); } }, close() { if (s.readyState > 1) return; s.readyState = 3; setTimeout(() => s.onclose && s.onclose({}), 5); }, tell(m) { s.onmessage && s.onmessage({ data: JSON.stringify(m) }); },
        no(type, error) { s.tell({ message_type: type, error: error || type }); s.close(); } };
      __el.lines.push(s); setTimeout(() => { s.readyState = 1; if (__el.greet) s.tell({ message_type: 'session_started' }); }, 25);
      return s;
    };
    window.__hear = (t, spk) => { const s = __el.lines[__el.lines.length - 1], i = __el.n++, ws = [{ type: 'word', text: t, speaker_id: spk || 'speaker_0', start: 0.1 }]; s.tell({ message_type: 'partial_transcript', text: t }); s.tell({ message_type: 'committed_transcript', text: t, segment_index: i }); s.tell({ message_type: 'diarized_transcript', text: t, segment_index: i, words: ws }); };
    /* the microphone: 'voice' talks without stopping, 'quiet' is a room with nobody talking in it */
    let out = null, gain = null;
    window.__mic = 'quiet'; window.__open = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      const ac = new AudioContext(), dest = ac.createMediaStreamDestination(), R = ac.sampleRate, buf = ac.createBuffer(1, R * 4, R), x = buf.getChannelData(0); let t = 0.05;
      while (t < 3.8) { const long = 0.14 + Math.random() * 0.16, f0 = 105 + Math.random() * 60, F = 450 + Math.random() * 300; let y1 = 0, y2 = 0; const r = Math.exp(-Math.PI * 90 / R), a = 2 * r * Math.cos(2 * Math.PI * F / R), n = Math.floor(long * R); let ph = 0; for (let i = 0; i < n; i++) { ph += f0 / R; let u = 0; if (ph >= 1) { ph -= 1; u = 1; } const y = u + a * y1 - r * r * y2; y2 = y1; y1 = y; const j = Math.floor(t * R) + i; if (j < x.length) x[j] += y * 0.22 * Math.sin(Math.PI * i / n); } t += long + 0.06 + Math.random() * 0.16; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; gain = ac.createGain(); gain.gain.value = window.__mic === 'voice' ? 1 : 0; src.connect(gain); gain.connect(dest); src.start();
      const hiss = ac.createBuffer(1, R, R), h = hiss.getChannelData(0); for (let i = 0; i < R; i++) h[i] = (Math.random() * 2 - 1) * 0.0008; const hs = ac.createBufferSource(); hs.buffer = hiss; hs.loop = true; hs.connect(dest); hs.start();
      out = dest.stream; window.__open++; out.getTracks().forEach(k => { const stop = k.stop.bind(k); k.stop = () => { window.__open--; stop(); }; });
      return out;
    };
    window.__talk = on => { window.__mic = on ? 'voice' : 'quiet'; if (gain) gain.gain.value = on ? 1 : 0; };
  }, free);
  const page = d.page = await ctx.newPage(); page.on('pageerror', e => errors.push(name + ': ' + e.message)); page.on('dialog', x => x.accept());
  await page.goto(SITE + '/convo'); await page.waitForFunction(() => window.convoSeal && window.convoHand && window.convoHand.talk(), null, { timeout: 15000 });
  await page.evaluate(async w => { await siteKeys.ready(); await siteKeys.set('convo:elevenlabs-key', 'sk_nobodys'); localStorage.setItem('convo:quality', 'better'); if (w) localStorage.setItem('convo:words', w); }, words);
  await page.reload(); await page.waitForFunction(() => window.convoSeal && window.convoHand && window.convoHand.talk(), null, { timeout: 15000 });
  /* an open talk, so that what lands can be read here */
  await page.evaluate(() => document.getElementById('c-set').click()); await page.locator('#who-on').waitFor(); await page.evaluate(() => document.getElementById('who-on').click()); await page.keyboard.press('Escape');
  d.text = sel => page.locator(sel).innerText().catch(() => ''); d.seen = sel => page.locator(sel).isVisible().catch(() => false);
  d.say = t => page.evaluate(x => window.__say(x), t); d.hear = (t, s) => page.evaluate(([x, y]) => window.__hear(x, y), [t, s]);
  d.fam = () => page.evaluate(() => window.convoHand.talk().fam); d.lines = () => page.evaluate(() => window.__el.lines.length); d.ear = () => page.evaluate(() => !!window.__ear.on);
  d.press = () => page.click('#go'); d.state = () => d.text('#go-w'); d.hid = on => page.evaluate(h => { window.__hid = h; Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__hid }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  d.landed = n => until(() => page.evaluate(n => document.querySelectorAll('#live .ln.landed').length >= n, n)); d.shot = n => SHOTS ? page.screenshot({ path: join(SHOTS, n + '.png') }) : null;
  d.which = () => page.evaluate(() => [...document.querySelectorAll('.seg')].find(b => b.getAttribute('aria-pressed') === 'true').dataset.q);
  return d;
}
const NO_CREDITS = { status: 401, body: { detail: { status: 'quota_exceeded', message: 'This request exceeds your quota of 10000. You have 0 credits remaining.' } } };

try {
  await Promise.all([
    (async () => {
      const d = await phone('credits', { token: () => NO_CREDITS });
      await d.press(); await until(d.ear); await d.say('hello from the free ear');
      ok(await d.landed(1) && await d.state() === 'listening' && await d.which() === 'free', 'no credits, asked at the press: it records all the same, in free', await d.state());
      ok(await d.text('#warn') === 'Your ElevenLabs credits are used up, so this talk is on free.', 'and says why', await d.text('#warn')); await d.shot('1-at-the-press');
      ok(d.asked === 1 && await d.lines() === 0 && await d.page.evaluate(() => window.__open) === 0, 'asked once, and the microphone let go for free to have', d.asked + ' ' + await d.page.evaluate(() => window.__open));
      const root = await until(async () => { const t = await raw(await d.fam()); return /own speech recognition/.test(t) && t; }); ok(root && !/ElevenLabs/.test(root), 'the talk says that the device heard it, and nothing of ElevenLabs', (root || await raw(await d.fam())).slice(0, 500));
      await d.press(); await until(async () => await d.state() === 'paused'); await d.press(); await until(d.ear);
      ok(d.asked === 1 && await d.seen('#warn'), 'paused and gone on with, it stays in free, and goes on saying why');
      await d.press(); d.token = () => ({ status: 200, body: { token: 'once' } }); await d.page.click('#t-new');
      ok(!(await d.seen('#warn')) && await d.which() === 'better', 'the next talk is on better again, with nothing left over');
      await d.press(); await until(async () => await d.lines() === 1 && await d.state() === 'listening'); await d.hear('back again', 'speaker_0'); ok(await d.landed(1) && await d.seen('#voices-card'), 'and topped up, ElevenLabs hears it'); await d.ctx.close();
    })(),
    (async () => {
      for (const [n, answer, says] of [['key', { status: 401, body: { detail: { status: 'invalid_api_key', message: 'Invalid API key' } } }, 'ElevenLabs didn’t take your key, so this talk is on free.'], ['terms', { status: 403, body: { detail: { status: 'unaccepted_terms', message: 'You must accept the terms' } } }, 'ElevenLabs has terms for you to accept, so this talk is on free.'], ['gone', null, 'ElevenLabs can’t be reached, so this talk is on free.'], ['fault', { status: 503, body: {} }, 'ElevenLabs isn’t answering (503), so this talk is on free.']]) {
        const d = await phone(n, { token: () => answer }); await d.press(); await until(d.ear);
        ok(await d.ear() && await d.text('#warn') === says, 'refused at the press another way: ' + says, await d.text('#warn')); await d.ctx.close();
      }
    })(),
    (async () => {
      const d = await phone('middle'); await d.page.evaluate(() => window.__talk(true));
      await d.press(); await until(async () => await d.lines() === 1); await until(async () => await d.state() === 'listening'); await d.hear('the first thing', 'speaker_0'); await d.hear('the second thing', 'speaker_1'); await d.landed(2);
      await d.page.evaluate(() => window.__el.lines[0].no('quota_exceeded', 'You have exceeded your quota')); await until(d.ear);
      const t = await d.text('#warn'); ok(/^Your ElevenLabs credits are used up: on free since \d\d:\d\d( [AP]M)?\.$/.test(t), 'the credits run out while it records: it goes on in free, and says since when', t); await d.shot('2-in-the-middle');
      await d.say('the third thing'); await d.landed(3); await wait(3200);
      const fam = await d.fam(), talk = await until(async () => { const x = await raw(fam); return /third thing/i.test(x) && /in part the other way/.test(x) && x; });
      ok(talk && /own speech recognition/.test(talk) && await d.seen('#voices-card') && await d.lines() === 1, 'what ElevenLabs heard keeps its voices, the rest is the room’s, the talk says that both heard it, and the line is not asked for again', (talk || await raw(fam) || '').slice(0, 700));
      ok(await d.state() === 'listening' && await d.page.evaluate(() => window.__open) === 0, 'listening all the while, with the microphone free’s'); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('ends'); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 1);
      for (let i = 1; i <= 6; i++) { await wait(60); await d.page.evaluate(k => window.__el.lines[window.__el.lines.length - 1].no(k), i % 2 ? 'insufficient_audio_activity' : 'session_time_limit_exceeded'); await until(async () => await d.lines() === i + 1); }
      await wait(100); await d.hear('still here', 'speaker_0');
      ok(await d.landed(1) && await d.which() === 'better' && !(await d.seen('#warn')) && !(await d.ear()), 'six lines that only ran their time, or closed for want of talk: joined again each time, and nobody moved', await d.text('#warn')); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('quiet'); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 1);
      for (let i = 1; i <= 5; i++) { await wait(60); await d.page.evaluate(() => window.__el.lines[window.__el.lines.length - 1].close()); await until(async () => await d.lines() === i + 1, 6000); }
      ok(await d.which() === 'better' && !(await d.seen('#warn')) && !(await d.ear()), 'dropped five times on a quiet table, it is still on better');
      await d.page.evaluate(() => window.__talk(true)); await wait(9000); await d.page.evaluate(() => window.__el.lines[window.__el.lines.length - 1].close()); await until(d.ear, 12000);
      ok(/^ElevenLabs stopped answering: on free since /.test(await d.text('#warn')) && await d.ear(), 'and dropped again once somebody is talking, it goes on in free', await d.text('#warn')); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('deaf'); await d.page.evaluate(() => window.__talk(true)); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 1);
      await d.hear('one thing heard', 'speaker_0'); await d.landed(1); await wait(36000); ok(await d.lines() === 1 && !(await d.seen('#warn')), 'half a minute with no word back, somebody talking: left alone');
      await d.page.evaluate(() => { window.__skew += 40000; }); ok(await until(async () => await d.lines() === 2, 8000), 'a minute of it, and the line is joined afresh');
      await wait(36000); await d.page.evaluate(() => { window.__skew += 40000; }); ok(await until(d.ear, 8000) && /^ElevenLabs stopped hearing: on free since /.test(await d.text('#warn')), 'another, and it goes on in free', await d.text('#warn')); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('nobody'); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 1); await wait(36000); await d.page.evaluate(() => { window.__skew += 300000; }); await wait(4000);
      ok(await d.lines() === 1 && await d.which() === 'better' && !(await d.seen('#warn')) && /^nothing heard for 5 min$/.test(await d.text('#count')), 'five minutes of nobody talking: it says that it has heard nothing, and stays as it is', await d.text('#count'));
      await d.page.evaluate(() => { window.__el.lines[0].bufferedAmount = 700000; }); ok(await until(async () => await d.lines() === 2, 6000) && await d.which() === 'better', 'a line that takes nothing more of what is sent is joined afresh'); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('away'); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 1); await d.hear('before', 'speaker_0'); await d.landed(1);
      await d.hid(true); await d.page.evaluate(() => window.__el.lines[0].no('quota_exceeded')); await wait(1200);
      ok(!(await d.ear()) && await d.page.evaluate(() => window.__ear.starts) === 0, 'refused while the page is out of sight, free waits, since it could not start there');
      await d.hid(false); ok(await until(d.ear) && /^Your ElevenLabs credits are used up: on free since /.test(await d.text('#warn')), 'and starts as soon as the page is seen', await d.text('#warn')); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('tap'); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 1); await d.page.evaluate(() => { window.__ear.refuse = 1; window.__el.lines[0].no('auth_error'); });
      ok(await until(d.ear, 6000) && await d.state() === 'listening', 'where free will not start at once, it is tried again');
      await d.press(); await d.page.click('#t-new'); await d.press(); await until(async () => await d.state() === 'listening' && await d.lines() === 2); await d.page.evaluate(() => { window.__ear.refuse = 2; window.__el.lines[1].no('auth_error'); });
      ok(await until(async () => await d.state() === 'paused', 6000) && await d.text('#warn') === 'ElevenLabs didn’t take your key. Press to go on, in free.', 'and where it still will not, a tap is asked for', await d.text('#warn')); await d.shot('3-a-tap');
      await d.press(); ok(await until(d.ear) && await d.state() === 'listening' && await d.lines() === 2, 'which goes on in free'); await d.ctx.close();
    })(),
    (async () => {
      const d = await phone('firefox', { free: false, token: () => NO_CREDITS }); await d.press();
      ok(await until(() => d.seen('#warn')) && await d.state() === 'record' && await d.text('#warn') === 'Your ElevenLabs credits are used up, and this browser has no free listening. Open Convo in Chrome.', 'a browser with no ear of its own: it says so, and does not seem to record', await d.state() + ' ' + await d.text('#warn')); await d.ctx.close();
    })(),
  ]);
  ok(!errors.length, 'no script error on any phone', errors.join(' | '));
} catch (e) { fails++; console.log('  FAIL the run stopped: ' + (e.stack || e)); }
finally { await browser.close().catch(() => {}); site.close(); beach.kill('SIGTERM'); rmSync(dir, { recursive: true, force: true }); }
console.log('\n' + pass + ' passed, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
