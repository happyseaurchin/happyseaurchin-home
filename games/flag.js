/* THE FLAG — any game's small button for a player to say FANTASTIC, PROBLEM or QUERY about what just happened, in
 * their own words, kept as one line in the game's room on the beach (David, 22 December 2026: 'it could be a flag as
 * in, this is brilliant, or this is a problem. Or this is a question … fantastic, problem, query, the 3 options … We
 * want it minimal. We want something that already fits. And it can be used … for any game').
 *
 * A game takes it if its makers want it, with one tag beside the plug's (on a page hosted elsewhere, the script is
 * https://happyseaurchin.com/games/flag.js):
 *
 *   <script src="/games/flag.js" data-game="<game>"></script>
 *
 *   data-button="none"   the game draws its own Flag button and calls GameFlag.open(); otherwise a small ⚑ stands
 *                        in a corner of the page
 *   data-place="br"      that corner: tr, tl, br or bl (bottom right by default)
 *   data-room="pool:…"   the room, where the game's law names none the plug can read
 *
 * and may say what moment of play a flag is about, so the line names it and keeps what the game needs to see it again:
 *
 *   GameFlag.moment = function () { return { label: 'round 12', said: 'Round 12: 3 stones · Blue takes 2',
 *                                            record: { … }, name: 'ann' }; };
 *
 * WHERE IT LANDS: the game's room, pool:<game>, the open pool every game on the beach already keeps (its law's room,
 * read through the plug, beachGame.law(), where the page has it), where the game's talk and its results' proofs stand
 * (ways:game-plug; button/game.js). One line, kept as the plug's own notes are, { _, 1: who, 2: the day's address,
 * 3: when }: '<WORD> — <their words> · <the moment>'; and where the game gives a record of the moment, at 7, where the
 * room keeps a result's proof, never trusted, only played again. No key is asked for, so a visitor flags as easily as
 * a named player; nothing of the game's own play is touched; the beach is the only place written. Every game's flags
 * are read at https://happyseaurchin.com/flags?game=<game>.
 *
 * weft, lane octopus-carry.1, 22 December 2026. */
(function () {
  'use strict';
  if (window.GameFlag) return;
  var me = document.currentScript;
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var WORDS = [
    { w: 'FANTASTIC', ask: 'What was brilliant?' },
    { w: 'PROBLEM', ask: 'What went wrong?' },
    { w: 'QUERY', ask: 'What would you like to ask?' }
  ];
  var MAX_WORDS = 600, MAX_RECORD = 16000;

  function attr(n) { return (me && me.getAttribute(n)) || ''; }
  function slug(s) { s = String(s || '').trim().toLowerCase(); return /^[a-z0-9][a-z0-9-]{0,63}$/.test(s) ? s : ''; }
  var GAME = slug(attr('data-game')) || slug((document.querySelector('script[data-game]') || { getAttribute: function () { return ''; } }).getAttribute('data-game'));
  var PLACE = /^(tr|tl|br|bl)$/.test(attr('data-place')) ? attr('data-place') : 'br';

  /* the sundial's day, written full width, as the plug writes it: year, season, month in season, week band, day in band, '00' */
  function dayAddress(d) {
    var y = d.getUTCFullYear(), m0 = d.getUTCMonth(), dd = d.getUTCDate();
    return String(y) + (Math.floor(m0 / 3) + 1) + (m0 % 3 + 1) + (Math.floor((dd - 1) / 7) + 1) + ((dd - 1) % 7 + 1) + '00';
  }
  function today() {
    try { var G = window.beachGame; if (G && typeof G.today === 'function') { var t = String(G.today()); if (/^\d{10}$/.test(t)) return t; } } catch (e) {}
    return dayAddress(new Date());
  }
  /* the room: the page's own word for it, else the law's room as the plug reads it, else pool:<game> */
  function room() {
    var given = attr('data-room');
    if (/^pool:[a-z0-9][a-z0-9:-]{0,96}$/.test(given)) return Promise.resolve(given);
    var fallback = GAME ? 'pool:' + GAME : '';
    var G = window.beachGame;
    if (!G || typeof G.law !== 'function') return Promise.resolve(fallback);
    return Promise.race([
      Promise.resolve().then(function () { return G.law(); }).then(function (L) { return (L && /^pool:/.test(L.room || '')) ? L.room : fallback; }, function () { return fallback; }),
      new Promise(function (ok) { setTimeout(function () { ok(fallback); }, 4000); })
    ]);
  }
  function moment() {
    var m = null;
    try { m = typeof window.GameFlag.moment === 'function' ? window.GameFlag.moment() : null; } catch (e) { m = null; }
    return m && typeof m === 'object' ? m : {};
  }
  function nameNow(m) {
    var n = String((m && m.name) || '').trim();
    if (!n) { try { var G = window.beachGame; n = G && typeof G.name === 'function' ? String(G.name() || '') : ''; } catch (e) { n = ''; } }
    return n.replace(/[^a-z0-9_\s.-]/gi, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  /* one flag, kept: { word, words, name } → { ok, room, slot } or { ok: false, error } */
  function send(op) {
    op = op || {};
    var word = String(op.word || '').toUpperCase();
    if (!WORDS.some(function (x) { return x.w === word; })) return Promise.resolve({ ok: false, error: 'a flag opens with FANTASTIC, PROBLEM or QUERY' });
    var m = op.moment || moment();
    var words = String(op.words || '').replace(/\s+/g, ' ').trim().slice(0, MAX_WORDS);
    var label = String(m.label || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    var who = String(op.name || '').trim() || nameNow(m);
    var text = word + (words ? ' — ' + words : '') + (label ? ' · ' + label : '');
    var entry = { _: text, 1: who ? who + ', a visitor' : 'a visitor', 2: today(), 3: new Date().toISOString() };
    if (label || m.said || m.record != null) {
      var rec = { game: GAME, label: label, said: String(m.said || '').slice(0, 600), record: m.record == null ? null : m.record };
      var s = '';
      try { s = JSON.stringify(rec); } catch (e) { s = ''; }
      if (s.length > MAX_RECORD) { rec.record = null; rec.cut = 'the record was too long to keep'; s = JSON.stringify(rec); }
      if (s) entry['7'] = s;
    }
    return room().then(function (R) {
      if (!R) return { ok: false, error: 'this page names no game, so there is no room to keep the flag in' };
      return fetch(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ block: R, append: true, content: entry }) })
        .then(function (r) {
          return r.json().catch(function () { return null; }).then(function (d) {
            if (!r.ok || (d && d.error)) return { ok: false, room: R, error: (d && (d.error || d.message)) || ('the beach answered ' + r.status) };
            return { ok: true, room: R, slot: d && d.slot != null ? String(d.slot) : '', line: text };
          });
        }, function (e) { return { ok: false, room: R, error: (e && e.message) || 'the beach did not answer' }; });
    });
  }

  // ── the sheet ──
  var css = [
    '.gf-btn{position:fixed;z-index:2147483000;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(11,17,32,.78);color:#fff;font:400 20px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent}',
    '.gf-btn:focus-visible{outline:3px solid #ffcf7a;outline-offset:2px}',
    '.gf-tr{top:calc(10px + env(safe-area-inset-top,0px));right:10px}.gf-tl{top:calc(10px + env(safe-area-inset-top,0px));left:10px}',
    '.gf-br{bottom:calc(10px + env(safe-area-inset-bottom,0px));right:10px}.gf-bl{bottom:calc(10px + env(safe-area-inset-bottom,0px));left:10px}',
    '.gf-veil{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px}',
    '.gf-veil[hidden]{display:none}',
    '.gf{--gf-bg:var(--lb-bg,rgba(11,17,32,.97));--gf-ink:var(--lb-ink,#eef2fb);--gf-mute:var(--lb-mute,#a9b6d6);--gf-line:var(--lb-line,rgba(169,182,214,.24));--gf-chip:var(--lb-chip,rgba(255,255,255,.06));--gf-accent:var(--lb-accent,#ffcf7a);--gf-on:var(--lb-on,#1d1404);',
    'width:100%;max-width:420px;max-height:calc(100vh - 32px);overflow:auto;background:var(--gf-bg);color:var(--gf-ink);border:1px solid var(--gf-line);border-radius:16px;padding:18px 18px 16px;box-shadow:0 18px 50px rgba(0,0,0,.45);font:400 15px/1.45 var(--lb-font,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif)}',
    '.gf h2{margin:0;font-weight:700;font-size:19px;line-height:1.2;font-family:var(--lb-disp,inherit);letter-spacing:.01em}',
    '.gf .gf-about{margin:4px 0 0;color:var(--gf-mute);font-size:13.5px}',
    '.gf .gf-words{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0 0}',
    '.gf .gf-words button{appearance:none;border:1px solid var(--gf-line);background:var(--gf-chip);color:var(--gf-ink);border-radius:10px;padding:11px 4px;font-family:inherit;font-weight:700;font-size:13px;line-height:1;letter-spacing:.06em;cursor:pointer}',
    '.gf .gf-words button[aria-pressed="true"]{background:var(--gf-accent);border-color:var(--gf-accent);color:var(--gf-on)}',
    '.gf textarea,.gf input{box-sizing:border-box;width:100%;margin:12px 0 0;border:1px solid var(--gf-line);background:var(--gf-chip);color:var(--gf-ink);border-radius:10px;padding:10px 11px;font-family:inherit;font-size:15px;line-height:1.4;resize:vertical}',
    '.gf textarea{min-height:92px}',
    '.gf textarea::placeholder,.gf input::placeholder{color:var(--gf-mute)}',
    '.gf .gf-as{margin:8px 0 0;color:var(--gf-mute);font-size:13px}',
    '.gf .gf-row{display:flex;gap:8px;justify-content:flex-end;margin:14px 0 0}',
    '.gf .gf-row button{appearance:none;border-radius:999px;padding:10px 18px;font-family:inherit;font-weight:600;font-size:14.5px;line-height:1;cursor:pointer;border:1px solid var(--gf-line);background:transparent;color:var(--gf-ink)}',
    '.gf .gf-row .gf-send{background:var(--gf-accent);border-color:var(--gf-accent);color:var(--gf-on)}',
    '.gf .gf-row .gf-send:disabled{opacity:.45;cursor:default}',
    '.gf .gf-said{margin:10px 0 0;min-height:1.2em;font-size:13.5px;color:var(--gf-mute)}',
    '.gf .gf-said.bad{color:#ff8a7a}'
  ].join('\n');
  var veil = null, chosen = '', busy = false, lastFocus = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function build() {
    if (veil) return;
    var st = el('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
    veil = el('div', 'gf-veil'); veil.hidden = true;
    var box = el('div', 'gf'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'gf-h');
    var h = el('h2', '', 'Flag'); h.id = 'gf-h'; box.appendChild(h);
    box.appendChild(el('p', 'gf-about'));
    var row = el('div', 'gf-words'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Your word');
    WORDS.forEach(function (x) {
      var b = el('button', '', x.w); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-w', x.w);
      b.addEventListener('click', function () { pick(x.w); });
      row.appendChild(b);
    });
    box.appendChild(row);
    var ta = el('textarea'); ta.maxLength = MAX_WORDS; ta.placeholder = 'Choose a word, then say it in your own words'; ta.setAttribute('aria-label', 'In your own words');
    box.appendChild(ta);
    var nm = el('input'); nm.type = 'text'; nm.placeholder = 'Your name (or leave it: a visitor)'; nm.maxLength = 40; nm.setAttribute('aria-label', 'Your name'); nm.autocomplete = 'nickname';
    box.appendChild(nm);
    box.appendChild(el('p', 'gf-as'));
    var act = el('div', 'gf-row');
    var cancel = el('button', '', 'Cancel'); cancel.type = 'button'; cancel.addEventListener('click', close);
    var go = el('button', 'gf-send', 'Send'); go.type = 'button'; go.disabled = true; go.addEventListener('click', submit);
    act.appendChild(cancel); act.appendChild(go); box.appendChild(act);
    var said = el('p', 'gf-said'); said.setAttribute('aria-live', 'polite'); box.appendChild(said);
    veil.appendChild(box);
    veil.addEventListener('click', function (e) { if (e.target === veil) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && veil && !veil.hidden) close(); });
    (document.body || document.documentElement).appendChild(veil);
  }
  function q(s) { return veil.querySelector(s); }
  function pick(w) {
    chosen = w;
    Array.prototype.forEach.call(veil.querySelectorAll('.gf-words button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-w') === w)); });
    var x = WORDS.filter(function (y) { return y.w === w; })[0];
    q('textarea').placeholder = x ? x.ask : '';
    q('.gf-send').disabled = busy || !chosen;
    q('textarea').focus();
  }
  function say(t, bad) { var s = q('.gf-said'); s.textContent = t || ''; s.classList.toggle('bad', !!bad); }
  function open(op) {
    build();
    op = op || {};
    lastFocus = document.activeElement;
    var m = moment(), name = nameNow(m);
    chosen = ''; busy = false;
    Array.prototype.forEach.call(veil.querySelectorAll('.gf-words button'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    q('textarea').value = ''; q('textarea').placeholder = 'Choose a word, then say it in your own words';
    q('.gf-about').textContent = m.label ? 'About ' + m.label + '. Kept in the game\'s room on the beach, for its makers to read.' : 'Kept in the game\'s room on the beach, for its makers to read.';
    q('input').hidden = !!name; q('input').value = '';
    q('.gf-as').textContent = name ? 'As ' + name + '.' : '';
    q('.gf-as').hidden = !name;
    q('.gf-send').disabled = true; q('.gf-send').textContent = 'Send';
    say('');
    veil.hidden = false;
    if (op.word) pick(String(op.word).toUpperCase());
    else { var first = q('.gf-words button'); if (first) first.focus(); }
  }
  function close() {
    if (!veil) return;
    veil.hidden = true; busy = false;
    if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus(); } catch (e) {} }
  }
  function submit() {
    if (busy || !chosen) return;
    busy = true; q('.gf-send').disabled = true; say('Sending…');
    var nameTyped = q('input').hidden ? '' : q('input').value;
    send({ word: chosen, words: q('textarea').value, name: nameTyped }).then(function (r) {
      busy = false;
      if (!r.ok) { q('.gf-send').disabled = false; say('Not sent: ' + r.error + '.', true); return; }
      say('Kept in ' + r.room + (r.slot ? ' (slot ' + r.slot + ')' : '') + '. Thank you.');
      q('.gf-send').textContent = 'Sent';
      document.dispatchEvent(new CustomEvent('gameflag:sent', { detail: { word: chosen, room: r.room, slot: r.slot } }));
      setTimeout(function () { if (veil && !veil.hidden) close(); }, 1600);
    });
  }
  function button() {
    if (attr('data-button') === 'none') return;
    var b = el('button', 'gf-btn gf-' + PLACE, '⚑'); b.type = 'button';
    b.setAttribute('aria-label', 'Flag something: fantastic, a problem, or a question'); b.title = 'Flag: fantastic, a problem, or a question';
    b.addEventListener('click', function () { open(); });
    var put = function () { build(); (document.body || document.documentElement).appendChild(b); };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  }

  window.GameFlag = { open: open, close: close, send: send, words: WORDS.map(function (x) { return x.w; }), game: GAME, moment: null };
  button();
})();
