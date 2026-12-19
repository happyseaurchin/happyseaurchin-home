/* THE BEACH'S SIDE of Carry and Octopus, keel's games from Pull Together, each player one entity of a crowd: an ant
 * of a colony, an arm of an octopus (lane arcade-games.1, 6 Dec 2026, at David's word in chat to weft: 'Please add
 * these games too'). Inlined by scripts/build-pull-together.mjs as the last script of games/<game>/game.html; keel's
 * page stands as built, and this reads its round through the hooks the page already offers (window.__ants for Carry,
 * window.__octo for Octopus: R the round, set the settings). It adds the board around the page, never inside its
 * play: a round that scored is offered to the board at its stop (1 Many hands, two or more at the screen; 2 Alone),
 * a Board sheet on the home, and ?track=<stop>. The board is function:<game>'s: SCORED, highest first, best per player.
 * Every line on it is a claim: a round is many hands at once on ground drawn at random on the phone, so no run is
 * re-run, and the check below drops a line whose tally does not add up to its score (function:<game> 5). */
(function () {
  'use strict';
  const GAME = window.__ants ? 'carry' : window.__octo ? 'octopus' : '';
  if (!GAME) return;
  const HK = GAME === 'carry' ? window.__ants : window.__octo;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const nameOk = (v) => String(v || '').replace(/[^a-z0-9_\s-]/gi, '').replace(/\s+/g, ' ').trim().slice(0, 32);
  const FROM = nameOk(QS.get('from'));
  const plug = () => window.beachGame || null;
  const count = (k, one, many) => k + ' ' + (k === 1 ? one : many);
  const STOP_NAMES = { 1: 'Many hands', 2: 'Alone' };
  const STOP_WORDS = GAME === 'carry'
    ? { 1: 'Many hands: two or more of you, an ant each, one colony together, round one screen or on your own phones.', 2: 'Alone: one ant, and your colony around you.' }
    : { 1: 'Many hands: two to eight of you, an arm of one octopus each, round one screen or on your own phones.', 2: 'Alone: one arm of the eight is yours.' };
  const stopOfPeople = (people) => (people === 1 ? '2' : '1');

  /* ---------- the proof, the line and the check (function:<game> 5) ---------- */
  /* CARRY: ca1.<stop>.<people><mode>.<rival>.<steps>.<crumbs>-<seeds>-<berries>-<beetles>-<leaves>.<end>
     mode t one colony together (a colony each is a contest among the players, and keeps no line); rival y the grey
     rival colony on, n off; steps at sixty a second in base 36, a round 150 s at most; what the players' colony
     brought home by kind, a crumb one, a seed two, a berry four, a beetle nine, a leaf thirteen; end e at the bell,
     s stopped. OCTOPUS: oc1.<stop>.<people><spare>.<steps>.<shells>-<crabs>-<clams>.<end>
     spare f the arms nobody holds following the players' lead, h hunting too, l hanging limp; a round 120 s at most;
     what reached the mouth by kind, a shell one, a crab three, a clam six. */
  const CA = { limit: 150, pts: [1, 2, 4, 9, 13], kinds: ['crumb', 'seed', 'berry', 'beetle', 'leaf'], words: [['crumb', 'crumbs'], ['seed', 'seeds'], ['berry', 'berries'], ['beetle', 'beetles'], ['leaf', 'leaves']] };
  const OC = { limit: 120, pts: [1, 3, 6], kinds: ['shell', 'crab', 'clam'], words: [['shell', 'shells'], ['crab', 'crabs'], ['clam', 'clams']] };
  const G = GAME === 'carry' ? CA : OC;
  function parse(p) {
    const s = String(p || '').trim();
    const m = GAME === 'carry'
      ? /^ca1\.([12])\.([1-9]|1[0-2])(t)\.([yn])\.([0-9a-z]{1,5})\.(\d{1,4})-(\d{1,4})-(\d{1,4})-(\d{1,3})-(\d{1,3})\.([es])$/.exec(s)
      : /^oc1\.([12])\.([1-8])([fhl])\.([0-9a-z]{1,5})\.(\d{1,4})-(\d{1,4})-(\d{1,3})\.([es])$/.exec(s);
    if (!m) return null;
    const r = GAME === 'carry'
      ? { stop: m[1], people: +m[2], mode: m[3], rival: m[4], steps: parseInt(m[5], 36), n: [+m[6], +m[7], +m[8], +m[9], +m[10]], end: m[11] }
      : { stop: m[1], people: +m[2], spare: m[3], steps: parseInt(m[4], 36), n: [+m[5], +m[6], +m[7]], end: m[8] };
    if (stopOfPeople(r.people) !== r.stop) return null;
    const full = G.limit * 60;
    if (!(r.steps > 0) || r.steps > full + 30 || (r.end === 'e' && r.steps < full - 30)) return null;
    /* no more than two things home, or to the mouth, a second; and the seabed holds eight clams, which never come back */
    if (r.n.reduce((a, k) => a + k, 0) > 2 * r.steps / 60 + 2) return null;
    if (GAME === 'octopus' && r.n[2] > 8) return null;
    r.score = r.n.reduce((a, k, i) => a + k * G.pts[i], 0);
    return r;
  }
  function roundOf() {
    const R = HK.R; if (!R || !R.world) return null;
    const w = R.world, o = w.opt || {}, people = o.players || 1, end = w.t >= w.limit - 0.05 ? 'e' : 's', steps = Math.max(1, Math.round(w.t * 60));
    const n = G.kinds.map(() => 0);
    if (GAME === 'carry') {
      if (o.mode === 'rivals' && people > 1) return { contest: true };
      for (const e of w.events || []) if (e.kind === 'home' && e.col === 0) { const i = G.kinds.indexOf(e.item); if (i >= 0) n[i]++; }
      return { stop: stopOfPeople(people), people, mode: 't', rival: o.rival ? 'y' : 'n', steps, n, end, score: w.colonies[0].food };
    }
    for (const e of w.events || []) if (e.kind === 'eat') { const i = G.kinds.indexOf(e.item); if (i >= 0) n[i]++; }
    return { stop: stopOfPeople(people), people, spare: o.spare === 'help' ? 'h' : o.spare === 'limp' ? 'l' : 'f', steps, n, end, score: w.score };
  }
  function proofOf(r) {
    if (GAME === 'carry') return ['ca1', r.stop, r.people + r.mode, r.rival, r.steps.toString(36), r.n.join('-'), r.end].join('.');
    return ['oc1', r.stop, r.people + r.spare, r.steps.toString(36), r.n.join('-'), r.end].join('.');
  }
  /* 'SCORED 42 · 3 ants, one colony · the rival colony on · 9 crumbs, 6 seeds, 2 berries, 1 beetle · 150 s'
     'SCORED 23 · 4 arms of 8, the rest following · 8 shells, 3 crabs, 1 clam · 120 s' */
  function lineOf(r) {
    const tally = r.n.map((k, i) => (k ? count(k, G.words[i][0], G.words[i][1]) : '')).filter(Boolean).join(', ') || 'nothing yet';
    const secs = (r.end === 's' ? 'stopped at ' : '') + Math.round(r.steps / 60) + ' s';
    if (GAME === 'carry') return ['SCORED ' + r.score, (r.people === 1 ? 'one ant' : r.people + ' ants') + ', one colony', 'the rival colony ' + (r.rival === 'y' ? 'on' : 'off'), tally, secs].join(' · ');
    const rest = r.people === 8 ? 'all 8 arms' : count(r.people, 'arm', 'arms') + ' of 8, the rest ' + (r.spare === 'h' ? 'hunting too' : r.spare === 'l' ? 'limp' : 'following');
    return ['SCORED ' + r.score, rest, tally, secs].join(' · ');
  }
  /* the board's check, handed to beachGame.top: a line whose tally adds up to the score it says, at the stop it
     stands at, stands as a claim nobody re-ran (null); any other is dropped */
  function check(x) {
    const r = parse(x && x.proof);
    if (!r) return false;
    const at = x.at == null ? '' : String(x.at);
    if (at && at !== r.stop) return false;
    return Number(x.score) === r.score ? null : false;
  }
  window[GAME + 'Check'] = check;

  /* ---------- the keep: a round that scored, offered to the board at its stop ---------- */
  const scoreOf = (line) => { const m = /^SCORED\s+(\d+)/.exec(String(line || '')); return m ? +m[1] : NaN; };
  const plainLine = (line) => String(line || '').replace(/\s*·\s*proof\s+pool:\S+\s+\d+\s*$/i, '').replace(/^SCORED\s+/, '');
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* private mode */ } return null; };
  let keepName = nameOk(store(GAME + '.name'));
  function myName() { const g = plug(); let n = ''; try { n = g && g.name ? g.name() : ''; } catch (e) { n = ''; } return nameOk(n) || keepName; }
  function triesAt(stop) {
    let t = {};
    try { t = JSON.parse(store(GAME + '.tries.v1') || '{}') || {}; } catch (e) { t = {}; }
    t[stop] = (+t[stop] || 0) + 1;
    store(GAME + '.tries.v1', JSON.stringify(t));
    return t[stop];
  }
  const quiet = (el) => ['keydown', 'keyup', 'keypress'].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation()));   // the page's own keys never take a name's letters
  function offerKeep() {
    const host = $('#keepBox'); if (!host) return;
    host.innerHTML = '';
    const r = roundOf();
    if (!r) return;
    if (r.contest) { host.innerHTML = '<div class="keepB"><p class="note">A colony each is a contest among you, so it keeps no line on the board; one colony together does.</p></div>'; return; }
    keepFor(host, r, { table: r.people > 1 });
  }
  /* the keep for a round, into a box: keel's one screen (a name for the table), or, across phones, this phone's own
     octopus or colony (scripts/pull-together-phones.js), kept by each of its players under their own name */
  function keepFor(host, r, opts) {
    host.innerHTML = '';
    if (!r || !(r.score >= 1)) return;
    const proof = proofOf(r), back = parse(proof);
    if (!back || back.score !== r.score) return;   // a round the law could not stand behind is not offered
    const line = lineOf(r), g = plug(), tries = triesAt(r.stop), table = !!(opts && opts.table);
    host.innerHTML = '<div class="keepB"><h3>The board · ' + esc(STOP_NAMES[r.stop]) + '</h3>' + (g
      ? '<div class="row" style="margin-top:0"><input class="name" id="keepName" maxlength="32" autocomplete="nickname" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="' + (table ? 'A name for your table' : 'Your name') + ', or one made for you" aria-label="Your name on the board"><button class="btn" id="keepGo">Keep it</button></div>'
        + '<p class="note" id="keepNote">' + esc('Each ' + (table ? 'table' : 'player') + '’s best, kept on the beach for anyone to see: ' + r.score + ' this round.') + '</p>'
        + '<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim><ol class="bd" id="keepTop" hidden></ol>'
      : '<p class="note">The beach can’t be reached from here, so this round stays on this phone.</p>') + '</div>';
    if (!g) return;
    const inp = $('#keepName'), go = $('#keepGo'), note = $('#keepNote');
    inp.value = myName() || nameOk(opts && opts.name); quiet(inp);
    const keep = () => {
      if (go.disabled) return;
      const name = nameOk(inp.value);
      go.disabled = true; go.textContent = 'Keeping…';
      g.result({ at: r.stop, line, proof, name: name || undefined, tries: String(tries), from: FROM || undefined }).then((res) => {
        if (!res || !res.ok) {
          go.disabled = false; go.textContent = 'Keep it';
          note.textContent = res && res.quiet ? 'Not kept: that name’s key wasn’t given.' : 'Not kept: ' + ((res && res.error) || 'the beach did not answer') + '.';
          return;
        }
        go.textContent = 'Kept'; inp.disabled = true;
        if (res.name) { keepName = nameOk(res.name); inp.value = keepName; store(GAME + '.name', keepName); }
        note.textContent = res.said ? 'Kept as ' + res.name + '’s best on ' + STOP_NAMES[r.stop] + '.' : 'Kept in the room. ' + res.name + '’s best still stands: ' + plainLine(res.standing) + '.';
        boardInto($('#keepTop'), r.stop, { name: res.name, line: res.said ? line : '' });
      }, () => { go.disabled = false; go.textContent = 'Keep it'; note.textContent = 'Not kept: the beach did not answer.'; });
    };
    go.addEventListener('click', keep);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); keep(); } });
  }
  const res = $('#results');
  if (res) {
    let shown = false;
    new MutationObserver(() => {
      const vis = !res.classList.contains('off');
      if (vis && !shown) { shown = true; offerKeep(); }
      else if (!vis && shown) { shown = false; const h = $('#keepBox'); if (h) h.innerHTML = ''; }
    }).observe(res, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- the board ---------- */
  function boardInto(ol, stop, mine) {
    const g = plug();
    ol.hidden = false;
    if (!g) { ol.innerHTML = '<li class="none">The board can’t be read from here.</li>'; return; }
    ol.innerHTML = '<li class="none">Reading the board…</li>';
    g.top({ at: stop, n: 10, verify: check, fresh: true }).then((b) => {
      if (!b || !b.ok) { ol.innerHTML = '<li class="none">' + esc('The board can’t be read just now' + (b && b.error ? ': ' + b.error : '') + '.') + '</li>'; return; }
      const rows = (b.top || []).map((x) => ({ name: x.name, line: x.line, score: +x.score }));
      if (mine && mine.line) {   // a round just kept shows at once, until the fold catches up (ways:plug 2.4)
        const sc = scoreOf(mine.line), had = rows.find((x) => x.name === mine.name);
        if (!had) rows.push({ name: mine.name, line: mine.line, score: sc });
        else if (sc > had.score) { had.line = mine.line; had.score = sc; }
        rows.sort((a, c) => c.score - a.score);
      }
      if (!rows.length) { ol.innerHTML = '<li class="none">Nobody on this board yet: the first is yours.</li>'; return; }
      const names = Math.max(b.players || 0, rows.length);   // a round just kept counts before the fold has it
      ol.innerHTML = rows.slice(0, 10).map((x, i) => '<li' + (mine && x.name === mine.name ? ' class="me"' : '') + '><span>' + (i + 1) + '</span><b>' + esc(x.name) + '</b><em>' + esc(plainLine(x.line)) + '</em></li>').join('')
        + '<li class="none">' + esc(count(names, 'name', 'names') + ', each one’s best. Every score is a claim: this page checks that each adds up, and re-runs none.') + '</li>';
    }, () => { ol.innerHTML = '<li class="none">The board can’t be read just now.</li>'; });
  }
  const sheet = $('#boardSheet');
  function boardShow(stop) {
    sheet.dataset.stop = stop;
    sheet.querySelectorAll('[data-stop]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stop === stop)));
    $('#boardWhat').textContent = STOP_WORDS[stop] + ' The board keeps each one’s best score.';
    $('#boardPlay').textContent = 'Play ' + STOP_NAMES[stop].toLowerCase();
    boardInto($('#boardList'), stop, keepName ? { name: keepName } : null);
  }
  function boardOpen(stop) {
    $('#home').classList.add('off'); $('#title').style.display = 'none'; sheet.classList.remove('off');
    boardShow(stop || stopOfPeople(HK.set.people));
  }
  function boardClose() { sheet.classList.add('off'); $('#home').classList.remove('off'); $('#title').style.display = ''; }
  /* a stop is how many are at the screen, set through the page's own buttons so it keeps them as it always does */
  function toStop(stop) {
    const btns = document.querySelectorAll('#sPeople button');
    if (stop === '2' && HK.set.people !== 1 && btns[0]) btns[0].click();
    else if (stop === '1' && HK.set.people < 2 && btns[1]) btns[1].click();
  }
  if (sheet) {
    $('#boardBtn').addEventListener('click', () => boardOpen());
    $('#boardX').addEventListener('click', boardClose);
    sheet.querySelectorAll('[data-stop]').forEach((b) => b.addEventListener('click', () => boardShow(b.dataset.stop)));
    $('#boardPlay').addEventListener('click', () => { const stop = sheet.dataset.stop || '1'; boardClose(); toStop(stop); $('#start').click(); });
  }
  const track = QS.get('track');
  if (track === '1' || track === '2') toStop(track);

  /* hooks a test reads */
  window.__beach = { parse, roundOf, proofOf, lineOf, check, boardInto, boardOpen, keepFor, STOP_NAMES };
})();
