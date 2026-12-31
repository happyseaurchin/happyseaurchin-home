/* pass-on.js — A PAGE PASSED ON: a line of your own, kept on the beach, and then sent to whoever you like.
 *
 * David, 29 December 2026, of the two cuts of a page in parts: 'second cut should have the same input comment and going to
 * beach and the sharing enables external sharing too … with personal message/default. Just like first cut has just number with
 * additional optional comment.' The first cut's number and line are value.js; this is the second's, and the two are one look.
 *
 * ONE TAP, TWO THINGS. The line lands in the reader's own string at the second it's said, 'SHARE <the page> — the line'
 * (function:string 1): a share like any other, so the String, the page's own 'Passed on' list and anybody's AI read it with
 * nothing new kept anywhere. Then the phone's own share sheet opens with the line and a link; where there is none, or it
 * won't open, there are WhatsApp and a copy. The box is never empty: it starts with a line of the page's, to send as it is
 * or to write over.
 *
 * WHOEVER CAME BY A LINK PASSES ON THE CARD THEY CAME BY, 'SHARE happyseaurchin.com/string/<its address> — the line', so that a
 * line of people can be followed from hand to hand, thanked or not (documentary.1's catch, for David's third person: the one
 * who doesn't know whoever made it). Whoever came by nobody's begins a line with the page itself.
 *
 * THE LINK CARRIES THE SHARE'S OWN ADDRESS and nobody's name (?via=, function:string 5.4). Whoever opens it and says theirs
 * at the first cut thanks the one who sent it, at that address (value.js), and what has come back stands here, under what was
 * shared, with the line of people it came through, told once the reader is in it. A share made before, on the String or on
 * another device, is found again, so the same link can go to somebody else.
 *
 * NOBODY HAS TO LEAVE A LINE: the plain link goes without one, and says so. A private copy of a page only ever sends that.
 *
 * THE PLAIN FORM (plain: true; a cut marked data-plain, cuts.js): a comment and Share, and that's all of it. David, 31 December
 * 2026: 'just share. That's it. Comment, share.' The box starts empty and may stay so, since then the page goes by itself, 'SHARE
 * <the page>' with no line. Then the phone's own sheet, or a copy where there is none. Once it has gone, a way to do it again and
 * a way to take it back, and nothing else.
 *
 * window.sitePassOn: panel(el, { line, ask, go, url, title, tail, done, plain }). line is the words the box starts with, or a function
 * giving them; url the page's own address, where it isn't the one the site gives; tail what goes on after a '#'; done is
 * called once it has been passed on. paint() draws them again, where what line or tail give has changed. 'site:passed' fires
 * on window, { family, at }. Needs value.js. */
(function () {
  'use strict';
  if (window.sitePassOn) return;
  var K = window.siteValue && window.siteValue.kit;
  if (!K) return;
  var LINE = 'I thought of you while I was reading this.', ALL = [], CAN = !!navigator.share && !K.local(), styled = false, looked = '';
  /* at: the share's address, once there is one; line: what it says; sent: it has gone to somebody from here; back: who has
     answered it, null until that's been read; hands: whose hands it came through, whoever began it first */
  var M = { at: '', line: '', sent: false, busy: false, msg: '', bad: false, key: null, back: null, hands: null };

  var CSS =
    '.sv .svp-ways{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin-top:12px}.sv .svp-ways button.sv-go{margin:0}' +
    '.sv .svp-ways a.svp-w,.sv .svp-ways button.svp-w{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:48px;margin:0;padding:10px 20px;border:1.5px solid currentColor;border-radius:999px;background:none;box-shadow:none;color:inherit;font:inherit;font-weight:700;font-size:max(16px,1em);line-height:1.2;letter-spacing:normal;text-transform:none;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '.sv .svp-ways .svp-w:focus-visible{outline:2px solid currentColor;outline-offset:3px}.sv .svp-line{overflow-wrap:anywhere}.sv .svp-line:focus{outline:none}.sv .svp-line b{font-weight:700}.sv.svp .sv-in>.sv-lb:first-child{margin-top:0}.sv .svp-had{margin-top:14px}.sv .svp-back{margin-top:8px}.sv .svp-had a,.sv .svp-back a{color:inherit;text-underline-offset:3px}.sv .svp-plain{margin-top:10px}.sv .svp-plain button.sv-lk{min-height:34px}';
  function style() {
    K.style();
    if (styled) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* the beach's clock: ten digits for the moment (year, season, month, week, day, then the day in ninths and those in ninths),
     and three after the point, each a ninth of the last: a second and a half or so. As string.html has it, from bsp-mcp */
  function toAddress(when) {
    var month = when.getUTCMonth(), dom = when.getUTCDate(), sec = when.getUTCHours() * 3600 + when.getUTCMinutes() * 60 + when.getUTCSeconds() + when.getUTCMilliseconds() / 1000;
    var P = 86400 / 9, B = P / 9, part = Math.floor(sec / P), beat = Math.floor((sec - part * P) / B), left = sec - part * P - beat * B, w = B, tail = '', i, d;
    for (i = 0; i < 3; i++) { w /= 9; d = Math.min(8, Math.max(0, Math.floor(left / w))); tail += d + 1; left -= d * w; }
    return String(when.getUTCFullYear()) + (Math.floor(month / 3) + 1) + (month % 3 + 1) + (Math.floor((dom - 1) / 7) + 1) + ((dom - 1) % 7 + 1) + (part + 1) + (beat + 1) + '.' + tail;
  }
  /* a second of the beach's own time that nobody has shared in, since a share's address is all that says whose it is */
  function second(as, tries) {
    return Promise.all([
      fetch(K.BEACH + '?block=' + encodeURIComponent(as ? 'string:' + as : 'spine:string'), { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) {
        var iso = Date.parse((r.headers.get('X-Pscale-Now') || '').split(' | ')[0]);
        return (r.ok ? r.json() : Promise.resolve(null)).then(function (own) { return { at: toAddress(new Date(isNaN(iso) ? Date.now() : iso)), own: as ? own : null }; });
      }),
      K.json('/api/mirrors?family=string')
    ]).then(function (r) {
      var at = r[0].at, all = (r[1] && r[1].mirrors) || {}, taken = !!K.at(r[0].own, at) || Object.keys(all).some(function (k) { return !!K.shared(K.at(all[k], at)); });
      if (!taken) return at;
      if (tries >= 3) return '';
      return new Promise(function (ok) { setTimeout(ok, 1700); }).then(function () { return second(as, tries + 1); });
    });
  }

  /* ── what has been shared from here already, by this reader: their own string says ── */
  function walk(n, path, out) {
    var t = typeof n === 'string' ? n : n && typeof n === 'object' && typeof n._ === 'string' ? n._ : '', s = K.shared(t), k;
    if (s && path.length > 10) { s.at = path.slice(0, 10) + '.' + path.slice(10); out.push(s); }
    if (!n || typeof n !== 'object') return out;
    for (k in n) { if (/^[1-9]$/.test(k)) walk(n[k], path + k, out); else if (k === '_' && n._ && typeof n._ === 'object') walk(n._, path + '0', out); }
    return out;
  }
  function look() {
    var who = K.who();
    if (K.local() || !who || M.busy || looked === who) return;
    looked = who;
    Promise.all([K.json(K.BEACH + '?block=' + encodeURIComponent('string:' + who)), K.json('/api/mirrors?family=string')]).then(function (r) {
      if (M.busy || who !== K.who()) return;
      var all = (r[1] && r[1].mirrors) || {}, L = r[0] ? walk(r[0], '', []).filter(function (s) { return K.leads(all, s.url) === true; }).sort(function (a, b) { return b.at.localeCompare(a.at); }) : [];
      if (!M.at && L.length) { M.at = L[0].at; M.line = L[0].why; M.sent = true; ALL.forEach(done); }
      if (M.at) M.hands = K.hands(all, M.at).slice(0, -1);
      if (M.at) M.back = Object.keys(all).filter(function (k) { return K.low(k) !== K.low(who); }).map(function (k) { return { who: k, t: K.at(all[k], M.at).trim() }; }).filter(function (x) { return x.t && !/^(WITHDRAWN\b|SHARE\s)/i.test(x.t); });
      paint();
    });
  }

  /* ── sending it ── */
  function page(F) {
    var c = document.querySelector('link[rel="canonical"]');
    return F.o.url || (!K.local() && window.siteShareUrl ? window.siteShareUrl() : (c && c.href) || (K.fam() ? K.SITE + '/' + K.fam() : location.href.split('#')[0]));
  }
  function link(F) { var u = page(F), t = F.o.tail ? F.o.tail() : ''; return u + (M.at ? (u.indexOf('?') < 0 ? '?' : '&') + 'via=' + M.at : '') + (t ? '#' + t : ''); }
  function start(F) { return String((typeof F.o.line === 'function' ? F.o.line() : F.o.line) || LINE); }
  function typed(F) { return F.ta.value.replace(/\s+/g, ' ').trim() || (F.o.plain ? '' : start(F)); }
  function words(F) { return M.at ? M.line || (F.o.plain ? '' : start(F)) : typed(F); }
  function all(F) { return (words(F) ? words(F) + '\n' : '') + link(F); }
  function done(F) { if (F.o.done) F.o.done(); }
  /* the phone's own sheet: 'gone', 'stopped' where they thought better of it, or 'none' where it can't open */
  function sheet(F) {
    if (!CAN) return Promise.resolve('none');
    try { return navigator.share({ title: F.o.title || document.title.split(' | ')[0], text: words(F) || undefined, url: link(F) }).then(function () { return 'gone'; }, function (e) { return e && e.name === 'AbortError' ? 'stopped' : 'none'; }); }
    catch (e) { return Promise.resolve('none'); }
  }
  function copied(t) {
    function byHand() {
      var a = document.createElement('textarea'), ok = false;
      a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
      document.body.appendChild(a); a.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      a.remove();
      return ok;
    }
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(function () { return true; }, byHand) : Promise.resolve(byHand());
  }

  /* ── on the beach ── */
  function land(F, name) {
    var line = typed(F), through = [];
    M.busy = true; M.bad = false; M.msg = 'Putting your line on the beach…'; paint();
    return K.land('string', name, function (as) {
      return Promise.all([second(as, 0), window.siteValue.came()]).then(function (r) {
        /* somebody who came by a card passes that card on, as the String's own Pass on does, so a line of people can be followed
           from hand to hand; somebody who came by nobody's, or by their own, begins one with the page */
        var c = r[1], on = c && K.low(c.who) !== K.low(as), what = on ? K.SITE + '/string/' + c.at : page(F);
        through = on ? c.hands || [c] : [];
        return r[0] ? { at: r[0], text: 'SHARE ' + what + (line ? ' — ' + line : '') } : { ok: false, error: 'the beach is busy just now' };
      });
    }, K.intro).then(function (r) {
      if (!r || !r.ok) { M.bad = true; M.msg = K.refused(r, 'Not shared'); return r; }
      M.at = r.at; M.line = line; M.sent = false; M.back = []; M.hands = through; M.msg = ''; looked = r.name; if (r.key) M.key = r.key;
      return r;
    }, function (e) { M.bad = true; M.msg = 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e) + '.'; }).then(function (r) {
      M.busy = false;
      if (r && r.ok) { K.sign(r.name); try { window.dispatchEvent(new CustomEvent('site:passed', { detail: { family: K.fam(), at: M.at } })); } catch (e) { /* nobody was listening */ } }
      paint();
      return r;
    });
  }
  function takeBack() {
    if (!M.at || M.busy) return;
    M.busy = true; M.bad = false; M.msg = 'Taking it back…'; paint();
    K.voice().then(function (v) { return v.say({ field: 'string', at: M.at, text: 'WITHDRAWN', name: K.who() || undefined }); }).then(function (r) {
      if (r && r.ok) { M.at = ''; M.line = ''; M.back = null; M.msg = 'Taken back.'; try { window.dispatchEvent(new CustomEvent('site:passed', { detail: { family: K.fam(), at: '' } })); } catch (e) { /* nobody was listening */ } } else { M.bad = true; M.msg = K.refused(r, 'Not taken back'); }
    }, function (e) { M.bad = true; M.msg = 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e) + '.'; }).then(function () { M.busy = false; paint(); });
  }

  /* ── the form, and what stands in its place once it's shared ── */
  function panel(el, o) {
    if (el.__sp) return el.__sp;
    style();
    var box = document.createElement('div'), F;
    box.className = 'sv sv-f svp' + (o && o.plain ? ' svp-p' : '');
    box.innerHTML = '<div class="sv-in"><label class="sv-lb"><span></span><textarea rows="2" maxlength="600"></textarea></label>' +
      '<label class="sv-lb sv-nm" hidden><span>Your name here</span><input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label>' +
      '<button type="button" class="sv-go" data-do="pass"><span></span></button><p class="sv-as"></p><p class="svp-plain"><button type="button" class="sv-lk" data-do="plain"></button></p></div>' +
      '<p class="sv-out svp-line" tabindex="-1" hidden></p>' +
      '<p class="svp-ways" hidden><button type="button" class="sv-go" data-do="send"><span>Send it</span></button><a class="svp-w" data-do="wa" target="_blank" rel="noopener" href="#"><span>WhatsApp</span></a><button type="button" class="svp-w" data-do="copy"><span>Copy it</span></button></p>' +
      '<p class="sv-say" role="status"></p>' +
      '<div class="svp-more" hidden><p class="svp-had"></p><p class="svp-back"></p><ul class="sv-all"></ul><p class="sv-un"><button type="button" class="sv-lk" data-do="again">Write to somebody else</button><button type="button" class="sv-lk" data-do="back">Take it back</button></p></div>' +
      '<p class="sv-key" hidden></p>';
    el.appendChild(box);
    F = el.__sp = { box: box, el: el, o: o || {}, near: false, msg: '', bad: false, ta: box.querySelector('textarea'), name: box.querySelector('.sv-nm input') };
    /* what they'd begun to write, else the line it starts with */
    F.clear = K.draft(F.ta, 'pass:' + K.fam());
    if (!F.ta.value.trim() && !F.o.plain) F.ta.value = start(F);
    if (window.dictate) window.dictate(F.ta);
    F.aim = function () { box.querySelector('[data-do="wa"]').href = 'https://wa.me/?text=' + encodeURIComponent(all(F)); };
    F.ta.addEventListener('input', F.aim);
    function tell(t, bad) { F.msg = t; F.bad = !!bad; paint(); }
    function gone(how) { if (how === 'gone') { M.sent = true; tell(F.o.plain ? '' : 'Sent.'); } return how; }
    function copy(ok, no) { return copied(all(F)).then(function (did) { if (did) M.sent = true; tell(did ? ok : no, !did); return did; }); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-do]') : null, act = b && b.dataset.do, name;
      if (!b || M.busy) return;
      F.msg = ''; F.bad = false; M.msg = ''; M.bad = false;
      if (act === 'pass') {
        name = K.clean(F.name.value);
        if (K.nameless() && !name) { K.begin(F); tell('Give a name for it to go under.', true); return F.name.focus(); }
        F.ta.blur(); F.name.blur();
        land(F, name).then(function (r) {
          if (!r || !r.ok) return;
          F.clear(); ALL.forEach(done); paint();
          box.querySelector('.sv-out').focus({ preventScroll: true });
          /* a phone may refuse its sheet by now, the tap being a second or two old: then the buttons are there to press */
          return sheet(F).then(gone).then(function (how) { if (how === 'none' && F.o.plain) copy('Copied. Paste it to whoever you like.', 'Send them this: ' + link(F)); });
        });
      }
      if (act === 'send') sheet(F).then(gone).then(function (how) { if (how === 'none') copy('Copied. Paste it to whoever you like.', 'It wouldn’t open. Try WhatsApp.'); });
      if (act === 'wa') { F.aim(); M.sent = true; if (!M.at) done(F); setTimeout(paint, 400); }
      if (act === 'copy') copy('Copied. Paste it to whoever you like.', 'It couldn’t be copied.').then(function (did) { if (did && !M.at) done(F); });
      if (act === 'plain') sheet(F).then(gone).then(function (how) {
        if (how === 'gone') done(F);
        if (how === 'none') copy('Copied, with your line. Paste it to whoever you like.', 'It couldn’t be copied. The page’s address is ' + link(F)).then(function (did) { if (did) done(F); });
      });
      if (act === 'again') { M.at = ''; M.back = null; M.sent = false; F.ta.value = F.o.plain ? '' : start(F); paint(); F.ta.focus({ preventScroll: true }); }
      if (act === 'back') takeBack();
      if (act === 'not') { M.at = ''; M.line = ''; M.back = null; M.key = null; looked = ''; F.name.value = ''; F.near = false; K.forget(); K.begin(F); paint(); }
    });
    ALL.push(F);
    K.ground(el);
    if (K.nameless()) K.begin(F);
    look(); paint();
    return F;
  }
  /* the line it stands in, told backwards from whoever sent it here to whoever began it, each name a way to what they said */
  function had() {
    var L = (M.hands || []).slice().reverse(), n = L.length, a = function (s) { return '<a href="' + K.SITE + '/string/' + s.at + '" target="_blank" rel="noopener">' + K.esc(s.who) + '</a>'; };
    if (!M.hands) return '';
    if (!n) return 'This line of people begins with you.';
    if (n > 4) return 'You had it from ' + a(L[0]) + ', and it’s come through ' + (n - 1) + ' people before that, from ' + a(L[n - 1]) + ', who began it.';
    return 'You had it from ' + L.map(a).join(', who had it from ') + (n > 1 ? ', who began it.' : '.');
  }
  function answers() {
    return (M.back || []).slice(0, 40).map(function (x) {
      var m = /^(\S{1,12})\s+[—–-]\s+([\s\S]+)$/.exec(x.t), mark = m ? m[1] : x.t.length <= 12 ? x.t : '', t = m ? m[2] : mark ? '' : x.t;
      return '<li><b>' + K.esc(x.who) + '</b><i>' + K.esc(mark) + '</i>' + (t ? '<span>' + K.esc(t.length > 700 ? t.slice(0, 690).replace(/\s+\S*$/, '') + '…' : t) + '</span>' : '') + '</li>';
    }).join('');
  }
  function paint() {
    ALL.forEach(function (F) {
      var q = function (c) { return F.box.querySelector(c); }, out = !!M.at, own = K.local(), who = K.who();
      F.box.classList.toggle('busy', M.busy);
      q('.sv-in').hidden = out; q('.sv-out').hidden = q('.svp-more').hidden = !out; q('.svp-ways').hidden = !out && !own;
      if (K.nameless() && !F.near) K.begin(F);
      var bare = !!F.o.plain;
      K.fill(q('.sv-lb>span'), K.esc(F.o.ask || (bare ? 'A comment to go with it, if you like' : 'Your line to them')));
      q('.sv-nm').hidden = !K.nameless();
      K.fill(q('[data-do="pass"]'), '<span>' + K.esc(F.o.go || (bare ? 'Share' : 'Share it')) + '</span>');
      q('[data-do="pass"]').hidden = q('.svp-plain').hidden = own; q('[data-do="send"]').hidden = !CAN;
      if (bare) K.fill(q('.sv-in .sv-as'), own ? 'This is a private copy, so it won’t go on the beach.' : 'Anybody can read it' + (who && !K.button() ? ', under <b>' + K.esc(who) + '</b>' : '') + '. Then you choose who to send it to.' + (K.nameless() ? ' This device keeps the name, and a key to it.' : ''));
      else K.fill(q('.sv-in .sv-as'), K.goes(F, '', own ? 'The link goes to the page itself.' : 'Then you choose who to send it to.'));
      if (bare) { q('.svp-plain').hidden = q('[data-do="wa"]').hidden = q('.svp-had').hidden = q('.svp-back').hidden = q('[data-do="again"]').hidden = true; q('[data-do="copy"]').hidden = CAN; K.fill(q('[data-do="send"]'), '<span>' + (M.sent ? 'Share it again' : 'Send it') + '</span>'); }
      q('[data-do="plain"]').textContent = CAN ? 'Send it without leaving your line here' : 'Copy it without leaving your line here';
      if (out) {
        K.fill(q('.svp-line'), '<b>' + (bare ? 'Shared' : 'It’s there') + ', under ' + K.esc(who || 'your name') + '.</b>' + (M.line || !bare ? ' “' + K.esc(M.line || start(F)) + '”' : '') + (M.sent ? '' : bare ? ' Now send it.' : ' Now send it to them.'));
        K.fill(q('.svp-had'), had()); q('.svp-had').hidden = bare || !had();
        var n = (M.back || []).length, a = '<a href="' + K.SITE + '/string/' + M.at + '" target="_blank" rel="noopener">';
        K.fill(q('.svp-back'), n ? (n === 1 ? 'One person has' : n + ' people have') + ' ' + a + 'answered it</a>:' : 'When somebody thanks you, you’ll find it here, ' + a + 'under your line</a>.');
        K.fill(q('.sv-all'), answers()); q('.sv-all').hidden = bare || !n;
      }
      F.aim();
      var say = q('.sv-say'), t = M.msg || F.msg; say.className = 'sv-say' + ((M.msg ? M.bad : F.bad) ? ' bad' : ''); if (say.textContent !== t) say.textContent = t;
      var k = q('.sv-key'); k.hidden = !M.key;
      if (M.key) K.fill(k, 'You’re on the beach as <b>' + K.esc(M.key.name) + '</b>, and the key made for it is <code>' + K.esc(M.key.key) + '</code>. This device keeps it. Write it down to change your words from another.');
      if (F.el.__svg) K.reground(F.el);
    });
  }

  /* a name was given, or let go, at the page's other asking or on another tab */
  function whose() {
    if (M.busy) return;
    if (looked && looked !== K.who()) { M.at = ''; M.line = ''; M.back = null; M.key = null; looked = ''; }
    look(); paint();
  }
  window.addEventListener('site:value', whose);
  window.addEventListener('site:who', whose);
  window.addEventListener('storage', function (e) { if (e.key === 'render:who') whose(); });
  window.sitePassOn = { panel: panel, paint: paint };
})();
