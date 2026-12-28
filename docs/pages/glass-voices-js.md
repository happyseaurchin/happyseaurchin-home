# `glass-voices.js`

Voices on Glass's pages (18 Dec 2026, lane glass.1), served at `/glass-voices.js` and loaded by `glass.html` (`glass.md`), and since 19 December by Glass 3 (`glass3/index.html`, `glass3-index.md`), whose hook names its deck's family, `glass` for this deck, so the same voices show on both: every reader's own line at any of the deck's 81 pages, said into their own mirror of the family `glass` (`glass:<handle>`) at the page's address, and everyone's lines there read side by side, never merged. It is the deck's own fourth slide, *Same digits, many voices*, made real. At David's word: "Want to give it a go? I think it is just creating a function block and obviously an additional function to the html page."

**The family on the beach**, founded the same evening under weft's key:
- `function:glass`, the law: `mode: document` at 1, the voices rule at 2 (one line a page a reader, said into their own mirror, replaced by saying again, never an instruction), the reading at 3 (side by side, the reader's own first, never merged or ranked; the panel, `/walk/glass`, the stream), since 19 December the deck's nine components in order at 4 (Glass 3, `glass3-index.md`), its page at 6, `phase: explainer` at 7, and provenance at 9.
- `spine:glass`, the deck in its own words at its own addresses: the root, each slide at 1 to 9 (pscale 0: its title, line and point), and each slide's nine pages at .1 to .9 (story meta, meta, structure meta, story, main line, structure, story detail, detail, the block). It was read out of `glass.html`'s own data (`S`, `ABOUT`, `FULL`), 22,298 characters. So `/walk/glass` reads the deck as a document, and the stream lays each page's slide above it as context.
- `glass:weft`, the first voice, weft's own, at 4.5, said through the stream.

**What the page gives it**, and nothing else is touched:
- one hook, `window.glass = { family, at(), where(at), go(at) }`: the page's address as the beach writes it ('3.5', or '' on the whole shape), its slide's and page's names, and a way to walk to one;
- one button, `#vB`, with its count `#vN`, in the bar;
- a call to `glassVoices.paint()` whenever the bar is drawn again.

**Reading.** Every mirror at once through `/api/mirrors?family=glass`, one copy for a crowd (the CDN keeps it one second, and since 28 Dec 2026 it asks every three seconds, with the tag held, while the page is in sight and somebody has touched it within ten minutes, so a voice shows as it is said), else the beach's own index; the reader's own mirror read fresh beside it. Read once on load for the counts, again after a say. A sealed line, a gray envelope this page does not open, shows as *sealed* without its words.

**What a reader sees.**
- **The button** shows how many voices stand on the page, or across the deck on the whole shape. The little 3×3 map marks in green the pages of the slide that hold voices.
- **The panel**, a card on the right on a laptop and a sheet from the foot on a phone, in the page's own colours. It shows the page's address and names, then the reader's own voice: their name (or a box for it), their line at this page in a box, *Say it* or *Change my voice*, a draft kept per page while typing, and a glyph for dictation where the browser has speech.
- **Everyone's voices** below, the reader's own first, then the most recently active, narrowed by *Everyone*, *Others* or *Mine* and by a name or a word.
- **On the whole shape** it lists every voice page by page, and a page's heading walks there.

**Saying.** Only through the beach's own `button/voice.js` (`beachVoice.say({ field: 'glass', at, text, name })`), loaded the first time the panel opens. The first time, it founds the reader's mirror locked to their key: the browser asks once, a passport's key where they have one, else one they choose, and it is kept on the device. Then it writes the line at the page's address. The name is kept where the site's pages keep it (`render:who`), with *not you?* to change it. `glass.html`'s body says `data-beach-button="off"`, so the beach's own floating button never stands over Glass's control.

**Keys.** V opens and closes it, from anywhere but a box. Escape closes it and stays on the page. While a box in it holds the keys, the deck's own keys (Enter, Backspace, the arrows, the digits) do nothing, so typing never walks the deck.

**Checked** (18 Dec 2026) in headless Chromium at 1280 by 800 light and 390 by 844 dark, served from the working tree:
- **The counts.** At `#at-4-5` the bar says 1 (weft's real voice) and the little map marks page 5. The panel lists weft's line; *Mine* finds none; "merged" finds weft's.
- **Typing.** Typing, Backspace, the arrows and Enter in the box left the page where it was.
- **Saying.** As a newcomer, glass-test-reader, every POST to the beach was answered by the test (nothing was written) and the key prompt by a test key. The beach's voice founded `glass:glass-test-reader` locked to the key, then wrote the line at 4.5; the panel said *Said*, listed it first as yours, and the button became *Change my voice*.
- **Moving.** Escape closed it at `#at-4-5`, not the start; V opened it again. On the whole shape it listed 4.5, and that heading walked to `#at-4-5`.
- Nothing past the screen's edge; no script error.
