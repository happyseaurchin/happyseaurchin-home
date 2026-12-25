// ── Convo at a community's own door ──
// 19 December 2026, lane salt-tools.2 (thread:16.31 on the beach). David, on a community's tools: 'If the apps are reading
// the beach, can't we just create a version that happens to have a different skin, but it reads the same beach? … is that
// what the string does?' — it is: one page, served at a door — and on Convo: 'Save it for Plex 1. Convo shouldn't be
// available to Plex 0!'
//
// The String stands at SALT's door through api/string.js; this is the same for Convo. SALT's site rewrites
// www.bringingtheflavour.com/convo here (/api/convo?door=salt), and this function serves convo.html as it is, told its door
// (data-door on <html>) and carrying the door's own voice from the door's beach, loaded in the head right after theme.js, so
// the page records onto the door's own members' beach and theme.js never loads the open voice in its place. The door's
// mark stands beside the recording light (never in its place: that dot is the light), its name opens the bar, its icon is
// the tab's. Nothing is read here: a talk is its members' to read, so the page says whose Convo it is and no more.
// convo.html does the rest (THE DOOR, in its script): a crystal's tool, the door's own words, and what stands down there.
//
//   GET /api/convo?door=salt     → 200 the page at SALT's door, cached five minutes
//   GET /api/convo?door=<other>  → 404, and with no door at all: the open Convo is the static /convo
//
// The doors are the String's (api/string.js DOORS): one list, so a door's beach, name, mark and icons are said once.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOORS } from './string.js';

const q = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* convo.html as served at a door: each change is to one fixed piece of its head or bar, made once */
export function atDoor(html, door) {
  const d = DOORS[door];
  const title = d.name + ' — convo, a talk among its crystal';
  const text = 'A talk among ' + d.name + '’s members, written onto ' + d.name + '’s own beach as it is said: every voice on the clock.';
  const set = (attr, key, value) => { html = html.replace(new RegExp('<meta ' + attr + '="' + key + '" content="[^"]*">'), () => '<meta ' + attr + '="' + key + '" content="' + q(value) + '">'); };
  html = html.replace('<html lang="en" class="no-js">', () => '<html lang="en" class="no-js" data-door="' + door + '">')
    .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + q(title) + '</title>');
  set('name', 'description', text);
  set('property', 'og:title', title);
  set('property', 'og:description', text);
  return html
    .replace('<link rel="icon" href="/assets/torus.png" type="image/png">', () => '<link rel="icon" href="' + q(d.icon) + '" type="image/svg+xml">\n<link rel="apple-touch-icon" href="' + q(d.touch) + '">')
    .replace('<script src="/theme.js"></script>', () => '<script src="/theme.js"></script>\n<script id="voice" src="' + q(d.beach) + '/button/voice.js"></script>')
    .replace('<script src="/convo-seal.js"></script>', () => '<script src="https://happyseaurchin.com/convo-seal.js"></script>')   // the door's own site serves theme.js and no other script of this one
    .replace('<span class="dot" id="dot"></span>', () => d.mark + '<span class="dot" id="dot"></span>')
    .replace('<span class="where">convo · ', () => '<span class="where">' + q(d.name) + ' · convo · ');
}

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ error: 'GET only' });
  const door = String((req.query && req.query.door) || '');
  if (!DOORS[door]) return res.status(404).send('no such door: the open convo is at https://happyseaurchin.com/convo');
  let page = '';
  try { page = readFileSync(join(process.cwd(), 'convo.html'), 'utf8'); }
  catch (e) { return res.status(500).send('the page could not be read'); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Vercel-CDN-Cache-Control', 'max-age=300, stale-while-revalidate=3600');
  return res.status(200).send(atDoor(page, door));
}
