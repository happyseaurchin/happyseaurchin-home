/* doors.js: what the game is handed from outside: somewhere to keep the round, a mind for the elf, and a voice for him.
 *
 *   on happyseaurchin.com   the round is a block on the beach, round:father-christmas-<year>, that anybody may add a line to and
 *                           nobody signs. He speaks with the phone's own voice, and hears with its own ear. No mind is needed; a
 *                           grown-up who wants one has the house's, inside a £1 ticket (/api/father-christmas).
 *   as a Claude artifact    a page there may reach no other site, so the round is the artifact's own shared store; the mind is the
 *                           viewer's own Claude (sample); he speaks with a Claude voice (tts) and hears with dictation.
 *   anywhere else           the round is this phone's alone.
 *
 * What goes to the round is only ever one of the engine's four lines: a town and some digits. What goes to a mind goes when a
 * grown-up asks for it, on a button that says so. Nothing a child does is sent anywhere. */
(function (root) {
  'use strict';
  const FC = root.FC, HOME = 'https://beach.happyseaurchin.com', PATH = '/.well-known/pscale-beach';
  const year = new Date(FC.eve(Date.now())).getUTCFullYear(), BLOCK = `round:father-christmas-${year}`, MINE = `fc:lines:${year}`;
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), site = /(^|\.)happyseaurchin\.com$/.test(location.hostname) || local;
  const beach = local ? new URLSearchParams(location.search).get('beach') || '' : HOME;
  const keep = { get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no store here: it lasts as long as the page */ } }, drop: (k) => { try { localStorage.removeItem(k); } catch (e) { /* nothing kept */ } } };
  const within = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);
  const claude = () => root.claude && typeof root.claude.use === 'function';
  let store = null; const db = () => store || (store = claude() ? within(root.claude.use('db'), 9000).catch(() => null) : Promise.resolve(null));
  /** Lines this phone has added, so somebody's own light is there even when the round can't be reached. */
  const mine = () => keep.get(MINE, []).filter((s) => FC.read(s));

  async function all() {
    if (site && beach) { const r = await within(fetch(`${beach}${PATH}?block=${encodeURIComponent(BLOCK)}`, { headers: { Accept: 'application/json' } }), 9000); if (r && r.status === 404) return []; if (r && r.ok) return FC.words(await r.json()); throw new Error('the round could not be read'); }
    const d = await db(); if (d) { const s = await within(d.collection('round').get(), 9000); if (s) return s.docs.map((x) => String((x.data() || {}).line || '')); }
    return [];
  }
  /** The round as it stands, with this phone's own lines in it once each. */
  async function round() {
    let lines = [], ok = true; try { lines = await all(); } catch (e) { ok = false; }
    const left = lines.slice(); for (const l of mine()) { const i = left.indexOf(l); if (i < 0) lines.push(l); else left.splice(i, 1); }
    return { lines, ok, shared: !!((site && beach) || (await db())) };
  }
  async function add(line) {
    if (!FC.read(line)) return false;
    const m = mine(); m.push(line); keep.set(MINE, m.slice(-60));
    try {
      if (site && beach) { const r = await within(fetch(beach + PATH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ block: BLOCK, append: true, content: line }) }), 9000); return !!(r && r.ok); }
      const d = await db(); if (d) { await within(d.doc('round/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).set({ line, at: Date.now() }), 9000); return true; }
    } catch (e) { /* kept on this phone, and told so by the round's own note */ }
    return false;
  }

  // ── a mind, for a grown-up: him, live, and the elf's pen ──
  /* { kind, held, say(part, chat), write(part, who, more) }, or null where there is none. say gives { t, care }; write gives { l, d }.
   *   claude   the viewer's own Claude, on their own plan
   *   ticket   the house's, once its owner has switched it on: held once this phone has a ticket, and until then buy() goes for one */
  const slow = (p) => within(p, 60000).then((v) => { if (v === null) throw new Error('nothing came back'); return v; });
  const theirs = (sample) => ({ kind: 'claude', held: true,
    say: async (p, chat) => { const t = FC.turns(chat); t[0] = { role: 'user', content: FC.himPrompt(p, FC.fold((await round()).lines), Date.now()) + '\n\n' + t[0].content }; const r = FC.reply((await slow(sample(t, { cache: false }))).text); if (!r) throw new Error('nothing to say'); return r; },
    write: async (p, who, more) => { const o = await slow(sample.json(FC.elfPrompt(p, p.present, who, more), { cache: false })), q = FC.check({ ...FC.slim(p), l: o, d: o && o.left }); return { l: q.l, d: q.d }; } });
  const HOUSE = '/api/father-christmas', word = () => { let s = ''; for (const c of crypto.getRandomValues(new Uint8Array(32))) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const print = async (w) => 'elf-' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('father-christmas ' + w)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
  async function house() {
    const r = await within(fetch(HOUSE, { cache: 'no-store' }), 12000), d = r && r.ok ? await r.json().catch(() => null) : null; if (!d || !d.open) return null;
    const T = keep.get('fc:ticket', {}), save = () => keep.set('fc:ticket', T); if (!d.price && !T.elf) return null;
    const post = async (b) => { const q = await slow(fetch(HOUSE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })), o = await q.json().catch(() => ({})); if (o.left !== undefined) { T.left = o.left; save(); } if (!q.ok) throw Object.assign(new Error(o.error || 'no answer'), { status: q.status }); return o; };
    const m = { kind: 'ticket', price: d.price, days: d.days, calls: d.calls, get held() { return !!T.pass && T.left !== 0; }, get left() { return T.left; }, get until() { return T.until; }, get mine() { return T.elf || ''; },
      /** Looks for this phone's ticket, and is true once it is there. */
      async find() { if (!T.elf) return false; try { const o = await post({ elf: T.elf }); T.pass = o.pass; T.until = o.until; save(); return true; } catch (e) { if (e.status === 402) { T.pass = ''; save(); return false; } throw e; } },
      /** Straight to the card page and back here. The ticket is held by a print of this phone's word, so nobody's name is on it. */
      async buy() { if (!T.elf) { T.elf = word(); save(); } const who = await print(T.elf), f = document.createElement('form'); f.method = 'post'; f.action = d.machine; for (const [n, v] of Object.entries({ buyer_agent_id: who, for: 'father-christmas', from: who, amount: d.price, back: `${location.origin}${location.pathname}?ticket=paid` })) { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.append(i); } document.body.append(f); f.submit(); },
      async ask(b) { try { return await post({ ...b, pass: T.pass }); } catch (e) { if (e.status !== 401 || !(await m.find())) throw e; return post({ ...b, pass: T.pass }); } },
      say: async (p, chat) => { const o = await m.ask({ part: FC.slim(p), chat }); return { t: o.say, care: o.care }; },
      write: async (p, who, more) => (await m.ask({ part: FC.slim(p), present: p.present || '', who, more })).part };
    if (T.elf && !T.pass) await m.find().catch(() => false); return m;
  }
  let asked = null; const mind = () => asked || (asked = (claude() ? within(root.claude.use('sample'), 9000).then((s) => s && theirs(s)) : site ? house() : Promise.resolve(null)).catch(() => null).then((m) => { if (!m) asked = null; return m; }));
  /** A ticket brought from another phone, in a link: #t and the word. */
  const bring = (w) => { if (!/^[A-Za-z0-9_-]{40,64}$/.test(w)) return false; keep.set('fc:ticket', { elf: w }); asked = null; return true; };

  // ── his voice ──
  let tts = null, voice = null, quiet = keep.get('fc:quiet', false), said = 0;
  const choose = () => { const v = (root.speechSynthesis ? speechSynthesis.getVoices() : []).filter((q) => /^en/i.test(q.lang)); const rank = (q) => (/Daniel|Arthur|Oliver|UK English Male|Ryan|George|Thomas/i.test(q.name) ? 0 : 4) + (/GB/i.test(q.lang) ? 0 : 2) + (q.localService ? 0 : 1); voice = v.sort((a, b) => rank(a) - rank(b))[0] || null; };
  if (root.speechSynthesis) { choose(); try { speechSynthesis.addEventListener('voiceschanged', choose); } catch (e) { speechSynthesis.onvoiceschanged = choose; } }
  if (claude()) root.claude.use('tts').then((t) => { tts = t; }).catch(() => {});
  /** Say a line; resolves when it has been said, or at once when there is no voice or it is turned off. */
  function speak(text) {
    const me = ++said; hush(); said = me; if (quiet) return Promise.resolve(false);
    if (tts) return tts.speak(text, { voice: 'rounded', rate: 0.94, language: 'en' }).then(() => true, () => false);
    if (!root.speechSynthesis || !root.SpeechSynthesisUtterance) return Promise.resolve(false);
    return new Promise((ok) => { const u = new SpeechSynthesisUtterance(text.replace(/’/g, "'")); if (voice) u.voice = voice; u.lang = voice ? voice.lang : 'en-GB'; u.pitch = 0.72; u.rate = 0.93; const end = (v) => () => ok(v); u.onend = end(true); u.onerror = end(false); setTimeout(end(false), 1500 + text.length * 120); try { speechSynthesis.speak(u); } catch (e) { ok(false); } });
  }
  /** Called from the first touch, because a phone lets a page speak only once somebody has touched it. */
  let awake = false; const wake = () => { if (awake || tts || !root.speechSynthesis || !root.SpeechSynthesisUtterance) return; awake = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* no voice here */ } };
  function hush() { said++; try { if (tts) tts.stop(); } catch (e) { /* nothing speaking */ } try { if (root.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* nothing speaking */ } }
  // ── his ear, for a grown-up talking to him live ──
  /* The words are worked out again from everything the engine holds each time it speaks, never added to, because a phone hands back
   * the same phrase two or three times as it firms (ways:dictation 2). Nothing is sent till the grown-up says that's it. */
  const plain = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, '').replace(/\s+/g, ' ').trim();
  const firm = (l) => l.map((t) => t.trim()).filter(Boolean).reduce((o, t) => { const a = plain(t), b = o.length ? plain(o[o.length - 1]) : null; if (b !== null && (a === b || a.startsWith(b + ' '))) o[o.length - 1] = t; else o.push(t); return o; }, []);
  /** { start(show), stop() → the words }: null where nothing here can hear. start throws a word for the grown-up when it is refused. */
  let heard = null; const ear = () => heard || (heard = (async () => {
    if (claude()) {
      const d = await within(root.claude.use('dictation'), 9000).catch(() => null); if (!d) return null; let done = [], live = '', show = () => {};
      d.onPartial(({ text }) => { live = text; show(firm([...done, live]).join(' ')); }); d.onFinal(({ text }) => { done = firm([...done, text]); live = ''; show(done.join(' ')); });
      return { where: 'Claude turns it into words.', start: (f) => { done = []; live = ''; show = f; return d.start(); }, stop: async () => { await within(Promise.resolve(d.stop()).catch(() => {}), 2500); show = () => {}; return firm([...done, live]).join(' '); } };
    }
    const R = root.SpeechRecognition || root.webkitSpeechRecognition; if (!R) return null; let r = null, want = false, before = [], now = [], live = '', show = () => {}, over = () => {}, began = 0;
    const text = () => firm([...before, ...now, live]).join(' ');
    return { where: 'Your phone turns it into words, and may send your voice to Apple or Google to do it.',
      start: (f) => new Promise((ok, no) => {
        show = f; before = []; now = []; live = ''; want = true; began = Date.now(); r = new R(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1; if ('unspokenPunctuation' in r) r.unspokenPunctuation = true;
        r.onstart = () => ok(); r.onresult = (e) => { now = []; live = ''; for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0] ? e.results[i][0].transcript || '' : ''; if (e.results[i].isFinal) now.push(t); else live = t; } show(text()); };
        r.onerror = (e) => { if (/not-allowed|service-not-allowed|audio-capture|network|language-not-supported/.test(e.error)) { want = false; no(Object.assign(new Error(e.error), { code: e.error })); } };
        r.onend = () => { if (want && Date.now() - began > 1000) { before = firm([...before, ...now]); now = []; live = ''; began = Date.now(); try { r.start(); return; } catch (e) { /* it won't go again */ } } want = false; over(); };
        try { r.start(); } catch (e) { no(e); }
      }),
      stop: () => new Promise((ok) => { const end = () => { over = () => {}; show = () => {}; ok(text()); }; want = false; over = end; setTimeout(end, 1500); try { r.stop(); } catch (e) { end(); } }) };
  })());

  root.Doors = { year, block: BLOCK, site: site && !claude(), artifact: claude(), round, add, mind, bring, ear, keep, mine, voice: { speak, hush, wake, get quiet() { return quiet; }, set quiet(v) { quiet = !!v; keep.set('fc:quiet', quiet); if (quiet) hush(); } } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
