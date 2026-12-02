#!/usr/bin/env node
/**
 * beach-trajectory.mjs — the measure and the checks behind /animations/beach-trajectory.
 *
 * The recipe is on the beach, never here: bsp(agent_id="https://beach.happyseaurchin.com",
 * block="ways:trajectory"). This script does only what a recipe cannot do by reading:
 * count, list and check. It needs Node 18 or later and nothing else, and it reads the beach
 * openly (no key), so a session without this repository can run it from the site:
 *
 *   curl -sO https://happyseaurchin.com/scripts/beach-trajectory.mjs
 *   node beach-trajectory.mjs week                 # last week's tally, and the entry to append
 *   node beach-trajectory.mjs week --monday 2026-11-30
 *   node beach-trajectory.mjs weeks --from 2026-10-05 --to 2026-11-29
 *   node beach-trajectory.mjs since                # what the beach did since the chart's now
 *   node beach-trajectory.mjs check                # the frame and the live log, as the page reads them
 *
 * THE MEASURE (the river's width) is sessions recorded a day, across three hands:
 *   keel            — entries in history:keel, dated by their stamp.
 *   weft            — entries in history:weft until 22 November 2026; from 23 November, when weft's
 *                     lanes stopped writing history and wrote only to the pile (orientation:weft 7.7),
 *                     each lane's entry in watch:weft (the lines a lane adds beneath are not counted:
 *                     across the seven weeks both records were kept, 5 October to 22 November, the
 *                     history held 337 entries and the pile 384 lanes, so the unit carries over).
 *   happyseaurchin  — entries in history:happyseaurchin, less the scheduled morning passes.
 * Before 5 October 2026 the chart keeps keel's own spans, read from the zero-slot summaries.
 */

const BEACH = process.env.BEACH || 'https://beach.happyseaurchin.com';
const SITE = process.env.SITE || 'https://happyseaurchin.com';
const LOG = 'beach-trajectory';
const WEFT_CUT = process.env.WEFT_CUT || '2026-11-23';   // from this day weft's sessions are counted in the pile
const DAY = 864e5;

/* ---------- reading the beach ---------- */
async function read(block) {
  const url = `${BEACH}/.well-known/pscale-beach?block=${encodeURIComponent(block)}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`${block}: HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise(res => setTimeout(res, 1500 * attempt));
    }
  }
}
async function readIndex() {
  const r = await fetch(`${BEACH}/.well-known/pscale-beach`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(`index: HTTP ${r.status}`);
  return r.json();
}

/* every node of a block with its address digits; an underscore holding an object is the zero position */
function nodes(block) {
  const out = [];
  const walk = (v, path) => {
    if (v && typeof v === 'object') {
      out.push({ path, node: v });
      for (const [k, c] of Object.entries(v)) {
        if (k === '_') { if (c && typeof c === 'object') walk(c, path + '0'); }
        else if (/^\d$/.test(k)) walk(c, path + k);
      }
    }
  };
  walk(block, '');
  return out;
}
const ISO = /20\d\d-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?Z/;
const words = n => (typeof n?._ === 'string' ? n._ : '');
const stampOf = n => {
  if (typeof n?.['3'] === 'string') { const m = n['3'].match(ISO); if (m) return m[0]; }
  const m = words(n).match(ISO); return m ? m[0] : null;
};
/* an accumulator's entries: the nodes carrying an arrival stamp at 3, at the shallowest depth any does
   (the block's floor); lines a lane appends beneath its entry sit one rung down and are not entries */
function stamped(block) {
  const all = nodes(block).filter(x => x.path && typeof x.node['3'] === 'string' && ISO.test(x.node['3']));
  const newest = all.map(x => stampOf(x.node)).sort().pop();
  const since = new Date(Date.parse(newest) - 60 * DAY).toISOString();   // old relics (a stamped container) never set the floor
  const floor = Math.min(...all.filter(x => stampOf(x.node) >= since).map(x => x.path.length));
  return { floor, entries: all.filter(x => x.path.length === floor && !x.path.endsWith('0')) };
}
const dayOf = iso => iso.slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const mondayOf = d => { const t = new Date(d + 'T00:00:00Z'); const wd = (t.getUTCDay() + 6) % 7; return addDays(d, -wd); };

/* ---------- the measure ---------- */
/* David's morning pass is a scheduled run (the morning brief, 05:00 UTC daily), not a session of his:
   it names itself, or it is a sealed line stamped in the run's window */
const isMorningPass = n => {
  const w = words(n).slice(0, 400);
  if (/morning pass|pass of function:morning|\bheadless\b|Cowork, scheduled|scheduled (run|job)/i.test(w)) return true;
  const s = stampOf(n); if (!s) return false;
  const hm = s.slice(11, 16);
  return hm >= '05:00' && hm < '05:40' && (!w.trim() || /^Encrypted \(gray\)/.test(w));
};
const isDigest = n => /^\S.{0,60}\bin short\b/i.test(words(n));

async function dailyCounts() {
  const [keel, weft, hsu, pile] = await Promise.all(['history:keel', 'history:weft', 'history:happyseaurchin', 'watch:weft'].map(read));
  const counts = { keel: new Map(), weft: new Map(), happyseaurchin: new Map() };
  const bump = (h, d) => counts[h].set(d, (counts[h].get(d) || 0) + 1);
  stamped(keel).entries.forEach(x => bump('keel', dayOf(stampOf(x.node))));
  stamped(hsu).entries.forEach(x => { if (!isMorningPass(x.node)) bump('happyseaurchin', dayOf(stampOf(x.node))); });
  stamped(weft).entries.forEach(x => { const d = dayOf(stampOf(x.node)); if (d < WEFT_CUT && !isDigest(x.node)) bump('weft', d); });
  stamped(pile).entries.forEach(x => { const d = dayOf(stampOf(x.node)); if (d >= WEFT_CUT) bump('weft', d); });
  return counts;
}
function tally(counts, monday) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const out = {};
  for (const h of Object.keys(counts)) out[h] = days.reduce((s, d) => s + (counts[h].get(d) || 0), 0);
  return out;
}
const tallyLine = t => Object.entries(t).map(([h, n]) => `${h} ${n}`).join(', ');

/* ---------- the live log ---------- */
function logEntries(block) {
  if (!block) return [];
  return nodes(block).filter(x => typeof x.node['2'] === 'string' && /^(landing|plan|caption|week)$/.test(x.node['2'].trim()))
    .map(x => ({ slot: x.path, ...Object.fromEntries(Object.entries(x.node).filter(([k]) => k !== '_' || typeof x.node._ === 'string')) }));
}

/* ---------- commands ---------- */
const args = process.argv.slice(2), cmd = args[0] || 'help';
const opt = name => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : null; };
const todayUTC = () => new Date().toISOString().slice(0, 10);
/* the frame: a local file with --file, else the one the site serves */
async function loadFrame() {
  const file = opt('file');
  if (file) return JSON.parse(await (await import('node:fs/promises')).readFile(file, 'utf8'));
  const r = await fetch(`${SITE}/animations/beach-trajectory.json`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(`the frame at ${SITE}/animations/beach-trajectory.json answered HTTP ${r.status}; pass --file <path> to read a local copy`);
  return r.json();
}

async function main() {
  if (cmd === 'week') {
    const monday = opt('monday') || addDays(mondayOf(todayUTC()), -7);
    const t = tally(await dailyCounts(), monday);
    const entry = { _: `The week of ${monday}: sessions recorded, by hand.`, 1: monday, 2: 'week', 3: new Date().toISOString(), 5: tallyLine(t) };
    console.log(`week of ${monday} to ${addDays(monday, 6)}: ${tallyLine(t)}`);
    console.log('\nthe entry to append (bsp(agent_id="https://beach.happyseaurchin.com", block="beach-trajectory", append=true, content=…)), its words yours to write:');
    console.log(JSON.stringify(entry, null, 2));
    return;
  }
  if (cmd === 'weeks') {
    const from = mondayOf(opt('from') || '2026-10-05'), to = opt('to') || todayUTC();
    const counts = await dailyCounts(), rows = [];
    for (let m = from; addDays(m, 6) <= to; m = addDays(m, 7)) rows.push({ monday: m, ...tally(counts, m) });
    if (args.includes('--json')) console.log(JSON.stringify(rows)); else rows.forEach(r => console.log(r.monday, tallyLine({ keel: r.keel, weft: r.weft, happyseaurchin: r.happyseaurchin })));
    return;
  }
  if (cmd === 'since') {
    const [frame, log, index] = await Promise.all([loadFrame(), read(LOG), readIndex()]);
    const live = logEntries(log);
    const lastLive = live.map(e => e['1']).filter(Boolean).sort().pop();
    const from = opt('from') || [frame.compiled?.through, lastLive].filter(Boolean).sort().pop();
    console.log(`the chart stands to ${from} (the frame compiled through ${frame.compiled?.through}; the log's newest date ${lastLive || 'none'}).\nEverything below is listed from that day on, the day itself included: set it against the log before appending, so nothing lands twice.\n`);
    console.log('THE LOG, newest first:'); live.slice(-12).reverse().forEach(e => console.log(`  [${e.slot}] ${e['1']} ${e['2']}: ${(e._ || '').slice(0, 110)}`));
    const born = Object.entries(index.born || {}).filter(([, t]) => t.slice(0, 10) >= from).sort((a, b) => a[1] < b[1] ? -1 : 1);
    console.log(`\nFAMILIES BORN from ${from} (spines, the surest sign of new work):`);
    born.filter(([n]) => n.startsWith('spine:')).forEach(([n, t]) => console.log(`  ${t.slice(0, 10)} ${n}`));
    console.log(`  … and ${born.length} blocks born in all.`);
    const [keel, weft, hsu, pile] = await Promise.all(['history:keel', 'history:weft', 'history:happyseaurchin', 'watch:weft'].map(read));
    const list = (label, b, keep = () => true) => {
      const e = stamped(b).entries.filter(x => dayOf(stampOf(x.node)) >= from && keep(x.node));
      console.log(`\n${label} — ${e.length} from ${from}:`);
      e.sort((a, b2) => stampOf(a.node) < stampOf(b2.node) ? -1 : 1).forEach(x => console.log(`  [${x.path}] ${dayOf(stampOf(x.node))} ${words(x.node).replace(/\s+/g, ' ').slice(0, 150) || '(sealed)'}`));
    };
    list('history:keel', keel); list('history:happyseaurchin', hsu, n => !isMorningPass(n)); list('history:weft', weft); list('watch:weft (weft\'s lanes)', pile);
    return;
  }
  if (cmd === 'check') {
    const frame = await loadFrame();
    const live = logEntries(await read(LOG));
    const lines = new Set(frame.lines.map(l => l.id)), problems = [];
    const DATE = /^\d{4}-\d\d-\d\d$/;
    const today = todayUTC();
    frame.events.forEach((e, i) => {
      if (!DATE.test(e.d)) problems.push(`frame event ${i} has no date: ${e.t}`);
      if (!lines.has(e.l)) problems.push(`frame event ${i} names an unknown line '${e.l}': ${e.t}`);
      (e.a || []).forEach(a => { if (!lines.has(a)) problems.push(`frame event ${i} also-line '${a}' unknown: ${e.t}`); });
      if (!e.s) problems.push(`frame event ${i} cites no block: ${e.t}`);
      if (e.d > frame.compiled.through) problems.push(`frame event ${i} is dated after the compile (${e.d} > ${frame.compiled.through}): ${e.t}`);
    });
    live.forEach(e => {
      const where = `log [${e.slot}]`;
      if (!DATE.test(e['1'] || '')) problems.push(`${where} has no date at 1`);
      if (e['1'] > today) problems.push(`${where} is dated ahead of today (${e['1']})`);
      if (e['2'] === 'landing' || e['2'] === 'plan') {
        const ls = String(e['4'] || '').split(',').map(s => s.trim()).filter(Boolean);
        if (!ls.length) problems.push(`${where} names no line at 4`);
        ls.forEach(l => { if (!lines.has(l)) problems.push(`${where} names an unknown line '${l}' at 4`); });
        if (!e['6']) problems.push(`${where} cites no block at 6`);
        if (e['2'] === 'landing' && !/ — /.test(e._ || '')) problems.push(`${where} wants 'Title — what landed' at its underscore`);
        if (e['2'] === 'plan' && !DATE.test(e['7'] || '')) problems.push(`${where} wants the date aimed at, at 7`);
      }
      if (e['2'] === 'week' && !/\b(keel|weft|happyseaurchin) \d+/.test(e['5'] || '')) problems.push(`${where} wants the tally at 5, 'keel N, weft N, happyseaurchin N'`);
    });
    console.log(`frame: ${frame.events.length} landings, ${frame.plans.length} plans, ${frame.weeks.length} weeks, compiled through ${frame.compiled.through}`);
    console.log(`log:   ${live.filter(e => e['2'] === 'landing').length} landings, ${live.filter(e => e['2'] === 'plan').length} plans, ${live.filter(e => e['2'] === 'caption').length} captions, ${live.filter(e => e['2'] === 'week').length} weeks`);
    console.log(problems.length ? `\n${problems.length} problem(s):\n  ` + problems.join('\n  ') : '\nall well');
    process.exitCode = problems.length ? 1 : 0;
    return;
  }
  console.log('usage: node beach-trajectory.mjs week [--monday YYYY-MM-DD] | weeks --from D --to D [--json] | since [--from D] [--file path] | check [--file path]\nThe recipe: bsp(agent_id="https://beach.happyseaurchin.com", block="ways:trajectory")');
}
main().catch(e => { console.error(String(e?.stack || e)); process.exit(1); });
