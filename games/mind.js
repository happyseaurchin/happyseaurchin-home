/* games/mind.js — Claude for a hosted game, on the player's own key (24 Dec 2026, by keel, lane discovery.1). A hosted game is
 * sealed: it may reach the beach and this site and nothing else, and what it is given it could pass on. So a key is never
 * given to it. This stands on the frame page around the game, where the site keeps its own things: it holds the key, wrapped
 * (NOMAD's doors, /nomad/doors.js), asks for the game when the game asks (games/claude.js, inside), and hands back only what
 * was said, as it is written. The key goes to Anthropic and to nobody else.
 *
 * Off until the player brings a key for this game, in the drawer (games/wrap.js), under Claude; a key NOMAD already keeps in
 * this browser is offered, never taken. Brought for one game it answers that game alone. No more than FAST questions a
 * minute and TOGETHER at once go out, so a game gone wrong cannot run up a bill, and what has been asked and about what it
 * came to stand in the drawer.
 *
 * Brought in by games/versions.js for a game whose versions.json says 'mind', the line that tells a player what Claude does
 * there. Its note: docs/pages/games-mind-js.md. */
(function () {
  'use strict';
  var me = document.currentScript, GAME = String((me && me.getAttribute('data-game')) || '');
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME) || window.gamesMind) return;
  window.gamesMind = true;
  var STATE = 'games-mind', KEY = 'games-mind', FAST = 40, TOGETHER = 6, LONGEST = 60000;
  var doors = null, mind = null, times = [], going = 0, box = null, said = '', what = '';

  function state(v) { try { if (v) { localStorage.setItem(STATE, JSON.stringify(v)); return v; } return JSON.parse(localStorage.getItem(STATE)) || {}; } catch (e) { return v || {}; } }
  function on() { var s = state(); return !!(s.games && s.games[GAME]); }
  function kit() {
    return doors || (doors = new Promise(function (ok, no) {
      if (window.NomadDoors) return ok(window.NomadDoors);
      var s = document.createElement('script'); s.src = '/nomad/doors.js';
      s.onload = function () { if (window.NomadDoors) ok(window.NomadDoors); else no(new Error('the doors did not open')); };
      s.onerror = function () { doors = null; no(new Error('the doors did not open')); };
      document.head.appendChild(s);
    }));
  }
  function open(key) { return kit().then(function (D) { return D.mind({ kind: 'key', house: 'Anthropic', pair: state().pair === 'rich' ? 'rich' : 'quick', key: key }); }); }
  /* the asker, its key unwrapped once a visit */
  function asker() { return mind || (mind = kit().then(function (D) { return D.keys.get(KEY); }).then(function (k) { if (!k) throw fault('not_granted', 'no key is kept here'); return open(k); }).catch(function (e) { mind = null; throw e; })); }
  function fault(code, words) { var e = new Error(words); e.code = code; return e; }
  function codeOf(e) { if (e.code) return e.code; var n = +((/answered (\d{3})/.exec(e.message) || [])[1] || 0); return n === 429 || n === 529 ? 'rate_limited' : n === 401 || n === 403 ? 'not_granted' : 'failed'; }

  /* a page made on claude.ai sends one text, its instructions first and a line of three dashes after them */
  function ask(m, each) {
    if (!on()) return Promise.reject(fault('not_granted', 'nobody has brought Claude to this game'));
    var text = String(m.prompt || ''), now = Date.now(), cut = text.indexOf('\n\n---\n\n');
    times = times.filter(function (t) { return now - t < 60000; });
    if (times.length >= FAST || going >= TOGETHER) return Promise.reject(fault('rate_limited', 'too many questions at once'));
    if (!text || text.length > LONGEST) return Promise.reject(fault('failed', 'a question holds up to 60,000 characters'));
    times.push(now); going++;
    return asker().then(function (M) {
      var was = M.spent.usd;
      return M.ask({ system: cut > 0 ? text.slice(0, cut) : 'Answer with what is asked for and nothing else.', input: cut > 0 ? text.slice(cut + 7) : text, size: m.tier === 'quick' ? 'small' : 'large', max: 1500 }, each)
        .then(function (t) { var s = state(), g = (s.spent = s.spent || {})[GAME] = s.spent[GAME] || { n: 0, usd: 0 }; g.n++; g.usd += M.spent.usd - was; state(s); return t; });
    }).then(function (t) { going--; return t; }, function (e) { going--; throw e; });
  }
  window.addEventListener('message', function (e) {
    var f = document.getElementById('game'), m = e.data;
    if (!f || !f.contentWindow || e.source !== f.contentWindow || !m || m.bridge !== 'games' || m.game !== GAME || m.op !== 'mind') return;   // the game's own frame, and nothing else
    function back(o) { o.bridge = 'games'; o.game = GAME; o.id = m.id; try { f.contentWindow.postMessage(o, '*'); } catch (err) {} }
    if (m.act === 'is') back({ op: 'minded', value: { on: on() } });
    else if (m.act === 'bring') { back({ op: 'minded', value: true }); show(); }
    else if (m.act === 'ask') ask(m, m.stream ? function (t) { back({ op: 'minding', text: t }); } : null).then(function (t) { back({ op: 'minded', value: t }); }, function (err) { back({ op: 'minded', error: String(err.message || err), code: codeOf(err) }); });
  });

  /* ── the drawer's section ── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nomads() { try { var c = JSON.parse(localStorage.getItem('nomad:mind')); return !!(c && c.kind === 'key' && (c.house || 'Anthropic') === 'Anthropic'); } catch (e) { return false; } }
  function section() {
    if (box) return box; var room = document.querySelector('.gw-sheet .gw-in'); if (!room) return null;
    box = document.createElement('section'); box.className = 'gw-mind'; room.insertBefore(box, room.querySelector('.gw-today') || null);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var act = b.getAttribute('data-m');
      if (act === 'bring') bring(String(box.querySelector('input').value || '').trim());
      if (act === 'nomad') kit().then(function (D) { return D.keys.get('mind'); }).then(function (k) { if (k) bring(k); else { said = 'Nomad’s key could not be opened here.'; draw(); } });
      if (act === 'go') { var s = state(); if (s.games) delete s.games[GAME]; state(s); again(); }
      if (act === 'quick' || act === 'rich') { var q = state(); q.pair = act; state(q); mind = null; draw(); }
    });
    document.querySelector('.gw-tab').addEventListener('click', function () { said = ''; draw(); });
    return box;
  }
  function draw() {
    if (!section()) return; var s = state(), g = (s.spent || {})[GAME] || { n: 0, usd: 0 };
    box.innerHTML = '<h3>Claude</h3>' + (on()
      ? '<p class="gw-note" style="margin-top:0">Claude is with you, on your own key: ' + (g.n ? g.n + (g.n === 1 ? ' question' : ' questions') + ' so far, about ' + (g.usd < 0.01 ? 'a cent' : '$' + g.usd.toFixed(2)) : 'nothing asked yet') + '.</p>' +
        '<p class="gw-seg" role="group" aria-label="Which Claude"><button type="button" data-m="quick" aria-pressed="' + (s.pair !== 'rich') + '">Haiku: quick, pennies</button><button type="button" data-m="rich" aria-pressed="' + (s.pair === 'rich') + '">Sonnet: slower, richer</button></p>' +
        '<p class="gw-acts" style="margin-top:10px"><button type="button" class="gw-btn" data-m="go">Play without Claude</button></p>'
      : '<p class="gw-note" style="margin-top:0">' + esc(what) + ' On this page that takes a key of your own from Anthropic. It stays in this browser and goes to nobody else; an evening costs a few pennies.</p>' +
        '<div class="gw-keyrow"><input type="password" autocomplete="off" placeholder="your Anthropic key" aria-label="Your Anthropic key"></div>' +
        '<p class="gw-acts" style="margin-top:10px"><button type="button" class="gw-btn" data-m="bring">Bring Claude</button>' + (nomads() ? '<button type="button" class="gw-btn" data-m="nomad">Use the key Nomad has</button>' : '') + '</p>') +
      '<p class="gw-status" aria-live="polite">' + esc(said) + '</p>';
  }
  function show() { var t = document.querySelector('.gw-tab'); if (!t) return; t.click(); draw(); setTimeout(function () { if (box) box.scrollIntoView({ block: 'center' }); }, 60); }
  /* tried once with a word, then kept wrapped; the game opens again and finds Claude there */
  function bring(k) {
    if (!k) { said = 'Paste a key first.'; return draw(); }
    said = 'Trying it…'; draw();
    open(k).then(function (M) { return M.ask({ system: 'Answer with one word.', input: 'Say yes.', size: 'small', max: 40 }); }).then(function () { return kit(); }).then(function (D) { return D.keys.set(KEY, k); }).then(function () {
      var s = state(); s.games = s.games || {}; s.games[GAME] = 1; state(s); again();
    }).catch(function (e) { said = 'It did not work: ' + (e.message || e) + '. Nothing was kept.'; draw(); });
  }
  function again() { var f = document.getElementById('game'); try { f.contentWindow.postMessage({ bridge: 'games', game: GAME, op: 'leave' }, '*'); } catch (e) {} setTimeout(function () { location.reload(); }, 260); }

  fetch('/games/' + GAME + '/versions.json').then(function (r) { return r.ok ? r.json() : {}; }, function () { return {}; }).then(function (l) {
    what = typeof l.mind === 'string' ? l.mind : 'This game can ask Claude.';
    if (window.MutationObserver) { var see = new MutationObserver(function () { if (box) return see.disconnect(); draw(); }); see.observe(document.body, { childList: true }); }
    draw();
  });
})();
