/* THE FLAG on a pull-together game (games/flag.js; 22 December 2026, lane octopus-carry.1, at David's 'Add flag to
 * octopus and migrate'), built in only where the game's line in scripts/build-pull-together.mjs says flag, so Carry's
 * page is untouched. A ⚑ in the round's bar beside its ×, on the phones' bar and on one screen's, and Flag on both
 * results sheets, each opening the flag's sheet: FANTASTIC, PROBLEM or QUERY and the player's own words, kept as one line
 * in the game's room (ways:game-plug 1.37). A flag names the round it is about and what the bar or the sheet said. */
(function () {
  'use strict';
  var F = window.GameFlag;
  if (!F) return;
  var LABEL = 'Flag: fantastic, a problem, or a question';
  function el(id) { return document.getElementById(id); }
  function put(refId, where, id, cls, text) {
    var ref = el(refId);
    if (!ref || el(id)) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = cls; b.textContent = text;
    b.setAttribute('aria-label', LABEL); b.title = LABEL;
    b.addEventListener('click', function () { F.open(); });
    ref.parentNode.insertBefore(b, where === 'before' ? ref : ref.nextSibling);
  }
  put('phStop', 'before', 'phFlag', 'hb', '⚑');         // the phones' round bar
  put('stop', 'before', 'flagHud', 'hb', '⚑');          // one screen's round bar
  put('phBack', 'after', 'phFlagRes', 'btn', 'Flag');   // the phones' results: Again, Players, Flag
  put('toHome', 'after', 'flagRes', 'btn', 'Flag');     // one screen's results: Again, Set up, Flag
  function open(id, cls) { var e = el(id); return !!e && (cls === 'on' ? e.classList.contains('on') : !e.classList.contains('off')); }
  function text(ids) { return ids.map(function (i) { var e = el(i); return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }).filter(Boolean).join(' · '); }
  F.moment = function () {
    var P = window.__phones, R = P && P.RD, name = '';
    try { name = P && P.lobby && typeof P.lobby.name === 'function' ? String(P.lobby.name() || '') : ''; } catch (e) { name = ''; }
    var rec = R ? { mode: 'phones', n: R.n, host: !!R.isHost, done: !!R.done, phase: R.phase || '', steps: R.steps || 0 } : { mode: 'one screen' };
    if (open('phRes')) return { label: 'the round just played on phones', said: text(['phResLine']), name: name, record: rec };
    if (open('phHud', 'on')) return { label: 'a round on phones', said: text(['phHudL', 'phHudR']), name: name, record: rec };
    if (open('results')) return { label: 'the round just played on one screen', said: text(['resLine']), name: name, record: rec };
    if (open('hud')) return { label: 'a round on one screen', said: text(['hudL', 'hudR']), name: name, record: rec };
    return { name: name };
  };
})();
