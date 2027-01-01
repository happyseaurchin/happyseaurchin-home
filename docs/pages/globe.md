# `globe.html`

the globe, at `/globe`: the earth map as the beach holds it, on the sphere. `/globe/<handle>` is a lens, not a person (`vercel.json` rewrites it to `/globe`); the name is carried for the site's doors and, since 5 Dec 2026, marks the reader's own row in the water. The hash is the address, in digits or commas (`#3,1,1,3,1,1` is Sheffield), and on load it wins over the name. It is the sibling of `/earth` and reads the same way: `spatial:earth` walked live, `identity:earth` folded at the address, residents placed by their passports' Location star-ref, zeros as unresolved ground. It is drawn by MapLibre GL v5 in the globe projection, vendored (`/vendor/maplibre-gl.v5.js`, no CDN at runtime), over CARTO's free GL styles: dark-matter in the dark, voyager in the light. Its anchors are `geo:earth` on the earth beach (`https://earth.beach.happyseaurchin.com`; `?beach=<origin>` draws another world), with a page gazetteer only if that beach is unreachable. Read the earth's law, `function:earth`, before touching it.

THE CARD AND THE LADDER. The card on the left gives:
- the address as chips;
- the place and its line;
- the finer ground;
- who has placed themselves there (`census:earth`, the keeper's tally, re-read every 10 s while seen).

The ladder on the right holds the rungs from the solar system down to the room. "Place yourself" opens `/welcome#door-earth`, where a passport's Location is set (on a wide screen, as a QR code of that link); the globe never writes one. The earth's room (`pool:earth`) shows places proposed and not yet minted as dashed pins, /sea's "Put it on the map" among them. `?layer=<name>` draws a register kept at the map's addresses in place of the people (`lero:earth` was the first). `?embed=1` leaves out the site's chrome, for a page that frames the sphere.

IN THE WATER NOW (5 Dec 2026, weft). David at home dived at Quarry Lane on /sea, opened the globe, found "happyseaurchin at the Coach House" and nothing of the sea, and called it "no integration".

What the page reads:
- The sea's mirrors, as /sea reads them: `/api/mirrors?family=sea`, same origin, cached one second at the CDN. It reads them on arrival, every 30 s while seen, and again on return to the tab.
- In each `sea:<handle>` mirror, the finest line standing at that read's own now (`now.address`, the beat): the beat's line, else the gathering's, else the day's (`function:sea` 4).
- That line is drawn at the place its star-ref names on this map, as finely as it shows now, so a dive fades back up the globe as it does on /sea (`seaStanding`).

How it draws:
- A dive is a visit and moves nobody's standing place (`function:earth` 6). A swimmer's passport keeps its own amber marker, and the water's marker is drawn beside it as "≈ <name>" in the water's colour (`.sea-m`, one marker per address).
- Markers follow the residents' own rules: a pin where the place has no box, else a dashed disc sized to the place, shown only under the rung the reader stands at.
- The name sits beside the mark's centre, to its lower right. It stays in sight however wide a road's disc grows at the road's own rung, and never writes over a resident's name (above their dot) or their dot. Only the name and a pin take a click.

The card's "in the water now" lists everyone at or under the address:
- the name, the reader's own row marked when the lens is theirs;
- their note, in quotes;
- "at <place>" where it is finer than here;
- "just now", "this part of the day" or "today", by the rung their line stands on;
- "came in with <name>";
- and below the list, "dive in where you are →", a link to /sea.

A swimmer newly in the water arrives the way a resident does (`arrive`, the mark pulsing). The sea is read only on this world's own map and not in a frame: `?beach`, `?layer` and `?embed` read no sea. /sea's foot opens `/globe/<name>#<the dive's address>`, so the globe opens at the dive, not at the passport's place.

CHECKED (5 Dec 2026), in headless Chromium at 1280×800, dark. The test used /sea's stand-in beach: copies of the live `spatial:earth` and `geo:earth`, stand-ins of `identity:earth` and `census:earth`, and CARTO's basemap live.
- Opened from /sea's foot as `/globe/nell#311311111`, the card stood at Machon Bank and read "in the water now: nell “offering a hand with the garden” just now", her row marked, with "dive in where you are" under it.
- ≈ nell was drawn at Machon Bank, sized to the road, beside the resident there.
- At Earth, all four swimmers were listed with where and since when: "far-c “around town all day” at Sheffield · today"; old-d at Sheffield, forty minutes after a dive at Machon Bank; away-e at Asia.
- At Sheffield, "≈ far-c, old-d" stood over the city and ≈ nell beside happyseaurchin's dot, the names clear of each other.
- The residents were still drawn in their own markers.
- `/globe?layer=lero` read no sea and drew none.
- No script errors.

The live `/api/mirrors?family=sea` gave `now.address` 2026431562, a full-width beat, which is what the page expects.

THE UK RE-CUT (14 Dec 2026, lane earth-uk.1, at David's word: the UK 'one level down to England, Scotland, Wales, and so on, and then … one level deeper'). The earth's keeper re-cut `spatial:earth`'s United Kingdom into its four nations (Wales 3111 and Scotland 3117 unmoved, England 3113, Northern Ireland 3114), England into its nine regions, and minted the Festival of Numbers' cities that the map lacked; the law is `function:earth` 7.5 and 7.51, every move stands old to new at `moves:earth`, and the branches before at `archive:uk-branch:2026-12-14`. Every English address gained a digit, so Sheffield is `#3,1,1,3,1,1` and Belfast `#3,1,1,4,1`; the Coach House chain kept its digits (`31131111110`), and so did Machon Bank (`311311111`). The page's own gazetteer, read only when the earth beach is unreachable, was re-keyed the same day for England, Northern Ireland and Scotland; it was already older than the map for Wales and is left so. Not built: the globe could read `moves:earth` when a star-ref walks into no node, so a passport still carrying an old English address is drawn where its place went rather than at the union.

WHERE A PLACE FALLS (1 Jan 2027, lane sea-place.1). "My location", a place looked for, and the ground a proposal says it falls in are found by `earth-place.js` (`earth-place-js.md`), the one walk `/sea` and `/welcome` share; the page's own took the East Midlands for Sheffield from 14 December. This device's position is now told no finer than its fix can tell, and the card says whether it was the map or the device that stopped it, or that the town is only the nearest to a rough fix. A name typed is found through the map's zeros, so "Cardiff, Wales" goes to Cardiff. Seen in headless Chromium at 1100×760 on copies of the live map: on Machon Bank to within 30 m, Machon Bank; to within 11 km, Sheffield; Penistone looked for, in Yorkshire and the Humber at 3,1,1,3,1,0,?.
