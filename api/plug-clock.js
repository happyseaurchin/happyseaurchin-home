/**
 * /api/plug-clock — the plug's clock: it starts the plug's checker on GitHub whenever a game waits (ways:game-plug 4;
 * scripts/plug-check.mjs; lane plug-timer.1, at David's 'Fix both: build the timer and complete the note', 22 Dec 2026).
 *
 * GitHub runs .github/workflows/plug-check.yml on its own schedule, twice an hour by its word and far less often in fact
 * (three runs in the 22 hours to 13:22Z on 22 Dec 2026), so a game handed in could wait hours. Every five minutes
 * (vercel.json crons) this runs the checker's own plan, `node scripts/plug-check.mjs --plan`, which writes nothing: the
 * PLUG lines in pool:arcade with nothing beneath them, and the versions checked whose maker has said YES. When something
 * waits it starts the checker, naming what waits in the run's title (the workflow's run-name). It starts one run for each
 * state of the waiting: a run it already started for the same waiting is left to finish, and whatever that run could not
 * settle is left to the schedule, so nothing the checker cannot settle starts it again and again.
 *
 * It keeps no state and writes nothing on the beach: the titles of the runs it starts are its only trace. Its one key is
 * PLUG_DISPATCH_TOKEN, a GitHub token that can do nothing but read and start this repository's Actions (fine-grained,
 * happyseaurchin-home only, Actions: read and write). Vercel gives a setting only to builds made after it, so a token added
 * or changed reaches the clock with the next deployment. With none in its build the clock starts nothing, and every tick
 * answers as a failure and says so in its log, while the schedule carries on alone.
 *
 * Query (every call carries the cron bearer when CRON_SECRET is set):
 *   dry=1   say what waits and whether a run would start, and start nothing
 *
 * Env (Vercel project settings):
 *   PLUG_DISPATCH_TOKEN — the token above
 *   CRON_SECRET — if set, Vercel sends it as a Bearer token on cron invocations; manual calls must too
 */

import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const WORKFLOW = 'https://api.github.com/repos/happyseaurchin/happyseaurchin-home/actions/workflows/plug-check.yml';
const NAME = 'plug-check · ';   // a run the clock starts is titled this, then what waits

// The checker's own plan, run as a hand runs it. The script and every page hosted from this repository ride with this
// function (vercel.json includeFiles), so a game hosted here is judged as the checker judges it. The plan needs no key,
// so none is passed to it.
function plan() {
  const run = spawnSync(process.execPath, [join(process.cwd(), 'scripts', 'plug-check.mjs'), '--plan'],
    { encoding: 'utf8', timeout: 45_000, env: { PATH: process.env.PATH || '' } });
  const line = String(run.stdout || '').split('\n').reverse().find((l) => l.startsWith('PLAN-JSON '));
  if (!line) throw new Error('the plan said nothing: ' + String(run.stderr || run.error || '').trim().split('\n').slice(-2).join(' '));
  return JSON.parse(line.slice('PLAN-JSON '.length));
}

// What waits, named the same way every time, so the same waiting is the same title.
const titleOf = (w) => NAME + [
  w.check.length ? 'to check ' + [...w.check].sort().join(', ') : '',
  w.list.length ? 'said YES to ' + [...w.list].sort().join(', ') : '',
].filter(Boolean).join(' · ');

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers['authorization'] !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  const q = req.query || {};
  const dry = q.dry === '1' || q.dry === 'true';
  // A tick when something waits, or something went wrong, is said in the function's log; a quiet tick says nothing.
  const done = (code, body) => {
    if (body.title || body.error) console.log('plug-clock ' + JSON.stringify(body));
    return res.status(code).json(body);
  };
  const token = String(process.env.PLUG_DISPATCH_TOKEN || '').trim();
  // A clock that can start nothing never answers as if all were well: through its first day the token was not in its build,
  // every tick answered 200 and said nothing, and Gears waited for a hand to start its checks (22 Dec 2026).
  if (!token && !dry) return done(500, { started: false, error: 'no PLUG_DISPATCH_TOKEN in this build: the schedule alone runs the checker' });

  let waits;
  try { waits = plan(); } catch (e) { return done(502, { started: false, error: e.message }); }
  if (!waits.check.length && !waits.list.length) return done(200, { waits, started: false, why: 'nothing waits' });
  const title = titleOf(waits);
  if (!token) return done(200, { waits, title, started: false, why: 'dry, and no PLUG_DISPATCH_TOKEN to ask GitHub with' });

  const gh = (path, init = {}) => fetch(WORKFLOW + path, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'Content-Type': 'application/json',
      'User-Agent': 'plug-clock', 'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  try {
    const r = await gh('/runs?event=workflow_dispatch&per_page=20');
    if (!r.ok) throw new Error(`GitHub listed no runs: ${r.status}`);
    const told = { waits, title, until: r.headers.get('github-authentication-token-expiration') };   // until: the token's last day, null for one that never runs out
    const last = ((await r.json()).workflow_runs || []).find((x) => String(x.display_title || '').startsWith(NAME));
    if (last && last.display_title === title) {
      return done(200, { ...told, started: false, why: `run ${last.id} was started for this already (${last.status}${last.conclusion ? ', ' + last.conclusion : ''})` });
    }
    if (dry) return done(200, { ...told, started: false, why: 'dry: a run would start' });
    const d = await gh('/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { waits: title } }) });
    if (!d.ok) throw new Error(`GitHub did not start it: ${d.status} ${(await d.text()).slice(0, 200)}`);
    return done(200, { ...told, started: true });
  } catch (e) {
    return done(502, { waits, title, started: false, error: e.message });
  }
}
