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
 *   data-cut      'value' at the first cut, which asks for an initial evaluation, a number and a line if they like, to be
 *                 changed whenever they like, and thanks whoever passed it to them (value.js); 'share' at the second, which
 *                 passes it on, with a line of their own (pass-on.js). Both land in the reader's own mirrors on the beach, and
 *                 at the first, once theirs is said, everybody's stands there (David, 29 December 2026: 'the operational
 *                 version of the first cut, for any proposal with parts like this', and the second 'the same'). Those are the
 *                 only two that are cut. THREE PARTS HAVE TWO CROSSINGS (his slide of 2022, and his words that evening: the
 *                 first is judgement, the second the economic, and the third part is 'a unique space beyond' both), so where
 *                 the parts are over, 'do' is no cut: it stands open, with no line and no scissors, and holds what other
 *                 people would do and what the reader would (doing.js), landing at the 8 and the 6 of the turn, whose address
 *                 is the section's data-step; data-who on it says who somebody is, 'keel=the AI that made this page'. Empty
 *                 for a cut that asks for none of them. The asking stands in the page's own element marked data-ask, its words the page's, else just
 *                 before the question's card (.decide, .card or [data-decide]) in this file's own words; data-line on it is
 *                 what the second cut's box starts with
 *   data-plain    the asking and nothing more: at the first cut ten squares, 1 to 10, a comment and Send; at the second a comment
 *                 and Share. The page's question above the line is all the words there are, unless it writes a [data-ask] of its
 *                 own, and the line itself shuts it. David, 31 December 2026: 'Don't belabor the cut. I think there's too many
 *                 options given in the cut. So just nice and clear, 1 to 10, and then comment. That's it. And just share. That's
 *                 it.' First on /why-peace-has-not-lasted; every other cut is as it was
 *   data-behind, data-ahead   how the two edges are drawn: solid, dashed, dotted or chalk, as each part's own lines are
 *   data-go       on a button or a link inside: shuts the cut and goes on, to the place it names ('#test') or past the line
 *   data-before   on an element of the section: it stays above the line, before the question, and says what the cut is for
 *   data-after    on a drop-down inside: it opens by itself once the reader has done what the cut asks, and says what this does.
 *                 The two together are how /trifecta explains the scissors, each cut just before it's made and just after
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
 * AND A PAGE NEEDN'T WRITE THEM. A family's law ends its 2 by naming its turns, in order: 'turns: 1.111; 1.1111111; 1.11112'.
 * Where a page that loads this file has no section of its own at one of those addresses, the cut is laid for it out of the
 * turn's own words on the beach, between the steps it stands between, in the page's own two colours the other way about. So a
 * proposal has its cuts by being written, a page put up before there were any has them by loading this file, and a third can be
 * added to a page that only wrote two (David, 29 December 2026: 'so that new proposals can include them automatically'). The
 * first asks for a value and the second for a share, where the turn's 6 stands; the third isn't a cut, and asks what they'd do. A turn that
 * asks something else says so after its address: '1.111 do', or 'none'; and 'plain' after that, '1.111 value plain', asks as data-plain does. A question at its 8 takes a tap and no words, since a
 * cut has one box and that's the asking's. A 2 that opens THE FIRST CUT, THE SECOND CUT or BEFORE YOU CUT stands above the line, and the 7 opens once it's done. data-cuts="own" on <html> leaves them all to the page. The plain page of any
 * proposal draws its own, from the same words (proposal.html).
 *
 * WHAT THEY'RE FOR stands at the foot of the page, 'What are the scissors for?', going to /trifecta, laid by this file wherever there's a
 * cut that asks for a value or a share; the pen's window says it too (theme.js, BUILDER). data-cuts-why="off" on <html> leaves it out.
 *
 * ONCE SHUT, the line says what the reader did there: 'You gave it 8.' The section has data-done from then on, and says so once
 * with 'cut:done', which is how /trifecta opens its third part when both have been made.
 *
 * window.siteCuts: lay(section) · all() · open(section) · shut(section) · goOn(section, '#where') · said(section, words) ·
 * turnsOf(law, spine). 'cut:open', 'cut:shut' and 'cut:done' fire on the section, and 'cuts:laid' on window. */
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
.cut[data-plain] .cut-ask{margin:4px 0 0;padding:0;border:0}.cut[data-plain] .cut-in{padding-bottom:26px}
.cut .cut-share{display:inline-flex;align-items:center;gap:9px;min-height:44px;box-sizing:border-box;padding:9px 18px 9px 15px;border-radius:999px;background:var(--cut-text,#eef4f9);color:var(--cut-under,#14283c);font-weight:650;line-height:1.2;text-decoration:none}
.cut .cut-share svg{width:18px;height:18px;flex:none}.cut .cut-share:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.cut .cut-before{box-sizing:border-box;max-width:var(--cut-max,1240px);margin:0 auto 18px;padding:0 var(--cut-pad,max(4vw,16px))}.cut.laid .cut-before h3{margin:0 0 4px;font-size:17px;line-height:1.3}.cut.laid .cut-before p{margin:0;max-width:64ch}
.cut.laid .cut-words p{margin:0 0 12px;max-width:64ch}.cut.laid .cut-words h3{margin:18px 0 4px;font-size:17px;line-height:1.3}.cut.laid .cut-words a{color:inherit}
.cut.laid .cut-words>details{border-top:1.5px solid color-mix(in srgb,currentColor 34%,transparent)}.cut.laid .cut-words>details>summary{padding:11px 0;cursor:pointer;font-weight:650}
.cut .cut-taps{display:flex;flex-wrap:wrap;gap:8px;margin:0}.cut .cut-taps button{box-sizing:border-box;min-height:46px;margin:0;padding:9px 18px;border:1.5px solid currentColor;border-radius:999px;background:none;color:inherit;font:inherit;font-weight:700;font-size:max(16px,1em);line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cut .cut-taps button[aria-pressed="true"]{background:currentColor}.cut .cut-taps button[aria-pressed="true"]>*{color:var(--sv-ground,#fff)}.cut .cut-taps button:focus-visible{outline:2px solid currentColor;outline-offset:3px}.cut [data-decide]{margin:4px 0 20px}
.cut button.cut-shut{display:inline-block;margin:14px 0 0;padding:8px 0;min-height:44px;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.cut.cut-table{padding:0}.cut-table>.cut-gap::before,.cut-table>.cut-gap::after{display:none}.cut-table>.cut-gap>.cut-in{padding-top:30px;padding-bottom:34px}.cut-table>.cut-gap>.cut-in>h2{margin:0;font-size:clamp(25px,6.6vw,36px);line-height:1.12;text-wrap:balance}.cut-table .cut-ask{margin:18px 0 22px;padding:0;border:0}
@media (min-width:900px){.cut .cut-q>:first-child{font-size:19px}.cut .cut-in{padding-top:14px;padding-bottom:40px}}
p.cut-why{max-width:none;margin:0 0 20px}p.cut-why a{display:inline-flex;align-items:center;gap:11px;min-height:46px;color:inherit;font-weight:700;text-decoration:none}p.cut-why a span{text-decoration:underline;text-underline-offset:4px}
.cut-why .cut-wsn{flex:none;width:32px;height:26px;overflow:visible}.cut-why .cut-wsn g>*{fill:none;stroke:currentColor;stroke-width:3.400;stroke-linecap:round}
@media (prefers-reduced-motion:reduce){.cut *{transition:none!important}}`;
  let styled = false;
  function style() { if (styled) return; styled = true; (document.head || root).appendChild(el('style', '', CSS)); }

  /* the asking, in the page's own element or in a plain one of ours: a value at the first cut, a share at the second. Each
     looks back at what the reader has just been through, so it stands before the question, which looks ahead */
  const UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.8M7.6 8 12 3.6 16.4 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SAYS = { value: '<h3>What’s your initial evaluation, from 0 to 10?</h3><p>It’s for what you’ve seen so far. You can change it at any time, and your words with it: just come back here.</p>', share: '<h3>Please share it forward</h3><p>Did anybody come to mind while you were reading? Send it to them, with a line on why.</p>', do: '' };
  /* the page's own address, and the String beside it: a private copy of a page has neither, so it sends you to the site's */
  const SITE = 'https://happyseaurchin.com', fam = () => root.getAttribute('data-proposal') || root.getAttribute('data-family') || (window.siteDoorFamily && (window.siteDoorFamily() || {}).name) || '', COPY = () => !!window.__PREVIEW__;
  const here = () => window.siteShareUrl && !COPY() ? window.siteShareUrl() : (document.querySelector('link[rel="canonical"]') || {}).href || (COPY() && fam() ? SITE + '/' + fam() : location.href.split('#')[0]);
  const send = a => { a.href = (COPY() ? SITE : '') + '/string?add=' + encodeURIComponent(here()); };
  const LOADING = {};
  const script = (src, name) => window[name] ? Promise.resolve(window[name]) : LOADING[src] || (LOADING[src] = new Promise((ok, no) => { const s = el('script'); s.src = src; s.async = true; s.onload = () => window[name] ? ok(window[name]) : no(); s.onerror = () => { LOADING[src] = null; no(); }; (document.head || root).appendChild(s); }));
  const valued = () => script('/value.js', 'siteValue'), passed = () => valued().then(() => script('/pass-on.js', 'sitePassOn')), doing = () => valued().then(() => script('/doing.js', 'siteDoing'));
  function asking(sec, under) {
    const kind = sec.getAttribute('data-cut'), plain = sec.hasAttribute('data-plain'); if (!(kind in SAYS)) return null;
    let ask = under.querySelector('[data-ask]');
    if (!ask) { ask = el('div', '', plain ? '' : SAYS[kind]); ask.setAttribute('data-ask', kind); const card = under.querySelector('[data-decide], .decide, .card'); if (card) card.parentNode.insertBefore(ask, card); else under.appendChild(ask); }
    ask.classList.add('cut-ask');
    const slot = el('div'); ask.appendChild(slot);
    if (kind === 'value') return () => valued().then(v => { v.panel(slot, { words: plain ? { plain: true, ask: ask.getAttribute('data-label') || '' } : true, at: sec.getAttribute('data-step') || sec.getAttribute('data-at') || '' }); }, () => { ask.hidden = true; });
    if (kind === 'do') { const at = sec.getAttribute('data-step') || sec.getAttribute('data-at') || '', dig = at.includes('.') ? at : at + '.', left = el('div'), who = {}; ask.insertBefore(left, slot); (sec.getAttribute('data-who') || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) who[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim(); }); if (!/^\d+(\.\d+)?$/.test(at)) { ask.hidden = true; return null; } return () => doing().then(d => { d.panel(slot, { will: dig + '8', idea: dig + '6', who }); d.ideas(left, { leave: false }); }, () => { ask.hidden = true; }); }
    /* where the form can't be had, as in a private copy without it, the way on is the String's own box */
    const link = () => { const a = el('a', 'cut-share', UP + '<span>' + (plain ? 'Share' : 'Share it forward') + '</span>'); send(a); if (COPY()) { a.target = '_blank'; a.rel = 'noopener'; } a.addEventListener('click', () => send(a)); slot.appendChild(a); };
    return () => passed().then(p => { p.panel(slot, { plain, ask: ask.getAttribute('data-label') || '', line: ask.getAttribute('data-line') || '', go: plain ? 'Share' : 'Share it forward', done: () => made(sec) }); }, link);
  }

  /* what they did at this one, for the line to say once it's shut, and for what the page says it did (data-after) to open: the number as this device last gave it, or as it's given now */
  const made = sec => { if (sec.hasAttribute('data-done')) return; sec.setAttribute('data-done', ''); sec.dispatchEvent(new CustomEvent('cut:done', { bubbles: true })); };
  const after = (sec, t, now) => { if (t) made(sec); else sec.removeAttribute('data-done'); const a = now && t && sec.querySelector('details[data-after]'); if (a && !a.classList.contains('did')) { a.classList.add('did'); a.open = true; } };
  function done_(sec, say) {
    const kind = sec.getAttribute('data-cut'), on = (n, f) => addEventListener(n, e => { if (!e.detail || !e.detail.family || e.detail.family === fam()) f(e.detail || {}); }), num = (v, now) => say(v === null || v === undefined || v === '' ? '' : 'You gave it ' + v + '.', now);
    if (kind === 'value') { try { const m = /^(.+) ([\d.]+)$/.exec(localStorage.getItem('site:value:' + fam()) || ''); if (m && m[1] === (localStorage.getItem('render:who') || '')) num(m[2]); } catch (e) { /* nothing is kept here */ } on('site:value', d => num(d.value, 1)); }
    if (kind === 'share') on('site:passed', d => say(d.at ? 'You passed it on.' : '', 1));
    if (kind === 'do') on('site:doing', d => say(d.will ? '“' + (d.will.length > 90 ? d.will.slice(0, 84).replace(/\s+\S*$/, '') + '…' : d.will) + '”' : d.idea ? 'You left an idea.' : '', 1));
  }
  function lay(sec) {
    if (LAID.has(sec)) return LAID.get(sec); if (sec.getAttribute('data-cut') === 'do') return table(sec); style();
    const kids = [...sec.childNodes], fore = kids.find(k => k.nodeType === 1 && k.hasAttribute('data-before')), head = [...sec.querySelectorAll('h1, h2, h3, h4, [data-part="title"]')].find(e => !fore || !fore.contains(e)); if (!head) return null;
    const d = el('details', 'cut-d'), sum = el('summary'), q = el('span', 'cut-q'), row = el('span', 'cut-row', LINE + SNIPS), said = el('span', 'cut-said', '<span></span>'), gap = el('div', 'cut-gap'), under = el('div', 'cut-in'), shutb = el('button', 'cut-shut', 'Close it');
    d.setAttribute('data-open-all', ''); d.setAttribute('data-words-keep', ''); said.hidden = true; shutb.type = 'button';
    /* the question goes above the line, and everything else beneath the paper: moved, never copied */
    let top = head; while (top.parentNode !== sec) top = top.parentNode;
    q.append(top, el('i', 'cut-ch')); q.lastChild.setAttribute('aria-hidden', 'true'); kids.forEach(k => { if (k !== top && k !== fore) under.appendChild(k); }); if (fore) fore.classList.add('cut-before');
    sum.append(q, row, said); gap.appendChild(under); d.append(sum, gap); sec.appendChild(d); sec.classList.add('cut');
    if (sec.classList.contains('laid')) wear(sec); if (!sec.hasAttribute('aria-label') && !sec.hasAttribute('aria-labelledby')) sec.setAttribute('aria-label', 'Between two parts');
    let ready = asking(sec, under); if (!sec.hasAttribute('data-plain')) under.appendChild(shutb);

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
    snip(0); draw(); const did = { gave: '', said: '' }, note = () => { const t = [did.gave, did.said].filter(Boolean).join(' '); said.hidden = !t; said.firstChild.textContent = t; };
    const L = { sec, d, open: () => { if (d.open || busy) return; cut || STILL ? (cut = true, p = 1, part(true)) : run(); }, shut, said: t => { did.said = t || ''; note(); } }; done_(sec, (t, now) => { did.gave = t; note(); after(sec, t, now); }); LAID.set(sec, L); if (/^(value|share)$/.test(sec.getAttribute('data-cut') || '')) why(); return L;
  }
  /* where the parts are over there's nothing left to cut. The last turn stands open, and its asking is there once somebody's near it */
  function table(sec) {
    style(); const gap = el('div', 'cut-gap'), under = el('div', 'cut-in'); [...sec.childNodes].forEach(k => under.appendChild(k)); gap.appendChild(under); sec.appendChild(gap); sec.classList.add('cut', 'cut-table');
    if (sec.classList.contains('laid')) wear(sec); if (!sec.hasAttribute('aria-label') && !sec.hasAttribute('aria-labelledby')) sec.setAttribute('aria-label', 'Where the parts are over');
    let ready = asking(sec, under); const go = () => { if (ready) { const r = ready; ready = null; r(); } };
    if (window.IntersectionObserver) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '700px 0px' }); io.observe(sec); } else go();
    const L = { sec, open: go, shut() {}, said() {} }; done_(sec, (t, now) => after(sec, t, now)); LAID.set(sec, L); return L;
  }

  const of = s => LAID.get(typeof s === 'string' ? document.querySelector(s) : s) || null;
  function goTo(t) { if (!t) return; const dd = t.closest('details'), hd = t.matches('details, .cut') ? t.querySelector('summary') : t.querySelector('h2, h3') || t; if (dd) dd.open = true; if (hd.tagName !== 'SUMMARY') hd.tabIndex = -1; t.scrollIntoView({ behavior: STILL ? 'auto' : 'smooth', block: 'start' }); hd.focus({ preventScroll: true }); }
  /* going on shuts the line behind you */
  function goOn(sec, where) { const L = of(sec); if (L) L.shut(); goTo(where ? document.querySelector(where) : L ? L.sec : null); }
  /* ── THE CUTS A PAGE HASN'T WRITTEN, laid from the turn's words on the beach ── */
  const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach', ORDER = ['value', 'share', 'do'], esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const under = n => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n.trim() : ''; }, below = (a, d) => a + (a.includes('.') ? '' : '.') + d;
  const nodeAt = (b, a) => { let n = b; for (const d of String(a).replace('.', '')) { if (!n || typeof n !== 'object') return null; n = n[d === '0' ? '_' : d]; } return n == null ? null : n; };
  const halves = t => { const i = t.indexOf(' — '); return i < 0 ? ['', t] : [t.slice(0, i), t.slice(i + 3)]; }, curly = s => s.replace(/(^|[\s(\[—“])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(\[—])"/g, '$1“').replace(/"/g, '”'), up = s => s.charAt(0).toUpperCase() + s.slice(1);
  /* the turns a law names, and what each asks for */
  function turnsOf(law, spine) {
    const m = /\bturns?:\s*(\d[\s\S]*)$/i.exec(under(law && law['2'])), L = []; if (!m) return L;
    for (const p of m[1].split(/[;,]/)) { const x = /^\s*(\d(?:\.\d+)?)(?:\s+(value|share|do|none))?(?:\s+(plain))?\s*\.?\s*$/i.exec(p); if (!x) break; L.push([x[1], (x[2] || '').toLowerCase(), !!x[3]]); }
    return L.map(([at, said, plain], i) => ({ at, plain, kind: said === 'none' ? '' : said || (i === 2 || under(nodeAt(spine, below(at, '6'))) ? ORDER[i] || '' : '') })).filter(t => under(nodeAt(spine, t.at)));
  }
  /* a title in capitals, each word as the spine writes it in the middle of a sentence */
  function cased(t, spine) {
    if (t !== t.toUpperCase()) return curly(t);
    const as = {}, eat = n => { if (typeof n === 'string') { for (const m of n.matchAll(/[a-z,;] ([A-Z][A-Za-z’'-]*)/g)) if (!/^(YES|NO|NOT|YET|GO|A|[A-Z’'-]{4,})$/.test(m[1])) as[m[1].toUpperCase()] = m[1]; } else if (n && typeof n === 'object') Object.values(n).forEach(eat); }; eat(spine);
    return up(curly(t.toLowerCase().replace(/[a-z][a-z’'-]*/g, w => as[w.toUpperCase()] || w).replace(/\bi(?=$|[\s’',.?!])/g, 'I')));
  }
  const words = t => esc(curly(up(t))).replace(/https?:\/\/[^\s<>”’)]*[^\s<>”’),.;:?!]/g, u => '<a href="' + u + '" rel="noopener">' + u.replace(/^https?:\/\/(www\.)?/, '') + '</a>');
  const TOK = "[A-Z][A-Z’']*(?: [A-Z][A-Z’']*)*", LAST = new RegExp('(?:^|\\s)(' + TOK + '(?:, ' + TOK + ')*,? or ' + TOK + ')\\.?\\s*$');
  function write(spine, turn) {
    const n = nodeAt(spine, turn.at), room = d => halves(under(nodeAt(spine, below(turn.at, d)))), [title, body] = halves(under(n)), sec = el('section', 'turn laid'), more = (d, k) => { const [a, b] = room(d); return b ? '<details' + (k || '') + '><summary>' + esc(cased(a, spine)) + '</summary><p>' + words(b) + '</p></details>' : ''; };
    sec.id = 'cut-' + turn.at.replace('.', '-'); sec.setAttribute('data-step', turn.at); sec.setAttribute('data-cut', turn.kind); if (turn.plain) sec.setAttribute('data-plain', ''); sec.setAttribute('data-behind', 'solid'); sec.setAttribute('data-ahead', 'solid');
    const [two, how] = room('2'), [six, asks] = room('6'), eight = under(nodeAt(spine, below(turn.at, '8'))), m = /^DECIDE\b/.test(eight) ? LAST.exec(halves(eight)[1]) : null, cutIt = turn.kind !== 'do', fore = cutIt && /^(BEFORE YOU CUT$|THE (FIRST|SECOND) CUT\b)/i.test(two), bare = !cutIt && /^BEFORE YOU CUT$/i.test(two);
    sec.innerHTML = (fore ? '<div data-before><h3>' + esc(cased(two, spine)) + '</h3><p>' + words(how) + '</p></div>' : '') + '<h2>' + esc(cased(title || body, spine)) + '</h2><div class="cut-words">' + (title ? '<p>' + words(body) + '</p>' : '') + (how && !fore ? (bare ? '' : '<h3>' + esc(cased(two, spine)) + '</h3>') + '<p>' + words(how) + '</p>' : '') +
      (turn.kind === 'do' ? '<div data-ask="do"></div>' : turn.kind && asks ? '<div data-ask="' + turn.kind + '"><h3>' + esc(cased(six, spine)) + '</h3><p>' + words(asks) + '</p></div>' : '') + (m ? '<div data-decide></div>' : '') + more('3') + more('4') + more('5') + more('7', ' data-after') + '</div>';
    if (m) tap(sec, below(turn.at, '8'), halves(eight)[1].slice(0, m.index).trim(), m[1].split(/,\s*|\s+or\s+/).map(w => w.trim()).filter(Boolean));
    return sec;
  }
  /* the question at a turn's 8: one tap, and nothing to type but a name, once, from somebody who has none here */
  function tap(sec, at, q, toks) {
    const box = sec.querySelector('[data-decide]'), low = w => up(w.toLowerCase().replace(/\bi\b/g, 'I').replace(/\bai\b/g, 'AI')), F = { name: null, near: false }; let pick = '', busy = false;
    box.innerHTML = '<div class="sv"><p class="sv-q">' + words(q) + '</p><p class="cut-taps" role="group" aria-label="Your answer">' + toks.map(w => '<button type="button" data-tok="' + esc(w) + '" aria-pressed="false"><span>' + esc(curly(low(w))) + '</span></button>').join('') + '</p><label class="sv-lb sv-nm" hidden><span>Your name here</span><input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label><button type="button" class="sv-go" hidden><span>Say it</span></button><p class="sv-say" role="status"></p></div>';
    const one = c => box.querySelector(c), bs = [...box.querySelectorAll('[data-tok]')], tell = t => { one('.sv-say').textContent = t; }, show = w => { bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tok === w))); const L = LAID.get(sec); if (L && w) L.said('You said: ' + curly(low(w)).replace(/^(?!I\b|AI\b)./, c => c.toLowerCase()) + '.'); }; F.name = one('input');
    const kit = () => valued().then(v => { v.kit.style(); v.kit.ground(box); return v.kit; });
    const say = K => { if (busy) return; const name = K.clean(F.name.value); if (K.nameless() && !name) { tell('Give a name for it to go under.'); return F.name.focus(); } busy = true; tell('');
      (K.local() ? Promise.resolve({ ok: true }) : K.land(fam(), name, () => ({ at, text: pick }))).then(r => { if (!r || !r.ok) return tell(K.refused(r, 'Not said')); if (r.name) K.sign(r.name); one('.sv-nm').hidden = one('.sv-go').hidden = true; show(pick); tell(K.local() ? 'This is a private copy, so it hasn’t gone anywhere.' : 'It’s there, under ' + (K.who() || r.name || 'your name') + '. Tap another to change it.'); }, e => tell('Couldn’t reach the beach: ' + (e && e.message || e) + '.')).then(() => { busy = false; }); };
    bs.forEach(b => b.addEventListener('click', () => kit().then(K => { pick = b.dataset.tok; bs.forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (K.nameless()) { K.begin(F); one('.sv-nm').hidden = one('.sv-go').hidden = false; return; } say(K); }, () => tell('It can’t be said just now.'))));
    one('.sv-go').addEventListener('click', () => kit().then(say));
    sec.addEventListener('cut:open', () => kit().then(K => { const who = K.who(); if (!who || K.local()) return; K.json(K.BEACH + '?block=' + encodeURIComponent(fam() + ':' + who)).then(b => { const t = K.at(b, at).toUpperCase(), w = toks.find(x => t === x || t.indexOf(x + ' ') === 0); if (w && !pick) show(w); }); }), { once: true });
  }
  /* between the steps it stands between: a turn on the spindle before the next step down, a turn at a step's side before that step, and one that comes after the parts after the last of them */
  function place(sec, turn) {
    const steps = [...document.querySelectorAll('[data-step]')].filter(e => !e.closest('.laid') && e !== sec && !e.parentElement.closest('[data-step]')), of = a => steps.find(e => e.getAttribute('data-step') === a), on = a => /^1(\.1+)?$/.test(a), a = turn.at, up1 = a.length > 3 ? a.slice(0, -1) : '1';
    const next = on(a) ? of(below(a, '1')) : turn.kind === 'do' ? null : of(up1), last = steps.filter(e => on(e.getAttribute('data-step')) && (!on(a) || e.getAttribute('data-step').length < a.length)).pop();
    if (next) next.before(sec); else if (last) last.after(sec); else return false;
    if (/grid|flex/.test(getComputedStyle(sec.parentElement).display)) sec.style.gridColumn = '1 / -1';
    return true;
  }
  /* the page's own two colours, the other way about, and again whenever it turns light or dark */
  let worn = false;
  function wear(sec) { if (!worn) { worn = true; new MutationObserver(() => setTimeout(() => document.querySelectorAll('.cut.laid').forEach(wear), 60)).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] }); }
    let e = sec.parentElement, bg = ''; const ink = getComputedStyle(e).color; for (; e && !bg; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) bg = c; } sec.style.setProperty('--cut-under', ink); sec.style.setProperty('--cut-text', bg || (matchMedia('(prefers-color-scheme: dark)').matches ? '#111' : '#fff')); }
  function fromBeach() {
    const F = fam(); if (!F || window.__PREVIEW__ || root.getAttribute('data-cuts') === 'own' || root.hasAttribute('data-door') || !window.fetch) return;
    const read = n => fetch(BEACH + '?block=' + encodeURIComponent(n), { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(r => r.ok ? r.json() : null, () => null);
    read('function:' + F).then(law => { if (!/\bturns?:\s*\d/i.test(under(law && law['2']))) return; const has = a => document.querySelector('[data-step="' + a + '"]'), named = under(law['2']).match(/\d(?:\.\d+)?(?=[^:]*$)/g) || []; if (named.every(has)) return;
      return read('spine:' + F).then(spine => { let n = 0; turnsOf(law, spine).forEach(t => { if (has(t.at)) return; try { const s = write(spine, t); if (!place(s, t)) return; lay(s); n++; } catch (e) { if (window.console) console.error(e); } }); if (n) dispatchEvent(new CustomEvent('cuts:laid', { detail: { family: F, n } })); }); });
  }

  /* WHAT THEY'RE FOR is said once, at the foot of the page, for whoever has met them and wondered, and never in a cut, where it'd be
     'yet another direction which might just pull away the attention again' (David, 30 December 2026: 'it just has to be at the
     bottom'). It's a line of its own before anything else in the page's footer, in the page's own type and colours */
  let whying = 0; function why() {
    if (whying || root.getAttribute('data-cuts-why') === 'off' || /^\/trifecta(\.html)?\/?$/.test(location.pathname)) return;
    whying = setTimeout(() => { whying = 0; if (document.querySelector('.cut-why')) return; const f = [...document.querySelectorAll('footer')].filter(e => !e.closest('dialog, article, [data-step]')).pop(); if (!f) return;
      const w = f.firstElementChild, d = el('div', w && w.tagName === 'DIV' ? w.className : '', '<p class="cut-why" data-words-keep><a href="https://happyseaurchin.com/trifecta">' + SNIPS.replace('cut-sn', 'cut-wsn') + '<span>What are the scissors for?</span></a></p>'); d.style.paddingBottom = '0'; f.insertBefore(d, f.firstChild); }, 0);
  }

  const all = () => [...document.querySelectorAll('section[data-cut]')].forEach(s => { try { lay(s); } catch (e) { if (window.console) console.error(e); } });
  window.siteCuts = { lay, all, turnsOf, open: s => { const L = of(s); if (L) L.open(); }, shut: s => { const L = of(s); if (L) L.shut(); }, goOn, said: (s, t) => { const L = of(s); if (L) L.said(t); } };
  all(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { all(); fromBeach(); }); else fromBeach();
})();
