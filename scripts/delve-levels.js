// levels.js — LEVELS AS CARTRIDGES (24 Dec 2026, lane delve-levels.1), inlined by scripts/build-delve.mjs after keel's data,
// world, view and sound and before his ui. David, that day: 'we currently have the keep as the main one, but we could have
// the level above, which is outdoors, or we could go into level 2 … built in a similar way that is a completely different
// level, but each is scalable … a completely different set of monsters … so that we can create these alternative worlds'.
// His GO stands at spine:delve-world 1.11111 (delve-world:happyseaurchin): 'the cartridge … it's got the elements and then
// the actual generation is different'; keel's beside it: 'the engine walks it first … the walk decides whether it can be
// played'.
//
// A LEVEL IS DATA. One block on the beach, cartridge:<name>, holds its place, creatures, things, wealth, pieces and words,
// a line each ('wolf: Moor wolf · packs · hp 13 · speed 4 …'), and carries no code: every kind of land, creature, blow and
// mechanism is known here, so a maker writes a new level with an AI and it plays at /games/delve?level=<name>. The form,
// word by word, is ways:cartridge on the beach; docs/pages/games-delve-levels.md says how this file reads it.
//
// THIS FILE, in order: 1 READ, a cartridge's lines into a level, every number held to sane ends, every fault named; 2 MAKE,
// a map from a level and a seed (wilds, halls, caves, or one drawn by hand), the same on every phone that holds the same
// level and seed; 3 WALK, the check before anyone plays: everything reachable, every key before its door; 4 LIVE, keel's
// World taught the new tiles, creatures and mechanisms, his own four creatures and his keep left as he made them; 5 DRAW,
// keel's View taught the same; 6 SOUND. Parts 1 to 4 need no page, so scripts/check-cartridge.mjs runs them in node.

var Levels = (function (D, World) {
  'use strict';
  var LEVELS = {}, KEEP = 'keep';
  var clampN = function (v, a, b, d) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };

  /* ---------- numbers the same on every phone: whole-number hashes, keel's own random, no sines ---------- */
  function hashOf(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function randOf(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function spot(x, y, s) { var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function noise(seed, cell) {   // a smooth field of 0 to 1, a new height every 'cell' tiles
    return function (x, y) {
      var fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
      u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      var a = spot(ix, iy, seed), b = spot(ix + 1, iy, seed), c = spot(ix, iy + 1, seed), d = spot(ix + 1, iy + 1, seed);
      return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
    };
  }
  function mix(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ====================================================================================================
     THE TILES a level may use besides keel's: what each does to a body; how each looks is the level's own.
     solid blocks a body, opaque blocks sight and shots; pace is how fast one walks there.                */
  var TILES = {
    "'": { ground: 1 },                                      // open ground: grass, moss, sand
    '"': { ground: 1, cover: 1, pace: 0.85 },                // tall growth: whoever stands in it is hard to see
    ':': { ground: 1, track: 1 },                            // a trodden way
    ';': { ground: 1, bog: 1, pace: 0.45 },                  // bog: slow, no running
    '~': { wet: 1, pace: 0.68 },                             // shallows
    'w': { wet: 1, deep: 1, solid: 1 },                      // deep water: seen and shot across, never walked
    'v': { wet: 1, deep: 1, solid: 1, drains: 1 },           // deep water a sluice lets out
    '=': { planks: 1 },                                      // boards over water or bog
    '-': { solid: 1, low: 1 },                               // a low wall: seen and shot over
    '*': { solid: 1, bush: 1 },                              // thorn, gorse, coral: seen and shot through
    'Y': { solid: 1, opaque: 1, tree: 1 },                   // a tree, or a great mushroom
    'I': { solid: 1, opaque: 1, stone: 1 },                  // a standing stone, a pillar
    'A': { solid: 1, opaque: 1, tent: 1 },                   // a tent, two by two drawn as one
    '&': { solid: 1, wheel: 1 },                             // a wheel, a lever
    '$': { solid: 1, wheel: 1, turned: 1 },                  // turned
    '_': { plate: 1 },                                       // a plate that holds its gate up while someone stands on it
    '^': { solid: 1, gate: 1 },                              // that gate, shut: seen through
    'n': { gate: 1, open: 1 },                               // and open
    'O': { ground: 1, stairs: 'way' }                        // a doorstone: a way on to a place another maker has made (LV.leads)
  };
  Object.keys(TILES).forEach(function (k) { D.TILES[k] = TILES[k]; });

  /* ====================================================================================================
     1 READ — a cartridge's block into a level                                                            */
  /* the lines beneath a digit, in order: 'key: words · words', and any rows of a map after the first line break. A line
     with lines of its own beneath it is one line, theirs joined to it, so a long creature can be nested as a block is */
  function linesOf(node, at) {
    var out = [];
    if (node == null) return out;
    if (typeof node === 'string') { var l0 = lineOf(node, at); return l0 ? [l0] : []; }
    for (var d = 1; d <= 9; d++) {
      var n = node[d]; if (n == null) continue;
      if (typeof n === 'string') { var l = lineOf(n, at + d); if (l) out.push(l); continue; }
      var own = typeof n._ === 'string' ? lineOf(n._, at + d) : null;
      if (own) {
        for (var e = 1; e <= 9; e++) if (typeof n[e] === 'string') { var i = n[e].indexOf('\n'); own.words += ' · ' + (i < 0 ? n[e] : n[e].slice(0, i)); if (i >= 0) own.rows = own.rows.concat(rowsOf(n[e].slice(i + 1))); }
        out.push(own);
      } else out = out.concat(linesOf(n, at + d));
    }
    return out;
  }
  function rowsOf(s) { return s.replace(/\r/g, '').replace(/\n+$/, '').split('\n'); }
  function lineOf(s, at) {
    var i = s.indexOf('\n'), head = i < 0 ? s : s.slice(0, i), m = /^\s*([a-z][a-z0-9 -]{0,23}?)\s*:\s*([\s\S]*)$/.exec(head);
    return m ? { key: m[1], words: m[2].trim(), rows: i < 0 ? [] : rowsOf(s.slice(i + 1)), at: at } : null;
  }
  var partsOf = function (s) { return String(s || '').split(/\s*·\s*/).map(function (x) { return x.trim(); }).filter(Boolean); };
  var HEX = /^#[0-9a-f]{6}$/i;
  var RANGE = function (s, lo, hi, d) { var m = /^(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)$/.exec(String(s || '').trim()); if (!m) { var one = parseFloat(s); return isFinite(one) ? [clampN(one, lo, hi, d[0]), clampN(one, lo, hi, d[1])] : d; } var a = clampN(m[1], lo, hi, d[0]), b = clampN(m[2], lo, hi, d[1]); return a <= b ? [a, b] : [b, a]; };
  var PLANS = ['beast', 'bird', 'bat', 'man', 'crab', 'eel', 'leech', 'wisp', 'giant', 'toadstool', 'spider', 'blob'];
  var WAYS = { comes: 'comes', swarms: 'swarms', packs: 'packs', charges: 'charges', shoots: 'shoots', swims: 'swims', flies: 'flies', drifts: 'drifts', sidles: 'sidles' };
  var SHOTS = ['stone', 'bolt', 'globe', 'web', 'spit', 'boulder', 'ember'];
  /* every other word a cartridge may use, so one the engine does not know is named to its maker, never passed over */
  var KNOWN = {
    land: { wilds: 'wood tor bog bracken gorse stream mere walls boulders', halls: 'dry torches deep shallow floor down', caves: 'open water growth mire stalks pillars glows down', drawn: '' },
    where: 'open wood cover bog shallows water deep drowned track rock floor',
    wears: { beast: 'brush mane tusks', man: 'hood helm crown mitre cloak robe rags shield axe mace spade blade staff bell sling', eel: 'long', giant: 'moss' },
    said: 'hello enter story place home out lost where dusk night dawn day wheel slips drains deep',
    sound: 'swing whiff hit hurt bones clang parry shield bow thud missile fizz ward evade door chest rummage pick drop drink squeak squeal rattle collapse roar thump light douse out secret grapple bash crash unlock locked fall tick pin strain snap step howl whine snort hiss caw chatter shout grunt moan chime rumble rubble splash wade squelch gurgle clack crack murmur globe sling bell bellfall wheel clank portcullis sluice'
  };
  var knows = function (list, w) { return (' ' + list + ' ').indexOf(' ' + w + ' ') >= 0; };

  function fit(s, n, F, at) { s = String(s || ''); if (s.length > n) F.push(at + ' is longer than ' + n + ' letters, and is cut there'); return s.slice(0, n); }

  /* a creature: what it is called, the way it comes at you, its numbers, what is particular to it, where it lives, its look */
  function creatureOf(l, F) {
    var K = { name: '', hp: 12, r: 0.3, speed: 2.4, turn: 6, sight: 8, smell: 0, way: 'comes', tr: {}, look: { plan: 'man', c: ['#8a8272', '#4b463c', '#ff5a3a'], x: {} }, lives: [], loot: [], snd: {}, blood: '',
      atk: { dmg: [2, 4], reach: 0.55, arc: 1.5, wind: 0.5, rec: 0.9, kb: 0.12 } };
    partsOf(l.words).forEach(function (p, i) {
      if (!i) { K.name = fit(p, 32, F, l.at + ' ' + l.key + ': its name'); return; }
      var w = p.split(/\s+/), k = w[0].toLowerCase(), a = w.slice(1), rest = a.join(' '), n = parseFloat(a[0]);
      if (WAYS[k]) {
        K.way = WAYS[k];
        if (k === 'charges') K.charge = { dmg: RANGE(a[0], 0, 30, [6, 10]), len: 7.5, speed: 8.2, wind: 0.8 };
        if (k === 'shoots' && SHOTS.indexOf(a[0]) < 0) F.push(l.at + ' ' + l.key + ': shoots ' + (a[0] || 'nothing') + ' (one of ' + SHOTS.join(', ') + ')');
        if (k === 'shoots') { K.shot = { k: SHOTS.indexOf(a[0]) >= 0 ? a[0] : 'stone', dmg: RANGE(a[1], 0, 30, [2, 4]), range: 7, every: 2.4, speed: a[0] === 'globe' ? 5.4 : a[0] === 'bolt' ? 12 : a[0] === 'spit' ? 7 : 9.5, wind: 0.7 }; }
        return;
      }
      switch (k) {
        case 'hp': K.hp = Math.round(clampN(n, 1, 400, 12)); break;
        case 'speed': K.speed = clampN(n, 0, 6, 2.4); break;   // 0: rooted, whatever strikes it
        case 'turn': K.turn = clampN(n, 0.5, 14, 6); break;
        case 'sight': K.sight = clampN(n, 0, 14, 8); break;
        case 'smell': K.smell = clampN(n, 0, 8, 0); break;
        case 'size': K.r = clampN(n, 0.12, 0.85, 0.3); break;
        case 'hurts': K.atk.dmg = RANGE(rest, 0, 30, [2, 4]); break;
        case 'reach': K.atk.reach = clampN(n, 0.2, 2.2, 0.55); break;
        case 'arc': K.atk.arc = clampN(n, 0.4, 6.28, 1.5); break;
        case 'wind': K.atk.wind = clampN(n, 0.15, 2.5, 0.5); break;
        case 'rest': K.atk.rec = clampN(n, 0.2, 4, 0.9); break;
        case 'knocks': K.atk.kb = clampN(n, 0, 2, 0.12); break;
        case 'range': if (K.shot) K.shot.range = clampN(n, 2, 11, 7); break;
        case 'every': if (K.shot) K.shot.every = clampN(n, 0.8, 12, 2.4); break;
        case 'heavy': K.atk.heavy = 1; break;
        case 'big': K.big = 1; break;
        case 'bones': K.bones = 1; break;
        case 'hides': K.tr.hides = /water/.test(rest) ? 'water' : /stone/.test(rest) ? 'stone' : 'cover'; break;
        case 'shell': K.tr.shell = clampN(n, 0, 0.95, 0.7); break;
        case 'shield': K.tr.shell = clampN(n, 0, 0.95, 0.85); K.tr.shield = 1; break;
        case 'holds': K.tr.holds = clampN(n, 0.2, 3, 1); break;
        case 'chills': K.tr.chills = clampN(n, 0.2, 6, 2); break;
        case 'douses': K.tr.douses = 1; break;
        case 'drains': K.tr.drains = clampN(n, 0, 30, 6); break;
        case 'latches': K.tr.latches = 1; break;
        case 'steals': K.tr.steals = 1; break;
        case 'bursts': K.tr.bursts = { dmg: RANGE(a[0], 0, 30, [4, 7]), r: clampN(a[1], 0.6, 3.5, 1.6) }; break;
        case 'tolls': K.tr.tolls = { dmg: RANGE(a[0], 0, 30, [5, 8]), r: clampN(a[1], 1, 5, 3.2), every: clampN(a[2], 3, 30, 8) }; break;
        case 'throws': K.tr.throws = { dmg: RANGE(a[0], 0, 30, [7, 11]), range: clampN(a[1], 3, 11, 8), every: clampN(a[2], 2, 30, 6) }; break;
        case 'wakes': K.tr.wakes = clampN(n, 0, 20, 9); break;
        case 'regrows': K.tr.regrows = clampN(n, 0, 5, 1); break;
        case 'wary': K.tr.wary = 1; break;
        case 'roams': K.tr.roams = clampN(n, 1, 14, 5); break;
        case 'watches': K.tr.watches = 1; break;
        case 'night': K.tr.only = 'night'; break;
        case 'day': K.tr.only = 'day'; break;
        case 'home': K.tr.home = /bog/.test(rest) ? 'bog' : 'wet'; break;
        case 'glows': K.tr.glows = { c: HEX.test(a[0] || '') ? a[0] : '#8fe8d0', R: clampN(a[1], 1, 6, 3) }; break;
        case 'says': K.tr.says = fit(rest, 48, F, l.at + ' ' + l.key + ': what it says'); break;
        case 'carries': K.loot = rest.split(/\s*,\s*/).filter(Boolean).slice(0, 4); break;
        case 'lives': { var m = /^(.*?)(?:\s+(\d+)(?:\s*x\s*(\d+))?)?$/.exec(rest); K.lives.push({ where: (m[1] || 'open').trim() || 'open', n: Math.round(clampN(m[2], 1, 12, 1)), of: Math.round(clampN(m[3], 1, 8, 1)) }); if (!knows(KNOWN.where, m[1]) && !/^near /.test(m[1] || '')) F.push(l.at + ' ' + l.key + ': lives ' + (m[1] || 'nowhere') + ' (one of ' + KNOWN.where.replace(/ /g, ', ') + ', or near and a piece)'); break; }
        case 'look': { if (PLANS.indexOf(a[0]) >= 0) K.look.plan = a[0]; else F.push(l.at + ' ' + l.key + ': no body plan ' + a[0] + ' (' + PLANS.join(', ') + ')'); var c = a.filter(function (x) { return HEX.test(x); }); c.forEach(function (x, j) { if (j < 4) K.look.c[j] = x; }); a.slice(1).forEach(function (x) { if (HEX.test(x)) return; x = x.toLowerCase(); K.look.x[x] = 1; var W = KNOWN.wears[K.look.plan] || ''; if (!knows(W, x)) F.push(l.at + ' ' + l.key + ': a ' + K.look.plan + ' has no ' + x + (W ? ' (' + W.replace(/ /g, ', ') + ')' : ' to wear, only its colours')); }); break; }
        case 'sound': K.snd = { wake: a[0] || '', die: a[1] || '' }; a.slice(0, 2).forEach(function (x) { if (!knows(KNOWN.sound, x)) F.push(l.at + ' ' + l.key + ': no sound called ' + x + ' (' + KNOWN.sound.replace(/ /g, ', ') + ')'); }); break;
        case 'blood': K.blood = HEX.test(a[0] || '') ? a[0] : ''; break;
        default: F.push(l.at + ' ' + l.key + ': ' + k + ' is no word the engine knows of a creature');
      }
    });
    if (!K.name) K.name = l.key;
    if (K.way === 'swims' && !K.tr.home) K.tr.home = 'wet';
    if (K.way === 'shoots' && !K.shot) K.shot = { k: 'stone', dmg: [2, 4], range: 7, every: 2.4, speed: 9.5, wind: 0.7 };
    return K;
  }

  /* a thing: a treasure and its worth, a draught and what it does, a key */
  function thingOf(l, F) {
    var I = { name: '', slots: 1, kind: 'treasure', value: 10 }, worth = 0;
    partsOf(l.words).forEach(function (p, i) {
      if (!i) { I.name = fit(p, 32, F, l.at + ' ' + l.key + ': its name'); return; }
      var w = p.split(/\s+/), k = w[0].toLowerCase(), n = parseFloat(w[1]);
      if (k === 'treasure') worth = Math.round(clampN(n, 1, 1000, 10));
      else if (k === 'takes') I.slots = Math.round(clampN(n, 1, 5, 1));
      else if (k === 'heals') { I.kind = 'potion'; I.heal = Math.round(clampN(n, 1, 32, 8)); }
      else if (k === 'mana') { I.kind = 'potion'; I.mana = Math.round(clampN(n, 1, 12, 6)); }
      else if (k === 'stamina') { I.kind = 'potion'; I.sta = Math.round(clampN(n, 1, 100, 50)); }
      else if (k === 'sickens') { I.kind = 'potion'; I.sick = Math.round(clampN(n, 1, 30, 4)); }
      else if (k === 'food') { I.kind = 'potion'; I.food = 1; }
      else if (k === 'key') I.kind = 'key';
      else if (k === 'says') I.says = fit(w.slice(1).join(' '), 60, F, l.at + ' ' + l.key + ': what it says');
      else F.push(l.at + ' ' + l.key + ': ' + k + ' is no word the engine knows of a thing');
    });
    if (I.kind === 'treasure') I.value = worth || I.value; else if (worth) I.value = worth; else delete I.value;   // a truffle may be eaten, or carried home
    if (I.kind === 'potion' && !I.says) I.says = [I.heal ? 'heals' : '', I.sta ? 'wakes the limbs' : '', I.mana ? 'restores the mage' : ''].filter(Boolean).join(', ') || (I.food ? 'something to eat' : 'something to drink');
    if (!I.name) I.name = l.key;
    return I;
  }

  /* a piece: a place drawn by hand, dropped into a made map. Its rows are tiles, a space leaving the land as it is; a digit or
     a letter its line names stands for a thing ('1 chest hard'), a creature ('2 wight') or a fire ('3 fire') */
  var LOOKS = ['chest', 'crate', 'sack', 'urn', 'coffin', 'altar', 'bones', 'nest'], SOFT = { sack: 1, bones: 1, nest: 1, pile: 1 };   // the soft ones can be stepped over
  function pieceOf(l, F) {
    var P = { name: l.key, n: 1, rows: l.rows, marks: {}, roofed: false, far: false, maybe: false };
    partsOf(l.words).forEach(function (p) {
      var w = p.split(/\s+/), k = w[0].toLowerCase();
      if (w.length > 1 && /^[0-9a-z]$/i.test(w[0])) { P.marks[w[0]] = { what: w[1].toLowerCase(), rest: w.slice(2).join(' ') }; return; }
      if (/^\d+$/.test(k)) P.n = Math.round(clampN(k, 0, 6, 1));
      else if (k === 'one') P.n = 1; else if (k === 'two') P.n = 2; else if (k === 'three') P.n = 3;
      else if (k === 'roofed') P.roofed = true; else if (k === 'far') P.far = true; else if (k === 'maybe') P.maybe = true;
    });
    if (!P.rows.length) { F.push(l.at + ' ' + l.key + ': a piece needs its rows, a line of tiles each'); return null; }
    var W = P.rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    if (W > 80 || P.rows.length > 60) { F.push(l.at + ' ' + l.key + ': ' + W + ' by ' + P.rows.length + ' is larger than a piece may be'); return null; }
    P.rows = P.rows.map(function (r) { while (r.length < W) r += ' '; return r; }); P.W = W; P.H = P.rows.length;
    P.rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var c = r.charAt(x); if (c !== ' ' && c !== '@' && !P.marks[c] && !D.TILES[c]) { F.push(l.at + ' ' + l.key + ', row ' + (y + 1) + ': no tile ' + c); P.rows[y] = P.rows[y].slice(0, x) + ' ' + P.rows[y].slice(x + 1); } } });
    return P;
  }

  var LOOK0 = { ground: '#59623a', earth: '#7a694a', rock: '#5c5a52', wall: '#5b554b', floor: '#4a463d', water: '#23424c', shallow: '#4c6a66', growth: '#6a7038', leaf: '#3f5a34', bark: '#54422f', bloom: '#9a6aa0', wood: '#7a5a38', stone: '#8a877c', bog: '#3d4430', mist: '#020202', glow: '#8fe8d0' };
  function digestOf(raw) {   // the same for the same words, whatever order the beach hands the digits in
    var out = '';
    (function walk(n) { if (n && typeof n === 'object') { out += '{'; Object.keys(n).sort().forEach(function (k) { out += k + ':'; walk(n[k]); out += ','; }); out += '}'; } else out += String(n); })(raw);
    return hashOf(out).toString(36) + hashOf(out.length + '|' + out).toString(36);
  }
  /* A LEVEL THAT VARIES ANOTHER ('varies: moor' in its place) says only what differs. David at spine:delve-world 1.11111: 'people
     could build on other people's themes'. A line named as one of the other's changes what it says and keeps the rest ('wolf: Snow
     wolf · hp 14'), 'no wary' takes a word out of it and 'wolf: none' takes the whole line out; a place drawn by hand, a word said,
     and its lots or tips once it has any, stand in place of the other's. What comes of the two is one whole cartridge, so all that
     follows, its digest and the words one phone gives another, knows nothing of there having been two */
  function variesOf(raw) { var v = linesOf(raw && raw[1], '1.').filter(function (l) { return l.key === 'varies'; })[0], m = v && /^[a-z][a-z0-9-]{0,17}$/.exec(v.words); return m ? m[0] : ''; }
  function weave(base, raw) {
    var out = { _: raw._ || base._ }, first = function (p) { return p.split(/\s+/)[0].toLowerCase(); }, maker = function (n) { var l = linesOf(n[1], '').filter(function (x) { return x.key === 'made'; })[0]; return l ? first(l.words) : ''; }, other = maker(raw) && maker(raw) !== maker(base);
    function into(theirs, own, named) {
      var a = partsOf(theirs.words), b = partsOf(own.words), n = named ? 1 : 0, say = {}, gone = {}, way = false;
      b.slice(n).forEach(function (p) { var k = first(p); if (k === 'no') { gone[first(p.slice(3))] = 1; return; } say[k] = 1; if (WAYS[k]) way = true; });
      return (n ? [b[0] || a[0]] : []).concat(a.slice(n).filter(function (p) { var k = first(p); return !say[k] && !gone[k] && !(way && WAYS[k]); }), b.slice(n).filter(function (p) { return first(p) !== 'no'; })).join(' · ');
    }
    for (var d = 1; d <= 6; d++) {
      var own = linesOf(raw[d], ''), theirs = linesOf(base[d], ''), mine = {}, had = {}, lines = [], text = function (l, words) { return l.key + ': ' + words + (l.rows.length ? '\n' + l.rows.join('\n') : ''); };
      own.forEach(function (l) { mine[l.key] = 1; }); theirs.forEach(function (l) { had[l.key] = l; });
      theirs.forEach(function (l) { if (!mine[l.key] && l.key !== 'varied' && !(other && d === 1 && (l.key === 'land' || l.key === 'works')) && !(d === 1 && (l.key === 'stands' || l.key === 'by' || l.key === 'open'))) lines.push(text(l, l.words)); });
      own.forEach(function (l) {
        if (d > 1 && l.words === 'none') return; if (d === 1 && l.key === 'varies') { lines.push('varied: ' + l.words); return; }
        var t = had[l.key], mix2 = t && ((d === 1 && (l.key === 'look' || l.key === 'sky' || (l.key === 'land' && !other)) && !/^none/.test(l.words) && !/^none/.test(t.words)) || d === 2 || d === 3); lines.push(text(l, mix2 ? into(t, l, d > 1) : l.words));
      });
      var node = {}, i; if (lines.length <= 9) lines.forEach(function (x, k) { node[k + 1] = x; }); else for (i = 0; i < lines.length && i < 81; i++) { var g = 1 + ((i / 9) | 0); (node[g] || (node[g] = { _: '' }))[1 + i % 9] = lines[i]; }
      out[d] = node;
    }
    return out;
  }
  function read(name, raw) {
    var F = [], L = { name: name, raw: raw, digest: digestOf(raw), title: name, story: '', faults: F, stands: null, by: [], cups: false, made: { maker: 'wilds', W: 56, H: 42 }, land: {}, sky: null, look: Object.assign({}, LOOK0), hands: [1, 12],
      kinds: {}, things: {}, hard: [], plain: [], pieces: [], words: {}, tips: [], works: {} };
    if (!raw || typeof raw !== 'object') { F.push('no cartridge here'); return L; }
    var v = typeof raw._ === 'string' ? raw._ : '', dash = v.search(/\s+[—-]\s+/);
    L.varies = ''; L.title = (dash > 0 ? v.slice(0, dash) : name).trim().slice(0, 40); L.story = (dash > 0 ? v.slice(dash).replace(/^\s*[—-]\s*/, '') : v).trim().slice(0, 400);
    if (L.title === L.title.toUpperCase()) L.title = L.title.toLowerCase().replace(/(^|\s)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/\s(Of|In|On|At|To|And|The|A|An|From|With|By|Under|Over)(?=\s)/g, function (m) { return m.toLowerCase(); });
    linesOf(raw[1], '1.').forEach(function (l) {
      var w = l.words.split(/\s+/);
      if (l.key === 'stands') { var m = /^(above|below)\s+([a-z0-9-]+)/.exec(l.words); if (m) L.stands = { side: m[1], of: m[2] }; else F.push(l.at + ' stands: say above or below, and which level (above keep)'); }
      else if (l.key === 'made') { var mk = /^(wilds|halls|caves|drawn)(?:\s+(\d+)\s*(?:by|x)\s*(\d+))?/.exec(l.words); if (mk) L.made = { maker: mk[1], W: Math.round(clampN(mk[2], 28, 72, 56)), H: Math.round(clampN(mk[3], 24, 56, 42)) }; else F.push(l.at + ' made: wilds, halls, caves or drawn, and its size (wilds 60 by 44)'); }
      else if (l.key === 'land' || l.key === 'works') partsOf(l.words).forEach(function (p) { var q = p.split(/\s+/); L[l.key][q[0].toLowerCase()] = q.length > 1 ? (isFinite(+q[1]) ? clampN(q[1], 0, 99, 0) : q.slice(1).join(' ')) : 1; if (l.key === 'works') L.works[q[0].toLowerCase()] = q.slice(1).map(function (z) { return isFinite(+z) ? +z : z; }); });
      else if (l.key === 'sky') { if (/^none/.test(l.words)) L.sky = null; else { L.sky = { day: 200, dusk: 45, night: 160, dawn: 45 }; partsOf(l.words).forEach(function (p) { var q = p.split(/\s+/); if (L.sky[q[0]] != null) L.sky[q[0]] = clampN(q[1], 0, 3600, L.sky[q[0]]); }); if (!(L.sky.day + L.sky.dusk + L.sky.night + L.sky.dawn > 0)) L.sky = { day: 200, dusk: 0, night: 0, dawn: 0 }; } }
      else if (l.key === 'look') partsOf(l.words).forEach(function (p) { var q = p.split(/\s+/); if (HEX.test(q[1] || '') && LOOK0[q[0]] != null) L.look[q[0]] = q[1]; else F.push(l.at + ' look: ' + p + ' (one of ' + Object.keys(LOOK0).join(', ') + ', and a colour #rrggbb)'); });
      else if (l.key === 'varied') L.varies = l.words;
      else if (l.key === 'varies') F.push(l.at + ' varies: the level called ' + l.words + ' could not be read, so only what differs from it stands here');
      else if (l.key === 'by') L.by = l.words.split(/\s*,\s*|\s+and\s+/).map(function (h) { return h.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32); }).filter(Boolean).slice(0, 6);
      else if (l.key === 'open') { if (/^(only )?(for )?(its )?cups( only| alone)?$/.test(l.words)) L.cups = true; else F.push(l.at + ' open: say for its cups only, or leave the line out'); }
      else if (l.key === 'hands') { var h = RANGE(l.words, 1, 12, [1, 12]); L.hands = [Math.round(h[0]), Math.round(h[1])]; }
      else F.push(l.at + ' ' + l.key + ': the place says stands, made, by, open, land, works, sky, look, hands and varies');
    });
    Object.keys(L.land).forEach(function (k) { if (!knows(KNOWN.land[L.made.maker], k)) F.push('1 land: ' + k + ' is no word of the ' + L.made.maker + (KNOWN.land[L.made.maker] ? ' (' + KNOWN.land[L.made.maker].replace(/ /g, ', ') + ')' : ', whose land is the map itself')); });
    Object.keys(L.works).forEach(function (k) { if (k !== 'sluice') F.push('1 works: ' + k + ' (the one the engine has is sluice, its wheels and its seconds: sluice 2 75)'); else if (L.made.maker !== 'halls') F.push('1 works: a sluice wants halls'); });
    linesOf(raw[2], '2.').forEach(function (l) { L.kinds[l.key.replace(/\s+/g, '-')] = creatureOf(l, F); });
    linesOf(raw[3], '3.').forEach(function (l) { L.things[l.key.replace(/\s+/g, '-')] = thingOf(l, F); });
    var spec = function (s, at) {   // 'torc', 'silver:20', or one of keel's own things ('torch', 'draught')
      var p = String(s).trim().split(':'), k = p[0].replace(/\s+/g, '-');
      if (L.things[k]) return name + '/' + k + (p[1] && isFinite(+p[1]) ? ':' + Math.round(clampN(p[1], 1, 1000, 1)) : '');
      if (Object.prototype.hasOwnProperty.call(D.ITEMS, k) && k.indexOf('/') < 0) return k + (p[1] && isFinite(+p[1]) ? ':' + Math.round(clampN(p[1], 1, 1000, 1)) : '');
      F.push(at + ': no thing called ' + k); return '';
    };
    linesOf(raw[4], '4.').forEach(function (l) {
      var lot = l.words.split(/\s*,\s*/).filter(Boolean).slice(0, 6).map(function (s) { return spec(s, l.at + ' ' + l.key); }).filter(Boolean);
      if (l.key === 'hard' || l.key === 'plain') { if (lot.length) L[l.key].push(lot); } else F.push(l.at + ' ' + l.key + ': wealth lies hard (behind a hard way) or plain');
    });
    Object.keys(L.kinds).forEach(function (k) { var K = L.kinds[k]; K.loot = K.loot.map(function (s) { return spec(s, '2 ' + k + ' carries'); }).filter(Boolean); });
    linesOf(raw[5], '5.').forEach(function (l) { var P = pieceOf(l, F); if (P) L.pieces.push(P); });
    L.pieces.forEach(function (P) { Object.keys(P.marks).forEach(function (c) { var m = P.marks[c], own1 = /^with\s+(.+)$/.exec(m.rest); if (own1 && LOOKS.indexOf(m.what) >= 0) m.items = own1[1].split(/\s*,\s*/).filter(Boolean).slice(0, 6).map(function (x) { return spec(x, '5 ' + P.name + ' ' + c); }).filter(Boolean); });   // a table laid with what its maker says
      Object.keys(P.marks).forEach(function (c) { var m = P.marks[c]; if (LOOKS.indexOf(m.what) < 0 && m.what !== 'fire' && m.what !== 'glow' && !L.kinds[m.what] && !D.FOES[m.what]) { F.push('5 ' + P.name + ': ' + c + ' is ' + m.what + ', which no line of 2 names, so the place stands empty'); P.marks[c] = { what: 'nothing', rest: '' }; } }); });
    Object.keys(L.kinds).forEach(function (k) { L.kinds[k].lives.forEach(function (v) { var m = /^near\s+(.+)$/.exec(v.where); if (m && m[1] !== 'home' && !L.pieces.some(function (P) { return P.name === m[1]; })) F.push('2 ' + k + ': lives near ' + m[1] + ', and no piece at 5 is called that'); }); });
    linesOf(raw[6], '6.').forEach(function (l) { if (l.key === 'tip') L.tips.push(fit(l.words, 160, F, l.at + ' tip')); else { L.words[l.key] = fit(l.words, 200, F, l.at + ' ' + l.key); if (!knows(KNOWN.said, l.key)) F.push(l.at + ' ' + l.key + ': said nowhere (the words are ' + KNOWN.said.replace(/ /g, ', ') + ', and tip)'); } });
    if (!Object.keys(L.kinds).length && !L.pieces.length) F.push('no creatures at 2 and no pieces at 5');
    if (L.made.maker === 'drawn' && !L.pieces.some(function (p) { return p.name === 'map'; })) F.push('made: drawn asks a piece called map at 5');
    if (L.varies) L.faults = F = F.map(function (f) { return f.replace(/^(\d)\.\d+ /, '$1 '); });   // two levels made one: a line is found by its name, its number is neither's
    return L;
  }
  /* a level taken into the engine: its creatures and things known under its own name, so two levels never share one by chance */
  function install(L) {
    Object.keys(L.kinds).forEach(function (k) { var K = L.kinds[k]; K.of = L.name; K.id = k; D.FOES[L.name + '/' + k] = K; });
    Object.keys(L.things).forEach(function (k) { D.ITEMS[L.name + '/' + k] = Object.assign({ of: L.name }, L.things[k]); });
    LEVELS[L.name] = L;
    return L;
  }
  /* how many may be in one place of a level: a level for one, for a pair, for a crowd; twelve where it does not say, and never more */
  function hands(name) { var L = LEVELS[name]; return L ? L.hands[1] : 12; }
  function handsSaid(name) { var h = (LEVELS[name] || {}).hands; return !h || (h[0] === 1 && h[1] === 12) ? '' : h[1] === 1 ? 'For one alone.' : h[0] === h[1] ? 'For ' + h[1] + ' together.' : h[0] === 1 ? 'For up to ' + h[1] + '.' : 'For ' + h[0] + ' to ' + h[1] + ' together.'; }
  function add(name, raw) { var L = read(name, raw); return L.faults.some(function (f) { return /^no cartridge/.test(f); }) ? null : install(L); }

  /* ====================================================================================================
     2 MAKE — a map from a level and a seed                                                               */
  function Grid(W, H, c) { this.W = W; this.H = H; this.g = []; for (var y = 0; y < H; y++) { var r = []; for (var x = 0; x < W; x++) r.push(c); this.g.push(r); } this.held = new Uint8Array(W * H); this.roof = new Uint8Array(W * H); }
  Grid.prototype.at = function (x, y) { return x < 0 || y < 0 || x >= this.W || y >= this.H ? '#' : this.g[y][x]; };
  Grid.prototype.set = function (x, y, c) { if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.g[y][x] = c; };
  Grid.prototype.inside = function (x, y, m) { m = m || 0; return x >= m && y >= m && x < this.W - m && y < this.H - m; };
  var walkable = function (c) { var T = D.TILES[c]; return !!T && !T.solid; };

  /* the cheapest way between two places, whatever stands between; what it crosses is opened (rock cut, water bridged) */
  function way(G, a, b, cost) {
    var W = G.W, H = G.H, N = W * H, g = new Float64Array(N).fill(1e12), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N), heap = [], s = a[1] * W + a[0], t = b[1] * W + b[0];
    function push(k, f) { heap.push([f, k]); var i = heap.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (heap[p][0] < heap[i][0] || (heap[p][0] === heap[i][0] && heap[p][1] <= heap[i][1])) break; var q = heap[p]; heap[p] = heap[i]; heap[i] = q; i = p; } }
    function less(x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); }
    function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var i = 0; for (;;) { var l = i * 2 + 1, r = l + 1, m = i; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === i) break; var q = heap[m]; heap[m] = heap[i]; heap[i] = q; i = m; } } return top; }
    var h = function (k) { return Math.abs(k % W - b[0]) + Math.abs(((k / W) | 0) - b[1]); };
    g[s] = 0; push(s, h(s) * 0.5);
    while (heap.length) {
      var k = pop()[1]; if (shut[k]) continue; shut[k] = 1; if (k === t) break;
      var x = k % W, y = (k / W) | 0, ds = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      for (var i = 0; i < 4; i++) {
        var nx = x + ds[i][0], ny = y + ds[i][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        var nk = ny * W + nx; if (shut[nk]) continue;
        var c = cost(nx, ny, G.at(nx, ny), nk === t); if (!(c < 1e9)) continue;
        if (g[k] + c < g[nk]) { g[nk] = g[k] + c; from[nk] = k; push(nk, g[nk] + h(nk) * 0.5); }
      }
    }
    if (from[t] < 0 && s !== t) return null;
    var out = [], q2 = t; while (q2 !== s && q2 >= 0) { out.push([q2 % W, (q2 / W) | 0]); q2 = from[q2]; } out.push(a.slice(0, 2)); out.reverse();
    return out;
  }
  /* every place one can walk to from here, doors opened, as a hero walks */
  function flood(G, from, opens) {
    var W = G.W, seen = new Uint8Array(W * G.H), q = [from[1] * W + from[0]]; seen[q[0]] = 1;
    for (var i = 0; i < q.length; i++) {
      var x = q[i] % W, y = (q[i] / W) | 0, ds = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      for (var d = 0; d < 4; d++) { var nx = x + ds[d][0], ny = y + ds[d][1]; if (!G.inside(nx, ny)) continue; var k = ny * W + nx; if (seen[k]) continue; var c = G.at(nx, ny); if (walkable(c) || c === '+' || (opens && opens[c])) { seen[k] = 1; q.push(k); } }
    }
    return seen;
  }

  /* what a made map holds, gathered as it is made: chests, fires, creatures, plates and their gates */
  function Made(L, G, R) { this.L = L; this.G = G; this.R = R; this.things = []; this.foes = []; this.fires = []; this.glows = []; this.links = []; this.anchors = []; this.props = []; this.start = null; this.lots = { hard: mix(L.hard.map(function (a) { return a.slice(); }), R), plain: mix(L.plain.map(function (a) { return a.slice(); }), R) }; this.spots = []; this.home = null; this.down = null; }
  Made.prototype.lot = function (kind) { var a = this.lots[kind], b = this.lots[kind === 'hard' ? 'plain' : 'hard']; return a.length ? a.shift() : kind === 'hard' && b.length ? b.shift() : []; };
  Made.prototype.foe = function (kind, x, y, op) { this.foes.push([this.L.kinds[kind] ? this.L.name + '/' + kind : kind, x, y, null, op || null]); };
  /* a piece set down at a place, turned over as the seed says; returns where a track should come to it */
  Made.prototype.stamp = function (P, X, Y, fx, fy) {
    var G = this.G, self = this, plates = [], gates = [], anchor = null, open = null, cx = X + (P.W >> 1), cy = Y + (P.H >> 1);
    for (var y = 0; y < P.H; y++) for (var x = 0; x < P.W; x++) {
      var c = P.rows[fy ? P.H - 1 - y : y].charAt(fx ? P.W - 1 - x : x), gx = X + x, gy = Y + y, k = gy * G.W + gx;
      if (!G.inside(gx, gy)) continue;
      G.held[k] = 1;
      if (P.roofed && c !== ' ' && c !== '@' && c !== "'" && c !== ':') G.roof[k] = 1;
      if (c === ' ') continue;
      var under = P.floor || (P.roofed ? ',' : "'");
      if (c === '@') { anchor = [gx, gy]; G.set(gx, gy, D.TILES[G.at(gx, gy)].solid || P.roofed ? under : ':'); continue; }
      var m = P.marks[c];
      if (m) {
        G.set(gx, gy, under);
        if (LOOKS.indexOf(m.what) >= 0) this.things.push({ look: m.what, x: gx, y: gy, items: m.items ? m.items.slice() : null, lot: m.items ? '' : /hard/.test(m.rest) ? 'hard' : /empty/.test(m.rest) ? '' : 'plain' });
        else if (m.what === 'fire') this.fires.push([gx, gy]);
        else if (m.what === 'glow') this.glows.push([gx, gy]);
        else if (m.what === 'nothing') { /* whoever stood here is in no line of 2: open ground */ }
        else this.foe(m.what, gx, gy, { site: P.name });
        continue;
      }
      G.set(gx, gy, c);
      if (c === '<') this.home = [gx, gy];
      if (c === '>') this.down = [gx, gy];
      if (c === '_') plates.push([gx, gy]);
      if (c === '^') gates.push([gx, gy]);
      if (walkable(c)) { var d = Math.abs(gx - cx) + Math.abs(gy - cy); if (!open || d < open[2]) open = [gx, gy, d]; }
    }
    if (plates.length && gates.length) plates.forEach(function (p) { self.links.push({ plate: p, gates: gates }); });
    var a = anchor || (open ? [open[0], open[1]] : [cx, cy]);
    this.anchors.push({ at: a, piece: P.name });
    this.spots.push({ x: cx, y: cy, r: Math.max(P.W, P.H) / 2, piece: P.name });
    return a;
  };
  /* a free place for a rectangle, as far from the rest as twenty-odd tries can find */
  Made.prototype.room = function (w, h, m, far) {
    var G = this.G, best = null, bs = -1e9;
    for (var t = 0; t < 60; t++) {
      var x = m + Math.floor(this.R() * Math.max(1, G.W - w - m * 2)), y = m + Math.floor(this.R() * Math.max(1, G.H - h - m * 2)), ok = true;
      for (var j = -2; j < h + 2 && ok; j++) for (var i = -2; i < w + 2; i++) if (G.inside(x + i, y + j) && G.held[(y + j) * G.W + x + i]) { ok = false; break; }
      if (!ok) continue;
      var cx = x + w / 2, cy = y + h / 2, near = 1e9;
      this.spots.forEach(function (s) { var d = Math.sqrt((s.x - cx) * (s.x - cx) + (s.y - cy) * (s.y - cy)) - s.r; if (d < near) near = d; });
      var score = Math.min(near, 16) + this.R() * 5;
      if (far && this.spots.length) { var s0 = this.spots[0]; score += Math.sqrt((s0.x - cx) * (s0.x - cx) + (s0.y - cy) * (s0.y - cy)) * 0.9; }
      if (score > bs) { bs = score; best = [x, y]; }
    }
    return best;
  };

  /* where the ways through a patch's four edges stand: the same row or column seen from both sides of a seam */
  function gatesOf(L, word) {
    var m = /x(-?\d+)y(-?\d+)$/.exec(word || ''); if (!m) return null;
    var x = +m[1], y = +m[2], W = L.made.W, H = L.made.H, along = function (tag, n) { return 7 + hashOf(L.name + '|' + tag) % (n - 14); };
    return { e: along('e' + x + ',' + y, H), w: along('e' + (x - 1) + ',' + y, H), s: along('s' + x + ',' + y, W), n: along('s' + x + ',' + (y - 1), W) };
  }
  function edges(M, gates, floor, door) {   // each gate cut through the edge, and where one stands coming in
    var G = M.G, W = G.W, H = G.H, out = {};
    if (!gates) return null;
    [['w', 0, gates.w, 1, 0, 'west', 0], ['e', W - 1, gates.e, -1, 0, 'east', Math.PI], ['n', gates.n, 0, 0, 1, 'north', Math.PI / 2], ['s', gates.s, H - 1, 0, -1, 'south', -Math.PI / 2]].forEach(function (d) {
      var x = d[1], y = d[2], i;
      for (i = 0; i < 4; i++) { var gx = x + d[3] * i, gy = y + d[4] * i, was = G.at(gx, gy); if (i < 3 || !walkable(was)) G.set(gx, gy, i === 1 && door ? door : floor); G.held[gy * W + gx] = 1; }
      out[d[0]] = { name: d[5], at: [x + d[3] * 2 + 0.5, y + d[4] * 2 + 0.5], face: d[6], inner: [x + d[3] * 3, y + d[4] * 3] };
    });
    return out;
  }

  /* THE WILDS — open country: pieces spread over it, woods, tors, bogs and a stream between them, tracks from each to each */
  function wilds(M, gates) {
    var L = M.L, G = M.G, R = M.R, W = G.W, H = G.H, land = L.land, s0 = Math.floor(R() * 1e9), x, y, i;
    var rough = noise(s0 + 1, 5), low = noise(s0 + 2, 8), grow = noise(s0 + 3, 6), fine = noise(s0 + 4, 2.4);
    var put = function (P, far) { var at = M.room(P.W, P.H, 4, far || P.far); if (at) M.stamp(P, at[0], at[1], R() < 0.5, R() < 0.5 && !P.roofed); return !!at; };
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var e = Math.min(x, y, W - 1 - x, H - 1 - y); if (e === 0 || (e === 1 && rough(x, y) > 0.3) || (e === 2 && rough(x, y) > 0.62)) G.set(x, y, '%'); }
    var named = {}; L.pieces.forEach(function (P) { named[P.name] = P; });
    put(named.home || PIECES.home); put(named.down || PIECES.down, true);
    mix(L.pieces.filter(function (P) { return P.name !== 'home' && P.name !== 'down'; }), R).sort(function (a, b) { return b.W * b.H - a.W * a.H; }).forEach(function (P) { if (P.maybe && R() < 0.5) return; for (var n = 0; n < P.n; n++) put(P); });
    var free = function (x, y) { return G.inside(x, y, 1) && !G.held[y * W + x] && G.at(x, y) === "'"; };
    // the stream, from one side to the other, round whatever stands in its way
    for (i = 0; i < (land.stream || 0); i++) {
      var across = R() < 0.5, a = across ? [2, 5 + Math.floor(R() * (H - 10))] : [5 + Math.floor(R() * (W - 10)), 2], b = across ? [W - 3, 5 + Math.floor(R() * (H - 10))] : [5 + Math.floor(R() * (W - 10)), H - 3];
      var path = way(G, a, b, function (x, y) { return G.held[y * W + x] ? 90 : Math.min(x, y, W - 1 - x, H - 1 - y) < 2 ? 20 : 1 + 9 * rough(x, y); });
      (path || []).forEach(function (p, j) {
        [[0, 0], across ? [0, 1] : [1, 0]].forEach(function (o) { if (free(p[0] + o[0], p[1] + o[1])) G.set(p[0] + o[0], p[1] + o[1], 'w'); });
        [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].forEach(function (o) { if (free(p[0] + o[0], p[1] + o[1]) && spot(p[0] + o[0], p[1] + o[1], s0) < 0.45) G.set(p[0] + o[0], p[1] + o[1], '~'); });
      });
    }
    var blob = function (n, r0, r1, fn) { for (var b = 0; b < n; b++) { var cx = 4 + Math.floor(R() * (W - 8)), cy = 4 + Math.floor(R() * (H - 8)), r = r0 + R() * (r1 - r0); for (var y = Math.floor(cy - r); y <= cy + r; y++) for (var x = Math.floor(cx - r); x <= cx + r; x++) { var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r + (fine(x, y) - 0.5) * 0.7; if (d < 1 && free(x, y)) fn(x, y, d); } } };
    blob(land.mere || 0, 3, 5, function (x, y, d) { G.set(x, y, d < 0.62 ? 'w' : '~'); });
    blob(land.tor || 0, 1.6, 3.4, function (x, y, d) { if (d < 0.8) G.set(x, y, '%'); else if (d < 0.9) G.set(x, y, '*'); });
    blob(land.wood || 0, 3.5, 6, function (x, y, d) { var t = spot(x, y, s0 + 7) < 0.4 - d * 0.14 && G.at(x - 1, y) !== 'Y' && G.at(x, y - 1) !== 'Y' && G.at(x - 1, y - 1) !== 'Y' && G.at(x + 1, y - 1) !== 'Y'; if (t) G.set(x, y, 'Y'); else if (fine(x + 40, y) > 0.55) G.set(x, y, '"'); });
    blob(land.gorse || 0, 1.4, 2.6, function (x, y, d) { if (fine(x, y + 60) > 0.42) G.set(x, y, '*'); });
    for (y = 2; y < H - 2; y++) for (x = 2; x < W - 2; x++) { if (!free(x, y)) continue; if (low(x, y) < 0.09 * (land.bog || 0) / 2) G.set(x, y, ';'); else if (grow(x, y) > 1 - 0.08 * (land.bracken || 0) / 2) G.set(x, y, '"'); else if (spot(x, y, s0 + 9) < 0.004 * (land.boulders == null ? 3 : land.boulders)) G.set(x, y, '%'); }
    for (i = 0; i < (land.walls || 0); i++) {   // low walls, with gaps: old fields
      var hz = R() < 0.5, len = 6 + Math.floor(R() * 9), wx = 4 + Math.floor(R() * (W - 8 - (hz ? len : 0))), wy = 4 + Math.floor(R() * (H - 8 - (hz ? 0 : len)));
      for (var j = 0; j < len; j++) { var px = wx + (hz ? j : 0), py = wy + (hz ? 0 : j); if (free(px, py) && spot(px, py, s0 + 11) > 0.16) G.set(px, py, '-'); }
    }
    // the tracks: each piece to its nearest neighbour already joined, one or two more so there is a way round, and the gates
    var doors = edges(M, gates, ':', null), pts = M.anchors.map(function (q) { return q.at; }), inn = [pts[0]], out = pts.slice(1), legs = [];
    while (out.length) { var bi = 0, bj = 0, bd = 1e9; out.forEach(function (p, a) { inn.forEach(function (q, b) { var d = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); if (d < bd) { bd = d; bi = a; bj = b; } }); }); legs.push([inn[bj], out[bi]]); inn.push(out[bi]); out.splice(bi, 1); }
    for (i = 0; i < 2 && pts.length > 3; i++) legs.push([pts[Math.floor(R() * pts.length)], pts[Math.floor(R() * pts.length)]]);
    if (doors) ['n', 'e', 's', 'w'].forEach(function (d) { var p = doors[d].inner, q = pts[0], bd = 1e9; pts.forEach(function (t) { var c = Math.abs(t[0] - p[0]) + Math.abs(t[1] - p[1]); if (c < bd) { bd = c; q = t; } }); legs.push([q, p]); });
    legs.forEach(function (l) { track(G, l[0], l[1], function (x, y) { return 3 * rough(x, y); }); });
    // a stone or two beside a gate, so it is seen from far off
    if (doors) ['w', 'e'].forEach(function (d) { var p = doors[d].inner; [-1, 1].forEach(function (o) { if (G.inside(p[0], p[1] + o, 1) && !walkableTrack(G.at(p[0], p[1] + o))) G.set(p[0], p[1] + o, 'I'); }); });
    if (doors) ['n', 's'].forEach(function (d) { var p = doors[d].inner; [-1, 1].forEach(function (o) { if (G.inside(p[0] + o, p[1], 1) && !walkableTrack(G.at(p[0] + o, p[1]))) G.set(p[0] + o, p[1], 'I'); }); });
    return doors;
  }
  var walkableTrack = function (c) { return c === ':' || c === '=' || c === '~'; };
  /* a trodden way: ground becomes track, rock and wood are cut through, water is forded or bridged, bog is boarded */
  function track(G, a, b, bias) {
    var W = G.W, path = way(G, a, b, function (x, y, c, last) {
      if (Math.min(x, y, W - 1 - x, G.H - 1 - y) < 1 && !last) return 1e9;
      var T = D.TILES[c] || {}, held = G.held[y * W + x];
      if (held && T.solid) return 400;
      if (c === ':' || c === '=') return 0.35;
      return (T.deep ? 9 : T.wet ? 4 : T.wall || T.rock ? 16 : T.tree || T.stone ? 9 : T.bush || T.low ? 5 : T.bog ? 2.6 : T.cover ? 1.5 : 1.1) + (bias ? bias(x, y) : 0) + (held ? 0.4 : 0);
    });
    if (!path) return false;
    path.forEach(function (p) {
      var c = G.at(p[0], p[1]), T = D.TILES[c] || {}, held = G.held[p[1] * W + p[0]];
      if (T.deep || T.bog) G.set(p[0], p[1], '='); else if (T.wet || T.planks || T.track || T.door || T.stairs) return;
      else if (T.solid) G.set(p[0], p[1], held ? '.' : ':'); else if (!held && T.ground) G.set(p[0], p[1], ':');
    });
    return true;
  }

  /* THE HALLS — rooms and passages on a grid of cells, joined as a tree with a few ways round. With works: sluice, the far
     half stands under deep water ('v') until its wheels are turned; with a piece called vault, a room keeps a plate and a gate */
  function halls(M, gates) {
    var L = M.L, G = M.G, R = M.R, W = G.W, H = G.H, land = L.land, s0 = Math.floor(R() * 1e9), fine = noise(s0 + 1, 3.2), wet = noise(s0 + 2, 5), x, y, i;
    var cols = Math.max(3, Math.round((W - 4) / 11)), rows = Math.max(3, Math.round((H - 4) / 10)), cw = (W - 4) / cols, ch = (H - 4) / rows, cells = [];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) G.set(x, y, '#');
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var w = 5 + Math.floor(R() * Math.max(1, cw - 6.2)), h = 4 + Math.floor(R() * Math.max(1, ch - 5.4)), X = 2 + Math.floor(c * cw + 0.8 + R() * Math.max(0, cw - w - 1.6)), Y = 2 + Math.floor(r * ch + 0.8 + R() * Math.max(0, ch - h - 1.6));
      cells.push({ i: cells.length, c: c, r: r, x: X, y: Y, w: w, h: h, cx: X + (w >> 1), cy: Y + (h >> 1), near: [], kids: [], up: -1, deep: 0, wet: 0, use: '' });
    }
    var cell = function (c, r) { return c < 0 || r < 0 || c >= cols || r >= rows ? null : cells[r * cols + c]; };
    cells.forEach(function (a) { [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (d) { var b = cell(a.c + d[0], a.r + d[1]); if (b) a.near.push(b.i); }); });
    // the tree, grown from a corner so there is a far end
    var corner = [cell(0, 0), cell(cols - 1, 0), cell(0, rows - 1), cell(cols - 1, rows - 1)][Math.floor(R() * 4)], seen = {}, stack = [corner.i], legs = []; seen[corner.i] = 1;
    while (stack.length) { var at = R() < 0.72 ? stack.length - 1 : Math.floor(R() * stack.length), a = cells[stack[at]], go = a.near.filter(function (n) { return !seen[n]; }); if (!go.length) { stack.splice(at, 1); continue; } var n = go[Math.floor(R() * go.length)]; seen[n] = 1; cells[n].up = a.i; cells[n].deep = a.deep + 1; a.kids.push(n); legs.push([a.i, n]); stack.push(n); }
    var far = cells.slice().sort(function (a, b) { return b.deep - a.deep || a.i - b.i; })[0];
    // the drowned part: the branch that holds the far end, five to a third and a bit of the rooms
    var under = function (i) { var out = [i], j; for (j = 0; j < out.length; j++) out = out.concat(cells[out[j]].kids); return out; };
    if (L.works.sluice) { var cut = far.i, want = Math.round(cells.length * 0.38); while (cells[cut].up >= 0 && cells[cells[cut].up].up >= 0 && under(cells[cut].up).length <= want) cut = cells[cut].up; under(cut).forEach(function (k) { cells[k].wet = 1; }); }
    cells.forEach(function (a) { a.near.forEach(function (n) { var b = cells[n]; if (n > a.i && a.up !== n && b.up !== a.i && a.wet === b.wet && R() < 0.3) legs.push([a.i, n]); }); });
    /* a piece wider than one cell (a nave) is given two, side by side: under the water, where there is a sluice */
    var broad = L.pieces.filter(function (P) { return P.far && P.W > cw - 2; })[0];
    if (broad) {
      var pairs = []; cells.forEach(function (a) { var b = cell(a.c + 1, a.r); if (b && a !== corner && b !== corner && (!L.works.sluice || (a.wet && b.wet))) pairs.push([a, b]); });
      pairs.sort(function (p, q) { return (q[0].deep + q[1].deep) - (p[0].deep + p[1].deep) || p[0].i - q[0].i; });
      if (!pairs.length) { M.bad = 'no room wide enough for the ' + broad.name; } else {
        var pa = pairs[0][0], pb = pairs[0][1]; far = pa; pb.use = 'joined'; pb.part = pa;
        pa.x = 2 + Math.floor(pa.c * cw + 0.6); pa.w = Math.min(W - 3, 2 + Math.floor((pb.c + 1) * cw - 0.6)) - pa.x; pa.h = Math.min(Math.floor(ch - 1), broad.H + 1); pa.y = 2 + Math.floor(pa.r * ch + (ch - pa.h) / 2);
        pa.cx = pa.x + (pa.w >> 1); pa.cy = pa.y + (pa.h >> 1); pb.x = pa.x; pb.y = pa.y; pb.w = pa.w; pb.h = pa.h; pb.cy = pa.cy; pb.cx = pa.x + Math.floor(pa.w * 0.75); pa.hall = 1;
      }
    }
    corner.use = 'home'; far.use = 'far';
    var dry = cells.filter(function (a) { return !a.wet && !a.use; }), drowned = cells.filter(function (a) { return a.wet && !a.use; }), leafs = dry.filter(function (a) { return !a.kids.length; });
    // rooms cut, their corners and pillars as each likes
    var floor = land.floor === 'earth' ? ',' : '.';
    cells.forEach(function (a) {
      var big = a.w >= 7 && a.h >= 6, round = R() < 0.3 && a.w > 5 && a.h > 4;
      for (var y = a.y; y < a.y + a.h; y++) for (var x = a.x; x < a.x + a.w; x++) { if (round && (x === a.x || x === a.x + a.w - 1) && (y === a.y || y === a.y + a.h - 1)) continue; G.set(x, y, floor); }
      if (big && !a.hall && !a.part && R() < 0.75) for (y = a.y + 1; y < a.y + a.h - 1; y += Math.max(2, a.h - 3)) for (x = a.x + 1; x < a.x + a.w - 1; x += 3) if (x !== a.cx && y !== a.cy) G.set(x, y, 'I');
    });
    // the passages, one or two wide, a door where a narrow one meets a dry room
    var lock = null;
    legs.forEach(function (l) {
      var a = cells[l[0]], b = cells[l[1]], wide = R() < 0.35, bend = R() < 0.5, x = a.cx, y = a.cy, p = [], own = b.up === a.i;
      while (x !== b.cx || y !== b.cy) { if (bend ? x !== b.cx : y === b.cy) x += b.cx > x ? 1 : -1; else y += b.cy > y ? 1 : -1; p.push([x, y]); }
      var cutHere = []; p.forEach(function (q) { if (G.at(q[0], q[1]) === '#') { cutHere.push(q); } if (G.at(q[0], q[1]) === '#' || G.at(q[0], q[1]) === 'I') G.set(q[0], q[1], floor); if (wide) [[1, 0], [0, 1]].forEach(function (o) { if (G.at(q[0] + o[0], q[1] + o[1]) === '#' && G.inside(q[0] + o[0], q[1] + o[1], 2)) G.set(q[0] + o[0], q[1] + o[1], floor); }); });
      l.cut = cutHere; l.wide = wide; l.own = own;
    });
    // a locked room, where the level has a key: a dry room at the end of a branch
    var hasKey = Object.keys(L.things).some(function (k) { return L.things[k].kind === 'key'; });
    if (hasKey && leafs.length > 2) { lock = leafs.sort(function (a, b) { return b.deep - a.deep || a.i - b.i; })[0]; lock.use = 'locked'; }
    var doorable = function (q) { return (G.at(q[0] - 1, q[1]) === '#' && G.at(q[0] + 1, q[1]) === '#') || (G.at(q[0], q[1] - 1) === '#' && G.at(q[0], q[1] + 1) === '#'); };
    legs.forEach(function (l) {
      var a = cells[l[0]], b = cells[l[1]], locked = lock && (a === lock || b === lock);
      var spots = l.cut.filter(doorable); if (!spots.length) return;
      if (locked) { var q = b === lock ? spots[spots.length - 1] : spots[0]; G.set(q[0], q[1], 'L'); G.held[q[1] * W + q[0]] = 1; }
      else if (!a.wet && !b.wet && R() < 0.5) { var q2 = spots[Math.floor(R() * spots.length)]; G.set(q2[0], q2[1], '+'); }
    });
    // whatever must not be flooded or cluttered: a room's middle, where things stand
    var homeP = L.pieces.filter(function (P) { return P.name === 'home'; })[0] || null, downP = L.pieces.filter(function (P) { return P.name === 'down'; })[0] || null;
    var fit = function (P, a) { var X = a.cx - (P.W >> 1), Y = a.cy - (P.H >> 1); if (X < 1 || Y < 1 || X + P.W > W - 1 || Y + P.H > H - 1) return false; M.stamp(P, X, Y, R() < 0.5, R() < 0.5); return true; };
    if (!homeP || !fit(homeP, corner)) { G.set(corner.x + 1, corner.y, '<'); M.home = [corner.x + 1, corner.y]; M.anchors.push({ at: [corner.cx, corner.cy], piece: 'home' }); M.spots.push({ x: corner.cx, y: corner.cy, r: 4, piece: 'home' }); }
    var deepest = drowned.length ? drowned : dry;
    var downC = deepest.slice().sort(function (a, b) { return b.deep - a.deep || a.i - b.i; })[0] || far;
    if (land.down !== 0) { downC.use = downC.use || 'down'; if (!downP || !fit(downP, downC)) { G.set(downC.cx, downC.y, '>'); M.down = [downC.cx, downC.y]; G.held[downC.y * W + downC.cx] = 1; } }
    var spare = mix(cells.filter(function (a) { return !a.use; }), R), take = function (test) { for (var k = 0; k < spare.length; k++) if (test(spare[k])) return spare.splice(k, 1)[0]; return null; };
    // the wheels, in two dry rooms apart from one another
    if (L.works.sluice) {
      var wheels = Math.round(clampN(L.works.sluice[0], 1, 4, 2)), had = [];
      for (i = 0; i < wheels; i++) { var q3 = spare.filter(function (a) { return !a.wet; }).sort(function (a, b) { var da = Math.min.apply(null, [99].concat(had.map(function (z) { return Math.abs(z.c - a.c) + Math.abs(z.r - a.r); }))), db = Math.min.apply(null, [99].concat(had.map(function (z) { return Math.abs(z.c - b.c) + Math.abs(z.r - b.r); }))); return (had.length ? db - da : 0) || b.deep - a.deep || a.i - b.i; })[0]; if (!q3) break; spare.splice(spare.indexOf(q3), 1); q3.use = 'wheel'; had.push(q3); G.set(q3.cx, q3.y, '&'); G.held[q3.y * W + q3.cx] = 1; if (G.at(q3.cx, q3.y + 1) !== floor) G.set(q3.cx, q3.y + 1, floor); G.held[(q3.y + 1) * W + q3.cx] = 1; M.spots.push({ x: q3.cx, y: q3.cy, r: 3, piece: 'wheel' }); }
    }
    // the pieces: those marked far among the deepest rooms, the rest where they fit
    mix(L.pieces.filter(function (P) { return P.name !== 'home' && P.name !== 'down'; }), R).sort(function (a, b) { return (b.far ? 1 : 0) - (a.far ? 1 : 0) || b.W * b.H - a.W * a.H; }).forEach(function (P) {
      if (P.maybe && R() < 0.5) return;
      for (var n = 0; n < P.n; n++) {
        if (P.name === 'locked' && lock) { fit(P, lock); lock.done = 1; continue; }
        var a = P.far ? (far.done || (broad && P !== broad) ? take(function (z) { return z.wet === far.wet; }) : (far.done = 1, far)) : take(function (z) { return !z.wet; });
        if (a) { fit(P, a); a.use = a.use || P.name; }
      }
    });
    if (lock && !lock.done) { M.things.push({ look: 'chest', x: lock.cx, y: lock.cy, items: null, lot: 'hard' }); G.held[lock.cy * W + lock.cx] = 1; M.spots.push({ x: lock.cx, y: lock.cy, r: 3, piece: 'locked' }); }
    // the water: shallows where it lies low, deep in their middles, and a channel through several rooms; the drowned part whole
    var dryAmount = clampN(land.dry, 0, 10, 5) / 10;
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
      var t = G.at(x, y); if (t !== floor && t !== 'I') continue; if (t === 'I' || G.held[y * W + x]) continue;
      var z = wet(x, y) + (fine(x, y) - 0.5) * 0.3; if (z > dryAmount + 0.27 && land.deep !== 0) G.set(x, y, 'w'); else if (z > dryAmount && land.shallow !== 0) G.set(x, y, '~');
    }
    if (L.works.sluice) { var drown = {}; cells.forEach(function (a) { if (a.wet) for (var y = a.y; y < a.y + a.h; y++) for (var x = a.x; x < a.x + a.w; x++) drown[y * W + x] = 1; }); legs.forEach(function (l) { if (cells[l[0]].wet || cells[l[1]].wet) l.cut.forEach(function (q) { drown[q[1] * W + q[0]] = 1; if (l.wide) { drown[q[1] * W + q[0] + 1] = 1; drown[(q[1] + 1) * W + q[0]] = 1; } }); }); Object.keys(drown).forEach(function (k) { var x = k % W, y = (k / W) | 0, c = G.at(x, y); if (walkable(c) ? !D.TILES[c].stairs : c === 'w' || c === '+') G.set(x, y, 'v'); }); }
    // what the deep water cut off is bridged again; the edge gates get passages of their own
    var doors = null;
    if (gates) { doors = edges(M, gates, floor, '/'); ['n', 'e', 's', 'w'].forEach(function (d) { var p = doors[d].inner, q = null, bd = 1e9; cells.forEach(function (a) { if (a.wet || a.use === 'locked') return; var c = Math.abs(a.cx - p[0]) + Math.abs(a.cy - p[1]); if (c < bd) { bd = c; q = a; } }); if (q) passage(G, [q.cx, q.cy], p, floor, true); }); }
    var reach = M.anchors[0].at, opens = { L: 1, v: 1, '^': 1 };
    cells.forEach(function (a) { var s = flood(G, reach, opens), p = openIn(G, a); if (p && !s[p[1] * W + p[0]]) passage(G, reach, p, floor); });
    // light: a torch burning here and there on a wall, others cold
    cells.forEach(function (a) { if (a.wet || R() > clampN(land.torches, 0, 10, 4) / 10) return; for (var k = 0; k < 12; k++) { var x = a.x + Math.floor(R() * a.w), y = a.y - 1; if (G.at(x, y) === '#' && walkable(G.at(x, y + 1))) { G.set(x, y, R() < 0.6 ? 'T' : 't'); break; } } });
    M.cells = cells;
    return doors;
  }
  function openIn(G, a) { for (var r = 0; r < Math.max(a.w, a.h); r++) for (var y = a.cy - r; y <= a.cy + r; y++) for (var x = a.cx - r; x <= a.cx + r; x++) if (x >= a.x && y >= a.y && x < a.x + a.w && y < a.y + a.h && walkable(G.at(x, y))) return [x, y]; return null; }
  function passage(G, a, b, floor, boards) {   // boards: a way to a gate is dug round the drowned part, or laid over it
    var W = G.W, path = way(G, a, b, function (x, y, c, last) { if (Math.min(x, y, W - 1 - x, G.H - 1 - y) < 1 && !last) return 1e9; var T = D.TILES[c] || {}, held = G.held[y * W + x]; if (c === 'L' || c === '^') return 1e10; if (held && T.solid) return 300; return T.drains ? (boards ? 5 : 3) : T.deep ? 2.5 : T.wall ? 6 : T.solid ? 12 : 1; });
    (path || []).forEach(function (p) { var c = G.at(p[0], p[1]), T = D.TILES[c] || {}; if (T.drains && !boards) return; if (T.deep) G.set(p[0], p[1], '='); else if (T.solid && !T.door) G.set(p[0], p[1], floor); });
    return !!path;
  }

  /* THE CAVES — hollows grown by their neighbours, the largest joined to the rest, chambers opened for the pieces */
  function caves(M, gates) {
    var L = M.L, G = M.G, R = M.R, W = G.W, H = G.H, land = L.land, s0 = Math.floor(R() * 1e9), x, y, i, wide = noise(s0 + 1, 9), fine = noise(s0 + 2, 3), low = noise(s0 + 3, 6), grow = noise(s0 + 4, 5), fill = 0.5 - clampN(land.open, 0, 10, 5) * 0.012;
    var cur = [];
    for (y = 0; y < H; y++) { cur.push([]); for (x = 0; x < W; x++) cur[y].push(Math.min(x, y, W - 1 - x, H - 1 - y) < 2 || spot(x, y, s0) < fill + (wide(x, y) - 0.5) * 0.25 ? 1 : 0); }
    for (i = 0; i < 5; i++) { var nx = []; for (y = 0; y < H; y++) { nx.push([]); for (x = 0; x < W; x++) { var n = 0; for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) n += (y + b < 0 || x + a < 0 || y + b >= H || x + a >= W) ? 1 : cur[y + b][x + a]; nx[y].push(Math.min(x, y, W - 1 - x, H - 1 - y) < 1 || n >= 5 ? 1 : 0); } } cur = nx; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) G.set(x, y, cur[y][x] ? '%' : ',');
    var named = {}; L.pieces.forEach(function (P) { named[P.name] = P; });
    var put = function (P, far) { var at = M.room(P.W, P.H, 3, far || P.far); if (at) M.stamp(P, at[0], at[1], R() < 0.5, R() < 0.5); };
    put(named.home || PIECES.homeCave); if (land.down !== 0) put(named.down || PIECES.downCave, true);
    mix(L.pieces.filter(function (P) { return P.name !== 'home' && P.name !== 'down'; }), R).sort(function (a, b) { return b.W * b.H - a.W * a.H; }).forEach(function (P) { if (P.maybe && R() < 0.5) return; for (var n = 0; n < P.n; n++) put(P); });
    for (y = 2; y < H - 2; y++) for (x = 2; x < W - 2; x++) {
      if (G.held[y * W + x] || G.at(x, y) !== ',') continue;
      var z = low(x, y) + (fine(x, y) - 0.5) * 0.2;
      if (z < 0.06 * (land.water || 0) / 2) G.set(x, y, z < 0.035 * (land.water || 0) / 2 ? 'w' : '~');
      else if (grow(x, y) > 1 - 0.07 * (land.growth || 0) / 2) G.set(x, y, '"');
      else if (z > 1 - 0.05 * (land.mire || 0) / 2) G.set(x, y, ';');
      else if (spot(x, y, s0 + 5) < 0.012 * (land.stalks || 0) / 2 && G.at(x - 1, y) !== 'Y' && G.at(x, y - 1) !== 'Y') G.set(x, y, 'Y');
      else if (spot(x, y, s0 + 6) < 0.012 * (land.pillars || 0) / 2) G.set(x, y, 'I');
    }
    var doors = edges(M, gates, ',', null), p0 = M.anchors[0].at;
    M.anchors.forEach(function (q) { if (!flood(G, p0, { L: 1, '^': 1 })[q.at[1] * W + q.at[0]]) passage(G, p0, q.at, ','); });
    if (doors) ['n', 'e', 's', 'w'].forEach(function (d) { passage(G, p0, doors[d].inner, ','); });
    // the larger hollows still shut off are opened into the rest
    var left = flood(G, p0, { L: 1, '^': 1 });
    for (y = 3; y < H - 3; y += 3) for (x = 3; x < W - 3; x += 3) if (walkable(G.at(x, y)) && !left[y * W + x] && !G.held[y * W + x]) { var size = flood(G, [x, y]).reduce(function (n, v) { return n + v; }, 0); if (size > 14) { passage(G, p0, [x, y], ','); left = flood(G, p0, { L: 1, '^': 1 }); } }
    // glowing growths along the walls
    for (i = 0; i < (land.glows || 0) * 40 && M.glows.length < (land.glows || 0) * 3; i++) { x = 2 + Math.floor(R() * (W - 4)); y = 2 + Math.floor(R() * (H - 4)); if (G.at(x, y) === ',' && !G.held[y * W + x] && left[y * W + x] && (G.at(x - 1, y) === '%' || G.at(x + 1, y) === '%' || G.at(x, y - 1) === '%') && !M.glows.some(function (g) { return Math.abs(g[0] - x) + Math.abs(g[1] - y) < 5; })) M.glows.push([x, y]); }
    return doors;
  }
  /* A MAP DRAWN BY HAND — one piece called map, as keel drew the keep; in the world its ways out are cut to open ground */
  function drawn(M, gates) {
    var P = M.L.pieces.filter(function (p) { return p.name === 'map'; })[0], G = M.G, x, y;
    for (y = 0; y < G.H; y++) for (x = 0; x < G.W; x++) G.set(x, y, '#');
    if (!P) return null;
    P.floor = P.floor || '.'; M.stamp(P, 0, 0, false, false);
    M.anchors.unshift({ at: M.home ? beside(G, M.home) : M.anchors[0].at, piece: 'home' });
    var doors = edges(M, gates, '.', '/');
    if (doors) ['n', 'e', 's', 'w'].forEach(function (d) { passage(G, M.anchors[0].at, doors[d].inner, '.'); });
    return doors;
  }
  function beside(G, p) { var ds = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]; for (var i = 0; i < 8; i++) if (walkable(G.at(p[0] + ds[i][0], p[1] + ds[i][1])) && !D.TILES[G.at(p[0] + ds[i][0], p[1] + ds[i][1])].stairs) return [p[0] + ds[i][0], p[1] + ds[i][1]]; return p; }

  var PIECES = {};
  [['home', 'home: one', ["  '''  ", " ''<'' ", "''''''@", " ''''' "]], ['down', 'down: one', [' ### ', ' #># ', ' #.# ', '  @  ']], ['homeCave', 'home: one', [' ,,,, ', ',,<,,,', ',,,,,@', ' ,,,, ']], ['downCave', 'down: one', [' ,,, ', ',,>,,', ' ,@, ']]].forEach(function (p) { var P = pieceOf({ key: p[0].replace('Cave', ''), words: '', rows: p[2], at: '' }, []); PIECES[p[0]] = P; });

  /* who lives where: each creature's own words, 'lives wood 2x3' two bands of three among the trees */
  function settle(M, doors) {
    var L = M.L, G = M.G, R = M.R, W = G.W, H = G.H, p0 = M.anchors[0].at, can = flood(G, p0, { L: 1, v: 1, '^': 1 }), taken = [];
    M.can = can;
    var clear = function (x, y, d) { if (Math.abs(x - p0[0]) + Math.abs(y - p0[1]) < d) return false; if (doors) for (var k in doors) { var a = doors[k].at; if (Math.abs(a[0] - x) + Math.abs(a[1] - y) < 5) return false; } return true; };
    var kinds = { open: function (c, x, y) { return c === "'" || c === ',' || c === '.' || c === ':'; }, wood: function (c, x, y) { return (c === "'" || c === '"' || c === ',') && around(x, y, 'Y') > 1; }, cover: function (c) { return c === '"'; }, bog: function (c) { return c === ';'; }, shallows: function (c) { return c === '~'; }, water: function (c) { return c === 'w' || c === '~'; }, deep: function (c) { return c === 'w'; }, drowned: function (c) { return c === 'v'; }, track: function (c) { return c === ':'; }, rock: function (c, x, y) { return walkable(c) && around(x, y, '%') > 2; }, floor: function (c) { return c === '.' || c === ','; } };
    function around(x, y, t) { var n = 0; for (var b = -2; b <= 2; b++) for (var a = -2; a <= 2; a++) if (G.at(x + a, y + b) === t) n++; return n; }
    Object.keys(L.kinds).forEach(function (k) {
      L.kinds[k].lives.forEach(function (lv) {
        var ok = kinds[lv.where] || kinds.open, near = /^near\s+(.+)$/.exec(lv.where), list = [], swim = L.kinds[k].way === 'swims', x, y;
        if (near) { M.spots.filter(function (s) { return s.piece === near[1]; }).forEach(function (s) { for (var b = -Math.ceil(s.r + 2); b <= s.r + 2; b++) for (var a = -Math.ceil(s.r + 2); a <= s.r + 2; a++) { var X = Math.round(s.x + a), Y = Math.round(s.y + b); if (G.inside(X, Y, 1) && can[Y * W + X] && walkable(G.at(X, Y))) list.push([X, Y]); } }); }
        else for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { var c = G.at(x, y); if (ok(c, x, y) && (swim || can[y * W + x] || c === 'v') && (near || !G.roof[y * W + x]) && clear(x, y, 10)) list.push([x, y]); }
        for (var i = 0; i < lv.n && list.length; i++) {
          var best = null, bs = -1; for (var t = 0; t < 14; t++) { var q = list[Math.floor(R() * list.length)], d = 99; taken.forEach(function (z) { d = Math.min(d, Math.abs(z[0] - q[0]) + Math.abs(z[1] - q[1])); }); d = Math.min(d, 14) + R() * 3; if (d > bs) { bs = d; best = q; } }
          taken.push(best);
          var band = list.filter(function (q) { return Math.abs(q[0] - best[0]) + Math.abs(q[1] - best[1]) < 5; }), used = {};
          for (var j = 0; j < lv.of; j++) { var at = j ? band[Math.floor(R() * band.length)] : best, key = at[0] + ',' + at[1]; if (used[key]) { at = band.filter(function (q) { return !used[q[0] + ',' + q[1]]; })[0] || at; key = at[0] + ',' + at[1]; } used[key] = 1; M.foe(k, at[0], at[1], lv.of > 1 ? { band: k + i } : null); }
        }
      });
    });
  }
  /* would something solid here shut a way? the open places round it must still meet one another without it */
  function pinches(G, x, y) {
    var ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(function (o) { var c = G.at(x + o[0], y + o[1]); return walkable(c) || c === '+' || c === 'L' || c === 'v' || c === '^'; }), runs = 0;
    for (var i = 0; i < 8; i += 2) { if (ring[i] && !(ring[(i + 7) % 8] && ring[(i + 6) % 8])) runs++; }   // each orthogonal way out not joined to the one before it by the corner between them
    return runs > 1;
  }
  /* the wealth laid: the hard lots behind the hard ways first, the plain ones after, whatever is left in sacks by the way */
  function lay(M) {
    var L = M.L, G = M.G, R = M.R, W = G.W, can = M.can, p0 = M.anchors[0].at;
    M.things.forEach(function (t) { if (t.lot === 'hard') t.items = M.lot('hard'); });
    M.things.forEach(function (t) { if (t.lot === 'plain') t.items = M.lot('plain'); });
    M.things.forEach(function (t) { if (!t.items) t.items = []; });
    var left = M.lots.hard.concat(M.lots.plain), looks = L.made.maker === 'wilds' ? ['sack', 'bones', 'sack', 'crate'] : L.made.maker === 'caves' ? ['bones', 'sack', 'urn'] : ['urn', 'coffin', 'crate', 'bones', 'chest'], list = [];
    for (var y = 2; y < G.H - 2; y++) for (var x = 2; x < W - 2; x++) { var c = G.at(x, y), T = D.TILES[c]; if (!can[y * W + x] || G.held[y * W + x] || !walkable(c) || T.door || T.wet || T.bog || T.track || T.planks || T.stairs) continue; var n = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { if (D.TILES[G.at(x + o[0], y + o[1])].solid) n++; }); if (n < 1 || n > 2 || Math.abs(x - p0[0]) + Math.abs(y - p0[1]) < 8 || pinches(G, x, y)) continue; list.push([x, y]); }
    left.forEach(function (lot, i) {
      var best = null, bs = -1; for (var t = 0; t < 16 && list.length; t++) { var q = list[Math.floor(R() * list.length)], d = 99; M.things.forEach(function (z) { d = Math.min(d, Math.abs(z.x - q[0]) + Math.abs(z.y - q[1])); }); d = Math.min(d, 15) + R() * 2; if (d > bs) { bs = d; best = q; } }
      if (best) M.things.push({ look: looks[i % looks.length], x: best[0], y: best[1], items: lot });
      else if (M.things.length) { var into = M.things[Math.floor(R() * M.things.length)]; into.items = into.items.concat(lot); }
    });
    /* the level's key goes to the creature that carries one, or into a plain chest short of the door */
    M.foes.forEach(function (f) { var K = D.FOES[f[0]]; if (K && K.loot && K.loot.length) f[4] = Object.assign({ loot: K.loot.slice() }, f[4] || {}); });
  }

  /* ====================================================================================================
     3 WALK — before anyone plays: from the way in, everything reached, every key before its door, every wheel before its
     water; a map that fails is made again from the next seed, and a maker is told what stands in the way                 */
  function walk(dz) {
    var W = dz.rows[0].length, H = dz.rows.length, stands = {}; dz.things.forEach(function (t) { if (!SOFT[t.look]) stands[t.x + ',' + t.y] = 1; }); (dz.braziers || []).forEach(function (b) { stands[b[0] + ',' + b[1]] = 1; });
    var G = { W: W, H: H, at: function (x, y) { return x < 0 || y < 0 || x >= W || y >= H || stands[x + ',' + y] ? '#' : dz.rows[y].charAt(x); }, inside: function (x, y) { return x >= 0 && y >= 0 && x < W && y < H; } };
    var from = [Math.floor(dz.start[0][0]), Math.floor(dz.start[0][1])], opens = {}, got = {}, why = [], seen, again = true, pair = false, steps = 0;
    var near = function (x, y) { for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) if ((!a || !b) && G.inside(x + a, y + b) && seen[(y + b) * W + x + a]) return true; return false; };
    var wheels = [], need = 0; for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (G.at(x, y) === '&') wheels.push([x, y]); need = wheels.length;
    while (again && steps++ < 12) {
      again = false; seen = flood(G, from, opens);
      dz.things.forEach(function (t) { if (near(t.x, t.y)) t.items.forEach(function (i) { got[i.split(':')[0]] = 1; }); });
      dz.foes.forEach(function (f) { if (near(f[1], f[2])) [].concat((f[4] && f[4].loot) || f[3] || []).forEach(function (i) { if (i) got[String(i).split(':')[0]] = 1; }); });
      var key = Object.keys(got).some(function (k) { var I = D.ITEMS[k]; return I && I.kind === 'key' && (I.of || KEEP) === (dz.level ? dz.level.name : KEEP); });
      if (key && !opens.L) { opens.L = 1; again = true; }
      if (got.rope && got.hook && !opens.H) { opens.H = 1; again = true; }
      if (need && !opens.v && wheels.every(function (w) { return near(w[0], w[1]); })) { opens.v = 1; again = true; }
      if (!opens['^'] && (dz.links || []).some(function (l) { return seen[l.plate[1] * W + l.plate[0]]; })) { opens['^'] = 1; pair = true; again = true; }
      if (!opens.S) { opens.S = 1; again = true; }   // a hidden door is found by searching
    }
    dz.things.forEach(function (t) { if (!near(t.x, t.y)) why.push('the ' + t.look + ' at ' + t.x + ',' + t.y + ' cannot be reached'); });
    dz.foes.forEach(function (f) { var K = D.FOES[f[0]]; if (!(K && (K.way === 'swims' || K.way === 'flies')) && !near(f[1], f[2]) && G.at(f[1], f[2]) !== 'w') why.push('the ' + ((K && K.name) || f[0]) + ' at ' + f[1] + ',' + f[2] + ' stands where nobody comes'); });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if ((G.at(x, y) === '>' || G.at(x, y) === '<' || G.at(x, y) === 'O') && !seen[y * W + x]) why.push('the ' + (G.at(x, y) === '>' ? 'way down' : G.at(x, y) === 'O' ? 'doorstone' : 'way out') + ' cannot be reached');
    if (dz.doors) Object.keys(dz.doors).forEach(function (k) { var a = dz.doors[k].at; if (!flood(G, from, {})[Math.floor(a[1]) * W + Math.floor(a[0])]) why.push('the ' + dz.doors[k].name + ' gate wants a key, a wheel or a rope'); });
    if (need && !opens.v) why.push('a wheel cannot be reached');
    var n = 0; for (var i = 0; i < seen.length; i++) n += seen[i];
    if (n < W * H * 0.14) why.push('only ' + n + ' places can be walked');
    return { ok: !why.length, why: why, open: n, pair: pair, wealth: wealthOf(dz) };
  }
  function wealthOf(dz) { var v = 0; var add = function (s) { var p = String(s).split(':'), I = D.ITEMS[p[0]]; if (I && I.value) v += p[1] ? +p[1] : I.value; }; dz.things.forEach(function (t) { t.items.forEach(add); }); dz.foes.forEach(function (f) { ((f[4] && f[4].loot) || (f[3] ? [f[3]] : [])).forEach(add); }); return v; }

  function waysIn(G) { var out = []; for (var y = 0; y < G.H; y++) for (var x = 0; x < G.W; x++) if (G.at(x, y) === 'O') out.push([x, y]); return out; }
  /* the map whole, as keel's World takes a dungeon: the same level, seed and place give the same map on every phone */
  function make(name, seed, word) {
    var L = LEVELS[name]; if (!L) return null;
    var maker = { wilds: wilds, halls: halls, caves: caves, drawn: drawn }[L.made.maker], gates = gatesOf(L, word), last = null;
    for (var t = 0; t < 24; t++) {
      var W = L.made.W, H = L.made.H;
      if (L.made.maker === 'drawn') { var P = L.pieces.filter(function (p) { return p.name === 'map'; })[0]; if (P) { W = P.W; H = P.H; L.made.W = W; L.made.H = H; } }
      var R = randOf(hashOf(name + '|' + (word || seed) + '|' + t)), M = new Made(L, new Grid(W, H, "'"), R), doors = maker(M, gates);
      if (!M.home && M.anchors[0]) { var h0 = M.anchors[0].at; M.G.set(h0[0], h0[1], '<'); M.home = h0; }
      settle(M, doors); lay(M);
      var s = beside(M.G, M.home), start = [], cand = [];
      for (var y = s[1] - 3; y <= s[1] + 3; y++) for (var x = s[0] - 3; x <= s[0] + 3; x++) if (walkable(M.G.at(x, y)) && !D.TILES[M.G.at(x, y)].stairs && !D.TILES[M.G.at(x, y)].door && !M.things.some(function (q) { return q.x === x && q.y === y; }) && !M.fires.some(function (q) { return q[0] === x && q[1] === y; })) cand.push([x, y, Math.abs(x - s[0]) + Math.abs(y - s[1])]);
      cand.sort(function (a, b) { return a[2] - b[2] || a[1] - b[1] || a[0] - b[0]; }); cand.slice(0, 3).forEach(function (q) { start.push([q[0] + 0.5, q[1] + 0.5]); });
      while (start.length < 3) start.push([s[0] + 0.5, s[1] + 0.5]);
      var roof = null; if (M.G.roof.some(function (v) { return v; })) roof = M.G.roof;
      var dz = { name: L.title, level: L, rows: M.G.g.map(function (r) { return r.join(''); }), start: start, things: M.things.map(function (t2) { return { look: t2.look, x: t2.x, y: t2.y, items: t2.items }; }), braziers: M.fires, foes: M.foes, glows: M.glows, links: M.links, roof: roof, doors: doors, ways: waysIn(M.G), seed: seed, word: word || '', tries: t, set: M.anchors.map(function (a) { return a.piece; }) };
      var w = walk(dz); if (M.bad) { w.ok = false; w.why.push(M.bad); } dz.walk = w; last = dz;
      if (w.ok) return dz;
    }
    return last;   // the maker's own check says why; play goes on with the best there is
  }

  /* A MAKER'S REPORT: what was read, what could not be, a run of maps made and walked (half as friends meet them, half as places of
     its world), and what never turns up in them. The same lines at /games/delve?level=<name>&check and from
     scripts/check-cartridge.mjs, so a maker with an AI and nothing else can see what to put right */
  function report(L, many) {
    var had = LEVELS[L.name], out = [], ok = 0, first = 0, why = {}, lo = Infinity, hi = 0, met = {}, set = {}, found = {}, n = many || 16, i, err = '';
    var names = function (o) { return Object.keys(o); }, per = function (v) { v = v / n; return v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; }, say = function (s) { out.push(s); };
    install(L);
    try {
      for (i = 0; i < n; i++) {
        var dz = make(L.name, 101 + i * 37, i % 2 ? 'x' + (i - 5) + 'y' + (3 - i) : ''); if (!dz) break;
        if (dz.walk.ok) ok++; else dz.walk.why.slice(0, 6).forEach(function (w) { var k = w.replace(/ at \d+,\d+/, ''); why[k] = (why[k] || 0) + 1; });
        if (!dz.tries) first++; lo = Math.min(lo, dz.walk.wealth); hi = Math.max(hi, dz.walk.wealth);
        dz.foes.forEach(function (f) { var k = f[0].split('/').pop(); met[k] = (met[k] || 0) + 1; ((f[4] && f[4].loot) || []).forEach(function (s) { found[s.split(':')[0].split('/').pop()] = 1; }); });
        dz.set.forEach(function (k) { set[k] = (set[k] || 0) + 1; }); dz.things.forEach(function (t) { t.items.forEach(function (s) { found[s.split(':')[0].split('/').pop()] = 1; }); });
      }
    } catch (e) { err = String((e && e.message) || e); }
    if (had) install(had); else delete LEVELS[L.name];
    var kinds = names(L.kinds), never = kinds.filter(function (k) { return !met[k]; }), lone = L.pieces.map(function (p) { return p.name; }).filter(function (k) { return k !== 'map' && !set[k]; }), idle = names(L.things).filter(function (k) { return !found[k]; });
    say(L.title.toUpperCase() + ' · cartridge:' + L.name + ' · ' + L.digest);
    say((L.varies ? 'varies ' + L.varies + ' · ' : '') + L.made.maker + ' ' + L.made.W + ' by ' + L.made.H + (L.stands ? ' · ' + L.stands.side + ' ' + L.stands.of : ' · it stands on no stair: put there, it is found at the doorstones on the moor') + (L.sky ? ' · open to the sky' : '') + (L.hands[0] === 1 && L.hands[1] === 12 ? '' : ' · for ' + (L.hands[0] === L.hands[1] ? '' : L.hands[0] + ' to ') + L.hands[1]) + ' · ' + kinds.length + (kinds.length === 1 ? ' creature, ' : ' creatures, ') + names(L.things).length + (names(L.things).length === 1 ? ' thing, ' : ' things, ') + L.pieces.length + (L.pieces.length === 1 ? ' piece' : ' pieces'));
    if (L.faults.length) { say(L.faults.length + (L.faults.length === 1 ? ' thing' : ' things') + ' it could not read, and plays without:'); L.faults.slice(0, 40).forEach(function (f) { say('  ' + f); }); } else say('Every line read.');
    if (err) say('It broke while a map was being made: ' + err);
    say(ok === n ? n + ' maps made, and every one can be walked end to end' + (first < n ? ' (' + (n - first) + ' of them on a second try or later)' : '') + '.' : (n - ok) + ' of ' + n + ' maps cannot be walked end to end:');
    names(why).sort(function (a, b) { return why[b] - why[a]; }).slice(0, 8).forEach(function (k) { say('  ' + k + ' (' + why[k] + ')'); });
    if (isFinite(lo)) say('Treasure in a map: ' + (lo === hi ? lo : lo + ' to ' + hi) + ' gold' + (hi > 2600 || lo < 300 ? ' (the keep has 915, the moor 1028, the undercroft 1325)' : '') + '.');
    say('Met in a map: ' + (names(met).sort(function (a, b) { return met[b] - met[a]; }).map(function (k) { return k + ' ' + per(met[k]); }).join(', ') || 'nobody') + '.');
    if (never.length) say('Never met: ' + never.join(', ') + " (say where it lives, 'lives open 2', or stand it in a piece).");
    if (lone.length) say('Never set down: ' + lone.join(', ') + ' (too large for the land, perhaps).');
    if (idle.length) say('Never found: ' + idle.join(', ') + ' (name it in the wealth, or let a creature carry it).');
    return { ok: !err && ok >= n * 0.75, clean: !err && ok === n && !L.faults.length, lines: out };
  }

  return { LEVELS: LEVELS, KEEP: KEEP, read: read, variesOf: variesOf, weave: weave, report: report, hands: hands, handsSaid: handsSaid, add: add, install: install, make: make, walk: walk, wealthOf: wealthOf, digestOf: digestOf, hashOf: hashOf, randOf: randOf, noise: noise, spot: spot, TILES: TILES, LOOKS: LOOKS, SOFT: SOFT, SHOTS: SHOTS, PLANS: PLANS, walkable: walkable, clampN: clampN };
})(DATA, World);

/* ======================================================================================================
   4 LIVE — keel's World taught what a level may hold. His own functions run first or underneath, and a world with no level
   (his keep) and his own four creatures never leave them: every branch here asks for a level or for a creature with a 'way'. */
(function (D, World, LV) {
  'use strict';
  var P = World.prototype, U = World.util, TAU = U.TAU, clamp = U.clamp, angDiff = U.angDiff, dist = U.dist, was = {};
  ['build', 'step', 'passable', 'solidAt', 'integrate', 'tileCollide', 'separate', 'visible', 'litAt', 'lightSources', 'computeLight', 'castVision', 'opaque', 'setTile', 'noise', 'heroTick', 'heroCtrl', 'heroStrike', 'aimAssist', 'nearestFoe', 'threatOn', 'supportTarget', 'cmdDefend', 'cmdFlick', 'cmdAttack', 'interact', 'busyDone', 'doorAction', 'carries', 'item', 'use', 'take', 'foeTick', 'wakeCheck', 'wake', 'foePerceive', 'applyHit', 'kill', 'lightsTick', 'draughts'].forEach(function (k) { was[k] = P[k]; });
  var kindOf = function (f) { return D.FOES[f.kind]; };
  var own = function (f) { var K = D.FOES[f.kind]; return K && K.way ? K : null; };
  LV.own = own;

  /* ---------- a level's world made ---------- */
  P.build = function (party) {
    var dz = this.dz, self = this, L = dz.level || null;
    this.level = L; this.hurls = []; this.roof = dz.roof || null; this.sky0 = 0; this.wheels = []; this.drain = null; this.drained = false; this.gateT = 0;
    if (L) { this.op = new Uint8Array(this.W * this.H); this.opV = 1; for (var y = 0; y < this.H; y++) for (var x = 0; x < this.W; x++) this.op[y * this.W + x] = D.TILES[this.g[y][x]].opaque ? 1 : 0; }
    was.build.call(this, party);
    if (!L) return;
    dz.things.forEach(function (t) { if (LV.SOFT[t.look]) self.block[t.y * self.W + t.x] = 0; });
    dz.foes.forEach(function (d, i) {   // what each brings, whom it stands with, and whether it is up already
      var f = self.foes[i], K = own(f), op = d[4] || {}; if (!K) return;
      f.loot = (op.loot || []).slice(); f.band = op.band || op.site || ''; f.mass = K.big ? 4 : f.r < 0.25 ? 0.5 : 1;
      var ai = f.ai; ai.hx = f.x; ai.hy = f.y; ai.far = true; ai.mode = ''; ai.modeT = 0; ai.pat = 1 + self.rand() * 2; ai.turn = self.rand() < 0.5 ? 1 : -1; ai.roamT = self.rand() * 3; ai.shotT = self.rand() * 1.5; ai.tollT = 3; ai.throwT = 2; ai.idle = 0;
      f.hid = !!K.tr.hides || K.way === 'swims' || K.tr.only === 'night'; f.up = K.way === 'flies' || K.way === 'drifts';
      if (K.tr.roams || K.tr.watches || K.way === 'swims') ai.s = 'hunt';
    });
    this.computeLight(false);
  };

  /* ---------- who may go where: a walker, a beast that opens no door, a swimmer, a wader, a flyer ---------- */
  function whoOf(f) {
    var K = own(f); if (!K) return f.kind === 'rat' ? 'rat' : 'foe';
    return K.way === 'swims' ? 'swim' : K.way === 'flies' || K.way === 'drifts' ? 'fly' : K.tr.home === 'wet' ? (K.look.plan === 'man' ? 'wade' : 'wadebeast') : K.look.plan === 'man' ? 'foe' : 'rat';
  }
  LV.whoOf = whoOf;
  function airy(w, x, y, T) { return w.level && w.level.sky ? x > 1 && y > 1 && x < w.W - 2 && y < w.H - 2 && !(w.roof && w.roof[y * w.W + x]) : !T.wall && !T.secret && !T.sconce && !(T.door && !T.open); }
  P.passable = function (x, y, who) {
    if (who === 'swim' || who === 'fly' || who === 'wade' || who === 'wadebeast') {
      if (x < 0 || y < 0 || x >= this.W || y >= this.H) return false;
      var T = this.tile(x, y);
      if (who === 'fly') return airy(this, x, y, T);
      if (this.block[y * this.W + x]) return false;
      if (who === 'swim') return !!T.wet;
      if (T.deep) return true;
      return was.passable.call(this, x, y, who === 'wade' ? 'foe' : 'rat');
    }
    return was.passable.call(this, x, y, who);
  };
  P.solidAt = function (x, y, who) {
    if (who === 'swim' || who === 'fly' || who === 'wade' || who === 'wadebeast') {
      if (x < 0 || y < 0 || x >= this.W || y >= this.H) return true;
      var T = this.tile(x, y);
      if (who === 'fly') return !airy(this, x, y, T);
      if (this.block[y * this.W + x]) return true;
      if (who === 'swim') return !T.wet;
      return T.deep ? false : !!T.solid;
    }
    return was.solidAt.call(this, x, y, who);
  };
  P.integrate = function (b, dt, who) {
    var K = b.side === 'foe' ? own(b) : null; if (!K) return was.integrate.call(this, b, dt, who);
    who = whoOf(b);
    if (who === 'fly' || who === 'swim') { var k = Math.min(1, (who === 'fly' ? 7 : 9) * dt); if (!b.forced) { b.vx += (b.dvx - b.vx) * k; b.vy += (b.dvy - b.vy) * k; } b.x += b.vx * dt; b.y += b.vy * dt; this.tileCollide(b, who); return; }
    return was.integrate.call(this, b, dt, who === 'wade' ? 'foe' : who === 'wadebeast' ? 'rat' : who);
  };
  P.tileCollide = function (b, who) { return was.tileCollide.call(this, b, b.side === 'foe' && own(b) ? whoOf(b) : who); };
  /* a few of keel's functions look over every foe; those that cannot be touched or met just now are held out of their sight */
  var beyond = function (f) { return !f.dead && (f.hid || f.up || (f.ai && f.ai.on)); };
  function without(w, test, fn) {
    var put = []; for (var i = 0; i < w.foes.length; i++) { var f = w.foes[i]; if (!f.dead && test(f)) { f.dead = true; put.push(f); } }
    try { return fn(); } finally { for (i = 0; i < put.length; i++) put[i].dead = false; }
  }
  P.separate = function () { var self = this; if (!this.level) return was.separate.call(this); return without(this, beyond, function () { return was.separate.call(self); }); };
  P.heroStrike = function (h, a) { var self = this; if (!this.level) return was.heroStrike.call(this, h, a); return without(this, function (f) { return f.up || (f.hid && !(own(f) || { tr: {} }).tr.hides); }, function () { return was.heroStrike.call(self, h, a); }); };
  LV.untouched = function (f) { return !!(f.up || f.hid); };   // for a blow asked across phones (delve-together.js bodies)
  P.nearestFoe = function (h, R, awake) { var self = this; if (!this.level) return was.nearestFoe.call(this, h, R, awake); return without(this, function (f) { return f.hid || (f.up && h.weapon !== 'bow' && h.cls !== 'mage'); }, function () { return was.nearestFoe.call(self, h, R, awake); }); };
  P.threatOn = function (h) { var self = this; if (!this.level) return was.threatOn.call(this, h); return without(this, function (f) { return f.hid; }, function () { return was.threatOn.call(self, h); }); };
  P.supportTarget = function (h) { var self = this; if (!this.level) return was.supportTarget.call(this, h); return without(this, function (f) { return f.hid; }, function () { return was.supportTarget.call(self, h); }); };

  /* ---------- seeing: cover, water, a stone that is not a stone ---------- */
  P.visible = function (f) {
    if (f.hid && !f.dead) {
      var K = own(f); if (!K || K.tr.hides !== 'cover') return false;
      for (var i = 0; i < this.heroes.length; i++) { var h = this.heroes[i]; if (!h.dead && !h.out && dist(h, f) < 2.2) return was.visible.call(this, f); }
      return false;
    }
    return was.visible.call(this, f);
  };
  P.litAt = function (x, y) {   // whoever stands in tall growth is not seen from far, unless a flame gives them away after dark
    var v = was.litAt.call(this, x, y);
    if (!this.level || v <= 0.2) return v;
    if (this.tile(Math.floor(x), Math.floor(y)).cover && (v <= this.hour().see + 0.02)) return 0.2;
    return v;
  };

  /* what stops sight, kept as bytes: open country is looked across every frame, and far. A hero who has not moved, with no
     tile changed, sees what they saw */
  P.opaque = function (x, y) { if (!this.op) return was.opaque.call(this, x, y); return x < 0 || y < 0 || x >= this.W || y >= this.H || this.op[y * this.W + x] === 1; };
  P.setTile = function (x, y, c) { was.setTile.call(this, x, y, c); if (this.op) { var o = D.TILES[c].opaque ? 1 : 0, k = y * this.W + x; if (this.op[k] !== o) { this.op[k] = o; this.opV++; } } };
  var RAYS = {};
  P.castVision = function (h, R) {
    if (!this.op) return was.castVision.call(this, h, R);
    var W = this.W, H = this.H, N = W * H, op = this.op, vis = this.vis, v = h.sees, i, k;
    if (!v || v.n !== N) v = h.sees = { n: N, m: new Uint8Array(N), x: -9, y: -9, ver: 0, R: 0, poly: null };
    if (Math.abs(v.x - h.x) > 0.012 || Math.abs(v.y - h.y) > 0.012 || v.ver !== this.opV || v.R !== R) {
      var n = Math.ceil(R * TAU * 2.6), T = RAYS[n], m = v.m, ox = h.x, oy = h.y, cx0 = Math.floor(ox), cy0 = Math.floor(oy), pts = new Float32Array(n * 2), p = 0;
      if (!T) { T = RAYS[n] = new Float64Array(n * 2); for (i = 0; i < n; i++) { T[i * 2] = Math.cos(TAU * i / n); T[i * 2 + 1] = Math.sin(TAU * i / n); } }
      m.fill(0);
      for (i = 0; i < n; i++) {
        var dx = T[i * 2], dy = T[i * 2 + 1], cx = cx0, cy = cy0, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, tdx = dx !== 0 ? Math.abs(1 / dx) : 1e9, tdy = dy !== 0 ? Math.abs(1 / dy) : 1e9, tx = dx > 0 ? (cx + 1 - ox) * tdx : (ox - cx) * tdx, ty = dy > 0 ? (cy + 1 - oy) * tdy : (oy - cy) * tdy, t = 0, d = R;
        if (cx >= 0 && cy >= 0 && cx < W && cy < H) m[cy * W + cx] = 1;
        for (;;) { if (tx < ty) { t = tx; tx += tdx; cx += sx; } else { t = ty; ty += tdy; cy += sy; } if (t >= R) break; if (cx < 0 || cy < 0 || cx >= W || cy >= H) { d = t; break; } k = cy * W + cx; m[k] = 1; if (op[k]) { d = t; break; } }
        var de = d < R ? Math.min(R, d + 0.42) : d; pts[p++] = ox + dx * de; pts[p++] = oy + dy * de;
      }
      v.x = h.x; v.y = h.y; v.ver = this.opV; v.R = R; v.poly = { x: ox, y: oy, R: R, k: 'vision', pts: pts };
    }
    for (i = 0; i < N; i++) if (v.m[i]) vis[i] = 1;
    return v.poly;
  };

  /* ---------- the sky: day, dusk, night and dawn by the world's own clock ---------- */
  P.hour = function () {
    var S = this.level && this.level.sky; if (!S) return { k: 'under', see: 0, look: 0, p: 0 };
    var T = S.day + S.dusk + S.night + S.dawn, t = ((this.t + this.sky0) % T + T) % T, NS = 0.07, NL = 0.3, p;
    if (t < S.day) return { k: 'day', see: 1, look: 1, p: t / S.day }; t -= S.day;
    if (t < S.dusk) { p = t / S.dusk; return { k: 'dusk', see: 1 + (NS - 1) * p, look: 1 + (NL - 1) * p, p: p }; } t -= S.dusk;
    if (t < S.night) return { k: 'night', see: NS, look: NL, p: t / S.night }; p = (t - S.night) / (S.dawn || 1);
    return { k: 'dawn', see: NS + (1 - NS) * p, look: NL + (1 - NL) * p, p: p };
  };
  P.dark = function () { var h = this.hour(); return h.k === 'night' || h.k === 'under' || (h.k === 'dusk' && h.p > 0.6) || (h.k === 'dawn' && h.p < 0.4); };
  P.lightSources = function () {
    var out = was.lightSources.call(this); if (!this.level) return out;
    var self = this, hs = this.heroes.filter(function (h) { return !h.dead && !h.out; }), near = function (x, y, R) { for (var i = 0; i < hs.length; i++) if (Math.abs(hs[i].x - x) < 18 + R && Math.abs(hs[i].y - y) < 18 + R) return true; return false; };
    out = out.filter(function (s) { return near(s.x, s.y, s.R); });
    (this.dz.glows || []).forEach(function (g, i) { if (near(g[0], g[1], 4)) out.push({ x: g[0] + 0.5, y: g[1] + 0.5, R: 3.3 * self.flick(g[0] * 3 + i, 0.05), I: 0.6, k: 'glow', c: self.level.look.glow }); });
    (this.dz.ways || []).forEach(function (g, i) { var n = LV.wayNames(self, g[0], g[1]); if (n.length && near(g[0], g[1], 4)) out.push({ x: g[0] + 0.5, y: g[1] + 0.5, R: 3.4 * self.flick(g[0] * 3 + i, 0.05), I: 0.92, k: 'glow', c: LV.hue(n[0]) }); });
    this.foes.forEach(function (f) { var K = own(f); if (K && K.tr.glows && !f.dead && !f.hid && near(f.x, f.y, 4)) out.push({ x: f.x, y: f.y, R: K.tr.glows.R * self.flick(f.r * 90, 0.08), I: 0.62, k: 'glow', c: K.tr.glows.c }); });
    return out;
  };
  P.computeLight = function (want) {
    if (!this.level) return was.computeLight.call(this, want);
    var lit = this.lit, seen = this.seen, vis = this.vis, nite = this.nite, ex = this.explored, fresh = this.fresh, self = this, i, polys = [], views = [], srcs = this.lightSources(), hour = this.hour(), roof = this.roof, far = this.level.sky ? 18 : 16;
    lit.fill(0); vis.fill(0); nite.fill(0);
    for (i = 0; i < srcs.length; i++) { var poly = this.castLight(srcs[i], lit); poly.c = srcs[i].c; if (want) polys.push(poly); }
    if (hour.see > 0) for (i = 0; i < lit.length; i++) if (lit[i] < hour.see && !(roof && roof[i])) lit[i] = hour.see;
    this.heroes.forEach(function (h) { if (h.dead || h.out) return; var v = self.castVision(h, far); if (want) views.push(v); var nv = self.castLight({ x: h.x, y: h.y, R: D.LIGHTS.night.R, I: D.LIGHTS.night.I, k: 'night' }, nite); if (want) polys.push(nv); });
    for (i = 0; i < seen.length; i++) { var lv = vis[i] ? (lit[i] > nite[i] ? lit[i] : nite[i]) : 0; seen[i] = lv; if (lv > 0.04 && !ex[i]) { ex[i] = 1; fresh.push(i); } }
    this.views = views;
    return polys;
  };

  /* ---------- the ground underfoot ---------- */
  P.paceAt = function (b) {
    var T = this.tile(Math.floor(b.x), Math.floor(b.y)), k = T.pace || 1;
    if (k === 1 || b.side !== 'foe') return k;
    var K = own(b); if (!K) return k;
    return K.way === 'swims' || K.way === 'flies' || K.way === 'drifts' || (K.tr.home === 'wet' && T.wet) || (K.tr.home === 'bog' && T.bog) || T.cover ? 1 : k;
  };
  P.heroCtrl = function (h, dt) {
    if (h.ctrl.m === 'interact' && !h.ctrl.tgt) h.ctrl = { m: 'idle' };   // an order drawn from another phone's world carries no target
    was.heroCtrl.call(this, h, dt);
    if (!this.level) return;
    if (h.heldT > 0) { h.dvx = h.dvy = 0; if (h.forced) { h.vx *= 0.2; h.vy *= 0.2; } return; }
    if (h.forced) return;
    var k = this.paceAt(h); if (k !== 1) { h.dvx *= k; h.dvy *= k; }
  };
  P.heroTick = function (h, dt) {
    if (this.level) {
      if (h.heldT > 0) { h.heldT -= dt; var b = this.byId(h.heldBy); if (!b || b.dead || (b.act && b.act.k === 'stagger')) h.heldT = 0; }
      var T = this.tile(Math.floor(h.x), Math.floor(h.y)); h.cov = !!T.cover && !h.light;
      if (T.wet && !h.down && !h.out && !h.dead) { h.wadeT = (h.wadeT || 0) - dt * Math.hypot(h.vx, h.vy); if (h.wadeT <= 0) { h.wadeT = 1.5; this.noise(h.x, h.y, 2.6); this.snd('wade', h.x, h.y); } }
    }
    was.heroTick.call(this, h, dt);
  };
  function shake(w, h) {   // held fast, or something hanging on: a guard, a dodge, a ward or a lunge shakes it off
    if (h.heldT > 0) { h.heldT -= h.cls === 'rogue' ? 9 : 0.5; if (h.heldT <= 0) w.word(h.x, h.y - 0.6, 'Free', '#8fe39a'); }
    w.foes.forEach(function (f) { if (!f.dead && f.ai.on === h.id) { f.ai.on = null; var a = w.rand() * TAU; f.x = h.x + Math.cos(a) * 0.7; f.y = h.y + Math.sin(a) * 0.7; w.tileCollide(f, 'swim'); f.act = { k: 'stagger', t: 0, dur: 0.9 }; f.hid = false; w.word(h.x, h.y - 0.6, 'Shaken off', '#8fe39a'); } });
  }
  P.cmdDefend = function (id, hold) { var h = this.hero(id); was.cmdDefend.call(this, id, hold); if (this.level && this.standing(h)) shake(this, h); };
  P.cmdFlick = function (id, dx, dy) { var h = this.hero(id); if (this.level && this.standing(h) && h.weapon !== 'bow') shake(this, h); was.cmdFlick.call(this, id, dx, dy); };
  P.lightsTick = function (dt) {
    was.lightsTick.call(this, dt); if (!this.level) return;
    var self = this;   // a light set down in water goes out and lies there
    this.flights = this.flights.filter(function (f) { if (!self.tile(Math.floor(f.x), Math.floor(f.y)).wet) return true; self.snd('douse', f.x, f.y); self.conts.push({ id: self.nextId++, look: 'pile', x: Math.floor(f.x), y: Math.floor(f.y), items: [f.item], opened: true }); return false; });
  };

  /* ---------- what a level's things do ---------- */
  P.carries = function (h, k) {
    var it = was.carries.call(this, h, k);
    if (k === 'key') { if (it && this.level) it = null; if (!it && this.level) for (var i = 0; i < h.bag.length; i++) { var I = D.ITEMS[h.bag[i].k]; if (I.kind === 'key' && I.of === this.level.name) return h.bag[i]; } return it; }
    if (k === 'draught' && !it) for (var j = 0; j < h.bag.length; j++) if ((D.ITEMS[h.bag[j].k].heal || 0) >= 6) return h.bag[j];
    return it;
  };
  P.use = function (h, it) {
    var I = D.ITEMS[it.k]; if (!I.of || I.kind !== 'potion') return was.use.call(this, h, it);
    var good = I.sick || (I.heal && h.hp < h.hpMax) || (I.sta && h.sta < h.staMax) || (I.mana && h.manaMax && h.mana < h.manaMax);
    if (!good) return I.food ? 'Not hungry.' : I.heal ? 'Not hurt.' : 'Not needed now.';
    if (I.heal) h.hp = Math.min(h.hpMax, h.hp + I.heal); if (I.sta) h.sta = Math.min(h.staMax, h.sta + I.sta); if (I.mana && h.manaMax) h.mana = Math.min(h.manaMax, h.mana + I.mana);
    if (I.sick) { var n = Math.min(I.sick, h.hp - 1); h.hp -= n; h.slowT = Math.max(h.slowT, 3); h.flash = 0.16; this.num(h.x, h.y - h.r, n, '#ff7a6a'); this.word(h.x, h.y - 0.7, 'That was bad', '#b8e06a'); }   // bad food: it hurts and it slows, and never kills
    this.removeItem(h.bag, it); this.snd(I.food ? 'rummage' : 'drink'); return null;
  };
  P.item = function (spec) { var it = was.item.call(this, spec), I = D.ITEMS[it.k], v = spec.split(':')[1]; if (I && I.of && it.value == null && (v || I.value)) it.value = v ? +v : I.value; return it; };   // what is eaten may be worth something too
  P.take = function (h, c, it) { var r = was.take.call(this, h, c, it); if (r && this.level && D.ITEMS[it.k].kind === 'key' && D.ITEMS[it.k].of) this.msg('The ' + h.name.toLowerCase() + ' takes the ' + D.ITEMS[it.k].name.toLowerCase() + '.'); return r; };
  P.doorAction = function (id, x, y, how) {
    if (how !== 'key' || !this.level) return was.doorAction.call(this, id, x, y, how);
    var h = this.hero(id); if (!this.standing(h) || this.ch(x, y) !== 'L') return;
    this.openDoor(x, y, true); this.snd('unlock', x + 0.5, y + 0.5); this.msg('The key turns, and the door swings open.');
  };
  var SAY = { Y: 'A tree. Good cover from a stone or an arrow.', '*': 'Thorns. You can see through, and shoot through, and not walk through.', I: 'A stone, standing. Cold to the hand.', '-': 'A low wall. An arrow goes over it.', A: 'A tent, patched and smoky.', '^': 'A portcullis. There is a plate in the floor somewhere that lifts it.', n: 'The portcullis is up while someone stands on the plate.' };
  P.interact = function (h, t) {
    var x = t.x, y = t.y, L = this.level, ch = t.o === 'tile' ? this.ch(x, y) : '', T = t.o === 'tile' ? this.tile(x, y) : {}, n = this.ev.length, self = this;
    if (ch === '<' || ch === '>') {   // the stairs: out with what one carries, or on to the level that stands there
      var here = L ? L.name : LV.KEEP, on = this.cup ? [] : LV.leads(here, ch === '<' ? 'up' : 'down'), opts = on.map(function (n2) { return { k: 'to:' + n2, label: (ch === '<' ? 'Up: ' : 'Down: ') + LV.titleOf(n2) }; });
      if (ch === '<') { was.interact.call(this, h, t); var e = this.ev[this.ev.length - 1]; if (e && e.kind === 'leave') { e.x = x; e.y = y; if (L && L.words.home) e.opts[0].label = L.words.home + ', with what we carry'; e.opts = [e.opts[0]].concat(opts, e.opts.slice(1)); if (L && L.sky) e.title = 'The way home'; } return; }
      if (!on.length) { this.msg(this.cup ? 'Not in a cup: only what you carry out by the way you came counts.' : 'The stairs go down, and stop. The level below is not dug yet.'); return; }
      this.ev.push({ t: 'choose', kind: 'stair', hero: h.id, x: x, y: y, title: 'The stairs go down', opts: opts.concat([{ k: 'stay', label: 'Not yet' }]) });
      return;
    }
    if (!L) return was.interact.call(this, h, t);
    if (ch === 'O') {   // a doorstone: the place behind it, or, at the last of the ring, all those there is no stone of their own for
      var to = this.cup ? [] : LV.wayNames(this, x, y); if (!to.length) { this.msg(this.cup ? 'Not in a cup: only what you carry out by the way you came counts.' : 'This doorstone is dark. Nobody has made a place for it yet.'); return; }
      this.ev.push({ t: 'choose', kind: 'way', hero: h.id, x: x, y: y, to: to, title: to.length === 1 ? LV.titleOf(to[0]) : 'More places', opts: to.map(function (n2) { return { k: 'to:' + n2, label: to.length === 1 ? 'Go in' : LV.titleOf(n2) }; }) });
      return;
    }
    if (T.wheel) { if (T.turned) { this.msg('It is turned as far as it goes.'); return; } h.act = { k: 'busy', t: 0, dur: 1.4, what: 'wheel', x: x, y: y }; this.snd('grapple', x + 0.5, y + 0.5); return; }
    if (T.deep) { this.msg(T.drains && L.words.deep ? L.words.deep : 'Deep water.'); return; }
    if (ch === '^') {   // whoever is shut in behind a gate finds the chain on that side, so nobody waits for good on a friend who has gone
      var lk = (this.dz.links || []).filter(function (l) { return l.gates.some(function (g) { return g[0] === x && g[1] === y; }); })[0];
      if (lk && !this.findPath(Math.floor(h.x), Math.floor(h.y), lk.plate[0], lk.plate[1], 'hero', false)) { lk.hand = this.t + 5; this.msg('A chain on this side lifts it, for a moment.'); this.plates(); return; }
    }
    if (SAY[ch]) { this.msg(SAY[ch]); return; }
    was.interact.call(this, h, t);
    for (var i = n; i < this.ev.length; i++) { var v = this.ev[i]; if (v.kind === 'lock') v.opts.forEach(function (o) { if (o.k === 'key') { var who = self.heroes.filter(function (o2) { return self.carries(o2, 'key'); })[0], it = who && self.carries(who, 'key'); o.label = 'Use the ' + (it ? D.ITEMS[it.k].name.toLowerCase() : 'key'); } }); if (v.t === 'msg' && /iron key/.test(v.s)) v.s = v.s.replace(/the iron key/g, 'the key'); }
  };
  P.busyDone = function (h, a) {
    if (a.what !== 'wheel') return was.busyDone.call(this, h, a);
    if (this.ch(a.x, a.y) !== '&') return;
    var W = this.level.words, sl = this.level.works.sluice || [1, 0], all = this.dz.rows.join('').split('&').length - 1;
    this.setTile(a.x, a.y, '$'); this.snd('wheel', a.x + 0.5, a.y + 0.5); this.noise(a.x + 0.5, a.y + 0.5, 7); this.wheels.push({ x: a.x, y: a.y, t: +sl[1] || 1e9 });
    if (this.wheels.length >= all) { this.wheels.forEach(function (w) { w.t = 1e9; }); this.msg(W.drains || 'The sluice opens, and the water goes down.'); this.snd('sluice', a.x, a.y); this.openSluice(a.x, a.y); }
    else this.msg((W.wheel || 'The wheel grinds round.') + (sl[1] ? ' It is running back already.' : ''));
  };
  P.openSluice = function (x, y) { var list = []; for (var j = 0; j < this.H; j++) for (var i = 0; i < this.W; i++) if (this.g[j][i] === 'v') list.push([i, j, (i - x) * (i - x) + (j - y) * (j - y)]); list.sort(function (a, b) { return a[2] - b[2] || a[1] - b[1] || a[0] - b[0]; }); this.drain = { list: list, at: 0, per: Math.max(1, list.length / 240) }; };

  /* ---------- each step, after keel's ---------- */
  P.step = function (dt) {
    if (this.over) return;
    was.step.call(this, dt);
    if (!this.level || this.over) return;
    var self = this, i, h = this.hour().k;
    if (this.saidHour && h !== this.saidHour && this.level.words[h]) this.msg(this.level.words[h]);
    this.saidHour = h;
    this.hurlsTick(dt); this.pressed();
    if (this.drain) { var n = Math.min(this.drain.list.length, Math.floor(this.drain.at + this.drain.per)); for (i = Math.floor(this.drain.at); i < n; i++) { var q = this.drain.list[i]; if (this.g[q[1]][q[0]] === 'v') this.setTile(q[0], q[1], '~'); } this.drain.at += this.drain.per; if (n >= this.drain.list.length) { this.drain = null; this.drained = true; } }
    if (this.wheels.length && !this.drain && !this.drained) this.wheels = this.wheels.filter(function (w) { w.t -= dt; if (w.t > 0) return true; self.setTile(w.x, w.y, '&'); self.snd('clank', w.x + 0.5, w.y + 0.5); self.msg(self.level.words.slips || 'A wheel runs back.'); return false; });
    this.gateT -= dt;
    if (this.dz.links && this.dz.links.length && this.gateT <= 0) { this.gateT = 0.1; this.plates(); }
  };
  P.pressed = function () {   // someone pressed against a shut door by whoever comes behind them opens it, so a party in a narrow passage never jams at one
    for (var i = 0; i < this.heroes.length; i++) {
      var a = this.heroes[i]; if (!this.standing(a) || Math.hypot(a.dvx, a.dvy) > 0.4) continue;
      for (var k = 0; k < 4; k++) {
        var dx = [1, -1, 0, 0][k], dy = [0, 0, 1, -1][k], x = Math.floor(a.x + dx * (a.r + 0.12)), y = Math.floor(a.y + dy * (a.r + 0.12)); if (this.ch(x, y) !== '+') continue;
        for (var j = 0; j < this.heroes.length; j++) { var b = this.heroes[j]; if (b !== a && this.standing(b) && dist(a, b) < a.r + b.r + 0.12 && b.dvx * dx + b.dvy * dy > 0.5 && (a.x - b.x) * dx + (a.y - b.y) * dy > 0.2) { this.openDoor(x, y); break; } }
      }
    }
  };
  P.plates = function () {
    var self = this, up = {}; this.dz.links.forEach(function (l) { var on = self.heroes.some(function (h) { return self.standing(h) && Math.floor(h.x) === l.plate[0] && Math.floor(h.y) === l.plate[1]; }) || l.hand > self.t; l.gates.forEach(function (g) { up[g] = up[g] || on; }); });
    Object.keys(up).forEach(function (k) {
      var g = k.split(',').map(Number), c = self.ch(g[0], g[1]);
      if (up[k] && c === '^') { self.setTile(g[0], g[1], 'n'); self.snd('portcullis', g[0] + 0.5, g[1] + 0.5); self.noise(g[0] + 0.5, g[1] + 0.5, 6); }
      else if (!up[k] && c === 'n' && !self.heroes.concat(self.foes).some(function (b) { return !b.dead && !b.out && Math.abs(b.x - g[0] - 0.5) < 0.5 + b.r && Math.abs(b.y - g[1] - 0.5) < 0.5 + b.r; })) { self.setTile(g[0], g[1], '^'); self.snd('clank', g[0] + 0.5, g[1] + 0.5); }
    });
  };

  /* ---------- what a creature throws: over low walls, stopped by stone and tree, meeting whoever is in its way ---------- */
  P.hurl = function (f, o) { this.hurls.push(Object.assign({ by: f.id, x: f.x + Math.cos(o.a || 0) * (f.r + 0.12), y: f.y + Math.sin(o.a || 0) * (f.r + 0.12) }, o)); };
  P.hurlsTick = function (dt) {
    var self = this;
    this.hurls = this.hurls.filter(function (s) {
      var i, b, f = self.byId(s.by), K = f && own(f);
      if (s.T) {   // lobbed: it lands where it was thrown, and whoever is still there is under it
        s.t += dt; var p = Math.min(1, s.t / s.T); s.x = s.x0 + (s.x1 - s.x0) * p; s.y = s.y0 + (s.y1 - s.y0) * p;
        if (p < 1) return true;
        self.snd('crash', s.x, s.y); self.noise(s.x, s.y, 6); self.fx('burst', { x: s.x, y: s.y, r: s.r, c: '#c9bfa8' });
        for (i = 0; i < self.heroes.length; i++) { b = self.heroes[i]; if (self.standing(b) && Math.hypot(b.x - s.x, b.y - s.y) < s.r + b.r * 0.5) self.applyHit({ side: 'foe', id: s.by, x: s.x, y: s.y, atk: { kb: 0.5 } }, b, { dmg: s.dmg }, { ranged: true, from: Math.atan2(s.y - b.y, s.x - b.x) }); }
        for (i = 0; i < self.foes.length; i++) { b = self.foes[i]; if (!b.dead && b.id !== s.by && !beyond(b) && Math.hypot(b.x - s.x, b.y - s.y) < s.r + b.r * 0.5) self.bruise(b, s.dmg[0]); }
        return false;
      }
      var sdt = dt / 3;
      for (var k = 0; k < 3; k++) {
        var nx = s.x + s.vx * sdt, ny = s.y + s.vy * sdt;
        if (self.opaque(Math.floor(nx), Math.floor(ny))) { self.fx(s.k === 'globe' ? 'fizz' : 'thud', { x: s.x, y: s.y }); self.snd(s.k === 'globe' ? 'splash' : 'thud', s.x, s.y); return false; }
        s.x = nx; s.y = ny;
        for (i = 0; i < self.heroes.length; i++) { b = self.heroes[i]; if (!self.standing(b) || Math.hypot(b.x - s.x, b.y - s.y) > b.r + (s.k === 'globe' ? 0.16 : 0.09)) continue; var n = self.applyHit({ side: 'foe', id: s.by, x: s.x - s.vx * 0.02, y: s.y - s.vy * 0.02, atk: { kb: 0.1 } }, b, { dmg: s.dmg }, { ranged: true, from: Math.atan2(-s.vy, -s.vx) }); if (n > 0 && K) self.afflict(b, f, K); self.fx(s.k === 'globe' ? 'fizz' : 'thud', { x: s.x, y: s.y }); if (s.k === 'globe') self.snd('splash', s.x, s.y); return false; }
        for (i = 0; i < self.foes.length; i++) { b = self.foes[i]; if (b.dead || b.id === s.by || beyond(b) || Math.hypot(b.x - s.x, b.y - s.y) > b.r + 0.05) continue; self.bruise(b, s.dmg[0]); self.fx('thud', { x: s.x, y: s.y }); return false; }
        s.life -= sdt; if (s.life <= 0) { self.fx(s.k === 'globe' ? 'fizz' : 'thud', { x: s.x, y: s.y }); return false; }
      }
      return true;
    });
  };
  /* one creature hurt by another's shot or rush: it is hurt, and it wakes, and it does not take it up with them */
  P.bruise = function (b, n) { b.hp -= n; b.flash = 0.16; this.fx('hit', { x: b.x, y: b.y, a: 0, c: '#c33' }); this.num(b.x, b.y - b.r, n, '#fff'); if (b.ai.s === 'sleep') this.wake(b); if (b.hp <= 0) this.kill(b, null); };

  /* ---------- what a creature's touch does besides hurting ---------- */
  P.afflict = function (h, f, K) {
    var t = K.tr, self = this;
    if (h.down || h.dead || h.out) return;
    if (t.holds && !(h.heldT > 0)) { h.heldT = t.holds; h.heldBy = f.id; this.word(h.x, h.y - 0.7, 'Held', '#9fd3c8'); }
    if (t.chills) { h.slowT = Math.max(h.slowT, t.chills); this.word(h.x, h.y - 0.7, K.look.plan === 'eel' ? 'Venom' : 'Cold', '#9fc6ff'); }
    if (t.douses && h.light) { this.stowLight(h); this.word(h.x, h.y - 0.9, 'Put out', '#9fd3ff'); }
    if (t.drains) { h.sta = Math.max(0, h.sta - t.drains); h.staT = 0.6; if (h.manaMax) h.mana = Math.max(0, h.mana - t.drains / 9); }
    if (t.steals && !f.has) {
      var best = null; h.bag.forEach(function (it) { if (it.value && (!best || it.value < best.value)) best = it; });
      if (best) { this.removeItem(h.bag, best); f.has = best; f.ai.mode = 'away'; f.ai.modeT = 12; this.word(h.x, h.y - 0.7, 'Stolen!', '#ffcf5a'); this.msg('The ' + K.name.toLowerCase() + ' has the ' + D.ITEMS[best.k].name.toLowerCase() + '. It will take it home.'); }
    }
    if (t.latches && !f.ai.on) { f.ai.on = h.id; f.ai.onT = 0; f.act = null; this.word(h.x, h.y - 0.7, 'It has hold of you', '#e0a0a8'); }
  };
  P.applyHit = function (att, def, w, o) {
    var K = def.side === 'foe' ? own(def) : null, n, x, y;
    if (!K) {
      n = was.applyHit.call(this, att, def, w, o);
      if (n > 0 && att && att.kind && def.side === 'hero') { var A = own(att); if (A && !(def.act && def.act.k === 'guard' && def.off === 'shield')) this.afflict(def, att, A); }
      return n;
    }
    if (def.up && o.melee) return 0;
    x = def.x; y = def.y; n = this.hitOn(att, def, w, o, K);
    if (!K.speed) { def.x = x; def.y = y; def.vx = def.vy = 0; }   // rooted: no blow moves it
    return n;
  };
  P.hitOn = function (att, def, w, o, K) {   // a creature of a level struck: its shell or shield, its size, whom it holds and who takes it up with it
    var n, i;
    var rel = Math.abs(angDiff(def.face, o.from)), side = angDiff(def.face, o.from), busy = def.act && /^(windup|recover|stagger|toll|heave|rush)$/.test(def.act.k);
    if (K.tr.shell && rel < 1.15 && !(busy && K.tr.shield) && !(def.act && def.act.k === 'stagger') && def.ai.s !== 'sleep') { w = Object.assign({}, w, { dmg: [w.dmg[0] * (1 - K.tr.shell), w.dmg[1] * (1 - K.tr.shell)] }); this.word(def.x, def.y - def.r - 0.55, K.tr.shield ? 'On the shield' : 'On the shell', '#cfd6dc'); this.snd('clang', def.x, def.y); this.fx('spark', { x: def.x + Math.cos(def.face) * def.r, y: def.y + Math.sin(def.face) * def.r, c: '#dfe6ee' }); }
    if (K.big && o.melee) { if (def.act && def.act.k === 'windup' && side > 0.5 && side < 1.95) { def.act = { k: 'stagger', t: 0, dur: 0.6 }; this.word(def.x, def.y - def.r - 0.6, 'Interrupted', '#8fe39a'); } else if (rel > 2.18 && w.blade) { def.slowT = 4; this.word(def.x, def.y - def.r - 0.6, 'Hamstrung', '#8fe39a'); } }
    if (def.hid) def.hid = false;
    def.ai.calm = 0;
    n = was.applyHit.call(this, att, def, w, o);
    if (n > 0) for (i = 0; i < this.heroes.length; i++) if (this.heroes[i].heldBy === def.id && this.heroes[i].heldT > 0) { this.heroes[i].heldT = 0; this.word(this.heroes[i].x, this.heroes[i].y - 0.6, 'Free', '#8fe39a'); }
    if (n > 0 && att && att.side === 'hero' && !def.dead) this.alarm(def, att);
    return n;
  };
  P.kill = function (f, att) {
    var K = own(f); if (!K) return was.kill.call(this, f, att);
    var i = this.ev.length; was.kill.call(this, f, att);
    for (; i < this.ev.length; i++) if (this.ev[i].t === 'snd' && this.ev[i].s === 'collapse') this.ev[i].s = K.snd.die || 'collapse';
    var mk = this.marks[this.marks.length - 1]; if (mk) mk.k = K.look.plan === 'giant' ? 'rubble' : K.look.plan === 'wisp' ? 'ash' : K.bones ? 'bones' : 'blood';
    f.hid = false; f.up = false; f.ai.on = null;
    if (f.has) { this.conts.push({ id: this.nextId++, look: 'pile', x: Math.floor(f.x), y: Math.floor(f.y), items: [f.has], opened: true }); f.has = null; this.word(f.x, f.y - 0.6, 'It drops what it stole', '#ffd27a'); }
    if (K.tr.bursts) this.burst(f, K.tr.bursts);
    if (K.big) this.msg('The ' + K.name.toLowerCase() + ' is down.');
  };
  P.burst = function (f, B) { var self = this; this.fx('burst', { x: f.x, y: f.y, r: B.r, c: '#c8e08a' }); this.snd('crash', f.x, f.y); this.heroes.forEach(function (h) { if (self.standing(h) && Math.hypot(h.x - f.x, h.y - f.y) < B.r + h.r * 0.5) self.applyHit({ side: 'foe', id: f.id, x: f.x, y: f.y, atk: { kb: 0.4 } }, h, { dmg: B.dmg }, { ranged: true, from: Math.atan2(f.y - h.y, f.x - h.x) }); }); };

  /* ---------- waking, seeing, telling the others ---------- */
  P.noise = function (x, y, R) {
    if (!this.level) return was.noise.call(this, x, y, R);
    for (var i = 0; i < this.foes.length; i++) {
      var f = this.foes[i]; if (f.dead) continue; var K = own(f), d = Math.hypot(f.x - x, f.y - y); if (d > R) continue;
      if (f.ai.s === 'sleep') f.ai.wake += (1 - d / R) * (K && K.tr.hides ? 0.35 : 1.6); else if (!f.ai.target) { f.ai.lastX = x; f.ai.lastY = y; }
    }
  };
  P.wake = function (f) {
    var K = own(f); if (!K) return was.wake.call(this, f);
    if (f.ai.s !== 'sleep') return;
    f.ai.s = 'hunt'; f.ai.wake = 0; f.ai.far = false; f.woke = true; this.snd(K.snd.wake || 'rattle', f.x, f.y);
    if (f.hid) { f.hid = false; f.act = { k: 'rise', t: 0, dur: K.big ? 1.1 : 0.6 }; if (K.tr.hides === 'water') this.fx('ring', { x: f.x, y: f.y, r: 0.9, c: '#bfe6e0' }); }
    if (K.tr.says) this.word(f.x, f.y - f.r - 0.5, K.tr.says, '#ffb08a');
    if (K.tr.wakes) this.noise(f.x, f.y, K.tr.wakes);
    this.alarm(f, null);
  };
  P.alarm = function (f, att) {   // whoever stands with it takes it up too
    for (var i = 0; i < this.foes.length; i++) { var o = this.foes[i]; if (o === f || o.dead || !f.band || o.band !== f.band || dist(o, f) > 14) continue; if (o.ai.s === 'sleep') this.wake(o); if (att && !o.ai.target) { o.ai.target = att.id; o.ai.lostT = 0; o.ai.far = false; } }
  };
  P.wakeCheck = function (f, dt) {
    var K = own(f); if (!K || !K.tr.hides) return was.wakeCheck.call(this, f, dt);
    var ai = f.ai, R = K.tr.hides === 'water' ? 2.4 : K.tr.hides === 'stone' ? 2.6 : 1.8; ai.look -= dt;
    if (ai.wake >= 1) { this.wake(f); return; } if (ai.look > 0) return; ai.look = 0.2;
    for (var i = 0; i < this.heroes.length; i++) { var h = this.heroes[i]; if (this.standing(h) && dist(f, h) < R + f.r) { ai.wake += 0.55; if (ai.wake >= 1) { this.wake(f); ai.target = h.id; ai.lastX = h.x; ai.lastY = h.y; return; } } }
  };
  P.foePerceive = function (f) {
    var had = f.ai.target; was.foePerceive.call(this, f);
    var K = own(f); if (K && f.ai.target && !had) { var h = this.byId(f.ai.target); if (h) this.alarm(f, h); }
  };

  /* ======================= how each creature comes at you ======================= */
  function strike(w, f, K, tgt, d, ang) {   // near enough and facing: the blow begins, its red wedge shown
    if (d > (f.r + tgt.r + K.atk.reach) * 0.95) return false;
    if (f.cool <= 0 && Math.abs(angDiff(f.face, ang)) < 0.6) { f.act = { k: 'windup', t: 0, dur: K.atk.wind * (f.slowT > 0 ? 1.15 : 1), target: tgt.id }; f.cool = 0.15; }
    return true;
  }
  function away(w, f, tgt, spd, who) { var a = Math.atan2(f.y - tgt.y, f.x - tgt.x), b = [0, 0.7, -0.7, 1.4, -1.4]; for (var i = 0; i < 5; i++) { var x = f.x + Math.cos(a + b[i]) * 1.4, y = f.y + Math.sin(a + b[i]) * 1.4; if (w.walkLine(f.x, f.y, x, y, f.r, who)) { w.steer(f, x, y, spd); return true; } } return false; }
  function wetBy(w, x, y, R) { var best = null, bd = 1e9; for (var j = Math.floor(y - R); j <= y + R; j++) for (var i = Math.floor(x - R); i <= x + R; i++) if (w.tile(i, j).wet) { var d = Math.hypot(i + 0.5 - x, j + 0.5 - y); if (d < bd) { bd = d; best = [i + 0.5, j + 0.5, d]; } } return best; }
  var WAY = {
    /* straight at you, as keel's skeletons come; the great ones toll and throw besides */
    comes: function (w, f, K, tgt, d, ang, dt, spd, who) {
      var t = K.tr, ai = f.ai;
      if (t.tolls && ai.tollT <= 0 && d < t.tolls.r + 0.6) { f.act = { k: 'toll', t: 0, dur: 1.2 }; ai.tollT = t.tolls.every; w.snd(K.snd.wake || 'bell', f.x, f.y); return; }
      if (t.throws && ai.throwT <= 0 && d > 3 && d < t.throws.range && w.los(f.x, f.y, tgt.x, tgt.y)) { f.act = { k: 'heave', t: 0, dur: 0.95, target: tgt.id }; ai.throwT = t.throws.every; return; }
      w.turnTo(f, ang, f.turn * dt);
      if (strike(w, f, K, tgt, d, ang)) return;
      w.goTowards(f, tgt.x, tgt.y, spd, who, (f.r + tgt.r + K.atk.reach) * 0.6);
    },
    /* many at once, each from its own side, as keel's rats come */
    swarms: function (w, f, K, tgt, d, ang, dt, spd, who) {
      var reach = f.r + tgt.r + K.atk.reach; w.turnTo(f, ang, f.turn * dt);
      if (strike(w, f, K, tgt, d, ang)) { var s = Math.sin(w.t * 2.3 + f.ai.jit) * 1.1; f.dvx = -Math.sin(ang) * s; f.dvy = Math.cos(ang) * s; return; }
      var tx = tgt.x, ty = tgt.y; if (d < 3) { var oa = ang + Math.PI + Math.sin(f.ai.jit) * 1.2; tx += Math.cos(oa) * reach * 0.7; ty += Math.sin(oa) * reach * 0.7; }
      w.goTowards(f, tx, ty, spd, who, reach * 0.6);
    },
    /* round and round, until your back is turned or a packmate goes in; a bite, and out again */
    packs: function (w, f, K, tgt, d, ang, dt, spd, who) {
      var ai = f.ai, fire = K.tr.wary && !!tgt.light, ring = 2.4 + (fire ? 1.1 : 0) + f.r; ai.modeT -= dt; ai.pat -= dt * (fire ? 0.6 : 1);
      if (ai.mode === 'back') { if (!away(w, f, tgt, spd * 0.95, who) || ai.modeT <= 0) { ai.mode = ''; ai.pat = 1.1 + w.rand() * 2; } w.turnTo(f, ang, f.turn * dt); return; }
      if (ai.mode === 'in') {
        w.turnTo(f, ang, f.turn * 1.4 * dt);
        if (strike(w, f, K, tgt, d, ang)) { ai.mode = 'bit'; ai.modeT = 0.1; return; }
        if (ai.modeT <= 0) { ai.mode = 'back'; ai.modeT = 0.7; return; }
        w.goTowards(f, tgt.x, tgt.y, spd * 1.35, who, 0.3); return;
      }
      if (ai.mode === 'bit') { ai.mode = 'back'; ai.modeT = 0.9; return; }
      if (d > ring + 3) { w.turnTo(f, ang, f.turn * dt); w.goTowards(f, tgt.x, tgt.y, spd, who, ring); return; }
      var behind = Math.abs(angDiff(tgt.face, ang + Math.PI)) > 1.8, going = w.foes.filter(function (o) { return o !== f && !o.dead && o.ai.target === tgt.id && o.ai.mode === 'in'; }).length, busy = tgt.act && /^(windup|recover|draw|cast|busy|stagger)$/.test(tgt.act.k);
      if (going < 2 && f.cool <= 0 && (ai.pat <= 0 || (ai.pat < 1.6 && (behind || busy)))) { ai.mode = 'in'; ai.modeT = 1.5; return; }
      var at = ang + Math.PI + ai.turn * 0.5, x = tgt.x + Math.cos(at) * ring, y = tgt.y + Math.sin(at) * ring;
      if (!w.walkLine(f.x, f.y, x, y, f.r, who)) { ai.turn = -ai.turn; if (d < ring - 0.4) away(w, f, tgt, spd * 0.7, who); else w.goTowards(f, tgt.x, tgt.y, spd * 0.7, who, ring); }
      else w.steer(f, x, y, spd * 0.72);
      w.turnTo(f, Math.hypot(f.vx, f.vy) > 1 && d > ring * 0.8 ? Math.atan2(f.vy, f.vx) + clamp(angDiff(Math.atan2(f.vy, f.vx), ang), -0.8, 0.8) : ang, f.turn * dt);
    },
    /* paws the ground, then runs straight: into you, or into whatever is behind you */
    charges: function (w, f, K, tgt, d, ang, dt, spd, who) {
      w.turnTo(f, ang, f.turn * dt);
      if (d > 2.4 && d < K.charge.len && f.ai.modeT <= 0 && w.walkLine(f.x, f.y, tgt.x, tgt.y, f.r * 0.8, 'fly') && w.los(f.x, f.y, tgt.x, tgt.y)) { f.act = { k: 'paw', t: 0, dur: K.charge.wind, target: tgt.id, dir: ang }; f.ai.modeT = 4.5; w.snd(K.snd.wake || 'snort', f.x, f.y); return; }
      f.ai.modeT -= dt;
      if (strike(w, f, K, tgt, d, ang)) return;
      if (f.ai.modeT > 0 && d < 3.4 && f.ai.modeT < 3.4 && away(w, f, tgt, spd, who)) return;   // back off for another run
      w.goTowards(f, tgt.x, tgt.y, spd, who, 0.4);
    },
    /* keeps its distance and lets fly; close to, it backs away, and strikes only when it must */
    shoots: function (w, f, K, tgt, d, ang, dt, spd, who) {
      var S = K.shot, ai = f.ai, clear = d < S.range && w.los(f.x, f.y, tgt.x, tgt.y); ai.shotT -= dt; w.turnTo(f, ang, f.turn * dt);
      if (d < f.r + tgt.r + K.atk.reach && strike(w, f, K, tgt, d, ang)) return;
      if (clear && d > 1.8 && ai.shotT <= 0 && Math.abs(angDiff(f.face, ang)) < 0.5) { f.act = { k: 'aim', t: 0, dur: S.wind, target: tgt.id, dir: ang }; ai.shotT = S.every * (0.85 + w.rand() * 0.3); return; }
      if (d < 3 && away(w, f, tgt, spd, who)) return;
      if (!clear || d > S.range * 0.85) { w.goTowards(f, tgt.x, tgt.y, spd, who, 2); return; }
      ai.modeT -= dt; if (ai.modeT <= 0) { ai.modeT = 0.8 + w.rand(); ai.turn = w.rand() < 0.5 ? 1 : -1; }
      var sx = f.x + Math.cos(ang + Math.PI / 2 * ai.turn), sy = f.y + Math.sin(ang + Math.PI / 2 * ai.turn); if (w.walkLine(f.x, f.y, sx, sy, f.r, who)) w.steer(f, sx, sy, spd * 0.4); else ai.turn = -ai.turn;
    },
    /* a crab: never straight on, always its shell to you */
    sidles: function (w, f, K, tgt, d, ang, dt, spd, who) {
      var ai = f.ai; ai.modeT -= dt; if (ai.modeT <= 0) { ai.modeT = 0.9 + w.rand() * 0.9; ai.turn = -ai.turn; }
      w.turnTo(f, ang, f.turn * dt); if (strike(w, f, K, tgt, d, ang)) return;
      var a = ang + ai.turn * (d > 2 ? 0.8 : 0.35), x = f.x + Math.cos(a) * 1.2, y = f.y + Math.sin(a) * 1.2;
      if (w.walkLine(f.x, f.y, x, y, f.r, who)) w.steer(f, x, y, spd); else w.goTowards(f, tgt.x, tgt.y, spd, who, 0.4);
    },
    /* under the water, a ripple only; up to strike whoever is in it or at its edge, and away again */
    swims: function (w, f, K, tgt, d, ang, dt, spd, who) {
      var ai = f.ai; ai.modeT -= dt;
      if (ai.mode === 'back') { f.hid = true; if (ai.modeT <= 0) { ai.mode = ''; return; } if (ai.gx == null) { for (var k = 0; k < 8 && ai.gx == null; k++) { var a = ang + Math.PI + (w.rand() - 0.5) * 2.6, q = wetBy(w, f.x + Math.cos(a) * 4, f.y + Math.sin(a) * 4, 1); if (q) { ai.gx = q[0]; ai.gy = q[1]; } } } if (ai.gx != null) w.goTowards(f, ai.gx, ai.gy, spd * 0.9, 'swim', 0.3); return; }
      if (d < f.r + tgt.r + K.atk.reach * 0.92) { f.hid = false; w.turnTo(f, ang, f.turn * 1.5 * dt); if (strike(w, f, K, tgt, d, ang)) { ai.mode = 'back'; ai.modeT = 1.2 + w.rand() * 1.4; ai.gx = null; } return; }
      f.hid = true; ai.look2 = (ai.look2 || 0) - dt; if (ai.look2 <= 0) { ai.look2 = 0.2; ai.wet = wetBy(w, tgt.x, tgt.y, 2.2); }
      if (!ai.wet || ai.wet[2] > 1.9) { ai.idle += dt; if (ai.idle > 2.5) { ai.target = null; ai.idle = 0; } roam(w, f, K, dt, spd * 0.5, 'swim'); return; }
      ai.idle = 0; w.goTowards(f, ai.wet[0], ai.wet[1], spd, 'swim', 0.15); if (Math.hypot(f.vx, f.vy) > 0.4) w.turnTo(f, Math.atan2(f.vy, f.vx), f.turn * dt); else w.turnTo(f, ang, f.turn * dt);
    },
    /* aloft and out of reach of a blade, wheeling; a stoop you can see coming; low and slow for a moment after */
    flies: function (w, f, K, tgt, d, ang, dt, spd) {
      var ai = f.ai; ai.modeT -= dt; f.up = true;
      if (f.has) { var nest = w.conts.filter(function (c) { return c.look === 'nest'; })[0], nx = nest ? nest.x + 0.5 : ai.hx, ny = nest ? nest.y + 0.5 : ai.hy; w.steer(f, nx, ny, spd * 1.05); w.turnTo(f, Math.atan2(ny - f.y, nx - f.x), f.turn * dt); if (Math.hypot(nx - f.x, ny - f.y) < 0.6) { if (nest) { nest.items.push(f.has); nest.opened = false; } else w.conts.push({ id: w.nextId++, look: 'pile', x: Math.floor(f.x), y: Math.floor(f.y), items: [f.has], opened: true }); f.has = null; ai.target = null; ai.mode = ''; ai.modeT = 6; } return; }
      if (ai.modeT <= 0 && d < 5.5 && w.los(f.x, f.y, tgt.x, tgt.y)) { f.act = { k: 'stoop', t: 0, dur: K.atk.wind + 0.2, target: tgt.id, dir: ang, x: tgt.x, y: tgt.y }; ai.modeT = 2.6 + w.rand() * 2.4; w.snd(K.snd.wake || 'caw', f.x, f.y); return; }
      var at = ang + Math.PI + ai.turn * 0.7; w.steer(f, tgt.x + Math.cos(at) * 3, tgt.y + Math.sin(at) * 3, spd * 0.7);
      if (Math.hypot(f.vx, f.vy) > 0.5) w.turnTo(f, Math.atan2(f.vy, f.vx), f.turn * dt);
    },
    /* a light that keeps a little ahead of you, over the worst of the ground, until it turns and comes */
    drifts: function (w, f, K, tgt, d, ang, dt, spd) {
      var ai = f.ai; f.up = false; ai.modeT -= dt;
      if (ai.modeT <= 0) { ai.mode = ai.mode === 'touch' ? '' : 'touch'; ai.modeT = ai.mode === 'touch' ? 3 : 4 + w.rand() * 4; if (ai.mode === 'touch') w.snd(K.snd.wake || 'chime', f.x, f.y); }
      w.turnTo(f, ang, f.turn * dt);
      if (ai.mode === 'touch') { w.steer(f, tgt.x, tgt.y, spd, 0.3); if (d < f.r + tgt.r + 0.35) { ai.onT = (ai.onT || 0) - dt; if (ai.onT <= 0) { ai.onT = 0.45; w.applyHit(f, tgt, { dmg: [1, 2] }, { melee: false, from: ang + Math.PI }); w.afflict(tgt, f, K); } } return; }
      var a = Math.atan2(ai.hy - tgt.y, ai.hx - tgt.x), x = tgt.x + Math.cos(a) * 3.4 + Math.sin(w.t * 1.7 + ai.jit) * 0.8, y = tgt.y + Math.sin(a) * 3.4 + Math.cos(w.t * 1.3 + ai.jit) * 0.8; w.steer(f, x, y, spd * 0.8);
    }
  };
  /* nobody to chase: about its own business, near where it lives */
  function roam(w, f, K, dt, spd, who) {
    var ai = f.ai, R = K.tr.roams || (K.way === 'swims' ? 6 : 0); ai.roamT -= dt;
    if (ai.roamT <= 0) {
      ai.roamT = 2 + w.rand() * 4; ai.rx = null;
      if (R && w.rand() < 0.75) for (var k = 0; k < 6; k++) { var a = w.rand() * TAU, r = w.rand() * R, x = ai.hx + Math.cos(a) * r, y = ai.hy + Math.sin(a) * r; if (w.passable(Math.floor(x), Math.floor(y), who) && w.walkLine(f.x, f.y, x, y, f.r, who)) { ai.rx = x; ai.ry = y; break; } }
      if (ai.rx == null && Math.hypot(ai.hx - f.x, ai.hy - f.y) > R + 1.5) { ai.rx = ai.hx; ai.ry = ai.hy; ai.roamT = 6; }
    }
    if (ai.rx == null) return;
    var d = who === 'fly' ? w.steer(f, ai.rx, ai.ry, spd) : w.goTowards(f, ai.rx, ai.ry, spd, who, 0.3); if (d < 0.4 || d > 1e8) ai.rx = null;
    if (Math.hypot(f.vx, f.vy) > 0.2) w.turnTo(f, Math.atan2(f.vy, f.vx), f.turn * 0.6 * dt);
  }

  P.foeTick = function (f, dt) {
    var K = own(f); if (!K) return was.foeTick.call(this, f, dt);
    f.dvx = 0; f.dvy = 0;
    if (f.dead) { f.deadT += dt; return; }
    if (f.flash > 0) f.flash -= dt; if (f.slowT > 0) f.slowT -= dt; if (f.cool > 0) f.cool -= dt;
    var ai = f.ai, self = this, who = whoOf(f), a = f.act, tg, i, h;
    /* far from everyone, it stays as it is, and nothing of it is sent */
    ai.farT = (ai.farT || 0) - dt; if (ai.farT <= 0) { ai.farT = 0.4; ai.far = true; for (i = 0; i < this.heroes.length; i++) { h = this.heroes[i]; if (!h.dead && !h.out && Math.abs(h.x - f.x) < 21 && Math.abs(h.y - f.y) < 21) { ai.far = false; break; } } }
    if (ai.far && !ai.target && !a) { f.vx = f.vy = 0; return; }
    if (K.tr.only && this.level.sky) {   // some are abroad only by night, some only by day
      var out = K.tr.only === 'night' ? this.dark() : !this.dark();
      if (!out) { if (ai.s !== 'sleep' || (K.tr.only === 'night' && !f.hid)) { ai.s = 'sleep'; ai.target = null; f.act = null; ai.wake = 0; if (K.tr.only === 'night') { f.hid = true; f.x = ai.hx; f.y = ai.hy; } else f.up = false; } f.vx = f.vy = 0; return; }
      if (f.hid && K.tr.only === 'night') f.hid = false;
      if (ai.s === 'sleep' && (K.tr.roams || K.tr.only === 'night')) { ai.s = 'hunt'; f.woke = true; if (K.way === 'flies') f.up = true; }
    }
    if (ai.on) {   // a leech with hold of someone: it goes where they go
      h = this.byId(ai.on); if (!h || !this.standing(h)) { ai.on = null; return; }
      f.x = h.x + Math.cos(ai.jit) * 0.22; f.y = h.y + Math.sin(ai.jit) * 0.22; f.vx = f.vy = 0; f.hid = false; f.face = ai.jit + Math.PI;
      ai.onT += dt; ai.sip = (ai.sip || 0) + dt; if (ai.sip > 1.2) { ai.sip = 0; h.hp -= 1; h.flash = 0.12; f.hp = Math.min(f.hpMax, f.hp + 1); this.num(h.x, h.y - h.r, 1, '#ff7a6a'); if (h.hp <= 0) this.fall(h); }
      if (ai.onT > 9) { ai.on = null; ai.mode = 'back'; ai.modeT = 2; ai.gx = null; }
      return;
    }
    if (ai.s === 'sleep') { this.wakeCheck(f, dt); return; }
    ai.tollT -= dt; ai.throwT -= dt; ai.calm = (ai.calm || 0) + dt;
    if (K.tr.regrows && ai.calm > 4 && f.hp < f.hpMax) f.hp = Math.min(f.hpMax, f.hp + K.tr.regrows * dt);
    if (a) {
      a.t += dt; tg = this.byId(a.target);
      if (a.k === 'windup') { if (tg) this.turnTo(f, Math.atan2(tg.y - f.y, tg.x - f.x), f.turn * (K.big ? 0.25 : 0.5) * dt); if (a.t >= a.dur) { this.foeStrike(f); if (!ai.on) f.act = { k: 'recover', t: 0, dur: K.atk.rec }; } return; }
      if (a.k === 'aim') { if (tg) { a.dir = Math.atan2(tg.y - f.y, tg.x - f.x); this.turnTo(f, a.dir, f.turn * dt); } if (a.t >= a.dur) { var S = K.shot; this.hurl(f, { k: S.k, a: f.face, vx: Math.cos(f.face) * S.speed, vy: Math.sin(f.face) * S.speed, life: (S.range + 2) / S.speed, dmg: S.dmg }); this.snd(S.k === 'globe' ? 'globe' : 'sling', f.x, f.y); f.act = { k: 'recover', t: 0, dur: 0.45 }; } return; }
      if (a.k === 'paw') { if (tg && a.t < a.dur * 0.6) a.dir = Math.atan2(tg.y - f.y, tg.x - f.x); this.turnTo(f, a.dir, 9 * dt); if (a.t >= a.dur) { f.act = { k: 'rush', t: 0, dur: K.charge.len / K.charge.speed, dir: a.dir, hit: {} }; f.face = a.dir; } return; }
      if (a.k === 'rush') { this.rush(f, K, a, dt); return; }
      if (a.k === 'toll') { if (a.t >= a.dur) { var R = K.tr.tolls; this.fx('ring', { x: f.x, y: f.y, r: R.r, c: '#a8fff0' }); this.snd('bell', f.x, f.y); this.noise(f.x, f.y, K.tr.wakes || 9); this.heroes.forEach(function (h) { if (self.standing(h) && dist(h, f) < R.r + h.r) self.applyHit({ side: 'foe', id: f.id, x: f.x, y: f.y, atk: { kb: 0.55 } }, h, { dmg: R.dmg }, { melee: false, from: Math.atan2(f.y - h.y, f.x - h.x) }); }); f.act = { k: 'recover', t: 0, dur: 0.8 }; } return; }
      if (a.k === 'heave') { if (tg && a.t < a.dur * 0.75) { a.x = tg.x; a.y = tg.y; a.dir = Math.atan2(tg.y - f.y, tg.x - f.x); } this.turnTo(f, a.dir || f.face, 4 * dt); if (a.t >= a.dur) { var t = K.tr.throws, dd = Math.hypot((a.x || f.x) - f.x, (a.y || f.y) - f.y); this.hurls.push({ k: 'boulder', by: f.id, x: f.x, y: f.y, x0: f.x, y0: f.y, x1: a.x == null ? f.x : a.x, y1: a.y == null ? f.y : a.y, t: 0, T: 0.35 + dd * 0.075, r: 1, dmg: t.dmg }); this.snd('swing', f.x, f.y); f.act = { k: 'recover', t: 0, dur: 0.9 }; } return; }
      if (a.k === 'stoop') { if (tg && a.t < a.dur * 0.6) { a.x = tg.x; a.y = tg.y; a.dir = Math.atan2(tg.y - f.y, tg.x - f.x); } this.turnTo(f, a.dir, 12 * dt); if (a.t >= a.dur) { var L2 = Math.hypot(a.x - f.x, a.y - f.y); f.act = { k: 'dive', t: 0, dur: Math.max(0.12, (L2 + 0.2) / 8.5), dir: a.dir, target: a.target }; } return; }
      if (a.k === 'dive') { f.face = a.dir; f.vx = Math.cos(a.dir) * 8.5; f.vy = Math.sin(a.dir) * 8.5; f.dvx = f.vx; f.dvy = f.vy; if (a.t >= a.dur) { f.up = false; this.foeStrikeWide(f, K); f.vx *= 0.2; f.vy *= 0.2; f.act = f.has ? null : { k: 'recover', t: 0, dur: K.atk.rec + 0.3 }; } return; }
      if (a.t >= a.dur) f.act = null; else return;
    }
    ai.look -= dt; if (ai.look <= 0) { ai.look = 0.25; this.foePerceive(f); }
    var tgt = this.byId(ai.target), pace = this.paceAt(f), spd = f.speed * (f.slowT > 0 ? 0.5 : 1);
    if (tgt && !K.tr.roams && K.way !== 'swims' && Math.hypot(f.x - ai.hx, f.y - ai.hy) > 24) { ai.target = null; tgt = null; ai.lastX = null; }
    if (!tgt || !this.standing(tgt)) {
      if (K.tr.hides === 'water' && K.way !== 'swims' && !f.hid && !ai.target && this.tile(Math.floor(f.x), Math.floor(f.y)).wet && (ai.idle += dt) > 6) { ai.idle = 0; ai.s = 'sleep'; ai.wake = 0; f.hid = true; return; }   // back under
      if (K.way === 'swims') f.hid = true;
      if (ai.lastX != null) { var d0 = who === 'fly' ? this.steer(f, ai.lastX, ai.lastY, spd * 0.7) : this.goTowards(f, ai.lastX, ai.lastY, spd * 0.7, who, 0.4); if (Math.hypot(f.vx, f.vy) > 0.2) this.turnTo(f, Math.atan2(f.vy, f.vx), f.turn * dt); if (d0 < 0.6 || d0 > 1e8) { ai.lastX = null; ai.lastY = null; } }
      else roam(this, f, K, dt, spd * 0.4, who);
    } else WAY[K.way](this, f, K, tgt, dist(f, tgt), Math.atan2(tgt.y - f.y, tgt.x - f.x), dt, spd, who);
    if (pace !== 1) { f.dvx *= pace; f.dvy *= pace; }
  };
  P.foeStrikeWide = function (f, K) { var self = this, best = null, bd = f.r + 0.75; this.heroes.forEach(function (h) { var d = dist(h, f); if (self.standing(h) && d < bd) { bd = d; best = h; } }); if (!best) { this.snd('whiff', f.x, f.y); return; } this.applyHit(f, best, f.atk, { melee: true, from: Math.atan2(f.y - best.y, f.x - best.x) }); };
  P.rush = function (f, K, a, dt) {   // a run in a straight line: whoever is in it is thrown aside; a tree or a tor stops it dead
    var self = this, C = K.charge, ox = f.x, oy = f.y;
    f.face = a.dir; f.vx = Math.cos(a.dir) * C.speed; f.vy = Math.sin(a.dir) * C.speed; f.dvx = f.vx; f.dvy = f.vy;
    this.heroes.concat(this.foes).forEach(function (b) {
      if (b === f || a.hit[b.id] || b.dead || (b.side === 'hero' ? !self.standing(b) : beyond(b)) || dist(b, f) > b.r + f.r + 0.12) return; a.hit[b.id] = 1;
      if (b.side === 'hero') { var n = self.applyHit(f, b, { dmg: C.dmg }, { melee: true, from: a.dir + Math.PI }); if (n > 0 && !(b.act && b.act.k === 'guard')) { b.x += Math.cos(a.dir) * 0.5; b.y += Math.sin(a.dir) * 0.5; self.tileCollide(b, 'hero'); if (!b.down) b.act = { k: 'stagger', t: 0, dur: 0.45 }; } } else self.bruise(b, C.dmg[0]);
    });
    if (f.dead || f.act !== a) return;   // turned aside on a shield
    var nx = Math.floor(f.x + Math.cos(a.dir) * (f.r + 0.16)), ny = Math.floor(f.y + Math.sin(a.dir) * (f.r + 0.16));
    if (a.t > 0.06 && this.solidAt(nx, ny, whoOf(f))) { f.vx = f.vy = 0; f.act = { k: 'stagger', t: 0, dur: 2.1, riposte: true }; this.word(f.x, f.y - f.r - 0.4, 'Stunned', '#8fe39a'); this.snd('bash', f.x, f.y); this.noise(f.x, f.y, 8); return; }
    if (a.t >= a.dur) f.act = { k: 'recover', t: 0, dur: 0.8 };
  };

  /* a phone that takes a level up from what it drew: the wheels still turned, a sluice half run, read off the tiles */
  LV.mend = function (w) {
    if (!w.level) return; var sl = w.level.works.sluice, at = null, turned = 0, all = w.dz.rows.join('').split('&').length - 1, left = false;
    w.wheels = []; for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) { var c = w.g[y][x]; if (c === '$') { turned++; at = [x, y]; w.wheels.push({ x: x, y: y, t: turned < all ? (+(sl || [])[1] || 1e9) * 0.5 : 1e9 }); } if (c === 'v') left = true; }
    if (sl && turned && turned >= all) { if (left) w.openSluice(at[0], at[1]); else w.drained = true; }
    w.foes.forEach(function (f) { if (own(f) && !f.dead) { f.ai.far = false; f.ai.mode = ''; f.ai.on = null; } });
  };

  /* ---------- one level to the next ---------- */
  LV.titleOf = function (n) { return n === LV.KEEP ? 'The Sunken Keep' : LV.LEVELS[n] ? LV.LEVELS[n].title : n; };
  /* WHERE A LEVEL IS FOUND: in the game, never on its front (David, 24 Dec 2026: 'levels should only be accessible within the game --
     starting with keep and then the different levels are found at the steps … other cartridges can be found at a location where
     there are different steps or portals'). Delve's own stand on the keep's stairs, above it and below, and nobody else's do:
     LV.DELVE names them, from levels:delve. Whatever another maker has put there (LV.AT, from levels:delve:open) is found at the
     DOORSTONES, the ring of ways that stands in one of Delve's own, the moor; and a maker's own levels stand on one another's
     stairs as Delve's do. So a stair never leads from one maker's place into another's, and there is one place to look */
  LV.DELVE = ['moor', 'undercroft']; LV.AT = [];
  var ours = LV.ours = function (n) { return n === LV.KEEP || LV.DELVE.indexOf(n) >= 0; };
  /* two levels of one place: both Delve's own, or both by the same hand (their by lines), so nobody hangs a level on another's stair */
  function oneHand(a, b) { if (ours(a) || ours(b)) return ours(a) && ours(b); var A = (LV.LEVELS[a] || {}).by || [], B = (LV.LEVELS[b] || {}).by || []; return A.length || B.length ? A.some(function (h) { return B.indexOf(h) >= 0; }) : true; }
  LV.rootOf = function (n) {   // the level of a maker's own that the doorstone opens on: what the rest of theirs stands on
    var seen = {}; while (!ours(n) && LV.LEVELS[n] && LV.LEVELS[n].stands && !seen[n]) { seen[n] = 1; var o = LV.LEVELS[n].stands.of; if (!LV.LEVELS[o] || !oneHand(n, o)) break; n = o; } return n;
  };
  LV.others = function () { return LV.AT.filter(function (n) { return !!LV.LEVELS[n] && !ours(n) && LV.rootOf(n) === n; }); };
  LV.ring = function () { for (var i = 0; i < LV.DELVE.length; i++) { var L = LV.LEVELS[LV.DELVE[i]]; if (L && L.pieces.some(function (P) { return P.rows.join('').indexOf('O') >= 0; })) return L.name; } return ''; };
  LV.wayNames = function (w, x, y) {   // the places behind one doorstone: one, or, behind the last, all that are left
    var W = (w.dz && w.dz.ways) || [], at = -1; if (!W.length || !w.level || LV.ring() !== w.level.name) return []; for (var i = 0; i < W.length; i++) if (W[i][0] === x && W[i][1] === y) at = i;
    var all = LV.others(); return at < 0 ? [] : at === W.length - 1 && all.length > W.length ? all.slice(at) : all.slice(at, at + 1);
  };
  LV.hue = function (n) { var L = LV.LEVELS[n], k = L && L.look; return !k ? '#cfd8dc' : k.glow !== '#8fe8d0' ? k.glow : L.made.maker === 'halls' ? k.floor : L.made.maker === 'caves' ? k.earth : k.ground; };
  LV.leads = function (from, way2) {   // the levels a stair leads to: a cartridge says where it stands, 'above keep', and the keep need not know
    if (way2 === 'way') return from === LV.ring() ? LV.others() : [];
    var out = [], L = LV.LEVELS[from], names = Object.keys(LV.LEVELS), side = way2 === 'down' ? 'below' : 'above', over = way2 === 'down' ? 'above' : 'below';
    if (L && L.stands && L.stands.side === over && (L.stands.of === LV.KEEP || LV.LEVELS[L.stands.of]) && oneHand(from, L.stands.of)) out.push(L.stands.of);
    names.forEach(function (n) { var S = LV.LEVELS[n].stands; if (n !== from && S && S.of === from && S.side === side && oneHand(n, from) && out.indexOf(n) < 0) out.push(n); });
    if (way2 === 'up' && LV.ring() && LV.others().indexOf(from) >= 0) out.push(LV.ring());   // back out by the doorstone one came in by
    return out;
  };
  /* many torches close together warm what they touch no more than two or three would, or a crowd on pale stone is burnt white (24 Dec 2026) */
  LV.crowd = function (ls, i) { var L = ls[i], n = 0; for (var j = 0; j < ls.length; j++) if (j !== i && ls[j].k !== 'night' && ls[j].k !== 'cone') { var d = Math.hypot(ls[j].x - L.x, ls[j].y - L.y); if (d < 5) n += 1 - d / 5; } return 1 / (1 + 0.85 * Math.max(0, n - 1)); };
  /* where one comes out, having gone on by a stair or a doorstone: from above at the way in, from below at the way down, and back
     from somebody else's place at the doorstone it stands behind */
  LV.comesOut = function (from, to, end) { return end !== 'up' ? 'up' : to === LV.ring() && !ours(from) ? 'way:' + from : 'down'; };
  /* a world of this level: the keep as keel made it, or a cartridge's map for this seed (or this place in the endless level) */
  LV.world = function (name, o) {
    o = o || {}; if (name === LV.KEEP || !LV.LEVELS[name]) return new World({ party: o.party, seed: o.seed, dungeon: LV.KEEP });
    var key = '@' + name; D.DUNGEONS[key] = LV.make(name, o.seed, o.word);
    try { return new World({ party: o.party, seed: o.seed, dungeon: key }); } finally { delete D.DUNGEONS[key]; }
  };
  LV.nameOf = function (w) { return w && w.level ? w.level.name : LV.KEEP; };
  /* somewhere free to stand by a stair: 'up' is the way in from above ('<'), 'down' the way in from below ('>') */
  LV.by = function (w, end) {
    var W = (w.dz && w.dz.ways) || [], m = /^way:?(.*)$/.exec(end || ''), one = m && (W.filter(function (g) { return LV.wayNames(w, g[0], g[1]).indexOf(m[1]) >= 0; })[0] || W[0]), at = one || w.find(end === 'down' ? '>' : '<') || [Math.floor(w.dz.start[0][0]), Math.floor(w.dz.start[0][1])], q = [[at[0], at[1]]], seen = {}, out = []; seen[at] = 1;
    for (var i = 0; i < q.length && out.length < 40; i++) [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (d) { var x = q[i][0] + d[0], y = q[i][1] + d[1], k = x + ',' + y; if (seen[k] || Math.abs(x - at[0]) > 5 || Math.abs(y - at[1]) > 5) return; seen[k] = 1; if (w.solidAt(x, y, 'hero')) return; q.push([x, y]); var T = w.tile(x, y); if (!T.stairs && !T.door && !T.wet) out.push([x + 0.5, y + 0.5]); });
    return out.length ? out : [[at[0] + 0.5, at[1] + 0.5]];
  };
  LV.stand = function (w, h, end) { var list = LV.by(w, end); for (var i = 0; i < list.length; i++) if (!w.heroes.some(function (o) { return o !== h && !o.out && !o.dead && Math.hypot(o.x - list[i][0], o.y - list[i][1]) < 0.7; })) { h.x = list[i][0]; h.y = list[i][1]; return; } h.x = list[0][0]; h.y = list[0][1]; };
})(DATA, World, Levels);

/* ======================================================================================================
   5 DRAW — keel's View taught the same: the land painted once in the level's own colours, its creatures from above with
   their legs, wings and arms moving, the sky's light over it. The keep is drawn by his own functions, untouched. */
if (typeof View !== 'undefined') (function (D, View, LV) {
  'use strict';
  var V = View.prototype, TAU = Math.PI * 2, PRE = 32, spot = LV.spot, own = LV.own, was = {};
  ['attach', 'update', 'tile', 'render', 'drawMask', 'drawFoe', 'drawShots', 'drawCont', 'drawOver', 'drawText', 'drawFloorThings', 'drawFx', 'event'].forEach(function (k) { was[k] = V[k]; });
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function css(c, a) { return a == null ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')' : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
  function lit(hex, f, a) { var c = typeof hex === 'string' ? rgb(hex) : hex, k = 1 + f; return css([Math.max(0, Math.min(255, c[0] * k)), Math.max(0, Math.min(255, c[1] * k)), Math.max(0, Math.min(255, c[2] * k))], a); }
  function mixc(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function oval(m, x, y, a, b, r) { m.beginPath(); m.ellipse(x, y, Math.max(0.001, a), Math.max(0.001, b), r || 0, 0, TAU); }

  /* ---------- the land ---------- */
  /* THE GROUND ITSELF is painted as one surface, not tile by tile: eight cells to a tile, each asking what stands a little to
     one side of it, so a stream has a shore, a path has edges and a tor has a foot, none of them square; then drawn up
     smooth. Codes: 0 ground, 1 tall growth, 2 bog, 3 shallows, 4 deep, 5 track, 6 rock, 7 a floor or a wall (left clear) */
  var CELLS = 8, PAD = 2, NG = CELLS + PAD * 2, codes = new Uint8Array(NG * NG);
  function codeAt(w, x, y) {
    var c = w.ch(x, y), T = w.tile(x, y), sky = !!w.level.sky, k; if (c === '=') { for (k = 0; k < 4; k++) { var d = [[1, 0], [-1, 0], [0, 1], [0, -1]][k], N = w.tile(x + d[0], y + d[1]); if (N.wet) return N.deep ? 4 : 3; if (N.bog) return 2; } return sky ? 0 : 7; }
    if (T.wet) return T.deep ? 4 : 3; if (!sky) return 7; if (w.roof && w.roof[y * w.W + x]) return 7;
    if (T.bog) return 2; if (T.track || c === '<' || c === ',') return 5; if (T.rock) return 6; if (T.cover) return 1; if (T.wall || c === '.' || T.door || c === '>' || T.sconce) return 7; return 0;
  }
  V.ground = function (w, x, y, X, Y, p) {
    var m = this.m, sky = !!w.level.sky, N = this.land, A = sky ? 0.62 : 0.2, k = this.hues, S = CELLS + 2, i, j, c, col, f;
    if (!this.pc) { this.pc = document.createElement('canvas'); this.pc.width = this.pc.height = S; this.pm = this.pc.getContext('2d'); this.pi = this.pm.createImageData(S, S); }
    var d = this.pi.data, near = this.near || (this.near = {});
    for (j = -1; j < 2; j++) for (i = -1; i < 2; i++) near[(j + 1) * 3 + i + 1] = codeAt(w, x + i, y + j);
    if (!sky && !near.some && [0, 1, 2, 3, 4, 5, 6, 7, 8].every(function (q) { return near[q] === 7; })) return;
    for (j = 0; j < NG; j++) for (i = 0; i < NG; i++) { var wx = x + (i - PAD + 0.5) / CELLS, wy = y + (j - PAD + 0.5) / CELLS, ux = wx + (N.wx(wx, wy) - 0.5) * A, uy = wy + (N.wy(wx, wy) - 0.5) * A, tx = Math.floor(ux) - x, ty = Math.floor(uy) - y; codes[j * NG + i] = tx < -1 || ty < -1 || tx > 1 || ty > 1 ? codeAt(w, x + tx, y + ty) : near[(ty + 1) * 3 + tx + 1]; }
    /* how deep the water lies here: between the middles of the tiles round it, so the bed slopes and does not step */
    var depth = function (px, py) { var fx = px - 0.5 + (N.wx(px * 1.6, py * 1.6) - 0.5) * 0.5, fy = py - 0.5 + (N.wy(px * 1.6, py * 1.6) - 0.5) * 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0, D4 = function (a, b) { var q = codeAt(w, a, b); return q === 4 ? 1 : 0; }, q = (D4(x0, y0) * (1 - u) + D4(x0 + 1, y0) * u) * (1 - v) + (D4(x0, y0 + 1) * (1 - u) + D4(x0 + 1, y0 + 1) * u) * v; q = Math.max(0, Math.min(1, (q - 0.3) / 0.4)); return q * q * (3 - 2 * q); };
    var at = function (i, j) { return codes[(j < 0 ? 0 : j >= NG ? NG - 1 : j) * NG + (i < 0 ? 0 : i >= NG ? NG - 1 : i)]; }, wet = function (q) { return q === 3 || q === 4; };
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) {
      var ii = i + PAD - 1, jj = j + PAD - 1, o = (j * S + i) * 4, wx2 = x + (i - 0.5) / CELLS, wy2 = y + (j - 0.5) / CELLS, fine = N.fine(wx2, wy2), al = 255; c = at(ii, jj); f = 0.84 + fine * 0.32;
      if (c === 7) { if (!sky) { d[o] = d[o + 1] = d[o + 2] = 0; d[o + 3] = 0; continue; } c = 0; }
      if (c === 0 || c === 1) { var big = N.big(wx2, wy2), bl = N.bloom(wx2, wy2); col = mixc(k.ground, k.earth, Math.max(0, big - 0.48) * 0.6); if (bl > 0.52) col = mixc(col, k.bloom, (bl - 0.52) * 0.55); if (c === 1) col = mixc(col, k.growth, 0.42); }
      else if (c === 2) { col = k.bog; if (fine > 0.66) { col = mixc(k.bog, k.water, 0.55); f = 0.95; } }
      else if (c === 3 || c === 4) { var dp = depth(wx2, wy2); col = mixc(k.shallow, k.water, dp); al = sky ? 255 : 176 + 66 * dp; f = 0.93 + fine * 0.14; }
      else if (c === 5) col = k.earth; else { col = k.rock; f = 0.66 + fine * 0.6 + (N.fine(wx2 * 2.1, wy2 * 2.1) - 0.5) * 0.3; }
      if (c === 6) { if (at(ii, jj - 1) !== 6) f *= 1.34; else if (at(ii - 1, jj) !== 6) f *= 1.16; if (at(ii, jj + 1) !== 6) f *= 0.42; else if (at(ii, jj + 2) !== 6) f *= 0.6; }
      else {
        if (at(ii, jj - 1) === 6) f *= 0.55; else if (at(ii, jj - 2) === 6 || at(ii - 1, jj - 1) === 6) f *= 0.74;
        var land = !wet(at(ii - 1, jj)) || !wet(at(ii + 1, jj)) || !wet(at(ii, jj - 1)) || !wet(at(ii, jj + 1)), shore = wet(at(ii - 1, jj)) || wet(at(ii + 1, jj)) || wet(at(ii, jj - 1)) || wet(at(ii, jj + 1));
        if (wet(c) && land) { col = mixc(col, k.foam, 0.34); } else if (!wet(c) && shore) f *= 0.78;
        if (c === 5 && (at(ii - 1, jj) !== 5 || at(ii + 1, jj) !== 5 || at(ii, jj - 1) !== 5 || at(ii, jj + 1) !== 5)) col = mixc(col, k.ground, 0.45);
      }
      d[o] = Math.min(255, col[0] * f); d[o + 1] = Math.min(255, col[1] * f); d[o + 2] = Math.min(255, col[2] * f); d[o + 3] = al;
    }
    this.pm.putImageData(this.pi, 0, 0); m.imageSmoothingEnabled = true; m.drawImage(this.pc, 0, 0, S, S, X - p / CELLS, Y - p / CELLS, p * S / CELLS, p * S / CELLS);
  };
  /* what grows and lies on it, drawn sharp */
  function detail(v, w, x, y, X, Y, p, c, T) {
    var m = v.m, k = w.level.look, N = v.land, i, a, b;
    if (T.rock || T.wall) { if (!T.rock) return; m.strokeStyle = 'rgba(0,0,0,0.26)'; m.lineWidth = 1.1; for (i = 0; i < 2; i++) if (spot(x, y, 3 + i) < 0.7) { a = X + spot(x, y, 4 + i) * p; b = Y + spot(x, y, 6 + i) * p * 0.6; m.beginPath(); m.moveTo(a, b); m.lineTo(a + (spot(x, y, 8 + i) - 0.5) * p * 0.6, b + p * 0.3); m.lineTo(a + (spot(x, y, 10 + i) - 0.5) * p * 0.8, b + p * 0.6); m.stroke(); } for (i = 0; i < 3; i++) if (spot(x, y, 14 + i) < 0.45) { m.fillStyle = lit(k.growth, 0.1, 0.3); oval(m, X + spot(x, y, 17 + i) * p, Y + spot(x, y, 20 + i) * p, 2 + spot(x, y, 23 + i) * 4, 1.4 + spot(x, y, 26 + i) * 3); m.fill(); } return; }
    if (T.track || c === '<' || (c === ',' && w.level.sky)) { for (i = 0; i < 5; i++) { m.fillStyle = spot(x, y, 30 + i) < 0.5 ? 'rgba(255,240,210,0.17)' : 'rgba(0,0,0,0.18)'; oval(m, X + spot(x, y, 35 + i) * p, Y + spot(x, y, 40 + i) * p, 1 + spot(x, y, 45 + i) * 2, 1 + spot(x, y, 50 + i) * 1.4); m.fill(); } return; }
    if (T.wet || (c === '=' && !v.boardsOver(w, x, y, 'bog'))) { for (i = 0; i < 2; i++) if (spot(x, y, 11 + i) < 0.4) { m.strokeStyle = lit(k.shallow, 0.7, T.deep ? 0.12 : 0.22); m.lineWidth = 1; a = X + spot(x, y, 13 + i) * p * 0.6; b = Y + spot(x, y, 15 + i) * p; m.beginPath(); m.moveTo(a, b); m.quadraticCurveTo(a + p * 0.16, b - 2, a + p * 0.34, b); m.stroke(); } if (T.drains) { m.fillStyle = 'rgba(0,0,0,0.12)'; m.fillRect(X, Y, p, p); } return; }
    if (T.bog || c === '=') { m.lineWidth = 1.2; for (i = 0; i < 4; i++) { m.strokeStyle = lit(k.growth, spot(x, y, 19 + i) * 0.5 - 0.1, 0.8); a = X + spot(x, y, 21 + i) * p; b = Y + 6 + spot(x, y, 24 + i) * (p - 6); m.beginPath(); m.moveTo(a, b); m.lineTo(a - 1.5, b - 7); m.moveTo(a + 1, b); m.lineTo(a + 3, b - 5); m.stroke(); } return; }
    if (!T.ground && !T.tree && !T.stone && !T.bush && !T.low && !T.tent) return;
    m.lineWidth = 1; for (i = 0; i < 8; i++) { a = X + spot(x, y, 20 + i) * p; b = Y + spot(x, y, 30 + i) * p; m.strokeStyle = lit(k.ground, spot(x, y, 50 + i) < 0.5 ? 0.36 : -0.28, 0.6); m.beginPath(); m.moveTo(a, b); m.lineTo(a + (spot(x, y, 60 + i) - 0.5) * 3, b - 2 - spot(x, y, 40 + i) * 4); m.stroke(); }
    var q = N.bloom(x + 0.5, y + 0.5); if (q > 0.52) for (i = 0; i < 9; i++) if (spot(x, y, 70 + i) < (q - 0.42) * 2.4) { m.fillStyle = lit(k.bloom, spot(x, y, 80 + i) * 0.55 - 0.3, 0.8); oval(m, X + spot(x, y, 90 + i) * p, Y + spot(x, y, 100 + i) * p, 1.4 + spot(x, y, 110 + i) * 1.6, 1.1 + spot(x, y, 111 + i) * 1.1); m.fill(); }
  }
  function flags(v, w, x, y, X, Y, p, hex) {
    var m = v.m, s = spot(x, y, 1) * 0.16 - 0.08, i; m.fillStyle = lit(hex, -0.5); m.fillRect(X, Y, p, p); m.fillStyle = lit(hex, s); m.fillRect(X + 1, Y + 1, p - 2, p - 2);
    if (spot(x, y, 2) < 0.5) { m.fillStyle = lit(hex, s - 0.1); m.fillRect(X + 1, Y + p * 0.5, p - 2, p * 0.5 - 1); m.fillStyle = lit(hex, -0.45); m.fillRect(X + 1, Y + p * 0.5 - 0.5, p - 2, 1); }
    for (i = 0; i < 5; i++) { m.fillStyle = spot(x, y, 10 + i) < 0.5 ? 'rgba(235,255,240,0.05)' : 'rgba(0,0,0,0.13)'; m.fillRect(X + 2 + spot(x, y, 20 + i) * (p - 5), Y + 2 + spot(x, y, 30 + i) * (p - 5), 2, 2); }
    if (v.land.bloom(x, y) > 0.55) for (i = 0; i < 5; i++) { m.fillStyle = lit(w.level.look.growth, spot(x, y, 41 + i) * 0.3 - 0.2, 0.3); oval(m, X + spot(x, y, 42 + i) * p, Y + spot(x, y, 46 + i) * p, 3 + spot(x, y, 50 + i) * 6, 2 + spot(x, y, 54 + i) * 4); m.fill(); }
  }
  function earth(v, w, x, y, X, Y, p, hex) {
    var m = v.m, i, base = rgb(hex); for (var b = 0; b < 3; b++) for (var a = 0; a < 3; a++) { m.fillStyle = css(base.map(function (c) { return c * (0.86 + v.land.fine(x + a / 3, y + b / 3) * 0.26); })); m.fillRect(X + a * p / 3, Y + b * p / 3, p / 3 + 0.6, p / 3 + 0.6); }
    for (i = 0; i < 6; i++) { m.fillStyle = spot(x, y, 40 + i) < 0.5 ? 'rgba(255,240,215,0.05)' : 'rgba(0,0,0,0.14)'; oval(m, X + spot(x, y, 50 + i) * p, Y + spot(x, y, 60 + i) * p, 1.5 + spot(x, y, 70 + i) * 6, 1.5 + spot(x, y, 80 + i) * 4, spot(x, y, 90 + i) * 3); m.fill(); }
  }
  V.boardsOver = function (w, x, y, what) { for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) if (w.tile(x + a, y + b)[what]) return true; return false; };
  /* masonry and rock: the top seen from above, the face seen from the south; what nobody can see is left dark */
  function masonry(v, w, x, y, X, Y, p, c, T) {
    var m = v.m, k = w.level.look, sky = !!w.level.sky, rough = T.rock, hex = rough ? k.rock : k.wall, o = [v.openish(w, x, y - 1), v.openish(w, x + 1, y), v.openish(w, x, y + 1), v.openish(w, x - 1, y)], any = o[0] || o[1] || o[2] || o[3] || v.openish(w, x - 1, y - 1) || v.openish(w, x + 1, y - 1) || v.openish(w, x - 1, y + 1) || v.openish(w, x + 1, y + 1), i, dim = sky ? 0 : -0.42;
    m.fillStyle = any ? lit(hex, dim - 0.12) : lit(hex, -0.86); m.fillRect(X, Y, p, p); if (!any) return;
    if (rough) for (i = 0; i < 4; i++) { m.fillStyle = 'rgba(255,245,225,0.05)'; oval(m, X + spot(x, y, 100 + i) * p, Y + spot(x, y, 110 + i) * p, 3 + spot(x, y, 120 + i) * 6, 2 + spot(x, y, 130 + i) * 4); m.fill(); }
    if (o[2]) {
      var fy2 = Y + p * 0.5; m.fillStyle = lit(hex, dim + 0.24); m.fillRect(X, fy2, p, p * 0.5);
      if (rough) { m.fillStyle = 'rgba(0,0,0,0.25)'; for (i = 0; i < 3; i++) { oval(m, X + spot(x, y, 140 + i) * p, fy2 + spot(x, y, 150 + i) * p * 0.5, 4, 2); m.fill(); } }
      else { m.fillStyle = 'rgba(0,0,0,0.34)'; m.fillRect(X, fy2 + p * 0.25, p, 1); var off = (y % 2) * p * 0.5; m.fillRect(X + (p * 0.25 + off) % p, fy2, 1, p * 0.25); m.fillRect(X + (p * 0.75 + off) % p, fy2 + p * 0.25, 1, p * 0.25); if (spot(x, y, 7) < 0.3) { m.fillStyle = lit(k.growth, 0, 0.4); m.fillRect(X + spot(x, y, 8) * p * 0.7, fy2, 3 + spot(x, y, 9) * 6, p * (0.12 + spot(x, y, 10) * 0.3)); } }
      m.fillStyle = 'rgba(255,248,230,0.18)'; m.fillRect(X, fy2, p, 1.5); m.fillStyle = 'rgba(0,0,0,0.45)'; m.fillRect(X, Y + p - 2, p, 2);
    }
    m.fillStyle = 'rgba(255,244,222,' + (sky ? 0.24 : 0.13) + ')'; if (o[0]) m.fillRect(X, Y, p, 2); if (o[1]) m.fillRect(X + p - 2, Y, 2, p); if (o[3]) m.fillRect(X, Y, 2, p);
    if (T.sconce) { var d = o[2] ? [0, 1] : o[1] ? [1, 0] : o[3] ? [-1, 0] : [0, -1], bx = X + p / 2 + d[0] * p * 0.34, by = Y + p / 2 + d[1] * p * 0.34; m.fillStyle = '#121010'; m.fillRect(bx - 3, by - 3, 6, 6); m.strokeStyle = '#4a4440'; m.lineWidth = 1.5; m.strokeRect(bx - 3, by - 3, 6, 6); if (c !== 'u') { m.strokeStyle = '#6a4a28'; m.lineWidth = 3; m.beginPath(); m.moveTo(bx, by); m.lineTo(bx + d[0] * 7 + d[1] * 2, by + d[1] * 7 - 6); m.stroke(); } }
  }
  /* a standing stone, or a pillar: the same hand for the stones on the map and for the one that is not a stone */
  function stone(m, x, y, X, Y, p, k, sky) {
    var u = p / 32, w = 9.5 * u, h = 12.5 * u, cx = X + p / 2, cy = Y + p / 2, tilt = (spot(x, y, 3) - 0.5) * 0.3;
    if (sky) { m.fillStyle = 'rgba(0,0,0,0.3)'; oval(m, cx + 7 * u, cy + 8 * u, 13 * u, 6 * u, 0.7); m.fill(); }
    else { m.fillStyle = 'rgba(0,0,0,0.35)'; oval(m, cx, cy + 5 * u, 13.5 * u, 9 * u); m.fill(); m.fillStyle = lit(k.stone, -0.5); oval(m, cx, cy + 1.5 * u, 12.5 * u, 11.5 * u); m.fill(); m.fillStyle = lit(k.stone, -0.22); oval(m, cx, cy, 10.5 * u, 10 * u); m.fill(); m.fillStyle = lit(k.stone, 0.02); oval(m, cx - u, cy - 1.4 * u, 8 * u, 7.4 * u); m.fill(); m.strokeStyle = 'rgba(0,0,0,0.3)'; m.lineWidth = u; m.beginPath(); m.moveTo(cx - 5 * u, cy - 4 * u); m.lineTo(cx + 1 * u, cy + 1 * u); m.lineTo(cx + 4 * u, cy + 5 * u); m.stroke(); return; }
    m.save(); m.translate(cx, cy); m.rotate(tilt);
    m.fillStyle = lit(k.stone, -0.42); m.beginPath(); m.moveTo(-w, h * 0.7); m.lineTo(-w * 0.95, -h * 0.4); m.lineTo(-w * 0.5, -h); m.lineTo(w * 0.35, -h * 1.05); m.lineTo(w, -h * 0.5); m.lineTo(w * 0.95, h * 0.75); m.quadraticCurveTo(0, h * 1.1, -w, h * 0.7); m.fill();
    m.fillStyle = lit(k.stone, spot(x, y, 4) * 0.14 - 0.02); m.beginPath(); m.moveTo(-w * 0.86, h * 0.3); m.lineTo(-w * 0.84, -h * 0.42); m.lineTo(-w * 0.45, -h * 0.9); m.lineTo(w * 0.3, -h * 0.95); m.lineTo(w * 0.8, -h * 0.5); m.lineTo(w * 0.74, h * 0.34); m.quadraticCurveTo(0, h * 0.55, -w * 0.86, h * 0.3); m.fill();
    m.strokeStyle = 'rgba(0,0,0,0.25)'; m.lineWidth = u; m.beginPath(); m.moveTo(-w * 0.2, -h * 0.8); m.lineTo(-w * 0.05, -h * 0.1); m.lineTo(-w * 0.35, h * 0.3); m.stroke();
    m.fillStyle = lit(k.growth, 0.25, 0.5); oval(m, w * 0.3, -h * 0.55, w * 0.34, h * 0.16, 0.3); m.fill(); oval(m, -w * 0.5, h * 0.12, w * 0.22, h * 0.13); m.fill(); m.restore();
  }
  function props(v, w, x, y, X, Y, p, c, T) {
    var m = v.m, k = w.level.look, sky = !!w.level.sky, i;
    if (T.tree) { m.fillStyle = 'rgba(0,0,0,0.22)'; oval(m, X + p * 0.62, Y + p * 0.66, p * 0.5, p * 0.42); m.fill(); m.strokeStyle = lit(k.bark, -0.35); m.lineWidth = 3; for (i = 0; i < 4; i++) { var a = i * 1.57 + spot(x, y, i) * 1.2; m.beginPath(); m.moveTo(X + p / 2, Y + p / 2); m.lineTo(X + p / 2 + Math.cos(a) * p * 0.4, Y + p / 2 + Math.sin(a) * p * 0.4); m.stroke(); } m.fillStyle = lit(k.bark, -0.1); oval(m, X + p / 2, Y + p / 2, p * 0.24, p * 0.24); m.fill(); m.fillStyle = lit(k.bark, 0.3); oval(m, X + p * 0.47, Y + p * 0.46, p * 0.13, p * 0.13); m.fill(); return; }
    if (T.stone) { stone(m, x, y, X, Y, p, k, sky); return; }
    if (T.bush) {   // a thicket, not a row of bushes: each stands a little out of place, and grows into any beside it
      var jx = spot(x, y, 198) * 0.26 - 0.13, jy = spot(x, y, 199) * 0.24 - 0.12, big = 0.84 + spot(x, y, 197) * 0.3, by4 = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (o) { return w.tile(x + o[0], y + o[1]).bush; });
      m.fillStyle = 'rgba(0,0,0,0.26)'; oval(m, X + p * (0.55 + jx), Y + p * (0.62 + jy), p * 0.47 * big, p * 0.38 * big); m.fill();
      by4.forEach(function (o, n) { for (var q = 0; q < 4; q++) { var u = 0.18 + spot(x, y, 260 + n * 4 + q) * 0.64, e = 0.42 + spot(x, y, 280 + n * 4 + q) * 0.14; m.fillStyle = lit(k.leaf, spot(x, y, 300 + n * 4 + q) * 0.42 - 0.38); oval(m, X + p * (o[0] ? 0.5 + o[0] * e : u), Y + p * (o[1] ? 0.5 + o[1] * e : u), p * (0.15 + spot(x, y, 320 + q) * 0.1), p * (0.13 + spot(x, y, 330 + q) * 0.08)); m.fill(); } });
      for (i = 0; i < 9; i++) { m.fillStyle = lit(k.leaf, spot(x, y, 200 + i) * 0.52 - 0.33); oval(m, X + p * (0.5 + jx + (spot(x, y, 210 + i) - 0.5) * 0.66 * big), Y + p * (0.47 + jy + (spot(x, y, 220 + i) - 0.5) * 0.6 * big), p * (0.13 + spot(x, y, 225 + i) * 0.12), p * (0.11 + spot(x, y, 226 + i) * 0.09)); m.fill(); }
      for (i = 0; i < 9; i++) if (spot(x, y, 250 + i) < 0.75) { m.fillStyle = sky ? 'rgba(226,190,58,0.9)' : lit(k.bloom, 0.1, 0.9); m.fillRect(X + p * (0.5 + jx + (spot(x, y, 230 + i) - 0.5) * 0.78), Y + p * (0.46 + jy + (spot(x, y, 240 + i) - 0.5) * 0.72), 2, 2); }
      return;
    }
    if (T.low) {   // stones laid dry, along whichever way the wall runs
      var h = w.tile(x - 1, y).low || w.tile(x + 1, y).low, vv = w.tile(x, y - 1).low || w.tile(x, y + 1).low; if (!h && !vv) h = true; m.fillStyle = 'rgba(0,0,0,0.28)'; if (h) m.fillRect(X, Y + p * 0.58, p, p * 0.24); if (vv) m.fillRect(X + p * 0.56, Y, p * 0.24, p);
      var row = function (hz) { for (var r = 0; r < 2; r++) for (var q = 0; q < 5; q++) { var s = spot(x * 5 + q, y * 3 + r, hz ? 1 : 2), a = (q + (r ? 0.5 : 0)) * p / 5 - (r ? 2 : 0), b = p * (0.32 + r * 0.17); m.fillStyle = lit(k.stone, s * 0.34 - 0.28 + (r ? -0.12 : 0.05)); if (hz) m.fillRect(X + a, Y + b, p / 5 - 1, p * 0.16); else m.fillRect(X + b, Y + a, p * 0.16, p / 5 - 1); } }; if (h) row(true); if (vv) row(false); return;
    }
    if (T.tent) {
      var ox = w.tile(x - 1, y).tent && !(w.tile(x - 2, y).tent && !w.tile(x + 1, y).tent && false) ? 1 : 0, oy = w.tile(x, y - 1).tent ? 1 : 0, TX = X - ox * p, TY = Y - oy * p, P2 = p * 2; m.fillStyle = 'rgba(0,0,0,0.3)'; m.fillRect(TX + 6, TY + 8, P2 - 6, P2 - 6);
      m.fillStyle = '#7c6242'; m.beginPath(); m.moveTo(TX + 3, TY + 5); m.lineTo(TX + P2 - 4, TY + 3); m.lineTo(TX + P2 - 3, TY + p); m.lineTo(TX + 2, TY + p + 1); m.fill(); m.fillStyle = '#5d4830'; m.beginPath(); m.moveTo(TX + 2, TY + p); m.lineTo(TX + P2 - 3, TY + p); m.lineTo(TX + P2 - 5, TY + P2 - 4); m.lineTo(TX + 5, TY + P2 - 3); m.fill(); m.strokeStyle = '#a88a5c'; m.lineWidth = 2; m.beginPath(); m.moveTo(TX + 1, TY + p); m.lineTo(TX + P2 - 2, TY + p); m.stroke(); m.strokeStyle = 'rgba(0,0,0,0.25)'; m.lineWidth = 1; for (i = 1; i < 4; i++) { m.beginPath(); m.moveTo(TX + i * P2 / 4, TY + 4); m.lineTo(TX + i * P2 / 4 + 1, TY + P2 - 4); m.stroke(); } m.fillStyle = '#1c130c'; m.beginPath(); m.moveTo(TX + P2 - 4, TY + p - 7); m.lineTo(TX + P2 - 4, TY + p + 7); m.lineTo(TX + P2 - 13, TY + p); m.fill(); return;
    }
    if (T.wheel) { m.fillStyle = lit(k.stone, -0.5); m.fillRect(X + 2, Y + 4, p - 4, p - 6); m.fillStyle = lit(k.stone, -0.25); m.fillRect(X + 2, Y + 4, p - 4, p * 0.5); m.save(); m.translate(X + p / 2, Y + p * 0.5); m.rotate(T.turned ? 0.4 : 0); m.strokeStyle = T.turned ? '#c9a45a' : '#8a6a3c'; m.lineWidth = 3; m.beginPath(); m.arc(0, 0, p * 0.33, 0, TAU); m.stroke(); m.lineWidth = 2; for (i = 0; i < 6; i++) { m.rotate(TAU / 6); m.beginPath(); m.moveTo(0, 0); m.lineTo(p * 0.42, 0); m.stroke(); } m.fillStyle = '#3a2c1a'; oval(m, 0, 0, 4, 4); m.fill(); m.restore(); return; }
    if (T.plate) { m.fillStyle = 'rgba(0,0,0,0.5)'; m.fillRect(X + p * 0.12, Y + p * 0.12, p * 0.76, p * 0.76); m.fillStyle = lit(k.stone, 0.08); m.fillRect(X + p * 0.16, Y + p * 0.15, p * 0.68, p * 0.66); m.strokeStyle = lit(k.stone, -0.4); m.lineWidth = 1.5; m.strokeRect(X + p * 0.28, Y + p * 0.27, p * 0.44, p * 0.42); return; }
    if (T.gate) { var ax = v.doorAxis(w, x, y); m.save(); if (ax === 'v') { m.translate(X + p / 2, Y + p / 2); m.rotate(Math.PI / 2); m.translate(-X - p / 2, -Y - p / 2); } m.fillStyle = lit(k.stone, -0.3); m.fillRect(X, Y + p * 0.28, p * 0.12, p * 0.44); m.fillRect(X + p * 0.88, Y + p * 0.28, p * 0.12, p * 0.44); m.fillStyle = 'rgba(0,0,0,0.4)'; m.fillRect(X + p * 0.12, Y + p * 0.44, p * 0.76, p * 0.14); for (i = 0; i < 6; i++) { m.fillStyle = T.open ? 'rgba(0,0,0,0.55)' : '#8c949a'; oval(m, X + p * (0.19 + i * 0.125), Y + p * 0.5, T.open ? 1.6 : 2.4, T.open ? 1.6 : 2.4); m.fill(); } if (!T.open) { m.fillStyle = '#6a7278'; m.fillRect(X + p * 0.12, Y + p * 0.47, p * 0.76, 2); } m.restore(); return; }
    if (T.planks) { var hz = w.tile(x - 1, y).planks || w.tile(x + 1, y).planks || (!w.tile(x - 1, y).wet && !w.tile(x - 1, y).bog) || (!w.tile(x + 1, y).wet && !w.tile(x + 1, y).bog); if (w.tile(x, y - 1).planks || w.tile(x, y + 1).planks) hz = !!(w.tile(x - 1, y).planks || w.tile(x + 1, y).planks); for (i = 0; i < 5; i++) { m.fillStyle = lit(k.wood, spot(x * 3 + i, y, 5) * 0.4 - 0.2); if (hz) m.fillRect(X + i * p / 5, Y + p * 0.12 + spot(x + i, y, 6) * 2, p / 5 - 1, p * 0.74); else m.fillRect(X + p * 0.12 + spot(x + i, y, 6) * 2, Y + i * p / 5, p * 0.74, p / 5 - 1); } m.fillStyle = 'rgba(0,0,0,0.3)'; if (hz) { m.fillRect(X, Y + p * 0.22, p, 1); m.fillRect(X, Y + p * 0.74, p, 1); } else { m.fillRect(X + p * 0.22, Y, 1, p); m.fillRect(X + p * 0.74, Y, 1, p); } return; }
    if (T.cover) { for (i = 0; i < 8; i++) frond(m, X + spot(x, y, 300 + i) * p, Y + spot(x, y, 310 + i) * p, (5 + spot(x, y, 320 + i) * 7), spot(x, y, 330 + i) * TAU, lit(k.growth, spot(x, y, 340 + i) * 0.5 - 0.3)); }
  }
  function frond(m, x, y, l, a, c) { m.strokeStyle = c; m.lineWidth = l * 0.13; m.beginPath(); m.moveTo(x, y); m.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6 - l * 0.2, x + Math.cos(a) * l, y + Math.sin(a) * l); m.stroke(); for (var i = 1; i < 5; i++) { var q = i / 5, bx = x + Math.cos(a) * l * q, by = y + Math.sin(a) * l * q - l * 0.12 * Math.sin(q * 3.1), s = l * 0.3 * (1.1 - q); m.beginPath(); m.moveTo(bx, by); m.lineTo(bx + Math.cos(a + 1.1) * s, by + Math.sin(a + 1.1) * s); m.moveTo(bx, by); m.lineTo(bx + Math.cos(a - 1.1) * s, by + Math.sin(a - 1.1) * s); m.stroke(); } }

  V.attach = function (w) {
    this.lazy = null;
    if (w.level) {
      var s = LV.hashOf(w.level.name), k = w.level.look, h = this.hues = {}; this.land = { big: LV.noise(s + 1, 7), fine: LV.noise(s + 2, 0.7), bloom: LV.noise(s + 3, 3.4), wx: LV.noise(s + 4, 1.1), wy: LV.noise(s + 5, 1.1) };
      Object.keys(k).forEach(function (n) { h[n] = rgb(k[n]); }); h.foam = mixc(h.shallow, [235, 245, 240], 0.55); this.canopy = null; this.gaits = {}; this.lazy = 'all';
    }
    was.attach.call(this, w);
    if (w.explored) for (var i = 0; i < w.explored.length; i++) if (w.explored[i]) this.ex.fillRect(i % w.W, (i / w.W) | 0, 1, 1);   // a level come back to is remembered
    if (!w.level) return;
    this.lazy = new Uint8Array(w.W * w.H); this.trees = []; for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) if (w.g[y][x] === 'Y') this.trees.push([x + 0.5, y + 0.5, 0.95 + spot(x, y, 77) * 0.5, Math.floor(spot(x, y, 78) * 3)]);
    this.leaves(w); this.mounds(w);
  };
  /* a barrow from outside is a green mound with a door in it; its inside is seen only by whoever is in it. Each roofed place is
     one mound, drawn once, higher in the middle; 'known' once any of it has been seen */
  V.mounds = function (w) {
    this.roofs = []; if (!w.roof || !w.level.sky) return; var seen = {}, self = this, k = w.level.look;
    for (var y0 = 0; y0 < w.H; y0++) for (var x0 = 0; x0 < w.W; x0++) {
      if (!w.roof[y0 * w.W + x0] || seen[x0 + ',' + y0]) continue; var q = [[x0, y0]], at = {}, a = x0, b = y0, c = x0, d = y0; seen[x0 + ',' + y0] = 1;
      for (var i = 0; i < q.length; i++) { var x = q[i][0], y = q[i][1]; at[x + ',' + y] = 1; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var n = (x + o[0]) + ',' + (y + o[1]); if (seen[n] || x + o[0] < 0 || y + o[1] < 0 || x + o[0] >= w.W || y + o[1] >= w.H || !w.roof[(y + o[1]) * w.W + x + o[0]]) return; seen[n] = 1; q.push([x + o[0], y + o[1]]); }); }
      var S = 8, cv = document.createElement('canvas'); cv.width = (c - a + 3) * S; cv.height = (d - b + 3) * S; var m = cv.getContext('2d'), im = m.createImageData(cv.width, cv.height), N = this.land, isR = function (px, py) { return !!at[Math.floor(px) + ',' + Math.floor(py)]; }, cx = (a + c + 1) / 2, cy = (b + d + 1) / 2, rx = (c - a + 1) / 2 + 0.35, ry = (d - b + 1) / 2 + 0.3;
      for (var j = 0; j < cv.height; j++) for (i = 0; i < cv.width; i++) {
        var wx = a - 1 + (i + 0.5) / S, wy = b - 1 + (j + 0.5) / S, ux = (wx - cx) / rx, uy = (wy - cy) / ry, r = Math.sqrt(ux * ux + uy * uy) + (N.wx(wx, wy) - 0.5) * 0.14, o = (j * cv.width + i) * 4, tx = Math.floor(wx), ty = Math.floor(wy);
        if (!(r < 1.02 || (isR(wx, wy) && r < 1.25))) { im.data[o + 3] = 0; continue; }
        var h = Math.max(0, 1 - r), sl = 0.92 + h * 0.5 - (uy * 0.34 + ux * 0.2), col = mixc(rgb(k.ground), rgb(k.earth), Math.max(0, N.big(wx, wy) - 0.45) * 0.7), f = sl * (0.84 + N.fine(wx, wy) * 0.32) * (r > 0.94 && r < 1.02 ? 0.68 : r >= 1.02 ? 0.9 : 1);
        im.data[o] = Math.min(255, col[0] * f); im.data[o + 1] = Math.min(255, col[1] * f); im.data[o + 2] = Math.min(255, col[2] * f); im.data[o + 3] = 255;
      }
      m.putImageData(im, 0, 0); this.roofs.push({ cv: cv, x: a - 1, y: b - 1, w: c - a + 3, h: d - b + 3, tiles: q, doors: q.filter(function (t) { if (!w.tile(t[0], t[1]).door) return false; return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (o) { var X = t[0] + o[0], Y = t[1] + o[1]; return !w.roof[Y * w.W + X] && !w.tile(X, Y).solid; }); }) });
    }
  };
  V.under = function (w) { var h = w.leader(); return !!(h && w.roof && w.roof[Math.floor(h.y) * w.W + Math.floor(h.x)]); };
  /* a level's land is painted as it comes into view, the nearest first, so a phone opens a wide level at once */
  V.update = function (w, dt) {
    was.update.call(this, w, dt); if (!w.level || !this.lazy || this.lazy === 'all') return;
    /* what is in view first, most of it at once as a level opens and a little a frame after that; and while nothing in view is
       wanting, the rest of the land a few tiles a frame, so a view drawn back finds it painted and no frame is long */
    var L = this.lazy, W = w.W, b = this.bounds(w), n = 0, t0 = performance.now(), least = this.opened === L ? 60 : 300, x, y, i; if (this.opened !== L) { this.opened = L; this.rest = 0; }
    for (y = b[1]; y < b[3]; y++) for (x = b[0]; x < b[2]; x++) if (!L[y * W + x]) { this.tile(w, x, y); if (++n >= least && n % 10 === 0 && performance.now() - t0 > 8) return; }
    if (n) return;
    for (i = this.rest; i < L.length; i++) if (!L[i]) { this.tile(w, i % W, (i / W) | 0); if (++n % 5 === 0 && performance.now() - t0 > 2.5) break; }
    this.rest = i;
  };
  V.tile = function (w, x, y) {
    if (!w.level) return was.tile.call(this, w, x, y);
    if (this.lazy === 'all') return; if (this.lazy) this.lazy[y * w.W + x] = 1;
    var m = this.m, p = PRE, X = x * p, Y = y * p, c = w.ch(x, y), T = w.tile(x, y), k = w.level.look, sky = !!w.level.sky, roof = w.roof && w.roof[y * w.W + x], land = sky && !roof;
    m.save(); m.beginPath(); m.rect(X, Y, p, p); m.clip(); m.fillStyle = '#050403'; m.fillRect(X, Y, p, p);
    if ((T.wall || T.secret || T.sconce) && !(land && T.rock)) { masonry(this, w, x, y, X, Y, p, c, T); m.restore(); return; }
    var floor = !land || c === '.' || T.door || c === '>' || T.plate || T.gate || T.wheel;
    if (floor) { if (c === ',' || T.cave || w.level.made.maker === 'caves') earth(this, w, x, y, X, Y, p, k.earth); else flags(this, w, x, y, X, Y, p, k.floor); }
    if (!floor || !land) this.ground(w, x, y, X, Y, p);
    detail(this, w, x, y, X, Y, p, c, T);
    if (T.door) this.door(w, x, y, X, Y, p, c); else if (c === 's') this.arch(w, x, y, X, Y, p); else if (T.stairs && !(sky && c === '<')) this.stairs(X, Y, p, T.stairs); else if (T.cliff || T.rope) this.cliff(X, Y, p, T.rope);
    else if (T.stairs) { m.fillStyle = 'rgba(0,0,0,0.3)'; oval(m, X + p * 0.62, Y + p * 0.66, 10, 6, 0.6); m.fill(); m.fillStyle = lit(k.stone, -0.3); m.beginPath(); m.moveTo(X + 9, Y + 25); m.lineTo(X + 9, Y + 10); m.quadraticCurveTo(X + 16, Y + 1, X + 23, Y + 10); m.lineTo(X + 23, Y + 25); m.fill(); m.fillStyle = lit(k.stone, 0.18); m.beginPath(); m.moveTo(X + 10.5, Y + 20); m.lineTo(X + 10.5, Y + 10.5); m.quadraticCurveTo(X + 16, Y + 3, X + 21.5, Y + 10.5); m.lineTo(X + 21.5, Y + 20); m.fill(); m.strokeStyle = 'rgba(0,0,0,0.5)'; m.lineWidth = 1.4; m.beginPath(); m.moveTo(X + 13, Y + 12); m.lineTo(X + 19, Y + 12); m.moveTo(X + 13, Y + 15.5); m.lineTo(X + 18, Y + 15.5); m.stroke(); }
    else props(this, w, x, y, X, Y, p, c, T);
    if (!sky && !T.solid && w.tile(x, y - 1).wall) { var g = m.createLinearGradient(0, Y, 0, Y + p * 0.4); g.addColorStop(0, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = g; m.fillRect(X, Y, p, p * 0.4); }
    m.restore();
  };
  /* the tops of the trees, three of a kind drawn once and laid over whoever walks beneath */
  V.leaves = function (w) {
    var k = w.level.look, sky = !!w.level.sky, S = 96; this.canopy = [0, 1, 2].map(function (n) {
      var c = document.createElement('canvas'); c.width = c.height = S; var m = c.getContext('2d'), i;
      if (sky) for (i = 0; i < 46; i++) { var a = spot(n, i, 1) * TAU, r = Math.sqrt(spot(n, i, 2)) * 34, z = 7 + spot(n, i, 3) * 7; m.fillStyle = lit(k.leaf, (i / 46) * 0.5 - 0.42 + (spot(n, i, 4) - 0.5) * 0.16, 0.96); oval(m, 48 + Math.cos(a) * r, 48 + Math.sin(a) * r - i * 0.06, z, z * 0.85, a); m.fill(); }
      else { m.fillStyle = 'rgba(0,0,0,0.3)'; oval(m, 50, 53, 40, 38); m.fill(); var g = m.createRadialGradient(42, 38, 4, 48, 48, 42); g.addColorStop(0, lit(k.leaf, 0.5)); g.addColorStop(0.7, lit(k.leaf, 0)); g.addColorStop(1, lit(k.leaf, -0.45)); m.fillStyle = g; oval(m, 48, 48, 40, 38); m.fill(); for (i = 0; i < 9; i++) { var b = spot(n, i, 5) * TAU, q = Math.sqrt(spot(n, i, 6)) * 31; m.fillStyle = lit(k.bloom, 0.3, 0.8); oval(m, 48 + Math.cos(b) * q, 48 + Math.sin(b) * q, 2.5 + spot(n, i, 7) * 4, 2 + spot(n, i, 8) * 3.4, b); m.fill(); } }
      return c;
    });
  };

  /* ---------- the creatures, from above: x forward, their legs and wings going as they go ---------- */
  function gait(v, b) { var G = v.gaits || (v.gaits = {}), g = G[b.id] || (G[b.id] = { x: b.x, y: b.y, ph: 0, sp: 0 }), d = Math.hypot(b.x - g.x, b.y - g.y); if (d > 1.5) d = 0; g.ph += d * 5.2 / Math.max(0.3, b.r * 2.4); g.sp += ((d > 0.003 ? 1 : 0) - g.sp) * 0.16; g.x = b.x; g.y = b.y; return g; }
  var PLAN = {
    beast: function (c, r, C, X, s) {
      var i, sw = Math.sin(s.ph) * s.sp, put = s.k === 'windup' ? -0.16 * s.p : s.k === 'recover' ? 0.22 * (1 - s.p) : s.k === 'paw' ? -0.1 + Math.sin(s.t * 26) * 0.03 : 0;
      c.strokeStyle = lit(C[1], -0.1); c.lineWidth = r * 0.27; c.lineCap = 'round';
      for (i = 0; i < 4; i++) { var fr = i < 2, sd = i % 2 ? 1 : -1, dir = (fr ? 1 : -1) * sd, lx = r * (fr ? 0.7 : -0.8), fx = s.k === 'paw' && i === 0 ? Math.sin(s.t * 22) * r * 0.4 : sw * dir * r * 0.62; c.beginPath(); c.moveTo(lx, sd * r * 0.36); c.lineTo(lx + fx + r * 0.1, sd * r * 0.82); c.stroke(); }
      c.strokeStyle = X.brush ? C[0] : C[1]; c.lineWidth = X.brush ? r * 0.4 : r * 0.15; c.beginPath(); c.moveTo(-r * 1.15, 0); c.quadraticCurveTo(-r * 1.7, Math.sin(s.t * 3 + s.j) * r * 0.4, -r * (X.brush ? 2.1 : 1.8), Math.sin(s.t * 3 + s.j + 0.7) * r * 0.55); c.stroke();
      c.fillStyle = C[0]; oval(c, -r * 0.2, 0, r * 1.15, r * 0.6); c.fill(); c.fillStyle = lit(C[1], 0, 0.55); oval(c, -r * 0.34, 0, r * 0.86, r * 0.3); c.fill(); c.fillStyle = lit(C[0], 0.08); oval(c, r * 0.5, 0, r * 0.62, r * 0.62); c.fill();
      if (X.mane) { c.strokeStyle = lit(C[1], -0.2); c.lineWidth = r * 0.12; for (i = 0; i < 7; i++) { var mx = -r * 0.7 + i * r * 0.24; c.beginPath(); c.moveTo(mx, -r * 0.16); c.lineTo(mx - r * 0.12, 0); c.lineTo(mx, r * 0.16); c.stroke(); } }
      c.save(); c.translate(r * 1.12 + put, 0); c.fillStyle = lit(C[0], -0.12); c.beginPath(); c.moveTo(-r * 0.12, -r * 0.2); c.lineTo(-r * 0.34, -r * 0.52); c.lineTo(r * 0.12, -r * 0.34); c.moveTo(-r * 0.12, r * 0.2); c.lineTo(-r * 0.34, r * 0.52); c.lineTo(r * 0.12, r * 0.34); c.fill();
      c.fillStyle = lit(C[0], 0.14); oval(c, 0, 0, r * 0.48, r * 0.38); c.fill(); c.fillStyle = lit(C[0], -0.06); oval(c, r * 0.42, 0, r * 0.34, r * (X.tusks ? 0.24 : 0.17)); c.fill(); c.fillStyle = lit(C[1], -0.4); oval(c, r * 0.7, 0, r * 0.08, r * 0.1); c.fill();
      if (X.tusks) { c.strokeStyle = '#efe7d2'; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(r * 0.42, -r * 0.2); c.quadraticCurveTo(r * 0.66, -r * 0.44, r * 0.86, -r * 0.3); c.moveTo(r * 0.42, r * 0.2); c.quadraticCurveTo(r * 0.66, r * 0.44, r * 0.86, r * 0.3); c.stroke(); }
      if (s.k === 'windup') { c.fillStyle = '#fff'; oval(c, r * 0.62, -r * 0.1, r * 0.06, r * 0.05); c.fill(); oval(c, r * 0.62, r * 0.1, r * 0.06, r * 0.05); c.fill(); }
      c.fillStyle = s.asleep ? lit(C[1], -0.3) : C[2]; oval(c, r * 0.16, -r * 0.2, r * 0.075, r * 0.06); c.fill(); oval(c, r * 0.16, r * 0.2, r * 0.075, r * 0.06); c.fill(); c.restore();
    },
    bird: function (c, r, C, X, s, bat) {
      var up = s.up, f = up ? (s.k === 'stoop' || s.k === 'dive' ? 0.35 : 0.62 + 0.38 * Math.sin(s.t * 13 + s.j * 5)) : 0.16, i; if (up) c.scale(1.18, 1.18);
      for (i = -1; i <= 1; i += 2) {
        c.fillStyle = lit(C[0], -0.12); c.beginPath(); c.moveTo(r * 0.5, i * r * 0.2);
        if (bat) { c.lineTo(r * 0.45, i * r * (0.5 + 2.1 * f)); c.lineTo(-r * 0.1, i * r * (0.4 + 2.3 * f)); c.quadraticCurveTo(-r * 0.1, i * r * (0.3 + 1.6 * f), -r * 0.5, i * r * (0.3 + 1.7 * f)); c.quadraticCurveTo(-r * 0.3, i * r * (0.2 + 0.9 * f), -r * 0.8, i * r * (0.2 + 0.8 * f)); c.lineTo(-r * 0.5, i * r * 0.1); }
        else { c.quadraticCurveTo(r * 0.6, i * r * (0.5 + 1.5 * f), r * 0.05, i * r * (0.45 + 2.2 * f)); c.lineTo(-r * 0.35, i * r * (0.4 + 2 * f)); c.lineTo(-r * 0.5, i * r * (0.35 + 1.5 * f)); c.lineTo(-r * 0.7, i * r * (0.3 + 1 * f)); c.lineTo(-r * 0.7, i * r * 0.15); }
        c.fill(); if (!bat) { c.fillStyle = C[1]; c.beginPath(); c.moveTo(r * 0.3, i * r * 0.2); c.lineTo(r * 0.1, i * r * (0.4 + 0.95 * f)); c.lineTo(-r * 0.3, i * r * (0.35 + 0.85 * f)); c.lineTo(-r * 0.4, i * r * 0.2); c.fill(); }
      }
      c.fillStyle = C[0]; if (!bat) { c.beginPath(); c.moveTo(-r * 0.6, 0); c.lineTo(-r * 1.75, -r * 0.28); c.lineTo(-r * 1.65, 0); c.lineTo(-r * 1.75, r * 0.28); c.fill(); } oval(c, 0, 0, r * 0.86, r * 0.42); c.fill(); c.fillStyle = lit(C[0], 0.16); oval(c, r * 0.76, 0, r * 0.32, r * 0.28); c.fill(); c.fillStyle = bat ? lit(C[1], 0.2) : '#c9b070'; c.beginPath(); c.moveTo(r * 0.98, -r * 0.12); c.lineTo(r * 1.42, 0); c.lineTo(r * 0.98, r * 0.12); c.fill(); c.fillStyle = s.asleep ? '#222' : C[2]; oval(c, r * 0.82, -r * 0.14, 0.022, 0.022); c.fill(); oval(c, r * 0.82, r * 0.14, 0.022, 0.022); c.fill();
      if (s.has) { c.fillStyle = '#ffd873'; oval(c, r * 1.45, 0, 0.06, 0.06); c.fill(); }
    },
    bat: function (c, r, C, X, s) { PLAN.bird(c, r, C, X, s, true); },
    man: function (c, r, C, X, s) {
      var sw = Math.sin(s.ph) * s.sp, i, reach = X.rags && (s.k === 'windup' || s.k === 'recover' || !s.asleep), ang = s.k === 'windup' ? 1.1 * s.p + 0.2 : s.k === 'recover' ? -1.15 * (1 - s.p) : s.k === 'aim' ? 0.5 * s.p : 0;
      if (!X.robe) for (i = -1; i <= 1; i += 2) { c.fillStyle = lit(C[1], -0.35); oval(c, sw * i * r * 0.62, i * r * 0.36, r * 0.34, r * 0.19); c.fill(); }
      if (X.cloak) { c.fillStyle = lit(C[1], 0.05); c.beginPath(); c.moveTo(r * 0.1, -r * 1.02); c.quadraticCurveTo(-r * 1.55, -r * (0.9 + sw * 0.1), -r * 1.25, 0); c.quadraticCurveTo(-r * 1.55, r * (0.9 - sw * 0.1), r * 0.1, r * 1.02); c.fill(); }
      if (X.robe) { c.fillStyle = lit(C[1], 0.1); oval(c, -r * 0.12, 0, r * 0.95, r * 1.02); c.fill(); }
      var arm = function (sd, hx, hy) { c.strokeStyle = lit(C[0], -0.22); c.lineWidth = r * 0.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, sd * r * 0.8); c.lineTo(hx, hy); c.stroke(); c.fillStyle = X.rags ? C[0] : '#c9a98a'; oval(c, hx, hy, r * 0.17, r * 0.17); c.fill(); };
      if (reach) { var g = s.k === 'windup' ? -0.25 * s.p : s.k === 'recover' ? 0.4 * (1 - s.p) : Math.sin(s.t * 2 + s.j) * 0.06; arm(-1, r * (1.05 + g), -r * 0.42); arm(1, r * (1.05 + g), r * 0.42); }
      else {
        arm(-1, r * (0.62 - sw * 0.2), -r * 0.72); c.save(); c.translate(0, r * 0.72); c.rotate(ang); arm(0.1, r * 0.72, 0);
        if (X.axe) { c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(r * 0.3, 0); c.lineTo(r * 2.4, 0); c.stroke(); c.fillStyle = '#b9c2c9'; c.beginPath(); c.moveTo(r * 2, -0.03); c.quadraticCurveTo(r * 2.3, -r * 0.8, r * 2.75, -r * 0.55); c.quadraticCurveTo(r * 2.5, 0, r * 2.75, r * 0.55); c.quadraticCurveTo(r * 2.3, r * 0.8, r * 2, 0.03); c.fill(); }
        else if (X.mace) { c.strokeStyle = '#5d4630'; c.lineWidth = 0.055; c.beginPath(); c.moveTo(r * 0.5, 0); c.lineTo(r * 1.8, 0); c.stroke(); c.fillStyle = '#98a0a6'; oval(c, r * 1.9, 0, r * 0.3, r * 0.3); c.fill(); }
        else if (X.spade) { c.strokeStyle = '#6b5236'; c.lineWidth = 0.055; c.beginPath(); c.moveTo(-r * 0.2, 0); c.lineTo(r * 2, 0); c.stroke(); c.fillStyle = '#7f878a'; c.beginPath(); c.moveTo(r * 1.9, -r * 0.32); c.lineTo(r * 2.7, -r * 0.24); c.lineTo(r * 2.85, 0); c.lineTo(r * 2.7, r * 0.24); c.lineTo(r * 1.9, r * 0.32); c.fill(); }
        else if (X.blade) { c.strokeStyle = '#a9c4c8'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(r * 0.7, 0); c.lineTo(r * 2.2, 0); c.stroke(); c.strokeStyle = '#5c6a60'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(r * 0.8, -0.08); c.lineTo(r * 0.8, 0.08); c.stroke(); }
        else if (X.staff) { c.strokeStyle = '#5b5044'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-r * 0.6, 0); c.lineTo(r * 2, 0); c.stroke(); c.fillStyle = lit(C[2], 0, 0.55 + 0.4 * (s.k === 'aim' ? s.p : 0.3)); oval(c, r * 2.05, 0, r * (0.22 + (s.k === 'aim' ? 0.24 * s.p : 0)), r * (0.22 + (s.k === 'aim' ? 0.24 * s.p : 0))); c.fill(); }
        else if (X.bell) { c.strokeStyle = '#4b4336'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(-r * 0.3, 0); c.lineTo(r * 1.6, 0); c.stroke(); c.fillStyle = '#a58a45'; c.beginPath(); c.moveTo(r * 1.35, -r * 0.16); c.lineTo(r * 2, -r * 0.42); c.lineTo(r * 2, r * 0.42); c.lineTo(r * 1.35, r * 0.16); c.fill(); c.strokeStyle = '#d8c078'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(r * 2, -r * 0.42); c.lineTo(r * 2, r * 0.42); c.stroke(); }
        else if (X.sling) { var wh = s.k === 'aim' ? s.t * 24 : 0.4; c.strokeStyle = '#c9b48a'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(r * 0.72, 0); c.lineTo(r * 0.72 + Math.cos(wh) * r * 0.95, Math.sin(wh) * r * 0.95); c.stroke(); c.fillStyle = '#8d8a82'; oval(c, r * 0.72 + Math.cos(wh) * r * 0.95, Math.sin(wh) * r * 0.95, 0.045, 0.045); c.fill(); }
        c.restore();
      }
      c.fillStyle = C[0]; oval(c, -r * 0.04, 0, r * 0.56, r * 0.96); c.fill(); c.strokeStyle = lit(C[1], 0, 0.8); c.lineWidth = 0.028; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.7); c.lineTo(r * 0.24, r * 0.62); c.stroke();
      if (X.rags) { c.strokeStyle = lit(C[1], 0.1); c.lineWidth = 0.035; for (i = 0; i < 6; i++) { var ra = i * 1.05 + s.j; c.beginPath(); c.moveTo(Math.cos(ra) * r * 0.5, Math.sin(ra) * r * 0.85); c.lineTo(Math.cos(ra) * r * 0.86, Math.sin(ra) * r * 1.16); c.stroke(); } }
      if (X.shield) { c.save(); c.rotate(s.k === 'windup' || s.k === 'recover' ? -0.75 : 0); c.strokeStyle = '#6d5030'; c.lineWidth = r * 0.36; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * 1.12, -0.95, 0.85); c.stroke(); c.strokeStyle = '#c0b28a'; c.lineWidth = 0.032; c.beginPath(); c.arc(0, 0, r * 1.28, -0.95, 0.85); c.stroke(); c.fillStyle = '#d6d2c4'; oval(c, r * 1.12, -r * 0.04, r * 0.15, r * 0.15); c.fill(); c.restore(); }
      var head = X.hood ? lit(C[1], 0.12) : X.helm ? '#8f979c' : X.mitre ? lit(C[0], 0.35) : X.rags ? lit(C[0], 0.12) : '#4a3626'; c.fillStyle = X.rags || X.mitre ? lit(C[0], 0.2) : '#c9a98a'; oval(c, r * 0.16, 0, r * 0.42, r * 0.36); c.fill(); c.fillStyle = head; oval(c, r * 0.02, 0, r * 0.45, r * 0.44); c.fill();
      if (X.helm) { c.strokeStyle = '#5f676c'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(-r * 0.4, 0); c.lineTo(r * 0.42, 0); c.stroke(); }
      if (X.crown) { c.strokeStyle = '#e2bf58'; c.lineWidth = 0.05; c.beginPath(); c.arc(r * 0.02, 0, r * 0.45, 0, TAU); c.stroke(); for (i = 0; i < 6; i++) { var ca = i * TAU / 6; c.fillStyle = '#ffe39a'; oval(c, r * 0.02 + Math.cos(ca) * r * 0.5, Math.sin(ca) * r * 0.5, 0.03, 0.03); c.fill(); } }
      if (X.mitre) { c.fillStyle = lit(C[1], 0.5); c.beginPath(); c.moveTo(r * 0.4, 0); c.lineTo(0, -r * 0.44); c.lineTo(-r * 0.95, 0); c.lineTo(0, r * 0.44); c.fill(); c.strokeStyle = '#d8c078'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(r * 0.3, 0); c.lineTo(-r * 0.8, 0); c.moveTo(-r * 0.12, -r * 0.3); c.lineTo(-r * 0.12, r * 0.3); c.stroke(); }
      if (!s.asleep) { c.fillStyle = C[2]; oval(c, r * 0.46, -r * 0.15, 0.024, 0.024); c.fill(); oval(c, r * 0.46, r * 0.15, 0.024, 0.024); c.fill(); }
    },
    crab: function (c, r, C, X, s) {
      var i, k, sw = Math.sin(s.ph * 1.4) * s.sp, up = s.k === 'windup' ? s.p : 0, sn = s.k === 'recover' ? 1 - s.p : 0; c.strokeStyle = lit(C[1], 0.1); c.lineWidth = r * 0.14; c.lineCap = 'round';
      for (k = -1; k <= 1; k += 2) for (i = 0; i < 3; i++) { var bx = r * (0.32 - i * 0.42), lift = Math.sin(s.ph * 1.4 + i * 1.6 + (k > 0 ? 1.5 : 0)) * s.sp * r * 0.22; c.beginPath(); c.moveTo(bx, k * r * 0.8); c.lineTo(bx + r * 0.1 + lift, k * r * 1.28); c.lineTo(bx - r * 0.12 + lift * 1.5, k * r * 1.62); c.stroke(); }
      for (k = -1; k <= 1; k += 2) { c.save(); c.translate(r * 0.5, k * r * 0.72); c.rotate(k * (0.5 - up * 0.75 - sn * 0.5)); c.strokeStyle = lit(C[0], -0.15); c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * (0.55 + sn * 0.3), 0); c.stroke(); c.translate(r * (0.72 + sn * 0.3), 0); c.fillStyle = lit(C[0], 0.16); oval(c, 0, 0, r * 0.36, r * 0.26); c.fill(); var o = 0.16 + up * 0.4; c.beginPath(); c.moveTo(r * 0.1, -r * 0.16); c.quadraticCurveTo(r * 0.55, -r * (0.2 + o), r * 0.78, -r * o * 0.5); c.quadraticCurveTo(r * 0.45, -r * 0.05, r * 0.2, 0); c.moveTo(r * 0.1, r * 0.16); c.quadraticCurveTo(r * 0.5, r * (0.14 + o), r * 0.7, r * o * 0.4); c.quadraticCurveTo(r * 0.45, r * 0.04, r * 0.2, 0); c.fill(); c.restore(); }
      c.fillStyle = lit(C[1], -0.1); oval(c, -r * 0.05, 0, r * 0.84, r * 1.1); c.fill(); c.fillStyle = C[0]; oval(c, -r * 0.02, 0, r * 0.74, r * 1); c.fill(); c.strokeStyle = lit(C[1], 0, 0.7); c.lineWidth = 0.035; for (i = 0; i < 3; i++) { c.beginPath(); c.arc(-r * 0.75, 0, r * (0.62 + i * 0.3), -0.95, 0.95); c.stroke(); } c.fillStyle = lit(C[0], 0.32, 0.7); for (i = 0; i < 5; i++) { oval(c, r * (0.1 - (i % 2) * 0.35), r * (i - 2) * 0.34, r * 0.07, r * 0.07); c.fill(); }
      for (k = -1; k <= 1; k += 2) { c.strokeStyle = lit(C[1], 0.1); c.lineWidth = 0.035; c.beginPath(); c.moveTo(r * 0.62, k * r * 0.2); c.lineTo(r * 0.9, k * r * 0.24); c.stroke(); c.fillStyle = s.asleep ? lit(C[1], 0) : '#fff'; oval(c, r * 0.92, k * r * 0.24, 0.036, 0.036); c.fill(); c.fillStyle = C[2]; oval(c, r * 0.95, k * r * 0.24, 0.018, 0.018); c.fill(); }
    },
    eel: function (c, r, C, X, s) {
      var n = X.long ? 12 : 9, i, q = s.k === 'windup' ? -0.2 * s.p : s.k === 'recover' ? 0.25 * (1 - s.p) : 0, pt = function (i) { return [q * (1 - i / n) - i * r * 0.72, Math.sin(s.t * 7 - i * 0.75 + s.j) * r * 0.62 * Math.min(1, i / 3) * (0.35 + 0.65 * s.sp)]; }; c.lineCap = 'round';
      for (i = n; i > 0; i--) { var a = pt(i), b = pt(i - 1), w = r * 1.25 * (1 - i / (n + 1.6)); c.strokeStyle = C[1]; c.lineWidth = w + 0.03; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } for (i = n; i > 0; i--) { var a2 = pt(i), b2 = pt(i - 1); c.strokeStyle = i % 2 || X.long ? C[0] : lit(C[1], 0.15); c.lineWidth = r * 1.05 * (1 - i / (n + 1.6)); c.beginPath(); c.moveTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
      c.fillStyle = lit(C[0], 0.12); oval(c, q + r * 0.3, 0, r * 0.72, r * 0.52); c.fill(); if (s.k === 'windup') { c.fillStyle = '#e9ded0'; c.beginPath(); c.moveTo(q + r * 0.75, -r * 0.4); c.lineTo(q + r * 1.25, -r * 0.1); c.lineTo(q + r * 0.7, 0); c.lineTo(q + r * 1.25, r * 0.1); c.lineTo(q + r * 0.75, r * 0.4); c.fill(); } c.fillStyle = C[2]; oval(c, q + r * 0.5, -r * 0.27, 0.026, 0.026); c.fill(); oval(c, q + r * 0.5, r * 0.27, 0.026, 0.026); c.fill();
    },
    leech: function (c, r, C, X, s) { var i, w = Math.sin(s.t * 5 + s.j); for (i = 4; i >= 0; i--) { c.fillStyle = lit(C[i % 2], i % 2 ? 0.25 : 0.05); oval(c, -i * r * 0.62 + r * 0.4, Math.sin(s.t * 6 - i + s.j) * r * 0.3, r * (0.72 - Math.abs(i - 2) * 0.12 + w * 0.05), r * (0.62 - Math.abs(i - 2) * 0.1)); c.fill(); } c.fillStyle = C[2]; oval(c, r * 1.05, 0, r * 0.2, r * 0.24); c.fill(); },
    wisp: function (c, r, C, X, s) { var g = c.createRadialGradient(0, 0, 0, 0, 0, r * 4), i, f = 0.8 + 0.2 * Math.sin(s.t * 9 + s.j * 3); g.addColorStop(0, lit(C[0], 0.1, 0.85 * f)); g.addColorStop(0.3, lit(C[0], 0, 0.35 * f)); g.addColorStop(1, lit(C[1], 0, 0)); c.fillStyle = g; oval(c, 0, 0, r * 4, r * 4); c.fill(); for (i = 0; i < 5; i++) { var a = s.t * (1.6 + i * 0.3) + i * 1.3 + s.j; c.fillStyle = lit(C[0], 0.2, 0.7); oval(c, Math.cos(a) * r * (1.1 + i * 0.22), Math.sin(a * 1.2) * r * (1 + i * 0.2), 0.025, 0.025); c.fill(); } c.fillStyle = C[2]; oval(c, 0, 0, r * 0.62 * f, r * 0.62 * f); c.fill(); },
    giant: function (c, r, C, X, s) {
      var sw = Math.sin(s.ph) * s.sp, i, k, raise = s.k === 'windup' || s.k === 'heave' ? s.p : 0, down = s.k === 'recover' ? 1 - s.p : 0, slab = function (x, y, a, b, rot, sh) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = lit(C[1], sh); c.beginPath(); c.moveTo(-a, -b * 0.6); c.lineTo(-a * 0.5, -b); c.lineTo(a * 0.6, -b * 0.92); c.lineTo(a, -b * 0.3); c.lineTo(a * 0.86, b * 0.7); c.lineTo(a * 0.2, b); c.lineTo(-a * 0.75, b * 0.84); c.closePath(); c.fill(); c.fillStyle = lit(C[0], sh); c.beginPath(); c.moveTo(-a * 0.8, -b * 0.5); c.lineTo(-a * 0.42, -b * 0.82); c.lineTo(a * 0.5, -b * 0.76); c.lineTo(a * 0.78, -b * 0.24); c.lineTo(a * 0.62, b * 0.44); c.lineTo(-a * 0.6, b * 0.52); c.closePath(); c.fill(); c.restore(); };
      for (k = -1; k <= 1; k += 2) slab(sw * k * r * 0.5, k * r * 0.42, r * 0.34, r * 0.24, 0.1 * k, -0.35);
      for (k = -1; k <= 1; k += 2) { c.save(); c.translate(-r * 0.02, k * r * 0.86); c.rotate(k * (0.15 + raise * 0.95 - down * 0.55) - sw * 0.2); slab(r * 0.3, 0, r * 0.32, r * 0.24, 0, -0.12); slab(r * 0.78, 0, r * 0.3, r * 0.25, 0.2 * k, -0.04); slab(r * 1.2 + down * 0.1, 0, r * 0.33, r * 0.3, -0.1 * k, 0.05); c.restore(); }
      slab(-r * 0.08, 0, r * 0.74, r * 0.98, 0, -0.06); slab(-r * 0.12, -r * 0.55, r * 0.42, r * 0.4, 0.3, 0.06); slab(-r * 0.12, r * 0.55, r * 0.42, r * 0.4, -0.2, 0.02);
      if (X.moss) for (i = 0; i < 6; i++) { c.fillStyle = 'rgba(104,120,58,0.62)'; oval(c, r * (-0.45 + (i % 3) * 0.32), r * (-0.62 + i * 0.25), r * 0.15, r * 0.11, i); c.fill(); }
      slab(r * 0.42, 0, r * 0.34, r * 0.31, 0.1, 0.1); c.fillStyle = C[2]; oval(c, r * 0.62, -r * 0.12, 0.04, 0.03); c.fill(); oval(c, r * 0.62, r * 0.12, 0.04, 0.03); c.fill(); if (s.k === 'heave' && s.p < 0.95) { slab(r * 0.9, 0, r * 0.34, r * 0.32, s.t, 0.12); }
    },
    toadstool: function (c, r, C, X, s) { var sw = Math.sin(s.ph) * s.sp, i, k, b = 1 + Math.sin(s.t * 3 + s.j) * 0.03 + (s.k === 'windup' ? 0.12 * s.p : 0); for (k = -1; k <= 1; k += 2) { c.fillStyle = lit(C[1], 0.3); oval(c, sw * k * r * 0.45, k * r * 0.42, r * 0.3, r * 0.2); c.fill(); c.strokeStyle = lit(C[1], 0.45); c.lineWidth = r * 0.22; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * 0.2, k * r * 0.7); c.lineTo(r * (0.95 + (s.k === 'recover' ? 0.35 * (1 - s.p) : 0)), k * r * 0.5); c.stroke(); } var g = c.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * b); g.addColorStop(0, lit(C[0], 0.3)); g.addColorStop(0.75, C[0]); g.addColorStop(1, C[1]); c.fillStyle = g; oval(c, 0, 0, r * b, r * b); c.fill(); for (i = 0; i < 7; i++) { var a = i * 2.4 + s.j, q = r * (0.2 + (i % 3) * 0.26); c.fillStyle = lit(C[2], 0, 0.85); oval(c, Math.cos(a) * q, Math.sin(a) * q, r * (0.09 + (i % 2) * 0.05), r * (0.08 + (i % 2) * 0.04)); c.fill(); } if (!s.asleep) { c.fillStyle = '#1a120c'; oval(c, r * 0.86, -r * 0.16, 0.03, 0.03); c.fill(); oval(c, r * 0.86, r * 0.16, 0.03, 0.03); c.fill(); } },
    spider: function (c, r, C, X, s) { var i, k, up = s.k === 'windup' ? s.p : 0; c.strokeStyle = lit(C[1], 0.1); c.lineCap = 'round'; for (k = -1; k <= 1; k += 2) for (i = 0; i < 4; i++) { var a = k * (0.45 + i * 0.55 - (i === 0 ? up * 0.35 : 0)), l = Math.sin(s.ph * 1.6 + i * 1.9 + (k > 0 ? 1 : 0)) * s.sp * 0.2, x1 = Math.cos(a + l) * r * 1.35, y1 = Math.sin(a + l) * r * 1.35, x2 = Math.cos(a + l * 1.4 + k * 0.12) * r * 2.25, y2 = Math.sin(a + l * 1.4 + k * 0.12) * r * 2.25; c.lineWidth = r * 0.15; c.beginPath(); c.moveTo(0, 0); c.lineTo(x1, y1); c.stroke(); c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = C[0]; oval(c, -r * 0.7, 0, r * 0.88, r * 0.74); c.fill(); c.fillStyle = lit(C[1], 0.3, 0.8); for (i = 0; i < 3; i++) { oval(c, -r * (0.35 + i * 0.36), 0, r * 0.12, r * (0.34 - i * 0.07)); c.fill(); } c.fillStyle = lit(C[0], -0.15); oval(c, r * 0.2, 0, r * 0.46, r * 0.42); c.fill(); for (i = 0; i < 4; i++) { c.fillStyle = s.asleep ? C[1] : C[2]; oval(c, r * (0.5 + (i % 2) * 0.07), r * (i - 1.5) * 0.15, 0.022, 0.022); c.fill(); } },
    blob: function (c, r, C, X, s) { var i, n = 9; c.fillStyle = lit(C[0], 0, 0.72); c.beginPath(); for (i = 0; i <= n; i++) { var a = i / n * TAU, q = r * (1 + 0.1 * Math.sin(s.t * 3 + i * 2.1 + s.j) + (s.k === 'windup' ? 0.14 * s.p * Math.cos(a) : 0)); if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(q, 0); } c.closePath(); c.fill(); c.strokeStyle = lit(C[1], 0.2, 0.8); c.lineWidth = 0.04; c.stroke(); c.fillStyle = lit(C[1], 0, 0.6); oval(c, -r * 0.15, 0, r * 0.4, r * 0.34); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; oval(c, r * 0.2, -r * 0.4, r * 0.2, r * 0.1, -0.5); c.fill(); c.fillStyle = C[2]; oval(c, r * 0.4, -r * 0.14, 0.03, 0.03); c.fill(); oval(c, r * 0.4, r * 0.14, 0.03, 0.03); c.fill(); }
  };
  V.drawFoe = function (ctx, w, f) {
    var K = own(f); if (!K) return was.drawFoe.call(this, ctx, w, f);
    var a = f.act, k = a ? a.k : '', p = a ? Math.min(1, a.t / a.dur) : 0, r = f.r, up = f.up || k === 'dive', g = gait(this, f), wet = K.tr.home === 'wet' && w.tile(Math.floor(f.x), Math.floor(f.y)).wet;
    if (k === 'rise') { ctx.globalAlpha = 0.35 + 0.65 * p; }
    ctx.save(); ctx.translate(f.x, f.y); ctx.fillStyle = 'rgba(0,0,0,' + (up ? 0.22 : 0.36) + ')'; if (K.look.plan !== 'wisp') { if (up) oval(ctx, 0.42, 0.72, r * 1.1, r * 0.75); else oval(ctx, 0.03, 0.09, r * 1.15, r * 0.85); ctx.fill(); }
    if (wet && K.way !== 'swims') { ctx.strokeStyle = 'rgba(210,240,235,0.35)'; ctx.lineWidth = 0.03; oval(ctx, 0, 0, r * (1.25 + 0.12 * Math.sin(this.t * 3)), r * (1.05 + 0.1 * Math.sin(this.t * 3))); ctx.stroke(); }
    ctx.rotate(f.face); if (k === 'stagger') ctx.rotate(Math.sin(this.t * 40) * 0.12);
    PLAN[K.look.plan](ctx, r, K.look.c, K.look.x, { t: this.t, j: f.ai.jit || 0, k: k, p: p, ph: g.ph, sp: k === 'rush' ? 1 : g.sp, asleep: f.ai.s === 'sleep', up: up, has: f.has });
    if (f.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (f.flash * 3.5) + ')'; oval(ctx, 0, 0, r, r); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
    if (k === 'stagger' && a.dur > 1.5) for (var i = 0; i < 3; i++) { var q = this.t * 4 + i * 2.1; ctx.fillStyle = '#ffe28a'; oval(ctx, f.x + Math.cos(q) * r, f.y - r * 0.9 + Math.sin(q) * r * 0.3, 0.045, 0.045); ctx.fill(); }
  };

  /* ---------- things on the ground, and what moves under the water ---------- */
  V.drawCont = function (ctx, c) {
    var x = c.x + 0.5, y = c.y + 0.5, i, o = c.opened; if (!{ urn: 1, coffin: 1, altar: 1, bones: 1, nest: 1 }[c.look]) return was.drawCont.call(this, ctx, c);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; oval(ctx, x + 0.03, y + 0.16, 0.36, 0.2); ctx.fill();
    if (c.look === 'urn') { ctx.fillStyle = '#6b4a38'; oval(ctx, x, y + 0.02, 0.26, 0.27); ctx.fill(); ctx.fillStyle = '#8d6549'; oval(ctx, x - 0.04, y - 0.03, 0.2, 0.2); ctx.fill(); ctx.fillStyle = o ? '#140c08' : '#5a3d2d'; oval(ctx, x, y - 0.06, 0.12, 0.1); ctx.fill(); ctx.strokeStyle = '#a98262'; ctx.lineWidth = 0.03; ctx.stroke(); }
    else if (c.look === 'coffin') { ctx.fillStyle = '#4a4f4c'; ctx.beginPath(); ctx.moveTo(x - 0.2, y - 0.42); ctx.lineTo(x + 0.2, y - 0.42); ctx.lineTo(x + 0.3, y - 0.14); ctx.lineTo(x + 0.18, y + 0.42); ctx.lineTo(x - 0.18, y + 0.42); ctx.lineTo(x - 0.3, y - 0.14); ctx.fill(); ctx.fillStyle = o ? '#0e1110' : '#6c736e'; ctx.beginPath(); ctx.moveTo(x - 0.14, y - 0.35); ctx.lineTo(x + 0.14, y - 0.35); ctx.lineTo(x + 0.22, y - 0.12); ctx.lineTo(x + 0.12, y + 0.34); ctx.lineTo(x - 0.12, y + 0.34); ctx.lineTo(x - 0.22, y - 0.12); ctx.fill(); if (!o) { ctx.strokeStyle = '#3c413e'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x, y - 0.26); ctx.lineTo(x, y + 0.2); ctx.moveTo(x - 0.11, y - 0.1); ctx.lineTo(x + 0.11, y - 0.1); ctx.stroke(); } }
    else if (c.look === 'altar') { ctx.fillStyle = '#5c6058'; ctx.fillRect(x - 0.46, y - 0.28, 0.92, 0.6); ctx.fillStyle = '#868a80'; ctx.fillRect(x - 0.42, y - 0.3, 0.84, 0.44); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.03; ctx.strokeRect(x - 0.34, y - 0.23, 0.68, 0.3); if (!o) { ctx.fillStyle = 'rgba(255,220,130,' + (0.5 + 0.3 * Math.sin(this.t * 3 + c.x)) + ')'; oval(ctx, x, y - 0.08, 0.1, 0.08); ctx.fill(); } }
    else if (c.look === 'bones') { ctx.strokeStyle = 'rgba(224,216,194,0.85)'; ctx.lineWidth = 0.05; ctx.lineCap = 'round'; for (i = 0; i < 5; i++) { var a = i * 1.25 + c.x; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 0.08, y + 0.06 + Math.sin(a) * 0.06); ctx.lineTo(x + Math.cos(a) * 0.3, y + 0.06 + Math.sin(a * 1.6) * 0.2); ctx.stroke(); } ctx.fillStyle = '#e6dfca'; oval(ctx, x + 0.12, y - 0.1, 0.12, 0.1); ctx.fill(); ctx.fillStyle = '#2a221a'; oval(ctx, x + 0.09, y - 0.09, 0.025, 0.03); ctx.fill(); oval(ctx, x + 0.16, y - 0.09, 0.025, 0.03); ctx.fill(); if (!o) { ctx.fillStyle = '#6d5a3c'; oval(ctx, x - 0.18, y + 0.02, 0.12, 0.1); ctx.fill(); } }
    else { for (i = 0; i < 14; i++) { ctx.strokeStyle = i % 2 ? '#6a5236' : '#8a7048'; ctx.lineWidth = 0.035; var b = i * 0.9; ctx.beginPath(); ctx.arc(x, y, 0.22 + (i % 4) * 0.035, b, b + 1.3); ctx.stroke(); } ctx.fillStyle = '#2a1f14'; oval(ctx, x, y, 0.17, 0.15); ctx.fill(); if (c.items.length) for (i = 0; i < Math.min(4, c.items.length + 1); i++) { ctx.fillStyle = i % 2 ? '#ffe39a' : '#bfe3ea'; oval(ctx, x + Math.cos(i * 2) * 0.07, y + Math.sin(i * 2) * 0.05, 0.035, 0.035); ctx.fill(); } }
  };
  V.drawFloorThings = function (ctx, w) {
    if (!w.level) return was.drawFloorThings.call(this, ctx, w);
    var self = this, k = w.level.look, sky = !!w.level.sky, t = this.t, b = this.bounds(w), x, y, fires = w.braziers, odd = [], plain = [];
    // the water, never quite still
    ctx.lineCap = 'round';
    for (y = b[1]; y < b[3]; y++) for (x = b[0]; x < b[2]; x++) { var T = w.tile(x, y); if (!T.wet || !w.explored[y * w.W + x]) continue; var s = spot(x, y, 9); if (s > 0.42) continue; var ph = (t * 0.22 + s * 9) % 1, al = Math.sin(ph * Math.PI) * (T.deep ? 0.16 : 0.24); ctx.strokeStyle = lit(k.shallow, 0.9, al); ctx.lineWidth = 0.03; var X = x + 0.15 + s * 1.2 + ph * 0.14, Y = y + 0.2 + spot(x, y, 10) * 0.6; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + 0.14, Y - 0.05, X + 0.3, Y); ctx.stroke(); }
    w.marks.forEach(function (m) { (m.k === 'rubble' || m.k === 'ash' ? odd : plain).push(m); });
    var all = w.marks; w.marks = plain; if (sky) w.braziers = []; try { was.drawFloorThings.call(this, ctx, w); } finally { w.marks = all; w.braziers = fires; }
    odd.forEach(function (m) { if (!w.explored[Math.floor(m.y) * w.W + Math.floor(m.x)]) return; for (var i = 0; i < (m.k === 'ash' ? 5 : 9); i++) { var a = i * 2.4 + m.a, q = m.r * (0.3 + (i % 3) * 0.4); if (m.k === 'ash') ctx.fillStyle = 'rgba(168,255,216,0.3)'; else ctx.fillStyle = lit(k.stone, (i % 3) * 0.14 - 0.3); oval(ctx, m.x + Math.cos(a) * q, m.y + Math.sin(a) * q, m.k === 'ash' ? 0.05 : 0.13 + (i % 2) * 0.08, m.k === 'ash' ? 0.04 : 0.11 + (i % 2) * 0.05, a); ctx.fill(); } });
    if (sky) fires.forEach(function (f, i) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; oval(ctx, f.x, f.y + 0.06, 0.42, 0.34); ctx.fill(); for (var j = 0; j < 9; j++) { var a = j * TAU / 9; ctx.fillStyle = j % 2 ? '#6c6a64' : '#7f7c74'; oval(ctx, f.x + Math.cos(a) * 0.38, f.y + Math.sin(a) * 0.32, 0.09, 0.075); ctx.fill(); } ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 0.09; for (j = 0; j < 3; j++) { var c = j * 1.05 + 0.3; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(c) * 0.24, f.y - Math.sin(c) * 0.2); ctx.lineTo(f.x + Math.cos(c) * 0.24, f.y + Math.sin(c) * 0.2); ctx.stroke(); } self.flame(ctx, f.x - 0.09, f.y, 0.24, i * 3); self.flame(ctx, f.x + 0.1, f.y + 0.05, 0.2, i * 3 + 1); self.flame(ctx, f.x, f.y - 0.06, 0.28, i * 3 + 2); });
    (w.dz.glows || []).forEach(function (g, i) { if (!w.explored[g[1] * w.W + g[0]]) return; for (var j = 0; j < 4; j++) { var gx = g[0] + 0.28 + spot(g[0], g[1], j) * 0.5, gy = g[1] + 0.3 + spot(g[0], g[1], j + 9) * 0.45, q = 0.07 + spot(g[0], g[1], j + 20) * 0.08; ctx.fillStyle = lit(k.glow, -0.55); ctx.fillRect(gx - 0.015, gy, 0.03, q * 1.4); ctx.fillStyle = lit(k.glow, 0.1, 0.75 + 0.2 * Math.sin(t * 2 + i + j)); oval(ctx, gx, gy, q, q * 0.75); ctx.fill(); } });
    (w.dz.ways || []).forEach(function (g, i) {   // the doorstones: two uprights and a lintel, and between them the colours of the place beyond
      if (!w.explored[g[1] * w.W + g[0]]) return; var X = g[0] + 0.5, Y = g[1] + 0.5, n = LV.wayNames(w, g[0], g[1]), c = n.length && !w.cup ? LV.hue(n[0]) : '', q, a, j;
      ctx.fillStyle = 'rgba(0,0,0,0.34)'; oval(ctx, X + 0.08, Y + 0.12, 0.78, 0.5); ctx.fill();
      if (c) { q = ctx.createRadialGradient(X, Y, 0.05, X, Y, 1.25); q.addColorStop(0, lit(c, 1.1, 0.95)); q.addColorStop(0.35, lit(c, 0.6, 0.6)); q.addColorStop(1, lit(c, 0.4, 0)); ctx.fillStyle = q; oval(ctx, X, Y, 1.25, 1.1); ctx.fill(); for (j = 0; j < 5; j++) { a = (t * 0.35 + j / 5 + i * 0.13) % 1; ctx.fillStyle = lit(c, 1.3, Math.sin(a * Math.PI) * 0.8); oval(ctx, X + Math.sin(j * 2.4 + t * 0.7) * 0.3, Y + 0.34 - a * 0.8, 0.045, 0.045); ctx.fill(); } }
      else { ctx.fillStyle = 'rgba(8,10,12,0.5)'; oval(ctx, X, Y, 0.34, 0.36); ctx.fill(); }
      [-0.56, 0.56].forEach(function (o, z) { ctx.fillStyle = lit(k.stone, -0.42); oval(ctx, X + o + 0.03, Y + 0.04, 0.2, 0.3); ctx.fill(); ctx.fillStyle = lit(k.stone, z ? 0 : 0.14); oval(ctx, X + o, Y - 0.02, 0.17, 0.26); ctx.fill(); });
      ctx.save(); ctx.translate(X, Y - 0.42); ctx.rotate((spot(g[0], g[1], 6) - 0.5) * 0.12); ctx.fillStyle = lit(k.stone, -0.36); ctx.fillRect(-0.78, -0.12, 1.56, 0.32); ctx.fillStyle = lit(k.stone, 0.2); ctx.fillRect(-0.76, -0.15, 1.52, 0.24); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.02; ctx.strokeRect(-0.76, -0.15, 1.52, 0.24); ctx.restore();
    });
    // a stone that is not a stone, and a ripple that is not the wind
    w.foes.forEach(function (f) {
      if (f.dead || !f.hid) return; var K = own(f); if (!K) return;
      if (K.tr.hides === 'stone' && w.explored[Math.floor(f.y) * w.W + Math.floor(f.x)]) { stone(ctx, Math.floor(f.x), Math.floor(f.y), f.x - 0.5, f.y - 0.5, 1, k, sky); return; }
      if (K.tr.hides !== 'water' || w.seenAt(f.x, f.y) < 0.1) return; var g = gait(self, f);
      if (g.sp > 0.3) { ctx.strokeStyle = 'rgba(220,245,240,' + (0.42 * g.sp) + ')'; ctx.lineWidth = 0.035; for (var j = 1; j < 4; j++) { var l = 0.22 * j; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(f.face - 0.5) * l, f.y - Math.sin(f.face - 0.5) * l); ctx.lineTo(f.x + Math.cos(f.face) * 0.16 * (3 - j), f.y + Math.sin(f.face) * 0.16 * (3 - j)); ctx.lineTo(f.x - Math.cos(f.face + 0.5) * l, f.y - Math.sin(f.face + 0.5) * l); ctx.stroke(); } }
      else { var q = (t * 0.45 + f.ai.jit) % 1; ctx.strokeStyle = 'rgba(210,238,232,' + (0.34 * (1 - q)) + ')'; ctx.lineWidth = 0.03; oval(ctx, f.x, f.y, 0.08 + q * 0.3, 0.06 + q * 0.22); ctx.stroke(); }
    });
  };
  V.bounds = function (w) { var c = this.centre(), z = this.cam.z; return [Math.max(0, Math.floor(this.cam.x - c.x / z) - 1), Math.max(0, Math.floor(this.cam.y - c.y / z) - 1), Math.min(w.W, Math.ceil(this.cam.x + (this.w - c.x) / z) + 1), Math.min(w.H, Math.ceil(this.cam.y + (this.h - c.y) / z) + 1)]; };
  V.drawShots = function (ctx, w) {
    was.drawShots.call(this, ctx, w); var t = this.t;
    (w.hurls || []).forEach(function (s) {
      if (s.T) { var p = Math.min(1, s.t / s.T), h = Math.sin(p * Math.PI) * 1.5; ctx.strokeStyle = 'rgba(255,110,80,' + (0.35 + 0.5 * p) + ')'; ctx.lineWidth = 0.05; oval(ctx, s.x1, s.y1, s.r, s.r); ctx.stroke(); ctx.fillStyle = 'rgba(255,60,40,0.12)'; ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; oval(ctx, s.x, s.y, 0.26, 0.2); ctx.fill(); ctx.save(); ctx.translate(s.x, s.y - h); ctx.rotate(s.t * 7); ctx.fillStyle = '#6a6860'; oval(ctx, 0, 0, 0.32, 0.28); ctx.fill(); ctx.fillStyle = '#8d8b82'; oval(ctx, -0.05, -0.05, 0.22, 0.18); ctx.fill(); ctx.restore(); return; }
      var a = Math.atan2(s.vy, s.vx);
      if (s.k === 'globe' || s.k === 'spit') { var c = s.k === 'globe' ? '#8ff0e8' : '#b8e06a'; ctx.fillStyle = lit(c, 0, 0.25); oval(ctx, s.x, s.y, 0.24, 0.24); ctx.fill(); ctx.fillStyle = lit(c, -0.1, 0.8); oval(ctx, s.x, s.y, 0.13 + 0.015 * Math.sin(t * 20), 0.13); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; oval(ctx, s.x - 0.04, s.y - 0.05, 0.035, 0.03); ctx.fill(); for (var i = 1; i < 4; i++) { ctx.fillStyle = lit(c, 0, 0.3 - i * 0.07); oval(ctx, s.x - Math.cos(a) * i * 0.13, s.y - Math.sin(a) * i * 0.13, 0.07 - i * 0.012, 0.07 - i * 0.012); ctx.fill(); } }
      else if (s.k === 'web') { ctx.strokeStyle = 'rgba(235,235,240,0.8)'; ctx.lineWidth = 0.025; for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(s.x - Math.cos(i * 0.8 + t * 5) * 0.16, s.y - Math.sin(i * 0.8 + t * 5) * 0.16); ctx.lineTo(s.x + Math.cos(i * 0.8 + t * 5) * 0.16, s.y + Math.sin(i * 0.8 + t * 5) * 0.16); ctx.stroke(); } }
      else if (s.k === 'bolt') { ctx.strokeStyle = '#d8c9a4'; ctx.lineWidth = 0.045; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.x - Math.cos(a) * 0.26, s.y - Math.sin(a) * 0.26); ctx.lineTo(s.x, s.y); ctx.stroke(); }
      else if (s.k === 'ember') { ctx.fillStyle = 'rgba(255,140,40,0.4)'; oval(ctx, s.x, s.y, 0.2, 0.2); ctx.fill(); ctx.fillStyle = '#ffe08a'; oval(ctx, s.x, s.y, 0.09, 0.09); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(200,196,184,0.35)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(s.x - Math.cos(a) * 0.36, s.y - Math.sin(a) * 0.36); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.fillStyle = '#b3afa4'; oval(ctx, s.x, s.y, 0.075, 0.075); ctx.fill(); }
    });
  };
  V.drawFx = function (ctx) {
    was.drawFx.call(this, ctx);
    this.fxs.forEach(function (f) { if (f.k !== 'burst' && f.k !== 'ring') return; var p = f.age / f.life, al = 1 - p; ctx.strokeStyle = f.c || '#fff'; ctx.globalAlpha = al * 0.8; ctx.lineWidth = 0.09 * al + 0.02; oval(ctx, f.x, f.y, f.r * (0.3 + 0.7 * p), f.r * (0.3 + 0.7 * p)); ctx.stroke(); if (f.k === 'burst') for (var i = 0; i < 9; i++) { var a = i * 0.7, q = f.r * p; ctx.fillStyle = f.c; oval(ctx, f.x + Math.cos(a) * q, f.y + Math.sin(a) * q, 0.07 * al, 0.06 * al); ctx.fill(); } ctx.globalAlpha = 1; });
  };
  V.event = function (e) { was.event.call(this, e); if (e.t === 'fx' && (e.k === 'burst' || e.k === 'ring')) e.life = 0.5; };

  /* ---------- the whole picture of a level: land, bodies, tree-tops, whoever is above them, the hour's light, the dark ---------- */
  V.render = function (w, light) {
    if (!w.level) return was.render.call(this, w, light);
    var ctx = this.ctx, cam = this.cam, z = cam.z, dpr = this.dpr, c = this.centre(), ox = c.x - cam.x * z, oy = c.y - cam.y * z, i, self = this, hour = w.hour(), sky = !!w.level.sky, b = this.bounds(w), mist = this.mist(w, hour);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = css(mist); ctx.fillRect(0, 0, this.w, this.h);
    if (b[2] > b[0] && b[3] > b[1]) { ctx.imageSmoothingEnabled = true; ctx.drawImage(this.mapCv, b[0] * PRE, b[1] * PRE, (b[2] - b[0]) * PRE, (b[3] - b[1]) * PRE, ox + b[0] * z, oy + b[1] * z, (b[2] - b[0]) * z, (b[3] - b[1]) * z); }
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * ox, dpr * oy);
    this.drawFloorThings(ctx, w);
    var low = [], high = []; w.foes.forEach(function (f) { if (!f.dead && w.visible(f)) (f.up ? high : low).push(f); }); w.heroes.forEach(function (h) { if (!h.dead && !h.out) low.push(h); }); low.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < low.length; i++) { var o = low[i]; if (o.side === 'hero') { this.drawHero(ctx, w, o); if (o.heldT > 0) { ctx.strokeStyle = 'rgba(150,215,200,0.85)'; ctx.lineWidth = 0.05; for (var q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(o.x, o.y, o.r + 0.08 + q * 0.05, this.t * 2 + q * 2, this.t * 2 + q * 2 + 1.5); ctx.stroke(); } } } else this.drawFoe(ctx, w, o); if (w.tile(Math.floor(o.x), Math.floor(o.y)).cover) this.veil(ctx, w, o); }
    this.drawShots(ctx, w); this.drawFx(ctx);
    if (sky) this.tops(ctx, w, low, b, false);
    var inside = this.under(w), known = []; if (this.roofs && !inside) this.roofs.forEach(function (r) { if (r.x > b[2] || r.y > b[3] || r.x + r.w < b[0] || r.y + r.h < b[1]) return; if (!r.known) r.known = r.tiles.some(function (q) { return w.explored[q[1] * w.W + q[0]]; }); if (!r.known) return; known.push(r); ctx.drawImage(r.cv, r.x, r.y, r.w, r.h); r.doors.forEach(function (t) { ctx.drawImage(self.mapCv, t[0] * PRE, t[1] * PRE, PRE, PRE, t[0], t[1], 1, 1); }); });
    for (i = 0; i < high.length; i++) this.drawFoe(ctx, w, high[i]);
    var day = sky ? Math.max(0, (hour.look - 0.3) / 0.7) : 0;
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < light.length; i++) { var L = light[i]; if (L.k === 'night' || L.k === 'cone') continue; var g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.R * 0.85), warm = L.c ? rgb(L.c).join(',') : L.k === 'lantern' ? '255,200,120' : '255,140,50', am = 0.12 * L.I * (1 - day * 0.75) * LV.crowd(light, i); g.addColorStop(0, 'rgba(' + warm + ',' + am + ')'); g.addColorStop(1, 'rgba(' + warm + ',0)'); ctx.fillStyle = g; this.poly(ctx, L.pts); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (sky && hour.k !== 'day') { var n = 1 - day, warmth = Math.sin(Math.min(1, Math.max(0, day)) * Math.PI); ctx.fillStyle = 'rgba(16,28,66,' + (0.34 * n) + ')'; ctx.fillRect(0, 0, this.w, this.h); ctx.fillStyle = (hour.k === 'dawn' ? 'rgba(255,190,150,' : 'rgba(255,120,50,') + (0.12 * warmth) + ')'; ctx.fillRect(0, 0, this.w, this.h); }
    this.drawMask(w, light, ox, oy, hour, mist, inside ? null : known);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(this.mask, 0, 0, this.w, this.h);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * ox, dpr * oy); if (!sky) this.tops(ctx, w, low, b, true); this.drawOver(ctx, w);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); this.drawText(ctx, w); if (sky) this.dial(ctx, w, hour);
  };
  /* treetops, or under the ground the caps of the great mushrooms, over whoever is beneath, thinned where someone is. Under the sky
     they lie in its light with the land; below, a cap stands above the shadow its own stalk throws, so it is laid over the dark and
     lit whole, as brightly as the ground round its foot */
  V.tops = function (ctx, w, low, b, below) {
    if (!this.canopy) return; var self = this;
    this.trees.forEach(function (t) {
      if (t[0] < b[0] - 1 || t[0] > b[2] + 1 || t[1] < b[1] - 1 || t[1] > b[3] + 1) return;
      var near = low.some(function (h) { return Math.hypot(h.x - t[0], h.y - t[1]) < t[2] * 0.95; }), sway = Math.sin(self.t * 0.8 + t[0]) * 0.02, a = near ? 0.42 : 0.95;
      if (below) { var v = 0; for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) if (i || j) v = Math.max(v, w.seenAt(t[0] + i, t[1] + j), w.explored[Math.floor(t[1] + j) * w.W + Math.floor(t[0] + i)] ? 0.2 : 0); t[4] = t[4] == null ? v : t[4] + (v - t[4]) * 0.18; if (t[4] < 0.02) return; a *= Math.min(1, t[4] * 1.15); }
      ctx.globalAlpha = a; ctx.drawImage(self.canopy[t[3]], t[0] - t[2] + sway, t[1] - t[2] - 0.12, t[2] * 2, t[2] * 2);
    });
    ctx.globalAlpha = 1;
  };
  V.mist = function (w, hour) { if (!w.level.sky) return [2, 3, 3]; return mixc([6, 9, 15], rgb(w.level.look.mist), Math.max(0, (hour.look - 0.3) / 0.7)); };
  V.veil = function (ctx, w, o) { var k = w.level.look, x = Math.floor(o.x), y = Math.floor(o.y); for (var i = 0; i < 7; i++) frond(ctx, o.x + (spot(x, y, 400 + i) - 0.5) * 0.8, o.y + 0.12 + spot(x, y, 410 + i) * 0.34, 0.26 + spot(x, y, 420 + i) * 0.2, spot(x, y, 430 + i) * TAU + Math.sin(this.t * 1.4 + i) * 0.08, lit(k.growth, spot(x, y, 440 + i) * 0.5 - 0.22, 0.92)); };
  V.dial = function (ctx, w, hour) {   // where the sun or the moon stands, small, at the edge
    var S = w.level.sky, T = S.day + S.dusk + S.night + S.dawn, t = ((w.t + w.sky0) % T + T) % T, x = this.w - 30, y = this.insetTop + 30, night = t > S.day + S.dusk / 2 && t < T - S.dawn / 2, len = night ? S.night + (S.dusk + S.dawn) / 2 : S.day + (S.dusk + S.dawn) / 2, p = night ? (t - S.day - S.dusk / 2) / len : ((t + S.dawn / 2) % T) / len, a = Math.PI * (1 + Math.min(1, Math.max(0, p)));
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 16, Math.PI, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.stroke(); var sx = x + Math.cos(a) * 16, sy = y + Math.sin(a) * 16; ctx.fillStyle = night ? '#dfe8f6' : '#ffd36a'; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke(); if (night) { ctx.fillStyle = 'rgba(20,28,48,0.9)'; ctx.beginPath(); ctx.arc(sx + 2.2, sy - 1.2, 4, 0, TAU); ctx.fill(); }
  };
  V.drawMask = function (w, light, ox, oy, hour, mist, known) {
    if (!w.level) return was.drawMask.call(this, w, light, ox, oy);
    var m = this.mctx, z = this.cam.z, s = 0.5, sky = !!w.level.sky, day = sky ? Math.max(0, (hour.look - 0.3) / 0.7) : 0, v, i, k, b = this.bounds(w);
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.fillStyle = css(mist); m.fillRect(0, 0, this.mask.width, this.mask.height);
    m.setTransform(z * s, 0, 0, z * s, ox * s, oy * s); m.globalCompositeOperation = 'destination-out'; m.imageSmoothingEnabled = true;
    if (!sky) { m.globalAlpha = 0.24; m.drawImage(this.exCv, 0, 0, w.W, w.H); m.globalAlpha = 1; }
    else {   // what was never seen is mist; what was seen and is not seen now lies in shade
      m.drawImage(this.exCv, 0, 0, w.W, w.H); var sh = this.shadeCv || (this.shadeCv = document.createElement('canvas')); if (sh.width !== w.W || sh.height !== w.H) { sh.width = w.W; sh.height = w.H; } var q = sh.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(this.exCv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = css(mixc([4, 6, 12], [22, 30, 26], day)); q.fillRect(0, 0, w.W, w.H);
      m.globalCompositeOperation = 'source-over'; m.globalAlpha = 0.84 - 0.42 * day; m.drawImage(sh, 0, 0, w.W, w.H); m.globalAlpha = 1; m.globalCompositeOperation = 'destination-out';
      for (v = 0; v < w.views.length; v++) { var V0 = w.views[v], g0 = m.createRadialGradient(V0.x, V0.y, 0, V0.x, V0.y, V0.R); g0.addColorStop(0, 'rgba(0,0,0,' + hour.look + ')'); g0.addColorStop(0.62, 'rgba(0,0,0,' + (hour.look * 0.96) + ')'); g0.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = g0; this.poly(m, V0.pts); m.fill(); }
      if (known) known.forEach(function (r) { m.globalAlpha = hour.look * 0.97; m.drawImage(r.cv, r.x, r.y, r.w, r.h); m.globalAlpha = 1; });
      else if (w.roof) { m.globalCompositeOperation = 'source-over'; m.fillStyle = 'rgb(3,3,4)'; for (var y = b[1]; y < b[3]; y++) for (var x = b[0]; x < b[2]; x++) if (w.roof[y * w.W + x]) { m.globalAlpha = w.explored[y * w.W + x] ? 0.8 : 1; m.fillRect(x - 0.02, y - 0.02, 1.04, 1.04); } m.globalAlpha = 1; m.globalCompositeOperation = 'destination-out'; }
    }
    m.save(); m.beginPath(); for (v = 0; v < w.views.length; v++) { var pts = w.views[v].pts; m.moveTo(pts[0], pts[1]); for (i = 2; i < pts.length; i += 2) m.lineTo(pts[i], pts[i + 1]); m.closePath(); } m.clip();
    for (k = 0; k < light.length; k++) { var L = light[k], g = m.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.R); if (L.k === 'night') { g.addColorStop(0, 'rgba(0,0,0,' + L.I + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); } else if (L.k === 'cone') { g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); } else { g.addColorStop(0, 'rgba(0,0,0,' + L.I + ')'); g.addColorStop(0.45, 'rgba(0,0,0,' + (L.I * 0.94) + ')'); g.addColorStop(0.78, 'rgba(0,0,0,' + (L.I * 0.5) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); } m.fillStyle = g; this.poly(m, L.pts); m.fill(); }
    m.restore(); m.globalCompositeOperation = 'source-over';
  };
  /* what each is about to do, shown before it does it: a ring for a toll, a lane for a run, a line for a shot, a mark for a stoop */
  V.drawOver = function (ctx, w) {
    if (!w.level) return was.drawOver.call(this, ctx, w);
    var put = []; w.foes.forEach(function (f) { if (!f.dead && f.hid) { f.dead = true; put.push(f); } }); try { was.drawOver.call(this, ctx, w); } finally { put.forEach(function (f) { f.dead = false; }); }
    w.foes.forEach(function (f) {
      var K = own(f), a = f.act; if (!K || f.dead || !a || f.hid) return; var p = Math.min(1, a.t / a.dur), red = 'rgba(255,60,40,' + (0.06 + 0.2 * p) + ')', line = 'rgba(255,110,80,' + (0.3 + 0.6 * p) + ')';
      if (a.k === 'toll') { var R = K.tr.tolls.r; ctx.fillStyle = red; oval(ctx, f.x, f.y, R, R); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.05; oval(ctx, f.x, f.y, R * (0.3 + 0.7 * p), R * (0.3 + 0.7 * p)); ctx.stroke(); }
      if (a.k === 'paw' && a.dir != null) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(a.dir); ctx.fillStyle = red; ctx.fillRect(0, -f.r, K.charge.len * (0.35 + 0.65 * p), f.r * 2); ctx.strokeStyle = line; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(K.charge.len * p - 0.3, -f.r * 0.7); ctx.lineTo(K.charge.len * p, 0); ctx.lineTo(K.charge.len * p - 0.3, f.r * 0.7); ctx.stroke(); ctx.restore(); }
      if (a.k === 'aim' && w.visible(f)) { ctx.strokeStyle = 'rgba(255,130,90,' + (0.12 + 0.4 * p) + ')'; ctx.lineWidth = 0.03; ctx.setLineDash([0.16, 0.12]); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(f.face) * K.shot.range, f.y + Math.sin(f.face) * K.shot.range); ctx.stroke(); ctx.setLineDash([]); }
      if ((a.k === 'stoop' || a.k === 'heave') && a.x != null) { ctx.strokeStyle = line; ctx.lineWidth = 0.045; var q = a.k === 'stoop' ? 0.55 : 1; oval(ctx, a.x, a.y, q * (1.5 - 0.5 * p), q * (1.5 - 0.5 * p)); ctx.stroke(); ctx.fillStyle = red; oval(ctx, a.x, a.y, q, q); ctx.fill(); }
    });
  };
  V.drawText = function (ctx, w) {
    if (!w.level) return was.drawText.call(this, ctx, w); var put = [], self = this, z = this.cam.z, me2 = w.hero(w.sel);
    if (z > 17 && !w.cup) (w.dz.ways || []).forEach(function (g) {
      if (!w.explored[g[1] * w.W + g[0]] || (me2 && Math.hypot(me2.x - g[0] - 0.5, me2.y - g[1] - 0.5) > 11)) return; var n = LV.wayNames(w, g[0], g[1]); if (!n.length) return;
      var s = self.toScreen(g[0] + 0.5, g[1] - 0.42), said = n.length > 1 ? 'More places' : LV.titleOf(n[0]); ctx.font = '600 13px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3.5; ctx.strokeText(said, s.x, s.y); ctx.fillStyle = '#f3ead6'; ctx.fillText(said, s.x, s.y);
    });
    w.foes.forEach(function (f) { if (!f.dead && f.hid) { f.dead = true; put.push(f); } }); try { was.drawText.call(this, ctx, w); } finally { put.forEach(function (f) { f.dead = false; }); } };
})(DATA, View, Levels);

/* ======================================================================================================
   6 SOUND — the levels' own small sounds, made as keel makes his, no files; Sound.add stands for his table (build-delve.mjs) */
if (typeof Sound !== 'undefined' && Sound.add) (function (S) {
  'use strict';
  var T = S.tone, N = S.noise;
  S.add({
    howl: function (v) { T('sine', 330, 610, 0.5, 0.16 * v); T('sine', 610, 420, 0.8, 0.15 * v, 0.45); T('triangle', 640, 430, 0.8, 0.04 * v, 0.47); }, whine: function (v) { T('sine', 900, 380, 0.35, 0.12 * v); },
    snort: function (v) { N(0.16, 0.3 * v, 'lowpass', 700, 260); N(0.2, 0.3 * v, 'lowpass', 600, 200, 0.2); }, squeal: function (v) { T('sawtooth', 900, 1500, 0.18, 0.08 * v); T('sawtooth', 1500, 500, 0.4, 0.09 * v, 0.16); },
    hiss: function (v) { N(0.4, 0.14 * v, 'highpass', 4200, 6000); }, caw: function (v) { T('sawtooth', 620, 420, 0.2, 0.09 * v); N(0.18, 0.09 * v, 'bandpass', 1500, 900, 0, 3); T('sawtooth', 600, 400, 0.22, 0.08 * v, 0.27); }, chatter: function (v) { for (var i = 0; i < 6; i++) N(0.035, 0.18 * v, 'bandpass', 2600, 2000, i * 0.055, 5); },
    shout: function (v) { T('sawtooth', 210, 160, 0.26, 0.12 * v); N(0.2, 0.08 * v, 'bandpass', 900, 600, 0, 2); }, grunt: function (v) { T('sawtooth', 130, 90, 0.3, 0.14 * v); }, moan: function (v) { T('sine', 190, 120, 1.1, 0.16 * v); T('triangle', 285, 178, 1, 0.05 * v, 0.05); },
    chime: function (v) { T('sine', 1180, 1180, 0.7, 0.07 * v); T('sine', 1770, 1760, 0.6, 0.05 * v, 0.12); }, rumble: function (v) { N(1.3, 0.5 * v, 'lowpass', 240, 70); T('sine', 52, 34, 1.2, 0.4 * v); }, rubble: function (v) { for (var i = 0; i < 7; i++) N(0.14, 0.34 * v, 'lowpass', 900, 240, i * 0.09); T('sine', 70, 34, 0.6, 0.4 * v); },
    splash: function (v) { N(0.3, 0.24 * v, 'bandpass', 900, 2400, 0, 0.8); N(0.25, 0.14 * v, 'lowpass', 700, 300, 0.08); }, wade: function (v) { N(0.16, 0.07 * v, 'bandpass', 700, 1300, 0, 0.9); }, squelch: function (v) { N(0.14, 0.2 * v, 'lowpass', 520, 160); T('sine', 240, 90, 0.12, 0.12 * v); }, gurgle: function (v) { for (var i = 0; i < 5; i++) T('sine', 170 + (i % 2) * 90, 110, 0.13, 0.15 * v, i * 0.1); N(0.6, 0.1 * v, 'lowpass', 420, 200); },
    clack: function (v) { T('square', 900, 700, 0.04, 0.12 * v); T('square', 760, 620, 0.04, 0.12 * v, 0.1); }, crack: function (v) { N(0.12, 0.4 * v, 'bandpass', 1900, 700, 0, 1.4); T('square', 320, 120, 0.12, 0.12 * v); }, murmur: function (v) { T('triangle', 205, 190, 0.7, 0.08 * v); T('triangle', 308, 300, 0.7, 0.05 * v, 0.1); },
    globe: function (v) { T('sine', 520, 240, 0.25, 0.14 * v); N(0.16, 0.08 * v, 'bandpass', 1400, 700); }, sling: function (v) { N(0.14, 0.18 * v, 'bandpass', 900, 3000, 0, 1.6); }, bell: function (v) { T('sine', 196, 194, 2.2, 0.34 * v); T('sine', 392, 390, 1.6, 0.13 * v); T('sine', 588, 584, 1.1, 0.08 * v); T('triangle', 98, 97, 2.2, 0.2 * v); }, bellfall: function (v) { T('sine', 196, 120, 1.6, 0.34 * v); N(0.7, 0.4 * v, 'lowpass', 900, 160); },
    wheel: function (v) { for (var i = 0; i < 6; i++) { T('square', 120 - i * 4, 90, 0.07, 0.1 * v, i * 0.13); N(0.07, 0.14 * v, 'bandpass', 900, 500, i * 0.13, 3); } }, clank: function (v) { T('square', 260, 200, 0.12, 0.14 * v); T('triangle', 640, 600, 0.3, 0.12 * v); }, portcullis: function (v) { for (var i = 0; i < 5; i++) N(0.05, 0.2 * v, 'bandpass', 1500, 900, i * 0.07, 4); }, sluice: function (v) { N(2.6, 0.5 * v, 'lowpass', 300, 1100, 0, 0.7); T('sine', 60, 40, 2.2, 0.3 * v); }
  });
})(Sound);
