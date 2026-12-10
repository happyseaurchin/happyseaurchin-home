#!/usr/bin/env node
/* scripts/build-riposte.mjs — Riposte, hosted (lane riposte.1, 10 Dec 2026, at David's word in a Claude Code cloud seat:
 * 'Upload this game and plug it into the beach so that it enables multiplayer, i.e. basically 2 players fighting each
 * other … allow an invite so I can play online, invite a person, and we can play together … possibly fit into a cup …
 * consider how it can be set up for more than 2 players against each other'). happyseaurchin's game, built by keel in the
 * claude.ai Project Keel (its second round, r2, at David's word: the speed control and blocks that hold), one page: a
 * duel on nine squares that stand for the opponent's body, tap to thrust, swipe to cut, tap their blow to block it, swipe
 * across it to parry, breath, distance and angle; weapons from rapier to Dane axe by weight and reach; against the
 * computer, and a socket other games open a duel through (Delve's fight).
 *
 *   node scripts/build-riposte.mjs                  the page as handed in, from files:riposte 1 on the beach
 *   node scripts/build-riposte.mjs --file <page>   the page from this computer (before files:riposte stands)
 *
 * Either way the page must be the one keel made, byte for byte (its sha256 below, as files:riposte voices it). Keel's page
 * has no daily level and no board, so it is hosted as Football was, on its own terms: this script makes
 * games/riposte/game.html from the page by exact changes, each asserted to apply once, then the bridge line every hosted
 * game carries (plug-host.mjs); writes its frame, games/riposte/index.html, with its still for the large link card; and
 * sets its line in games/list.json. THE CHANGES, keel's engine (the duel, its weapons, its mind), his drawing and his touch
 * touched nowhere:
 *   (1) the Google Fonts lines become the faces the page draws with, EB Garamond (upright 400 to 600, italic 400) and
 *       Grenze Gotisch (600), Google Fonts' latin files as served, SIL Open Font License 1.1, inline as data: fonts,
 *       because the header vercel.json gives /games/:game/game takes font-src data: and fetches no font (never widened);
 *   (2) the beach's tags (the voice, the plug and the room plug, each data-game="riposte") and the site's lobby and cup
 *       (/games/lobby.js, /games/cup.js), before the page's own scripts;
 *   (3) to (12) keel's page across phones, each a line or two: his hands (act, gesture, a held guard) sent to the duel's
 *       host when the duel is across phones; his loop handing such a duel to NET.frame (the host runs his engine, the
 *       other phone draws the host's state mirrored); his end, his Again and Change the fight, his pause, his speed and
 *       his Leave the duel each asking NET first when the duel is across phones, else exactly as he wrote them;
 *   (13) scripts/riposte-together.js before his socket: the site's lobby (Play online on the first screen, Invite, Fight),
 *       winner stays on for more than two, the duel across phones, and the cup.
 * Prints each file's sha256; nothing is written unless every change applies once. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedPage, framePage, SITE } from './plug-host.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
const PLUG = 'https://beach.happyseaurchin.com/button/game.js';
const ROOM = 'https://beach.happyseaurchin.com/button/room.js';   // the room plug: phones introduced, then phone to phone
const LOBBY = '/games/lobby.js';   // online, invite, play (games-lobby-js.md), loaded as /games/world.js is
const CUP = '/games/cup.js';   // a cup: register, link, play (games-cup-js.md)
const GAME = 'riposte', LANE = 'riposte.1';
const WORD = 'Upload this game and plug it into the beach so that it enables multiplayer';
const META = {
  title: 'Riposte', sha: '84ce387069a2fb23edc902d9dfe036b11a7fcefb150e001c2d0552dd389253a2', bytes: 126395,
  what: 'Riposte: a duel on nine squares that stand for your opponent. Tap to thrust, swipe to cut; tap their blow to block it, swipe across it to parry. Rapier to Dane axe, each by its weight and reach. Fight the computer, or a friend on their own phone: invite them by a link, and with more of you the winner stays on. happyseaurchin\'s game, built by keel.'
};
/* the three faces, Google Fonts' latin files as served, found by their sha256 in any game hosted here, else fetched and checked */
const FONTS = [
  { family: 'EB Garamond', style: 'normal', weight: '400 600', sha: '88603384163d301aebd5bd769832a8bfe3c9004ec24178417b9817f0ad32c63b', url: 'https://fonts.gstatic.com/s/ebgaramond/v33/SlGUmQSNjdsmc35JDF1K5GR1SDk.woff2' },
  { family: 'EB Garamond', style: 'italic', weight: '400', sha: 'fc5851c4466e73bec048bb62d65f8abadf70d602816687e6d364214e35fa8abb', url: 'https://fonts.gstatic.com/s/ebgaramond/v33/SlGFmQSNjdsmc35JDF1K5GRwUjcdlttVFm-rI7e8QL99U6g.woff2' },
  { family: 'Grenze Gotisch', style: 'normal', weight: '600', sha: 'e817800b464d038e053a047f8be94e3193a4523d97ca2fa8bb305d7a8fdb4d31', url: 'https://fonts.gstatic.com/s/grenzegotisch/v20/Fh4hPjjqNDz1osh_jX9YfjudpBJBNV5y5wf_k1i58Thkd4qc.woff2' }
];

const args = process.argv.slice(2);
const FILE = args.includes('--file') ? args[args.indexOf('--file') + 1] : null;
const sha256 = (s) => createHash('sha256').update(typeof s === 'string' ? Buffer.from(s, 'utf8') : s).digest('hex');
const bytes = (s) => Buffer.byteLength(s, 'utf8');
function fail(msg) { console.error('  ✗ ' + msg + '\n  nothing written'); process.exit(1); }

/* ── the page as handed in ── */
let page, source;
if (FILE) { page = readFileSync(FILE, 'utf8'); source = FILE; }
else {
  const r = await fetch(BEACH + '?block=' + encodeURIComponent('files:' + GAME), { headers: { Accept: 'application/json' } });
  if (!r.ok) fail('files:' + GAME + ' answered ' + r.status);
  const f = await r.json(), parts = [];
  for (let d = 1; d <= 9; d++) { const p = f && f['1'] && f['1'][String(d)]; if (p == null) break; parts.push(typeof p === 'string' ? p : p && p._); }
  if (!parts.length || parts.some((p) => typeof p !== 'string')) fail('no parts beneath files:' + GAME + ' 1');
  page = parts.join(''); source = 'files:' + GAME + ' 1 (' + parts.length + ' parts)';
}
if (sha256(page) !== META.sha || bytes(page) !== META.bytes) fail(source + ' is ' + bytes(page) + ' bytes, sha256 ' + sha256(page) + '; keel\'s page is ' + META.bytes + ' bytes, ' + META.sha);

/* ── the faces, inline ── */
async function face(want) {
  const r = await fetch(want.url).catch((e) => fail(want.family + ' ' + want.style + ' could not be fetched: ' + e.message));
  if (!r.ok) fail(want.family + ' ' + want.style + ' answered ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (sha256(buf) !== want.sha) fail(want.family + ' ' + want.style + ' is not the file this build was checked with (sha256 ' + sha256(buf) + ')');
  return buf.toString('base64');
}
const faces = [];
for (const f of FONTS) faces.push("@font-face{font-family:'" + f.family + "';font-style:" + f.style + ';font-weight:' + f.weight + ';font-display:swap;src:url(data:font/woff2;base64,' + (await face(f)) + ") format('woff2')}");

/* ── the changes, each applied once ── */
const TOGETHER = readFileSync(join(ROOT, 'scripts', 'riposte-together.js'), 'utf8');
if (/<\/script/i.test(TOGETHER)) fail('scripts/riposte-together.js says </script, which would end its own tag');
const TAGS = `<script src="${VOICE}"></script>
<script src="${PLUG}" data-game="${GAME}"></script>
<script src="${ROOM}" data-game="${GAME}"></script>
<script src="${LOBBY}"></script>
<script src="${CUP}"></script>
`;
const SOCKET = '// ---------------------------------------------------------------- the socket: other games open a duel here and are handed the result';
const CHANGES = [
  ['the Google Fonts lines, as the faces inline',
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Grenze+Gotisch:wght@600&display=swap" rel="stylesheet">\n',
    '<style>\n/* the faces this page draws with, inline (font-src data:): Google Fonts\' latin files for EB Garamond and Grenze Gotisch as served, SIL Open Font License 1.1 */\n' + faces.join('\n') + '\n</style>\n'],
  ['the beach\'s tags, the lobby and the cup, before the page\'s own scripts', '<script>/* Riposte — the engine.', TAGS + '<script>/* Riposte — the engine.'],
  ['his feet across phones, to the duel\'s host',
    'function act(a) { if (!FT || paused || FT.ended || FT.watch) return; Sound.init(); FT.d.act(0, a); }',
    'function act(a) { if (!FT || paused || FT.ended || FT.watch) return; Sound.init(); if (FT.net) { NET.input({ a }); return; } FT.d.act(0, a); }'],
  ['his hands across phones, to the duel\'s host',
    'function gesture(g) { if (!FT || paused || FT.ended || FT.watch) return; Sound.init(); FT.d.interpret(0, g); }',
    'function gesture(g) { if (!FT || paused || FT.ended || FT.watch) return; Sound.init(); if (FT.net) { NET.input({ g }); return; } FT.d.interpret(0, g); }'],
  ['a held guard across phones, asked of the duel\'s host',
    '  return !!d.interpret(0, { kind: \'hold\', r: P.cell[0], c: P.cell[1] }).ok;\n}',
    '  if (FT.net) return NET.hold(P);   /* a duel across phones: the host raises it (lane riposte.1) */\n  return !!d.interpret(0, { kind: \'hold\', r: P.cell[0], c: P.cell[1] }).ok;\n}'],
  ['his loop, a duel across phones handed to NET',
    '    if (!paused && !FT.ended) { heldPresses(); d.step(dt); handle(FT, d.drain(), now, true); }',
    '    if (FT.net) NET.frame(d, dt, now);   /* a duel across phones: the host runs it, the other phone draws its state (lane riposte.1) */\n    else if (!paused && !FT.ended) { heldPresses(); d.step(dt); handle(FT, d.drain(), now, true); }'],
  ['his end, then the buttons across phones and the cup',
    '  showEnd(r);\n}\nfunction showEnd(r) {',
    '  showEnd(r);\n  NET.ended(r);   /* the buttons across phones, the next in the line and the cup (lane riposte.1) */\n}\nfunction showEnd(r) {'],
  ['Again across phones, the next duel',
    '$(\'#again\').addEventListener(\'click\', () => { if (FT) startDuel(Object.assign({}, FT.cfg, { seed: (Math.random() * 4294967296) >>> 0 }), { watch: FT.watch }); });',
    '$(\'#again\').addEventListener(\'click\', () => { if (FT && FT.net) { NET.again(); return; } const lone = FT && FT.lobby; if (FT) startDuel(Object.assign({}, FT.cfg, { seed: (Math.random() * 4294967296) >>> 0 }), { watch: FT.watch }); if (lone) FT.lobby = true; });'],
  ['Change the fight across phones, as Players, back to the lobby',
    '$(\'#change\').addEventListener(\'click\', () => { show(\'setup\'); });',
    '$(\'#change\').addEventListener(\'click\', () => { if (FT && (FT.net || FT.lobby)) { NET.players(); return; } show(\'setup\'); });'],
  ['his pause across phones, both phones',
    'function pause(on) {\n  if (!FT || FT.ended) return;\n  paused = on;',
    'function pause(on) {\n  if (!FT || FT.ended) return;\n  if (FT.net) { NET.pause(on); return; }   /* a duel across phones pauses on both (lane riposte.1) */\n  paused = on;'],
  ['his speed across phones, the duel\'s own',
    '  if (FT && !FT.watch && FT.d) FT.d.setPace(S.speed);',
    '  if (FT && FT.net) NET.pace(S.speed);   /* a duel across phones: its host sets it, for both (lane riposte.1) */\n  else if (FT && !FT.watch && FT.d) FT.d.setPace(S.speed);'],
  ['Leave the duel across phones, back to the lobby',
    '$(\'#leave\').addEventListener(\'click\', () => { paused = false;',
    '$(\'#leave\').addEventListener(\'click\', () => { if (FT && (FT.net || FT.lobby)) { NET.quit(); return; } paused = false;'],
  ['the duel across phones, the lobby and the cup, before his socket', SOCKET, TOGETHER + '\n' + SOCKET]
];
let html = page;
for (const [name, from, to] of CHANGES) {
  const at = html.indexOf(from);
  if (at < 0 || html.indexOf(from, at + 1) >= 0) fail('(' + name + ') applies ' + (at < 0 ? 'nowhere' : 'more than once'));
  html = html.slice(0, at) + to + html.slice(at + from.length);
}
if ((html.match(/fonts\.googleapis|fonts\.gstatic/g) || []).length) fail('a Google Fonts address is left');
const hosted = hostedPage(html);

/* ── write: the hosted page, its frame, its line on the shelf ── */
const dir = join(ROOT, 'games', GAME);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'game.html'), hosted);
writeFileSync(join(dir, 'index.html'), framePage({ game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', image: { url: SITE + '/animations/' + GAME + '.jpg', width: 1200, height: 630 } }));
const listPath = join(ROOT, 'games', 'list.json'), list = JSON.parse(readFileSync(listPath, 'utf8'));
/* no law yet (function:riposte, its board to be chosen), so no law here, and the shelf says it keeps no board; its room is
   the room plug's open game, pool:riposte, whose liquid the shelf reads for who is in it now */
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, room: 'pool:' + GAME,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-10',
  fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (lane ' + LANE + ', 10 Dec 2026, at his word in chat to weft: \'' + WORD + '\'). Hosted with its faces inline and its duel across phones through the site\'s lobby, online, invite, fight, the winner staying on with more than two, and cups of one a side (games-riposte.md, games-lobby-js.md, games-cup-js.md); it keeps no board on the beach yet, so the Arcade\'s checks, which are a board\'s, are not run' };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  ' + CHANGES.length + ' changes, each applied once, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
