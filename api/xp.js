/**
 * /api/xp — a family's experience points in four columns, worked out on read (spine:experience-points).
 *
 *   GET /api/xp?family=<name>[&at=<ISO>][&credits=<N>[&supporter=<handle>]]   (buyer= is read as supporter=)
 *     { family, at, beat, law, columns: { players, bringers, makers, beach }, commons, agents,
 *       shares?: { credits, supporter: { handle, credits } | null, columns, by: [{ handle, credits, from: { players, bringers,
 *       makers, beach } }], commons, commonsFrom }, split?: { <handle>: credits, commons } }
 *   GET /api/xp?ledger=<name>&read=now|landed[&surface=<thing>,<thing>]   the value at exit (spine:value-weightings 1.11):
 *     each sum in its scope's pot (a line 'for <thing>', a point 'for <thing> · <layer>', the surface 'for anything'),
 *     every person's part as the weightings stand now, or as each sum landed (what a credit would hold), less what
 *     they were paid: { unit, read, at, things, given, paid, held, pots, by: [{ handle, value, paid, could, from }], commons }
 *   GET /api/xp?quote=<pence>&for=<thing|anything>[&layer=<pot>][&surface=…]   where a sum would go if it landed now
 *   GET /api/xp?handle=<h>   a person's own shares: every thing that takes money they took part in or made, their beats
 *     as a player and their part of each of its four pots, now: { handle, at, unit: 'shares', beats, things: [{ name, kind,
 *     made, maker, beats, share: { players, bringers, makers, beach }, part, weights, total }], elsewhere, read }
 *   GET /api/xp?ledger=<name>      the weightings, run over ledger:<name> (spine:shore 1.1112), all sums in pence
 *     { ledger, at, lines, unit, method, read, given, shared, anything, paid, held, families: { <family>: { sums, pence } },
 *       by: [{ handle, earned, paid, could, from: { players, bringers, makers, beach } }], commons, commonsFrom }
 *
 * Experience points are human time, counted in active beats (the clock's pscale 0, eighty-one a day) in
 * which a person did something on the beach that can be checked (spine:experience-points 1.1). One line a
 * beat makes four pots, each a different reading of the same lines, so the four always total the same
 * (1.11): the players' pot counts each person's own beats; the bringers' pot gives each beat to whoever
 * brought that person, divided equally along the chain back (1.111, David's CHAIN); the makers' pot gives
 * each beat to the makers the family's own law names, equally (1.1111, David's GO); the beach's pot gives
 * each beat to the beach, as the family's law names it. A beat nobody can be named for in a pot goes to the
 * commons (1.1114). Agents count nothing, and an agent's making is its person's (1.15): the agents are the handles named
 * on an 'agents:' line in function:experience-points (2.11) or in the family's own law, never guessed from a passport.
 *
 * For a proposal (contract type two, a family's own four columns) the acts are what already stands, with no
 * new write: each line a person said in their own mirror <name>:<handle> (an answer, a reading at a part,
 * a Builder line), each line they said in its room (pool:<name>, or the room its law names at 3), and each
 * knot they tied on its threads (the threads its law names at 5, in thread:<handle>). A room line carries
 * its stamp, so it counts once per beat; a mirror line or a knot carries none, so each counts as one act,
 * one beat (1.16: one beat per act), and a mirror born after the moment asked about counts nothing.
 * Who brought a person is read off the String: they answered someone's share of this family's page, the
 * earliest such answer counting (string.md; theme.js passedOn), and that sharer's own bringer before them.
 *
 * What a thing was worth to the people who hold couplets (function:couplet, 23 December 2026) is read beside them: a value is
 * one act more, the hands a thing came by brought whoever valued it, the makers share their part by SQ among themselves, and
 * the answer then carries { values, worth: { mean, from }, trust: { <maker>: SQ } }.
 *
 * With credits=N it also says how N credits made at that moment are shared (the support ticket at the
 * moment of payment, credits.proposals.1): a supporter who takes part (supporter=<handle>) keeps the share
 * the law's support line names ('the supporter: 50%'; none sends every credit on), to take part and gift
 * with; the rest goes by the four columns, the law's weights (the beach's default at function:financial-engine 7
 * unless its support line says otherwise, financial-engine 1.13) giving each pot its part, each part split by beats, whole credits by largest remainder,
 * and whatever cannot be named goes to the commons. Nothing is written or kept: anyone can run the same
 * numbers for any moment and get the same answer, which is the point (pool:experience-points 1).
 *
 * With ledger=<name> it runs the weightings over a ledger's lines (function:shore 8): each sum in that names a family is
 * shared as that family's four columns stood when the sum landed, its stamp, each person's exact part of every sum added
 * up and made whole pence once; what the ledger says each was paid comes off, and 'could' is the most they could ask for.
 * A sum for anything, or for a word that names no family's law, is counted and shared by nobody. 'the players: <holder>'
 * in a law's support line sends the players' part to that holder, a game's tournament pot. The working is weigh.js, the
 * same file the lab at /weightings runs on invented blocks, so the lab and this reader agree to the penny.
 */
import weigh from '../weigh.js';
import couplet from '../couplet.js';
import { mirrorsOf } from './mirrors.js';
import { momentToAddress } from './news.js';
import { lawOf as engineLaw } from './engine.js';
import { thingsOnList } from './tickets.js';

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const ECONOMY = 'function:experience-points';   // its 'agents:' line (2.11): the handles that count nothing
const MOST_FAMILIES = 24;                        // families one ledger read prepares at most
const ENGINE = 'function:financial-engine';      // its 'weights:' line (7): the split where a thing's law names none

async function getJSON(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`beach ${r.status}`);
  return r.json();
}
const readBlock = (name) => getJSON(`${BEACH}?block=${encodeURIComponent(name)}`).catch(() => null);
/* the beach's default split, read from the engine's law (its own default where the beach cannot be read) */
const beachWeights = async () => engineLaw(await readBlock(ENGINE)).weights;

/* ── what things were worth (function:couplet; David, 23 December 2026): every couplet list and every value, read once for
 * every family asked about; the people counted, reached from the beach's keeper along organic couplets; and for a value about
 * this family its trail followed line by line at the beach, so a value for a pass that never was weighs nothing. Only hands
 * that are counted are thanked ── */
async function network(economy) {
  const [lists, valued, law] = await Promise.all([mirrorsOf('couplet'), mirrorsOf('valued'), readBlock('function:couplet')]);
  const said = couplet.saysOf(law, economy);
  return couplet.gather(new Map(Object.entries(lists.mirrors)), new Map(Object.entries(valued.mirrors)), said.keeper, said.agents, true);
}
const pointAt = (block, slot) => getJSON(`${BEACH}?block=${encodeURIComponent(block)}&spindle=${slot}`).catch(() => null);
async function valuesOf(family, law, economy, once) {
  const net = await (once.net || (once.net = network(economy).catch(() => null)));
  if (!net) return [];
  const about = net.keeps.filter(weigh.aboutOf(family, law));
  const said = await Promise.all(about.map(async (k) => couplet.proved(k, await couplet.follow(k.line, pointAt), net.by)));
  return said.filter(Boolean).map((k) => ({ ...k, hands: k.hands.filter((h) => net.by.has(h)) }));
}

/* ── a family's blocks, read as weigh.js prepares them: its mirrors, its room, the String, its threads and what it was worth,
 * the String, the threads and the couplets read once for every family a ledger names ── */
async function prepared(family, law, economy, once = {}, weights = null) {
  const L = weigh.lawOf(law, family, weights);
  const [fam, room, strings, threads, values] = await Promise.all([
    mirrorsOf(family), readBlock('pool:' + L.room), once.strings || (once.strings = mirrorsOf('string')),
    L.threads.length ? (once.threads || (once.threads = mirrorsOf('thread'))) : Promise.resolve({ mirrors: {} }),
    valuesOf(family, law, economy, once),
  ]);
  return weigh.prepare({ family, law, economy, fam, room, strings, threads, weights, values, couplet }, momentToAddress);
}

/* ── the four columns at a moment ── */
export async function xpOf(family, at = new Date()) {
  const [law, economy, weights] = await Promise.all([readBlock('function:' + family), readBlock(ECONOMY), beachWeights()]);
  return weigh.xpAt(await prepared(family, law, economy, {}, weights), at);
}

/* ── N credits shared in whole numbers, as a ticket machine writes them (weigh.js) ── */
export const shareOut = weigh.shareOut;

/* ── the weightings, run over a ledger: null where no ledger stands under that name ── */
export async function ledgerRun(name, now = new Date()) {
  const block = await readBlock('ledger:' + name);
  if (!block) return null;
  const lines = weigh.ledgerLines(block);
  const named = [...new Set(lines.filter((l) => l.kind === 'in' && l.family).map((l) => l.family))].slice(0, MOST_FAMILIES);
  const [economy, weights] = named.length ? await Promise.all([readBlock(ECONOMY), beachWeights()]) : [null, null];
  const once = {}, preps = {};
  await Promise.all(named.map(async (f) => {
    const law = await readBlock('function:' + f);
    if (law) preps[f] = await prepared(f, law, economy, once, weights);    // a word that names no family's law: a sum for anything
  }));
  const run = weigh.runLedger(lines, preps, { now });
  delete run.trace;
  return { ledger: 'ledger:' + name, at: now.toISOString(), lines: lines.length, ...run };
}

/* ── the value at exit (weigh.exitValues): the ledger's lines, every thing they name and every thing the surface spans
 * prepared once, read now or as each sum landed; and a quote, one sum read as if it landed now ── */
const THING = /^[a-z0-9][a-z0-9-]{0,63}$/;
function thingsOf(q) { return String(q || '').split(',').map((t) => t.trim().toLowerCase()).filter((t) => THING.test(t)).slice(0, MOST_FAMILIES); }
async function preparedAll(names) {
  const [economy, weights] = names.length ? await Promise.all([readBlock(ECONOMY), beachWeights()]) : [null, null];
  const once = {}, preps = {};
  await Promise.all(names.map(async (f) => {
    const law = await readBlock('function:' + f);
    if (law) preps[f] = await prepared(f, law, economy, once, weights);    // a word that names no thing's law: held, shared by nobody
  }));
  return preps;
}
export async function exitRun(name, read, surface, now = new Date()) {
  const block = await readBlock('ledger:' + name);
  if (!block) return null;
  const lines = weigh.ledgerLines(block);
  const named = [...new Set([...lines.filter((l) => l.kind === 'in' && l.family).map((l) => l.family), ...surface])].slice(0, MOST_FAMILIES);
  const preps = await preparedAll(named);
  return { ledger: 'ledger:' + name, lines: lines.length, ...weigh.exitValues(lines, preps, { read, now, surface }) };
}
export async function quoteOf(pence, forWhat, layer, surface, now = new Date()) {
  const anything = forWhat === 'anything';
  const preps = await preparedAll(anything ? surface : [forWhat]);
  const line = { kind: 'in', amount: pence / 100, family: anything ? '' : forWhat, layer: anything ? '' : layer, surface: anything, when: now.toISOString() };
  return { quote: pence, for: forWhat, layer: line.layer, ...weigh.exitValues([line], preps, { read: 'now', now, surface }) };
}

/* ── A PERSON'S OWN SHARES (financial-engine 2.11, plex 2's view: 'the person's own stars, hearts, diamonds and waves,
 * their share of each thing they took part in … all as shares, never pounds'; thread:217.1, at David's 'Go with 1, the
 * page of own points and shares', 11 December 2026). Every thing that takes money (its law names its makers) that the
 * person took part in or made, each with their beats as a player and their part of each of its four pots as weigh.js
 * gives a pot to its holders (holdersOf: the players' part to the holders a law names, else each column by its beats,
 * the commons for whoever cannot be named), read now. The things are found in what already stands: a block of theirs,
 * <thing>:<handle>, whose thing has a law (the beach's one index); the lines of their own lists, games:<handle> and
 * proposed:<handle>; and the games live on the beach, the one list `shelf` (games:happyseaurchin before 21 Dec 2026, lane
 * plug-and-list.2), whose plays count from each game's room. What their
 * shares are worth in pounds is the shore's (?ledger=shore&read=now). Nothing is written or kept. ── */
const MOST_OWN = 60, AT_ONCE = 8;
async function inTurn(items, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}
export function shareOf(xp, handle) {
  const who = String(handle || '').toLowerCase(), W = xp.law.weights, sumW = W.reduce((a, b) => a + b, 0) || 4;
  const share = {};
  for (const pot of weigh.POTS) {
    const hold = weigh.holdersOf(xp, pot);
    if (!hold) { share[pot] = 0; continue; }
    const all = hold.reduce((a, [, v]) => a + v, 0);
    share[pot] = all ? hold.filter(([h]) => String(h).toLowerCase() === who).reduce((a, [, v]) => a + v, 0) / all : 0;
  }
  const part = weigh.POTS.reduce((a, pot, i) => a + (W[i] / sumW) * share[pot], 0);
  return { share, part, beats: Object.entries(xp.columns.players || {}).filter(([h]) => h.toLowerCase() === who).reduce((a, [, v]) => a + v, 0) };
}
export async function personOf(handle, now = new Date()) {
  const ix = await getJSON(BEACH).catch(() => null);
  const names = new Set(((ix && ix.blocks) || []).map((b) => (typeof b === 'string' ? b : (b && b.name) || '')));
  const who = handle.toLowerCase(), mirrored = new Set(), found = new Set();
  for (const n of names) {
    const i = n.lastIndexOf(':');
    if (i < 1 || n.slice(i + 1).toLowerCase() !== who) continue;
    const f = n.slice(0, i);
    if (THING.test(f) && names.has('function:' + f)) mirrored.add(f);
  }
  const [games, proposed, arcade, economy, weights] = await Promise.all([readBlock('games:' + handle), readBlock('proposed:' + handle),
    readBlock('shelf'), readBlock(ECONOMY), beachWeights()]);
  const listed = [...thingsOnList(games, 'game'), ...thingsOnList(proposed, 'proposal')], kinds = {};
  for (const t of [...thingsOnList(arcade, 'game'), ...listed]) kinds[t.name] = t.kind;
  const own = new Set(listed.map((t) => t.name));
  for (const f of [...mirrored, ...own, ...Object.keys(kinds)]) if (names.has('function:' + f)) found.add(f);
  const list = [...found].sort(), laws = {};
  await inTurn(list, async (f) => { laws[f] = await readBlock('function:' + f); });
  const takes = list.filter((f) => laws[f] && weigh.lawOf(laws[f], f, weights).makers.length);
  const once = {}, things = [], unread = [];
  await inTurn(takes.slice(0, MOST_OWN), async (f) => {
    try {
      const xp = weigh.xpAt(await prepared(f, laws[f], economy, once, weights), now), s = shareOf(xp, handle);
      const maker = (xp.law.makers || []).some((m) => m.toLowerCase() === who);
      if (s.part > 0 || s.beats > 0 || maker) things.push({ name: f, kind: kinds[f] || 'family', made: own.has(f), maker, beats: s.beats, share: s.share, part: s.part, weights: xp.law.weights, total: xp.beats });
    } catch (e) { unread.push(f); }
  });
  things.sort((a, b) => b.part - a.part || b.beats - a.beats || a.name.localeCompare(b.name));
  return { handle, at: now.toISOString(), beat: weigh.beatOfMoment(now), unit: 'shares',
    beats: things.reduce((a, t) => a + t.beats, 0), things,
    elsewhere: [...mirrored].filter((f) => !takes.includes(f)).sort(),
    read: { found: list.length, take: takes.length, over: Math.max(0, takes.length - MOST_OWN), unread } };
}

/* ── the door ── */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ error: 'GET only' });
  const q = req.query || {}, family = String(q.family || '').trim().toLowerCase();
  if (q.handle !== undefined) {
    const handle = String(q.handle).trim();
    if (!/^[A-Za-z0-9_-]{1,32}$/.test(handle)) return res.status(400).json({ error: 'handle is not a handle: up to 32 letters, digits, - or _' });
    try {
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=300, stale-while-revalidate=900');
      return res.status(200).json(await personOf(handle));
    } catch (e) {
      return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
    }
  }
  if (q.quote !== undefined) {
    const pence = Number(q.quote), forWhat = String(q.for || '').trim().toLowerCase(), layer = String(q.layer || '').trim().toLowerCase();
    if (!(Number.isInteger(pence) && pence >= 0 && pence <= 1e9)) return res.status(400).json({ error: 'quote is not a whole number of pence' });
    if (forWhat !== 'anything' && !THING.test(forWhat)) return res.status(400).json({ error: 'for is not a thing, or anything' });
    if (layer && !weigh.POTS.includes(layer)) return res.status(400).json({ error: 'layer is not players, bringers, makers or beach' });
    try {
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15, stale-while-revalidate=45');
      return res.status(200).json(await quoteOf(pence, forWhat, layer, thingsOf(q.surface)));
    } catch (e) {
      return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
    }
  }
  if (q.ledger !== undefined) {
    const name = String(q.ledger).trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(name)) return res.status(400).json({ error: 'not a ledger name' });
    try {
      const read = q.read === 'now' || q.read === 'landed' ? q.read : '';
      const run = read ? await exitRun(name, read, thingsOf(q.surface)) : await ledgerRun(name);
      if (!run) return res.status(404).json({ error: 'no ledger stands at ledger:' + name });
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15, stale-while-revalidate=45');
      return res.status(200).json(run);
    } catch (e) {
      return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
    }
  }
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(family)) return res.status(400).json({ error: 'not a family name' });
  const at = q.at ? new Date(String(q.at)) : new Date();
  if (isNaN(at.getTime())) return res.status(400).json({ error: 'at is not a moment (ISO 8601)' });
  const given = q.credits ?? q.n;                       // a machine names the credits n
  const credits = given === undefined ? null : Number(given);
  if (credits !== null && !(Number.isFinite(credits) && credits >= 0 && credits <= 1e9)) return res.status(400).json({ error: 'credits is not a whole number' });
  try {
    const xp = await xpOf(family, at);
    /* the payer, as a machine names them (buyer=): a supporter who takes part keeps the law's share; a quiet one buys in
       the family's fund's own handle (<family>-fund), so neither the ticket nor the book names them, and keeps nothing,
       every credit going on (a grain is the issuer-and-buyer hash anyone can test against a handle, so only a ticket
       bought in the fund's name keeps a quiet supporter out of the book: credits.games.1, ticketing-agent #13) */
    const payer = String(q.supporter ?? q.buyer ?? '');
    if (payer && !/^(fund:)?[A-Za-z0-9_.-]{2,64}$/.test(payer)) return res.status(400).json({ error: 'supporter is not a handle' });
    const supporter = payer.startsWith('fund:') || payer === family + '-fund' ? '' : payer;
    {
      /* a machine reading its split calls this address bare or with n: the split is always answered, on the scale of
         the credits named, else of a million, which a machine splits by share to the cent */
      xp.shares = shareOut(xp, credits === null ? 1e6 : credits, supporter);
      if (credits === null) xp.shares.scale = 'a million, as shares';
      /* the split a ticket machine reads at the moment of payment ({ split: { <handle>: credits } }, the machine's
         credits.to as an https:// address): whole credits that sum to N, the supporter's own share and the commons
         among them, so the machine gives exactly what it is told and nothing is left over */
      const split = {};
      if (xp.shares.supporter) split[xp.shares.supporter.handle] = xp.shares.supporter.credits;
      for (const r of xp.shares.by) split[r.handle] = (split[r.handle] || 0) + r.credits;
      if (xp.shares.commons) split.commons = (split.commons || 0) + xp.shares.commons;
      xp.split = split;
    }
    res.setHeader('Vercel-CDN-Cache-Control', q.at ? 'max-age=300, stale-while-revalidate=600' : 'max-age=15, stale-while-revalidate=45');
    return res.status(200).json(xp);
  } catch (e) {
    return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
  }
}
