#!/usr/bin/env node
/* check-group-lists.mjs — a game's shared list of groups, at any length, on the beach's own handler (27 Dec 2026, lane
 * group-lists.1; keel's fault at pool:weft 1352).
 *
 * games/patchwork.js, games/crossing.js and games/teams.js each keep a list on the beach, one line a group. When a list's
 * nine places are full the beach moves the whole of it one level down, beneath the underscore, and until 27 December 2026
 * their walk never looked there, so the first nine groups vanished as the tenth came.
 *
 * The real handler (a pscale-beach checkout, `npm install` run in it) runs inside this process over a store in memory, with
 * a clock the check moves; fetch is answered by it alone and every other address is refused, so nothing reaches the live
 * beach. For lists of 9, 10, 40 and 100 groups (one nesting at the tenth, a second at the ninety-first), in each script:
 *   - every group is seen, each with the address the beach itself reads its line at;
 *   - a group's update lands on its own line, though the list was nested under it since it joined;
 *   - another phone of the group takes up the same line, and adds none;
 *   - a group that leaves, on either side of the tenth, blanks its own line and touches no other;
 *   - the next to come take the blank lines, wherever they stand, before the list grows; its law is never written over.
 * A line is judged by asking the beach what stands at an address, never by a walk of this check's own. Then lists of nine
 * or fewer, two thousand made at random, read as the old walk read them; a law with branches of its own, there from the
 * start or given later, is never taken for a line; and the three walks are one text.
 *
 *   BEACH_DIR=<a pscale-beach checkout> node scripts/check-group-lists.mjs
 *   … --was   puts the old walk back into the three scripts first, to show what this catches
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH_DIR = resolve(process.env.BEACH_DIR || join(ROOT, '..', 'pscale-beach'));
if (!existsSync(join(BEACH_DIR, 'api', 'pscale-beach.js'))) { console.error('no pscale-beach checkout at ' + BEACH_DIR + ' (set BEACH_DIR)'); process.exit(2); }
const WAS = process.argv.includes('--was');

let passed = 0, failed = 0;
const ok = (label, cond, detail) => { if (cond) { passed++; console.log('  ✓ ' + label); } else { failed++; console.log('  ✗ ' + label + (detail === undefined ? '' : ' — ' + String(detail).slice(0, 400))); } return !!cond; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ── a clock the check moves, for the beach and the scripts alike ──
const RealDate = Date; let ahead = 0;
globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + ahead); } static now() { return RealDate.now() + ahead; } };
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
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  if (u.origin + u.pathname !== WIRE) throw new Error('this check reaches its own beach alone, never ' + u);
  const method = init.method || 'GET', body = init.body ? JSON.parse(init.body) : {}, heads = {};
  let status = 200, said = null;
  const res = { setHeader: (k, v) => { heads[k.toLowerCase()] = String(v); }, status(c) { status = c; return res; }, json(o) { said = JSON.stringify(o); }, end() {} };
  inflight++;
  try { await handler({ method, query: Object.fromEntries(u.searchParams), body, headers: { host: HOST }, url: u.pathname + u.search }, res); } finally { inflight--; }
  const answer = said == null ? null : JSON.parse(said);
  if (method === 'POST') wrote.push({ block: body.block, at: body.append ? String(answer && answer.slot) : body.spindle, status });
  if (body.append && status === 200) added[body.block] = (added[body.block] || 0) + 1;
  return { ok: status >= 200 && status < 300, status, headers: { get: (k) => heads[k.toLowerCase()] ?? null }, json: async () => JSON.parse(said) };
};
const quiet = async () => { for (let calm = 0; calm < 3;) { await new Promise((r) => setImmediate(r)); calm = inflight ? 0 : calm + 1; } };
const block = async (name) => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(name)); return r.status === 404 ? null : r.json(); };
const standsAt = async (name, address) => { const r = await fetch(WIRE + '?block=' + encodeURIComponent(name) + '&spindle=' + address); return r.ok ? r.json() : null; };
const found = async (name, content) => { const r = await fetch(WIRE, { method: 'POST', body: JSON.stringify({ block: name, content }) }); if (!r.ok) throw new Error('founding ' + name + ': ' + r.status); };
const lawOf = (b) => { let n = b; while (n && typeof n === 'object') n = n._; return n; };
/* the nth address an append is given: 1 to 9, then 11 to 99 with no 0 in it, then 111 … */
const nth = (n) => { let d = 1, k = n - 1; while (k >= 9 ** d) { k -= 9 ** d; d++; } return zeroFreePath(k, d); };

// ── the three scripts, a fresh copy for each phone ──
const FILES = { patchwork: 'games/patchwork.js', crossing: 'games/crossing.js', teams: 'games/teams.js' };
const WALK = /  function slots\(b\) \{\n[\s\S]*?\n  \}\n/;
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
const NOW = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, readFileSync(join(ROOT, f), 'utf8')]));
for (const [k, s] of Object.entries(NOW)) if (!WALK.test(s)) { console.error(FILES[k] + ' has no slots(b) where this check looks for it'); process.exit(2); }
const BEFORE = Object.fromEntries(Object.entries(NOW).map(([k, s]) => [k, s.replace(WALK, () => OLD)]));
const phone = (which, src = WAS ? BEFORE : NOW) => { const m = { exports: {} }; new Function('module', 'window', src[which])(m, {}); return m.exports; };

/* each script the same way: a group joins, says again, leaves, and its list is read */
const who = (i) => 'Ann' + i + ', Bob' + i;
const LISTS = {
  patchwork: (game) => {
    const room = (i) => 'pool:' + game + ':g' + i, info = (i, say) => ({ room: room(i), players: 2, names: who(i), state: say, words: who(i) + ' · ' + say });
    return {
      name: 'patchwork:' + game, room,
      arrive: (i) => { const k = phone('patchwork').keeper(game); return { join: () => k.claim(info(i, 'waiting')), say: (w) => { k.put(info(i, w)); return quiet(); }, leave: () => k.leave(), at: () => k.slot(), tile: () => k.tile() }; },
      read: async () => (await phone('patchwork').read(game)).groups.map((g) => ({ room: g.room, at: g.slot, state: g.state, tile: g.tile })),
    };
  },
  crossing: (game) => {
    const place = (i) => 'x' + (i % 11) + 'y-' + Math.floor(i / 11), room = (i) => 'pool:' + game + ':' + place(i), info = (i, say) => ({ room: room(i), players: 2, names: who(i), state: say });
    return {
      name: 'patchwork:' + game, room,
      arrive: (i) => {
        const r = phone('crossing').register(game); let at = '';
        const keep = async (o) => { wrote = []; await r.keep(place(i), o); at = wrote.length ? wrote[wrote.length - 1].at : at; };
        return { join: () => keep(info(i, 'waiting')), say: (w) => keep(info(i, w)), leave: () => r.leave(), at: () => at };
      },
      read: async () => (await phone('crossing').register(game).read()).map((l) => ({ room: l.room, at: l.slot, state: l.state })),
    };
  },
  teams: (game) => {
    const room = (i) => 'pool:' + game + ':calm-crane-' + i, info = (i, say) => ({ room: room(i), code: 'calm-crane-' + i, team: 'Cranes ' + i, players: 2, names: who(i), state: 'looking', echo: say });
    return {
      name: 'teams:' + game, room,
      arrive: (i) => { const k = phone('teams').keeper(game); return { join: () => k.put(info(i, 'waiting')), say: (w) => k.put(info(i, w)), leave: () => k.leave(), at: () => k.slot() }; },
      read: async () => (await phone('teams').read(game)).teams.map((t) => ({ room: t.room, at: t.slot, state: t.echo })),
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

  later(16000);
  const homes = Object.fromEntries(all.map((i) => [i, Object.keys(stands).find((a) => stands[a] && stands[a]['1'] === L.room(i))]));
  for (const i of all) await groups[i].say('round two of ' + i);
  stands = await lines();
  ok('every update on its own line, none added', all.every((i) => stands[homes[i]] && stands[homes[i]]['1'] === L.room(i) && JSON.stringify(stands[homes[i]]).includes('round two of ' + i + '"')) && added[L.name] === N, all.filter((i) => !stands[homes[i]] || stands[homes[i]]['1'] !== L.room(i)).slice(0, 9).join(', ') + '; ' + added[L.name] + ' lines');

  later(16000);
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
      const a = settled(await reads[which](phone(which, BEFORE))), c = settled(await reads[which](phone(which)));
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

console.log('\nthe walk');
ok('one text in the three scripts', new Set(Object.values(NOW).map((s) => WALK.exec(s)[0])).size === 1);
console.log('\n' + passed + ' passed, ' + failed + ' failed' + (WAS ? ' (with the old walk put back)' : ''));
process.exit(failed ? 1 : 0);
