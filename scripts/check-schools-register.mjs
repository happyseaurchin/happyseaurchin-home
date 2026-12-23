// /factory/schools checked offline: the schools register's viewer opens its lines for the colour's holders and for nobody else,
// and draws them truly. The page is served from this repository as vercel.json's cleanUrls serves it and opened in headless
// Chromium against the REAL beach handler (pscale-beach's scripts/local-beach.mjs on a scratch folder), with the beach's own
// voice and seal served from the same checkout. Every line it reads is made up here, in the shapes schools:keel 8.9 names and in
// the numbers the register holds, each sealed in a colour founded here under throwaway keys, so nothing real is read, written or
// kept. The live beach is never touched: the page's reads of it are answered by the local beach, and every other address is
// refused. The posts' closing days are set from today, so the check does not age. Exits 1 if any check fails. Needs playwright
// and chromium.
//
//   BEACH_DIR=<a pscale-beach checkout> node scripts/check-schools-register.mjs
//   SHOTS=<a folder> also keeps a picture of each view there, every name in it invented
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import Module from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BEACH_DIR = process.env.BEACH_DIR || resolve(ROOT, '..', 'pscale-beach');
if (!existsSync(join(BEACH_DIR, 'scripts', 'local-beach.mjs'))) { console.error('set BEACH_DIR to a pscale-beach checkout'); process.exit(2); }
let passed = 0, failed = 0;
const SHOTS = process.env.SHOTS || '';
const shot = (page, name, full) => SHOTS ? page.screenshot({ path: join(SHOTS, name + '.png'), fullPage: !!full }) : null;
const ok = (label, cond, detail) => { if (cond) { passed++; console.log('  ✓ ' + label); } else { failed++; console.error('  ✗ ' + label + (detail === undefined ? '' : ' — ' + String(detail).slice(0, 300))); } };

// ── the beach's seal in node, with the site's vendored libraries ──
const resolveName = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request === 'tweetnacl') return join(ROOT, 'vendor/nacl-fast.min.js');
  if (request === 'hash-wasm') return join(ROOT, 'vendor/argon2.umd.min.js');
  return resolveName.call(this, request, parent, ...rest);
};
const tmp = mkdtempSync(join(tmpdir(), 'check-schools-'));
writeFileSync(join(tmp, 'seal.cjs'), readFileSync(join(BEACH_DIR, 'button/seal.js'), 'utf8'));
const S = require(join(tmp, 'seal.cjs'));

// ── a local beach, the real handler on a scratch folder ──
const LOCAL = 'http://127.0.0.1:8895', WIRE = LOCAL + '/.well-known/pscale-beach';
const dir = mkdtempSync(join(tmpdir(), 'check-schools-beach-'));
const beachProc = spawn('node', [join(BEACH_DIR, 'scripts', 'local-beach.mjs'), '--dir', dir, '--port', '8895', '--origin', 'schools.register.test'], { stdio: ['ignore', 'ignore', 'inherit'] });
async function up() { for (let i = 0; i < 80; i++) { try { if ((await fetch(WIRE)).status < 500) return true; } catch {} await new Promise((r) => setTimeout(r, 250)); } return false; }
const post = async (block, body) => {
  const r = await fetch(WIRE + '?block=' + encodeURIComponent(block), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ spindle: '', ...body }) });
  if (!r.ok) throw new Error('seeding ' + block + ': ' + r.status + ' ' + (await r.text()).slice(0, 200));
};

// ── the site, served as cleanUrls serves it ──
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.pdf': 'application/pdf' };
function find(url) {
  const p = decodeURIComponent(url.split('?')[0]).replace(/\/+$/, '') || '/';
  for (const t of [p, p + '.html', join(p, 'index.html')]) { const f = join(ROOT, t); if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) return f; }
  return null;
}
const server = http.createServer((req, res) => {
  const f = find(req.url);
  if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const SITE = 'http://127.0.0.1:' + server.address().port;

// ── the made-up register, in schools:keel's shape: places, areas and as many lines as it holds, every name invented ──
const W_ADA = 'ledger-heron-quiet-tide-31', W_BOB = 'salt-meadow-copper-72', W_CY = 'larch-signal-pebble-09';
const COLOUR = 'colour:schools', BLOCK = 'schools:keel';
const SHAPE = {
  1: ['ALDERTON — a made-up town, one sealed line each', [['South Alderton, the council\'s localities: the schools of A1 and A2.', 9], ['East Alderton, the council\'s locality C.', 8], ['North Alderton: the schools of A5.', 8], ['Alderton\'s colleges for 14 to 19: made up.', 3]]],
  2: ['BRACKENFORD, NORTH AND CENTRE — made up', [['Upper Brackenford, the city\'s far north.', 7], ['Mossgate and Fernhill: the Mossgate constituency.', 7], ['The centre with Larkside, in the Larkside constituency.', 9]]],
  3: ['BRACKENFORD, SOUTH, WEST AND EAST — made up', [['Brackenford Heath, in the Heath constituency.', 6], ['Millbrook, Ashdown and Quarry Bank: the Quarry constituency.', 9], ['The east: Tilling and Wych, in the Wych constituency.', 7]]],
  4: ['CORLEY — made up', [['North and east Corley, with Pell.', 6], ['Independent schools in and near Corley.', 3]]],
  5: ['SUPPLY AGENCIES — made up', [['Alderton\'s supply agencies.', 6], ['Brackenford\'s supply agencies.', 6], ['More agencies: one line each.', 3]]],
  7: ['POSTS — made up: one sealed line each', [['Alderton and nearby.', 5], ['Brackenford and nearby.', 4], ['Rural places elsewhere, temporary.', 3], ['Rural places elsewhere, permanent.', 3]]],
};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayFrom = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const said = (d) => d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear();
// the ladder's words as the register writes them, each with the mark the page should give it
const WORDS = [
  ['sent', 'sent · 15 Dec 2026, 19:46 UTC: \'A made-up subject\' with the CV attached, in round 1 (6.1); thread 1a2b3c4d5e6f7081. No answer by 21 Dec 2026'],
  ['waiting', 'not yet contacted (15 Dec 2026)'],
  ['sent', 'queued · 21 Dec 2026 by keel: a made-up subject; thread 1a2b3c4d5e6f7082'],
  ['waiting', 'not yet contacted (15 Dec 2026)'],
  ['declined', 'declined · 16 Dec 2026, 08:09 UTC, a made-up no written by hand: nothing at present; keep looking. The line rests'],
  ['bounced', 'bounced · 15 Dec 2026: refused at once by a made-up server (550 5.4.1). The line rests until another door is found'],
  ['sent', 'sent · 23 Dec 2026, 13:44 UTC, by keel: a made-up subject; thread 1a2b3c4d5e6f7083'],
  ['resting', 'resting · a made-up file archived'],
  ['waiting', 'not yet contacted (15 Dec 2026)'],
];
const LINES = [], PARTS = [];
for (const br of ['1', '2', '3', '4', '5']) SHAPE[br][1].forEach(([, n], h) => { for (let r = 1; r <= n; r++) LINES.push({ br, h: h + 1, addr: br + '.' + (h + 1) + r }); });
LINES.forEach((l, i) => {
  const agency = l.br === '5', [mark, words] = WORDS[i % WORDS.length];
  l.name = 'Quillfeather ' + (agency ? 'Agency ' : 'School ') + (i + 1); l.mark = mark; l.door = 'office' + (i + 1) + '@made-up.example'; l.words = words;
  l.tel = '01632 960' + String(100 + i);
});
// one that answered and waits on David, one with no address, one at work, and one whose words try to be a page
const byAddr = (a) => LINES.find((l) => l.addr === a);
Object.assign(byAddr('5.13'), { mark: 'replied', words: 'replied · 22 Dec 2026: a made-up consultant offers a call; answered 23 Dec by the desk. Her made-up form waits on David. Before that, sent · 21 Dec 2026' });
Object.assign(byAddr('5.21'), { mark: 'phone', door: '', words: 'not yet contacted; the telephone stands. New' });
Object.assign(byAddr('5.22'), { mark: 'phone', door: '', words: 'not yet contacted; the telephone stands. New' });
Object.assign(byAddr('2.11'), { mark: 'working', words: 'working · 5 Jan 2027: a made-up day a week' });
Object.assign(byAddr('1.12'), { name: 'Quillfeather <img src=x onerror="window.__bad=1"> School' });
LINES.forEach((l) => {
  l.text = l.name + ' — 1 Made-up Road, Testville TE1 1ST; ' + (l.br === '5' ? 'a made-up branch' : 'academy, secondary; a made-up trust') + '. DOOR: ' + (l.door ? l.door : 'no email found') + '; tel ' + l.tel + '; made-up.sch.uk.' +
    (l.br === '5' ? ' COVERS: made-up places. HISTORY: none. STAGE: ' : ' HEAD: A Made-up Head (council list). STATUS: ') + l.words + '. SOURCE: a made-up list.';
});
// the posts: closing yesterday, today, tomorrow and on, one with no date, one applied for, one whose link is no link
const CLOSE = [-1, 0, 1, 7, null, 12, 12, 12, 19, 3, 26, 33, 12, 19, 33];
SHAPE['7'][1].forEach(([, n], h) => { for (let r = 1; r <= n; r++) PARTS.push({ h: h + 1, addr: '7.' + (h + 1) + r }); });
PARTS.forEach((p, i) => {
  p.temp = p.h === 3 || (p.h < 3 && i % 2 === 0); p.days = CLOSE[i]; p.name = 'Postfeather College ' + (i + 1); p.applied = i === 3; p.bad = i === 5;
  const by = p.days === null ? 'no date given' : said(dayFrom(p.days)) + ', ' + (p.days === 0 ? '23:59' : i % 3 ? '09:00' : 'midday');
  p.text = p.name + ' — Testville TE' + (i + 2) + ' 2ND' + (i === 6 ? ', a rural place' : '') + '; ' + (p.temp ? 'temporary' : 'permanent') + ': a made-up maths post, full time. CLOSES: ' + by + '. STARTS: ' + (i % 2 ? 'April 2027' : 'as soon as possible') +
    '. PAY: £1 to £2 a day. LINK: ' + (p.bad ? 'javascript:window.__bad=1' : 'https://example.org/made-up/post-' + (i + 1)) + '. STATUS: ' + (p.applied ? 'applied · 23 Dec 2026, by keel' : 'open · not applied for, 23 Dec 2026') + '. SOURCE: a made-up site.';
});
const TOLD = { 6: ['ROUND 1 — a made-up round, kept for its holders'], 8: ['PURPOSE — a made-up law, kept for its holders', 'TRACK — a second made-up law'], 9: ['THE CV — a made-up packet, kept for its holders'] };

const { chromium } = require('playwright');
let browser;
try {
  if (!await up()) throw new Error('the local beach did not start');
  const [pA, pB, pC] = await Promise.all([S.pair(W_ADA, 'happyseaurchin'), S.pair(W_BOB, 'bob'), S.pair(W_CY, 'cy')]);
  await post('passport:happyseaurchin', { content: { _: 'A made-up holder standing where David stands', 9: S.published(pA) }, new_lock: W_ADA });
  await post('passport:bob', { content: { _: 'BOB, a made-up holder', 9: S.published(pB) }, new_lock: W_BOB });
  await post('passport:cy', { content: { _: 'CY, made up, holding no copy', 9: S.published(pC) }, new_lock: W_CY });
  // the colour, as the keeper's door founds one: a fresh key, a copy for each holder sealed to their published half, turn 1 at 1
  const K = await S.group.key();
  const wraps = [await S.group.wrap(K, 'happyseaurchin', S.published(pA)['2']), await S.group.wrap(K, 'bob', S.published(pB)['2'])];
  await post(COLOUR, { content: { _: 'COLOUR — schools, made up for the check', 1: await S.colour.turn(K, wraps) }, new_lock: 'a-made-up-keeper-lock' });
  const seal = (t) => S.colour.seal(t, COLOUR, '1', K);
  const reg = { _: 'SCHOOLS — a made-up register for the check' };
  for (const br of Object.keys(SHAPE)) { reg[br] = { _: SHAPE[br][0] }; SHAPE[br][1].forEach(([w], h) => { reg[br][h + 1] = { _: w }; }); }
  for (const l of LINES) reg[l.br][l.h][l.addr.slice(-1)] = await seal(l.text);
  for (const p of PARTS) reg[7][p.h][p.addr.slice(-1)] = await seal(p.text);
  for (const t of Object.keys(TOLD)) { reg[t] = { _: 'TOLD — a made-up heading' }; for (let i = 0; i < TOLD[t].length; i++) reg[t][i + 1] = await seal(TOLD[t][i]); }
  await post(BLOCK, { content: reg, new_lock: 'a-made-up-keel-lock' });
  const TOTAL = LINES.length + PARTS.length;

  browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const sent = [];                              // every request the page sends that is not a read
  const offsite = [];
  const open = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1280, height: 900 }, colorScheme: opts.dark ? 'dark' : 'light' });
    await ctx.route('**/*', async (route) => {
      const q = route.request(), u = q.url();
      if (u.startsWith(SITE)) return route.continue();
      if (q.method() !== 'GET' && q.method() !== 'HEAD' && q.method() !== 'OPTIONS') sent.push(q.method() + ' ' + u);
      const w = /^https:\/\/beach\.happyseaurchin\.com(\/\.well-known\/pscale-beach.*)$/.exec(u);
      if (w) { const r = await route.fetch({ url: LOCAL + w[1] }); return route.fulfill({ response: r }); }
      const m = /^https:\/\/beach\.happyseaurchin\.com\/button\/((?:vendor\/)?[a-z0-9.-]+\.js)$/.exec(u);
      if (m && existsSync(join(BEACH_DIR, 'button', m[1]))) return route.fulfill({ status: 200, contentType: 'text/javascript', body: readFileSync(join(BEACH_DIR, 'button', m[1])) });
      offsite.push(u);
      return route.abort();                     // no live beach, no other address
    });
    const page = await ctx.newPage();
    page.errors = []; page.on('pageerror', (e) => page.errors.push(e.message));
    page.answers = []; page.asked = [];
    page.on('dialog', async (d) => { page.asked.push(d.message()); const a = page.answers.shift(); if (a === undefined) await d.dismiss(); else await d.accept(a); });
    await page.goto(SITE + '/factory/schools');
    await page.waitForFunction(() => /sealed|opened|could not/.test(document.getElementById('sealLine').textContent) || !document.getElementById('book').hidden, null, { timeout: 20000 });
    return { ctx, page };
  };
  const text = (page) => page.evaluate(() => document.body.innerText);
  const leaked = (t) => (t.match(/Quillfeather|Postfeather|made-up\.example|kept for its holders|waits on David/g) || []).length;
  const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  console.log('\na stranger: no key');
  let { ctx, page } = await open();
  let t = await text(page);
  ok('every line stands sealed, and the page says how many', (await page.textContent('#sealLine')).includes(TOTAL + ' lines') && /stand sealed in colour:schools, turn 1/.test(await page.textContent('#sealLine')), await page.textContent('#sealLine'));
  ok('no name, door, answer, round or law reaches the page', leaked(t) === 0 && !/Quillfeather|Postfeather|made-up\.example|kept for its holders/.test(await page.content()), leaked(t));
  ok('the open shape stands: six branches, each with its count', (await page.$$eval('.seal-map > li', (l) => l.length)) === 6 && t.includes('Brackenford, north and centre') && t.includes('Posts'));
  ok("the colour's holders are named as the beach has them", (await page.textContent('#keyNote')).includes('happyseaurchin, bob') && (await page.textContent('#holders')).includes('happyseaurchin, bob'));
  ok('the book stays shut', await page.isHidden('#book'));
  ok('the footer says the page carries no line', (await page.textContent('#foot')).includes('this page carries none of them'));
  await shot(page, 'stranger-1280', true);

  console.log('\na wrong key');
  page.answers.push('happyseaurchin', 'not-the-word', 'not-the-word-either');
  await page.click('#putKey');
  await page.waitForFunction(() => !/opening/.test(document.getElementById('keyNote')?.textContent || 'opening'), null, { timeout: 30000 });
  ok('it is refused in words, and nothing opens', /does not derive|not the one|not opened/.test(await page.textContent('#keyNote')) && await page.isHidden('#book') && leaked(await text(page)) === 0, await page.textContent('#keyNote'));
  ok('no wrong key is kept on the device', !(await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage)))).includes('not-the-word'));
  ok('no script error', page.errors.length === 0, page.errors.join(' | '));
  await ctx.close();

  console.log("\na holder's key");
  ({ ctx, page } = await open());
  page.answers.push('happyseaurchin', W_ADA);
  await page.click('#putKey');
  await page.waitForSelector('#book:not([hidden])', { timeout: 30000 });
  ok('every line opens, and the seal goes', await page.isHidden('#seal') && (await page.textContent('#openedas')) === TOTAL + ' lines opened here for happyseaurchin', await page.textContent('#stamp'));
  ok('a box stands for every school and agency, in its place and area', (await page.$$eval('#wall .mk', (l) => l.length)) === LINES.length && (await page.$$eval('#wall .leaf', (l) => l.length)) === 4 && (await page.$$eval('#wall .area', (l) => l.length)) === 15);
  const heads = await page.$$eval('#wall .area p', (l) => l.map((x) => x.textContent));
  ok("an area's name stops before what explains it", heads[0] === 'South Alderton' && heads[5] === 'Mossgate and Fernhill' && heads.includes('The centre with Larkside') && heads.includes('North and east Corley, with Pell'), heads.join(' | '));
  const count = (m) => LINES.filter((l) => l.mark === m).length;
  const tiles = Object.fromEntries(await page.$$eval('#tiles .tile', (l) => l.map((x) => [x.dataset.mark, +x.querySelector('b').textContent])));
  const want = Object.fromEntries(['waiting', 'phone', 'sent', 'replied', 'working', 'declined', 'bounced', 'resting'].map((m) => [m, count(m)]));
  ok('each mark is the ladder word that opens its status, and is counted', JSON.stringify(tiles) === JSON.stringify(want), JSON.stringify(tiles) + ' for ' + JSON.stringify(want));
  const wrote = LINES.filter((l) => ['sent', 'replied', 'working', 'declined', 'bounced'].includes(l.mark)).length, back = LINES.filter((l) => ['replied', 'working', 'declined'].includes(l.mark)).length;
  const standing = await page.textContent('#stand');
  ok('the standing line counts who was written to and who answered', standing.startsWith(wrote + ' of ' + LINES.length + ' schools and agencies written to, ' + back + ' answered.'), standing);
  const waits = await page.textContent('#now .waits');
  ok('what waits on David is said to him, and only that', waits.startsWith('Waiting on you') && waits.includes('Her made-up form waits on you') && !waits.includes('Before that') && (await page.$$eval('#now .waits li', (l) => l.length)) === 1, waits);
  ok('the lines with no address are gathered with a number to ring', /2 lines that only a phone call/.test(await page.textContent('#now')) && (await page.$$eval('#now a.tel', (l) => l.map((x) => x.getAttribute('href')))).includes('tel:+44' + byAddr('5.21').tel.replace(/\D/g, '').slice(1)));
  await page.waitForTimeout(400);
  await shot(page, 'holder-1280', true);

  await page.click('#wall [data-line="5.13"]');
  let line = await page.textContent('#card');
  ok('a box opens its line whole', line.includes(byAddr('5.13').name) && line.includes('a made-up consultant offers a call') && line.includes('made-up places') && await page.isVisible('#card'), line);
  await shot(page, 'line-1280');
  await page.click('#card [data-close]');
  await page.click('#wall [data-line="1.11"]');
  ok('an email named by its thread opens in Gmail, and a number rings', (await page.$$eval('#card a', (l) => l.map((x) => x.href))).includes('https://mail.google.com/mail/#all/thread-f:' + BigInt('0x1a2b3c4d5e6f7081')) && (await page.$$eval('#card a.tel', (l) => l.length)) === 1, await page.$$eval('#card a', (l) => l.map((x) => x.href).join(' ')));
  await page.keyboard.press('Escape');
  ok("a line's own words are never read as the page's", (await page.evaluate(() => window.__bad)) === undefined && (await page.$$eval('#book img', (l) => l.length)) === 0 && (await text(page)).includes('Quillfeather <img src=x') === false && (await page.getAttribute('#wall [data-line="1.12"]', 'aria-label')).includes('<img src=x'));

  await page.click('#tiles [data-mark="bounced"]');
  ok('a mark chosen shows its lines alone and dims the rest', (await page.$$eval('#list .row', (l) => l.length)) === count('bounced') && (await page.$$eval('#wall .mk:not(.dim)', (l) => l.length)) === count('bounced') && (await page.textContent('#count')).startsWith(count('bounced') + ' of ' + LINES.length), await page.textContent('#count'));
  await page.click('#tiles [data-mark="bounced"]');
  await page.fill('#q', 'quillfeather school 7 ');
  await page.fill('#q', 'office7@');
  ok('find narrows to a word in the line', (await page.$$eval('#list .row', (l) => l.length)) === 1, await page.textContent('#count'));
  await page.click('#clear');
  ok('…and clearing brings every line back, folded by place', (await page.$$eval('#list .row', (l) => l.length)) === LINES.length && (await page.$$eval('#list details[open]', (l) => l.length)) === 0);

  const live = PARTS.filter((p) => p.days === null || p.days >= 0), gone = PARTS.length - live.length;
  const order = await page.$$eval('#plist > ul', (uls) => uls.map((u) => [...u.querySelectorAll('.post')].map((x) => x.querySelector('h4').textContent)));
  const wantOrder = [true, false].map((k) => live.filter((p) => p.temp === k).sort((a, b) => (a.days ?? -9) - (b.days ?? -9)).map((p) => p.days));
  const gotOrder = order.map((l) => l.map((n) => PARTS.find((p) => n.startsWith(p.name + ' ')).days));
  ok('the open posts stand temporary first, each in the order it closes', JSON.stringify(gotOrder) === JSON.stringify(wantOrder), JSON.stringify(gotOrder) + ' for ' + JSON.stringify(wantOrder));
  ok('a post whose day has passed is folded away as closed', (await page.textContent('.closed-posts summary')).startsWith(gone + ' post'), await page.textContent('.closed-posts summary'));
  const near = await page.$$eval('.post .by span', (l) => l.map((x) => x.textContent));
  ok('each says how long is left', near.includes('today') && near.includes('tomorrow') && near.includes('in 7 days') && near.includes('no date given'), near.join(', '));
  ok('one applied for says so', (await page.$$eval('.tag.applied', (l) => l.length)) === 1);
  const links = await page.$$eval('.post .go a', (l) => l.map((x) => [x.getAttribute('href'), x.rel]));
  ok('every advert is a plain https link that tells its site nothing, and what is not one is no link', links.length === PARTS.length - 1 && links.every(([h, r]) => h.startsWith('https://example.org/made-up/') && /noreferrer/.test(r)), JSON.stringify(links.slice(0, 2)));
  const busy = PARTS.filter((p) => p.days === 12).length;
  const d12 = dayFrom(12), key = d12.getFullYear() + '-' + String(d12.getMonth() + 1).padStart(2, '0') + '-' + String(d12.getDate()).padStart(2, '0');
  ok('the calendar marks a pip for each post on its day', (await page.$$eval('#cal [data-day="' + key + '"] .pip', (l) => l.length)) === busy && (await page.$$eval('#cal .today', (l) => l.length)) === 1);
  await page.click('#cal [data-day="' + key + '"]');
  ok('a day pressed shows its posts alone', (await page.$$eval('#plist > ul .post', (l) => l.length)) === busy);
  await page.click('#cal [data-day="' + key + '"]');
  await page.click('#near .chip:nth-child(4)');
  ok('a place chosen shows its posts alone, the rural ones together', (await page.textContent('#near .chip.on')).startsWith('Rural places elsewhere') && (await page.$$eval('#plist > ul .post', (l) => l.length)) === live.filter((p) => p.h >= 3).length, await page.textContent('#near .chip.on'));
  await page.click('#near .chip:nth-child(1)');
  ok("the rounds, the packet and the law show for a holder, sealed as they are", (await page.$$eval('#words details', (l) => l.length)) === 3 && /The CV\./.test(await page.textContent('#words')) && (await page.textContent('#words')).includes('kept for its holders'));
  ok('the page sent nothing to the beach', sent.length === 0, sent.join(' | '));
  ok('the key is never kept in plain text', !(await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage, sessionStorage)))).includes(W_ADA));
  ok("the page's own folds keep their names under the site's fewer words", (await page.$$eval('.wf-more', (l) => l.length)) === 0 && await page.isVisible('#now summary'));
  ok('no sideways scroll at 1280', (await sideways(page)) <= 0, await sideways(page));
  ok('no script error', page.errors.length === 0, page.errors.join(' | '));

  console.log('\nthe same device again');
  page.asked.length = 0;
  await page.reload();
  await page.waitForSelector('#book:not([hidden])', { timeout: 30000 });
  ok('the lines open again with no question', page.asked.length === 0 && (await page.$$eval('#wall .mk', (l) => l.length)) === LINES.length, page.asked.join(' | '));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  ok('no sideways scroll on a phone', (await sideways(page)) <= 0, await sideways(page));
  await shot(page, 'holder-390', true);
  await page.click('#wall [data-line="5.13"]');
  await shot(page, 'line-390');
  await page.click('#card [data-close]');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(300);
  await shot(page, 'holder-390-dark', true);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(300);
  await shot(page, 'holder-1280-dark', true);
  ok('the dark repaints with no script error', page.errors.length === 0, page.errors.join(' | '));
  await ctx.close();

  console.log('\nanother holder, and a key the colour keeps no copy for');
  ({ ctx, page } = await open());
  page.answers.push('bob', W_BOB);
  await page.click('#putKey');
  await page.waitForSelector('#book:not([hidden])', { timeout: 30000 });
  ok('for another holder the same card says whom it waits on', /^Waiting on David.*form waits on David$/.test(await page.textContent('#now .waits')), await page.textContent('#now .waits'));
  await ctx.close();
  ({ ctx, page } = await open());
  page.answers.push('cy', W_CY);
  await page.click('#putKey');
  await page.waitForFunction(() => /keeps no copy|do not open/.test(document.getElementById('keyNote')?.textContent || ''), null, { timeout: 30000 });
  ok('cy is told the colour keeps no copy for them, and who holds it', /keeps no copy for cy: its holders at turn 1 are happyseaurchin, bob/.test(await page.textContent('#keyNote')), await page.textContent('#keyNote'));
  ok('…and nothing opens', leaked(await text(page)) === 0 && await page.isHidden('#book'));
  ok('no script error', page.errors.length === 0, page.errors.join(' | '));
  await ctx.close();

  ok('no live beach was reached', offsite.every((u) => !/beach\.happyseaurchin\.com/.test(u)), offsite.filter((u) => /beach\./.test(u)).join(' | '));
} catch (e) {
  failed++; console.error('  ✗ ' + ((e && e.stack) || e));
} finally {
  if (browser) await browser.close();
  server.close();
  beachProc.kill(); rmSync(dir, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`\nthe schools register: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
