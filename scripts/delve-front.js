  /* ---------- LEVELS, ON THE PAGE (lane delve-levels.1, 24 Dec 2026) ----------
     Inlined by scripts/build-delve.mjs into keel's ui, before the play-together layer. The engine that reads and plays a level
     is scripts/delve-levels.js; this is what a player meets of it: which level to go to (▲ and ▼ on the front, the level
     itself alive behind the title), its words in place of the keep's, and its stairs, on one phone, for keel's party.
     WHERE A LEVEL COMES FROM: its cartridge on the beach, cartridge:<name>, read when it is chosen, the copy built into this
     page standing until it answers and wherever it cannot; more levels than those built in are named, a line each, at
     levels:delve ('fungal: cartridge:fungal'), and any cartridge at all plays at ?level=<name>, so a maker tries a new one,
     and sends it to friends, with no page to change. */
  var CARTS = {/*CARTRIDGES*/};
  var LEVEL = (function () {
    'use strict';
    var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach', NAME = /^[a-z][a-z0-9-]{0,17}$/, asked = {}, want = '', checking = false, listeners = [];
    Object.keys(CARTS).forEach(function (n) { Levels.add(n, CARTS[n]); });
    var known = function (n) { return n === Levels.KEEP || !!Levels.LEVELS[n]; };
    /* from the highest to the deepest: a cartridge says what it stands above or below */
    function height(n, seen) { if (n === Levels.KEEP) return 0; var S = (Levels.LEVELS[n] || {}).stands; seen = seen || {}; if (!S || seen[n]) return -50; seen[n] = 1; return known(S.of) ? height(S.of, seen) + (S.side === 'above' ? 1 : -1) : -50; }
    function list() { return [Levels.KEEP].concat(Object.keys(Levels.LEVELS)).sort(function (a, b) { return height(b) - height(a) || (a < b ? -1 : 1); }); }
    function words(n) { return (Levels.LEVELS[n] || {}).words || {}; }
    function title(n) { return Levels.titleOf(n); }
    var KEEPS = { enter: 'Enter the keep', hello: 'The Sunken Keep. Torches burn down: keep a spare.', out: 'Out into the air', lost: 'The dark keeps them', where: 'in the keep', place: 'The keep', story: 'A torch, a small party, and whatever waits in the Sunken Keep.' };
    function say(n, k) { if (n === Levels.KEEP) return KEEPS[k] || ''; var L = Levels.LEVELS[n] || {}, w = words(n); return w[k] || (k === 'enter' ? 'Enter ' + title(n) : k === 'hello' ? title(n) + '.' : k === 'story' ? firstLine(L.story) : k === 'where' ? 'in ' + title(n) : k === 'place' ? title(n) : KEEPS[k] || ''); }
    function firstLine(s) { var m = /^.{20,150}?[.:](?=\s|$)/.exec(String(s || '')); return m ? m[0].replace(/:$/, '.') : String(s || '').slice(0, 140); }

    /* a cartridge from the beach: taken where it reads clean and its map can be walked, else what is here already stands */
    function fetchBlock(b) { return fetch(BEACH + '?block=' + encodeURIComponent(b), { cache: 'no-store', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }); }
    function sound(L) { if (!L) return false; try { var d = Levels.make(L.name, 7); return !!(d && d.walk.ok); } catch (e) { return false; } }
    function take(n, raw) {
      var had = Levels.LEVELS[n]; if (!raw || (had && had.digest === Levels.digestOf(raw))) return !!had;
      var L = null; try { L = Levels.add(n, raw); } catch (e) { L = null; }
      if (sound(L)) return true;
      if (had) Levels.install(had); else delete Levels.LEVELS[n];
      return !!had;
    }
    var none = {};   // names the beach holds no cartridge for
    function load(n, again) {   // resolves true where the level can be played
      if (n === Levels.KEEP) return Promise.resolve(true);
      if (!NAME.test(n || '')) return Promise.resolve(false);
      if (asked[n] && !again) return asked[n];
      return asked[n] = fetchBlock('cartridge:' + n).then(function (raw) { none[n] = !raw; return take(n, raw); }).then(function (ok) { if (ok) told(); return ok; });
    }
    function told() { listeners.forEach(function (f) { try { f(); } catch (e) { /* the page's */ } }); }

    /* which level: what the address names, else what was last played */
    function pick(n) { if (!known(n)) return false; settings.level = n; save(); if (n !== Levels.KEEP) load(n); told(); return true; }
    function now() { return known(settings.level) ? settings.level : Levels.KEEP; }
    try { var q = new URLSearchParams(location.search); want = String(q.get('level') || '').toLowerCase(); checking = q.has('check') && NAME.test(want); } catch (e) { want = ''; }
    if (want && known(want)) settings.level = want; else if (NAME.test(want)) load(want).then(function (ok) { if (ok) { pick(want); if (modal === 'title') attract(); } else if (!checking) toast(none[want] ? 'There is no level called ' + want + ' on the beach.' : 'The level ' + want + ' cannot be played as it stands. Its maker can see why at this link with &check after it.'); });
    if (now() !== Levels.KEEP) load(now());
    fetchBlock('levels:delve').then(function (b) {   // the levels offered besides those built in, a line each
      if (!b) return; for (var d = 1; d <= 9; d++) { var s = typeof b[d] === 'string' ? b[d] : b[d] && b[d]._, m = /^\s*([a-z][a-z0-9-]{0,17})\s*:/.exec(s || ''); if (m && !known(m[1])) load(m[1]); }
    });

    /* FOR A LEVEL'S MAKER, at ?level=<name>&check: the engine's own report on the cartridge as it stands on the beach at this
       moment (Levels.report), to copy back to the AI that is making it, and to ask for again after each change */
    function check(n) {
      var box = $('#lvlCheck');
      if (!box) {
        box = document.createElement('div'); box.id = 'lvlCheck'; box.className = 'box'; box.style.zIndex = 95;
        box.innerHTML = '<div class="box-in" role="dialog" aria-label="This level, checked" style="width:min(100%,600px);max-height:88vh"><h3></h3><pre tabindex="0" style="margin:0;flex:1 1 auto;overflow:auto;white-space:pre-wrap;font:14px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink);user-select:text;-webkit-user-select:text"></pre><div class="acts" style="margin:0"><button class="act" data-c="play">Play it</button><button class="act ghost" data-c="copy">Copy this for your AI</button><button class="act ghost" data-c="again">Check again</button></div></div>';
        document.body.appendChild(box);
        box.addEventListener('click', function (e) {
          var b = e.target.closest('[data-c]'), pre = box.querySelector('pre'); if (!b) return; var c = b.getAttribute('data-c');
          if (c === 'again') check(want);
          else if (c === 'play') { box.hidden = true; load(want, true).then(function (ok) { if (ok) { pick(want); if (modal === 'title') attract(); } }); }
          else {
            var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy this for your AI'; }, 1600); }, mark = function () { var r = document.createRange(), g = getSelection(); r.selectNodeContents(pre); g.removeAllRanges(); g.addRange(r); };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(done, mark); else mark();
          }
        });
      }
      var pre2 = box.querySelector('pre'), play = box.querySelector('[data-c=play]'); box.hidden = false; box.querySelector('h3').textContent = 'Checking ' + n + '…'; pre2.textContent = ''; play.hidden = true;
      return fetchBlock('cartridge:' + n).then(function (raw) {
        if (!raw) { box.querySelector('h3').textContent = 'No such level yet'; pre2.textContent = 'There is no block called cartridge:' + n + ' on the beach (https://beach.happyseaurchin.com), or it could not be read just now.\n\nHow a level is written stands there at ways:cartridge.'; return; }
        var L = Levels.read(n, raw), r = Levels.report(L, 16);
        box.querySelector('h3').textContent = L.title + (r.clean ? ': ready' : r.ok ? ': it plays, with something to put right' : ': not to be played yet'); pre2.textContent = r.lines.join('\n'); play.hidden = !r.ok;
      });
    }
    if (checking) setTimeout(function () { check(want); }, 0);

    /* ---------- one phone: a party goes from level to level together, each level kept as it was left ---------- */
    var kept = {}, gone = [];
    function fresh(name) { kept = {}; gone = []; kept.at = name; }
    function pass(e, to) {
      var w0 = world, from = Levels.nameOf(w0), end = w0.ch(e.x, e.y) === '>' ? 'down' : 'up', up = w0.standing.bind(w0), going = w0.heroes.filter(up);
      if (going.some(function (h) { return Math.hypot(h.x - e.x - 0.5, h.y - e.y - 0.5) > 4.5; })) { toast('Gather everyone who is standing at the stairs first.'); return; }
      load(to).then(function (ok) {
        if (!ok || world !== w0) return;
        var w1 = kept[to] || Levels.world(to, { party: ['fighter'], seed: (Math.random() * 1e9) | 0 }), here = kept[to] ? w1.heroes.filter(function (h) { return !h.gone; }) : [];
        w0.heroes = w0.heroes.filter(function (h) { return !up(h); }); kept[from] = w0;   // whoever lies fallen lies there still
        w1.heroes = here.concat(going).sort(function (a, b) { return World.util.ORDER.indexOf(a.cls) - World.util.ORDER.indexOf(b.cls); });
        going.forEach(function (h) { h.bag.concat(h.light ? [h.light] : []).forEach(function (it) { it.id = w1.nextId++; }); h.act = null; h.path = null; h.ctrl = { m: 'idle' }; h.vx = h.vy = h.dvx = h.dvy = 0; h.forced = false; h.heldT = 0; h.slowT = 0; Levels.stand(w1, h, end === 'down' ? 'up' : 'down'); });
        w1.t = Math.max(w1.t, w0.t); w1.partyMode = w0.partyMode; w1.sel = going.some(function (h) { return h.id === w0.sel; }) ? w0.sel : going[0].id; w1.crumbs = []; w1.ev.length = 0;
        world = w1; kept[to] = w1; w1.computeLight(false); view.attach(w1); view.cam.free = false; view.cam.focus = 0.7; hideAll(); modal = null; buildCards(); hudT = 0; layout(); toast(say(to, 'hello')); tipQueue = tips(to).concat(tipQueue);
      });
    }
    /* the end counts the whole delve, every level of it */
    function whole(o) { Object.keys(kept).forEach(function (n) { var w = kept[n]; if (n === 'at' || !w || w === world || !w.foes) return; o.foes += w.foes.length; o.slain += w.foes.filter(function (f) { return f.dead; }).length; w.heroes.forEach(function (h) { o.party.push({ id: h.id, name: h.name, out: false, dead: h.dead, down: h.down }); }); }); return o; }
    var told2 = {};
    function tips(n) { var L = Levels.LEVELS[n]; if (!L || (told2[n] && Date.now() - told2[n] > 1500)) return []; told2[n] = told2[n] || Date.now(); return L.tips.slice(); }   // a level's own, the first time it is entered

    return { now: now, pick: pick, list: list, known: known, title: title, say: say, load: load, take: take, pass: pass, fresh: fresh, whole: whole, tips: tips, check: check, height: height, on: function (f) { listeners.push(f); }, small: function (n) { return n !== Levels.KEEP && Levels.LEVELS[n] ? 9 : 20; } };
  })();

  /* ---------- the front: ▲ and ▼ beside the level's name, the level alive behind it ---------- */
  (function () {
    var st = document.createElement('style');
    st.textContent = [
      '#lvl{display:flex;align-items:center;gap:8px}#lvl button{flex:none;width:52px;height:52px;border-radius:14px;border:1px solid var(--edge);background:rgba(29,25,20,.9);font-size:18px;line-height:1}#lvl button:disabled{opacity:.25;cursor:default}',
      '#lvl .nm2{flex:1 1 auto;padding-left:12px}#lvl .nm2 b{display:block;font:600 clamp(21px,6vw,27px)/1.1 var(--serif);text-shadow:0 1px 4px #000}#lvl .nm2 span{display:block;margin-top:3px;font-size:13px;line-height:1.3;color:#d9cfb9;text-shadow:0 1px 3px #000,0 0 10px #000;text-wrap:balance}',
      '#title #lvl+.sub{display:none}#title h1{font-size:clamp(48px,13vw,92px)}',
      '@media (max-width:440px){#title #picker{grid-template-columns:repeat(3,minmax(0,1fr))}#title .pick{flex-direction:column;align-items:center;gap:5px;padding:9px 6px}#title .pick span:last-child{display:none}#title .pick b{font-size:14.5px}#title .small{display:none}}'
    ].join('\n');
    document.head.appendChild(st);
    var row = document.createElement('div'); row.id = 'lvl'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Which level');
    row.innerHTML = '<div class="nm2" aria-live="polite"><b></b><span></span></div><button type="button" data-d="-1" aria-label="The level above">▲</button><button type="button" data-d="1" aria-label="The level below">▼</button>';
    var sub = $('#title .sub'); sub.parentNode.insertBefore(row, sub);
    function draw() {
      var ls = LEVEL.list(), n = LEVEL.now(), i = ls.indexOf(n), b = row.querySelectorAll('button');
      row.querySelector('b').textContent = LEVEL.title(n); row.querySelector('span').textContent = LEVEL.say(n, 'story');
      b[0].disabled = i <= 0; b[1].disabled = i >= ls.length - 1; $('#go').textContent = LEVEL.say(n, 'enter');
    }
    row.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var ls = LEVEL.list(), n = ls[ls.indexOf(LEVEL.now()) + +b.getAttribute('data-d')]; if (n) { LEVEL.pick(n); attract(); layout(); } });
    LEVEL.on(draw); draw();
  })();
