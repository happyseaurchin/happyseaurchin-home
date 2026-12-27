/* PELOTON ON THE SITE — riding together through the site's lobby, and its cups (lane peloton.1, 19 Dec 2026, a Claude Code
 * cloud seat, at David's word to weft: 'put this game up online, please. Plug it into the beach. Make sure it's multiplayer
 * and enable a cup for it … definitely £1 playing, and then you all play, and then there are winners'). Inlined by
 * scripts/build-peloton.mjs after keel's three scripts (the race, his riding together, the page), and reading them only
 * through what they offer: window.PelotonEngine, window.PelotonNet (open, start, quit, say, leave, round) and
 * window.PelotonPage (his hooks, his screens, his rider's settings).
 *
 * THE WAY IN is the site's lobby (games/lobby.js), three phases, online, invite, ride: Ride online on the first screen, keel's
 * own menu (the tour, one stage) folded behind Ride alone beside it, and Cups. In the lobby, who is here by the team they
 * ride for (keel's trade teams in their colours: everyone their own team, a tap on a friend's riding with them), and the
 * stage, its length and how many ride (the computer the rest of the field) as buttons that cycle; Invite, Code, Join (twelve
 * a race, the next opened beside it) and Ride are the lobby's.
 *
 * THE RACE is keel's own riding together, his host-relayed lockstep: every phone steps the same whole-number race from the
 * same presses, whoever presses Ride hosting and stamping them. It travels over the lobby's room, each phone's state one
 * message kind, 'pl', on the room plug's unordered channel, as keel's own beach transport sends it, and said again every
 * second and a half until a race starts, since an unordered message can be lost. Whoever is in the room and not riding when
 * a race starts watches it, the camera on the leading bunch; a phone that comes once its first presses have passed waits for
 * the next race, since keel's race needs every press from the start.
 *
 * A CUP (games/cup.js, ?cup=<name>) is a race cup: each rider enters on their own (a pound a rider unless its maker sets it
 * otherwise), and at its time everyone who entered rides one race in the cup's room, each leading a team of their own on
 * the course the cup names; past twelve riders, heats first. The host's phone writes the order they finished in to the cup,
 * and the riders' part of the entries is shared by place in the final (spine:cup 4).
 *
 * THE WORLD, the road (the same evening, at David's 'What about the world option? … it is like a kind of peloton of
 * stages … A live global scoreboard -- behind the £1 entry'; function:peloton 8): Ride the world, behind the ticket for
 * open play, puts a rider on an endless road of stages, ridden in groups of up to twenty that stand one behind another and
 * move on together every seven minutes (David's own shape, the same evening: 'I think my version sounds better'): new
 * riders join the group at the back, or start a group behind it on the stage it has just ridden; a group past twenty
 * sends its newest riders back the same way; a group of three or fewer merges into a neighbour; a stage pays 100 down to
 * 1; and today's live board of runs is folded from the day's log. And THE BOARD of rides alone (David's 'Add leader board'): keel's Keep this
 * ride, for a ride alone at the standard settings. */
(function () {
  'use strict';
  const E = window.PelotonEngine, NET = window.PelotonNet, PG = window.PelotonPage, LB = window.GameLobby;
  if (!E || !NET || !PG || !LB) return;
  const GAME = 'peloton', MAX_ROOM = 12, RACE_FIELD = 12;
  const $ = (id) => document.getElementById(id);
  const room = () => window.beachRoom || null;
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const FIELDS = PG.hooks.ui.FIELDS;   // keel's: [teams, riders a team]
  const LENGTH = { full: 1, short: 0.65 };
  const low = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const THEME = { '--lb-bg': 'rgba(15,17,21,.97)', '--lb-ink': '#f7f5ef', '--lb-mute': '#b9bcc4', '--lb-line': 'rgba(255,255,255,.16)', '--lb-chip': 'rgba(255,255,255,.08)', '--lb-accent': '#ffcf33', '--lb-on': '#141414', '--lb-disp': "'Barlow Condensed','Arial Narrow',system-ui,sans-serif", '--lb-font': "'Barlow Condensed','Arial Narrow',system-ui,sans-serif" };

  /* ---------- the first screen: the lobby's steps and Ride online above keel's menu, which folds behind Ride alone ---------- */
  const card = document.querySelector('#title .card'), menu = card && card.querySelector('.menu');
  if (!card || !menu) return;
  const css = document.createElement('style');
  css.textContent = [
    '#plFront{margin:12px 0 4px}',
    '#plFront .lb-front{margin:0}',
    '#plRide{display:none}',
    '#results .menu #plRide.on{display:block}'
  ].join('\n');
  document.head.appendChild(css);
  const frontBox = document.createElement('div'); frontBox.id = 'plFront';
  card.insertBefore(frontBox, menu);
  $('goTogether').hidden = true;   // Ride online stands in its place
  const solo = () => { try { return !!localStorage.getItem('peloton:tour') && localStorage.getItem('peloton:tour') !== 'null'; } catch (e) { return false; } };
  let alone = QS.get('alone') === '1' || solo();
  menu.hidden = !alone;

  /* ---------- who rides for whom: keel's teams, each its colours; everyone their own team until they tap a friend's ---------- */
  const teamOf = (t, ids) => { const T = E.TEAMS[t % E.TEAMS.length]; return { key: 't' + t, team: t, name: T[0], color: T[1], ids }; };
  function teamsOf(players, s) {
    const f = FIELDS[+s.field] || FIELDS[1], nT = f[0], per = f[1];
    const ps = players.slice().sort(byId), at = {};
    ps.forEach((p, i) => { at[p.id] = i % nT; });
    ps.forEach((p) => { const m = /^t(\d+)$/.exec(String(p.pick == null ? '' : p.pick)); if (m && +m[1] < nT) at[p.id] = +m[1]; });
    for (let t = 0; t < nT; t++) {   // a team holds its riders a team: past that, the next team with room
      ps.filter((p) => at[p.id] === t).slice(per).forEach((p) => { for (let k = 0; k < nT; k++) if (ps.filter((q) => at[q.id] === k).length < per) { at[p.id] = k; break; } });
    }
    const out = [];
    for (let t = 0; t < nT; t++) { const ids = ps.filter((p) => at[p.id] === t).map((p) => p.id); if (ids.length) out.push(teamOf(t, ids)); }
    if (ps.length > 1 && out.length < nT) { const used = new Set(out.map((g) => g.team)); for (let t = 0; t < nT; t++) if (!used.has(t)) { out.push(teamOf(t, [])); break; } }
    return out;
  }
  const STAGES = E.TOUR.map((k) => [k, E.STAGES[k].name]);
  const SETTINGS = [
    { id: 'stage', label: 'Stage', choices: STAGES, def: 'flat', note: (v) => E.STAGES[v].type + ': ' + (E.STAGES[v].fin === 'summit' ? 'the finish at the top of the climb.' : v === 'city' ? 'laps of a town circuit, then a sprint.' : 'likely a sprint at the line.') },
    { id: 'len', label: 'Length', choices: [['full', 'Full stage'], ['short', 'Short stage']], def: 'full', note: (v) => v === 'short' ? 'about four to six minutes of racing.' : 'about six to eight minutes of racing.' },
    { id: 'field', label: 'Riders in the race', choices: FIELDS.map((f, i) => [String(i), (f[0] * f[1]) + ' riders']), def: '1', hidden: true, note: (v) => { const f = FIELDS[+v] || FIELDS[1]; return 'you and your friends among ' + (f[0] * f[1]) + ' riders in ' + f[0] + ' teams: the computer rides the rest.'; } }
  ];

  /* ---------- keel's race over the lobby's room: each phone's state, kind 'pl', on the unordered channel ---------- */
  let TT = null;
  function siteT() {
    const br = room();
    if (!br || !lobby.joined()) return null;
    if (TT) { TT.reset(); return TT; }
    const latest = new Map();
    let subs = [], last = null, live = false, lastAll = 0, lastFull = 0, fullR = 0, hostAt = 0, hostTimer = 0;
    const fire = () => subs.forEach((f) => { try { f(); } catch (e) { /* keel's */ } });
    br.on('message', (m) => {
      if (!m || m.kind !== 'pl') return;
      const b = m.body;
      if (b && b.v === NET.VERSION) {
        if (b.hs && !b.hs.sp) { const was = latest.get(m.from); if (was && was.hs && was.hs.r === b.hs.r && was.hs.sp) b.hs.sp = was.hs.sp; }   // the race's setup, said once a second, kept between
        latest.set(m.from, b);
      } else latest.delete(m.from);
      fire();
    });
    /* SEATS (19 Dec 2026, David: 'Test more seats. What's the max?'): what keel's race puts on the wire, cut to what each
       phone needs, his race untouched. In a race a rider's own state (its presses) goes to its host alone, everyone else
       hearing it every second and a half; the host's race goes to everyone ten times a second (a press takes effect a fifth
       of a second after it is stamped, so none is late), the race's setup in it once a second and whenever a race begins.
       Measured, every rider steering twice a second: with twelve, the host had sent 2.8 Mbit/s and every rider 54 KB/s, now
       0.84 and 8; with twenty, 6.3 Mbit/s and 77 KB/s (two phones falling out), now 2.1 and 10, all in step; thirty held, the
       host at 4.5 Mbit/s (games-peloton.md, SEATS) */
    function wire(obj) {
      const R = NET.round, t = Date.now();
      if (obj && obj.hs && obj.hs.sp && R && R.host) {
        const full = obj.hs.r !== fullR || t - lastFull >= 1000;
        if (full) { fullR = obj.hs.r; lastFull = t; }
        br.send('pl', full ? obj : Object.assign({}, obj, { hs: Object.assign({}, obj.hs, { sp: undefined }) }), { reliable: false });
        return;
      }
      if (R && !R.host && R.hostId && t - lastAll < 1500) { br.send('pl', obj, { to: R.hostId, reliable: false }); return; }
      lastAll = t; br.send('pl', obj, { reliable: false });
    }
    function send(obj) {
      const R = NET.round;
      if (R && R.host && obj && obj.hs) {   // the host's race, the latest of it, ten times a second at most
        const wait = 100 - (Date.now() - hostAt);
        if (wait > 0) { if (!hostTimer) hostTimer = setTimeout(() => { hostTimer = 0; hostAt = Date.now(); try { if (last && live) wire(last); } catch (e) { /* the room is changing */ } }, wait); return; }
        hostAt = Date.now();
      }
      wire(obj);
    }
    br.on('gone', (p) => { if (p) latest.delete(p.id || p); fire(); });
    br.on('peer', () => { if (live && last) { try { br.send('pl', last, { reliable: false }); } catch (e) { /* not yet */ } } fire(); });
    /* an unordered message can be lost: while no race is on, this phone's state is said again every second and a half */
    setInterval(() => { if (live && last && !NET.round && lobby.joined()) { try { br.send('pl', last, { reliable: false }); } catch (e) { /* the room is changing */ } } }, 1500);
    TT = {
      kind: 'beach',
      reset() { subs = []; live = true; },
      set(obj) { last = obj; live = true; try { send(obj); } catch (e) { /* the room is changing */ } },
      peers() {
        const here = new Set(((br.peers && br.peers()) || []).filter((x) => x.status !== 'gone').map((x) => x.id)), me = lobby.me();
        const out = [{ id: me || 'me', me: true, st: last || {} }];
        latest.forEach((st, id) => { if (here.has(id) && id !== me) out.push({ id, me: false, st }); });
        return out;
      },
      onChange(fn) { subs = [fn]; },
      has(id) { return latest.has(id); },
      leave() { live = false; last = null; try { br.send('pl', { v: null }, { reliable: false }); } catch (e) { /* gone */ } }   // the room is the lobby's to leave
    };
    return TT;
  }

  /* ---------- the race's hooks: keel's own, with the lobby folded away while a race is on ---------- */
  let RACE = null;
  const hooks = Object.assign({}, PG.hooks, {
    show() { /* the site's lobby is the way in: keel's own lobby screen stays folded */ },
    begin(spec, driver) {
      const R = NET.round, full = (R && R.spec) || spec;   // keel hands the page a spec of its own making: his round holds the whole one (ids, cup)
      RACE = { spec: full, me: spec.me, cup: full.cup || '', world: +full.world || 0, host: !!(R && R.host), riders: R && R.riderOf ? R.riderOf : null, match: lobby.match && lobby.match(), at: Date.now() };
      if (RACE.world) { hideWorld(); WD.racing = true; WD.rode = (full.ids || []).slice(0, 40); if (!WD.run) newRun(); }   // who rides this stage, known on every phone of the group: a split keeps them
      lobby.phase('play');
      showRide(false);
      PG.hooks.begin(spec, driver);
      if (spec.me < 0) { const ns = spec.humans.map((h) => h.name).join(', '); PG.toast && PG.toast('Watching: ' + ns, 'me'); }
    },
    end(msg) {
      PG.hooks.end(msg);
      setTimeout(() => {
        RACE = null;
        /* the host's phone went, or this one fell behind: the next stage on the next beat, unless the host has already said
           it (its word after the stage moves the beat on; moving it again here would put this phone a beat behind its group) */
        if (WD.on) { WD.racing = false; if (WD.nextAt <= wnow()) WD.nextAt = beatAfter(WD.nextAt); WD.note = 'That stage stopped for you: you ride the next'; showWorld(); }
        else if (lobby.joined()) lobby.show();
      }, 1700);
    }
  });
  /* the races this phone left or finished: keel's race takes up a host's race that names it whenever it hears it, and his own
     Menu left the room to stop that; here the room is kept, so a race once left is never taken up again */
  const LEFT = new Set();
  function quitRace() { if (NET.round) LEFT.add(NET.round.r); NET.quit(); }
  window.PelotonSite = {
    transport: () => siteT(),
    /* a phone in the lobby when a race starts in its room watches it (the host's spec doesn't name it) */
    watch: () => lobby.joined() && !NET.round && lobby.state && lobby.state.phase === 'invite',
    left: (r) => LEFT.has(r),
    race: () => (RACE ? { cup: RACE.cup, host: RACE.host, me: RACE.me, riders: RACE.riders ? Object.assign({}, RACE.riders) : null } : null)   // what this phone rides, to read
  };

  /* ---------- keel's net opens once the lobby is in a room, and closes when it leaves ---------- */
  let opened = false, said = '';
  function tend() {
    if (lobby.joined() && !opened) { opened = true; said = ''; syncName(); NET.open(hooks); }
    else if (!lobby.joined() && opened) { opened = false; NET.leave(); RACE = null; }
    if (opened && !NET.round) {   // the rider as keel's race will seat them: their name and kind of rider, said when either changes
      const nm = (PG.S.name || lobby.name() || 'Rider').slice(0, 16), ty = PG.S.type | 0, k = nm + '|' + ty;
      if (k !== said) { said = k; NET.say({ nm, ty }); }
    }
  }
  setInterval(tend, 700);

  /* the rider's name: keel's (Your rider) and the lobby's kept one and the same, the name a cup knows them by */
  function syncName() {
    const ln = lobby.name();
    if (PG.S.name && PG.S.name !== ln) lobby.rename(PG.S.name);
    else if (!PG.S.name && ln) { PG.save('name', ln.slice(0, 16)); const i = $('oName'); if (i) i.value = PG.S.name; }
  }
  const nameBox = $('oName');
  if (nameBox) nameBox.addEventListener('change', () => { const v = nameBox.value.trim(); if (v) lobby.rename(v); });

  /* ---------- Ride: whoever presses it hosts, seating everyone here by their teams ---------- */
  function ride(c, tries) {
    tries = tries || 0;
    if (NET.round) { lobby.float('A race is on'); return; }
    if (!opened || !TT) { if (tries < 12) setTimeout(() => ride(c, tries + 1), 250); return; }
    const M = lobby.match && lobby.match();
    if (M && M.race) { rideCup(c, M, tries); return; }
    const s = c.settings || lobby.settings(), ids = [], teams = {};
    (c.groups || []).forEach((g) => g.ids.forEach((id) => { ids.push(id); teams[id] = g.team; }));
    const me = lobby.me(), missing = ids.filter((id) => id !== me && !TT.has(id));
    if (missing.length && tries < 12) { setTimeout(() => ride(c, tries + 1), 250); return; }   // their state on its way
    if (missing.length) lobby.float(missing.map((id) => lobby.nameOf(id)).join(', ') + ' can’t be reached just now: in the next race', 5000);
    NET.start({ ids: ids.filter((id) => id === me || TT.has(id)), teams, idx: Math.max(0, E.TOUR.indexOf(s.stage)), field: +s.field, scale: LENGTH[s.len] || 1 });
  }

  /* ---------- a cup's race: its registered riders here, each leading a team of their own, on the cup's course ---------- */
  function fieldFor(n) { for (let i = 0; i < FIELDS.length; i++) if (FIELDS[i][0] >= n) return i; return FIELDS.length - 1; }
  function seedOf(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) & 0x3fffffff; }
  function rideCup(c, M, tries) {
    const g = (c.groups || []).find((x) => x.side === 0) || { ids: [] }, riders = M.race.riders || [];
    const me = lobby.me(), ids = [], teams = {}, riderOf = {};
    g.ids.forEach((id) => {
      const k = riders.findIndex((r) => (r.names || []).indexOf(low(lobby.nameOf(id))) >= 0);
      if (k >= 0 && (id === me || TT.has(id))) { ids.push(id); teams[id] = k; riderOf[id] = riders[k].code; }
    });
    if (ids.length < g.ids.length && tries < 12) { setTimeout(() => ride(c, tries + 1), 250); return; }
    if (!ids.length) return;
    const kind = E.TOUR.indexOf(M.race.course) >= 0 ? M.race.course : 'flat';
    NET.start({ ids, teams, idx: E.TOUR.indexOf(kind), field: fieldFor(riders.length), scale: LENGTH[M.race.length] || 1, seed: seedOf(String(M.cup || '') + ':' + M.code), cup: M.code, riderOf });
  }

  /* ---------- the end of a race: keel's results, then back to the lobby (or the cup); the cup told the order ---------- */
  const rideBtn = document.createElement('button'); rideBtn.id = 'plRide'; rideBtn.className = 'primary'; rideBtn.type = 'button'; rideBtn.textContent = 'Ride again';
  const resMenu = document.querySelector('#results .menu');
  if (resMenu) resMenu.insertBefore(rideBtn, resMenu.firstChild);
  function showRide(on, cup, world) {
    rideBtn.classList.toggle('on', !!on);
    rideBtn.textContent = world ? 'The road' : cup ? 'Back to the cup' : 'Ride again';
    const menuBtn = $('rMenu'); if (menuBtn) menuBtn.hidden = !!on;
  }
  rideBtn.addEventListener('click', () => {
    if (WD.on) { toRoad(); return; }
    const M = RACE && RACE.match;
    RACE = null; showRide(false);
    quitRace();
    PG.toTitle();
    if (M && M.race && lobby.match && lobby.match()) { const back = lobby.match().back; lobby.leave(); if (back) back(); return; }
    if (lobby.joined()) lobby.show();
  });
  /* Menu in a race ridden together: out of the race, back to the lobby, the room kept */
  const quit = $('zQuit'), quit0 = quit && quit.onclick;
  if (quit) quit.onclick = () => {
    if (!RACE) { if (quit0) quit0(); return; }
    const world = RACE.world; RACE = null; quitRace(); PG.toTitle();
    if (world && WD.on) { newRun(); WD.note = 'You left the stage: your run starts again with the next'; showWorld(); return; }   // a run is the stages ridden through
    if (lobby.joined()) lobby.show();
  };

  window.__peloton = Object.assign(window.__peloton || {}, {
    done(sum) {
      const kb = $('rKeep');
      if (!RACE) {   // a ride alone: Keep this ride under the board, for the standard settings alone (48 riders, a full stage), so the board compares like with like
        if (kb && !kb.hidden) { if (!(PG.S.field === 1 && PG.S.len === 1)) kb.hidden = true; else { kb.textContent = 'Keep this ride'; kb.disabled = false; } }
        return;
      }
      if (kb) kb.hidden = true;   // a race ridden together keeps nothing on the board of rides alone
      if (NET.round) LEFT.add(NET.round.r);   // finished: never taken up again
      const W = PG.W, sp = RACE.spec;
      showRide(true, RACE.match && RACE.match.race, !!RACE.world);
      if (RACE.world && W) {   // a stage of the world: your points and your run; the host writes the stage to the day's log
        const n = RACE.world, of = W.n, myI = window.__pelotonDebug ? window.__pelotonDebug.myI : -1;
        const mine = myI >= 0 ? E.results(W).find((r) => r.i === myI) : null;
        if (mine) {
          if (!WD.run) newRun();
          const pts = ptsFor(mine.pos, of);
          WD.run.stages++; WD.run.points += pts; WD.run.last = n; if (!WD.run.first) WD.run.first = n; WD.run.places.push(mine.pos);
          $('rNote').textContent += ' On the road: +' + pts + ' points; your run ' + WD.run.stages + (WD.run.stages === 1 ? ' stage, ' : ' stages, ') + WD.run.points + ' points, ' + (WD.run.points / WD.run.stages).toFixed(1) + ' a stage.';
        }
        /* the stage ridden: every phone of the group moves itself on, the next stage on the next beat (the host's word says
           the same; a phone that missed it, or takes the host over, knows it anyway); its host logs the stage */
        if (WD.on) { WD.stage = Math.max(WD.stage, n + 1); if (WD.nextAt <= wnow()) WD.nextAt = beatAfter(WD.nextAt); WD.racing = false; WD.note = ''; }
        if (RACE.host && WD.on) { logStage(n, W, sp).then(() => { WD.boardAt = 0; }); sayState(); keepReg(true); }
        setTimeout(() => { if (WD.on && !worldShown() && window.__pelotonDebug && window.__pelotonDebug.shown === 'results') toRoad(); }, T('AFTER'));
      }
      if (RACE.me < 0 && W) {   // a watcher's results: who won, never 'you'
        const res = E.results(W), win = res[0];
        $('rHead').textContent = W.ro.names[win.i] + ' won the stage';
        const hs = res.filter((r) => W.ro.hum[r.i] >= 0).map((r) => W.ro.names[r.i] + ' ' + r.pos + (r.pos === 1 ? 'st' : r.pos === 2 ? 'nd' : r.pos === 3 ? 'rd' : 'th'));
        $('rNote').textContent = 'You watched. ' + (hs.length ? 'Your friends: ' + hs.join(', ') + '.' : '');
      }
      /* a cup's race: its host writes the order its riders finished in, by the codes they entered under */
      if (RACE.cup && RACE.host && RACE.riders && W && lobby.raceOrder) {
        const order = [];
        E.results(W).forEach((r) => { const p = W.ro.hum[r.i]; if (p >= 0 && sp.ids[p] && RACE.riders[sp.ids[p]]) order.push(RACE.riders[sp.ids[p]]); });
        if (order.length) lobby.raceOrder(order);
      }
    }
  });

  /* ---------- THE WORLD: an endless road of stages, ridden in groups one behind another (19 Dec 2026, David: 'What about the world option? Can
     there be an ongoing game? People join at stages? … it is like a kind of peloton of stages. Where added stages are for the
     leaders, players can see the next stage, and new players join the oldest stage. When there's not enough players, the
     stages merge, are pruned … the run of stages, and points collected per stage, and average per stage. A live global
     scoreboard -- behind the £1 entry')

     THE ROAD, as David set it the same evening ('I think my version sounds better': stages that jump forward together, a
     chain of them, one after the other): stages 1, 2, 3 … for ever, stage n the same course for everyone (keel's four in
     turn from River road, its seed the world's and n's), short, 96 riders (160 for a group of more than twelve), each rider
     leading a team of their own (two to a team past twenty). A GROUP of up to twenty rides one stage of the road; the groups stand one behind another, the leaders furthest on, and
     every seven minutes the road moves on: every group starts its next stage at the same moment (a group carries the beat
     on: its next start is its last start and seven minutes), so a shorter stage leaves a longer break. Each group keeps a
     line in the road's register, bunches:peloton (its stage, riders and next start), kept by its host, the room's lowest
     id; a group nobody rides lapses. RIDE THE WORLD asks the £1 ticket for open play, then joins the group at the back if
     it has room; if not, the newcomer starts a group behind it, on the stage the group at the back has just ridden, so the
     road grows a stage longer; on an empty road, stage 1, its first start twenty seconds on. MORE THAN TWENTY in a group,
     and at its break those who rode no stage with it go back to start a group on the stage it has just ridden. THREE OR
     FEWER in a group, and at its break it moves into its neighbour ahead or behind on the same beat that has room for them
     all (the smaller of the two, the one ahead on a tie, and never into a smaller group): the stages merge, and the road
     grows and shrinks with how many ride it. POINTS: a stage pays 100 for a win down to 1 for last (the share of the field
     beaten); a run is the stages ridden on one visit, for as long as you keep riding; its points and points a stage stand
     on today's board, folded from the road's log, stages:peloton:<day>, a line a stage a group, written by its host. ---------- */
  /* MAX, the seats of a stage: twenty (22 Dec 2026, David: 'Yes. Test more seats. What's the max?', answering whether a
     stage should seat twenty), now the beach's room plug carries a room of forty (pscale-beach #125: twenty phones join
     in ten seconds, none of their writes refused). Twenty ride one stage in step, the host sending 2.2 Mbit/s; thirty held
     at 4.5, keel's engine takes forty (games-peloton.md, SEATS). Twelve until then, when past about fifteen a phone's
     introductions outgrew the beach's 64 KB write and the room stopped forming */
  const WL = { REG: 'bunches:peloton', SEED: 0x5e1070, MAX: 20, FIELD: 2, SCALE: 0.65, SLOT: 7 * 60000, LEAD: 15000, FIRST: 20000, FRESH: 45000, KEEP: 10000, SAY: 2000, MERGE: 3, MOVE: 20000, WAIT: 5000, BOARD: 15000, AFTER: 9000 };
  /* the beat: the longest short stage of the road runs 6.2 minutes (Over the downs, measured over 48 of its stages), so the
     road moves on every seven; a stage that runs past the beat's lead (a slow host) waits one beat, and its group is in step
     with the rest again at the next. A rig runs the race faster and the beat shorter (window.__pelotonWorldFast), two and a
     half minutes, which a rig's slowest stage, five phones racing on one machine, fits */
  const FAST = { SLOT: 150000, LEAD: 8000, FIRST: 12000, MOVE: 12000, AFTER: 5000 };
  /* a rig may make groups small (window.__pelotonWorldMax, __pelotonWorldMerge) to show the road growing and shrinking with
     a handful of phones; never a player's */
  const MAXN = () => (window.__pelotonWorldFast && +window.__pelotonWorldMax) || WL.MAX;
  const MERGEN = () => (window.__pelotonWorldFast && window.__pelotonWorldMerge != null ? +window.__pelotonWorldMerge : WL.MERGE);
  const T = (k) => (window.__pelotonWorldFast && FAST[k]) || WL[k];
  /* the next beat after a start: seven minutes on, and the beat after that where it is too near to reach */
  function beatAfter(start) { let x = (start || wnow()) + T('SLOT'); const min = wnow() + T('LEAD'); while (x < min) x += T('SLOT'); return x; }
  const logOf = (day) => 'stages:peloton:' + day;
  const kindOf = (n) => E.TOUR[(n - 1) % E.TOUR.length];
  const idxOf = (n) => (n - 1) % E.TOUR.length;
  const seedFor = (n) => (WL.SEED + Math.imul(n, 7919)) & 0x3fffffff;
  const ptsFor = (pos, of) => Math.max(1, Math.round(100 * (of - pos + 1) / of));
  const courseOf = (n) => E.buildCourse(kindOf(n), E.hash(seedFor(n), idxOf(n), 7) >>> 0, WL.SCALE);
  const ordOf = (n) => { const v = n % 100; return n + (v >= 11 && v <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
  const clean = (v) => String(v || '').replace(/[~|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Rider';
  const rid = () => Math.random().toString(36).slice(2, 10);
  const WBEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  let wclock = null;
  function wstamp(r) { const h = r && r.headers && r.headers.get('X-Pscale-Now'), q = (h || '').split('|').map((x) => x.trim()); if (q.length === 3 && !isNaN(Date.parse(q[0]))) wclock = { at: Date.parse(q[0]), here: Date.now() }; }
  const wnow = () => (wclock ? wclock.at + (Date.now() - wclock.here) : window.GameCup && window.GameCup.now ? window.GameCup.now() : Date.now());
  const wday = () => new Date(wnow()).toISOString().slice(0, 10);
  function wget(name) { return fetch(WBEACH + '?block=' + encodeURIComponent(name), { cache: 'no-store', headers: { Accept: 'application/json' } }).then((r) => { wstamp(r); if (r.status === 404) return null; if (!r.ok) throw new Error('the beach answered ' + r.status); return r.json(); }); }
  function wpost(body) { return fetch(WBEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then((r) => { wstamp(r); return r.json().catch(() => null).then((d) => ({ ok: r.ok && !(d && d.error), slot: d && d.slot, status: r.status })); }); }
  const WD = { on: false, code: '', stage: 0, nextAt: 0, racing: false, host: false, run: null, reg: [], regAt: 0, board: [], boardAt: 0, said: '', saidAt: 0, merged: 0, split: 0, rode: [], sort: 'points', note: '', shownStage: 0 };

  /* the register: every group's slot, however deep the beach has nested it, at the address the beach reads it by (a
     tenth line supernests the register, {_: the old root, 1: the new line}, and the beach reads an address against
     the raised floor: the new line 1 is '10', the old line 5 '05', written '5'); a slot unwritten for 45 seconds is a
     group gone. Before 21 Dec 2026 this walk passed the underscore by, so a register's first nine lines went unseen
     once it had held ten (lane peloton.1, the room plug's same fault found beside it) */
  function regSlots(b) {
    const out = [];
    let floor = 1; for (let n = b; n && typeof n === 'object' && n._ && typeof n._ === 'object'; n = n._) floor++;
    (function walk(node, path) {
      if (!node || typeof node !== 'object') return;
      Object.keys(node).forEach((k) => {
        if (!/^[1-9]$/.test(k) && k !== '_') return;
        const v = node[k], at = path + (k === '_' ? '0' : k);
        if (v && typeof v === 'object' && typeof v['3'] === 'string' && (typeof v['7'] === 'string' || v._ === '')) out.push({ slot: at.padEnd(floor, '0').replace(/^0+(?=\d)/, ''), e: v });
        else if (v && typeof v === 'object') walk(v, at);
      });
    })(b, '');
    return out;
  }
  const freshE = (e, t) => typeof e._ === 'string' && e._ !== '' && typeof e['7'] === 'string' && Math.abs(t - Date.parse(e['3'])) < WL.FRESH;
  function bunchesOf(b) {
    const t = wnow(), seen = {};
    regSlots(b || {}).forEach((x) => {
      const e = x.e; if (!freshE(e, t)) return;
      const g = { code: e['7'], stage: Math.max(1, +e['6'] || 1), riders: Math.max(0, +e['4'] || 0), names: String(e['5'] || ''), racing: e['2'] === 'riding', nextAt: Date.parse(e['8']) || 0, age: t - Date.parse(e['3']), slot: x.slot };
      if (!seen[g.code] || seen[g.code].age > g.age) seen[g.code] = g;
    });
    return Object.keys(seen).map((k) => seen[k]).sort((a, c) => a.stage - c.stage || a.nextAt - c.nextAt || (a.code < c.code ? -1 : 1));
  }
  function readReg() { WD.regAt = Date.now(); return wget(WL.REG).then((b) => { WD.reg = bunchesOf(b); return WD.reg; }, () => WD.reg); }
  /* the group's own line, kept by its host: when what it says changes, and every ten seconds while it stands. The list is
     read before every write, for whose line is whose: kept() is the text of games/patchwork.js, word for word, where it is
     told (27 Dec 2026, lane group-lists.1) */
  const kept = ((get, post, now, slots, fresh, EVERY, SOON) => {
  function kept(name, own) {
    var slot = '', wrote = '', next = 0, writing = null, chain = Promise.resolve(), gone = false;
    function when(x) { return Date.parse(x.e['3']) || 0; }
    function turn(job) { return chain = chain.then(job).catch(function () { return null; }); }   // one thing at a time, in the order asked
    function write(say) {   // say(b): the line to write, asked for once the list, b, has been read
      if (writing) return writing;
      gone = false;
      return writing = turn(function () {
        return get(name).then(function (b) {
          if (gone) return null;   // left while it looked
          var e = say(b), t = now(), all = slots(b || {});
          var at = all.filter(function (x) { return own(x.e); }).sort(function (a, c) { return when(c) - when(a); })[0];
          if (!at && !wrote) at = all.filter(function (x) { return !fresh(x.e, t); }).sort(function (a, c) { return when(a) - when(c); })[0];
          return post(at ? { block: name, spindle: at.slot, content: e } : { block: name, append: true, content: e }).then(function (r) {
            if (r.ok) { slot = at ? at.slot : String(r.slot); wrote = JSON.stringify(e); }
            return r.ok && !!at && fresh(at.e, now());   // its own line, and never silent since it wrote it: nobody else can have taken it
          });
        });
      }).then(function (sure) { writing = null; next = Date.now() + (sure ? EVERY : SOON); return sure; });
    }
    function leave(say) {   // say(): the blank to leave there
      gone = true; next = 0;
      return turn(function () {
        if (!wrote) return null;
        return get(name).then(function (b) {
          var at = slots(b || {}).filter(function (x) { return JSON.stringify(x.e) === wrote; })[0];
          slot = wrote = '';
          return at ? post({ block: name, spindle: at.slot, content: say() }) : null;
        });
      });
    }
    return { write: write, leave: leave, due: function () { return !writing && Date.now() >= next; }, slot: function () { return slot; } };
  }
    return kept;
  })(wget, wpost, wnow, regSlots, freshE, WL.KEEP, 3000);
  let ownLine = null;   // this group's, while this phone is its host
  function regLine() {
    const ps = lobby.players(), n = WD.stage || 1, st = E.STAGES[kindOf(n)];
    const words = 'Stage ' + n + ' · ' + st.name + ' · ' + ps.length + (ps.length === 1 ? ' rider' : ' riders') + ' · ' + (WD.racing ? 'riding it now' : 'starts ' + new Date(WD.nextAt || wnow()).toISOString().slice(11, 19) + 'Z');
    return { _: words, 1: 'pool:peloton:' + WD.code, 2: WD.racing ? 'riding' : 'waiting', 3: new Date(wnow()).toISOString(), 4: String(ps.length), 5: ps.map((p) => clean(p.name)).slice(0, 6).join(', '), 6: String(n), 7: WD.code, 8: new Date(WD.nextAt || wnow()).toISOString() };
  }
  function keepReg(force) {
    if (!WD.on || !WD.host || !lobby.joined()) return;
    const e = regLine(), say = JSON.stringify([e._.replace(/starts \S+/, ''), e[2], e[4], e[6], e[8]]);
    if (!ownLine || ownLine.of !== e[1]) ownLine = Object.assign(kept(WL.REG, (x) => x['1'] === e[1]), { of: e[1] });
    if (!force && say === WD.said && !ownLine.due()) return;
    ownLine.write(() => { WD.said = say; e[3] = new Date(wnow()).toISOString(); return e; });
  }
  function blankReg() {
    const l = ownLine; ownLine = null; WD.said = '';
    return l ? l.leave(() => ({ _: '', 1: l.of, 3: new Date(wnow()).toISOString() })) : Promise.resolve();
  }

  /* ---------- in the group: its host starts each stage on the beat, and says where the group is ---------- */
  function sayState() { const h = room(); if (!h || !WD.host) return; try { h.send('pw', { s: WD.stage, at: WD.nextAt, r: WD.racing ? 1 : 0, c: WD.code, rd: (WD.rode || []).slice(0, 40) }, { reliable: false }); } catch (e) { /* the room is changing */ } }
  let heard = false;
  function hearWorld() {
    const h = room(); if (heard || !h || typeof h.on !== 'function') return; heard = true;
    h.on('message', (m) => {
      if (!m || !WD.on || !m.body) return;
      if (m.kind === 'pw' && !WD.host && m.body.c === WD.code) {
        const s = Math.max(1, +m.body.s || 1), at = +m.body.at || 0;
        if (s < WD.stage || (s === WD.stage && at && at < WD.nextAt - 2000)) return;   // older than what this phone knows: a word from before the stage ended
        WD.stage = s; if (at) WD.nextAt = at; WD.racing = !!m.body.r; if (Array.isArray(m.body.rd)) WD.rode = m.body.rd.map(String).slice(0, 40);
      }
      else if (m.kind === 'pw-go' && String(m.body.c || '') !== WD.code) moveTo(m.body);
    });
  }
  function startStage() {
    if (!opened || !TT || NET.round) return;
    const me = lobby.me(), ids = lobby.players().slice().sort(byId).filter((p) => p.me || TT.has(p.id)).map((p) => p.id).slice(0, MAXN());
    if (!ids.length || ids.indexOf(me) < 0) return;
    const teams = {}; ids.forEach((id, i) => { teams[id] = i; });
    const n = WD.stage || 1;
    WD.racing = true; WD.rode = ids.slice(); sayState(); keepReg(true);
    NET.start({ ids, teams, idx: idxOf(n), field: ids.length > FIELDS[WL.FIELD][0] ? FIELDS.length - 1 : WL.FIELD, scale: WL.SCALE, seed: seedFor(n), world: n });   // more riders than its teams: keel's largest field, 160 riders in 20 teams, two to a team past twenty
    if (!NET.round) { WD.racing = false; WD.nextAt = beatAfter(WD.nextAt); }
  }
  function worldTick() {
    if (!WD.on) return;
    hearWorld();
    if (lobby.joined()) {
      const h = room() && room().host && room().host(); WD.host = !!(h && h.me);
      const t = wnow();
      if (WD.host) {
        if (!WD.stage) WD.stage = 1;
        if (!WD.nextAt) WD.nextAt = t + T('FIRST');
        if (WD.racing && !NET.round && t > WD.nextAt + T('SLOT')) { WD.racing = false; WD.nextAt = beatAfter(WD.nextAt); }   // a race that never ended here: ride it again on the next beat
        if (!WD.racing && !NET.round && t > WD.nextAt + 15000) WD.nextAt = beatAfter(WD.nextAt);   // a beat long past, the last word of a host now gone: the next beat of the road
        if (!WD.racing && !NET.round && t >= WD.nextAt) {   // on the beat; a rider whose state is still on its way is waited for a few seconds
          const coming = lobby.players().some((p) => !p.me && !(TT && TT.has(p.id)));
          if (!coming || t >= WD.nextAt + WL.WAIT) startStage();
        }
        if (Date.now() - WD.saidAt > WL.SAY) { WD.saidAt = Date.now(); sayState(); }
        keepReg();
        if (!WD.racing && !NET.round) { trySplit(); tryMerge(t); }
      }
    }
    if (worldShown()) { drawWorld(); if (Date.now() - WD.boardAt > T('BOARD')) readBoard(); if (Date.now() - WD.regAt > 8000) readReg().then(drawWorld); }
  }
  setInterval(worldTick, 1000);

  /* a group's next start, from its line: a group riding now starts again a beat after the start it is riding */
  const nextOf = (b) => (b.racing ? b.nextAt + T('SLOT') : b.nextAt);
  /* MERGING, at the break: a group of three or fewer moves into its neighbour ahead or behind on the road that starts on
     the same beat and has room for them all, the smaller of the two, the one ahead on a tie, never into a smaller group
     (between two the same size, the later code moves), its host telling its riders first and going last */
  function tryMerge(t) {
    if (Date.now() - WD.merged < 20000 || Date.now() - WD.split < 20000) return;
    const n = lobby.players().length; if (n > MERGEN() || WD.nextAt - t < T('MOVE')) return;   // time enough for its riders to settle in before the beat
    if (Date.now() - WD.regAt > 3000) { readReg(); return; }   // a small group at its break reads the road every few seconds
    const same = WD.reg.filter((b) => b.code !== WD.code && !b.racing && Math.abs(b.nextAt - WD.nextAt) < 15000 && b.riders + n <= MAXN() && (b.riders > n || (b.riders === n && b.code < WD.code)));   // at its break too: never into a stage being ridden
    const ahead = same.filter((b) => b.stage >= WD.stage).sort((a, c) => (a.stage - c.stage) || (a.riders - c.riders))[0];
    const behind = same.filter((b) => b.stage < WD.stage).sort((a, c) => (c.stage - a.stage) || (a.riders - c.riders))[0];
    const to = ahead && behind ? (behind.riders < ahead.riders ? behind : ahead) : ahead || behind;
    if (!to) return;
    WD.merged = Date.now();
    const go = { c: to.code, s: to.stage, at: to.nextAt };
    try { room().send('pw-go', go, { reliable: true }); } catch (e) { /* they will find it on the road */ }
    setTimeout(() => moveTo(go), 600);
  }
  /* SPLITTING, at the break: past twenty, those who rode no stage with this group (else the last by id) go back to start a
     group on the stage it has just ridden, on the same beat: the road a stage longer */
  function trySplit() {
    const ps = lobby.players(); if (ps.length <= MAXN() || Date.now() - WD.split < 20000 || WD.nextAt - wnow() < T('MOVE')) return;
    const rode = new Set(WD.rode || []), mine = ps.filter((p) => rode.has(p.id)).sort(byId), fresh = ps.filter((p) => !rode.has(p.id)).sort(byId);
    const stay = mine.concat(fresh).slice(0, MAXN()).map((p) => p.id), go = ps.filter((p) => stay.indexOf(p.id) < 0 && !p.me);
    if (!go.length) return;
    WD.split = Date.now();
    const body = { c: 'road-' + LB.code(), s: Math.max(1, (WD.stage || 1) - 1), at: WD.nextAt, split: 1 };
    go.forEach((p) => { try { room().send('pw-go', body, { to: p.id, reliable: true }); } catch (e) { /* the next break tries again */ } });
    WD.note = go.length + (go.length === 1 ? ' rider' : ' riders') + ' over twenty: a group starts behind on stage ' + body.s;
  }
  function moveTo(b) {
    if (!WD.on || !b || !b.c || String(b.c) === WD.code || NET.round) return;
    if (WD.host) blankReg();
    WD.code = String(b.c); WD.stage = Math.max(1, +b.s || WD.stage || 1); WD.nextAt = +b.at || WD.nextAt; WD.racing = false; WD.said = ''; WD.merged = Date.now(); WD.rode = [];
    WD.note = b.split ? 'Your group was over twenty: you start a group behind it, on stage ' + WD.stage : 'Your group was small: it joined its neighbour, on to stage ' + WD.stage;
    lobby.hide();
    Promise.resolve(lobby.online(WD.code)).then(() => { lobby.hide(); if (lobby.tell) lobby.tell(); drawWorld(); });
  }

  /* ---------- in and out of the world ---------- */
  function newRun() { WD.run = { id: rid(), stages: 0, points: 0, first: 0, last: 0, places: [] }; if (lobby.joined() && lobby.tell) lobby.tell(); }
  function enterWorld() {
    if (WD.on) { showWorld(); return; }
    lobby.gate('join', () => pickBunch(), () => {});   // the £1 ticket for open play, complimentary while the beach's money is a test
  }
  function pickBunch() {
    WD.on = true; WD.code = ''; WD.stage = 0; WD.nextAt = 0; WD.racing = false; WD.said = ''; WD.note = 'Finding your place on the road…';
    newRun(); lobby.hide(); showWorld();
    readReg().then((bs) => {
      const back = bs[0];   // the group at the back of the road (the register sorts the road from its back)
      if (back && back.riders < MAXN()) { WD.code = back.code; WD.stage = back.stage; WD.nextAt = back.nextAt; WD.racing = back.racing; WD.note = ''; }
      else if (back) {   // the back is full: a group behind it, on the stage it has just ridden, on the same beat
        WD.code = 'road-' + LB.code(); WD.stage = Math.max(1, back.racing ? back.stage : back.stage - 1); WD.racing = false;
        WD.nextAt = nextOf(back); if (WD.nextAt < wnow() + T('LEAD')) WD.nextAt += T('SLOT');
        WD.note = 'The group at the back is full: yours starts behind it, on stage ' + WD.stage;
      } else { WD.code = 'road-' + LB.code(); WD.stage = 1; WD.nextAt = wnow() + T('FIRST'); WD.racing = false; WD.note = 'The road was empty: yours starts it'; }
      return lobby.online(WD.code);
    }).then(() => { lobby.hide(); if (lobby.tell) lobby.tell(); drawWorld(); });
  }
  /* back to the road's screen once a stage is over: keel's own end of the round runs its course (its host keeps saying the
     race for four seconds, so no phone still finishing is cut short, and keel's title is not drawn under it meanwhile) */
  function toRoad() {
    RACE = null; showRide(false);
    if (NET.round) { LEFT.add(NET.round.r); if (!NET.round.host || !PG.hooks.over()) NET.quit(); }
    showWorld();
  }
  function leaveWorld() {
    if (!WD.on) return;
    const was = WD.host; WD.on = false; WD.run = null;
    if (was) blankReg();
    hideWorld();
    if (NET.round) quitRace();
    RACE = null; showRide(false);
    lobby.leave(); PG.toTitle();
  }

  /* ---------- the log and today's board ---------- */
  /* the host's line for a stage its group rode: every rider's run, place and points, the run the id each phone says */
  function logStage(n, W, sp) {
    const of = W.n, byIdP = {}; lobby.players().forEach((p) => { byIdP[p.id] = p; });
    const rows = [];
    E.results(W).forEach((r) => {
      const p = W.ro.hum[r.i]; if (p < 0 || !sp.ids[p]) return;
      const id = sp.ids[p], pl = byIdP[id], name = clean((pl && pl.name) || (sp.humans[p] && sp.humans[p].name));
      const run = (pl && pl.x && typeof pl.x.run === 'string' && /^[a-z0-9]{4,12}$/.test(pl.x.run)) ? pl.x.run : (pl && pl.me && WD.run ? WD.run.id : 'n-' + low(name).replace(/[^a-z0-9]+/g, '-'));
      rows.push({ run, name, pos: r.pos, pts: ptsFor(r.pos, of) });
    });
    if (!rows.length) return Promise.resolve(null);
    const words = 'Stage ' + n + ' · ' + E.STAGES[kindOf(n)].name + ' · ' + rows.map((x) => x.name + ' ' + ordOf(x.pos) + ' ' + x.pts).join(', ');
    return wpost({ block: logOf(wday()), append: true, content: { _: words.slice(0, 600), 1: 'stage', 2: WD.code, 3: new Date(wnow()).toISOString(), 4: String(n), 5: kindOf(n), 6: rows.map((x) => [x.run, x.pos, x.pts, x.name].join('~')).join(' | ') } }).catch(() => null);
  }
  /* TODAY'S BOARD: the day's log folded by run, each stage of a group counted once: stages, points, points a stage */
  function foldBoard(b) {
    const runs = {};
    (function walk(node) {
      if (!node || typeof node !== 'object') return;
      Object.keys(node).forEach((k) => {
        const v = node[k]; if (!/^[1-9_]$/.test(k) || !v || typeof v !== 'object') return;
        if (v['1'] === 'stage' && typeof v['6'] === 'string') {
          const at = Date.parse(v['3']) || 0, key = String(v['2'] || '') + ':' + String(v['4'] || '');
          v['6'].split(' | ').forEach((x) => {
            const q = x.split('~'); if (q.length < 4) return;
            const id = q[0], pos = +q[1], pts = Math.max(0, Math.min(100, +q[2] || 0));
            const R = runs[id] || (runs[id] = { id, name: q.slice(3).join(' '), stages: 0, points: 0, best: 999, last: 0, seen: {} });
            if (R.seen[key]) return; R.seen[key] = 1;
            R.stages++; R.points += pts; if (pos > 0) R.best = Math.min(R.best, pos); if (at > R.last) R.last = at;
          });
        } else walk(v);
      });
    })(b);
    return Object.keys(runs).map((k) => runs[k]);
  }
  function readBoard() { WD.boardAt = Date.now(); return wget(logOf(wday())).then((b) => { WD.board = foldBoard(b); drawWorld(); }, () => {}); }

  /* ---------- THE WORLD'S SCREEN: your next stage and its profile, your group, your run, the road and today's board ---------- */
  const wcss = document.createElement('style');
  wcss.textContent = [
    '#plWorld{position:fixed;inset:0;z-index:32;overflow:auto;background:rgba(12,14,18,.97);color:var(--ink);padding:max(12px,env(safe-area-inset-top)) 14px max(16px,env(safe-area-inset-bottom));display:none}',
    '#plWorld.on{display:block}',
    '#plWorld .w{width:min(560px,100%);margin:0 auto;display:grid;gap:10px}',
    '#plWorld .bar{display:flex;align-items:center;gap:8px}#plWorld .bar h2{flex:1;margin:0;font-size:30px;line-height:1}#plWorld .bar h2 em{font-style:normal;color:var(--accent)}',
    '#plWorld .sm{height:40px;padding:0 13px;border-radius:999px;background:rgba(255,255,255,.1);font-size:16px}',
    '#plWorld .hero{border:2px solid var(--accent);border-radius:18px;padding:12px;background:rgba(255,255,255,.04)}',
    '#plWorld .k{color:var(--accent);font-weight:700;font-size:15px;letter-spacing:.04em;text-transform:uppercase}',
    '#plWorld h3{margin:2px 0 4px;font-size:28px;line-height:1.05}',
    '#plWorld .prof{display:block;width:100%;height:92px;margin:6px 0}',
    '#plWorld .facts{color:var(--dim);font-size:16px}',
    '#plWorld .when{display:flex;align-items:baseline;gap:10px;margin-top:6px}#plWorld .when b{font-size:34px;color:var(--accent);font-variant-numeric:tabular-nums}#plWorld .when span{color:var(--dim)}',
    '#plWorld .run{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#plWorld .run div{background:rgba(255,255,255,.06);border-radius:12px;padding:6px 10px;color:var(--dim);font-size:14px}#plWorld .run b{display:block;color:var(--ink);font-size:24px}',
    '#plWorld .lab{display:flex;justify-content:space-between;align-items:baseline;color:var(--dim);font-size:14px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;margin-top:4px}',
    '#plWorld .lab button{height:32px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.08);font-size:14px;text-transform:none;letter-spacing:0}#plWorld .lab button.on{background:var(--accent);color:#141414}',
    '#plWorld .road,#plWorld .board{list-style:none;margin:0;padding:0;display:grid;gap:4px}',
    '#plWorld .road li,#plWorld .board li{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.05);font-size:17px}',
    '#plWorld .road li.me,#plWorld .board li.me{background:rgba(255,207,51,.16);outline:1px solid rgba(255,207,51,.55)}',
    '#plWorld .road b,#plWorld .board b{font-variant-numeric:tabular-nums}#plWorld li em{font-style:normal;color:var(--dim);font-size:15px;font-variant-numeric:tabular-nums}',
    '#plWorld .who{color:var(--dim);font-size:15px}',
    '#plWorld .note{color:var(--accent);font-size:15px;min-height:1em}',
    '#plWorld details{border-top:1px solid var(--line);padding:8px 0 0;color:var(--dim);font-size:16px}#plWorld details p{margin:6px 0}'
  ].join('\n');
  document.head.appendChild(wcss);
  const wel = document.createElement('div'); wel.id = 'plWorld'; wel.setAttribute('role', 'dialog'); wel.setAttribute('aria-label', 'The world: an endless road of stages');
  document.body.appendChild(wel);
  wel.innerHTML = '<div class="w"><div class="bar"><h2>The <em>road</em></h2><button type="button" class="sm" data-w="x" aria-label="Leave the world">Leave ×</button></div>'
    + '<p class="note" data-w="note"></p>'
    + '<div class="hero"><div class="k" data-w="kick"></div><h3 data-w="name"></h3><canvas class="prof" data-w="prof" aria-label="The next stage\'s profile"></canvas><div class="facts" data-w="facts"></div><div class="when"><b data-w="when"></b><span data-w="whenw"></span></div><div class="who" data-w="who"></div></div>'
    + '<div class="lab">Your run</div><div class="run"><div><b data-w="rs">0</b>stages</div><div><b data-w="rp">0</b>points</div><div><b data-w="ra">–</b>a stage</div></div>'
    + '<div class="lab">The road <span data-w="roadn"></span></div><ol class="road" data-w="road"></ol>'
    + '<div class="lab">Today <span><button type="button" data-w="points" class="on">Points</button> <button type="button" data-w="avg">Average</button></span></div><ol class="board" data-w="board"></ol>'
    + '<details><summary>How the road works</summary><p>An endless road of stages, one after another: River road, Over the downs, Round the town and Up the col, then again, each stage the same course for everyone. The stage numbers only count along the road; it never ends. You ride in a group of up to twenty, each of you leading a team of your own, the computer riding the rest of the field (96 riders, or 160 when more than twelve of you ride), and every seven minutes the road moves on: every group starts its next stage at the same moment.</p><p>The groups stand one behind another, the leaders furthest on. New riders join the group at the back; when it is full, they start a group behind it on the stage it has just ridden, so the road grows as more ride. A group of three or fewer joins its neighbour ahead or behind, so the road shrinks again. A stage pays 100 for a win, down to 1 for last. Your run is every stage you ride, for as long as you keep riding; today\'s board shows every run of the day, by points or by points a stage (three stages or more). Riding the world asks the £1 ticket for open play, complimentary while the beach\'s money is a test.</p></details></div>';
  const wq = (k) => wel.querySelector('[data-w="' + k + '"]');
  const worldShown = () => wel.classList.contains('on');
  function showWorld() { wel.classList.add('on'); WD.shownStage = 0; drawWorld(); if (Date.now() - WD.boardAt > 3000) readBoard(); if (Date.now() - WD.regAt > 3000) readReg().then(drawWorld); }
  function hideWorld() { wel.classList.remove('on'); }
  wel.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('[data-w]') : null; if (!b) return;
    const a = b.getAttribute('data-w');
    if (a === 'x') leaveWorld();
    else if (a === 'points' || a === 'avg') { WD.sort = a; wq('points').classList.toggle('on', a === 'points'); wq('avg').classList.toggle('on', a === 'avg'); drawWorld(); }
  });
  const gcolour = (g) => (g <= -25 ? '#3d7ccf' : g < 25 ? 'rgba(255,255,255,.2)' : g < 45 ? '#2fa34a' : g < 60 ? '#f2c12e' : g < 75 ? '#ef7d22' : g < 90 ? '#d7263d' : '#7a2b8f');
  function drawProfile(cv, n) {
    const c = courseOf(n), dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 320, h = cv.clientHeight || 92;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    const b0 = E.OFF, b1 = Math.max(b0 + 2, Math.min(c.nb - 1, E.bin(c, c.L))), els = [0];
    for (let b = b0; b < b1; b++) els.push(els[els.length - 1] + (c.g[b] || 0) / 100);   // a bin is 10 m, its grade in tenths of a per cent
    const lo = Math.min.apply(null, els), hi = Math.max(Math.max.apply(null, els), lo + 25), N = els.length;
    const X = (i) => 2 + (w - 4) * i / (N - 1), Y = (v) => h - 4 - (h - 12) * (v - lo) / (hi - lo);
    for (let i = 1; i < N; i++) { x.fillStyle = gcolour(c.g[b0 + i - 1] || 0); x.beginPath(); x.moveTo(X(i - 1), h); x.lineTo(X(i - 1), Y(els[i - 1])); x.lineTo(X(i), Y(els[i])); x.lineTo(X(i), h); x.closePath(); x.fill(); }
    x.strokeStyle = '#f7f5ef'; x.lineWidth = 1.5; x.beginPath(); els.forEach((v, i) => { if (i) x.lineTo(X(i), Y(v)); else x.moveTo(X(i), Y(v)); }); x.stroke();
    return c;
  }
  function mmss(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function drawWorld() {
    if (!worldShown()) return;
    const t = wnow(), n = WD.stage || 1, st = E.STAGES[kindOf(n)], ps = lobby.joined() ? lobby.players() : [];
    wq('note').textContent = WD.note || '';
    wq('kick').textContent = !WD.code ? 'The world' : 'Your group · ' + ps.length + (ps.length === 1 ? ' rider' : ' riders') + (WD.host ? ' · you set the pace' : '');
    wq('name').textContent = 'Stage ' + n + ' · ' + st.name;
    if (WD.shownStage !== n) { WD.shownStage = n; const c = drawProfile(wq('prof'), n); wq('facts').textContent = st.type + ' · ' + (c.L / 1e7).toFixed(1) + ' km' + (c.laps > 1 ? ' · ' + c.laps + ' laps' : '') + (c.climbs.length ? ' · ' + c.climbs.length + (c.climbs.length === 1 ? ' climb' : ' climbs') : '') + ' · ' + (st.fin === 'summit' ? 'a summit finish' : 'a sprint at the line'); }
    const racing = WD.racing || !!NET.round;
    wq('when').textContent = !WD.code ? '…' : racing ? 'Racing' : mmss((WD.nextAt || t) - t);
    wq('whenw').textContent = !WD.code ? '' : racing ? (NET.round ? 'you are in it' : 'your group is riding it: you ride the next') : 'until the road moves on';
    wq('who').textContent = ps.map((p) => p.name + (p.me ? ' (you)' : '')).join(', ');
    const R = WD.run || { stages: 0, points: 0 };
    wq('rs').textContent = R.stages; wq('rp').textContent = R.points; wq('ra').textContent = R.stages ? (R.points / R.stages).toFixed(1) : '–';
    const road = (WD.reg || []).slice().sort((a, c) => c.stage - a.stage), mineIn = road.some((b) => b.code === WD.code);
    if (!mineIn && WD.code) road.push({ code: WD.code, stage: n, riders: ps.length, racing: WD.racing, nextAt: WD.nextAt, mine: true });
    road.sort((a, c) => c.stage - a.stage || (a.code < c.code ? -1 : 1));
    wq('roadn').textContent = road.length ? road.length + (road.length === 1 ? ' group' : ' groups') : '';
    wq('road').innerHTML = road.slice(0, 12).map((b) => '<li class="' + (b.code === WD.code ? 'me' : '') + '"><b>' + b.stage + '</b><span>' + esc(E.STAGES[kindOf(b.stage)].name) + (b.code === WD.code ? ' · yours' : '') + '</span><em>' + b.riders + ' · ' + (b.racing ? 'riding' : mmss(b.nextAt - t)) + '</em></li>').join('');
    const live = (r) => t - r.last < 10 * 60000;
    let rows = (WD.board || []).slice();
    if (WD.sort === 'avg') rows = rows.filter((r) => r.stages >= 3).sort((a, c) => c.points / c.stages - a.points / a.stages || c.stages - a.stages);
    else rows.sort((a, c) => c.points - a.points || c.stages - a.stages);
    const myId = WD.run && WD.run.id;
    wq('board').innerHTML = rows.length ? rows.slice(0, 12).map((r, i) => '<li class="' + (r.id === myId ? 'me' : '') + '"><b>' + (i + 1) + '</b><span>' + esc(r.name) + (live(r) ? ' ●' : '') + '</span><em>' + r.stages + ' st · ' + r.points + ' pts · ' + (r.points / r.stages).toFixed(1) + '</em></li>').join('') : '<li><b>–</b><span>' + (WD.sort === 'avg' ? 'No run of three stages yet today' : 'No stages ridden yet today') + '</span><em></em></li>';
  }
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- the lobby ---------- */
  const lobby = LB.make({
    game: GAME, title: 'Peloton', thing: 'rider', play: 'Ride', max: MAX_ROOM,
    settings: SETTINGS, groups: teamsOf, pick: true, nameGroups: false, needReady: true, theme: THEME,
    inviteText: 'Ride Peloton with me: the same race, each of us on our own phone.',
    mine: () => (WD.on && WD.run ? { run: WD.run.id } : undefined),   // the world: each phone's run, so its group's host logs its stages under it
    front: { into: frontBox, label: 'Ride online', small: 'with friends, each on your own phone', theme: THEME, extras: [
      { label: 'Ride the world', small: 'an endless road, a live board', act: () => enterWorld() },
      { label: 'Ride alone', small: 'the tour, or one stage', act: () => { alone = !alone; menu.hidden = !alone; }, pressed: () => alone },
      { label: 'Cups', small: 'enter or make one', act: () => { if (CUP) CUP.list(); } }] },
    status: () => {
      const on = TT && TT.peers().some((p) => !p.me && p.st && p.st.rd);
      if (NET.round) return { line: 'a race is on', play: 'Racing', playLine: 'a race is on', busy: 'A race is on' };
      if (on) return { line: 'a race is on', playLine: 'a race is on: the next one includes you', busy: 'A race is on: the next one includes you' };
      return null;
    },
    onPlay: (c) => ride(c),
    onPhase: (p) => { if (p === 'front') { RACE = null; showRide(false); if (WD.on) { WD.on = false; WD.run = null; hideWorld(); } } },
    onChange: () => { if (opened && lobby.name() !== PG.S.name) { PG.save('name', lobby.name().slice(0, 16)); const i = $('oName'); if (i) i.value = PG.S.name; } }
  });

  /* a cup: its page for entering, for the day and for watching, opened by Cups or by ?cup=<name> */
  const COURSES = E.TOUR.map((k) => [k, E.STAGES[k].name + ' · ' + E.STAGES[k].type.toLowerCase()]);
  const MINUTES = { flat: [6, 5], hills: [8, 6], city: [6, 4], mountain: [7, 5] };   // keel's stages as raced, full and short
  const CUP = window.GameCup ? window.GameCup.make({ game: GAME, title: 'Peloton', lobby, theme: THEME, size: 1, sizes: [1],
    race: { courses: COURSES, lengths: [['full', 'full stage'], ['short', 'short stage']], field: RACE_FIELD, minutes: (course, length) => (MINUTES[course] || [8, 6])[length === 'short' ? 1 : 0] },
    onClose: () => { PG.toTitle(); } }) : null;
  window.PelotonSite.lobby = lobby; window.PelotonSite.cup = CUP;
  window.PelotonSite.world = { enter: enterWorld, leave: leaveWorld, state: () => ({ on: WD.on, code: WD.code, stage: WD.stage, nextAt: WD.nextAt, racing: WD.racing, host: WD.host, run: WD.run ? Object.assign({}, WD.run) : null, board: (WD.board || []).map((r) => ({ id: r.id, name: r.name, stages: r.stages, points: r.points })), reg: WD.reg.slice() }), now: wnow };
  /* a reload, or a link copied from the address bar, inside a group of the world lands back on the road in that group */
  (function () {
    const w = String(QS.get('with') || ''); if (!/^road-[a-z0-9-]+$/.test(w)) return;
    WD.on = true; WD.code = w; WD.stage = 0; newRun(); WD.note = ''; lobby.hide(); showWorld();
    readReg().then((bs) => { const b = bs.find((x) => x.code === w); if (b && !WD.stage) { WD.stage = b.stage; WD.nextAt = b.nextAt; WD.racing = b.racing; } drawWorld(); });
    setTimeout(() => { lobby.hide(); if (lobby.tell) lobby.tell(); }, 1500);
  })();

  /* Keep this ride stands only where Peloton's law names its board, its word PLACED ('board: PLACED, lowest first, best per
     player'), which is David's to choose: until then the plug would refuse the line, and the page said 'Kept' either way */
  try { if (window.beachGame && window.beachGame.law) window.beachGame.law().then((L) => { if (L && L.board && String(L.board.word || '').toUpperCase() === 'PLACED') window.__pelotonBoard = true; }, () => {}); } catch (e) { /* no plug */ }
})();
