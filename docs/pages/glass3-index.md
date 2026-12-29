# `glass3/index.html`

Glass 3 (19 Dec 2026, lane glass.1), at `/glass3`: Glass 2 played from its nine components, at David's word. He named it that afternoon ('let's call this glass 3'), turned from a plain reader to components ('cards, which are what I'm calling components … components are compiled from bits of a proposal, or … bespoke slide decks, and navigating between things … you have to revise this notion of there is no such thing as a component … a visual animated, maybe text version, and that's what the left and right is'), and said 'Yes' to the first test: take Glass 2 apart into a player and nine components listed on the beach, unlisted, looking exactly like Glass 2. It is in no go menu, gallery, map or sitemap, and says `noindex`; it is on assorted pages (`/pages`) since 29 Dec 2026, at David's word, by the `assorted-pages` line in its head; `/glass` (`glass.md`) stays the deck's own page.

**A component** is one slide: one idea told three ways at three depths, Glass 2's own keypad of nine pages (its `PG`):

| | Story | The idea | Structure |
|---|---|---|---|
| **Meta** | 1 the story in brief | 2 the point, its objective and intention | 3 the structure in brief |
| **Line** | 4 the story as drawn panels | 5 the line, animated | 6 the blocks, as trees |
| **Detail** | 7 the story in full | 8 the explanation, a sceptic answered | 9 the raw blocks |

Left and right move between the three tellings, up and down between meta and detail, and the green button walks the 5s from slide to slide.

**Where its parts are.**
- **The deck's list:** the family's law at 4, `function:<deck>` (`?deck=<name>`, `glass` when none is given): one entry a component, in order, `component:<name> — <title>`, with the stratum its slide stands at as a word at `.1` and a height at `.2` (the whole shape's ring, Glass 2's `LV` and `LY`). For this deck, `function:glass` 4.
- **Each component's words:** the block `component:<name>`, under weft's key, in the grammar above: `_` the title — the line; 1 the story in brief; 2 the point, with 2.1 the objective, 2.2 the intention and 2.3 what it holds back; 3 the structure in brief, with 3.1 the legend's label where it has one; 4 the panels' captions, 4.1 to 4.3; 5 what the main line shows; 6 the blocks its structure side shows, each named at 6.n with the block itself at 6.n.1; 7 the story in full, 7.1 to 7.3; 8 the explanation, with 8.1 the sceptic's question and 8.2 the answer; 9 who made it and where its drawing is.
- **Each component's drawing:** `glass3/c/<name>.js` (`glass3-c.md`): its sketch, its three panels, how its structure side lays out its blocks, and its legend's colours.
- **The kit lent to the drawings:** `window.glass3.kit`, the frame's own `cl`, `sg`, `ez`, `lp`, `hs`, `R` and the palette `C`.

**The page.** Glass 2's file with its deck taken out: the example blocks, the slides' words, `ABOUT`, `FULL`, the panels, the sketches and their helpers are gone, and `S`, `ABOUT`, `FULL`, `PAN`, `SK`, `LV` and `LY` start empty. A loader, marked in the script, reads the law, then every component's block and file at once, and fills them in the deck's order. The rest is Glass 2's code unchanged, with three small turns: the list's body is filled once the deck has come (`fillList`), the boot waits for it (the start screen's buttons dimmed meanwhile, `g3wait`), and the voices' hook names the deck's family (`family:DECK`). It reads only what the law names: a component's name must be `[a-z0-9-]`, its file is always `/glass3/c/<name>.js` and never a link taken from a block, and a block's keys other than `_` and 1 to 9 are dropped. If the deck does not come, the start screen says so in red (`#g3fail`). The start screen has one line more than Glass 2's, under *Beside it*: what Glass 3 is, with Glass 2 linked.

**Still in the frame, not yet from blocks:** the start screen (Glass 2's title, how-to and *Beside it*), the whole shape's line and 'Nine slides', the cast (David, you, Ana and Ben, `CAST`), and the words drawn inside the pictures (in each component's file). They come out when a second deck needs them to.

**The voices** are Glass 2's: the hook names the family `glass`, so `/glass-voices.js` (`glass-voices-js.md`) reads and writes `glass:<handle>` at the same addresses, and a voice said on either page shows on both.

**Weight.** 66,117 bytes for the page against Glass 2's 113,663, then nine files of 2.7 to 5.8 KB and nine blocks of 2.6 to 3.8 KB, read at once after the law. In a phone-sized check, page 4.5 was ready in 0.83 seconds against Glass 2's 0.54.

**Made and checked.** `scripts/glass3-take-apart.mjs` writes the files and the page from `glass.html`, and the words and the law's list to a folder, for a session holding weft's key to write to the beach; `scripts/check-glass3.mjs` compares Glass 3 with Glass 2 (`scripts.md`). Checked (19 Dec 2026): the deck each page holds is the same, 49,479 characters of it (every word, every block shown, every panel and sketch by its source, the strata); every one of the 81 pages and the whole shape is the same as Glass 2's pixel for pixel at 1280 by 800 light and dark and 390 by 844 dark, and one page in four at 390 by 844 light, first with the words standing in and then read from the beach; the voices' count is 1 at 4.5 on both; no script errors. The nine blocks and the law's list were read back from the beach and matched what was meant exactly.

**When Glass 2 changes**, after `glass.md`'s steps: run the take-apart script, write each `component:<name>` and `function:glass` 4 from its folder, and run the check, first with `--stand-in <folder>` and then without.
