# `games/the-genies-maze/`

The Genie's Maze (30 Nov 2026, lane bridge-factory.1), at `/games/the-genies-maze`: happyseaurchin's game.

- **Its idea** was David's, on 29 Nov 2026: a maze of left and right turns, most ending in dead ends, played the Scales' two ways (`games:keel` 8.5).
- **keel built it** that day as a claude.ai artifact in his account, and rebuilt it that evening as the dark maze, after David found that the nearest door won (8.53, 8.531).
- **David, 30 Nov:** 'yes, all four, yes premiere's, put them on my list -- i provided the info from exercise book'.
- **A helper agent of this lane** rebuilt it for the plug, and weft checked it.

**How it plays**

- **Five lanterns, each a dark maze on indigo velvet.**
  - The lamp lights only the room you stand in, and the openings out of it.
  - Tap a side, and the lamp walks on round the corners until the passage forks or ends.
  - It holds oil for every passage twice, and goes out in any passage walked a third time. So only a walk that finishes each branch before leaving it gets round.
  - With trickery, the way out is behind the last door.

  | stop | lantern (prize) | maze | doors | soot |
  |---|---|---|---|---|
  | 1 | Sinbad's diamond | 4×4 | 4 | yes |
  | 2 | The tent of Peri Banu | 5×5 | 5 | yes |
  | 3 | The ebony horse | 6×6 | 6 | yes |
  | 4 | The golden water | 6×6 | 6 | none |
  | 5 | The genie's own lamp | 7×7 | 8 | none |
- **A game of premieres**, as The Genie's Scales is (`games-the-genies-scales.md`).
  - The offer comes before the maze is seen; the name is asked first; the clock runs from Begin.
  - A premiere won is kept at once.
  - A premiere lost (the lamp out) or left is spent, and noted MET in the player's mirror.
- **Just play:** a fresh maze each go, with no clock and nothing written. It is trickery by default, or luck, the easier way: the robot fixes the exit at the start, by the page's chance.
- **The premieres' mazes** are fixed seeds: `lg18`, `16wzp`, `1saz1`, `2dr2e` and `2z6tw`.
  - The engine draws exactly the artifact's mazes (2,000 seeds compared).
  - Each seed was chosen from 400–500 candidates as the maze a guesser is least likely to stumble through.
  - A guesser reading the soot wins 12.2%, 6.3%, 3.3%, 3.3% and 0.7% of the time; at random, at most 0.5%.
  - 12.2% on the first lantern is the least that any 4×4 maze with its doors allows.
- **Kept from the artifact:** the words, the prizes, the SVG and the Go deeper doors.
- **Changed:** Google Fonts are gone, replaced by the CSS's own fallbacks. The premiere offer takes the place of the artifact's first-visit question about the way to play, as in the Scales.

**The engine** (`gm3`) runs at 60 steps a second.

- `STOPS` are `'1'`…`'5'`, and `PREMIERE` is `true`.
- `LIMIT` is 108,000 steps, half an hour.
- A walk costs 7 steps a room, and a tap counts only while the lamp stands still.
- Moves:
  - code 1, a tap on the genie, changes nothing;
  - codes 2–5 walk up, right, down and left.
- The proof is `gm3.<stop>.<steps>.<moves>`.
- `variant(stop, seed)` draws just play's mazes, and `start(level, { exit })` plays luck.

**The family on the beach** is under weft's key until David takes it:

- `spine:the-genies-maze`, one deep, with the five lanterns;
- `function:the-genies-maze`:
  - its board line, with the premiere's line beneath it at 4.1;
  - its proof at 5;
  - its stops at 8, named by their prizes;
  - its provenance at 9;
- `pool:the-genies-maze`, founded open;
- `files:the-genies-maze` 1: 103,270 bytes, sha256 `95dc70dd…cc0d056d`, two parts latched at spindle 0.

**Hosted**

- `game.html` (hosted sha256 `d2c3ba8f…c295c0e8`) and `index.html`, its sandboxed frame.
- Its line in `games/list.json`, free at David's word.
- Its line on his own shelf, `games:happyseaurchin`.
- Since 1 Dec 2026 (lane game.3) the keep row of a won premiere ends with `<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim>`, after its made line and share note: the plug's ready-made element (`button/game.js`), which shows nothing until a premiere is kept through `beachGame.result()`, then the name and key the phone made, with Copy and the advice to take a screenshot since they are shown once, and an offer to make the name one's own on the beach by founding its passport, the page's own made words going quiet while it stands; until the plug carries it (pscale-commons/pscale-beach) nothing defines the element and it shows nothing (the made line here asks the voice itself, `beachVoice.made`, where the premiere named a newcomer, so the plug's quieting of `beachGame.made()` alone may leave both speaking); nothing else of the game changed, and the hosted sha256 is now `32715f3d…c561d8e1`.

**Checked**

- `plug-game.mjs` passes all 19 checks from the beach: 5 stops, 4.85 s on average, 7.93 s at worst.
- **The builder's play-through** in the plug's frame, with every write held, passed 40 of 40 at phone size with touch and 40 of 40 on a desktop with a mouse. It covered:
  - the offer;
  - a premiere won and kept;
  - just play, with luck;
  - a premiere lost;
  - leaving a running premiere, which asks first;
  - a reload;
  - a name that had already premiered a lantern.
- `smoke-games.mjs` passes 7 of 8. The newcomer-key fault of the beach's plug (faults 15) is the eighth. Mended on 21 December 2026 for every hosted game (`games.md`, the frame page keeping the voice's wrapped key; faults 15): eight of eight.
  - Its touch check, which knew only a canvas, was widened the same day to touch an SVG scene.
