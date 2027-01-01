/* voice-note.js — a voice note, recorded to be left at a place (1 Jan 2027, lane listening.1, at David's word: 'I like the idea of
 * leaving audio voice notes in places … as long as we don't carry the weight of saving them', then 'Yes. A voice note on sea. And
 * an option to do something more substantial -- flip to convo'; the law at function:voice-note).
 *
 * The card only: record, listen back, and leave it. What a place is, whose name goes on it and how its line is written are the
 * page's (sea.html). The recorder's parts are premiere.js's (worldPremiere.kit), and whether a pasted link is good is asked of
 * alive.js; the page loads the three together, at the first press of its microphone.
 *
 *   voiceNote.open(box, o)   draws the card in box. o: {
 *       at()                 the place it will be left at, in words ('' while the phone is being asked)
 *       where()              { a, words, short } that place: its eleven digits, its words, its own name
 *       type()               say it in words instead (null: no such way here)
 *       convo                the address of a longer talk
 *       leave(note)          → { ok, error, url }: the line written. note: { a, ms, long, words, link, print }
 *       done()               the card is to be closed
 *       kept()               a recording was kept on this device, which may be after the card closed
 *   }
 *   voiceNote.placed()       the place was found, or found again: the card says it
 *   voiceNote.shut()         the card was closed: a recording under way is stopped and kept
 *   voiceNote.waits()        whether a note recorded here in the last day is still to be left
 *
 * THE SOUND IS ITS MAKER'S. Where the site's Google client stands in the law, one press puts it in the person's own Drive, in a
 * folder 'Voice notes', viewable by its link, and leaves the line. Else they put it where they like and paste its link, which is
 * looked at before anything is written: a link to nothing, to a file that isn't shared, or to another recording leaves no note.
 * Until it's left it stays on this device, a day at most, so somebody back from their Drive with the link finds it here. */
(function () {
  'use strict';
  if (window.voiceNote) return;
  var MAX_S = 180, DAY_MS = 24 * 3600e3, BARS = 40, MARK = 'sea:voice';
  var O = null, BOX = null, R = null, T = null, AU = null, URL_T = '', DRIVE = false, BUSY = false;
  function kit() { return window.worldPremiere && window.worldPremiere.kit; }
  function q(n) { return BOX ? BOX.querySelector('[data-' + n + ']') : null; }
  function mark(v) { try { if (v) localStorage.setItem(MARK, String(v)); else localStorage.removeItem(MARK); } catch (e) {} }
  function waits() { var m = 0; try { m = +localStorage.getItem(MARK) || 0; } catch (e) {} return Date.now() - m < DAY_MS; }

  var CSS = [
    '.vn{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:4px 0 2px}',
    '.vn [hidden]{display:none !important}',
    '.vn-at{margin:0;font-family:var(--display);font-weight:700;font-size:1.3rem;line-height:1.2;overflow-wrap:anywhere}',
    '.vn-at small{display:block;margin-top:5px;font-family:var(--mono);font-weight:400;font-size:11.5px;letter-spacing:.02em;line-height:1.5;color:var(--vapour-dim)}',
    '.vn-ring{position:relative;width:148px;height:148px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;color:var(--foam);',
    'border:1.5px solid rgba(var(--solid-rgb),.8);background:radial-gradient(circle at 50% 34%,rgba(var(--solid-rgb),.34),rgba(var(--solid-rgb),.10) 74%)}',
    '.vn-ring .lv{position:absolute;inset:-9px;border-radius:50%;border:2px solid rgba(var(--solid-rgb),.55);opacity:0;transform:scale(calc(.94 + var(--v,0) * .16));transition:transform .09s linear}',
    '.vn-ring svg{width:30px;height:30px;color:var(--solid)}',
    '.vn-ring .t{font-family:var(--display);font-weight:800;font-size:1.4rem;line-height:1.05;font-variant-numeric:tabular-nums}',
    '.vn-ring .s{font-family:var(--mono);font-size:11.5px;letter-spacing:.04em;opacity:.85}',
    '.vn-ring.on{background:radial-gradient(circle at 50% 34%,rgba(var(--solid-rgb),.62),rgba(var(--solid-rgb),.26) 74%)}',
    '.vn-ring.on .lv{opacity:1}',
    '.vn-ring:disabled{opacity:.5;cursor:default}',
    '.vn-made,.vn-hand,.vn-go,.vn-left{width:100%;max-width:440px;display:flex;flex-direction:column;gap:10px;align-items:stretch}',
    '.vn-play{display:flex;align-items:center;gap:12px;padding:8px 14px 8px 8px;border:1px solid var(--line-strong);border-radius:999px;background:rgba(var(--well-rgb),.45)}',
    '.vn-play button{flex:none;width:44px;height:44px;border-radius:50%;border:none;background:var(--solid);color:var(--abyss);font-size:15px;line-height:1;padding:0}',
    ':root[data-theme="light"] .vn-play button{color:#fff}',
    '.vn-bars{flex:1;min-width:0;height:32px;display:flex;align-items:center;gap:2px}',
    '.vn-bars i{flex:1;min-width:1px;border-radius:2px;background:rgba(var(--vapour-rgb),.42)}',
    '.vn-bars i.on{background:var(--solid)}',
    '.vn-play .tm{flex:none;font-family:var(--mono);font-size:12px;color:var(--vapour);font-variant-numeric:tabular-nums}',
    '.vn-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.vn-row .btn,.vn .btn{justify-content:center}',
    '.vn-hand p{margin:0;font-size:15px;color:var(--vapour);text-align:left}',
    '.vn .vn-way{margin:0;text-align:left;font-family:var(--mono);font-size:11.5px;line-height:1.5;color:var(--vapour-dim)}',
    '.vn .vn-go .vn-way{text-align:center}',
    '.vn-way button{border:none;background:none;padding:4px 2px;color:var(--vapour);font:inherit;text-decoration:underline dotted;text-underline-offset:3px}',
    '.vn-else{display:flex;flex-wrap:wrap;justify-content:center;gap:0 6px;margin:2px 0 0;font-family:var(--mono);font-size:12.5px;letter-spacing:.03em}',
    '.vn-else button,.vn-else a{display:inline-flex;align-items:center;min-height:44px;padding:0 8px;border:none;background:none;color:var(--vapour);font-family:var(--mono);font-size:inherit;letter-spacing:inherit;text-decoration:underline dotted;text-underline-offset:4px}',
    '.vn-else button:hover,.vn-else a:hover{color:var(--foam)}',
    '.vn-msg{margin:0;font-family:var(--mono);font-size:12px;line-height:1.5;color:var(--vapour-dim);overflow-wrap:anywhere}',
    '.vn-msg:empty{margin-top:-14px}',
    '.vn-msg.err{color:var(--solid)}.vn-msg.ok{color:var(--bud)}',
    /* a phone on its side: the whole card on one screen */
    '@media (max-height:480px){.vn{gap:8px}.vn-at{font-size:1.1rem}.vn-ring{width:112px;height:112px}.vn-ring svg{width:22px;height:22px}.vn-ring .t{font-size:1.15rem}.vn-ring .s{font-size:10.5px}.vn-msg:empty{margin-top:-8px}}',
    '@media (prefers-reduced-motion:reduce){.vn-ring .lv{transition:none}}'
  ].join('');
  var HTML =
    '<div class="vn">' +
      '<p class="vn-at"><span data-at></span><small data-who>public: whoever comes by can play it, and sees your name</small></p>' +
      '<button type="button" class="vn-ring" data-ring><span class="lv" aria-hidden="true"></span>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 15a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v5a4 4 0 0 0 4 4z"/><path fill="currentColor" d="M18 10a1 1 0 0 1 1 1 7 7 0 0 1-6 6.93V20h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.07A7 7 0 0 1 5 11a1 1 0 1 1 2 0 5 5 0 0 0 10 0 1 1 0 0 1 1-1z"/></svg>' +
        '<span class="t" data-t></span><span class="s" data-s></span></button>' +
      '<div class="vn-made" data-made hidden>' +
        '<div class="vn-play"><button type="button" data-play></button><span class="vn-bars" data-bars aria-hidden="true"></span><span class="tm" data-tm></span></div>' +
        '<input class="t-in" data-words maxlength="120" autocomplete="off" placeholder="a few words about it, if you like" aria-label="a few words about it, if you like">' +
        '<div class="vn-go" data-go hidden><button type="button" class="btn" data-one>leave it here</button>' +
          '<p class="vn-way">One press: its sound goes into your own Google Drive, and one line that leads to it stays here. <button type="button" data-other>keep it somewhere else</button></p></div>' +
        '<div class="vn-hand" data-hand hidden>' +
          '<p>Its sound stays yours. Put it in your Google Drive, then paste its link here.</p>' +
          '<div class="vn-row"><button type="button" class="btn ghost" data-share>share…</button><button type="button" class="btn ghost" data-save>save it</button></div>' +
          '<input class="t-in" type="url" inputmode="url" autocomplete="off" data-link placeholder="its link: https://…" aria-label="the link to your recording">' +
          '<button type="button" class="btn" data-two>leave it here</button>' +
          '<p class="vn-way">In Drive: ⋮ → Share → General access: Anyone with the link → Copy link. Any other place that gives you a link will do.</p>' +
        '</div>' +
      '</div>' +
      '<div class="vn-left" data-left hidden><button type="button" class="btn" data-send>send it to somebody</button><button type="button" class="btn ghost" data-close>done</button></div>' +
      '<p class="vn-msg" data-msg aria-live="polite"></p>' +
      '<div class="vn-else" data-again hidden><button type="button" data-more>record it again</button><button type="button" data-drop>delete it</button></div>' +
      '<div class="vn-else" data-else><button type="button" data-type>say it in words</button><a data-convo>a longer talk, in Convo</a></div>' +
    '</div>';

  function says(t, cls) { var m = q('msg'); if (m) { m.textContent = t || ''; m.className = 'vn-msg' + (cls ? ' ' + cls : ''); } }
  function show(n, on) { var e = q(n); if (e) e.hidden = !on; }
  function paint() {
    if (!BOX || !O) return;
    var K = kit(), ring = q('ring'), at = T ? T.meta.place : O.at();
    q('at').textContent = at ? (T && T.left ? 'left at ' : 'at ') + at : 'finding where you are…';
    ring.hidden = !!T; ring.classList.toggle('on', !!R); ring.disabled = BUSY;
    if (R) tick(); else { q('t').textContent = 'record'; q('s').textContent = 'up to ' + MAX_S / 60 + ' min'; }
    ring.setAttribute('aria-label', R ? 'stop recording' : 'record your voice, to leave here');
    var left = !!(T && T.left);
    show('made', !!T && !left); show('left', left);
    q('who').textContent = (left ? '' : 'public: ') + 'whoever comes by can play it, and sees your name';
    show('go', !!T && DRIVE); show('hand', !!T && !DRIVE);
    show('again', !!T && !left); show('else', !R && !T);
    show('type', !!O.type);
    ['one', 'two', 'more', 'drop', 'share', 'save'].forEach(function (n) { q(n).disabled = BUSY; });
    if (T && !left) {
      q('tm').textContent = K.clock(T.meta.duration);
      var b = q('bars'); if (b.childElementCount !== BARS) b.innerHTML = heights(T.peaks).map(function (h) { return '<i style="height:' + h + '%"></i>'; }).join('');
      playing(!!(AU && !AU.paused));
      var f = null; try { f = K.share(T.meta, T.blob); } catch (e) {}
      show('share', !!(f && navigator.canShare && navigator.share && navigator.canShare({ files: [f] })));
    }
  }
  /* the loudness heard while it was recorded, as so many bars */
  function heights(p) {
    p = p && p.length ? p : [0]; var out = [], top = Math.max.apply(null, p) || 1;
    for (var i = 0; i < BARS; i++) { var a = Math.floor(i * p.length / BARS), z = Math.max(a + 1, Math.floor((i + 1) * p.length / BARS)), m = 0; for (var k = a; k < z && k < p.length; k++) if (p[k] > m) m = p[k]; out.push(Math.round(10 + 90 * m / top)); }
    return out;
  }

  /* ── recording ── */
  function tick() {
    if (!R || !BOX) return;
    var s = (performance.now() - R.t0) / 1000;
    q('t').textContent = kit().clock(s); q('s').textContent = s > MAX_S - 15 ? Math.max(0, Math.ceil(MAX_S - s)) + ' left' : 'tap to stop';
    if (s >= MAX_S) { R.full = true; stop(); }
  }
  function begin() {
    if (R || BUSY) return;
    BUSY = true; paint(); says('asking for your microphone…');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (cam) {
      BUSY = false;
      if (!BOX) { cam.getTracks().forEach(function (t) { t.stop(); }); return; }      /* the card was closed while the phone asked */
      var K = kit(), mime = K.mime('voice'), mr;
      /* speech, small: about a quarter of a megabyte a minute */
      try { mr = new MediaRecorder(cam, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 }); } catch (e) { mr = new MediaRecorder(cam); }
      var r = R = { cam: cam, mr: mr, mime: mr.mimeType || mime || 'audio/webm', chunks: [], peaks: [], began: Date.now(), t0: performance.now() };
      mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
      mr.onstop = function () { made(r); };
      mr.start(1000);
      meter(r); r.timer = setInterval(tick, 250);
      says(''); paint();
    }, function (e) {
      BUSY = false; paint();
      var n = e && e.name;
      says(n === 'NotAllowedError' || n === 'SecurityError' ? 'The microphone wasn’t allowed. Allow it for this page in your browser’s settings, then try again.'
        : n === 'NotFoundError' ? 'No microphone was found on this device.' : 'The microphone couldn’t be started (' + (n || 'unknown') + ').', 'err');
    });
  }
  function meter(r) {
    try {
      var C = window.AudioContext || window.webkitAudioContext, ac = r.ac = new C(), an = ac.createAnalyser(), buf, last = 0, top = 0;
      an.fftSize = 512; ac.createMediaStreamSource(r.cam).connect(an); buf = new Uint8Array(an.fftSize);
      (function loop() {
        if (R !== r) return;
        an.getByteTimeDomainData(buf);
        var p = 0; for (var i = 0; i < buf.length; i++) { var x = Math.abs(buf[i] - 128) / 128; if (x > p) p = x; }
        top = Math.max(top, p);
        if (performance.now() - last > 120) { r.peaks.push(Math.round(top * 1000) / 1000); top = 0; last = performance.now(); }
        var ring = q('ring'); if (ring) ring.style.setProperty('--v', Math.min(1, p * 1.6).toFixed(2));
        requestAnimationFrame(loop);
      })();
    } catch (e) {}
  }
  function stop() {
    if (!R || R.ending) return; R.ending = true;
    R.secs = (performance.now() - R.t0) / 1000;
    try { R.mr.stop(); } catch (e) { made(R); }
  }
  function made(r) {
    if (r.made) return; r.made = true;
    clearInterval(r.timer); r.cam.getTracks().forEach(function (t) { t.stop(); }); if (r.ac) try { r.ac.close(); } catch (e) {}
    R = null;
    var K = kit(), blob = new Blob(r.chunks, { type: r.mime.split(';')[0] }), w = (O && O.where()) || {}, d = new Date(r.began);
    if (r.secs < 1 || !blob.size) { says('Too short to hear: tap, speak, then tap to stop.', 'err'); paint(); return; }
    var slug = String(w.short || 'somewhere').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var t = { id: 'vn-' + r.began + '-' + Math.random().toString(36).slice(2, 7), made: Date.now(), saved: false, sea: true, blob: blob, peaks: r.peaks,
      meta: { kind: 'voice', mime: blob.type, size: blob.size, duration: r.secs, began: d.toISOString(), a: w.a || '', place: w.short || '', placeWords: w.words || '',
        file: 'voice-note-' + slug + '-' + d.toISOString().slice(0, 16).replace(/[T:]/g, '-') + '.' + K.ext(r.mime, 'voice'), sha256: '' } };
    t.meta.about = 'A voice note left at ' + (w.words || 'a place') + ', ' + K.day(d) + ', in the sea: https://happyseaurchin.com/sea' + (w.a ? '?at=' + w.a : '');
    K.print(blob).then(function (hex) { t.meta.sha256 = hex; return K.put(t); }).then(function () {
      mark(t.made); if (O && O.kept) O.kept();
      take(t); says(r.full ? 'Three minutes is as long as a note goes. Something longer fits a talk in Convo.' : '');
    });
  }
  function take(t) { quiet(); T = t; var w = q('words'); if (w) w.value = t.meta.words || ''; var b = q('bars'); if (b) b.innerHTML = ''; paint(); }

  /* ── listening back ── */
  function quiet() { if (AU) { AU.pause(); AU = null; } if (URL_T) { URL.revokeObjectURL(URL_T); URL_T = ''; } }
  function playing(on) { var b = q('play'); if (b) { b.textContent = on ? '❚❚' : '▶'; b.setAttribute('aria-label', on ? 'pause' : 'listen back'); } }
  function listen() {
    if (!T) return;
    if (AU && !AU.paused) { AU.pause(); return; }
    if (!AU) {
      URL_T = URL.createObjectURL(T.blob); AU = new Audio(URL_T);
      var au = AU, all = T.meta.duration;
      au.ontimeupdate = function () {
        if (AU !== au || !BOX) return;
        q('tm').textContent = kit().clock(au.ended ? all : au.currentTime);
        var n = au.ended ? 0 : Math.round(BARS * au.currentTime / all); [].forEach.call(q('bars').children, function (i, k) { i.className = k < n ? 'on' : ''; });
      };
      au.onplay = au.onpause = au.onended = function () { if (AU === au) { playing(!au.paused && !au.ended); au.ontimeupdate(); } };
    }
    AU.play().catch(function () { says('This browser couldn’t play it back. It’s still here to leave.', 'err'); });
  }

  /* ── leaving it ── */
  function keepWords() { if (T && q('words')) { T.meta.words = q('words').value.replace(/\s+/g, ' ').trim().slice(0, 120); } }
  /* kept as they're typed, for whoever goes off to their Drive for the link and comes back to the page opened anew */
  var typing = 0;
  function typed() { clearTimeout(typing); typing = setTimeout(function () { if (T && !T.left) { keepWords(); kit().put(T); } }, 250); }
  function leave(link) {
    var m = T.meta, K = kit(), t = T;
    t.link = link; K.put(t);                                         /* its home is kept with it, so a line refused is tried again with nothing sent twice */
    says('leaving it here…');
    return O.leave({ a: m.a, ms: Date.parse(m.began), long: K.spoken(m.duration), words: m.words || '', link: link,
      print: (m.sha256 ? 'sha256:' + m.sha256 : 'no fingerprint') + ' · ' + m.size + ' bytes · ' + m.mime }).then(function (r) {
      if (!r || !r.ok) { says('Not left: ' + ((r && r.error) || 'the beach didn’t answer') + '.', 'err'); return; }
      t.left = true; t.url = r.url || ''; mark(0); K.drop(t.id); quiet();
      says('');
    });
  }
  function busy(p) {
    BUSY = true; paint();
    return p.catch(function (e) { says((e && e.message ? e.message.charAt(0).toUpperCase() + e.message.slice(1) : 'It didn’t work') + '.', 'err'); }).then(function () { BUSY = false; paint(); });
  }
  function one() {                                                     /* one press: into their own Drive, and the line (the token asked for inside the press) */
    if (!T || BUSY) return; keepWords();
    if (T.link) { busy(leave(T.link)); return; }
    busy(kit().keepInDrive(T, { name: 'Voice notes', about: 'Voice notes left at places in the sea: https://happyseaurchin.com/sea', kept: 'vn-drive-folder' }, says).then(leave));
  }
  function two() {
    if (!T || BUSY) return; keepWords();
    var u = q('link').value.trim(), ok = false; try { ok = new URL(u).protocol === 'https:'; } catch (e) {}
    if (!ok) { says(u ? 'That isn’t a link: paste the one your Drive gives you.' : 'Paste its link first.', 'err'); q('link').focus(); return; }
    if (/(^|\.)(drive|docs)\.google\.com$/.test(new URL(u).hostname) && !window.alive.frame(u)) { says('That link isn’t a recording’s: open the recording itself in your Drive, then Share → Copy link.', 'err'); return; }
    says('looking at your link…');
    busy(window.alive.ask(u, true).then(function (a) {
      if (a.state === 'gone') throw new Error('nothing is at that link');
      if (a.state === 'closed') throw new Error('it isn’t shared yet, so nobody could hear it. In Drive: Share → General access: Anyone with the link');
      if (a.state === 'here' && a.size && a.size !== T.meta.size) throw new Error('that link is another recording, not the one you made here');
      return leave(u);
    }));
  }
  function share() {
    var t = T; if (!t) return;
    navigator.share({ files: [kit().share(t.meta, t.blob)], title: t.meta.file.replace(/\.\w+$/, ''), text: t.meta.about }).then(function () {
      t.saved = true; kit().put(t); says('Once it’s there, copy its link and come back: this waits for you.');
    }, function (e) { if (!e || e.name !== 'AbortError') says('This phone wouldn’t share it from here. Save it, then share it from your files.', 'err'); });
  }
  function save() {
    var t = T; if (!t) return;
    var u = URL.createObjectURL(t.blob), a = document.createElement('a'); a.href = u; a.download = t.meta.file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000);
    t.saved = true; kit().put(t); says('Saved as ' + t.meta.file + '.');
  }
  function forget() { var t = T; quiet(); T = null; mark(0); says(''); if (t) kit().drop(t.id); paint(); }
  function send() {
    var u = T && T.url; if (!u) return;
    var text = 'I’ve left you a voice note at ' + T.meta.place + ':';
    if (navigator.share) navigator.share({ title: 'A voice note at ' + T.meta.place, text: text, url: u }).catch(function () {});
    else navigator.clipboard.writeText(u).then(function () { says('Its link is copied.', 'ok'); }, function () { says(u); });
  }

  function open(box, o) {
    if (!document.getElementById('vn-css')) { var s = document.createElement('style'); s.id = 'vn-css'; s.textContent = CSS; document.head.appendChild(s); }
    BOX = box; O = o; T = null; BUSY = false; box.innerHTML = HTML;
    q('ring').onclick = function () { if (R) stop(); else begin(); };
    q('play').onclick = listen; q('one').onclick = one; q('two').onclick = two; q('other').onclick = function () { DRIVE = false; paint(); }; q('share').onclick = share; q('save').onclick = save;
    q('more').onclick = function () { forget(); begin(); }; q('drop').onclick = forget; q('send').onclick = send; q('close').onclick = function () { O.done(); };
    q('words').oninput = typed;
    q('type').onclick = function () { O.type(); }; q('convo').href = o.convo;
    paint();
    var K = kit();
    /* what waits on this device from the last day, first */
    K.takes().then(function (all) { var t = (all || []).filter(function (x) { return x.sea && !x.left; }).sort(function (a, b) { return b.made - a.made; })[0]; if (t && BOX === box && !R && !T) { take(t); says(t.link ? 'This one is in your Drive already: leave it here.' : 'Recorded earlier, and not left yet.'); } else if (!t && !R && !T) mark(0); });
    /* the one press, where the site's Google client stands: made ready now, so that the press itself can open Google's window */
    K.driveClient().then(function (id) { return id ? K.driveReady(id).then(function () { DRIVE = true; paint(); }) : null; }).catch(function () {});
  }
  function shut() { if (R) stop(); keepWords(); if (T && !T.left) kit().put(T); quiet(); if (BOX) BOX.innerHTML = ''; BOX = null; T = null; }
  window.voiceNote = { open: open, placed: paint, shut: shut, waits: waits };
})();
