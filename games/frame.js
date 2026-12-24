/* The frame a hosted game plays in (ways:game-plug 4 and 2.31; lane plug.1, 27 Oct 2026). A game handed in at files:<game> and plugged
 * by the service is served at /games/<game>/game sandboxed (vercel.json: its own opaque origin, its only connections
 * the beach and this site's reads), and played here, at /games/<game>, inside an iframe sandboxed the same way, so
 * nothing it runs can read what this site keeps in the browser: the names and keys other pages keep, the vault's
 * cookies. What the game keeps for itself (its player's name and key, which the beach's voice keeps, its switches)
 * is kept here on its behalf, under games:<game>:, handed to the frame as it opens (its window.name, read once by
 * /games/bridge.js inside) and taken back from that frame alone, a change at a time, within a game's share. A live
 * game's lobby (games/lobby.js) also says which game of friends its player is in, and this page keeps it on its own
 * address (?with=<code>, or ?join=1 for an open one).
 *
 *   <iframe id="game" sandbox="allow-scripts …"></iframe>
 *   <script src="/games/frame.js" data-game="<game>"></script>
 *
 * A game with more than one version (games/versions.js; 24 Dec 2026, lane discovery.1) names the one to play as
 * data-version="v2", and its page is /games/<game>/v2/game, under the same sandbox. Without one, nothing differs. */
(function () {
  'use strict';
  var me = document.currentScript, GAME = String((me && me.getAttribute('data-game')) || '');
  var held = document.getElementById('game'), AT = String((me && me.getAttribute('data-version')) || '');
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME) || !held || (AT && !/^v\d{1,3}(-\d{1,3}){0,5}$/.test(AT))) return;
  var PRE = 'games:' + GAME + ':', KEYS = 200, VALUE = 20000, SHARE = 200000;
  function kept() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PRE) === 0) out[k.slice(PRE.length)] = localStorage.getItem(k);
      }
    } catch (e) {}
    return out;
  }
  function size(s) { var n = 0; for (var k in s) n += k.length + String(s[k]).length; return n; }
  /* a frame's name is read from it once, as it is made, so the frame is made here: the page's own iframe, its sandbox
   * and the rest as the page wrote them, given its name and then its address */
  var frame = document.createElement('iframe');
  for (var i = 0; i < held.attributes.length; i++) frame.setAttribute(held.attributes[i].name, held.attributes[i].value);
  frame.name = 'games-bridge:' + JSON.stringify({ game: GAME, store: kept() });
  frame.src = '/games/' + GAME + (AT ? '/' + AT : '') + '/game' + location.search + location.hash;
  held.parentNode.replaceChild(frame, held);
  window.addEventListener('message', function (e) {
    if (!frame.contentWindow || e.source !== frame.contentWindow) return;   // the game's own frame, and nothing else
    var m = e.data;
    if (!m || m.bridge !== 'games' || m.game !== GAME) return;
    try {
      if (m.op === 'set' && typeof m.key === 'string' && m.key.length <= 200 && typeof m.value === 'string' && m.value.length <= VALUE) {
        var s = kept(); s[m.key] = m.value;
        if (Object.keys(s).length > KEYS || size(s) > SHARE) return;   // past a game's share: kept for the visit only, inside
        localStorage.setItem(PRE + m.key, m.value);
      } else if (m.op === 'remove' && typeof m.key === 'string') {
        localStorage.removeItem(PRE + m.key);
      } else if (m.op === 'clear') {
        Object.keys(kept()).forEach(function (k) { localStorage.removeItem(PRE + k); });
      } else if (m.op === 'keep' && (m.act === 'wrap' || m.act === 'unwrap') && typeof m.value === 'string' && m.value.length <= VALUE) {
        keepFor(m);
      } else if (m.op === 'with') {
        /* the game a player is in, on this page's own address (games/lobby.js; lane multiplayer-flow.1, 7 Dec 2026):
           ?with=<code> for a game of friends, ?join=1 for an open one, neither at the front screen, so a reload, a
           link copied from the address bar or the drawer's Send the link land in the same game. Only those two
           words of this page's own query are ever set, and nothing is loaded or followed */
        var w = typeof m.value === 'string' ? m.value.toLowerCase() : '';
        if (w && !/^[a-z0-9][a-z0-9-]{0,31}$/.test(w)) return;
        /* and a cup's page, ?cup=<name> (games/cup.js; lane football.1, 8 Dec 2026), kept while it is open; an invite's
           one-time ?team= and ?from= are let go once the page has taken them up */
        var c = typeof m.cup === 'string' ? m.cup.toLowerCase() : null;
        if (c && !/^[a-z0-9][a-z0-9-]{0,31}$/.test(c)) return;
        var u = new URL(location.href);
        u.searchParams.delete('with'); u.searchParams.delete('join');
        if (c !== null) { u.searchParams.delete('cup'); u.searchParams.delete('team'); u.searchParams.delete('from'); if (c) u.searchParams.set('cup', c); }
        if (w) u.searchParams.set('with', w); else if (m.join === true) u.searchParams.set('join', '1');
        if (u.search !== location.search) history.replaceState(history.state, '', u.pathname + u.search + u.hash);
      }
    } catch (err) {}
  });
  /* THE SEAL'S KEEPING, for the game (21 Dec 2026, lane rc-blueprint.1; games/bridge.js). The beach's voice keeps a player's
   * key wrapped under a key the browser will not hand out, in the page's own IndexedDB (seal.js keep), and the game's opaque
   * origin has none; so the frame asks here. A key is wrapped under this site's own device key, the beach's seal.js loaded
   * once into this page as the site's other pages load it ('beach-keep' in this origin's IndexedDB, AES-GCM, never
   * extractable), and only the wrapped form goes back to be kept under games:<game>:. A blob is unwrapped only when it is one
   * this game itself keeps, and only for its own frame; nothing is ever kept here in plain text. */
  var SEAL = null;
  function seal() {
    if (window.beachSeal) return Promise.resolve(window.beachSeal);
    if (SEAL) return SEAL;
    SEAL = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://beach.happyseaurchin.com/button/seal.js'; s.async = true;
      s.onload = function () { if (window.beachSeal) res(window.beachSeal); else { SEAL = null; rej(new Error('no seal')); } };
      s.onerror = function () { SEAL = null; rej(new Error('no seal')); };
      document.head.appendChild(s);
    });
    return SEAL;
  }
  function keepFor(m) {
    function reply(value, error) {
      try { frame.contentWindow.postMessage({ bridge: 'games', game: GAME, op: 'kept', id: m.id, value: value, error: error }, '*'); } catch (e) {}
    }
    if (m.act === 'unwrap') {
      var s = kept(), mine = false;
      for (var k in s) if (s[k] === m.value) { mine = true; break; }
      if (!mine) return reply(null, 'not one this game keeps');
    }
    seal().then(function (S) { return m.act === 'wrap' ? S.keep.wrap(m.value) : S.keep.unwrap(m.value); })
      .then(function (v) { if (typeof v === 'string') reply(v); else reply(null, 'not kept'); }, function () { reply(null, 'not kept'); });
  }

  /* the beach's side of the game, around it and never inside it (24 Nov 2026, lane coil.1): /games/wrap.js lays a handle on
   * this page's left edge and the drawer it opens (share, your AI, the game's room, today's board); it reads no message
   * from the frame, and nothing it loads reaches into the game */
  var wrap = document.createElement('script');
  wrap.src = '/games/wrap.js'; wrap.setAttribute('data-game', GAME); wrap.async = true;
  document.body.appendChild(wrap);
})();
