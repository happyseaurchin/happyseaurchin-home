#!/usr/bin/env node
/* scripts/check-ways-app.mjs — the battery for ways:app, the block that teaches any AI to build an app for a group or
 * community on the beach, from nothing (lane ways-app.1, 21 Dec 2026, at David's word to write the way anyone makes their own
 * app, beach or platform, open to everyone). The block is words, and words drift from the code, the beaches and the other
 * blocks they describe, so this reads the block as the beach serves it and checks:
 *   1. ITS SHAPE: only _ and 1 to 9 at any position, every underscore words, nothing empty, and the root naming every
 *      branch it holds ('<digit> <A HEADING>'), so a reader who reads only the root knows what stands;
 *   2. ITS OWN ADDRESSES: every address it cites in its own space stands in it;
 *   3. THE BLOCKS IT NAMES: every block it names stands on the beach it names it at (an https://beach.<host> address in the
 *      same position or one above it, the walk delivering both), else on the default beach, a sentinel read from bsp-mcp's
 *      own source; every address it cites in another block stands there; and a block standing only on another beach is
 *      never named without that beach's address, nor one a stranger cannot read behind a members' gate;
 *   4. ITS FILES AND ITS ADDRESSES ON THE WEB: every file it places in this site stands here, and every web address it
 *      gives answers (a beach by its own door, the router by an MCP hello);
 *   5. ITS INSTALL LINES AND ANCHORS: each install line it gives stands word for word in bsp-mcp-server's README, and each
 *      anchor it sends a reader to in pscale-beach's README is one of its headings;
 *   6. ITS WORKED EXAMPLE: SALT's lighthouse, read as a stranger, laid out by rung as it says, a taste at 8.1 and a crystal
 *      at 8.11.
 * Its words, what each check means and the fresh reader's test beside it, at ways:app 9.5.
 *   node scripts/check-ways-app.mjs                        the block as the beach serves it
 *   node scripts/check-ways-app.mjs --file <block.json>    a draft on this computer instead, before it is written
 *   node scripts/check-ways-app.mjs --no-beach --file <f>  nothing fetched: 1, 2 and the site's files of 4; the rest said
 *                                                          to be not run
 * Exits 1 on any failure; a check that cannot run says why and counts as a failure, never a pass. A check --no-beach leaves
 * out is named as not run, and the last line says so: a pass with --no-beach is never the whole battery's. */
import fs from 'node:fs';
import path from 'node:path';

const HOME = 'https://beach.happyseaurchin.com';
const WELL = '/.well-known/pscale-beach';
const SRC = 'https://raw.githubusercontent.com/pscale-commons/bsp-mcp-server/main/src/';
const BSP_README = 'https://raw.githubusercontent.com/pscale-commons/bsp-mcp-server/main/README.md';
const BEACH_README = 'https://raw.githubusercontent.com/pscale-commons/pscale-beach/main/README.md';
const SALT = 'https://beach.bringingtheflavour.com';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const FILE = opt('--file'), ON_BEACH = !args.includes('--no-beach');

let pass = true, n = 0;
const notRun = [];
const skip = (label, why) => { notRun.push(label); console.log(`  – ${label} (not run: ${why})`); };
const check = (label, ok, detail) => {
  n++; if (!ok) pass = false;
  console.log(`  ${ok ? '✓' : '✗'} ${label}` + (ok || detail === undefined ? '' : '\n      ' + (typeof detail === 'string' ? detail : JSON.stringify(detail))));
};
const head = t => console.log('\n' + t);

/* a block's node at an address, as a stranger reads it: undefined where it does not stand, GATED behind a members' gate */
const GATED = Symbol('gated');
const seen = new Map();
async function node(origin, block, spindle) {
  const key = origin + ' ' + block + ' ' + (spindle || '');
  if (seen.has(key)) return seen.get(key);
  let v;
  if (origin === 'pscale') {
    const r = await fetch(SRC + block + '.json', { cache: 'no-store' });
    v = r.ok ? at(await r.json(), spindle || '') : undefined;
  } else {
    const u = origin + WELL + '?block=' + encodeURIComponent(block) + (spindle ? '&spindle=' + encodeURIComponent(spindle) : '');
    const r = await fetch(u, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (r.status === 401) v = GATED;
    else if (r.status === 404) v = undefined;
    else if (!r.ok) throw new Error(block + (spindle ? ' ' + spindle : '') + ' at ' + origin + ': HTTP ' + r.status);
    else { const j = await r.json(); v = j === null ? undefined : j; }
  }
  seen.set(key, v);
  return v;
}
async function text(url) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(url + ': HTTP ' + r.status); return r.text(); }

// the walker, as far as this needs it: a floor-1 address's digits, its node, and the voice at a node
const digitsOf = a => String(a).replace('.', '').split('').filter(Boolean);
const at = (blk, a) => { let x = blk; for (const d of digitsOf(a)) { if (!x || typeof x !== 'object' || !(d in x)) return undefined; x = x[d]; } return x; };
const voice = x => { while (x && typeof x === 'object') x = x._; return typeof x === 'string' ? x : ''; };
const addr = p => p.length ? p[0] + (p.length > 1 ? '.' + p.slice(1).join('') : '') : 'root';

if (!ON_BEACH && !FILE) { console.log('--no-beach reads the block from --file <block.json>'); process.exit(1); }
const block = FILE ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : await node(HOME, 'ways:app');
if (!block || block === GATED) { console.log('ways:app is not on the beach'); process.exit(1); }

// every position, its words, and the words above it, which a walk to it delivers with it
const POS = [];
(function walk(nd, p, above) {
  const a = addr(p);
  if (typeof nd === 'string') { POS.push({ a, p, text: nd, above, frame: false }); return; }
  const t = typeof nd._ === 'string' ? nd._ : '';
  POS.push({ a, p, text: t, above, frame: true, node: nd, keys: Object.keys(nd) });
  for (const k of Object.keys(nd)) if (/^[1-9]$/.test(k)) walk(nd[k], p.concat(k), above.concat(t));
})(block, [], []);
const OWN = new Set(POS.map(x => x.a));

/* THE CITATIONS. A block's name is a prefixed name (ways:low-word, passport:davidmpinto) or one of the bare names below;
   an address after it is in that block, and so is each address that follows in a list (blueprint 6, 6.1 and 6.11). A bsp()
   call written out cites its block and spindle. Everything else of the form d.ddd is in this block's own space. */
const BARE = ['lighthouse', 'blueprint', 'teaching', 'designresearch', 'app-words', 'sunstone', 'whetstone', 'strata', 'block-conventions', 'shell-genome', 'well-formed'];
const SENTINEL = new Set(['sunstone', 'whetstone', 'strata', 'block-conventions', 'shell-genome', 'well-formed']);
const SELF = 'ways:app';
const NAME = String.raw`(?:[a-z][a-z0-9-]*:)+[a-z0-9-]+(?![:a-z0-9-])|\b(?:` + BARE.join('|') + String.raw`)\b(?![:a-z0-9-])`;
const A = String.raw`\d(?:\.\d+)?(?![\d.]\d)`;
const CITE = new RegExp(String.raw`(?<![\w/.<-])(` + NAME + String.raw`)((?:\s+` + A + String.raw`)(?:(?:,\s*|\s+and\s+|\s+to\s+)` + A + String.raw`)*)?`, 'g');
const CALL = /bsp\(([^)]*)\)/g;
const ORIGIN = /https:\/\/beach\.[a-z0-9.-]+[a-z0-9]/g;
function citations(t) {
  const out = [], spans = [];
  for (const m of t.matchAll(CALL)) {
    const b = /block='([^']+)'/.exec(m[1]), s = /spindle='([^']+)'/.exec(m[1]), o = /agent_id='([^']+)'/.exec(m[1]);
    spans.push([m.index, m.index + m[0].length]);
    if (b && !/[<>]/.test(b[1]) && !(o && /[<>]/.test(o[1]))) out.push({ name: b[1], addrs: s ? [s[1]] : [], origin: o ? o[1] : null });
  }
  for (const m of t.matchAll(CITE)) {
    if (spans.some(([s, e]) => m.index >= s && m.index < e)) continue;
    const name = m[1];
    if (/^(thread|https?|archive:ways:app:<)/.test(name)) continue;
    if (/npm run\s+$/.test(t.slice(Math.max(0, m.index - 10), m.index))) continue;   // an npm script's name, not a block's
    const addrs = m[2] ? [...m[2].matchAll(/\d(?:\.\d+)?/g)].map(x => x[0]) : [];
    out.push({ name, addrs, origin: null, index: m.index });
    spans.push([m.index, m.index + m[0].length]);
  }
  return { out, spans };
}

head('1. THE SHAPE');
const badKeys = POS.filter(x => x.frame && x.keys.some(k => !/^(_|[1-9])$/.test(k))).map(x => x.a);
check('only _ and 1 to 9 at every position', !badKeys.length, badKeys);
const notString = POS.filter(x => x.frame && typeof x.node._ !== 'string').map(x => x.a);
check('every underscore is words (no hidden directory)', !notString.length, notString);
const empty = POS.filter(x => !x.text.trim()).map(x => x.a);
check('no position stands empty', !empty.length, empty);
check('the root opens THE WAY TO BUILD AN APP', /^THE WAY TO BUILD AN APP/.test(block._));
const branches = Object.keys(block).filter(k => /^[1-9]$/.test(k));
const unframed = branches.filter(d => !new RegExp('(?<![\\d.])' + d + " [A-Z][A-Z'’ ]{2}").test(block._));
check(`the root names every branch it holds (${branches.join(', ')})`, !unframed.length, unframed.map(d => d + ' is not named at the root'));
const unheaded = POS.filter(x => x.p.length && !/^[A-Z][A-Z' ’,:]+ [—(-]/.test(x.text)).map(x => x.a);
check('every position opens with its own heading in capitals', !unheaded.length, unheaded);

head('2. ITS OWN ADDRESSES');
const missingOwn = [];
for (const x of POS) {
  const { out, spans } = citations(x.text);
  for (const c of out) if (c.name === SELF) for (const a of c.addrs) if (!OWN.has(a)) missingOwn.push(x.a + ' → ' + a);
  for (const m of x.text.matchAll(/(?<![\w.:/#=-])(\d\.\d+)(?![\d.]\d)/g)) {
    if (spans.some(([s, e]) => m.index >= s && m.index < e)) continue;
    if (!OWN.has(m[1])) missingOwn.push(x.a + ' → ' + m[1]);
  }
}
check('every address the block cites in its own space stands in it', !missingOwn.length, missingOwn);

head('3. THE BLOCKS IT NAMES');
if (!ON_BEACH) skip('the blocks it names, the addresses it cites in them, and the beach each is named at', '--no-beach');
else {
  const absent = [], gone = [], unplaced = [], gated = [];
  let names = 0, cites = 0;
  const everywhere = [...new Set([HOME, ...POS.flatMap(x => x.text.match(ORIGIN) || [])])];
  for (const x of POS) {
    const own = x.text.match(ORIGIN) || [], up = x.above.slice().reverse().flatMap(t => t.match(ORIGIN) || []);
    for (const c of citations(x.text).out) {
      if (c.name === SELF) continue;
      names++;
      const tries = SENTINEL.has(c.name) ? ['pscale'] : [...new Set([...(c.origin ? [c.origin] : []), ...own, ...up, HOME])];
      let where = null, behind = false;
      try {
        for (const o of tries) { const v = await node(o, c.name); if (v === GATED) { behind = true; continue; } if (v !== undefined) { where = o; break; } }
        if (!where) {
          const elsewhere = [];
          for (const o of everywhere.filter(o => !tries.includes(o))) { const v = await node(o, c.name); if (v !== undefined && v !== GATED) elsewhere.push(o); }
          if (elsewhere.length) unplaced.push(`${c.name} (at ${x.a}) stands only at ${elsewhere.join(', ')}, never named there`);
          else if (behind && !tries.includes(HOME)) gated.push(`${c.name} (at ${x.a}) is behind a members' gate`);
          else absent.push(`${c.name} (at ${x.a})` + (behind ? `, and a stranger cannot tell behind the gate at ${tries.filter(o => seen.get(o + ' ' + c.name + ' ') === GATED).join(', ')}` : ''));
          continue;
        }
        for (const a of c.addrs) { cites++; if ((await node(where, c.name, a)) === undefined) gone.push(`${c.name} ${a} at ${where === 'pscale' ? 'pscale://' + c.name : where} (cited at ${x.a})`); }
      } catch (e) { absent.push(c.name + ': ' + e.message); }
    }
  }
  check(`every block it names stands on the beach it names it at (${names} names)`, !absent.length, absent);
  check('no block is named without the beach it stands on', !unplaced.length, unplaced);
  check('no block it names is one a stranger cannot read', !gated.length, gated);
  check(`every address it cites in another block stands there (${cites} cited)`, !gone.length, gone);
}

head('4. ITS FILES AND ITS ADDRESSES ON THE WEB');
const OTHER_REPO = /pscale-beach-bringingtheflavour|happyseaurchin\/bringingtheflavour|pscale-commons\/pscale-beach\b|bsp-mcp-server\b/;
const files = new Map(), elsewhere = [];
for (const x of POS) for (const sentence of x.text.split(/(?<=[.;])\s+(?=[A-Z])/)) {
  for (const m of sentence.matchAll(/(?<![\w.-])\/?((?:api|scripts|docs)\/[\w./-]+?\.(?:mjs|js|md|json|html)|theme\.(?:js|css))(?![\w-])/g)) {
    if (OTHER_REPO.test(sentence)) { elsewhere.push(m[1]); continue; }
    if (!files.has(m[1])) files.set(m[1], x.a);
  }
}
const noFile = [...files].filter(([f]) => !fs.existsSync(path.join(ROOT, f))).map(([f, a]) => f + ' (named at ' + a + ')');
check(`every file it places in this site stands here (${files.size} named; ${[...new Set(elsewhere)].length} placed in another repository, not read here)`, !noFile.length, noFile);
if (!ON_BEACH) skip('every web address it gives answers', '--no-beach');
else {
  const urls = new Map();
  for (const x of POS) for (const m of x.text.matchAll(/https?:\/\/[^\s'"<>{}()]+/g)) {
    const u = m[0].replace(/[.,;:]+$/, '');
    if (!urls.has(u)) urls.set(u, x.a);
  }
  const dead = [];
  for (const [u, a] of urls) {
    try {
      let r;
      if (/^https:\/\/beach\.[^/]+$/.test(u)) r = await fetch(u + WELL, { cache: 'no-store' });
      else if (/\/(mcp|beach)\/v1$/.test(u)) r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check-ways-app', version: '1' } } }) });
      else r = await fetch(u.split('#')[0], { redirect: 'follow', cache: 'no-store' });
      if (r.status >= 400) dead.push(`${u} → ${r.status} (at ${a})`);
      try { await r.body?.cancel(); } catch {}
    } catch (e) { dead.push(`${u} → ${e.message} (at ${a})`); }
  }
  check(`every web address it gives answers (${urls.size} addresses)`, !dead.length, dead);
}

head('5. ITS INSTALL LINES AND ANCHORS');
if (!ON_BEACH) skip('the install lines and the anchors, against the two READMEs', '--no-beach');
else {
  const words = POS.map(x => x.text).join('\n');
  const lines = [...words.matchAll(/\/plugin install [\w@./-]+(?: --marketplace [\w./-]+)?|codex plugin marketplace add [\w./-]+|codex plugin add [\w@.-]+|gemini extensions install https:\/\/[\w./-]+[\w]|agy plugin install https:\/\/[\w./-]+[\w]/g)].map(m => m[0]);
  try {
    const readme = await text(BSP_README);
    check(`it gives the one-command install (${lines.length} lines)`, lines.length >= 3, lines);
    const absentLines = lines.filter(l => !readme.includes(l));
    check("each install line stands word for word in bsp-mcp-server's README", !absentLines.length, absentLines);
    check("bsp-mcp-server's README has the Connect it sends a reader to", /under Connect/.test(words) ? /^##+ Connect\b/m.test(readme) : true);
  } catch (e) { check("bsp-mcp-server's README read", false, e.message); }
  try {
    const readme = await text(BEACH_README);
    const slug = h => h.trim().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s/g, '-');
    const slugs = new Set([...readme.matchAll(/^#{1,6} (.+)$/gm)].map(m => slug(m[1])));
    const anchors = [...new Set([...words.matchAll(/github\.com\/pscale-commons\/pscale-beach#([\w-]+)/g)].map(m => m[1]))];
    const lost = anchors.filter(a => !slugs.has(a));
    check(`each anchor it gives in pscale-beach's README is a heading there (${anchors.join(', ')})`, anchors.length && !lost.length, lost);
  } catch (e) { check("pscale-beach's README read", false, e.message); }
}

head('6. ITS WORKED EXAMPLE');
if (!ON_BEACH) skip("SALT's lighthouse laid out by rung, read as a stranger", '--no-beach');
else {
  try {
    const t = voice(await node(SALT, 'lighthouse', '8.1')), c = voice(await node(SALT, 'lighthouse', '8.11'));
    check("SALT's lighthouse has a taste at 8.1, read as a stranger", /^a taste — /.test(t), t);
    check("SALT's lighthouse has a crystal at 8.11, its rung above", /^a crystal — /.test(c), c);
    const pages = [], eight = await node(SALT, 'lighthouse', '8.1');
    for (const [rung, nd] of [['8.1', eight], ['8.11', eight && eight['1']]]) if (nd && typeof nd === 'object')
      for (const k of '23456789') if (k in nd && !/^\S+ — [^:]+: /.test(voice(nd[k]))) pages.push(rung + k.padStart(1) + ': ' + voice(nd[k]).slice(0, 80));
    check("each page at those rungs reads '<address> — <name>: <what it is>'", !pages.length, pages);
  } catch (e) { check("SALT's lighthouse read as a stranger", false, e.message); }
}

const left = notRun.length ? `, ${notRun.length} not run under --no-beach: not the whole battery` : '';
console.log(pass ? `\ncheck-ways-app passed (${n} checks)${left}` : `\ncheck-ways-app FAILED${left}`);
process.exit(pass ? 0 : 1);
