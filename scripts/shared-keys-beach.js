/* THE BEACH'S SIDE of a shared-keys game, Tank or Warlock (lane arcade-games.1, 6 Dec 2026, at David's word in chat to
 * weft: 'upload these games, integrate into beach arcade and game on happyseaurchin'). Inlined by
 * scripts/build-shared-keys.mjs as the last script of games/<game>/game.html; keel's page stands as built, and this
 * reads its round through the hooks the page already offers (window.__keys: R the round, D the deal, set the
 * settings, G the game). It adds the board around the page, never inside its play: a round that scores is offered to
 * the board at its stop (1 Many hands, two or more at the screen; 2 Alone, one person holding every key), a Board sheet
 * on the home, and ?track=<stop>. The board is function:<game>'s: SCORED, highest first, best per player. Every line on
 * it is a claim: a round is many hands at once on a field drawn at random on the phone, so no run is re-run, and the
 * check below drops a line whose tally does not add up to its score (function:<game> 5). */
(function () {
  'use strict';
  const KX = window.__keys;
  if (!KX || !KX.G || (KX.G.id !== 'tank' && KX.G.id !== 'warlock')) return;
  const G = KX.G, GAME = G.id;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const nameOk = (v) => String(v || '').replace(/[^a-z0-9_\s-]/gi, '').replace(/\s+/g, ' ').trim().slice(0, 32);
  const FROM = nameOk(QS.get('from'));
  const plug = () => window.beachGame || null;
  const count = (k, one, many) => k + ' ' + (k === 1 ? one : many);
  const BODY = GAME === 'tank' ? 'tank' : 'warlock';
  const STOP_NAMES = { 1: 'Many hands', 2: 'Alone' };
  const STOP_WORDS = {
    1: 'Many hands: two or more of you at one screen, the ' + BODY + '’s keys shared out among you.',
    2: 'Alone: one of you holding every key, two thumbs on one ' + BODY + '.'
  };
  const stopOfPeople = (people) => (people === 1 ? '2' : '1');

  /* ---------- the proof, the line and the check (function:<game> 5) ---------- */
  /* TANK: tk1.<stop>.<people><deal>.<turret><gun>.<steps>.<soldiers>-<tanks>-<bunkers>.<wave><end><armour>
     deal r at random, c chosen; turret f turns, l locked; gun f swings, x fixed, o none; steps at sixty a second in
     base 36; end h all six waves held, k knocked out, s stopped. The six waves send 8, 10, 12, 16, 18 and 22 soldiers,
     0, 0, 1, 1, 2 and 3 tanks, and 0, 1, 0, 1, 0 and 0 bunkers, so a round that reached a wave can have brought down
     no more than the waves to it sent, and all six are held only with every soldier and tank down. A soldier scores
     one, a tank five, a bunker three. */
  const T_SOLDIERS = [8, 18, 30, 46, 64, 86], T_TANKS = [0, 0, 1, 2, 4, 7], T_BUNKERS = [0, 1, 1, 2, 2, 2];
  function parseTank(p) {
    const m = /^tk1\.([12])\.(\d{1,2})([rc])\.([fl])([fxo])\.([0-9a-z]{1,6})\.(\d{1,3})-(\d{1,2})-(\d)\.([1-6])([hks])(\d{1,2})$/.exec(String(p || '').trim());
    if (!m) return null;
    const r = { stop: m[1], people: +m[2], deal: m[3], turret: m[4], gun: m[5], steps: parseInt(m[6], 36), soldiers: +m[7], tanks: +m[8], bunkers: +m[9], wave: +m[10], end: m[11], armour: +m[12] };
    const keys = 5 + (r.turret === 'f' ? 2 : 0) + (r.gun === 'f' ? 3 : r.gun === 'x' ? 1 : 0);
    if (r.people < 1 || r.people > Math.min(12, keys) || stopOfPeople(r.people) !== r.stop) return null;
    const w = r.wave - 1;
    if (r.soldiers > T_SOLDIERS[w] || r.tanks > T_TANKS[w] || r.bunkers > T_BUNKERS[w]) return null;
    if (r.end === 'h' && (r.wave !== 6 || r.soldiers !== 86 || r.tanks !== 7)) return null;
    if (r.end === 'k' && r.armour !== 0) return null;
    if (r.armour > 12 || !(r.steps > 0)) return null;
    r.score = r.soldiers + 5 * r.tanks + 3 * r.bunkers;
    return r;
  }
  /* WARLOCK: wl1.<stop>.<people><deal>.<facing>.<steps>.<ghouls>-<bats>-<brutes>-<archers>-<nests>.<room><end>
     facing o one for sword and bow (18 keys), s split into three sets of eight (24 keys); end f fell, s stopped. Room
     one breeds only ghouls, room two ghouls and bats, and from room three brutes and archers too; room r holds at most
     min(8, 2 + r) nests. A ghoul or a bat scores one, an archer two, a brute three, a nest five. */
  function parseWarlock(p) {
    const m = /^wl1\.([12])\.(\d{1,2})([rc])\.([os])\.([0-9a-z]{1,7})\.(\d{1,5})-(\d{1,5})-(\d{1,5})-(\d{1,5})-(\d{1,3})\.(\d{1,3})([fs])$/.exec(String(p || '').trim());
    if (!m) return null;
    const r = { stop: m[1], people: +m[2], deal: m[3], facing: m[4], steps: parseInt(m[5], 36), ghouls: +m[6], bats: +m[7], brutes: +m[8], archers: +m[9], nests: +m[10], room: +m[11], end: m[12] };
    if (r.people < 1 || r.people > 12 || stopOfPeople(r.people) !== r.stop) return null;
    if (r.room < 1 || !(r.steps > 0)) return null;
    if ((r.room < 2 && r.bats) || (r.room < 3 && (r.brutes || r.archers))) return null;
    let nests = 0; for (let l = 1; l <= r.room; l++) nests += Math.min(8, 2 + l);
    if (r.nests > nests) return null;
    r.monsters = r.ghouls + r.bats + r.brutes + r.archers;
    r.score = r.ghouls + r.bats + 3 * r.brutes + 2 * r.archers + 5 * r.nests;
    return r;
  }
  const parse = GAME === 'tank' ? parseTank : parseWarlock;

  /* the round just finished, as the proof keeps it, read from keel's own round */
  function roundOf() {
    const R = KX.R, D = KX.D, set = KX.set;
    if (!R || !D || !R.world) return null;
    const w = R.world, people = D.n, o = w.opt || {};
    const base = { stop: stopOfPeople(people), people, deal: set.deal === 'choose' ? 'c' : 'r', steps: Math.max(1, Math.round(R.t * 60)), score: w.score };
    if (GAME === 'tank') {
      const end = w.won ? 'h' : w.p.hp <= 0 ? 'k' : 's';
      return Object.assign(base, { turret: o.turret === 'locked' ? 'l' : 'f', gun: o.mg === 'off' ? 'o' : o.mg === 'fixed' ? 'x' : 'f',
        soldiers: w.kills.inf, tanks: w.kills.tank, bunkers: w.kills.bunker, wave: Math.max(1, w.wave), end,
        armour: end === 'k' ? 0 : Math.max(0, Math.min(12, Math.round(w.p.hp))) });
    }
    const by = { ghoul: 0, bat: 0, brute: 0, archer: 0, nest: 0 };
    for (const c of w.credits || []) if (c.kind in by) by[c.kind]++;
    return Object.assign(base, { facing: o.facing === 'split' ? 's' : 'o', ghouls: by.ghoul, bats: by.bat, brutes: by.brute, archers: by.archer, nests: by.nest,
      room: Math.max(1, w.level), end: w.p.hp <= 0 ? 'f' : 's' });
  }
  function proofOf(r) {
    if (GAME === 'tank') return ['tk1', r.stop, r.people + r.deal, r.turret + r.gun, r.steps.toString(36), r.soldiers + '-' + r.tanks + '-' + r.bunkers, r.wave + r.end + r.armour].join('.');
    return ['wl1', r.stop, r.people + r.deal, r.facing, r.steps.toString(36), [r.ghouls, r.bats, r.brutes, r.archers, r.nests].join('-'), r.room + r.end].join('.');
  }
  /* 'SCORED 61 · knocked out in wave 5 · 48 soldiers, 2 tanks, 1 bunker · 4 of you, dealt at random · 154 s' */
  function lineOf(r) {
    const who = r.people === 1 ? 'alone' : r.people + ' of you, ' + (r.deal === 'c' ? 'keys chosen' : 'dealt at random');
    const secs = Math.round(r.steps / 60) + ' s';
    if (GAME === 'tank') {
      const ended = r.end === 'h' ? 'all 6 waves held, ' + r.armour + ' of 12 armour left' : (r.end === 'k' ? 'knocked out in wave ' : 'stopped in wave ') + r.wave;
      const tally = [count(r.soldiers, 'soldier', 'soldiers'), count(r.tanks, 'tank', 'tanks'), count(r.bunkers, 'bunker', 'bunkers')].join(', ');
      const locks = [r.turret === 'l' ? 'turret locked' : '', r.gun === 'x' ? 'machine gun fixed' : r.gun === 'o' ? 'no machine gun' : ''].filter(Boolean);
      return ['SCORED ' + r.score, ended, tally, who].concat(locks, [secs]).join(' · ');
    }
    const ended = (r.end === 'f' ? 'fell in room ' : 'stopped in room ') + r.room;
    const tally = count(r.ghouls + r.bats + r.brutes + r.archers, 'monster', 'monsters') + ', ' + count(r.nests, 'nest', 'nests');
    return ['SCORED ' + r.score, ended, tally, who].concat(r.facing === 's' ? ['facing split'] : [], [secs]).join(' · ');
  }
  /* the board's check, handed to beachGame.top and by name for <beach-board verify>: a line whose tally adds up to
     the score it says, at the stop it stands at, stands as a claim nobody re-ran (null); any other is dropped */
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
    if (!r || !(r.score >= 1)) return;
    const proof = proofOf(r), back = parse(proof);
    if (!back || back.score !== r.score) return;   // a round the law could not stand behind is not offered
    const line = lineOf(r), g = plug(), tries = triesAt(r.stop), table = r.people > 1;
    host.innerHTML = '<div class="keepB"><h3>The board · ' + esc(STOP_NAMES[r.stop]) + '</h3>' + (g
      ? '<div class="row" style="margin-top:0"><input class="name" id="keepName" maxlength="32" autocomplete="nickname" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="' + (table ? 'A name for your table' : 'Your name') + ', or one made for you" aria-label="Your name on the board"><button class="btn" id="keepGo">Keep it</button></div>'
        + '<p class="note" id="keepNote">' + esc('Each ' + (table ? 'table' : 'player') + '’s best, kept on the beach for anyone to see: ' + r.score + ' this round.') + '</p>'
        + '<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim><ol class="bd" id="keepTop" hidden></ol>'
      : '<p class="note">The beach can’t be reached from here, so this round stays on this phone.</p>') + '</div>';
    if (!g) return;
    const inp = $('#keepName'), go = $('#keepGo'), note = $('#keepNote');
    inp.value = myName(); quiet(inp);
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
    boardShow(stop || stopOfPeople(KX.set.people));
  }
  function boardClose() { sheet.classList.add('off'); $('#home').classList.remove('off'); $('#title').style.display = ''; }
  /* a stop is how many are at the screen, set through the page's own buttons so it keeps them as it always does */
  function toStop(stop) {
    const btns = document.querySelectorAll('#sPeople button');
    if (stop === '2' && KX.set.people !== 1 && btns[0]) btns[0].click();
    else if (stop === '1' && KX.set.people < 2 && btns[1]) btns[1].click();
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
  window.__beach = { parse, roundOf, proofOf, lineOf, check, boardInto, boardOpen, STOP_NAMES };
})();
