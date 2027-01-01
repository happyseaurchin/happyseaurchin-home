#!/usr/bin/env node
// build-earth-outlines.mjs: writes earth-outlines.js, the real outline of every region, nation, state and country on the
// beach's map of the world, which earth-place.js asks where no town answers (docs/pages/earth-place-js.md).
//   npm i --no-save mapshaper        (in any folder; give its path as MAPSHAPER if it is not on yours)
//   MAPSHAPER=/path/to/node_modules/.bin/mapshaper node scripts/build-earth-outlines.mjs [a folder to keep the sources in]
//
// Every piece of land goes to exactly one ground of the map, the finest the map names there: one of the states it holds, one
// of the United Kingdom's nations or England's regions, a country, or, where the map names no country, the group it would
// stand in (Bulgaria goes to Eastern Europe). Then the lot is thinned with shared borders kept shared, so neighbours never
// overlap, which is the whole point: the map's own anchors are rectangles, and neighbours' rectangles do.
// Run it again when the map gains or renames a region, a state or a country: it reads the live map, keys each outline by the
// map's own NAME for the ground (a re-cut moves addresses, as on 14 December 2026, and names outlive it), and says what it
// could not place. Then run scripts/check-earth-place.mjs.
import { writeFileSync, readFileSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DIR = process.argv[2] || mkdtempSync(join(tmpdir(), 'outlines-'));
mkdirSync(DIR, { recursive: true });
const at = (f) => join(DIR, f), MS = process.env.MAPSHAPER || 'mapshaper';
const shape = (...a) => execFileSync(MS, a, { stdio: ['ignore', 'ignore', 'ignore'] });
async function get(url, file) {
  if (existsSync(at(file))) return at(file);
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' answered ' + r.status);
  writeFileSync(at(file), Buffer.from(await r.arrayBuffer())); return at(file);
}
const json = (f) => JSON.parse(readFileSync(at(f), 'utf8'));

// ── the sources: Natural Earth 1:50m (public domain) for the world; the Office for National Statistics for the United Kingdom
const NE = 'https://naturalearth.s3.amazonaws.com/50m_cultural/', ONS = 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/';
const ALL = '/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson';
await get(NE + 'ne_50m_admin_0_countries.zip', 'countries.zip');
await get(NE + 'ne_50m_admin_1_states_provinces.zip', 'states.zip');
await get(ONS + 'Regions_December_2024_Boundaries_EN_BUC' + ALL, 'regions.geojson');
await get(ONS + 'Countries_December_2024_Boundaries_UK_BUC' + ALL, 'nations.geojson');
for (const z of ['countries', 'states']) if (!existsSync(at(z))) execFileSync('unzip', ['-qo', at(z + '.zip'), '-d', at(z)]);
shape(at('countries/ne_50m_admin_0_countries.shp'), '-o', at('w0.json'), 'format=geojson', 'precision=0.0001');
shape(at('states/ne_50m_admin_1_states_provinces.shp'), '-o', at('w1.json'), 'format=geojson', 'precision=0.0001');

// ── the map's own names, live
const map = await (await fetch('https://earth.beach.happyseaurchin.com/.well-known/pscale-beach?block=spatial:earth')).json();
const voice = (n) => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n : ''; };
const NAMES = new Map();   // plain name → the map's name, for every ground of five digits or fewer
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^the /, '').replace(/[^a-z]+/g, ' ').trim();
(function walk(n, a) {
  for (const d of Object.keys(n).filter((k) => /^[1-9]$/.test(k))) {
    const nm = voice(n[d]).split(' — ')[0].trim();
    if (nm && !NAMES.has(plain(nm))) NAMES.set(plain(nm), nm);
    if (typeof n[d] === 'object' && a.length < 4) walk(n[d], a + d);
  }
})(map, '');
const onMap = (...names) => { for (const n of names) if (n && NAMES.has(plain(n))) return NAMES.get(plain(n)); return null; };

// ── each country, state, nation and region to its ground
const ALSO = { CD: 'Democratic Republic of the Congo', CG: 'Republic of the Congo', CI: "Côte d'Ivoire", TR: 'Turkey', CZ: 'Czechia', SZ: 'Eswatini', US: 'United States', FM: 'Federated States of Micronesia' };
const STATES = { 'United States of America': 'US', Canada: 'CA', Brazil: 'BR', India: 'IN' };   // the countries some of whose states the map names
const STATE_AS = { 'São Paulo': 'São Paulo state', 'Rio de Janeiro': 'Rio de Janeiro state', 'Québec': 'Quebec' };   // the map's name, where a city has the state's
const IN_SOUTH_AMERICA = { PY: 'the Southern Cone', FK: 'the Southern Cone', GY: 'the northern coast', SR: 'the northern coast' };
const KIND = {}, put = (name, kind) => { KIND[name] = kind; return name; };
const world = [], uk = [], grouped = new Set(), left = new Set();
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const piece = (list, name, poly) => list.push({ type: 'Feature', properties: { ground: name }, geometry: { type: 'Polygon', coordinates: poly } });
const within = ([x, y], w, e, s, n) => x > w && x < e && y > s && y < n;
for (const f of json('w0.json').features) {
  const p = f.properties, iso = p.ISO_A2_EH;
  if (!f.geometry || iso === 'GB' || p.CONTINENT === 'Antarctica' || Object.values(STATES).includes(iso)) continue;
  const own = onMap(ALSO[iso], p.ADMIN, p.NAME_LONG, p.NAME);
  for (const poly of polys(f.geometry)) {
    const q = poly[0][0]; let to = own;
    if (iso === 'FR' && !within(q, -6, 10, 41, 52)) to = within(q, -55, -51, 2, 6) ? 'the northern coast' : q[0] < -58 ? 'the Caribbean' : 'Eastern Africa';   // what France holds overseas
    else if (iso === 'NL' && q[1] < 20) to = 'the Caribbean';
    else if (iso === 'RU' && within(q, 32, 37, 44, 46.5)) to = 'Ukraine';   // Crimea, by the United Nations' borders
    const name = to ? put(onMap(to), to === own || to === 'Ukraine' ? 'country' : KIND[to] || 'region')
      : onMap(IN_SOUTH_AMERICA[iso], p.SUBREGION, p.SUBREGION === 'Northern America' ? 'North America' : p.SUBREGION === 'Australia and New Zealand' ? 'Oceania' : '');
    if (!name) { left.add(p.ADMIN); break; }
    if (!own) { grouped.add(p.ADMIN); if (!KIND[name]) put(name, 'region'); }
    piece(world, name, poly);
  }
}
for (const f of json('w1.json').features) {
  const iso = STATES[f.properties.admin]; if (!iso || !f.geometry) continue;
  const country = put(onMap(ALSO[iso], f.properties.admin), 'country'), n = f.properties.name, state = onMap(STATE_AS[n] || n);
  const name = state && state !== country ? put(state, iso === 'CA' ? 'province' : 'state') : country;
  for (const poly of polys(f.geometry)) piece(world, name, poly);
}
for (const f of json('regions.geojson').features) { const name = onMap(f.properties.RGN24NM); if (!name) left.add(f.properties.RGN24NM); else for (const poly of polys(f.geometry)) piece(uk, put(name, 'region'), poly); }
for (const f of json('nations.geojson').features) { const n = f.properties.CTRY24NM, name = onMap(n); if (!name) left.add(n); else { put(name, 'nation'); if (n !== 'England') for (const poly of polys(f.geometry)) piece(uk, name, poly); } }
put(onMap('United Kingdom'), 'country');
for (const c of ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania']) if (KIND[c]) KIND[c] = 'continent';

// ── thinned, each border once: the world to about 40 km between points, the United Kingdom to about 2.5. Each island is a shape
// of its own while it is thinned, or the small ones vanish and Las Palmas is given to Morocco
function thin(list, out, km, island, digits) {
  writeFileSync(at('in-' + out), JSON.stringify({ type: 'FeatureCollection', features: list }));
  shape(at('in-' + out), '-snap', '-dissolve2', 'ground', '-filter-islands', 'min-area=' + island + 'km2', 'keep-shapes', 'remove-empty', '-explode', '-simplify', 'weighted', 'interval=' + km + 'km', 'keep-shapes', '-dissolve2', 'ground', '-o', at(out), 'format=geojson', 'precision=0.001');
  const made = {};
  for (const f of json(out).features) {
    const rings = [];
    if (f.geometry) for (const poly of polys(f.geometry)) for (const ring of poly) {
      const wide = Math.max(...[0, 1].map((k) => Math.max(...ring.map((p) => p[k])) - Math.min(...ring.map((p) => p[k])))), d = wide < 2 ? 2 : digits;   // a small island is drawn finer, or a thin one (Okinawa) rounds away to a line
      const pts = ring.slice(0, -1).map(([x, y]) => +y.toFixed(d) + ',' + +x.toFixed(d)).filter((p, i, a) => p !== a[i - 1]);
      if (pts.length > 2) rings.push(pts.join(' '));
    }
    if (rings.length) made[f.properties.ground] = rings.join(';');
  }
  return made;
}
const LINES = { ...thin(world, 'world.json', +process.env.WORLD_KM || 40, +process.env.WORLD_ISLAND || 500, 1), ...thin(uk, 'uk.json', +process.env.UK_KM || 2.5, 40, 2) };
LINES[put(onMap('Antarctica'), 'continent')] = '-60,-180 -60,180 -90,180 -90,-180';   // all that is south of sixty, as its treaty has it
const names = Object.keys(KIND).sort((a, b) => a.localeCompare(b, 'en'));
const file = `/* earth-outlines.js: the real outline of every region, nation, state and country on the beach's map of the world, by the map's
   own name for it, each with its kind: "<kind>|<lat>,<lon> <lat>,<lon> …;<the next piece>". A piece inside another is a hole.
   One with no outline is held by its parts (England by its nine regions). Every bit of land is in exactly one of them: what the
   map names no country for stands in the group it would be in. Thinned to about 40 km between points, the United Kingdom to
   about 2.5. Read by earth-place.js, and fetched only when somebody asks to be found. MADE by scripts/build-earth-outlines.mjs: never
   edit it by hand. From Natural Earth (public domain) and, for the United Kingdom, the Office for National Statistics' boundaries of
   December 2024, licensed under the Open Government Licence v3.0; contains OS data © Crown copyright and database right 2024. */
window.EARTH_OUTLINES = {
${names.map((n) => JSON.stringify(n) + ':' + JSON.stringify(KIND[n] + '|' + (LINES[n] || ''))).join(',\n')}
};
`;
writeFileSync(new URL('../earth-outlines.js', import.meta.url), file);
console.log(names.length + ' grounds, ' + Object.keys(LINES).length + ' with an outline, ' + file.length + ' characters');
console.log('given to their group, the map naming no such country:', [...grouped].sort().join(', '));
if (left.size) console.log('NOT PLACED:', [...left].join(', '));
