/* doing.js — WHAT YOU'D DO WITH IT: the last thing a page asks, where the parts are over and there's nothing left to cut.
 *
 * David, 29 December 2026: 'the final input, and what a person is going to do. Or what they suggest others do … It should be
 * based on the fact others have/will participate (reflexive reading).' And that evening, having tried it: 'it's not clear that
 * it's Keel that's saying that … It has to be visually clearer', and that this is 'a unique space beyond judgment and
 * economic'. So it's a conversation: everybody who speaks has a face, a name and their own words in their own bubble, the
 * reader last, in a bubble of their own with their words in it. Nothing here is ever given a number, sold or put in order of
 * who liked it. The first cut's number and line are value.js, the second's passing on is pass-on.js, and the three are one look.
 *
 * TWO THINGS TO SAY: something the reader will do, which begins 'I'll', and an idea for somebody else, which begins 'Somebody
 * could'. Each is one line in the reader's own mirror of the family, whole, as they'd say it, at an address the page gives
 * (will and idea: an 8 and a 6 of the turn, function:proposal 2.1), so somebody can leave one of each.
 *
 * WHO SEES WHAT, AND WHEN. Ideas are there to be taken, so they stand in the open (ideas(el)), before anybody has said a thing.
 * Taking one up puts it in the reader's own box to say or to change, and it keeps whose idea it was. What people say they'll do
 * shows once the reader has said theirs, as at the first cut, so that nobody's line leans on anybody else's.
 *
 * window.siteDoing: panel(el, { will, idea, hint, hintIdea, who }) · ideas(el, { leave }) · begin('will' or 'idea'). leave: false where
 * the reader's own bubble stands just beneath. who says who somebody
 * is, { keel: 'the AI that made this page' }, by a handle in small letters. Needs value.js. */
(function () {
  'use strict';
  if (window.siteDoing) return;
  var K = window.siteValue && window.siteValue.kit;
  if (!K) return;
  var START = { will: 'I’ll', idea: 'Somebody could' }, FORMS = [], LISTS = [], styled = false, reading = null;
  /* o: the page's addresses and words; mode: which of the two is being said; from: whose idea is being taken up; said:
     everybody's lines; mine: this reader's own */
  var D = { o: null, mode: 'will', from: '', said: { will: {}, idea: {} }, when: {}, mine: { will: '', idea: '' }, given: 0, read: false, busy: false, msg: '', bad: false, key: null };

  var CSS =
    '.sv .svd-said{list-style:none;margin:0;padding:0;display:grid;gap:14px}.sv .svd-said>li,.sv .svd-you{display:grid;grid-template-columns:46px minmax(0,1fr);gap:0 11px;align-items:start;margin:0;padding:0;border:0;background:none}.sv .svd-said>li::before,.sv .svd-said>li::after{content:none}' +
    '.sv .svd-f{display:grid;place-items:center;box-sizing:border-box;width:46px;height:46px;border-radius:50%;background:var(--svd-c,#3a63a3);color:#fff;font-weight:800;font-size:20px;line-height:1;letter-spacing:normal}.sv .svd-you>.svd-f{background:currentColor;color:inherit}.sv .svd-you>.svd-f>span{color:var(--sv-ground,#fff);font-size:15px}' +
    '.sv .svd-bub{position:relative;box-sizing:border-box;padding:10px 15px 13px;border-radius:5px 17px 17px 17px;background:color-mix(in srgb,currentColor 9%,transparent)}.sv .svd-you>.svd-bub{padding:11px 15px 15px;background:none;border:2.5px solid currentColor}' +
    '.sv .svd-n{font-size:max(16px,.86em);line-height:1.32;overflow-wrap:anywhere}.sv .svd-n b{font-weight:800}.sv .svd-w{margin-top:4px;font-size:1.08em;font-weight:600;line-height:1.36;overflow-wrap:anywhere}' +
    '.sv .svd-how{display:flex;flex-wrap:wrap;gap:8px;margin-top:9px}.sv .svd-how button,.sv button.svd-take{box-sizing:border-box;min-height:46px;margin:0;padding:9px 17px;border:1.5px solid currentColor;border-radius:999px;background:none;box-shadow:none;color:inherit;font:inherit;font-weight:700;font-size:max(16px,1em);line-height:1.2;letter-spacing:normal;text-transform:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '.sv .svd-how button[aria-pressed="true"]{background:currentColor}.sv .svd-how button[aria-pressed="true"]>*{color:var(--sv-ground,#fff)}.sv .svd-how button:focus-visible,.sv button.svd-take:focus-visible{outline:2px solid currentColor;outline-offset:3px}.sv button.svd-take{margin-top:11px;background:var(--sv-ground,transparent)}' +
    '.sv .svd-tk{margin-top:12px;font-weight:600}.sv.svd .sv-in>.sv-lb{margin-top:12px}.sv .svd-st{font-size:1.16em;font-weight:800}.sv .svd-mine+.svd-mine{margin-top:12px}.sv .svd-mine small{display:block;font-size:max(15px,.8em);opacity:.86}' +
    '.sv.svd-l{margin-bottom:14px}.sv .svd-none{margin:0}.sv .svd-h{margin:22px 0 10px;font-weight:800;font-size:1.1em}.sv .svd-more{margin-top:12px}' +
    '@media(min-width:700px){.sv .svd-said>li,.sv .svd-you{grid-template-columns:54px minmax(0,1fr);gap:0 14px}.sv .svd-f{width:54px;height:54px;font-size:23px}}';
  function style() {
    K.style();
    if (styled) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── what has been said ── */
  function there(t) { t = String(t || '').trim(); return /^WITHDRAWN\b/i.test(t) ? '' : t; }
  function read() {
    if (!D.o || K.local()) { D.read = true; paint(); return Promise.resolve(); }
    if (reading) return reading;
    var f = K.fam(), who = K.who();
    return reading = Promise.all([K.json('/api/mirrors?family=' + encodeURIComponent(f)), who ? K.json(K.BEACH + '?block=' + encodeURIComponent(f + ':' + who)) : null]).then(function (r) {
      var all = r[0] && r[0].mirrors, just = D.given && Date.now() - D.given < 60000;
      ['will', 'idea'].forEach(function (m) {
        var at = D.o[m], out = {};
        if (!at) return;
        if (all) Object.keys(all).forEach(function (k) { var t = there(K.at(all[k], at)); if (t) out[k] = t; });
        /* what was said a moment ago stands, whatever an older copy says */
        if (!just) D.mine[m] = r[1] ? there(K.at(r[1], at)) : (who && out[who]) || '';
        if (who) { if (D.mine[m]) out[who] = D.mine[m]; else delete out[who]; }
        if (all) D.said[m] = out;
      });
      if (all) { D.when = r[0].touched || {}; D.read = true; }
      if (D.mine.will || D.mine.idea) tellAll();
    }).then(function () { reading = null; paint(); }, function () { reading = null; paint(); });
  }
  /* for whoever's listening on the page (cuts.js) */
  function tellAll() { try { window.dispatchEvent(new CustomEvent('site:doing', { detail: { family: K.fam(), will: D.mine.will, idea: D.mine.idea } })); } catch (e) { /* nobody was listening */ } }
  /* the words as they'd be said aloud: the beginning they chose, and what they wrote after it */
  function whole(mode, t) {
    t = String(t || '').replace(/\s+/g, ' ').trim().replace(/^(i\s?[’']?ll|i will|i[’']?m going to|somebody could|someone could)\s+/i, '');
    if (!t) return '';
    if (/^[A-Z][a-z]/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
    return START[mode] + ' ' + t + (mode === 'will' && D.from && t.indexOf(D.from + '’s idea') < 0 ? ' (' + D.from + '’s idea)' : '');
  }
  function rest(t) { return String(t || '').replace(/^(i[’']ll|somebody could)\s+/i, ''); }

  /* ── who's speaking ── */
  var TINT = ['#3a63a3', '#8a3d7c', '#1c6b43', '#a2431b', '#5b4bb0', '#0b6b78', '#8c2f39', '#6a5a12'];
  function tint(n) { var h = 0, i, s = String(n).toLowerCase(); for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return TINT[h % TINT.length]; }
  function named(k) { var r = D.o && D.o.who && D.o.who[String(k).toLowerCase()]; return '<b>' + K.esc(k) + '</b>' + (r ? ', ' + K.esc(r) + ',' : '') + ' says:'; }
  function bubble(k, t, more) { return '<li><span class="svd-f" style="--svd-c:' + tint(k) + '" aria-hidden="true">' + K.esc(String(k).charAt(0).toUpperCase()) + '</span><div class="svd-bub"><p class="svd-n">' + named(k) + '</p><p class="svd-w">“' + short(t) + '”</p>' + (more || '') + '</div></li>'; }

  /* ── saying it ── */
  function say(mode, text, name) {
    D.busy = true; D.bad = false; D.msg = text === null ? 'Taking it back…' : 'Putting it on the beach…'; paint();
    var landed = K.local() ? Promise.resolve({ ok: true, name: '' }) : K.land(K.fam(), name, function () { return { at: D.o[mode], text: text === null ? 'WITHDRAWN' : text }; });
    return landed.then(function (r) {
      if (!r || !r.ok) { D.bad = true; D.msg = K.refused(r, 'Not said'); return r; }
      D.mine[mode] = text || ''; D.from = ''; D.given = Date.now(); D.msg = text === null ? 'Taken back.' : ''; if (r.key) D.key = r.key;
      if (r.name) { if (text) D.said[mode][r.name] = text; else delete D.said[mode][r.name]; D.when[r.name] = new Date().toISOString(); }
      tellAll();
      return r;
    }, function (e) { D.bad = true; D.msg = 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e) + '.'; }).then(function (r) { D.busy = false; if (r && r.ok && r.name) K.sign(r.name); paint(); return r; });
  }

  /* ── the reader's own bubble ── */
  function panel(el, o) {
    if (el.__sd) return el.__sd;
    D.o = D.o || o;
    style();
    var box = document.createElement('div'), F;
    box.className = 'sv sv-f svd';
    box.innerHTML = '<div class="svd-you"><span class="svd-f" aria-hidden="true"><span>You</span></span><div class="svd-bub"><p class="svd-n svd-me"></p><div class="sv-in">' +
      '<p class="svd-how" role="group" aria-label="What you’d like to say"><button type="button" data-m="will"><span>I’ll do something</span></button><button type="button" data-m="idea"><span>I’ve an idea for somebody</span></button></p><p class="svd-tk" hidden></p>' +
      '<label class="sv-lb"><span class="svd-st"></span><textarea rows="2" maxlength="600" autocapitalize="none"></textarea></label><label class="sv-lb sv-nm" hidden><span>Your name here</span><input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label>' +
      '<button type="button" class="sv-go" data-do="say"><span>Say it</span></button><p class="sv-as"></p></div>' +
      '<div class="sv-out" tabindex="-1" hidden><div class="svd-own"></div><p class="sv-un"></p></div><p class="sv-say" role="status"></p><p class="sv-key" hidden></p></div></div>' +
      '<div class="svd-rest" hidden><p class="svd-h"></p><ul class="svd-said"></ul></div>';
    el.appendChild(box);
    F = el.__sd = { box: box, el: el, near: false, edit: false, msg: '', ta: box.querySelector('textarea'), name: box.querySelector('.sv-nm input') };
    F.clear = K.draft(F.ta, 'doing:' + K.fam());
    if (window.dictate) window.dictate(F.ta);
    F.ta.addEventListener('focus', function () { K.begin(F); paint(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-m],[data-do]') : null, act = b && b.dataset.do, text, name;
      if (!b || D.busy) return;
      F.msg = ''; D.msg = ''; D.bad = false;
      if (b.dataset.m) { if (b.dataset.m !== D.mode) D.from = ''; D.mode = b.dataset.m; paint(); return F.ta.focus({ preventScroll: true }); }
      if (act === 'say') {
        text = whole(D.mode, F.ta.value); name = K.clean(F.name.value);
        if (!text) { K.begin(F); F.msg = 'Finish the sentence first.'; paint(); return F.ta.focus({ preventScroll: true }); }
        if (K.nameless() && !name) { K.begin(F); F.msg = 'Give a name for it to go under.'; paint(); return F.name.focus(); }
        F.ta.blur(); F.name.blur();
        say(D.mode, text, name).then(function (r) { if (!r || !r.ok) return; F.edit = false; F.ta.value = ''; F.clear(); paint(); box.querySelector('.sv-out').focus({ preventScroll: true }); read(); });
      }
      if (act === 'mine') { D.from = ''; F.ta.value = ''; paint(); F.ta.focus({ preventScroll: true }); }
      if (act === 'change') begin(b.dataset.w, rest(D.mine[b.dataset.w]));
      if (act === 'other') begin(b.dataset.w, '');
      if (act === 'back') say(b.dataset.w, null);
      if (act === 'keep') { F.edit = false; D.from = ''; paint(); }
      if (act === 'not') { D.mine = { will: '', idea: '' }; D.given = 0; D.key = null; F.edit = false; F.name.value = ''; F.near = false; K.forget(); K.begin(F); read(); paint(); }
    });
    FORMS.push(F);
    K.ground(el);
    read(); paint();
    return F;
  }
  /* the box, open at one beginning or the other, with something in it or nothing; from: whose idea it was */
  function begin(mode, words, from) {
    var F = FORMS[0];
    if (!F) return;
    D.mode = mode; D.from = from || ''; D.msg = ''; D.bad = false; F.msg = ''; F.edit = true;
    if (words !== undefined) F.ta.value = words;
    K.begin(F); paint();
    var y = F.box.getBoundingClientRect();
    if (y.top < 0 || y.top > window.innerHeight * .5) F.box.scrollIntoView({ behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    F.ta.focus({ preventScroll: true });
  }

  /* ── the ideas, for anybody to take up ── */
  function ideas(el, o) {
    if (el.__si) return el.__si;
    style();
    var box = document.createElement('div'), L;
    box.className = 'sv svd-l';
    box.innerHTML = '<ul class="svd-said"></ul><p class="svd-none" hidden></p><p class="svd-more" hidden><button type="button" class="sv-lk" data-do="more"></button></p>' + (o && o.leave === false ? '' : '<p class="svd-more"><button type="button" class="sv-lk" data-do="mine">Leave an idea of your own</button></p>');
    el.appendChild(box);
    L = el.__si = { box: box, el: el, all: false };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-do]') : null;
      if (!b || D.busy) return;
      if (b.dataset.do === 'more') { L.all = true; paint(); }
      if (b.dataset.do === 'mine') begin('idea', rest(D.mine.idea));
      if (b.dataset.do === 'take') begin('will', rest(D.said.idea[b.dataset.k]).replace(/[.\s]+$/, ''), b.dataset.k);
    });
    LISTS.push(L);
    K.ground(el);
    paint();
    return L;
  }

  function late(m) { var who = K.who(); return Object.keys(D.said[m]).sort(function (a, b) { return (b === who) - (a === who) || String(D.when[b] || '').localeCompare(String(D.when[a] || '')) || a.localeCompare(b); }); }
  function short(t) { return K.esc(t.length > 600 ? t.slice(0, 590).replace(/\s+\S*$/, '') + '…' : t); }
  function paint() {
    var who = K.who(), own = K.local();
    FORMS.forEach(function (F) {
      var q = function (c) { return F.box.querySelector(c); }, any = D.mine.will || D.mine.idea, out = !!any && !F.edit, un = '', others = late('will').filter(function (k) { return k !== who; });
      F.box.classList.toggle('busy', D.busy);
      q('.sv-in').hidden = out; q('.sv-out').hidden = !out;
      K.fill(q('.svd-me'), out ? '<b>You</b> said:' : '<b>And you?</b>');
      Array.prototype.forEach.call(F.box.querySelectorAll('[data-m]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === D.mode)); });
      K.fill(q('.svd-st'), START[D.mode] + '…');
      q('.svd-tk').hidden = !D.from; K.fill(q('.svd-tk'), D.from ? 'You’re taking up ' + K.esc(D.from) + '’s idea. Put it your own way, if you like. <button type="button" class="sv-lk" data-do="mine">Say something else</button>' : '');
      F.ta.placeholder = (D.mode === 'idea' ? D.o.hintIdea : D.o.hint) || '';
      q('.sv-nm').hidden = !(F.near && K.nameless());
      K.fill(q('.sv-in .sv-as'), K.goes(F, '', own ? '' : D.mode === 'idea' ? 'It’ll be there for whoever wants it.' : 'Then you’ll see what other people say they’ll do.') + (any ? ' <button type="button" class="sv-lk" data-do="keep">Leave it as it was</button>' : ''));
      if (out) {
        K.fill(q('.svd-own'), ['will', 'idea'].filter(function (m) { return D.mine[m]; }).map(function (m) { return '<div class="svd-mine"><p class="svd-w">“' + short(D.mine[m]) + '”</p><small>' + (own ? 'This is a private copy, so it hasn’t gone anywhere.' : m === 'will' ? 'It’s there under ' + K.esc(who || 'your name') + '. When you’ve done it, change this to say how it went.' : 'It’s there for whoever wants it.') + '</small></div>'; }).join(''));
        ['will', 'idea'].forEach(function (m) { un += D.mine[m] ? '<button type="button" class="sv-lk" data-do="change" data-w="' + m + '">' + (D.mine.will && D.mine.idea ? m === 'will' ? 'Change what you’ll do' : 'Change your idea' : 'Change it') + '</button><button type="button" class="sv-lk" data-do="back" data-w="' + m + '">Take it back</button>' : '<button type="button" class="sv-lk" data-do="other" data-w="' + m + '">' + (m === 'will' ? 'Say what you’ll do' : 'Leave an idea for somebody') + '</button>'; });
        K.fill(q('.sv-un'), un);
      }
      var see = out && !!D.mine.will && !own && (others.length || D.read); q('.svd-rest').hidden = !see;
      if (see) { K.fill(q('.svd-h'), others.length ? 'What other people say they’ll do' : 'You’re the first to say. Whoever comes after you will find it here.'); K.fill(q('.svd-rest .svd-said'), others.slice(0, 40).map(function (k) { return bubble(k, D.said.will[k]); }).join('')); }
      var say_ = q('.sv-say'), t = F.msg || D.msg; say_.className = 'sv-say' + (F.msg || D.bad ? ' bad' : ''); if (say_.textContent !== t) say_.textContent = t;
      var k = q('.sv-key'); k.hidden = !D.key;
      if (D.key) K.fill(k, 'You’re on the beach as <b>' + K.esc(D.key.name) + '</b>, and the key made for it is <code>' + K.esc(D.key.key) + '</code>. This device keeps it. Write it down to change your words from another.');
      if (F.el.__svg) K.reground(F.el);
    });
    LISTS.forEach(function (L) {
      /* the reader's own idea is in their own bubble where there's one on the page, and here where there isn't */
      var ks = late('idea').filter(function (k) { return k !== who || !FORMS.length; }), none = L.box.querySelector('.svd-none'), more = L.box.querySelector('.svd-more'), top = L.all ? 40 : 6;
      K.fill(L.box.querySelector('.svd-said'), ks.slice(0, top).map(function (k) { return bubble(k, D.said.idea[k], FORMS.length ? '<button type="button" class="svd-take" data-do="take" data-k="' + K.esc(k) + '"><span>I’ll do that</span></button>' : ''); }).join(''));
      none.hidden = !!ks.length; none.textContent = own ? 'Other people’s ideas are on the page itself. This is a private copy.' : D.read ? 'Nobody’s left an idea here yet.' : 'Looking…';
      more.hidden = ks.length <= top; K.fill(more.firstChild, 'Show ' + (Math.min(40, ks.length) - 6) + ' more');
      if (L.el.__svg) K.reground(L.el);
    });
  }

  /* a name was given, or let go, at one of the page's other askings or on another tab */
  function whose() { if (D.busy) return; if (!K.who()) { D.mine = { will: '', idea: '' }; D.given = 0; } if (D.o) read(); }
  window.addEventListener('site:value', whose);
  window.addEventListener('site:who', whose);
  window.addEventListener('storage', function (e) { if (e.key === 'render:who') whose(); });
  window.siteDoing = { panel: panel, ideas: ideas, begin: begin };
})();
