#!/usr/bin/env node
/* scripts/check-cartridge.mjs — a level for Delve, checked before anyone plays it (lane delve-levels.1, 24 Dec 2026):
 *   node scripts/check-cartridge.mjs moor                      cartridge:moor as it stands on the beach
 *   node scripts/check-cartridge.mjs saltmine --file s.json    one not on the beach yet
 *   … --maps 60      how many maps to make and walk (24 unless said)
 *   … --map 7        and draw one of them, seed 7, in letters
 *   … --play         and let a simple party of three go over it, beside the keep, to see how hard it is (about a minute)
 * keel, at spine:delve-world: 'the engine walks it first … the walk decides whether it can be played'. The engine is the
 * page's own: keel's data and world taken from games/delve/game.html, scripts/delve-levels.js beside them, both run in node
 * with no page. What it prints first is Levels.report, the same words a maker sees at /games/delve?level=<name>&check: every
 * line the engine could not read, with its address; a run of maps made and walked, every chest, creature, key and wheel
 * reached; the treasure; who is met, and what never turns up. Then the same map made twice, letter for letter, because every
 * phone makes its own. Nothing is written. Exits 1 where the level cannot be played, or where two makings differ. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const args = process.argv.slice(2), after = (f) => { const i = args.indexOf(f); return i < 0 ? null : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : ''; };
const name = (args[0] || '').replace(/^cartridge:/, '');
if (!/^[a-z][a-z0-9-]{0,17}$/.test(name)) { console.error('which level? node scripts/check-cartridge.mjs <name> [--file <its json>] [--maps 24] [--map <seed>] [--play]\na name is small letters, digits and dashes, eighteen at most'); process.exit(2); }

/* the engine, as the page has it */
function engine() {
  const page = readFileSync(join(ROOT, 'games', 'delve', 'game.html'), 'utf8'), a = page.indexOf('// data.js — what the dungeon'), b = page.indexOf('// view.js — draws the world');
  if (a < 0 || b < 0) throw new Error('games/delve/game.html no longer holds keel\'s data and world where this looks for them');
  const ctx = vm.createContext({ console, Math, JSON, Object, Uint8Array, Float32Array, Float64Array, Int32Array });
  vm.runInContext(page.slice(a, b) + '\n;this.DATA = DATA; this.World = World;', ctx, { filename: 'keel.js' });
  vm.runInContext(readFileSync(join(ROOT, 'scripts', 'delve-levels.js'), 'utf8') + '\n;this.Levels = Levels;', ctx, { filename: 'delve-levels.js' });
  return ctx;
}

/* the cartridge: from a file, else from the beach */
let raw;
if (after('--file')) raw = JSON.parse(readFileSync(after('--file'), 'utf8'));
else {
  const r = await fetch(BEACH + '?block=' + encodeURIComponent('cartridge:' + name), { headers: { Accept: 'application/json' } });
  if (!r.ok) { console.error('cartridge:' + name + ' answered ' + r.status + (r.status === 404 ? ': there is no such block on the beach yet (try --file)' : '')); process.exit(1); }
  raw = await r.json();
}

const E = engine(), LV = E.Levels, L = LV.read(name, raw), many = Math.max(4, +after('--maps') || 24), rep = LV.report(L, many);
console.log('\n' + rep.lines.join('\n'));

/* the same map on every phone: two engines apart, the same seeds and places */
LV.install(L); const F = engine(); F.Levels.add(name, JSON.parse(JSON.stringify(raw)));
const same = [1, 2, 3, 4, 5, 6].every((s) => { const w = s % 2 ? '' : 'x' + s + 'y-1', q = (e) => { const d = e.Levels.make(name, s, w); return JSON.stringify([d.rows, d.things, d.foes, d.braziers, d.start]); }; return q(E) === q(F); });
console.log(same ? 'The same map on every phone that makes it.' : 'TWO PHONES WOULD MAKE DIFFERENT MAPS of it: the engine at fault, not the level.');

/* one map in letters: its tiles as the cartridge writes them, C a chest, c another holder of things, ! a fire, a creature by its number */
if (after('--map') != null) {
  const d = LV.make(name, +after('--map') || 1), g = d.rows.map((r) => r.split(''));
  const kinds = Object.keys(L.kinds), no = (k) => '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'.charAt(Math.max(0, kinds.indexOf(k)) % 20);
  d.things.forEach((t) => { g[t.y][t.x] = t.look === 'chest' || t.look === 'altar' ? 'C' : 'c'; }); d.braziers.forEach((b) => { g[b[1]][b[0]] = '!'; }); d.foes.forEach((f) => { g[f[2]][f[1]] = no(f[0].split('/').pop()); });
  console.log('\nseed ' + d.seed + ', ' + d.foes.length + ' creatures, ' + d.things.length + ' holders of things' + (d.walk.ok ? '' : ', NOT WALKED: ' + d.walk.why.join('; ')) + '\n' + g.map((r) => r.join('')).join('\n') + '\n' + kinds.map((k) => no(k) + ' ' + L.kinds[k].name).join('  ') + '  C a chest or an altar  c a crate, a sack, an urn, bones  ! a fire');
}

/* how hard it is: a party of three led by a simple hand (it goes to the nearest chest, fights what sees it, guards six blows in
   ten, drinks when low) over a few maps, and the same hand in the keep, which is keel's own measure of a fair delve */
function play(level, seed, secs) {
  const w = LV.world(level, { party: ['fighter', 'rogue', 'mage'], seed }), R = LV.randOf(seed * 7 + 1), D = E.DATA, near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), last = {};
  let goals = w.conts.slice(), g = null, left = 0, falls = 0, lost = 0, tries = 0; w.heroes.forEach((h) => { h.bag.push(w.item('draught')); last[h.id] = h.hp; });
  for (let i = 0; i < secs * 60 && !w.over; i++) {
    const lead = w.leader(); if (!lead) break;
    if (i % 8 === 0) {
      const blow = w.foes.find((f) => !f.dead && f.act && ((/windup|aim/.test(f.act.k) && f.act.target === lead.id && f.act.dur - f.act.t < 0.22 && near(f, lead) < 3) || (f.act.k === 'rush' && near(f, lead) < 2.4)));
      const foe = w.foes.filter((f) => !f.dead && !f.up && f.ai.target && near(f, lead) < 7 && w.visible(f)).sort((a, b) => near(a, lead) - near(b, lead))[0];
      w.heroes.forEach((h) => {
        if (w.standing(h) && h.hp < h.hpMax * 0.35) { const p = h.bag.find((it) => D.ITEMS[it.k].heal); if (p) w.use(h, p); }
        if (h.down) { const o = w.heroes.find((x) => w.standing(x) && w.carries(x, 'draught')); if (o && o.ctrl.m !== 'interact') w.cmdInteract(o.id, { o: 'hero', id: h.id }); }
      });
      if (blow && R() < 0.6) w.cmdDefend(lead.id, false);
      else if (foe) { if (lead.ctrl.foe !== foe.id) w.cmdAttack(lead.id, foe.id); g = null; }
      else if (!g || left <= 0) {
        if (g) goals = goals.filter((x) => x !== g);
        g = goals.filter((c) => w.conts.includes(c) && !c.opened).sort((a, b) => near(a, lead) - near(b, lead))[0] || null; left = 2400; tries = 0;
        if (g) w.cmdInteract(lead.id, { o: 'cont', id: g.id }); else break;
      } else { left -= 8; if (g.opened) g = null; else if (lead.ctrl.m === 'idle' && !lead.act) { if (++tries > 30) left = 0; else w.cmdInteract(lead.id, { o: 'cont', id: g.id }); } }
    }
    w.step(1 / 60);
    w.ev.forEach((e) => { if (e.t === 'choose' && e.kind === 'lock') w.doorAction(e.hero, e.x, e.y, (e.opts.find((o) => o.k === 'key') || e.opts.find((o) => o.k === 'pick') || e.opts[0]).k); if (e.t === 'socket' && e.name === 'lock') w.socketDone('lock', { ok: true, x: e.x, y: e.y }); });
    w.ev.length = w.dirty.length = w.fresh.length = 0;
    w.heroes.forEach((h) => { if (h.hp < last[h.id]) lost += last[h.id] - h.hp; if (h.hp <= 0 && last[h.id] > 0) falls++; last[h.id] = h.hp; });
  }
  return { mins: w.t / 60, falls, lost, slain: w.foes.filter((f) => f.dead).length, foes: w.foes.length, opened: w.conts.filter((c) => c.opened && c.look !== 'pile').length, conts: w.conts.filter((c) => c.look !== 'pile').length };
}
if (args.includes('--play')) {
  const SEEDS = [1, 2, 3, 4, 5, 6], go = (lv) => SEEDS.map((s) => play(lv, s, 300)), sum = (a, k) => a.reduce((n, x) => n + x[k], 0), of = (a) => ({ lost: sum(a, 'lost') / sum(a, 'mins'), falls: sum(a, 'falls') / a.length, text: 'life lost ' + (sum(a, 'lost') / sum(a, 'mins')).toFixed(0) + ' a minute, ' + (sum(a, 'falls') / a.length).toFixed(1) + ' falls a delve, ' + Math.round(100 * sum(a, 'slain') / sum(a, 'foes')) + ' in 100 creatures slain, ' + Math.round(100 * sum(a, 'opened') / sum(a, 'conts')) + ' in 100 holders opened, ' + (sum(a, 'mins') / a.length).toFixed(1) + ' minutes' });
  const here = of(go(name)), keep = of(go(LV.KEEP)), x = here.lost / Math.max(0.5, keep.lost);
  console.log('\nPlayed by a simple party of three, ' + SEEDS.length + ' maps:\n  here      ' + here.text + '\n  the keep  ' + keep.text + '\n  ' + (x > 1.8 ? 'MUCH HARDER than the keep: ease the blows (hurts), the numbers (lives) or the speed.' : x > 1.25 ? 'harder than the keep' : x < 0.5 ? 'much gentler than the keep' : 'about as hard as the keep') + ' (' + x.toFixed(1) + ' times the life lost).');
}
console.log('\n' + (rep.ok && same ? (rep.clean ? 'READY' : 'IT PLAYS, with something to put right') + ': https://happyseaurchin.com/games/delve?level=' + name : 'NOT TO BE PLAYED YET') + '\n');
process.exit(rep.ok && same ? 0 : 1);
