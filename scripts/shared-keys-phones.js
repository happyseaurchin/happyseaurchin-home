/* OWN PHONES — Tank and Warlock played across phones, several bodies with a crew on each (lane arcade-games.1,
 * 6 Dec 2026, at David's word: 'Party game on one phone is not ideal. Multiple players across different devices is the
 * main idea. And with both, different warlocks, different tanks with different teams of players'). Inlined by
 * scripts/build-shared-keys.mjs after keel's scripts and the many-body world (window.MANY, shared-keys-<game>-many.js);
 * keel's one-screen game stands as built, and this reads only what it already offers (window.__keys: G the game, K the
 * keys, set the settings).
 *
 * THE WAY IN is the site's lobby, three phases (games/lobby.js; lane multiplayer-flow.1, 7 Dec 2026, at David's word:
 * 'Phase should be: online, invite, play … Settings of separate/same tanks etc are buttons which cycle, number of players
 * … is not a configuration. Entity name is text editable'). The front screen's one big button is Play online, keel's
 * one-screen set-up folded behind One screen beside it; online, the lobby shows who is here, grouped by the body they
 * share, its crew as a button that cycles (one body for everyone, two sides, a body each up to four), the game (Battle or
 * Waves) where there are sides, keel's own options under 'more'; each player's name and their body's name are edited in
 * place; Invite, Code, Join and Play are the lobby's. A link opened lands in the game, online, at once.
 *
 * THE START: whoever presses Play hosts; everyone here is seated by the lobby's groups, each group one body, and the
 * body's keys are cut and dealt among its crew by keel's own Keys.cut and Keys.share; starts that cross go, on every page
 * alike, to the lower id's. THE ROUND: the host's phone runs the one world (MANY.World) sixty steps a second, each body
 * steered by the keys its crew holds; every other phone sends only its presses (the EVENTS channel, ordered, so no press
 * or release is lost) and draws the world from the host's snapshots (the STATE channel, unordered, a lost one carried by
 * the next), a tenth of a second behind on the host's clock. A phone that arrives while a round is on is handed it and
 * watches, and is in the next round. Afterwards every phone shows what each body and each hand did, from the host's
 * count, and Again plays the next round with everyone here. */
(function () {
  'use strict';
  const KX = window.__keys, M = window.MANY, L = window.GameLobby;
  if (!KX || !KX.G || !M || M.id !== KX.G.id || !L) return;
  const G = KX.G, Keys = KX.K, GAME = G.id, BODY = M.body;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const room = () => window.beachRoom || null;
  const STEP = 1 / 60, DELAY = 0.1, MAX_ROOM = 12;
  const BODIES = BODY + 's', Body = BODY.charAt(0).toUpperCase() + BODY.slice(1);

  /* ---------- the page's own pieces: styles and sheets, made here so keel's markup stands as built ---------- */
  const css = document.createElement('style');
  css.textContent = [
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
    '.tb td.me,.tb tr.me td{color:var(--gold)}',
    '#phOne[hidden]{display:none}'
  ].join('\n');
  document.head.appendChild(css);
  const home = $('#home');
  if (!home) return;
  const T = (i) => M.TEAMS[i] || M.TEAMS[0];
  const defName = (team) => T(team).name + ' ' + BODY;

  /* keel's one-screen set-up, folded behind One screen on the front: his groups, his Deal the keys and Board, untouched */
  const one = document.createElement('div'); one.id = 'phOne';
  while (home.firstChild) one.appendChild(home.firstChild);
  home.appendChild(one);
  let oneOpen = !!(QS.get('track') || QS.get('people'));
  one.hidden = !oneOpen;

  const res = document.createElement('div');
  res.id = 'phRes'; res.className = 'panel off'; res.setAttribute('role', 'dialog'); res.setAttribute('aria-label', 'How it went');
  res.innerHTML = '<div class="sheetHead"><h2 id="phResHead">How it went</h2><button class="x" id="phResX" aria-label="Back to the game’s players">×</button></div>'
    + '<p class="lede" id="phResLine"></p><table class="tb" id="phResTeams"></table>'
    + '<h3 class="disp" style="font-size:20px;margin:14px 0 0">Who did what</h3><table class="tb" id="phResHands"></table>'
    + '<p class="note">Scored: what each hand’s keys brought down. Against: pressing a key while a crewmate held its opposite.</p>'
    + '<div class="row"><button class="btn main wide" id="phAgain">Again</button><button class="btn" id="phBack">Players</button></div>';
  const cv = document.createElement('canvas'); cv.id = 'phCv'; cv.setAttribute('aria-label', 'The field, as the host’s phone holds it');
  const hud = document.createElement('div'); hud.id = 'phHud';
  hud.innerHTML = '<span id="phHudL"></span><div id="phBar" aria-hidden="true"><i></i></div><span id="phHudR"></span><button id="phStop" class="hb" aria-label="Leave the round">×</button>';
  const dock = document.createElement('div'); dock.id = 'phDock';
  const toast = document.createElement('div'); toast.id = 'phToast'; toast.setAttribute('aria-live', 'polite');
  [res, cv, hud, dock, toast].forEach((el) => document.body.appendChild(el));
  const ctx = cv.getContext('2d');

  /* ---------- panels: keel's, the results, and the lobby ---------- */
  const KEEL = ['home', 'dealP', 'results'], MINE = ['phRes'];
  function showPanel(id) {
    if (id && id !== 'phRes') cv.style.display = 'none';
    KEEL.concat(MINE).forEach((p) => { const el = $('#' + p); if (el) el.classList.toggle('off', p !== id); });
    $('#title').style.display = id === 'home' ? '' : 'none';
  }
  function toLobby(word) { showPanel(null); cv.style.display = 'none'; lobby.show(); if (word) lobby.float(word, 4500); }
  function flash(html, ms) { toast.innerHTML = html || ''; toast.classList.toggle('on', !!html); if (ms) { clearTimeout(flash.t); flash.t = setTimeout(() => flash(''), ms); } }

  /* ---------- who plays with whom: the lobby's groups, each one body ---------- */
  /* everyone seated in turn, the same on every phone (by id), round the bodies; then a player who tapped another body
     moves into it, and nobody else moves (with two sides, a tap on the other side's body puts you beside them) */
  function groupsOf(players, s) {
    const ps = players.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const n = Math.max(1, Math.min(M.maxTeams, s.crew === 'one' ? 1 : s.crew === 'two' ? Math.min(2, ps.length) : ps.length));
    const at = {};
    ps.forEach((p, i) => { at[p.id] = i % n; });
    if (s.crew === 'two') ps.forEach((p) => { const k = p.pick == null ? -1 : +p.pick; if (k >= 0 && k < n) at[p.id] = k; });
    const g = Array.from({ length: n }, (_, i) => ({ key: String(i), team: i, ids: ps.filter((p) => at[p.id] === i).map((p) => p.id) }));
    const names = s.names || {};
    return g.map((x) => ({ key: x.key, team: x.team, ids: x.ids, color: T(x.team).ink, name: names[x.key] || defName(x.team) }));
  }
  const crewNote = (v) => v === 'one' ? 'all of you share one ' + BODY + ', its keys dealt out among you.' : v === 'two' ? 'two ' + BODIES + ', side against side, each side’s keys dealt out among it.' : 'each of you a ' + BODY + ' of your own, up to four; past four, you share.';
  const SETTINGS = [
    { id: 'crew', label: Body + 's', choices: [['one', 'One ' + BODY], ['two', 'Two ' + BODIES], ['each', 'A ' + BODY + ' each']], def: 'one', note: crewNote },
    M.MODES.length > 1 ? { id: 'mode', label: 'The game', choices: M.MODES.map((m) => [m[0], m[1]]), def: M.MODES[0][0], note: (v) => (M.MODES.find((m) => m[0] === v) || [])[2] || '', show: (s, ps) => s.crew !== 'one' && ps.length > 1 } : null
  ].concat(G.OPTIONS.map((o) => ({ id: o.id, label: o.label, choices: o.choices, def: o.def, note: o.note, hidden: true })));

  /* ---------- the round's state, and what the lobby is told of it ---------- */
  const NET = { pending: null, seen: null };
  let RD = null;
  const roundOn = () => !!(RD && !RD.done);
  const seenOn = () => !!(NET.seen && Date.now() - NET.seen.at < 2500);
  const lobby = L.make({
    game: GAME, title: G.name || Body, thing: BODY, play: 'Play', max: MAX_ROOM,
    settings: SETTINGS, groups: groupsOf, pick: (s) => s.crew === 'two', nameGroups: true, needReady: true,
    inviteText: 'Play ' + (G.name || Body) + ' with me: each of us on our own phone, one ' + BODY + ' between us.',
    front: { into: home, label: 'Play online', small: 'with friends, each on your own phone', extras: [{ label: 'One screen', small: 'pass this phone round', act: () => { oneOpen = !oneOpen; one.hidden = !oneOpen; }, pressed: () => oneOpen }] },
    status: () => {
      if (seenOn() && !roundOn()) return { line: 'a round is on', play: 'Watch', playLine: 'and play the next round' };
      return null;
    },
    onPlay: (ctx) => {
      if (seenOn() && !roundOn()) { const h = room(); if (h) h.send('watch', { n: NET.seen.n }, { to: NET.seen.from }); lobby.float('Joining the round, to watch'); return; }
      startRound(ctx);
    },
    onPhase: (p) => { if (p === 'invite') showPanel(null); if (p === 'front') { endLocal(true); leavePlay(); showPanel('home'); } }
  });
  const meId = () => lobby.me();
  const meName = () => lobby.name();

  /* ---------- a start: whoever presses Play hosts, and deals each body's keys among its crew ---------- */
  function startRound(ctx) {
    const h = room(); if (!h || !lobby.joined()) return;
    const groups = (ctx && ctx.groups ? ctx.groups : lobby.groups()).filter((g) => g.ids.length);
    if (!groups.length) return;
    const s = (ctx && ctx.settings) || lobby.settings(), names = {};
    ((ctx && ctx.players) || lobby.players()).forEach((p) => { names[p.id] = p.name; });
    const teams = groups.map((g) => g.team);
    const mode = s.mode === 'battle' && teams.length > 1 ? 'battle' : (M.MODES.find((m) => m[0] === 'waves') || M.MODES[0])[0];
    const opt = {}; G.OPTIONS.forEach((o) => { opt[o.id] = s[o.id] != null ? s[o.id] : o.def; });
    const seed = (Math.random() * 2 ** 31) >>> 0, rng = Keys.mulberry32((seed ^ 0x5eed5) >>> 0);
    const bodies = groups.map((g) => {
      const members = g.ids.map((id) => ({ id, name: names[id] || lobby.nameOf(id) })), bundles = Keys.cut(G.tree(opt), members.length), owner = Keys.share(bundles, members.length, rng), keys = {};
      members.forEach((m) => { keys[m.id] = []; });
      bundles.forEach((b, i) => { keys[members[owner[i]].id].push(...Keys.keysOf(b)); });
      return { team: g.team, name: g.name, members, keys };
    });
    const n = Date.now() * 10 + Math.floor(Math.random() * 10), world = new M.World(opt, seed, teams, mode);
    NET.pending = { n, world };
    h.start({ in: 3000, body: { sk: 1, game: GAME, n, mode: world.mode, opt, seed, bodies, init: world.init() } });
  }

  /* ---------- the round ---------- */
  const VW = () => innerWidth, VH = () => innerHeight;
  let DPR = 1;
  const A = { x: 0, y: 0, s: 100 };
  let dockRect = [];
  const bodyName = (i) => { const bd = RD && RD.b && RD.b.bodies[i]; return bd ? (bd.name || defName(bd.team)) : defName(i); };
  function onStart(x) {
    const b = x && x.body;
    if (!b || !b.sk || b.game !== GAME || !meId()) return;
    if (RD && !RD.done) {   // a start crossing one in its countdown goes to the lower id's; a round under way stands
      if (RD.phase === 'count' && String(x.from) < String(RD.host)) endLocal(true); else return;
    }
    begin(b, x.from, x.at, 'count');
  }
  function begin(b, from, at, ph) {
    const me = meId(), mine = b.bodies.findIndex((bd) => bd.members.some((m) => m.id === me));
    RD = { n: b.n, host: from, isHost: from === me, b, mine, keys: mine >= 0 ? (b.bodies[mine].keys[me] || []) : [], at, phase: ph, done: false, snaps: [], offs: [], offset: null, view: null, world: null, acc: 0, steps: 0, press: {}, stats: {}, owner: {}, last: 0, down: new Map() };
    if (RD.isHost) {
      RD.world = NET.pending && NET.pending.n === b.n ? NET.pending.world : new M.World(b.opt, b.seed, b.bodies.map((bd) => bd.team), b.mode);
      b.bodies.forEach((bd, i) => {
        RD.owner[i] = {};
        bd.members.forEach((m) => { RD.stats[m.id] = { id: m.id, name: m.name, body: i, keys: (bd.keys[m.id] || []).slice(), presses: 0, held: 0, against: 0, pts: 0, iv: [], open: null }; (bd.keys[m.id] || []).forEach((k) => { RD.owner[i][k] = m.id; }); RD.press[m.id] = new Set(); });
      });
    } else RD.view = M.view(b.init);
    NET.seen = null;
    lobby.phase('play');
    enterPlay();
    if (ph === 'watch') { flash('Watching<small>A round was on as you arrived: you’re in the next one</small>', 4000); return; }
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
    if (RD.mine < 0) return RD.phase === 'watch' ? 'You’re watching this round, and in the next one' : 'You watch this one.';
    const keys = RD.keys;
    const names = [...new Set(keys.map((k) => (G.PADS.find((p) => p[0] === G.KEYS[k].pad) || [0, k])[1]))];
    return bodyName(RD.mine) + ' · ' + (keys.length ? 'you hold ' + names.join(', ') : 'more of you than keys: you watch');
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

  /* my keys, in a box of my body's colour: keel's own layout for a box of keys, one box, or two either side when sideways */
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
    z.innerHTML = '<small>' + esc(meName() || 'You') + '</small>';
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
    if (RD.isHost) { hostKey(meId(), { k, d }); return; }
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
  /* a phone that arrives, or asks, while a round is on is handed the round to watch: it is in the next one */
  function hostLate(pid) {
    if (!RD || !RD.isHost || RD.done || !pid || RD.stats[pid]) return;
    const h = room(); if (h) h.send('late', { b: RD.b }, { to: pid });
  }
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
    const out = { n: RD.n, why, mode: w.mode, t: Math.round(w.t), outcome: w.outcome(), hands: Object.values(RD.stats).map((st) => ({ id: st.id, name: st.name, body: st.body, keys: st.keys, pts: Math.round(st.pts * 10) / 10, presses: st.presses, held: Math.round(st.held), against: st.against, iv: st.iv.slice(-120) })), bodies: RD.b.bodies.map((bd) => bd.team), names: RD.b.bodies.map((bd) => bd.name || defName(bd.team)) };
    const h = room(); if (h) h.send('end', out);
    showEnd(out);
  }

  /* ---------- every other phone: the snapshots, drawn a tenth of a second behind the host's clock ---------- */
  function clientSnap(s, from) {
    if (!s) return;
    if (!RD || RD.done) { NET.seen = { from, n: s.n, at: Date.now() }; return; }   // a round on in this game, not this phone's
    if (RD.isHost || s.n !== RD.n || !RD.view) return;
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
  function clientLate(from, body) {   // handed a round under way: watch it
    if (!body || !body.b || body.b.game !== GAME || (RD && !RD.done)) return;
    begin(body.b, from, Date.now(), 'watch');
  }
  function heard(m) {
    if (!m || !m.kind) return;
    if (m.kind === 'kd') { hostKey(m.from, m.body); return; }
    if (m.kind === 'ws') { clientSnap(m.body, m.from); return; }
    if (m.kind === 'end') { if (NET.seen && m.body && m.body.n === NET.seen.n) NET.seen = null; clientEnd(m.from, m.body); return; }
    if (m.kind === 'bye') { hostBye(m.from, m.body); return; }
    if (m.kind === 'late') { clientLate(m.from, m.body); return; }
    if (m.kind === 'watch') { hostLate(m.from); return; }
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
    h.on('direct', (p) => { if (p && p.direct) hostLate(p.id); });
  }
  wire();

  /* ---------- the loop ---------- */
  function frame() {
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
      $('#phHudL').textContent = hd.left; $('#phHudR').textContent = RD.mine < 0 ? 'Watching' : hd.right;
      const bar = $('#phBar i'); bar.style.width = (100 * Math.max(0, Math.min(1, hd.bar))) + '%';
      bar.style.background = hd.bar > 0.5 ? '#7fd88f' : hd.bar > 0.25 ? '#ffcf7a' : '#ff6a5a';
    } else {
      $('#phHudL').textContent = RD.phase === 'count' ? 'Get ready' : 'Waiting for the host’s field…';
      if (!RD.isHost && RD.phase !== 'count' && RD.lastHeard == null && Date.now() - RD.at > 8000) { endLocal(false); toLobby('No field reached this phone from the host’s: the two may not be joined directly. Try again, or both on one network.'); }
    }
  }
  requestAnimationFrame(frame);
  function endLocal(quietly) {
    if (!RD) return;
    releaseAll();
    if (!RD.done && !RD.isHost && !quietly) { const h = room(); if (h && RD.host) h.send('bye', { n: RD.n }, { to: RD.host }); }
    RD.done = true; RD.phase = 'over';
    leavePlay();
  }
  $('#phStop').addEventListener('click', () => {
    if (!RD || RD.done) return;
    if (RD.isHost) { if (RD.phase === 'count' || RD.world.t < 2) { const h = room(); if (h) h.send('end', { n: RD.n, why: 'stopped', short: true }); endLocal(true); toLobby(); return; } hostFinish('stopped'); return; }
    endLocal(false); toLobby(RD.mine < 0 ? '' : 'You left the round; the others play on.');
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !RD || RD.done) return;
    if (RD.isHost) hostFinish('hidden'); else releaseAll();
  });

  /* ---------- afterwards: every body and every hand, from the host's count ---------- */
  function showEnd(out) {
    if (!RD || RD.done && RD.shown) return;
    const wasMine = RD.mine;
    releaseAll(); RD.done = true; RD.phase = 'over'; RD.shown = true;
    leavePlay(!out.short);
    if (out.short) { toLobby('The host stopped that round at its start.'); return; }
    const o = out.outcome || {}, nm = (i) => (out.names && out.names[i]) || defName(out.bodies[i]);
    $('#phResHead').textContent = out.why === 'stopped' ? 'Stopped' : out.why === 'hidden' ? 'The host’s phone went to sleep' : (o.winner >= 0 && out.mode === 'battle' ? nm(o.winner) + ' wins' : o.head || 'How it went');
    $('#phResLine').textContent = o.line || '';
    const mineTeam = wasMine >= 0 ? out.bodies[wasMine] : -1;
    let th = '<tr><th>' + Body + '</th><th>Score</th><th>' + (BODY === 'tank' ? 'Armour' : 'Health') + '</th><th>At the end</th></tr>';
    (o.teams || []).forEach((t) => {
      th += '<tr' + (t.team === mineTeam ? ' class="me"' : '') + '><td><i style="background:' + T(t.team).ink + '"></i>' + esc(nm(t.body)) + (o.winner === t.body ? ' ★' : '') + '</td><td>' + esc(t.score) + '</td><td>' + esc(t.hp) + '</td><td>' + (t.alive ? 'standing' : (BODY === 'tank' ? 'out at ' : 'fell at ') + esc(t.at) + ' s') + '</td></tr>';
    });
    $('#phResTeams').innerHTML = th;
    let hh = '<tr><th>Who</th><th>Scored</th><th>Presses</th><th>Holding</th><th>Against</th></tr>';
    (out.hands || []).slice().sort((a, b) => a.body - b.body || b.pts - a.pts).forEach((x) => {
      const team = out.bodies[x.body], names = [...new Set((x.keys || []).map((k) => (G.PADS.find((p) => p[0] === (G.KEYS[k] || {}).pad) || [0, k])[1]))].join(', ');
      hh += '<tr' + (x.id === meId() ? ' class="me"' : '') + '><td><i style="background:' + T(team).ink + '"></i>' + esc(x.name) + '<small>' + esc(nm(x.body) + (names ? ' · ' + names : ' · watching')) + '</small></td><td>' + esc(x.pts) + '</td><td>' + esc(x.presses) + '</td><td>' + esc(x.held) + ' s</td><td>' + esc(x.against) + '</td></tr>';
    });
    $('#phResHands').innerHTML = hh;
    showPanel('phRes');
  }
  $('#phAgain').addEventListener('click', () => { toLobby(); lobby.play(); });
  $('#phBack').addEventListener('click', () => { toLobby(); });
  $('#phResX').addEventListener('click', () => { toLobby(); });

  /* ---------- the way in: a link to the game (?with=, ?join=1) is the lobby's; ?play=phones goes online ---------- */
  if (QS.get('play') === 'phones' && !QS.get('with') && QS.get('join') !== '1') lobby.online();

  /* hooks a test reads */
  window.__phones = { get RD() { return RD; }, get NET() { return NET; }, lobby, startRound, press, release, groupsOf };
})();
