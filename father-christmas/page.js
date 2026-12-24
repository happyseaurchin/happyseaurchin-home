/* page.js: the theatre itself. Front of house: a child and Father Christmas. Backstage: a grown-up and their house's elf. And two
 * things to look at: his round, and a town that carries. The rules are engine.js's; this file shows, listens and passes things on. */
(function () {
  'use strict';
  const FC = window.FC, P = window.Paper, D = window.Doors, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const E = { stage: $('#stage'), scene: $('#scene'), map: $('#map'), town: $('#townmap'), cap: $('#cap'), panel: $('#panel'), back: $('#back'), hush: $('#hush') };
  const test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URLSearchParams(location.search) : new URLSearchParams();
  const shift = test.get('now') ? Date.parse(test.get('now')) - Date.now() : 0, now = () => Date.now() + shift;
  const G = { x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.6 6.6q4 5.4 0 10.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>', mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8.5 22h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' };
  E.back.innerHTML = G.x;

  // ── what this phone keeps ──
  const word = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const home = Object.assign({ e: '', a: '', g: '', kids: [], lit: 0, give: [], carry: 0, gave: 0, draft: null }, D.keep.get('fc:home', {})); if (!home.e) home.e = word();
  const save = () => D.keep.set('fc:home', home), elf = FC.elf(home.e);
  let fold = FC.fold([]), shared = false, reached = true;
  const fetchRound = async () => { const r = await D.round(); fold = FC.fold(r.lines); shared = r.shared; reached = r.ok; return fold; };
  const tell = async (l) => { const ok = await D.add(l); const r = FC.read(l); if (r) FC.put(fold, r); return ok; };

  // ── the stage ──
  let turn = 0, globe = null, town = null, shown = ''; const flyer = new Image(); flyer.src = 'data:image/svg+xml,' + encodeURIComponent(P.flyer());
  const GONE = {};
  function stage(kind, h, o = {}) {
    document.documentElement.style.setProperty('--sh', h || '48dvh'); const key = kind + '|' + (o.key || '');
    E.scene.hidden = kind === 'map' || kind === 'town'; E.map.hidden = kind !== 'map'; E.town.hidden = kind !== 'town'; E.cap.textContent = o.cap || ''; E.stage.classList.remove('talk', 'over', 'lampout');
    if (key !== shown) { if (kind === 'sign') E.scene.innerHTML = P.sign('Father Christmas,', 'please stop here', esc(o.line || 'we’re in')); if (kind === 'sleigh') E.scene.innerHTML = P.sleigh(); if (kind === 'elf') E.scene.innerHTML = P.desk(elf.look); shown = key; }
    if (kind === 'map') { if (!globe) globe = window.Globe(E.map, { onTap: (a) => globe.tap && globe.tap(a), sleigh: flyer }); globe.size(); }
    if (kind === 'town' && !town) town = window.Town(E.town, { sleigh: flyer, onTick: (s) => town && town.tick && town.tick(s) }); if (kind !== 'town' && town) town.stop();
  }
  let touched = false; document.addEventListener('pointerdown', () => { touched = true; }, { once: true }); document.addEventListener('keydown', () => { touched = true; }, { once: true });
  const mode = (m) => { document.body.className = m; E.panel.scrollTop = 0; };
  function panel(html, m = 'night') { mode(m); E.panel.innerHTML = html; E.panel.setAttribute('tabindex', '-1'); E.panel.style.outline = 'none'; if (touched) E.panel.focus({ preventScroll: true }); }
  const on = (s, f) => $$(s, E.panel).forEach((b) => b.addEventListener('click', () => f(b)));
  const screen = (f, back) => { turn++; D.voice.hush(); E.hush.hidden = true; E.back.hidden = !back; E.back.onclick = back || null; return f; };
  const hushIcon = () => { E.hush.innerHTML = D.voice.quiet ? G.off : G.on; E.hush.setAttribute('aria-pressed', String(!D.voice.quiet)); E.hush.setAttribute('aria-label', D.voice.quiet ? 'Turn his voice on' : 'Turn his voice off'); };
  E.hush.onclick = () => { D.voice.quiet = !D.voice.quiet; hushIcon(); };
  /** Where he is on the globe, and how much of the wool is behind him. */
  const place = (at) => (at.phase === 'flying' ? { i: at.i, west: ((at.to.lon - at.from.lon + 540) % 360) - 180 < 0, p: window.d3g.geoInterpolate([at.from.lon, at.from.lat], [at.to.lon, at.to.lat])(Math.max(0, Math.min(1, (at.share - 0.12) / 0.8))) } : { i: at.phase === 'before' ? 0 : 999, p: [0, 88] });

  // ── the front ──
  function front() {
    screen(0, null); stage('sign', '64dvh', { line: home.a ? FC.name(home.a).replace(/^the /, '') : 'we’re in', key: home.a });
    const k = home.kids;
    panel(`<div class="wide" style="display:grid;gap:10px;margin:auto">${k.length ? k.map((p, i) => `<button class="card go" data-k="${i}">${esc(p.n)} is ready to see him</button>`).join('') + `<button class="card" data-go="elf" style="justify-content:center">Back to ${elf.name}, your elf</button>` : `<button class="card go" data-go="elf">I’m the grown-up. Meet your elf</button>`}
<div class="row"><button class="card dim" data-go="round">Where is he now?</button><button class="card dim" data-go="town">Next Christmas Eve</button></div><p class="note" style="text-align:center">First a grown-up talks to the elf. Then the child talks to him. <button data-go="how" style="text-decoration:underline;padding:6px 2px">How it works</button></p></div>`);
    on('[data-k]', (b) => child(home.kids[+b.dataset.k])); on('[data-go]', (b) => ({ elf: () => (home.kids.length ? desk() : steps(0)), round: () => roundView(home.a || '3'), town: townView, how })[b.dataset.go]());
  }

  // ── backstage ──
  const blank = () => ({ v: 1, n: '', a: home.a, g: home.g, w: '', hk: 0, same: 0, k: [], y: {}, s: '', d: [], l: {}, b: 2, present: '' });
  const STEPS = 6;
  function steps(i) {
    const d = home.draft || (home.draft = blank()); if (i === 0 && home.a && home.kids.length) i = 1; if (i < 0) return front();
    screen(0, () => (i === 0 || (i === 1 && home.kids.length) ? (home.kids.length ? desk() : front()) : steps(i - 1))); stage('elf', '31dvh');
    const them = d.n || 'them', dots = `<div class="dots" aria-hidden="true">${Array.from({ length: STEPS }, (_, j) => `<b class="${j <= i ? 'on' : ''}"></b>`).join('')}</div>`, next = (t = 'Next') => `<button class="btn" id="next">${t}</button>`;
    const S = [
      () => [`Hello. I’m ${elf.name}. I’m your house’s elf, and nobody else’s. Where’s the house? The town will do. I don’t want the street.`,
        `<div><label for="place">The nearest town</label><input type="text" id="place" autocomplete="off" enterkeyhint="search" value="${esc(d.a ? FC.node(d.a).n : '')}" placeholder="Sheffield"><div class="chips" id="found" style="margin-top:9px"></div><p class="hint">Not there? Choose the nearest one that is.</p></div>`],
      () => ['Who’s asleep there? One at a time. A first name is plenty, or what you call them at home.',
        `<div><label for="name">Their name</label><input type="text" id="name" maxlength="30" autocomplete="off" value="${esc(d.n)}"></div><div><span class="lab">How old?</span><div class="seg">${[[1, 'Three to five'], [2, 'Six to eight'], [3, 'Nine or more']].map(([b, t]) => `<button data-b="${b}" aria-pressed="${d.b === b}">${t}</button>`).join('')}</div></div><div><label for="g">What do they call you?</label><input type="text" id="g" maxlength="30" autocomplete="off" value="${esc(d.g)}" placeholder="Mum, Dad, Grandad, Jo"></div>`],
      () => [`What’s ${them} hoping for? Whatever they’ve told you.`, `<div><label for="w">${esc(d.n)} would like</label><input type="text" id="w" maxlength="60" autocomplete="off" value="${esc(d.w)}" placeholder="a bicycle"><p class="hint">Leave it empty if you don’t know. He’ll ask.</p></div><div><span class="lab">What do they like about it?</span><div class="chips">${FC.KINDS.slice(1).map((k) => `<button class="chip" data-h="${k.id}" aria-pressed="${d.hk === k.id}">${P.icon(k.id)}${k.label}</button>`).join('')}</div></div>`],
      () => [`And what’s really coming? This stays here with me. I don’t tell him, so he can’t let it slip. I only tell him what it’s good for.`,
        `<div><label for="present">What’s in the parcel</label><input type="text" id="present" maxlength="80" autocomplete="off" value="${esc(d.present)}" placeholder="a football">${d.w ? `<button class="chip" id="same" aria-pressed="${!!d.same}" style="margin-top:9px;padding-left:13px">It’s what they asked for</button>` : ''}</div><div><span class="lab">What’s it good for? One or two</span><div class="chips">${FC.KINDS.slice(1).map((k) => `<button class="chip" data-k="${k.id}" aria-pressed="${d.k.includes(k.id)}">${P.icon(k.id)}${FC.cap(k.phrase)}</button>`).join('')}</div></div>`],
      () => [`${FC.cap(them)} will want to know about it. What can he say? He only answers true.`, `<div>${FC.ASK.map((q) => `<div class="ask"><span>${q.q}</span><span class="seg" data-q="${q.id}"><button data-v="1" aria-pressed="${d.y[q.id] === 1}">Yes</button><button data-v="0" aria-pressed="${d.y[q.id] === 0}">No</button></span></div>`).join('')}<p class="hint">Leave out any you’d rather he wasn’t asked.</p></div>`],
      () => [`Last one. Tell me something good about ${them} this year. He likes to know.`, `<div><label for="s">This year ${esc(d.n)}</label><textarea id="s" maxlength="140" placeholder="learned to swim">${esc(d.s)}</textarea></div>`],
    ][i]();
    panel(`<p class="elfsay wide">${esc(S[0])}</p><div class="wide" style="display:grid;gap:16px">${S[1]}${next(i === STEPS - 1 ? `Write his part, ${elf.name}` : 'Next')}${dots}</div>`, 'back');
    const go = $('#next'), val = (id) => { const e = $('#' + id); return e ? e.value.trim() : ''; };
    const ready = () => { go.disabled = [!d.a, !val('name'), false, i === 3 && !d.same && !val('present'), false, false][i]; }; const press = (sel, f) => $$(sel).forEach((b) => (b.onclick = () => { f(b); save(); ready(); }));
    if (i === 0) {
      const inp = $('#place'), box = $('#found'), list = () => { const l = FC.find(inp.value); box.innerHTML = l.map((n) => `<button class="chip" style="padding-left:13px" data-a="${n.a}" aria-pressed="${n.a === d.a}">${esc(n.n)}${n.up && n.up.length > 2 ? `<span style="opacity:.7">${esc(FC.name(n.up).replace(/^the /, ''))}</span>` : ''}</button>`).join(''); $$('[data-a]', box).forEach((b) => (b.onclick = () => { d.a = home.a = b.dataset.a; inp.value = FC.node(d.a).n; save(); list(); ready(); })); };
      inp.oninput = () => { const hit = FC.find(inp.value)[0]; d.a = hit && FC.name(hit.a).toLowerCase().replace(/^the /, '') === inp.value.trim().toLowerCase().replace(/^the /, '') ? hit.a : ''; home.a = d.a; save(); list(); ready(); }; if (d.a) list();
    }
    if (i === 3) { press('[data-k]', (b) => { const k = +b.dataset.k; d.k = d.k.includes(k) ? d.k.filter((x) => x !== k) : [...d.k, k].slice(-2); $$('[data-k]').forEach((c) => c.setAttribute('aria-pressed', d.k.includes(+c.dataset.k))); }); press('#same', (b) => { d.same = d.same ? 0 : 1; b.setAttribute('aria-pressed', !!d.same); if (d.same) { d.present = d.w; $('#present').value = d.w; if (!d.k.length && d.hk) { d.k = [d.hk]; $$('[data-k]').forEach((c) => c.setAttribute('aria-pressed', d.k.includes(+c.dataset.k))); } } }); }
    press('[data-h]', (b) => { const k = +b.dataset.h; d.hk = d.hk === k ? 0 : k; $$('[data-h]').forEach((c) => c.setAttribute('aria-pressed', d.hk === +c.dataset.h)); });
    press('[data-b]', (b) => { d.b = +b.dataset.b; $$('[data-b]').forEach((c) => c.setAttribute('aria-pressed', c === b)); });
    press('[data-q] button', (b) => { const q = b.parentNode.dataset.q, v = +b.dataset.v; if (d.y[q] === v) delete d.y[q]; else d.y[q] = v; $$('button', b.parentNode).forEach((c) => c.setAttribute('aria-pressed', d.y[q] === +c.dataset.v)); });
    const take = () => { if (i === 1) { d.n = FC.tidy(val('name'), 30); d.g = home.g = FC.tidy(val('g'), 30); } if (i === 2) d.w = FC.thing(val('w')); if (i === 3) { d.present = FC.tidy(val('present'), 80); if (d.same && d.present.toLowerCase() !== d.w.toLowerCase()) d.same = 0; } if (i === 5) d.s = FC.tidy(val('s'), 140); save(); };
    $$('input,textarea').forEach((e) => { e.addEventListener('input', () => { if (i) take(); ready(); }); if (e.tagName === 'INPUT') e.addEventListener('keydown', (k) => { if (k.key === 'Enter' && !go.disabled) go.click(); }); }); ready();
    go.onclick = () => { take(); if (i < STEPS - 1) return steps(i + 1); d.a = home.a; if (!d.k.length) d.k = [3]; d.d = FC.leave(d, d.present); d.on = home.lit; home.kids.push(d); home.draft = null; save(); read(home.kids.length - 1, true); };
  }

  /** Everything he might say, to be read and changed before the child hears any of it. */
  async function read(i, fresh) {
    const p = home.kids[i]; if (!p) return front(); screen(0, desk); stage('elf', '24dvh'); const me = turn;
    const fill = (t) => t.replace('{n}', p.n).replace('{w}', p.w || 'something'), L = FC.lines(p), left = FC.leftOf(p), bad = (t) => FC.gives(p, t, p.present), flags = () => FC.SLOTS.filter(([s]) => bad(L[s]).length).length + left.filter((x) => bad(x.join(' ')).length).length;
    const row = (key, small, t) => { const b = bad(t); return t ? `<button class="line ${b.length ? 'bad' : ''}" data-e="${key}"><small>${esc(small)}</small>${esc(t)}${b.length ? `<span class="why">This gives it away: ${esc(b.join(', '))}</span>` : ''}</button>` : ''; };
    const skip = (s) => (!p.w && s === 'wish') || (!p.w && s === 'lw') || (p.same && ['miss', 'yes', 'bit', 'no', 'lp'].includes(s));
    panel(`<p class="elfsay wide">${fresh ? `There. That’s everything he might say to ${esc(p.n)}, and he won’t say anything that isn’t here. Read it, and change any line.` : `Here’s what he might say to ${esc(p.n)}. Touch a line to change it.`}</p>
<div class="wide" style="display:grid;gap:14px"><div id="mind"></div>${flags() ? `<p class="note" style="color:var(--berry);font-weight:700">${FC.cap(FC.count(flags(), 'line gives', 'lines give'))} it away. Change ${flags() === 1 ? 'it' : 'them'} before ${esc(p.n)} sees him.</p>` : ''}
<div>${FC.SLOTS.filter(([s]) => !skip(s)).map(([s, t]) => row(s, fill(t), L[s]) + (s === 'heard' ? `<div class="under"></div>` : '')).join('')}</div>
<div><h3>If ${esc(p.n)} asks where he is</h3><p class="hint" style="margin-bottom:8px">He says the real place he’s over at that moment, and what he’s just left there. ${p.same ? '' : 'These are near to what’s coming, and never the thing itself, so that ' + esc(p.n) + ' starts to wonder about it.'}</p>${left.map((x, j) => row('d' + j, x[0], x[1])).join('')}</div>
${FC.asks(p).length ? `<div><h3>If ${esc(p.n)} asks about the parcel</h3><p class="hint" style="margin-bottom:8px">Three questions, and he answers true.</p>${FC.asks(p).map((q) => `<div class="line"><small>${esc(q.q)}</small>${esc(q.a)}</div>`).join('')}</div>` : ''}
<button class="btn" id="done">That’s fine, ${elf.name}</button><button class="btn plain" id="again">Change what I told you</button></div>`, 'back tall');
    $('#done').onclick = desk; $('#again').onclick = () => { home.draft = home.kids.splice(i, 1)[0]; home.draft.l = {}; save(); steps(1); };
    on('[data-e]', (b) => {
      const k = b.dataset.e, j = k[0] === 'd' && /^d\d$/.test(k) ? +k[1] : -1, was = j < 0 ? L[k] : left[j][1], box = document.createElement('div'); box.className = 'line';
      box.innerHTML = `${j < 0 ? '' : `<label for="et">What he left</label><input type="text" id="et" maxlength="60" value="${esc(left[j][0])}"><span style="display:block;height:8px"></span>`}<textarea id="ed" maxlength="400" aria-label="The line">${esc(was)}</textarea><div class="row" style="margin-top:9px"><button class="btn" id="keep">Keep it</button><button class="btn plain" id="undo">${j < 0 && p.l[k] ? 'Put it back' : 'Leave it'}</button></div>`;
      b.replaceWith(box); const t = $('#ed', box); t.focus(); const at = E.panel.scrollTop, back = () => { save(); read(i).then(() => { E.panel.scrollTop = at; }); };
      $('#keep', box).onclick = () => { const v = FC.tidy(t.value, 400); if (j < 0) { if (v && v !== was) p.l[k] = v; } else { const all = left.map(([q, l]) => ({ t: q, l })); if (v && $('#et', box).value.trim()) all[j] = { t: FC.tidy($('#et', box).value, 60), l: v }; p.d = all; } back(); };
      $('#undo', box).onclick = () => { if (j < 0) delete p.l[k]; back(); };
    });
    const m = await D.mind(); if (!m || !m.held || turn !== me) return;
    $('#mind').innerHTML = `<div class="line" style="border-style:dashed"><label for="more">${elf.name} can have a proper go at it</label><textarea id="more" maxlength="400" placeholder="Anything else he should know, or a line you’d like different"></textarea><div class="row" style="margin-top:9px"><button class="btn two" id="write">Write it for ${esc(p.n)}</button></div><p class="hint">${m.kind === 'claude' ? 'This asks your own Claude.' : 'One go on your ticket. It sends what you’ve told me, the present too, to Claude to write with.'} You read it all before ${esc(p.n)} hears any of it.</p></div>`;
    $('#write').onclick = async () => {
      const b = $('#write'); b.disabled = true; b.textContent = `${elf.name} is writing`;
      try {
        const r = await m.write(p, elf.name, FC.tidy($('#more').value, 400)); if (turn !== me) return;
        for (const [q] of FC.SLOTS) if (r.l[q]) p.l[q] = r.l[q]; const l = r.d.filter((x) => x && x.t && x.l).slice(0, 6); if (l.length > 2) p.d = l; save(); read(i, true);
      } catch (e) { b.disabled = false; b.textContent = `Write it for ${p.n}`; $('#mind .hint').textContent = e && e.code === 'not_granted' ? 'Claude wasn’t allowed to help here, so the lines below stand as they are.' : 'That didn’t come through. The lines below stand as they are, or try again.'; }
    };
  }

  /** Whether any line still gives the present away. */
  const loose = (p) => { const L = FC.lines(p); return FC.SLOTS.some(([s]) => FC.gives(p, L[s], p.present).length) || FC.leftOf(p).some((x) => FC.gives(p, x.join(' '), p.present).length); };
  /** The house as the elf keeps it. */
  function desk() {
    screen(0, front); stage('elf', '31dvh'); const t = home.a ? FC.name(home.a) : '';
    panel(`<p class="elfsay wide">${home.kids.length ? 'Everything’s ready. Sit down together, turn the sound up, and hand it over.' : 'Nobody’s in the book yet.'}</p><div class="wide" style="display:grid;gap:13px">
${home.kids.map((p, i) => `<div style="display:grid;gap:9px">${loose(p) ? `<button class="btn" data-r="${i}">One line gives it away. Read it first</button>` : `<button class="btn" data-k="${i}">Give it to ${esc(p.n)}</button>`}<div class="row"><button class="btn plain" data-r="${i}">Read his part</button>${D.site ? `<button class="btn plain" data-s="${i}">Send it</button>` : ''}<button class="btn plain" data-x="${i}">Forget ${esc(p.n)}</button></div></div>`).join('<div class="under"></div>')}
<p class="note" id="sent" role="status"></p><button class="btn plain" id="more">Another child here</button>
${t ? `<div class="line"><b>${home.lit ? `There’s a light in ${esc(t)} for you` : `Light a window in ${esc(t)}?`}</b><p class="hint">${home.lit ? 'It’s on his round, where anyone can see it. It says the town, and two numbers for what’s hoped for and what’s coming. No names, and nothing else you’ve told me.' : 'It puts the town on his round, where anyone can see it, with two numbers: what sort of thing is hoped for, and what sort is coming. No names, no street, no presents.'}</p>${home.lit ? '' : `<button class="btn two" id="lit" style="margin-top:9px;width:100%">Light it</button>`}</div>` : ''}
<button class="btn plain" id="help">Could your house help?</button><button class="btn plain" id="live" hidden>Talk to him live, yourself</button><p class="note">What you’ve told me is kept on this ${D.artifact ? 'device' : 'phone'} and nowhere else.</p></div>`, 'back');
    on('[data-k]', (b) => child(home.kids[+b.dataset.k])); on('[data-r]', (b) => read(+b.dataset.r)); on('[data-x]', (b) => { if (b.dataset.sure) { home.kids.splice(+b.dataset.x, 1); save(); return home.kids.length ? desk() : front(); } b.dataset.sure = 1; b.textContent = 'Sure?'; });
    on('[data-s]', async (b) => { const p = home.kids[+b.dataset.s], url = `${location.origin}${location.pathname}#${await FC.pack(p)}`, note = 'Whoever has the link can read his part, so send it only to the grown-up it’s for. The present isn’t in it.'; try { if (navigator.share) { await navigator.share({ title: 'Father Christmas, please stop here', text: `Something for ${p.n}, on Christmas Eve`, url }); $('#sent').textContent = note; } else { await navigator.clipboard.writeText(url); $('#sent').textContent = 'The link is copied. ' + note; } } catch (e) { if (e && e.name === 'AbortError') return; $('#sent').textContent = url; } });
    $('#more').onclick = () => { home.draft = blank(); steps(1); }; $('#help').onclick = helpView; const lit = $('#lit');
    if (lit) lit.onclick = async () => { lit.disabled = true; const p = home.kids[0] || blank(); await tell(FC.line.house(home.a, p.hk || 0, p.k[0] || 0)); home.lit = 1; home.kids.forEach((q) => (q.on = 1)); save(); roundView(home.a, desk); };
    D.mind().then((m) => { const b = $('#live'); if (!b || !m || !(m.held || m.price)) return; b.hidden = false; if (!m.held) b.textContent = `Talk to him live, yourself (${pounds(m.price)})`; b.onclick = () => (m.held ? liveView(m) : ticketView(m)); });
  }

  // ── front of house: the child ──
  const wait = (ms) => new Promise((ok) => setTimeout(ok, test.has('fast') ? Math.min(ms, 4) : ms));
  async function child(p, away) {
    const L = FC.lines(p), left = FC.leftOf(p), T = { where: 0, asked: [] }, g = p.g || 'your grown-up', me = (screen(0, away || (() => (home.kids.includes(p) ? desk() : front()))), turn); hushIcon(); let li = 0;
    const live = (x) => { if (turn !== me) throw GONE; return x; }, stop = async (x) => live(await x);
    const lay = () => { if (!$('#say')) panel('<p id="say" class="wide" aria-live="polite"></p><div id="acts" class="wide"></div>'); };
    /** He says a line: the words come up as he speaks them, and a touch on the picture brings them all at once. */
    async function say(t, o = {}) {
      lay(); const s = $('#say'), a = $('#acts'); a.innerHTML = ''; s.innerHTML = t.split(' ').map((w) => `<i>${esc(w)}</i>`).join(' '); const ws = $$('i', s); if (!o.mute) E.stage.classList.add('talk');
      let done = false, voice = o.mute ? Promise.resolve(false) : D.voice.speak(t); const skip = () => { done = true; }; E.stage.addEventListener('pointerdown', skip, { once: true });
      let spoken = false; voice.then((v) => { spoken = v !== undefined; }); const pace = D.voice.quiet || o.mute ? 105 : 190;
      for (const w of ws) { if (turn !== me) break; w.classList.add('on'); if (!done) await wait(/[.!?,]$/.test(w.textContent) ? pace * 2.1 : pace); } E.stage.removeEventListener('pointerdown', skip);
      if (!done && !o.mute) await Promise.race([voice, wait(9000)]); if (turn === me) E.stage.classList.remove('talk'); live();
    }
    /** What the child can say back. */
    const ask = (opts) => stop(new Promise((ok) => { const a = $('#acts'); a.className = 'wide' + (opts.length < 3 && !opts[0].go ? ' one' : ''); a.innerHTML = opts.map((q, i) => `<button class="card rise ${q.go ? 'go' : ''} ${q.dim ? 'dim' : ''}" style="animation-delay:${i * 60}ms" data-i="${i}">${q.icon ? P.icon(q.icon) : ''}<span>${esc(q.t)}</span></button>`).join(''); $$('[data-i]', a).forEach((b) => (b.onclick = () => { D.voice.wake(); D.voice.hush(); a.innerHTML = ''; ok(opts[+b.dataset.i].id); })); }));
    const on2 = () => ask([{ id: 1, t: 'Go on', go: 1 }]), TALL = 'clamp(38dvh, calc(100dvh - 348px), 61dvh)', him = () => stage('sleigh', TALL), told = async (t) => { await say(t); await on2(); };
    try {
      E.hush.hidden = false; stage('sign', TALL, { line: `love from ${p.n}`, key: 'k' + p.n }); await stop(Promise.race([fetchRound().catch(() => {}), wait(2500)])); let v = FC.live(p, fold, now());
      lay(); await say(v.been ? `It’s very quiet, ${p.n}. Look up.` : `Look up, ${p.n}. He’s just going over.`, { mute: 1 }); await ask([{ id: 1, t: 'Stop!', go: 1 }]); E.stage.classList.add('over'); await stop(wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1500)); him();
      if (v.been) { await told(`Hello, ${p.n}. I’ve been to yours already. Did you hear us? No? Good.`); await told('Go and see. Go on. I’m not supposed to say, but there’s something there with your name on.'); await say('Was there anything you wanted to ask me?'); T.told = T.sacked = 1; } else { await told(L.hello); await told(L.heard); await say('You can ask me anything. I’ve got a minute. The reindeer know this bit.'); }

      const small = Object.keys(FC.CHAT).sort((x, y) => FC.hash(x + p.n) - FC.hash(y + p.n)); let night = false;
      while (!night) {
        const o = [{ id: 'where', t: T.where ? 'Where are you now?' : 'Where are you?', icon: 'where' }]; if (!T.told) o.push({ id: 'like', t: 'I know what I’d like', icon: 'gift' }); else if (!T.sacked && FC.asks(p).length) o.push({ id: 'sack', t: 'What’s in the sack for me?', icon: 'gift' }); if (!T.ours && !v.been) o.push({ id: 'ours', t: 'Are you coming to ours?', icon: 'home' });
        const c = small.find((k) => !T.asked.includes(k)); if (c) o.push({ id: c, t: FC.CHAT[c][0], icon: 'else' }); const c2 = small.find((k) => !T.asked.includes(k) && k !== c); if (c2 && o.length < 4) o.push({ id: c2, t: FC.CHAT[c2][0], icon: 'else' }); if (T.told) o.push({ id: 'night', t: 'Goodnight', go: 1 });
        const q = await ask(o); v = FC.live(p, fold, now());
        if (q === 'where') {
          const [t, l] = left[li++ % left.length], n = ++T.where, at = v.at, sl = place(at); stage('map', TALL, { cap: at.phase === 'flying' && at.over ? `Over ${FC.name(at.over)}` : '' }); globe.tap = null; globe.set({ fold, mine: null, wool: v.night, sleigh: sl, pad: { t: 6, b: 16 } }); globe.look(sl.p[0] - 28, sl.p[1] * 0.6 + 8, 1.5708, 0); globe.look(sl.p[0], sl.p[1], 0.62, 2600);
          await say(at.phase === 'flying' && at.over ? (n === 1 ? v.time : `Over ${FC.name(at.over)}. It’s ${FC.aloud(now(), FC.node(at.over).z)} here.`) : v.time); await stop(wait(250));
          await on2(); him(); await told(at.phase === 'before' ? `I’ve just been packing ${t}. ${l}` : at.phase === 'after' ? `The last thing I left was ${t}. ${l}` : `I’ve just left ${t}. ${l}`); await say(n % 2 ? 'What else?' : 'Anything else?');
        } else if (q === 'ours') {
          T.ours = 1; stage('map', TALL, { cap: FC.name(p.a) }); globe.tap = null; globe.set({ fold, mine: p.a, wool: v.night, sleigh: place(v.at), pad: { t: 6, b: 16 } }); globe.look(FC.node(p.a).lon + 40, 15, 1.5708, 0); globe.go(p.a, 3000); await say(`Of course I am. ${v.lights[0]}`); await on2(); if (v.lights[1]) await told(v.lights[1]); await told(v.when); him(); await say('What else?');
        } else if (q === 'like') { await wish(); T.told = 1; await say(FC.asks(p).length ? 'Was there anything else you wanted to know?' : 'What else?'); } else if (q === 'sack') { await sack(); T.sacked = 1; await say('What else?'); } else if (q === 'night') night = true; else { T.asked.push(q); await told(FC.CHAT[q][1]); await say('What else?'); }
      }
      if (!v.been) {
        await say(L.last); const m = await ask([p.w && { id: 'lw', t: FC.cap(p.w), icon: 'gift' }, !p.same && { id: 'lp', t: 'The thing in the sack with my name on', icon: 'sack' }, { id: 'ls', t: 'A surprise', icon: 'star' }].filter(Boolean)); T.last = m; await told(L[m]);
      }
      await say('Now you. Is there something of yours you’ve finished with, that somebody else might love?'); const q = await ask([{ id: 1, t: 'A book', icon: 'book' }, { id: 2, t: 'A toy or a game', icon: 'ted' }, { id: 3, t: 'Something I’ve grown out of', icon: 'coat' }, { id: 0, t: 'I’ll have a look', icon: 6 }]); T.pass = q;
      await told(q ? `Good. Put it by the door, and tell ${g}. Somebody will be very glad of it. That’s how I got started.` : 'There’s always something. Have a look tomorrow, and put it by the door. That’s how I got started.');
      if (!v.been && !T.ours) await told(v.when); await say(L.bye); await ask([{ id: 1, t: 'Goodnight', go: 1 }]);
      stage('sign', '64dvh', { line: `love from ${p.n}`, key: 'n' + p.n }); E.stage.classList.add('lampout'); panel(`<div class="wide" style="margin:auto;display:grid;gap:14px;text-align:center"><p id="say" style="min-height:0">Goodnight, ${esc(p.n)}.</p><button class="card dim" id="grown" style="justify-content:center">For the grown-up</button></div>`); $('#grown').onclick = () => after(p, T);
    } catch (e) { if (e !== GONE) throw e; }

    async function wish() {
      let cant = true;
      for (;;) {
        await say(L.ask); const q = await ask([p.w && { id: 'w', t: FC.cap(p.w), icon: 'gift' }, { id: 'else', t: 'Something else', icon: 'else' }, cant && { id: 'cant', t: 'Something you can’t wrap', icon: 'cant' }].filter(Boolean)); T.wish = q;
        if (q === 'cant') {
          cant = false; await told(`Ah. Some of the biggest ones won’t go in a sack. I can’t bring those, ${p.n}, and I’m sorry.`); await say(`But don’t carry it about on your own. Tell ${g} tonight, or a teacher, or anybody who looks after you. They’d want to know.`);
          if (/^311/.test(p.a)) $('#say').insertAdjacentHTML('afterend', '<p class="note wide">Children in the UK can ring Childline free, any time, on 0800 1111.</p>'); await on2(); const n = $('.note', E.panel); if (n) n.remove();
          await say('Is there something smaller you’d like as well?'); if ((await ask([{ id: 1, t: 'Yes, there is', icon: 'yes' }, { id: 0, t: 'No, that’s all', icon: 'no' }]))) continue; return;
        }
        if (q === 'w') await told(L.wish); else await told(`Something else! Tell ${g} what it’s called, and they’ll write it down. You tell me what’s good about it.`);
        await say(q === 'w' ? L.best : 'What’s the best thing about it?'); const k = await ask(FC.four(p).map((i) => ({ id: i, t: FC.KINDS[i].label, icon: i }))); T.best = k; await told(FC.KIND[k]); await told(q === 'w' || p.same ? L.straight : `I can’t promise it, ${p.n}. I never promise. But I do listen.`);
        if (p.same || p.k.includes(k)) { T.met = 1; await told(L.hit); return; } await say(L.miss); const a = await ask([{ id: 'yes', t: 'Yes', icon: 'yes' }, { id: 'bit', t: 'A bit', icon: 'bit' }, { id: 'no', t: 'Not really', icon: 'no' }]); T.like = a; await told(L[a]); return;
      }
    }
    async function sack() {
      let l = FC.asks(p); const most = Math.min(3, l.length); await say(most === 3 ? 'You can ask me three things about it. Three, mind. I’ll answer true.' : 'I’ll tell you a bit about it. I only answer true.'); T.sack = [];
      for (let i = 0; i < most; i++) { const q = await ask(l.map((x) => ({ id: x.id, t: x.q }))), x = l.find((y) => y.id === q); l = l.filter((y) => y !== x); T.sack.push(x.q); await say(x.a); if (i < most - 1) await stop(wait(500)); }
      await on2(); await told(most === 3 ? 'And that’s your three. My lips are frozen.' : 'And that’s all I’m saying.');
    }
  }
  /** What the child said, for the grown-up who sat with them. It is shown here and kept nowhere. */
  function after(p, T) {
    screen(0, front); stage('elf', '27dvh'); const n = esc(p.n), l = [], K = FC.KINDS;
    if (T.wish === 'cant') l.push(`${n} said there was something that can’t be wrapped. Ask about it, when it’s quiet.`); if (T.best) l.push(`The best thing about ${T.wish === 'w' ? esc(p.w) : 'what they’d like'} is <b>${K[T.best].phrase}</b>.`); if (T.like) l.push(`When he asked about ${K[p.k[0]].phrase}, ${n} said <b>${{ yes: 'yes', bit: 'a bit', no: 'not really' }[T.like]}</b>.`); if (T.met) l.push(p.same ? 'It’s coming.' : 'And that’s what the parcel’s good for.');
    if (T.sack && T.sack.length) l.push(`${n} asked: ${T.sack.map(esc).join(' ')}`); if (T.last) l.push(`In the morning ${n} would most like <b>${{ lw: esc(p.w), lp: 'the thing in the sack with their name on', ls: 'a surprise' }[T.last]}</b>.`); if (T.pass) l.push(`By the door: <b>${{ 1: 'a book', 2: 'a toy or a game', 3: 'something they’ve grown out of' }[T.pass]}</b>, for somebody else.`);
    panel(`<p class="elfsay wide">${T.last === 'lp' || T.last === 'ls' ? `I think ${n}’s come round to it, don’t you?` : `That went well, I thought.`}</p><div class="wide" style="display:grid;gap:12px"><div>${l.map((x) => `<p class="line" style="margin-top:7px">${x}</p>`).join('') || '<p class="line">They had a look round and said goodnight.</p>'}</div><p class="note">This is only on the screen. It isn’t kept or sent.</p>${home.kids.includes(p) ? `<button class="btn" id="help">${T.pass ? 'Something by the door?' : 'Could your house help?'}</button>` : '<button class="btn" id="mine">Meet an elf of your own</button>'}<button class="btn plain" id="follow">Where is he now?</button></div>`, 'back');
    if ($('#help')) $('#help').onclick = helpView; if ($('#mine')) $('#mine').onclick = () => (home.kids.length ? desk() : steps(0)); $('#follow').onclick = () => roundView(p.a);
  }

  // ── his round ──
  const pretend = (n) => { const f = FC.fold([]), l = window.FC_PLACES.map((x) => FC.node(x[0])).filter((x) => !x.kids.length), w = l.map((x) => FC.hash('w' + x.a) % 97 + 6), sum = w.reduce((a, b) => a + b, 0); l.forEach((x, i) => { const c = n * w[i] / sum; for (let k = 1; k < 10; k++) { const s = (FC.hash(x.a + 'h' + k) % 50 + 4) / 270; const m = Math.round(c * s); if (m) FC.put(f, { t: 'H', a: x.a, hope: k, coming: FC.hash(x.a + k) % 9 + 1 }, m); } const g = Math.round(c * 0.21); if (g) FC.put(f, { t: 'G', a: x.a, g: FC.hash('g' + x.a) % 8 + 1 }, g); const c2 = Math.round(c * 0.06); if (c2) FC.put(f, { t: 'C', a: x.a }, c2); }); return f; };
  function roundView(a0, back) {
    screen(0, back || front); stage('map', '56dvh'); let a = FC.node(a0) ? a0 : '3', big = 0, f = fold; const me = turn, base = home.a || '311311';
    panel('<div class="wide" id="r" style="display:grid;gap:12px"></div>', 'night tall'); globe.tap = (x) => { if (x === 'sleigh') return follow(); a = x; show(1200); };
    const paint = () => { const v = FC.live({ a: base, on: 1, n: '' }, f, now()), sl = place(v.at); globe.set({ fold: f, mine: home.lit ? home.a : null, wool: v.night, sleigh: sl, pad: { t: 10, b: 20 } }); return { v, sl }; };
    const follow = () => { const { v, sl } = paint(); a = '3'; draw(v); globe.look(sl.p[0], sl.p[1], 0.75, 1600); };
    const show = (ms) => { const { v } = paint(); draw(v); globe.go(a, ms); };
    function draw(v) {
      const s = FC.spindle(base).includes(a) ? FC.spindle(base) : FC.spindle(a), x = FC.ladder(a, f), l = x[x.length - 1], at = v.at, kids = FC.node(a).kids;
      E.cap.textContent = at.phase === 'flying' && at.over ? `He’s over ${FC.name(at.over)}${at.next ? `. Next, ${FC.name(at.next)}` : ''}` : at.phase === 'before' ? 'He hasn’t set off yet' : 'He’s home';
      $('#r').innerHTML = `<div class="chips">${s.map((q) => `<button class="chip" data-a="${q}" aria-pressed="${q === a}">${esc(FC.cap(FC.name(q).replace(/^the /, '')))}</button>`).join('')}</div>
<div><h2>${esc(FC.cap(FC.name(a)))}</h2><p style="margin-top:6px">${l.houses ? esc(l.text.replace(/^[^:]*: /, '').replace(/^./, (c) => c.toUpperCase())) : 'Nobody here has asked yet. He’s coming anyway. A light is only a house that’s asked out loud.'}</p>${kids.length ? '' : `<p class="note" style="margin-top:5px">He’ll be there at about ${FC.aloud(FC.visit(v.night, a).t, FC.node(a).z)}, their time.</p>`}</div>
<div class="row"><button class="card dim" id="fol" style="justify-content:center">Follow him</button>${home.a && a !== home.a ? `<button class="card dim" id="mine" style="justify-content:center">Find ${esc(FC.name(home.a))}</button>` : ''}</div>
<h3>What he reads before he speaks to a child in ${esc(FC.name(base))}</h3><ul class="rungs">${FC.ladder(base, f).map((y) => `<li><b>${esc(FC.cap(y.name))}.</b> ${esc(y.text.replace(/^[^:]*: /, '').replace(/^./, (c) => c.toUpperCase()))}</li>`).join('')}</ul>
<p class="note">One line a rung, from the whole world to the town. However many houses ask, it’s never more than this, so he always has time to read it. ${reached ? '' : 'The shared round couldn’t be reached just now, so this is only this phone’s.'}</p>
<button class="chip" id="big" aria-pressed="${!!big}">Pretend a million houses have asked</button>${big ? '<p class="note">Made up, to see how it holds. Nobody has really asked for these.</p>' : ''}`;
      $$('[data-a]', E.panel).forEach((b) => (b.onclick = () => { a = b.dataset.a; show(1300); })); $('#fol').onclick = follow; const m = $('#mine'); if (m) m.onclick = () => { a = home.a; show(1900); }; $('#big').onclick = () => { big = big ? 0 : 1; f = big ? pretend(1e6) : fold; const y = E.panel.scrollTop; const { v: q } = paint(); draw(q); E.panel.scrollTop = y; };
    }
    globe.look(FC.node(a).lon + 30, 20, 1.5708, 0); show(1700); fetchRound().then(() => { if (turn === me && !big) { f = fold; const y = E.panel.scrollTop, { v } = paint(); draw(v); E.panel.scrollTop = y; } }).catch(() => {});
    const beat = setInterval(() => { if (turn !== me) return clearInterval(beat); const { v } = paint(); if (v.at.over) E.cap.textContent = `He’s over ${FC.name(v.at.over)}${v.at.next ? `. Next, ${FC.name(v.at.next)}` : ''}`; }, 5000);
  }

  // ── a town that carries ──
  function townView() {
    screen(0, front); stage('town', '58dvh'); const s = town.stats, time = (m) => { const t = Math.round(m), h = 4 + Math.floor(t / 60); return `${h > 12 ? h - 12 : h}:${String(t % 60).padStart(2, '0')}`; };
    const SAY = [`Four o’clock on Christmas Eve. ${s.given} houses have left something on the step: a book, a coat, a game nobody plays now.`, `The people fetching them are neighbours. Nobody has more than nine doors, and it takes about an hour.`, `At each hall things are looked over, wrapped and given a number. What one hall hasn’t got, the next one sends across.`, `Then round again. Every family here asked for something, through a school, a food bank or a refuge. A window lights when it comes.`, `By about eight they’re all home. ${s.people} people carried ${s.taken} things. Then he goes over.`];
    panel(`<div class="wide" style="display:grid;gap:12px"><div class="nums"><div><b class="big" id="n1">0</b><span>fetched</span></div><div><b class="big" id="n2">0</b><span>taken round</span></div><div><b class="big" id="n3">0</b><span>people out now</span></div></div><p id="tale" style="min-height:4.5em;font-size:18px" aria-live="polite"></p><button class="card go" id="play">Again</button>
<h3>What this is</h3><p class="note">The town is made up. Who goes where is really worked out: ${s.rounds.length} walks, each the shortest way round its doors. Together that’s ${Math.round(s.km)} kilometres, and the longest is ${Math.round(s.longest)} minutes. Every hall has things over, ${s.given - s.taken} in all, for the days after.</p>
<h3>What it would need</h3><p class="note">Halls and people who already do this: food banks, schools, churches and mosques, refuges. Steps, not doors: nobody knocks and nobody goes in. The families’ addresses stay with the people who already have them. A parcel goes to the grown-up, and it’s the grown-up who gives it.</p>
<button class="card" id="help" style="justify-content:center">Could your house help?</button></div>`, 'night tall');
    let ph = -1; town.tick = (q) => { const c = $('#n1'); if (!c) return; c.textContent = q.got; $('#n2').textContent = q.given; $('#n3').textContent = q.out; E.cap.textContent = q.t < town.END + 6 ? time(q.t) : 'Midnight, or just after'; if (q.phase !== ph) { ph = q.phase; $('#tale').textContent = SAY[ph]; } $('#play').textContent = q.done ? 'Again' : town.running ? 'Stop' : 'Go on'; };
    $('#play').onclick = () => { if (town.running) { town.stop(); $('#play').textContent = 'Go on'; } else town.play(); }; $('#help').onclick = helpView; town.at(0); town.play();
  }

  // ── what a house could do ──
  function helpView() {
    screen(0, home.kids.length ? desk : front); stage('elf', '26dvh'); const t = home.a ? FC.name(home.a) : '';
    if (!t) { home.draft = home.draft || blank(); return steps(0); }
    panel(`<p class="elfsay wide">Is there anything here that would be better off somewhere else?</p><div class="wide" style="display:grid;gap:15px"><div class="chips">${FC.GOODS.slice(1).map((g, i) => `<button class="chip" style="padding-left:13px" data-g="${i + 1}" aria-pressed="${home.give.includes(i + 1)}">${g}</button>`).join('')}</div>
<button class="chip" style="padding-left:13px;justify-self:start" id="carry" aria-pressed="${!!home.carry}">I’d carry things round for an hour, one Christmas Eve</button><button class="btn two" id="count">Count us in, for ${esc(t)}</button><p class="note" id="said" role="status">Nothing is collected this year, and nobody will come to your door. It only counts what ${esc(t)} could do, as numbers, with no names.</p>
<div class="under"></div><h3>If you’d like to give something tonight</h3><p class="note">These go straight to the charity, on its own page. Nothing comes through here.</p>
<a class="give" href="https://www.crisis.org.uk/crisis-at-christmas/" target="_blank" rel="noopener">${P.icon('alone')}<b>Somewhere warm to sleep</b><span>Crisis at Christmas, for people without a home</span></a><a class="give" href="https://www.kidsout.org.uk/giving-tree-shop/" target="_blank" rel="noopener">${P.icon('gift')}<b>A present for a child in a refuge</b><span>KidsOut’s giving tree shop. You choose the toy</span></a><a class="give" href="https://www.trussell.org.uk/" target="_blank" rel="noopener">${P.icon(9)}<b>Something to eat</b><span>Trussell, whose site also finds the food bank nearest you</span></a>${/^311/.test(home.a) ? '' : '<p class="note">These three are British. Where you are, the best one is the one nearest to you.</p>'}
<button class="btn plain" id="gave">${home.gave ? `There’s a red light in ${esc(t)} for that` : `I’ve given something. Light a red one in ${esc(t)}`}</button></div>`, 'back tall');
    let pick = home.give.slice(), carry = home.carry; on('[data-g]', (b) => { const g = +b.dataset.g; pick = pick.includes(g) ? pick.filter((x) => x !== g) : [...pick, g]; b.setAttribute('aria-pressed', pick.includes(g)); }); $('#carry').onclick = (e) => { carry = carry ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!carry); };
    $('#count').onclick = async () => { const b = $('#count'); b.disabled = true; let n = 0; for (const g of pick) if (!home.give.includes(g)) { await tell(FC.line.give(home.a, g)); home.give.push(g); n++; } if (carry && !home.carry) { await tell(FC.line.carry(home.a)); home.carry = 1; n++; } save(); b.disabled = false; const x = fold.at[home.a] || FC.empty(); $('#said').textContent = n || home.give.length || home.carry ? `Thank you. ${FC.cap(t)} has ${FC.count(x.things, 'thing', 'things')} to pass on, and ${FC.count(x.carry, 'person', 'people')} who would carry.` : 'Touch anything you could spare, first.'; };
    $('#gave').onclick = async (e) => { if (home.gave) return; const b = e.currentTarget; b.disabled = true; await tell(FC.line.light(home.a)); home.gave = 1; save(); b.textContent = `There’s a red light in ${t} for that. Thank you.`; };
  }

  // ── him, live, for a grown-up ──
  const pounds = (p) => '£' + (p % 100 ? (p / 100).toFixed(2) : p / 100), day = (t) => new Date(typeof t === 'string' ? t + 'T12:00:00' : t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), goes = (n) => FC.count(n, 'go', 'goes');
  /** What a ticket is, before anybody pays for one. */
  function ticketView(m) {
    screen(0, home.kids.length ? desk : front); stage('elf', '26dvh'); const n = home.kids[0] ? esc(home.kids[0].n) : 'your child', me = turn;
    panel(`<p class="elfsay wide">He’ll talk to you live, too. Out loud, with nothing written down first.</p><div class="wide" style="display:grid;gap:13px">
<p>That takes a computer that thinks, called Claude, and every answer costs a little. So it’s on a ticket.</p>
<div class="line"><b>${pounds(m.price)}, until ${day(now() + m.days * 864e5)}</b><p class="hint">${m.calls} goes. A go is one answer from him, or me writing his whole part for ${n} from scratch.</p></div>
${m.left === 0 ? '<p class="note" style="color:var(--berry);font-weight:700">The ticket on this phone has had all its goes.</p>' : ''}<button class="btn" id="buy">Get a ticket, ${pounds(m.price)}</button>
<p class="note">You pay by card, on Stripe’s page, and come straight back here. It’s one payment and nothing renews. The ticket is kept on this phone, with no name on it.</p>${m.mine && m.left !== 0 ? '<button class="btn plain" id="seek">I’ve paid. Look for my ticket</button>' : ''}<p class="note" id="said" role="status"></p>
<h3>It’s for grown-ups</h3><p class="note">${FC.cap(n)} still hears only the part you’ve read, and that’s free.</p></div>`, 'back tall');
    $('#buy').onclick = async (e) => { e.currentTarget.disabled = true; try { await m.buy(); } catch (x) { if (turn === me) { $('#buy').disabled = false; $('#said').textContent = 'The card page wouldn’t open. Nothing’s been paid. Try again in a minute.'; } } };
    if ($('#seek')) $('#seek').onclick = () => paid();
  }
  /** Back from the card page: the ticket lands a moment after the money does, so the elf goes on looking. */
  async function paid() {
    screen(0, home.kids.length ? desk : front); stage('elf', '31dvh'); const me = turn; panel('<p class="elfsay wide" role="status">Thank you. I’m just looking for your ticket.</p>', 'back');
    const m = await D.mind(); let got = false; for (let i = 0; m && !got && i < 24 && turn === me; i++) { got = await m.find().catch(() => false); if (!got) await wait(2500); } if (turn !== me) return;
    if (!got) { panel(`<p class="elfsay wide">${m ? 'It hasn’t come through yet. The card people can take a few minutes. It’ll find its way to this phone.' : 'The thinking part isn’t answering just now. Your ticket’s safe, and it’ll be here when it’s back.'}</p><div class="wide" style="display:grid;gap:12px"><button class="btn" id="seek">Look again</button><button class="btn plain" id="no">Not now</button></div>`, 'back'); $('#seek').onclick = paid; $('#no').onclick = home.kids.length ? desk : front; return; }
    panel(`<p class="elfsay wide">Here it is. ${FC.cap(goes(m.left))}, until ${day(m.until)}.</p><div class="wide" style="display:grid;gap:12px"><button class="btn" id="go">Talk to him</button>${home.kids.length ? `<button class="btn plain" id="pen">Have me write it for ${esc(home.kids[0].n)}</button>` : '<button class="btn plain" id="pen">Tell me who’s in your house first</button>'}</div>`, 'back');
    $('#go').onclick = () => liveView(m); $('#pen').onclick = () => (home.kids.length ? read(0) : steps(0));
  }
  async function liveView(m, i = 0) {
    screen(0, home.kids.length ? desk : front); hushIcon(); E.hush.hidden = false; stage('sleigh', '40dvh'); const me = turn, real = home.kids[i], p = real || { v: 1, n: 'Ava', a: home.a || '311311', g: 'Grandad', w: 'a bicycle', hk: 1, k: [4, 3], y: {}, s: 'learned to swim', d: [], l: {}, b: 2, present: 'a football' }, chat = [], n = esc(p.n);
    panel(`${home.kids.length > 1 ? `<div class="chips wide">${home.kids.map((q, j) => `<button class="chip" data-i="${j}" aria-pressed="${j === i}">Be ${esc(q.n)}</button>`).join('')}</div>` : ''}<p class="note wide">For grown-ups. This is Claude, a computer, ${m.kind === 'claude' ? 'on your own plan, ' : ''}playing him with no script. You be ${n}${real ? '' : ', who hopes for a bicycle'}. The elf hasn’t told him what’s in the parcel. See if you can make him guess.</p><div class="wide talked" id="talk" aria-live="polite"></div>
<form class="wide say" id="f"><button type="button" class="btn two" id="mic" hidden>${G.mic}<span>Talk to him</span></button><div style="display:flex;gap:8px"><input type="text" id="q" maxlength="300" autocomplete="off" aria-label="What you say to him" placeholder="Where are you?" style="flex:1"><button class="btn" style="flex:none">Say it</button></div></form>
<div class="wide" style="display:grid;gap:8px">${m.kind === 'ticket' ? `<p class="note"><span id="left">${FC.cap(goes(m.left))} left</span>, until ${day(m.until)}. What you say goes to Claude to be answered, and this page keeps none of it. <button id="keep" style="text-decoration:underline;padding:6px 0">Copy this ticket for another phone</button></p>` : ''}<p class="note" id="where" hidden></p></div>`, 'night tall');
    on('[data-i]', (b) => liveView(m, +b.dataset.i)); const box = $('#talk'), field = $('#q'), mic = $('#mic'), put = (cls, t) => { const e = document.createElement('p'); e.className = cls; e.textContent = t; box.append(e); e.scrollIntoView({ block: 'nearest' }); return e; }, him = (t) => put('his', t);
    const aloud = (t) => { E.stage.classList.add('talk'); const done = () => { if (turn === me) E.stage.classList.remove('talk'); }; D.voice.speak(t).then(done, done); setTimeout(done, 1500 + t.length * 95); };
    const first = FC.lines(p).hello; him(first); chat.push({ t: first }); aloud(first);
    if ($('#keep')) $('#keep').onclick = async (e) => { const b = e.currentTarget, url = `${location.origin}${location.pathname}#t${m.mine}`; try { await navigator.clipboard.writeText(url); b.textContent = 'Copied. Open it on the other phone'; } catch (x) { b.textContent = url; } };
    async function send(said) {
      const t = FC.tidy(said, 300); if (!t || field.disabled) return; field.value = ''; field.disabled = mic.disabled = true; D.voice.hush(); put('me', t); chat.push({ me: true, t }); const e = him('…'); E.stage.classList.add('talk');
      try {
        let r = await m.say(p, chat); if (turn !== me) return; if (FC.gives(p, r.t, p.present).length) r = { t: 'I couldn’t say. The elf wouldn’t tell me, and I did ask.', care: r.care };
        e.textContent = r.t; chat.push({ t: r.t }); aloud(r.t); if (r.care) put('stop', `He’s stopped being funny, because that sounded serious.${/^311/.test(p.a) ? ' Children in the UK can ring Childline free, any time, on 0800 1111.' : ''}`);
      } catch (x) { if (turn !== me) return; E.stage.classList.remove('talk'); chat.pop(); if (m.kind === 'ticket' && x.status === 402) return ticketView(m); e.textContent = x && (x.code === 'rate_limited' || x.status === 429) ? 'Hold on. The reindeer need a minute.' : 'The wind took that. Say it again?'; field.value = t; }
      const l = $('#left'); if (l) l.textContent = FC.cap(goes(m.left)) + ' left'; field.disabled = mic.disabled = false; e.scrollIntoView({ block: 'nearest' });
    }
    $('#f').onsubmit = (ev) => { ev.preventDefault(); D.voice.wake(); send(field.value); };
    const ear = await D.ear(); if (!ear || turn !== me) return; let hearing = false; mic.hidden = false; $('#where').hidden = false; $('#where').textContent = ear.where; const label = (t, h) => { hearing = h; mic.classList.toggle('hear', h); $('span', mic).textContent = t; mic.setAttribute('aria-pressed', String(h)); };
    mic.onclick = async () => {
      if (hearing) { label('Talk to him', false); const t = await ear.stop(); if (turn === me) send(t || field.value); return; }
      D.voice.wake(); D.voice.hush(); E.stage.classList.remove('talk'); field.value = ''; label('That’s it', true); const go = ear.start((t) => { if (turn !== me) return ear.stop(); if (hearing) field.value = t; });
      try { await go; } catch (x) { if (turn !== me) return; label('Talk to him', false); $('#where').textContent = 'The microphone isn’t allowed here, so type to him instead.'; if (!/dismissed/.test(x && x.code)) mic.hidden = true; }
    };
  }

  // ── how it works ──
  function how() {
    screen(0, front); stage('elf', '24dvh');
    panel(`<div class="wide" style="display:grid;gap:13px"><h2>How it works</h2><h3>You’re the elf</h3><p>Every house has an elf, and the grown-ups there tell it what’s going on. It writes what Father Christmas will say to your child. You read every line, and you can change any of them.</p>
<h3>Then they talk to him</h3><p>He knows their name, their town and something good about them. If they ask where he is, he tells them the place he’s really over at that moment, going round with midnight. If what’s coming isn’t what they asked for, he doesn’t argue and he doesn’t promise. He makes them curious about the real thing.</p>
<h3>He can’t give it away</h3><p>The elf never tells him what the present is, only what it’s good for. And it checks every line for words that would.</p><h3>What goes where</h3><p>What you say to the elf stays on this phone. If you send his part to somebody, it travels inside the link, and no server is sent it. The only thing that’s shared is what you choose to put on his round: a town, and some numbers.</p>
<h3>No AI talks to your child</h3><p>He’s a paper puppet. He says what was written beforehand and read by you, in ${D.artifact ? 'one of Claude’s voices. Your own Claude can help the elf write it, and there’s a live version of him for grown-ups to try.' : 'your phone’s own voice.'}<span id="alive"></span></p><h3>Next Christmas Eve</h3><p>The other half is a town that carries: things one house has finished with, taken by neighbours to another that would love them. It’s a plan, not a promise, and this year it only counts who’d like to.</p>
<button class="btn two" id="t">See a town do it</button><p class="note">An idea of David Pinto’s, for Christmas Eve ${D.year}, made with keel (Claude). The map of places is the beach’s own. Coastlines from Natural Earth. The globe is drawn with d3-geo. Lettering: Londrina Solid and Andika.</p></div>`, 'back tall'); $('#t').onclick = townView; if (!D.artifact) D.mind().then((m) => { const e = $('#alive'); if (e && m && m.price) e.textContent = ` There’s a live version of him for grown-ups, on a ${pounds(m.price)} ticket, because every answer costs a little.`; });
  }

  // ── opening the page ──
  async function open() {
    const h = location.hash.slice(1), back = new URLSearchParams(location.search).get('ticket') === 'paid', brought = h[0] === 't' && D.bring(h.slice(1)); let p = null; if (back || brought) { try { history.replaceState(null, '', location.pathname); } catch (e) { /* it stays in the address */ } fetchRound().catch(() => {}); return paid(); } if (/^[zj][A-Za-z0-9_-]{20,}$/.test(h)) { p = await FC.unpack(h); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* it stays in the address, and does no harm */ } if (p) { try { sessionStorage.setItem('fc:part', h); } catch (e) { /* lost on a reload */ } } }
    if (!p) { try { const s = sessionStorage.getItem('fc:part'); if (s) p = await FC.unpack(s); } catch (e) { /* none kept */ } }
    if (p) { const leave = () => { try { sessionStorage.removeItem('fc:part'); } catch (e) { /* none kept */ } front(); }; screen(0, null); stage('sign', '60dvh', { line: `love from ${p.n}`, key: 'l' + p.n }); panel(`<div class="wide" style="display:grid;gap:12px;margin:auto"><p style="font-size:19px">This is for ${esc(p.n)}, from ${esc(p.g || 'somebody who knows them')}. Sit down together, and turn the sound up.</p><button class="card go" id="go">We’re both here</button><button class="card dim" id="no" style="justify-content:center">Not now</button></div>`); $('#go').onclick = () => child(p, leave); $('#no').onclick = leave; } else front();
    fetchRound().catch(() => {});
  }
  window.addEventListener('hashchange', () => { if (/^#[zjt][A-Za-z0-9_-]{20,}$/.test(location.hash)) open(); });
  open();
  if (test.has('t')) window.__fc = { child, steps, read, desk, roundView, townView, helpView, how, home, get globe() { return globe; }, get town() { return town; }, front, after, liveView, ticketView, paid };
})();
