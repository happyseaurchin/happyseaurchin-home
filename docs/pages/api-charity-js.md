# `api/charity.js`

The charity page at a person's own address, and their photo (24 Dec 2026, lane charity.1, made by keel). The page itself is `charity.md`.

- `GET /api/charity?page=<name>` is the rewrite from `/charity/<name>`, with `?for=<charity>` and `?by=<how many gave no name>` kept. It answers with `charity.html`, its title, words and card saying who is raising money and for whom, and the line of people from David to them already in it (`<script id="came">`). WhatsApp shows only what a page says before it runs.
- `GET /api/charity?photo=<name>` answers with that person's small photo, checked to be a JPEG.

**It only reads**: `charity:<name>` for each person in the line, side by side, and `function:charity` for names taken down. A name nobody has, or one taken down, is served as David's page. If the beach doesn't answer, so is that, for five seconds. It answers `noindex`: people's own addresses are for passing on, not for finding.

**What a person wrote is never trusted**: names are held to the beach's own letters, words are escaped in the page's head and `<` is written as `\u003c` in the line, and a photo that isn't a JPEG is a 404. The shapes stand in `charity/line.js`, the seasons' words in `charity/words.js`; both are read by the page too, so change them in one place.

**Checked** with the page, against the beach's own handler run locally (`charity.md`).
