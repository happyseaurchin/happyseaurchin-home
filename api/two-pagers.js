/**
 * /api/two-pagers — the two-pagers' Drive folder, read by name (18 December 2026, lane jungle-pdfs.1,
 * at David's word: "Yes, build the folder lookup").
 *
 * Why: /animations/jungle-beach links each piece's two-pager on Google Drive. A new version of a sheet
 * is a new file with a new id, so every new PDF needed a change to the page. This reads the folder's
 * own list instead, so the page opens whichever PDF stands in the folder under the sheet's name: put a
 * new version in under the old file's name, move the old one to the Archive or rename it, and the page
 * follows within a minute or two, with no message to anyone.
 *
 * How: Google's embeddable view of a folder shared with anyone who has the link
 * (drive.google.com/embeddedfolderview?id=<folder>) lists its files, each with its id and name, and
 * needs no key. Google doesn't document that view, so if it changes, the answer is a 502 and the page
 * keeps the ids it carries.
 *
 * Narrow, like beach-relay: GET only, one folder fixed here, no parameters; nothing a caller sends
 * reaches Google. Only PDFs standing directly in the folder count, never what is inside its Archive or
 * Private folders. Each name is made a key the way the page makes one of a sheet's title (sheetKey):
 * lower case, '.pdf' and a ' (2)' copy mark dropped, anything but letters and digits a single space.
 * Where two PDFs share a key, the one changed most recently wins.
 *
 * Answer: { folder, read, sheets: { <key>: { id, name } } }, kept at the edge for a minute.
 */

const FOLDER = '10AMZAjnU-bAdDqKsrbqArQJUxYcn2Mfr'; // "Beach 2-pagers, next phase", in David's Drive
const SOURCE = 'https://drive.google.com/embeddedfolderview?id=' + FOLDER;
const ID = /^[A-Za-z0-9_-]{20,80}$/;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// the page's own key for a sheet: keep the two the same (animations/jungle-beach.html, sheetKey)
export const sheetKey = (s) => String(s).toLowerCase().replace(/\.pdf$/, '').replace(/\s*\(\d+\)$/, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const unescape = (s) => s
  .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// how recent the list says a file is, as something to compare: a time of day is today, 'Dec 15' this
// year, and a date with a year before that (the list is asked for in US English, so it reads so)
function recency(s) {
  const t = String(s).trim().toLowerCase();
  let m = t.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/);
  if (m) return 3e6 + ((Number(m[1]) % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + Number(m[2]);
  m = t.match(/^([a-z]{3}) (\d{1,2})$/);
  if (m && MONTHS.includes(m[1])) return 2e6 + MONTHS.indexOf(m[1]) * 32 + Number(m[2]);
  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) return 1e6 + (Number(m[3]) % 100) * 400 + Number(m[1]) * 32 + Number(m[2]);
  m = t.match(/^([a-z]{3}) (\d{1,2}), (\d{4})$/);
  if (m && MONTHS.includes(m[1])) return 1e6 + (Number(m[3]) % 100) * 400 + (MONTHS.indexOf(m[1]) + 1) * 32 + Number(m[2]);
  return 0;
}

// the folder's list, read: every PDF standing in it, by key
export function readList(html) {
  const sheets = {};
  const seen = Object.create(null);
  for (const part of String(html).split('<div class="flip-entry" id="entry-').slice(1)) {
    const id = part.slice(0, part.indexOf('"'));
    const href = (part.match(/href="([^"]*)"/) || [])[1] || '';
    const name = unescape(((part.match(/class="flip-entry-title">([^<]*)</) || [])[1] || '').trim());
    const when = ((part.match(/class="flip-entry-last-modified"><div>([^<]*)</) || [])[1] || '');
    if (!ID.test(id) || !href.includes('/file/d/' + id) || !/\.pdf$/i.test(name)) continue;
    const key = sheetKey(name);
    const r = recency(when);
    if (!key || (key in seen && seen[key] >= r)) continue;
    seen[key] = r;
    sheets[key] = { id, name };
  }
  return sheets;
}

let last = null; // the last good read, kept while this instance lives, for when Google can't be read

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(SOURCE, {
      headers: { 'Accept-Language': 'en-US,en;q=0.9', Accept: 'text/html' },
      signal: ctrl.signal,
      redirect: 'error',
    });
    clearTimeout(timer);
    if (!r.ok) throw new Error('the folder answered ' + r.status);
    const sheets = readList(await r.text());
    if (!Object.keys(sheets).length) throw new Error('no sheet found in the folder\'s list');
    last = { folder: FOLDER, read: new Date().toISOString(), sheets };
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=60, stale-while-revalidate=300');
    return res.status(200).json(last);
  } catch (e) {
    const why = String(e && e.message ? e.message : e).slice(0, 200);
    if (last) return res.status(200).json({ ...last, stale: why });
    return res.status(502).json({ error: 'the folder could not be read: ' + why });
  }
}
