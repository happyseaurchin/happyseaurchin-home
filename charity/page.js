/* page.js: the charity page. Give, and pass it on.
 *
 * WHO SENT YOU. The address says it: /charity/ana opens on Ana, and ?by=2 says it came on from her through two people who gave no name.
 * Ana's own block, charity:ana on the beach, says who she had it from, back to David (line.js). The page shows that one line of people and
 * nothing else: no counts, and nobody's other friends.
 *
 * WHERE THE MONEY GOES is one of three, for each charity, at function:charity 1 on the beach:
 *   straight   to the charity, on JustGiving. It never passes through David. This is what stands when nothing says otherwise.
 *   ticket     to David, by the beach's own ticket (charity-<id>), written in the open count and handed on. Shut until the beach's ticket
 *              law sells charity-<id>, which waits on Stripe's yes to raising money for charity.
 *   theirs     to the charity, by a ticket of its own, once somebody there has said yes and put their name to it.
 *
 * NAMES. A person's link is founded by their own browser, straight onto the beach, under a passphrase only they have. The passphrase is
 * kept on their device wrapped in a key the browser won't hand out (the beach's seal.js), or not at all.
 *
 * window.CHARITY_PREVIEW, when it's there, stands in for the beach and nothing leaves the page. */
(() => {
  'use strict';
  const SITE = 'https://happyseaurchin.com', BEACH = 'https://beach.happyseaurchin.com', WIRE = BEACH + '/.well-known/pscale-beach', MACHINE = 'https://genus-tickets-production.up.railway.app/share/ticket';
  const P = window.CHARITY_PREVIEW || null, $ = (id) => document.getElementById(id), esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const still = matchMedia('(prefers-reduced-motion: reduce)'), q = new URLSearchParams(P ? '' : location.search), store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], many = (n) => NUM[n] || String(n), money = (p) => '£' + (p % 100 ? (p / 100).toFixed(2) : (p / 100).toLocaleString('en-GB')), coins = (p) => (p < 100 ? p + 'p' : money(p)), full = (p) => '£' + (p / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 });
  const day = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), up = (s) => s[0].toUpperCase() + s.slice(1);
  const DAVID = { handle: 'happyseaurchin', name: 'David Pinto', short: 'David', photo: (P ? '' : '/') + 'charity/david.jpg' };

  /** Whoever this device is: the name put to a link here, or David, where the site already signs as him (render:who, as theme.js reads it).
   *  Nothing hangs on it but the link he sends, which then comes straight from him and not by way of somebody. */
  const whoIs = () => { if (P) return null; let w = ''; try { w = localStorage.getItem('render:who') || localStorage.getItem('venture:who') || ''; } catch (e) {} return store('charity:me') || (w.replace(/[^a-z0-9_-]/gi, '').toLowerCase() === DAVID.handle ? { ...DAVID, for: '', words: '', root: true } : null); };

  // ── the state ──
  const byId = (id) => CHARITIES.find((c) => c.id === id);
  let C = byId(q.get('for')) || CHARITIES[0], came = [DAVID], me = whoIs(), pence = 0, chain = null, gave = null, time = (P && P.season) || seasonOf(new Date()).key, law = {}, count = null, pic = '';
  const modeOf = (c) => (law[c.id] && law[c.id].how) || 'straight', givesOf = (c) => c.gives[time] || c.gives[0], last = () => came[came.length - 1], nearest = () => (last().n ? came[came.length - 2] : last()), own = () => !!me && nearest().handle === me.handle && !last().n;

  // ── the beach ──
  const { strings, line, block: blockOf, hiddenIn } = CharityLine;
  const wire = P ? P.wire : {
    async read(block) { const r = await fetch(`${WIRE}?block=${encodeURIComponent(block)}`, { cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) throw new Error('the beach said ' + r.status); return r.json(); },
    async send(method, body) { const r = await fetch(WIRE + (method === 'DELETE' ? '?block=' + encodeURIComponent(body.block) : ''), { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), o = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, code: o.code || '', error: o.error || '' }; }
  };
  const slugOf = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
  /** Who has said yes, and which charities the beach's own tickets are open for. */
  function lawOf(b) {
    if (!b) return {}; const out = {}, d = (n) => [...strings(b[n] || {})];
    for (const s of d('1')) { const m = /^([a-z0-9-]+):\s*(straight|ticket|theirs)\b/.exec(s); if (m && byId(m[1])) out[m[1]] = { how: m[2] }; }
    for (const s of d('2')) { const m = /^([a-z0-9-]+):\s*([^·]+?)(?:\s*·\s*target £([\d,]+))?(?:\s*·\s*pay at (https:\/\/\S+))?(?:\s*·\s*raised £([\d,.]+))?$/.exec(s); if (m && out[m[1]]) Object.assign(out[m[1]], { who: m[2], target: m[3] ? +m[3].replace(/,/g, '') * 100 : 0, pay: m[4] || '', raised: m[5] ? Math.round(+m[5].replace(/,/g, '') * 100) : 0 }); }
    for (const k of Object.keys(out)) if (out[k].how === 'theirs' && !(out[k].who && out[k].pay)) out[k].how = 'straight';   // nobody named, or nowhere to pay: it isn't theirs yet
    return out;
  }
  /** The open count: every ticket paid to David for a charity, and every time he handed money on. */
  async function countOf() {
    const inn = [], out = [], gone = [], sum = (s) => Math.round(parseFloat(s.replace(/,/g, '')) * 100);
    for (const s of strings(await wire.read('ledger:shore-tickets').catch(() => null))) { const m = /^IN — (−)?£([\d,.]+)\b.*· for charity-([a-z0-9-]+)/.exec(s), b = /beach £([\d,.]+)/.exec(s); if (m) { const p = sum(m[2]); (m[1] ? gone : inn).push({ p: p - CARD.ticket(p) - (b ? sum(b[1]) : 0), paid: p, for: m[3] }); } }
    // a ticket given back stands again with a minus sum: it was never the charity's, so neither line is counted
    for (const g of gone) { const i = inn.findIndex((x) => x.for === g.for && x.paid === g.paid); if (i >= 0) inn.splice(i, 1); }
    for (const s of strings(await wire.read('ledger:charity').catch(() => null))) { const m = /^HANDED — £([\d,.]+) · to ([a-z0-9-]+) · taken by ([^·]+?) · ([^·]+)/.exec(s); if (m) out.push({ p: sum(m[1]), for: m[2], who: m[3], when: m[4].trim() }); }
    return { in: inn, out };
  }

  // ── drawing it ──
  const face = (p) => (p && p.photo ? `<span class="face"><img src="${esc(p.photo)}" alt="" width="62" height="62"></span>` : `<span class="face" aria-hidden="true">${esc(p && p.name ? [...p.name][0].toUpperCase() : '·')}</span>`);
  /** Their own words, beside the charity they wrote them for. */
  const says = (p, any) => (p && p.words && (any || !p.for || p.for === C.id) ? `<q>${esc(p.words)}</q>` : '');
  function tabs() {
    $('tabs').innerHTML = CHARITIES.map((c) => `<button type="button" role="tab" id="tab-${c.id}" data-c="${c.id}" aria-controls="page" aria-selected="${c === C}" tabindex="${c === C ? 0 : -1}" style="background:var(--g);color:var(--i)">${c.tab}</button>`).join('');
  }
  function strip() { return { left: me ? 'from ' + me.name.split(' ')[0] : 'from you', mid: pence ? money(pence) : '£', right: day(new Date()) }; }
  let flatly = false;
  function hang() {
    const names = came.map((p) => (p.n ? (p.n === 1 ? 'somebody' : `${p.n} people`) : p.short || p.name)).reverse(), s = SEASONS[time], drawn = { people: own() ? names.slice(1) : names, charity: C.link, strip: strip(), colours: s.colours, bits: s.bits };
    if (chain) chain.set(drawn); else if (flatly) $('chain').innerHTML = paperRings(drawn, !!gave); else return;
    $('chain').setAttribute('aria-label', `A paper chain hung across the page: ${names.slice().reverse().join(', then ')}, then ${gave ? 'you' : 'a strip of paper still open, which is yours'}, then ${C.the}.`);
  }
  function hero() {
    const p = nearest(), by = last().n;
    $('by-face').outerHTML = face(p).replace('class="face"', 'class="face" id="by-face"');
    $('by').innerHTML = own() ? `This is your own link, <b>${esc(me.name)}</b>. Whoever you send it to sees you here, raising money for ${C.mid}.` : `<b>${esc(p.name)}</b> is raising money for ${C.mid}${by ? `, and this came to you by way of ${by === 1 ? 'somebody else' : many(by) + ' other people'}` : ''}.${says(p)}`;
    const [h, s] = C.seasons[time] || C.seasons[1];
    if (gave) { $('head').textContent = 'Thank you. The chain runs through you now.'; $('season').innerHTML = `${gave.p ? `Your ${money(gave.p)} is for ${C.the}. ` : ''}${gave.how === 'ticket' ? 'It’s written in the open count below, and I answer for it from here.' : 'JustGiving will email you a receipt.'} Now pass it on. One person you know is plenty.`; } else { $('head').textContent = h; $('season').textContent = s; }
  }
  function amounts() {
    const g = givesOf(C); if (!g.some(([n]) => n * 100 === pence)) { if (!$('other') || !$('other').value) pence = g[0][0] * 100; }
    const mine = $('other') ? $('other').value : '', set = mine ? -1 : g.findIndex(([n]) => n * 100 === pence);
    $('strips').innerHTML = `<legend>What would you like to give?</legend>` + g.map(([n, t, w], i) => `<label class="strip${i === set ? ' on' : ''}"><input type="radio" name="give" id="give-${i}" value="${n * 100}"${i === set ? ' checked' : ''}>${thing(t)}<span><b>£${n}</b>${w}</span>${TICK}</label>`).join('')
      + `<label class="strip any${mine ? ' on' : ''}"><b aria-hidden="true">£</b><input type="number" id="other" name="other" inputmode="decimal" min="2" max="10000" step="0.01" placeholder="Another amount" aria-label="Another amount, in pounds" value="${esc(mine)}">${TICK}</label>`;
  }
  const TICK = '<svg class="tick" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 8L27 7"/></svg>';
  /** Which gifts go where, to the penny: what gets there, what the card costs, and what Gift Aid would add. */
  function where() {
    if (thanks) return; const how = modeOf(C), ok = pence >= 200, t = law[C.id] || {}, fee = how === 'theirs' ? 0 : CARD[how](pence), gets = pence - fee, aid = CARD.giftAid(pence), all = pence + (how === 'straight' ? aid : 0);
    $('go').textContent = ok ? `Give ${money(pence)}` : 'Give'; $('hand-go').textContent = ok ? `Give ${money(pence)}` : 'Give'; $('go').href = payAt();
    const bar = ok && how !== 'theirs' ? `<div class="split" role="img" aria-label="${money(gets)} reaches ${C.the}, ${coins(fee)} is the card fee${how === 'straight' ? `, and Gift Aid would add ${money(aid)}` : ''}."><i style="flex:${gets / all}"><span>about <b>${full(gets)}</b> gets there</span></i><i class="fee" style="flex:${fee / all}"></i>${how === 'straight' ? `<i class="aid" style="flex:${aid / all}"><b>+${coins(aid)}</b></i>` : ''}</div>` : '';
    const small = `<p class="sm">${how === 'theirs' ? '' : `This is David Pinto’s own page, in aid of ${C.full}. They haven’t asked for it and aren’t responsible for it. `}The amounts are their own examples, and what you give goes where it’s needed most.</p>`;
    $('where').innerHTML = bar + (how === 'straight' ? `<p>You pay on JustGiving and it goes straight to ${C.the}, never through me.${ok ? ` The card fee is about ${coins(fee)}.` : ''} If you pay UK tax, say yes to Gift Aid there${ok ? ` and they get about ${money(aid)} more` : ''}. JustGiving may ask you for a tip as well, and you can say no.</p>`
      : how === 'ticket' ? `<p>Your ticket is paid to me, David Pinto, by card. The card fee is about ${coins(fee)} and the beach takes nothing. I hand the rest on to ${C.the}, and both steps are written in the <a href="#who">open count</a>.</p><p>Gift Aid can’t be added this way. If you pay UK tax, <a href="${esc(straightAt())}">give straight to them on JustGiving</a> and they get about ${money(aid)} more.</p>`
      : `<p>This ticket is ${C.the}’s own. You pay them, and ${esc(t.who)} answers for it.</p>`) + small;
  }
  const backTo = (extra) => { const u = new URL(linkOf(true)); u.searchParams.set('for', C.id); return u.href + '&' + extra; };
  const refOf = () => { let h = 5381; for (const c of nearest().handle || 'x') h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'hsu' + h.toString(36).slice(-5).padStart(5, '0'); };
  const straightAt = () => `${C.pay}?${pence >= 200 ? `donationValue=${(pence / 100).toFixed(2).replace(/\.00$/, '')}&` : ''}currency=GBP&reference=${refOf()}${P ? '' : '&exitUrl=' + encodeURIComponent(backTo('gave=JUSTGIVING-DONATION-ID'))}`;
  const payAt = () => { const how = modeOf(C); return how === 'theirs' ? law[C.id].pay : how === 'ticket' ? '#who' : straightAt(); };
  function does() {
    $('does-h').textContent = `What ${C.the} does`;
    $('facts').innerHTML = C.does.map(([n, w]) => `<li><b>${n.replace(/ (million|billion)$/, '<i> $1</i>')}</b>${w}</li>`).join('');
    $('does-x').innerHTML = `They’re the charity’s own numbers, and where each one comes from is at the foot of the page. You can <a href="${C.register}">look ${C.the} up on the register of charities</a> too.${C.also ? `<span style="display:block;margin-top:12px">${C.also[0]} <a href="${C.also[1]}">${C.also[2]}</a></span>` : ''}`;
    $('yours-h').textContent = modeOf(C) === 'theirs' ? `${up(C.the)} has taken this on.` : `If you work for ${C.the}, this should be yours.`;
    $('take').href = `mailto:happyseaurchin@gmail.com?subject=${encodeURIComponent(`The charity page for ${C.the}`)}&body=${encodeURIComponent(`Hello David,\n\nI work for ${C.the}, and I’d like to talk about taking the page on.\n\n`)}`;
    $('from').innerHTML = [...C.from, ['What the card costs, and Gift Aid', 'https://www.justgiving.com/about/pricing', 'JustGiving’s own prices']].map(([w, u, s]) => `<li>${w}: <a href="${u}">${s}</a></li>`).join('');
    $('straight').innerHTML = CHARITIES.map((c) => `<li><a href="${c.site}">${up(c.the)}</a></li>`).join('');
    const at = seasonOf(new Date()), names = Object.values(SEASONS).map((s) => s.name), ks = [1, 2, 3, 4, 43], next = SEASONS[ks[(ks.indexOf(+time) + 1) % 5]].name;
    $('clock').textContent = `The beach has its own clock, and this page reads it. A season is pscale 5 on that clock and a month is pscale 4. This is season ${at.season} of ${new Date().getFullYear()}, month ${at.month}, so you’re reading the words for ${SEASONS[time].name}. After that come the ones for ${next}. The colours of the chain, what falls past it and the street change with them.`;
  }
  // ── the line of people, from David to you ──
  function people() {
    const s = SEASONS[time].colours, how = modeOf(C), t = law[C.id] || {}, rows = [], paper = (i) => s[(i * 2) % s.length], small = (i) => s[(i * 2 + 1) % s.length];
    const row = (cls, ring, b, w, i) => rows.push(`<li class="${cls}" style="--p:${paper(i)};--q:${small(i)}"><span class="ring">${ring}</span><div><b>${b}</b>${w}</div></li>`);
    came.forEach((p, i) => { if (i && own() && i === came.length - 1) return; if (p.n) row('', '<span class="face" aria-hidden="true">·</span>', p.n === 1 ? 'Somebody' : `${up(many(p.n))} people`, `<span>${p.n === 1 ? 'passed it on, without a name' : 'passed it on, without their names'}</span>`, i); else row(i === 0 && how === 'theirs' ? 'past' : '', face(p), (i === 0 && me && me.root && own() ? 'You, ' : '') + esc(p.name), i === 0 ? `<span>${how === 'theirs' ? 'started this, and answered for it until they said yes' : how === 'ticket' ? 'started this, holds the money and answers for it' : 'started this, and answers for it'}</span>` : says(p) || '<span>passed it on</span>', i); });
    const k = came.length; if (!(me && me.root && own())) row('you', me ? face(me) : `<span class="face" aria-hidden="true">you</span>`, me ? `You, ${esc(me.name)}` : 'You', `<span>${gave ? 'gave, and can pass it on' : 'can give, or pass it on, or both'}</span>`, k);
    how === 'theirs' ? row('', `<span class="face" aria-hidden="true">✓</span>`, esc(t.who), `<span>said yes for ${C.the}, takes the money and answers for it</span>`, k + 1) : row('open', '', up(C.the), `<span>Nobody there has said yes yet. Whoever does takes this place, and from then on the money is theirs to answer for.</span>`, k + 1);
    $('links').innerHTML = rows.join('');
  }
  /** What has come through David's hands for this charity, ticket by ticket: held until somebody there has taken it. Oldest first. */
  function counted() {
    const n = count || { in: [], out: [] }, sum = (l) => l.reduce((a, t) => a + t.p, 0), of = (l) => l.filter((x) => x.for === C.id), mine = of(n.in), gone = of(n.out), s = SEASONS[time].colours, how = modeOf(C), t = law[C.id] || {}, held = [], sent = [];
    let left = sum(gone); for (const x of mine) { if (left >= x.p) { left -= x.p; sent.push(x); } else held.push(x); }
    const pile = (l, cls) => (l.length ? `<ol class="pile ${cls}">${l.map((x, i) => `<li style="--p:${s[i % s.length]};--w:${Math.round(38 + Math.sqrt(x.p) * 0.62)}px">${coins(x.p)}</li>`).join('')}</ol>` : '');
    $('word-2').textContent = how === 'theirs' ? `I started this as a person, in my own name, and answered for it until somebody there said yes. ${t.who} has. I’m history.` : `I’m doing this as a person, in my own name. ${how === 'ticket' ? 'The money comes to me on its way to the charity. Every pound' : 'If any of the money comes to me on its way to a charity, every pound'} is written down here, in the open, and I answer for it until somebody at that charity has taken it and put their own name to it. Then I’m history.`;
    if (how === 'theirs') { $('counts').innerHTML = `<div><dt>Raised so far</dt><dd>${money(t.raised)}</dd></div><div><dt>Their target</dt><dd>${money(t.target)}</dd></div><div><dt>Who answers for it</dt><dd>${esc(t.who)}</dd></div>`; $('counts-p').innerHTML = `${t.target ? `<span class="bar"><i style="width:${Math.min(100, 100 * t.raised / t.target)}%"></i></span>` : ''}The money goes into their own account, and the count is theirs.`; return; }
    $('counts').innerHTML = `<div><dt>With me now</dt><dd>${full(sum(mine) - sum(gone))}</dd>${pile(held, 'held')}</div><div><dt>Handed over</dt><dd>${full(sum(gone))}</dd>${pile(sent, 'sent')}</div><div><dt>Who took it</dt><dd>${gone.length ? gone.map((x) => `${esc(x.who)}<small>${full(x.p)}, ${esc(x.when)}</small>`).join('') : 'Nobody yet'}</dd></div>`;
    $('counts-p').textContent = n.in.length ? `Each strip is one ticket for ${C.the}, after the card fee. It moves across when somebody there has the money and has signed for it. Across all five charities there’s ${full(sum(n.in) - sum(n.out))} with me now.` : how === 'ticket' ? 'Nobody has bought a ticket yet. The first will show here as a strip of paper.' : 'Every gift goes straight to the charity for now, so there’s nothing in my hands to count.';
  }
  // ── passing it on ──
  function linkOf(bare) {
    if (me && !bare) return `${SITE}/charity/${me.handle}${me.for === C.id ? '' : '?for=' + C.id}`;
    const p = nearest(), by = (last().n || 0) + (bare ? 0 : 1), u = new URL(`${SITE}/charity/${p.handle}`); if (by) u.searchParams.set('by', by); if (!bare && C.id !== (p.for || CHARITIES[0].id)) u.searchParams.set('for', C.id); return u.href;
  }
  const saying = () => `I’m raising money for ${C.mid}. Give what you like, or just pass it on.`;
  function pass() {
    $('mine').innerHTML = `${esc(saying())} <span>${esc(linkOf().replace('https://', '')).replace(/\/|\?|&amp;/g, '<wbr>$&')}</span>`;
    $('pass-p').textContent = me && me.root ? 'Whoever opens it sees that it came straight from you.' : me ? 'Whoever opens your link sees you first, then the people before you, one by one, back to me.' : 'Whoever opens your link sees who it came from, one by one, back to me. If you don’t give a name you’re just “somebody”, and that’s fine.';
    $('name-f').hidden = !!me && !editing && !other; const m = $('made'); m.hidden = !$('name-f').hidden;
    if (me && me.root) m.innerHTML = `<h3>You’re where it starts</h3><div class="as">${face(me)}<div><b>${esc(me.name)}</b> is raising money for ${C.mid}.</div></div><p class="sm">This device knows you, so what you send from here comes straight from you.</p><button type="button" class="btn line" id="as-other">Make a link under another name</button>`;
    else if (me) m.innerHTML = `<h3>You’re in the chain</h3><div class="as">${face(me)}<div><b>${esc(me.name)}</b> is raising money for ${(byId(me.for) || C).mid}.${says(me, true)}</div></div><p class="sm">Your link: <b>happyseaurchin.com/charity/${esc(me.handle)}</b></p><button type="button" class="btn" id="edit">Change it</button><button type="button" class="btn line" id="drop">Take it down</button><p class="told" id="told-2" role="status" aria-live="polite"></p>`;
  }
  let editing = false, tapped = 0, thanks = false, other = false;
  function all() {
    document.body.dataset.c = C.id; $('page').setAttribute('aria-labelledby', 'tab-' + C.id); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--g').trim();
    document.querySelectorAll('#tabs button').forEach((b) => { const on = b.dataset.c === C.id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    if (!$('town').firstChild || $('town').dataset.t !== String(time)) { $('town').innerHTML = town(time); $('town').dataset.t = time; }
    hero(); if (!$('strips').contains(document.activeElement)) amounts(); where(); does(); people(); counted(); pass(); hang();
  }
  function toast(s) { const t = $('toast'); t.textContent = s; t.classList.add('up'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('up'), 2800); }
  async function copy(s, said) { try { await navigator.clipboard.writeText(s); toast(said); } catch (e) { const r = document.createRange(); r.selectNodeContents($('mine')); const g = getSelection(); g.removeAllRanges(); g.addRange(r); toast('Press and hold the words to copy them.'); } }

  // ── giving ──
  function choose(c, by) { if (!c || c === C) return; C = c; if ($('other')) $('other').value = ''; pence = 0; if (gave) afresh(); all(); const b = $('tab-' + c.id); if (by) b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still.matches ? 'auto' : 'smooth' }); if (!P) { const u = new URL(location.href); u.searchParams.set('for', C.id); history.replaceState(null, '', u); } }
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(byId(b.dataset.c)); });
  $('tabs').addEventListener('keydown', (e) => { const i = CHARITIES.indexOf(C), n = CHARITIES.length, to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); choose(CHARITIES[(to + n) % n], true); } });
  $('strips').addEventListener('change', (e) => { if (e.target.name === 'give') { $('other').value = ''; pence = +e.target.value; mark(); } });
  $('strips').addEventListener('input', (e) => { if (e.target.id === 'other') { const v = parseFloat(e.target.value); pence = v > 0 ? Math.min(1000000, Math.round(v * 100)) : 0; document.querySelectorAll('#strips [name=give]').forEach((r) => { r.checked = false; }); if (!e.target.value) { $('give-0').checked = true; pence = +$('give-0').value; } mark(); } });
  function mark() { document.querySelectorAll('#strips .strip').forEach((l) => { const i = l.querySelector('input'); l.classList.toggle('on', i.type === 'radio' ? i.checked : !!i.value); }); where(); if (chain && chain.closed && !gave) chain.open(); hang(); }
  $('go').addEventListener('click', (e) => {
    if (pence < 200) { e.preventDefault(); toast('Give £2 or more, please.'); $('other').focus(); return; }
    const how = modeOf(C); if (!P) store('charity:gave', { id: C.id, p: pence, how, at: Date.now() });
    if (how === 'ticket') { e.preventDefault(); shut().then(() => (P ? thank({ id: C.id, p: pence, how }) : ticket())); return; }
    if (P || e.metaKey || e.ctrlKey || e.shiftKey) { shut(); return; }                       // it opens beside this page
    e.preventDefault(); const to = $('go').href; Promise.race([shut(), new Promise((r) => setTimeout(r, 1500))]).then(() => { location.href = to; });
  });
  const shut = () => { if (!chain) return Promise.resolve(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); return chain.close(); };
  /** The beach's own ticket: a card page at the machine, paid to David, and back here. The holder is a word of this browser's, never a name. */
  function ticket() {
    let who = store('charity:holder'); if (!who) { who = 'giver-' + [...crypto.getRandomValues(new Uint8Array(10))].map((b) => b.toString(16).padStart(2, '0')).join(''); store('charity:holder', who); }
    const f = document.createElement('form'); f.method = 'post'; f.action = MACHINE; for (const [n, v] of Object.entries({ buyer_agent_id: who, for: 'charity-' + C.id, from: who, amount: pence, back: backTo('ticket=paid') })) { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.append(i); } document.body.append(f); f.submit();
  }
  const afresh = () => { gave = null; thanks = false; $('strips').hidden = $('where').hidden = $('hand-go').hidden = false; if (chain) chain.open(); };
  function thank(g) { gave = g; if (g.p) pence = g.p; if (chain) chain.close(true); hero(); people(); hang(); $('strips').hidden = $('where').hidden = $('hand-go').hidden = true; $('go').textContent = 'Pass it on'; $('go').href = '#pass'; thanks = true; }
  $('go').addEventListener('click', (e) => { if (thanks) { e.stopImmediatePropagation(); } }, true);
  addEventListener('pageshow', (e) => { if (e.persisted && !gave && chain) chain.open(); });

  // ── the message ──
  const shares = !P && !!navigator.share; if (!shares) { $('send').textContent = 'Copy the message'; $('copy').textContent = 'Copy just the link'; }
  $('send').addEventListener('click', () => { if (shares) navigator.share({ text: saying(), url: linkOf() }).catch(() => {}); else copy(`${saying()} ${linkOf()}`, 'Copied. Now send it to somebody you know.'); });
  $('copy').addEventListener('click', () => copy(linkOf(), 'The link’s copied.'));

  // ── a name in the chain ──
  const WORDS = 'acorn amber anchor apple apron arrow attic autumn bacon badge badger baker bamboo banjo barley basil basket beach beacon beaver beetle bell berry birch biscuit blanket blossom bonnet bottle bracken bramble brass bread breeze brick bridge brook broom bubble bucket butter button cabin cactus camel canal candle canoe canvas caramel carpet carrot castle cedar cellar chalk cherry chimney cider cinder circle clay clock clover cobble cocoa comet compass copper coral corner cotton cradle crane crayon cricket crumb crystal cuckoo cup curtain custard daisy dapple dolphin donkey drum duck dune eagle easel echo elbow elder ember engine falcon feather fern ferry fiddle fig finch flannel flint flute forest fossil fox fudge garden garlic gate gentle ginger glacier glove goose gorse grape gravel guitar hammer harbour harvest hazel heather hedge heron hill hinge holly honey hood island ivory ivy jacket jam jasmine jelly jetty jigsaw juniper kettle kipper kite kitten ladder lagoon lamp lantern lark laurel lemon lentil lilac lily linen lizard lobster locket lupin magnet magpie mallet mango maple marble marsh meadow melon mill mint mirror mitten moat moon moss moth mountain muffin mustard napkin needle nettle nutmeg oak oat ocean olive onion orange orchard otter oven owl oyster paddle paint pancake panda paper parcel parrot parsley pastry path peach pear pebble pencil penguin pepper piano pickle pigeon pillow pine planet plum pocket poem pond poppy porridge potato pottery puddle puffin pumpkin purple quill quilt rabbit radish rain raven ribbon river robin rocket roof rose rowan rudder saddle saffron sail salad salmon sand saucer scarf seal seaweed shadow shed shell silver skate skylark sleigh slipper snail snow sock soup sparrow spindle spoon spring squash stable star stone stove straw stream sugar summer sunny swallow swan syrup table tapestry teacup thimble thistle thrush thunder tiger timber toast toffee tomato torch towel tram treacle tulip tunnel turnip turtle twig umbrella valley vanilla velvet violet violin waffle wagon walnut walrus water wheat whistle willow window winter wool wren yarn yellow yoghurt zebra zinnia'.split(' ');
  /** Two words and three digits, run together: easy to write down, with no noughts or ones to take for letters,
   *  and no letter doubled where the words meet. */
  const phrase = () => { const n = (m) => crypto.getRandomValues(new Uint32Array(1))[0] % m; for (;;) { const a = WORDS[n(WORDS.length)], b = WORDS[n(WORDS.length)]; if (a.length > 3 && b.length > 3 && !a.endsWith(b[0])) return a + b + [2, 2, 2].map((d) => d + n(8)).join(''); } };
  /** Gaps and capitals never count, so nobody has to remember whether there were any. */
  const plain = (s) => s.replace(/\s+/g, '').toLowerCase();
  $('key').value = phrase();
  const tell = (s) => { $('told').textContent = s; };
  /** A photo, cut square and made small here in the browser: nothing bigger ever leaves the phone. */
  async function shrink(file) {
    const url = URL.createObjectURL(file), img = new Image(); try { await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; }); } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
    const n = 176, k = document.createElement('canvas'), s = Math.min(img.naturalWidth, img.naturalHeight), x = k.getContext('2d'); k.width = k.height = n; x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.imageSmoothingQuality = 'high'; x.drawImage(img, (img.naturalWidth - s) / 2, Math.max(0, (img.naturalHeight - s) * 0.32), s, s, 0, 0, n, n);
    for (let j = 0.86; j > 0.3; j -= 0.08) { const d = k.toDataURL('image/jpeg', j); if (d.length <= 14000) return d; } throw new Error('too big');
  }
  const showPic = () => { $('pic').classList.toggle('has', !!pic); $('pic-face').innerHTML = pic ? `<img src="${pic}" alt="">` : '+'; $('pic-t').textContent = pic ? 'Choose another photo' : 'Add a photo of you'; };
  $('photo').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { pic = await shrink(f); showPic(); tell(''); } catch (x) { tell('That photo won’t open here. Try another one.'); } });
  const seal = () => new Promise((ok) => { if (window.beachSeal) return ok(window.beachSeal); const s = document.createElement('script'); s.src = BEACH + '/button/seal.js'; s.onload = () => ok(window.beachSeal || null); s.onerror = () => ok(null); document.head.append(s); });
  const keyAt = (h) => 'beach-key:charity:' + h;
  async function keepKey(h, k) { if (P) { P.keys[h] = k; return true; } try { const S = await seal(); if (!S || !S.keep.able()) return false; localStorage.setItem(keyAt(h), await S.keep.wrap(k)); return true; } catch (e) { return false; } }
  async function myKey(h) { if (P) return P.keys[h] || ''; try { const v = localStorage.getItem(keyAt(h)), S = v && await seal(); return v && S && S.keep.wrapped(v) ? await S.keep.unwrap(v) : ''; } catch (e) { return ''; } }
  /** The way back to David, as my own block will say it: whoever's nearest first, and how many gave no name on the way. */
  const wayBack = () => { const path = []; let n = 0; for (const p of came.slice().reverse()) { if (p.n) n += p.n; else { path.push({ h: p.handle, n }); n = 0; } } return path; };
  // what's typed is kept on the device until the link is made, so a page that reloads loses nothing; the passphrase never is
  const draft = P ? null : store('charity:draft'); if (draft && !me) { $('name').value = String(draft.name || '').slice(0, 40); $('words').value = String(draft.words || '').slice(0, 160); }
  $('name-f').addEventListener('input', (e) => { if (!P && !editing && (e.target === $('name') || e.target === $('words'))) store('charity:draft', { name: $('name').value, words: $('words').value }); });
  /** Speaking instead of typing: the browser's own speech, and only on the site. What was heard is built again from everything the engine
   *  holds, never added on, because a phone hands each revision of a phrase back as another result (ways:dictation 2). */
  const Ear = !P && (window.SpeechRecognition || window.webkitSpeechRecognition); let ear = null;
  const heard = (rs) => { const runs = [], bare = (s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ''); for (const r of rs) { const t = r[0].transcript.trim(), l = runs[runs.length - 1]; if (!t) continue; if (l !== undefined && (bare(t).startsWith(bare(l)) || bare(l).startsWith(bare(t)))) { if (t.length >= l.length) runs[runs.length - 1] = t; } else runs.push(t); } return runs.join(' '); };
  const hush = () => { if (ear) ear.stop(); };
  if (Ear) {
    const b = $('speak'), box = $('words'); $('ear').hidden = false; box.addEventListener('keydown', hush); $('name-f').addEventListener('submit', hush);
    b.addEventListener('click', () => {
      if (ear) return hush(); const r = new Ear(), was = box.value.trim(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true;
      r.onresult = (e) => { const t = heard(e.results); if (t) { box.value = ((was ? was + ' ' : '') + t[0].toUpperCase() + t.slice(1)).slice(0, 160); box.dispatchEvent(new Event('input', { bubbles: true })); } };
      r.onerror = (e) => { if (/not-allowed|service|audio-capture|language/.test(e.error)) { b.disabled = true; b.textContent = 'The microphone isn’t available here'; } };
      r.onend = () => { ear = null; b.setAttribute('aria-pressed', 'false'); if (!b.disabled) b.textContent = 'Speak it instead'; };
      try { r.start(); ear = r; b.textContent = 'Listening. Press to stop'; b.setAttribute('aria-pressed', 'true'); } catch (x) {}
    });
  }
  let busy = false;
  $('name-f').addEventListener('submit', async (e) => {
    e.preventDefault(); if (busy) return; const name = $('name').value.replace(/\s+/g, ' ').trim(), words = $('words').value.replace(/\s+/g, ' ').trim(), key = $('key').value.trim(), handle = editing ? me.handle : slugOf(name);
    if (!handle) { tell('Write your name first, with at least one letter in it.'); $('name').focus(); return; } if (plain(key).length < 10) { tell('Make the passphrase a bit longer: ten letters or more.'); $('key').focus(); return; }
    if (['happyseaurchin', 'david-pinto'].includes(handle)) { tell('That one’s mine. Add something to your name.'); return; }
    busy = true; $('make').disabled = true; tell('Putting you in the chain…');
    try {
      let h = handle, old = null, r = null, used = ''; const keys = [...new Set([plain(key), key])];       // as written too: a passport's own passphrase may have gaps, and so did this page's first ones
      for (let i = 1; i < 40; i++) {
        h = i === 1 ? handle : `${handle.slice(0, 28)}-${i}`; old = CharityLine.person(h, await wire.read('charity:' + h)); const m = { handle: h, name, for: C.id, words, photo: pic, path: old ? old.path : wayBack() }, b = blockOf(m, SITE);
        for (const k of keys) { r = await wire.send('POST', old ? { block: 'charity:' + h, content: b, secret: k, confirm: true } : { block: 'charity:' + h, content: b, new_lock: k }); if (r.ok) used = k; if (r.ok || r.status !== 403) break; }
        if (r.ok) { me = m; other = false; break; } if (editing || r.status !== 403 || r.code === 'handle_bound') break;                 // somebody else has this one, so try the next: ana, then ana-2
      }
      if (!r.ok) { tell(r.code === 'handle_bound' ? 'That name belongs to somebody on the beach already. If it’s you, use the passphrase you have there. If not, add something to it.' : r.status === 403 ? 'That isn’t the passphrase for this link.' : 'The beach didn’t take it. Try again in a minute.'); return; }
      const kept = await keepKey(me.handle, used); if (!P) { store('charity:me', { handle: me.handle, name: me.name, for: me.for, words: me.words, photo: me.photo }); store('charity:draft', null); } editing = false; $('make').textContent = 'Make my link'; tell(''); pass(); people(); hero(); hang();
      $('told-2').textContent = P ? 'That’s how it goes. This is only a preview, so nothing has been saved.' : `Done. Your passphrase is ${used}. Write it down${kept ? ', in case you change your phone' : ': this browser can’t keep it for you'}.`; $('made').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' });
    } catch (x) { tell('I can’t reach the beach just now. Try again in a minute.'); } finally { busy = false; $('make').disabled = false; }
  });
  $('made').addEventListener('click', async (e) => {
    if (e.target.id === 'edit') { editing = true; $('name').value = me.name; $('words').value = me.words; pic = me.photo || ''; showPic(); $('key').value = await myKey(me.handle); $('make').textContent = 'Save it'; pass(); $('name').focus(); }
    if (e.target.id === 'as-other') { other = true; pass(); $('name').focus(); }
    if (e.target.id === 'drop') {
      if (Date.now() - tapped > 6000) { tapped = Date.now(); e.target.textContent = 'Press again to take it down'; return; } const key = await myKey(me.handle); if (!key) { $('told-2').textContent = 'Press “Change it” and write your passphrase there first.'; return; }
      const r = await wire.send('DELETE', { block: 'charity:' + me.handle, secret: key, confirm: true }).catch(() => ({ ok: false })); if (!r.ok) { $('told-2').textContent = 'It wouldn’t come down. Try again in a minute, or write to me.'; return; }
      if (!P) { store('charity:me', null); try { localStorage.removeItem(keyAt(me.handle)); } catch (x) {} } me = whoIs(); pic = ''; showPic(); $('name').value = $('words').value = ''; $('key').value = phrase(); all(); toast(me ? 'Taken down.' : 'Taken down. You’re “somebody” again.');
    }
  });

  // ── the bar at the foot of a phone, whenever the page's own buttons are out of sight ──
  if (window.IntersectionObserver) { const seen = {}, watch = new IntersectionObserver((l) => { for (const x of l) seen[x.target.id] = x.isIntersecting; $('hand').classList.toggle('up', !seen.go && !seen.pass); }, { rootMargin: '0px 0px -40px 0px' }); watch.observe($('go')); watch.observe($('pass')); }

  // ── open ──
  tabs(); all();
  (async () => {
    const at = /\/charity\/([a-z0-9-]{1,32})\/?$/i.exec(P ? '' : location.pathname), by = Math.min(999, Math.max(0, parseInt(q.get('by'), 10) || 0)), said = $('came'), who = at ? at[1].toLowerCase() : 'happyseaurchin', book = P ? null : await wire.read('function:charity').catch(() => null);
    try { const l = said ? JSON.parse(said.textContent) : who === 'happyseaurchin' ? [] : await line(who, wire.read, hiddenIn(book)); came = [DAVID, ...(l || [])]; } catch (e) { came = [DAVID]; }
    if (by) { if (last().n) last().n += by; else came.push({ n: by }); } if (!q.get('for') && nearest().for && byId(nearest().for)) C = byId(nearest().for);
    if (P && P.came) came = [DAVID, ...P.came]; law = P ? P.law : lawOf(book); if (P) count = P.count; else if (CHARITIES.some((c) => modeOf(c) === 'ticket')) count = await countOf();
    all(); $('tab-' + C.id).scrollIntoView({ block: 'nearest', inline: 'center' });
    const back = q.get('gave'), was = store('charity:gave'), fresh = was && was.id === C.id && Date.now() - was.at < 36e5 ? was : null; if ((back && /^\d+$/.test(back)) || q.get('ticket') === 'paid') { thank({ id: C.id, p: fresh ? fresh.p : 0, how: back ? 'straight' : 'ticket' }); const u = new URL(location.href); u.searchParams.delete('gave'); u.searchParams.delete('ticket'); history.replaceState(null, '', u); }
  })();
  Promise.all([document.fonts.load('400 40px "Young Serif"', '£15'), document.fonts.load('700 40px "Shantell Sans"', 'Ana')]).catch(() => {}).then(() => {
    const s = SEASONS[time]; chain = PaperChain($('chain'), { scale: (w) => (w < 700 ? 29 : Math.min(46, 30 + w / 80)), colours: s.colours, bits: s.bits, lost: flat }); if (!chain) return flat(); if (still.matches) chain.still(true); still.addEventListener('change', () => chain && chain.still(still.matches)); hang(); if (gave) chain.close(true);
  });
  /** No WebGL: the same chain, flat. */
  function flat() { const c = $('chain'), d = document.createElement('div'); chain = null; flatly = true; d.id = 'chain'; d.setAttribute('role', 'img'); c.replaceWith(d); hang(); }

  window.charityPage = { all, set(o) { if (o.time) time = o.time; if (o.came) came = [DAVID, ...o.came]; if (o.law) law = o.law; if ('count' in o) count = o.count; if (o.me !== undefined) me = o.me; if (o.again) afresh(); if (o.for) C = byId(o.for); all(); }, thank, get chain() { return chain; }, get state() { return { C, came, me, pence, time, law, link: linkOf() }; } };
})();
