#!/usr/bin/env node
/* scripts/build-delta.mjs — Delta, hosted (24 Dec 2026, by keel, at David's word in the claude.ai Project Keel: 'Can you put
 * it online and plug it into the beach?'). happyseaurchin's game, built by keel: a tower defence board game in 3D for one to
 * six people, a tiled river delta and the town behind it, planned together and then watched. A game of another shape
 * (ways:game-plug 4.9), so it is hosted on its own terms by a script of its own, as Riposte and Peloton were.
 *
 *   node scripts/build-delta.mjs                 the page as handed in, from files:delta 1 on the beach
 *   node scripts/build-delta.mjs --file <page>   the page from this computer (a later version, before files:delta holds it)
 *
 * The page must be the one named below, byte for byte. It was made for this site, with the beach's tags (the voice, the plug
 * and the room plug, each data-game="delta") and the site's lobby before its own scripts, so nothing in it is rewritten but
 * its three faces: the game's header takes fonts only as data: (vercel.json, never widened), so each url(/vendor/jost-…) in its
 * style is put inline from the file beside three.js in vendor/, each checked by its sha256 and applied once. three.js itself
 * (r160, vendor/three.r160.min.js) is loaded from this site under script-src 'self', as /games/lobby.js is, and kept out of the
 * page, which it would treble. Then the bridge line every hosted game carries (plug-host.mjs), the frame games/delta/index.html
 * with its still animations/delta.jpg, and its line in games/list.json. Nothing is written unless every check passes. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedPage, framePage, SITE } from './plug-host.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const GAME = 'delta';
const META = {
  title: 'Delta', sha: 'd6111a4eebbff8b7b319e145ca6951dd61751b3a01ba216ea7b439929e8b2134', bytes: 221140,
  what: 'Delta: a tower defence board game in 3D for one to six people. A river comes in through a tiled delta to a town, and boats come up it. Everybody has a colour, a camp and builders, soldiers and scavengers of their own; you plan together on one board, build cannons, catapults, drums, lighthouses, fire and lightning, then watch the wave you planned for. Friends join by a link, each on their own phone. happyseaurchin\'s game, built by keel.'
};
const THREE = ['three.r160.min.js', '170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa'];
const FACES = [['jost-latin-400-normal.woff2', 'f94cffda16515fbb1667a2662d6b46f5610a942fd02fe88d67ff98f776288962'], ['jost-latin-500-normal.woff2', '98dce4f076fe71a123a7cd44470e6f05e969cb6d7c9b2717766ad103e3597297'], ['jost-latin-600-normal.woff2', 'd0487d684596edca7f495d2495ee77a55448740930023c305e8a683b1daefda2']];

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
if (sha256(page) !== META.sha || bytes(page) !== META.bytes) fail(source + ' is ' + bytes(page) + ' bytes, sha256 ' + sha256(page) + '; the page named here is ' + META.bytes + ' bytes, ' + META.sha);
for (const t of ['button/voice.js"></script>', 'button/game.js" data-game="delta"></script>', 'button/room.js" data-game="delta"></script>', '<script src="/games/lobby.js"></script>', '<script src="/vendor/' + THREE[0] + '"></script>']) if (page.split(t).length !== 2) fail('its tag ' + t + ' stands ' + (page.split(t).length - 1) + ' times');
const vendor = (f, sha) => { const b = readFileSync(join(ROOT, 'vendor', f)); if (sha256(b) !== sha) fail('vendor/' + f + ' is not the file named here'); return b; };
vendor(...THREE);

/* ── its three faces, inline ── */
let html = page;
for (const [f, sha] of FACES) {
  const from = 'url(/vendor/' + f + ')';
  if (html.split(from).length !== 2) fail(from + ' applies ' + (html.split(from).length - 1) + ' times');
  html = html.replace(from, () => 'url(data:font/woff2;base64,' + vendor(f, sha).toString('base64') + ')');
}
const hosted = hostedPage(html);

/* ── write: the hosted page, its frame, its line in the list ── */
const dir = join(ROOT, 'games', GAME);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'game.html'), hosted);
writeFileSync(join(dir, 'index.html'), framePage({ game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', image: { url: SITE + '/animations/' + GAME + '.jpg', width: 1200, height: 630 } }));
const listPath = join(ROOT, 'games', 'list.json'), list = JSON.parse(readFileSync(listPath, 'utf8'));
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, law: 'function:' + GAME, room: 'pool:' + GAME,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-24',
  fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (24 Dec 2026, at his word in chat to keel: \'Can you put it online and plug it into the beach?\'). Played together through the site\'s lobby, online, invite, play, a colour each, a friend who arrives late taking a seat between waves (games-delta.md, games-lobby-js.md); it keeps no board until its maker chooses one' };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  three faces put inline, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
