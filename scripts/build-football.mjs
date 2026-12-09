#!/usr/bin/env node
/* scripts/build-football.mjs — Football, hosted (lane football.1, 8 Dec 2026, at David's word in a Claude Code cloud
 * seat: 'upload this game, please, and integrate it into the beach properly for multiplayer … 2 against 2 … we might
 * have to have a step of which team or how teams actually compete'). happyseaurchin's game, built by keel in the
 * claude.ai Project Keel on 7 Dec 2026 (history:keel 635 and 636; game-universe:keel 1.1), one page: a footballer on a
 * floodlit pitch seen from above, tap to run, drag from yourself to pass, off the screen to shoot; practice, matches of
 * one to five a side against computer players, and play together across phones over the beach's room plug.
 *
 *   node scripts/build-football.mjs                  the page as handed in, from files:football 1 on the beach
 *   node scripts/build-football.mjs --file <page>   the page from this computer (before files:football stands)
 *
 * Either way the page must be the one keel made, byte for byte (its sha256 below, as keel recorded it at history:keel
 * 636 and files:football voices it). The plug's own checks are the Arcade's (a daily level and a finish), which a match
 * across phones is not, so Football is hosted as Tank and Warlock were, on its own terms: this script makes
 * games/football/game.html from the page by exact changes, each asserted to apply once, then the bridge line every
 * hosted game carries (plug-host.mjs); writes its frame, games/football/index.html, with its still for the large link
 * card; and sets its line in games/list.json. THE CHANGES, keel's world (FB), his drawing, his touch and his match
 * across phones (netStart onward: the host runs the world, the others send runs and kicks) touched nowhere:
 *   (1) the Google Fonts lines become the face the page draws with, Barlow Condensed (600, 700, italic 700 and 800,
 *       Google Fonts' latin files as served, SIL Open Font License 1.1), inline as data: fonts, because the header
 *       vercel.json gives /games/:game/game takes font-src data: and fetches no font (never widened);
 *   (2) the beach's tags (the voice, the plug and the room plug, each data-game="football") and the site's lobby and
 *       its team register (/games/lobby.js, /games/teams.js), before the page's own scripts;
 *   (3) keel's room panel's wiring (from 'play together' to netStart) becomes scripts/football-together.js: the site's
 *       lobby, online, invite, teams, play, its two sides the two kits, Kick off starting keel's match across phones;
 *   (4) the HUD's × in a match across phones goes back to the lobby, not to keel's room panel;
 *   (5) the results' buttons across phones read Again (the next match, everyone here) and Players (the lobby), where
 *       they read The room and Home;
 *   (6) Again across phones starts the next match at once;
 *   (7) Home across phones (now Players) goes back to the lobby, staying in the game;
 *   (8) a match keel's netStart keeps to its players is watched by everyone in the room when its start says watch, as a
 *       cup's match does (games/cup.js): keel's watching phone (GAME.me -1) was already guarded throughout, and his
 *       results already read 'Sun won.' to it.
 *   ON KEEL'S ORIGINAL TOUCH AND PHYSICS (9 December 2026, at David's word: 'the original physics, but with these 3 small
 *   changes', the drag controls tried that day and dropped):
 *   (9) scripts/football-tackle.js after keel's touch: a tap on the ball while the other side has it, within a slide's
 *       reach (4.2 m on Easy, 3.8 on Steady, 3.5 on Sharp), is keel's own lunge aimed where the ball is going, a tap
 *       farther off running there as any tap does; on Easy, while you have the ball, a ring round you showing how far
 *       you can tap and keep it; the old slalom's best time let go;
 *   (10) a tackle of yours that takes the ball says Won it, and nothing else is said (a ball knocked loose shows
 *       itself, and a miss is nothing);
 *   (11) and (12) a player's tackle by the level, more reach and a better chance on Easy, a little on Steady, as keel
 *       made it on Sharp (the computer's as he made it);
 *   (13) to (21) the slalom remade as DRIBBLING: its name on the drill and in the menu, the search line and the help;
 *       eight numbered points zigzagging wide across the pitch, each turning green when the ball is brought to it, in
 *       turn, the next glowing, no wrong side and no misses; over the line once all eight are green; the time the score.
 * Prints each file's sha256; nothing is written unless every change applies once. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedPage, framePage, SITE } from './plug-host.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
const PLUG = 'https://beach.happyseaurchin.com/button/game.js';
const ROOM = 'https://beach.happyseaurchin.com/button/room.js';   // the room plug: phones introduced, then phone to phone
const LOBBY = '/games/lobby.js';   // online, invite, teams, play (games-lobby-js.md), loaded as /games/world.js is
const TEAMS = '/games/teams.js';   // teams looking for a game, on the beach (games-teams-js.md)
const CUP = '/games/cup.js';   // a cup: register, link, play (games-cup-js.md)
const GAME = 'football', LANE = 'football.1';
const WORD = 'upload this game, please, and integrate it into the beach properly for multiplayer';
const META = {
  title: 'Football', sha: 'f27f9a65101977cfa93a24313527f308d98f22870032d34126f5957a6ec24582', bytes: 174548,
  what: 'Football: a floodlit pitch seen from above. Tap to run, drag from yourself to pass, off the screen to shoot. Practise alone, play the computer one to five a side, or play friends on your own phones: each other, or as one team against another team. happyseaurchin\'s game, built by keel.'
};
/* the four faces, Google Fonts' latin files for Barlow Condensed as served (v13), found by their sha256 in any game
   hosted here, else fetched from Google Fonts and checked against the same */
const FONTS = [
  { style: 'normal', weight: 600, sha: '215a93c696f442034a46fbb382958f753fda60e30490683aeea6b235fcbb2b66', url: 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuQ.woff2' },
  { style: 'normal', weight: 700, sha: '3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8', url: 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2z3bWuQ.woff2' },
  { style: 'italic', weight: 700, sha: '3e91132781a58039c31d419b741d75de86107897428f95680323ff5ce279fee6', url: 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxyL3I-JCGChYJ8VI-L6OO_au7B6xTrY3Tmu4kG.woff2' },
  { style: 'italic', weight: 800, sha: '59b48100622b2dea5b10bbf9e98d02eecf20ea8ae000821877f2d470ec16ee55', url: 'https://fonts.gstatic.com/s/barlowcondensed/v13/HTxyL3I-JCGChYJ8VI-L6OO_au7B6xTrf3fmu4kG.woff2' }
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
  for (let d = 1; d <= 9; d++) { const p = f && f['1'] && f['1'][String(d)]; if (p == null) break; parts.push(p); }
  if (!parts.length) fail('no parts beneath files:' + GAME + ' 1');
  page = parts.join(''); source = 'files:' + GAME + ' 1 (' + parts.length + ' parts)';
}
if (sha256(page) !== META.sha || bytes(page) !== META.bytes) fail(source + ' is ' + bytes(page) + ' bytes, sha256 ' + sha256(page) + '; keel\'s page is ' + META.bytes + ' bytes, ' + META.sha);

/* ── the faces, inline ── */
const hostedPages = readdirSync(join(ROOT, 'games'), { withFileTypes: true }).filter((d) => d.isDirectory())
  .map((d) => join(ROOT, 'games', d.name, 'game.html')).filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8'));
async function face(want) {
  for (const text of hostedPages) for (const m of text.matchAll(/base64,([A-Za-z0-9+/=]{2000,})\)/g)) {
    const buf = Buffer.from(m[1], 'base64');
    if (sha256(buf) === want.sha) return m[1];
  }
  const r = await fetch(want.url).catch((e) => fail('Barlow Condensed ' + want.style + ' ' + want.weight + ' could not be fetched: ' + e.message));
  if (!r.ok) fail('Barlow Condensed ' + want.style + ' ' + want.weight + ' answered ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (sha256(buf) !== want.sha) fail('Barlow Condensed ' + want.style + ' ' + want.weight + ' is not the file this build was checked with (sha256 ' + sha256(buf) + ')');
  return buf.toString('base64');
}
const faces = [];
for (const f of FONTS) faces.push("@font-face{font-family:'Barlow Condensed';font-style:" + f.style + ';font-weight:' + f.weight + ';font-display:swap;src:url(data:font/woff2;base64,' + (await face(f)) + ") format('woff2')}");

/* ── the changes, each applied once ── */
const TOGETHER = readFileSync(join(ROOT, 'scripts', 'football-together.js'), 'utf8');
if (/<\/script/i.test(TOGETHER)) fail('scripts/football-together.js says </script, which would end its own tag');
const TACKLE = readFileSync(join(ROOT, 'scripts', 'football-tackle.js'), 'utf8');
if (/<\/script/i.test(TACKLE)) fail('scripts/football-tackle.js says </script, which would end its own tag');
const TAGS = `<script src="${VOICE}"></script>
<script src="${PLUG}" data-game="${GAME}"></script>
<script src="${ROOM}" data-game="${GAME}"></script>
<script src="${LOBBY}"></script>
<script src="${TEAMS}"></script>
<script src="${CUP}"></script>
`;
const at0 = page.indexOf('  /* ---------- play together ---------- */'), at1 = page.indexOf('  function netStart(from, body) {');
if (at0 < 0 || at1 < at0 || page.indexOf('  /* ---------- play together ---------- */', at0 + 1) >= 0 || page.indexOf('  function netStart(from, body) {', at1 + 1) >= 0) fail('(keel\'s room panel\'s wiring) is not where this build was checked with');
const PANEL = page.slice(at0, at1);
const CHANGES = [
  ['the Google Fonts lines, as the face inline',
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;1,700;1,800&amp;display=swap" rel="stylesheet">\n',
    '<style>\n/* the face this page draws with, inline (font-src data:): Google Fonts\' latin files for Barlow Condensed as served, SIL Open Font License 1.1 */\n' + faces.join('\n') + '\n</style>\n'],
  ['the beach\'s tags, the lobby and the team register, before the page\'s own scripts', '<script>/* FOOTBALL — the world.', TAGS + '<script>/* FOOTBALL — the world.'],
  ['keel\'s room panel\'s wiring, as the site\'s lobby', PANEL, TOGETHER],
  ['the HUD\'s × across phones, back to the lobby', 'if (online) { showPanel(\'togP\'); drawTog(); }', 'if (online) openTogether();'],
  ['the results\' buttons across phones, Again and Players', '$(\'#rAgain\').textContent = GAME.online ? \'The room\' : \'Again\';', '$(\'#rAgain\').textContent = \'Again\'; $(\'#rHome\').textContent = GAME.online ? \'Players\' : \'Home\';'],
  ['Again across phones, the next match at once', 'if (GAME.online) { leavePlay(); openTogether(); return; }', 'if (GAME.online) { leavePlay(); openTogether(true); return; }'],
  ['Players across phones, back to the lobby', 'if (online) netLeaveRoom(); showPanel(\'home\'); drawHome();', 'if (online) { openTogether(); return; } showPanel(\'home\'); drawHome();'],
  ['a cup\'s match watched by everyone in its room', 'if (mine < 0) return;   /* a match I am not in: it stays theirs */', 'if (mine < 0 && !body.watch) return;   /* a match I am not in stays theirs, unless it is a cup\'s, which everyone in its room watches (lane football.1) */']
];
/* on keel's original touch and physics: a tackle by a tap on the ball, the ring on Easy, the slalom as Dribbling (9 Dec 2026) */
CHANGES.push(
  ['a tackle by a tap on the ball, after keel\'s touch', `  cv.addEventListener('contextmenu', (e) => e.preventDefault());
`, `  cv.addEventListener('contextmenu', (e) => e.preventDefault());
` + TACKLE],
  ['a tackle that takes the ball says Won it', `        case 'tackle': case 'block': SFX.tackle(); break;`,
    `        case 'tackle': SFX.tackle(); if (e.p === GAME.me && v.ball.own === GAME.me) flash('Won it', 800, '#ffcf3d'); break;   /* said when your tackle takes the ball (lane football.1) */
        case 'block': SFX.tackle(); break;`],
  ['a player\'s tackle by the level: its reach', `          const d = hyp(b.x - p.x, b.y - p.y), reach = (p.role === 'gk' ? 0.95 : p.s.reach) + (p.lg > 0 ? 0.5 : 0);`,
    `          const easy = p.ctl !== 'ai' && p.role === 'f' ? clamp(this.cfg.level | 0, 0, 2) : 2;   /* a player's tackle by the level: easier on Easy (lane football.1) */
          const d = hyp(b.x - p.x, b.y - p.y), reach = (p.role === 'gk' ? 0.95 : p.s.reach) + (p.lg > 0 ? 0.5 : 0) + [0.3, 0.15, 0][easy];`],
  ['a player\'s tackle by the level: its chance', `          const pr = (base + 0.05 * loose) * (shield + (1 - shield) * loose) * (2 * p.s.tk) / (p.s.tk + ow.s.keep * (1 - 0.45 * Math.min(1, over)));`,
    `          const pr = (base + 0.05 * loose) * (shield + (1 - shield) * loose) * (2 * p.s.tk) / (p.s.tk + ow.s.keep * (1 - 0.45 * Math.min(1, over))) * [1.9, 1.35, 1][easy];`],
  ['Dribbling, the drill\'s name', `<button class="drill" data-drill="slalom"><b>Slalom</b><span>Take the ball round each pole on the flag's side, then over the line. Too fast and it runs away from you.</span>`,
    `<button class="drill" data-drill="slalom"><b>Dribbling</b><span>Take the ball to each number in turn, 1 to 8, zigzagging across the pitch, then over the line. Too fast and it runs away from you.</span>`],
  ['Dribbling, in the menu', `<small>penalties, sprints, slalom, passing</small>`, `<small>penalties, sprints, dribbling, passing</small>`],
  ['Dribbling, in the search line', `slalom and passing`, `dribbling and passing`],
  ['Dribbling, its points', `        const poles = [], n = 7, y0 = -P.L / 2 + 8, gap = 3.4;
        for (let k = 0; k < n; k++) { const x = (r() * 2 - 1) * 1.6; poles.push({ x, y: y0 + k * gap, side: k % 2 === 0 ? -1 : 1, ok: null }); }
        D.poles = poles; D.miss = 0; D.finish = y0 + (n - 1) * gap + 3.2;
        me.x = poles[0].x - 0.2; me.y = -P.L / 2 + 3; me.f = Math.PI / 2;`,
    `        /* DRIBBLING (lane football.1, at David's word): eight numbered points zigzagging wide across the pitch, reached in turn */
        const poles = [], n = 8, y0 = -P.L / 2 + 7, gap = 3.0, wx = P.W / 2 - 3;
        for (let k = 0; k < n; k++) poles.push({ x: (k % 2 === 0 ? -1 : 1) * wx * (0.8 + 0.2 * r()), y: y0 + k * gap, ok: null });
        D.poles = poles; D.miss = 0; D.finish = y0 + (n - 1) * gap + 3.5;
        me.x = 0; me.y = -P.L / 2 + 3; me.f = Math.PI / 2;`],
  ['Dribbling, a point reached', `        for (const q of D.poles) {
          if (q.ok != null || me.y <= q.y) continue;
          const side = me.x < q.x ? -1 : 1; q.ok = side === q.side && hyp(b.x - me.x, b.y - me.y) < 3.5;
          if (!q.ok) D.miss++; this.emit('gate', { ok: q.ok ? 1 : 0 });
        }`,
    `        /* the next point in turn, the ball brought to it under control: green, and the one after lights; nothing is missed */
        const q = D.poles.find((x) => x.ok == null);
        if (q && hyp(b.x - q.x, b.y - q.y) < 1.9 && hyp(b.x - me.x, b.y - me.y) < 2.6) { q.ok = true; this.emit('gate', { ok: 1 }); }`],
  ['Dribbling, over the line once all eight are green', `        if (b.y > D.finish && b.last === 0 && me.y > D.finish - 3) {   /* over the line with the ball: done */`,
    `        if (D.poles.every((x) => x.ok) && b.y > D.finish && b.last === 0 && me.y > D.finish - 3) {   /* every point green, then over the line with the ball: done */`],
  ['Dribbling, its points drawn', `    if (D.mode === 'slalom') {
      for (const q of D.poles) {
        const [sx, sy] = toS(q.x, q.y), r = Math.max(3.5, 0.16 * s);
        const [fx, fy] = toS(q.x + q.side * 0.9, q.y);
        ctx.strokeStyle = q.ok == null ? '#ffd84a' : q.ok ? '#7dff9e' : '#ff6b6b'; ctx.lineWidth = Math.max(2, 0.12 * s);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(fx, fy, Math.max(3, 0.2 * s), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(sx + 2, sy + 2, r * 1.3, r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f3f6ee'; ctx.strokeStyle = '#d62828'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, r * 1.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }`,
    `    if (D.mode === 'slalom') {   /* DRIBBLING: each point its number, green once reached, the next glowing, its reach a faint ring */
      const next = D.poles.findIndex((q) => q.ok == null);
      D.poles.forEach((q, k) => {
        const [sx, sy] = toS(q.x, q.y), done = q.ok === true, now = k === next, r = Math.max(10, 0.55 * s);
        ctx.globalAlpha = done || now ? 1 : 0.5;
        ctx.strokeStyle = done ? 'rgba(125,255,158,.5)' : 'rgba(255,216,74,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(sx, sy, 1.9 * s, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        if (now) { ctx.strokeStyle = 'rgba(255,207,61,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, r * (1.45 + 0.25 * Math.sin(t * 5)), 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = done ? '#2f9e57' : now ? '#ffcf3d' : 'rgba(255,216,74,.85)'; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = done ? '#eafff0' : '#1d1600'; ctx.font = '700 ' + Math.round(r * 1.15) + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(k + 1), sx, sy + 1);
        ctx.globalAlpha = 1;
      });
    }`],
  ['Dribbling, the line over the pitch', `html = (gone < D.poles.length ? 'Gate ' + (gone + 1) + '/' + D.poles.length : 'Over the line')`,
    `html = (gone < D.poles.length ? 'Number ' + (gone + 1) + ' of ' + D.poles.length : 'Over the line')`],
  ['Dribbling, its result', `head.textContent = 'Slalom'; line.textContent = miss ? miss + ' gate' + (miss > 1 ? 's' : '') + ' missed, three seconds each, counted in.' : 'Every gate.'; }`,
    `head.textContent = 'Dribbling'; line.textContent = 'All eight, in turn.'; }`],
  ['Dribbling, its help', `    slalom: 'Tap a little ahead to keep it close; far ahead and it runs away from you. Each pole on its flag’s side, then over the line.',`,
    `    slalom: 'Tap a little ahead to keep it close; far ahead and it runs away from you. Take it to each number in turn, then over the line.',`]
);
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
/* no law yet (function:football, its board to be chosen: spine:football-plug), so no law here, and the shelf says it keeps no board;
   its room is the room plug's open game, pool:football, whose liquid the shelf reads for who is in it now */
const entry = { game: GAME, title: META.title, what: META.what, by: 'happyseaurchin', page: SITE + '/games/' + GAME, room: 'pool:' + GAME,
  files: 'files:' + GAME, sha256: META.sha, bytes: META.bytes, hosted: sha256(hosted), thread: 'spine:' + GAME + '-plug', plugged: '2026-12-08',
  fee: 'free — happyseaurchin\'s own game, built by keel, on his own site; no ticket asked (lane ' + LANE + ', 8 Dec 2026, at his word in chat to weft: \'' + WORD + '\'). Hosted with its face inline and its play together through the site\'s lobby, online, invite, teams, play: each other on two sides, or one team against the computer or another team (games-football.md, games-lobby-js.md, games-teams-js.md); it keeps no board on the beach yet, its law and board waiting on David\'s word (spine:football-plug), so the Arcade\'s checks, which are a board\'s, are not run' };
const at = list.findIndex((g) => g.game === GAME);
if (at >= 0) list[at] = entry; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
console.log('\n' + GAME + ' — from ' + source + ', ' + META.bytes + ' bytes, sha256 ' + META.sha);
console.log('  ' + CHANGES.length + ' changes, each applied once, then the bridge line');
console.log('  games/' + GAME + '/game.html ' + bytes(hosted) + ' bytes, sha256 ' + entry.hosted);
console.log('  games/' + GAME + '/index.html, the frame, its still animations/' + GAME + '.jpg');
console.log('  games/list.json, its line ' + (at >= 0 ? 'replaced' : 'added') + '\n');
