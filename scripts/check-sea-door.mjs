#!/usr/bin/env node
// check-sea-door.mjs — the sea at a community's own door (api/sea.js and sea.html's THE DOOR), offline.
//   node scripts/check-sea-door.mjs
// Proves: at SALT's door every change to the page's head and bar lands once (data-door with the site's AI door off, the
// door's voice right after theme.js, its icon, its own address, its mark beside the reading light, its name in the bar, a
// title of its own) and nothing of the open sea's address stays; an unknown door is a 404 and the function only answers
// GET; sea.html picks its beach by the door, reads the crowd in the page at a door and never through /api/mirrors, asks a
// crystal before a dive, a note, the code or a talk and only the pass before climbing out or taking a note away, never
// founds a passport there, keeps a key only under a name carrying the door's beach, and stands down what reaches beyond
// it. Then the page's own script is run, in a stand-in DOM against a stand-in beach (node:vm, no dependency), as the open
// sea, as a stranger at the door, as a member at a taste and as a crystal arriving by a code: what it reads and writes,
// where, under which key, and what it shows.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import handler, { atDoor } from '../api/sea.js';
import { DOORS } from '../api/string.js';

let fails = 0;
const ok = (c, m, more) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || more === undefined ? '' : ' — ' + String(more).slice(0, 400))); if (!c) fails++; };
const once = (s, x) => s.split(x).length - 1 === 1;
/* the page's own script, its comments taken out */
const script0 = (h) => h.slice(h.lastIndexOf('<script>')).replace(/\/\*[\s\S]*?\*\//g, '');

const page = readFileSync(new URL('../sea.html', import.meta.url), 'utf8');
const salt = DOORS.salt, door = atDoor(page, 'salt');

/* ── the door as served: each change to one fixed piece of the head or bar, made once ── */
const ANCHORS = ['<link rel="canonical" href="https://happyseaurchin.com/sea">',
  '<meta property="og:url" content="https://happyseaurchin.com/sea">', '<script src="/theme.js"></script>',
  '<span class="dot" id="dot"></span>', '<span class="here">sea<span id="bar-who"></span></span>'];
const head = (h) => h.slice(0, h.indexOf('</head>'));
const tags = (h) => h.match(/<html [^>]*\bdata-family="sea"[^>]*>/g) || [];   /* the tag may say more than its family: the door adds itself to whatever stands there */
ok(ANCHORS.every((a) => once(page, a)) && tags(page).length === 1 && (head(page).match(/<title>/g) || []).length === 1, 'every piece the door changes stands once in the open page');
ok(!!salt && salt.beach === 'https://beach.bringingtheflavour.com' && salt.mark && salt.icon && salt.touch, 'the doors are the String’s, SALT’s among them');
ok(tags(door).length === 1 && tags(door)[0] === tags(page)[0].slice(0, -1) + ' data-door="salt" data-ai-door="off">', 'the page is told its door, and the site’s door for an AI stands down');
ok(once(door, '<script src="/theme.js"></script>\n<script id="voice" src="https://beach.bringingtheflavour.com/button/voice.js"></script>'), 'the door’s own voice loads in the head, right after theme.js');
ok(once(page, '<script src="/convo-seal.js"></script>') && once(door, '<script src="https://happyseaurchin.com/convo-seal.js"></script>') && !door.includes('src="/convo-seal.js"'), 'what opens a private talk comes from this site by its full address, since the door’s own site serves only theme.js');
ok(once(page, '<script src="/earth-place.js"></script>') && once(door, '<script src="https://happyseaurchin.com/earth-place.js"></script>') && !door.includes('src="/earth-place.js"'), 'and so does what walks a position down the map');
ok(once(door, '<link rel="canonical" href="https://www.bringingtheflavour.com/sea">\n<link rel="icon" href="https://www.bringingtheflavour.com/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="https://www.bringingtheflavour.com/apple-touch-icon.png">'), 'the door’s own address and icons');
ok(once(door, '<meta property="og:url" content="https://www.bringingtheflavour.com/sea">') && !door.includes('"https://happyseaurchin.com/sea"'), 'a preview names the door’s sea, never the open one');
ok(once(door, salt.mark + '<span class="dot" id="dot"></span>'), 'the door’s mark stands beside the reading light, the light kept');
ok(once(door, '<span class="here">SALT · sea<span id="bar-who"></span></span>'), 'the bar opens with the door’s name');
ok(/<title>SALT — the sea, a crystal’s place in the water<\/title>/.test(head(door)) && door.includes("'><title>' + esc(n.h)") && /<meta property="og:title" content="SALT — the sea/.test(door)
  && /<meta name="description" content="SALT’s members in the water/.test(door), 'a title and description of the door’s own, saying whose sea it is');

function call(query, method = 'GET') {
  return new Promise((done) => {
    const out = { status: 0, headers: {}, body: '' };
    const res = { setHeader(k, v) { out.headers[k.toLowerCase()] = v; }, status(n) { out.status = n; return res; }, send(b) { out.body = b; done(out); return res; }, json(b) { out.body = b; done(out); return res; } };
    handler({ method, query, headers: {} }, res);
  });
}
const served = await call({ door: 'salt' });
ok(served.status === 200 && served.body === door && /max-age=300/.test(served.headers['vercel-cdn-cache-control'] || ''), 'GET ?door=salt serves the page at SALT’s door, cached five minutes');
ok((await call({ door: 'nowhere' })).status === 404 && (await call({})).status === 404, 'an unknown door, or none, is a 404');
ok((await call({ door: 'salt' }, 'POST')).status === 405, 'GET only');
const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
ok(vercel.functions && vercel.functions['api/sea.js'] && vercel.functions['api/sea.js'].includeFiles === 'sea.html', 'vercel.json gives the function sea.html');

/* ── the page's door, as written ── */
ok(/const DOOR = DOORS\[document\.documentElement\.getAttribute\('data-door'\) \|\| ''\] \|\| null;/.test(page)
  && page.includes("const BEACH_URL = DOOR ? DOOR.beach : 'https://beach.happyseaurchin.com';") && page.includes("const BEACH = BEACH_URL + '/.well-known/pscale-beach';"), 'the beach is the door’s, else the open beach');
ok(page.includes("const r = DOOR ? await doorWater() : await getRaw('/api/mirrors?family=' + FIELD);") && /async function doorWater\(\)\{(?:(?!\/api\/mirrors)[\s\S])*?\n\}/.test(page), 'at a door the crowd is read in the page, never through /api/mirrors');
ok(/async function readBlock\(name, spindle\)\{\s*if \(DOOR && !passHere\(\)\) throw/.test(page) && /async function doorWater\(\)\{\s*if \(!passHere\(\)\) return/.test(page), 'nothing of the door’s beach is read without a pass');
ok(/\$\('dive-go'\)\.addEventListener\('click', async \(\) => \{\s*if \(!inHere\(\)\)\{ if \(DOOR && !\(await crystal\(\)\)\) return; return dive\(\); \}/.test(page)
  && /async function sayIt\(\)\{\s*if \(NOTE_BUSY \|\| DIVING \|\| !noteWords\(\)\) return;\s*if \(DOOR && !\(await crystal\(\)\)\) return;/.test(page)
  && /async function showCode\(\)\{\s*const h = S\.who; if \(!h\) return;\s*if \(DOOR && !\(await crystal\(\)\)\) return;/.test(page)
  && page.includes('if (DOOR && !(S.code && S.code.talk) && !crystalKnown() && !(await crystal())) return;'), 'a dive, a note, the code and a talk ask a crystal');
ok(/async function climbOut\(\)\{\s*const h = S\.who; if \(!h \|\| !keyedIn\(\)\) return;/.test(page) && page.includes('NOTE_BUSY || DIVING || !keyedIn()) return;'), 'climbing out and taking a note away ask only the pass');
ok(/async function crystal\(\)\{[\s\S]{0,200}await askMonth\(\);\s*if \(memberRung\(\) < 1\)\{ doorSheet\('month', p\.name\); return false; \}/.test(page)
  && page.includes("fetch(BEACH_URL + '/api/month', { headers: { Accept: 'application/json', Authorization: 'Bearer ' + p.pass }"), 'a crystal is a month that runs, asked of the door’s beach with the pass');
ok(page.includes('if (!S.pass && !DOOR){') && /async function foundPassport\(h, line, key\)\{\s*if \(DOOR\) return/.test(page), 'no passport is founded at a door');
ok(page.includes("const mirrorKeyName = h => 'mirror-latch:' + FIELD + ':' + h + AT_DOOR;") && page.includes("siteKeys.get('passport-latch:' + h + AT_DOOR) || (DOOR ? '' : siteKeys.forName(h))")
  && page.includes("const AT_DOOR = DOOR ? '@' + BEACH_URL.replace(/^https?:\\/\\//, '') : '';") && page.includes("if (!DOOR) store.set('render:who', h);"), 'a key at a door is kept and looked for only under names carrying the door’s beach');
ok(/html\[data-door\] #who-ask, html\[data-door\] #who:not\(\.done\), html\[data-door\] #not-me, html\[data-door\] #b-forget,\s*html\[data-door\] #b-onboard, html\[data-door\] #b-proposal, html\[data-door\] #links, html\[data-door\] #deep,\s*html\[data-door\] #talk-setup, html\[data-door\] #talk-setup \+ span\{display:none !important\}/.test(page), 'what reaches beyond the door’s beach stands down, whatever the script shows');
ok(page.includes('if (DOOR || !F || !F.short') && page.includes("if (DOOR || !g || !g.st || g.state !== 'named') return;") && page.includes('const F = S.fix; if (!F || DOOR) return;')
  && page.includes('if (DOOR || (S.who && S.who.toLowerCase() === h.toLowerCase())) return;') && page.includes('const show = !DOOR && !!(S.who && S.known'), 'and in the script: the map asked to grow, the tickets and the AI card');
ok(page.includes("(DOOR ? DOOR.home : HOME + '/sea') + '?at='") && /function talkHref\(\)\{[\s\S]{0,600}return CONVO \+ \(!DOOR && /.test(page) && !/framed|convoHand|a talk recorded here/.test(script0(page)), 'the code opens the door’s sea, and the talk opens the door’s own Convo, told no place there; the sea frames nothing and puts no talk anywhere');
ok(/siteDoors\(DOOR\s*\? \{ here: 'sea', door: \{ name: DOOR\.name, beach: DOOR\.beach,[\s\S]{0,120}rung: memberRung,/.test(page), 'go is the door’s, with the reader’s rung');
ok(!page.includes('data-door="') && page.includes('<span class="tag" title="anyone can see where you are, as exactly as you chose, and the notes you say or leave here; the talk you record is private, unless you open it in convo’s settings">public</span>')
  && page.includes('<a href="/social-brain" id="l-brain"'), 'the open page carries none of the door');

/* ── the page's own script, run: a stand-in DOM, the door's voice and theme.js's keys stood in for, every request answered
   by a stand-in beach and recorded ── */
const script = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).sort((a, b) => b.length - a.length)[0];
const walk = readFileSync(new URL('../earth-place.js', import.meta.url), 'utf8');   // the walk the page loads in its head
const DOORB = 'https://beach.bringingtheflavour.com', OPENB = 'https://beach.happyseaurchin.com', EARTH = 'https://earth.beach.happyseaurchin.com';
const NOWMS = Date.now();
function dayOf(ms) {   // the clock's day, as the page's clockAt says it
  const t = new Date(ms), y = t.getUTCFullYear(), m0 = t.getUTCMonth(), d = t.getUTCDate();
  return String(y) + (Math.floor(m0 / 3) + 1) + ((m0 % 3) + 1) + (Math.floor((d - 1) / 7) + 1) + (((d - 1) % 7) + 1);
}
const DAY = dayOf(NOWMS), AT = DAY + '11.111', PLACE = '31200000000';
const BEGUN = Date.UTC(new Date(NOWMS).getUTCFullYear(), new Date(NOWMS).getUTCMonth(), new Date(NOWMS).getUTCDate());
const TODAY = new Date(NOWMS).toISOString(), BEFORE = new Date(BEGUN - 3600000).toISOString();
const lineAt = (withH) => 'England' + (withH ? ' · with ' + withH : '') + ' — at *:' + EARTH + ':spatial:earth:' + PLACE;
const deep = (v) => ({ 1: { 1: { 1: { 1: { 1: v } } } } });   // a moment of today: its first gathering's first beat, 111 beneath
const DAYNODES = {
  alice: Object.assign({ _: lineAt('') }, deep('code shown — who comes in through it answers at this same address in their own mirror (function:sea 5.1)')),
  bob: Object.assign({ _: lineAt('alice') }, deep('came in with alice — through *:' + DOORB + ':sea:alice:' + AT)),
  carol: { _: lineAt('') }   // touched before today began: never read
};
const wrap = (d, node) => { let n = node; for (let i = d.length - 1; i >= 0; i--) n = { [d[i] === '0' ? '_' : d[i]]: n }; return n; };
const INDEX = () => ({ _: 'URL surface at beach.bringingtheflavour.com.', blocks: ['lighthouse', 'passport:alice', 'passport:bob', 'passport:dana', 'sea:alice', 'sea:bob', 'sea:carol', 'sea:alice:notes', 'spine:sea'],
  touched: { 'sea:alice': TODAY, 'sea:bob': TODAY, 'sea:carol': BEFORE, 'sea:alice:notes': TODAY }, now: { iso: new Date().toISOString(), address: DAY + '11' } });

function standIn(env) {
  return async (input, init = {}) => {
    const url = String(input), method = String(init.method || 'GET').toUpperCase(), headers = init.headers || {};
    env.log.push({ url, method, auth: headers.Authorization || '', body: typeof init.body === 'string' ? JSON.parse(init.body) : null });
    const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
    const u = new URL(url, 'https://www.bringingtheflavour.com');
    if (u.origin === DOORB && u.pathname === '/api/month') return env.month ? json(200, env.month) : json(404, { check: true });
    if (u.origin === EARTH && env.earth) return json(200, env.earth[u.searchParams.get('block')] || {});
    if (u.origin === EARTH) return json(200, u.searchParams.get('block') === 'spatial:earth' ? { 3: { _: 'Earth', 1: { _: 'Europe', 2: { _: 'England', 1: { _: 'Yorkshire', 1: { _: 'Sheffield', 1: { _: 'Nether Edge' } } } } } } } : {});
    if (u.pathname === '/api/mirrors' && u.searchParams.get('family') === 'convo-library') return json(200, { family: 'convo-library', mirrors: env.shelves || {} });
    if (u.pathname === '/api/mirrors' && env.crowd) return json(200, { family: 'sea', mirrors: env.crowd, now: { iso: new Date().toISOString() } });
    if (u.pathname === '/api/mirrors') return json(200, { family: 'sea', mirrors: { dave: wrap(DAY, { _: lineAt('') }) }, now: { iso: new Date().toISOString() } });
    if ((u.origin === DOORB || u.origin === OPENB) && u.pathname === '/.well-known/pscale-beach') {
      if (method === 'POST') return json(200, { ok: true });
      const block = u.searchParams.get('block'), spindle = u.searchParams.get('spindle'), m = /^sea:(\w+)$/.exec(block || '');
      if (!block) return json(200, INDEX());
      if (m && spindle === DAY + '00' && DAYNODES[m[1]]) return json(200, DAYNODES[m[1]]);
      if (block in env.talks && spindle === '0') return json(200, env.talks[block]);
      if (/^passport:/.test(block) && !spindle) return json(200, { _: block.slice(9) + ' — a line of theirs.' });
      return json(404, { error: 'not found', code: 'not_found' });
    }
    return json(404, { error: 'not here' });
  };
}
function element(id, tag = 'div') {
  const attrs = {}, cls = new Set(), on = {}, kids = [], esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let html = '', text = '';
  return {
    id, tagName: tag.toUpperCase(), dataset: {}, style: { setProperty() {}, removeProperty() {} }, value: '', checked: false, disabled: false, hidden: false,
    href: '', src: '', title: '', scrollHeight: 0, clientHeight: 0, offsetHeight: 0, scrollTop: 0, children: [], kids, on,
    get textContent() { return text; }, set textContent(v) { text = v == null ? '' : String(v); html = esc(text); },
    get innerHTML() { return html; }, set innerHTML(v) { html = String(v); text = html.replace(/<[^>]*>/g, ''); },
    get className() { return [...cls].join(' '); }, set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
    classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), contains: (c) => cls.has(c),
      toggle: (c, f) => { const v = f === undefined ? !cls.has(c) : !!f; if (v) cls.add(c); else cls.delete(c); return v; } },
    setAttribute(k, v) { attrs[k] = String(v); }, getAttribute(k) { return k in attrs ? attrs[k] : null; }, hasAttribute(k) { return k in attrs; }, removeAttribute(k) { delete attrs[k]; },
    addEventListener(t, fn) { (on[t] = on[t] || []).push(fn); }, removeEventListener() {},
    querySelector: () => element(null), querySelectorAll: () => [],
    appendChild(c) { kids.push(c); return c; }, after() {}, remove() {}, focus() {}, blur() {}, scrollIntoView() {}, closest: () => null, contains: () => false,
    getBoundingClientRect: () => ({ width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0 })
  };
}
const rejected = [];
process.on('unhandledRejection', (e) => { rejected.push(e); });
function run({ at = null, pass = null, month = null, search = '', keys = {}, hash = '', kept = {}, talks = {}, held = '', earth = null, mic = false, crowd = null, shelves = null } = {}) {
  const env = { earth, crowd, shelves, talks, tried: [], log: [], prompts: [], keyGets: [], keySets: [], forNames: [], doors: null, errors: [], month, pass, reloads: 0, docOn: {} };
  const els = new Map(), byId = (id) => { if (!els.has(id)) els.set(id, element(id)); return els.get(id); };
  const root = element('html', 'html');
  if (at) root.setAttribute('data-door', at);
  const store = new Map(Object.entries(kept)), keyStore = new Map(Object.entries(keys));
  const ctx = {
    console, URL, URLSearchParams, Response,
    document: { documentElement: root, body: element('body', 'body'), head: element('head', 'head'), hidden: false, activeElement: null,
      getElementById: byId, querySelector: () => null, querySelectorAll: () => [], createElement: (t) => element(null, t),
      addEventListener(t, fn) { (env.docOn[t] = env.docOn[t] || []).push(fn); } },
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); },
      key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } },
    fetch: standIn(env), navigator: mic ? { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } } : {}, ...(mic ? { MediaRecorder: class {} } : {}),
    location: env.at = { search, origin: 'https://www.bringingtheflavour.com', href: 'https://www.bringingtheflavour.com/sea' + search, pathname: '/sea', reload() { env.reloads++; } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0,
    MutationObserver: class { observe() {} disconnect() {} }, getComputedStyle: () => ({ columnGap: '0' }),
    innerWidth: 390, innerHeight: 800, isSecureContext: true, addEventListener() {},
    prompt: (t) => { env.prompts.push(t); return null; },
    siteDoors: (cfg) => { env.doors = cfg; },
    siteKeys: { ready: async () => {}, get: (n) => { env.keyGets.push(n); return keyStore.get(n) || ''; },
      set: (n, v) => { env.keySets.push([n, v]); keyStore.set(n, v); return Promise.resolve(true); },
      forName: (h) => { env.forNames.push(h); return 'APEX-KEY'; } },
    convoSeal: { fromAddress: () => hash, here: (fam) => { env.tried.push([fam, hash]); return Promise.resolve(null); }, held: () => held, sealedIn: (t) => (/SEALED IN (colour:convo-[a-z0-9-]+)/.exec(t) || [])[1] || '' },
    beachVoice: { beach: DOORB, pass: () => (env.pass ? { name: env.pass, pass: 'pass-of-' + env.pass, expires: new Date(Date.now() + 3600000).toISOString() } : null) }
  };
  ctx.window = ctx;
  env.$ = byId; env.head = () => ctx.document.head.kids; env.store = store; env.href = () => env.at.href;
  vm.createContext(ctx);
  vm.runInContext(walk, ctx, { filename: 'earth-place.js' });
  try { vm.runInContext(script, ctx, { filename: 'sea.html' }); } catch (e) { env.errors.push(e); }
  return env;
}
const settle = async () => { for (let i = 0; i < 200; i++) await new Promise((r) => setImmediate(r)); };
/* a tap: the page's own listeners called, never awaited (the code card waits on a QR library this stand-in never loads) */
const click = async (env, id) => { (env.$(id).on.click || []).forEach((fn) => { Promise.resolve(fn({ target: env.$(id), preventDefault() {} })).catch((e) => env.errors.push(e)); }); await settle(); };
const reads = (env, s) => env.log.filter((r) => r.url.includes(s)).length;
const posts = (env) => env.log.filter((r) => r.method === 'POST');

// the open sea: as it was
const open = run();
await settle();
ok(!open.errors.length && reads(open, '/api/mirrors?family=sea') >= 1 && !open.log.some((r) => r.url.startsWith(DOORB) || r.url === OPENB + '/.well-known/pscale-beach'), 'the open sea reads the crowd through /api/mirrors, as before, and nothing of a door');
ok(open.doors && open.doors.here === 'sea' && open.doors.site === true && !open.doors.door, 'its go is the site’s');
ok(open.$('water-ct').textContent === '· 1' && open.$('rings').innerHTML.includes('href="/passport/dave"'), 'its water shows the crowd, each name its passport’s page');
await click(open, 'talk-go');
ok(open.href() === '/convo' && !open.$('cv-hold').kids.length && open.$('talk-s').textContent === 'opens convo' && open.$('talk-words').classList.contains('hidden'), 'its talk opens convo, with no place to tell it', open.href());
const there = run({ search: '?at=31211100000&with=dana' }); await settle(); await click(there, 'talk-go');
ok(there.href() === '/convo?at=31211100000&place=' + encodeURIComponent('Nether Edge, Sheffield, England'), 'from a place on the dial, convo is told it', there.href());
const coarse = run({ search: '?at=' + PLACE + '&with=dana' }); await settle(); await click(coarse, 'talk-go');
ok(coarse.href() === '/convo', 'a whole country is no place for a talk', coarse.href());

// what's been left at a place (function:voice-note): counted beside its name, listed at a tap, and on the open sea alone
const NETHER = '31211100000', at3 = (line, more) => wrap(DAY, { 1: { 2: { 3: { 4: { 5: more ? { _: line, ...more } : line } } } } }), EA = (a) => ' — at *:' + EARTH + ':spatial:earth:' + a;
const CROWD = { eve: at3('Nether Edge, Sheffield, England · a voice note, 24 seconds: the tea here' + EA(NETHER), { 1: 'https://drive.google.com/file/d/AAAAAAAAAAAAAAAAAAAA/view', 2: 'sha256:' + 'b'.repeat(64) + ' · 9 bytes · audio/mp4' }),
  fay: at3('Nether Edge, Sheffield, England · a voice note, 3 seconds' + EA(NETHER)), gus: at3('England · a voice note, 9 seconds' + EA(PLACE), { 1: 'https://drive.google.com/file/d/BBBBBBBBBBBBBBBBBBBB/view' }),
  hal: wrap('20264313', { 1: { 2: { 3: { 4: { 5: 'Nether Edge, Sheffield, England · said before the page said that it stays' + EA(NETHER) } } } } }) };
const SHELF = { eve: at3('Nether Edge, Sheffield, England · began the talk, convo:copper-heron' + EA(NETHER)), ivo: at3('began the talk, convo:tin-wren') };
const left = run({ search: '?at=' + NETHER + '&with=dana', mic: true, crowd: CROWD, shelves: SHELF }); await settle();
ok(!left.errors.length && left.$('left-go').textContent === '2 left here' && !left.$('left-go').classList.contains('hidden'), 'at a place: the voice note with a sound and the talk put there, and neither a line with no sound, nor a coarser place’s, nor a note from before', left.$('left-go').textContent);
await click(left, 'left-go');
ok(/play eve’s voice note, 24 seconds/.test(left.$('left-list').innerHTML) && left.$('left-list').innerHTML.includes('the tea here') && left.$('left-list').innerHTML.includes('/convo-library?talk=copper-heron') && !left.$('left-list').innerHTML.includes('data-do="take"'), 'listed: whose, how long and its words, the talk’s book, and nobody’s but one’s own to take away', left.$('left-list').innerHTML);
const wide = run({ search: '?at=' + PLACE + '&with=dana', mic: true, crowd: CROWD, shelves: SHELF }); await settle();
ok(wide.$('left-go').textContent === '3 left here', 'a wider place counts what’s inside it', wide.$('left-go').textContent);
const srcs = (env) => env.head().map((x) => x.src).filter(Boolean);
ok(!srcs(left).some((x) => /voice-note|premiere/.test(x)), 'the recorder is fetched only at a press');
await click(left, 'rec'); ok(!srcs(left).some((x) => /voice-note/.test(x)) && /your name first/.test(left.$('hint').textContent), 'pressed with no name: a name first', left.$('hint').textContent);
const named = run({ search: '?at=' + NETHER, mic: true, kept: { 'render:who': 'eve' }, crowd: CROWD }); await settle(); await click(named, 'rec');
ok(['/premiere.js', '/voice-note.js', '/alive.js'].every((x) => srcs(named).includes(x)) && !named.$('sheet-back').classList.contains('hidden'), 'pressed with one: its card, and the recorder fetched', srcs(named).join(' '));

// a stranger at SALT's door, arriving by a code
const stranger = run({ at: 'salt', search: '?at=' + PLACE + '&with=alice' });
await settle();
ok(!stranger.errors.length && !stranger.log.some((r) => r.url.startsWith(DOORB)) && !reads(stranger, '/api/mirrors'), 'a stranger at the door: nothing of the door’s beach is read, nor the open crowd');
ok(stranger.doors && stranger.doors.here === 'sea' && stranger.doors.door && stranger.doors.door.name === 'SALT' && stranger.doors.door.rung() === 0, 'go is SALT’s, at a taste');
ok(stranger.$('water-s').textContent === 'for SALT’s members' && /key in/.test(stranger.$('meline').innerHTML) && /key in on its String/.test(stranger.$('arrive-cap').innerHTML), 'the water and the arrival say whose, and the way in');
await click(stranger, 'dive-go');
ok(!stranger.$('door-back').classList.contains('hidden') && stranger.$('door-go').href === 'https://www.bringingtheflavour.com/string' && stranger.$('door-alt').href === 'https://www.bringingtheflavour.com/app', 'a dive shows the way in: key in at the String, or open a crystal');
stranger.$('door-back').classList.add('hidden');
await click(stranger, 'talk-go');
ok(!stranger.$('door-back').classList.contains('hidden') && /\/sea\?at=/.test(stranger.href()) && !posts(stranger).length && !stranger.prompts.length, 'a talk the same: the page stays, nothing written, nothing asked', stranger.href());
const shown = () => (stranger.docOn.visibilitychange || []).forEach((fn) => fn());
shown();
const still = stranger.reloads;
stranger.pass = 'alice'; shown();
ok(still === 0 && stranger.reloads === 1, 'keyed in at the String and back on this tab, the page wakes again as the member; not before');

// a member at a taste
const taste = run({ at: 'salt', pass: 'alice', month: { name: 'alice', crystal: false } });
await settle();
const tasteDays = (n) => taste.log.filter((r) => r.url.startsWith(DOORB) && r.url.includes('block=sea%3A' + n + '&spindle=' + DAY + '00')).length;
ok(!taste.errors.length && reads(taste, DOORB + '/.well-known/pscale-beach') && taste.log.some((r) => r.url === DOORB + '/.well-known/pscale-beach') && !reads(taste, '/api/mirrors'), 'a member: the door’s index is read in the page, never /api/mirrors');
ok(tasteDays('bob') === 1 && tasteDays('alice') >= 1 && !reads(taste, 'sea%3Acarol') && !reads(taste, 'sea%3Aalice%3Anotes'), 'of each mirror touched today only its day is read; one untouched today, or not a mirror, is not');
ok(taste.log.some((r) => r.url === DOORB + '/api/month' && r.auth === 'Bearer pass-of-alice'), 'the month is asked of the door’s beach with the pass');
ok(taste.$('water-ct').textContent === '· 1' && /bob/.test(taste.$('rings').innerHTML) && !taste.$('rings').innerHTML.includes('/passport/') && taste.$('bar-who').innerHTML === ' · <b>alice</b>', 'the water shows the other members, no passport’s page linked, and the bar the member keyed in');
ok(taste.$('code-s').textContent === '1 came in through you' && !taste.$('wake-fig').innerHTML.includes('href'), 'the threads read from the same days: bob came in through alice’s code');
await click(taste, 'refresh');
ok(tasteDays('bob') === 1 && taste.log.filter((r) => r.url === DOORB + '/.well-known/pscale-beach').length === 2, 'read again: the index, and no mirror that has not changed');
await click(taste, 'talk-go');
ok(!taste.$('door-back').classList.contains('hidden') && taste.$('door-go').href === 'https://www.bringingtheflavour.com/app' && /Your month isn’t running, alice/.test(taste.$('door-says').textContent)
  && !posts(taste).length && /\/sea$/.test(taste.href()), 'a member whose month is not running is shown the crystal for a talk, and nothing is opened or written');
taste.$('door-back').classList.add('hidden');
await click(taste, 'd-out');
ok(taste.prompts.length === 1 && /the one your passport at SALT uses/.test(taste.prompts[0]) && !posts(taste).length, 'climbing out asks only the pass, then the key of the passport at SALT');
ok(taste.keyGets.length && taste.keyGets.every((n) => n.endsWith('@beach.bringingtheflavour.com')) && !taste.forNames.length, 'a key is looked for only under names carrying the door’s beach');

// a crystal, arriving by bob's code
const cry = run({ at: 'salt', pass: 'dana', month: { name: 'dana', crystal: true }, search: '?at=' + PLACE + '&with=bob',
  keys: { 'passport-latch:dana@beach.bringingtheflavour.com': 'door-key', 'passport-latch:dana': 'open-key', 'mirror-latch:sea:dana': 'open-key' } });
await settle();
await click(cry, 'dive-go');
const dived = posts(cry);
ok(!cry.errors.length && dived.length >= 2 && dived.every((r) => r.url === DOORB + '/.well-known/pscale-beach' && r.body && /^sea:dana$/.test(r.body.block)), 'a crystal dives: every write goes to the door’s beach, into their own mirror');
ok(dived.every((r) => [r.body.secret, r.body.new_lock].filter(Boolean).every((k) => k === 'door-key')) && !cry.forNames.length && !cry.prompts.length, 'under the key kept for the door’s beach, never the open beach’s');
ok(dived.some((r) => typeof r.body.content === 'string' && r.body.content.includes(' · with bob — at *:' + EARTH)), 'with the one whose code brought them');
ok(cry.keySets.some(([n, v]) => n === 'mirror-latch:sea:dana@beach.bringingtheflavour.com' && v === 'door-key') && !cry.store.has('render:who'), 'kept under the door’s own name, and the site’s signing name untouched');
ok(!cry.log.some((r) => /api\/earth-census|pool%3Aearth|pool:earth|\/api\/tickets|\/api\/mirrors/.test(r.url) || r.url.startsWith(OPENB)), 'nothing reaches the open beach, the census, the earth’s room or the tickets');
await click(cry, 'talk-go');
ok(cry.href() === 'https://www.bringingtheflavour.com/convo', 'the talk opens SALT’s own Convo, told no place', cry.href());
await click(cry, 'show-code');
ok(/^https:\/\/www\.bringingtheflavour\.com\/sea\?at=\d{11}&with=dana&via=\d{10}\.[1-9]{3}$/.test(cry.$('code-url').textContent), 'the code opens SALT’s sea, with the showing at its via');

// a voice note at a door: the microphone takes words there, as before, and nothing is recorded, fetched or listed
const member = run({ at: 'salt', pass: 'erin', month: { name: 'erin', crystal: true }, search: '?at=' + PLACE, mic: true, crowd: CROWD, shelves: SHELF }); await settle(); await click(member, 'rec');
ok(!member.errors.length && !srcs(member).some((x) => /voice-note|premiere|alive/.test(x)) && member.$('left-go').classList.contains('hidden') && !reads(member, 'convo-library'), 'at a door the microphone fetches no recorder, and nothing is counted as left', srcs(member).join(' '));

// today's talk on this device, as convo keeps it: a private one, paused, then one that's recording, then an open one
const KEY = '783-torrent-thrill-running', box = (env) => env.$('code-talk-on');
const talk = (more, root) => ({ kept: { 'convo:current': 'convo:dawn-fox', 'convo:talk:convo:dawn-fox': JSON.stringify({ T: Object.assign({ fam: 'convo:dawn-fox', words: 'dawn-fox', startMs: NOWMS - 600000, pausedAt: NOWMS - 1000 }, more), LINES: [] }) },
  talks: { 'convo:dawn-fox': { _: root } } });
const SHUT = 'TALK — “dawn-fox”, a private convo begun today; paused since 10:00 UTC. SEALED IN colour:convo-dawn-fox', OPEN = 'TALK — “dawn-fox”, a convo begun today; paused since 10:00 UTC';
const crystal = { at: 'salt', pass: 'dana', month: { name: 'dana', crystal: true }, search: '?at=' + PLACE + '&with=bob', keys: { 'passport-latch:dana@beach.bringingtheflavour.com': 'door-key' } };
const tick = async (env) => { box(env).checked = true; (box(env).on.change || []).forEach((fn) => fn()); await settle(); };
const quiet = run({ ...crystal, ...talk({}, SHUT), held: KEY }); await settle(); await click(quiet, 'dive-go'); await click(quiet, 'show-code');
ok(!quiet.$('code-talk').classList.contains('hidden') && box(quiet).checked === false && !/dawn-fox|torrent/.test(quiet.$('code-url').textContent), 'a private talk that’s paused is offered with the code, unticked, and its key is not in it', quiet.$('code-url').textContent);
await tick(quiet);
ok(quiet.$('code-url').textContent.endsWith('&talk=dawn-fox#k=' + KEY) && /my private talk “dawn fox” \(paused\): the code carries its key/.test(quiet.$('code-talk-txt').textContent), 'ticked, the code brings them into it, its key after the #, and says so', quiet.$('code-talk-txt').textContent);
const loud = run({ ...crystal, ...talk({ pausedAt: null, resumedAt: NOWMS }, SHUT.replace('paused since', 'recording since')), held: KEY }); await settle(); await click(loud, 'dive-go'); await click(loud, 'show-code');
ok(box(loud).checked === true && loud.$('code-url').textContent.endsWith('&talk=dawn-fox#k=' + KEY) && loud.$('talk-open').textContent === 'recording now: dawn fox', 'one that’s recording, in another tab, is ticked');
const plain = run({ ...crystal, ...talk({}, OPEN) }); await settle(); await click(plain, 'dive-go'); await click(plain, 'show-code'); await tick(plain);
ok(plain.$('code-url').textContent.endsWith('&talk=dawn-fox'), 'an open talk is named by its words alone', plain.$('code-url').textContent);
ok([quiet, loud, plain].every((e) => posts(e).length && posts(e).every((r) => !/dawn-fox|torrent/.test(JSON.stringify(r.body)))), 'and nothing the sea writes names any of them, or a key: no talk is put at a place from here');
const mine = run(talk({}, SHUT)); await settle();
ok(mine.$('talk-open').textContent === 'go on with dawn fox' && !mine.$('talk-open').classList.contains('hidden') && mine.$('talk-setup').classList.contains('hidden') && mine.$('talk-words').classList.contains('hidden') && mine.$('talk-open').href === '/convo?talk=dawn-fox', 'in the open sea today’s talk waits under the ring, to go on with', mine.$('talk-open').textContent);
await click(mine, 'talk-go'); ok(mine.href() === '/convo', 'and the ring still begins a new one', mine.href());
const old = run(talk({ startMs: NOWMS - 3 * 86400000, pausedAt: NOWMS - 2 * 86400000 }, SHUT)); await settle();
ok(old.$('talk-open').classList.contains('hidden') && !old.$('talk-setup').classList.contains('hidden') && !old.errors.length, 'one left on an earlier day is not offered');

// whoever scans that code
const met = run({ search: '?at=' + PLACE + '&with=dana&talk=dawn-fox', hash: KEY });
await settle();
ok(!met.errors.length && met.tried.length === 1 && met.tried[0].join() === 'convo:dawn-fox,' + KEY && !met.keySets.length && !met.log.some((r) => r.url.includes('torrent')), 'scanned, the key is tried on that talk before the device keeps it, and is in no request');
await click(met, 'talk-go');
ok(met.href() === '/convo?talk=dawn-fox#k=' + KEY, 'and listening in takes it to convo, after the #', met.href());
ok(!rejected.length && [mine, met, there, coarse, quiet, loud, plain].every((e) => !e.errors.length), 'no script error in any of these', [mine, met, there, coarse, quiet, loud, plain].flatMap((e) => e.errors).join(' | '));
ok(!rejected.length && [open, stranger, taste, cry].every((e) => !e.errors.length), 'no script error, in any of the four');

// the fade (function:sea 3): the exact spot for the beat, the quarter for the gathering, the city for the day. In England, whose
// regions stand where a city does elsewhere on the map, the city is the town's own rung (David, 1 Jan 2027); nowhere else moves
const MAPPED = {
  'spatial:earth': { 3: { _: 'Earth — all of it.', 1: { _: 'Europe — a cape.', 1: { _: 'United Kingdom — the union.',
    3: { _: 'England — the largest.', 1: { _: 'Yorkshire and the Humber — the ridings.', 1: { _: 'Sheffield — the city on seven hills.', 1: { _: 'Sheffield Central — the centre.', 1: { _: 'Nether Edge — the suburb.', 1: { _: 'Machon Bank — the road.' } } } } },
      4: { _: 'London — the capital.', 1: { _: 'Westminster — the borough.', 1: { _: 'Soho — the ward.' } } } },
    7: { _: { _: 'Scotland — the north.', 1: { _: 'Perth — the Fair City.' } }, 1: { _: 'Glasgow — the Clyde city.', 1: { _: 'Govan — across the river.', 1: { _: 'Ibrox — the ward.' } } } } } } } },
  'geo:earth': { 3: { _: '23,12 · -55,72,-170,179', 1: { _: '51,15 · 34,71.5,-11,40', 1: { _: '54,-2.9 · 49.9,59.5,-8.7,1.9',
    3: { _: '52.6,-1.5 · 49.9,55.81,-5.75,1.77', 1: { _: '53.9,-1.3 · 53.3,54.56,-2.56,0.15', 1: { _: '53.3807,-1.4702 · 53.305,53.503,-1.801,-1.325', 1: { _: '53.38,-1.487 @12', 1: { _: '53.3597,-1.4875 @15', 1: '53.3595,-1.4837 · 53.3590,53.3604,-1.4868,-1.4805' } } } },
      4: { _: '51.5074,-0.1278 · 51.28,51.69,-0.51,0.33', 1: { _: '51.4975,-0.1357 @12', 1: '51.5137,-0.1337 @14' } } },
    7: { _: { _: '56.49,-4.2 · 54.63,60.86,-8.65,-0.76', 1: '56.396,-3.437 @12' }, 1: { _: '55.8642,-4.2518 @11', 1: { _: '55.862,-4.308 @13', 1: '55.853,-4.309 @14' } } } } } } }
};
async function fades(a) {   // the lines a dive there says, coarsest rung last: the place's own name at each, and the digits it shows
  const env = run({ search: '?at=' + a.padEnd(11, '0') + '&with=alice', earth: MAPPED, kept: { 'render:who': 'dana' }, keys: { 'passport-latch:dana': 'open-key' } });
  await settle(); await click(env, 'dive-go');
  const by = new Map(posts(env).filter((r) => r.body && r.body.block === 'sea:dana' && r.body.spindle && r.body.content).map((r) => [/00$/.test(r.body.spindle) ? 'day' : /0$/.test(r.body.spindle) ? 'gathering' : 'beat', r.body.content]));
  const say = (k) => { const m = /^([^,]+?)(?:,| ·| —).*spatial:earth:(\d+)$/.exec(by.get(k) || ''); return m ? m[1] + ' ' + m[2].replace(/0+$/, '') : '-'; };
  return { lines: ['beat', 'gathering', 'day'].map(say).join(' | '), errors: env.errors };
}
const FADES = [['311311111', 'Machon Bank 311311111 | Sheffield Central 3113111 | Sheffield 311311', 'from a street in Sheffield: the street, Sheffield Central, then Sheffield till midnight, never the region'],
  ['311311', '- | - | Sheffield 311311', 'from Sheffield itself: Sheffield, on the day alone'], ['31131', '- | - | Yorkshire and the Humber 31131', 'from the region: the region'],
  ['3113411', 'Soho 3113411 | Westminster 311341 | London 31134', 'from a ward of London, a city one rung up: the borough, then London'],
  ['3117111', 'Ibrox 3117111 | Govan 311711 | Glasgow 31171', 'from a ward of Glasgow: as it always was'], ['311701', '- | Perth 311701 | Scotland 3117', 'from Perth, which the map keeps a rung under a city’s: as it always was']];
for (const [a, want, says] of FADES) { const got = await fades(a); ok(got.lines === want && !got.errors.length, 'a dive fades ' + says, got.lines + ' ' + got.errors.join(' ')); }

console.log(fails ? `\n${fails} FAILED` : '\nall well');
process.exit(fails ? 1 : 0);
