/* convo-seal.js — what a private talk is sealed with, for every page that writes one or shows one: /convo, /convo-block
 * and the live images (25 Dec 2026, lane sealed-and-writing.1; David: 'the automatic state is color key. So we color key
 * the content that is being written so that the transcript is protected. It can only be read by the participants';
 * thread:235; the design at bsp-mcp-server proposals/2026-12-25-a-talk-is-private.md).
 *
 * A PRIVATE TALK HAS A COLOUR OF ITS OWN, colour:convo-<words> (function:coloured-stigmergy). Its one key, K, is thirty-two
 * random bytes made on the recording phone as the talk begins. Every line is sealed with K before it leaves the phone,
 * as 'who: words', so the name is sealed with the words, and stands at the second it was said, one zero deeper, its two
 * stamps open. The colour's block keeps copies of K, each locked to one way in:
 *
 *   · THE TALK'S KEY, what people are given: three digits and three words. Its copy is named for the talk.
 *   · A HAND LET IN BY NAME, an AI or a person with a passport on the beach: a copy sealed to the half that passport
 *     publishes at its 9, which its own key opens with nothing said in any chat. Such a copy names nobody, and idle ones
 *     that open for no one stand beside it, always in fours, so the beach shows neither who was let in nor how many.
 *
 * WHO WAS LET IN, FOR ITS OWN PEOPLE (1 Jan 2027, lane listening.1; David: 'when I tap on it, I can see the various AI that
 * have been invited into the convo'). The names stand beside the copies, at the turn's 4, sealed with K as every line is:
 * whoever can read the talk can see which AIs are listening to it, from any phone that holds its key, and nobody else can.
 * The list is filled out with spaces to one of a few lengths, so what stands on the beach does not say how many there are.
 *
 * WHAT OPENS A TALK IS NEVER SENT TO THE BEACH. Two things are drawn from the talk's key: the pair that opens its copy of
 * K, and the latch the beach checks at each write (the beach's own seal.js, latch: Argon2id under another salt). The
 * beach is sent the latch alone, so whoever runs it can take a talk off and can read none of it.
 *
 * WHY THREE WORDS. An open talk's key only latches, and the beach refuses repeated wrong tries, so two words serve. A
 * private talk's lines stand in public, sealed, where anyone may try keys as fast as they can pay for, so its key is
 * drawn from 900 × 4,096³, near 46 bits, each try costing Argon2id's 64 MB.
 *
 * What stays open: that a talk is held, its two words, when it began, when each line fell and how long each is, how many
 * phones there are, and whether it records. Nothing here writes to a beach or to any storage but siteKeys' wrapped one.
 *
 *   convoSeal.sealedIn(text)              the colour a talk's own line, or its law's, says it is sealed in, else ''
 *   convoSeal.make(fam, word, halves)     a new key for a talk → { lock, block }: the block to found, and what this page holds
 *   convoSeal.open(fam, word, tree)       the colour's block opened with a key → lock, or null where it does not open
 *   convoSeal.latch(fam, word)            what the beach is sent for that key
 *   convoSeal.seal(lock, who, words)      one line, sealed → the envelope for the line's underscore
 *   convoSeal.tree(lock, tree, said)      a block as read, every sealed line in it opened in place; said: 'who: words' parted
 *   convoSeal.letIn(lock, ring, half)     one more hand let in → { ring, copies }: the ring to write, and the copies new in it
 *   convoSeal.stands(lock, copies, ring)  whether those copies stand in the ring as read back
 *   convoSeal.list(lock, names)           the names of those let in, sealed → what stands at the turn's 4
 *   convoSeal.names(lock, node)           those names, opened from what stands there → null where there is no list, or it does not open
 *   convoSeal.half(node)                  the half a passport's 9 publishes, or ''
 *   convoSeal.keyOf(v)                    a key as a person types, says or pastes it
 *   convoSeal.held(fam) · keep(fam, word) the key this device keeps for a talk (siteKeys, wrapped)
 *   convoSeal.fromAddress()               the key the address carried after its #, taken out of the address bar as this file loads
 *   convoSeal.link(base, words, word)     the address that opens a talk for whoever is given it
 *   convoSeal.here(fam, read, more)       the lock this page can open by itself: its address's key, the one the page around
 *                                         it holds (more), else this device's
 *   convoSeal.box(form, fam, read, done)  the box a page asks for a key in: the form's input, its button, and the line that
 *                                         says how it went (aria-live); done(lock) once it opens. The key goes nowhere else */
(function (root) {
  'use strict';
  if (root.convoSeal) return;
  var SEAL = 'https://beach.happyseaurchin.com/button/seal.js', SLOW = 'https://beach.happyseaurchin.com/button/vendor/argon2.umd.min.js';
  var MARK = /SEALED IN (colour:convo-[a-z0-9-]+)/;
  var FOURS = 4, NAMES = 240, LET_IN = 'let in by name: ';

  function wordsOf(fam) { return String(fam || '').replace(/^convo[-:]/, ''); }
  function colourOf(fam) { return 'colour:convo-' + wordsOf(fam); }
  function sealedIn(text) { var m = MARK.exec(String(text || '')); return m ? m[1] : ''; }
  /* spaces or dashes between its parts, any capitals, as a person types it from a screen or hears it said */
  function keyOf(v) {
    var s = String(v || '').trim(), m = /^(\d{3})((?:[\s\-‐-―_.,]+[a-z]+){2,3})[\s.]*$/i.exec(s);
    return m ? m[1] + '-' + m[2].toLowerCase().split(/[^a-z]+/).filter(Boolean).join('-') : s;
  }

  /* THE SLOW STEP, BESIDE THE PAGE. What is drawn from a talk's key is drawn slowly on purpose (Argon2id over 64 MB), and on
     a phone that holds a page still for a second or two, just after the press. So it is done in a worker, one a time asked,
     with the library the seal itself would load, and set where the seal looks for that library (window.hashwasm). Where a
     browser will not run one, the library is loaded here and the page does it. */
  function aside(o) {
    return new Promise(function (ok, no) {
      var at = root.URL.createObjectURL(new root.Blob(['importScripts("' + SLOW + '");onmessage=function(e){hashwasm.argon2id(e.data).then(function(h){postMessage(h)},function(x){setTimeout(function(){throw x})})}'], { type: 'text/javascript' }));
      var w = new root.Worker(at), over = function () { w.terminate(); root.URL.revokeObjectURL(at); };
      w.onmessage = function (e) { over(); ok(e.data); };
      w.onerror = function (e) { if (e.preventDefault) e.preventDefault(); over(); no(new Error('no worker')); };
      w.postMessage(o);
    });
  }
  var lib = null;
  function inPage(o) {
    return (lib || (lib = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = SLOW;
      s.onload = function () { ok(root.hashwasm); }; s.onerror = function () { lib = null; no(new Error('the seal could not be reached')); };
      document.head.appendChild(s);
    }))).then(function (h) { return h.argon2id(o); });
  }

  /* the beach's own seal, and its two libraries, ready */
  var loading = null;
  function ready() {
    if (!root.hashwasm && root.Worker && root.Blob) root.hashwasm = { argon2id: function (o) { return aside(o).catch(function () { return inPage(o); }); } };
    return (root.beachSeal ? Promise.resolve(root.beachSeal) : loading || (loading = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = SEAL; s.async = true;
      s.onload = function () { if (root.beachSeal) ok(root.beachSeal); else { loading = null; no(new Error('the seal did not load')); } };
      s.onerror = function () { loading = null; no(new Error('the seal could not be reached')); };
      (document.head || document.documentElement).appendChild(s);
    }))).then(function (S) { return S.ready().then(function () { return S; }); });
  }

  /* ── the copies of a talk's key ── */
  function shuffled(list) {
    var a = list.slice(), r = new Uint32Array(a.length);
    root.crypto.getRandomValues(r);
    for (var i = a.length - 1; i > 0; i--) { var j = r[i] % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* a copy that opens for nobody: a key nobody has, sealed to a half nobody holds */
  function idle(S) {
    return Promise.all([S.group.key(), S.group.key()]).then(function (r) { return S.colour.half(r[0]).then(function (h) { return S.group.wrap(r[1], '', h); }); });
  }
  function unnamed(S, K, halves) {
    var jobs = (halves || []).filter(Boolean).map(function (h) { return S.group.wrap(K, '', h); });
    while (!jobs.length || jobs.length % FOURS) jobs.push(idle(S));
    return Promise.all(jobs).then(shuffled);
  }
  function make(fam, word, halves, names) {
    return ready().then(function (S) {
      var K, latch, lock;
      return Promise.all([S.group.key(), S.latch(word, fam), S.pair(word, fam)])
        .then(function (r) {
          K = r[0]; latch = r[1]; lock = { fam: fam, word: word, latch: latch, keys: { '1': K }, turn: '1', S: S };
          return Promise.all([unnamed(S, K, halves), S.group.wrap(K, fam, S.b64(r[2].xpub)), S.colour.half(K), list(lock, names)]);
        })
        .then(function (r) {
          return {
            lock: lock,
            block: {
              _: 'COLOUR — the key of the private talk “' + wordsOf(fam) + '”, ' + fam + ': every line of it is sealed with this key, and only the people taking part, who hold the talk’s own key, and whoever one of them let in by name can open a copy. Latched to the talk; wiped with it.',
              '1': {
                _: 'from ' + new Date().toISOString().replace(/\.\d{3}Z$/, 'Z') + ': copies of the key at 1. The one named for the talk opens with the talk’s key; the rest name nobody, and some open for no one, so that who was let in is not said here; 4, sealed with the talk, says it to its people.',
                '1': S.group.ring(r[0].concat([r[1]]), 'the copies of this talk’s key'), '2': r[2], '4': r[3]
              }
            }
          };
        });
    });
  }
  function open(fam, word, tree) {
    word = keyOf(word);
    if (!word || !tree || typeof tree !== 'object') return Promise.resolve(null);
    return ready().then(function (S) {
      var turns = S.colour.turns(tree), keys = {};
      if (!turns.length) return null;
      var latched = S.latch(word, fam);
      latched.catch(function () {});
      return turns.reduce(function (p, t) { return p.then(function () { return S.colour.keyOf(t, word, fam); }).then(function (K) { if (K) keys[t.address] = K; }); }, Promise.resolve())
        .then(function () {
          var now = turns[turns.length - 1].address;
          return keys[now] ? latched.then(function (latch) { return { fam: fam, word: word, latch: latch, keys: keys, turn: now, S: S }; }) : null;
        });
    });
  }
  /* the latch alone: what takes a talk off, where its colour is gone already and nothing is left to open */
  function latch(fam, word) { return ready().then(function (S) { return S.latch(keyOf(word), fam); }); }
  /* the current turn's ring with one more hand let in, three idle copies beside it so that it is still counted in fours */
  function letIn(lock, ring, half) {
    return unnamed(lock.S, lock.keys[lock.turn], [half]).then(function (more) { return { copies: more, ring: lock.S.group.ring(more.concat(lock.S.group.copies(ring)), 'the copies of this talk’s key') }; });
  }
  function stands(lock, copies, ring) {
    var there = {}; lock.S.group.copies(ring).forEach(function (c) { there[c['1']] = true; });
    return copies.every(function (c) { return there[c['1']]; });
  }
  /* the names of those let in, for whoever can read the talk: sealed as its lines are, and filled out to a length that
     says nothing of how many */
  function list(lock, names) {
    var text = LET_IN + (names || []).join(', ');
    while (text.length % NAMES) text += ' ';
    return lock.S.colour.seal(text, colourOf(lock.fam), lock.turn, lock.keys[lock.turn]);
  }
  function names(lock, node) {
    if (!node || !lock.S.isEnvelope(node)) return Promise.resolve(null);
    return openLine(lock, node).then(function (text) {
      if (!text || text.indexOf(LET_IN) !== 0) return null;
      return text.slice(LET_IN.length).split(',').map(function (n) { return n.trim(); }).filter(function (n) { return /^[A-Za-z0-9_-]{1,64}$/.test(n); });
    });
  }
  function half(node) {
    if (!node || typeof node !== 'object') return '';
    if (typeof node['1'] === 'string' && typeof node['2'] === 'string') return node['2'];
    return typeof node.x25519 === 'string' ? node.x25519 : '';
  }

  /* ── the lines ── */
  function seal(lock, who, words) {
    var name = String(who || '').replace(/[:\r\n]+/g, ' ').trim() || 'someone';
    return lock.S.colour.seal(name + ': ' + words, colourOf(lock.fam), lock.turn, lock.keys[lock.turn]);
  }
  function openLine(lock, env) {
    var K = lock.keys[String(parseInt(env['9']['3'], 10))];
    return K && env['9']['2'] === colourOf(lock.fam) ? lock.S.colour.open(env, K) : Promise.resolve(null);
  }
  function tree(lock, t, said) {
    var S = lock.S;
    function put(n, text) {
      var m = said ? /^([^:\r\n]{1,60}): ([\s\S]*)$/.exec(text) : null;
      n._ = m ? m[2] : text;
      if (m && n['1'] === undefined) n['1'] = m[1];
      return n;
    }
    function walk(n) {
      if (!n || typeof n !== 'object') return Promise.resolve(n);
      var env = S.isEnvelope(n) ? n : S.isEnvelope(n._) ? n._ : null, out = {}, jobs = [];
      Object.keys(n).forEach(function (k) {
        if (env === n && (k === '_' || k === '1' || k === '2' || k === '9')) return;
        if (env && env !== n && k === '_') return;
        jobs.push(walk(n[k]).then(function (v) { out[k] = v; }));
      });
      if (env) jobs.push(openLine(lock, env).then(function (text) { if (text === null) out.shut = true; else put(out, text); }));
      return Promise.all(jobs).then(function () { return out; });
    }
    return walk(t);
  }

  /* ── the key on this device, and in an address ── */
  var KEPT = function (fam) { return 'next-latch:stack:' + fam; };   // where /convo keeps every talk's key
  function held(fam) { return root.siteKeys ? root.siteKeys.get(KEPT(fam)) || '' : ''; }
  function keep(fam, word) { return root.siteKeys ? root.siteKeys.ready().then(function () { return root.siteKeys.set(KEPT(fam), word); }) : Promise.resolve(false); }
  /* what follows the # never leaves the browser that opens an address; read once, it is taken out of the address bar, so a
     screenshot or a copied address does not carry it on */
  var ADDRESSED = (function () {
    var at = root.location, m = /(?:^#|&)k=([^&]+)/.exec((at && at.hash) || '');
    if (!m) return { key: '', words: '' };
    try { root.history.replaceState(root.history.state, '', at.pathname + at.search); } catch (e) {}
    try { return { key: keyOf(decodeURIComponent(m[1])), words: wordsOf(new URLSearchParams(at.search).get('talk')).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-') }; } catch (e) { return { key: '', words: '' }; }
  })();
  function fromAddress() { return ADDRESSED.key; }
  /* a link with a key opened where its talk stands already changes only what follows the #: the page is loaded again, to take it */
  if (root.addEventListener) root.addEventListener('hashchange', function () { if (/(?:^#|&)k=/.test(root.location.hash)) root.location.reload(); });
  function link(base, words, word) { return base + '?talk=' + encodeURIComponent(words) + (word ? '#k=' + encodeURIComponent(word) : ''); }
  function here(fam, read, more) {
    var came = ADDRESSED.words === wordsOf(fam) ? ADDRESSED.key : '';
    return (root.siteKeys ? root.siteKeys.ready() : Promise.resolve()).then(function () {
      var tries = [came, more, held(fam)].filter(function (k, i, a) { return k && a.indexOf(k) === i; });
      if (!tries.length) return null;
      return read(colourOf(fam)).then(function (t) {
        return tries.reduce(function (p, k) { return p.then(function (lock) { return lock || open(fam, k, t); }); }, Promise.resolve(null));
      });
    }).then(function (lock) { if (lock && lock.word === came) keep(fam, lock.word); return lock; });
  }
  function box(form, fam, read, done) {
    var input = form.querySelector('input'), go = form.querySelector('button'), line = form.querySelector('[aria-live]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = fam(), key = keyOf(input.value);
      if (!f || !key) { input.focus(); return; }
      go.disabled = true; line.textContent = 'Opening…';
      read(colourOf(f)).then(function (t) { return open(f, key, t); }).then(function (lock) {
        if (fam() !== f) return null;
        if (!lock) { line.textContent = 'That key does not open this talk. Check it, and try again.'; input.select(); return null; }
        input.value = ''; line.textContent = '';
        return keep(f, lock.word).catch(function () {}).then(function () { return done(lock); });
      }).catch(function () { line.textContent = 'The beach could not be reached. Try again in a moment.'; })
        .then(function () { go.disabled = false; });
    });
  }

  root.convoSeal = { ready: ready, colourOf: colourOf, sealedIn: sealedIn, keyOf: keyOf, make: make, open: open, latch: latch, letIn: letIn, stands: stands, list: list, names: names, half: half,
    seal: seal, tree: tree, held: held, keep: keep, fromAddress: fromAddress, link: link, here: here, box: box };
})(typeof window !== 'undefined' ? window : globalThis);
