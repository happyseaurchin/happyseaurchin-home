// mindflow/live — what a talk says, behind the speaker as he talks.
//
// The image cloud (the default): the words and ideas grow as live pictures, placed by Mindflow's rules
// (cloud.js), each idea drawn as a motif lifted from the films (motifs/), and the Mac's Haiku composes
// pictures from them. ?mode=films shows the films instead, one whole film at a time, chosen from the words.
//
//   ?source=wss://<host>   follow the Mac: verso's host (stage mode) hears the phone through whisper,
//                          chooses by keywords and by Haiku, and sends {heard}, {film} and {compose} here
//   ?listen                hear this room through this computer's own microphone (Chrome's speech
//                          recognition), by keywords alone: no key ever lives on this computer
//   ?talk=<its words>      follow a Convo talk from the beach, each line as it lands, by keywords alone:
//                          no microphone and no key here (&replay plays it from its start, &speed=4 faster); a private
//                          talk is opened with its own key, after a # (#k=<the key>) or typed in
//   ?mode=films            the films, one at a time, instead of the cloud
//   ?hold=30               (films) the least seconds a film stays before a weaker match may replace it
//   ?film=<name>           open on one film (to check it on the projector)
//   ?debug                 show why each film was chosen, or what the cloud holds
//   ?light                 a pale ground and darker inks, for a screen that washes out dark; the phone can switch every screen
//
// A film picked on the phone shows over the cloud for 90 s; the phone can clear every screen. Keys: f fullscreen,
// 0 back to the words (the cloud), a back to the chooser, c clear this screen.

const params = new URLSearchParams(location.search);
const view = params.get('mode') === 'films' ? 'films' : 'cloud';
const theme = params.has('light') || params.get('theme') === 'light' ? 'light' : 'dark';   // ?light: a pale ground
const HOLD_MS = (parseFloat(params.get('hold')) || 30) * 1000;
const MANUAL_MS = 90 * 1000;       // a pick from the phone holds the screen this long against the chooser
const STRONG_GAP_MS = 15 * 1000;   // even a strong match waits this long after the last change
const PENDING_MS = 25 * 1000;      // a match the hold kept back still counts this long
const MIN_PLAY_MS = 60 * 1000;     // a film plays at least this long before it may fade to the words ...
const QUIET_MS = 100 * 1000;       // ... once its idea has gone unheard this long
const WINDOW_MS = 30 * 1000;       // the words the keyword chooser weighs
const FADE_S = 12;                 // a mention's weight falls by e every this many seconds

const stage = document.getElementById('stage');
const captionEl = document.getElementById('caption');
const dotEl = document.getElementById('dot');
const startBtn = document.getElementById('start');
const debugEl = document.getElementById('debug');

// ── The catalogue: concepts → films ────────────────────────

let catalogue = { concepts: [], films: {} };
let matchers = [];

function norm(s) {
  return s.toLowerCase().replace(/→/g, ' to ').replace(/[^a-z0-9]+/g, ' ').trim();
}

async function loadCatalogue() {
  try {
    catalogue = await (await fetch('catalogue.json', { cache: 'no-store' })).json();
  } catch (e) {
    console.warn('no catalogue', e);
  }
  matchers = (catalogue.concepts || []).map(c => ({
    films: c.films,
    words: Object.entries(c.words).map(([w, weight]) => ({
      weight,
      re: new RegExp('(^| )' + norm(w).split(' ').join(' ?') + '(s|es)?(?= |$)', 'g'),
    })),
  }));
}

function known(film) {
  return !catalogue.films || !Object.keys(catalogue.films).length || film in catalogue.films;
}

// ── The keyword chooser (?listen; the Mac runs the same one, and Haiku beside it) ──

const heard = [];   // {t, text} — the recent phrases, normalised

function chooseFromWords(phrase) {
  const t = Date.now();
  heard.push({ t, text: norm(phrase) });
  while (heard.length && t - heard[0].t > WINDOW_MS) heard.shift();
  const latest = [];
  const scores = matchers.map(m => {
    let s = 0, last = 0;
    heard.forEach((h, i) => {
      const k = Math.exp(-(t - h.t) / 1000 / FADE_S);
      for (const w of m.words) {
        const n = (h.text.match(w.re) || []).length;
        if (n) { s += n * w.weight * k; if (i === heard.length - 1) last += n * w.weight; }
      }
    });
    latest.push(last);
    return s;
  });
  const order = scores.map((s, i) => i).sort((a, b) => scores[b] - scores[a]);
  const best = order[0];
  if (best === undefined || scores[best] < 0.6 || !latest[best]) return;   // answer what was just said
  const strong = scores[best] >= 2.2 && scores[best] - (scores[order[1]] || 0) >= 1.0;
  propose({ type: 'film', films: matchers[best].films, strong, why: 'words', phrase, score: +scores[best].toFixed(2) });
}

// ── Keeping it calm: what is shown, and for how long ───────

const shownAt = new Map();          // film → when it was last shown
let cur = { film: null, since: 0, heardAt: 0 };
let manualUntil = 0;
let pending = null;
let lastChange = 0;
let lastProposal = null;

function pickFilm(films) {
  const t = Date.now();
  films = films.filter(known);
  if (!films.length) return null;
  if (cur.film && films.includes(cur.film)) return cur.film;
  const fresh = films.filter(f => !shownAt.has(f) || t - shownAt.get(f) > 10 * 60 * 1000);
  if (fresh.length) return fresh[0];
  return [...films].sort((a, b) => shownAt.get(a) - shownAt.get(b))[0];
}

function propose(p) {
  const t = Date.now();
  lastProposal = Object.assign({ at: t }, p);
  if (view === 'cloud') {                       // the cloud: a pick from the phone shows its film a while; the chooser feeds the cloud
    if (p.why === 'release') { manualUntil = 0; if (cur.film) show(null); }
    else if (p.why === 'manual') { manualUntil = t + MANUAL_MS; if ((p.film || null) !== cur.film) show(p.film || null); }
    else CLOUD.idea(p);
    return;
  }
  if (p.why === 'release') { manualUntil = 0; return; }
  if (p.why === 'manual') {
    manualUntil = t + MANUAL_MS;
    pending = null;
    if ((p.film || null) !== cur.film) show(p.film || null);
    else cur.heardAt = t;
    return;
  }
  if (t < manualUntil) return;
  const film = pickFilm(p.films && p.films.length ? p.films : (p.film ? [p.film] : []));
  if (!film) return;
  if (film === cur.film) { cur.heardAt = t; pending = null; return; }
  const held = t - cur.since;
  if (!cur.film || held >= HOLD_MS || (p.strong && t - lastChange >= STRONG_GAP_MS)) {
    pending = null;
    show(film);
  } else {
    pending = { film, at: t };
  }
}

setInterval(() => {
  const t = Date.now();
  if (view === 'cloud') {
    if (cur.film && t >= manualUntil) show(null);
  } else if (t >= manualUntil) {
    if (pending && t - pending.at > PENDING_MS) pending = null;
    if (pending && cur.film && t - cur.since >= HOLD_MS) {
      const f = pending.film;
      pending = null;
      if (f !== cur.film) show(f);
    } else if (cur.film && t - cur.since >= MIN_PLAY_MS && t - cur.heardAt >= QUIET_MS) {
      show(null);
    }
  }
  if (debugEl.style.display === 'block') showDebug();
}, 1000);

// ── Showing a film: a new frame fades in over the old ──────

let gen = 0;

function show(film) {
  const t = Date.now();
  lastChange = t;
  cur = { film, since: t, heardAt: t };
  if (film) shownAt.set(film, t);
  document.body.classList.toggle('film-on', !!film);
  if (view === 'cloud') CLOUD.visible(!film);
  retarget();
  const my = ++gen;
  const olds = [...stage.children];
  const retire = () => olds.forEach(el => { el.classList.remove('on'); setTimeout(() => el.remove(), 3000); });
  if (!film) { retire(); return; }
  const still = /\.(jpe?g|png|webp)$/i.test(film);
  const el = document.createElement(still ? 'img' : 'iframe');
  el.className = 'film';
  if (!still) { el.setAttribute('tabindex', '-1'); el.setAttribute('aria-hidden', 'true'); }
  el.src = '/animations/' + film + (still ? '' : '.html');
  let done = false;
  const reveal = () => {
    if (done || my !== gen) return;
    done = true;
    el.classList.add('on');
    retire();
  };
  el.addEventListener('load', () => setTimeout(reveal, still ? 100 : 900));
  setTimeout(reveal, 7000);   // a slow load still crossfades
  stage.appendChild(el);
}

// ── The caption: the phrase just said ──────────────────────

let captionTimer = 0;

function caption(text, interim) {
  const ws = text.trim().split(/\s+/);
  captionEl.textContent = ws.length > 18 ? '… ' + ws.slice(-18).join(' ') : text.trim();
  captionEl.classList.toggle('interim', !!interim);
  captionEl.classList.remove('hint');
  captionEl.classList.add('on');
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => captionEl.classList.remove('on'), 9000);
}

function hint(text) {
  captionEl.textContent = text;
  captionEl.classList.add('on', 'hint');
}

// ── The drift: recent words, in the look of mindflow/basic ─

const STOP_WORDS = new Set([
  'i','me','my','myself','we','our','ours','ourselves','you','your','yours',
  'yourself','yourselves','he','him','his','himself','she','her','hers',
  'herself','it','its','itself','they','them','their','theirs','themselves',
  'what','which','who','whom','this','that','these','those','am','is','are',
  'was','were','be','been','being','have','has','had','having','do','does',
  'did','doing','a','an','the','and','but','if','or','because','as','until',
  'while','of','at','by','for','with','about','against','between','through',
  'during','before','after','above','below','to','from','up','down','in',
  'out','on','off','over','under','again','further','then','once','here',
  'there','when','where','why','how','all','both','each','few','more','most',
  'other','some','such','no','nor','not','only','own','same','so','than',
  'too','very','s','t','can','will','just','don','should','now','d','ll',
  'm','o','re','ve','y','ain','aren','couldn','didn','doesn','hadn','hasn',
  'haven','isn','ma','mightn','mustn','needn','shan','shouldn','wasn',
  'weren','won','wouldn','um','uh','like','yeah','okay','right','well',
  'actually','basically','literally','thing','things','got','get','going',
  'gonna','kind','sort','really','know','think','mean','want','need','say',
  'said','would','could','also','even','much','way','something','just',
  'that\'s','it\'s','i\'m','don\'t','can\'t','let','quite','worked',
  'questioned','developed','share','deep','make','made','take','took',
  'came','come','give','gave','put','still','called','back','another',
  'first','last','great','long','little','old','new','big','part','used',
  'asked','asks','exist','exists','explored','challenged','provides',
  'created','whether','become','becomes','around','always','must',
  'many','might','along','across','through','within','without','every',
  'never','often','perhaps','rather','since','though','however','already',
  'seems','seem','trying','tried','done','went','goes','seen','look',
  'looks','looking','found','help','helps','keeps','kept','left',
  'told','tell','says','set','show','shows','shown','started','start',
  'turned','different','important','possible','sure','enough','able',
  'point','points','fact','case','number','place','world','people',
  'work','year','years','hand','hands','home','life','since','those',
  'you\'re','we\'re','they\'re','there\'s','what\'s','let\'s','i\'ve','we\'ve','isn\'t','doesn\'t'
]);
const PALETTE = ['#5a9bf5','#7ebc8a','#f4c873','#e87c7c','#9b88ce','#6abebe','#f49b7a','#ab8fd0','#7bafc8','#c8a47b','#8bbe7b','#be7b9b'];

const canvas = document.getElementById('drift');
const ctx = canvas.getContext('2d');
const words = new Map();
const sentences = [];
let lastWord = null;
let colorIdx = 0;
let alpha = 1;

function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
addEventListener('resize', () => { resize(); retarget(); });
resize();

function region() {
  const h = innerHeight;
  return document.body.classList.contains('film-on')
    ? { top: h * 0.875, bottom: h * 0.985, alpha: 0.42, max: 24, grow: 3 }   // faint, beneath the caption
    : { top: h * 0.05, bottom: h * 0.79, alpha: 1, max: 72, grow: 8 };       // the words alone
}

function addWords(text) {
  const t = Date.now();
  const toks = text.toLowerCase().replace(/[^\w\s'-]/g, '').split(/\s+/).filter(w => w.length > 1 && !STOP_WORDS.has(w));
  if (!toks.length) return;
  sentences.push(toks);
  if (sentences.length > 20) sentences.shift();
  const r = region();
  for (const tok of toks) {
    let w = words.get(tok);
    if (w) {
      w.freq++; w.last = t; w.pulse = 1.3;
    } else {
      const base = lastWord || { x: innerWidth / 2, y: (r.top + r.bottom) / 2 };
      w = { text: tok, freq: 1, x: base.x + (Math.random() - 0.5) * 200, y: base.y + (Math.random() - 0.5) * (r.bottom - r.top) * 0.4,
            vx: 0, vy: 0, tx: base.x, ty: base.y, size: 12, op: 0, color: PALETTE[colorIdx++ % PALETTE.length], last: t, pulse: 1 };
      words.set(tok, w);
    }
    lastWord = w;
  }
  if (words.size > 70) {
    [...words.values()].sort((a, b) => a.last - b.last).slice(0, words.size - 70).forEach(w => words.delete(w.text));
  }
  retarget();
}

function retarget() {
  const r = region();
  const cx = innerWidth / 2, cy = (r.top + r.bottom) / 2;
  const co = new Map();
  for (const s of sentences) {
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      if (s[i] === s[j]) continue;
      const key = s[i] < s[j] ? s[i] + '|' + s[j] : s[j] + '|' + s[i];
      co.set(key, (co.get(key) || 0) + 1);
    }
  }
  for (const w of words.values()) {
    let tx = 0, ty = 0, n = 0;
    for (const [key, c] of co) {
      const [a, b] = key.split('|');
      const o = a === w.text ? words.get(b) : b === w.text ? words.get(a) : null;
      if (o) { tx += o.x * c; ty += o.y * c; n += c; }
    }
    if (n) { w.tx = (tx / n) * 0.4 + cx * 0.6; w.ty = (ty / n) * 0.4 + cy * 0.6; }
    else { w.tx = w.x * 0.7 + cx * 0.3; w.ty = Math.min(r.bottom, Math.max(r.top, w.y)) * 0.7 + cy * 0.3; }
  }
}

function step() {
  const r = region();
  const t = Date.now();
  const W = innerWidth;
  const arr = [...words.values()];
  for (const w of arr) {
    const age = (t - w.last) / 1000;
    let size = Math.min(r.max, Math.max(12, 12 + w.freq * Math.pow(0.95, age) * r.grow));
    let op = 1;
    if (age > 60) {
      const d = (age - 60) / 120;
      op = Math.max(0.15, 1 - d);
      size = Math.max(10, size * Math.max(0.5, 1 - d * 0.5));
    }
    w.vx += (w.tx - w.x) * 0.0015;
    w.vy += (w.ty - w.y) * 0.0015;
    w.vx *= 0.733; w.vy *= 0.733;
    w.x += w.vx; w.y += w.vy;
    w.op += (op - w.op) * 0.05;
    w.size += (size - w.size) * 0.06;
    if (w.pulse > 1) { w.pulse += (1 - w.pulse) * 0.1; if (w.pulse < 1.01) w.pulse = 1; }
    const half = w.text.length * w.size * 0.32;
    if (w.x < 20 + half) { w.x = 20 + half; w.vx *= -0.5; }
    if (w.x > W - 20 - half) { w.x = W - 20 - half; w.vx *= -0.5; }
    if (w.y < r.top + w.size / 2) w.y += (r.top + w.size / 2 - w.y) * 0.06;          // glide, never jump, into the region
    if (w.y > r.bottom - w.size / 2) w.y += (r.bottom - w.size / 2 - w.y) * 0.06;
  }
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const a = arr[i], b = arr[j];
      if (a.op < 0.2 && b.op < 0.2) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const mx = (a.text.length * a.size + b.text.length * b.size) * 0.3 + 8;
      const my = (a.size + b.size) * 0.6 + 4;
      if (Math.abs(dx) < mx && Math.abs(dy) < my) {
        const px = (dx === 0 ? 1 : Math.sign(dx)) * (mx - Math.abs(dx)) * 0.015;
        const py = (dy === 0 ? 1 : Math.sign(dy)) * (my - Math.abs(dy)) * 0.015;
        a.vx -= px; a.vy -= py; b.vx += px; b.vy += py;
      }
    }
  }
  alpha += (r.alpha - alpha) * 0.03;
}

function render() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const w of words.values()) {
    if (w.op < 0.01) continue;
    ctx.font = `${w.size * w.pulse}px 'SF Mono', 'Fira Code', Consolas, monospace`;
    ctx.fillStyle = w.color;
    ctx.globalAlpha = w.op * alpha;
    ctx.fillText(w.text, w.x, w.y);
  }
  ctx.globalAlpha = 1;
}

if (view === 'films') {
  (function animate() {
    step();
    render();
    requestAnimationFrame(animate);
  })();
  setInterval(retarget, 2000);
}

// ── What was heard ─────────────────────────────────────────

function heardPhrase(text) {
  if (!text || !text.trim()) return;
  caption(text);
  if (view === 'cloud') { CLOUD.hear(text); return; }
  addWords(text);
  if (mode === 'listen' || mode === 'talk') chooseFromWords(text);
}

// ── Source 1: the Mac (?source=wss://…) ────────────────────

function setDot(state) {
  dotEl.className = state;
  clearTimeout(setDot.timer);
  if (state === 'live') setDot.timer = setTimeout(() => dotEl.classList.add('quiet'), 10000);
}

function follow(url) {
  let delay = 1000, caughtUp = false;
  const open = () => {
    let ws;
    try { ws = new WebSocket(url); } catch (e) { hint('That source is not a socket address: ' + url); return; }
    ws.onopen = () => { delay = 1000; setDot('live'); ws.send(JSON.stringify({ type: 'screen' })); };
    ws.onmessage = e => {
      let m;
      try { m = JSON.parse(e.data); } catch (err) { return; }
      const kind = m.type || m.event;
      if (kind === 'heard') heardPhrase(m.text);
      else if (kind === 'film') propose(m);
      else if (kind === 'compose') { if (view === 'cloud') CLOUD.compose(m); }
      else if (kind === 'clear') clearScreen();
      else if (kind === 'theme') follow.theme(m.theme);
      else if (kind === 'state' && !caughtUp) {
        caughtUp = true;
        (m.recent || []).forEach(view === 'cloud' ? CLOUD.hear : addWords);
        if (m.film) propose(m.film);
        if (m.compose && view === 'cloud') CLOUD.compose(m.compose);
        if (m.theme) follow.theme(m.theme);
      }
    };
    ws.onclose = () => { setDot('lost'); setTimeout(open, delay); delay = Math.min(delay * 2, 10000); };
    ws.onerror = () => ws.close();
  };
  open();
}

follow.theme = t => {                 // the phone chose a ground for every screen: come back in it
  if ((t === 'light' ? 'light' : 'dark') === theme) return;
  const u = new URL(location.href);
  u.searchParams.delete('light'); u.searchParams.delete('theme');
  if (t === 'light') u.searchParams.set('theme', 'light');
  location.replace(u.href);
};

function clearScreen() {               // a clean screen: the cloud, the words, any film picked, the caption
  if (cur.film) { manualUntil = 0; show(null); }
  if (view === 'cloud') CLOUD.clear();
  else { words.clear(); sentences.length = 0; lastWord = null; }
  heard.length = 0;
  captionEl.classList.remove('on');
}

// ── Source 2: this computer's own microphone (?listen) ─────

function listen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { hint('This browser cannot hear: open the page in Chrome, or follow the Mac with ?source=wss://…'); return; }
  let recognition = null, isListening = false;
  const begin = () => {
    recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = params.get('lang') || 'en-GB';
    recognition.onresult = event => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) heardPhrase(transcript);
        else interim += transcript;
      }
      if (interim) caption(interim, true);
    };
    recognition.onerror = event => {
      if (event.error === 'no-speech') return;   // normal, just silence
      console.warn('Speech error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        isListening = false;
        setDot('lost');
        hint('The microphone was refused: allow it for this page, then reload.');
      }
    };
    recognition.onend = () => {
      // auto-restart if we're still supposed to be listening
      if (!isListening) return;
      try { recognition.start(); } catch (e) { setTimeout(begin, 400); }
    };
    recognition.start();
    isListening = true;
    setDot('live');
  };
  startBtn.style.display = 'block';
  startBtn.onclick = () => { startBtn.style.display = 'none'; captionEl.classList.remove('on'); begin(); };
  hint('Click Listen, and allow the microphone.');
}

// ── Source 3: a Convo talk on the beach (?talk=<its words>) ─
//
// 11 Dec 2026, lane convo-view.1, at David's word ('I'm wondering if we could hook that up through the Convo. So you
// could tap on it and then you can see the presentation'): what a talk says, read from its own blocks as each line
// lands, the talk itself, convo:<words>, every line at its second (function:convo 5; an older talk, every voice's mirror
// convo:<words>:voice-<id>, the voices as its law names them at 1 and 4), read as anyone reads the beach. No microphone
// and no key here: the phones of the talk do the hearing, one at a table or several, apart or together (function:convo 5.1). Arriving, the talk's last two minutes seed the
// images, and each line after is heard as it lands, once, in the order it was said. &replay plays the talk from its
// start instead, a silence kept to six seconds at most (&speed=4, four times as fast). Framed in /convo (&framed), a
// line that phone writes is passed in at once ({convo: 'landed', block}), and Escape closes the frame.

const BEACH_WIRE = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const TALK = {
  words: String(params.get('talk') || '').toLowerCase().trim().replace(/^convo[-:]/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40),
  fam: '', live: false, one: false, lawText: '', lawAt: 0, voices: new Map(), seen: new Set(), newest: 0, begun: false,
  timer: 0, busy: false, again: false, sealed: false, lock: null, tried: null,
};
const SEED_MS = 2 * 60 * 1000;   // arriving, the talk's last two minutes seed the images
const REPLAY = params.has('replay'), SPEED = Math.min(60, Math.max(0.25, parseFloat(params.get('speed')) || 1));
const FRAMED = params.has('framed') && window.parent !== window;
const REPLAYING = [];
let replayBusy = false;
const talkName = () => TALK.words.replace(/-/g, ' ');

// A PRIVATE TALK (25 Dec 2026, lane sealed-and-writing.1; /convo-seal.js): its law names the colour its lines are sealed
// in, and they are opened here with the talk's key: the one /convo around this frame holds, the one the address carried
// after its #, or the one typed into the box shown in the images' place. This page keeps no key: opened again, it asks.
const keyBox = document.getElementById('key');
const colourTree = async block => (await readTalkBlock(block)).tree || null;
function opened(lock) { TALK.lock = lock; keyBox.style.display = 'none'; TALK.voices.forEach(v => { v.last = ''; }); }
async function openTalk() {
  if (!window.convoSeal) { hint('This talk is private, and its seal did not load: open this page again.'); return; }
  let hand = '';
  try { hand = FRAMED ? parent.convoHand.talk().key || '' : ''; } catch (e) {}
  if (TALK.tried !== hand) {
    const lock = await convoSeal.here(TALK.fam, colourTree, hand);
    TALK.tried = hand;
    if (lock) return opened(lock);
  }
  if (keyBox.style.display === 'flex') return;
  keyBox.style.display = 'flex';
  hint('“' + talkName() + '” is a private talk: its key opens its images.');
}
if (window.convoSeal) convoSeal.box(keyBox, () => TALK.fam, colourTree, lock => { opened(lock); return talkCycle(); });
else keyBox.onsubmit = e => e.preventDefault();

async function readTalkBlock(block, last) {   // a 304 when nothing changed, so a read every second and a half costs little
  const r = await fetch(BEACH_WIRE + '?block=' + encodeURIComponent(block), { cache: 'no-cache', headers: { Accept: 'application/json' } });
  if (r.status === 404) return { missing: true };
  if (!r.ok) throw new Error('the beach answered ' + r.status);
  const text = await r.text();
  return text === last ? { same: true } : { text, tree: JSON.parse(text) };
}

// a voice's lines: each place at or below the second (thirteen digits deep, the floor at ten) whose _ is words
function talkLines(tree) {
  const out = [];
  const walk = (n, digits) => {
    if (!n || typeof n !== 'object') return;
    if (digits.length >= 13 && typeof n._ === 'string') out.push({ digits, words: n._, ms: Date.parse(n[6]) || 0 });
    for (const k of Object.keys(n)) {
      if (k === '_') { if (digits.length < 13 && n._ && typeof n._ === 'object') walk(n._, digits + '0'); }
      else if (/^[1-9]$/.test(k)) walk(n[k], digits + k);
    }
  };
  walk(tree, '');
  return out;
}

function addTalkVoice(id) {
  if (!id || !TALK.fam || TALK.voices.has(id) || TALK.voices.has('talk')) return;   // a talk that is one block holds every phone's lines
  TALK.voices.set(id, { id, block: TALK.fam + ':voice-' + id, last: '', missing: false, checkedAt: 0 });
}

// the voices as the talk's law names them: at 1 who each voice is, at 4 its phones (a phone joined is voice-j<n>);
// its 3 says whether it is recording
async function readTalkLaw() {
  TALK.lawAt = Date.now();
  const got = await readTalkBlock('function:' + TALK.fam, TALK.lawText);
  if (got.missing) { TALK.fam = ''; TALK.live = false; return; }   // taken down with its key: wait, as for a talk not yet begun
  if (got.tree) { TALK.one = got.tree._ === 'function:convo'; TALK.sealed = /^SEALED IN colour:convo-/.test(got.tree[1]); }
  if (TALK.one) { TALK.lawText = got.text || TALK.lawText; return readTalkRoot(); }
  if (got.same) return;
  TALK.lawText = got.text;
  const law = got.tree || {};
  const named = [law[1], law[4]].filter(s => typeof s === 'string').map(s => s.split(/\.\s+A voice[’']s mirror/)[0]).join(' ');
  for (const m of named.matchAll(/\bvoice-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) addTalkVoice(m[1]);
  TALK.live = /recording since/i.test(typeof law[3] === 'string' ? law[3] : '');
}

// A TALK THAT IS ONE BLOCK under its own name (17 Dec 2026, lane convo-one-block.1; function:convo 5): its law is
// the one line function:convo, its words stand in the talk itself, each line at its second, and its root says whether
// it records now. Where each keeps their own words, the talk holds none and its root names each voice's own mirror,
// read as before; a joined phone's mirror is never read beside the talk, which already holds its lines.
async function readTalkRoot() {
  const r = await fetch(BEACH_WIRE + '?block=' + encodeURIComponent(TALK.fam) + '&spindle=0', { cache: 'no-cache', headers: { Accept: 'application/json' } });
  if (!r.ok) return;
  let n = await r.json().catch(() => null);
  for (let i = 0; i < 12 && n && typeof n === 'object'; i++) n = n._;
  const root = typeof n === 'string' ? n : '';
  TALK.live = /recording (on another phone )?since/i.test(root);
  if (/its words each speaker[’']s own/.test(root)) {
    TALK.voices.delete('talk');
    for (const m of root.matchAll(/:voice-([a-z0-9]+(?:-[a-z0-9]+)*) \(/g)) addTalkVoice(m[1]);
  } else if (!TALK.voices.has('talk')) {
    TALK.voices.clear();
    TALK.voices.set('talk', { id: 'talk', block: TALK.fam, last: '', missing: false, checkedAt: 0 });
  }
}

async function talkCycle() {
  if (TALK.busy) { TALK.again = true; return; }
  TALK.busy = true;
  clearTimeout(TALK.timer);
  try {
    if (!TALK.fam) {
      for (const fam of ['convo:' + TALK.words, 'convo-' + TALK.words]) {
        if ((await readTalkBlock('spine:' + fam)).missing) continue;
        TALK.fam = fam; TALK.lawText = ''; TALK.lawAt = 0; TALK.one = false; TALK.voices.clear();
        TALK.sealed = false; TALK.lock = null; TALK.tried = null;
        break;
      }
      if (!TALK.fam) { setDot('lost'); if (!TALK.begun) hint('Waiting for the talk “' + talkName() + '” to begin.'); return; }
    }
    if (!TALK.lawAt || Date.now() - TALK.lawAt > (TALK.live ? 5000 : 20000)) await readTalkLaw();
    if (!TALK.fam) return;
    if (TALK.sealed && !TALK.lock) { await openTalk(); if (!TALK.lock) { setDot('lost'); return; } }
    const fresh = [];
    let failed = false;
    await Promise.all(Array.from(TALK.voices.values()).map(async v => {
      if (v.missing && Date.now() - v.checkedAt < 15000) return;   // named in the law, its block not yet standing
      let got;
      try { got = await readTalkBlock(v.block, v.last); } catch (e) { failed = true; return; }
      v.checkedAt = Date.now();
      v.missing = !!got.missing;
      if (!got.tree) return;
      const tree = TALK.lock ? await convoSeal.tree(TALK.lock, got.tree, true) : got.tree;
      v.last = got.text;
      talkLines(tree).forEach(l => {
        const k = v.id + '|' + l.digits;
        if (!TALK.seen.has(k)) { TALK.seen.add(k); fresh.push(l); }
      });
    }));
    fresh.sort((a, b) => a.ms - b.ms || (a.digits < b.digits ? -1 : a.digits > b.digits ? 1 : 0));
    if (fresh.length && !TALK.live) TALK.lawAt = 0;   // words while it read as paused: its state, again at once
    setDot(failed ? 'lost' : 'live');
    talkHeard(fresh);
  } catch (e) {
    setDot('lost');
  } finally {
    TALK.busy = false;
    const wait = TALK.again ? 0 : document.hidden ? 12000 : TALK.live || REPLAYING.length ? 1500 : TALK.fam ? 8000 : 5000;
    TALK.again = false;
    TALK.timer = setTimeout(talkCycle, wait);
  }
}

function talkHeard(fresh) {
  if (REPLAY) {
    if (!TALK.begun) { TALK.begun = true; if (!fresh.length) hint('Nothing said in “' + talkName() + '” yet.'); }
    REPLAYING.push(...fresh);
    replayNext();
    return;
  }
  if (!TALK.begun) {   // arriving: the last two minutes said seed the images, quietly
    TALK.begun = true;
    const newest = fresh.length ? fresh[fresh.length - 1].ms : 0;
    fresh.filter(l => l.ms >= newest - SEED_MS).forEach(l => view === 'cloud' ? CLOUD.hear(l.words) : addWords(l.words));
    TALK.newest = newest;
    hint(TALK.live ? 'Following “' + talkName() + '”: its images grow as it is said.' : '“' + talkName() + '” is paused: its images grow while it is said.');
    return;
  }
  fresh.forEach(l => {
    if (l.ms && TALK.newest && l.ms < TALK.newest - SEED_MS) return;   // an old line of a voice found late is not news
    SAID.push(l.words);
    TALK.newest = Math.max(TALK.newest, l.ms);
  });
  sayNext();
}

// lines that land together, two phones speaking at once, are heard in turn, each caption held a moment, so every
// voice is seen; a line on its own is heard at once
const SAID = [];
let saidBusy = false;
function sayNext() {
  if (saidBusy || !SAID.length) return;
  saidBusy = true;
  heardPhrase(SAID.shift());
  setTimeout(() => { saidBusy = false; sayNext(); }, 1200);
}

function replayNext() {   // the talk from its start, at its own pace, a silence kept to six seconds at most
  if (replayBusy || !REPLAYING.length) return;
  replayBusy = true;
  const l = REPLAYING.shift(), next = REPLAYING[0];
  heardPhrase(l.words);
  const gap = next && next.ms && l.ms ? Math.min(Math.max(next.ms - l.ms, 0), 6000) : 2500;
  setTimeout(() => { replayBusy = false; replayNext(); }, Math.max(250, gap / SPEED));
}

addEventListener('message', e => {   // from /convo, around this frame: a line it wrote has landed
  if (e.origin !== location.origin || !e.data || e.data.convo !== 'landed' || mode !== 'talk') return;
  const m = /:voice-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(String(e.data.block || ''));
  if (m && TALK.fam && String(e.data.block).indexOf(TALK.fam + ':') === 0) addTalkVoice(m[1]);
  talkCycle();
});

// ── Keys, the cursor, the debug line ───────────────────────

addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.key !== 'Escape') return;      // a key being typed
  if (e.key === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
  else if (e.key === 'Escape' && FRAMED && !document.fullscreenElement) parent.postMessage({ convo: 'images-close' }, location.origin);
  else if (e.key === '0' || e.key === 'Escape') propose({ why: 'manual', film: null });
  else if (e.key === 'a') propose({ why: 'release' });
  else if (e.key === 'c') clearScreen();
});
addEventListener('dblclick', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); });
let idleTimer = 0;
addEventListener('mousemove', () => {
  document.body.classList.remove('idle');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
});

function showDebug() {
  const t = Date.now();
  const p = lastProposal;
  if (view === 'cloud') {
    debugEl.textContent = `${mode} · the cloud\n` + CLOUD.debug() +
      (cur.film ? `\nshowing ${cur.film}, picked on the phone, ${Math.max(0, Math.round((manualUntil - t) / 1000))}s more` : '');
    return;
  }
  debugEl.textContent = [
    `${mode} · hold ${HOLD_MS / 1000}s`,
    `showing ${cur.film || '(the words)'} for ${Math.round((t - cur.since) / 1000)}s, its idea last heard ${Math.round((t - cur.heardAt) / 1000)}s ago`,
    manualUntil > t ? `a pick holds it ${Math.round((manualUntil - t) / 1000)}s more` : '',
    pending ? `waiting: ${pending.film}` : '',
    p ? `last match ${Math.round((t - p.at) / 1000)}s ago: ${p.why}${p.strong ? ' strong' : ''}${p.score != null ? ' ' + p.score : ''} → ${p.film || (p.films || []).join(' / ') || '(words)'}${p.phrase ? '\n  "' + p.phrase.slice(-90) + '"' : ''}` : '',
  ].filter(Boolean).join('\n');
}

// ── Start ──────────────────────────────────────────────────

const mode = params.has('source') ? 'source' : params.has('listen') ? 'listen' : params.has('talk') ? 'talk' : 'none';
if (params.has('debug')) debugEl.style.display = 'block';

document.body.classList.add(view, theme);
loadCatalogue().then(() => {
  if (view === 'cloud') CLOUD.start({ canvas: document.getElementById('cloud'), catalogue, stop: STOP_WORDS });
  if (params.get('film')) propose({ why: 'manual', film: params.get('film') });
  if (mode === 'source') follow(params.get('source'));
  else if (mode === 'listen') listen();
  else if (mode === 'talk' && TALK.words) { hint('Finding the talk “' + talkName() + '” on the beach.'); talkCycle(); }
  else hint('Follow the Mac with ?source=wss://…, hear this room with ?listen, or follow a Convo talk with ?talk=<its two words>');
});
