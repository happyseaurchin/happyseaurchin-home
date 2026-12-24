// build-nomad-artifact.mjs — NOMAD as one page for a Claude artifact, where each player is on their own Claude plan.
//
//   node scripts/build-nomad-artifact.mjs <out.html>
//
// A page there may reach no other site, so the engine, the doors, the law and the world travel inside it: this walks the
// world as the game would (its ground, hours and fence, and each holding's map, roster and keeper's notes), keeps every
// block it read, and writes nomad.html with all of it in place. Behind a proxy: NODE_USE_ENV_PROXY=1.
// The artifact must declare { sample: {}, db: {}, room: { topics: { nomad: 'interact' } } } (nomad/claude.js).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url), at = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const N = require('../nomad/engine.js'), D = require('../nomad/doors.js'), law = JSON.parse(at('nomad/law.json')), out = process.argv[2];
if (!out) { console.error('say where to write it'); process.exit(1); }
const world = {}, real = D.wire(), HOME = 'none', wire = { ...real, read: async (base, block, sp) => { if (base === HOME) return null; const b = await real.read(base, block, sp); if (b) world[`${base}|${block}`] = b; return b; } };
const G = N.open({ wire, mind: { can: false }, home: HOME, law }), doors = await G.doors();
await G.hours(G.start()); await G.frame('15', { place: doors[0].place, t: G.start(), actors: [], lines: [], moment: '' });
for (const d of doors) { await G.roles(d.place); await G.frame('15', { place: d.place, t: G.start(), actors: [], lines: [], moment: '' }); }
const code = (p) => `<script>\n${at(p).replace(/<\/script/g, '<\\/script')}\n</script>`, data = JSON.stringify({ law, world }).replace(/</g, '\\u003c');
let page = at('nomad.html');
const swap = (a, b) => { if (page.split(a).length !== 2) throw new Error('not found once: ' + a); page = page.replace(a, () => b); };
swap('<script src="/nomad/engine.js"></script>', `<script type="application/json" id="world">${data}</script>\n${code('nomad/engine.js')}`);
swap('<script src="/nomad/doors.js"></script>', `${code('nomad/doors.js')}\n${code('nomad/claude.js')}`);
swap('<meta name="description"', '<meta name="claude:search" content="A text adventure played with your own Claude: say what you do, two dice fall, and the people of a poor valley at dusk answer. One quiet screen of story with a box for your words, lit by the hour of the world. Also a tool for writing the world and its rules. Like a tabletop role-playing game or interactive fiction.">\n<meta name="description"');
writeFileSync(out, page);
console.log(`${out}: ${(page.length / 1024).toFixed(0)} KB, ${Object.keys(world).length} blocks of the world (${(data.length / 1024).toFixed(0)} KB), ${doors.length} doors`);
