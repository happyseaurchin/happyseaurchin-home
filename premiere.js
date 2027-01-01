/* premiere.js — a world premiere, recorded on the person's own device (12 Dec 2026, lane xq-glass.1, at David's word:
 * 'we need to have, quite simply, practically, pragmatically, a way to record a person's response to looking at the
 * videos … the genuine full bandwidth'; the law at function:world-premiere).
 *
 *   <script src="/premiere.js" defer></script>
 *
 * One button on the page, 'First look'. The person records their face and voice (or their voice alone) while they
 * watch, in their own browser: nothing recorded is sent anywhere. The recording is kept on their device for a day
 * (IndexedDB), to be saved to the phone or computer or shared from it, and deleted after that unless they keep it.
 *
 * THE REFLEXIVE LINK. Where the page is offered for a world premiere (a position of spine:world-premiere whose 1 is
 * this page's address) and the person says so, a link is made the moment recording starts,
 * happyseaurchin.com/world-premiere/<name>/<slug>, and travels inside the recording wherever it goes: drawn into the
 * video's opening and closing cards with its QR code, small in its corner throughout, in the file's name, and in the
 * words offered for posting. When it stops, a small public note stands at that address in the person's own mirror,
 * world-premiere:<name>, at the address of what they watched (function:world-premiere 3): when, how long, video or
 * voice, what was on screen when (the chapters), and the file's fingerprint (SHA-256), which proves the original file
 * wherever it lands. Where they post it is said there later, by them (its 3), so the page points forward to it.
 * The note is written through the beach's voice (button/voice.js): a newcomer is given a name and a key in one tap.
 *
 * What was on screen: the films and the constellation keep their title in #ct (the constellation's open card, its
 * piece's id in the hash); a crafted page its step, section[data-step] (a plain page its [data-sp] title), the one whose
 * top has passed two fifths of the screen, its address said '@1.111'; any other page its <title>. A page may say it
 * itself: window.premiereNow() returning { title, hash, at }. Hidden in a frame (html.framed).
 *
 * FROM ANY PAGE (12 Dec 2026, afternoon, at David's 'set this up for the Plex button … a world premiere response to any
 * point'): theme.js's plex pop-up loads this with window.WP_NO_PILL set and calls worldPremiere.open(). A page with no
 * position in the spine keeps its first looks beyond the films, at 9.1 to 9.9 of the person's mirror, each with its
 * page at 6 and where it began at 7; its link is /world-premiere/<name>/<slug>/<n>. On a page that marks its steps,
 * worldPremiere.markHere() puts everyone's first looks beside the steps their moments passed.
 *
 * ONE PRESS (function:world-premiere 8): where the law names a Google OAuth client at 8.1, the sheet offers 'Save to my
 * Google Drive': Google's own sign-in (drive.file, so the site sees only what it saves), the recording uploaded from
 * the device into the person's own Drive, in a folder 'World premieres', made viewable by anyone with the link, and
 * that link said at the record's 1, so it plays for everyone with no copying or pasting.
 *
 * A VOICE NOTE LEFT AT A PLACE (1 Jan 2027, voice-note.js, function:voice-note) is made with the same parts, lent as
 * worldPremiere.kit: the sound a browser can record, the device's keeping for a day, the fingerprint, the share and the
 * Drive. Its take is kept in the same store, marked sea, and never offered here as a first look. */
(function () {
  'use strict';
  if (window.worldPremiere) return;
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
  var FIELD = 'world-premiere';
  var HOST = 'happyseaurchin.com';
  var KEEP_MS = 24 * 3600e3;
  var MAX_S = 20 * 60;
  /* loaded by theme.js's plex button, or to mark responses on a page that marks its steps: no button of its own */
  var PILL = !window.WP_NO_PILL;

  /* ── small things ── */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  function clean(v) { return (window.cleanHandle ? window.cleanHandle(v) : String(v || '').replace(/[^A-Za-z0-9_-]/g, '')).slice(0, 32); }
  function esc(s) { var d = document.createElement('span'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clock(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function spoken(s) { s = Math.round(s); var m = Math.floor(s / 60), x = s % 60; return (m ? m + (m === 1 ? ' minute' : ' minutes') + (x ? ' ' : '') : '') + (x || !m ? x + (x === 1 ? ' second' : ' seconds') : ''); }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function day(d) { return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function hm(d) { return (d.getUTCHours() < 10 ? '0' : '') + d.getUTCHours() + ':' + (d.getUTCMinutes() < 10 ? '0' : '') + d.getUTCMinutes(); }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  /* an address from its digits, the one decimal point after the first: '931' is 9.31 (whetstone 2) */
  function A(d) { d = String(d); return d.length > 1 ? d[0] + '.' + d.slice(1) : d; }
  function secs(c) { var p = String(c).split(':').map(Number), s = 0; p.forEach(function (x) { s = s * 60 + (x || 0); }); return s; }
  function pathOf(u) { try { return new URL(u, location.href).pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/'; } catch (e) { return ''; } }

  /* ── this page ── */
  var PATH = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/';
  var SLUG = PATH.split('/').pop() || 'home';
  function readBlock(name) {
    return fetch(BEACH + '?block=' + encodeURIComponent(name), { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { return r.status === 404 ? null : r.ok ? r.json() : Promise.reject(new Error('the beach answered ' + r.status)); });
  }
  function lineOf(n) { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n.trim() : ''; }
  /* the position of spine:world-premiere whose 1 is this page: its address, title and line */
  var ITEM = null, itemP = null;
  function item() {
    if (itemP) return itemP;
    itemP = readBlock('spine:' + FIELD).then(function (b) {
      if (!b) return null;
      for (var d = 1; d <= 9; d++) {
        var n = b[String(d)];
        if (!n || typeof n !== 'object') continue;
        var u = typeof n['1'] === 'string' ? n['1'] : lineOf(n['1']);
        try { u = new URL(u, location.href).pathname.replace(/\/+$/, ''); } catch (e) { continue; }
        if (u === PATH) {
          var line = lineOf(n), cut = line.indexOf(' — ');
          return (ITEM = { at: String(d), title: cut > 0 ? line.slice(0, cut) : (line || document.title), line: line });
        }
      }
      return null;
    }, function () { return null; });
    return itemP;
  }
  function pageTitle() { return (ITEM && ITEM.title) || (document.querySelector('h1') || {}).textContent || document.title || SLUG; }
  function linkPath(name, n) { return '/world-premiere/' + name + '/' + SLUG + (n ? '/' + n : ''); }

  /* the point a reader stands at, on a page that marks its steps: the step whose top has passed two fifths of the
   * screen (section[data-step] on a crafted page, a [data-sp] title on a plain one), as the door finds the place */
  function pointNow() {
    /* a crafted page's steps where it has them, else a plain page's titles: never a comment point's title inside a step */
    var els = document.querySelectorAll('section[data-step]');
    if (!els.length) els = document.querySelectorAll('[data-sp][data-part="title"]');
    var line = window.innerHeight * 0.4, best = null, first = null;
    for (var i = 0; i < els.length; i++) {
      var e = els[i], r = e.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (e.closest('[hidden], dialog:not([open])')) continue;
      var pos = getComputedStyle(e).position; if (pos === 'fixed' || pos === 'sticky') continue;
      if (!first) first = e;
      if (r.top <= line) best = e;
    }
    best = best || first;
    if (!best) return null;
    var at = best.getAttribute('data-step') || best.getAttribute('data-sp') || '';
    var h = best.matches('[data-part="title"]') ? best : best.querySelector('h1, h2, h3, [data-part="title"]');
    var title = ((h && h.textContent) || '').replace(/▶[^▶]*$/, '').replace(/\s+/g, ' ').trim().slice(0, 90) || 'step ' + at;
    return { at: at, title: title, id: best.id || '' };
  }
  /* what is on screen now: the page's own word, the constellation's open card, a film's step, a page's step, else the page */
  function onScreen() {
    try { if (typeof window.premiereNow === 'function') { var o = window.premiereNow(); if (o && o.title) return { title: String(o.title), hash: o.hash || '', at: o.at || '' }; } } catch (e) {}
    var card = document.getElementById('card'), ct = document.getElementById('ct');
    if (card && ct) return card.classList.contains('on') && ct.textContent.trim()
      ? { title: ct.textContent.trim(), hash: location.hash.slice(1), at: '' } : { title: 'The whole map', hash: '', at: '' };
    if (ct && ct.textContent.trim()) return { title: ct.textContent.trim(), hash: '', at: '' };
    var p = pointNow();
    if (p) return { title: p.title, hash: p.id, at: p.at };
    return { title: pageTitle(), hash: '', at: '' };
  }

  /* ── the device's own keeping: a day, then gone unless saved ── */
  var dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise(function (ok) {
      try {
        var rq = indexedDB.open('world-premiere', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('takes', { keyPath: 'id' }); };
        rq.onsuccess = function () { ok(rq.result); };
        rq.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
    return dbP;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      if (!d) return null;
      return new Promise(function (ok) {
        try {
          var t = d.transaction('takes', mode), s = t.objectStore('takes'), out = fn(s);
          t.oncomplete = function () { ok(out && out.result !== undefined ? out.result : true); };
          t.onerror = t.onabort = function () { ok(null); };
        } catch (e) { ok(null); }
      });
    });
  }
  function putTake(t) { return tx('readwrite', function (s) { return s.put(t); }); }
  function dropTake(id) { return tx('readwrite', function (s) { return s.delete(id); }); }
  function allTakes() { return tx('readonly', function (s) { return s.getAll(); }).then(function (a) { return a || []; }); }
  /* a day after it was made, a take is deleted from this device, saved or not */
  function sweep() {
    return allTakes().then(function (all) {
      var now = Date.now(), keep = [];
      return Promise.all(all.map(function (t) { return now - t.made > KEEP_MS ? dropTake(t.id) : (keep.push(t), null); })).then(function () { return keep; });
    });
  }

  /* ── the beach's voice, loaded only when a link is to be made ── */
  var voiceP = null;
  function voice() {
    if (voiceP) return voiceP;
    voiceP = new Promise(function (done) {
      if (window.beachVoice) { done(window.beachVoice); return; }
      var s = document.createElement('script');
      s.src = VOICE; s.async = true;
      s.onload = function () { var v = window.beachVoice || null; if (v && v.onButton) v.onButton(function () { side(pill); if (rec) side(rec.bar); }); done(v); };
      s.onerror = function () { done(null); };
      document.head.appendChild(s);
    });
    return voiceP;
  }

  /* ── a QR code, drawn once into a canvas of its own (the site's /vendor/qrcode.js) ── */
  var qrLib = null;
  function qrCanvas(text, px) {
    if (!qrLib) qrLib = new Promise(function (ok, no) {
      if (typeof window.qrcode === 'function') { ok(); return; }
      var s = document.createElement('script'); s.src = '/vendor/qrcode.js'; s.async = true;
      s.onload = function () { typeof window.qrcode === 'function' ? ok() : no(); }; s.onerror = no;
      document.head.appendChild(s);
    });
    return qrLib.then(function () {
      var q = window.qrcode(0, 'M'); q.addData(text); q.make();
      var n = q.getModuleCount(), quiet = 2, cell = Math.max(2, Math.floor(px / (n + quiet * 2))), size = cell * (n + quiet * 2);
      var c = document.createElement('canvas'); c.width = c.height = size;
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.fillStyle = '#0b1220';
      for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
      return c;
    }, function () { return null; });
  }

  /* ── the look ── */
  var CSS = [
    '.wp-pill{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;display:inline-flex;align-items:center;gap:9px;',
    'font:500 15px/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f4f7fb;background:rgba(10,18,30,.86);border:1px solid rgba(255,255,255,.22);',
    'border-radius:24px;padding:11px 16px;min-height:44px;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
    '.wp-pill i{width:11px;height:11px;border-radius:50%;background:#ff4b4b;box-shadow:0 0 10px rgba(255,75,75,.8);flex:none}',
    '.wp-pill b{font-weight:600;background:#ffd56a;color:#1a1300;border-radius:10px;padding:2px 7px;font-size:12px}',
    '.wp-pill:focus-visible,.wp-sheet button:focus-visible,.wp-bar button:focus-visible{outline:3px solid #7fd4ff;outline-offset:2px}',
    'html.framed .wp-pill{display:none}',
    /* the beach button keeps the bottom right where the person has it on: the pill and the bar step to the left */
    '.wp-up.wp-pill,.wp-up.wp-bar{bottom:calc(max(14px,env(safe-area-inset-bottom)) + 70px)}',
    '.wp-here{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}',
    '.wp-here a{font:600 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;padding:6px 10px;border-radius:999px;border:1px solid currentColor;color:inherit;opacity:.78;text-decoration:none;white-space:nowrap}',
    '.wp-here a:hover,.wp-here a:focus-visible{opacity:1}',
    '@media (max-width:899px){body.carded .wp-pill{bottom:calc(54vh + 12px)}}',
    '.wp-shade{position:fixed;inset:0;z-index:2147483001;background:rgba(3,8,14,.55);display:flex;align-items:flex-end;justify-content:center}',
    '@media (min-width:700px){.wp-shade{align-items:center}}',
    '.wp-sheet{box-sizing:border-box;width:min(560px,100%);max-height:min(92vh,100%);overflow:auto;background:#0e1826;color:#eef3f8;border:1px solid rgba(255,255,255,.16);',
    'border-radius:18px 18px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}',
    '@media (min-width:700px){.wp-sheet{border-radius:18px}}',
    '.wp-sheet *{box-sizing:border-box}',
    '.wp-sheet .wp-ey{font:600 12px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ffd56a;margin:0 0 8px}',
    '.wp-sheet h2{font:600 24px/1.15 system-ui,-apple-system,"Segoe UI",sans-serif;margin:0 0 6px}',
    '.wp-sheet p{margin:6px 0;color:#c6d1dd}.wp-sheet p.wp-s{font-size:14px;color:#9fb0c2}',
    '.wp-sheet .wp-row{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 6px}',
    '.wp-sheet button{font:600 16px/1 system-ui,-apple-system,"Segoe UI",sans-serif;min-height:48px;padding:12px 18px;border-radius:14px;cursor:pointer;',
    'border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#eef3f8;display:inline-flex;align-items:center;gap:9px}',
    '.wp-sheet button.wp-go{background:#f4f7fb;color:#0b1220;border-color:#f4f7fb}',
    '.wp-sheet button.wp-rec i{width:12px;height:12px;border-radius:50%;background:#ff4b4b;display:inline-block}',
    '.wp-sheet button.wp-quiet{background:none;border-color:transparent;color:#9fb0c2;font-weight:500;padding-left:4px;padding-right:4px}',
    '.wp-sheet button[disabled]{opacity:.5;cursor:default}',
    '.wp-sheet label{display:flex;align-items:center;gap:10px;margin:10px 0;color:#c6d1dd;font-size:15px}',
    '.wp-sheet input[type=text],.wp-sheet input[type=url],.wp-sheet textarea{width:100%;font:16px/1.4 system-ui,sans-serif;color:#eef3f8;background:#0a121d;',
    'border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:10px 12px}',
    '.wp-sheet textarea{min-height:130px;font:14px/1.45 ui-monospace,Menlo,monospace}',
    '.wp-sheet input[type=checkbox],.wp-sheet input[type=radio]{width:20px;height:20px;flex:none;accent-color:#ffd56a}',
    '.wp-sheet .wp-x{position:sticky;top:0;float:right;margin:-6px -4px 0 8px;min-height:44px;min-width:44px;justify-content:center;font-size:20px;padding:0}',
    '.wp-sheet video,.wp-sheet audio{width:100%;border-radius:12px;background:#000;margin:10px 0 4px;max-height:42vh}',
    '.wp-sheet .wp-link{font:14px/1.4 ui-monospace,Menlo,monospace;word-break:break-all;color:#ffd56a}',
    '.wp-sheet .wp-err{color:#ffb4a8}.wp-sheet .wp-ok{color:#9be7b5}',
    '.wp-sheet details{margin:12px 0;border-top:1px solid rgba(255,255,255,.12);padding-top:10px}',
    '.wp-sheet summary{cursor:pointer;color:#9fb0c2;font-size:14px;min-height:32px}',
    '.wp-sheet .wp-key{font:15px/1.4 ui-monospace,Menlo,monospace;background:#0a121d;border-radius:10px;padding:10px 12px;color:#ffd56a;word-break:break-all}',
    '.wp-bar{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;',
    'background:rgba(10,18,30,.9);border:1px solid rgba(255,255,255,.22);border-radius:40px;padding:6px 8px 6px 6px;color:#f4f7fb;',
    'font:600 15px/1 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)}',
    '@media (max-width:899px){body.carded .wp-bar{bottom:calc(54vh + 12px)}}',
    '.wp-bar video{width:64px;height:64px;border-radius:50%;object-fit:cover;transform:scaleX(-1);background:#000;flex:none}',
    '.wp-bar .wp-mic{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:#1b2838;flex:none}',
    '.wp-bar .wp-mic i{display:block;width:22px;border-radius:11px;background:#ff4b4b;transition:height .08s linear}',
    '.wp-bar .wp-t{font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;gap:8px;min-width:64px}',
    '.wp-bar .wp-t i{width:10px;height:10px;border-radius:50%;background:#ff4b4b;animation:wpblink 1.2s ease-in-out infinite}',
    '@keyframes wpblink{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.wp-bar .wp-t i{animation:none}}',
    '.wp-bar button{font:600 15px/1 system-ui,sans-serif;min-height:48px;padding:0 18px;border-radius:24px;border:0;background:#f4f7fb;color:#0b1220;cursor:pointer}'
  ].join('');
  function style() { if (document.getElementById('wp-css')) return; var s = el('style'); s.id = 'wp-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ── the sheet ── */
  var shade = null, lastFocus = null;
  function sheet(build) {
    close();
    lastFocus = document.activeElement;
    shade = el('div', 'wp-shade');
    var sh = el('div', 'wp-sheet'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    var x = el('button', 'wp-x wp-quiet', '×'); x.setAttribute('aria-label', 'Close'); x.onclick = close;
    sh.appendChild(x);
    build(sh);
    shade.appendChild(sh);
    shade.addEventListener('click', function (e) { if (e.target === shade) close(); });
    document.body.appendChild(shade);
    var first = sh.querySelector('button.wp-go, button.wp-rec, button:not(.wp-x)'); (first || x).focus();
    return sh;
  }
  function close() {
    if (!shade) return;
    shade.remove(); shade = null;
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shade) close(); });

  /* ── the pill ── */
  var pill = null;
  function paintPill(waiting) {
    if (!PILL) return;
    if (!pill) {
      pill = el('button', 'wp-pill');
      pill.type = 'button';
      pill.addEventListener('click', function () { item().then(openFirst); });
      document.body.appendChild(pill);
    }
    pill.innerHTML = '<i></i><span>First look</span>' + (waiting ? '<b>' + waiting + ' waiting</b>' : '');
    pill.setAttribute('aria-label', 'Record your first look' + (waiting ? ', ' + waiting + ' recording waiting to be saved' : ''));
    pill.hidden = !!rec;
    side(pill);
  }
  function side(e) { var v = window.beachVoice; if (e) e.classList.toggle('wp-up', !!(v && v.button && v.button.shown && v.button.shown())); }
  var WAITING = [];
  function refreshWaiting() {
    return sweep().then(function (left) {
      WAITING = left.filter(function (t) { return !t.saved && !t.sea; }).sort(function (a, b) { return b.made - a.made; });
      paintPill(WAITING.length);
      return left;
    });
  }
  function openFirst() {
    if (WAITING.length) { keepSheet(WAITING[0]); return; }
    startSheet();
  }

  /* ── 1. before: what it is, and video or voice ── */
  var CAN = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  function startSheet() {
    var sh = sheet(function (s) {
      s.insertAdjacentHTML('beforeend',
        '<p class="wp-ey">World premiere</p>' +
        '<h2>Record your first look</h2>' +
        '<p>Your face and voice as you ' + (ITEM ? 'watch <i>' + esc(ITEM.title) + '</i>' : 'read or watch <i>' + esc(pageTitle()) + '</i>' + (pointNow() ? ', from where you are' : '')) + '. It stays on your own device.</p>');
      if (!CAN) {
        s.insertAdjacentHTML('beforeend', '<p class="wp-err">This browser can’t record here. Open the page in Safari or Chrome itself (not inside another app) and try again.</p>');
        return;
      }
      var known = clean(store.get('render:who'));
      var form = el('div');
      form.innerHTML =
        '<label><input type="checkbox" id="wp-link" checked> Make it a link that leads back here</label>' +
          '<div id="wp-named"><p class="wp-s">Your name on the link</p><input type="text" id="wp-name" autocomplete="nickname" maxlength="32" value="' + esc(known) + '" placeholder="a name"></div>' +
        '<div class="wp-row"><button type="button" class="wp-go wp-rec" data-kind="video"><i></i> Video</button>' +
        '<button type="button" class="wp-rec" data-kind="voice"><i></i> Voice only</button></div>' +
        '<p class="wp-s" id="wp-msg"></p>' +
        (known ? '<p class="wp-s"><a href="/world-premiere/' + esc(known) + '" style="color:#ffd56a">Your first looks</a>: where they are, and where to add where you posted them.</p>' : '') +
        '<details><summary>show the words</summary>' +
        '<p>A world premiere is the moment something is new for someone. It can be new to you; new between you and whoever made it, when what you say is new to them; or new to everyone. Your face and voice as you meet it carry that moment better than words written afterwards.</p>' +
        '<p>The recording is made in this browser and never sent anywhere. Save it to your phone or computer when you stop; if you don’t, it is deleted from this device after a day.</p>' +
        '<p>The link (happyseaurchin.com/world-premiere/your-name/' + esc(SLUG) + ') is drawn into the video at its start, its end and in its corner, so wherever you post it, it leads back here. When you stop, a small public note stands at that link: what you watched, when, for how long, what was on screen when, and a fingerprint that proves your file is the one you made. Never the recording. Saved to your Google Drive or anywhere else, it then plays beside this point for everyone.</p>' +
        '</details>';
      s.appendChild(form);
      var msg = form.querySelector('#wp-msg'), box = form.querySelector('#wp-link'), named = form.querySelector('#wp-named'), nm = form.querySelector('#wp-name');
      if (box) box.onchange = function () { named.hidden = !box.checked; };
      if (nm && !nm.value) voice().then(function (v) { if (v && v.propose && !nm.value) v.propose().then(function (p) { if (p && !nm.value) nm.value = p; }, function () {}); });
      form.querySelectorAll('button[data-kind]').forEach(function (b) {
        b.onclick = function () {
          var kind = b.getAttribute('data-kind'), link = !!(box && box.checked), name = nm ? clean(nm.value) : '';
          if (link && !name) { msg.className = 'wp-s wp-err'; msg.textContent = 'Give a name for the link, or untick it.'; nm.focus(); return; }
          form.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          msg.className = 'wp-s'; msg.textContent = link ? 'Making your link…' : 'Asking for your ' + (kind === 'video' ? 'camera and microphone' : 'microphone') + '…';
          prepare(link, name).then(function (who) {
            msg.textContent = 'Asking for your ' + (kind === 'video' ? 'camera and microphone' : 'microphone') + '…';
            return begin(kind, who);
          }).then(function () { close(); }, function (err) {
            form.querySelectorAll('button').forEach(function (x) { x.disabled = false; });
            msg.className = 'wp-s wp-err'; msg.textContent = err && err.message ? err.message : String(err);
          });
        };
      });
    });
    return sh;
  }

  /* the person's mirror founded before anything is recorded, so the link is real from its first frame */
  function prepare(link, name) {
    if (!link) return Promise.resolve(null);
    return voice().then(function (v) {
      if (!v || !v.enter) throw new Error('The beach can’t be reached just now, so no link can be made. Untick the link to record anyway.');
      return v.enter({ field: FIELD, name: name, intro: 'MIRROR — a world premiere record: each first look its maker recorded on their own device, its note at the address of what they watched (function:world-premiere).' })
        .then(function (r) {
          if (!r || !r.ok) throw new Error(r && r.code === 'lock_required' || r && r.status === 403
            ? 'That name is kept under another key. If it is yours, try again and give its key; else choose another name.'
            : 'No link was made: ' + ((r && r.error) || 'the beach did not answer') + '. Untick the link to record anyway.');
          var who = clean(r.name || name);
          store.set('render:who', who);
          return { name: who, made: r.made || r.born };
        });
    }).then(function (who) {
      if (ITEM) return who;
      /* beyond the spine: the first free of the person's 9.1 to 9.9 (function:world-premiere 9) */
      return readBlock(FIELD + ':' + who.name).then(function (own) {
        var nine = own && own['9'] && typeof own['9'] === 'object' ? own['9'] : {};
        for (var k = 1; k <= 9; k++) if (!nine[String(k)]) { who.n = String(k); return who; }
        throw new Error('Your nine first looks beyond the films are all noted. Untick the link to record this one anyway.');
      });
    });
  }

  /* ── 2. recording ── */
  var rec = null;
  function pickMime(kind) {
    var list = kind === 'video'
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      : ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < list.length; i++) try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    return '';
  }
  function extOf(mime, kind) { return /mp4/.test(mime) ? (kind === 'voice' ? 'm4a' : 'mp4') : /ogg/.test(mime) ? 'ogg' : 'webm'; }

  function begin(kind, who) {
    var constraints = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: kind === 'video' ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } } : false };
    return navigator.mediaDevices.getUserMedia(constraints).catch(function (e) {
      var n = e && e.name;
      throw new Error(n === 'NotAllowedError' || n === 'SecurityError'
        ? 'The ' + (kind === 'video' ? 'camera and microphone weren’t' : 'microphone wasn’t') + ' allowed. Allow ' + (kind === 'video' ? 'them' : 'it') + ' for this page in your browser’s settings, then try again.'
        : n === 'NotFoundError' ? 'No ' + (kind === 'video' ? 'camera' : 'microphone') + ' was found on this device.'
        : 'The ' + (kind === 'video' ? 'camera' : 'microphone') + ' couldn’t be started: ' + (e && e.message || n || 'unknown') + '.');
    }).then(function (cam) {
      var title = pageTitle(), began = new Date(), link = who ? HOST + linkPath(who.name, ITEM ? '' : who.n) : '';
      var r = rec = { kind: kind, who: who, title: title, began: began, link: link, cam: cam, chunks: [], chapters: [], t0: 0, ending: 0, stopped: false,
        at: who ? (ITEM ? ITEM.at : '9' + who.n) : '', point: pointNow() };
      var stream = cam, setup = Promise.resolve();
      if (kind === 'video') setup = composite(r).then(function (s) { if (s) stream = s; });
      return setup.then(function () {
        var mime = pickMime(kind), opts = {};
        if (mime) opts.mimeType = mime;
        if (kind === 'video') { opts.videoBitsPerSecond = 1500000; opts.audioBitsPerSecond = 96000; } else opts.audioBitsPerSecond = 96000;
        var mr;
        try { mr = new MediaRecorder(stream, opts); } catch (e) { mr = new MediaRecorder(stream); }
        r.mr = mr; r.mime = mr.mimeType || mime || (kind === 'video' ? 'video/webm' : 'audio/webm');
        mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
        mr.onstop = function () { finished(r); };
        r.t0 = performance.now();
        mr.start(1000);
        chapterTick(r);
        r.tick = setInterval(function () { chapterTick(r); paintBar(r); if ((performance.now() - r.t0) / 1000 > MAX_S) stop(); }, 500);
        bar(r);
        paintPill(WAITING.length);
      });
    });
  }
  function chapterTick(r) {
    var now = onScreen(), last = r.chapters[r.chapters.length - 1];
    if (!last || last.title !== now.title) r.chapters.push({ t: r.t0 ? (performance.now() - r.t0) / 1000 : 0, title: now.title, hash: now.hash, at: now.at || '' });
  }

  /* the camera drawn into a canvas with the link around it: an opening card, a corner code and the moment's title,
   * and a closing card; the canvas and the microphone recorded together */
  function composite(r) {
    var v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.srcObject = r.cam; r.view = v;
    var cv = document.createElement('canvas');
    if (!cv.captureStream) return v.play().then(function () { return null; }, function () { return null; });
    return new Promise(function (ok) {
      var done = false; function go() { if (!done) { done = true; ok(); } }
      v.onloadedmetadata = go; setTimeout(go, 2500);
    }).then(function () { return v.play().catch(function () {}); }).then(function () {
      var w = v.videoWidth || 1280, h = v.videoHeight || 720, k = Math.min(1, 960 / Math.max(w, h));
      cv.width = Math.round(w * k / 2) * 2; cv.height = Math.round(h * k / 2) * 2;
      r.cv = cv; r.g = cv.getContext('2d');
      var big = Math.round(Math.min(cv.width, cv.height) * 0.36), small = Math.round(Math.min(cv.width, cv.height) * 0.15);
      return Promise.all([r.link ? qrCanvas('https://' + r.link, big) : null, r.link ? qrCanvas('https://' + r.link, small) : null]);
    }).then(function (qrs) {
      r.qrBig = qrs[0]; r.qrSmall = qrs[1];
      draw(r);
      r.paint = setInterval(function () { draw(r); }, 1000 / 24);
      var out = r.cv.captureStream(24);
      r.cam.getAudioTracks().forEach(function (t) { out.addTrack(t); });
      return out;
    });
  }
  function draw(r) {
    var g = r.g, W = r.cv.width, H = r.cv.height, v = r.view, B = Math.min(W, H);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    if (v.videoWidth) {
      var s = Math.max(W / v.videoWidth, H / v.videoHeight), dw = v.videoWidth * s, dh = v.videoHeight * s;
      g.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    var t = r.t0 ? (performance.now() - r.t0) / 1000 : 0;
    var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    /* the moment's title and, on a line of its own beneath it, the link, along the foot */
    var fs = Math.round(B * 0.036), ls = Math.round(B * 0.03), m0 = B * 0.04, base = H - B * 0.04;
    var foot = (r.link ? fs + ls * 1.6 : fs) + B * 0.12;
    var grd = g.createLinearGradient(0, H - foot, 0, H); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,.74)');
    g.fillStyle = grd; g.fillRect(0, H - foot, W, foot);
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    var ch = r.chapters[r.chapters.length - 1];
    if (r.link) { g.fillStyle = '#ffd56a'; shrink(g, r.link, W - m0 * 2, ls, '600', FONT); g.fillText(fit(g, r.link, W - m0 * 2), m0, base); base -= ls * 1.6; }
    g.fillStyle = '#fff'; g.font = '600 ' + fs + 'px ' + FONT;
    g.fillText(fit(g, '▶ ' + (ch ? ch.title : r.title), W - m0 * 2 - (r.qrSmall && !r.link ? 0 : 0)), m0, base);
    if (r.qrSmall && t > 3.6 && !r.ending) { var q = r.qrSmall, m = Math.round(B * 0.03); g.globalAlpha = 0.92; g.drawImage(q, W - q.width - m, m); g.globalAlpha = 1; }
    /* the opening card, its first three and a half seconds, and the closing card */
    var a = r.ending ? 1 : t < 3 ? 1 : t < 3.6 ? (3.6 - t) / 0.6 : 0;
    if (a > 0) card(r, g, W, H, B, a, FONT, !!r.ending);
  }
  function card(r, g, W, H, B, a, FONT, end) {
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(6,12,22,.80)'; g.fillRect(0, 0, W, H);
    var pad = B * 0.07, q = r.qrBig, right = q ? q.width + pad * 1.4 : 0, tw = W - pad * 2 - right;
    g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#ffd56a';
    var y = H * 0.16;
    g.font = '700 ' + Math.round(B * 0.04) + 'px ' + FONT; g.fillText('WORLD PREMIERE', pad, y); y += B * 0.08;
    g.fillStyle = '#fff';
    var who = r.who ? r.who.name + '’s first look' : 'A first look';
    y = lines(g, who, pad, y, tw, Math.round(B * 0.075), '700', FONT, 2);
    y = lines(g, r.title, pad, y + B * 0.01, tw, Math.round(B * 0.058), '500', FONT, 2);
    g.fillStyle = '#c6d1dd'; g.font = '500 ' + Math.round(B * 0.04) + 'px ' + FONT;
    var d = r.began; g.fillText(day(d) + ' · ' + hm(d) + ' UTC' + (end ? ' · ' + clock((performance.now() - r.t0) / 1000) : ''), pad, y + B * 0.03);
    if (r.link) { g.fillStyle = '#ffd56a'; shrink(g, r.link, W - pad * 2, Math.round(B * 0.038), '600', FONT); g.fillText(fit(g, r.link, W - pad * 2), pad, H - pad - B * 0.02); }
    if (q) g.drawImage(q, W - pad - q.width, (H - q.height) / 2);
    g.restore();
  }
  /* a font made smaller, to six tenths at most, until the words fit the width */
  function shrink(g, s, w, px, weight, FONT) {
    g.font = weight + ' ' + px + 'px ' + FONT;
    var have = g.measureText(s).width;
    if (have > w) g.font = weight + ' ' + Math.max(Math.round(px * 0.6), Math.floor(px * w / have)) + 'px ' + FONT;
  }
  function fit(g, s, w) { if (g.measureText(s).width <= w) return s; while (s.length > 1 && g.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
  function lines(g, text, x, y, w, px, weight, FONT, max) {
    g.font = weight + ' ' + px + 'px ' + FONT;
    var words = String(text).split(/\s+/), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var tryL = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(tryL).width > w && line) {
        if (n === max - 1) { g.fillText(fit(g, line + ' ' + words.slice(i).join(' '), w), x, y); return y + px * 1.18; }
        g.fillText(line, x, y); y += px * 1.18; n++; line = words[i];
      } else line = tryL;
    }
    if (line) { g.fillText(line, x, y); y += px * 1.18; }
    return y;
  }

  /* the bar while recording: the person's own face (or a level), the time, Stop */
  function bar(r) {
    var b = r.bar = el('div', 'wp-bar'); b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Recording your first look');
    if (r.kind === 'video' && r.view) { r.view.className = ''; b.appendChild(r.view); }
    else { var m = el('div', 'wp-mic'); var i = el('i'); i.style.height = '6px'; m.appendChild(i); b.appendChild(m); r.level = i; meter(r); }
    var t = el('span', 'wp-t'); t.innerHTML = '<i></i><span>0:00</span>'; r.clock = t.lastChild; b.appendChild(t);
    var s = el('button', null, 'Stop'); s.type = 'button'; s.onclick = stop; b.appendChild(s);
    side(b);
    document.body.appendChild(b);
    s.focus();
  }
  function paintBar(r) { if (r.clock && r.t0) r.clock.textContent = clock((performance.now() - r.t0) / 1000); }
  function meter(r) {
    try {
      var C = window.AudioContext || window.webkitAudioContext, ac = r.ac = new C(), src = ac.createMediaStreamSource(r.cam), an = ac.createAnalyser();
      an.fftSize = 512; src.connect(an); var buf = new Uint8Array(an.fftSize);
      (function loop() { if (!rec || rec !== r || r.stopped) return; an.getByteTimeDomainData(buf); var p = 0; for (var i = 0; i < buf.length; i++) { var x = Math.abs(buf[i] - 128); if (x > p) p = x; } r.level.style.height = (6 + Math.min(40, p * 0.6)) + 'px'; requestAnimationFrame(loop); })();
    } catch (e) {}
  }

  /* ── 3. stopping: the closing card, the file, its fingerprint, the device's keeping, the note on the beach ── */
  function stop() {
    var r = rec; if (!r || r.ending) return;
    r.ending = performance.now();
    var btn = r.bar && r.bar.querySelector('button'); if (btn) { btn.disabled = true; btn.textContent = 'Finishing…'; }
    chapterTick(r);
    r.duration = (performance.now() - r.t0) / 1000;
    (r.kind === 'video' && r.cv ? wait(1600) : Promise.resolve()).then(function () { try { r.mr.stop(); } catch (e) { finished(r); } });
  }
  function finished(r) {
    if (r.stopped) return; r.stopped = true;
    clearInterval(r.tick); clearInterval(r.paint);
    r.cam.getTracks().forEach(function (t) { t.stop(); });
    if (r.ac) try { r.ac.close(); } catch (e) {}
    if (r.bar) r.bar.remove();
    rec = null; paintPill(WAITING.length);
    var blob = new Blob(r.chunks, { type: r.mime.split(';')[0] });
    var ext = extOf(r.mime, r.kind), when = r.began.toISOString().slice(0, 10);
    var who = r.who ? r.who.name : 'first-look';
    var take = {
      id: 'wp-' + r.began.getTime() + '-' + Math.random().toString(36).slice(2, 7),
      made: Date.now(), saved: false, blob: blob,
      meta: { slug: SLUG, path: PATH, title: r.title, at: r.at, name: r.who ? r.who.name : '', made: !!(r.who && r.who.made), link: r.link,
        point: r.point ? { at: r.point.at, title: r.point.title } : null,
        kind: r.kind, mime: blob.type, size: blob.size, duration: r.duration, began: r.began.toISOString(),
        chapters: r.chapters.map(function (c) { return { t: Math.round(c.t), title: c.title, hash: c.hash, at: c.at }; }),
        file: 'world-premiere-' + SLUG + '-' + who + '-' + when + '.' + ext, sha256: '' }
    };
    var shown = keepSheet(take, 'Finishing…');
    fingerprint(blob).then(function (hex) {
      take.meta.sha256 = hex;
      return putTake(take);
    }).then(function () {
      keepSheet(take);
      if (take.meta.link) note(take);
    });
    return shown;
  }
  function fingerprint(blob) {
    if (!(window.crypto && crypto.subtle)) return Promise.resolve('');
    return blob.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf); })
      .then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }, function () { return ''; });
  }

  /* the note at the link: the person's own mirror read, this address set, the mirror kept whole (function:world-premiere 3:
   * 1 where it lives, said later by its holder; 2 its fingerprint; 3 its chapters; 4 how new, said later; 5 when it began) */
  function recordOf(m) {
    var d = new Date(m.began), rec = {
      _: 'First look at ' + m.title + ', ' + day(d) + ' at ' + hm(d) + ' UTC: ' + (m.kind === 'video' ? 'video' : 'voice') + ', ' + spoken(m.duration) + ', kept on ' + m.name + '’s own device.',
      '2': m.sha256 ? 'sha256:' + m.sha256 + ' · ' + m.size + ' bytes · ' + m.mime : 'no fingerprint: this device could not make one · ' + m.size + ' bytes · ' + m.mime,
      '5': m.began,
      '6': 'https://' + HOST + m.path
    };
    if (m.point && m.point.at) rec['7'] = 'began at ' + m.point.at + ' — ' + m.point.title;
    var ch = m.chapters.slice(0, 9);
    if (ch.length) {
      rec['3'] = { _: 'Chapters — what was on screen as it was recorded' + (m.chapters.length > 9 ? ' (the first nine of ' + m.chapters.length + ')' : '') };
      ch.forEach(function (c, i) { rec['3'][String(i + 1)] = clock(c.t) + ' — ' + c.title + (c.at ? ' · @' + c.at : '') + (c.hash ? ' · #' + c.hash : ''); });
    }
    return rec;
  }
  function note(take) {
    var m = take.meta;
    take.noted = 'writing'; paintNote(take);
    return readBlock(FIELD + ':' + m.name).then(function (own) {
      var tree = own && typeof own === 'object' ? JSON.parse(JSON.stringify(own)) : {};
      if (m.at.length > 1) {
        var top = m.at[0];
        if (!tree[top] || typeof tree[top] !== 'object') tree[top] = { _: 'ELSEWHERE — first looks at pages beyond spine:world-premiere, one a digit, each with its page at 6 and where it began at 7 (function:world-premiere 9).' };
        tree[top][m.at.slice(1)] = recordOf(m);
      } else tree[m.at] = recordOf(m);
      return voice().then(function (v) {
        if (!v || !v.keep) return { ok: false, error: 'the beach can’t be reached just now' };
        return v.keep({ field: FIELD, content: tree, name: m.name });
      });
    }).then(function (r) {
      take.noted = r && r.ok ? 'done' : 'failed'; take.noteError = r && !r.ok ? (r.error || 'the beach did not answer') : '';
      putTake(take); paintNote(take);
    }, function (e) { take.noted = 'failed'; take.noteError = e && e.message || 'the beach did not answer'; paintNote(take); });
  }
  var noteEl = null;
  function paintNote(take) {
    if (!noteEl || !noteEl.isConnected || noteEl.getAttribute('data-id') !== take.id) return;
    var st = take.noted;
    noteEl.className = 'wp-s' + (st === 'done' ? ' wp-ok' : st === 'failed' ? ' wp-err' : '');
    noteEl.innerHTML = st === 'done' ? 'The link is live: its note stands on the beach. <a href="https://' + esc(take.meta.link) + '" target="_blank" rel="noopener" style="color:inherit">Open it</a>'
      : st === 'failed' ? 'The link’s note wasn’t written: ' + esc(take.noteError) + '. <button type="button" class="wp-quiet" data-again>Try again</button>'
      : st === 'writing' ? 'Writing the link’s note…' : '';
    var again = noteEl.querySelector('[data-again]'); if (again) again.onclick = function () { note(take); };
  }

  /* ── 4. after: keep it, share it, its link and the words to post with it ── */
  function description(m) {
    var d = new Date(m.began), out = ['My world premiere: a first look at ' + m.title + ', ' + day(d) + '.'];
    if (m.link) out.push('https://' + m.link);
    /* every moment as it was, the first at 0:00 (YouTube makes chapters of such a list where there are three or more,
     * each ten seconds or longer; shorter ones stay as plain times) */
    var ch = m.chapters.slice();
    if (ch.length) { ch[0] = { t: 0, title: ch[0].title }; out.push(''); ch.forEach(function (x) { out.push(clock(x.t) + ' ' + x.title); }); }
    return out.join('\n');
  }
  /* the file as it is shared: Chrome's share list takes an .m4a under audio/x-m4a and refuses audio/mp4, which is what
   * its own recorder makes, so a voice take shared under its own type did nothing on Android (David, 12 Dec 2026) */
  function shareFile(m, blob) { return new File([blob], m.file, { type: m.mime === 'audio/mp4' ? 'audio/x-m4a' : m.mime }); }
  function keepSheet(take, busy) {
    var m = take.meta, file = shareFile(m, take.blob);
    var url = URL.createObjectURL(take.blob);
    return sheet(function (s) {
      s.insertAdjacentHTML('beforeend', '<p class="wp-ey">World premiere</p><h2>' + esc(m.name ? m.name + '’s first look' : 'Your first look') + '</h2>' +
        '<p class="wp-s">' + esc(m.title) + ' · ' + clock(m.duration) + ' · ' + (m.kind === 'video' ? 'video' : 'voice') + ' · on this device only</p>');
      var media = el(m.kind === 'video' ? 'video' : 'audio'); media.controls = true; media.src = url; media.setAttribute('playsinline', ''); media.preload = 'metadata';
      s.appendChild(media);
      if (busy) { s.appendChild(el('p', 'wp-s', busy)); return; }
      var driveHolder = el('div'); s.appendChild(driveHolder); driveButton(take, driveHolder);
      var row = el('div', 'wp-row');
      var save = el('button', 'wp-go', 'Save to this device'); save.type = 'button';
      save.onclick = function () {
        var a = document.createElement('a'); a.href = url; a.download = m.file; document.body.appendChild(a); a.click(); a.remove();
        take.saved = true; putTake(take); refreshWaiting(); saved.textContent = 'Saved as ' + m.file + '. It stays here too until a day after you made it.';
      };
      row.appendChild(save);
      if (navigator.canShare && navigator.share) try {
        if (navigator.canShare({ files: [file] })) {
          var sh = el('button', null, 'Share…'); sh.type = 'button';
          sh.onclick = function () {
            var title = (m.name ? m.name + '’s first look at ' : 'A first look at ') + m.title + ', ' + day(new Date(m.began));
            shareMsg.className = 'wp-s'; shareMsg.textContent = '';
            navigator.share({ files: [file], title: title, text: description(m) }).then(function () {
              take.saved = true; putTake(take); refreshWaiting();
              shareMsg.className = 'wp-s wp-ok'; shareMsg.textContent = 'Shared.' + (m.link ? ' Once it is up, put its link below so it shows beside your first look.' : '');
            }, function (e) {
              if (e && e.name === 'AbortError') return;      /* they closed the share sheet */
              shareMsg.className = 'wp-s wp-err';
              shareMsg.textContent = 'This phone wouldn’t share it from here (' + ((e && e.name) || 'refused') + '). Save it, then share it from your Files app.';
            });
          };
          row.appendChild(sh);
        }
      } catch (e) {}
      s.appendChild(row);
      var shareMsg = el('p', 'wp-s'); s.appendChild(shareMsg);
      var saved = el('p', 'wp-s', 'Kept on this device until ' + day(new Date(take.made + KEEP_MS)) + ', ' + hm(new Date(take.made + KEEP_MS)) + ' UTC, then deleted unless you save it.');
      s.appendChild(saved);
      if (m.link) {
        s.insertAdjacentHTML('beforeend', '<p style="margin-top:16px">Its link, in the video and on the beach:</p><p class="wp-link">https://' + esc(m.link) + '</p>');
        noteEl = el('p', 'wp-s'); noteEl.setAttribute('data-id', take.id); s.appendChild(noteEl); paintNote(take);
        var made = m.made && window.beachVoice && window.beachVoice.made ? window.beachVoice.made({ field: FIELD, name: m.name }) : null;
        if (made && made.key) s.insertAdjacentHTML('beforeend', '<p class="wp-s">Your name and key on the beach, shown once: keep them to add to this from another device.</p><p class="wp-key">' + esc(made.name) + ' · ' + esc(made.key) + '</p>');
      }
      var words = el('details'); words.innerHTML = '<summary>Words to post with it</summary><p class="wp-s">The link, and the chapters: what was on screen when.</p>';
      var ta = el('textarea'); ta.readOnly = true; ta.value = description(m); words.appendChild(ta);
      var cp = el('button', null, 'Copy the words'); cp.type = 'button';
      cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(function () { cp.textContent = 'Copied'; }, function () { ta.select(); }); };
      words.appendChild(el('div', 'wp-row')).appendChild(cp);
      s.appendChild(words);
      if (m.link && m.at) s.appendChild(livesBox(m));
      var row2 = el('div', 'wp-row');
      var del = el('button', 'wp-quiet', 'Delete it from this device'); del.type = 'button';
      del.onclick = function () { dropTake(take.id).then(function () { URL.revokeObjectURL(url); refreshWaiting(); close(); }); };
      var again = el('button', 'wp-quiet', 'Record another'); again.type = 'button';
      again.onclick = function () { startSheet(); };
      row2.appendChild(del); row2.appendChild(again);
      var all = el('a', null, 'Everyone’s first looks here'); all.href = '/world-premiere/' + (m.slug || SLUG); all.style.cssText = 'color:#9fb0c2;align-self:center;font-size:14px'; row2.appendChild(all);
      s.appendChild(row2);
    });
  }

  /* where the recording lives once it is posted: said at the record's 1 through the beach's voice, so the link page
   * plays it and everyone's first looks show it (function:world-premiere 3.1 and 6) */
  function sayLives(m, u) {
    return voice().then(function (v) {
      if (!v || !v.say) return { ok: false, error: 'the beach can’t be reached just now' };
      return v.say({ field: FIELD, at: A(m.at + '1'), text: u, name: m.name });
    });
  }
  var HOWTO = 'In Google Drive: ⋮ → Share → General access: Anyone with the link → Copy link. On YouTube: Unlisted or Public, then Share → Copy link.';
  function livesBox(m) {
    var box = el('div');
    box.innerHTML = '<p style="margin-top:18px">Where did you put it?</p>' +
      '<p class="wp-s">Once it is up, paste its link here and it plays beside your first look for everyone. ' + esc(HOWTO) + '</p>' +
      '<div class="wp-row" style="flex-wrap:nowrap"><input type="url" inputmode="url" placeholder="https://…" aria-label="Where you put it"><button type="button">Add</button></div>' +
      '<p class="wp-s" data-msg></p>' +
      '<p class="wp-s">Or later, at your own page: <a href="/world-premiere/' + esc(m.name) + '" style="color:#ffd56a">happyseaurchin.com/world-premiere/' + esc(m.name) + '</a></p>';
    var inp = box.querySelector('input'), btn = box.querySelector('button'), msg = box.querySelector('[data-msg]');
    btn.onclick = function () {
      var u = inp.value.trim(), ok = false;
      try { ok = /^https?:$/.test(new URL(u).protocol); } catch (e) {}
      if (!ok) { msg.className = 'wp-s wp-err'; msg.textContent = 'That isn’t a link: paste the address where you put it.'; inp.focus(); return; }
      btn.disabled = true; msg.className = 'wp-s'; msg.textContent = 'Adding it…';
      sayLives(m, u).then(function (r) {
        btn.disabled = false;
        msg.className = r && r.ok ? 'wp-s wp-ok' : 'wp-s wp-err';
        msg.innerHTML = r && r.ok ? 'Added. It plays at <a href="https://' + esc(m.link) + '" target="_blank" rel="noopener" style="color:inherit">its link</a>.' : 'Not added: ' + esc((r && r.error) || 'the beach did not answer') + '.';
      });
    };
    return box;
  }


  /* ── one press: Save to my Google Drive (function:world-premiere 8) ── */
  var driveP = null;
  function driveClient() {
    if (driveP) return driveP;
    var at = function (law, a) { var id = law && law[a] && typeof law[a] === 'object' ? lineOf(law[a]['1']) : ''; return /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(id) ? id : ''; };
    /* one ID for the whole site, named in this law or in the voice note's (function:voice-note 4.1) */
    driveP = readBlock('function:' + FIELD).then(function (law) { return at(law, '8'); }, function () { return ''; })
      .then(function (id) { return id || readBlock('function:voice-note').then(function (law) { return at(law, '4'); }, function () { return ''; }); });
    return driveP;
  }
  var gisP = null;
  function gis() {
    if (gisP) return gisP;
    gisP = new Promise(function (ok, no) {
      if (window.google && google.accounts && google.accounts.oauth2) { ok(); return; }
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { window.google && google.accounts && google.accounts.oauth2 ? ok() : no(new Error('Google’s sign-in did not load')); };
      s.onerror = function () { gisP = null; no(new Error('Google’s sign-in could not be reached')); };
      document.head.appendChild(s);
    });
    return gisP;
  }
  /* the token is asked for inside the press itself, so the browser lets Google's window open: the client is made first */
  var tokenClient = null, tokenWait = null;
  function driveReady(id) {
    return gis().then(function () {
      if (!tokenClient) tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: id, scope: 'https://www.googleapis.com/auth/drive.file',
        callback: function (r) { var w = tokenWait; tokenWait = null; if (!w) return; if (r && r.access_token) w.ok(r.access_token); else w.no(new Error((r && (r.error_description || r.error)) || 'Google said no')); },
        error_callback: function (e) { var w = tokenWait; tokenWait = null; if (w) w.no(new Error(e && e.type === 'popup_closed' ? 'the Google window was closed before it finished' : 'Google’s window could not open (' + ((e && e.type) || 'blocked') + ')')); }
      });
      return true;
    });
  }
  function askToken() { return new Promise(function (ok, no) { tokenWait = { ok: ok, no: no }; tokenClient.requestAccessToken({ prompt: '' }); }); }
  var DRIVE = 'https://www.googleapis.com/drive/v3', UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
  function gapi(token, url, opts) {
    opts = opts || {}; opts.headers = Object.assign({ Authorization: 'Bearer ' + token }, opts.headers || {});
    return fetch(url, opts).then(function (r) {
      if (r.ok) return r;
      return r.text().then(function (x) { throw new Error('Google Drive answered ' + r.status + (x ? ': ' + x.replace(/\s+/g, ' ').slice(0, 160) : '')); });
    });
  }
  /* the person's own folder for them, made once by this site (drive.file sees only what the site itself made) */
  var PREMIERES = { name: 'World premieres', about: 'First looks recorded on happyseaurchin.com, each with its link back: https://happyseaurchin.com/world-premiere', kept: 'wp-drive-folder' };
  function folder(token, into) {
    into = into || PREMIERES;
    var kept = store.get(into.kept);
    var check = kept ? gapi(token, DRIVE + '/files/' + encodeURIComponent(kept) + '?fields=id,trashed').then(function (r) { return r.json(); }).then(function (f) { return f && !f.trashed ? f.id : ''; }, function () { return ''; }) : Promise.resolve('');
    return check.then(function (id) {
      if (id) return id;
      var q = "name = '" + into.name + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
      return gapi(token, DRIVE + '/files?fields=files(id)&q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (l) {
        if (l && l.files && l.files[0]) return l.files[0].id;
        return gapi(token, DRIVE + '/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: into.name, mimeType: 'application/vnd.google-apps.folder', description: into.about }) })
          .then(function (r) { return r.json(); }).then(function (f) { return f.id; });
      });
    }).then(function (id) { if (id) store.set(into.kept, id); return id; });
  }
  /* a resumable upload, the whole file in one go, its progress shown */
  function upload(token, take, folderId, progress) {
    var m = take.meta, type = m.mime;
    var meta = { name: m.file, mimeType: type, description: m.about || description(m) };
    if (folderId) meta.parents = [folderId];
    return gapi(token, UPLOAD + '/files?uploadType=resumable&fields=id,webViewLink', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type, 'X-Upload-Content-Length': String(take.blob.size) },
      body: JSON.stringify(meta)
    }).then(function (r) {
      var where = r.headers.get('Location') || r.headers.get('location');
      return new Promise(function (ok, no) {
        var x = new XMLHttpRequest();
        if (where) { x.open('PUT', where); x.setRequestHeader('Content-Type', type); }
        else {
          /* where the browser is not shown the upload's address, the file and its name in one multipart request */
          x.open('POST', UPLOAD + '/files?uploadType=multipart&fields=id,webViewLink');
          x.setRequestHeader('Authorization', 'Bearer ' + token);
          var cut = 'wp' + Math.random().toString(36).slice(2);
          x.setRequestHeader('Content-Type', 'multipart/related; boundary=' + cut);
          var body = new Blob(['--' + cut + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + cut + '\r\nContent-Type: ' + type + '\r\n\r\n', take.blob, '\r\n--' + cut + '--']);
        }
        x.upload.onprogress = function (e) { if (e.lengthComputable) progress(e.loaded / e.total); };
        x.onload = function () {
          if (x.status >= 200 && x.status < 300) { try { ok(JSON.parse(x.responseText)); } catch (e) { no(new Error('Google Drive’s answer could not be read')); } }
          else no(new Error('Google Drive answered ' + x.status));
        };
        x.onerror = function () { no(new Error('the upload was cut off: try again')); };
        x.send(where ? take.blob : body);
      });
    });
  }
  function viewable(token, id) {
    return gapi(token, DRIVE + '/files/' + encodeURIComponent(id) + '/permissions?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'reader', type: 'anyone' }) });
  }
  /* a take into the person's own Drive, in their folder for it, viewable by anyone with its link: → that link. The token is
   * asked for at once, so this is called inside the press itself; say: each step in words */
  function keepInDrive(take, into, say) {
    say('Asking Google…');
    return askToken().then(function (token) {
      say('Saving to your Google Drive…');
      return folder(token, into).then(function (fid) {
        return upload(token, take, fid, function (f) { say('Saving to your Google Drive… ' + Math.round(f * 100) + '%'); });
      }).then(function (f) {
        say('Making it viewable by link…');
        return viewable(token, f.id).then(function () { return f.webViewLink || 'https://drive.google.com/file/d/' + f.id + '/view'; });
      });
    });
  }
  function driveButton(take, holder) {
    var m = take.meta;
    driveClient().then(function (id) {
      if (!id) return;
      return driveReady(id).then(function () {
        if (!holder.isConnected) return;
        var b = el('button', 'wp-go', 'Save to my Google Drive'); b.type = 'button';
        var msg = el('p', 'wp-s', m.link ? 'One press: into your own Drive, viewable by link, and linked here so it plays for everyone.' : 'One press: into your own Drive, viewable by link.');
        b.onclick = function () {
          b.disabled = true; msg.className = 'wp-s';
          keepInDrive(take, PREMIERES, function (t) { msg.textContent = t; }).then(function (u) {
            take.saved = true; take.drive = u; putTake(take); refreshWaiting();
            if (!m.link || !m.at) { msg.className = 'wp-s wp-ok'; msg.innerHTML = 'Saved to your Google Drive: <a href="' + esc(u) + '" target="_blank" rel="noopener" style="color:inherit">open it</a>.'; return; }
            msg.textContent = 'Linking it here…';
            return sayLives(m, u).then(function (r) {
              msg.className = r && r.ok ? 'wp-s wp-ok' : 'wp-s wp-err';
              msg.innerHTML = r && r.ok ? 'Saved to your Google Drive and linked: it plays at <a href="https://' + esc(m.link) + '" target="_blank" rel="noopener" style="color:inherit">its link</a> for everyone.'
                : 'Saved to your Google Drive (<a href="' + esc(u) + '" target="_blank" rel="noopener" style="color:inherit">open it</a>), but not linked here: ' + esc((r && r.error) || 'the beach did not answer') + '. Paste that link below.';
            });
          }).catch(function (e) { b.disabled = false; msg.className = 'wp-s wp-err'; msg.textContent = 'Not saved to your Drive: ' + (e && e.message || e) + '.'; });
        };
        holder.appendChild(b); holder.appendChild(msg);
      });
    }).catch(function () {});
  }

  /* ── everyone's first looks on this page, each beside the step its moment passed ── */
  function markHere() {
    var steps = document.querySelectorAll('section[data-step]');
    if (!steps.length) steps = document.querySelectorAll('[data-sp][data-part="title"]');
    if (!steps.length) return Promise.resolve(0);
    style();
    return item().then(function () {
      return fetch('/api/mirrors?family=' + FIELD, { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; });
    }).then(function (d) {
      var mirrors = (d && d.mirrors) || {}, at = {};
      Object.keys(mirrors).forEach(function (h) {
        var mir = mirrors[h], recs = [];
        if (ITEM && mir && typeof mir[ITEM.at] === 'object') recs.push({ d: ITEM.at, r: mir[ITEM.at] });
        var nine = mir && mir['9'];
        if (nine && typeof nine === 'object') for (var k = 1; k <= 9; k++) {
          var r9 = nine[String(k)];
          if (r9 && typeof r9 === 'object' && pathOf(lineOf(r9['6'])) === PATH) recs.push({ d: '9' + k, r: r9 });
        }
        recs.forEach(function (x) {
          var line = lineOf(x.r), kind = (/:\s*(video|voice),/.exec(line) || [])[1] || '', lives = /^https?:/.test(lineOf(x.r['1'])) ? lineOf(x.r['1']) : '';
          var link = '/world-premiere/' + encodeURIComponent(h) + '/' + SLUG + (x.d.length > 1 ? '/' + x.d.slice(1) : '');
          var seen = {}, ch = x.r['3'];
          function add(point, t) { if (!point || seen[point]) return; seen[point] = 1; (at[point] = at[point] || []).push({ who: h, t: t, kind: kind, lives: lives, link: link }); }
          if (ch && typeof ch === 'object') for (var c = 1; c <= 9; c++) {
            var mm = /^(\d+(?::\d\d)+)\s+—\s+.*?·\s*@(\S+)/.exec(lineOf(ch[String(c)]));
            if (mm) add(mm[2], mm[1]);
          }
          add((/^began at (\S+)/.exec(lineOf(x.r['7'])) || [])[1], '0:00');
        });
      });
      var n = 0;
      [].forEach.call(steps, function (s) {
        var a = s.getAttribute('data-step') || s.getAttribute('data-sp'), list = at[a];
        if (!list) return;
        var host = s.matches('[data-part="title"]') ? s : (s.querySelector('h1, h2, h3') || s.firstElementChild);
        if (!host || (host.nextElementSibling && host.nextElementSibling.classList.contains('wp-here'))) return;
        var box = el('div', 'wp-here'); box.setAttribute('aria-label', 'First looks recorded at this point');
        list.forEach(function (x) {
          var a2 = el('a', null, '▶ ' + x.who + ' ' + x.t);
          a2.href = x.link + '?t=' + secs(x.t);
          a2.title = (x.kind === 'voice' ? 'A voice' : x.kind === 'video' ? 'A video' : 'A') + ' first look by ' + x.who + ', at ' + x.t + (x.lives ? '' : ' (not posted yet)');
          box.appendChild(a2); n++;
        });
        host.insertAdjacentElement('afterend', box);
      });
      return n;
    });
  }

  /* ── start ── */
  function boot() {
    if (document.documentElement.classList.contains('framed') || window.self !== window.top) return;
    style();
    if (!PILL) { refreshWaiting(); return; }
    paintPill(0);
    item().then(function () { if (pill) pill.title = ITEM ? 'Record your first look at ' + ITEM.title : 'Record your first look'; });
    refreshWaiting();
  }
  window.worldPremiere = { open: function () { return item().then(openFirst); }, takes: allTakes, now: onScreen, point: pointNow, stop: stop, markHere: markHere,
    /* lent to voice-note.js: takes() sweeps first, so what it gives is a day old at most */
    kit: { can: CAN, mime: pickMime, ext: extOf, print: fingerprint, clock: clock, spoken: spoken, day: day, takes: sweep, put: putTake, drop: dropTake, share: shareFile,
      driveClient: driveClient, driveReady: driveReady, keepInDrive: keepInDrive } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
