/* earth-place.js: where a position, or a place in words, falls on the beach's map of the real world. One walk for every page
 * that asks: /sea, /welcome and /globe (docs/pages/earth-place-js.md). The map is spatial:earth on the earth beach, its anchors
 * geo:earth at the same addresses; the law is function:earth there.
 *
 * WHY ONE WALK, AND THIS ONE (1 Jan 2027, lane sea-place.1; David, in Sheffield: 'it literally says Midlands … why can't it all
 * go all the way down to Sheffield?'). An anchor is a rectangle, or a point seen at a zoom, and neighbours' rectangles overlap:
 * Sheffield lies in the East Midlands' as well as in Yorkshire's. Each page kept a walk of its own that took the smallest
 * rectangle at every rung and never looked back, so from 14 December, when England was cut into its regions, every position in
 * Sheffield ended at the East Midlands; of 60,000 real towns, one in four came out in the wrong region or country. Here a
 * rectangle never decides between two regions or two countries:
 *
 *   1  A TOWN, and any place within one, answers by its own anchor wherever on the map it hangs: the smallest ground that holds
 *      the position, the nearest of equals.
 *   2  NO FINER THAN THE FIX: a ground narrower than the fix is sure of is not told, down to the town itself, which may be.
 *   3  A GUESS: a rough fix that falls just outside a town is told that town, and how far off it is (near).
 *   4  THE LAND answers everywhere else: each region's and country's real outline (earth-outlines.js), and the rectangles only
 *      while no outline is to hand, the one with the nearest named place in it.
 *
 * An address here is its digits down to the place, with no zeros past it. The map keeps a zero where a rung is undecided, and a
 * place's line then stands at the end of its zeros: Wales is 3111, its line at 311100. Every name is read down that chain.
 *
 *   earthPlace.outlines()                        a promise, the outlines fetched once; it never fails, for the walk does without
 *   earthPlace.find(map, geo, lat, lon, { acc, digits })
 *                                                → { a, name, near, phone } or null. acc: how sure the fix is, in metres; digits:
 *                                                  the finest asked for. near: km to the town, where it is a guess; phone: the
 *                                                  map goes finer here, and it is the fix that can't
 *   earthPlace.words(map, 'Nether Edge, Sheffield')  → the address, the finest name that agrees with the others said, or null
 *   earthPlace.within(map, geo, a, lat, lon)     → what the map holds inside a place, the next rung first, nearest first
 *   earthPlace.towns(map, geo, lat, lon, km)     → the towns within so many km, nearest first
 *   earthPlace.town(map, geo, a)                 → the address of the town a place is, or is in, or ''
 *   earthPlace.name(map, a)                      → its name, or the nearest named above it
 *   earthPlace.kind(map, geo, a)                 → what it is: country, nation, region, city, town, quarter, street …
 *   earthPlace.said(map, geo, a)                 → 'Nether Edge, Sheffield, United Kingdom'
 *   earthPlace.km({ lat, lon }, lat, lon)        → how far apart two points are
 *
 * Nothing here asks a phone for anything, sends anything, or writes: a position given to it stays on the page. */
window.earthPlace = (function(){
  'use strict';
  const STREET = 9;                                   /* digits: the finest a fix or a stranger's words reach; a house is its own people's to name */
  const TOWN_KM2 = 6000;                              /* the widest ground that is one town (London is 2,700); the smallest region is three times it */
  const SHARP = 150, ROUGH = 2500, LOST = 25000;      /* metres: sure enough for any street; unsure of a part of town; too unsure to guess a town */
  const GUESS = 0.5;                                  /* how far outside a town a rough fix may fall and still be told it, as a share of its roughness */
  const SHORE = 80;                                   /* km: a position on no outline, on a quay or a small island, is the nearest one's */
  const KM = 111.32;
  const FROM = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';

  const voice = n => { while (n && typeof n === 'object') n = n._; return typeof n === 'string' ? n : ''; };
  const nameOf = line => line.split(' — ')[0].trim();
  const plain = t => ' ' + String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^the /, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const bare = a => String(a).replace(/0+$/, '') || '3';

  /* ── the anchors: "lat,lon · s,n,w,e" a ground's box, "lat,lon @zoom" a point, holding half a map tile at that zoom ── */
  function anchorOf(s){
    let m = /^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*@\s*([\d.]+)\s*$/.exec(s);
    if (m) return { lat: +m[1], lon: +m[2], reach: 20037 / Math.pow(2, +m[3]) };
    m = /^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*[·•]\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/.exec(s);
    return m ? { lat: +m[1], lon: +m[2], box: [+m[3], +m[4], +m[5], +m[6]] } : null;
  }
  const east = (from, to) => { let d = to - from; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };   /* the short way round */
  const kmTo = (g, lat, lon) => Math.hypot((g.lat - lat) * KM, east(g.lon, lon) * KM * Math.cos((g.lat + lat) * Math.PI / 360));
  function areaOf(g){
    if (!g.box) return Math.PI * g.reach * g.reach;
    const [s, n, w, e] = g.box;
    return (n - s) * KM * (e >= w ? e - w : e - w + 360) * KM * Math.cos((s + n) * Math.PI / 360);
  }
  /* how far a position stands from a ground: 0 inside it */
  function gap(p, lat, lon){
    if (p.rings && p.small) return inRings(p.rings, lat, lon) ? 0 : edgeKm(p.rings, lat, lon);
    const g = p.g;
    if (!g.box) return Math.max(0, kmTo(g, lat, lon) - g.reach);
    const [s, n, w, e] = g.box, in_ = w <= e ? lon >= w && lon <= e : lon >= w || lon <= e;
    const x = in_ ? 0 : Math.min(Math.abs(east(w, lon)), Math.abs(east(e, lon)));
    return Math.hypot(Math.max(0, s - lat, lat - n) * KM, x * KM * Math.cos(lat * Math.PI / 180));
  }

  /* ── the map read once: every named place down to a street, with its anchor, the place above it and whether it is in a town ── */
  const READ = new WeakMap();
  function read(map, geo){
    const was = READ.get(map);
    if (was && (!geo || was.geo === geo)) return was;
    const all = [], by = new Map();
    (function walk(n, g, at){
      for (let d = 1; d <= 9; d++){
        const c = n[d], a = at + d;
        if (c === undefined || c === null) continue;
        const cg = g && typeof g === 'object' ? g[d] : null, line = voice(c), name = nameOf(line);
        if (name){ const p = { a, name, line, g: anchorOf(voice(cg)) }; all.push(p); by.set(a, p); }
        if (typeof c === 'object' && a.length < STREET) walk(c, cg, a);
      }
      if (at && n._ && typeof n._ === 'object' && at.length < STREET - 1) walk(n._, g && typeof g === 'object' ? g._ : null, at + '0');
    })(map, geo || null, '');
    for (const p of all){                             /* the place above is always read first */
      for (let k = p.a.length - 1; k && !p.up; k--) p.up = by.get(p.a.slice(0, k));
      p.km2 = p.g ? areaOf(p.g) : 0;
      p.wide = Math.sqrt(p.km2 / Math.PI) * 1000;     /* metres, from its middle to its edge, as if it were round */
      p.small = !!p.g && p.km2 <= TOWN_KM2;
      const inTown = !!p.up && p.up.inTown;
      p.town = p.small && !inTown;
      p.inTown = p.small || inTown;
    }
    const r = { geo: geo || null, all, by, lands: null };
    READ.set(map, r);
    return r;
  }
  /* the place at an address, or the nearest named above it */
  function at(r, a){ for (let s = bare(a); s; s = s.slice(0, -1)) if (r.by.has(s)) return r.by.get(s); return null; }
  const above = (p, is) => { while (p && !is(p)) p = p.up; return p || null; };

  /* ── the land: earth-outlines.js, each outline under the map's own name for its ground ── */
  let ASKED = null;
  function outlines(){
    if (window.EARTH_OUTLINES || typeof document === 'undefined') return Promise.resolve();
    return ASKED || (ASKED = new Promise(done => {
      const s = document.createElement('script');
      s.src = new URL('earth-outlines.js', FROM || location.href).href;
      s.onload = done; s.onerror = () => { ASKED = null; done(); };
      document.head.appendChild(s);
      setTimeout(done, 8000);                         /* a slow line holds nobody up: the rectangles serve meanwhile */
    }));
  }
  function lands(r){
    if (r.lands || !window.EARTH_OUTLINES) return r.lands || [];
    const first = new Map(); r.lands = [];
    for (const p of r.all) if (!first.has(p.name) || p.a.length < first.get(p.name).a.length) first.set(p.name, p);
    for (const name of Object.keys(window.EARTH_OUTLINES)){
      const p = first.get(name); if (!p) continue;    /* a name the map no longer holds: its outline waits to be made again */
      const [kind, line] = window.EARTH_OUTLINES[name].split('|');
      p.kind = kind;
      if (!line) continue;
      p.rings = line.split(';').map(x => x.split(' ').map(q => q.split(',').map(Number)));
      const la = p.rings.flat().map(q => q[0]), lo = p.rings.flat().map(q => q[1]);
      p.bounds = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
      r.lands.push(p);
    }
    return r.lands;
  }
  function inRings(rings, lat, lon){
    let c = false;
    for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++){
      const [yi, xi] = r[i], [yj, xj] = r[j];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function edgeKm(rings, lat, lon){
    const cx = KM * Math.cos(lat * Math.PI / 180);
    let d = Infinity;
    for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++){
      const ax = (r[j][1] - lon) * cx, ay = (r[j][0] - lat) * KM, dx = (r[i][1] - r[j][1]) * cx, dy = (r[i][0] - r[j][0]) * KM;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
      d = Math.min(d, Math.hypot(ax + t * dx, ay + t * dy));
    }
    return d;
  }
  function landAt(r, lat, lon){
    const L = lands(r);
    const on = L.filter(({ bounds: b, rings }) => lat >= b[0] && lat <= b[1] && lon >= b[2] && lon <= b[3] && inRings(rings, lat, lon));
    if (on.length) return on.sort((x, y) => y.a.length - x.a.length)[0];
    let best = null, far = SHORE;
    for (const p of L){
      const b = p.bounds, dy = SHORE / KM, dx = dy / Math.max(0.05, Math.cos(lat * Math.PI / 180));
      if (lat < b[0] - dy || lat > b[1] + dy || lon < b[2] - dx || lon > b[3] + dx) continue;
      const d = edgeKm(p.rings, lat, lon);
      if (d < far){ far = d; best = p; }
    }
    if (best) return best;
    /* the rectangles: of those that hold it and hold nothing smaller that does, the one with the nearest named place in it */
    const H = r.all.filter(p => p.g && !p.small && p.a.length > 1 && gap(p, lat, lon) === 0), ends = H.filter(p => !H.some(q => q !== p && q.a.startsWith(p.a)));
    const nearest = p => r.all.reduce((d, q) => q.small && q.a.startsWith(p.a) ? Math.min(d, kmTo(q.g, lat, lon)) : d, kmTo(p.g, lat, lon));
    return ends.map(p => [nearest(p), p]).sort((x, y) => x[0] - y[0]).map(x => x[1])[0] || null;
  }

  /* ── a position, walked to the finest place it can honestly be told to be in ── */
  function find(map, geo, lat, lon, o){
    const r = read(map, geo), acc = (o && o.acc) || 0, digits = (o && o.digits) || STREET;
    lands(r);
    const fits = p => p.a.length <= digits, sure = p => acc <= SHARP || p.wide >= acc || p.town;
    const small = r.all.filter(p => p.small && fits(p)), mid = q => kmTo(q.g, lat, lon);
    const on = small.filter(q => sure(q) && gap(q, lat, lon) === 0);
    /* between two towns that both hold it, the one it is further into for that town's own width (Meadowhall is Sheffield's,
       though Rotherham's smaller ground reaches it); a ward, a neighbourhood or a street speaks for itself */
    const t = on.filter(q => q.town).sort((x, y) => mid(x) / x.wide - mid(y) / y.wide)[0];
    let near = 0;
    let p = on.filter(q => !t || q.wide < 2000 || q.a.startsWith(t.a)).sort((x, y) => x.km2 - y.km2 || mid(x) - mid(y))[0];
    if (!p && acc > ROUGH && acc <= LOST){
      const by = small.filter(q => q.town).map(q => [gap(q, lat, lon), q]).filter(x => x[0] * 1000 <= acc * GUESS).sort((x, y) => x[0] - y[0])[0];
      if (by) [near, p] = by;
    }
    if (!p){
      p = above(landAt(r, lat, lon), fits);
      /* within that land, a wide ground the land itself does not draw (Gwynedd in Wales, the Bay Area in California) */
      const in_ = p && r.all.filter(q => q.g && !q.small && !q.rings && fits(q) && q !== p && q.a.startsWith(p.a) && gap(q, lat, lon) === 0).sort((x, y) => x.km2 - y.km2)[0];
      if (in_) p = in_;
    }
    if (!p || p.a.length < 2) return null;
    return { a: p.a, name: p.name, near, phone: small.some(q => q !== p && !sure(q) && q.a.startsWith(p.a) && gap(q, lat, lon) * 1000 <= acc) };
  }

  /* ── a place in words: the finest of the map's names the words hold that agrees with the others said; two equally fine, none ── */
  function words(map, text){
    const said = plain(text), hits = read(map).all.filter(p => { const n = plain(p.name); return n.trim().length > 2 && said.includes(n); });
    const agree = p => hits.filter(q => q !== p && p.a.startsWith(q.a)).length;
    const [best, next] = hits.map(p => [agree(p), p]).sort((x, y) => y[0] - x[0] || y[1].a.length - x[1].a.length);
    return !best || (next && next[0] === best[0] && next[1].a.length === best[1].a.length) ? null : best[1].a;
  }

  /* ── what stands about a place ── */
  function within(map, geo, a, lat, lon){
    const r = read(map, geo), top = at(r, a); lands(r);
    const rung = p => { let n = 0; for (let q = p.up; q && q !== top; q = q.up) n++; return n; };
    /* those that hold the position first, by their middles, then the others by how far off they start */
    const far = p => lat == null || !p.g ? 1e5 : gap(p, lat, lon) || kmTo(p.g, lat, lon) / 1e5;
    return !top ? [] : r.all.filter(p => p !== top && p.a.startsWith(top.a)).map(p => ({ a: p.a, name: p.name, rung: rung(p), km: far(p) })).sort((x, y) => x.rung - y.rung || x.km - y.km);
  }
  function towns(map, geo, lat, lon, km){
    const r = read(map, geo); lands(r);
    return r.all.filter(p => p.town).map(p => ({ a: p.a, name: p.name, km: gap(p, lat, lon), mid: kmTo(p.g, lat, lon) })).filter(x => x.km <= km).sort((x, y) => x.km - y.km || x.mid - y.mid);
  }
  function town(map, geo, a){ const p = above(at(read(map, geo), a), q => q.town); return p ? p.a : ''; }
  /* what a place is, by what the map and the land say of it: the digits alone stopped telling when the United Kingdom went a
     rung deeper, and had never told a country from a group of them */
  function kind(map, geo, a){
    const r = read(map, geo), p = at(r, a), own = bare(a).length; lands(r);
    if (!p) return '';
    if (own > STREET) return own === STREET + 1 ? 'house' : 'room';
    if (p.a.length < 3) return p.a.length === 1 ? 'Earth' : 'continent';
    if (p.town && (!p.kind || p.kind === 'region')){
      const w = /\b(city|cities|capital|town)\b/i.exec(p.line);
      return w ? (w[1].toLowerCase() === 'town' ? 'town' : 'city') : /\bport\b/.test(p.line) ? 'city' : 'area';
    }
    if (p.kind) return p.kind;
    if (!p.inTown) return p.a.length === 3 && !window.EARTH_OUTLINES ? 'country' : 'region';
    return p.a.length >= STREET ? 'street' : p.a.length === STREET - 1 ? 'neighbourhood' : p.up && p.up.town ? 'quarter' : 'ward';
  }
  /* as a line says it: the place, then its town and its country where they add something */
  function said(map, geo, a){
    const r = read(map, geo), p = at(r, a); lands(r);
    if (!p) return 'Earth';
    const country = above(p, q => q.kind === 'country') || (p.a.length > 3 ? r.by.get(p.a.slice(0, 3)) : null);
    const its = above(p, q => q.town) || (p.a.length > 5 ? r.by.get(p.a.slice(0, 5)) : null);   /* five digits where no anchor says which is the town */
    return [p, its, country].filter((q, i, l) => q && l.indexOf(q) === i).map(q => q.name).join(', ');
  }

  const name = (map, a) => (at(read(map), a) || { name: 'Earth' }).name;

  return { outlines, find, words, within, towns, town, name, kind, said, km: (g, lat, lon) => kmTo({ lat: +g.lat, lon: +g.lon }, lat, lon) };
})();
