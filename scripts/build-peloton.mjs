#!/usr/bin/env node
/* scripts/build-peloton.mjs — Peloton, hosted (lane peloton.1, 19 Dec 2026, at David's word in a Claude Code cloud seat:
 * 'put this game up online, please. Plug it into the beach. Make sure it's multiplayer and enable a cup for it … definitely
 * £1 playing, and then you all play, and then there are winners'). happyseaurchin's game, built by keel in the claude.ai
 * Project Keel the same day, one page: a top-down road race for the phone, a stage ridden in a bunch of computer riders
 * (slide to pick your line, sit on a wheel, choose your effort, shelter from the wind, brake for the corners, drink, and
 * time your move), a tour of four stages (flat, hills, a town circuit and a mountain), and his own riding together, a
 * host-relayed lockstep over claude.ai's room or the beach's room plug.
 *
 *   node scripts/build-peloton.mjs                  the page as handed in, from files:peloton 1 on the beach
 *   node scripts/build-peloton.mjs --file <page>   the page from this computer (before files:peloton stands)
 *
 * Either way the page must be the one keel made, byte for byte (its sha256 below, as files:peloton voices it). Keel's page
 * keeps its faces inline already (Barlow Condensed, data: fonts) and loads nothing from outside, so it is hosted as Riposte
 * was, on its own terms: this script makes games/peloton/game.html from the page by exact changes, each asserted to apply
 * once, then the bridge line every hosted game carries (plug-host.mjs); writes its frame, games/peloton/index.html, with
 * its still for the large link card; and sets its line in games/list.json. THE CHANGES, keel's engine (the race, its riders,
 * its wind), his drawing and his touch touched nowhere:
 *   (1) the beach's tags (the voice, the plug and the room plug, each data-game="peloton") and the site's lobby and cup
 *       (/games/lobby.js, /games/cup.js), before the page's own scripts;
 *   (2) his riding together finds its transport on the site first: the lobby's room, when the site's script offers it
 *       (window.PelotonSite.transport), else his own beach room or claude.ai's as he wrote them;
 *   (3) his start takes the lobby's word: who rides, their teams, the stage, the field, the length, a seed, a cup's race
 *       (its code and each rider's entry) and a stage of the world's road, all optional, his own lobby's start untouched;
 *   (4) a phone in the room when a race starts, and not named in it, follows it as a watcher (window.PelotonSite.watch),
 *       while no press has yet passed out of the host's window, which his race needs from the start; and a phone never
 *       takes up again a race it left or finished (window.PelotonSite.left), as his own Menu did by leaving the room;
 *   (5) his riding together says what the site needs: start, quit (out of a race, the room kept), say (a change to this
 *       phone's rider);
 *   (6) a watcher's stage end, with no rider of its own, places nobody (his line read the rider's place);
 *   (7) Keep this ride only where Peloton's law names its board, which is David's to choose (the plug keeps a run only
 *       under the board's word, and the page said 'Kept' either way);
 *   (8) his page offers what the site's script reads: his hooks, his screens, his rider's settings, his toast and the
 *       race (window.PelotonPage);
 *   (9) scripts/peloton-together.js, the site's way in (the lobby, the race over its room, the cup), after his scripts.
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
const CUP = '/games/cup.js';   // a cup, here a race cup (games-cup-js.md)
const GAME = 'peloton', LANE = 'peloton.1';
const WORD = 'put this game up online, please. Plug it into the beach. Make sure it\'s multiplayer and enable a cup for it';
const META = {
  title: 'Peloton', sha: '28e16c21d6bc92f856bcc44169471d7365aab555759313fe62760b9d9fc31df3', bytes: 243172,
  what: 'Peloton: a road race on your phone. Ride in the bunch, slide to pick your line, shelter from the wind, brake for the corners, drink, and pick your moment to go. A tour of four stages against the computer, the same race with friends on their own phones, an endless road of stages with everyone online and a live board, and cups: a pound to enter, everyone rides, and the first places share the pot. happyseaurchin\'s game, built by keel.'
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
  for (let d = 1; d <= 9; d++) { const p = f && f['1'] && f['1'][String(d)]; if (p == null) break; parts.push(typeof p === 'string' ? p : p && p._); }
  if (!parts.length || parts.some((p) => typeof p !== 'string')) fail('no parts beneath files:' + GAME + ' 1');
  page = parts.join(''); source = 'files:' + GAME + ' 1 (' + parts.length + ' parts)';
}
if (sha256(page) !== META.sha || bytes(page) !== META.bytes) fail(source + ' is ' + bytes(page) + ' bytes, sha256 ' + sha256(page) + '; keel\'s page is ' + META.bytes + ' bytes, ' + META.sha);

/* ── the changes, each applied once ── */
const TOGETHER = readFileSync(join(ROOT, 'scripts', 'peloton-together.js'), 'utf8');
if (/<\/script/i.test(TOGETHER)) fail('scripts/peloton-together.js says </script, which would end its own tag');
const TAGS = `<script src="${VOICE}"></script>
<script src="${PLUG}" data-game="${GAME}"></script>
<script src="${ROOM}" data-game="${GAME}"></script>
<script src="${LOBBY}"></script>
<script src="${CUP}"></script>
`;
const CHANGES = [
  ['the beach\'s tags, the lobby and the cup, before the page\'s own scripts',
    '<script>\n/* Peloton — the race, step by step.',
    TAGS + '<script>\n/* Peloton — the race, step by step.'],
  ['his riding together, the site\'s room first',
    '  if (!opening) opening = (async () => beachRoomT() || await claudeRoom())();',
    '  if (!opening) opening = (async () => (window.PelotonSite && window.PelotonSite.transport && window.PelotonSite.transport()) || beachRoomT() || await claudeRoom())();   /* the site\'s lobby\'s room first (lane peloton.1) */'],
  ['his start, taking the lobby\'s word',
    `function start() {
  const ui = hooks.ui, S = ui.S;
  const ps = lobbyPeers();
  if (!ps.length) return;
  const f = ui.FIELDS[S.field] || ui.FIELDS[1];
  const humans = ps.map(p => ({ team: ((p.st.tm | 0) % f[0] + f[0]) % f[0], type: (p.st.ty | 0) % 3, name: String(p.st.nm || 'Rider').slice(0, 16) }));
  const idx = stagePick;
  const spec = { seed: (Date.now() & 0x3fffffff) ^ 0x2a5f, kind: E.TOUR[idx], idx, field: S.field, scale: S.len ? 1 : 0.65, humans, ids: ps.map(p => p.id) };`,
    `function start(o) {
  /* the site's lobby may say who rides (ids), their teams, the stage (idx), the field, the length (scale), the seed and a
     cup's race (cup, riderOf); his own lobby's Start passes none of them (lane peloton.1) */
  o = o && typeof o === 'object' && !(typeof Event !== 'undefined' && o instanceof Event) ? o : {};
  const ui = hooks.ui, S = ui.S;
  const ps = Array.isArray(o.ids) ? lobbyPeers().filter(p => o.ids.indexOf(p.id) >= 0) : lobbyPeers();
  if (!ps.length) return;
  const fi = o.field != null && ui.FIELDS[o.field] ? o.field : S.field;
  const f = ui.FIELDS[fi] || ui.FIELDS[1];
  const humans = ps.map(p => ({ team: (((o.teams && o.teams[p.id] != null ? o.teams[p.id] : p.st.tm) | 0) % f[0] + f[0]) % f[0], type: (p.st.ty | 0) % 3, name: String(p.st.nm || 'Rider').slice(0, 16) }));
  const idx = o.idx != null && E.TOUR[o.idx] ? o.idx : stagePick;
  const spec = { seed: typeof o.seed === 'number' ? o.seed : (Date.now() & 0x3fffffff) ^ 0x2a5f, kind: E.TOUR[idx], idx, field: fi, scale: o.scale != null ? (o.scale === 1 ? 1 : 0.65) : S.len ? 1 : 0.65, humans, ids: ps.map(p => p.id) };
  if (o.cup) spec.cup = String(o.cup).slice(0, 64);
  if (o.world) spec.world = o.world | 0;   /* a stage of the world's road (lane peloton.1) */`],
  ['a cup\'s riders kept on the host\'s round, before the race begins',
    '  round = { r, host: true, hostId: myId, spec, me: spec.ids.indexOf(myId), stamped: [], k0: 0, fe: D, sched: new Map(), lastSeq: {}, myQ: [], mySeq: 0, digests: new Map(), heard: performance.now() };',
    '  round = { r, host: true, hostId: myId, spec, me: spec.ids.indexOf(myId), stamped: [], k0: 0, fe: D, sched: new Map(), lastSeq: {}, myQ: [], mySeq: 0, digests: new Map(), heard: performance.now() };\n  if (o.riderOf) round.riderOf = o.riderOf;   /* a cup\'s race: each rider\'s entry, for its result (lane peloton.1) */'],
  ['a phone in the room when a race starts watches it',
    'p.st.hs.sp.ids.indexOf(me.id) >= 0 && (p.st.hs.fe | 0) < RATE * 60 * 20);',
    '(p.st.hs.sp.ids.indexOf(me.id) >= 0 || (!(p.st.hs.k0 | 0) && window.PelotonSite && window.PelotonSite.watch && window.PelotonSite.watch(p.st.hs))) && !(window.PelotonSite && window.PelotonSite.left && window.PelotonSite.left(p.st.hs.r)) && (p.st.hs.fe | 0) < RATE * 60 * 20);   /* or watches it from its start, and never takes up again a race it left or finished (lane peloton.1) */'],
  ['his riding together says what the site needs',
    'window.PelotonNet = { open, leave: () => { leaveRound(); leave(); }, get round() { return round; }, VERSION };',
    'window.PelotonNet = { open, leave: () => { leaveRound(); leave(); }, start, quit: () => leaveRound(), say: (patch) => set(patch), get round() { return round; }, VERSION };   /* start, quit and say for the site (lane peloton.1) */'],
  ['a watcher\'s stage end places nobody',
    '  tour.done.push(res.find(r => r.i === myI).pos);',
    '  tour.done.push((res.find(r => r.i === myI) || res[0]).pos);   /* a watcher has no rider of its own (lane peloton.1) */'],
  ['Keep this ride only where Peloton\'s law names its board',
    '  $(\'rKeep\').hidden = !(window.beachGame && window.beachGame.result);',
    '  $(\'rKeep\').hidden = !(window.beachGame && window.beachGame.result) || !window.__pelotonBoard;   /* only under a board David has chosen (lane peloton.1) */'],
  ['his page offers what the site\'s script reads',
    'window.__pelotonDebug = { get W() { return W; }, get myI() { return myI; }, press, E, step: stepOnce, get shown() { return shown; } };',
    'window.__pelotonDebug = { get W() { return W; }, get myI() { return myI; }, press, E, step: stepOnce, get shown() { return shown; } };\nwindow.PelotonPage = { hooks: netHooks, toTitle, show, S, save, toast, get W() { return W; }, get shown() { return shown; } };   /* for the site\'s script (lane peloton.1) */'],
  ['the site\'s way in, after his scripts',
    '</script>\n</body>',
    '</script>\n<script>\n' + TOGETHER + '\n</script>\n</body>']
];
let html = page;
for (const [name, from, to] of CHANGES) {
  const at = html.indexOf(from);
  if (at < 0 || html.indexOf(from, at + 1) >= 0) fail('(' + name + ') applies ' + (at < 0 ? 'nowhere' : 'more than once'));
  html = html.slice(0, at) + to + html.slice(at + from.length);
}
if (/https?:\/\/(?!beach\.happyseaurchin\.com\/)[a-z0-9.-]+\//i.test(html.replace(/https:\/\/happyseaurchin\.com\/[^\s'"<)]*/g, ''))) {
  const m = /https?:\/\/(?!beach\.happyseaurchin\.com\/)[a-z0-9.-]+\//i.exec(html.replace(/https:\/\/happyseaurchin\.com\/[^\s'"<)]*/g, ''));
  console.warn('  ! an address outside the beach and this site stands in the page: ' + m[0] + ' (the header refuses it)');
}
const hosted = hostedPage(html);

/* ── write: the hosted page, its frame, its line on the shelf ── */
const dir = join(ROOT, 'games', GAME);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'game.html'), hosted);
writeFileSync(join(dir, 'index.html'), framePage({ game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', image: { url: SITE + '/animations/' + GAME + '.jpg', width: 1200, height: 630 } }));
const listPath = join(ROOT, 'games', 'list.json'), list = JSON.parse(readFileSync(listPath, 'utf8'));
/* its law, function:peloton, names its makers and its tickets and keeps no board yet (David's to choose), so the shelf shows
   ▶ Play and no board; its room is the room plug's open game, pool:peloton, whose liquid the shelf reads for who is in it */
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, law: 'function:' + GAME, room: 'pool:' + GAME,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-19',
  fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (lane ' + LANE + ', 19 Dec 2026, at his word in chat to weft: \'' + WORD + '\'). Hosted with keel\'s own riding together carried over the site\'s lobby, online, invite, ride, everyone their own team or a friend\'s, race cups, a pound a rider, everyone riding one race, the first places sharing the pot, and its world, an endless road of stages ridden in groups one behind another, moving on together every seven minutes, with today\'s live board (games-peloton.md, games-lobby-js.md, games-cup-js.md); its board of rides alone, PLACED, is claims checked on keel\'s page, the Arcade\'s engine checks not being its shape' };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  ' + CHANGES.length + ' changes, each applied once, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
