/* personality-tests/look.js — the drawings /personality-tests and /what-do-you-think-about-me share (1 January 2027, keel).
 * The world is a barber's shop, at the moment when the second mirror comes up: everybody can see the back of your head but you.
 *   aboutLook.pole(o)      a barber's pole with somebody's mark on it, and other people's beside it
 *   aboutLook.head(kind)   the back of a head, as on the poster on the wall; aboutLook.headFor(test) picks one
 *   aboutLook.chair()      the picture at the top of the tests: what sticks up, and who can see it
 *   aboutLook.round(name)  the picture at the top of the page you send: one head, and a different face in everybody's mirror
 *   aboutLook.comb(n, m)   how far along, as a comb with n of its m teeth filled */
(function (root, make) { const k = make(); if (typeof module === 'object' && module && module.exports) module.exports = k; else root.aboutLook = k; }(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const SKIN = ['#f4cda9', '#c98a5b', '#8a5536', '#efb88c', '#5d3925', '#dba274'];
  const HAIR = { soot: '#22222c', bark: '#5b3420', fox: '#c0501f', wheat: '#e3b04b', ash: '#9aa3a8', plum: '#5a2547' };

  /* ── the back of a head ── */
  const KINDS = {
    spikes: { bg: '#1b8f8a', skin: 1, shirt: '#fff6e0', hair: 'soot' },
    bob: { bg: '#f0b323', skin: 4, shirt: '#b8273d', hair: 'soot' },
    fright: { bg: '#e2603a', skin: 0, shirt: '#14463b', hair: 'fox' },
    straw: { bg: '#5aa9d6', skin: 3, shirt: '#fff6e0', hair: 'bark' },
    phones: { bg: '#7a4a8c', skin: 2, shirt: '#f0b323', hair: 'soot' },
    plait: { bg: '#d84f6b', skin: 5, shirt: '#14463b', hair: 'bark' },
    bun: { bg: '#2b6cb0', skin: 2, shirt: '#f2a65a', hair: 'soot' },
    curls: { bg: '#3f9b57', skin: 4, shirt: '#fff6e0', hair: 'soot' },
    pony: { bg: '#f28c3a', skin: 0, shirt: '#2b4c8c', hair: 'wheat' },
    cap: { bg: '#8ab6a9', skin: 3, shirt: '#7b1e2b', hair: 'ash' },
    bunches: { bg: '#efc94c', skin: 1, shirt: '#1b8f8a', hair: 'plum' },
    waves: { bg: '#b8435f', skin: 3, shirt: '#22304f', hair: 'wheat' },
    crop: { bg: '#4b7f9e', skin: 5, shirt: '#b8273d', hair: 'ash' }
  };
  const SHORT = 'M31.5 55C28 27 42 13 60 13s32 14 28.500 42c-.6 5-2.200 8.500-4 10.500-.8-3-1.500-5-2.500-6 .2 9-3 17.500-8 21.500H46c-5-4-8.200-12.500-8-21.500-1 1-1.700 3-2.500 6-1.800-2-3.400-5.500-4-10.500z';
  function head(kind, size) {
    const k = KINDS[kind] || KINDS.crop, skin = SKIN[k.skin], hair = HAIR[k.hair], dark = '#00000026', lite = '#ffffff2e';
    const body = `<path d="M6 124c1-22 22-29 40-32h28c18 3 39 10 40 32z" fill="${k.shirt}"/><path d="M45 92c8 7 22 7 30 0l3.500 4c-10 10-27 10-37 0z" fill="${dark}"/>`
      + `<path d="M49 70h22v22c-5 6-17 6-22 0z" fill="${skin}"/><path d="M49 80c7 5 15 5 22 0v6c-7 5-15 5-22 0z" fill="${dark}"/>`
      + `<ellipse cx="32.500" cy="58" rx="6" ry="9" fill="${skin}"/><ellipse cx="87.500" cy="58" rx="6" ry="9" fill="${skin}"/><path d="M60 16c-19 0-28 15-28 35s11 33 28 33 28-13 28-33-9-35-28-35z" fill="${skin}"/>`;
    const H = {
      spikes: () => { const c = ['#e8433f', '#f28c3a', '#f4c542', '#7ed0b2', '#5aa9d6'], x = [34, 46.500, 60, 73.500, 86], a = [-34, -17, 0, 17, 34]; return x.map((X, i) => `<path transform="rotate(${a[i]} 60 52)" d="M49.500 27c2.500-14 6-25 10.500-33 4.500 8 8 19 10.500 33z" fill="${c[i]}"/>`).join('') + `<path d="${SHORT}" fill="${hair}"/>`; },
      bob: () => `<path d="M60 11c-23 0-34 15-34 38 0 14-1 25 2 34 9 5 21 7 32 7s23-2 32-7c3-9 2-20 2-34 0-23-11-38-34-38z" fill="${hair}"/><path d="M60 13c-1 20-1 50 0 76" stroke="${lite}" stroke-width="2" fill="none"/><path d="M38 30c-4 14-5 32-3 48M82 30c4 14 5 32 3 48" stroke="${lite}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      fright: () => { let p = ''; for (let i = 0; i < 15; i++) { const a = -100 + i * (200 / 14), L = 21 + (i % 3) * 4.500; p += `<path transform="rotate(${a} 60 46)" d="M54.500 ${46 - 24}c1-${L * .5} 2.500-${L * .75} 5.500-${L}c3 ${L * .25} 4.500 ${L * .5} 5.500 ${L}z" fill="${hair}"/>`; } return p + `<path d="${SHORT}" fill="${hair}"/>`; },
      straw: () => `<path d="${SHORT}" fill="${hair}"/><path d="M36 40c0-20 8-31 24-31s24 11 24 31z" fill="#f2d48a"/><path d="M35.500 33h49l.5 9H35z" fill="#b8273d"/><ellipse cx="60" cy="43" rx="45" ry="9.500" fill="#f7dfa0"/><path d="M17 46c12 7 74 7 86 0-8 9-78 9-86 0z" fill="#00000024"/><path d="M64 47l4 20 5-3 4 4-3-21z" fill="#b8273d"/><path d="M43 16c-2 5-3 10-3.500 15M52 11.500c-1 6-1.500 13-1.500 20M68 11.500c1 6 1.500 13 1.500 20M77 16c2 5 3 10 3.500 15" stroke="#00000018" stroke-width="1.600" fill="none"/>`,
      phones: () => `<path d="${SHORT}" fill="${hair}"/><path d="M29 56C24 24 40 7 60 7s36 17 31 49" fill="none" stroke="#f7f7f2" stroke-width="6" stroke-linecap="round"/><rect x="21" y="45" width="15" height="27" rx="7" fill="#e8433f"/><rect x="84" y="45" width="15" height="27" rx="7" fill="#e8433f"/><path d="M25 51v14M95 51v14" stroke="#ffffff73" stroke-width="2.500" stroke-linecap="round"/>`,
      plait: () => `<path d="M60 11c-20 0-31 14-30 37 .5 14 6 24 16 31 4 3 24 3 28 0 10-7 15.500-17 16-31 1-23-10-37-30-37z" fill="${hair}"/>` + [80, 89, 98, 107].map((y, i) => `<path d="M60 ${y + 11}c-${10 - i}-1-${12 - i}-9-${4}-12 3 1 4 3 4 5 0-2 1-4 4-5 8 3 ${10 - i * .8} 11-4 12z" fill="${hair}" stroke="#00000033" stroke-width="1.200"/>`).join('') + `<path d="M52 117h16l-3 5H55z" fill="#f4c542"/><path d="M60 13c0 18-2 44-7 62M60 13c0 18 2 44 7 62" stroke="${lite}" stroke-width="2" fill="none"/>`,
      bun: () => `<path d="${SHORT}" fill="${hair}"/><circle cx="60" cy="10" r="13.500" fill="${hair}"/><path d="M48 21c7 4 17 4 24 0" stroke="#f4c542" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M53 5c4-4 10-4 14 0M51 12c5-4 13-4 18 0" stroke="${lite}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
      curls: () => { let p = `<circle cx="60" cy="44" r="36" fill="${hair}"/>`; for (let i = 0; i < 17; i++) { const a = (158 + i * 14) * Math.PI / 180; p += `<circle cx="${(60 + 35 * Math.cos(a)).toFixed(1)}" cy="${(44 + 35 * Math.sin(a)).toFixed(1)}" r="8" fill="${hair}"/>`; } return p + [[46, 30], [62, 24], [76, 34], [52, 46], [69, 48], [58, 62], [42, 58]].map(([x, y]) => `<path d="M${x - 4} ${y}a4 4 0 1 1 5 4" stroke="${lite}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join(''); },
      pony: () => `<path d="${SHORT}" fill="${hair}"/><path d="M52 32c-10 20-8 52 2 74 5-4 7-8 8-13 2 4 2 8 1 12 12-16 15-52 5-73z" fill="${hair}" stroke="#00000026" stroke-width="1.500"/><rect x="50" y="26" width="20" height="8" rx="4" fill="#b8273d"/><path d="M57 42c-4 16-3 34 0 50M65 42c3 14 3 30 0 44" stroke="${lite}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
      cap: () => `<path d="${SHORT}" fill="${hair}"/><path d="M28 44C26 20 42 8 60 8s34 12 32 36c-14-6-50-6-64 0z" fill="#22304f"/><path d="M28 44c14-6 50-6 64 0l-1 7c-16-6-46-6-62 0z" fill="#16203a"/><path d="M50 46c0-8 20-8 20 0z" fill="${hair}"/><circle cx="60" cy="9" r="3" fill="#f4c542"/><path d="M60 9c-10 8-16 20-17 31M60 9c10 8 16 20 17 31" stroke="#ffffff24" stroke-width="1.600" fill="none"/>`,
      bunches: () => `<path d="${SHORT}" fill="${hair}"/><path d="M33 34c-15-9-27 4-24 24 1 8 6 14 11 17 8-10 14-24 13-41zM87 34c15-9 27 4 24 24-1 8-6 14-11 17-8-10-14-24-13-41z" fill="${hair}"/><circle cx="33" cy="35" r="5.500" fill="#e8433f"/><circle cx="87" cy="35" r="5.500" fill="#e8433f"/><path d="M60 13v66" stroke="${skin}" stroke-width="2.500"/>`,
      waves: () => `<path d="M60 11c-22 0-33 14-33 36 0 9-7 13-5 24 1 7-3 12 0 21 8 8 24 11 38 11s30-3 38-11c3-9-1-14 0-21 2-11-5-15-5-24 0-22-11-36-33-36z" fill="${hair}"/><path d="M44 24c-5 12 4 20 0 32s5 20 0 36M76 24c5 12-4 20 0 32s-5 20 0 36M60 16c-3 14 3 24 0 38s3 24 0 42" stroke="#00000024" stroke-width="2.400" fill="none" stroke-linecap="round"/>`,
      crop: () => `<path d="${SHORT}" fill="${hair}"/><path d="M52 14c-6 8-7 17-3 24 4 6 14 5 15-2 1-5-6-8-9-4" stroke="${lite}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`
    };
    return `<svg class="hd" viewBox="0 -9 120 129" ${size ? `width="${size}" height="${size}"` : ''} aria-hidden="true"><defs><clipPath id="hc-${kind}"><path d="M2 60a58 58 0 0 1 116 0v2a58 58 0 0 1-116 0z M2 -20h116v80H2z"/></clipPath></defs><circle cx="60" cy="62" r="57" fill="${k.bg}"/><g clip-path="url(#hc-${kind})">${body}${(H[kind] || H.crop)()}</g></svg>`;
  }
  const FIRST = { 'the-big-five': 'spikes', 'in-company': 'bob', 'when-it-goes-wrong': 'fright', 'on-a-long-journey': 'straw', 'hearing-yourself': 'phones' }, REST = ['plait', 'bun', 'curls', 'pony', 'cap', 'bunches', 'waves', 'crop'];
  const headFor = (t, slug) => (!t.maker && FIRST[slug(t.title)]) || REST[hash(t.ref + t.title) % REST.length];

  /* ── the pole ── */
  /* o = { level (0 to 10), you (0 to 10), others: [{ hand, anon, level }], tall, me: the word on the ring, quiet } */
  /* Everybody's letter sits at the height they chose. Two that would cover each other stand side by side, and when there are
   * too many for that, each height has one disc with how many people are on it. */
  function seats(others, tall) {
    const apart = Math.ceil(24 / (.092 * (tall || 206))), cols = [[], [], []], letter = (p) => (p.anon ? '?' : (Array.from(p.hand)[0] || '').toUpperCase()), called = (p) => (p.anon ? 'somebody' : p.hand), out = [];
    for (const p of others.slice().sort((a, b) => b.level - a.level)) {
      const i = cols.findIndex((c) => c.every((l) => Math.abs(l - p.level) >= apart));
      if (i < 0) { const at = {}; others.forEach((q) => (at[q.level] = at[q.level] || []).push(q)); return Object.keys(at).map((l) => ({ level: +l, i: l % apart, text: at[l].length > 1 ? String(at[l].length) : letter(at[l][0]), title: at[l].map(called).join(', ') })); }
      cols[i].push(p.level); out.push({ level: p.level, i, text: letter(p), title: called(p) });
    }
    return out;
  }
  function pole(o) {
    const pc = (n) => (4 + n * 9.2).toFixed(1) + '%', top = Math.max(o.level, o.you == null ? 0 : o.you);
    return `<span class="pole${o.quiet ? ' quiet' : ''}${o.cls ? ' ' + o.cls : ''}" ${o.tall ? `style="--tall:${o.tall}px"` : ''}><i class="cap"></i><span class="glass"><i class="st"></i><i class="fade" style="bottom:${pc(top)}"></i></span><i class="cap low"></i><span class="marks">`
      + `<b class="ring" style="bottom:${pc(o.level)}">${o.me === '' ? '' : `<em>${esc(o.me || 'me')}</em>`}</b>`
      + (o.you == null ? '' : `<b class="you" style="bottom:${pc(o.you)}"><em>you</em></b>`)
      + seats(o.others || [], o.tall).map((x) => `<b class="hm" title="${esc(x.title)}" style="bottom:${pc(x.level)};--i:${x.i}">${esc(x.text)}</b>`).join('') + '</span></span>';
  }
  const comb = (n, m) => `<span class="comb" role="img" aria-label="${n} of ${m}"><i class="back"></i><span>${Array.from({ length: m }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span></span>`;

  /* ── what sticks up at the back ── */
  const TUFT = (c) => `<path d="M0 0c-9-13-8-28-2-40 2 10 4 17 8 24 0-12 5-24 14-32-2 12-3 21 0 30 4-8 10-13 18-16-5 9-8 20-9 34z" fill="${c}"/>`;
  function chair() {
    const hair = '#5b3420', skin = '#efb88c';
    const back = (tuft) => `<path d="M-66 92c2-30 30-38 52-42h28c22 4 50 12 52 42z" fill="#1d4e9e"/><path d="M-66 92c2-30 30-38 52-42h4c-16 8-26 22-28 42zM66 92c-2-30-30-38-52-42h-4c16 8 26 22 28 42z" fill="#ffffff2b"/><path d="M-19 48c10 8 28 8 38 0l4 7c-13 10-33 10-46 0z" fill="#fff"/><path d="M-16 22h32v28c-8 7-24 7-32 0z" fill="${skin}"/><ellipse cx="-43" cy="0" rx="9" ry="13" fill="${skin}"/><ellipse cx="43" cy="0" rx="9" ry="13" fill="${skin}"/>${tuft}<path d="M-43-2c-5-42 15-61 43-61s48 19 43 61c-1 8-3.500 13-6 16-1.200-4.500-2.200-7.500-3.700-9 .3 14-4.500 26-12 32h-42.600c-7.500-6-12.300-18-12-32-1.500 1.500-2.500 4.500-3.700 9-2.500-3-5-8-6-16z" fill="${hair}"/><path d="M-30-38c8-12 20-16 32-16" stroke="#ffffff2e" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    return `<svg class="chair" viewBox="0 0 390 336" role="img" aria-label="Somebody in a barber’s chair, seen from behind. Their face smiles in the mirror on the wall. A tuft of hair sticks up at the back of their head, and they can’t see it until a hand holds up a second mirror.">
      <defs><clipPath id="wm"><rect x="74" y="14" width="242" height="208" rx="26"/></clipPath><clipPath id="hmc"><circle r="39"/></clipPath><linearGradient id="chr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#9fb2b8"/><stop offset=".6" stop-color="#eef4f5"/><stop offset="1" stop-color="#8fa3aa"/></linearGradient></defs>
      <rect x="64" y="4" width="262" height="228" rx="35" fill="url(#chr)"/><rect x="74" y="14" width="242" height="208" rx="26" fill="#bfe3dc"/>
      <g clip-path="url(#wm)"><path d="M74 150L190 14h34L74 190zM250 210L316 130v34l-38 46z" fill="#ffffff52"/>
        <g transform="translate(195 92)"><path d="M-70 140v-30c2-30 32-40 54-44h32c22 4 52 14 54 44v30z" fill="#1d4e9e"/><path d="M-22 62c12 10 32 10 44 0l4 9c-15 12-37 12-52 0z" fill="#fff"/><path d="M-15 36h30v28c-8 6-22 6-30 0z" fill="${skin}"/><path d="M-15 46c9 8 21 8 30 0v8c-9 7-21 7-30 0z" fill="#00000021"/><ellipse cx="-43" cy="4" rx="8" ry="12" fill="${skin}"/><ellipse cx="43" cy="4" rx="8" ry="12" fill="${skin}"/><path d="M0-50c-28 0-41 20-41 48S-24 50 0 50 41 26 41-2 28-50 0-50z" fill="${skin}"/><path d="M-42 2c-7-42 14-62 44-62 26 0 46 18 40 62-3-14-7-24-14-31-18 6-36 6-52-1-8 8-14 18-18 32z" fill="${hair}"/>
          <g class="brows"><path d="M-27-13c5-4 11-4 16-1M11-14c5-3 11-3 16 1" stroke="${hair}" stroke-width="4" stroke-linecap="round" fill="none"/></g><g class="lids"><ellipse cx="-18" cy="0" rx="7.500" ry="7" fill="#fff"/><ellipse cx="18" cy="0" rx="7.500" ry="7" fill="#fff"/><g class="eyes"><circle cx="-18" cy="0" r="4" fill="#22222c"/><circle cx="18" cy="0" r="4" fill="#22222c"/></g></g><path d="M-2 4c-3 8-4 10 2 12" stroke="#00000045" stroke-width="2.600" stroke-linecap="round" fill="none"/><circle cx="-26" cy="16" r="6" fill="#e8433f33"/><circle cx="26" cy="16" r="6" fill="#e8433f33"/><path class="smile" d="M-14 25c8 9 20 9 28 0" stroke="#7b1e2b" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse class="oh" cx="0" cy="29" rx="6.500" ry="8" fill="#7b1e2b"/></g></g>
      <rect x="0" y="282" width="390" height="54" fill="#7b1e2b"/><rect x="0" y="282" width="390" height="6" fill="#00000030"/>
      <g transform="translate(195 268)">${back(`<g transform="translate(-4 -56)"><g class="tuft">${TUFT(hair)}</g></g>`)}</g>
      <g class="pat"><g transform="translate(-4 34)"><path d="M282 320c-4-50-22-92-58-122" stroke="#1d4e9e" stroke-width="30" stroke-linecap="round" fill="none"/><path d="M234 204c-10-8-20-18-26-28-4-6 3-11 8-6l8 8-10-18c-3-6 5-10 9-5l11 16-5-19c-1-6 7-8 10-2l8 19 1-12c1-6 9-5 9 1 0 14 2 30-2 42z" fill="${skin}" stroke="#00000026" stroke-width="1.500"/></g></g>
      <g class="held"><g transform="translate(322 214)"><path d="M10 40l16 74" stroke="#f4c542" stroke-width="13" stroke-linecap="round"/><path d="M14 104c-10 2-14 9-12 16l6 22 44-6-6-30c-4-9-22-6-32-2z" fill="#8a5536"/><path d="M4 140l52-8 8 40H10z" fill="#fff"/><circle r="47" fill="#f4c542"/><circle r="40" fill="#d7efe9"/><g clip-path="url(#hmc)"><g transform="translate(2 12) scale(.56)">${back(`<g transform="translate(-4 -56)"><g class="tuft">${TUFT(hair)}</g></g>`)}</g><path d="M-44 10L-4-44h16L-44 34z" fill="#ffffff59"/></g></g></g>
    </svg>`;
  }
  /* ── one head, and a different face in everybody's mirror ── */
  function round(name) {
    const skin = '#efb88c', hair = '#22222c';
    const face = (m) => `<path d="M0-26c-15 0-21 10-21 25S-12 26 0 26 21 14 21-1 15-26 0-26z" fill="${skin}"/><path d="M-22 0c-4-22 6-32 22-32s26 10 22 32c-2-8-4-12-8-16-9 3-19 3-28 0-4 4-6 8-8 16z" fill="${hair}"/>` + {
      grin: '<circle cx="-8" cy="0" r="2.600"/><circle cx="8" cy="0" r="2.600"/><path d="M-10 9h20c-1 8-19 8-20 0z" fill="#7b1e2b"/><path d="M-8 9.500h16v2.500H-8z" fill="#fff"/>',
      stern: '<path d="M-13-6l9 3M13-6l-9 3" stroke="#22222c" stroke-width="2.600" stroke-linecap="round"/><circle cx="-8" cy="1" r="2.400"/><circle cx="8" cy="1" r="2.400"/><path d="M-7 13h14" stroke="#7b1e2b" stroke-width="2.800" stroke-linecap="round"/>',
      shy: '<path d="M-12 1c2 3 6 3 8 0M4 1c2 3 6 3 8 0" stroke="#22222c" stroke-width="2.400" stroke-linecap="round" fill="none"/><circle cx="-13" cy="8" r="4" fill="#e8433f59"/><circle cx="13" cy="8" r="4" fill="#e8433f59"/><path d="M-5 12c3 3 7 3 10 0" stroke="#7b1e2b" stroke-width="2.600" stroke-linecap="round" fill="none"/>',
      wow: '<circle cx="-8" cy="-1" r="4.600" fill="#fff"/><circle cx="8" cy="-1" r="4.600" fill="#fff"/><circle cx="-8" cy="-1" r="2.200"/><circle cx="8" cy="-1" r="2.200"/><ellipse cx="0" cy="13" rx="4" ry="5" fill="#7b1e2b"/>',
      wink: '<path d="M-12 0h8" stroke="#22222c" stroke-width="2.600" stroke-linecap="round"/><circle cx="8" cy="0" r="2.600"/><path d="M-8 10c5 6 13 5 17-2" stroke="#7b1e2b" stroke-width="2.800" stroke-linecap="round" fill="none"/>'
    }[m];
    const M = [[58, 128, -24, 'grin', '#f4c542'], [108, 60, -12, 'shy', '#e8433f'], [195, 38, 0, 'wow', '#f4c542'], [282, 60, 12, 'stern', '#5aa9d6'], [332, 128, 24, 'wink', '#f28c3a']];
    return `<svg class="round" viewBox="0 0 390 222" role="img" aria-label="The back of somebody’s head, with five people holding mirrors up around it. The same face looks different in each one."><defs><clipPath id="rf"><circle r="27"/></clipPath></defs>${M.map(([x, y, a, m, c], i) => `<g transform="translate(${x} ${y})"><g class="up" style="--n:${i}"><g transform="rotate(${a})"><path d="M0 30v30" stroke="${c}" stroke-width="9" stroke-linecap="round"/><circle r="33" fill="${c}"/><circle r="27.500" fill="#d7efe9"/></g><g clip-path="url(#rf)"><g transform="translate(0 3)" class="blink">${face(m)}</g><path d="M-32 6L0-34h10L-32 24z" fill="#ffffff47"/></g></g></g>`).join('')}
      <g transform="translate(195 172)"><path d="M-62 62c2-26 28-34 48-37h28c20 3 46 11 48 37z" fill="#1d4e9e"/><path d="M-18 23c10 8 26 8 36 0l4 6c-12 9-32 9-44 0z" fill="#fff"/><path d="M-13 2h26v24c-7 6-19 6-26 0z" fill="${skin}"/><ellipse cx="-34" cy="-14" rx="7" ry="10.500" fill="${skin}"/><ellipse cx="34" cy="-14" rx="7" ry="10.500" fill="${skin}"/><g transform="translate(-3 -56)"><g class="tuft"><g transform="scale(.62)">${TUFT(hair)}</g></g></g><path d="M-34-16c-4-33 12-48 34-48s38 15 34 48c-.8 6-2.800 10-4.800 12.500-1-3.500-1.800-6-3-7.200.2 11-3.600 20.500-9.500 25.200h-33.400c-5.900-4.700-9.700-14.200-9.500-25.200-1.200 1.200-2 3.700-3 7.200-2-2.500-4-6.500-4.800-12.500z" fill="${hair}"/><path d="M-22-44c6-9 15-12 24-12" stroke="#ffffff2e" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg>`;
  }
  return { esc, head, headFor, pole, comb, chair, round, KINDS: Object.keys(KINDS) };
}));
