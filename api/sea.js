// ── the sea at a community's own door ──
// 21 December 2026, lane ways-app.1 (thread:16.31 on the beach). spine:salt-tools 1.14112 names 'your place in the sea'
// among a crystal's pages in SALT's app, so the sea stands at SALT's door as Convo does (api/convo.js): SALT's site rewrites
// www.bringingtheflavour.com/sea here (/api/sea?door=salt), and this function serves sea.html as it is, told its door
// (data-door on <html>, and data-ai-door="off": the site's corner door brings an AI to the open beach, and an AI reads a
// members' beach only as a member) and carrying the door's own voice from the door's beach, loaded in the head right after
// theme.js, so the page reads and writes the door's own members' beach and theme.js never loads the open voice in its
// place. The door's mark stands beside the reading light (never in its place: that dot lives while the water is read),
// its name opens the bar, its icon is the tab's, and the page's own address is the door's. Nothing is read here: who is
// in the water is its members' to see, so the page says whose sea it is and no more. sea.html does the rest (THE DOOR, in
// its script): a crystal's place, the door's own words, and what stands down there. A code shown there opens the door's
// /sea, whose rewrite keeps the browser's address, so its ?at, ?with, ?via and ?talk reach the page as they stand.
//
//   GET /api/sea?door=salt     → 200 the page at SALT's door, cached five minutes
//   GET /api/sea?door=<other>  → 404, and with no door at all: the open sea is the static /sea
//
// The doors are the String's (api/string.js DOORS): one list, so a door's beach, name, mark and icons are said once.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOORS } from './string.js';

const q = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* sea.html as served at a door: each change is to one fixed piece of its head or bar, made once */
export function atDoor(html, door) {
  const d = DOORS[door], home = new URL('sea', d.front).href;
  const title = d.name + ' — the sea, a crystal’s place in the water';
  const text = d.name + '’s members in the water where they are, each as exactly as they chose, on ' + d.name + '’s own beach: a crystal’s place in the sea.';
  const set = (attr, key, value) => { html = html.replace(new RegExp('<meta ' + attr + '="' + key + '" content="[^"]*">'), () => '<meta ' + attr + '="' + key + '" content="' + q(value) + '">'); };
  /* whatever else the page's own tag says: matched word for word it was missed from 27 December, when the tag gained an attribute, and the door served the open sea */
  html = html.replace(/<html ([^>]*\bdata-family="sea"[^>]*)>/, (_, own) => '<html ' + own + ' data-door="' + door + '" data-ai-door="off">')
    .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + q(title) + '</title>');
  set('name', 'description', text);
  set('property', 'og:title', title);
  set('property', 'og:description', text);
  set('property', 'og:url', home);
  return html
    .replace('<link rel="canonical" href="https://happyseaurchin.com/sea">', () => '<link rel="canonical" href="' + q(home) + '">\n<link rel="icon" href="' + q(d.icon) + '" type="image/svg+xml">\n<link rel="apple-touch-icon" href="' + q(d.touch) + '">')
    .replace('<script src="/theme.js"></script>', () => '<script src="/theme.js"></script>\n<script id="voice" src="' + q(d.beach) + '/button/voice.js"></script>')
    .replace('<script src="/convo-seal.js"></script>', () => '<script src="https://happyseaurchin.com/convo-seal.js"></script>')   // the door's own site serves theme.js and no other script of this one
    .replace('<script src="/earth-place.js"></script>', () => '<script src="https://happyseaurchin.com/earth-place.js"></script>')   // and it fetches earth-outlines.js from where it came
    .replace('<span class="dot" id="dot"></span>', () => d.mark + '<span class="dot" id="dot"></span>')
    .replace('<span class="here">sea<span id="bar-who"></span></span>', () => '<span class="here">' + q(d.name) + ' · sea<span id="bar-who"></span></span>');
}

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ error: 'GET only' });
  const door = String((req.query && req.query.door) || '');
  if (!DOORS[door]) return res.status(404).send('no such door: the open sea is at https://happyseaurchin.com/sea');
  let page = '';
  try { page = readFileSync(join(process.cwd(), 'sea.html'), 'utf8'); }
  catch (e) { return res.status(500).send('the page could not be read'); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Vercel-CDN-Cache-Control', 'max-age=300, stale-while-revalidate=3600');
  return res.status(200).send(atDoor(page, door));
}
