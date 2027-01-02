/* personality-tests/kit.js — what /personality-tests and /what-do-you-think-about-me share: the form a test is written in,
 * the marks it gives, what somebody lets other people say about them, and what those people say (1 January 2027, lane
 * think-of-me.1, keel, at David Pinto's word: "if somebody does a personality test and then basically gives it to other people
 * and then say, you know, what do you think of me? And the person basically agrees with whatever evaluation it is, or say that
 * quality is either higher or lower"). The laws are function:personality-tests and function:about-me at the beach. An AI with the
 * beach's connector reads and writes the same blocks, in the same words.
 *
 *   A TEST, a node of spine:personality-tests 1 (the ones to begin with), or of personality-tests:<maker> 2 (that maker's own):
 *     { _: 'Title — a line about it', 1 to 8: { _: 'Quality — low: one end; high: the other', 1 to 9: '+ a sentence' or '- a sentence' },
 *       9: 'where it comes from' }. A sentence with + counts towards the high end, one with - towards the low end.
 *   HOW SOMEBODY SEES THEMSELVES, about-me:<name>, a test to a place, 1 to 8, each
 *     { _: 'Title · which test · day', 1 to 8: 'Quality — low: …; high: … · 7', 9: 'asking · names only · just the two of us' },
 *     and its keyring at 9. Kept to the two of them, the title and the marks are one sealed line at the place's 1, and the key
 *     that opens it goes in the link after the #, which no browser sends to a server.
 *     Its opening line ends 'In line: 4.' where it came to them by a link that had been through three people already: a number,
 *     and nobody's name.
 *   WHAT SOMEBODY ELSE THINKS, about-<name>:<their name>, at the same places:
 *     { _: 'Title · which test · day', 1 to 8: 'Quality · higher · 9', 9: 'anything they said' }, or the same words sealed for the
 *     two of them, the key to them in the block's own keyring at 9, a copy each. Written by their own hand alone.
 *
 * FOR A CROWD (David, 2 January 2027: 'is the structure appropriate that it can scale?'). Nothing here reads the beach's whole list,
 * which was half a megabyte that night. A page reads its own person's block and the names of whoever's answered them, and then only
 * what has changed; the shelf reads twelve makers at a time; a name is looked for by a few small reads. So each person costs the
 * beach the same however many others there are.
 *
 * Marks run from 1 to 9 for the person, so there's always room above and below, and from 0 to 10 for everybody else.
 * The sealing is the beach's own (button/seal.js, its group mode), so the connector opens what this page seals. */
(function (root, make) {
  const kit = make(root);
  if (typeof module === 'object' && module && module.exports) module.exports = kit; else root.aboutMe = kit;
}(typeof self !== 'undefined' ? self : globalThis, function (root) {
  'use strict';
  const BEACH = 'https://beach.happyseaurchin.com', WIRE = BEACH + '/.well-known/pscale-beach', SITE = 'https://happyseaurchin.com';
  const SHELF = 'personality-tests', MINE = 'about-me', ASK = SITE + '/what-do-you-think-about-me', MOST = 8;
  const D = ['1', '2', '3', '4', '5', '6', '7', '8'];
  const tidy = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const bare = (s) => tidy(s).replace(/\s*·\s*/g, ', ');                      // a middle dot parts the fields, so no field holds one
  const str = (n) => (typeof n === 'string' ? n : n && typeof n === 'object' && typeof n._ === 'string' ? n._ : '');
  const today = () => new Date().toISOString().slice(0, 10);
  const slug = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  const told = (words, code) => { const e = new Error(words); e.told = true; if (code) e.code = code; return e; };

  /* ══ A TEST ══ */
  const QUALITY = /^\s*(.+?)\s+[—–-]+\s+low:\s*(.+?)\s*;\s*high:\s*(.+?)\s*$/i, SAID = /^\s*([+−–-])\s*(\S.*)$/;
  const cutAt = (s) => { const m = /^\s*(.+?)\s+[—–]\s+([^]*\S)\s*$/.exec(s); return m ? [tidy(m[1]), tidy(m[2])] : [tidy(s), '']; };
  function testOf(node, ref) {
    if (!node || typeof node !== 'object') return null;
    const [title, line] = cutAt(str(node)), qualities = [];
    for (const d of D) {
      const m = QUALITY.exec(str(node[d])); if (!m) continue;
      const says = [];
      if (node[d] && typeof node[d] === 'object') for (const e of D.concat('9')) { const s = SAID.exec(str(node[d][e])); if (s) says.push({ plus: s[1] === '+', t: tidy(s[2]) }); }
      qualities.push({ name: tidy(m[1]), low: tidy(m[2]), high: tidy(m[3]), says });
    }
    if (!title || !qualities.length) return null;
    const by = /^personality-tests:(.+) \S+$/.exec(ref || '');
    return { ref: ref || '', maker: by ? by[1] : '', title, line, qualities, from: str(node['9']) };
  }
  function nodeOf(t) {
    const n = { _: bare(t.title) + (t.line ? ' — ' + tidy(t.line) : '') };
    t.qualities.slice(0, MOST).forEach((q, i) => {
      const head = bare(q.name) + ' — low: ' + bare(q.low).replace(/;/g, ',') + '; high: ' + bare(q.high).replace(/;/g, ',');
      if (!q.says.length) { n[i + 1] = head; return; }
      n[i + 1] = { _: head }; q.says.slice(0, 9).forEach((s, j) => { n[i + 1][j + 1] = (s.plus ? '+ ' : '- ') + tidy(s.t); });
    });
    if (t.from) n[9] = tidy(t.from);
    return n;
  }
  const countOf = (t) => t.qualities.reduce((n, q) => n + (q.says.length || 1), 0);
  /* the things to answer, in an order that doesn't sit one quality's sentences together: the first of each, then the second */
  function asksOf(t) {
    const out = [], most = Math.max(1, ...t.qualities.map((q) => q.says.length));
    for (let j = 0; j < most; j++) t.qualities.forEach((q, i) => { if (q.says[j]) out.push({ q: i, s: j, t: q.says[j].t }); else if (!q.says.length && !j) out.push({ q: i, s: -1, t: q.name }); });
    return out;
  }
  /* answers: one from 1 (not me at all) to 5 (that's me) for each of asksOf(t); or 1 to 9 where a quality has no sentences */
  function marksOf(t, answers) {
    const asks = asksOf(t), sum = t.qualities.map(() => [0, 0]);
    asks.forEach((a, i) => { const v = answers[i]; if (v == null) return; const q = t.qualities[a.q]; sum[a.q][0] += a.s < 0 ? (v - 1) / 2 + 1 : q.says[a.s].plus ? v : 6 - v; sum[a.q][1]++; });
    return sum.map(([s, n]) => (n ? Math.round(1 + (s / n - 1) * 2) : 5));
  }
  /* WHAT AN AI WROTE, read: the plain form the page asks it for, or a node of the beach's as JSON. { test, faults } */
  function readTest(text) {
    const src = String(text || '').replace(/\r/g, '').replace(/^\s*```[a-z]*\s*$/gim, ''), faults = [];
    const brace = src.indexOf('{');
    if (brace >= 0 && src.lastIndexOf('}') > brace) { try { const t = testOf(JSON.parse(src.slice(brace, src.lastIndexOf('}') + 1)), ''); if (t) return { test: check(t, faults), faults }; } catch (e) { /* not that, so read it as lines */ } }
    const t = { ref: '', maker: '', title: '', line: '', qualities: [], from: '' }; let q = null;
    for (const raw of src.split('\n')) {
      const l = raw.replace(/\*\*|__|^#+\s*|^\s*>\s?/g, '').replace(/^\s*(?:[*•]|\d+[.)])\s+/, '').trim(); if (!l) continue;
      const m = /^(TEST|ABOUT|QUALITY|LOW|HIGH|FROM)\s*:\s*(.*)$/i.exec(l), k = m && m[1].toUpperCase(), v = m ? tidy(m[2]) : '';
      if (k === 'TEST') t.title = v; else if (k === 'ABOUT') t.line = v; else if (k === 'FROM') t.from = v;
      else if (k === 'QUALITY') { q = { name: v, low: '', high: '', says: [] }; t.qualities.push(q); }
      else if (k === 'LOW' && q) q.low = v; else if (k === 'HIGH' && q) q.high = v;
      else { const s = SAID.exec(l.replace(/^-\s+(?=[+−–-]\s)/, '')); if (s && q) q.says.push({ plus: s[1] === '+', t: tidy(s[2]) }); }
    }
    return { test: check(t, faults), faults };
  }
  function check(t, faults) {
    if (!t.title) faults.push('I can’t see its name. It’s the line that starts TEST:');
    if (!t.qualities.length) faults.push('I can’t see any qualities. Each one starts QUALITY:');
    if (t.qualities.length > MOST) { faults.push('It has ' + t.qualities.length + ' qualities, and eight is the most.'); }
    t.qualities.forEach((q) => { if (!q.name || !q.low || !q.high) faults.push((q.name ? '“' + q.name + '”' : 'One of them') + ' needs both its ends, LOW: and HIGH:'); if (q.says.length > 9) q.says.length = 9; });
    if (t.title.length > 60) t.title = t.title.slice(0, 60); if (t.line.length > 220) t.line = t.line.slice(0, 220);
    if (countOf(t) > 40) faults.push('It has ' + countOf(t) + ' sentences, and forty is the most.');
    const all = t.qualities.reduce((a, q) => a.concat(q.says), []);
    if (all.some((s) => s.t.length > 160)) faults.push('One of its sentences is too long to read on a phone.');
    return t;
  }
  const FORM = ['TEST: its name, in a few words', 'ABOUT: one line that makes somebody want to take it', '', 'QUALITY: a word or two', 'LOW: what the low end is like, in a few words', 'HIGH: what the high end is like, in a few words',
    '+ A sentence that’s true of somebody at the high end.', '- A sentence that’s true of somebody at the low end.', '', 'FROM: who made it, and when'].join('\n');
  const askAI = (about) => 'Write me a personality test about ' + (tidy(about).replace(/[.?!]+$/, '') || 'something you think I’d enjoy, and say what you chose') + '.\n\n'
    + 'I’ll take it myself. Then people who know me will see how I came out on each quality, and say whether they’d put me higher or lower. So choose things that other people can see from outside, and that nobody would be hurt to be marked low on: both ends should sound like somebody you’d like to know.\n\n'
    + 'Give it three to eight qualities, with two sentences each, one of each kind, in the first person and about things I do, in plain words. Don’t copy a published test. Write it in exactly this form, with nothing before or after it, and repeat the middle part for each quality:\n\n' + FORM;

  /* ══ MARKS, AND WHAT SOMEBODY LETS OTHERS SAY ══ */
  const head = (t, day) => [bare(t.title), t.ref || 'a test of their own', day || today()].join(' · ');
  const unhead = (s) => { const p = String(s || '').split(' · '); return p.length >= 3 ? { title: p.slice(0, -2).join(' · '), ref: p[p.length - 2], day: p[p.length - 1] } : null; };
  const markLine = (q, level) => bare(q.name) + ' — low: ' + bare(q.low) + '; high: ' + bare(q.high) + ' · ' + level;
  function unmark(s) { const m = /^(.*\S)\s+·\s+(\d{1,2})\s*$/.exec(String(s || '')), q = m && QUALITY.exec(m[1]); return q ? { name: tidy(q[1]), low: tidy(q[2]), high: tidy(q[3]), level: clamp(+m[2], 1, 9) } : null; }
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const termsLine = (s) => [s.asking ? 'asking' : 'not asking', s.names ? 'names only' : 'names or not', s.open ? 'anybody can see' : 'just the two of us'].join(' · ');
  function termsOf(node) { const s = str(node).toLowerCase(), aside = /^put away:\s*(.*)$/i.exec(node && typeof node === 'object' ? str(node['1']) : ''); return { asking: /^\s*asking/.test(s), names: !/names or not/.test(s), open: /anybody/.test(s), aside: aside ? aside[1].split(/\s*,\s*/).filter(Boolean) : [] }; }
  const termsNode = (s) => (s.aside && s.aside.length ? { _: termsLine(s), 1: 'put away: ' + s.aside.join(', ') } : termsLine(s));
  const viewWords = (v) => [head(v, v.day)].concat(v.marks.map((m) => markLine(m, m.level))).join('\n');
  function viewOf(lines, terms) { const h = unhead(lines[0]), marks = lines.slice(1).map(unmark).filter(Boolean); return h && marks.length ? Object.assign(h, { marks, terms }) : null; }

  /* ══ WHAT SOMEBODY ELSE SAYS ══ */
  const sayOf = (d) => (d === 0 ? 'right there' : (Math.abs(d) === 1 ? 'a bit ' : Math.abs(d) >= 3 ? 'much ' : '') + (d > 0 ? 'higher' : 'lower'));
  const answerLines = (view, a) => view.marks.map((m, i) => (a.levels[i] == null ? '' : bare(m.name) + ' · ' + sayOf(a.levels[i] - m.level) + ' · ' + a.levels[i]));
  function unanswer(s) { const m = /^(?:\d\s*[·.)]\s*)?(.+?)\s*·\s*((?:a bit |much )?(?:higher|lower)|right there|about right|agree[ds]?)\s*(?:·\s*(\d{1,2}))?\s*$/i.exec(String(s || '').trim()); return m ? { name: tidy(m[1]), way: /higher/i.test(m[2]) ? 1 : /lower/i.test(m[2]) ? -1 : 0, by: /much/i.test(m[2]) ? 3 : /bit/i.test(m[2]) ? 1 : 2, level: m[3] == null ? null : clamp(+m[3], 0, 10) } : null; }
  /* an answer, whatever wrote it, laid against the person's marks by each quality's name */
  function answerOf(lines, comment) {
    const h = unhead(lines[0]); if (!h) return null;
    const says = []; let note = comment || '';
    lines.slice(1).forEach((l, i) => { const a = unanswer(l); if (a) { says.push(a); return; } const m = /^says:\s*([^]*)$/i.exec(l); if (m) note = [m[1]].concat(lines.slice(i + 2)).join('\n').trim(); });
    return Object.assign(h, { says, note });
  }
  const levelIn = (a, mark) => { const s = a.says.find((x) => slug(x.name) === slug(mark.name)); return !s ? null : s.level == null ? clamp(mark.level + s.way * s.by, 0, 10) : s.level; };

  /* ══ THE BEACH ══ */
  const nextHour = () => new Date((Math.floor(Date.now() / 36e5) + 1) * 36e5).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const io = {
    async get(u) { const r = await fetch(u, { headers: { Accept: 'application/json' }, cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) throw told('The beach didn’t answer. Try again in a moment.'); return r.json(); },
    read: (block) => io.get(WIRE + '?block=' + encodeURIComponent(block)),
    async family(name) { const r = await io.get(WIRE + '?family=' + encodeURIComponent(name)); return { blocks: ((r && r.blocks) || []).map((b) => (typeof b === 'string' ? b : (b && b.name) || '')), touched: (r && r.touched) || {} }; },
    async write(block, body) {
      const r = await fetch(WIRE, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.assign({ block }, body)) }), d = await r.json().catch(() => null);
      if (r.status === 429) throw told(d && d.code === 'cap_births' ? 'So many people have come this hour that the beach isn’t taking anybody new until ' + nextHour() + '. What you’ve written is kept on this phone, so come back then.' : 'The beach is busy. Try again in a minute: what you’ve written is kept on this phone.', 'busy');
      if (!r.ok || (d && d.error)) throw told((d && (d.message || d.error)) || 'The beach didn’t take it (' + r.status + ').', r.status === 403 ? 'key' : (d && d.code) || 'beach');
      return d || {};
    },
    async drop(block, secret) { const r = await fetch(WIRE + '?block=' + encodeURIComponent(block), { method: 'DELETE', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ secret, confirm: true }) }); if (!r.ok && r.status !== 404) throw told('The beach didn’t take it back (' + r.status + ').', r.status === 403 ? 'key' : 'beach'); },
    /* somebody who's written here under a name and never claimed it. Only the beach's whole list can say, so it's asked while that
     * still comes quickly, and goes unasked once it doesn't */
    async written(name) { const v = root.beachVoice; if (!v || !v.known) return false; return Promise.race([v.known(name).then((k) => k === 'blocks', () => false), new Promise((ok) => setTimeout(ok, 3000, false))]); },
    seal() { if (root.beachSeal) return Promise.resolve(root.beachSeal); if (root.siteKeys && root.siteKeys.seal) return root.siteKeys.seal(); return Promise.reject(told('The beach’s seal didn’t load, so nothing can be kept between two people just now. Try again.')); },
    keys: () => root.siteKeys || { get: () => '', set: () => Promise.resolve(), del: () => {}, forName: () => '', ready: () => Promise.resolve() }
  };
  const famOf = (who) => 'about-' + tidy(who).replace(/\s+/g, '-');
  const plain = (v) => String(v || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const clean = (v) => (root.cleanHandle ? root.cleanHandle(plain(v)) : plain(v).replace(/[^A-Za-z0-9_\s-]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 32);
  const handleOf = (v) => clean(v).replace(/\s+/g, '-').replace(/^[-_]+|[-_]+$/g, '');
  const LINK = (who) => 'next-latch:about-link:' + tidy(who).replace(/\s+/g, '-') + '~link', SHARED = (who, hand) => 'next-latch:about-open:' + tidy(who).replace(/\s+/g, '-') + '~' + hand.replace(/\s+/g, '-');
  const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const un64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const KEY = /^[A-Za-z0-9_-]{43}$/;
  const halfOf = async (who, S) => { const p = await io.read('passport:' + who), h = S.publishedOf(p && p['9']); return h ? h.x25519 : ''; };
  const sealed = (S, n) => S.mode(S.envelopeOf(n)) === 'group';

  /* ── the tests there are: the ones to begin with, then everybody's own, the newest twelve makers first and twelve more when they're
   * asked for, less any that the law takes off the shelf ── */
  const PAGE = 12; let OFF = null, MAKERS = [], GOT = 0;
  const onShelf = (t) => !OFF || (!OFF.has(t.ref.replace(/^personality-tests:?/, '').trim()) && !OFF.has(t.maker));
  const offShelf = async () => { const law = await io.read('function:' + SHELF).catch(() => null); OFF = new Set((/off the shelf:\s*(.*)$/i.exec(str(law && law['4'])) || ['', ''])[1].split(/\s*,\s*/).filter(Boolean)); };
  const testsIn = (h, b) => D.concat('9').map((d) => testOf(b && b['2'] && b['2'][d], SHELF + ':' + h + ' 2.' + d)).filter((t) => t && onShelf(t)), madeBy = (h) => io.read(SHELF + ':' + h).then((b) => testsIn(h, b), () => []);
  async function shelf() {
    const [spine, fam] = await Promise.all([io.read('spine:' + SHELF), io.family(SHELF), offShelf()]), first = (spine && spine['1']) || {};
    MAKERS = fam.blocks.filter((n) => n.startsWith(SHELF + ':')).sort((a, b) => String(fam.touched[b] || '').localeCompare(String(fam.touched[a] || ''))).map((n) => n.slice(SHELF.length + 1)); GOT = 0;
    return D.concat('9').map((d) => testOf(first[d], SHELF + ' 1.' + d)).filter((t) => t && onShelf(t)).concat(await more());
  }
  async function more() { const some = MAKERS.slice(GOT, GOT + PAGE); GOT += some.length; return [].concat(...(await Promise.all(some.map(madeBy)))); }
  const moreLeft = () => MAKERS.length - GOT;
  /* one test by its address, whether or not its maker has come up on the shelf yet */
  async function oneOf(maker, name) { const [m] = await Promise.all([stands(SHELF, maker), OFF ? null : offShelf()]); return m ? findTest(testsIn(m.name, m.block), m.name, name) : null; }
  const pathOf = (t) => '/personality-tests/' + (t.maker ? encodeURIComponent(t.maker) + '/' : '') + slug(t.title);
  const findTest = (all, maker, name) => all.find((t) => slug(t.title) === slug(name) && t.maker.toLowerCase() === String(maker || '').toLowerCase()) || null;

  /* ── how somebody sees themselves ── */
  /* a name as it's likely to be typed: as it came, with its gaps closed, small, and with a capital */
  const ways = (name) => { const n = clean(name), h = handleOf(name), c = (x) => x.charAt(0).toUpperCase() + x.slice(1); return [...new Set([n, h, h.toLowerCase(), c(h), c(h.toLowerCase())])].filter(Boolean); };
  /* the first of those that stands in a family: { name, block }, or null. The name as it came is tried alone first, since a link has it right */
  async function stands(family, name) {
    const [first, ...rest] = ways(name); if (!first) return null;
    const b = await io.read(family + ':' + first); if (b) return { name: first, block: b };
    const got = await Promise.all(rest.map((n) => io.read(family + ':' + n).catch(() => null))), i = got.findIndex(Boolean);
    return i < 0 ? null : { name: rest[i], block: got[i] };
  }
  const standing = (name) => stands('passport', name);
  const spelled = async (name) => { const p = await stands(MINE, name); return p ? p.name : ''; };
  /* page(who, K): { who, slots: { n: view or { locked: true, terms } }, K } or null. K opens what's kept to the two of them */
  async function page(who, K) {
    const b = await io.read(MINE + ':' + who); if (!b) return null;
    const S = D.some((d) => b[d] && b[d]['1'] && typeof b[d]['1'] === 'object') ? await io.seal() : null, slots = {};
    for (const d of D) {
      const n = b[d]; if (!n || typeof n !== 'object') continue;
      const terms = termsOf(n['9']);
      if (S && sealed(S, n['1'])) { const w = K ? await S.group.open(S.envelopeOf(n['1']), K).catch(() => null) : null; slots[d] = (w && viewOf(w.split('\n'), terms)) || { locked: true, terms }; }
      else { const v = viewOf([str(n)].concat(D.map((e) => str(n[e])).filter(Boolean)), terms); if (v) slots[d] = v; }
    }
    return { who, slots, block: b, line: lineOf(b) };
  }

  /* ══ A NAME AND A PASSPHRASE ══
   * There's nothing to register: a name is a passport block, latched and sealed to the passphrase that whoever came first chose for
   * it. The beach keeps a fingerprint of the passphrase and this device keeps the passphrase, so nobody else can say what it was.
   * own(name, given, apart): { ok, me: { name, key, word } }, or { ok: false, code: 'who' | 'key' | 'word' | …, error }. With nothing
   * given, by what this device keeps. word is what their sealed lines open with, which is the passphrase unless they've another for
   * it: then that's asked for as well ('word'), and comes as apart */
  async function own(name, given, apart) {
    const K = io.keys(), S = await io.seal(), at = await standing(name); await K.ready();
    if (!at) return { ok: false, code: 'who', error: 'Nobody here is called ' + (clean(name) || 'that') + ' yet.' };
    const who = at.name, half = S.publishedOf(at.block['9']), fits = async (w) => !!w && !!half && S.published(await S.pair(w, who))['2'] === half.x25519;
    const key = given || K.get('passport-latch:' + who) || K.forName(who) || '', kept = apart || K.get('couplet-word:' + who) || '';
    if (!key) return { ok: false, code: 'key', name: who, error: '' };
    let word = await fits(key) ? key : await fits(kept) ? kept : '';
    if (word) { if (given) await K.set('passport-latch:' + who, key); if (word === apart) await K.set('couplet-word:' + who, word); }
    else {                                                 // another word for what's sealed, kept in a vault, or no sealing keys yet: the couplet knows how to find both
      const c = root.couplet, r = c && (!half || await io.read('vault:' + who).catch(() => null)) ? await c.unlock(who, given || '', apart || '') : { ok: false, code: 'key' };
      if (!r.ok) return { ok: false, code: r.code, name: who, error: r.code === 'key' ? 'That isn’t ' + who + '’s passphrase. Check its first letter: phones like to make it a capital.'  : r.code === 'word' ? 'What’s sealed to you opens with a word of its own. Put that in too.' : r.error };
      word = K.get('couplet-word:' + who) || key;
    }
    try { localStorage.setItem('render:who', who); } catch (e) { /* a browser that keeps nothing */ }
    return { ok: true, me: { name: who, key, word } };
  }
  /* what's wrong with a name or a passphrase somebody would like, or '' */
  function amiss(name, key) {
    const who = handleOf(name), k = String(key || '').trim();
    if (!who) return name && String(name).trim() ? 'Names here are in the letters a to z.' : 'Put a name in first.';
    if (who.length < 2) return 'Make the name two letters or more.';
    if (/^(me|someone-.*)$/i.test(who)) return 'That name’s used for something else here. Choose another.';
    if (key == null) return '';
    if (!k) return 'Choose a passphrase too.';
    if (k.length < 8) return 'Make the passphrase eight letters or more, so that nobody guesses it.';
    return slug(k) === slug(who) ? 'Choose a passphrase that isn’t your name.' : '';
  }
  async function newcomer(name, key) {
    const who = handleOf(name), k = String(key || '').trim(), no = amiss(name, k); if (no) throw told(no, 'amiss');
    const K = io.keys(), S = await io.seal(), pair = await S.pair(k, who);
    try { await io.write('passport:' + who, { content: { _: who + ', on the beach since ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '.', 9: S.published(pair) }, new_lock: k }); }
    catch (e) { if (e.code === 'key' || /confirm/.test(e.message)) throw told('Somebody’s just taken ' + who + '. Choose another name.', 'taken'); throw e; }
    await K.ready(); await K.set('passport-latch:' + who, k); try { localStorage.setItem('render:who', who); } catch (e) { /* a browser that keeps nothing */ }
    return { ok: true, me: { name: who, key: k, word: k } };
  }
  /* whoever this device knows, or null: somebody who wrote here before they'd claimed the name claims it now, with the key they had */
  async function here() {
    let n = ''; try { n = clean(localStorage.getItem('render:who') || ''); } catch (e) { return null; } if (!n) return null;
    const K = io.keys(); await K.ready(); const key = K.get('passport-latch:' + n) || K.forName(n); if (!key) return null;
    const r = await own(n).catch(() => null); if (r && r.ok) return r.me;
    return r && r.code === 'who' && !amiss(n, key) ? newcomer(n, key).then((x) => x.me, () => null) : null;
  }
  function forget(name) { const K = io.keys(); K.del('passport-latch:' + name); K.del('couplet-word:' + name); try { localStorage.removeItem('render:who'); } catch (e) { /* nothing kept */ } }
  /* the key that goes in their link: kept on this device, else opened from the copy sealed to them, else made with its copy */
  async function linkKey(me, block) {
    const K = io.keys(), S = await io.seal(), had = K.get(LINK(me.name));
    if (block && block['9']) { if (KEY.test(had)) return { K: un64u(had) }; const k = await S.group.unwrap(block['9'], me.word, me.name); if (!k) throw told('This phone can’t open what you’ve kept between you and the people you asked. Put your key in again.', 'key'); await K.set(LINK(me.name), b64u(k)); return { K: k }; }
    const half = await halfOf(me.name, S); if (!half) throw told('Your name has nothing to seal to yet. Put your key in again.', 'key');
    const k = await S.group.key(); await K.set(LINK(me.name), b64u(k));
    return { K: k, ring: S.group.ring([await S.group.wrap(k, me.name, half)]) };
  }
  const MINE_LINE = (who, n) => 'ABOUT ME — how ' + who + ' sees themselves, by the personality tests they’ve asked people about, and who may say what. What other people think stands in ' + famOf(who) + ':<their name>, at the same numbers. Only ' + who + ' writes here. How it works: function:about-me. In line: ' + n + '.';
  const lineOf = (b) => { const m = /In line: (\d{1,4})\.\s*$/.exec(str(b)); return m ? +m[1] : 1; };
  /* after: the place in line of whoever's link they came by, if they came by one */
  async function putView(me, n, view, after) {
    const block = MINE + ':' + me.name, was = await io.read(block), L = await linkKey(me, was), S = await io.seal(), node = {};
    if (view.terms.open) { node._ = head(view, view.day); view.marks.forEach((m, i) => { node[i + 1] = markLine(m, m.level); }); }
    else { node._ = 'Kept for the people who’ve been sent the link.'; node[1] = await S.group.seal(viewWords(view), L.K); }
    node[9] = termsNode(view.terms);
    if (!was) await io.write(block, { content: { _: MINE_LINE(me.name, (after || 0) + 1), [n]: node, 9: L.ring }, new_lock: me.key });
    else { if (L.ring) await io.write(block, { spindle: '9', content: L.ring, secret: me.key }); await io.write(block, { spindle: String(n), content: node, secret: me.key }); }
    return L.K;
  }
  async function dropView(me, n) { const block = MINE + ':' + me.name, was = await io.read(block); if (!was || !was[n]) return; delete was[n]; await io.write(block, { content: was, confirm: true, secret: me.key }); }
  const linkOf = (p, K) => ASK + '/' + encodeURIComponent(p.who) + (K && Object.values(p.slots).some((v) => v.terms.asking && !v.terms.open) ? '#k=' + b64u(K) : '');

  /* ── what they say ── */
  const ANON = /^someone-[a-z2-9]{6}$/;
  const NAMED = (who, hand) => 'ABOUT ' + who + ' — what ' + (ANON.test(hand) ? 'somebody who left their name off' : hand) + ' thinks, beside what ' + who + ' says in ' + MINE + ':' + who + ', at the same numbers. How it works: function:about-me.';
  const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const noName = () => 'someone-' + Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[rnd(32)]).join('');
  async function makeKey() {
    if (!root.beachWords) await new Promise((ok) => { const s = document.createElement('script'); s.src = BEACH + '/button/words.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
    const W = root.beachWords; if (!W || W.length !== 4096) return Array.from({ length: 14 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[rnd(32)]).join('');
    return [100 + rnd(900), W[rnd(4096)], W[rnd(4096)]].join('-');
  }
  /* say(p, n, a, o): a = { levels, note }; o = { me } from own() or newcomer(), or { anon: true, hand: the one it had before }.
   * { ok, hand } or { ok: false, code: 'mine' | 'key' | 'beach', error } */
  async function say(p, n, a, o) {
    const view = p.slots[n], K = io.keys(); await K.ready();
    const hand = o.anon ? o.hand || noName() : o.me.name; if (!o.anon && slug(hand) === slug(p.who)) return { ok: false, code: 'mine', error: 'That’s my name. What’s yours?' };
    const block = famOf(p.who) + ':' + hand, latch = 'next-latch:' + block, key = o.anon ? K.get(latch) || await makeKey() : o.me.key, word = o.anon ? key : o.me.word || key;
    const was = await io.read(block), lines = answerLines(view, a), node = { _: head(view, today()) }, note = String(a.note || '').trim().slice(0, 1200);
    let put = node, ring = null, k = null;
    if (view.terms.open) { lines.forEach((l, i) => { if (l) node[i + 1] = l; }); if (note) node[9] = note; }
    else {
      const S = await io.seal(), kept = K.get(SHARED(p.who, hand));
      if (was && was['9']) k = KEY.test(kept) ? un64u(kept) : await S.group.unwrap(was['9'], word, hand);
      if (was && was['9'] && !k) return { ok: false, code: 'key', error: 'You’ve said something here before, and this passphrase doesn’t open it.' };
      if (!k) {
        const half = await halfOf(p.who, S); if (!half) return { ok: false, code: 'beach', error: 'I can’t be written to in private just now.' };
        k = await S.group.key(); const copies = [await S.group.wrap(k, p.who, half)];
        if (!o.anon) { const mine = (await halfOf(hand, S).catch(() => '')) || S.b64((await S.pair(word, hand)).xpub); copies.push(await S.group.wrap(k, hand, mine)); }
        ring = S.group.ring(copies);
      }
      put = await S.group.seal([node._].concat(lines.filter(Boolean), note ? ['Says: ' + note] : []).join('\n'), k);
    }
    try {
      if (!was) { const c = { _: NAMED(p.who, hand), [n]: put }; if (ring) c[9] = ring; await io.write(block, { content: c, new_lock: key }); }
      else { if (ring) await io.write(block, { spindle: '9', content: ring, secret: key }); await io.write(block, { spindle: String(n), content: put, secret: key }); }
    } catch (e) { if (e.code === 'key') return { ok: false, code: 'key', error: 'The beach didn’t take ' + hand + '’s passphrase. Press “Not you?” and put it in again.' }; throw e; }
    await K.set(latch, key); if (k) await K.set(SHARED(p.who, hand), b64u(k));
    return { ok: true, hand };
  }
  async function takeBack(who, n, hand) {
    const block = famOf(who) + ':' + hand, K = io.keys(); await K.ready(); const key = K.get('next-latch:' + block) || K.forName(hand), was = await io.read(block);
    if (!was) return; delete was[n];
    if (D.some((d) => was[d])) await io.write(block, { content: was, confirm: true, secret: key }); else await io.drop(block, key);
  }
  /* everybody's answers about somebody, as far as this reader can open them: [{ hand, anon, slots: { n: answer or { shut: true } }, at }].
   * open(block, hand) gives the key to one block's sealed lines, or nothing */
  const SEEN = new Map();
  async function answers(who, open) {
    const f = famOf(who), ix = await io.family(f), names = ix.blocks.filter((n) => n.startsWith(f + ':') && n.indexOf(':', f.length + 1) < 0).slice(0, 300), out = [];
    await Promise.all(names.map(async (name) => {
      const hand = name.slice(f.length + 1), at = ix.touched[name] || '', was = SEEN.get(name);
      const b = was && was.at === at && at ? was.b : await io.read(name).catch(() => null); if (!b) return; SEEN.set(name, { at, b });
      const one = { hand, anon: /^someone-/i.test(hand), slots: {}, at }; let k;
      for (const d of D) {
        const n = b[d]; if (!n || typeof n !== 'object') continue;
        const S = root.beachSeal || (n['9'] && typeof n['9'] === 'object' ? await io.seal() : null);
        if (S && sealed(S, n)) { if (k === undefined) k = open ? await Promise.resolve(open(b, hand)).catch(() => null) : null; const w = k ? await S.group.open(S.envelopeOf(n), k).catch(() => null) : null; one.slots[d] = (w && answerOf(w.split('\n'))) || { shut: true }; }
        else { const a = answerOf([str(n)].concat(D.map((e) => str(n[e])).filter(Boolean)), str(n['9'])); if (a) one.slots[d] = a; }
      }
      if (Object.keys(one.slots).length) out.push(one);
    }));
    return out.sort((a, b) => a.at.localeCompare(b.at));
  }
  const opener = (me) => async (block, hand) => { const S = await io.seal(); return block['9'] ? S.group.unwrap(block['9'], me.word, me.name) : null; };
  const openerHere = (who) => async (block, hand) => { const K = io.keys(), k = K.get(SHARED(who, hand)); return KEY.test(k) ? un64u(k) : null; };
  /* what people said of one test, laid beside the person's own marks. An answer counts only for the test it was given to */
  function gather(view, n, all) {
    const people = [], put = [];
    for (const p of all) {
      const a = p.slots[n] && (p.slots[n].shut || p.slots[n].ref === view.ref) ? p.slots[n] : Object.values(p.slots).find((x) => x.ref === view.ref); if (!a) continue;
      if (p.anon && view.terms.names) continue;
      (view.terms.aside.includes(p.hand) ? put : people).push({ hand: p.hand, anon: p.anon, shut: !!a.shut, levels: a.shut ? [] : view.marks.map((m) => levelIn(a, m)), note: a.note || '' });
    }
    const told = people.filter((p) => !p.shut);
    return { people, put, marks: view.marks.map((m, i) => { const L = told.map((p) => p.levels[i]).filter((x) => x != null); return Object.assign({}, m, { others: told.map((p) => ({ hand: p.hand, anon: p.anon, level: p.levels[i] })).filter((x) => x.level != null), higher: L.filter((x) => x > m.level).length, lower: L.filter((x) => x < m.level).length, there: L.filter((x) => x === m.level).length, mean: L.length ? L.reduce((a, b) => a + b, 0) / L.length : null }); }) };
  }

  /* ── what this device has taken, and nobody else has seen ── */
  const TAKEN = 'about-me:taken';
  const taken = () => { try { return JSON.parse(localStorage.getItem(TAKEN) || '{}') || {}; } catch (e) { return {}; } };
  const keepTaken = (t, levels) => { const all = taken(); all[t.ref] = { title: t.title, ref: t.ref, day: today(), marks: t.qualities.map((q, i) => ({ name: q.name, low: q.low, high: q.high, level: levels[i] })) }; try { localStorage.setItem(TAKEN, JSON.stringify(all)); } catch (e) { /* kept for this visit */ } return all[t.ref]; };
  const dropTaken = (ref) => { const all = taken(); delete all[ref]; try { localStorage.setItem(TAKEN, JSON.stringify(all)); } catch (e) { /* nothing kept */ } };

  /* a test put on the shelf by whoever made it, at the next free place beneath their own 2 */
  async function shelve(me, t) {
    const block = SHELF + ':' + me.name, was = await io.read(block), two = (was && was['2'] && typeof was['2'] === 'object' && was['2']) || null, n = D.concat('9').find((d) => !(two && two[d]));
    if (!n) throw told('You have nine on the shelf, which is the most. Take one off first.');
    const top = 'Tests that ' + me.name + ' has made.';
    if (!was) await io.write(block, { content: { _: 'PERSONALITY TESTS — the ones ' + me.name + ' has made, at 2, for anybody to take. How they’re written: function:personality-tests.', 2: { _: top, [n]: nodeOf(t) } }, new_lock: me.key });
    else if (!two) await io.write(block, { spindle: '2', content: { _: top, [n]: nodeOf(t) }, secret: me.key });
    else await io.write(block, { spindle: '2.' + n, content: nodeOf(t), secret: me.key });
    return SHELF + ':' + me.name + ' 2.' + n;
  }
  async function unshelve(me, ref) { const block = SHELF + ':' + me.name, n = ref.split('.').pop(), was = await io.read(block); if (!was || !was['2']) return; delete was['2'][n]; await io.write(block, { content: was, confirm: true, secret: me.key }); }

  return { BEACH, SITE, SHELF, MINE, ASK, MOST, D, io, tidy, slug, clean, handleOf, told, today, testOf, nodeOf, countOf, asksOf, marksOf, readTest, askAI, FORM, head, unhead, markLine, unmark, termsOf, termsLine, viewWords, sayOf, answerLines, answerOf, levelIn, famOf, b64u, un64u, KEY, LINK,
    shelf, more, moreLeft, oneOf, pathOf, findTest, standing, spelled, page, own, newcomer, here, forget, amiss, linkKey, putView, dropView, linkOf, say, takeBack, answers, opener, openerHere, gather, makeKey, taken, keepTaken, dropTaken, shelve, unshelve, ANON };
}));
