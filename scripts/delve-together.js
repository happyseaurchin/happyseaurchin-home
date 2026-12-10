  /* ---------- PLAY TOGETHER: a hero each, on your own phones (lane delve.1, 10 Dec 2026) ----------
     Hosted at /games/delve (scripts/build-delve.mjs), at David's word: 'plug it into the beach so that it's multiplayer
     is enabled … so that I can invite, for example, Matthew to play and James to play and potentially other people'.
     keel built the world to take commands so that a phone per character could drive it later (the page's PLUG note;
     game-universe:keel 1.2: 'a party of bodies with one hand each'): this is that step, his world, drawing and touch
     untouched but for the lines scripts/build-delve.mjs names.
     THE WAY IN is the site's lobby (games/lobby.js), three phases: ONLINE (Play online, above keel's own choice of party),
     INVITE (the link, a friend's code, who is here, each player seated on a hero of the party, a tap on a free hero moving
     you there), PLAY (Delve starts the delve on every phone at once). A hero nobody takes goes down with whoever presses
     Delve, who switches between their heroes as on one phone; with 'Only those taken' it stays at the top of the stairs.
     THE DELVE: whoever presses Delve hosts. The host's phone runs keel's world sixty steps a second and sends what moves
     thirty times a second to every phone joined directly (the room plug's unordered channel), and what is carried, opened
     and found whenever it changes (the ordered one). Every other phone keeps a copy of the same keep, built from the same
     seed, whose commands go to the host instead of moving it: keel's own drags, taps, flicks and the pack's buttons, for
     that phone's hero alone. It draws the host's world a little behind, interpolated, with its own light and its own map
     of what the party has seen. What a hero meets (a chest opened, a locked door, the stairs) asks the phone that holds
     that hero. A friend who arrives during a delve takes a free hero there and then, or watches; a player who leaves hands
     their hero back; the host leaving ends the delve. */
  var NETD = (function () {
    'use strict';
    var D = { on: false, route: function () {}, frame: function () {}, again: function () { return false; }, toTitle: function () { return false; }, menu: function () { return false; } };
    var L = window.GameLobby;
    if (!L) return D;
    var room = function () { return window.beachRoom || null; };
    var ORDER = World.util.ORDER, angDiff = World.util.angDiff;
    var SNAP = 2, DELAY = 0.08, SLOW_EVERY = 0.25;   // thirty a second; drawn a little behind the host's clock
    var ORIG = {};
    ['cmdSelect', 'cmdDrag', 'cmdDragEnd', 'cmdGoto', 'cmdAttack', 'cmdDefend', 'cmdFlick', 'cmdInteract', 'cmdParty', 'setStance', 'take', 'put', 'drop', 'give', 'use', 'doorAction', 'socketDone', 'leave'].forEach(function (k) { ORIG[k] = World.prototype[k]; });
    /* the pack's 'Set the light down here', as keel wrote it inline, made a world act so it can cross to the host */
    World.prototype.setDown = function (h) { var Lt = h && h.light; if (!Lt) return; h.light = null; this.dropLight(h.x, h.y, Lt); this.applyStance(h, h.cls === 'rogue' ? 'dagger' : null); };
    var COSMETIC = { snd: 1, word: 1, num: 1, fx: 1, msg: 1 };
    var LOCAL = { stance: 1, take: 1, put: 1, drop: 1, give: 1, use: 1, setdown: 1 };   // already shown on the phone that did them
    var r1 = function (v) { return Math.round((+v || 0) * 10) / 10; }, r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
    var lerp = function (a, b, k) { return a + (b - a) * k; };
    var byId = function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; };
    var heroName = function (k) { return (DATA.HEROES[k] || { name: k }).name; };
    var listOf = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };

    /* ---------- the page's own pieces, made here so keel's markup stands as built ---------- */
    var css = document.createElement('style');
    css.textContent = [
      '.dv-front{margin:2px 0 4px}',
      '#dvCount{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:3;font:600 clamp(56px,16vw,96px)/1 var(--serif);color:var(--ink);text-shadow:0 2px 30px rgba(224,112,42,.5);pointer-events:none;text-align:center;opacity:0;transition:opacity .3s}',
      '#dvCount.on{opacity:1}#dvCount small{display:block;font:italic 400 19px/1.35 var(--serif);color:var(--ink);text-shadow:0 1px 3px #000,0 0 18px #000;margin-top:10px;max-width:80vw}',
      '#dvWait{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 64px);padding:5px 12px;border-radius:999px;background:rgba(224,112,42,.18);border:1px solid var(--ember);color:var(--ember2);font-size:13px;white-space:nowrap}',
      '.card .who{display:block;font-size:10.5px;line-height:1.1;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.card.theirs{border-style:dashed}.card.theirs .who{color:var(--ember2)}'
    ].join('\n');
    document.head.appendChild(css);
    var count = document.createElement('div'); count.id = 'dvCount'; count.setAttribute('aria-live', 'polite'); document.body.appendChild(count);
    var wait = document.createElement('div'); wait.id = 'dvWait'; wait.hidden = true; wait.textContent = 'Waiting for the host’s phone…'; $('#hud').appendChild(wait);
    function flash(html, ms) { count.innerHTML = html || ''; count.classList.toggle('on', !!html); clearTimeout(flash.t); if (html && ms) flash.t = setTimeout(function () { flash(''); }, ms); }
    var MENU = { restart: $('#menu [data-m=restart]'), title: $('#menu [data-m=title]') }, MENU_WORDS = { title: MENU.title.textContent };
    var END = { again: $('#again'), toTitle: $('#toTitle') }, END_WORDS = { again: END.again.textContent, toTitle: END.toTitle.textContent };
    function solo() {   // keel's own words back, for a party on one phone
      MENU.restart.hidden = false; MENU.title.textContent = MENU_WORDS.title;
      END.again.textContent = END_WORDS.again; END.toTitle.textContent = END_WORDS.toTitle;
      ['#pause', '#follow', '#stance', '#packBtn'].forEach(function (s) { $(s).hidden = false; });
    }

    /* ---------- who plays which hero: the lobby's groups, a hero each ---------- */
    /* everyone seated in turn by id, the same on every phone: a hero someone tapped is theirs (the lower id's, if two
       tapped one together), everyone else on the hero of their turn if it is free, else the first free one, and anyone
       past three watches. A held hero is no button (the lobby's full), so a tap only ever moves you onto a free one. */
    function heroGroups(ps) {
      var sorted = ps.slice().sort(byId), at = {}, by = {};
      sorted.forEach(function (p) { var k = String(p.pick == null ? '' : p.pick); if (ORDER.indexOf(k) >= 0 && !by[k]) { by[k] = p.id; at[p.id] = k; } });
      sorted.forEach(function (p, i) {
        if (at[p.id]) return;
        var k = !by[ORDER[i % ORDER.length]] ? ORDER[i % ORDER.length] : ORDER.filter(function (c) { return !by[c]; })[0];
        if (k) { by[k] = p.id; at[p.id] = k; }
      });
      var out = ORDER.map(function (k) { return { key: k, team: ORDER.indexOf(k), name: heroName(k), color: DATA.HEROES[k].color, ids: by[k] ? [by[k]] : [], full: !!by[k] }; });
      var w = sorted.filter(function (p) { return !at[p.id]; }).map(function (p) { return p.id; });
      if (w.length) out.push({ key: 'watch', team: null, name: 'Watching', color: null, ids: w, full: true, watch: true });
      return out;
    }
    function seatLine() {
      var ps = lobby.players(), s = lobby.settings(), gs = heroGroups(ps);
      var free = gs.filter(function (g) { return ORDER.indexOf(g.key) >= 0 && !g.ids.length; }).map(function (g) { return g.name.toLowerCase(); });
      if (s.party === 'taken') return free.length ? 'without the ' + listOf(free) : 'a hero each';
      if (ps.length <= 1) return 'you lead all three';
      return free.length ? 'a hero each · the ' + listOf(free) + (free.length > 1 ? ' come too' : ' comes too') : 'a hero each';
    }

    /* ---------- the round's state ---------- */
    var RD = null, NET = { seen: null };
    var roundOn = function () { return !!(RD && !RD.done); };
    var seenOn = function () { return !!(NET.seen && Date.now() - NET.seen.at < 5000); };
    Object.defineProperty(D, 'on', { get: roundOn });
    var me = function () { return lobby ? String(lobby.me() || '') : ''; };
    var handsOf = function (pid) { return (RD && RD.hands[pid]) || []; };
    var owns = function (pid, hid) { return handsOf(pid).indexOf(hid) >= 0; };
    var holderOf = function (hid) { if (!RD) return null; var ks = Object.keys(RD.hands); for (var i = 0; i < ks.length; i++) if (RD.hands[ks[i]].indexOf(hid) >= 0) return ks[i]; return null; };
    var inRound = function (pid) { return !!(RD && (RD.hands[pid] || RD.watch.indexOf(pid) >= 0)); };
    var nameOfP = function (pid) { return (RD && RD.names[pid]) || (lobby && lobby.nameOf(pid)) || 'A friend'; };
    function whose(hid) {
      var pid = holderOf(hid);
      if (!handsOf(me()).length) toast('You are watching this delve.');
      else if (pid && pid !== me()) toast(nameOfP(pid) + ' plays the ' + heroName(hid).toLowerCase() + '.');
    }

    /* ---------- the lobby: online, invite, play ---------- */
    var frontSlot = document.createElement('div'); frontSlot.className = 'dv-front';
    { var tin = $('#title .tin'), picker = $('#picker'); if (tin && picker) tin.insertBefore(frontSlot, picker); }
    var lobby = L.make({
      game: 'delve', title: 'Delve', thing: 'hero', play: 'Delve', max: 3,
      settings: [
        { id: 'party', label: 'Who goes down', choices: [['all', 'All three'], ['taken', 'Only those taken']], def: 'all',
          note: function (v) { return v === 'taken' ? 'only the heroes taken here go down: fewer hands, a harder keep.' : 'a hero nobody here takes goes down too, played by whoever presses Delve, who switches between their heroes as on one phone.'; } }
      ],
      groups: heroGroups, pick: true, nameGroups: false, needReady: true,
      inviteText: 'Come down into the Sunken Keep with me: a hero each, on our own phones.',
      theme: { '--lb-bg': 'rgba(22,18,14,.97)', '--lb-ink': '#ece3cf', '--lb-mute': '#a99d88', '--lb-line': 'rgba(236,227,207,.16)', '--lb-chip': 'rgba(236,227,207,.05)', '--lb-accent': '#e0702a', '--lb-on': '#1a0d05', '--lb-disp': '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', '--lb-font': 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif' },
      front: { into: frontSlot, label: 'Play online', small: 'with friends, a hero each, on your own phones' },
      status: function () {
        if (roundOn()) return { line: 'delving', busy: 'A delve is on.' };
        if (seenOn()) return { line: 'a delve is on', play: 'Join them', playLine: 'a free hero, or watch' };
        return lobby && lobby.joined() ? { playLine: seatLine() } : null;
      },
      onPlay: function (ctx) {
        if (seenOn() && !roundOn()) { var h = room(); if (h) h.send('dc', { n: NET.seen.n, c: ['join'] }, { to: NET.seen.from }); lobby.float('Joining the delve…'); return; }
        startRound(ctx);
      },
      onPhase: function (p) {
        if (p === 'invite') { $('#title').hidden = true; }
        if (p === 'front') { if (roundOn()) quit(true); solo(); showTitle(); }
      }
    });

    /* ---------- a start: whoever presses Delve hosts; the heroes nobody takes go with them ---------- */
    function startRound(ctx) {
      var h = room(); if (!h || !lobby.joined()) return;
      var mine = me(), s = (ctx && ctx.settings) || lobby.settings(), ps = (ctx && ctx.players) || lobby.players();
      var gs = heroGroups(ps), hands = {}, names = {}, party = [];
      ps.forEach(function (p) { names[p.id] = p.me ? lobby.name() : p.name; });
      gs.forEach(function (g) { if (ORDER.indexOf(g.key) >= 0 && g.ids.length) { (hands[g.ids[0]] = hands[g.ids[0]] || []).push(g.key); party.push(g.key); } });
      if (s.party !== 'taken') ORDER.forEach(function (k) { if (party.indexOf(k) < 0) { (hands[mine] = hands[mine] || []).push(k); party.push(k); } });
      party = ORDER.filter(function (k) { return party.indexOf(k) >= 0; });
      if (!party.length) { lobby.float('Take a hero first.'); return; }
      var watch = [].concat.apply([], gs.filter(function (g) { return g.watch; }).map(function (g) { return g.ids; }));
      var n = Date.now() * 10 + Math.floor(Math.random() * 10), seed = (Math.random() * 2147483647) >>> 0;
      h.start({ 'in': 3000, body: { dv: 1, n: n, seed: seed, party: party, hands: hands, names: names, watch: watch, dungeon: 'keep' } });
    }
    function onStart(x) {
      var b = x && x.body;
      if (!b || b.dv !== 1 || !lobby.joined()) return;
      if (RD && !RD.done) {   // two starts crossing in their countdown: the lower id's stands; a delve under way stands
        if (RD.phase === 'count' && String(x.from) < String(RD.host)) end(true); else return;
      }
      begin(b, String(x.from), x.at, 'count');
    }

    /* ---------- the delve, on every phone ---------- */
    function begin(b, from, at, ph) {
      var mid = me();
      RD = { n: b.n, host: from, isHost: from === mid, b: b, hands: JSON.parse(JSON.stringify(b.hands || {})), watch: (b.watch || []).slice(), names: Object.assign({}, b.names || {}),
        at: at, phase: ph, done: false, snaps: [], offs: [], offset: null, lastHeard: 0, acc: 0, steps: 0, out: [], slowV: 0, slowSig: '', slowAt: 0, beaconAt: 0, pend: null, pendAt: 0, gotSnap: false, packSig: '' };
      NET.seen = null;
      lobby.phase('play');
      newGame(b.party, b.seed);   // keel's own start: the keep, the view, the plates; the same seed on every phone, so the same keep
      dress();
      if (RD.isHost) hostWorld(); else mirror(world);
      seat(true);
      if (!RD.isHost && !inRound(mid)) { var h = room(); if (h) h.send('dc', { n: RD.n, c: ['join'] }, { to: RD.host }); }
      if (ph === 'count') {
        modal = 'count';
        (function tick() {
          if (!RD || RD.done || RD.n !== b.n) return;
          var left = RD.at - Date.now();
          if (left > 0) { flash(String(Math.ceil(left / 1000)) + '<small>' + esc(heldWords()) + '</small>'); setTimeout(tick, Math.min(250, left)); return; }
          flash('Down you go', 900); RD.phase = 'play'; if (modal === 'count') modal = null;
        })();
      } else { var ks0 = handsOf(mid); flash((ks0.length ? esc(heroName(ks0[0])) : 'Watching') + '<small>' + esc(heldWords()) + '</small>', 3200); RD.phase = 'play'; }
    }
    function heldWords() {
      var ks = handsOf(me());
      if (!ks.length) return 'You watch this delve: a hero comes free if someone leaves.';
      var others = Object.keys(RD.hands).filter(function (p) { return p !== me(); }).map(nameOfP);
      return 'You are the ' + listOf(ks.map(function (k) { return heroName(k).toLowerCase(); })) + (others.length ? ', with ' + listOf(others) : '');
    }
    /* the page dressed for a delve across phones: no pause (the keep runs for everyone), keel's menu ending or leaving it */
    function dress() {
      $('#pause').hidden = true;
      MENU.restart.hidden = true;
      END.again.textContent = 'Again'; END.toTitle.textContent = 'Players';
      wait.hidden = true;
    }
    /* who holds what, told to the world and the plates; with 'first', the camera finds this phone's own hero */
    function seat(first) {
      var mid = me(), ks = handsOf(mid), w = world;
      w.own = ks.slice();
      if (RD.isHost) { w.held = {}; Object.keys(RD.hands).forEach(function (pid) { if (pid !== mid) RD.hands[pid].forEach(function (k) { w.held[k] = true; }); }); }
      var cur = w.hero(w.sel);
      if (ks.indexOf(w.sel) < 0 || (cur && !w.standing(cur) && ks.some(function (k) { return w.standing(w.hero(k)); }))) {
        var next = ks.filter(function (k) { return w.standing(w.hero(k)); })[0] || ks[0];
        if (next) { w.sel = next; var nh = w.hero(next); if (nh) w.crumbs = [{ x: nh.x, y: nh.y }]; first = true; }
      }
      if (first) { var h0 = w.hero(w.sel) || w.heroes[0]; if (h0) { view.cam.x = h0.x; view.cam.y = h0.y; view.cam.focus = 0.7; view.cam.free = false; } }
      var none = !ks.length;
      $('#stance').hidden = none; $('#packBtn').hidden = none;
      $('#follow').hidden = !(RD.isHost && ks.length > 1);
      Array.prototype.forEach.call(document.querySelectorAll('#party .card'), function (c) {
        var id = c.getAttribute('data-id'), pid = holderOf(id), mineC = pid === mid, wEl = c.querySelector('.who');
        if (!wEl) { wEl = document.createElement('small'); wEl.className = 'who'; c.querySelector('.cb').appendChild(wEl); }
        wEl.textContent = !pid ? '' : mineC ? 'you' : nameOfP(pid);
        c.classList.toggle('theirs', !!pid && !mineC);
      });
      if (first) {
        tipQueue = ks.length === 1 ? ['You are the ' + heroName(ks[0]).toLowerCase() + '. Drag to move; drag far to run.', 'Tap a foe to strike. Run at it first for a heavier blow.', 'Tap yourself to defend. Your portrait opens your pack.']
          : ks.length ? tipQueue : ['You are watching. Drag the map to look around.'];
      }
      hudT = 0; layout();
    }

    /* ---------- the host's own phone: its world, kept to its own heroes ---------- */
    function hostWorld() {
      var w = world;
      ['cmdDrag', 'cmdDragEnd', 'cmdGoto', 'cmdAttack', 'cmdDefend', 'cmdFlick', 'cmdInteract'].forEach(function (k) {
        w[k] = function (id) { if (!owns(me(), id)) return; return ORIG[k].apply(this, arguments); };
      });
      w.cmdSelect = function (id) { if (!owns(me(), id)) { whose(id); return false; } return ORIG.cmdSelect.call(this, id); };
    }

    /* ---------- every other phone: a copy of the keep whose commands go to the host ---------- */
    function send(c) {
      var h = room(); if (!h || !RD || RD.done || RD.isHost) return;
      var p = h.peers().filter(function (x) { return x.id === RD.host; })[0];
      if (p && p.direct) h.send('dc', { n: RD.n, c: c }, { to: RD.host });   // direct or not at all: over the wire an order would land seconds late
    }
    function queueDrag(id, x, y) { RD.pend = ['drag', id, r2(x), r2(y)]; if (performance.now() - RD.pendAt > 45) flushDrag(); }
    function flushDrag() { if (!RD || !RD.pend) return; var c = RD.pend; RD.pend = null; RD.pendAt = performance.now(); send(c); }
    var inner = 0;
    function local(fn) { inner++; try { return fn(); } finally { inner--; } }   // shown at once here; the host's answer settles it
    function leaveCheck(w) {   // keel's leave(), asked without acting: the host acts
      var up = w.find('<'); if (!up) return false;
      var near = w.heroes.filter(function (h) { return w.standing(h) && Math.hypot(h.x - up[0] - 0.5, h.y - up[1] - 0.5) < 4.5; });
      if (!near.length) return false;
      return near.length < w.heroes.filter(function (h) { return w.standing(h); }).length ? 'gather' : true;
    }
    function mirror(w) {
      var mine = function (id) { return owns(me(), id); };
      w.cmdSelect = function (id) { if (!mine(id)) { whose(id); return false; } return ORIG.cmdSelect.call(this, id); };
      w.cmdDrag = function (id, x, y) { if (mine(id)) queueDrag(id, x, y); };
      w.cmdDragEnd = function (id, x, y) { if (!mine(id)) return; RD.pend = null; send(['dragend', id, r2(x), r2(y)]); };
      w.cmdGoto = function (id, x, y) { if (mine(id)) send(['goto', id, r2(x), r2(y)]); };
      w.cmdAttack = function (id, fid) { if (mine(id)) send(['attack', id, fid]); };
      w.cmdDefend = function (id, hold) { if (mine(id)) send(['defend', id, hold ? 1 : 0]); };
      w.cmdFlick = function (id, dx, dy) { if (mine(id)) send(['flick', id, r2(dx), r2(dy)]); };
      w.cmdInteract = function (id, tgt) { if (mine(id)) send(['interact', id, tgt]); };
      w.cmdParty = function () {};
      w.setStance = function (h, k, it) {
        if (!h || !mine(h.id)) return false;
        if (inner) return ORIG.setStance.call(this, h, k, it);
        var self = this, r = local(function () { return ORIG.setStance.call(self, h, k, it); });
        if (r !== false) send(['stance', h.id, k, it ? it.id : 0]);
        return r;
      };
      w.take = function (h, c, it) { if (!mine(h.id)) return false; var self = this, r = local(function () { return ORIG.take.call(self, h, c, it); }); if (r) send(['take', h.id, c.id, it.id]); return r; };
      w.put = function (h, c, it) { if (!mine(h.id)) return; var self = this; local(function () { ORIG.put.call(self, h, c, it); }); send(['put', h.id, c.id, it.id]); };
      w.drop = function (h, it) { if (!mine(h.id)) return { id: null }; var self = this, pile = local(function () { return ORIG.drop.call(self, h, it); }); send(['drop', h.id, it.id]); return pile; };
      w.give = function (h, o, it) { if (!mine(h.id)) return 'far'; var self = this, r = local(function () { return ORIG.give.call(self, h, o, it); }); if (r === 'ok') send(['give', h.id, o.id, it.id]); return r; };
      w.use = function (h, it) { if (!mine(h.id)) return 'Not yours to use.'; var self = this, id = it.id, r = local(function () { return ORIG.use.call(self, h, it); }); if (!r) send(['use', h.id, id]); return r; };
      w.setDown = function (h) { if (!mine(h.id)) return; var self = this; local(function () { World.prototype.setDown.call(self, h); }); send(['setdown', h.id]); };
      w.doorAction = function (id, x, y, how) { if (!mine(id)) return; if (how === 'pick') { ORIG.doorAction.call(this, id, x, y, how); return; } send(['door', id, x, y, how]); };
      w.socketDone = function (name, res) { send(['socket', name, { ok: !!(res && res.ok), x: res && res.x, y: res && res.y }]); };
      w.leave = function () { var r = leaveCheck(this); if (r === true) send(['leave']); return r; };
    }

    /* ---------- the host: orders in, the world out ---------- */
    var near = function (h, c) { return Math.hypot(c.x + 0.5 - h.x, c.y + 0.5 - h.y) < 2.4; };
    function tgtOk(t, w) {
      if (!t || typeof t !== 'object') return null;
      var o = String(t.o || ''), ok = { cont: 1, flight: 1, hero: 1, tile: 1, brazier: 1 };
      if (!ok[o]) return null;
      var out = { o: o };
      if (t.id != null) out.id = o === 'hero' ? String(t.id) : +t.id;
      if (t.x != null || t.y != null) { out.x = Math.floor(+t.x); out.y = Math.floor(+t.y); if (!(out.x >= 0 && out.y >= 0 && out.x < w.W && out.y < w.H)) return null; }
      return out;
    }
    function hostCmd(pid, body) {
      if (!RD || !RD.isHost || RD.done || !body || body.n !== RD.n || !Array.isArray(body.c)) return;
      var w = world, c = body.c, k = String(c[0] || ''), hid = String(c[1] || ''), mark = w.ev.length, i;
      if (k === 'join') { hostLate(pid, true); return; }
      if (k === 'bye') { hostBye(pid); return; }
      if (k === 'leave') {
        if (!handsOf(pid).length) return;
        var r = ORIG.leave.call(w);
        if (r === 'gather') w.msg('Gather everyone who is standing at the stairs first.'); else if (!r) w.msg('Stand by the stairs to climb out.');
      } else if (k === 'socket') {
        var res = c[2] || {}, sx = Math.floor(+res.x), sy = Math.floor(+res.y);
        if (String(c[1]) === 'lock' && handsOf(pid).length && w.ch(sx, sy) === 'L') ORIG.socketDone.call(w, 'lock', { ok: !!res.ok, x: sx, y: sy });
      } else {
        if (!owns(pid, hid)) return;
        var h = w.hero(hid); if (!h) return;
        var it, ct;
        switch (k) {
          case 'drag': ORIG.cmdDrag.call(w, hid, +c[2], +c[3]); break;
          case 'dragend': ORIG.cmdDragEnd.call(w, hid, +c[2], +c[3]); break;
          case 'goto': ORIG.cmdGoto.call(w, hid, +c[2], +c[3]); break;
          case 'attack': ORIG.cmdAttack.call(w, hid, String(c[2])); break;
          case 'defend': ORIG.cmdDefend.call(w, hid, !!c[2]); break;
          case 'flick': ORIG.cmdFlick.call(w, hid, +c[2], +c[3]); break;
          case 'interact': { var t = tgtOk(c[2], w); if (t) ORIG.cmdInteract.call(w, hid, t); break; }
          case 'stance': it = c[3] ? w.findItem(h, +c[3]) : null; ORIG.setStance.call(w, h, String(c[2]), it || undefined); break;
          case 'take': ct = w.cont(+c[2]); it = ct && ct.items.filter(function (x) { return x.id === +c[3]; })[0]; if (ct && it && near(h, ct)) w.take(h, ct, it); break;
          case 'put': ct = w.cont(+c[2]); it = w.findItem(h, +c[3]); if (ct && it && near(h, ct)) w.put(h, ct, it); break;
          case 'drop': it = w.findItem(h, +c[2]); if (it) w.drop(h, it); break;
          case 'give': { var o = w.hero(String(c[2])); it = w.findItem(h, +c[3]); if (o && it) w.give(h, o, it); break; }
          case 'use': it = w.findItem(h, +c[2]); if (it) w.use(h, it); break;
          case 'setdown': w.setDown(h); break;
          case 'door': if (c[4] === 'key' || c[4] === 'force') w.doorAction(hid, Math.floor(+c[2]), Math.floor(+c[3]), c[4]); break;
          default: return;
        }
      }
      for (i = mark; i < w.ev.length; i++) { w.ev[i]._by = pid; if (LOCAL[k]) w.ev[i]._loc = 1; }   // what this order made: said to whoever gave it
    }
    /* what the world says goes to whoever it is for: a chest, a door or the stairs to the phone holding that hero; words,
       sounds and marks to every phone (a player's own word only to them; what they did here already they saw at once) */
    D.route = function (ev) {
      if (!RD || RD.done || !RD.isHost) return;
      var mid = me();
      for (var i = 0; i < ev.length; i++) {
        var e = ev[i];
        if (e.t === 'open' || e.t === 'choose' || e.t === 'socket') {
          var pid = holderOf(e.hero);
          if (pid !== mid) { if (pid) tell(pid, 'dr', strip(e)); ev.splice(i--, 1); }
        } else if (COSMETIC[e.t]) {
          RD.out.push(e);
          if (e._by && e._by !== mid) ev.splice(i--, 1);   // another player's own act: already theirs, and not this phone's to say
        } else if (e.t === 'over') hostEnd(e.over, '');
      }
    };
    function strip(e) { var o = {}; Object.keys(e).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = e[k]; }); return o; }
    function tell(pid, kind, body) { var h = room(); if (h) h.send(kind, { n: RD.n, b: body }, { to: pid }); }
    function peersIn(direct) { var h = room(); return h ? h.peers().filter(function (p) { return inRound(String(p.id)) && (!direct || p.direct); }) : []; }
    function evFor(pid) {
      return RD.out.filter(function (e) { return e._by ? (e._by === pid ? !e._loc : e.t !== 'msg') : true; }).map(strip);
    }
    /* THE WORLD OUT: what moves, thirty times a second, and what is carried, opened and found, whenever it changes */
    var actOf = function (a) { return a ? [a.k, r2(a.t), r2(a.dur), a.dir == null ? null : r2(a.dir)] : null; };
    var itemOf = function (it) { return [it.id, it.k, it.value || 0, it.burn == null ? null : r1(it.burn), it.fuel == null ? null : r1(it.fuel), it.n == null ? null : it.n]; };
    function fastOf(w) {
      return {
        n: RD.n, t: Math.round(w.t * 1000) / 1000,
        h: w.heroes.map(function (h) {
          var Lt = h.light, c = h.ctrl || {};
          return [r2(h.x), r2(h.y), r2(h.face), r2(h.vx), r2(h.vy), r1(h.hp), r1(h.sta), r1(h.mana), r2(h.flash), (h.down ? 1 : 0) | (h.dead ? 2 : 0) | (h.out ? 4 : 0) | (h.running ? 8 : 0),
            r1(h.downT), r2(h.parryT), r1(h.wardHp), r1(h.wardT), actOf(h.act), [c.m || 'idle', c.x == null ? null : r2(c.x), c.y == null ? null : r2(c.y), c.foe || null],
            h.weapon, h.off, Lt ? [Lt.id, Lt.k, r1(Lt.k === 'torch' ? Lt.burn : Lt.fuel)] : null, h.quiver];
        }),
        f: w.foes.filter(function (f) { return !f.dead; }).map(function (f) { return [f.id, r2(f.x), r2(f.y), r2(f.face), f.hp, r2(f.flash), actOf(f.act), f.ai.s === 'sleep' ? 0 : 1, r2(f.slowT)]; }),
        s: w.shots.map(function (s) { return [s.k === 'arrow' ? 0 : 1, r2(s.x), r2(s.y), r2(s.vx), r2(s.vy)]; }),
        fl: w.flights.map(function (f) { return [f.id, r2(f.x), r2(f.y), itemOf(f.item)]; })
      };
    }
    function slowOf(w) {
      var g = [];
      for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) if (w.g[y][x] !== w.dz.rows[y].charAt(x)) g.push([x, y, w.g[y][x]]);
      return {
        c: w.conts.map(function (c) { return [c.id, c.look, c.x, c.y, c.opened ? 1 : 0, c.items.map(itemOf)]; }),
        b: w.heroes.map(function (h) { return h.bag.map(itemOf); }),
        ar: w.arrows.map(function (a) { return [r2(a.x), r2(a.y), r2(a.a)]; }),
        mk: w.marks.map(function (m) { return [r2(m.x), r2(m.y), m.k, m.r, r2(m.a), r1(m.t)]; }),
        g: g
      };
    }
    function slowTo(ps) { if (!ps.length) return; RD.slowV++; var h = room(), body = { n: RD.n, v: RD.slowV, s: slowOf(world) }; ps.forEach(function (p) { h.send('wl', body, { to: p.id }); }); }
    function hostSend() {
      var h = room(); if (!h) return;
      var ps = peersIn(true), fast = fastOf(world);
      ps.forEach(function (p) { var e = evFor(String(p.id)); h.send('ws', e.length ? Object.assign({ e: e }, fast) : fast, { to: p.id, reliable: false }); });
      RD.out.length = 0;
      if (world.t - RD.slowAt >= SLOW_EVERY) {
        RD.slowAt = world.t;
        var sig = JSON.stringify(slowOf(world));
        if (sig !== RD.slowSig) { RD.slowSig = sig; slowTo(ps); }
      }
    }
    function tellHands() {
      var h = room(); if (!h) return;
      var body = { n: RD.n, hands: RD.hands, watch: RD.watch, names: RD.names };
      peersIn(false).forEach(function (p) { h.send('dh', body, { to: p.id }); });
      seat(false);
    }
    /* a phone that arrives during a delve takes a free hero (one the host holds and is not leading), or watches */
    function hostLate(pid, asked) {
      if (!RD || !RD.isHost || RD.done || !pid || pid === me()) return;
      var h = room(); if (!h) return;
      if (!inRound(pid)) {
        var mine = handsOf(me()), spare = mine.filter(function (k) { var x = world.hero(k); return k !== world.sel && x && !x.dead; }).sort(function (a, b) { return world.standing(world.hero(b)) - world.standing(world.hero(a)); })[0];
        if (spare) { RD.hands[me()] = mine.filter(function (k) { return k !== spare; }); RD.hands[pid] = [spare]; }
        else RD.watch.push(pid);
        RD.names[pid] = (lobby && lobby.nameOf(pid)) || 'A friend';
        if (spare) world.msg(RD.names[pid] + ' joins as the ' + heroName(spare).toLowerCase() + '.');
      } else if (!asked && !h.peers().some(function (p) { return String(p.id) === pid && p.direct; })) return;
      h.send('late', { n: RD.n, b: Object.assign({}, RD.b, { hands: RD.hands, watch: RD.watch, names: RD.names }) }, { to: pid });
      var p = h.peers().filter(function (x) { return String(x.id) === pid && x.direct; });
      if (p.length) slowTo(p);
      tellHands();
    }
    /* a player who leaves hands their hero to whoever watches, else back to the host */
    function hostBye(pid) {
      if (!RD || !RD.isHost || RD.done || !inRound(pid)) return;
      var ks = handsOf(pid), nm = nameOfP(pid);
      delete RD.hands[pid]; RD.watch = RD.watch.filter(function (x) { return x !== pid; });
      ks.forEach(function (k) {
        var w2 = RD.watch.shift();
        if (w2) { RD.hands[w2] = [k]; world.msg(nm + ' has gone; ' + nameOfP(w2) + ' takes the ' + heroName(k).toLowerCase() + '.'); }
        else { (RD.hands[me()] = RD.hands[me()] || []).push(k); world.msg(nm + ' has gone; the ' + heroName(k).toLowerCase() + ' follows you now.'); }
      });
      tellHands();
    }
    function hostEnd(over, why) {
      if (!RD || RD.done) return;
      var h = room();
      if (h) peersIn(false).forEach(function (p) { h.send('end', { n: RD.n, over: over || null, why: why || '' }, { to: p.id }); });
      RD.done = true; flash(''); wait.hidden = true;
    }

    /* ---------- every other phone: the host's world drawn a little behind ---------- */
    function heard(m) {
      if (!m || !m.kind) return;
      var from = String(m.from), b = m.body;
      if (m.kind === 'dc') { hostCmd(from, b); return; }
      if (m.kind === 'ws') { fastIn(from, b); return; }
      if (m.kind === 'wl') { slowIn(from, b); return; }
      if (m.kind === 'dr') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n && b.b) world.ev.push(b.b); return; }
      if (m.kind === 'dh') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) { RD.hands = b.hands || {}; RD.watch = b.watch || []; RD.names = Object.assign(RD.names, b.names || {}); seat(false); } return; }
      if (m.kind === 'late') { if ((!RD || RD.done) && b && b.b && b.b.dv === 1) begin(b.b, from, Date.now(), 'late'); return; }
      if (m.kind === 'end') { clientEnd(from, b); return; }
      if (m.kind === 'dvon') { if (!roundOn() && b) NET.seen = { from: from, n: b.n, at: Date.now() }; return; }
    }
    function fastIn(from, s) {
      if (!s) return;
      if (!RD || RD.done) { NET.seen = { from: from, n: s.n, at: Date.now() }; return; }
      if (RD.isHost || from !== RD.host || s.n !== RD.n) return;
      var arrive = performance.now() / 1000;
      RD.offs.push(arrive - s.t); if (RD.offs.length > 60) RD.offs.shift();
      RD.offset = Math.min.apply(null, RD.offs);
      var at = -1; for (var i = 0; i < RD.snaps.length; i++) if (RD.snaps[i].t >= s.t) { at = i; break; }
      if (at >= 0 && RD.snaps[at].t === s.t) return;
      if (at < 0) RD.snaps.push(s); else RD.snaps.splice(at, 0, s);
      while (RD.snaps.length > 2 && RD.snaps[1].t < s.t - 1) RD.snaps.shift();
      RD.lastHeard = arrive; RD.gotSnap = true;
      if (s.e) for (var j = 0; j < s.e.length; j++) world.ev.push(s.e[j]);   // the host's words, sounds and marks, said here now
    }
    var itemFrom = function (a) { var it = { id: a[0], k: a[1] }; if (a[2]) it.value = a[2]; if (a[3] != null) it.burn = a[3]; if (a[4] != null) it.fuel = a[4]; if (a[5] != null) it.n = a[5]; return it; };
    function slowIn(from, b) {
      if (!RD || RD.isHost || RD.done || from !== RD.host || !b || b.n !== RD.n || !(b.v > RD.slowV) || !b.s) return;
      RD.slowV = b.v;
      var w = world, s = b.s;
      w.conts = (s.c || []).map(function (c) { return { id: c[0], look: c[1], x: c[2], y: c[3], opened: !!c[4], items: (c[5] || []).map(itemFrom) }; });
      (s.b || []).forEach(function (bag, i) { if (w.heroes[i]) w.heroes[i].bag = bag.map(itemFrom); });
      w.arrows = (s.ar || []).map(function (a) { return { x: a[0], y: a[1], a: a[2] }; });
      w.marks = (s.mk || []).map(function (m) { return { x: m[0], y: m[1], k: m[2], r: m[3], a: m[4], t: m[5] }; });
      (s.g || []).forEach(function (t) { if (w.g[t[1]] && w.g[t[1]][t[0]] !== t[2]) w.setTile(t[0], t[1], t[2]); });
      if (pack) {   // the pack open on this phone shows what is there now
        var hh = w.hero(pack.hero), cc = pack.cont != null ? w.cont(pack.cont) : null, sig = JSON.stringify([hh && hh.bag, cc && cc.items]);
        if (sig !== RD.packSig) { RD.packSig = sig; renderPack(); }
      }
      hudT = 0;
    }
    var actFrom = function (a, b, k) {
      var s = k < 0.5 ? (a || b) : (b || a); if (!s) return null;
      var o = { k: s[0], t: s[1], dur: s[2], dir: s[3] };
      if (a && b && a[0] === b[0] && a[2] === b[2] && b[1] >= a[1]) o.t = lerp(a[1], b[1], k);
      return o;
    };
    function applyFast(w, a, b, k, rt) {
      w.t = lerp(a.t, b.t, k);
      var S = k < 0.5 ? a : b;
      w.heroes.forEach(function (h, i) {
        var A = a.h[i], B = b.h[i] || A; if (!A) return;
        var P = k < 0.5 ? A : B;
        h.x = lerp(A[0], B[0], k); h.y = lerp(A[1], B[1], k); h.face = A[2] + angDiff(A[2], B[2]) * k;
        h.vx = P[3]; h.vy = P[4]; h.hp = P[5]; h.sta = lerp(A[6], B[6], k); h.mana = P[7]; h.flash = P[8];
        h.down = !!(P[9] & 1); h.dead = !!(P[9] & 2); h.out = !!(P[9] & 4); h.running = !!(P[9] & 8);
        h.downT = P[10]; h.parryT = P[11]; h.wardHp = P[12]; h.wardT = P[13];
        h.act = actFrom(A[14], B[14], k);
        var c = P[15] || ['idle']; h.ctrl = { m: c[0] }; if (c[1] != null) { h.ctrl.x = c[1]; h.ctrl.y = c[2]; } if (c[3]) h.ctrl.foe = c[3];
        h.weapon = P[16]; h.off = P[17]; h.quiver = P[19];
        var Lt = P[18];
        if (!Lt) h.light = null;
        else { if (!h.light || h.light.id !== Lt[0]) h.light = { id: Lt[0], k: Lt[1] }; if (Lt[1] === 'torch') h.light.burn = Lt[2]; else h.light.fuel = Lt[2]; }
      });
      var fa = {}, fb = {};
      a.f.forEach(function (x) { fa[x[0]] = x; }); b.f.forEach(function (x) { fb[x[0]] = x; });
      w.foes.forEach(function (f) {
        var A = fa[f.id], B = fb[f.id];
        if (!A && !B) { if (!f.dead) { f.dead = true; f.act = null; } return; }
        A = A || B; B = B || A;
        var P = k < 0.5 ? A : B;
        f.dead = false; f.x = lerp(A[1], B[1], k); f.y = lerp(A[2], B[2], k); f.face = A[3] + angDiff(A[3], B[3]) * k;
        f.hp = P[4]; f.flash = P[5]; f.act = actFrom(A[6], B[6], k); f.ai.s = P[7] ? 'hunt' : 'sleep'; f.slowT = P[8];
      });
      var ds = Math.max(0, rt - a.t);
      w.shots = a.s.map(function (s) { return { k: s[0] ? 'missile' : 'arrow', x: s[1] + s[3] * ds, y: s[2] + s[4] * ds, vx: s[3], vy: s[4] }; });
      w.flights = (S.fl || []).map(function (f) { return { id: f[0], x: f[1], y: f[2], item: itemFrom(f[3]) }; });
    }
    function clientEnd(from, b) {
      if (!RD || RD.isHost || RD.done || from !== RD.host || !b || b.n !== RD.n) return;
      RD.done = true; flash(''); wait.hidden = true;
      if (b.over) endGame(b.over);
      else toLobby(b.why === 'stopped' ? 'The host ended the delve.' : 'The delve ended.');
    }

    /* ---------- each frame, from keel's loop: the host steps the keep, every other phone draws it ---------- */
    D.frame = function (dt) {
      if (!RD || RD.done) return;
      if (paused) setPaused(false);   // across phones the keep never pauses: it is everyone's
      var nowS = performance.now() / 1000;
      if (RD.isHost) {
        if (RD.phase === 'play') {
          RD.acc += dt; var n = 0;
          while (RD.acc >= STEP && n < 4) { world.step(STEP); RD.acc -= STEP; n++; if (++RD.steps % SNAP === 0) hostSend(); if (!RD || RD.done) return; }
          if (n >= 4) RD.acc = 0;
        }
        if (nowS - RD.beaconAt > 2) {   // a phone of this game not in the delve hears that one is on, and may join it
          RD.beaconAt = nowS;
          var h = room(); if (h) h.peers().forEach(function (p) { if (p.direct && !inRound(String(p.id))) h.send('dvon', { n: RD.n }, { to: p.id, reliable: false }); });
        }
        return;
      }
      flushDrag();
      if (RD.snaps.length && RD.offset != null) {
        var rt = nowS - RD.offset - DELAY, a = RD.snaps[0], b = a;
        for (var i = 0; i < RD.snaps.length; i++) { if (RD.snaps[i].t <= rt) { a = RD.snaps[i]; b = RD.snaps[i + 1] || a; } }
        var k = b.t > a.t ? Math.max(0, Math.min(1, (rt - a.t) / (b.t - a.t))) : 0;
        applyFast(world, a, b, k, rt);
      }
      var quiet = RD.phase !== 'count' && (RD.gotSnap ? nowS - RD.lastHeard > 1.5 : Date.now() - RD.at > 2500);
      wait.hidden = !quiet;
      if (!RD.gotSnap && RD.phase !== 'count' && Date.now() - RD.at > 9000) { end(false); toLobby('No delve reached this phone from the host’s: the two may not be joined directly. Try again, or both on one network.'); }
    };

    /* ---------- leaving, ending, and keel's buttons across phones ---------- */
    function end(quietly) {
      if (!RD || RD.done) return;
      if (!RD.isHost && !quietly) { var h = room(); if (h) h.send('dc', { n: RD.n, c: ['bye'] }, { to: RD.host }); }
      RD.done = true; flash(''); wait.hidden = true;
    }
    function quit(quietly) {   // the menu's last line: the host ends the delve for everyone, anyone else leaves it
      if (!RD || RD.done) return;
      if (RD.isHost) hostEnd(null, 'stopped'); else end(false);
      if (!quietly) toLobby(RD.isHost ? '' : 'You left the delve; the others go on.');
    }
    function toLobby(word) {
      flash(''); wait.hidden = true;
      hideAll(); $('#end').hidden = true; $('#hud').hidden = true; $('#title').hidden = true;
      playing = false; modal = 'title'; attract(); layout();
      lobby.show(); if (word) lobby.float(word, 4500);
    }
    D.menu = function (m) {
      if (!roundOn()) return false;
      if (m === 'title') { closeMenu(); quit(false); return true; }
      if (m === 'restart') { closeMenu(); return true; }
      return false;
    };
    D.again = function () { if (!lobby.joined()) return false; toLobby(); lobby.play(); return true; };
    D.toTitle = function () { if (!lobby.joined()) return false; toLobby(); return true; };
    var openMenu0 = openMenu;
    openMenu = function () { openMenu0(); if (roundOn()) MENU.title.textContent = RD.isHost ? 'End the delve for everyone' : 'Leave the delve'; };

    /* the name of whoever plays each other hero, under it */
    var drawText0 = view.drawText;
    view.drawText = function (ctx, w) {
      drawText0.call(this, ctx, w);
      if (!roundOn()) return;
      var self = this, mid = me();
      ctx.font = '600 11px system-ui, -apple-system, Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      w.heroes.forEach(function (h) {
        if (h.dead || h.out) return;
        var pid = holderOf(h.id); if (!pid || pid === mid) return;
        var s = self.toScreen(h.x, h.y + h.r + 0.32), t = nameOfP(pid);
        ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3; ctx.strokeText(t, s.x, s.y);
        ctx.fillStyle = DATA.HEROES[h.cls].color; ctx.fillText(t, s.x, s.y); ctx.globalAlpha = 1;
      });
    };

    /* ---------- the room plug's words ---------- */
    var wired = false;
    (function wire() {
      var h = room();
      if (!h) { setTimeout(wire, 200); return; }
      if (wired) return; wired = true;
      h.on('message', heard);
      h.on('start', onStart);
      h.on('direct', function (p) { if (p && p.direct && RD && RD.isHost && !RD.done) hostLate(String(p.id), false); });
      h.on('gone', function (p) {
        if (!p || !RD || RD.done) return;
        var pid = String(p.id);
        if (RD.isHost) hostBye(pid);
        else if (pid === RD.host) { end(true); toLobby('The host’s phone left, so the delve ended.'); }
      });
    })();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && roundOn() && !RD.isHost) RD.offs = []; });   // back from sleep: the clock read afresh

    /* hooks a test reads */
    window.__delveNet = { get RD() { return RD; }, get NET() { return NET; }, lobby: lobby, heroGroups: heroGroups, startRound: startRound, world: function () { return world; } };
    return D;
  })();

