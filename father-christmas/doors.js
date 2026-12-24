/* doors.js: what the game is handed from outside: somewhere to keep the round, a mind for the elf, and a voice for him.
 *
 *   on happyseaurchin.com   the round is a block on the beach, round:father-christmas-<year>, that anybody may add a line to and
 *                           nobody signs. No mind is needed. He speaks with the phone's own voice.
 *   as a Claude artifact    a page there may reach no other site, so the round is the artifact's own shared store; the elf can be
 *                           the viewer's own Claude (sample); he speaks with a Claude voice (tts).
 *   anywhere else           the round is this phone's alone.
 *
 * What goes out is only ever one of the engine's three lines: a town and some digits. Nothing said to the elf goes through here
 * to the round, and nothing a child does is sent but the order of a route and the town it was planned in. */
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

  /** The elf's mind, where there is one: the viewer's own Claude, inside a Claude artifact. */
  let asked = null; const mind = () => asked || (asked = claude() ? within(root.claude.use('sample'), 9000).catch(() => null) : Promise.resolve(null));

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
  root.Doors = { year, block: BLOCK, site: site && !claude(), artifact: claude(), round, add, mind, keep, mine, voice: { speak, hush, wake, get quiet() { return quiet; }, set quiet(v) { quiet = !!v; keep.set('fc:quiet', quiet); if (quiet) hush(); } } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
