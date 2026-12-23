#!/usr/bin/env node
/* scripts/build-delve.mjs — Delve, hosted (lane delve.1, 10 Dec 2026, at David's word in a Claude Code cloud seat:
 * 'Please upload this game to the beach … put it on arcade, and then can you plug it into the beach so that it's
 * multiplayer is enabled … so that I can invite, for example, Matthew to play and James to play'). happyseaurchin's
 * game, built by keel in the claude.ai Project Keel on 9 Dec 2026 (history:keel 662; game-universe:keel 1.2), one page:
 * a party of three, a fighter, a rogue and a mage, dragged by touch through the Sunken Keep, a torchlit dungeon drawn
 * dark except where a flame reaches; taps, flicks and timed parries; packs that hold only so much; out by the stairs
 * you came down with what you carry.
 *
 *   node scripts/build-delve.mjs                  the page as handed in, from files:delve 1 on the beach
 *   node scripts/build-delve.mjs --file <page>   the page from this computer
 *
 * Either way the page must be the one handed in, byte for byte (its sha256 below, as files:delve voices it). Delve keeps
 * no board yet (keel's page hands each finish to a hook, window.__delve.done, 'ESCAPED with 915 gold · 3 of 3 · 6:12'),
 * so it is hosted as Football was, on its own terms: this script makes games/delve/game.html from the page by exact
 * changes, each asserted to apply once, then the bridge line every hosted game carries (plug-host.mjs); writes its
 * frame, games/delve/index.html, with its still for the large link card; and sets its line in games/list.json. The page
 * loads no font from outside, so none is carried inline. THE CHANGES, keel's drawing and touch touched nowhere:
 *   (1) the beach's tags (the voice, the plug and the room plug, each data-game="delve"), the site's lobby
 *       (/games/lobby.js) and the crossing (/games/crossing.js, the world's places and the hand at a door, lane
 *       delve-patches.1, 23 Dec 2026), before the page's own script;
 *   (2) a hero another phone holds is that player's own: keel's follower thinking (follow the leader, fight back, guard)
 *       is for the heroes nobody is leading, as on one phone it is for the two you are not;
 *   (3) and (4) the leader's quicker swing and recovery are every led hero's, not only the one this phone leads;
 *   (5) the next leader, when this phone's falls, is one of this phone's own heroes;
 *   (6) a new delve can be given its seed, so every phone builds the same keep;
 *   (7) the world's words pass by the play-together layer first, which sends each to the phone it is for;
 *   (8) across phones the keep is stepped (by the host) or drawn from the host's (by everyone else) in place of the
 *       page's own step, and never pauses;
 *   (9) the pack's 'Set the light down here' is a world act (World.prototype.setDown), so it can cross to the host;
 *   (10) and (11) the end's buttons across phones, Again and Players, go back to the players and play again;
 *   (12) the menu across phones: no restart, and its last line ends the delve (the host) or leaves it (anyone else);
 *   (13) scripts/delve-together.js inside the page's own script, after everything it drives is made and before the
 *       page first draws: the site's lobby, a character each and up to twelve in a keep (lane delve-patches.1, 22 Dec
 *       2026: whoever arrives coming down the stair, the host handed on; 23 Dec 2026: the world an endless level of
 *       keeps joined by doors, behind the ticket), the host's world out and everyone's orders in.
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
const CROSSING = '/games/crossing.js';   // the world's places, its register and the hand at a door (games-crossing-js.md)
const GAME = 'delve', LANE = 'delve.1';
const WORD = 'Please upload this game to the beach … put it on arcade, and then can you plug it into the beach so that it\'s multiplayer is enabled';
const META = {
  title: 'Delve', sha: 'bcc089c8f8772fee1d280c4047b9634da2788cfa1496a2f55064220cb67039f8', bytes: 186593,
  what: 'Delve: a torch, a small party and the Sunken Keep. Drag a fighter, a rogue and a mage through a dungeon lit only where a flame reaches; strike, parry and flick; fill your packs and climb out with what you carry. Alone, with friends, or in the world, an endless level of keeps joined by doors, a character each on your own phones, up to twelve in a keep. happyseaurchin\'s game, built by keel.'
};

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
  for (let d = 1; d <= 9; d++) { const p = f && f['1'] && f['1'][String(d)]; if (p == null) break; parts.push(p); }
  if (!parts.length) fail('no parts beneath files:' + GAME + ' 1');
  page = parts.join(''); source = 'files:' + GAME + ' 1 (' + parts.length + ' parts)';
}
if (sha256(page) !== META.sha || bytes(page) !== META.bytes) fail(source + ' is ' + bytes(page) + ' bytes, sha256 ' + sha256(page) + '; the page handed in is ' + META.bytes + ' bytes, ' + META.sha);

/* ── the changes, each applied once ── */
const TOGETHER = readFileSync(join(ROOT, 'scripts', 'delve-together.js'), 'utf8');
if (/<\/script/i.test(TOGETHER)) fail('scripts/delve-together.js says </script, which would end its own tag');
const TAGS = `<script src="${VOICE}"></script>
<script src="${PLUG}" data-game="${GAME}"></script>
<script src="${ROOM}" data-game="${GAME}"></script>
<script src="${LOBBY}"></script>
<script src="${CROSSING}"></script>
`;
const NOTE = '   /* across phones (lane delve.1) */';
const CHANGES = [
  ['the beach\'s tags, the lobby and the crossing, before the page\'s own script',
    '<script>\n// data.js — what the dungeon is made of', TAGS + '<script>\n// data.js — what the dungeon is made of'],
  ['a hero another phone holds is that player\'s own',
    '    if (h !== lead) this.followerThink(h, dt, lead);',
    '    if (h !== lead && !(this.held && this.held[h.id])) this.followerThink(h, dt, lead);   /* a hero another phone holds is that player\'s own (lane delve.1) */'],
  ['every led hero swings as the leader does',
    '* (h === this.leader() ? 1 : 1.25), target: f.id, charge: charge };',
    '* (h === this.leader() || (this.held && this.held[h.id]) ? 1 : 1.25), target: f.id, charge: charge };' + NOTE],
  ['every led hero recovers as the leader does',
    '* (h === this.leader() ? 1 : 1.3) };',
    '* (h === this.leader() || (this.held && this.held[h.id]) ? 1 : 1.3) };' + NOTE],
  ['the next leader is one of this phone\'s own',
    '      var n = this.leader();\n      if (n) { this.sel = n.id;',
    '      var n = this.leader();\n      if (this.own) n = this.heroes.filter(function (o) { return self.own.indexOf(o.id) >= 0 && self.standing(o); })[0] || null;   /* across phones, the next of this phone\'s own heroes (lane delve.1) */\n      if (n) { this.sel = n.id;'],
  ['a new delve can be given its seed',
    '  function newGame(party) {\n    world = new World({ party: party, seed: (Math.random() * 1e9) | 0 });',
    '  function newGame(party, seed) {\n    world = new World({ party: party, seed: seed != null ? seed : (Math.random() * 1e9) | 0 });   /* the same seed on every phone across phones (lane delve.1) */'],
  ['the world\'s words pass by the play-together layer first',
    '  function drain() {\n    if (!world) return;\n',
    '  function drain() {\n    if (!world) return;\n    if (NETD && NETD.on) NETD.route(world.ev);   /* across phones: each word to the phone it is for (lane delve.1) */\n'],
  ['across phones the keep is stepped by the host or drawn from it',
    '      if (playing && !paused && !modal) {\n        acc += dt; var n = 0;',
    '      if (NETD && NETD.on) NETD.frame(dt);   /* across phones: the host steps the keep, everyone else draws the host\'s (lane delve.1) */\n      else if (playing && !paused && !modal) {\n        acc += dt; var n = 0;'],
  ['the light set down is a world act',
    'if (a === \'setdown\') { var L = h.light; h.light = null; world.dropLight(h.x, h.y, L); world.applyStance(h, h.cls === \'rogue\' ? \'dagger\' : null); renderPack();',
    'if (a === \'setdown\') { world.setDown(h); renderPack();'],
  ['Again across phones, back to the players and play again',
    '  $(\'#again\').addEventListener(\'click\', function () { newGame(',
    '  $(\'#again\').addEventListener(\'click\', function () { if (NETD && NETD.again()) return; newGame('],
  ['Players across phones, back to the players',
    '  $(\'#toTitle\').addEventListener(\'click\', showTitle);',
    '  $(\'#toTitle\').addEventListener(\'click\', function () { if (NETD && NETD.toTitle()) return; showTitle(); });' + NOTE],
  ['the menu across phones',
    '    var m = b.getAttribute(\'data-m\');\n    if (m === \'resume\') closeMenu();',
    '    var m = b.getAttribute(\'data-m\');\n    if (NETD && NETD.menu(m)) return;' + NOTE + '\n    if (m === \'resume\') closeMenu();'],
  ['the play-together layer, inside the page\'s own script',
    '  layout();\n  showTitle();\n  requestAnimationFrame(function (t) { last = t; layout(); frame(t); });',
    TOGETHER + '  layout();\n  showTitle();\n  requestAnimationFrame(function (t) { last = t; layout(); frame(t); });']
];
let html = page;
for (const [name, from, to] of CHANGES) {
  const at = html.indexOf(from);
  if (at < 0 || html.indexOf(from, at + 1) >= 0) fail('(' + name + ') applies ' + (at < 0 ? 'nowhere' : 'more than once'));
  html = html.slice(0, at) + to + html.slice(at + from.length);
}
if (/https?:\/\/(?!beach\.happyseaurchin\.com)[a-z0-9.-]+\.[a-z]{2,}\/[^"'\s]*\.(js|css|woff2?)/i.test(html.replace(/<!--[\s\S]*?-->/g, ''))) fail('a script, style or font from another host is left');
const hosted = hostedPage(html);

/* ── write: the hosted page, its frame, its line on the shelf ── */
const dir = join(ROOT, 'games', GAME);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'game.html'), hosted);
writeFileSync(join(dir, 'index.html'), framePage({ game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', image: { url: SITE + '/animations/' + GAME + '.jpg', width: 1200, height: 630 } }));
const listPath = join(ROOT, 'games', 'list.json'), list = JSON.parse(readFileSync(listPath, 'utf8'));
/* no law yet (function:delve, its board to be chosen: spine:delve-plug), so no law here, and the shelf says it keeps no board;
   its room is the room plug's open game, pool:delve, whose liquid the shelf reads for who is in it now */
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, room: 'pool:' + GAME,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-10',
  fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (lane ' + LANE + ', 10 Dec 2026, at his word in chat to weft: \'' + WORD + '\'). Hosted with its play together through the site\'s lobby, online, invite, play: a character each on your own phones, up to twelve in a keep, the open keeps behind its ticket for open play, the host\'s phone running the keep and handing it on (games-delve.md, games-lobby-js.md); it keeps no board on the beach yet, its law and board waiting on David\'s word (spine:delve-plug), so the Arcade\'s checks, which are a board\'s, are not run' };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  ' + CHANGES.length + ' changes, each applied once, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
