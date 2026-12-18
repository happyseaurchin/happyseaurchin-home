/**
 * /api/tickets — the tickets dashboard's one reading (https://happyseaurchin.com/tickets; ways:tickets 2.1).
 *
 *   GET /api/tickets?by=<handle>[,<handle>…]   up to six handles, the first the person's own
 *
 * { at, law: { switch, keeper, money, machine, machineNamed, share, directShare? }, by: [{ handle, things: [{ name, kind, what, page, makers, ticket,
 *     cup, own, setBy, setOn, why, place, supportPlace }] }] }
 *
 * A handle's things are the ones on its own lists, the lists a maker already keeps under their own key: games:<handle>
 * (one line a game, ways:game-plug 1.46), proposed:<handle> (one line a proposal) and made:<handle> (one line anything
 * else a maker sells a ticket for, a session or an experience, which the door lists as its maker sets its ticket), each
 * line '<name> — what it is'. Each
 * thing is then read as the engine reads it (api/engine.js thingOf): its makers, its ticket (its own line in its law,
 * else the beach's terms once its makers are named, else none and why), who set the line and when ('— set by <handle>,
 * <date>'), and the places a maker writes. Nothing is indexed or kept: the lists and the laws are the record, read
 * now, so the dashboard can never disagree with the door (/ticket) or the machine.
 */
import { lawOf, switchOf, thingOf } from './engine.js';

const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const HANDLE = /^[A-Za-z0-9_-]{1,32}$/;
const NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MOST_HANDLES = 6, MOST_THINGS = 40;
const LISTS = [['games', 'game'], ['proposed', 'proposal'], ['made', 'thing']];

async function readBlock(name) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`${BEACH}?block=${encodeURIComponent(name)}`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
    } catch (e) { /* tried again below */ }
    await new Promise((ok) => setTimeout(ok, 300 * (i + 1)));
  }
  return null;
}

/* ── a maker's own list: every line '<name> — what it is', in the order it was written (the underscore's wrap first) ── */
export function thingsOnList(block, kind) {
  const out = [], seen = new Set();
  (function walk(n) {
    if (n == null) return;
    const t = typeof n === 'string' ? n : typeof n._ === 'string' ? n._ : '';
    const m = /^([a-z0-9][a-z0-9-]{0,63})\s+—\s+([\s\S]*)$/.exec(String(t).trim());
    if (m && !seen.has(m[1])) {
      seen.add(m[1]);
      const page = (/https:\/\/[^\s·,;)]+/.exec(m[2]) || [''])[0].replace(/[.'’]+$/, '');
      out.push({ name: m[1], kind, what: m[2].replace(/\s*·\s*https:\/\/\S+.*$/, '').trim().slice(0, 240), page });
    }
    if (n && typeof n === 'object') {
      if (n._ && typeof n._ === 'object') walk(n._);
      for (const k of '123456789') if (k in n) walk(n[k]);
    }
  })(block);
  return out;
}

/* who set a ticket line, and when: the words after its dash, '— set by <handle>, <date>' */
export function setOf(line) {
  const m = /—\s*set by ([A-Za-z0-9_-]{1,32})(?:,\s*(\d{4}-\d{2}-\d{2}))?/.exec(String(line || ''));
  return m ? { setBy: m[1], setOn: m[2] || '' } : { setBy: '', setOn: '' };
}

export async function ticketsOf(handles) {
  let law = lawOf(await readBlock('function:financial-engine'));
  if (law.switchBlock) law = switchOf(await readBlock(law.switchBlock), law);
  const lists = await Promise.all(handles.map((h) => Promise.all(LISTS.map(([role, kind]) => readBlock(`${role}:${h}`).then((b) => thingsOnList(b, kind))))));
  const mine = lists.map((three) => three.flat().filter((t, i, all) => all.findIndex((o) => o.name === t.name) === i).slice(0, MOST_THINGS));
  const names = [...new Set(mine.flat().map((t) => t.name))].filter((n) => NAME.test(n)).slice(0, MOST_THINGS * 2);
  const laws = await Promise.all(names.map((n) => readBlock('function:' + n)));
  const read = Object.fromEntries(names.map((n, i) => {
    const th = thingOf(n, laws[i], law);
    if (th.ticket && law.money === 'test') th.ticket = { ...th.ticket, machine: 'test' };
    if (th.cup && law.money === 'test') th.cup = { ...th.cup, machine: 'test' };   // a game's cup ticket (ways:tickets 2.17)
    return [n, { ...th, ...setOf(th.own && th.ticket ? th.ticket.line : '') }];
  }));
  return {
    at: new Date().toISOString(),
    law: { switch: law.switch, keeper: law.keeper, money: law.money || (law.machine === 'test' ? 'test' : 'real'), machine: law.machine,
      // where a maker connects their own account, even while money is a test (brief:paid-direct 2.1)
      machineNamed: law.machineNamed || law.machine, share: law.share, ...(law.directShare != null ? { directShare: law.directShare } : {}) },
    by: handles.map((h, i) => ({ handle: h, things: mine[i].map((t) => ({ ...t, ...(read[t.name] || {}), name: t.name })) })),
  };
}

/* ── the door ── */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ error: 'GET only' });
  const by = String((req.query || {}).by || '').split(',').map((s) => s.trim()).filter(Boolean);
  const handles = [...new Set(by)].slice(0, MOST_HANDLES);
  if (!handles.length) return res.status(400).json({ error: 'by names the handles whose tickets to read: ?by=<handle>[,<handle>]' });
  const bad = handles.find((h) => !HANDLE.test(h));
  if (bad) return res.status(400).json({ error: bad + ' is not a handle: up to 32 letters, digits, - or _' });
  try {
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=20, stale-while-revalidate=40');
    return res.status(200).json(await ticketsOf(handles));
  } catch (e) {
    return res.status(502).json({ error: 'the beach could not be read: ' + String(e && e.message ? e.message : e).slice(0, 200) });
  }
}
