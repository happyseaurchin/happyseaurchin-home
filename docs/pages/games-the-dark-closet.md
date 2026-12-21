# `games/the-dark-closet/`

The Dark Closet (30 Nov 2026, lane bridge-factory.1), at `/games/the-dark-closet`: happyseaurchin's game.

- **Where it comes from:** the hats in a dark closet, exercise 34 of the proofs textbook in the AMS Open Math Notes that David supplied, with the muddy children as its deep end.
- **keel built it** on 29 Nov 2026 as a claude.ai artifact in his account (`games:keel` 8.1, 8.15). It held David, because it has a solution to work out (8.99).
- **David, 30 Nov:** 'yes, all four, yes premiere's, put them on my list -- i provided the info from exercise book'.
- **A helper agent of this lane** rebuilt it for the plug, and weft checked it.
- **David, at midday the same day**, after he played it: 'right now I can see in the dark closet which is cognitive dissonance … we need to clarify. BUT NOT COMPLICATE … Try both and then I will see if both stay or just the thought-bubbles or the animation stay'. The same helper drew the closet dark and added the two aids below. These are page changes only.

**How it plays**

- **The scene:** logicians in a cloakroom of the House of Wisdom took caps from a dark closet, maroon or grey. Each sees every cap but his own. In turn, each says his colour if he knows it, or that he cannot tell. At your turn you lay your cap on the prize and say its colour, or that you cannot tell.
- **The closet is dark.** It is drawn black inside, with no cap in it. What it held comes only from the keeper's words; on the rounds, he says only that at least one cap is maroon. Eyes are open on those who see, and shut on the blind seat.
- **Two aids, each optional.** David will keep one, both or neither.
  - **Show me** is a quiet link beside Listen in the keeper's bubble.
    - The keeper narrates while each logician walks into the dark closet and comes back wearing his cap. You come back with yours unseen.
    - Then he says who sees what, and ends on 'Now, listen.'
    - A tap skips it, and reduced motion shows the steps without movement.
    - In a premiere it is offered only after Begin, on the clock.
  - **Thoughts:** a tap on your own figure (not your cap, which still answers) opens a cloud over the closet. Each tap brings the next thought, and the cloud clears after the third:
    - the caps the keeper told of;
    - 'I see every cap but my own', or, blind, 'I can only hear what they say';
    - 'each speaks in turn', or, in the rounds, 'we all speak at once'.
  - Each aid is a few self-contained functions of the page (`startStory` … `placeTell`, `think` … `drawThought`). The link and the tap on yourself are their only doors, so either comes out cleanly.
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
  - Before Premiere or Just play is chosen, no one is seated or capped, and Show me is not offered before Begin, so nobody sees the premiere's caps off the clock.
- **Why three deals.** The artifact's closets asked for one answer from three, so a guess would win a premiere a third of the time. A guess is fast, so guessers would top a timed board. The run of three, all right, makes a guess win 1 time in 27.
- **Just play:** one fresh deal a go from the artifact's own pool, with keel's mix of deals you can and cannot read (50%, 34%, 34%). There is no clock and nothing written. Closet 1's two newer deals are in its premiere run only; its just play keeps the book's deals.
- **Kept from the artifact:** the cloakroom, the logicians, the words, the prizes, and the explanation of each answer, which replays the round with your cap flipped. For a run, each deal's explanation is shown.
- **Changed from the artifact:** its open closet showed the caps it held. It is now dark, as above.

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
- `files:the-dark-closet` 1: the first page, 95,704 bytes, sha256 `7bdef197…9c18c9ff967`, kept as it stood;
- `files:the-dark-closet:2` 1: the page as it plays now, 109,924 bytes, sha256 `f7df9b85…3f17fbc`.

Each file block holds its page in two parts and is latched at spindle 0.

**Hosted**

- `game.html` (hosted sha256 `196b3d16…71fb1da42f`) and `index.html`, its sandboxed frame.
- Its line in `games/list.json`, free at David's word.
- Its line on `games:happyseaurchin`.
- Since 1 Dec 2026 (lane game.3) the keep row of a won premiere ends with `<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim>`, after its made line and share note: the plug's ready-made element (`button/game.js`), which shows nothing until a premiere is kept through `beachGame.result()`, then the name and key the phone made, with Copy and the advice to take a screenshot since they are shown once, and an offer to make the name one's own on the beach by founding its passport, the page's own made words going quiet while it stands; until the plug carries it (pscale-commons/pscale-beach) nothing defines the element and it shows nothing (the made line here asks the voice itself, `beachVoice.made`, where the premiere named a newcomer, so the plug's quieting of `beachGame.made()` alone may leave both speaking); nothing else of the game changed, and the hosted sha256 is now `f49230fc…384215c7`.

**Checked**

- `plug-game.mjs` passes all 19 checks from the beach for both pages. A good player takes 12.73 s on average and 16.07 s at worst. The engine is byte for byte the same in both, and the phone's store keeps its key, `dark-closet-2`.
- **The second page's play-through** in the plug's frame, with every write held, passed 55 of 55 at phone size with touch, 55 of 55 on a desktop with a mouse, and 2 of 2 with the beach cut off. Beyond the first page's ground, it covered:
  - no cap seen, and no Show me, before Begin;
  - Show me after Begin, and its skip, on the premiere's clock;
  - Show me run to its end in just play;
  - reduced motion;
  - the thoughts cycled and cleared, with a tap on your cap still asking its colour;
  - the rounds' thoughts.
- **On a short phone** (360×640) the keeper's bubble rises over the title while it is open. The frame's BEACH handle can cover the leftmost speech bubble. At 390×844 nothing overlaps.
- **The first page's play-through** passed 40 of 40 at phone size with touch and 40 of 40 on a desktop with a mouse. It covered:
  - the offer;
  - a premiere run of three won and kept, with a made name told its key;
  - just play;
  - a premiere lost and noted MET;
  - leaving a running premiere, which asks first;
  - the rounds;
  - a reload;
  - a name that had already premiered a closet;
  - the beach cut off.
- `smoke-games.mjs` passes 7 of 8. The newcomer-key fault of the beach's plug (faults 15) is the eighth. Mended on 21 December 2026 for every hosted game (`games.md`, the frame page keeping the voice's wrapped key; faults 15): eight of eight.
