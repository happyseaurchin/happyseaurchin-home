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
 * and the riders' part of the entries is shared by place in the final (spine:cup 4). */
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
    let subs = [], last = null, live = false;
    const fire = () => subs.forEach((f) => { try { f(); } catch (e) { /* keel's */ } });
    br.on('message', (m) => {
      if (!m || m.kind !== 'pl') return;
      if (m.body && m.body.v === NET.VERSION) latest.set(m.from, m.body); else latest.delete(m.from);
      fire();
    });
    br.on('gone', (p) => { if (p) latest.delete(p.id || p); fire(); });
    br.on('peer', () => { if (live && last) { try { br.send('pl', last, { reliable: false }); } catch (e) { /* not yet */ } } fire(); });
    /* an unordered message can be lost: while no race is on, this phone's state is said again every second and a half */
    setInterval(() => { if (live && last && !NET.round && lobby.joined()) { try { br.send('pl', last, { reliable: false }); } catch (e) { /* the room is changing */ } } }, 1500);
    TT = {
      kind: 'beach',
      reset() { subs = []; live = true; },
      set(obj) { last = obj; live = true; try { br.send('pl', obj, { reliable: false }); } catch (e) { /* the room is changing */ } },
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
      RACE = { spec: full, me: spec.me, cup: full.cup || '', host: !!(R && R.host), riders: R && R.riderOf ? R.riderOf : null, match: lobby.match && lobby.match(), at: Date.now() };
      lobby.phase('play');
      showRide(false);
      PG.hooks.begin(spec, driver);
      if (spec.me < 0) { const ns = spec.humans.map((h) => h.name).join(', '); PG.toast && PG.toast('Watching: ' + ns, 'me'); }
    },
    end(msg) {
      PG.hooks.end(msg);
      setTimeout(() => { RACE = null; if (lobby.joined()) lobby.show(); }, 1700);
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
  function showRide(on, cup) {
    rideBtn.classList.toggle('on', !!on);
    rideBtn.textContent = cup ? 'Back to the cup' : 'Ride again';
    const menuBtn = $('rMenu'); if (menuBtn) menuBtn.hidden = !!on;
  }
  rideBtn.addEventListener('click', () => {
    const M = RACE && RACE.match;
    RACE = null; showRide(false);
    quitRace();
    PG.toTitle();
    if (M && M.race && lobby.match && lobby.match()) { const back = lobby.match().back; lobby.leave(); if (back) back(); return; }
    if (lobby.joined()) lobby.show();
  });
  /* Menu in a race ridden together: out of the race, back to the lobby, the room kept */
  const quit = $('zQuit'), quit0 = quit && quit.onclick;
  if (quit) quit.onclick = () => { if (!RACE) { if (quit0) quit0(); return; } RACE = null; quitRace(); PG.toTitle(); if (lobby.joined()) lobby.show(); };

  window.__peloton = Object.assign(window.__peloton || {}, {
    done(sum) {
      if (!RACE) return;
      if (NET.round) LEFT.add(NET.round.r);   // finished: never taken up again
      const W = PG.W, sp = RACE.spec;
      showRide(true, RACE.match && RACE.match.race);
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

  /* ---------- the lobby ---------- */
  const lobby = LB.make({
    game: GAME, title: 'Peloton', thing: 'rider', play: 'Ride', max: MAX_ROOM,
    settings: SETTINGS, groups: teamsOf, pick: true, nameGroups: false, needReady: true, theme: THEME,
    inviteText: 'Ride Peloton with me: the same race, each of us on our own phone.',
    front: { into: frontBox, label: 'Ride online', small: 'with friends, each on your own phone', theme: THEME, extras: [
      { label: 'Ride alone', small: 'the tour, or one stage', act: () => { alone = !alone; menu.hidden = !alone; }, pressed: () => alone },
      { label: 'Cups', small: 'enter or make one', act: () => { if (CUP) CUP.list(); } }] },
    status: () => {
      const on = TT && TT.peers().some((p) => !p.me && p.st && p.st.rd);
      if (NET.round) return { line: 'a race is on', play: 'Racing', playLine: 'a race is on', busy: 'A race is on' };
      if (on) return { line: 'a race is on', playLine: 'a race is on: the next one includes you', busy: 'A race is on: the next one includes you' };
      return null;
    },
    onPlay: (c) => ride(c),
    onPhase: (p) => { if (p === 'front') { RACE = null; showRide(false); } },
    onChange: () => { if (opened && lobby.name() !== PG.S.name) { PG.save('name', lobby.name().slice(0, 16)); const i = $('oName'); if (i) i.value = PG.S.name; } }
  });

  /* a cup: its page for entering, for the day and for watching, opened by Cups or by ?cup=<name> */
  const COURSES = E.TOUR.map((k) => [k, E.STAGES[k].name + ' · ' + E.STAGES[k].type.toLowerCase()]);
  const MINUTES = { flat: [6, 5], hills: [8, 6], city: [6, 4], mountain: [7, 5] };   // keel's stages as raced, full and short
  const CUP = window.GameCup ? window.GameCup.make({ game: GAME, title: 'Peloton', lobby, theme: THEME, size: 1, sizes: [1],
    race: { courses: COURSES, lengths: [['full', 'full stage'], ['short', 'short stage']], field: RACE_FIELD, minutes: (course, length) => (MINUTES[course] || [8, 6])[length === 'short' ? 1 : 0] },
    onClose: () => { PG.toTitle(); } }) : null;
  window.PelotonSite.lobby = lobby; window.PelotonSite.cup = CUP;

  /* Keep this ride stands only where Peloton's law names its board, its word PLACED ('board: PLACED, lowest first, best per
     player'), which is David's to choose: until then the plug would refuse the line, and the page said 'Kept' either way */
  try { if (window.beachGame && window.beachGame.law) window.beachGame.law().then((L) => { if (L && L.board && String(L.board.word || '').toUpperCase() === 'PLACED') window.__pelotonBoard = true; }, () => {}); } catch (e) { /* no plug */ }
})();
