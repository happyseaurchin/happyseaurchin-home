/**
 * /api/mind — the house's own mind, inside a ticket's price, for a player of NOMAD who brings no key of their own
 * (nomad/doors.js, mind 'ticket').
 *
 *   GET                                       { open }                  whether the house has switched it on
 *   POST { name, home }                       { word }                  a word to write in your own passport there, at 3.9
 *   POST { name, home, word }                 { pass, until, calls }    the word is read back there and a live ticket found
 *   POST { pass, system, input, size, max }   { text, model, usage, left }
 *
 * SHUT UNTIL BOTH ARE SET, and shut again the moment either goes: MIND_KEY, an Anthropic key kept for this alone, with its own
 * monthly limit set at Anthropic; MIND_SECRET, any long random words, which sign the words and the passes and latch the
 * meters. MIND_CALLS is what one ticket holds (1000 unless set): a moment is four calls for whoever weaves it and one for
 * everyone else there. MIND_LARGE names a larger model for the calls that shape the world (Haiku for all, unless set).
 *
 * WHO IS ASKING is proved without their key ever coming here: only the holder of a name's key can write in its passport, so
 * the house hands out a word and reads it back from there.
 *
 * WHAT A TICKET HAS SPENT is one latched block a ticket on the beach, a line a call, and the beach's own numbering of the
 * lines is the count: one act, no race, and nothing shared between players, so it is no busier for a million of them. The
 * house keeps no total either: tickets sold times calls held is the most it can spend, and every call is clamped below.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import ticket from '../games/ticket.js';

const BEACH = 'https://beach.happyseaurchin.com', AT = '/.well-known/pscale-beach', GAME = 'nomad';
const HOME = /^https:\/\/beach\.happyseaurchin\.com\/w\/nomad(?:-[a-z0-9-]{1,14})?$/, NAME = /^[\p{L}\p{N} '-]{1,30}$/u;
const SMALL = 'claude-haiku-5-5', LONGEST = 60000, WORD_MS = 5 * 60000, PASS_MS = 12 * 3600000;
const env = () => ({ key: process.env.MIND_KEY || '', secret: process.env.MIND_SECRET || '', calls: parseInt(process.env.MIND_CALLS || '1000', 10), large: process.env.MIND_LARGE || SMALL });

const sign = (secret, what) => createHmac('sha256', secret).update(what).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const seal = (secret, o) => { const body = Buffer.from(JSON.stringify(o)).toString('base64url'); return `${body}.${sign(secret, 'pass ' + body)}`; };
const unseal = (secret, t) => { const [body, sig] = String(t || '').split('.'); if (!body || !sig || !same(sig, sign(secret, 'pass ' + body))) return null; try { const o = JSON.parse(Buffer.from(body, 'base64url').toString()); return o.exp > Date.now() ? o : null; } catch (e) { return null; } };
const wordFor = (secret, name, home, at) => `${at}-${sign(secret, `word ${name} ${home} ${at}`).slice(0, 32)}`;
/** An address the beach gave a new line, as how many lines there are: 9 is the ninth, 11 the tenth, 111 the ninety-first. */
export const nth = (slot) => String(slot).split('').reduce((n, d) => n * 9 + Number(d), 0);
const post = async (base, body) => { const r = await fetch(base + AT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); return { ...(await r.json().catch(() => ({}))), ok: r.ok }; };

/** One request answered: { status, body }. The handler below only speaks HTTP for it. */
export async function answer(method, b) {
  const { key, secret, calls, large } = env(), open = !!(key && secret.length >= 16 && calls > 0), say = (status, body) => ({ status, body });
  if (method === 'GET') return say(200, { open, ...(open ? { calls } : {}) });
  if (method !== 'POST') return say(405, { error: 'GET or POST' });
  if (!open) return say(503, { error: 'the house has not switched this on' });
  if (!b.pass) {
    const name = String(b.name || ''), home = String(b.home || '');
    if (!NAME.test(name) || !HOME.test(home)) return say(400, { error: 'a name, and the table it is a name at' });
    if (!b.word) return say(200, { word: wordFor(secret, name, home, Date.now()) });
    const at = parseInt(b.word, 10);
    if (!(Date.now() - at < WORD_MS) || at > Date.now() + 5000 || !same(b.word, wordFor(secret, name, home, at))) return say(401, { error: 'that word has gone stale: ask for another' });
    const r = await fetch(`${home}${AT}?block=${encodeURIComponent('passport:' + name)}`, { cache: 'no-store', headers: { Accept: 'application/json' } }), p = r.ok ? await r.json() : null;
    if (!p || !p['3'] || p['3']['9'] !== b.word) return say(401, { error: `the word was not found in ${name}'s passport` });
    const holder = ticket.holder(name), t = await ticket.check({ game: GAME, name: holder });
    if (!t.ok) return say(502, { error: 'tickets could not be read just now' });
    if (!t.held) return say(402, { error: `${name} holds no ticket for Nomad`, door: t.door });
    const until = String(t.until).slice(0, 10), meter = `meter:nomad-${holder}-${until}`;
    await post(`${BEACH}/w/nomad`, { block: meter, content: { _: `The calls ${holder}'s ticket until ${until} has made, a line each.` }, new_lock: sign(secret, meter) });   // refused where it stands already, and that is right
    return say(200, { pass: seal(secret, { meter, exp: Math.min(Date.now() + PASS_MS, Date.parse(until + 'T23:59:59Z')) }), until, calls });
  }
  const pass = unseal(secret, b.pass);
  if (!pass) return say(401, { error: 'that pass has run out' });
  const system = String(b.system || ''), input = String(b.input || ''), max = Math.max(1, Math.min(2000, parseInt(b.max, 10) || 600));
  if (!input || system.length + input.length > LONGEST) return say(400, { error: 'a call holds up to 60,000 characters' });
  const line = await post(`${BEACH}/w/nomad`, { block: pass.meter, append: true, content: { _: `${system.length + input.length} characters` }, secret: sign(secret, pass.meter) });
  if (!line.ok) return say(503, { error: 'the count could not be kept, so nothing was asked' });
  const left = calls - nth(line.slot);
  if (left < 0) return say(402, { error: 'this ticket has made all the calls it holds', left: 0 });
  const model = b.size === 'large' ? large : SMALL, quick = /haiku/.test(model);
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model, max_tokens: quick ? max : max + 3000, system, messages: [{ role: 'user', content: input }], output_config: { effort: 'low' }, ...(quick ? { thinking: { type: 'disabled' } } : {}) }) });
  if (!r.ok) return say(502, { error: `the mind answered ${r.status}`, left });
  const d = await r.json(), u = d.usage || {};
  if (d.stop_reason === 'refusal') return say(502, { error: 'the mind would not write this moment', left });
  return say(200, { text: (d.content || []).filter((x) => x.type === 'text').map((x) => x.text).join(''), model, usage: { in: u.input_tokens || 0, out: u.output_tokens || 0 }, left });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try { const r = await answer(req.method, req.body && typeof req.body === 'object' ? req.body : {}); return res.status(r.status).json(r.body); } catch (e) { return res.status(502).json({ error: 'the house could not answer just now' }); }
}
