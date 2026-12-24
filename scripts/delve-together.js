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
     of a kind as like), PLAY (Delve starts the delve on every phone at once). THE WORLD (since 23 Dec 2026) is level 1
     made endless, behind Delve's ticket for open play (function:delve 7.2): keel's keep at every place of a grid, joined
     by a door in each outer wall, twelve to a keep (THE LEVEL, ENDLESS, below); from a game of one's own, Join takes
     everyone there in together, on any one of their tickets. A friends' game by its link stays free, and so does one phone.
     THE DELVE: whoever presses Delve hosts. The host's phone runs keel's world sixty steps a second and sends what moves
     thirty times a second (twenty past six phones) to every phone joined directly, and what is carried, opened and found
     whenever it changes. Every other phone keeps a copy of the same keep, built from the same seed, whose commands go to
     the host instead: keel's own drags, taps, flicks and pack buttons, for that phone's own character alone. A character
     is its player's: its own name and ring, its kind's kit and a lit torch. Whoever arrives comes down the stair at once;
     whoever leaves takes their character with them, what it carried left on the floor where it stood; one climbs out
     alone with what they carry, or falls; and when every character in the keep is out or fallen, a fresh keep (the open
     keeps start it themselves, a few seconds on; a game of one's own on Again). THE HOST HANDED ON (ways:game-plug 2.217):
     when the host's phone goes, or falls silent, or leaves an open keep, the next lowest id still in the delve and joined
     directly carries the keep on from the keep it last drew.
     LEVELS (lane delve-levels.1, 24 Dec 2026, at David's 'different levels … they should be built in a similar way … a
     provisional one that a small group can play and go into, but we also have the world version for each level'): every way
     in is played on whichever level is chosen, keel's keep or a cartridge's (scripts/delve-levels.js), and a stair leads on.
     Among friends the lobby's own button says which level, its map made new each time, and at a stair they go on together,
     each level kept as they left it; in the world every level is an endless grid of its own, moor-x1y0 over x1y0 over
     undercroft-x1y0, and one goes up or down alone, as through a door. A start names its level and the digest of its
     cartridge; a phone holding other words for it reads the beach again, then asks the host for his, before it begins.
     EVERY WAY IN IS THE KEEP (the same day, at David's 'levels should only be accessible within the game -- starting with
     keep and then the different levels are found at the steps … other cartridges can be found at a location where there are
     different steps or portals'): the lobby's button for a level is gone (a maker trying their own still brings friends to
     it), and what other people have made is gone into by the doorstones on the moor, as by a stair: among friends together,
     in the world alone, to the middle of that place's own world, and back out at the same doorstone.
     A CUP is the one way anything is paid for and won (at his 'ensure we can run clean cups where people pay to play and end
     up with rewards'): the site's own race cup (games/cup.js), held in any one level, Delve's or anybody's. Everyone who
     entered goes in at its time, a character each, all in the one place, with some minutes on the clock; what each carries
     out by the way they came is their score; the host's phone writes the order, and the cup's page shares out the entries. */
  var NETD = (function () {
    'use strict';
    var D = { on: false, route: function () {}, frame: function () {}, stair: function () {}, again: function () { return false; }, toTitle: function () { return false; }, menu: function () { return false; } };
    var L = window.GameLobby;
    if (!L) return D;
    var room = function () { return window.beachRoom || null; };
    var ORDER = World.util.ORDER, angDiff = World.util.angDiff;
    var CAP = 12;   // characters in one keep, the only limit (David, 21 Dec 2026: 'at any location, there should be a max of 12')
    var capOf = function (n) { return Math.min(CAP, Levels.hands(n)); };   // fewer where a level says so: one for one alone, one for a pair (its cartridge's hands)
    var DELAY = 0.08, SLOW_EVERY = 0.25, FRESH_IN = 8000;
    var DV = function (n) { return n === Levels.KEEP ? 2 : 3; };   // the wire's number: 3 for a level, so a page opened before there were levels leaves it alone; the keep's is as it was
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
    function bodies(w, by, blade) {   // the foes alive and the characters standing, but the striker; none a blade cannot reach (a creature aloft), none out of sight under water
      var out = [], i;
      for (i = 0; i < w.foes.length; i++) { var fo = w.foes[i]; if (!fo.dead && !(blade && fo.up) && !(fo.hid && Levels.whoOf(fo) === 'swim')) out.push(fo); }
      for (i = 0; i < w.heroes.length; i++) if (w.heroes[i].id !== by && w.standing(w.heroes[i])) out.push(w.heroes[i]);
      return out;
    }
    World.prototype.heroStrike = function (h, a) {
      if (!roundOn()) return STRIKE.call(this, h, a);
      var w = this.weaponOf(h), all = bodies(this, h.id, true), best = null, bestS = 1e9;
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
      '.card .who{display:block;font-size:10.5px;line-height:1.1;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#dvKind{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(8,6,4,.72)}#dvKind[hidden]{display:none}',
      '#dvKind .dvk-in{background:rgba(22,18,14,.97);border:1px solid rgba(236,227,207,.16);border-radius:16px;padding:18px 18px 12px;color:#ece3cf;text-align:center;max-width:92vw}',
      '#dvKind b{display:block;font:600 22px/1.2 var(--serif)}#dvKind small{display:block;color:#a99d88;font-size:14px;margin:2px 0 12px}#dvKind .dvk-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}',
      '#dvKind button{font:inherit;color:inherit;background:rgba(236,227,207,.05);border:2px solid;border-radius:999px;padding:.55em 1.1em;cursor:pointer;min-width:6.5em}',
      '#dvKind .dvk-no{border:0;background:none;opacity:.7;margin-top:10px;min-width:0;padding:.3em .8em}'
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
      var sorted = ps.slice().sort(byId), by = {}, w = [], n = 0, most = capOf(lvNow());
      KIND.forEach(function (k) { by[k] = []; });
      sorted.forEach(function (p, i) {
        if (n >= most) { w.push(p.id); return; }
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
    var RD = null, NET = { seen: null }, INAT = 0;   // INAT: when this phone came into the room
    var roundOn = function () { return !!(RD && !RD.done); };
    var seenOn = function () { return !!(NET.seen && Date.now() - NET.seen.at < 5000); };
    Object.defineProperty(D, 'on', { get: roundOn });
    Object.defineProperty(D, 'still', { get: function () { return !!(LV && LV.phase !== 'in' && (!RD || RD.done)); } });   // on the way from one place to the next: the last one stands as it was left, nothing in it stepped by this phone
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
    function togetherToWorld() {   // the group's one ticket asked first, while everyone is here; then one keep with room for them all, the tapper last
      var h = room(); if (!h || !lobby || !XR || LV || alone()) return;
      lobby.gate('world', function () {
        var g = lobby.code(); setGroup(g);
        var others = function () { return h.peers().filter(function (p) { return p.status !== 'gone'; }).length; };
        lobby.float('Into the world, all of you…', 3000);
        REG.read().then(function (ls) {
          var word = XR.word(XR.nearest(ls, others() + 1, capOf(lvNow()), lvOn(lvNow()))), mine = myKind();
          if (others()) h.send('dv-world', { g: g, w: word }, {});
          var t0 = Date.now();
          (function go() { if (!others() || Date.now() - t0 > 4000) { goTo(word, { k: mine }); return; } setTimeout(go, 200); })();
        });
      }, function () {});
    }

    /* ---------- the lobby: online, invite, play ---------- */
    var frontSlot = document.createElement('div'), dropping = false; frontSlot.className = 'dv-front';
    { var tin = $('#title .tin'), picker = $('#picker'); if (tin && picker) tin.insertBefore(frontSlot, picker); }
    var LVSET = { id: 'level', label: 'Level', hidden: true, show: function () { return false; }, choices: LEVEL.list().map(function (n) { return [n, LEVEL.title(n)]; }), def: LEVEL.now(), note: function (v) { return LEVEL.known(v) ? LEVEL.about(v) : 'A level this phone is learning…'; }, any: function (v) { return /^[a-z][a-z0-9-]{0,17}$/.test(String(v)); } };
    var LCFG = {
      game: 'delve', title: 'Delve', thing: 'character', play: 'Delve', max: CAP,
      settings: [LVSET],
      groups: kindGroups, pick: true, nameGroups: false, needReady: true,
      inviteText: 'Come and delve with me: a character each, on our own phones.',
      theme: { '--lb-bg': 'rgba(22,18,14,.97)', '--lb-ink': '#ece3cf', '--lb-mute': '#a99d88', '--lb-line': 'rgba(236,227,207,.16)', '--lb-chip': 'rgba(236,227,207,.05)', '--lb-accent': '#e0702a', '--lb-on': '#1a0d05', '--lb-disp': '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', '--lb-font': 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif' },
      front: { into: frontSlot, label: 'Play online', small: 'with friends, a character each, on your own phones',
        extras: [{ label: 'The world', small: 'Delve without end', act: function () { setGroup(''); toWorld(); } }].concat(window.GameCup ? [{ label: 'Cups', small: 'enter, and win', act: function () { CUP.list(); } }] : []) },
      join: { label: 'The world', small: 'all of you, together', words: 'The world is Delve made endless, keep after keep joined at their edges, and every level under and over them: everyone here goes in together, at the keep nearest the middle with room for you all, twelve to a place.', act: togetherToWorld },
      mine: function () { return GROUP ? { g: GROUP } : {}; },
      status: function () {
        if (roundOn()) return { line: 'delving', busy: 'A delve is on.' };
        if (seenOn()) return lobby && lobby.match && lobby.match() ? { line: 'the delve is on', busy: 'The cup’s delve is on.' } : { line: 'a delve is on', play: 'Join them', playLine: 'down the stair now' };
        if (lobby && lobby.joined() && lobby.match && lobby.match() && Date.now() - INAT < 4500) return { line: 'looking who is here', busy: 'Looking who is here…' };   // a cup starts by itself: a phone just come in, seeing nobody yet, would start a second one
        return lobby && lobby.joined() ? { playLine: seatLine() } : null;
      },
      onPlay: function (ctx) {
        var M = lobby.match && lobby.match(); if (M && M.race) { startCup(ctx, M); return; }
        if (seenOn() && !roundOn()) { var h = room(); if (h) h.send('dc', { n: NET.seen.n, c: ['join'] }, { to: NET.seen.from }); lobby.float('Joining the delve…'); return; }
        startRound(ctx);
      },
      onChange: function () {   // an open game by the lobby's own drop-in (an old link at ?join=1): the world is the level now
        showLevel();
        if (!XR || LV || dropping || !lobby || !lobby.joined() || lobby.kind() !== 'drop') return;
        dropping = true; lobby.leave(); setTimeout(function () { dropping = false; toWorld(); }, 0);
      },
      onPhase: function (p) {
        if (p === 'invite') INAT = Date.now();
        if (p === 'invite') { $('#title').hidden = true; if (XR && XR.place(lobby.code())) placeLink(lobby.code()); }   // a keep of the world is never a friends' game
        if (p === 'front') { if (roundOn()) quit(true); setGroup(''); solo(); $('#party').innerHTML = ''; showTitle(); }
      }
    };
    var lobby = L.make(LCFG); lobby.state.sets.level = LEVEL.now();   // the keep, but where a maker is trying a level; carried on the wire and shown nowhere, under 'more' neither
    /* the level everyone here will play: the lobby's own setting, drawn behind it; on the front, this phone's own choice */
    var lvNow = function () { var n = lobby && lobby.joined() ? lobby.settings().level : LEVEL.now(); return LEVEL.known(n) ? n : LEVEL.now(); };
    function showLevel() {
      if (!lobby || !lobby.joined() || roundOn() || LV) return; var n = lobby.settings().level;
      if (!LEVEL.known(n)) { learn(n); return; }
      if (n !== LEVEL.now()) { LEVEL.pick(n); if (modal === 'title') { attract(); layout(); } }
    }
    /* a level another phone here has set and this one has never met: read from the beach, or, where it stands on somebody's
       phone alone, asked of whoever here has it */
    var LEARN = {};
    function learn(n) {
      if (LEVEL.known(n)) return Promise.resolve(true); if (LEARN[n]) return LEARN[n].p;
      var L = LEARN[n] = { yes: null };
      return L.p = LEVEL.load(n, true).then(function (ok) {
        if (ok) return true;
        return new Promise(function (yes) { var tries = 0; L.yes = function (v) { L.yes = null; yes(v); }; (function ask() { if (!L.yes) return; var h = room(); if (++tries > 25 || !lobby.joined()) { L.yes(false); return; } if (h) h.send('dvcg', { want: n }, {}); setTimeout(ask, 900); })(); });
      }).then(function (ok) { delete LEARN[n]; if (ok) { showLevel(); lobby.draw(); } return ok; });
    }
    LEVEL.on(function () {
      LEVEL.list().forEach(function (n) { if (!LVSET.choices.some(function (c) { return c[0] === n; })) LVSET.choices.push([n, LEVEL.title(n)]); });
      LVSET.choices.sort(function (a, b) { return LEVEL.height(b[0]) - LEVEL.height(a[0]); });
      if (lobby && !lobby.joined()) lobby.state.sets.level = LEVEL.now();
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
      learn(lobby.settings().level).then(function () { return LEVEL.load(lvNow()); }).then(function () { var lvl = lvNow(); if (lobby.joined()) h.start({ 'in': 3000, body: { dv: DV(lvl), n: n, seed: seed, lvl: lvl, cg: cgOf(lvl), roster: roster, seq: seat, names: names, watch: watch, open: inWorld() ? 1 : 0 } }); });
    }
    /* the same words for a level on every phone: a start names the digest of its cartridge; holding another, this phone reads
       the beach again, then asks the host for his, and begins once they agree */
    var cgOf = function (n) { var L0 = Levels.LEVELS[n]; return n && n !== Levels.KEEP && L0 ? L0.digest : ''; }, PREP = null;
    function levelReady(b, from, then) {
      var n = b.lvl || Levels.KEEP, ok = function () { return n === Levels.KEEP || !b.cg || cgOf(n) === b.cg; };
      if (ok()) { then(); return; }
      var mine0 = PREP = { n: b.n, lvl: n, cg: b.cg, then: then }; flash('<small>' + esc(LEVEL.title(n)) + '…</small>');
      LEVEL.load(n, true).then(function () {
        if (PREP !== mine0) return; if (ok()) { PREP = null; then(); return; }
        var h = room(), tries = 0; (function ask() { if (PREP !== mine0) return; if (++tries > 12) { PREP = null; flash(''); toLobby('This level could not be read just now: try again.'); return; } if (h) h.send('dvcg', { want: n }, { to: from }); setTimeout(ask, 700); })();
      });
    }
    function cartIn(from, b) {   // the host asked for his words of a level, or his words come
      var h = room(); if (!b || !h) return;
      if (b.want) { var L1 = Levels.LEVELS[b.want]; if (L1) h.send('dvcg', { n: b.want, raw: L1.raw }, { to: from }); return; }
      if (b.raw && LEARN[b.n] && LEARN[b.n].yes) { if (LEVEL.lend(b.n, b.raw)) LEARN[b.n].yes(true); return; }
      if (PREP && b.n === PREP.lvl && b.raw && Levels.digestOf(b.raw) === PREP.cg) { var P0 = PREP; PREP = null; try { Levels.add(b.n, b.raw); } catch (e) { return; } P0.then(); }
    }
    function onStart(x) {
      var b = x && x.body;
      if (!b || (b.dv !== 2 && b.dv !== 3) || !lobby.joined()) return;
      var from = String(x.from);
      if (b.resume) { if (RD && !RD.done && RD.n === b.n && from !== me()) heardHost(from, b); return; }   // the keep handed on
      if (b.lv) {   // a keep of the level: this phone's own start, or another's start of the keep it is in
        if (from === me()) { if (LV && LV.word === b.lv && LV.phase === 'starting') begin(b, from, x.at, 'late'); return; }
        if (RD && !RD.done && RD.lv === b.lv && RD.isHost && b.n < RD.n) yieldTo(from, b.n);   // the earlier keep stands
        return;
      }
      if (RD && !RD.done) {   // a delve under way stands, unless it is done, or two starts cross in their countdown (the lower id's stands)
        if (b.pass && from === RD.host && b.n > RD.n) { levelReady(b, from, function () { if (RD && RD.n >= b.n) return; if (RD) RD.done = true; begin(b, from, Date.now(), 'late'); }); return; }   // on to another level, the whole party together
        if (RD.keepDone || (from === RD.host && b.n !== RD.n)) RD.done = true;
        else if (RD.phase === 'count' && from < String(RD.host)) end(true);
        else return;
      }
      var at0 = x.at; levelReady(b, from, function () { if (RD && !RD.done && RD.n >= b.n) return; begin(b, from, at0, b.pass ? 'late' : 'count'); });
    }

    /* ---------- the keep, on every phone ---------- */
    function begin(b, from, at, ph) {
      var mid = me();
      RD = { n: b.n, host: from, isHost: from === mid, b: b, roster: JSON.parse(JSON.stringify(b.roster || [])), seq: b.seq || 0, names: Object.assign({}, b.names || {}), watch: (b.watch || []).slice(), open: !!b.open,
        at: at, phase: ph, done: false, keepDone: false, doneAt: 0, freshSent: false, ended: {}, mineEnded: false, handing: null,
        snaps: [], offs: [], offset: null, lastHeard: 0, acc: 0, steps: 0, out: [], slowV: 0, slowSig: '', slowAt: 0, beaconAt: 0, pend: null, pendAt: 0, gotSnap: false, packSig: '', every: 2,
        gen: b.gen || 0, heard: {}, adrift: {}, asked: {}, hostedAt: Math.max(Date.now(), at || 0) };   // gen: how often it has changed hands; heard: when each phone was last heard; adrift: whose phone has gone quiet, and since when
      (b.ended || []).forEach(function (cid) { RD.ended[cid] = 1; });
      NET.seen = null;
      lobby.phase('play');
      RD.lv = XR && XR.place(b.lv) ? XR.word(XR.place(b.lv)) : ''; RD.startedAt = Date.now(); RD.savedAt = 0; RD.regAt = 0;
      if (RD.lv) {   // the keep at its place, as it was left; past the first, named in place of keel's welcome
        buildAt(RD.lv, b.seed); if (b.st) keepIn(world, b.st);
        if (LV && LV.tipped) { var tb = $('#toasts'); if (tb && tb.lastChild && tb.lastChild.textContent === LEVEL.say(Levels.nameOf(world), 'hello')) tb.removeChild(tb.lastChild); toast(placeWords(RD.lv) + (b.st ? ', as it was left.' : '.')); }
      }
      else { newGame(['fighter'], b.seed, b.lvl || Levels.KEEP); if (b.st) keepIn(world, b.st); }   // keel's own start: the keep, or the level chosen, and the view; the same seed on every phone, so the same map
      world.sky0 = +b.sky || 0;
      RD.cup = b.cup && b.cup.mins > 0 ? b.cup : null; world.cup = RD.cup ? { ends: RD.cup.mins * 60 } : null; RD.took = RD.cup && b.took ? Object.assign({}, b.took) : {}; RD.was = RD.cup && b.was ? Object.assign({}, b.was) : {}; RD.had = {};
      dress(); cupClock();
      populate(world);
      if (RD.isHost && b.cr) { Object.keys(b.cr).forEach(function (cid) { var hh = world.hero(cid), c = carryOk(b.cr[cid]); if (hh && c) wearCarry(world, hh, c); }); }
      delete RD.b.cr;
      if (RD.lv && LV && LV.word === RD.lv) LV.phase = 'in';
      if (RD.isHost) hostWorld(); else mirror(world);
      seat(true);
      if (!RD.isHost && !inRound(mid)) { var h = room(); if (h) h.send('dc', { n: RD.n, c: ['join'] }, { to: RD.host }); }
      RD.mineEnded = !!(charOf(mid) && RD.ended[charOf(mid)[0]]);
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
      var at = RD.lv ? placeWords(RD.lv) + ' · ' : Levels.nameOf(world) !== Levels.KEEP ? LEVEL.title(Levels.nameOf(world)) + ' · ' : '';
      if (!e) return at + 'You watch this delve.';
      var others = RD.roster.filter(function (x) { return !x[4] && !RD.ended[x[0]] && x[1] !== me(); }).map(function (x) { return nameOfP(x[1]); });
      return at + 'You are a ' + heroName(e[2]).toLowerCase() + (others.length ? ', with ' + (others.length > 4 ? others.slice(0, 4).join(', ') + ' and ' + (others.length - 4) + ' more' : listOf(others)) : ', alone');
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
      if (SPOTS) return SPOTS; if (w.level) return (SPOTS = Levels.by(w, 'up'));
      var up = w.find('<') || [3, 3], rows = w.dz.rows, sx = w.dz.start[0][0], sy = w.dz.start[0][1], out = [];
      for (var y = up[1] - 4; y <= up[1] + 4; y++) for (var x = up[0] - 4; x <= up[0] + 8; x++) {
        if (y < 2 || x < 2 || y >= w.H - 2 || x >= w.W - 2 || rows[y].charAt(x) !== '.') continue;   // never in a door's passage at the edge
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
        var lt = LEVEL.tips(Levels.nameOf(w)); tipQueue = lt.slice();
        if (!(RD.lv && LV && LV.tipped) && !RD.b.pass) {
          tipQueue = mine ? ['You are a ' + heroName(mine[2]).toLowerCase() + ', with a torch lit. Drag to move; drag far to run.', 'A blow or a shot hits whoever is in its way, friends too.'].concat(RD.lv ? [w.level ? 'A gap in each edge leads on to the next.' : 'A door in each outer wall leads on to the next keep.'] : []).concat(lt, TIPS[mine[2]] || []) : ['You are watching. Drag the map to look around.'];
          if (RD.lv && LV && mine) LV.tipped = true;
        }   // the tips once in the world: not keel's one-phone tips again at every keep, a level's own once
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
      RD.heard[pid] = Date.now(); if (k === 'here') return;
      if (k === 'join') { if (RD.lv) hostJoin(pid, c[1]); else hostLate(pid, true); return; }
      if (k === 'bye') { hostBye(pid); return; }
      if (k === 'stair') { hostStair(pid, String(c[1] || ''), String(c[2] || '')); return; }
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
        if (/^(drag|dragend|goto|flick)$/.test(k) && !(isFinite(+c[2]) && isFinite(+c[3]))) return;   // an order to nowhere is no order: one body at no place would stop the world for everyone in it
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
    var actOf = function (a) { var o = a ? [a.k, r2(a.t), r2(a.dur), a.dir == null ? null : r2(a.dir)] : 0; if (o && a.x != null && a.k !== 'busy') o.push(r2(a.x), r2(a.y)); return o; };   // nothing under way: 0; a throw or a stoop says where it will land
    /* a thing of one level carried into another says what it is, once, for the phones that never saw where it came from */
    var itemOf = function (it) { var o = [it.id, it.k, it.value || 0, it.burn == null ? null : r1(it.burn), it.fuel == null ? null : r1(it.fuel), it.n == null ? null : it.n], I = DATA.ITEMS[it.k]; if (I && I.of && I.of !== Levels.nameOf(world)) o.push([I.name, I.slots, I.kind, I.heal || 0, I.sta || 0, I.mana || 0, I.sick || 0, I.food ? 1 : 0]); return o; };
    function thingIn(a) {   // such a thing met: taken into this phone's table, every number held to sane ends
      var k = String(a && a[1] || ''), d = a && a[6]; if (DATA.ITEMS[k]) return true; if (!Array.isArray(d) || !/^[a-z][a-z0-9-]{0,17}\/[a-z][a-z0-9-]{0,23}$/.test(k)) return false;
      var kind = ['treasure', 'potion', 'key'].indexOf(d[2]) >= 0 ? d[2] : 'treasure', I = { of: k.split('/')[0], name: String(d[0] || 'Something').slice(0, 32), slots: Math.max(1, Math.min(5, d[1] | 0)), kind: kind }; if (kind === 'potion') { I.heal = Levels.clampN(d[3], 0, 32, 0); I.sta = Levels.clampN(d[4], 0, 100, 0); I.mana = Levels.clampN(d[5], 0, 12, 0); I.sick = Levels.clampN(d[6], 0, 30, 0); if (d[7]) I.food = 1; I.says = 'from ' + LEVEL.title(I.of); }
      DATA.ITEMS[k] = I; return true;
    }
    var HURL = Levels.SHOTS, seenFoe = function (f) { return !f.dead && !f.ai.far && (f.ai.s !== 'sleep' || !!f.woke); };   // one that woke and lay down again is still told of
    function fastOf(w) {
      return {
        n: RD.n, t: Math.round(w.t * 1000) / 1000,
        h: w.heroes.filter(function (h) { return !h.out; }).map(function (h) {
          var Lt = h.light, c = h.ctrl || {};
          return [h.id, KC[h.cls], r2(h.x), r2(h.y), r2(h.face), r2(h.vx), r2(h.vy), r1(h.hp), r1(h.sta), r1(h.mana), r2(h.flash), (h.down ? 1 : 0) | (h.dead ? 2 : 0) | (h.heldT > 0 ? 4 : 0) | (h.running ? 8 : 0) | (h.slowT > 0 ? 16 : 0),
            r1(h.downT), r2(h.parryT), r1(h.wardHp), r1(h.wardT), actOf(h.act), (!c.m || c.m === 'idle') && c.x == null && !c.foe ? 0 : [c.m || 'idle', c.x == null ? null : r2(c.x), c.y == null ? null : r2(c.y), c.foe || null],
            h.weapon, h.off, Lt ? [Lt.id, Lt.k, r1(Lt.k === 'torch' ? Lt.burn : Lt.fuel)] : null, h.quiver, h.seat == null ? null : h.seat];
        }),
        f: w.foes.filter(seenFoe).map(function (f) { return [f.id, r2(f.x), r2(f.y), r2(f.face), r1(f.hp), r2(f.flash), actOf(f.act), (f.ai.s !== 'sleep' ? 1 : 0) | (f.hid ? 2 : 0) | (f.up ? 4 : 0) | (f.has ? 8 : 0), r2(f.slowT)]; }),   // the foes awake and near someone: one asleep, or far from everyone, lies still where every phone last saw it
        fd: w.foes.filter(function (f) { return f.dead; }).map(function (f) { return f.id; }),
        s: w.shots.map(function (s) { return [s.k === 'arrow' ? 0 : 1, r2(s.x), r2(s.y), r2(s.vx), r2(s.vy)]; }).concat((w.hurls || []).map(function (s) { var o = [2 + HURL.indexOf(s.k), r2(s.x), r2(s.y), r2(s.vx), r2(s.vy)]; if (s.T) o.push(r2(s.x0), r2(s.y0), r2(s.x1), r2(s.y1), r2(s.t), r2(s.T), s.r); return o; })),
        fl: w.flights.map(function (f) { return [f.id, r2(f.x), r2(f.y), itemOf(f.item)]; })
      };
    }
    function slowOf(w) {
      var g = [];
      for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) { var c0 = w.dz.rows[y].charAt(x); if (w.g[y][x] !== c0 && !(w.drained && c0 === 'v' && w.g[y][x] === '~')) g.push([x, y, w.g[y][x]]); }   // a sluice run dry is one word, not a tile each
      return {
        dr: w.drained ? 1 : 0, hs: w.foes.filter(function (f) { return f.has && !f.dead; }).map(function (f) { return [f.id, itemOf(f.has)]; }),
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
      var body = inCup({ n: RD.n, roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended) });
      peersIn(false).forEach(function (p) { h.send('dvr', body, { to: p.id }); });
      seat(false);
    }
    /* whoever arrives during a delve comes down the stair at once, as the kind they tapped, while the keep has room */
    function hostLate(pid, asked) {
      if (!RD || !RD.isHost || RD.done || !pid || pid === me()) return;
      var h = room(); if (!h) return;
      var isDirect = function () { return h.peers().some(function (p) { return String(p.id) === pid && p.direct; }); };
      if (RD.keepDone) return;   // a fresh keep is a moment away, and takes everyone here
      if (RD.cup && !inRound(pid)) {   // someone whose character still stands there, their page lost: it is theirs again, as it stands
        RD.names[pid] = (lobby && lobby.nameOf(pid)) || 'A friend'; var e1 = bodyOf(pid);
        if (e1 && !liveNow()[e1[1]]) handBody(e1, pid);
        else if (e1) { RD.asked[pid] = RD.asked[pid] || Date.now(); if (Date.now() - RD.asked[pid] < 12000) return; }   // the page they lost may only just have gone: asked again in a moment; still there after twelve seconds, it is another's phone, and this one watches
      }
      if (!inRound(pid)) {
        RD.names[pid] = (lobby && lobby.nameOf(pid)) || 'A friend';
        if (present() < capOf(Levels.nameOf(world)) && (!RD.cup || cupMay(pid))) {   // into a cup's delve, only one who entered the cup, and never twice
          var k = kindFor(pid), e = ['c' + (++RD.seq), pid, k, RD.seq - 1, 0];
          RD.roster.push(e); addChar(world, e); if (RD.cup) cupBack(e[0], pid);
          world.msg(RD.names[pid] + ' comes down the stair, a ' + heroName(k).toLowerCase() + '.');
        } else RD.watch.push(pid);
      } else if (!asked && !isDirect()) return;
      h.send('late', { n: RD.n, b: lateBody() }, { to: pid });
      if (isDirect()) slowTo([{ id: pid }]);
      tellRoster();
    }
    /* a character's player gone: the character goes with them, what it carried left on the floor where it stood */
    function dropOut(cid, why) {
      var w = world, h = w.hero(cid), e = entryOf(cid); if (!e) return;
      if (h && !h.out) {
        if (RD.cup && !h.dead) RD.was[cupCode(e[1])] = Math.max(1, Math.round(h.hp));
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
      if (RD.cup) { cupTook(cid, pid, escaped, o); tellRoster(); }   // told at once, so it stands though the host's phone goes the next moment
      if (pid === me()) charEnd(o); else if (pid) tell(pid, 'dvend', o);
    }
    function hostLeave(pid, cid) {
      var w = world, h = w.hero(cid);
      if (!h || !owns(pid, cid) || leaveCheck(w, cid) !== true) return false;
      var g = w.treasureOf(h).v;
      h.out = true; h.act = null; h.ctrl = { m: 'idle' };
      w.msg(nameOfP(pid) + (w.level ? ' is out, with ' : ' climbs out of the keep with ') + (g ? g + ' gold.' : 'nothing of value, but alive.'));
      endFor(cid, true);
      return true;
    }
    function allFallen() { RD.roster.forEach(function (e) { if (!e[4] && !RD.ended[e[0]]) endFor(e[0], false); }); if (!RD.lv) keepDone(); }
    function checkEnds() {
      var w = world;
      RD.roster.forEach(function (e) { if (e[4] || RD.ended[e[0]]) return; var h = w.hero(e[0]); if (h && h.dead) endFor(e[0], false); else if (h && RD.cup) RD.had[e[0]] = w.treasureOf(h).v; });   // what each has, as they stand: a fall spills it
      if (!RD.keepDone && !RD.lv && RD.phase === 'play' && RD.roster.length) {
        var left = RD.roster.filter(function (e) { if (e[4] || RD.ended[e[0]]) return false; var h = w.hero(e[0]); return h && !h.out && !h.dead; });
        if (!left.length) keepDone();
      }
    }
    /* every character out or fallen: the keep is done, and a fresh one comes (the open keeps start it themselves) */
    function keepDone() {
      if (RD.keepDone) return;
      RD.doneAt = Date.now();
      if (RD.cup) cupOrder();
      var h = room(); if (h) peersIn(false).forEach(function (p) { h.send('dvdone', { n: RD.n, took: RD.cup ? RD.took : null }, { to: p.id }); });
      doneHere();
    }
    function doneHere() {
      RD.keepDone = true;
      if (RD.cup) { cupDone(); return; }
      END.again.textContent = RD.open ? 'Next keep' : 'Again';
      if (RD.open) toast('Everyone is out of this keep: a fresh one in a few seconds.');
    }
    function charEnd(o) {   // this phone's own character climbed out or fell: keel's own end, while the keep plays on
      RD.mineEnded = true;
      endGame(o);
      if (RD.cup) { cupEnd(o); return; }
      END.again.textContent = RD.lv ? 'Down again' : RD.keepDone ? (RD.open ? 'Next keep' : 'Again') : 'Watch';
      END.toTitle.textContent = RD.lv ? 'Leave the world' : 'Players';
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
      OWNED.forEach(function (k) { delete w[k]; });
      RD.gen = (RD.gen || 0) + 1; RD.heard = {}; RD.adrift = {}; RD.hostedAt = Date.now();
      RD.isHost = true; RD.host = mid; RD.handing = null; RD.snaps = []; RD.offs = []; RD.offset = null; RD.acc = 0;
      w.nextId = Math.max(w.nextId, maxId(w) + 1);   // what this copy never counted: the keep's next id
      /* what this phone drew says what a body was doing, never the whole of it (at whom, how fast, how often). So an act the wire
         tells whole goes on, any other begins again, what was in the air falls short, a walk is asked again and a walk to a chest or
         a door ends here. Until 24 Dec 2026 such a walk stopped the new host's phone for good, and a lunge lost its character. */
      var WHOLE = { recover: 1, guard: 1, parry: 1, stagger: 1, evade: 1, rise: 1 };
      w.shots = []; w.hurls = [];
      w.foes.forEach(function (f) { if (f.dead || !f.ai) return; f.ai.target = null; f.ai.path = null; if (f.act && !WHOLE[f.act.k]) f.act = null; if (f.has && !f.has.id) f.has = null; });
      w.heroes.forEach(function (o) {
        if (o.act && !WHOLE[o.act.k]) o.act = null;
        var c = o.ctrl; if (c.foe) { c.n = 1; return; }
        if (c.m === 'interact' || c.m === 'goto') o.ctrl = { m: 'idle' };
        if (c.m === 'goto') ORIG.cmdGoto.call(w, o.id, c.x, c.y);
      });
      Levels.mend(w);   // a level's works, read off its tiles
      if (RD.phase !== 'play') RD.phase = 'play';
      var e = charOf(old);
      if (e && !RD.cup) dropOut(e[0], nameOfP(old) + ' has gone' + ((w.hero(e[0]) || {}).dead ? '.' : '; what they carried lies where they stood.'));
      RD.watch = RD.watch.filter(function (x) { return x !== old; });
      hostWorld();
      RD.b = Object.assign({}, RD.b, { host: mid, gen: RD.gen });
      if (h) h.start({ 'in': 0, body: inCup(Object.assign({}, RD.b, { resume: 1, roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended) })) });
      w.msg('The keep goes on, carried now by ' + (nameOfP(mid) === 'A friend' ? 'this phone' : nameOfP(mid)) + '.');
      wait.hidden = true; wait.textContent = 'Waiting for the host’s phone…';
      tellRoster(); slowTo(peersIn(true));
    }
    /* WHO CARRIES IT, when two phones think they do (24 Dec 2026). A phone that slept while it hosted (a screen gone dark, a call) wakes to find
       another has taken the delve up, and gives it over. A phone cut off for some seconds takes it up alone, and coming back must
       not bring everyone into its own stale copy: a host that never went keeps it (stand), and whoever still hears their host stays with it */
    function slept() { var t = performance.now() / 1000; return !!((RD.frameS && t - RD.frameS > 1.2) || (RD.wokeAt && t - RD.wokeAt < 8)); }
    function heardHost(from, b) {
      if (b.gen == null) { newHost(from, b); return; }   // a page from before this: as it was
      if (!RD.isHost) { if (from !== RD.host && RD.gotSnap && !RD.handing && !slept() && performance.now() / 1000 - RD.lastHeard < 2) return; if (from === RD.host || b.gen >= RD.gen) newHost(from, b); return; }
      if (b.stand) { newHost(from, b); return; }
      if (b.gen < RD.gen || (b.gen === RD.gen && from > me())) return;   // taken up by both at once: the lower id
      var others = RD.roster.filter(function (e) { return !e[4] && !RD.ended[e[0]] && e[1] !== me() && e[1] !== from; }), heard1 = others.some(function (e) { return Date.now() - (RD.heard[e[1]] || 0) < 5000; });
      if (slept() || b.gen === RD.gen || (others.length && !heard1)) { newHost(from, b); return; }   // this phone slept, or everyone else has gone to them
      RD.gen = b.gen + 1; RD.b = Object.assign({}, RD.b, { gen: RD.gen }); var h = room(); if (h) h.send('late', { n: RD.n, b: lateBody(1) }, { to: from }); tellRoster(); slowTo([{ id: from }]);
    }
    function lateBody(stand) { return inCup(Object.assign({}, RD.b, { roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended), host: me(), gen: RD.gen || 0 }, stand ? { stand: 1 } : {})); }
    var OWNED = ['cmdSelect', 'cmdDrag', 'cmdDragEnd', 'cmdGoto', 'cmdAttack', 'cmdDefend', 'cmdFlick', 'cmdInteract', 'cmdParty', 'setStance', 'take', 'put', 'drop', 'give', 'use', 'doorAction', 'socketDone', 'leave', 'setDown'];
    function newHost(from, b) {   // another phone carries the keep now: its snapshots from here on
      if (RD.isHost) { OWNED.forEach(function (k) { delete world[k]; }); mirror(world); }   // this phone slept while it hosted, and wakes a guest
      if (b.gen != null) RD.gen = b.gen;
      RD.host = from; RD.isHost = false; RD.handing = null; RD.snaps = []; RD.offs = []; RD.offset = null; RD.gotSnap = false; RD.slowV = 0; RD.lastHeard = performance.now() / 1000; RD.at = Date.now();   // its first snapshot waited for from now, not from the delve's start: until 24 Dec 2026 a phone nine seconds into a delve could give it up in the moment between the two hosts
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
      if (RD.cup && !RD.mineEnded && !charOf(me()) && RD.roster.some(function (e) { return e[1] === me() && e[4]; }) && Date.now() - (RD.backAt || 0) > 3000) { RD.backAt = Date.now(); setTimeout(function () { if (roundOn() && RD.cup && !charOf(me())) send(['join']); }, 400); }   // away so long that the character was given up: in again by the stair
      (b.ended || []).forEach(function (cid) { RD.ended[cid] = 1; });
      if (RD.cup && b.took) { RD.took = b.took; RD.was = b.was || {}; }
      var w = world;
      RD.roster.forEach(function (e) { var h = w.hero(e[0]); if (!h) h = addChar(w, e); if (e[4]) { h.out = true; h.gone = true; } });
      seat(false);
    }
    function heard(m) {
      if (!m || !m.kind) return;
      var from = String(m.from), b = m.body;
      if (m.kind === 'dc') { hostCmd(from, b); return; }
      if (m.kind === 'dvcg') { cartIn(from, b); return; }
      if (m.kind === 'ws') { fastIn(from, b); return; }
      if (m.kind === 'wl') { slowIn(from, b); return; }
      if (m.kind === 'dr') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n && b.b) world.ev.push(b.b); return; }
      if (m.kind === 'dvr') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) rosterIn(b); return; }
      if (m.kind === 'dvend') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n && b.b) charEnd(b.b); return; }
      if (m.kind === 'dvdone') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) { if (b.took) RD.took = b.took; doneHere(); } return; }
      if (m.kind === 'dvhostbye') { if (RD && !RD.isHost && !RD.done && from === RD.host && b && b.n === RD.n) hostGone(from); return; }
      if (m.kind === 'late') {
        if (b && b.b && RD && !RD.done && RD.isHost && b.b.n === RD.n && b.b.gen != null) { heardHost(from, b.b); return; }   // two phones carrying one delve have met again
        if (b && b.b && RD && !RD.done && !RD.keepDone && RD.cup && b.b.cup && b.b.cup.code === RD.cup.code && b.b.n !== RD.n) {   // brought into another delve of the same cup: the earlier stands
          if (b.b.n > RD.n) { var h1 = room(); if (RD.isHost && h1) h1.send('dvon', { n: RD.n, cup: RD.cup.code }, { to: from }); return; }
          foldCup(from, b.b.n);
        }
        if (!b || !b.b || (b.b.dv !== 2 && b.b.dv !== 3) || (RD && !RD.done && !RD.keepDone)) return;
        if (b.b.lv ? !(LV && LV.word === b.b.lv && LV.phase !== 'in') : !!LV) return;   // a keep of the level only on the way into it
        var bb = b.b; levelReady(bb, from, function () { if (RD && !RD.done && RD.n >= bb.n) return; begin(bb, String(bb.host || from), Date.now(), 'late'); }); return;
      }
      if (m.kind === 'dvgo') { if (RD && !RD.isHost && !RD.done && RD.lv && from === RD.host && b && b.n === RD.n && b.b && XR.place(b.b.to)) goTo(b.b.to, b.b.c); return; }
      if (m.kind === 'dvfull') {   // the keep beyond the door was full after all: back through the door it went by
        if (LV && LV.phase === 'arriving' && LV.carry && LV.carry.from && LV.prev && XR.place(LV.prev)) { var back = Object.assign({}, LV.carry, { from: LV.carry.way ? 'way:' + onOf(LV.word) : /^way:/.test(LV.carry.from) ? 'up' : backBy(LV.carry.from) }); goTo(LV.prev, back); toast('No room there just now: back the way you came.'); }
        return;
      }
      if (m.kind === 'end') { clientEnd(from, b); return; }
      if (m.kind === 'dvon') {
        if (!b) return;
        if (RD && !RD.done && RD.lv && RD.isHost && b.lv === RD.lv && b.n < RD.n) { yieldTo(from, b.n); return; }   // two keeps of one place: the earlier stands
        if (RD && !RD.done && RD.cup && b.cup === RD.cup.code && b.n < RD.n) { foldCup(String(b.by || from), b.n); return; }   // two delves of one cup: the same
        if (!roundOn()) NET.seen = { from: from, n: b.n, at: Date.now() };
        return;
      }
      if (m.kind === 'dv-world') { if (lobby && !LV && b && b.g && b.g === lobby.code() && XR && XR.place(b.w)) { setGroup(b.g); var w9 = b.w; LEVEL.load(onOf(w9)).then(function () { goTo(w9, { k: myKind() }); }); } return; }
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
    var itemFrom = function (a) { thingIn(a); var it = { id: a[0], k: a[1] }; if (a[2]) it.value = a[2]; if (a[3] != null) it.burn = a[3]; if (a[4] != null) it.fuel = a[4]; if (a[5] != null) it.n = a[5]; return it; };
    var isThing = function (it) { return !!DATA.ITEMS[it.k]; };
    function dried(w) { if (w.drained) return; w.drained = true; for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) if (w.g[y][x] === 'v') w.setTile(x, y, '~'); }   // the sluice has run: the drowned rooms can be walked
    function slowIn(from, b) {
      if (!RD || RD.isHost || RD.done || from !== RD.host || !b || b.n !== RD.n || !(b.v > RD.slowV) || !b.s) return;
      RD.slowV = b.v;
      var w = world, s = b.s;
      w.conts = (s.c || []).map(function (c) { return { id: c[0], look: c[1], x: c[2], y: c[3], opened: !!c[4], items: (c[5] || []).map(itemFrom).filter(isThing) }; });
      (s.b || []).forEach(function (x) { var hh = w.hero(x[0]); if (hh) hh.bag = (x[1] || []).map(itemFrom).filter(isThing); });
      w.arrows = (s.ar || []).map(function (a) { return { x: a[0], y: a[1], a: a[2] }; });
      w.marks = (s.mk || []).map(function (m) { return { x: m[0], y: m[1], k: m[2], r: m[3], a: m[4], t: m[5] }; });
      if (s.dr) dried(w);
      (s.hs || []).forEach(function (x) { var f = w.byId(x[0]); if (f && f.ai) f.has = itemFrom(x[1]); });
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
      if (s[4] != null) { o.x = s[4]; o.y = s[5]; }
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
        h.down = !!(P[11] & 1); h.dead = !!(P[11] & 2); h.running = !!(P[11] & 8); h.heldT = P[11] & 4 ? 0.3 : 0; h.slowT = P[11] & 16 ? 0.3 : 0;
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
        if (gone[f.id]) { if (!f.dead) { f.dead = true; f.act = null; f.hid = false; } return; }
        if (!A && !B) { if (f.ai && Levels.own(f)) { f.act = null; f.ai.far = true; return; } if (f.ai && f.ai.s !== 'sleep') { f.ai.s = 'sleep'; f.act = null; } return; }   // asleep, or far from everyone, where it was last seen
        A = A || B; B = B || A;
        var P = k < 0.5 ? A : B;
        f.dead = false; f.x = lerp(A[1], B[1], k); f.y = lerp(A[2], B[2], k); f.face = A[3] + angDiff(A[3], B[3]) * k;
        f.hp = P[4]; f.flash = P[5]; f.act = actFrom(A[6], B[6], k); f.ai.s = P[7] & 1 ? 'hunt' : 'sleep'; f.slowT = P[8]; f.hid = !!(P[7] & 2); f.up = !!(P[7] & 4); f.has = P[7] & 8 ? (f.has || { k: 'coins' }) : null; f.ai.far = false;
      });
      var ds = Math.max(0, rt - a.t);
      w.shots = a.s.filter(function (s) { return s[0] < 2; }).map(function (s) { return { k: s[0] ? 'missile' : 'arrow', x: s[1] + s[3] * ds, y: s[2] + s[4] * ds, vx: s[3], vy: s[4] }; });
      w.hurls = a.s.filter(function (s) { return s[0] > 1; }).map(function (s) { var q = { k: HURL[s[0] - 2] || 'stone', x: s[1] + (s[3] || 0) * ds, y: s[2] + (s[4] || 0) * ds, vx: s[3] || 0, vy: s[4] || 0 }; if (s[10]) { q.x0 = s[5]; q.y0 = s[6]; q.x1 = s[7]; q.y1 = s[8]; q.T = s[10]; q.t = Math.min(q.T, s[9] + ds); q.r = s[11] || 1; var p = q.t / q.T; q.x = lerp(q.x0, q.x1, p); q.y = lerp(q.y0, q.y1, p); } return q; });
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
      if (RD.frameS && nowS - RD.frameS > 1.2) { RD.lastHeard = nowS; RD.offs = []; if (RD.handing) RD.handing.at = Date.now(); RD.wokeAt = nowS; }   // this phone slept (a screen gone dark, a call): what it missed is on its way, and nobody has gone
      RD.frameS = nowS;
      if (RD.isHost) {
        if (RD.phase === 'play') {
          RD.acc += dt; var n = 0;
          while (RD.acc >= STEP && n < 4) { world.step(STEP); RD.acc -= STEP; n++; if (++RD.steps % RD.every === 0) hostSend(); if (!RD || RD.done) return; }
          if (n >= 4) RD.acc = 0;
          if (RD.cup && !RD.keepDone && world.t >= RD.cup.mins * 60) shutIn();
          checkEnds();
          if (RD.cup && !RD.done && !RD.keepDone) cupTend();
          if (RD.lv && !RD.done) lvHost();
          if (!RD || RD.done) return;
        }
        if (RD.keepDone && RD.open && !RD.freshSent && Date.now() - RD.doneAt > FRESH_IN) { RD.freshSent = true; startRound(); }
        if (nowS - RD.beaconAt > 2) {   // a phone of this game not in the delve hears that one is on, and may join it
          RD.beaconAt = nowS;
          var h = room(); if (h) h.peers().forEach(function (p) { if (p.direct && !inRound(String(p.id))) h.send('dvon', { n: RD.n, lv: RD.lv || '', cup: RD.cup ? RD.cup.code : '' }, { to: p.id, reliable: false }); });
        }
        return;
      }
      if (nowS - (RD.hereAt || 0) > 2) { RD.hereAt = nowS; send(['here']); }   // the host knows by this who is still there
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
      if (!RD.gotSnap && RD.phase !== 'count' && Date.now() - RD.at > 9000) {
        var why = 'No delve reached this phone from the host’s: the two may not be joined directly. Try again, or both on one network.';
        if (RD.lv) { end(false); outOfWorld(why); } else { end(false); toLobby(why); }
      }
    };

    /* ---------- leaving, ending, and keel's buttons across phones ---------- */
    function end(quietly) {
      if (!RD || RD.done) return;
      if (!RD.isHost && !quietly) { var h = room(); if (h) h.send('dc', { n: RD.n, c: ['bye'] }, { to: RD.host }); }
      RD.done = true; flash(''); wait.hidden = true;
    }
    function quit(quietly) {   // the menu's last line: leave the delve (the host of an open keep hands it on), or end it (the host of one's own)
      if (!RD || RD.done) return;
      if (RD.lv) { leaveLevel(); return; }   // out of the world: the keep plays on, or waits on the beach
      var wasHost = RD.isHost;
      if (RD.isHost) { if (RD.open || (RD.cup && !RD.keepDone && peersIn(false).length)) handOff(); else hostEnd(null, 'stopped'); }   // a cup's delve goes on without its host
      else end(false);
      if (RD.cup) { backToCup(); return; }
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
      if (RD && RD.cup) { if (!RD.done && !RD.keepDone) watch(); else backToCup(); return true; }
      if (inLevel()) { if (RD.mineEnded) downAgain(); else watch(); return true; }   // down this keep's stair again, a new character
      if (RD && !RD.done && !RD.keepDone) { watch(); return true; }   // this character is out, the keep goes on: watch it
      if (RD && !RD.done && RD.open) { if (RD.isHost && !RD.freshSent) { RD.freshSent = true; startRound(); } else toast('A fresh keep comes in a moment.'); return true; }
      toLobby(); lobby.play(); return true;
    };
    D.toTitle = function () { if (!lobby.joined()) return false; if (RD && RD.cup) { if (!RD.done) quit(true); else backToCup(); return true; } if (inLevel()) { leaveLevel(); return true; } if (RD && !RD.done && !RD.keepDone) quit(true); toLobby(); return true; };
    var openMenu0 = openMenu;
    openMenu = function () { openMenu0(); if (roundOn()) MENU.title.textContent = RD.cup ? 'Leave the cup’s delve' : RD.lv ? 'Leave the world' : RD.isHost && !RD.open ? 'End the delve for everyone' : 'Leave the delve'; };
    /* the stair, asked by one character: it climbs out alone, with what it carries */
    var choose0 = choose;
    choose = function (e) {
      choose0(e);
      if (!roundOn() || !e || e.kind !== 'leave') return;
      var h = world.hero(e.hero), g = h ? world.treasureOf(h).v : 0, p = document.querySelector('#dialogIn p'), bt = document.querySelector('#dialogIn [data-k=leave]');
      if (p) p.textContent = (g ? 'You carry ' + g + ' gold of treasure.' : 'You carry no treasure yet.') + (RD.cup ? ' That is what counts: once out, you are out.' : ' You climb out alone; the others delve on.');
      if (bt) { var L4 = world.level; bt.textContent = L4 && L4.words.home ? L4.words.home + ', with what I carry' : 'Climb out with what I carry'; }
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

    /* ---------- A CUP (games/cup.js, ?cup=<name>; lane delve-levels.1, 24 Dec 2026) ----------
       The site's own race cup, as Peloton's, held in one level: Delve's or anybody's. Its page is where people enter, pay what
       its maker asks and see what they won; what is here is the delve itself. At its time everyone who entered and is there goes
       in together, a character each, up to twelve in the one place (past twelve, heats first, as the cup's page sets them), on a map
       made at that moment, which nobody has seen. The clock runs for as many minutes as the cup says. WHAT YOU CARRY OUT BY
       THE WAY YOU CAME IS YOUR SCORE; whoever falls, or is still inside when the clock stops, carries out nothing; the stairs on and the
       doorstones are shut. The order is by gold, the sooner out first where two are level; and where nobody at all carried
       any out, by what each had in the pack, so that a cup always has a winner. One whose phone goes and comes back is as hurt as they were. The host's phone writes it to the cup, and whoever
       carries the delve on where the host has gone. */
    var MINS = { full: 8, short: 4 }, CUPK = '';   // the kind chosen on the way in, told to the others once this phone is in the room
    /* PAID ENTRY is the keeper's to switch on, by a line 'entries: on' in cups:delve; until it stands there every cup of Delve is free to
       enter, whatever its terms say (an entry fee and a prize in a game with luck in it may be gaming in the law's sense: David's to settle) */
    var PAID = false; function readPaid(b) { PAID = false; (function walk(n) { if (!n || typeof n !== 'object') return; Object.keys(n).forEach(function (k) { var v = n[k]; if (typeof v === 'string') { if (/^\s*entries:\s*on\b/i.test(v)) PAID = true; } else walk(v); }); })(b); }
    setInterval(function () {   // one who entered and comes late, or comes back: in, while the delve is on
      if (!lobby.joined() || !lobby.match || !lobby.match() || roundOn() || !seenOn() || Date.now() - (LATE || 0) < 2500) return; LATE = Date.now(); var h = room(); if (h) h.send('dc', { n: NET.seen.n, c: ['join'] }, { to: NET.seen.from });
    }, 400); var LATE = 0;
    setInterval(function () { if (CUPK && lobby.joined() && lobby.match && lobby.match()) { lobby.state.pick = CUPK; CUPK = ''; lobby.tell(); } }, 200);
    var CUP = window.GameCup ? window.GameCup.make({ game: 'delve', title: 'Delve', lobby: lobby, theme: LCFG.theme, size: 1, sizes: [1], onClose: function () { if (!roundOn() && !playing) { lobby.show(); showTitle(); } }, goes: cupGoes, paid: function (b) { if (b !== undefined) readPaid(b); return PAID; },
      race: { field: CAP, fieldFor: function (c) { return capOf(c); }, lengths: [['full', 'eight minutes'], ['short', 'four minutes']], minutes: function (c, l) { return MINS[l] || 8; },
        courses: function () { var all = [Levels.KEEP].concat(Levels.DELVE.filter(LEVEL.known), Levels.others()), c = cupLevel(); if (c && LEVEL.known(c) && all.indexOf(c) < 0) all.push(c); return all.filter(function (n) { return capOf(n) > 1; }).map(function (n) { return [n, LEVEL.title(n)]; }); },
        makers: function (c) { var L0 = Levels.LEVELS[c]; return L0 && L0.by.length ? L0.by : ['happyseaurchin']; },
        words: { one: 'delver', many: 'delvers', a: 'a delve', race: 'delve', races: 'delves', the: 'The delve', go: '▶ Go in', done: 'done', undone: 'nobody went in', rode: 'carried something out', missed: 'You carried nothing out', course: 'Where', length: 'For how long', each: ' each', first: 'Be the first in', leave: 'Leave the cup', short: 'Not enough delvers', off: 'the cup isn’t held' },
        says: {
          'in': 'Share sends the cup’s link: whoever opens it can enter too, and you are the one who brought them. Come back here at its time: Go in opens ten minutes before.',
          yours: 'Share sends the cup’s link: whoever opens it can enter until the start list closes. Enter puts you in too. Change moves its time or its place, or calls it off, until then.',
          enter: function (x) { return 'Enter puts you in as ' + x.name + '. Everyone who enters goes in together at its time; whoever carries out the most gold wins.'; },
          go: 'Go in opens ten minutes before: choose a fighter, a rogue or a mage, and wait with the others at the door. The delve starts by itself at its time.',
          watch: 'Tap a delve that is on to watch it.',
          how: function (x) { return 'Enter, and send the cup’s link to anyone you’d like against you. At ' + x.at + ' everyone who entered goes in together' + (x.course ? ' (' + esc(x.course) + ')' : '') + ', a character each on their own phones, all in the one place. What you carry out by the way you came is your score. Fall, or be inside when the clock stops, and you carry out nothing. A blow or a shot hits whoever is in its way, and what somebody drops is anybody’s. Nothing is rolled in a cup: every blow does its middle damage. There is no limit: past ' + x.T.field + ' delvers, heats come first, the first half of each going on. ' + x.rules + '.'; },
          win: function (x) { if (!(x.T.entry > 0)) return 'This cup is free to enter, so there is no pot: the winner has the cup.'; return 'The entries make the pot, shared as in every cup here: the delvers ' + x.T.weights[0] + ', the people who bring them ' + x.T.weights[1] + ', the makers ' + x.T.weights[2] + ', the beach ' + x.T.weights[3] + '. The delvers’ part goes by place: the winner twice the second, third and fourth half the second each, and so on; with ' + x.n + ' in, that pays ' + x.paid + (x.paid === 'the winner alone' ? '' : ' places') + '. The makers’ part is for whoever made the place it is held in' + (x.by.length ? ': ' + x.by.map(esc).join(' and ') : '') + '. ' + x.rules + '.'; },
          cups: function (x) { return 'A cup is a delve at a time that never moves, held in one level. Make one with its name, its time, its place and what it costs to enter, then share its link. At its time everyone who entered goes in together, and whoever carries out the most gold wins; past ' + x.field + ', heats come first. ' + (PAID ? 'The entries make the pot, its winnings the delvers’ by place, and a part of it goes to whoever made the level. ' : 'Entry is free for now. '); },
          make: function (x) { return 'Everyone who enters goes in at the final’s time, into the level chosen here, a character each on their own phones. Past ' + x.field + ' delvers, heats come first, counted back from the final, the first half of each going on. ' + (PAID ? 'The entry is a ticket at the price you set here: the entries make the pot, its winnings the delvers’ by what they carry out; you are paid as the bringer of whoever enters by your link, and whoever made the level has the makers’ part.' : 'Entry is free for now.'); }
        } } }) : null;
    function cupLevel() { var S0 = CUP && CUP.state(); return (S0 && S0.terms && S0.terms.course) || ''; }   // the level the cup on the page is held in, read from the beach where this phone has yet to meet it
    setInterval(function () { var c = cupLevel(); if (c && !LEVEL.known(c)) LEVEL.load(c); }, 900);
    var low = function (v) { return String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); };
    var clock = document.createElement('div'); clock.id = 'dvClock'; clock.hidden = true; $('#hud').appendChild(clock);
    { var cst = document.createElement('style'); cst.textContent = '#dvClock{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 66px);display:flex;gap:14px;align-items:baseline;padding:5px 16px;border-radius:999px;background:rgba(14,11,9,.86);border:1px solid #6f5a24;font:600 17px/1.3 var(--sans);font-variant-numeric:tabular-nums;white-space:nowrap}#dvClock[hidden]{display:none}#dvClock b{color:var(--gold)}#dvClock.late{border-color:var(--ember);color:var(--ember2)}#hud.incup #toasts{margin-top:44px}#end .cupl{list-style:none;margin:0;padding:0;width:min(100%,420px);display:flex;flex-direction:column;gap:5px}#end .cupl li{display:flex;gap:10px;justify-content:space-between;padding:7px 12px;border:1px solid var(--edge);border-radius:10px;background:rgba(29,25,20,.9)}#end .cupl li.me{border-color:var(--ember)}#end .cupl i{font-style:normal;color:var(--dim)}'; document.head.appendChild(cst); }
    function cupGoes(m, watching, go) {   // on the way in: out of whatever this phone is in, and what kind of character
      if (roundOn()) { if (RD.lv) leaveLevel(); else quit(true); } else if (playing) { playing = false; showTitle(); }
      if (watching) { go(); return; }
      pickKind(function (k) { CUPK = k; go(); }, function () { CUP.show(); }, m && CUP.state() && CUP.state().terms ? CUP.state().terms.course : '');
    }
    function cupCode(pid) {   // the code this player entered the cup under, by the name they entered with
      var M = lobby.match && lobby.match(), nm = low(pid === me() ? lobby.name() : (RD && RD.names[pid]) || lobby.nameOf(pid)), r = M && M.race ? M.race.riders.filter(function (x) { return (x.names || []).indexOf(nm) >= 0; })[0] : null; return r ? r.code : '';
    }
    function inCup(o) { if (RD.cup) { o.took = RD.took; o.was = RD.was; } return o; }   // who carried out what, on every phone, so whoever hosts next writes the whole order
    function cupBack(cid, pid) { var h = world.hero(cid), hp = RD.was[cupCode(pid)]; if (h && hp) { h.hp = Math.min(h.hpMax, hp); h.bag = []; } }   // one whose phone went and came back: as hurt as they were, what they had lying where they stood
    function cupMay(pid) { var c = cupCode(pid); return !!c && !bodyOf(pid) && !Object.keys(RD.took).some(function (k) { return cupCode(RD.took[k].p) === c; }); }   // never twice, and never two at once
    function bodyOf(pid) { var c = cupCode(pid); return (c && RD.roster.filter(function (e) { return !e[4] && !RD.ended[e[0]] && e[1] !== pid && cupCode(e[1]) === c; })[0]) || null; }
    function liveNow() { var h = room(), o = {}; if (h) h.peers().forEach(function (p) { if (p.status !== 'gone' && Date.now() - (RD.heard[String(p.id)] || RD.hostedAt) < 6000) o[String(p.id)] = 1; }); o[me()] = 1; return o; }
    function handBody(e, pid) { var cid = e[0]; e[1] = pid; delete RD.adrift[cid]; RD.watch = RD.watch.filter(function (x) { return x !== pid; }); RD.heard[pid] = Date.now(); world.msg(nameOfP(pid) + ' is back.'); }
    /* A PHONE GONE QUIET IN A CUP (a page lost, a call, a screen gone dark) leaves its character standing where it was, at the mercy of whatever is there.
       Its player back within three quarters of a minute, on that page or a new one, has it again as it stands. After that, or ten seconds
       where nobody else is left inside, what it carried is left there; and whoever comes back later comes in by the stair as hurt as they were, with nothing */
    var GRACE = 45;
    function cupTend() {
      if (RD.phase !== 'play' || Date.now() - (RD.tendAt || 0) < 500) return; RD.tendAt = Date.now();
      var live = liveNow(), moved = false, inside = RD.roster.filter(function (e) { return !e[4] && !RD.ended[e[0]]; });
      inside.forEach(function (e) {
        var cid = e[0], pid = e[1], b0 = world.hero(cid);
        if (live[pid]) { if (RD.adrift[cid] != null) { delete RD.adrift[cid]; world.msg(nameOfP(pid) + ' is back.'); } return; }
        if (RD.adrift[cid] == null) { RD.adrift[cid] = world.t; if (b0) b0.ctrl = { m: 'idle' }; world.msg(nameOfP(pid) + '’s phone has gone quiet: they stand where they were.'); return; }
        if (world.t - RD.adrift[cid] <= (inside.every(function (x) { return RD.adrift[x[0]] != null; }) ? 10 : GRACE)) return;
        delete RD.adrift[cid]; dropOut(cid, nameOfP(pid) + ' has not come back' + (b0 && !b0.dead && b0.bag.length ? '; what they carried lies where they stood.' : '.')); moved = true;
      });
      if (moved) tellRoster();
    }
    function foldCup(to, n) {   // two delves of one cup have met: the earlier stands, and everyone in the later goes into it, as one who came late
      var h = room(); if (RD.isHost && h) peersIn(false).forEach(function (p) { h.send('dvon', { n: n, cup: RD.cup.code, by: to }, { to: p.id }); });
      RD.done = true; clearInterval(cupClock.t); clock.hidden = true; $('#end').hidden = true; if (modal === 'count') modal = null; flash('<small>In with the others…</small>', 2500);
      NET.seen = { from: to, n: n, at: Date.now() + 4000 }; LATE = 0;
    }
    function startCup(ctx, M) {
      var h = room(), lvl = M.race.course || Levels.KEEP; if (!h || !lobby.joined() || roundOn()) return;
      learn(lvl).then(function (ok) {
        if (!ok || !lobby.joined() || roundOn() || !lobby.match()) { if (!ok) lobby.float('This cup’s level could not be read just now: try again in a moment.', 6000); if (lobby.match()) lobby.match().started = 0; return; }
        var ps = (ctx && ctx.players) || lobby.players(), names = {}, roster = [], out = [], seat = 0; ps.forEach(function (p) { names[p.id] = p.me ? lobby.name() : p.name; });
        ps.slice().sort(byId).forEach(function (p, i) {
          var nm = low(names[p.id]), in2 = M.race.riders.some(function (r) { return (r.names || []).indexOf(nm) >= 0; }), k = KIND.indexOf(String(p.pick)) >= 0 ? String(p.pick) : KIND[i % 3];
          if (in2 && seat < Math.min(CAP, M.race.field || CAP)) { roster.push(['c' + (seat + 1), String(p.id), k, seat, 0]); seat++; } else out.push(String(p.id));
        });
        if (!roster.length) return;
        var n = Date.now() * 10 + Math.floor(Math.random() * 10);   // the map is made from the moment too, so nobody can walk it beforehand
        h.start({ 'in': 4000, body: { dv: 3, n: n, seed: Levels.hashOf('cup:' + M.cup + ':' + M.code + ':' + n + ':' + Math.random()) >>> 0, lvl: lvl, cg: cgOf(lvl), roster: roster, seq: seat, names: names, watch: out, open: 0, cup: { code: M.code, name: M.cup, mins: MINS[M.race.length] || 8 } } });
      });
    }
    var gbpOf = function (g) { return g ? g + ' gold' : 'nothing'; };
    function cupTook(cid, pid, escaped, o) {   // what one carried out, or had when it ended for them
      var h = world.hero(cid), had = h ? world.treasureOf(h).v : 0; RD.took[cid] = { p: pid, n: nameOfP(pid), g: escaped ? o.gold : 0, had: Math.max(had, (RD.had || {})[cid] || 0), t: r1(world.t), out: escaped ? 1 : 0, dead: h && h.dead ? 1 : 0 };
    }
    function shutIn() {   // the clock has stopped: whoever is inside carries out nothing
      world.msg('The way out has shut.'); world.snd('portcullis', world.W / 2, world.H / 2);
      RD.roster.forEach(function (e) { if (!e[4] && !RD.ended[e[0]]) endFor(e[0], false); });
    }
    function how(x) { return x.out ? 2 : x.dead ? 0 : 1; }
    function cupRows() {
      var all = Object.keys(RD.took).map(function (k) { return RD.took[k]; }), won = all.filter(function (x) { return x.out && x.g > 0; }).sort(function (a, b) { return b.g - a.g || a.t - b.t; }), none = !won.length;
      var rest = all.filter(function (x) { return won.indexOf(x) < 0; }).sort(function (a, b) { return b.had - a.had || how(b) - how(a) || (a.out ? a.t - b.t : b.t - a.t); });   // no more gold in one's pack than another's: out alive before shut in, shut in before fallen; then the sooner out, the longer standing
      return { placed: none ? rest : won, rest: none ? [] : rest, none: none };
    }
    function cupOrder() {   // the host's phone, once everyone's delve is over: the order, by the codes they entered under
      if (!RD.isHost || !lobby.raceOrder) return; var codes = cupRows().placed.map(function (x) { return cupCode(x.p); }).filter(Boolean); if (codes.length) lobby.raceOrder(codes);
    }
    function cupEnd(o) {   // this phone's own delve is over, the cup's may go on
      END.again.textContent = RD.keepDone ? 'Back to the cup' : 'Watch the rest'; END.toTitle.textContent = RD.keepDone ? 'Delve' : 'Back to the cup'; $('#stance').hidden = true; $('#packBtn').hidden = true;
      if (RD.keepDone) cupDone();
    }
    function cupDone() {   // over for everyone: who carried out what
      var R0 = cupRows(), mine = charOf(me()) ? charOf(me())[1] : me(), row = function (x, i, placed) { return '<li' + (x.p === mine ? ' class="me"' : '') + '><span>' + (placed ? (i + 1) + ' · ' : '') + esc(x.n) + '</span><i>' + (x.out ? gbpOf(x.g) : (x.dead ? 'fell' : 'shut in') + (R0.none && x.had ? ', with ' + x.had + ' in the pack' : '')) + '</i></li>'; };
      var word = R0.placed[0] ? (R0.placed[0].p === mine ? 'You won' : R0.placed[0].n + ' won') : 'Nobody went in';
      clock.hidden = true; $('#hud').hidden = true; $('#end').hidden = false; modal = 'end'; playing = false;
      $('#endBody').innerHTML = '<h2>' + esc(word) + '</h2>' + (R0.none && R0.placed[0] ? '<p>Nobody carried gold out, so it goes by what each had in the pack.</p>' : '') + '<ol class="cupl">' + R0.placed.map(function (x, i) { return row(x, i, true); }).join('') + R0.rest.map(function (x, i) { return row(x, i, false); }).join('') + '</ol>';
      END.again.textContent = 'Back to the cup'; END.toTitle.textContent = 'Delve';
    }
    function backToCup() {
      var M = lobby.match && lobby.match(), back = M && M.back; clock.hidden = true; $('#hud').classList.remove('incup');
      if (RD && !RD.done) RD.done = true; $('#party').innerHTML = ''; flash(''); hideAll(); $('#end').hidden = true; playing = false; lobby.leave(); showTitle(); if (back) back();
    }
    function cupClock() {   // the minutes left and what is in the pack, while a cup's delve is on
      clearInterval(cupClock.t); $('#hud').classList.toggle('incup', !!RD.cup); clock.hidden = !RD.cup; if (!RD.cup) return; var had = -1, said = {};
      cupClock.t = setInterval(function () {
        if (!RD || !RD.cup || RD.done || RD.keepDone) { clearInterval(cupClock.t); clock.hidden = true; return; }
        var left = Math.max(0, Math.ceil(RD.cup.mins * 60 - world.t)), e = charOf(me()), h = e && world.hero(e[0]), g = h && !RD.mineEnded ? world.treasureOf(h).v : 0;
        clock.innerHTML = '<span>' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2) + '</span>' + (h && !RD.mineEnded ? '<b>' + g + ' gold</b>' : ''); clock.classList.toggle('late', left <= 60);
        if (RD.phase === 'play' && h && !RD.mineEnded) [120, 60, 20].forEach(function (s) { if (left <= s && left > s - 5 && !said[s] && RD.cup.mins * 60 > s) { said[s] = 1; toast(s === 20 ? 'Twenty seconds: be out, or it is lost.' : (s === 120 ? 'Two minutes' : 'One minute') + ' left. Only what you carry out counts.'); } });
        if (g !== had) had = g;
      }, 250);
    }
    /* the cups coming in a place, for its doorstone's box: the game's registers, read when a level with doorstones is come to */
    var KNOWS = { at: 0, list: [] };
    function readCups() {
      if (!CUP || Date.now() - KNOWS.at < 45000) return; KNOWS.at = Date.now(); var G = window.GameCup, B0 = 'https://beach.happyseaurchin.com/.well-known/pscale-beach?block=', get = function (n) { return fetch(B0 + encodeURIComponent(n), { cache: 'no-store', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }); };
      Promise.all([get('cups:delve'), get('cups:delve:open')]).then(function (b) { readPaid(b[0]); try { KNOWS.list = G.cupsFrom(b[0], b[1]) || []; } catch (e) { /* as it was */ } });
    }
    readCups(); var STONES = Date.now();
    setInterval(function () { if (!(playing && world && world.dz && world.dz.ways && world.dz.ways.length)) return; readCups(); if (Date.now() - STONES > 60000) { STONES = Date.now(); LEVEL.stones(); } }, 2000);   // on the moor: what cups are coming, and what has been put at the doorstones since
    D.cupsOn = function (n) {
      var t = window.GameCup ? window.GameCup.now() : Date.now();
      return KNOWS.list.filter(function (T) { return T.course === n && T.final > t - 600000; }).sort(function (a, b) { return a.final - b.final; }).map(function (T) { var d = new Date(T.final), same = new Date(t).toDateString() === d.toDateString(); return { name: T.name, title: T.title, when: (same ? 'Today' : d.toLocaleDateString([], { weekday: 'long' })) + ' at ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), price: PAID && T.entry ? '£' + T.entry + ' to enter' : 'free to enter' }; });
    };
    D.openCup = function (n) { if (CUP) CUP.open(n); };
    D.makeCup = function (n) { if (CUP) CUP.make({ course: n }); };

    /* ---------- THE LEVEL, ENDLESS (lane delve-patches.1, 23 Dec 2026, at David's 'Doors at the edges'; thread:231) ----------
       The world is level 1 made endless: keel's keep at every place of a grid, each played by the room of its place,
       pool:delve:<word> (games/crossing.js, the core: places, the register patchwork:delve, a keep left waiting on the
       beach at patch:delve:<word>, the hand). A door is cut through each of the keep's four outer walls, from ground open
       without a key, a rope or a secret: west and east on the stair's row, north from the high hall, south from the low
       hall. A character that walks out through one is handed, as it stands, to the keep beyond and comes in at the matching
       door; nobody there, its phone starts that keep from where it was left; twelve there, the door is barred from the far
       side. The keep at the middle is keel's own; every other is his keep with its treasure and its foes' places shuffled
       by its place, the same for everyone who comes. A keep never ends: whoever climbs out or falls may come down its stair
       again as a new character, and the last to leave writes it to the beach as it stands. */
    var XR = window.Crossing || null, REG = XR ? XR.register('delve') : null, STORE = XR ? XR.store('delve') : null;
    var LV = null;   // this phone on its way through the world: { word, place, carry, prev, phase: moving | arriving | starting | in, joined, asked }
    var DOORS = {
      w: { name: 'west', cut: [[0, 5, '.'], [1, 5, '/']], at: [2.5, 5.5], face: 0 },
      e: { name: 'east', cut: [[41, 5, '/'], [42, 5, '.'], [43, 5, '.'], [44, 5, '.'], [45, 5, '.'], [46, 5, '.'], [47, 5, '.']], at: [45.5, 5.5], face: Math.PI },
      n: { name: 'north', cut: [[34, 1, '/'], [34, 0, '.']], at: [34.5, 2.5], face: Math.PI / 2 },
      s: { name: 'south', cut: [[19, 34, '/'], [19, 35, '.']], at: [19.5, 33.5], face: -Math.PI / 2 }
    };
    var KEEP0 = DATA.DUNGEONS.keep, LV_SAVE = 60000, LV_START = 2400, LV_WAIT = 6000, LV_HELD = 10000, LV_NEAR = 18000;
    var inLevel = function () { return !!(RD && !RD.done && RD.lv); };
    var onOf = function (word) { var p = XR && XR.place(word); return (p && p.on) || Levels.KEEP; }, lvOn = function (n) { return n === Levels.KEEP ? '' : n; };   // which level a place stands on, and how a place says it
    var doorsOf = function (w) { return (w && w.dz.doors) || DOORS; }, backBy = function (d) { return d === 'up' ? 'down' : d === 'down' ? 'up' : XR.opp(d); };
    function hashOf(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
    function randOf(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function keepAt(word) {   // keel's keep at a place: its four doors cut; past the middle, its treasure and its foes' places shuffled by the place
      var rows = KEEP0.rows.map(function (r) { return r.split(''); });
      Object.keys(DOORS).forEach(function (d) { DOORS[d].cut.forEach(function (c) { rows[c[1]][c[0]] = c[2]; }); });
      var dz = Object.assign({}, KEEP0, { rows: rows.map(function (r) { return r.join(''); }), doors: DOORS });
      if (word === 'x0y0') return dz;
      var R = randOf(hashOf('delve:' + word)), mix = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
      var lots = mix(KEEP0.things.map(function (t) { return t.items.slice(); })), at = mix(KEEP0.foes.map(function (f) { return [f[1], f[2]]; }));
      dz.things = KEEP0.things.map(function (t, i) { return Object.assign({}, t, { items: lots[i] }); });
      dz.foes = KEEP0.foes.map(function (f, i) { var o = f.slice(); o[1] = at[i][0]; o[2] = at[i][1]; return o; });
      return dz;
    }
    function buildAt(word, seed) { var on = onOf(word); if (on !== Levels.KEEP) { newGame(['fighter'], seed, on, word); return; } var k0 = DATA.DUNGEONS.keep; DATA.DUNGEONS.keep = keepAt(word); try { newGame(['fighter'], seed, Levels.KEEP); } finally { DATA.DUNGEONS.keep = k0; } }
    function atDoor(w, h) { return h.x < 0.6 ? 'w' : h.x > w.W - 0.6 ? 'e' : h.y < 0.6 ? 'n' : h.y > w.H - 0.6 ? 's' : ''; }
    function here() { var h = room(); return h ? h.peers().filter(function (p) { return p.status !== 'gone'; }) : []; }
    function placeWords(word) { var p = XR && XR.place(word); return p ? LEVEL.say(onOf(word), 'place') + ' at ' + XR.named(p) : ''; }

    /* what a character takes through a door: itself as it stands, its life, its pack and its light */
    function carryOf(h) {
      return { k: h.cls, age: Math.round(Math.max(0, world.t - (h.t0 || 0))), hp: r1(h.hp), sta: r1(h.sta), mana: r1(h.mana), q: h.quiver | 0, wp: h.weapon, kills: h.kills | 0, dealt: h.dealt | 0, taken: h.taken | 0,
        bag: h.bag.map(itemOf), lt: h.light ? itemOf(h.light) : null };
    }
    function itemOk(a) {   // an item a phone says it carries, as far as a keep believes it
      if (!Array.isArray(a) || !thingIn(a)) return null;
      var I = DATA.ITEMS[a[1]], num = function (v, hi) { v = +v; return isFinite(v) ? Math.max(0, Math.min(hi, v)) : null; };
      return [0, a[1], num(a[2], 5000) || 0, a[3] == null ? null : num(a[3], I.burn || 600), a[4] == null ? null : num(a[4], I.fuelMax || I.fuel || 600), a[5] == null ? null : num(a[5], 99), a[6]];
    }
    function carryOk(c) {
      if (!c || typeof c !== 'object' || KIND.indexOf(c.k) < 0) return null;
      var o = { k: c.k, from: DOORS[c.from] || c.from === 'up' || c.from === 'down' || /^way:[a-z0-9-]{1,18}$/.test(c.from) ? c.from : '' }; if (c.way) o.way = 1;
      ['age', 'hp', 'sta', 'mana', 'q', 'kills', 'dealt', 'taken'].forEach(function (f) { if (c[f] != null && isFinite(+c[f])) o[f] = Math.max(0, +c[f]); });
      if (c.wp === 'bow' || c.wp === 'dagger') o.wp = c.wp;
      if (Array.isArray(c.bag)) o.bag = c.bag.slice(0, 12).map(itemOk).filter(Boolean);
      if (c.lt !== undefined) o.lt = c.lt ? itemOk(c.lt) : null;
      return o;
    }
    function wearCarry(w, h, c) {   // the character as it came: new ids in this keep, at the door it came in by
      var reid = function (a) { var it = itemFrom(a); it.id = w.nextId++; return it; };
      if (c.hp != null) h.hp = Math.max(1, Math.min(h.hpMax, c.hp));
      if (c.sta != null) h.sta = Math.min(h.staMax, c.sta);
      if (c.mana != null) h.mana = Math.min(h.manaMax, c.mana);
      if (c.q != null) h.quiver = Math.min(99, c.q | 0);
      ['kills', 'dealt', 'taken'].forEach(function (f) { if (c[f] != null) h[f] = c[f] | 0; });
      if (c.bag) { h.bag = []; c.bag.forEach(function (a) { var it = reid(a); if (w.freeSlots(h) >= DATA.ITEMS[it.k].slots) h.bag.push(it); }); }
      if (c.lt !== undefined) h.light = c.lt && DATA.ITEMS[c.lt[1]] && DATA.ITEMS[c.lt[1]].kind === 'light' ? reid(c.lt) : null;
      w.applyStance(h, h.light ? 'light' : h.cls === 'rogue' ? (c.wp === 'dagger' ? 'dagger' : 'bow') : null);
      if (c.age != null) h.t0 = w.t - c.age;
      if (c.from === 'up' || c.from === 'down' || /^way:/.test(c.from)) { Levels.stand(w, h, c.from); h.vx = h.vy = 0; h.path = null; h.ctrl = { m: 'idle' }; }   // by a stair: from above at the way in, from below at the way down
      else if (c.from) {
        var DR = doorsOf(w), at = DR[c.from].at, best = at, bd = 1e9;
        [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(function (o) {
          var x = at[0] + o[0], y = at[1] + o[1];
          if (w.solidAt(Math.floor(x), Math.floor(y), 'hero') || x < 1.5 || y < 1.5 || x > w.W - 1.5 || y > w.H - 1.5) return;
          var near2 = w.heroes.filter(function (o2) { return o2 !== h && !o2.out && !o2.dead && Math.hypot(o2.x - x, o2.y - y) < 0.7; }).length, d = near2 * 10 + Math.abs(o[0]) + Math.abs(o[1]);
          if (d < bd) { bd = d; best = [x, y]; }
        });
        h.x = best[0]; h.y = best[1]; h.vx = h.vy = 0; h.face = DR[c.from].face; h.path = null; h.ctrl = { m: 'idle' };
      }
    }

    /* a keep as it stands, for the beach, and back: its chests and piles, the tiles changed, the foes, the lights and arrows on the floor */
    function keepOf(w) {
      var s = slowOf(w); delete s.b;
      return { v: 1, cg: cgOf(Levels.nameOf(w)), s: s, f: w.foes.map(function (f) { return [f.id, f.dead ? 1 : 0, r2(f.x), r2(f.y), f.hp]; }), fl: w.flights.map(function (f) { return [f.id, r2(f.x), r2(f.y), itemOf(f.item)]; }) };
    }
    function keepIn(w, st) {
      if (!st || st.v !== 1 || !st.s || (st.cg || '') !== cgOf(Levels.nameOf(w))) return;   // a level whose cartridge has changed since begins again
      var s = st.s, by = {}; if (s.dr) dried(w);
      w.conts = (s.c || []).map(function (c) { return { id: c[0], look: c[1], x: c[2], y: c[3], opened: !!c[4], items: (c[5] || []).map(itemFrom).filter(isThing) }; });
      w.arrows = (s.ar || []).map(function (a) { return { x: a[0], y: a[1], a: a[2] }; });
      w.marks = (s.mk || []).map(function (m) { return { x: m[0], y: m[1], k: m[2], r: m[3], a: m[4], t: 0 }; });
      (s.g || []).forEach(function (t) { if (w.g[t[1]] && w.g[t[1]][t[0]] != null && w.g[t[1]][t[0]] !== t[2]) w.setTile(t[0], t[1], t[2]); });
      (st.f || []).forEach(function (a) { by[a[0]] = a; });
      w.foes.forEach(function (f) { var a = by[f.id]; if (!a) return; if (a[1]) { f.dead = true; f.deadT = 99; f.act = null; } else { f.x = a[2]; f.y = a[3]; f.hp = Math.max(1, Math.min(f.hp, a[4])); } });
      w.flights = (st.fl || []).map(function (f) { return { id: f[0], x: f[1], y: f[2], item: itemFrom(f[3]) }; });
      w.nextId = Math.max(w.nextId, maxId(w) + 1); Levels.mend(w);
    }
    function saveKeep(blank) {   // the keep written to the beach as it stands; with blank, its line on the register blanked too (its last host leaving)
      if (!RD || !RD.lv || !STORE) return;
      RD.savedAt = Date.now();
      STORE.save(RD.lv, keepOf(world));
      if (blank && REG) REG.leave();
    }

    /* the host, each frame: the register kept, the keep saved now and then, and every character at a door handed through it */
    function lvHost() {
      var w = world, t = Date.now();
      if (REG) {
        var ps = here(), names = RD.roster.filter(function (e) { return !e[4] && !RD.ended[e[0]]; }).map(function (e) { return nameOfP(e[1]); }).slice(0, 4);
        REG.keep(RD.lv, { words: placeWords(RD.lv) + (names.length ? ' · ' + names.join(', ') : ''), room: 'pool:delve:' + RD.lv, players: ps.length + 1, names: names.join(', '), state: present() + ' delving · ' + w.foes.filter(function (f) { return f.dead; }).length + ' of ' + w.foes.length + ' slain', now: !RD.regAt });
        RD.regAt = RD.regAt || t;
      }
      if (t - (RD.savedAt || RD.startedAt || t) > LV_SAVE) saveKeep(false);
      RD.roster.forEach(function (e) {
        if (e[4] || RD.ended[e[0]]) return;
        var h = w.hero(e[0]); if (!h || !w.standing(h)) return;
        var d = atDoor(w, h); if (!d) return;
        var to = XR.word(XR.step(XR.place(RD.lv), d)), l = REG ? REG.lines().filter(function (x) { return x.word === to; })[0] : null;
        if (l && l.players >= capOf(Levels.nameOf(w))) { barred(h, d); return; }
        through(e, h, d, to);
      });
    }
    function barred(h, d) {   // a full keep beyond: the door will not open from this side
      var at = doorsOf(world)[d].at; h.x = at[0]; h.y = at[1]; h.vx = h.vy = 0; h.ctrl = { m: 'idle' }; h.path = null; h.act = null;
      if (!h.barT || world.t - h.barT > 3) { h.barT = world.t; world.word(h.x, h.y - 0.7, world.level && world.level.sky ? 'A rockfall blocks the way' : 'Barred from the other side', '#bbb'); world.snd('door', h.x, h.y); }
    }
    function through(e, h, d, to) {   // a character goes through a door, or by a stair, as it stands: out of this keep with everything it carries
      var c = carryOf(h), stair = d === 'up' || d === 'down' || d === 'way'; c.from = stair ? Levels.comesOut(Levels.nameOf(world), onOf(to), d) : backBy(d); if (d === 'way') c.way = 1;
      h.bag = []; h.light = null; h.out = true; h.gone = true; h.act = null; h.ctrl = { m: 'idle' };
      e[4] = 1; RD.ended[e[0]] = 1;
      world.msg(nameOfP(e[1]) + (d === 'way' ? ' goes through a doorstone.' : stair ? ' goes ' + d + ' the stair.' : world.level ? ' goes on by the ' + doorsOf(world)[d].name + '.' : ' goes through the ' + DOORS[d].name + ' door.'));
      world.snd('door', h.x, h.y);
      if (e[1] === me()) { hostThrough(to, c); return; }
      tell(e[1], 'dvgo', { to: to, c: c });
      tellRoster(); slowTo(peersIn(true));
    }
    function hostThrough(to, c) {   // the host's own character through a door: the next carries this keep on, else it waits on the beach
      if (peersIn(false).length) { tellRoster(); slowTo(peersIn(true)); handOff(); } else { RD.done = true; saveKeep(true); }
      goTo(to, c);
    }

    /* THE STAIRS across phones. In the world one goes alone, to the same place on the level above or below, as through a door.
       Among friends everyone standing goes together, gathered at the stair as keel's party gathers, and each level is kept
       as it was left, its state riding the next start so whichever phone hosts next can open it again */
    var nearStair = function (w, h, end, to) {   // by the stair, or by the doorstone that place stands behind
      var at = end === 'way' ? ((w.dz && w.dz.ways) || []).filter(function (g) { return Levels.wayNames(w, g[0], g[1]).indexOf(to) >= 0; })[0] : w.find(end === 'down' ? '>' : '<'); return !!at && Math.hypot(h.x - at[0] - 0.5, h.y - at[1] - 0.5) < 4.5;
    };
    D.stair = function (e, to) { if (!roundOn() || !charOf(me())) return; var ch0 = world.ch(e.x, e.y), end = ch0 === '>' ? 'down' : ch0 === 'O' ? 'way' : 'up'; if (RD.isHost) hostStair(me(), to, end); else send(['stair', to, end]); };
    function hostStair(pid, to, end) {
      var w = world, e = charOf(pid), h = e && w.hero(e[0]), from = Levels.nameOf(w), say1 = function (s) { if (pid === me()) toast(s); else tell(pid, 'dr', { t: 'msg', s: s }); };
      if (!h || RD.ended[e[0]] || !w.standing(h) || (end !== 'up' && end !== 'down' && end !== 'way') || RD.cup || Levels.leads(from, end).indexOf(to) < 0) return;
      if (!nearStair(w, h, end, to)) { say1(end === 'way' ? 'Stand by the doorstone first.' : 'Stand by the stair first.'); return; }
      if (end === 'way' && (Levels.LEVELS[to] || {}).cups) { say1('It opens for its cups alone.'); return; }
      LEVEL.load(to).then(function (ok) {
        if (!ok || !RD || RD.done || world !== w || !RD.isHost || !w.standing(h)) { if (!ok) say1('The way there is blocked just now.'); return; }
        if (RD.lv) {
          var word = XR.word(end === 'way' ? XR.nearest(REG ? REG.lines() : [], 1, capOf(to), lvOn(to)) : XR.floor(XR.place(RD.lv), lvOn(to))), l = REG ? REG.lines().filter(function (x) { return x.word === word; })[0] : null;
          if (l && l.players >= capOf(to)) { say1('The way is blocked from the other side: too many there just now.'); return; }
          through(e, h, end, word); return;
        }
        var up = RD.roster.filter(function (x) { var o = w.hero(x[0]); return !x[4] && !RD.ended[x[0]] && o && w.standing(o); }), off = up.filter(function (x) { return !nearStair(w, w.hero(x[0]), end, to); });
        if (off.length) { w.msg(nameOfP(pid) + (end === 'way' ? ' is at the doorstone of ' + LEVEL.title(to) : ' is at the stair ' + end) + ': everyone who is standing gathers there to go on together.'); return; }
        if (up.length > capOf(to)) { say1((capOf(to) === 1 ? 'Only one' : 'No more than ' + capOf(to)) + ' may go there together.'); return; }
        hostPass(to, end, up);
      });
    }
    function hostPass(to, end, up) {
      var h = room(), w = world, from = Levels.nameOf(w), kept = Object.assign({}, RD.b.kept || {}), cr = {}; if (!h) return;
      kept[from] = { seed: RD.b.seed, cg: cgOf(from), st: keepOf(w) };
      RD.roster.forEach(function (x) { var o = w.hero(x[0]); if (!x[4] && !RD.ended[x[0]] && o && !o.dead && up.indexOf(x) < 0) endFor(x[0], false); });   // whoever lies fallen is left there
      up.forEach(function (x) { cr[x[0]] = Object.assign(carryOf(w.hero(x[0])), { from: Levels.comesOut(from, to, end) }); });
      var had = kept[to] && kept[to].cg === cgOf(to) ? kept[to] : null;
      h.start({ 'in': 0, body: { dv: DV(to), n: Math.max(Date.now() * 10, RD.n + 1), pass: end, seed: had ? had.seed : (Math.random() * 2147483647) >>> 0, st: had ? had.st : null, lvl: to, cg: cgOf(to), sky: Math.round((w.sky0 || 0) + w.t), kept: kept,
        roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended), cr: cr, open: 0 } });
    }

    /* this phone on its way: out of the keep it is in, into the room of the next, then into its keep or starting it */
    function goTo(to, c) {
      var prev = (RD && RD.lv) || (LV && LV.word) || '';
      if (RD && !RD.done) RD.done = true;
      NET.seen = null; modal = null; wait.hidden = true; if (REG) REG.read();
      LV = { word: to, place: XR.place(to), carry: c || null, prev: prev, phase: 'moving', at: Date.now(), joined: 0, asked: 0, tipped: !!(LV && LV.tipped) };
      $('#end').hidden = true;
      flash('<small>' + esc((c && (c.way || /^way:/.test(c.from)) ? 'Through the doorstone, to ' : c && c.from === 'up' ? 'Down the stair, into ' : c && c.from === 'down' ? 'Up the stair, to ' : c && c.from ? 'On, into ' : 'Down into ') + placeWords(to).toLowerCase() + '…') + '</small>');
      (function reach(n) {
        XR.hand(lobby, to).then(function (ok) {
          if (!LV || LV.word !== to || LV.phase !== 'moving') return;
          if (ok) { LV.phase = 'arriving'; LV.joined = Date.now(); return; }
          if (n < 5) { setTimeout(function () { if (LV && LV.word === to && LV.phase === 'moving') reach(n + 1); }, 900 * n); return; }   // a line lost for a moment is no reason to lose a character and all it carries (24 Dec 2026)
          LV = null; flash(''); outOfWorld('The way on could not be reached just now: try again.');
        });
      })(1);
    }
    function lvArrive() {   // a host's word heard: in with this character; nobody here: start the keep
      if (!LV || LV.phase !== 'arriving' || !lobby.joined()) return;
      var h = room(); if (!h) return;
      var t = Date.now() - LV.joined, ps = here(), seen = NET.seen;
      if (seen && Date.now() - seen.at < 5000 && ps.some(function (p) { return String(p.id) === seen.from; })) {
        if (!LV.asked || Date.now() - LV.asked > 3000) { LV.asked = Date.now(); h.send('dc', { n: seen.n, c: ['join', LV.carry] }, { to: seen.from }); }
        return;
      }
      var held = REG && REG.lines().some(function (x) { return x.word === LV.word && x.players > 0 && x.age < 20000; });   // the register, read as this phone set off, says someone is there now: on a slow line they take a while to be heard, and two of one place is worse than a wait
      var near = held && ps.some(function (p) { return p.status === 'introduced' || p.status === 'connecting'; });   // and this phone is even now being joined to one of them
      if (t > (near ? LV_NEAR : held ? LV_HELD : ps.length ? LV_WAIT : LV_START)) { LV.phase = 'starting'; startKeep(); return; }
    }
    function startKeep() {   // the first here: the keep from where it was left, and this character in it
      var w0 = LV.word, c = LV.carry || { k: KIND[0] }, h = room();
      (STORE ? STORE.load(w0) : Promise.resolve(null)).then(function (st) {
        if (!LV || LV.word !== w0 || LV.phase !== 'starting' || !h) return;
        if (NET.seen && Date.now() - NET.seen.at < 5000) { LV.phase = 'arriving'; return; }   // a host heard meanwhile: in with them
        var mid = me(), k = KIND.indexOf(c.k) >= 0 ? c.k : KIND[0], names = {};
        names[mid] = lobby.name();
        var n = Date.now() * 10 + Math.floor(Math.random() * 10), seed = (Math.random() * 2147483647) >>> 0;
        var on = onOf(w0), S9 = (Levels.LEVELS[on] || {}).sky, T9 = S9 ? S9.day + S9.dusk + S9.night + S9.dawn : 1;   // one hour for everyone in the world, by the beach's clock
        h.start({ 'in': 0, body: { dv: DV(on), n: n, seed: seed, lv: w0, lvl: on, cg: cgOf(on), sky: S9 ? Math.round(XR.now() / 1000) % T9 : 0, st: st || null, roster: [['c1', mid, k, 0, 0]], seq: 1, names: names, watch: [], cr: { c1: c } } });
      });
    }
    function yieldTo(from, n) {   // two keeps of one place met in one room: the later goes into the earlier, its character as it stands
      var e = charOf(me()), hh = e && world.hero(e[0]), c = hh && !RD.ended[e[0]] && world.standing(hh) ? carryOf(hh) : (LV && LV.carry) || { k: e ? e[2] : KIND[0] };
      if (c) c.from = '';
      RD.done = true;
      if (REG) REG.leave();
      LV = { word: RD.lv, place: XR.place(RD.lv), carry: c, prev: LV ? LV.prev : '', phase: 'arriving', at: Date.now(), joined: Date.now() - LV_START, asked: 0, tipped: true };
      NET.seen = { from: from, n: n, at: Date.now() };
    }
    /* whoever comes into a keep of the level: by a door with what it carries, or down the stair as a new character */
    function hostJoin(pid, cr) {
      if (!RD || !RD.isHost || RD.done || !pid) return;
      var h = room(); if (!h) return;
      var c = carryOk(cr), e0 = charOf(pid), self = pid === me();
      if (!(e0 && !RD.ended[e0[0]])) {
        if (e0) e0[4] = 1;   // one who climbed out or fell comes down again, a new character
        RD.names[pid] = self ? lobby.name() : (lobby && lobby.nameOf(pid)) || RD.names[pid] || 'A friend';
        RD.watch = RD.watch.filter(function (x) { return x !== pid; });
        if (present() >= capOf(Levels.nameOf(world))) { if (c && c.from && !self) { tell(pid, 'dvfull', {}); return; } RD.watch.push(pid); }
        else {
          var k = c ? c.k : kindFor(pid), e = ['c' + (++RD.seq), pid, k, RD.seq - 1, 0], hh;
          RD.roster.push(e); hh = addChar(world, e);
          if (c) wearCarry(world, hh, c);
          world.msg(RD.names[pid] + (c && DOORS[c.from] ? ' comes in by the ' + doorsOf(world)[c.from].name + (world.level ? ', a ' : ' door, a ') : c && (c.way || /^way:/.test(c.from)) ? ' comes through the doorstone, a ' : c && c.from === 'down' ? ' comes up the stair, a ' : ' comes down the stair, a ') + heroName(k).toLowerCase() + '.');
        }
      }
      if (!self) {
        h.send('late', { n: RD.n, b: Object.assign({}, RD.b, { roster: RD.roster, seq: RD.seq, names: RD.names, watch: RD.watch, ended: Object.keys(RD.ended), host: me() }) }, { to: pid });
        if (h.peers().some(function (p) { return String(p.id) === pid && p.direct; })) slowTo([{ id: pid }]);
      }
      tellRoster();
    }
    function myKind() {
      var e = RD && RD.roster.filter(function (x) { return x[1] === me(); }).pop(); if (e) return e[2];
      var k = lobby && lobby.state && String(lobby.state.pick || '');
      if (KIND.indexOf(k) >= 0) return k;
      return (lobby && lobby.joined() && kindIn(kindGroups(lobby.players()), me())) || KIND[0];
    }
    function downAgain() {   // this phone's character out or fallen: down the same keep's stair again, a new one
      var k = myKind();
      RD.mineEnded = false; $('#end').hidden = true; $('#hud').hidden = false; modal = null; playing = true; view.cam.free = false; hudT = 0; layout();
      if (RD.isHost) hostJoin(me(), { k: k });
      else { var h = room(); if (h) h.send('dc', { n: RD.n, c: ['join', { k: k }] }, { to: RD.host }); }
    }
    function outOfWorld(word) {   // out of the level altogether, back to the front, the lobby's sheet free to show again
      LV = null; kindPick.hidden = true;
      if (lobby.joined()) lobby.leave();
      lobby.show(); lobby.phase('front');
      if (word) lobby.float(word, 4500);
    }
    function leaveLevel() {   // the menu's last line in the level: this phone out of its keep and the world; the keep plays on, or waits on the beach
      if (!RD || RD.done || !RD.lv) return;
      if (RD.isHost) { if (peersIn(false).length) handOff(); else { RD.done = true; saveKeep(true); } }
      else end(false);
      flash(''); outOfWorld('');
    }

    /* the way in: the ticket for open play, then the kind of character, then the keep nearest the middle with room */
    var kindPick = document.createElement('div'); kindPick.id = 'dvKind'; kindPick.hidden = true; document.body.appendChild(kindPick);
    function pickKind(go, cancel, on) {
      lobby.hide();
      kindPick.innerHTML = '<div class="dvk-in"><b>' + esc(LEVEL.title(on || lvNow())) + '</b><small>Go as</small><div class="dvk-row">' + KIND.map(function (k) { return '<button type="button" data-k="' + k + '" style="border-color:' + DATA.HEROES[k].color + '">' + esc(heroName(k)) + '</button>'; }).join('') + '</div><button type="button" class="dvk-no" data-k="">Not now</button></div>';
      kindPick.hidden = false;
      kindPick.onclick = function (ev) { var b = ev.target.closest && ev.target.closest('button'); if (!b) return; kindPick.hidden = true; var k = b.getAttribute('data-k'); if (k) go(k); else (cancel || outOfWorld)(''); };
    }
    function alone() { if (!LEVEL.pasted(lvNow())) return false; lobby.float('This level stands on this phone alone: put on the beach, it has a world too (ways:cartridge 1.3).', 5000); return true; }   // a pasted level plays here and with friends, who have its words from this phone; a world needs them where anyone can read them
    function toWorld() {
      if (!XR) { lobby.float('The world can’t be reached from here just now.'); return; }
      if (alone()) return;
      lobby.gate('join', function () {
        pickKind(function (k) {
          lobby.float('Finding a place…', 2500); var on = lvNow();
          Promise.all([REG.read(), LEVEL.load(on)]).then(function (r) { goTo(XR.word(XR.nearest(r[0], 1, capOf(on), lvOn(on))), { k: k }); });
        });
      }, function () {});
    }
    function placeLink(word) {   // a page opened at a place's own word: in by the ticket, as a new character, never as a friends' game
      if (LV && LV.word === word) return;
      lobby.hide(); var on = onOf(word); LEVEL.load(on).then(function (ok) { if (ok) { LEVEL.pick(on); if (modal === 'title') attract(); } else outOfWorld('No level called ' + on + ' could be read.'); });
      lobby.gate('join', function () {
        pickKind(function (k) { LV = { word: word, place: XR.place(word), carry: { k: k }, prev: '', phase: 'arriving', at: Date.now(), joined: Date.now(), asked: 0, tipped: false }; flash('<small>' + esc('Down into ' + placeWords(word).toLowerCase() + '…') + '</small>'); }, null, on);
      }, function () { outOfWorld(''); });
    }
    setInterval(lvArrive, 250);

    /* ---------- the room plug's words ---------- */
    var wired = false;
    (function wire() {
      var h = room();
      if (!h) { setTimeout(wire, 200); return; }
      if (wired) return; wired = true;
      h.on('message', heard);
      h.on('start', onStart);
      h.on('direct', function (p) {
        if (!p || !p.direct || !RD || !RD.isHost || RD.done) return;
        if (RD.lv) { if (!inRound(String(p.id))) h.send('dvon', { n: RD.n, lv: RD.lv }, { to: p.id, reliable: false }); }   // a keep of the level: the newcomer says what it brings
        else hostLate(String(p.id), false);
      });
      h.on('gone', function (p) {
        if (!p || !RD || RD.done) return;
        var pid = String(p.id);
        if (RD.isHost) { if (RD.cup) { RD.heard[pid] = 1; RD.tendAt = 0; RD.watch = RD.watch.filter(function (x) { return x !== pid; }); } else hostBye(pid); }   // in a cup what they were stands a while (cupTend)
        else if (pid === RD.host) hostGone(pid);
      });
    })();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && roundOn() && !RD.isHost) RD.offs = []; });   // back from sleep: the clock read afresh

    /* hooks a test reads */
    window.__delveNet = { get cup() { return CUP; }, get RD() { return RD; }, get NET() { return NET; }, get LV() { return LV; }, lobby: lobby, kindGroups: kindGroups, startRound: startRound, world: function () { return world; }, CAP: CAP, hostGone: hostGone, toWorld: toWorld, goTo: goTo, register: REG, store: STORE, keepAt: keepAt, DOORS: DOORS, doors: function () { return doorsOf(world); }, level: LEVEL, now: lvNow, slowOf: slowOf, fastOf: fastOf };
    return D;
  })();
