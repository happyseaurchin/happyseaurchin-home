// /factory/festival checked offline: the festival register's viewer opens its rows for the colour's holders and for nobody else.
// The page is served from this repository as vercel.json's cleanUrls serves it and opened in headless Chromium against the REAL
// beach handler (pscale-beach's scripts/local-beach.mjs on a scratch folder), with the beach's own voice and seal served from the
// same checkout. Every block it reads is made up here: a register of invented people in the shape festival-of-maths:keel 8.9
// names, each row sealed in a colour founded here, under throwaway keys, so nothing real is read, written or kept. The live beach
// is never touched: the page's reads of it are answered by the local beach, and every other address is refused. Exits 1 if any
// check fails. Needs playwright and chromium.
//
//   BEACH_DIR=<a pscale-beach checkout> node scripts/check-festival-register.mjs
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
const tmp = mkdtempSync(join(tmpdir(), 'check-festival-'));
writeFileSync(join(tmp, 'seal.cjs'), readFileSync(join(BEACH_DIR, 'button/seal.js'), 'utf8'));
const S = require(join(tmp, 'seal.cjs'));

// ── a local beach, the real handler on a scratch folder ──
const LOCAL = 'http://127.0.0.1:8894', WIRE = LOCAL + '/.well-known/pscale-beach';
const dir = mkdtempSync(join(tmpdir(), 'check-festival-beach-'));
const beachProc = spawn('node', [join(BEACH_DIR, 'scripts', 'local-beach.mjs'), '--dir', dir, '--port', '8894', '--origin', 'festival.register.test'], { stdio: ['ignore', 'ignore', 'inherit'] });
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

// ── the made-up register: invented people in festival-of-maths:keel 8.9's shape, across the status ladder ──
const W_ADA = 'ledger-heron-quiet-tide-31', W_BOB = 'salt-meadow-copper-72', W_CY = 'larch-signal-pebble-09';
const COLOUR = 'colour:festival-of-maths';
const BRANCH = ['CHAMPIONS', 'ANCHORS', 'VOICES', 'LEARNING', 'POLICY', 'FESTIVAL MAKERS', 'FUNDERS'];
const LADDER = ['candidate', 'drafted', 'sent', 'replied', 'arrived', 'held', 'rests'];
const PEOPLE = [];
BRANCH.forEach((b, i) => { for (let k = 0; k < (i === 6 ? 2 : 3); k++) PEOPLE.push({ branch: String(i + 1), n: PEOPLE.length + 1 }); });
PEOPLE.forEach((p, i) => {
  p.name = 'Testperson ' + String.fromCharCode(65 + i) + ' Quillfeather';
  p.status = LADDER[i % LADDER.length];
  p.stance = ['local (Testville)', 'national', 'international'][i % 3];
  p.line = p.name + ' — Testville; a made-up ' + BRANCH[+p.branch - 1].toLowerCase() + ' kind; invented for the check, ' + (i + 1) + ' of ' + PEOPLE.length + '. ROLE: a made-up part ' + (i + 1) +
    '. STANCE: ' + p.stance + '. DOOR: a made-up contact form. STATUS: ' + p.status + ' (8 Dec 2026). SOURCE: example.org/made-up/' + (i + 1);
});

const { chromium } = require('playwright');
let browser;
try {
  if (!await up()) throw new Error('the local beach did not start');
  const [pA, pB, pC] = await Promise.all([S.pair(W_ADA, 'ada'), S.pair(W_BOB, 'bob'), S.pair(W_CY, 'cy')]);
  await post('passport:ada', { content: { _: 'ADA, a made-up holder', 9: S.published(pA) }, new_lock: W_ADA });
  await post('passport:bob', { content: { _: 'BOB, a made-up holder', 9: S.published(pB) }, new_lock: W_BOB });
  await post('passport:cy', { content: { _: 'CY, made up, holding no copy', 9: S.published(pC) }, new_lock: W_CY });
  // the colour, as the keeper's door founds one: a fresh key, a copy for each holder sealed to their published half, turn 1 at 1
  const K = await S.group.key();
  const wraps = [await S.group.wrap(K, 'ada', S.published(pA)['2']), await S.group.wrap(K, 'bob', S.published(pB)['2'])];
  await post(COLOUR, { content: { _: 'COLOUR — festival-of-maths, made up for the check', 1: await S.colour.turn(K, wraps) }, new_lock: 'a-made-up-keeper-lock' });
  // the register: seven branches, each with its two headings, every row sealed in the colour's turn 1; 8 and 9 open
  const reg = { _: 'FESTIVAL OF NUMBERS — a made-up register for the check', 8: { _: 'THE FACTORY — made up: how the register is worked' }, 9: 'THE PACKET — made up: what every email carries, with a link https://example.org/made-up' };
  for (let s = 1; s <= 8; s++) reg[8][s] = 'STEP ' + s + ' — a made-up step of the factory';
  BRANCH.forEach((b, i) => { reg[i + 1] = { _: b + ' — a made-up law for who, door and ask', 1: { _: 'IN CONVERSATION — doors knocked on' }, 2: { _: 'FOUND — sourced candidates' } }; });
  for (const p of PEOPLE) {
    const node = reg[p.branch][2]; let r = 1; while (node[r]) r++;
    node[r] = await S.colour.seal(p.line, COLOUR, '1', K);
    p.addr = p.branch + '.2' + r;
  }
  await post('festival-of-maths:keel', { content: reg, new_lock: 'a-made-up-keel-lock' });

  browser = await chromium.launch();
  const sent = [];                              // every request the page sends that is not a read
  const offsite = [];
  const open = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1280, height: 900 }, colorScheme: opts.dark ? 'dark' : 'light', reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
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
    page.errors = [];
    page.on('pageerror', (e) => page.errors.push(e.message));
    page.answers = [];
    page.asked = [];
    page.on('dialog', async (d) => { page.asked.push(d.message()); const a = page.answers.shift(); if (a === undefined) await d.dismiss(); else await d.accept(a); });
    await page.goto(SITE + '/factory/festival');
    await page.waitForFunction(() => /sealed|opened|could not/.test(document.getElementById('sealLine').textContent), null, { timeout: 20000 });
    return { ctx, page };
  };
  const text = (page) => page.evaluate(() => document.body.innerText);
  const named = (t) => PEOPLE.filter((p) => t.includes(p.name)).length;
  const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  console.log('\na stranger: no key');
  let { ctx, page } = await open();
  let t = await text(page);
  ok('every row stands sealed, and the page says how many', (await page.textContent('#sealLine')).includes(PEOPLE.length + ' rows') && /stand sealed in colour:festival-of-maths, turn 1/.test(await page.textContent('#sealLine')), await page.textContent('#sealLine'));
  ok('no invented name, door or role reaches the page', named(t) === 0 && !t.includes('made-up contact form') && !t.includes('a made-up part'), named(t));
  ok('the open shape stands: seven branches, each with its count', (await page.$$eval('.seal-map > li', (l) => l.length)) === 7 && t.includes('Champions') && t.includes('Festival makers'));
  ok("the colour's holders are named as the beach has them", (await page.textContent('#keyNote')).includes('ada, bob') && (await page.textContent('#holders')).includes('ada, bob'));
  ok('the register, its dials and its words stay hidden', await page.isHidden('#wrap') && await page.isHidden('#band') && await page.isHidden('#words'));
  ok('the footer says the page carries no row', (await page.textContent('#foot')).includes('this page carries none of them'));
  await shot(page, 'stranger-1280');

  console.log('\na wrong key');
  page.answers.push('ada', 'not-the-word', 'not-the-word-either');
  await page.click('#putKey');
  await page.waitForFunction(() => !/opening/.test(document.getElementById('keyNote')?.textContent || 'opening'), null, { timeout: 30000 });
  ok('it is refused in words', /does not derive|not the one|not opened/.test(await page.textContent('#keyNote')), await page.textContent('#keyNote'));
  ok('…asked for twice, and nothing opens', page.asked.filter((m) => /^(Enter the key|That key is not)/.test(m)).length === 2 && named(await text(page)) === 0 && await page.isHidden('#wrap'), page.asked.join(' | '));
  ok('no wrong key is kept on the device', !(await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage)))).includes('not-the-word'));
  ok('no script error', page.errors.length === 0, page.errors.join(' | '));
  await ctx.close();

  console.log("\na holder's key");
  ({ ctx, page } = await open());
  page.answers.push('ada', W_ADA);
  await page.click('#putKey');
  await page.waitForSelector('#wrap:not([hidden])', { timeout: 30000 });
  t = await text(page);
  ok('every row opens', named(t) === PEOPLE.length && (await page.textContent('#count')).startsWith(PEOPLE.length + ' of ' + PEOPLE.length), named(t) + ' · ' + await page.textContent('#count'));
  ok('the seal says they opened for ada', /opened here for ada/.test(await page.textContent('#sealLine')), await page.textContent('#sealLine'));
  const p0 = PEOPLE[2];
  const cells = await page.$$eval('#row-' + p0.addr.replace('.', '-') + ' td', (td) => td.map((x) => x.innerText.trim()));
  ok('a row splits on 8.9\'s labels into its cells', cells[0].startsWith(p0.name) && cells[1] === 'Testville' && cells[2].startsWith('a made-up') && cells[3] === 'a made-up part 3' && cells[4] === p0.stance && cells[5] === 'a made-up contact form' && cells[6].toLowerCase().startsWith(p0.status) && cells[6].includes('8 Dec 2026'), JSON.stringify(cells));
  const tiles = await page.$$eval('#tiles .tile', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const want = LADDER.map((s) => PEOPLE.filter((p) => p.status === s).length + ' ' + s);
  ok('the ladder counts every status', JSON.stringify(tiles.map((x) => x.toLowerCase())) === JSON.stringify(want), JSON.stringify(tiles));
  ok('a dial stands for each branch', (await page.$$eval('#band .dial', (l) => l.length)) === 7);
  await page.waitForTimeout(3000);
  await shot(page, 'holder-1280', true);
  await page.click('#row-' + p0.addr.replace('.', '-'));
  ok('a row opens to its whole line, why them and its source', /Why them:/.test(await page.textContent('tr.x')) && (await page.getAttribute('tr.x a', 'href')) === 'https://example.org/made-up/3');
  await page.click('#f-branch .chip:nth-child(7)');
  ok('a branch chosen shows its rows alone', (await page.textContent('#count')).startsWith('2 of ' + PEOPLE.length), await page.textContent('#count'));
  await page.click('#clear');
  await page.fill('#q', 'testperson c ');
  ok('find narrows to a name', (await page.textContent('#count')).startsWith('1 of'), await page.textContent('#count'));
  await page.click('#clear');
  ok("the register's own words show for a holder", await page.isVisible('#words') && (await page.$$eval('#words details', (l) => l.length)) === 3);
  ok('the page sent nothing to the beach: the key was checked against the published halves and kept on the device', sent.length === 0, sent.join(' | '));
  ok('the key is never kept in plain text', !(await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage, sessionStorage)))).includes(W_ADA));
  ok('no sideways scroll at 1280', (await sideways(page)) <= 0, await sideways(page));
  ok('no script error', page.errors.length === 0, page.errors.join(' | '));

  console.log('\nthe same device again');
  page.asked.length = 0;
  await page.reload();
  await page.waitForSelector('#wrap:not([hidden])', { timeout: 30000 });
  ok('the rows open again with no question', page.asked.length === 0 && named(await text(page)) === PEOPLE.length, page.asked.join(' | '));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  ok('no sideways scroll on a phone (the table scrolls in its own frame)', (await sideways(page)) <= 0, await sideways(page));
  await shot(page, 'holder-390');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(300);
  ok('the dark repaints with no script error', page.errors.length === 0, page.errors.join(' | '));
  await shot(page, 'holder-390-dark', true);
  await ctx.close();

  console.log('\na key the colour keeps no copy for');
  ({ ctx, page } = await open());
  page.answers.push('cy', W_CY);
  await page.click('#putKey');
  await page.waitForFunction(() => /keeps no copy|do not open/.test(document.getElementById('keyNote')?.textContent || ''), null, { timeout: 30000 });
  ok('cy is told the colour keeps no copy for them, and who holds it', /keeps no copy for cy: its holders at turn 1 are ada, bob/.test(await page.textContent('#keyNote')), await page.textContent('#keyNote'));
  ok('…and nothing opens', named(await text(page)) === 0 && await page.isHidden('#wrap'));
  ok('no script error', page.errors.length === 0, page.errors.join(' | '));
  await ctx.close();

  ok('no live beach and no other address was reached', offsite.every((u) => !/beach\.happyseaurchin\.com/.test(u)), offsite.filter((u) => /beach\./.test(u)).join(' | '));
} catch (e) {
  failed++; console.error('  ✗ ' + ((e && e.stack) || e));
} finally {
  if (browser) await browser.close();
  server.close();
  beachProc.kill(); rmSync(dir, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`\nthe festival register: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
