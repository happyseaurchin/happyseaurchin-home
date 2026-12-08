  /* ---------- play together: the site's lobby, online, invite, teams, play (lane football.1, 8 Dec 2026) ----------
     Hosted at /games/football (scripts/build-football.mjs), keel's own room panel gives way to the site's lobby
     (games/lobby.js; its note docs/pages/games-lobby-js.md), at David's word: 'integrate it into the beach properly for
     multiplayer … at least 2 players … 2 against 2 … we might have to have a step of which team'. The front's Play
     online puts the player straight into a game of their own, Invite sends its link, and the lobby's team step seats
     everyone on the two kits: Each other (Sun and Sky split here, a tap moving you across, each side's name yours to
     change) or One team (all of you in one kit, against the computer, or against another team found on the beach or
     brought by its code, which comes to your game as the other kit). Kick off starts the match on every phone at once,
     whoever presses it hosting it. Below this section keel's match across phones stands as he wrote it: the host's
     phone runs the world sixty steps a second and sends it twenty times a second, every other phone sends its runs and
     kicks and draws the host's world a tenth of a second behind. A CUP (games/cup.js, ?cup=<name>; lane football.1,
     thread 184): its page opens over the game, and its Play takes a registered player to the match's room, where the
     lobby seats the two teams by the names they registered and everyone else watches; Kick off there plays the cup's
     size and length with keepers, the start says watch so every phone in the room draws the match, and the host's full
     time reports the winners to the cup (a draw is played again). Cups, beside Play online on the front, lists the game's
     cups and makes a new one (the cup's page, list() and make()). */
  const NET = { T: null, joined: false, round: null, done: new Set(), pending: {}, lastQ: {}, q: 0, acts: [], lastSend: 0, steps: 0, snaps: [], offs: [], lastHeard: 0, pendingWorld: null, size: S.match.n, lv: S.match.lv, len: S.match.len, seen: 0 };
  const KIT_NAMES = KITS.map((k) => k.name);
  function kitNames(ns) { KITS.forEach((k, i) => { k.name = (ns && nameOk(ns[i])) || KIT_NAMES[i]; }); }
  function myInfo() { return {}; }   // who is here, their names and their sides are the lobby's to say now
  function buildOf(x) { return Array.isArray(x) && x.length === ATTRS.length ? fitBudget(Object.fromEntries(ATTRS.map(([id], j) => [id, clamp(x[j] | 0, 1, 5)])), BUDGET) : even(); }

  /* the match's own words over the lobby's room (the room plug, window.beachRoom): the start, the world out, the runs
     and kicks in, full time; the same words and the same shapes keel's own room carried */
  function wireRound() {
    const h = window.beachRoom;
    if (NET.T || !h) return NET.T;
    const T = { kind: 'beach', where: 'the beach', on: {} };
    const fire = (k, ...a) => { const f = T.on[k]; if (f) { try { f(...a); } catch (e) { setTimeout(() => { throw e; }); } } };
    Object.defineProperty(T, 'me', { get: () => (lobby && lobby.joined() && lobby.me() ? { id: lobby.me(), name: lobby.name() } : null) });
    h.on('message', (m) => {
      if (!m || !m.kind) return;
      if (m.kind === 'fb-ws') { NET.seen = Date.now(); fire('state', m.from, m.body); }
      else if (m.kind === 'fb-in') fire('input', m.from, m.body);
      else if (m.kind === 'fb-end') fire('end', m.from, m.body);
    });
    h.on('start', (x) => { if (x && x.body && x.body.fb) fire('start', x.from, x.body); });
    h.on('gone', (p) => { if (p) fire('gone', p.id); });
    T.start = (body) => { h.start({ in: 3000, body }); };
    T.state = (snap) => { for (const p of h.peers()) if (p.direct) h.send('fb-ws', snap, { to: p.id, reliable: false }); };
    T.input = (host, inp) => { const p = h.peers().find((x) => x.id === host); if (p && p.direct) h.send('fb-in', inp, { to: host }); };
    T.end = (out) => {
      h.send('fb-end', out);
      /* a cup's match (games/cup.js): the host's phone writes the result at full time; a draw is played again */
      const M = lobby && lobby.match && lobby.match();
      if (M && out && out.st && Array.isArray(out.st.score) && out.why !== 'stopped') {
        const s = out.st.score;
        if (s[0] !== s[1]) lobby.matchResult(s[0] > s[1] ? 0 : 1, s[0] + '–' + s[1]); else lobby.matchDrawn();
      }
    };
    T.setInfo = () => {};
    T.leave = () => {};
    T.on.start = onStart; T.on.state = netState; T.on.input = netHostInput; T.on.end = netEnd; T.on.gone = netGone;
    NET.T = T;
    return T;
  }

  /* KICK OFF: whoever presses it hosts; the lobby's two sides are the two kits, the empty places computer players */
  function kickOff(ctx) {
    const T = wireRound(); if (!T || !lobby || !lobby.joined()) return;
    const s = (ctx && ctx.settings) || lobby.settings();
    const gs = ((ctx && ctx.groups) || []).filter((g) => g.side === 0 || g.side === 1);
    const per = [0, 1].map((t) => { const g = gs.find((x) => x.side === t); return g ? g.ids.slice(0, 5) : []; });
    if (!per[0].length && !per[1].length) return;
    const byId = {}; ((ctx && ctx.players) || lobby.players()).forEach((p) => { byId[p.id] = p; });
    const M = lobby.match && lobby.match();
    const n = clamp(Math.max((M && M.size) || +s.size || 2, per[0].length, per[1].length), 1, 5);
    const ctl = [[], []], builds = {}, names = {};
    for (let t = 0; t < 2; t++) for (let k = 0; k < n; k++) {
      const id = per[t][k], i = t * n + k;
      ctl[t].push(id || 'ai');
      if (id) { const p = byId[id] || {}; names[i] = p.me ? lobby.name() : (p.name || 'A player'); builds[i] = p.me ? S.build : buildOf(p.x); }
    }
    const tn = [0, 1].map((t) => { const g = gs.find((x) => x.side === t); return g && g.ids.length ? g.name : ''; });
    const lv = clamp(+s.level || 0, 0, 2), len = M && M.len ? clamp(M.len * 60, 60, 600) : [120, 180, 300].includes(+s.len) ? +s.len : 180, keep = M ? true : +s.keep !== 0;
    const seed = (Math.random() * 2 ** 31) >>> 0, round = Date.now() * 10 + Math.floor(Math.random() * 10);
    const w = new World({ mode: 'match', n, level: lv, len, keepers: keep, seed, ctl, builds, names, count: 3 });
    NET.pendingWorld = { n: round, w };
    NET.size = n; NET.lv = lv; NET.len = len;
    const roster = w.players.map((p) => [p.team, p.role, p.ctl, p.name || '', ATTRS.map(([id]) => p.a[id])]);
    T.start(Object.assign({ fb: 1, n: round, size: n, len, lv, roster, tn }, M ? { watch: 1, cup: M.code } : {}));
  }
  /* a start heard: the kits take the sides' names for the match, and the lobby steps aside while it is played */
  function onStart(from, body) {
    if (!body || !body.fb || !Array.isArray(body.roster) || !lobby) return;
    const me = lobby.me(); if (!me) return;
    if (!body.roster.some((r) => Array.isArray(r) && r[2] === me) && !body.watch) {
      lobby.float((Array.isArray(body.tn) && body.tn.filter(Boolean).length === 2 ? body.tn.join(' v ') : 'A match') + ' is on: you play the next one', 4500);
      return;
    }
    const was = KITS.map((k) => k.name);
    kitNames(Array.isArray(body.tn) ? body.tn : null);
    NET.lv = clamp(+body.lv || 0, 0, 2);
    netStart(from, body);
    if (NET.round && NET.round.n === body.n && GAME.online) lobby.phase('play');
    else KITS.forEach((k, i) => { k.name = was[i]; });   // another start stood: this one is not taken
  }
  function openTogether(again) {
    wireRound();
    kitNames(null);
    if (!lobby || !lobby.joined()) { showPanel('home'); drawHome(); return; }
    showPanel(null); $('#hud').classList.remove('on');
    lobby.show();
    if (again) lobby.play();
  }
  function netLeaveRoom() { if (lobby && lobby.joined()) lobby.leave(); NET.round = null; }
  function drawTog() { if (lobby) lobby.draw(); }

  /* the lobby, made once, its Play online on keel's home above his own menu (whose Play together it replaces) */
  const frontSlot = document.createElement('div');
  { const menu = $('#home .menu'); if (menu) menu.parentNode.insertBefore(frontSlot, menu); }
  { const tog = $('#goTog'); if (tog) tog.style.display = 'none'; }
  const LV_WORDS = ['the computer plays gently.', 'the computer plays steadily.', 'the computer plays sharply.'];
  let lobby = null;
  if (window.GameLobby) lobby = window.GameLobby.make({
    game: 'football', title: 'Football', thing: 'side', play: 'Kick off', max: 10,
    settings: [
      { id: 'size', label: 'Players a side', choices: [1, 2, 3, 4, 5].map((v) => [v, v + ' a side']), def: clamp(S.match.n | 0 || 2, 1, 5), note: 'a side holds this many, more if more of you are on it; the places nobody here takes go to computer players.' },
      { id: 'level', label: 'The computer plays', choices: [[0, 'Easy'], [1, 'Steady'], [2, 'Sharp']], def: clamp(S.match.lv | 0, 0, 2), note: (v) => LV_WORDS[v] || '' },
      { id: 'len', label: 'How long', choices: [[120, '2 min'], [180, '3 min'], [300, '5 min']], def: [120, 180, 300].includes(+S.match.len) ? +S.match.len : 180, hidden: true, note: 'how long a match runs.' },
      { id: 'keep', label: 'Keepers', choices: [[1, 'With keepers'], [0, 'Open goals']], def: S.match.keep ? 1 : 0, hidden: true, note: (v) => (v ? 'the computer keeps goal for both sides.' : 'no keepers: the goals stand open.') }
    ],
    teams: {
      sides: 2, side: KITS.map((k) => ({ name: k.name, color: k.body })), alone: 'the computer', vsAlone: 'v the computer', register: true,
      echo: (s) => (s.size || 2) + ' a side · ' + (['easy', 'steady', 'sharp'][s.level] || 'steady')
    },
    mine: () => ATTRS.map(([id]) => S.build[id]),
    needReady: true,
    inviteText: 'Play Football with me: each of us on our own phone, side against side.',
    theme: { '--lb-bg': 'rgba(8,22,14,.97)', '--lb-ink': '#f3f6ee', '--lb-mute': '#b9c9bc', '--lb-line': 'rgba(243,246,238,.18)', '--lb-chip': 'rgba(243,246,238,.06)', '--lb-accent': '#ffcf3d', '--lb-on': '#1d1600', '--lb-disp': '"Barlow Condensed","Arial Narrow","Roboto Condensed",system-ui,sans-serif', '--lb-font': 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif' },
    front: { into: frontSlot, label: 'Play online', small: 'with friends, each on your own phone',
      extras: [{ label: 'Cups', small: 'enter one, or make your own', act: () => { if (window.__fbCup) window.__fbCup.list(); } }] },
    status: () => {
      const on = Date.now() - NET.seen < 2500 && GAME.kind !== 'host' && GAME.kind !== 'client';
      return on ? { line: 'a match is on', busy: 'A match is on here: you play the next one.' } : null;
    },
    onPlay: (ctx) => kickOff(ctx),
    onPhase: (p) => {
      if (p === 'invite') { wireRound(); if (!GAME.kind) showPanel(null); }
      if (p === 'front') { if (GAME.kind === 'host' || GAME.kind === 'client') leavePlay(); kitNames(null); showPanel('home'); drawHome(); }
    },
    onChange: () => {
      if (!lobby) return;
      const nm = lobby.name();
      if (nm && nm !== S.name) { S.name = nm; store('fb.name', nm); const inp = $('#nameIn'); if (inp) inp.value = nm; }
    }
  });
  if (lobby && S.name && S.name !== lobby.name()) lobby.rename(S.name);
  $('#nameIn').addEventListener('change', () => { if (lobby && S.name) lobby.rename(S.name); });
  /* a match against the computer, a drill, or Start again wears the kits' own names */
  document.addEventListener('click', (e) => { const t = e.target && e.target.closest ? e.target.closest('#mGo,[data-drill],#pAgain') : null; if (t) kitNames(null); }, true);
  const cup = window.GameCup && lobby ? window.GameCup.make({ game: 'football', title: 'Football', lobby,
    theme: { '--lb-bg': 'rgba(8,22,14,.98)', '--lb-ink': '#f3f6ee', '--lb-mute': '#b9c9bc', '--lb-line': 'rgba(243,246,238,.18)', '--lb-chip': 'rgba(243,246,238,.06)', '--lb-accent': '#ffcf3d', '--lb-on': '#1d1600', '--lb-disp': '"Barlow Condensed","Arial Narrow","Roboto Condensed",system-ui,sans-serif', '--lb-font': 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif' },
    onClose: () => { if (!GAME.kind) { showPanel('home'); drawHome(); } } }) : null;
  window.__fbLobby = lobby;
  window.__fbCup = cup;

