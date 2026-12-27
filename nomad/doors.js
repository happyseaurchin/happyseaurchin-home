/* doors.js — what NOMAD's core (engine.js) is handed: a wire to a beach, a mind to ask, the people here now, and a place
 * to keep a key. Each is small and each can be swapped without the core knowing.
 *
 *   wire()            a beach over HTTP: read, write, append, tried again when the beach asks it to
 *   mind(choice)      whoever answers, and who pays:
 *                       claude   a Claude artifact's own viewer, on their own subscription (claude.use('sample'))
 *                       key      the player's own key: Anthropic, or any address that speaks the OpenAI shape
 *                                (OpenAI, Google, xAI, OpenRouter, Groq, Ollama on your own machine)
 *                       ticket   the AI that comes with a ticket, asked at /api/mind on a key of the site's own
 *                       hand     any AI app at all: the call is shown to copy, and its answer pasted back
 *                       none     the two dice alone (Nomad plex 0)
 *   people(on)        the others here, phone to phone, through the beach's room plug (button/room.js)
 *   keys              kept wrapped under a key this browser will not hand out, never in plain text
 *   picture(p, c)     an observer's picture, by the maker they hold a key for */
(function (root) {
  'use strict';
  const PATH = '/.well-known/pscale-beach';
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

  function wire() {
    const url = (base) => base.replace(/\/+$/, '') + PATH;
    async function read(base, block, spindle) {
      for (let i = 0; ; i++) {
        let r;
        try { r = await fetch(`${url(base)}?block=${encodeURIComponent(block)}${spindle ? '&spindle=' + encodeURIComponent(spindle) : ''}&_t=${Date.now()}`, { cache: 'no-store', headers: { Accept: 'application/json' } }); } catch (e) { if (i > 3) throw e; await wait(300 * (i + 1)); continue; }
        if (r.status === 404) return null;
        if (r.ok) return r.json();
        if (i > 3 || (r.status < 500 && r.status !== 429)) throw new Error('the beach answered ' + r.status);
        await wait(300 * (i + 1));
      }
    }
    async function post(base, body) {
      for (let i = 0; ; i++) {
        let r;
        try { r = await fetch(url(base), { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); } catch (e) { if (i > 3) return { ok: false, error: 'the beach could not be reached' }; await wait(300 * (i + 1)); continue; }
        const d = (await r.json().catch(() => null)) || {};
        // an append that got no clear answer is never sent twice: a claim that landed would read as somebody else's
        // a board's fill for the minute is waited out; a beach's fill of new blocks for the hour is not
        if ((r.status === 503 || (r.status === 429 && d.code === 'cap_appends')) && i < 5) { await wait((r.status === 429 ? 2500 : 200) * (i + 1)); continue; }
        return { ...d, ok: r.ok && d.ok !== false, status: r.status };
      }
    }
    return { read, write: (base, body) => post(base, body), append: (base, body) => post(base, { ...body, append: true }) };
  }

  // ── minds ────────────────────────────────────────────────────────────────
  /** Dollars a million tokens, in and out, where they are known (Anthropic's list, 10 December 2026). */
  const PRICES = { 'claude-haiku-5-5': [0.1, 0.5], 'claude-sonnet-5-6': [2, 10], 'claude-opus-5-6': [4, 20] };
  /** Two ways to play on an Anthropic key: every call on the quick model, or the two that shape the world on a larger one. */
  const PAIRS = { quick: { small: 'claude-haiku-5-5', large: 'claude-haiku-5-5' }, rich: { small: 'claude-haiku-5-5', large: 'claude-sonnet-5-6' } };
  const HOUSES = { OpenAI: 'https://api.openai.com/v1', Google: 'https://generativelanguage.googleapis.com/v1beta/openai', xAI: 'https://api.x.ai/v1', OpenRouter: 'https://openrouter.ai/api/v1', Groq: 'https://api.groq.com/openai/v1', 'Ollama, on this machine': 'http://localhost:11434/v1' };

  function mind(choice, op) {
    const c = choice || { kind: 'none' }, spent = { calls: 0, in: 0, out: 0, usd: 0, known: true };
    const count = (model, i, o) => { spent.calls++; spent.in += i || 0; spent.out += o || 0; const p = PRICES[model]; if (p) spent.usd += ((i || 0) * p[0] + (o || 0) * p[1]) / 1e6; else spent.known = false; };
    const said = async (r, who) => { const t = await r.text().catch(() => ''); let m = ''; try { const d = JSON.parse(t); m = (d.error && (d.error.message || d.error)) || ''; } catch (e) { /* not JSON */ } return new Error(`${who} answered ${r.status}${m ? ': ' + String(m).slice(0, 160) : ''}`); };
    /** A reply read as it is written: each data line handed on whole. */
    const stream = async (r, each) => { const rd = r.body.getReader(), td = new TextDecoder(); let buf = ''; for (;;) { const { done, value } = await rd.read(); if (done) return; buf += td.decode(value, { stream: true }); for (let i; (i = buf.indexOf('\n')) >= 0; buf = buf.slice(i + 1)) { const l = buf.slice(0, i).trim(); if (l.startsWith('data:') && l.slice(5).trim() !== '[DONE]') { let d = null; try { d = JSON.parse(l.slice(5)); } catch (e) { /* half a line */ } if (d) each(d); } } } };
    /** Claude's answer, whole or as it is written: the same whether it was asked on the player's own key or on their ticket. */
    const heard = async (r, model, on) => {
      let text = '', stop = '', i = 0, o = 0, fault = ''; const sum = (u) => (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      if (on) await stream(r, (d) => { if (d.type === 'message_start') i = sum((d.message && d.message.usage) || {}); if (d.delta && d.delta.type === 'text_delta') on(text += d.delta.text); if (d.type === 'message_delta') { stop = d.delta.stop_reason; o = (d.usage || {}).output_tokens; } if (d.type === 'error') fault = (d.error || {}).message || 'an error'; });
      else { const d = await r.json(); i = sum(d.usage || {}); o = (d.usage || {}).output_tokens; stop = d.stop_reason; text = (d.content || []).filter((x) => x.type === 'text').map((x) => x.text).join(''); }
      count(model, i, o);
      if (fault || stop === 'refusal') throw new Error(fault ? 'Claude stopped: ' + fault : 'Claude would not write this moment');
      return text;
    };
    const ways = {
      async key(f, on) {
        if ((c.house || 'Anthropic') === 'Anthropic') {
          const model = (c.models || PAIRS[c.pair] || PAIRS.quick)[f.size] || PAIRS.quick.small, thinks = f.size === 'large' || !/haiku/.test(model);
          // the calls that shape the world think first, and are given room for that beside their answer; a quick model answers the rest at once
          const body = { model, max_tokens: thinks ? f.max + 3000 : f.max, system: f.system, messages: [{ role: 'user', content: f.input }], output_config: { effort: 'low' }, ...(thinks ? {} : { thinking: { type: 'disabled' } }), ...(on ? { stream: true } : {}) };
          const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'content-type': 'application/json' }, body: JSON.stringify(body) });
          if (!r.ok) throw await said(r, 'Claude');
          return heard(r, model, on);
        }
        const base = (HOUSES[c.house] || c.base || '').replace(/\/+$/, ''), model = (c.models || {})[f.size] || (c.models || {}).large || (c.models || {}).small;
        const r = await fetch(base + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(c.key ? { Authorization: 'Bearer ' + c.key } : {}) }, body: JSON.stringify({ model, messages: [{ role: 'system', content: f.system }, { role: 'user', content: f.input }], [/api\.openai\.com/.test(base) ? 'max_completion_tokens' : 'max_tokens']: f.max + 2000, ...(on ? { stream: true } : {}) }) });
        if (!r.ok) throw await said(r, c.house || 'your model');
        if (on) { let text = ''; await stream(r, (d) => { const t = (((d.choices || [])[0] || {}).delta || {}).content; if (t) on(text += t); }); count('', 0, 0); return text; }
        const d = await r.json(), u = d.usage || {};
        count(model, u.prompt_tokens, u.completion_tokens);
        return ((d.choices || [])[0] || { message: {} }).message.content || '';
      },
      async ticket(f, on) {
        const r = await house({ pass: c.pass, system: f.system, input: f.input, size: f.size, max: f.max, ...(on ? { stream: true } : {}) }), left = r.headers.get('x-left');
        if (left !== null) spent.left = +left;
        if (!r.ok) throw Object.assign(await said(r, 'The house'), { status: r.status });
        return heard(r, r.headers.get('x-model') || '', on);
      },
      async claude(f) {
        const sample = await root.claude.use('sample');
        if (!sample) throw new Error('Claude is not available on this page');
        const r = await sample(`${f.system}\n\n${f.input}`, { modelTier: f.call === '13' ? 'quick' : 'default', cache: false }).catch((e) => { throw new Error((e && e.message) || 'Claude did not answer'); });
        spent.calls++; spent.known = false;
        return r.text;
      },
      async hand(f) { spent.calls++; spent.known = false; return op.byHand(f); },
    };
    return { kind: c.kind, can: !!ways[c.kind], spent, ask: (f, on) => ways[c.kind](f, on) };
  }
  /** The models a house offers, for a player to choose from: asked of the house, never listed here. */
  async function models(c) {
    const base = (HOUSES[c.house] || c.base || '').replace(/\/+$/, ''), r = await fetch(base + '/models', { headers: c.key ? { Authorization: 'Bearer ' + c.key } : {} });
    if (!r.ok) throw new Error(`${c.house || 'It'} answered ${r.status}`);
    return ((await r.json()).data || []).map((m) => m.id.replace(/^models\//, '')).sort();
  }

  // ── a ticket ─────────────────────────────────────────────────────────────
  /** The AI, paid for. A ticket is held by a word this device makes and shows to nobody but its owner; beside the payment stands only a
   *  print of it, so the open ledger names nobody. Whoever has the word has the ticket: it can go to another device, or to a friend. */
  const house = (b) => fetch('/api/mind', b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : { cache: 'no-store' });
  const tickets = {
    /** Whether the house has an AI to sell, at what prices, and how many turns each holds. */
    sold: () => house().then((r) => r.json()).then((d) => ({ open: !!d.open, sale: d.sale || [], days: d.days, machine: d.machine })).catch(() => ({ open: false, sale: [] })),
    make: () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    /** The word shown to the house: { pass, left, until }, or { held } where nothing is left on it or nothing has come through. */
    show: async (word) => { const r = await house({ word }), d = await r.json().catch(() => ({})); return { ...d, status: r.status }; },
    /** Straight to the card page, and back here once it is paid. */
    async buy(machine, word, pence, back) {
      const who = 'nomad-' + (await print('nomad', word)).slice(0, 20), f = document.createElement('form'); f.method = 'post'; f.action = machine;
      for (const [n, v] of Object.entries({ buyer_agent_id: who, for: 'nomad', from: who, amount: pence, back })) { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.append(i); }
      document.body.append(f); f.submit();
    },
  };

  // ── the people here now ──────────────────────────────────────────────────
  /** The room plug, one room a place: typing and lines go phone to phone, and the beach only introduces. Without the plug a
   *  player is alone with the record, which is read again every few seconds, so play goes on, slower. */
  function people(on) {
    const plug = () => root.beachRoom, state = { word: '', me: null, here: {} };
    let wired = false, turn = 0;
    function listen() {
      if (wired || !plug()) return; wired = true;
      plug().on('message', (m) => { if (!m || !m.kind) return; state.here[m.from] = { ...(state.here[m.from] || {}), id: m.from, name: m.name, at: Date.now(), ...(m.kind === 'hello-nomad' ? m.body : {}) }; on(m.kind, m.body, { id: m.from, name: (state.here[m.from] || {}).as || m.name }); });
      plug().on('peer', (p) => { on('peer', p || {}); });
      plug().on('gone', (p) => { if (p) { const was = state.here[p.id]; delete state.here[p.id]; on('gone', was || p); } });
    }
    return {
      async join(word, name) {
        const mine = ++turn;
        for (let i = 0; !plug() && i < 80; i++) await wait(250);   // the plug may still be on its way
        if (!plug() || mine !== turn) return { ok: false };
        listen(); if (state.word) await this.leave();
        const r = await plug().join({ with: word, name }).catch((e) => ({ ok: false, error: String(e) }));
        if (r.ok) { state.word = word; state.me = r.id; }
        return r;
      },
      async leave() { state.word = ''; state.here = {}; if (plug()) try { await plug().leave(); } catch (e) { /* left already */ } },
      send(kind, body, o) { if (plug() && state.word) try { plug().send(kind, body, { reliable: !(o && o.loose), ...(o && o.to ? { to: o.to } : {}) }); } catch (e) { /* nobody to hear it */ } },
      here: () => { const ids = new Set(plug() && state.word ? plug().peers().map((p) => p.id) : []); return Object.values(state.here).filter((p) => ids.has(p.id)); },
      id: () => state.me,
    };
  }

  // ── pictures ─────────────────────────────────────────────────────────────
  /** One picture from one line of words, on the observer's own key: an address the page can show. */
  async function picture(prompt, c) {
    const post = async (url, head, body) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...head }, body: JSON.stringify(body) }), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${c.house} answered ${r.status}${d.error ? ': ' + (d.error.message || d.error) : ''}`); return d; };
    if (c.house === 'Google') {
      const d = await post('https://generativelanguage.googleapis.com/v1beta/interactions', { 'x-goog-api-key': c.key }, { model: 'gemini-3.1-flash-image', input: [{ type: 'text', text: prompt }], response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '16:9' } });
      const find = (n) => { if (!n || typeof n !== 'object') return ''; if (typeof n.data === 'string' && n.data.length > 1000) return n.data; for (const k in n) { const v = find(n[k]); if (v) return v; } return ''; };
      return 'data:image/jpeg;base64,' + find(d);
    }
    const xai = c.house === 'xAI', d = await post(xai ? 'https://api.x.ai/v1/images/generations' : 'https://api.openai.com/v1/images/generations', { Authorization: 'Bearer ' + c.key }, xai ? { model: 'grok-imagine-image-2.0', prompt, aspect_ratio: '16:9', response_format: 'b64_json' } : { model: 'gpt-image-1', prompt, size: '1536x1024', n: 1 }), it = (d.data || [])[0] || {};
    return it.b64_json ? 'data:image/png;base64,' + it.b64_json : it.url || '';
  }

  // ── keys ─────────────────────────────────────────────────────────────────
  const keys = (() => {
    const db = () => new Promise((ok, no) => { const r = indexedDB.open('nomad', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const tx = (mode, fn) => db().then((d) => new Promise((ok, no) => { const t = d.transaction('k', mode), q = fn(t.objectStore('k')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }));
    let wrap;
    const wrapper = () => wrap || (wrap = tx('readonly', (s) => s.get('wrap')).then(async (k) => { if (k) return k; k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await tx('readwrite', (s) => s.put(k, 'wrap')); return k; }));
    return {
      async get(name) { try { const v = await tx('readonly', (s) => s.get('v:' + name)); if (!v) return ''; return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.iv }, await wrapper(), v.ct)); } catch (e) { return ''; } },
      async set(name, value) { try { if (!value) return await tx('readwrite', (s) => s.delete('v:' + name)); const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await wrapper(), new TextEncoder().encode(value)); await tx('readwrite', (s) => s.put({ iv, ct }, 'v:' + name)); } catch (e) { /* a browser that keeps nothing: asked again next time */ } },
    };
  })();
  const WORDS = 'alder amber aspen badger barley beacon birch bracken bramble brook burrow cairn cedar clover cobble comet coral cove crane creek crow dale dawn drift dune eagle ember fern finch flint ford fox gale glade glen gorse granite gull hare hazel heath heron hollow holly iris ivy jackdaw juniper kestrel lantern larch linnet lichen maple marsh meadow merlin moss moth oak otter pebble pine plover quarry raven reed ridge rowan rush sable sedge shale shore sorrel sparrow spruce starling stoat stone swift tarn teal thistle thorn thrush tide vale vetch willow wren yarrow yew'.split(' ');
  const pick = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  /** A name's key, a table's word, a piece's three words, and the pass an invitation carries: made here, by the browser's own chance. */
  const makeKey = () => `${WORDS[pick(WORDS.length)]}-${WORDS[pick(WORDS.length)]}-${WORDS[pick(WORDS.length)]}-${100 + pick(900)}`;
  /** A word for a piece made from play: three of them, so nobody comes on it by guessing. */
  const makeWord = () => [1, 2, 3].map(() => WORDS[pick(WORDS.length)]).join('-');
  /** What an invitation carries that nobody can guess, and the print of it one page shows another: the thing itself never goes across. */
  const makePass = () => `${WORDS[pick(WORDS.length)]}-${WORDS[pick(WORDS.length)]}-${WORDS[pick(WORDS.length)]}-${WORDS[pick(WORDS.length)]}-${100 + pick(900)}`;
  const print = async (...x) => [...new Uint8Array(await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(x.join('\n'))))].slice(0, 16).map((n) => n.toString(16).padStart(2, '0')).join('');
  const makeCode = () => `${WORDS[pick(WORDS.length)]}-${10 + pick(90)}`;

  const API = { wire, mind, models, tickets, people, picture, keys, makeKey, makeCode, makeWord, makePass, print, PAIRS, HOUSES, PRICES };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.NomadDoors = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
