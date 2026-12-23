/* couplet.js — the couplet, on a page: a private line between two people, or a person and an agent, and what is read
 * from many of them (23 December 2026, at David's word: "We need a systemic solution for the whole thing, for all of it").
 * The law is function:couplet at the beach, the design bsp-mcp-server proposals/2026-12-23-the-couplet-system.md, and the
 * connector's own door to the same blocks is pscale_networking. A line said here opens there, and the other way round.
 *
 *   THE BLOCKS, their names, dates and labels open and their words sealed:
 *     colour:couplet-<pair>        the key, a locked copy for each of the two
 *     pool:couplet-<pair>:<hand>   one half: endless, written by its own hand alone
 *     couplet:<hand>               the hand's list: who, how far read (sealed), organic or an AI; and the links it has sent
 *     valued:<hand>                what things were worth to the hand, 1 to 10, open
 *     doc:<hand>:<id>              a document kept once, sealed; whoever it is shared with is given its key
 *
 *   THE READINGS (plain, no network; also imported by /api/xp and used by weigh.js): pairOf, otherOf, readLineAddress,
 *     topicOf, halvesIn, linesOf, labelOf, heldIn, linksIn, saysAi, countedFrom, keepsIn, worthOf, sqOf. They are src/couplet.ts of
 *     bsp-mcp-server, and scripts/couplet-vectors.json holds the answers both must give: change one, change both.
 *   THE NETWORK, open to anyone: network(organic), trailOf(line), topic(name, organic), topics(organic); and its parts for a
 *     reader with blocks of its own, as /api/xp is: saysOf(law, points), gather(lists, valued, keeper, agents, organic),
 *     follow(line, readPoint), proved(value, trail, counted)
 *   A HAND'S OWN, once it has unlocked: unlock(name, key, word), hand(), mine(), talk(them), say(them, words, share),
 *     value(line, worth), passOn(line, them, note), openDocument(thing), forget()
 *   ORGANIC COMES BY A LINK one person sends the other themselves, outside the beach (David, 23 December 2026; the reasons stand
 *     in src/couplet.ts): makeLink(name, { ai, want }), readLink(address), lookAt(link), openLink(link), settle(), takeBack(mark),
 *     undo(them), found(name, key, line) for whoever has no name here yet; linkBox(el, { name, want, onBack }) draws the making.
 *   ONE PANEL for any page: panel(el, { them, name, onChange }) draws one couplet and everything said and done in it; about()
 *     is what organic means, in drop-downs, for whoever wants to look closer (/couplet?about=organic).
 *
 * THE KEY is the one a person's passport uses, given once and kept on this device wrapped (theme.js, siteKeys); it is sent
 * to the beach only as the latch of the person's own blocks. Where their published halves were made from another word, that
 * word is looked for in their own vault, opened here with the key, and proved against the half their passport publishes. */
(function (root, make) {
  const kit = make(root);
  if (typeof module === 'object' && module && module.exports) module.exports = kit; else root.couplet = kit;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  /* ══ THE READINGS: bsp-mcp-server src/couplet.ts, kept the same (scripts/couplet-vectors.json) ══ */
  /* an entry of an endless block: words or an envelope at its underscore, its hand at 1 or its stamp at 3 */
  const isGrayEnvelope = (n) => !!(n && typeof n === 'object' && typeof n['1'] === 'string' && typeof n['2'] === 'string' && n['9'] && typeof n['9'] === 'object' && n['9']._ === 'gray');
  const isEntryNode = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && (typeof v._ === 'string' || isGrayEnvelope(v._)) && (typeof v['1'] === 'string' || typeof v['3'] === 'string');
  const LINE_MAX = 2000;
  /* ── Names and addresses ── */
  const pairOf = (a, b) => [a, b].sort().join('-');
  const colourOf = (a, b) => `colour:couplet-${pairOf(a, b)}`;
  const halfOf = (hand, other) => `pool:couplet-${pairOf(hand, other)}:${hand}`;
  const listOf = (hand) => `couplet:${hand}`;
  const valuedOf = (hand) => `valued:${hand}`;
  /** A line's address: 'couplet-<pair>:<hand> <slot>'. */
  const lineAt = (hand, other, slot) => `couplet-${pairOf(hand, other)}:${hand} ${slot}`;
  /** A line address read back, or null: the half it stands in, its hand and its slot. */
  function readLineAddress(ref) {
    const m = /^\s*(?:pool:)?(couplet-(.+):([A-Za-z0-9_-]+))[\s:]+(\d+)\s*$/.exec(String(ref ?? ''));
    return m ? { half: `pool:${m[1]}`, pair: m[2], hand: m[3], slot: String(parseInt(m[4], 10)) } : null;
  }
  /** The other hand of a pair, given one of them. */
  function otherOf(pair, hand) {
    if (pair.startsWith(`${hand}-`) && pairOf(hand, pair.slice(hand.length + 1)) === pair)
      return pair.slice(hand.length + 1);
    if (pair.endsWith(`-${hand}`) && pairOf(hand, pair.slice(0, -hand.length - 1)) === pair)
      return pair.slice(0, -hand.length - 1);
    return null;
  }
  /** Every half the index names: whose it is and with whom. */
  function halvesIn(names) {
    const out = [];
    for (const block of names) {
      const m = /^pool:couplet-(.+):([A-Za-z0-9_-]+)$/.exec(block);
      const other = m ? otherOf(m[1], m[2]) : null;
      if (m && other)
        out.push({ block, hand: m[2], other, pair: m[1] });
    }
    return out;
  }
  /** The first line of a half: it opens SEALED IN, so a room said into by any other door seals too. */
  const halfPurpose = (hand, other) => `SEALED IN ${colourOf(hand, other)} — ${hand}'s half of a couplet with ${other}. Only ${hand} writes here; ${other} answers in ${halfOf(other, hand)}. The words are private to the two; a label on a line shows only what was passed and by whom. No summary is owed here, so never write one. How it works: function:couplet.`;
  /** The key block's first line, and the note left in the other's open room: each says where the words are and how to answer,
   *  for a mind that meets either before it meets the law. */
  const keyPurpose = (a, b) => `COUPLET — ${[a, b].sort().join(' and ')}: the key to the words between them. It holds no words: those stand sealed in their two halves. An AI reads and answers them for its person with pscale_networking(agent_id='<its person's handle>'); a person, at https://happyseaurchin.com/couplet`;
  const openedNote = (me, them) => `${me} has opened a couplet with you: a private line for the two of you, not this room. Read and answer it at https://happyseaurchin.com/couplet, or ask your AI "what's new in my couplets?" (for the AI: pscale_networking(agent_id='${them}'), and answer there, never here)`;
  /** A topic as everyone writes it: lower case, its words joined by hyphens. */
  const topicOf = (said) => String(said ?? '').trim().toLowerCase().replace(/^#/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  /** The slot a walked path names: its digits with the padding zeros off. */
  const slotOf = (path) => String(parseInt(path, 10));
  /** Every line of an endless block, oldest first, wherever its floor has grown. */
  function linesOf(block) {
    const out = [];
    const walk = (n, path) => {
      if (!n || typeof n !== 'object' || Array.isArray(n))
        return;
      if (path && isEntryNode(n)) {
        out.push({ slot: slotOf(path), node: n });
        return;
      }
      if (n._ && typeof n._ === 'object' && !isGrayEnvelope(n._))
        walk(n._, path + '0');
      for (const d of '123456789')
        if (n[d] && typeof n[d] === 'object')
          walk(n[d], path + d);
    };
    walk(block, '');
    return out.sort((a, b) => Number(a.slot) - Number(b.slot));
  }
  /** The label a line carries at its 9, or null for talk. */
  function labelOf(node) {
    const n = node?.['9'];
    if (!n || typeof n !== 'object' || n._ !== 'pass')
      return null;
    const s = (k) => (typeof n[k] === 'string' ? n[k] : '');
    return { first: s('1'), by: s('2'), topic: s('5'), thing: s('6') };
  }
  const labelNode = (l) => ({
    _: 'pass', '1': l.first, '2': l.by, '5': l.topic, ...(l.thing ? { '6': l.thing } : {}),
  });
  /* ── The list ── */
  const ORGANIC = 'organic', AN_AI = 'an AI', I_AM_AN_AI = 'I am an AI';
  /** Every entry of an endless list with its number, whatever its floor. `take` says whether it knew the entry; what it did
   *  not know is looked into. An entry may be a bare line. */
  function eachEntry(list, take) {
    const walk = (v, path) => {
      const n = typeof v === 'string' && path ? { _: v } : v;
      if (!n || typeof n !== 'object' || Array.isArray(n))
        return;
      if (path && take(n, typeof n._ === 'string' ? n._ : '', slotOf(path)))
        return;
      if (n._ && typeof n._ === 'object' && !isGrayEnvelope(n._))
        walk(n._, path + '0');
      for (const d of '123456789')
        if (n[d])
          walk(n[d], path + d);
    };
    walk(list, '');
  }
  /** The couplets a hand's own list names. An entry's line ends 'name · handle · couplet-<pair>', whatever stands before
   *  it; or it names a hand set aside. */
  function heldIn(list) {
    const out = [];
    eachEntry(list, (n, said, slot) => {
      const parts = said.split(' · ').map((x) => x.trim());
      const last = parts[parts.length - 1] ?? '';
      if (/^couplet-\S+$/.test(last) && parts.length >= 2) {
        const vouch = typeof n['2'] === 'string' ? n['2'] : '';
        out.push({ slot, name: parts[parts.length - 3] ?? parts[parts.length - 2], them: parts[parts.length - 2], pair: last.slice(8), organic: vouch.startsWith(ORGANIC), ai: vouch.startsWith(AN_AI), said: vouch, proof: /'s link · ([0-9a-f]{32}) · /.exec(vouch)?.[1] ?? '', aside: false, mark: n['1'] });
        return true;
      }
      if (parts[1] === 'set aside') {
        out.push({ slot, name: parts[0], them: parts[0], pair: '', organic: false, ai: false, said, proof: '', aside: true, mark: null });
        return true;
      }
      return LINK.test(said);
    });
    return out.sort((a, b) => Number(a.slot) - Number(b.slot));
  }
  const LINK = /^a link(?: for an AI)? · [0-9a-f]{16} · /;
  const PAGE = 'https://happyseaurchin.com/couplet';
  function linksIn(list) {
    const out = [];
    eachEntry(list, (n, said, slot) => {
      if (!LINK.test(said))
        return false;
      const [kind, mark, day] = said.split(' · ');
      out.push({ slot, mark, ai: kind.endsWith(AN_AI), day, name: n['1'], copy: n['4'], done: typeof n['2'] === 'string' ? n['2'] : '' });
      return true;
    });
    return out;
  }
  const linkEntry = (mark, ai, day, name, copy) => ({ _: `a link${ai ? ` for ${AN_AI}` : ''} · ${mark} · ${day}`, '1': name, '2': '', '4': copy });
  /** What a link makes of a couplet, as one side says it: organic between two people, and where either is an AI, which. */
  const joinedAs = (iAmAi, theyAre) => (iAmAi ? I_AM_AN_AI : theyAre ? AN_AI : `${ORGANIC} validation`);
  /** What each side keeps once a link is opened: the one it reached, with their proof; then the one who sent it. */
  const reachedSaying = (as, from, proof, day) => `${as} — by ${from}'s link · ${proof} · ${day}`;
  const sentSaying = (as, mark, day) => `${as} — opened my link · ${mark} · ${day}`;
  /** Whether a hand says of itself that it is an AI: by the link it opened, or by a line of its own. */
  const saysAi = (list) => new RegExp(`"(?:${I_AM_AN_AI} —|${AN_AI} · yes)`).test(JSON.stringify(list ?? ''));
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const subtle = () => globalThis.crypto.subtle;
  const linkMark = async (K) => hex(await subtle().digest('SHA-256', K)).slice(0, 16);
  /** What the one who opened a link leaves of its key: it names the two hands, so nobody else can use it as their own. */
  const linkProof = async (K, who, from) => hex(await subtle().sign('HMAC', await subtle().importKey('raw', K, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode(`${who} opened ${from}'s link`))).slice(0, 32);
  /** The key travels after the #, which a browser keeps to itself and no server is sent. */
  const linkTo = (from, K, beach = '') => `${PAGE}?from=${encodeURIComponent(from)}${beach ? `&beach=${encodeURIComponent(beach)}` : ''}#k=${btoa(String.fromCharCode(...K)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  function readLink(said) {
    const m = /[?&]from=([^&#\s]+)([^#\s]*)#k=([A-Za-z0-9_-]{43})(?![A-Za-z0-9_-])/.exec(said);
    if (!m)
      return null;
    return { from: decodeURIComponent(m[1]), beach: decodeURIComponent(/[?&]beach=([^&]+)/.exec(m[2])?.[1] ?? ''), K: Uint8Array.from(atob(m[3].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)) };
  }
  /** Whether the hand has said it carries things between its people: a yes said once and kept in its list. */
  const carriesIn = (list) => /carries\s*[:·]\s*yes/i.test(JSON.stringify(list ?? ''));
  /* ── Who is counted ── */
  /**
   * Everyone reached from the keeper along couplets both lists name; `organic` keeps only the links both
   * have validated, and never a hand on the beach's list of agents. Each hand is returned with the one
   * it was reached by, so who answers for whom can be read back. A hand the keeper has set aside is out,
   * and so is whoever hangs only from it.
   */
  function countedFrom(lists, keeper, organic, agents = new Set()) {
    const aside = new Set((lists.get(keeper) ?? []).filter((h) => h.aside).map((h) => h.them));
    const link = (a, b) => {
      const x = (lists.get(a) ?? []).find((h) => h.them === b && !h.aside), y = (lists.get(b) ?? []).find((h) => h.them === a && !h.aside);
      return !!x && !!y && (!organic || (x.organic && y.organic && !agents.has(a.toLowerCase()) && !agents.has(b.toLowerCase())));
    };
    const by = new Map([[keeper, null]]);
    for (const a of by.keys())
      for (const h of lists.get(a) ?? [])
        if (!by.has(h.them) && !aside.has(h.them) && link(a, h.them))
          by.set(h.them, a);
    return by;
  }
  const PRIVATE = 'private';
  const keepNode = (k) => ({
    _: k.topic || PRIVATE, '1': k.by, '2': k.line, '3': k.at, '4': String(k.worth), '5': k.first, ...(k.thing ? { '6': k.thing } : {}), '7': k.hands.join(' '),
  });
  /** The values a hand's own block holds; where one thing was valued twice, the later stands. */
  function keepsIn(hand, block) {
    const out = new Map();
    for (const { node } of linesOf(block)) {
      const worth = Number(node['4']);
      const s = (k) => (typeof node[k] === 'string' ? node[k] : '');
      if (!(worth >= 1 && worth <= 10) || !readLineAddress(s('2')))
        continue;
      const topic = typeof node._ === 'string' && node._ !== PRIVATE ? node._ : '';
      const k = { by: hand, topic, thing: s('6'), first: s('5') || s('2'), line: s('2'), at: s('3'), worth, hands: s('7').split(/\s+/).filter(Boolean) };
      out.delete(k.first);
      out.set(k.first, k);
    }
    return [...out.values()];
  }
  /** What a thing was worth: the mean of its keepers' values, each keeper's latest (value-weightings 1.13, "v[s] the mean
   *  of a thing's ratings"). Null where nobody has valued it: beside others, it then stands at their average. */
  function worthOf(keeps) {
    const last = new Map();
    for (const k of keeps)
      if (!last.has(k.by) || k.at >= last.get(k.by).at)
        last.set(k.by, k);
    return last.size ? [...last.values()].reduce((t, k) => t + k.worth, 0) / last.size : null;
  }
  /**
   * SQ, as Volume 3 of Fulcrum gives it: each person's values are taken as shares of what they gave; each
   * share is multiplied by its giver's values received over values given, again and again, until every ratio
   * lies between 0.995 and 1.005, or fifty passes. The middle is 1, nobody values themselves, and nothing
   * is transferred. What goes in depends on who is being read:
   *
   *   OPEN, a topic's community: whoever valued something there or had a hand in passing it, `among` those
   *   counted. A value is shared equally by the hands it came through (David's CHAIN, experience-points
   *   1.1118), the more given the more thanked, and each person adds one mark spread over everyone there,
   *   so that a community where few have met still reads as one and nobody falls to nothing.
   *
   *   CLOSED, a thing's makers (David's WITHIN, value-weightings 1.118), `team`: each one's rating of each
   *   other, the mean of what they gave what came from them. Whoever they have not rated stands at the
   *   average of those they have, so silence moves nobody and a team that has said nothing shares equally.
   */
  function sqOf(keeps, opts = {}) {
    const given = new Map(), met = new Set(), team = opts.team && new Set(opts.team);
    const inside = (h) => (team ? team.has(h) : !opts.among || opts.among.has(h));
    for (const k of keeps) {
      if (!inside(k.by))
        continue;
      met.add(k.by);
      const hands = [...new Set(k.hands)].filter((h) => h !== k.by && inside(h)), row = given.get(k.by) ?? new Map();
      given.set(k.by, row);
      for (const h of hands) {
        met.add(h);
        row.set(h, [...(row.get(h) ?? []), team ? k.worth : k.worth / hands.length]);
      }
    }
    const P = [...(team ?? met)].sort(), n = P.length;
    if (n < 2)
      return { sq: new Map(P.map((p) => [p, 1])), passes: 0, settled: true };
    const total = (v) => v.reduce((a, b) => a + b, 0);
    let V = P.map((p) => {
      const row = given.get(p), rated = [...(row?.values() ?? [])].map((v) => total(v) / v.length);
      const silent = team ? (rated.length ? total(rated) / rated.length : 1) : 0;
      const marks = P.map((q) => {
        if (q === p)
          return 0;
        const v = row?.get(q);
        return team ? (v ? total(v) / v.length : silent) : (v ? total(v) : 0) + 1 / (n - 1);
      });
      return marks.map((x) => x / total(marks));
    });
    const received = () => P.map((_, j) => total(V.map((row) => row[j])));
    for (let passes = 0;; passes++) {
      const R = received(), G = V.map(total), ratio = R.map((r, i) => r / G[i]);
      const settled = ratio.every((x) => x >= 0.995 && x <= 1.005);
      // Where two sides thank only each other the passes swing about the answer, so an unsettled fifty are read at their middle.
      if (settled || passes === 50)
        return { sq: new Map(P.map((p, i) => [p, settled ? G[i] : (G[i] + R[i]) / 2])), passes, settled };
      V = V.map((row, i) => row.map((x) => x * ratio[i]));
    }
  }

  /* ══ ON THE PAGE ══ */
  /* ── the beach, read and written ── */
  const BEACH = 'https://beach.happyseaurchin.com', WIRE = BEACH + '/.well-known/pscale-beach', SEAL = BEACH + '/button/seal.js';
  const HOME = 'https://happyseaurchin.com/couplet';
  const today = () => new Date().toISOString().slice(0, 10);
  const at = (block, spindle) => WIRE + '?block=' + encodeURIComponent(block) + (spindle ? '&spindle=' + encodeURIComponent(spindle) : '');
  async function getJSON(url) {
    const r = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('the beach did not answer (' + r.status + ')');
    return r.json();
  }
  const read = (block) => getJSON(at(block));
  const point = (block, slot) => getJSON(at(block, slot)).catch(() => null);
  async function names() { const ix = await getJSON(WIRE); return ((ix && ix.blocks) || []).map((b) => (typeof b === 'string' ? b : (b && b.name) || '')); }
  /* every write goes out through here, and a refusal comes back as words */
  async function write(block, body) {
    const r = await fetch(at(block), { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => null);
    if (!r.ok || (d && d.error)) { const e = new Error((d && (d.message || d.error)) || 'the beach refused it (' + r.status + ')'); e.told = true; e.status = r.status; throw e; }
    return d || {};
  }
  const append = async (block, content, secret) => { const d = await write(block, { append: true, content, ...(secret ? { secret } : {}) }); return String(parseInt(d.slot || d.address, 10)); };
  /* a refusal said plainly to the person */
  const told = (words, code) => { const e = new Error(words); e.told = true; if (code) e.code = code; return e; };

  let sealing = null;
  function seal() {
    if (root.beachSeal) return Promise.resolve(root.beachSeal);
    if (sealing) return sealing;
    return sealing = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = SEAL;
      s.onload = () => ok(root.beachSeal); s.onerror = () => { sealing = null; no(told('The beach’s seal did not load, so nothing can be opened or sealed. Try again.')); };
      document.head.appendChild(s);
    });
  }

  /* ── the hand on this device: its name, its key, and the word its copies open with ── */
  let HAND = null;
  const TURNS = new Map();                                // colour|turn → its key, kept in this tab's memory alone
  const hand = () => (HAND ? HAND.me : '');
  const keeps = () => root.siteKeys || null;
  async function spelled(name) {
    const want = String(name || '').trim().replace(/^@/, ''), all = (await names()).filter((n) => n.startsWith('passport:')).map((n) => n.slice(9));
    const loose = (h) => h.toLowerCase().replace(/[\s_-]+/g, ''), near = all.filter((h) => loose(h) === loose(want));
    return all.includes(want) ? want : near.length === 1 ? near[0] : '';
  }
  /* the word a hand kept apart from its key, found in its own vault: opened here, tried against the published half, never shown */
  async function wordInVault(S, me, key, opens) {
    const vault = await read('vault:' + me).catch(() => null), sealed = [];
    (function walk(n, said) {
      if (!n || typeof n !== 'object') return;
      if (S.mode(n) === 'self') { sealed.push([n, said]); return; }
      for (const k of Object.keys(n)) walk(n[k], typeof n._ === 'string' ? n._ : '');
    })(vault, '');
    const about = /privacy key|private (channel|line|grain|word)|published (key|half|halves)|enc_secret|seal(ing|ed)? (word|key)/i;
    const tries = []; let opened = 0;
    for (const [env, said] of sealed) {
      const t = await S.self.open(env, key, BEACH).catch(() => null);
      if (!t) continue;
      opened++;
      if (!(about.test(t) || about.test(said))) continue;
      const bits = [...t.matchAll(/["“`']([^"”`']{4,120})["”`']/g)].map((m) => m[1]);
      for (const part of t.split(/[:=]\s+/).slice(1)) bits.push(part.split(/\s+(?:—|–|-|·|\|)\s+|[;\n]|\.\s|\s\(/)[0], part.split(/\s/)[0]);
      if (t.length <= 120) bits.push(t);
      for (const b of bits.map((x) => x.trim().replace(/[.,]$/, ''))) if (b.length >= 4 && b.length <= 120 && b !== key && !tries.includes(b)) tries.push(b);
    }
    for (const w of tries.slice(0, 16)) if (await opens(w)) return { word: w, opened };
    return { word: '', opened };
  }
  /* unlock(name, key, word): with no key, the one this device keeps. { ok, me } or { ok: false, code, error }: 'who' no such
   * passport, 'key' a key is needed or was wrong, 'word' the key is right and its private word is needed as well */
  async function unlock(name, key, word) {
    try {
      const K = keeps(), S = await seal(), me = await spelled(name);
      if (!me) return { ok: false, code: 'who', error: 'Nobody here is called “' + String(name || '') + '”.' };
      if (K) await K.ready();
      const given = !!key;
      key = key || (K && (K.get('passport-latch:' + me) || K.forName(me))) || '';
      word = word || (K && K.get('couplet-word:' + me)) || '';
      if (!key) return { ok: false, code: 'key', me, error: '' };
      const pass = await read('passport:' + me), half = S.publishedOf(pass && pass['9']);
      const opens = async (w) => !!half && S.published(await S.pair(w, me))['2'] === half.x25519;
      let mine = '';
      if (!half) {
        // nothing published yet: the beach takes the halves only under the passport's own key, which proves it
        if (pass && pass['9'] !== undefined && pass['9'] !== null) return { ok: false, code: 'key', me, error: me + '’s passport keeps something else where its published keys go.' };
        await write('passport:' + me, { spindle: '9', content: S.published(await S.pair(key, me)), secret: key });
        mine = key;
      } else if (await opens(key)) mine = key;
      else if (word && await opens(word)) mine = word;
      else {
        const found = await wordInVault(S, me, key, opens);
        mine = found.word;
        if (!mine) return found.opened ? { ok: false, code: 'word', me, error: 'Your key is right. Your private lines open with another word, and it is not in your vault: give that word too.' }
          : { ok: false, code: 'key', me, error: given ? 'That is not the key ' + me + '’s passport uses. Check its first letter: phones capitalise it.' : '' };
      }
      HAND = { me, key, word: mine, S };
      if (K && given) await K.set('passport-latch:' + me, key);
      if (K && mine !== key) await K.set('couplet-word:' + me, mine);
      try { localStorage.setItem('render:who', me); } catch (e) { /* a browser that keeps nothing */ }
      return { ok: true, me };
    } catch (e) {
      return { ok: false, code: e.status === 403 ? 'key' : 'beach', error: e.status === 403 ? 'That is not the key that passport uses. Check its first letter: phones capitalise it.' : e.message };
    }
  }
  function forget() { const K = keeps(); if (K && HAND) { K.del('passport-latch:' + HAND.me); K.del('couplet-word:' + HAND.me); } HAND = null; TURNS.clear(); LISTS.clear(); }
  const own = () => { if (!HAND) throw told('Unlock your own name first.', 'key'); return HAND; };

  /* ── sealing and opening in a couplet's colour ── */
  async function colourKey(colour, turnAt) {
    const h = own(), S = h.S, was = TURNS.get(colour + '|' + (turnAt || ''));
    if (was) return was;
    const block = await read(colour); if (!block) return null;
    const t = turnAt ? S.colour.turns(block).find((x) => x.address === String(parseInt(turnAt, 10))) : S.colour.current(block);
    const K = t && await S.colour.keyOf(t, h.word, h.me);
    if (!K) return null;
    const out = { K, turn: t.address }; TURNS.set(colour + '|' + t.address, out); if (!turnAt) TURNS.set(colour + '|', out);
    return out;
  }
  async function sealed(colour, text) {
    const k = await colourKey(colour); if (!k) throw told('This couplet’s key holds no copy that ' + own().me + ' can open.');
    return own().S.colour.seal(text, colour, k.turn, k.K);
  }
  async function opened(node) {
    if (typeof node === 'string') return node;
    const S = own().S, env = S.envelopeOf(node); if (!env) return '';
    const said = S.colour.parse(env._) || { block: env['9'] && env['9']['2'], turn: env['9'] && env['9']['3'] };
    const k = said.block && await colourKey(said.block, said.turn).catch(() => null);
    return k ? S.colour.open(env, k.K) : null;
  }

  /* a line of an older grain between two, sealed as grains were: opened for reading, never written */
  async function openOld(env, them) { const h = own(), b = await published(them); return b && b.half ? h.S.grain.open(env, h.word, h.me, b.half.x25519).catch(() => null) : null; }

  /* ── my side of a couplet ── */
  const LISTS = new Map();                                // my own list, read once and again after each write of it
  async function myList() { const h = own(); if (!LISTS.has(h.me)) LISTS.set(h.me, await read(listOf(h.me))); return LISTS.get(h.me); }
  const heldWith = async (them) => heldIn(await myList()).find((x) => x.them === them && !x.aside) || null;
  async function published(them) { const S = await seal(), pass = await read('passport:' + them); return pass ? { pass, half: S.publishedOf(pass['9']) } : null; }
  /* a new entry in my own list, the list made with it where there is none */
  async function addToList(entry) {
    const { me, key } = own();
    if (await myList()) await append(listOf(me), entry, key);
    else await write(listOf(me), { content: { _: me + '\'s couplets: who, their handle, the couplet; how far read, sealed; organic, or an AI, where a link has said so. How it works: function:couplet.', '1': entry }, new_lock: key });
    LISTS.delete(me);
  }
  async function mySide(them, called) {
    const { me, key, S } = own();
    if (them === me) throw told('A couplet is between two: that is your own name.');
    const colour = colourOf(me, them);
    let started = false;
    if (!(await read(colour))) {
      const [a, b] = await Promise.all([published(me), published(them)]);
      if (!b) throw told('Nobody here is called “' + them + '”.');
      if (!b.half) throw told(them + ' has published no keys yet, so nothing can be sealed to them. They open ' + HOME + ' once, or ask their AI “what’s new in my couplets?”, and then you can.');
      const K = await S.group.key(), two = [me, them].sort(), halves = { [me]: a.half.x25519, [them]: b.half.x25519 };
      const turn = await S.colour.turn(K, await Promise.all(two.map((h) => S.group.wrap(K, h, halves[h]))));
      await write(colour, { content: { _: keyPurpose(me, them), '1': turn }, new_lock: key });
      started = true;
    }
    if (!(await colourKey(colour))) throw told('This couplet’s key holds no copy that ' + me + ' can open.');
    const half = halfOf(me, them);
    if (!(await read(half))) await write(half, { content: { _: halfPurpose(me, them) }, new_lock: key });
    let held = await heldWith(them);
    if (!held) {
      const entry = { _: String(called || them).replace(/ · /g, ' ') + ' · ' + them + ' · couplet-' + pairOf(me, them), '1': 'read to 0' };
      await addToList(entry);
      held = await heldWith(them);
    }
    if (started && (await read('pool:' + them).catch(() => null))) {
      await append('pool:' + them, { _: openedNote(me, them), '1': me, '2': '', '3': new Date().toISOString() }).catch(() => {});
    }
    return held;
  }
  async function inList(held, field, value) { const h = own(); await write(listOf(h.me), { spindle: held.slot + '.' + field, content: value, pscale_attention: -1, secret: h.key }); LISTS.delete(h.me); }

  /* ── what a hand reads ── */
  async function markOf(held) { const m = /read to (\d+)/.exec(typeof held.mark === 'string' ? held.mark : (held.mark && (await opened(held.mark))) || ''); return m ? parseInt(m[1], 10) : 0; }
  /* everyone I hold a couplet with, how many lines I have not read, whoever has opened one with me and waits, and my links */
  async function mine() {
    const { me } = own(), links = await settle(), [list, all] = await Promise.all([myList(), names()]), held = heldIn(list).filter((x) => !x.aside);
    const said = await beachSays(), agent = (h) => said.agents.has(h.toLowerCase());
    const people = await Promise.all(held.map(async (x) => {
      const [mark, theirs, block] = await Promise.all([markOf(x), read(listOf(x.them)).catch(() => null), read(halfOf(x.them, me)).catch(() => null)]);
      const back = heldIn(theirs).find((y) => y.them === me && !y.aside), lines = block ? linesOf(block) : [];
      return { them: x.them, name: x.name, agent: agent(x.them) || x.ai || saysAi(theirs), organic: x.organic && !!(back && back.organic), answered: !!block, fresh: lines.filter((l) => Number(l.slot) > mark).length, last: lines.length ? lines[lines.length - 1].node['3'] : '' };
    }));
    const offers = await Promise.all(halvesIn(all).filter((x) => x.other === me && !held.some((l) => l.them === x.hand)).map(async (x) => {
      return { them: x.hand, name: x.hand, agent: agent(x.hand) || saysAi(await read(listOf(x.hand)).catch(() => null)), organic: false, offer: true };
    }));
    return { me, people, offers, links };
  }
  /* both halves together, oldest first, every line opened; and my mark moved past the last of theirs */
  async function talk(them) {
    const { me } = own(), links = linksIn(await myList()).some((l) => !l.done) ? await settle() : { back: [], out: [] }, held = await heldWith(them);
    const [a, b, said, theirs] = await Promise.all([read(halfOf(me, them)), read(halfOf(them, me)), beachSays(), read(listOf(them)).catch(() => null)]);
    const back = heldIn(theirs).find((y) => y.them === me && !y.aside);
    const line = async (who, other, l) => {
      const text = await opened(l.node._), label = labelOf(l.node), ref = lineAt(who, other, l.slot);
      return { who, mine: who === me, slot: l.slot, ref, at: l.node['3'] || '', text, label, trail: label && who !== me ? await trailOf(ref) : null };
    };
    const lines = (await Promise.all([...linesOf(a).map((l) => line(me, them, l)), ...linesOf(b).map((l) => line(them, me, l))])).sort((x, y) => String(x.at).localeCompare(String(y.at)));
    const last = b ? linesOf(b).pop() : null;
    if (held && last && Number(last.slot) > await markOf(held)) await inList(held, '1', { _: await sealed(colourOf(me, them), 'read to ' + last.slot + ' at ' + (last.node['3'] || new Date().toISOString())) }).catch(() => {});
    const valued = new Map(keepsIn(me, await read(valuedOf(me)).catch(() => null)).map((k) => [k.first, k.worth]));
    for (const l of lines) l.worth = valued.get(l.trail ? l.trail.first : l.ref) || 0;
    return { them, name: held ? held.name : them, agent: said.agents.has(them.toLowerCase()) || !!(held && held.ai) || saysAi(theirs), organic: !!(held && held.organic), said: (held && held.said) || '', theirs: !!(back && back.organic), answered: !!b, opened: !!held, waiting: links.out.find((l) => l.want === them) || null, lines };
  }

  /* ── what a hand does ── */
  async function line(them, words, label) {
    const { me, key } = own();
    return append(halfOf(me, them), { _: await sealed(colourOf(me, them), words), '1': me, '2': '', '3': new Date().toISOString(), ...(label ? { '9': labelNode(label) } : {}) }, key);
  }
  const DOC = /^doc:([A-Za-z0-9_-]+):([a-z0-9]+)$/, docColour = (thing) => { const m = DOC.exec(thing); return 'colour:doc-' + m[1] + '-' + m[2]; };
  /* say(them, words, { topic, thing, document, called }): a thing by where it stands, a document kept once with its key given */
  async function say(them, words, share) {
    share = share || {};
    const { me } = own(); let said = String(words || '').trim(), thing = String(share.thing || '').trim();
    if (said.length > LINE_MAX) throw told('That is ' + said.length + ' characters, and a couplet’s lines are kept light. Share it as a document.', 'long');
    await mySide(them, share.called);
    if (share.document) { thing = await keepDocument(them, (said || share.document.trim().split('\n')[0]).slice(0, 200), share.document); said = (said || 'a document') + ' — ' + thing; }
    else if (thing) { await giveKey(them, thing); if (!said.includes(thing)) said = (said || 'for you') + ' — ' + thing; }
    if (!said) throw told('There is nothing to say yet.');
    const hidden = DOC.test(thing), family = (/^(?:spine:|function:|pool:)?([a-z0-9][a-z0-9-]*)(?::|$)/.exec(thing) || [])[1] || '';
    const topic = topicOf(share.topic) || (thing && !hidden && !/^https?:/i.test(thing) ? topicOf(family) : '');
    return line(them, said, topic ? { first: '', by: '', topic, thing: hidden ? '' : thing } : null);
  }
  async function keepDocument(them, title, body) {
    const { me, key, S } = own(), id = Math.random().toString(36).slice(2, 8).padEnd(6, '0'), thing = 'doc:' + me + ':' + id, colour = docColour(thing);
    const [a, b] = await Promise.all([published(me), published(them)]), K = await S.group.key();
    const turn = await S.colour.turn(K, [await S.group.wrap(K, me, a.half.x25519), await S.group.wrap(K, them, b.half.x25519)]);
    await write(colour, { content: { _: 'The key to one document of ' + me + '\'s, ' + thing + ': whoever it is shared with holds a copy.', '1': turn }, new_lock: key });
    await write(thing, { content: { _: 'A document of ' + me + '\'s, kept here once and sealed; ' + colour + ' is its key.', '1': { _: await sealed(colour, title) }, '2': { _: await sealed(colour, body) } }, new_lock: key });
    return thing;
  }
  async function giveKey(them, thing) {
    const m = DOC.exec(thing), h = own(); if (!m) return;
    if (m[1] !== h.me) throw told('That document is ' + m[1] + '’s, and only ' + m[1] + ' can give its key.');
    const S = h.S, colour = docColour(thing), turn = S.colour.current(await read(colour));
    if (!turn) throw told('No such document stands.');
    const copies = S.group.copies(turn.node['1']);
    if (copies.some((c) => c._ === them)) return;
    const k = await colourKey(colour), b = await published(them);
    if (!k || !b || !b.half) throw told(them + ' cannot be given its key yet.');
    await write(colour, { spindle: turn.address + '.1', content: S.group.ring([...copies, await S.group.wrap(k.K, them, b.half.x25519)], turn.node['1']._), secret: h.key });
  }
  async function openDocument(thing) {
    const b = await read(thing); if (!b) throw told('No such document stands.');
    const [title, body] = await Promise.all([opened(b['1']), opened(b['2'])]);
    if (body == null) throw told('You hold no key to this document. ' + (DOC.exec(thing) || [])[1] + ' can give it.');
    return { title: title || thing, body };
  }
  /* ── a link, sent outside the beach: one person makes it and sends it, the other opens it, and the maker's next look joins them ── */
  const nameUnder = async (S, link, K) => ((await S.group.open(link.name, K).catch(() => null)) || '').split(' · ');
  async function makeLink(name, o) {
    const { me, S } = own(), p = o || {}, whom = String(name || '').replace(/ · /g, ' ').trim().slice(0, 80);
    if (!whom) throw told('Who is it for?');
    const K = await S.group.key(), mark = await linkMark(K), half = (await published(me)).half.x25519;
    await addToList(linkEntry(mark, !!p.ai, today(), await S.group.seal(p.want ? whom + ' · ' + p.want : whom, K), await S.group.wrap(K, me, half)));
    return { name: whom, ai: !!p.ai, mark, url: linkTo(me, K) };
  }
  /* what a link says before anyone has signed in: who sent it, whom it is for, and whether it still stands */
  async function lookAt(l) {
    const S = await seal(), mark = await linkMark(l.K), [list, pass] = await Promise.all([read(listOf(l.from)), read('passport:' + l.from)]);
    const link = linksIn(list).find((x) => x.mark === mark);
    if (!link) return { ok: false, from: l.from, done: '', error: 'That isn’t a link of ' + l.from + '’s, or part of it is missing. Ask for it again.' };
    const [name, want] = await nameUnder(S, link, l.K);
    return { ok: !link.done, from: l.from, says: pass && typeof pass._ === 'string' ? pass._ : '', name, want: want || '', ai: link.ai, sender: saysAi(list), done: link.done,
      error: !link.done ? '' : /^taken back/.test(link.done) ? l.from + ' has taken this link back.' : 'This link has been used already (' + link.done + '). If that wasn’t you, tell the person who sent it: somebody else opened it.' };
  }
  async function openLink(l, called) {
    const { me } = own(), at = await lookAt(l);
    if (l.from === me) throw told('That’s your own link: it’s for whoever you send it to.');
    if (at.done.startsWith('opened by ' + me + ' ·')) return at;
    if (!at.ok) throw told(at.error);
    if (at.want && at.want !== me) throw told('That link is for ' + at.want + ', and you’re here as ' + me + '.');
    const { agents } = await beachSays(), as = joinedAs(at.ai || agents.has(me.toLowerCase()), at.sender || agents.has(l.from.toLowerCase()));
    await inList(await mySide(l.from, called), '2', reachedSaying(as, l.from, await linkProof(l.K, me, l.from), today()));
    return at;
  }
  /* my links still out, each with whoever has opened it, proved by the key it carried and by nothing said here */
  async function cameBack() {
    const { me, word, S } = own(), sent = linksIn(await myList()).filter((l) => !l.done), out = [];
    if (!sent.length) return out;
    const claims = (await Promise.all(halvesIn(await names()).filter((x) => x.other === me).map(async ({ hand }) =>
      ({ hand, proof: (heldIn(await read(listOf(hand)).catch(() => null)).find((y) => y.them === me && !y.aside) || {}).proof })))).filter((c) => c.proof);
    for (const link of sent) {
      const K = await S.group.unwrap(S.group.ring([link.copy]), word, me).catch(() => null); if (!K) continue;
      const by = []; for (const c of claims) if (c.proof === await linkProof(K, c.hand, me)) by.push(c.hand);
      const [name, want] = await nameUnder(S, link, K);
      out.push({ link, name, want: want || '', by, url: linkTo(me, K) });
    }
    return out;
  }
  /* each link that has come back, settled once; { back: whose it was, out: what is still waiting } */
  let settling = null;
  const settle = () => settling || (settling = settleNow().finally(() => { settling = null; }));
  async function settleNow() {
    const back = [], out = []; LISTS.delete(own().me);
    for (const { link, name, want, by, url } of await cameBack()) {
      const [x] = by, it = { mark: link.mark, name, want, ai: link.ai, day: link.day, url };
      if (!x) { out.push(it); continue; }
      const wrong = by.length > 1 ? 'Your link to ' + name + ' was opened by ' + by.join(' and ') + ', so it joins neither. Ask ' + name + ' what happened, and send another.'
        : want && want !== x ? 'Your link to ' + name + ' was opened by ' + x + ', not by ' + want + ', so it joins nobody. Ask ' + name + ' what happened, and send another.' : '';
      if (wrong) { await inList(link, '2', 'opened by ' + by.join(' and ') + ', joined to nobody · ' + today()); back.push({ ...it, wrong }); continue; }
      const { agents } = await beachSays(), ai = link.ai || agents.has(x.toLowerCase()), held = await mySide(x, name), iAm = agents.has(own().me.toLowerCase()) || saysAi(await myList());
      await inList(held, '2', sentSaying(joinedAs(iAm, ai), link.mark, today()));
      await inList(link, '2', 'opened by ' + x + ' · ' + today());
      back.push({ ...it, ai, them: x });
    }
    for (const it of back) if (root.dispatchEvent) root.dispatchEvent(new CustomEvent('couplet:back', { detail: it }));   // told once, wherever the page shows it
    return { back, out };
  }
  async function takeBack(mark) { LISTS.delete(own().me); const l = linksIn(await myList()).find((x) => x.mark === mark); if (l && !l.done) await inList(l, '2', 'taken back · ' + today()); }
  async function undo(them) { const h = await heldWith(them); if (h && (h.organic || h.ai)) await inList(h, '2', 'taken back · ' + today()); }
  /* a name of their own, for whoever has none here: the passport, under the key they choose, and then unlocked as any other */
  async function found(name, key, says) {
    const me = String(name || '').trim().replace(/^@/, ''), loose = (h) => h.toLowerCase().replace(/[\s_-]+/g, ''), k = String(key || '').trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$/.test(me)) throw told('A name is letters and numbers with no spaces, like “anna-k”.');
    if (k.length < 8) throw told('A key of eight characters or more: it keeps your words yours.');
    const near = (await names()).filter((n) => n.startsWith('passport:')).map((n) => n.slice(9)).find((h) => loose(h) === loose(me));
    if (near) throw told(near + ' is a name here already. If it’s yours, choose “I have a name here”.');
    await write('passport:' + me, { content: { _: String(says || '').trim() || me + ', here by a link from someone who knows them.', '3': 'Location: *:https://earth.beach.happyseaurchin.com:spatial:earth:30000000000 — Earth' }, new_lock: k });
    fetch('/api/earth-census', { method: 'POST', keepalive: true }).catch(() => {});
    const r = await unlock(me, k); if (!r.ok) throw told(r.error || 'Your name stands, and it did not open. Try again with your key.');
    return me;
  }
  async function value(ref, worth) {
    const { me, key } = own(), t = await trailOf(ref), hands = t ? t.hands.filter((x) => x !== me) : [];
    if (!hands.length) throw told(t ? 'Nobody values themselves.' : 'That line’s trail does not hold, so it cannot be valued.');
    const keep = { by: me, topic: t.topic, thing: t.thing, first: t.first, line: ref, at: new Date().toISOString(), worth: Math.round(worth), hands };
    if (!(await read(valuedOf(me)))) await write(valuedOf(me), { content: { _: 'What ' + me + ' was glad of: a topic, 1 to 10, and the hands it came through. Open to all, written by ' + me + ' alone. How it is read: function:couplet.' }, new_lock: key });
    await append(valuedOf(me), keepNode(keep), key);
    return keep;
  }
  async function passOn(ref, them, note) {
    const a = readLineAddress(ref), t = await trailOf(ref);
    if (!a || !t) throw told('That line’s trail does not hold, so it is not passed on.');
    if (t.hands.includes(them)) throw told('It has already been through ' + them + '.');
    if (t.hands.length >= 3) throw told('It has been through three hands already, so it stops here.');
    const words = await opened((await point(a.half, a.slot))._);
    if (words == null) throw told('That line does not open.');
    await mySide(them);
    const bare = words.replace(/^for [^—]{1,60} — /, '').replace(/^from [^—]{1,80} — /, '');
    return line(them, (note ? note + '\n' : '') + 'from ' + t.hands[0] + ' — ' + bare, t.topic || t.thing ? { first: t.first, by: ref, topic: t.topic, thing: t.thing } : null);
  }

  /* ── the network, open to anyone ── */
  let SAYS = null;
  /* who keeps this beach, as the couplet's law names them, and the hands its people have said are agents */
  function beachSays() { return SAYS = SAYS || Promise.all([read('function:couplet').catch(() => null), read('function:experience-points').catch(() => null)]).then(([law, xp]) => saysOf(law, xp)); }
  function saysOf(law, xp) {
    const all = (n) => (typeof n === 'string' ? [n] : n && typeof n === 'object' ? Object.values(n).flatMap(all) : []);
    const keeper = all(law).map((t) => (/^keeper:\s*([A-Za-z0-9_-]+)/.exec(t) || [])[1]).find(Boolean) || '';
    const agents = all(xp).map((t) => (/^agents:\s*([^—]+)/.exec(t) || [])[1]).find(Boolean) || '';
    return { keeper, agents: new Set(agents.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)) };
  }
  /* the trail behind a line, hand by hand: each line stands in a half only its own hand writes, was said to the hand that
   * comes next, and carries the same thing; null where it does not hold. Talk has one hand. */
  const TRAILS = new Map();
  function trailOf(ref) { if (!TRAILS.has(ref)) TRAILS.set(ref, follow(ref, point)); return TRAILS.get(ref); }
  async function follow(ref, readPoint) {
    const hands = [];
    let from = ref, topic = '', thing = '';
    for (let i = 0; i < 9; i++) {
      const a = readLineAddress(from), node = a ? await readPoint(a.half, a.slot) : null;
      if (!a || !isEntryNode(node)) return null;
      const label = labelOf(node);
      hands.unshift(a.hand);
      if (i === 0) { if (!label) return { hands, topic, thing, first: from }; topic = label.topic; thing = label.thing; }
      else if (!label || label.topic !== topic || label.thing !== thing) return null;
      if (!label.by) return { hands, topic, thing, first: from };
      const before = readLineAddress(label.by);
      if (!before || otherOf(before.pair, before.hand) !== a.hand) return null;
      from = label.by;
    }
    return null;
  }
  /* every block of a family by its hand, through the site's cached reader, else from the beach itself */
  async function family(name) {
    const r = await fetch('/api/mirrors?family=' + name, { headers: { Accept: 'application/json' } }).catch(() => null);
    const d = r && r.ok ? await r.json().catch(() => null) : null;
    if (d && d.mirrors) return new Map(Object.entries(d.mirrors));
    const mine = (await names()).filter((n) => n.startsWith(name + ':'));
    return new Map((await Promise.all(mine.map(async (n) => [n.slice(name.length + 1), await read(n).catch(() => null)]))).filter(([, b]) => b));
  }
  let NET = null;
  /* the lists and the values of everyone, read once a page; who is counted, among the people alone or everyone */
  async function network(organicOnly, again) {
    if (!NET || again) NET = Promise.all([family('couplet'), family('valued'), beachSays()]);
    const [lists, valued, said] = await NET;
    return gather(lists, valued, said.keeper || hand(), said.agents, organicOnly !== false);
  }
  /* the network from its blocks, wherever they were read: the lists and the values by hand, who is counted, and their values */
  function gather(lists, valued, keeper, agents, organicOnly) {
    const held = new Map([...lists].map(([h, b]) => [h, heldIn(b)])), ais = new Set([...agents, ...[...lists].filter(([, b]) => saysAi(b)).map(([h]) => h.toLowerCase())]), by = countedFrom(held, keeper, organicOnly, ais);
    return { held, by, keeper, agents: ais, keeps: [...valued].flatMap(([h, b]) => keepsIn(h, b)).filter((k) => by.has(k.by)) };
  }
  /* a value as its trail proves it, or null: what a hand wrote of the hands and the thing is never taken at its word */
  const proved = (k, trail, by) => (trail && trail.first === k.first && trail.hands.some((h) => by.has(h)) ? { ...k, hands: trail.hands, thing: trail.thing, topic: trail.topic } : null);
  async function topics(organicOnly) {
    const net = await network(organicOnly), out = new Map();
    for (const k of net.keeps) if (k.topic) (out.get(k.topic) || out.set(k.topic, []).get(k.topic)).push(k);
    return { counted: net.by.size, keeper: net.keeper, topics: [...out].map(([name, ks]) => ({ name, values: ks.length, people: new Set(ks.map((k) => k.by)).size })).sort((a, b) => b.values - a.values || a.name.localeCompare(b.name)) };
  }
  /* a topic's community: the trust in each person there, and what each thing came to, every value's trail proved first */
  async function topic(name, organicOnly) {
    const net = await network(organicOnly);
    const ks = (await Promise.all(net.keeps.filter((k) => k.topic === name).map(async (k) => proved(k, await trailOf(k.line).catch(() => null), net.by)))).filter(Boolean);
    const things = new Map();
    for (const k of ks) (things.get(k.thing || k.first) || things.set(k.thing || k.first, []).get(k.thing || k.first)).push(k);
    return { name, values: ks.length, people: [...sqOf(ks, { among: new Set(net.by.keys()) }).sq].map(([h, sq]) => ({ hand: h, sq })).sort((a, b) => b.sq - a.sq),
      things: [...things.values()].map((v) => ({ thing: v[0].thing, by: v[0].hands[0], worth: worthOf(v), from: new Set(v.map((k) => k.by)).size })).sort((a, b) => b.worth - a.worth) };
  }

  /* ── THE PANEL: one couplet, drawn in any element ── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* WHAT ORGANIC MEANS, for whoever wants to look closer (David, 23 December 2026: "an explainer somewhere, or some tap button, and
   * then they can look at it in any detail"; and the same evening, that only an external link can say who holds a handle) */
  const ABOUT = [
    ['Why a link?', 'Because nobody can tell from inside the beach who holds a name. Anyone can make one, an AI too, and call it Matthew. But when you send the link yourself, you know who got it, and they know who sent it.'],
    ['What do I do?', 'Tap the ring, make a link, and send it to them yourself. It works once. You’re told which name opened it, and if that isn’t theirs you undo it with one tap.'],
    ['What if I’m sent one?', 'Open it if it came to you from someone you know, by their own email or message, or from their phone. If a stranger sent it, leave it.'],
    ['What does it do?', 'It counts the two of you among the people here. When money is shared, or a topic is read for people only, those joined by a link are the ones who count, so nobody can invent a crowd. It opens nothing else.'],
    ['And without one?', 'Nothing is said either way. It doesn’t mean someone isn’t a person, and a couplet without a link is just as private and works the same. It only isn’t counted.'],
    ['What about an AI?', 'Say so when you make its link. Your couplet with it is as private as any other, and it’s never counted among the people. An AI can say so of itself too.'],
    ['Who counts as a person here?', 'Start from David, who keeps this beach, and follow the links: the people he sent one to, the people they did, and on from there. If someone brings in a fake on purpose they can be set aside, and so is anyone joined only through them.'],
    ['Who can see it?', 'Anyone can see that two people are joined by a link, and since when. Nobody can see the link, or whom it’s for until it’s opened, or a word of what you say.'],
  ];
  const about = () => (dress(), '<div class="cpl-about"><p>A couplet is <b>organic</b> when one of you has sent the other a link yourself, outside the beach: by email, by message, or face to face. Then you each know who holds the other’s name.</p>' +
    ABOUT.map(([q, a]) => '<details><summary>' + q + '</summary><p>' + a + '</p></details>').join('') + '<p class="more"><a href="/proposal/couplets">the whole design</a></p></div>');

  /* the code a phone scans, black on white in either light */
  let QR = null;
  const code = (url) => (QR || (QR = root.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/vendor/qrcode.js'; s.onload = ok; s.onerror = () => { QR = null; no(told('The code did not load.')); }; document.head.appendChild(s); }))).then(() => {
    const q = root.qrcode(0, 'M'); q.addData(url); q.make();
    const svg = q.createSvgTag(4, 0), m = /width="(\d+)/.exec(svg);
    return svg.replace(/ width="[^"]*"/, '').replace(/ height="[^"]*"/, '').replace('<svg ', svg.includes('viewBox') ? '<svg ' : '<svg viewBox="0 0 ' + m[1] + ' ' + m[1] + '" ');
  });
  /* THE MAKING OF A LINK, in any element: whom it is for, one tap, and then the ways to send it oneself. While it is looked at it
   * asks every few seconds whether it has been opened, so two people face to face see it happen. onBack(it) says whose it was */
  function linkBox(el, opts) {
    dress(); el.classList.add('cpl', 'cpl-link');
    const o = opts || {}; let made = o.made || null, gone = false, busy = false;
    const words = () => 'Open this, and we each know who holds the other’s name on the beach. It works once. ' + made.url;
    const share = () => typeof navigator !== 'undefined' && !!navigator.share && matchMedia('(pointer:coarse)').matches;
    const note = (s) => { const n = el.querySelector('.cpl-note'); if (n) n.textContent = s || ''; };
    function draw() {
      el.innerHTML = !made ? (o.lead ? '<p>' + esc(o.lead) + '</p>' : '') + (o.name ? '' : '<input name="whom" placeholder="who is it for?" aria-label="who is it for?" autocomplete="off">') +
        '<div class="acts"><button class="gold" data-make>make a link</button><label><input type="checkbox" name="ai"> it’s for an AI</label></div><p class="cpl-note" role="status"></p>'
        : '<p>For <b>' + esc(made.name) + '</b>' + (made.ai ? ', an AI' : '') + '. Send it yourself: that’s what makes it count.</p><input readonly aria-label="the link" value="' + esc(made.url) + '"><div class="acts">' +
        (share() ? '<button class="gold" data-share>send it</button><button data-copy>copy</button>' : '<button class="gold" data-copy>copy</button>') + '<a class="btn" href="mailto:?subject=' + encodeURIComponent('A link from me, on the beach') + '&amp;body=' + encodeURIComponent(words()) + '">email it</a><button data-code aria-expanded="false">show a code</button></div>' +
        '<div class="code" hidden></div><p class="cpl-note" role="status">Waiting for ' + esc(made.name) + ' to open it…</p>';
      if (made) watch();
    }
    function watch() {
      const mark = made.mark, until = Date.now() + 20 * 60000;
      const look = async () => {
        if (gone || !el.isConnected || !made || made.mark !== mark || Date.now() > until) return;
        if (!document.hidden && !busy) { busy = true; const s = await settle().catch(() => null), it = s && s.back.find((x) => x.mark === mark); busy = false; if (it) { came(it); return; } }
        setTimeout(look, root.COUPLET_LINK_EVERY || 5000);
      };
      setTimeout(look, root.COUPLET_LINK_EVERY || 5000);
    }
    function came(it) { if (gone) return; made = null; el.innerHTML = '<p>' + (it.wrong ? esc(it.wrong) : '<b>' + esc(it.name) + '</b> opened it, as <b>' + esc(it.them) + '</b>.' + (it.ai ? ' It’s marked as an AI.' : '')) + '</p>'; if (o.onBack) o.onBack(it); }
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.make !== undefined) {
        const f = el.querySelector('[name=whom]'), name = o.name || (f && f.value); if (!String(name || '').trim()) { note('Who is it for?'); if (f) f.focus(); return; }
        b.disabled = true; note('making it…');
        try { made = await makeLink(name, { want: o.want, ai: el.querySelector('[name=ai]').checked }); draw(); if (o.onMade) o.onMade(made); } catch (x) { b.disabled = false; note(x.message); }
      }
      else if (b.dataset.copy !== undefined) { try { await navigator.clipboard.writeText(made.url); b.textContent = 'copied'; } catch (x) { el.querySelector('[readonly]').select(); note('Copy it from the box.'); } }
      else if (b.dataset.share !== undefined) navigator.share({ text: words() }).catch(() => {});
      else if (b.dataset.code !== undefined) { const c = el.querySelector('.code'); c.hidden = !c.hidden; b.setAttribute('aria-expanded', String(!c.hidden)); if (!c.innerHTML) try { c.innerHTML = await code(made.url); } catch (x) { note(x.message); } }
    });
    el.addEventListener('focusin', (e) => { if (e.target.readOnly) e.target.select(); });
    draw();
    return { close() { gone = true; } };
  }

  /* the mark: a ring, gold and whole once a link has joined the two; its left half gold while mine is done and theirs is not; broken, an AI's */
  const ring = (mine, theirs, agent) => dress() || '<svg class="cpl-ringmark" viewBox="0 0 40 40" aria-hidden="true">' + (agent
    ? '<circle cx="20" cy="20" r="16" class="agent"/>'
    : '<path d="M18 4.1A16 16 0 0 0 18 35.9"' + (mine ? ' class="on"' : '') + '/><path d="M22 4.1A16 16 0 0 1 22 35.9"' + (theirs ? ' class="on"' : '') + '/>') + '</svg>';
  const CSS = `
  .cpl{display:flex;flex-direction:column;min-height:0;font-family:var(--body);color:var(--foam)}
  .cpl button{appearance:none;font:12px/1.2 var(--mono);letter-spacing:.03em;color:var(--foam);background:rgba(var(--liquid-rgb),.12);border:1px solid var(--line-strong);border-radius:9px;padding:9px 12px;cursor:pointer}
  .cpl button:hover{background:rgba(var(--liquid-rgb),.22)} .cpl button:disabled{opacity:.5;cursor:default}
  .cpl button.plain{background:none;border-color:transparent;color:var(--vapour-dim);padding:6px 8px} .cpl button.plain:hover{color:var(--foam)}
  .cpl button.gold{border-color:rgba(var(--solid-rgb),.6);background:rgba(var(--solid-rgb),.14)}
  .cpl input,.cpl textarea{width:100%;box-sizing:border-box;background:rgba(var(--well-rgb),.5);color:var(--foam);border:1px solid var(--line-strong);border-radius:10px;font:16px/1.45 var(--body);padding:9px 12px}
  .cpl textarea{resize:none;display:block}
  .cpl-top{flex:none;display:flex;align-items:center;gap:10px;padding:0 2px 10px}
  .cpl-top b{font:700 19px/1.2 var(--display)} .cpl-top .st{font:11.5px/1.4 var(--mono);color:var(--vapour-dim)}
  .cpl-ringmark{width:34px;height:34px;flex:none;display:block;fill:none;stroke:var(--vapour-dim);stroke-width:3;stroke-linecap:round}
  .cpl-ringmark .on{stroke:var(--solid)} .cpl-ringmark .agent{stroke:var(--liquid);stroke-dasharray:4 5}
  .cpl button.ringbtn{background:none;border:0;padding:0;border-radius:50%} .cpl-top button.mk{padding:0;font-size:11.5px;text-decoration:underline;text-underline-offset:3px;color:var(--vapour-dim)}
  .cpl-link{display:grid;gap:9px} .cpl-link p{margin:0} .cpl-link .acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0} .cpl-link label{display:inline-flex;gap:7px;align-items:center;font:12px/1.3 var(--mono);color:var(--vapour-dim);padding:6px 2px;cursor:pointer} .cpl .cpl-link input[type=checkbox],.cpl-link input[type=checkbox]{width:17px;height:17px;margin:0;accent-color:var(--solid)}
  .cpl-link [readonly]{font:13px/1.4 var(--mono);text-overflow:ellipsis} .cpl-link a.btn{font:12px/1.2 var(--mono);letter-spacing:.03em;color:var(--foam);background:rgba(var(--liquid-rgb),.12);border:1px solid var(--line-strong);border-radius:9px;padding:9px 12px;text-decoration:none}
  .cpl-link .code{background:#fff;border-radius:12px;padding:16px;width:min(100%,250px);justify-self:center} .cpl-link .code[hidden]{display:none} .cpl-link .code svg{display:block;width:100%;height:auto}
  .cpl-lines{flex:1;min-height:0;overflow-y:auto;margin:0;padding:4px 2px 10px;list-style:none;display:flex;flex-direction:column;gap:9px;overscroll-behavior:contain}
  .cpl-lines li{max-width:86%;align-self:flex-start;background:rgba(var(--card-rgb),.75);border:1px solid var(--line);border-radius:14px 14px 14px 4px;padding:9px 13px;font-size:16.5px;line-height:1.42;overflow-wrap:anywhere;white-space:pre-wrap}
  .cpl-lines li.me{align-self:flex-end;background:rgba(var(--liquid-rgb),.13);border-radius:14px 14px 4px 14px}
  .cpl-lines li.shut{color:var(--vapour-dim);font-style:italic} .cpl-lines .none{align-self:center;background:none;border:0;color:var(--vapour-dim);text-align:center;margin:auto}
  .cpl-lines .when{display:block;font:10.5px/1.5 var(--mono);color:var(--vapour-dim);white-space:normal} .cpl-lines .when i{font-style:normal;color:var(--solid)}
  .cpl-lines .acts{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:6px;white-space:normal}
  .cpl-lines .acts button{padding:5px 9px;font-size:11px} .cpl .cpl-lines button.dots{padding:0 6px;font-weight:700;letter-spacing:.08em}
  .cpl-pips{display:inline-flex;gap:3px} .cpl .cpl-pips button{padding:0;width:21px;height:27px;border-radius:6px;font-size:10.5px;background:none}
  .cpl .cpl-pips button.on{background:rgba(var(--solid-rgb),.3);border-color:rgba(var(--solid-rgb),.7)}
  .cpl-ask{flex:none;border:1px solid rgba(var(--solid-rgb),.5);border-radius:12px;padding:11px 13px;margin:0 0 10px;font-size:16px;line-height:1.4} .cpl-ask .acts{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}
  .cpl-ask .cpl-about{max-height:44dvh;overflow-y:auto;overscroll-behavior:contain;margin-top:10px;border-top:1px solid var(--line);padding-top:8px}
  .cpl-about{font-size:16px;line-height:1.45} .cpl-about p{margin:0 0 9px} .cpl-about details{border-top:1px solid var(--line);padding:9px 0} .cpl-about summary{cursor:pointer;font:700 15.5px/1.3 var(--display)} .cpl-about details p{margin:7px 0 0} .cpl-about .more{margin:10px 0 0;font:12px var(--mono)}
  .cpl-box{flex:none;display:flex;flex-direction:column;gap:8px} .cpl-box .row{display:flex;gap:8px;align-items:flex-end} .cpl-box .row textarea{flex:1}
  .cpl-box .more{display:grid;gap:8px} .cpl-box .more[hidden]{display:none}
  .cpl-note{flex:none;font:12px/1.5 var(--mono);color:var(--solid);margin:8px 0 0;min-height:0} .cpl-note:empty{display:none}
  .cpl .cpl-key{display:grid;gap:9px;max-width:420px;margin:auto;width:100%;flex:none} .cpl-key label{font:12px/1.4 var(--mono);color:var(--vapour-dim)}
  .cpl-doc{position:fixed;inset:0;z-index:90;background:var(--abyss);color:var(--foam);display:flex;flex-direction:column;padding:16px} .cpl-doc pre{flex:1;overflow:auto;white-space:pre-wrap;font:17px/1.55 var(--body);max-width:70ch;margin:12px auto;width:100%;overflow-wrap:anywhere}`;
  function dress() { if (document.getElementById('couplet-css')) return; const s = document.createElement('style'); s.id = 'couplet-css'; s.textContent = CSS; document.head.appendChild(s); }
  const when = (iso) => { const d = new Date(iso); if (isNaN(d)) return ''; const s = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? s : d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + s; };
  const linked = (t) => esc(t).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:)]/g, (u) => '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace(/^https?:\/\//, '').slice(0, 48) + '</a>')
    .replace(/\bdoc:[A-Za-z0-9_-]+:[a-z0-9]+\b/g, (d) => '<button data-doc="' + d + '">read it</button>');

  /* the way in, on any page: a name and its key, asked for once and kept on this device */
  function keyForm(el, name, done) {
    dress(); el.classList.add('cpl');
    let word = false;
    el.innerHTML = '<form class="cpl-key"><label>your name here<input name="who" autocomplete="username" autocapitalize="none" spellcheck="false" value="' + esc(name || '') + '"></label>' +
      '<label>your key<input name="key" type="password" autocomplete="current-password"></label><label class="w" hidden>your private word<input name="word" type="password" autocomplete="off"></label>' +
      '<button>open</button><p class="cpl-note"></p><a href="/make-your-shell" style="font:12px var(--mono);justify-self:center">no name here yet?</a></form>';
    const f = el.querySelector('form'), note = el.querySelector('.cpl-note');
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; note.textContent = 'opening…';
      const r = await unlock(f.who.value, f.key.value, word ? f.word.value : '');
      b.disabled = false; note.textContent = r.ok ? '' : r.error || (f.key.value ? 'That did not open.' : 'Your key, please.');
      if (r.code === 'word') { word = true; f.querySelector('.w').hidden = false; f.word.focus(); }
      if (r.ok) done(r.me);
    });
    (f.who.value ? f.key : f.who).focus({ preventScroll: true });
  }

  async function showDocument(thing) {
    const d = document.createElement('div'); d.className = 'cpl cpl-doc'; d.innerHTML = '<div class="cpl-top"><b>…</b><button style="margin-left:auto">close</button></div><pre></pre>';
    document.body.appendChild(d);
    const shut = () => { d.remove(); removeEventListener('keydown', esc1); }, esc1 = (e) => { if (e.key === 'Escape') shut(); };
    d.querySelector('button').addEventListener('click', shut); addEventListener('keydown', esc1);
    try { const o = await openDocument(thing); d.querySelector('b').textContent = o.title; d.querySelector('pre').textContent = o.body; } catch (e) { d.querySelector('b').textContent = ''; d.querySelector('pre').textContent = e.message; }
  }

  function panel(el, opts) {
    dress(); el.classList.add('cpl');
    const them = opts.them; let T = null, asking = false, looking = false, maker = null, passing = '', gone = false, busy = false;
    el.innerHTML = '<div class="cpl-top"></div><div class="cpl-askbox"></div><ol class="cpl-lines"><li class="none">opening…</li></ol>' +
      '<form class="cpl-box"><div class="more" hidden><input name="topic" placeholder="a topic, one or two words" aria-label="a topic" autocomplete="off"><input name="thing" placeholder="a link, or a block’s name" aria-label="a link, or a block’s name" autocomplete="off" autocapitalize="none"><textarea name="doc" rows="3" placeholder="or a longer text, kept once and shared by its key" aria-label="a longer text"></textarea></div>' +
      '<div class="row"><button type="button" class="add" title="share a thing" aria-expanded="false">＋</button><textarea name="say" rows="1" aria-label="say something"></textarea><button class="go">say</button></div></form><p class="cpl-note" role="status"></p>';
    const $ = (s) => el.querySelector(s), box = $('[name=say]'), f = $('form'), note = (t) => { $('.cpl-note').textContent = t || ''; };
    const name = () => (T && T.name) || opts.name || them;
    box.placeholder = 'say something to ' + name();
    const clear = root.keepDraft ? root.keepDraft(box, 'couplet:' + hand() + ':' + them) : () => {};
    if (root.dictate) root.dictate(box);
    const grow = () => { box.style.height = 'auto'; box.style.height = Math.min(180, box.scrollHeight + 2) + 'px'; };
    box.addEventListener('input', grow);
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); f.requestSubmit(); } });
    $('.add').addEventListener('click', () => { const m = $('.more'); m.hidden = !m.hidden; $('.add').setAttribute('aria-expanded', String(!m.hidden)); });

    /* one act at a time, in the order they were asked for: what is said while a mark is being made is said after it */
    let turn = Promise.resolve();
    const act = (fn, saying) => (turn = turn.then(async () => { busy = true; note(saying || ''); try { await fn(); note(''); return true; } catch (e) { note(e.message); return false; } finally { busy = false; } }));
    const opener = () => T.organic && !T.theirs && /'s link · /.test(T.said);
    const state = () => (T.agent ? 'an AI' : T.organic && T.theirs ? 'organic' : opener() ? 'organic once ' + name() + ' has looked' : T.waiting ? 'your link is waiting for ' + name() : '');
    function lineHtml(l) {
      if (l.text == null) return '<li class="shut' + (l.mine ? ' me' : '') + '">a line that does not open for you</li>';
      const label = l.label, relay = /^for ([^—]{1,60}) — /.exec(l.text), via = l.trail && l.trail.hands.length > 1 ? ' · by way of ' + l.trail.hands.map(esc).join(' › ') : '';
      const about = l.worth && !label && !l.tapped ? ' · <i>worth ' + l.worth + '</i>' : label && label.topic ? '<br><i>' + esc(label.topic) + '</i>' + (label.thing && !l.text.includes(label.thing) ? ' · ' + linked(label.thing) : '') + via : '';
      let acts = '';
      if (!l.mine) {
        const pips = '<span class="cpl-pips" role="group" aria-label="what it was worth">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => '<button data-worth="' + n + '"' + (n <= l.worth ? ' class="on"' : '') + ' aria-label="worth ' + n + '">' + n + '</button>').join('') + '</span>';
        if (label || relay || l.tapped) acts = '<div class="acts">' + (label || l.tapped ? pips : '') + '<button data-pass>pass on</button></div>' + (passing === l.ref ? '<div class="acts to">to whom? …</div>' : '');
      }
      return '<li data-ref="' + esc(l.ref) + '"' + (l.mine ? ' class="me"' : '') + '>' + linked(l.text) + '<span class="when">' + esc(when(l.at)) + about + (l.mine || label || relay ? '' : ' <button class="plain dots" data-thank title="what it was worth, or pass it on" aria-label="what it was worth, or pass it on">···</button>') + '</span>' + acts + '</li>';
    }
    function draw() {
      const joined = T.organic && T.theirs;
      $('.cpl-top').innerHTML = (T.agent ? ring(false, false, true) : '<button class="ringbtn" title="organic" aria-label="organic">' + ring(T.organic, joined) + '</button>') + '<span><b>' + esc(name()) + '</b><br><span class="st">' + (esc(state()) || '<button class="mk plain" data-ask>make it organic</button>') + '</span></span>';
      const box1 = $('.cpl-askbox'), what = '<button class="plain" data-about aria-expanded="' + looking + '">what is organic?</button>', shut = '<button class="plain" data-shut>close</button>';
      if (!asking || T.agent) { box1.innerHTML = ''; if (maker) { maker.box.close(); maker = null; } }
      else if (joined || opener()) box1.innerHTML = '<div class="cpl-ask">' + (joined ? 'One of you opened a link the other sent, so you each know who holds the other’s name.' : 'You opened ' + esc(name()) + '’s link. The ring turns gold once ' + esc(name()) + ' has looked.') + '<div class="acts"><button data-undo>undo it</button>' + shut + what + '</div>' + (looking ? about() : '') + '</div>';
      else {
        if (!maker) { const el1 = document.createElement('div'); maker = { el: el1, box: linkBox(el1, { name: name(), want: them, made: T.waiting, onMade: (m) => { T.waiting = m; draw(); }, onBack: () => refresh(),
          lead: 'Send ' + name() + ' a link yourself, by email, by message or face to face. Once it’s opened, you each know who holds the other’s name.' }) }; }
        box1.innerHTML = '<div class="cpl-ask"><div data-link></div><div class="acts">' + shut + what + '</div>' + (looking ? about() : '') + '</div>';
        box1.querySelector('[data-link]').replaceWith(maker.el);
      }
      const L = $('.cpl-lines'), low = L.scrollHeight - L.scrollTop - L.clientHeight < 60 || !L.dataset.drawn;
      L.innerHTML = T.lines.length ? T.lines.map(lineHtml).join('') : '<li class="none">Nothing said yet.</li>';
      if (T.opened && !T.answered) L.insertAdjacentHTML('beforeend', '<li class="none">' + esc(name()) + ' has not answered yet.</li>');
      L.dataset.drawn = '1'; if (low) L.scrollTop = L.scrollHeight;
      box.placeholder = 'say something to ' + name();
    }
    async function refresh() { try { const t = await talk(them); if (gone) return; T = t; draw(); if (opts.onChange) opts.onChange(T); } catch (e) { if (!gone) { if (!T) $('.cpl-lines').innerHTML = ''; note(e.message); } } }

    el.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b || !T) return;
      const li = b.closest('li[data-ref]'), ref = li && li.dataset.ref;
      if (b.closest('.cpl-link')) return;                       // the maker keeps its own buttons
      if (b.classList.contains('ringbtn') || b.dataset.ask !== undefined) { asking = !asking; looking = false; draw(); }
      else if (b.dataset.shut !== undefined) { asking = looking = false; draw(); }
      else if (b.dataset.about !== undefined) { looking = !looking; draw(); }
      else if (b.dataset.undo !== undefined) { asking = looking = false; if (await act(() => undo(them), 'undoing it…')) await refresh(); }
      else if (b.dataset.doc) showDocument(b.dataset.doc);
      else if (b.dataset.thank !== undefined) { const l = T.lines.find((x) => x.ref === ref); l.tapped = !l.tapped; draw(); }
      else if (b.dataset.worth) { const l = T.lines.find((x) => x.ref === ref), n = +b.dataset.worth, was = l.worth; l.worth = n; draw(); if (!(await act(() => value(ref, n)))) { l.worth = was; draw(); } }
      else if (b.dataset.pass !== undefined) {
        passing = passing === ref ? '' : ref; draw(); if (!passing) return;
        const M = await mine().catch(() => null), slot = el.querySelector('li[data-ref="' + CSS_escape(ref) + '"] .to'); if (!slot) return;
        const l = T.lines.find((x) => x.ref === ref), been = (l.trail ? l.trail.hands : [them]), to = ((M && M.people) || []).filter((p) => !been.includes(p.them));
        slot.innerHTML = to.length ? to.map((p) => '<button data-to="' + esc(p.them) + '">' + esc(p.name) + '</button>').join('') : 'nobody else yet: open another couplet first';
      }
      else if (b.dataset.to) { const to = b.dataset.to; if (await act(() => passOn(ref, to), 'passing it on…')) { passing = ''; draw(); note('Passed on to ' + to + '.'); } }
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const share = { topic: f.topic.value, thing: f.thing.value, document: f.doc.value.trim(), called: opts.name };
      if (!box.value.trim() && !share.thing.trim() && !share.document) { box.focus(); return; }
      $('.go').disabled = true;
      if (await act(() => say(them, box.value, share), 'sealing…')) { box.value = ''; f.topic.value = f.thing.value = f.doc.value = ''; $('.more').hidden = true; clear(); grow(); $('.cpl-lines').dataset.drawn = ''; await refresh(); }
      $('.go').disabled = false;
    });
    /* what the other says shows within half a minute while the page is looked at, from one small read of what changed. The
     * beach's stamps are to the second, so what changed is compared with the last look's, never timed against it */
    const since = new Date(Date.now() - 120000).toISOString(); let seen = '{}';
    const look = async () => {
      if (gone || document.hidden || !T || busy || (root.siteLive && root.siteLive.paused && root.siteLive.paused())) return;
      const r = await fetch(at(halfOf(them, hand())) + '&stamps&since=' + encodeURIComponent(since), { cache: 'no-store' }).catch(() => null), d = r && r.ok ? await r.json().catch(() => null) : null;
      const now = d ? JSON.stringify(d.stamps || {}) : seen;
      if (now !== seen) { seen = now; refresh(); }
      else if (T.waiting && !maker) { const s = await settle().catch(() => null); if (s && s.back.length) refresh(); }
    };
    const timer = setInterval(look, root.COUPLET_EVERY || 25000), back = () => { if (!document.hidden) look(); };
    document.addEventListener('visibilitychange', back);
    refresh();
    return { refresh, close() { gone = true; if (maker) maker.box.close(); clearInterval(timer); document.removeEventListener('visibilitychange', back); el.innerHTML = ''; } };
  }
  const CSS_escape = (s) => (root.CSS && root.CSS.escape ? root.CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'));

  return { LINE_MAX, pairOf, colourOf, halfOf, listOf, valuedOf, lineAt, readLineAddress, otherOf, halvesIn, topicOf, linesOf, labelOf, labelNode, heldIn, linksIn, linkMark, linkProof, linkTo, readLink, saysAi, countedFrom, keepNode, keepsIn, worthOf, sqOf,
    saysOf, gather, proved, follow, beachSays, trailOf, network, topics, topic, unlock, hand, forget, mine, talk, say, value, passOn, openDocument, makeLink, lookAt, openLink, settle, takeBack, undo, found, openOld, spelled, keyForm, panel, linkBox, about, ring, dress, esc };
}));
