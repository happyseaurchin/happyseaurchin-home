#!/usr/bin/env node
/* scripts/check-paid-direct.mjs — tickets paid straight to their makers (brief:paid-direct, 17 Dec 2026, lane
 * paid-direct.1, thread:225), checked offline: the real engine (api/engine.js) and weigh.js over a stand-in beach.
 * A ticket line's '· paid to <maker>' names the maker its sales go to directly, one of the makers its law names or it
 * is not yet on sale; the money law's 'direct share' is the beach's fee on such a sale, else its beach share; the
 * machine the law names is carried even while money is a test, where a maker connects; and at the shore an IN line
 * closing '· paid direct to <maker> · beach £<fee>' is the thing's income, shared by nobody, its fee alone the beach's.
 * And /tickets shows anything a maker sells a ticket for (David, 18 Dec 2026), its line in made:<maker> beside their
 * games and proposals, the line the door adds as its ticket is set, its words from the law's own opening.
 *   node scripts/check-paid-direct.mjs
 * Exits 1 on any failure. */
import { createRequire } from 'node:module';
import { engineOf, ticketTerms, lawOf, thingOf } from '../api/engine.js';
import { ticketsOf } from '../api/tickets.js';
const require = createRequire(import.meta.url);
const weigh = require('../weigh.js');

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const MACHINE = 'https://tickets.test/share/ticket';
const NOW = new Date('2026-12-17T22:00:00Z');
const BLOCKS = {
  'function:financial-engine': {
    _: 'Operator for financial-engine.',
    1: 'switch: keeper · happyseaurchin · till:happyseaurchin — one switch',
    2: 'ledgers: shore-tickets — the ledgers the engine reads',
    5: 'ticket: 30 days · £1, £10, £50 · ' + MACHINE + ' — a ticket for one thing',
    6: 'beach share: 5 — the beach\'s share of every sum',
  },
  'till:happyseaurchin': { _: 'the till', 1: 'till: keeper', 2: 'paid by: player', 3: 'money: test' },
  'function:coil': { _: 'THE LAW of coil.', 7: { _: 'SUPPORT — share what is paid for coil', 1: 'makers: ana, ben',
    2: 'ticket: 30 days · £3, £5 · opens a seat · paid to ana — set by ana, 2026-12-17' } },
  'function:stray': { _: 'THE LAW of stray.', 7: { _: 'SUPPORT — share what is paid for stray', 1: 'makers: ana',
    2: 'ticket: 7 days · £2 · paid to dee — set by ana, 2026-12-17' } },
  'function:plain': { _: 'THE LAW of plain.', 7: { _: 'SUPPORT — share what is paid for plain', 1: 'makers: ana',
    2: 'ticket: 7 days · £2 — set by ana, 2026-12-17' } },
  'function:a-session': { _: 'THE LAW of a-session — an hour with ana: a session, booked with its ticket.', 7: { _: 'SUPPORT — share what is paid for a-session',
    1: 'makers: ana', 2: 'ticket: 30 days · £50 · opens a seat · paid to ana — set by ana, 2026-12-18' } },
  'games:ana': { _: 'THE LIST of ana\'s games', 1: { _: 'coil — snake in a torus · https://happyseaurchin.com/games/coil' } },
  'made:ana': { _: 'The things this hand makes and sells a ticket for', 1: 'a-session — an hour with ana · https://happyseaurchin.com/ticket?for=a-session',
    2: 'coil — listed here too by mistake · x' },
  'ledger:shore-tickets': { _: 'THE SHORE\'S LEDGER',
    1: { _: 'IN — £5 · from cai · for coil · held by cai · until 2027-01-16 · paid direct to ana · beach £0.25', 3: '2026-12-17T21:00:00Z' },
    2: { _: 'IN — £10 · from cai · for plain · held by cai · until 2026-12-24', 3: '2026-12-17T21:10:00Z' } },
};
globalThis.fetch = async (url) => {
  const u = new URL(String(url));
  const name = u.origin + u.pathname === BEACH ? u.searchParams.get('block') : null;
  const b = name && BLOCKS[name];
  return { ok: !!b, status: b ? 200 : 404, json: async () => JSON.parse(JSON.stringify(b)) };
};

let fails = 0; const ok = (n, c, d) => { if (!c) fails++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (!c && d !== undefined ? ' — ' + JSON.stringify(d) : '')); };

console.log('the engine reads whom a ticket is paid to');
ok('a ticket line\'s "paid to <maker>" is its payee', ticketTerms('30 days · £3, £5 · opens a seat · paid to ana').payee === 'ana');
ok('…its prices, while and what it opens read as before', (() => { const t = ticketTerms('30 days · £3, £5 · opens a seat · paid to ana'); return t.ticketDays === 30 && t.ticketPrices.join() === '300,500' && t.opens.kind === 'seat'; })());
ok('a line that names no one has no payee', ticketTerms('30 days · £3').payee === undefined);
ok('the money law\'s "direct share" is read, else none named', lawOf({ 6: 'beach share: 5 — x', 7: 'direct share: 0 — y' }).directShare === 0 && lawOf({ 6: 'beach share: 5 — x' }).directShare === undefined);
let r = await engineOf({ thing: 'coil', now: NOW });
ok('coil is paid to ana, one of its makers, and on sale as far as the law goes', r.thing.ticket.payee === 'ana' && !r.thing.ticket.notOnSale, r.thing.ticket);
ok('while money is a test the door is a test, and the machine the law names is still carried for a maker to connect at',
  r.thing.ticket.machine === 'test' && r.law.machine === 'test' && r.law.machineNamed === MACHINE, r.law);
ok('with no direct share named, the law says none (the machine then takes the beach share)', r.law.directShare === undefined && r.law.share === 5);
r = await engineOf({ thing: 'stray', now: NOW });
ok('a ticket paid to someone its law does not name as a maker is not yet on sale', r.thing.ticket.payee === 'dee' && /dee is not one of stray's makers/.test(r.thing.ticket.notOnSale || ''), r.thing.ticket);
r = await engineOf({ thing: 'plain', now: NOW });
ok('a law with no "paid to" keeps the shore\'s way', !r.thing.ticket.payee && !r.thing.ticket.notOnSale);

console.log('\nat the shore, money paid direct is shared by nobody');
const line = weigh.parseLine('IN — £5 · from cai · for coil · held by cai · until 2027-01-16 · paid direct to ana · beach £0.25', '2026-12-17T21:00:00Z');
ok('the line says it went to ana directly, and its fee', line.direct === 'ana' && line.fee === 0.25 && line.family === 'coil' && line.amount === 5 && line.holder === 'cai', line);
ok('a fee on a line not paid direct is no fee', weigh.parseLine('IN — £5 · from cai · for coil · beach £0.25').fee === 0);
const lines = weigh.ledgerLines(BLOCKS['ledger:shore-tickets']);
const law = (makers) => ({ _: 'law', 7: { _: 'SUPPORT — x', 1: 'makers: ' + makers } });
const preps = { coil: weigh.prepare({ family: 'coil', law: law('ana, ben'), strings: {}, mirrors: {}, now: NOW }),
  plain: weigh.prepare({ family: 'plain', law: law('ana'), strings: {}, mirrors: {}, now: NOW }) };
const run = weigh.runLedger(lines, preps, { now: NOW });
ok('runLedger: coil\'s income counts the whole £5, the sum paid direct is £4.75, and only the 25p fee is held', run.families.coil.pence === 500 && run.direct === 475 && run.given === 25 + 1000 && run.shared === 1000, { families: run.families, direct: run.direct, given: run.given, shared: run.shared });
const earnedCoil = run.by.reduce((a, b) => a + (b.from.makers || 0), 0);
ok('…and no one is credited a penny of it: what is shared is plain\'s £10 alone', run.by.reduce((a, b) => a + b.earned, 0) + run.commons === 1000, { by: run.by, commons: run.commons, earnedCoil });
const ex = weigh.exitValues(lines, preps, { now: NOW });
ok('exitValues: coil\'s £5 stands in the direct pot, its fee in the beach\'s, none of it in coil\'s line', ex.pots.direct.coil === 500 && ex.pots.beach === 25 && !ex.pots.line.coil && ex.direct === 475, ex.pots);
const month = weigh.monthOf(lines, null, { now: NOW, share: 5 });
ok('monthOf: in £15, of it £5 paid direct, the beach\'s share 5% of £10 and the 25p fee', month.in === 1500 && month.direct === 500 && month.share === 50 + 25, month);
ok('coverOf: what cai put in buys the beach\'s share of it, the fee where it was paid direct', weigh.coverOf(lines, 'cai', { share: 5 }) === 25 + 50);
const tk = weigh.ticketsOf(lines, 'cai', { now: NOW });
ok('ticketsOf: the ticket holds as any other, and says whom it paid', tk.length === 2 && tk.find((t) => t.for === 'coil').direct === 'ana' && tk.find((t) => t.for === 'plain').direct === '', tk);

console.log('\npaid direct and given back (27 Dec 2026, thread:238)');
const backs = (fee) => [...lines, weigh.parseLine('IN — −£5 · from cai · for coil · held by cai · until 2027-01-16 · paid direct to ana · beach ' + fee + ' · refunded', '2026-12-17T21:30:00Z')];
const both = backs('−£0.25'), kept = backs('£0');
ok('ticketsOf: the ticket given back is gone, the other stands', weigh.ticketsOf(both, 'cai', { now: NOW }).map((t) => t.for).join() === 'plain' && weigh.ticketsOf(kept, 'cai', { now: NOW }).length === 1);
const rb = weigh.runLedger(both, preps, { now: NOW }), rk = weigh.runLedger(kept, preps, { now: NOW });
ok('runLedger: with the beach\'s fee given back too, nothing of the sale is left', rb.families.coil.pence === 0 && rb.direct === 0 && rb.given === 1000, { direct: rb.direct, given: rb.given });
ok('…and where the maker gave it back alone, the beach still holds its 25p, which the maker is out', rk.families.coil.pence === 0 && rk.direct === -25 && rk.given === 1025, { direct: rk.direct, given: rk.given });
const mb = weigh.monthOf(both, null, { now: NOW, share: 5 }), mk = weigh.monthOf(kept, null, { now: NOW, share: 5 });
ok('monthOf: in £10, none of it direct, the beach\'s share 5% of it, and the fee only where it was kept', mb.in === 1000 && mb.direct === 0 && mb.share === 50 && mk.share === 75, { mb, mk });

console.log('\n/tickets: anything a maker sells a ticket for, listed in made:<maker> beside their games and proposals');
const tr = await ticketsOf(['ana']);
const things = tr.by[0].things, sess = things.find((t) => t.name === 'a-session');
ok('a thing on made:ana stands, a thing, paid to ana directly at its own price', sess && sess.kind === 'thing' && sess.ticket.payee === 'ana' && sess.ticket.ticketPrices.join() === '5000' && sess.own, sess);
ok('…its line\'s words and its door kept as the list gives them', sess && sess.what === 'an hour with ana' && sess.page === 'https://happyseaurchin.com/ticket?for=a-session', sess);
ok('a name on two of a maker\'s lists is one card, as its first list gives it', things.filter((t) => t.name === 'coil').length === 1 && things.find((t) => t.name === 'coil').kind === 'game', things.map((t) => t.name + ':' + t.kind));
ok('the engine gives what a thing is from its law\'s opening words, for the line the door adds', thingOf('a-session', BLOCKS['function:a-session'], { ticketDays: 30, ticketPrices: [100], machine: 'test' }).about === 'an hour with ana');
ok('…and none where the law opens otherwise', thingOf('x', { _: 'Operator for x.' }, {}).about === '');

console.log(fails ? `\ncheck-paid-direct: ${fails} FAILED` : '\ncheck-paid-direct passed');
process.exit(fails ? 1 : 0);
