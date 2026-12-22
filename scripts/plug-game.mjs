#!/usr/bin/env node
/* scripts/plug-game.mjs — the plug service's hands (ways:game-plug 4; lane plug.1, 27 Oct 2026). A maker with no hosting
 * hands a game in as text on the beach, files:<game>, with its sha256 and a line in pool:arcade; this takes it whole,
 * checks it as the kit says (ways:game-plug 1.51), and, asked to, plugs it: hosts it here at happyseaurchin.com/games/<game>.
 *
 *   node scripts/plug-game.mjs <game>                   check the submission at files:<game> (reads only)
 *   node scripts/plug-game.mjs <game> --file <page>     check a page on this computer instead (a draft, the kit's stub)
 *   node scripts/plug-game.mjs <game> --no-beach        leave out the family's checks on the beach (a draft not yet founded)
 *   node scripts/plug-game.mjs <game> --by <handle>     check, and read the ticket in the maker's name
 *   node scripts/plug-game.mjs <game> --plug --by <handle> [--thread spine:<game>-plug] [--free '<where David said so>']
 *   node scripts/plug-game.mjs <game> --url <its page> [--sha <hex>]   check a game its maker hosts, taken from its own address
 *                                                       (spine:plug-and-list, David's word in chat on 21 Dec 2026: a maker with
 *                                                       hosting of their own is checked at its address and listed by its link)
 *   … --json                                            also print the verdict as one line, PLUG-JSON {…}, for the plug's
 *                                                       checker (scripts/plug-check.mjs); --save <path> keeps the page taken whole
 *   node scripts/plug-game.mjs <game> --files files:<game>:<n> …   take the page from a later version's own block, handed in
 *                                                       beside the first where the first is latched to a key the plugging
 *                                                       hand cannot write whole (lane bridge-factory.1, 29 Nov 2026)
 *                                                       check, see it is paid for, then write games/<game>/ and games/list.json
 *
 * THE CHECKS, in the kit's order: the page taken whole matches the sha256 its maker gave; it is one file that loads the
 * beach's two tags in order (and, for a game played live, the room plug after them, ways:game-plug 2; and, where its makers
 * want players able to flag a moment, the site's flag, /games/flag.js, last of the tags) and nothing else from
 * outside; its ENGINE (the code between the lines '// ENGINE BEGIN' and '// ENGINE END') runs with no page, no clock and
 * no Math.random, in whole numbers; the same day always draws the same level, for every day of 2026 and 2027; a good
 * player finishes every third day inside thirty seconds; doing nothing never finishes, nor does making the move on
 * every step, or only far slower than playing; a kept run re-runs to its step and a changed one does not; and on the
 * beach the family stands as the recipe says (spine:<game> at its floor, the law's lines, its money line naming its makers,
 * the maker plugging it among them, the room, the page at this
 * site's address). Nothing is written unless every check passes.
 *
 * PLUGGING writes games/<game>/game.html (the page as handed in, with one line added at the top of its head, the
 * storage bridge /games/bridge.js) and games/<game>/index.html (the frame the game plays in: a sandboxed iframe, so the
 * game runs in its own opaque origin and can read nothing this site keeps in the browser; vercel.json gives the game
 * file the same sandbox and its connections, the beach and this site's reads). games/list.json is the shelf /games
 * reads. Exits 1 if any check fails.
 *
 * THE FEE (ways:game-plug 4.8; lane plug.2, 27 Oct 2026, David: '£5 for us to do the plug and play'): the checks cost nothing,
 * and the plugging is five pounds a game, a ticket from the beach's ticket machine (arcade-plug) in the maker's own name.
 * Plugging reads that ticket on the beach (scripts/plug-ticket.mjs) and writes nothing without it, unless the game is
 * already paid for on the shelf (a new version of it needs no other ticket) or --free names where David said it is free;
 * the shelf's line for the game keeps which, so one ticket plugs one game. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { hostedPage, framePage, SITE } from './plug-host.mjs';
import { FEE, ticketFor, feeOf, boundTo } from './plug-ticket.mjs';
import weigh from '../weigh.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
const PLUG = 'https://beach.happyseaurchin.com/button/game.js';
const ROOM = 'https://beach.happyseaurchin.com/button/room.js';   // the room plug, a third tag for a game played live (lane plug.3)
const FLAG = '/games/flag.js';   // the flag, a game's choice: FANTASTIC, PROBLEM or QUERY into its room (games-flag-js.md, 22 Dec 2026)
const MAX_BYTES = 180000, PART = 60000;

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const GAME = String(args[0] || '').toLowerCase();
if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME)) {
  console.error('usage: node scripts/plug-game.mjs <game> [--file <page>] [--no-beach] [--by <handle>] [--plug --by <handle> [--thread spine:<game>-plug] [--free \'<where David said so>\']]');
  process.exit(2);
}
const FILE = opt('--file'), ON_BEACH = !args.includes('--no-beach'), PLUGGING = args.includes('--plug');
const URLP = opt('--url'), SHA_GIVEN = String(opt('--sha') || '').toLowerCase(), SAVE = opt('--save'), JSON_OUT = args.includes('--json');
if (URLP && (FILE || !/^https:\/\/[^\s"'<>]+$/.test(URLP))) { console.error('--url names the page where its maker hosts it, https://…, and stands alone of --file'); process.exit(2); }
const BY = opt('--by'), THREAD = opt('--thread') || 'spine:' + GAME + '-plug', FREE = opt('--free');
const FILES = opt('--files') || 'files:' + GAME;
if (!/^files:[a-z0-9][a-z0-9:-]{0,96}$/.test(FILES) || FILES.indexOf('files:' + GAME) !== 0) { console.error('--files names a block of this game: files:' + GAME + ' or files:' + GAME + ':<n>'); process.exit(2); }
if (PLUGGING && (FILE || URLP || !ON_BEACH)) { console.error('plugging takes the page from ' + FILES + ' on the beach, checked whole'); process.exit(2); }
if (PLUGGING && !/^[A-Za-z0-9_ -]{1,32}$/.test(BY || '')) { console.error('plugging names its maker: --by <handle>'); process.exit(2); }
if (args.includes('--free') && !(FREE && FREE.trim() && !FREE.startsWith('--'))) { console.error('--free names where David said this game is free'); process.exit(2); }

const results = [];
function check(name, fn) {
  try { const note = fn(); results.push({ name, ok: true, note }); return true; }
  catch (e) { results.push({ name, ok: false, note: e.message }); return false; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const voiceOf = (v) => { while (v && typeof v === 'object') v = v._; return typeof v === 'string' ? v : ''; };
async function read(block, query = '') {
  const r = await fetch(BEACH + '?block=' + encodeURIComponent(block) + query, { headers: { Accept: 'application/json' } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('the beach answered ' + r.status + ' for ' + block);
  return r.json();
}
const sha256 = (s) => createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const bytes = (s) => Buffer.byteLength(s, 'utf8');

/* ── 1. TAKE IT WHOLE: files:<game> 1, its parts at 1.1 to 1.3 in order, against the sha256 its voicing names ── */
let page = '', given = { sha: '', bytes: 0 }, source = '';
if (FILE) {
  page = readFileSync(FILE, 'utf8'); source = FILE;
} else if (URLP) {   /* a game its maker hosts: the page as its own address serves it */
  check('the page answers at ' + URLP, () => true);
  try {
    const r = await fetch(URLP, { headers: { Accept: 'text/html' }, redirect: 'follow' });
    if (!r.ok) throw new Error('it answered ' + r.status);
    page = await r.text(); source = URLP;
  } catch (e) { results[results.length - 1] = { name: 'the page answers at ' + URLP, ok: false, note: e.message }; }
  given.sha = /^[0-9a-f]{64}$/.test(SHA_GIVEN) ? SHA_GIVEN : '';
} else {
  const f = await read(FILES);
  check('the page stands at ' + FILES + ' 1', () => {
    assert(f && f['1'] && typeof f['1'] === 'object', 'no ' + FILES + ' with the page at 1 and its parts beneath');
    const parts = [];
    for (let d = 1; d <= 9; d++) { const p = f['1'][String(d)]; if (p == null) break; assert(typeof p === 'string', 'part 1.' + d + ' is not text'); parts.push(p); }
    assert(parts.length, 'no parts beneath ' + FILES + ' 1');
    parts.forEach((p, i) => assert(bytes(p) <= 65536, 'part 1.' + (i + 1) + ' is ' + bytes(p) + ' bytes'));
    page = parts.join('');
    const v = voiceOf(f['1']);
    given.sha = ((/sha256\s+([0-9a-f]{64})/i.exec(v) || [])[1] || '').toLowerCase();
    given.bytes = +(((/([\d,]+)\s*bytes/i.exec(v) || [])[1] || '0').replace(/,/g, ''));
    source = FILES + ' 1 (' + parts.length + (parts.length === 1 ? ' part' : ' parts') + ')';
    return source;
  });
}
const SHA = sha256(page);
if (!FILE && page) check('its sha256 is the one its maker gave', () => {
  if (!given.sha) return 'none given: computed here, ' + SHA + ', and named on the thread';
  assert(given.sha === SHA, 'the maker gave ' + given.sha + '; the page taken whole is ' + SHA);
  if (given.bytes) assert(given.bytes === bytes(page), 'the maker gave ' + given.bytes + ' bytes; the page is ' + bytes(page));
  return SHA;
});

/* ── 2. ONE FILE, TWO TAGS (THREE FOR A GAME PLAYED LIVE), NOTHING ELSE FROM OUTSIDE (ways:game-plug 1.511, check 1) ── */
const html = page;
check('one file, at most ' + MAX_BYTES + ' bytes (three parts of ' + PART + ')', () => {
  assert(html.trim(), 'the page is empty');
  assert(bytes(html) <= MAX_BYTES, bytes(html) + ' bytes');
  assert(/<!doctype html>/i.test(html), 'no <!doctype html>');
  assert(/<meta[^>]+name=["']viewport["']/i.test(html), 'no viewport line: a phone draws it at desktop width');
  return bytes(html) + ' bytes';
});
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map((m) => ({ attrs: m[1], body: m[2], at: m.index }));
const srcOf = (a) => (/\bsrc\s*=\s*["']([^"']+)["']/i.exec(a) || [])[1] || '';
const attrOf = (a, name) => (new RegExp('\\b' + name + '\\s*=\\s*["\']([^"\']*)["\']', 'i').exec(a) || [])[1];
check('the beach\'s two tags, in order (the room plug third, for a game played live; the flag last, where its makers want it), and no other script from anywhere', () => {
  const outside = scripts.filter((s) => srcOf(s.attrs));
  const flagged = outside.length > 2 && srcOf(outside[outside.length - 1].attrs) === FLAG ? outside.pop() : null;
  if (flagged) assert(attrOf(flagged.attrs, 'data-game') === GAME, 'the flag\'s tag names data-game="' + attrOf(flagged.attrs, 'data-game') + '", not "' + GAME + '"');
  assert(outside.length === 2 || outside.length === 3, outside.length + ' scripts with a src: ' + outside.map((s) => srcOf(s.attrs)).join(', '));
  assert(srcOf(outside[0].attrs) === VOICE, 'the first is not the voice: ' + srcOf(outside[0].attrs));
  assert(srcOf(outside[1].attrs) === PLUG, 'the second is not the plug: ' + srcOf(outside[1].attrs));
  const named = attrOf(outside[1].attrs, 'data-game');
  assert(named === GAME, 'the plug\'s tag names data-game="' + named + '", not "' + GAME + '"');
  if (outside.length === 3) {   // the room plug: the game's players introduced in its own room, pool:<game>, then player to player
    assert(srcOf(outside[2].attrs) === ROOM, 'the third is not the room plug: ' + srcOf(outside[2].attrs));
    const live = attrOf(outside[2].attrs, 'data-game'), room = attrOf(outside[2].attrs, 'data-room');
    assert(live === GAME, 'the room plug\'s tag names data-game="' + live + '", not "' + GAME + '"');
    assert(room == null || room.toLowerCase() === 'pool:' + GAME, 'the room plug names data-room="' + room + '": a game hosted here plays live in its own room, pool:' + GAME);
  }
  const engine = scripts.find((s) => !srcOf(s.attrs) && s.body.includes('// ENGINE BEGIN'));
  assert(engine && engine.at > (flagged || outside[outside.length - 1]).at, 'the page\'s own script stands before the beach\'s tags');
  return 'voice, then plug' + (outside.length === 3 ? ', then the room plug,' : '') + (flagged ? ' and the flag,' : '') + ' with data-game="' + GAME + '"';
});
check('nothing else loaded from outside', () => {
  const bad = [];
  for (const m of html.matchAll(/<(link|img|iframe|frame|object|embed|base|source|video|audio|track|input)\b[^>]*>/gi)) {
    const tag = m[1].toLowerCase(), t = m[0];
    if (['iframe', 'frame', 'object', 'embed', 'base'].includes(tag)) { bad.push('<' + tag + '>'); continue; }
    const u = (/\b(?:src|href|srcset|poster)\s*=\s*["']([^"']+)["']/i.exec(t) || [])[1] || '';
    if (/^(https?:)?\/\//i.test(u)) bad.push('<' + tag + '> ' + u);
  }
  for (const m of html.matchAll(/<meta\b[^>]*http-equiv[^>]*>/gi)) bad.push(m[0]);
  for (const m of html.matchAll(/url\(\s*["']?(https?:)?\/\//gi)) bad.push('a url() in a style');
  if (/@import\b/i.test(html)) bad.push('@import');
  assert(!bad.length, bad.join('; '));
  return 'links to other pages are fine; nothing fetched from elsewhere';
});
const own = scripts.filter((s) => !srcOf(s.attrs)).map((s) => s.body).join('\n');
check('the page\'s own script reaches the beach only through the plug', () => {
  const bad = ['eval(', 'new Function', 'import(', 'document.cookie', 'indexedDB', 'sendBeacon', 'WebSocket', 'XMLHttpRequest', 'EventSource', 'document.domain']
    .filter((w) => own.includes(w));
  assert(!bad.length, 'it uses ' + bad.join(', '));
  return own.includes('fetch(') ? 'it fetches for itself: allowed only to the beach and this site\'s reads, where it is hosted' : 'beachGame and beachVoice only';
});

/* ── 3. THE ENGINE, alone: no page, no clock, no Math.random, whole numbers (function:arcade 3 and 4) ── */
let E = null;
const lines = html.split('\n');
const b0 = lines.findIndex((l) => l.trim().startsWith('// ENGINE BEGIN')), b1 = lines.findIndex((l) => l.trim().startsWith('// ENGINE END'));
const engineText = b0 >= 0 && b1 > b0 ? lines.slice(b0 + 1, b1).join('\n') : '';
function code(text) {   // the engine with its comments and strings blanked, for reading its words
  return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:\\])\/\/.*$/gm, '$1').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
}
check('the engine stands between // ENGINE BEGIN and // ENGINE END, once', () => {
  assert(b0 >= 0 && b1 > b0, 'no lines opening // ENGINE BEGIN and // ENGINE END');
  assert(lines.filter((l) => l.trim().startsWith('// ENGINE BEGIN')).length === 1, 'two ENGINE BEGIN lines');
  return (b1 - b0 - 1) + ' lines';
});
check('the engine touches no page, clock or chance', () => {
  const words = code(engineText);
  const bad = ['Math.random', 'Date', 'performance', 'document', 'window', 'localStorage', 'navigator', 'location', 'fetch', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'crypto', 'beachGame', 'beachVoice']
    .filter((w) => new RegExp('\\b' + w.replace('.', '\\.') + '\\b').test(words));
  assert(!bad.length, 'it uses ' + bad.join(', '));
  return 'none';
});
let STOPS = null, UNIT = 'day', UNITS = 'days', PREMIERES = false;   // a game of stops (below, at DAYS) is known once the engine stands
check('the engine runs on its own and offers what the checks call', () => {
  const ctx = vm.createContext({});
  vm.runInContext('Math.random = function () { throw new Error("Math.random in the engine"); }; Date = function () { throw new Error("Date in the engine"); }; Date.now = Date;', ctx);
  E = vm.runInContext(engineText + '\n;typeof ENGINE === "undefined" ? undefined : ENGINE;', ctx, { timeout: 5000 });
  assert(E && typeof E === 'object', 'no ENGINE defined');
  const fns = ['level', 'start', 'step', 'finished', 'encode', 'decode', 'rerun', 'timeWords', 'bot'];
  const missing = fns.filter((f) => typeof E[f] !== 'function');
  assert(!missing.length, 'ENGINE lacks ' + missing.join(', '));
  assert(E.RATE === 60, 'RATE is ' + E.RATE + ', not 60 steps a second');
  assert(typeof E.VERSION === 'string' && /^[a-z][a-z0-9-]{0,15}$/.test(E.VERSION), 'VERSION is not a short lowercase name: ' + E.VERSION);
  /* a game of PREMIERES (ways:game-plug 1.1222) keeps on its boards each player's first go at a stop, timed from when it begins,
     the thinking included (The Genie's Scales, 29 Nov 2026), so its patience may run to an hour; any other run is out of
     time by three minutes, as QUICK asks */
  PREMIERES = E.PREMIERE === true;
  if (PREMIERES) assert(E.STOPS !== undefined, 'PREMIERE names a game of premieres, but its engine names no stops: a first go is at a stop');
  assert(Number.isInteger(E.LIMIT) && E.LIMIT > 0 && E.LIMIT <= (PREMIERES ? 60 : 3) * 60 * 60, PREMIERES ? 'LIMIT is not a whole number of steps up to an hour' : 'LIMIT is not a whole number of steps up to three minutes');
  if (E.STOPS !== undefined) {
    assert(Array.isArray(E.STOPS) && E.STOPS.length >= 1 && E.STOPS.length <= 9 && E.STOPS.every((x) => /^[1-9]$/.test(String(x))), 'STOPS is not a list of stops, 1 to 9');
    STOPS = E.STOPS.map(String); UNIT = 'stop'; UNITS = 'stops';
  }
  return E.VERSION + ', ' + E.RATE + ' steps a second, out of time at ' + E.LIMIT + (STOPS ? ', a game of stops: ' + STOPS.join(', ') : '') + (PREMIERES ? ', of premieres' : '');
});

function dayOf(d) { return String(d.getUTCFullYear()) + (Math.floor(d.getUTCMonth() / 3) + 1) + (d.getUTCMonth() % 3 + 1) + (Math.floor((d.getUTCDate() - 1) / 7) + 1) + ((d.getUTCDate() - 1) % 7 + 1) + '00'; }
const DAYS = []; for (let i = 0; i < 730; i++) DAYS.push(dayOf(new Date(Date.UTC(2026, 0, 1) + i * 86400000)));
/* A GAME OF STOPS (ways:game-plug 1.122: its spine one deep, its stops at 1 to 9): its engine names them, ENGINE.STOPS, the
   addresses its levels stand at ('1', '2' …), and every check a daily game runs over its days runs over its stops,
   each one, so a player picks any stop and each keeps its own board (The Genie's Scales' lanterns, lane
   bridge-factory.1, 29 Nov 2026, at David's 'I definitely need to be able to go through the different puzzles') */
const AT = STOPS || DAYS;
function whole(x, path = '') {
  if (typeof x === 'number') { if (!Number.isInteger(x)) throw new Error('not a whole number at ' + (path || 'the top') + ': ' + x); return; }
  if (Array.isArray(x)) return x.forEach((v, i) => whole(v, path + '[' + i + ']'));
  if (x && typeof x === 'object') for (const k of Object.keys(x)) whole(x[k], path + '.' + k);
}
function play(lv, move, limit) {   // no input (move 0 on every step) or the move on every step (1): the step it finishes at, or 0
  let s = E.start(lv);
  for (let i = 0; i < limit; i++) { if (E.finished(lv, s)) return i; s = E.step(lv, s, move); whole(s, 'the state'); }
  return E.finished(lv, s) ? limit : 0;
}
const bots = {};
if (E) {
  check(STOPS ? 'the same stop always draws the same level, in whole numbers, every stop' : 'the same day always draws the same level, in whole numbers, every day of 2026 and 2027', () => {
    for (const d of AT) {
      const a = JSON.stringify(E.level(d)), b = JSON.stringify(E.level(d));
      assert(a === b, d + ' drew two levels');
      whole(JSON.parse(a), d);
    }
    if (AT.length > 1) assert(JSON.stringify(E.level(AT[0])) !== JSON.stringify(E.level(AT[1])), 'two ' + UNITS + ' drew the same level');
    return AT.length + ' ' + (AT.length === 1 ? UNIT : UNITS);
  });
  check(STOPS ? 'a good player finishes every stop inside thirty seconds' : 'a good player finishes every third day inside thirty seconds', () => {
    let worst = 0, sum = 0, n = 0;
    for (const d of (STOPS || DAYS.filter((_, i) => i % 3 === 0))) {
      const b = E.bot(E.level(d));
      assert(b && Array.isArray(b.moves) && Number.isInteger(b.steps), d + ': the good player (ENGINE.bot) does not finish');
      assert(b.steps <= 30 * E.RATE, d + ': the good player took ' + E.timeWords(b.steps) + ' s');
      bots[d] = b; worst = Math.max(worst, b.steps); sum += b.steps; n++;
    }
    return n + ' ' + (n === 1 ? UNIT : UNITS) + ', ' + E.timeWords(Math.round(sum / n)) + ' s on average, ' + E.timeWords(worst) + ' s at worst';
  });
  check('doing nothing never finishes, or only far slower than playing', () => {   // ways:game-plug 1.511, check 6: a level that plays itself makes every line a lie
    let slowest = Infinity;
    for (const d of Object.keys(bots).filter((_, i) => STOPS || i % 2 === 0)) {
      const at = play(E.level(d), 0, E.LIMIT);
      if (at) { assert(at >= 2.5 * bots[d].steps, d + ': no input finished in ' + E.timeWords(at) + ' s, the good player in ' + E.timeWords(bots[d].steps) + ' s'); slowest = Math.min(slowest, at / bots[d].steps); }
    }
    return slowest === Infinity ? 'it never finishes' : 'at least ' + slowest.toFixed(1) + ' times slower';
  });
  check('making the move on every step never finishes, or only far slower than playing', () => {
    let slowest = Infinity;
    for (const d of Object.keys(bots).filter((_, i) => STOPS || i % 3 === 0)) {
      const at = play(E.level(d), 1, E.LIMIT);
      if (at) { assert(at >= 2.5 * bots[d].steps, d + ': the move on every step finished in ' + E.timeWords(at) + ' s, the good player in ' + E.timeWords(bots[d].steps) + ' s'); slowest = Math.min(slowest, at / bots[d].steps); }
    }
    return slowest === Infinity ? 'it never finishes' : 'at least ' + slowest.toFixed(1) + ' times slower';
  });
  check('a kept run re-runs to its step, in the time its line says', () => {
    for (const d of Object.keys(bots)) {
      const b = bots[d], p = E.encode(d, b.steps, b.moves), r = E.rerun(p), back = E.decode(p);
      assert(r && r.ok, d + ': ' + p + ' does not re-run: ' + (r && r.error));
      assert(r.steps === b.steps && r.time === E.timeWords(b.steps), d + ': it re-runs to ' + r.steps + ' steps, ' + r.time);
      assert(back && back.day === d && back.steps === b.steps && JSON.stringify(back.moves) === JSON.stringify(b.moves), d + ': the proof does not decode to its run');
      assert(p.length <= 1500, d + ': a proof of ' + p.length + ' characters');
      assert(new RegExp('^\\d+\\.\\d\\d$').test(r.time), 'the time is not seconds to the hundredth: ' + r.time);
    }
    return Object.keys(bots).length + ' runs, e.g. ' + E.encode(AT[0], bots[AT[0]].steps, bots[AT[0]].moves);
  });
  check('a changed run does not', () => {
    for (const d of Object.keys(bots)) {
      const b = bots[d];
      assert(!E.rerun(E.encode(d, b.steps + 1, b.moves)).ok, d + ': a step added still re-runs');
      if (b.moves.length && b.moves[b.moves.length - 1] < b.steps - 1) assert(!E.rerun(E.encode(d, b.steps - 1, b.moves)).ok, d + ': a step taken away still re-runs');
      if (b.moves.length) {
        const dropped = !E.rerun(E.encode(d, b.steps, b.moves.slice(0, -1))).ok;
        const last = b.moves[b.moves.length - 1], moved = b.moves.slice(0, -1).concat(last + 1 < b.steps ? [last + 1] : []);
        assert(dropped || !E.rerun(E.encode(d, b.steps, moved)).ok, d + ': the last move dropped and moved still re-runs');
      }
      const other = AT[(AT.indexOf(d) + 1) % AT.length];
      const there = other === d ? null : E.rerun(E.encode(other, b.steps, b.moves));
      assert(!(there && there.ok && there.day === d), d + ': a run re-runs as another ' + UNIT);
    }
    assert(!E.rerun('').ok && !E.rerun('nonsense').ok, 'nonsense re-runs');
    return 'a step added or taken away, the last move dropped, nonsense';
  });
}

/* ── 4. THE FAMILY ON THE BEACH, as the recipe founds it (ways:game-plug 1.4, and check 10 of 1.511) ── */
let law = null, lawName = '';
if (ON_BEACH) {
  const [spine, fn, gm, room] = await Promise.all([read('spine:' + GAME, '&pscale=0'), read('function:' + GAME), read('game:' + GAME), read('pool:' + GAME)]);
  law = fn || gm; lawName = fn ? 'function:' + GAME : gm ? 'game:' + GAME : '';
  check('spine:' + GAME + ' stands at its floor', () => {
    assert(spine, 'no spine:' + GAME + ': a daily game stands on the clock, its root voiced ten underscores deep');
    assert(spine.floor === 10 || spine.floor === 1, 'its floor is ' + spine.floor + ': ten for a daily game, one for a game of stops');
    /* an engine that names its stops (ENGINE.STOPS) stands one deep, since a player's mirror is founded as deep as the
       spine and a stop's line said in a ten-deep mirror lands where its board never reads; an engine with no STOPS may
       stand either way (Ghost Racer's nine racetracks stand one deep, its engine drawing a track at a stop or a day) */
    if (STOPS) assert(spine.floor === 1, 'its engine names stops but its spine stands ' + spine.floor + ' deep: a game of stops stands one deep, its stops at 1 to 9');
    return 'floor ' + spine.floor + (spine.floor === 10 ? ', on the clock' : ', of stops');
  });
  const lawLines = [];
  (function walk(n) { if (typeof n === 'string') lawLines.push(n); else if (n && typeof n === 'object') Object.keys(n).forEach((k) => walk(n[k])); })(law);
  const find = (w) => { for (const l of lawLines) { const m = new RegExp('^\\s*' + w + '\\s*:\\s*(.+)$', 'i').exec(l); if (m) return m[1].trim(); } return ''; };
  /* the law's stops line, 'stops: 1 <name> · 2 <name> · …', read as the arcade reads it (stopsOf in api/board.js) */
  const stopsOf = (text) => String(text || '').split('·').map((x) => /^\s*([1-9])\b\s*(.*?)\s*$/.exec(x)).filter(Boolean).map((m) => ({ at: m[1], name: m[2] || 'stop ' + m[1] }));
  check('the law says what the plug reads', () => {
    assert(law, 'no function:' + GAME + ' (nor game:' + GAME + ')');
    assert(/^game$/i.test(find('mode')), 'no line \'mode: game\'');
    const brief = find('briefing');
    assert(brief && brief.length <= 280, brief ? 'the briefing runs to ' + brief.length + ' characters: three things only' : 'no line \'briefing: …\'');
    assert(find('room').toLowerCase() === 'pool:' + GAME, 'its room line is \'' + find('room') + '\', not \'pool:' + GAME + '\'');
    assert(/^[A-Z][A-Z0-9_-]*,\s*(lowest|highest) first,\s*(best|last) per player$/i.test(find('board')), 'its board line is \'' + find('board') + '\'');
    assert(find('proof'), 'no line \'proof: …\' saying how a run is kept and checked');
    const pg = find('page');
    assert(/^https:\/\/\S+$/.test(pg), 'no line \'page: https://…\'');
    /* a game of stops names them in its law as its engine does, read as the arcade reads them (api/board.js), each
       with the name a player picks it by; a daily game names none (ways:game-plug 1.1221) */
    const named = stopsOf(find('stops'));
    if (STOPS) {
      assert(named.length, 'its engine names stops but its law has no line \'stops: 1 <name> · 2 <name> · …\'');
      assert(named.map((s) => s.at).join(',') === STOPS.join(','), 'its law names the stops ' + named.map((s) => s.at).join(', ') + ' and its engine ' + STOPS.join(', '));
    } else if (E) assert(!named.length, 'its law names stops but its engine draws a level a day: a game of stops names them in ENGINE.STOPS');
    if (PREMIERES) assert(find('premiere'), 'its engine keeps premieres but its law has no line \'premiere: …\' saying how');
    return 'board: ' + find('board') + (named.length ? ' · stops: ' + named.map((s) => s.at + ' ' + s.name).join(' · ') : '') + ' · page: ' + pg;
  });
  /* THE MONEY LINE (the block financial-engine 1.1113, ways:game-plug 1.431): a game takes money once its law names who made it,
     the one column nothing on the beach can detect, so every game plugged arrives with its makers named, the maker
     plugging it among them; read as the weightings read it (weigh.js lawOf) */
  check('the law names its makers', () => {
    const L = weigh.lawOf(law, GAME);
    assert(L.makers.length, 'its law names no makers: a money line, \'SUPPORT — …\', with \'makers: <handle>, …\' beneath it');
    if (BY) assert(L.makers.some((m) => m.toLowerCase() === String(BY).trim().toLowerCase()), 'its makers are ' + L.makers.join(', ') + ', and the maker plugging it is ' + BY);
    return 'makers: ' + L.makers.join(', ') + (L.support ? '' : ' (no SUPPORT line above them: the beach\'s default split)');
  });
  check('the page line names where it plays', () => {
    const pg = find('page');
    if (URLP) assert(pg === URLP, 'its maker hosts it at ' + URLP + '; its law says ' + pg);
    else if (!FILE) assert(pg === SITE + '/games/' + GAME, 'a game hosted here plays at ' + SITE + '/games/' + GAME + '; its law says ' + pg);
    return pg;
  });
  check('pool:' + GAME + ' stands, the room', () => {
    assert(room && typeof room === 'object', 'no pool:' + GAME);
    return voiceOf(room).slice(0, 80) || '(no purpose line)';
  });
}

/* ── the report ── */
const failed = results.filter((r) => !r.ok);
console.log('\n' + GAME + ' — ' + (source || FILE) + '\n');
for (const r of results) console.log('  ' + (r.ok ? '✓' : '✗') + ' ' + r.name + (r.note ? '\n      ' + r.note : ''));
console.log('\n  sha256 ' + SHA + ' · ' + bytes(page) + ' bytes');
console.log('  ' + (failed.length ? failed.length + ' of ' + results.length + ' checks failed' : 'all ' + results.length + ' checks pass') + '\n');
if (SAVE && page) writeFileSync(SAVE, page);
if (JSON_OUT) {   /* the verdict for the plug's checker, one line (scripts/plug-check.mjs) */
  const said = []; (function walk(n) { if (typeof n === 'string') said.push(n); else if (n && typeof n === 'object') Object.keys(n).forEach((k) => walk(n[k])); })(law);
  const line = (w) => { for (const l of said) { const m = new RegExp('^\\s*' + w + '\\s*:\\s*(.+)$', 'i').exec(l); if (m) return m[1].trim(); } return ''; };
  const L = law ? weigh.lawOf(law, GAME) : { makers: [] };
  console.log('PLUG-JSON ' + JSON.stringify({ game: GAME, ok: !failed.length, checks: results.length, passed: results.length - failed.length,
    failed: failed.map((r) => ({ name: r.name, note: r.note })), sha256: SHA, bytes: bytes(page), source,
    title: ((/<title>([^<]*)<\/title>/i.exec(page) || [])[1] || GAME).trim(),
    makers: L.makers, madeFor: line('made for'), page: line('page'), law: lawName, room: line('room') }));
}
if (failed.length) process.exit(1);

/* ── 5. THE FEE (ways:game-plug 4.8): paid for already on the shelf, a ticket in the maker's name, or David's word it is free ── */
const listPath = join(ROOT, 'games', 'list.json');
const list = existsSync(listPath) ? JSON.parse(readFileSync(listPath, 'utf8')) : [];
let fee = feeOf(list, GAME), unpaid = '';
if (fee) console.log('  the fee: settled on the shelf, ' + fee + ' (a new version of the game needs no other ticket)');
else if (FREE) { fee = 'free — ' + FREE.trim(); console.log('  the fee: none, at David\'s word: ' + FREE.trim()); }
else if (FILE || !ON_BEACH) console.log('  the fee: ' + FEE.words + ', read on the beach once the game is handed in (ways:game-plug 4.8)');
else if (BY) {
  try {
    const t = await ticketFor(BY);
    const other = t.ok ? boundTo(list, t.nonce, GAME) : '';
    if (t.ok && !other) { fee = 'ticket ' + t.nonce + ' · ' + t.grain + ':' + t.side; console.log('  the fee: paid, a ticket in ' + BY + '\'s name, ' + fee); }
    else unpaid = other ? 'the ticket in ' + BY + '\'s name (' + t.grain + ') already plugged ' + other + ', and one ticket plugs one game' : t.why;
  } catch (e) { unpaid = 'the ticket could not be read: ' + e.message; }
} else unpaid = 'the maker\'s ticket is read with --by <their handle>';
if (unpaid) console.log('  the fee: not paid yet — ' + unpaid + '.\n      ' + FEE.words + ', a ticket in the maker\'s own name, their handle in the box: ' + FEE.share +
  '\n      it plugs once the ticket stands, or with --free \'<where David said this game is free>\'');
console.log('');
if (PLUGGING && !fee) { console.log('  nothing plugged: ' + GAME + ' is not paid for\n'); process.exit(1); }

/* ── 6. PLUG IT: the page hosted in its frame (scripts/plug-host.mjs), and its line on the shelf ── */
if (PLUGGING) {
  const title = ((/<title>([^<]*)<\/title>/i.exec(html) || [])[1] || GAME).trim();
  const what = ((/<meta[^>]+name=["']description["'][^>]+content=(["'])([\s\S]*?)\1/i.exec(html) || [])[2] || '').trim();   // a description may hold the other quote
  const dir = join(ROOT, 'games', GAME);
  mkdirSync(dir, { recursive: true });
  const hosted = hostedPage(html);
  writeFileSync(join(dir, 'game.html'), hosted);
  writeFileSync(join(dir, 'index.html'), framePage({ game: GAME, title, what, by: BY }));
  const entry = { game: GAME, title, what, by: BY, page: SITE + '/games/' + GAME, law: law ? 'function:' + GAME : '', room: 'pool:' + GAME,
    files: FILES, sha256: SHA, bytes: bytes(page), hosted: sha256(hosted), thread: THREAD, plugged: new Date().toISOString().slice(0, 10), fee };
  const at = list.findIndex((g) => g.game === GAME);
  if (at >= 0) list[at] = entry; else list.push(entry);
  writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
  console.log('  plugged: games/' + GAME + '/game.html (hosted sha256 ' + entry.hosted + '), games/' + GAME + '/index.html, games/list.json');
  console.log('  play it here first: NODE_PATH=$(npm root -g) node scripts/smoke-games.mjs ' + GAME);
  console.log('  live once merged at ' + entry.page + '\n');
}
