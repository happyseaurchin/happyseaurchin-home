/**
 * /api/charity — the charity page at a person's own address, and their photo (function:charity 4).
 *
 *   GET /api/charity?page=<name>      (the rewrite from /charity/<name>, with ?for=<charity> and ?by=<how many> kept)
 *       the page itself, with the line of people from David to them already in it, and a preview saying who is raising money and for whom.
 *       WhatsApp shows the title and picture a page gives without running it, so a link that is somebody's own has to say so as served.
 *   GET /api/charity?photo=<name>
 *       that person's small photo, as the JPEG it is
 *
 * It only reads: charity:<name> and function:charity on the beach. A name nobody has, or one the keeper has taken down, is served as
 * David's page. People's own addresses are kept out of search engines: they are for passing on, not for finding.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import '../charity/words.js';
import '../charity/line.js';

const SITE = 'https://happyseaurchin.com', WIRE = 'https://beach.happyseaurchin.com/.well-known/pscale-beach?block=';
const L = globalThis.CharityLine, DAVID = { handle: L.ROOT, name: 'David Pinto' };

async function read(block) {
  const r = await fetch(WIRE + encodeURIComponent(block), { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('the beach said ' + r.status);
  return r.json();
}
const one = (v) => String(Array.isArray(v) ? v[0] : v == null ? '' : v);
const q = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The page as this person's: its title, its preview, and the line of people, before anything on it has run. */
export function asTheirs(html, people, charity, now) {
  const who = [...people].reverse().find((p) => p.name) || DAVID, C = globalThis.CHARITIES.find((c) => c.id === charity) || globalThis.CHARITIES.find((c) => c.id === who.for) || globalThis.CHARITIES[0];
  const key = globalThis.seasonOf(now).key, words = C.seasons[key][0], title = `${who.name} is raising money for ${C.mid}`, text = `${words} Give what you like, or just pass it on.`;
  const set = (attr, key, value) => { html = html.replace(new RegExp(`<meta ${attr}="${key}" content="[^"]*">`), () => `<meta ${attr}="${key}" content="${q(value)}">`); };
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${q(title)}</title>`);
  set('name', 'description', text); set('property', 'og:title', title); set('property', 'og:description', text);
  set('property', 'og:url', `${SITE}/charity/${who.handle}`); set('property', 'og:image', `${SITE}/charity/card-${C.id}${key === 43 ? '-43' : ''}.jpg`);
  const line = people.map((p) => (p.n ? { n: p.n } : { handle: p.handle, name: p.name, for: p.for, words: p.words, photo: p.photo ? '/api/charity?photo=' + p.handle : '' }));
  return html.replace('<script src="/charity/words.js">', () => `<script type="application/json" id="came">${JSON.stringify(line).replace(/</g, '\\u003c')}</script>\n<script src="/charity/words.js">`);
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ error: 'GET only' });
  const query = req.query || {};
  res.setHeader('X-Robots-Tag', 'noindex'); res.setHeader('X-Content-Type-Options', 'nosniff');
  if (query.photo != null) {
    const name = one(query.photo).toLowerCase(); if (!L.NAME.test(name)) return res.status(404).send('no photo');
    try {
      const [b, law] = await Promise.all([read('charity:' + name), read('function:charity')]), p = L.hiddenIn(law).has(name) ? null : L.person(name, b), jpeg = p && p.photo ? Buffer.from(p.photo.split(',')[1], 'base64') : null;
      if (!jpeg || jpeg[0] !== 0xff || jpeg[1] !== 0xd8 || jpeg[2] !== 0xff) { res.setHeader('Vercel-CDN-Cache-Control', 'max-age=15'); return res.status(404).send('no photo'); }
      res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'public, max-age=300'); res.setHeader('Vercel-CDN-Cache-Control', 'max-age=60'); return res.status(200).send(jpeg);
    } catch (e) { return res.status(502).send('the beach could not be read'); }
  }
  const name = one(query.page).toLowerCase(); let html = '', people = [], keep = 'max-age=20, stale-while-revalidate=60';
  try { html = readFileSync(join(process.cwd(), 'charity.html'), 'utf8'); } catch (e) { return res.status(500).send('the page could not be read'); }
  if (L.NAME.test(name) && name !== L.ROOT) { try { people = (await L.line(name, read, L.hiddenIn(await read('function:charity')))) || []; } catch (e) { keep = 'max-age=5'; } }
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Vercel-CDN-Cache-Control', keep);
  return res.status(200).send(asTheirs(html, people, one(query.for), new Date()));
}
