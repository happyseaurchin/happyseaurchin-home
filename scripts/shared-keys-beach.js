/* THE BEACH'S SIDE of a shared-keys game, Tank or Warlock (lane arcade-games.1, 6 Dec 2026, at David's word in chat to
 * weft: 'upload these games, integrate into beach arcade and game on happyseaurchin'). Inlined by
 * scripts/build-shared-keys.mjs as the last script of games/<game>/game.html; keel's page stands as built, and this
 * reads its round through the hooks the page already offers (window.__keys: R the round, D the deal, set the
 * settings, G the game). It adds the board around the page, never inside its play: a round that scores is offered to
 * the board at its stop (1 Many hands, two or more at the screen; 2 Alone, one person holding every key), a Board sheet
 * on the home, and ?track=<stop>. The board is function:<game>'s: SCORED, highest first, best per player. Every line on
 * it is a claim the check below drops unless its tally adds up to its score (function:<game> 5), and since 7 Dec 2026
 * (lane game-scale.1, at David's word: 'Go ahead with upgrading tank and warlock') a round also keeps its GHOST
 * (games/ghost.js, ways:game-plug 1.253): keel's world is a pure function of the seed it is dealt and the keys held at each
 * sixtieth of a second, so this wraps that world, keel's engine untouched, to keep the seed and every press with its
 * step. The round can then be watched again on this phone, kept on the beach after its proof where the law's ghost line
 * and the player's plex allow, re-run by the board's check to stand as more than a claim, and opened from ?ghost=<slot>. */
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

  /* ---------- the ghost (games/ghost.js, ways:game-plug 1.253) ---------- */
  /* Every world keel's page makes for a round keeps its seed and a recorder of the keys it is stepped with; the idle
     world behind the home is marked idle as it is made and records nothing. A world made from World0 (a replay, a
     check) has no recorder. The key list is the game's own, in the order its page defines it, so a record names a key
     by its place there (Tank 10, Warlock 34). */
  const GH = window.BeachGhost || null;
  const KEYLIST = Object.keys(G.KEYS || {});
  const World0 = G.World;
  const GHOSTING = !!(GH && World0 && KEYLIST.length && KEYLIST.length <= GH.ALPHA.length);
  if (GHOSTING && !World0.__ghosted) {
    const step0 = World0.prototype.step;
    World0.prototype.step = function (dt, keys) { if (this.__rec && !this.idle) this.__rec.step(keys); return step0.call(this, dt, keys); };
    const World1 = function (opt, seed) { World0.call(this, opt, seed); this.__seed = seed >>> 0; this.__rec = GH.recorder(KEYLIST); };
    World1.prototype = World0.prototype;
    World0.__ghosted = World1.__ghosted = true;
    G.World = World1;
  }
  const BEACH_URL = () => {
    const g = plug(), b = String((g && g.beach) || 'https://beach.happyseaurchin.com').replace(/\/+$/, '');
    return /\/\.well-known\/pscale-beach$/.test(b) ? b : b + '/.well-known/pscale-beach';
  };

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
  /* a proof may carry its round's ghost after a '~': 'tk1.….4k2~g1.<seed>.<steps>.<size>.<events>' (ways:game-plug 1.253) */
  function parse(p) {
    const text = String(p || '').trim(), cut = text.indexOf('~');
    const r = (GAME === 'tank' ? parseTank : parseWarlock)(cut < 0 ? text : text.slice(0, cut));
    if (!r) return null;
    const tail = cut < 0 ? '' : text.slice(cut + 1);
    r.ghost = tail && GH && GH.decode(tail) ? tail : '';
    return r;
  }

  /* the round just finished, as the proof keeps it, read from keel's own round */
  function roundOf() {
    const R = KX.R, D = KX.D, set = KX.set;
    if (!R || !D || !R.world) return null;
    return roundFrom(R, D.n, set.deal === 'choose' ? 'c' : 'r');
  }
  /* any round, kept or played again: R is { world, t } */
  function roundFrom(R, people, deal) {
    const w = R.world, o = w.opt || {};
    const ghost = w.__rec && w.__seed != null ? w.__rec.record(w.__seed) : '';
    const base = { stop: stopOfPeople(people), people, deal, steps: Math.max(1, Math.round(R.t * 60)), score: w.score, ghost };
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
  function proofOf(r, withGhost) {
    const head = GAME === 'tank'
      ? ['tk1', r.stop, r.people + r.deal, r.turret + r.gun, r.steps.toString(36), r.soldiers + '-' + r.tanks + '-' + r.bunkers, r.wave + r.end + r.armour].join('.')
      : ['wl1', r.stop, r.people + r.deal, r.facing, r.steps.toString(36), [r.ghouls, r.bats, r.brutes, r.archers, r.nests].join('-'), r.room + r.end].join('.');
    return withGhost && r.ghost ? head + '~' + r.ghost : head;
  }
  /* the world a ghost was played in, made again: the options are the proof's own (Tank's turret and machine gun,
     Warlock's facing), the seed the ghost's; a World0 world keeps no record of its own */
  function optOf(r) {
    return GAME === 'tank'
      ? { turret: r.turret === 'l' ? 'locked' : 'free', mg: r.gun === 'o' ? 'off' : r.gun === 'x' ? 'fixed' : 'free' }
      : { facing: r.facing === 's' ? 'split' : 'shared' };
  }
  const makeWorld = (r) => (seed) => new World0(optOf(r), seed);
  const stepWorld = (w, keys) => World0.prototype.step.call(w, 1 / 60, keys);
  /* THE RE-RUN: the round played again headless from its ghost, and read back as its proof reads it; true where the
     re-run ends where the proof says, false where it does not (on another browser the last digits of sin and cos can
     differ, so a disagreement is shown as a claim, never dropped), null where there is no ghost to run */
  const reran = new Map();
  function rerunOf(r) {
    if (!GHOSTING || !r || !r.ghost) return null;
    if (reran.has(r.ghost)) return reran.get(r.ghost);
    let ok = false;
    try {
      const w = GH.rerun(r.ghost, KEYLIST, makeWorld(r), stepWorld);
      if (w) {
        const fake = { world: w, t: GH.decode(r.ghost).steps / 60 };
        const back = roundFrom(fake, r.people, r.deal);
        ok = !!back && proofOf(back) === proofOf(r);
      }
    } catch (e) { ok = false; }
    reran.set(r.ghost, ok);
    return ok;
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
     the score it says, at the stop it stands at, stands as a claim (null), and as a line that counts (true) where it
     was kept with its ghost and the round, played again from it, ends where the proof says; any other is dropped */
  function check(x) {
    const r = parse(x && (typeof x.proof === 'object' && x.proof ? x.proof.text : x.proof));
    if (!r) return false;
    const at = x.at == null ? '' : String(x.at);
    if (at && at !== r.stop) return false;
    if (Number(x.score) !== r.score) return false;
    return rerunOf(r) === true ? true : null;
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
    const watch = r.ghost ? '<div class="row" style="margin-top:0"><button class="btn" id="ghostWatch">Watch it again</button></div>' : '';
    host.innerHTML = '<div class="keepB">' + watch + '<h3>The board · ' + esc(STOP_NAMES[r.stop]) + '</h3>' + (g
      ? '<div class="row" style="margin-top:0"><input class="name" id="keepName" maxlength="32" autocomplete="nickname" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="' + (table ? 'A name for your table' : 'Your name') + ', or one made for you" aria-label="Your name on the board"><button class="btn" id="keepGo">Keep it</button></div>'
        + '<p class="note" id="keepNote">' + esc('Each ' + (table ? 'table' : 'player') + '’s best, kept on the beach for anyone to see: ' + r.score + ' this round.') + '</p>'
        + '<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim><ol class="bd" id="keepTop" hidden></ol>'
      : '<p class="note">The beach can’t be reached from here, so this round stays on this phone.</p>') + '</div>';
    if (r.ghost) $('#ghostWatch').addEventListener('click', () => replayOpen(proofOf(r, true), 'This round'));
    if (!g) return;
    const inp = $('#keepName'), go = $('#keepGo'), note = $('#keepNote');
    inp.value = myName(); quiet(inp);
    const keep = () => {
      if (go.disabled) return;
      const name = nameOk(inp.value);
      go.disabled = true; go.textContent = 'Keeping…';
      /* the ghost rides with the proof only where the law's ghost line and the player's plex allow (ways:game-plug 1.253) */
      const may = r.ghost && GHOSTING ? GH.allowed(BEACH_URL(), GAME, name) : Promise.resolve({ keep: false, why: '' });
      may.then((ok) => {
        const kept = proofOf(r, !!(ok && ok.keep));
        return g.result({ at: r.stop, line, proof: kept, name: name || undefined, tries: String(tries), from: FROM || undefined }).then((res) => ({ res, ok }));
      }).then(({ res, ok }) => {
        if (!res || !res.ok) {
          go.disabled = false; go.textContent = 'Keep it';
          note.textContent = res && res.quiet ? 'Not kept: that name’s key wasn’t given.' : 'Not kept: ' + ((res && res.error) || 'the beach did not answer') + '.';
          return;
        }
        go.textContent = 'Kept'; inp.disabled = true;
        if (res.name) { keepName = nameOk(res.name); inp.value = keepName; store(GAME + '.name', keepName); }
        const ghostWords = !r.ghost || !ok || !ok.why ? '' : ok.keep ? ' With its ghost, so anyone can watch it again.' : ' Its ghost stays on this phone: ' + ok.why + '.';
        note.textContent = (res.said ? 'Kept as ' + res.name + '’s best on ' + STOP_NAMES[r.stop] + '.' : 'Kept in the room. ' + res.name + '’s best still stands: ' + plainLine(res.standing) + '.') + ghostWords;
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
      const rows = (b.top || []).map((x) => {
        const text = x.proof && typeof x.proof === 'object' ? x.proof.text : x.proof, r = parse(text);
        return { name: x.name, line: x.line, score: +x.score, ghost: r && r.ghost ? text : '', reran: x.checked === true };
      });
      if (mine && mine.line) {   // a round just kept shows at once, until the fold catches up (ways:game-plug 1.251)
        const sc = scoreOf(mine.line), had = rows.find((x) => x.name === mine.name);
        if (!had) rows.push({ name: mine.name, line: mine.line, score: sc });
        else if (sc > had.score) { had.line = mine.line; had.score = sc; }
        rows.sort((a, c) => c.score - a.score);
      }
      if (!rows.length) { ol.innerHTML = '<li class="none">Nobody on this board yet: the first is yours.</li>'; return; }
      const names = Math.max(b.players || 0, rows.length);   // a round just kept counts before the fold has it
      const shown = rows.slice(0, 10), ghosts = shown.filter((x) => x.ghost).length;
      ol.innerHTML = shown.map((x, i) => '<li' + (mine && x.name === mine.name ? ' class="me"' : '') + '><span>' + (i + 1) + '</span><b>' + esc(x.name) + '</b><em>' + esc(plainLine(x.line))
        + (x.reran ? ' · re-run ✓' : '') + '</em>' + (x.ghost ? '<button class="btn ghostRow" data-i="' + i + '" title="Watch this round again">Watch</button>' : '') + '</li>').join('')
        + '<li class="none">' + esc(count(names, 'name', 'names') + ', each one’s best. ' + (ghosts
          ? 'A score kept with its ghost is played again here to check it (re-run ✓); every other score is a claim this page checks adds up.'
          : 'Every score is a claim: this page checks that each adds up, and re-runs a round only where it was kept with its ghost.')) + '</li>';
      ol.querySelectorAll('.ghostRow').forEach((btn) => btn.addEventListener('click', () => { const x = shown[+btn.dataset.i]; replayOpen(x.ghost, x.name + '’s round'); }));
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

  /* ---------- watching a round again: the ghost's first face (racing beside one waits for the game universe) ---------- */
  /* A sheet over everything, so the results and their keep stand untouched beneath it: a fresh world made from the
     ghost's seed and options, stepped at sixty a second with the keys the record says were held, and drawn by keel's
     own World.draw. Nothing is written; closing it stops it. */
  let RP = null;
  function replaySheet() {
    let el = $('#ghostSheet');
    if (el) return el;
    const st = document.createElement('style');
    st.textContent = '#ghostSheet{position:fixed;inset:0;z-index:60;background:rgba(5,9,18,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}'
      + '#ghostSheet.off{display:none}#ghostSheet h3{margin:0;font:700 18px "Josefin Sans",Inter,sans-serif;color:#fff;letter-spacing:.02em}'
      + '#ghostSheet .gl{margin:0;max-width:560px;text-align:center;font:500 13px Inter,sans-serif;color:#a9b6d6}'
      + '#ghostSheet canvas{border-radius:12px;background:#0b1220}'
      + '#ghostSheet .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#ghostSheet .btn[aria-pressed="true"]{outline:2px solid #ffcf7a}'
      + '.bd .ghostRow{margin-left:auto;padding:3px 10px;font-size:12px}';
    document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'ghostSheet'; el.className = 'off';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The round again');
    el.innerHTML = '<h3 id="ghostWho">The round again</h3><p class="gl" id="ghostLine"></p>'
      + '<canvas id="ghostCv" role="img" aria-label="The round, played again from its ghost"></canvas><p class="gl" id="ghostT"></p>'
      + '<div class="row"><button class="btn" data-sp="1" aria-pressed="true">1×</button><button class="btn" data-sp="2" aria-pressed="false">2×</button>'
      + '<button class="btn" data-sp="4" aria-pressed="false">4×</button><button class="btn" id="ghostAgain">From the start</button><button class="btn main" id="ghostX">Close</button></div>';
    document.body.appendChild(el);
    el.querySelectorAll('[data-sp]').forEach((b) => b.addEventListener('click', () => {
      if (RP) RP.speed = +b.dataset.sp;
      el.querySelectorAll('[data-sp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    $('#ghostAgain').addEventListener('click', () => { if (RP) replayOpen(RP.proof, RP.who); });
    $('#ghostX').addEventListener('click', replayClose);
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && RP) replayClose(); });
    return el;
  }
  function replayOpen(proof, who) {
    const r = parse(proof);
    if (!GHOSTING || !r || !r.ghost) return false;
    const player = GH.player(r.ghost, KEYLIST);
    if (!player) return false;
    const el = replaySheet(), speed = RP ? RP.speed : 1;
    if (RP && RP.raf) cancelAnimationFrame(RP.raf);
    const cv = $('#ghostCv'), dpr = Math.min(2, window.devicePixelRatio || 1), S = Math.round(Math.max(200, Math.min(560, innerWidth - 28, innerHeight - 190)));
    cv.style.width = cv.style.height = S + 'px'; cv.width = cv.height = Math.round(S * dpr);
    const ctx = cv.getContext('2d');
    const R = RP = { proof, who, player, world: makeWorld(r)(player.seed), acc: 0, last: 0, speed, raf: 0, total: r.steps / 60 };
    $('#ghostWho').textContent = who || 'The round again';
    $('#ghostLine').textContent = lineOf(r).replace(/^SCORED /, 'Scored ');
    el.classList.remove('off');
    const tick = (ts) => {
      if (RP !== R) return;
      const now = ts / 1000, dt = Math.min(0.1, Math.max(0, now - (R.last || now))); R.last = now;
      R.acc += dt * R.speed;
      let n = 0;
      while (R.acc >= 1 / 60 && !player.done() && n < 8 * R.speed) { R.acc -= 1 / 60; n++; stepWorld(R.world, player.next()); }
      if (player.done()) {
        R.acc = 0;
        /* played again here, did it end where its proof says? Within one kind of browser always; across kinds (Chrome
           against Safari) the last digits of sin and cos can differ and, rarely, grow into another round */
        if (R.same == null) { const back = roundFrom({ world: R.world, t: player.steps / 60 }, r.people, r.deal); R.same = !!back && proofOf(back) === proofOf(r); }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, S, S);
      R.world.draw(ctx, 0, 0, S / 100);
      $('#ghostT').textContent = player.done()
        ? (R.same ? 'As it ended: ' + ((R.world.outcome && R.world.outcome().head) || '') + '.'
          : 'Played again here it ended differently: it was kept on another kind of browser, which rounds its maths its own way.')
        : Math.floor(player.at() / 60) + ' s of ' + Math.round(R.total) + ' s';
      R.raf = requestAnimationFrame(tick);
    };
    R.raf = requestAnimationFrame(tick);
    return true;
  }
  function replayClose() { if (RP && RP.raf) cancelAnimationFrame(RP.raf); RP = null; const el = $('#ghostSheet'); if (el) el.classList.add('off'); }
  /* ?ghost=<slot> (ways:game-plug 1.34): the round kept at that slot of the game's room, watched again where it kept its ghost */
  const ghostSlot = QS.get('ghost');
  if (GHOSTING && ghostSlot && /^\d{1,6}$/.test(ghostSlot) && plug()) {
    plug().room({ n: 99, fresh: true }).then((rm) => {
      const line = rm && rm.ok ? (rm.lines || []).find((l) => String(l.slot) === ghostSlot) : null;
      if (line && !replayOpen(line.proof, (line.name || 'A player') + '’s round')) {
        const n = $('#peopleNote'); if (n) n.textContent = 'That round was kept without its ghost, so it can’t be watched again.';
      }
    }, () => {});
  }

  /* hooks a test reads */
  window.__beach = { parse, roundOf, proofOf, lineOf, check, boardInto, boardOpen, STOP_NAMES, rerunOf, replayOpen, replayClose, KEYLIST, GHOSTING };
})();
