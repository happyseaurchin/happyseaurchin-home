/* games/ticket.js — THE TICKET GATE (10 Dec 2026, lane delve.1, thread 214, at David's GO on spine:make-plug-play
 * 1.1111118: 'go with the ticket gate, though it will be free for now, ie complementary tickets'). A plain script with
 * no page of its own, defining window.GameTicket (and a CommonJS module for checks): one call a game makes to ask whether
 * a player holds a live ticket for it, so the game can open its play, or a part of it (a cup's seat, a room), to those who
 * hold one, and say where to get one. A hosted game loads it from inside its sandbox as /games/ticket.js, beside
 * /games/lobby.js; a game hosted elsewhere loads https://happyseaurchin.com/games/ticket.js. Its words, ways:game-plug
 * 1.43123; its note, docs/pages/games-ticket-js.md.
 *
 *   GameTicket.check({ game, name })  →  Promise { ok, held, until, complimentary, free, price, door, why? }
 *       held: whether `name` holds a live ticket for `game` (or for anything), as the engine reads the shore's ledgers
 *       (https://happyseaurchin.com/api/engine?handle=&thing=, weigh.js ticketsOf); free: whether a ticket for it is
 *       complimentary just now, which it is while the beach's money is a test (function:financial-engine 5, 'test') or
 *       where the game's own law asks £0; price: the first price its terms offer, in pence; door: the page where a
 *       ticket is invested in, https://happyseaurchin.com/ticket?for=<game>.
 *   GameTicket.take({ game, name })   →  Promise { ok, held, until, error? }
 *       while tickets are complimentary, takes one in a tap: one line appended to the open test ledger,
 *       'IN — £0 · from <name> · for <game> · held by <name> · until <date> · complimentary', then reads again;
 *       when they are not, it takes nothing and answers { ok: false, door }, and the game sends the player to the door.
 *
 * Every call resolves and never throws; where the engine or the beach cannot be reached it answers { ok: false, error },
 * and a game decides for itself whether to let play go on (the gate is the game's to place, never forced on it). */
(function (root) {
  'use strict';
  var SITE = 'https://happyseaurchin.com';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var NAME = /^[A-Za-z0-9_-]{1,32}$/, GAME = /^[a-z0-9][a-z0-9-]{0,63}$/;
  var DAYS = 30;   // the beach's ticket while (function:financial-engine 5) where the engine names none
  var fetcher = function () { return (typeof fetch === 'function' ? fetch : null); };

  function bad(error, extra) { var o = { ok: false, error: error }; for (var k in (extra || {})) o[k] = extra[k]; return Promise.resolve(o); }
  function door(game) { return SITE + '/ticket?for=' + encodeURIComponent(game); }
  function clean(o) {
    o = o || {};
    var game = String(o.game || '').trim().toLowerCase(), name = String(o.name || '').trim();
    return { game: game, name: name, okGame: GAME.test(game), okName: NAME.test(name) };
  }

  function readEngine(game, name) {
    var f = fetcher(); if (!f) return Promise.reject(new Error('no fetch here'));
    var u = SITE + '/api/engine?thing=' + encodeURIComponent(game) + (name ? '&handle=' + encodeURIComponent(name) : '');
    return f(u, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('the engine answered ' + r.status);
      return r.json();
    });
  }

  function check(o) {
    var c = clean(o);
    if (!c.okGame) return bad('no game named', { held: false, door: SITE + '/ticket' });
    var d = door(c.game);
    return readEngine(c.game, c.okName ? c.name : '').then(function (e) {
      var t = (e && e.thing && e.thing.ticket) || null;
      var prices = (t && t.ticketPrices) || [], price = prices.length ? +prices[0] : null;
      var free = !!t && (t.machine === 'test' || price === 0);
      var mine = (e && e.tickets) || [];
      var hit = mine.filter(function (k) { return k.for === c.game || k.for === 'anything'; })
        .sort(function (a, b) { return String(b.until).localeCompare(String(a.until)); })[0] || null;
      var out = { ok: true, held: !!hit, until: hit ? hit.until : null, complimentary: !!(hit && hit.complimentary), free: free, price: price, door: d };
      if (!t) out.why = (e && e.thing && e.thing.why) || 'this game takes no ticket yet';
      return out;
    }, function (err) { return { ok: false, held: false, door: d, error: String(err && err.message || err) }; });
  }

  function take(o) {
    var c = clean(o);
    if (!c.okGame) return bad('no game named');
    if (!c.okName) return bad('a name first: a ticket is held by a name', { door: door(c.game) });
    return check(c).then(function (k) {
      if (!k.ok) return k;
      if (k.held) return { ok: true, held: true, until: k.until, complimentary: k.complimentary };
      if (!k.free) return { ok: false, held: false, door: k.door, error: 'tickets for this game are invested in at its door' };
      var f = fetcher(); if (!f) return { ok: false, error: 'no fetch here' };
      var now = new Date(), until = new Date(now.getTime() + DAYS * 864e5).toISOString().slice(0, 10);
      var line = 'IN — £0 · from ' + c.name + ' · for ' + c.game + ' · held by ' + c.name + ' · until ' + until + ' · complimentary';
      var entry = { _: line, 1: c.name, 2: '', 3: now.toISOString(), 4: c.game, 5: '0', 6: c.name };
      return f(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ block: 'ledger:test-till', append: true, content: entry }) })
        .then(function (r) {
          return r.json().catch(function () { return null; }).then(function (d) {
            if (!r.ok || (d && d.error)) throw new Error((d && (d.error || d.message)) || 'the beach answered ' + r.status);
          });
        })
        .then(function () { return check(c); })
        .then(function (k2) {
          // the engine's reading is cached for a few seconds, so a ticket just taken is said as held at once
          return { ok: true, held: true, until: (k2 && k2.until) || until, complimentary: true };
        }, function (err) { return { ok: false, held: false, door: door(c.game), error: String(err && err.message || err) }; });
    });
  }

  var API = { check: check, take: take, door: door, _set: function (o) { if (o && o.fetch) fetcher = function () { return o.fetch; }; if (o && o.site) SITE = o.site; if (o && o.beach) BEACH = o.beach; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.GameTicket = API;
})(typeof window !== 'undefined' ? window : this);
