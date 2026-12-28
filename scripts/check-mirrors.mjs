#!/usr/bin/env node
/* check-mirrors.mjs — /api/mirrors offline, the beach mocked: nobody is handed an old copy, and a crowd costs one read
 * (28 December 2026, lane live-pages.1; docs/pages/api.md).
 *
 * Run twice, against a beach that knows `?family=<name>` (a family's own part of the index) and one that answers it
 * with the whole index, as every beach did until then:
 *   - what is said is there at the next ask past a second, with no older copy in between, and the CDN is told so
 *   - the same words give the same tag, whenever they are read and whatever the clock says; new words another
 *   - three hundred asks in one moment cost the beach one index; a quiet family costs nothing but that
 *   - only what moved is read again; a block that will not read keeps its last words, its last tag, and is tried again
 *   - a first answer from somebody new, a fold kept, a room spoken in and a mirror wiped each show
 *
 *   node scripts/check-mirrors.mjs
 */
import assert from 'node:assert/strict';

const BLOCKS = {}, TOUCHED = {}, BORN = {};
let clock = Date.UTC(2026, 11, 28, 2, 0, 0), KNOWS = false, reads = [], broken = '';
Date.now = () => clock;
const iso = () => new Date(clock).toISOString();
function put(name, block) { if (!(name in BLOCKS)) BORN[name] = iso(); BLOCKS[name] = block; TOUCHED[name] = iso(); }
function wipe(name) { delete BLOCKS[name]; delete TOUCHED[name]; delete BORN[name]; }
const only = (o, names) => Object.fromEntries(Object.entries(o).filter(([k]) => names.includes(k)));
globalThis.fetch = async (url) => {
  const u = new URL(url), block = u.searchParams.get('block'), family = u.searchParams.get('family');
  const answer = (status, body) => ({ ok: status < 400, status, json: async () => structuredClone(body) });
  reads.push(block ? block : family && KNOWS ? '?family=' + family : 'INDEX');
  await null;
  if (block) return broken === block ? answer(500, {}) : block in BLOCKS ? answer(200, BLOCKS[block]) : answer(404, { error: 'not found' });
  const names = Object.keys(BLOCKS).sort();
  const its = family && KNOWS ? names.filter((n) => n === family || (n.startsWith(family + ':') && n.split(':').length === 2) || ['spine:', 'function:', 'pool:'].some((k) => n === k + family)) : names;
  return answer(200, { origin: 'beach', ...(family && KNOWS ? { family } : {}), blocks: its, touched: only(TOUCHED, its), born: only(BORN, its), now: { iso: iso(), address: '2026434714' } });
};
const { default: handler } = await import('../api/mirrors.js');
async function ask(query = { family: 'tai-chi' }) {
  const out = { headers: {} };
  await handler({ method: 'GET', query, headers: {} }, {
    setHeader: (k, v) => { out.headers[k.toLowerCase()] = v; }, status(c) { out.status = c; return this; },
    json(b) { out.body = b; return this; }, end() { return this; },
  });
  return out;
}

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
for (const knows of [false, true]) {
  KNOWS = knows; clock += 3600e3;
  for (const k of Object.keys(BLOCKS)) wipe(k);
  for (let i = 0; i < 40; i++) put('other:hand-' + i, { _: 'another family', 1: 'x' });
  put('spine:tai-chi', { _: 'TAI CHI', 1: 'BEFORE' }); put('function:tai-chi', { _: 'the law' }); put('pool:tai-chi', { _: 'the room' });
  put('tai-chi:ann', { _: 'ann', 1: 'I would step back.' });
  put('tai-chi-two:bo', { _: 'a family whose name begins the same' }); put('tai-chi:deep:er', { _: 'not a mirror' });
  clock += 5000;

  const one = await ask();
  ok(one.status === 200 && Object.keys(one.body.mirrors).join() === 'ann', 'its own mirrors and no other’s');
  ok(one.headers['vercel-cdn-cache-control'] === 'max-age=1', 'one second at the CDN, and never a stale copy');
  ok(one.body.beside['pool:tai-chi'] && one.body.beside['spine:tai-chi'] && one.body.beside['function:tai-chi'], 'when its room, its words and its law last changed');
  ok(one.body.fold === null && !reads.includes('tai-chi'), 'no fold stands, and none is asked for');

  /* quiet: the index and nothing else, the same tag though the clock has moved */
  clock += 2000; reads = [];
  const two = await ask();
  ok(reads.length === 1, 'a quiet family costs one read (' + reads + ')');
  ok(two.headers.etag === one.headers.etag && two.body.now.iso !== one.body.now.iso, 'the same words, the same tag, whatever the time');

  /* a crowd in one moment */
  clock += 2000; reads = [];
  await Promise.all(Array.from({ length: 300 }, () => ask()));
  ok(reads.length === 1, 'three hundred asks at once cost one read, not ' + reads.length);

  /* somebody new says something; the next ask past a second has it, and reads that block alone */
  clock += 2000; put('tai-chi:relaxedturtle', { _: 'hers', 1: 'You should yield.' }); clock += 1100; reads = [];
  const three = await ask();
  ok(three.body.mirrors.relaxedturtle[1] === 'You should yield.' && three.headers.etag !== two.headers.etag, 'a first answer shows at the next ask');
  ok(reads.filter((r) => r !== 'INDEX' && !r.startsWith('?')).join() === 'tai-chi:relaxedturtle', 'and only that block was read (' + reads + ')');
  ok(three.body.born.relaxedturtle && three.body.touched.relaxedturtle, 'with when it came and when it last changed');

  /* she changes it, a little later */
  put('tai-chi:relaxedturtle', { _: 'hers', 1: 'You should yield, but keep your own stability.' }); clock += 1100;
  const four = await ask();
  ok(four.body.mirrors.relaxedturtle[1].endsWith('stability.') && four.headers.etag !== three.headers.etag, 'a changed answer shows at the next ask');

  /* a block that will not read */
  clock += 2000; put('tai-chi:ann', { _: 'ann', 1: 'I would turn.' }); broken = 'tai-chi:ann'; clock += 1100;
  const five = await ask();
  ok(five.body.mirrors.ann[1] === 'I would step back.' && five.headers.etag === four.headers.etag, 'a block that will not read keeps its last words and its last tag');
  broken = ''; clock += 1100;
  const six = await ask();
  ok(six.body.mirrors.ann[1] === 'I would turn.' && six.headers.etag !== five.headers.etag, 'and is read again at the next ask');

  /* the fold, the room, a wipe */
  clock += 2000; put('tai-chi', { _: 'the fold', 1: 'So far: yield.' }); clock += 1100;
  const seven = await ask();
  ok(seven.body.fold[1] === 'So far: yield.' && seven.headers.etag !== six.headers.etag, 'a fold kept shows');
  clock += 2000; put('pool:tai-chi', { _: 'the room', 1: { _: 'hello' } }); clock += 1100;
  const eight = await ask();
  ok(eight.headers.etag !== seven.headers.etag && eight.body.beside['pool:tai-chi'] !== seven.body.beside['pool:tai-chi'], 'a word in the room moves the tag');
  clock += 2000; wipe('tai-chi:ann'); clock += 1100;
  const nine = await ask();
  ok(!nine.body.mirrors.ann && nine.headers.etag !== eight.headers.etag, 'a mirror wiped is gone');

  ok(reads.some((r) => r === (knows ? '?family=tai-chi' : 'INDEX')) && !reads.some((r) => r === (knows ? 'INDEX' : '?family=tai-chi')), knows ? 'a beach that knows the question is never asked for its whole index' : 'a beach that does not is read whole');
  reads = [];
  ok((await ask({ family: 'tai-chi', _t: '9' })).status === 308 && (await ask({ family: 'Tai-Chi' })).status === 308 && (await ask({ family: 'no/such' })).status === 400 && !reads.length, 'one address a family, and nothing else reaches the beach');
}
console.log(`check-mirrors: ${n} of ${n}`);
