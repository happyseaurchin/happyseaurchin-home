#!/usr/bin/env node
/* scripts/game-version.mjs — a game put up as a version of itself (24 Dec 2026, by keel, lane discovery.1, at David's 'we alter it and
 * add in a new version each time so we can see the evolution, or I can fork from previous versions').
 *
 *   node scripts/game-version.mjs <game> --page <page.html | folder> --line "<what is new in it>"
 *       the next whole version, v1 then v2 then v3, made from the last one, or from the one --from names
 *   … --fork v1                 a fork of v1 instead: v1-1, then v1-2; a fork of that, v1-1-1
 *   … --again v2                the page of a version already up, put right in place, its line kept unless one is given
 *   … --by <handle>             who made this version (keel)
 *   a game's first version also takes   --title "<its name>" --maker <whose game it is> --what "<one line>"
 *                                       --image <a still, 1200 by 630, on this site> --mind "<what Claude does in it>"
 *
 * It writes games/<game>/<version>/game.html, the page with this site's lines at the top of its head (plug-host.mjs), its frame
 * games/<game>/<version>/index.html, the game's own page games/<game>/index.html, which plays whichever version is official,
 * and games/<game>/versions.json, the list games/versions.js reads. Which one is official is never set here: that is the
 * maker's own word on the beach, versions:<maker>, given in the drawer (games/versions.js); until it is given, the first
 * version is.
 *
 * A PAGE is one HTML file, as the plug takes a game (ways:game-plug 1), or a folder with an index.html, as claude.ai keeps an
 * artifact of several files: its own scripts and style are laid into the page each under its name, so a version's page holds
 * all of itself and can be read, and forked, by whoever opens it. A library this site already keeps in vendor/ is loaded from
 * there, matched by its bytes; a Google typeface is put inline from vendor/, since a game's header takes fonts only as data:.
 * A page that keeps things is given games/pack.js, and one that asks for Claude the way an artifact does, games/claude.js.
 * Nothing is written unless every check passes. Its note: docs/pages/scripts.md. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedPage, framePage, SITE, BRIDGE } from './plug-host.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), GAME = String(args[0] || '');
const opt = (k) => (args.includes('--' + k) ? String(args[args.indexOf('--' + k) + 1] || '') : '');
const ONE = /^v\d{1,3}(-\d{1,3}){0,5}$/, sha256 = (s) => createHash('sha256').update(typeof s === 'string' ? Buffer.from(s, 'utf8') : s).digest('hex'), bytes = (s) => Buffer.byteLength(s, 'utf8');
function fail(msg) { console.error('  ✗ ' + msg + '\n  nothing written'); process.exit(1); }
/** A change that must apply once, and says so if it does not. */
const once = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) fail(`${what} stands ${n} times`); return s.replace(a, () => b); };

if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(GAME) || !opt('page')) { console.error('usage: node scripts/game-version.mjs <game> --page <page.html | folder> --line "<what is new in it>" [--from v1 | --fork v1 | --again v1] [--by <handle>]'); process.exit(2); }

/* ── the list as it stands, and this version's name ── */
const dir = join(ROOT, 'games', GAME), listAt = join(dir, 'versions.json');
const list = existsSync(listAt) ? JSON.parse(readFileSync(listAt, 'utf8')) : { game: GAME, title: opt('title'), by: opt('maker'), what: opt('what'), image: opt('image'), official: 'v1', versions: [] };
for (const k of ['title', 'what', 'image', 'mind']) if (opt(k)) list[k] = opt(k);
if (!list.title || !list.by || !list.what) fail('a first version needs --title, --maker and --what');
const has = (v) => list.versions.find((x) => x.v === v), again = opt('again'), fork = opt('fork');
if (again && !has(again)) fail(again + ' is not up'); if (fork && !has(fork)) fail(fork + ' is not up'); if (opt('from') && !has(opt('from'))) fail(opt('from') + ' is not up');
const whole = list.versions.map((x) => /^v(\d+)$/.exec(x.v)).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
let v = again, from = null;
if (!v && fork) { let n = 1; while (has(`${fork}-${n}`)) n++; v = `${fork}-${n}`; from = fork; }
if (!v) { v = 'v' + ((whole.at(-1) || 0) + 1); from = opt('from') || (whole.length ? 'v' + whole.at(-1) : null); }
if (!ONE.test(v)) fail(v + ' is no version’s name');
if (!opt('line') && !again) fail('say what is new in it: --line "…"');

/* ── the page ── */
const vendor = readdirSync(join(ROOT, 'vendor'));
function pageOf(at) {
  if (!existsSync(at)) fail(at + ' is not there');
  if (!statSync(at).isDirectory()) return readFileSync(at, 'utf8');
  let html = readFileSync(join(at, 'index.html'), 'utf8'); const read = (f) => readFileSync(join(at, f), 'utf8');
  html = html.replace(/<link\b[^>]*rel="preconnect"[^>]*>\s*/g, '');
  html = html.replace(/<link\b[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?([^"]+)"[^>]*>/g, (_, q) => {
    const faces = []; for (const m of q.matchAll(/family=([^:&]+):([a-z,]+)@([^&]+)/g)) { const name = m[1].replace(/\+/g, ' '), ital = /ital/.test(m[2]); for (const one of m[3].split(';')) { const [i, w] = ital ? one.split(',') : ['0', one]; faces.push([name, +w, i === '1' ? 'italic' : 'normal']); } }
    if (!faces.length) fail('its typefaces could not be read from ' + q);
    return '<style>/* ' + [...new Set(faces.map((f) => f[0]))].join(', ') + ', SIL Open Font License 1.1, vendor/' + faces[0][0].toLowerCase().replace(/ /g, '-') + '-LICENSE.txt */\n' + faces.map(([n, w, s]) => { const f = `${n.toLowerCase().replace(/ /g, '-')}-latin-${w}-${s}.woff2`; if (!vendor.includes(f)) fail('vendor/' + f + ' is not here'); return `@font-face{font-family:"${n}";font-style:${s};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(ROOT, 'vendor', f)).toString('base64')}) format("woff2")}`; }).join('\n') + '\n</style>';
  });
  html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="(?!https?:|\/)([^"]+)"[^>]*>/g, (_, f) => `<style>\n/* ══ ${f} ══ */\n${read(f).trim()}\n</style>`);
  html = html.replace(/<script src="(?!https?:|\/)([^"]+)"><\/script>/g, (_, f) => {
    const raw = readFileSync(join(at, f)), kept = vendor.find((x) => /\.js$/.test(x) && sha256(readFileSync(join(ROOT, 'vendor', x))) === sha256(raw)); if (kept) return `<script src="/vendor/${kept}"></script>`;
    const js = raw.toString('utf8').trim(); if (/<\/script/i.test(js)) fail(f + ' holds a closing script tag in its text'); return `\n<script>\n/* ══ ${f} ══ */\n${js}\n</script>`;
  });
  return html;
}
let page = pageOf(opt('page'));
if (page.includes('/games/bridge.js')) fail('the page already carries this site’s own lines: hand in the page before it was hosted');
if (!/^\s*<!doctype html>/i.test(page)) fail('the page does not begin with <!doctype html>');
for (const m of page.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) if (!/^\/(vendor|games)\/|^https:\/\/beach\.happyseaurchin\.com\//.test(m[1])) fail('it loads ' + m[1] + ', which a hosted game may not');
if (/<link\b[^>]*rel="stylesheet"/.test(page)) fail('it loads a style sheet, which a hosted game may not');
const lines = [];
if (/\blocalStorage\b/.test(page)) lines.push('<script src="/vendor/lz-string.1.5.0.min.js"></script>', '<script src="/games/pack.js"></script>');
if (/\bwindow\.claude\b/.test(page)) { if (!list.mind) fail('it asks for Claude: say what Claude does in it, --mind "…"'); lines.push('<script src="/games/claude.js"></script>'); }
const hosted = once(hostedPage(page), BRIDGE, [BRIDGE, ...lines].join('\n'), 'the bridge line');

/* ── the frames ── */
const image = list.image ? { url: SITE + '/' + list.image, width: 1200, height: 630 } : undefined;
function frame(at) {
  const title = list.title + (at ? ' ' + at : '');
  let html = framePage({ game: GAME, title, what: list.what, by: list.by, image });
  html = once(html, `<script src="/games/frame.js" data-game="${GAME}"></script>`, `<script src="/games/versions.js" data-game="${GAME}"${at ? ` data-version="${at}"` : ''}></script>`, 'the frame line');
  html = once(html, `handed in at files:${GAME} by`, `with more than one version (games/versions.js; versions.json beside this) by`, 'the frame’s own note');
  return at ? once(html, `<meta property="og:url" content="${SITE}/games/${GAME}">`, `<meta property="og:url" content="${SITE}/games/${GAME}/${at}">`, 'its address') : html;
}

/* ── the list, then everything written ── */
const was = has(v), row = { v, from: again ? was.from : from, by: opt('by') || (was && was.by) || 'keel', on: was ? was.on : new Date().toISOString().slice(0, 10), line: opt('line') || was.line, sha256: sha256(page), bytes: bytes(page), hosted: sha256(hosted) };
if (was) list.versions[list.versions.indexOf(was)] = row; else list.versions.push(row);
mkdirSync(join(dir, v), { recursive: true });
writeFileSync(join(dir, v, 'game.html'), hosted);
for (const x of list.versions) { mkdirSync(join(dir, x.v), { recursive: true }); writeFileSync(join(dir, x.v, 'index.html'), frame(x.v)); }
writeFileSync(join(dir, 'index.html'), frame(''));
writeFileSync(listAt, JSON.stringify(list, null, 2) + '\n');
console.log(`\n${list.title} ${v}${row.from ? ', from ' + row.from : ''} — ${row.line}`);
console.log(`  games/${GAME}/${v}/game.html ${bytes(hosted)} bytes, the page ${row.bytes}, sha256 ${row.sha256}`);
console.log(`  games/${GAME}/index.html plays the official one: ${list.official} until versions:${list.by} says otherwise`);
console.log(`  ${list.versions.length} up: ${list.versions.map((x) => x.v).join(', ')}\n`);
