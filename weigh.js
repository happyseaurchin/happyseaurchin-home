/**
 * weigh.js — the weightings, worked (spine:shore 1.1112; spine:experience-points): a family's four columns at any
 * moment, a sum shared by them, and a ledger run, every sum shared as its family's columns stood when it landed.
 *
 * It reads only the blocks handed to it, and fetches and writes nothing, so the XP reader (/api/xp) runs it on the
 * beach's own blocks and the lab (/weightings) on invented ones: the same blocks always give the same answer. Loaded
 * as a plain <script> it is window.weigh; imported or required, it is the same object.
 *
 *   prepare(blocks, beatOf?)         what does not move with the moment: the law, the acts in time order, who brought whom
 *       blocks: { family, law, economy, fam: { mirrors, born }, room, strings: { mirrors }, threads: { mirrors } },
 *       as the reader reads them (mirrors.js's mirrorsOf for the family, the String and the threads); and { values, couplet },
 *       what the people counted said things were worth, their trails proved (couplet.js), with that module itself to read them
 *   xpAt(prep, at)                   the four columns at a moment, as /api/xp answers them
 *   shareOut(xp, credits, payer?)    N credits in whole numbers, as a ticket machine writes them at the moment of payment
 *   partsOf(xp, amount)              a sum shared exactly, nothing rounded, as the weightings read it
 *   ledgerLines(block)               a ledger's IN and PAID lines, wherever the beach's appends put them, oldest first
 *   undoes(lines)                    each line that gives a payment back, to the sale it undoes
 *   runLedger(lines, preps, opts?)   every sum in, shared as its family stood when it landed, less what was paid
 *
 * Experience points are human time, counted in active beats (the clock's pscale 0, eighty-one a day) in which a person
 * did something on the beach that can be checked (spine:experience-points 1.1). One line a beat makes four pots, each a
 * different reading of the same lines (1.11): the players' pot counts each person's own beats; the bringers' pot gives
 * each beat to whoever brought that person, divided equally along the chain back (1.111, David's CHAIN); the makers' pot
 * gives each beat to the makers the family's own law names, equally (1.1111, David's GO); the beach's pot gives each beat
 * to the beach, as the law names it. A beat nobody can be named for in a pot goes to the commons (1.1114). Agents count
 * nothing (1.15). What a thing was worth to the people it reached (function:couplet; 23 December 2026) moves the same pots
 * and mints nothing: a value is an act, one beat; the hands it came by brought whoever valued it; the makers' part is shared
 * between them by SQ, read from what they gave each other alone (David's WITHIN, spine:value-weightings 1.118), equal while
 * they have said nothing; and money for anything goes to each thing by its time and its past value, the mean of its ratings
 * (1.13), a thing nobody has rated standing at the average of those that are. The law's support line says how a sum is shared among the four: 'weights: a b c d' for the players,
 * the bringers, the makers and the beach (where it says nothing, the beach's own default, function:financial-engine 7,
 * as the caller hands it in, else equal); and 'the players: <holder>' sends the players' part
 * to whom it names, a game's tournament pot, instead of to each player by beats (David at experience-points 1.8: 'money
 * distribution to players is through tournaments').
 */
(function (root, make) {
  if (typeof module === 'object' && module && module.exports) module.exports = make();
  else root.weigh = make();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SITE = 'https://happyseaurchin.com';
  const COMMONS = 'commons';
  const POTS = ['players', 'bringers', 'makers', 'beach'];
  const zero = () => ({ players: 0, bringers: 0, makers: 0, beach: 0 });

  /* ── a block, walked as pscale: digits 1-9 by key, the digit 0 by '_' when it holds a subtree ── */
  const textOf = (n) => (typeof n === 'string' ? n.trim() : n && typeof n === 'object' && typeof n._ === 'string' ? n._.trim() : '');
  function linesOf(n, path = '', out = []) {
    const t = path ? textOf(n) : '';                     // the root's own line is the mirror's header, never a reading
    if (t) out.push({ path, text: t });
    if (n && typeof n === 'object') {
      for (const k of Object.keys(n)) {
        if (/^[1-9]$/.test(k)) linesOf(n[k], path + k, out);
        else if (k === '_' && n._ && typeof n._ === 'object') linesOf(n._, path + '0', out);
      }
    }
    return out;
  }
  function nodeAt(b, digits) {
    let n = b;
    for (const c of digits) { if (!n || typeof n !== 'object') return null; n = n[c === '0' ? '_' : c]; }
    return n;
  }
  /* an accumulator's entries ({_, 1: who, 3: stamp}) wherever the ladder has wrapped them */
  function entriesOf(n, out = []) {
    if (!n || typeof n !== 'object') return out;
    for (const k of Object.keys(n)) {
      const v = n[k];
      if (!v || typeof v !== 'object') continue;
      if (/^[1-9]$/.test(k) && typeof v._ === 'string' && typeof v['1'] === 'string') out.push(v);
      if (/^[1-9]$/.test(k) || k === '_') entriesOf(v, out);
    }
    return out;
  }
  const counted = (t) => t && !/^WITHDRAWN\b/i.test(t);   // a NOT YET is an answer too; a withdrawn line is not
  const handleOf = (who) => { const m = /^\s*([A-Za-z0-9_.-]{2,64})\b/.exec(String(who || '')); return m && !/^anon$/i.test(m[1]) ? m[1] : ''; };

  /* ── the law: where the room is, which threads are its own, and the support line's conditions ── */
  function lawOf(law, family, beachWeights) {
    const lines = linesOf(law || {});
    const room = (lines.find((l) => l.path === '3' && /pool:([a-z0-9-]+)/i.test(l.text)) || {}).text;
    const threads = new Set();
    for (const l of lines) if (l.path[0] === '5') for (const m of l.text.matchAll(/^thread:(\d+)\b/gi)) threads.add(m[1]);
    const page = ((lines.find((l) => /^page:\s*(https?:\/\/\S+)/i.test(l.text)) || {}).text || '').replace(/^page:\s*/i, '').split(/\s/)[0];
    // the support line (any digit, its conditions beneath it): 'SUPPORT — …', then 'makers: a, b', 'the beach: c',
    // 'the players: <holder>', 'weights: 1 1 1 1'
    const support = lines.find((l) => /^SUPPORT\b/.test(l.text));
    const under = support ? lines.filter((l) => l.path.startsWith(support.path) && l.path !== support.path) : [];
    const listAfter = (re) => {
      const l = under.find((x) => re.test(x.text)) || lines.find((x) => re.test(x.text));
      if (!l) return [];
      return l.text.replace(re, '').split(/\s[—–-]\s/)[0].split(/[,;]|\band\b/).map((s) => handleOf(s)).filter(Boolean);
    };
    const w = under.map((x) => /^weights:\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(x.text)).find(Boolean);
    // the supporter's own share, to take part and gift with (David, 25 Nov 2026: 'giving people credits to take part in
    // the experience'): 'the supporter: 50%' or 'the supporter: 0.5'; none, or 0, sends every credit to the four columns
    const s = under.map((x) => /^the supporter:\s*([\d.]+)\s*(%)?/i.exec(x.text)).find(Boolean);
    const supporter = s ? Math.min(1, Math.max(0, Number(s[1]) / (s[2] ? 100 : Number(s[1]) > 1 ? 100 : 1))) : 0;
    return {
      room: room ? /pool:([a-z0-9-]+)/i.exec(room)[1] : family,
      threads: [...threads],
      page,
      support: support ? support.path : null,
      makers: listAfter(/^makers:\s*/i),
      beach: listAfter(/^the beach:\s*/i),
      players: listAfter(/^the players:\s*/i),
      // a law that names no weights takes the beach's default (financial-engine 1.13), where the caller read it
      weights: w ? w.slice(1, 5).map(Number) : Array.isArray(beachWeights) && beachWeights.length === 4 ? beachWeights.map(Number) : [1, 1, 1, 1],
      supporter: Number.isFinite(supporter) ? supporter : 0,
    };
  }

  /* ── agents count nothing (1.15): the handles named on an 'agents:' line in the economy's own law
   * (function:experience-points 2.11), and on one in the family's own law, never guessed from a passport's words, which
   * misread both ways (a person who mentions their Claude, an agent that calls itself a helper: pool:experience-points 7) ── */
  function agentsNamed(...laws) {
    const out = new Set();
    for (const b of laws) for (const l of linesOf(b || {})) {
      const m = /^agents:\s*(.*)$/i.exec(l.text);
      if (!m) continue;
      for (const part of m[1].split(/\s[—–-]\s/)[0].split(/[,;]|\band\b/)) { const h = handleOf(part); if (h) out.add(h); }
    }
    return out;
  }

  /* ── a value about this family: said under its name, or of a thing that is its own block or page ── */
  const pathOf = (u) => { try { const x = new URL(u, SITE); return x.pathname.replace(/\.html$/, '').replace(/(.)\/+$/, '$1').toLowerCase(); } catch (e) { return ''; } };
  function pagesOf(family, page) {
    const pages = new Set(['/' + family, '/proposal/' + family]);
    if (page) { try { pages.add(new URL(page).pathname.replace(/\.html$/, '').toLowerCase()); } catch (e) { /* a page line with no address */ } }
    return pages;
  }
  function isThing(thing, family, pages) {
    if (/^https?:\/\//i.test(thing)) return thing.toLowerCase().startsWith(SITE + '/') && pages.has(pathOf(thing));
    const m = /^(?:spine:|function:|pool:)?([a-z0-9][a-z0-9-]*)(?::|$)/.exec(thing || '');
    return !!m && m[1] === family;
  }
  function aboutOf(family, law) { const pages = pagesOf(family, lawOf(law, family).page); return (v) => v.topic === family || isThing(v.thing, family, pages); }

  /* ── who brought whom to this family: the String, a share of its page and who answered it; and the couplets, the hands
   * the thing itself came by, each by the one before, and never a maker to what they made. The earliest a person was brought
   * is the one that counts. WHOEVER CAME BY A CARD PASSES THAT CARD ON (function:string 1.5; the second cut of any page in
   * parts, pass-on.js), so a share of a card is a share of the page it leads to, however many hands back that is: until 29
   * December 2026 only the first hand was read, and nobody after it counted as having brought anybody ── */
  function leadsOf(strings) {
    const at = {};                                       // a share's address on the clock, its digits → what it shares
    for (const b of Object.values(strings)) for (const l of linesOf(b)) { const m = /^SHARE\s+(\S+)/i.exec(l.text); if (m) at[l.path] = m[1]; }
    return (url) => {
      const seen = new Set();
      for (let u = url; ;) {
        const p = pathOf(u), c = /^\/string\/(\d{10})\.(\d{1,4})$/.exec(p), k = c ? c[1] + c[2] : '';
        if (!c) return p;
        if (seen.has(k) || !at[k]) return '';            // a card that was taken back, or that leads to itself, leads nowhere
        seen.add(k); u = at[k];
      }
    };
  }
  function bringersOf(strings, pages, values, makers) {
    const shares = [], leads = leadsOf(strings);         // { who, path }
    for (const [h, b] of Object.entries(strings)) {
      for (const l of linesOf(b)) {
        const m = /^SHARE\s+(\S+)/i.exec(l.text);
        if (m && pages.has(leads(m[1]))) shares.push({ who: h, path: l.path });
      }
    }
    const came = [];                                      // { h, by, t }: who, by whom, and when on the clock
    for (const s of shares) {
      for (const [o, b] of Object.entries(strings)) {
        const a = o === s.who ? '' : textOf(nodeAt(b, s.path));
        if (a && !/^(WITHDRAWN|SHARE)\b/i.test(a)) came.push({ h: o, by: s.who, t: s.path });
      }
    }
    const made = new Set((makers || []).map((m) => m.toLowerCase()));
    for (const v of values || []) if (v.whole) v.hands.concat(v.by).forEach((h, i, chain) => { if (i && h !== chain[i - 1] && !made.has(h.toLowerCase())) came.push({ h, by: chain[i - 1], t: v.beat }); });
    const firstBy = {};                                   // person → whoever brought them first
    for (const c of came.sort((a, b) => a.t.localeCompare(b.t))) if (!firstBy[c.h]) firstBy[c.h] = c.by;
    return { shares: shares.length, firstBy };
  }
  function chainOf(h, firstBy, agents) {
    const chain = [], seen = new Set([h]);
    let at = firstBy[h];
    while (at && !seen.has(at) && chain.length < 9) { seen.add(at); if (!agents.has(at)) chain.push(at); at = firstBy[at]; }
    return chain;
  }

  /* ── the sundial's beat, pscale-beach lib/temporal.js momentToAddress (itself bsp-mcp src/temporal.ts): re-ported,
   * never forked; the reader hands in api/news.js's own port, the lab uses this one ── */
  function beatOfMoment(when) {
    const y = when.getUTCFullYear(), month = when.getUTCMonth(), dom = when.getUTCDate();
    const secOfDay = when.getUTCHours() * 3600 + when.getUTCMinutes() * 60 + when.getUTCSeconds();
    const partS = 86400 / 9, beatS = partS / 9;
    const part = Math.floor(secOfDay / partS), beat = Math.floor((secOfDay - part * partS) / beatS);
    return [
      Math.floor(y / 1000) % 10, Math.floor(y / 100) % 10, Math.floor(y / 10) % 10, y % 10,
      Math.floor(month / 3) + 1, (month % 3) + 1,
      Math.floor((dom - 1) / 7) + 1, ((dom - 1) % 7) + 1,
      part + 1, beat + 1,
    ].join('');
  }

  /* ── what does not move with the moment, read once: the law, every act in time order, who brought whom ──
   * A room line carries its stamp, so it counts once per beat from its moment; a mirror line counts one act, one beat
   * (1.16), from the moment its mirror was born; a knot on the law's threads carries no time and counts at every moment. */
  function prepare(blocks, beatOf) {
    const family = blocks.family, law = blocks.law || null, beat = beatOf || beatOfMoment;
    const L = lawOf(law, family, blocks.weights);
    const acts = [];                                      // { h, ms, beat }: beat '' is an act with no stamp of its own
    const fam = blocks.fam || {};
    for (const [h, b] of Object.entries(fam.mirrors || {})) {
      const born = Date.parse((fam.born || {})[h] || '');
      for (const l of linesOf(b)) if (counted(l.text)) acts.push({ h, ms: born || -Infinity, beat: '' });
    }
    for (const e of entriesOf(blocks.room)) {
      const ts = Date.parse(e['3'] || '');
      if (!ts || /^SUMMARY\b/.test(e._)) continue;
      const h = handleOf(e['1']);
      if (h) acts.push({ h, ms: ts, beat: beat(new Date(ts)) });
    }
    for (const [h, b] of Object.entries((blocks.threads || {}).mirrors || {})) {
      for (const n of L.threads) for (const l of linesOf(nodeAt(b, n), n)) if (counted(l.text)) acts.push({ h, ms: -Infinity, beat: '' });
    }
    const pages = pagesOf(family, L.page), kit = blocks.couplet || (typeof self !== 'undefined' && self.couplet) || null;
    const values = (kit && blocks.values || []).filter((v) => (v.topic === family || isThing(v.thing, family, pages)) && Date.parse(v.at))
      .map((v) => ({ ...v, ms: Date.parse(v.at), beat: beat(new Date(Date.parse(v.at))), whole: isThing(v.thing, family, pages) })).sort((a, b) => a.ms - b.ms);
    for (const v of values) acts.push({ h: v.by, ms: v.ms, beat: v.beat });
    acts.sort((a, b) => (a.ms === b.ms ? 0 : a.ms < b.ms ? -1 : 1));
    const brought = bringersOf((blocks.strings || {}).mirrors || {}, pages, values, L.makers);
    const agents = agentsNamed(blocks.economy, law);
    const free = (hs) => hs.filter((h) => !agents.has(h));
    return { family, L, acts, brought, agents, beat, chains: {}, makers: free(L.makers), beach: free(L.beach), players: free(L.players), values, kit, shared: {} };
  }

  /* ── the makers' part between them at a moment, each one's part of one: by SQ in its closed form, from what the makers
   * gave each other under this thing; equal while they have said nothing ── */
  function makersAt(prep, atMs) {
    const M = new Map(prep.makers.map((m) => [m.toLowerCase(), m])), name = (h) => M.get(h.toLowerCase());
    const said = prep.values.filter((v) => v.ms <= atMs && name(v.by) && v.hands.some((h) => name(h) && name(h) !== name(v.by)));
    const at = said.length + '';
    if (prep.shared[at]) return prep.shared[at];
    const sq = said.length && M.size > 1 ? prep.kit.sqOf(said.map((v) => ({ ...v, by: name(v.by), hands: v.hands.map(name).filter(Boolean) })), { team: [...M.values()] }).sq : new Map([...M.values()].map((m) => [m, 1]));
    const all = [...sq.values()].reduce((a, b) => a + b, 0);
    return prep.shared[at] = { parts: [...sq].map(([m, v]) => [m, v / all]), sq: said.length ? Object.fromEntries(sq) : null };
  }
  /* what the thing was worth by a moment: the mean of its people's ratings, 1 to 10, and how many gave one; null where none */
  function worthAt(prep, atMs) {
    const said = prep.values.filter((v) => v.whole && v.ms <= atMs);
    return said.length ? { mean: prep.kit.worthOf(said), from: new Set(said.map((v) => v.by)).size } : null;
  }

  /* each person's acts up to a moment: a tally that only moves forward, so a run of sums in time order reads each act once */
  function tallyTo(prep, atMs, st) {
    st = st || { i: 0, acts: {} };
    const A = prep.acts;
    while (st.i < A.length && A[st.i].ms <= atMs) {
      const a = A[st.i++], t = st.acts[a.h] || (st.acts[a.h] = { beats: new Set(), lines: 0 });
      if (a.beat) t.beats.add(a.beat); else t.lines++;
    }
    return st;
  }

  /* ── the four columns from a tally ── */
  function columnsOf(prep, st, at) {
    const { L, agents, makers, beach, brought } = prep;
    const columns = { players: {}, bringers: {}, makers: {}, beach: {} };
    const commons = zero();
    const put = (pot, h, v) => { columns[pot][h] = (columns[pot][h] || 0) + v; };
    let total = 0;
    const between = makersAt(prep, at.getTime());
    for (const [h, a] of Object.entries(st.acts)) {
      if (agents.has(h)) continue;
      const beats = a.beats.size + a.lines;
      if (!beats) continue;
      total += beats;
      put('players', h, beats);
      const chain = prep.chains[h] || (prep.chains[h] = chainOf(h, brought.firstBy, agents));
      if (chain.length) for (const c of chain) put('bringers', c, beats / chain.length); else commons.bringers += beats;
      if (makers.length) for (const [m, part] of between.parts) put('makers', m, beats * part); else commons.makers += beats;
      if (beach.length) for (const s of beach) put('beach', s, beats / beach.length); else commons.beach += beats;
    }
    return {
      family: prep.family, at: at.toISOString(), beat: prep.beat(at), beats: total,
      law: { at: 'function:' + prep.family, support: L.support, room: 'pool:' + L.room, threads: L.threads.map((n) => 'thread:' + n), makers: L.makers, beach: L.beach, players: L.players, weights: L.weights, supporter: L.supporter },
      columns, commons,
      agents: [...new Set([...Object.keys(st.acts), ...Object.values(brought.firstBy), ...L.makers, ...L.beach, ...L.players])].filter((h) => agents.has(h)).sort(),
      string: { shares: brought.shares, brought: Object.keys(brought.firstBy).length },
      ...(prep.values.length ? { values: prep.values.filter((v) => v.ms <= at.getTime()).length, worth: worthAt(prep, at.getTime()), trust: between.sq } : {}),
    };
  }
  const xpAt = (prep, at) => columnsOf(prep, tallyTo(prep, at.getTime()), at);
  /* a person's own beats in a thing at a moment, their place in its players' column, the name read in any case */
  const beatsOf = (xp, who) => {
    const t = String(who || '').toLowerCase(); let n = 0;
    for (const [h, v] of Object.entries((xp && xp.columns && xp.columns.players) || {})) if (h.toLowerCase() === t) n += v;
    return n;
  };

  /* who holds a pot's part, by weight: the players' part to the holders the law names, when it names any; otherwise each
   * column by its beats, and the commons for what nobody can be named for. null: nobody at all, the whole part to the commons */
  function holdersOf(xp, pot) {
    const agents = new Set(xp.agents || []);
    const held = pot === 'players' ? (xp.law.players || []).filter((h) => !agents.has(h)) : [];
    if (held.length) return held.map((h) => [h, 1]);
    const col = xp.columns[pot], all = Object.values(col).reduce((a, b) => a + b, 0) + xp.commons[pot];
    if (!all) return null;
    return [...Object.entries(col), [COMMONS, xp.commons[pot]]];
  }

  /* ── N credits shared: the supporter's own share first, where they take part (the law's 'the supporter:'), then the
   * rest by the four columns, each pot its weighted part, each part by its holders' weights, all in whole credits ── */
  function shareOut(xp, credits, supporter = '') {
    const all = Math.max(0, Math.floor(credits)), W = xp.law.weights, sumW = W.reduce((a, b) => a + b, 0) || 4;
    const own = supporter ? Math.floor(all * (xp.law.supporter || 0) + 1e-9) : 0, N = all - own;
    const parts = whole(POTS.map((p, i) => [p, (N * W[i]) / sumW]), N);
    const by = {}, toCommons = zero();
    for (const pot of POTS) {
      const part = parts[pot];
      if (!part) continue;
      const hold = holdersOf(xp, pot);
      if (!hold) { toCommons[pot] = part; continue; }
      const weight = hold.reduce((a, [, v]) => a + v, 0);
      const got = whole(hold.map(([h, v]) => [h, (part * v) / weight]), part);
      for (const [h, n] of Object.entries(got)) {
        if (!n) continue;
        if (h === COMMONS) { toCommons[pot] += n; continue; }
        const row = by[h] || (by[h] = { handle: h, credits: 0, from: zero() });
        row.credits += n; row.from[pot] += n;
      }
    }
    const commons = Object.values(toCommons).reduce((a, b) => a + b, 0);
    return { credits: all, supporter: own ? { handle: supporter, credits: own } : null, columns: N,
      by: Object.values(by).sort((a, b) => b.credits - a.credits || a.handle.localeCompare(b.handle)), commons, commonsFrom: toCommons };
  }
  /* largest remainder: whole numbers that sum to exactly n, ties broken by name so anyone gets the same */
  function whole(pairs, n) {
    const out = {}, rest = [];
    let given = 0;
    for (const [k, v] of pairs) { const f = Math.floor(v + 1e-9); out[k] = (out[k] || 0) + f; given += f; rest.push([k, v - f]); }
    rest.sort((a, b) => { const d = b[1] - a[1]; return Math.abs(d) > 1e-9 ? d : String(a[0]).localeCompare(String(b[0])); });
    for (let i = 0; given < n && rest.length; i = (i + 1) % rest.length) { out[rest[i][0]]++; given++; }
    return out;
  }

  /* ── a sum shared exactly: each holder's part of each pot, nothing rounded, as the weightings read it ── */
  function partsOf(xp, amount) {
    const W = xp.law.weights, sumW = W.reduce((a, b) => a + b, 0) || 4;
    const by = {}, commonsFrom = zero();
    POTS.forEach((pot, i) => {
      const part = (amount * W[i]) / sumW;
      if (!part) return;
      const hold = holdersOf(xp, pot);
      if (!hold) { commonsFrom[pot] += part; return; }
      const weight = hold.reduce((a, [, v]) => a + v, 0);
      for (const [h, v] of hold) {
        const x = (part * v) / weight;
        if (!x) continue;
        if (h === COMMONS) { commonsFrom[pot] += x; continue; }
        (by[h] || (by[h] = zero()))[pot] += x;
      }
    });
    return { amount, by, commonsFrom };
  }

  /* ── the ledger's lines (function:shore 8): 'IN — £<amount> · from <a name> · for <a family's name, or anything>' and
   * 'PAID — £<amount> · to <handle> · for <what>', a minus sum putting a mistake right; any other line is a note ── */
  function parseLine(text, stamp) {
    const t = String(text || '').trim().replace(/\s+·\s+\d{4}-\d\d-\d\dT[\d:.]+Z[\s\S]*$/, '');
    const m = /^(IN|PAID|COST)\s*[—–-]\s*([−-])?\s*£\s*([\d,]+(?:\.\d{1,2})?)\s*([\s\S]*)$/i.exec(t);
    if (!m) return { kind: 'note', amount: 0, text: t, when: stamp || '' };
    const K = m[1].toUpperCase();
    const out = { kind: K === 'IN' ? 'in' : K === 'PAID' ? 'paid' : 'cost', amount: parseFloat(m[3].replace(/,/g, '')) * (m[2] ? -1 : 1),
      to: '', from: '', what: '', family: '', layer: '', surface: false, holder: '', until: '', complimentary: false, use: '', cup: '', direct: '', fee: 0, text: t, when: stamp || '' };
    for (const p of m[4].replace(/^\s*·\s*/, '').split(/\s+·\s+/)) {
      let q;
      if ((q = /^to\s+(.+)$/i.exec(p))) out.to = q[1].trim();
      else if ((q = /^from\s+(.+)$/i.exec(p))) out.from = q[1].trim();
      // A TICKET (financial-engine 1.12): the handle it is held by, a gifted ticket as much as a bought one, and the
      // day its while ends; with no 'held by' the giver holds it, with no 'until' the engine's law gives its days
      else if ((q = /^held\s+by\s+(.+)$/i.exec(p))) out.holder = q[1].trim();
      // the till's own word for a ticket the keeper paid and a player chose (games/wrap.js, 'paid by'): the chooser holds it
      else if ((q = /^chosen\s+by\s+(.+)$/i.exec(p)) && !out.holder) out.holder = q[1].trim();
      else if ((q = /^until\s+(\d{4}-\d\d-\d\d(?:T[\d:.]+Z?)?)$/i.exec(p.trim()))) out.until = q[1];
      // A COMPLIMENTARY TICKET (ways:game-plug 1.43123; spine:make-plug-play 1.1111118, David's GO on 10 December 2026,
      // 'though it will be free for now, ie complementary tickets'): a £0 IN line that says so is a ticket all the same
      else if (/^complimentary$/i.test(p.trim())) out.complimentary = true;
      // A GAME'S OWN TICKETS (ways:tickets 2.17; David, 10 December 2026: '£10 to create a cup … And then the creator of
      // the cup sets the ticket price for registering in a cup game'): 'a cup', a ticket spent by making one cup of the
      // game; 'cup <name>', a place in that cup; neither, the game itself, its open play and its pages
      else if (/^a\s+cup$/i.test(p.trim())) out.use = 'cup';
      else if ((q = /^cup\s+([a-z0-9][a-z0-9-]{0,31})$/i.exec(p.trim()))) { out.use = 'entry'; out.cup = q[1].toLowerCase(); }
      // PAID DIRECT (brief:paid-direct 2.4): 'paid direct to <maker>', the sale went straight into its maker's own account,
      // and 'beach £<fee>', the beach's share of it, the only part of it the beach ever held; 'beach −£<fee>' where a sale
      // given back gave that back too
      else if ((q = /^paid\s+direct\s+to\s+([A-Za-z0-9_-]{1,32})$/i.exec(p.trim()))) out.direct = q[1];
      else if ((q = /^beach\s+([−-])?\s*£\s*([\d,]+(?:\.\d{1,2})?)$/i.exec(p.trim()))) out.fee = parseFloat(q[2].replace(/,/g, '')) * (q[1] ? -1 : 1);
      else if ((q = /^for\s+([\s\S]+)$/i.exec(p))) out.what = q[1].trim();
      // a POINT names its layer after the thing, 'for reef-run · makers' (spine:value-weightings 1.13)
      else if ((q = /^(?:the\s+)?(players|bringers|makers|beach)$/i.exec(p.trim()))) out.layer = q[1].toLowerCase();
    }
    // the family a sum is for is the first word after 'for', where it is a family's name; whether a law stands under
    // that name is the reader's to find, and a sum for anything, or for a word that names no family, is shared by nobody
    if (out.kind === 'cost') out.what = m[4].replace(/^\s*·\s*/, '').trim();
    // FOR THE BEACH (the block financial-engine 1.1, ≈): money that keeps the beach live, held for its bills and its
    // keepers and shared to no thing; it is what a contribution by plex writes
    out.beach = out.kind === 'in' && /^the\s+beach\b/i.test(out.what);
    const f = out.kind === 'in' && !out.beach && /^([a-z0-9][a-z0-9-]{1,63})(?=$|[\s,;.:—–(])/i.exec(out.what);
    if (f && !/^anything$/i.test(f[1])) out.family = f[1].toLowerCase();
    // THE SURFACE: money for anything (1.13), shared among every thing by its time, then by each thing's own line; with a
    // layer after it ('for anything · makers'), one symbol across everything, that column alone in each thing
    out.surface = out.kind === 'in' && /^anything\b/i.test(out.what);
    if (!out.family && !out.surface) out.layer = '';
    if (!out.direct) out.fee = 0;
    return out;
  }
  /* a ledger's lines wherever the beach's appends put them. A door that lost the answer to a line may send it again, so
   * two of the same words at the same moment are one line; and a line that gives a payment back names, at its 7, the
   * moment of the sale it gives back (of) */
  function ledgerLines(b) {
    const out = [], met = new Set();
    const take = (text, stamp, of) => {
      const twice = stamp && stamp + ' ' + text;
      if (twice && met.has(twice)) return;
      met.add(twice);
      const l = parseLine(text, stamp);
      if (of) l.of = of;
      out.push(l);
    };
    const field = (n, k) => (typeof n[k] === 'string' ? n[k] : '');
    (function walk(n) {
      if (!n || typeof n !== 'object') return;
      if (typeof n._ === 'string' && /^(IN|PAID|COST|CORRECTION)\b/i.test(n._.trim())) take(n._, field(n, '3'), field(n, '7'));
      for (const k of Object.keys(n)) {
        const v = n[k];
        if (typeof v === 'string' && /^[1-9]$/.test(k) && /^(IN|PAID|COST)\b/i.test(v.trim())) take(v, '', '');
        else if (v && typeof v === 'object') walk(v);
      }
    })(b);
    return out.sort((a, c) => String(a.when).localeCompare(String(c.when)));
  }

  /* ── GIVEN BACK (function:shore 8: 'a mistake is put right by a new line with a minus sum'; 27 Dec 2026, lane
   * ticket-door.1): a payment refunded stands in the ledger as its sale's own line again with a minus sum, 'IN — −£1 ·
   * from ana · for football · held by ana · until 2027-01-26 · refunded', which the ticket machine writes. Each minus line
   * undoes one sale: the one whose moment it names (of), for the same holder and sum; or, written by a hand that names
   * none, the first of the same words, sum and while. One that meets none puts the sums right and undoes nothing.
   * → a Map, each such minus line to the sale it undoes ── */
  function undoes(lines) {
    const out = new Map(), minus = (lines || []).filter((l) => l.kind === 'in' && l.amount < 0);
    if (!minus.length) return out;
    const who = (l) => handleOf(l.holder || l.from).toLowerCase(), pence = (l) => Math.round(Math.abs(l.amount) * 100);
    const moment = (l, when) => ['at', when, who(l), pence(l)].join('|');
    const words = (l) => [who(l), l.beach ? 'the beach' : l.surface ? 'anything' : l.family, l.layer, l.use, l.cup, l.until, l.direct.toLowerCase(), pence(l)].join('|');
    const sales = {}, taken = new Set(), put = (k, l) => (sales[k] || (sales[k] = [])).push(l);
    for (const l of lines) if (l.kind === 'in' && l.amount > 0) { put(words(l), l); if (l.when) put(moment(l, l.when), l); }
    const end = (l, k) => { const sale = (sales[k] || []).find((s) => !taken.has(s)); if (sale) { taken.add(sale); out.set(l, sale); } };
    for (const l of minus) if (l.of) end(l, moment(l, l.of));
    for (const l of minus) if (!l.of) end(l, words(l));
    return out;
  }

  /* ── the weightings as each sum landed, by an index a pot ──
   * Shared sum by sum (columnsOf, then partsOf), a run costs each sum a pass over every person in its family. The same
   * arithmetic runs here at one step a sum and one a new beat: each pot keeps an index, the running total of each sum's
   * part over its column's whole weight as the sum landed, and a holder's share of a pot is their weight times the rise
   * of the index while they held that weight, settled whenever their weight moves and once at the end. check-xp.mjs
   * checks that the two ways agree on an invented month of tickets. */
  const heldBy = () => ({ i: 0, seen: {}, v: { players: {}, bringers: {}, makers: {}, beach: {} }, last: { players: {}, bringers: {}, makers: {}, beach: {} },
    c: zero(), lastC: zero(), tot: zero(), idx: zero(), got: {}, gotC: zero(), direct: zero() });
  function settle(s, pot, h) {
    const v = s.v[pot][h];
    if (v) { const g = s.got[h] || (s.got[h] = zero()); g[pot] += v * (s.idx[pot] - s.last[pot][h]); }
    s.last[pot][h] = s.idx[pot];
  }
  function settleC(s, pot) { s.gotC[pot] += s.c[pot] * (s.idx[pot] - s.lastC[pot]); s.lastC[pot] = s.idx[pot]; }
  function lean(s, pot, h, dv) { settle(s, pot, h); s.v[pot][h] = (s.v[pot][h] || 0) + dv; s.tot[pot] += dv; }
  function leanC(s, pot, dv) { settleC(s, pot); s.c[pot] += dv; s.tot[pot] += dv; }
  /* a new beat for h: the same four readings columnsOf makes of it */
  function beatFor(prep, s, h) {
    if (prep.agents.has(h)) return;
    lean(s, 'players', h, 1);
    const chain = prep.chains[h] || (prep.chains[h] = chainOf(h, prep.brought.firstBy, prep.agents));
    if (chain.length) for (const c of chain) lean(s, 'bringers', c, 1 / chain.length); else leanC(s, 'bringers', 1);
    if (prep.makers.length) s.tot.makers++; else leanC(s, 'makers', 1);      // the makers' part is shared as it lands, by makersAt
    if (prep.beach.length) for (const b of prep.beach) lean(s, 'beach', b, 1 / prep.beach.length); else leanC(s, 'beach', 1);
  }
  function advance(prep, s, atMs) {
    const A = prep.acts;
    while (s.i < A.length && A[s.i].ms <= atMs) {
      const a = A[s.i++], t = s.seen[a.h] || (s.seen[a.h] = { beats: new Set(), lines: 0 });
      if (a.beat) { if (t.beats.has(a.beat)) continue; t.beats.add(a.beat); } else t.lines++;
      beatFor(prep, s, a.h);
    }
  }
  /* a sum lands: the players' part to the holders the law names, each other pot's part raising its index, or the whole
   * part to the commons where nobody stands in the column yet */
  function land(prep, s, amount, ms) {
    const W = prep.L.weights, sumW = W.reduce((a, b) => a + b, 0) || 4;
    POTS.forEach((pot, i) => {
      const part = (amount * W[i]) / sumW;
      if (!part) return;
      if (pot === 'players' && prep.players.length) { for (const h of prep.players) (s.got[h] || (s.got[h] = zero())).players += part / prep.players.length; return; }
      if (!s.tot[pot]) { s.direct[pot] += part; return; }
      if (pot === 'makers' && prep.makers.length) { for (const [h, x] of makersAt(prep, ms).parts) (s.got[h] || (s.got[h] = zero())).makers += part * x; return; }
      s.idx[pot] += part / s.tot[pot];
    });
  }
  /* a sum's own parts as it lands, for a trace: each pot's named part, the commons, and the watched holders' parts */
  function glimpse(prep, s, amount, watch, ms) {
    const W = prep.L.weights, sumW = W.reduce((a, b) => a + b, 0) || 4, pots = zero(), by = {};
    let c = 0;
    POTS.forEach((pot, i) => {
      const part = (amount * W[i]) / sumW;
      if (!part) return;
      if (pot === 'players' && prep.players.length) {
        pots.players += part;
        if (watch) for (const h of prep.players) if (watch.has(h)) by[h] = (by[h] || 0) + part / prep.players.length;
        return;
      }
      if (!s.tot[pot]) { c += part; return; }
      if (pot === 'makers' && prep.makers.length) {
        pots.makers += part;
        if (watch) for (const [h, x] of makersAt(prep, ms).parts) if (watch.has(h)) by[h] = (by[h] || 0) + part * x;
        return;
      }
      pots[pot] += (part * (s.tot[pot] - s.c[pot])) / s.tot[pot];
      c += (part * s.c[pot]) / s.tot[pot];
      if (watch) for (const h of watch) { const v = s.v[pot][h]; if (v) by[h] = (by[h] || 0) + (part * v) / s.tot[pot]; }
    });
    return { pots, commons: c, by };
  }
  /* a sum's parts from one reading's parts of a single unit, for a trace of a run read at one moment */
  function scaled(u, amount, watch) {
    const pots = zero(), by = {};
    for (const [h, fr] of Object.entries(u.by)) {
      for (const p of POTS) pots[p] += fr[p] * amount;
      if (watch && watch.has(h)) by[h] = (fr.players + fr.bringers + fr.makers + fr.beach) * amount;
    }
    return { pots, commons: POTS.reduce((a, p) => a + u.commonsFrom[p], 0) * amount, by };
  }

  /* ── a ledger run (spine:shore 1.1112): every sum in that names a family is shared as that family's columns stood when
   * it landed, each person's exact part of each sum added up and made whole pence once, at the end; what each was paid
   * comes off, and what is left is the most they could ask for. A sum for anything is counted and shared by nobody.
   *   opts.credits: whole credits at each sum instead, as a ticket machine writes them at the moment of payment
   *   opts.readAt:  one moment for every sum, the lab's contrast to reading each as it landed
   *   opts.slow:    sum by sum through columnsOf and partsOf, the reference the index is checked against
   *   opts.trace:   each sum's own parts in the order they landed, every holder's where the run goes sum by sum and the
   *                 watched ones' (opts.watch, a list of handles) where it goes by the index or by one reading ── */
  function runLedger(lines, preps, opts) {
    opts = opts || {};
    const nowMs = opts.now ? new Date(opts.now).getTime() : Date.now();
    const readAt = opts.readAt ? new Date(opts.readAt) : null;
    const how = opts.credits ? 'credits' : readAt ? 'once' : opts.slow ? 'slow' : 'index';
    const watch = opts.watch ? new Set(opts.watch) : null;
    const ins = [], outs = [], back = undoes(lines);         // a sale given back comes off as it was shared, at the same moment
    for (const l of lines || []) {
      if (l.kind === 'in') ins.push({ l, ms: Date.parse((back.get(l) || l).when) || nowMs });
      else if (l.kind === 'paid') outs.push(l);
    }
    ins.sort((a, b) => a.ms - b.ms);
    const states = {}, totals = {}, units = {}, exact = {}, wholes = {}, from = {}, families = {}, commonsFrom = zero();
    const trace = opts.trace ? [] : null;
    const addFrom = (h, fr) => { const r = from[h] || (from[h] = zero()); for (const p of POTS) r[p] += fr[p] || 0; };
    const addExact = (h, fr) => { exact[h] = (exact[h] || 0) + fr.players + fr.bringers + fr.makers + fr.beach; addFrom(h, fr); };
    let given = 0, shared = 0, anything = 0, commons = 0, direct = 0;
    for (const { l, ms } of ins) {
      const pence = Math.round(l.amount * 100);
      /* PAID DIRECT (brief:paid-direct 2.4): money in no pot — it went straight into its maker's own account — counted
       * as the thing's income and shared by nobody; its fee alone is the beach's, held as money for anything is */
      if (l.direct) {
        const fee = Math.round(l.fee * 100);
        direct += pence - fee; given += fee; anything += fee;
        if (l.family) { const f = families[l.family] || (families[l.family] = { sums: 0, pence: 0 }); f.sums++; f.pence += pence; }
        if (trace) trace.push({ ms, pence, family: l.family || '', direct: l.direct, by: {}, pots: zero(), commons: 0 });
        continue;
      }
      given += pence;
      const prep = l.family ? preps[l.family] : null;
      if (!prep) { anything += pence; if (trace) trace.push({ ms, pence, family: '', by: {}, pots: zero(), commons: 0 }); continue; }
      const f = families[l.family] || (families[l.family] = { sums: 0, pence: 0 });
      f.sums++; f.pence += pence; shared += pence;
      if (how === 'index') {
        const s = states[l.family] || (states[l.family] = heldBy());
        advance(prep, s, ms);
        if (trace) trace.push(Object.assign({ ms, pence, family: l.family }, glimpse(prep, s, pence, watch, ms)));
        land(prep, s, pence, ms);
        continue;
      }
      if (how === 'once') {
        totals[l.family] = (totals[l.family] || 0) + pence;
        if (trace) trace.push(Object.assign({ ms, pence, family: l.family }, scaled(units[l.family] || (units[l.family] = partsOf(xpAt(prep, readAt), 1)), pence, watch)));
        continue;
      }
      // sum by sum: the family's columns as the sum landed, then its parts, whole credits or exact
      states[l.family] = tallyTo(prep, ms, states[l.family]);
      const xp = columnsOf(prep, states[l.family], new Date(ms));
      const row = {}, pots = zero();
      let c = 0;
      if (how === 'credits') {
        const s = shareOut(xp, pence);
        for (const r of s.by) {
          wholes[r.handle] = (wholes[r.handle] || 0) + r.credits; addFrom(r.handle, r.from); row[r.handle] = r.credits;
          for (const q of POTS) pots[q] += r.from[q];
        }
        for (const p of POTS) commonsFrom[p] += s.commonsFrom[p];
        commons += s.commons; c = s.commons;
      } else {
        const p = partsOf(xp, pence);
        for (const [h, fr] of Object.entries(p.by)) {
          addExact(h, fr); row[h] = fr.players + fr.bringers + fr.makers + fr.beach;
          for (const q of POTS) pots[q] += fr[q];
        }
        for (const q of POTS) { commonsFrom[q] += p.commonsFrom[q]; c += p.commonsFrom[q]; }
      }
      if (trace) trace.push({ ms, pence, family: l.family, by: row, pots, commons: c });
    }
    if (how === 'index') for (const s of Object.values(states)) {
      for (const pot of POTS) { for (const h of Object.keys(s.v[pot])) settle(s, pot, h); settleC(s, pot); }
      for (const [h, g] of Object.entries(s.got)) addExact(h, g);
      for (const q of POTS) commonsFrom[q] += s.gotC[q] + s.direct[q];
    }
    if (how === 'once') for (const [fam, pence] of Object.entries(totals)) {
      const p = partsOf(xpAt(preps[fam], readAt), pence);
      for (const [h, fr] of Object.entries(p.by)) addExact(h, fr);
      for (const q of POTS) commonsFrom[q] += p.commonsFrom[q];
    }
    let earned = wholes;
    if (how !== 'credits') {
      earned = whole([...Object.entries(exact), [COMMONS, POTS.reduce((a, p) => a + commonsFrom[p], 0)]], shared);
      commons = earned[COMMONS] || 0;
      delete earned[COMMONS];
    }
    const paid = {}, lower = {};
    for (const h of Object.keys(earned)) lower[h.toLowerCase()] = h;
    let paidOut = 0;
    for (const l of outs) {
      const pence = Math.round(l.amount * 100), to = handleOf(l.to);
      paidOut += pence;
      if (!to) continue;
      const h = lower[to.toLowerCase()] || to;
      paid[h] = (paid[h] || 0) + pence;
    }
    const round = (r) => { const o = zero(); for (const p of POTS) o[p] = Math.round((r && r[p]) || 0); return o; };
    const by = [...new Set([...Object.keys(earned), ...Object.keys(paid)])]
      .map((h) => ({ handle: h, earned: earned[h] || 0, paid: paid[h] || 0, could: Math.max(0, (earned[h] || 0) - (paid[h] || 0)), from: round(from[h]) }))
      .sort((a, b) => b.earned - a.earned || a.handle.localeCompare(b.handle));
    return {
      unit: 'pence', method: how === 'credits' ? 'credits' : 'weightings', read: readAt ? readAt.toISOString() : 'as each sum landed',
      given, shared, anything, paid: paidOut, held: given - paidOut, families, by, commons, commonsFrom: round(commonsFrom), trace,
      direct,
    };
  }

  /* ── THE VALUE AT EXIT (spine:value-weightings 1.11 and 1.111; 27 Nov 2026, lane coil.1, at David's 'trial with actual
   * eg £1 delivering weightings to single product-point (game), or column (xp group), or everyone'; thread:155) ──
   * Every sum waits in the pot of the scope its line names, nothing held for anyone, and a person's value is their part
   * of every pot as the weightings stand when it is read: read 'now', as value-weightings has it (a part worked out when
   * someone asks to take money out), or read 'landed', each sum as the weightings stood when it landed, which is what a
   * credit made at payment would hold, so the two can be set side by side on the same lines (David: 'We need to test
   * viability with xp and weightings versus credits').
   *   a LINE, 'for <thing>': the thing's four pots by its law's weights, each pot by its people's time;
   *   a POINT, 'for <thing> · <layer>': that one pot of the thing alone;
   *   the SURFACE, 'for anything': first among the things by their time, each thing's share its beats over all things'
   *     and its past value (1.111's v[s]: the mean of its ratings; the average of the rated things' for one nobody has
   *     rated, so 1 for all until any is), then each thing's share by its own line.
   * What a person was paid comes off their value (CLAIM, 1.1118, the simplest, while that decision stands open), never
   * below nothing. A part nobody can be named for goes to the commons; a sum for a thing no law stands for is held,
   * shared by nobody. Exact pence; whole pence only where it is shown. ── */
  function exitValues(lines, preps, opts) {
    opts = opts || {};
    const read = opts.read === 'landed' ? 'landed' : 'now', now = opts.now || new Date();
    const things = (opts.surface && opts.surface.length ? opts.surface : Object.keys(preps)).filter((f) => preps[f]);
    const cache = {}, back = undoes(lines);
    const xpWhen = (f, ms) => cache[f + '@' + ms] || (cache[f + '@' + ms] = xpAt(preps[f], new Date(ms)));
    const value = {}, from = {}, paidTo = {}, commonsFrom = zero(), pots = { line: {}, point: {}, surface: 0, held: 0, beach: 0, direct: {} };
    let given = 0, paidOut = 0, direct = 0;
    const add = (h, pot, x) => { if (h === COMMONS) { commonsFrom[pot] += x; return; } value[h] = (value[h] || 0) + x; (from[h] || (from[h] = zero()))[pot] += x; };
    const share = (xp, pence, layer) => {
      const W = layer ? POTS.map((p) => (p === layer ? 1 : 0)) : xp.law.weights, sumW = W.reduce((a, b) => a + b, 0) || 4;
      POTS.forEach((pot, i) => {
        const part = (pence * W[i]) / sumW;
        if (!part) return;
        const hold = holdersOf(xp, pot);
        if (!hold) { commonsFrom[pot] += part; return; }
        const weight = hold.reduce((a, [, v]) => a + v, 0);
        for (const [h, v] of hold) add(h, pot, (part * v) / weight);
      });
    };
    for (const l of lines) {
      const pence = Math.round(l.amount * 100);
      if (l.kind === 'paid') { paidOut += pence; const h = handleOf(l.to); if (h) paidTo[h.toLowerCase()] = (paidTo[h.toLowerCase()] || 0) + pence; continue; }
      if (l.kind !== 'in') continue;
      /* PAID DIRECT: the thing's income, paid straight to its maker and in no pot; only the fee is the beach's */
      if (l.direct) {
        const fee = Math.round(l.fee * 100), k = l.family || 'anything';
        pots.direct[k] = (pots.direct[k] || 0) + pence; direct += pence - fee; given += fee; pots.beach += fee;
        continue;
      }
      given += pence;
      if (l.beach) { pots.beach += pence; continue; }      // held for the beach's bills and keepers, no thing's
      const ms = read === 'landed' ? (Date.parse((back.get(l) || l).when) || now.getTime()) : now.getTime();
      if (l.surface) {
        pots.surface += pence;
        const xs = things.map((f) => xpWhen(f, ms));
        /* THE HOLDER'S OWN ATTENTION (the block financial-engine 1.1, 5 Dec 2026, lane financial-engine): money for
         * anything held by a handle, a ticket for the beach, follows the time that holder gave each thing, their own
         * beats in it; where they gave none anywhere, or nobody holds it, everyone's time, as before */
        const holder = handleOf(l.holder || l.from);
        const own = holder ? xs.map((x) => beatsOf(x, holder)) : [];
        const rated = xs.filter((x) => x.worth).map((x) => x.worth.mean), usual = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 1;
        const w = (own.some((b) => b > 0) ? own : xs.map((x) => x.beats)).map((b, i) => b * (xs[i].worth ? xs[i].worth.mean : usual)), all = w.reduce((a, b) => a + b, 0);
        if (!all) { pots.held += pence; continue; }
        xs.forEach((x, i) => { if (w[i]) share(x, (pence * w[i]) / all, l.layer || ''); });
        continue;
      }
      if (!l.family || !preps[l.family]) { pots.held += pence; continue; }
      if (l.layer) { const k = l.family + ' · ' + l.layer; pots.point[k] = (pots.point[k] || 0) + pence; }
      else pots.line[l.family] = (pots.line[l.family] || 0) + pence;
      share(xpWhen(l.family, ms), pence, l.layer || '');
    }
    const lower = {};
    for (const h of Object.keys(value)) lower[h.toLowerCase()] = h;
    for (const h of Object.keys(paidTo)) if (!lower[h]) { lower[h] = h; value[h] = 0; }
    const by = Object.keys(value).map((h) => {
      const p = paidTo[h.toLowerCase()] || 0;
      return { handle: h, value: value[h], paid: p, could: Math.max(0, value[h] - p), from: from[h] || zero() };
    }).sort((a, b) => b.value - a.value || a.handle.localeCompare(b.handle));
    const commons = POTS.reduce((a, p) => a + commonsFrom[p], 0);
    return { unit: 'pence', read, at: now.toISOString(), things, given, paid: paidOut, held: given - paidOut, pots, by, commons, commonsFrom, direct };
  }

  /* ── THE ENGINE'S OWN READINGS (financial-engine, 5 Dec 2026, lane financial-engine): what a person's tickets open,
   * what the month's bills come to, and what the beach gave free. Pure like the rest: the lines and the run are handed in.
   * TICKETS (financial-engine 1.1 and 1.12): the IN lines a handle holds, 'held by <handle>' or else the giver's own,
   * whose while has not run out: 'until <date>' where the line says it, else the days the engine's law gives from the
   * moment the line landed. A line with neither a stamp nor an 'until' says nothing of its while, so it opens nothing.
   * A game's own tickets say their use (ways:tickets 2.17): '' the game itself (its open play and its pages), 'cup' one
   * cup made of it, 'entry' a place in the cup it names (cup). A ticket given back (undoes) opens nothing. ── */
  function ticketsOf(lines, handle, opts) {
    opts = opts || {};
    const now = (opts.now || new Date()).getTime(), days = opts.days > 0 ? opts.days : 30, h = String(handle || '').toLowerCase();
    if (!h) return [];
    const gone = new Set(undoes(lines).values());
    return (lines || []).map((l) => {
      if (gone.has(l) || l.kind !== 'in' || !(l.amount > 0 || (l.complimentary && l.amount === 0))) return null;   // a complimentary ticket costs nothing and still counts
      const holder = handleOf(l.holder || l.from);
      if (!holder || holder.toLowerCase() !== h) return null;
      const landed = Date.parse(l.when) || 0;
      const until = l.until ? Date.parse(l.until.length === 10 ? l.until + 'T23:59:59Z' : l.until) : (landed ? landed + days * 864e5 : 0);
      if (!until || until < now) return null;
      return { amount: l.amount, complimentary: !!l.complimentary, for: l.beach ? 'the beach' : l.surface ? 'anything' : (l.family || 'anything'), layer: l.layer, holder,
        from: handleOf(l.from), landed: l.when, until: new Date(until).toISOString(), use: l.use || '', cup: l.cup || '', direct: l.direct || '' };
    }).filter(Boolean);
  }
  /* THE BILLS (financial-engine 3; function:burn 2.1 and 3.1): a burn run's dollars at the parts the engine's law
   * names, every line there that opens with an amount (a parent's line is the run's word, never a total), and the rate
   * the run's own record at 9 used, so pounds are shown as the run shows them */
  function billsOf(run, parts) {
    if (!run || typeof run !== 'object') return null;
    const want = (parts && parts.length ? parts : ['']).map((w) => String(w).replace(/\./g, ''));
    let dollars = 0; const at = [];
    (function walk(n, path) {
      if (n == null) return;
      const t = typeof n === 'string' ? n : (n && typeof n._ === 'string' ? n._ : '');
      const m = /^\$\s*([\d,]+(?:\.\d+)?)/.exec(String(t).trim());
      if (m && path && path[0] !== '9' && want.some((w) => path.startsWith(w))) {
        const d = parseFloat(m[1].replace(/,/g, '')); dollars += d;
        at.push({ at: path[0] + (path.length > 1 ? '.' + path.slice(1) : ''), dollars: d });
      }
      if (n && typeof n === 'object') for (const k of Object.keys(n)) if (/^[1-9]$/.test(k)) walk(n[k], path + k);
    })(run, '');
    const nine = typeof run['9'] === 'string' ? run['9'] : (run['9'] && typeof run['9']._ === 'string' ? run['9']._ : '');
    const r = /\$\s*1\s*=\s*£\s*([\d.]+)/.exec(nine);
    return { dollars: Math.round(dollars * 100) / 100, rate: r ? parseFloat(r[1]) : null, at };
  }
  /* THE MONTH (financial-engine 2.14, 1.11113 and 3.11), in pence: the money in that landed this month, the beach's
   * share of it, the costs already paid from that share, the bills, and the gift, what the share did not cover */
  function monthOf(lines, bills, opts) {
    opts = opts || {};
    const now = opts.now || new Date(), share = opts.share >= 0 ? opts.share : 5;
    const y = now.getUTCFullYear(), mo = now.getUTCMonth();
    const inMonth = (l) => { const d = new Date(l.when); return !isNaN(d.getTime()) && d.getUTCFullYear() === y && d.getUTCMonth() === mo; };
    const pence = (x) => Math.round(x * 100);
    const ins = (lines || []).filter((l) => l.kind === 'in' && inMonth(l));
    const inP = ins.reduce((a, l) => a + pence(l.amount), 0), beachP = ins.filter((l) => l.beach).reduce((a, l) => a + pence(l.amount), 0);
    /* PAID DIRECT: money in at the shore, though it went straight to its maker; the beach's share of it is its fee */
    const directP = ins.filter((l) => l.direct).reduce((a, l) => a + pence(l.amount), 0), feeP = ins.filter((l) => l.direct).reduce((a, l) => a + pence(l.fee), 0);
    const costP = (lines || []).filter((l) => l.kind === 'cost' && inMonth(l)).reduce((a, l) => a + pence(l.amount), 0);
    const billsP = bills && bills.rate ? Math.round(bills.dollars * bills.rate * 100) : null;
    const shareP = beachP + Math.round((inP - beachP - directP) * share / 100) + feeP;
    return { in: inP, direct: directP, share: shareP, costsPaid: costP, bills: billsP, gift: billsP === null ? null : Math.max(0, billsP - shareP) };
  }
  /* COVER (financial-engine 1.1112): the beach's share of everything a handle has put in, the room it buys them; set
   * against their burn once the tally counts it */
  function coverOf(lines, handle, opts) {
    opts = opts || {};
    const share = opts.share >= 0 ? opts.share : 5, h = String(handle || '').toLowerCase();
    if (!h) return 0;
    return (lines || []).filter((l) => l.kind === 'in' && handleOf(l.from).toLowerCase() === h)
      .reduce((a, l) => a + (l.direct ? Math.round(l.fee * 100) : Math.round(l.amount * 100 * (l.beach ? 100 : share) / 100)), 0);
  }

  return { SITE, COMMONS, POTS, textOf, linesOf, nodeAt, entriesOf, handleOf, lawOf, agentsNamed, aboutOf, bringersOf, chainOf,
    beatOfMoment, prepare, tallyTo, columnsOf, xpAt, holdersOf, shareOut, whole, partsOf, parseLine, ledgerLines, undoes, runLedger, exitValues,
    ticketsOf, billsOf, monthOf, coverOf };
}));
