/* games/versions.js — a game with more than one version (24 Dec 2026, by keel, lane discovery.1, at David's 'the URL shows the
 * current version, with /v1 etc … a toggle that only appears for me as the user who's created it … make this version the
 * official version').
 *
 *   /games/<game>            the official version, whichever its maker has named
 *   /games/<game>/v1         one version, always that one; /v2 the next, /v1-1 a fork of v1, /v1-1-1 a fork of that
 *   /games/<game>/v1/game    its page, sandboxed as every hosted game's is (vercel.json)
 *
 * WHICH VERSIONS THERE ARE stands in this repository, games/<game>/versions.json, written by scripts/game-version.mjs as it puts
 * a version up. WHICH ONE IS OFFICIAL is the maker's own word, on the beach: the block versions:<maker>, a line a game,
 * '<game> — v2', under the maker's key (the beach takes no other key for a block named for somebody with a passport there),
 * so changing it needs no deploy and nobody else. Until the maker has said, it is the one versions.json names; a word that
 * names a version not up here is passed over. The law is function:versions on the beach.
 *
 * On a versioned game's frame pages this stands where /games/frame.js stands on the others: it works out which version is
 * meant, then brings frame.js in for it. In the drawer the handle opens (games/wrap.js) it lays one section, the versions,
 * each a link, and, on the maker's own device alone, the button that makes the one being played the official one, with the
 * key that device keeps (theme.js siteKeys), asked for once where it keeps none.
 *
 *   <script src="/games/versions.js" data-game="discovery"></script>                      the official one
 *   <script src="/games/versions.js" data-game="discovery" data-version="v1"></script>    this one
 *
 * Its note: docs/pages/games-versions-js.md. */
(function () {
  'use strict';
  var me = document.currentScript, GAME = String((me && me.getAttribute('data-game')) || ''), HERE = String((me && me.getAttribute('data-version')) || '');
  var ONE = /^v\d{1,3}(-\d{1,3}){0,5}$/;
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME) || (HERE && !ONE.test(HERE))) return;
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach', KEPT = 'versions:' + GAME;
  var list = null, official = '', playing = HERE, block = null, spot = '', said = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kept(v) { try { if (v === undefined) return localStorage.getItem(KEPT) || ''; localStorage.setItem(KEPT, v); } catch (e) {} return ''; }
  function has(v) { return !!(list && ONE.test(v) && list.versions.some(function (x) { return x.v === v; })); }
  function within(p, ms) { return Promise.race([p, new Promise(function (ok) { setTimeout(function () { ok(null); }, ms); })]); }

  /* the versions there are */
  function versions() {
    return fetch('/games/' + GAME + '/versions.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; })
      .then(function (l) { if (l && Array.isArray(l.versions) && l.versions.length) list = l; return list; });
  }
  /* the maker's word: the line that opens '<game> — ' in versions:<maker>, wherever the block has nested it */
  function word(by) {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(by || '')) return Promise.resolve('');
    return fetch(BEACH + '?block=' + encodeURIComponent('versions:' + by), { cache: 'no-store', headers: { Accept: 'application/json' } }).then(function (r) {
      if (r.status === 404) { block = null; spot = ''; return ''; }
      if (!r.ok) return null;
      return r.json().then(function (b) {
        var v = '', at = '';
        (function walk(n, path) {
          if (v) return;
          if (typeof n === 'string') { var m = n.indexOf(GAME + ' — ') === 0 && /^\s*(v[\d-]+)/.exec(n.slice(GAME.length + 3)); if (m) { v = m[1]; at = path; } return; }
          if (!n || typeof n !== 'object') return;
          if (typeof n._ === 'string' && path) { walk(n._, path); if (v) return; } else if (n._ && typeof n._ === 'object') walk(n._, path + '0');
          for (var d = 1; d <= 9; d++) if (n[d] != null) walk(n[d], path + d);
        })(b, '');
        block = b; spot = at; return v;
      });
    }, function () { return null; });
  }
  /* null is a beach that did not answer: the last word heard on this device stands, then the list's own */
  function settle(v) { if (v !== null && has(v)) kept(v); official = has(v) ? v : v === null && has(kept()) ? kept() : list ? (has(list.official) ? list.official : list.versions[0].v) : ''; return official; }

  function play(v) {
    playing = v;
    if (list && list.mind) bring('/games/mind.js');
    bring('/games/frame.js', v);
  }
  function bring(src, v) { var s = document.createElement('script'); s.src = src; s.setAttribute('data-game', GAME); if (v) s.setAttribute('data-version', v); s.async = true; document.body.appendChild(s); }

  if (HERE) versions().then(function () { play(HERE); if (list) return word(list.by).then(settle).then(draw); });
  else versions().then(function () {
    if (!list) return document.getElementById('game').insertAdjacentHTML('afterend', '<p style="font:16px/1.5 system-ui,sans-serif;padding:24px">This game could not be opened just now. <a href="">Try again</a>.</p>');
    return within(word(list.by), 2500).then(settle).then(play).then(draw);
  });

  /* ── the drawer's section ── */
  var CSS = '.gw-versions [hidden]{display:none}.gw-vs{list-style:none;margin:0;padding:0}.gw-vs li{border-top:1px solid var(--gw-rule)}' +
    '.gw-vs a{display:grid;grid-template-columns:3.1em 1fr;gap:0 10px;padding:9px 0 10px calc(var(--d,0)*20px);color:inherit;text-decoration:none}' +
    '.gw-vs a:hover b,.gw-vs a:focus-visible b{text-decoration:underline}.gw-vs b{font-variant-numeric:tabular-nums}.gw-vs [aria-current] b{color:var(--gw-acc)}' +
    '.gw-vs small{display:block;font-size:12.5px;color:var(--gw-mute)}.gw-vs em{font-style:normal;font-weight:600;color:var(--gw-acc)}.gw-make .gw-btn{margin-top:10px}';
  function day(s) { var d = new Date(s + 'T12:00:00Z'); return isNaN(d) ? '' : d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function order(a, b) { var x = a.v.slice(1).split('-'), y = b.v.slice(1).split('-'); for (var i = 0; i < Math.max(x.length, y.length); i++) { var q = (+x[i] || 0) - (+y[i] || 0); if (q) return q; } return 0; }
  function fork(v) { for (var n = 1; has(v + '-' + n); n++); return v + '-' + n; }
  /* the maker's own device: it signs as the maker here, plays this game under that name, or keeps the maker's key */
  function maker() {
    if (!list || !list.by) return false; var by = list.by.toLowerCase(), names = [];
    try { names = [localStorage.getItem('render:who'), localStorage.getItem('games:' + GAME + ':render:who')]; } catch (e) {}
    return names.some(function (n) { return String(n || '').trim().toLowerCase() === by; }) || !!key();
  }
  function key() { try { return (window.siteKeys && window.siteKeys.forName && window.siteKeys.forName(list.by)) || ''; } catch (e) { return ''; } }

  var box = null;
  function section() {
    if (box || !list) return box;
    var room = document.querySelector('.gw-sheet .gw-in'); if (!room) return null;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('section'); box.className = 'gw-versions';
    box.innerHTML = '<h3>Versions</h3><ol class="gw-vs"></ol><div class="gw-make" hidden><button type="button" class="gw-btn gw-main"></button>' +
      '<div class="gw-keyrow" hidden><input type="password" autocomplete="current-password" placeholder="your beach key, kept on this device" aria-label="Your beach key, kept on this device"></div>' +
      '<p class="gw-status" aria-live="polite"></p><p class="gw-note gw-fork"></p></div>';
    room.insertBefore(box, room.querySelector('.gw-mind') || room.querySelector('.gw-today') || null);
    box.querySelector('.gw-main').addEventListener('click', make);
    box.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return; e.preventDefault(); leave(function () { location.href = a.href; }); });
    document.querySelector('.gw-tab').addEventListener('click', opened);
    return box;
  }
  /* the game is given a moment to keep where it had got to (games/pack.js hears this) */
  function leave(go) { var f = document.getElementById('game'); try { f.contentWindow.postMessage({ bridge: 'games', game: GAME, op: 'leave' }, '*'); } catch (e) {} setTimeout(go, 220); }
  function opened() {
    said = ''; draw(); word(list.by).then(settle).then(draw);
    (function wait(n) { if (window.siteKeys) (window.siteKeys.ready ? window.siteKeys.ready() : Promise.resolve()).then(draw, draw); else if (n) setTimeout(function () { wait(n - 1); }, 250); })(40);
  }
  function draw() {
    if (!section()) return;
    var mine = maker(), at = playing === official;
    box.querySelector('ol').innerHTML = list.versions.slice().sort(order).map(function (x) {
      var is = [x.v === official ? '<em>official</em>' : '', x.v === playing ? 'you are in it' : '', esc(day(x.on))].filter(Boolean).join(' · ');
      return '<li style="--d:' + (x.v.split('-').length - 1) + '"' + (x.v === playing ? ' aria-current="true"' : '') + '><a href="/games/' + GAME + '/' + x.v + '"><b>' + x.v + '</b><span>' + esc(x.line) + '<small>' + is + '</small></span></a></li>';
    }).join('');
    var m = box.querySelector('.gw-make'), b = m.querySelector('button'); m.hidden = !mine;
    b.hidden = at; b.textContent = 'Make ' + playing + ' the official version';
    m.querySelector('.gw-status').textContent = said || (at ? playing + ' is the official version: happyseaurchin.com/games/' + GAME + ' plays it. Open another to make that one official.' : 'happyseaurchin.com/games/' + GAME + ' will play it, for everyone. Only you see this button.');
    m.querySelector('.gw-fork').textContent = 'To fork ' + playing + ', tell Claude “fork ' + (list.title || GAME) + ' ' + playing + '” and what to change. It goes up as ' + fork(playing) + '.';
  }

  /* ── the maker's word, written ── */
  function post(body) {
    return fetch(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) { if (r.ok && !(d && d.error)) return d; var e = new Error((d && (d.message || d.error)) || 'the beach answered ' + r.status); e.code = (d && d.code) || ''; e.status = r.status; throw e; });
    });
  }
  /* written whole, with the key as the secret and as the new latch: the one way that founds the block, claims it where somebody
     had founded it open, and changes it, and that a wrong key cannot (theme.js saveBranch) */
  function write(v, k) {
    var name = 'versions:' + list.by, line = GAME + ' — ' + v, whole = block ? JSON.parse(JSON.stringify(block)) : { _: 'VERSIONS — which version of each of ' + list.by + '’s games is the official one, a line a game: ‘<game> — <version>’. The game’s own page, https://happyseaurchin.com/games/<game>, plays the version named here; the others stay open at /games/<game>/<version>. Written by ' + list.by + ' alone (function:versions).' };
    if (spot) {
      var n = whole, last = spot.slice(-1) === '0' ? '_' : spot.slice(-1);
      spot.slice(0, -1).split('').forEach(function (d) { n = n[d === '0' ? '_' : d]; });
      if (typeof n[last] === 'string') n[last] = line; else n[last]._ = line;
    } else {
      for (var d = 1; d <= 9 && whole[d] != null; d++);
      if (d > 9) { whole = { _: whole }; d = 1; }
      whole[d] = line;
    }
    var body = { block: name, content: whole, secret: k, new_lock: k }; if (block) body.confirm = true;
    return post(body);
  }
  function make() {
    var v = playing, row = box.querySelector('.gw-keyrow'), typed = String(row.querySelector('input').value || '').trim(), k = typed || key(), b = box.querySelector('.gw-main');
    if (!k) { row.hidden = false; row.querySelector('input').focus(); said = 'Give your beach key once, and this device keeps it.'; return draw(); }
    b.disabled = true; said = 'Telling the beach…'; draw();
    /* read again first: another device may have said since */
    word(list.by).then(function (w) { if (w === null) throw new Error('the beach did not answer'); return write(v, k); }).then(function () { return word(list.by); }).then(function (now) {
      if (now !== v) throw new Error('the beach still says ' + (now || 'nothing'));
      if (typed && window.siteKeys && window.siteKeys.set) window.siteKeys.set('beach-key:versions:' + list.by, typed);
      row.hidden = true; row.querySelector('input').value = ''; settle(now); said = v + ' is the official version now: happyseaurchin.com/games/' + GAME + ' plays it, for everyone.';
    }).catch(function (e) {
      var no = e.code === 'handle_bound' || e.code === 'lock_required' || e.status === 403; if (no) row.hidden = false;
      said = no ? 'That is not ' + list.by + '’s key, so nothing was changed.' : 'It did not change: ' + e.message + '.';
    }).then(function () { b.disabled = false; draw(); });
  }

  /* the drawer is laid on the page by games/wrap.js, after the game: this waits for it */
  if (window.MutationObserver) { var see = new MutationObserver(function () { if (box) return see.disconnect(); if (list && document.querySelector('.gw-sheet .gw-in')) { draw(); } }); see.observe(document.body, { childList: true }); }
})();
