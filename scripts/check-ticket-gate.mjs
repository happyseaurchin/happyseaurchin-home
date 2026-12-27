#!/usr/bin/env node
/* scripts/check-ticket-gate.mjs — the ticket gate, games/ticket.js, checked offline (10 Dec 2026, lane delve.1, thread 214):
 * the real engine (api/engine.js, weigh.js) over a stand-in beach that holds the money law and the keeper's dials as they
 * stood on 10 December 2026 (money a test, so every ticket complimentary; the default £1, and £10 a cup beneath it), a
 * game whose law names its makers, one whose law asks all three of a game's tickets (open play, a cup, a cup's entry;
 * ways:tickets 2.17), and the open test ledger, which the gate's take() appends to. Nothing reaches the network; the
 * beach and the site are answered here.
 *   node scripts/check-ticket-gate.mjs
 * Exits 1 on any failure. */
import { createRequire } from 'node:module';
import { engineOf } from '../api/engine.js';
const require = createRequire(import.meta.url);
const GT = require('../games/ticket.js');
const weigh = require('../weigh.js');

const SITE = 'https://happyseaurchin.com', BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const LAW = {"1": "switch: keeper · happyseaurchin · till:happyseaurchin — ONE SWITCH for the engine and every game's till: the keeper's own block, till:happyseaurchin, under the keeper's key and flipped in any game's drawer, holds its three dials, which every page reads: who sees money (1: off, nobody, every page as it was before the engine; keeper, only the device signed as the keeper, to try it first; on, everyone); who pays a test sum (2: the player, or a handle paying for every one); and test or real (3: a test takes no money anywhere; real takes the ticket machine 5 names). The word before it, keeper · happyseaurchin, stands for any reader that does not yet read the block. What the switch changes is how live a person's pages stay and how often they read the beach, by the tier their tickets give them (3 and 4), and whether money is real.", "2": "ledgers: shore, shore-tickets, till, test-till — the ledgers the engine reads, ledger:<name>, separated by commas, read together as the one ledger at the shore (financial-engine 5): shore, the keeper's, for sums written by hand and rewards paid; shore-tickets, the ticket machine's, where each card payment lands as its ticket's IN line, written by the machine alone under its own key (pscale-commons/ticketing-agent, a product's shore_ledger); till, the beach's own ledger for sums the keeper put in by hand at a game's till under the keeper's key (thread:155); test-till, the open test ledger of every till and of /ticket, whose lines anyone can write and nothing is charged for, read only while money is a test (1), so a test ticket can be tried end to end and no test line counts once money is real.", "3": "free: idle 10 min · refresh as the page asks — plex 0 and 1, the £0 ticket a handle carries from the moment it is bound, subsidised by everyone who pays (David, 5 December 2026: 'they are operating with £0 ticket ... plex 1 is effectively subsidised by others'): the beach exactly as it ran before the engine, a page pausing after this long with nobody there and otherwise reading at its own pace. Paying never takes anything away; it only adds (4). The refresh floor stays in the code, at 0, for the day the beach's costs call for it.", "4": "covered: idle 60 min · refresh as the page asks · plex 2 £1 · plex 3 £5 · plex 4 £10 — what paying adds: every page stays live this long with nobody there, and reads at its own pace, for anyone keeping the beach live (≈, a monthly sum for the beach itself, 'for the beach', offered at each plex rung at the sum named, the person's own rung first, and never asked of plex 0 or 1, who hold the £0 ticket); and the same on a thing's own pages, and its live play, for anyone holding a ticket for that thing (5). Paying for one thing never covers the rest of the beach; keeping the beach live covers it all (financial-engine 1.111).", "5": {"_": "ticket: 30 days · £1, £10, £50 · test — a ticket for one thing, the door 'pay for this' at https://happyseaurchin.com/ticket?for=<thing> (financial-engine 2.1 and 2.13): its while from the moment its line landed, where the line names no 'until <date>'; the prices offered, the first the default (£1 at David's word on 10 December 2026, 'Yes, make the default £1 too'; £5 before it); and how it is paid: test, its line written in the till's open test ledger and nothing charged, or the ticket machine's address (https://<machine>/share/ticket), where Stripe takes the money and the machine writes the line at the shore. A thing's own law may name its own, a line opening 'ticket:' with a price and a while; a game's that says 'opens open play' is asked for by its open games, its world and its list of teams, and a game's cup ticket stands beneath (5.1; ways:tickets 2.17). The same terms serve 'everything' (?for=anything) and a thing's points (&as=makers, players or bringers).", "1": "cup ticket: £10 a cup — the price of making one cup of a game whose own law asks a cup ticket and names no price of its own (David, 10 December 2026: 'And £10 to create a cup across any game? … These are recommended defaults, and then the actual creator decides'). A game's law asks it in one line, 'cup ticket: £10 a cup — set by <maker>, <date>', and its maker may ask more ('perhaps they want £100 or £1000 for anyone to set up a tournament cup with their game … Proper investment up front'); a game whose law asks none makes its cups free. Bought by whoever makes the cup and spent by the cup it makes, its line 'IN — £10 · from <h> · for <game> · a cup · held by <h>', shared as any ticket for the game is (7, or the game's own weights); a cup's entries are its own maker's to price, at the cup (ways:tickets 2.17)."}, "6": "beach share: 5 — the beach's share of every sum, in percent, the same in every split on this beach, which pays the bills as they land (financial-engine 1.11113).", "7": "weights: 10 10 75 5 — the default split for a thing whose law names none, in weigh.js's order: players, bringers, makers, the beach (financial-engine 1.13).", "8": "bills: parts 1.21, 2 — where the month's bills are read: weft's newest burn run for this month, burn:<month>:weft, else its projection, tree:burn:weft:<month>; the parts counted are the router (1.21) and everything of the home beach (2), the Claude plan and the other beaches standing beside the beach's own base (financial-engine 3).", "9": "PROVENANCE — founded 5 December 2026 by weft (Claude Code, a cloud seat, lane financial-engine) at David's 'Can you actually build the engine? Is it operational?!', the numbers financial-engine names, with the switch at keeper so it runs first on David's own device. Under weft's key; David says a number and weft writes it.", "_": "Operator for financial-engine: the money engine as it runs, the numbers its code reads. The engine itself is laid out at financial-engine; its working is weigh.js and its one reading is https://happyseaurchin.com/api/engine, which reads this block on every call, so a number here changes the engine with one write and no deploy. Each line opens with its name, a colon and its value; what follows ' — ' says what it does."};
const TILL = {"1": "till: keeper — off: the till shown to nobody; keeper: shown only on a device signed as happyseaurchin; on: shown to everyone. Every ticket is a test, nothing charged, until real money is switched on apart from this.", "2": "paid by: player — whose money a ticket is: player, the one who puts it in; or happyseaurchin, paying for every ticket while the player still chooses the game and the sum.", "3": "money: test — test: every sum goes into the open test ledger, ledger:test-till, anyone's line, nothing charged; real: into the beach's own ledger, ledger:till, under happyseaurchin's key, so only the keeper puts a sum in (with the key his device keeps), each sum shared as the weightings stand when someone asks for their part at Shore, paid by hand.", "4": "things: forage — the things that take money, which 'Everyone' spans (money for anything, shared among them by the time people give each, then by each one's own law); a thing joins by a SUPPORT line in its law and its name here.", "9": "Founded 27 November 2026 by weft (Claude Code, a cloud seat, lane coil.1) through happyseaurchin's own connector, at his word: 'I need a way to switch it on/off centrally, or to effectively pay for it myself in some way.' Change a line and every game's till follows as its drawer next opens.", "_": "THE TILL'S SWITCH — happyseaurchin's, as the beach's keeper: one switch for the till in every game's drawer at happyseaurchin.com (games/wrap.js; thread:155), read as a drawer opens; where it cannot be read, the till stays shut. 1 who sees the till, 2 whose money a ticket is."};
const BLOCKS = {
  'function:financial-engine': LAW,
  'till:happyseaurchin': TILL,
  'function:gatesy': { _: 'THE LAW of gatesy — a game for the gate\'s check.', 1: 'mode: game', 3: 'room: pool:gatesy',
    7: { _: 'SUPPORT — share what is paid for gatesy among the four columns as they stand when it lands', 1: 'makers: ann' } },
  'function:priced': { _: 'THE LAW of priced — a game with a ticket of its own.', 1: 'mode: game',
    7: { _: 'SUPPORT — share what is paid for priced', 1: 'makers: ann', 2: 'ticket: 30 days · £1 · opens its play — set by ann, 2026-12-10' } },
  'function:footy': { _: 'THE LAW of footy — a game that asks all three tickets.', 1: 'mode: game',
    9: { _: 'PROVENANCE', 1: { _: 'SUPPORT — share what is paid for footy', 1: 'makers: ann', 2: 'ticket: 30 days · £1 · opens open play — set by ann, 2026-12-10', 3: 'cup ticket: £100 a cup — set by ann, 2026-12-10' } } },
  'function:plain-cup': { _: 'THE LAW of plain-cup — asks a cup ticket and names no price.', 1: 'mode: game',
    7: { _: 'SUPPORT — share what is paid for plain-cup', 1: 'makers: ann', 2: 'cup ticket: a cup — set by ann, 2026-12-10' } },
  'ledger:test-till': { _: 'THE OPEN TEST LEDGER — anyone\'s line, nothing charged.' },
};
// A GAME'S CUPS, read as the cup's own page reads them (games/cup.js): the keeper's register first, then a cup made on the
// page, its terms the first terms line of its own log (11 Dec 2026, lane tickets-real.1)
const NOW = new Date('2026-12-10T16:30:00Z');
BLOCKS['cups:footy'] = { _: 'THE CUPS of footy, the keeper\'s register.',
  1: 'spring · Spring Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry 2 credits a player · weights 70 15 10 5',
  2: 'trial · Trial Cup · final 2026-12-08T20:00:00Z · 2 a side · 3 min matches · every 10 min · entry £2 a player · weights 70 15 10 5',
  3: 'freebie · Freebie Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry 0 credits a player · weights 70 15 10 5',
  4: 'gone · off' };
// a cup someone made, which the keeper's register calls off: its log stands, and the keeper's line wins
BLOCKS['cup:footy:gone'] = { _: 'THE LOG of a made cup the keeper called off.',
  1: { _: 'gone · Gone Cup · final 2026-12-13T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry £3 a player · weights 70 15 10 5', 1: 'terms', 2: 'lock', 3: '2026-12-10T10:00:00Z', 4: 'Bo' } };
BLOCKS['cup:footy:made'] = { _: 'THE LOG of the made cup.',
  1: { _: 'made · Made Cup · final 2026-12-12T21:00:00Z · 2 a side · 3 min matches · every 20 min · entry £5 a player · weights 70 15 10 5', 1: 'terms', 2: 'lock', 3: '2026-12-10T10:00:00Z', 4: 'Ann' } };
const posted = [];
function respond(status, body) { return Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) }); }
function nextSlot(b) { for (let i = 1; i <= 9; i++) if (!(String(i) in b)) return String(i); return null; }
async function fakeFetch(url, init) {
  const u = new URL(String(url));
  if (u.origin === SITE && u.pathname === '/api/engine') {
    const out = await engineOf({ handle: u.searchParams.get('handle') || '', thing: (u.searchParams.get('thing') || '').toLowerCase(), cup: (u.searchParams.get('cup') || '').toLowerCase(), now: NOW });
    return respond(200, out);
  }
  if (u.origin + u.pathname === BEACH) {
    if (init && init.method === 'POST') {
      const body = JSON.parse(init.body); posted.push(body);
      const b = BLOCKS[body.block]; if (!b) return respond(404, { error: 'not found' });
      const s = nextSlot(b); if (!s) return respond(409, { error: 'full' });
      b[s] = body.content; return respond(200, { ok: true, slot: s });
    }
    const name = u.searchParams.get('block');
    return name in BLOCKS ? respond(200, JSON.parse(JSON.stringify(BLOCKS[name]))) : respond(404, { error: 'block not found' });
  }
  return respond(404, { error: 'nowhere: ' + url });
}
globalThis.fetch = fakeFetch;
GT._set({ fetch: fakeFetch, site: SITE, beach: BEACH });

let fails = 0; const ok = (n, c, d) => { if (!c) fails++; console.log((c ? '  ✓ ' : '  ✗ ') + n + (!c && d !== undefined ? ' — ' + JSON.stringify(d) : '')); };

console.log('the engine');
const L = ['IN — £0 · from pia · for tank · held by pia · until 2027-01-09 · complimentary', 'IN — £0 · from bo · for tank · held by bo · until 2027-01-09'].map((t) => weigh.parseLine(t, '2026-12-10T15:00:00Z'));
ok('a £0 line that says complimentary is a ticket', weigh.ticketsOf(L, 'pia', { now: new Date('2026-12-10T16:00:00Z') }).length === 1);
ok('a £0 line that does not say so is no ticket', weigh.ticketsOf(L, 'bo', { now: new Date('2026-12-10T16:00:00Z') }).length === 0);

console.log('\nthe gate, while money is a test');
let k = await GT.check({ game: 'gatesy', name: 'pia' });
ok('check: pia holds no ticket yet, and tickets are complimentary', k.ok && k.held === false && k.free === true && k.door === SITE + '/ticket?for=gatesy&held_by=pia&from=pia', k);
let t = await GT.take({ game: 'gatesy', name: 'pia' });
ok('take: one complimentary ticket, taken in a tap', t.ok && t.held && t.complimentary && posted.length === 1 && /^IN — £0 · from pia · for gatesy · held by pia · until \d{4}-\d\d-\d\d · complimentary$/.test(posted[0].content._), { t, posted });
k = await GT.check({ game: 'gatesy', name: 'pia' });
// thirty days from the moment it is taken, by the real clock take() counts from (written on 10 December as 2027-01-09)
ok('check: pia holds it now, complimentary, for thirty days', k.ok && k.held && k.complimentary && k.until.slice(0, 10) === new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), k);
t = await GT.take({ game: 'gatesy', name: 'pia' });
ok('take again: nothing more written, she holds it already', t.ok && t.held && posted.length === 1, { t, n: posted.length });
k = await GT.check({ game: 'gatesy', name: 'bo' });
ok('check: bo, who took none, holds none', k.ok && !k.held, k);
k = await GT.check({ game: 'tank', name: 'pia' });
ok('check: a ticket for one game opens no other', k.ok && !k.held, k);

console.log('\na game\'s three tickets (ways:tickets 2.17), while money is a test');
ok('the beach\'s default ticket is £1 now, £10 and £50 after it', JSON.stringify((await engineOf({ thing: 'gatesy', now: new Date('2026-12-10T16:30:00Z') })).law.ticketPrices) === '[100,1000,5000]');
ok('a player\'s name is held as a handle: Calm Heron is Calm-Heron', GT.holder('Calm Heron') === 'Calm-Heron' && GT.holder('A') === 'player-A' && GT.holder('  ') === '');
k = await GT.check({ game: 'gatesy', name: 'Calm Heron' });
ok('open play: a game whose ticket opens only its pages asks nothing of its open games', k.ok && k.gated === false, k);
k = await GT.check({ game: 'footy', name: 'Calm Heron' });
ok('open play: a game whose ticket opens open play asks it, £1 for 30 days, free for now', k.ok && k.gated && !k.held && k.free && k.price === 100 && k.days === 30, k);
let n0 = posted.length;
t = await GT.take({ game: 'footy', name: 'Calm Heron' });
ok('open play: taken in a tap, its line for the game itself', t.ok && t.held && posted.length === n0 + 1 && /^IN — £0 · from Calm-Heron · for footy · held by Calm-Heron · until \d{4}-\d\d-\d\d · complimentary$/.test(posted[n0].content._), posted[n0] && posted[n0].content._);
k = await GT.check({ game: 'footy', name: 'Calm Heron' });
ok('open play: held now', k.ok && k.held && k.complimentary, k);
k = await GT.check({ game: 'footy', name: 'Bo', kind: 'cup' });
ok('a cup: the game\'s own price, £100 a cup, free for now; none held', k.ok && k.gated && !k.held && k.free && k.price === 10000 && k.tickets.length === 0, k);
n0 = posted.length;
t = await GT.take({ game: 'footy', name: 'Bo', kind: 'cup' });
ok('a cup: taken in a tap, its line saying a cup, and the moment it landed handed back', t.ok && t.landed && /^IN — £0 · from Bo · for footy · a cup · held by Bo · until \d{4}-\d\d-\d\d · complimentary$/.test(posted[n0].content._) && posted[n0].content['3'] === t.landed, { t, line: posted[n0] && posted[n0].content._ });
k = await GT.check({ game: 'footy', name: 'Bo', kind: 'cup' });
ok('a cup: held, the ticket named by when it landed, for the cup that spends it', k.ok && k.held && k.tickets.length === 1 && k.tickets[0].landed === t.landed, k);
n0 = posted.length;
await new Promise((r) => setTimeout(r, 5));   // two taps are never in one millisecond, and a ticket is known by when it landed
const t2 = await GT.take({ game: 'footy', name: 'Bo', kind: 'cup' });
ok('a cup: taken again, a second one (a ticket makes one cup)', t2.ok && posted.length === n0 + 1 && t2.landed && t2.landed !== t.landed);
k = await GT.check({ game: 'footy', name: 'Bo' });
ok('a cup ticket opens no open play', k.ok && k.gated && !k.held, k);
k = await GT.check({ game: 'plain-cup', name: 'Bo', kind: 'cup' });
ok('a cup ticket that names no price takes the beach\'s, £10 a cup (financial-engine 5.1)', k.ok && k.gated && k.price === 1000, k);
k = await GT.check({ game: 'gatesy', name: 'Bo', kind: 'cup' });
ok('a game whose law asks no cup ticket makes its cups free', k.ok && !k.gated, k);
k = await GT.check({ game: 'footy', name: 'Cy', kind: 'entry', cup: 'sunday', price: 200 });
ok('an entry: the cup\'s own price, £2 a player, free for now', k.ok && k.gated && !k.held && k.free && k.price === 200, k);
n0 = posted.length;
t = await GT.take({ game: 'footy', name: 'Cy', kind: 'entry', cup: 'sunday', until: '2026-12-14' });
ok('an entry: taken in a tap, held until the day after the final', t.ok && /^IN — £0 · from Cy · for footy · cup sunday · held by Cy · until 2026-12-14 · complimentary$/.test(posted[n0].content._), posted[n0] && posted[n0].content._);
k = await GT.check({ game: 'footy', name: 'Cy', kind: 'entry', cup: 'sunday', price: 200 });
ok('an entry: held for that cup', k.ok && k.held, k);
k = await GT.check({ game: 'footy', name: 'Cy', kind: 'entry', cup: 'monday', price: 200 });
ok('an entry for one cup opens no other', k.ok && !k.held, k);
k = await GT.check({ game: 'footy', name: 'Cy', kind: 'entry', cup: 'sunday', price: 0 });
ok('a free cup asks no entry', k.ok && !k.gated, k);
ok('each ticket\'s door says what it is for', GT.door({ game: 'footy', kind: 'cup' }) === SITE + '/ticket?for=footy&kind=cup' && GT.door({ game: 'footy', kind: 'entry', cup: 'sunday', price: 200 }) === SITE + '/ticket?for=footy&cup=sunday&amount=200' && GT.door('footy') === SITE + '/ticket?for=footy');

console.log('\na place in a cup, priced from the cup\'s own terms (the engine\'s thing.entry)');
let e = (await engineOf({ thing: 'footy', cup: 'spring', now: NOW })).thing.entry;
ok('the keeper\'s cup: its entry, £2 a player (credits read as pounds), held until the day after its final', e && e.ticketPrices.join() === '200' && e.until === '2026-12-14' && e.final === '2026-12-13T21:00:00.000Z' && e.machine === 'test' && !e.why, e);
e = (await engineOf({ thing: 'footy', cup: 'made', now: NOW })).thing.entry;
ok('a cup made on the page: its entry from its own log, £5', e && e.ticketPrices.join() === '500' && e.until === '2026-12-13', e);
e = (await engineOf({ thing: 'footy', cup: 'trial', now: NOW })).thing.entry;
ok('a cup whose final is played offers no entry, and says why', e && !e.ticketPrices.length && /played its final/.test(e.why), e);
e = (await engineOf({ thing: 'footy', cup: 'freebie', now: NOW })).thing.entry;
ok('a cup that asks no entry says so', e && !e.ticketPrices.length && /asks no entry/.test(e.why) && e.final, e);
e = (await engineOf({ thing: 'footy', cup: 'gone', now: NOW })).thing.entry;
ok('a made cup the keeper\'s register calls off offers no entry', e && !e.ticketPrices.length && /called off/.test(e.why), e);
e = (await engineOf({ thing: 'footy', cup: 'nosuch', now: NOW })).thing.entry;
ok('a cup that stands nowhere offers no entry', e && !e.ticketPrices.length && /no cup named nosuch/.test(e.why) && !e.final, e);
ok('no cup asked, no entry read', !('entry' in (await engineOf({ thing: 'footy', now: NOW })).thing));
k = await GT.check({ game: 'footy', name: 'Fay', kind: 'entry', cup: 'spring', price: 500 });
ok('the gate prices an entry as the engine reads its cup, never as the caller says', k.ok && k.gated && k.price === 200 && /&cup=spring&amount=200&held_by=Fay&from=Fay$/.test(k.door), k);
k = await GT.check({ game: 'footy', name: 'Fay', kind: 'entry', cup: 'freebie', price: 200 });
ok('a cup the engine knows to be free asks no entry, whatever the caller says', k.ok && !k.gated && /asks no entry/.test(k.why), k);
ok('the door names the player as the game knows them, so a ticket paid there is held by that name', GT.door({ game: 'footy', name: 'Calm Heron' }) === SITE + '/ticket?for=footy&held_by=Calm-Heron&from=Calm-Heron' && GT.door({ game: 'footy', kind: 'cup', name: 'Calm Heron' }) === SITE + '/ticket?for=footy&kind=cup&held_by=Calm-Heron&from=Calm-Heron');

console.log('\nthe gate, once money is real');
TILL['3'] = 'money: real — every sum at the shore';
// real money needs both: the keeper's dial turned, and the law's ticket line naming the machine instead of 'test'
LAW['5'] = typeof LAW['5'] === 'string' ? LAW['5'].replace(/·\s*test\b/, '· https://tickets.example/share/ticket') : { ...LAW['5'], _: LAW['5']._.replace(/·\s*test\b/, '· https://tickets.example/share/ticket') };
k = await GT.check({ game: 'priced', name: 'cy' });
ok('check: a game whose own ticket is £1 is not free once money is real', k.ok && !k.held && k.free === false && k.price === 100, k);
n0 = posted.length;
t = await GT.take({ game: 'priced', name: 'cy' });
ok('take: nothing written; the player is sent to the door', !t.ok && t.door === SITE + '/ticket?for=priced&held_by=cy&from=cy' && posted.length === n0, t);
k = await GT.check({ game: 'footy', name: 'Dee', kind: 'cup' });
ok('a cup is not free once money is real', k.ok && k.gated && !k.free && k.price === 10000, k);
t = await GT.take({ game: 'footy', name: 'Dee', kind: 'cup' });
ok('a cup ticket: nothing written; sent to its door', !t.ok && t.door === SITE + '/ticket?for=footy&kind=cup&held_by=Dee&from=Dee' && posted.length === n0, t);
k = await GT.check({ game: 'footy', name: 'Dee', kind: 'entry', cup: 'sunday', price: 200 });
ok('an entry is not free once money is real', k.ok && k.gated && !k.free, k);
e = (await engineOf({ thing: 'footy', cup: 'spring', now: NOW })).thing.entry;
ok('once money is real an entry names the machine, for it to read the price from', e && e.machine === 'https://tickets.example/share/ticket' && e.ticketPrices.join() === '200', e);
k = await GT.check({ game: 'footy', name: 'Fay', kind: 'entry', cup: 'spring', price: 200 });
ok('once money is real, the engine\'s entry is not free and sends the player to its door', k.ok && k.gated && !k.free && k.price === 200, k);

console.log('\na ticket paid for and given back (27 Dec 2026, thread:238): its own line again with a minus sum, as the machine writes it');
const sale = (who, what = 'footy', until = '2027-01-09', sum = '£1') => `IN — ${sum} · from ${who} · for ${what} · held by ${who} · until ${until}`;
const back = (line) => line.replace('£', '−£') + ' · refunded';
const at = (i) => `2026-12-10T1${i}:00:00.000Z`;
const ledger = (...lines) => { BLOCKS['ledger:shore-tickets'] = Object.assign({ _: 'THE SHORE\'S LEDGER' }, ...lines.map((l, i) => ({ [i + 1]: typeof l === 'string' ? { _: l, 3: at(i) } : l }))); };
const holds = (name, q) => GT.check({ game: 'footy', name, ...q }).then((c) => c.tickets.length);
ledger(sale('Gil'));
ok('paid for, it opens the game', (await holds('Gil')) === 1);
ledger(sale('Gil'), back(sale('Gil')));
ok('given back, it opens nothing', (await holds('Gil')) === 0);
ok('…and the money in this month is back to nothing', (await engineOf({ now: NOW })).month.in === 0);
ledger(sale('Gil'), back(sale('Gil')), sale('Gil'));
ok('bought again after that, it opens the game again', (await holds('Gil')) === 1);
ledger(sale('Gil'), sale('Gil'), back(sale('Gil')));
ok('two bought and one given back leaves one', (await holds('Gil')) === 1);
ledger(sale('Gil'), back(sale('Hal')), back(sale('Gil', 'priced')), back(sale('Gil', 'footy · cup sunday')), back(sale('Gil', 'footy', '2027-01-08')), back(sale('Gil', 'footy', '2027-01-09', '£0.40')));
ok('somebody else\'s, or one for another thing, cup or while, or a part of the sum, leaves it standing', (await holds('Gil')) === 1);
ledger(sale('Gil', 'footy · a cup', '2027-01-09', '£100'), sale('Gil', 'footy · cup sunday', '2026-12-14', '£2'), back(sale('Gil', 'footy · a cup', '2027-01-09', '£100')));
ok('a cup given back makes no cup, and a place in one still stands', (await holds('Gil', { kind: 'cup' })) === 0 && (await holds('Gil', { kind: 'entry', cup: 'sunday', price: 200 })) === 1);
const cupLine = sale('Gil', 'footy · a cup', '2027-01-09', '£100');
ledger(cupLine, cupLine, { _: back(cupLine), 3: at(4), 7: at(1) });
k = await GT.check({ game: 'footy', name: 'Gil', kind: 'cup' });
ok('of two the same, the one whose moment the refund names is the one that ends, so a ticket spent on a cup is not ended for another', k.tickets.length === 1 && k.tickets[0].landed === at(0), k.tickets);
ledger({ _: sale('Gil'), 3: at(0) }, { _: sale('Gil'), 3: at(0) });
ok('one payment whose line was sent twice is one ticket and one sum', (await holds('Gil')) === 1 && (await engineOf({ now: NOW })).month.in === 100);
ledger({ _: sale('Gil'), 3: at(0) }, { _: sale('Gil'), 3: at(0) }, { _: back(sale('Gil')), 3: at(3), 7: at(0) });
ok('…and given back, it opens nothing', (await holds('Gil')) === 0 && (await engineOf({ now: NOW })).month.in === 0);
ledger(sale('Gil'), { _: back(sale('Gil')), 3: at(3), 7: at(9) });
ok('a refund that names a sale not in the ledger ends no other', (await holds('Gil')) === 1);
delete BLOCKS['ledger:shore-tickets'];

console.log('\na thing whose law asks no ticket is free, and never sold (27 Dec 2026, thread:238)');
const soldAt = async (thing) => (await engineOf({ thing, now: NOW })).thing.ticket;
t = await soldAt('gatesy');
ok('in real money it is free and not on sale, and says so in words a person reads', t.free === true && t.notOnSale === 'gatesy is free to everyone: it asks no ticket, so there is nothing to pay for', t);
t = await soldAt('priced');
ok('…a thing whose law sets its own ticket is on sale as before', !t.free && !t.notOnSale && t.ticketPrices.join() === '100', t);
k = await GT.check({ game: 'gatesy', name: 'cy' });
ok('…and its open games ask nothing, as before', k.ok && k.gated === false, k);
const was = TILL['1'];
TILL['1'] = 'till: on'; t = await soldAt('gatesy');
ok('once the switch reaches everyone its ticket opens something, and it is on sale again', !t.free && !t.notOnSale, t);
TILL['1'] = was; TILL['3'] = 'money: test'; t = await soldAt('gatesy');
ok('in a test, which charges nothing, it stays as it was', !t.free && !t.notOnSale && t.machine === 'test', t);
TILL['3'] = 'money: real — every sum at the shore';
const { thingOf, lawOf } = await import('../api/engine.js');
const paged = thingOf('paged', { _: 'THE LAW of paged.', 7: { _: 'SUPPORT — share it', 1: 'makers: ana', 2: 'ticket: 14 days · £1 · opens him live — set by ana. Sold from his page alone, and only while he answers' } }, { ...lawOf(LAW), switch: 'keeper' }).ticket;
ok('a ticket its law says is sold from its own page alone is marked so, and stays on sale there', paged.elsewhere === true && !paged.notOnSale && !paged.free, paged);

console.log('\nthe gate refuses what it should');
ok('take with no name is refused', !(await GT.take({ game: 'gatesy', name: '' })).ok);
ok('check with no game is refused', !(await GT.check({ game: '', name: 'pia' })).ok);
const down = await (async () => { GT._set({ fetch: () => Promise.reject(new Error('offline')) }); const r = await GT.check({ game: 'gatesy', name: 'pia' }); GT._set({ fetch: fakeFetch }); return r; })();
ok('where the engine cannot be reached it answers, never throws', down.ok === false && /offline/.test(down.error) && down.door, down);

console.log(fails ? '\ncheck-ticket-gate: ' + fails + ' FAILED' : '\ncheck-ticket-gate passed');
process.exit(fails ? 1 : 0);
