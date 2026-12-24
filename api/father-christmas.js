/**
 * /api/father-christmas — him, live, and the elf's pen, for a grown-up who holds a £1 ticket (father-christmas/doors.js).
 *
 *   GET                                     { open, price, days, calls, machine }   whether he can answer, and what a ticket costs
 *   POST { elf }                            { pass, until, left }                   the phone's own word; its print names the ticket
 *   POST { pass, part, chat }               { say, care, left }                     what he says next
 *   POST { pass, part, present, more }      { part, left }                          his whole part, written for the grown-up to read
 *
 * FOR GROWN-UPS. No child is spoken to from here: a child hears only lines a grown-up has read, and those need no ticket and no
 * mind. The law on the beach is function:father-christmas 5 and 8.
 *
 * SHUT UNTIL ITS OWNER SETS BOTH, and shut again the moment either goes: MIND_KEY, an Anthropic key with its own monthly limit set
 * at Anthropic, and MIND_SECRET, any long random words. They are the same two that open api/mind.js. It says it is open only once
 * the key has really answered, so no ticket is offered on a key that has run dry. FC_CALLS is what one ticket holds, 200 unless set.
 *
 * WHO IS ASKING is a word made on the phone and never shown to anyone. The ticket is held by a print of it, elf-<20 hex digits>, so
 * the open ledger says that some elf holds a ticket and nothing about whose. Only the phone with the word can use it.
 *
 * WHAT IS SENT ON is the part, what is said, and, only when the elf is asked to write, the present. It goes to the model,
 * and nothing here keeps it. The rules he plays by are put together here from father-christmas/engine.js, so no page can leave them out.
 *
 * WHAT A TICKET HAS SPENT is one latched block at /w/father-christmas on the beach, a line a go, as api/mind.js keeps it: the beach's
 * own numbering is the count, so twenty goes at once are still twenty.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import '../father-christmas/places.js';
import '../father-christmas/engine.js';
import { nth } from './mind.js';

const FC = globalThis.FC, THING = 'father-christmas', BEACH = 'https://beach.happyseaurchin.com', AT = '/.well-known/pscale-beach';
const ENGINE = 'https://happyseaurchin.com/api/engine?thing=' + THING, HOME = `${BEACH}/w/${THING}`, MODEL = 'claude-haiku-5-5', PASS_MS = 12 * 3600000;
const env = () => ({ key: process.env.MIND_KEY || '', secret: process.env.MIND_SECRET || '', calls: parseInt(process.env.FC_CALLS || '200', 10) });

const sign = (secret, what) => createHmac('sha256', secret).update(THING + ' ' + what).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const seal = (secret, o) => { const body = Buffer.from(JSON.stringify(o)).toString('base64url'); return `${body}.${sign(secret, 'pass ' + body)}`; };
const unseal = (secret, t) => { const [body, sig] = String(t || '').split('.'); if (!body || !sig || !same(sig, sign(secret, 'pass ' + body))) return null; try { const o = JSON.parse(Buffer.from(body, 'base64url').toString()); return o.exp > Date.now() ? o : null; } catch (e) { return null; } };
/** The name a ticket is held by, made from the phone's word. doors.js makes the same one. */
export const print = (word) => 'elf-' + createHash('sha256').update(THING + ' ' + word).digest('hex').slice(0, 20);

const engine = async (name) => { const r = await fetch(ENGINE + (name ? '&handle=' + name : ''), { headers: { Accept: 'application/json' }, cache: 'no-store' }); if (!r.ok) throw new Error('the engine answered ' + r.status); return r.json(); };
const post = async (body) => { const r = await fetch(HOME + AT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); return { ...(await r.json().catch(() => ({}))), ok: r.ok }; };
const block = async (base, name) => { const r = await fetch(`${base}${AT}?block=${encodeURIComponent(name)}`, { headers: { Accept: 'application/json' }, cache: 'no-store' }); return r.ok ? r.json() : null; };

// ── the round, as it stands: read once a minute for everybody ──
let kept = { at: 0, fold: null };
const round = async () => { if (!kept.fold || Date.now() - kept.at > 60000) { const b = await block(BEACH, 'round:father-christmas-' + new Date(FC.eve(Date.now())).getUTCFullYear()).catch(() => null); kept = { at: Date.now(), fold: b ? FC.fold(FC.words(b)) : kept.fold || FC.fold([]) }; } return kept.fold; };

// ── the mind ──
const words = { type: 'string' }, shape = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const SAID = shape({ say: words, care: { type: 'boolean' } });
const WRITTEN = shape({ ...Object.fromEntries(FC.SLOTS.map(([s]) => [s, words])), left: { type: 'array', items: shape({ t: words, l: words }) } });
async function ask(key, o) {
  const body = { model: MODEL, max_tokens: o.max, messages: o.messages, ...(o.system ? { system: o.system } : {}), output_config: { effort: 'low' }, ...(o.shape ? {} : { thinking: { type: 'disabled' } }) };
  if (o.shape) body.output_config = { effort: 'medium', format: { type: 'json_schema', schema: o.shape } };
  const send = () => fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) });
  let r = await send(); if (r.status === 400 && o.shape) { delete body.output_config.format; r = await send(); }   // the shape is asked for in words too
  if (!r.ok) throw Object.assign(new Error('the mind answered ' + r.status), { status: r.status });
  const d = await r.json(); if (d.stop_reason === 'refusal' || (o.shape && d.stop_reason === 'max_tokens')) throw new Error('the mind stopped: ' + d.stop_reason);
  return (d.content || []).filter((x) => x.type === 'text').map((x) => x.text).join('');
}
/** Whether the key really answers, asked again every ten minutes, or every minute while it doesn't. */
let well = { at: 0, ok: false, key: '' };
async function awake(key) { if (well.key === key && Date.now() - well.at < (well.ok ? 600000 : 60000)) return well.ok; let ok = false; try { ok = !!(await ask(key, { max: 16, messages: [{ role: 'user', content: 'Answer with one word: here.' }] })); } catch (e) { ok = false; } well = { at: Date.now(), ok, key }; return ok; }

/** One request answered: { status, body }. The handler below only speaks HTTP for it. */
export async function answer(method, b) {
  const { key, secret, calls } = env(), set = !!(key && secret.length >= 16 && calls > 0), say = (status, body) => ({ status, body });
  if (method === 'GET') {
    if (!set || !(await awake(key))) return say(200, { open: false });
    const e = await engine(''), t = (e.thing && e.thing.ticket) || null, on = !!(t && !t.notOnSale && /^https:/.test(t.machine || '') && t.ticketPrices && t.ticketPrices[0] > 0);
    return say(200, { open: true, calls, price: on ? t.ticketPrices[0] : null, days: on ? t.ticketDays : null, machine: on ? t.machine : null });
  }
  if (method !== 'POST') return say(405, { error: 'GET or POST' });
  if (!set) return say(503, { error: 'he is not answering live just now' });

  if (b.elf !== undefined) {
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(String(b.elf))) return say(400, { error: 'that is not an elf’s word' });
    const holder = print(b.elf), e = await engine(holder);
    const t = (e.tickets || []).filter((x) => (x.for === THING && !x.use) || x.for === 'anything').sort((x, y) => String(y.landed).localeCompare(String(x.landed)))[0];
    if (!t) return say(402, { error: 'no ticket has come through for this elf yet' });
    const m = `meter:${holder}-${(Date.parse(t.landed) || 0).toString(36)}`, until = String(t.until).slice(0, 10);
    await post({ block: m, content: { _: `The goes this ticket has had, a line each, until ${until}.` }, new_lock: sign(secret, m) });   // refused where it stands already, and that is right
    const had = await block(HOME, m);
    return say(200, { pass: seal(secret, { m, exp: Math.min(Date.now() + PASS_MS, Date.parse(until + 'T23:59:59Z')) }), until, left: Math.max(0, calls - (had ? FC.words(had).filter((w) => /^(said|wrote)$/.test(w)).length : 0)) });
  }

  const pass = unseal(secret, b.pass); if (!pass) return say(401, { error: 'that pass has run out' });
  const part = FC.check({ ...(b.part || {}), v: 1 }); if (!part) return say(400, { error: 'that is not a part' });
  const writing = b.present !== undefined, chat = writing ? [] : FC.turns(b.chat); if (!writing && chat[chat.length - 1].role !== 'user') return say(400, { error: 'nothing was said to him' });
  const line = await post({ block: pass.m, append: true, content: writing ? 'wrote' : 'said', secret: sign(secret, pass.m) });
  if (!line.ok) return say(503, { error: 'the count could not be kept, so nothing was asked' });
  const left = calls - nth(line.slot); if (left < 0) return say(402, { error: 'this ticket has had all its goes', left: 0 });
  try {
    if (writing) {
      const raw = await ask(key, { max: 5000, shape: WRITTEN, messages: [{ role: 'user', content: FC.elfPrompt(part, FC.tidy(b.present, 80), FC.tidy(b.who, 20) || 'the elf', FC.tidy(b.more, 400)) }] });
      const o = JSON.parse((/\{[\s\S]*\}/.exec(raw) || ['null'])[0]), fresh = o && FC.check({ ...part, l: o, d: o.left });
      return fresh && Object.keys(fresh.l).length > 9 && fresh.d.length > 2 ? say(200, { part: { l: fresh.l, d: fresh.d }, left }) : say(502, { error: 'the elf’s pen slipped', left });
    }
    const said = FC.reply(await ask(key, { max: 1500, shape: SAID, system: FC.himPrompt(part, await round(), Date.now()), messages: chat }));
    return said ? say(200, { say: said.t, care: said.care, left }) : say(502, { error: 'the wind took that', left });
  } catch (e) { return say(e.status === 429 || e.status === 529 ? 429 : 502, { error: 'he could not answer just now', left }); }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try { const r = await answer(req.method, req.body && typeof req.body === 'object' ? req.body : {}); return res.status(r.status).json(r.body); } catch (e) { return res.status(502).json({ error: 'he could not be reached just now' }); }
}
