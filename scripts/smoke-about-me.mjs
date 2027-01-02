/**
 * smoke-about-me.mjs — /personality-tests and /what-do-you-think-about-me used by several people in a browser, on a scratch beach.
 *
 *   BEACH_DIR=<a pscale-beach checkout, installed> BSP_DIR=<a bsp-mcp-server checkout, installed> NODE_PATH=$(npm root -g) \
 *     npx --prefix $BSP_DIR tsx scripts/smoke-about-me.mjs [shots-dir]
 *
 * The pages are served from this checkout, the beach and its seal from BEACH_DIR's own package, and every request to
 * https://beach.happyseaurchin.com is answered by the scratch beach, so nothing leaves the machine. What the page seals is
 * opened by the real connector (bsp-mcp-server src/tools/bsp.ts), and what the connector seals is opened by the page.
 * WIDTH=320 makes every phone narrower, and SCHEME=dark or light puts everybody in the one.
 * FONTS_DIR, if it's given, is a folder with @fontsource/caprasimo and @fontsource-variable/jost installed, for the pictures.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { join, resolve, extname } from 'node:path';

const PHONE = +process.env.WIDTH || 390, LIGHT = process.env.SCHEME || '';
const SITE = resolve(new URL('..', import.meta.url).pathname), { BEACH_DIR, BSP_DIR, FONTS_DIR } = process.env, SHOTS = process.argv[2] || '';
const PORT = 22000 + Math.floor(Math.random() * 6000), BEACH = `http://localhost:${PORT}`, WEB = `http://localhost:${PORT + 1}`, REAL = 'https://beach.happyseaurchin.com';
if (!BEACH_DIR || !BSP_DIR) { console.error('set BEACH_DIR and BSP_DIR'); process.exit(1); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
process.env.DEFAULT_BEACH = REAL;
const realFetch = globalThis.fetch;
globalThis.fetch = (u, o) => { const url = String(u?.url ?? u); if (url.startsWith(REAL)) return realFetch(BEACH + url.slice(REAL.length), o); if (url.startsWith('http://localhost:')) return realFetch(u, o); throw new Error('refused to leave the machine: ' + url.slice(0, 80)); };
const { chromium } = createRequire(import.meta.url)('playwright');
const { handleBsp } = await import(join(BSP_DIR, 'src/tools/bsp.ts')), { handleKeyPublish } = await import(join(BSP_DIR, 'src/tools/keys.ts'));

let pass = 0, fail = 0;
const check = (what, ok, note = '') => { if (ok) pass++; else fail++; console.log(`  ${ok ? '✓' : '✗ FAILED'} ${what}${!ok && note ? `\n      ${String(note).slice(0, 900)}` : ''}`); };
const dir = mkdtempSync(join(os.tmpdir(), 'about-me-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts', 'local-beach.mjs'), '--dir', dir, '--port', String(PORT), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
for (let i = 0; i < 80; i++) { try { if ((await realFetch(`${BEACH}/.well-known/pscale-beach`)).ok) break; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 100)); }
const raw = async (b) => { const r = await realFetch(`${BEACH}/.well-known/pscale-beach?block=${encodeURIComponent(b)}`); return r.ok ? r.json() : null; };
const names = async () => (await (await realFetch(`${BEACH}/.well-known/pscale-beach`)).json()).blocks.map((b) => b.name ?? b);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg' };
const web = createServer((q, a) => {
  const u = new URL(q.url, WEB); let path = decodeURIComponent(u.pathname);
  for (const p of ['/personality-tests', '/what-do-you-think-about-me']) if (path.startsWith(p + '/') && !extname(path)) path = p;   // vercel.json's rewrites
  let f = join(SITE, path); if (!extname(f)) f += '.html';
  if (!f.startsWith(SITE) || !existsSync(f)) { a.statusCode = 404; a.end('{}'); return; }
  a.setHeader('Content-Type', TYPES[extname(f)] || 'application/octet-stream'); a.end(readFileSync(f));
}).listen(PORT + 1);
const txt = (r) => r.content.map((c) => c.text).join('\n');

const KEY = { Bea: 'winter gate 42', Tom: 'the everyday word' };
for (const h of Object.keys(KEY)) { await handleBsp({ agent_id: REAL, block: `passport:${h}`, content: { _: `${h}'s passport` }, new_lock: KEY[h] }); await handleKeyPublish({ handle: h, agent_id: REAL, secret: KEY[h] }); }
const first = JSON.parse(/<script type="application\/json" id="first-data">([^]*?)<\/script>/.exec(readFileSync(join(SITE, 'personality-tests.html'), 'utf8'))[1].replace(/<\\\//g, '</'));
await handleBsp({ agent_id: REAL, block: 'spine:personality-tests', content: { _: 'the shelf', 1: Object.assign({ _: 'to begin with' }, Object.fromEntries(first.map((t, i) => [i + 1, t]))) }, new_lock: 'shop lock 9' });
await handleBsp({ agent_id: REAL, block: 'function:personality-tests', content: { _: 'the law', 4: 'off the shelf: nobody' }, new_lock: 'shop lock 9' });

const FONT = FONTS_DIR ? { Caprasimo: 'node_modules/@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2', Jost: 'node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2' } : null;
const fontCss = FONT ? `@font-face{font-family:Caprasimo;src:url(data:font/woff2;base64,${readFileSync(join(FONTS_DIR, FONT.Caprasimo)).toString('base64')})}@font-face{font-family:Jost;font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(join(FONTS_DIR, FONT.Jost)).toString('base64')})}` : '';
const browser = await chromium.launch(), errors = [], WHOLE = {};   // how often each of them asked for the beach's whole list
const SEEN = { n: 0, faint: [], wide: [] };
const LOOK = () => {
  const lin = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = (c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]), px = (s) => { const m = (s.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); return m.length < 4 ? [...m, 1] : m; }, over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const faint = []; let n = 0; const root = document.querySelector('dialog[open]') || document.body, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode, e = t.parentElement; if (!t.textContent.trim() || !e.closest('main,.shop,.top,footer,dialog,.pass,#know') || e.closest('svg,script,style,.sr,[hidden]') || (!e.offsetParent && getComputedStyle(e).position !== 'fixed')) continue;
    const s = getComputedStyle(e), stack = []; let x = e, op = 1; while (x) { const q = getComputedStyle(x), k = px(q.backgroundColor); op *= +q.opacity; if (k[3] > 0) { stack.push(k); if (k[3] === 1) break; } x = x.parentElement; }
    let bg = [255, 255, 255, 1]; for (const k of stack.reverse()) bg = over(k, bg); const c = px(s.color), f = over([c[0], c[1], c[2], c[3] * op], bg), a = L(f), d = L(bg), r = (Math.max(a, d) + .05) / (Math.min(a, d) + .05), z = parseFloat(s.fontSize);
    n++; if (r < (z >= 24 || (z >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5)) faint.push(t.textContent.trim().slice(0, 40) + ' ' + r.toFixed(2));
  }
  return { n, faint, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};
async function person(h, o = {}) {
  const c = await browser.newContext({ viewport: { width: o.w || PHONE, height: o.h || 844 }, colorScheme: LIGHT || o.scheme || 'light', deviceScaleFactor: SHOTS ? 2 : 1, isMobile: (o.w || PHONE) < 700, hasTouch: (o.w || PHONE) < 700, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  await c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => (FONT && /css2/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: fontCss }) : r.abort()));
  await c.route(REAL + '/**', async (r) => {
    const q = r.request(), u = new URL(q.url());
    if (u.pathname.startsWith('/button/')) { const f = join(BEACH_DIR, u.pathname); return existsSync(f) ? r.fulfill({ status: 200, contentType: TYPES[extname(f)] || 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(f) }) : r.fulfill({ status: 404 }); }
    if (q.method() === 'GET' && /well-known/.test(u.pathname) && !u.search) WHOLE[h] = (WHOLE[h] || 0) + 1;
    const x = await realFetch(BEACH + u.pathname + u.search, { method: q.method(), headers: { 'Content-Type': 'application/json' }, body: q.postData() || undefined });
    return r.fulfill({ status: x.status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: await x.text() });
  });
  await c.route(/mirror\.onen\.ai|earth-census/, (r) => r.fulfill({ status: 204 }));
  const p = await c.newPage(); p.on('pageerror', (e) => errors.push(`${h}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(`${h} console: ${m.text()}`); });
  /* a picture, and at the same moment: does every word stand out from what's behind it, and is anything wider than the screen? */
  p.shot = async (n, full) => {
    const r = await p.evaluate(LOOK).catch((e) => ({ n: 0, faint: [String(e)], wide: 0 })); SEEN.n += r.n; r.faint.forEach((x) => SEEN.faint.push(h + ' ' + n + ': ' + x)); if (r.wide > 0) SEEN.wide.push(h + ' ' + n + ': ' + r.wide);
    if (SHOTS) await p.screenshot({ path: join(SHOTS, n + '.png'), fullPage: !!full });
  };
  p.text = (s = '#app') => p.locator(s).first().innerText().catch(() => '');
  p.until = (re, s = '#app', ms = 15000) => p.waitForFunction(([r, q]) => new RegExp(r, 'i').test((document.querySelector(q) || {}).innerText || ''), [re.source, s], { timeout: ms }).then(() => true, () => false);
  p.wide = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  return p;
}
const WORDS = 'nine green kettles';
/* the pop-up that asks for a name and a passphrase */
const name = async (p, who, words) => { await p.waitForSelector('.whois[open]'); await p.fill('.whois [name=who]', who); if (words != null) await p.fill('.whois [name=pass]', words); await p.click('.whois button.b'); };
const tap = async (p, n, words) => { for (let i = 0; i < words.length; i++) { const q = p.locator(`[data-n="${n}"] .q`).nth(i); await q.getByRole('button', { name: words[i], exact: true }).click(); } };
try {
  console.log('\n=== somebody new takes a test ===');
  const N = await person('wren'); await N.goto(WEB + '/personality-tests'); await N.waitForSelector('.poster button'); await N.waitForTimeout(500);
  check('five to begin with', (await N.locator('#first button').count()) === 5); check('no sideways scroll', (await N.wide()) <= 0, await N.wide()); await N.shot('01-shelf', true);
  await N.click('.poster button:has-text("In company")'); await N.shot('02-front'); await N.click('[data-do=start]'); await N.shot('03-ask');
  for (let i = 0; i < 12; i++) { await N.waitForFunction((k) => document.querySelector('.comb')?.getAttribute('aria-label') === `${k} of 12`, i); await N.locator('.ans button').nth(i % 3).click(); }
  check('and sees how they came out', await N.until(/how you see yourself[^]*Listening[^]*Warmth[^]*Ask them/, '#seat'), await N.text('#seat')); await N.shot('04-out', true);
  await N.click('[data-do=ask]'); await N.waitForSelector('[data-new]'); check('asking starts with who can answer, and who sees it', await N.until(/Who can answer\?[^]*Who sees what they say\?[^]*Only you and they can read/), await N.text()); await N.shot('05-new', true);
  await N.click('[data-do=askthis]'); await N.waitForSelector('.whois[open]'); check('a name is asked for, and nothing to register', await N.until(/What are you called here\?[^]*There’s nothing to register\.[^]*a name and a passphrase that you won’t forget[^]*we can’t remind you of it\. What you write is yours/, '.whois'), await N.text('.whois')); await N.shot('06-name');
  await name(N, 'wren', 'short'); check('a passphrase that’s too short is told', await N.until(/eight letters or more/, '.whois')); await N.click('.whois [data-do=make]'); await N.waitForFunction(() => /^\d{3}-[a-z]+-[a-z]+$/.test(document.querySelector('.whois [name=pass]').value)); check('one can be suggested', await N.until(/Make a note of it/, '.whois'), await N.text('.whois')); await N.shot('06b-suggested');
  const nk = WORDS; await name(N, 'wren', nk); check('and there’s a link to send', await N.until(/Your link[^]*what-do-you-think-about-me\/wren[^]*with its key on the end/, '#app', 30000), await N.text()); await N.waitForTimeout(600); await N.shot('07-link');
  await N.click('[data-do=copy]'); const link = await N.evaluate(() => navigator.clipboard.readText()); check('copied with its key', /^https:\/\/happyseaurchin\.com\/what-do-you-think-about-me\/wren#k=[A-Za-z0-9_-]{43}$/.test(link), link);
  const b = JSON.stringify(await raw('about-me:wren')); check('the beach holds none of it in words', !/Listening|In company|Warmth/.test(b), b.slice(0, 500)); check('nor the passphrase', !/kettles/.test(JSON.stringify(await raw('passport:wren')) + b), b.slice(0, 300)); check('she’s the first in her line', /In line: 1\./.test(b), b.slice(0, 400));
  const here = (l) => l.replace('https://happyseaurchin.com', WEB);

  console.log('\n=== a friend answers ===');
  const T = await person('sam', { scheme: 'dark' }); await T.goto(here(link)); check('sees whose page it is, and where they put themselves', await T.until(/In company[^]*Listening[^]*Higher[^]*Right there[^]*Lower/), await T.text());
  check('the key’s gone from the address bar', !/#k=/.test(T.url()), T.url()); check('no sideways scroll', (await T.wide()) <= 0, await T.wide()); await T.shot('10-friend-top'); await T.shot('11-friend', true);
  await tap(T, 1, ['Higher', 'Right there', 'Lower', 'Higher', 'Lower', 'Right there']); await T.locator('[data-n="1"] .q').first().getByRole('button', { name: 'Higher', exact: true }).click();
  check('a second press says more', /You say higher\./.test(await T.locator('.ysay').first().innerText()), await T.locator('.ysay').first().innerText()); await T.locator('[data-n="1"] .q').first().scrollIntoViewIfNeeded(); await T.shot('12-friend-marks');
  await T.fill('[name=note]', 'You listen with your whole face.'); await T.click('[data-form=say] button.b'); await name(T, 'wren', 'whatever it was'); check('not by the name of whoever asked', await T.until(/That’s my name/, '.whois'), await T.text('.whois')); await name(T, 'Bea', ''); check('a name that’s somebody’s is told', await T.until(/There’s a Bea here already/, '.whois'), await T.text('.whois')); await name(T, 'Bea', 'not hers at all'); check('and needs their passphrase', await T.until(/that isn’t their passphrase/, '.whois', 30000), await T.text('.whois')); await T.shot('13-friend-name');
  await name(T, 'Sam Wood', 'seven tall chimneys'); check('a new one’s claimed, and it’s said', await T.until(/Thank you\.[^]*nobody else can[^]*What do people think about you\?[^]*Take the same test, or a different one[^]*Take this one[^]*A different one/, '#app', 30000), await T.text()); await T.shot('14-thanks');
  const sb = JSON.stringify(await raw('about-wren:Sam-Wood')); check('sealed before it left', !/higher|Listening|whole face/.test(sb) && /group-keyring/.test(sb), sb.slice(0, 400));
  await T.reload(); check('and remembered', await T.until(/You’ve answered this one/), await T.text());

  console.log('\n=== and now him ===');
  await T.click('.who a.b'); check('the same test, by its own address', await T.until(/In company[^]*What you’re like to be with/, '#seat'), await T.text('#seat')); await T.click('[data-do=start]'); for (let i = 0; i < 12; i++) { await T.waitForFunction((k) => document.querySelector('.comb')?.getAttribute('aria-label') === `${k} of 12`, i); await T.locator('.ans button').nth((i + 2) % 5).click(); }
  await T.click('[data-do=ask]'); await T.waitForSelector('[data-new]'); await T.click('[data-do=askthis]'); check('his own link, and nobody asks his name twice', await T.until(/Your link[^]*about-me\/Sam-Wood[^]*This came through one other person to get to you[^]*Send it to wren, and to two more people/, '#app', 30000) && !(await T.locator('.whois[open]').count()), await T.text()); await T.shot('14b-his-own', true); check('he’s the second in her line', /In line: 2\./.test(JSON.stringify(await raw('about-me:Sam-Wood'))));

  console.log('\n=== the same page, without the key ===');
  const X = await person('stranger', { w: 1280, h: 800 }); await X.goto(here(link.replace(/#.*/, ''))); check('a stranger is asked for the whole link, and shown nothing', await X.until(/This needs the whole link/) && !/Listening|In company/.test(await X.text('body')), await X.text()); await X.shot('15-stranger');

  console.log('\n=== it comes back ===');
  await N.reload(); check('she sees who said what', await N.until(/Sam-Wood sees more[^]*Listening[^]*Sam-Wood: higher[^]*You listen with your whole face/, '#app', 30000), await N.text()); await N.waitForTimeout(400); await N.shot('16-owner', true);
  let r = txt(await handleBsp({ agent_id: REAL, block: 'about-wren:Sam-Wood', spindle: '1', pscale_attention: 0, enc_secret: nk })); check('and so does her AI, with her key', /Listening · higher · \d/.test(r) && /whole face/.test(r), r);
  r = txt(await handleBsp({ agent_id: 'Tom', block: 'about-wren', spindle: '1', content: 'In company · personality-tests 1.2 · 2027-01-01\nListening · lower · 4\nPlain speaking · much higher\nSays: you hum', members: ['wren', 'Tom'], secret: KEY.Tom, enc_secret: KEY.Tom, new_lock: KEY.Tom })); await N.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); check('an AI’s answer turns up without a reload', await N.until(/you hum/, '#app', 30000), r + await N.text());

  console.log('\n=== one in the open, name or no name ===');
  await N.goto(WEB + '/personality-tests/on-a-long-journey'); check('a test has an address of its own', await N.until(/Eleven hours in one car/, '#seat'), await N.text('#seat')); await N.click('[data-do=start]');
  for (let i = 0; i < 12; i++) { await N.waitForFunction((k) => document.querySelector('.comb')?.getAttribute('aria-label') === `${k} of 12`, i); await N.locator('.ans button').nth(i % 5).click(); }
  await N.click('[data-do=ask]'); await N.waitForSelector('[data-new] [data-set=open][data-v="1"]'); await N.click('[data-new] [data-set=open][data-v="1"]'); await N.click('[data-new] [data-set=names][data-v=""]'); check('it says what that means', await N.until(/Anybody can read all of it, some of it with no name on/), await N.text()); await N.shot('20-open-settings');
  await N.click('[data-do=askthis]'); check('two on her page now', await N.until(/On a long journey\s*asking/, '#app', 30000), await N.text());
  const ob = JSON.stringify(await raw('about-me:wren')); check('the open one is there for anybody', /On a long journey · personality-tests 1\.4/.test(ob) && /anybody can see/.test(ob) && !/In company/.test(ob), ob.slice(0, 700));
  await X.reload(); check('so a stranger can answer that one', await X.until(/On a long journey[^]*Maps[^]*Leave my name off/), await X.text()); check('and is told there’s another', /something else here for the people I’ve sent the whole link to/.test(await X.text())); await X.shot('21-stranger-open', true);
  await tap(X, 2, ['Lower', 'Lower', 'Right there', 'Higher', 'Higher', 'Higher']); await X.check('[name=anon]'); check('with no name, it says that people may guess', await X.until(/with no name on it[^]*people may guess/, '[data-terms]')); await X.click('[data-form=say] button.b'); check('and sees what everybody’s said, once they’ve said theirs', await X.until(/Thank you[^]*the first to answer[^]*Maps/, '#app', 30000), await X.text()); await X.shot('22-open-after', true);
  const who = (await names()).filter((n) => /^about-wren:/.test(n)); check('no name is kept', who.some((n) => /^about-wren:someone-[a-z2-9]{6}$/.test(n)) && !(await X.evaluate(() => localStorage.getItem('render:who'))), who.join(', '));
  await N.reload(); check('it comes back to her unsigned', await N.until(/Somebody: [a-z ]*(higher|lower|right there)/i, '#app', 30000), await N.text());

  console.log('\n=== her own hand on it ===');
  await N.locator('[data-n="2"] summary:has-text("Who answers")').click(); await N.locator('[data-n="2"] [data-set=names][data-v="1"]').click(); check('names only from now on, so the unsigned one goes', await N.waitForFunction(() => /Nobody’s answered yet/.test(document.querySelector('[data-n="2"]').innerText), null, { timeout: 20000 }).then(() => true, () => false), await N.text('[data-n="2"]'));
  await N.locator('[data-n="1"] summary:has-text("Who’s answered")').click(); await N.locator('[data-n="1"] [data-aside=Tom]').click(); check('an answer can be put away', await N.waitForFunction(() => !/you hum/.test(document.querySelector('[data-n="1"]').innerText), null, { timeout: 20000 }).then(() => true, () => false), await N.text('[data-n="1"]'));
  await N.locator('[data-n="1"] summary:has-text("Who answers")').click().catch(() => {}); if (!(await N.locator('[data-n="1"] [data-do=stop]').isVisible())) await N.locator('[data-n="1"] summary:has-text("Who answers")').click(); await N.locator('[data-n="1"] [data-do=stop]').click(); check('and she can stop asking', await N.waitForFunction(() => !document.querySelector('[data-n="1"] .on'), null, { timeout: 20000 }).then(() => true, () => false));
  await T.goto(WEB + '/what-do-you-think-about-me/wren'); await T.waitForTimeout(800); await T.click('[data-do=fold] >> nth=0', { timeout: 1500 }).catch(() => {}); check('so a friend isn’t asked it any more', !/In company/.test(await T.text()), await T.text());

  console.log('\n=== on another phone ===');
  const N2 = await person('wren again'); await N2.goto(WEB + '/what-do-you-think-about-me/wren'); await N2.until(/I have tests here already/); await N2.click('[data-do=mine]'); await N2.until(/Welcome back\.[^]*we can’t remind you of yours/, '.whois'); await N2.shot('23-back'); await name(N2, 'wren', 'not the right one'); check('a wrong passphrase opens nothing', await N2.until(/isn’t wren’s passphrase/, '.whois', 30000), await N2.text('.whois')); await name(N2, 'Wren', nk); check('the right one opens it all', await N2.until(/You listen with your whole face/, '#app', 30000), await N2.text());
  await N2.locator('[data-n="1"] summary:has-text("Who answers")').click(); await N2.locator('[data-n="1"] [data-do=start]').click(); await N2.waitForSelector('[data-n="1"] .on'); await N2.click('[data-do=copy]'); check('and it’s the same link', (await N2.evaluate(() => navigator.clipboard.readText())) === link);

  console.log('\n=== somebody whose sealed lines open with a word of their own ===');
  await handleBsp({ agent_id: REAL, block: 'passport:Ivy', content: { _: "Ivy's passport" }, new_lock: 'the latch word' }); await handleKeyPublish({ handle: 'Ivy', agent_id: REAL, secret: 'the latch word', enc_secret: 'quite another word' });
  await handleBsp({ agent_id: REAL, block: 'vault:Ivy', content: { _: "Ivy's vault" }, new_lock: 'the latch word' }); await handleBsp({ agent_id: REAL, block: 'vault:Ivy', spindle: '1', content: 'the key to the shed is under the pot', gray: true, secret: 'the latch word', enc_secret: 'the latch word' });
  const I = await person('Ivy'); await I.goto(here(link)); await I.until(/Listening[^]*Higher/); await tap(I, 1, ['Right there', 'Right there', 'Right there', 'Right there', 'Right there', 'Lower']); await I.click('[data-form=say] button.b'); await name(I, 'Ivy', 'the latch word'); check('the word’s asked for as well', await I.until(/opens with a word of its own[^]*/, '.whois', 30000) && await I.locator('[name=apart]').isVisible(), await I.text('.whois')); await I.shot('24-apart');
  await I.fill('[name=apart]', 'not that one'); await I.click('.whois button.b'); check('and has to be right', await I.until(/isn’t the word it opens with/, '.whois', 30000), await I.text('.whois')); await I.fill('[name=apart]', 'quite another word'); await I.click('.whois button.b'); check('then it’s said', await I.until(/Thank you\./, '#app', 30000), await I.text()); r = txt(await handleBsp({ agent_id: REAL, block: 'about-wren:Ivy', spindle: '1', pscale_attention: 0, enc_secret: 'quite another word' })); check('and her AI opens it with that word', /Warmth · a bit lower/.test(r), r);

  console.log('\n=== making one ===');
  const M = await person('Bea', { w: 1280, h: 900 }); await M.goto(WEB + '/personality-tests'); await M.waitForSelector('.poster button'); await M.shot('30-shelf-wide', true);
  await M.fill('#mk-about', 'what I’m like to cook with'); await M.click('#mk-copy'); const ask = await M.evaluate(() => navigator.clipboard.readText()); check('the words for an AI say what it’s about and the form', /about what I’m like to cook with\.[^]*QUALITY: a word or two[^]*FROM:/.test(ask), ask);
  await M.fill('#mk-in', 'Sure!\nTEST: What I’m like to cook with\nABOUT: Six pans or one?\nQUALITY: Tidiness\nLOW: every pan in the house'); check('half of one is told what’s missing', await M.until(/isn’t ready yet[^]*needs both its ends/, '#mk-out'), await M.text('#mk-out'));
  await M.fill('#mk-in', 'Sure!\n\nTEST: What I’m like to cook with\nABOUT: Six pans or one?\n\nQUALITY: Tidiness\nLOW: every pan in the house\nHIGH: washes up as they go\n+ I wash up while it’s cooking.\n- You can tell from the ceiling what we had.\n\nQUALITY: Recipes\nLOW: makes it up\nHIGH: weighs the salt\n\nFROM: Made with Claude.'); check('a whole one is shown', await M.until(/What I’m like to cook with[^]*Tidiness[^]*Try it[^]*Put it on the shelf/, '#mk-out'), await M.text('#mk-out')); await M.locator('#make').scrollIntoViewIfNeeded(); await M.shot('31-made');
  await M.click('[data-mk=try]'); await M.click('[data-do=start]'); await M.locator('.ans button').first().click(); await M.waitForSelector('.place'); await M.shot('32-place'); await M.click('[data-do=up]'); await M.click('[data-do=next]'); await M.locator('.ans button').last().click(); check('and can be tried first', await M.until(/how you see yourself[^]*Tidiness[^]*Recipes/, '#seat'), await M.text('#seat')); await M.click('.seat .x');
  await M.click('[data-mk=shelf]'); await M.until(/Whose test is it\?/, '.whois'); await name(M, 'bea', KEY.Bea); check('then it’s on the shelf, with its maker’s name', await M.until(/It’s on the shelf[^]*personality-tests\/Bea\/what-im-like-to-cook-with/, '#mk-out', 30000) && /by Bea/.test(await M.text('#theirs')), await M.text('#mk-out')); await M.shot('33-shelved');
  await X.goto(WEB + '/personality-tests/Bea/what-im-like-to-cook-with'); check('and anybody can take it', await X.until(/Six pans or one\?[^]*Made by Bea/, '#seat'), await X.text('#seat'));
  check(SEEN.n + ' pieces of text, and every one stands out from what’s behind it', !SEEN.faint.length, SEEN.faint.join('\n')); check('nothing’s wider than the screen', !SEEN.wide.length, SEEN.wide.join('\n'));
  check('the beach’s whole list is asked for once at most, as somebody new chooses a name (and by the couplet, for Ivy’s other word)', Object.entries(WHOLE).every(([h, n]) => n <= 1 || h === 'Ivy') && !WHOLE.stranger, JSON.stringify(WHOLE));
  check('no page threw an error', errors.length === 0, errors.join('\n'));
} catch (e) { fail++; console.log('  ✗ stopped: ' + (e.stack || e)); if (errors.length) console.log(errors.join('\n')); }
console.log(`\n${pass} passed, ${fail} failed`);
await browser.close(); web.close(); beach.kill(); rmSync(dir, { recursive: true, force: true }); process.exit(fail ? 1 : 0);
