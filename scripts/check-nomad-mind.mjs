// check-nomad-mind.mjs — the house's mind inside a ticket's price (api/mind.js), offline: the beach, the ticket engine and
// the model are all stood in for, and no key is real.
//
//   node scripts/check-nomad-mind.mjs
import { createRequire } from 'node:module';
const N = createRequire(import.meta.url)('../nomad/engine.js');
let ok = 0, bad = 0; const is = (what, got, want = true) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) ok++; else { bad++; console.log(`✗ ${what}\n    got  ${a}\n    want ${b}`); } };
const B = {}, L = {}, asked = [], posts = []; let held = true, answers = 200;
const J = (status, body) => ({ ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
globalThis.fetch = async (url, o) => {
  const u = new URL(url), body = o && o.body ? JSON.parse(o.body) : null;
  if (u.hostname === 'api.anthropic.com') { asked.push({ body, key: o.headers['x-api-key'] }); return J(answers, answers === 200 ? { content: [{ type: 'text', text: 'SEEN a heron.' }], usage: { input_tokens: 900, output_tokens: 40 }, stop_reason: 'end_turn' } : { error: { message: 'no' } }); }
  if (u.pathname === '/api/engine') return J(200, { tickets: held ? [{ for: 'nomad', until: '2027-01-20T23:59:59.000Z', landed: '2026-12-21T10:00:00Z', amount: 100 }] : [], thing: { name: 'nomad', ticket: { ticketDays: 30, ticketPrices: [100], opens: 'open play' } }, law: { money: 'real', ticketPrices: [100] } });
  const at = u.origin + u.pathname.replace('/.well-known/pscale-beach', '') + '|', name = body ? body.block : u.searchParams.get('block'), k = at + name;
  if (!body) return B[k] ? J(200, B[k]) : J(404, { error: 'none' });
  posts.push(body); if (L[k] && L[k] !== body.secret) return J(403, { error: 'secret does not match' });
  if (body.append) { const r = N.add(B[k] || { _: name }, body.content); B[k] = r.b; return J(200, { ok: true, slot: r.slot }); }
  if (B[k] && !body.confirm) return J(400, { error: 'confirm' }); B[k] = body.content; if (body.new_lock) L[k] = body.new_lock; return J(200, { ok: true });
};
const { answer, nth } = await import('../api/mind.js'), HOME = 'https://beach.happyseaurchin.com/w/nomad-oak-42', P = HOME + '|passport:Ann Whit';
delete process.env.MIND_KEY; delete process.env.MIND_SECRET;
is('shut until it is switched on', [(await answer('GET', {})).body, (await answer('POST', { name: 'Ann Whit', home: HOME })).status], [{ open: false }, 503]);
process.env.MIND_KEY = 'not-a-key'; process.env.MIND_SECRET = 'short'; is('and with a secret too short to keep one', (await answer('GET', {})).body.open, false);
process.env.MIND_SECRET = 'any long random words will do here'; process.env.MIND_CALLS = '12'; is('open once both stand', (await answer('GET', {})).body, { open: true, calls: 12 });
is('only a table on the beach', (await answer('POST', { name: 'Ann Whit', home: 'https://elsewhere.example/w/nomad' })).status, 400);
B[P] = { _: 'a ditcher', 3: { _: 'mud to the knee', 1: 'x' } };
const { word } = (await answer('POST', { name: 'Ann Whit', home: HOME })).body; is('a word nobody has written yet proves nothing', (await answer('POST', { name: 'Ann Whit', home: HOME, word })).status, 401);
B[P]['3']['9'] = word; is('nor does another name’s', (await answer('POST', { name: 'Bram', home: HOME, word })).status, 401); is('nor one that was made up', (await answer('POST', { name: 'Ann Whit', home: HOME, word: Date.now() + '-abc' })).status, 401);
held = false; const none = await answer('POST', { name: 'Ann Whit', home: HOME, word }); is('no ticket, and where to get one', [none.status, /ticket\?for=nomad/.test(none.body.door)], [402, true]); held = true;
const got = await answer('POST', { name: 'Ann Whit', home: HOME, word }); is('the word read back and a ticket held: a pass', [got.status, got.body.until, got.body.calls, typeof got.body.pass], [200, '2027-01-20', 12, 'string']);
const pass = got.body.pass, meter = Object.keys(B).find((k) => /meter:nomad-/.test(k)); is('its meter stands, latched, and not under anything of the player’s', [meter.split('|')[1], !!L[meter]], ['meter:nomad-Ann-Whit-2027-01-20', true]);
const first = await answer('POST', { pass, system: 's', input: 'i', size: 'small', max: 99999 }); is('an answer, and what is left', [first.body.text, first.body.left], ['SEEN a heron.', 11]);
is('clamped, on the house’s own key', [asked[0].body.max_tokens, asked[0].body.model, asked[0].key], [2000, 'claude-haiku-5-5', 'not-a-key']); is('nothing too long', (await answer('POST', { pass, system: 's', input: 'x'.repeat(60001) })).status, 400);
const many = await Promise.all(Array.from({ length: 20 }, () => answer('POST', { pass, system: 's', input: 'i', size: 'small', max: 10 }))); is('twenty at once, and it still holds twelve', [many.filter((r) => r.status === 200).length, many.filter((r) => r.status === 402).length, asked.length], [11, 9, 12]);
is('a second pass is the same ticket', (await answer('POST', { pass: (await answer('POST', { name: 'Ann Whit', home: HOME, word })).body.pass, system: 's', input: 'i' })).status, 402);
is('a pass that was altered', (await answer('POST', { pass: pass.replace(/^./, 'x'), system: 's', input: 'i' })).status, 401);
delete process.env.MIND_KEY; is('switched off, it is off at once, passes and all', (await answer('POST', { pass, system: 's', input: 'i' })).status, 503);
is('the player’s own key was never asked for', JSON.stringify(posts).includes('ann-key'), false); is('how many lines an address means', ['9', '11', '99', '111', '999'].map(nth), [9, 10, 90, 91, 819]);
console.log(`${bad ? '✗' : '✓'} ${ok} held${bad ? `, ${bad} did not` : ''}`); process.exit(bad ? 1 : 0);
