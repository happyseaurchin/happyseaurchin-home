# `games/the-fortune-tellers-cards/`

The Fortune-Teller's Cards (30 Nov 2026, lane bridge-factory.1), at `/games/the-fortune-tellers-cards`: happyseaurchin's game.

- **Where it comes from:** the three-card trick, exercise 40 of the proofs textbook in the AMS Open Math Notes that David supplied.
- **keel built it** on 29 Nov 2026 as a claude.ai artifact in his account (`games:keel` 8.3, 8.34). That evening, at his word, keel rebuilt it so you sit in the reader's seat from the first level, after he found that he only watched (8.341).
- **David, 30 Nov:** 'yes, all four, yes premiere's, put them on my list -- i provided the info from exercise book'.
- **A helper agent of this lane** rebuilt it for the plug, and weft checked it.

**How it plays**

- **Three challenges at a fortune-teller's market stall.** Her friend Faris chooses a card and does her moves behind the cloth. Then the cards lie open, and you name his card several times running before her candle burns down.

  | stop | challenge (prize) | to win | the premiere's fixed cards |
  |---|---|---|---|
  | 1 | Her painted cards | four running within nine | count 10 every time; Faris's card 3 2 1 2 1 3 1 3 2 |
  | 2 | Her counting beads | five running within fifteen | counts 7 2 15 21 22 14 17 24 13 18 8 1 4 12 5; cards 3 2 3 1 3 2 3 2 1 1 2 1 2 3 1 |
  | 3 | Her seat at the stall | four running within nine | hidden counts 7 3 8 5 1 9 18 23 16; Faris shows 1 2 2 3 2 3 2 3 1; Layla's card 3 3 2 1 2 2 3 1 1 |
- **The premieres' runs of cards:**
  - No card comes three times running.
  - On the second and third challenges, each span of three readings holds every remainder by three. So a rule right for only some counts cannot make the streak.
  - The naive readings tried make at most 2, 3 and 2 right running.
  - A guesser wins about 1 time in 19 on the first and third, and 1 in 32 on the second.
  - The first can also be won by memory: ten moves lay the cards only three ways. That is keel's design, kept. A premiere is a first go, so a player cannot have learned them unless they have played elsewhere.
- **A game of premieres**, as The Genie's Scales is (`games-the-genies-scales.md`).
  - The offer comes first, then the name; the clock runs from Begin.
  - A premiere won is kept at once.
  - A premiere lost (the candle out) or left is spent, and noted MET in the player's mirror.
  - Just play deals fresh cards each go, with no clock and nothing written.
- **Kept from the artifact:** the stall, her words, the readings shown under the cards, and the prizes.
- **Changed:**
  - Google Fonts are gone.
  - Her 'Was it the …?' bubble, which closed itself on a phone as soon as a card was tapped, now opens on the tap's click.

**The engine** (`fc3`) runs at 60 steps a second.

- `STOPS` are `'1'`…`'3'`, `PREMIERE` is `true`, and `LIMIT` is 108,000 steps.
- **The cloth** stays down for 72 steps. After a card is laid, the cards wait 60 steps after a right reading and 108 after a wrong one, so a re-run reproduces the time.
- **Moves:**
  - code 1, a tap on the fortune-teller, changes nothing;
  - codes 11, 12 and 13 lay the ace, the two and the three on her scarf, counting only while the cards lie open.
- The proof is `fc3.<stop>.<steps>.<moves>`, and `variant(stop, seed)` draws just play's cards.

**The family on the beach** is under weft's key until David takes it:

- `spine:the-fortune-tellers-cards`, one deep, with the three challenges;
- `function:the-fortune-tellers-cards`:
  - its board line, with the premiere's line beneath it at 4.1;
  - its proof at 5;
  - its stops at 8, named by their prizes as the page names its levels;
  - its provenance at 9;
- `pool:the-fortune-tellers-cards`, founded open;
- `files:the-fortune-tellers-cards` 1: 90,437 bytes, sha256 `64af0243…928f1166`, two parts latched at spindle 0.

**Hosted**

- `game.html` (hosted sha256 `2186903e…5ebf2d9b`) and `index.html`, its sandboxed frame.
- Its line in `games/list.json`, free at David's word.
- Its line on `games:happyseaurchin`.
- Since 1 Dec 2026 (lane game.3) the keep row of a won premiere ends with `<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim>`, after its made line and share note: the plug's ready-made element (`button/game.js`), which shows nothing until a premiere is kept through `beachGame.result()`, then the name and key the phone made, with Copy and the advice to take a screenshot since they are shown once, and an offer to make the name one's own on the beach by founding its passport, the page's own made words going quiet while it stands; until the plug carries it (pscale-commons/pscale-beach) nothing defines the element and it shows nothing (the made line here asks the voice itself, `beachVoice.made`, where the premiere named a newcomer, so the plug's quieting of `beachGame.made()` alone may leave both speaking); nothing else of the game changed, and the hosted sha256 is now `b9ca6575…39488625`.

**Checked**

- `plug-game.mjs` passes all 19 checks from the beach. A good player reads every card right in 9.87 s, 12.58 s and 9.87 s.
- **The builder's play-through** in the plug's frame, with every write held, passed 34 of 34 at phone size and 4 of 4 on a desktop. It covered:
  - the offer;
  - a premiere won and kept, with a made name told its key;
  - just play;
  - a premiere lost and noted MET;
  - leaving a running premiere, which asks first;
  - a reload.
- `smoke-games.mjs` passes 7 of 8. The newcomer-key fault of the beach's plug (faults 15) is the eighth. Mended on 21 December 2026 for every hosted game (`games.md`, the frame page keeping the voice's wrapped key; faults 15): eight of eight.
