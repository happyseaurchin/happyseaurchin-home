/**
 * /api/mirrors — every mirror of a family, read once for a crowd.
 *
 *   GET /api/mirrors?family=<name>
 *       { family, mirrors: { <handle>: <block> }, touched: { <handle>: iso }, born: { <handle>: iso },
 *         fold: <the bare block <name>, the fold kept for everyone, or null>, now: <the beach's now>,
 *         beside: { 'pool:<name>': iso, 'spine:<name>': iso, 'function:<name>': iso }, when each last changed }
 *
 * A premiere's room is every person's own mirror of its design, <name>:<handle>, read side by side.
 * Read from each phone, a room of n costs every phone n reads at every look, and a crowd arriving
 * together costs the beach n²: 300 phones in ten minutes at the Brighton room (FLIRT 2026) would have
 * been some 120,000 reads, the beach's whole index among them a thousand times. Read here, the crowd
 * shares one copy, and nobody is ever handed an old one: Vercel's CDN keeps it ONE SECOND, a copy past
 * that is never served, and everyone who asks while the beach is being read takes that same reading. So in
 * each second the beach answers one index and, from a warm instance, only the blocks whose stamp moved,
 * however many phones ask. Nothing is stored or written; every answer is still written by its own person
 * straight to their own mirror on the beach.
 *
 * It says WHAT STANDS, by its ETag: the same words give the same tag, whenever they are read, so a page
 * that sends back the tag it holds (If-None-Match) is told 304, nothing new, in a couple of hundred bytes.
 * That is how a page follows a family (theme.js, siteLive.follow) and shows a line within a couple of
 * seconds of its being said. (Until 28 December 2026 the copy was kept fifteen seconds and then served
 * stale for forty-five more while the next was read, so a page looked at twice in a minute was given the
 * answers of its last look: David watched somebody's words not arrive. Lane live-pages.1.)
 */
import { createHash } from 'node:crypto';

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const MOST = 600;        // mirrors read at most, the latest touched first
const AT_ONCE = 16;      // reads in flight at once, so one window never floods the beach

/* ── the beach, read raw (the same dialect every o-page speaks) ── */
async function getJSON(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`beach ${r.status}`);
  return r.json();
}
const readBlock = (name) => getJSON(`${BEACH}?block=${encodeURIComponent(name)}`);

/* a block a warm instance has read, with the touched stamp it was read at: while the index shows the
 * same stamp, it has not been written since, and is not read again. A block with no stamp has not been
 * written since stamps began, and is read again once a minute in case something put it back by hand */
const SEEN = new Map();
async function kept(name, ts) {
  const was = SEEN.get(name);
  if (was && was.ts === ts && (ts || Date.now() - was.at < 60000)) return was;
  try {
    const b = await readBlock(name);
    if (!b) { SEEN.delete(name); return null; }
    const now = { ts, b, at: Date.now() };
    SEEN.set(name, now);
    return now;
  } catch { return was || null; }                       // a read that fails keeps the last copy, and its stamp
}

/* the index, read once for everyone who asks within a second of the reading's start: while it is under way,
 * and until it is a second old */
const SHARE = 1000;
const READS = new Map();                                // '' the whole index, <family> its own part of it
function shared(key, read) {
  const had = READS.get(key), now = Date.now();
  if (had && now - had.at < SHARE) return had.p;
  if (READS.size > 400) READS.clear();
  const one = { at: now, p: read() };
  READS.set(key, one);
  one.p.catch(() => { if (READS.get(key) === one) READS.delete(key); });
  return one.p;
}
const wholeIndex = () => shared('', () => getJSON(BEACH));
/* A FAMILY'S OWN PART OF THE INDEX, `?family=<name>`: its mirrors, its fold, its spine, its law and its room, each with
 * its stamps, a few hundred bytes where the whole index is half a megabyte. A beach that does not know the question
 * answers with the whole index, which then serves every family asked for in that second */
function indexOf(family) {
  const all = READS.get('');
  if (all && Date.now() - all.at < SHARE) return all.p;
  return shared(family, () => {
    const at = Date.now(), p = getJSON(`${BEACH}?family=${encodeURIComponent(family)}`);
    p.then((ix) => { if (ix && !ix.family) READS.set('', { at, p }); }, () => {});
    return p;
  });
}

/* every mirror of a family, as the door's board reads a game (board.js); `also` names other blocks whose born stamps the
 * answer carries as bornOf, and `tables` a prefix whose blocks it lists with their touched stamps (a live game's tables,
 * liquid:pool:<room>:<table>), both from the same index read, so the board says when a game's law first stood and how
 * often it is played at a table at no extra read (lane arcade-sort.1, 19 Dec 2026); /api/mirrors itself names neither,
 * and its answer is as it was */
export async function mirrorsOf(family, also = [], tables = '') { return room(family, also, tables); }

async function room(family, also = [], tables = '') {
  const ix = await (also.length || tables ? wholeIndex() : indexOf(family)) || {};
  const names = (ix.blocks || []).map((b) => (typeof b === 'string' ? b : (b && b.name) || ''));
  const touched = ix.touched || {}, born = ix.born || {};
  const mine = names.filter((n) => n.startsWith(family + ':') && n.indexOf(':', family.length + 1) < 0)
    .sort((a, b) => String(touched[b] || '').localeCompare(String(touched[a] || '')))
    .slice(0, MOST);
  const out = { family, mirrors: {}, touched: {}, born: {}, fold: null, now: ix.now || null, beside: {} };
  ['pool:', 'spine:', 'function:'].forEach((k) => { if (touched[k + family]) out.beside[k + family] = touched[k + family]; });
  if (also.length) { out.bornOf = {}; also.forEach((n) => { if (born[n]) out.bornOf[n] = born[n]; }); }
  if (tables) { out.tables = {}; names.forEach((n) => { if (n.startsWith(tables) && n.length > tables.length) out.tables[n.slice(tables.length)] = touched[n] || born[n] || ''; }); }
  let next = 0;
  async function reader() {
    while (next < mine.length) {
      const name = mine[next++], h = name.slice(family.length + 1);
      const got = await kept(name, touched[name] || '');
      if (!got) continue;
      out.mirrors[h] = got.b;
      if (got.ts) out.touched[h] = got.ts;
      if (born[name]) out.born[h] = born[name];
    }
  }
  if (SEEN.size > 5000) SEEN.clear();
  const [fold] = await Promise.all([names.includes(family) ? kept(family, touched[family] || '') : null, ...Array.from({ length: AT_ONCE }, reader)]);
  out.fold = fold ? fold.b : null;
  return out;
}

/* what stands, as a tag: the words themselves, by handle, so the same words give the same tag in whatever order and at
 * whatever moment they were read */
export function tagOf(r) {
  const by = (o) => Object.keys(o || {}).sort().map((k) => [k, o[k]]);
  return 'W/"' + createHash('sha1').update(JSON.stringify([by(r.mirrors), r.fold, by(r.beside)])).digest('base64url') + '"';
}

/* ── the door ── */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  const q = req.query || {}, given = String(q.family || ''), family = given.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(family)) return res.status(400).json({ error: 'not a family name' });
  /* one address per family, so the CDN's copy is the one every phone gets: anything else added to the
   * address is sent back to it, and never reaches the beach as a read of every mirror */
  if (given !== family || Object.keys(q).some((k) => k !== 'family')) {
    res.setHeader('Location', '/api/mirrors?family=' + family);
    return res.status(308).end();
  }
  try {
    const r = await room(family);
    /* one second, and never a stale copy; always the whole answer, never a 304 of our own, so the CDN has a copy to
     * keep for the crowd and answers a page's If-None-Match itself */
    res.setHeader('ETag', tagOf(r));
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=1');
    return res.status(200).json(r);
  } catch (e) {
    return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
  }
}
