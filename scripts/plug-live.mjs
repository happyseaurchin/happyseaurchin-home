#!/usr/bin/env node
/* scripts/plug-live.mjs — a game played together, made from Gather, plugged in one step (ways:game-plug 2.43, 4.9; lane
 * octopus-carry.1, 19 Dec 2026, at David's word to weft: 'if I created a game now, it will be well designed in Claude, and
 * then when we put it up online and plug it in, it will plug in effortlessly and well with the elegant UI for multiplayer
 * and scaling and the tickets'). Until now every live game was hosted by a build script of its own, exact changes made to
 * a page built before the beach's way of playing together stood (Tank, Football, Delve, Riposte, Octopus and Carry). A
 * page made from Gather, the live stub at ways:game-plug 2.23, already carries that way whole: the voice, the plug, the
 * room plug and the site's lobby, a start called together, the host's world out and the guests' moves in, a late friend
 * handed the round. So it needs no changes, only checking, playing on phones and hosting, which this does in one step.
 *
 *   NODE_PATH=$(npm root -g) node scripts/plug-live.mjs <game>                  check files:<game> 1 and play it on phones (reads only)
 *   NODE_PATH=$(npm root -g) node scripts/plug-live.mjs <game> --file <page>    the same for a page on this computer (a draft, the stub)
 *   NODE_PATH=$(npm root -g) node scripts/plug-live.mjs <game> --plug --by <handle> --free '<where David said so>'
 *                                     [--image animations/<game>.jpg] [--thread spine:<game>-plug] [--files files:<game>:<n>]
 *                                                                                  then host it: the three files written
 *
 * THE CHECKS (ways:game-plug 2.42, a live game's): the page taken whole matches the sha256 its maker gave at files:<game>
 * 1 (or at files:<game>:<n> 1, a later version, 1.523); one file; its tags the voice's, the plug's and the room plug's in
 * that order, each naming data-game="<game>", then the site's own scripts its features use, /games/lobby.js first (then
 * teams, cup, patchwork, world, census, ghost, ticket, flag or pact), its own script last; nothing loaded from anywhere else (fonts
 * inline as data:, since the game's header takes font-src data:); its own script parses; its message kinds are its own,
 * never the lobby's lb and lb-go; the lobby made and a start called; and its story plays on phones (4.91): a rig of
 * browsers (Playwright over Chromium), the site served as Vercel serves it with the game's header and the page hosted
 * in memory, real WebRTC between them, the room's liquid answered in memory and every other beach write held back. The
 * story: Play online on one phone, a friend landing in the same game by its link, both joined directly, Play starting
 * the round on both, the host's game reaching the friend, the friend's tap reaching the host, a third phone arriving
 * late and handed the round (2.215), the friend leaving and the round carrying on, the end, and Again starting the next
 * round, with no script error. Each is asked as the game's cadence allows: a world streamed many times a second (2.21)
 * is held to its stream (ten messages in four seconds, its end its quiet); a game that sends only on a change and by a
 * heartbeat, as a turn-based board does, is held to its round (a message at all, the round showing on a late phone and
 * still after a leaver), its end left to its own rig (19 Dec 2026, world-crossing.1's Go failing the stream's numbers
 * alone). A game moved otherwise than by a tap on its field, or whose round ends on a score rather than the clock, is
 * shown so (a dash, not a cross): its own rig proves those.
 *
 * THE FEE (4.8): plugging may be paid with a ticket, read as scripts/plug-game.mjs reads one (scripts/plug-ticket.mjs);
 * today no product stands to pay it with, so every game is plugged free, --free naming where David said so ('Free for
 * now', make-plug-play:happyseaurchin 1.1118), and the shelf keeps which. A game already on the shelf keeps its fee.
 *
 * HOSTING (--plug, at its maker's word, the page taken from the beach as handed in): games/<game>/game.html is the page
 * with the storage bridge added at the top of its head (plug-host.mjs), games/<game>/index.html its sandboxed frame
 * (with --image, its 1200 by 630 still for the large link card), and its line in games/list.json. It founds nothing on
 * the beach: a live game keeps no family until its maker chooses a board (2.43, 4.92); the registers a feature writes
 * are named here for the service to found before it goes live; its thread, its pull request and its line on
 * games:<handle> are the service's next steps (4.4 to 4.6, 1.46), printed. Exits 1 if any check fails. */
import http from 'node:http';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { hostedPage, framePage, SITE } from './plug-host.mjs';
import { FEE, ticketFor, feeOf, boundTo } from './plug-ticket.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const TAGS = ['https://beach.happyseaurchin.com/button/voice.js', 'https://beach.happyseaurchin.com/button/game.js', 'https://beach.happyseaurchin.com/button/room.js'];
const SITE_SCRIPTS = ['/games/lobby.js', '/games/teams.js', '/games/cup.js', '/games/patchwork.js', '/games/world.js', '/games/census.js', '/games/ghost.js', '/games/ticket.js', '/games/flag.js', '/games/pact.js'];
const REGISTERS = { '/games/teams.js': 'teams:<game>', '/games/patchwork.js': 'patchwork:<game>', '/games/cup.js': 'cups:<game>' };
const NOT_THE_GAMES = /^(lb|lb-go|hello|bye|ping|pong|offer|answer|relay|start|data)$/;   // the lobby's kinds and the room plug's own
const PART = 65536, PARTS = 9;   // the page at files:<game> 1 in parts under 64 KB (4.92), at most nine

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const GAME = String(args[0] || '').toLowerCase();
const usage = 'usage: node scripts/plug-live.mjs <game> [--file <page>] [--plug --by <handle> --free \'<where David said so>\' [--image animations/<game>.jpg] [--thread spine:<game>-plug] [--files files:<game>:<n>]]';
if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME)) { console.error(usage); process.exit(2); }
const FILE = opt('--file'), PLUGGING = args.includes('--plug'), BY = opt('--by'), IMAGE = opt('--image'), FREE = opt('--free');
const THREAD = opt('--thread') || 'spine:' + GAME + '-plug', FILES = opt('--files') || 'files:' + GAME;
if (!/^files:[a-z0-9][a-z0-9:-]{0,96}$/.test(FILES) || FILES.indexOf('files:' + GAME) !== 0) { console.error('--files names a block of this game: files:' + GAME + ' or files:' + GAME + ':<n>'); process.exit(2); }
if (PLUGGING && FILE) { console.error('plugging takes the page from ' + FILES + ' on the beach, as its maker handed it in (2.43): check a draft with --file, plug what was handed in'); process.exit(2); }
if (PLUGGING && !/^[A-Za-z0-9_ -]{1,32}$/.test(BY || '')) { console.error('plugging names its maker: --by <handle>'); process.exit(2); }
if (args.includes('--free') && !(FREE && FREE.trim() && !FREE.startsWith('--'))) { console.error('--free names where David said this game is free'); process.exit(2); }
if (IMAGE && !(/^[a-z0-9/_.-]+\.(jpg|png)$/i.test(IMAGE) && existsSync(join(ROOT, IMAGE)))) { console.error('no still at ' + IMAGE + ' in this repository'); process.exit(2); }

const results = [];
function check(name, fn) { try { const note = fn(); results.push({ name, ok: true, note }); return true; } catch (e) { results.push({ name, ok: false, note: e.message }); return false; } }
function shown(name, note) { results.push({ name, ok: true, soft: true, note }); }
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const voiceOf = (v) => { while (v && typeof v === 'object') v = v._; return typeof v === 'string' ? v : ''; };
const sha256 = (s) => createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const bytes = (s) => Buffer.byteLength(s, 'utf8');
async function read(block) {
  const r = await fetch(BEACH + '?block=' + encodeURIComponent(block), { headers: { Accept: 'application/json' } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('the beach answered ' + r.status + ' for ' + block);
  return r.json();
}

/* ── 1. TAKE IT WHOLE: files:<game> 1, its parts at 1.1 onward in order, against the sha256 its voicing names ── */
let page = '', source = '', given = { sha: '', bytes: 0 };
if (FILE) { page = readFileSync(FILE, 'utf8'); source = FILE; }
else {
  const f = await read(FILES);
  check('the page stands at ' + FILES + ' 1', () => {
    assert(f && f['1'] && typeof f['1'] === 'object', 'no ' + FILES + ' with the page at 1 and its parts beneath (ways:game-plug 1.521)');
    const parts = [];
    for (let d = 1; d <= PARTS; d++) { const p = f['1'][String(d)]; if (p == null) break; assert(typeof p === 'string', 'part 1.' + d + ' is not text'); parts.push(p); }
    assert(parts.length, 'no parts beneath ' + FILES + ' 1');
    parts.forEach((p, i) => assert(bytes(p) <= PART, 'part 1.' + (i + 1) + ' is ' + bytes(p) + ' bytes'));
    page = parts.join('');
    const v = voiceOf(f['1']);
    given.sha = ((/sha256\s+([0-9a-f]{64})/i.exec(v) || [])[1] || '').toLowerCase();
    given.bytes = +(((/([\d,]+)\s*bytes/i.exec(v) || [])[1] || '0').replace(/,/g, ''));
    source = FILES + ' 1 (' + parts.length + (parts.length === 1 ? ' part' : ' parts') + ')';
    return source;
  });
  if (page) check('its sha256 is the one its maker gave', () => {
    if (!given.sha) return 'none given: computed here, ' + sha256(page) + ', and named on the thread';
    assert(given.sha === sha256(page), 'the maker gave ' + given.sha + '; the page taken whole is ' + sha256(page));
    if (given.bytes) assert(given.bytes === bytes(page), 'the maker gave ' + given.bytes + ' bytes; the page is ' + bytes(page));
    return sha256(page);
  });
}
if (!page) { report(); process.exit(1); }
const html = page, SHA = sha256(page);

/* ── 2. ONE FILE, ITS TAGS, NOTHING FROM ELSEWHERE (2.42) ── */
check('one file, for a phone', () => {
  assert(/<!doctype html>/i.test(html), 'no <!doctype html>');
  assert(/<meta[^>]+name=["']viewport["']/i.test(html), 'no viewport line: a phone draws it at desktop width');
  return bytes(html) + ' bytes';
});
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map((m) => ({ attrs: m[1], body: m[2], at: m.index }));
const srcOf = (a) => (/\bsrc\s*=\s*["']([^"']+)["']/i.exec(a) || [])[1] || '';
const attrOf = (a, n) => (new RegExp('\\b' + n + '\\s*=\\s*["\']([^"\']*)["\']', 'i').exec(a) || [])[1];
const sourced = scripts.filter((s) => srcOf(s.attrs)), own = scripts.filter((s) => !srcOf(s.attrs));
const siteUsed = sourced.slice(3).map((s) => srcOf(s.attrs));
check('the voice, the plug and the room plug, in that order, each with data-game="' + GAME + '"', () => {
  assert(sourced.length >= 3, sourced.length + ' scripts with a src: a live game carries the beach\'s three tags (2.1)');
  TAGS.forEach((t, i) => assert(srcOf(sourced[i].attrs) === t, 'tag ' + (i + 1) + ' is ' + srcOf(sourced[i].attrs) + ', not ' + t));
  for (const i of [1, 2]) assert(attrOf(sourced[i].attrs, 'data-game') === GAME, srcOf(sourced[i].attrs).split('/').pop() + ' names data-game="' + attrOf(sourced[i].attrs, 'data-game') + '", not "' + GAME + '"');
  const room = attrOf(sourced[2].attrs, 'data-room');
  assert(room == null || room.toLowerCase() === 'pool:' + GAME, 'the room plug names data-room="' + room + '": a game hosted here plays in its own room, pool:' + GAME);
  return 'voice, plug, room plug';
});
check('then the site\'s own scripts its features use, the lobby first, its own script last', () => {
  assert(siteUsed[0] === '/games/lobby.js', 'the fourth tag is ' + (siteUsed[0] || 'missing') + ', not /games/lobby.js: a game played together is joined through the site\'s lobby (2.11)');
  siteUsed.forEach((u) => assert(SITE_SCRIPTS.includes(u), u + ' is not one of the site\'s scripts a game may load (' + SITE_SCRIPTS.join(', ') + ')'));
  assert(new Set(siteUsed).size === siteUsed.length, 'a site script loaded twice');
  const lastTag = sourced[sourced.length - 1].at;
  assert(own.length && own.some((s) => s.at > lastTag), 'no script of its own after the tags');
  return siteUsed.join(', ');
});
check('nothing else loaded from elsewhere', () => {
  const bad = [];
  for (const m of html.matchAll(/<(link|img|iframe|frame|object|embed|base|source|video|audio|track|input)\b[^>]*>/gi)) {
    const tag = m[1].toLowerCase(), t = m[0];
    if (['iframe', 'frame', 'object', 'embed', 'base'].includes(tag)) { bad.push('<' + tag + '>'); continue; }
    const u = (/\b(?:src|href|srcset|poster)\s*=\s*["']([^"']+)["']/i.exec(t) || [])[1] || '';
    if (/^(https?:)?\/\//i.test(u) && !(tag === 'link' && !/\brel\s*=\s*["']?[^"'>]*\b(stylesheet|preload|modulepreload|icon|manifest|prefetch|preconnect)\b/i.test(t))) bad.push('<' + tag + '> ' + u + (/fonts\.(googleapis|gstatic)/.test(u) ? ' (fonts go inline as data:, since the game\'s header takes font-src data:)' : ''));
  }
  for (const m of html.matchAll(/<meta\b[^>]*http-equiv[^>]*>/gi)) bad.push(m[0]);
  for (const m of html.matchAll(/url\(\s*["']?(https?:)?\/\//gi)) bad.push('a url() in a style: ' + m[0]);
  if (/@import\b/i.test(html)) bad.push('@import');
  assert(!bad.length, bad.join('; '));
  return 'links to other pages are fine; nothing fetched from elsewhere';
});
const ownText = own.map((s) => s.body).join('\n');
check('its own script parses', () => {
  own.forEach((s, i) => { try { new vm.Script(s.body, { filename: 'inline script ' + (i + 1) }); } catch (e) { throw new Error('inline script ' + (i + 1) + ': ' + e.message); } });
  return own.length + (own.length === 1 ? ' inline script' : ' inline scripts');
});
check('its own script reaches the beach only through the plugs', () => {
  const bad = ['eval(', 'new Function', 'import(', 'document.cookie', 'indexedDB', 'sendBeacon', 'WebSocket', 'XMLHttpRequest', 'EventSource', 'document.domain'].filter((w) => ownText.includes(w));
  assert(!bad.length, 'it uses ' + bad.join(', '));
  return ownText.includes('fetch(') ? 'it fetches for itself, allowed only to the beach and this site, where it is hosted' : 'the voice, the plug and the room plug';
});
const kinds = [...new Set([...ownText.matchAll(/\.send\(\s*(['"])([^'"]{1,40})\1/g)].map((m) => m[2]))];
check('its message kinds are its own', () => {
  const bad = kinds.filter((k) => NOT_THE_GAMES.test(k));
  assert(!bad.length, 'it sends ' + bad.join(', ') + ', kinds the lobby and the room plug keep for themselves (2.111)');
  return kinds.length ? kinds.join(', ') : 'none found by name';
});
check('the lobby made and a start called', () => {
  assert(/GameLobby\.make\s*\(/.test(ownText), 'no GameLobby.make(…): the lobby is made once (2.111)');
  assert(/\.start\s*\(\s*\{/.test(ownText), 'no beachRoom.start({ … }): every phone begins together on a start (2.21)');
  return 'GameLobby.make, beachRoom.start';
});
const needs = siteUsed.filter((u) => REGISTERS[u]).map((u) => REGISTERS[u].replace('<game>', GAME));

/* ── 3. ITS STORY ON PHONES (4.91) ── */
if (!results.some((r) => !r.ok)) await rig();
else shown('its story on phones', 'not played: the checks above fail first');

function report() {
  const failed = results.filter((r) => !r.ok);
  console.log('\n' + GAME + ' — ' + (source || FILE || FILES) + ', a game played together\n');
  for (const r of results) console.log('  ' + (r.soft ? '–' : r.ok ? '✓' : '✗') + ' ' + r.name + (r.note ? '\n      ' + r.note : ''));
  if (page) console.log('\n  sha256 ' + SHA + ' · ' + bytes(page) + ' bytes');
  console.log('  ' + (failed.length ? failed.length + ' of ' + results.filter((r) => !r.soft).length + ' checks failed' : 'all ' + results.filter((r) => !r.soft).length + ' checks pass') + '\n');
  return failed.length;
}
if (report()) process.exit(1);
if (needs.length) console.log('  the registers its features write, founded open by the service before it goes live (4.92): ' + needs.join(', ') + '\n');

/* ── 4. THE FEE (4.8): settled on the shelf already, a ticket in the maker's name, or David's word that it is free ── */
const listPath = join(ROOT, 'games', 'list.json');
const list = existsSync(listPath) ? JSON.parse(readFileSync(listPath, 'utf8')) : [];
let fee = feeOf(list, GAME), unpaid = '';
if (fee) console.log('  the fee: settled on the shelf, ' + fee + ' (a new version of the game needs no other ticket)');
else if (FREE) { fee = 'free — ' + FREE.trim(); console.log('  the fee: none, at David\'s word: ' + FREE.trim()); }
else if (FILE) console.log('  the fee: read on the beach once the game is handed in; free for now (4.8), plugged with --free \'<where David said so>\'');
else if (BY) {
  try {
    const t = await ticketFor(BY);
    const other = t.ok ? boundTo(list, t.nonce, GAME) : '';
    if (t.ok && !other) { fee = 'ticket ' + t.nonce + ' · ' + t.grain + ':' + t.side; console.log('  the fee: paid, a ticket in ' + BY + '\'s name, ' + fee); }
    else unpaid = other ? 'the ticket in ' + BY + '\'s name (' + t.grain + ') already plugged ' + other + ', and one ticket plugs one game' : t.why;
  } catch (e) { unpaid = 'the ticket could not be read: ' + e.message; }
} else unpaid = 'the maker\'s ticket is read with --by <their handle>';
if (unpaid) console.log('  the fee: not paid — ' + unpaid + '.\n      No product stands to pay it with today (4.8), so a game plugs free with --free \'<where David said so>\'' +
  ' (\'Free for now\', make-plug-play:happyseaurchin 1.1118); once ' + FEE.product + ' stands, a ticket in the maker\'s own name: ' + FEE.share);
console.log('');
if (!PLUGGING) { console.log('  checked: plug it at its maker\'s word with --plug --by <handle> --free \'<where David said so>\'\n'); process.exit(0); }
if (!fee) { console.log('  nothing plugged: ' + GAME + ' is not paid for, nor free at David\'s word\n'); process.exit(1); }

/* ── 5. HOST IT: the page in its frame (scripts/plug-host.mjs), and its line on the shelf ── */
const title = ((/<title>([^<]*)<\/title>/i.exec(html) || [])[1] || GAME).trim();
const what = ((/<meta[^>]+name=["']description["'][^>]+content=(["'])([\s\S]*?)\1/i.exec(html) || [])[2] || '').trim();   // a description may hold the other quote
const dir = join(ROOT, 'games', GAME);
mkdirSync(dir, { recursive: true });
const hosted = hostedPage(html);
writeFileSync(join(dir, 'game.html'), hosted);
writeFileSync(join(dir, 'index.html'), framePage({ game: GAME, title, what, by: BY, image: IMAGE ? { url: SITE + '/' + IMAGE, width: 1200, height: 630 } : null }));
const law = await read('function:' + GAME).catch(() => null);
const entry = { game: GAME, title, what, by: BY, page: SITE + '/games/' + GAME, law: law ? 'function:' + GAME : '', room: 'pool:' + GAME,
  files: FILES, sha256: SHA, bytes: bytes(page), hosted: sha256(hosted), thread: THREAD, plugged: new Date().toISOString().slice(0, 10), fee };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('  plugged: games/' + GAME + '/game.html (hosted sha256 ' + entry.hosted + '), games/' + GAME + '/index.html, games/list.json');
console.log('  next, the service (ways:game-plug 4): play it as hosted, NODE_PATH=$(npm root -g) node scripts/smoke-games.mjs ' + GAME + ';');
console.log('  found ' + (needs.length ? needs.join(', ') + ' open, then ' : '') + 'its thread ' + THREAD + ' (4.6); a pull request titled \'' + GAME + ' — plugged\' (4.4), opened the same turn');
console.log('  and handed to the maker\'s room while it waits on their word; once merged and live, its line on games:' + BY + ' (1.46)\n');

/* the rig: phones in browsers of their own, real WebRTC, the room's liquid in memory, every other beach write held back */
async function rig() {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { results.push({ name: 'its story on phones', ok: false, note: 'playwright is not found: run with NODE_PATH=$(npm root -g)' }); return; }
  const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
  const rule = (vercel.headers || []).find((h) => h.source === '/games/:game/game');
  const HEAD = Object.fromEntries(((rule && rule.headers) || []).map((h) => [h.key, h.value]));
  const MEMORY = { ['/games/' + GAME + '/game']: hostedPage(html), ['/games/' + GAME]: framePage({ game: GAME, title: GAME, what: '', by: 'the live plug\'s rig' }) };
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css' };
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]).replace(/\/+$/, '') || '/';
    const headers = { 'Cache-Control': 'no-store' };
    if (MEMORY[p]) { if (/\/game$/.test(p)) Object.assign(headers, HEAD); headers['Content-Type'] = TYPES['.html']; res.writeHead(200, headers); res.end(MEMORY[p]); return; }
    for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(ROOT, t); if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) { headers['Content-Type'] = TYPES[extname(f)] || 'application/octet-stream'; res.writeHead(200, headers); res.end(readFileSync(f)); return; } }
    res.writeHead(404); res.end('not found');
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const ORIGIN = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const LIQ = {}, held = [], phones = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms, step = 200) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await fn(); if (v) return v; } catch (e) { /* not yet */ } await sleep(step); } return null; };
  const heard = (p) => p.frame.evaluate(() => window.__rig.n);
  const starts = (p) => p.frame.evaluate(() => window.__rig.starts);
  const direct = (p) => p.frame.evaluate(() => window.beachRoom.peers().filter((x) => x.direct).length);
  async function phone(name, query) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await context.route(BEACH + '**', async (route) => {
      const req = route.request(), cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
      if (req.method() === 'POST') {
        const b = JSON.parse(req.postData() || '{}');
        if (/^liquid:/.test(b.block || '')) {
          const blk = LIQ[b.block] = LIQ[b.block] || { _: 'a room\'s liquid, in the live plug\'s rig' };
          let slot = b.spindle ? String(b.spindle) : null;
          if (!slot) for (let d = 1; d <= 9 && !slot; d++) if (!blk[d]) slot = String(d);
          if (!slot) return route.fulfill({ status: 409, headers: cors, body: '{"error":"node_full"}' });
          blk[slot] = b.content;
          return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ ok: true, slot }) });
        }
        held.push(b.block || '?');
        return route.fulfill({ status: 200, headers: cors, body: JSON.stringify(b.append ? { ok: true, slot: '99' } : { ok: true }) });
      }
      const block = new URL(req.url()).searchParams.get('block') || '';
      if (/^liquid:/.test(block)) return route.fulfill({ status: LIQ[block] ? 200 : 404, headers: cors, body: JSON.stringify(LIQ[block] || { error: 'not found' }) });
      if (block === 'settings') return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ _: 'settings, in the rig: no vapour, no TURN' }) });
      return route.continue();
    });
    const pg = await context.newPage(), errors = [];
    pg.on('pageerror', (e) => errors.push(String((e && e.message) || e)));
    pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|net::|Failed to load resource|ERR_|stun|ICE/i.test(m.text())) errors.push('console: ' + m.text()); });
    await pg.goto(ORIGIN + '/games/' + GAME + (query || ''), { waitUntil: 'load' });
    const frame = await until(async () => { const f = pg.frames().find((x) => /\/game(\?|$)/.test(x.url())); return f && (await f.evaluate(() => !!(window.GameLobby && window.beachRoom))) ? f : null; }, 20000);
    if (frame) await frame.evaluate((src) => {   // counted from the start: a round's starts, and the game's own messages, whoever sends them
      const NOT = new RegExp(src);
      window.__rig = { starts: 0, n: 0 };
      window.beachRoom.on('start', () => { window.__rig.starts++; });
      window.beachRoom.on('message', (m) => { if (m && m.kind && !NOT.test(m.kind)) window.__rig.n++; });
    }, NOT_THE_GAMES.source);
    const p = { name, context, pg, frame, errors };
    phones.push(p);
    return p;
  }
  try {
    const ann = await phone('ann');
    if (!ann.frame) { results.push({ name: 'its story on phones', ok: false, note: 'the page did not come up with the lobby and the room plug within 20 s' }); return; }
    const front = await ann.frame.evaluate(() => !!document.querySelector('.lb-front [data-a=online]'));
    if (!check('the rig: the first screen offers Play online (2.113)', () => { assert(front, 'no Play online on the first screen: front.into names an element of the game\'s first screen'); return 'Play online'; })) return;
    await ann.frame.click('.lb-front [data-a=online]');
    const code = await until(() => { const m = /[?&]with=([a-z0-9-]+)/i.exec(ann.pg.url()); return m ? m[1] : null; }, 20000);
    if (!check('the rig: online in a game of one\'s own, its code on the address', () => { assert(code, 'no ?with=<code> on the frame\'s address within 20 s'); return code; })) return;
    const bob = await phone('bob', '?with=' + code);
    const met = bob.frame && await until(async () => (await direct(ann)) >= 1 && (await direct(bob)) >= 1, 40000, 400);
    if (!check('the rig: a friend by the link lands in the same game, both joined directly', () => { assert(met, 'the two phones were not joined directly within 40 s'); return 'joined directly'; })) return;
    await sleep(1200);
    const pressed = await ann.frame.evaluate(() => { const b = document.querySelector('.lb [data-a=play]'); if (!b) return false; b.click(); return true; });
    const started = pressed && await until(async () => (await starts(ann)) > 0 && (await starts(bob)) > 0, 10000);
    if (!check('the rig: Play starts the round on both phones together', () => { assert(pressed, 'no Play in the lobby'); assert(started, 'no start reached both phones within 10 s'); return 'a start on both'; })) return;
    const t0 = Date.now();
    await sleep(4500);
    const fromHost = await heard(bob);
    /* the game's cadence: a world streamed many times a second (2.21), or a board sent only on a change and by a heartbeat, as
       a turn-based game sends it (world-crossing.1's Go, 19 Dec 2026: its board on each move and once a second, which a
       threshold of ten messages in four seconds failed three times over); each check below asks of the round what its
       cadence can show */
    const STREAM = fromHost >= 10;

    const before = await heard(ann), bobBefore = await heard(bob);
    await bob.frame.evaluate(() => {
      const cv = [...document.querySelectorAll('canvas')].filter((c) => c.getBoundingClientRect().width > 50).sort((a, b) => b.width * b.height - a.width * a.height)[0];
      if (!cv) return;
      const r = cv.getBoundingClientRect(), x = r.left + r.width * 0.3, y = r.top + r.height * 0.3, o = { bubbles: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true };
      cv.dispatchEvent(new PointerEvent('pointerdown', o)); cv.dispatchEvent(new PointerEvent('pointerup', o)); cv.dispatchEvent(new MouseEvent('click', o));
    });
    if (await until(async () => (await heard(ann)) > before, 3000, 150)) check('the rig: the friend\'s tap reaches the host', () => 'heard on the host\'s phone');
    else shown('the rig: the friend\'s tap reaching the host', 'not heard from a tap on its field: a game moved otherwise (a stick, keys), or not on the friend\'s turn, is proven by its own rig');
    const answered = fromHost >= 1 || await until(async () => (await heard(bob)) > bobBefore, 3000, 150);
    check('the rig: the host\'s game reaches the friend', () => {
      assert(answered, 'the friend heard none of the game\'s own messages from the host in 4.5 s, nor after its tap');
      return fromHost + ' messages in 4.5 s, ' + (STREAM ? 'a world streamed' : 'a game sent on a change or by a heartbeat');
    });

    const cat = await phone('cat', '?with=' + code);
    const catIn = cat.frame && await until(async () => (await direct(cat)) >= 1, 40000, 400);
    const inRound = () => cat.frame.evaluate(() => {   // the lobby stepped aside on the late phone, its sheet down and its first screen gone: the round is showing
      const sheet = document.querySelector('.lb'), front = document.querySelector('.lb-front [data-a=online]');
      return !!sheet && sheet.classList.contains('lb-off') && !(front && front.offsetParent !== null);
    });
    const catShown = catIn && await until(async () => (await inRound()) && (await heard(cat)) >= (STREAM ? 10 : 1), 8000, 250) && (await sleep(1000), await inRound());
    check('the rig: a friend arriving late is handed the round, to watch or to play (2.215)', () => {
      assert(catIn, 'the late phone was not joined directly within 40 s');
      assert(catShown, 'the late phone was still in the lobby 8 s after joining: the host hands a round under way to a phone that arrives, to watch or to take a free place');
      return 'the round showing on the late phone';
    });

    await bob.context.close();
    const c0 = await heard(cat), wait = STREAM ? 4 : 6;
    await sleep(wait * 1000);
    const c1 = await heard(cat), showing = await inRound();
    if (STREAM || catShown) check('the rig: the friend leaves and the round carries on', () => {
      if (catShown) assert(showing, 'the late phone was back in the lobby within ' + wait + ' s of the friend leaving');   // judged where the late phone was shown the round (above)
      if (STREAM) assert(c1 - c0 >= 10, 'the late phone heard ' + (c1 - c0) + ' messages in the ' + wait + ' s after the friend left');
      return (c1 - c0) + ' messages in the ' + wait + ' s after' + (catShown ? ', the round still showing' : '');
    });
    else shown('the rig: the friend leaving and the round carrying on', 'not judged: the late phone was never shown the round (above), and a game sent on a change says little by its messages');

    let last = await heard(cat), still = Date.now(), ended = 0;
    while (STREAM && Date.now() - t0 < 95000) {   // a streamed world falls quiet at its end; a game sent on a change is quiet between moves
      await sleep(500);
      const n = await heard(cat);
      if (n !== last) { last = n; still = Date.now(); } else if (Date.now() - still >= 2500) { ended = Math.round((still - t0) / 1000); break; }
    }
    if (ended) {
      check('the rig: the round ends', () => 'the host fell quiet ' + ended + ' s after the start');
      const s0 = await starts(cat);
      const again = await ann.frame.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent !== null && /\bagain\b|rematch|next round/i.test(x.textContent || ''));
        if (!b) return false; b.click(); return true;
      });
      if (!again) shown('the rig: Again', 'no Again showing on the host\'s phone at the end');
      else {
        const next = await until(async () => (await starts(cat)) > s0, 12000);
        check('the rig: Again starts the next round with everyone still here', () => { assert(next, 'no start reached the other phone within 12 s of Again'); return 'a start on the other phone'; });
      }
    } else shown('the rig: the round ends', STREAM ? 'no end within 95 s of the start: a round that ends on a score is proven by its own rig' : 'a game sent on a change is quiet between moves, so its end is not judged by its quiet here: its own rig proves it');

    const errs = phones.flatMap((p) => p.errors.map((e) => p.name + ': ' + e));
    check('the rig: no script error on any phone', () => { assert(!errs.length, errs.slice(0, 3).join(' | ')); return 'none'; });
    check('the rig: nothing written to the beach but the room\'s liquid, held here', () => { assert(!held.length, 'writes to ' + [...new Set(held)].join(', ')); return 'the liquid alone'; });
  } finally {
    await browser.close(); server.close();
  }
}
