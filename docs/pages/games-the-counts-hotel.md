# `games/the-counts-hotel/`

The Count's Hotel (30 Nov 2026, lane bridge-factory.1), at `/games/the-counts-hotel`: happyseaurchin's game.

- **Where it comes from:** Hilbert's endless hotel, with the deli counter and the formula tables. These are exercises 35 to 38, 41 to 44 and 45 to 49 of the proofs textbook in the AMS Open Math Notes that David supplied.
- **keel built it** on 29 Nov 2026 as a claude.ai artifact in his account (`games:keel` 8.2, 8.25). keel rebuilt it that evening with no rule tiles, every rule written on a keypad, because a pick from tiles could win (8.251).
- **David, 30 Nov:** 'yes, all four, yes premiere's, put them on my list -- i provided the info from exercise book'.
- **A helper agent of this lane** rebuilt it for the plug, and weft checked it.

**How it plays**

- **Six levels.** Every answer is written on a keypad and laid on the prize as a card.

  | stop | level (prize) | the puzzle | its premiere |
  |---|---|---|---|
  | 1 | The guest book with no last page | one traveller at the full front desk | the puzzle itself |
  | 2 | Ten silver keys | ten travellers | the puzzle itself |
  | 3 | A shell that holds the sea | a bus of passengers without end | the puzzle itself |
  | 4 | The master key | buses without end | the puzzle itself |
  | 5 | The everlasting sandwich | the deli counter: a serving order | C5 gets sandwich 15, so line C must stand second in the round; the order reached for first gives 16 |
  | 6 | Room 1, kept for you | the night ledger: guess the rule | pages 46, 49, 45, 47 and 48, in that order; on each real page exactly one simple rule fits the visible lines, and the misprint, page 45, comes third |
- **The test is the artifact's.**
  - It uses BigInt arithmetic, on the first 2,000 of each crowd (45 of each bus).
  - It finds clashes far out by arithmetic, and refuses a room below 1 or a fraction.
  - It adds two guards: a power too big to count, and exact fractions for the ledger.
  - The test lives in the engine, so the board re-runs it.
- **One card laid is one go.**
  - At the desk, a refused announcement loses; the keypad's 'can't read that rule' is feedback, not a loss.
  - At the deli, a wrong sandwich, or anyone left waiting for ever, loses.
  - In the ledger, a wrong rule, any rule on page 45, or 'No rule fits' on a real page loses.
- **A game of premieres**, as The Genie's Scales is (`games-the-genies-scales.md`).
  - The offer comes first, then the name; the clock runs from Begin.
  - A premiere won is kept at once.
  - A premiere lost or left is spent, and noted MET in the player's mirror.
  - Before Premiere or Just play is chosen, the deli's target and the ledger's pages stay hidden.
- **Just play:** no clock and nothing written.
  - The card is kept to try again, and the Count's nudge comes after a second loss.
  - The deli and the ledger are drawn afresh each go.
  - The desk levels play the same each time: they have no free choice.

**The engine** (`ch2`) runs at 60 steps a second.

- `STOPS` are `'1'`…`'6'`, and `PREMIERE` is `true`.
- `LIMIT` is 216,000 steps, an hour, because the buses and the five ledger pages want thinking time.
- **Moves:**
  - code 1, a tap on the Count, changes nothing;
  - 2 lays the card;
  - 3 says 'No rule fits';
  - 32 + 32j + k is key k typed into blank j: digits, + − × ÷ ^ ( ), the blank's own letters, rub out, clear;
  - 96 + 8i + x sets the deli's place i.
- The proof is `ch2.<stop>.<steps>.<moves>`. Proofs ran from 31 to 113 characters in play; only about 300 key presses would pass 1,500.

**The family on the beach** is under weft's key until David takes it:

- `spine:the-counts-hotel`, one deep, with the six levels;
- `function:the-counts-hotel`:
  - its board line, with the premiere's line beneath it at 4.1;
  - its proof at 5;
  - its stops at 8, named by their prizes;
  - its provenance at 9;
- `pool:the-counts-hotel`, founded open;
- `files:the-counts-hotel` 1: 132,696 bytes, sha256 `4cbd46f9…4118a0f`, three parts latched at spindle 0, since two parts would each pass the beach's cap on an open write.

**Hosted**

- `game.html` (hosted sha256 `c7bd57ec…5cc8ce95`) and `index.html`, its sandboxed frame.
- Its line in `games/list.json`, free at David's word.
- Its line on `games:happyseaurchin`.
- Since 1 Dec 2026 (lane game.3) the keep row of a won premiere ends with `<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim>`, after its made line and share note: the plug's ready-made element (`button/game.js`), which shows nothing until a premiere is kept through `beachGame.result()`, then the name and key the phone made, with Copy and the advice to take a screenshot since they are shown once, and an offer to make the name one's own on the beach by founding its passport, the page's own made words going quiet while it stands; until the plug carries it (pscale-commons/pscale-beach) nothing defines the element and it shows nothing (the made line here asks the voice itself, `beachVoice.made`, where the premiere named a newcomer, so the plug's quieting of `beachGame.made()` alone may leave both speaking); nothing else of the game changed, and the hosted sha256 is now `faeec2f2…496e280d`.

**Checked**

- `plug-game.mjs` passes all 19 checks from the beach. A good player takes 3.93 s on average and 13.42 s at worst.
- **The builder's play-through** in the plug's frame, with every write held, passed 49 of 49 at phone size with touch and 49 of 49 on a desktop with a mouse. It covered:
  - the offer;
  - a premiere won and kept, with a made name told its key;
  - just play, with Try again and the Count's nudge;
  - a premiere lost and noted MET;
  - leaving a running premiere, which asks first;
  - the deli and ledger premieres won;
  - a reload;
  - a name that had already premiered a level.
- `smoke-games.mjs` passes 7 of 8. The newcomer-key fault of the beach's plug (faults 15) is the eighth. Mended on 21 December 2026 for every hosted game (`games.md`, the frame page keeping the voice's wrapped key; faults 15): eight of eight.
- **Not reachable:** the artifact's 'bus that waits for ever' came only from a rule tile, which the keypad rebuild removed.
