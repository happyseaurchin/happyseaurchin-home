// check-nomad-mind.mjs — the AI that comes with a ticket (api/mind.js), offline: the beach, the ticket engine and Claude are all
// stood in for, and no key is real. The law's line is read by the engine's own code (api/engine.js), so what is written on the beach
// is what is sold.
//
//   node scripts/check-nomad-mind.mjs
import { createRequire } from 'node:module';
import { thingTerms } from '../api/engine.js';
const need = createRequire(import.meta.url), N = need('../nomad/engine.js'), D = need('../nomad/doors.js');
let ok = 0, bad = 0; const is = (what, got, want = true) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a === b) ok++; else { bad++; console.log(`✗ ${what}\n    got  ${a}\n    want ${b}`); } };
const LINE = 'ticket: 90 days · £5 (1,000 turns), £1 (150 turns), £10 (2,200 turns) · opens an AI to speak for the world · paid to happyseaurchin — set by happyseaurchin. Sold from its page alone.', SHOP = 'https://tickets.example/share/ticket';
const B = {}, L = {}, asked = [], posts = [], paid = {}; let line = LINE, answers = 200, beachUp = true;
const J = (status, body, head) => ({ ok: status < 300, status, headers: new Headers({ 'content-type': 'application/json', ...(head || {}) }), json: async () => body, text: async () => JSON.stringify(body), body: [JSON.stringify(body)] });
globalThis.fetch = async (url, o) => {
  const u = new URL(url), body = o && o.body ? JSON.parse(o.body) : null;
  if (u.hostname === 'api.anthropic.com') { asked.push({ body, key: o.headers['x-api-key'] }); return J(answers, answers === 200 ? { content: [{ type: 'text', text: 'SEEN a heron.' }], usage: { input_tokens: 900, output_tokens: 40 }, stop_reason: 'end_turn' } : { error: { message: 'no' } }); }
  if (u.pathname === '/api/engine') return J(200, { tickets: paid[u.searchParams.get('handle')] || [], thing: { name: 'nomad', ticket: line ? { ...thingTerms({ _: 'the law', 7: { 2: line } }, { machine: SHOP }) } : { ticketDays: 30, ticketPrices: [100, 1000], machine: SHOP, free: true, notOnSale: 'nomad is free to everyone' } } });
  if (!beachUp) return J(500, {}); const at = u.origin + u.pathname.replace('/.well-known/pscale-beach', '') + '|', name = body ? body.block : u.searchParams.get('block'), k = at + name;
  if (!body) return B[k] ? J(200, B[k]) : J(404, { error: 'none' });
  posts.push(body); if (L[k] && L[k] !== body.secret) return J(403, { error: 'secret does not match' });
  if (body.append) { const r = N.add(B[k] || { _: name }, body.content); B[k] = r.b; return J(200, { ok: true, slot: r.slot }); }
  if (B[k] && !body.confirm) return J(400, { error: 'confirm' }); B[k] = body.content; if (body.new_lock) L[k] = body.new_lock; return J(200, { ok: true });
};
const { answer, holder, nth, turnsOf } = await import('../api/mind.js'), get = async () => (await answer('GET', {})).body, show = (word) => answer('POST', { word });
const ask = (pass, o) => answer('POST', { pass, system: 's', input: 'i', size: 'small', max: 10, ...(o || {}) });

delete process.env.MIND_KEY; delete process.env.VAULT_KEY_CLAUDE;
is('shut where the site has no key', [await get(), (await show('x')).status], [{ open: false }, 503]);
process.env.VAULT_KEY_CLAUDE = 'not-a-key'; answers = 401; is('shut where the key does not answer, so nothing is sold on it', await get(), { open: false });
process.env.VAULT_KEY_CLAUDE = 'not-a-key-2'; answers = 200; const sale = await get();
is('open on the key the site already has, at the prices the law names', sale, { open: true, days: 90, machine: SHOP, sale: [{ pence: 500, turns: 1000 }, { pence: 100, turns: 150 }, { pence: 1000, turns: 2200 }] });
await get(); is('and asked once in ten minutes whether it answers, not every time', asked.length, 2);
is('a price with nothing beside it holds 200 a pound', [turnsOf('ticket: 30 days · £5, £1', 500), turnsOf(LINE, 700)], [1000, 1400]);
line = ''; is('with no line in the law there is nothing to buy, and a ticket bought before still plays', await get(), { open: true }); line = LINE;

// ── a ticket ──
const word = D.tickets.make(), who = holder(word); is('the page and the house make the same name of a word, and the word is not in it', [who, who.includes(word.slice(0, 8)), /^[A-Za-z0-9_-]{2,32}$/.test(who)], ['nomad-' + (await D.print('nomad', word)).slice(0, 20), false, true]);
is('a word that is not one', (await show('short')).status, 400); is('nothing paid yet', [(await show(word)).status, (await show(word)).body.held], [402, 0]);
const T = (amount, landed) => ({ amount, for: 'nomad', use: '', landed, until: '2099-03-27T23:59:59.000Z' }); paid[who] = [T(1, '2026-12-27T15:00:00Z')];
const got = (await show(word)).body; is('paid: a pass, and what it holds', [typeof got.pass, got.left, got.more, got.held, got.until], ['string', 599, 0, 1, '2099-03-27T23:59:59.000Z']);
const meter = Object.keys(B).find((k) => /meter:/.test(k)); is('its meter stands at the open world, latched, under the print alone', [meter.startsWith(`https://beach.happyseaurchin.com/w/nomad|meter:${who}-`), !!L[meter]], [true, true]);
is('the word itself is written nowhere', JSON.stringify([posts, B]).includes(word), false); is('another word finds nothing', (await show(D.tickets.make())).status, 402);

const n = asked.length, first = await ask(got.pass, { max: 99999 }), said = asked[n];
is('Claude’s own answer, handed on, with what is left', [first.status, JSON.parse(first.from.body[0]).content[0].text, first.head['X-Left'], first.head['X-Model']], [200, 'SEEN a heron.', '598', 'claude-haiku-5-5']);
is('clamped, on the house’s key, and marked for whom', [said.body.max_tokens, said.body.model, said.key, said.body.metadata.user_id.includes(who)], [2000, 'claude-haiku-5-5', 'not-a-key-2', true]);
const own = D.mind({ kind: 'key', house: 'Anthropic', pair: 'quick', key: 'theirs' }), k0 = asked.length; await own.ask({ system: 's', input: 'i', size: 'small', max: 700 }); await own.ask({ system: 's', input: 'i', size: 'large', max: 1100 }); await answer('POST', { pass: got.pass, system: 's', input: 'i', size: 'large', max: 1100 });
is('what shapes the world thinks first, on a player’s own key and on a ticket alike; the rest answers at once', asked.slice(k0).map((x) => [x.key, x.body.max_tokens, (x.body.thinking || {}).type]), [['theirs', 700, 'disabled'], ['theirs', 4100, undefined], ['not-a-key-2', 4100, undefined]]);
is('nothing too long', (await ask(got.pass, { input: 'x'.repeat(40001) })).status, 400); await ask(got.pass, { stream: true }); is('told as it is written where that is asked for', [asked[n].body.stream, asked[asked.length - 1].body.stream], [undefined, true]);
is('a pass that was altered', (await ask(got.pass.replace(/^./, 'x'))).status, 401); answers = 529; is('the AI does not answer: said, with what is left', [(await ask(got.pass)).status, (await ask(got.pass)).body.left], [502, 594]); answers = 200;
beachUp = false; const before = asked.length; is('no count, no call', [(await ask(got.pass)).status, asked.length], [503, before]); beachUp = true;

// ── told out, and more bought ──
line = LINE.replace('150 turns', '5 turns'); const w2 = D.tickets.make(), h2 = holder(w2); paid[h2] = [T(1, '2026-12-27T15:00:00Z')]; const few = (await show(w2)).body; is('a small one', few.left, 19);
const m0 = asked.length, many = await Promise.all(Array.from({ length: 30 }, () => ask(few.pass))); is('thirty at once, and it still holds nineteen', [many.filter((r) => r.status === 200).length, many.filter((r) => r.status === 402).length, asked.length - m0], [19, 11, 19]);
is('told out: said so, and not that nothing was paid', [(await show(w2)).status, (await show(w2)).body], [402, { error: 'this ticket has told its last turn', held: 1 }]);
paid[h2].push(T(5, '2026-12-28T09:00:00Z')); const next = (await show(w2)).body; is('another bought on the same word carries on from it', [next.left, next.more, next.held, (await ask(next.pass)).status], [3999, 0, 2, 200]);
line = LINE; const w3 = D.tickets.make(); paid[holder(w3)] = [T(5, '2026-12-28T09:00:00Z'), T(1, '2026-12-27T15:00:00Z')]; const two = (await show(w3)).body; is('two at once: the older first, and the newer counted beside it', [two.left, two.more], [599, 4000]);

process.env.MIND_KEY = 'another'; is('a key changed: old passes stop, and the ticket still plays', [(await ask(got.pass)).status, (await show(word)).body.left], [401, 599]);
delete process.env.MIND_KEY; delete process.env.VAULT_KEY_CLAUDE; is('no key, and it is off at once, passes and all', (await ask(got.pass)).status, 503);
is('how many lines an address means', ['9', '11', '99', '111', '999'].map(nth), [9, 10, 90, 91, 819]);
console.log(`${bad ? '✗' : '✓'} ${ok} held${bad ? `, ${bad} did not` : ''}`); process.exit(bad ? 1 : 0);
