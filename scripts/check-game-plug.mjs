#!/usr/bin/env node
/* scripts/check-game-plug.mjs — the battery for ways:game-plug, the one block that teaches any AI to make a game for
 * the beach (lane delve.1, 10 Dec 2026, at David's 'Maybe test batteries?'). The block is words, and words drift from
 * the code they describe and from the blocks they name, so this reads the block as the beach serves it and checks:
 *   1. ITS SHAPE: only _ and 1 to 9 at any position, and every frame (an underscore with positions beneath it) under
 *      400 characters, so a walk through bsp-mcp hands each rung whole (WHOLE_RUNG in bsp-mcp's src/bsp-fn.ts);
 *   2. ITS OWN ADDRESSES: every address it cites in its own space stands in it;
 *   3. THE BLOCKS IT NAMES: every block it names stands on the beach, and every address it cites in another block
 *      stands there (a sentinel, pscale://<name>, read from bsp-mcp's own source);
 *   4. ITS PAGES KEPT AS CODE: 1.13 and 2.23 joined by the formula their words give, to the bytes and sha256 their
 *      frames state; the stub put to the plug service's own checks (scripts/plug-game.mjs --file); the live stub's tags
 *      in order, nothing loaded from outside, its scripts parsing; and FILL where its words say FILL;
 *   5. ITS WORDS AGAINST THE CODE THAT RUNS: every file it names stands in this site; every call it names after
 *      beachGame., beachVoice., beachRoom., GameLobby., GameCup., Patchwork., TeamRegister., FlockWorld., FlockCensus.,
 *      BeachGhost. (and lobby. and cup.) stands in that script; every ready-made element it names is defined;
 *   6. THE BLOCKS IT SUPERSEDED: ways:plug, ways:play-together and ways:arcade each open SUPERSEDED at the root and at
 *      1 to 9, and every address their maps send a reader to stands in the game plug.
 * Its words, what each check means and the fresh reader's test beside it, at ways:game-plug 9.5.
 *   node scripts/check-game-plug.mjs                         the block as the beach serves it
 *   node scripts/check-game-plug.mjs --file <block.json>     a draft on this computer instead, before it is written
 *   node scripts/check-game-plug.mjs --code <pscale-beach>   the plug's code from a checkout instead of the beach
 *   node scripts/check-game-plug.mjs --no-beach --file <f>   nothing fetched: 1, 2, 4 and the site's half of 5 (the plug's
 *                                                            half too with --code); 3 and 6 say they were not run
 * Exits 1 on any failure; a check that cannot run says why and counts as a failure, never a pass. A check --no-beach
 * leaves out is named as not run, and the last line says so: a pass with --no-beach is never the whole battery's. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ORIGIN = 'https://beach.happyseaurchin.com';
const BEACH = ORIGIN + '/.well-known/pscale-beach';
const SENTINELS = 'https://raw.githubusercontent.com/pscale-commons/bsp-mcp-server/main/src/';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WHOLE_RUNG = 400;
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const FILE = opt('--file'), CODE = opt('--code'), ON_BEACH = !args.includes('--no-beach');

let pass = true, n = 0;
const notRun = [];
const skip = (label, why) => { notRun.push(label); console.log(`  – ${label} (not run: ${why})`); };
const check = (label, ok, detail) => {
  n++; if (!ok) pass = false;
  console.log(`  ${ok ? '✓' : '✗'} ${label}` + (ok || detail === undefined ? '' : '\n      ' + (typeof detail === 'string' ? detail : JSON.stringify(detail))));
};
const head = t => console.log('\n' + t);

async function get(block, spindle) {
  const u = BEACH + '?block=' + encodeURIComponent(block) + (spindle ? '&spindle=' + encodeURIComponent(spindle) : '');
  const r = await fetch(u, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(block + (spindle ? ' ' + spindle : '') + ': HTTP ' + r.status);
  return r.json();
}
async function text(url) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(url + ': HTTP ' + r.status); return r.text(); }

// the walker, as far as this needs it: a floor-1 address's digits, its node, and the voice at a node
const digitsOf = a => String(a).replace('.', '').split('');
const at = (blk, a) => { let n = blk; for (const d of digitsOf(a)) { if (!n || typeof n !== 'object' || !(d in n)) return undefined; n = n[d]; } return n; };
const voice = n => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n : ''; };
const addr = p => p.length ? p[0] + (p.length > 1 ? '.' + p.slice(1).join('') : '') : 'root';
const all = n => typeof n === 'string' ? n : Object.keys(n).filter(k => /^[1-9]$/.test(k)).sort().map(k => all(n[k])).join('');

if (!ON_BEACH && !FILE) { console.log('--no-beach reads the block from --file <block.json>'); process.exit(1); }
const block = FILE ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : await get('ways:game-plug');
if (!block) { console.log('ways:game-plug is not on the beach'); process.exit(1); }

// every position, its text, and whether it is a code leaf (a part's 1 in 1.13 or 2.23)
const POS = [];
(function walk(nd, p) {
  const a = addr(p);
  if (typeof nd === 'string') { POS.push({ a, p, text: nd, frame: false, code: /^(1\.13|2\.23)[1-8]1$/.test(a) }); return; }
  POS.push({ a, p, text: typeof nd._ === 'string' ? nd._ : '', frame: true, node: nd, keys: Object.keys(nd) });
  for (const k of Object.keys(nd)) if (/^[1-9]$/.test(k)) walk(nd[k], p.concat(k));
})(block, []);
const OWN = new Set(POS.map(x => x.a));
const WORDS = POS.filter(x => !x.code);

head('1. THE SHAPE');
const badKeys = POS.filter(x => x.frame && x.keys.some(k => !/^(_|[1-9])$/.test(k))).map(x => x.a);
check('only _ and 1 to 9 at every position', !badKeys.length, badKeys);
const notString = POS.filter(x => x.frame && typeof x.node._ !== 'string').map(x => x.a);
check('every underscore is words (no hidden directory)', !notString.length, notString);
const empty = POS.filter(x => !x.text.trim()).map(x => x.a);
check('no position stands empty', !empty.length, empty);
const long = POS.filter(x => x.frame && x.keys.some(k => /^[1-9]$/.test(k)) && x.text.length > WHOLE_RUNG).map(x => x.a + ' ' + x.text.length);
check(`every frame at most ${WHOLE_RUNG} characters, so a walk hands each rung whole`, !long.length, long);
check('the root opens THE GAME PLUG and names 1, 2, 3, 4 and 9', /^THE GAME PLUG/.test(block._) && ['1', '2', '3', '4', '9'].every(k => k in block));

head('2. ITS OWN ADDRESSES');
// an address in the block's own space: a d.ddd not written after another block's name, nor a quantity (3.63-second, 2.4 km)
const EXTERNAL = /((?:[a-z][a-z0-9-]*:)+[a-z0-9-]+|pscale:\/\/[a-z-]+|settings|financial-engine|the law's|game-universe:keel)\s+$/;
const QUANTITY = /^(-second|\s*km\b|\s*s\b|\s*seconds?\b|%)/;
const missingOwn = [];
for (const x of WORDS) {
  const re = /(?<![\w.:/#-])(\d\.\d+)(?![\d.])/g; let m;
  while ((m = re.exec(x.text))) {
    const before = x.text.slice(Math.max(0, m.index - 48), m.index), after = x.text.slice(m.index + m[1].length, m.index + m[1].length + 14);
    if (EXTERNAL.test(before) || QUANTITY.test(after) || /^ of the law\b/.test(after)) continue;
    if (!OWN.has(m[1])) missingOwn.push(x.a + ' → ' + m[1]);
  }
}
check('every address the block cites in its own space stands in it', !missingOwn.length, missingOwn);

head('3. THE BLOCKS IT NAMES');
if (!ON_BEACH) skip('the blocks it names, and the addresses it cites in them, on the beach', '--no-beach');
else {
  const NAME = /\b((?:ways|spine|function|pool|files|teams|patchwork|world|game-universe|cups?|census|plex|games|archive|test)(?::[a-z0-9-]+)+)(?![:a-z0-9-])/g;
  const names = new Map();
  for (const x of WORDS) { let m; while ((m = NAME.exec(x.text))) if (!names.has(m[1])) names.set(m[1], x.a); }
  for (const bare of ['financial-engine', 'settings']) if (WORDS.some(x => new RegExp('\\b' + bare + '\\b').test(x.text))) names.set(bare, '');
  const absent = [];
  for (const [nm, where] of names) { try { if ((await get(nm)) === null) absent.push(nm + ' (named at ' + where + ')'); } catch (e) { absent.push(nm + ': ' + e.message); } }
  check(`every block it names stands on the beach (${names.size} named)`, !absent.length, absent);
  // an address in another block: '<name> <address>' or 'pscale://<name> <address>'
  const REF = /\b((?:[a-z][a-z0-9-]*:)+[a-z0-9-]+|pscale:\/\/[a-z-]+|financial-engine|settings)\s+(\d(?:\.\d+)?)(?![\d.])/g;
  const refs = new Map();
  for (const x of WORDS) { let m; while ((m = REF.exec(x.text))) { const k = m[1] + ' ' + m[2]; if (!refs.has(k) && !/^thread:/.test(m[1])) refs.set(k, x.a); } }
  const CONDITIONAL = { 'settings 1.3': 'the vapour\'s host, named only when the beach has one', 'settings 1.4': 'the vapour\'s key, likewise' };
  const gone = [];
  for (const [k, where] of refs) {
    if (CONDITIONAL[k]) continue;
    const [nm, a] = k.split(' ');
    try {
      const node = nm.startsWith('pscale://') ? at(JSON.parse(await text(SENTINELS + nm.slice(9) + '.json')), a) : await get(nm, a);
      if (node === null || node === undefined) gone.push(k + ' (cited at ' + where + ')');
    } catch (e) { gone.push(k + ': ' + e.message); }
  }
  check(`every address it cites in another block stands there (${refs.size} cited)`, !gone.length, gone);
}

head('4. ITS PAGES KEPT AS CODE');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'game-plug-'));
const PAGES = {};
for (const [dirA, name] of [['1.13', 'gates'], ['2.23', 'gather']]) {
  const dir = at(block, dirA), words = voice(dir);
  const m = /make ([\d,]+) bytes, sha256 ([0-9a-f]{64})/.exec(words);
  if (!m) { check(`${dirA} states its joined page's bytes and sha256`, false, words.slice(0, 160)); continue; }
  const page = '12345678'.split('').map(k => all(dir[k] || '')).join(''), bytes = Buffer.from(page, 'utf8');
  const sha = crypto.createHash('sha256').update(bytes).digest('hex');
  check(`${dirA} joins to ${m[1]} bytes, sha256 ${m[2].slice(0, 12)}…`, bytes.length === +m[1].replace(/,/g, '') && sha === m[2], { bytes: bytes.length, sha });
  fs.writeFileSync(PAGES[name] = path.join(tmp, name + '.html'), page);
  const said = all(dir['9'] || '') + words;
  if (/places marked FILL/.test(said)) check(`${dirA}: the page carries the FILL marks its words send a maker to`, /\bFILL\b/.test(page));
  if (/words say FILL/.test(said)) check(`${dirA}: its parts' words carry the FILL marks its words send a maker to`, '12345678'.split('').some(k => /\bFILL\b/.test(voice(dir[k]))));
  const parts = '12345678'.split('').map(k => voice(dir[k])).filter(Boolean);
  check(`${dirA}: eight parts, each with its words above its code`, parts.length === 8 && '12345678'.split('').every(k => typeof dir[k]['1'] === 'string'));
}
if (PAGES.gates) {
  let out = '', ok = false;
  try { out = execFileSync('node', [path.join(ROOT, 'scripts/plug-game.mjs'), 'gates', '--file', PAGES.gates, '--no-beach'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); ok = true; }
  catch (e) { out = String(e.stdout || '') + String(e.stderr || ''); }
  const failed = out.split('\n').filter(l => /✗/.test(l));
  check('the stub (1.13) passes the plug service\'s own checks, scripts/plug-game.mjs --file', ok && !failed.length, failed.length ? failed : out.slice(-400));
}
if (PAGES.gather) {
  const g = fs.readFileSync(PAGES.gather, 'utf8');
  const srcs = [...g.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map(m => m[1]);
  check('the live stub (2.23) loads the voice, the plug and the room plug, then the lobby, in order, and nothing else',
    JSON.stringify(srcs) === JSON.stringify([ORIGIN + '/button/voice.js', ORIGIN + '/button/game.js', ORIGIN + '/button/room.js', '/games/lobby.js']), srcs);
  check('the live stub names its game in each beach tag', (g.match(/data-game="gather"/g) || []).length === 2 && /room\.js" data-game="gather"/.test(g));
  check('the live stub loads nothing else from outside (no link, image, frame or media from an address)', !/<(link|img|iframe|video|audio|source)\b[^>]*\b(src|href)="https?:/i.test(g));
  const bad = [];
  [...g.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m, i) => {
    const f = path.join(tmp, 'gather-' + i + '.js'); fs.writeFileSync(f, m[1]);
    try { execFileSync('node', ['--check', f], { stdio: 'pipe' }); } catch (e) { bad.push(String(e.stderr).split('\n').slice(0, 3).join(' ')); }
  });
  check('the live stub\'s own script parses', !bad.length, bad);
}

head('5. ITS WORDS AGAINST THE CODE THAT RUNS');
const allWords = WORDS.map(x => x.text).join('\n');
const filesNamed = new Set([...allWords.matchAll(/(?<![\w<])\/?((?:scripts|games|api)\/[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:json|html|mjs|js))(?![a-z0-9])/g)].map(m => m[1]));
const UNBUILT = x => /\bNOT (BUILT|LIVE)\b/.test(x.text);
const namedOnlyUnbuilt = needle => WORDS.filter(x => x.text.includes(needle)).every(UNBUILT);
const noFile = [...filesNamed].filter(f => !fs.existsSync(path.join(ROOT, f)));
const excused = noFile.filter(f => namedOnlyUnbuilt(f));
check(`every file of this site it names stands here (${filesNamed.size} named${excused.length ? '; not built, said so: ' + excused.join(', ') : ''})`, noFile.length === excused.length, noFile.filter(f => !excused.includes(f)));
let beachCode = {};
try {
  for (const f of ['game.js', 'voice.js', 'room.js']) beachCode[f] = CODE ? fs.readFileSync(path.join(CODE, 'button', f), 'utf8') : ON_BEACH ? await text(ORIGIN + '/button/' + f) : null;
} catch (e) { check('the plug\'s own code read', false, e.message); }
const SOURCE = {
  beachGame: () => beachCode['game.js'], beachVoice: () => beachCode['voice.js'], beachRoom: () => beachCode['room.js'],
  GameLobby: 'games/lobby.js', lobby: 'games/lobby.js', GameCup: 'games/cup.js', cup: 'games/cup.js', Patchwork: 'games/patchwork.js',
  TeamRegister: 'games/teams.js', FlockWorld: 'games/world.js', FlockCensus: 'games/census.js', BeachGhost: 'games/ghost.js',
};
const read = s => typeof s === 'function' ? s() : (fs.existsSync(path.join(ROOT, s)) ? fs.readFileSync(path.join(ROOT, s), 'utf8') : null);
const calls = new Map();
for (const x of WORDS) for (const m of x.text.matchAll(/\b(beachGame|beachVoice|beachRoom|GameLobby|lobby|GameCup|cup|Patchwork|TeamRegister|FlockWorld|FlockCensus|BeachGhost)\.([A-Za-z_]\w*)/g)) {
  const k = m[1] + '.' + m[2]; if (!calls.has(k)) calls.set(k, x.a);
}
const noCall = [], unread = new Set(), PLUG = ['beachGame', 'beachVoice', 'beachRoom'], plugUnread = !CODE && !ON_BEACH;
for (const [k, where] of calls) {
  const [obj, fn] = k.split('.');
  if (plugUnread && PLUG.includes(obj)) continue;
  const src = read(SOURCE[obj]);
  if (src === null || src === undefined) { if (!namedOnlyUnbuilt(k)) unread.add(obj + ' (' + (typeof SOURCE[obj] === 'string' ? SOURCE[obj] : 'the beach') + ', named at ' + where + ')'); continue; }
  if (!new RegExp('\\b' + fn + '\\b').test(src)) noCall.push(k + ' (named at ' + where + ')');
}
const plugCalls = [...calls.keys()].filter(k => PLUG.includes(k.split('.')[0])).length;
check(`every script whose calls it names can be read (${plugUnread ? calls.size - plugCalls + ' of ' + calls.size : calls.size} calls)`, !unread.size, [...unread]);
check('every call it names stands in its script', !noCall.length, noCall);
if (plugUnread) skip(`the ${plugCalls} calls it names into the plug, its ready-made elements and its event`, '--no-beach without --code');
const ELEMENTS = { 'beach-board': 'game.js', 'beach-room': 'game.js', 'beach-claim': 'game.js', 'beach-here': 'room.js' };
if (!plugUnread) {
  const noEl = Object.entries(ELEMENTS).filter(([el, f]) => allWords.includes('<' + el) && beachCode[f] !== undefined && beachCode[f] !== null && !beachCode[f].includes("'" + el + "'") && !beachCode[f].includes('"' + el + '"')).map(([el]) => el);
  check('every ready-made element it names is defined by the plug', !noEl.length, noEl);
  const kept = beachCode['game.js'];
  check("the event it names, 'beachgame:kept', is the plug's", !!kept && kept.includes('beachgame:kept'));
}
const vercel = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
check("the hosted game's sandbox it describes (2.31) is vercel.json's: default-src 'none', the sandbox header", /default-src 'none'/.test(vercel) && /sandbox/.test(vercel));

head('6. THE BLOCKS IT SUPERSEDED');
if (!ON_BEACH) skip('the blocks it superseded, and the addresses their maps send a reader to', '--no-beach');
else for (const old of ['ways:plug', 'ways:play-together', 'ways:arcade']) {
  const b = await get(old);
  if (!b) { check(old + ' stands', false); continue; }
  const heads = [['root', voice(b)]].concat('123456789'.split('').filter(k => k in b).map(k => [k, voice(b[k])]));
  const notMarked = heads.filter(([, t]) => !/^SUPERSEDED 10 December 2026/.test(t)).map(([k]) => k);
  check(`${old}: its root and every branch open SUPERSEDED`, !notMarked.length, notMarked);
  const lost = [];
  for (const [k, t] of heads) {
    let h = t.split(/what follows stands as it was/)[0].replace(/10 December 2026/, '');
    const targets = [];
    for (const m of h.matchAll(/→\s*(?:ways:game-plug\s+)?(?:its\s+)?(\d(?:\.\d+)?)/g)) targets.push(m[1]);
    h = h.replace(/(\d(?:\.\d+)?(?:\s+to\s+\d(?:\.\d+)?)?)\s*→/g, '→');
    for (const m of h.matchAll(/(?<![\w.:-])(\d\.\d+)(?![\d.])/g)) if (!EXTERNAL.test(h.slice(Math.max(0, m.index - 48), m.index))) targets.push(m[1]);
    for (const a of targets) if (!OWN.has(a)) lost.push(k + ' → ' + a);
  }
  check(`${old}: every address its map sends a reader to stands in the game plug`, !lost.length, lost);
}

fs.rmSync(tmp, { recursive: true, force: true });
const left = notRun.length ? `, ${notRun.length} not run under --no-beach: not the whole battery` : '';
console.log(pass ? `\ncheck-game-plug passed (${n} checks)${left}` : `\ncheck-game-plug FAILED${left}`);
process.exit(pass ? 0 : 1);
