/**
 * /api/engine — the financial engine's one reading (the block financial-engine; its numbers at function:financial-engine).
 *
 *   GET /api/engine                         the month: the bills, the money in, the beach's share of it and the gift
 *   GET /api/engine?handle=<h>[&thing=<t>]  the same, and for that handle: their plex (the deepest rung accepted in
 *                                           plex:<handle>, function:plex), their live tickets, what runs for
 *                                           them (the tier, how long a page stays live, how often it reads), and the room
 *                                           their own money buys them
 *   GET /api/engine?thing=<t>               a thing's ticket as its law offers it: { name, makers, support, ticket:
 *                                           { ticketDays, ticketPrices, machine, opens, at?, payee?, notOnSale?, free?,
 *                                           elsewhere? } | null, where payee is the maker its line says it is paid to directly,
 *                                           free a thing whose law asks no ticket, so none is sold, and elsewhere a ticket sold
 *                                           from its own page alone; cup: { ticketDays,
 *                                           ticketPrices, machine, at? } | null, why? }, and for a ticket that opens a
 *                                           colour, who holds one and waits for its key. A game's ticket that opens open
 *                                           play gates its open games, its world and its list of teams (games/lobby.js);
 *                                           its cup ticket, the making of a cup (games/cup.js; ways:tickets 2.17)
 *   GET /api/engine?thing=<game>&cup=<name> the same, and thing.entry: a place in that cup at the entry its maker set,
 *                                           { cup, title, final, until, ticketDays, ticketPrices, machine, why? },
 *                                           read from the cup's own terms on the beach, so the ticket machine prices an
 *                                           entry from the beach and never from the link (ways:tickets 2.173)
 *
 * { at, beat, law: { switch, keeper, ledgers, share, directShare?, machine, machineNamed, … }, month: { address, in, direct,
 *   share, costsPaid, bills, gift, from },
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
import cupLib from '../games/cup.js';

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const LAW = 'function:financial-engine';
const HANDLE = /^[A-Za-z0-9_-]{1,32}$/;
const THING = /^[a-z0-9][a-z0-9-]{0,63}$/;
const CUP = /^[a-z0-9][a-z0-9-]{0,31}$/;
const BEFORE = { idleMs: 600000, everyMs: 0 };   // the idle stop as it stood before the engine (theme.js siteLive)

async function getJSON(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`beach ${r.status}`);
  return r.json();
}
const readBlock = (name) => getJSON(`${BEACH}?block=${encodeURIComponent(name)}`).catch(() => null);
/* ── A PERSON'S PLEX (function:plex; financial-engine 2.12): the deepest rung they have accepted, ACCEPT in their own
 * mirror plex:<handle> at the rung's 8 (1.18, 1.118, 1.1118, 1.11118), every rung before it accepted too; a handle that
 * has accepted none is at plex 0, as a visitor is. Read as the ladder's own page reads it (/plex, plexOf): 1.18 is the
 * floor's 1, then 1, then 8, three steps down, as the spine writes it. ── */
const DECIDE = [null, '1.18', '1.118', '1.1118', '1.11118'].map((a) => a && a.replace('.', '').split(''));
export function plexOf(mirror) {
  const textAt = (path) => { let n = mirror; for (const d of path) n = n && typeof n === 'object' ? n[d] : null; return typeof n === 'string' ? n : n && typeof n._ === 'string' ? n._ : ''; };
  let p = 0;
  for (let n = 1; n <= 4; n++) { if (/^ACCEPT\b/i.test(textAt(DECIDE[n]).trim())) p = n; else break; }
  return p;
}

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
    ticketDays: 30, ticketPrices: [100], machine: 'test', cupDays: 30, cupPrices: [1000], contribution: { 2: 100, 3: 500, 4: 1000 }, share: 5, weights: [10, 10, 75, 5], billParts: ['1.21', '2'] };
  if (!block || typeof block !== 'object') return law;
  for (const k of '12345678') {
    const n = block[k], t = typeof n === 'string' ? n : n && typeof n._ === 'string' ? n._ : '';
    const m = /^([a-z][a-z ]*?):\s*([^—]*?)\s*(?:—|$)/i.exec(t.trim());
    if (!m) continue;
    const key = m[1].toLowerCase().trim(), v = m[2].trim();
    if (key === 'switch') {
      // ONE SWITCH (the game drawer's till and every page alike): 'switch: till:<keeper>' names the keeper's own block,
      // whose dials the engine reads (switchOf); else the word itself, 'switch: keeper · <keeper>'
      const block = /\btill:([A-Za-z0-9_-]{1,32})\b/.exec(v);
      if (block) { law.switchBlock = 'till:' + block[1]; law.keeper = block[1]; law.switch = 'off'; }
      else {
        const [w, who] = v.split(/\s*·\s*/);
        law.switch = /^(off|keeper|on)$/i.test(w) ? w.toLowerCase() : 'off';
        if (who && HANDLE.test(who)) law.keeper = who;
      }
    } else if (key === 'ledgers') law.ledgers = v.split(/\s*,\s*/).map((s) => s.toLowerCase()).filter((s) => THING.test(s));
    else if (key === 'free') law.free = tierOf(v, BEFORE);
    else if (key === 'covered') {
      law.covered = tierOf(v, law.covered);
      // KEEPING THE BEACH LIVE (the block financial-engine 1.111 and 2): a monthly contribution to the beach offered at
      // each plex rung, 'plex 2 £1 · plex 3 £5 · plex 4 £10'; never asked of plex 0 or 1, who hold the £0 ticket
      const c = {}; for (const m of v.matchAll(/plex\s*([2-4])\s*£\s*(\d+(?:\.\d{1,2})?)/gi)) c[m[1]] = Math.round(parseFloat(m[2]) * 100);
      if (Object.keys(c).length) law.contribution = c;
    }
    else if (key === 'ticket') {
      Object.assign(law, ticketTerms(v, law));
      // A CUP'S DEFAULT (function:financial-engine 5.1, David, 10 December 2026: '£10 to create a cup across any game'):
      // the price of making one cup of a game whose own cup ticket line names none, a line beneath the ticket's
      const c = n && typeof n === 'object' ? Object.keys(n).filter((d) => /^[1-9]$/.test(d)).map((d) => (typeof n[d] === 'string' ? n[d] : n[d] && n[d]._) || '')
        .map((x) => /^cup ticket:\s*([^—]*)/i.exec(String(x).trim())).filter(Boolean)[0] : null;
      if (c) { const ct = ticketTerms(c[1], { ticketDays: law.cupDays, ticketPrices: law.cupPrices, machine: law.machine }); law.cupDays = ct.ticketDays; law.cupPrices = ct.ticketPrices; }
    }
    else if (key === 'beach share') { const p = parseFloat(v); if (p >= 0 && p <= 100) law.share = p; }
    // PAID DIRECT (brief:paid-direct 2.3 and 4.2): the beach's share of a sale paid straight to its maker, taken as the
    // machine's fee; where the law names none, its beach share
    else if (key === 'direct share') { const p = parseFloat(v); if (p >= 0 && p < 100) law.directShare = p; }
    else if (key === 'weights') { const w = v.split(/\s+/).map(Number); if (w.length === 4 && w.every((x) => x >= 0)) law.weights = w; }
    else if (key === 'bills') { const p = /parts\s+([\d.,\s]+)/i.exec(v); if (p) law.billParts = p[1].split(/[\s,]+/).filter(Boolean); }
  }
  return law;
}

/* ── THE KEEPER'S DIALS (till:<keeper>, under the keeper's own key, flipped in any game's drawer): 1 'till: off | keeper
 * | on', who sees money; 2 'paid by: player | <handle>', whose money a test sum is; 3 'money: test | real', where real
 * takes the machine function:financial-engine 5 names and test takes no money anywhere. A block that cannot be read
 * keeps money off. ── */
export function switchOf(block, law) {
  const voice = (n) => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n : ''; };
  const t = /^\s*till:\s*(off|keeper|on)\b/i.exec(voice(block && block['1']));
  const p = /^\s*paid by:\s*([A-Za-z0-9_-]{2,64})\b/i.exec(voice(block && block['2']));
  const m = /^\s*money:\s*(test|real)\b/i.exec(voice(block && block['3']));
  const real = !!m && m[1].toLowerCase() === 'real';
  return { ...law, switch: t ? t[1].toLowerCase() : 'off', paidBy: p && p[1].toLowerCase() !== 'player' ? p[1] : '', machine: real ? law.machine : 'test', machineNamed: law.machine, money: real ? 'real' : 'test' };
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
  // WHAT IT OPENS (financial-engine 1.1113): 'opens a seat', 'opens colour:<name>', else its pages and live play
  const o = /\bopens\s+([^·—]+)/i.exec(v);
  out.opens = opensOf(o ? o[1] : '');
  // PAID DIRECT (brief:paid-direct 2.2): 'paid to <maker>' — its tickets are sold straight into that maker's own
  // account, the beach's share taken as a fee, where one of its makers is named and has connected; else the shore's pot
  const pd = /(?:^|·)\s*paid\s+to\s+([A-Za-z0-9_-]{1,32})\s*(?=·|$)/i.exec(String(v).trim());
  if (pd) out.payee = pd[1];
  return out;
}
export function opensOf(words) {
  const w = String(words || '').trim(), c = /\bcolour:([a-z0-9][a-z0-9-]{0,63})\b/i.exec(w);
  if (c) return { kind: 'colour', colour: c[1].toLowerCase(), words: w };
  if (/\bseats?\b/i.test(w)) return { kind: 'seat', words: w };
  // OPEN PLAY (ways:tickets 2.17; David, 10 December 2026: '£1 ticket for playing in the open world'): a game's open
  // games, its world and its list of teams, played with strangers; a game with friends by its link stays free
  if (/\bopen\s+(play|games?|world)\b/i.test(w)) return { kind: 'open', words: w };
  return { kind: 'live', words: w || 'its pages and live play' };
}
/* a law's path of digits as an address at its floor: '912' is 9.12 */
const addressOf = (path) => (path.length > 1 ? path[0] + '.' + path.slice(1) : path);
/* a thing's own ticket terms, a line in its law opening 'ticket:', anywhere in it, with the address it stands at;
 * null where it names none */
export function thingTerms(lawBlock, fallback, opening = /^ticket:\s*([^—]*)/i) {
  let found = null;
  (function walk(n, path) {
    if (found || n == null) return;
    const t = typeof n === 'string' ? n : typeof n._ === 'string' ? n._ : '';
    const m = opening.exec(String(t).trim());
    // a line with lines beneath it is rewritten at its underscore, so nothing beneath it is lost
    if (m && path) { found = { ...ticketTerms(m[1], fallback), at: addressOf(path) + (typeof n === 'string' ? '' : '0'), line: String(t).trim() }; return; }
    if (n && typeof n === 'object') for (const k of Object.keys(n)) if (/^[1-9]$/.test(k)) walk(n[k], path + k);
  })(lawBlock, '');
  return found;
}

/* ── A THING TAKES MONEY ONCE ITS LAW NAMES ITS MAKERS (financial-engine 1.1113): the money line (SUPPORT, weigh.js)
 * names who made it, the one column nothing on the beach can detect; then its own ticket line, else the beach's
 * terms. Whoever holds the law writes both (the maker's side of /ticket, or their own AI). ── */
export function thingOf(name, lawBlock, law) {
  if (!lawBlock) return { name, makers: [], support: null, ticket: null, cup: null, why: 'no law stands for ' + name + ' yet' };
  const L = weigh.lawOf(lawBlock, name), own = thingTerms(lawBlock, law);
  // WHERE A MAKER WRITES (the maker's side of /ticket): the ticket line where it stands, else the next free place
  // beneath the money line; and where no money line stands, the place one would take (a free first digit, else the
  // next beneath the last)
  const out = { name, about: aboutOf(lawBlock), makers: L.makers, support: L.support ? addressOf(L.support) : null, own: !!own,
    place: own ? own.at : L.support ? freeBeneath(lawBlock, L.support) : null, supportPlace: L.support ? null : freeBeneath(lawBlock, '') };
  if (!L.makers.length) return { ...out, ticket: null, cup: null, why: name + '\'s law names no makers yet: a thing takes money once it names who made it' };
  // A CUP OF IT (ways:tickets 2.17): where its law names a cup ticket, 'cup ticket: £10 a cup', the price of making one
  // cup of it, bought by whoever makes the cup and spent by the cup it makes; where its line names no price, the beach's
  const cup = thingTerms(lawBlock, { ticketDays: law.cupDays, ticketPrices: law.cupPrices, machine: law.machine }, /^cup ticket:\s*([^—]*)/i);
  // PAID DIRECT: a ticket paid to someone its law does not name as a maker is not yet on sale (brief:paid-direct 2.2);
  // whether the maker has connected their own account is the machine's to say (GET <machine>/connect/<handle>)
  if (own && own.payee && !L.makers.some((m) => m.toLowerCase() === own.payee.toLowerCase()))
    own.notOnSale = own.payee + ' is not one of ' + name + '\'s makers: a ticket paid directly pays one of them, so it is not yet on sale';
  // SOLD FROM ITS OWN PAGE ALONE, where the line says so ('Sold from his page alone'): /ticket does not sell it, since only
  // that page can open what it buys (Father Christmas's is held by a word made on the phone)
  if (own && /\bsold (?:only )?from (?:its|his|her|their)(?: own)? page alone\b/i.test(own.line)) own.elsewhere = true;
  const beach = { ticketDays: law.ticketDays, ticketPrices: law.ticketPrices, machine: law.machine, opens: opensOf('') };
  // FREE, SO NOT SOLD (27 December 2026, thread:238): a thing whose law sets no ticket is open to everyone as it stands, and
  // the beach's own terms would open its pages and live play, which nobody is kept from until the switch reaches everyone
  // (function:financial-engine 1 and 4). So real money buys nothing there, and neither /ticket nor the ticket machine, which
  // reads this at every checkout, takes any. A test, which charges nothing, stays as it was
  if (law.machine !== 'test' && law.switch !== 'on') Object.assign(beach, { free: true, notOnSale: name + ' is free to everyone: it asks no ticket, so there is nothing to pay for' });
  return { ...out, ticket: own || beach,
    cup: cup ? { ticketDays: cup.ticketDays, ticketPrices: cup.ticketPrices, machine: cup.machine, at: cup.at, line: cup.line } : null };
}
/* ── A PLACE IN A CUP (ways:tickets 2.173): the entry its maker set as they made it, 'entry £<n> a player' in the cup's
 * terms, read as the cup's own page reads them (games/cup.js: the keeper's line in cups:<game> first, else the made
 * cup's own log, cup:<game>:<name>, a change there counting only through its maker's key), held until the day after the
 * final, as the cup's page holds it. A cup that stands nowhere, is called off, has played its final or asks no entry
 * offers no price, and says why. ── */
export function entryOf(name, keeper, log, law, now = new Date()) {
  const T = cupLib.keeperTerms(keeper, name) || cupLib.madeTerms(cupLib.linesOf(log), name);
  const none = (why) => ({ cup: name, ticketPrices: [], machine: law.machine, why });
  if (!T) return none('no cup named ' + name + ' stands for this game');
  if (T.off) return none('the ' + name + ' cup is called off');
  const t = now.getTime();
  if (!(T.final > t)) return none('the ' + name + ' cup has played its final');
  const until = new Date(T.final + 864e5).toISOString().slice(0, 10);
  const pence = Math.round((+T.entry || 0) * 100);
  const out = { cup: name, title: T.title || name, final: new Date(T.final).toISOString(), until,
    ticketDays: Math.max(1, Math.ceil((Date.parse(until + 'T23:59:59Z') - t) / 864e5)), ticketPrices: pence > 0 ? [pence] : [], machine: law.machine };
  return pence > 0 ? out : { ...out, why: 'the ' + name + ' cup asks no entry' };
}
/* what a thing is, in its law's opening words, 'THE LAW of <name> — <what it is>: …', for the line the door adds to its
 * maker's list (made:<maker>, read by /tickets); none where the law opens otherwise */
function aboutOf(block) {
  const t = typeof block === 'string' ? block : block && typeof block._ === 'string' ? block._ : '';
  const m = /^[^—]{0,120}—\s*([^:.;—]{3,160})/.exec(t);
  return m ? m[1].trim() : '';
}
function freeBeneath(block, path) {
  let n = block;
  for (const d of path) n = n && typeof n === 'object' ? n[d] : null;
  if (n == null) return null;
  if (typeof n === 'string') return addressOf(path + '1');
  for (const k of '123456789') if (!(k in n)) return addressOf(path + k);
  return path ? null : freeBeneath(block, '9');
}

/* ── A COLOUR'S KEY: the handles its current turn holds (the last turn's copies, colour:<name> <turn>.1.<k>), and of
 * those holding a live ticket for the thing, the ones still waiting for its key, which its keeper lets in ── */
export function colourHolders(block) {
  if (!block || typeof block !== 'object') return [];
  // the last turn in the block's order, a holder of a ring at 1 and a half at 2; past nine turns the beach nests them, the tenth at 11
  let turn = null;
  (function walk(n) { for (const k of '123456789') { const x = n[k]; if (!x || typeof x !== 'object') continue; if (x['1'] && typeof x['1'] === 'object' && typeof x['2'] === 'string') turn = x; else walk(x); } })(block);
  const copies = turn && turn['1'];
  if (!copies || typeof copies !== 'object') return [];
  return Object.keys(copies).filter((k) => /^[1-9]$/.test(k)).map((k) => copies[k] && copies[k]._).filter((h) => typeof h === 'string' && HANDLE.test(h));
}
function holdersFor(lines, thing, now, days) {
  const hs = new Set();
  for (const l of lines) if (l.kind === 'in') { const h = /^\s*([A-Za-z0-9_-]{1,32})/.exec(l.holder || l.from || ''); if (h) hs.add(h[1]); }
  return [...hs].filter((h) => weigh.ticketsOf(lines, h, { now, days }).some((t) => t.for === thing)).sort();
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
export async function engineOf({ handle = '', thing = '', cup = '', now = new Date() } = {}) {
  const inCup = !!(thing && cup && CUP.test(cup));
  const [lawBlock, thingLaw, keeperCups, cupLog] = await Promise.all([readBlock(LAW), thing ? readBlock('function:' + thing) : Promise.resolve(null),
    inCup ? readBlock('cups:' + thing) : Promise.resolve(null), inCup ? readBlock('cup:' + thing + ':' + cup) : Promise.resolve(null)]);
  let law = lawOf(lawBlock);
  if (law.switchBlock) law = switchOf(await readBlock(law.switchBlock), law);
  // real money counts no test line; a test counts them all
  const ledgers = law.machine !== 'test' ? law.ledgers.filter((l) => l !== 'test-till') : law.ledgers;
  const beat = weigh.beatOfMoment(now), month = beat.slice(0, 6) + '0000';
  const [blocks, bills] = await Promise.all([Promise.all(ledgers.map((l) => readBlock('ledger:' + l))), billsFor(month, law.billParts)]);
  const lines = blocks.filter(Boolean).flatMap((b) => weigh.ledgerLines(b));
  const m = weigh.monthOf(lines, bills, { now, share: law.share });
  const out = {
    at: now.toISOString(), beat,
    law: { switch: law.switch, keeper: law.keeper, ledgers, share: law.share, weights: law.weights, ticketDays: law.ticketDays,
      ticketPrices: law.ticketPrices, cupPrices: law.cupPrices, machine: law.machine, contribution: law.contribution, money: law.money || (law.machine === 'test' ? 'test' : 'real'),
      // PAID DIRECT: the beach's share of a direct sale, and the machine the law names even while money is a test, where a
      // maker connects their own account (brief:paid-direct 2.1)
      ...(law.directShare != null ? { directShare: law.directShare } : {}), machineNamed: law.machineNamed || law.machine,
      paidBy: law.paidBy || '', ...(law.switchBlock ? { switchBlock: law.switchBlock } : {}) },
    month: { address: month, ...m, from: bills ? bills.from : null, billsDollars: bills ? bills.dollars : null, rate: bills ? bills.rate : null },
  };
  // the thing a page is about: its makers, and its ticket once they are named, its own terms else the beach's
  if (thing) {
    out.thing = thingOf(thing, thingLaw, law);
    if (out.thing.ticket && law.money === 'test') out.thing.ticket = { ...out.thing.ticket, machine: 'test' };
    if (out.thing.cup && law.money === 'test') out.thing.cup = { ...out.thing.cup, machine: 'test' };
    if (inCup) out.thing.entry = entryOf(cup, keeperCups, cupLog, { machine: law.money === 'test' ? 'test' : law.machine }, now);
    const o = out.thing.ticket && out.thing.ticket.opens;
    if (o && o.kind === 'colour') {
      const holders = colourHolders(await readBlock('colour:' + o.colour));
      out.thing.colour = { name: o.colour, holders, waiting: holdersFor(lines, thing, now, out.thing.ticket.ticketDays).filter((h) => !holders.includes(h)) };
    }
  }
  const applies = !!handle && (law.switch === 'on' || (law.switch === 'keeper' && handle.toLowerCase() === law.keeper.toLowerCase()));
  if (!handle) {
    // plex 0: nobody to pin anything to; the tiers apply to a visitor only once the switch is on
    out.plex = 0;
    out.runs = law.switch === 'on' ? { tier: 'free', applies: true, ...law.free, live: false } : { tier: 'as before', applies: false, ...BEFORE, live: true };
    return out;
  }
  out.handle = handle;
  out.plex = plexOf(await readBlock('plex:' + handle));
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
  const handle = String(q.handle || '').trim(), thing = String(q.thing || '').trim().toLowerCase(), cup = String(q.cup || '').trim().toLowerCase();
  if (handle && !HANDLE.test(handle)) return res.status(400).json({ error: 'handle is not a handle: up to 32 letters, digits, - or _' });
  if (thing && !THING.test(thing)) return res.status(400).json({ error: 'thing is not a thing\'s name' });
  if (cup && (!thing || !CUP.test(cup))) return res.status(400).json({ error: 'cup is a cup\'s name, and asks the game it is a cup of (thing)' });
  try {
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15, stale-while-revalidate=45');
    return res.status(200).json(await engineOf({ handle, thing, cup }));
  } catch (e) {
    return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
  }
}
