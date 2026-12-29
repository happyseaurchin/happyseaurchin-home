/* doing.js — WHAT YOU'LL DO WITH IT: the last thing a page asks, and the only one that's about afterwards.
 *
 * David, 29 December 2026: 'third cut I guess, is the final input, and what a person is going to do. Or what they suggest others
 * do … It should be based on the fact others have/will participate (reflexive reading).' The first cut's number and line are
 * value.js, the second's passing on is pass-on.js, and the three are one look.
 *
 * TWO WAYS TO BEGIN A SENTENCE: 'I'll …', what the reader is going to do, and 'Somebody could …', an idea left for whoever
 * comes after. Each is one line in the reader's own mirror of the family, whole, as they'd say it, at an address the page
 * gives (will and idea: an 8 and a 6 of the turn, function:proposal 2.1), so somebody can leave one of each.
 *
 * WHO SEES WHAT, AND WHEN. Ideas are there to be taken, so they stand in the open (ideas(el)), before anybody has said a thing.
 * Taking one puts it in the box as the reader's own to say or to change, with whose idea it was. What people say they'll do
 * shows once the reader has said theirs, as at the first cut, so that nobody's line leans on anybody else's.
 *
 * window.siteDoing: panel(el, { will, idea, hint, hintIdea }) · ideas(el) · begin('will' or 'idea'). Needs value.js. */
(function () {
  'use strict';
  if (window.siteDoing) return;
  var K = window.siteValue && window.siteValue.kit;
  if (!K) return;
  var START = { will: 'I’ll', idea: 'Somebody could' }, FORMS = [], LISTS = [], styled = false, reading = null;
  /* o: the page's addresses and words; mode: which sentence is begun; said: everybody's lines; mine: this reader's own */
  var D = { o: null, mode: 'will', said: { will: {}, idea: {} }, when: {}, mine: { will: '', idea: '' }, given: 0, read: false, busy: false, msg: '', bad: false, key: null };

  var CSS =
    '.sv .svd-how{display:flex;flex-wrap:wrap;gap:8px}.sv .svd-how button{box-sizing:border-box;min-height:46px;margin:0;padding:9px 18px;border:1.5px solid currentColor;border-radius:999px;background:none;box-shadow:none;color:inherit;font:inherit;font-weight:700;font-size:max(16px,1em);line-height:1.2;letter-spacing:normal;text-transform:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '.sv .svd-how button[aria-pressed="true"]{background:currentColor}.sv .svd-how button[aria-pressed="true"]>*{color:var(--sv-ground,#fff)}.sv .svd-how button:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
    '.sv.svd .sv-in>.sv-lb{margin-top:10px}.sv .svd-hid{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.sv .svd-mine{overflow-wrap:anywhere}.sv .svd-mine+.svd-mine{margin-top:8px}.sv .svd-h{margin:18px 0 2px;font-weight:700}' +
    '.sv .svd-ideas{list-style:none;margin:0;padding:0}.sv .svd-ideas li{margin:0;padding:12px 0 13px;border:0;border-bottom:1px solid;border-color:color-mix(in srgb,currentColor 26%,transparent);background:none;line-height:1.4}.sv .svd-ideas li::before,.sv .svd-ideas li::after{content:none}.sv .svd-ideas p{overflow-wrap:anywhere}.sv .svd-ideas .svd-by{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 14px;margin-top:5px}' +
    '.sv button.svd-take{box-sizing:border-box;min-height:42px;margin:0;padding:7px 16px;border:1.5px solid currentColor;border-radius:999px;background:none;color:inherit;font:inherit;font-weight:700;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent}.sv button.svd-take:focus-visible{outline:2px solid currentColor;outline-offset:3px}.sv .svd-leave{margin-top:14px}';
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
  /* for the cut's own line to say once it's shut (cuts.js) */
  function tellAll() { try { window.dispatchEvent(new CustomEvent('site:doing', { detail: { family: K.fam(), will: D.mine.will, idea: D.mine.idea } })); } catch (e) { /* nobody was listening */ } }
  /* the words as they'd be said aloud: the beginning they chose, and what they wrote after it */
  function whole(mode, t) {
    t = String(t || '').replace(/\s+/g, ' ').trim().replace(/^(i\s?[’']?ll|i will|i[’']?m going to|somebody could|someone could)\s+/i, '');
    if (!t) return '';
    if (/^[A-Z][a-z]/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
    return START[mode] + ' ' + t;
  }
  function rest(t) { return String(t || '').replace(/^(i[’']ll|somebody could)\s+/i, ''); }

  /* ── saying it ── */
  function say(mode, text, name) {
    D.busy = true; D.bad = false; D.msg = text === null ? 'Taking it back…' : 'Putting it on the beach…'; paint();
    var landed = K.local() ? Promise.resolve({ ok: true, name: '' }) : K.land(K.fam(), name, function () { return { at: D.o[mode], text: text === null ? 'WITHDRAWN' : text }; });
    return landed.then(function (r) {
      if (!r || !r.ok) { D.bad = true; D.msg = K.refused(r, 'Not said'); return r; }
      D.mine[mode] = text || ''; D.given = Date.now(); D.msg = text === null ? 'Taken back.' : ''; if (r.key) D.key = r.key;
      if (r.name) { if (text) D.said[mode][r.name] = text; else delete D.said[mode][r.name]; D.when[r.name] = new Date().toISOString(); }
      tellAll();
      return r;
    }, function (e) { D.bad = true; D.msg = 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e) + '.'; }).then(function (r) { D.busy = false; if (r && r.ok && r.name) K.sign(r.name); paint(); return r; });
  }

  /* ── the form ── */
  function panel(el, o) {
    if (el.__sd) return el.__sd;
    D.o = D.o || o;
    style();
    var box = document.createElement('div'), F;
    box.className = 'sv sv-f svd';
    box.innerHTML = '<div class="sv-in"><p class="svd-how" role="group" aria-label="How it begins"><button type="button" data-m="will"><span>I’ll…</span></button><button type="button" data-m="idea"><span>Somebody could…</span></button></p>' +
      '<label class="sv-lb"><span class="svd-hid"></span><textarea rows="2" maxlength="600" autocapitalize="none"></textarea></label><label class="sv-lb sv-nm" hidden><span>Your name here</span><input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label>' +
      '<button type="button" class="sv-go" data-do="say"><span>Say it</span></button><p class="sv-as"></p></div>' +
      '<div class="sv-out" tabindex="-1" hidden><div class="svd-own"></div><p class="svd-h"></p><ul class="sv-all"></ul><p class="sv-un"></p></div><p class="sv-say" role="status"></p><p class="sv-key" hidden></p>';
    el.appendChild(box);
    F = el.__sd = { box: box, el: el, near: false, edit: false, msg: '', ta: box.querySelector('textarea'), name: box.querySelector('.sv-nm input') };
    F.clear = K.draft(F.ta, 'doing:' + K.fam());
    if (window.dictate) window.dictate(F.ta);
    F.ta.addEventListener('focus', function () { K.begin(F); paint(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-m],[data-do]') : null, act = b && b.dataset.do, text, name;
      if (!b || D.busy) return;
      F.msg = ''; D.msg = ''; D.bad = false;
      if (b.dataset.m) { D.mode = b.dataset.m; paint(); return F.ta.focus({ preventScroll: true }); }
      if (act === 'say') {
        text = whole(D.mode, F.ta.value); name = K.clean(F.name.value);
        if (!text) { K.begin(F); F.msg = 'Finish the sentence first.'; paint(); return F.ta.focus({ preventScroll: true }); }
        if (K.nameless() && !name) { K.begin(F); F.msg = 'Give a name for it to go under.'; paint(); return F.name.focus(); }
        F.ta.blur(); F.name.blur();
        say(D.mode, text, name).then(function (r) { if (!r || !r.ok) return; F.edit = false; F.ta.value = ''; F.clear(); paint(); box.querySelector('.sv-out').focus({ preventScroll: true }); read(); });
      }
      if (act === 'change') begin(b.dataset.w, rest(D.mine[b.dataset.w]));
      if (act === 'other') begin(b.dataset.w, '');
      if (act === 'back') say(b.dataset.w, null);
      if (act === 'keep') { F.edit = false; paint(); }
      if (act === 'not') { D.mine = { will: '', idea: '' }; D.given = 0; D.key = null; F.edit = false; F.name.value = ''; F.near = false; K.forget(); K.begin(F); read(); paint(); }
    });
    FORMS.push(F);
    K.ground(el);
    read(); paint();
    return F;
  }
  /* the box, open at one beginning or the other, with something in it or nothing */
  function begin(mode, words) {
    var F = FORMS[0];
    if (!F) return;
    D.mode = mode; D.msg = ''; D.bad = false; F.msg = ''; F.edit = true;
    if (words !== undefined) F.ta.value = words;
    K.begin(F); paint();
    var y = F.box.getBoundingClientRect();
    if (y.top < 0 || y.top > window.innerHeight * .6) F.box.scrollIntoView({ behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    F.ta.focus({ preventScroll: true });
  }

  /* ── the ideas, for anybody to take ── */
  function ideas(el) {
    if (el.__si) return el.__si;
    style();
    var box = document.createElement('div'), L;
    box.className = 'sv svd-l';
    box.innerHTML = '<ul class="svd-ideas"></ul><p class="svd-none" hidden></p><p class="svd-leave"><button type="button" class="svd-take" data-do="leave"><span>Leave one</span></button></p>';
    el.appendChild(box);
    L = el.__si = { box: box, el: el };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-do]') : null;
      if (!b || D.busy) return;
      if (b.dataset.do === 'leave') begin('idea', D.mine.idea ? rest(D.mine.idea) : '');
      if (b.dataset.do === 'take') begin('will', rest(D.said.idea[b.dataset.k]).replace(/[.\s]+$/, '') + ' (' + b.dataset.k + '’s idea)');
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
      Array.prototype.forEach.call(F.box.querySelectorAll('[data-m]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === D.mode)); });
      K.fill(q('.sv-lb>span'), START[D.mode] + '…');
      F.ta.placeholder = (D.mode === 'idea' ? D.o.hintIdea : D.o.hint) || '';
      q('.sv-nm').hidden = !(F.near && K.nameless());
      K.fill(q('.sv-in .sv-as'), K.goes(F, '', own ? '' : D.mode === 'idea' ? 'It’ll be there for whoever wants one.' : 'Then you’ll see what other people say they’ll do.') + (any ? ' <button type="button" class="sv-lk" data-do="keep">Leave it as it was</button>' : ''));
      if (out) {
        K.fill(q('.svd-own'), ['will', 'idea'].filter(function (m) { return D.mine[m]; }).map(function (m) { return '<p class="svd-mine">' + (m === 'will' ? '<b>' + (own ? 'This is a private copy, so it hasn’t gone anywhere.' : 'It’s there, under ' + K.esc(who || 'your name') + '.') + '</b> “' : '<b>' + (own ? 'And here’s your idea.' : 'It’s there for whoever wants one.') + '</b> “') + short(D.mine[m]) + '”</p>'; }).join(''));
        var see = !!D.mine.will && !own;
        K.fill(q('.svd-h'), others.length ? 'What other people say they’ll do' : D.read ? 'You’re the first to say. Whoever comes after you will find it here.' : ''); q('.svd-h').hidden = !see;
        K.fill(q('.sv-all'), others.slice(0, 40).map(function (k) { return '<li><b>' + K.esc(k) + '</b><i></i><span>' + short(D.said.will[k]) + '</span></li>'; }).join('')); q('.sv-all').hidden = !see || !others.length;
        ['will', 'idea'].forEach(function (m) { un += D.mine[m] ? '<button type="button" class="sv-lk" data-do="change" data-w="' + m + '">' + (D.mine.will && D.mine.idea ? m === 'will' ? 'Change what you’ll do' : 'Change your idea' : 'Change it') + '</button><button type="button" class="sv-lk" data-do="back" data-w="' + m + '">Take it back</button>' : '<button type="button" class="sv-lk" data-do="other" data-w="' + m + '">' + (m === 'will' ? 'Say what you’ll do' : 'Leave an idea for somebody else') + '</button>'; });
        K.fill(q('.sv-un'), un);
      }
      var say_ = q('.sv-say'), t = F.msg || D.msg; say_.className = 'sv-say' + (F.msg || D.bad ? ' bad' : ''); if (say_.textContent !== t) say_.textContent = t;
      var k = q('.sv-key'); k.hidden = !D.key;
      if (D.key) K.fill(k, 'You’re on the beach as <b>' + K.esc(D.key.name) + '</b>, and the key made for it is <code>' + K.esc(D.key.key) + '</code>. This device keeps it. Write it down to change your words from another.');
      if (F.el.__svg) K.reground(F.el);
    });
    LISTS.forEach(function (L) {
      var ks = late('idea'), none = L.box.querySelector('.svd-none');
      K.fill(L.box.querySelector('.svd-ideas'), ks.slice(0, 40).map(function (k) { return '<li><p>' + short(D.said.idea[k]) + '</p><p class="svd-by"><b>' + K.esc(k === who ? 'You' : k) + '</b>' + (k === who ? '' : '<button type="button" class="svd-take" data-do="take" data-k="' + K.esc(k) + '"><span>I’ll do that</span></button>') + '</p></li>'; }).join(''));
      none.hidden = !!ks.length; none.textContent = own ? 'Other people’s ideas are on the page itself. This is a private copy.' : D.read ? 'Nobody’s left one yet.' : 'Looking…';
      K.fill(L.box.querySelector('[data-do="leave"]'), '<span>' + (D.mine.idea ? 'Change yours' : 'Leave one') + '</span>');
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
