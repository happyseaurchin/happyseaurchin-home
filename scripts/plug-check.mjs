#!/usr/bin/env node
/* scripts/plug-check.mjs — the plug's checker: a game handed in is checked by machine and goes live at its maker's YES, with
 * nobody having to notice it (spine:plug-and-list 1.11 and 1.111, David's GO at 1.118 and his TAP at 1.1118, its maker's tap
 * and he told after, at his word in chat on 21 Dec 2026; ways:game-plug 4; lane plug-and-list.2).
 *
 * .github/workflows/plug-check.yml runs it on GitHub's half-hourly schedule and whenever the site's five-minute clock
 * (api/plug-clock.js) finds something waiting, and a hand runs it the same way:
 *   node scripts/plug-check.mjs --plan       what waits, written nowhere: the PLUG lines with nothing beneath them, and the
 *                                             versions checked whose maker has said YES and the keeper has not taken
 *                                             down; prints the count, and the waiting itself as a PLAN-JSON line
 *   NODE_PATH=$(npm root -g) PLUG_KEY=… node scripts/plug-check.mjs
 *                                             checks each, answers beneath its PLUG line, keeps its thread, and puts on the
 *                                             shelf every version its maker said YES to that passes every check
 *
 * A PLUG LINE in pool:arcade puts a game forward (ways:game-plug 1.522): 'PLUG <game> — what it is · files:<game> 1 · sha256
 * <hex> · … · by <handle>' for a game with no host of its own, its page kept at files:<game> (or a later version's own
 * block, files:<game>:<n>); or 'PLUG <game> — what it is · <its page on its maker's own site> · sha256 <hex> · by <handle>'.
 * A line with nothing beneath it, put forward since this checker began (SINCE), is checked: scripts/plug-game.mjs's checks on
 * the page taken whole, then scripts/smoke-games.mjs's in a browser, the page hosted as it would be here. Beneath the line
 * it answers CHECKED, with the tally and the words that put it live, or SENT BACK, with the check that failed and what it
 * found. A check that cannot be run here (no browser) answers nothing, and the next run tries again.
 *
 * A PAGE OF THIS SITE (26 Dec 2026, at David's 'I thought we had sorted this out … otherwise it is all done automatically?').
 * A game of another shape (ways:game-plug 4.9: a live game, a match, a text adventure) has no daily level a robot can finish,
 * so the checks above would send it back, and its row waited for a hand with the key. Such a game is a page of this
 * repository, put there by a pull request the keeper merged, and that merge is the looking-over the checks stand in for
 * elsewhere. So its line names its page here, 'PLUG <game> — what it is · https://happyseaurchin.com/<its page> · by
 * <handle>', and five things are asked (hereChecks): the page is in this repository; it says it is this game, by standing at
 * games/<game>/ or by <meta name="game" content="<game>">; its law stands and names that address; the law names its maker;
 * and the page answers. Its maker's YES names the address, 'YES — <its page>', and holds for the page as it changes, since
 * every change to it comes by the keeper's merge too. Such a page played before its line was handed in, so the line says since
 * when, 'live since <day>', and its row says the same (never a day after the line's own; with none, the day it was listed). A
 * game with versions of its own (games/<game>/versions.json) is given no sha256, since its address plays whichever its maker names.
 *
 * THE YES is its maker's own: a line opening YES and naming the version's sha256, said in the maker's own mirror of the
 * game's thread, <game>-plug:<maker>. A version goes on the shelf only when its maker has said YES to it and every check
 * passes on it in the same run, and only under this checker's own key (PLUG_KEY, a secret of this repository; its value is
 * kept in weft's vault). The shelf is the block `shelf`, which /games, /arcade and a challenge's own page read, and a game
 * with no host of its own then plays straight from its page on the beach (api/game.js). A YES may stand before the check:
 * the version goes live in the run that checks it.
 *
 * THE KEEPER is told after, in the daily weft check (wake:weft 6.33). A game taken down at his word leaves the shelf, its
 * thread's law saying 'state: DOWN' with the sha256, and this checker never lists that version again.
 *
 * It writes the answers beneath PLUG lines (pool:arcade is open) and, holding the key, each game's thread (spine:<game>-plug
 * and function:<game>-plug, founded under it) and the shelf. It never writes a maker's blocks. A game whose page is hosted
 * from this repository is checked like any other, and its new version still goes up by a pull request (ways:game-plug 4.4).
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, appendFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH = process.env.PLUG_BEACH || 'https://beach.happyseaurchin.com/.well-known/pscale-beach';   // PLUG_BEACH and PLUG_LIVE: a stand-in, for scripts/check-plug-here.mjs
const SITE = 'https://happyseaurchin.com';
const SINCE = '2026-12-21T12:00:00Z';   // every PLUG line before this was answered by hand
const WHO = 'plug-checker';
const KEY = String(process.env.PLUG_KEY || '').trim();
const PLAN = process.argv.includes('--plan');
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const GAME = /^[a-z0-9][a-z0-9-]{0,63}$/;
const today = () => new Date().toISOString().slice(0, 10);
const say = (...a) => console.log(...a);

/* ── the beach, read and written raw ── */
async function read(block) {
  const r = await fetch(BEACH + '?block=' + encodeURIComponent(block), { headers: { Accept: 'application/json' } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('the beach answered ' + r.status + ' for ' + block);
  return r.json();
}
async function write(body) {
  const r = await fetch(BEACH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.block + ': ' + r.status + ' ' + (out.error || ''));
  return out;
}
const plain = (s) => String(s || '').replace(/https?:\/\/\S+/g, '').replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim();
const text = (n) => (typeof n === 'string' ? n : n && typeof n === 'object' && typeof n._ === 'string' ? n._ : '');
const floorOf = (b) => { let f = 1, n = b; while (n && typeof n === 'object' && n._ && typeof n._ === 'object') { f++; n = n._; } return f; };
const addrOf = (path, floor) => path.length <= floor ? path : path.slice(0, floor) + '.' + path.slice(floor);

/* ── the room: every contribution with its path, and what stands beneath it ── */
function entriesOf(pool) {
  const out = [], floor = floorOf(pool);
  (function walk(n, path) {
    if (!n || typeof n !== 'object') return;
    if (path.length === floor) {
      if (typeof n._ === 'string' && typeof n['1'] === 'string') out.push({ node: n, path, at: addrOf(path, floor) });
      return;
    }
    if (n._ && typeof n._ === 'object') walk(n._, path + '0');
    DIGITS.forEach((d) => walk(n[d], path + d));
  })(pool, '');
  return out;
}
const repliesOf = (n) => DIGITS.map((d) => n[d]).filter((r) => r && typeof r === 'object' && typeof r._ === 'string')
  .map((r) => ({ text: r._.trim(), who: String(r['1'] || '').split(',')[0].trim() }));

function plugOf(entry) {
  const m = /^PLUG\s+([a-z0-9][a-z0-9-]{0,63})\s+[—–]\s+([\s\S]+)$/.exec(text(entry.node).trim());
  if (!m || !GAME.test(m[1])) return null;
  const game = m[1], rest = m[2];
  const files = ((/\b(files:[a-z0-9][a-z0-9:-]*)/.exec(rest) || [])[1] || '');
  const ownFiles = files === 'files:' + game || files.startsWith('files:' + game + ':');
  const urls = rest.match(/https:\/\/[^\s·,;"'<>]+/g) || [];
  const byPart = rest.split(' · ').map((x) => x.trim()).find((x) => /^by\s+[A-Za-z0-9_-]/.test(x));
  const by = (byPart && /^by\s+([A-Za-z0-9_-]{1,32})/.exec(byPart)[1]) || String(entry.node['1']).split(',')[0].trim();
  return {
    game, by, at: entry.at, stamp: String(entry.node['3'] || ''), node: entry.node,
    what: plain(rest.split(' · ')[0]),
    sha: ((/\bsha256\s+([0-9a-f]{64})\b/i.exec(rest) || [])[1] || '').toLowerCase(),
    files: ownFiles ? files : '',
    since: (/\blive since (\d{4}-\d\d-\d\d)\b/i.exec(rest) || [])[1] || '',
    ...(() => { const here = ownFiles ? '' : urls.find((u) => hereOf(u)) || ''; return { here: here.replace(/\/$/, ''), url: ownFiles || here ? '' : (urls.find((u) => !u.startsWith(SITE + '/')) || '') }; })(),
  };
}

/* ── a page of this site ── */
function hereOf(url) { const m = /^https:\/\/happyseaurchin\.com\/([a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)?)\/?$/.exec(url || ''); return m ? m[1] : ''; }
const fileOf = (path) => (path ? [path + '.html', path + '/index.html'].find((f) => existsSync(join(ROOT, f))) || '' : '');
const linesOf = (b) => { const out = []; (function walk(n) { if (typeof n === 'string') out.push(n.trim()); else if (n && typeof n === 'object') Object.keys(n).forEach((k) => walk(n[k])); })(b); return out; };
const lawLine = (lines, word) => { for (const l of lines) { const m = new RegExp('^' + word + '\\s*:\\s*(.+)$', 'i').exec(l); if (m) return m[1].trim(); } return ''; };
async function hereChecks(p) {
  const path = hereOf(p.here), file = fileOf(path), page = file ? readFileSync(join(ROOT, file), 'utf8') : '', done = [], failed = [];
  const check = (name, ok, note) => { (ok ? done : failed).push({ name, note }); };
  const isGame = path === 'games/' + p.game || new RegExp('<meta\\s+name="game"\\s+content="' + p.game + '"').test(page);
  const lines = linesOf(await read('function:' + p.game)), makers = lawLine(lines, 'makers').split(/\s+—\s+/)[0].split(/\s*,\s*/).filter(Boolean);
  check('its page is in this repository', !!file, 'no ' + path + '.html, nor ' + path + '/index.html: a page of this site comes by a pull request its keeper merges');
  check('the page says it is this game', isGame, '/' + path + ' is not games/' + p.game + '/ and carries no <meta name="game" content="' + p.game + '">');
  check('its law stands and names this page', /^game\b/i.test(lawLine(lines, 'mode')) && lawLine(lines, 'page').replace(/\/$/, '') === p.here, lines.length ? 'function:' + p.game + ' says page: ' + (lawLine(lines, 'page') || 'nothing') : 'no function:' + p.game);
  check('its law names the maker who hands it in', makers.includes(p.by), 'its makers line names ' + (makers.join(', ') || 'nobody') + ', not ' + p.by);
  const live = await fetch((process.env.PLUG_LIVE || SITE) + '/' + path, { headers: { Accept: 'text/html' } }).then((r) => r.status, () => 0);
  check('its page answers', live === 200, 'it answered ' + (live || 'nothing'));
  /* a game with versions (function:versions) plays whichever one its maker has made official, with nothing deployed: what stands at
     its address is only a frame, so no one sha256 is the game's and none is given */
  const versions = path === 'games/' + p.game && existsSync(join(ROOT, path, 'versions.json'));
  const body = path === 'games/' + p.game && existsSync(join(ROOT, path, 'game.html')) ? readFileSync(join(ROOT, path, 'game.html')) : Buffer.from(page, 'utf8');
  return { ok: !failed.length, plug: { checks: done.length + failed.length, passed: done.length, failed, makers, versions, bytes: versions ? 0 : body.length, sha256: versions ? '' : createHash('sha256').update(body).digest('hex'),
    title: ((/<meta\s+property="og:title"\s+content="([^"]+)"/.exec(page) || /<title>([^<—:]+)/.exec(page) || [])[1] || p.game).trim(), law: 'function:' + p.game, room: (/\bpool:[a-z0-9-]+/.exec(lawLine(lines, 'room')) || [''])[0],
    madeFor: lawLine(lines, 'made for') } };
}
/* what a maker's YES names: the version of a page handed in, or the address of a page of this site */
const tokenOf = (p, sha) => (p.here ? p.here.toLowerCase() : sha);
const nameOf = (p, sha) => (p.here ? p.here : 'sha256 ' + sha);

/* ── the checks, run as a hand runs them ── */
const lastLine = (out, mark) => {
  const l = String(out || '').split('\n').reverse().find((x) => x.startsWith(mark + ' '));
  try { return l ? JSON.parse(l.slice(mark.length + 1)) : null; } catch (e) { return null; }
};
const node = (args) => spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', env: process.env, timeout: 15 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
function checksOn(p) {
  const page = join(mkdtempSync(join(tmpdir(), 'plug-')), p.game + '.html');
  const args = ['scripts/plug-game.mjs', p.game, '--json', '--save', page, '--by', p.by];
  if (p.files) args.push('--files', p.files); else if (p.url) args.push('--url', p.url, ...(p.sha ? ['--sha', p.sha] : []));
  else return { ok: false, plug: { checks: 0, passed: 0, failed: [{ name: 'the line names the page', note: 'neither files:' + p.game + ' nor the page on its maker\'s own site' }] } };
  const plug = lastLine(node(args).stdout, 'PLUG-JSON');
  if (!plug) return null;
  if (!plug.ok) return { ok: false, plug };
  const run = node(['scripts/smoke-games.mjs', p.game, '--file', page, '--json']);
  const smoke = lastLine(run.stdout, 'SMOKE-JSON');
  if (!smoke) { say('  ' + p.game + ': not played in a browser here — ' + String(run.stderr || run.stdout).trim().split('\n').slice(-2).join(' ')); return null; }
  return { ok: !smoke.failed.length, plug, smoke };
}

/* ── the thread, spine:<game>-plug and its law, founded and kept under the checker's own key ── */
function chainOf(spine) { const out = []; let n = spine && spine['1']; while (n != null) { out.push(text(n)); n = n && typeof n === 'object' ? n['1'] : null; } return out; }
const chainAt = (k) => (k === 1 ? '1' : '1.' + '1'.repeat(k - 1));
function nest(list) { if (!list.length) return null; const [h, ...t] = list; return t.length ? { _: h, '1': nest(t) } : h; }
async function threadOf(game) { return { spine: await read('spine:' + game + '-plug'), law: await read('function:' + game + '-plug') }; }
const rootOf = (p, c) => (p.files ? p.files + ' 1' : p.url || p.here) + ' — the page, made by ' + p.by + ' and handed in on ' + p.stamp.slice(0, 10) + (c && c.plug.bytes ? ': ' + c.plug.bytes + ' bytes, sha256 ' + c.plug.sha256 : '');
async function keepThread(p, th, acts, state, root) {
  if (!KEY) return false;
  const chain = chainOf(th.spine).concat(acts);
  const spine = { _: (th.spine && text(th.spine)) || root, '1': nest(chain) };
  const law = th.law && typeof th.law === 'object' ? Object.assign({}, th.law, { '3': state }) : {
    _: p.game.toUpperCase().replace(/-/g, ' ') + '\'S WAY IN — a thread: how ' + p.game + ', ' + p.by + '\'s game, came in by the plug (ways:game-plug 4): handed in at pool:arcade ' + p.at + ', checked by machine, and live at its maker\'s YES. Each rung of spine:' + p.game + '-plug is an act standing at its address: the page at its root, the PLUG line at 1, the check at 1.1, its maker\'s YES at 1.11, live at 1.111, and a later version one rung deeper for each act.',
    '1': 'function:thread',
    '2': 'WHO: ' + p.by + ' made it and handed it in. The plug\'s checker (scripts/plug-check.mjs in happyseaurchin-home, every half hour, under its own key) checks it, answers beneath the PLUG line, keeps this thread and puts it on the shelf at its maker\'s YES. happyseaurchin, the keeper, is told after in the daily weft check and may take it down. Anyone answers in pool:arcade or pool:' + p.game + ', never on this thread.',
    '3': state,
    '9': 'PROVENANCE — founded ' + today() + ' by the plug\'s checker (spine:plug-and-list 1.11; thread:228), latched under its own key.',
  };
  try {
    for (const [block, content, had] of [['spine:' + p.game + '-plug', spine, th.spine], ['function:' + p.game + '-plug', law, th.law]])
      await write(had ? { block, content, secret: KEY, confirm: true } : { block, content, new_lock: KEY });
    return true;
  } catch (e) { say('  ' + p.game + ': its thread is not the checker\'s to keep (' + e.message + ')'); return false; }
}
const yesAt = (th, acts) => chainAt(chainOf(th.spine).length + acts + 1);

/* ── the maker's YES, from their own mirror alone ── */
async function yesFrom(p, sha) {
  const said = []; (function walk(n) { if (typeof n === 'string') said.push(n.trim()); else if (n && typeof n === 'object') Object.keys(n).forEach((k) => walk(n[k])); })(await read(p.game + '-plug:' + p.by).catch(() => null));
  const named = said.filter((l) => l.toLowerCase().includes(sha));
  return named.some((l) => /^YES\b/.test(l)) && !named.some((l) => /^(NOT YET|DOWN|NO)\b/.test(l));
}
const downIn = (th, sha) => /^state:\s*DOWN\b/i.test(text(th.law && th.law['3'])) && text(th.law['3']).toLowerCase().includes(sha);

/* ── the shelf: a row a game, nine to a digit, written whole under the key ── */
function rowsOf(shelf) {
  const out = [];
  DIGITS.forEach((g) => { const grp = shelf[g]; if (grp && typeof grp === 'object') DIGITS.forEach((d) => { if (grp[d] && typeof grp[d] === 'object') out.push({ g, d, node: grp[d], game: (/^([a-z0-9][a-z0-9-]*) — /.exec(text(grp[d])) || [])[1] }); }); });
  return out;
}
const fieldOf = (row, key) => { for (const d of DIGITS) { const m = new RegExp('^\\s*' + key + '\\s*:\\s*([\\s\\S]+)$', 'i').exec(text(row[d])); if (m) return m[1].trim(); } return ''; };
async function putOnShelf(p, c) {
  const shelf = await read('shelf');
  if (!shelf || typeof shelf !== 'object') throw new Error('no shelf on the beach');
  const rows = rowsOf(shelf), was = rows.find((r) => r.game === p.game);
  const title = plain(c.plug.title) || p.game, page = p.here || (p.files ? SITE + '/games/' + p.game : p.url);
  const what = (p.what.toLowerCase().startsWith(title.toLowerCase()) ? '' : title + ': ') + p.what;
  const madeFor = (c.plug.madeFor || (was && fieldOf(was.node, 'made for')) || '').split(/[\s,;]/)[0];
  const lines = ['title: ' + title, 'by: ' + ((c.plug.makers && c.plug.makers.length) ? c.plug.makers.join(', ') : p.by)];
  if (madeFor) lines.push('made for: ' + madeFor);
  lines.push(p.here ? 'version: here · ' + (hereOf(p.here).startsWith('games/') ? hereOf(p.here) + '/ in happyseaurchin-home' + (c.plug.versions ? ', its versions by function:versions' : ' · sha256 ' + c.plug.sha256) : p.here + ', a page of this site') : p.files ? 'version: beach · ' + p.files + ' 1 · sha256 ' + c.plug.sha256 + ' · ' + c.plug.bytes + ' bytes' : 'version: own · ' + p.url + ' · sha256 ' + c.plug.sha256 + ' when checked');
  /* a page of this site played before its line was handed in: the line says since when, and is not believed past its own day */
  const said = p.here && p.since && p.since <= p.stamp.slice(0, 10) && !isNaN(Date.parse(p.since)) ? p.since : '';
  lines.push('state: live since ' + ((was && (/\d{4}-\d\d-\d\d/.exec(fieldOf(was.node, 'state')) || [])[0]) || said || today()));
  lines.push('family: ' + (c.plug.law || 'function:' + p.game) + ' · ' + (c.plug.room || 'pool:' + p.game) + ' · spine:' + p.game + '-plug');
  const row = { _: p.game + ' — ' + what + ' · ' + page };
  lines.forEach((l, i) => { row[String(i + 1)] = l; });
  let g, d;
  if (was) { g = was.g; d = was.d; }
  else {
    g = DIGITS.filter((x) => shelf[x] && typeof shelf[x] === 'object').pop() || '1';
    if (shelf[g] && DIGITS.every((x) => shelf[g][x])) g = DIGITS[DIGITS.indexOf(g) + 1];
    if (!g) throw new Error('the shelf holds 81 games: it wants a deeper floor before another');
    shelf[g] = shelf[g] && typeof shelf[g] === 'object' ? shelf[g] : { _: '' };
    d = DIGITS.find((x) => !shelf[g][x]);
  }
  shelf[g][d] = row;
  const inGroup = DIGITS.map((x) => shelf[g][x]).filter((r) => r && typeof r === 'object');
  const days = inGroup.map((r) => (/\d{4}-\d\d-\d\d/.exec(fieldOf(r, 'state')) || [''])[0]).filter(Boolean).sort();
  const names = inGroup.map((r) => (/^([a-z0-9][a-z0-9-]*) — /.exec(text(r)) || [])[1]).filter(Boolean);
  if (!was) shelf[g]._ = 'Live ' + (days[0] === days[days.length - 1] ? 'on ' + days[0] : days[0] + ' to ' + days[days.length - 1]) + ', ' + names.length + ': ' + names.slice(0, -1).join(', ') + (names.length > 1 ? ' and ' : '') + names[names.length - 1] + '.';
  await write({ block: 'shelf', content: shelf, secret: KEY, confirm: true });
  return page;
}

/* ── the answers, beneath the PLUG line, and the word in the maker's own room ── */
async function answer(p, line) {
  await write({ block: 'pool:arcade', spindle: p.at, append: true, content: { _: line, '1': WHO, '3': new Date().toISOString() } });
}
async function tellMaker(p, line) {
  if (!(await read('pool:' + p.by).catch(() => null))) return;
  await write({ block: 'pool:' + p.by, append: true, content: { _: line, '1': WHO, '3': new Date().toISOString() } }).catch((e) => say('  ' + p.by + '\'s room: ' + e.message));
}
const tally = (c, p) => p && p.here ? c.plug.passed + ' of ' + c.plug.checks + ' for a page of this site (scripts/plug-check.mjs, hereChecks)' : c.plug.passed + ' of ' + c.plug.checks + ' checks (scripts/plug-game.mjs)' + (c.smoke ? ' and ' + c.smoke.passed + ' of ' + c.smoke.total + ' in its frame (scripts/smoke-games.mjs)' + (c.smoke.skipped ? ', ' + c.smoke.skipped + ' skipped' : '') : '');
/* the words that put a checked version live, the same beneath its PLUG line and in its maker's own room, so that a maker's
 * Claude, told only to put the game live, finds the whole call in whichever of the two it reads first */
const liveWords = (p, yes, sha, kept) => 'To put it live, say YES with its ' + (p.here ? 'address' : 'sha256') + ' in your own mirror of its thread: pscale_stream_engage(field=\'' + p.game + '-plug\', handle=\'' + p.by + '\', at=\'' + yes + '\', say=\'YES — ' + (p.here || sha) + '\', secret=<your key>), or secret=\'vault\' where your connector hides your key. It goes on the shelf within the half hour' + (kept ? '' : ' once its thread stands') + '.';
const failure = (c) => { const f = (c.plug.failed && c.plug.failed[0]) || (c.smoke && c.smoke.failed[0]) || { name: 'the checks', note: c.why || 'did not pass' }; return f.name + ': ' + String(f.note || '').slice(0, 400); };
const hostedHere = (game) => existsSync(join(ROOT, 'games', game, 'index.html'));

/* ── one run ── */
const pool = await read('pool:arcade');
const plugs = entriesOf(pool || {}).map(plugOf).filter(Boolean).filter((p) => p.stamp >= SINCE);
const shelfNow = await read('shelf').catch(() => null);
const listedAt = (game) => { const r = shelfNow && rowsOf(shelfNow).find((x) => x.game === game); return r ? (/\bsha256\s+([0-9a-f]{64})/.exec(fieldOf(r.node, 'version')) || [])[1] || '' : ''; };
/* answered: the checker has spoken beneath it, or a hand has, in the plug's own words (a note beneath it is not an answer) */
const answered = (p) => repliesOf(p.node).some((r) => r.who === WHO || /^(CHECKED|SENT BACK|LIVE|PLUGGED)\b/.test(r.text));
const toCheck = plugs.filter((p) => !answered(p));
const toList = [];
for (const p of plugs) {
  const rs = repliesOf(p.node).filter((r) => r.who === WHO);
  const checked = rs.find((r) => /^CHECKED\b/.test(r.text)), done = rs.some((r) => /^(LIVE|SENT BACK)\b/.test(r.text));
  const sha = checked && (p.here ? tokenOf(p) : (/\bsha256\s+([0-9a-f]{64})/.exec(checked.text) || [])[1]);
  if (!checked || done || !sha || (!p.here && (hostedHere(p.game) || listedAt(p.game) === sha))) continue;
  /* a version the keeper took down before it went live waits on nothing, whatever its maker said (listOne would refuse it) */
  if ((await yesFrom(p, sha)) && !downIn({ law: await read('function:' + p.game + '-plug').catch(() => null) }, sha)) toList.push(Object.assign({}, p, { sha }));
}
say('plug-check: ' + toCheck.length + ' to check, ' + toList.length + ' said YES to' + (KEY ? '' : ' (no PLUG_KEY: nothing goes on the shelf)'));
/* the waiting itself, for the site's five-minute clock (api/plug-clock.js), which names a run it starts by it */
say('PLAN-JSON ' + JSON.stringify({ check: toCheck.map((p) => p.game + '@' + p.at), list: toList.map((p) => p.game + '@' + p.at) }));
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'n=' + (toCheck.length + toList.length) + '\n');
if (PLAN) process.exit(0);

async function checkOne(p) {
  say('· checking ' + p.game + ' (pool:arcade ' + p.at + ', by ' + p.by + ')');
  if (existsSync(join(ROOT, 'games', p.game + '.html'))) { await answer(p, 'SENT BACK — ' + p.game + ', by the plug\'s checker: its name is a page of this site already, /games/' + p.game + '; hand it in under another name.'); return; }
  const c = p.here ? await hereChecks(p) : checksOn(p);
  if (!c) return;
  const th = await threadOf(p.game);
  const root = rootOf(p, c);
  const plugRung = 'pool:arcade ' + p.at + ' — put forward to be plugged, the PLUG line, ' + p.stamp.slice(0, 16).replace('T', ' at ') + 'Z';
  if (!c.ok) {
    if (!p.here) await keepThread(p, th, [plugRung, 'SENT BACK by the plug\'s checker, ' + today() + ': ' + failure(c)], 'state: SENT BACK — ' + failure(c), root);
    await answer(p, 'SENT BACK — ' + p.game + ', by the plug\'s checker: ✗ ' + failure(c) + '. Nothing is hosted; once it passes, hand in a new page with a new PLUG line (ways:game-plug 1.523).');
    say('  sent back: ' + failure(c));
    return;
  }
  const here = !p.here && hostedHere(p.game), yes = yesAt(th, 2), named = nameOf(p, c.plug.sha256), token = tokenOf(p, c.plug.sha256);
  const kept = await keepThread(p, th, [plugRung, 'CHECKED by the plug\'s checker, ' + today() + ': ' + tally(c, p) + ', ' + named],
    here ? 'state: CHECKED — sha256 ' + c.plug.sha256 + ', ' + today() + '; hosted from happyseaurchin-home, so it goes up by a pull request' : 'state: CHECKED — ' + named + ', ' + today() + '; waits on ' + p.by + '\'s YES at ' + p.game + '-plug:' + p.by + ' ' + yes, root);
  const stands = kept || !!th.spine;   // a thread somebody else keeps is a thread all the same: its maker's YES can be said on it
  const how = here ? 'Its page is hosted from this site\'s repository, so this version goes up by a pull request (ways:game-plug 4.4).'
    : liveWords(p, yes, c.plug.sha256, stands);
  await answer(p, 'CHECKED — ' + p.game + ', ' + named + ', by the plug\'s checker: ' + tally(c, p) + '. ' + how);
  say('  checked: ' + tally(c, p));
  /* a YES may stand before the check: this run then puts the version live, so its maker is told so, never asked again */
  const ready = !here && KEY && !downIn(th, token) && (await yesFrom(p, token));
  if (!here) await tellMaker(p, p.game + ' passed the plug\'s checks (pool:arcade ' + p.at + '). ' + (ready
    ? 'Your YES to this version stands, so it goes on the shelf in this same run: the LIVE line beneath it says where it plays.'
    : liveWords(p, yes, c.plug.sha256, stands)));
  if (ready) toList.push(Object.assign({}, p, { sha: token, checks: c }));
}
async function listOne(p) {
  say('· putting ' + p.game + ' on the shelf, at ' + p.by + '\'s YES');
  const th = await threadOf(p.game);
  if (downIn(th, p.sha)) { say('  taken down at the keeper\'s word: not listed again'); return; }
  const c = p.checks || (p.here ? await hereChecks(p) : checksOn(p));
  if (!c) return;
  if (!c.ok || (!p.here && c.plug.sha256 !== p.sha)) {
    await answer(p, 'SENT BACK — ' + p.game + ', by the plug\'s checker, at its YES: ' + (c.ok ? 'its page is no longer the version checked (sha256 ' + c.plug.sha256 + ')' : '✗ ' + failure(c)) + '. Nothing is hosted.');
    return;
  }
  const page = await putOnShelf(p, c);
  const chain = chainOf(th.spine).length;
  await keepThread(p, th, [p.game + '-plug:' + p.by + ' ' + chainAt(chain + 1) + ' — ' + p.by + '\'s YES, ' + today(), page + ' — LIVE: on the shelf, ' + (p.here ? 'a page of this site' : p.files ? 'played straight from the beach at sha256 ' + p.sha : 'played on its maker\'s own page') + ', ' + today()],
    'state: LIVE — ' + page + (p.here ? '' : ', sha256 ' + p.sha) + ', on the shelf since ' + today(), rootOf(p, c));
  await answer(p, 'LIVE — ' + p.game + ' plays at ' + page + ', on the shelf (' + SITE + '/games), at ' + p.by + '\'s YES' + (p.here ? '' : '; sha256 ' + p.sha) + '. Its thread: spine:' + p.game + '-plug.');
  say('  live: ' + page);
}
/* one game's trouble is said in the log and tried again next run; only a beach that cannot be read at all fails the run */
let trouble = 0;
for (const p of toCheck) { try { await checkOne(p); } catch (e) { trouble++; say('  ' + p.game + ': ' + e.message); } }
if (KEY) for (const p of toList) { try { await listOne(p); } catch (e) { trouble++; say('  ' + p.game + ': ' + e.message); } }
say('plug-check: done' + (trouble ? ', ' + trouble + ' to try again next run' : ''));
