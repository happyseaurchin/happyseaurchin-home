/* glass-voices.js — voices on Glass's pages (function:glass; weft, lane glass.1, 18 December 2026, at David's word:
 * 'Want to give it a go? I think it is just creating a function block and obviously an additional function to the
 * html page'). Every reader's own line at any page of the deck, said into their own mirror of its family,
 * <family>:<handle>, at the page's address (3.5 is slide 3, page 5), and everyone's read side by side and never
 * merged: the deck's own fourth slide, same digits, many voices, made real.
 *
 * The page gives it one hook and one button, and calls it whenever its bar is drawn again:
 *   window.glass = { family, at(), where(at), go(at) }   at() the page's address, '' on the whole shape;
 *                                                        where(at) { slide, page } names; go(at) walks there
 *   <button id="vB"><b id="vN"></b></button> in its bar, and glassVoices.paint() after each redraw
 * It reads every mirror at once through /api/mirrors?family=<family> (one copy for a crowd), else the beach's own
 * index, and the reader's own mirror fresh; it writes only through the beach's own voice.js (beachVoice.say), loaded
 * the first time the panel opens, which asks the writer for their key once and keeps it on the device. It carries its
 * own small kit, as a page without theme.js must (ways:proposal 1.115): a draft kept per page while typing, and
 * dictation where the browser has speech. Nothing else of the page is touched: no hash, no layout. */
(function () {
  'use strict';
  const G = window.glass, btn = document.getElementById('vB');
  if (!G || !btn) return;
  const FAM = G.family || 'glass';
  const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  const VOICE_JS = 'https://beach.happyseaurchin.com/button/voice.js';
  const $ = id => document.getElementById(id);
  const noop = () => {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
    del: k => { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const clean = v => String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  let ME = clean(store.get('render:who') || '');
  let MIRRORS = {}, TOUCHED = {}, FILTER = 'all', shownAt = null, voiceP = null;

  /* ── the look, in the page's own colours (Glass's --card, --ink, --mute, --line, --green, --red, --bg) ── */
  const css = document.createElement('style');
  css.textContent = [
    '#vB{position:relative}',
    '#vB b{position:absolute;top:3px;right:4px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--green);color:var(--bg);font:700 10.5px/16px Figtree,system-ui,sans-serif;text-align:center}',
    '#vB b:empty{display:none}',
    '#vB.on{color:var(--green)}',
    '#mini i.v{border-color:var(--green)}',
    '#mini i.on.v{background:var(--green);border-color:var(--green)}',
    '#vp{position:fixed;z-index:14;display:flex;flex-direction:column;background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:0 24px 60px -20px rgba(0,0,0,.55);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
    '#vp[hidden]{display:none}',
    '@media (min-width:760px){#vp{right:88px;top:16px;max-height:calc(100vh - 32px);width:min(410px,calc(100vw - 120px));border-radius:20px}}',
    '@media (max-width:759px){#vp{left:0;right:0;bottom:0;max-height:82vh;border-radius:20px 20px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}}',
    '#vp .vh{display:flex;align-items:flex-start;gap:10px;justify-content:space-between;padding:12px 12px 10px 18px;border-bottom:1px solid var(--line)}',
    '#vp .vk{margin:0;font:700 23px/1 Caveat,cursive;color:var(--green)}',
    '#vp h3{margin:3px 0 0;font:600 17px/1.25 Fraunces,Georgia,serif}',
    '#vp h3 span{font:600 13px ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--mute);margin-right:6px}',
    '#vx{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:none;font-size:20px;line-height:1;cursor:pointer;color:var(--ink)}',
    '#vp .vb{overflow:auto;overscroll-behavior:contain;padding:12px 18px 18px}',
    '#vp .vme{padding:12px;border:1px solid var(--line);border-radius:14px;margin:0 0 14px}',
    '#vp .vme[hidden]{display:none}',
    '#vp .vas{margin:0 0 8px;font-size:14px;color:var(--mute)}',
    '#vp .vas input{display:block;width:100%;height:42px;margin-top:4px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);padding:0 10px;font:16px Figtree,system-ui,sans-serif}',
    '#vp .vlink{background:none;border:0;padding:0;color:var(--ink);text-decoration:underline;text-underline-offset:3px;cursor:pointer;font:inherit}',
    '#vp .vbox{position:relative}',
    '#vt{display:block;width:100%;min-height:84px;resize:vertical;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);padding:10px 42px 10px 12px;font:16px/1.45 Figtree,system-ui,sans-serif}',
    '#vt:focus{outline:none;border-color:var(--green)}',
    '#vmic{position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);background:var(--card);display:grid;place-items:center;cursor:pointer;color:var(--mute);padding:0}',
    '#vmic.on{color:var(--red);border-color:var(--red)}',
    '#vmic[hidden]{display:none}',
    '#vp .vrow{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}',
    '#vsay{min-height:44px;padding:0 18px;border:0;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:600;cursor:pointer}',
    '#vsay:disabled{opacity:.55;cursor:default}',
    '#vp .vst{font-size:14px;color:var(--mute)}',
    '#vp .vst.ok{color:var(--green)}',
    '#vp .vst.err{color:var(--red)}',
    '#vp .vfil{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}',
    '#vp .vfil button{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:none;cursor:pointer;font-size:14px;color:var(--ink)}',
    '#vp .vfil button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}',
    '#vq{flex:1 1 120px;min-width:0;height:36px;border:1px solid var(--line);border-radius:999px;background:var(--bg);color:var(--ink);padding:0 12px;font:15px Figtree,system-ui,sans-serif}',
    '#vp .vl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}',
    '#vp .vl li{padding:10px 12px;border-radius:12px;background:var(--solid,rgba(23,33,42,.04));border:1px solid var(--line)}',
    '#vp .vl li.mine{border-color:var(--green)}',
    '#vp .vl li b{display:block;font-size:13.5px;color:var(--mute);font-weight:600;margin-bottom:2px}',
    '#vp .vl li p{margin:0;font-size:15.5px;line-height:1.45;overflow-wrap:anywhere}',
    '#vp .vl li i{color:var(--mute)}',
    '#vp .vl .vg{margin:10px 0 0;padding:0;background:none;border:0;text-align:left;cursor:pointer;font:600 15px/1.3 Fraunces,Georgia,serif;color:var(--ink)}',
    '#vp .vl .vg:first-child{margin-top:0}',
    '#vp .vl .vg span{color:var(--mute);font:600 13px ui-monospace,SFMono-Regular,Menlo,monospace;margin-right:6px}',
    '#vp .vnone{color:var(--mute);font-size:14.5px;margin:2px 0}',
    '#vp .vft{margin:14px 0 0;font-size:13px;color:var(--mute)}',
    '#vp .vft a{color:var(--ink)}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── the panel ── */
  const MIC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2z"/></svg>';
  const vp = document.createElement('section');
  vp.id = 'vp'; vp.hidden = true; vp.setAttribute('role', 'dialog'); vp.setAttribute('aria-label', 'Voices');
  vp.innerHTML =
    '<div class="vh"><div><p class="vk">Voices</p><h3 id="vw"></h3></div><button id="vx" type="button" aria-label="Close the voices">×</button></div>' +
    '<div class="vb">' +
    '<div class="vme" id="vme"><p class="vas" id="vas"></p>' +
    '<div class="vbox"><textarea id="vt" rows="3" placeholder="Your voice on this page, in your own words" aria-label="Your voice on this page"></textarea>' +
    '<button id="vmic" type="button" hidden aria-label="Speak it">' + MIC + '</button></div>' +
    '<div class="vrow"><button id="vsay" type="button">Say it</button><span id="vst" class="vst" role="status"></span></div></div>' +
    '<div class="vfil" role="group" aria-label="Whose voices"><button type="button" data-f="all" aria-pressed="true">Everyone</button>' +
    '<button type="button" data-f="others" aria-pressed="false">Others</button><button type="button" data-f="mine" aria-pressed="false">Mine</button>' +
    '<input id="vq" type="search" placeholder="a name or a word" aria-label="Narrow the voices by a name or a word" autocomplete="off" spellcheck="false"></div>' +
    '<ul class="vl" id="vl"></ul>' +
    '<p class="vft" id="vft"></p></div>';
  document.body.appendChild(vp);
  const vt = $('vt'), vsay = $('vsay'), vst = $('vst'), vme = $('vme'), vl = $('vl'), vq = $('vq'), vmic = $('vmic');

  /* ── the beach, read ── */
  function readBlock(name) {
    return fetch(BEACH + '?block=' + encodeURIComponent(name), { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(r => r.status === 404 ? null : r.ok ? r.json() : Promise.reject(new Error('the beach answered ' + r.status)));
  }
  function viaIndex() {
    return fetch(BEACH, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(r => r.json()).then(ix => {
      const names = (ix.blocks || []).map(b => typeof b === 'string' ? b : (b && b.name) || '')
        .filter(n => n.indexOf(FAM + ':') === 0 && n.indexOf(':', FAM.length + 1) < 0);
      const out = {};
      return Promise.all(names.map(n => readBlock(n).then(b => { if (b) out[n.slice(FAM.length + 1)] = b; }, noop)))
        .then(() => ({ mirrors: out, touched: {} }));
    });
  }
  function readAll() {
    return fetch('/api/mirrors?family=' + encodeURIComponent(FAM), { headers: { Accept: 'application/json' } })
      .then(r => { if (r.ok) TAG = r.headers.get('ETag') || ''; return r.ok ? r.json() : null; }, () => null)
      .then(d => d && d.mirrors ? d : viaIndex())
      .then(d => { MIRRORS = d.mirrors || {}; TOUCHED = d.touched || {}; })
      .then(() => ME ? readBlock(FAM + ':' + ME).then(b => { if (b) MIRRORS[ME] = b; }, noop) : null)
      .then(() => { paint(); if (!vp.hidden) render(); }, noop);
  }

  /* ── a line at a page: the mirror's words at k.d, or sealed (a gray envelope this page does not open) ── */
  const isSealed = n => !!(n && typeof n === 'object' && typeof n['1'] === 'string' && typeof n['2'] === 'string' && n['9'] && n['9']._ === 'gray');
  function textOf(n) {
    if (typeof n === 'string') return n.trim();
    if (!n || typeof n !== 'object') return '';
    return textOf(n._);
  }
  function lineAt(b, at) {
    const m = /^([1-9])\.([1-9])$/.exec(at || '');
    if (!m || !b || typeof b !== 'object') return null;
    const s = b[m[1]];
    if (!s || typeof s !== 'object' || isSealed(s)) return null;
    const n = s[m[2]];
    if (isSealed(n) || (n && typeof n === 'object' && isSealed(n._))) return { sealed: true };
    const t = textOf(n);
    return t ? { t } : null;
  }
  function setLine(b, at, t) {
    const m = /^([1-9])\.([1-9])$/.exec(at || ''); if (!m) return;
    if (!b[m[1]] || typeof b[m[1]] !== 'object') b[m[1]] = { _: '' };
    b[m[1]][m[2]] = t;
  }
  const byTouch = (a, b) => (Date.parse(TOUCHED[b]) || 0) - (Date.parse(TOUCHED[a]) || 0) || a.localeCompare(b);
  function voicesAt(at) {
    const out = [];
    Object.keys(MIRRORS).sort(byTouch).forEach(h => {
      const l = lineAt(MIRRORS[h], at);
      if (l) out.push({ who: h, t: l.t || '', sealed: !!l.sealed, mine: h === ME });
    });
    return out;
  }
  const ADDRS = []; for (let k = 1; k <= 9; k++) for (let d = 1; d <= 9; d++) ADDRS.push(k + '.' + d);
  const countAt = at => voicesAt(at).length;
  const total = () => ADDRS.reduce((n, a) => n + countAt(a), 0);

  /* ── the button's count and the little map's marks, after every redraw of the bar ── */
  function paint() {
    const at = G.at(), n = at ? countAt(at) : total();
    $('vN').textContent = n ? String(n) : '';
    btn.setAttribute('aria-label', at ? (n ? n + (n === 1 ? ' voice' : ' voices') + ' on this page: open them, and add yours' : 'No voices on this page yet: add yours')
      : (n ? n + (n === 1 ? ' voice' : ' voices') + ' across the deck' : 'No voices across the deck yet'));
    btn.classList.toggle('on', !vp.hidden);
    const mini = $('mini'), m = /^([1-9])\./.exec(at || '');
    if (mini) [...mini.children].forEach((i, k) => i.classList.toggle('v', !!m && countAt(m[1] + '.' + (k + 1)) > 0));
    if (!vp.hidden && at !== shownAt) render();
  }

  /* ── the panel's contents: a page's voices, or the whole deck's ── */
  function status(cls, t) { vst.className = 'vst' + (cls ? ' ' + cls : ''); vst.textContent = t || ''; }
  const draftKey = at => 'glass-voice-draft:' + FAM + ':' + at;
  function paintMe(at) {
    const mine = ME ? lineAt(MIRRORS[ME], at) : null;
    $('vas').innerHTML = ME
      ? 'Your voice, as <b>' + esc(ME) + '</b> · <button type="button" class="vlink" id="vnotme">not you?</button>'
      : 'Your name, to sign your voice <input id="vname" type="text" autocomplete="username" spellcheck="false" autocapitalize="off" maxlength="32" placeholder="up to 32 letters, digits, - or _">';
    if ($('vnotme')) $('vnotme').onclick = () => { ME = ''; store.del('render:who'); vt.value = ''; status(); render(); paint(); };
    const draft = store.get(draftKey(at));
    vt.value = draft != null ? draft : (mine && mine.t) || '';
    vsay.textContent = mine && !mine.sealed ? 'Change my voice' : 'Say it';
  }
  function words(s) { return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); }
  function keep(v) {
    const q = words(vq.value.trim());
    if (FILTER === 'mine' && !v.mine) return false;
    if (FILTER === 'others' && v.mine) return false;
    return !q || q.split(/\s+/).every(w => words(v.who + ' ' + v.t).includes(w));
  }
  const li = v => '<li' + (v.mine ? ' class="mine"' : '') + '><b>' + esc(v.mine ? v.who + ' (you)' : v.who) + '</b>' +
    (v.sealed ? '<p><i>sealed, for its own readers</i></p>' : '<p>' + esc(v.t) + '</p>') + '</li>';
  function render() {
    const at = G.at(); shownAt = at;
    if (!at) return renderDeck();
    const w = G.where(at) || { slide: '', page: '' };
    $('vw').innerHTML = '<span>' + esc(at) + '</span>' + esc(w.slide) + ' · ' + esc(w.page.toLowerCase());
    vme.hidden = false; paintMe(at);
    const vs = voicesAt(at), shown = vs.filter(keep);
    vl.innerHTML = shown.length ? shown.map(li).join('')
      : '<li class="vnone" style="border:0;background:none;padding:0">' + (vs.length ? 'None of these voices hold that.' : 'No voices on this page yet. Yours can be the first.') + '</li>';
    $('vft').innerHTML = 'Each voice is kept under its writer’s own name, at this page, and changed only by them. <a href="/walk/glass">Every page’s voices</a>';
  }
  function renderDeck() {
    $('vw').textContent = 'Across the whole deck';
    vme.hidden = true;
    let html = '', n = 0;
    ADDRS.forEach(at => {
      const vs = voicesAt(at).filter(keep); if (!vs.length) return;
      const w = G.where(at) || { slide: '', page: '' }; n += vs.length;
      html += '<li style="border:0;background:none;padding:0"><button type="button" class="vg" data-go="' + at + '"><span>' + at + '</span>' +
        esc(w.slide) + ' · ' + esc(w.page.toLowerCase()) + '</button></li>' + vs.map(li).join('');
    });
    vl.innerHTML = html || '<li class="vnone" style="border:0;background:none;padding:0">' + (total() ? 'None of these voices hold that.' : 'No voices on the deck yet. Open any page and add yours.') + '</li>';
    vl.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { G.go(b.getAttribute('data-go')); }; });
    $('vft').innerHTML = (n ? n + (n === 1 ? ' voice' : ' voices') + ' shown. ' : '') + 'Tap a page to go there. <a href="/walk/glass">Every page’s voices, plainly</a>';
  }

  /* ── opening and closing ── */
  function open() {
    vp.hidden = false; status(); render(); paint();
    loadVoice().catch(noop);
    if (matchMedia('(pointer: fine)').matches && G.at()) setTimeout(() => { try { vt.focus(); } catch (e) {} }, 30);
  }
  function close() { vp.hidden = true; paint(); try { btn.focus({ preventScroll: true }); } catch (e) {} }
  const toggle = () => vp.hidden ? open() : close();
  btn.addEventListener('click', toggle);
  $('vx').addEventListener('click', close);
  vp.querySelectorAll('.vfil [data-f]').forEach(b => b.addEventListener('click', () => {
    FILTER = b.getAttribute('data-f');
    vp.querySelectorAll('.vfil [data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));
  vq.addEventListener('input', render);
  vt.addEventListener('input', () => { const at = G.at(); if (at) store.set(draftKey(at), vt.value); });
  /* the deck's keys never act on what is typed here; Escape closes; V opens and closes from anywhere but a box */
  addEventListener('keydown', e => {
    const inPanel = e.target && e.target.closest && e.target.closest('#vp');
    if (!vp.hidden && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (inPanel) { e.stopImmediatePropagation(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const typing = e.target && e.target.closest && e.target.closest('input,textarea,[contenteditable]');
    if (!typing && (e.key === 'v' || e.key === 'V') && !document.body.classList.contains('athome')) { e.preventDefault(); e.stopImmediatePropagation(); toggle(); }
  }, true);

  /* ── saying: the beach's own voice, loaded once ── */
  function loadVoice() {
    if (window.beachVoice) return Promise.resolve();
    return voiceP || (voiceP = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = VOICE_JS; s.async = true;
      s.onload = () => window.beachVoice ? res() : rej(new Error('the beach’s voice did not load'));
      s.onerror = () => { voiceP = null; rej(new Error('the beach’s voice did not load')); };
      document.head.appendChild(s);
    }));
  }
  function errText(r) {
    const code = r && r.code;
    if (r && r.needName) return 'Give your name first: up to 32 letters, digits, - or _.';
    if (code === 'lock_required' || code === 'handle_bound' || (r && r.status === 403)) return 'That name’s words are kept under another key. If it’s yours, say it again with the key you used before.';
    return 'Not said: ' + ((r && r.error) || 'the beach did not answer') + '.';
  }
  vsay.addEventListener('click', () => {
    const at = G.at(), text = vt.value.trim().replace(/\s+/g, ' ');
    if (!at) return;
    if (!text) { status('err', 'Write your voice first.'); vt.focus(); return; }
    const typed = $('vname'), name = ME || (typed ? clean(typed.value) : '');
    if (!name) { status('err', 'Give your name first: up to 32 letters, digits, - or _.'); if (typed) typed.focus(); return; }
    vsay.disabled = true; status('', 'Saying it on the beach…');
    loadVoice().then(() => window.beachVoice.say({ field: FAM, at, text, name })).then(r => {
      if (!r || !r.ok) { status(r && r.quiet ? '' : 'err', r && r.quiet ? '' : errText(r)); return; }
      ME = clean(r.name || name); if (ME) store.set('render:who', ME);
      store.del(draftKey(at));
      MIRRORS[ME] = MIRRORS[ME] || { _: '' }; setLine(MIRRORS[ME], at, text); TOUCHED[ME] = new Date().toISOString();
      render(); paint();
      status('ok', 'Said. It stands under your name here; say it again to change it.');
      setTimeout(readAll, 1500);
    }, e => status('err', 'The beach could not be reached: ' + ((e && e.message) || e))).then(() => { vsay.disabled = false; });
  });

  /* ── dictation, where the browser has speech: one glyph on the box's corner, never saying on its own ── */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    let rec = null;
    vmic.hidden = false;
    vmic.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = document.documentElement.lang || 'en-GB'; rec.interimResults = false; rec.continuous = false;
      rec.onresult = e => {
        const t = Array.from(e.results).map(x => x[0].transcript).join(' ').trim();
        if (t) { vt.value = (vt.value.trim() ? vt.value.trim() + ' ' : '') + t; vt.dispatchEvent(new Event('input')); }
      };
      rec.onend = rec.onerror = () => { rec = null; vmic.classList.remove('on'); };
      vmic.classList.add('on');
      try { rec.start(); } catch (e) { rec = null; vmic.classList.remove('on'); }
    });
  }

  /* a voice shows as it is said: every three seconds, while the page is in sight and somebody has touched it within ten
     minutes, asked with the tag held, and read again only where something is new. What theme.js's siteLive.follow does for
     every page that carries it; a deck carries its own look and not theme.js */
  let TAG = '', HERE = Date.now();
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, () => { HERE = Date.now(); }, { capture: true, passive: true }));
  setInterval(() => {
    if (document.hidden || !TAG || Date.now() - HERE > 600000) return;
    fetch('/api/mirrors?family=' + encodeURIComponent(FAM), { headers: { Accept: 'application/json', 'If-None-Match': TAG }, cache: 'no-store' })
      .then(r => { if (r.status === 200 && r.headers.get('ETag') !== TAG) readAll(); }, noop);
  }, 3000);

  window.glassVoices = { paint, open, close, read: readAll };
  paint();
  readAll();
})();
