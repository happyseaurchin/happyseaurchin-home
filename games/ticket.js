/* games/ticket.js — THE TICKET GATE (10 Dec 2026, lane delve.1, thread 214, at David's GO on spine:make-plug-play
 * 1.1111118: 'go with the ticket gate, though it will be free for now, ie complementary tickets'). A plain script with
 * no page of its own, defining window.GameTicket (and a CommonJS module for checks): one call a game makes to ask whether
 * a player holds a live ticket for it, so the game can open its play, or a part of it, to those who hold one, and say
 * where to get one. A hosted game loads it from inside its sandbox as /games/ticket.js (the lobby loads it itself); a
 * game hosted elsewhere loads https://happyseaurchin.com/games/ticket.js. Its words, ways:game-plug 1.43123 and
 * ways:tickets 2.17; its note, docs/pages/games-ticket-js.md.
 *
 * A GAME'S THREE TICKETS (the same day, at David's 'let's enable the ticket system. How about £1 ticket for playing in
 * the open world? … And £10 to create a cup across any game? And then the creator of the cup sets the ticket price for
 * registering in a cup game? These are recommended defaults, and then the actual creator decides'), each a kind here:
 *   open    the game itself: its open games, its world and its list of teams, where its law's ticket line says
 *           'opens open play' (£1 for 30 days, as recommended); a game with friends by its link stays free
 *   cup     one cup made of the game, where its law names a 'cup ticket:' line (£10 a cup, as recommended, or what its
 *           maker asks: £100, £1000); bought by whoever makes the cup and spent by the cup it makes
 *   entry   a place in one cup, at the price its maker set in its terms ('entry £2 a player'), held until its final
 *
 *   GameTicket.check({ game, name, kind, cup, price })  →  Promise { ok, gated, held, until, complimentary, free,
 *       price, days, door, tickets, why? }
 *       gated: whether this ticket is asked for at all (a game whose law names none plays free); held: whether `name`
 *       holds a live one, as the engine reads the shore's ledgers (https://happyseaurchin.com/api/engine?handle=&thing=,
 *       weigh.js ticketsOf); free: whether it is complimentary just now, which it is while the beach's money is a test
 *       (function:financial-engine 5, 'test') or where its price is £0; price: the first price its terms offer, in
 *       pence; tickets: the ones held of this kind, each with the moment it landed (a cup's maker tells a spent cup
 *       ticket from an unspent one by the cups that name it); door: the page where a ticket is invested in.
 *   GameTicket.take({ game, name, kind, cup, until })  →  Promise { ok, held, until, landed, complimentary, error? }
 *       while tickets are complimentary, takes one in a tap: one line appended to the open test ledger,
 *       'IN — £0 · from <name> · for <game>[ · a cup | · cup <name>] · held by <name> · until <date> · complimentary';
 *       a cup ticket is always taken afresh (the caller knows which it holds are spent); when tickets are not free, it
 *       takes nothing and answers { ok: false, door }, and the game sends the player to the door.
 *   GameTicket.holder(name)  →  the handle a ticket is held by, made from a player's name ('Calm Heron' → Calm-Heron)
 *   GameTicket.door({ game, kind, cup, price })  →  https://happyseaurchin.com/ticket?for=<game>[&kind=cup | &cup=…]
 *
 * Every call resolves and never throws; where the engine or the beach cannot be reached it answers { ok: false, error },
 * and a game decides for itself whether to let play go on (the gate is the game's to place, never forced on it). */
(function (root) {
  'use strict';
  var SITE = 'https://happyseaurchin.com';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var NAME = /^[A-Za-z0-9_-]{2,32}$/, GAME = /^[a-z0-9][a-z0-9-]{0,63}$/, CUP = /^[a-z0-9][a-z0-9-]{0,31}$/;
  var DAYS = 30;   // the beach's ticket while (function:financial-engine 5) where the engine names none
  var fetcher = function () { return (typeof fetch === 'function' ? fetch : null); };

  function bad(error, extra) { var o = { ok: false, error: error }; for (var k in (extra || {})) o[k] = extra[k]; return Promise.resolve(o); }
  /* a player's name as a handle: spaces become dashes, anything else not a handle's is dropped */
  function holder(name) {
    var h = String(name || '').trim().replace(/\s+/g, '-').replace(/[^A-Za-z0-9_-]/g, '').replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
    if (h.length === 1) h = 'player-' + h;
    return NAME.test(h) ? h : '';
  }
  function kindOf(k) { return k === 'cup' || k === 'entry' ? k : 'open'; }
  /* THE DOOR names the player as the game knows them (held by, and from, their name as a handle), so a ticket paid at
     the door lands under the same name the game checks, as a complimentary one does (11 Dec 2026, lane tickets-real.1) */
  function door(o) {
    if (typeof o === 'string') o = { game: o };
    o = o || {};
    var u = SITE + '/ticket?for=' + encodeURIComponent(String(o.game || ''));
    var kind = kindOf(o.kind), who = holder(o.name);
    if (kind === 'cup') u += '&kind=cup';
    if (kind === 'entry' && o.cup) u += '&cup=' + encodeURIComponent(o.cup) + (o.price > 0 ? '&amount=' + Math.round(o.price) : '');
    if (who) u += '&held_by=' + encodeURIComponent(who) + '&from=' + encodeURIComponent(who);
    return u;
  }
  function clean(o) {
    o = o || {};
    var game = String(o.game || '').trim().toLowerCase(), name = holder(o.name), kind = kindOf(o.kind);
    var cup = String(o.cup || '').trim().toLowerCase();
    return { game: game, name: name, kind: kind, cup: CUP.test(cup) ? cup : '', price: Math.max(0, Math.round(+o.price || 0)), until: o.until || '',
      okGame: GAME.test(game), okName: !!name };
  }

  function readEngine(game, name, cup) {
    var f = fetcher(); if (!f) return Promise.reject(new Error('no fetch here'));
    var u = SITE + '/api/engine?thing=' + encodeURIComponent(game) + (name ? '&handle=' + encodeURIComponent(name) : '') + (cup ? '&cup=' + encodeURIComponent(cup) : '');
    return f(u, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('the engine answered ' + r.status);
      return r.json();
    });
  }

  function check(o) {
    var c = clean(o);
    if (!c.okGame) return bad('no game named', { held: false, gated: false, door: SITE + '/ticket' });
    if (c.kind === 'entry' && !c.cup) return bad('no cup named', { held: false, gated: false, door: door(c) });
    var d = door(c);
    return readEngine(c.game, c.okName ? c.name : '', c.kind === 'entry' ? c.cup : '').then(function (e) {
      var th = (e && e.thing) || {}, law = (e && e.law) || {};
      var test = (law.money || (law.machine === 'test' ? 'test' : 'real')) !== 'real';
      /* an entry is priced as the engine reads the cup's own terms (thing.entry), the caller's price standing only where
         the engine says nothing of it */
      var known = c.kind === 'entry' && th.entry && th.entry.final ? th.entry : null;   // the engine found the cup
      var en = known && (known.ticketPrices || []).length ? known : null;
      var t = c.kind === 'open' ? th.ticket || null : c.kind === 'cup' ? th.cup || null
        : en ? { ticketDays: en.ticketDays || DAYS, ticketPrices: en.ticketPrices, machine: test ? 'test' : (en.machine || law.machine), until: en.until }
        : known ? null
        : { ticketDays: DAYS, ticketPrices: [c.price], machine: test ? 'test' : law.machine };
      var prices = (t && t.ticketPrices) || [], price = prices.length ? +prices[0] : null;
      var gated = c.kind === 'open' ? !!(t && t.opens && t.opens.kind === 'open') : c.kind === 'cup' ? !!t : price > 0;
      if (en) d = door({ game: c.game, kind: 'entry', cup: c.cup, price: price, name: c.name });
      var free = !!t && (t.machine === 'test' || price === 0);
      var mine = ((e && e.tickets) || []).filter(function (k) {
        if (c.kind === 'open') return (k.for === c.game && !k.use) || k.for === 'anything';
        if (c.kind === 'cup') return k.for === c.game && k.use === 'cup';
        return k.for === c.game && k.use === 'entry' && k.cup === c.cup;
      }).sort(function (a, b) { return String(b.until).localeCompare(String(a.until)); });
      var hit = mine[0] || null;
      var out = { ok: true, gated: gated, held: !!hit, until: hit ? hit.until : null, complimentary: !!(hit && hit.complimentary), free: free, price: price,
        days: (t && t.ticketDays) || DAYS, door: d, tickets: mine.map(function (k) { return { landed: k.landed, until: k.until, complimentary: !!k.complimentary, amount: k.amount }; }) };
      if (!t) out.why = c.kind === 'cup' ? (th.why || 'this game asks no ticket for a cup') : c.kind === 'entry' ? ((known && known.why) || 'this cup asks no entry') : (th.why || 'this game takes no ticket yet');
      return out;
    }, function (err) { return { ok: false, gated: false, held: false, door: d, error: String(err && err.message || err) }; });
  }

  function take(o) {
    var c = clean(o);
    if (!c.okGame) return bad('no game named');
    if (!c.okName) return bad('a name first: a ticket is held by a name', { door: door(c) });
    if (c.kind === 'entry' && !c.cup) return bad('no cup named');
    return check(c).then(function (k) {
      if (!k.ok) return k;
      if (k.held && c.kind !== 'cup') return { ok: true, held: true, until: k.until, complimentary: k.complimentary };
      if (!k.free) return { ok: false, held: false, door: k.door, error: 'tickets for this are invested in at its door' };
      var f = fetcher(); if (!f) return { ok: false, error: 'no fetch here' };
      var now = new Date(), days = k.days > 0 ? k.days : DAYS;
      var until = /^\d{4}-\d\d-\d\d/.test(String(c.until)) ? String(c.until).slice(0, 10) : new Date(now.getTime() + days * 864e5).toISOString().slice(0, 10);
      var use = c.kind === 'cup' ? ' · a cup' : c.kind === 'entry' ? ' · cup ' + c.cup : '';
      var line = 'IN — £0 · from ' + c.name + ' · for ' + c.game + use + ' · held by ' + c.name + ' · until ' + until + ' · complimentary';
      var landed = now.toISOString();
      var entry = { _: line, 1: c.name, 2: '', 3: landed, 4: c.game, 5: '0', 6: c.name };
      return f(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ block: 'ledger:test-till', append: true, content: entry }) })
        .then(function (r) {
          return r.json().catch(function () { return null; }).then(function (d) {
            if (!r.ok || (d && d.error)) throw new Error((d && (d.error || d.message)) || 'the beach answered ' + r.status);
          });
        })
        // the engine's reading is cached for a few seconds, so a ticket just taken is said as held at once
        .then(function () { return { ok: true, held: true, until: until + 'T23:59:59.000Z', landed: landed, complimentary: true }; },
          function (err) { return { ok: false, held: false, door: door(c), error: String(err && err.message || err) }; });
    });
  }

  var API = { check: check, take: take, door: door, holder: holder,
    _set: function (o) { if (o && o.fetch) fetcher = function () { return o.fetch; }; if (o && o.site) SITE = o.site; if (o && o.beach) BEACH = o.beach; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.GameTicket = API;
})(typeof window !== 'undefined' ? window : this);
