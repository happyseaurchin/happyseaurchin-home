/* hands.js — THE PEOPLE A PAGE CAME THROUGH, BY NAME.
 *
 * David, 30 December 2026, asked if he should be named as the maker of /trifecta: 'But only if … it also manages to show the
 * people that have led up to that person sharing forwards. Otherwise we leave it abstract, I guess. But if we can show the
 * actual concrete people that have shared forwards, well, that'd be fantastic.'
 *
 * THE LINE THE READER IS IN: whoever made the thing, then each person it came through, then the reader, then whoever they've
 * reached. Whoever made it sees every line there is, since they all begin with them. Everybody else sees their own line whole,
 * both ways, and the rest of the people under a drop-down.
 *
 * TWO THINGS, SHOWN APART, because they are apart (David, the same morning: 'One is a value, and the other one is the number of
 * shares'). The line down the side is the SHARING: one person passed it to the next. The number at the end of a row is that
 * person's VALUATION, 0 to 10. Neither is worked out from the other. A dotted piece of line is where nobody passed it on: that
 * person found the page for themselves, and began a line.
 *
 * NOTHING NEW IS KEPT. It's read each time from the String (string:<handle>, function:string 1 and 5.4), where every share says
 * whose card it goes on from, and from the family's own mirrors at 9.8 (function:proposal 3.1). Somebody who takes their share
 * back is gone from it, and so is what it led to. A name is what that person chose to be called on the beach, and leads to what
 * they said there as they passed it on. Nobody who only sent the plain link is named, because nobody knows.
 *
 * NOBODY'S NUMBER SHOWS UNTIL THE READER HAS GIVEN THEIRS, as at the first cut: a disc with nothing on it says that there is one.
 *
 * ON A PAGE, after /value.js:
 *
 *   <div data-hands data-maker="happyseaurchin" data-maker-name="David Pinto" data-maker-what="whose idea it is"
 *        data-first="#cut-1"></div>
 *
 *   data-maker        the handle of whoever made it, the one its law names (makers: …)
 *   data-maker-name   what to call them here, and data-maker-what who they are, after a comma
 *   data-first        where on the page the reader gives theirs
 *   data-line         the line that the page's second cut starts with, which isn't quoted when somebody sent it as it was
 *
 * It draws itself. A page that has its own way to draw a face says so first: siteHands.face = (name, kind) => html, the kind
 * being 'maker', 'you', 'other', 'next' or, where a long line is folded, 'more', with '+8' for a name. The look is the page's, by --hands-line, --hands-value and --hands-ink on the
 * element. siteHands.draw(el) draws one that came later, and siteHands.read(el) gives the line as data. Drawn again whenever the
 * reader gives a number, passes it on, or gives a name. In a private copy of a page there's no beach to read, so it stays away. */
(function () {
  'use strict';
  if (window.siteHands) return;
  const K = window.siteValue && window.siteValue.kit;
  if (!K) return;
  const ALL = [], MOST = 60, esc = K.esc, low = v => String(v || '').toLowerCase(), same = (a, b) => !!a && low(a) === low(b);
  const CSS = `
.hd{max-width:560px;margin:20px 0 24px;--l:var(--hands-line,#ff8a50);--v:var(--hands-value,#8b46e0);--i:var(--hands-ink,#1b1915)}.hd[hidden]{display:none}
.hd h3{margin:0}.hd .hd-p{margin:4px 0 0}.hd ol{list-style:none;margin:0;padding:0}
.hd-k{display:flex;justify-content:space-between;gap:12px;max-width:none!important;margin:14px 0 10px!important}.hd-k span{padding:2px 12px 3px;border-radius:999px;font-weight:700;font-size:16px;line-height:1.35;background:var(--l);color:var(--i)}.hd-k .v{background:var(--v);color:#fff;margin-left:auto}
.hd-r{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:0 14px;align-items:center;min-height:44px;padding:0 0 24px}
.hd-r::before{content:"";position:absolute;left:20px;top:46px;bottom:2px;border-left:4px solid var(--l)}.hd-l>.hd-r:last-child{padding-bottom:0}.hd-l>.hd-r:last-child::before{display:none}
.hd-r.found::before{border-left:4px dotted var(--l)}
.hd-f{align-self:start;width:44px;height:44px;display:grid;place-items:center}.hd-f svg{display:block;width:44px;height:44px}.hd-f i{box-sizing:border-box;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:19px;line-height:1;background:#fff;color:#1b1915;border:2px solid var(--i)}.hd-f i.next,.hd-f i.more{background:none;color:inherit;border:2.5px dashed currentColor}
.hd-t{font-size:18px;line-height:1.3;overflow-wrap:anywhere}.hd-t b{font-weight:700;font-size:20px}.hd-t a{color:inherit;text-underline-offset:3px}.hd-t em{display:block;font-style:normal;margin-top:2px}
.hd-n{align-self:start;margin-top:3px;box-sizing:border-box;min-width:38px;height:38px;padding:0 5px;border-radius:19px;display:grid;place-items:center;font-weight:800;font-size:19px;line-height:1;background:var(--v);color:#fff;border:2px solid var(--i)}
.hd-s{grid-column:1/-1;margin:0 0 0 20px!important}.hd-s>li{position:relative;padding:18px 0 0 30px!important}.hd-s>li::before{content:"";box-sizing:border-box;position:absolute;left:0;top:0;width:26px;height:42px;border:solid var(--l);border-width:0 0 4px 4px;border-bottom-left-radius:12px}.hd-s>li:not(:last-child)::after{content:"";position:absolute;left:0;top:0;bottom:0;border-left:4px solid var(--l)}
.hd-s>li.found::before{border-style:dotted}.hd-r.has{padding-bottom:0}.hd-r.has::before{display:none}
.hd button.hd-m{border:0;background:none;color:inherit;font:inherit;font-size:18px;padding:8px 0;min-height:44px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:left}`;
  let styled = false;
  const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; (document.head || document.documentElement).appendChild(s); };

  /* ── reading ── */
  const cardOf = u => { try { const m = /^\/string\/(\d{10}\.\d{1,4})$/.exec(new URL(u, K.SITE).pathname.replace(/\/+$/, '')); return m ? m[1] : ''; } catch (e) { return ''; } };
  const walk = (n, path, f) => { const t = typeof n === 'string' ? n : n && typeof n === 'object' && typeof n._ === 'string' ? n._ : ''; if (t && path.length > 10) f(path.slice(0, 10) + '.' + path.slice(10), t); if (n && typeof n === 'object') for (const k in n) { if (/^[1-9]$/.test(k)) walk(n[k], path + k, f); else if (k === '_' && n._ && typeof n._ === 'object') walk(n._, path + '0', f); } };
  const node = (who, up, via) => ({ who, up, via: via || '', ats: [], kids: [] });
  const kid = (up, who, via) => { let n = up.kids.find(k => same(k.who, who)); if (!n) { n = node(who, up, via); up.kids.push(n); } return n; };
  const each = (n, f) => { f(n); n.kids.forEach(k => each(k, f)); };
  const number = (M, who) => { const k = Object.keys(M).find(x => same(x, who)), m = k && /^\s*(10|\d)(?:\.\d+)?(?=\s|$)/.exec(K.at(M[k], '9.8') || ''); return m ? m[1] : ''; };
  function tree(all, came, maker) {
    const at = {}, holder = {}, root = node(maker, null, ''), me = K.who();
    for (const who in all) walk(all[who], '', (a, t) => { const s = K.shared(t); if (s && K.leads(all, s.url) === true) at[a] = { at: a, who, why: s.why, from: cardOf(s.url) }; });
    /* by the clock, so that a card has always been met before whoever passed it on. Somebody who sends their own card again, or a maker who shares the page itself, is the same person still */
    Object.keys(at).sort().forEach(a => { const s = at[a], up = s.from ? holder[s.from] : root; if (!up) return; const n = same(up.who, s.who) ? up : kid(up, s.who, s.from); n.ats.push(s); holder[a] = n; });
    /* and whoever has answered a share had it from there, though they've passed it to nobody yet */
    for (const a in holder) for (const who in all) { if (same(who, holder[a].who)) continue; const t = K.at(all[who], a).trim(); if (t && !/^(WITHDRAWN\b|SHARE\s)/i.test(t)) kid(holder[a], who, a); }
    /* where the reader stands: as its maker, where they last passed it on from, by the card they came by, or at the head of a line of their own */
    let you = null, whole = true;
    if (same(me, maker)) you = root; else {
      if (me) each(root, n => { if (n !== root && same(n.who, me) && n.ats.length && (!you || n.ats[n.ats.length - 1].at > you.ats[you.ats.length - 1].at)) you = n; });
      if (!you && came && !same(came.who, me)) {
        if (holder[came.at]) you = me ? kid(holder[came.at], me, came.at) : node('', holder[came.at], came.at);
        else { let up = null; (came.hands || [came]).forEach(h => { const n = node(h.who, up, up ? up.ats[0].at : ''); n.ats.push(h); up = n; }); you = node(me, up, came.at); whole = false; }
      }
      if (!you && me) each(root, n => { if (!you && n !== root && same(n.who, me)) you = n; });
      if (!you) you = node(me, root, '');
    }
    const up = []; for (let n = you; n; n = n.up) up.unshift(n);
    return { root, you, up, whole, shares: Object.keys(holder).length };
  }
  const reading = o => Promise.all([K.json('/api/mirrors?family=string'), K.json('/api/mirrors?family=' + encodeURIComponent(K.fam())), window.siteValue.came()]).then(([s, m, came]) => s && s.mirrors ? { t: tree(s.mirrors, came, o.maker), M: (m && m.mirrors) || {} } : null);

  /* ── drawing ── */
  const plain = (name, kind) => `<i class="${kind}">${kind === 'next' ? '?' : kind === 'more' ? esc(name) : esc(String(name || 'You').charAt(0).toUpperCase())}</i>`;
  const WORDS = ['none', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times'], times = n => WORDS[n] || n + ' times';
  function paint(F) {
    const D = F.data, el = F.el, o = F.o; if (!D) { el.hidden = true; return; }
    const { root, you, up, whole, shares } = D.t, given = window.siteValue.mine(), mine = given !== null ? String(given) : number(D.M, you.who), open = mine !== '', face = (n, k) => `<span class="hd-f" aria-hidden="true">${(window.siteHands.face || plain)(n, k)}</span>`, lead = you === root;
    let left = F.all ? 1e9 : MOST, veiled = 0, cut = 0, any = 0;
    const num = n => { const v = n === you ? mine : number(D.M, n.who); if (v === '') return ''; any = 1; if (!open) { veiled = 1; return '<span class="hd-n" role="img" aria-label="They’ve given it a number"></span>'; } return `<span class="hd-n" aria-label="gave it ${esc(v)}">${esc(v)}</span>`; };
    const name = n => { const kind = n === you ? 'you' : n === root ? 'maker' : 'other', call = n === you ? 'You' : n === root ? o.name : n.who, s = n.ats[n.ats.length - 1], a = s && n !== you ? `<a href="${K.SITE}/string/${s.at}" target="_blank" rel="noopener">${esc(call)}</a>` : esc(call); return [kind, `<b>${a}</b>${n === root && o.what ? ', ' + esc(o.what) : ''}`]; };
    /* what they said to whoever's next, unless it was the page's own words */
    const said = (n, next) => { const s = next && next.via && n.ats.find(x => x.at === next.via), w = s && s.why.replace(/\s+/g, ' ').trim(); return w && w !== o.line ? `<em>“${esc(w.length > 110 ? w.slice(0, 102).replace(/\s+\S*$/, '') + '…' : w)}”</em>` : ''; };
    const row = (n, next, more) => { const [kind, who] = name(n); left--; return `<li class="hd-r ${kind}${next && !next.via ? ' found' : ''}${more ? ' has' : ''}">${face(n.who, kind)}<span class="hd-t">${who}${n === you && lead ? '' : said(n, next)}</span>${num(n)}${more || ''}</li>`; };
    /* somebody who reached one person goes straight on down, and somebody who reached more has a branch for each */
    const branch = kids => { const L = kids.filter(() => left > 0); let h = ''; L.forEach(k => { if (left > 0) h += `<li${k.via ? '' : ' class="found"'}><ol class="hd-l">${down(k)}</ol></li>`; else cut += size(k); }); cut += kids.slice(L.length).reduce((a, k) => a + size(k), 0); return h && `<ol class="hd-s">${h}</ol>`; };
    const size = n => { let c = 0; each(n, () => c++); return c; };
    const down = n => { let h = ''; for (;;) { const k = n.kids; if (left <= 0) { cut += size(n); return h; } if (k.length === 1) { h += row(n, k[0]); n = k[0]; continue; } if (!k.length) return h + row(n); left--; const b = branch(k); left++; return h + row(n, null, b); } };
    /* down to the reader. A line too long for a phone keeps both its ends */
    let h = ''; const top = up.slice(0, -1), long = !F.all && top.length > 7, gap = top.length - 5;
    top.forEach((n, i) => { if (long && i > 1 && i < top.length - 3) { if (i === 2) h += `<li class="hd-r">${face('+' + gap, 'more')}<span class="hd-t"><button type="button" class="hd-m" data-do="all">and ${gap} more people</button></span></li>`; return; } h += row(n, up[i + 1]); });
    const passed = you.ats.length || F.passed, next = `<li class="hd-r next">${face('', 'next')}<span class="hd-t">${passed ? '<b>Whoever you sent it to</b><em>Their name shows here once they’ve said something back.</em>' : '<b>Who’s next?</b>'}</span></li>`;
    h += you.kids.length ? down(you) : row(you, { via: 1 }) + next;
    /* everybody else */
    const seen = {}, others = {}; up.forEach(n => { seen[low(n.who)] = 1; }); each(you, n => { seen[low(n.who)] = 1; }); if (whole) each(root, n => { if (!seen[low(n.who)]) others[low(n.who)] = 1; });
    const far = Object.keys(others).length, was = el.querySelector('details'), wide = was && was.open; let rest = '';
    if (far && !lead) { left = F.all ? 1e9 : MOST; const keep = cut; cut = 0; rest = `<details class="after"${wide ? ' open' : ''}><summary>${far === 1 ? 'One other person has had it' : far + ' other people have had it'}</summary><ol class="hd-l">${down(root)}</ol>${cut ? `<p>And ${cut} more.</p>` : ''}</details>`; cut = keep; }
    const T = lead ? (you.kids.length ? 'Where it’s gone' : 'It starts with you') : 'How it got to you';
    const P = lead ? (you.kids.length ? `It’s been passed on ${times(shares)}.` : passed ? '' : 'Nobody’s passed it on yet. When they do, their names show here.') : !whole ? '' : !up[up.length - 1].via && you.up === root ? 'You found it for yourself, so if you pass it on, a new line begins with you.' : '';
    const html = `<h3 class="big">${T}</h3>${P ? `<p class="hd-p">${P}</p>` : ''}<p class="hd-k" aria-hidden="true"><span class="s">sharing</span>${any ? '<span class="v">valuation</span>' : ''}</p><ol class="hd-l">${h}</ol>${cut ? `<p class="hd-p"><button type="button" class="hd-m" data-do="all">and ${cut} more people</button></p>` : ''}${veiled ? `<p class="hd-p">You’ll see their numbers once you’ve given ${o.first ? `<a href="${esc(o.first)}">yours</a>` : 'yours'}.</p>` : ''}${rest}`;
    el.hidden = false; if (F.was !== html) { F.was = html; el.innerHTML = html; }
  }
  function draw(el) {
    if (!el || el.__hd) return el && el.__hd; style(); el.classList.add('hd');
    const d = el.dataset, F = el.__hd = { el, o: { maker: d.maker || '', name: d.makerName || d.maker || 'Whoever made it', what: d.makerWhat || '', first: d.first || '', line: (d.line || '').trim() }, data: null, passed: false, all: false };
    el.hidden = true; if (K.local()) return F;
    el.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-do="all"]'); if (b) { F.all = true; paint(F); } });
    ALL.push(F); again(F); return F;
  }
  const again = F => reading(F.o).then(d => { if (d) F.data = d; paint(F); }, () => paint(F));
  const ours = e => !e.detail || !e.detail.family || e.detail.family === K.fam();
  addEventListener('site:value', e => { if (ours(e)) ALL.forEach(F => { paint(F); again(F); }); });
  addEventListener('site:passed', e => { if (ours(e)) ALL.forEach(F => { F.passed = !!(e.detail && e.detail.at); paint(F); again(F); setTimeout(() => again(F), 4000); }); });
  addEventListener('site:who', () => ALL.forEach(F => { F.passed = false; again(F); }));
  window.siteHands = { draw, read: el => reading((el && el.__hd ? el.__hd : { o: { maker: '' } }).o), face: null };
  const go = () => document.querySelectorAll('[data-hands]').forEach(draw);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
})();
