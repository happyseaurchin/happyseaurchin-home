#!/usr/bin/env node
// check-earth-place.mjs: earth-place.js, the one walk of a position down the beach's map, held to where real places are.
//   node scripts/check-earth-place.mjs            reads the live map (spatial:earth and geo:earth on the earth beach)
//   node scripts/check-earth-place.mjs <folder>   reads spatial-earth.json and geo-earth.json kept there
// It is here because the map moved and nothing noticed: on 14 December 2026 England was cut into its regions, whose rectangles
// overlap, and from that day until 1 January 2027 'find me' in Sheffield answered the East Midlands. So: run it whenever the map
// is re-cut, gains a region or a country, or an anchor changes. Proves that every anchored place on the map leads back to itself
// from its own middle; that real towns the map does not name come out in their own region or country; that nothing is told finer
// than the fix is sure of; that a rough fix near a town is told that town; what places are called; that every region and country
// has its outline; that Sheffield is still found where the outlines do not load; and that no page keeps a walk of its own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

let fails = 0;
const ok = (c, m, more) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || more === undefined ? '' : ' — ' + String(more).slice(0, 900))); if (!c) fails++; };
const here = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
async function block(name) {
  if (process.argv[2]) return JSON.parse(readFileSync(join(process.argv[2], name.replace(':', '-') + '.json'), 'utf8'));
  const r = await fetch('https://earth.beach.happyseaurchin.com/.well-known/pscale-beach?block=' + name);
  if (!r.ok) throw new Error(name + ' answered ' + r.status);
  return r.json();
}
const [map, geo] = await Promise.all([block('spatial:earth'), block('geo:earth')]);
function load(...files) { const w = {}; w.window = w; vm.createContext(w); for (const f of files) vm.runInContext(here(f), w, { filename: f }); return w; }
const W = load('earth-place.js', 'earth-outlines.js'), E = W.earthPlace, BARE = load('earth-place.js').earthPlace;
const find = (lat, lon, acc = 20, X = E, more = {}) => X.find(map, geo, lat, lon, { acc, ...more });
const ladder = (a) => { const out = []; for (let k = 1; k <= a.length; k++) { const n = E.name(map, a.slice(0, k)); if (out[out.length - 1] !== n) out.push(n); } return out; };
const is = (at, name) => !!at && ladder(at.a).includes(name);
const told = (at) => (at ? ladder(at.a).slice(2).join(' › ') + (at.near ? ' (a guess)' : '') : 'nowhere');

// ── every anchored place, from its own middle ──
const voice = (n) => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n : ''; };
const places = [];
(function walk(n, g, a) {
  for (const d of '123456789') {
    if (n[d] === undefined) continue;
    const line = voice(n[d]), m = /^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*[@·•]/.exec(voice(g && g[d]));
    if (line && m && a.length) places.push({ a: a + d, name: line.split(' — ')[0].trim(), lat: +m[1], lon: +m[2] });
    if (typeof n[d] === 'object' && a.length < 8) walk(n[d], g && typeof g === 'object' ? g[d] : null, a + d);
  }
  if (a && n._ && typeof n._ === 'object' && a.length < 8) walk(n._, g && typeof g === 'object' ? g._ : null, a + '0');
})(map, geo, '');
/* a group of countries may have its middle in none of them, or in a country that stands beside the group (Southern Asia's is in India) */
const group = (p) => E.kind(map, geo, p.a) === 'continent' || (p.a.length === 3 && E.kind(map, geo, p.a) === 'region');
const lost = places.filter((p) => !group(p)).map((p) => [p, find(p.lat, p.lon)]).filter(([p, at]) => !at || !at.a.startsWith(p.a));
ok(places.length > 300 && !lost.length, places.length + ' anchored places, and each leads back to itself from its own middle', lost.map(([p, at]) => p.name + ' → ' + told(at)).join('; '));

// ── real towns the map does not name, or stands at an edge of ──
const TRUE = {
  'Yorkshire and the Humber': [['Penistone', 53.5256, -1.629], ['Mexborough', 53.4933, -1.2877], ['Bradford', 53.795, -1.7594], ['Huddersfield', 53.645, -1.7798], ['Wakefield', 53.683, -1.4977], ['Scunthorpe', 53.5905, -0.65], ['Grimsby', 53.5675, -0.08], ['Skipton', 53.962, -2.017], ['Whitby', 54.4858, -0.6206], ['Meadowhall', 53.4143, -1.4119]],
  'East Midlands': [['Bakewell', 53.213, -1.676], ['Chesterfield', 53.235, -1.421], ['Worksop', 53.3017, -1.124], ['Buxton', 53.259, -1.911], ['Gainsborough', 53.399, -0.774]],
  'the North West': [['Macclesfield', 53.2587, -2.1193], ['Burnley', 53.7893, -2.2405], ['Kendal', 54.328, -2.747], ['Chester', 53.193, -2.893], ['Liverpool', 53.4084, -2.9916]],
  'West Midlands': [['Telford', 52.6784, -2.4453], ['Hereford', 52.0565, -2.716], ['Nuneaton', 52.523, -1.468]],
  'the East of England': [['Watford', 51.6553, -0.396], ['Peterborough', 52.5695, -0.2405], ['Luton', 51.8787, -0.42], ['Southend', 51.5459, 0.7077], ['Cambridge', 52.205, 0.119]],
  'the South East': [['Guildford', 51.2362, -0.5704], ['Maidstone', 51.272, 0.529], ['Banbury', 52.0629, -1.3398], ['Newport, Isle of Wight', 50.701, -1.288]],
  'the South West': [['Swindon', 51.5558, -1.7797], ['Bournemouth', 50.7192, -1.8808], ['Penzance', 50.1186, -5.5371]],
  'the North East': [['Hexham', 54.9711, -2.101], ['Middlesbrough', 54.5742, -1.235], ['Newcastle', 54.978, -1.618]],
  Wales: [['Wrexham', 53.0466, -2.993], ['Newport', 51.5842, -2.9977], ['Llandrindod Wells', 52.242, -3.379]],
  Scotland: [['Fort William', 56.8198, -5.1052], ['Dumfries', 55.07, -3.603], ['Lerwick', 60.153, -1.143]],
  'Northern Ireland': [['Omagh', 54.5977, -7.31], ['Ballymena', 54.864, -6.279]],
  India: [['Amritsar', 31.634, 74.8723], ['Kolkata', 22.5726, 88.3639], ['Jaisalmer', 26.9157, 70.9083]], Bangladesh: [['Dhaka', 23.8103, 90.4125]], Pakistan: [['Multan', 30.1575, 71.5249]],
  France: [['Strasbourg', 48.5734, 7.7521], ['Lille', 50.6292, 3.0573]], Germany: [['Aachen', 50.7753, 6.0839], ['Munich', 48.135, 11.582]], Italy: [['Turin', 45.0703, 7.6869], ['Rome', 41.903, 12.496]], Romania: [['Cluj', 46.7712, 23.6236]], Turkey: [['Antalya', 36.8969, 30.7133]],
  Ukraine: [['Simferopol', 44.9521, 34.1024]], Spain: [['Las Palmas', 28.1235, -15.4363], ['Palma', 39.5696, 2.6502]], Ireland: [['Cork', 51.8985, -8.4756]], Russia: [['Novosibirsk', 55.0084, 82.9357]], 'Eastern Europe': [['Sofia', 42.6977, 23.3219]], 'Northern Europe': [['Reykjavik', 64.1466, -21.9426]],
  'the United States': [['Las Vegas', 36.1716, -115.1391], ['Detroit', 42.3314, -83.1], ['Honolulu', 21.3069, -157.8583]], Canada: [['Winnipeg', 49.8954, -97.1385]], Mexico: [['Monterrey', 25.6866, -100.3161]], Bolivia: [['La Paz', -16.4897, -68.1193]], Mozambique: [['Beira', -19.8316, 34.837]],
  Japan: [['Naha', 26.2124, 127.6809]], Australia: [['Hobart', -42.8821, 147.3272]], Fiji: [['Suva', -18.1416, 178.4419]]
};
for (const acc of [20, 11000]) {
  /* from a rough fix a town over a border may be the nearest the map names, and is told as a guess: a region is never wrong */
  const wrong = Object.entries(TRUE).flatMap(([name, l]) => l.map(([t, la, lo]) => [t, name, find(la, lo, acc)])).filter(([, name, at]) => !is(at, name) && !(acc > 2500 && at && E.town(map, geo, at.a)));
  ok(!wrong.length, Object.values(TRUE).flat().length + ' real towns come out in their own region or country, from a fix of ' + (acc < 1000 ? acc + ' m' : acc / 1000 + ' km'), wrong.map(([t, name, at]) => t + ' is in ' + name + ', told ' + told(at)).join('; '));
}
ok(!find(30, -40) && !find(-30, 80, 11000), 'the middle of an ocean is nowhere', told(find(30, -40)) + ' · ' + told(find(-30, 80, 11000)));

// ── David's own: Sheffield, at every sureness ──
const SHEFFIELD = ['England', 'Yorkshire and the Humber', 'Sheffield'];
for (const acc of [20, 400, 2000, 11000, 17700]) { const at = find(53.3807, -1.4702, acc); ok(SHEFFIELD.every((n) => is(at, n)) && !at.near, 'the middle of Sheffield, to within ' + acc + ' m, is in Sheffield', told(at)); }
const bank = (acc) => find(53.3597, -1.4837, acc);
ok(bank(20).name === 'Machon Bank' && !bank(20).phone, 'on Machon Bank to within 20 m: the street', told(bank(20)));
ok(bank(300).name === 'Nether Edge' && bank(300).phone, 'to within 300 m: the neighbourhood, and it is the phone that stopped there', told(bank(300)));
ok(bank(2000).name === 'Sheffield Central' && bank(11000).name === 'Sheffield' && bank(11000).phone, 'to within 2 km: the quarter; 11 km: the city', told(bank(2000)) + ' · ' + told(bank(11000)));
let all = 0, hers = 0, out = [];   // a phone at Nether Edge whose rough fix falls anywhere within its own 11 km, each ring by its length
for (let r = 0.5; r <= 11; r += 0.5) for (let t = 0; t < 360; t += 6) {
  const at = find(53.3597 + (r / 111.32) * Math.cos((t * Math.PI) / 180), -1.4875 + (r / (111.32 * Math.cos((53.36 * Math.PI) / 180))) * Math.sin((t * Math.PI) / 180), 11000);
  all += r; if (is(at, 'Sheffield')) hers += r; if (!is(at, 'Yorkshire and the Humber')) out.push(told(at));
}
ok(hers / all > 0.88 && !out.length, 'a phone at Nether Edge whose rough fix falls anywhere within 11 km is told Sheffield nine times in ten, and never another region', Math.round((100 * hers) / all) + '%, out of Yorkshire ' + out.length);
const near = find(53.302, -1.475, 11000);
ok(near.name === 'Sheffield' && near.near > 0 && near.near < 1 && is(find(53.302, -1.475), 'East Midlands'), 'a rough fix just over the border is told Sheffield, as a guess; a sure one there is told the East Midlands', told(near) + ' · ' + told(find(53.302, -1.475)));
ok(find(51.4975, -0.1357, 11000).name === 'London' && find(51.4975, -0.1357).name === 'Westminster', 'in Westminster: London from a rough fix, never a borough; Westminster from a sure one');
ok(find(53.3597, -1.4837, 20, E, { digits: 6 }).name === 'Sheffield' && find(53.5256, -1.629, 20, E, { digits: 4 }).name === 'England', 'no finer than it was asked for');

// ── in words, and what places are called ──
const words = (t) => { const a = E.words(map, t); return a ? E.said(map, geo, a) : null; };
const SAID = [['Sheffield', 'Sheffield, United Kingdom'], ['nether edge, sheffield', 'Nether Edge, Sheffield, United Kingdom'], ['Cardiff, Wales', 'Cardiff, United Kingdom'], ['Glasgow, Scotland', 'Glasgow, United Kingdom'], ['Wales', 'Wales, United Kingdom'], ['Northampton', 'Northampton, United Kingdom'], ['Sao Paulo', 'São Paulo, Brazil'], ['the Netherlands', 'the Netherlands'], ['Atlantis', null]];
ok(SAID.every(([t, v]) => words(t) === v), 'places in words are found, a nation said after its city too', SAID.filter(([t, v]) => words(t) !== v).map(([t]) => t + ' → ' + words(t)).join('; '));
const KINDS = { '3': 'Earth', '31': 'continent', '311': 'country', '3113': 'nation', '31131': 'region', '311311': 'city', '311312': 'town', '3113111': 'quarter', '31131111': 'neighbourhood', '311311111': 'street', '313': 'region', '3131': 'country', '31134': 'city', '3411': 'state', '3431': 'province' };
ok(Object.entries(KINDS).every(([a, k]) => E.kind(map, geo, a) === k), 'each is called what it is: Yorkshire a region, Sheffield a city, Germany a country', Object.entries(KINDS).filter(([a, k]) => E.kind(map, geo, a) !== k).map(([a, k]) => E.name(map, a) + ' is a ' + k + ', called ' + E.kind(map, geo, a)).join('; '));
const inside = E.within(map, geo, '311311', 53.3807, -1.4702), close = E.towns(map, geo, 53.3807, -1.4702, 11);
ok(inside[0].name === 'Sheffield Central' && inside.some((x) => x.name === 'Machon Bank') && inside.every((x, i) => !i || x.rung >= inside[i - 1].rung), 'inside Sheffield: the next rung first, down to its streets', inside.map((x) => x.name).join(', '));
ok(close[0].name === 'Sheffield' && close.some((x) => x.name === 'Rotherham') && !close.some((x) => x.name === 'Leeds'), 'and the towns close by', close.map((x) => x.name).join(', '));

// ── the land: every outline's name is on the map, and every region, nation and country on it has one or is held by its parts ──
const O = W.EARTH_OUTLINES, named = new Set(places.map((p) => p.name)), gone = Object.keys(O).filter((n) => !named.has(n));
ok(!gone.length, Object.keys(O).length + ' outlined grounds, each still on the map by its name', gone.join(', ') + ' — run scripts/build-earth-outlines.mjs again');
const drawn = places.filter((p) => O[p.name] && O[p.name].split('|')[1]), bald = places.filter((p) => p.a.length <= 5 && !['city', 'town', 'area'].includes(E.kind(map, geo, p.a)) && !drawn.some((q) => p.a.startsWith(q.a) || q.a.startsWith(p.a)));
ok(!bald.length, 'every region and country on the map has its outline, or is held by its parts', bald.map((p) => p.a + ' ' + p.name).join(', ') + ' — run scripts/build-earth-outlines.mjs again');

// ── and where the outlines do not load ──
ok(SHEFFIELD.every((n) => is(find(53.3807, -1.4702, 11000, BARE), n)) && is(find(53.5256, -1.629, 20, BARE), 'Yorkshire and the Humber'), 'without the outlines Sheffield is still found, and Penistone is still in Yorkshire', told(find(53.5256, -1.629, 20, BARE)));

// ── one walk: the pages that ask keep none of their own ──
for (const f of ['sea.html', 'welcome.html', 'globe.html']) { const h = here(f); ok(h.includes('<script src="/earth-place.js"></script>') && /earthPlace\.find\(/.test(h) && !/function (placeAtPoint|areaOf|holds(Pt)?)\(/.test(h), f + ' walks the shared walk and keeps none of its own'); }

console.log(fails ? `\n${fails} FAILED` : '\nall well');
process.exit(fails ? 1 : 0);
