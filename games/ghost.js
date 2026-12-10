/* games/ghost.js — THE GHOST PLUG (7 Dec 2026, lane game-scale.1, at David's word in chat: 'ghost-feature is the kind
 * of thing that the beach plug should offer any game submitted … It's a feature that costs money so may be tagged to
 * plex 2'; ways:game-plug 1.253). A round kept so it can be played again: the seed its world was dealt and every key pressed
 * and released with the step it landed on, at the game's own fixed step. Any game whose world is a pure function of a
 * seed and the keys held at each step takes it up without a change to its engine (Tank and Warlock were the first):
 *
 *   BeachGhost.recorder(keys)            { step(held), steps, record(seed) }  keep the presses as the world takes them
 *   BeachGhost.decode(record)            { seed, steps, size, events }        read a kept record back, or null
 *   BeachGhost.player(record, keys)      { next(), done(), at() }             the keys held at each step, again
 *   BeachGhost.rerun(record, keys, make, step)  the world, played again headless to its last step
 *
 * and whether it is kept on the beach is the game's law's and the player's plex's to say:
 *
 *   BeachGhost.lawOf(text)               'ghost: replay — … · plex 2'  →  { on, kind, plex }   ('ghost: none' is off)
 *   BeachGhost.plexOf(mirror)            the deepest rung accepted in plex:<handle> (function:plex; api/engine.js plexOf)
 *   BeachGhost.allowed(beach, game, name)  →  Promise { keep, why, law, plex }
 *
 * THE RECORD: 'g1.<seed>.<steps>.<size>.<events>', the seed, the steps and the size of the game's key list in base 36,
 * then each event as '<steps since the last event><key>', the key a letter (a to z, then A to Z) for its place in the
 * game's own key list. Every event toggles its key, pressed if up and released if down, so the round opens with every
 * key up: Tank's ten keys and Warlock's thirty-four fit. It rides in the proof a game keeps through beachGame.result(),
 * after the game's own summary and a '~'. A plain script (window.BeachGhost) and a CommonJS module for checks; it
 * reaches the beach only to read a law and a plex, and writes nothing. */
(function (root) {
  'use strict';
  var ALPHA = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var MAX_STEPS = 60 * 60 * 60;   // an hour at sixty a second: a record past it is not re-run

  /* ── the record ── */
  function recorder(keys) {
    var index = Object.create(null), down = Object.create(null), out = '', steps = 0, last = 0, i;
    for (i = 0; i < keys.length && i < ALPHA.length; i++) index[keys[i]] = i;
    function mark(k) { out += (steps - last) + ALPHA[index[k]]; last = steps; }
    return {
      step: function (held) {
        var k;
        held = held || {};
        for (k in held) if (held[k] && !down[k] && index[k] !== undefined) { down[k] = 1; mark(k); }
        for (k in down) if (!held[k]) { delete down[k]; mark(k); }
        steps++;
      },
      get steps() { return steps; },
      events: function () { return out; },
      record: function (seed) { return 'g1.' + ((seed >>> 0) || 0).toString(36) + '.' + steps.toString(36) + '.' + keys.length.toString(36) + '.' + out; }
    };
  }
  var RECORD = /^g1\.([0-9a-z]{1,7})\.([0-9a-z]{1,8})\.([0-9a-z]{1,2})\.((?:\d{1,7}[a-zA-Z])*)$/;
  function decode(text) {
    var m = RECORD.exec(String(text || '').trim());
    if (!m) return null;
    var seed = parseInt(m[1], 36), steps = parseInt(m[2], 36), size = parseInt(m[3], 36), events = [], at = 0, e, re = /(\d{1,7})([a-zA-Z])/g;
    if (!(steps >= 0) || steps > MAX_STEPS || !(size >= 1) || size > ALPHA.length) return null;
    while ((e = re.exec(m[4]))) {
      at += +e[1];
      var k = ALPHA.indexOf(e[2]);
      if (k >= size || at > steps) return null;
      events.push([at, k]);
    }
    return { seed: seed >>> 0, steps: steps, size: size, events: events };
  }

  /* ── the round again ── */
  function player(record, keys) {
    var r = typeof record === 'string' ? decode(record) : record;
    if (!r || r.size !== keys.length) return null;
    var held = Object.create(null), i = 0, s = 0;
    return {
      seed: r.seed, steps: r.steps,
      next: function () {
        while (i < r.events.length && r.events[i][0] === s) { var k = keys[r.events[i][1]]; if (held[k]) delete held[k]; else held[k] = true; i++; }
        s++;
        var o = {}, k2; for (k2 in held) o[k2] = true;
        return o;
      },
      done: function () { return s >= r.steps; },
      at: function () { return s; }
    };
  }
  function rerun(record, keys, make, step) {
    var p = player(record, keys);
    if (!p) return null;
    var w = make(p.seed);
    while (!p.done()) step(w, p.next());
    return w;
  }

  /* ── whether it is kept: the game's law, then the player's plex ── */
  function lawOf(text) {
    var t = String(text || '').trim().replace(/^ghost:\s*/i, '');
    if (!t || /^none\b/i.test(t)) return { on: false, kind: 'none', plex: 0 };
    var kind = /^([a-z][a-z-]*)/i.exec(t), plex = /\bplex\s*([0-4])\b/i.exec(t);
    return { on: true, kind: kind ? kind[1].toLowerCase() : 'replay', plex: plex ? +plex[1] : 0 };
  }
  function lineIn(node, word) {   // the first line of a block opening '<word>:', wherever it stands
    var re = new RegExp('^' + word + ':', 'i'), found = '';
    (function walk(n) {
      if (found || n == null) return;
      if (typeof n === 'string') { if (re.test(n.trim())) found = n.trim(); return; }
      if (typeof n === 'object') Object.keys(n).sort().forEach(function (k) { walk(n[k]); });
    })(node);
    return found;
  }
  var DECIDE = [null, '118', '1118', '11118', '111118'];   // plex 1 to 4 accepted at 1.18, 1.118, 1.1118, 1.11118
  function plexOf(mirror) {
    function textAt(path) { var n = mirror; for (var i = 0; i < path.length; i++) n = n && typeof n === 'object' ? n[path[i]] : null; return typeof n === 'string' ? n : n && typeof n._ === 'string' ? n._ : ''; }
    var p = 0;
    for (var n = 1; n <= 4; n++) { if (/^ACCEPT\b/i.test(textAt(DECIDE[n].split('')).trim())) p = n; else break; }
    return p;
  }
  var cache = Object.create(null);
  function read(beach, block) {
    var key = beach + '|' + block;
    if (!cache[key]) cache[key] = fetch(beach + '?block=' + encodeURIComponent(block), { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { return r.status === 404 ? null : r.ok ? r.json() : Promise.reject(new Error('the beach answered ' + r.status)); });
    return cache[key];
  }
  function plex(beach, name) {
    if (!name) return Promise.resolve(0);
    return read(beach, 'plex:' + name).then(function (m) { return m ? plexOf(m) : 0; }, function () { return 0; });
  }
  function allowed(beach, game, name) {
    return read(beach, 'function:' + game).then(function (lawBlock) {
      var law = lawOf(lineIn(lawBlock, 'ghost'));
      if (!law.on) return { keep: false, why: 'this game’s law keeps no ghost', law: law, plex: 0 };
      if (!law.plex) return { keep: true, why: 'kept with its ghost', law: law, plex: 0 };
      return plex(beach, name).then(function (p) {
        return p >= law.plex
          ? { keep: true, why: 'kept with its ghost (plex ' + law.plex + ')', law: law, plex: p }
          : { keep: false, why: 'ghosts are kept on the beach from plex ' + law.plex + '; ' + (name || 'this name') + ' is at plex ' + p, law: law, plex: p };
      });
    }, function () { return { keep: false, why: 'the game’s law could not be read', law: lawOf(''), plex: 0 }; });
  }

  var api = { version: 1, ALPHA: ALPHA, recorder: recorder, decode: decode, player: player, rerun: rerun, lawOf: lawOf, lineIn: lineIn, plexOf: plexOf, plex: plex, allowed: allowed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BeachGhost = api;
})(typeof window !== 'undefined' ? window : null);
