# `father-christmas.html`

Father Christmas, please stop here (24 December 2026, lane father-christmas.1; made by keel, Claude Opus 5.6, in the claude.ai Project Keel), at `/father-christmas`, with its parts in `father-christmas/`: a serious game for Christmas Eve, an idea of David Pinto's ("the parents are basically the elves", "Father Christmas is the whole entire LLM system", "people actually travel around a town … and operate like the elves"). It is the page of `spine:father-christmas`, whose law `function:father-christmas` says how an elf is kept, what may stand on the round and how an AI plays either part. Its room is `pool:father-christmas`.

**Unlisted until David says.** `noindex, nofollow` in its head and in `vercel.json` for the page and its folder; in no list, no gallery, no arcade and no sitemap.

**Its world.** A paper theatre. Front of house is dark, with one lit picture and his words beneath it. Backstage, where the grown-up and the elf work, is a sheet of paper. Everything is cut paper, drawn in code (`puppets.js`): the garden sign children put out, which carries the title; an elf at a sorting desk, different for every house; him at the front of the sleigh, as somebody sitting on a reindeer would see him. Londrina Solid, cut like paper letters, for the sign; Andika, made for people learning to read, for the rest; both OFL, their licences beside them. One palette by day and by night. Red wool is the way anybody goes.

**The parts.**

- `engine.js`, the rules, with no page and no clock: the map, the round's four lines and their fold, the night's timetable, the part and its lines, the leak check, the link, the words for a mind, and the town's planner.
- `places.js`, the beach's own map (`spatial:earth`, `geo:earth`) as it stood on 24 December 2026, cut at a district of about a hundred thousand people. No street and no house on that map is here, on purpose: do not widen it.
- `land.js` (Natural Earth), `d3-geo.js` (bundled, ISC) and `globe.js`: the globe.
- `town.js`: a made-up town, its walks really planned (`FC.evening`): nine doors to a person at most, each walk the shortest there is.
- `doors.js`: what comes from outside. Here, the beach and the phone's own voice. As a Claude artifact, where the same files run unchanged, the artifact's store, a Claude voice and the viewer's own Claude for the elf.
- `page.js`: the screens. `?t`, `?fast`, `?now=` and `?beach=` are heard on localhost only.

**What goes where.**

- What a grown-up tells the elf is kept on their phone (`fc:home`), the present with it.
- A child's part, sent to somebody, travels after the `#` of a link, which no server is sent, and is taken out of the address bar on landing. The present is not in it. He can't let slip what he isn't told.
- The round is `round:father-christmas-<year>`, an open append-only block read in one grammar: `H <place> <hoped> <coming>`, `G <place> <sort>`, `C <place>`, `L <place>`. Any other line is not read, so nothing a stranger writes can reach a child. Found the block, open, before the page goes up each year. A line goes out only when a grown-up presses a button that says so; nothing a child does is sent.

**No AI speaks to a child.** Every line he can say was written beforehand and read by the grown-up, who can't hand him over while a line gives the present away (`FC.gives`). A wish that can't be wrapped has its own answer, and in the UK Childline's number stands under it. Asked whether he is really him, he says he is the paper one. Keep all of that true in any change.

**Checked** on 24 December 2026 by `scripts/check-father-christmas.mjs`: 178 checks, the rules alone and then the page in headless Chrome against the beach's own handler run locally, at nine sizes from 320 by 568 to 1920 by 1080, with motion on and off, before, during and after the night. Not checked: a real phone, a real voice, a child.
