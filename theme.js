/* theme.js — pick the register before first paint, and give the reader the switch.
 *
 * Loaded SYNCHRONOUSLY in <head>, above everything: the attribute has to be on
 * <html> before the first paint or the page flashes the wrong register on every
 * load, which is worse than not offering the choice at all.
 *
 * A stored choice always wins. With none stored, the reader's own system
 * preference decides — asking the operating system is better manners than
 * imposing a default and making them click.
 */
(function(){
  'use strict';
  var KEY = 'view:theme';

  function stored(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function prefersLight(){
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  }
  function apply(t){ document.documentElement.setAttribute('data-theme', t); }

  var saved = stored();
  apply(saved === 'light' || saved === 'dark' ? saved : (prefersLight() ? 'light' : 'dark'));

  /* A DROPPED STYLESHEET IS ASKED FOR ONCE MORE. On a weak phone signal theme.css can
   * fail while the page and its reads arrive, and the page then stands bare: every button
   * plain text, the dictation glyph as wide as the screen (a phone on /walk/leros-timeline,
   * 2026-10-27). A sheet that loaded has rules; one that failed has none. */
  window.addEventListener('load', function(){
    var links = document.querySelectorAll('link[rel="stylesheet"]');
    for (var i = 0; i < links.length; i++){
      var l = links[i];
      if (!/(^|\/)theme\.css(\?|$)/.test(l.getAttribute('href') || '')) continue;
      var ok = false;
      try { ok = !!(l.sheet && l.sheet.cssRules && l.sheet.cssRules.length); } catch(e){ ok = true; }
      if (ok) return;
      var again = document.createElement('link');
      again.rel = 'stylesheet'; again.href = '/theme.css?again=' + Date.now();
      l.parentNode.insertBefore(again, l.nextSibling);
      return;
    }
  });

  function toggle(){
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch(e){}
    /* AND IN THE PERSON'S OWN SETTINGS (David, 2026-10-18: 'the light dark theme should be in
     * options'): settings:<handle> 9.2, through the beach's voice, wherever this device knows their
     * name, so the choice follows them to every device; below, every page takes it up */
    if (window.siteVoice) window.siteVoice().then(function(v){ return v.set('9.2', next); }, function(){});
  }
  /* the person's own choice, read from their settings once the page has painted in this device's */
  window.siteTheme = {
    adopt: function(t){
      if ((t !== 'light' && t !== 'dark') || t === document.documentElement.getAttribute('data-theme')) return;
      apply(t);
      try { localStorage.setItem(KEY, t); } catch(e){}
    }
  };

  /* Follow the system while the reader has expressed no preference of their own —
   * someone whose machine turns light at sunrise should find the page has too. */
  if (!stored() && window.matchMedia){
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onChange = function(e){ if (!stored()) apply(e.matches ? 'light' : 'dark'); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  document.addEventListener('DOMContentLoaded', function(){
    var own = document.getElementById('btn-theme');
    if (own){ own.addEventListener('click', toggle); return; }   /* the page has its own */
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'btn-theme';
    b.textContent = '◐';
    b.title = 'light or dark';
    b.setAttribute('aria-label', 'switch between the light and dark register');
    b.addEventListener('click', toggle);
    /* INTO THE BAR WHERE THERE IS ONE. Floating it at top:12px right:12px put it
     * over whatever the bar already had in that corner — and once 'go' was pinned
     * to the top right, directly on top of it, at a higher layer. A page's own
     * theme button has always lived in its bar; this makes the injected one behave
     * the same, which also means it gathers into 'options' like any other control
     * rather than being a floating exception nothing else knows about. */
    var bar = document.querySelector('.bar');
    if (bar){
      /* left of go, which owns the top-right corner on every page */
      var doors = bar.querySelector('details.dd[data-doors]');
      if (doors) bar.insertBefore(b, doors); else bar.appendChild(b);
    } else { b.className = 'theme-toggle'; document.body.appendChild(b); }
  });
})();

/* ── THE KEYS THIS DEVICE KEEPS, NEVER IN PLAIN TEXT (siteKeys) — the doors' battery, 5 Nov 2026 (bsp-mcp
 * proposals/2026-11-05-the-doors-battery-minimal.md §8 item 20; spine:security-schematic 1.12 and 4.3).
 *
 * A key a person gives a page is kept on this device so they type it once (security-schematic 1.1), and it is
 * kept WRAPPED under a key the browser will not hand out: the beach's own keeping (button/seal.js keep, an AES-GCM
 * key made non-extractable and kept in this origin's IndexedDB), the same the beach's voice gives its own copies.
 * What stands in storage is ciphertext (w1.<iv>.<ct>); the key itself is held in this page's memory alone. The
 * pages name a key as they always have (passport-latch:<handle>, journal-latch:<host>:<handle>, …) and ask here:
 *
 *   siteKeys.get(name)               the key kept under the name, or ''; at once, and every key once ready() has run
 *   siteKeys.ready()                 resolves once every key this device keeps is read (a page reading one as it loads
 *                                    waits for it; a tap comes long after)
 *   siteKeys.set(name, key, { tab }) kept wrapped, for this tab alone where tab is true; '' forgets it
 *   siteKeys.del(name)               forgotten, every copy
 *   siteKeys.has(name)               whether a key stands under the name, said at once (a box's hint)
 *   siteKeys.forName(handle)         a key kept for any block named for the handle, as the voice looks for one
 *   siteKeys.able()                  whether this browser keeps keys at all, once ready() has run
 *
 * WHERE EACH NAME GOES. The five names the voice reads as keys (next-latch:<block>, mirror-latch:<block>,
 * passport-latch:<h>, lists-latch:<h>, now-latch:<h>) MOVE onto the voice's own keeping, beach-key:<block> (for
 * the last three passport:<h>, lists:<h> and now:<h>), so a key a page kept is the voice's and the voice's the
 * page's, one copy a block: wrapped where they stood, the voice would read the wrapped text as a key. Every other
 * name a key stood under (here-latch:, journal-latch:, grain-latch:, couplet-word:, shell-latch:, the keepers' next-keeper:,
 * morning-keeper: and invite-keeper:, models:key:, gallery:pass, gallery:key, gallery:place-key, group:narrator,
 * clerk-trial:anthropic-key, the presser's own key in the clerk trial, convo:elevenlabs-key, the recorder's own
 * ElevenLabs key at /convo) is
 * WRAPPED WHERE IT STANDS, under its own name, in localStorage, or sessionStorage for a tab. Where two old names held
 * different keys for one block, the second stands beside the first as a spare (beach-spare:<old name>), read back
 * under its own name until a key is next given for that block, so no key anyone kept is lost.
 *
 * THE MOVE ON LOAD reads each plain copy, wraps it, and deletes the plain copy. A browser that cannot wrap (no
 * IndexedDB, no SubtleCrypto) keeps what it kept, as it kept it, and is given nothing new to keep, as the voice does.
 * Once a browser has wrapped a key here (site-keys:able), the names the voice reads move at once, as this file
 * loads and before any voice on the page reads storage, to the voice's own name for the block, so whichever wraps
 * them first, this page or the voice, finds them there; everything else is wrapped as soon as the seal has loaded.
 * mindflow's key (mindflow-api-key) is kept by mindflow's own pages, which load no theme.js. */
(function(){
  'use strict';
  var SEAL = 'https://beach.happyseaurchin.com/button/seal.js';
  var ABLE = 'site-keys:able', SPARE = 'beach-spare:';
  var MOVES = /^(next-latch|mirror-latch|passport-latch|lists-latch|now-latch):(.+)$/;
  var WRAPS = /^(?:here-latch:|journal-latch:|grain-latch:|couplet-word:|shell-latch:|next-keeper:|morning-keeper:|invite-keeper:|models:key:).+|^gallery:(?:pass|key|place-key)$|^group:narrator$|^clerk-trial:anthropic-key$|^convo:elevenlabs-key$/;
  var MEM = {}, TAB = {}, GONE = {}, READY = null, ABLE_NOW = false, sealP = null;

  function store(tab){ try { return tab ? window.sessionStorage : window.localStorage; } catch(e){ return null; } }
  function rd(st, k){ try { return st ? st.getItem(k) : null; } catch(e){ return null; } }
  function wr(st, k, v){ try { if (st) st.setItem(k, v); } catch(e){} }
  function rm(st, k){ try { if (st) st.removeItem(k); } catch(e){} }
  function names(st){ var out = []; try { for (var i = 0; st && i < st.length; i++) out.push(st.key(i)); } catch(e){} return out; }
  function wrapped(v){ return typeof v === 'string' && v.indexOf('w1.') === 0; }
  function plain(v){ return typeof v === 'string' && v && !wrapped(v) ? v : ''; }
  /* the voice's own name for the key an old name held: beach-key:<the block it latches> */
  function moved(name){
    var m = MOVES.exec(String(name || ''));
    if (!m) return '';
    return 'beach-key:' + (m[1] === 'passport-latch' ? 'passport:' : m[1] === 'lists-latch' ? 'lists:' : m[1] === 'now-latch' ? 'now:' : '') + m[2];
  }
  function isKey(name){ return !!moved(name) || WRAPS.test(String(name || '')); }

  /* AT ONCE, AS THIS FILE LOADS: an old name the voice reads moves to beach-key:<block>, or, where that block already
   * holds another key, beside it as a spare, compared once both can be read; a write that did not take leaves the old
   * name standing. Only where this browser has wrapped a key before, so a browser that cannot never meets a voice that
   * drops a plain key it cannot wrap. */
  (function moveNow(){
    var st = store(false);
    if (rd(st, ABLE) !== '1') return;
    names(st).forEach(function(n){
      var to = moved(n), v = to ? plain(rd(st, n)) : '';
      if (!v) return;
      var cur = rd(st, to);
      if (cur == null) wr(st, to, v); else if (cur !== v) wr(st, SPARE + n, v);
      if (cur === v || rd(st, to) === v || rd(st, SPARE + n) === v) rm(st, n);
    });
  })();

  function seal(){
    if (window.beachSeal) return Promise.resolve(window.beachSeal);
    if (sealP) return sealP;
    sealP = new Promise(function(ok, no){
      var s = document.createElement('script');
      s.src = SEAL; s.async = true;
      s.onload = function(){ if (window.beachSeal) ok(window.beachSeal); else { sealP = null; no(new Error('the seal did not load')); } };
      s.onerror = function(){ sealP = null; no(new Error('could not load ' + SEAL)); };
      (document.head || document.documentElement).appendChild(s);
    });
    return sealP;
  }
  function settled(jobs){ return Promise.all(jobs.map(function(j){ return Promise.resolve(j).catch(function(){}); })); }
  /* what was not moved at once (the first page on this browser, before it had wrapped anything) is moved now; an old name
   * that a voice on this page may already have read as a key stands until the next page, which moves it before any voice */
  function migrate(S){
    var st = store(false), jobs = [];
    names(st).forEach(function(n){
      var to = moved(n), v = to ? plain(rd(st, n)) : '';
      if (!v) return;
      var cur = rd(st, to);
      jobs.push((cur === v ? Promise.resolve(true) : S.keep.wrap(v).then(function(w){
        if (rd(st, n) !== v) return false;                       // given or forgotten meanwhile: that stands
        var now = rd(st, to);
        if (now == null || plain(now) === v){ wr(st, to, w); return rd(st, to) === w; }
        wr(st, SPARE + n, w); return rd(st, SPARE + n) === w;
      })).then(function(done){ if (done && !window.beachVoice && rd(st, n) === v) rm(st, n); }));
    });
    [false, true].forEach(function(tab){
      var s = store(tab);
      names(s).forEach(function(n){
        var v = WRAPS.test(n) ? plain(rd(s, n)) : '';
        if (v) jobs.push(S.keep.wrap(v).then(function(w){ if (rd(s, n) === v) wr(s, n, w); }));
      });
    });
    return settled(jobs);
  }
  /* every key kept, opened into this page's memory; a plain one met here (a name just moved) wrapped where it stands */
  function readAll(S){
    var jobs = [];
    [false, true].forEach(function(tab){
      var s = store(tab), into = tab ? TAB : MEM;
      names(s).forEach(function(n){
        if (!(WRAPS.test(n) || (!tab && /^beach-(key|spare):/.test(n)))) return;
        var v = rd(s, n);
        if (plain(v)){
          if (!(n in into) && !GONE[n]) into[n] = v;
          jobs.push(S.keep.wrap(v).then(function(w){ if (rd(s, n) === v) wr(s, n, w); }));
        } else if (wrapped(v)) jobs.push(S.keep.unwrap(v).then(function(t){ if (t !== null && !(n in into) && !GONE[n] && rd(s, n) === v) into[n] = t; }));
      });
    });
    return settled(jobs).then(function(){
      /* a spare that agrees with its block's key is no spare */
      Object.keys(MEM).forEach(function(n){
        if (n.indexOf(SPARE) !== 0 || MEM[moved(n.slice(SPARE.length))] !== MEM[n]) return;
        delete MEM[n]; rm(store(false), n);
      });
    });
  }
  function ready(){
    if (READY) return READY;
    READY = seal().then(function(S){
      if (!S.keep || !S.keep.able()) return;
      return S.keep.wrap('able').then(function(w){ return S.keep.unwrap(w); }).then(function(t){
        if (t !== 'able') return;
        ABLE_NOW = true; wr(store(false), ABLE, '1');
        return migrate(S).then(function(){ return readAll(S); });
      });
    }).catch(function(){}).then(function(){});
    return READY;
  }

  function get(name){
    name = String(name || '');
    var to = moved(name), st = store(false);
    if (to) return GONE[to] ? '' : (MEM[SPARE + name] || MEM[to] || plain(rd(st, SPARE + name)) || plain(rd(st, to)) || plain(rd(st, name)) || '');
    if (WRAPS.test(name)) return GONE[name] ? '' : (MEM[name] || TAB[name] || plain(rd(st, name)) || plain(rd(store(true), name)) || '');
    return rd(st, name) || '';
  }
  function has(name){
    if (get(name)) return true;
    var to = moved(name), st = store(false);
    if (to) return !GONE[to] && (rd(st, to) != null || rd(st, SPARE + name) != null);
    return WRAPS.test(String(name || '')) && !GONE[name] && (rd(st, name) != null || rd(store(true), name) != null);
  }
  function forName(handle){
    var tail = ':' + String(handle || ''), n, st = store(false), all;
    if (tail === ':') return '';
    for (n in MEM) if (n.indexOf('beach-key:') === 0 && n.slice(-tail.length) === tail && MEM[n]) return MEM[n];
    all = names(st);
    for (var i = 0; i < all.length; i++){
      n = all[i];
      if ((n.indexOf('beach-key:') === 0 || MOVES.test(n)) && n.slice(-tail.length) === tail && !GONE[moved(n) || n] && plain(rd(st, n))) return plain(rd(st, n));
    }
    return '';
  }
  function dropSpares(to){
    Object.keys(MEM).forEach(function(n){ if (n.indexOf(SPARE) === 0 && moved(n.slice(SPARE.length)) === to) delete MEM[n]; });
    var st = store(false);
    names(st).forEach(function(n){ if (n.indexOf(SPARE) === 0 && moved(n.slice(SPARE.length)) === to) rm(st, n); });
  }
  /* wrapped, once the seal is here; the newest key given wins, so an older wrap landing late never covers it */
  function keep(tab, n, v){
    return ready().then(function(){
      var S = window.beachSeal;
      if (!ABLE_NOW || !S) return false;
      return S.keep.wrap(v).then(function(w){ if ((tab ? TAB : MEM)[n] !== v) return false; wr(store(tab), n, w); return true; }, function(){ return false; });
    });
  }
  function set(name, value, opts){
    name = String(name || ''); value = value == null ? '' : String(value).trim();
    if (!value) return del(name);
    var to = moved(name), st = store(false), tab = store(true), t = !!(opts && opts.tab);
    if (to){
      /* a key just given for a block is its key: a spare beside it is no longer anyone's */
      delete GONE[to]; MEM[to] = value; dropSpares(to);
      if (rd(st, name) != null) rm(st, name);
      if (plain(rd(st, to))) rm(st, to);
      return keep(false, to, value);
    }
    if (WRAPS.test(name)){
      delete GONE[name];
      (t ? TAB : MEM)[name] = value; delete (t ? MEM : TAB)[name];
      rm(t ? st : tab, name);
      if (plain(rd(t ? tab : st, name))) rm(t ? tab : st, name);
      return keep(t, name, value);
    }
    wr(st, name, value);
    return Promise.resolve(true);
  }
  function del(name){
    name = String(name || '');
    var to = moved(name), st = store(false), tab = store(true);
    if (to){ GONE[to] = true; delete MEM[to]; rm(st, to); dropSpares(to); rm(st, name); }
    else if (WRAPS.test(name)){ GONE[name] = true; delete MEM[name]; delete TAB[name]; rm(st, name); rm(tab, name); }
    else rm(st, name);
    return Promise.resolve(true);
  }

  window.siteKeys = { get: get, set: set, del: del, has: has, ready: ready, forName: forName, isKey: isKey, able: function(){ return ABLE_NOW; }, seal: seal };
  /* a device that keeps a key reads them all straight away, so a tap never waits on the seal */
  var any = false;
  [false, true].forEach(function(tab){ names(store(tab)).forEach(function(n){ if (isKey(n) || /^beach-(key|spare):/.test(n)) any = true; }); });
  if (any) ready();
})();

/* ── THE PASS AT A MEMBERS' BEACH (sitePass) — the doors' battery, 5 Nov 2026 (§8 item 19; spine:security-schematic
 * 1.35). A beach an organisation runs for its members (pscale-beach, the members' gate) answers a stranger 401
 * members_only for every block but what its keepers mark beyond, and lists only those in its index; a member proves
 * their passport once for a pass the device keeps twelve hours, which the beach's voice keeps as beach-pass:<beach>.
 * Every page here reads and writes a beach by its address with a small client of its own, so the pass is carried
 * here, once, for all of them: a request this page makes to a beach's wire (<origin>[/w/<table>]/.well-known/
 * pscale-beach) carries the pass held for that beach as Authorization: Bearer, where it sets none itself; and the
 * door's refusal (members_only, or an index saying it is a members' beach's) is proved once more, asking nothing,
 * with a key this device keeps (a write's own key for the handle its block is named for, as the voice does; else the
 * passport's of the member the pass was last for, or of the name this device signs with), through the voice where it
 * speaks for that beach, else with the voice's own proof, kept where the voice keeps it; then made once again. A
 * beach's sub-beaches and tables are its deploy's, and share its pass.
 *
 * What cannot be passed is said in plain words, with the way in, never as nobody, nothing or a 401:
 *   sitePass.walled(origin)   that beach refused this page, and no pass was had
 *   sitePass.gated(index)     an index the page read is a members' beach's, as a stranger is shown it
 *   sitePass.wall(origin)     the words: whose beach; a member proves their key once (a button that asks for the
 *                             name and the key, proves, and reads the page again); a newcomer takes a ticket at the
 *                             beach's own app where the site knows it, else comes in by a member's invitation
 *   sitePass.prove({ beach, name, ask })    that proof, asked for, or not (ask: false)
 *   sitePass.held(origin)     the pass this device holds for that beach, { name, pass, expires }, or null
 * A page that draws no wall of its own where a beach refused it is given one, under its bar.
 *
 * WHAT A QUIET PROOF MAY SEND (eye.16, 19 Nov 2026, at David's word, from the eye seat's finding and weft's reading at
 * watch:weft 989.6: once the eye read every watched beach by itself, a members' beach run by anyone would have been sent
 * the apex's key unasked). At any beach but the apex, a key is found only where this device kept it for that beach
 * (keyFor), never the apex's key or another key for the same name; and a proof made asking nothing sends only the form
 * recorded for that beach, the derived latch where none is, never the word: the word goes to another beach's host only
 * when its holder proves there by hand, or proved there by hand before, and a refusal then stands as the page's wall. A
 * write's own key proves as before, since the write carries it to that beach itself. A read whose init says
 * prove: false (the eye's, every one of them) carries a pass this device holds and proves nothing at all: there a proof
 * is made only by the person's tap (sitePass.prove). */
(function(){
  'use strict';
  if (!window.fetch || window.sitePass) return;
  var raw = window.fetch.bind(window);
  var PASS = 'beach-pass:', WIRE = /\/\.well-known\/pscale-beach$/, APEX = 'https://beach.happyseaurchin.com';
  /* the members' beaches whose app the site knows: where anyone takes a ticket of their own (string.html DOORS) */
  var DOORS = { 'https://beach.bringingtheflavour.com': { name: 'SALT', app: 'https://www.bringingtheflavour.com/app' } };
  var MEMBERS = /\bis its members(?:'|’) beach\b/;
  var OPEN = {}, WALLED = {}, TRIED = {}, PROVING = {}, SHOWN = {}, UNTICKETED = {}, styled = false;

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(v){ return window.cleanHandle ? window.cleanHandle(v) : String(v || '').replace(/[^A-Za-z0-9_\s-]/g, '').replace(/\s+/g, ' ').trim(); }
  function signer(){ try { return clean(localStorage.getItem('render:who')); } catch(e){ return ''; } }
  /* the deploy an address belongs to: <x>.beach.<domain> and /w/<table> are the beach's own */
  function deployOf(origin){
    try {
      var u = new URL(origin, location.href), h = u.hostname, i = h.indexOf('.beach.');
      if (i > 0) h = h.slice(i + 1);
      return u.protocol + '//' + h + (u.port ? ':' + u.port : '');
    } catch(e){ return ''; }
  }
  function wireOf(url){
    try {
      var u = new URL(url, location.href);
      if (!/^https?:$/.test(u.protocol) || !WIRE.test(u.pathname)) return null;
      return { deploy: deployOf(u.origin), index: !u.searchParams.has('block') && !u.searchParams.has('tables') };
    } catch(e){ return null; }
  }
  function record(d){ try { var p = JSON.parse(localStorage.getItem(PASS + d) || 'null'); return p && p.name ? p : null; } catch(e){ return null; } }
  function live(p){ return !!(p && p.pass && Date.parse(p.expires) - Date.now() > 60000); }
  function held(origin){ var p = record(deployOf(origin || APEX)); return live(p) ? { name: p.name, pass: p.pass, expires: p.expires } : null; }
  function bodyOf(init){ try { return init && typeof init.body === 'string' ? JSON.parse(init.body) : null; } catch(e){ return null; } }
  /* the proof passes as the voice sends it: a passport's latch, and nothing else */
  function isProof(init){
    var b = bodyOf(init);
    return !!(b && /^post$/i.test((init && init.method) || '') && /^passport:/.test(String(b.block || '')) && b.content === undefined &&
      b.new_lock === undefined && b.append !== true && b.invite !== true && typeof b.secret === 'string');
  }
  function gated(index){ return !!(index && typeof index._ === 'string' && MEMBERS.test(index._)); }
  /* a member's key for this beach: the passport's own, as every page names it, at the apex; at any other beach under a name
   * that carries the beach, so a key there never stands in for the same name's key here, and only that one: the apex's
   * key, or any other kept for the name, is never offered to another beach's host (eye.16) */
  function keyName(name, d){ return 'passport-latch:' + name + (d === APEX ? '' : '@' + d.replace(/^https?:\/\//, '')); }
  function keyFor(name, d){ var K = window.siteKeys; if (!K) return ''; return d === APEX ? (K.get(keyName(name, d)) || K.forName(name)) : (K.get(keyName(name, d)) || ''); }
  /* the proof, in the form this device keeps for the name at this beach, else the derived latch first (the derived latch).
   * Made quietly (the page asking nothing) at any beach but the apex: the form recorded for that beach alone, the derived
   * latch where none is, never the word unasked; a refusal stands (eye.16) */
  function proof(d, name, key, quiet){
    var kept = formOf(d, name), strict = !!quiet && d !== APEX;
    return sealLib().then(function(S){ return S.latch(key, name); }, function(){ return ''; }).then(function(L){
      var forms = strict ? (kept === 'word' ? [key] : L ? [L] : [])
        : !L ? [key] : kept.indexOf('derived:') === 0 ? [L] : kept === 'word' ? [key, L] : [L, key], last = null;
      function one(i){
        if (i >= forms.length) return last;
        return raw(d + '/.well-known/pscale-beach', { method: 'POST', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ block: 'passport:' + name, secret: forms[i] }) })
          .then(function(r){
            return r.json().catch(function(){ return null; }).then(function(x){
              if (r.ok && x && x.pass){
                try { localStorage.setItem(PASS + d, JSON.stringify({ name: name, pass: x.pass, expires: x.expires })); } catch(e){}
                if (forms[i] === key) keepForm(d, name, 'word'); else if (kept.indexOf('derived:') !== 0) keepForm(d, name, 'derived:');
                return { ok: true, name: name, expires: x.expires };
              }
              if (r.ok) return { ok: false, open: true };
              last = { ok: false, status: r.status, code: x && x.code, error: x && (x.error || x.message) };
              return r.status === 403 ? one(i + 1) : last;
            });
          }, function(e){ return { ok: false, error: String((e && e.message) || e) }; });
      }
      return one(0);
    });
  }
  /* PROVED ONCE MORE, ASKING NOTHING — once a page for each beach */
  function reprove(w, init){
    var d = w.deploy;
    if (PROVING[d]) return PROVING[d];
    if (TRIED[d]) return Promise.resolve(null);
    TRIED[d] = true;
    var tries = [], b = bodyOf((init && init.__word) || init), rec = record(d), who = clean((rec && rec.name) || signer());
    if (b && typeof b.block === 'string' && b.block.lastIndexOf(':') > 0){
      var wk = typeof b.secret === 'string' && b.secret ? b.secret : typeof b.new_lock === 'string' ? b.new_lock : '';
      var wh = clean(b.block.slice(b.block.lastIndexOf(':') + 1));
      if (wk && wh) tries.push({ name: wh, key: wk });
    }
    PROVING[d] = (window.siteKeys ? window.siteKeys.ready() : Promise.resolve()).then(function(){
      var v = window.beachVoice;
      if (who && v && v.beach === d && typeof v.prove === 'function') tries.push({ name: who, voice: true });
      else if (who){ var k = keyFor(who, d); if (k && !tries.some(function(t){ return t.name === who && t.key === k; })) tries.push({ name: who, key: k, quiet: true }); }
      function next(i){
        if (i >= tries.length) return null;
        var t = tries[i];
        return Promise.resolve(t.voice ? window.beachVoice.prove({ name: t.name, ask: false }) : proof(d, t.name, t.key, t.quiet))
          .then(function(r){ return r && r.ok && held(d) ? held(d) : next(i + 1); }, function(){ return next(i + 1); });
      }
      return next(0);
    }).then(function(p){ delete PROVING[d]; return p; }, function(){ delete PROVING[d]; return null; });
    return PROVING[d];
  }
  /* ── THE DERIVED LATCH (bsp-mcp proposals/2026-11-05-the-derived-latch.md §4: one word, two keys). A word typed once
   * makes two keys: the sealing pair no beach sees, and the latch a beach checks, beachSeal.latch(word, handle). Where the
   * hand's passport at the surface a write goes to says "latch: derived" at 9.3, and the word derives the halves at 9.1
   * and 9.2, the write carries the derived latch in place of the word, as secret and as new_lock alike, so the beach's
   * host never sees the word; anything else (a shared key, another's latch) goes as it is. A hand seen switched at a beach
   * is kept on this device, beach-form:<beach>|<hand> with its published half, and a passport there without the marker
   * is then refused with nothing sent (§4.4). The proof comes before any read at a members' beach, so it proves in the
   * form kept, else the derived latch first. A page moves no latch: what still answers to the word is moved by its
   * holder's switch, the voice at key-in or pscale_key_publish through their AI. ── */
  var FORM = 'beach-form:', NINES = {}, MARK = /^latch: derived\b/;
  function sealLib(){ return window.beachSeal ? Promise.resolve(window.beachSeal) : window.siteKeys && window.siteKeys.seal ? window.siteKeys.seal() : Promise.reject(new Error('the seal did not load')); }
  function handIn(block){ if (/^(sed|grain|archive):/.test(block)) return ''; var i = block.lastIndexOf(':'), h = i > 0 ? block.slice(i + 1) : ''; return /^[A-Za-z0-9_-]{1,64}$/.test(h) ? h : ''; }
  function formOf(d, h){ try { return localStorage.getItem(FORM + d + '|' + h) || ''; } catch(e){ return ''; } }
  function keepForm(d, h, v){ try { localStorage.setItem(FORM + d + '|' + h, v); } catch(e){} }
  /* the hand's 9 at the surface the write goes to, read once a page */
  function nineAt(base, h){
    var k = base + '|' + h;
    if (!(k in NINES)) NINES[k] = window.fetch(base + '?block=' + encodeURIComponent('passport:' + h), { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function(r){ return r.ok ? r.json().then(function(p){ return (p && p['9']) || null; }) : r.status === 404 ? null : 'unread'; }, function(){ return 'unread'; });
    return NINES[k];
  }
  function gone(d, h){ var e = new Error(d.replace(/^https?:\/\//, '') + ' no longer says ' + h + '’s key is derived, though this device saw it say so: nothing was sent. The word does not go to a beach that stops saying its form.'); e.formGone = true; return e; }
  /* the latch a write sends in place of s */
  function latchOf(base, d, block, s){
    if (typeof s !== 'string' || !s) return Promise.resolve(s);
    var hands = [handIn(String(block || '')), signer()].filter(function(h, i, a){ return h && a.indexOf(h) === i; });
    function next(i){
      if (i >= hands.length) return s;
      var h = hands[i];
      return nineAt(base, h).then(function(nine){
        var derived = nine && nine !== 'unread' && typeof nine['3'] === 'string' && MARK.test(nine['3']), kept = formOf(d, h);
        if (nine === 'unread' || (!derived && kept.indexOf('derived:') !== 0)) return next(i + 1);
        return sealLib().then(function(S){
          return S.pair(s, h).then(function(pair){
            var mine = S.published(pair)['2'];
            if (!derived){ if (kept === 'derived:' + mine) throw gone(d, h); return next(i + 1); }
            var has = S.publishedOf(nine);
            if (!has) return next(i + 1);
            keepForm(d, h, 'derived:' + has.x25519);
            return has.x25519 === mine ? S.latch(s, h) : next(i + 1);
          });
        });
      });
    }
    return next(0);
  }
  /* a write's body with its keys in the form each hand's passport names */
  function derivedInit(url, init, w){
    var b = bodyOf(init);
    if (!b || !/^post$/i.test(init.method || '') || !((typeof b.secret === 'string' && b.secret) || (typeof b.new_lock === 'string' && b.new_lock))) return Promise.resolve(init);
    var u = new URL(url, location.href), base = u.origin + u.pathname, block = b.block || u.searchParams.get('block') || '';
    return Promise.all([latchOf(base, w.deploy, block, b.secret), latchOf(base, w.deploy, block, b.new_lock)]).then(function(r){
      if (r[0] === b.secret && r[1] === b.new_lock) return init;
      var o = {}, nb = {}, k;
      for (k in init) o[k] = init[k];
      for (k in b) nb[k] = b[k];
      if (typeof b.secret === 'string') nb.secret = r[0];
      if (typeof b.new_lock === 'string') nb.new_lock = r[1];
      o.body = JSON.stringify(nb);
      return o;
    });
  }
  function withPass(init, p){
    var o = {}, k;
    for (k in init) o[k] = init[k];
    o.headers = new Headers((init && init.headers) || undefined);
    o.headers.set('Authorization', 'Bearer ' + p.pass);
    return o;
  }
  /* a pass the door no longer takes (its secret turned) is given up, its name kept for the proof */
  function giveUp(d, p){ if (p) try { localStorage.setItem(PASS + d, JSON.stringify({ name: p.name })); } catch(e){} }
  function refused(w, url, init, r, p){
    WALLED[w.deploy] = true;
    giveUp(w.deploy, p);
    return reprove(w, init).then(function(p2){
      if (!p2){ wallSoon(w.deploy); return r; }
      WALLED[w.deploy] = false;
      return carry(url, init, w, true);
    });
  }
  function carry(url, init, w, again){
    /* a read that says prove: false carries a pass held and proves nothing: a refusal is its page's to show (eye.16) */
    var rec = record(w.deploy), quietly = init.prove !== false;
    var first = live(rec) ? Promise.resolve(rec) : rec && !again && quietly ? reprove(w, init) : Promise.resolve(null);
    return first.then(function(p){
      return raw(url, p ? withPass(init, p) : init).then(function(r){
        var reading = !init.method || /^get$/i.test(init.method);
        if (r.status === 401) return r.clone().json().then(function(x){
          if (!x || x.code !== 'members_only') return r;
          /* the pass is good and its holder has no ticket just now (their month has stopped): it is kept, since it is how
           * they take another, and the wall says so (David's rule for SALT, spine:salt-tools 1.1115) */
          if (x.ticket === false){ UNTICKETED[w.deploy] = (p && p.name) || 'you'; wallSoon(w.deploy); return r; }
          if (again || !quietly){ if (!quietly) giveUp(w.deploy, p); WALLED[w.deploy] = true; wallSoon(w.deploy); return r; }
          return refused(w, url, init, r, p);
        }, function(){ return r; });
        /* an index a stranger is shown: what its keepers mark beyond, and the words saying so */
        if (r.ok && reading && w.index && !p && !OPEN[w.deploy]) return r.clone().json().then(function(x){
          if (!gated(x)){ OPEN[w.deploy] = true; return r; }
          if (again || !quietly){ WALLED[w.deploy] = true; wallSoon(w.deploy); return r; }
          return refused(w, url, init, r, null);
        }, function(){ return r; });
        return r;
      });
    });
  }
  window.fetch = function(input, init){
    var url = typeof input === 'string' ? input : (typeof URL !== 'undefined' && input instanceof URL) ? input.href : '';
    var w = url ? wireOf(url) : null;
    if (!w || !w.deploy) return raw(input, init);
    init = init || {};
    var h; try { h = new Headers(init.headers || undefined); } catch(e){ return raw(input, init); }
    if (h.has('Authorization') || isProof(init)) return raw(input, init);
    return derivedInit(url, init, w).then(function(i2){
      if (i2 !== init) i2.__word = init;   // the proof, if the door asks for one, is made from the word
      return carry(url, i2, w, false);
    }, function(e){
      if (!e || !e.formGone) throw e;
      return new Response(JSON.stringify({ error: e.message, code: 'form_gone' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
    });
  };

  /* ── the wall, in plain words, with the way in ── */
  function style(){
    if (styled || !document.head) return;
    styled = true;
    var s = document.createElement('style');
    s.textContent = '.pass-wall{box-sizing:border-box;max-width:100%;border:1px solid var(--line-strong,rgba(196,219,223,.24));border-radius:6px;' +
      'background:var(--card,#123742);color:var(--foam,#EFF6F5);padding:12px 14px;margin:12px 0;font-family:var(--body,Georgia,serif);' +
      'font-size:15px;line-height:1.5;overflow-wrap:anywhere;text-align:left}' +
      '.pass-wall p{margin:0 0 8px}.pass-wall p:last-child{margin:0}.pass-wall a{color:var(--liquid,#33C2D2)}' +
      '.pass-wall__go{font-family:var(--mono,ui-monospace,monospace);font-size:12.5px;color:var(--liquid,#33C2D2);background:none;' +
      'border:1px solid var(--liquid,#33C2D2);border-radius:4px;padding:5px 10px;margin:4px 0 0;cursor:pointer;max-width:100%;white-space:normal;text-align:left}' +
      '.pass-wall__go:disabled{opacity:.6;cursor:default}' +
      '.pass-wall__said{font-family:var(--mono,ui-monospace,monospace);font-size:12px;color:var(--vapour,#C4DBDF)}' +
      '.pass-wall__said:empty{display:none}.pass-wall__said.err{color:var(--solid,#E7B24C)}' +
      '.pass-wall--top{margin:10px 16px}';
    document.head.appendChild(s);
  }
  function words(d){
    var door = DOORS[d] || {}, host = d.replace(/^https?:\/\//, ''), name = door.name || host;
    if (UNTICKETED[d]) return '<p>Your ticket at <b>' + esc(name) + '</b> isn’t running, ' + esc(UNTICKETED[d]) + '. Nothing you keep there is lost, and a ticket opens it again.</p>' +
      (door.app ? '<p><a href="' + esc(door.app) + '">Take a ticket at ' + esc(name) + '</a></p>' : '');
    return '<p><b>' + esc(name) + '</b> is its members’ beach' + (door.name ? ' (' + esc(host) + ')' : '') +
      ': what its members keep there is theirs, and a stranger is shown only what they mark open, not even that the rest is there.</p>' +
      '<p>A member proves their key once, and this device keeps a pass for twelve hours. ' +
      '<button type="button" class="pass-wall__go" data-pass-prove="' + esc(d) + '">I’m a member: prove my key</button></p>' +
      '<p class="pass-wall__said" aria-live="polite"></p>' +
      '<p>Not a member? ' + (door.app ? 'Anyone can take a ticket, at <a href="' + esc(door.app) + '">' + esc(name) + '’s app</a>.'
        : 'A member can invite you: their link brings you in with a name and a key of your own.') + '</p>';
  }
  function wall(origin){ var d = deployOf(origin || APEX); style(); return '<div class="pass-wall" data-pass-wall="' + esc(d) + '">' + words(d) + '</div>'; }
  /* a page that drew no wall of its own is given one, under its bar */
  function wallSoon(d){
    if (SHOWN[d]) return;
    SHOWN[d] = true;
    setTimeout(function(){
      if ((held(d) && !UNTICKETED[d]) || !document.body || document.querySelector('[data-pass-wall]')) return;
      style();
      var box = document.createElement('div');
      box.className = 'pass-wall pass-wall--top'; box.setAttribute('data-pass-wall', d); box.setAttribute('role', 'status');
      box.innerHTML = words(d);
      var top = document.querySelector('.stickyhead') || document.querySelector('.bar');
      if (top && top.parentNode) top.parentNode.insertBefore(box, top.nextSibling); else document.body.insertBefore(box, document.body.firstChild);
    }, 1200);
  }

  /* PROVED, ASKED FOR: the name (the one the pass was last for, else asked, offering the name this device signs with) and
   * the key (the one kept for it at this beach, else asked, twice more while the beach refuses it), kept wrapped once it
   * proves; through the voice where it speaks for this beach, which asks and keeps as it always has */
  function prove(op){
    op = op || {};
    var d = deployOf(op.beach || APEX), door = DOORS[d] || {}, host = d.replace(/^https?:\/\//, ''), place = door.name || host;
    var ask = op.ask !== false, rec = record(d), name = clean(op.name || (rec && rec.name) || '');
    if (!name && ask){
      var v = window.prompt('Your name at ' + place + ': the one your passport there is under', signer());
      if (v === null) return Promise.resolve({ ok: false, quiet: true });
      name = clean(v);
    }
    if (!name || name.length > 32) return Promise.resolve({ ok: false, needName: true, error: 'a member’s name: up to 32 letters, digits, - or _' });
    TRIED[d] = false; WALLED[d] = false;
    var vc = window.beachVoice;
    if (vc && vc.beach === d && typeof vc.prove === 'function') return vc.prove({ name: name, ask: ask }).then(function(r){ if (r && r.ok) r.name = name; return r; });
    return (window.siteKeys ? window.siteKeys.ready() : Promise.resolve()).then(function(){
      var key = keyFor(name, d), asked = 0, last = null;
      function attempt(){
        if (!key){
          if (!ask || asked++ === 2) return last || { ok: false, needKey: true, error: name + '’s key is not on this device' };
          var k = window.prompt((last ? 'That key is not the one ' + name + '’s passport at ' + place + ' uses. Enter it again' : 'The key ' + name + '’s passport at ' + place + ' uses') +
            ' (kept on this device — check the first letter: phones capitalise it):');
          if (k === null || !k.trim()) return { ok: false, quiet: true };
          key = k.trim();
        }
        return proof(d, name, key).then(function(r){
          /* kept, wrapped, before the page is read again */
          if (r.ok) return (window.siteKeys ? window.siteKeys.set(keyName(name, d), key) : Promise.resolve()).then(function(){ return r; }, function(){ return r; });
          if (r.open) return { ok: false, error: place + ' is open to anyone: no pass is needed' };
          if (r.status === 404) return { ok: false, error: 'no member called ' + name + ' at ' + place };
          if (r.status === 403 || r.code === 'lock_required' || r.code === 'handle_bound'){ last = { ok: false, error: 'that key does not open ' + name + '’s passport at ' + place }; key = ''; return attempt(); }
          return r;
        });
      }
      return attempt();
    });
  }
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-pass-prove]') : null;
    if (!b) return;
    e.preventDefault();
    var box = b.closest('[data-pass-wall]'), said = box ? box.querySelector('.pass-wall__said') : null;
    var say = function(t, err){ if (said){ said.textContent = t || ''; said.classList.toggle('err', !!err); } };
    b.disabled = true; say('proving your key…');
    prove({ beach: b.getAttribute('data-pass-prove'), ask: true }).then(function(r){
      b.disabled = false;
      if (r && r.ok){ say('a pass for ' + (r.name || 'you') + ', kept on this device for twelve hours: reading again…'); setTimeout(function(){ location.reload(); }, 500); return; }
      say(r && r.quiet ? '' : (r && r.error) || 'the beach did not take that key', !(r && r.quiet));
    });
  });

  window.sitePass = {
    held: held, prove: prove, gated: gated, wall: wall, deployOf: deployOf,
    walled: function(origin){ var d = deployOf(origin || APEX); return !!WALLED[d] && !held(d); }
  };
})();

/* ── THE READER'S LOOK (look.2, 27 Oct 2026) was taken out on 28 Oct 2026 at David's word ("I need a SUPER SIMPLE
 * way … two paths and the user can choose, and there's no logic which is being tripped"): a proposal's crafted page
 * and its plain page, /proposal/<name>, each always show themselves, and nothing sends a reader from one to the
 * other; the cards on /proposal carry a button to each (proposal.html). settings:<handle> 9.4, where the choice was
 * kept, and localStorage view:look are read by nothing now. ── */

/* ── THE HOURS — the clock's gatherings and beats, read on this device's clock.
 *
 * The beach's clock is the UTC day in ninths of ninths (pscale://sundial): nine
 * gatherings of 2h40m, each nine beats of about 18 minutes, so an hour falls
 * through the middle of a beat and "how do beats refer to hours" (David,
 * 2026-10-05, before a 4pm) has an exact answer nobody should have to work out.
 * A page marks each gathering or beat it names with that address —
 * data-when="2026411566" — and calls clockTimes(root) once; this writes the span
 * beside it in the device's own time zone (the clock keeps none, sundial 8.3).
 * 'show times' under options shows or hides every one at once with one attribute
 * on <html>, set here before first paint as the light and dark is. Off until
 * asked for, and offered only on a page that has named a gathering or a beat:
 * a reader who never asks sees every page exactly as it was. (tidying.19) ── */
(function(){
  'use strict';
  var KEY = 'view:times';
  function on(){ try { return localStorage.getItem(KEY) === 'on'; } catch(e){ return false; } }
  function apply(v){
    if (v) document.documentElement.setAttribute('data-times', '');
    else document.documentElement.removeAttribute('data-times');
  }
  apply(on());

  /* [start, end) in ms of a gathering (nine digits) or a beat (ten); null otherwise */
  function spanOf(addr){
    var a = String(addr || '').replace(/\D/g, '');
    if (a.length === 10 && a[9] === '0') a = a.slice(0, 9);
    if (a.length !== 9 && a.length !== 10) return null;
    var season = +a[4], mis = +a[5], band = +a[6], dib = +a[7], g = +a[8], b = a.length === 10 ? +a[9] : 0;
    if (season < 1 || season > 4 || mis < 1 || mis > 3 || band < 1 || dib < 1 || g < 1) return null;
    var gS = 86400000 / 9, start = Date.UTC(+a.slice(0, 4), (season - 1) * 3 + mis - 1, (band - 1) * 7 + dib) + (g - 1) * gS;
    return b ? [start + (b - 1) * gS / 9, start + b * gS / 9] : [start, start + gS];
  }
  /* each edge to its nearest minute, as this device writes a time of day */
  function wall(ms){ return new Date(Math.round(ms / 60000) * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  var styled = false, offered = false;
  function style(){
    if (styled) return; styled = true;
    var st = document.createElement('style');
    st.textContent = '.when-t{display:none;margin-left:.5em;font-family:var(--mono);font-size:.8em;' +
      'letter-spacing:.02em;color:var(--vapour-dim);white-space:nowrap}' +
      'html[data-times] .when-t{display:inline}';
    document.head.appendChild(st);
  }
  /* the switch joins the page's acts: into options when the bar has gathered,
   * else into the bar beside the light and dark, which gathers it */
  function offer(){
    if (offered || document.getElementById('btn-times')) return;
    var menu = document.querySelector('#dd-acts .dd__menu'), bar = document.querySelector('.bar');
    if (!menu && !bar) return;
    offered = true;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-times';
    b.title = 'the clock’s gatherings and beats, on your own clock';
    var say = function(){ b.textContent = on() ? 'hide times' : 'show times'; };
    say();
    b.addEventListener('click', function(){
      var v = !on();
      try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch(e){}
      apply(v); say();
    });
    /* RIGHT ABOVE THE PAGE'S OWN DISPLAY, where it has one, so how a page is shown
     * stands together (David, 2026-10-06), else first under options — in the menu
     * if the bar has gathered, else in the bar, whose gathering keeps the order */
    var display = document.getElementById('btn-display');
    if (menu) { menu.insertBefore(b, display && display.parentNode === menu ? display : menu.firstChild); return; }
    var first = [].filter.call(bar.children, function(e){ return e.tagName === 'BUTTON'; })[0];
    var doors = bar.querySelector('details.dd[data-doors]');
    bar.insertBefore(b, (display && display.parentNode === bar ? display : first) || doors || null);
  }
  function decorate(el){
    var addr = el.getAttribute('data-when'), t = el.querySelector(':scope > .when-t');
    if (t && t.getAttribute('data-for') === addr) return;
    if (t) t.remove();
    var sp = spanOf(addr);
    if (!sp) return;
    t = document.createElement('span');
    t.className = 'when-t'; t.setAttribute('data-for', addr);
    t.textContent = wall(sp[0]) + '–' + wall(sp[1]);
    el.appendChild(t);
    offer();
  }
  function sweep(root){ [].forEach.call(root.querySelectorAll('[data-when]'), decorate); }

  /* clockTimes(root, { watch: true }) — once, for a page that repaints its clock
   * (the beat moves every ~18 minutes, a walk redraws its rows on every tap).
   * { offer: true } — for a page that IS a view of the clock before it has named
   * a gathering or a beat (/recency opens on the day, and its dial's own rings
   * are too crowded to carry hours), so the switch is there from the start. */
  window.clockTimes = function(root, opts){
    root = root || document.body; opts = opts || {};
    style();
    if (opts.offer) offer();
    sweep(root);
    if (opts.watch && !root.hasAttribute('data-when-watched')){
      root.setAttribute('data-when-watched', '');
      new MutationObserver(function(){ sweep(root); })
        .observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-when'] });
    }
  };
})();

/* ── THE SCOPE — whose walks a page shows (David, 2026-10-13: "add it as an option drop
 * down so that the computer remembers the user's preference — for now and projects and
 * most other pages where there is a list of voices"; and that evening: "It is not a
 * filter, it acts more like a scope — so that there is only a bunch of walks that are
 * actually walked … Default to 'no scope' ie no sed").
 *
 * A scope is a standing group, a sed:<group> on the beach, each seat taken under its
 * holder's own key and naming its holder by opening with their name on the beach,
 * 'happyhedgehog — …', or by a shell:<handle> within it: presence, never a door passed
 * (open-commons 3.4). Chosen under options, the scope holds every page that lists voices
 * to the walks its people actually walk, on this device and for every page at once: a
 * voice whose hand holds no seat is out of scope, and the page SAYS SO AND HOW MANY — a
 * view that hides its own edge is a lie rather than a view (sed:beach-venture-cast).
 * Nothing is hidden on the beach and nothing is gated; every voice stands where it stood.
 * Never out of scope: the page's own hand (a /now/<handle> is that hand's) and the name
 * this device signs with. A group that seats nobody holds everyone. No group until one is
 * chosen, and offered only on a page that lists voices. The choice of no group is
 * called SCOPE: EVERYONE, never 'no scope' (David, 2026-10-20, the card on his timer:
 * "'no scope' is just ugly").
 *
 * THE HUMANS (David, 23 December 2026: "anyone can add their name to a sed so they are
 * USELESS right now … so I as a human validate that Matthew is the person behind
 * phenomemental; whoever he invites or create the grain/couplet with is human and so on").
 * sed:humans is the one group nobody can seat themselves in: who is in it is read from the
 * couplets (couplet.js, function:couplet), everyone reached from the beach's keeper along
 * couplets a link has joined, sent by one to the other outside the beach, each known by the one before.
 *
 * THE SCOPE WHERE THE VOICES ARE (David, 2026-10-20: "add scope dropdown to the pop ups on
 * /now and /walk so that a user can scope the voices … whenever there's a bunch of voices,
 * we want the voices to be below generally, and easily scope-able"). A page lays
 * siteScope.pick(out) above the voices it governs: one dropdown, everyone and the groups
 * that seat somebody, and more… for the chooser. Choosing there is choosing under options.
 *
 * WHERE A SCOPE IS HELD (David, 2026-10-13: "yes build both — lists branch 5 and fold the
 * cast in"). Who is in a scope stands in the group's own seats and nowhere else. Which
 * scope a reader looks through is taken, in order, from: this window's own choice (the
 * chooser; sessionStorage, so another tab is untouched); the person's own default, the
 * first of the scopes they read through at lists:<handle> branch 5 — rank is depth, so it
 * follows the person to every device and their own AI can read it, as the row at 3 does;
 * what this device last chose (localStorage, for a reader the device knows no name for);
 * else everyone. 'make this my default' writes branch 5 under the passport's key.
 *
 * A page opts in once with siteScope.watch(redraw, { owner }), asks siteScope.keep(handle)
 * of each voice as it draws (or siteScope.sift(list, handleOf) for the kept and the count
 * out of scope), and lays siteScope.note(out) beside the list. redraw runs again whenever
 * the scope changes, here or in another tab, and once the group's seats have been read. A
 * page that reads the beach as it draws waits on siteScope.ready() before its first draw,
 * and draws again only when known() holds. ── */
(function(){
  'use strict';
  var KEY = 'view:scope', OLD = 'view:voices', ORIGIN = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var seats = null, readFor = null, seatsP = Promise.resolve(), personal = null, personaP = null, watchers = [], owners = [], styled = false, card = null, groups = null;
  function low(s){ return String(s == null ? '' : s).toLowerCase(); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(v){ return low(v).replace(/^sed:/, '').replace(/[^a-z0-9_-]/g, ''); }
  /* the scope this window looks through: its own choice ('-' is everyone, chosen here), else the
   * person's default, else what this device last chose — one made under the first name,
   * voices, carries over — else everyone ('') */
  function chosen(){
    var w = null; try { w = sessionStorage.getItem(KEY); } catch(e){}
    if (w !== null) return w === '-' ? '' : clean(w);
    if (personal && personal.length) return personal[0];
    try { return clean(localStorage.getItem(KEY) || localStorage.getItem(OLD)); } catch(e){ return ''; }
  }
  /* the name this device signs with (knownName below reads the same), as written and lower-cased */
  function meRaw(){
    try { var v = localStorage.getItem('render:who') || localStorage.getItem('venture:who') || ''; return (window.cleanHandle ? window.cleanHandle(v) : String(v).replace(/[^A-Za-z0-9_-]/g, '')) || ''; }
    catch(e){ return ''; }
  }
  function me(){ return low(meRaw()); }
  /* the scopes this person reads through, the default first — lists:<handle> branch 5 */
  function persona(){
    var h = meRaw();
    if (!h || !window.siteLists){ personal = []; return Promise.resolve(personal); }
    return window.siteLists.read(h, 5).then(function(names){ personal = (names || []).map(clean).filter(Boolean); return personal; },
      function(){ personal = []; return personal; });
  }
  function voiceOf(n){ while (n && typeof n === 'object'){ if (!('_' in n)) return null; n = n._; } return typeof n === 'string' ? n : null; }
  /* the hands a group seats, lower-cased */
  function seatsOf(sed){
    var out = [];
    (function walk(n, depth){
      if (!n || typeof n !== 'object') return;
      for (var d = 1; d <= 9; d++){
        var c = n[d]; if (c == null) continue;
        if (depth >= 1){
          var t = voiceOf(c) || '', m = /^\s*([A-Za-z0-9_-]+)\s+[—–-]\s/.exec(t) || /^\s*shell:([A-Za-z0-9_-]+)/.exec(t);
          if (m && out.indexOf(low(m[1])) < 0) out.push(low(m[1]));
        }
        walk(c, depth + 1);
      }
    })(sed, 0);
    return out;
  }
  function read(name){
    return fetch(ORIGIN + (name ? '?block=' + encodeURIComponent(name) : ''), { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
  }
  /* who a group holds: its seats, or for the humans the people the couplets reach (above), read once a page */
  var humansP = null;
  function humans(){
    if (!humansP) humansP = (window.couplet ? Promise.resolve() : new Promise(function(ok, no){
      var s = document.createElement('script'); s.src = '/couplet.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    })).then(function(){ return window.couplet.network(true); }).then(function(n){ return Array.from(n.by.keys()).map(low); }).catch(function(){ humansP = null; return []; });
    return humansP;
  }
  function seatsIn(name){ return name === 'humans' ? humans() : read('sed:' + name).then(function(b){ return b ? seatsOf(b) : []; }); }
  /* the seats of the scope now chosen, read once per choice */
  function settle(){
    var g = chosen();
    if (readFor === g) return;
    readFor = g; seats = g ? null : [];
    seatsP = g ? seatsIn(g).then(function(s){ if (readFor === g){ seats = s; redraw(); } }) : Promise.resolve();
  }
  function load(){
    settle();
    if (!personaP) personaP = persona().then(function(){ var was = readFor; settle(); if (readFor !== was) redraw(); });
  }
  function redraw(){ label(); watchers.forEach(function(f){ try { f(); } catch(e){} }); }
  /* narrowing right now: a group is chosen, read, and names somebody */
  function active(){ return !!chosen() && !!seats && seats.length > 0; }
  function keep(h){
    if (!active()) return true;
    h = low(h);
    return seats.indexOf(h) >= 0 || owners.indexOf(h) >= 0 || (!!h && h === me());
  }
  function sift(list, handleOf){
    var kept = [], aside = 0;
    (list || []).forEach(function(x){ if (keep(handleOf ? handleOf(x) : x)) kept.push(x); else aside++; });
    return { kept: kept, aside: aside };
  }
  /* the line that says what the scope left out — empty when the scope is everyone */
  function note(out){
    var g = chosen(); if (!g) return '';
    var ch = ' · <button type="button" data-scope>change</button>';
    if (!seats) return '<p class="sc-note">scope sed:' + esc(g) + ' — reading its seats…' + ch + '</p>';
    if (!seats.length) return '<p class="sc-note">sed:' + esc(g) + ' seats nobody yet, so the scope holds everyone' + ch + '</p>';
    return '<p class="sc-note">scope sed:' + esc(g) + ' — ' + (out ? out + (out === 1 ? ' voice' : ' voices') + ' out of scope' : 'every voice here is in scope') + ch + '</p>';
  }
  /* THE DROPDOWN, laid above a list of voices: everyone, then the groups that seat somebody in
   * the chooser's own order (read once, the first time a dropdown is laid, and filled in where it
   * stands), the window's own choice wherever it is not among them, and more… for the chooser.
   * `out` is how many the scope left out, or the page's own line about what was set aside. */
  var groupsP = null;
  function options(){
    var g = chosen(), seen = {}, h = '';
    var add = function(n){ if (seen[n]) return; seen[n] = 1; h += '<option value="' + esc(n) + '"' + (n === g ? ' selected' : '') + '>scope: ' + esc(n || 'everyone') + '</option>'; };
    add('');
    (groups ? groups.map(function(x){ return x.name; }) : personal || []).forEach(add);
    if (g) add(g);
    return h + (groups ? '' : '<option disabled>reading the groups…</option>') + '<option value="*">more…</option>';
  }
  function pick(out){
    var g = chosen();
    style();
    var refill = function(){ [].forEach.call(document.querySelectorAll('select[data-scope-pick]'), function(s){ s.innerHTML = options(); }); };
    if (!groupsP) groupsP = listGroups().then(refill, function(){ groups = groups || []; refill(); });
    var line = typeof out === 'string' ? out : !g ? '' : !seats ? 'reading its seats…'
      : !seats.length ? 'it seats nobody yet, so it holds everyone'
      : out ? out + (out === 1 ? ' voice' : ' voices') + ' out of scope' : 'every voice here is in scope';
    return '<p class="sc-pick"><select data-scope-pick' + (g ? ' class="on"' : '') + ' aria-label="scope: whose voices to show">' +
      options() + '</select>' + (line ? '<span>' + line + '</span>' : '') + '</p>';
  }

  var CSS = '.sc-note{font-family:var(--mono);font-size:11.5px;letter-spacing:0.04em;color:var(--vapour-dim);margin:6px 0}' +
    '.sc-note button{background:none;border:0;padding:0;font:inherit;letter-spacing:inherit;color:var(--liquid);cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.sc-pick{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:2px 0;font-family:var(--mono);font-size:11.5px;letter-spacing:0.04em;color:var(--vapour-dim);line-height:1.5}' +
    /* as wide as the choice it shows, where the browser can size a box to its content */
    '.sc-pick select{font:inherit;letter-spacing:inherit;color:var(--vapour);background:rgb(var(--well-rgb));border:1px solid var(--line);border-radius:6px;padding:4px 6px;cursor:pointer;max-width:100%;field-sizing:content}' +
    '.sc-pick select.on{color:var(--liquid);border-color:rgba(var(--liquid-rgb),0.5)}' +
    '.sc-pick select:hover{border-color:var(--liquid)}' +
    '.sc-pick option{background:rgb(var(--well-rgb));color:var(--foam)}' +
    /* a phone zooms the page into any box under 16px when it is tapped */
    '@media (pointer:coarse){.sc-pick select{font-size:16px}}' +
    '.sc{border:1px solid var(--line-strong);border-radius:12px;background:rgb(var(--well-rgb));color:var(--foam);padding:0;' +
      'width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 48px);box-shadow:0 12px 40px rgba(0,0,0,0.4)}' +
    '.sc::backdrop{background:rgba(0,0,0,0.5)}' +
    '.sc__in{padding:22px 20px 18px;display:grid;gap:12px}' +
    '.sc__x{position:absolute;top:8px;right:8px;background:none;border:none;color:var(--vapour-dim);font-size:14px;line-height:1;padding:6px;cursor:pointer}' +
    '.sc__x:hover{color:var(--foam)}' +
    '.sc__h{font-family:var(--display);font-weight:700;font-size:19px;line-height:1.2;margin:0}' +
    '.sc__p{font-family:var(--body);font-size:15px;line-height:1.45;color:var(--vapour);margin:0}' +
    '.sc__list{display:grid;gap:6px;max-height:46vh;overflow:auto}' +
    '.sc__g{display:grid;gap:2px;text-align:left;background:none;border:1px solid var(--line);border-radius:8px;padding:8px 12px;cursor:pointer;color:var(--foam)}' +
    '.sc__g:hover{border-color:var(--liquid)}' +
    '.sc__g[aria-pressed="true"]{border-color:var(--liquid);background:rgba(var(--wash-rgb),0.07)}' +
    '.sc__g b{font-family:var(--mono);font-size:13px;font-weight:700;letter-spacing:0.02em}' +
    '.sc__g span{font-family:var(--body);font-size:14px;line-height:1.35;color:var(--vapour-dim)}' +
    '.sc__any{display:flex;gap:8px}' +
    '.sc__any input{flex:1;min-width:0;background:rgba(var(--well-rgb),0.55);border:1px solid var(--line-strong);border-radius:6px;padding:7px 10px;color:var(--foam);font-family:var(--mono);font-size:13px}' +
    '.sc__any button{background:none;border:1px solid var(--liquid);border-radius:6px;color:var(--liquid);font-family:var(--mono);font-size:12.5px;padding:7px 12px;cursor:pointer}' +
    '.sc__wait{font-family:var(--mono);font-size:12px;color:var(--vapour-dim)}' +
    '.sc__mine{border-top:1px solid var(--line);padding-top:12px;display:grid;gap:8px}' +
    '.sc__mine[hidden]{display:none}' +
    '.sc__mine b{font-family:var(--mono);font-size:13px;color:var(--foam)}' +
    '.sc__acts button{background:none;border:1px solid var(--liquid);border-radius:6px;color:var(--liquid);font-family:var(--mono);font-size:12.5px;padding:7px 12px;cursor:pointer}' +
    '.sc__said{font-family:var(--mono);font-size:12px;color:var(--vapour-dim);margin:0}' +
    '.sc__said:empty{display:none}';
  function style(){
    if (styled) return; styled = true;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  }

  /* the act under options, saying what it is set to */
  function label(){
    var b = document.getElementById('btn-scope'); if (!b) return;
    var g = chosen();
    b.textContent = 'scope: ' + (g || 'everyone');
  }
  function offer(){
    if (document.getElementById('btn-scope')) return;
    var menu = document.querySelector('#dd-acts .dd__menu'), bar = document.querySelector('.bar');
    if (!menu && !bar) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-scope';
    b.title = 'whose walks the pages show — every walk, or the walks of the people in one group';
    b.addEventListener('click', choose);
    if (menu) menu.appendChild(b);
    else { var doors = bar.querySelector('details.dd[data-doors]'); bar.insertBefore(b, doors || null); }
    label();
  }

  /* the chooser: everyone, or a group that seats somebody — the groups this device's
   * name sits in first — or any group by its name */
  function set(g){
    try { sessionStorage.setItem(KEY, g || '-'); } catch(e){}
    try { localStorage.removeItem(OLD); if (g) localStorage.setItem(KEY, g); else localStorage.removeItem(KEY); } catch(e){}
    settle(); redraw(); if (card && card.open) card.close();
  }
  /* the person's default: branch 5 of their lists, written whole under the passport's key —
   * this scope first and the rest after it, or the list emptied for everyone */
  var SCOPES_SAYS = "The scopes this hand reads through, the one it reads through first — each a standing group, sed:<group>, whose seated people's walks every page shows while the scope is on (happyseaurchin.com: scope, under options); a voice out of scope is left out and counted, never hidden. RANK IS DEPTH, as in the lists beside this: 5.1 is the default, taken up wherever this hand's name is on the device, and 5.11 the next, offered first in the chooser. Empty, scope: everyone. Who is in a scope stands in that group's own seats, never here, and a window may look through another scope for itself without touching this list. Once this hand's organic web can be read (open-commons 3.1), an empty list means that instead.";
  var said = '';   /* what the last keep said, shown in the footer it redraws */
  function makeDefault(g){
    var h = meRaw(), say = card && card.querySelector('.sc__said');
    if (!h || !window.siteLists) return;
    var names = g ? [g].concat((personal || []).filter(function(x){ return x !== g; })) : [];
    if (say) say.textContent = 'keeping it in lists:' + h + '…';
    window.siteLists.save(h, 5, SCOPES_SAYS, names.map(function(x){ return 'sed:' + x; })).then(function(w){
      if (w && w.ok){ personal = names; said = (g ? 'sed:' + g : 'Everyone') + ' is your default now, wherever your name is on the device.'; settle(); redraw(); fill(); }
      else if (say) say.textContent = w && w.quiet ? 'Nothing kept.' : 'The beach refused it (' + ((w && w.status) || '?') + ').';
    });
  }
  function listGroups(){
    if (groups) return Promise.resolve(groups);
    return read('').then(function(ix){
      var names = ((ix && ix.blocks) || []).map(function(b){ return typeof b === 'string' ? b : (b && b.name) || ''; })
        .filter(function(n, i, all){ return /^sed:[\w-]+$/.test(n) && all.indexOf(n) === i; }).map(function(n){ return n.slice(4); }).slice(0, 60);
      return Promise.all(names.map(function(n){ return seatsIn(n).then(function(s){ return { name: n, seats: s }; }); }));
    }).then(function(all){
      var mine = me(), rank = function(x){ var i = (personal || []).indexOf(x.name); return i < 0 ? 99 : i; };
      groups = all.filter(function(x){ return x.seats.length; }).sort(function(a, b){
        return rank(a) - rank(b) || (b.seats.indexOf(mine) >= 0) - (a.seats.indexOf(mine) >= 0) || b.seats.length - a.seats.length || (a.name < b.name ? -1 : 1);
      });
      return groups;
    });
  }
  function fill(){
    var g = chosen(), list = card.querySelector('.sc__list');
    var row = function(name, line){ return '<button type="button" class="sc__g" data-g="' + esc(name) + '" aria-pressed="' + (name === g) + '"><b>' + (name ? 'sed:' + esc(name) : 'everyone') + '</b><span>' + line + '</span></button>'; };
    list.innerHTML = row('', 'every walk, as the beach has it') + '<p class="sc__wait">reading the groups on the beach…</p>';
    var def = function(){ return (personal && personal[0]) || ''; };
    listGroups().then(function(gs){
      var mine = me();
      list.innerHTML = row('', 'every walk, as the beach has it' + (meRaw() && personal && !def() ? ' · your default' : '')) + gs.map(function(x){
        var names = x.seats.slice(0, 5).join(', ') + (x.seats.length > 5 ? ' and ' + (x.seats.length - 5) + ' more' : '');
        return row(x.name, (x.name === def() ? 'your default · ' : '') + x.seats.length + (x.name === 'humans' ? ' joined by links they sent one another' : ' seated') + (mine && x.seats.indexOf(mine) >= 0 ? ', you among them' : '') + ': ' + esc(names));
      }).join('') + (gs.some(function(x){ return x.name === g; }) || !g ? '' : row(g, 'chosen here; it seats nobody yet'));
    });
    /* the person's default, kept in their lists — offered only where the device knows their name */
    var foot = card.querySelector('.sc__mine'), h = meRaw();
    foot.hidden = !h;
    if (!h) return;
    (personaP || Promise.resolve()).then(function(){
      var d = def(), act = '', called = function(x){ return x ? 'sed:' + esc(x) : 'everyone'; };
      if (g !== d) act = '<button type="button" data-make="' + esc(g) + '">make ' + called(g) + ' my default</button>';
      foot.innerHTML = '<p class="sc__p">Your default, kept in your lists so it follows you to every device: <b>' + called(d) + '</b>.' +
        (g === d ? ' This window is set to it.' : ' This window is set to ' + called(g) + '.') + '</p>' +
        (act ? '<p class="sc__acts">' + act + '</p>' : '') + '<p class="sc__said">' + esc(said) + '</p>';
      said = '';
    });
  }
  function choose(){
    style();
    if (!card){
      card = document.createElement('dialog');
      card.className = 'sc';
      card.setAttribute('aria-label', 'scope: whose walks to show');
      card.innerHTML = '<div class="sc__in">' +
        '<button type="button" class="sc__x" aria-label="close">✕</button>' +
        '<p class="sc__h">Scope</p>' +
        '<p class="sc__p">Whose walks every page shows, on this device: all of them, or only the walks of the people seated in one group. A scope hides nothing on the beach, and each list says how many it left out.</p>' +
        '<div class="sc__list"></div>' +
        '<form class="sc__any"><input type="text" spellcheck="false" autocapitalize="off" placeholder="or a group by name, sed:…" aria-label="a group by name"><button type="submit">use</button></form>' +
        '<div class="sc__mine" hidden></div>' +
        '</div>';
      card.querySelector('.sc__x').addEventListener('click', function(){ card.close(); });
      card.addEventListener('click', function(e){
        if (e.target === card) return card.close();
        var m = e.target.closest('[data-make]'); if (m) return makeDefault(m.getAttribute('data-make'));
        var b = e.target.closest('[data-g]'); if (b) set(b.getAttribute('data-g'));
      });
      card.querySelector('.sc__any').addEventListener('submit', function(e){
        e.preventDefault();
        var v = low(card.querySelector('.sc__any input').value).trim().replace(/^sed:/, '').replace(/[^a-z0-9_-]/g, '');
        if (v){ card.querySelector('.sc__any input').value = ''; set(v); }
      });
      document.body.appendChild(card);
    }
    fill();
    if (card.showModal) card.showModal(); else card.setAttribute('open', '');
  }
  document.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('[data-scope]')) choose(); });
  /* a dropdown's choice is the choice under options; more… opens the chooser and leaves it as it was */
  document.addEventListener('change', function(e){
    var s = e.target;
    if (!s || !s.matches || !s.matches('select[data-scope-pick]')) return;
    if (s.value === '*'){ s.value = chosen(); choose(); return; }
    set(s.value);
  });
  window.addEventListener('storage', function(e){ if (e.key === KEY || e.key === OLD){ load(); redraw(); } });

  window.siteScope = {
    /* a page that lists voices: redraw runs on every change; owner is never out of scope */
    watch: function(fn, opts){
      opts = opts || {};
      [].concat(opts.owner || []).forEach(function(h){ if (h && owners.indexOf(low(h)) < 0) owners.push(low(h)); });
      if (fn && watchers.indexOf(fn) < 0) watchers.push(fn);
      style(); offer(); load();
    },
    keep: keep, sift: sift, note: note, pick: pick, active: active,
    name: chosen, choose: choose,
    /* for a page that reads as it draws: whether the scope is settled (none, or its seats
     * read), and a promise of that — draw once it holds, and again only when it changes */
    known: function(){ return personal !== null && (!chosen() || !!seats); },
    ready: function(){ load(); return personaP.then(function(){ return seatsP; }); }
  };
})();

/* every page ends the same way: one of your own, and everyone else's.
 *
 * THIS FOOTER IS THE ONLY UNCONDITIONAL SURFACE ON THE SITE, which is why the
 * two doors nobody could find now stand here rather than in the places menu.
 * That menu is opt-in and, since 2026-09-08, shows only what a reader has
 * chosen — so it cannot carry discovery: a door you do not yet know exists
 * cannot live behind a list you would already have had to curate. Everyone
 * sees the footer, on every page, having chosen nothing. (David, 2026-09-09.)
 */
(function(){
  'use strict';
  /* ONE DOOR IN, EVERYWHERE: "come in →" is /welcome — the single portal where a
     visitor decides to add themselves (a passport: a name, one line, a key; then
     today's line). The same text on every page, and the title it lands on, so
     there is nothing to learn twice. Ruled 2026-09-16 (David: "a non-user who is
     visiting someone's o-page can navigate it and then, at some point, DECIDE to
     create their own, and they get a single page/portal"). Before it the foot
     offered a now, then a passport page — each a door to something, neither the
     decision. Withheld on /welcome itself. A FIELD page — a walk, a recency or
     heatmap, a family's map, a fold — adds the field door as well, because
     standing in somebody's project the other thing to make is a field of your
     own. */
  var FIELD = { walk:1, recency:1, heatmap:1, tree:1, fold:1 };
  document.addEventListener('DOMContentLoaded', function(){
    if (document.getElementById('create-your-own')) return;
    var path = location.pathname.replace(/\/+$/, '');
    var first = (path.split('/')[1] || '').toLowerCase().replace(/\.html$/, '');   /* a local preview serves the file by name */
    var onField = !!FIELD[first];
    var p = document.createElement('p');
    p.id = 'create-your-own';
    p.style.cssText = 'display:flex;gap:22px;justify-content:center;flex-wrap:wrap;' +
      'text-align:center;font-family:var(--mono,monospace);font-size:12px;' +
      'letter-spacing:0.08em;padding:28px 16px 34px;margin:0;';
    function door(href, text){
      var a = document.createElement('a');
      a.href = href; a.textContent = text;
      p.appendChild(a);
    }
    /* WITHHELD WHERE THE PAGE IS ITSELF THE COMING-IN \u2014 /welcome, and the entrance,
       which asks the same question one rung earlier and holds /welcome as one of
       its six ways in. A door in the foot of the door is the confusion the
       entrance was built to end. */
    if (first !== 'welcome' && first.indexOf('entrance') !== 0) door('https://happyseaurchin.com/welcome', 'come in \u2192');
    /* EVERY FIELD — the index of them all. Named for what it SHOWS, never for the
       route that happens to serve it: '/tree' is the plumbing and a reader never
       has to meet the word. Withheld on the index itself, where it would offer
       the page already open — the same courtesy the places menu pays. */
    if (path !== '/tree') door('https://happyseaurchin.com/tree', 'every field \u2192');
    if (onField) door('https://happyseaurchin.com/found', 'found a field \u2192');
    document.body.appendChild(p);
  });
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * keepDraft — a write box that a tick or a re-render can replace keeps its
 * draft on the device.
 *
 * That is the law, and the reason: the clock advances, the panel is rebuilt,
 * a live section is re-read on its tick — and the paragraph was gone mid-word
 * (recency, 2026-09-07; proposal:three-portals 3.2). So every keystroke lands
 * in localStorage under 'draft:' + key, a box built empty is refilled from
 * there, and the write that lands clears it:
 *
 *     var clear = keepDraft(textarea, FAMILY + ':' + HANDLE);
 *     ... the write lands: clear();
 *
 * The key names WHERE the words are going (family + hand, view + entry), never
 * the page, so the draft follows the box wherever the page rebuilds it. Storage
 * can be refused (private mode, a full quota): every access is wrapped, and a
 * refusal only means the draft is not kept — never a broken box.
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  function get(k){ try { return localStorage.getItem(k) || ''; } catch(e){ return ''; } }
  function set(k, v){ try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch(e){} }
  window.keepDraft = function(box, key){
    var k = 'draft:' + key;
    var clear = function(){ set(k, ''); };
    if (!box) return clear;
    if (!box.value){ var d = get(k); if (d) box.value = d; }
    box.addEventListener('input', function(){ set(k, box.value); });
    return clear;
  };
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * cleanHandle: the one rule for a handle, on every page.
 *
 * A handle is letters, digits, underscore and hyphen, with one space between
 * words: never a space at either end, never two together. A handle may hold a
 * space. Mark Beall's is "Mark Beall" (David, 2026-10-08), and a door that
 * dropped the space opened the empty now:MarkBeall instead of his now. Every
 * page reads a handle through this, from its address, its boxes and this
 * device, so the rule lives here and nowhere else:
 *
 *     HANDLE = cleanHandle(decodeURIComponent(m[1])) || null;
 *
 * In an address the space travels as %20 (encodeURIComponent on the way out,
 * decodeURIComponent on the way in); in a block name it stands as itself,
 * now:Mark Beall. A box that cleans itself while the person types passes
 * `typing`, which keeps the one space just typed before the next word:
 *
 *     const c = cleanHandle(box.value, true); if (c !== box.value) box.value = c;
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  window.cleanHandle = function(v, typing){
    var s = String(v || '').replace(/[^a-z0-9_\s-]/gi, '').replace(/\s+/g, ' ');
    return typing ? s.replace(/^ /, '') : s.trim();
  };
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * dictate — every write box takes the voice as well as the keys.
 *
 * David's ruling (2026-09-07): add dictation. Browser-native — the Web Speech
 * API, SpeechRecognition or its webkit twin — so there is nothing to load and
 * nothing to pay. Chrome finds the words on the device or streams the audio to
 * Google, by its own choice; Safari finds most of them on the device; Firefox
 * has no API at all, so shows no glyph. The tooltip says which, because a
 * person should know where their voice goes before they press.
 *
 *     window.dictate(textarea)   → the glyph, or null where there is no API
 *
 * A static box opts in with an attribute — <textarea data-dictate> — and is
 * wired on DOMContentLoaded; a box a page builds in script calls dictate(el)
 * right where it calls keepDraft. One glyph, laid over the box's own top-right
 * corner and never in its flow, so no page's layout moves (the box's right
 * padding is widened just enough that no word runs under it; the bottom-right
 * is left to the resize grip). Tap to listen, tap to stop; it also stops when
 * the box loses focus or the engine gives up for good.
 *
 * The words: what the engine has LOCKED is appended after whatever the box
 * held, a space between, each phrase that came bare made a sentence (below);
 * the one phrase it is still revising rides at the end with an ellipsis after
 * it, and is replaced as it firms. Every change is an
 * input event on the box, so keepDraft keeps it and the page's own handlers
 * see it. Never a submit: Enter belongs to the page (recency and now say on
 * Enter — the marker is taken off the instant Enter is pressed, so what the
 * page reads is clean, and typing into the box mid-dictation simply re-bases
 * the session on what the box then holds).
 *
 * Ported from the mirror's use-speech-recognition (xstream-bsp), core only —
 * the interim is the LAST non-final entry, never their concatenation, and a
 * run of cumulative revisions collapses to the phrase it settled on: both are
 * phone faults, invisible on a desktop, paid for there (2026-08-09). Silence
 * ends a continuous session (sooner on a phone); it is restarted so dictation
 * survives the gap, with the locked phrases carried across the fold. A page
 * that rebuilds its box mid-dictation (recency on its tick, a view's live
 * section) hands the session to the successor the moment it wires it.
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  var MARK = '…';                      /* after the phrase still being revised */
  var SIZE = 22, INSET = 5;                 /* the glyph, and its distance from the corner */
  var TITLE = 'dictate — Chrome transcribes on this device or sends audio to Google; Safari transcribes mostly on device';
  /* its own size rides the glyph, so a page whose stylesheet never arrived shows a small
   * microphone, never one as wide as the screen; theme.css sets the same */
  var ICON = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false">' +
    '<path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v5a4 4 0 0 0 4 4z"/>' +
    '<path d="M18 10a1 1 0 0 1 1 1 7 7 0 0 1-6 6.93V20h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.07A7 7 0 0 1 5 11a1 1 0 1 1 2 0 5 5 0 0 0 10 0 1 1 0 0 1 1-1z"/></svg>';
  var TERMINAL = { 'not-allowed':1, 'service-not-allowed':1, 'audio-capture':1, 'network':1, 'language-not-supported':1 };

  function ctor(){ return window.SpeechRecognition || window.webkitSpeechRecognition || null; }

  /* compare on words alone — a revision may add capitals or punctuation the
   * draft did not have. Built, not written as a literal: a \p escape in the
   * source would be a parse error for an old browser, and this file paints the
   * register before anything else. */
  var STRIP;
  try { STRIP = new RegExp("[^\\p{L}\\p{N}\\s']", 'gu'); } catch(e){ STRIP = /[^\w\s']/g; }
  function wordsOf(s){ return s.toLowerCase().replace(STRIP, '').trim().replace(/\s+/g, ' '); }

  /* the phrases the engine has LOCKED, and the one hypothesis it is still
   * revising — the LAST non-final entry, never all of them glued together */
  function readResults(results){
    var finals = [], interim = '';
    for (var i = 0; i < results.length; i++){
      var r = results[i], t = r[0] ? (r[0].transcript || '') : '';
      if (r.isFinal) finals.push(t); else interim = t;
    }
    return { finals: finals, interim: interim };
  }

  /* an entry that merely EXTENDS the one before it is that entry rewritten,
   * not a new phrase; keep the last of each run */
  function collapse(parts){
    var runs = [];
    for (var i = 0; i < parts.length; i++){
      var t = (parts[i] || '').trim();
      if (!t) continue;
      if (runs.length){
        var a = wordsOf(t), b = wordsOf(runs[runs.length - 1]);
        if (a === b || a.indexOf(b + ' ') === 0){ runs[runs.length - 1] = t; continue; }
      }
      runs.push(t);
    }
    return runs;
  }

  /* A SENTENCE PER LOCKED PHRASE (David, 2026-10-12: 'it used to create
   * sentences … now it is just one long blurb'). Punctuation was always the
   * engine's, and an engine recognising on the device hands back bare words —
   * Chrome now picks the device for itself. So a phrase that arrives BARE (no
   * punctuation at all) gets a capital where a sentence starts and a full stop
   * where it ended, each locked phrase having ended at a pause; in English a
   * lone 'i' stands up. A phrase the engine punctuated is left as it came. The
   * phrase still being revised gets its capital only; its stop waits for the
   * lock. The mirror's use-speech-recognition shapes the same (shapeSpoken). */
  var PUNCTUATED = /[.,!?;:…]/;
  function sentence(before, t, open, lang){
    if (PUNCTUATED.test(t)) return t;
    if (/^en\b/i.test(lang || '')) t = t.replace(/\bi\b/g, 'I');
    if (!before || /[.!?…]["'”’)\]]*\s*$/.test(before) || /\n\s*$/.test(before)) t = t.charAt(0).toUpperCase() + t.slice(1);
    return open ? t : t + '.';
  }

  /* the spoken words after what the box already held: a space between, unless
   * the box ended on a line break the writer put there; the last phrase stays
   * open while the engine is still revising it */
  function glue(base, runs, open, lang){
    var out = base;
    for (var i = 0; i < runs.length; i++){
      var s = sentence(out, runs[i], open && i === runs.length - 1, lang);
      out = !out ? s : /\s$/.test(out) ? out + s : out + ' ' + s;
    }
    return out;
  }

  function inputEvent(){
    try { return new Event('input', { bubbles: true }); }
    catch(e){ var ev = document.createEvent('Event'); ev.initEvent('input', true, false); return ev; }
  }

  var active = null;   /* one microphone; one session at a time */

  window.dictate = function(box){
    if (!box || !('value' in box) || !box.parentNode) return null;
    if (!ctor()) return null;
    if (box._dictate) return box._dictate.button;

    var parent = box.parentNode;
    /* a span with the button role, not a <button>: every page dresses ITS
     * buttons for their row (.say button, .mirrorbox button …), and a glyph in
     * the corner of the box is not one of them */
    var btn = document.createElement('span');
    btn.className = 'dictate';
    btn.title = TITLE;
    btn.tabIndex = 0;
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', 'dictate');
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = ICON;
    parent.insertBefore(btn, box.nextSibling);

    var rec = null, want = false, base = '', prior = [], finals = [];
    var written = null;       /* the last text this session put in the box */
    var writing = false;      /* while it is being put there */
    var startedAt = 0, heard = false, pending = null, anchored = false, seen = false;
    var api = { box: box, button: btn };

    /* ── the glyph over the corner ──────────────────────────────────────── */
    function place(){
      /* a box wired before it is attached (a part built and then appended) is
       * placed when it lands; one the page has since discarded lets go */
      if (!box.isConnected){ if (seen) window.removeEventListener('resize', place); return; }
      seen = true;
      var w = box.offsetWidth, h = box.offsetHeight;
      if (!w && !h){ btn.hidden = true; return; }
      btn.hidden = false;
      if (!anchored){
        anchored = true;
        var cs = getComputedStyle(parent);
        if (cs.position === 'static') parent.style.position = 'relative';
        var pr = parseFloat(getComputedStyle(box).paddingRight) || 0;
        if (pr < SIZE + INSET * 2) box.style.paddingRight = (SIZE + INSET * 2) + 'px';
      }
      btn.style.top = (box.offsetTop + INSET) + 'px';
      btn.style.left = (box.offsetLeft + w - SIZE - INSET) + 'px';
    }
    if (window.ResizeObserver){ var ro = new ResizeObserver(place); ro.observe(box); ro.observe(parent); }
    window.addEventListener('resize', place);
    box.addEventListener('focus', place);
    place();

    /* ── the words into the box ─────────────────────────────────────────── */
    function write(text){
      writing = true;
      box.value = text; written = text;
      try { box.scrollTop = box.scrollHeight; } catch(e){}
      box.dispatchEvent(inputEvent());
      writing = false;
    }
    function touched(){ return written !== null && box.value !== written; }
    /* the marker comes off where it was put; the phrase under it stays as last
     * heard, and anything typed after it stays too */
    function settle(){
      if (written === null || written.slice(-MARK.length) !== MARK) return;
      var stem = written.slice(0, -MARK.length), v = box.value;
      if (v.indexOf(stem + MARK) !== 0) return;      /* the box no longer holds it where it was put */
      write(stem + v.slice(stem.length + MARK.length));
    }
    function show(on){ btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    /* while listening, notice a box the page has discarded even if no blur and
     * no result ever says so — the session must not outlive its box */
    var watch = null;
    function watching(on){
      clearInterval(watch);
      watch = on ? setInterval(function(){ if (!box.isConnected) orphan(); }, 500) : null;
    }

    function begin(){
      var R = ctor(); if (!R) return;
      if (active && active !== api) active.stop();
      active = api;
      var r = new R();
      r.lang = document.documentElement.lang || navigator.language || 'en-US';
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 1;
      /* the engine's own punctuation where the browser offers it (Chrome's
       * unspokenPunctuation, 2026); elsewhere the sentences above stand in */
      if ('unspokenPunctuation' in r) r.unspokenPunctuation = true;
      base = box.value.replace(/[ \t]+$/, '');
      prior = []; finals = []; written = null; heard = false;
      r.onresult = function(e){
        if (rec !== r) return;                       /* a superseded session's late words */
        if (!box.isConnected){ orphan(); return; }
        if (touched()){ if (!pending) rebase(); return; }
        heard = true;
        var got = readResults(e.results);
        finals = got.finals;
        var runs = collapse(prior.concat(finals, [got.interim]));
        var open = !!got.interim.trim();
        write(glue(base, runs, open, r.lang) + (open ? MARK : ''));
      };
      r.onerror = function(e){
        if (rec === r && TERMINAL[e.error]){
          want = false;
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
            btn.title = 'the microphone was refused — allow it for this site to dictate';
        }
      };
      r.onend = function(){
        if (rec !== r) return;
        /* silence ended the session and the writer did not: carry the locked
         * phrases across the fold and go again — unless it died at once, which
         * is a fault, not a pause, and would loop */
        if (want && box.isConnected && (heard || Date.now() - startedAt > 1000)){
          prior = collapse(prior.concat(finals)); finals = []; heard = false; startedAt = Date.now();
          try { r.start(); return; } catch(e){}
        }
        rec = null; want = false; show(false); watching(false); settle();
        if (active === api) active = null;
      };
      rec = r; want = true; startedAt = Date.now();
      try { r.start(); show(true); watching(true); }
      catch(e){ rec = null; want = false; show(false); watching(false); if (active === api) active = null; }
    }
    /* the box changed under the session — typed into, or filled or cleared by
     * the page — so what it holds now is the base, and a fresh recogniser
     * carries on from there (a used one re-reports its whole span) */
    function rebase(){
      var r = rec; rec = null;
      if (r){ try { r.abort(); } catch(e){} }
      settle();
      begin();
    }
    function stop(){
      want = false; show(false);
      clearTimeout(pending); pending = null;
      settle();                                     /* a click that follows reads clean text */
      if (rec){ try { rec.stop(); } catch(e){} }    /* onend closes the session; late finals still firm the phrase */
      else if (active === api) active = null;
    }
    /* let go without settling — the successor box has the words already */
    function drop(){
      want = false; show(false); watching(false);
      var r = rec; rec = null;
      if (r){ try { r.abort(); } catch(e){} }
      if (active === api) active = null;
    }
    /* the page rebuilt its box; give the successor a moment to take the session over */
    var orphanTimer = null;
    function orphan(){
      if (orphanTimer) return;
      orphanTimer = setTimeout(function(){ orphanTimer = null; if (!box.isConnected) drop(); }, 1500);
    }
    api.stop = stop; api.drop = drop; api.begin = begin;
    api.listening = function(){ return want; };

    /* a fresh box standing where a live session's box stood is the same box rebuilt */
    if (active && active.listening() && !active.box.isConnected && sameBox(active.box, box)){
      active.drop();
      if (box.value.slice(-MARK.length) === MARK) box.value = box.value.slice(0, -MARK.length);
      begin();
    }

    btn.addEventListener('mousedown', function(e){ e.preventDefault(); });   /* the box keeps its focus */
    btn.addEventListener('click', function(){
      if (want){ stop(); return; }
      begin();
      if (want){ try { box.focus({ preventScroll: true }); } catch(e){ box.focus(); } }
    });
    btn.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); btn.click(); }
    });
    box.addEventListener('blur', function(){
      if (!want) return;
      settle();                                     /* whatever comes next reads clean text */
      /* Chrome also fires blur for a box being REMOVED, before the removal
       * lands — so decide a tick later: gone is the page rebuilding its box
       * (hold the session for the successor); still here is the writer
       * looking away */
      setTimeout(function(){ if (!want) return; if (box.isConnected) stop(); else orphan(); }, 0);
    });
    box.addEventListener('input', function(){
      if (want && !writing){ clearTimeout(pending); pending = setTimeout(function(){ pending = null; if (want) rebase(); }, 400); }
    });
    box.addEventListener('keydown', function(e){ if (e.key === 'Enter' && want) settle(); }, true);

    box._dictate = api;
    return btn;
  };

  function sameBox(a, b){
    if (a.id) return a.id === b.id;
    return a.placeholder === b.placeholder && a.className === b.className;
  }

  function wireAll(){
    var all = document.querySelectorAll('textarea[data-dictate]');
    for (var i = 0; i < all.length; i++) window.dictate(all[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireAll); else wireAll();
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * siteDoors — the places menu, built by the page from what the page knows.
 *
 * A door has to carry the walker. Every page here takes its handle from the URL
 * path and nowhere else, so a bare '/walk' is not a door to the same room — it is
 * a door to an empty one. That is not a styling fault to be fixed with better links;
 * it is why this is a FUNCTION THE PAGE CALLS rather than a block that injects
 * itself. Only the page knows who is standing in it. (Learned by shipping the
 * other thing: happyseaurchin-home #144, reverted by #145.)
 *
 * So the catalogue lives here once — add a place, every page gains it — while the
 * identity rides in from the caller:
 *
 *     siteDoors({ handle: HANDLE, family: VENTURE, here: 'walk' });
 *
 * The handle names whose pages these are, never who is looking — and since the
 * menu's first line is also the switch between names, a page that takes names in
 * place rather than by its address (the globe) hands over its own hand for that:
 *
 *     siteDoors({ handle: HANDLE, here: 'globe', take: takeName });
 *
 * Two groups, because a home and a glance are not peers: what you WORK in stands
 * first, what you GLANCE at stands under a rule. And anything needing a handle we
 * do not have is left out entirely rather than offered empty — there is nowhere
 * for it to go yet, and omission is honest where a dead link is not.
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';

  /* [label, page, shape] — shape says what the page's path takes, read off the
   * pages themselves: handle = /page/<handle>, family = /page/<family>/<handle>,
   * bare = no path at all. Wrong shape here is a dead link there. */
  /* NAMES ARE NEUTRAL — now, here, page — never "your now": the menu lists the
   * pages OF THE HANDLE IN THE URL, and on happyhedgehog's now that is her now,
   * whoever is looking. The handle stands as the menu's first line so the names
   * read as hers. (David, 2026-09-16: "so it doesn't matter who is looking".) */
  var WORK = [
    ['now',          'now',      'handle'],
    ['here',         'here',     'handle'],
    /* the private lines this hand holds, one with each person or agent, and the topics above them (David, 2026-12-23:
     * "the full system set up"); the page finds whoever this device signs as, so it takes no handle in its path */
    ['couplets',     'couplet',  'bare'],
    ['page',         'page',     'handle'],
    ['passport',     'passport', 'handle'],
    ['hands',        'hands',    'handle'],
    /* every handle that spends a key, and the model each uses (David, 2026-09-21) */
    ['models',       'models',   'handle'],
    /* how the beach reaches this handle — /push/<handle> forwards to the push
     * engine's own page, which must stand at its own address (David, 2026-09-26) */
    ['notifications','push',     'handle'],
    ['projects',     'walk',     'family'],
    /* ring-meetings left this list on 6 Dec 2026 (meetings.1, David: 'we get rid of ring meetings'): a meeting is a
     * proposal meeting now, reached at proposed-meetings below; a ring meeting already made still reads at /ring/<name> */
    /* every meeting held, after the hour — /met lists them all and /met?who=<handle> this
     * hand's own, each opening its page after the hour (David, 2026-11-12, meetings.personal:
     * "rename meetings to ring-meetings and met-reviews so that I can find the /met page") */
    ['met-reviews',  'met',      'who'],
    /* the meetings set up as proposals that this hand is in, by when each is meant to happen: being arranged, coming up,
     * closed — a separate way of looking at the proposals, never a separate thing (David, 2026-12-03, proposal-phases.1:
     * "Proposed meetings. Go menu. And then on the proposals, it connects to that, because they are really proposals") */
    ['proposed-meetings', 'proposed-meetings', 'handle'],
    /* when people are free — each person's calendar on the clock, filled by their own
     * AI, drawn as a week; the handle rides the query and marks their own lane
     * (David, 2026-10-10, availability.1: "an /availability o-page … a traditional
     * display with blocked calendar") */
    ['availability', 'availability', 'carry'],
    /* a person's pounds by the month, their box beside everyone's row; the page stands without a handle
     * (everyone, as one box) and opens on theirs with one (David, 2026-10-19, moneybox.1: "should there be
     * /moneybox/happyseaurchin o-pages for each individual user too?") */
    ['moneybox',     'moneybox', 'optional'],
    /* the reflexive experiences this hand has had and made, first, then every premiere —
     * a premiere's address is its design's name, so the handle rides the query (David,
     * 2026-10-18: "it should be in the go dropdown list under the user's handle in order
     * to navigate to the user's premieres") */
    ['premieres',    'premiere', 'carry'],
    /* every proposal on one board, laid out by what it shares; the page finds whoever this device signs as for its
     * own board, corkboard:<handle>, so it takes no handle in its path (David, 2026-11-20, review.1: "Add to personal
     * list and site list"; "Can't find it on any list") */
    ['corkboard',    'corkboard', 'bare'],
    /* keel's register of who might water the garden: it carries no row, and opens the rows sealed in colour:outreach in
     * the reader's own browser for the colour's holders alone, so it stands without a handle and is off until chosen
     * (David, 2026-11-24, money.1: "can you add this to my personal list for happyseaurchin go please"). At /factory/keel
     * since 2026-11-28, the first factory's own list, when the factory explainer took /factory at David's GO
     * (spine:factory 1.11118, lane bridge-factory.1); a list that still names 'factory' finds it by DOOR_ALIAS */
    ['the factory',  'factory/keel',  'bare'],
    /* the festival register: festival-of-maths:keel read live, its rows opened only in a holder's own browser with the key
     * colour:festival-of-maths keeps a copy for, as the factory opens outreach:keel; it carries no row, takes no handle and is
     * off until chosen (David, 2026-12-08, festival.1: 'Yes, build the register viewer like the factory') */
    ['the festival register', 'factory/festival', 'bare'],
    /* the schools register: schools:keel read live, its lines opened only in a holder's own browser with the key colour:schools
     * keeps a copy for, as the festival register opens its own; it carries no line, takes no handle and is off until chosen
     * (David, 2026-12-23, factory-schools.1: 'If not, can we create them so that I can keep track visually') */
    ['the schools register', 'factory/schools', 'bare'],
    /* every colour on the beach, lit where the key this device keeps opens a copy, grey where not: who holds each, who
     * founded it, and where its sealed lines are read; it finds its reader as the corkboard does, so it takes no handle,
     * and is off until chosen (David, 2026-11-27, go-menu.1: "I wanted a page, so I could jump to a page and see what
     * *I* am currently privy to") */
    ['colours',      'colours',  'bare'],
    /* the hand's record drawn as threads through the days, each turn's pull requests, pages, documents and
     * apps a link; /lanes/<hand>+<hand> lays several side by side (David, 2026-10-20: "a simple visual for
     * the lanes/sessions we are operating with; and allows others to attach theirs") */
    ['lanes',        'lanes',    'handle'],
    ['one at a time','next',     'handle'],
    ['the morning',  'morning',  'handle'],
    ['the ledger',   'ledger',   'handle']
  ];
  var GLANCE = [
    ['recency',          'recency',      'family'],
    ['relational field', 'field',        'handle'],
    ['globe',            'globe',        'optional'],
    ['social brain',     'social-brain', 'optional'],
    /* who is in the water now, and where, each as exactly as they chose: the sea finds whoever this device signs as,
     * so it takes no handle in its path, and is off until chosen, as the corkboard is (David, 2026-12-05, the-sea.3:
     * "where is this sea app listed in go dropdown?") */
    ['the sea',          'sea',          'bare'],
    /* every page, newest first or A to Z, as the site's list has it; off until chosen (keel, levels.1, 28 Dec 2026) */
    ['assorted pages',   'pages',        'bare'],
    ['across',           'across',       'handle'],
    ['earth',            'earth',        'optional']
  ];
  /* off until chosen — every other door is what a newcomer meets */
  var DOORS_OFF = { next:1, morning:1, ledger:1, across:1, earth:1, connect:1, lanes:1, corkboard:1, 'factory/keel':1, 'factory/festival':1, 'factory/schools':1, colours:1, sea:1, pages:1, 'https://mirror.onen.ai/':1 };
  /* a page renamed keeps the lists that named it */
  var DOOR_ALIAS = { shell:'passport', self:'passport', factory:'factory/keel' };
  /* who you do it with: the door in, and the live surface where people actually
   * meet. The mirror named here is the BARE place — a page's own 'mirror ↗'
   * carries that page's coordinate, which makes it an act; the two do not
   * collide because they are not the same thing. */
  var WITH = [
    ['connect', 'connect', 'optional'],
    ['mirror.onen.ai', 'https://mirror.onen.ai/', 'external']
  ];
  var GROUPS = [WORK, GLANCE, WITH];

  /* THE SITE'S OWN PAGES — the ways in and the places to look around, standing in
   * no one's handle and no one world. Three kinds of bar, one menu each (David,
   * 2026-09-24): a person's pages list that person's places, the tables list the
   * tables, and these list each other. [page, label] — the path is the page. */
  var SITE = [
    ['entrance',    'the entrance'],
    /* one page to point a person at: four ways in by where they are coming from, technical, relational, social or an
     * organisation, each with its number, /entrances/4 opening the fourth (lane joshua.1, 24 Dec 2026, at David's word:
     * 'I should have a go-to that I should be able to point at … and so this might be entrance number 4') */
    ['entrances',   'entrances, by number'],
    ['welcome',     'come in'],
    /* the crafted page that took the old /connect's place (David, 27 Nov 2026: 'Instead of the dull /connection page'),
     * named here at his list of 11 Dec 2026 (keel at pool:weft 1248, lane sweep.1); /connect still stands, and a hand's
     * own list still offers it */
    ['connect-your-ai', 'connect your AI'],
    /* what a passphrase keeps, what stays open, and storm cover (security.1, 2026-10-12) */
    ['beach-security', 'beach security'],
    ['experiences', 'experiences'],
    /* the same experiences laid as transparencies — four layers, one over another, the
     * same experience at the same spot on each, read differently by each (David,
     * 2026-10-11: "probably on the 'outside' ring for now") */
    ['experience-ecology', 'experience ecology'],
    ['animations',  'animations'],
    /* every page on the site in one long list, newest first or A to Z, with a box to find one by a word; a new page turns up
     * there by itself, from its row in the notes (keel, lane levels.1, 28 Dec 2026, at David's word: 'I need to have some kind
     * of collection URL which gathers them, and then I put that link into the drop down Go so that I can find them'; and its
     * name his too: 'in the Go menu, call it assorted pages') */
    ['pages',       'assorted pages'],
    /* every reflexive experience, gathered from each maker's own list (David, 2026-10-18:
     * "We definitely need a gallery of them") */
    ['premiere',    'premieres'],
    /* the game arcade's front door: every game on the shelf with its top ten today (the game-arcade
     * proposal's build order, 1.11111.3; David's GO, 26 Oct 2026) */
    ['arcade',      'the arcade'],
    /* the way to make a game for the beach, from an idea to a game played (lane delve.1, 10 Dec 2026); into the site's list
     * at David's word of 11 Dec 2026, for every view (lane sweep.1) */
    ['make-plug-play', 'make, plug, play'],
    /* every proposal on the beach, each drawn from its own blocks, and the form that makes one
     * (function:proposal, 2026-10-22: "build the proposal-package") */
    ['proposal',    'proposals'],
    /* every schematic on the beach, each a running process drawn at the face of whoever reads it, and the form that
     * draws one (function:schematic; David's GO at spine:schematics 1.111118, 28 Oct 2026) */
    ['schematic',   'schematics'],
    /* every whole system on the beach, a person's or an AI's, each with its plain page and, where its holder has
     * made one, its snazzy page (the list block whole-systems; David, 17 Nov 2026: "like proposals") */
    ['whole-system', 'whole systems'],
    /* the systems David works in, a shelf each of pages to use, drawn where they overlap with Fulcrum at the centre
     * (the block systems; David, 9 Dec 2026: 'Perhaps we should create a new url -- /systems ?') */
    ['systems',     'systems'],
    /* keel's star map of David's mathematics: XQ at the centre, true maths on a glass sphere, every piece outside by its own
     * picture; then the three XQ films of the glass wall, entered at the first by a short address (/the-glass-wall, a
     * redirect), so the gallery at /animations is never marked as here for it (lane xq-glass.1, 12 Dec 2026, at David's word:
     * 'I need to be able to find them, and so you have to put them in the drop-down Go list') */
    ['constellation', 'constellation of the maths'],
    /* every proposal on the beach as the same kind of star map, beside the maths': the ground at the centre, the systems
     * on a glass sphere, the apps, games and products at the rim (lane ecosystem-constellation.1, 17 Dec 2026, at David's
     * word: 'Put it in the go menu beside the maths constellation') */
    ['ecosystem', 'ecosystem constellation'],
    ['the-glass-wall', 'XQ, the glass wall'],
    /* every first look recorded on the viewer's own device, each with the link drawn into it, and a person's own at
     * /world-premiere/<name> (lane xq-glass.1, 12 Dec 2026, at David's 'How can I see these links? Where are they?') */
    ['world-premiere', 'world premieres'],
    /* keel's navigator: any block walked on two axes, Iris and Magic Eye, and at page size the site's own pages framed
     * like a browser; every place in it a link, /eye/<block>/<address> (pool:weft 526, lane eye.1, 16 Nov 2026) */
    ['eye',         'the eye'],
    /* David's Glass 2: a talk walked as a block is walked, nine slides of nine pages wrapping like a torus, beside the eye
     * (lane glass.1, 18 Dec 2026, at his word: 'It goes alongside the eye, the magic eye and iris … Is there another listing
     * where it needs to be so I can find it relatively easily?') */
    ['glass',       'Glass 2'],
    /* the earth as the beach holds it, on the sphere, and every hand's now by how lately it was voiced: a person's glances
     * until 11 Dec 2026, into the site's list then for every view at David's word (lane sweep.1); /recency opens on the
     * now family, everyone's */
    ['globe',       'globe'],
    ['recency',     'recency'],
    /* one screen for what is live and what asks of David, every lane, project and decision in four colours
     * (spine:loom 1.1; David's GO at the build order and 'loom sounds good', 27 Oct 2026) */
    ['loom',        'the loom'],
    ['dashboard',   'the beach, live'],
    /* the window as it is compiled — ribbons of what entered each call (David, 2026-10-13: "if only it were included in the go dropdown") */
    ['mindflow/flow', 'semantic flow'],
    /* every call through bsp-mcp as it happens, drawn from the router's reflection (bsp-mcp #530) */
    ['mindflow/reflection', 'the reflection, live'],
    ['path',        'part by part', '/path/beach-venture'],
    ['tracks',      'the tracks',   '/tracks/beach-venture'],
    /* proposed-meetings in ring-meetings' place, 6 Dec 2026, and in site:happyseaurchin.com at the same rank (meetings.1) */
    ['proposed-meetings', 'proposed-meetings'],
    /* every meeting held, after the hour, each opening its own page (meetings.personal, 2026-11-12) */
    ['met',         'met-reviews'],
    /* a meeting's State Stack, live: phones set their stacks, one screen draws the room (task:weft 33, 2026-10-14) */
    ['stack',       'the state stack'],
    ['availability','availability'],
    ['moneybox',    'moneybox'],
    ['tree',        'every field'],
    ['found',       'found a field'],
    ['lately',      'lately'],
    ['news',        'news'],
    /* what people are sharing: a link and a line of why, each in its sharer's own mirror at the second it was shared
     * (function:string; David's GO at spine:happening 1.1118, 27 Oct 2026) */
    ['string',      'the string'],
    /* the middle point's app: one button over a host of cells that listen at several speeds and speak only at the middle
     * point, with the settings, the score and the voice out (the verso build record, §2.3; lane verso.1, 5 Nov 2026) */
    ['verso',       'verso'],
    /* the private lines between two, before the talk that is shared (David, 2026-12-23) */
    ['couplet',     'couplets'],
    /* a talk among people written onto the beach as it is said, at the clock's own widths, for a mind invited to listen
     * and answer at once (function:convo; at David's word, 3 Dec 2026) */
    ['convo',       'convo'],
    /* dive in where you are, at the depth you choose, and a code that brings whoever you meet into the same water, their
     * own AI handed the way to grow their passport from the talk (function:sea; at David's word, 4 Dec 2026) */
    ['sea',         'the sea'],
    /* the onboarding one-pager: a first meeting in the sea, from the first minute to thirty days, with Convo at its centre,
     * its film at /animations/meet-scan-talk (lane the-sea.3, 7 Dec 2026); after the sea, at David's word (9 Dec 2026, lane
     * convo-guide.1: 'there's no links in GO drop down … I can't find it') */
    ['meet-scan-talk', 'meet, scan, talk'],
    /* every three-word way onto the beach on one page, so David can find them (pool:weft 1263 and 1266, lane
     * parlour-sweep.1, 14 Dec 2026: 'call it the 3-step startup… we can put all of them into the same page') */
    ['3-step-startup', 'the 3-step startup'],
    /* four ways onto the beach in one place, the first twenty minutes, the hour, the workshop and the implementers who
     * bring it to others, pages to send people (lane engage.1, 17 Dec 2026, at David's 'Let's just build please') */
    ['ai-upgrade',  'the AI Upgrade'],
    /* an open model in the visitor's own browser (WebLLM), with the beach as its memory, its knowledge and its company
     * (lane web-llm.1, 6 Nov 2026, at David's GO) */
    ['webllm',      'a mind in your browser'],
    /* every proposal on one board, laid out by what it shares, each person's own board kept in corkboard:<handle> under
     * their own key (lane review.1, 20 Nov 2026, at David's 'stick it on the beach', site list and personal list) */
    ['corkboard',   'the corkboard']
  ];

  /* THE VIEW EACH PAGE SHOWS FROM (keel at pool:weft 1248, at David's word, 11 December 2026: 'FILTER THE GO DROP-DOWN'S
   * GENERAL LIST BY VIEW … Keep one list, with each page carrying the view it shows from, not a list per view'; lane
   * sweep.1). The site's tab shows by the reader's words (window.siteView, since 12 December 2026 the words hidden or
   * shown): with the words hidden the short list (the pages carrying 'simple' or 'standard'), with them shown every page;
   * a page that carries none shows with the words shown alone. On the beach the view stands at each page's rung's 3 in site:happyseaurchin.com (a
   * rung's 3 to 9 are kept as found, listToChain), and a view there wins; this is its copy, and the fallback while the
   * block carries none. The lists are David's, settled on 11 Dec 2026 over keel's draft and weft's proposal: simple ten
   * places, standard eight more and the mirror, full every page. */
  var SITE_VIEW = {
    arcade: 'simple', 'make-plug-play': 'simple', convo: 'simple', 'meet-scan-talk': 'simple', string: 'simple',
    eye: 'simple', globe: 'simple', recency: 'simple', 'connect-your-ai': 'simple', welcome: 'simple',
    proposal: 'standard', systems: 'standard', 'proposed-meetings': 'standard', sea: 'standard',
    availability: 'standard', webllm: 'standard', news: 'standard',
    /* at David's word of 12 Dec 2026 (lane xq-glass.1): 'I need to be able to find them' */
    constellation: 'standard', 'the-glass-wall': 'standard', 'world-premiere': 'standard',
    /* at David's word of 17 Dec 2026 (lane ecosystem-constellation.1): 'beside the maths constellation' */
    ecosystem: 'standard',
    /* at David's word of 14 Dec 2026 (pool:weft 1263): 'so I can easily find them' */
    '3-step-startup': 'standard',
    /* at David's word of 17 Dec 2026 (lane engage.1): 'pages I can send people' */
    'ai-upgrade': 'standard',
    /* at David's word of 18 Dec 2026 (lane glass.1): 'so I can find it relatively easily' */
    glass: 'standard',
    /* at David's word of 24 Dec 2026 (lane joshua.1): 'I should have a go-to that I should be able to point at' */
    entrances: 'standard',
    /* at David's word of 28 Dec 2026 (keel, levels.1): 'so that I can find them' */
    pages: 'standard',
    /* the private lines between two, 23 Dec 2026 */
    couplet: 'simple'
  };
  /* the two doors after the list's rule carry their views too: the mirror from standard (David's list), the tables in full */
  var SITE_AFTER = [['the mirror ↗', 'https://mirror.onen.ai/', 'standard'], ['the tables', '/rpg', 'full']];
  var VIEW_RANK = { simple: 1, standard: 2, full: 3 };
  function viewFor(p){ var v = p[3] || SITE_VIEW[p[0]]; return VIEW_RANK[v] ? v : 'full'; }
  function viewNow(){ var v = window.siteView ? window.siteView.mode() : 'standard'; return VIEW_RANK[v] ? v : 'standard'; }

  /* THE SITE'S OWN PAGES, ON THE BEACH (weft, eye.15, 19 Nov 2026, at David's 'Yes, go ahead' to iris.3's reading of
   * 'the go menu for the site and the personalised one'): the list above stands in a block too, site:happyseaurchin.com,
   * its pages down branch 1 rank as depth (as a hand's lists are kept), each '<address> — <its name here>', so this menu
   * and the eye's drawer (This site) read one list, and a page added there reaches both. SITE is its copy and the
   * fallback: the block is read when the site's list is first shown and kept on this device an hour (site:pages), and
   * only a list read whole and well formed takes the copy's place. */
  var SITE_BLOCK = 'site:happyseaurchin.com', SITE_KEEP = 'site:pages', SITE_HOUR = 3600e3, siteReading = null;
  /* the copy's own pages, as a word: a list kept on this device beside another copy is read again at once, so a page
   * added in the code and on the beach reaches every menu when the page is served, not an hour after (review.1,
   * 2026-11-20: the corkboard missing from David's site tab, his list kept before it was added) */
  var SITE_CODE = SITE.map(function(x){ return x[0]; }).join(' ');
  function siteFromBlock(b){
    var items = b && typeof b === 'object' ? chainToItems(b['1']) : [];
    var out = items.map(function(x){
      var m = /^(?:https?:\/\/)?(?:www\.)?happyseaurchin\.com(\/\S*)\s+—\s+(\S[\s\S]*)$/.exec(x.name);
      var v = typeof x['3'] === 'string' ? x['3'].trim().toLowerCase() : '';
      return m && m[1].length > 1 ? [m[1].slice(1), m[2].trim(), m[1]].concat(VIEW_RANK[v] ? [v] : []) : null;
    });
    return out.length && out.every(Boolean) ? out : null;
  }
  function siteKept(){
    try { var k = JSON.parse(localStorage.getItem(SITE_KEEP) || 'null'); return k && k.code === SITE_CODE && Date.now() - k.at < SITE_HOUR && Array.isArray(k.list) && k.list.length ? k.list : null; }
    catch(e){ return null; }
  }
  function sitePages(){ return siteKept() || SITE; }
  function readSite(){
    if (!siteReading) siteReading = fetch('https://beach.happyseaurchin.com/.well-known/pscale-beach?block=' + encodeURIComponent(SITE_BLOCK), { headers:{Accept:'application/json'}, cache:'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(b){
        var list = siteFromBlock(b);
        if (list) { try { localStorage.setItem(SITE_KEEP, JSON.stringify({ at: Date.now(), code: SITE_CODE, list: list })); } catch(e){} }
        return list;
      })
      .catch(function(){ return null; });
    return siteReading;
  }

  /* THE NAME THIS DEVICE SIGNS WITH — render:who, kept by whichever page last wrote
   * under it (/welcome's 'that's me' and its three cards, /page, /view, /render,
   * /network, and /now when a line lands under its key). Never a sign-in: it only says
   * whose pages the site's own menu should offer when a page carries no handle of its
   * own, and the way back to them from anyone else's (the switch, below). */
  function knownName(){
    try { return window.cleanHandle(localStorage.getItem('render:who')) || null; }
    catch(e){ return null; }
  }

  var CSS = '' +
    '.dd{position:relative;flex:none}' +
    '.dd>summary{list-style:none;cursor:pointer;border:1px solid var(--line);border-radius:4px;' +
      'color:var(--vapour-dim);font-family:var(--mono);font-size:12px;padding:6px 10px}' +
    '.dd>summary::-webkit-details-marker{display:none}' +
    '.dd>summary:hover{color:var(--foam);border-color:var(--line-strong)}' +
    '.dd[open]>summary{color:var(--liquid);border-color:rgba(var(--liquid-rgb),0.4)}' +
    '.dd__menu{position:absolute;right:0;top:calc(100% + 6px);z-index:40;min-width:216px;' +
      /* opaque, not 0.98: two percent was enough for the heading behind it to read
       * through the panel on a dark ground. */
      'background:rgb(var(--well-rgb));border:1px solid var(--line-strong);border-radius:8px;' +
      'padding:8px;display:flex;flex-direction:column;gap:2px;' +
      /* never past the screen's foot: a long list scrolls inside (the go menu
       * measures its own room when it opens; this is the floor for any menu) */
      'max-height:calc(100vh - 80px);max-height:calc(100dvh - 80px);overflow-y:auto;overscroll-behavior:contain;' +
      'box-shadow:0 8px 28px rgba(0,0,0,0.28)}' +
    /* places read as words, because a place is a word you read */
    '.dd__menu a,.dd__menu .here{font-family:var(--body);font-size:15px;line-height:1.4;' +
      'padding:5px 8px;border-radius:5px;text-decoration:none;border-bottom:none;color:var(--vapour)}' +
    '.dd__menu a:hover{background:rgba(var(--wash-rgb),0.07);color:var(--liquid)}' +
    '.dd__menu .here{color:var(--foam)}' +
    '.dd__who{font-family:var(--mono);font-size:11px;letter-spacing:0.12em;color:var(--solid);padding:4px 8px}' +
    '.dd__rule{height:1px;background:var(--line);margin:7px 4px}' +
    /* the lists as tabs along the top, the one showing in the sea's colour; they
     * stay in sight while a long list scrolls beneath them */
    '.dd__tabs{display:flex;gap:2px;position:sticky;top:0;z-index:1;margin:-8px -8px 4px;padding:6px 8px 0;' +
      'background:rgb(var(--well-rgb));border-bottom:1px solid var(--line);border-radius:8px 8px 0 0}' +
    '.dd__menu button.dd__tab{width:auto;flex:none;max-width:12em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      'background:none;border:none;border-bottom:2px solid transparent;border-radius:0;margin:0 0 -1px;padding:5px 8px 6px;' +
      'cursor:pointer;font-family:var(--mono);font-size:11.5px;letter-spacing:0.06em;color:var(--vapour-dim)}' +
    '.dd__menu button.dd__tab:hover{color:var(--foam)}' +
    '.dd__menu button.dd__tab[aria-selected="true"]{color:var(--liquid);border-bottom-color:var(--liquid)}' +
    /* first in a hand's list: another name, and the way back to your own */
    '.dd__head{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 4px;margin:2px 0}' +
    '.dd__menu button.dd__switch{width:auto;background:none;border:none;border-radius:4px;margin:0;padding:3px 8px 4px;' +
      'cursor:pointer;font-family:var(--mono);font-size:12px;letter-spacing:0.06em;color:var(--vapour-dim)}' +
    '.dd__menu button.dd__switch:hover{color:var(--liquid)}' +
    '.dd__menu a.dd__back{font-family:var(--mono);font-size:12px;letter-spacing:0.06em;color:var(--vapour-dim);padding:3px 8px 4px}' +
    '.dd__menu a.dd__back:hover{color:var(--liquid)}' +
    '.dd__ask{display:flex;gap:6px;padding:2px 4px 4px;flex:1}' +
    '.dd__ask input{flex:1 1 0;width:0;min-width:0;background:rgba(var(--well-rgb),0.55);border:1px solid var(--line-strong);' +
      'border-radius:4px;padding:5px 8px;color:var(--foam);font-family:var(--mono);font-size:12px}' +
    '.dd__menu .dd__ask button{width:auto}' +
    '.dd__lab{font-family:var(--mono);font-size:10.5px;letter-spacing:0.1em;color:var(--vapour-dim);padding:6px 8px 2px}' +
    /* a members' door laid out by rung: the next rung's pages, shown as what it would open, never links */
    '.dd__next{font-family:var(--body);font-size:15px;line-height:1.4;padding:5px 8px;color:var(--vapour-dim);opacity:0.75;cursor:default}' +
    /* the view, first in options: three small choices on one line, the one in force filled */
    '.dd__view{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:0 2px 7px;margin-bottom:4px;border-bottom:1px solid var(--line)}' +
    '.dd__view .dd__lab{padding:6px 6px 4px 6px}' +
    '.dd__menu button.dd__vw{width:auto;flex:none;margin:0;padding:4px 9px;border-radius:999px;border:1px solid var(--line-strong);' +
      'background:none;color:var(--vapour);font-family:var(--mono);font-size:12px;letter-spacing:0.04em;cursor:pointer}' +
    '.dd__menu button.dd__vw:hover{color:var(--liquid);border-color:rgba(var(--liquid-rgb),0.5)}' +
    '.dd__menu button.dd__vw[aria-pressed="true"]{color:rgb(var(--well-rgb));background:var(--liquid);border-color:var(--liquid)}' +
    /* acts keep the bar\'s own register — a button still looks like a button */
    '.dd__menu button{width:100%;text-align:left}' +
    '.dd__edit{width:100%;text-align:center;background:none;border:none;border-top:1px solid var(--line);'+
      'margin-top:6px;padding:8px 4px 2px;color:var(--vapour-dim);font-family:var(--mono);font-size:11px;'+
      'letter-spacing:0.06em;cursor:pointer}' +
    '.dd__edit:hover{color:var(--liquid)}' +
    /* the chooser: two columns, shown | not shown, stacked on a phone; the ⠿ is the
     * handle a finger drags, so it alone refuses to scroll the menu */
    '.dd__menu.dd__menu--wide{width:min(500px,calc(100vw - 24px))}' +
    '.dd__cols{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px;align-items:start}' +
    '@media (max-width:540px){.dd__cols{grid-template-columns:1fr}}' +
    '.dd__list{display:flex;flex-direction:column;gap:1px}' +
    '.dd__item{display:flex;align-items:center;border-radius:5px}' +
    '.dd__item--drag{background:rgba(var(--wash-rgb),0.12);box-shadow:0 3px 12px rgba(0,0,0,0.3)}' +
    '.dd__menu button.dd__grip{width:auto;flex:none;background:none;border:none;border-radius:4px;padding:5px 4px 5px 6px;' +
      'cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;color:var(--vapour-dim);font-size:14px;line-height:1}' +
    '.dd__menu button.dd__grip:hover,.dd__item--drag button.dd__grip{color:var(--liquid)}' +
    '.dd__menu button.dd__pick{flex:1;min-width:0;display:flex;align-items:center;gap:10px;background:none;border:none;' +
      'border-radius:5px;padding:5px 8px;cursor:pointer;font-family:var(--body);font-size:14.5px;line-height:1.35;color:var(--vapour)}' +
    '.dd__menu .dd__col--off button.dd__pick{color:var(--vapour-dim)}' +
    '.dd__menu button.dd__pick:hover{background:rgba(var(--wash-rgb),0.07);color:var(--liquid)}' +
    '.dd__act{margin-left:auto;font-family:var(--mono);font-size:13px;color:var(--vapour-dim)}' +
    '.dd__empty{font-family:var(--mono);font-size:11px;letter-spacing:0.04em;color:var(--vapour-dim);padding:6px 8px}' +
    /* save and cancel stay at the foot however long the columns run */
    '.dd__foot{display:flex;gap:8px;white-space:nowrap;position:sticky;bottom:0;z-index:1;margin:4px -8px -8px;padding:0 8px 8px;' +
      'background:rgb(var(--well-rgb));border-radius:0 0 8px 8px}' +
    '.dd__foot .dd__edit{flex:1}' +
    /* the share-forward card — the page's own ground, and the code on white so any camera reads it */
    '.sf{border:1px solid var(--line-strong);border-radius:12px;background:rgb(var(--well-rgb));color:var(--foam);' +
      'padding:0;width:min(300px,calc(100vw - 32px));text-align:center;box-shadow:0 12px 40px rgba(0,0,0,0.4)}' +
    '.sf__in{padding:26px 22px 22px}' +
    '.sf::backdrop{background:rgba(0,0,0,0.5)}' +
    '.sf__x{position:absolute;top:8px;right:8px;background:none;border:none;color:var(--vapour-dim);' +
      'font-size:14px;line-height:1;padding:6px;cursor:pointer}' +
    '.sf__x:hover{color:var(--foam)}' +
    '.sf__line{font-family:var(--body);font-size:17px;line-height:1.4;margin:0 0 18px}' +
    '.sf__qr,.sf__qr:hover{display:inline-block;border:none;border-radius:8px;overflow:hidden;line-height:0}' +
    '.sf__qr img{display:block;width:200px;height:200px}' +
    '@media print{.dd{display:none}}';

  var styled = false;
  function style(){
    if (styled) return; styled = true;
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  }

  /* One open at a time, and a click anywhere else closes it — the whole of the
   * behaviour, because <details> already carries the rest. */
  var wired = false;
  function wire(){
    if (wired) return; wired = true;
    /* CAPTURE phase throughout: a page's own control may stopPropagation to guard
      * the panel it is opening (walk's display button does exactly that), and a
      * bubble-phase listener would never learn the click happened. */
    document.addEventListener('click', function(e){
      [].forEach.call(document.querySelectorAll('details.dd[open]'), function(d){
        if (!d.contains(e.target)) d.removeAttribute('open');
      });
    }, true);
    /* choosing closes: a page's own panels (display, mirror, the key prompt) open
     * exactly where the menu stands, so leaving it open stacks two things in one
     * corner. Buttons only — a details' own summary must keep its toggle. */
    document.addEventListener('click', function(e){
      var b = e.target.closest && e.target.closest('.dd__menu button');
      if (!b || b.hasAttribute('data-keep-open')) return;
      var d = b.closest('details.dd');
      if (d) d.removeAttribute('open');
    }, true);
    document.addEventListener('keydown', function(e){
      if (e.key !== 'Escape') return;
      [].forEach.call(document.querySelectorAll('details.dd[open]'), function(d){
        d.removeAttribute('open');
      });
    });
  }

  function href(page, shape, handle, family){
    var h = handle ? encodeURIComponent(handle) : '';
    if (shape === 'external') return page;   /* already a whole URL */
    if (shape === 'bare')   return '/' + page;
    /* carry: the page's path names something else (a meeting), so the handle rides in the query */
    if (shape === 'carry')  return handle ? '/' + page + '?h=' + h : '/' + page;
    /* who: the page lists everyone's and narrows to one person's by ?who= (/met) */
    if (shape === 'who')    return handle ? '/' + page + '?who=' + h : '/' + page;
    /* optional: the page does not need a handle to work, but carries one so the
     * chain of doors is not broken by passing through it. */
    if (shape === 'optional') return handle ? '/' + page + '/' + h : '/' + page;
    if (shape === 'handle') return handle ? '/' + page + '/' + h : null;
    /* family: recency answers to a family and falls back to the now-clock, which is
     * why it is reachable from anywhere; walk without one has no room to open. */
    var f = family || (page === 'recency' ? 'now' : '');
    /* No family to hand it — but a walker we DO know. The page's own ask screen is
     * a real destination when it only has to ask the one thing it is missing, so
     * the handle rides in the query and the ask keeps it. Standing at your own now,
     * "which project" is a question worth being asked; "who are you" is not. */
    if (!f) return handle ? '/' + page + '?h=' + h : null;
    return '/' + page + '/' + encodeURIComponent(f) + (h ? '/' + h : '');
  }

  /* ── whose list it is ──────────────────────────────────────────────────────
   * Nobody has to decide the order centrally, because the reader decides it —
   * kept on this device, never written to the beach, exactly the organ the pages
   * already call 'display'. Until someone touches it they get the authored
   * arrangement, homes above a rule and glances below; once they reorder, the
   * rule goes and the list is simply theirs.
   * ────────────────────────────────────────────────────────────────────────── */
  /* The places list lives at lists:<handle> branch 2, by the same argument that
   * moved the projects to branch 1: which doors you want and in what order is a
   * fact about how you work, not a reading posture, so it belongs where it
   * follows you between devices and any LLM can read it. Held in memory here
   * until the fetch lands, because the menu must open instantly. */
  var STATED_DOORS = null;

  /* A stored order names pages, so a place ADDED here later still appears for
   * someone who arranged their list months ago — it joins the end rather than
   * vanishing. That is the whole reason this stores names and not indices. */
  function groupOf(p){
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].indexOf(p) >= 0) return i;
    return -1;
  }

  /* THE LIST IS THE MENU. Naming places is choosing them, and what a reader has
   * chosen is the whole of what they should meet — not the choice with the rest of
   * the catalogue greyed out beneath a rule, which is a list arguing with itself.
   * The catalogue is not lost by this: it stands whole, one tap away, under
   * 'choose what shows' — which is where a change to the list belongs anyway, so
   * the place that shows everything is now also the only place that can act on it.
   * The sibling organ has always read this way (the projects row: "there is no
   * hidden set either way — a family is in the list or it is not"), and the two
   * agree from here. Reversed 2026-09-08 at David's word, from a rule that said a
   * priority list orders the top and never hides the rest.
   *
   * The one thing a list cannot overrule is where the reader is STANDING. An
   * unstated page still takes its place, marked as here, or the menu quietly
   * disagrees with the page around it — the same exception the projects row makes
   * for the family you are in. It is for the MENU only: `here` is deliberately not
   * passed when the editor asks, because a page you merely landed on is not a page
   * you chose, and saving must never smuggle it into your list. */
  function arrange(here){
    var all = [].concat.apply([], GROUPS), by = {}, out = [], seen = {};
    all.forEach(function(x){ by[x[1]] = x; });
    if (STATED_DOORS && STATED_DOORS.length){
      STATED_DOORS.forEach(function(n){ n = DOOR_ALIAS[n] || n; if (by[n] && !seen[n]){ seen[n] = 1; out.push(by[n]); } });
      if (here && by[here] && !seen[here]){ seen[here] = 1; out.push(by[here]); }
      return { list: out, custom: true, all: all };
    }
    var dflt = all.filter(function(p){ return !DOORS_OFF[p[1]] || p[1] === here; });
    return { list: dflt, custom: false, all: all };
  }

  /* ── the acts, gathered ───────────────────────────────────────────────────
   * A bar carrying more than one of the page's own controls gathers them behind
   * 'options', on every page, without any page saying so — the same reason the
   * places catalogue lives here: one mechanism, changed once. Moving a button in
   * the DOM keeps its listeners and its id, so nothing is rewired and no page
   * needs to know this happened.
   *
   * ONE control stays a control: a dropdown holding a single thing is worse than
   * the thing. Since 2026-09-24 every bar carries 'share forward' beside the
   * light-and-dark switch, so every bar gathers.
   * ────────────────────────────────────────────────────────────────────────── */
  function gatherActs(){
    var mount = document.querySelector('.bar');
    if (!mount || document.getElementById('dd-acts')) return;
    shareAct(mount);
    var btns = [].filter.call(mount.children, function(e){ return e.tagName === 'BUTTON'; });
    if (btns.length < 2) return;
    style(); wire();
    var d = document.createElement('details');
    d.className = 'dd'; d.id = 'dd-acts';
    var sum = document.createElement('summary');
    sum.textContent = 'options ▾';
    sum.title = 'what this page can do';
    d.appendChild(sum);
    var menu = document.createElement('div');
    menu.className = 'dd__menu';
    btns.forEach(function(b){ menu.appendChild(b); });   /* moving keeps the wiring */
    d.appendChild(menu);
    viewRow(menu, sum);
    /* left of go — and go may not exist yet on a page whose handle arrives late,
     * in which case appending is already correct and go will land to the right. */
    var doors = mount.querySelector('details.dd[data-doors]');
    if (doors) mount.insertBefore(d, doors); else mount.appendChild(d);
  }
  /* after the page's own script, so a control created at boot is caught too */
  document.addEventListener('DOMContentLoaded', gatherActs);

  /* THE WORDS IN OPTIONS: on a page with the site's bar, the one switch stands first in its options menu, 'words' and
   * hide or show (THE WORDS, below; David, 12 December 2026: 'just have one -- show/hide words -- whether for apps,
   * proposals, any page'). A page's own words button stands down here, the site's switch taking its place. */
  function viewRow(menu, sum){
    var W = window.siteWords;
    if (!W || menu.querySelector('.dd__view')) return;
    var row = document.createElement('div');
    row.className = 'dd__view'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'The words on every page: hidden or shown');
    var lab = document.createElement('span');
    lab.className = 'dd__lab'; lab.textContent = 'words';
    row.appendChild(lab);
    var picks = [['few', 'hide', 'the pictures, the buttons and the gist'], ['all', 'show', 'every word, the explanations too']].map(function(x){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dd__vw'; b.setAttribute('data-words-set', x[0]); b.textContent = x[1]; b.title = x[2];
      b.addEventListener('click', function(){ W.set(x[0]); });
      row.appendChild(b);
      return b;
    });
    menu.insertBefore(row, menu.firstChild);
    document.documentElement.setAttribute('data-words-site', 'options');
    function paint(){
      var m = W.mode();
      picks.forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-words-set') === m)); });
      sum.textContent = 'options ▾';
      sum.title = 'what this page can do, and its words: ' + (m === 'all' ? 'shown' : 'hidden');
    }
    paint();
    window.addEventListener('site:words', paint);
  }

  /* ── share forward ─────────────────────────────────────────────────────────
   * The Sqale invite that passes the magic-mirror on (David, 2026-09-24): one
   * act in every bar, laid in before the gathering counts so it always stands
   * under 'options' and never loose in a bar. The act opens a card holding the
   * code a friend scans off this screen, and the same invite is one tap for
   * whoever holds it. The same line and the same code stand in the mirror's
   * question card. The code is a static file, fetched only when the card opens.
   * ────────────────────────────────────────────────────────────────────────── */
  var SHARE_FORWARD = 'https://app.sqale.co/invite/CWnW336J44mlPdtWnTC7Ie3Pp5jjCG';
  var shareCard = null;
  function shareAct(mount){
    if (document.getElementById('btn-share-forward')) return;
    /* not at a members' door (data-door on <html>): the invite is the open commons' own, and a door shows only what acts
     * on its own beach (spine:salt-app 1.1, OWN; lane salt.app.2, 19 Nov 2026) */
    if (document.documentElement.hasAttribute('data-door')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-share-forward';
    b.textContent = 'share forward';
    b.title = 'pass the magic-mirror on — a code a friend can scan';
    b.addEventListener('click', openShare);
    mount.appendChild(b);
  }
  function openShare(){
    style();
    if (!shareCard){
      shareCard = document.createElement('dialog');
      shareCard.className = 'sf';
      shareCard.setAttribute('aria-label', 'share forward the magic-mirror');
      shareCard.innerHTML = '<div class="sf__in">' +
        '<button type="button" class="sf__x" aria-label="close">✕</button>' +
        '<p class="sf__line">Turn the internet into a beach — ' +
          '<a href="' + SHARE_FORWARD + '" target="_blank" rel="noopener">share forward</a> the magic-mirror!</p>' +
        '<a class="sf__qr" href="' + SHARE_FORWARD + '" target="_blank" rel="noopener" ' +
          'title="tap to open the invite — or hold it up for a friend to scan">' +
          '<img src="/assets/share-forward.svg" width="200" height="200" ' +
          'alt="QR code for the invite that shares the magic-mirror forward"></a></div>';
      shareCard.querySelector('.sf__x').addEventListener('click', function(){ shareCard.close(); });
      /* the card fills the dialog, so only a tap on the dimmed page around it
       * lands on the dialog itself — that closes it, as Escape does */
      shareCard.addEventListener('click', function(e){ if (e.target === shareCard) shareCard.close(); });
      document.body.appendChild(shareCard);
    }
    if (shareCard.showModal) shareCard.showModal();
    else window.open(SHARE_FORWARD, '_blank', 'noopener');
  }

  /* ── a card, from any page ─────────────────────────────────────────────────
   * David, 2026-10-12: a card minted into the hand from wherever the reading
   * is, at the top of the bar to the left of 'options'. Light by construction
   * ('it could load up too much on the o-page'): the bar carries one button and
   * the page asks the beach nothing for it. The card behind it is /mint.js,
   * fetched on the first tap with /hand.js (where a page has not loaded it) as
   * the share card's code is, and it reads the hand only then. Laid in AFTER the
   * gathering, so it stands in the bar and never under 'options'. Named
   * '＋card' and in the cards' own gold (David, 2026-10-12: '＋ by itself is
   * too enigmatic').
   * ────────────────────────────────────────────────────────────────────────── */
  function mintAct(){
    var mount = document.querySelector('.bar');
    if (!mount || document.getElementById('btn-mint')) return;
    /* not at a members' door (data-door on <html>): a card goes into a hand on the open beach (hand.js), so ＋card would
     * carry a member's words past their door's edge, and on the door's own site its scripts are not there to load
     * (spine:salt-app 1.1.4; lane salt.app.2, 19 Nov 2026) */
    if (document.documentElement.hasAttribute('data-door')) return;
    /* ON A PHONE THE BAR HAS NO ROOM TO SPARE: the longest title cannot wrap
     * below its longest word (a handle), so the bar's gaps and side padding
     * tighten a little there and the word stacks under its ＋ — else the bar
     * outgrows the screen and the page scrolls sideways (measured at 375px on
     * /walk/<family>/<handle>).
     * AND IT CARRIES ITS WHOLE LOOK, never a page's: a bar whose page styles no
     * buttons (/walk, /recency) left it the browser's own white button (David,
     * 2026-10-12: 'it should just be gold, not white background') — so the gold
     * outline of the bar's other controls, on the bar's own ground, in both
     * registers. */
    var st = document.createElement('style');
    st.textContent = '.bar #btn-mint{-webkit-appearance:none;appearance:none;background:none;' +
        'border:1px solid rgba(var(--solid-rgb),0.55);border-radius:4px;color:var(--solid);' +
        'font-family:var(--mono);font-size:12px;line-height:inherit;padding:6px 10px;cursor:pointer;white-space:nowrap}' +
      '.bar #btn-mint:hover{color:var(--foam);border-color:var(--solid)}' +
      '@media (max-width:420px){html .bar{gap:6px;padding-left:12px;padding-right:12px}' +
        '.bar #btn-mint{white-space:normal;width:min-content;font-size:10.5px;line-height:1.05;padding:3px 6px;letter-spacing:0}}';
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-mint';
    b.textContent = '＋card';
    b.title = 'a card for today, in your hand';
    b.setAttribute('aria-label', 'add a card to your hand');
    b.addEventListener('click', openMint);
    var acts = document.getElementById('dd-acts');
    var doors = mount.querySelector('details.dd[data-doors]');
    mount.insertBefore(b, acts || doors || null);
  }
  function script(src){
    return new Promise(function(ok, no){
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  var minting = null;
  function openMint(){
    if (window.mintCard) return window.mintCard();
    if (!minting) minting = (window.hand ? Promise.resolve() : script('/hand.js'))
      .then(function(){ return script('/mint.js'); });
    minting.then(function(){ if (window.mintCard) window.mintCard(); },
                 function(){ minting = null; });
  }
  /* registered after gatherActs, so it runs after it */
  document.addEventListener('DOMContentLoaded', mintAct);

  /* ── the beach button, on every page that carries the bar ──────────────────
   * David, 2026-10-15: 'implement it in my O pages … I'm looking at the Now
   * page, and the button is there.' The button is a frame from the beach's own
   * origin (pscale-commons/pscale-beach button/, served at beach/button/): a
   * person unlocks it in the beach's own window, may add their own key, and
   * asks the beach from it, and nothing on this site — this file included — can
   * read what is typed into it or kept there. Since 2026-10-16 it is tapped as
   * xstream's construction button is ('let's go with the new one!'): its circle,
   * bottom right and moved by the grip beside it, shows + to open the prompt, #
   * for settings (where 'hide the button' puts it away until the page reloads)
   * and × to close; one window holds the reply, anything it would write staged
   * with commit, and the prompt.
   * Never in an embed or in a page framed by another, which has its own; never
   * on a page whose body says data-beach-button="off" (its own bottom right is
   * taken: a map's attribution, a side panel). While a page's own sheet or pop
   * is open the button's circle, edge and window step under it, so the sheet's
   * save stays in reach on a phone: the style is carried here, as the ＋card
   * carries its own.
   * A SWITCH UNDER OPTIONS turns it on and off (David, 2026-10-15: 'a toggle in
   * options … to enable/disable the beach button'), and IT IS OFF UNTIL A PERSON
   * TURNS IT ON (David, 2026-10-18: 'relegate the beach button to hidden as
   * default -- and the user needs to enable it, and then it is saved as a
   * configuration on the beach like the go listing'). It comes with the beach's
   * voice (pscale-beach button/voice.js, served beside it), the page's side of
   * the button: a page that takes words asks the voice for them, which goes
   * through the button where the person has it and through the page's own box
   * where not, and the voice brings the button wherever the person has turned it
   * on. Their choice is kept with their settings on the beach, settings:<handle>
   * at 9.1 (the per-person layer of the beach's settings block; 9 is pages), so
   * it follows them to every device that knows their name; a device that knows
   * none keeps it for itself. This file loads the voice on every page with the
   * bar and offers the switch; nothing else here touches the button. The light
   * or the dark is kept beside it, at 9.2 (the ◐, at the top of this file).
   * ────────────────────────────────────────────────────────────────────────── */
  var VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
  var voiceP = null;
  window.siteVoice = function(){ return voice(); };
  /* the beach's voice, once a page: a page that carries it already is not given a second */
  function voice(){
    if (window.beachVoice) return Promise.resolve(window.beachVoice);
    /* the keys this device keeps are moved onto the voice's own names before it first reads them (siteKeys, above),
     * so it finds every one; a seal slow to come holds it up three seconds at most */
    var keys = window.siteKeys ? Promise.race([window.siteKeys.ready(), new Promise(function(r){ setTimeout(r, 3000); })]) : Promise.resolve();
    if (!voiceP) voiceP = keys.then(function(){ return new Promise(function(ok, no){
      if (window.beachVoice) return ok(window.beachVoice);
      var s = document.createElement('script');
      s.src = VOICE; s.async = true;
      s.onload = function(){ if (window.beachVoice) ok(window.beachVoice); else no(); };
      s.onerror = function(){ voiceP = null; no(); };
      document.body.appendChild(s);
    }); });
    return voiceP;
  }
  /* the act under options, saying what it will do */
  function bbSwitch(v){
    if (document.getElementById('btn-beach-button')) return;
    var menu = document.querySelector('#dd-acts .dd__menu'), bar = document.querySelector('.bar');
    if (!menu && !bar) return;
    var t = document.createElement('button');
    t.type = 'button'; t.id = 'btn-beach-button';
    t.title = 'the beach button: a frame from the beach, bottom right, holding your handle, passphrase and key where this page cannot reach them — kept in your own settings on the beach wherever your name is known';
    var say = function(){ t.textContent = v.button.shown() ? 'hide beach button' : 'show beach button'; };
    say(); v.onButton(say);
    t.addEventListener('click', function(){
      var on = !v.button.shown();
      v.button.set(on).then(function(r){
        say();
        /* let go at the browser's prompt or in the button: nothing to tell */
        if (r && !r.ok && !r.quiet && !/^declined|^covered/.test(r.error || ''))
          alert('The beach did not keep this in your settings (' + (r.error || r.status || 'no answer') + '), so the beach button is ' + (on ? 'on' : 'off') + ' on this device only.');
      });
    });
    if (menu) menu.appendChild(t);
    else { var doors = bar.querySelector('details.dd[data-doors]'); bar.insertBefore(t, doors || null); }
  }
  function beachButton(){
    var b = document.body;
    if (!b || !document.querySelector('.bar')) return;
    if (window.top !== window || b.classList.contains('embed') || new URLSearchParams(location.search).get('embed') === '1') return;
    /* a page whose corner is taken still follows the person's light or dark; it only has no button */
    var corner = b.getAttribute('data-beach-button') !== 'off';
    if (corner){
      var st = document.createElement('style');
      st.textContent = 'body:has(.sheet-back:not(.hidden),.pop-back:not(.hidden)) :is(iframe[title="beach button"],[data-beach-button-dock],[data-beach-button-edge]){z-index:29 !important}';
      document.head.appendChild(st);
    }
    voice().then(function(v){
      if (corner) bbSwitch(v);
      if (v.setting) v.setting('9.2').then(function(t){ if (window.siteTheme) window.siteTheme.adopt(t); });
    }, function(){ /* the beach's voice could not be reached: no switch, and this device's own register */ });
  }
  document.addEventListener('DOMContentLoaded', beachButton);

  /* ── the projects you are in ───────────────────────────────────────────────
   * There is no directory page and none is needed: YOUR PROJECTS ARE THE FAMILIES
   * YOU HOLD A MIRROR IN, which the beach index already knows. A family exists iff
   * spine:<name> stands; you are in it iff <name>:<handle> stands. One read, no
   * configuration, nothing to keep up to date — a project appears in your row the
   * moment you first speak in it, and that is the whole mechanism.
   *
   * Requiring the spine is what makes it exact rather than nearly right: without
   * it, passport:, shell:, history:, pool:, ear: and a dozen other role-blocks all
   * end in your handle and would arrive here pretending to be projects.
   *
   * Three families are left out of that reckoning because they have their own
   * pages: your now, your ahead, your deck. Now comes back in by another door,
   * below: it is not found, it is given.
   * ────────────────────────────────────────────────────────────────────────── */
  /* a family whose own page is better than its walk. 'ahead' was here until its
   * page folded into /hands — the FAMILY is untouched and its blocks are a hand
   * per project, ahead:<project>:<handle> (hand.js); only the surface went. */
  var OWN_PAGE = { 'now':'now', 'today-beach-deck':'today-beach-deck', 'ahead':'ahead' };
  /* THE PROJECTS EVERY HAND HAS, whether or not it has spoken in them (David,
   * 2026-10-16: "when new person sees projects, they see now ... obviously
   * they're part of now. So the now project should be automatic", and here with
   * it). Every handle has a now (function:now) and stands on the ground, so the
   * two lead the row of anyone who has not yet saved a list, and a hand's first
   * list starts from them, so joining a first project adds to the row rather
   * than replacing it. NOW IS IN EVERY LIST (David, 2026-10-17: "add now to
   * everyone's list"): a list saved without it still shows it, first; the
   * chooser holds it ticked; and every write of a list carries it. A list is
   * locked to its holder's key, so this is how now reaches the lists nobody else
   * can write. 'here' stays a choice once a list stands (an empty list is no
   * list), and shows only where the page can walk the ground. */
  var EVERY_HAND = ['now', 'here'];
  /* the depth of a block's underscore chain — /walk's floorOf, held to exactly: ten is the clock */
  function floorOf(block){ var n = 0, node = block; while (node && typeof node === 'object' && ('_' in node)){ node = node._; n++; } return n; }
  /* A DEFAULT, NOT A LAW. There is no substrate fact that means 'project' — the
   * floor does not say it (beach-venture and genus-one are clocks; doing,
   * experiences and molequle are trees, and all five are projects), and nothing
   * else does either. It is a judgement about your own work, so the chooser below
   * owns it and this list only decides what a newcomer sees first. These two are
   * substrate machinery — the respond-deck and the health battery — rather than
   * anyone's project, which is why they start off for everybody and not just for
   * the hand that named them. Tick them back on and they stay on. */
  var OFF_BY_DEFAULT = { 'pulse':1, 'state-of-play':1 };
  var IDX_KEY = 'doors:index';
  var IDX_TTL = 5 * 60 * 1000;

  /* the index's own touched stamps, kept beside its names, so a law is read again only when it has moved */
  var TOUCHED = {};
  function readIndex(origin){
    var now = Date.now();
    try {
      var c = JSON.parse(sessionStorage.getItem(IDX_KEY) || 'null');
      if (c && c.origin === origin && (now - c.at) < IDX_TTL){ TOUCHED = c.touched || {}; return Promise.resolve(c.blocks); }
    } catch(e){}
    return fetch(origin + '/.well-known/pscale-beach', { headers:{Accept:'application/json'}, cache:'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){
        var blocks = j.blocks || [];
        TOUCHED = j.touched || {};
        try { sessionStorage.setItem(IDX_KEY, JSON.stringify({origin:origin, at:now, blocks:blocks, touched:TOUCHED})); } catch(e){}
        return blocks;
      });
  }

  /* THE MODE FROM THE LAW (function:document 1): the word after 'mode:' at a family's law's 1 —
   * 'document' for a family read top to bottom. Read off each law at its 1 and kept on this
   * device against the index's touched stamps, so a law is read again only when it has moved;
   * no registry block. The walk's old documents row kept the same memo under the same name. */
  var MODES_KEY = 'walk-doc-modes';
  function modeWord(n){
    while (n && typeof n === 'object'){ if (!('_' in n)) return ''; n = n._; }
    var m = /^\s*mode:\s*([a-z][\w-]*)/i.exec(typeof n === 'string' ? n : '');
    return m ? m[1].toLowerCase() : '';
  }
  function readModes(origin, fams){
    var memo = {};
    try { memo = JSON.parse(localStorage.getItem(MODES_KEY) || '{}') || {}; } catch(e){}
    function stamp(f){ return TOUCHED['function:' + f] || ''; }
    /* a law with no stamp has not moved since the stamps began, and moving gives it one */
    return Promise.all(fams.filter(function(f){ return !(memo[f] && memo[f].t === stamp(f)); }).map(function(f){
      return fetch(origin + '/.well-known/pscale-beach?block=' + encodeURIComponent('function:' + f) + '&spindle=1',
                   { headers:{Accept:'application/json'}, cache:'no-store' })
        .then(function(r){ return r.status === 404 ? null : r.ok ? r.json() : Promise.reject(r.status); })
        .then(function(n){ memo[f] = { t: stamp(f), m: modeWord(n) }; }, function(){});
    })).then(function(){
      var kept = {}, mode = {};
      fams.forEach(function(f){ if (memo[f]){ kept[f] = memo[f]; mode[f] = memo[f].m; } });
      try { localStorage.setItem(MODES_KEY, JSON.stringify(kept)); } catch(e){}
      return mode;
    });
  }

  /* ── the list block: rank is depth ────────────────────────────────────────
   * lists:<handle> holds this hand's own ordered lists, ONE BRANCH PER LIST,
   * and each list is a NESTED CHAIN rather than a flat fan of 1-9:
   *
   *   1        the projects list          (its underscore says so)
   *   1.1      the first project
   *   1.11     the second
   *   1.111    the third  …
   *
   * Two things fall out of nesting that a flat fan cannot give. There is no limit
   * of nine, because a chain just keeps going. And RANK BECOMES DEPTH, so 'my top
   * three' is an APERTURE — read to depth three — rather than a filter somebody
   * has to compute. Reordering rewrites the branch, which is one small call.
   *
   * Branches 2-9 stand free for whatever other list a hand wants; nothing here
   * assumes branch 1 is the only one.
   * ────────────────────────────────────────────────────────────────────────── */
  function listBlockName(handle){ return 'lists:' + handle; }

  /* walk a chain, keeping each rung's own children. The chain runs through 1, so a
   * rung is {_: the name, 1: the next rung, 2: THE RELATIONSHIP LINE — how this hand
   * stands to the family, in its own words: 'as coordinator, for Community Recovery'
   * (apex conventions 2.131; bsp-mcp #447 §5)}. Digits 3-9 beneath a rung are kept
   * as found, so a later convention has room and a save never strips one. */
  function chainToItems(node){
    var out = [], n = node && node['1'], guard = 0;
    while (n && typeof n === 'object' && guard++ < 200){
      if (typeof n._ === 'string' && n._.trim()){
        var item = { name: n._.trim(), line: (typeof n['2'] === 'string' ? n['2'].trim() : '') };
        Object.keys(n).forEach(function(k){ if (/^[3-9]$/.test(k)) item[k] = n[k]; });
        out.push(item);
      }
      n = n['1'];
    }
    /* a last rung written as a bare line (a point write leaves one) is still the list's last item: the chain is read
     * to its end, never stopped one short (review.1, 2026-11-20: the corkboard, the site list's 32nd, written so) */
    if (typeof n === 'string' && n.trim()) out.push({ name: n.trim(), line: '' });
    return out;
  }
  /* the names alone, in order */
  function chainToList(node){ return chainToItems(node).map(function(x){ return x.name; }); }

  /* build the chain back from a list, deepest last — items are names, or
   * {name, line, …} as chainToItems gives them, so what stood beneath a rung stands
   * after the save (the order used to be saved as bare names, which would have
   * dropped every line the moment someone re-ordered their row) */
  function listToChain(items){
    var node = null;
    for (var i = items.length - 1; i >= 0; i--){
      var it = typeof items[i] === 'string' ? { name: items[i] } : items[i];
      var rung = { '_': it.name };
      if (it.line) rung['2'] = it.line;
      Object.keys(it).forEach(function(k){ if (/^[3-9]$/.test(k)) rung[k] = it[k]; });
      if (node) rung['1'] = node;
      node = rung;
    }
    return node;
  }

  /* ONE READ OF A HAND'S LISTS PER PAGE: the go menu reads branch 2, the project row
   * branch 1 and the scope branch 5, all from the same block, so the block is fetched
   * once and shared; a save puts what it wrote in its place, and a read about to be
   * written back (the relationship line) asks for it fresh */
  var listsRead = {};
  function listsBlock(origin, handle, fresh){
    var k = origin + '|' + handle;
    if (fresh || !listsRead[k]) listsRead[k] = fetch(origin + '/.well-known/pscale-beach?block=' + encodeURIComponent(listBlockName(handle)),
                 { headers:{Accept:'application/json'}, cache:'no-store' })
      .then(function(r){ return r.status === 404 ? null : r.json(); })
      .catch(function(){ delete listsRead[k]; return null; });
    return listsRead[k];
  }
  function readItems(origin, handle, digit, fresh){
    return listsBlock(origin, handle, fresh)
      .then(function(b){ return b ? chainToItems(b[String(digit)]) : null; })
      .catch(function(){ return null; });
  }
  function readBranch(origin, handle, digit){
    return readItems(origin, handle, digit).then(function(items){ return items ? items.map(function(x){ return x.name; }) : null; });
  }
  var ROOT_SAYS = "The ordered lists this hand keeps for its own use — one branch per list, and the block is named for the lists rather than for any one of them, because the projects were only the first. Each list is nested so that RANK IS DEPTH: the first item stands at the first rung and the tenth at the tenth, so reading to a depth is reading a top-N and no list is capped at nine. Branch 1 holds the projects; branches 2 onward stand free for whatever else this hand wants ordered.";
  var DOORS_SAYS = "The places this hand wants in its own go menu, in the order it wants them — read by every page's go menu, which shows exactly this under the hand's own tab, with the site's pages and the tables in the tabs beside it. Naming a place here is choosing it, and a place left out simply does not appear: the menu is the choice, not the choice laid over a catalogue. Nothing is lost by leaving one out, because the catalogue every page offers stands whole behind 'choose what shows', which is where a list is changed.";
  var BRANCH_SAYS = "The families this hand counts as its own projects, most-standing first — read by the project row on the walk and recency pages, and by anything else that wants to know what is being worked on. Membership and order are one thing here: the row is this list, read straight down. Beneath each family's rung, at its 2, this hand's own line on how it stands to the family — 'as coordinator, for Community Recovery' — plural across families and changed at will; there is no roster anywhere (the beach's conventions 2.131).";

  function latchFor(handle){ return 'lists-latch:' + handle; }

  /* ── THE RELATIONSHIP LINE, read and written — how a hand stands to a family, in its
   * own words beneath the family's rung in lists:<handle> branch 1, at the rung's 2
   * (the beach's conventions 2.131; bsp-mcp #447 §5). The walk's join door writes it;
   * the row's titles read it. A family not yet listed is appended at the chain's end,
   * so listing and saying how you stand to it are one act. Saved under the passport's
   * key, as every block named for a handle is (handle_bound). ── */
  /* any branch of a hand's lists, by name: the scope keeps its own at 5 (theme.js siteScope) */
  window.siteLists = {
    read: function(handle, digit){ return readBranch('https://beach.happyseaurchin.com', handle, digit); },
    save: function(handle, digit, says, names){ return saveBranch('https://beach.happyseaurchin.com', handle, digit, says, names); }
  };
  window.siteRelation = {
    read: function(origin, handle){ return readItems(origin || 'https://beach.happyseaurchin.com', handle, 1); },
    write: function(origin, handle, family, line){
      origin = origin || 'https://beach.happyseaurchin.com';
      return readItems(origin, handle, 1, true).then(function(items){
        /* a first list starts from the projects every hand has, so the row the
         * hand was shown is still there after it joins */
        items = items && items.length ? items : EVERY_HAND.map(function(f){ return { name: f }; });
        /* and now is in every list, however the list was saved before */
        if (!items.some(function(x){ return x.name === 'now'; })) items.unshift({ name: 'now' });
        var it = items.filter(function(x){ return x.name === family; })[0];
        if (!it){ it = { name: family }; items.push(it); }
        it.line = (line || '').trim();
        return saveBranch(origin, handle, 1, BRANCH_SAYS, items);
      });
    }
  };

  function post(origin, body){
    return fetch(origin + '/.well-known/pscale-beach', { method:'POST', cache:'no-store',
      headers:{'Content-Type':'application/json', Accept:'application/json'},
      body: JSON.stringify(body) })
      .then(function(r){ return r.json().catch(function(){ return null; })
        .then(function(d){ return { ok:r.ok, status:r.status, data:d }; }); });
  }
  function lockRequired(w){
    return !w.ok && w.data && (w.data.code === 'lock_required' || w.data.error === 'lock_required');
  }

  /* Save ONE BRANCH, writing the block whole so nothing else in it is lost.
   *
   * Whole-block rather than a spindle write for two reasons, both learned by
   * probing the live beach rather than assumed. A new_lock sent ALONGSIDE a
   * spindle seals only that digit and leaves every other branch homesteadable —
   * so claiming has to happen at the root. And a whole-block write replaces
   * everything, so the other branches must be carried across deliberately; the
   * go list at branch 2 would otherwise be wiped every time the projects were
   * saved.
   *
   * One path covers create, claim and update, because sending secret and new_lock
   * together is admitted in every case: absent creates locked, unlocked takes the
   * lock, already-locked rotates to the same value, and a wrong key is refused. */
  function saveBranch(origin, handle, digit, branchSays, items){
    var name = listBlockName(handle);
    var branch = { '_': branchSays };
    var chain = listToChain(items);
    if (chain) branch['1'] = chain;

    return window.siteKeys.ready().then(function(){ return fetch(origin + '/.well-known/pscale-beach?block=' + encodeURIComponent(name),
                 { headers:{Accept:'application/json'}, cache:'no-store' }); })
      .then(function(r){
        /* a read that failed is never written over: the block would be replaced by its error */
        if (!r.ok && r.status !== 404) throw { ok:false, status:r.status };
        return r.status === 404 ? null : r.json();
      })
      .then(function(existing){
        var content = existing ? JSON.parse(JSON.stringify(existing)) : {};
        if (typeof content._ !== 'string' || !content._) content._ = ROOT_SAYS;
        content[String(digit)] = branch;

        /* the passport's own key first: the beach binds lists:<handle> to it (handle_bound); both kept wrapped (siteKeys) */
        var key = window.siteKeys.get(latchFor(handle)) || window.siteKeys.get('passport-latch:' + handle) || null;
        if (!key){
          key = prompt('Your key for ' + name + ' — the one your passport uses, if you have one; it keeps these lists yours to edit:');
          if (key === null || !key.trim()) return { ok:false, quiet:true };
          key = key.trim();
        }
        var body = { block: name, content: content, secret: key, new_lock: key };
        if (existing) body.confirm = true;      /* replacing a block that stands */

        var landed = function(){ listsRead[origin + '|' + handle] = Promise.resolve(content); };
        return post(origin, body).then(function(w){
          if (w.ok){ window.siteKeys.set(latchFor(handle), key); landed(); return w; }
          var bound = !w.ok && w.data && w.data.code === 'handle_bound';
          if (!lockRequired(w) && !bound) return w;
          var v = prompt(bound ? 'The beach binds ' + name + " to your passport's key — enter that key:" : 'That key was refused for ' + name + '. Try again:');
          if (v === null || !v.trim()) return { ok:false, quiet:true };
          body.secret = v.trim(); body.new_lock = v.trim();
          return post(origin, body).then(function(w2){
            if (w2.ok){ window.siteKeys.set(latchFor(handle), v.trim()); landed(); }
            return w2;
          });
        });
      })
      .catch(function(e){ return e && e.ok === false ? e : { ok:false, error: String((e && e.message) || e) }; });
  }

  /* the quiet line beneath the row — how a hand stands to the family it is in */
  var BARE_CSS = '.projrow__bare{flex-basis:100%;font-family:var(--mono);font-size:11px;letter-spacing:0.06em;' +
                 'color:var(--vapour-dim);padding-top:4px}' +
                 '.projrow__bare a{color:var(--vapour-dim);text-decoration:underline dotted;margin:0}';
  var ROW_CSS = '' +
    /* not sticky itself any more — it rides inside .stickyhead with the bar */
    '.projrow{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 4px;' +
      'padding:9px 18px;background:rgba(var(--well-rgb),0.92);backdrop-filter:blur(8px);' +
      'border-bottom:1px solid var(--line);font-family:var(--body);font-size:14.5px}' +
    '.projrow a{color:var(--vapour-dim);text-decoration:none;border-bottom:none;padding:1px 5px;border-radius:4px}' +
    '.projrow a:hover{color:var(--liquid);background:rgba(var(--wash-rgb),0.07)}' +
    '.projrow .here{color:var(--foam);padding:1px 5px}' +
    '.projrow .sep{color:var(--vapour-dim);opacity:0.4}' +
    '.projrow--ask{gap:8px 10px;align-items:center;flex-wrap:wrap}' +
    '.projrow__ask-lab{font-family:var(--mono);font-size:11.5px;letter-spacing:0.06em;color:var(--vapour-dim);flex:none}' +
    '.projrow__ask-in{background:rgba(var(--well-rgb),0.55);border:1px solid var(--line-strong);border-radius:4px;' +
      'padding:6px 10px;color:var(--foam);font-family:var(--mono);font-size:13px;min-width:0;flex:1 1 130px}' +
    '.projrow__ask-go{background:var(--liquid);border:none;border-radius:4px;color:var(--abyss);' +
      'font-family:var(--mono);font-size:12px;font-weight:700;padding:6px 14px;cursor:pointer}' +
    '.projrow__ask-go:hover{background:var(--foam)}' +
    '.projrow__lead{font-family:var(--mono);font-size:11.5px;letter-spacing:0.06em;color:var(--vapour-dim);padding:1px 5px 1px 8px}' +
    '.projrow .projrow__every{margin-left:8px}' +
    '.projrow__pick{margin-left:10px;background:none;border:none;color:var(--vapour-dim);' +
      'font-family:var(--mono);font-size:11px;letter-spacing:0.06em;cursor:pointer;padding:1px 4px}' +
    '.projrow__pick:hover{color:var(--liquid)}' +
    '.projrow__panel{flex:1 0 100%;display:flex;flex-wrap:wrap;gap:4px 16px;padding:9px 2px 2px;' +
      'margin-top:7px;border-top:1px solid var(--line)}' +
    '.projrow__item{display:flex;align-items:center;gap:7px;font-family:var(--body);' +
      'font-size:14px;color:var(--vapour);min-width:210px}' +
    '.projrow__name{flex:1}' +
    '.projrow__group{flex:1 0 100%;font-family:var(--mono);font-size:10.5px;letter-spacing:0.12em;text-transform:uppercase;' +
      'color:var(--vapour-dim);padding-top:6px}' +
    '.projrow__mv{background:none;border:1px solid var(--line);border-radius:4px;color:var(--vapour-dim);' +
      'font-size:11px;line-height:1;padding:2px 5px;cursor:pointer}' +
    '.projrow__mv:disabled{opacity:0.25;cursor:default}' +
    '.projrow__foot{flex:1 0 100%;padding-top:6px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 0}' +
    '.projrow__open{display:flex;gap:6px;margin-left:auto;min-width:0}' +
    '.projrow__open input{font-family:var(--mono);font-size:12px;padding:5px 9px;border:1px solid var(--line-strong);border-radius:4px;' +
      'background:rgba(var(--well-rgb),0.55);color:var(--foam);width:16em;min-width:0}' +
    '.projrow__open button{font-family:var(--mono);font-size:12px;border:1px solid var(--line);border-radius:4px;background:none;' +
      'color:var(--vapour);padding:5px 10px;cursor:pointer;flex:none}' +
    '.projrow__open button:hover{color:var(--foam);border-color:var(--line-strong)}' +
    '.projrow__panel input:disabled{opacity:0.45;cursor:default}' +
    '.projrow__note{flex:1 0 100%;font-family:var(--mono);font-size:11.5px;letter-spacing:0.06em;' +
      'color:var(--solid);padding-top:7px}' +
    '.projrow__note a{color:var(--solid);border-bottom:none}' +
    '.projrow__note a:hover{color:var(--foam);background:none}' +
    '@media print{.projrow{display:none}}';
  var rowStyled = false;
  /* Both the row and the ask share these, and the ask reaches them by a path that
   * never ran the read — which is how it came to render as unstyled block text
   * with the label clipped off the left edge. Styling is not the read's to own. */
  function rowStyle(){
    if (rowStyled) return; rowStyled = true;
    var st = document.createElement('style'); st.textContent = ROW_CSS + BARE_CSS; document.head.appendChild(st);
  }

  /* The bar is sticky at the top and this row sits under it, so its offset is the
   * bar's height — measured, never assumed, because the bar wraps to two or three
   * lines on a narrow screen and a hardcoded 44px would bury the first project. */
  /* THE BAR AND THE ROW STICK AS ONE, by being one — wrapped together in a single
   * sticky box rather than the row being told, in pixels, how tall the bar is.
   *
   * The measured version was wrong twice for two different reasons and would have
   * been wrong a third time: the bar wraps to two lines on a phone after the
   * display face loads, and walk fills its bar text from the beach AFTER the row
   * is built, so any single measurement is taken before the height it is meant to
   * describe. Every fix for that was another event to listen for. A wrapper needs
   * no measurement, no observer and no listener, and cannot go stale at a width
   * nobody tested.
   *
   * Safe to do from here: no page styles body > .bar or uses a sibling selector on
   * it, and the wrapper is inserted where the bar already stood, so nesting is
   * unchanged. A page whose bar was never sticky becomes sticky by joining — which
   * is what recency wanted anyway, being the only one that was not. */
  var WRAP_CSS = '.stickyhead{position:sticky;top:0;z-index:10}' +
                 '@media print{.stickyhead{position:static}}';
  var wrapStyled = false;

  function stickTogether(row, bar){
    if (!wrapStyled){ wrapStyled = true;
      var st = document.createElement('style'); st.textContent = WRAP_CSS; document.head.appendChild(st); }
    var wrap = bar.parentNode.classList && bar.parentNode.classList.contains('stickyhead')
      ? bar.parentNode : null;
    if (!wrap){
      wrap = document.createElement('div');
      wrap.className = 'stickyhead';
      bar.parentNode.insertBefore(wrap, bar);
      wrap.appendChild(bar);
    }
    wrap.appendChild(row);
  }

  /* WITHOUT A HANDLE, ASK FOR ONE — here, where the row would have been, rather
   * than telling someone their URL is missing something. A person who does not
   * know they are supposed to be in the address cannot act on being told they are
   * not; a box they can type into is the same information made usable. Typing it
   * puts them on the same page as themselves, and everything else follows. */
  function askForHandle(cfg, bar){
    if (document.querySelector('.projrow')) return;
    rowStyle();
    var row = document.createElement('div');
    row.className = 'projrow projrow--ask';
    var lab = document.createElement('span');
    lab.className = 'projrow__ask-lab';
    lab.textContent = 'your handle —';
    var input = document.createElement('input');
    input.type = 'text'; input.className = 'projrow__ask-in';
    input.placeholder = 'who are you here?';
    input.setAttribute('autocapitalize','none'); input.setAttribute('spellcheck','false');
    input.setAttribute('aria-label','your handle');
    var go = document.createElement('button');
    go.type = 'button'; go.className = 'projrow__ask-go'; go.textContent = 'ok';
    function land(){
      var h = window.cleanHandle(input.value);
      if (!h) { input.focus(); return; }
      /* the page keeps its own shape: a family page keeps its family and gains a
       * handle; a page that takes only a handle takes it and nothing else */
      location.href = cfg.family
        ? '/' + cfg.page + '/' + encodeURIComponent(cfg.family) + '/' + encodeURIComponent(h)
        : '/' + cfg.page + '/' + encodeURIComponent(h);
    }
    go.addEventListener('click', land);
    input.addEventListener('keydown', function(e){ if (e.key === 'Enter') land(); });
    row.appendChild(lab); row.appendChild(input); row.appendChild(go);
    stickTogether(row, bar);
  }

  window.siteProjects = function(cfg){
    cfg = cfg || {};
    if (!cfg.page) return;
    var bar = document.querySelector('.bar');
    if (!bar || document.querySelector('.projrow')) return;
    if (!cfg.handle) return askForHandle(cfg, bar);
    var origin = cfg.beach || 'https://beach.happyseaurchin.com';

    Promise.all([readIndex(origin), readItems(origin, cfg.handle, 1)]).then(function(both){
      var blocks = both[0], items = both[1] || [];
      var stated = items.map(function(x){ return x.name; });
      var lineOf = {};
      items.forEach(function(x){ if (x.line) lineOf[x.name] = x.line; });
      var have = {};
      blocks.forEach(function(n){ have[n] = 1; });
      /* A FAMILY IS WELL-FORMED WHEN ITS LAW STANDS — function:<name> beside
       * spine:<name> (ways:founding 2.2; bsp-mcp proposals/2026-09-28-forms-a-family-
       * declares-its-law §3.1). The row lists only well-formed families, which is
       * David's "only show well-formed projects" (2026-09-28): a spine with no law is
       * drawn bare by the pages, under nobody's words, and a row that names it
       * beside the others says it is something it is not yet. It is not hidden
       * either — a family you list or hold a mirror in that has no form yet waits in
       * the chooser under its own heading, and a direct link still opens it (his
       * answer to the forms proposal's §9); it is never listed beneath the row (David,
       * 2026-10-01: no list of badly formed projects). The families with their own pages and the ground
       * carry their law elsewhere (function:now, function:earth) and are exempt. */
      /* A HAND'S OWN DIARY IS NOT A PROJECT: spine:<handle> beside passport:<handle>
       * is the family /page founds for a person's posts, and a reader's answer there
       * founds <handle>:<reader> — which made every person you had answered arrive
       * in your row as a project, and now would arrive as one 'with no form yet'.
       * Its form is the page. Left out of the computed row; counted well-formed if
       * a hand lists it on purpose, as the families with their own pages are. */
      function isDiary(f){ return !!have['passport:' + f]; }
      function wellFormed(f){ return !!have['function:' + f] || !!OWN_PAGE[f] || f === 'here' || isDiary(f); }
      var mine = [], bare = [];
      blocks.forEach(function(n){
        if (n.indexOf('spine:') !== 0) return;
        var f = n.slice(6);
        if (OWN_PAGE[f] || isDiary(f)) return;
        if (!have[f + ':' + cfg.handle]) return;
        (wellFormed(f) ? mine : bare).push(f);
      });
      /* whatever you are standing in belongs in the row even if you hold no mirror
       * there yet — otherwise the row silently disagrees with the page above it;
       * and a bare family you are standing in is said plainly by the page above,
       * not repeated beneath the row */
      if (cfg.family && !OWN_PAGE[cfg.family] && mine.indexOf(cfg.family) < 0) mine.push(cfg.family);
      bare = bare.filter(function(f){ return f !== cfg.family; });
      /* THE GROUND IS EVERYONE'S. 'here' is the one family named by register rather
       * than by spine: — its spine is spatial:earth at the real and your voice there
       * is identity:<handle> — so the apex index never lists it and the rule above
       * cannot find it. Every handle stands on the earth-map, so it is offered in the
       * row on every page that can walk it (David, 2026-09-14: "why doesn't here
       * appear?") and stays a choice like any other; a page that cannot walk the
       * ground leaves it out even when a saved list names it. Now and here stand
       * first, as every hand's own (EVERY_HAND), and the found families after. */
      var walksGround = !!{ walk: 1 }[cfg.page];
      var given = EVERY_HAND.filter(function(f){ return f !== 'here' || walksGround; });
      mine.sort();
      mine = given.concat(mine.filter(function(f){ return given.indexOf(f) < 0; }));

      /* THE LIST IS THE TRUTH WHERE ONE STANDS. Said plainly at lists:<handle> branch 1,
       * it decides both membership and order and nothing is computed; absent, the
       * default below stands in until the hand says otherwise. There is no hidden
       * set either way — a family is in the list or it is not. */
      var visible;
      if (stated && stated.length){
        /* A family with its own page is held out of the COMPUTED default, because
         * nobody chose it. Named in the list it is a choice, so it stands. */
        visible = stated.slice();
        if (!walksGround) visible = visible.filter(function(f){ return f !== 'here'; });
        /* now is in every list (EVERY_HAND): one saved without it still shows it, first */
        if (visible.indexOf('now') < 0) visible.unshift('now');
        if (cfg.family && visible.indexOf(cfg.family) < 0) visible.push(cfg.family);
        /* a stated family with no form yet stays yours and stays listed; it waits in
         * the chooser until its law stands, never drawn as a project beside the
         * others (the family you stand in is the one exception, said above) */
        visible = visible.filter(function(f){ return f === cfg.family || wellFormed(f); });
        /* a stated project you hold no mirror in yet is still yours — offer it too */
        stated.forEach(function(f){
          if (f === cfg.family) return;
          if (wellFormed(f)){ if (mine.indexOf(f) < 0) mine.push(f); }
          else if (bare.indexOf(f) < 0) bare.push(f);
        });
      } else {
        visible = mine.filter(function(f){
          if (f === cfg.family) return true;         /* never hide where you are standing */
          return !OFF_BY_DEFAULT[f];
        });
      }
      /* A HAND IN NO PROJECT YET IS SHOWN THE BEACH'S PROJECTS, never an empty bar. James
       * (emojisword) met /walk/now with no row at all, because a newcomer's row is the
       * ground alone and a row of one is hidden (David, 2026-10-08). A project is what the
       * beach's conventions call one (2.13): spine:<f> for its addresses, function:<f> for
       * its law, pool:<f> for its room — which leaves out the tests and the machinery that
       * carry a law and no room. Most-spoken first, nine at most, each opening its walk,
       * where the join door founds the mirror and lists the family in one act. Nothing is
       * written by being offered, and once a family is joined the row is the hand's own
       * and the offer is gone. A passport first, as /welcome says: the beach binds a mirror
       * to its holder's key. */
      /* A ROW OF ONE KEEPS ITS CHOOSER (David, 2026-10-10). It was hidden as furniture
       * while 'choose' held only the hand's own families; since the documents and any
       * family by name stand there too, it is always a choice, so a hand with a list or
       * a mirror keeps its row however short, and the offer below ends in it as well. */
      /* IN NO PROJECT YET now means nothing beyond the projects every hand has, save
       * the one being stood in (2026-10-16); standing in a family on the walk, its own
       * join door in the masthead is the offer. Without a passport the row still
       * stands, now and here in it, and only the offer waits: the row used to be
       * withheld whole, which hid the very projects a newcomer has from the start. */
      var offer = null;
      var joined = mine.filter(function(f){ return EVERY_HAND.indexOf(f) < 0; });
      var doorHere = cfg.page === 'walk' && joined.indexOf(cfg.family) >= 0;
      if (!doorHere && joined.length < 2 && !bare.length && !stated.length && have['passport:' + cfg.handle] &&
          !joined.some(function(f){ return have[f + ':' + cfg.handle]; })){
        /* people in a family, counted as /tree counts them: <f>:<handle> */
        var people = {};
        blocks.forEach(function(n){
          var i = n.lastIndexOf(':');
          if (i > 0 && /^[A-Za-z][A-Za-z0-9 _-]*$/.test(n.slice(i + 1))) people[n.slice(0, i)] = (people[n.slice(0, i)] || 0) + 1;
        });
        offer = blocks.filter(function(n){ return n.indexOf('spine:') === 0; })
          .map(function(n){ return n.slice(6); })
          .filter(function(f){ return f !== cfg.family && !OWN_PAGE[f] && !OFF_BY_DEFAULT[f] && !isDiary(f) && have['function:' + f] && have['pool:' + f]; })
          .sort(function(x, y){ return (people[y] || 0) - (people[x] || 0) || x.localeCompare(y); })
          .map(function(f){ return { name: f, people: people[f] || 0 }; });
        if (!offer.length) offer = null;
      }
      function shown(f){ return visible.indexOf(f) >= 0; }

      rowStyle();

      var row = document.createElement('div');
      row.className = 'projrow';
      row.setAttribute('aria-label', offer ? 'your projects, and projects to join' : 'your projects');

      visible.forEach(function(f, i){
        if (i){ var s = document.createElement('span'); s.className = 'sep'; s.textContent = '•'; row.appendChild(s); }
        if (f === cfg.family){
          var cur = document.createElement('span');
          cur.className = 'here'; cur.textContent = f;
          cur.setAttribute('aria-current', 'true');
          if (lineOf[f]) cur.title = lineOf[f];
          row.appendChild(cur);
        } else {
          var a = document.createElement('a');
          /* The same page, the same you, a different project. EVERY item, with no
           * exception for a family that has its own page elsewhere: the row's whole
           * meaning is flicking without leaving where you are, so 'now' on the
           * recency page shows the now IN recency, like the others. Its own page is
           * still one tap away in the places menu, which is where a change of view
           * belongs. */
          a.href = '/' + cfg.page + '/' + encodeURIComponent(f) + '/' + encodeURIComponent(cfg.handle);
          a.textContent = f;
          if (lineOf[f]) a.title = lineOf[f];     /* how this hand stands to it, in its own words */
          row.appendChild(a);
        }
      });
      /* the chooser, on the row it governs — every family you hold a mirror in,
       * including the ones off by default, so nothing is unreachable. Same organ
       * as 'choose what shows' in the places menu, same device-local home. */
      var pick = document.createElement('button');
      pick.type = 'button'; pick.className = 'projrow__pick';
      pick.textContent = 'choose';
      pick.title = 'your projects, the documents on this beach, and any family by name';
      pick.addEventListener('click', function(e){
        e.stopPropagation();
        if (row.querySelector('.projrow__panel')){ row.querySelector('.projrow__panel').remove(); return; }
        var panel = document.createElement('div');
        panel.className = 'projrow__panel';

        /* the working order: what is in the row, then everything else beneath it,
         * so ticking a family on drops it at the end rather than nowhere */
        var order = visible.slice();
        mine.forEach(function(f){ if (order.indexOf(f) < 0) order.push(f); });
        /* a family with no form yet is still yours to list or unlist; it is only
         * the row that waits for its law */
        bare.forEach(function(f){ if (order.indexOf(f) < 0) order.push(f); });
        /* THE TICKS ARE WHAT WAS CHOSEN, NEVER WHAT IS MERELY UNDERFOOT. `visible`
         * force-adds the family being stood in so the row cannot disagree with the
         * page above it; ticking from that list would make a save silently adopt a
         * family only visited once. Tick from the stated list where there is one,
         * and from the computed default where there is not — the same law the
         * places menu keeps, where `here` reaches the menu and never the editor. */
        var inList = {}, listed = {};
        (stated && stated.length ? stated : visible).forEach(function(f){ inList[f] = 1; listed[f] = 1; });
        inList.now = 1;      /* in every list, so a save writes it into one saved without it */

        /* SEPARATED BY FORM, as the walk reads it (David, 2026-10-01): a spine whose
         * underscore chain runs ten deep walks as the clock, any other spine as
         * branches, the ground as places, and a family with no law waits beneath
         * them. Read off each spine when the chooser opens — the form is where the
         * data sits, never a word stored beside it. The arrows move a family within
         * its form; the row keeps the saved order.
         * DOCUMENTS ARE A FORM LIKE THE OTHERS (David, 2026-10-10: "add documents to
         * the drop down and treat them like all the others"): a family whose law says
         * 'mode: document' at its 1 stands under its own heading, and every document
         * on the beach is offered there, mirror or none, because a document is often
         * one somebody else wrote for you to read. Ticked, it joins the row like any
         * project; there is no second row of documents. */
        var GROUPS = [['clock', 'on the clock'], ['tree', 'in branches'], ['document', 'documents'], ['ground', 'on the map'], ['bare', 'no form yet']];
        var formOf = {}, isDoc = {};
        function groupOf(f){ return isDoc[f] ? 'document' : formOf[f] || 'tree'; }
        function readForms(){
          var laws = blocks.filter(function(n){ return n.indexOf('spine:') === 0 && have['function:' + n.slice(6)]; })
            .map(function(n){ return n.slice(6); })
            .filter(function(f){ return /^[a-z0-9-]+$/i.test(f); })
            .sort();
          var docs = readModes(origin, laws).then(function(mode){
            laws.forEach(function(f){
              if (mode[f] !== 'document') return;
              isDoc[f] = 1;
              if (order.indexOf(f) < 0) order.push(f);
            });
          });
          return Promise.all([docs].concat(order.map(function(f){
            if (f === 'here'){ formOf[f] = 'ground'; return null; }
            if (bare.indexOf(f) >= 0){ formOf[f] = 'bare'; return null; }
            return fetch(origin + '/.well-known/pscale-beach?block=' + encodeURIComponent('spine:' + f),
                         { headers:{Accept:'application/json'}, cache:'no-store' })
              .then(function(r){ return r.ok ? r.json() : null; })
              .then(function(b){ formOf[f] = floorOf(b) === 10 ? 'clock' : 'tree'; })
              .catch(function(){ formOf[f] = 'tree'; });
          })));
        }

        function draw(){
          panel.innerHTML = '';
          GROUPS.forEach(function(g){
            var fams = order.filter(function(f){ return groupOf(f) === g[0]; });
            if (!fams.length) return;
            var head = document.createElement('div');
            head.className = 'projrow__group'; head.textContent = g[1];
            panel.appendChild(head);
            fams.forEach(function(f, k){
              var rowEl = document.createElement('div');
              rowEl.className = 'projrow__item';
              var cb = document.createElement('input');
              cb.type = 'checkbox'; cb.checked = !!inList[f];
              /* now is in every list (EVERY_HAND): held ticked, never one to drop */
              if (f === 'now'){ cb.disabled = true; cb.title = 'every hand has a now — it stays in the list'; }
              /* THE ONE YOU ARE STANDING IN IS UNTICKABLE LIKE ANY OTHER. It used to
               * be disabled here — "you are standing in it" — which made a family
               * joined by accident permanent: the row shows it on every page that
               * shows the row, and the only place offering to remove it was the one
               * page that refused. Julie met this at /walk/fairy-tales and was stuck
               * with it (David, 2026-09-10). Unticking now removes it from the saved
               * list; it still SHOWS while she stands in it, which the note below
               * says plainly so the save does not read as a failure. */
              cb.addEventListener('change', function(){
                if (cb.checked) inList[f] = 1; else delete inList[f];
                draw();
              });
              var nm = document.createElement('span');
              nm.className = 'projrow__name'; nm.textContent = f;
              if (!inList[f]) nm.style.opacity = '0.45';
              rowEl.appendChild(cb); rowEl.appendChild(nm);
              [['↑', -1], ['↓', 1]].forEach(function(mv){
                var b = document.createElement('button');
                b.type = 'button'; b.className = 'projrow__mv'; b.textContent = mv[0];
                var other = fams[k + mv[1]];
                b.disabled = !other;
                b.addEventListener('click', function(e){
                  e.stopPropagation();
                  var i = order.indexOf(f), j = order.indexOf(other);
                  order[i] = other; order[j] = f;
                  draw();
                });
                rowEl.appendChild(b);
              });
              panel.appendChild(rowEl);
            });
          });

          var foot = document.createElement('div'); foot.className = 'projrow__foot';
          /* The row carries the family you stand in whether or not it is in your list,
           * so say which: unticked just now, the save is honoured and the row still
           * carries it while you are in it, or the reload reads as the save ignored;
           * never in the list, it is there only because you are standing in it (David,
           * 2026-10-10, at availability-scope: the old line spoke of an untick he had
           * never made). */
          if (cfg.family && !inList[cfg.family]){
            var stay = document.createElement('span');
            stay.className = 'projrow__note';
            stay.textContent = listed[cfg.family]
              ? cfg.family + ' will still show while you stand in it \u2014 it leaves the row everywhere else'
              : cfg.family + ' isn\u2019t in your list \u2014 tick it to keep it in the row';
            foot.appendChild(stay);
          }
          var save = document.createElement('button');
          save.type = 'button'; save.className = 'projrow__pick';
          save.textContent = 'save to the beach';
          save.title = 'writes branch 1 of lists:' + cfg.handle + ' — yours, portable, readable by anything';
          save.addEventListener('click', function(e){
            e.stopPropagation();
            save.disabled = true; save.textContent = 'saving…';
            saveBranch(origin, cfg.handle, 1, BRANCH_SAYS, order.filter(function(f){ return inList[f]; }).map(function(f){
                return items.filter(function(x){ return x.name === f; })[0] || { name: f };   /* the rung's own line rides along */
              }))
              .then(function(w){
                if (w && w.ok){ location.reload(); return; }
                save.disabled = false;
                save.textContent = (w && w.quiet) ? 'save to the beach' : 'refused — try again';
              });
          });
          foot.appendChild(save);
          /* ANY FAMILY, BY NAME \u2014 the box the walk's documents row carried, moved here
           * with the documents: the way to a family you hold no mirror in and nobody
           * has listed for you. It opens on this same page, as the row's links do. */
          var open = document.createElement('span'); open.className = 'projrow__open';
          var fams = blocks.filter(function(n){ return n.indexOf('spine:') === 0 && /^[a-z0-9-]+$/i.test(n.slice(6)); })
            .map(function(n){ return n.slice(6); }).sort();
          var dl = document.createElement('datalist'); dl.id = 'projrow-fams';
          fams.forEach(function(f){ var o = document.createElement('option'); o.value = f; dl.appendChild(o); });
          var box = document.createElement('input');
          box.setAttribute('list', 'projrow-fams'); box.placeholder = 'open a family by name';
          box.setAttribute('aria-label', 'open a family by name');
          box.setAttribute('autocapitalize', 'none'); box.setAttribute('autocomplete', 'off'); box.spellcheck = false;
          var go = document.createElement('button'); go.type = 'button'; go.textContent = 'open';
          function openIt(){
            var f = box.value.trim().replace(/[^a-z0-9-]/gi, '');
            if (!f) return;
            if (fams.indexOf(f) < 0){ box.value = ''; box.placeholder = 'no family named ' + f + ' here'; return; }
            location.href = '/' + cfg.page + '/' + encodeURIComponent(f) + '/' + encodeURIComponent(cfg.handle);
          }
          go.addEventListener('click', function(e){ e.stopPropagation(); openIt(); });
          box.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); openIt(); } });
          open.appendChild(box); open.appendChild(go); open.appendChild(dl);
          foot.appendChild(open);
          panel.appendChild(foot);
        }
        panel.textContent = 'reading the forms\u2026';
        row.appendChild(panel);
        readForms().then(draw);
      });
      /* the offer stands before the chooser — nothing joined yet beyond now and here,
       * but the documents and any family by name are there to choose all the same */
      if (offer){
        var lead = document.createElement('span');
        lead.className = 'projrow__lead';
        lead.textContent = 'nothing joined yet \u2014 pick one:';
        row.appendChild(lead);
        offer.slice(0, 9).forEach(function(p, i){
          if (i){ var s = document.createElement('span'); s.className = 'sep'; s.textContent = '•'; row.appendChild(s); }
          var a = document.createElement('a');
          a.href = '/walk/' + encodeURIComponent(p.name) + '/' + encodeURIComponent(cfg.handle);
          a.textContent = p.name;
          a.title = p.people + (p.people === 1 ? ' person' : ' people') + ' in it';
          row.appendChild(a);
        });
        if (offer.length > 9){
          var every = document.createElement('a');
          every.className = 'projrow__every';
          every.href = '/tree?h=' + encodeURIComponent(cfg.handle);
          every.textContent = 'every field \u2192';
          row.appendChild(every);
        }
      }
      row.appendChild(pick);
      /* how this hand stands to the family it is standing in — its own line; on the
       * walk the masthead carries it, with the door that writes it */
      if (cfg.page !== 'walk' && cfg.family && lineOf[cfg.family]){
        var fl = document.createElement('span');
        fl.className = 'projrow__bare';
        fl.textContent = 'you, here: ' + lineOf[cfg.family];
        row.appendChild(fl);
      }

      /* The note only where it is actually true, which is narrower than it was.
       *
       * The sunburst shows a now as well as it shows anything, so it says nothing
       * there — only /walk earns it. And it says nothing to someone who NAMED that
       * family in their own list, because they did not arrive by accident and a
       * page you chose should not nag you for choosing it. What is left is the case
       * it was written for: landing on /walk/now without having asked for it.
       *
       * Appended last, so it reads BELOW the projects rather than above them. */
      if (cfg.page === 'walk' && cfg.family && OWN_PAGE[cfg.family]
          && !(stated && stated.indexOf(cfg.family) >= 0)){
        var note = document.createElement('span');
        note.className = 'projrow__note';
        note.appendChild(document.createTextNode('walking your ' + cfg.family + ' — '));
        var back = document.createElement('a');
        back.href = '/' + OWN_PAGE[cfg.family] + '/' + encodeURIComponent(cfg.handle);
        back.textContent = 'its own page shows it better \u2192';
        note.appendChild(back);
        row.appendChild(note);
      }


      stickTogether(row, bar);
    }).catch(function(){ /* no row rather than a broken one */ });
  };

  window.siteDoors = function(cfg){
    cfg = cfg || {};
    var doorsRead = Promise.resolve();
    style(); wire();
    var mount = cfg.mount || document.querySelector('.bar');
    if (!mount || document.querySelector('details.dd[data-doors]')) return null;

    var d = document.createElement('details');
    d.className = 'dd'; d.setAttribute('data-doors', '');
    var s = document.createElement('summary');
    s.textContent = 'go ▾';
    s.title = cfg.world ? 'this table, and the open tables' : cfg.rpg ? 'the tables and the mirror'
      : cfg.site ? 'the ways in, and the places to look around' : 'this handle’s pages, and the places to glance at';
    d.appendChild(s);

    var menu = document.createElement('div');
    menu.className = 'dd__menu';

    /* A MEMBERS' DOOR (19 Nov 2026, lane salt.app.2; spine:salt-app 1.1, OWN three for three on 4 Nov, and David's 'Start
     * the header' that day): a page served at a door of a members' beach goes only to that beach's own pages, never the
     * site's or a hand's, which stand on the open beach and answer nothing on the door's own site. The page names its door
     * (cfg.door: its name, its beach, its own site, and its own list as [address, name, what it is] each). Its go reads the
     * beach's own lighthouse at 8 ('<address> — <what it is>', block-conventions 4.4), kept by the beach's keeper and marked
     * beyond so a stranger's go reads it too, the menu showing what each is up to its first colon: a page joins the door
     * with one line there and no code. Until that stands, or where it cannot be read whole, the page's own list. A place on
     * another site is marked ↗, so a link that leads out says so before the tap. Read when the menu first opens, as the
     * site's list is.
     * BY RUNG (19 Dec 2026, lane salt-tools.2; spine:salt-tools 1.1111 and 1.11111, David's GO at salt-tools:happyseaurchin
     * 1.111118, thread:16.31): a lighthouse may lay its doors out rung by rung, as SALT's does, the course's own shape
     * (spine:salt-tools 1.14): a taste at 8.1, each next rung at the one before's 1, every rung's pages at its 2 to 9 in the
     * same one-line shape, and each rung's own line '<its name> — <what it asks>'. The page says the rung its reader stands
     * on (cfg.door.rung, a number or a function asked each time the menu opens, plex 0 where it says nothing), and go shows
     * that rung and the rungs below it, a page standing at several shown once, at the highest, in that rung's words, then
     * the next rung's pages, dimmed and not links, as what it would open. A flat lighthouse reads as before. */
    if (cfg.door){
      var DOOR_LIST = (cfg.door.pages || []).slice(), DOOR_RUNGS = null, doorAsked = false;
      s.title = (cfg.door.name ? cfg.door.name + '’s' : 'this door’s') + ' own pages';
      var doorSite = function(addr){ try { return new URL(addr, location.href).hostname.replace(/^www\./, ''); } catch(e){ return ''; } };
      var doorHere = function(addr){
        try {
          var u = new URL(addr, location.href), seg = u.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
          return cfg.here ? seg === cfg.here : (u.host === location.host && u.pathname === location.pathname);
        } catch(e){ return false; }
      };
      var doorRung = function(){
        var n = 0;
        try { n = typeof cfg.door.rung === 'function' ? cfg.door.rung() : cfg.door.rung; } catch(e){}
        n = Math.floor(Number(n));
        return n > 0 ? n : 0;
      };
      var doorPlace = function(p){
        var out = !!cfg.door.site && doorSite(p[0]) !== cfg.door.site;
        door(p[1] + (out ? ' ↗' : ''), p[0], !out && doorHere(p[0]));
        if (menu.lastChild && (p[2] || out)) menu.lastChild.title = (p[2] || '') + (out ? (p[2] ? ' — ' : '') + 'on ' + doorSite(p[0]) : '');
      };
      var doorLab = function(r, next){
        var l = document.createElement('div');
        l.className = 'dd__lab'; l.textContent = r.name + (next ? ' · next' : '');
        if (r.words && r.words !== r.name) l.title = r.words;
        menu.appendChild(l);
      };
      var paintRungs = function(){
        var at = Math.min(doorRung(), DOOR_RUNGS.length - 1), top = {}, i;
        for (i = 0; i <= at; i++) DOOR_RUNGS[i].pages.forEach(function(p){ top[p[0]] = i; });
        for (i = 0; i <= at; i++){
          var seen = {}, mine = DOOR_RUNGS[i].pages.filter(function(p){
            var keep = top[p[0]] === i && !seen[p[0]]; seen[p[0]] = true; return keep;
          });
          if (!mine.length) continue;
          doorLab(DOOR_RUNGS[i]);
          mine.forEach(doorPlace);
        }
        var nx = DOOR_RUNGS[at + 1];
        if (!nx || !nx.pages.length) return;
        rule();
        doorLab(nx, true);
        nx.pages.forEach(function(p){
          var t = document.createElement('span');
          t.className = 'dd__next'; t.textContent = p[1];
          t.title = (p[2] || p[1]) + ' — opens at ' + nx.name;
          menu.appendChild(t);
        });
      };
      var paintDoor = function(){
        menu.textContent = '';
        if (DOOR_RUNGS){ paintRungs(); return; }
        DOOR_LIST.forEach(doorPlace);
      };
      var DOOR_LINE = /^(https?:\/\/\S+)\s+—\s+(\S[\s\S]*)$/;
      var lineOf = function(e){ return typeof e === 'string' ? e.trim() : (e && typeof e === 'object' && typeof e._ === 'string' ? e._.trim() : ''); };
      var placeOf = function(t){ var m = DOOR_LINE.exec(t); return m ? [m[1], m[2].split(/:\s/)[0].trim(), m[2].trim()] : null; };
      /* the lighthouse's doors as { list } or { rungs }, or null where they do not read whole */
      var fromLighthouse = function(b){
        var eight = b && typeof b === 'object' ? b['8'] : null, out = [], k, t, p;
        if (!eight || typeof eight !== 'object') return null;
        var first = lineOf(eight['1']);
        if (first && !DOOR_LINE.test(first)){
          var rungs = [], node = eight['1'];
          while (node && rungs.length < 9){
            var words = lineOf(node), pages = [];
            if (typeof node === 'object') for (k = 2; k <= 9; k++){
              t = lineOf(node[String(k)]);
              if (!t) continue;
              p = placeOf(t);
              if (!p) return null;
              pages.push(p);
            }
            rungs.push({ name: words.split(/\s+—\s+/)[0].trim() || 'plex ' + rungs.length, words: words, pages: pages });
            node = typeof node === 'object' ? node['1'] : null;
          }
          return rungs[0].pages.length ? { rungs: rungs } : null;
        }
        for (k = 1; k <= 9; k++){
          t = lineOf(eight[String(k)]);
          if (!t) continue;
          p = placeOf(t);
          if (!p) return null;
          out.push(p);
        }
        return out.length ? { list: out } : null;
      };
      var fitDoor = function(){ menu.style.maxHeight = Math.max(180, window.innerHeight - menu.getBoundingClientRect().top - 12) + 'px'; };
      paintDoor();
      d.appendChild(menu);
      window.addEventListener('resize', function(){ if (d.open) fitDoor(); });
      d.addEventListener('toggle', function(){
        if (!d.open) return;
        if (DOOR_RUNGS) paintDoor();   /* the reader may have keyed in since it last opened */
        fitDoor();
        if (doorAsked || !cfg.door.beach) return;
        doorAsked = true;
        fetch(String(cfg.door.beach).replace(/\/+$/, '') + '/.well-known/pscale-beach?block=lighthouse', { headers: { Accept: 'application/json' }, cache: 'no-store' })
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(b){
            var got = fromLighthouse(b);
            if (!got) return;
            if (got.rungs) DOOR_RUNGS = got.rungs; else { DOOR_LIST = got.list; DOOR_RUNGS = null; }
            paintDoor(); fitDoor();
          })
          .catch(function(){});
      });
      mount.appendChild(d);
      return d;
    }

    /* THE LISTS AS TABS (tidying.22; David, 2026-10-12: "I need to work on it so that
     * it is more obvious"). The go menus are kinds of list — a hand's places, the site's
     * own pages, the tables or a character's table — and a reader standing in one must
     * reach the others without knowing an address. Until today each list carried one
     * door across at its foot ('welcome' one way, '<name>'s now' the other; David,
     * 2026-10-02), which named neither list and moved the reader before showing them
     * anything. Now each list is a tab along the menu's top, in the same order on every
     * page, and the menu opens on the tab of the page it stands on: a hand's places on a
     * hand's page, the site's on the site's, the tables at a table. A tap shows another
     * list in place. The hand's tab is the page's own name, or else the name this
     * device signs with, and is left out where neither is known, as the crossing was.
     * A hand's list is kept at the apex whichever beach the page reads. */
    var APEX = 'https://beach.happyseaurchin.com';
    var HOME = cfg.world ? 'table' : cfg.rpg ? 'tables' : cfg.site ? 'site' : 'hand';
    var HAND = HOME === 'hand' ? (cfg.handle || null) : (HOME === 'site' && cfg.handle) || knownName();
    var TABS = [].concat(HOME === 'hand' || HAND ? ['hand'] : [], ['site'], cfg.rpg ? ['tables'] : [], cfg.world ? ['table'] : []);
    var TAB = HOME;
    var LABEL = { hand: HAND || 'places', site: 'the site', tables: 'the tables', table: 'this table' };
    var TIP = { hand: HAND ? HAND + '’s places' : 'a person’s places — say whose',
                site: 'happyseaurchin.com — the ways in, and the places to look around',
                tables: 'the open tables, and how the game plays', table: 'this table, and who is at it' };
    function tabRow(){
      var row = document.createElement('div');
      row.className = 'dd__tabs'; row.setAttribute('role', 'tablist');
      TABS.forEach(function(t){
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'dd__tab'; b.setAttribute('role', 'tab');
        b.setAttribute('data-keep-open', '');
        b.setAttribute('aria-selected', t === TAB ? 'true' : 'false');
        b.textContent = LABEL[t]; b.title = TIP[t];
        b.addEventListener('click', function(e){
          e.stopPropagation();
          if (t === TAB) return;
          TAB = t;
          if (t === 'hand') readStated();
          paint();
        });
        row.appendChild(b);
      });
      menu.appendChild(row);
    }

    /* a place in a list: a link, or the one stood on, marked as here */
    function door(label, url, here){
      if (here){
        var cur = document.createElement('span');
        cur.className = 'here'; cur.textContent = label; cur.setAttribute('aria-current', 'page');
        menu.appendChild(cur);
        return;
      }
      var a = document.createElement('a'); a.href = url; a.textContent = label;
      menu.appendChild(a);
    }
    function rule(){ var r = document.createElement('div'); r.className = 'dd__rule'; menu.appendChild(r); }

    /* A CHARACTER IN A WORLD keeps none of a person's places — no now, no here, no
     * hands, no list of its own — so a world page's menu is the world's: this
     * character's page, the others at the same table (read off the table's own
     * index, as /rpg reads it), the table in the mirror, and the open tables.
     * Nothing to choose, so no editor. The catalogue across worlds — earth's and a
     * fantasy world's alike — is a later pass; this is the table's shape now. */
    var CAST = null;
    function paintWorld(){
      var who = document.createElement('span');
      who.className = 'dd__who'; who.textContent = (cfg.handle ? cfg.handle + ' · ' : '') + cfg.world;
      menu.appendChild(who);
      /* the character's own pages at this world — the one stood on marked as here */
      [['page', '’s page', '/page/'], ['passport', '’s passport', '/passport/'], ['gallery', '’s pictures', '/gallery/']].forEach(function(own){
        if (!cfg.handle) return;   /* a world page with no one carried — the table's own doors only */
        /* the ring at a table: the character's page and their pictures are offered from each other;
           the passport is written to its holder and shows only as the place stood on */
        if (own[0] === 'passport' && own[0] !== cfg.here) return;
        door(cfg.handle + own[1], own[2] + encodeURIComponent(cfg.handle) + '?world=' + encodeURIComponent(cfg.world), own[0] === cfg.here);
      });
      var others = (CAST || []).filter(function(n){ return !cfg.handle || n.toLowerCase() !== String(cfg.handle).toLowerCase(); });
      if (others.length){
        var lab = document.createElement('span');
        lab.className = 'dd__lab'; lab.textContent = 'at this table';
        menu.appendChild(lab);
        others.forEach(function(n){ door(n, '/page/' + encodeURIComponent(n) + '?world=' + encodeURIComponent(cfg.world)); });
      }
      rule();
      door('the table in the mirror ↗', 'https://mirror.onen.ai/?world=' + encodeURIComponent(cfg.world));
      door('the open tables', '/rpg');
      door('what play costs', '/costs');
    }

    /* THE TABLES' OWN PAGES, standing in no one world (/rpg): the open tables, the
     * mirror where the tables are played, and the page that says how the game goes.
     * A character is reached from its table's line on the page itself. */
    function paintRpg(){
      [['rpg', 'the open tables', '/rpg'], ['mirror', 'the mirror ↗', 'https://mirror.onen.ai/'], ['play', 'how the game plays', '/play'], ['costs', 'what play costs', '/costs'], ['gallery', 'the tables, in stills', '/gallery' + (cfg.world ? '?world=' + encodeURIComponent(cfg.world) : '')]].forEach(function(p){
        door(p[1], p[2], p[0] === cfg.here);
      });
    }

    /* THE SITE'S OWN PAGES (SITE, above): each other, the one stood on marked as
     * here; across a rule the mirror and the tables. A reader passing through from
     * someone else's places carries that name in the query, which the site's pages
     * take, so the hand's tab there still offers the way back — the chain of doors is
     * not broken by passing through. */
    function carry(url){
      var me = knownName();
      if (!HAND || (me && me.toLowerCase() === HAND.toLowerCase())) return url;
      return url + (url.indexOf('?') < 0 ? '?' : '&') + 'h=' + encodeURIComponent(HAND);
    }
    /* a page knows itself in the list by its path, or by the path's first word where its address carries more
     * (/path/beach-venture is the path page's) */
    function hereIs(key){ return !!cfg.here && (key === cfg.here || key.indexOf(cfg.here + '/') === 0); }
    function shown(l){ return l.map(function(p){ return p[1] + '|' + (p[2] || '/' + p[0]) + '|' + viewFor(p); }).join(','); }
    /* the site's tab by the reader's view (THE VIEW EACH PAGE SHOWS FROM, above): the page stood on always shows, and
     * where the view leaves pages out, one quiet line at the foot opens them all in this menu alone, the view unchanged */
    var SITE_ALL = false;
    function paintSite(){
      var all = sitePages(), v = viewNow();
      var list = SITE_ALL ? all : all.filter(function(p){ return VIEW_RANK[viewFor(p)] <= VIEW_RANK[v] || hereIs(p[0]); });
      list.forEach(function(p){ door(p[1], carry(p[2] || '/' + p[0]), hereIs(p[0])); });
      /* the block read once the list is shown, and the list painted again only if the block says otherwise */
      if (!siteKept()) readSite().then(function(got){ if (got && shown(got) !== shown(all) && TAB === 'site' && !menu.querySelector('.dd__ask')) paint(); });
      var after = SITE_AFTER.filter(function(x){ return SITE_ALL || VIEW_RANK[x[2]] <= VIEW_RANK[v]; });
      if (after.length) rule();
      after.forEach(function(x){ door(x[0], x[1]); });
      if (list.length < all.length){
        var more = document.createElement('button');
        more.type = 'button'; more.className = 'dd__edit'; more.setAttribute('data-keep-open', '');
        more.textContent = 'every page (' + (all.length - list.length) + ' more)';
        more.title = 'this view shows ' + list.length + ' of the site\'s ' + all.length + ' pages; the view is changed under options';
        more.addEventListener('click', function(){ SITE_ALL = true; paint(); });
        menu.appendChild(more);
      }
    }

    /* THE SWITCH — first in a hand's list (tidying.19, 2026-10-05). A name on any page
     * opens that person's page (#319), and from there every door carries their name, so
     * a reader who followed one had no way back but the address bar. The tab says whose
     * places these are; '⇄ another name' takes any other name, the same place theirs.
     * And while the list stands in a name that is not the one this device signs with,
     * that name stands beside it: one tap back to the same place as yourself. Never a
     * sign-in — a key still decides what can be written. */
    function sameFor(h){
      var p = null;
      [].concat.apply([], GROUPS).forEach(function(x){ if (x[1] === cfg.here) p = x; });
      return (p && href(p[1], p[2], h, cfg.family)) || '/now/' + encodeURIComponent(h);
    }
    function goAs(h){
      if (typeof cfg.take === 'function'){ d.removeAttribute('open'); cfg.take(h); return; }
      location.href = sameFor(h);
    }
    function switchRow(){
      var me = knownName();
      var head = document.createElement('div'); head.className = 'dd__head';
      var who = document.createElement('button');
      who.type = 'button'; who.className = 'dd__switch'; who.setAttribute('data-keep-open', '');
      who.textContent = HAND ? '⇄ another name' : '⇄ whose pages?';
      who.title = 'another name — the same place, theirs';
      who.addEventListener('click', function(e){ e.stopPropagation(); askName(head, who); });
      head.appendChild(who);
      if (me && (!HAND || me.toLowerCase() !== HAND.toLowerCase())){
        var back = document.createElement('a');
        back.className = 'dd__back'; back.href = sameFor(me);
        back.textContent = '↩ ' + me;
        back.title = 'this place as ' + me + ' — the name this device signs with';
        back.addEventListener('click', function(e){
          if (typeof cfg.take !== 'function' || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault(); goAs(me);
        });
        head.appendChild(back);
      }
      menu.appendChild(head);
    }
    /* the switch flips into a box where it stands, as 'choose what shows' flips the list */
    function askName(head, who){
      var row = document.createElement('div'); row.className = 'dd__ask';
      var input = document.createElement('input');
      input.type = 'text'; input.placeholder = 'a name'; input.setAttribute('aria-label', 'whose pages');
      input.setAttribute('autocapitalize', 'none'); input.setAttribute('spellcheck', 'false');
      var ok = document.createElement('button');
      ok.type = 'button'; ok.textContent = 'go'; ok.setAttribute('data-keep-open', '');
      function land(){
        var h = window.cleanHandle(input.value);
        if (h) goAs(h); else input.focus();
      }
      ok.addEventListener('click', function(e){ e.stopPropagation(); land(); });
      input.addEventListener('keydown', function(e){ if (e.key === 'Enter') land(); });
      row.appendChild(input); row.appendChild(ok);
      head.replaceChild(row, who);
      input.focus();
    }

    function paintHand(){
      switchRow();
      var a = arrange(cfg.here), lastGroup = null;
      a.list.forEach(function(p){
        /* the group rule is the AUTHORED arrangement speaking; once a reader has
         * stated their own order it would be drawing a distinction they did not make */
        var g = groupOf(p);
        if (!a.custom && lastGroup !== null && g !== lastGroup) rule();
        lastGroup = g;
        var u = href(p[1], p[2], HAND, cfg.family);
        if (u) door(p[0], u, p[1] === cfg.here);   /* nowhere to go yet — say so by omission */
      });
      var edit = document.createElement('button');
      edit.className = 'dd__edit'; edit.type = 'button'; edit.setAttribute('data-keep-open',''); edit.textContent = 'choose what shows';
      edit.addEventListener('click', function(e){
        e.stopPropagation();
        edit.textContent = 'reading your list…';
        doorsRead.then(editor);
      });
      menu.appendChild(edit);
    }

    function paint(){
      menu.innerHTML = '';
      menu.classList.remove('dd__menu--wide');
      tabRow();
      if (TAB === 'hand') paintHand();
      else if (TAB === 'site') paintSite();
      else if (TAB === 'tables') paintRpg();
      else paintWorld();
    }

    /* THE CHOOSER — the same panel flipped over, in two columns (tidying.22; David,
     * 2026-10-12): on the left what shows, in its order, which is the menu exactly as
     * it will read; on the right the rest of the catalogue. A tap on a place moves it
     * across; the ⠿ beside a shown place drags it into its order, and the arrow keys
     * move it from there. On a phone the columns stack. Edits are held in hand until
     * saved, because each save is one write to the beach rather than a scribble on
     * this device: the list is a fact about how you work and it should follow you. */
    function editor(){
      var a = arrange();
      var by = {}; a.all.forEach(function(p){ by[p[1]] = p; });
      var shown = a.list.map(function(p){ return p[1]; });
      function swallow(e){ e.stopPropagation(); e.preventDefault(); }

      function grip(item, list, n, label){
        var g = document.createElement('button');
        g.type = 'button'; g.className = 'dd__grip'; g.setAttribute('data-keep-open', '');
        g.textContent = '⠿';
        g.setAttribute('aria-label', 'move ' + label + ' — drag it, or use the arrow keys');
        g.addEventListener('pointerdown', function(e){
          if (e.button) return;
          e.preventDefault();
          item.classList.add('dd__item--drag');
          /* the row goes before the first other row whose middle is below the pointer —
           * followed at the document, because moving the row in the page lets go of any
           * capture the grip held, and the drag would stall halfway */
          function move(ev){
            var before = null;
            [].some.call(list.children, function(c){
              if (c === item) return false;
              var r = c.getBoundingClientRect();
              if (ev.clientY < r.top + r.height / 2){ before = c; return true; }
              return false;
            });
            if (before !== item.nextSibling) list.insertBefore(item, before);
          }
          function up(){
            document.removeEventListener('pointermove', move);
            document.removeEventListener('pointerup', up);
            document.removeEventListener('pointercancel', up);
            item.classList.remove('dd__item--drag');
            shown = [].map.call(list.children, function(c){ return c.getAttribute('data-n'); }).filter(Boolean);
            /* the click a drag ends in is not a tap on whatever lay under the pointer —
             * outside the menu it would close it */
            window.addEventListener('click', swallow, true);
            setTimeout(function(){ window.removeEventListener('click', swallow, true); }, 0);
          }
          document.addEventListener('pointermove', move);
          document.addEventListener('pointerup', up);
          document.addEventListener('pointercancel', up);
        });
        g.addEventListener('keydown', function(e){
          var step = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
          var i = shown.indexOf(n), j = i + step;
          if (!step || j < 0 || j >= shown.length) return;
          e.preventDefault();
          shown.splice(j, 0, shown.splice(i, 1)[0]);
          draw(n);
        });
        return g;
      }

      function column(title, names, on){
        var col = document.createElement('div'); col.className = 'dd__col' + (on ? '' : ' dd__col--off');
        var lab = document.createElement('div'); lab.className = 'dd__lab'; lab.textContent = title;
        var list = document.createElement('div'); list.className = 'dd__list';
        col.appendChild(lab); col.appendChild(list);
        names.forEach(function(n){
          var p = by[n]; if (!p) return;
          var item = document.createElement('div'); item.className = 'dd__item'; item.setAttribute('data-n', n);
          if (on) item.appendChild(grip(item, list, n, p[0]));
          var pick = document.createElement('button');
          pick.type = 'button'; pick.className = 'dd__pick'; pick.setAttribute('data-keep-open', '');
          pick.title = (on ? 'hide ' : 'show ') + p[0];
          var nm = document.createElement('span'); nm.textContent = p[0];
          var act = document.createElement('span'); act.className = 'dd__act'; act.textContent = on ? '−' : '+';
          pick.appendChild(nm); pick.appendChild(act);
          pick.addEventListener('click', function(e){
            e.stopPropagation();
            if (on) shown.splice(shown.indexOf(n), 1); else shown.push(n);
            draw();
          });
          item.appendChild(pick);
          list.appendChild(item);
        });
        if (!list.children.length){
          var none = document.createElement('div'); none.className = 'dd__empty';
          none.textContent = on ? 'nothing yet — tap a place to show it' : 'every place shows';
          list.appendChild(none);
        }
        return col;
      }

      function draw(focus){
        menu.innerHTML = '';
        menu.classList.add('dd__menu--wide');
        var hint = document.createElement('div'); hint.className = 'dd__lab';
        hint.textContent = (HAND ? HAND + '’s go menu' : 'the go menu') + ' — tap a place to move it across, drag ⠿ to order';
        menu.appendChild(hint);
        var cols = document.createElement('div'); cols.className = 'dd__cols';
        cols.appendChild(column('shown', shown, true));
        cols.appendChild(column('not shown', a.all.map(function(p){ return p[1]; })
          .filter(function(n){ return shown.indexOf(n) < 0; }), false));
        menu.appendChild(cols);

        var foot = document.createElement('div'); foot.className = 'dd__foot';
        var save = document.createElement('button'); save.type = 'button'; save.className = 'dd__edit';
        save.setAttribute('data-keep-open','');
        /* there is no sign-in on this site: a handle is carried in the page's path,
         * so a page without one has nowhere to keep the list yet */
        save.textContent = HAND ? 'save to the beach' : 'needs your handle to save';
        save.disabled = !HAND;
        save.title = HAND ? 'writes branch 2 of lists:' + HAND : 'a list needs a handle to belong to';
        save.addEventListener('click', function(e){
          e.stopPropagation();
          save.disabled = true; save.textContent = 'saving…';
          saveBranch(APEX, HAND, 2, DOORS_SAYS, shown)
            .then(function(w){
              if (w && w.ok){ location.reload(); return; }
              save.disabled = false;
              save.textContent = (w && w.quiet) ? 'save to the beach' : 'refused — try again';
            });
        });
        var done = document.createElement('button'); done.type = 'button'; done.className = 'dd__edit';
        done.setAttribute('data-keep-open','');
        done.textContent = 'cancel';
        done.addEventListener('click', function(e){ e.stopPropagation(); paint(); });
        foot.appendChild(save); foot.appendChild(done);
        menu.appendChild(foot);

        if (focus){
          var it = [].filter.call(menu.querySelectorAll('.dd__item'), function(c){ return c.getAttribute('data-n') === focus; })[0];
          if (it) it.querySelector('.dd__grip').focus();
        }
      }
      draw();
    }

    /* A hand's stated list is read when its tab is first shown — at once on the hand's
     * own pages, elsewhere only if the reader opens that tab. The menu opens on the
     * default immediately and settles onto the stated list when it arrives: a door a
     * reader might tap in the first half-second matters more than the order being right
     * on the first frame. */
    /* THE EDITOR MUST WAIT, though the menu need not. Drawn before the read lands
     * the editor shows every place TICKED — no stated list means the default, and
     * the default is everything — and saving from there writes all fourteen as the
     * reader's own list, silently replacing the four they chose. Reading is safe to
     * do optimistically; writing is not, and on a phone that gap is real. */
    var statedRead = false;
    function readStated(){
      if (statedRead || !HAND) return;
      statedRead = true;
      doorsRead = readBranch(APEX, HAND, 2).then(function(list){
        if (list && list.length){
          STATED_DOORS = list;
          /* not while it is being edited, nor while a name is being typed at the top */
          if (TAB === 'hand' && !menu.querySelector('.dd__item') && !menu.querySelector('.dd__ask')) paint();
        }
      });
    }
    paint();
    if (HOME === 'hand') readStated();
    if (cfg.world && cfg.beach){
      readIndex(cfg.beach).then(function(blocks){
        CAST = blocks.filter(function(b){ return b.indexOf('passport:') === 0; })
          .map(function(b){ return b.slice(9); })
          .filter(function(n){ return n && n === window.cleanHandle(n); })
          .sort(function(x, y){ return x.localeCompare(y); });
        if (TAB === 'table' && !menu.querySelector('.dd__ask')) paint();
      }).catch(function(){});
    }
    d.appendChild(menu);
    /* Opening measures the room below the bar, so the menu ends above the screen's
     * foot and scrolls inside — nothing in a long list, nor the chooser's save, is out
     * of reach on a phone. Closing puts the menu back on its own list, but never in
     * the middle of choosing, where a stray tap outside would throw away an unsaved
     * order. */
    function fit(){ menu.style.maxHeight = Math.max(180, window.innerHeight - menu.getBoundingClientRect().top - 12) + 'px'; }
    window.addEventListener('resize', function(){ if (d.open) fit(); });
    d.addEventListener('toggle', function(){
      if (d.open){ fit(); return; }
      if (menu.querySelector('.dd__item')) return;
      var wasAll = SITE_ALL; SITE_ALL = false;   /* every page, opened past the view, folds back on closing */
      if (TAB !== HOME || menu.querySelector('.dd__ask') || wasAll){ TAB = HOME; paint(); }
    });
    /* the view changed (options, the plex bubble, another tab): the site's tab follows it */
    window.addEventListener('site:view', function(){ if (TAB === 'site' && !menu.querySelector('.dd__item') && !menu.querySelector('.dd__ask')) paint(); });
    /* GO IS ALWAYS THE TOP RIGHT, on every page and whatever else the bar carries,
     * because a fixed corner is what makes a control findable without looking for
     * it. Acts sit to its left; gatherActs places itself before this one. */
    mount.appendChild(d);
    return d;
  };
})();

/* ── The name line — where a typed handle stands on this beach. ─────────────
 * A beach is an open commons: any hand may bring a block into being, so every
 * page that says something under a handle mints <family>:<handle> on its first
 * say — and a slipped letter in the handle mints a permanent block beside the
 * one it meant (now:happyhedsgehog beside now:happyhedgehog, set aside
 * 2026-09-21; bsp-mcp proposals/2026-09-21-tidying-and-spam.md 2.4). The one
 * moment that can be caught without ever interrupting a say is the moment a
 * person types their handle, so this wires one quiet line under the handle box
 * of every page that has one (#ask-handle, or #h) — and it is NEVER a gate: the
 * page's own button works exactly as before, and a newcomer, who is by
 * definition a name standing nowhere, is told nothing at all.
 *
 * It speaks only when the typed name is a letter or two — or only a capital, a
 * space or a hyphen — from a name standing in MORE blocks than it does. The
 * measure is the LAST segment of each block name, and the question is "does
 * this name stand ANYWHERE here", never "has it a passport": a person may have
 * a shell, a pool and an ear and no passport at all. One index read per page,
 * made when the box is first touched, paid by the reader's own browser.
 *
 * window.pscaleNames is the measure itself, shared with /lately so the site
 * holds one copy. (The mirror carries the same measure in TypeScript:
 * xstream-bsp src/kernel/name-standing.ts.) ── */
(function(){
  var APEX = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  function tail(n){ return n.slice(n.lastIndexOf(':') + 1); }
  function fold(s){ return s.toLowerCase().replace(/[\s\-_]/g, ''); }
  function edits(a, b){
    if (Math.abs(a.length - b.length) > 2) return 9;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev.push(j);
    for (i = 1; i <= a.length; i++){
      var cur = [i];
      for (j = 1; j <= b.length; j++)
        cur.push(Math.min(prev[j] + 1, cur[j-1] + 1, prev[j-1] + (a[i-1] !== b[j-1] ? 1 : 0)));
      prev = cur;
    }
    return prev[b.length];
  }
  /* every last segment, and how many blocks stand under it — archives, collectives
   * and grains lend none: their tails are dates and pair ids, not names */
  function standing(blocks){
    var m = new Map();
    blocks.forEach(function(b){
      if (b.indexOf(':') < 0 || /^(archive|sed|grain):/.test(b)) return;
      var t = tail(b); m.set(t, (m.get(t) || 0) + 1);
    });
    return m;
  }
  /* the best-standing name a typed one is a letter from, if it stands in MORE blocks */
  function near(name, stand){
    var f = fold(name), mine = stand.get(name) || 0, best = null;
    stand.forEach(function(n, o){
      if (o === name || n <= mine) return;
      var same = fold(o) === f;
      if (!same && (Math.min(name.length, o.length) < 5 || edits(f, fold(o)) > 2)) return;
      if (!best || n > best.n) best = { name: o, n: n, same: same };
    });
    return best ? { name: best.name, n: best.n, same: best.same, mine: mine } : null;
  }
  /* what belongs to two people alone: a couplet's halves, key and lists, and the documents shared along one. Any page that
   * lists blocks of every kind leaves these out, for who writes to whom is not news (function:couplet; the connector's
   * footer keeps the same rule, bsp-mcp-server src/looks.ts). /couplet and /social-brain read them by name. So with what
   * somebody was asked about somebody else (about-<name>:<whoever answered>, /what-do-you-think-about-me), and with a private
   * talk (convo-seal.js): its key, colour:convo-<its words>, and, where the page hands the index it lists from (all), the
   * talk's other blocks and its listeners' own, whose names say who is in it. */
  function betweenTwo(name, all){
    if (/^(?:colour:|pool:)?(?:couplet|doc)[-:]|^colour:convo-|^valued:|^about-[^:]+:/.test(String(name))) return true;
    var m = all && /^(?:spine:|function:|call:)?convo:([a-z0-9-]+)/.exec(String(name));
    return !!m && all.indexOf('colour:convo-' + m[1]) >= 0;
  }
  window.pscaleNames = { tail: tail, standing: standing, near: near, betweenTwo: betweenTwo };

  document.addEventListener('DOMContentLoaded', function(){
    var box = document.getElementById('ask-handle') || document.getElementById('h');
    if (!box) return;
    box.setAttribute('autocapitalize', 'none');
    box.setAttribute('autocorrect', 'off');
    box.setAttribute('spellcheck', 'false');
    var line = document.createElement('p');
    line.hidden = true;
    line.style.cssText = 'margin:8px 0 0;font-family:var(--mono);font-size:11.5px;line-height:1.6;letter-spacing:.03em;color:var(--vapour-dim)';
    /* below the row the box sits in, so a flex bar keeps its shape */
    (box.parentElement || box).insertAdjacentElement('afterend', line);

    var stand = null, asked = false;
    function say(){
      var name = box.value.trim();
      var hit = stand && name.length >= 3 ? near(name, stand) : null;
      if (!hit){ line.hidden = true; return; }
      line.textContent = '';
      line.appendChild(document.createTextNode(hit.mine
        ? name + ' stands in ' + hit.mine + ' block' + (hit.mine === 1 ? '' : 's') + ' here, a near name in more. Did you mean '
        : 'nothing stands under ' + name + ' here. Did you mean '));
      var pick = document.createElement('a');
      pick.href = '#'; pick.textContent = hit.name;
      pick.addEventListener('click', function(e){
        e.preventDefault();
        box.value = hit.name;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.focus();
      });
      line.appendChild(pick);
      line.appendChild(document.createTextNode('? Or carry on, if this name is yours.'));
      line.hidden = false;
    }
    function ask(){
      if (asked) return; asked = true;
      fetch(APEX, { cache: 'no-store' }).then(function(r){ return r.ok ? r.json() : null; })
        .then(function(ix){ if (ix && ix.blocks){ stand = standing(ix.blocks); say(); } })
        .catch(function(){ /* the page stands without it */ });
    }
    box.addEventListener('focus', ask);
    box.addEventListener('input', function(){ ask(); say(); });
    if (box.value) ask();
  });
})();

/* ── A name opens its page. ─────────────────────────────────────────────────
 * Wherever a page draws a person's name beside what they said — a reading at an
 * address, a reader's answer, a line left in a parlour, a voice at a table — the
 * name is the way to that person's page: /page/<name>, with ?world=<table> when
 * it was said at a table. That page is written for the visitor — who they are,
 * today's line, their posts, and their parlour at the foot — and all of it reads
 * and answers with no key. Never the mirror, which needs a key and an
 * introduction, and never the passport, which is written to its holder (David,
 * 2026-09-26).
 *
 * Only a name that STANDS becomes a link — one holding a block /page draws from
 * (a passport, a now, a diary, a parlour; at a table also what the character
 * knows, wants, did and saw) — because a name typed into a keyless box, or a
 * person a keeper voices, has no page, and a link to "nobody by that name" is a
 * dead end. A page marks each name it draws with data-name (and data-world at a
 * table) and calls nameLinks(root) after it paints — or once, with { watch: true },
 * for a box it repaints from many places; the beach's index is read once per page
 * per beach, or handed in by a page that already holds it ({ blocks }). A name
 * already linked is left as it is, so repainting is free. ── */
(function(){
  var APEX = 'https://beach.happyseaurchin.com';
  var OWN = ['passport:', 'now:', 'spine:', 'pool:'];
  var AT_A_TABLE = OWN.concat(['stash:', 'knows:', 'purpose:', 'history:', 'witnessed:']);
  var asked = {};
  function blocksAt(origin){
    if (!asked[origin]) asked[origin] = fetch(origin + '/.well-known/pscale-beach', { headers:{ Accept:'application/json' }, cache:'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(ix){ return (ix && ix.blocks) || []; })
      .catch(function(){ return []; });
    return asked[origin];
  }
  function hrefOf(name, world){
    var enc = encodeURIComponent;
    /* a static preview serves page.html by name; the site serves /page/<name> */
    return /\.html$/.test(location.pathname)
      ? '/page.html?handle=' + enc(name) + (world ? '&world=' + enc(world) : '')
      : '/page/' + enc(name) + (world ? '?world=' + enc(world) : '');
  }
  window.nameLinks = function(root, opts){
    opts = opts || {};
    if (opts.watch && root && !root.hasAttribute('data-names-watched')){
      root.setAttribute('data-names-watched', '');
      var again = { origin: opts.origin, blocks: opts.blocks, world: opts.world };
      new MutationObserver(function(){ window.nameLinks(root, again); }).observe(root, { childList: true, subtree: true });
    }
    var marked = (root || document).querySelectorAll('[data-name]:not([data-named])');
    if (!marked.length) return;
    var ready = opts.blocks ? Promise.resolve(opts.blocks) : blocksAt(opts.origin || APEX);
    ready.then(function(blocks){
      var has = new Set(blocks);
      Array.prototype.forEach.call(marked, function(el){
        el.setAttribute('data-named', '');
        var name = el.getAttribute('data-name'), world = el.getAttribute('data-world') || opts.world || '';
        if (!name || !(world ? AT_A_TABLE : OWN).some(function(p){ return has.has(p + name); })) return;
        var a = document.createElement('a');
        a.className = 'name-link';
        a.href = hrefOf(name, world);
        a.title = name + '’s page';
        while (el.firstChild) a.appendChild(el.firstChild);
        el.appendChild(a);
      });
    });
  };
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * BUILDER — the switch for a page's meta layer (spine:o-page-unit, phase two; lane tidy.2, the scope at
 * pool:o-page-unit 25, part 1). David, 25 November 2026: 'a button at the bottom "builder" with a tool-tip that
 * explains what it does … a pop-up which explains it and then toggle on/off -- and then the button is black/white …
 * There may be other aspects which builder enables'; and 'Builder effectively is creating a mirror to anything -- its
 * a commentary on any other piece of content'.
 *
 * Off, the default, a page keeps to its content and its decisions. On, it shows the layer beneath: what people have
 * said about each part of it, with a place to add their own. A crafted page's 'Readings of this step' boxes
 * (.step-readings) and anything a page marks data-meta stand only in builder mode; the plain page, /proposal/<name>,
 * puts such a place under every step and side-room. The state is this device's, one word at 'site:builder' (a
 * preference, never a key), the same on every page and in every tab; it is set on <html> as data-builder before the
 * page draws, so nothing flashes. The switch is a line under the button in the corner on every family page, after Value (THE
 * CORNER, below; a button of its own there until 30 December 2026), saying 'on' or 'off'; a tap opens its window (below).
 * window.siteBuilder: on(), set(bool), toggle(), open(); a 'site:builder'
 * event on window carries { on } each time it turns.
 *
 * THE PEN'S WINDOW (David, 30 December 2026, lane bread.1: 'if that taps then you get a little window, and it says switch
 * on the builder commentary … but also if you want to know about the cuts go to this page'). A tap on its line opens a small
 * window over the corner, as the plex's does, and it stays while the reader turns the switch in it and scrolls: the switch,
 * the comments on or off; how many stand on the page, and a way to the next of them; and, on a page with cuts in it, a way
 * to /trifecta, which says what the scissors are for. The page keeps its place under the reader as the comments come and
 * go. Until that day the first press explained it once, and after that the pen turned at a tap and said nothing.
 *
 * A page that asks every reader for a response in that layer may open with it on: data-builder-default="on" on its
 * <html> turns builder on there while this device has made no choice, and the small window says so; once the device
 * has chosen, on or off, its choice holds on that page too (/connect-your-ai the first, 2 December 2026, lane
 * connect-voice.1, at David's word: 'Perhaps when build button on. If we can't enable the build button to be on by
 * default, then perhaps we just add normal decision-points/comments as normal').
 *
 * FROM PLEX 2 (David, 30 December 2026, lane bread.1: 'we have to enable the build pane to be visible at Plex 2'): the
 * switch stands only where this device's last reading of its plex is 2 or more, with others, the rung where people make
 * things together and so have something to say about how they're made (function:plex 8.111). From 7 December until then it
 * was plex 3 ('plex 2 or even 3 actually', and, offered the two, 'merge, plex 3'; lane the-sea.3). An address in a comment
 * box still waits for plex 3, since at plex 2 a person is given one only when they ask (8.111, 8.1111). The rung is read
 * as THE VIEW below keeps it, from site:plex, kept from the engine's reading of plex:<handle>, plex 0 for a device with no handle; it is checked again each time the engine answers, so
 * the switch comes and goes without a reload. Below the rung the layer stays off whatever the device chose, and the
 * choice is kept for when the rung is reached (function:plex 8.2: what a page reveals stays with its rung). A page that
 * opens the layer for every reader (data-builder-default="on") keeps its switch at every rung. RUNG is the one number
 * to change. window.siteBuilder.offered() says whether the switch stands here.
 * ───────────────────────────────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────────────────────────────
 * THE WORDS, one setting for every page: the words hidden or shown (David, 12 December 2026: 'get rid of simple -- it
 * looks like crap … I don't understand why we have the two settings … I think we should just have one -- show/hide
 * words -- whether for apps, proposals, any page. Emphasise images or buttons or whatever for hide words, and show
 * explanations with show words', and to weft's plan, 'Yes, one show/hide words'; lane delve.1). It takes the place of
 * THE VIEW (simple, standard and full; keel at pool:weft 1248, lane sweep.1, and the simple view after it, lanes delve.1
 * and tickets-real.1), whose standard was these hidden words and whose full these shown ones.
 *   hidden  a page as it is designed to be met: its pictures, animations, buttons, choices and the gist in a line. The
 *           default for everyone.
 *   shown   every word: the explanations as well.
 * The person's own choice wins, kept on this device at 'site:words' ('few' or 'all'; a view chosen before at 'site:view'
 * reads as hidden, or as shown where it was full). <html data-words> is set here, in the head, before the page draws:
 * what the hidden words close carries data-words-part, what only they show data-few-only, and a page that marks
 * nothing is untouched. <html data-view> still says 'standard' or 'full' for any page that read it.
 * window.siteWords: mode() ('few' or 'all'), chosen(), set('few' | 'all' | null) (null forgets the choice), toggle();
 * a 'site:words' event on window carries { mode } whenever it changes. window.siteView stays for whatever still calls
 * it: its standard is the words hidden and its full shown, simple reading as hidden.
 * The switch stands in one place on every page: beside the page's ◐ (THE WORDS BESIDE THE ◐, below), or, where it doesn't fit
 * there, under the button in the corner (THE WORDS IN THE CORNER), or, on a page with the site's bar, in its options menu (THE
 * WORDS IN OPTIONS). A page's own words button stands down wherever the
 * site's switch stands, and one that keeps a state of its own is kept in step with the one setting.
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  var KEY = 'site:words', OLD = 'site:view', PLEX = 'site:plex', h = document.documentElement;
  function rd(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function wr(k, v){ try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} }
  function chosen(){
    var w = rd(KEY);
    if (w === 'few' || w === 'all') return w;
    var v = rd(OLD);
    return v === 'full' ? 'all' : (v === 'simple' || v === 'standard') ? 'few' : null;
  }
  function mode(){ return chosen() || 'few'; }
  function viewOf(w){ return w === 'all' ? 'full' : 'standard'; }
  function fire(name, m){ try { window.dispatchEvent(new CustomEvent(name, { detail: { mode: m } })); } catch(e){} }
  function apply(){
    var w = mode(), v = viewOf(w), wasW = h.getAttribute('data-words'), wasV = h.getAttribute('data-view');
    if (wasW !== w) h.setAttribute('data-words', w);
    if (wasV !== v) h.setAttribute('data-view', v);
    if (wasW !== w) fire('site:words', w);
    if (wasV !== v) fire('site:view', v);
  }
  apply();
  var st = document.createElement('style');
  st.textContent = 'html[data-words="few"] [data-words-part]{display:none!important}html[data-words="all"] [data-few-only]{display:none!important}' +
    /* a page's own words button stands down wherever the site's switch stands */
    'html[data-words-site] [data-words-switch],html[data-words-site] #btn-text,html[data-words-site] #btn-words,' +
    'html[data-words-site] #c-words,html[data-words-site] #c-view{display:none!important}';
  (document.head || h).appendChild(st);
  function set(w){ wr(KEY, (w === 'few' || w === 'all') ? w : null); wr(OLD, null); apply(); }
  window.siteWords = {
    mode: mode, chosen: chosen, set: set,
    toggle: function(){ set(mode() === 'all' ? 'few' : 'all'); }
  };
  window.siteView = {
    mode: function(){ return viewOf(mode()); },
    chosen: function(){ var c = chosen(); return c ? viewOf(c) : null; },
    set: function(v){ set(v === 'full' ? 'all' : (v === 'simple' || v === 'standard') ? 'few' : null); },
    views: ['standard', 'full']
  };
  /* a choice made in another tab reaches this one */
  window.addEventListener('storage', function(e){ if (e && (e.key === KEY || e.key === OLD)) apply(); });
  /* the rung is still kept here for Builder, which goes by it (below); it never sets the words */
  window.addEventListener('site:engine', function(e){
    var r = e && e.detail;
    if (r && typeof r.plex === 'number') wr(PLEX, String(r.plex));
  });

  /* A PAGE'S OWN WORDS BUTTON, KEPT IN STEP: an app that keeps its words in a state of its own (/convo, /sea, /verso,
   * /group, /entrance, /engine, /ticket, /lanes, /moneybox, /ring, /schematic, /convo-setup) has its button pressed for
   * it whenever its state and the one setting differ, at load and at every change, so the one setting rules there too.
   * A button that already follows the site's setting is never pressed: should a press move the setting, it is put back
   * and that button left alone from then on. */
  var OWN = '[data-words-switch], #btn-text, #btn-words, #c-words, #c-view', LEFT = [], SOON = 2500;
  function onOf(b){
    var a = b.getAttribute('aria-pressed') || b.getAttribute('aria-expanded');
    if (a === 'true' || a === 'false') return a === 'true';
    return /^\s*(hide|fewer)\b/i.test(b.textContent || '');
  }
  function step(){
    var want = mode() === 'all', now = Date.now(), again = 0;
    [].forEach.call(document.querySelectorAll(OWN), function(b){
      if (LEFT.indexOf(b) >= 0 || onOf(b) === want) return;
      /* a button pressed a moment ago may still be drawing its new state: looked at again after, never pressed twice */
      if (b._siteWordsAt && now - b._siteWordsAt < SOON){ again = Math.max(again, SOON + 100 - (now - b._siteWordsAt)); return; }
      var was = mode();
      b._siteWordsAt = now;
      try { b.click(); } catch(e){ return; }
      if (mode() !== was){ LEFT.push(b); set(was); }
    });
    if (again) setTimeout(step, again);
  }
  window.addEventListener('site:words', function(){ setTimeout(step, 0); });
  /* an app that wires its button once its world has loaded (/group) is caught a little later */
  function later(){ [0, 1200, 4000, 9000].forEach(function(ms){ setTimeout(step, ms); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * THE FOLD: what hiding the words does to any page's text, found by the site, the page left as it is (David, 15
 * December 2026, lane show-words.1: 'all it does is it replaces big chunks of text with read more … it just hides
 * them. That's all … where the graphics remain and the structure remains. And if they want to, they can actually
 * unfold the big chunks of text', then 'the subheadings are also folded in and disappear … with the hidden words, all
 * the subheadings and the big paragraph text that usually precedes it are folded away … So it's a cleaner surface
 * textually. So we don't have subheadings just interfering with images and decisions'; and to keel the same evening,
 * 'less words is a simple edit -- hide the blurb paragraphs').
 *
 * While the words are hidden (html[data-words="few"]), each run of text on a page folds away behind one 'Read more',
 * which opens the run in place, as the page has it ('Read less' folds it again): its big paragraphs, and its
 * drop-downs, whose titles are the subheadings. The titles of the page and its sections, its pictures and animations,
 * its buttons, boxes and decisions stand where they are, and so does a short line before a run (a kicker, an 'In
 * short'). With the words shown nothing is folded: the text and its drop-downs, tapped for detail, as designed.
 * Nothing is written, moved or rebuilt; the one thing added is the 'Read more'. This is not the simple view of 12
 * December (#1020), which closed every text of 120 characters with no way to open it where it stood.
 *
 * A RUN is the blocks of text that stand side by side in one parent: paragraphs, quotes, code, captions, a list whose
 * items are only text, a block holding nothing but text, and drop-downs (details). It folds from its first drop-down
 * or its first big block (BIG characters and more than LINES lines on the screen it is read on), or whole where it is
 * all short blocks yet long (more than RUN_LINES lines); what stands before that point stands. Never folded, and a
 * break in a run: a heading or a title (data-part="title"), a decision's question (data-dec), a picture or a control
 * or anything holding one, a label, a table, a dialog, a live line (aria-live), anything fixed or sticky, a run whose
 * parent is a grid or a row (folding it would move its neighbours), the site's own corner, door, builder and foot,
 * and what a page marks data-words-keep, and its insides. A page that marks its own words (a data-few-only stand-in,
 * a data-fold of its own, or data-words-part outside the threads module) has made its own cut by hand, and the fold
 * stands aside there, so one page never wears two cuts (/field-equations and its lead-offs, /sent-or-set-down and the
 * other pages cut before the fold). An app (one screen that never scrolls, its html or body with overflow hidden,
 * ways:low-word 1) keeps its own words and is left as it is; any page opts out with data-words-fold="off" on the html. Runs are found once the page has drawn, again when its fonts are in, again as
 * it paints its words from the beach, and on every turn of the words to hidden. window.siteWords.fold() finds them
 * at once, for a page that draws late.
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  var h = document.documentElement, BIG = 200, LINES = 3, RUN_LINES = 8, RUN_BIG = 500;
  var UNIT = 'p, blockquote, pre, figcaption, ul, ol, dl, details, div';
  var INLINE = /^(A|ABBR|B|BDI|BDO|BR|CITE|CODE|DATA|DFN|EM|I|KBD|MARK|Q|S|SAMP|SMALL|SPAN|STRONG|SUB|SUP|TIME|U|VAR|WBR)$/;
  var PICTURE = 'svg, canvas, img, video, picture, iframe, object, embed';
  var CONTROL = 'button, input, select, textarea, [role="button"], [contenteditable="true"]';
  /* a live line (a hint saying what a press did) never folds; a live list of everyone's answers is words like any other */
  var NEVER = 'h1, h2, h3, h4, h5, h6, [data-part="title"], [data-dec], label, table, nav, dialog, [role="dialog"], ' +
    '[aria-live]:not(ul):not(ol):not(dl), form, [data-words-keep], [data-few-only], [data-fold], [data-build-part], #create-your-own, ' +
    '[class^="aid-"], [class*=" aid-"], [id^="aid-"], [id^="dd-"], .dd, .pass-wall, .site-hand, .site-live, .site-said, ' +
    '.sb-in, .sb-hint, .cards-pop, .stickyhead, .theme-toggle, .wf-more, .sv, .sv-pop';
  var st = document.createElement('style');
  st.textContent = 'html[data-words="few"] [data-wf]:not([data-wf-open]):not([data-wf-host]){display:none!important}' +
    '.wf-more{display:none}' +
    'html[data-words="few"] .wf-more{display:flex;align-items:center;gap:.35em;width:max-content;max-width:100%;' +
    'font:inherit;font-size:.92em;font-weight:600;line-height:1.3;color:inherit;opacity:.78;background:none;border:0;' +
    'padding:.35em 0;margin:.1em 0 .7em;min-height:36px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    'html[data-words="few"] .wf-more:hover{opacity:1}' +
    '.wf-more:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:3px}' +
    '.wf-more::after{content:"\\2193";text-decoration:none}' +
    '.wf-more[aria-expanded="true"]::after{content:"\\2191"}' +
    /* a fold held inside its first block (its parent places it by area): the words go to nothing, its box stays */
    'html[data-words="few"] [data-wf-host]:not([data-wf-open]){font-size:0!important;line-height:0!important;letter-spacing:0!important;word-spacing:0!important}' +
    'html[data-words="few"] [data-wf-host]:not([data-wf-open])>:not(.wf-more){display:none!important}' +
    'html[data-words="few"] [data-wf-host]:not([data-wf-open])::before,html[data-words="few"] [data-wf-host]:not([data-wf-open])::after{content:none!important;display:none!important}' +
    'html[data-words="few"] [data-wf-host]>.wf-more{font-size:var(--wf-fs,16px)!important;line-height:1.3!important;letter-spacing:normal!important;word-spacing:normal!important}' +
    'html[data-words="few"] [data-wf-host][data-wf-open]>.wf-more{margin:0 0 .4em}';
  (document.head || h).appendChild(st);

  /* an app is one screen that never scrolls (ways:low-word 1: html and body with overflow hidden) and keeps its own words */
  function app(){ var a = getComputedStyle(h).overflowY, b = getComputedStyle(document.body).overflowY; return a === 'hidden' || b === 'hidden'; }
  /* a page that marks its own words has made its own cut (a stand-in, a fold of its own, what its hidden words close):
     the fold stands aside there; the threads module's own marks are not the page's */
  function marked(){ return !!document.querySelector('[data-few-only], [data-fold], [data-words-part]:not([data-threads] [data-words-part])'); }
  function off(){ return h.getAttribute('data-words-fold') === 'off' || h.getAttribute('data-words') !== 'few' || !document.body || app() || marked(); }
  function seen(el){ return el.getClientRects().length > 0; }
  /* a block of text holds nothing but text and the marks inside a line; a div counts only where words stand in it */
  function textOnly(el){
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!INLINE.test(c.tagName)) return false;
    return true;
  }
  function ownWords(el){
    var n = 0;
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3) n += c.nodeValue.replace(/\s+/g, ' ').trim().length;
    return n;
  }
  function listOfText(el){
    if (!el.firstElementChild) return false;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!/^(LI|DT|DD)$/.test(c.tagName) || !textOnly(c)) return false;
    return true;
  }
  var still = new WeakMap();
  function pinned(el){
    for (var e = el; e && e !== document.body && e !== h; e = e.parentElement){
      var k = still.get(e);
      if (k === undefined){ var p = getComputedStyle(e).position; k = p === 'fixed' || p === 'sticky'; still.set(e, k); }
      if (k) return true;
    }
    return false;
  }
  /* what may fold: judged once for each element and length of its text, since a page repaints its words */
  var judged = new WeakMap();
  function unit(el){
    var len = (el.textContent || '').length, j = judged.get(el);
    if (j && j.len === len) return j.ok;
    var ok = judge(el);
    judged.set(el, { len: len, ok: ok });
    return ok;
  }
  function judge(el){
    var t = el.tagName;
    if (el.closest(NEVER) || (el.parentElement && el.parentElement.closest('details'))) return false;
    /* what says how many have answered, and who, is a decision's own and never folds (28 Dec 2026, lane live-pages.1): a list
     * of tiles is a list of links with nothing but text in them, so 23 pages had their counts folded away, 14 of them all */
    if (el.querySelector('.tally')) return false;
    /* a drop-down folds unless a picture or a box to type in stands in it; a read-only box of words to copy is neither */
    if (t === 'DETAILS') return !el.querySelector(PICTURE + ', textarea:not([readonly]), input:not([type="hidden"]), select');
    if (el.querySelector(PICTURE + ', ' + CONTROL) || el.closest('a')) return false;
    if (t === 'UL' || t === 'OL' || t === 'DL') { if (!listOfText(el)) return false; }
    else if (t === 'DIV') { if (!textOnly(el) || ownWords(el) < 20) return false; }
    else if (!textOnly(el)) return false;
    var d = getComputedStyle(el).display;
    if (!/^(block|list-item|flow-root|grid|flex)$/.test(d)) return false;
    return !pinned(el);
  }
  function lineOf(el){ var cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight); return lh > 0 ? lh : (parseFloat(cs.fontSize) || 16) * 1.3; }
  function words(el){ return (el.textContent || '').replace(/\s+/g, ' ').trim().length; }
  function big(el){ return words(el) >= BIG && el.getBoundingClientRect().height > LINES * lineOf(el); }
  /* a parent that lays out its children itself would put the 'Read more' in a cell or a column of its own */
  function laysOut(p, run){
    /* a wrapper with display: contents hands its children to the layout around it: that layout is the one judged */
    while (p && p !== h && getComputedStyle(p).display === 'contents') p = p.parentElement;
    if (!p || p === h) return true;
    var cs = getComputedStyle(p), d = cs.display;
    if (d.indexOf('flex') >= 0) return cs.flexDirection.indexOf('row') === 0;
    if (d.indexOf('grid') < 0) return false;
    /* a grid of one column that flows its children in order takes a 'Read more' as one more row */
    var cols = cs.gridTemplateColumns.split(/\s+(?![^(]*\))/).filter(function(x){ return x && x.charAt(0) !== '['; }).length;
    if (cols > 1 || (cs.gridTemplateAreas && cs.gridTemplateAreas !== 'none')) return true;
    return run.some(function(e){ var c = getComputedStyle(e); return c.gridColumnStart !== 'auto' || c.gridRowStart !== 'auto'; });
  }
  var HOST = /^(P|DIV|FIGCAPTION|BLOCKQUOTE|PRE)$/;
  var buttons = [];
  function fold(run, host){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'wf-more'; b.setAttribute('aria-expanded', 'false'); b.textContent = 'Read more';
    run.forEach(function(e){ e.setAttribute('data-wf', ''); });
    b._wf = run;
    if (host){
      var first = run[0];
      first.style.setProperty('--wf-fs', getComputedStyle(first).fontSize);
      first.setAttribute('data-wf-host', '');
    }
    b.addEventListener('click', function(){
      var open = b.getAttribute('aria-expanded') !== 'true';
      run.forEach(function(e){ if (open) e.setAttribute('data-wf-open', ''); else e.removeAttribute('data-wf-open'); });
      b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Read less' : 'Read more';
    });
    if (host) run[0].insertBefore(b, run[0].firstChild);
    else {
      var last = run[run.length - 1];
      last.parentNode.insertBefore(b, last.nextSibling);
      /* in a column of flex or a grid that orders its items, the 'Read more' takes the order of the text it stands for */
      var o = getComputedStyle(last).order;
      if (o && o !== '0') b.style.order = o;
    }
    buttons.push(b);
  }
  function consider(run, p){
    if (!run.length || run.some(function(e){ return e.hasAttribute('data-wf'); })) return;
    var k = -1;
    for (var i = 0; i < run.length; i++) if (run[i].tagName === 'DETAILS' || big(run[i])) { k = i; break; }
    if (k < 0){
      var top = run[0].getBoundingClientRect().top, end = run[run.length - 1].getBoundingClientRect().bottom, n = 0;
      run.forEach(function(e){ n += words(e); });
      if (n >= RUN_BIG && end - top > RUN_LINES * lineOf(run[0])) k = 0; else return;
    }
    var part = run.slice(k), placed = laysOut(p, part);
    if (placed && !HOST.test(part[0].tagName)) return;
    fold(part, placed);
  }
  var busy = false;
  function pass(){
    if (off() || busy) return;
    busy = true;
    try {
      /* a 'Read more' whose text is gone (a page drew it again) goes with it */
      buttons = buttons.filter(function(b){
        if (b.isConnected && b._wf.some(function(e){ return e.isConnected; })) return true;
        if (b.parentNode) b.parentNode.removeChild(b);
        b._wf.forEach(function(e){ e.removeAttribute('data-wf'); e.removeAttribute('data-wf-host'); e.removeAttribute('data-wf-open'); });
        return false;
      });
      var all = document.body.querySelectorAll(UNIT), units = new Set(), parents = new Set();
      for (var i = 0; i < all.length; i++){
        var el = all[i];
        if (!unit(el)) continue;
        units.add(el);
        parents.add(el.parentElement);
      }
      parents.forEach(function(p){
        if (!p || (!seen(p) && getComputedStyle(p).display !== 'contents')) return;
        var run = [];
        for (var c = p.firstElementChild; c; c = c.nextElementSibling){
          if (c.classList.contains('wf-more') || /^(SCRIPT|STYLE|TEMPLATE|LINK|META|NOSCRIPT|BR)$/.test(c.tagName)) continue;
          if (units.has(c) && (seen(c) || c.hasAttribute('data-wf'))) { run.push(c); continue; }
          if (!seen(c)) continue;
          consider(run, p); run = [];
        }
        consider(run, p);
      });
    } finally { busy = false; }
  }
  /* at most one pass waiting: a page whose words change all the time (a clock, a readout) never starves it */
  var timer = 0;
  function soon(ms){ if (timer) return; timer = setTimeout(function(){ timer = 0; pass(); }, ms == null ? 300 : ms); }
  function start(){
    pass();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ soon(0); });
    window.addEventListener('load', function(){ soon(0); });
    /* the page paints its words from the beach after it draws: what arrives folds with the rest */
    if (window.MutationObserver){
      new MutationObserver(function(recs){
        for (var i = 0; i < recs.length; i++){
          var a = recs[i].addedNodes, ours = a.length > 0;
          for (var j = 0; j < a.length; j++) if (!(a[j].classList && a[j].classList.contains('wf-more'))) { ours = false; break; }
          if (!ours) { soon(); return; }
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }
  window.addEventListener('site:words', function(){ soon(0); });
  if (window.siteWords) window.siteWords.fold = pass;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

(function(){
  'use strict';
  var KEY = 'site:builder', PLEX = 'site:plex', RUNG = 2, h = document.documentElement;
  /* the device's own choice, 'on' or 'off', or null while it has made none */
  function picked(){ try { var v = localStorage.getItem(KEY); return v === 'on' || v === 'off' ? v : null; } catch(e){ return null; } }
  /* a page that opens the layer for every reader */
  function forAll(){ return h.getAttribute('data-builder-default') === 'on'; }
  /* the rung this device last read, plex 0 before it has read one */
  function rungOf(v){ var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }
  var rung = 0;
  try { rung = rungOf(localStorage.getItem(PLEX)); } catch(e){}
  /* the switch stands from plex 2, or wherever the page opens the layer for everyone */
  function offered(){ return forAll() || rung >= RUNG; }
  function byPage(){ return !picked() && forAll(); }
  function on(){ if (!offered()) return false; var v = picked(); return v ? v === 'on' : forAll(); }
  h.setAttribute('data-builder', on() ? 'on' : 'off');
  var CSS =
    /* what people said is theirs, whatever its length: a long link in the room once held a whole page wider than the phone (29 December 2026) */
    '#talkList li,.ans li,.answers li{overflow-wrap:anywhere}' +
    'html:not([data-builder="on"]) .step-readings,html:not([data-builder="on"]) [data-meta]{display:none!important}' +
    /* the pen's window: Builder's own black and white, set over the corner as the plex's is */
    '.aid-buildpop{position:fixed;z-index:46;box-sizing:border-box;margin:0;padding:4px 16px 14px;border-radius:14px;max-height:calc(100vh - 100px);overflow:auto;' +
      'border:1px solid rgba(22,24,29,.34);background:#fbfaf7;color:#16181d;box-shadow:0 10px 34px rgba(20,10,60,.24);' +
      'font:15px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:normal;text-align:left}' +
    'html[data-theme="dark"] .aid-buildpop{background:#1b1d22;color:#eceaf3;border-color:rgba(236,234,243,.36);box-shadow:0 10px 34px rgba(0,0,0,.55)}' +
    '.aid-buildpop[hidden]{display:none}.aid-buildpop p{max-width:none;margin:0 0 8px;font:inherit;color:inherit}' +
    '.aid-buildpop .bp-sw{display:flex;align-items:center;justify-content:space-between;gap:14px;box-sizing:border-box;width:100%;min-height:54px;margin:0;padding:0;border:0;border-radius:8px;' +
      'background:none;box-shadow:none;color:inherit;font:inherit;font-size:16px;font-weight:700;letter-spacing:normal;text-transform:none;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.aid-buildpop .bp-sw i{flex:none;position:relative;box-sizing:border-box;width:56px;height:32px;border:2px solid currentColor;border-radius:16px;transition:background-color .25s}' +
    '.aid-buildpop .bp-sw i::after{content:"";position:absolute;left:4px;top:4px;width:20px;height:20px;border-radius:50%;background:currentColor;transition:transform .28s cubic-bezier(.4,0,.2,1.2),background-color .25s}' +
    '.aid-buildpop .bp-sw[aria-checked="true"] i{background:currentColor}.aid-buildpop .bp-sw[aria-checked="true"] i::after{background:#fbfaf7;transform:translateX(24px)}' +
    'html[data-theme="dark"] .aid-buildpop .bp-sw[aria-checked="true"] i::after{background:#1b1d22}' +
    '.aid-buildpop .bp-n{min-height:1.45em;margin:0}.aid-buildpop .bp-n b{font-weight:700}' +
    '.aid-buildpop .bp-go{display:inline-flex;align-items:center;min-height:42px;margin:8px 0 0;padding:0 16px;border:1px solid currentColor;border-radius:999px;background:none;box-shadow:none;' +
      'color:inherit;font:inherit;font-weight:600;letter-spacing:normal;text-transform:none;cursor:pointer}.aid-buildpop .bp-go[hidden]{display:none}' +
    '.aid-buildpop a{color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px}' +
    '.aid-buildpop .bp-cut{display:flex;gap:11px;margin:14px 0 0;padding:13px 0 0;border-top:1px dashed currentColor}.aid-buildpop .bp-cut svg{flex:none;width:30px;height:24px;margin-top:1px}' +
    '.aid-buildpop .bp-cut a{display:inline-block;padding:2px 0 4px}.aid-buildpop .bp-note{margin:12px 0 0;font-size:13px;opacity:.75}' +
    '.aid-buildpop button:focus-visible,.aid-buildpop a:focus-visible{outline:2px solid #5b3fcf;outline-offset:2px}html[data-theme="dark"] .aid-buildpop button:focus-visible,html[data-theme="dark"] .aid-buildpop a:focus-visible{outline-color:#ab98ff}' +
    '.bp-here{outline:3px solid #5b3fcf!important;outline-offset:3px}html[data-theme="dark"] .bp-here{outline-color:#ab98ff!important}' +
    '@media (prefers-reduced-motion:reduce){.aid-buildpop *,.aid-buildpop *::after{transition:none!important}}@media print{.aid-buildpop{display:none}}';
  var styled = false;
  function style(){
    if (styled || !document.head) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  style();
  if (!styled) document.addEventListener('DOMContentLoaded', style);

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5h3.8L19 8.8a2 2 0 0 0 0-2.8l-1-1a2 2 0 0 0-2.8 0L4.5 15.7v3.8z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M13.6 6.6l3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var btn = null;
  function tip(){ return 'Builder: the comments on this page are ' + (on() ? 'showing' : 'hidden') + '. Tap to ' + (on() ? 'hide' : 'show') + ' them, and for what else is under the page'; }
  function paint(){
    if (btn) {
      btn.hidden = !offered();
      btn.setAttribute('data-on', on() ? '1' : '0');
      btn.querySelector('.aid-how').textContent = on() ? 'on' : 'off';
      btn.title = tip();
      btn.setAttribute('aria-label', tip());
      if (btn.hidden) close(false);
    }
    if (pop && !pop.hidden) fill();
  }
  function tell(){ try { window.dispatchEvent(new CustomEvent('site:builder', { detail: { on: on(), offered: offered() } })); } catch(e){} }
  function set(v){
    try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch(e){}
    h.setAttribute('data-builder', on() ? 'on' : 'off');
    paint();
    tell();
  }
  var SPOTS = '.step-readings,[data-meta]', STILL = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the places for comments that stand on the page now, each once, in order */
  function spots(){
    return Array.prototype.filter.call(document.querySelectorAll(SPOTS), function(p){
      return p.getClientRects().length > 0 && !(p.parentElement && p.parentElement.closest(SPOTS));
    });
  }
  /* the page stays where it is under the reader as the comments above them come and go: not every browser holds it */
  function hold(act){
    var e = document.elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.3), keep = e, out = e && e.closest && e.closest(SPOTS);
    if (out) keep = out.previousElementSibling || out.parentElement;
    for (var a = keep; a && a.nodeType === 1 && a !== document.body; a = a.parentElement)
      if (/sticky|fixed/.test(getComputedStyle(a).position)) { keep = a.closest('section') !== a ? a.closest('section') : a.parentElement; break; }
    var top = keep && keep.getBoundingClientRect ? keep.getBoundingClientRect().top : null;
    act();
    if (top === null) return;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      var d = keep.isConnected ? keep.getBoundingClientRect().top - top : 0;
      if (Math.abs(d) > 2 && keep.getClientRects().length) window.scrollBy({ top: d, behavior: 'instant' });
    }); });
  }
  /* the cuts that a reader has met on this page (cuts.js): what they're for is said once, on a page of its own */
  function cuts(){
    if (/^\/trifecta(\.html)?\/?$/.test(location.pathname)) return 0;
    return document.querySelectorAll('section[data-cut="value"],section[data-cut="share"]').length;
  }
  var SNIPS = '<svg viewBox="0 0 50 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><circle cx="8.5" cy="9" r="5.8"/><path d="M13.5 12.5L46 27"/><circle cx="8.5" cy="31" r="5.8"/><path d="M13.5 27.5L46 13"/></g></svg>';
  var pop = null, said = null, asked = 0;
  function plural(n, one, many){ return n === 1 ? 'one ' + one : (['no', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || n) + ' ' + (many || one + 's'); }
  /* how many comments stand here; else, on a page with no places for any, where there are some */
  function count(){
    var fam = window.siteDoorFamily ? window.siteDoorFamily() : null;
    if (!document.querySelector(SPOTS)) return fam && !fam.kind && !/^\/proposal(\.html)?\//.test(location.pathname)
      ? 'This page has no places for them yet. <a href="/proposal/' + fam.name + '">Its plain page</a> has one under every part.' : 'There’s nowhere on this page for them yet.';
    if (!said || !said.places) return '';   /* a page's own boxes (/connect-your-ai) are counted by the page */
    if (!said.lines) return document.querySelector('.step-readings,[data-meta]:not([data-build-at])') ? '' : 'Nobody’s said anything yet.';
    var s = plural(said.lines, 'comment') + ' so far' + (said.lines > 1 ? ', on ' + plural(said.parts, 'part') : '') + '.';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function fill(){
    if (!pop) return;
    if (!pop.firstChild) {
      pop.innerHTML = '<button type="button" class="bp-sw" role="switch" aria-describedby="bpSay"><span>Comments on this page</span><i></i></button>' +
        '<p id="bpSay">What people would change about it, part by part, and a place to say what you would.</p>' +
        '<p class="bp-n" role="status"></p><button type="button" class="bp-go"></button><div class="bp-cut" hidden></div><p class="bp-note"></p>';
      pop.querySelector('.bp-sw').addEventListener('click', function(){ hold(function(){ set(!on()); }); });
      pop.querySelector('.bp-go').addEventListener('click', next);
    }
    pop.querySelector('.bp-sw').setAttribute('aria-checked', String(on()));
    var n = pop.querySelector('.bp-n'), c = count(), k = cuts(), go = pop.querySelector('.bp-go'), cut = pop.querySelector('.bp-cut');
    if (n.innerHTML !== c) n.innerHTML = c;
    go.hidden = !on() || !document.querySelector(SPOTS) || !said;
    go.textContent = said && said.lines ? (said.parts > 1 ? 'Go to the next one' : 'Go to it') : 'Go to the nearest box';
    cut.hidden = !k; cut.style.display = k ? '' : 'none';
    if (k) cut.innerHTML = SNIPS + '<div>This page has ' + (k === 1 ? 'a cut' : plural(k, 'cut')) + ' in it.<br><a href="/trifecta">What are the scissors for?</a></div>';
    pop.querySelector('.bp-note').textContent = byPage() ? 'This page opens with them showing, because it asks how each part went for you.' : 'Your choice holds on every page, on this device.';
  }
  /* to the next part that somebody's commented on, below where the reader is, and round to the first; else the nearest box */
  function next(){
    var all = spots(), at = said && said.at || {}, some = all.filter(function(p){ return at[p.getAttribute('data-build-at')]; }), boxes = all.filter(function(p){ return p.hasAttribute('data-build-at'); });
    var L = some.length ? some : boxes.length ? boxes : all, mid = window.innerHeight / 2;
    if (!L.length) return;
    var p = some.length ? L.filter(function(q){ return q.getBoundingClientRect().top > mid + 4; })[0] || L[0]
      : L.slice().sort(function(a, b){ return Math.abs(a.getBoundingClientRect().top - mid) - Math.abs(b.getBoundingClientRect().top - mid); })[0];
    close(false);
    p.scrollIntoView({ block: p.offsetHeight > window.innerHeight * 0.7 ? 'start' : 'center', behavior: STILL ? 'auto' : 'smooth' });
    p.classList.add('bp-here');
    setTimeout(function(){ p.classList.remove('bp-here'); }, 2600);
  }
  /* the button the window stands over: the one in the corner, whose list Builder is a line of, or its own where it stands by itself */
  function face(){ return window.siteCorner ? window.siteCorner.stand(btn) : btn; }
  function place(){
    var r = face().getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, w = Math.min(330, W - 24);
    pop.style.width = w + 'px';
    pop.style.left = Math.round(Math.max(12, Math.min(r.left, W - w - 12))) + 'px';
    pop.style.bottom = Math.round(H - r.top + 10) + 'px';
  }
  function close(back){
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    if (btn) { btn.setAttribute('aria-expanded', 'false'); if (back) face().focus(); }
  }
  function open(){
    if (!btn || btn.hidden) return;
    style();
    if (!pop) {
      pop = document.createElement('div');
      pop.className = 'aid-buildpop';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Builder');
      pop.hidden = true;
      document.body.appendChild(pop);
      document.addEventListener('click', function(e){ if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close(false); }, true);
      document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !pop.hidden) close(true); });
      window.addEventListener('resize', function(){ if (!pop.hidden) place(); });
    }
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    fill(); place();
    pop.querySelector('.bp-sw').focus({ preventScroll: true });
    var mine = ++asked;
    if (window.siteBuild && window.siteBuild.said) window.siteBuild.said().then(function(s){ if (mine === asked && s) { said = s; if (!pop.hidden) { fill(); place(); } } }, function(){});
  }
  window.siteBuilder = { on: on, set: set, toggle: function(){ set(!on()); }, offered: offered, open: open, rung: RUNG };
  /* the switch, made once for the corner; it stands after Value in the corner's list (theme.js, THE CORNER) */
  window.siteBuilderPill = function(){
    if (btn || h.getAttribute('data-builder-switch') === 'off' || (document.body && document.body.getAttribute('data-builder-switch') === 'off')) return btn;
    style();
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'aid-build';
    btn.innerHTML = ICON + '<span class="aid-name">Builder</span><span class="aid-how"></span>';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function(){ if (pop && !pop.hidden) close(true); else open(); });
    paint();
    return btn;
  };
  /* another tab turned it, or read a new rung: follow */
  window.addEventListener('storage', function(e){
    if (e.key === PLEX) rung = rungOf(e.newValue);
    else if (e.key !== KEY) return;
    h.setAttribute('data-builder', on() ? 'on' : 'off');
    paint();
    tell();
  });
  /* the engine has read this person's rung: the switch comes or goes with it, and the layer with the switch */
  window.addEventListener('site:engine', function(e){
    var r = e && e.detail;
    if (!r || typeof r.plex !== 'number') return;
    var had = offered(), was = on();
    rung = Math.floor(r.plex);
    if (had === offered() && was === on()) return;
    h.setAttribute('data-builder', on() ? 'on' : 'off');
    paint();
    tell();
  });
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * BUILDER'S PLACES — the second of a page's two layers, laid by the kit (lane two-layers.1, 12 December 2026, at
 * David's word: 'the primary response … the main inline entry points of text. Then we've got the build mirror, which
 * is the extra layer that is hidden underneath, that is only visible when the build button enables it, so the user
 * can make comments about the actual page. It's not really about the content, it's about the page. And those are
 * the 2.'; ways:proposal 1.113 and 1.118).
 *
 * The first layer is the page's own: ONE text entry a step (a decision's card, the step's own field, or one comment
 * box), said at the step's own address or its decision's 8, and shown to every reader. This is the second: under the
 * page's opening and under every section[data-step], one place for what should change ON THE PAGE, its title, its
 * words, its picture, its question, its order, shown only while Builder is on, and only from plex 2, the switch's own
 * rung. Its lines are said into the reader's own mirror of the family, <name>:<handle>, at the 9 beneath the part's
 * address (9 for the page as a whole; 1.9, 1.19, 1.119 … for the steps), never at the part itself, where the first
 * layer's line stands: so a comment on the page never replaces a reader's answer or comment on the content, and
 * whoever makes the page reads every comment on it in one read of the family's mirrors, at the 9s.
 *
 * The page builds none of it: it names its family on <html> (data-proposal or data-family) and marks each step
 * section[data-step] with its title data-part="title", as 1.118 already asks; each step's place stands just after it (or
 * inside it, as its last part, where the steps' parent is a grid or a row), so a sticky picture never covers it, and a page keeps its
 * alternation where it counts its steps by :nth-of-type, never :nth-child. A page may set a place where it wants
 * one, an empty element marked data-build-part="<the part's address>" ('_' for the page as a whole), and
 * data-build-kit="off" on <html> or <body> stands the kit aside (the plain page, /proposal/<name>, draws its own at
 * the same 9s). window.siteBuild: nine(address), the address a comment on that part is said at; refresh().
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  var h = document.documentElement, RUNG = (window.siteBuilder && window.siteBuilder.rung) || 2, NUMBERS = 3, PLEX = 'site:plex', WHO = 'render:who';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
  var rung = 0, MIRRORS = {}, reading = null, voiceLoading = null, styled = false;
  try { rung = parseInt(localStorage.getItem(PLEX), 10) || 0; } catch(e){}

  function get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function put(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
  function del(k){ try { localStorage.removeItem(k); } catch(e){} }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clean(v){ return (window.cleanHandle ? window.cleanHandle(v) : String(v || '').replace(/[^A-Za-z0-9_\s-]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 32); }
  function me(){ return clean(get(WHO) || ''); }
  function stoodDown(){ return h.getAttribute('data-build-kit') === 'off' || (document.body && document.body.getAttribute('data-build-kit') === 'off') ||
    h.getAttribute('data-builder-switch') === 'off' || (document.body && document.body.getAttribute('data-builder-switch') === 'off'); }
  function fam(){ var f = window.siteDoorFamily ? window.siteDoorFamily() : null; return f && f.name ? f.name : ''; }
  function builderOn(){ return window.siteBuilder ? window.siteBuilder.on() : h.getAttribute('data-builder') === 'on'; }
  function rungOK(){ return rung >= RUNG; }
  /* the address a comment on a part is said at: the 9 beneath it, the page as a whole at the root's 9 */
  function nine(at){ at = String(at == null ? '' : at).trim(); if (!at || at === '_') return '9'; return at.indexOf('.') < 0 ? at + '.9' : at + '9'; }
  function addressOK(at){ return at === '_' || /^[1-9][0-9]*(\.[0-9]+)?$/.test(at); }
  function nodeAt(b, addr){ var n = b, ds = String(addr).replace('.', '').split(''); for (var i = 0; i < ds.length; i++){ if (!n || typeof n !== 'object') return undefined; n = n[ds[i]]; } return n; }
  function voiceOf(n){ while (n && typeof n === 'object'){ if (!('_' in n)) return ''; n = n._; } return typeof n === 'string' ? n.trim() : ''; }
  function textOf(n){ var t = typeof n === 'string' ? n.trim() : voiceOf(n); return /^(gray|grain|colour|letter|self):/i.test(t) || /^[A-Za-z0-9+\/=_-]{80,}$/.test(t) ? '' : t; }   /* a sealed line, never shown as words */
  function buttonShown(){ return !!(window.beachVoice && window.beachVoice.button && window.beachVoice.button.shown && window.beachVoice.button.shown()); }

  var CSS =
    'html:not(.sb-rung) .site-build{display:none!important}html:not(.sb-numbers) .site-build .sb-at{display:none}' +
    '.site-build{box-sizing:border-box;grid-column:1/-1;max-width:100%;margin:16px 0 8px;padding:12px 14px;' +
      'border:1.5px dashed rgba(128,128,128,.6);border-radius:10px;background:rgba(128,128,128,.07);font-size:15px;line-height:1.45;text-align:left;overflow-wrap:anywhere}' +
    '.site-build.sb-in{order:99;flex:1 1 100%}' +
    /* between bands that run from edge to edge, a place keeps in from the edges as the page's own words do */
    '.site-build.sb-bleed{width:min(920px,calc(100% - 28px));margin-left:auto;margin-right:auto}' +
    '.site-build .sb-h{margin:0 0 6px;font-size:14px;font-weight:600;line-height:1.4}' +
    '.site-build .sb-tag{display:inline-block;margin-right:7px;padding:0 7px;border:1px solid currentColor;border-radius:999px;' +
      'font:700 10.5px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.09em;text-transform:uppercase;vertical-align:1px}' +
    '.site-build .sb-at{margin-left:7px;font:400 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;opacity:.7}' +
    '.site-build .sb-lines{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:4px}' +
    '.site-build .sb-lines b{margin-right:6px}' +
    '.site-build .sb-none{margin:0 0 8px;font-size:14px;opacity:.75}' +
    '.site-build summary{cursor:pointer;font-weight:600}' +
    '.site-build textarea{display:block;box-sizing:border-box;width:100%;min-height:80px;margin:8px 0 6px;padding:8px 10px;font:inherit;font-size:16px;color:inherit;' +
      'background:rgba(128,128,128,.05);border:1px solid rgba(128,128,128,.6);border-radius:8px;resize:vertical}' +
    '.site-build .sb-as{margin:0 0 8px;font-size:14px}' +
    '.site-build .sb-as input{box-sizing:border-box;max-width:100%;margin-left:6px;padding:5px 8px;font:inherit;font-size:16px;color:inherit;background:transparent;border:1px solid rgba(128,128,128,.6);border-radius:6px}' +
    '.site-build button{font:inherit;font-size:14px;font-weight:600;line-height:1;padding:9px 15px;border:1px solid currentColor;border-radius:999px;background:none;color:inherit;cursor:pointer}' +
    '.site-build button.sb-link{padding:0;border:0;border-radius:0;font-weight:400;text-decoration:underline;text-underline-offset:3px}' +
    '.site-build button[disabled]{opacity:.55;cursor:default}' +
    '.site-build .sb-hint{margin-left:8px;font-size:14px}' +
    '.site-build .sb-hint.err{color:#b3261e}' +
    'html[data-theme="dark"] .site-build .sb-hint.err{color:#ff8a7a}' +
    '@media print{.site-build{display:none}}';
  function style(){
    if (styled || !document.head) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* the parts: the page as a whole, then each step, each a place of the page's own or one the kit lays */
  function lay(){
    if (stoodDown() || !fam() || !rungOK()) return [];
    style();
    /* each address once, at the first step drawn on the page: a page that also lists its steps somewhere folded away (a
       set-up's summary in a closed drop-down, a hidden copy) keeps its places with the steps a reader meets */
    function drawn(s){ return s.getClientRects().length > 0 && !(s.parentElement && s.parentElement.closest('details:not([open])')); }
    var byAt = {}, order = [];
    Array.prototype.forEach.call(document.querySelectorAll('section[data-step]'), function(s){
      var at = String(s.getAttribute('data-step') || '').trim();
      if (!addressOK(at)) return;
      if (!(at in byAt)) { byAt[at] = s; order.push(at); }
      else if (drawn(s) && !drawn(byAt[at])) byAt[at] = s;
    });
    var steps = order.map(function(at){ return byAt[at]; });
    var lead = steps.filter(drawn)[0] || steps[0];
    function has(at){ return !!document.querySelector('[data-build-part="' + at + '"]'); }
    /* a parent that places its children itself (a grid, a row) would put an added child in a cell of its own choosing */
    function placing(el){ var cs = el && el.nodeType === 1 ? getComputedStyle(el) : null; return !!cs && (cs.display.indexOf('grid') >= 0 || (cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('row') === 0)); }
    if (steps.length && !has('_')) {
      var top = document.createElement('div'), first = lead, fp = first.parentNode;
      top.setAttribute('data-build-part', '_');
      var anchor = placing(fp) && fp !== document.body && fp.parentNode && fp.parentNode !== h ? fp : first;
      anchor.parentNode.insertBefore(top, anchor);
    }
    /* just after its step, where a sticky picture inside the step can never cover it; inside the step, as its last part,
       where the steps' parent places its children itself (a grid, a row), so a place never lands in a cell of its own */
    steps.forEach(function(sec){
      var at = String(sec.getAttribute('data-step')).trim();
      if (has(at)) return;
      var d = document.createElement('div'), par = sec.parentNode;
      d.setAttribute('data-build-part', at);
      if (placing(par)) { d.className = 'sb-in'; sec.appendChild(d); }
      else par.insertBefore(d, sec.nextSibling);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-build-part]:not(.sb-in)'), function(d){
      var p = d.parentElement, cs = p && getComputedStyle(p), w = p ? p.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : 0;
      if (w) d.classList.toggle('sb-bleed', w > window.innerWidth - 16);
    });
    var places = Array.prototype.slice.call(document.querySelectorAll('[data-build-part]')).filter(function(p){ return addressOK(String(p.getAttribute('data-build-part')).trim()); });
    places.forEach(build);
    return places;
  }
  function titleOf(at){
    if (at === '_') return 'The page as a whole: its title, its opening, its picture';
    var sec = document.querySelector('section[data-step="' + at + '"]'), t = sec && sec.querySelector('[data-part="title"]');
    var s = t ? String(t.textContent || '').replace(/\s+/g, ' ').trim() : '';
    return 'This step' + (s ? ': ‘' + (s.length > 70 ? s.slice(0, 69) + '…' : s) + '’' : '');
  }
  /* a place made once, so a paint never takes away a box someone is typing in */
  function build(place){
    if (place.__sb) return;
    var at = String(place.getAttribute('data-build-part')).trim(), at9 = nine(at);
    place.classList.add('site-build');
    place.setAttribute('data-meta', '');
    place.setAttribute('data-build-at', at9);
    place.innerHTML = '<p class="sb-h"><span class="sb-tag">Builder</span>' + esc(titleOf(at)) + '<span class="sb-at">' + esc(at9) + '</span></p>' +
      '<div class="sb-said"></div>' +
      '<details class="sb-add"><summary>Say what should change here</summary>' +
        '<textarea maxlength="900" placeholder="What should change on this part of the page: its title, its words, its picture, its question, its order" aria-label="What should change on this part of the page"></textarea>' +
        '<p class="sb-as"></p><button type="button" class="sb-send">Say it</button><span class="sb-hint" role="status"></span></details>';
    var box = place.querySelector('textarea'), send = place.querySelector('.sb-send'), hint = place.querySelector('.sb-hint');
    var clear = window.keepDraft ? window.keepDraft(box, fam() + ':build:' + at9) : function(){};
    if (window.dictate) window.dictate(box);
    function say(cls, t){ hint.className = 'sb-hint' + (cls ? ' ' + cls : ''); hint.textContent = t || ''; }
    send.addEventListener('click', function(){
      var line = box.value.trim().replace(/\s+/g, ' ');
      if (!line) { say('err', 'Write what should change first.'); box.focus(); return; }
      var typed = place.querySelector('.sb-as input'), who = me() || (typed ? clean(typed.value) : '');
      if (!who && !buttonShown()) { say('err', 'Give your name on the beach first.'); if (typed) typed.focus(); return; }
      send.disabled = true; say('', 'Saying it on the beach…');
      voice().then(function(v){ return v.say({ field: fam(), at: at9, text: line, name: who || undefined }); }).then(function(r){
        if (!r || !r.ok) {
          var code = r && r.code;
          say(r && r.quiet ? '' : 'err', r && r.quiet ? '' : (code === 'lock_required' || code === 'handle_bound' || (r && r.status === 403)) ?
            'That name’s words are kept under another key. If it’s yours, try again with the key you used before.' : 'Not said: ' + ((r && r.error) || 'the beach did not answer') + '.');
          return;
        }
        var n = clean(r.name || who); if (n) put(WHO, n);
        clear(); box.value = line; place.setAttribute('data-filled', line);
        say('ok', 'Said. It stands in your own mirror on the beach' + (rung >= NUMBERS ? ', at ' + at9 : '') + '.');
        return fill();
      }, function(e){ say('err', 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e)); }).then(function(){ send.disabled = false; });
    });
    place.__sb = true;
  }
  function voice(){
    if (window.beachVoice) return Promise.resolve(window.beachVoice);
    if (!voiceLoading) voiceLoading = new Promise(function(ok, no){
      var s = document.createElement('script');
      s.src = VOICE; s.async = true;
      s.onload = function(){ window.beachVoice ? ok(window.beachVoice) : no(new Error('the beach’s voice did not load')); };
      s.onerror = function(){ voiceLoading = null; no(new Error('the beach’s voice did not load')); };
      (document.head || document.documentElement).appendChild(s);
    });
    return voiceLoading;
  }
  /* everyone's mirrors once for the crowd (/api/mirrors), the reader's own read fresh beside them */
  function read(){
    var f = fam(), who = me();
    if (!f) return Promise.resolve();
    return fetch('/api/mirrors?family=' + encodeURIComponent(f), { headers: { Accept: 'application/json' } })
      .then(function(r){ return r.ok ? r.json() : null; }, function(){ return null; })
      .then(function(d){
        var got = (d && d.mirrors) || {};
        if (!who) return got;
        return fetch(BEACH + '?block=' + encodeURIComponent(f + ':' + who), { headers: { Accept: 'application/json' }, cache: 'no-store' })
          .then(function(r){ return r.ok ? r.json() : null; }, function(){ return null; })
          .then(function(own){ if (own && typeof own === 'object') got[who] = own; return got; });
      })
      .then(function(got){ MIRRORS = got || {}; });
  }
  function linesAt(at9){
    var out = [], who = me();
    Object.keys(MIRRORS).forEach(function(k){ var t = textOf(nodeAt(MIRRORS[k], at9)); if (t) out.push({ who: k, line: t }); });
    return out.sort(function(a, b){ return (b.who === who) - (a.who === who) || a.who.localeCompare(b.who); });
  }
  function paint(){
    var who = me(), btn = buttonShown();
    Array.prototype.forEach.call(document.querySelectorAll('.site-build[data-build-at]'), function(place){
      var at9 = place.getAttribute('data-build-at'), lines = linesAt(at9), own = who ? lines.filter(function(l){ return l.who === who; })[0] : null;
      place.querySelector('.sb-said').innerHTML = lines.length ? '<ul class="sb-lines">' + lines.map(function(l){
        return '<li' + (l.who === who ? ' class="mine"' : '') + '><b>' + esc(l.who) + '</b>' + esc(l.line) + '</li>';
      }).join('') + '</ul>' : '<p class="sb-none">Nothing said about this part of the page yet.</p>';
      place.querySelector('summary').textContent = own ? 'Change what you said here' : 'Say what should change here';
      place.querySelector('.sb-send').textContent = own ? 'Change it' : 'Say it';
      var box = place.querySelector('textarea');
      if (own && !box.value && !place.hasAttribute('data-filled')) { box.value = own.line; place.setAttribute('data-filled', own.line); }
      var as = place.querySelector('.sb-as');
      if (btn) as.textContent = 'Saying it through your beach button.';
      else if (who) {
        as.innerHTML = 'As <b>' + esc(who) + '</b> · <button type="button" class="sb-link">not you?</button>';
        as.querySelector('.sb-link').onclick = function(){
          del(WHO);
          Array.prototype.forEach.call(document.querySelectorAll('.site-build[data-filled]'), function(p){
            var b = p.querySelector('textarea'); if (b && b.value === p.getAttribute('data-filled')) b.value = '';
            p.removeAttribute('data-filled');
          });
          paint();
        };
      } else if (!as.querySelector('input')) as.innerHTML = '<label>Your name on the beach<input class="sb-me" autocomplete="username" spellcheck="false" autocapitalize="off" maxlength="32" placeholder="your handle"></label>';
    });
  }
  function fill(){
    if (!lay().length) return Promise.resolve();
    paint();
    if (!reading) reading = read().then(paint, paint).then(function(){ reading = null; });
    return reading;
  }
  /* a page that draws its steps once it has read the beach gets its places when they come: watched only where the layer
     can stand, and acted on only when a step stands without its place, so laying a place never wakes it again and a
     page that ticks (a clock, a feed) costs one query a tick, never a read of the beach */
  function missing(){
    var steps = document.querySelectorAll('section[data-step]');
    if (steps.length && !document.querySelector('[data-build-part="_"]')) return true;
    for (var i = 0; i < steps.length; i++){
      var at = String(steps[i].getAttribute('data-step') || '').trim();
      if (addressOK(at) && !document.querySelector('[data-build-part="' + at + '"]')) return true;
    }
    return false;
  }
  var watcher = null, waiting = 0;
  function watch(){
    if (watcher || !window.MutationObserver || !document.body || stoodDown() || !fam()) return;
    watcher = new MutationObserver(function(){
      if (waiting) return;
      waiting = setTimeout(function(){
        waiting = 0;
        if (rungOK() && missing()) { lay(); if (builderOn()) fill(); }
      }, 400);
    });
    watcher.observe(document.body, { childList: true, subtree: true });
  }
  function marks(){ h.classList.toggle('sb-rung', rungOK()); h.classList.toggle('sb-numbers', rung >= NUMBERS); }
  function rungSeen(n){
    rung = n;
    marks();
    if (rungOK()) { lay(); watch(); if (builderOn()) fill(); }
  }
  marks();
  function start(){ if (rungOK()) { lay(); watch(); if (builderOn()) fill(); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('site:builder', function(e){ if (e && e.detail && e.detail.on) fill(); });
  window.addEventListener('site:engine', function(e){ var r = e && e.detail; if (r && typeof r.plex === 'number') rungSeen(Math.floor(r.plex)); });
  window.addEventListener('storage', function(e){ if (e.key === PLEX) rungSeen(parseInt(e.newValue, 10) || 0); });
  /* how many comments stand on the page, whether they show or not: for the pen's window */
  function said(){
    lay();
    return read().then(function(){
      var seen = {}, at = {}, n = 0, parts = 0;
      Array.prototype.forEach.call(document.querySelectorAll('[data-meta][data-build-at]'), function(p){
        var at9 = p.getAttribute('data-build-at'), also = p.getAttribute('data-also-at');
        if (seen[at9]) return;
        seen[at9] = 1;
        var k = linesAt(at9).length + (also ? linesAt(also).length : 0);
        if (k) { n += k; parts++; at[at9] = k; }
      });
      return { lines: n, parts: parts, at: at, places: Object.keys(seen).length };
    });
  }
  window.siteBuild = { nine: nine, refresh: fill, said: said };
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * WITH YOUR AI — the door every page a person is handed carries (spine:o-page-unit
 * 1.1; David's GO at 1.18, 15 November 2026; thread:41).
 *
 * A page that is the face of one family carries one button, 'with your AI', in the
 * same place on every page: the bottom left, the beach button's corner being the
 * bottom right. A tap fetches /door.js (never before), which opens a sheet over the
 * page: how to add the beach to one's AI, a first message written for this page and
 * the place the reader has reached, and /connect for the rest.
 *
 * It stood in the corner itself until 30 December 2026, and is a line under the corner's one button now, with Talk, Share,
 * Value, Builder at its rung, the plex and, where no ◐ has them, the words (THE CORNER, below).
 *
 * The page says which family it is, as it already does: data-proposal, data-meeting
 * or data-schematic on its <html> (data-family for any other), or its address
 * (/proposal/<name>, /schematic/<name>, /met/<name>). A page with its own door
 * (window.openDoor) keeps it and this stands aside, so no page shows two, though since
 * 19 November 2026 no page keeps one (David: 'use the shared door') and smoke-door fails
 * a page that does; never in a frame; never where the html or the body says
 * data-ai-door="off". Any element marked data-ai-door opens the same door, so a page can
 * set it in its own header, and the corner's line then stands aside, as the eight pages
 * that kept doors of their own now do.
 * (Not data-door: five pages already use that word for doors of their own.)
 * ───────────────────────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  function slug(v){ return String(v || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); }
  function familyOf(){
    var h = document.documentElement, p = location.pathname, m, q;
    try { q = new URLSearchParams(location.search); } catch(e){ q = { get: function(){ return null; } }; }
    var fam = null;
    if (h.getAttribute('data-family')) fam = { name: slug(h.getAttribute('data-family')) };
    else if (h.getAttribute('data-proposal')) fam = { name: slug(h.getAttribute('data-proposal')) };
    else if (h.getAttribute('data-meeting')) fam = { name: slug(h.getAttribute('data-meeting')), kind: 'meeting' };
    else if (h.getAttribute('data-schematic')) fam = { name: slug(h.getAttribute('data-schematic')).replace(/-schematic$/, '') + '-schematic', kind: 'schematic' };
    else if ((m = /^\/proposal(?:\.html)?(?:\/([A-Za-z0-9-]+))?\/?$/.exec(p)) && (m[1] || q.get('p'))) fam = { name: slug(m[1] || q.get('p')) };
    else if ((m = /^\/schematic(?:\.html)?(?:\/([A-Za-z0-9-]+))?\/?$/.exec(p)) && (m[1] || q.get('s'))) fam = { name: slug(m[1] || q.get('s')).replace(/-schematic$/, '') + '-schematic', kind: 'schematic' };
    else if ((m = /^\/met(?:\.html)?(?:\/([^\/?#]+))?\/?$/.exec(p)) && (m[1] || q.get('f'))) {
      var n = ''; try { n = decodeURIComponent(m[1] || ''); } catch(e){}
      fam = { name: slug(n || q.get('f')), kind: 'meeting' };
    }
    /* a document or a recipe drawn plainly at /walk/<name>; never /walk/<family>/<handle>, a hand's own */
    else if ((m = /^\/walk\/([A-Za-z0-9-]+)\/?$/.exec(p))) fam = { name: slug(m[1]) };
    return fam && fam.name && fam.name !== '-schematic' ? fam : null;
  }
  window.siteDoorFamily = familyOf;

  var loading = null;
  function load(){
    if (window.siteDoor) return Promise.resolve(window.siteDoor);
    if (!loading) loading = new Promise(function(ok, no){
      var s = document.createElement('script');
      s.src = '/door.js';
      s.onload = function(){ window.siteDoor ? ok(window.siteDoor) : no(new Error('the door did not load')); };
      s.onerror = function(){ loading = null; no(new Error('the door did not load')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  /* the page's own door where it has one; else this one; /connect if neither loads */
  window.siteDoorOpen = function(from, opts){
    if (typeof window.openDoor === 'function') return window.openDoor(from);
    load().then(function(d){
      var o = opts || {}; o.from = from || o.from;
      d.open(o);
    }, function(){ location.href = '/connect'; });
  };

  /* every rule here opens at :root, so that a page's own rules for its buttons and links (button:hover, a:hover) never win */
  var AWAY = ':is(html.aid-open,html.share,body.share,body:has(dialog[open]),body:has(.pop-back:not([hidden]):not(.hidden)),body:has(.sheet-back:not([hidden]):not(.hidden))) ';
  var CSS =
    /* the one button that stands in the corner, or an act that stands there by itself */
    ':root .aid-more,:root .aid-alone{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:45;' +
      'display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;width:auto;min-width:0;max-width:none;height:auto;min-height:40px;margin:0;padding:8px 16px 8px 13px;border-radius:999px;' +
      'border:1px solid rgba(91,63,207,.42);background:#fbfaf7;color:#3d2a96;' +
      'font:600 14px/1.1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.01em;text-transform:none;text-decoration:none;white-space:nowrap;' +
      'box-shadow:0 4px 18px rgba(20,10,60,.18);cursor:pointer;-webkit-tap-highlight-color:transparent;' +
      'transition:opacity .2s ease,transform .2s ease}' +
    ':root .aid-more:hover,:root .aid-more[aria-expanded="true"],:root .aid-alone:hover{border-color:#5b3fcf;background:#fbfaf7;color:#3d2a96}' +
    ':root[data-theme="dark"] .aid-more,:root[data-theme="dark"] .aid-alone{background:#201d29;color:#cdbfff;border-color:rgba(171,152,255,.5);box-shadow:0 4px 18px rgba(0,0,0,.45)}' +
    ':root[data-theme="dark"] .aid-more:hover,:root[data-theme="dark"] .aid-more[aria-expanded="true"],:root[data-theme="dark"] .aid-alone:hover{border-color:#ab98ff}' +
    ':root .aid-more:focus-visible,:root .aid-alone:focus-visible{outline:2px solid #5b3fcf;outline-offset:3px}' +
    ':root[data-theme="dark"] .aid-more:focus-visible,:root[data-theme="dark"] .aid-alone:focus-visible{outline-color:#ab98ff}' +
    '.aid-more svg,.aid-alone svg{display:block;width:18px;height:18px;flex:none}.aid-alone .aid-how{display:none}' +
    '.aid-more>span{display:block;max-width:min(52vw,240px);overflow:hidden;text-overflow:ellipsis;line-height:1.35}' +
    /* with no word on it, a round one with the plex alone */
    ':root .aid-more.aid-bare{width:40px;height:40px;padding:0}.aid-more.aid-bare svg{width:22px;height:22px}' +
    '.aid-more.aid-away,.aid-alone.aid-away{opacity:0;pointer-events:none;transform:translateY(10px)}' +
    '.aid-alone[hidden]{display:none!important}' +
    /* what it opens: a line for each thing, its name at the left and how it stands at the right */
    ':root .aid-list{position:fixed;z-index:46;box-sizing:border-box;display:flex;flex-direction:column;gap:2px;width:max-content;min-width:232px;max-width:calc(100vw - 24px);margin:0;padding:6px;overflow:auto;overscroll-behavior:contain;' +
      'border:1px solid rgba(91,63,207,.32);border-radius:16px;background:#fbfaf7;color:#1d1a24;box-shadow:0 10px 34px rgba(20,10,60,.22)}' +
    ':root .aid-list[hidden]{display:none}' +
    ':root .aid-act{display:flex;align-items:center;justify-content:flex-start;gap:13px;box-sizing:border-box;flex:none;width:100%;min-width:0;max-width:none;height:auto;min-height:46px;margin:0;padding:8px 14px 8px 12px;' +
      'border:0;border-radius:11px;background:none;box-shadow:none;color:#1d1a24;' +
      'font:600 15.5px/1.2 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:normal;text-transform:none;text-align:left;text-decoration:none;white-space:nowrap;' +
      'cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    ':root .aid-act:visited{color:#1d1a24}:root .aid-act:hover{background:rgba(91,63,207,.1);color:#1d1a24}' +
    ':root .aid-act[hidden]{display:none}' +
    ':root .aid-act:focus-visible{outline:2px solid #5b3fcf;outline-offset:-2px}' +
    '.aid-act svg{display:block;width:21px;height:21px;flex:none;color:#5b3fcf}' +
    '.aid-act .aid-name{flex:1 1 auto}.aid-act .aid-how{flex:none;padding-left:14px;font-size:13.5px;font-weight:500;color:#625c70;font-variant-numeric:tabular-nums}' +
    '.aid-act.given .aid-how,.aid-act[data-on="1"] .aid-how{font-weight:700;color:#3d2a96}' +
    /* the last line, the word on the button: a setting and not an act, so set apart and said more quietly */
    ':root .aid-term{margin-top:11px;font-size:14px;font-weight:500;color:#625c70}:root .aid-term:hover{color:#1d1a24}.aid-term svg{color:inherit}' +
    '.aid-term::before{content:"";position:absolute;left:12px;right:12px;top:-6px;border-top:1px solid rgba(91,63,207,.22)}.aid-term{position:relative}' +
    '.aid-term .aid-how{box-sizing:border-box;max-width:min(42vw,220px);overflow:hidden;text-overflow:ellipsis;text-align:right;font-weight:700;color:#3d2a96}' +
    ':root[data-theme="dark"] .aid-list{background:#201d29;color:#ece8f6;border-color:rgba(171,152,255,.35);box-shadow:0 10px 34px rgba(0,0,0,.5)}' +
    ':root[data-theme="dark"] .aid-act,:root[data-theme="dark"] .aid-act:visited{color:#ece8f6}:root[data-theme="dark"] .aid-act:hover{background:rgba(171,152,255,.16);color:#ece8f6}' +
    ':root[data-theme="dark"] .aid-act:focus-visible{outline-color:#ab98ff}' +
    'html[data-theme="dark"] .aid-act svg{color:#ab98ff}html[data-theme="dark"] .aid-act .aid-how{color:#b9b3c7}' +
    'html[data-theme="dark"] .aid-act.given .aid-how,html[data-theme="dark"] .aid-act[data-on="1"] .aid-how{color:#cdbfff}' +
    ':root[data-theme="dark"] .aid-term{color:#b9b3c7}:root[data-theme="dark"] .aid-term:hover{color:#ece8f6}html[data-theme="dark"] .aid-term svg{color:inherit}html[data-theme="dark"] .aid-term .aid-how{color:#cdbfff}html[data-theme="dark"] .aid-term::before{border-color:rgba(171,152,255,.3)}' +
    /* it steps aside for a sheet, a dialog or the door, and for a page's own share picture */
    AWAY + '.aid-more,' + AWAY + '.aid-alone,' + AWAY + '.aid-list{display:none!important}' +
    '@media (prefers-reduced-motion:reduce){.aid-more,.aid-alone{transition:none!important}}' +
    '.aid-passed{box-sizing:border-box;max-width:72rem;margin:22px auto;padding:14px 18px;border:1px solid rgba(91,63,207,.28);border-radius:14px;' +
      'font:14px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:inherit;overflow-wrap:anywhere}' +
    '.aid-passed h3{margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;opacity:.75}' +
    '.aid-passed ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}' +
    '.aid-passed .n{display:block;font-size:12.5px;opacity:.7}' +
    '.aid-passed .more{margin:8px 0 0;font-size:12.5px;opacity:.7}' +
    '.aid-passed a{color:inherit;text-decoration:underline;text-underline-offset:3px}' +
    'html[data-theme="dark"] .aid-passed{border-color:rgba(171,152,255,.35)}' +
    /* the plex's small window, over the corner */
    '.aid-plexpop{position:fixed;z-index:46;box-sizing:border-box;margin:0;padding:14px 16px 12px;border-radius:14px;' +
      'border:1px solid rgba(91,63,207,.32);background:#fbfaf7;color:#1d1a24;box-shadow:0 10px 34px rgba(20,10,60,.22);' +
      'font:14px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}' +
    '.aid-plexpop[hidden]{display:none}' +
    '.aid-plexpop .pp-h{margin:0 0 4px;font-weight:700;color:#3d2a96}' +
    '.aid-plexpop .pp-say{margin:0 0 12px}' +
    '.aid-plexpop .pp-go{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}' +
    '.aid-plexpop .pp-go a{display:inline-flex;align-items:center;min-height:38px;padding:0 15px;border-radius:999px;border:1px solid #5b3fcf;background:#5b3fcf;color:#fff;text-decoration:none;font-weight:600}' +
    '.aid-plexpop .pp-go a+a{background:transparent;color:#3d2a96;border-color:rgba(91,63,207,.42)}' +
    '.aid-plexpop .pp-go a:focus-visible,.aid-plexpop .pp-view button:focus-visible{outline:2px solid #5b3fcf;outline-offset:2px}' +
    '.aid-plexpop .pp-view{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
    '.aid-plexpop .pp-view span{margin-right:4px;font-weight:600;font-size:13px;opacity:.8}' +
    '.aid-plexpop .pp-view button{min-height:34px;padding:0 11px;border-radius:999px;border:1px solid rgba(91,63,207,.42);background:transparent;color:#3d2a96;font:inherit;font-size:13px;font-weight:600;cursor:pointer}' +
    '.aid-plexpop .pp-view button[aria-pressed="true"]{background:#3d2a96;color:#fff;border-color:#3d2a96}' +
    '.aid-plexpop .pp-note{margin:8px 0 0;font-size:12px;opacity:.72}' +
    /* a world premiere, from any page (premiere.js, loaded on the press) */
    '.aid-plexpop .pp-rec{margin:0 0 12px}' +
    '.aid-plexpop .pp-rec button{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 15px;border-radius:999px;border:1px solid rgba(91,63,207,.42);background:transparent;color:#3d2a96;font:inherit;font-weight:600;cursor:pointer}' +
    '.aid-plexpop .pp-rec button i{width:10px;height:10px;border-radius:50%;background:#e5484d;display:inline-block}' +
    '.aid-plexpop .pp-rec button:focus-visible{outline:2px solid #5b3fcf;outline-offset:2px}' +
    'html[data-theme="dark"] .aid-plexpop .pp-rec button{color:#d8cfff;border-color:rgba(171,152,255,.45)}' +
    'html[data-theme="dark"] .aid-plexpop{background:#201d29;color:#ece8f6;border-color:rgba(171,152,255,.35);box-shadow:0 10px 34px rgba(0,0,0,.5)}' +
    'html[data-theme="dark"] .aid-plexpop .pp-h{color:#cdbfff}' +
    'html[data-theme="dark"] .aid-plexpop .pp-go a{background:#ab98ff;border-color:#ab98ff;color:#17121f}' +
    'html[data-theme="dark"] .aid-plexpop .pp-go a+a{background:transparent;color:#cdbfff;border-color:rgba(171,152,255,.5)}' +
    'html[data-theme="dark"] .aid-plexpop .pp-view button{color:#cdbfff;border-color:rgba(171,152,255,.5)}' +
    'html[data-theme="dark"] .aid-plexpop .pp-view button[aria-pressed="true"]{background:#cdbfff;color:#17121f;border-color:#cdbfff}' +
    /* the words beside the page's ◐ (THE WORDS BESIDE THE ◐): the page's own look is laid over this as it stands */
    '.aid-wordstool{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;margin:0;padding:7px 13px;' +
      'border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;' +
      'font:600 13px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.01em;white-space:nowrap;' +
      'vertical-align:middle;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .2s ease,color .2s ease}' +
    '.aid-wordstool:focus-visible{outline:2px solid #5b3fcf;outline-offset:3px}' +
    '@media print{.aid-more,.aid-alone,.aid-list,.aid-passed,.aid-plexpop,.aid-wordstool{display:none!important}}';
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M3.5 21h17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="14.6" cy="12.4" r="1.3" fill="currentColor"/></svg>';

  var styled = false;
  function style(){
    if (styled) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  /* a phone's keyboard: the button in the corner steps away while words are being typed, and comes back a moment after. Coming
     back at once they came up under the finger that had just left the box, and took the tap meant for the page's own button */
  function stepAway(b){
    var back = 0;
    function typing(el){ return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(button|submit|checkbox|radio|range|color|file|reset)$/i.test(el.type)) || el.isContentEditable); }
    document.addEventListener('focusin', function(e){ if (window.innerWidth < 700 && typing(e.target)) { clearTimeout(back); b.classList.add('aid-away'); shut(false); } });
    document.addEventListener('focusout', function(){ clearTimeout(back); back = setTimeout(function(){ b.classList.remove('aid-away'); }, 400); });
  }
  /* THE CORNER (30 December 2026, lane talk-pill.1): one button at the bottom left of every page that had the row, and a list
   * over it. David, that afternoon, of a proposal's page on his phone: 'We should have talk, and the person … taps the button,
   * they go to the mirror. And that list of little icons at the bottom the pills seem quite long now, so I don't know if we
   * should be folding that within one button on the left hand side, and the person taps on it, sees different options', and of
   * Talk, 'there should be for every page … I think we have to add that in every page'. He had asked for the one button on 6
   * December, for later: 'We will probably consolidate all these bubble/buttons into one beach-button', and the plex as an
   * icon, 'eg dot for 0, small circle for 1, two same center circles for 2 etc.' (thread:172.1).
   *
   * THE BUTTON wears the plex as that icon, so the rung a person's on still shows at every page's foot, and THE WORD on it is
   * the person's own. For its first hour it was 'More', with Talk a second button beside it; then David: 'Include talk in the
   * list of icons. And let's use another term than "more". How about "do it"? Or let the user decide what term for it, "act"
   * or none, or do-it, or Plex, what they want one of the options to cycle through on the pop up card?', and that night,
   * 'maybe it should show the user handle, eg happyseaurchin?' So it shows the name this device signs with, and says 'Do it'
   * where it knows none, until they choose; and the list's last line goes round the words, their name, Do it, Act, Plex and
   * its rung, and none, one at each tap, the list staying open so that the button is seen to change. Since it's theirs,
   * nothing on a page or in a law calls it by a word: it is 'the button in the corner' (.aid-more in the code).
   *
   * THE WORD FOLLOWS THEM (David: 'I thought we have a way to save page configurations across devices'). It is kept on this
   * device ('site:corner'), and with their settings on the beach at settings:<handle> 9.5 (function:settings 9), through the
   * beach's voice, one write once they've stopped going round, as the light or the dark is at 9.2 and the arcade's look at
   * 9.3; and taken up from there on any device that knows their name. A device that keeps no key for that name keeps the word
   * to itself ('site:corner:here') and takes up nobody else's: a tap on a word never asks a person for their key.
   *
   * THE LIST: Talk, then a line for each thing the row held and in its order, With your AI, Share, Value, Builder at its rung,
   * the plex, and the words where no ◐ has them; at the right of a line, how it stands ('7/10', 'on', 'visiting'). Each is
   * still the element it was, made by its own function below, and a line that opens a small window opens it over the button,
   * which has the focus back when it shuts (window.siteCorner.stand). The list shuts at a tap on a line, or outside it, at
   * Escape, and when the focus leaves it. Where there's one thing and no more (the door, at a community's own door) that one
   * stands there as a button of its own, since there's nothing to fold.
   *
   * TALK is a plain link to the page's own room in the mirror, open to anybody and needing no key (roomOf). Never at a
   * members' door (data-door on <html>), whose talk is on its own beach. A private talk's page has no corner at all.
   * ───────────────────────────────────────────────────────────────────────────── */
  var MORE = null, LIST = null, AGAIN = null, MIRROR = 'https://mirror.onen.ai/?pool=';
  var TALK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 4.5h14.8A1.6 1.6 0 0 1 21 6.1v8.8a1.6 1.6 0 0 1-1.6 1.6h-7.2L7.6 20.4v-3.9h-3A1.6 1.6 0 0 1 3 14.9V6.1a1.6 1.6 0 0 1 1.6-1.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  var TURN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.2 13.2a7.4 7.4 0 1 1-1.9-6.3l2.2 2.1M19.7 4.5v4.6h-4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var WORD_KEY = 'site:corner', WORD_HERE = 'site:corner:here', WORD_AT = '9.5', WORD_ALL = ['name', 'do', 'act', 'plex', 'none'];
  var FACE = null, wordChosen = false, wordT = 0;
  function kv(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} return null; }
  function nameNow(){ var v = kv('render:who') || ''; return window.cleanHandle ? window.cleanHandle(v) : ''; }
  /* the words there are to go round: their name only where this device knows one */
  function wordsNow(){ return nameNow() ? WORD_ALL : WORD_ALL.slice(1); }
  function wordNow(){ var w = kv(WORD_KEY) || wordNow.w, all = wordsNow(); return all.indexOf(w) >= 0 ? w : all[0]; }
  function wordSays(w, n){ return w === 'name' ? nameNow() : w === 'do' ? 'Do it' : w === 'act' ? 'Act' : w === 'plex' ? 'Plex ' + n : ''; }
  /* kept with their settings, where this device keeps their key; asked of the voice once it holds the keys it was given (its
     seal of nothing is a wait and no more), since it asks a person for one it can't find */
  function keepWord(w, wait){
    clearTimeout(wordT);
    wordT = setTimeout(function(){
      var h = nameNow(), K = window.siteKeys;
      if (!h || !K || !window.siteVoice) return;
      K.ready().then(function(){
        if (!K.forName(h)) return;
        return window.siteVoice().then(function(v){
          return Promise.resolve(v.seal ? v.seal('') : null).then(function(){ return v.set(WORD_AT, w); }).then(function(r){ if (r && r.ok && wordNow() === w) kv(WORD_HERE, null); });
        });
      }).catch(function(){});
    }, wait);
  }
  /* what they chose on another device, looked for once a page where the voice has their settings in hand already, else at most
     once in five minutes; a word chosen here and not yet kept there is tried again instead */
  function takeWord(){
    var h = nameNow(), V = window.beachVoice, got, was = '';
    if (!h) return;
    if (kv(WORD_HERE)) return keepWord(wordNow(), 2500);
    if (V && V.setting) got = V.setting(WORD_AT);
    else {
      try { was = sessionStorage.getItem(WORD_KEY) || ''; } catch(e){}
      if (was.slice(14) === h && Date.now() - was.slice(0, 13) < 3e5) return;
      got = fetch('https://beach.happyseaurchin.com/.well-known/pscale-beach?block=' + encodeURIComponent('settings:' + h), { headers: { Accept: 'application/json' } })
        .then(function(r){ return r.ok ? r.json() : null; }).then(function(b){ try { sessionStorage.setItem(WORD_KEY, Date.now() + ' ' + h); } catch(e){} return b && b['9'] && b['9'][WORD_AT.slice(2)]; });
    }
    got.then(function(w){ if (!wordChosen && WORD_ALL.indexOf(w) >= 0 && nameNow() === h && w !== kv(WORD_KEY)){ kv(WORD_KEY, w); if (FACE) FACE(); } }, function(){});
  }
  /* the plex drawn: a dot at 0, then a circle more at each rung, all about one centre */
  function rings(n){
    var R = [[], [4.6], [3.6, 8], [3, 6.4, 9.8], [2.2, 4.9, 7.6, 10.3]][n] || [];
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (R.length ? R.map(function(r){ return '<circle cx="12" cy="12" r="' + r + '" fill="none" stroke="currentColor" stroke-width="' + (n > 3 ? 1.6 : 2) + '"/>'; }).join('') : '<circle cx="12" cy="12" r="4" fill="currentColor"/>') + '</svg>';
  }
  function rungOf(r){ return r && typeof r.plex === 'number' && r.plex > 0 ? Math.min(4, Math.floor(r.plex)) : 0; }
  /* one line of the list: its picture, its name, and how it stands */
  function actHTML(icon, name, how){ return icon + '<span class="aid-name">' + name + '</span><span class="aid-how">' + (how || '') + '</span>'; }
  /* the button a small window opened by el stands over, and gives the focus back to */
  function stand(el){ return LIST && el && LIST.contains(el) ? MORE : el; }
  function shut(back){
    if (!LIST || LIST.hidden) return;
    LIST.hidden = true; MORE.setAttribute('aria-expanded', 'false');
    if (back) MORE.focus();
  }
  window.siteCorner = { stand: stand, shut: shut };
  function oneButton(acts){
    var a = document.createElement('button'), list = document.createElement('div'), term = document.createElement('button'), n = 0, wide = 0;
    a.type = 'button'; a.className = 'aid-more';
    a.title = 'What you can do with this page';
    a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'aid-list');
    list.id = 'aid-list'; list.className = 'aid-list'; list.hidden = true;
    list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'What you can do with this page');
    term.type = 'button'; term.className = 'aid-act aid-term';
    function face(){
      var says = wordSays(wordNow(), n);
      a.innerHTML = rings(n) + (says ? '<span>' + says + '</span>' : '');
      a.classList.toggle('aid-bare', !says);
      a.setAttribute('data-rung', String(n));
      a.setAttribute('aria-label', (says ? says + ': what' : 'What') + ' you can do with this page' + (/^Plex/.test(says) ? '' : ' (you’re at plex ' + n + ')'));
      term.innerHTML = actHTML(TURN_ICON, 'This button says', says || 'nothing');
      if (wide) term.querySelector('.aid-how').style.minWidth = wide + 'px';
      term.setAttribute('aria-label', 'This button says ' + (says || 'nothing') + '. Tap for the next word');
      term.title = 'Tap to go round the words, on every page';
    }
    /* as wide as the longest of the words, so that the list keeps still as they go round */
    function steady(){
      var how = term.querySelector('.aid-how'), t = how.textContent;
      wide = 0; how.style.minWidth = '';
      wordsNow().forEach(function(x){ how.textContent = wordSays(x, n) || 'nothing'; wide = Math.max(wide, how.offsetWidth); });
      how.textContent = t; how.style.minWidth = wide + 'px';
    }
    FACE = face;
    function rung(r){ n = rungOf(r); face(); }
    rung(window.siteEngine);
    window.addEventListener('site:engine', function(e){ rung(e && e.detail); });
    window.addEventListener('storage', function(e){ if (e.key === WORD_KEY || e.key === 'render:who') face(); });
    term.addEventListener('click', function(){
      var all = wordsNow(), w = all[(all.indexOf(wordNow()) + 1) % all.length];
      wordChosen = true; wordNow.w = w;
      kv(WORD_KEY, w); if (nameNow()) kv(WORD_HERE, '1');
      face(); if (AGAIN) AGAIN(); place();
      keepWord(w, 1200);
    });
    (window.requestIdleCallback || function(f){ setTimeout(f, 900); })(takeWord, { timeout: 3000 });
    function place(){
      var r = a.getBoundingClientRect();
      if (!r.width) return;
      list.style.maxHeight = Math.max(150, Math.round(r.top - 20)) + 'px';
      list.style.bottom = Math.round(window.innerHeight - r.top + 8) + 'px';
      list.style.left = Math.round(Math.max(12, Math.min(r.left, screenWide() - list.offsetWidth - 12))) + 'px';
    }
    a.addEventListener('click', function(){
      if (!list.hidden) return shut(true);
      list.hidden = false; a.setAttribute('aria-expanded', 'true');
      face(); steady(); place();   /* a name may have been given since the page came */
      var first = acts.filter(function(x){ return !x.hidden; })[0];
      if (first) first.focus({ preventScroll: true });
    });
    /* a line's own press comes first, then the list shuts under whatever it opened */
    list.addEventListener('click', function(e){ var l = e.target.closest && e.target.closest('.aid-act'); if (l && l !== term) shut(false); });
    list.addEventListener('focusout', function(e){ var to = e.relatedTarget; if (to && !list.contains(to) && to !== a) shut(false); });
    document.addEventListener('click', function(e){ if (!list.hidden && !list.contains(e.target) && !a.contains(e.target)) shut(false); }, true);
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !list.hidden) shut(true); });
    ['scroll', 'resize'].forEach(function(ev){ window.addEventListener(ev, function(){ if (!list.hidden) requestAnimationFrame(place); }, { passive: true }); });
    acts.forEach(function(x){ x.classList.add('aid-act'); list.appendChild(x); });
    list.appendChild(term);
    document.body.appendChild(a); document.body.appendChild(list);
    MORE = a; LIST = list;
    return a;
  }
  /* THE PAGE'S ROOM: the one the page names (data-room on its <html>); else the family's own, unless the page's own words about
     talking send people only to another family's room, and then that one (a schematic talks in its proposal's). Read again at
     each press, since a page drawn from the beach finds out its room a moment after it opens */
  function roomOf(){
    var said = document.documentElement.getAttribute('data-room'), f = familyOf(), name = f ? f.name : '', own = [];
    if (said) return said;
    [].forEach.call(document.querySelectorAll('a[href*="mirror.onen.ai/?pool="]'), function(l){
      var m = /\?pool=([^&#]+)/.exec(l.getAttribute('href') || '');
      if (m && l !== TALK) own.push({ room: decodeURIComponent(m[1]), talk: !!l.closest('#talk, [id*="talk"]') || /talk in the room/i.test(l.textContent) });
    });
    if (own.some(function(o){ return o.room === name; })) return name;
    own = own.filter(function(o){ return o.talk; });
    return own.length ? own[0].room : name;
  }
  var TALK = null;
  function talkLink(){
    if (TALK || document.documentElement.hasAttribute('data-door') || !roomOf()) return null;
    var a = document.createElement('a');
    function aim(){ a.href = MIRROR + encodeURIComponent(roomOf()); }
    a.className = 'aid-talk';
    a.title = 'Talk about this page: its room, in the mirror, open to anybody';
    a.setAttribute('aria-label', 'Talk about this page: its room, in the mirror, open to anybody');
    a.innerHTML = actHTML(TALK_ICON, 'Talk');
    ['pointerdown', 'focus', 'click'].forEach(function(ev){ a.addEventListener(ev, aim); });
    TALK = a;
    aim();
    return a;
  }
  /* the corner set out: Talk and the acts a page has, folded under the one button where there are two or more of them */
  function corner(acts){
    acts = [talkLink()].concat(acts).filter(Boolean);
    if (!acts.length) return;
    style();
    var b = acts.length > 1 ? oneButton(acts) : acts[0];
    if (b !== MORE){ b.classList.add('aid-alone'); document.body.appendChild(b); }
    AGAIN = keepClear(b);
    stepAway(b);
  }
  function pill(){
    if (document.querySelector('.aid-pill')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'aid-pill';
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', 'With your AI: bring your own AI to this page');
    b.innerHTML = actHTML(ICON, 'With your AI');
    b.addEventListener('click', function(){ window.siteDoorOpen(stand(b)); });
    var s = sharePill();
    corner([b, s, valuePill(), window.siteBuilderPill ? window.siteBuilderPill() : null, plexPill(), wordsPill()]);
    if (s) passedOn();
  }

  /* SHARE, after the door — the share wall (spine:o-page-unit 1.11111111112; David's GO at 1.11111111118, 23 November
   * 2026, lane share-string.1). One link, 'Share', opening the String's box with this page's address already in it
   * (/string?add=), so the page is passed on as a line in the sharer's own string, 'SHARE <the page> — why it caught
   * me', and the link they send is that share's own: its preview says who shared what and why (function:string 1, 5.1),
   * and whoever opens it meets the sharer's card, then the page, one tap on. Nothing is written anywhere but the String
   * and nothing new is kept. The address is the page's own on happyseaurchin.com, whatever host serves it (a preview,
   * a dev server), without the ?via= or ?from= it may have arrived with, since the share is the sharer's, nor the ?still and
   * ?share that draw a page's share picture; the String opens on the host serving this page. It stands after the
   * door in the corner's list. Never at a members' door (data-door on <html>): a member's share goes on their own beach's string,
   * never this one; and never where the html or the body says data-share="off".
   * ───────────────────────────────────────────────────────────────────────────── */
  var SITE = 'https://happyseaurchin.com';
  var SHARE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.8M7.6 8 12 3.6 16.4 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function pageToShare(){
    var q = null;
    try { q = new URLSearchParams(location.search); } catch(e){}
    if (q) ['via', 'from', 'still', 'share'].forEach(function(k){ q.delete(k); });
    var path = location.pathname.replace(/\.html$/, '').replace(/(.)\/+$/, '$1'), rest = q ? q.toString() : '';
    return SITE + path + (rest ? '?' + rest : '');
  }
  window.siteShareUrl = pageToShare;
  function sharePill(){
    var h = document.documentElement, body = document.body;
    if (document.querySelector('.aid-share') || h.hasAttribute('data-door')) return null;
    if (h.getAttribute('data-share') === 'off' || body.getAttribute('data-share') === 'off') return null;
    var a = document.createElement('a');
    a.className = 'aid-share';
    /* whoever came by a card passes that card on, as the second cut of a page and the String's own Pass on do, so that a line
       of people isn't broken at this button (29 December 2026, lane bread.1; function:string 1.5 and 5.4) */
    function aim(){ var c = /[?&]via=(\d{10}\.\d{1,4})(?:&|$)/.exec(location.search); a.href = '/string?add=' + encodeURIComponent(c ? SITE + '/string/' + c[1] : pageToShare()); }
    aim();
    a.title = 'Share this page on the String: a link of your own, with a line of why it caught you';
    a.setAttribute('aria-label', 'Share this page on the String, with a line of why it caught you');
    a.innerHTML = actHTML(SHARE_ICON, 'Share');
    /* the address as it stands when tapped, should the page have moved its own query since it drew */
    a.addEventListener('click', aim);
    return a;
  }
  /* VALUE, just after Share (27 December 2026, lane corner.1; David: 'There should be a 1 to 10 evaluation … Evaluate
   * page 0 to 10 … we have the share at the bottom as one of the buttons, but perhaps we need to have a value button at
   * the bottom as well'; function:proposal 3.1). One number, 0 to 10, for what the page was worth to whoever reads it, said
   * into their own mirror of the family at 9.8; its line says it back, '7/10', once it is given. value.js holds the row
   * and its small window, fetched on the first tap and never before; a page with the row in its own words marks an element
   * data-page-value (cuts.js sets one in the first cut of a page in parts). On every page that is a proposal's face, crafted
   * or plain. Never at a members' door, on a schematic, a meeting or a family's walk, where the page will have no Share, or
   * where the html or the body says data-page-value="off", from the first or once the page finds it out (a family that
   * keeps time has no 9.8). */
  var VALUE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 17.5a8.6 8.6 0 1 1 16.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 15.5l4-5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.7" fill="currentColor"/></svg>';
  var valueLoading = null;
  function loadValue(){
    if (window.siteValue) return Promise.resolve(window.siteValue);
    if (!valueLoading) valueLoading = new Promise(function(ok, no){
      var s = document.createElement('script');
      s.src = '/value.js'; s.async = true;
      s.onload = function(){ window.siteValue ? ok(window.siteValue) : no(new Error('the value row did not load')); };
      s.onerror = function(){ valueLoading = null; no(new Error('the value row did not load')); };
      document.head.appendChild(s);
    });
    return valueLoading;
  }
  function valuePill(){
    var h = document.documentElement, body = document.body, f = familyOf();
    /* a page that will have no Share has asked for a bare corner (a film, a game), so it has no Value either */
    function off(){ return [h, body].some(function(e){ return e.getAttribute('data-page-value') === 'off' || e.getAttribute('data-share') === 'off'; }); }
    if (!f || f.kind || /^\/walk\//.test(location.pathname) || document.querySelector('.aid-value') || h.hasAttribute('data-door') || off()) return null;
    if (document.querySelector('[data-page-value]')) loadValue().then(null, function(){});   /* the page has a row of its own */
    var a = document.createElement('button');
    a.type = 'button';
    a.className = 'aid-value';
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-expanded', 'false');
    /* what this device last gave here, under the name it signs with (value.js keeps it), so the button says it at once */
    function show(){
      var n = '', m = null;
      try { m = /^(.+) ([\d.]+)$/.exec(localStorage.getItem('site:value:' + f.name) || ''); if (m && m[1] === (window.cleanHandle ? window.cleanHandle(localStorage.getItem('render:who')) : localStorage.getItem('render:who'))) n = m[2]; } catch(e){}
      a.innerHTML = actHTML(VALUE_ICON, 'Value', n ? n + '/10' : '0 to 10');
      a.classList.toggle('given', !!n);
      a.setAttribute('aria-label', n ? 'You gave this page ' + n + ' out of 10. Open to change it' : 'Value this page: what was it worth to you, from 0 to 10?');
      a.title = n ? 'You gave this page ' + n + ' out of 10' : 'What was this page worth to you, 0 to 10?';
    }
    a.addEventListener('click', function(){
      loadValue().then(function(v){ v.toggle(a); }, function(){ a.querySelector('.aid-how').textContent = 'not now'; setTimeout(show, 1800); });
    });
    window.addEventListener('site:value', show);
    window.addEventListener('storage', function(e){ if (e.key === 'render:who' || e.key === 'site:value:' + f.name) show(); });
    if (window.MutationObserver) new MutationObserver(function(){ a.hidden = off(); }).observe(h, { attributes: true, attributeFilter: ['data-page-value'] });
    show();
    return a;
  }

  /* THE PLEX, after Builder in the corner's list (plex-framework 8.11; David, 6 December 2026: 'the plex bubble at every
   * page's foot … looks as if it is the right thing to build', then 'the button should say Plex 0, not just a zero/digit.
   * And it should produce a pop-up and brief explanation and options to move to eg Plex proposal or ticket or settings,
   * or perhaps the show/hide words option'; lane plex-pages.1). It says 'Plex <n>', the rung the person has accepted, from
   * the reading the options menu shows (window.siteEngine and its 'site:engine' event, read from plex:<handle>). A tap
   * opens a small pop-up over the corner: the rung in a line of plain words, in the register function:plex 8 gives it;
   * the plex, at /plex; the ticket, at /ticket for the thing this page is about (or the beach); and the first setting,
   * the words, hidden or shown (window.siteWords, THE WORDS; the view's three until 12 December 2026, lane delve.1):
   * it keeps the rung and its ladder, and the rung never decides what a page shows. A bubble of its own at the row's end until
   * 30 December 2026; since then the button there wears it as rings and its line here says it in words (THE CORNER, above;
   * thread:172.1). Never at a members' door (data-door on <html>), or where the html or
   * the body says data-plex="off". */
  var PLEX_SAY = [
    ['visiting', 'You are visiting: read, look around and play. Nothing is asked of you. The plex is how far into the beach you go, one step at a time.'],
    ['your own', 'You have a name here, and what you make is yours, open like a beach. The next step is making things with others.'],
    ['with others', 'You make things with others, and can choose how much you see, on this page and the others.'],
    ['the system', 'You work with the system whole, and can see how it works when that helps.'],
    ['the ecosystem', 'Everything is open to you, a beach of your own among it.']
  ];
  /* A WORLD PREMIERE FROM ANY PAGE (12 Dec 2026, lane xq-glass.1, at David's 'set this up for the Plex button … a user
   * can just simply choose to do a world premiere response to any point'): premiere.js, fetched on the press and never
   * before, with no button of its own (WP_NO_PILL), opens its sheet; the recording is made on the person's own device
   * and its note stands in their own mirror, world-premiere:<handle> (function:world-premiere). And on a page that marks
   * its steps, once the page is quiet, the same script reads everyone's first looks and puts each beside the step its
   * moment passed (worldPremiere.markHere), so the voices and faces stand by the words. */
  function sitePremiere(){
    if (window.worldPremiere) return Promise.resolve(window.worldPremiere);
    if (!sitePremiere.p) sitePremiere.p = new Promise(function(ok){
      window.WP_NO_PILL = true;
      var s = document.createElement('script');
      s.src = '/premiere.js'; s.async = true;
      s.onload = function(){ ok(window.worldPremiere || null); };
      s.onerror = function(){ sitePremiere.p = null; ok(null); };
      document.head.appendChild(s);
    });
    return sitePremiere.p;
  }
  window.sitePremiere = sitePremiere;
  function premiereMarks(){
    if (premiereMarks.done || window.self !== window.top) return;
    premiereMarks.done = true;
    function go(){
      if (!document.querySelector('section[data-step], [data-sp][data-part="title"]')) return;
      sitePremiere().then(function(w){ if (w && w.markHere) w.markHere(); });
    }
    var later = function(){ (window.requestIdleCallback || function(f){ setTimeout(f, 1500); })(go, { timeout: 4000 }); };
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
  }
  function plexPill(){
    var h = document.documentElement, body = document.body;
    if (!body || document.querySelector('.aid-plex') || h.hasAttribute('data-door')) return null;
    if (h.getAttribute('data-plex') === 'off' || body.getAttribute('data-plex') === 'off') return null;
    var a = document.createElement('button'), n = 0, pop = null;
    a.type = 'button';
    a.className = 'aid-plex';
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-expanded', 'false');
    function show(r){
      n = rungOf(r);
      a.innerHTML = actHTML(rings(n), 'Plex ' + n, PLEX_SAY[n][0]);
      a.setAttribute('data-rung', String(n));
      a.setAttribute('aria-label', 'Plex ' + n + ', ' + PLEX_SAY[n][0] + ': how far into the beach you go. Open for what it means and where to go');
      a.title = 'Plex ' + n + ', ' + PLEX_SAY[n][0] + ': how far into the beach you go';
      if (pop && !pop.hidden) fill();
    }
    function fill(){
      var thing = window.siteEngineThing ? window.siteEngineThing() : '', V = window.siteWords, m = V ? V.mode() : '';
      var here = location.pathname.replace(/\.html$/, '').replace(/(.)\/+$/, '$1');   /* never a link to the page it stands on */
      var go = [['/plex', 'The plex'], ['/tickets', 'Your tickets', thing ? '?for=' + encodeURIComponent(thing) : '']]
        .filter(function(l){ return l[0] !== here; })
        .map(function(l){ return '<a href="' + l[0] + (l[2] || '') + '">' + l[1] + '</a>'; }).join('');
      pop.innerHTML = '<p class="pp-h">Plex ' + n + ' · ' + PLEX_SAY[n][0] + '</p>' +
        '<p class="pp-say">' + PLEX_SAY[n][1] + '</p>' +
        (go ? '<div class="pp-go">' + go + '</div>' : '') +
        '<div class="pp-rec"><button type="button" data-wp><i></i>Record your first look</button>' +
          '<p class="pp-note">Your face and voice as you read or watch, kept on your own device, with a link back to this point: a world premiere.</p></div>' +
        (V ? '<div class="pp-view" role="group" aria-label="Words: hidden or shown, on every page"><span>Words</span>' +
          [['few', 'Hide'], ['all', 'Show']].map(function(x){
            return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (m === x[0]) + '">' + x[1] + '</button>';
          }).join('') + '</div>' +
          '<p class="pp-note">Hidden, a page shows its pictures, its buttons and the gist; shown, it adds the explanations. The same on every page.</p>' : '');
      var rec = pop.querySelector('[data-wp]');
      if (rec) rec.addEventListener('click', function(){ close(false); sitePremiere().then(function(w){ if (w) w.open(); }); });
      [].forEach.call(pop.querySelectorAll('.pp-view button'), function(b){
        b.addEventListener('click', function(){ V.set(b.getAttribute('data-v')); fill(); var p = pop.querySelector('.pp-view button[data-v="' + b.getAttribute('data-v') + '"]'); if (p) p.focus(); });
      });
    }
    function place(){
      var r = stand(a).getBoundingClientRect(), W = screenWide(), H = window.innerHeight, w = Math.min(300, W - 24);
      pop.style.width = w + 'px';
      pop.style.left = Math.round(Math.max(12, Math.min(r.left, W - w - 12))) + 'px';
      pop.style.bottom = Math.round(H - r.top + 10) + 'px';
    }
    function close(back){
      if (!pop || pop.hidden) return;
      pop.hidden = true; a.setAttribute('aria-expanded', 'false');
      if (back) stand(a).focus();
    }
    function open(){
      if (!pop){
        pop = document.createElement('div');
        pop.className = 'aid-plexpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Your plex'); pop.hidden = true;
        body.appendChild(pop);
        document.addEventListener('click', function(e){ if (pop && !pop.hidden && !pop.contains(e.target) && !a.contains(e.target)) close(false); }, true);
        document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(true); });
        window.addEventListener('resize', function(){ if (pop && !pop.hidden) place(); });
      }
      fill(); pop.hidden = false; a.setAttribute('aria-expanded', 'true'); place();
      var first = pop.querySelector('a, button'); if (first) first.focus();
    }
    a.addEventListener('click', function(){ if (pop && !pop.hidden) close(true); else open(); });
    premiereMarks();
    show(window.siteEngine);
    window.addEventListener('site:engine', function(e){ show(e && e.detail); });
    window.addEventListener('site:words', function(){ if (pop && !pop.hidden) fill(); });
    return a;
  }

  /* THE WORDS BESIDE THE ◐: on a page without the site's bar the one switch stands beside the page's light-and-dark
   * (its own #btn-theme, or the site's .theme-toggle) where that sits at the top of the page, which is where a crafted
   * page kept its own words button: so on every page the words sit at the top right with the page's other setting for
   * how it looks, as an app's sit under options there (THE WORDS; David, 12 December 2026). It wears the page's own look,
   * taken from the ◐ (or from the page's own words button in the same tools, which it takes the place of), and says
   * 'show words' or 'hide words', or just 'words', pressed while they show, where the tools have room for no more. A ◐
   * fixed or pinned in its corner has the switch pinned beside it, or under it; where nothing fits, not even 'words',
   * the switch goes under the button in the corner instead (THE WORDS IN THE CORNER, below). */
  function wordsTool(){
    var h = document.documentElement, body = document.body, W = window.siteWords;
    if (!body || !W || document.querySelector('.aid-wordstool') || document.querySelector('.bar') || h.hasAttribute('data-door')) return null;
    if (h.getAttribute('data-words-switch') === 'off' || body.getAttribute('data-words-switch') === 'off') return null;
    var th = document.getElementById('btn-theme') || document.querySelector('.theme-toggle');
    if (!th || !th.parentElement || th.closest('.bar, .dd, dialog, details, [hidden]')) return null;
    var tr = th.getBoundingClientRect();
    if (!tr.width || tr.top + (window.scrollY || 0) > window.innerHeight * 0.85) return null;   /* hidden, or below the first screen (a foot) */
    var cs = getComputedStyle(th), par = th.parentElement, pcs = getComputedStyle(par);
    var placed = /^(fixed|absolute)$/.test(cs.position);
    var own = document.querySelector('[data-words-switch], #btn-text, #btn-words');
    var ref = own && own.parentElement === par && !placed ? own : th;
    style();
    var a = document.createElement('button'), short = false, below = false, on = false, why = '';
    a.type = 'button'; a.className = 'aid-wordstool';
    /* the page as it stands without the switch, measured again before each fitting: the switch may wrap a line of the
       page's beside it, never squeeze it into a column or push the page below it down more than a line */
    var H1 = document.querySelector('h1'), wide0 = false, parH = 0, h1Top = 0, th0 = tr;
    function base(){
      var d = a.style.display;
      a.style.display = 'none';
      wide0 = h.scrollWidth > screenWide() + 1;
      parH = par.getBoundingClientRect().height;
      th0 = th.getBoundingClientRect();
      h1Top = H1 ? H1.getBoundingClientRect().top + (window.scrollY || 0) : 0;
      a.style.display = d;
    }
    /* the page's own look, taken again whenever the page turns light or dark */
    function bgOf(el){
      for (var e = el; e && e.nodeType === 1; e = e.parentElement){
        var c = getComputedStyle(e).backgroundColor;
        if (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c)) return c;
      }
      return h.getAttribute('data-theme') === 'light' ? 'rgb(255, 255, 255)' : 'rgb(17, 17, 17)';
    }
    /* how light a colour is, 0 to 1, and whether one can be read on another: a band whose ground is a drawing or a shade has no
       colour to be found there, and the page's paper under it was taken for one, white words on white (30 December 2026) */
    function light(v){
      var m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(v), c = m ? [m[1] / 255, m[2] / 255, m[3] / 255] : null;
      if (!c && (m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/.exec(v))) c = [+m[1], +m[2], +m[3]];
      if (!c) return null;
      c = c.map(function(x){ return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }
    function readOn(ink, ground){
      var a = light(ink), b = light(ground);
      return a === null || b === null || (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5 ? ink : b > 0.18 ? '#10151a' : '#ffffff';
    }
    function look(){
      var r = getComputedStyle(ref), t = getComputedStyle(th), s = a.style, hh = th.getBoundingClientRect().height;
      var ink = t.color, ground = bgOf(par), fill = t.backgroundColor, edge = t.borderTopStyle === 'none' || !parseFloat(t.borderTopWidth) ? '' : t.borderTopColor;
      /* as wide as its own words, whatever the page's rules say of a button among its tools: a page that cuts each of them to
         a circle squeezed the words out at both sides of one (/connect-your-ai, 30 December 2026) */
      s.width = 'auto'; s.minWidth = '0'; s.maxWidth = 'none'; s.minHeight = '0'; s.maxHeight = 'none'; s.aspectRatio = 'auto';
      s.whiteSpace = 'nowrap'; s.lineHeight = '1'; s.padding = '7px 13px';
      s.fontFamily = r.fontFamily;
      if (ref === own){ s.fontSize = r.fontSize; s.letterSpacing = r.letterSpacing; s.textTransform = r.textTransform; s.fontWeight = r.fontWeight; }
      if (hh >= 24 && hh <= 56){ s.height = hh + 'px'; s.padding = '0 ' + Math.max(10, Math.min(16, Math.round(hh * 0.36))) + 'px'; }
      var rad = parseFloat(t.borderTopLeftRadius) || 0;
      s.borderRadius = ref === own ? r.borderRadius : (rad >= hh / 2 - 1 || /%/.test(t.borderTopLeftRadius) ? '999px' : t.borderTopLeftRadius);
      s.borderWidth = (edge ? parseFloat(t.borderTopWidth) : 1) + 'px'; s.borderStyle = 'solid';
      if (on){ s.backgroundColor = ink; s.color = readOn(ground, ink); s.borderColor = ink; }
      else { s.backgroundColor = fill; s.color = ink; s.borderColor = edge || ink; }
    }
    function show(){
      on = W.mode() === 'all';
      a.textContent = short ? 'words' : on ? 'hide words' : 'show words';
      a.setAttribute('aria-pressed', String(on));
      a.setAttribute('aria-label', on ? 'hide words, on every page' : 'show words, on every page');
      a.title = on ? 'every word shown, on every page: tap to hide the explanations' : 'the pictures, the buttons and the gist, on every page: tap to show the explanations';
      look();
    }
    /* pinned beside a pinned ◐, or under it, by the same edges it keeps */
    function pin(){
      if (!placed) return;
      var c = getComputedStyle(th), t = th.getBoundingClientRect(), ah = a.getBoundingClientRect().height || t.height;
      a.style.right = Math.round(parseFloat(c.right) + (below ? 0 : t.width + 8)) + 'px';
      a.style.top = Math.round(parseFloat(c.top) + (below ? t.height + 8 : (t.height - ah) / 2)) + 'px';
    }
    /* drawn over nothing of the page's: no line of its words, no picture smaller than the page's own ground, no control */
    function clear(r){
      var L = r.left - 4, T = r.top - 4, R = r.right + 4, B = r.bottom + 4, big = window.innerWidth * window.innerHeight * 0.3;
      function hit(q){ return q.width > 0 && q.height > 0 && q.left < R && q.right > L && q.top < B && q.bottom > T; }
      function ours(el){ return el === a || a.contains(el) || el.contains(a) || el === th || th.contains(el); }
      var walk = document.createTreeWalker(body, 4, null), range = document.createRange(), n;
      while ((n = walk.nextNode())){
        var el = n.parentElement;
        if (!el || !n.nodeValue.trim() || ours(el) || !hit(el.getBoundingClientRect())) continue;
        range.selectNodeContents(n);
        var rs = range.getClientRects();
        for (var i = 0; i < rs.length; i++) if (hit(rs[i])){ why = 'over the words of ' + (el.className || el.tagName); return false; }
      }
      var things = body.querySelectorAll('img, svg, canvas, video, picture, iframe, input, textarea, select, button, a');
      for (var j = 0; j < things.length; j++){
        var t = things[j], q = t.getBoundingClientRect();
        if (ours(t) || q.width * q.height >= big || !hit(q) || getComputedStyle(t).visibility === 'hidden') continue;
        why = 'over a ' + t.tagName.toLowerCase(); return false;
      }
      return true;
    }
    function fits(){
      var r = a.getBoundingClientRect(), t = th.getBoundingClientRect();
      /* the screen's own width, never innerWidth, which on a phone grows with whatever stands past the edge: six pages had their
         ◐ pushed off the side by this switch and it was said to fit (30 December 2026) */
      if (!r.width || r.left < 4 || r.right > screenWide() - 2){ why = 'off the screen'; return false; }
      if (!wide0 && h.scrollWidth > screenWide() + 1){ why = 'the page scrolls sideways'; return false; }
      /* the ◐ is left its own size, and no nearer the edge than it was, or than 8 pixels */
      if (t.width < th0.width - 1 || t.right > Math.max(th0.right, screenWide() - 8) + 1){ why = 'no room left for the ◐'; return false; }
      if (placed) return clear(r);
      if (Math.abs((r.top + r.height / 2) - (t.top + t.height / 2)) > 8){ why = 'broke onto a line of its own'; return false; }
      if (par.getBoundingClientRect().height > parH + 30){ why = 'the tools grew'; return false; }   /* a line of the page's beside it may wrap, no more */
      if (H1 && H1.getBoundingClientRect().top + (window.scrollY || 0) - h1Top > 24){ why = 'the page below it moved'; return false; }
      if (ref === th && t.left - r.right > 24){ why = 'not beside the ◐'; return false; }
      return true;
    }
    function settle(){
      base();
      var tries = placed ? [[false, false], [true, false], [true, true]] : [[false, false], [true, false]];
      for (var i = 0; i < tries.length; i++){ short = tries[i][0]; below = tries[i][1]; show(); pin(); if (fits()) return true; }
      return false;
    }
    if (placed){
      a.style.position = cs.position; a.style.margin = '0';
      if (cs.zIndex !== 'auto') a.style.zIndex = cs.zIndex;
      par.insertBefore(a, th);
    } else {
      par.insertBefore(a, ref);
      if (!(/flex|grid/.test(pcs.display) && parseFloat(pcs.columnGap) > 0)) a.style.marginRight = '8px';
    }
    /* fitted with the page's own words button stood down, as it will be; why it stood where it stands is kept for
       whoever looks (window.siteWords.where) */
    var site0 = h.getAttribute('data-words-site');
    h.setAttribute('data-words-site', 'tools');
    if (!settle()){
      a.remove();
      if (site0) h.setAttribute('data-words-site', site0); else h.removeAttribute('data-words-site');
      W.where = 'the corner: ' + why;
      return null;
    }
    W.where = 'beside the ◐' + (below ? ', under it' : '') + (short ? ', short' : '');
    a.addEventListener('click', function(){ W.toggle(); });
    window.addEventListener('site:words', function(){ show(); if (short || placed) { if (!settle()){ short = true; below = placed; show(); pin(); } } });
    /* the page's fonts, a turned phone, light or dark: fitted and dressed again, never moved to the corner after */
    function again(){ if (!settle()){ short = true; below = placed; show(); pin(); } W.where = 'beside the ◐' + (below ? ', under it' : '') + (short ? ', short' : ''); }
    window.addEventListener('load', again);
    window.addEventListener('resize', function(){ setTimeout(again, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again, function(){});
    if (window.MutationObserver) new MutationObserver(function(){ requestAnimationFrame(look); }).observe(h, { attributes: true, attributeFilter: ['data-theme'] });
    h.setAttribute('data-words-site', 'tools');
    return a;
  }

  /* THE WORDS IN THE CORNER: on a page without the site's bar and with no ◐ at its top for the switch to stand beside
   * (THE WORDS BESIDE THE ◐, above), the one switch stands in the corner's list, after the plex: 'Show words' while they
   * are hidden, 'Hide words' while they are shown (THE WORDS; David, 12 December 2026). Never at a members' door,
   * or where the html or the body says data-words-switch="off". */
  var WORDS_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function wordsPill(){
    var h = document.documentElement, body = document.body, W = window.siteWords;
    if (!body || !W || document.querySelector('.aid-words, .aid-wordstool') || document.querySelector('.bar') || h.hasAttribute('data-door')) return null;
    if (h.getAttribute('data-words-switch') === 'off' || body.getAttribute('data-words-switch') === 'off') return null;
    var a = document.createElement('button');
    a.type = 'button'; a.className = 'aid-words';
    function show(){
      var on = W.mode() === 'all';
      a.innerHTML = actHTML(WORDS_ICON, on ? 'Hide words' : 'Show words');
      a.setAttribute('aria-label', on ? 'Hide words, on every page' : 'Show words, on every page');
      a.setAttribute('aria-pressed', String(on));
      a.title = on ? 'every word shown, on every page: tap to hide the explanations' : 'the pictures, the buttons and the gist, on every page: tap to show the explanations';
    }
    a.addEventListener('click', function(){ W.toggle(); });
    window.addEventListener('site:words', show);
    show();
    a.hidden = true;   /* shown only once the words are placed and no ◐ has taken them (wordsPlace) */
    CORNER = a;
    return a;
  }
  /* WHERE THE WORDS STAND, decided once the page's own fonts are in (a row measured in a stand-in font fits or breaks
   * by chance): beside the ◐ where it fits, else the line made for them in the corner, else nowhere, the page's own switch
   * then left standing. */
  var CORNER = null;
  function wordsPlace(){
    var h = document.documentElement, done = false;
    function go(){
      if (done) return;
      done = true;
      var t = null;
      try { t = wordsTool(); } catch(e){}
      if (t){ if (CORNER){ CORNER.remove(); CORNER = null; } return; }
      if (CORNER){ CORNER.hidden = false; h.setAttribute('data-words-site', 'corner'); }
    }
    function fonts(){ if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(go, 0); }, go); else go(); }
    if (document.readyState === 'complete') fonts(); else window.addEventListener('load', fonts);
    setTimeout(go, 3000);
  }
  /* a page with words to show and nothing else for its corner has the switch there by itself */
  function wordsAlone(){
    if (!document.querySelector('[data-words-part], [data-few-only]')) return;
    corner([wordsPill()]);
  }

  /* THE PLEX ALONE: a page that is no family's face has no corner row, yet a page about where a person stands asks
   * for their rung in its corner (data-plex="on": /ticket, /tickets, /engine): the button is there for it, with the
   * plex and Talk in its list. */
  function plexAlone(){
    var pl = plexPill();
    if (pl) corner([pl, wordsPill()]);
  }

  /* WHO CAME IN, the share wall's other half (spine:o-page-unit 1.11111111113; David's GO at 1.11111111118, with keel's
   * CHANGE there: 'list each share with its why and how many came through it, and name a newcomer only where their own
   * line says who brought them'; lane tidy.2, the scope at pool:o-page-unit 25, part 2). On a family page, once it has
   * drawn: every share of this page on the String, newest first, each with its sharer, the one it was for and its why,
   * then how many answered the share and how many of those answered the page too (a line in its family), and since
   * 29 December 2026 whom each sharer had it from, where they passed on somebody's card. Counts, never
   * names, since the way on carries a number and never a name (function:string 5.4). Read from /api/mirrors for the
   * String and for the family, nothing written, nothing kept; drawn only where the page has been shared: in an element
   * marked data-shares, else after the page's room (#talk), else before its footer.
   * ───────────────────────────────────────────────────────────────────────────── */
  function passedOn(){
    var fam = familyOf();
    if (!fam || document.querySelector('.aid-passed') || document.documentElement.getAttribute('data-share') === 'off') return;
    function norm(u){ try { var x = new URL(u, SITE); return x.pathname.replace(/\.html$/, '').replace(/(.)\/+$/, '$1').toLowerCase(); } catch(e){ return ''; } }
    var here = norm(pageToShare()), mine = {};
    mine[here] = 1; mine['/proposal/' + fam.name] = 1; mine['/' + fam.name] = 1;
    function mirrorsOf(f){ return fetch('/api/mirrors?family=' + encodeURIComponent(f), { headers: { Accept: 'application/json' } }).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ return (d && d.mirrors) || {}; }, function(){ return {}; }); }
    /* a clock's address runs through '_' for its zeros (2026… is 2, _, 2, 6): a '_' holding a subtree is the digit 0, a
       string at '_' is the node's own line */
    function textOf(n){ return typeof n === 'string' ? n.trim() : (n && typeof n === 'object' && typeof n._ === 'string') ? n._.trim() : ''; }
    function walk(n, path, out){
      var t = textOf(n);
      if (t && /^SHARE\s/i.test(t)) out.push({ path: path, text: t });
      if (!n || typeof n !== 'object') return;
      for (var k in n){
        if (/^[1-9]$/.test(k)) walk(n[k], path + k, out);
        else if (k === '_' && n._ && typeof n._ === 'object') walk(n._, path + '0', out);
      }
    }
    function at(b, path){ var n = b; for (var i = 0; i < path.length; i++){ if (!n || typeof n !== 'object') return ''; var c = path.charAt(i); n = n[c === '0' ? '_' : c]; } return textOf(n); }
    function esc(v){ var d = document.createElement('span'); d.textContent = v == null ? '' : String(v); return d.innerHTML; }
    /* a share of this page, or of a card that is one, however many hands back: whoever came by a card passes that card on
       (pass-on.js, and the String's own Pass on), so the page is in everybody's line and not only in the first one's */
    function leadsHere(u, strings){
      for (var i = 0; i < 99; i++){
        var p = norm(u), c = /^\/string\/(\d{10})\.(\d{1,4})$/.exec(p), next = null;
        if (mine[p]) return true;
        if (!c) return false;
        Object.keys(strings).some(function(h){ return (next = /^SHARE\s+(\S+)/i.exec(at(strings[h], c[1] + c[2]))); });
        if (!next) return false;
        u = next[1];
      }
      return false;
    }
    Promise.all([mirrorsOf('string'), mirrorsOf(fam.name)]).then(function(got){
      var strings = got[0], inFam = got[1], shares = [];
      Object.keys(strings).forEach(function(h){
        var found = []; walk(strings[h], '', found);
        found.forEach(function(f){
          var m = /^SHARE\s+(\S+)(?:\s+for\s+([A-Za-z0-9_-]+))?\s*(?:[—–-]\s*([\s\S]*))?$/i.exec(f.text);
          if (!m || !leadsHere(m[1], strings)) return;
          var answered = 0, here2 = 0;
          Object.keys(strings).forEach(function(o){
            if (o === h) return;
            var a = at(strings[o], f.path);
            if (!a || /^WITHDRAWN\b/i.test(a) || /^SHARE\s/i.test(a)) return;
            answered++;
            if (inFam[o]) here2++;
          });
          /* whose card it was that they passed on, where it was one: so the list can be read from hand to hand */
          var c = /\/string\/(\d{10})\.(\d{1,4})$/.exec(norm(m[1])), had = '';
          if (c) Object.keys(strings).some(function(o){ if (/^SHARE\s/i.test(at(strings[o], c[1] + c[2]))) return (had = o); return false; });
          shares.push({ who: h, path: f.path, to: m[2] || '', had: had === h ? '' : had, why: (m[3] || '').trim(), answered: answered, here: here2 });
        });
      });
      if (!shares.length) return;
      shares.sort(function(a, b){ return b.path.localeCompare(a.path); });
      var box = document.createElement('section');
      box.className = 'aid-passed';
      box.setAttribute('aria-label', 'Who passed this page on');
      var shown = shares.slice(0, 6);
      box.innerHTML = '<h3>Passed on</h3><ul>' + shown.map(function(x){
        var why = x.why.length > 240 ? x.why.slice(0, 230).replace(/\s+\S*$/, '') + '…' : x.why;
        var addr = x.path.length > 10 ? x.path.slice(0, 10) + '.' + x.path.slice(10) : x.path;
        return '<li><b>' + esc(x.who) + '</b> ' + (x.had ? 'had it from <b>' + esc(x.had) + '</b>, and passed it on' : 'passed it on') + (x.to ? ' for <b>' + esc(x.to) + '</b>' : '') + (why ? ': “' + esc(why) + '”' : '') +
          '<span class="n">' + (x.answered ? x.answered + ' answered the share' + (x.here ? ', ' + x.here + ' of them answered here too' : '') : 'no answers to the share yet') +
          ' · <a href="/string/' + esc(addr) + '">open it on the String</a></span></li>';
      }).join('') + '</ul>' + (shares.length > shown.length ? '<p class="more">and ' + (shares.length - shown.length) + ' more on the String</p>' : '');
      var slot = document.querySelector('[data-shares]'), talk = document.getElementById('talk'), foot = document.querySelector('footer');
      if (slot) slot.appendChild(box);
      else if (talk && talk.parentNode) talk.parentNode.insertBefore(box, talk.nextSibling);
      else if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot);
      else document.body.appendChild(box);
    }).catch(function(){});
  }
  /* a page whose own buttons open the door: everything else */
  function shareAlone(build){
    var s = sharePill(), v = build ? valuePill() : null, g = build && familyOf() && window.siteBuilderPill ? window.siteBuilderPill() : null;
    if (!s && !v && !g) return;
    corner([s, v, g, plexPill(), wordsPill()]);
    if (build) passedOn();
  }

  /* THE CORNER IS SHARED: a page's own fixed control, or a sticky one while it stands stuck (a
   * rail down the left, a player along the foot), keeps its place and the button steps clear of it:
   * above a bar, beside a rail. Only what stands still counts, so a sticky heading still moving
   * with the page never makes it jump. Looked for once the page has drawn, and again as
   * it grows; checked as the page scrolls or the window changes, and when the word on it does. */
  function stuck(el, cs, r){
    if (cs.position === 'fixed') return true;
    if (cs.position !== 'sticky') return false;
    var t = parseFloat(cs.top), bt = parseFloat(cs.bottom), l = parseFloat(cs.left);
    return (!isNaN(t) && Math.abs(r.top - t) < 2) || (!isNaN(bt) && Math.abs(window.innerHeight - r.bottom - bt) < 2) || (!isNaN(l) && Math.abs(r.left - l) < 2);
  }
  /* the screen's own width. On a phone innerWidth grows with whatever stands past the edge, the corner's last button
     included, which then seemed to fit where it stood, and held the whole page wide (29 December 2026, lane bread.1) */
  function screenWide(){ return Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth); }
  function keepClear(b){
    var held = [], ticking = false;
    function ours(el){ return b.contains(el) || !!(el.closest && el.closest('.aid-list, .aid-back, .aid-plexpop, .aid-buildpop, .sv-pop')); }
    function scan(){
      held = [];
      var all = document.body.getElementsByTagName('*');
      for (var i = 0; i < all.length; i++){
        var el = all[i];
        if (ours(el)) continue;
        var cs = window.getComputedStyle(el);
        if (cs.position === 'fixed' || cs.position === 'sticky') held.push({ el: el, cs: cs });
      }
      place();
    }
    function place(){
      ticking = false;
      b.style.left = ''; b.style.bottom = '';
      /* looked at again from where it's stepped to: beside a rail it may stand on a bar that wasn't in its way before */
      for (var pass = 0; held.length && pass < 3; pass++){
        var p = b.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, left = null, bottom = null;
        held.forEach(function(o){
          if (o.cs.display === 'none' || o.cs.visibility === 'hidden') return;
          if (o.el.checkVisibility && !o.el.checkVisibility()) return;                         /* folded away in a closed drop-down, which still gives it a box */
          var r = o.el.getBoundingClientRect();
          if (!r.width || !r.height || (r.width > W * 0.6 && r.height > H * 0.6)) return;   /* a whole-screen layer is no neighbour */
          if (!(r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top)) return;
          if (!stuck(o.el, o.cs, r)) return;
          if (r.width >= r.height) bottom = Math.max(bottom || 0, H - r.top + 10);           /* a bar: stand above it */
          else left = Math.max(left || 0, r.right + 12);                                       /* a rail: stand beside it */
        });
        if (bottom === null && left === null) break;
        if (bottom !== null) b.style.bottom = bottom + 'px';
        if (left !== null) b.style.left = left + 'px';
      }
    }
    function soon(){ if (!ticking){ ticking = true; window.requestAnimationFrame(place); } }
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', function(){ setTimeout(scan, 150); });
    place();
    setTimeout(scan, 300); setTimeout(scan, 1500); setTimeout(scan, 4000);
    return place;
  }

  function wire(){
    if (window.top !== window) return;
    var h = document.documentElement, body = document.body;
    /* the words: beside the page's ◐ where it has one at its top, a line in the corner's list where it has none */
    wordsPlace();
    if (!body || h.getAttribute('data-ai-door') === 'off' || body.getAttribute('data-ai-door') === 'off') return;
    if (typeof window.openDoor === 'function') return;                       /* the page's own door */
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest ? e.target.closest('[data-ai-door]') : null;
      if (!t || t.getAttribute('data-ai-door') === 'off') return;
      e.preventDefault();
      window.siteDoorOpen(t, { family: t.getAttribute('data-ai-door') || undefined });
    });
    if (document.querySelector('[data-ai-door]:not([data-ai-door="off"])')) return shareAlone(true);   /* the door set in the page's own header */
    /* a page that is no family's face has no door; one that asks for Share (data-share="on", as /arcade and /games do)
       has it, and the plex, in the corner */
    if (!familyOf()) {
      if (h.getAttribute('data-share') === 'on' || body.getAttribute('data-share') === 'on') return shareAlone();
      return (h.getAttribute('data-plex') === 'on' || body.getAttribute('data-plex') === 'on') ? plexAlone() : wordsAlone();
    }
    pill();
  }
  /* after the page's own scripts, which is where a page defines a door of its own */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(wire, 0); });
  else setTimeout(wire, 0);
})();

/* ───────────────────────────────────────────────────────────
 * siteHand: hand the page on in person (David, 17 November 2026, thread 49: 'a simple qr code
 * I can flash them'; 'add the code to the pages with their own doors too'). One card over the
 * page, opened by the corner door's 'Someone beside you? Show this page as a code' and by any
 * element marked data-hand-on (the pages that keep a door of their own put one in their sheet):
 * the page's own address as a QR code a phone beside you can scan, dark on white in either
 * theme, /vendor/qrcode.js fetched on the first use, never before.
 *
 * A page may say what its code carries for the person showing it: window.siteHandUrl(handle)
 * returns the address to encode, and window.siteHandAsk = { label, empty } names that handle,
 * so the card shows it, the name this device signs with to start (render:who), and redraws the
 * code as it is changed. /mind-meld does: its code carries ?with=<handle>, so whoever scans it
 * melds with the person who showed it. It writes nothing and keeps nothing.
 * ─────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  var lib = null;
  function loadQr(){
    if (typeof window.qrcode === 'function') return Promise.resolve();
    if (!lib) lib = new Promise(function(ok, no){
      var sc = document.createElement('script');
      sc.src = '/vendor/qrcode.js'; sc.async = true;
      sc.onload = function(){ typeof window.qrcode === 'function' ? ok() : no(); };
      sc.onerror = function(){ lib = null; no(); };
      document.head.appendChild(sc);
    });
    return lib;
  }
  /* a QR code of url drawn into el as an SVG, dark modules on white with a quiet zone */
  function draw(el, url){
    return loadQr().then(function(){
      var q = window.qrcode(0, 'M'); q.addData(url); q.make();
      var svg = q.createSvgTag(4, 16), m = /width="(\d+)px"/.exec(svg) || /width="(\d+)"/.exec(svg);
      if (m && svg.indexOf('viewBox') < 0) svg = svg.replace('<svg ', '<svg viewBox="0 0 ' + m[1] + ' ' + m[1] + '" ');
      el.innerHTML = svg.replace(/ width="[^"]*"/, '').replace(/ height="[^"]*"/, '');
      el.setAttribute('data-for', url);
    }, function(){ el.textContent = url; });
  }
  /* the page's own address, as the door gives it: canonical host and path, never a query or hash */
  function base(){
    var c = document.querySelector('link[rel="canonical"]'), o = document.querySelector('meta[property="og:url"]');
    var href = (c && c.getAttribute('href')) || (o && o.getAttribute('content')) || '';
    try { if (href) { var u = new URL(href, location.href); return 'https://' + u.host + u.pathname.replace(/\/+$/, ''); } } catch(e){}
    var host = /(^|\.)happyseaurchin\.com$/.test(location.hostname) ? location.host : 'happyseaurchin.com';
    return 'https://' + host + location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
  }
  function clean(v){ return window.cleanHandle ? window.cleanHandle(v) : String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32); }
  function me(){ try { return clean(localStorage.getItem('render:who')) || ''; } catch(e){ return ''; } }
  function url(h){ return typeof window.siteHandUrl === 'function' ? window.siteHandUrl(h || '') : base(); }

  var CSS =
    '.site-hand{border:0;border-radius:18px;padding:18px 18px 16px;width:min(360px,92vw);max-height:92vh;overflow:auto;background:#fbfaf7;color:#17161a;' +
      'box-shadow:0 22px 70px rgba(0,0,0,.4);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.site-hand::backdrop{background:rgba(10,10,16,.62)}' +
    '.site-hand .sh-x{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;border:1px solid #d8d3c9;background:#fff;color:#17161a;font-size:21px;line-height:1;cursor:pointer}' +
    '.site-hand .sh-k{margin:0 0 2px;font:700 11px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#6c675e}' +
    '.site-hand .sh-h{margin:0 44px 12px 0;font:700 20px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.site-hand .sh-ask{margin:0 0 10px}' +
    '.site-hand .sh-lab{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;font-weight:600;font-size:14px}' +
    '.site-hand .sh-in{flex:1;min-width:8em;border:1px solid #cdc7bb;border-radius:10px;padding:7px 10px;font:15px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;background:#fff;color:#17161a}' +
    '.site-hand .sh-note{margin:6px 0 0;font-size:13px;color:#6c675e}' +
    '.site-hand .sh-img{width:min(262px,72vw);margin:2px auto 8px;background:#fff;border-radius:10px}' +
    '.site-hand .sh-img svg{display:block;width:100%;height:auto}' +
    '.site-hand .sh-cap{margin:0;text-align:center;font-size:13.5px;color:#4b4840}' +
    '.site-hand .sh-cap b{color:#17161a;overflow-wrap:anywhere}' +
    '.sh-btn{border:1px solid currentColor;background:transparent;color:inherit;border-radius:999px;padding:5px 12px;font-family:inherit;font-weight:600;font-size:13px;line-height:1.3;cursor:pointer}' +
    '.sh-btn:hover{background:color-mix(in srgb,currentColor 10%,transparent)}';

  /* the style goes in at once, so a page's own data-hand-on button wears it before the card first opens */
  (function(){ var st = document.createElement('style'); st.setAttribute('data-site-hand', ''); st.textContent = CSS; (document.head || document.documentElement).appendChild(st); })();
  var dlg = null, timer = 0;
  function $(s){ return dlg.querySelector(s); }
  function build(){
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'site-hand';
    dlg.setAttribute('aria-labelledby', 'shH');
    dlg.innerHTML =
      '<button type="button" class="sh-x" aria-label="Close">×</button>' +
      '<p class="sh-k">Hand this page on</p>' +
      '<h2 class="sh-h" id="shH">Show them this code</h2>' +
      '<div class="sh-ask" hidden><label class="sh-lab"><span class="sh-labt"></span><input class="sh-in" type="text" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="your name on the beach"></label><p class="sh-note" aria-live="polite"></p></div>' +
      '<div class="sh-img" role="img" aria-label="A code that opens this page on another phone"></div>' +
      '<p class="sh-cap">Point a phone’s camera at it. It opens <b class="sh-url"></b> there.</p>';
    document.body.appendChild(dlg);
    $('.sh-x').addEventListener('click', close);
    dlg.addEventListener('click', function(e){ if (e.target === dlg) close(); });
    /* the card's keys are its own: a page's door beneath it never sees them */
    dlg.addEventListener('keydown', function(e){ e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } });
    dlg.addEventListener('cancel', function(e){ e.preventDefault(); close(); });
    $('.sh-in').addEventListener('input', function(){
      var c = clean(this.value);
      if (c !== this.value) this.value = c;
      clearTimeout(timer); timer = setTimeout(refresh, 220);
    });
  }
  function refresh(){
    var ask = window.siteHandAsk, h = '';
    $('.sh-ask').hidden = !ask;
    if (ask) {
      $('.sh-labt').textContent = ask.label || 'Yours';
      h = clean($('.sh-in').value);
      $('.sh-note').textContent = h ? '' : (ask.empty || '');
    }
    var u = url(h);
    $('.sh-url').textContent = u.replace(/^https:\/\//, '');
    var img = $('.sh-img');
    if (img.getAttribute('data-for') !== u || !img.firstChild) draw(img, u);
  }
  var opener = null;
  function open(from){
    build();
    opener = from || document.activeElement;
    if (window.siteHandAsk && !$('.sh-in').value) $('.sh-in').value = me();
    refresh();
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  }
  function close(){
    if (!dlg) return;
    if (dlg.close) { if (dlg.open) dlg.close(); } else dlg.removeAttribute('open');
    if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch(e){ opener.focus(); } }
  }
  window.siteHand = { open: open, close: close, url: url, draw: draw };
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-hand-on]') : null;
    if (!t) return;
    e.preventDefault();
    open(t);
  });
})();

/* ── THE IDLE STOP (siteLive) — lane cr-costs.1, 30 Nov 2026, at David's word ('yes, do step 1 as a PR'): a page
 * stops reading the beach after about ten minutes with no tap, key or scroll, and says 'paused, tap to refresh', one
 * shared check in the script every page already loads. The burn family's first counts found the home beach read
 * about half a million times in seven days, most of it by pages left open and polling with nobody there (one tab
 * watching one world sent 143,944 reads); every read is a function call and storage commands, billed by the million.
 *
 * A read is a GET this page makes to a beach (<origin>[/w/<table>]/.well-known/pscale-beach, or any address on a
 * beach. host) or to this site's own /api/. While someone is here, reads go as they always did. Someone is here
 * while they tap, type, turn the wheel, touch or move the pointer, when the tab comes back into view, while the page
 * is speaking or playing aloud, and while it keeps the screen awake (a stage or a room shown on a wall, a voice
 * listening: stage, stack and verso hold a wake lock for that); a page's own synthetic events, and a pointer standing
 * still, are no one. A page framed in another of this site's pages shares its person: a sign in either counts for
 * both. After ten minutes of none, the next read finds the page paused, and from then each read waits: a newer read
 * at the same address answers the ones waiting there from earlier with what the beach last said to this page at that
 * address, so a page that polls keeps its rhythm and nothing leaves the device; and a button at the foot says
 * 'Paused · tap to refresh'. The first sign of someone sends the waiting reads, once for each address, and the page
 * shows what is new at once. A page that never reads again never pauses and never shows the button. Writes are never
 * held, and a waiting read the page gives up on (its signal aborts) is let go as fetch would let it go.
 *
 * window.siteLive = { after, paused(), wake(), quiet(), saved }. after is the quiet that pauses, in milliseconds: ten
 * minutes, and Infinity never pauses (the hook for liveness by level, keel's plex, where a paying member's pages may
 * stay live longer). quiet() is how long since the last sign of someone; saved counts the reads this page did not
 * send. The page hears 'site:paused' and 'site:awake' on window. Its note is docs/pages/theme-js-sitelive.md. */
(function(){
  'use strict';
  if (!window.fetch || window.siteLive) return;
  var next = window.fetch;
  /* a read waiting under a second is the same moment's (two parts of a page asking at once), and waits on with the newest */
  var SAME = 1000, PER = 8, ALL = 120, ECHO_ONE = 1 << 20, ECHO_ALL = 8 << 20, SEEN_MAX = 4000;
  var last = Date.now(), asleep = false, saved = 0, mx = NaN, my = NaN, sent = 0, tapped = 0;
  var SEEN = new Map(), ECHO = new Map(), HELD = new Map(), LAST = new Map(), echoBytes = 0;

  var live = {
    after: 10 * 60 * 1000,
    every: 0,
    paused: function(){ return asleep; },
    wake: function(){ last = Date.now(); if (asleep) wake(); },
    quiet: function(){ return Date.now() - last; }
  };
  Object.defineProperty(live, 'saved', { enumerable: true, get: function(){ return saved; } });
  Object.defineProperty(live, 'sent', { enumerable: true, get: function(){ return sent; } });
  window.siteLive = live;

  /* the address a read is kept under, a beach's or this site's own /api/'s, or '' for anything else; a cache-breaking
   * _t is no part of it */
  function keyOf(input, init){
    try {
      var url = '', method = 'GET';
      if (typeof input === 'string') url = input;
      else if (typeof URL !== 'undefined' && input instanceof URL) url = input.href;
      else if (typeof Request !== 'undefined' && input instanceof Request) { url = input.url; method = input.method; }
      if (init && init.method) method = String(init.method);
      if (!url || !/^get$/i.test(method)) return '';
      var u = new URL(url, location.href);
      if (!/^https?:$/.test(u.protocol)) return '';
      if (!(/\/\.well-known\/pscale-beach$/.test(u.pathname) || /(^|\.)beach\./.test(u.hostname) ||
            (u.origin === location.origin && /^\/api\//.test(u.pathname)))) return '';
      u.searchParams.delete('_t'); u.hash = '';
      return u.href;
    } catch(e){ return ''; }
  }

  /* someone is here */
  function poke(e){
    if (e){
      if (e.isTrusted === false) return;
      if (e.type === 'visibilitychange' && document.hidden) return;
      if (e.type === 'pointermove'){
        if (e.screenX === mx && e.screenY === my) return;
        mx = e.screenX; my = e.screenY;
      }
    }
    last = Date.now();
    if (e && (e.type === 'pointerdown' || e.type === 'keydown' || e.type === 'touchstart')) tapped = last;
    if (asleep) wake();
    share();
  }
  /* a page and the pages framed in it (a presentation's slides, the eye's pages) are with the same person: a sign in
   * either counts for both, and wakes whichever was paused, at most once a second, wherever the frame is this site's */
  var shared = 0;
  function share(){
    var now = Date.now();
    if (now - shared < 1000) return;
    shared = now;
    try { var p = window.parent; if (p && p !== window && p.siteLive) p.siteLive.wake(); } catch(e){}
    var fr = document.getElementsByTagName('iframe');
    for (var i = 0; i < fr.length; i++){
      try { var w = fr[i].contentWindow; if (w && w.siteLive && w.siteLive.paused()) w.siteLive.wake(); } catch(e){}
    }
  }
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'focusin'].forEach(function(t){
    window.addEventListener(t, poke, { capture: true, passive: true });
  });
  window.addEventListener('focus', poke);
  window.addEventListener('pageshow', poke);
  document.addEventListener('visibilitychange', poke);

  /* a page speaking or playing aloud has someone listening, and one keeping the screen awake someone watching */
  var LOCKS = [];
  try {
    var W = navigator.wakeLock;
    if (W && typeof W.request === 'function'){
      var ask = W.request;
      W.request = function(){ return ask.apply(W, arguments).then(function(s){ LOCKS.push(s); return s; }); };
    }
  } catch(e){}
  function kept(){
    LOCKS = LOCKS.filter(function(s){ return s && !s.released; });
    if (LOCKS.length) return true;
    try { if (window.speechSynthesis && window.speechSynthesis.speaking) return true; } catch(e){}
    var m = document.querySelectorAll('audio,video');
    for (var i = 0; i < m.length; i++) if (!m[i].paused && !m[i].ended && !m[i].muted) return true;
    return false;
  }
  function away(){
    var after = Number(live.after);
    if (!(after > 0) || !isFinite(after) || Date.now() - last < after) return false;
    if (kept()){ last = Date.now(); return false; }
    try { var t = window.top; if (t && t !== window && t.siteLive && t.siteLive.quiet() < after) return false; } catch(e){}
    return true;
  }

  /* what the beach last said at an address this page reads again and again */
  function forget(key){ var e = ECHO.get(key); if (e){ echoBytes -= e.buf.byteLength; ECHO.delete(key); } }
  function remember(key, r){
    if (!r || r.status !== 200) return;
    var c; try { c = r.clone(); } catch(e){ return; }
    c.arrayBuffer().then(function(buf){
      forget(key);
      if (buf.byteLength > ECHO_ONE) return;
      var hs = []; try { r.headers.forEach(function(v, k){ hs.push([k, v]); }); } catch(e){}
      ECHO.set(key, { buf: buf, status: r.status, statusText: r.statusText, headers: hs });
      echoBytes += buf.byteLength;
      while (echoBytes > ECHO_ALL && ECHO.size) forget(ECHO.keys().next().value);
    }, function(){});
  }
  function echo(e){ return new Response(e.buf, { status: e.status, statusText: e.statusText, headers: e.headers }); }
  function send(key, input, init){
    sent++;
    if (LAST.size > SEEN_MAX) LAST.clear();
    LAST.set(key, Date.now());
    return next.call(window, input, init).then(function(r){
      if ((SEEN.get(key) || 0) > 1) remember(key, r);
      if (r && r.status === 200) heard(key, r);
      return r;
    });
  }

  /* the waiting reads */
  function aborted(sig){
    if (sig && sig.reason !== undefined) return sig.reason;
    try { return new DOMException('The operation was aborted.', 'AbortError'); }
    catch(e){ var x = new Error('The operation was aborted.'); x.name = 'AbortError'; return x; }
  }
  function untie(h){ if (h.sig && h.off) h.sig.removeEventListener('abort', h.off); }
  function letGo(h){ untie(h); h.done = true; }                      // unanswered, as a read cut off would be
  function hold(key, input, init){
    var sig = (init && init.signal) || (typeof Request !== 'undefined' && input instanceof Request ? input.signal : null);
    if (sig && sig.aborted) return Promise.reject(aborted(sig));
    saved++;
    var now = Date.now(), list = HELD.get(key) || [], e = ECHO.get(key);
    if (e) list = list.filter(function(h){
      if (now - h.at < SAME) return true;
      letGo(h); h.ok(echo(e)); return false;
    });
    var h = { at: now, input: input, init: init, sig: sig, done: false };
    var p = new Promise(function(ok, no){ h.ok = ok; h.no = no; });
    if (sig){
      h.off = function(){
        if (h.done) return;
        h.done = true;
        var l = HELD.get(key), i = l ? l.indexOf(h) : -1;
        if (i >= 0){ l.splice(i, 1); if (!l.length) HELD.delete(key); }
        h.no(aborted(sig));
      };
      sig.addEventListener('abort', h.off);
    }
    list.push(h);
    while (list.length > PER) letGo(list.shift());
    HELD.set(key, list);
    var n = 0; HELD.forEach(function(l){ n += l.length; });
    while (n > ALL){
      var oldest = null, at = Infinity;
      HELD.forEach(function(l, k){ if (l.length && l[0].at < at){ at = l[0].at; oldest = k; } });
      if (oldest === null) break;
      var l = HELD.get(oldest); letGo(l.shift()); n--;
      if (!l.length) HELD.delete(oldest);
    }
    show();
    return p;
  }
  function sleep(){
    asleep = true;
    try { window.dispatchEvent(new CustomEvent('site:paused')); } catch(e){}
  }
  function wake(){
    asleep = false;
    hide();
    var all = HELD; HELD = new Map();
    all.forEach(function(list, key){
      list = list.filter(function(h){ return !h.done; });
      if (!list.length) return;
      var top = list[list.length - 1], init = top.init;
      if (init && init.signal){ init = Object.assign({}, init); delete init.signal; }
      saved--;
      send(key, top.input, init).then(function(r){
        var open = list.filter(function(h){ return !h.done; });
        open.forEach(function(h, i){ untie(h); h.done = true; h.ok(i === open.length - 1 ? r : r.clone()); });
      }, function(err){
        list.forEach(function(h){ if (!h.done){ untie(h); h.done = true; h.no(err); } });
      });
    });
    try { window.dispatchEvent(new CustomEvent('site:awake')); } catch(e){}
  }

  /* a write to a beach: whatever it changed is read fresh next time, wherever the page reads it */
  function writes(input, init){
    try {
      var url = '', method = 'GET';
      if (typeof input === 'string') url = input;
      else if (typeof URL !== 'undefined' && input instanceof URL) url = input.href;
      else if (typeof Request !== 'undefined' && input instanceof Request){ url = input.url; method = input.method; }
      if (init && init.method) method = String(init.method);
      if (!url || /^(get|head)$/i.test(method)) return false;
      var u = new URL(url, location.href);
      return /\/\.well-known\/pscale-beach$/.test(u.pathname) || /(^|\.)beach\./.test(u.hostname);
    } catch(e){ return false; }
  }

  window.fetch = function(input, init){
    var key = keyOf(input, init);
    if (!key){
      if (writes(input, init)) LAST.clear();
      return next.call(window, input, init);
    }
    var f = FAMS[key];
    if (f && Date.now() < f.told) return Promise.resolve(new Response(f.text, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ETag: f.tag } }));
    return read(key, input, init);
  };
  function read(key, input, init){
    if (SEEN.size > SEEN_MAX) SEEN.clear();
    SEEN.set(key, (SEEN.get(key) || 0) + 1);
    if (asleep || away()){
      if (!asleep) sleep();
      return hold(key, input, init);
    }
    /* THE REFRESH FLOOR (the financial engine's tier, financial-engine 1.111): between two reads of one address the page
     * waits at least live.every, answered meanwhile with what the beach last said to it there, unless the person tapped
     * a moment ago or a write has landed since. 0, as before the engine, never waits */
    var every = Number(live.every), e = ECHO.get(key), now = Date.now();
    if (every > 0 && e && now - tapped > 3000 && now - (LAST.get(key) || 0) < every){ saved++; return Promise.resolve(echo(e)); }
    return send(key, input, init);
  }

  /* FOLLOWING A FAMILY (siteLive.follow) — 28 Dec 2026, lane live-pages.1, at David's word ('right now we want it to be as
   * fast and as responsive as we can'): somebody beside him said an answer through their own AI, and it never came up on
   * the crafted page they were both looking at. Each page kept its own way of looking again, every forty-five seconds or
   * never (33 of 131 never did), so this is that once, for every page, in the script they all carry. A page says:
   *
   *     siteLive.follow(FAM, function (moved) { return readMirrors().then(paintAnswers); });
   *
   * and while someone is here it asks /api/mirrors, every two seconds, whether anything of the family has changed: the
   * tag it holds goes with the question, so nothing new is a couple of hundred bytes and nothing is painted. Where
   * something has, `look` is called once, and the page's own reading of /api/mirrors in it is answered with what was just
   * heard. `moved` says what: { hands: [<whose lines>], answers, room, words }, the room its pool and the words its
   * spine or its law. follow() hands back the way to stop.
   *   WHAT THE READER IS IN THE MIDDLE OF IS THEIRS: nothing is drawn again while a box's microphone is listening, the
   * folds they had opened stay open, and the box they were writing in keeps their words and their place in them.
   *   WHAT HAS JUST BEEN SAID IS ALWAYS SEEN, on the page of its own family (siteDoorFamily, else a page at the family's
   * own name): it lights for a moment where it stands, if that is on the screen; where it stands in a drop-down
   * the reader has not opened, the drop-down's own heading lights, and nothing is opened for them. Otherwise one line at
   * the foot of the screen says so for ten seconds, whose it is and what they said, with 'See it' where there is
   * somewhere to go: a page may keep its answers behind a tile, or three sections up, and a person who has just spoken
   * looks for their words. What stands in a closed drop-down, or nowhere on the page yet, is never quoted there,
   * only whose it is, since a page may ask for your own answer first. Builder's notes, sealed lines and withdrawn ones
   * are not told. A page has none of this with data-live-note="off" on its <html>.
   *   Words of the reader's own that changed somewhere else, said through their AI, come into their box too, unless they
   * have written in it since: otherwise the box would hold the old words, ready to be sent over the new.
   *   After five minutes with nobody's hand on the page and nothing new it asks every five seconds, after ten it pauses as
   * every page does (above), and a page out of sight asks nothing until it is looked at, and then at once. A family many
   * have answered is asked less often by each, a tenth of a second for every hand past twenty, so a room of three hundred
   * asks ten times a second between them and not a hundred and fifty. Where a read fails it waits twice as long each time.
   * siteLive.every, the engine's floor, holds it back too: one line on the beach (function:financial-engine 3) slows every
   * page the day the costs call for it. */
  var LOOK = 2000, EASY = 5000, BRISK = 5 * 60 * 1000, FAMS = {};
  function famOf(key){ var m = /\/api\/mirrors\?family=([a-z0-9][a-z0-9-]{0,63})$/.exec(key || ''); return m ? m[1] : ''; }
  function fam(key){ return FAMS[key] || (FAMS[key] = { key: key, family: famOf(key), looks: [], tag: '', text: '', d: null, told: 0, moved: 0, miss: 0, busy: false, due: false, timer: 0 }); }
  function heard(key, r){
    if (!famOf(key)) return;
    var c; try { c = r.clone(); } catch(e){ return; }
    c.text().then(function(t){ take(fam(key), r.headers.get('ETag') || '', t); }).catch(function(){});
  }
  function same(a, b){ return a === b || JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b); }
  function take(f, tag, text){
    var d = JSON.parse(text), had = f.d, was = had && had.now && had.now.iso, now = d.now && d.now.iso;
    if (was && now && now < was) return;                                     // a slower answer, from before the one held
    if (had && (tag ? tag === f.tag : same([had.mirrors, had.fold, had.beside], [d.mirrors, d.fold, d.beside]))) return;
    f.d = d; f.tag = tag; f.text = text;
    if (had) changed(f, had, d);
  }
  function changed(f, had, d){
    var a = had.mirrors || {}, b = d.mirrors || {}, x = had.beside || {}, y = d.beside || {}, moved = { hands: [], answers: false, room: false, words: false };
    Object.keys(Object.assign({}, a, b)).forEach(function(h){ if (!same(a[h], b[h])) moved.hands.push(h); });
    moved.answers = moved.hands.length > 0 || !same(had.fold, d.fold);
    moved.room = !same(x['pool:' + f.family], y['pool:' + f.family]);
    moved.words = !same(x['spine:' + f.family], y['spine:' + f.family]) || !same(x['function:' + f.family], y['function:' + f.family]);
    if (!moved.answers && !moved.room && !moved.words) return;                  // another tag on the same words
    f.moved = Date.now();
    if (!f.looks.length) return;
    (function go(){
      if (hearing()){ setTimeout(go, 700); return; }                            // nothing is drawn again under somebody speaking
      var freed = letOwnGo(moved.hands), put = held();
      f.told = Date.now() + 1500;
      Promise.all(f.looks.map(function(look){
        try { return Promise.resolve(look(moved)).catch(function(){}); } catch(e){ setTimeout(function(){ throw e; }, 0); return null; }
      })).then(function(){ put(); if (f.family === facing()) tell(a, b, moved.hands, freed); });
    })();
  }
  /* the microphone of any box on the page (dictate, above) */
  function hearing(){
    return Array.prototype.some.call(document.querySelectorAll('textarea'), function(b){ try { return !!(b._dictate && b._dictate.listening && b._dictate.listening()); } catch(e){ return false; } });
  }
  /* what the reader is in the middle of: a page may make its folds and its boxes afresh when it draws, so the folds they had
   * opened are opened again, and the box they were writing in given back with their words and their place in them */
  function held(){
    function said(d){ var s = d.querySelector(':scope > summary'); return s ? plain(s.textContent).replace(/\d+/g, '#') : ''; }
    function list(){ var n = {}; return Array.prototype.map.call(document.querySelectorAll('details'), function(d){ var t = said(d); n[t] = (n[t] || 0) + 1; return { d: d, open: d.open, key: t + '|' + n[t] }; }); }
    function named(b){ return [b.getAttribute('data-at'), b.getAttribute('aria-label'), b.placeholder, b.id].join('|'); }
    var was = list().filter(function(x){ return x.open; }), box = document.activeElement;
    if (!box || !/^(TEXTAREA|INPUT)$/.test(box.tagName)) box = null;
    var name = box && named(box), words = box && box.value, from = 0, to = 0;
    try { if (box){ from = box.selectionStart; to = box.selectionEnd; } } catch(e){}
    return function(){
      var gone = was.filter(function(x){ return !x.d.isConnected; });
      if (gone.length){ var now = list(); gone.forEach(function(x){ now.forEach(function(y){ if (y.key === x.key && !y.open) y.d.open = true; }); }); }
      if (!box || box.isConnected) return;
      var next = Array.prototype.filter.call(document.querySelectorAll('textarea, input'), function(b){ return named(b) === name && inSight(b); })[0];
      if (!next || (document.activeElement && document.activeElement !== document.body)) return;
      if (next.value !== words && words) next.value = words;
      next.focus({ preventScroll: true });
      try { next.setSelectionRange(from, to); } catch(e){}
    };
  }
  function facing(){                                                          // the family this page is the face of
    if (document.documentElement.getAttribute('data-live-note') === 'off') return '';
    var d = window.siteDoorFamily && window.siteDoorFamily(), m = /^\/([a-z0-9][a-z0-9-]*)\/?$/.exec(location.pathname);
    return (d && (d.name || (typeof d === 'string' ? d : ''))) || (m && m[1]) || '';
  }
  /* the reader's own words, changed elsewhere: each box still holding what the page put there is let go, by the page's own
   * way where it has one (__forget), so the page fills it with the words that now stand */
  function letOwnGo(hands){
    var me = engineWho().toLowerCase(), n = 0;
    if (!me || !hands.some(function(h){ return h.toLowerCase() === me; })) return n;
    Array.prototype.forEach.call(document.querySelectorAll('[data-filled]'), function(el){
      var box = /^(TEXTAREA|INPUT)$/.test(el.tagName) ? el : el.querySelector('textarea');
      if (box && (box === document.activeElement || box.value !== el.getAttribute('data-filled'))) return;
      n++;
      if (typeof el.__forget === 'function'){ el.__forget(); return; }
      if (box) box.value = '';
      el.removeAttribute('data-filled');
      if (typeof el._untoken === 'function') el._untoken();
    });
    return n;
  }
  /* what has just been said, seen */
  function linesOf(b){
    var out = {};
    if (!b || typeof b !== 'object' || (b._ && typeof b._ === 'object')) return out;       // a clock's mirror is its page's own to tell
    (function walk(n, ds){
      if (typeof n === 'string'){ if (ds) out[ds] = n; return; }
      if (!n || typeof n !== 'object' || (n[9] && n[9]._ === 'gray')) return;
      if (ds && typeof n._ === 'string') out[ds] = n._;
      for (var i = 1; i <= 8; i++) if (n[i] !== undefined) walk(n[i], ds + i);             // a 9 is Builder's
    })(b, '');
    return out;
  }
  function inSight(el){ return !!(el && el.getClientRects().length && (!el.checkVisibility || el.checkVisibility({ visibilityProperty: true }))); }
  function onScreen(el){ var r = el.getBoundingClientRect(); return r.top < window.innerHeight - 30 && r.bottom > 50 && r.left < window.innerWidth && r.right > 0; }
  function plain(t){ return String(t || '').replace(/\s+/g, ' ').trim(); }
  function holding(el, words, out){
    for (var c = el.firstElementChild, any = false; c; c = c.nextElementSibling){
      if (/^(SCRIPT|STYLE|TEMPLATE|TEXTAREA|NOSCRIPT)$/.test(c.tagName) || c.className === 'site-said' || plain(c.textContent).indexOf(words) < 0) continue;
      any = true; holding(c, words, out);
    }
    if (!any && el !== document.body) out.push(el);
    return out;
  }
  function shutIn(el){ for (var d = el.closest('details:not([open])'), top = null; d; d = d.parentElement && d.parentElement.closest('details:not([open])')) top = d; return top; }
  /* where a line stands: { el } to light, shut where a closed drop-down holds it (el its heading), more the 'Read more' it
   * is folded behind; { hid } where the page keeps it behind something of its own, a tile or a tab; null where the page
   * holds it nowhere, as one that opens what others said only once you have said yours */
  function placeOf(n){
    var words = plain(n.line).replace(/^[A-Z][A-Z ]{1,24} — /, '').slice(0, 60).trim(), i, el, top, fold, more;
    if (words.length < 3) return null;
    var boxes = n.mine ? document.querySelectorAll('textarea') : [];
    for (i = 0; i < boxes.length; i++) if (plain(boxes[i].value).indexOf(words) >= 0 && inSight(boxes[i])) return { el: boxes[i], box: true };
    var els = holding(document.body, words, []);
    for (i = 0; i < els.length; i++) if (inSight(els[i])){ el = els[i].closest('li,blockquote,article'); return { el: el && el.textContent.length < 4 * n.line.length + 200 ? el : els[i] }; }
    for (i = 0; i < els.length; i++){
      top = shutIn(els[i]); el = top ? top.querySelector('summary') : els[i];
      if (top && inSight(el)) return { el: el, shut: true };
      fold = el && el.closest('[data-wf]:not([data-wf-open])');
      more = fold && Array.prototype.filter.call(document.querySelectorAll('.wf-more'), function(b){ return b._wf && b._wf.indexOf(fold) >= 0; })[0];
      if (inSight(more)) return { el: el, shut: !!top, more: more };
    }
    return els.length ? { hid: true } : null;
  }
  function glow(el){
    justCSS(); el.classList.remove('site-just'); void el.offsetWidth; el.classList.add('site-just');
    setTimeout(function(){ el.classList.remove('site-just'); }, 5200);
  }
  function tell(a, b, hands, freed){
    var me = engineWho().toLowerCase(), news = [], off = [];
    hands.forEach(function(h){
      var was = linesOf(a[h]), is = linesOf(b[h]);
      Object.keys(is).forEach(function(at){
        if (is[at] !== was[at] && plain(is[at]) && !/^WITHDRAWN\b/.test(is[at])) news.push({ who: h, mine: h.toLowerCase() === me, at: at, line: is[at] });
      });
    });
    news.slice(0, 12).forEach(function(n){
      var p = null; try { p = placeOf(n); } catch(e){}
      if (p && p.box && !freed && Date.now() - tapped < 9000) return;                        // said on this page, a moment ago
      n.place = p;
      if (p && p.el && !p.more && onScreen(p.el)) glow(p.el); else off.push(n);
    });
    var chip = off[0] && !(off[0].place && off[0].place.el) && document.querySelector('.tally[data-at="' + off[0].at.charAt(0) + (off[0].at.length > 1 ? '.' + off[0].at.slice(1) : '') + '"]');
    if (inSight(chip) && onScreen(chip)) glow(chip);
    if (off.length) say(off[0], off.length + Math.max(0, news.length - 12));
  }
  var saidBox = null, saidT = 0;
  function say(n, many){
    justCSS();
    if (!saidBox){ saidBox = document.createElement('div'); saidBox.className = 'site-said'; saidBox.setAttribute('role', 'status'); }
    if (saidBox.parentNode !== document.body) document.body.appendChild(saidBox);
    var p = n.place, card = document.createElement('div'), t = document.createElement('p'), who = document.createElement('b'), said = plain(n.line);
    if (said.length > 130) said = said.slice(0, 130).replace(/\s+\S*$/, '') + ' …';
    who.textContent = n.mine ? 'You' : n.who;
    t.appendChild(who);
    t.appendChild(document.createTextNode((p && !p.shut ? ' ‘' + said + '’' : (n.mine ? ' have' : ' has') + ' just answered') + (many > 1 ? ' · and ' + (many - 1) + ' more' : '')));
    card.appendChild(t);
    if (p && p.el){
      var go = document.createElement('button');
      go.type = 'button'; go.textContent = 'See it';
      go.addEventListener('click', function(e){
        e.stopPropagation(); hush();
        if (p.more && p.more.getAttribute('aria-expanded') !== 'true') p.more.click();
        var el = p.el.isConnected ? p.el : (placeOf(n) || {}).el;                              // a page may have drawn it again since
        if (!el) return;
        el.scrollIntoView({ block: 'center', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        glow(el);
      });
      card.appendChild(go);
    }
    card.addEventListener('click', hush);
    /* over the site's corner wherever the two would meet */
    var top = Infinity, right = 0;
    Array.prototype.forEach.call(document.querySelectorAll('.aid-more, .aid-alone'), function(e){
      var r = e.getBoundingClientRect();
      if (r.height && r.top > window.innerHeight / 2 && inSight(e)){ top = Math.min(top, r.top); right = Math.max(right, r.right); }
    });
    saidBox.style.bottom = right + 12 > (window.innerWidth - 560) / 2 && top < Infinity ? Math.round(window.innerHeight - top + 10) + 'px' : '';
    saidBox.textContent = '';
    clearTimeout(saidT);
    /* the status region stands empty a moment first, so a screen reader hears the words arrive */
    saidT = setTimeout(function(){ saidBox.appendChild(card); saidT = setTimeout(hush, 10000); }, 60);
  }
  function hush(){ clearTimeout(saidT); if (saidBox) saidBox.textContent = ''; }
  var justDone = false;
  function justCSS(){
    if (justDone) return;
    justDone = true;
    var st = document.createElement('style');
    st.setAttribute('data-site-just', '');
    st.textContent = '.site-just{outline:2px solid transparent;outline-offset:4px;animation:site-just 5s ease-out}' +
      '@keyframes site-just{0%,45%{outline-color:rgba(127,127,127,.6);background-color:rgba(127,127,127,.14)}100%{outline-color:transparent}}' +
      '.site-said{position:fixed;left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:2147482990;display:flex;justify-content:center;pointer-events:none}' +
      '.site-said>div{pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:12px;max-width:min(560px,100%);box-sizing:border-box;margin:0;padding:10px 10px 10px 16px;' +
        'border-radius:16px;border:1px solid rgba(244,243,238,.34);background:#1b1d22;color:#f4f3ee;box-shadow:0 10px 30px rgba(0,0,0,.38);' +
        'font:400 14.5px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.01em;text-align:left;text-transform:none;animation:site-said .28s ease-out}' +
      '.site-said p{margin:0;padding:0 6px 0 0;font:inherit;color:inherit;overflow-wrap:anywhere;max-width:none}.site-said b{font-weight:700;color:#8fe0ea}' +
      '.site-said button{flex:none;min-height:40px;margin:0;padding:0 14px;border-radius:999px;border:1px solid rgba(244,243,238,.4);background:transparent;color:inherit;font:600 14px/1 inherit;font-family:inherit;cursor:pointer}' +
      '.site-said button:hover{background:#2b2f38}.site-said button:focus-visible{outline:3px solid #33c2d2;outline-offset:2px}' +
      '@keyframes site-said{from{opacity:0;transform:translateY(10px)}}' +
      '@media (prefers-reduced-motion:reduce){.site-just{animation:none;outline-color:rgba(127,127,127,.6)}.site-said>div{animation:none}}' +
      '@media print{.site-said{display:none}}';
    (document.head || document.documentElement).appendChild(st);
  }

  function gap(f){
    var g = Date.now() - Math.max(last, f.moved) > BRISK ? EASY : LOOK, n = f.d ? Object.keys(f.d.mirrors || {}).length : 0;
    g = Math.max(g, n * 100);                                                  // a crowd spreads itself: ten asks a second between them
    if (Number(live.every) > g) g = Number(live.every);
    return g * Math.pow(2, Math.min(f.miss, 5)) * (.95 + Math.random() * .1);
  }
  function plan(f){ clearTimeout(f.timer); f.timer = f.looks.length ? setTimeout(function(){ turn(f); }, gap(f)) : 0; }
  function turn(f){
    if (!f.looks.length || f.busy) return;
    if (document.hidden){ f.due = true; return; }                            // asked at once when the page is next in sight
    f.busy = true; f.due = false;
    var h = { Accept: 'application/json' };
    if (f.tag) h['If-None-Match'] = f.tag;
    read(f.key, f.key, { headers: h, cache: 'no-store' })
      .then(function(r){ if (!r.ok && r.status !== 304) throw new Error('the beach answered ' + r.status); f.miss = 0; })
      .catch(function(){ f.miss++; })
      .then(function(){ f.busy = false; plan(f); });
  }
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden) Object.keys(FAMS).forEach(function(k){ if (FAMS[k].due) turn(FAMS[k]); });
  });
  live.follow = function(family, look){
    var key = keyOf('/api/mirrors?family=' + encodeURIComponent(String(family || '').trim().toLowerCase()));
    if (!famOf(key) || typeof look !== 'function') return function(){};
    var f = fam(key);
    f.looks.push(look);
    if (!f.timer && !f.busy) plan(f);
    return function(){ f.looks = f.looks.filter(function(l){ return l !== look; }); if (!f.looks.length){ clearTimeout(f.timer); f.timer = 0; } };
  };

  /* THE ENGINE (the block financial-engine; its numbers at function:financial-engine; its reading at /api/engine; 5 Dec
   * 2026, lane financial-engine): once a tab and again every five minutes while someone is here, the page asks what runs
   * for the person this device signs with (render:who), and the answer sets this wrapper's two numbers, how long a page
   * stays live with nobody there (after) and how long it waits between two reads of one address (every). Where the
   * engine's switch does not reach the person it answers 'as before', and nothing here changes. A page about one thing
   * names it (window.siteThing, <meta name="beach-thing">, or data-thing on <body>), so a ticket for that thing covers it.
   * The reading stands at window.siteEngine and is told as 'site:engine' on window; siteEngineRead() asks again now. */
  var ENGINE_KEEP = 'site:engine', ENGINE_EVERY = 5 * 60 * 1000;
  function engineWho(){
    try { var v = localStorage.getItem('render:who') || ''; return (window.cleanHandle ? window.cleanHandle(v) : String(v).replace(/[^A-Za-z0-9_-]/g, '')) || ''; }
    catch(e){ return ''; }
  }
  window.siteEngineThing = function(){ return engineThing(); };   /* the thing this page is about, for the plex bubble's ticket */
  function engineThing(){
    var m = document.querySelector('meta[name="beach-thing"]'), b = document.body;
    var named = window.siteThing || (m && m.content) || (b && b.getAttribute('data-thing')) || '';
    /* else the page's own address names it: /proposal/<name>, /walk/<name>, /text/<name>, /schematic/<name>, /games/<name>,
     * or a crafted page at /<name>; a name no law stands under matches no ticket and changes nothing */
    if (!named){
      var seg = location.pathname.replace(/\.html$/, '').split('/').filter(Boolean);
      named = /^(proposal|walk|text|schematic|games)$/.test(seg[0] || '') ? (seg[1] || '') : seg.length === 1 ? seg[0] : '';
      if (/^(engine|ticket|tickets|plex|index|welcome|proposal|walk|text)$/.test(named)) named = '';   /* the plex is no thing sold: the beach's own ticket */
    }
    return String(named).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64);
  }
  /* THE TICKET, under options on every page the engine reaches (the block financial-engine 2.1): what runs for the
   * person now, and one tap to the one ticket, /ticket, for the beach or for the thing this page is about */
  /* THE PLEX, under options on every page and for everyone (spine:plex, function:plex; ways:money 2.1): the rung the
   * person has accepted, one tap to the ladder; then, where money reaches them, the ticket and the dashboard */
  function moneyItems(r){
    r = r || window.siteEngine;
    if (!r) return;
    var menu = document.querySelector('#dd-acts .dd__menu');
    if (!menu){ setTimeout(function(){ if (document.querySelector('#dd-acts .dd__menu')) moneyItems(); }, 1500); return; }
    var p = document.getElementById('btn-plex');
    if (!p){
      p = document.createElement('button'); p.type = 'button'; p.id = 'btn-plex';
      p.addEventListener('click', function(){ location.href = '/plex'; });
      menu.appendChild(p);
    }
    var n = typeof r.plex === 'number' ? r.plex : 0;
    p.textContent = n > 0 ? 'your plex · ' + n : 'the plex · how far in you go';
    p.title = 'the ladder of how far into the beach you go: the rung you are on, and the next';
    ticketItem(r);
  }
  function ticketItem(r){
    r = r || window.siteEngine;
    if (!r || !r.runs || !(r.runs.applies || (r.law && r.law.switch === 'on'))) return;
    var menu = document.querySelector('#dd-acts .dd__menu');
    if (!menu){ setTimeout(function(){ if (document.querySelector('#dd-acts .dd__menu')) ticketItem(); }, 1500); return; }
    var t = document.getElementById('btn-ticket');
    if (!t){
      t = document.createElement('button'); t.type = 'button'; t.id = 'btn-ticket';
      t.addEventListener('click', function(){ var th = engineThing(); location.href = '/ticket?for=' + (th || 'beach'); });
      menu.appendChild(t);
      /* the dashboard beside it: every ticket on the person's things (ways:money 2.3) */
      var d = document.createElement('button'); d.type = 'button'; d.id = 'btn-tickets'; d.textContent = 'your tickets';
      d.title = 'every ticket on the things you made, and on the hands you follow';
      d.addEventListener('click', function(){ location.href = '/tickets'; });
      menu.appendChild(d);
    }
    var tk = (r.tickets || [])[0], when = tk ? new Date(tk.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';
    t.textContent = r.runs.tier === 'covered' ? 'ticket · live until ' + when : 'ticket · yours is free';
    t.title = r.runs.tier === 'covered' ? 'your pages are kept live; tap to pay for this, keep the beach live, or give a ticket' : 'your ticket to the beach is free; tap to pay for this, or to keep the beach live for everyone';
  }
  function engineApply(r){
    if (!r || !r.runs) return;
    window.siteEngine = r;
    moneyItems(r);
    if (r.runs.applies){
      if (r.runs.idleMs > 0) live.after = r.runs.idleMs;
      live.every = r.runs.everyMs > 0 ? r.runs.everyMs : 0;
    }
    try { window.dispatchEvent(new CustomEvent('site:engine', { detail: r })); } catch(e){}
  }
  function engineRead(){
    var who = engineWho(), thing = engineThing();
    var q = '/api/engine' + (who ? '?handle=' + encodeURIComponent(who) + (thing ? '&thing=' + thing : '') : '');
    try {
      var kept = JSON.parse(sessionStorage.getItem(ENGINE_KEEP) || 'null');
      if (kept && kept.q === q && Date.now() - kept.at < ENGINE_EVERY){ engineApply(kept.r); return; }
    } catch(e){}
    next.call(window, q, { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function(res){ return res.ok ? res.json() : null; })
      .then(function(r){
        if (!r) return;
        try { sessionStorage.setItem(ENGINE_KEEP, JSON.stringify({ q: q, at: Date.now(), r: r })); } catch(e){}
        engineApply(r);
      }, function(){});
  }
  window.siteEngineRead = function(){ try { sessionStorage.removeItem(ENGINE_KEEP); } catch(e){} engineRead(); };
  if (/^https:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', engineRead); else engineRead();
    setInterval(function(){ if (!asleep) engineRead(); }, ENGINE_EVERY);
  }

  /* the button: dark in both registers, at the foot, above the page and below the beach's own button */
  var CSS =
    '.site-live{position:fixed;left:16px;right:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:2147483000;' +
      'display:flex;justify-content:center;margin:0;padding:0;pointer-events:none}' +
    '.site-live button{pointer-events:auto;display:inline-flex;align-items:center;gap:10px;max-width:100%;box-sizing:border-box;' +
      'min-height:44px;margin:0;padding:10px 18px;border-radius:999px;border:1px solid rgba(244,243,238,.34);background:#1b1d22;' +
      'color:#f4f3ee;cursor:pointer;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.01em;' +
      'text-align:left;text-transform:none;box-shadow:0 10px 30px rgba(0,0,0,.38);transition:opacity .3s ease;' +
      '-webkit-tap-highlight-color:transparent}' +
    '.site-live button:hover{background:#262931}' +
    '.site-live button:focus-visible{outline:3px solid #33c2d2;outline-offset:3px}' +
    '.site-live svg{flex:none;width:14px;height:14px}' +
    '.site-live.is-going button{opacity:0}' +
    '@media (prefers-reduced-motion:reduce){.site-live button{transition:none}}';
  var box = null, btn = null, showT = 0, goneT = 0;
  function words(){
    var m = Math.round(Number(live.after) / 60000);
    return 'No tap, key or scroll here for ' + (m >= 2 ? m + ' minutes' : m === 1 ? 'a minute' : 'a while') +
      ', so this page stopped reading the beach (' + saved + (saved === 1 ? ' read' : ' reads') +
      ' not sent). Anything you do here starts it again.';
  }
  function show(){
    if (!document.body) return;
    if (!box){
      var st = document.createElement('style');
      st.setAttribute('data-site-live', '');
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
      box = document.createElement('div');
      box.className = 'site-live';
      box.setAttribute('role', 'status');
    }
    if (box.parentNode !== document.body) document.body.appendChild(box);
    clearTimeout(goneT);
    box.classList.remove('is-going');
    if (btn && btn.parentNode === box){ btn.title = words(); return; }
    clearTimeout(showT);
    /* the status region stands empty a moment first, so a screen reader hears the words arrive */
    showT = setTimeout(function(){
      if (!asleep) return;
      if (!btn){
        btn = document.createElement('button');
        btn.type = 'button';
        btn.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2.2" y="1.5" width="3.4" height="11" rx="1" fill="#e7b24c"/>' +
          '<rect x="8.4" y="1.5" width="3.4" height="11" rx="1" fill="#e7b24c"/></svg><span>Paused · tap to refresh</span>';
        btn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); live.wake(); });
      }
      btn.title = words();
      box.appendChild(btn);
    }, 60);
  }
  /* it fades and stays a moment, so the tap that woke the page lands on it and not on what lies beneath */
  function hide(){
    clearTimeout(showT);
    if (!box || !btn || btn.parentNode !== box) return;
    box.classList.add('is-going');
    clearTimeout(goneT);
    goneT = setTimeout(function(){
      if (!asleep && btn.parentNode === box) box.removeChild(btn);
      box.classList.remove('is-going');
    }, 1200);
  }
})();
