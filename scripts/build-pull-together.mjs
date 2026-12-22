#!/usr/bin/env node
/* scripts/build-pull-together.mjs — Carry and Octopus hosted (lane arcade-games.1, 6 Dec 2026, at David's word in chat
 * to weft: 'Please add these games too'). happyseaurchin's games, built by keel the same night from Pull Together
 * (history:keel 628: Carry, each player an ant of a colony; Octopus, each player an arm of one octopus), each one
 * page. Hosted as Tank and Warlock are (scripts/build-shared-keys.mjs), on their own terms, since the plug's checks are
 * the Arcade's (a daily level and a finish): this makes games/<game>/game.html from the page as handed in by exact
 * changes, each asserted to apply once, then the bridge line every hosted game carries (plug-host.mjs); writes its
 * frame with its still, and sets its line in games/list.json.
 *
 *   node scripts/build-pull-together.mjs <carry|octopus>                 the page as handed in, from files:<game> 1
 *   node scripts/build-pull-together.mjs <carry|octopus> --file <page>   the page from this computer
 *
 * Either way the page must be the one keel made, byte for byte (its sha256 below, as keel recorded it at history:keel
 * 628). THE CHANGES, keel's world and page script touched nowhere: (1) the Google Fonts lines become the two faces
 * inline as data: fonts (the header vercel.json gives /games/:game/game takes font-src data:), found by their sha256 in
 * a game already hosted here; (2) the styles of the beach's side; (3) a Board button beside Go; (4) a place for the
 * keep above the results' buttons; (5) the Board sheet, then the beach's two tags (the voice, then the plug), after
 * the page's markup and before its own scripts; (6) the beach's side, scripts/pull-together-beach.js, as the last
 * script. Prints each file's sha256; nothing is written unless every change applies once.
 *
 * OWN PHONES (19 Dec 2026, lane octopus-carry.1, at David's word to weft: 'put these games up online. Make sure they're
 * plugged in properly with multiplayer and scalability'; spine:game-universe 1.8, GO): change (5) also carries the
 * beach's room plug (button/room.js, data-game) and the site's lobby (/games/lobby.js, online, invite, play) after the
 * plug, and change (6) puts the game's many-body world (scripts/<game>-many.js: several octopuses on one seabed, or
 * keel's colonies seated in teams) and the phones themselves (scripts/pull-together-phones.js) before the beach's side,
 * keel's world and page script still touched nowhere (ways:game-plug 2).
 *
 * THE FLAG (22 Dec 2026, lane octopus-carry.1, at David's 'Add flag to octopus and migrate'; ways:game-plug 1.37): where
 * a game's line below says flag, change (5) also carries the site's flag (/games/flag.js, data-button none) after the
 * cup, and change (6) puts scripts/pull-together-flag.js after the phones: a ⚑ in the round's bars beside their ×, and
 * Flag on both results sheets, a flag naming the round it is about. Octopus says flag; Carry does not, and its page
 * builds byte for byte as before. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedPage, framePage, SITE } from './plug-host.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
const PLUG = 'https://beach.happyseaurchin.com/button/game.js';
const ROOM = 'https://beach.happyseaurchin.com/button/room.js';   // the room plug: own phones, played live (ways:game-plug 2)
const LOBBY = '/games/lobby.js';   // the site's three phases, online, invite, play (games-lobby-js.md), loaded as /games/world.js is
const FLAGJS = '/games/flag.js';   // the flag, where a game's line says flag (games-flag-js.md, 22 Dec 2026)
const CUPJS = '/games/cup.js';   // a cup: register, link, play (games-cup-js.md), after the lobby, as Football's and Riposte's (19 Dec 2026, at David's 'go ahead with the cups now')
const LANE = 'arcade-games.1', LANE2 = 'octopus-carry.1';
const WORD = 'Please add these games too', WORD2 = 'put these games up online. Make sure they\'re plugged in properly with multiplayer and scalability';

const GAMES = {
  carry: {
    title: 'Carry', sha: '43137ccda51d32c7ac86d2cf4ad70c7f6d86527db326c8d1e65167236d98637b', bytes: 50286, first: '<script>/* Carry: ants.',
    what: 'Carry: each of you an ant. Walk with your stick, bite a load and pull it home: a crumb alone, a seed dragged, a beetle with a crowd, and call for help; your colony follows its scent. Each on your own phone, one colony together or colony against colony, or round one screen. happyseaurchin\'s game, built by keel.'
  },
  octopus: {
    title: 'Octopus', sha: '007f46da0a5b4c6bb2cacad4d686df922d1c7b79513683b4e0bf698239a56dfe', bytes: 47410, first: '<script>/* Octopus: one body, eight arms', flag: true,
    what: 'Octopus: one body, eight arms, an arm each. Reach, grip and haul: a shell comes to the mouth, a clam drags the body to it, and walking takes the arms in turn. Each on your own phone, one octopus or several on one seabed, or round one screen. happyseaurchin\'s game, built by keel.'
  }
};
const FONTS = {   // the decoded woff2 files, as the games hosted here carry them
  'Inter': { sha: '3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62', weight: '400 700' },
  'Josefin Sans': { sha: '21efe1559a026f9ad7f880772917faa3a621186688e8e79e0568e4308c0bafa9', weight: '600 700' }
};

const args = process.argv.slice(2);
const GAME = String(args[0] || '').toLowerCase();
const FILE = args.includes('--file') ? args[args.indexOf('--file') + 1] : null;
if (!GAMES[GAME]) { console.error('usage: node scripts/build-pull-together.mjs <carry|octopus> [--file <page as handed in>]'); process.exit(2); }
const META = GAMES[GAME];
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
  for (let d = 1; d <= 9; d++) { const p = f && f['1'] && f['1'][String(d)]; if (p == null) break; parts.push(p); }
  if (!parts.length) fail('no parts beneath files:' + GAME + ' 1');
  page = parts.join(''); source = 'files:' + GAME + ' 1 (' + parts.length + ' parts)';
}
if (sha256(page) !== META.sha || bytes(page) !== META.bytes) fail(source + ' is ' + bytes(page) + ' bytes, sha256 ' + sha256(page) + '; keel\'s page is ' + META.bytes + ' bytes, ' + META.sha);

/* ── the two faces, inline: found by their sha256 in any game hosted here ── */
const hostedPages = readdirSync(join(ROOT, 'games'), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== GAME)
  .map((d) => join(ROOT, 'games', d.name, 'game.html')).filter((f) => existsSync(f));
const faces = Object.entries(FONTS).map(([family, want]) => {
  for (const f of hostedPages) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(new RegExp("@font-face\\{font-family:'" + family + "';[^}]*?base64,([A-Za-z0-9+/=]+)\\)[^}]*\\}", 'g'))) {
      if (sha256(Buffer.from(m[1], 'base64')) === want.sha) return "@font-face{font-family:'" + family + "';font-style:normal;font-weight:" + want.weight + ';font-display:swap;src:url(data:font/woff2;base64,' + m[1] + ") format('woff2')}";
    }
  }
  return fail('no game hosted here carries the ' + family + ' face this build was checked with (sha256 ' + want.sha + ')');
}).join('\n');

/* ── the changes, each applied once ── */
const BEACH_SIDE = readFileSync(join(ROOT, 'scripts', 'pull-together-beach.js'), 'utf8').trim();
const MANY = readFileSync(join(ROOT, 'scripts', GAME + '-many.js'), 'utf8').trim();
const PHONES = readFileSync(join(ROOT, 'scripts', 'pull-together-phones.js'), 'utf8').trim();
const FLAG_SIDE = META.flag ? readFileSync(join(ROOT, 'scripts', 'pull-together-flag.js'), 'utf8').trim() : '';
for (const [f, t] of [['pull-together-beach.js', BEACH_SIDE], [GAME + '-many.js', MANY], ['pull-together-phones.js', PHONES], ['pull-together-flag.js', FLAG_SIDE]]) if (/<\/script/i.test(t)) fail('scripts/' + f + ' says </script, which would end its own tag');
const STYLE = `<style>
/* the beach's side (lane ${LANE}, scripts/build-pull-together.mjs): the keep, the name, the board */
.keepB{margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.keepB h3{font-size:20px;margin:0 0 8px}
.name{min-height:48px;flex:1 1 9em;padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:#070d1a;color:var(--ink);font:inherit;font-size:16px;-webkit-user-select:text;user-select:text;touch-action:manipulation}
.name:disabled{opacity:.7}
.bd{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}
.bd li{display:grid;grid-template-columns:1.6em minmax(0,7.5em) minmax(0,1fr);gap:8px;align-items:baseline;font-size:14px;color:var(--mute);border-top:1px solid var(--line);padding-top:5px}
.bd li span{font-variant-numeric:tabular-nums}
.bd li b{color:var(--ink);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd li em{font-style:normal;color:var(--ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.bd li.me b,.bd li.me em{color:var(--gold)}
.bd li.none{display:block;border-top:0;font-size:13px}
beach-claim{display:block;margin-top:8px;font-size:14px;line-height:1.45}
/* the plug's claim card wears two class names this page also uses: .line (a row of keys) and .key (a key) */
beach-claim .line{display:block;text-align:left}
beach-claim .key{display:inline;width:auto;height:auto;border:0;border-radius:0;background:none;padding:0;color:inherit;touch-action:auto}
#boardStops{margin:2px 0 4px}
</style>`;
const SHEET = `<div id="boardSheet" class="panel off" role="dialog" aria-label="The board">
  <div class="sheetHead"><h2>The board</h2><button class="x" id="boardX" aria-label="Back">×</button></div>
  <div class="seg" id="boardStops"><button data-stop="1">Many hands</button><button data-stop="2">Alone</button></div>
  <p class="note" id="boardWhat"></p>
  <ol class="bd" id="boardList"></ol>
  <div class="row"><button class="btn main wide" id="boardPlay">Play</button></div>
</div>

<script src="${VOICE}"></script>
<script src="${PLUG}" data-game="${GAME}"></script>
<script src="${ROOM}" data-game="${GAME}"></script>
<script src="${LOBBY}"></script>
<script src="${CUPJS}"></script>
${META.flag ? '<script src="' + FLAGJS + '" data-game="' + GAME + '" data-button="none"></script>\n' : ''}`;
const CHANGES = [
  ['the Google Fonts lines, as the two faces inline',
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Josefin+Sans:wght@600;700&display=swap" rel="stylesheet">\n',
    '<style>\n/* the two faces this page draws with, inline (font-src data:): Google Fonts\' latin files as served, SIL Open Font License 1.1 */\n' + faces + '\n</style>\n'],
  ['the styles of the beach\'s side', '</style>\n</head>', '</style>\n' + STYLE + '\n</head>'],
  ['a Board button beside Go', '<div class="row"><button id="start" class="btn main wide">Go</button></div>',
    '<div class="row"><button id="start" class="btn main wide">Go</button><button id="boardBtn" class="btn">Board</button></div>'],
  ['a place for the keep, above the results\' buttons', '  <div class="row"><button id="again" class="btn main">Again</button>',
    '  <div id="keepBox"></div>\n  <div class="row"><button id="again" class="btn main">Again</button>'],
  ['the Board sheet, the beach\'s three tags and the site\'s lobby, before the page\'s own scripts', META.first, SHEET + META.first],
  ['own phones and the beach\'s side, the last scripts on the page', '</script>\n</body>\n</html>', '</script>\n<script>\n' + MANY + '\n</script>\n<script>\n' + PHONES + '\n</script>\n' + (FLAG_SIDE ? '<script>\n' + FLAG_SIDE + '\n</script>\n' : '') + '<script>\n' + BEACH_SIDE + '\n</script>\n</body>\n</html>']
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
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, law: 'function:' + GAME, room: 'pool:' + GAME,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-19',
  fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (lane ' + LANE + ', 6 Dec 2026, at his word in chat to weft: \'' + WORD + '\'; live with own phones in lane ' + LANE2 + ', 19 Dec 2026: \'' + WORD2 + '\'). Hosted with its fonts inline, a board a stop of claims, and own phones over the room plug, ' + (GAME === 'octopus' ? 'an arm a phone, one octopus or several on one seabed' : 'an ant a phone, one colony together or colony against colony') + ', the way in the site\'s lobby, online, invite, play (games-' + GAME + '.md, games-lobby-js.md); its family\'s checks passed, the Arcade\'s engine checks not being its shape (many hands in one crowd, not a finish)' };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  ' + CHANGES.length + ' changes, each applied once, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
