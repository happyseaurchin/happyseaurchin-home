# `earth-place.js`

where a position, or a place in words, falls on the beach's map of the real world (1 Jan 2027, lane sea-place.1): one walk, for `/sea` (and SALT's door of it), `/welcome` and `/globe`. A plain `<script>`, `window.earthPlace`; its head comment lists every function. The map is `spatial:earth` on the earth beach, its anchors `geo:earth` at the same addresses; the law is `function:earth` there. It asks a phone for nothing, sends nothing and writes nothing: a page gives it the map, the anchors and a position.

**Why it is here.** David, in Sheffield, pressed "find me" on `/sea`: "it literally says Midlands … why can't it all go all the way down to Sheffield?" An anchor is a rectangle, or a point seen at a zoom, and neighbours' rectangles overlap: Sheffield lies in the East Midlands' as well as in Yorkshire's. Each of the three pages kept its own copy of a walk that took the smallest rectangle at every rung and never looked back. While South Yorkshire was the smallest about Sheffield that worked. On 14 December 2026 England was cut into its nine regions, and the East Midlands' rectangle was a little smaller than Yorkshire's, so from that day every position in Sheffield, however sure, ended at the East Midlands. Manchester came out in Yorkshire, Liverpool in Wales and Newcastle in Scotland. On `/welcome` that place would have gone into a passport; the tally (`census:earth`) shows nobody's did. Of some 60,000 real towns (GeoNames, 5,000 people and more) one in four came out in the wrong region or country.

**How it walks.**
1. A town, and any place within one, answers by its own anchor wherever on the map it hangs: the smallest ground that holds the position. Between two towns that both hold it, the one it is further into for that town's own width.
2. Nothing is told that is narrower than the fix is sure of, down to the town itself, which always may be. So London, never a borough, from a fix good to 11 km.
3. A rough fix (wider than 2.5 km) that falls just outside a town, by up to half its own radius, is told that town as a guess, and says so (`near`).
4. Everywhere else the land answers: each region's and country's real outline (`earth-outlines-js.md`). The rectangles are asked only while no outline is to hand, and then the one with the nearest named place in it wins.

What is a town is read from the size of its ground (6,000 km² at the widest: London's is 2,700, the smallest region's 18,000), never from how many digits its address has, because that is what the re-cut changed.

**Names down the zeros.** The map keeps a zero where a rung is undecided, and a place's own line then stands at the end of its zeros: Wales is 3111 and its line is at 311100. Every name is read down that chain, so Wales, Scotland, Northern Ireland, the South West, Northampton and Dundee are on a ladder that used to skip them, and "Cardiff, Wales" typed finds Cardiff.

**What a place is** (`kind`): a country, a nation, a region, a state or a province as its outline says; a city or a town as its own line says; then quarter, ward, neighbourhood and street. It was read off the number of digits, which called Yorkshire a city and Sheffield a quarter after the re-cut, and had always called Germany a region.

**How good it is** (the same 60,000 towns): in their own region or country, 99.4% of the United Kingdom's and 98.6% of the world's, from 74% of each; 90% and 88% where the outlines do not load. Three in four of those still wrong lie within 20 km of their own border. A person in a town the map does not name is told their region, or from a rough fix the nearest town it does name.

**Check it** with `node scripts/check-earth-place.mjs` (it reads the live map in under a second): every anchored place leads back to itself from its own middle, real towns the map does not name come out where they are, and no page has grown a walk of its own. Run it whenever the map is re-cut or an anchor changes.
