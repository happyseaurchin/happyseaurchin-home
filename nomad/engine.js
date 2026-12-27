/* engine.js — NOMAD's core: a world played in words, on pscale blocks.
 *
 * It holds no prompt, no rule's number and no place. Every word a mind is told, and every number a designer may turn,
 * stands in the law, a pscale block (nomad/law.json, and over it the lines a table keeps for itself at rules:nomad).
 * The world, its ground, its hours and what it refuses, is read where it stands, by the references the law names at 5.
 * What is left here is what a block cannot do: walk, count, roll, claim, and hand each call only what it may know.
 *
 *   1 PHYSICS    one block: a walk, a face, what a node keeps; an accumulator's head and what it owes
 *   2 THE CLOCK  the world's own hours, stepped by what is played
 *   3 THE DICE   the roll, fixed before anyone reads it; an outcome's word; how far it reaches
 *   4 CHEMISTRY  ground, hours and people walked at one address, and a frame cut from them for each call
 *   5 BIOLOGY    the loop: say, weigh, roll, weave, tell, keep; and beside it who may write, who looks on, what is told of it
 *
 * Two doors are handed in and never assumed. WIRE is where blocks live: read(base, block, spindle), write(base, body),
 * append(base, body), as doors.js speaks to a beach. MIND is whoever answers: ask({ system, input, size, max }) → text.
 * So the same engine runs in a page, on a server or in a test, on any beach and with any model.
 *
 * Its note is docs/pages/nomad-engine-js.md; its checks are scripts/check-nomad.mjs. */
(function (root) {
  'use strict';
  const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  // ═══ 1 PHYSICS ═══════════════════════════════════════════════════════════
  const isNode = (n) => !!n && typeof n === 'object' && !Array.isArray(n);
  /** A node's face: the string its underscores end in. What anyone sees. */
  const face = (n) => { while (isNode(n)) n = n._; return typeof n === 'string' ? n : ''; };
  const floorOf = (b) => { let f = 0; while (isNode(b)) { b = b._; f++; } return f; };
  const child = (n, d) => (isNode(n) ? n[d === '0' ? '_' : d] : undefined);
  const at = (b, path) => { for (const d of String(path)) b = child(b, d); return b; };
  const bare = (path) => String(path).replace(/0+$/, '');
  /** What a node keeps: its hidden directory, the digits beside a nested underscore. Never what anyone sees. */
  function kept(n) {
    const out = [];
    const all = (x) => { const f = face(x); if (f) out.push(f); if (isNode(x)) DIGITS.forEach((d) => all(x[d])); };
    if (isNode(n) && isNode(n._)) DIGITS.forEach((d) => all(n._[d]));
    return out;
  }
  const sentences = (t, n) => (String(t).match(/[^.!?]+[.!?]+["”']?\s*|[^.!?]+$/g) || []).slice(0, n).join('').trim();
  const nameOf = (t) => { const s = String(t).split(/\s+[—–]\s+/)[0].trim(); return s.length <= 70 ? s : sentences(t, 1); };

  /** An accumulator's entries, oldest first, each with the address the beach reads it by. */
  function entries(b) {
    const f = floorOf(b), out = [];
    if (!f) return out;
    (function go(n, depth, path) {
      if (depth === f) {
        if (n !== undefined && path.slice(-1) !== '0') out.push({ path, slot: path.replace(/^0+/, ''), e: isNode(n) ? n : { _: n } });
        return;
      }
      if (isNode(n)) ['_', ...DIGITS].forEach((k) => { if (n[k] !== undefined && !(k === '_' && !isNode(n[k]))) go(n[k], depth + 1, path + (k === '_' ? '0' : k)); });
    })(b, 0, '');
    return out;
  }
  /** What a container says of the span before it: the line at its zero. */
  const voiced = (b, path) => (/^0*$/.test(path) || !isNode(at(b, path)) ? '' : face(at(b, path)._).trim());
  /** An accumulator read by its head's spindle: what each container above the newest entry says of the span before it,
   *  then the newest container whole. However long the record, this is a handful of paragraphs. */
  function head(b) {
    const all = entries(b);
    if (!all.length) return { before: [], now: [] };
    const p = all[all.length - 1].path, before = [];
    for (let d = 1; d < p.length; d++) { const v = voiced(b, p.slice(0, d)); if (v) before.push(v); }
    return { before, now: all.filter((x) => x.path.slice(0, -1) === p.slice(0, -1)) };
  }
  /** The summaries the newest entry's containers owe (block-conventions 3.5): 10 voices 1 to 9, 100 the line 10 to 90. */
  function owed(b) {
    const all = entries(b), out = [];
    if (!all.length) return out;
    const p = all[all.length - 1].path, f = p.length;
    for (let d = 1; d < f; d++) {
      const q = p.slice(0, d);
      if (voiced(b, q)) continue;
      const boxes = [...new Set(all.map((x) => x.path.slice(0, d)))], prev = boxes[boxes.indexOf(q) - 1];
      if (prev === undefined) continue;
      const nine = d === f - 1 ? all.filter((x) => x.path.slice(0, d) === prev).map((x) => face(x.e))
        : [...new Set(all.filter((x) => x.path.slice(0, d) === prev).map((x) => x.path.slice(0, d + 1)))].map((s) => voiced(b, s));
      out.push({ address: q.padEnd(f, '0').replace(/^0+/, ''), before: voiced(b, prev), nine: nine.filter(Boolean) });
    }
    return out;
  }
  /** Put a node at an address, and add one at the next free slot, the block wrapped whole when its nines are full: what a
   *  beach does for itself, here for a table kept anywhere else. Both change the block they are given. */
  function put(b, addr, v) {
    const p = String(addr).padStart(floorOf(b), '0'); let n = b;
    for (const d of p.slice(0, -1)) { const k = d === '0' ? '_' : d; if (!isNode(n[k])) n[k] = n[k] === undefined ? {} : { _: n[k] }; n = n[k]; }
    n[p.slice(-1) === '0' ? '_' : p.slice(-1)] = v;
    return b;
  }
  function add(b, v) {
    const free = (x) => { const f = floorOf(x); for (let i = 0; i < 9 ** f; i++) { let s = ''; for (let j = 0, k = i; j < f; j++, k = Math.floor(k / 9)) s = ((k % 9) + 1) + s; if (at(x, s) === undefined) return s; } return ''; };
    let slot = free(b); if (!slot) { b = { _: b }; slot = free(b); }
    return { b: put(b, slot, v), slot, floor: floorOf(b) };
  }
  function merge(a, b) {
    if (!isNode(a) || !isNode(b)) return b === undefined ? a : b;
    const out = { ...a };
    Object.keys(b).forEach((k) => { out[k] = merge(a[k], b[k]); });
    return out;
  }
  /** A reference inside a line: *:<beach>:<block>[:<address>]. */
  const REF = /\*:(https?:\/\/[^\s:/]+(?::\d+)?(?:\/[^\s:]*)?):([a-z-]+:[A-Za-z0-9-]+)(?::([\d.]+))?/;
  const refIn = (t) => { const m = REF.exec(String(t || '')); return m ? { base: m[1], block: m[2], at: m[3] || '' } : null; };
  const plain = (t) => String(t || '').replace(/\s*\((?:[^()]*\*:[^()]*)\)/g, '').replace(REF, '').replace(/\s{2,}/g, ' ').trim();

  // ═══ 2 THE CLOCK ═════════════════════════════════════════════════════════
  // A moment is the world's address for it: its digits to the floor, a point, then the minute and the breath.
  const RUNG = { breath: -2, minute: -1, beat: 0, part: 1, day: 2, week: 3, month: 4, season: 5, year: 6 };
  const RUNG_NAME = Object.fromEntries(Object.entries(RUNG).map(([k, v]) => [v, k]));
  function makeClock(turns) {
    const FINE = 2;
    /** The first moment of an address that names a whole hour or day. */
    const first = (addr) => {
      const [a, b = ''] = String(addr).split('.'), d = a + b.padEnd(FINE, '0'), cut = d.length - turns.length;
      const s = d.slice(0, cut) + d.slice(cut).replace(/0+$/, (z) => '1'.repeat(z.length));
      return `${s.slice(0, -FINE)}.${s.slice(-FINE)}`;
    };
    /** One step at a rung, everything finer beginning again. */
    const step = (t, p) => {
      const d = t.replace('.', '').split('').map(Number), top = d.length - 1 - (p + FINE);
      for (let i = top + 1; i < d.length; i++) d[i] = 1;
      for (let i = top, q = p + FINE; i >= 0; i--, q++) {
        const turn = q < turns.length;
        if (d[i] < (turn ? turns[q] : 9)) { d[i] = turn ? Math.max(d[i] + 1, 1) : d[i] + 1; break; }
        d[i] = turn ? 1 : 0;
      }
      const s = d.join('');
      return `${s.slice(0, -FINE)}.${s.slice(-FINE)}`;
    };
    /** How many breaths one turn of a rung holds, and how many have passed between two moments. */
    const turn = (p) => { let n = 1; for (let q = 0; q < p + FINE; q++) n *= turns[q] || 9; return n; };
    const count = (t) => t.replace('.', '').split('').reverse().reduce((n, d, q) => n + d * turn(q - FINE), 0);
    return { first, step, turn, since: (a, b) => count(b) - count(a) };
  }
  const later = (...ts) => ts.filter(Boolean).reduce((a, b) => (b > a ? b : a), '');

  // ═══ 3 THE DICE ══════════════════════════════════════════════════════════
  // The beach's own roller (bsp-mcp deterministicLuck, fair): one die for, one against, a ten rolling again, from a hash
  // of who acts in which window, so the luck stands before anyone reads it and anyone can work it out again.
  async function roll(seed) {
    const sha = async (x) => new Uint8Array(await root.crypto.subtle.digest('SHA-256', x));
    let h = await sha(new TextEncoder().encode(seed)), i = 0;
    const byte = async () => { for (;;) { if (i >= h.length) { h = await sha(h); i = 0; } const b = h[i++]; if (b < 250) return b; } };
    const die = async () => { let total = 0, r; do { r = (await byte()) % 10 + 1; total += r; } while (r === 10); return total; };
    const pos = await die(), neg = await die();
    return { pos, neg };
  }
  const pushedBy = (total, side) => {
    const k = Math.floor(total / 10), f = total % 10, w = f <= 3 ? 'the world' : f <= 6 ? 'others' : 'themselves';
    return k ? `${side > 0 ? 'the whole above them' : 'the parts beneath them'} (${w})` : w;
  };
  /** The outcome of an act: E is every force less what it asks; the word is read off the law's own ladder. What is heard further
   *  up is only the act's own part, less what pressed on it from there (T): an echo is not news, and what is done against the
   *  press of the whole is. So however loud a place has been, it tells the world no more than any other. */
  function outcome(E, pos, neg, bands, ten, T) {
    const luck = pos - neg, O = E + luck, band = bands.find((b) => O >= b.edge) || bands[bands.length - 1];
    const course = O === 0 ? 'held level' : E === 0 ? 'chance decided it'
      : luck === 0 || Math.sign(luck) === Math.sign(E) ? (Math.abs(luck) >= Math.abs(E) ? 'fortune made it' : 'as it was likely to go')
      : Math.sign(O) === Math.sign(E) ? `in spite of ${luck > 0 ? 'good' : 'bad'} fortune` : 'against the odds';
    const span = pos + neg, far = Math.abs(luck);
    const rare = far >= 27 || span >= 43 ? 'something people will not believe' : far >= 15 || span >= 29 ? 'rare' : far >= 6 || span >= 18 ? 'out of the ordinary' : 'ordinary';
    const own = O - (T || 0), reach = Math.abs(own) > ten ? Math.sign(own) * Math.floor((Math.abs(own) - 1) / ten) : 0;
    return { E, pos, neg, luck, O, band: band.word, means: band.means, course, rare, help: pushedBy(pos, 1), trouble: pushedBy(neg, -1), reach };
  }
  /** The weigher's lines: `Bram | ROLL | C+8 seasoned climber | S-3 rain | D5 a wall | SEEKS`. The sums are done here, never by a mind. */
  function readWeighing(text, names) {
    const out = {};
    String(text).split('\n').forEach((line) => {
      const cells = line.split('|').map((c) => c.trim()), who = names.find((n) => n.toLowerCase() === cells[0].replace(/^[\s*#>-]+|[\s*:]+$/g, '').toLowerCase());
      if (!who || cells.length < 2) return;
      if (/^\W*CANNOT/i.test(cells[1])) { out[who] = { cannot: (cells[2] || cells[1].replace(/^\W*CANNOT\W*/i, '')).replace(/[.;\s]+$/, '') || 'nobody here could', forces: [], E: 0 }; return; }
      const forces = [], w = { roll: /ROLL/i.test(cells[1]), seeks: cells.some((c) => /^SEEKS\b/i.test(c)), forces, D: 5 };
      cells.slice(2).forEach((c) => {
        const m = /^([CSTBD])\s*([+\-−–]?)\s*(\d+)\s*(.*)$/i.exec(c);
        if (!m) return;
        const k = m[1].toUpperCase(), v = Math.min(+m[3], 99);
        if (k === 'D') { w.D = v; w.asks = m[4]; } else if (v) forces.push({ k, v: /[-−–]/.test(m[2]) ? -v : v, why: m[4] });
      });
      w.E = forces.reduce((s, x) => s + x.v, 0) - w.D;
      out[who] = w;
    });
    return out;
  }
  const signed = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');

  /** A mind with nothing to say under a key sometimes says so. */
  const nil = (t) => /^\W*(none|nothing|n\/a)?\W*$/i.test(t);
  /** A reply in keyed lines (SEEN …, TO Ann …), each key's text running to the next key. */
  function keyed(text, keys) {
    const out = [], re = new RegExp(`^[\\s*#>_-]*(${keys.join('|')})\\b[\\s*:_-]*(.*)$`);
    String(text).split('\n').forEach((l) => {
      const m = re.exec(l);
      if (m) out.push({ k: m[1], v: m[2] }); else if (out.length && l.trim()) out[out.length - 1].v += '\n' + l.trim();
    });
    return out.map((x) => ({ k: x.k, v: x.v.replace(/^\s*[-•·*]\s+/gm, '').trim() })).filter((x) => !nil(x.v));
  }
  /** A moment is only what is new in it: where a mind has staged the last ones over again, those lines go. One such line is left, since
   *  somebody may well do the same thing twice. */
  function fresh(notes, before) {
    const was = before.join('\n').split('\n').map((l) => new Set(flat(l).split(' '))), l = notes.split('\n'), old = l.filter((x) => { const w = flat(x).split(' '); return w.length > 3 && was.some((s) => w.filter((y) => s.has(y)).length >= w.length * .85); });
    return old.length > 1 && old.length < l.length ? l.filter((x) => !old.includes(x)).join('\n') : notes;
  }
  /** `Ann Whit · the rest` → the name among those given, and the rest. */
  function named(v, names) {
    const t = v.replace(/^[<*]+/, ''), who = [...names].sort((a, b) => b.length - a.length).find((n) => t.toLowerCase().startsWith(n.toLowerCase()));
    const rest = who ? t.slice(who.length).replace(/^[\s>*:·—–,-]+/, '').trim() : ''; return who ? { who, rest: nil(rest) ? '' : rest } : null;
  }
  const quotes = (t) => [...String(t).matchAll(/[“"]([^“”"]{6,}?)[”"]/g)].map((m) => m[1]);
  const flat = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  // ── what people carry: a list the code keeps, each thing with where it came from ──
  /** One line of belongings, taken apart: its things, and whatever it says of a hurt. */
  function kit(line) {
    const out = { list: [], hurt: '' }, hurt = /\b(hurts?|wound(ed|s)?|gash(ed)?|bruis(e|es|ed)|bleeding|sprain(ed)?|burnt?|limp(ing)?|broken (arm|leg|ribs?|wrist|hand|fingers?|nose|foot))\b/i;
    String(line || '').replace(/[.\s]+$/, '').split(/\s*;\s*/).flatMap((x) => (/\s—\s/.test(x) ? [x] : x.split(/\s*,\s*(?![^(]*\))/))).map((x) => x.replace(/^and\s+/i, '').trim()).filter(Boolean).forEach((x) => {
      if (/^(unhurt|unharmed|not hurt|no (hurts?|wounds?|harm))$/i.test(x) || /^nothing\b/i.test(x)) return;
      if (hurt.test(x) && !/\s—\s/.test(x)) out.hurt += (out.hurt ? ', ' : '') + x; else out.list.push(x);
    });
    return out;
  }
  const unpack = (n) => (isNode(n) ? DIGITS.flatMap((d) => (n[d] === undefined ? [] : isNode(n[d]) ? unpack(n[d]) : [String(n[d])])) : kit(n).list);
  /** Nine to a digit; past nine, the rest stand one deeper. */
  const pack = (list, word) => { const b = { _: word || 'what they carry' }, over = list.length > 9; list.slice(0, over ? 8 : 9).forEach((x, i) => { b[i + 1] = x; }); if (over) b['9'] = pack(list.slice(8), 'and also'); return b; };
  const what = (x) => String(x).split(/\s+—\s+/)[0].trim();
  const nouns = (x) => flat(String(x).replace(/\([^)]*\)/g, ' ')).split(' ').map((w) => w.replace(/^(.{3,})s$/, '$1')).filter((w) => w && !/^(a|an|the|of|his|her|their|its|some|one|two|my|your|and|with|in|old|new|small|little|good)$/.test(w));
  const headOf = (x) => { const n = nouns(what(x).split(/\s+(?:of|in|for|with)\s+/)[0]); return n[n.length - 1] || ''; };
  /** Which thing on a list is meant: the same words, the same kind of thing, or one that names the other. */
  function find(list, x) {
    const w = nouns(what(x)), h = headOf(x); let best = -1, most = 0;
    list.forEach((y, i) => {
      const v = nouns(what(y)), k = headOf(y), both = w.filter((z) => v.includes(z)).length;
      const n = flat(what(x)) === flat(what(y)) ? 100 : h && h === k ? 50 + both : (h && v.includes(h)) || (k && w.includes(k)) ? 20 + both : 0;
      if (n > most) { most = n; best = i; }
    });
    return best;
  }
  /** A heel of the bread is not the bread. */
  const partOf = (x, y) => /^(an? |the |some )?(heel|piece|bit|half|part|handful|mouthful|sip|pinch|few|slice|corner|crust|share|scrap|length)\b/i.test(what(x)) && headOf(x) !== headOf(y);
  /** THE LEDGER: what changed hands in a moment, settled once, by the code and for everybody. A thing is in one place at a time:
   *  what is given leaves one list as it lands on another, nobody loses or hands on what they had not got, and what is put down
   *  lies where it was put, for anyone. `who` is each one's list, `said` what the weaver says was gained and lost. */
  function ledger(who, lying, said, spot) {
    const names = Object.keys(who), lists = {}, people = {}, place = [...(lying || [])];
    names.forEach((n) => { lists[n] = [...who[n]]; people[n] = { got: [], lost: [] }; });
    const whose = (t) => [...names].sort((a, b) => b.length - a.length).find((n) => ` ${flat(t || '')} `.includes(` ${flat(n)} `));
    const land = (n, x) => { lists[n].push(x); people[n].got.push(x); };
    const leave = (n, i) => { const x = lists[n].splice(i, 1)[0], j = people[n].got.indexOf(x); if (j >= 0) people[n].got.splice(j, 1); else people[n].lost.push(x); return x; };
    (said.lost || []).forEach((l) => {
      const i = lists[l.who] ? find(lists[l.who], l.thing) : -1; if (i < 0 || partOf(l.thing, lists[l.who][i])) return;
      const x = leave(l.who, i), b = whose(l.to);
      if (b && b !== l.who) land(b, `${what(x)} — from ${l.who}`); else if (/\b(here|left|down|ground|floor)\b/i.test(l.to || '')) place.push(what(x));
    });
    (said.got || []).forEach((g) => {
      const n = g.who, t = what(g.thing), a = whose(g.from); if (!lists[n] || !t || people[n].got.some((x) => find([x], t) === 0)) return;
      if (a && a !== n) { const i = find(lists[a], t); if (i < 0) return; land(n, `${partOf(t, lists[a][i]) ? t : what(leave(a, i))} — from ${a}`); return; }
      const lay = /\b(here|ground|floor|lying)\b/i.test(g.from || '') ? find(place, t) : -1; if (lay >= 0) { land(n, `${place.splice(lay, 1)[0]} — picked up at ${(spot || 'the roadside').replace(/^The /, 'the ')}`); return; }
      if (!lists[n].some((x) => flat(what(x)) === flat(t))) land(n, `${t} — from ${String(g.from || spot || 'here').replace(/^from\s+/i, '')}`);
    });
    return { people, lying: place, moved: `${place}` !== `${lying || []}` };
  }

  // ═══ 4 CHEMISTRY AND 5 BIOLOGY ═══════════════════════════════════════════
  function open(op) {
    const { wire, mind } = op, home = op.home.replace(/\/+$/, ''), hear = op.on || (() => {});
    let law = op.law;
    /** Can my mind be asked for the small things too? One worked by hand is asked only for what everyone needs. */
    const tells = () => mind.can !== false && mind.tells !== false;
    const me = { name: '', key: '', sheet: null, inner: null, place: '', t: '' };
    const cache = new Map();
    /** A block read once and held a while: the world's own for ten minutes, what play changes only as long as asked. */
    function get(base, block, ms) {
      const k = base + '|' + block, c = cache.get(k);
      if (c && Date.now() - c.at < (ms == null ? 600000 : ms)) return c.p;
      const p = Promise.resolve(wire.read(base, block)).catch(() => (c ? c.p : null));
      cache.set(k, { at: Date.now(), p });
      return p;
    }
    const forget = (block) => cache.delete(home + '|' + block);
    const number = (addr, word, dflt) => { const m = new RegExp(`^${word}\\s+(-?\\d+)`).exec(face(at(law, addr))); return m ? +m[1] : dflt; };
    const bands = () => DIGITS.map((d) => /^(-?\d+)\s+(.+?)\s+—\s+(.*)$/.exec(face(at(law, '33' + d)))).filter(Boolean).map((m) => ({ edge: +m[1], word: m[2], means: m[3] }));
    const clock = () => makeClock((face(at(law, '351')).match(/\d+/g) || []).map(Number));
    const partNames = () => face(at(law, '352')).replace(/^parts\s+/, '').split(/\s*,\s*/);

    // ── ground: the world's map, and a holding's own ground beneath it, reached by the reference its line carries ──
    // A place is '<world address>', or '<world address>-<the holding's own address>', each at its full width. A room holds one
    // table of a few people; when more come it holds more, '…-2', '…-3', each its own window, record and standing line: what is
    // quiet stays at its table, and what is loud is told in the room as it is anywhere, one scale up.
    const roomOf = (place) => place.split('-').slice(0, 2).join('-');
    const ref5 = (d) => refIn(face(at(law, '5' + d)));
    async function ground() { const r = ref5('1'), b = await get(r.base, r.block); if (!b) throw new Error('the world\'s ground could not be read'); return { b, f: floorOf(b) }; }
    async function surface(w) {
      const G = await ground(), n = at(G.b, bare(w)), r = [face(n), ...kept(n)].map(refIn).find((x) => x && x.block.startsWith('spatial:'));
      // where only some may write, what stands over the world's own ground is their blocks alone, each under its writer's key
      const some = writers(), canon = r ? await get(r.base, r.block) : null, made = canon && some ? null : await get(home, 'ground:' + w, 30000);
      const hands = await Promise.all((some || []).map(async (who) => at(await get(home, 'ground:' + who, 30000), w)));
      const b = [made, ...hands].reduce((a, x) => (isNode(x) ? merge(a, x) : a), canon || undefined);
      if (!b) return null;
      const f = floorOf(b);
      let door = r && r.at ? r.at : '';
      if (!door) { let n2 = b; while (door.length < f && (door === '' || isNode(n2))) { const d = DIGITS.find((x) => child(n2, x) !== undefined); if (!d) break; door += d; n2 = child(n2, d); } }
      return { b, f, door: door.padEnd(f, '0'), base: r ? r.base : home, name: r ? r.block.slice(8) : '' };
    }
    /** Every rung from the whole world down to a place: { place, face, kept, n }. */
    async function chain(place) {
      const [w, s = ''] = place.split('-'), G = await ground(), wd = bare(w), out = [{ place: '0', face: plain(face(G.b)), kept: [], n: G.b }];
      let n = G.b;
      for (let i = 0; i < wd.length; i++) { n = child(n, wd[i]); if (n === undefined) break; out.push({ place: wd.slice(0, i + 1).padEnd(G.f, '0'), face: plain(face(n)), kept: kept(n).map(plain), n }); }
      const S = s ? await surface(w) : null;
      if (S && !S.name) out.push({ place: `${w}-${''.padEnd(S.f, '0')}`, face: face(S.b), kept: kept(S.b), n: S.b, in: true });
      if (S) { let m = S.b; for (const [i, d] of [...bare(s)].entries()) { m = child(m, d); if (m === undefined) break; out.push({ place: `${w}-${bare(s).slice(0, i + 1).padEnd(S.f, '0')}`, face: face(m), kept: kept(m), n: m, in: true }); } }
      return out;
    }
    /** Where a place leads: rooms beside it, houses beyond that, the holding's other ground, then the holdings beyond; each
     *  as high as the rung it crosses, which is also how long it takes. */
    async function ways(place) {
      const [w, s = ''] = place.split('-'), G = await ground(), S = s ? await surface(w) : null, out = [];
      let h = 0;
      if (S) {
        const p = bare(s), land = (path) => { let n = at(S.b, path); while (path.length < S.f && isNode(n)) { const d = DIGITS.find((x) => n[x] !== undefined); if (!d) break; path += d; n = n[d]; } return `${w}-${path.padEnd(S.f, '0')}`; };
        const here = at(S.b, p);
        if (p.length < S.f && isNode(here)) DIGITS.forEach((d) => { if (here[d] !== undefined) out.push({ to: land(p + d), name: nameOf(face(here[d])), h: 0 }); });
        h = S.f - p.length;
        for (let i = p.length - 1; i >= 0; i--, h++) { const up = at(S.b, p.slice(0, i)); DIGITS.forEach((d) => { if (d !== p[i] && child(up, d) !== undefined) out.push({ to: land(p.slice(0, i) + d), name: nameOf(face(child(up, d))), h }); }); }
      }
      // beyond the holding, as far as the map's own scale says: down to what lies within it, across to its neighbours, and wider
      const wd = bare(w), far = (to, n, up) => { if (n !== undefined) out.push({ to: to.padEnd(G.f, '0'), name: nameOf(plain(face(n))), h: up, far: true }); };
      DIGITS.forEach((d) => far(wd + d, child(at(G.b, wd), d), G.f - wd.length));
      for (let i = wd.length - 1; i >= Math.max(wd.length - 3, 1); i--) {
        const up = at(G.b, wd.slice(0, i));
        if (i === wd.length - 1) far(wd.slice(0, i), up, G.f - i);
        DIGITS.forEach((d) => { if (d !== wd[i]) far(wd.slice(0, i) + d, child(up, d), G.f - i); });
      }
      return out.filter((x) => x.name).map((x) => ({ ...x, takes: RUNG_NAME[Math.max(-2, Math.min(x.h - 2, 6))] }));
    }
    /** Every holding a newcomer may start at: the world's lines that carry a reference to ground of their own. */
    async function doors() {
      const G = await ground(), out = [], r = (n) => [face(n), ...kept(n)].map(refIn).find((x) => x && x.block.startsWith('spatial:'));
      (function go(n, path) { if (!isNode(n) && typeof n !== 'string') return; const x = path && r(n); if (x) out.push({ place: `${path.padEnd(G.f, '0')}-${x.at}`, name: nameOf(plain(face(n))), line: plain(face(n)) }); if (isNode(n)) DIGITS.forEach((d) => go(n[d], path + d)); })(G.b, '');
      return out;
    }

    // ── hours ──
    const start = () => clock().first((ref5('2') || {}).at || '1'.padEnd(11, '0'));
    async function hours(t) {
      const r = ref5('2'), d = t.split('.')[0], out = [];
      let n = await get(r.base, r.block);
      for (let i = 0; i < d.length; i++) { n = child(n, d[i]); const f = isNode(n) || typeof n === 'string' ? face(n) : ''; if (f && i >= d.length - 6) out.push({ rung: d.length - 1 - i, line: f }); if (n === undefined) break; }
      const part = partNames()[+d[d.length - 2] - 1] || '';
      if (!out.some((x) => x.rung === 1)) out.push({ rung: 1, line: part.charAt(0).toUpperCase() + part.slice(1) + '.' });
      return { lines: out, part, day: nameOf(((out.find((x) => x.rung === 2) || {}).line || '').split(/[:;,]/)[0]) };
    }
    const hourWord = async (t) => { const h = await hours(t); return [h.day, h.part].filter(Boolean).join(', '); };

    // ── people ──
    const sheetOf = async (name) => (name === me.name && me.sheet) || (await get(home, 'passport:' + name, 15000));
    function person(s, name, how) {
      const L = (k, v) => (v ? `${k}: ${v}` : ''), look = face(at(s, '3')) || face(s);
      if (how === 'out') return `${name} — ${face(s)}\n  ${[L('looks', look), L('can', face(at(s, '1'))), L('carries', carried(s).map(what).join('; ') || 'nothing'), L('hurt', hurtOf(s))].filter(Boolean).join('\n  ')}`;
      return [`${name} — ${face(s)}`, L('What you can do', face(at(s, '1'))), L('What you want', face(at(s, '2'))), L('How you look', look), L('What you carry', carried(s).join('; ') || 'nothing'), L('How you are', hurtOf(s) || 'unhurt'), L('What you know', face(at(s, '6')))].filter(Boolean).join('\n');
    }
    /** What a sheet says is carried, thing by thing; where nothing was ever written, what anybody has on them. */
    const usual = () => kit(face(at(law, '24')).replace(/^[^:]*:\s*/, '')).list.map((x) => x + ' — from the start');
    const carried = (s) => { const n = at(s, '4'); return isNode(n) ? unpack(n) : face(n) ? kit(n).list : usual(); };
    const hurtOf = (s) => { const n = at(s, '5'), t = n === undefined ? kit(isNode(at(s, '4')) ? '' : face(at(s, '4'))).hurt : face(n); return /^(unhurt|)$/i.test(t.trim()) ? '' : t.trim(); };
    /** The inner ladder, one spindle (spine:character-block): the company kept, the ones close, how they are when asked for something, today's mood. */
    const ladder = (b) => { const out = []; let n = b; while (isNode(n)) { n = n['1']; const f = face(n); if (f) out.push(f); } return out.join('\n'); };

    // ── the record, the window, how a place stands ──
    const record = async (place, ms) => head(await get(home, 'pool:' + place, ms == null ? 4000 : ms));
    const lines = async (place, ms) => entries(await get(home, 'liquid:pool:' + place, ms == null ? 1500 : ms)).filter((x) => typeof x.e['1'] === 'string' && x.e['1'] && face(x.e)).map((x) => ({ slot: x.slot, who: x.e['1'], text: face(x.e), kind: x.e['4'] || 'character', first: x.e['6'] || '', ts: x.e['3'] || '' }));
    const lying = async (place) => { const n = at(await get(home, 'stands:' + place, 4000), '5'); return isNode(n) ? unpack(n) : []; };
    const stands = async (place) => { const l = await lying(place); return [face(await get(home, 'stands:' + place, 4000)), l.length ? `Lying here, for anyone to take: ${l.join('; ')}.` : ''].filter(Boolean).join(' '); };
    /** The rungs above a table, the nearest first. A room's second table has the room itself above it; and a crowd is scales of its
     *  own, so table 34 has the thirties above it and then the room, nine to a rung as everywhere else. */
    const wider = async (place) => {
      const r = (await chain(place)).reverse(), [w, s, k = ''] = place.split('-');
      return k ? [...k].slice(1).map((_, i) => ({ ...r[0], place: `${w}-${s}-${k.slice(0, k.length - 1 - i).padEnd(k.length, '0')}` })).concat(r) : r.slice(1);
    };

    // ── the organs a frame may be cut from, each named in the law's own lines ──
    const showPlace = async (c, held) => {
      const r = await chain(c.place), i = r.findIndex((x) => x.in), from = Math.max(1, (i < 0 ? r.length : i) - 3), out = [];
      r.slice(from).forEach((x, j, a) => { if (!x.face) return; out.push(x.in || j === a.length - 1 ? x.face : sentences(x.face, 1)); if (held) x.kept.forEach((k) => out.push(`  [${k}]`)); });
      const here = r[r.length - 1].n;
      if (isNode(here)) DIGITS.forEach((d) => { const f = face(here[d]); if (f) { out.push('· ' + f); if (held) kept(here[d]).forEach((k) => out.push(`  [${k}]`)); } });
      const now = await stands(c.place);
      if (now) out.push('As it stands now: ' + now);
      return out.join('\n');
    };
    const branch = (n, deep) => { const out = []; (function go(x, i) { const f = face(x); if (f) out.push('  '.repeat(i) + plain(f)); if (isNode(x) && i < deep) DIGITS.forEach((d) => go(x[d], i + 1)); })(n, 0); return out.join('\n'); };
    const ORGANS = {
      place: (c) => showPlace(c, false),
      kept: (c) => showPlace(c, true),
      hour: async (c) => (await hours(c.t)).lines.map((x) => x.line).join('\n'),
      self: async () => [person(me.sheet, me.name, 'in'), ladder(me.inner)].filter(Boolean).join('\n'),
      mine: async () => { const h = head(await get(home, 'history:' + me.name, 60000)); return [...h.before, ...h.now.slice(-2).map((x) => face(x.e))].join('\n\n'); },
      moment: (c) => c.moment || '',
      question: (c) => c.question || '',
      rules: () => [face(at(law, '31')), face(at(law, '311'))].join('\n'),
      // what was told at a rung is in the air for as long as nine crossings of it, and then it is history
      above: async (c) => (await Promise.all((await wider(c.place)).slice(0, number('342', 'heard', 5)).map(async (x, i) => {
        const h = await record(x.place, 20000), C = clock(), stale = C.turn(Math.min(i, RUNG.year));
        const set = (await Promise.all((writers() || []).map(async (who) => entries(await get(home, 'events:' + who, 20000)).filter((y) => y.e['6'] === x.place)))).flat();
        return (await Promise.all([...h.now, ...set].filter((y) => y.e['4'] === 'event' && !(c.t && y.e['2'] && C.since(y.e['2'], c.t) > stale)).sort((a, b) => ((a.e['3'] || '') < (b.e['3'] || '') ? -1 : 1)).slice(-2).map(async (y) => `${nameOf(x.face)}, ${y.e['7'] || '0'}, ${await hourWord(y.e['2'] || c.t)}: ${face(y.e)}`))).join('\n');
      }))).filter(Boolean).join('\n'),
      actors: async (c) => (await Promise.all(c.actors.map(async (n) => person(await sheetOf(n) || {}, n, 'out')))).join('\n'),
      window: (c) => c.lines.map((l) => (l.kind === 'news' ? `(reaches here) ${l.text}` : `${l.who}: ${l.text}`)).join('\n'),
      record: async (c) => { const h = await record(c.place), n = h.now.map((x) => face(x.e)); if (c.woven && n[n.length - 1] === c.woven) n.pop(); return [...h.before, ...n.slice(-5)].join('\n\n'); },
      dice: (c) => Object.entries(c.dice || {}).map(([n, d]) => (d.simple ? `${n}: simply does it.` : d.cannot ? `${n}: CANNOT, ${d.cannot}.` : `${n}: ${d.band.toUpperCase()}, ${d.means}. How it went: ${d.course}; ${d.rare}. Help came from ${d.help}; trouble from ${d.trouble}.`)).join('\n'),
      uncovered: async (c) => { if (!c.found) return ''; const r = await chain(c.place), n = r[r.length - 1]; const here = isNode(n.n) ? DIGITS.flatMap((d) => kept(n.n[d])) : []; return [...n.kept, ...here, ...(r.length > 1 ? r[r.length - 2].kept : [])].join('\n'); },
      ways: async (c) => (await ways(c.place)).map((w) => `[${w.to}] ${w.name} (${w.takes === 'day' || w.takes === 'part' ? 'a ' + w.takes + (w.takes === 'part' ? ' of the day' : '') : 'a ' + w.takes})`).join('\n'),
      near: async (c) => (await living(c.place.split('-')[0])).filter((l) => l.place !== c.place).map((l) => `[${l.place}] ${l.words}`).join('\n'),
      fence: async () => { const r = ref5('3'); return r ? branch(at(await get(r.base, r.block), r.at), 1) : ''; },
      // the same, a sentence a line, for whoever judges what could be done at all
      never: async () => { const r = ref5('3'), b = r && at(await get(r.base, r.block), r.at); return isNode(b) ? DIGITS.map((d) => sentences(plain(face(b[d])), 1)).filter(Boolean).join('\n') : ''; },
      arc: async (c) => { const [w, s] = c.place.split('-'), S = s ? await surface(w) : null, k = S && S.name ? await get(S.base, 'keeper:' + S.name) : null; return k ? ['2', '4', '5'].map((d) => branch(k[d], 1)).filter(Boolean).join('\n').slice(0, 14000) : S ? kept(S.b).join('\n') : ''; },
      spindle: async (c) => (await chain(c.ground)).slice(0, -1).map((x) => x.face).filter(Boolean).join('\n'),
      ground: async (c) => ((await chain(c.ground)).pop() || {}).face || '',
      beside: async (c) => (await ways(c.ground)).slice(0, 14).map((w) => w.name).join('; '),
      lines: async (c) => { const S = await surface(c.ground), out = []; if (S) (function go(n, p) { const k = kept(n)[0]; if (face(n)) out.push(`${p || 0} | ${plain(face(n))}${k ? ' | ' + k : ''}`); if (isNode(n)) DIGITS.forEach((d) => { if (n[d] !== undefined) go(n[d], p + d); }); })(S.b, ''); return out.join('\n'); },
      coming: (c) => c.coming || 'a stranger on foot',
      asked: (c) => c.asked || '', before: (c) => c.before || '', nine: (c) => (c.nine || []).join('\n\n'),
      stretch: (c) => c.stretch || '', form: (c) => c.form || '',
    };
    /** A call's frame, cut as the law says: its words and its shape on one side, and on the other what it is given, in the law's
     *  order and under the law's own headings. An organ with nothing to say leaves no heading behind. */
    async function frame(call, c) {
      const L = at(law, call), given = child(L, '1'), parts = [];
      for (const d of DIGITS) {
        const [organ, title, ...gloss] = face(child(given, d)).split(' — ');
        if (!ORGANS[organ]) continue;
        const text = String(await ORGANS[organ](c) || '').trim();
        if (text) parts.push(`[${title}${gloss.length ? ' — ' + gloss.join(' — ') : ''}]\n${text}`);
      }
      return { ...callOf(call), input: parts.join('\n\n') };
    }
    /** A call's own words alone, from my table's law, for a page that lends its mind: whoever borrows says which call, never what it says. */
    const callOf = (call) => { const L = at(law, call), [size, max] = face(child(L, '3')).split(' '); return { call, system: `${face(at(law, call[0]))}\n\n${face(L)}\n\nANSWER IN THIS SHAPE:\n${face(child(L, '2'))}`, size, max: +max || 600 }; };
    /** Ask, look the answer over, and ask once more with the fault named where it does not hold. */
    async function ask(call, c, fault, on) {
      const f = await frame(call, c);
      hear('asking', { call, frame: f });
      let text = String(await mind.ask(f, on)).trim();
      const wrong = fault && fault(text);
      if (wrong) text = String(await mind.ask({ ...f, input: `${f.input}\n\n[YOUR FIRST ANSWER WAS NOT KEPT: ${wrong}. Answer again, in the shape asked.]` }, on)).trim();
      hear('answered', { call, text });
      return text;
    }

    // ── the loop ──
    /** Put a line in a place's window, one a hand, over its own last one. */
    async function stage(place, who, text, kind) {
      const block = 'liquid:pool:' + place, mine = (await lines(place, 0)).find((l) => l.who === who), now = new Date().toISOString();
      const e = { _: text, 1: who, 2: me.t || '', 3: now, 4: kind };
      if (kind === 'character') e['6'] = (mine && mine.first) || now;
      const r = mine ? await wire.write(home, { block, spindle: mine.slot, content: e }) : await wire.append(home, { block, content: e });
      forget(block);
      return { ...r, line: { who, text, kind, first: e['6'] || '', ts: now } };
    }
    const say = (text) => stage(me.place, me.name, text, 'character');
    async function unsay() {
      const l = (await lines(me.place, 0)).find((x) => x.who === me.name && x.kind === 'character');
      if (l) await wire.write(home, { block: 'liquid:pool:' + me.place, spindle: l.slot, content: { _: '', 1: '', 3: new Date().toISOString() } });
      forget('liquid:pool:' + me.place);
    }
    /** MAKE IT HAPPEN: weigh, roll, weave, claim. The beach admits one weaving of a window; the rest are told so and read it. */
    async function weave(more) {
      const o = more || {}, place = me.place, block = 'pool:' + place;
      const all = await lines(place, 0), players = all.filter((l) => l.kind === 'character');
      if (!players.length) return { ok: false, why: 'nobody has said anything yet' };
      const stamp = players.map((l) => l.first).sort()[0], seen = players.map((l) => l.first).sort().pop(), names = players.map((l) => l.who);
      const past = await record(place, 0), last = past.now.length ? past.now[past.now.length - 1].e['2'] : '';
      const theirs = (await Promise.all(names.map(sheetOf))).map((s) => face(at(s, '32')));
      const t0 = later(last, ...(o.live && last ? [] : theirs)) || start();
      const c = { place, t: t0, actors: names, lines: all };
      if (mind.can === false) return oracle(place, t0, players, stamp, seen);
      const w = readWeighing(await ask('13', c, (t) => (Object.keys(readWeighing(t, names)).length ? '' : 'no line named one of THE ACTORS')), names), dice = {};
      for (const n of names) {
        const x = w[n];
        if (x && x.cannot) { dice[n] = { cannot: x.cannot }; continue; }
        if (!x || !x.roll) { dice[n] = { simple: true }; continue; }
        const r = (o.play && await o.play(n, x, players.find((l) => l.who === n))) || await roll(`nomad:${place}:${stamp}:${n}`);
        dice[n] = { ...outcome(x.E, r.pos, r.neg, bands(), number('341', 'ten', 10), x.forces.reduce((n, f) => n + (f.k === 'T' ? f.v : 0), 0)), forces: x.forces, D: x.D, asks: x.asks, seeks: x.seeks, hand: r.hand };
      }
      c.dice = dice; c.found = names.some((n) => dice[n].seeks && dice[n].O > 0);
      hear('rolled', { place, dice });
      const KEYS = ['SEEN', 'TO', 'WAY', 'GAINS', 'LOSES', 'HURT', 'WHEN'], wayList = await ways(place);
      const text = await ask('14', c, (t) => {
        const seenText = keyed(t, KEYS).filter((x) => x.k === 'SEEN').map((x) => x.v).join(' ');
        if (!seenText) return 'there was no SEEN line';
        const lost = players.flatMap((l) => quotes(l.text)).find((q) => !flat(t).includes(flat(q).slice(0, 40)));
        return lost ? `it left out what was said: “${lost}”` : '';
      });
      const told = keyed(text, KEYS), one = (k) => told.filter((x) => x.k === k), seenText = fresh(one('SEEN').map((x) => x.v).join('\n') || text, past.now.slice(-3).map((x) => face(x.e)));
      const when = (one('WHEN')[0] || { v: '' }).v.toLowerCase().match(/minute|beat|part|day|week/), t = clock().step(t0, RUNG[when ? when[0] : 'breath']);
      const people = {};
      names.slice(0, 9).forEach((n, i) => {
        const of = (k) => { const x = one(k).map((y) => named(y.v, names)).find((y) => y && y.who === n); return x ? x.rest : ''; };
        const go = (of('WAY').match(/\d+(?:-\d+)?/) || [''])[0], way = wayList.find((y) => y.to === go), d = dice[n];
        people[i + 1] = { _: of('TO'), 1: n, ...(d.simple ? {} : { 2: sums(d) }), ...(way ? { 3: way.to, 4: clock().step(t, RUNG[way.takes]) } : {}) };
      });
      // what changed hands, and who is hurt, for everyone here whether or not they had a line
      const near = (((await living(place.split('-')[0])).find((l) => l.place === place) || {}).names || []).filter((n) => !names.includes(n)).slice(0, 5), here = [...names, ...near], lay = await lying(place);
      const changed = (k) => one(k).map((x) => { const m = named(x.v, here); if (!m) return null; const [thing, ...rest] = m.rest.split(/\s+[·|]\s+/); return { who: m.who, thing: thing.trim(), way: rest.join(' ').replace(/^(from|to)\s+/i, '').trim() }; }).filter((x) => x && x.thing);
      const book = ledger(Object.fromEntries(await Promise.all(here.map(async (n) => [n, carried(await sheetOf(n))]))), lay, { got: changed('GAINS').map((x) => ({ ...x, from: x.way })), lost: changed('LOSES').map((x) => ({ ...x, to: x.way })) }, nameOf(((await chain(place)).pop() || {}).face || ''));
      const hurts = Object.fromEntries(one('HURT').map((x) => named(x.v, here)).filter((x) => x && x.rest).map((x) => [x.who, x.rest.replace(/[.\s]+$/, '')]));
      here.forEach((n) => {
        const { got, lost } = book.people[n], b = { ...(got.length ? { 1: pack(got, 'gained') } : {}), ...(lost.length ? { 2: pack(lost, 'gone') } : {}), ...(hurts[n] ? { 3: hurts[n] } : {}) };
        if (!Object.keys(b).length) return;
        const at5 = Object.values(people).find((x) => x['1'] === n), free = DIGITS.find((d) => !people[d]);
        if (at5) at5['5'] = { _: 'what changed', ...b }; else if (free) people[free] = { _: '', 1: n, 5: { _: 'what changed', ...b }, 6: 'stood by' };
      });
      for (const to of new Set(Object.values(people).map((x) => x['3']).filter((x) => x && x.includes('-')))) {
        const going = Object.values(people).filter((x) => x['3'] === to), table = await seat(to, going.length);
        going.forEach((x) => { x['3'] = table; });
      }
      const reach = names.map((n) => dice[n].reach || 0).sort((a, b) => Math.abs(b) - Math.abs(a))[0] || 0;
      const entry = { _: seenText, 1: me.name, 2: t, 3: new Date().toISOString(), 4: 'moment', 5: people };
      const r = await wire.append(home, { block, content: entry, resolve_window: stamp, resolve_seen: seen });
      forget(block); forget('liquid:' + block);
      if (r.code === 'window_moved' && !o.again) return weave({ ...o, again: true });
      if (!r.ok) return { ok: false, why: r.code === 'window_already_resolved' ? 'someone else made it happen' : r.error || 'the beach did not take it', lost: r.code === 'window_already_resolved' };
      // a line that landed while this was being woven was cleared with the window and is in nobody's moment: it stands again
      const late = r.cleared ? entries(r.cleared).map((x) => x.e).filter((x) => x['1'] && x['4'] && face(x) && !all.some((l) => l.who === x['1'] && l.text === face(x))) : [];
      for (const x of late) await stage(place, x['1'], face(x), x['4']);
      if (book.moved) { const block = 'stands:' + place, was = await get(home, block, 0); await wire.write(home, { block, content: { ...(was || { _: sentences(seenText, 1) }), 5: pack(book.lying, 'lying here') }, ...(was ? { confirm: true } : {}) }); forget(block); }
      const landed = { ok: true, slot: String(r.slot), entry, dice, reach, place, full: r.floor > 3 };
      hear('landed', landed);
      landed.kept = Promise.all([pay('pool:' + place), keep(landed)]).catch((e) => hear('fault', { where: 'keeping', error: e }));
      return landed;
    }
    /** NOMAD PLEX 0: no mind in the room, so the two dice answer alone, a yes or a no and how far, for the player to imagine. */
    async function oracle(place, t0, players, stamp, seen) {
      const dice = {}, people = {}, said = [], phrase = flat(face(at(law, '373')).replace(/^way\s+/, '')), out = await ways(place), t = clock().step(t0, RUNG.minute);
      for (const [i, l] of players.entries()) {
        const to = flat(l.text).startsWith(phrase) && out.find((x) => flat(l.text).slice(phrase.length).replace(/^ the /, ' ').startsWith(' ' + flat(x.name).replace(/^the /, '')));
        if (to) { said.push(l.text); dice[l.who] = { simple: true }; people[i + 1] = { _: '', 1: l.who, 3: to.to.includes('-') ? await seat(to.to, 1) : to.to, 4: clock().step(t, RUNG[to.takes]) }; continue; }
        const r = await roll(`nomad:${place}:${stamp}:${l.who}`), d = dice[l.who] = { ...outcome(0, r.pos, r.neg, bands(), number('341', 'ten', 10)), forces: [], D: 0 };
        said.push(`${l.text}\n— ${d.means.charAt(0).toUpperCase() + d.means.slice(1)}.`);
        people[i + 1] = { _: '', 1: l.who, 2: `dice ${d.pos} − ${d.neg}; ${signed(d.O)}, ${d.band}` };
      }
      const entry = { _: said.join('\n\n'), 1: me.name, 2: t, 3: new Date().toISOString(), 4: 'moment', 5: people };
      const r = await wire.append(home, { block: 'pool:' + place, content: entry, resolve_window: stamp, resolve_seen: seen });
      forget('pool:' + place); forget('liquid:pool:' + place);
      return r.ok ? { ok: true, slot: String(r.slot), entry, dice, reach: 0, place, kept: Promise.resolve() } : { ok: false, why: r.error || 'the beach did not take it' };
    }
    const sums = (d) => d.cannot ? `cannot: ${d.cannot}` : `${d.forces.map((f) => `${f.k}${signed(f.v)} ${f.why}`).join(', ')}, D${d.D}${d.asks ? ' ' + d.asks : ''}; dice ${d.pos} − ${d.neg}${d.hand ? ' (by hand)' : ''}; ${signed(d.O)}, ${d.band}`;
    /** THE KEEPER, after each moment, on the weaver's own mind and out of everyone's way: the place's standing line, its people's
     *  next intentions, what reaches it, and an act past ten told one scale up for each ten. */
    async function keep(m) {
      const place = m.place, up = await wider(place), n = Math.min(Math.abs(m.reach || 0), up.length);
      const moment = face(m.entry) + (n ? `\n(This act REACHES ${n === 1 ? 'one scale' : n + ' scales'} up, to be told in: ${up.slice(0, n).map((x) => nameOf(x.face)).join('; ')}.)` : '');
      const people = (await lines(place, 0)).filter((l) => l.kind !== 'character');
      const said = keyed(await ask('15', { place, t: m.entry['2'], woven: face(m.entry), moment: moment + (people.length ? `\nAlready about to: ${people.map((l) => `${l.who}: ${l.text}`).join(' / ')}` : ''), actors: Object.values(m.entry['5'] || {}).map((x) => x['1']) }), ['STANDS', 'DOES', 'GONE', 'NEWS', 'HEARD', 'ABOVE']);
      const did = { stands: '', does: [], above: '' };
      for (const x of said) {
        const cut = x.v.split(/\s+[·|]\s+/), rest = cut.slice(1).join(' · ');
        if (x.k === 'STANDS' && x.v) did.stands = x.v;
        if (x.k === 'DOES' && rest && did.does.length < 3) { did.does.push({ who: cut[0], text: rest }); await stage(place, cut[0].slice(0, 120), rest, 'figure'); }
        if (x.k === 'GONE' && x.v) { const l = people.find((y) => flat(y.who) === flat(x.v)); if (l) await wire.write(home, { block: 'liquid:pool:' + place, spindle: l.slot, content: { _: '', 1: '', 3: new Date().toISOString() } }); }
        if (x.k === 'NEWS' && x.v) { did.does.push({ who: '', text: x.v }); await stage(place, 'the place', x.v, 'news'); }
        if (x.k === 'HEARD' && rest) { const to = (cut[0].match(/\d+-\d+(?:-\d+)?/) || [''])[0]; if (to && to !== place && (await living(place.split('-')[0])).some((l) => l.place === to)) await stage(to, 'the place', rest, 'news'); }
        if (x.k === 'ABOVE' && x.v) did.above = x.v;
      }
      // a room's own standing line also says, at 4, which of its tables is the first still open
      const settle = async (spot, words, open) => { const block = 'stands:' + spot, was = await get(home, block, 0), four = open || at(was, '4'), five = at(was, '5'); await wire.write(home, { block, content: { _: words || face(was), 1: m.entry['2'], 2: me.name, 3: iso(), ...(four ? { 4: String(four) } : {}), ...(five ? { 5: five } : {}) }, confirm: true }); forget(block); };
      if (did.stands) await settle(place, did.stands);
      if (m.full) await settle(roomOf(place), '', +(place.split('-')[2] || 1) + 1);
      for (let j = 0; j < n; j++) {
        await wire.append(home, { block: 'pool:' + up[j].place, content: { _: did.above || sentences(face(m.entry), 1), 1: me.name, 2: m.entry['2'], 3: new Date().toISOString(), 4: 'event', 6: place, 7: signed(Math.sign(m.reach) * (n - j)) } });
        await pay('pool:' + up[j].place);
      }
      hear('kept', { place, ...did, reach: n });
      return did;
    }
    /** What a record owes at its zero slots, paid by whoever's line opened the container. */
    async function pay(block, secret) {
      if (!tells()) return;
      const b = await get(home, block, 0);
      for (const o of owed(b)) if (o.nine.length) await wire.write(home, { block, spindle: o.address, content: await ask('16', o), ...(secret ? { secret } : {}) });
      forget(block);
    }

    /** What a moment means for my own character, and for nobody else's: where they go, when it now is, what they carry, how they are.
     *  Each sheet is its holder's own reading of the record, under its holder's own key. */
    async function hearEntry(entry, slot, place) {
      const mineOf = Object.values(entry['5'] || {}).find((x) => x['1'] === me.name) || null, s = me.sheet;
      if (!s || place !== me.place) return null;
      const three = isNode(s['3']) ? s['3'] : { _: face(s['3']) };
      if (three['3'] === `${place}:${slot}`) return null;
      const next = (mineOf && mineOf['3']) || '';
      me.t = later(me.t, (mineOf && mineOf['4']) || entry['2']);
      const ch = mineOf && mineOf['5'], turn = { got: [], lost: [], hurt: '' };
      if (ch) {
        const list = carried(s), old = isNode(ch) ? null : kit(ch), was = hurtOf(s);   // a moment from before the ledger gave the whole line
        if (old) { s['4'] = pack(old.list); s['5'] = old.hurt || 'unhurt'; } else {
          unpack(ch['2'] || {}).forEach((x) => { const i = find(list, x); if (i >= 0) { list.splice(i, 1); turn.lost.push(what(x)); } });
          unpack(ch['1'] || {}).forEach((x) => { list.push(x); turn.got.push(x); });
          s['4'] = pack(list); s['5'] = face(ch['3']) || was || 'unhurt'; if (ch['3'] !== undefined) turn.hurt = s['5'];
        }
        if (me.key) for (const d of ['4', '5']) await wire.write(home, { block: 'passport:' + me.name, spindle: d, content: s[d], secret: me.key });
      }
      s['3'] = { ...three, 1: place, 2: me.t, 3: `${place}:${slot}` };
      if (me.key) await wire.write(home, { block: 'passport:' + me.name, spindle: '3', content: s['3'], secret: me.key });
      return { only: mineOf ? mineOf._ : '', numbers: mineOf ? mineOf['2'] || '' : '', next, turn };
    }
    /** THE TELLING: the moment as my character lived it, kept as their own story. With no mind, the record's own words stand. */
    async function tell(entry, slot, place, only, on, plainly) {
      const seen = face(entry), moment = only ? `${seen}\nOnly you: ${only}` : seen;
      let text = plainly || moment.replace('\nOnly you: ', '\n\n');
      if (tells()) {
        const known = flat(`${moment} ${face(me.sheet)}`);
        text = await ask('11', { place, t: entry['2'] || me.t, moment }, (x) => { const made = quotes(x).find((q) => !known.includes(flat(q).slice(0, 30))); return made ? `nobody said “${made}”` : ''; }, on).catch((e) => { hear('fault', { where: 'telling', error: e }); return text; });
      }
      if (me.key) { await wire.append(home, { block: 'history:' + me.name, content: { _: text, 1: me.name, 2: `${place}:${slot}`, 3: new Date().toISOString(), 4: 'character' }, secret: me.key }); forget('history:' + me.name); if (tells()) pay('history:' + me.name, me.key).catch(() => {}); }
      return text;
    }
    const wonder = (question, on) => record(me.place).then((h) => ask('12', { place: me.place, t: me.t, question, moment: h.now.length ? face(h.now[h.now.length - 1].e) : '' }, null, on));

    /** Come into a place. Ground nobody has written is written now, from the lines above it. */
    async function enter(place, from) {
      let [w, s, table] = place.split('-');
      let S = await surface(w);
      if (!S) S = await carve(w);
      if (!s) s = S ? S.door : '';
      me.place = table ? place : await seat(`${w}-${s}`, 1);
      const past = await record(me.place, 0), last = past.now.length ? past.now[past.now.length - 1].e['2'] : '';
      me.t = later(me.t, last) || start();
      if (me.name) { const at = (await living(w)).find((l) => l.place === me.place); await mark([...new Set([...(at ? at.names : []), me.name])]); }
      const r = await chain(me.place), look = face(at(me.sheet, '3')) || face(me.sheet), came = from ? nameOf(((await chain(from)).pop() || {}).face || '') : '';
      const low = (x) => x.replace(/^(The|An?) /, (m) => m.toLowerCase()), first = (x) => x.charAt(0).toLowerCase() + x.slice(1);
      const entry = { _: `Someone comes in${came ? ' from ' + low(came) : ' off the road'}: ${first(sentences(look, 1).split(/[;—]/)[0].trim().replace(/\.$/, '')) || 'a stranger'}.`, 1: me.name, 2: me.t, 3: new Date().toISOString(), 4: 'arrival' };
      const a = await wire.append(home, { block: 'pool:' + me.place, content: entry });
      forget('pool:' + me.place);
      if (me.sheet) { me.sheet['3'] = { _: look, 1: me.place, 2: me.t, 3: `${me.place}:${a.slot}` }; if (me.key) await wire.write(home, { block: 'passport:' + me.name, spindle: '3', content: me.sheet['3'], secret: me.key }); }
      return { place: me.place, name: nameOf(r[r.length - 1].face), came, entry, slot: String(a.slot), quiet: !(await lines(me.place)).some((l) => l.kind === 'figure') };
    }
    /** What a newcomer sees before anything happens; or, for one who stood by, what happened meanwhile. */
    async function look(a, on) {
      const about = (await lines(me.place, 0)).filter((l) => l.who !== me.name).map((l) => `${l.who}: ${l.text}`), here = (await chain(me.place)).pop();
      const plainly = [here.face, await stands(me.place), ...(a.since || [])].filter(Boolean).join('\n\n');
      if (!tells()) return plainly;
      const words = a.since ? [face(at(law, '115')), ...a.since] : [face(at(law, '114')).replace('{from}', a.came ? 'from ' + a.came : 'off the road'), ...about];
      return tell({ _: words.join('\n'), 2: me.t }, a.slot, me.place, '', on, plainly);
    }
    /** THE CARVER: a holding's ground written once, and from then on standing for everyone. */
    async function carve(w, key) {
      hear('carving', { place: w });
      const rows = (t) => String(t).split('\n').map((l) => /^[\s*]*(\d{1,2})\s*\|\s*([^|]+?)\s*(?:\|\s*(.*?)\s*)?$/.exec(l)).filter(Boolean);
      const text = await ask('21', { ground: w, place: w, t: me.t || start(), coming: me.sheet ? face(me.sheet) : '' }, (t) => (rows(t).some((m) => m[1] === '11') && rows(t).some((m) => m[1] === '0') ? '' : 'it needs a line for 0 and one for 11'));
      const cell = (m) => ({ _: m[3] ? { _: m[2], 1: m[3] } : m[2] }), b = { _: { _: '' } };
      rows(text).forEach((m) => {
        if (m[1] === '0') { b._ = m[3] ? { _: m[2], 1: m[3] } : { _: m[2] }; return; }
        const [a, r] = m[1]; if (a === '0' || r === '0') return;
        b[a] = b[a] || { _: '' };
        if (r) b[a][r] = m[3] ? cell(m) : m[2]; else b[a]._ = cell(m)._;   // what a line keeps goes beneath its own underscore, never beside it
      });
      if (!face(b) || !isNode(b['1'])) throw new Error('the ground could not be written');
      // refused if someone else wrote it first: theirs stands. Where only some may write, it is locked as it is made
      await wire.write(home, { block: 'ground:' + w, content: b, ...(writers() && (key || me.key) ? { new_lock: key || me.key } : {}) });
      forget('ground:' + w);
      return surface(w);
    }

    /** A person of this world from what their player says, or from a role the holding offers. */
    const FIELDS = ['IS', 'CAN', 'WANTS', 'LOOKS', 'CARRIES', 'KNOWS', 'COMPANY', 'CLOSE', 'SCENE', 'MOOD'];
    async function make(says, place) {
      const got = Object.fromEntries(keyed(await ask('22', { asked: says, ground: place.split('-')[0], place, t: start() }, (t) => (keyed(t, FIELDS).length >= 5 ? '' : 'most of the lines were missing')), FIELDS).map((x) => [x.k, x.v]));
      return { sheet: { _: got.IS || says, 1: got.CAN || '', 2: got.WANTS || '', 3: { _: got.LOOKS || '' }, 4: got.CARRIES || '', 6: got.KNOWS || '' }, inner: rungs(got.IS || says, [got.COMPANY, got.CLOSE, got.SCENE, got.MOOD]) };
    }
    /** One of the roles a holding offers, with what such a person would have on them; as it stands, where there is nobody to ask. */
    const outfit = async (role, place) => { if (!tells()) return role; const m = await make(`${face(role.sheet)}\nTo look at: ${face(at(role.sheet, '3'))}`, place).catch(() => null); return m ? { ...role, sheet: { ...role.sheet, 4: face(at(m.sheet, '4')) } } : role; };
    const rungs = (is, down) => { const b = { _: { _: { _: is } } }; let n = b; down.filter(Boolean).forEach((x) => { n['1'] = { _: x }; n = n['1']; }); return b; };
    async function roles(place) {
      const S = await surface(place.split('-')[0]), b = S && S.name ? await get(S.base, 'roster:' + S.name) : null;
      return b ? DIGITS.filter((d) => isNode(b[d])).map((d) => { const n = b[d]; return { name: nameOf(face(n)), sheet: { _: face(n), 1: face(n['1']), 2: face(n['2']), 3: { _: face(n['3']) }, 4: '', 6: isNode(n['4']) ? DIGITS.map((x) => face(n['4'][x])).filter(Boolean).join('; ') : face(n['4']) }, inner: null }; }) : [];
    }
    /** Take a character up: theirs already, by its key; or new, latched to the key it is given. */
    async function be(name, key, made) {
      const stood = await get(home, 'passport:' + name, 0);
      if (stood && !made) {
        const r = await wire.write(home, { block: 'passport:' + name, spindle: '3', content: stood['3'], secret: key });
        if (!r.ok) return { ok: false, why: 'that key does not open ' + name };
        Object.assign(me, { name, key, sheet: stood, inner: await get(home, 'character:' + name), place: face(at(stood, '31')), t: face(at(stood, '32')) });
        return { ok: true, place: me.place };
      }
      if (stood) return { ok: false, why: `${name} is already somebody here`, taken: true };
      if (!made) return { ok: false, why: 'nobody here is called ' + name, none: true };
      const k = kit(isNode(at(made.sheet, '4')) ? '' : face(at(made.sheet, '4')));
      made.sheet = { ...made.sheet, 4: pack(carried(made.sheet)), 5: k.hurt || 'unhurt' };
      const r = await wire.write(home, { block: 'passport:' + name, content: made.sheet, new_lock: key });
      if (!r.ok) return { ok: false, why: r.error || 'the beach did not take it' };
      if (made.inner) await wire.write(home, { block: 'character:' + name, content: made.inner, new_lock: key, secret: key });
      await wire.write(home, { block: 'history:' + name, content: { _: `The story of ${name}, as they lived it.` }, new_lock: key, secret: key });
      forget('passport:' + name);
      Object.assign(me, { name, key, sheet: JSON.parse(JSON.stringify(made.sheet)), inner: made.inner, place: '', t: '' });
      return { ok: true };
    }

    // ── who is playing where ──
    // A table keeps one line in its holding's block; the more lines stand there the slower each is kept, so a block is written
    // about as often however many are playing. Above the holdings each rung keeps one count a child, written by whoever finds
    // it stale: nine lines a rung and a write a minute each, up to the whole world. No block runs hotter than a room's.
    const pace = (n) => Math.max(20000, n * 4000), iso = () => new Date().toISOString(), age = (x) => (x && x['3'] ? Date.now() - Date.parse(x['3']) : Infinity);
    async function living(w) {
      const all = entries(await get(home, 'live:' + w, 8000)), seen = {};
      all.forEach((x) => { const a = age(x.e); if (face(x.e) && a < 4.5 * pace(all.length) && !(seen[x.e['1']] && seen[x.e['1']].age < a)) seen[x.e['1']] = { place: x.e['1'], words: face(x.e), t: x.e['2'], names: String(x.e['5'] || '').split(', ').filter(Boolean), age: a, slot: x.slot }; });
      return Object.values(seen);
    }
    /** Keep my table's line; answers in how many milliseconds it wants keeping again. */
    async function mark(names) {
      const w = me.place.split('-')[0], block = 'live:' + w, all = entries(await get(home, block, 0)), r = await chain(me.place);
      const own = all.find((x) => x.e['1'] === me.place) || all.find((x) => age(x.e) > 9 * pace(all.length));
      const e = { _: names.length ? `${nameOf(r[r.length - 1].face)} — ${names.join(', ')}` : '', 1: me.place, 2: me.t, 3: iso(), 5: names.join(', ') };
      await (own ? wire.write(home, { block, spindle: own.slot, content: e }) : wire.append(home, { block, content: e }));
      forget(block);
      let count = (await living(w)).reduce((n, l) => n + l.names.length, 0);
      const wd = bare(w), G = await ground();
      for (let i = wd.length - 1; i >= 0; i--) {
        const up = 'lit:' + (i ? wd.slice(0, i).padEnd(G.f, '0') : '0'), L = await get(home, up, 0), was = child(L, wd[i]);
        if (age(was) < 60000 && !(+face(was) === 0 && count)) break;
        await wire.write(home, { block: up, ...(L ? { spindle: wd[i], content: { _: String(count), 3: iso() } } : { content: { _: 'How many are playing beneath here, one line a rung below.', [wd[i]]: { _: String(count), 3: iso() } } }) });
        forget(up);
        count += DIGITS.reduce((n, d) => n + (d !== wd[i] && age(child(L, d)) < 180000 ? +face(child(L, d)) || 0 : 0), 0);
      }
      return pace(all.length);
    }
    /** The lights on beneath a rung, for someone looking for play: the wider places with people in them, and the tables here. */
    async function lights(rung) {
      const G = await ground(), p = rung === '0' ? '' : bare(rung), L = await get(home, 'lit:' + rung, 5000), n = at(G.b, p);
      const below = DIGITS.filter((d) => age(child(L, d)) < 180000 && +face(child(L, d))).map((d) => ({ place: (p + d).padEnd(G.f, '0'), name: nameOf(plain(face(child(n, d)))), count: +face(child(L, d)) }));
      return { below, tables: rung === '0' ? [] : await living(rung) };
    }
    /** A table with room for n in a room: the first with seats to spare whose record is not yet full. */
    async function seat(room, n) {
      const here = await living(room.split('-')[0]), seats = number('371', 'seats', 5);
      for (let k = +at(await get(home, 'stands:' + room, 4000), '4') || 1; ; k++) {
        if (String(k).includes('0')) continue;   // a zero is the rung above nine tables, never a table
        const place = k > 1 ? `${room}-${k}` : room, l = here.find((x) => x.place === place);
        if (!l || l.names.filter((x) => x !== me.name).length + n <= seats) return place;
      }
    }

    // ── the author ──
    // Who may rewrite places and set things happening further out is a rule, so it is a line of the law: 3.74 at a table of one's
    // own, 3.75 in the open world. 'anyone' writes on the table's own blocks; a name writes in blocks of its own, under its own
    // key, and nobody else's are heard.
    const writers = () => { const t = face(at(law, op.open ? '375' : '374')).replace(/^\S+\s+/, '').split(' — ')[0].trim(); return !t || /^anyone\b/i.test(t) ? null : t.split(/\s*,\s*/).filter(Boolean); };
    const may = (name) => { const w = writers(); return !w || w.includes(name); };
    const REFUSED = { ok: false, error: 'only the people its rules name may write here' };
    /** A name's own block, founded under its key the first time it is wanted; answers whether the key opens it. */
    async function hold(block, voice, key) {
      const was = await get(home, block, 0);
      const r = await wire.write(home, was ? { block, spindle: '0', content: face(was), secret: key } : { block, content: voice, new_lock: key, secret: key });
      forget(block); return r;
    }
    const deep = (text, f) => { let b = text; for (let i = 0; i < f; i++) b = { _: b }; return b; };
    /** Take up the pen: a named writer and their key, proved on the block their hand is heard from. */
    async function pen(name, key) {
      if (!may(name)) return REFUSED;
      if (!writers()) return { ok: true };
      const G = await ground(), r = await hold('ground:' + name, deep(`The ground as ${name} writes it, at the world's own addresses.`, G.f), key);
      return r.ok ? r : { ok: false, error: `that key does not open ${name}` };
    }
    /** Something happens at a wider scale, by an author's hand: from now on it presses, ten for one, on every act that is part of it. */
    async function happen(rung, text, weight, hand) {
      const h = hand || me, some = writers(); if (!may(h.name)) return REFUSED;
      const block = some ? 'events:' + h.name : 'pool:' + rung;
      if (some) { const r = await hold(block, { _: `What ${h.name} has set going, further out.` }, h.key); if (!r.ok) return r; }
      const r = await wire.append(home, { block, content: { _: text, 1: h.name || 'an author', 2: me.t || start(), 3: iso(), 4: 'event', 6: rung, 7: signed(weight) }, ...(some ? { secret: h.key } : {}) });
      forget(block); return r;
    }
    /** A line of a holding's ground, written over the world's own: what anyone sees, and what it keeps. With no word about what
     *  it keeps (undefined), that stays exactly as it was. */
    async function writeLine(w, path, seen, keeps, hand) {
      const h = hand || me, some = writers(); if (!may(h.name)) return REFUSED;
      const G = await ground(), S = await surface(w), was = S && at(S.b, path), under = isNode(was) && isNode(was._) ? JSON.parse(JSON.stringify(was._)) : null;
      const voice = (n) => { let x = n; while (isNode(x._)) x = x._; x._ = seen; return n; };
      const line = keeps === undefined ? (under ? voice(under) : seen) : keeps ? { ...(under ? voice(under) : { _: seen }), 1: keeps } : path ? seen : deep(seen, S ? S.f - 1 : 1);
      const block = 'ground:' + (some ? h.name : w), old = await get(home, block, 0), full = (some ? w : '') + path;
      const b = old || (some ? deep(`The ground as ${h.name} writes it, at the world's own addresses.`, G.f) : { _: deep(S ? face(S.b) : '', S ? S.f - 1 : 1) }); let n = b;
      for (const d of full) { const k = d === '0' ? '_' : d; if (!isNode(n[k])) n[k] = n[k] === undefined ? {} : { _: n[k] }; n = n[k]; }
      n._ = line;
      const r = await wire.write(home, { block, content: b, ...(old ? { confirm: true } : {}), ...(some ? (old ? { secret: h.key } : { new_lock: h.key, secret: h.key }) : {}) });
      forget(block); return r;
    }

    /** A place written by talking: what somebody wants here, made into lines by their mind and written by their own hand, line by line. */
    async function scribe(place, says, hand) {
      const w = place.split('-')[0], S = await surface(w); if (!may((hand || me).name)) return REFUSED; if (!S) return { ok: false, error: 'nobody has written this ground yet' };
      const rows = (t) => String(t).split('\n').map((l) => /^[\s*`]*(\d{1,9})\s*\|\s*([^|]+?)\s*(?:\|\s*(.*?)\s*)?$/.exec(l)).filter(Boolean).map((m) => ({ path: m[1].replace(/0+$/, ''), seen: m[2], keeps: m[3] || undefined })).filter((x) => x.path.length <= S.f + 1 && !x.path.includes('0'));   // a room, or a thing in it
      const text = await ask('25', { ground: w, place, t: me.t || start(), asked: says }, (t) => (rows(t).length ? '' : 'no line of it began with an address and a bar')), done = [];
      for (const x of rows(text)) { const r = await writeLine(w, x.path, x.seen, x.keeps, hand); if (!r.ok) return { ...r, done }; done.push(x); }
      return { ok: true, done };
    }
    /** What hands have written over the world's own ground here, read afresh: a print of it, by which a page knows that it has changed. */
    const written = async (w) => JSON.stringify(await Promise.all((writers() || [w]).map((x) => get(home, 'ground:' + x, 3000))));

    // ── who is looking on ──
    /** A watcher keeps one line where they watch, no faster the more of them there are; answers when it wants keeping again. */
    async function eye(place, id, name, gone) {
      const block = 'eyes:' + place, all = entries(await get(home, block, 0)), own = all.find((x) => x.e['1'] === id) || (gone ? null : all.find((x) => !face(x.e) || age(x.e) > 9 * pace(all.length)));
      const content = { _: gone ? '' : name || 'someone', 1: id, 3: iso() };
      if (own) await wire.write(home, { block, spindle: own.slot, content }); else if (!gone) await wire.append(home, { block, content });
      forget(block); return pace(all.length);
    }
    const eyes = async (place) => { const all = entries(await get(home, 'eyes:' + place, 10000)); return all.filter((x) => face(x.e) && age(x.e) < 4.5 * pace(all.length)).map((x) => face(x.e)); };

    // ── the observer: only the public line of each moment, and only what the record holds ──
    async function show(place, form, count) {
      const all = entries(await get(home, 'pool:' + place, 0)).slice(-(count || 12)), t = all.length ? all[all.length - 1].e['2'] : start();
      return all.length ? ask('41', { place, t, stretch: all.map((x) => face(x.e)).join('\n\n'), form }) : '';
    }
    // A piece is kept under a word of its own in the open world's shelf, whichever table it was made from and without naming it, so
    // a link to a piece is never a way into somebody's table; and the table keeps a line saying what has been told of it.
    const shelf = op.shelf || home;
    async function keepTale(word, piece, key) {
      const e = await get(home, 'pool:' + piece.place, 4000), all = entries(e), t = all.length ? all[all.length - 1].e['2'] : start(), where = nameOf(((await chain(piece.place)).pop() || {}).face || '');
      const r = await wire.write(shelf, { block: 'tale:' + word, content: { _: piece.text, 1: piece.by || 'someone looking on', 2: [where, await hourWord(t)].filter(Boolean).map((x) => x.replace(/^(The|An?) /, (m) => m.toLowerCase())).join(', '), 3: iso(), 4: piece.form, ...(piece.at ? { 5: piece.at } : {}) }, new_lock: key });
      if (!r.ok) return r;
      await wire.append(home, { block: 'tales', content: { _: sentences(piece.text.replace(/\s+/g, ' '), 1).slice(0, 140), 1: piece.by || 'someone looking on', 2: piece.place, 3: iso(), 4: piece.form, 5: word } }); forget('tales');
      return { ok: true, word };
    }
    const tale = async (word) => { const b = await get(shelf, 'tale:' + word, 60000); return b && face(b) ? { text: face(b), by: face(b['1']), where: face(b['2']), form: face(b['4']), at: face(b['5']) } : null; };
    const tales = async () => entries(await get(home, 'tales', 8000)).filter((x) => face(x.e) && x.e['5']).map((x) => ({ slot: x.slot, first: face(x.e), by: x.e['1'], form: x.e['4'], word: x.e['5'] })).reverse();
    /** Whoever made a piece may take it down again: the words go, and the line that led to them. */
    async function dropTale(word, key) {
      const r = await wire.write(shelf, { block: 'tale:' + word, content: { _: '' }, confirm: true, secret: key }); cache.delete(shelf + '|tale:' + word); if (!r.ok) return r;
      const l = (await tales()).find((x) => x.word === word); if (l) { await wire.write(home, { block: 'tales', spindle: l.slot, content: { _: '', 3: iso() } }); forget('tales'); }
      return r;
    }

    return {
      me, home, law: () => law, setLaw: (l) => { law = l; }, get, forget, chain, ways, doors, surface, hours, hourWord, record, lines, stands, wider, living, lights, mark, seat, roomOf, frame, ask,
      say, unsay, stage, weave, keep, carried, hurtOf, lying, hear: hearEntry, tell, wonder, enter, look, carve, make, outfit, callOf, roles, be, show, pay, happen, write: writeLine, scribe, written, writers, may, pen, eye, eyes, keepTale, tale, tales, dropTale, start, clock,
      dial: (addr, word, dflt) => number(addr, word, dflt),
      all: async (block) => entries(await get(home, block, 0)),
    };
  }

  const API = { open, kit, pack, unpack, ledger, what, face, floorOf, child, at, kept, entries, head, owed, put, add, merge, refIn, plain, nameOf, sentences, makeClock, later, RUNG, roll, outcome, readWeighing, keyed, named, quotes, flat, signed, isNode };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.Nomad = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
