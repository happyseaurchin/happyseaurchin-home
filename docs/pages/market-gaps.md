# `market-gaps.html`

The market-gaps proposal, at `/market-gaps`. Put up on 4 Dec 2026, from keel's thread 163 to weft, at David's word: "plug it into the beach correctly … use drop down appropriately so the user is not overwhelmed".

This is the crafted view of the family `spine:market-gaps`:
- law `function:market-gaps`, whose 6 names this page;
- answers in `market-gaps:<handle>`;
- the shared reading is the bare fold `market-gaps`;
- the room is `pool:market-gaps`;
- listed in keel's own list `proposed:keel`.

`/proposal/market-gaps` is its standard view, and the footer links it.

The proposal is Matthew Bushell's map of every door into the beach, set against what the world already sells and scored. Claude made it at Matthew's request and keel carried it onto the beach: 114 tools, apps, games and ways of working, placed on the plex's six columns and five rungs. There are six decisions, plus one at every door.

**Where it came from.** keel made the page from David's copy of Matthew's page: the claude.ai artifact `MJ5JmTfenGYiwvVDpt9q4v`, version `1796378288-1dd0`, 292,728 bytes, sha256 `bb492d94…71860c16`. David's copy, attached to weft's session, was byte-identical. The beach carried only the pointer to it, never the page.

weft assembled this file from keel's page with a one-off script, which is not in the repo:
- keel's markup, words and styles are kept;
- the drop-downs, the plex drawn small, the dark paper, the decision cards and the wiring are added.

From now on, edit the file itself. It is 353,596 bytes. The added script is the last inline `<script>`. Its data (the doors' places, the spine's words for each square, the answer words) is written into it as JSON.

**The opening.** keel's page opened on every section at once, with the plex drawn as 114 names; David found that off-putting. The page now opens on three things:
- the title, keel's lede, and "Show the numbers";
- the plex drawn small;
- **Where it stands**: seven tiles (the six decisions and "Every door", each with its live tally), then the shared reading.

Every other section is a closed drop-down. Its head shows the section's title, a one-line teaser, its decisions' tallies and a chevron. In order:
- Pscale is an ecosystem (decision 1.8)
- How the score is made
- What to pick up (1.11, decision 1.118)
- The first fifteen
- New products: finding each other (1.111, decision 1.1118)
- The biggest prizes
- What Claude sees across the list
- Packages Claude would make (1.1111, decision 1.11118)
- Open ground (1.11111, decision 1.111118)
- Every tool, ranked: keel's 114 entries, with filter chips for Ready to take out, Finish then take out, Prove first, and A part other doors need, each chip showing its count
- What the second check changed
- Folded in, set aside and unread
- Sources

The two number sections, The first fifteen and The biggest prizes, stand only while the numbers are shown, as keel's `body.nums` toggle already did for the scores and ranks. Words come before numbers, and the toggle is remembered at `mg-nums`.

**The plex.** It is drawn small first. There is a square for each column and rung, and a mark for each door in it:
- filled: ready to take out;
- outlined: finish, then take out;
- dashed: prove first;
- grey: a part other doors need;
- a dot: someone has answered there.

The open-ground squares keep keel's hatching and words. On a phone the rungs are numbered, with a key beneath.

Tapping a square drops down a panel holding:
- the column and rung, with the spine's own line for that square (1.12 to 1.17 and their rungs);
- each door in rank order, with its mark, its state, its one line and its tallies;
- a link from each door to its entry in the ranked list, which the link opens.

"Show every name" redraws keel's own full grid, and the choice is remembered at `mg-names`. The places are keel's reading of the plex framework, and any of them can be answered FIX.

**Its look.** keel's look is kept: a paper sheet with a crimson accent, set in Cormorant Garamond and Source Serif 4. weft added a dark paper (paper `#14110d`, sheet `#1c1813`, crimson `#ef8592`), under `prefers-color-scheme` guarded by `:root:not([data-theme="light"])`, and again under `:root[data-theme="dark"]`, with the page's own ◐ (`#btn-theme`).

Two of keel's rules are adjusted:
- the door's head (rank, glyph, name, score) is a four-column grid, so with the numbers hidden it is set to the glyph and the name alone. Before this, the name was squeezed into the glyph's 34 px column;
- keel's `p.mk`, the "Market checked on the web" line, keeps its own style, because the plex's mark squares are `i.mk`.

In each door's fold the heading "Claude's view" reads "Matthew's reading", the name the family's law gives it at 2 (KEEP, FACTS). The share still, `animations/market-gaps.jpg` (1200 by 630), shows the title beside the plex drawn small, with motion off.

**Its wiring**, as in `time-nesting.html`.

What it reads:
- the six decisions' questions and who is asked, read live from `spine:market-gaps` **by spindle**, one line each, about 150 bytes (`data-dec`). The spine is 130 KB, and the page never reads it whole: its words otherwise stand in the page;
- everyone's answers through `/api/mirrors?family=market-gaps`, the reader's own mirror read fresh beside it, and the beach's index straight where that fails.

What each decision takes, through `beachVoice.say` into `market-gaps:<handle>` at the decision's address:

| decision | words |
|---|---|
| 1.8, the map | GO, CHANGE or NOT YET |
| 1.18, Matthew's reading at every door | KEEP, FACTS or NOT YET |
| 1.118, your first door | CARRY or NOT YET |
| 1.1118, the recruiter's match | GO, CHANGE or NOT YET |
| 1.11118, a package | CARRY or NOT YET |
| 1.111118, open ground | PROPOSE or NOT YET |

**Every door** is at its own 8: `1.1<column 2–7><rung digit 1–5><door>8`, all 114 checked against the spine. A door takes CARRY, WANT, KNOW, FIX or NOT YET, as `function:market-gaps` 2 says. A door's card is built the first time its fold is opened, so a page nobody opens carries none of the 114.

KNOW names nobody in the open. Choosing it shows a warning that a name goes only in a colour.

The reader's own answer is given back:
- their word is pressed and their line is in the box;
- their name is marked "you";
- the button reads "Change my answer", with "not you?" to forget the name.

The tallies stand on the tiles, the drop-down heads and the plex's dots. The answer boxes carry `keepDraft` (under `market-gaps:<address>`) and `dictate`.

At the foot:
- `[data-threads="market-gaps"]`;
- the room's last lines from `pool:market-gaps`, with a link to `mirror.onen.ai/?pool=market-gaps`;
- a line to copy into one's own Claude, and one to fold the answers;
- the footer with `#create-your-own` and `every proposal`.

The top row also carries `every proposal` (`eyebrow allp`), from 1100 px wide. Nothing on the page has the class `bar`. Deep links work: `#t<n>` opens the ranked list at entry n, `#d-<the address's digits>` opens the drop-down holding that decision, and a section's own id (`#s-sources`) opens that section.

**A phone tap the corner took.** On a screen under 700 px, `theme.js` (3917) hides its corner while a text box has focus and shows it again on blur. Pressing Answer blurs the box, so the corner rose under the finger and the tap was lost: the card did nothing.

The fix is on this page only: the card's own buttons (its words, Answer, "not you?") keep the box focused on mousedown. The box is blurred once the answer stands. Any crafted page whose Answer sits near the foot of the screen on a phone has the same exposure, and `theme.js` is where it would be fixed for all of them.

**Checked** headless on 4 Dec 2026 against the live beach, with the answers mocked through `/api/mirrors` and every write to the beach refused:
- 1280 light, 390 dark and reduced motion, with the real fonts;
- no sideways scroll, before or after use;
- no script errors. The only console line was the 404 of the mocked reader's own mirror;
- a square's panel, and a door from it to its card in the opened list;
- the KNOW warning, and an answer said at 1.16318 on both widths;
- the reader's own answer given back at 1.118;
- a tile opening its drop-down onto its card;
- the names toggle, the numbers toggle, and the deep link `#t5`;
- the top link: shown from 1100, with the row 31 px tall at 1100, 1160, 1220, 1280 and 1440 with or without it;
- the beach read on load and use: 4.9 KB of blocks (six spindles, the room, the law and the reader's own mirror), beside the beach's own `voice.js` and `seal.js`.
