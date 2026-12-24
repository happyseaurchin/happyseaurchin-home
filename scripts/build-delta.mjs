#!/usr/bin/env node
/* scripts/build-delta.mjs — Delta and its other half, Fleet, hosted (24 Dec 2026, by keel, at David's words in the claude.ai
 * Project Keel: 'Can you put it online and plug it into the beach?', then 'creating the fleet side to see if that can plug in.
 * So we can have effectively 2 games'). happyseaurchin's games, built by keel: in Delta one to six people hold a town at the
 * head of a tiled river; in Fleet one to four captains choose the ships that come up it. Two pages from one set of working
 * files, with one file of rules between them, so the two can sit down in one room (pool:delta) and every phone works out the
 * same battle; each page carries the mark of the rules it was built with, and the two are built and merged together. Games of
 * another shape (ways:game-plug 4.9), so they are hosted on their own terms by this script, as Riposte and Peloton were.
 *
 *   node scripts/build-delta.mjs [delta|fleet]                 the page as handed in, from files:<game> 1 on the beach
 *   node scripts/build-delta.mjs [delta|fleet] --file <page>   the page from this computer (before files:<game> holds it)
 *
 * The page must be the one named below, byte for byte. It was made for this site, with the beach's tags (the voice, the plug
 * and the room plug, each with its data-game; Fleet's room plug also data-room="pool:delta", Delta's own rooms) and the site's lobby before its own scripts, so nothing in it is rewritten but
 * its three faces: the game's header takes fonts only as data: (vercel.json, never widened), so each url(/vendor/jost-…) in its
 * style is put inline from the file beside three.js in vendor/, each checked by its sha256 and applied once. three.js itself
 * (r160, vendor/three.r160.min.js) is loaded from this site under script-src 'self', as /games/lobby.js is, and kept out of the
 * page, which it would treble. Then the bridge line every hosted game carries (plug-host.mjs), the frame games/<game>/index.html
 * with its still animations/<game>.jpg, and its line in games/list.json. Nothing is written unless every check passes. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedPage, framePage, SITE } from './plug-host.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const GAMES = {
  delta: {
    title: 'Delta', sha: '7c269af5f98d4162cea92a91db596480fc474bef6db695846e2081f36ba537f4', bytes: 258396, room: 'data-game="delta"', pool: 'pool:delta',
    what: 'Delta: a tower defence board game in 3D for one to six people. A river comes in through a tiled delta to a town, and boats come up it. Everybody has a colour, a camp and builders, soldiers and scavengers of their own; you plan together on one board, build cannons, catapults, drums, lighthouses, fire and lightning, then watch the wave you planned for. Friends join by a link, each on their own phone, and a friend with Fleet can sail the ships against you. happyseaurchin\'s game, built by keel.',
    fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (24 Dec 2026, at his word in chat to keel: \'Can you put it online and plug it into the beach?\'). Played together through the site\'s lobby, online, invite, play, a colour each, a friend who arrives late taking a seat between waves (games-delta.md, games-lobby-js.md); it keeps no board until its maker chooses one'
  },
  fleet: {
    title: 'Fleet', sha: 'f25dc4359e19223b70c6cadb1b2130eddf27e5a8dbb3c82838daee3acb32b237', bytes: 287904, room: 'data-game="fleet" data-room="pool:delta"', pool: 'pool:delta',
    what: 'Fleet: the other half of Delta. A 3D board game of raiding a river town, seen from the sea, for one to four captains. Each wave brings gold: choose your ships, line them up off the mouths of the river and pick the arms they take; the town sees them, builds, and you watch the raid you planned. Rams, fire ships, landing boats, mortars and smoke. Alone against a town the computer holds, or against a friend who holds it in Delta, each on your own phone. happyseaurchin\'s game, built by keel.',
    fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (24 Dec 2026). Played alone, or in Delta\'s own rooms against whoever holds the town there (games-fleet.md, games-delta.md); it keeps no board until its maker chooses one'
  }
};
const THREE = ['three.r160.min.js', '170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa'];
const FACES = [['jost-latin-400-normal.woff2', 'f94cffda16515fbb1667a2662d6b46f5610a942fd02fe88d67ff98f776288962'], ['jost-latin-500-normal.woff2', '98dce4f076fe71a123a7cd44470e6f05e969cb6d7c9b2717766ad103e3597297'], ['jost-latin-600-normal.woff2', 'd0487d684596edca7f495d2495ee77a55448740930023c305e8a683b1daefda2']];

const args = process.argv.slice(2);
const GAME = args.find((a, i) => GAMES[a] && args[i - 1] !== '--file') || 'delta', META = GAMES[GAME];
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
for (const t of ['button/voice.js"></script>', 'button/game.js" data-game="' + GAME + '"></script>', 'button/room.js" ' + META.room + '></script>', '<script src="/games/lobby.js"></script>', '<script src="/vendor/' + THREE[0] + '"></script>']) if (page.split(t).length !== 2) fail('its tag ' + t + ' stands ' + (page.split(t).length - 1) + ' times');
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
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, law: 'function:' + GAME, room: META.pool,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-24',
  fee: META.fee };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  three faces put inline, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
