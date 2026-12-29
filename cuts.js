/* cuts.js — A PAGE IN PARTS, CUT WHERE ONE GIVES WAY TO THE NEXT.
 *
 * Some proposals come in parts that ask different things of a reader. Between two parts stands a turn (function:proposal
 * 2.1): a line right across the page, its question above it and a pair of scissors at its end. Cut along it, by a tap or by
 * hand, and the page parts, and what the turn has to say shows between the two sheets. Whoever knows the way walks straight
 * past. David, 27 December 2026: 'the person cuts and then separates that section, the meta level pops out', and that these
 * be 'a kind of default methodology in terms of the snazzy page'. The scissors came first to /our-story and
 * /blips-and-levels, each by its own hand; this is the one copy, for every page after them.
 *
 * A PAGE WRITES A PLAIN SECTION, which reads whole where this file never runs, and loads this file at its foot, after its
 * own words and before its own script:
 *
 *   <section data-step="1.111" data-cut="value" data-behind="solid" data-ahead="dashed">
 *     <h2 data-sp="1.111" data-part="title">Who’s doing the maths?</h2>
 *     <div> what shows between the sheets: a drawing, the words, the question's card </div>
 *   </section>
 *
 *   data-cut      'value' at the first cut, which asks what the page has been worth so far, a number and a line if they
 *                 like, and thanks whoever passed it to them (value.js); 'share' at the second, which passes it on, with a
 *                 line of their own (pass-on.js). Both land in the reader's own mirrors on the beach, and at the first, once
 *                 theirs is said, everybody's stands there (David, 29 December 2026: 'the operational version of the first
 *                 cut, for any proposal with parts like this', and the second 'the same'). At a third, where
 *                 the parts are over, 'do': what the reader will do, and what somebody else could (doing.js), landing at the 8
 *                 and the 6 of the turn, whose address is the section's data-step. Empty for a cut that asks for none of
 *                 them. The asking stands in the page's own element marked data-ask, its words the page's, else just
 *                 before the question's card (.decide, .card or [data-decide]) in this file's own words; data-line on it is
 *                 what the second cut's box starts with
 *   data-behind, data-ahead   how the two edges are drawn: solid, dashed, dotted or chalk, as each part's own lines are
 *   data-go       on a button or a link inside: shuts the cut and goes on, to the place it names ('#test') or past the line
 *
 * THE LOOK IS THE PAGE'S, by these properties on the section: --cut-ink the line, and --cut-ink-ahead the half of it that
 * belongs to the part ahead, where that part has an ink of its own, --cut-under what lies beneath the paper,
 * --cut-text the words there, --cut-below the paper ahead, --cut-blade and --cut-handle the scissors, --cut-pad and
 * --cut-max the page's own margins. Type is the page's; everything else is overridden by an ordinary rule.
 *
 * It shuts from above and from below, opens at once where motion is off, works by keyboard as any drop-down does, and
 * opens with the rest where a page opens everything (data-open-all). A heading in the page's own words is only moved, never
 * copied, so a page that repaints its words from the beach goes on doing so.
 *
 * window.siteCuts: lay(section) · all() · open(section) · shut(section) · goOn(section, '#where') · said(section, words).
 * 'cut:open' and 'cut:shut' fire on the section. */
(function () {
  'use strict';
  if (window.siteCuts) return;
  const root = document.documentElement, STILL = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('still'), LAID = new Map(), BLADES = 5, Y = 20;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), f2 = v => (Math.round(v * 100) / 100).toString(), el = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html) e.innerHTML = html; return e; };
  const SNIPS = '<svg class="cut-sn" viewBox="0 0 50 40" width="48" height="38" aria-hidden="true"><rect width="50" height="40" fill="transparent" stroke="none"/><g class="cut-bl a"><circle cx="8.5" cy="9" r="5.8"/><path d="M13.5 12.5L46 27"/></g><g class="cut-bl b"><circle cx="8.5" cy="31" r="5.8"/><path d="M13.5 27.5L46 13"/></g></svg>';
  const LINE = '<svg class="cut-ln" aria-hidden="true"><path class="wedge"/><path class="up"/><path class="low"/><path class="on1"/><path class="on2"/></svg>';

  const CSS = `
.cut{display:block;position:relative;padding:34px 0 0;color:var(--cut-ink,inherit)}
.cut .cut-d{margin:0;padding:0;border:0;background:none}
.cut .cut-d>summary{display:block;margin:0;padding:0;min-height:0;list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cut .cut-d>summary::-webkit-details-marker{display:none}.cut .cut-d>summary::before,.cut .cut-d>summary::after{display:none;content:none}
.cut .cut-d>summary:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
.cut .cut-q{display:flex;align-items:center;gap:12px;box-sizing:border-box;max-width:var(--cut-max,1240px);margin:0 auto;padding:4px var(--cut-pad,max(4vw,16px)) 0}
.cut .cut-q>:first-child{margin:0;padding:0;border:0;font-size:17px;font-weight:600;line-height:1.25;letter-spacing:normal;text-wrap:balance}
.cut .cut-ch{flex:none;width:9px;height:9px;margin:0 6px 5px auto;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);opacity:.6;transition:transform .2s}
.cut .cut-d[open]>summary .cut-ch{transform:rotate(225deg);margin-bottom:-4px}
.cut .cut-row{display:block;position:relative;height:40px;background:linear-gradient(transparent ${Y}px,var(--cut-below,transparent) ${Y}px)}
.cut .cut-d[open]>summary .cut-row{background:linear-gradient(transparent ${Y}px,var(--cut-under,#14283c) ${Y}px)}
.cut .cut-ln{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.cut .cut-ln path{fill:none;stroke:var(--cut-ink,currentColor);stroke-width:2}.cut .cut-ln .low,.cut .cut-ln .on2{stroke:var(--cut-ink-ahead,var(--cut-ink,currentColor))}.cut .cut-ln .wedge{fill:var(--cut-under,#14283c);stroke:none}
.cut .cut-ln.open .wedge,.cut .cut-ln.open .low{display:none}
.cut[data-behind="dashed"] .cut-ln .up,.cut[data-behind="dashed"] .cut-ln .on1,.cut[data-ahead="dashed"] .cut-ln .low,.cut[data-ahead="dashed"] .cut-ln .on2{stroke-dasharray:7 5}
.cut[data-behind="dotted"] .cut-ln .up,.cut[data-behind="dotted"] .cut-ln .on1,.cut[data-ahead="dotted"] .cut-ln .low,.cut[data-ahead="dotted"] .cut-ln .on2{stroke-width:3;stroke-dasharray:0 6.5;stroke-linecap:round}
.cut[data-behind="chalk"] .cut-ln .up,.cut[data-behind="chalk"] .cut-ln .on1,.cut[data-ahead="chalk"] .cut-ln .low,.cut[data-ahead="chalk"] .cut-ln .on2{stroke-width:3.4;stroke-dasharray:31 1.5 9 1 47 2 17 1.5;opacity:.85}
.cut .cut-sn{position:absolute;left:0;top:1px;fill:none;stroke:var(--cut-blade,#6f8190);stroke-width:3;stroke-linecap:round;cursor:ew-resize;touch-action:pan-y}
.cut .cut-sn circle{stroke:var(--cut-handle,#e4703a);stroke-width:3.2}
.cut .cut-bl{transform-origin:26px 20px}.cut .cut-bl.a{transform:rotate(var(--bl,0deg))}.cut .cut-bl.b{transform:rotate(calc(-1*var(--bl,0deg)))}
@media (hover:hover){.cut .cut-d:not([open])>summary:hover .cut-q>:first-child{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px}}
.cut .cut-said{display:block;background:var(--cut-below,transparent)}.cut .cut-said>span{display:block;box-sizing:border-box;max-width:var(--cut-max,1240px);margin:0 auto;padding:0 var(--cut-pad,max(4vw,16px)) 6px;font-size:14px;line-height:1.3;opacity:.8}
.cut .cut-said[hidden],.cut .cut-d[open]>summary .cut-said{display:none}
.cut .cut-gap{position:relative;background:var(--cut-under,#14283c);color:var(--cut-text,#eef4f9);--sv-ground:var(--cut-under,#14283c)}
.cut .cut-gap::before{content:'';position:absolute;inset:0 0 2px;pointer-events:none;box-shadow:inset 0 -18px 16px -15px rgba(0,0,0,.7)}
.cut .cut-gap::after{content:'';display:block;height:0;border-bottom:2px solid var(--cut-ink-ahead,var(--cut-ink,currentColor))}
.cut[data-ahead="dashed"] .cut-gap::after{border-bottom-style:dashed}.cut[data-ahead="dotted"] .cut-gap::after{border-bottom-style:dotted;border-bottom-width:3px}
.cut .cut-in{position:relative;box-sizing:border-box;max-width:var(--cut-max,1240px);margin:0 auto;padding:8px var(--cut-pad,max(4vw,16px)) 30px}
.cut .cut-ask{margin:22px 0;padding:16px 0 18px;border:solid;border-color:color-mix(in srgb,currentColor 34%,transparent);border-width:1.5px 0}
.cut .cut-ask>h3{margin:0 0 4px;font-size:17px;line-height:1.3}.cut .cut-ask>p{margin:0 0 14px}
.cut .cut-share{display:inline-flex;align-items:center;gap:9px;min-height:44px;box-sizing:border-box;padding:9px 18px 9px 15px;border-radius:999px;background:var(--cut-text,#eef4f9);color:var(--cut-under,#14283c);font-weight:650;line-height:1.2;text-decoration:none}
.cut .cut-share svg{width:18px;height:18px;flex:none}.cut .cut-share:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.cut button.cut-shut{display:inline-block;margin:14px 0 0;padding:8px 0;min-height:44px;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
@media (min-width:900px){.cut .cut-q>:first-child{font-size:19px}.cut .cut-in{padding-top:14px;padding-bottom:40px}}
@media (prefers-reduced-motion:reduce){.cut *{transition:none!important}}`;
  let styled = false;
  function style() { if (styled) return; styled = true; (document.head || root).appendChild(el('style', '', CSS)); }

  /* the asking, in the page's own element or in a plain one of ours: a value at the first cut, a share at the second. Each
     looks back at what the reader has just been through, so it stands before the question, which looks ahead */
  const UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.8M7.6 8 12 3.6 16.4 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SAYS = { value: '<h3>Please value this page</h3><p>What has it been worth to you so far, from 0 to 10?</p>', share: '<h3>Please share it forward</h3><p>Did anybody come to mind while you were reading? Send it to them, with a line on why.</p>', do: '<h3>What will you do?</h3><p>Everybody who reads this comes to this place, before you or after you. Whoever’s next will find what you say here.</p>' };
  /* the page's own address, and the String beside it: a private copy of a page has neither, so it sends you to the site's */
  const SITE = 'https://happyseaurchin.com', FAM = root.getAttribute('data-proposal') || root.getAttribute('data-family'), COPY = () => !!window.__PREVIEW__;
  const here = () => window.siteShareUrl && !COPY() ? window.siteShareUrl() : (document.querySelector('link[rel="canonical"]') || {}).href || (COPY() && FAM ? SITE + '/' + FAM : location.href.split('#')[0]);
  const send = a => { a.href = (COPY() ? SITE : '') + '/string?add=' + encodeURIComponent(here()); };
  const LOADING = {};
  const script = (src, name) => window[name] ? Promise.resolve(window[name]) : LOADING[src] || (LOADING[src] = new Promise((ok, no) => { const s = el('script'); s.src = src; s.async = true; s.onload = () => window[name] ? ok(window[name]) : no(); s.onerror = () => { LOADING[src] = null; no(); }; (document.head || root).appendChild(s); }));
  const valued = () => script('/value.js', 'siteValue'), passed = () => valued().then(() => script('/pass-on.js', 'sitePassOn')), doing = () => valued().then(() => script('/doing.js', 'siteDoing'));
  function asking(sec, under) {
    const kind = sec.getAttribute('data-cut'); if (!SAYS[kind]) return null;
    let ask = under.querySelector('[data-ask]');
    if (!ask) { ask = el('div', '', SAYS[kind]); ask.setAttribute('data-ask', kind); const card = under.querySelector('[data-decide], .decide, .card'); if (card) card.parentNode.insertBefore(ask, card); else under.appendChild(ask); }
    ask.classList.add('cut-ask');
    const slot = el('div'); ask.appendChild(slot);
    if (kind === 'value') return () => valued().then(v => { v.panel(slot, { words: true }); }, () => { ask.hidden = true; });
    if (kind === 'do') { const at = sec.getAttribute('data-step') || '', dig = at.includes('.') ? at : at + '.', left = el('div'); ask.appendChild(left); if (!/^\d+(\.\d+)?$/.test(at)) { ask.hidden = true; return null; } return () => doing().then(d => { d.panel(slot, { will: dig + '8', idea: dig + '6' }); d.ideas(left); }, () => { ask.hidden = true; }); }
    /* where the form can't be had, as in a private copy without it, the way on is the String's own box */
    const plain = () => { const a = el('a', 'cut-share', UP + '<span>Share it forward</span>'); send(a); if (COPY()) { a.target = '_blank'; a.rel = 'noopener'; } a.addEventListener('click', () => send(a)); slot.appendChild(a); };
    return () => passed().then(p => { p.panel(slot, { line: ask.getAttribute('data-line') || '', go: 'Share it forward' }); }, plain);
  }

  function lay(sec) {
    if (LAID.has(sec)) return LAID.get(sec); style();
    const kids = [...sec.childNodes], head = sec.querySelector('h1, h2, h3, h4, [data-part="title"]'); if (!head) return null;
    const d = el('details', 'cut-d'), sum = el('summary'), q = el('span', 'cut-q'), row = el('span', 'cut-row', LINE + SNIPS), said = el('span', 'cut-said', '<span></span>'), gap = el('div', 'cut-gap'), under = el('div', 'cut-in'), shutb = el('button', 'cut-shut', 'Close it');
    d.setAttribute('data-open-all', ''); d.setAttribute('data-words-keep', ''); said.hidden = true; shutb.type = 'button';
    /* the question goes above the line, and everything else beneath the paper: moved, never copied */
    let top = head; while (top.parentNode !== sec) top = top.parentNode;
    q.append(top, el('i', 'cut-ch')); q.lastChild.setAttribute('aria-hidden', 'true'); kids.forEach(k => { if (k !== top) under.appendChild(k); });
    sum.append(q, row, said); gap.appendChild(under); d.append(sum, gap); sec.appendChild(d); sec.classList.add('cut');
    if (!sec.hasAttribute('aria-label') && !sec.hasAttribute('aria-labelledby')) sec.setAttribute('aria-label', 'Between two parts');
    let ready = asking(sec, under); under.appendChild(shutb);

    const ln = row.querySelector('.cut-ln'), sn = row.querySelector('.cut-sn'), P = {}; ['wedge', 'up', 'low', 'on1', 'on2'].forEach(k => { P[k] = ln.querySelector('.' + k); });
    let p = 0, cut = false, busy = false, moving = null;
    const fire = n => sec.dispatchEvent(new CustomEvent(n, { bubbles: true }));
    const ends = () => { const b = row.getBoundingClientRect(), m = Math.max(0, top.getBoundingClientRect().left - b.left); return [b.width, m, b.width - m - 48]; };
    /* the upper sheet stays where it is, and the lower one sags away behind the blades. Left of them the line is two edges, right of them it's still one line, half drawn as each part is */
    function draw() {
      const [w, a, b] = ends(), x = p <= 0 ? 0 : p >= 1 ? w : a + 24 + (b - a) * p, s = cut ? 3.4 : Math.min(11, 11 * p * 2.4);
      P.wedge.setAttribute('d', x ? cut ? `M0 ${Y}H${f2(w)}V${Y + s}H0Z` : `M0 ${Y}H${f2(x)}L0 ${f2(Y + s)}Z` : 'M0 0'); P.up.setAttribute('d', x ? `M0 ${Y}H${f2(x)}` : 'M0 0'); P.low.setAttribute('d', x ? cut ? `M0 ${Y + s}H${f2(w)}` : `M${f2(x)} ${Y}L0 ${f2(Y + s)}` : 'M0 0');
      P.on1.setAttribute('d', x < w / 2 ? `M${f2(x)} ${Y}H${f2(w / 2)}` : 'M0 0'); P.on2.setAttribute('d', x < w ? `M${f2(Math.max(x, w / 2))} ${Y}H${f2(w)}` : 'M0 0'); sn.style.transform = `translateX(${f2(a + (b - a) * p)}px)`; ln.classList.toggle('open', d.open);
    }
    const snip = k => sn.style.setProperty('--bl', f2(Math.abs(Math.cos(k * Math.PI)) * 9 - 3) + 'deg');
    const each = f => { const g = now => { if (f(now) !== false) requestAnimationFrame(g); }; requestAnimationFrame(g); };
    /* cut from where the blades are to the end, then part the sheets */
    function run() { const from = p, ms = clamp(420 + row.clientWidth * .75, 620, 1150) * (1 - from), t0 = performance.now(); busy = true; each(now => { const t = clamp((now - t0) / ms, 0, 1); p = from + (1 - from) * t; snip(p * BLADES); draw(); if (t < 1) return true; busy = false; done(); return false; }); }
    function back() { const from = p, t0 = performance.now(); each(now => { const t = clamp((now - t0) / 260, 0, 1); p = from * (1 - t); snip(p * BLADES); draw(); return t < 1; }); }
    function done() { p = 1; cut = true; snip(0); sec.classList.add('fresh'); part(true); }
    /* the sheets come apart, or back together */
    function part(open) {
      if (moving) moving.cancel(); if (open) { d.open = true; if (ready) { const r = ready; ready = null; r(); } } draw(); fire(open ? 'cut:open' : 'cut:shut'); const hgt = gap.scrollHeight;
      if (STILL || !gap.animate || !hgt) { d.open = open; return draw(); }
      gap.style.overflow = 'hidden'; const a = moving = gap.animate(open ? [{ height: '0px' }, { height: hgt + 'px' }] : [{ height: hgt + 'px' }, { height: '0px' }], { duration: open ? 560 : 300, easing: 'cubic-bezier(.25,.8,.3,1)' });
      a.onfinish = () => { moving = null; gap.style.overflow = ''; if (!open) { d.open = false; draw(); } };
    }
    function shut() { if (moving) moving.cancel(); moving = null; gap.style.overflow = ''; if (!d.open) return; d.open = false; draw(); fire('cut:shut'); }
    /* shut from below, the upper sheet comes down to meet the lower one, so that what's under the finger stays there */
    shutb.addEventListener('click', () => {
      const y0 = sec.getBoundingClientRect().bottom, t0 = performance.now(); root.style.overflowAnchor = 'none'; part(false);
      const hold = now => { const dy = sec.getBoundingClientRect().bottom - y0; if (Math.abs(dy) > .5) window.scrollBy({ top: dy, behavior: 'instant' }); if (now - t0 < 420) requestAnimationFrame(hold); else { root.style.overflowAnchor = ''; sum.focus({ preventScroll: true }); } }; hold(t0);
    });
    let sx = 0, held = false, moved = false, sp = 0;
    sum.addEventListener('click', e => { if (e.target.closest('a')) return; e.preventDefault(); if (moved) { moved = false; return; } if (busy) return; if (d.open) return part(false); if (cut) return part(true); if (STILL) return done(); run(); });
    sn.addEventListener('pointerdown', e => { if (cut || busy || STILL || e.button) return; held = true; moved = false; sx = e.clientX; sp = p; try { sn.setPointerCapture(e.pointerId); } catch (x) { /* the tap still works */ } });
    sn.addEventListener('pointermove', e => { if (!held) return; const [, a, b] = ends(), to = clamp(sp + (e.clientX - sx) / (b - a), 0, 1); if (Math.abs(e.clientX - sx) > 5) moved = true; if (!moved || to <= p) return; p = to; snip(p * BLADES * 2.2); draw(); if (p >= .985) { held = false; done(); } });
    const up = () => { setTimeout(() => { moved = false; }, 60); if (!held) return; held = false; if (!moved) return; if (p > .12) run(); else back(); };
    sn.addEventListener('pointerup', up); sn.addEventListener('pointercancel', up);
    /* opened by the page, with everything else on it */
    d.addEventListener('toggle', () => { if (d.open && !cut && !busy) { p = 1; cut = true; fire('cut:open'); } if (d.open && ready) { const r = ready; ready = null; r(); } draw(); });
    under.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (!g) return; e.preventDefault(); goOn(sec, g.getAttribute('data-go')); });
    /* once, when the line first comes into view, the blades open and shut, to show what it is */
    if (!STILL && window.IntersectionObserver) { const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || cut || p) return; seen.disconnect(); setTimeout(() => { const t0 = performance.now(); each(now => { const t = (now - t0) / 760; if (t >= 1 || p || cut) { if (!busy && !held) snip(0); return false; } snip(t * 2); return true; }); }, 250); }), { threshold: 1 }); seen.observe(row); }
    if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(row); else addEventListener('resize', draw);
    snip(0); draw(); const L = { sec, d, open: () => { if (d.open || busy) return; cut || STILL ? (cut = true, p = 1, part(true)) : run(); }, shut, said: t => { said.hidden = !t; said.firstChild.textContent = t || ''; } }; LAID.set(sec, L); return L;
  }

  const of = s => LAID.get(typeof s === 'string' ? document.querySelector(s) : s) || null;
  function goTo(t) { if (!t) return; const dd = t.closest('details'), hd = t.matches('details, .cut') ? t.querySelector('summary') : t.querySelector('h2, h3') || t; if (dd) dd.open = true; if (hd.tagName !== 'SUMMARY') hd.tabIndex = -1; t.scrollIntoView({ behavior: STILL ? 'auto' : 'smooth', block: 'start' }); hd.focus({ preventScroll: true }); }
  /* going on shuts the line behind you */
  function goOn(sec, where) { const L = of(sec); if (L) L.shut(); goTo(where ? document.querySelector(where) : L ? L.sec : null); }
  const all = () => [...document.querySelectorAll('section[data-cut]')].forEach(s => { try { lay(s); } catch (e) { if (window.console) console.error(e); } });
  window.siteCuts = { lay, all, open: s => { const L = of(s); if (L) L.open(); }, shut: s => { const L = of(s); if (L) L.shut(); }, goOn, said: (s, t) => { const L = of(s); if (L) L.said(t); } };
  all(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all);
})();
