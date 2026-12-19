/**
 * /api/board — a game's board for today, read once for a crowd.
 *
 *   GET /api/board?game=<name>
 *       { game, title, page, room, law, board, ghost, ranked, day, date, source, top: [{ name, line, score, time, slot,
 *         at, tries, proof }], runs, players, recent: [{ slot, name, text, when, at, run }], pop: { players, runs, week,
 *         tables, tablesWeek, last }, since, read, asKept }
 *
 * The arcade's front door (/arcade) lists every game on the shelf with its top ten today. A game plugged in
 * (spine:game-arcade 1.1111114; the plug button/game.js in pscale-beach, its words ways:game-plug) keeps each
 * player's result in their own mirror <game>:<handle> at the day's address, so its board is THE FOLD: every
 * mirror of the family read once through the same path as /api/mirrors (mirrors.js, one copy a crowd shares),
 * each player's line at the day (or their best beneath it), sorted as the game's law says in its board line
 * ('board: FINISHED, lowest first, best per player'), cut at ten. Where no mirror holds a line at the day, the
 * game's ROOM is read instead, as Matthew's pages keep a run (game:ghost-wire 4 — {_: the time in words,
 * 1: '<name>, a visitor', 2: the address, 3: when, 5: the guest name a named phone played under before, 6: who
 * brought them, 7: the run, 8: which try}): the lines of today carrying a run, a Ghost Wire run's time read as
 * its law does (steps over sixty), a guest named as the name it later took (by 5), each player's best.
 *
 * THE FAMILY FOLDED is the one the law's room names (room: pool:<family>), never the name asked for, so a page of
 * another family's game keeps no board of its own: function:fotronic-3d, the 3D page of Fotronic, names
 * room: pool:fotronic, and ?game=fotronic-3d answers with fotronic's board, every rider's fotronic:<handle> at the day,
 * under the 3D page's own title and page (lane game.3, 1 Dec 2026, David: 'put a scoreboard on Photonic and Photonic
 * 3D'). A law naming no room keeps pool:<game>, and every other game's law names pool:<game> (22 game laws on the
 * beach that day, fotronic-3d the one other), so for them nothing changed.
 *
 * A LAW THAT KEEPS NO BOARD says so, 'board: none — …', and is answered as a game with no law is, 404, so the shelf
 * and the arcade say it keeps no board (lane delve.1, 10 Dec 2026: Football, Riposte and Delve, whose laws were founded
 * for their tickets, ways:tickets 2.17, while which board each keeps is David's to choose).
 *
 * No table of games stands here: the game's law (function:<game>, else game:<game> as Matthew's Arcade keeps
 * one) names its page, its room and its board line; a law with no board line is read by its SCORE LAW's
 * words ('fastest first' lowest first, 'most rats' highest first), a room line's score by its time or its
 * first number. A game whose room keeps runs but whose law does not stand yet (Bat Sky, 27 October 2026) is
 * answered unranked, ranked: false, its counts and its room only: the door shows it as listed and sends a
 * reader to its page for the ten. A name with neither a law nor a room of runs is no game's. A law with a line
 * 'ghost: none' keeps a game whose page rides no ghost and reads no ?ghost=<slot> (ways:game-plug 1.34), answered ghost:
 * false, so the door offers no ghost to race (Coil, at David's word, 24 Nov 2026, lane coil.2); any other law, true,
 * with ghostKind the line's first word where it has one: 'replay' is a round watched again rather than raced beside
 * (ways:game-plug 1.253; Tank and Warlock, 7 Dec 2026, lane game-scale.1).
 *
 * A GAME OF STOPS (ways:game-plug 1.122: its spine one deep, its stops at 1 to 9, each its own board): its law says so in a
 * line 'stops: 1 <name> · 2 <name> · …', and the door's one read is the board at its FIRST stop, answered with
 * stop: { at, name } and stops: [{ at, name }] beside the usual fields, day then being that stop's address, so a
 * player picks any stop on the game's own page and the door shows where everyone starts (The Genie's Scales, lane
 * bridge-factory.1, 29 Nov 2026, at David's 'I definitely need to be able to go through the different puzzles').
 *
 * HOW MUCH IT IS PLAYED rides every answer too (pop), from the same one read, so the arcade can sort its shelf by what is
 * hot and what is most played (lane arcade-sort.1, 19 Dec 2026, at David's word: 'list it according to how popular it is …
 * what's hot … or most recent'): players, everyone who ever kept a run; runs, every run kept; week, the players who
 * played in the seven days to now; last, when the last run was kept. A plugged game's are its family's mirrors, every
 * line its board word scores at any address, a mirror's touched stamp its player's latest play; a game whose mirrors
 * keep no run is counted from its room, as Matthew's pages keep one (field 7 a run, 3 its time, a guest as the name it
 * took); a time that is not one (Zero's room keeps other things in that field) is passed by. A game played live at a
 * table keeps no run: each table it opens stands on the index as liquid:pool:<room>:<table>, so tables counts them and
 * tablesWeek those touched in the seven days, from the same index read (mirrorsOf's tables), and last is the latest of a
 * run and a table. since is when the game's law first stood on the beach, else its room, the index's born stamp read
 * in the same pass (mirrorsOf's also), for the shelf's newest where a list line carries no stamp of its own. A law that
 * keeps no board is still counted: its 404 carries pop and since, so the shelf can place it.
 *
 * THE ROOM'S LAST LINES ride every answer (recent, the newest three, notes and runs alike), so the door
 * shows what people are saying about a game from the same one read (spine:game-arcade 1.11111168).
 * The day is the beach's clock's, turning at midnight UTC: the first eight digits of the sundial's ten, then
 * '00'. Nothing is re-run here: a time is as the mirror or the room keeps it, and the answer says so
 * (asKept); the honest board is the plug's, whose verify re-runs each proof on the maker's page.
 *
 * Vercel's CDN keeps the answer fifteen seconds and serves it a while longer while the next is read, so however
 * many open the door in a window, the beach answers one fold. Nothing is stored or written.
 */

import { mirrorsOf } from './mirrors.js';

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';

/* the sundial's day: year, season (1-4), month in season (1-3), week band (1-5), day in band (1-7), '00' */
function dayAddress(d) {
  const y = d.getUTCFullYear(), m0 = d.getUTCMonth(), dd = d.getUTCDate();
  return String(y) + (Math.floor(m0 / 3) + 1) + (m0 % 3 + 1) + (Math.floor((dd - 1) / 7) + 1) + ((dd - 1) % 7 + 1) + '00';
}
const dateWords = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

async function readBlock(name) {
  const r = await fetch(`${BEACH}?block=${encodeURIComponent(name)}`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`beach ${r.status}`);
  return r.json();
}
const voice = (v) => { while (v && typeof v === 'object') v = v._; return typeof v === 'string' ? v : ''; };
const nameOf = (s) => String(s || '').replace(/,\s*a (visitor|player)\s*$/i, '').trim();
const titleOf = (game) => game.split('-').map((w) => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');

/* ── the law, as the plug reads it (button/game.js parseLaw): lines found by their opening word ── */
/* a game of stops names them in its law: 'stops: 1 The first lantern · 2 The second lantern · …' (ways:game-plug 1.1221) */
export function stopsOf(text) {
  return String(text || '').split('·').map((x) => /^\s*([1-9])\b\s*(.*?)\s*$/.exec(x)).filter(Boolean).map((m) => ({ at: m[1], name: m[2] || 'stop ' + m[1] }));
}
export async function readLaw(game) {
  let block = await readBlock('function:' + game), name = 'function:' + game;
  if (!block || typeof block !== 'object') { block = await readBlock('game:' + game); name = 'game:' + game; }
  if (!block || typeof block !== 'object') return null;
  return parseLaw(block, name, game);
}
export function parseLaw(block, name, game) {
  const lines = [];
  (function walk(n) { if (typeof n === 'string') lines.push(n); else if (n && typeof n === 'object') Object.keys(n).forEach((k) => walk(n[k])); })(block);
  const find = (word) => { for (const l of lines) { const m = new RegExp('^\\s*' + word + '\\s*:\\s*(.+)$', 'i').exec(l); if (m) return m[1].trim(); } return ''; };
  const given = find('board'), b = given || scoreLawOrder(lines) || 'FINISHED, lowest first, best per player';
  const word = (/^([A-Za-z][A-Za-z0-9_-]*)/.exec(b) || [, 'FINISHED'])[1].toUpperCase();
  const room = (/^(pool:[a-z0-9][a-z0-9-]*)/i.exec(find('room')) || [, 'pool:' + game])[1].toLowerCase();
  const urls = (lines.join(' ').match(/https?:\/\/[^\s'")\]]+/g) || []).map((u) => u.replace(/[;,.]+$/, ''));
  const page = (/^(https?:\/\/\S+)/.exec(find('page')) || [, urls[0] || ''])[1];
  return { block: name, mode: find('mode'), room, page, board: { line: b, word, lowest: !/highest first/i.test(b), best: !/last per player/i.test(b), given: !!given }, ghost: !/^none\b/i.test(find('ghost')), ghostKind: (/^([a-z][a-z-]*)/i.exec(find('ghost')) || [, ''])[1].toLowerCase(), title: find('title') || titleOf(game), stops: stopsOf(find('stops')) };
}
/* a law that keeps no board line (Matthew's game:<name>) says its order in its SCORE LAW's board sentence:
 * 'The board is each player's best on a wire, fastest first' or '… most rats then fewest swings' — whichever
 * of the two kinds of word comes first there decides */
function scoreLawOrder(lines) {
  const law = lines.find((l) => /^\s*SCORE LAW\b/i.test(l));
  if (!law) return '';
  const s = (/the board is ([^.]*)/i.exec(law) || [, ''])[1];
  const low = s.search(/\b(fastest|quickest|lowest|least|fewest|shortest)\b/i), high = s.search(/\b(most|highest|longest|furthest)\b/i);
  if (low < 0 && high < 0) return '';
  const lowest = high < 0 || (low >= 0 && low < high);
  return (lowest ? 'FINISHED, lowest first' : 'SCORE, highest first') + ', best per player (as its score law reads)';
}

/* ── addresses in a mirror: the digits walked from the root, a zero stepping into the underscore, the floor's
 *    trailing zeros left off (2026414500 is 2 _ 2 6 4 1 4 5) ── */
function nodeAt(tree, addr) {
  const s = String(addr).replace(/0+$/, '');
  let n = tree;
  for (const d of s) n = n && typeof n === 'object' ? n[d === '0' ? '_' : d] : undefined;
  return n;
}
export function linesUnder(tree, addr) {
  const out = [], root = String(addr).replace(/0+$/, '');
  (function walk(node, path) {
    if (typeof node === 'string') { if (node.trim()) out.push({ at: path, line: node }); return; }
    if (!node || typeof node !== 'object') return;
    if (typeof node._ === 'string' && node._.trim()) out.push({ at: path, line: node._ });
    else if (node._ && typeof node._ === 'object') walk(node._, path);
    Object.keys(node).forEach((k) => { if (/^[1-9]$/.test(k)) walk(node[k], path + k); });
  })(nodeAt(tree, addr), root);
  return out;
}
const scoreOf = (line, word) => { const m = new RegExp('^\\s*' + word + '\\b\\s*(-?\\d+(?:\\.\\d+)?)', 'i').exec(line || ''); return m ? +m[1] : NaN; };
const proofOf = (line) => { const m = /proof\s+(pool:[a-z0-9][a-z0-9-]*)\s+(\d+)/i.exec(line || ''); return m ? { room: m[1], slot: m[2] } : null; };
const better = (a, b, lowest) => isNaN(b) || (lowest ? a < b : a > b);

/* ── the fold: each player's line at the day in their own mirror ── */
export function boardFromMirrors(fold, law, day) {
  const rows = [];
  let runs = 0;
  Object.keys(fold.mirrors || {}).forEach((h) => {
    const cands = linesUnder(fold.mirrors[h], day).map((x) => ({ name: h, line: x.line, at: x.at, score: scoreOf(x.line, law.board.word) })).filter((x) => !isNaN(x.score));
    if (!cands.length) return;
    runs += cands.length;
    const pick = law.board.best ? cands.reduce((a, b) => (better(b.score, a.score, law.board.lowest) ? b : a)) : cands[cands.length - 1];
    const p = proofOf(pick.line);
    rows.push({ name: pick.name, line: pick.line.replace(/\s*·\s*proof\s+pool:\S+\s+\d+\s*$/i, ''), score: pick.score, time: pick.score, at: (fold.touched || {})[h] || '', slot: p ? p.slot : '', proof: p ? p.room + ' ' + p.slot : '', tries: '' });
  });
  rows.sort((a, b) => (law.board.lowest ? a.score - b.score : b.score - a.score) || String(a.at).localeCompare(String(b.at)));
  return { top: rows.slice(0, 10), runs, players: rows.length };
}

/* ── the room, as Matthew's pages keep a run: every line with its slot, the digits walked from the root ── */
function roomLines(block) {
  const out = [];
  (function walk(node, path) {
    if (!node || typeof node !== 'object') return;
    if (typeof node['7'] === 'string' || typeof node['1'] === 'string') out.push({ slot: path.replace(/^0+/, '') || '0', node });
    Object.keys(node).forEach((k) => { if (k === '_' || /^[1-9]$/.test(k)) walk(node[k], path + (k === '_' ? '0' : k)); });
  })(block, '');
  return out;
}
/* the room's newest lines, notes and runs alike, as the door shows them */
export function recentOf(block, n = 3) {
  return roomLines(block || {}).map((x) => ({ slot: x.slot, name: nameOf(voice(x.node['1'])) || 'a visitor', text: voice(x.node._), when: voice(x.node['3']), at: voice(x.node['2']), run: typeof x.node['7'] === 'string' }))
    .filter((x) => x.text || x.run)
    .sort((a, b) => String(a.when).localeCompare(String(b.when)) || (+a.slot - +b.slot)).slice(-n).reverse();
}
const firstNumber = (line) => { const m = /(-?\d+(?:\.\d+)?)/.exec(line || ''); return m ? +m[1] : NaN; };
export function boardFromRoom(block, law, day) {
  const all = roomLines(block).filter((x) => voice(x.node['2']) === day && typeof x.node['7'] === 'string');
  const took = {};
  roomLines(block).forEach((x) => { const g = voice(x.node['5']), n = nameOf(voice(x.node['1'])); if (g && n) took[g] = n; });
  if (!law) {
    /* no law to rank by: only the day's counts, each run's maker counted once */
    const names = new Set(all.map((x) => { const w = nameOf(voice(x.node['1'])) || 'someone'; return took[w] || w; }));
    return { top: [], runs: all.length, players: names.size };
  }
  const runs = all.map((x) => {
    const gw = /^gw1\.(\d+)\.(\d+)\./.exec(x.node['7']);
    let score = NaN, line = voice(x.node._);
    if (gw) { if (gw[1] !== day) return null; score = Math.round(+gw[2] / 60 * 100) / 100; line = line || law.board.word + ' ' + score.toFixed(2) + 's'; }
    else { score = scoreOf(line, law.board.word); if (isNaN(score) && !law.board.given) score = firstNumber(line); }
    if (isNaN(score)) return null;
    const who = nameOf(voice(x.node['1'])) || 'someone';
    return { name: took[who] || who, line, score, time: score, slot: x.slot, at: voice(x.node['3']) || '', tries: voice(x.node['8']) || '', proof: law.room + ' ' + x.slot };
  }).filter(Boolean);
  const best = {};
  runs.forEach((r) => { if (!best[r.name] || (law.board.best ? better(r.score, best[r.name].score, law.board.lowest) : r.at > best[r.name].at)) best[r.name] = r; });
  const top = Object.values(best).sort((a, b) => (law.board.lowest ? a.score - b.score : b.score - a.score) || a.at.localeCompare(b.at)).slice(0, 10);
  return { top, runs: runs.length, players: Object.keys(best).length };
}

/* ── how much a game is played (pop), from the same one read: every player who ever kept a run, every run, the players
 *    of the seven days to now, and the last run's time; the mirrors where they keep runs, else the room ── */
const WEEK = 7 * 864e5;
export function popularityOf(fold, block, law, now = new Date()) {
  const from = now.getTime() - WEEK, word = law ? law.board.word : 'FINISHED', ever = new Set(), week = new Set();
  let runs = 0, last = '';
  Object.keys((fold && fold.mirrors) || {}).forEach((h) => {
    const n = linesUnder(fold.mirrors[h], '').filter((x) => !isNaN(scoreOf(x.line, word))).length;
    if (!n) return;
    runs += n; ever.add(h);
    const t = timeOf((fold.touched || {})[h]);
    if (t && Date.parse(t) >= from) week.add(h);
    if (t > last) last = t;
  });
  if (!ever.size && block && typeof block === 'object') {
    const took = {}, lines = roomLines(block);
    lines.forEach((x) => { const g = voice(x.node['5']), n = nameOf(voice(x.node['1'])); if (g && n) took[g] = n; });
    lines.filter((x) => typeof x.node['7'] === 'string').forEach((x) => {
      const w = nameOf(voice(x.node['1'])) || 'someone', who = took[w] || w, when = timeOf(voice(x.node['3']));
      runs++; ever.add(who);
      if (when && Date.parse(when) >= from) week.add(who);
      if (when > last) last = when;
    });
  }
  let tables = 0, tablesWeek = 0;
  Object.values((fold && fold.tables) || {}).forEach((t) => {
    tables++;
    const when = timeOf(t);
    if (when && Date.parse(when) >= from) tablesWeek++;
    if (when > last) last = when;
  });
  return { players: ever.size, runs, week: week.size, tables, tablesWeek, last };
}
/* a time as the beach writes one (2026-12-19T14:47:29.000Z), else nothing, so a field that holds something else is passed by */
const timeOf = (s) => (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(String(s || '')) && !isNaN(Date.parse(s)) ? new Date(Date.parse(s)).toISOString() : '');

/* the family whose mirrors keep a game's results: the one its law's room names, pool:<family>, else the game's own */
export const familyOf = (law, game) => ((law && /^pool:([a-z0-9][a-z0-9-]*)$/.exec(law.room)) || [, game])[1];

export async function boardOf(game, now = new Date()) {
  const law = await readLaw(game);
  if (law && law.board.given && /^none\b/i.test(law.board.line)) {   // its law keeps no board: answered 404, still counted for the shelf
    let fold = null, block = null;
    try { fold = await mirrorsOf(familyOf(law, game), [law.block, law.room], 'liquid:' + law.room + ':'); } catch { fold = null; }
    try { block = await readBlock(law.room); } catch { block = null; }
    return { game, none: true, pop: popularityOf(fold, block, law, now), since: (fold && fold.bornOf && (fold.bornOf[law.block] || fold.bornOf[law.room])) || '' };
  }
  const stops = law && law.stops && law.stops.length ? law.stops : null;
  const day = stops ? stops[0].at : dayAddress(now), room = law ? law.room : 'pool:' + game;
  if (!law) {
    /* a room of runs whose law does not stand yet: its counts and its lines, never an order */
    const block = await readBlock(room);
    if (!block || typeof block !== 'object' || !roomLines(block).some((x) => typeof x.node['7'] === 'string')) return null;
    return { game, title: titleOf(game), page: '', room, law: null, board: '', ranked: false, day, date: dateWords(now), source: 'room', ...boardFromRoom(block, null, day), recent: recentOf(block), pop: popularityOf(null, block, null, now), since: '', read: now.toISOString(), asKept: true };
  }
  let fold = null;
  try { fold = await mirrorsOf(familyOf(law, game), [law.block, law.room], 'liquid:' + law.room + ':'); } catch { fold = null; }
  let b = fold && Object.keys(fold.mirrors || {}).length ? boardFromMirrors(fold, law, day) : { top: [], runs: 0, players: 0 };
  let source = 'mirrors', block = null;
  try { block = await readBlock(law.room); } catch { block = null; }
  if (!b.top.length) {
    b = block ? boardFromRoom(block, law, day) : b;
    source = 'room';
  }
  return { game, title: law.title, page: law.page, room: law.room, law: law.block, board: law.board.line, ghost: law.ghost, ...(law.ghost && law.ghostKind ? { ghostKind: law.ghostKind } : {}), ranked: true, day, date: dateWords(now), source, ...(stops ? { stop: stops[0], stops } : {}), ...b, recent: recentOf(block),
    pop: popularityOf(fold, block, law, now), since: (fold && fold.bornOf && (fold.bornOf[law.block] || fold.bornOf[law.room])) || '', read: now.toISOString(), asKept: true };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  const q = req.query || {}, given = String(q.game || ''), game = given.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(game)) return res.status(400).json({ error: 'not a game name' });
  /* one address per game, so the CDN's copy is the one every phone gets */
  if (given !== game || Object.keys(q).some((k) => k !== 'game')) { res.setHeader('Location', '/api/board?game=' + game); return res.status(308).end(); }
  try {
    const b = await boardOf(game);
    if (b && b.none) {
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15, stale-while-revalidate=45');
      return res.status(404).json({ error: game + ' keeps no board: its law says board: none', none: true, pop: b.pop, since: b.since });
    }
    if (!b) return res.status(404).json({ error: 'no law for ' + game + ' stands on the beach (neither function:' + game + ' nor game:' + game + '), and no room of runs (pool:' + game + ')' });
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15, stale-while-revalidate=45');
    return res.status(200).json(b);
  } catch (e) {
    return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
  }
}
