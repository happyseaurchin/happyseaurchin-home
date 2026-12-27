/**
 * /api/mind — the AI that comes with a ticket, for a player of NOMAD who brings none of their own (nomad/doors.js, 'ticket').
 *
 *   GET                                               { open, days, sale: [{ pence, turns }], machine }
 *   POST { word }                                     { pass, left, more, until, held }     what that word holds: this ticket, and any after it
 *   POST { pass, system, input, size, max, stream }   Claude's own answer, as it comes; X-Left is the calls the ticket still holds
 *
 * THE KEY is one of the site's own on Vercel and never leaves here: MIND_KEY where one is kept for this alone, else the one the site
 * has had since July, VAULT_KEY_CLAUDE. Nothing else need be set. It says it is open only once the key has really answered, so no
 * ticket is offered on a key that has run dry. MIND_LARGE names a larger model for the calls that shape the world (Haiku, unless set).
 *
 * WHAT A TICKET IS stands in Nomad's law on the beach and nowhere here: 'ticket: 90 days · £5 (1,000 turns), £1 (150 turns) · opens …'
 * (function:nomad). Another price, or more turns for it, is a word changed there. A turn is four calls for one player alone.
 *
 * WHO IS ASKING is a word made on the player's own device. The ticket is held by a print of it, nomad-<20 hex digits>, so the open
 * ledger names nobody, and whoever has the word has the ticket: it can be taken to another device, or given away.
 *
 * WHAT A TICKET HAS SPENT is one latched block a ticket on the beach, a line a call, and the beach's own numbering of the lines is
 * the count: one act, no race, and nothing shared between players, so it is no busier for a million of them. Tickets sold times what
 * they hold is the most the house can spend, and every call is clamped so that this stays near what was paid, even by somebody who
 * means to waste it.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const BEACH = 'https://beach.happyseaurchin.com', AT = '/.well-known/pscale-beach', HOME = `${BEACH}/w/nomad`, ENGINE = 'https://happyseaurchin.com/api/engine?thing=nomad';
const CLAUDE = 'https://api.anthropic.com/v1/messages', SMALL = 'claude-haiku-5-5', LONGEST = 40000, MOST = 2000, PASS_MS = 12 * 3600000, CALLS = 4;
const keyOf = () => process.env.MIND_KEY || process.env.VAULT_KEY_CLAUDE || '';

/** What signs the passes and latches the meters is made from the key itself, so there is nothing more to keep. */
const sign = (key, what) => createHmac('sha256', createHmac('sha256', key).update('nomad').digest()).update(what).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const seal = (key, o) => { const body = Buffer.from(JSON.stringify(o)).toString('base64url'); return `${body}.${sign(key, 'pass ' + body)}`; };
const unseal = (key, t) => { const [body, sig] = String(t || '').split('.'); if (!body || !sig || !same(sig, sign(key, 'pass ' + body))) return null; try { const o = JSON.parse(Buffer.from(body, 'base64url').toString()); return o.exp > Date.now() ? o : null; } catch (e) { return null; } };
/** The name a ticket is held by, made from the device's word. nomad/doors.js makes the same one. */
export const holder = (word) => 'nomad-' + createHash('sha256').update('nomad\n' + word).digest('hex').slice(0, 20);
/** An address the beach gave a new line, as how many lines there are: 9 is the ninth, 11 the tenth, 111 the ninety-first. */
export const nth = (slot) => String(slot).split('').reduce((n, d) => n * 9 + Number(d), 0);
/** How many turns a price holds: what the law says beside it, else 200 for a pound. */
export const turnsOf = (line, pence) => { const m = [...String(line || '').matchAll(/£\s*(\d+(?:\.\d{1,2})?)\s*\((\d[\d,]*)\s+turns\)/g)].find((x) => Math.round(x[1] * 100) === pence); return m ? +m[2].replace(/,/g, '') : Math.round(pence * 2); };

const post = async (body) => { const r = await fetch(HOME + AT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); return { ...(await r.json().catch(() => ({}))), ok: r.ok }; };
const engine = async (who) => { const r = await fetch(ENGINE + (who ? '&handle=' + who : ''), { headers: { Accept: 'application/json' }, cache: 'no-store' }); if (!r.ok) throw new Error('the engine answered ' + r.status); return r.json(); };
const ask = (key, body, wait) => fetch(CLAUDE, { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(wait) });

/** Whether the key really answers, asked again every ten minutes, or every minute while it doesn't. */
let well = { at: 0, ok: false, key: '' };
async function awake(key) {
  if (well.key === key && Date.now() - well.at < (well.ok ? 600000 : 60000)) return well.ok;
  const r = await ask(key, { model: SMALL, max_tokens: 8, thinking: { type: 'disabled' }, messages: [{ role: 'user', content: 'Answer with one word: here.' }] }, 15000).catch(() => null);
  well = { at: Date.now(), ok: !!(r && r.ok), key }; return well.ok;
}

/** One request answered: { status, body }, or { status, head, from } where Claude's own answer is handed on as it comes. */
export async function answer(method, b) {
  const key = keyOf(), say = (status, body) => ({ status, body });
  if (method === 'GET') {
    if (!key || !(await awake(key))) return say(200, { open: false });
    const t = ((await engine('').catch(() => ({}))).thing || {}).ticket, on = !!(t && t.line && !t.notOnSale && /^https:/.test(t.machine || ''));
    return say(200, { open: true, ...(on ? { days: t.ticketDays, machine: t.machine, sale: t.ticketPrices.map((pence) => ({ pence, turns: turnsOf(t.line, pence) })) } : {}) });
  }
  if (method !== 'POST') return say(405, { error: 'GET or POST' });
  if (!key) return say(503, { error: 'no AI is kept here just now' });

  if (b.word !== undefined) {
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(String(b.word))) return say(400, { error: 'that is not a ticket' });
    const who = holder(b.word), e = await engine(who), line = ((e.thing || {}).ticket || {}).line;
    const mine = (e.tickets || []).filter((t) => t.for === 'nomad' && !t.use && t.amount > 0).sort((x, y) => String(x.landed).localeCompare(String(y.landed)));
    if (!mine.length) return say(402, { error: 'no ticket has come through on this device yet', held: 0 });
    // the oldest first; a ticket that has told its last is passed over, and the next one begins
    const holdsOf = (t) => turnsOf(line, Math.round(t.amount * 100)) * CALLS;
    for (const [i, t] of mine.entries()) {
      const holds = holdsOf(t), m = `meter:${who}-${(Date.parse(t.landed) || 0).toString(36)}-${sign(key, 'meters').slice(0, 4).replace(/[^A-Za-z0-9]/g, 'x').toLowerCase()}`;
      await post({ block: m, content: { _: `The calls this ticket has made, a line each, until ${String(t.until).slice(0, 10)}.` }, new_lock: sign(key, m) });   // refused where it stands already, and that is right
      const had = await post({ block: m, append: true, content: 'a pass', secret: sign(key, m) }); if (!had.ok) return say(503, { error: 'the count could not be read just now' });
      if (holds - nth(had.slot) > 0) return say(200, { pass: seal(key, { m, holds, exp: Math.min(Date.now() + PASS_MS, Date.parse(t.until)) }), left: holds - nth(had.slot), more: mine.slice(i + 1).reduce((n, x) => n + holdsOf(x), 0), until: t.until, held: mine.length });
    }
    return say(402, { error: 'this ticket has told its last turn', held: mine.length });
  }

  const pass = unseal(key, b.pass); if (!pass) return say(401, { error: 'that pass has run out' });
  const system = String(b.system || ''), input = String(b.input || ''), max = Math.max(1, Math.min(MOST, parseInt(b.max, 10) || 600));
  if (!input || system.length + input.length > LONGEST) return say(400, { error: 'a call holds up to 40,000 characters' });
  const line = await post({ block: pass.m, append: true, content: `${system.length + input.length} characters`, secret: sign(key, pass.m) });
  if (!line.ok) return say(503, { error: 'the count could not be kept, so nothing was asked' });
  const left = pass.holds - nth(line.slot); if (left < 0) return say(402, { error: 'this ticket has told its last turn', held: 1 });
  // the calls that shape the world think first, which is most of what makes them good, and costs a few hundredths of a penny
  const large = b.size === 'large', model = (large && process.env.MIND_LARGE) || SMALL, thinks = large || !/haiku/.test(model);
  const r = await ask(key, { model, max_tokens: thinks ? max + 3000 : max, system, messages: [{ role: 'user', content: input }], metadata: { user_id: pass.m }, output_config: { effort: 'low' }, ...(thinks ? {} : { thinking: { type: 'disabled' } }), ...(b.stream ? { stream: true } : {}) }, 90000).catch(() => null);
  if (!r || !r.ok) return say(502, { error: `the AI answered ${r ? r.status : 'nothing'}`, left });
  return { status: 200, head: { 'X-Left': String(left), 'X-Model': model, 'Content-Type': r.headers.get('content-type') || 'application/json' }, from: r };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const r = await answer(req.method, req.body && typeof req.body === 'object' ? req.body : {}); res.status(r.status);
    if (!r.from) return res.json(r.body);
    Object.entries(r.head).forEach(([k, v]) => res.setHeader(k, v)); for await (const piece of r.from.body) res.write(piece); return res.end();
  } catch (e) { if (res.headersSent) return res.end(); return res.status(502).json({ error: 'the house could not answer just now' }); }
}
