#!/usr/bin/env node
/* check-follow.mjs — siteLive.follow (theme.js) on a page of its own, offline, its clock run by hand (28 December 2026,
 * lane live-pages.1; docs/pages/theme-js-sitelive.md): the rhythm of its asking, that a change is painted once and what
 * the reader holds is left alone, what is told and what is never quoted, the pause, a tab out of sight, a beach that does
 * not answer, a crowd, and the engine's floor.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-follow.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), ORIGIN = 'https://happyseaurchin.com';

/* a page as the crafted pages are: a list in the open, one behind a tap, one its page holds nowhere until you have answered */
const PAGE = `<!doctype html><html lang="en" data-proposal="demo"><head><meta charset="utf-8"><title>demo</title><script src="/theme.js"></script></head><body data-plex="off">
<main><h1>Demo</h1><ul id="open"></ul><details class="others"><summary>Others <span class="tally" data-at="1.1"></span></summary><ul id="shut"></ul></details>
<div class="cform" id="mine"><textarea aria-label="Your answer"></textarea></div><textarea id="free" aria-label="Another"></textarea><div style="height:3000px"></div><ul id="far"></ul></main>
<script>
var FAM = 'demo', M = {}, LOOKS = [], READS = 0, ME = localStorage.getItem('render:who') || '';
function read(){ READS++; return fetch('/api/mirrors?family=' + FAM).then(function (r) { return r.json(); }).then(function (d) { M = d.mirrors; }); }
function at(b, a) { return a.replace('.', '').split('').reduce(function (n, k) { return n && typeof n === 'object' ? n[k] : undefined; }, b); }
function list(id, a) { document.getElementById(id).innerHTML = Object.keys(M).map(function (h) { var t = at(M[h], a); t = t && typeof t === 'object' ? t._ : t; return typeof t === 'string' && t ? '<li><b>' + h + '</b> ' + t + '</li>' : ''; }).join(''); }
function paint() {
  list('open', '1'); list('shut', '1.1'); list('far', '1.11');
  var host = document.getElementById('mine'), box = host.querySelector('textarea'), own = ME && at(M[ME] || {}, '1');
  if (own && !host.hasAttribute('data-filled')) { host.setAttribute('data-filled', own); if (!box.value) box.value = own; }
}
read().then(paint);
siteLive.follow(FAM, function (moved) { LOOKS.push(moved); return read().then(paint); });
</script></body></html>`;

let stands, turn, asks, down;
const browser = await chromium.launch();
async function open(who = '') {
  stands = { ann: { _: 'ann', 1: 'I would step back.' } }; turn = 0; asks = []; down = false;
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 800 }, reducedMotion: 'reduce' });
  if (who) await ctx.addInitScript((w) => localStorage.setItem('render:who', w), who);
  await ctx.clock.install({ time: new Date('2026-12-28T02:00:00Z') });
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url()), h = route.request().headers();
    if (u.origin !== ORIGIN) return route.abort();
    if (u.pathname === '/demo') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: PAGE });
    if (u.pathname === '/theme.js') return route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: readFileSync(join(ROOT, 'theme.js')) });
    if (u.pathname === '/api/mirrors' && u.searchParams.get('family') === 'demo') {
      const tag = 'W/"' + turn + '"', held = h['if-none-match'] || '';
      asks.push(held);
      if (down) return route.fulfill({ status: 502, body: '{}' });
      if (held === tag) return route.fulfill({ status: 304, headers: { etag: tag } });
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { etag: tag }, body: JSON.stringify({ family: 'demo', mirrors: stands, fold: null, beside: { 'pool:demo': 'r' + (stands.__room || 0) }, now: { iso: new Date(Date.UTC(2026, 11, 28, 2, 0, turn)).toISOString() } }) });
    }
    return route.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(ORIGIN + '/demo'); await page.waitForTimeout(250);
  /* the page's clock in small steps, each answered before the next: an ask is only planned once the last has come back */
  const run = async (s) => { for (let left = s * 1000, by = s > 100 ? 2500 : 500; left > 0; left -= by) { await ctx.clock.runFor(Math.min(by, left)); await page.waitForTimeout(12); } await page.waitForTimeout(80); };
  return { ctx, page, errors, run, looks: () => page.evaluate(() => LOOKS.length), foot: () => page.evaluate(() => (document.querySelector('.site-said') || {}).textContent || ''),
    lit: () => page.evaluate(() => [...document.querySelectorAll('.site-just')].map((e) => e.tagName + ' ' + e.textContent.trim()).join(' | ')), close: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const say = (h, at, line) => { const b = stands[h] = structuredClone(stands[h] || { _: h }); let n = b; const ds = at.replace('.', ''); [...ds].forEach((k, i) => { if (i === ds.length - 1) { if (n[k] && typeof n[k] === 'object') n[k]._ = line; else n[k] = line; } else { if (typeof n[k] !== 'object') n[k] = { _: n[k] || '' }; n = n[k]; } }); turn++; };
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

{ /* the rhythm, and one painting a change */
  const p = await open();
  const start = asks.length;                                    // the page's own reading, and the kit's for its Value button
  ok(start <= 2 && await p.looks() === 0, 'the page reads at its start, and is told nothing');
  await p.run(10);
  ok(asks.length - start >= 3 && asks.length - start <= 5 && asks.slice(start).every((t) => t === 'W/"0"'), 'then asks every two seconds, with the tag it holds (' + (asks.length - start) + ' in ten)');
  ok(await p.looks() === 0, 'nothing new paints nothing');
  say('relaxedturtle', '1', 'You should yield, but keep your own stability.'); const was = asks.length, reads = await p.page.evaluate(() => READS);
  await p.run(2.3);
  ok(await p.looks() === 1 && (await p.page.textContent('#open')).includes('keep your own stability'), 'a line said shows within a couple of seconds, painted once');
  ok(asks.length - was <= 2 && await p.page.evaluate(() => READS) === reads + 1, 'the page’s own reading is answered with what was heard');
  ok((await p.lit()).startsWith('LI relaxedturtle') && !await p.foot(), 'it lights where it stands, and nothing more is said');
  await p.close();
}
{ /* what is told, and what is never quoted */
  const p = await open();
  say('bo', '1.1', 'a secret kept behind a tap'); await p.run(2.3);
  ok((await p.lit()).startsWith('SUMMARY') && !await p.foot() && !await p.page.evaluate(() => document.querySelector('details').open), 'behind a closed drop-down its heading lights, and it stays closed');
  say('cy', '1.11', 'a line far down the page, beyond the screen'); await p.run(2.3);
  ok((await p.foot()).startsWith('cy ‘a line far down') && (await p.foot()).endsWith('See it'), 'off the screen, one line at the foot, with a way to it');
  await p.page.click('.site-said button'); await p.page.waitForTimeout(150);
  ok(await p.page.evaluate(() => { const r = document.querySelector('#far li').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }) && !await p.foot(), 'and See it goes there');
  say('di', '1.2', 'words this page holds nowhere yet'); await p.run(2.3);
  ok((await p.foot()) === 'di has just answered', 'words the page holds nowhere are not quoted, only whose they are');
  await p.run(11); ok(!await p.foot(), 'the line goes after ten seconds');
  say('ed', '1.9', 'the title is too long for a phone'); await p.run(2.3); ok(!await p.foot() && await p.looks() === 4, 'Builder’s lines paint and are not told');
  say('ann', '1', 'WITHDRAWN'); await p.run(2.3); ok(!await p.foot(), 'nor is a line withdrawn');
  await p.close();
}
{ /* the reader's own */
  const p = await open('relaxedturtle');
  say('relaxedturtle', '1', 'You should yield.'); await p.run(2.3);
  ok(await p.page.inputValue('#mine textarea') === 'You should yield.', 'words said through the reader’s own AI come into their box');
  say('relaxedturtle', '1', 'You should yield, and keep contact.'); await p.run(2.3);
  ok(await p.page.inputValue('#mine textarea') === 'You should yield, and keep contact.', 'and so do the words that take their place');
  await p.page.fill('#mine textarea', 'something new I am writing'); say('relaxedturtle', '1', 'Changed again elsewhere.'); await p.run(2.3);
  ok(await p.page.inputValue('#mine textarea') === 'something new I am writing', 'what they have written since is theirs');
  await p.page.evaluate(() => { document.getElementById('free')._dictate = { listening: () => window.EAR }; window.EAR = true; });
  const l = await p.looks(); say('ann', '1', 'said while the reader is speaking'); await p.run(6);
  ok(await p.looks() === l, 'nothing is painted while their microphone is listening');
  await p.page.evaluate(() => { window.EAR = false; }); await p.run(1); ok(await p.looks() === l + 1, 'and it is painted when it stops');
  await p.close();
}
{ /* less when nobody is here, nothing when nobody has been for ten minutes, or while out of sight */
  const p = await open();
  await p.run(301); let a = asks.length; await p.run(30); ok(asks.length - a >= 5 && asks.length - a <= 7, 'after five quiet minutes, every five seconds (' + (asks.length - a) + ' in thirty)');
  await p.run(290); a = asks.length; await p.run(120); ok(asks.length === a && (await p.page.textContent('.site-live')).includes('Paused'), 'after ten it asks nothing, and says so');
  say('fay', '1', 'said while the page slept'); await p.page.mouse.move(200, 200); await p.page.waitForTimeout(250);
  ok((await p.page.textContent('#open')).includes('while the page slept'), 'the first sign of somebody brings what was missed');
  await p.page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.GONE }); window.GONE = true; });
  await p.run(4); a = asks.length; say('gus', '1', 'said while it was out of sight'); await p.run(60); ok(asks.length === a, 'out of sight it asks nothing');
  await p.page.evaluate(() => { window.GONE = false; document.dispatchEvent(new Event('visibilitychange')); }); await p.page.waitForTimeout(250);
  ok((await p.page.textContent('#open')).includes('out of sight'), 'and at once when it is looked at again');
  await p.close();
}
{ /* a beach that does not answer, the engine's floor, a crowd, and stopping */
  const p = await open(); down = true; await p.run(2.3); let a = asks.length; await p.run(26); ok(asks.length - a <= 3, 'a beach that does not answer is asked less and less (' + (asks.length - a) + ' in twenty-six seconds)');
  down = false; say('hal', '1', 'back again'); await p.run(35); ok((await p.page.textContent('#open')).includes('back again'), 'and found when it is back');
  await p.page.evaluate(() => { siteLive.every = 30000; }); await p.run(4); a = asks.length; await p.run(64); ok(asks.length - a >= 1 && asks.length - a <= 3, 'the engine’s floor slows every page (' + (asks.length - a) + ' in sixty-four seconds at thirty)');
  await p.page.evaluate(() => { siteLive.every = 0; }); for (let i = 0; i < 100; i++) stands['hand-' + i] = { _: 'x', 1: 'line ' + i }; turn++; await p.run(33); a = asks.length; await p.run(40);
  ok(asks.length - a >= 3 && asks.length - a <= 5, 'a hundred hands, ten seconds apart (' + (asks.length - a) + ' in forty)');
  await p.close();
}
await browser.close();
console.log(`check-follow: ${n} of ${n}`);
