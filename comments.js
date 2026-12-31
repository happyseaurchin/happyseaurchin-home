/* comments.js — A COMMENT ON A PART OF A PAGE, kept out of the way until somebody wants it.
 *
 * David, 31 December 2026, of /why-peace-has-not-lasted: 'maybe we could have the comments throughout on major sections. But
 * make it discreet so that if somebody wants to add their comment, they can. And then they can review other people's. If they
 * tap the drop down.' So the end of a part has one small word, 'Comment', and how many there are. Open it and there's one box,
 * one button, and everybody's beneath.
 *
 * A PAGE WRITES an empty element where the drop-down goes, and loads this file after value.js, whose hands, voice and look it
 * stands on (siteValue.kit), so that a name given at any of the page's askings is known at all of them:
 *
 *   <div data-comment="1.11"></div>      the address of the part on spine:<family>, where the comment lands
 *   data-of                              what the part is called, for a screen reader; else its section's own title
 *   data-word, data-ask, data-go         'Comment', 'Your comment' and 'Send', where the page would say it another way
 *   data-read                            no box: it shows what's been said there and nothing until something has, for a step that's
 *                                        asked somewhere else, at a cut, since anybody's AI can still say something at its address
 *
 * WHERE IT STANDS. In the reader's own mirror, <family>:<handle>, at the part's own address: the one entry a step has
 * (ways:proposal 1.113). Once it's sent the box makes way for it, first among everybody's, with one way back: 'Change it' puts
 * their words in the box again, since saying it again takes its place, and there it can be taken back too. The first time, a
 * name is offered and its key made (the beach's voice). Everybody's come through
 * /api/mirrors, the reader's own mirror read fresh beside them, and again as they change (siteLive.follow).
 *
 * says.js is the same thing for a film, a window over the scene now showing; this is for a page read down.
 *
 * window.siteComments: { all, read, open(address) }. 'site:comment' fires on window, { family, at, text }. */
(function () {
  'use strict';
  if (window.siteComments) return;
  var K = window.siteValue && window.siteValue.kit;
  if (!K) return;
  var SHOWN = 8, ALL = [], MIRRORS = {}, WHEN = {}, JUST = {}, KEY = null, state = 'reading', reading = null, styled = false, following = false;
  var BUBBLE = '<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M3 4.500h14v9.500H9L5.200 17v-3H3z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/></svg>';

  var CSS =
    '.cm{margin:.4rem 0 0}.cm>summary{display:flex;align-items:center;gap:8px;width:fit-content;min-height:44px;margin:0;padding:0;list-style:none;cursor:pointer;color:inherit;-webkit-tap-highlight-color:transparent}' +
    '.cm>summary::-webkit-details-marker{display:none}.cm>summary::before,.cm>summary::after{content:none}.cm>summary svg{flex:none;opacity:.8}.cm>summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
    '.cm>summary .cm-w{text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent);text-underline-offset:.2em}.cm>summary .cm-n{font-variant-numeric:tabular-nums}.cm.said>summary svg path{fill:currentColor;fill-opacity:.35}' +
    '.cm .cm-in{padding:2px 0 14px}.cm .sv .sv-lb{margin-top:6px}.cm .sv button.sv-go{margin-top:12px;min-height:44px}.cm .sv button.cm-back{min-height:44px;margin-left:18px}.cm .cm-all{margin-top:10px}.cm .cm-form~.cm-all{margin-top:14px}.cm .cm-all li{grid-template-columns:minmax(0,1fr)}.cm .sv button.cm-lk{display:block;min-height:44px}';
  function style() {
    K.style();
    if (styled) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── what has been said ── */
  function textAt(b, at) { var t = K.at(b, at).trim(); return /^WITHDRAWN\b/i.test(t) ? '' : t; }
  /* what was said here a moment ago stands, whatever an older copy says */
  function fresh(at) { var j = JUST[at]; return j && Date.now() - j.t < 60000 && K.low(j.who) === K.low(K.who()) ? j : null; }
  function mine(at) { var j = fresh(at), w = K.who(); return j ? j.text : w ? textAt(MIRRORS[w], at) : ''; }
  function people(at) {
    var w = K.who(), L = Object.keys(MIRRORS).filter(function (k) { return K.low(k) !== K.low(w); }).map(function (k) { return { who: k, text: textAt(MIRRORS[k], at), when: WHEN[k] || '' }; }).filter(function (x) { return x.text; });
    L.sort(function (a, b) { return String(b.when).localeCompare(String(a.when)) || a.who.localeCompare(b.who); });
    var own = mine(at);
    if (own) L.unshift({ who: w || 'You', text: own, own: true });
    return L;
  }
  function read() {
    var f = K.fam(), who = K.who();
    if (K.local()) { state = 'read'; paint(); return Promise.resolve(); }
    if (reading) return reading;
    return reading = Promise.all([K.json('/api/mirrors?family=' + encodeURIComponent(f)), who ? K.json(K.BEACH + '?block=' + encodeURIComponent(f + ':' + who)) : null]).then(function (r) {
      if (r[0] && r[0].mirrors) { MIRRORS = r[0].mirrors; WHEN = r[0].touched || {}; state = 'read'; } else if (state !== 'read') state = 'failed';
      if (r[1]) MIRRORS[who] = r[1];
    }, function () { if (state !== 'read') state = 'failed'; }).then(function () {
      reading = null; paint();
      if (!following && window.siteLive && window.siteLive.follow) { following = true; window.siteLive.follow(f, function () { return read(); }); }
    });
  }

  /* ── one drop-down ── */
  function lay(el) {
    if (el.__cm) return el.__cm;
    style();
    var at = el.getAttribute('data-comment'), sec = el.closest('section, article'), head = sec && sec.querySelector('[data-part="title"], h2, h3');
    if (!/^\d(\.\d+)?$/.test(at)) return null;
    var P = el.__cm = { el: el, at: at, of: el.getAttribute('data-of') || (head ? head.textContent.trim() : ''), word: el.getAttribute('data-word') || 'Comment', near: false, busy: false, edit: false, msg: '', bad: false, all: false, held: '' };
    var d = P.d = document.createElement('details');
    d.className = 'cm';
    d.setAttribute('data-words-keep', '');
    P.sum = null; P.only = el.hasAttribute('data-read');
    if (P.only) {
      d.innerHTML = '<summary>' + BUBBLE + '<span class="cm-w">' + K.esc(P.word) + '</span><span class="cm-n"></span></summary><div class="cm-in sv sv-f"><ul class="sv-all cm-all"></ul></div>';
      el.appendChild(d); P.sum = d.querySelector('summary'); el.hidden = true; ALL.push(P);
      return P;
    }
    d.innerHTML = '<summary>' + BUBBLE + '<span class="cm-w">' + K.esc(P.word) + '</span><span class="cm-n"></span></summary>' +
      '<div class="cm-in sv sv-f"><div class="cm-form"><label class="sv-lb"><span>' + K.esc(el.getAttribute('data-ask') || 'Your comment') + '</span><textarea rows="3" maxlength="1500"></textarea></label>' +
      '<label class="sv-lb sv-nm" hidden><span>Your name here</span><input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label>' +
      '<button type="button" class="sv-go"><span></span></button><button type="button" class="sv-lk cm-back" hidden>Take it back</button><p class="sv-as"></p></div><p class="sv-say" role="status"></p>' +
      '<ul class="sv-all cm-all" tabindex="-1"></ul><button type="button" class="sv-lk cm-lk cm-more" hidden></button><button type="button" class="sv-lk cm-lk cm-change" hidden>Change it</button><p class="sv-key" hidden></p></div>';
    el.appendChild(d);
    P.sum = d.querySelector('summary'); P.ta = d.querySelector('textarea'); P.name = d.querySelector('.sv-nm input'); P.go = el.getAttribute('data-go') || 'Send';
    P.ta.setAttribute('aria-label', (el.getAttribute('data-ask') || 'Your comment') + (P.of ? ' on “' + P.of + '”' : ''));
    P.clear = K.draft(P.ta, K.fam() + ':' + at);
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      if (window.dictate && !P.heard) { P.heard = true; window.dictate(P.ta); }
      K.ground(P.d.querySelector('.cm-in')); paint();
      if (state === 'failed') read();
    });
    P.ta.addEventListener('focus', function () { if (K.nameless()) { K.begin(P); paint(); } });
    /* the site lets the box go when their words have changed somewhere else (theme.js, siteLive.follow), and paint() fills it again */
    P.ta.__forget = function () { P.ta.value = ''; P.held = ''; P.ta.removeAttribute('data-filled'); };
    d.querySelector('.sv-go').addEventListener('click', function () { send(P, P.ta.value); });
    d.querySelector('.cm-back').addEventListener('click', function () { send(P, ''); });
    d.querySelector('.cm-change').addEventListener('click', function () { P.edit = true; say(P, ''); P.ta.focus({ preventScroll: true }); });
    d.querySelector('.cm-more').addEventListener('click', function () { P.all = true; paint(); });
    ALL.push(P);
    return P;
  }
  function say(P, t, bad) { P.msg = t; P.bad = !!bad; paint(); }
  function send(P, words) {
    if (P.busy) return;
    var t = words.trim().replace(/\n{3,}/g, '\n\n'), had = mine(P.at), name = K.clean(P.name.value);
    if (!t && !had) { say(P, 'Write something first.', true); return P.ta.focus(); }
    if (t === had) { P.edit = false; return say(P, ''); }
    if (K.nameless() && !name) { K.begin(P); say(P, 'Give a name for it to go under.', true); return P.name.focus(); }
    P.ta.blur(); P.name.blur();
    P.busy = true; say(P, t ? 'Sending it…' : 'Taking it back…');
    (K.local() ? Promise.resolve({ ok: true, name: '' }) : K.land(K.fam(), name, function () { return { at: P.at, text: t || 'WITHDRAWN' }; })).then(function (r) {
      P.busy = false;
      if (!r || !r.ok) return say(P, K.refused(r, 'Not sent') || '', true);
      if (r.key && !document.querySelector('.sv-key:not([hidden])')) KEY = { at: P.at, name: r.key.name, key: r.key.key };   /* handed back once, wherever they first said something */
      JUST[P.at] = { who: r.name || '', text: t, t: Date.now() };
      if (r.name) { K.sign(r.name); signed = K.who(); }
      P.held = t; P.ta.value = t; if (t) P.ta.setAttribute('data-filled', t); else P.ta.removeAttribute('data-filled');
      P.clear(); P.edit = false;
      say(P, K.local() ? 'This is a private copy, so it hasn’t gone anywhere.' : t ? '' : 'Taken back.');
      if (t) P.d.querySelector('.cm-all').focus({ preventScroll: true });
      try { window.dispatchEvent(new CustomEvent('site:comment', { detail: { family: K.fam(), at: P.at, text: t } })); } catch (e) { /* nobody was listening */ }
      read();
    }, function (e) { P.busy = false; say(P, 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e) + '.', true); });
  }
  function paint() { ALL.forEach(paintOne); }
  function item(who) { return function (x) { return '<li' + (x.own ? ' class="mine"' : '') + '><b>' + K.esc(x.who) + (x.own && who ? ' · you' : '') + '</b><span>' + K.esc(x.text) + '</span></li>'; }; }
  function paintOne(P) {
    var q = function (c) { return P.d.querySelector(c); }, L = people(P.at), n = L.length, own = mine(P.at), who = K.who();
    K.fill(q('.cm-n'), n ? String(n) : '');
    P.sum.setAttribute('aria-label', P.word + (P.of ? ' on “' + P.of + '”' : '') + (n ? ', ' + n + ' so far' : ''));
    if (P.only) { P.el.hidden = !n; return K.fill(q('.cm-all'), L.map(item(who)).join('')); }
    P.d.classList.toggle('said', !!own); q('.cm-in').classList.toggle('busy', P.busy);
    /* the box gives their own words back, and never takes any they've begun */
    if (own !== P.held && P.ta !== document.activeElement && (!P.ta.value.trim() || P.ta.value.trim() === P.held)) { P.ta.value = own; P.held = own; if (own) P.ta.setAttribute('data-filled', own); else P.ta.removeAttribute('data-filled'); }
    q('.cm-form').hidden = !!own && !P.edit; q('.cm-change').hidden = !own || P.edit; q('.cm-back').hidden = !own;
    q('.sv-nm').hidden = !(P.near && K.nameless());
    K.fill(q('.sv-go'), '<span>' + K.esc(P.go) + '</span>');
    K.fill(q('.sv-as'), K.local() ? 'This is a private copy, so it won’t go on the beach.' : 'Anybody can read it' + (who && !K.button() ? ', under <b>' + K.esc(who) + '</b>' : '') + '.' + (P.near && K.nameless() ? ' This device keeps the name, and a key to it.' : ''));
    var s = q('.sv-say'); s.className = 'sv-say' + (P.bad ? ' bad' : ''); if (s.textContent !== P.msg) s.textContent = P.msg;
    var k = q('.sv-key'); k.hidden = !(KEY && KEY.at === P.at);
    if (!k.hidden) K.fill(k, 'You’re on the beach as <b>' + K.esc(KEY.name) + '</b>, and the key made for it is <code>' + K.esc(KEY.key) + '</code>. Write it down to change your words from another device.');
    if (own && P.edit) L = L.slice(1);   /* theirs is in the box */
    K.fill(q('.cm-all'), (P.all ? L : L.slice(0, SHOWN)).map(item(who)).join(''));
    q('.cm-all').hidden = !L.length;
    var m = q('.cm-more'); m.hidden = P.all || L.length <= SHOWN; m.textContent = 'All ' + n;
  }

  function all() { Array.prototype.forEach.call(document.querySelectorAll('[data-comment]'), lay); if (ALL.length) { paint(); read(); } }
  function whose() { ALL.forEach(function (P) { if (P.only) return; if (P.ta.value.trim() === P.held) { P.ta.value = ''; } P.held = ''; P.msg = ''; }); read(); paint(); }
  var signed = K.who();
  function maybe() { if (K.who() !== signed) { signed = K.who(); whose(); } else paint(); }
  if (window.MutationObserver) new MutationObserver(function () { setTimeout(function () { ALL.forEach(function (P) { var i = P.d.querySelector('.cm-in'); if (i.__svg) K.reground(i); }); }, 60); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('site:value', maybe);
  window.addEventListener('site:passed', maybe);
  window.addEventListener('site:who', maybe);
  window.addEventListener('storage', function (e) { if (e.key === 'render:who') maybe(); });
  window.siteComments = { all: all, read: read, open: function (at) { ALL.forEach(function (P) { if (P.at === at) { P.d.open = true; P.d.scrollIntoView({ block: 'center' }); } }); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
