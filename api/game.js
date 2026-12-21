/**
 * /api/game — a game played straight from its page on the beach (spine:plug-and-list 1.1; ways:game-plug 4; lane
 * plug-and-list.2, 21 Dec 2026, at David's BEACH: a game with no host of its own is served from its page on the beach,
 * a maker's own hosted game is listed by its link and never passes through here).
 *
 *   /games/<game>        the frame it plays in, as scripts/plug-host.cjs writes every hosted game's frame
 *   /games/<game>/game   its page: the parts of files:<game> 1 (or of the later version's own block, files:<game>:<n>)
 *                        joined, served only when they join to the sha256 the shelf names, with /games/bridge.js added at
 *                        the top of its head, under the very header vercel.json gives every hosted game
 *
 * vercel.json rewrites both here, and Vercel serves a file before any rewrite, so a game hosted from this repository
 * (games/<game>/index.html and game.html) is served exactly as before and never reaches this function.
 *
 * THE SHELF DECIDES. The block `shelf` on the beach, written by the plug's checker under its own key (ways:game-plug 4),
 * lists every game live on the beach. A row there whose version line reads 'version: beach · files:<game> 1 · sha256
 * <hex>' and whose state line opens 'live' is played here, that version alone. Every other answer is 404: a name the
 * shelf does not list, a game taken down, a game that plays elsewhere, and a page whose parts no longer join to the
 * sha256 the checker passed. What plays here is exactly what was checked; a changed page waits for its own check and its
 * maker's YES.
 *
 * Nothing is stored. The shelf and the page are read from the beach, and Vercel's CDN keeps each answer a minute (and
 * serves it a while longer while the next is read), so a crowd reads the beach about once a minute, never once a
 * player, and a game taken down leaves within a few minutes. Play itself, its board, its room, and a live game's players
 * joining one another, never pass through here.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import host from '../scripts/plug-host.cjs';   // CommonJS, as this function is compiled: an ES module cannot be required here

const { hostedPage, framePage } = host;
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const GAME = /^[a-z0-9][a-z0-9-]{0,63}$/;
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/* the header vercel.json gives every hosted game, read from vercel.json itself so the two can never differ: without its
   sandbox, nothing is served */
let HEADERS = null;
function gameHeaders() {
  if (HEADERS) return HEADERS;
  const vercel = JSON.parse(readFileSync(join(process.cwd(), 'vercel.json'), 'utf8'));
  const rule = (vercel.headers || []).find((h) => h.source === '/games/:game/game');
  const csp = rule && rule.headers.find((h) => h.key === 'Content-Security-Policy');
  if (!csp || !/^sandbox\s/.test(csp.value)) throw new Error('vercel.json gives /games/:game/game no sandbox');
  HEADERS = Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));
  return HEADERS;
}

async function read(block) {
  const r = await fetch(BEACH + '?block=' + encodeURIComponent(block), { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('the beach answered ' + r.status + ' for ' + block);
  return r.json();
}
const text = (n) => (typeof n === 'string' ? n : n && typeof n === 'object' && typeof n._ === 'string' ? n._ : '');
const sha256 = (s) => createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');

/* a game's row on the shelf: the node whose own line opens '<game> — ', its lines beneath read as 'key: value' */
export function rowOf(shelf, game) {
  let found = null;
  (function walk(n) {
    if (found || !n || typeof n !== 'object') return;
    if (text(n).startsWith(game + ' — ')) { found = n; return; }
    DIGITS.forEach((k) => walk(n[k]));
    if (n._ && typeof n._ === 'object') walk(n._);
  })(shelf);
  if (!found) return null;
  const lines = {};
  DIGITS.forEach((k) => { const m = /^\s*([a-z][a-z ]*?)\s*:\s*([\s\S]+)$/i.exec(text(found[k])); if (m && !(m[1].toLowerCase() in lines)) lines[m[1].toLowerCase()] = m[2].trim(); });
  return { line: text(found), lines };
}

/* the version played from the beach: the block its page stands in and the sha256 the checker passed */
export function beachVersion(row, game) {
  const v = (row && row.lines.version) || '';
  if (!/^beach\b/i.test(v) || !/^live\b/i.test(row.lines.state || '')) return null;
  const files = ((/\b(files:[a-z0-9][a-z0-9:-]*)/i.exec(v) || [])[1] || '').toLowerCase();
  const sha = ((/\bsha256\s+([0-9a-f]{64})\b/i.exec(v) || [])[1] || '').toLowerCase();
  if (!sha || !(files === 'files:' + game || files.startsWith('files:' + game + ':'))) return null;
  return { files, sha };
}

/* the page as handed in: the parts at 1.1, 1.2 … of its block, joined with nothing between (ways:game-plug 1.5212) */
async function pageOf(files) {
  const f = await read(files);
  const at = f && f['1'];
  if (!at || typeof at !== 'object') return null;
  const parts = [];
  for (const d of DIGITS) { const p = at[d]; if (p == null) break; if (typeof p !== 'string') return null; parts.push(p); }
  return parts.length ? parts.join('') : null;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function missing(res, game, changed) {
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const says = changed
    ? esc(game) + '’s page has changed since it was checked, and plays again once its new version is checked and put live.'
    : 'No game called ' + esc(game || 'that') + ' is live on the beach.';
  return res.status(404).send('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>No game here</title><link rel="icon" href="/assets/torus.png" type="image/png">'
    + '<style>body{font:17px/1.55 system-ui,sans-serif;max-width:34em;margin:12vh auto;padding:0 20px;color:#1d2330;background:#f4f1ea}'
    + '@media (prefers-color-scheme:dark){body{color:#e6e9ef;background:#101318}}a{color:inherit}</style></head>'
    + '<body><p>' + says + ' <a href="/games" target="_top">The games played here</a>.</p></body></html>');
}

export default async function handler(req, res) {
  const q = req.query || {};
  const game = String(q.game || '').toLowerCase(), framed = String(q.part || '') === 'game';
  if (!GAME.test(game)) return missing(res, '');
  try {
    const headers = framed ? gameHeaders() : null;   // the sandbox first: without it, nothing is served
    const shelf = await read('shelf');
    const row = shelf && rowOf(shelf, game);
    const v = row && beachVersion(row, game);
    if (!v) return missing(res, game);
    const html = await pageOf(v.files);
    if (html == null || sha256(html) !== v.sha) return missing(res, game, true);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (framed) {
      for (const [k, val] of Object.entries(headers)) res.setHeader(k, val);
      return res.status(200).send(hostedPage(html));
    }
    const title = ((/<title>([^<]*)<\/title>/i.exec(html) || [])[1] || game).trim();
    const what = ((/<meta[^>]+name=["']description["'][^>]+content=(["'])([\s\S]*?)\1/i.exec(html) || [])[2] || '').trim();
    return res.status(200).send(framePage({ game, title, what, by: row.lines.by || '' }));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(502).send('The game could not be read from the beach just now; try again in a moment.');
  }
}
