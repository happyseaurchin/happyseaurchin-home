/**
 * /api/engine — the financial engine's one reading (the block financial-engine; its numbers at function:financial-engine).
 *
 *   GET /api/engine                         the month: the bills, the money in, the beach's share of it and the gift
 *   GET /api/engine?handle=<h>[&thing=<t>]  the same, and for that handle: their plex, their live tickets, what runs for
 *                                           them (the tier, how long a page stays live, how often it reads), and the room
 *                                           their own money buys them
 *
 * { at, beat, law: { switch, keeper, ledgers }, month: { address, in, share, costsPaid, bills, gift, from },
 *   handle?, plex?, tickets?, cover?, runs: { tier, applies, idleMs, everyMs, live } }   (sums in pence)
 *
 * Money is a single number and lives only at the shore (financial-engine 1.1): a ticket is an IN line in the shore's
 * ledger, 'held by <handle>' where it was given, 'until <date>' where its while is named, and the engine's law gives the
 * rest. What runs is read from those lines alone, so nothing is stored for anyone and anyone can run the same reading:
 * the working is weigh.js (ticketsOf, billsOf, monthOf, coverOf), the file /api/xp and the lab already share. The switch
 * at function:financial-engine 1 says whom the tiers apply to; where they do not, runs says 'as before' and every page
 * behaves as it did before the engine. Nothing is written here.
 */
import weigh from '../weigh.js';

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const LAW = 'function:financial-engine';
const HANDLE = /^[A-Za-z0-9_-]{1,32}$/;
const THING = /^[a-z0-9][a-z0-9-]{0,63}$/;
const BEFORE = { idleMs: 600000, everyMs: 0 };   // the idle stop as it stood before the engine (theme.js siteLive)

async function getJSON(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`beach ${r.status}`);
  return r.json();
}
const readBlock = (name) => getJSON(`${BEACH}?block=${encodeURIComponent(name)}`).catch(() => null);
/* whether a block stands, read as its disc at pscale 0, never whole */
const stands = (name) => getJSON(`${BEACH}?block=${encodeURIComponent(name)}&pscale=0`).then((b) => !!b, () => false);

/* ── the law's numbers: each line opens with its name, a colon and its value; ' — ' and what follows say what it does ── */
function ms(text, unitDefault) {
  const m = /([\d.]+)\s*(ms|s|sec|secs|seconds?|min|mins|minutes?|h|hours?)?\b/i.exec(String(text || ''));
  if (!m) return null;
  const n = parseFloat(m[1]), u = (m[2] || unitDefault || 's').toLowerCase();
  return Math.round(n * (/^ms$/.test(u) ? 1 : /^s/.test(u) ? 1000 : /^m/.test(u) ? 60000 : 3600000));
}
function tierOf(value, fallback) {
  const idle = /idle\s+([^·]+)/i.exec(value), every = /refresh\s+([^·]+)/i.exec(value);
  const everyMs = every && /every/i.test(every[1]) ? ms(every[1].replace(/every/i, ''), 's') : 0;
  return { idleMs: (idle && ms(idle[1], 'min')) || fallback.idleMs, everyMs: everyMs || 0 };
}
export function lawOf(block) {
  const law = { switch: 'off', keeper: '', ledgers: ['shore'], free: { ...BEFORE }, covered: { idleMs: 3600000, everyMs: 0 },
    ticketDays: 30, ticketPrices: [500], machine: 'test', contribution: { 2: 100, 3: 500, 4: 1000 }, share: 5, weights: [10, 10, 75, 5], billParts: ['1.21', '2'] };
  if (!block || typeof block !== 'object') return law;
  for (const k of '12345678') {
    const n = block[k], t = typeof n === 'string' ? n : n && typeof n._ === 'string' ? n._ : '';
    const m = /^([a-z][a-z ]*?):\s*([^—]*?)\s*(?:—|$)/i.exec(t.trim());
    if (!m) continue;
    const key = m[1].toLowerCase().trim(), v = m[2].trim();
    if (key === 'switch') {
      const [w, who] = v.split(/\s*·\s*/);
      law.switch = /^(off|keeper|on)$/i.test(w) ? w.toLowerCase() : 'off';
      if (who && HANDLE.test(who)) law.keeper = who;
    } else if (key === 'ledgers') law.ledgers = v.split(/\s*,\s*/).map((s) => s.toLowerCase()).filter((s) => THING.test(s));
    else if (key === 'free') law.free = tierOf(v, BEFORE);
    else if (key === 'covered') {
      law.covered = tierOf(v, law.covered);
      // KEEPING THE BEACH LIVE (the block financial-engine 1.111 and 2): a monthly contribution to the beach offered at
      // each plex rung, 'plex 2 £1 · plex 3 £5 · plex 4 £10'; never asked of plex 0 or 1, who hold the £0 ticket
      const c = {}; for (const m of v.matchAll(/plex\s*([2-4])\s*£\s*(\d+(?:\.\d{1,2})?)/gi)) c[m[1]] = Math.round(parseFloat(m[2]) * 100);
      if (Object.keys(c).length) law.contribution = c;
    }
    else if (key === 'ticket') Object.assign(law, ticketTerms(v, law));
    else if (key === 'beach share') { const p = parseFloat(v); if (p >= 0 && p <= 100) law.share = p; }
    else if (key === 'weights') { const w = v.split(/\s+/).map(Number); if (w.length === 4 && w.every((x) => x >= 0)) law.weights = w; }
    else if (key === 'bills') { const p = /parts\s+([\d.,\s]+)/i.exec(v); if (p) law.billParts = p[1].split(/[\s,]+/).filter(Boolean); }
  }
  return law;
}

/* ── a ticket's terms, the beach's at function:financial-engine 5 or a thing's own 'ticket:' line: its while in days, the
 * prices offered (pence, the first the default) and how it is paid (test, or the ticket machine's https:// address) ── */
export function ticketTerms(v, fallback = {}) {
  const out = { ticketDays: fallback.ticketDays || 30, ticketPrices: fallback.ticketPrices || [500], machine: fallback.machine || 'test' };
  const d = /(\d+(?:\.\d+)?)\s*days?\b/i.exec(v); if (d && parseFloat(d[1]) > 0) out.ticketDays = parseFloat(d[1]);
  const prices = [...String(v).matchAll(/£\s*(\d+(?:\.\d{1,2})?)/g)].map((m) => Math.round(parseFloat(m[1]) * 100)).filter((p) => p > 0 && p <= 100000);
  if (prices.length) out.ticketPrices = prices;
  const url = /https:\/\/[^\s·—]+/.exec(v);
  if (url) out.machine = url[0]; else if (/(^|·)\s*test\s*($|·)/i.test(v)) out.machine = 'test';
  return out;
}
/* a thing's own ticket terms, a line in its law opening 'ticket:', anywhere in it; null where it names none */
export function thingTerms(lawBlock, fallback) {
  let found = null;
  (function walk(n) {
    if (found || n == null) return;
    const t = typeof n === 'string' ? n : typeof n._ === 'string' ? n._ : '';
    const m = /^ticket:\s*([^—]*)/i.exec(String(t).trim());
    if (m) { found = ticketTerms(m[1], fallback); return; }
    if (n && typeof n === 'object') for (const k of Object.keys(n)) if (/^[1-9]$/.test(k)) walk(n[k]);
  })(lawBlock);
  return found;
}

/* ── the month's bills: weft's newest run for this month, else its projection for it (function:burn 1.2, 1.3) ── */
async function billsFor(month, parts) {
  const run = await readBlock(`burn:${month}:weft`);
  if (run) return { ...weigh.billsOf(run, parts), from: `burn:${month}:weft` };
  const tree = await readBlock(`tree:burn:weft:${month}`);
  if (tree) return { ...weigh.billsOf(tree, parts), from: `tree:burn:weft:${month}` };
  return null;
}

/* ── the reading ── */
export async function engineOf({ handle = '', thing = '', now = new Date() } = {}) {
  const [lawBlock, thingLaw] = await Promise.all([readBlock(LAW), thing ? readBlock('function:' + thing) : Promise.resolve(null)]);
  const law = lawOf(lawBlock);
  const ledgers = law.switch === 'on' ? law.ledgers.filter((l) => l !== 'test-till') : law.ledgers;
  const beat = weigh.beatOfMoment(now), month = beat.slice(0, 6) + '0000';
  const [blocks, bills] = await Promise.all([Promise.all(ledgers.map((l) => readBlock('ledger:' + l))), billsFor(month, law.billParts)]);
  const lines = blocks.filter(Boolean).flatMap((b) => weigh.ledgerLines(b));
  const m = weigh.monthOf(lines, bills, { now, share: law.share });
  const out = {
    at: now.toISOString(), beat,
    law: { switch: law.switch, keeper: law.keeper, ledgers, share: law.share, weights: law.weights, ticketDays: law.ticketDays,
      ticketPrices: law.ticketPrices, machine: law.machine, contribution: law.contribution },
    month: { address: month, ...m, from: bills ? bills.from : null, billsDollars: bills ? bills.dollars : null, rate: bills ? bills.rate : null },
  };
  // the thing a page is about, where a law stands for it: its own ticket terms, else the beach's (financial-engine 1.13)
  if (thing) out.thing = thingLaw ? { name: thing, ticket: thingTerms(thingLaw, law) || { ticketDays: law.ticketDays, ticketPrices: law.ticketPrices, machine: law.machine } } : { name: thing, ticket: null };
  const applies = !!handle && (law.switch === 'on' || (law.switch === 'keeper' && handle.toLowerCase() === law.keeper.toLowerCase()));
  if (!handle) {
    // plex 0: nobody to pin anything to; the tiers apply to a visitor only once the switch is on
    out.plex = 0;
    out.runs = law.switch === 'on' ? { tier: 'free', applies: true, ...law.free, live: false } : { tier: 'as before', applies: false, ...BEFORE, live: true };
    return out;
  }
  const [passport, shell] = await Promise.all([stands('passport:' + handle), stands('shell:' + handle)]);
  out.handle = handle;
  out.plex = passport && shell ? 2 : 1;
  out.tickets = weigh.ticketsOf(lines, handle, { now, days: law.ticketDays });
  out.cover = weigh.coverOf(lines, handle, { share: law.share });
  // a contribution to the beach, or money for anything, covers every page; a ticket for a thing covers that thing's
  const covering = out.tickets.filter((t) => t.for === 'the beach' || t.for === 'anything' || (thing && t.for === thing));
  if (!applies) out.runs = { tier: 'as before', applies: false, ...BEFORE, live: true };
  else if (covering.length) out.runs = { tier: 'covered', applies: true, ...law.covered, live: true, by: covering.map((t) => t.for) };
  else out.runs = { tier: 'free', applies: true, ...law.free, live: false };
  return out;
}

/* ── the door ── */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ error: 'GET only' });
  const q = req.query || {};
  const handle = String(q.handle || '').trim(), thing = String(q.thing || '').trim().toLowerCase();
  if (handle && !HANDLE.test(handle)) return res.status(400).json({ error: 'handle is not a handle: up to 32 letters, digits, - or _' });
  if (thing && !THING.test(thing)) return res.status(400).json({ error: 'thing is not a thing\'s name' });
  try {
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15, stale-while-revalidate=45');
    return res.status(200).json(await engineOf({ handle, thing }));
  } catch (e) {
    return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
  }
}
