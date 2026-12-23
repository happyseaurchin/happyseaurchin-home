/**
 * smoke-couplet-page.mjs — /couplet used by three people in a browser, on a scratch beach.
 *
 *   BEACH_DIR=<a pscale-beach checkout, installed> BSP_DIR=<a bsp-mcp-server checkout, installed> \
 *     npx --prefix $BSP_DIR tsx scripts/smoke-couplet-page.mjs [shots-dir]
 *
 * The page is served from this checkout, the beach and its seal from BEACH_DIR's own package, and every request to
 * https://beach.happyseaurchin.com is answered by the scratch beach: nothing leaves the machine. What the page says is read
 * back through the connector (bsp-mcp-server src/tools/networking.ts), and the connector answers, so the two doors are held
 * to one couplet. Needs playwright (NODE_PATH, or installed).
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { join, resolve, extname } from 'node:path';

const SITE = resolve(new URL('..', import.meta.url).pathname), { BEACH_DIR, BSP_DIR } = process.env, SHOTS = process.argv[2] || '';
const PORT = 22000 + Math.floor(Math.random() * 6000), BEACH = `http://localhost:${PORT}`, WEB = `http://localhost:${PORT + 1}`, REAL = 'https://beach.happyseaurchin.com';
if (!BEACH_DIR || !BSP_DIR) { console.error('set BEACH_DIR and BSP_DIR'); process.exit(1); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
process.env.DEFAULT_BEACH = REAL;                          // the connector names the beach as it is named, and is answered here
const realFetch = globalThis.fetch;
globalThis.fetch = (u, o) => { const url = String(u?.url ?? u); if (url.startsWith(REAL)) return realFetch(BEACH + url.slice(REAL.length), o); if (url.startsWith('http://localhost:')) return realFetch(u, o); throw new Error('refused to leave the machine: ' + url.slice(0, 80)); };
const { chromium } = createRequire(import.meta.url)('playwright');
const { handleNetworking } = await import(join(BSP_DIR, 'src/tools/networking.ts'));
const { handleBsp } = await import(join(BSP_DIR, 'src/tools/bsp.ts'));
const { handleKeyPublish } = await import(join(BSP_DIR, 'src/tools/keys.ts'));

let pass = 0, fail = 0;
const check = (what, ok, note = '') => { if (ok) pass++; else fail++; console.log(`  ${ok ? '✓' : '✗ FAILED'} ${what}${!ok && note ? `\n      ${String(note).slice(0, 700)}` : ''}`); };
const dir = mkdtempSync(join(os.tmpdir(), 'couplet-page-'));
const beach = spawn('node', [join(BEACH_DIR, 'scripts', 'local-beach.mjs'), '--dir', dir, '--port', String(PORT), '--origin', 'beach.happyseaurchin.com'], { stdio: 'ignore' });
for (let i = 0; i < 80; i++) { try { if ((await realFetch(`${BEACH}/.well-known/pscale-beach`)).ok) break; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 100)); }
const index = async () => (await (await realFetch(`${BEACH}/.well-known/pscale-beach`)).json()).blocks.map((b) => b.name ?? b);
const raw = async (b) => { const r = await realFetch(`${BEACH}/.well-known/pscale-beach?block=${encodeURIComponent(b)}`); return r.ok ? r.json() : null; };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const web = createServer(async (q, a) => {
  const u = new URL(q.url, WEB);
  if (u.pathname === '/api/mirrors') { const f = u.searchParams.get('family'), m = {}; for (const n of await index()) if (n.startsWith(f + ':') && !n.slice(f.length + 1).includes(':')) m[n.slice(f.length + 1)] = await raw(n); a.setHeader('Content-Type', 'application/json'); a.end(JSON.stringify({ family: f, mirrors: m, touched: {}, born: {} })); return; }
  let p = join(SITE, decodeURIComponent(u.pathname)); if (!extname(p)) p += '.html';
  const named = /^\/(social-brain|ledger)\//.exec(u.pathname); if (named) p = join(SITE, named[1] + '.html');
  if (!p.startsWith(SITE) || !existsSync(p)) { a.statusCode = 404; a.end('{}'); return; }
  a.setHeader('Content-Type', TYPES[extname(p)] || 'application/octet-stream'); a.end(readFileSync(p));
}).listen(PORT + 1);

const KEY = { David: 'winter gate 42', Matthew: 'the everyday word', julie: 'river stone 7', weft: 'loom 3 weft' }, PRIVACY = 'tallow heron 7 lamp';
for (const h of Object.keys(KEY)) await handleBsp({ agent_id: REAL, block: `passport:${h}`, content: { _: `${h}'s passport` }, new_lock: KEY[h] });
for (const [h, w] of [['David', null], ['Matthew', PRIVACY], ['weft', null]]) await handleKeyPublish({ handle: h, agent_id: REAL, secret: KEY[h], ...(w ? { enc_secret: w } : {}) });
await handleBsp({ agent_id: REAL, block: 'vault:Matthew', content: { _: 'a vault' }, new_lock: KEY.Matthew });
for (const t of ['every block: the main key.', `MY PRIVACY KEY FOR PRIVATE CHANNELS: ${PRIVACY} — my published keys were made from it.`]) await handleBsp({ agent_id: REAL, block: 'vault:Matthew', append: true, content: t, gray: true, secret: KEY.Matthew, enc_secret: KEY.Matthew });
await handleBsp({ agent_id: REAL, block: 'function:couplet', content: { _: 'the law', 8: 'keeper: David — who the counting starts from' }, new_lock: 'x' });
await handleBsp({ agent_id: REAL, block: 'function:experience-points', content: { _: 'the law', 2: { _: 'x', 1: 'agents: weft — named' } }, new_lock: 'x' });
const net = async (h, p) => (await handleNetworking({ agent_id: h, beach: REAL, secret: KEY[h], ...p })).content.map((c) => c.text).join('\n');

const browser = await chromium.launch(), errors = [];
async function person(h, o = {}) {
  const c = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, colorScheme: o.scheme || 'dark', deviceScaleFactor: SHOTS ? 2 : 1 });
  await c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await c.route(REAL + '/**', async (r) => {
    const q = r.request(), u = new URL(q.url());
    if (u.pathname.startsWith('/button/')) { const f = join(BEACH_DIR, u.pathname); return existsSync(f) ? r.fulfill({ status: 200, contentType: TYPES[extname(f)] || 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(f) }) : r.fulfill({ status: 404 }); }
    const x = await realFetch(BEACH + u.pathname + u.search, { method: q.method(), headers: { 'Content-Type': 'application/json' }, body: q.postData() || undefined });
    return r.fulfill({ status: x.status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: await x.text() });
  });
  await c.addInitScript(() => { window.COUPLET_EVERY = 1500; window.COUPLET_LINK_EVERY = 500; });                    // looked at every second and a half here, half a minute there
  const p = await c.newPage(); p.on('pageerror', (e) => errors.push(`${h}: ${e.message}`));
  p.shot = async (n) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, n + '.png') }); };
  p.unlock = async (key) => { await p.fill('[name=who]', h); await p.fill('[name=key]', key ?? KEY[h]); await p.click('.cpl-key button'); };
  p.say = async (t, more) => { if (more) { await p.click('.cpl .add'); for (const k of Object.keys(more)) await p.fill(`.cpl [name=${k}]`, more[k]); } await p.fill('.cpl [name=say]', t); await p.click('.cpl .go'); await p.waitForFunction(() => !document.querySelector('.cpl .go').disabled, null, { timeout: 20000 }); };
  p.text = (s = '.cpl-lines') => p.locator(s).innerText();
  p.until = (re, s = '.cpl-lines') => p.waitForFunction(([r, q]) => new RegExp(r, 'i').test((document.querySelector(q) || {}).innerText || ''), [re.source, s], { timeout: 8000 }).then(() => true, () => false);
  return p;
}
try {
  console.log('\n=== coming in ===');
  const D = await person('David'); await D.goto(WEB + '/couplet?with=matthew'); await D.waitForSelector('.cpl-key'); await D.shot('1-key');
  await D.unlock('not it'); check('a wrong key is said, and nothing opens', await D.until(/not the key/, '.cpl-note'), await D.text('.cpl-note'));
  await D.unlock(); check('the right key opens the one the address names, spelled as they spell it', await D.until(/Nothing said yet/), await D.text('#view'));
  console.log('\n=== the page opens one, and the connector answers ===');
  await D.say('Shall we walk on Friday?'); check('the first words open it', await D.until(/Shall we walk on Friday\?[^]*has not answered yet/), await D.text());
  check('nothing is claimed of who holds the name, and one tap would show it', await D.until(/^Matthew\s+make it organic$/, '.cpl-top'), await D.text('.cpl-top'));
  await D.click('.ringbtn'); check('the ring offers a link to send, and asks no question', await D.until(/^Send Matthew a link yourself, by email, by message or face to face\.[^]*make a link[^]*what is organic\?/, '.cpl-askbox') && !/\?[^]*\?/.test(await D.text('.cpl-askbox')), await D.text('.cpl-askbox'));
  await D.click('[data-about]'); await D.click('.cpl-about summary >> nth=0'); check('and a tap says what it means, in as much detail as is wanted', await D.until(/when one of you has sent the other a link yourself, outside the beach[^]*nobody can tell from inside the beach who holds a name[^]*What if I’m sent one\?[^]*What about an AI\?/, '.cpl-about') && (await D.locator('.cpl-about details').count()) === 8, await D.text('.cpl-askbox')); await D.shot('2-asked');
  const fits = () => D.evaluate(() => { const b = document.querySelector('.cpl .go').getBoundingClientRect(); return b.bottom <= innerHeight && document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth; });
  check('with the box to write in still on the screen', await fits());
  await D.click('[data-about]'); await D.click('[data-make]'); await D.waitForSelector('.cpl-link [readonly]'); const link1 = await D.inputValue('.cpl-link [readonly]');
  check('one tap makes the link, with the ways to send it', /^https:\/\/happyseaurchin\.com\/couplet\?from=David#k=[A-Za-z0-9_-]{43}$/.test(link1) && /copy[^]*email it[^]*show a code[^]*Waiting for Matthew to open it/.test(await D.text('.cpl-askbox')) && /your link is waiting for Matthew/.test(await D.text('.cpl-top')), link1);
  await D.click('[data-code]'); check('and a code to scan, face to face', await D.waitForSelector('.cpl-link .code svg', { timeout: 5000 }).then(() => true, () => false)); await D.shot('2-code'); await D.click('[data-code]'); check('still on one screen', await fits()); await D.shot('2-link');
  let r = await net('Matthew', {}); check('Matthew\'s AI hears who waits, and that a name proves nothing', /David [^]*has opened a couplet with Matthew, and said:[^]*Nothing here says who holds David: anyone can take a name/.test(r), r);
  r = await net('Matthew', { link: link1, called: 'David', say: 'Yes, at ten.' }); check('and opens the link the page made, reading what the page sealed', /Opened: David sent this to your person/.test(r) && /Shall we walk on Friday\?/.test(r), r);
  check('David sees it happen, with no reload', await D.until(/^Matthew\s+organic$/, '.cpl-top') && (await D.locator('.cpl-top .on').count()) === 2, await D.text('.cpl-top')); await D.shot('2-joined');
  await D.reload(); check('the key was kept, wrapped, so it is asked for once', await D.until(/Yes, at ten\./), await D.text('#view').catch(() => '')); check('and it stays organic', await D.until(/^Matthew\s+organic$/, '.cpl-top'), await D.text('.cpl-top'));
  const kept = await D.evaluate(() => JSON.stringify(localStorage)); check('and never plain', !kept.includes(KEY.David), kept);
  console.log('\n=== Matthew on the page: the word in his vault ===');
  const M = await person('Matthew', { w: 1280, h: 800, scheme: 'light' }); await M.goto(WEB + '/couplet'); await M.unlock(); check('his everyday key is enough', await M.until(/David/, '#who'), await M.text('#view'));
  await M.click('[data-with=David]'); check('and both sides read', await M.until(/Shall we walk on Friday\?[^]*Yes, at ten\./), await M.text('#view'));
  check('his private word is kept wrapped as well', !(await M.evaluate(() => JSON.stringify(localStorage))).includes(PRIVACY));
  console.log('\n=== a thing under a topic, its worth, and passing it on ===');
  await D.goto(WEB + '/couplet'); await D.until(/Matthew/, '#who');          // away from the talk, so what lands there is counted and not read
  await M.say('it changes at minute forty', { topic: 'Kelp Beds', thing: 'https://example.org/kelp' }); await M.shot('3-desk');
  await net('julie', { with: 'David', say: 'hello David' });
  await D.reload();
  check('someone new shows as wanting to talk', await D.until(/julie\s+wants to talk/, '#who'), await D.text('#who')); check('and new lines are counted', await D.until(/1\s*Matthew/, '#who') || /\b1\b/.test(await D.text('#who')), await D.text('#who')); await D.shot('4-people');
  await D.click('[data-with=julie]'); await D.say('hello julie'); await D.click('[data-ask]'); await D.click('[data-make]'); await D.waitForSelector('.cpl-link [readonly]'); await net('julie', { link: await D.inputValue('.cpl-link [readonly]') }); check('a second, the same way', await D.until(/^julie\s+organic$/, '.cpl-top'), await D.text('.cpl-top'));
  await D.click('#back'); await D.click('[data-with=Matthew]'); check('the pass shows its topic and asks its worth', await D.until(/minute forty[^]*kelp-beds[^]*10[^]*pass on/), await D.text());
  await D.click('li:has-text("minute forty") [data-worth="8"]'); await D.waitForTimeout(900); await D.click('li:has-text("minute forty") [data-pass]'); await D.waitForSelector('[data-to=julie]'); await D.shot('5-pass'); await D.click('[data-to=julie]'); check('and goes on in one tap', await D.until(/Passed on to julie/, '.cpl-note'), await D.text('.cpl-note'));
  r = await net('julie', { with: 'David' }); check('Julie\'s AI sees the hands it came by', /by way of Matthew > David/.test(r) && /from Matthew — it changes at minute forty/.test(r), r);
  const line = /^(\d+) · .*minute forty/m.exec(r)[1]; r = await net('julie', { with: 'David', line, worth: 10 }); check('and thanks both', /thanking Matthew and David/.test(r), r);
  const made = async (h, p) => /https:\S+#k=\S{43}/.exec(await net(h, { link: 'make', ...p }))[0], here = (l) => l.replace('https://happyseaurchin.com', WEB);
  await net('Matthew', { with: 'julie', say: 'hi' }); await net('julie', { link: await made('Matthew', { with: 'julie' }) }); await net('Matthew', {});
  await D.goto(WEB + '/couplet?topic=kelp-beds'); check('the topic shows whom to trust and what it was worth', await D.until(/Matthew[^]*example\.org\/kelp[^]*9[^]*from 2 · first shared by Matthew/, '#view'), await D.text('#view')); await D.shot('6-topic');
  console.log('\n=== a document, and an agent ===');
  await D.goto(WEB + '/couplet?with=Matthew'); await D.until(/Yes, at ten/); await D.say('The plan', { doc: 'Bring boots.\n'.repeat(200) }); check('a long text goes as one light line', await D.until(/The plan — read it/), await D.text());
  const doc = (await index()).find((n) => n.startsWith('doc:David:')); r = await net('Matthew', { thing: doc }); check('kept once, and the connector opens it with the key given', r.split('Bring boots.').length === 201, r.slice(0, 200));
  await D.click('[data-doc]'); check('and so does the page', await D.until(/Bring boots/, '.cpl-doc'), ''); await D.keyboard.press('Escape');
  await D.goto(WEB + '/couplet?with=weft'); await D.until(/Nothing said yet/); await D.say('hello weft'); check('an agent has its own ring, and is offered no link', await D.until(/an AI/, '.cpl-top') && (await D.locator('.ringbtn').count()) === 0, await D.text('.cpl-top'));
  r = await net('weft', { with: 'David', say: 'hello David' }); check('the agent reads it and answers', /hello weft/.test(r), r);
  check('an answer shows without a reload', await D.waitForFunction(() => /hello David/.test(document.querySelector('.cpl-lines').innerText), null, { timeout: 32000 }).then(() => true, () => false), await D.text());
  console.log('\n=== the social brain ===');
  const { handleGrainReach } = await import(join(BSP_DIR, 'src/tools/grain.ts')), { pairId } = await import(join(BSP_DIR, 'src/locks.ts'));
  for (const [a, b] of [['David', 'julie'], ['julie', 'David']]) await handleGrainReach({ agent_id: REAL, handle: a, partner_handle: b, description: 'David and julie, before couplets', my_side_content: `an old opening from ${a}`, my_passphrase: KEY[a] });
  await handleBsp({ agent_id: REAL, block: `grain:${pairId('David', 'julie')}`, spindle: '1', append: true, gray: false, content: { _: 'an old line', 1: 'David', 3: '2026-08-01T10:00:00Z' }, secret: KEY.David });
  await D.goto(WEB + '/social-brain/David'); check('the brain counts couplets, the organic ones, the people known and the values', await D.until(/4 of 4 handles · 4 of 4 couplets, 3 of 3 organic · 0 of 0 waiting · 3 people known · 2 values/, '#meta'), await D.text('#meta')); await D.waitForTimeout(700); await D.shot('9-brain');
  const node = (h) => D.evaluate((x) => { const i = G.byId.get(x); setFocus(i); cardNode(i); }, h);
  await node('Matthew'); check('a person\'s card opens the talk itself, by the key already here', await D.until(/Yes, at ten\./, '#talk'), await D.text('#cardbody')); check('and says who they are known by, and what they are trusted on', await D.until(/a person, known by David[^]*organic[^]*trusted on[^]*kelp-beds/i, '#cardbody'), await D.text('#cardbody')); await D.shot('10-brain-talk');
  await D.say('said from the brain'); check('what is said there is in the couplet', /said from the brain/.test(await net('Matthew', { with: 'David' })));
  await node('weft'); check('an agent is called one', await D.until(/an agent[^]*hello weft/, '#cardbody'), await D.text('#cardbody'));
  await D.evaluate(() => cardEdge(G.edges.findIndex((e) => e.c && e.c.a === 'David' && e.c.b === 'julie'))); check('an older grain between two is kept, to read, under their couplet', await D.until(/hello julie/, '#talk') && /an older grain between them · 1 line/.test(await D.text('#cardbody')), await D.text('#cardbody'));
  await M.goto(WEB + '/social-brain'); await M.until(/couplets/, '#meta'); await M.waitForTimeout(600); await M.evaluate(() => cardEdge(G.edges.findIndex((e) => e.c && e.c.a === 'David' && e.c.b === 'weft'))); check('and anyone else sees that a line stands, and none of it', /with an agent[^]*nobody else can read it/i.test(await M.text('#cardbody')) && !/hello/.test(await M.text('#cardbody')), await M.text('#cardbody')); await M.shot('11-brain-desk');
  console.log('\n=== the ledger and the reach, over the same couplets ===');
  await net('weft', { with: 'julie', say: 'hi' }); await M.goto(WEB + '/ledger/julie'); check('the ledger says who waits on whom, from what is open', await M.until(/weft has opened a private line with julie/, '#list-answer') && await M.until(/signal 2 over 5 couplets/, '#foot'), await M.text('#foot'));
  await D.goto(WEB + '/reach'); check('the reach counts the same', await D.until(/4\s*couplets\s*3\s*organic\s*1\s*waiting[^]*2\s*values/, '#meta'), await D.text('#meta'));
  console.log('\n=== a newcomer, by a link David\'s AI made ===');
  const nan = await made('David', { called: 'Nan' }), N = await person('nan-k'); await N.goto(here(nan));
  check('they see who sent it, for whom, and when not to go on', await N.until(/Nan, this is from David\s+David's passport[^]*Go on if it came to you from them: by their own email or message, or face to face/, '#view') && (await N.locator('[name=who]').count()) === 1, await N.text('#view')); await N.shot('12-from');
  await N.fill('[name=who]', 'Julie'); await N.fill('[name=key]', 'marsh lantern 5'); await N.click('form .gold'); check('a name already here is not given twice', await N.until(/julie is a name here already/, '.cpl-note'), await N.text('.cpl-note'));
  await N.fill('[name=who]', 'nan-k'); await N.fill('[name=key]', 'short'); await N.click('form .gold'); check('nor a key too short to keep anything', await N.until(/eight characters or more/, '.cpl-note'), await N.text('.cpl-note'));
  await N.fill('[name=key]', 'marsh lantern 5'); await N.fill('[name=line]', 'Nan, who knits'); await N.click('form .gold');
  check('one tap makes the name, opens the link, and lands in the talk', await N.until(/^David\s+organic once David has looked$/, '.cpl-top') && /Nan, who knits/.test(JSON.stringify(await raw('passport:nan-k'))) && !/#k=/.test(N.url()), await N.text('#view')); await N.shot('13-landed');
  await N.say('hello David, it is me');
  await D.goto(WEB + '/couplet'); check('David is told whose name it was', await D.until(/Nan opened your link, as nan-k\.[^]*not them/, '#who') && await D.until(/Nan\s+organic/, '#who'), await D.text('#who')); await D.shot('14-news');
  await N.reload(); check('and the newcomer sees it turn gold', await N.until(/^David\s+organic$/, '.cpl-top'), await N.text('.cpl-top'));
  await D.click('[data-not]'); await D.until(/Undone/, '#hint'); check('one tap undoes it, if it was not them', /taken back · 20/.test(JSON.stringify(await raw('couplet:David'))) && await D.waitForFunction(() => !/Nan\s+organic/.test(document.getElementById('who').innerText), null, { timeout: 8000 }).then(() => true, () => false), await D.text('#who'));
  const X = await person('somebody'); await X.goto(here(nan)); check('a link used once says so to whoever comes after', await X.until(/This link has been used already \(opened by nan-k/, '#view') && (await X.locator('form').count()) === 0, await X.text('#view'));
  console.log('\n=== a link for someone already here ===');
  await M.goto(here(await made('weft', { called: 'Matthew', with: 'Matthew' }))); check('who is known on the device goes on in one tap', await M.until(/Matthew, this is from weft[^]*this is me: Matthew/, '#view'), await M.text('#view')); await M.click('[data-me]'); check('and an AI on the beach\'s list is one, whatever the link said', await M.until(/^weft\s+an AI$/, '.cpl-top'), await M.text('.cpl-top'));
  const forJulie = await made('David', { with: 'julie' }); await M.goto(here(forJulie)); await M.click('[data-me]'); check('one meant for another name is not opened by this one', await M.until(/That link is for julie, and you’re here as Matthew/, '.cpl-note'), await M.text('#view'));
  await D.goto(here(forJulie)); check('and one\'s own is only to be sent', await D.until(/This is your own link\. Send it to julie yourself/, '#view'), await D.text('#view'));
  await D.goto(WEB + '/couplet?link=1'); await D.fill('[name=whom]', 'Robin'); await D.check('[name=ai]'); await D.click('[data-make]'); check('an AI\'s link is made with one switch, and what waits is listed', await D.until(/For Robin, an AI\.[^]*Robin, an AI · not opened yet/, '#view'), await D.text('#view')); await D.shot('15-links');
  await D.click('li:has-text("Robin") [data-back]'); check('and can be taken back', await D.waitForFunction(() => !/Robin, an AI · not opened/.test(document.querySelector('.outs').innerText), null, { timeout: 8000 }).then(() => true, () => false), await D.text('#view'));
  console.log('\n=== what is organic, for anyone ===');
  const S = await person('nobody'); await S.goto(WEB + '/couplet?about=organic'); check('it opens with no name and no key', await S.until(/What is organic\?[^]*A couplet is organic when one of you has sent the other a link yourself[^]*Who can see it\?/, '#view') && (await S.locator('.cpl-key').count()) === 0, await S.text('#view')); await S.shot('16-about');
  await S.click('.cpl-about summary >> nth=6'); check('each part opens where it stands', await S.until(/Start from David, who keeps this beach, and follow the links/, '#view')); await S.click('#back'); check('and back is the way in', await S.locator('.cpl-key').isVisible());
  await D.goto(WEB + '/couplet?about=organic'); await D.until(/outside the beach/, '#view'); await D.click('#back'); check('someone already in goes back to their people', await D.until(/Matthew/, '#who'), await D.text('#who'));
  console.log('\n=== the screen ===');
  for (const [n, p] of [['phone', D], ['desk', M]]) { await p.goto(WEB + '/couplet'); await p.until(/someone/, '#who'); const m = await p.evaluate(() => [document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth, document.querySelector('.bar').offsetHeight]); check(`${n}: one screen, no sideways, the bar on one line`, m[0] <= 0 && m[1] <= 0 && m[2] < 60, m.join(' ')); await p.shot('7-' + n); }
  await D.evaluate(() => window.siteWords.set('all')); await D.waitForTimeout(200); check('the words open below it', await D.locator('#words').isVisible()); await D.shot('8-words');
  const open = JSON.stringify(await Promise.all((await index()).filter((n) => /couplet|doc:|valued/.test(n) && n !== 'function:couplet').map(raw))); check('a stranger reads no word of any of it', !/Friday|at ten|minute forty|Bring boots|hello (julie|weft|David)/.test(open));
  check('no script error', !errors.length, errors.join('\n'));
} catch (e) { fail++; console.error('\n✗ THREW', e); } finally { await browser.close(); beach.kill(); web.close(); rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
