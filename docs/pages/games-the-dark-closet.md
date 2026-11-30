# `games/the-dark-closet/`

The Dark Closet (30 Nov 2026, lane bridge-factory.1), at `/games/the-dark-closet`: happyseaurchin's game.

- **Where it comes from:** the hats in a dark closet, exercise 34 of the proofs textbook in the AMS Open Math Notes that David supplied, with the muddy children as its deep end.
- **keel built it** on 29 Nov 2026 as a claude.ai artifact in his account (`games:keel` 8.1, 8.15). It held David, because it has a solution to work out (8.99).
- **David, 30 Nov:** 'yes, all four, yes premiere's, put them on my list -- i provided the info from exercise book'.
- **A helper agent of this lane** rebuilt it for the plug, and weft checked it.

**How it plays**

- **The scene:** logicians in a cloakroom of the House of Wisdom took caps from a dark closet, maroon or grey. Each sees every cap but his own. In turn, each says his colour if he knows it, or that he cannot tell. At your turn you lay your cap on the prize and say its colour, or that you cannot tell.
- **Five closets.** In each premiere the deals are fixed, and the answers differ:

  | stop | closet (prize) | the premiere's run | answers | a guesser wins |
  |---|---|---|---|---|
  | 1 | A brass astrolabe | blind among three: both cannot tell · Hunayn cannot tell, Thabit maroon · Hunayn maroon, Thabit grey | maroon, grey, grey | 1 in 27 (1 in 8 never saying can't tell) |
  | 2 | The Book of Balancing | three of you: three deals | can't tell, grey, maroon | 1 in 27 |
  | 3 | The Book of Ingenious Devices | four of you: three deals | grey, maroon, can't tell | 1 in 27 |
  | 4 | Al-Kindi's book of hidden writing | five of you: three deals | maroon, grey, can't tell | 1 in 27 |
  | 5 | The lamp of the House of Wisdom | the rounds (the muddy children), all four maroon | can't tell ×3, then maroon | 1 in 81 |
- **A game of premieres**, as The Genie's Scales is (`games-the-genies-scales.md`).
  - The offer comes first, then the name.
  - The clock runs from Begin to the last answer.
  - A premiere won is kept at once.
  - A wrong answer, or leaving, spends it, and it is noted MET in the player's mirror.
  - Before Premiere or Just play is chosen, the closet stays dark, so nobody sees the premiere's caps off the clock.
- **Why three deals.** The artifact's closets asked for one answer from three, so a guess would win a premiere a third of the time. A guess is fast, so guessers would top a timed board. The run of three, all right, makes a guess win 1 time in 27.
- **Just play:** one fresh deal a go from the artifact's own pool, with keel's mix of deals you can and cannot read (50%, 34%, 34%). There is no clock and nothing written. Closet 1's two newer deals are in its premiere run only; its just play keeps the book's deals.
- **Kept from the artifact:** the cloakroom, the logicians, the words, the prizes, and the explanation of each answer, which replays the round with your cap flipped. For a run, each deal's explanation is shown.

**The engine** (`dc3`) runs at 60 steps a second.

- `STOPS` are `'1'`…`'5'`, `PREMIERE` is `true`, and `LIMIT` is 108,000 steps.
- **It reasons over possible worlds as the artifact did.** It was checked against the artifact on every world, deal and answer of all 161 deals.
- **The logicians speak in turn, at a pace counted in steps,** so an answer counts only at your turn.
- **Moves:**
  - code 1, a tap on the keeper, changes nothing;
  - codes 3 and 4 lay your cap as maroon or grey;
  - code 5 says 'I can't tell';
  - code 16 plus the stop is Listen. It carries its closet, so a run re-runs only where it was kept: closets 1 and 4 would otherwise cross.
- The proof is `dc3.<stop>.<steps>.<moves>`.

**The family on the beach** is under weft's key until David takes it:

- `spine:the-dark-closet`, one deep, with the five closets;
- `function:the-dark-closet`:
  - its board line, with the premiere's line beneath it at 4.1;
  - its proof at 5;
  - its stops at 8, named by their prizes;
  - its provenance at 9;
- `pool:the-dark-closet`, founded open;
- `files:the-dark-closet` 1: 95,704 bytes, sha256 `7bdef197…9c18c9ff967`, two parts latched at spindle 0.

**Hosted**

- `game.html` (hosted sha256 `fe168897…aa225fcf`) and `index.html`, its sandboxed frame.
- Its line in `games/list.json`, free at David's word.
- Its line on `games:happyseaurchin`.

**Checked**

- `plug-game.mjs` passes all 19 checks from the beach. A good player takes 12.73 s on average and 16.07 s at worst.
- **The builder's play-through** in the plug's frame, with every write held, passed 40 of 40 at phone size with touch and 40 of 40 on a desktop with a mouse. It covered:
  - the offer;
  - a premiere run of three won and kept, with a made name told its key;
  - just play;
  - a premiere lost and noted MET;
  - leaving a running premiere, which asks first;
  - the rounds;
  - a reload;
  - a name that had already premiered a closet;
  - the beach cut off.
- `smoke-games.mjs` passes 7 of 8. The newcomer-key fault of the beach's plug (faults 15) is the eighth.
