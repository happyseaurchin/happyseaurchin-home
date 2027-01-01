/* value.js — WHAT A PAGE IS WORTH TO YOU: one number, 0 to 10, from whoever reads it.
 *
 * David, 27 December 2026: 'There should be a 1 to 10 evaluation. That's not part of the proposals, but I think it should
 * be. Evaluate page 0 to 10. … we have the share at the bottom as one of the buttons, but perhaps we need to have a value
 * button at the bottom as well.' The law is function:proposal 3.1.
 *
 * WHERE IT IS MET. theme.js has a line, 'Value', just after Share under the button in the corner, on every page that is a family's
 * face (a button of its own beside Share until 30 December 2026), and fetches this file on the first tap, never before. A page may also have the row in its own words, in an element marked
 * data-page-value (the first cut of a page in parts does: cuts.js), and theme.js fetches this file for it.
 *
 * WHERE IT STANDS. In the reader's own mirror of the family, <name>:<handle>, at 9.8: 9 is the page as a whole and an 8 is
 * where a thing is answered. A number and nothing more ('Value is just a generic numeric minimal form', David,
 * self-selection:happyseaurchin 1.18), though a line an AI says may go on after it ('8 — and why'). Saying it again
 * replaces it, and WITHDRAWN takes it back. Said through the beach's voice, as every answer is, so a reader with no name
 * is given one and its key in the same tap.
 *
 * AT THE FIRST CUT IT TAKES A LINE AS WELL (panel(el, { words, at })): the number, a line if you like, and one button, said
 * together as '8 at 1.1 — and the line' in the same place, 1.1 being the cut's own address: everybody there has read the same. David, 29 December 2026, who had made the first cut on /breaking-bread
 * and been handed his phone's share sheet: 'shouldn't it be on the beach?!?! … It is just part of the proposal on the beach,
 * in my mirror … And I can see other people's responses and evaluations once I give mine. And perhaps a note back to whoever
 * shared it that's tracked, as a kind of sign of thank you. This is the operational version of the first cut, for any
 * proposal with parts like this.' So everybody's lines stand in the form's place once yours is said. And where you came by a
 * link somebody passed on, which carries the number of their share and nobody's name (?via=, function:string 5.4), the same
 * words go to them as your thanks, an answer to that share like any other, in your own string at its address: '🙏 — the line'
 * (function:string 2), so the String counts it and shows it to them under what they shared. A share you've answered already
 * is left as it stands, and nobody thanks themselves. The second cut, where the page is passed on, is pass-on.js.
 *
 * THE PLAIN FORM (words: { plain: true }; a cut marked data-plain, cuts.js), for a page that should ask and be done: ten
 * squares, 1 to 10, a comment and Send, and once it's sent everybody's, with one way back into it. David, 31 December 2026, of
 * the cuts as they stood: 'I think there's too many options given in the cut. So just nice and clear, 1 to 10, and then
 * comment. That's it.' It lands where the other does and is read by everything that reads that. Left out are the words
 * about the row, who passed the page on and the state of your thanks; the thanks still go, and the line under the button says so.
 *
 * WHAT IT SHOWS. How many have been given, and what they were only once you have given yours, so that nobody's
 * number leans on anybody else's. Nothing is read until the row is on the screen. It moves no money: what things are worth
 * in the weightings is still read from the values people give one another over couplets (function:couplet 4.3).
 *
 * window.siteValue: AT · numberOf(text) · wordsOf(text) · mine() · panel(el, { bare, words, at }) · came() · toggle(button) ·
 * close() · kit, what pass-on.js and doing.js stand on. words is true, or the page's own: { ask, hint, go }, { plain: true } for the plain form, and { who: false } where the
 * page says for itself who passed it on; came() resolves to whoever that was, { at, who, why, hands }, hands being everybody
 * it came through, whoever began it first, or null. It fires 'site:value'
 * on window, { family, value }, whenever this reader's number changes, which is how the button comes to say '7/10'. */
(function () {
  'use strict';
  if (window.siteValue) return;
  var h = document.documentElement, AT = '9.8', WHO = 'render:who';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach', VOICE = 'https://beach.happyseaurchin.com/button/voice.js';
  /* people: what each gave, null until it has been read; mine: this reader's; trying: a number waiting for a name */
  var S = { people: null, words: {}, when: {}, mine: null, line: null, trying: null, busy: false, msg: '', bad: false, key: null, came: null, coming: null, thanks: '' }, PANELS = [], FORMS = [], SITE = 'https://happyseaurchin.com', TY = '🙏', reading = null, voicing = null, styled = false, proposed = '', POP = null, FROM = null;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* kept for this page alone */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clean(v) { return (window.cleanHandle ? window.cleanHandle(v) : String(v || '').replace(/[^A-Za-z0-9_\s-]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 32); }
  function me() { return clean(get(WHO) || ''); }
  function fam() {
    var f = window.siteDoorFamily ? window.siteDoorFamily() : null;
    return f && f.name ? f.name : String(h.getAttribute('data-proposal') || h.getAttribute('data-family') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  }
  /* a private copy of a page says nothing to the beach: the number is held in the tab, so that the row can be tried */
  function local() { return !!window.__PREVIEW__ || !fam(); }
  function buttonShown() { return !!(window.beachVoice && window.beachVoice.button && window.beachVoice.button.shown && window.beachVoice.button.shown()); }

  /* '7', '7/10', '7 out of 10', '7.5 — and why': the number, or null where there is none from 0 to 10 */
  function numberOf(t) {
    var m = /^\s*(\d{1,2})(?:[.,](\d))?(?![\d.,]*\d)/.exec(String(t == null ? '' : t));
    if (!m) return null;
    var n = +m[1] + (m[2] ? +m[2] / 10 : 0);
    return n <= 10 ? n : null;
  }
  /* the line that goes on after the number: '8 — and why', or '8 at 1.1 — and why' where it was given at a cut. A number that came
     with none has none: the end of '8 at 1.12' is where it was given, and nobody's words (1 January 2027) */
  function wordsOf(t) {
    var m = /^\s*\d{1,2}(?:[.,]\d)?(?:\s*(?:\/|out of)\s*10)?(?:\s+at\s+\d(?:\.\d+)?)?(?![\d.,]*\d)\s*[—–:,.-]+\s*([\s\S]+)$/.exec(String(t == null ? '' : t));
    return m ? m[1].trim() : '';
  }
  function lineAt(b) {
    var n = b, ds = AT.replace('.', '');
    for (var i = 0; i < ds.length; i++) { if (!n || typeof n !== 'object') return ''; n = n[ds[i]]; }
    while (n && typeof n === 'object') n = n._;
    return typeof n === 'string' ? n : '';
  }

  /* whether this mirror's 9.8 can take a number: not where the family keeps time (its mirrors run deeper than one floor), and
     not where something else already stands there, which nobody's tap may write over */
  function takes(b) {
    if (!b || typeof b !== 'object') return true;
    if (b._ && typeof b._ === 'object') return false;
    var t = lineAt(b);
    return !t || numberOf(t) !== null || /^\s*WITHDRAWN\b/i.test(t);
  }

  /* ── what has been given: everyone's from the crowd's one copy, the reader's own read fresh beside it ── */
  function json(u) { return fetch(u, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }); }
  function read() {
    var f = fam(), who = me();
    if (local()) { S.people = {}; return Promise.resolve(); }
    if (reading) return reading;
    return reading = Promise.all([json('/api/mirrors?family=' + encodeURIComponent(f)), who ? json(BEACH + '?block=' + encodeURIComponent(f + ':' + who)) : null]).then(function (r) {
      var all = r[0] && r[0].mirrors, out = {}, said = {};
      if (all) Object.keys(all).forEach(function (k) { var t = lineAt(all[k]), n = numberOf(t); if (n !== null) { out[k] = n; said[k] = wordsOf(t); } });
      if (who) {
        /* what was given a moment ago stands, whatever an older copy says */
        var just = S.given && Date.now() - S.given < 60000, own = just ? S.mine : r[1] ? numberOf(lineAt(r[1])) : who in out ? out[who] : null;
        if (just) said[who] = S.line || ''; else if (r[1]) said[who] = wordsOf(lineAt(r[1]));
        if (own === null) { delete out[who]; delete said[who]; } else out[who] = own;
        if (r[1] || all) { mineIs(own, who); S.line = own === null ? null : said[who] || ''; }
      }
      if (all) { S.people = out; S.words = said; S.when = r[0].touched || {}; }
    }).then(function () { reading = null; paint(); }, function () { reading = null; paint(); });
  }
  function mineIs(n, who) {
    var was = mine();
    S.mine = n;
    put('site:value:' + fam(), n === null ? null : who + ' ' + n);
    if (was !== n) { try { window.dispatchEvent(new CustomEvent('site:value', { detail: { family: fam(), value: n } })); } catch (e) { /* the button says it at the next page */ } }
  }
  /* this reader's number, as this device last knew it */
  function mine() {
    if (S.mine !== null) return S.mine;
    var m = /^(.+) ([\d.]+)$/.exec(get('site:value:' + fam()) || '');
    return m && m[1] === me() ? +m[2] : null;
  }

  /* ── who passed it to you: the number a passed-on link carries is the address of a share on the String, so whoever reads the
     String there learns whose it was, and a link names nobody who didn't share (function:string 5.4) ── */
  function low(v) { return String(v || '').toLowerCase(); }
  function lineOf(b, at) {
    var n = b, ds = String(at).replace('.', '');
    for (var i = 0; i < ds.length; i++) { if (!n || typeof n !== 'object') return ''; n = n[ds[i] === '0' ? '_' : ds[i]]; }
    return typeof n === 'string' ? n : n && typeof n._ === 'string' ? n._ : '';
  }
  function via() {
    var k = 'site:via:' + fam(), m = /[?&]via=(\d{10}\.\d{1,4})(?:&|$)/.exec(location.search);
    try { if (m) sessionStorage.setItem(k, m[1]); return m ? m[1] : sessionStorage.getItem(k) || ''; } catch (e) { return m ? m[1] : ''; }
  }
  function pathOf(u) { try { var x = new URL(u, SITE); return /^(www\.)?happyseaurchin\.com$/.test(x.hostname) ? low(x.pathname.replace(/\.html$/, '').replace(/(.)\/+$/, '$1')) : ''; } catch (e) { return ''; } }
  function shared(t) {
    var m = /^\s*SHARE\s+(\S+)(?:\s+for\s+[A-Za-z0-9_][A-Za-z0-9_ -]{0,40}?)?(?:\s+[—–-]+\s*([\s\S]*))?\s*$/i.exec(t || '');
    return m ? { url: m[1].replace(/^<|>$/g, ''), why: (m[2] || '').trim() } : null;
  }
  function shareAt(all, at) {
    var ks = Object.keys(all);
    for (var i = 0; i < ks.length; i++) { var s = shared(lineOf(all[ks[i]], at)); if (s) { s.at = at; s.who = ks[i]; return s; } }
    return null;
  }
  /* whether a share is of this very page, or of a card that is one, however many hands back: true, false where it goes
     somewhere else, and null where the line has been broken by a card that was taken back, so nobody can say */
  function leads(all, u) {
    var f = fam(), canon = document.querySelector('link[rel="canonical"]'), seen = {}, p, c, s;
    for (;;) {
      p = pathOf(u);
      if (!p) return false;
      if (p === '/' + f || p === '/proposal/' + f || p === pathOf(location.pathname) || (canon && p === pathOf(canon.href))) return true;
      c = /^\/string\/(\d{10}\.\d{1,4})$/.exec(p);
      if (!c || seen[c[1]]) return false;
      seen[c[1]] = 1; s = shareAt(all, c[1]);
      if (!s) return null;
      u = s.url;
    }
  }
  /* the line of people a share stands in, whoever began it first: each card says whose card it goes on from. Nobody is in it
     twice running, and where a card has been taken back it begins with whoever comes after that */
  function hands(all, at) {
    var out = [], seen = {}, s, c;
    while (at && !seen[at] && (s = shareAt(all, at))) {
      seen[at] = 1;
      if (!out.length || low(out[0].who) !== low(s.who)) out.unshift(s);
      c = /^\/string\/(\d{10}\.\d{1,4})$/.exec(pathOf(s.url)); at = c ? c[1] : '';
    }
    return out;
  }
  function came() {
    if (S.coming) return S.coming;
    var at = via();
    if (!at || local()) return S.coming = Promise.resolve(null);
    return S.coming = json('/api/mirrors?family=string').then(function (d) {
      var all = (d && d.mirrors) || {}, s = shareAt(all, at);
      S.came = s && leads(all, s.url) !== false ? s : null;
      if (S.came) S.came.hands = hands(all, at);
      var was = S.came && me() ? lineOf(all[me()], at).trim() : '';
      if (was && owed() && !S.thanks && !/^WITHDRAWN\b/i.test(was)) S.thanks = was.indexOf(TY) === 0 ? 'sent' : 'there';
      paint();
      return S.came;
    });
  }
  /* how a string of one's own opens, as string.html opens it */
  function intro(as) { return 'MIRROR — ' + as + '’s string (spine:string, function:string): each thing they shared, at the second they shared it, and each answer they gave, at the address of what they answered. Sovereign to them; nobody else writes here.'; }
  /* the thank-you: this reader's words, as their answer to the share they came by. One line of theirs stands at a share, so one
     they've put there already, a heart or a remark, is never written over; and nobody answers a share of their own */
  function owed() { return !!S.came && low(S.came.who) !== low(me()); }
  function thank(as, words) {
    var c = S.came;
    if (!c || low(c.who) === low(as)) { S.thanks = ''; return Promise.resolve(); }
    S.thanks = 'going'; paint();
    return Promise.all([voice(), json(BEACH + '?block=' + encodeURIComponent('string:' + as))]).then(function (r) {
      var was = lineOf(r[1], c.at).trim();
      if (words === null ? was.indexOf(TY) !== 0 : was && was.indexOf(TY) !== 0 && !/^WITHDRAWN\b/i.test(was)) return words === null ? '' : 'there';
      return r[0].say({ field: 'string', at: c.at, text: words === null ? 'WITHDRAWN' : TY + (words ? ' — ' + words : ''), name: as, intro: intro(as) }).then(function (w) { return w && w.ok ? (words === null ? '' : 'sent') : 'missed'; });
    }).catch(function () { return 'missed'; }).then(function (how) { S.thanks = how; paint(); });
  }

  function voice() {
    if (window.beachVoice && window.beachVoice.say) return Promise.resolve(window.beachVoice);
    return voicing || (voicing = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = VOICE; s.async = true;
      s.onload = function () { window.beachVoice ? ok(window.beachVoice) : no(new Error('its voice did not load')); };
      s.onerror = function () { voicing = null; no(new Error('its voice did not load')); };
      (document.head || h).appendChild(s);
    }));
  }
  function why(r) {
    var c = r && r.code;
    if (r && r.quiet) return '';
    if (c === 'taken') return 'Something else stands where the number would go here, so it wasn’t given.';
    return c === 'lock_required' || c === 'handle_bound' || (r && r.status === 403) ? 'That name’s words are kept under another key. If it’s yours, try again with the key you used before.' : 'Not given: ' + ((r && r.error) || 'the beach did not answer') + '.';
  }
  /* said into the reader's own mirror; a reader with no name yet comes in by the one on the form */
  function give(n, name, words, at) {
    /* where on the page it was given, if that was at a cut: everybody there has read the same, so those numbers can stand side by
       side, and one from the corner could be about any of it. A number changed from the corner is the corner's (29 December 2026) */
    var place = /^\d(\.\d+)?$/.test(at || '') ? ' at ' + at : '';
    if (S.busy) return Promise.resolve();
    if (local()) { S.trying = null; S.mine = n; S.line = n === null ? null : words === undefined ? S.line || '' : words; S.msg = ''; paint(); return Promise.resolve({ ok: true, name: '' }); }
    var who = me() || name || '', f = fam(), fresh = !me() && !buttonShown();
    S.busy = true; S.bad = false; S.msg = n === null ? 'Taking it back…' : 'Giving it ' + n + '…'; paint();
    return voice().then(function (v) {
      var door = fresh && v.enter ? v.enter({ field: f, name: who }) : Promise.resolve({ ok: true, name: who });
      return door.then(function (r) {
        if (!r || !r.ok) return r;
        var as = r.name || who || '';
        return (as ? json(BEACH + '?block=' + encodeURIComponent(f + ':' + as)) : Promise.resolve(null)).then(function (own) {
          if (!takes(own)) return { ok: false, code: 'taken' };
          /* a new number said from the corner keeps the line that went with the old one */
          if (words === undefined) words = own ? wordsOf(lineAt(own)) : '';
          return v.say({ field: f, at: AT, text: n === null ? 'WITHDRAWN' : n + place + (words ? ' — ' + words : ''), name: as || undefined });
        }).then(function (s) {
          if (s && s.ok) { var k = v.made ? v.made({ field: f, name: s.name || r.name || who }) : null; if (k && k.key) S.key = k; }
          return s;
        });
      });
    }).then(function (r) {
      if (!r || !r.ok) { S.bad = true; S.msg = why(r); return r; }
      var as = clean(r.name || who);
      if (as) put(WHO, as);
      S.trying = null; S.msg = n === null ? 'Taken back.' : ''; S.given = Date.now();
      if (S.people) { if (n === null) delete S.people[as]; else S.people[as] = n; }
      if (n === null) { delete S.words[as]; S.line = null; } else { S.words[as] = S.line = words || ''; S.when[as] = new Date().toISOString(); }
      mineIs(n, as);
      return { ok: true, name: as };
    }, function (e) { S.bad = true; S.msg = 'Couldn’t reach the beach: ' + (e && e.message ? e.message : e) + '.'; }).then(function (r) { S.busy = false; paint(); return r; });
  }

  /* one line said into a mirror of this reader's own, for the page's other askings: somebody with no name here comes in by the
     one on the form, and the key made for it is handed back once. what(name) gives { at, text }, or the refusal to pass on */
  function land(field, name, what, opens) {
    var who = me() || name || '', fresh = nameless();
    return voice().then(function (v) {
      return (fresh && v.enter ? v.enter({ field: field, name: who, intro: opens ? opens(who) : undefined }) : Promise.resolve({ ok: true, name: who })).then(function (r) {
        if (!r || !r.ok) return r;
        var as = r.name || who || '';
        return Promise.resolve(what(as)).then(function (w) {
          if (!w || !w.text) return w;
          return v.say({ field: field, at: w.at, text: w.text, name: as || undefined, intro: as && opens ? opens(as) : undefined }).then(function (s) {
            if (!s || !s.ok) return s;
            var nm = clean(s.name || as), k = v.made ? v.made({ field: field, name: nm }) : null;
            return { ok: true, name: nm, at: w.at, key: k && k.key ? k : null };
          });
        });
      });
    });
  }
  /* the same refusals, in the same words, wherever something wasn't said */
  function refused(r, what) {
    var c = r && r.code;
    if (r && r.quiet) return '';
    return c === 'lock_required' || c === 'handle_bound' || (r && r.status === 403) ? 'That name’s words are kept under another key. If it’s yours, try again with the key you used before.' : what + ': ' + ((r && r.error) || 'the beach did not answer') + '.';
  }

  /* ── the row ── */
  var CSS =
    '.sv{color:inherit;text-align:left;line-height:1.45}.sv p{margin:0;max-width:none}.sv [hidden]{display:none!important}' +
    '.sv .sv-q{margin:0 0 10px;font-weight:700}' +
    '.sv .sv-row{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:3px;align-items:end}' +
    '.sv .sv-row button{display:block;box-sizing:border-box;width:100%;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:8px;background:none;box-shadow:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '.sv .sv-row b{display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:44px;border:1.5px solid currentColor;border-color:color-mix(in srgb,currentColor 48%,transparent);border-radius:8px;font-size:16px;font-weight:650;line-height:1;transition:background-color .15s}' +
    '.sv .sv-row b span{font-variant-numeric:tabular-nums}' +
    '@media (hover:hover){.sv .sv-row button:hover b{background:color-mix(in srgb,currentColor 14%,transparent)}}' +
    '.sv .sv-row button[aria-pressed="true"] b{background:currentColor;border-color:currentColor}.sv .sv-row button[aria-pressed="true"] b span{color:var(--sv-ground,#fff)}' +
    '.sv .sv-row button:focus-visible{outline:2px solid currentColor;outline-offset:2px}.sv.busy .sv-row{opacity:.6;pointer-events:none}' +
    '.sv .sv-d{display:none;flex-direction:column-reverse;align-items:center;gap:3px;height:30px;padding-bottom:5px;box-sizing:border-box;font:600 11px/1 ui-sans-serif,system-ui,sans-serif;font-style:normal}.sv.seen .sv-d{display:flex}' +
    '.sv .sv-d u{display:block;width:7px;height:7px;border-radius:50%;background:currentColor;text-decoration:none;animation:sv-in .35s cubic-bezier(.3,1.5,.6,1) both}@keyframes sv-in{from{transform:translateY(-12px);opacity:0}}' +
    '.sv .sv-ends{display:flex;justify-content:space-between;gap:12px;margin-top:5px;font-size:13px;line-height:1.3;opacity:.8}' +
    '.sv .sv-say{margin-top:8px;min-height:1.45em}.sv .sv-say:empty{margin:0;min-height:0}.sv .sv-say.bad{font-weight:600}.sv .sv-as{margin-top:4px;font-size:14px}.sv .sv-as:empty{display:none}.sv .sv-key{margin-top:8px;font-size:14px}.sv .sv-key code{font:600 14px ui-monospace,Menlo,Consolas,monospace}' +
    '.sv button.sv-lk{display:inline;min-height:0;margin:0;padding:1px 0;border:0;border-radius:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.sv .sv-name{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:0 0 6px}.sv .sv-name label{flex:1 1 150px;font-size:13px;font-weight:600}' +
    '.sv .sv-name input{display:block;box-sizing:border-box;width:100%;min-height:42px;margin:3px 0 0;padding:8px 10px;border:1.5px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:400 16px/1.3 ui-sans-serif,system-ui,sans-serif;letter-spacing:normal;text-transform:none}' +
    '.sv .sv-name button{min-height:42px;margin:0;padding:8px 16px;border:0;border-radius:999px;background:currentColor;font:inherit;font-weight:700;cursor:pointer}.sv .sv-name button span{color:var(--sv-ground,#fff)}' +
    '.sv .sv-who{margin:0 0 14px}.sv .sv-lb{display:block;position:relative;margin:16px 0 0;font-size:15px;font-weight:600;line-height:1.35;letter-spacing:normal;text-transform:none}.sv .sv-lb>span:first-child{display:block;margin:0 0 5px}' +
    '.sv .sv-lb textarea,.sv .sv-lb input{display:block;box-sizing:border-box;width:100%;min-height:46px;margin:0;padding:9px 12px;border:1.5px solid currentColor;border-color:color-mix(in srgb,currentColor 55%,transparent);border-radius:10px;background:transparent;background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;font:inherit;font-weight:400;font-size:max(16px,1em);line-height:1.4;letter-spacing:normal;text-transform:none;resize:vertical;user-select:text;-webkit-user-select:text}.sv .sv-lb textarea{min-height:70px}' +
    '.sv .sv-lb textarea::placeholder{color:inherit;opacity:.6}.sv .sv-lb textarea:focus-visible,.sv .sv-lb input:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.sv .dictate{position:absolute;z-index:2;box-sizing:border-box;width:22px;height:22px;display:grid;place-items:center;border:1px solid currentColor;border-radius:50%;background:transparent;color:inherit;opacity:.75;cursor:pointer}.sv .dictate svg{fill:currentColor}.sv .dictate[aria-pressed="true"]{opacity:1;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 30%,transparent)}.sv .dictate[hidden]{display:none}' +
    '.sv button.sv-go{display:inline-flex;align-items:center;justify-content:center;gap:9px;box-sizing:border-box;min-height:48px;margin:16px 0 0;padding:10px 24px;border:0;border-radius:999px;background:currentColor;box-shadow:none;color:inherit;font:inherit;font-weight:700;font-size:max(16px,1em);line-height:1.2;letter-spacing:normal;text-transform:none;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.sv button.sv-go>*{color:var(--sv-ground,#fff)}.sv button.sv-go:focus-visible{outline:2px solid currentColor;outline-offset:3px}.sv.busy button.sv-go{opacity:.55;pointer-events:none}' +
    '.sv .sv-in>.sv-as{margin-top:9px;font-size:14px;line-height:1.4;opacity:.9}.sv .sv-out:focus{outline:none}.sv .sv-all{list-style:none;margin:0;padding:0}.sv .sv-all li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 12px;margin:0;padding:9px 0 10px;border:0;border-bottom:1px solid;border-color:color-mix(in srgb,currentColor 26%,transparent);background:none;line-height:1.4}.sv .sv-all li::before,.sv .sv-all li::after{content:none}' +
    '.sv .sv-all b{font-weight:700;overflow-wrap:anywhere}.sv .sv-all i{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums}.sv .sv-all span{grid-column:1/-1;overflow-wrap:anywhere;white-space:pre-line}.sv .sv-ty{margin-top:12px}.sv .sv-ty a{color:inherit;text-underline-offset:3px}.sv .sv-un{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:10px}.sv .sv-un button.sv-lk{min-height:34px}' +
    '.sv.sv-p .sv-row{grid-template-columns:repeat(10,minmax(0,1fr))}.sv.sv-p button.sv-bk{min-height:44px;margin-left:18px}@media (max-width:350px){.sv.sv-p .sv-row{grid-template-columns:repeat(5,minmax(0,1fr))}}' +
    '@media (max-width:350px){.sv .sv-row{grid-template-columns:repeat(6,minmax(0,1fr))}.sv .sv-ends span:first-child::before{content:"0 is "}.sv .sv-ends span:last-child::before{content:"10 is "}}' +
    '.sv-pop{position:fixed;z-index:46;box-sizing:border-box;margin:0;padding:14px 16px 13px;border:1px solid rgba(91,63,207,.32);border-radius:14px;background:#fbfaf7;color:#3d2a96;--sv-ground:#fbfaf7;box-shadow:0 10px 34px rgba(20,10,60,.22);font:15px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:normal;text-transform:none}.sv-pop[hidden]{display:none}' +
    '.sv-pop .sv-say,.sv-pop .sv-as,.sv-pop .sv-key{color:#1d1a24}.sv-pop .sv-name button{background:#5b3fcf}.sv-pop .sv-row button[aria-pressed="true"] b{background:#5b3fcf;border-color:#5b3fcf}' +
    'html[data-theme="dark"] .sv-pop{background:#201d29;color:#cdbfff;--sv-ground:#17121f;border-color:rgba(171,152,255,.35);box-shadow:0 10px 34px rgba(0,0,0,.5)}html[data-theme="dark"] .sv-pop .sv-say,html[data-theme="dark"] .sv-pop .sv-as,html[data-theme="dark"] .sv-pop .sv-key{color:#ece8f6}' +
    'html[data-theme="dark"] .sv-pop .sv-name button,html[data-theme="dark"] .sv-pop .sv-row button[aria-pressed="true"] b{background:#ab98ff;border-color:#ab98ff}' +
    'html.aid-open .sv-pop,body:has(dialog[open]) .sv-pop{display:none}' +
    '@media (prefers-reduced-motion:reduce){.sv *,.sv-pop{animation:none!important;transition:none!important}}@media print{.sv-pop{display:none}}';
  function style() {
    if (styled) return;
    styled = true;
    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || h).appendChild(st);
  }
  /* the ground a page's own row stands on, for the figure on the number you chose; a page that says --sv-ground is believed */
  function ground(el) {
    if (getComputedStyle(el).getPropertyValue('--sv-ground').trim()) return;
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var c = getComputedStyle(e).backgroundColor;
      if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) { el.__svg = true; el.style.setProperty('--sv-ground', c); return; }
    }
  }

  function panel(el, opts) {
    opts = opts || {};
    if (opts.words) return cutForm(el, opts.words, opts.at);
    if (el.__sv) return el.__sv;
    style();
    var box = document.createElement('div'), row = '', i;
    for (i = 0; i <= 10; i++) row += '<button type="button" data-n="' + i + '" aria-pressed="false" aria-label="' + i + ' out of 10"><i class="sv-d" aria-hidden="true"></i><b><span>' + i + '</span></b></button>';
    box.className = 'sv';
    box.innerHTML = (opts.bare ? '' : '<p class="sv-q">What’s this page worth to you?</p>') + '<div class="sv-row" role="group" aria-label="From 0, nothing, to 10, a great deal">' + row + '</div>' +
      '<p class="sv-ends" aria-hidden="true"><span>nothing</span><span>a great deal</span></p><p class="sv-say" role="status"></p><div class="sv-as"></div><p class="sv-key" hidden></p>';
    el.appendChild(box);
    var bs = Array.prototype.slice.call(box.querySelectorAll('.sv-row button'));
    bs.forEach(function (b, k) {
      b.addEventListener('click', function () {
        if (S.busy) return;
        S.bad = false; S.msg = '';
        if (k === mine() && S.trying === null) return paint();
        if (local() || me() || buttonShown()) return give(k);
        S.trying = k; paint();
        var go = box.querySelector('.sv-name button'); if (go) go.focus({ preventScroll: true });
      });
      b.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? k + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? k - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 10 : -1;
        if (to < 0 || to > 10) return;
        e.preventDefault(); bs[to].focus();
      });
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-do]') : null;
      if (!b) return;
      if (b.dataset.do === 'back') give(null);
      if (b.dataset.do === 'not') forget();
    });
    var P = el.__sv = { box: box, bs: bs, el: el };
    PANELS.push(P);
    if (!opts.pop) {
      ground(el);
      if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); read(); } }); io.observe(box); } else read();
    }
    paint();
    return P;
  }

  function list(o) {
    var L = Object.keys(o).sort(function (a, b) { return o[b] - o[a] || a.localeCompare(b); });
    return L.slice(0, 6).map(function (k) { return esc(k) + ' ' + o[k]; }).join(', ') + (L.length > 6 ? ' and ' + (L.length - 6) + ' more' : '');
  }
  function paint() {
    var n = mine(), who = me(), others = {}, c = 0, at = {};
    Object.keys(S.people || {}).forEach(function (k) { if (k === who) return; others[k] = S.people[k]; c++; var r = Math.round(S.people[k]); at[r] = (at[r] || 0) + 1; });
    var given = n !== null, on = S.trying !== null ? S.trying : given ? Math.round(n) : -1;
    var say = S.msg || (S.trying !== null ? '' : given ? 'You gave it ' + n + '.' + (S.people && !local() ? c ? ' So far: ' + list(others) + '.' : ' You’re the first.' : local() ? ' This is a private copy, so it hasn’t gone anywhere.' : '')
      : c ? (c === 1 ? 'One has' : c + ' have') + ' been given so far. You’ll see ' + (c === 1 ? 'it' : 'them') + ' once you’ve given yours.' : '');
    PANELS.forEach(function (P) {
      P.box.classList.toggle('busy', S.busy); P.box.classList.toggle('seen', given && c > 0);
      P.bs.forEach(function (b, k) {
        b.setAttribute('aria-pressed', String(k === on));
        var d = b.querySelector('.sv-d'), m = given ? at[k] || 0 : 0;
        if (d.__m === m) return;
        d.__m = m; d.innerHTML = m > 2 ? '<u></u><u style="animation-delay:.08s"></u>' + (m > 3 ? '' : '<u style="animation-delay:.16s"></u>') : m ? '<u></u>' + (m > 1 ? '<u style="animation-delay:.08s"></u>' : '') : '';
        if (m > 3) d.innerHTML = '<u></u><span>' + m + '</span>';
      });
      var p = P.box.querySelector('.sv-say'); p.className = 'sv-say' + (S.bad ? ' bad' : ''); if (p.innerHTML !== say) p.innerHTML = S.msg ? esc(say) : say;
      var as = P.box.querySelector('.sv-as'), mode = local() ? 'local' : S.trying !== null ? 'name' : buttonShown() ? 'button' : who ? (given ? 'given ' : 'as ') + who : 'nobody';
      if (as.__m !== mode) {
        as.__m = mode;
        as.innerHTML = mode === 'name' ? '<form class="sv-name"><label>Your name here<input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label><button type="submit"><span></span></button></form>Anyone can read it. This name and its key are made for you, and this device keeps them. If you’ve a name on the beach already, put that.'
          : mode === 'button' ? 'It goes through your beach button, where anyone can read it.'
          : mode === 'nobody' ? 'It goes under a name, and anyone can read it.'
          : who && mode !== 'local' ? (given ? 'Given as <b>' + esc(who) + '</b>, where anyone can read it. <button type="button" class="sv-lk" data-do="back">Take it back</button>' : 'It goes under <b>' + esc(who) + '</b>, where anyone can read it. <button type="button" class="sv-lk" data-do="not">Not you?</button>') : '';
        if (mode === 'name') form(as);
      }
      if (mode === 'name') as.querySelector('button span').textContent = 'Give it ' + S.trying;
      var k = P.box.querySelector('.sv-key'); k.hidden = !S.key;
      if (S.key && !k.innerHTML) k.innerHTML = 'You’re on the beach as <b>' + esc(S.key.name) + '</b>, and the key made for it is <code>' + esc(S.key.key) + '</code>. This device keeps it. Write it down to change your words from another.';
      if (P.el.__svg) ground2(P.el);
    });
    FORMS.forEach(paintForm);
    if (POP && !POP.hidden) place();
  }
  function ground2(el) { el.style.removeProperty('--sv-ground'); ground(el); }
  function form(as) {
    var f = as.querySelector('form'), box = f.querySelector('input');
    box.value = proposed;
    if (!proposed) voice().then(function (v) { return v.propose ? v.propose() : ''; }).then(function (p) { proposed = clean(p); if (!box.value) box.value = proposed; }, function () { /* they type one */ });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var w = clean(box.value);
      if (!w) { S.bad = true; S.msg = 'Give a name for it to go under.'; paint(); return box.focus(); }
      box.blur(); give(S.trying, w);
    });
  }

  /* ── the first cut's form: the row, a line if they like, and one button; and in its place, once it's said, everybody's ── */
  function draft(box, key) {
    if (window.keepDraft) return window.keepDraft(box, key);
    var k = 'draft:' + key, was = '';
    try { was = sessionStorage.getItem(k) || ''; } catch (e) { /* nothing is kept */ }
    if (!box.value && was) box.value = was;
    box.addEventListener('input', function () { try { sessionStorage.setItem(k, box.value); } catch (e) { /* nothing is kept */ } });
    return function () { try { sessionStorage.removeItem(k); } catch (e) { /* nothing was */ } };
  }
  function fill(el, html) { if (el.__h !== html) { el.__h = html; el.innerHTML = html; } }
  /* a name is asked for only of somebody who has none here, and only once they've begun; one is proposed, so nothing need be typed */
  function nameless() { return !local() && !me() && !buttonShown(); }
  function begin(F) {
    if (F.near) return;
    F.near = true;
    if (!F.name.value) F.name.value = proposed;
    if (nameless() && !proposed) voice().then(function (v) { return v.propose ? v.propose() : ''; }).then(function (p) { proposed = clean(p); if (!F.name.value) F.name.value = proposed; }, function () { /* they type one */ });
  }
  /* where it goes and who can read it, said before anything is; too: who else it goes to, then: what comes of it */
  function goes(F, too, then) {
    return (local() ? 'This is a private copy, so it won’t go on the beach.' : buttonShown() ? 'It goes through your beach button, where anyone can read it' + too + '.'
      : me() ? 'It goes under <b>' + esc(me()) + '</b>, where anyone can read it' + too + '.'
      : 'It goes under ' + (F.near ? 'that' : 'a') + ' name, where anyone can read it' + too + '.') + (then ? ' ' + then : '') +
      (nameless() && F.near ? ' The name and its key are made for you, and this device keeps them. If you’ve a name on the beach already, put that.' : !local() && !buttonShown() && me() ? ' <button type="button" class="sv-lk" data-do="not">Not you?</button>' : '');
  }
  /* the same, in the plain form: one line, and no way off to anything else */
  function goesPlain(F, too) {
    return local() ? 'This is a private copy, so it won’t go on the beach.' : 'Anybody can read it.' + (buttonShown() ? '' : me() ? ' It goes under <b>' + esc(me()) + '</b>' + too + '.' : too ? ' It goes' + too.replace(/^, and/, '') + '.' : '') +
      (nameless() && F.near ? ' This device keeps the name, and a key to it.' : '');
  }
  /* 'Not you?': this page forgets whose hands it was in, and what it knew of what they gave */
  function forget() {
    put(WHO, null); put('site:value:' + fam(), null);
    S.mine = null; S.line = null; S.given = 0; S.msg = ''; S.bad = false; S.key = null; S.thanks = ''; proposed = '';
    mineIs(null, '');
    FORMS.forEach(function (F) { F.edit = false; F.pick = null; F.name.value = ''; if (F.near) { F.near = false; begin(F); } });
    read(); paint();
    try { window.dispatchEvent(new CustomEvent('site:who')); } catch (e) { /* the page's other asking hears of it next time */ }
  }
  function cutForm(el, o, at) {
    if (el.__sf) return el.__sf;
    o = o && typeof o === 'object' ? o : {};
    style();
    var box = document.createElement('div'), row = '', i, plain = !!o.plain;
    for (i = plain ? 1 : 0; i <= 10; i++) row += '<button type="button" data-n="' + i + '" aria-pressed="false" aria-label="' + i + ' out of 10"><b><span>' + i + '</span></b></button>';
    box.className = 'sv sv-f' + (plain ? ' sv-p' : '');
    box.innerHTML = '<p class="sv-who" hidden></p><div class="sv-in">' + (o.worth ? '<p class="sv-q">' + esc(o.worth) + '</p>' : '') +
      '<div class="sv-row" role="group" aria-label="' + (plain ? 'From 1 to 10' : 'From 0, nothing, to 10, a great deal') + '">' + row + '</div>' + (plain ? '' : '<p class="sv-ends" aria-hidden="true"><span>nothing</span><span>a great deal</span></p>') +
      '<label class="sv-lb"><span></span><textarea rows="2" maxlength="600"></textarea></label><label class="sv-lb sv-nm" hidden><span>Your name here</span><input maxlength="32" autocomplete="username" spellcheck="false" autocapitalize="off"></label>' +
      '<button type="button" class="sv-go"><span></span></button>' + (plain ? '<button type="button" class="sv-lk sv-bk" data-do="back" hidden>Take it back</button>' : '') + '<p class="sv-as"></p></div><p class="sv-say" role="status"></p>' +
      '<div class="sv-out" tabindex="-1" hidden><ul class="sv-all"></ul><p class="sv-ty"></p><p class="sv-un"><button type="button" class="sv-lk" data-do="change"></button><button type="button" class="sv-lk" data-do="back">Take it back</button></p></div><p class="sv-key" hidden></p>';
    el.appendChild(box);
    var ta = box.querySelector('textarea'), F = el.__sf = { box: box, el: el, o: o, plain: plain, pick: null, edit: false, near: false, msg: '', bs: Array.prototype.slice.call(box.querySelectorAll('.sv-row button')), ta: ta, name: box.querySelector('.sv-nm input'), done: null };
    if (o.hint) ta.placeholder = o.hint;
    F.done = draft(ta, 'value:' + fam());
    if (window.dictate) window.dictate(ta);
    function near() { begin(F); paint(); }
    F.bs.forEach(function (b, k) {
      b.addEventListener('click', function () { if (S.busy) return; F.pick = +b.dataset.n; F.msg = ''; S.msg = ''; S.bad = false; near(); paint(); });
      b.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? k + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? k - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? F.bs.length - 1 : -1;
        if (to < 0 || to >= F.bs.length) return;
        e.preventDefault(); F.bs[to].focus();
      });
    });
    ta.addEventListener('focus', near);
    box.querySelector('.sv-go').addEventListener('click', function () {
      if (S.busy) return;
      var words = ta.value.trim().replace(/\n{3,}/g, '\n\n'), name = clean(F.name.value);
      S.msg = ''; S.bad = false; F.msg = '';
      if (F.pick === null) { F.msg = plain ? 'Tap a number as well, from 1 to 10.' : 'Give it a number as well, from 0 to 10.'; near(); paint(); return F.bs[5].focus({ preventScroll: true }); }
      if (nameless() && !name) { F.msg = 'Give a name for it to go under.'; near(); paint(); return F.name.focus(); }
      ta.blur(); F.name.blur();
      give(F.pick, name, words, at).then(function (r) {
        if (!r || !r.ok) return;
        F.edit = false; F.done(); paint();
        box.querySelector('.sv-out').focus({ preventScroll: true });
        if (local()) return;
        read();
        return thank(r.name, words);
      });
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-do]') : null, w = me();
      if (!b || S.busy) return;
      if (b.dataset.do === 'change') { F.edit = true; F.pick = mine() === null ? null : Math.round(mine()); ta.value = S.line || ta.value; S.msg = ''; paint(); ta.focus({ preventScroll: true }); }
      if (b.dataset.do === 'back') give(null).then(function (r) { if (!r || !r.ok) return; F.edit = false; F.pick = null; paint(); if (!local() && S.came) thank(r.name, null); });
      if (b.dataset.do === 'not') { F.near = true; forget(); }
      if (b.dataset.do === 'thanks') thank(w, S.line || '');
    });
    FORMS.push(F);
    ground(el);
    read(); came();
    paint();
    return F;
  }
  /* everybody's lines, this reader's own first and then the latest said */
  function everybody() {
    var w = me(), all = S.people || {}, n = mine(), L = Object.keys(all), li = function (k, num, words) { return '<li><b>' + esc(k) + '</b><i aria-label="' + num + ' out of 10">' + num + '</i>' + (words ? '<span>' + esc(words.length > 700 ? words.slice(0, 690).replace(/\s+\S*$/, '') + '…' : words) + '</span>' : '') + '</li>'; };
    if (n !== null && (local() || !(w in all))) return li(local() ? 'You' : w, n, S.line || '') + L.filter(function (k) { return k !== w; }).map(function (k) { return li(k, all[k], S.words[k]); }).join('');
    L.sort(function (a, b) { return (b === w) - (a === w) || String(S.when[b] || '').localeCompare(String(S.when[a] || '')) || a.localeCompare(b); });
    return L.slice(0, 40).map(function (k) { return li(k, all[k], S.words[k]); }).join('') + (L.length > 40 ? '<li><b>and ' + (L.length - 40) + ' more</b></li>' : '');
  }
  function paintForm(F) {
    var q = function (c) { return F.box.querySelector(c); }, n = mine(), who = me(), given = n !== null && !F.edit, c = owed() ? S.came : null, others = Object.keys(S.people || {}).filter(function (k) { return k !== who; }).length;
    F.box.classList.toggle('busy', S.busy);
    var from = q('.sv-who'), says = c && !F.plain && F.o.who !== false ? '<b>' + esc(c.who) + '</b> passed you this' + (c.why ? ': “' + esc(c.why.length > 280 ? c.why.slice(0, 270).replace(/\s+\S*$/, '') + '…' : c.why) + '”' : '.') : '';
    from.hidden = !says; fill(from, says);
    q('.sv-in').hidden = given; q('.sv-out').hidden = !given;
    F.bs.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.n === F.pick)); });
    fill(q('.sv-lb>span'), esc(F.o.ask || (F.plain ? 'A comment, if you like' : 'Add a line, if you like')));
    q('.sv-nm').hidden = !(F.near && nameless());
    fill(q('.sv-go'), '<span>' + esc(F.o.go || (F.plain ? 'Send' : 'Say it')) + '</span>');
    if (F.plain) { q('.sv-bk').hidden = !F.edit; fill(q('.sv-in>.sv-as'), goesPlain(F, c ? ', and to <b>' + esc(c.who) + '</b>, who sent you this' : '')); }
    else fill(q('.sv-in>.sv-as'), goes(F, c ? ', and to <b>' + esc(c.who) + '</b> as your thanks' : '', local() ? '' : 'Then you’ll see everybody’s, and you can change yours at any time.'));
    var say = q('.sv-say'), t = F.msg || S.msg || (given && !others && !local() && S.people ? F.plain ? 'You’re the first.' : 'You’re the first here. Whoever comes after you sees yours once they’ve said theirs.' : given && local() ? 'This is a private copy, so it hasn’t gone anywhere.' : '');
    say.className = 'sv-say' + (S.bad || F.msg ? ' bad' : ''); if (say.textContent !== t) say.textContent = t;
    if (given) {
      fill(q('.sv-all'), everybody());
      var link = c ? '<a href="' + SITE + '/string/' + c.at + '" target="_blank" rel="noopener">' : '', ty = !c ? '' : S.thanks === 'going' ? 'Taking your thanks to <b>' + esc(c.who) + '</b>…'
        : S.thanks === 'sent' ? '<b>' + esc(c.who) + '</b> has your thanks, ' + link + 'under what they shared</a>.'
        : S.thanks === 'there' ? 'You’ve answered what <b>' + esc(c.who) + '</b> shared already, ' + link + 'on the String</a>, so that stands as your thanks.'
        : (S.thanks === 'missed' ? 'Your thanks didn’t reach <b>' + esc(c.who) + '</b>. ' : '') + '<button type="button" class="sv-lk" data-do="thanks">' + (S.thanks === 'missed' ? 'Try again' : 'Send ' + esc(c.who) + ' your thanks') + '</button>';
      fill(q('.sv-ty'), ty); q('.sv-ty').hidden = !ty || F.plain;
      q('[data-do="change"]').textContent = S.line || F.plain ? 'Change it' : 'Add a line to it'; q('.sv-un [data-do="back"]').hidden = F.plain;
    }
    var k = q('.sv-key'); k.hidden = !S.key;
    if (S.key) fill(k, 'You’re on the beach as <b>' + esc(S.key.name) + '</b>, and the key made for it is <code>' + esc(S.key.key) + '</code>. This device keeps it. Write it down to change your words from another.');
    if (F.el.__svg) ground2(F.el);
  }

  /* ── its own small window, over the corner ── */
  /* what it stands over and gives the focus back to: the button in the corner, where what was pressed is a line in its list (theme.js, THE CORNER) */
  function face() { return window.siteCorner ? window.siteCorner.stand(FROM) : FROM; }
  function place() {
    if (!FROM) return;
    var r = face().getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, w = Math.min(388, W - 20);
    if (!r.width) return;
    POP.style.width = w + 'px'; POP.style.left = Math.round(Math.max(10, Math.min(r.left, W - w - 10))) + 'px'; POP.style.bottom = Math.round(H - r.top + 10) + 'px';
  }
  function close(back) {
    if (!POP || POP.hidden) return;
    POP.hidden = true;
    if (S.trying !== null) { S.trying = null; S.msg = ''; S.bad = false; paint(); }
    if (FROM) { FROM.setAttribute('aria-expanded', 'false'); if (back) face().focus(); }
  }
  function toggle(from) {
    if (POP && !POP.hidden) return close(true);
    FROM = from || FROM;
    if (!POP) {
      POP = document.createElement('div');
      POP.className = 'sv-pop'; POP.hidden = true; POP.setAttribute('role', 'dialog'); POP.setAttribute('aria-label', 'What this page is worth to you');
      document.body.appendChild(POP);
      panel(POP, { pop: true });
      document.addEventListener('click', function (e) { if (POP.hidden || POP.contains(e.target) || (FROM && FROM.contains(e.target))) return; close(false); }, true);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !POP.hidden) close(true); });
      window.addEventListener('resize', function () { if (!POP.hidden) place(); });
    }
    POP.hidden = false; read(); paint(); place();
    if (FROM) FROM.setAttribute('aria-expanded', 'true');
    var bs = POP.__sv.bs, n = mine(); bs[n === null ? 5 : Math.round(n)].focus({ preventScroll: true });
  }

  /* the rows a page has set out for itself */
  function slots() { Array.prototype.forEach.call(document.querySelectorAll('[data-page-value]'), function (el) { if (el !== h && el !== document.body) panel(el, { bare: el.hasAttribute('data-bare') }); }); }
  if (window.MutationObserver) new MutationObserver(function () { setTimeout(paint, 60); }).observe(h, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('storage', function (e) { if (e.key === WHO || e.key === 'site:value:' + fam()) { S.mine = null; read(); } });

  window.siteValue = { AT: AT, numberOf: numberOf, wordsOf: wordsOf, mine: mine, panel: panel, slots: slots, read: read, toggle: toggle, close: close, came: came,
    /* what the page's other askings stand on (pass-on.js, doing.js): whose hands it's in, the beach's voice, and this row's own look */
    kit: { who: me, sign: function (n) { n = clean(n); if (n && n !== me()) { put(WHO, n); S.mine = null; S.given = 0; read(); } }, clean: clean, low: low, fam: fam, local: local, nameless: nameless, begin: begin, goes: goes, forget: forget, voice: voice, land: land, refused: refused, json: json, esc: esc, fill: fill, draft: draft, style: style, ground: ground, reground: ground2,
      button: buttonShown, at: lineOf, shared: shared, leads: leads, hands: hands, intro: intro, SITE: SITE, BEACH: BEACH } };
  via();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', slots); else slots();
})();
