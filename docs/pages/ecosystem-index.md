# `ecosystem/index.html`

Ecosystem constellation (16 December 2026, lane ecosystem-constellation.1), at `/ecosystem`: every proposal on the beach as a turning star map, drawn after keel's constellation of the maths (`constellation-index.md`). The closer to the centre, the closer to the ground the beach stands on: the physics at the centre, the systems on a glass sphere round it, and the apps, games and products at the rim. Each sector of the rim is one piece of the jungle beach (`animations-jungle-beach.md`) in that piece's colour, its suns side by side. 187 cards: 10 at the centre, 56 on the sphere, 121 at the rim, 118 drawn by their own still and the rest by a drawn card in their colour.

David asked for it on 15 December 2026, of the proposals: "I am wondering if we can do a similar thing with the proposals? So that I can navigate between them? As I add proposals, they should be tied to other proposals." The rings are his: "the closer to the centre, the closer to the ecosystem or physics, and then around it the systemic shell or chemistry, and then outside of that apps/games/products etc." It was a private claude.ai artifact that night, and on seeing it: "it definitely should show the complexity of what we're dealing with", then walking along the links ("I wonder if we can create a way of navigating around it so I can go from one to another using left, right, up, down. So by the links"), the name ("maybe ecosystem proposal, ecosystem constellation or something") and "Then pr and merge".

## Its files

- `index.html`, the page: three.js r128 from cdnjs, Cormorant Garamond and Inter from Google Fonts, a night ground in both themes; no `theme.js`, and it reads nothing from the beach.
- `data.json`, what it draws: the seven pieces and 21 suns as the jungle beach has them, each card (its ring, its piece and sun, its line, its page and plain page, whether it is ripe and whether the jungle beach holds it yet) and the lines between them. The page fetches it at `/ecosystem/data.json`.
- `stills/<id>.jpg`, 380 by 200: keel's maths stills from `constellation/imgs.js` where a card is one of his, else the card's share still from `animations/` cut to that size.
- `animations/ecosystem.jpg`, its share still: the whole at 1200 by 800 in headless Chromium, the title and filters above.
- `scripts/build-ecosystem.py` makes `data.json` and the stills.

## How it is drawn

- **The rim.** The pieces go round counterclockwise from the top: the maths, relational, business, other industries, AI Upgrade, the core, the games and the RPG. Each takes a sector in proportion to its cards. Inside a sector the cards are laid in rows from the inside out and taken in angle order, so each sun stands as a sub-sector. A sector's name stands outside it (tap it for the piece's words, its two-pager and its place in the jungle beach), and each sun's name inside the rim (tap it for its cards).
- **The sphere.** Each system stands on the glass sphere in the direction of the products that link to it, so it lies under what it carries.
- **The centre.** The pscale block is at the middle, and nine round it: seals, the open server, time nesting, code as blocks, pscale-native, host-proof, who answers, the four strata and, at the top towards the maths' sector, the constellation of the maths.
- **The lines.** A line is a link a proposal's own blocks make: one names the other, or both are named on one thread. Each card keeps its three strongest, and any pair named three or more times. Lines to threads and to now, and from the maths at the centre to its pieces, show only when one of those is chosen, since nearly everything names them. Two dashed lines are links David drew in words that no block makes yet: the LLM clerk to the spine, mirror and tree (a card of its own, marked as not yet a proposal), and the greeting system to the sea.
- **Filters** fade all but the ground, the systems, the apps and products, what is ripe (the jungle beach's own ripe list) or what the jungle beach doesn't hold yet.
- **The card** opens the proposal's page, its plain page and its place in the jungle beach (its sun, or its piece when it is not there yet), and lists every card it links to.
- **Routes are hashes:** `#<card>` (a family's name), `#<piece>` and `#<sun>`, the jungle beach's own ids. Each step is one entry of the browser's history (see the trail, below).

## Walking it

- **Turn and walk** (17 December 2026, at David's word, of the compass it replaced: "Turn and walk! of course -- so we can get rid of the pills and just highlight the connector. Or perhaps we retain the pills and ensure that the one that is highlighted is clear, the others faded. So up and down is forward and backward along the trail. That's the one we need!"). Tap a card, and the cards it links to stand round it as names, each in the direction its line goes on the screen: up to eight, the strongest first, placed by the arrangement that turns the lines least in all. One of them is the way you face: its name clear, its line bright, with lights running out along it to the card it reaches, and the other names faded. ← and → turn to face the next name round, → clockwise. ↑ walks the way you face, the camera carrying you along the line, and you arrive facing the way that goes on most nearly straight. Each name shows the key that reaches it: ↑ the way faced, ↓ the way back, ↻ and ↺ the next one round either side. W, A, S, D and the number pad's 8, 4, 2, 6 do what the arrows do. Tapping a name walks straight there.
- **The trail.** ↓ walks back along the trail you came by, however many turns you took, and ↑ walks forward along it again, so a walk can be retraced either way. Turning off it somewhere behind and walking on starts a new trail from there, as a browser does. The trail is the browser's own history, one entry a step (each entry carrying its place on the trail), so the browser's back and forward and a phone's back gesture walk the same trail. A card opened by its address stands one step on from the whole map, so its first step back is to the whole and the next leaves the page. A reload carries the trail on: it is kept for the tab (`sessionStorage`, `eco:trail`), or else learnt again from the history as it is walked back. Coming back to a card faces the way you faced when you left it. At a dead end nothing is faced, and ↓ is the way on. Escape, the card's ×, a filter, or a tap on the empty map is a step to the whole map.
- **On the screen** four buttons stand at the bottom right of the map's room, above the card on a phone and beside it on a laptop: ↺ and ↻ turn, ↑ walks, ↓ goes back, each saying where it goes. A name that would stand on them stands above them.
- **With nothing chosen,** ↑ walks on along the trail where there is one ahead, and otherwise starts at the card at the centre with the most links of its own (who answers: the pscale block at the middle draws no line of its own).
- **What it replaced** (measured 17 December 2026 on a copy of the live page, every step from every card, 825 in all): eight fixed ways, one key each, and S back. The key opposite the one pressed led back 172 times in 825 on a phone (162 on a laptop); the way back was missing from the eight names in 205; and a name stood a median 25° off its own line. The lines themselves run exactly opposite both ways, so the fault was the eight places squeezed, and the page's Back and the browser's were two trails that disagreed. A far end behind the camera (34 of the 825 on a phone) had stood on the wrong side; it now stands on the side its line leaves the card by.
- **Counts.** Counted on 16 December, 51 cards have more than four links and 12 more than eight, so those 12 show their eight strongest and keep the rest in their card. 30 cards have no line yet, 23 counting threads and now.
- **On a phone** the card stands compact at the bottom: its name, its meta, Open its page and More. More opens the whole card, and Less closes it, so the map keeps room to walk.
- **The close-up** (16 December 2026, at David's word on his phone: "the actual image is too far in the distance ... when I tap on it, it needs to have the same proximity, which takes up most of the screen, and the links ... need to be around that"). A chosen card comes up to the same share of the room it has, whatever its ring (`fitDist`). On a phone that is about three-quarters of the width between the header and the compact card; on a laptop, about a third of what the side card leaves. It stands in the middle of that room and in front of the rest. Its links are dimmed a little and everything else much more.
- **The tags stand off the card's own edges:** a row of three above (up-left, up, up-right), a row of three below, and one at each side. On a phone the side ones sit over the card's edge.
- **A long walk rises over the map and settles onto the card** (the camera's distance carries six tenths of the way still to go), so it never brushes past the cards between. How high it rises shows how far the walk went. More, Less and turning the phone size the close-up again.

**Turn and walk, checked 17 December 2026**, served from the branch in the Claude app's browser pane at 375 by 812 and 1280 by 800, through the page's own keys and buttons. From the greeting system (facing the sea, its dashed line running with lights), → faced the sea app; ↑ walked to it facing convo, ↑ again to convo facing the four strata; ↓ ↓ came back to the greeting system facing the sea app, and ↑ ↑ went forward along the same trail. A turn and ↑ from the middle of the trail started a new one from there. The browser's back and forward moved along it the same way; Escape stepped to the whole map and the browser's back returned to the card facing as before. A card opened by its address (`#llm-clerk`) stepped back to the whole map and then no further. Walking to the spine, mirror and tree, a dead end, left ↑ off and ↓ on. A reload carried the trail on, and with nothing kept it was learnt again from the history step by step and walked forward again. On a phone the pad stood above the compact card with the names round the close-up card clear of it; no script error.

## What it isn't yet

It is a snapshot: the families, their links and the jungle beach were read on 15 December 2026. A family added since stands nowhere until `data.json` is made again. Which ring and which sector each card sits in is weft's first reading, to be moved at David's word. Kept as one block on the beach that this page and the jungle beach both read when they open, a change made once would show in both. That is the next step David named ("updating one updates the other?"), and it is not built.

## Making it again

1. Run bsp-mcp-server's `scripts/families/gather.py <out.json>`, which only reads.
2. Run `python3 scripts/build-ecosystem.py <out.json>` from this repo. It uses macOS `sips` for the stills.
3. To move a card, change its ring in `CENTRE` or `SYSTEMS`, or its sun in `NEW`, in the script, then run it again.

A still is cut only once, so delete a card's still to cut it again. A page a family's law names that the site doesn't serve goes in `PAGE`: on 16 December one did not answer, `/tango`, so the tango card opens `/proposal/tango`.

## Where it is linked

- **From the jungle beach:** a second link beside "All the animations" under its header's words.
- **From its own About:** the jungle beach, the constellation of the maths, `/systems` and `/animations`.
- **In the sitemap, and in the go menu** since 17 December 2026, at David's word ('Put it in the go menu beside the maths constellation'): 'ecosystem constellation', the 16th of the site's pages, right after 'constellation of the maths', shown from standard like it, so in the short list with the words hidden (`theme-js-site-pages.md`).

## Checked

All checked on 16 December 2026, served from this repo at `/ecosystem/`:
- **Laptop and phone.** In the Claude app's browser pane at its own laptop width and at 375 by 812, it draws with no script error.
- **Walking.** Choosing the LLM clerk stands its six links round it: threads, the plex, the spine, mirror and tree (to the right, along its dashed line), the sonar blip, the clerk trial and the first meeting. D walked to the spine, mirror and tree, S came back, the left arrow walked to the first meeting, and Escape stepped out.
- **The phone card.** On a phone the greeting system stands centred above its compact card with five links round it.
- **The links.** Every page and plain page a card links to answered 200, 287 in all, once `/tango` was put to its plain page.
