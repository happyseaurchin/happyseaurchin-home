/* OWN PHONES — Tank and Warlock played across phones, several bodies with a team on each (lane arcade-games.1,
 * 6 Dec 2026, at David's word: 'Party game on one phone is not ideal. Multiple players across different devices is the
 * main idea. And with both, different warlocks, different tanks with different teams of players'). Inlined by
 * scripts/build-shared-keys.mjs after keel's scripts and the many-body world (window.MANY, shared-keys-<game>-many.js);
 * keel's one-screen game stands as built, and this reads only what it already offers (window.__keys: G the game, K the
 * keys, set the settings).
 *
 * THE ROOM is the beach's room plug (button/room.js): the sheet joins pool:<game> (twelve a room, then :2 and on), or a
 * room for friends by its link (?with=<word>), and each phone says which team it is on, its pick. THE START: whoever
 * presses it hosts, as in Follower's Who leads?; the players joined directly are seated by their picks, each team one
 * body, and the body's keys are cut and dealt among its players by keel's own Keys.cut and Keys.share; starts that cross
 * go, on every page alike, to the lower id's. THE ROUND: the host's phone runs the one world (MANY.World) sixty steps a
 * second, each body steered by the keys its players hold; every other phone sends only its presses (the EVENTS channel,
 * ordered, so no press or release is lost) and draws the world from the host's snapshots (the STATE channel, unordered,
 * a lost one carried by the next), a tenth of a second behind on the host's clock. Each phone shows the field and its own
 * keys alone. Afterwards every phone shows what each team and each hand did, from the host's count. */
(function () {
  'use strict';
  const KX = window.__keys, M = window.MANY;
  if (!KX || !KX.G || !M || M.id !== KX.G.id) return;
  const G = KX.G, Keys = KX.K, GAME = G.id, set = KX.set, BODY = M.body;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const nameOk = (v) => String(v || '').replace(/[^a-z0-9_\s-]/gi, '').replace(/\s+/g, ' ').trim().slice(0, 32);
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* private mode */ } return null; };
  const room = () => window.beachRoom || null;
  const TAU = Math.PI * 2, STEP = 1 / 60, DELAY = 0.1, MAX_ROOM = 12;
  const COLORS = ['#ffcf7a', '#79e3d6', '#ff8a7a', '#b9a3ff', '#b6e36b', '#7ab8ff', '#ff9ed2', '#ffa45c', '#9cf0b0', '#d7b8ff', '#e8d29a', '#6fe0f0'];
  const keyCount = () => Keys.keysOf(G.tree(set.opt)).length;

  /* ---------- the page's own pieces: styles and sheets, made here so keel's markup stands as built ---------- */
  const css = document.createElement('style');
  css.textContent = [
    '.teams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '.tcard{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;align-items:center;text-align:left;padding:10px 12px;border-radius:14px;border:2px solid var(--line);background:var(--chip);min-height:64px}',
    '.tcard i{grid-row:1/3;width:22px;height:22px;border-radius:50%;display:block}',
    '.tcard b{font-weight:600;font-size:15px;line-height:1.2}',
    '.tcard span{color:var(--mute);font-size:12.5px;line-height:1.3;overflow-wrap:anywhere}',
    '.tcard[aria-pressed=true]{border-color:var(--gold);background:rgba(255,207,122,.12)}',
    '#phHere{display:block;margin-top:6px;font-size:14px}',
    '#phHere .bh-who,#phHere .bh-go,#phHere .bh-count{display:none}',
    '#phHere button{min-height:44px}',
    '#phCv{position:fixed;inset:0;width:100%;height:100%;display:none;z-index:6;background:#0b1220}',
    '#phHud{position:fixed;top:0;left:0;right:0;height:50px;display:none;align-items:center;gap:10px;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));z-index:10;pointer-events:none}',
    '#phHud.on{display:flex}',
    '#phHudL,#phHudR{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
    '#phHudL{flex:1 1 auto}#phHudR{flex:none;font-weight:600}',
    '#phBar{flex:0 1 110px;height:8px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}',
    '#phDock .zone>small{left:auto;right:12px}',
    '#phBar i{display:block;height:100%;width:100%;background:#7fd88f;transition:width .2s}',
    '#phDock{position:fixed;inset:0;pointer-events:none;z-index:8}',
    '#phToast{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%);font-family:"Josefin Sans",Inter,sans-serif;font-weight:600;font-size:36px;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;z-index:12;text-shadow:0 2px 10px rgba(0,0,0,.7);max-width:92vw}',
    '#phToast.on{opacity:1}',
    '#phToast small{display:block;font-family:Inter,system-ui,sans-serif;font-weight:500;font-size:16px;margin-top:8px}',
    '.tb td.me,.tb tr.me td{color:var(--gold)}'
  ].join('\n');
  document.head.appendChild(css);
  const home = $('#home');
  if (!home) return;
  const T = (i) => M.TEAMS[i] || M.TEAMS[0];
  const bodyName = (i) => T(i).name + ' ' + BODY;
  const entry = document.createElement('div');
  entry.className = 'grp'; entry.id = 'phGrp';
  entry.innerHTML = '<div class="row" style="margin-top:0"><button class="btn main wide" id="phGo">Own phones</button></div>'
    + '<p class="note">Each of you on your own phone, holding only your own keys: several ' + BODY + 's, a team on each. Or all round one screen, below.</p>';
  home.insertBefore(entry, home.firstChild);
  const sheet = document.createElement('div');
  sheet.id = 'phRoom'; sheet.className = 'panel off'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Own phones');
  sheet.innerHTML = '<div class="sheetHead"><h2>Own phones</h2><button class="x" id="phX" aria-label="Back">×</button></div>'
    + '<div class="grp"><h3>The game</h3><div class="seg" id="phModes"></div><p class="note" id="phModeNote"></p></div>'
    + '<div class="grp"><h3>Your team</h3><div class="teams" id="phTeams"></div><p class="note" id="phTeamNote"></p></div>'
    + '<div class="grp"><h3>The room</h3><p class="note" id="phWho" aria-live="polite" style="margin-top:0"></p><beach-here id="phHere"></beach-here></div>'
    + '<div class="row"><button class="btn main wide" id="phStart" disabled>Start</button></div>'
    + '<p class="note" id="phSaid" aria-live="polite"></p>';
  const res = document.createElement('div');
  res.id = 'phRes'; res.className = 'panel off'; res.setAttribute('role', 'dialog'); res.setAttribute('aria-label', 'How it went');
  res.innerHTML = '<div class="sheetHead"><h2 id="phResHead">How it went</h2><button class="x" id="phResX" aria-label="Back to the room">×</button></div>'
    + '<p class="lede" id="phResLine"></p><table class="tb" id="phResTeams"></table>'
    + '<h3 class="disp" style="font-size:20px;margin:14px 0 0">Who did what</h3><table class="tb" id="phResHands"></table>'
    + '<p class="note">Scored: what each hand’s keys brought down. Against: pressing a key while a teammate held its opposite.</p>'
    + '<div class="row"><button class="btn main" id="phAgain">Again</button><button class="btn" id="phToRoom">The room</button><button class="btn" id="phHome">Set up</button></div>';
  const cv = document.createElement('canvas'); cv.id = 'phCv'; cv.setAttribute('aria-label', 'The field, as the host’s phone holds it');
  const hud = document.createElement('div'); hud.id = 'phHud';
  hud.innerHTML = '<span id="phHudL"></span><div id="phBar" aria-hidden="true"><i></i></div><span id="phHudR"></span><button id="phStop" class="hb" aria-label="Leave the round">×</button>';
  const dock = document.createElement('div'); dock.id = 'phDock';
  const toast = document.createElement('div'); toast.id = 'phToast'; toast.setAttribute('aria-live', 'polite');
  [sheet, res, cv, hud, dock, toast].forEach((el) => document.body.appendChild(el));
  const ctx = cv.getContext('2d');

  /* ---------- panels ---------- */
  const KEEL = ['home', 'dealP', 'results'], MINE = ['phRoom', 'phRes'];
  function showPanel(id) {
    if (id && id !== 'phRes') cv.style.display = 'none';
    KEEL.concat(MINE).forEach((p) => { const el = $('#' + p); if (el) el.classList.toggle('off', p !== id); });
    $('#title').style.display = id === 'home' ? '' : 'none';
  }
  function say(t) { $('#phSaid').textContent = t || ''; }
  function flash(html, ms) { toast.innerHTML = html || ''; toast.classList.toggle('on', !!html); if (ms) { clearTimeout(flash.t); flash.t = setTimeout(() => flash(''), ms); } }

  /* ---------- the room ---------- */
  const NET = { joined: false, joining: false, wired: false, me: null, room: '', picks: {}, team: null, mode: store(GAME + '.phones.mode') || M.MODES[0][0], n: 0, pending: null };
  if (!M.MODES.some((m) => m[0] === NET.mode)) NET.mode = M.MODES[0][0];
  { const t = store(GAME + '.phones.team'); if (t != null && /^[0-3]$/.test(t)) NET.team = +t; }
  function myName() {
    let n = '';
    try { n = (window.beachGame && window.beachGame.name && window.beachGame.name()) || (window.beachVoice && window.beachVoice.name && window.beachVoice.name()) || ''; } catch (e) { n = ''; }
    return nameOk(n) || nameOk(store(GAME + '.name'));
  }
  function present() {   // everyone here, me first: { id, name, direct, team }
    const h = room(), out = [];
    if (NET.me) out.push({ id: NET.me.id, name: NET.me.name, direct: true, me: true, team: NET.team });
    if (h && NET.joined) h.peers().forEach((p) => { const pk = NET.picks[p.id]; out.push({ id: p.id, name: nameOk(p.name) || 'someone', direct: !!p.direct, team: pk ? pk.team : null, playing: pk && pk.playing }); });
    return out;
  }
  function fewest() {
    const c = [0, 0, 0, 0];
    present().forEach((x) => { if (!x.me && x.team != null) c[x.team]++; });
    let best = 0; for (let i = 1; i < M.maxTeams; i++) if (c[i] < c[best]) best = i;
    return best;
  }
  function announce(to) {
    const h = room(); if (!h || !NET.joined || NET.team == null) return;
    h.send('pick', { team: NET.team, playing: !!(RD && !RD.done && RD.mine >= 0) }, to ? { to } : {});
  }
  function wire() {
    const h = room(); if (!h || NET.wired) return;
    NET.wired = true;
    h.on('peer', (p) => { announce(p.id); drawRoom(); });
    h.on('direct', (p) => { if (p && p.direct) announce(p.id); drawRoom(); });
    h.on('ping', () => drawWho());
    h.on('host', () => drawRoom());
    h.on('gone', (p) => { delete NET.picks[p.id]; heardGone(p); drawRoom(); });
    h.on('message', heard);
    h.on('start', onStart);
  }
  function join() {
    const h = room();
    if (!h) { say('The room can’t be reached from here: the beach’s room plug did not load. One screen still plays.'); return; }
    if (NET.joined || NET.joining) return;
    wire();
    NET.joining = true; say('Joining the room…'); drawRoom();
    const name = myName();
    h.join(Object.assign({ max: MAX_ROOM }, name ? { name } : {})).then((r) => {
      NET.joining = false;
      if (!r || !r.ok) { say('Not in the room: ' + ((r && r.error) || 'the beach did not answer') + '.'); drawRoom(); return; }
      NET.joined = true; NET.me = { id: r.id, name: nameOk(r.name) || 'you' }; NET.room = r.room;
      if (NET.team == null) NET.team = fewest();
      announce(); say(''); drawRoom();
    }, () => { NET.joining = false; say('Not in the room: the beach did not answer.'); drawRoom(); });
  }
  function leave() {
    const h = room();
    if (h && NET.joined) { try { h.leave(); } catch (e) { /* gone already */ } }
    NET.joined = false; NET.joining = false; NET.me = null; NET.picks = {};
  }
  function heard(m) {
    if (!m || !m.kind) return;
    if (m.kind === 'pick') { if (m.body && /^[0-3]$/.test(String(m.body.team))) { NET.picks[m.from] = { team: +m.body.team, playing: !!m.body.playing }; drawRoom(); } return; }
    if (m.kind === 'kd') { hostKey(m.from, m.body); return; }
    if (m.kind === 'ws') { clientSnap(m.body); return; }
    if (m.kind === 'end') { clientEnd(m.from, m.body); return; }
    if (m.kind === 'bye') { hostBye(m.from, m.body); return; }
  }

  /* ---------- the room sheet ---------- */
  function openRoom() { showPanel('phRoom'); drawRoom(); join(); }
  function closeRoom() { leave(); showPanel('home'); }
  function drawRoom() {
    if (sheet.classList.contains('off') && !NET.joining) return;
    const modes = $('#phModes'); modes.innerHTML = '';
    for (const [id, label] of M.MODES) {
      const b = document.createElement('button'); b.textContent = label; b.setAttribute('aria-pressed', String(id === NET.mode));
      b.addEventListener('click', () => { NET.mode = id; store(GAME + '.phones.mode', id); drawRoom(); });
      modes.appendChild(b);
    }
    const md = M.MODES.find((m) => m[0] === NET.mode) || M.MODES[0];
    $('#phModeNote').textContent = md[2] + ' Whoever presses Start sets the game.';
    const here = present(), keys = keyCount(), box = $('#phTeams'); box.innerHTML = '';
    for (let i = 0; i < M.maxTeams; i++) {
      const on = here.filter((x) => x.team === i), b = document.createElement('button');
      b.className = 'tcard'; b.setAttribute('aria-pressed', String(NET.team === i));
      b.innerHTML = '<i style="background:' + T(i).ink + '"></i><b>' + esc(bodyName(i)) + '</b><span>' + (on.length ? on.map((x) => esc(x.me ? x.name + ' (you)' : x.name)).join(', ') : 'nobody yet') + '</span>';
      b.addEventListener('click', () => { NET.team = i; store(GAME + '.phones.team', String(i)); announce(); drawRoom(); });
      box.appendChild(b);
    }
    $('#phTeamNote').textContent = 'Tap a team. Each team drives one ' + BODY + ', its ' + keys + ' keys dealt out among its players, one bundle each; a team of one holds them all.';
    drawWho();
    const st = $('#phStart'), seated = seats();
    const bodies = new Set(seated.map((x) => x.team)).size;
    st.disabled = !NET.joined || !!(RD && !RD.done && RD.phase !== 'over');
    const plays = NET.mode === 'battle' && bodies < 2 ? 'waves' : NET.mode;
    st.textContent = NET.joined ? 'Start: ' + bodies + ' ' + BODY + (bodies === 1 ? '' : 's') + ', ' + seated.length + ' of you' + (plays !== NET.mode ? ', the waves' : '') : 'Start';
  }
  function drawWho() {
    const el = $('#phWho'); if (!el) return;
    if (!NET.joined) { el.textContent = NET.joining ? 'Joining the room…' : ''; return; }
    const h = room(), host = h && h.host && h.host();
    const list = present().map((x) => (x.me || x.direct ? '●' : '○') + ' ' + x.name + (x.me ? ' (you)' : '') + (x.playing ? ', playing' : x.direct || x.me ? '' : ', joining'));
    el.textContent = list.join(' · ') + '. In ' + String(NET.room).replace(/^pool:/, '') + (list.length === 1 ? ': others who open Own phones here join you.' : '.') + (host && host.me ? '' : '');
  }
  /* who a start seats: me and everyone joined directly, by their picks, not playing elsewhere */
  function seats() {
    if (!NET.joined || !NET.me) return [];
    return present().filter((x) => (x.me || x.direct) && x.team != null && !x.playing).map((x) => ({ id: x.id, name: x.name, team: x.team }));
  }

  /* ---------- a start: whoever presses it hosts, and deals each team's keys among its players ---------- */
  function startRound() {
    const h = room(); if (!h || !NET.joined) return;
    const players = seats(); if (!players.length) return;
    const teams = [...new Set(players.map((x) => x.team))].sort((a, b) => a - b);
    const mode = NET.mode === 'battle' && teams.length < 2 ? 'waves' : NET.mode;
    const seed = (Math.random() * 2 ** 31) >>> 0, rng = Keys.mulberry32((seed ^ 0x5eed5) >>> 0), opt = Object.assign({}, set.opt);
    const bodies = teams.map((team) => {
      const members = players.filter((x) => x.team === team), bundles = Keys.cut(G.tree(opt), members.length), owner = Keys.share(bundles, members.length, rng), keys = {};
      members.forEach((m) => { keys[m.id] = []; });
      bundles.forEach((b, i) => { keys[members[owner[i]].id].push(...Keys.keysOf(b)); });
      return { team, members: members.map((m) => ({ id: m.id, name: m.name })), keys };
    });
    const n = Date.now() * 10 + Math.floor(Math.random() * 10), world = new M.World(opt, seed, teams, mode);
    NET.pending = { n, world };
    h.start({ in: 3000, body: { sk: 1, game: GAME, n, mode: world.mode, opt, seed, bodies, init: world.init() } });
  }

  /* ---------- the round ---------- */
  let RD = null;
  const VW = () => innerWidth, VH = () => innerHeight;
  let DPR = 1;
  const A = { x: 0, y: 0, s: 100 };
  let dockRect = [];
  function onStart(x) {
    const b = x && x.body;
    if (!b || !b.sk || b.game !== GAME || !NET.me) return;
    if (RD && !RD.done) {   // a start crossing one in its countdown goes to the lower id's; a round under way stands
      if (RD.phase === 'count' && String(x.from) < String(RD.host)) endLocal(true); else return;
    }
    const mine = b.bodies.findIndex((bd) => bd.members.some((m) => m.id === NET.me.id));
    RD = { n: b.n, host: x.from, isHost: x.from === NET.me.id, b, mine, keys: mine >= 0 ? (b.bodies[mine].keys[NET.me.id] || []) : [], at: x.at, phase: 'count', done: false, snaps: [], offs: [], offset: null, view: null, world: null, acc: 0, steps: 0, press: {}, stats: {}, owner: {}, last: 0, down: new Map() };
    if (RD.isHost) {
      RD.world = NET.pending && NET.pending.n === b.n ? NET.pending.world : new M.World(b.opt, b.seed, b.bodies.map((bd) => bd.team), b.mode);
      b.bodies.forEach((bd, i) => {
        RD.owner[i] = {};
        bd.members.forEach((m) => { RD.stats[m.id] = { id: m.id, name: m.name, body: i, keys: (bd.keys[m.id] || []).slice(), presses: 0, held: 0, against: 0, pts: 0, iv: [], open: null }; (bd.keys[m.id] || []).forEach((k) => { RD.owner[i][k] = m.id; }); RD.press[m.id] = new Set(); });
      });
    } else RD.view = M.view(b.init);
    announce();
    enterPlay();
    const tick = () => {
      if (!RD || RD.done || RD.n !== b.n) return;
      const left = RD.at - Date.now();
      if (left > 0) { flash(String(Math.ceil(left / 1000)) + '<small>' + esc(heldWords()) + '</small>'); setTimeout(tick, Math.min(250, left)); return; }
      flash('Go', 600); RD.phase = 'play'; RD.last = performance.now() / 1000;
    };
    tick();
  }
  function heldWords() {
    if (!RD) return '';
    if (RD.mine < 0) return 'You watch this one.';
    const bd = RD.b.bodies[RD.mine], keys = RD.keys;
    const names = [...new Set(keys.map((k) => (G.PADS.find((p) => p[0] === G.KEYS[k].pad) || [0, k])[1]))];
    return bodyName(bd.team) + ' · ' + (keys.length ? 'you hold ' + names.join(', ') : 'more of you than keys: you watch');
  }
  function enterPlay() {
    showPanel(null);
    cv.style.display = 'block'; hud.classList.add('on');
    layout();
  }
  function leavePlay(keepField) {   // at a round's end its last field stays behind the results, as keel's does
    if (!keepField) cv.style.display = 'none';
    hud.classList.remove('on'); dock.innerHTML = ''; flash('');
  }
  function layout() {
    DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(VW() * DPR); cv.height = Math.round(VH() * DPR);
    const top = 50, bottom = 6, vw = VW(), vh = VH();
    if (vh >= vw * 1.05) {
      const S = Math.floor(Math.min(vw - 8, (vh - top) * 0.58));
      A.x = (vw - S) / 2; A.y = top; A.s = S;
      dockRect = [{ x: 4, y: top + S + 6, w: vw - 8, h: vh - top - S - 6 - bottom }];
    } else {
      const S = Math.floor(Math.min(vh - top - 6, vw * 0.5));
      A.x = (vw - S) / 2; A.y = top + Math.max(0, (vh - top - 6 - S) / 2); A.s = S;
      dockRect = [{ x: 4, y: top, w: A.x - 8, h: vh - top - bottom }, { x: A.x + S + 4, y: top, w: vw - A.x - S - 8, h: vh - top - bottom }];
    }
    buildDock();
  }
  addEventListener('resize', () => { if (RD && !RD.done) layout(); });

  /* my keys, in a box of my team's colour: keel's own layout for a box of keys, one box, or two either side when sideways */
  function buildDock() {
    dock.innerHTML = '';
    if (!RD || RD.mine < 0 || !RD.keys.length) return;
    const col = T(RD.b.bodies[RD.mine].team).ink, ks = RD.keys;
    if (dockRect.length === 2) {
      const padsIn = G.PADS.map((p) => p[0]).filter((pid) => ks.some((k) => G.KEYS[k].pad === pid));
      const half = Math.ceil(padsIn.length / 2), left = new Set(padsIn.slice(0, half));
      const parts = [ks.filter((k) => left.has(G.KEYS[k].pad)), ks.filter((k) => !left.has(G.KEYS[k].pad))];
      if (!parts[1].length) parts.reverse();
      parts.forEach((part, j) => { if (part.length) zone(part, col, dockRect[j]); });
    } else zone(ks, col, dockRect[0]);
  }
  function zone(ks, col, box) {
    const z = document.createElement('div'); z.className = 'zone'; z.style.setProperty('--c', col);
    z.style.left = box.x + 3 + 'px'; z.style.top = box.y + 3 + 'px'; z.style.width = box.w - 6 + 'px'; z.style.height = box.h - 6 + 'px';
    z.innerHTML = '<small>' + esc(NET.me ? NET.me.name : 'You') + '</small>';
    fillBox(z, ks, { w: box.w - 6, h: box.h - 6 });
    dock.appendChild(z);
  }
  function fillBox(el, keys, box) {
    const pads = [];
    for (const [pid, pname] of G.PADS) {
      const ks = keys.filter((k) => G.KEYS[k].pad === pid); if (!ks.length) continue;
      const rows = [...new Set(ks.map((k) => G.KEYS[k].at[0]))].sort((a, b) => a - b), cols = [...new Set(ks.map((k) => G.KEYS[k].at[1]))].sort((a, b) => a - b);
      pads.push({ pid, pname, ks, rows, cols });
    }
    const W0 = box.w - 10, H0 = box.h - 20, cands = [];
    for (let lines = 1; lines <= Math.min(3, pads.length); lines++) {
      const per = Math.ceil(pads.length / lines), groups = [];
      for (let i = 0; i < pads.length; i += per) groups.push(pads.slice(i, i + per));
      cands.push({ groups, bonus: 1 });
    }
    if (G.LINES) {
      const groups = G.LINES.map((l) => pads.filter((p) => l.includes(p.pid))).filter((g) => g.length);
      const rest = pads.filter((p) => !G.LINES.some((l) => l.includes(p.pid)));
      if (rest.length) groups.push(rest);
      if (groups.length) cands.push({ groups, bonus: 1.6, hint: true });
    }
    let best = null;
    for (const cand of cands) {
      let sW = Infinity, rowsSum = 0, capSum = 0;
      for (const g of cand.groups) {
        const cols = g.reduce((x, p) => x + p.cols.length, 0), gaps = g.length - 1;
        sW = Math.min(sW, (W0 - gaps * 10) / (cols * 1.06));
        rowsSum += Math.max(...g.map((p) => p.rows.length)); capSum += 15;
      }
      const s = Math.min(sW, (H0 - capSum - (cand.groups.length - 1) * 6) / (rowsSum * 1.06), 110);
      if (!best || s * cand.bonus > best.score) best = { s, groups: cand.groups, score: s * cand.bonus, hint: cand.hint };
    }
    if (!best) return;
    const s = Math.max(34, Math.floor(best.s));
    el.style.setProperty('--s', s + 'px'); el.style.setProperty('--gap', Math.max(6, Math.round(s * 0.18)) + 'px');
    for (const g of best.groups) {
      const line = document.createElement('div'); line.className = 'line';
      if (best.hint && g.length >= 2 && G.SPREAD && G.SPREAD.includes(g[0].pid) && G.SPREAD.includes(g[g.length - 1].pid)) { line.style.justifyContent = 'space-between'; line.style.alignSelf = 'stretch'; line.style.padding = '0 6px'; }
      for (const p of g) {
        const pad = document.createElement('div'); pad.className = 'pad';
        pad.innerHTML = '<span>' + esc(p.pname) + '</span>';
        const grid = document.createElement('div'); grid.className = 'grid';
        grid.style.gridTemplateColumns = 'repeat(' + p.cols.length + ', var(--s))'; grid.style.gridTemplateRows = 'repeat(' + p.rows.length + ', var(--s))';
        for (const k of p.ks) {
          const m = G.KEYS[k], b = document.createElement('button');
          b.className = 'key' + (m.icon === 'text' ? ' txt' : ''); b.dataset.key = k;
          b.style.gridRow = String(p.rows.indexOf(m.at[0]) + 1); b.style.gridColumn = String(p.cols.indexOf(m.at[1]) + 1);
          b.setAttribute('aria-label', m.name);
          b.innerHTML = m.icon === 'text' ? m.label : icon(k, '#eef2fb');
          wireKey(b, k); grid.appendChild(b);
        }
        pad.appendChild(grid); line.appendChild(pad);
      }
      el.appendChild(line);
    }
  }
  /* keel's key faces, drawn the same */
  function arrowPath(a, len, head) {
    const c = Math.cos(a), s = Math.sin(a), x2 = 12 + c * len, y2 = 12 + s * len, x1 = 12 - c * len, y1 = 12 - s * len, hx = x2 - c * head, hy = y2 - s * head, px = -s * head * 0.8, py = c * head * 0.8;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}M${(hx + px).toFixed(1)} ${(hy + py).toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${(hx - px).toFixed(1)} ${(hy - py).toFixed(1)}`;
  }
  function icon(key, col) {
    const m = G.KEYS[key], st = `stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    const A0 = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
    if (m.icon in A0) return `<svg viewBox="0 0 24 24"><path d="${arrowPath(A0[m.icon], 7.5, 5)}" ${st}/></svg>`;
    if (m.icon === 'arrow') return `<svg viewBox="0 0 24 24"><path d="${arrowPath(m.a, 8, 5.5)}" ${st}/></svg>`;
    if (m.icon === 'ccw' || m.icon === 'cw') { const f = m.icon === 'cw' ? 1 : -1; return `<svg viewBox="0 0 24 24"><path d="M${12 - f * 7} 15a7.5 7.5 0 1 ${f > 0 ? 1 : 0} ${f * 14} 0" ${st}/><path d="M${12 + f * 7} 15l${f * 1.5} -4.5M${12 + f * 7} 15l${-f * 4} -1.5" ${st}/></svg>`; }
    if (m.icon === 'eye') { const c = Math.cos(m.a), s = Math.sin(m.a); return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" ${st}/><path d="M${(12 + c * 7).toFixed(1)} ${(12 + s * 7).toFixed(1)}L${(12 + c * 11).toFixed(1)} ${(12 + s * 11).toFixed(1)}" ${st}/><circle class="f" cx="${(12 + c * 2).toFixed(1)}" cy="${(12 + s * 2).toFixed(1)}" r="1.8" fill="${col}"/></svg>`; }
    if (m.icon === 'sword') { const c = Math.cos(m.a), s = Math.sin(m.a), px = -s, py = c, tip = [12 + c * 9.5, 12 + s * 9.5], hilt = [12 - c * 5, 12 - s * 5], pom = [12 - c * 9, 12 - s * 9]; return `<svg viewBox="0 0 24 24"><path d="M${hilt[0].toFixed(1)} ${hilt[1].toFixed(1)}L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}M${(hilt[0] + px * 4).toFixed(1)} ${(hilt[1] + py * 4).toFixed(1)}L${(hilt[0] - px * 4).toFixed(1)} ${(hilt[1] - py * 4).toFixed(1)}M${hilt[0].toFixed(1)} ${hilt[1].toFixed(1)}L${pom[0].toFixed(1)} ${pom[1].toFixed(1)}" ${st}/></svg>`; }
    if (m.icon === 'bow') { const c = Math.cos(m.a), s = Math.sin(m.a), px = -s, py = c, P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`, tip = [12 + c * 10, 12 + s * 10], back = [12 - c * 5, 12 - s * 5], b1 = [12 - c * 1.5 + px * 8.5, 12 - s * 1.5 + py * 8.5], b2 = [12 - c * 1.5 - px * 8.5, 12 - s * 1.5 - py * 8.5], bm = [12 - c * 8.5, 12 - s * 8.5]; return `<svg viewBox="0 0 24 24"><path d="M${P(...b1)}Q${P(...bm)} ${P(...b2)}" ${st} stroke-width="2.2"/><path d="M${P(...b1)}L${P(...b2)}" ${st} stroke-width="1.1"/><path d="M${P(...back)}L${P(...tip)}M${P(tip[0] - c * 3.8 + px * 2.8, tip[1] - s * 3.8 + py * 2.8)}L${P(...tip)}L${P(tip[0] - c * 3.8 - px * 2.8, tip[1] - s * 3.8 - py * 2.8)}" ${st} stroke-width="2.2"/></svg>`; }
    return '';
  }

  /* ---------- presses: mine to the host (or, hosting, straight in) ---------- */
  function press(k, id) {
    if (!RD || RD.done || RD.mine < 0 || !RD.keys.includes(k)) return;
    let s = RD.down.get(k); if (!s) RD.down.set(k, s = new Set());
    const was = s.size; s.add(id); if (!was) keyTo(k, 1);
    refresh(k);
  }
  function release(k, id) {
    if (!RD) return;
    const s = RD.down.get(k); if (!s) return;
    const was = s.size; s.delete(id); if (was && !s.size) keyTo(k, 0);
    refresh(k);
  }
  function releaseAll() { if (!RD) return; for (const [k, s] of RD.down) { if (s.size) { s.clear(); keyTo(k, 0); refresh(k); } } }
  function keyTo(k, d) {
    if (!RD) return;
    if (RD.isHost) { hostKey(NET.me.id, { k, d }); return; }
    const h = room(), p = h && h.peers().find((x) => x.id === RD.host);
    if (p && p.direct) h.send('kd', { k, d, n: RD.n }, { to: RD.host });   // a press goes direct or not at all: over the wire it would land seconds late
  }
  function refresh(k) { const on = !!(RD && RD.down.get(k) && RD.down.get(k).size); dock.querySelectorAll('.key[data-key="' + CSS.escape(k) + '"]').forEach((b) => b.classList.toggle('on', on)); }
  function wireKey(b, k) {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } press(k, e.pointerId); });
    const up = (e) => release(k, e.pointerId);
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  addEventListener('keydown', (e) => { if (!RD || RD.done || e.repeat) return; const k = G.KEYBOARD[String(e.key).toLowerCase()]; if (!k || !RD.keys.includes(k)) return; e.preventDefault(); press(k, 'kb'); });
  addEventListener('keyup', (e) => { if (!RD) return; const k = G.KEYBOARD[String(e.key).toLowerCase()]; if (k) release(k, 'kb'); });

  /* ---------- the host: the one world, its presses, its count ---------- */
  function hostKey(pid, body) {
    if (!RD || !RD.isHost || RD.done || !body || (body.n && body.n !== RD.n)) return;
    const st = RD.stats[pid], held = RD.press[pid];
    if (!st || !held || !st.keys.includes(body.k)) return;
    if (body.d) held.add(body.k); else held.delete(body.k);
  }
  function hostBye(pid) { if (RD && RD.isHost && RD.press[pid]) RD.press[pid].clear(); }
  function hostTick(now) {
    RD.acc += Math.min(0.1, Math.max(0, now - RD.last)); RD.last = now;
    let n = 0;
    while (RD.acc >= STEP && n < 8) { RD.acc -= STEP; n++; hostStep(); if (!RD || RD.done) return; }
    if (RD.acc > 0.1) RD.acc = 0.1;
  }
  function hostStep() {
    const w = RD.world, kb = w.ps.map(() => ({})), holding = new Set();
    for (const pid in RD.press) {
      const st = RD.stats[pid], s = RD.press[pid];
      for (const k of s) {
        kb[st.body][k] = true; holding.add(pid);
        if (!st.prev || !st.prev.has(k)) {
          st.presses++;
          const o = G.OPPOSITE[k];
          if (o) for (const qid in RD.press) if (qid !== pid && RD.stats[qid].body === st.body && RD.press[qid].has(o)) { st.against++; break; }
        }
      }
      st.prev = new Set(s);
    }
    for (const pid in RD.stats) {
      const st = RD.stats[pid];
      if (holding.has(pid)) { st.held += STEP; if (!st.open) st.open = { t0: w.t }; }
      else if (st.open) { st.iv.push([Math.round(st.open.t0 * 10) / 10, Math.round(w.t * 10) / 10]); st.open = null; }
    }
    const before = w.credits.length;
    w.step(STEP, kb);
    for (let i = before; i < w.credits.length; i++) {
      const c = w.credits[i], who = new Set(c.keys.map((k) => RD.owner[c.body] && RD.owner[c.body][k]).filter(Boolean));
      c.who = [...who];
      for (const pid of who) RD.stats[pid].pts += c.pts;
    }
    RD.steps++;
    if (RD.steps % M.snapEvery === 0) {   // to the phones joined directly, never over the beach's wire, which a field twenty times a second would flood
      const h = room();
      if (h) { const snap = Object.assign({ n: RD.n }, w.snap()); h.peers().forEach((p) => { if (p.direct) h.send('ws', snap, { to: p.id, reliable: false }); }); }
    }
    if (w.over && !RD.ending) { RD.ending = true; setTimeout(() => hostFinish(''), 1300); }
  }
  function hostFinish(why) {
    if (!RD || !RD.isHost || RD.done) return;
    const w = RD.world;
    for (const pid in RD.stats) { const st = RD.stats[pid]; if (st.open) { st.iv.push([Math.round(st.open.t0 * 10) / 10, Math.round(w.t * 10) / 10]); st.open = null; } }
    const out = { n: RD.n, why, mode: w.mode, t: Math.round(w.t), outcome: w.outcome(), hands: Object.values(RD.stats).map((st) => ({ id: st.id, name: st.name, body: st.body, keys: st.keys, pts: Math.round(st.pts * 10) / 10, presses: st.presses, held: Math.round(st.held), against: st.against, iv: st.iv.slice(-120) })), bodies: RD.b.bodies.map((bd) => bd.team) };
    const h = room(); if (h) h.send('end', out);
    showEnd(out);
  }

  /* ---------- every other phone: the snapshots, drawn a tenth of a second behind the host's clock ---------- */
  function clientSnap(s) {
    if (!RD || RD.isHost || RD.done || !s || s.n !== RD.n || !RD.view) return;
    const arrive = performance.now() / 1000, off = arrive - s.t;
    RD.offs.push(off); if (RD.offs.length > 90) RD.offs.shift();
    RD.offset = Math.min.apply(null, RD.offs);
    const at = RD.snaps.findIndex((x) => x.t >= s.t);
    if (at >= 0 && RD.snaps[at].t === s.t) return;
    if (at < 0) RD.snaps.push(s); else RD.snaps.splice(at, 0, s);
    while (RD.snaps.length > 2 && RD.snaps[1].t < s.t - 2) RD.snaps.shift();
    RD.lastHeard = arrive;
    if (RD.phase === 'count') RD.phase = 'play';
  }
  function clientView(now) {
    if (!RD.snaps.length || RD.offset == null) return false;
    const rt = now - RD.offset - DELAY;
    let a = RD.snaps[0], b = a;
    for (let i = 0; i < RD.snaps.length; i++) { if (RD.snaps[i].t <= rt) { a = RD.snaps[i]; b = RD.snaps[i + 1] || a; } }
    if (rt < RD.snaps[0].t) { a = b = RD.snaps[0]; }
    M.setView(RD.view, a, b, Math.max(a.t, Math.min(rt, b.t + 0.25)));
    return true;
  }
  function clientEnd(from, out) {
    if (!RD || RD.isHost || RD.done || from !== RD.host || !out || out.n !== RD.n) return;
    showEnd(out);
  }
  function heardGone(p) {
    if (!RD || RD.done) return;
    if (RD.isHost) { hostBye(p.id); return; }
    if (p.id === RD.host) { endLocal(false); showPanel('phRoom'); drawRoom(); say('The host’s phone left, so that round ended.'); }
  }

  /* ---------- the loop ---------- */
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!RD || RD.done) return;
    const now = performance.now() / 1000;
    if (RD.isHost && RD.phase === 'play') hostTick(now);
    if (!RD || RD.done) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, VW(), VH());
    const w = RD.isHost ? RD.world : (clientView(now) ? RD.view : null);
    if (w) {
      ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.s, A.s); ctx.clip();
      w.draw(ctx, A.x, A.y, A.s / 100, RD.mine);
      ctx.restore();
      const hd = w.hud(RD.mine);
      $('#phHudL').textContent = hd.left; $('#phHudR').textContent = hd.right;
      const bar = $('#phBar i'); bar.style.width = (100 * Math.max(0, Math.min(1, hd.bar))) + '%';
      bar.style.background = hd.bar > 0.5 ? '#7fd88f' : hd.bar > 0.25 ? '#ffcf7a' : '#ff6a5a';
    } else {
      $('#phHudL').textContent = RD.phase === 'count' ? 'Get ready' : 'Waiting for the host’s field…';
      if (!RD.isHost && RD.phase === 'play' && RD.lastHeard == null && Date.now() - RD.at > 8000) { endLocal(false); showPanel('phRoom'); drawRoom(); say('No field reached this phone from the host’s: the two may not be joined directly. Try again, or both on one network.'); }
    }
  }
  requestAnimationFrame(frame);
  function endLocal(quietly) {
    if (!RD) return;
    releaseAll();
    if (!RD.isHost && !quietly) { const h = room(); if (h && RD.host) h.send('bye', { n: RD.n }, { to: RD.host }); }
    RD.done = true; RD.phase = 'over';
    leavePlay(); announce();
  }
  $('#phStop').addEventListener('click', () => {
    if (!RD || RD.done) return;
    if (RD.isHost) { if (RD.phase === 'count' || RD.world.t < 2) { const h = room(); if (h) h.send('end', { n: RD.n, why: 'stopped', short: true }); endLocal(true); showPanel('phRoom'); drawRoom(); return; } hostFinish('stopped'); return; }
    endLocal(false); showPanel('phRoom'); drawRoom(); say('You left the round; the others play on.');
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !RD || RD.done) return;
    if (RD.isHost) hostFinish('hidden'); else releaseAll();
  });

  /* ---------- afterwards: every team and every hand, from the host's count ---------- */
  function showEnd(out) {
    if (!RD || RD.done && RD.shown) return;
    const wasMine = RD.mine;
    releaseAll(); RD.done = true; RD.phase = 'over'; RD.shown = true;
    leavePlay(!out.short); announce();
    if (out.short) { showPanel('phRoom'); drawRoom(); say('The host stopped that round at its start.'); return; }
    const o = out.outcome || {};
    $('#phResHead').textContent = out.why === 'stopped' ? 'Stopped' : out.why === 'hidden' ? 'The host’s phone went to sleep' : o.head || 'How it went';
    $('#phResLine').textContent = o.line || '';
    const mineTeam = wasMine >= 0 ? out.bodies[wasMine] : -1;
    let th = '<tr><th>' + (BODY === 'tank' ? 'Tank' : 'Warlock') + '</th><th>Score</th><th>' + (BODY === 'tank' ? 'Armour' : 'Health') + '</th><th>At the end</th></tr>';
    (o.teams || []).forEach((t) => {
      th += '<tr' + (t.team === mineTeam ? ' class="me"' : '') + '><td><i style="background:' + T(t.team).ink + '"></i>' + esc(t.name) + (o.winner === t.body ? ' ★' : '') + '</td><td>' + esc(t.score) + '</td><td>' + esc(t.hp) + '</td><td>' + (t.alive ? 'standing' : (BODY === 'tank' ? 'out at ' : 'fell at ') + esc(t.at) + ' s') + '</td></tr>';
    });
    $('#phResTeams').innerHTML = th;
    let hh = '<tr><th>Who</th><th>Scored</th><th>Presses</th><th>Holding</th><th>Against</th></tr>';
    (out.hands || []).slice().sort((a, b) => a.body - b.body || b.pts - a.pts).forEach((x) => {
      const team = out.bodies[x.body], names = [...new Set((x.keys || []).map((k) => (G.PADS.find((p) => p[0] === (G.KEYS[k] || {}).pad) || [0, k])[1]))].join(', ');
      hh += '<tr' + (NET.me && x.id === NET.me.id ? ' class="me"' : '') + '><td><i style="background:' + T(team).ink + '"></i>' + esc(x.name) + '<small>' + esc(T(team).name + (names ? ' · ' + names : ' · watching')) + '</small></td><td>' + esc(x.pts) + '</td><td>' + esc(x.presses) + '</td><td>' + esc(x.held) + ' s</td><td>' + esc(x.against) + '</td></tr>';
    });
    $('#phResHands').innerHTML = hh;
    showPanel('phRes');
  }
  $('#phAgain').addEventListener('click', () => { showPanel('phRoom'); drawRoom(); startRound(); });
  $('#phToRoom').addEventListener('click', () => { showPanel('phRoom'); drawRoom(); });
  $('#phResX').addEventListener('click', () => { showPanel('phRoom'); drawRoom(); });
  $('#phHome').addEventListener('click', () => { closeRoom(); });

  /* ---------- the way in ---------- */
  $('#phGo').addEventListener('click', openRoom);
  $('#phX').addEventListener('click', closeRoom);
  $('#phStart').addEventListener('click', startRound);
  if (QS.get('with') || QS.get('play') === 'phones') openRoom();

  /* hooks a test reads */
  window.__phones = { get NET() { return NET; }, get RD() { return RD; }, openRoom, startRound, seats, press, release };
})();
