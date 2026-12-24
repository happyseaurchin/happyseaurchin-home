/* line.js: one person's link in the chain, and the line of people it stands at the end of. The page and /api/charity both read it.
 *
 * charity:<name> on the beach, under that person's own passphrase:
 *   _  what the block is
 *   1  the name they go by
 *   2  the charity their link opens on
 *   3  "came by: bea + 1, cal, happyseaurchin": who they had it from, nearest first, back to David. "+ 1" is one person in between who
 *      gave no name. The whole way back is written here, so taking one link down never breaks the chain for the people after it.
 *   4  a line in their own words, if they wrote one
 *   5  a small photo, if they gave one: a JPEG no bigger than 14,000 characters, cut down in their own browser
 *
 * Names taken down by the page's keeper stand at function:charity 3, one to a line. They, their words and their photos are never shown. */
(function (root) {
  'use strict';
  const ROOT = 'happyseaurchin', PHOTO = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]{40,14000}$/, NAME = /^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/, LONGEST = 60;
  const text = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : v && typeof v === 'object' && typeof v._ === 'string' ? text(v._, n) : '');
  function* strings(b) { if (typeof b === 'string') yield b; else if (b && typeof b === 'object') for (const v of Object.values(b)) yield* strings(v); }
  /** "bea + 1, cal" → [{ h: 'bea', n: 1 }, { h: 'cal', n: 0 }], always ending at David. */
  function pathOf(s) {
    const out = []; for (const part of String(s || '').replace(/^came by:/, '').split(',')) { const m = /^\s*([a-z0-9-]{1,32})(?:\s*\+\s*(\d{1,3}))?\s*$/.exec(part); if (!m || !NAME.test(m[1]) || out.some((x) => x.h === m[1])) continue; out.push({ h: m[1], n: +m[2] || 0 }); if (m[1] === ROOT || out.length >= LONGEST) break; }
    if (!out.length || out[out.length - 1].h !== ROOT) out.push({ h: ROOT, n: 0 }); return out;
  }
  const wrote = (path) => 'came by: ' + path.map((x) => x.h + (x.n ? ' + ' + x.n : '')).join(', ');
  const person = (handle, b) => { if (!b || typeof b !== 'object') return null; const name = text(b[1], 40); return name ? { handle, name, for: text(b[2], 32), path: pathOf(text(b[3], 4000)), words: text(b[4], 160), photo: typeof b[5] === 'string' && PHOTO.test(b[5]) ? b[5] : '' } : null; };
  const block = (m, site) => { const b = { _: `${m.name} passes the charity page on: a link in the chain at ${site}/charity/${m.handle}, by the law at function:charity. 1 the name, 2 the charity, 3 who it came from, back to David, 4 their own words, 5 a small photo. Public, and theirs to change or take down with their own passphrase.`, 1: m.name, 2: m.for, 3: wrote(m.path) }; if (m.words) b[4] = m.words; if (m.photo) b[5] = m.photo; return b; };
  /** Everybody from David's first link to this person, David left out: people, and { n } for those who gave no name. Null if there's nobody by that name. */
  async function line(handle, read, hidden) {
    const off = hidden || new Set(), get = async (h) => { if (off.has(h)) return null; try { return person(h, await read('charity:' + h)); } catch (e) { return null; } };
    const me = NAME.test(handle) ? await get(handle) : null; if (!me) return null;
    const out = [me], gap = (n) => { if (!n) return; if (out[0].n) out[0].n += n; else out.unshift({ n }); }, who = await Promise.all(me.path.map((x) => (x.h === ROOT ? null : get(x.h))));
    me.path.forEach((x, i) => { gap(x.n); if (x.h === ROOT) return; if (who[i]) out.unshift(who[i]); else gap(1); }); return out;
  }
  const hiddenIn = (law) => new Set([...strings(law && law[3])].map((s) => (/^([a-z0-9-]{1,32}):/.exec(s) || [])[1]).filter(Boolean));
  root.CharityLine = { ROOT, NAME, PHOTO, strings, person, block, line, hiddenIn, wrote };
})(typeof window !== 'undefined' ? window : globalThis);
