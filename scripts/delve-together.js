  /* ---------- PLAY TOGETHER: a character each, up to twelve in a keep (lane delve-patches.1, 22 Dec 2026) ----------
     Hosted at /games/delve (scripts/build-delve.mjs). First built by lane delve.1 on 10 Dec 2026 at David's word ('plug it
     into the beach so that it's multiplayer is enabled … so that I can invite, for example, Matthew to play and James'):
     keel's party of three across phones, a hero each. Made the minimal Delve of one world on 22 Dec 2026 at his word ('A
     player has their own character … there are a choice of three characters now … players join together (like other
     games) into a local map free (like other games); and if they join the 'world', then they pay the £1 … at any location,
     there should be a max of 12 because of timing/lag issues', verbatim at pool:across-patches 12; thread:231), the first
     half of the core he asked for next (pool:across-patches 13): characters that come and go in a keep that plays on.
     keel's world, drawing and touch stand as he built them, but for the lines scripts/build-delve.mjs names and the few
     acts this layer gives a world of many (arrows picked up by every rogue, a climb out by one character, not a party,
     and since 22 Dec 2026 a blow or a shot landing on whatever body is in its way, a character as a foe: EVERY BODY below).
     THE WAY IN is the site's lobby (games/lobby.js): ONLINE (Play online, above keel's own choice of party), INVITE (the
     link, a friend's code, who is here, each player on the kind of character they tapped: fighter, rogue or mage, as many
     of a kind as like), PLAY (Delve starts the delve on every phone at once). THE WORLD is the lobby's Join: the open keeps,
     pool:delve and then :2, :3, twelve in a keep, the thirteenth opening the next, behind Delve's ticket for open play
     (function:delve 7.2); from a game of one's own, Join takes everyone there in together, on any one of their tickets.
     A friends' game by its link stays free, and so does one phone.
     THE DELVE: whoever presses Delve hosts. The host's phone runs keel's world sixty steps a second and sends what moves
     thirty times a second (twenty past six phones) to every phone joined directly, and what is carried, opened and found
     whenever it changes. Every other phone keeps a copy of the same keep, built from the same seed, whose commands go to
     the host instead: keel's own drags, taps, flicks and pack buttons, for that phone's own character alone. A character
     is its player's: its own name and ring, its kind's kit and a lit torch. Whoever arrives comes down the stair at once;
     whoever leaves takes their character with them, what it carried left on the floor where it stood; one climbs out
     alone with what they carry, or falls; and when every character in the keep is out or fallen, a fresh keep (the open
     keeps start it themselves, a few seconds on; a game of one's own on Again). THE HOST HANDED ON (ways:game-plug 2.217):
     when the host's phone goes, or falls silent, or leaves an open keep, the next lowest id still in the delve and joined
     directly carries the keep on from the keep it last drew. */
  var NETD = (function () {
    'use strict';
    var D = { on: false, route: function () {}, frame: function () {}, again: function () { return false; }, toTitle: function () { return false; }, menu: function () { return false; } };
    var L = window.GameLobby;
    if (!L) return D;
    var room = function () { return window.beachRoom || null; };
    var ORDER = World.util.ORDER, angDiff = World.util.angDiff;
    var CAP = 12;   // characters in one keep, the only limit (David, 21 Dec 2026: 'at any location, there should be a max of 12')
    var DELAY = 0.08, SLOW_EVERY = 0.25, FRESH_IN = 8000;
    var KIND = ['fighter', 'rogue', 'mage'], KC = { fighter: 0, rogue: 1, mage: 2 };
    var TINTS = ['#f2c14e', '#4ec5f2', '#f2784e', '#9be36a', '#e26af2', '#4ef2c1', '#f24e8a', '#d8f24e', '#6a8cf2', '#f2a64e', '#b07af2', '#4ef27a'];
    var ORIG = {};
    ['cmdSelect', 'cmdDrag', 'cmdDragEnd', 'cmdGoto', 'cmdAttack', 'cmdDefend', 'cmdFlick', 'cmdInteract', 'cmdParty', 'setStance', 'take', 'put', 'drop', 'give', 'use', 'doorAction', 'socketDone', 'leave'].forEach(function (k) { ORIG[k] = World.prototype[k]; });
    /* the pack's 'Set the light down here', as keel wrote it inline, made a world act so it can cross to the host */
    World.prototype.setDown = function (h) { var Lt = h && h.light; if (!Lt) return; h.light = null; this.dropLight(h.x, h.y, Lt); this.applyStance(h, h.cls === 'rogue' ? 'dagger' : null); };
    /* arrows lying about are picked up by every rogue who walks over them (keel's looks for the one rogue of his party) */
    World.prototype.pickupArrows = function () {
      var self = this;
      this.heroes.forEach(function (r) {
        if (r.cls !== 'rogue' || !self.standing(r)) return;
        self.arrows = self.arrows.filter(function (a) { if (Math.hypot(a.x - r.x, a.y - r.y) < 0.6) { r.quiver++; self.snd('tick', a.x, a.y); return false; } return true; });
      });
    };
    /* EVERY BODY (David, 22 Dec 2026: 'Can characters hurt each other? They need to for the world, maybe even for local …
       We don't want extra rules. We just need to ensure the basic engine is valid for all characters'). keel's blow and
       keel's shot looked for foes alone, his party being one player's. Across phones a swing, a lunge, an arrow and a
       missile land on whatever body is in their way, a character as a foe, and never on the one who made them: keel's own
       heroStrike and shotsTick, with every standing character but the striker among the bodies. A friend's blow meets
       the dodge, the shield, the parry and the ward as a foe's does; a character struck down falls as to a foe, and a
       draught brings them round. One phone alone stays keel's game as he made it. */
    var STRIKE = World.prototype.heroStrike, SHOTS = World.prototype.shotsTick, dist = World.util.dist;
    function bodies(w, by) {   // the foes alive and the characters standing, but the striker
      var out = [], i;
      for (i = 0; i < w.foes.length; i++) if (!w.foes[i].dead) out.push(w.foes[i]);
      for (i = 0; i < w.heroes.length; i++) if (w.heroes[i].id !== by && w.standing(w.heroes[i])) out.push(w.heroes[i]);
      return out;
    }
    World.prototype.heroStrike = function (h, a) {
      if (!roundOn()) return STRIKE.call(this, h, a);
      var w = this.weaponOf(h), all = bodies(this, h.id), best = null, bestS = 1e9;
      for (var i = 0; i < all.length; i++) {
        var f = all[i], d = dist(h, f), reach = h.r + f.r + w.reach + (a.lunge ? 0.15 : 0);
        if (d > reach) continue;
        var off = Math.abs(angDiff(h.face, Math.atan2(f.y - h.y, f.x - h.x)));
        if (off > w.arc / 2 + 0.15) continue;
        var s = d + off * 0.5 - (f.id === a.target ? 2 : 0);
        if (s < bestS) { bestS = s; best = f; }
      }
      this.fx('slash', { x: h.x, y: h.y, a: h.face, r: h.r + w.reach, arc: w.arc, by: h.id });
      if (!best) { this.word(h.x + Math.cos(h.face) * 0.8, h.y + Math.sin(h.face) * 0.8, 'Miss', '#9a9a9a'); return; }
      this.applyHit(h, best, w, { melee: true, charge: a.charge || 1, from: Math.atan2(h.y - best.y, h.x - best.x) });
    };
    World.prototype.shotsTick = function (dt) {
      if (!roundOn()) return SHOTS.call(this, dt);
      var self = this, WP = DATA.WEAPONS;
      this.shots = this.shots.filter(function (s) {
        var steps = 3, sdt = dt / steps;
        for (var k = 0; k < steps; k++) {
          if (s.k === 'missile') {
            var tg = self.byId(s.target);
            if (!tg || tg.dead || tg.down || tg.out) { tg = self.aimAssist({ x: s.x, y: s.y }, Math.atan2(s.vy, s.vx), 0.5, 6); s.target = tg ? tg.id : null; }
            if (tg) {
              var want = Math.atan2(tg.y - s.y, tg.x - s.x), cur = Math.atan2(s.vy, s.vx), sp = Math.hypot(s.vx, s.vy);
              var d = angDiff(cur, want), turn = 7 * sdt;
              cur += Math.abs(d) < turn ? d : Math.sign(d) * turn;
              s.vx = Math.cos(cur) * sp; s.vy = Math.sin(cur) * sp;
            }
          }
          var nx = s.x + s.vx * sdt, ny = s.y + s.vy * sdt;
          if (self.opaque(Math.floor(nx), Math.floor(ny))) {
            if (s.k === 'arrow' && self.rand() < 0.65) {
              var bx = s.x - s.vx * sdt, by = s.y - s.vy * sdt;
              if (!self.tile(Math.floor(bx), Math.floor(by)).solid) self.arrows.push({ x: bx, y: by, a: Math.atan2(s.vy, s.vx) });
            }
            self.fx(s.k === 'arrow' ? 'thud' : 'fizz', { x: s.x, y: s.y });
            self.snd(s.k === 'arrow' ? 'thud' : 'fizz', s.x, s.y);
            return false;
          }
          s.x = nx; s.y = ny;
          var all = bodies(self, s.by);
          for (var i = 0; i < all.length; i++) {
            var f = all[i];
            if (Math.hypot(f.x - s.x, f.y - s.y) < f.r + 0.06) {
              var att = self.hero(s.by) || (f.side === 'hero' ? { x: s.x, y: s.y } : null);   // a shield's spark wants where the shot came from
              self.applyHit(att, f, s.k === 'arrow' ? WP.bow : WP.missile, { ranged: true, arrow: s.k === 'arrow', magic: s.k === 'missile', from: Math.atan2(-s.vy, -s.vx) });
              return false;
            }
          }
          s.life -= sdt;
          if (s.life <= 0) {
            if (s.k === 'arrow' && !self.tile(Math.floor(s.x), Math.floor(s.y)).solid) self.arrows.push({ x: s.x, y: s.y, a: Math.atan2(s.vy, s.vx) });
            return false;
          }
        }
        return true;
      });
    };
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
      '.card .who{display:block;font-size:10.5px;line-height:1.1;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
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

    /* ---------- who plays which kind: the lobby's groups are the three kinds, as many of a kind as like ---------- */
    /* everyone seated in turn by id, the same on every phone: on the kind they tapped, else the kind of their turn, and
       anyone past twelve watches (a friends' game by its link can hold more phones than a keep holds characters) */
    function kindGroups(ps) {
      var sorted = ps.slice().sort(byId), by = {}, w = [], n = 0;
      KIND.forEach(function (k) { by[k] = []; });
      sorted.forEach(function (p, i) {
        if (n >= CAP) { w.push(p.id); return; }
        var k = String(p.pick == null ? '' : p.pick);
        if (KIND.indexOf(k) < 0) k = KIND[i % KIND.length];
        by[k].push(p.id); n++;
      });
      var out = KIND.map(function (k) { return { key: k, team: KIND.indexOf(k), name: heroName(k), color: DATA.HEROES[k].color, ids: by[k] }; });
      if (w.length) out.push({ key: 'watch', team: null, name: 'Watching', color: null, ids: w, full: true, watch: true });
      return out;
    }
    function kindIn(gs, pid) { for (var i = 0; i < gs.length; i++) if (gs[i].key !== 'watch' && gs[i].ids.indexOf(pid) >= 0) return gs[i].key; return null; }
    function seatLine() {
      var ps = lobby.players();
      if (ps.length <= 1) return 'a character of your own';
      var parts = kindGroups(ps).filter(function (g) { return g.key !== 'watch' && g.ids.length; }).map(function (g) { return g.ids.length + ' ' + g.name.toLowerCase() + (g.ids.length > 1 ? 's' : ''); });
      return 'a character each: ' + listOf(parts);
    }

    /* ---------- the round's state: the keep, and its roster of characters [id, player, kind, seat, gone] ---------- */
    var RD = null, NET = { seen: null };
    var roundOn = function () { return !!(RD && !RD.done); };
    var seenOn = function () { return !!(NET.seen && Date.now() - NET.seen.at < 5000); };
    Object.defineProperty(D, 'on', { get: roundOn });
    var me = function () { return lobby ? String(lobby.me() || '') : ''; };
    function entryOf(cid) { if (!RD) return null; for (var i = 0; i < RD.roster.length; i++) if (RD.roster[i][0] === cid) return RD.roster[i]; return null; }
    function charOf(pid) { if (!RD) return null; for (var i = 0; i < RD.roster.length; i++) { var e = RD.roster[i]; if (e[1] === pid && !e[4]) return e; } return null; }
    var holderOf = function (cid) { var e = entryOf(cid); return e && !e[4] ? e[1] : null; };
    var owns = function (pid, cid) { return !!pid && holderOf(cid) === pid; };
    var inRound = function (pid) { return !!(RD && (charOf(pid) || RD.watch.indexOf(pid) >= 0)); };
    var nameOfP = function (pid) { return (RD && RD.names[pid]) || (lobby && lobby.nameOf(pid)) || 'A friend'; };
    var whoOf = function (cid) { var e = entryOf(cid); return e ? nameOfP(e[1]) : 'Someone'; };
    function present() { return RD.roster.filter(function (e) { var h = world.hero(e[0]); return !e[4] && !RD.ended[e[0]] && h && !h.out && !h.dead; }).length; }
    function kindFor(pid) {   // a late arrival's kind: the one they tapped, else the kind fewest play now
      var p = lobby.players().filter(function (x) { return String(x.id) === pid; })[0];
      var k = p && String(p.pick == null ? '' : p.pick);
      if (KIND.indexOf(k) >= 0) return k;
      var n = {}; KIND.forEach(function (x) { n[x] = 0; });
      RD.roster.forEach(function (e) { if (!e[4]) n[e[2]]++; });
      return KIND.slice().sort(function (a, b) { return n[a] - n[b] || KIND.indexOf(a) - KIND.indexOf(b); })[0];
    }
    function whose(hid) {
      var pid = holderOf(hid);
      if (!charOf(me())) toast('You are watching this delve.');
      else if (pid && pid !== me()) toast(nameOfP(pid) + ' plays this ' + heroName((world.hero(hid) || {}).cls).toLowerCase() + '.');
    }

    /* ---------- a friends' game into the open keeps together, on any one of their tickets (ways:game-plug 2.1344) ---------- */
    var GROUP = '';
    try { var kept = String(localStorage.getItem('delve:group') || '').split('|'); if (kept[0] && Date.now() - (+kept[1] || 0) < 120000 && /[?&]join=1/.test(location.search)) GROUP = kept[0]; } catch (e) { /* no storage */ }
    function setGroup(g) { GROUP = g || ''; try { if (GROUP) localStorage.setItem('delve:group', GROUP + '|' + Date.now()); else localStorage.removeItem('delve:group'); } catch (e) { /* no storage */ } }
    var inWorld = function () { return !!(lobby && lobby.kind() === 'drop'); };
    function togetherToWorld() {   // the group's one ticket asked first, while everyone is here; then the others go, the tapper last
      var h = room(); if (!h || !lobby || inWorld()) return;
      lobby.gate('world', function () {
        var g = lobby.code(); setGroup(g);
        var others = function () { return h.peers().filter(function (p) { return p.status !== 'gone'; }).length; };
        if (others()) h.send('dv-world', { g: g }, {});
        lobby.float('Into the open keeps, all of you…', 3000);
        var t0 = Date.now();
        (function go() { if (!others() || Date.now() - t0 > 4000) { lobby.dropIn({ group: true }); return; } setTimeout(go, 200); })();
      }, function () {});
    }

    /* ---------- the lobby: online, invite, play ---------- */
    var frontSlot = document.createElement('div'); frontSlot.className = 'dv-front';
    { var tin = $('#title .tin'), picker = $('#picker'); if (tin && picker) tin.insertBefore(frontSlot, picker); }
    var lobby = L.make({
      game: 'delve', title: 'Delve', thing: 'character', play: 'Delve', max: CAP,
      settings: [],
      groups: kindGroups, pick: true, nameGroups: false, needReady: true,
      inviteText: 'Come down into the Sunken Keep with me: a character each, on our own phones.',
      theme: { '--lb-bg': 'rgba(22,18,14,.97)', '--lb-ink': '#ece3cf', '--lb-mute': '#a99d88', '--lb-line': 'rgba(236,227,207,.16)', '--lb-chip': 'rgba(236,227,207,.05)', '--lb-accent': '#e0702a', '--lb-on': '#1a0d05', '--lb-disp': '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', '--lb-font': 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif' },
      front: { into: frontSlot, label: 'Play online', small: 'with friends, a character each, on your own phones',
        extras: [{ label: 'The world', small: 'open keeps, twelve in each', act: function () { setGroup(''); lobby.dropIn(); } }] },
      join: { label: 'The open keeps', small: 'all of you, together', words: 'The open keeps take everyone here down together, into a keep with whoever else is delving, up to twelve in a keep.', act: togetherToWorld },
      mine: function () { return GROUP ? { g: GROUP } : {}; },
      status: function () {
        if (roundOn()) return { line: 'delving', busy: 'A delve is on.' };
        if (seenOn()) return { line: 'a delve is on', play: 'Join them', playLine: 'down the stair now' };
        return lobby && lobby.joined() ? { playLine: seatLine() } : null;
      },
      onPlay: function (ctx) {
        if (seenOn() && !roundOn()) { var h = room(); if (h) h.send('dc', { n: NET.seen.n, c: ['join'] }, { to: NET.seen.from }); lobby.float('Joining the delve…'); return; }
        startRound(ctx);
      },
      onPhase: function (p) {
        if (p === 'invite') { $('#title').hidden = true; }
        if (p === 'front') { if (roundOn()) quit(true); setGroup(''); solo(); $('#party').innerHTML = ''; showTitle(); }
      }
    });

    /* ---------- a start: whoever presses Delve hosts; a character each, in turn by id ---------- */
    function startRound(ctx) {
      var h = room(); if (!h || !lobby.joined()) return;
      var ps = (ctx && ctx.players) || lobby.players(), gs = kindGroups(ps), names = {}, roster = [], watch = [], seat = 0;
      ps.forEach(function (p) { names[p.id] = p.me ? lobby.name() : p.name; });
      ps.slice().sort(byId).forEach(function (p) {
        var k = kindIn(gs, p.id);
        if (k) { roster.push(['c' + (seat + 1), String(p.id), k, seat, 0]); seat++; } else watch.push(String(p.id));
      });
      if (!roster.length) { lobby.float('Nobody here to go down.'); return; }
      var n = Date.now() * 10 + Math.floor(Math.random() * 10), seed = (Math.random() * 2147483647) >>> 0;
      h.start({ 'in': 3000, body: { dv: 2, n: n, seed: seed, roster: roster, seq: seat, names: names, watch: watch, open: inWorld() ? 1 : 0 } });
    }
    function onStart(x) {
      var b = x && x.body;
      if (!b || b.dv !== 2 || !lobby.joined()) return;
      var from = String(x.from);
      if (b.resume) { if (RD && !RD.done && RD.n === b.n && from !== me()) newHost(from, b); return; }   // the keep handed on
      if (RD && !RD.done) {   // a delve under way stands, unless it is done, or two starts cross in their countdown (the lower id's stands)
        if (RD.keepDone || (from === RD.host && b.n !== RD.n)) RD.done = true;
        else if (RD.phase === 'count' && from < String(RD.host)) end(true);
        else return;
      }
      begin(b, from, x.at, 'count');
    }

    /* ---------- the keep, on every phone ---------- */
    function begin(b, from, at, ph) {
      var mid = me();
      RD = { n: b.n, host: from, isHost: from === mid, b: b, roster: JSON.parse(JSON.stringify(b.roster || [])), seq: b.seq || 0, names: Object.assign({}, b.names || {}), watch: (b.watch || []).slice(), open: !!b.open,
        at: at, phase: ph, done: false, keepDone: false, doneAt: 0, freshSent: false, ended: {}, mineEnded: false, handing: null,
        snaps: [], offs: [], offset: null, lastHeard: 0, acc: 0, steps: 0, out: [], slowV: 0, slowSig: '', slowAt: 0, beaconAt: 0, pend: null, pendAt: 0, gotSnap: false, packSig: '', every: 2 };
      (b.ended || []).forEach(function (cid) { RD.ended[cid] = 1; });
      NET.seen = null;
      lobby.phase('play');
      newGame(['fighter'], b.seed);   // keel's own start: the keep, the view; the same seed on every phone, so the same keep
      dress();
      populate(world);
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
      } else { flash((charOf(mid) ? esc(heroName(charOf(mid)[2])) : 'Watching') + '<small>' + esc(heldWords()) + '</small>', 3200); RD.phase = 'play'; }
    }
    function heldWords() {
      var e = charOf(me());
      if (!e) return 'You watch this delve.';
      var others = RD.roster.filter(function (x) { return !x[4] && x[1] !== me(); }).map(function (x) { return nameOfP(x[1]); });
      return 'You are a ' + heroName(e[2]).toLowerCase() + (others.length ? ', with ' + (others.length > 4 ? others.slice(0, 4).join(', ') + ' and ' + (others.length - 4) + ' more' : listOf(others)) : ', alone');
    }
    /* the page dressed for a delve across phones: no pause (the keep runs for everyone), keel's menu ending or leaving it */
    function dress() {
      $('#pause').hidden = true; $('#follow').hidden = true;
      MENU.restart.hidden = true;
      END.again.textContent = 'Again'; END.toTitle.textContent = 'Players';
      wait.hidden = true;
    }
    /* the characters, made in turn: each by the stair, with its kind's kit and a lit torch in hand */
    var SPOTS = null;
    function spots(w) {
      if (SPOTS) return SPOTS;
      var up = w.find('<') || [3, 3], rows = w.dz.rows, sx = w.dz.start[0][0], sy = w.dz.start[0][1], out = [];
      for (var y = up[1] - 4; y <= up[1] + 4; y++) for (var x = up[0] - 4; x <= up[0] + 8; x++) {
        if (y < 0 || x < 0 || y >= w.H || x >= w.W || rows[y].charAt(x) !== '.') continue;
        out.push([x + 0.5, y + 0.5]);
      }
      out.sort(function (a, b) { return (Math.hypot(a[0] - sx, a[1] - sy) - Math.hypot(b[0] - sx, b[1] - sy)) || (a[1] - b[1]) || (a[0] - b[0]); });
      return (SPOTS = out);
    }
    function freeSpot(w) {
      var list = spots(w);
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (!w.heroes.some(function (h) { return !h.out && !h.dead && Math.hypot(h.x - s[0], h.y - s[1]) < 0.8; })) return s;
      }
      return list[0] || w.dz.start[0];
    }
    function kit(w, h) {
      if (h.cls === 'fighter') h.bag.push(w.item('torch'), w.item('draught'));
      else if (h.cls === 'rogue') h.bag.push(w.item('picks'), w.item('draught'));
      else h.bag.push(w.item('torch'), w.item('tincture'));
      h.light = w.item('torch'); w.applyStance(h, 'light');
    }
    function addChar(w, e) {
      var s = freeSpot(w), h = w.addHero(e[2], s[0], s[1]);
      h.id = e[0]; h.seat = e[3]; h.face = -Math.PI * 0.1; h.t0 = w.t;
      kit(w, h);
      return h;
    }
    function populate(w) {
      w.heroes.length = 0; SPOTS = null;
      RD.roster.forEach(function (e) { var h = addChar(w, e); if (e[4] || RD.ended[e[0]]) { h.out = true; if (e[4]) h.gone = true; } });
      ownership(w);
      w.crumbs = []; w.computeLight(false);
    }
    function ownership(w) {
      var mine = charOf(me());
      w.own = mine ? [mine[0]] : [];
      if (mine) w.sel = mine[0];
      else if (!w.hero(w.sel)) { var f = RD.roster.filter(function (e) { return !e[4]; })[0]; if (f) w.sel = f[0]; }
    }
    function cards() {   // keel's plates, this phone's own character's alone
      buildCards();
      var mine = charOf(me());
      Array.prototype.forEach.call(document.querySelectorAll('#party .card'), function (c) { if (!mine || c.getAttribute('data-id') !== mine[0]) c.parentNode.removeChild(c); });
    }
    /* who holds what, told to the world and the plates; with 'first', the camera finds this phone's own character */
    function seat(first) {
      var w = world, mine = charOf(me());
      ownership(w);
      if (RD.isHost) held();
      if (first) {
        var h0 = w.hero(w.sel);
        if (h0) { view.cam.x = h0.x; view.cam.y = h0.y; view.cam.focus = 0.7; w.crumbs = [{ x: h0.x, y: h0.y }]; }
        view.cam.free = !mine;
        tipQueue = mine ? ['You are a ' + heroName(mine[2]).toLowerCase() + ', with a torch lit. Drag to move; drag far to run.', 'A blow or a shot hits whoever is in its way, friends too.'].concat(TIPS[mine[2]] || []) : ['You are watching. Drag the map to look around.'];
      }
      var none = !mine || RD.mineEnded;
      $('#stance').hidden = none; $('#packBtn').hidden = none; $('#follow').hidden = true;
      cards();
      hudT = 0; layout();
    }
    function held() { var w = world, mid = me(); w.held = {}; RD.roster.forEach(function (e) { if (e[1] !== mid) w.held[e[0]] = true; }); }

    /* ---------- the host's own phone: its world, kept to its own character ---------- */
    function hostWorld() {
      var w = world;
      ['cmdDrag', 'cmdDragEnd', 'cmdGoto', 'cmdAttack', 'cmdDefend', 'cmdFlick', 'cmdInteract'].forEach(function (k) {
        w[k] = function (id) { if (!owns(me(), id)) return; return ORIG[k].apply(this, arguments); };
      });
      w.cmdSelect = function (id) { if (!owns(me(), id)) { whose(id); return false; } return ORIG.cmdSelect.call(this, id); };
      w.leave = function () { var e = charOf(me()); if (!e) return false; var r = leaveCheck(this, e[0]); if (r === true) hostLeave(me(), e[0]); return r; };
      held();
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
    function leaveCheck(w, cid) {   // one character climbs out alone, standing by the stair it came down
      var up = w.find('<'), h = w.hero(cid);
      if (!up || !w.standing(h)) return false;
      return Math.hypot(h.x - up[0] - 0.5, h.y - up[1] - 0.5) < 4.5 ? true : false;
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
      w.leave = function () { var e = charOf(me()); if (!e) return false; var r = leaveCheck(this, e[0]); if (r === true) send(['leave', e[0]]); return r; };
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
        var e = charOf(pid); if (!e) return;
        var r = leaveCheck(w, e[0]);
        if (r === true) hostLeave(pid, e[0]); else tell(pid, 'dr', { t: 'msg', s: 'Stand by the stair to climb out.' });
        return;
      }
      if (k === 'socket') {
        var res = c[2] || {}, sx = Math.floor(+res.x), sy = Math.floor(+res.y);
        if (String(c[1]) === 'lock' && charOf(pid) && w.ch(sx, sy) === 'L') ORIG.socketDone.call(w, 'lock', { ok: !!res.ok, x: sx, y: sy });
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
    /* what the world says goes to whoever it is for: a chest, a door or the stair to the phone holding that character;
       words, sounds and marks to every phone (a player's own word only to them; what they did here already they saw) */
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
        } else if (e.t === 'over') { ev.splice(i--, 1); allFallen(); }   // keel's party lost: here, every character still down falls
      }
    };
    function strip(e) { var o = {}; Object.keys(e).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = e[k]; }); return o; }
    function tell(pid, kind, body) { var h = room(); if (h) h.send(kind, { n: RD.n, b: body }, { to: pid }); }
    function peersIn(direct) { var h = room(); return h ? h.peers().filter(function (p) { return inRound(String(p.id)) && (!direct || p.direct); }) : []; }
    function evFor(pid) {
      return RD.out.filter(function (e) { return e._by ? (e._by === pid ? !e._loc : e.t !== 'msg') : true; }).map(strip);
    }
    /* THE WORLD OUT: what moves, thirty times a second (twenty past six phones), and what is carried, opened and found,
       whenever it changes; a character is named in each line, so one who arrives or goes is made or put away */
    var actOf = function (a) { return a ? [a.k, r2(a.t), r2(a.dur), a.dir == null ? null : r2(a.dir)] : 0; };   // nothing under way: 0
    var itemOf = function (it) { return [it.id, it.k, it.value || 0, it.burn == null ? null : r1(it.burn), it.fuel == null ? null : r1(it.fuel), it.n == null ? null : it.n]; };
    function fastOf(w) {
      return {
        n: RD.n, t: Math.round(w.t * 1000) / 1000,
        h: w.heroes.filter(function (h) { return !h.out; }).map(function (h) {
          var Lt = h.light, c = h.ctrl || {};
          return [h.id, KC[h.cls], r2(h.x), r2(h.y), r2(h.face), r2(h.vx), r2(h.vy), r1(h.hp), r1(h.sta), r1(h.mana), r2(h.flash), (h.down ? 1 : 0) | (h.dead ? 2 : 0) | (h.running ? 8 : 0),
            r1(h.downT), r2(h.parryT), r1(h.wardHp), r1(h.wardT), actOf(h.act), (!c.m || c.m === 'idle') && c.x == null && !c.foe ? 0 : [c.m || 'idle', c.x == null ? null : r2(c.x), c.y == null ? null : r2(c.y), c.foe || null],
            h.weapon, h.off, Lt ? [Lt.id, Lt.k, r1(Lt.k === 'torch' ? Lt.burn : Lt.fuel)] : null, h.quiver, h.seat == null ? null : h.seat];
        }),
        f: w.foes.filter(function (f) { return !f.dead && f.ai.s !== 'sleep'; }).map(function (f) { return [f.id, r2(f.x), r2(f.y), r2(f.face), f.hp, r2(f.flash), actOf(f.act), 1, r2(f.slowT)]; }),   // the foes awake: one asleep lies still where every phone last saw it
        fd: w.foes.filter(function (f) { return f.dead; }).map(function (f) { return f.id; }),
        s: w.shots.map(function (s) { return [s.k === 'arrow' ? 0 : 1, r2(s.x), r2(s.y), r2(s.vx), r2(s.vy)]; }),
        fl: w.flights.map(function (f) { return [f.id, r2(f.x), r2(f.y), itemOf(f.item)]; })
      };
    }
    function slowOf(w) {
      var g = [];
      for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) if (w.g[y][x] !== w.dz.rows[y].charAt(x)) g.push([x, y, w.g[y][x]]);
      return {
        c: w.conts.map(function (c) { return [c.id, c.look, c.x, c.y, c.opened ? 1 : 0, c.items.map(itemOf)]; }),
        b: w.heroes.filter(function (h) { return !h.out; }).map(function (h) { return [h.id, h.bag.map(itemOf)]; }),
        ar: w.arrows.map(function (a) { return [r2(a.x), r2(a.y), r2(a.a)]; }),
        mk: w.marks.map(function (m) { return [r2(m.x), r2(m.y), m.k, m.r, r2(m.a), r1(m.t)]; }),
        g: g
      };
    }
    function slowTo(ps) { if (!ps.length) return; RD.slowV++; var h = room(), body = { n: RD.n, v: RD.slowV, s: slowOf(world) }; ps.forEach(function (p) { h.send('wl', body, { to: p.id }); }); }
    function hostSend() {
      var h = room(); if (!h) return;
      var ps = peersIn(true), fast = fastOf(world);
      RD.every = ps.length > 6 ? 3 : 2;
      ps.forEach(function (p) { var e = evFor(String(p.id)); h.send('ws', e.length ? Object.assign({ e: e }, fast) : fast, { to: p.id, reliable: false }); });
      RD.out.length = 0;
      if (world.t - RD.slowAt >= SLOW_EVERY) {
        RD.slowAt = world.t;
        var sig = JSON.stringify(slowOf(world));
        if (sig !== RD.slowSig) { RD.slowSig = sig; slowTo(ps); }
      }
    }
    function tellRoster() {
      var h = room(); if (!h) return;
      var body = { n: RD.n, roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended) };
      peersIn(false).forEach(function (p) { h.send('dvr', body, { to: p.id }); });
      seat(false);
    }
    /* whoever arrives during a delve comes down the stair at once, as the kind they tapped, while the keep has room */
    function hostLate(pid, asked) {
      if (!RD || !RD.isHost || RD.done || !pid || pid === me()) return;
      var h = room(); if (!h) return;
      var isDirect = function () { return h.peers().some(function (p) { return String(p.id) === pid && p.direct; }); };
      if (RD.keepDone) return;   // a fresh keep is a moment away, and takes everyone here
      if (!inRound(pid)) {
        RD.names[pid] = (lobby && lobby.nameOf(pid)) || 'A friend';
        if (present() < CAP) {
          var k = kindFor(pid), e = ['c' + (++RD.seq), pid, k, RD.seq - 1, 0];
          RD.roster.push(e); addChar(world, e);
          world.msg(RD.names[pid] + ' comes down the stair, a ' + heroName(k).toLowerCase() + '.');
        } else RD.watch.push(pid);
      } else if (!asked && !isDirect()) return;
      h.send('late', { n: RD.n, b: Object.assign({}, RD.b, { roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended), host: me() }) }, { to: pid });
      if (isDirect()) slowTo([{ id: pid }]);
      tellRoster();
    }
    /* a character's player gone: the character goes with them, what it carried left on the floor where it stood */
    function dropOut(cid, why) {
      var w = world, h = w.hero(cid), e = entryOf(cid); if (!e) return;
      if (h && !h.out) {
        if (!h.dead) { h.bag.slice().forEach(function (it) { w.drop(h, it); }); if (h.light) { var Lt = h.light; h.light = null; w.dropLight(h.x, h.y, Lt); } }
        h.out = true; h.gone = true; h.act = null; h.ctrl = { m: 'idle' };
      }
      e[4] = 1; RD.ended[cid] = 1;
      if (why) w.msg(why);
    }
    function hostBye(pid) {
      if (!RD || !RD.isHost || RD.done || !inRound(pid)) return;
      var e = charOf(pid), nm = nameOfP(pid);
      if (e) { var h = world.hero(e[0]), carried = h && !h.out && !h.dead && h.bag.length; dropOut(e[0], nm + ' has gone' + (carried ? '; what they carried lies where they stood.' : '.')); }
      RD.watch = RD.watch.filter(function (x) { return x !== pid; });
      tellRoster();
    }
    /* one climbs out alone, with what they carry; or falls: that player's own end, while the keep plays on */
    function overFor(cid, escaped) {
      var w = world, h = w.hero(cid) || { bag: [], kills: 0 }, t = w.treasureOf(h);
      return { escaped: escaped, gold: escaped ? t.v : 0, items: escaped ? t.list.map(function (it) { return { k: it.k, value: it.value, by: cid }; }) : [], time: Math.max(0, w.t - (h.t0 || 0)), kills: h.kills || 0,
        party: [{ id: cid, name: h.name || 'Hero', out: !!h.out, dead: !!h.dead, down: !!h.down }], foes: w.foes.length, slain: w.foes.filter(function (f) { return f.dead; }).length };
    }
    function endFor(cid, escaped) {
      if (RD.ended[cid]) return;
      RD.ended[cid] = 1;
      var pid = holderOf(cid), o = overFor(cid, escaped);
      if (pid === me()) charEnd(o); else if (pid) tell(pid, 'dvend', o);
    }
    function hostLeave(pid, cid) {
      var w = world, h = w.hero(cid);
      if (!h || !owns(pid, cid) || leaveCheck(w, cid) !== true) return false;
      var g = w.treasureOf(h).v;
      h.out = true; h.act = null; h.ctrl = { m: 'idle' };
      w.msg(nameOfP(pid) + ' climbs out of the keep with ' + (g ? g + ' gold.' : 'nothing of value, but alive.'));
      endFor(cid, true);
      return true;
    }
    function allFallen() { RD.roster.forEach(function (e) { if (!e[4] && !RD.ended[e[0]]) endFor(e[0], false); }); keepDone(); }
    function checkEnds() {
      var w = world;
      RD.roster.forEach(function (e) { if (e[4] || RD.ended[e[0]]) return; var h = w.hero(e[0]); if (h && h.dead) endFor(e[0], false); });
      if (!RD.keepDone && RD.phase === 'play' && RD.roster.length) {
        var left = RD.roster.filter(function (e) { if (e[4] || RD.ended[e[0]]) return false; var h = w.hero(e[0]); return h && !h.out && !h.dead; });
        if (!left.length) keepDone();
      }
    }
    /* every character out or fallen: the keep is done, and a fresh one comes (the open keeps start it themselves) */
    function keepDone() {
      if (RD.keepDone) return;
      RD.doneAt = Date.now();
      var h = room(); if (h) peersIn(false).forEach(function (p) { h.send('dvdone', { n: RD.n }, { to: p.id }); });
      doneHere();
    }
    function doneHere() {
      RD.keepDone = true;
      END.again.textContent = RD.open ? 'Next keep' : 'Again';
      if (RD.open) toast('Everyone is out of this keep: a fresh one in a few seconds.');
    }
    function charEnd(o) {   // this phone's own character climbed out or fell: keel's own end, while the keep plays on
      RD.mineEnded = true;
      endGame(o);
      END.again.textContent = RD.keepDone ? (RD.open ? 'Next keep' : 'Again') : 'Watch';
      END.toTitle.textContent = 'Players';
      $('#stance').hidden = true; $('#packBtn').hidden = true;
    }
    function watch() { $('#end').hidden = true; $('#hud').hidden = false; modal = null; playing = true; view.cam.free = true; hudT = 0; layout(); }
    function hostEnd(over, why) {   // a game of one's own, its host ending it for everyone
      if (!RD || RD.done) return;
      var h = room();
      if (h) peersIn(false).forEach(function (p) { h.send('end', { n: RD.n, over: over || null, why: why || '' }, { to: p.id }); });
      RD.done = true; flash(''); wait.hidden = true;
    }

    /* ---------- THE HOST HANDED ON (ways:game-plug 2.217): the next lowest id carries the keep on from the keep it drew ---------- */
    function hostGone(old, skip) {
      if (!RD || RD.done || RD.isHost) return;
      var h = room(), mid = me(); if (!h) return;
      var here = h.peers().filter(function (p) { return p.direct; }).map(function (p) { return String(p.id); });
      var cands = RD.roster.filter(function (e) { return !e[4]; }).map(function (e) { return e[1]; }).concat(RD.watch)
        .filter(function (pid, i, a) { return a.indexOf(pid) === i && pid !== old && pid !== skip && (pid === mid || here.indexOf(pid) >= 0); }).sort();
      RD.handing = { from: old, to: cands[0] || mid, at: Date.now() };
      wait.textContent = 'The host’s phone has gone: the keep goes on…'; wait.hidden = false;
      if (RD.handing.to === mid) takeOver(old);
    }
    function maxId(w) {
      var m = 0, see = function (v) { var n = typeof v === 'number' ? v : parseInt(String(v == null ? '' : v).replace(/^\D+/, ''), 10); if (n > m) m = n; };
      w.conts.forEach(function (c) { see(c.id); c.items.forEach(function (it) { see(it.id); }); });
      w.heroes.forEach(function (h) { h.bag.forEach(function (it) { see(it.id); }); if (h.light) see(h.light.id); });
      w.flights.forEach(function (f) { see(f.id); if (f.item) see(f.item.id); });
      w.foes.forEach(function (f) { see(f.id); });
      return m;
    }
    function takeOver(old) {
      var w = world, mid = me(), h = room();
      ['cmdSelect', 'cmdDrag', 'cmdDragEnd', 'cmdGoto', 'cmdAttack', 'cmdDefend', 'cmdFlick', 'cmdInteract', 'cmdParty', 'setStance', 'take', 'put', 'drop', 'give', 'use', 'doorAction', 'socketDone', 'leave', 'setDown'].forEach(function (k) { delete w[k]; });
      RD.isHost = true; RD.host = mid; RD.handing = null; RD.snaps = []; RD.offs = []; RD.offset = null; RD.acc = 0;
      w.nextId = Math.max(w.nextId, maxId(w) + 1);   // what this copy never counted: the keep's next id
      w.foes.forEach(function (f) { if (!f.dead && f.ai) { f.ai.target = null; f.ai.path = null; } });
      if (RD.phase !== 'play') RD.phase = 'play';
      var e = charOf(old);
      if (e) dropOut(e[0], nameOfP(old) + ' has gone' + ((w.hero(e[0]) || {}).dead ? '.' : '; what they carried lies where they stood.'));
      RD.watch = RD.watch.filter(function (x) { return x !== old; });
      hostWorld();
      RD.b = Object.assign({}, RD.b, { host: mid });
      if (h) h.start({ 'in': 0, body: Object.assign({}, RD.b, { resume: 1, roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended) }) });
      w.msg('The keep goes on, carried now by ' + (nameOfP(mid) === 'A friend' ? 'this phone' : nameOfP(mid)) + '.');
      wait.hidden = true; wait.textContent = 'Waiting for the host’s phone…';
      tellRoster(); slowTo(peersIn(true));
    }
    function newHost(from, b) {   // another phone carries the keep now: its snapshots from here on
      RD.host = from; RD.isHost = false; RD.handing = null; RD.snaps = []; RD.offs = []; RD.offset = null; RD.gotSnap = false; RD.lastHeard = performance.now() / 1000;
      RD.b = Object.assign({}, RD.b, { host: from });
      rosterIn(b);
      wait.hidden = true; wait.textContent = 'Waiting for the host’s phone…';
    }
    function handOff() {   // the host leaving an open keep: the next carries it on
      var h = room(); if (h) peersIn(false).forEach(function (p) { h.send('dvhostbye', { n: RD.n }, { to: p.id }); });
      RD.done = true; flash(''); wait.hidden = true;
    }

    /* ---------- every other phone: the host's keep drawn a little behind ---------- */
    function rosterIn(b) {
      if (b.roster) RD.roster = b.roster;
      if (b.seq) RD.seq = b.seq;
      RD.names = Object.assign(RD.names, b.names || {});
      if (b.watch) RD.watch = b.watch;
      (b.ended || []).forEach(function (cid) { RD.ended[cid] = 1; });
      var w = world;
      RD.roster.forEach(function (e) { var h = w.hero(e[0]); if (!h) h = addChar(w, e); if (e[4]) { h.out = true; h.gone = true; } });
      seat(false);
    }
    function heard(m) {
      if (!m || !m.kind) return;
      var from = String(m.from), b = m.body;
      if (m.kind === 'dc') { hostCmd(from, b); return; }
      if (m.kind === 'ws') { fastIn(from, b); return; }
      if (m.kind === 'wl') { slowIn(from, b); return; }
      if (m.kind === 'dr') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n && b.b) world.ev.push(b.b); return; }
      if (m.kind === 'dvr') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) rosterIn(b); return; }
      if (m.kind === 'dvend') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n && b.b) charEnd(b.b); return; }
      if (m.kind === 'dvdone') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) doneHere(); return; }
      if (m.kind === 'dvhostbye') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) hostGone(from); return; }
      if (m.kind === 'late') { if ((!RD || RD.done || RD.keepDone) && b && b.b && b.b.dv === 2) begin(b.b, String(b.b.host || from), Date.now(), 'late'); return; }
      if (m.kind === 'end') { clientEnd(from, b); return; }
      if (m.kind === 'dvon') { if (!roundOn() && b) NET.seen = { from: from, n: b.n, at: Date.now() }; return; }
      if (m.kind === 'dv-world') { if (lobby && !inWorld() && b && b.g && b.g === lobby.code()) { setGroup(b.g); lobby.dropIn({ group: true }); } return; }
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
      (s.b || []).forEach(function (x) { var hh = w.hero(x[0]); if (hh) hh.bag = (x[1] || []).map(itemFrom); });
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
      var S = k < 0.5 ? a : b, HA = {}, HB = {};
      a.h.forEach(function (x) { HA[x[0]] = x; }); b.h.forEach(function (x) { HB[x[0]] = x; });
      a.h.forEach(function (x) { if (!w.hero(x[0])) { var nh = w.addHero(KIND[x[1]] || 'fighter', x[2], x[3]); nh.id = x[0]; nh.seat = x[22]; } });   // a character this copy has not met yet
      w.heroes.forEach(function (h) {
        var A = HA[h.id], B = HB[h.id] || A;
        if (!A) { if (!h.out) { h.out = true; h.act = null; } return; }   // out of the keep: climbed out, or gone with its player
        h.out = false;
        var P = k < 0.5 ? A : B;
        h.x = lerp(A[2], B[2], k); h.y = lerp(A[3], B[3], k); h.face = A[4] + angDiff(A[4], B[4]) * k;
        h.vx = P[5]; h.vy = P[6]; h.hp = P[7]; h.sta = lerp(A[8], B[8], k); h.mana = P[9]; h.flash = P[10];
        h.down = !!(P[11] & 1); h.dead = !!(P[11] & 2); h.running = !!(P[11] & 8);
        h.downT = P[12]; h.parryT = P[13]; h.wardHp = P[14]; h.wardT = P[15];
        h.act = actFrom(A[16], B[16], k);
        var c = P[17] || ['idle']; h.ctrl = { m: c[0] }; if (c[1] != null) { h.ctrl.x = c[1]; h.ctrl.y = c[2]; } if (c[3]) h.ctrl.foe = c[3];
        h.weapon = P[18]; h.off = P[19]; h.quiver = P[21]; if (P[22] != null) h.seat = P[22];
        var Lt = P[20];
        if (!Lt) h.light = null;
        else { if (!h.light || h.light.id !== Lt[0]) h.light = { id: Lt[0], k: Lt[1] }; if (Lt[1] === 'torch') h.light.burn = Lt[2]; else h.light.fuel = Lt[2]; }
      });
      var fa = {}, fb = {}, gone = {};
      a.f.forEach(function (x) { fa[x[0]] = x; }); b.f.forEach(function (x) { fb[x[0]] = x; }); (S.fd || []).forEach(function (id) { gone[id] = 1; });
      w.foes.forEach(function (f) {
        var A = fa[f.id], B = fb[f.id];
        if (gone[f.id]) { if (!f.dead) { f.dead = true; f.act = null; } return; }
        if (!A && !B) { if (f.ai && f.ai.s !== 'sleep') { f.ai.s = 'sleep'; f.act = null; } return; }   // asleep, where it was last seen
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
          while (RD.acc >= STEP && n < 4) { world.step(STEP); RD.acc -= STEP; n++; if (++RD.steps % RD.every === 0) hostSend(); if (!RD || RD.done) return; }
          if (n >= 4) RD.acc = 0;
          checkEnds();
        }
        if (RD.keepDone && RD.open && !RD.freshSent && Date.now() - RD.doneAt > FRESH_IN) { RD.freshSent = true; startRound(); }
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
      if (RD.handing) { if (Date.now() - RD.handing.at > 6000) { var skip = RD.handing.to; RD.handing = null; hostGone(RD.host, skip); } return; }
      if (RD.gotSnap && RD.phase !== 'count' && nowS - RD.lastHeard > 5) { hostGone(RD.host); return; }   // the host silent five seconds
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
    function quit(quietly) {   // the menu's last line: leave the delve (the host of an open keep hands it on), or end it (the host of one's own)
      if (!RD || RD.done) return;
      var wasHost = RD.isHost;
      if (RD.isHost) { if (RD.open) handOff(); else hostEnd(null, 'stopped'); }
      else end(false);
      if (!quietly) toLobby(wasHost ? '' : 'You left the delve; the others go on.');
    }
    function toLobby(word) {
      flash(''); wait.hidden = true;
      hideAll(); $('#end').hidden = true; $('#hud').hidden = true; $('#title').hidden = true;
      $('#party').innerHTML = '';   // the plates were this delve's characters; the title's keep has its own
      playing = false; modal = 'title'; attract(); layout();
      lobby.show(); if (word) lobby.float(word, 4500);
    }
    D.menu = function (m) {
      if (!roundOn()) return false;
      if (m === 'title') { closeMenu(); quit(false); return true; }
      if (m === 'restart') { closeMenu(); return true; }
      return false;
    };
    D.again = function () {
      if (!lobby.joined()) return false;
      if (RD && !RD.done && !RD.keepDone) { watch(); return true; }   // this character is out, the keep goes on: watch it
      if (RD && !RD.done && RD.open) { if (RD.isHost && !RD.freshSent) { RD.freshSent = true; startRound(); } else toast('A fresh keep comes in a moment.'); return true; }
      toLobby(); lobby.play(); return true;
    };
    D.toTitle = function () { if (!lobby.joined()) return false; if (RD && !RD.done && !RD.keepDone) quit(true); toLobby(); return true; };
    var openMenu0 = openMenu;
    openMenu = function () { openMenu0(); if (roundOn()) MENU.title.textContent = RD.isHost && !RD.open ? 'End the delve for everyone' : 'Leave the delve'; };
    /* the stair, asked by one character: it climbs out alone, with what it carries */
    var choose0 = choose;
    choose = function (e) {
      choose0(e);
      if (!roundOn() || !e || e.kind !== 'leave') return;
      var h = world.hero(e.hero), g = h ? world.treasureOf(h).v : 0, p = document.querySelector('#dialogIn p'), bt = document.querySelector('#dialogIn [data-k=leave]');
      if (p) p.textContent = (g ? 'You carry ' + g + ' gold of treasure.' : 'You carry no treasure yet.') + ' You climb out alone; the others delve on.';
      if (bt) bt.textContent = 'Climb out with what I carry';
    };

    /* each other character's player, under it, and its ring in their colour */
    var drawText0 = view.drawText;
    view.drawText = function (ctx, w) {
      drawText0.call(this, ctx, w);
      if (!roundOn()) return;
      var self = this, mid = me(), z = self.cam.z;
      ctx.font = '600 11px system-ui, -apple-system, Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      w.heroes.forEach(function (h) {
        if (h.dead || h.out || h.seat == null) return;
        var e = entryOf(h.id); if (!e || e[4]) return;
        var tint = TINTS[h.seat % TINTS.length], c = self.toScreen(h.x, h.y);
        ctx.globalAlpha = 0.85; ctx.strokeStyle = tint; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y, (h.r + 0.1) * z, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
        if (e[1] === mid) return;
        var s = self.toScreen(h.x, h.y + h.r + 0.32), t = nameOfP(e[1]);
        ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3; ctx.strokeText(t, s.x, s.y);
        ctx.fillStyle = tint; ctx.fillText(t, s.x, s.y); ctx.globalAlpha = 1;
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
        else if (pid === RD.host) hostGone(pid);
      });
    })();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && roundOn() && !RD.isHost) RD.offs = []; });   // back from sleep: the clock read afresh

    /* hooks a test reads */
    window.__delveNet = { get RD() { return RD; }, get NET() { return NET; }, lobby: lobby, kindGroups: kindGroups, startRound: startRound, world: function () { return world; }, CAP: CAP, hostGone: hostGone };
    return D;
  })();
