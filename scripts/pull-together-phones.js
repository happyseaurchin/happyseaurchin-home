/* OWN PHONES — Octopus and Carry played across phones, an arm or an ant a phone (lane octopus-carry.1, 19 Dec 2026, at
 * David's word to weft: 'put these games up online. Make sure they're plugged in properly with multiplayer and
 * scalability'; the decision spine:game-universe 1.8, GO from David ('a speculative exploration to evaluate the work
 * needed to enable this inter-plug gaming environment'), keel ('Carry first … Octopus is the harder build and the truer
 * test of feel: a grip that lands late loses the clam') and weft ('its build moves each phone's own arm ahead of the
 * host and leaves only the other arms late'); and David on 6 Dec 2026: 'The multiplayer is also for each entity, or
 * different teams as colonies or octopus'). Inlined by scripts/build-pull-together.mjs after keel's scripts and the
 * game's many-body world (window.OCTO_MANY, scripts/octopus-many.js; window.CARRY_MANY, scripts/carry-many.js); keel's
 * one-screen game stands as built, and this reads only what his page offers (window.__octo, window.__ants).
 *
 * THE WAY IN is the site's lobby, three phases, online, invite, play (games/lobby.js), as Tank's and Warlock's: Play
 * online on the front, keel's one-screen set-up folded behind One screen beside it; in the lobby, who is here grouped
 * by the octopus or colony they share, the crew cycling One octopus (eight arms each, a second octopus past eight), Two
 * octopuses (side against side, a tap moving you across) or An octopus each (up to four; past four, sharing), the same
 * for colonies; Octopus's other arms (follow your lead, hunt too, hang limp), Carry's rival colony and its scent shown
 * or hidden; Invite, Code, Join (twelve a game, the next opened beside it) and Play are the lobby's.
 *
 * THE ROUND (ways:game-plug 2.21): whoever presses Play hosts; everyone here is seated by the lobby's groups, each
 * group one octopus or one colony, a person number each in seat order; the host's phone steps the one world sixty times
 * a second and sends what moves to every phone joined directly (STATE, unordered: Octopus twenty times a second, Carry
 * twelve), the things themselves when one is eaten, born or taken home, and Carry's scent four times a second as what
 * rose (EVENTS, ordered). Every other phone sends its own stick (STATE, the newest winning, again every fifth of a
 * second) and its Grip, Bite and Call (EVENTS), and draws the host's world a tenth of a second behind; its own arm's tip
 * and its own ant are drawn ahead of the host, from its own stick, so what it steers answers at once, and a grip goes to
 * the host with where its phone saw the tip, which the host honours within eight units. A phone that arrives while a
 * round is on is handed it and watches, and is in the next round. Afterwards every phone shows what each octopus or
 * colony and each hand did, from the host's count; a round may be kept on the board at its stop where the law's line
 * fits it (an octopus's arms; one colony together), by any of its players under their own name.
 *
 * AS FOOTBALL'S, at David's yes the same day ('Could you look at the football interface about how the multiplayer is set
 * up and potentially apply those to both … so that the users have an easier job of joining, of sharing and joining'):
 * THE FIRST SCREEN is Tank's and Warlock's, the lobby's steps, Play online and One screen, keel's one-screen set-up (how
 * many at this screen, the other arms or the rival, Go, the Board and How to play) folded behind One screen. It stood
 * unfolded under Play online for an afternoon (#1091, ways:game-plug 2.113's 'as Football, Delve and Riposte do'), until
 * David, looking at it on his phone: 'why it looks more complicated than the others. I think we tucked the multiplayer
 * option into the game options so the player isn't faced with that decision … Check against others like tank'. A FRIEND
 * WHO ARRIVES DURING A ROUND takes a free place there and then, as Delve's hero (2.215):
 * an arm nobody holds on the octopus with fewest players, or one of the colony's own ants, the one nearest its nest; a
 * player who left takes their own place back; only where no place is free do they watch. The host keeps the round's
 * seat changes as a log (who took which arm or ant, who left), tells every phone each change as it happens and hands
 * the whole log to a phone that arrives, so every copy agrees on whose arm or ant is whose; and every two seconds it
 * tells a phone in the lobby and not in the round that one is on, whose Play then reads Join them.
 *
 * A CUP (games/cup.js, ?cup=<name>; at David's 'go ahead with the cups now', 19 Dec 2026, as Football's and Riposte's
 * are): Cups, beside One screen on the front, lists the game's cups and makes one (the cup's page, list() and make();
 * two a side unless its maker chooses one to four). In a cup's match room the lobby seats its two registered teams as
 * the two sides and everyone else watches; the round is two octopuses or two colonies, side against side, a team each
 * (Carry with no rival colony), for the cup's match length; a registered player arriving late takes a free arm or ant
 * of their own team, anyone else watches; at the bell the host's phone writes the side with more points to the cup,
 * and a draw is played again. Its tickets, a cup's and an entry's, are the cup's own (games/ticket.js). */
(function () {
  'use strict';
  const GAME = window.__octo ? 'octopus' : window.__ants ? 'carry' : '';
  const LB = window.GameLobby, NET = GAME === 'octopus' ? window.OCTO_MANY : GAME === 'carry' ? window.CARRY_MANY : null;
  if (!GAME || !LB || !NET) return;
  const OCT = GAME === 'octopus';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const room = () => window.beachRoom || null;
  const STEP = 1 / 60, DELAY = 0.1, MAX_ROOM = 12;
  /* keel's people's colours, as each page of his draws them */
  const COLORS = OCT ? ['#ffd23f', '#3ee0cf', '#a98bff', '#a5e85a', '#5aa9ff', '#ff6fd8', '#f4f4f4', '#4be38a'] : ['#ffcf7a', '#79e3d6', '#ff8a7a', '#b9a3ff', '#b6e36b', '#7ab8ff'];
  const W = OCT
    ? { title: 'Octopus', body: 'octopus', bodies: 'octopuses', Body: 'Octopus', thing: 'arm', things: 'arms', per: 8 }
    : { title: 'Carry', body: 'colony', bodies: 'colonies', Body: 'Colony', thing: 'ant', things: 'ants', per: 99 };
  const T = (i) => NET.TEAMS[i] || NET.TEAMS[0];
  const defName = (team) => T(team).name + (OCT ? ' octopus' : '');

  /* ---------- the page's own pieces, made here so keel's markup stands as built ---------- */
  const css = document.createElement('style');
  css.textContent = [
    '#phCv{position:fixed;inset:0;width:100%;height:100%;display:none;z-index:6;background:#0b1220;touch-action:none}',
    '#phHud{position:fixed;top:0;left:0;right:0;height:50px;display:none;align-items:center;gap:10px;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));z-index:10;pointer-events:none}',
    '#phHud.on{display:flex}',
    '#phHudL,#phHudR{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
    '#phHudL{flex:1 1 auto}#phHudR{flex:none;font-weight:600}',
    '#phBar{flex:0 1 110px;height:8px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}',
    '#phBar i{display:block;height:100%;width:100%;background:#7fd88f;transition:width .2s}',
    '#phDock{position:fixed;inset:0;pointer-events:none;z-index:8}',
    '#phDock .zone>small{left:auto;right:12px}',   /* the site\'s drawer handle stands on the left edge */
    '#phDock .phBtns{display:flex;flex-direction:column;gap:8px;flex:1 1 auto;max-width:150px;align-self:stretch;justify-content:center}',
    '#phToast{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%);font-family:"Josefin Sans",Inter,sans-serif;font-weight:600;font-size:36px;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;z-index:12;text-shadow:0 2px 10px rgba(0,0,0,.7);max-width:92vw}',
    '#phToast.on{opacity:1}',
    '#phToast small{display:block;font-family:Inter,system-ui,sans-serif;font-weight:500;font-size:16px;margin-top:8px}',
    '.tb tr.me td{color:var(--gold)}',
    '#phOne[hidden]{display:none}',
    '#phCam{display:none}#phHud.on #phCam.on{display:grid}'
  ].join('\n');
  document.head.appendChild(css);
  const home = $('#home');
  if (!home) return;

  /* keel's one-screen set-up, folded behind One screen on the front as Tank's is: his settings, his Go, the Board and How
     to play, untouched; a link to the board (?track) or to a number at the screen (?people) opens it */
  const one = document.createElement('div'); one.id = 'phOne';
  while (home.firstChild) one.appendChild(home.firstChild);
  home.appendChild(one);
  let oneOpen = !!(QS.get('track') || QS.get('people'));
  one.hidden = !oneOpen;

  const res = document.createElement('div');
  res.id = 'phRes'; res.className = 'panel off'; res.setAttribute('role', 'dialog'); res.setAttribute('aria-label', 'How it went');
  res.innerHTML = '<div class="sheetHead"><h2 id="phResHead">How it went</h2><button class="x" id="phResX" aria-label="Back to the game’s players">×</button></div>'
    + '<p class="lede" id="phResLine"></p><table class="tb" id="phResBodies"></table>'
    + '<h3 class="disp" style="font-size:20px;margin:14px 0 0">Each of you</h3><table class="tb" id="phResHands"></table>'
    + '<p class="note" id="phResNote"></p><div id="phKeep"></div>'
    + '<div class="row"><button class="btn main wide" id="phAgain">Again</button><button class="btn" id="phBack">Players</button></div>';
  const cv = document.createElement('canvas'); cv.id = 'phCv'; cv.setAttribute('aria-label', OCT ? 'The seabed, as the host’s phone holds it' : 'The forest floor, as the host’s phone holds it');
  const hud = document.createElement('div'); hud.id = 'phHud';
  hud.innerHTML = '<span id="phHudL"></span><div id="phBar" aria-hidden="true"><i></i></div><span id="phHudR"></span>'
    + (OCT ? '' : '<button id="phCam" class="hb" aria-label="Whole ground or follow me" title="Whole ground or follow me">◎</button>')
    + '<button id="phStop" class="hb" aria-label="Leave the round">×</button>';
  const dock = document.createElement('div'); dock.id = 'phDock';
  const toast = document.createElement('div'); toast.id = 'phToast'; toast.setAttribute('aria-live', 'polite');
  [res, cv, hud, dock, toast].forEach((el) => document.body.appendChild(el));
  const ctx = cv.getContext('2d');

  const KEEL = ['home', 'results', 'boardSheet'], MINE = ['phRes'];
  function showPanel(id) {
    if (id && id !== 'phRes') cv.style.display = 'none';
    KEEL.concat(MINE).forEach((p) => { const el = $('#' + p); if (el) el.classList.toggle('off', p !== id); });
    const t = $('#title'); if (t) t.style.display = id === 'home' ? '' : 'none';
  }
  function toLobby(word) { showPanel(null); cv.style.display = 'none'; lobby.show(); if (word) lobby.float(word, 4500); }
  function flash(html, ms) { toast.innerHTML = html || ''; toast.classList.toggle('on', !!html); if (ms) { clearTimeout(flash.t); flash.t = setTimeout(() => flash(''), ms); } }

  /* ---------- who plays with whom: the lobby's groups, each one octopus or one colony ---------- */
  function groupsOf(players, s) {
    const ps = players.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)), P = ps.length;
    const n = Math.max(1, Math.min(NET.maxBodies, s.crew === 'one' ? Math.ceil(P / W.per) : s.crew === 'two' ? Math.min(2, P) : P));
    const at = {};
    ps.forEach((p, i) => { at[p.id] = s.crew === 'one' ? Math.min(n - 1, Math.floor(i / W.per)) : i % n; });
    if (s.crew === 'two') ps.forEach((p) => { const k = p.pick == null ? -1 : +p.pick; if (k >= 0 && k < n) at[p.id] = k; });
    if (OCT) {   // eight arms an octopus: a ninth on one moves to the next with room
      for (let j = 0; j < n; j++) {
        const over = ps.filter((p) => at[p.id] === j).slice(W.per);
        over.forEach((p) => { const k = [...Array(n).keys()].find((i) => ps.filter((q) => at[q.id] === i).length < W.per); if (k != null) at[p.id] = k; });
      }
    }
    const names = s.names || {};
    return Array.from({ length: n }, (_, i) => ({ key: String(i), team: i, ids: ps.filter((p) => at[p.id] === i).map((p) => p.id), color: T(i).ink, name: names[String(i)] || defName(i) }));
  }
  const crewNote = (v) => OCT
    ? (v === 'one' ? 'all of you arms of one octopus, eight at most; past eight, a second octopus.' : v === 'two' ? 'two octopuses on one seabed, side against side, each eating what its arms bring in.' : 'an octopus each, up to four, the other seven arms following your lead; past four, you share.')
    : (v === 'one' ? 'all of you ants of one colony, carrying home together.' : v === 'two' ? 'two colonies, side against side, each carrying to its own nest.' : 'a colony each, up to four; past four, you share.');
  const SETTINGS = [
    { id: 'crew', label: W.Body + (OCT ? 'es' : 'ies').replace(/^ies$/, ''), choices: OCT ? [['one', 'One octopus'], ['two', 'Two octopuses'], ['each', 'An octopus each']] : [['one', 'One colony'], ['two', 'Two colonies'], ['each', 'A colony each']], def: 'one', note: crewNote }
  ].concat(OCT
    ? [{ id: 'spare', label: 'The other arms', choices: [['follow', 'Follow your lead'], ['help', 'Hunt too'], ['limp', 'Hang limp']], def: 'follow', note: (v) => v === 'follow' ? 'the arms nobody holds walk the way your arms last reached, and keep still when nobody leads.' : v === 'help' ? 'the arms nobody holds walk to the nearest food and grab what comes in reach: easy.' : 'the arms nobody holds do nothing: the walking is yours, so take turns to reach, grip and haul.' }]
    : [{ id: 'rival', label: 'A rival colony', choices: [['on', 'A rival colony'], ['off', 'No rival']], def: 'on', note: (v) => v === 'on' ? 'grey ants with a nest of their own, pulling the other way.' : 'no grey rivals: the ground is yours.' },
      { id: 'scent', label: 'Scent on the ground', choices: [['show', 'Scent shown'], ['hide', 'Scent hidden']], def: 'show', hidden: true, note: (v) => v === 'show' ? 'each colony’s trails drawn on the ground in its colour, calls white, no-entry red.' : 'the ground plain: the ants still follow their scent.' }]);
  SETTINGS[0].label = OCT ? 'Octopuses' : 'Colonies';

  /* ---------- the round's state, and what the lobby is told of it ---------- */
  const NETS = { pending: null, seen: null };
  let RD = null, camWhole = false;
  const roundOn = () => !!(RD && !RD.done);
  const seenOn = () => !!(NETS.seen && Date.now() - NETS.seen.at < 2500);
  const home0 = $('#title p') ? $('#title p').textContent : '';
  const lobby = LB.make({
    game: GAME, title: W.title, thing: W.thing, play: 'Play', max: MAX_ROOM,
    settings: SETTINGS, groups: groupsOf, pick: (s) => s.crew === 'two', nameGroups: true, needReady: true,
    inviteText: OCT ? 'Play Octopus with me: each of us an arm of one octopus, on our own phones.' : 'Play Carry with me: each of us an ant of one colony, on our own phones.',
    front: { into: home, label: 'Play online', small: OCT ? 'an arm each, on your own phones' : 'an ant each, on your own phones', extras: [{ label: 'One screen', small: 'pass this phone round', act: () => { oneOpen = !oneOpen; one.hidden = !oneOpen; }, pressed: () => oneOpen },
      { label: 'Cups', small: 'enter or make one', act: () => { if (CUP) CUP.list(); } }] },
    status: () => {
      if (seenOn() && !roundOn()) return { line: 'a round is on', play: 'Join them', playLine: OCT ? 'take a free arm now' : 'take an ant now' };
      return null;
    },
    onPlay: (c) => {
      if (seenOn() && !roundOn()) { const h = room(); if (h) h.send('watch', { n: NETS.seen.n }, { to: NETS.seen.from }); lobby.float('Joining the round'); return; }
      startRound(c);
    },
    onPhase: (p) => { if (p === 'invite') showPanel(null); if (p === 'front') { endLocal(true); leavePlay(); showPanel('home'); } }
  });
  /* a cup (games/cup.js): its page for registering, for the day and for watching, opened by Cups or by ?cup=<name> */
  const CUP = window.GameCup ? window.GameCup.make({ game: GAME, title: W.title, lobby, size: 2, sizes: [1, 2, 3, 4], onClose: () => { if (!roundOn()) showPanel('home'); } }) : null;
  const meId = () => lobby.me();

  /* ---------- a start: whoever presses Play hosts ---------- */
  function startRound(c) {
    const h = room(); if (!h || !lobby.joined()) return;
    const M = lobby.match && lobby.match(), all = (c && c.groups) || lobby.groups() || [];
    /* a cup's match: its two teams in side order, a body each, whoever else is here watching */
    const groups = M ? [0, 1].map((side) => all.find((g) => g.side === side) || { side, team: side, name: side ? 'Away' : 'Home', ids: [] }) : all.filter((g) => g.ids.length);
    if (!groups.some((g) => g.ids.length)) return;
    const s = (c && c.settings) || lobby.settings(), names = {};
    ((c && c.players) || lobby.players()).forEach((p) => { names[p.id] = p.name; });
    let p = 0;
    const bodies = groups.slice(0, NET.maxBodies).map((g) => ({ team: g.team, name: g.name, members: g.ids.slice(0, W.per).map((id) => ({ id, name: names[id] || lobby.nameOf(id), p: p++ })) }));
    const opt = OCT ? { spare: s.spare || 'follow', limit: 120 } : { rival: s.rival !== 'off', scent: s.scent !== 'hide', limit: 150 };
    if (M) { opt.limit = Math.max(60, Math.min(600, Math.round((+M.len || 3) * 60))); if (!OCT) opt.rival = false; }
    const seed = (Math.random() * 2 ** 31) >>> 0, n = Date.now() * 10 + Math.floor(Math.random() * 10);
    NETS.pending = { n, world: makeWorld(opt, seed, bodies, false) };
    h.start({ in: 3000, body: Object.assign({ pt: 1, game: GAME, n, opt, seed, bodies }, M ? { cup: String(M.code || '') } : {}) });
  }
  const specOf = (bodies) => bodies.map((bd) => ({ team: bd.team, people: bd.members.map((m) => m.p) }));
  function makeWorld(opt, seed, bodies, isView) {
    const spec = specOf(bodies);
    if (OCT) return isView ? NET.view(opt, seed, spec) : new NET.World(opt, seed, spec);
    return isView ? NET.view(opt, seed, spec) : NET.make(opt, seed, spec);
  }

  /* ---------- the round ---------- */
  const VW = () => innerWidth, VH = () => innerHeight;
  let DPR = 1;
  const F = { x: 0, y: 0, s: 100 };
  let dockRect = [];
  function onStart(x) {
    const b = x && x.body;
    if (!b || !b.pt || b.game !== GAME || !meId()) return;
    if (RD && !RD.done) {   // a start crossing one in its countdown goes to the lower id's; a round under way stands
      if (RD.phase === 'count' && String(x.from) < String(RD.host)) endLocal(true); else return;
    }
    begin(b, x.from, x.at, 'count');
  }
  /* ph: 'count' (a start), 'watch' (arrived mid-round, no place free) or 'join' (arrived mid-round and seated: late.you) */
  function begin(b, from, at, ph, late) {
    const me = meId();
    let mine = -1, p = null;
    b.bodies.forEach((bd, j) => { const m = bd.members.find((x) => x.id === me); if (m) { mine = j; p = m.p; } });
    if (late && late.you) { mine = late.you.j; p = late.you.p; }
    RD = { n: b.n, host: from, isHost: from === me, b, mine, p, at, phase: ph === 'join' ? 'play' : ph, done: false, snaps: [], offs: [], offset: null, view: null, world: null, acc: 0, steps: 0, last: performance.now() / 1000,
      stick: [0, 0], grip: false, sentStick: null, stickSeq: 0, stickAt: 0, seq: {}, inRound: new Set(), rosterSent: -1, rosterAt: 0, own: null, ownOff: [0, 0], scent: null, scentIn: null, askedKey: 0, askedRoster: 0,
      seats: [], who: {}, onAt: 0 };
    b.bodies.forEach((bd, j) => bd.members.forEach((m) => { RD.who[m.id] = { p: m.p, j, name: m.name }; }));
    if (RD.mine >= 0 && OCT) {
      const n = b.bodies[RD.mine].members.findIndex((x) => x.id === me);
      RD.armQ = late && late.you ? late.you.at % 8 : NET.ORDER[Math.max(0, n)];
      const r = -Math.PI / 2 + RD.armQ * Math.PI * 2 / 8; RD.stick = [Math.cos(r) * 0.35, Math.sin(r) * 0.35];
    }
    if (RD.isHost) {
      RD.world = NETS.pending && NETS.pending.n === b.n ? NETS.pending.world : makeWorld(b.opt, b.seed, b.bodies, false);
      b.bodies.forEach((bd) => bd.members.forEach((m) => RD.inRound.add(m.id)));
      if (!OCT && b.opt.scent) RD.scent = NET.scentOut(RD.world);
      if (OCT && RD.mine >= 0) RD.world.control(RD.p, RD.stick, false);
    } else {
      RD.view = makeWorld(b.opt, b.seed, b.bodies, true);
      if (!OCT && b.opt.scent) RD.scentIn = NET.scentIn(RD.view);
      ((late && late.seats) || []).forEach((e) => { takeSeat(RD.view, e); whoSeat(e); });
    }
    NETS.seen = null;
    lobby.phase('play');
    enterPlay();
    if (ph === 'watch') { flash('Watching<small>A round was on as you arrived, and no place is free: you’re in the next one</small>', 4000); return; }
    if (ph === 'join') { flash('You’re in<small>' + esc(heldWords()) + '</small>', 3200); return; }
    const tick = () => {
      if (!RD || RD.done || RD.n !== b.n) return;
      const left = RD.at - Date.now();
      if (left > 0) { flash(String(Math.ceil(left / 1000)) + '<small>' + esc(heldWords()) + '</small>'); setTimeout(tick, Math.min(250, left)); return; }
      flash(OCT ? 'Reach · Grip · Haul' : 'Go', OCT ? 1200 : 600); RD.phase = 'play'; RD.last = performance.now() / 1000;
    };
    tick();
  }
  function bodyName(j) { const bd = RD && RD.b.bodies[j]; return bd ? (bd.name || defName(bd.team)) : defName(j); }
  function heldWords() {
    if (!RD) return '';
    if (RD.mine < 0) return RD.phase === 'watch' ? 'You’re watching this round, and in the next one' : 'You watch this one.';
    const k = livePlayers(RD.mine);
    if (OCT) return bodyName(RD.mine) + ' · your arm is ringed in your colour' + (k > 1 ? ', ' + k + ' of you on its arms' : ', the other seven ' + ({ follow: 'following your lead', help: 'hunting too', limp: 'hanging limp' }[RD.b.opt.spare] || 'following'));
    return bodyName(RD.mine) + ' · your ant is ringed in your colour' + (k > 1 ? ', ' + k + ' of you in this colony' : '');
  }
  function enterPlay() {
    showPanel(null);
    cv.style.display = 'block'; hud.classList.add('on');
    const cam = $('#phCam'); if (cam) cam.classList.toggle('on', RD && RD.mine >= 0);
    layout();
  }
  function leavePlay(keepField) {
    if (!keepField) cv.style.display = 'none';
    hud.classList.remove('on'); dock.innerHTML = ''; flash('');
  }
  function layout() {
    DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(VW() * DPR); cv.height = Math.round(VH() * DPR);
    const top = 50, bottom = 6, vw = VW(), vh = VH();
    if (vh >= vw * 1.05) {
      const S = Math.floor(Math.min(vw - 8, (vh - top) * 0.6));
      F.x = (vw - S) / 2; F.y = top; F.s = S;
      dockRect = [{ x: 4, y: top + S + 6, w: vw - 8, h: vh - top - S - 6 - bottom }];
    } else {
      const S = Math.floor(Math.min(vh - top - 6, vw * 0.56));
      F.x = (vw - S) / 2; F.y = top + Math.max(0, (vh - top - 6 - S) / 2); F.s = S;
      dockRect = [{ x: 4, y: top, w: F.x - 8, h: vh - top - bottom }, { x: F.x + S + 4, y: top, w: vw - F.x - S - 8, h: vh - top - bottom }];
    }
    buildDock();
  }
  addEventListener('resize', () => { if (RD && !RD.done) layout(); });

  /* ---------- this phone's own controls, in a box of its colour: keel's stick and Grip, or stick, Bite and Call ---------- */
  function zone(box, label, col) {
    const z = document.createElement('div'); z.className = 'zone'; z.style.setProperty('--c', col);
    Object.assign(z.style, { left: box.x + 3 + 'px', top: box.y + 3 + 'px', width: box.w - 6 + 'px', height: box.h - 6 + 'px', padding: '16px 8px 8px' });
    z.innerHTML = '<small>' + esc(label) + '</small>';
    dock.appendChild(z);
    return z;
  }
  /* Octopus's stick is a map of the arm's reach (keel's): where you touch is where the tip goes, and it stays where you
     leave it. Carry's walks the ant and comes back to the middle when let go. */
  function stickEl(pad, col) {
    const stick = document.createElement('div');
    Object.assign(stick.style, { width: pad + 'px', height: pad + 'px', borderRadius: '50%', border: '2px dashed ' + col, position: 'relative', flex: 'none', touchAction: 'none', background: OCT ? 'radial-gradient(circle, rgba(255,140,110,.35) 0 9%, transparent 10%)' : 'none' });
    const knob = document.createElement('i');
    Object.assign(knob.style, { position: 'absolute', left: '50%', top: '50%', width: pad * 0.3 + 'px', height: pad * 0.3 + 'px', margin: -pad * 0.15 + 'px 0 0 ' + -pad * 0.15 + 'px', borderRadius: '50%', background: col, opacity: '.9', pointerEvents: 'none' });
    stick.appendChild(knob);
    let pid = null;
    const place = () => { const r = pad / 2; knob.style.transform = 'translate(' + (RD ? RD.stick[0] : 0) * r * 0.85 + 'px,' + (RD ? RD.stick[1] : 0) * r * 0.85 + 'px)'; };
    const move = (e) => {
      const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), R0 = r.width / 2 * 0.85, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / R0);
      setStick([dx / d * m, dy / d * m]); place();
    };
    stick.addEventListener('pointerdown', (e) => { e.preventDefault(); try { stick.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } pid = e.pointerId; move(e); });
    stick.addEventListener('pointermove', (e) => { if (e.pointerId === pid) move(e); });
    const up = (e) => { if (e.pointerId !== pid) return; pid = null; if (!OCT) { setStick([0, 0]); place(); } };
    stick.addEventListener('pointerup', up); stick.addEventListener('pointercancel', up); stick.addEventListener('lostpointercapture', up);
    stickEl.place = place; place();
    return stick;
  }
  function keyEl(label, w, h, down, upFn) {
    const k = document.createElement('button'); k.className = 'key txt'; k.textContent = label;
    Object.assign(k.style, { width: Math.round(w) + 'px', height: Math.round(h) + 'px', fontSize: Math.round(Math.max(14, Math.min(22, Math.min(w, h) * 0.28))) + 'px', flex: 'none' });
    const downs = new Set();
    k.addEventListener('pointerdown', (e) => { e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } const was = downs.size; downs.add(e.pointerId); k.classList.add('on'); if (!was) down(); });
    const off = (e) => { if (!downs.delete(e.pointerId)) return; if (!downs.size) { k.classList.remove('on'); if (upFn) upFn(); } };
    k.addEventListener('pointerup', off); k.addEventListener('pointercancel', off); k.addEventListener('lostpointercapture', off);
    k.addEventListener('contextmenu', (e) => e.preventDefault());
    return k;
  }
  let biteKey = null;
  function buildDock() {
    dock.innerHTML = ''; biteKey = null;
    if (!RD || RD.mine < 0) return;
    const col = COLORS[RD.p % COLORS.length], who = lobby.name() || 'You';
    if (dockRect.length === 2) {
      const [Lb, Rb] = dockRect, za = zone(Lb, OCT ? 'Reach' : 'Walk', col), zb = zone(Rb, OCT ? 'Grip' : who, col);
      za.appendChild(stickEl(Math.max(90, Math.min(Lb.w - 18, Lb.h - 40, 250)), col));
      if (OCT) zb.appendChild(keyEl('Grip', Math.max(80, Math.min(Rb.w - 24, 200)), Math.max(80, Math.min(Rb.h - 40, 200)), () => setGrip(true), () => setGrip(false)));
      else carryKeys(zb, Math.max(80, Math.min(Rb.w - 24, 180)), Math.max(56, Math.min(90, (Rb.h - 60) / 2)));
      return;
    }
    const b = dockRect[0], z = zone(b, who + ' · ' + bodyName(RD.mine), col);
    const pad = Math.max(64, Math.min(b.h - 26, b.w * 0.55, 240));
    Object.assign(z.style, { flexDirection: 'row', gap: '12px' });
    z.appendChild(stickEl(pad, col));
    if (OCT) z.appendChild(keyEl('Grip', Math.max(56, Math.min(b.w - pad - 32, 170)), Math.max(56, Math.min(b.h - 30, pad)), () => setGrip(true), () => setGrip(false)));
    else carryKeys(z, Math.max(56, Math.min(b.w - pad - 32, 150)), Math.max(48, Math.min(90, (b.h - 40) / 2)));
  }
  function carryKeys(z, w, h) {
    const col = document.createElement('div'); col.className = 'phBtns';
    biteKey = keyEl('Bite', w, h, () => doBite());
    col.appendChild(biteKey);
    col.appendChild(keyEl('Call', w, h, () => doCall()));
    z.appendChild(col);
  }

  /* ---------- this phone's moves: to the host (or, hosting, straight in) ---------- */
  const hostPeer = () => { const h = room(); return h && RD ? h.peers().find((x) => x.id === RD.host) : null; };
  function setStick(s) {
    if (!RD || RD.done || RD.mine < 0) return;
    RD.stick = [Math.round(s[0] * 100) / 100, Math.round(s[1] * 100) / 100];
    if (RD.isHost) { hostControl(RD.p, { s: RD.stick }); return; }
    sendStick(false);
  }
  function sendStick(again) {
    const now = performance.now();
    if (!again && now - RD.stickAt < 33) { clearTimeout(sendStick.t); sendStick.t = setTimeout(() => { if (RD && !RD.done) sendStick(true); }, 34); return; }
    const h = room(), p = hostPeer();
    if (!h || !p || !p.direct) return;   // a move goes direct or not at all: over the wire it would land seconds late
    RD.stickAt = now; RD.stickSeq++;
    h.send('st', { n: RD.n, s: RD.stick, q: RD.stickSeq }, { to: RD.host, reliable: false });
  }
  function ownRel() {   // where this phone draws its own arm's tip, from the middle of its octopus
    return RD && RD.own && RD.own.rel ? [Math.round(RD.own.rel[0] * 100) / 100, Math.round(RD.own.rel[1] * 100) / 100] : null;
  }
  function setGrip(on) {
    if (!RD || RD.done || RD.mine < 0 || !OCT || RD.grip === on) return;
    RD.grip = on;
    if (RD.isHost) { hostControl(RD.p, { s: RD.stick, g: on ? 1 : 0 }); return; }
    const h = room(), p = hostPeer();
    if (h && p && p.direct) h.send('gp', { n: RD.n, g: on ? 1 : 0, s: RD.stick, at: on ? ownRel() : null }, { to: RD.host });
  }
  function doBite() {
    if (!RD || RD.done || RD.mine < 0 || OCT || RD.phase !== 'play') return;
    if (RD.isHost) { hostControl(RD.p, { bite: 1 }); return; }
    const h = room(), p = hostPeer();
    if (h && p && p.direct) h.send('bt', { n: RD.n, s: RD.stick }, { to: RD.host });
  }
  function doCall() {
    if (!RD || RD.done || RD.mine < 0 || OCT || RD.phase !== 'play') return;
    if (RD.isHost) { hostControl(RD.p, { call: 1 }); return; }
    const h = room(), p = hostPeer();
    if (h && p && p.direct) h.send('cl', { n: RD.n }, { to: RD.host });
  }
  /* desk keys: W A S D or the arrows steer, space grips or bites, C calls */
  const held = new Set();
  function keyStick() {
    if (!RD || RD.done || RD.mine < 0) return;
    const x = (held.has('d') || held.has('arrowright') ? 1 : 0) - (held.has('a') || held.has('arrowleft') ? 1 : 0), y = (held.has('s') || held.has('arrowdown') ? 1 : 0) - (held.has('w') || held.has('arrowup') ? 1 : 0), m = Math.hypot(x, y);
    setStick(m ? [x / m * 0.95, y / m * 0.95] : (OCT ? [RD.stick[0] * 0.2, RD.stick[1] * 0.2] : [0, 0]));
    if (stickEl.place) stickEl.place();
  }
  const typing = (e) => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); };
  addEventListener('keydown', (e) => {
    if (!RD || RD.done || RD.mine < 0 || typing(e)) return;
    const k = String(e.key).toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { e.preventDefault(); if (!held.has(k)) { held.add(k); keyStick(); } }
    else if (k === ' ') { e.preventDefault(); if (e.repeat) return; if (OCT) setGrip(true); else doBite(); }
    else if (k === 'c' && !OCT && !e.repeat) doCall();
  });
  addEventListener('keyup', (e) => { const k = String(e.key).toLowerCase(); if (held.delete(k)) keyStick(); if (k === ' ' && OCT && RD) setGrip(false); });

  /* ---------- the host: the one world, everyone's moves, its count ---------- */
  function hostControl(p, c) {
    if (!RD || !RD.isHost || RD.done || p == null) return;
    const w = RD.world;
    if (OCT) {
      const arm = w.armOf(p); if (!arm) return;
      w.control(p, c.s || arm.ctl, c.g == null ? arm.want : !!c.g, c.g ? c.at : null);
      return;
    }
    const pp = w.people[p]; if (!pp) return;
    if (c.s) pp.stick = [Math.max(-1, Math.min(1, +c.s[0] || 0)), Math.max(-1, Math.min(1, +c.s[1] || 0))];
    if (RD.phase !== 'play') return;
    if (c.bite) w.bite(p);
    if (c.call) w.call(p);
  }
  function personOf(id) { const w = RD && RD.who[id]; return w ? w.p : null; }
  /* a seat change, laid on a world (the host's) or a copy (every other phone's) alike: take (a person on an arm, or on an
     ant, as e.at says) or free (a person gone, their arm or ant the body's own again) */
  function takeSeat(w, e) {
    if (!w || !e) return;
    if (OCT) {
      if (e.t === 'take') { w.arms.forEach((a) => { if (a.person === e.p && a.i !== e.at) a.person = -1; }); const arm = w.arms[e.at]; if (arm) { arm.person = e.p; arm.gone = false; } }
      else { const arm = w.arms.find((a) => a.person === e.p); if (arm) { arm.gone = true; arm.want = false; } }
      return;
    }
    if (e.t === 'take') {
      const ant = w.ants[e.at]; if (!ant) return;
      let pp = w.people[e.p];
      if (pp && pp.ant && pp.ant !== ant && pp.ant.person === e.p) pp.ant.person = -1;
      if (!pp) { pp = { ant, colony: e.j, stick: [0, 0], delivered: 0, pts: 0, calls: 0, answered: 0, carry: 0, helpers: 0, lastCall: -9 }; w.people[e.p] = pp; }
      pp.ant = ant; pp.colony = e.j; pp.gone = false; pp.stick = [0, 0]; ant.person = e.p;
      return;
    }
    const pp = w.people[e.p];
    if (pp) { pp.gone = true; pp.stick = [0, 0]; if (pp.ant && pp.ant.person === e.p) pp.ant.person = -1; }
  }
  /* the host: a change made, kept in the log and told to every phone in the round but the one it concerns */
  function seatChange(e, but) {
    RD.seats.push(e);
    const h = room(); if (!h) return;
    directIn().forEach((p) => { if (p.id !== but) h.send('seat', { n: RD.n, e }, { to: p.id }); });
  }
  const livePlayers = (j) => Object.keys(RD.who).filter((id) => RD.who[id].j === j && !RD.who[id].gone).length;
  /* a free place for a phone arriving: Octopus, an arm nobody has held, on the octopus with fewest players; Carry, one
     of the colony's own ants carrying nothing, nearest its nest, in the colony with fewest players */
  function freePlace(only) {
    const w = RD.world, order = RD.b.bodies.map((bd, j) => j).filter((j) => only == null || j === only).sort((a, b) => livePlayers(a) - livePlayers(b));
    for (const j of order) {
      if (OCT) {
        const b = w.bodies[j], q = NET.ORDER.find((k) => b.arms[k].person < 0);
        if (q != null) return { j, at: b.arms[q].i };
        continue;
      }
      const nest = w.colonies[j].nest;
      let best = -1, bd = Infinity;
      w.ants.forEach((a, i) => { if (a.col !== j || a.person >= 0 || a.hold) return; const d = Math.hypot(a.x - nest.x, a.y - nest.y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) return { j, at: best };
    }
    return null;
  }
  /* seat a phone that arrives, or comes back, during a round: its own place back, else a free one; null to watch */
  function hostSeat(pid) {
    const w = RD.world, had = RD.who[pid];
    let e = null;
    if (had && !had.gone) {   // still seated (asked twice): its seat as it stands
      const at = OCT ? (w.armOf(had.p) || {}).i : w.ants.indexOf((w.people[had.p] || {}).ant);
      return at == null || at < 0 ? null : { p: had.p, j: had.j, at };
    }
    if (had && had.gone) {
      if (OCT) { const arm = w.arms.find((a) => a.person === had.p); if (arm) e = { t: 'take', id: pid, name: had.name, p: had.p, j: had.j, at: arm.i }; }
      else {
        const pp = w.people[had.p], old = pp && pp.ant;
        const at = old && old.person < 0 && !old.hold && old.col === had.j ? w.ants.indexOf(old) : (() => { const f = freePlace(had.j); return f ? f.at : -1; })();
        if (at >= 0) e = { t: 'take', id: pid, name: had.name, p: had.p, j: had.j, at };
      }
    } else {
      let only = null;
      if (RD.b.cup) {   // a cup's match: a registered player takes a place in their own team's body; anyone else watches
        const g = (lobby.groups() || []).find((x) => x.ids.indexOf(pid) >= 0);
        if (!g || g.side == null || !RD.b.bodies[g.side]) return null;
        only = g.side;
      }
      const f = freePlace(only); if (!f) return null;
      const used = Object.keys(RD.who).map((id) => RD.who[id].p), p = OCT ? Math.max(-1, ...used) + 1 : w.people.length;
      e = { t: 'take', id: pid, name: lobby.nameOf(pid) || 'someone', p, j: f.j, at: f.at };
    }
    if (!e) return null;
    if (OCT) { const arm = w.arms[e.at]; if (arm) { const r = arm.root; arm.ctl = [Math.cos(r) * 0.35, Math.sin(r) * 0.35]; arm.want = false; } }
    else { const ant = w.ants[e.at]; if (ant && ant.hold) w.release(ant); if (ant) { ant.mode = 'search'; ant.called = null; } }
    takeSeat(w, e);
    RD.who[pid] = { p: e.p, j: e.j, name: e.name };
    seatChange(e, pid);
    return { p: e.p, j: e.j, at: e.at };
  }
  function hostHeard(m) {
    if (!RD || !RD.isHost || RD.done || !m.body || (m.body.n && m.body.n !== RD.n)) return;
    const p = personOf(m.from); if (p == null) return;
    const b = m.body;
    if (m.kind === 'st') { const q = +b.q || 0; if (q && RD.seq[m.from] && q <= RD.seq[m.from]) return; RD.seq[m.from] = q; hostControl(p, { s: b.s }); return; }
    if (m.kind === 'gp') { hostControl(p, { s: b.s, g: b.g ? 1 : 0, at: b.at }); return; }
    if (m.kind === 'bt') { if (b.s) hostControl(p, { s: b.s }); hostControl(p, { bite: 1 }); return; }
    if (m.kind === 'cl') { hostControl(p, { call: 1 }); return; }
  }
  /* a player gone hands their arm to the octopus's own (it follows, hunts or hangs as the others nobody holds), or their
     ant to the colony, which forages on with it */
  function hostBye(id) {
    if (!RD || !RD.isHost || RD.done) return;
    const p = personOf(id), w = RD.world;
    if (p != null && !RD.who[id].gone) {
      if (!OCT && w.people[p] && w.people[p].ant.hold) w.release(w.people[p].ant);
      const e = { t: 'free', id, p };
      takeSeat(w, e); RD.who[id].gone = true;
      seatChange(e, id);
    }
    RD.inRound.delete(id);
  }
  /* a phone that arrives, or asks, while a round is on is handed the round to watch, with the food and the scent */
  function hostLate(pid) {
    if (!RD || !RD.isHost || RD.done || !pid) return;
    const h = room(); if (!h) return;
    const you = hostSeat(pid);
    h.send('late', { b: RD.b, seats: RD.seats, you }, { to: pid });
    RD.inRound.add(pid);
    h.send('ir', NET === window.OCTO_MANY ? RD.world.roster() : NET.roster(RD.world), { to: pid });
    if (RD.scent) sendKey(pid);
  }
  function sendKey(pid) {
    const h = room(); if (!h || !RD || !RD.scent) return;
    const k = RD.scent.key();
    k.parts.forEach((d, n) => h.send('sk', { n: RD.n, q: k.q, n_: n, of: k.parts.length, d }, { to: pid }));
  }
  const directIn = () => { const h = room(); return h ? h.peers().filter((p) => p.direct && RD.inRound.has(p.id)) : []; };
  function hostTick(now) {
    RD.acc += Math.min(0.1, Math.max(0, now - RD.last)); RD.last = now;
    let n = 0;
    while (RD.acc >= STEP && n < 8) { RD.acc -= STEP; n++; hostStep(); if (!RD || RD.done) return; }
    if (RD.acc > 0.1) RD.acc = 0.1;
  }
  function hostStep() {
    const w = RD.world, h = room();
    w.step(STEP);
    if (!OCT) NET.touched(w);
    RD.steps++;
    if (!h) return;
    const peers = directIn();
    if (RD.steps % NET.snapEvery === 0 && peers.length) {   // to the phones joined directly, never over the beach's wire
      const snap = Object.assign({ n: RD.n }, OCT ? w.snap() : NET.snap(w));
      peers.forEach((p) => h.send('ws', snap, { to: p.id, reliable: false }));
    }
    const rv = w.rosterV, t = w.t;
    if (rv !== RD.rosterSent && t - RD.rosterAt >= 0.25) {
      RD.rosterSent = rv; RD.rosterAt = t;
      const ro = Object.assign({ n: RD.n }, OCT ? w.roster() : NET.roster(w));
      peers.forEach((p) => h.send('ir', ro, { to: p.id }));
    }
    if (RD.scent && RD.steps % 15 === 0) {
      const d = Object.assign({ n: RD.n }, RD.scent.tick());
      peers.forEach((p) => h.send('sd', d, { to: p.id }));
    }
    if (w.over && !RD.ending) { RD.ending = true; RD.endT = w.limit; setTimeout(() => hostFinish(''), 1300); }
    if (w.t - RD.onAt >= 2) {   // a phone here and not in the round is told one is on, so its Play reads Join them
      RD.onAt = w.t;
      h.peers().forEach((p) => { if (p.direct && !RD.inRound.has(p.id)) h.send('on', { n: RD.n }, { to: p.id, reliable: false }); });
    }
  }
  function hostFinish(why) {
    if (!RD || !RD.isHost || RD.done) return;
    const w = RD.world, tEnd = RD.endT != null ? RD.endT : w.t;   // the round's length is at the bell, or where it stopped
    const out = { n: RD.n, why, t: Math.round(tEnd), steps: Math.max(1, Math.round(tEnd * 60)), end: RD.endT != null ? 'e' : 's', opt: RD.b.opt,
      bodies: RD.b.bodies.map((bd, j) => ({ team: bd.team, name: bd.name || defName(bd.team), members: Object.keys(RD.who).filter((id) => RD.who[id].j === j).map((id) => ({ id, name: RD.who[id].name, p: RD.who[id].p })).sort((a, b) => a.p - b.p) })),
      outcome: OCT ? w.outcome() : NET.outcome(w) };
    const h = room(); if (h) h.send('end', out);
    const M = RD.b.cup && lobby.match && lobby.match();
    if (M && !why) {
      const o = out.outcome || {}, sc = OCT ? [0, 1].map((j) => ((o.bodies || []).find((b) => b.j === j) || {}).score || 0)
        : [0, 1].map((j) => ((o.colonies || []).find((c) => c.id === j && !c.ai) || {}).food || 0);
      if (sc[0] !== sc[1]) lobby.matchResult(sc[0] > sc[1] ? 0 : 1, Math.max(sc[0], sc[1]) + '–' + Math.min(sc[0], sc[1]) + ' points');
      else lobby.matchDrawn();
    }
    showEnd(out);
  }

  /* ---------- every other phone: the snapshots, drawn a tenth of a second behind the host's clock ---------- */
  function clientSnap(s, from) {
    if (!s) return;
    if (!RD || RD.done) { NETS.seen = { from, n: s.n, at: Date.now() }; return; }   // a round on in this game, not this phone's
    if (RD.isHost || s.n !== RD.n || !RD.view) return;
    const arrive = performance.now() / 1000, off = arrive - s.t;
    s._at = arrive;
    RD.offs.push(off); if (RD.offs.length > 90) RD.offs.shift();
    RD.offset = Math.min.apply(null, RD.offs);
    const at = RD.snaps.findIndex((x) => x.t >= s.t);
    if (at >= 0 && RD.snaps[at].t === s.t) return;
    if (at < 0) RD.snaps.push(s); else RD.snaps.splice(at, 0, s);
    while (RD.snaps.length > 2 && RD.snaps[1].t < s.t - 2) RD.snaps.shift();
    RD.lastHeard = arrive;
    if (RD.phase === 'count') RD.phase = 'play';
    /* a snapshot that names food this phone has not been sent: ask again, once a second at most */
    if (s.v != null && (RD.view._rv == null || RD.view._rv < s.v) && arrive - (RD.askedRoster || 0) > 1.5 && RD.snaps.length > 6) { RD.askedRoster = arrive; const h = room(); if (h) h.send('ir?', { n: RD.n }, { to: RD.host }); }
  }
  function clientView(now) {
    if (!RD.snaps.length || RD.offset == null) return false;
    const rt = now - RD.offset - DELAY;
    let a = RD.snaps[0], b = a;
    for (let i = 0; i < RD.snaps.length; i++) { if (RD.snaps[i].t <= rt) { a = RD.snaps[i]; b = RD.snaps[i + 1] || a; } }
    if (rt < RD.snaps[0].t) { a = b = RD.snaps[0]; }
    NET.setView(RD.view, a, b, Math.max(a.t, Math.min(rt, b.t + 0.25)));
    return true;
  }
  /* how far ahead of the host this phone draws what it steers: the delay it draws at, and the round trip to the host */
  function lead() {
    const p = hostPeer(), ping = p && p.ping && (p.ping.direct || p.ping.relayed);
    return Math.max(0.05, Math.min(0.3, DELAY + (ping ? ping / 1000 : 0.1)));
  }
  /* this phone's own arm or ant, drawn ahead of the host from its own stick (weft at spine:game-universe 1.8) */
  function predictOwn(w, now) {
    if (!RD || RD.mine < 0 || RD.isHost || !RD.snaps.length) { if (RD) RD.own = null; return; }
    const newest = RD.snaps[RD.snaps.length - 1], dt = Math.min(0.35, lead() + Math.max(0, now - (newest._at || now)));
    if (OCT) {
      const arm = w.armOf(RD.p); if (!arm) { RD.own = null; return; }
      const b = w.bodies[arm.body];
      /* held, as the host has it: the tip is where the host holds it */
      if (arm.grip) { RD.own = { tip: null, ctl: RD.stick, rel: [arm.tip[0] - b.x, arm.tip[1] - b.y] }; return; }
      /* gripped here and not yet heard there: the tip stays where it was gripped, which the host is told */
      if (RD.grip && RD.own && RD.own.rel) { RD.own = { tip: [b.x + RD.own.rel[0], b.y + RD.own.rel[1]], ctl: RD.stick, rel: RD.own.rel }; return; }
      /* free: from where the host's tip is drawn, swim towards this phone's stick at keel's 38 units a second, for as long
         as this phone draws behind the host and its stick takes to reach it, within the arm's reach */
      const want = [RD.stick[0] * NET.L, RD.stick[1] * NET.L];
      let rx = arm.tip[0] - b.x, ry = arm.tip[1] - b.y;
      const dx = want[0] - rx, dy = want[1] - ry, d = Math.hypot(dx, dy), sp = 38 * dt;
      if (d > sp) { rx += dx / d * sp; ry += dy / d * sp; } else { rx = want[0]; ry = want[1]; }
      const rd = Math.hypot(rx, ry); if (rd > NET.L) { rx = rx / rd * NET.L; ry = ry / rd * NET.L; }
      RD.own = { tip: [b.x + rx, b.y + ry], ctl: RD.stick, rel: [rx, ry] };
      return;
    }
    const pp = w.people[RD.p]; if (!pp) { RD.own = null; return; }
    const ant = pp.ant, m = Math.hypot(RD.stick[0], RD.stick[1]);
    let ox = 0, oy = 0;
    if (!ant.hold && m > 0.15) { const v = 12 * 1.1 * Math.min(1, m), a = Math.atan2(RD.stick[1], RD.stick[0]); ox = Math.cos(a) * v * dt; oy = Math.sin(a) * v * dt; ant.a = a; }
    RD.ownOff = [RD.ownOff[0] + (ox - RD.ownOff[0]) * 0.25, RD.ownOff[1] + (oy - RD.ownOff[1]) * 0.25];
    ant.x = Math.max(0.6, Math.min(w.S - 0.6, ant.x + RD.ownOff[0])); ant.y = Math.max(0.6, Math.min(w.S - 0.6, ant.y + RD.ownOff[1]));
  }
  function clientEnd(from, out) {
    if (!RD || RD.isHost || RD.done || from !== RD.host || !out || out.n !== RD.n) return;
    showEnd(out);
  }
  function clientLate(from, body) {   // handed a round under way: a place in it, or a seat to watch from
    if (!body || !body.b || body.b.game !== GAME || (RD && !RD.done)) return;
    begin(body.b, from, Date.now(), body.you ? 'join' : 'watch', body);
  }
  function clientSeat(from, body) {
    if (!RD || RD.isHost || RD.done || from !== RD.host || !body || body.n !== RD.n || !body.e) return;
    RD.seats.push(body.e);
    takeSeat(RD.view, body.e); whoSeat(body.e);
  }
  function whoSeat(e) { if (!RD || !e || !e.id) return; if (e.t === 'take') RD.who[e.id] = { p: e.p, j: e.j, name: e.name }; else if (RD.who[e.id]) RD.who[e.id].gone = true; }
  function clientRoster(from, ro) { if (RD && !RD.isHost && RD.view && from === RD.host && ro && (!ro.n || ro.n === RD.n)) NET.applyRoster(RD.view, ro); }
  function clientScent(from, d) {
    if (!RD || RD.isHost || !RD.scentIn || from !== RD.host || !d || d.n !== RD.n) return;
    if (!RD.scentIn.delta(d)) {
      const now = performance.now() / 1000;
      if (now - RD.askedKey > 2) { RD.askedKey = now; const h = room(); if (h) h.send('sk?', { n: RD.n }, { to: RD.host }); }
    }
  }
  function clientKey(from, k) { if (RD && !RD.isHost && RD.scentIn && from === RD.host && k && k.n === RD.n) RD.scentIn.key({ q: k.q, n: k.n_, of: k.of, d: k.d }); }
  function heard(m) {
    if (!m || !m.kind) return;
    const k = m.kind;
    if (k === 'st' || k === 'gp' || k === 'bt' || k === 'cl') { hostHeard(m); return; }
    if (k === 'ws') { clientSnap(m.body, m.from); return; }
    if (k === 'ir') { clientRoster(m.from, m.body); return; }
    if (k === 'sd') { clientScent(m.from, m.body); return; }
    if (k === 'sk') { clientKey(m.from, m.body); return; }
    if (k === 'ir?') { if (RD && RD.isHost && !RD.done) { const h = room(); if (h) h.send('ir', Object.assign({ n: RD.n }, OCT ? RD.world.roster() : NET.roster(RD.world)), { to: m.from }); } return; }
    if (k === 'sk?') { if (RD && RD.isHost && !RD.done && RD.scent) sendKey(m.from); return; }
    if (k === 'end') { if (NETS.seen && m.body && m.body.n === NETS.seen.n) { NETS.seen = null; lobby.draw(); } clientEnd(m.from, m.body); return; }
    if (k === 'bye') { hostBye(m.from); return; }
    if (k === 'late') { clientLate(m.from, m.body); return; }
    if (k === 'seat') { clientSeat(m.from, m.body); return; }
    if (k === 'on') { if ((!RD || RD.done) && m.body) { const was = seenOn(); NETS.seen = { from: m.from, n: m.body.n, at: Date.now() }; if (!was) lobby.draw(); } return; }
    if (k === 'watch') { hostLate(m.from); return; }
  }
  function heardGone(p) {
    if (!RD || RD.done) return;
    if (RD.isHost) { hostBye(p.id); return; }
    if (p.id === RD.host) { endLocal(false); toLobby('The host’s phone left, so that round ended.'); }
  }
  let wired = false;
  function wire() {
    const h = room(); if (!h || wired) return;
    wired = true;
    h.on('message', heard);
    h.on('start', onStart);
    h.on('gone', heardGone);
    h.on('direct', (p) => { if (p && p.direct && RD && RD.isHost && !RD.done && !RD.inRound.has(p.id)) hostLate(p.id); });
  }
  wire();
  if (!wired) { let tries = 0; const t = setInterval(() => { wire(); if (wired || ++tries > 40) clearInterval(t); }, 250); }

  /* ---------- the loop ---------- */
  function frame() {
    requestAnimationFrame(frame);
    if (!RD || RD.done) return;
    const now = performance.now() / 1000;
    if (RD.isHost && RD.phase === 'play') hostTick(now);
    if (!RD || RD.done) return;
    if (!RD.isHost && RD.mine >= 0 && RD.phase === 'play' && now * 1000 - RD.stickAt > 200) sendStick(true);   // the stick again, now and then: a lost one is carried by the next
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, VW(), VH());
    const w = RD.isHost ? RD.world : (clientView(now) ? RD.view : null);
    if (w) {
      if (!RD.isHost) predictOwn(w, now);
      drawField(w);
      const hd = OCT ? w.hud(RD.mine >= 0 ? RD.p : null) : NET.hud(w, RD.mine >= 0 ? RD.p : null);
      $('#phHudL').textContent = hd.left; $('#phHudR').textContent = RD.mine < 0 ? 'Watching' : hd.right;
      const bar = $('#phBar i'); bar.style.width = (100 * Math.max(0, Math.min(1, hd.bar))) + '%';
      bar.style.background = hd.bar > 0.5 ? '#7fd88f' : hd.bar > 0.25 ? '#ffcf7a' : '#ff6a5a';
      if (biteKey && !OCT) { const pp = w.people[RD.p]; biteKey.textContent = pp && pp.ant.hold ? 'Let go' : 'Bite'; }
    } else {
      $('#phHudL').textContent = RD.phase === 'count' ? 'Get ready' : 'Waiting for the host’s ' + (OCT ? 'seabed' : 'ground') + '…';
      if (!RD.isHost && RD.phase !== 'count' && RD.lastHeard == null && Date.now() - RD.at > 8000) { endLocal(false); toLobby('Nothing reached this phone from the host’s: the two may not be joined directly. Try again, or both on one network.'); }
    }
  }
  function drawField(w) {
    ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.s, F.s); ctx.clip();
    const me = RD.mine >= 0 ? RD.p : null;
    if (OCT) {
      const arm = me == null ? null : w.armOf(me), b = arm ? w.bodies[arm.body] : w.bodies[0];
      const viewW = 66, x0 = Math.max(0, Math.min(w.S - viewW, b.x - viewW / 2)), y0 = Math.max(0, Math.min(w.S - viewW, b.y - viewW / 2));
      w.draw(ctx, F.x, F.y, F.s / viewW, { x0, y0 }, COLORS, me, RD.isHost ? null : RD.own);
      ctx.restore();
      const m = Math.min(92, F.s * 0.25);
      w.minimap(ctx, F.x + F.s - m - 8, F.y + 8, m, arm ? arm.body : -1);
      return;
    }
    const S = w.S, follow = me != null && !camWhole;
    let viewW = S, x0 = 0, y0 = 0;
    if (follow) { viewW = Math.min(S, 52); const a = w.people[me].ant; x0 = Math.max(0, Math.min(S - viewW, a.x - viewW / 2)); y0 = Math.max(0, Math.min(S - viewW, a.y - viewW / 2)); }
    const cols = w.people.map((pp, i) => (pp && pp.gone ? 'rgba(0,0,0,0)' : COLORS[i % COLORS.length]));   // a colour for every person; a departed one's ring unseen
    w.draw(ctx, F.x, F.y, F.s / viewW, { x0, y0 }, !!RD.b.opt.scent, cols);
    ctx.restore();
    if (follow) { const m = Math.min(96, F.s * 0.26); NET.minimap(w, ctx, F.x + F.s - m - 8, F.y + 8, m, me, COLORS); }
  }
  requestAnimationFrame(frame);
  function endLocal(quietly) {
    if (!RD) return;
    if (RD.grip) setGrip(false);
    if (!RD.done && !RD.isHost && !quietly) { const h = room(); if (h && RD.host) h.send('bye', { n: RD.n }, { to: RD.host }); }
    RD.done = true; RD.phase = 'over';
    leavePlay();
  }
  $('#phStop').addEventListener('click', () => {
    if (!RD || RD.done) return;
    if (RD.isHost) { if (RD.phase === 'count' || RD.world.t < 2) { const h = room(); if (h) h.send('end', { n: RD.n, why: 'stopped', short: true }); endLocal(true); toLobby(); return; } hostFinish('stopped'); return; }
    endLocal(false); toLobby(RD.mine < 0 ? '' : 'You left the round; the others play on.');
  });
  const cam = $('#phCam'); if (cam) cam.addEventListener('click', () => { camWhole = !camWhole; });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !RD || RD.done) return;
    if (RD.isHost) hostFinish('hidden'); else if (OCT && RD.grip) setGrip(false);
  });

  /* ---------- afterwards: every octopus or colony and every hand, from the host's count ---------- */
  const count = (k, one1, many) => k + ' ' + (k === 1 ? one1 : many);
  function showEnd(out) {
    if (!RD || (RD.done && RD.shown)) return;
    const wasMine = RD.mine, myP = RD.p;
    if (RD.grip) RD.grip = false;
    RD.done = true; RD.phase = 'over'; RD.shown = true;
    leavePlay(!out.short);
    if (out.short) { toLobby('The host stopped that round at its start.'); return; }
    const o = out.outcome || {}, bodies = out.bodies || [], nm = (j) => (bodies[j] && bodies[j].name) || defName(j);
    const who = {}; bodies.forEach((bd, j) => (bd.members || []).forEach((m) => { who[m.p] = { name: m.name, id: m.id, body: j }; }));
    let head = out.why === 'stopped' ? 'Stopped' : out.why === 'hidden' ? 'The host’s phone went to sleep' : '';
    let bt = '', ht = '';
    if (OCT) {
      const bs = (o.bodies || []).slice().sort((a, b) => b.score - a.score), best = bs[0];
      if (!head) head = bs.length > 1 ? (best && bs[1] && best.score === bs[1].score ? 'A draw at ' + best.score : nm(best.j) + ' ate most') : (best ? best.score + ' points' : 'How it went');
      const n = Object.keys(who).length;
      $('#phResLine').textContent = out.t + ' s on the seabed: ' + (n === 1 ? 'you, an arm' : n + ' of you, an arm each') + ' of ' + (bodies.length === 1 ? 'one octopus' : bodies.length + ' octopuses') + '. The arms nobody held ' + ({ follow: 'followed your lead', help: 'hunted too', limp: 'hung limp' }[out.opt && out.opt.spare] || 'followed') + '.';
      bt = '<tr><th>Octopus</th><th>Points</th><th>Shells</th><th>Crabs</th><th>Clams</th></tr>' + bs.map((b) => '<tr' + (b.j === wasMine ? ' class="me"' : '') + '><td><i style="background:' + T(b.team).ink + '"></i>' + esc(nm(b.j)) + '</td><td>' + b.score + '</td><td>' + b.eaten[0] + '</td><td>' + b.eaten[1] + '</td><td>' + b.eaten[2] + '</td></tr>').join('');
      ht = '<tr><th>Who</th><th>Ate</th><th>Points</th><th>Grips</th><th>Holding</th><th>Hauled</th></tr>' + (o.arms || []).slice().sort((a, b) => a.body - b.body || b.pts - a.pts).map((a) => { const x = who[a.person] || { name: 'someone' }; return '<tr' + (a.person === myP && wasMine >= 0 ? ' class="me"' : '') + '><td><i style="background:' + COLORS[a.person % COLORS.length] + '"></i>' + esc(x.name) + '<small>' + esc(nm(a.body)) + '</small></td><td>' + a.brought + '</td><td>' + a.pts + '</td><td>' + a.grips + '</td><td>' + a.gripT + ' s</td><td>' + a.hauled + '</td></tr>'; }).join('');
      if (o.spare && o.spare.n) ht += '<tr><td><i style="background:#9aa6b2"></i>The other ' + o.spare.n + ' arms</td><td>' + o.spare.brought + '</td><td>' + o.spare.pts + '</td><td></td><td></td><td></td></tr>';
      $('#phResNote').textContent = 'Ate: things your arm was holding when they reached its octopus’s mouth. Hauled: how many body lengths your arm pulled its octopus while holding the seabed.';
    } else {
      const cs = (o.colonies || []).slice().sort((a, b) => b.food - a.food), best = cs[0], mine = (o.colonies || [])[wasMine];
      if (!head) head = cs.filter((c) => !c.ai).length > 1 || cs.some((c) => c.ai) ? (best ? (best.ai ? 'The rivals brought home most' : best.name + ' brought home most') : 'How it went') : (mine ? mine.food + ' points home' : 'How it went');
      const n = Object.keys(who).length, k = (o.colonies || []).filter((c) => !c.ai).length, rival = (o.colonies || []).some((c) => c.ai);
      $('#phResLine').textContent = out.t + ' s on the forest floor: ' + (k === 1 ? (n === 1 ? 'you, an ant of ' : n + ' of you, an ant each of ') + nm(0) + (rival ? ', the grey rival colony beside you' : '') : n + ' of you in ' + k + ' colonies' + (rival ? ', the grey rival colony beside you' : '')) + '.';
      bt = '<tr><th>Colony</th><th>Points</th><th>Loads</th></tr>' + cs.map((c) => '<tr' + (c.id === wasMine ? ' class="me"' : '') + '><td><i style="background:' + (c.ai ? '#6f93b8' : T(c.team).ink) + '"></i>' + esc(c.ai ? 'Rival' : nm(c.id)) + '</td><td>' + c.food + '</td><td>' + c.items + '</td></tr>').join('');
      ht = '<tr><th>Who</th><th>Home</th><th>Points</th><th>Carrying</th><th>Calls</th><th>Came</th><th>Helped</th></tr>' + (o.people || []).filter((x) => who[x.p]).slice().sort((a, b) => a.colony - b.colony || b.pts - a.pts).map((x) => '<tr' + (x.p === myP && wasMine >= 0 ? ' class="me"' : '') + '><td><i style="background:' + COLORS[x.p % COLORS.length] + '"></i>' + esc(who[x.p].name) + '<small>' + esc(nm(x.colony)) + '</small></td><td>' + x.delivered + '</td><td>' + x.pts + '</td><td>' + x.carry + ' s</td><td>' + x.calls + '</td><td>' + x.answered + '</td><td>' + x.helpers + '</td></tr>').join('');
      $('#phResNote').textContent = 'Came: nestmates who answered your call and took hold of what you held. Helped: nestmates carrying with you when it reached home.';
    }
    $('#phResHead').textContent = head;
    $('#phResBodies').innerHTML = bt; $('#phResHands').innerHTML = ht;
    /* the board: this phone's own octopus or colony, where the law's line fits it */
    const keep = $('#phKeep'); keep.innerHTML = '';
    const B = window.__beach;
    if (wasMine >= 0 && B && B.keepFor) {
      const r = roundFor(out, wasMine);
      if (r) B.keepFor(keep, r, { name: lobby.name() });
      else if (!OCT) keep.innerHTML = '<div class="keepB"><p class="note">Colonies against each other are a contest among you, so they keep no line on the board; one colony together does.</p></div>';
    }
    showPanel('phRes');
  }
  /* this phone's octopus or colony as the law's proof reads a round (function:<game> 5) */
  function roundFor(out, j) {
    const o = out.outcome || {}, bd = (out.bodies || [])[j]; if (!bd) return null;
    const people = (bd.members || []).length, stop = people === 1 ? '2' : '1', steps = out.steps, end = out.end || (out.why ? 's' : 'e');
    if (OCT) {
      const b = (o.bodies || [])[j]; if (!b || people > 8) return null;
      const spare = (out.opt && out.opt.spare) === 'help' ? 'h' : (out.opt && out.opt.spare) === 'limp' ? 'l' : 'f';
      return { stop, people, spare, steps, n: b.eaten.slice(), end, score: b.score };
    }
    if ((out.bodies || []).length !== 1 || people > 12) return null;
    const c = (o.colonies || [])[0]; if (!c) return null;
    const n = NET.KIND_LIST.map((kind) => (o.home && o.home['0:' + kind]) || 0);
    return { stop, people, mode: 't', rival: (out.opt && out.opt.rival) ? 'y' : 'n', steps, n, end, score: c.food };
  }
  $('#phAgain').addEventListener('click', () => { toLobby(); lobby.play(); });
  $('#phBack').addEventListener('click', () => { toLobby(); });
  $('#phResX').addEventListener('click', () => { toLobby(); });

  /* ---------- the way in: a link to the game (?with=, ?join=1) is the lobby's; ?play=phones goes online ---------- */
  if (QS.get('play') === 'phones' && !QS.get('with') && QS.get('join') !== '1') lobby.online();
  void home0;

  /* hooks a test reads */
  window.__phones = { get RD() { return RD; }, get NET() { return NETS; }, lobby, cup: CUP, startRound, setStick, setGrip, doBite, doCall, groupsOf, roundFor };
})();
