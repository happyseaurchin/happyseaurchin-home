#!/usr/bin/env node
/* check-group-lists.mjs — a game's shared list of groups, on the beach's own handler: at any length, and never two groups on
 * one line (27 Dec 2026, lane group-lists.1; keel's fault at pool:weft 1352).
 *
 * Five scripts each keep a list on the beach, one line a group: games/patchwork.js (the tiles of a world), games/crossing.js
 * (Delve's places being played), games/teams.js (teams looking for a game), games/census.js (the flock world's count) and
 * Peloton's road (scripts/peloton-together.js, read here from the page it is built into).
 *
 * The real handler (a pscale-beach checkout, `npm install` run in it) runs inside this process over a store in memory, with
 * a clock the check moves; fetch is answered by it alone and every other address is refused, so nothing reaches the live
 * beach. A line is judged by asking the beach what stands at an address, never by a walk of this check's own.
 *
 * ANY LENGTH. When a list's nine places are full the beach moves the whole of it one level down, beneath the underscore, and
 * until 27 December 2026 three of the five never looked there, so the first nine groups vanished as the tenth came. For lists
 * of 9, 10, 40 and 100 groups (one nesting at the tenth, a second at the ninety-first), in each script:
 *   - every group is seen, each with the address the beach itself reads its line at;
 *   - a group's update lands on its own line, though the list was nested under it since it joined;
 *   - another phone of the group takes up the same line, and adds none;
 *   - a group that leaves, on either side of the tenth, blanks its own line and touches no other;
 *   - the next to come take the blank lines, wherever they stand, before the list grows; its law is never written over.
 * Then lists of nine or fewer, two thousand made at random, read as the old walk read them; and a law with branches of its
 * own, there from the start or given later, is never taken for a line.
 *
 * ONE LINE A GROUP. A line gone silent is anybody's to take, and until the same day a phone that slept wrote on to the
 * address it remembered, over whoever had taken it, as did two groups who had taken one free line in the same moment; from
 * then on each wiped the other's line for as long as both played. Here each phone has a clock and a line of its own to the
 * beach, slow or lost as the check says, and may sleep with a word half sent:
 *   - a phone asleep while a newcomer takes its line; two, five and twelve groups come at once to one free line, and twelve to
 *     nine; a word sent before a sleep that lands after it; a phone that wakes and leaves at once; one that leaves as it
 *     arrives; a group whose host changes and whose first phone leaves late;
 *   - and storms: groups coming, sleeping, losing words, changing hosts and leaving at random. When all are awake again,
 *     every group is seen, each on a line of its own, at every second of the minute that follows.
 *
 * A PLACE LEFT. Beside its list games/crossing.js keeps each place as its last player left it, for whoever comes next (Delve's
 * keeps); the beach refused every one until the same day. Here one is left, found as it stood, and after an hour begins again.
 *
 *   BEACH_DIR=<a pscale-beach checkout> node scripts/check-group-lists.mjs
 *   … --was            puts the old walk back into the three scripts first, to show what the first half catches
 *   … --from <folder>  reads the scripts from another folder (an older checkout's), to show what the second half catches
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH_DIR = resolve(process.env.BEACH_DIR || join(ROOT, '..', 'pscale-beach'));
if (!existsSync(join(BEACH_DIR, 'api', 'pscale-beach.js'))) { console.error('no pscale-beach checkout at ' + BEACH_DIR + ' (set BEACH_DIR)'); process.exit(2); }
const WAS = process.argv.includes('--was');
const STORMS = +(process.env.STORMS || 20);
const FROM = process.argv.includes('--from') ? resolve(process.argv[process.argv.indexOf('--from') + 1]) : ROOT;

let passed = 0, failed = 0;
const ok = (label, cond, detail) => { if (cond) { passed++; console.log('  ✓ ' + label); } else { failed++; console.log('  ✗ ' + label + (detail === undefined ? '' : ' — ' + String(detail).slice(0, 400))); } return !!cond; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ── a clock the check moves, for the beach and the scripts alike ──
const RealDate = Date; let ahead = 0, still = 0;   // still: the hour stopped, moving only as the check moves it
globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super((still || RealDate.now()) + ahead); } static now() { return (still || RealDate.now()) + ahead; } };
const later = (ms) => { ahead += ms; };

// ── the beach: the real handler over a store of its own, and nothing else to reach ──
const HOST = 'beach.happyseaurchin.com', WIRE = 'https://' + HOST + '/.well-known/pscale-beach';
process.env.KV_REST_API_URL = 'https://local.invalid'; process.env.KV_REST_API_TOKEN = 'local'; process.env.BEACH_ORIGIN = HOST;
const { default: handler, __setRedis } = await import(pathToFileURL(join(BEACH_DIR, 'api', 'pscale-beach.js')));
const { FileRedis } = await import(pathToFileURL(join(BEACH_DIR, 'scripts', 'file-redis.mjs')));
const { zeroFreePath, floorDepth } = await import(pathToFileURL(join(BEACH_DIR, 'api', 'floor.js')));
const kept = new Map();   // the store: the beach's own stand-in for it, held in memory
__setRedis(Object.assign(new FileRedis(''), {
  get: async (k) => (kept.has(k) ? JSON.parse(kept.get(k)) : null),
  set: async (k, v, o) => { if (o && o.nx && kept.has(k)) return null; kept.set(k, JSON.stringify(v)); return 'OK'; },
  del: async (...ks) => ks.flat().filter((k) => kept.delete(k)).length,
  strlen: async (k) => (kept.has(k) ? Buffer.byteLength(kept.get(k)) : 0),
}));
let inflight = 0, wrote = [];
const added = {};   // how many lines each list has been given, as the beach's own appends count them
const answer = async (url, init = {}) => {
  const u = new URL(String(url));
  if (u.origin + u.pathname !== WIRE) throw new Error('this check reaches its own beach alone, never ' + u);
  const method = init.method || 'GET', body = init.body ? JSON.parse(init.body) : {}, heads = {};
  let status = 200, said = null;
  const res = { setHeader: (k, v) => { heads[k.toLowerCase()] = String(v); }, status(c) { status = c; return res; }, json(o) { said = JSON.stringify(o); }, end() {} };
  inflight++;
  try { await handler({ method, query: Object.fromEntries(u.searchParams), body, headers: { host: HOST }, url: u.pathname + u.search }, res); } finally { inflight--; }
  const told = said == null ? null : JSON.parse(said);
  if (method === 'POST') wrote.push({ block: body.block, at: body.append ? String(told && told.slot) : body.spindle, status });
  if (body.append && status === 200) added[body.block] = (added[body.block] || 0) + 1;
  return { ok: status >= 200 && status < 300, status, headers: { get: (k) => heads[k.toLowerCase()] ?? null }, json: async () => JSON.parse(said) };
};
globalThis.fetch = answer;
const quiet = async () => { for (let calm = 0; calm < 3;) { await new Promise((r) => setImmediate(r)); calm = inflight ? 0 : calm + 1; } };
const block = async (name) => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(name)); return r.status === 404 ? null : r.json(); };
const standsAt = async (name, address) => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(name) + '&spindle=' + address); return r.ok ? r.json() : null; };
const found = async (name, content) => { const r = await fetch(WIRE, { method: 'POST', body: JSON.stringify({ block: name, content }) }); if (!r.ok) throw new Error('founding ' + name + ': ' + r.status); };
const lawOf = (b) => { let n = b; while (n && typeof n === 'object') n = n._; return n; };
/* the nth address an append is given: 1 to 9, then 11 to 99 with no 0 in it, then 111 … */
const nth = (n) => { let d = 1, k = n - 1; while (k >= 9 ** d) { k -= 9 ** d; d++; } return zeroFreePath(k, d); };

// ── the five scripts, a fresh copy for each phone, each phone with its own way to the beach ──
const FILES = { patchwork: 'games/patchwork.js', crossing: 'games/crossing.js', teams: 'games/teams.js', census: 'games/census.js', peloton: 'games/peloton/game.html' };
const THREE = ['patchwork', 'crossing', 'teams'], stop = (words) => { console.error(words); process.exit(2); };
const WALK = /  function slots\(b\) \{\n[\s\S]*?\n  \}\n/, KEPT = /  function kept\(name, own\) \{\n[\s\S]*?\n  \}\n/;
const OLD = `  function slots(b) {
    var out = [];
    (function walk(node, path) {
      if (!node || typeof node !== 'object') return;
      Object.keys(node).forEach(function (k) {
        if (!/^[1-9]$/.test(k)) return;
        var s = node[k], at = path + k;
        if (s && typeof s === 'object' && typeof s['3'] === 'string' && (typeof s['1'] === 'string' || s._ === '')) out.push({ slot: at, e: s });
        else if (s && typeof s === 'object') walk(s, at);
      });
    })(b, '');
    return out;
  }
`;
const NOW = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, readFileSync(join(FROM, f), 'utf8')]));
for (const k of THREE) if (!WALK.test(NOW[k])) stop(FILES[k] + ' has no slots(b) where this check looks for it');
const BEFORE = Object.fromEntries(THREE.map((k) => [k, NOW[k].replace(WALK, () => OLD)]));
const phone = (which, net = answer, src = WAS && BEFORE[which] ? BEFORE : NOW) => { const m = { exports: {} }, w = {}; new Function('module', 'window', 'fetch', src[which])(m, w, net); return which === 'census' ? w.FlockCensus : m.exports; };
/* Peloton's road is a part of its page: from the beach it reaches to the keeper of its line, with the little it leans on */
const ROAD = (() => {
  const s = NOW.peloton, a = s.indexOf('  const WBEACH = '), b = s.indexOf('  /* ---------- in the group: its host starts each stage'), sets = /  const WL = \{[^\n]*\};\n/.exec(s);
  return a > 0 && b > a && sets ? sets[0] + s.slice(a, b) : stop(FILES.peloton + ' has no register where this check looks for it');
})();
const road = (name, net, riders) => new Function('window', 'fetch', 'lobby', 'E', 'kindOf', 'clean',
  ROAD.replace("REG: 'bunches:peloton'", 'REG: ' + JSON.stringify(name)) + "\nreturn { WD, keepReg, blankReg, readReg, at: () => (typeof ownLine === 'undefined' ? WD.slot : ownLine ? ownLine.slot() : '') };")(
  {}, net, { joined: () => true, players: () => riders().map((name) => ({ name })) }, { STAGES: { flat: { name: 'River road' } } }, () => 'flat', String);

/* each script the same way: a group joins, says again, is there (what its game asks of the keeper every second), leaves; and
   its list is read. every and fresh are the script's own: how often a line is written, and how long until it is silent */
const who = (i) => 'Ann' + i + ', Bob' + i;
const LISTS = {
  patchwork: (game) => {
    const room = (i) => 'pool:' + game + ':g' + i, info = (i, say) => ({ room: room(i), players: 2, names: who(i), state: say, words: who(i) + ' · ' + say });
    return {
      name: 'patchwork:' + game, every: 15000, fresh: 45000, room,
      arrive: (i, net) => { const k = phone('patchwork', net).keeper(game); return { join: () => k.claim(info(i, 'waiting')), say: (w) => { k.put(info(i, w)); return quiet(); }, here: (w) => k.put(info(i, w)), leave: () => k.leave(), at: () => k.slot(), tile: () => k.tile() }; },
      read: async () => (await phone('patchwork').read(game)).groups.map((g) => ({ room: g.room, at: g.slot, state: g.state, tile: g.tile })),
    };
  },
  crossing: (game) => {
    const place = (i) => 'x' + (i % 11) + 'y-' + Math.floor(i / 11), room = (i) => 'pool:' + game + ':' + place(i), info = (i, say) => ({ room: room(i), players: 2, names: who(i), state: say });
    return {
      name: 'patchwork:' + game, every: 15000, fresh: 45000, room,
      arrive: (i, net) => {
        const r = phone('crossing', net).register(game); let at = '', begun = false;
        const keep = async (o) => { wrote = []; await r.keep(place(i), o); at = wrote.length ? wrote[wrote.length - 1].at : at; };
        return { join: () => keep(info(i, 'waiting')), say: (w) => keep(info(i, w)), here: (w) => { r.keep(place(i), { ...info(i, w), now: !begun }); begun = true; }, leave: () => r.leave(), at: () => at };
      },
      read: async () => (await phone('crossing').register(game).read()).map((l) => ({ room: l.room, at: l.slot, state: l.state })),
    };
  },
  teams: (game) => {
    const room = (i) => 'pool:' + game + ':calm-crane-' + i, info = (i, say) => ({ room: room(i), code: 'calm-crane-' + i, team: 'Cranes ' + i, players: 2, names: who(i), state: 'looking', echo: say });
    return {
      name: 'teams:' + game, every: 15000, fresh: 45000, room,
      arrive: (i, net) => { const k = phone('teams', net).keeper(game); return { join: () => k.put(info(i, 'waiting')), say: (w) => k.put(info(i, w)), here: (w) => k.put(info(i, w)), leave: () => k.leave(), at: () => k.slot() }; },
      read: async () => (await phone('teams').read(game)).teams.map((t) => ({ room: t.room, at: t.slot, state: t.echo })),
    };
  },
  census: (game) => {
    const W = { side: 1, addrOf: () => game, addrAt: () => game }, room = (i) => 'pool:migration:' + i, info = (i, say) => ({ W, room: room(i), day: '2026-12-27', x: i, y: -i, heading: 45, flying: 9 + i, names: ['Ann' + i, say] });
    return {
      name: 'census:flock-world:' + game, every: 30000, fresh: 90000, room,
      arrive: (i, net) => { const k = phone('census', net).keeper(), put = (w) => { k.put(info(i, w)); return quiet(); }; return { join: () => put('waiting'), say: put, here: (w) => k.put(info(i, w)), leave: () => k.leave(), at: () => k.slot }; },
      read: async () => (await phone('census').read(W)).map((l) => ({ room: l.name, at: l.slot, state: l.names[1] })),
    };
  },
  peloton: (game) => {
    const name = 'bunches:' + game, room = (i) => 'pool:peloton:road-' + i;
    return {
      name, every: 10000, fresh: 45000, room,
      arrive: (i, net = answer) => {
        let say = 'waiting'; const R = road(name, net, () => ['Ann' + i, say]);
        Object.assign(R.WD, { on: true, host: true, code: 'road-' + i, stage: 1 + (i % 4), nextAt: 1.8e12 });
        const keep = (w) => { say = w; R.keepReg(); return quiet(); };
        return { join: () => keep('waiting'), say: keep, here: (w) => { say = w; R.keepReg(); }, leave: () => R.blankReg(), at: () => R.at() };
      },
      read: async () => (await road(name, answer, () => []).readReg()).map((g) => ({ room: 'pool:peloton:' + g.code, at: g.slot, state: g.names.split(', ')[1] })),
    };
  },
};

const LAW = 'THE LIST of a game that is only this check: one line a group, its law here at the underscore.';
const run = async (which, N) => {
  console.log('\n' + FILES[which] + ', ' + N + ' groups');
  const L = LISTS[which]('rig-' + which + '-' + N), all = Array.from({ length: N }, (_, i) => i + 1);
  const lines = async () => { const o = {}; for (let n = 1; n <= added[L.name]; n++) o[nth(n)] = await standsAt(L.name, nth(n)); return o; };
  await found(L.name, { _: LAW });
  const groups = {};
  for (const i of all) { groups[i] = L.arrive(i); await groups[i].join(); }

  let seen = await L.read();
  const rooms = new Set(seen.map((g) => g.room));
  ok('all ' + N + ' seen, each once', seen.length === N && rooms.size === N && all.every((i) => rooms.has(L.room(i))), rooms.size + ' of ' + N + ' seen, ' + all.filter((i) => !rooms.has(L.room(i))).length + ' missing: groups ' + all.filter((i) => !rooms.has(L.room(i))).slice(0, 12).join(', '));
  let stands = await lines();
  ok('each at the address the beach reads its line at', seen.every((g) => stands[g.at] && stands[g.at]['1'] === g.room) && seen.every((g) => groups[all.find((i) => L.room(i) === g.room)].at() === g.at), JSON.stringify(seen.filter((g) => !stands[g.at] || stands[g.at]['1'] !== g.room).slice(0, 3)));
  if (which === 'patchwork') ok('no two on one tile', new Set(seen.map((g) => g.tile)).size === seen.length && seen.length === N, new Set(all.map((i) => groups[i].tile())).size + ' tiles for ' + N + ' groups');

  later(L.every + 1000);
  const homes = Object.fromEntries(all.map((i) => [i, Object.keys(stands).find((a) => stands[a] && stands[a]['1'] === L.room(i))]));
  for (const i of all) await groups[i].say('round two of ' + i);
  stands = await lines();
  ok('every update on its own line, none added', all.every((i) => stands[homes[i]] && stands[homes[i]]['1'] === L.room(i) && JSON.stringify(stands[homes[i]]).includes('round two of ' + i + '"')) && added[L.name] === N, all.filter((i) => !stands[homes[i]] || stands[homes[i]]['1'] !== L.room(i)).slice(0, 9).join(', ') + '; ' + added[L.name] + ' lines');

  later(L.every + 1000);
  const heirs = {}; for (const i of all) { heirs[i] = L.arrive(i); await heirs[i].join(); }
  stands = await lines();
  ok('another phone of each group takes up its line, none added', all.every((i) => heirs[i].at() === homes[i] && stands[homes[i]]['1'] === L.room(i)) && added[L.name] === N, all.filter((i) => heirs[i].at() !== homes[i]).length + ' took another line; ' + added[L.name] + ' lines for ' + N + ' groups');

  const go = [...new Set([1, 5, 9, 10, 11, Math.ceil(N / 2), N])].filter((i) => i <= N), was = stands;
  for (const i of go) await heirs[i].leave();
  stands = await lines();
  const blank = go.map((i) => homes[i]), moved = Object.keys(stands).filter((a) => !same(stands[a], was[a]));
  ok('groups ' + go.join(', ') + ' leave: their own lines blank, no other touched', blank.every((a) => stands[a] && stands[a]._ === '') && same([...moved].sort(), [...blank].sort()), 'changed at ' + moved.join(', ') + ' for lines ' + blank.join(', '));
  seen = await L.read();
  ok((N - go.length) + ' still seen', seen.length === N - go.length && go.every((i) => !seen.some((g) => g.room === L.room(i))), seen.length + ' seen');

  const come = go.map((_, k) => N + 1 + k);
  for (const i of come) { groups[i] = L.arrive(i); await groups[i].join(); }
  seen = await L.read(); stands = await lines();
  ok(come.length + ' more come: the blank lines taken, the list no longer than it was', seen.length === N && come.every((i) => blank.includes(groups[i].at()) && stands[groups[i].at()]['1'] === L.room(i)) && added[L.name] === N, seen.length + ' seen, at ' + come.map((i) => groups[i].at()).join(', ') + '; ' + added[L.name] + ' lines');
  ok('its law stands', lawOf(await block(L.name)) === LAW);
};
for (const which of Object.keys(LISTS)) for (const N of [9, 10, 40, 100]) await run(which, N);

// ── nine or fewer: read as they were, whatever stands in them ──
console.log('\nlists of nine or fewer');
{
  let seed = 27122026; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  const at = (ms) => new Date(Date.now() - ms).toISOString(), odd = { patchwork: 0, crossing: 0, teams: 0 }, read = { patchwork: 0, crossing: 0, teams: 0 };
  const reads = { patchwork: async (P) => P.groupsOf(await block('patchwork:few')), teams: async (T) => T.teamsOf(await block('patchwork:few')), crossing: async (X) => X.register('few').read() };
  const settled = (list) => list.map(({ age, ...rest }) => rest);
  for (let round = 0; round < 2000; round++) {
    const b = { _: LAW };
    for (let d = 1, n = rnd(10); d <= n; d++) {
      const kind = rnd(8), t = at(kind === 0 ? 46000 + rnd(9e6) : rnd(40000));
      b[d] = kind === 1 ? { _: '', 1: 'pool:few:g' + d, 3: t } : kind === 2 ? { _: '', 3: t } : kind === 3 ? 'words alone' : { _: 'g' + d, 1: 'pool:few:x' + rnd(4) + 'y' + d, 2: rnd(2) ? String(rnd(12)) : 'x' + rnd(4) + 'y' + d, 3: t, 4: String(rnd(6)), 5: who(d), 6: t, 7: 'calm-crane-' + d };
    }
    await fetch(WIRE, { method: 'POST', body: JSON.stringify({ block: 'patchwork:few', content: b, confirm: true }) });
    for (const which of Object.keys(reads)) {
      const a = settled(await reads[which](phone(which, answer, BEFORE))), c = settled(await reads[which](phone(which)));
      read[which] += c.length; if (!same(a, c)) odd[which]++;
    }
  }
  for (const which of Object.keys(reads)) ok(FILES[which] + ': 2,000 lists, ' + read[which] + ' groups read as before', !odd[which], odd[which] + ' lists read otherwise');
}

// ── a law with branches of its own is never taken for a line ──
console.log('\na list whose law has branches');
{
  const laws = [
    { _: LAW, 1: 'one line a group', 2: 'its tile', 3: 'March 3', 4: 'its players' },                                       // the law itself in a line's shape, but for the time
    { _: LAW, 1: 'one line a group', 2: { _: 'what a line carries', 1: 'its room', 2: 'its tile', 3: 'when' }, 4: 'open' },   // and a branch of it
  ], law = laws[1];
  for (const which of Object.keys(LISTS)) for (const [n, l] of laws.entries()) {
    const L = LISTS[which]('branched-' + which + '-' + n), here = {};
    await found(L.name, { _: l });
    for (let i = 1; i <= 12; i++) { here[i] = L.arrive(i); await here[i].join(); }
    for (const i of [2, 11]) await here[i].leave();
    for (const i of [13, 14]) { here[i] = L.arrive(i); await here[i].join(); }
    const seen = await L.read(), stands = (await block(L.name))._;
    ok(FILES[which] + (n ? ': a branch' : ': the law') + ' shaped like a line; 12 come, 2 go, 2 more come: 12 seen on 12 lines, the law as it was', seen.length === 12 && added[L.name] === 12 && same(stands, l), seen.length + ' seen on ' + added[L.name] + ' lines; the law ' + (same(stands, l) ? 'stands' : 'written over'));
  }
  /* branches given to a law whose lines already stand put those lines a level above the list's depth: 1 is 10 from then */
  for (const which of Object.keys(LISTS)) {
    const L = LISTS[which]('revoiced-' + which), here = {};
    await found(L.name, { _: LAW });
    for (let i = 1; i <= 3; i++) { here[i] = L.arrive(i); await here[i].join(); }
    await fetch(WIRE, { method: 'POST', body: JSON.stringify({ block: L.name, spindle: '0', content: law }) });
    const seen = await L.read(), stands = {}; for (const g of seen) stands[g.at] = await standsAt(L.name, g.at);
    ok(FILES[which] + ': branches given to it later, 3 still seen, each where the beach reads it', seen.length === 3 && seen.every((g) => stands[g.at] && stands[g.at]['1'] === g.room), JSON.stringify(seen.map((g) => [g.at, g.room, stands[g.at] && stands[g.at]['1']])));
  }
}

// ── one line a group: time that moves only as the check says, and phones that are slow, lose a word, or sleep ──
let due = [], order = 0;
const after = (ms, run) => { due.push({ at: Date.now() + ms, n: ++order, run }); };
const pass = async (ms) => {   // time goes by, and what falls due in it happens in its turn
  await quiet(); const end = Date.now() + ms;
  for (;;) {
    let k = -1; due.forEach((d, i) => { if (k < 0 || d.at < due[k].at || (d.at === due[k].at && d.n < due[k].n)) k = i; });
    if (k < 0 || due[k].at > end) break;
    const [d] = due.splice(k, 1); if (d.at > Date.now()) later(d.at - Date.now());
    d.run(); await quiet();
  }
  if (end > Date.now()) later(end - Date.now());
};
/* a phone that keeps its group's line: its game asks the keeper every second it is awake; every word to the beach and back
   takes its time; a word not yet gone when the phone falls asleep goes when it wakes, and an answer is heard then too */
const handset = (L, i, net = {}) => {
  const lag = net.lag || (() => 60), lose = net.lose || (() => false), P = { i, on: false, asleep: false, say: 'here', going: '' };
  let stuck = [];
  const awake = (run) => { if (P.asleep) stuck.push(run); else run(); };
  const send = (url, init) => new Promise((yes, no) => {
    P.going = (init && init.method) || 'GET';
    after(lag(), () => awake(() => {
      P.going = '';
      if (lose()) return after(lag(), () => awake(() => no(new Error('never got there'))));
      answer(url, init).then((r) => { const lost = lose(); after(lag(), () => awake(() => (lost ? no(new Error('no answer heard')) : yes(r)))); }, no);
    }));
  });
  const g = L.arrive(i, send);
  const second = () => { if (!P.on) return; if (!P.asleep) g.here(P.say); after(1000, second); };
  P.come = () => { P.on = true; second(); };
  P.drop = () => { P.on = false; };                       // no longer the one that keeps the line, and says nothing about it
  P.go = () => { P.on = false; return g.leave(); };
  P.sleep = () => { P.asleep = true; };
  P.wake = () => { P.asleep = false; for (const run of stuck.splice(0)) run(); };
  return P;
};
/* what is wrong with the list, if these groups and no others should be on it, each on a line of its own, as the beach has it */
const wrong = async (L, groups) => {
  const seen = await L.read(), out = [];
  for (const i of groups) {
    const g = seen.filter((x) => x.room === L.room(i)); if (g.length !== 1) { out.push('group ' + i + ' not there'); continue; }
    const e = await standsAt(L.name, g[0].at); if (!e || e['1'] !== L.room(i)) out.push('group ' + i + ' on another’s line');
  }
  for (const g of seen) if (!groups.some((i) => L.room(i) === g.room)) out.push(g.room + ' still there');
  if (new Set(seen.map((g) => g.at)).size !== seen.length) out.push('two on one line');
  if (seen.some((g) => g.tile >= 0) && new Set(seen.map((g) => g.tile)).size !== seen.length) out.push('two on one tile');
  return out;
};
const steady = async (L, groups, ms) => { for (let t = 0; t <= ms; t += 1000) { const out = await wrong(L, groups); if (out.length) return 'after ' + t / 1000 + ' s: ' + out.join('; '); await pass(1000); } return ''; };

const meet = async (which) => {
  console.log('\n' + FILES[which] + ', one line a group');
  const at = async (label) => { due = []; const L = LISTS[which]('meet-' + which + '-' + label); await found(L.name, { _: LAW }); return L; };
  {
    let lost = 0; const L = await at('asleep'), P = [1, 2, 3, 4].map((i) => handset(L, i, i === 2 ? { lose: () => lost-- > 0 } : {}));
    for (const p of P.slice(0, 3)) { p.come(); await pass(2000); }
    await pass(20000); P[1].sleep(); await pass(L.fresh + 10000);
    P[3].come(); await pass(8000);
    const taken = (await L.read()).find((g) => g.room === L.room(4));
    lost = 1; P[1].wake(); let off = 0;   // and its first look on waking never gets there
    for (let t = 0; t < 60; t++) { await pass(1000); if (!(await L.read()).some((g) => g.room === L.room(4))) off++; }
    const bad = await steady(L, [1, 2, 3, 4], L.every * 2), end = (await L.read()).find((g) => g.room === L.room(4));
    ok('a phone sleeps, a newcomer takes its line, it wakes: the newcomer never off the list, both there from then on', taken && taken.at === '2' && !off && !bad, 'the newcomer gone for ' + off + ' of 60 seconds; ' + bad);
    if (taken && taken.tile >= 0) ok('and the newcomer’s tile is its own still', end && end.tile === taken.tile, JSON.stringify([taken.tile, end && end.tile]));
  }
  for (const [n, free] of [[2, 1], [5, 1], [12, 1], [12, 9]]) {
    const L = await at('once-' + n + '-' + free), first = Array.from({ length: free }, (_, k) => handset(L, 90 + k)), P = Array.from({ length: n }, (_, k) => handset(L, k + 1)), all = P.map((p) => p.i);
    for (const p of first) { p.come(); await pass(500); } await pass(5000); for (const p of first) { p.go(); await pass(500); } await pass(5000);
    for (const p of P) p.come();   // all in one moment, the same free lines before them
    await pass(9000);
    const bad = await steady(L, all, L.every * 3);
    ok(n + ' groups come in one moment, ' + (free > 1 ? free + ' lines' : 'one line') + ' free: within nine seconds each on its own', !bad && added[L.name] === free + n - 1, bad + '; ' + added[L.name] + ' lines');
  }
  {
    const L = await at('oldest'), P = [1, 2, 3, 4].map((i) => handset(L, i));
    for (const p of P.slice(0, 3)) { p.come(); await pass(1000); }
    await pass(5000); P[1].go(); await pass(9000); P[0].go(); await pass(9000);
    P[3].come(); await pass(5000);
    const seen = await L.read();
    ok('of two free lines the one free the longest is taken', seen.length === 2 && seen.some((g) => g.room === L.room(4) && g.at === '2'), JSON.stringify(seen.map((g) => [g.room, g.at])));
  }
  {
    const L = await at('late'), a = handset(L, 1), b = handset(L, 2);
    a.come(); await pass(8000); while (a.going !== 'POST') await pass(20);   // its next word on its way out
    a.sleep(); await pass(L.fresh + 10000); b.come(); await pass(8000);
    const taken = (await L.read()).find((g) => g.room === L.room(2));
    a.wake(); await pass(L.every + 5000);
    const bad = await steady(L, [1, 2], L.every * 2);
    ok('a word half sent before a sleep lands on a line that is another’s by then: both there within one round', taken && taken.at === '1' && !bad, (taken ? 'taken at ' + taken.at : 'not taken') + '; ' + bad);
  }
  {
    const L = await at('gone'), a = handset(L, 1), b = handset(L, 2);
    a.come(); await pass(20000); a.sleep(); await pass(L.fresh + 10000); b.come(); await pass(8000);
    a.wake(); a.go(); await pass(300);
    const bad = await steady(L, [2], L.every * 2);
    ok('a phone wakes and leaves at once, its line another’s by then: that one stands untouched', !bad, bad);
  }
  {
    const L = await at('brief'), a = handset(L, 1), b = handset(L, 2), c = handset(L, 3);
    b.come(); await pass(5000);
    a.come(); while (a.going !== 'POST') await pass(20); a.go(); await pass(3000);
    c.come(); await pass(20); c.go(); let shown = 0; for (let t = 0; t < 30; t++) { await pass(100); if ((await L.read()).some((g) => g.room === L.room(3))) shown++; }
    const bad = await steady(L, [2], L.every * 2);
    ok('a group leaves as its first line is on its way, another as it first looks: neither stands there after, and that one never did', !bad && !shown, bad + (shown ? '; it stood there after leaving' : ''));
  }
  {
    const L = await at('heir'), a = handset(L, 1), b = handset(L, 1), c = handset(L, 2); b.say = 'one fewer';
    a.come(); c.come(); await pass(20000); a.drop(); b.come(); await pass(5000);
    a.go(); await pass(300);
    const bad = await steady(L, [1, 2], L.every * 2);
    ok('a group’s next phone keeps its line, and the first leaves late: the line stands', !bad && added[L.name] === 2, bad + '; ' + added[L.name] + ' lines');
  }
};

/* a storm: some minutes of groups coming, sleeping, losing words, handing on and leaving, all by the one number, new groups
   coming all the while to whatever line looks free; then all awake and the beach quick again, and every group there, each on
   its own line, at every second of the next minute */
const storm = async (which, seed) => {
  due = []; let s = seed * 7919 + 17; const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
  const L = LISTS[which]('storm-' + which + '-' + seed); await found(L.name, { _: LAW });
  let calm = false, born = 0, most = 0, moved = 0; const net = { lag: () => (calm ? 60 : rnd(12) ? 20 + rnd(400) : 500 + rnd(6000)), lose: () => !calm && rnd(20) === 0 };
  const G = {}, dropped = [], here = () => Object.keys(G).map(Number), held = {};
  const come = (i) => { G[i] = handset(L, i, net); G[i].come(); most = Math.max(most, here().length); };
  for (let n = 3 + rnd(6); n; n--) after(rnd(2) ? 3000 : rnd(30000), () => come(++born));   // half of them in one moment
  for (let t = 0; t < L.fresh * 6; t += 4000) {
    await pass(4000);
    for (const g of await L.read()) { const was = held[g.room]; if (was && was !== g.at) moved++; held[g.room] = g.at; }
    const i = here()[rnd(here().length || 1)], p = G[i], what = rnd(9); if (!p) continue;
    if (p.asleep) { if (rnd(4) === 0) p.wake(); }
    else if (what < 3) { p.sleep(); after(3000 + rnd(L.fresh * 3), () => { if (p.asleep) p.wake(); }); }
    else if (what === 3) { p.go(); delete G[i]; after(1000 + rnd(L.fresh), () => { if (!G[i]) come(i); }); }   // gone, and back again as a new phone
    else if (what === 4) { p.drop(); dropped.push(p); come(i); }                                                 // handed on within the group
    else if (what === 5 && dropped.length) dropped.splice(rnd(dropped.length), 1)[0].go();                      // and the first phone leaves late
    else if (what === 6) p.say = 'round ' + t;
    else if (here().length < 10) { come(++born); if (rnd(2)) come(++born); }                                     // new groups, now and then two at once
  }
  calm = true; for (const i of here()) if (G[i].asleep) G[i].wake();
  await pass(L.fresh + L.every + 5000);   // a leaving whose word was lost is silent by now
  const bad = await steady(L, here(), 60000), end = here().length;
  for (const i of here()) G[i].drop(); await pass(8000);
  return { bad: bad && 'storm ' + seed + ', ' + bad, end, most, moved, lines: added[L.name] };
};
still = RealDate.now();
for (const which of Object.keys(LISTS)) {
  await meet(which);
  const all = []; for (let seed = 1; seed <= STORMS; seed++) all.push(await storm(which, seed));
  const bad = all.filter((x) => x.bad), sum = (k) => all.reduce((n, x) => n + x[k], 0);
  ok(STORMS + ' storms, ' + sum('moved') + ' times a group finding its line taken: each ends with every group on a line of its own', !bad.length && sum('moved') > 0, bad.length + ' ended wrong: ' + bad.slice(0, 3).map((x) => x.bad).join(' | '));
  ok('and the lists no longer than half as much again as the groups in them at once (' + sum('lines') + ' lines, ' + sum('most') + ' groups)', sum('lines') <= sum('most') * 1.5, sum('lines') + ' lines');
}
still = 0; due = [];

// ── a place its last player left waits on the beach as it stood (games/crossing.js; Delve's keeps) ──
console.log('\n' + FILES.crossing + ', a place left');
{
  const left = (net) => phone('crossing', net).store('delve'), at = 'patch:delve:x1y0';
  const st = { v: 1, cg: '', s: { dr: 0, c: [['c1', 'sack', 3.5, 4, 1, []], ['c2', 'chest', 9, 4, 0, [[7, 'ruby', 120, null, null, null, 'Zoë’s ☃']]]], ar: [[1.5, 2, 0.4]], g: [[2, 3, '+']] }, f: [['f1', 1, 2.25, 3, 0], ['f2', 0, 8, 3, 11]], fl: [] };
  ok('nobody has left it yet: nothing waits', (await left().load('x1y0')) === null);
  const kept1 = await left().save('x1y0', st), found1 = await left().load('x1y0');
  ok('its last player leaves: it is kept, and the next to come finds it as it stood', kept1 === true && same(found1, st), 'saved ' + kept1 + ', found ' + JSON.stringify(found1));
  st.f[1][1] = 1; const again = await left().save('x1y0', st), b = await block(at) || {};
  ok('left again: the same one line, saying in words what it is', again === true && same(Object.keys(b).sort(), ['1', '_']) && b['1']._ === '1 east: as it stood when it was last played' && b['1']['1'] === 'x1y0' && same(await left().load('x1y0'), st), JSON.stringify(b).slice(0, 200));
  await left().save('moor-x0y0', { v: 1, cg: 'm', s: {} });
  ok('a place on another level is another place', same(await left().load('moor-x0y0'), { v: 1, cg: 'm', s: {} }) && same(await left().load('x1y0'), st) && (await left().load('x0y0')) === null);
  later(59 * 60000); const near = await left().load('x1y0'); later(2 * 60000);
  ok('it waits an hour, and then the place begins again', same(near, st) && (await left().load('x1y0')) === null);
  await left().save('x1y0', st); ok('until somebody leaves it once more', same(await left().load('x1y0'), st));
  const n = wrote.length; ok('a word that is no place is neither kept nor sought', (await left().save('calm-wren-12', st)) === false && (await left().load('calm-wren-12')) === null && wrote.length === n);
  ok('the beach out of reach: nothing kept, nothing found, nothing thrown', (await left(async () => { throw new Error('no line'); }).save('x1y0', st)) === false && (await left(async () => { throw new Error('no line'); }).load('x1y0')) === null);
  await fetch(WIRE, { method: 'POST', body: JSON.stringify({ block: at, append: true, content: { _: 'somebody’s words', 1: 'x1y0', 3: new Date(Date.now() + 5000).toISOString(), 7: 'not a state' } }) });
  ok('a line there that is no state is not taken for one', (await left().load('x1y0')) === null);
}

console.log('\none text');
const texts = (re, ks) => ks.map((k) => (re.exec(NOW[k]) || [''])[0]);
ok('the walk, slots(), is one text in patchwork, crossing, teams and census', new Set(texts(WALK, [...THREE, 'census'])).size === 1);
ok('the line kept, kept(), is one text in all five', new Set(texts(KEPT, Object.keys(FILES))).size === 1 && !!texts(KEPT, ['patchwork'])[0]);
console.log('\n' + passed + ' passed, ' + failed + ' failed' + (WAS ? ' (with the old walk put back)' : ''));
process.exit(failed ? 1 : 0);
