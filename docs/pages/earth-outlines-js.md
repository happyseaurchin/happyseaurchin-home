# `earth-outlines.js`

the real outline of every region, nation, state and country on the beach's map of the world (1 Jan 2027, lane sea-place.1), which `earth-place.js` asks where no town answers, because the map's own anchors are rectangles and neighbours' rectangles overlap (`earth-place-js.md`). `window.EARTH_OUTLINES`: the map's own name for a ground → its kind, then its rings of points. About 100,000 characters, 37 KB as sent, and fetched only when somebody asks to be found.

Every bit of land is in exactly one of them: the state or region where the map names one, else the country, else the group of countries it would stand in (Bulgaria goes to Eastern Europe). One with no outline of its own is held by its parts (England by its nine regions). Crimea is Ukraine's, as the United Nations has it.

**Keyed by name, not by address**, because a re-cut moves addresses and names outlive it. A name the map no longer holds is passed over, and `scripts/check-earth-place.mjs` says so.

**Never edit it by hand.** `scripts/build-earth-outlines.mjs` makes it from the live map, Natural Earth (public domain) and the Office for National Statistics' boundaries (Open Government Licence v3.0, credited in the file). Run it again when the map gains or renames a region, a state or a country; its head says how.
