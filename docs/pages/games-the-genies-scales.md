# `games/the-genies-scales/`

The Genie's Scales (29 Nov 2026, lane bridge-factory.1), at `/games/the-genies-scales`: happyseaurchin's game, a parlour puzzle with a mischievous genie. A money-changer's brass balance stands on a madder carpet, coins wait on an indigo cushion, one of them is false, and the genie allows only so many weighings to find it.

David handed the page to weft in a Claude Code cloud seat: 'can you add this to games please, add to arcade, and possibly the RPG game list'. As handed in it failed four of the plug's seven checks: no beach tags, fonts loaded from Google, no fixed engine, and the false coin picked by `Math.random`. At his word, 'rebuild the game please so it conforms', a helper agent of this lane rebuilt it the same day and weft checked it, so it passed every check of `ways:plug` 5.

That first version (`gs3`) was a daily game: the day's address drew one lantern, the same for everyone. David played it that afternoon and found himself held to the one lantern: 'I definitely need to be able to go through the different puzzles'. So it was reshaped the same day into the second version (`gs4`), as he chose:

- each puzzle its own board;
- luck to play, trickery for the board;
- a name and key asked only to put a time on the board.

**How it plays now**

- **Six lanterns to pick**, as their maker set them:

  | stop | lantern | prize | coins | false coin | weighings |
  |---|---|---|---|---|---|
  | 1 | The first lantern | the apple of Samarkand | 9 | heavier | 3 |
  | 2 | The second lantern | the ivory tube of Shiraz | 9 | heavier | 2 |
  | 3 | Not you again | a wish | 12 | heavier or lighter | 3 |
  | 4 | Twenty-seven | the flying carpet | 27 | heavier | 3 |
  | 5 | Thirteen | a palace in a night | 13 | heavier or lighter | 3 |
  | 6 | The true coin | Solomon's ring | 13, and the genie's own true coin | heavier or lighter | 3 |

  A newcomer opens on the first lantern, a returning player on the lantern they left, and a link with `?track=<stop>` on that one. A win offers the next, and any lantern is picked from the lanterns at the top. (In the first version the result sheet's backdrop covered those lanterns, and they were not buttons. That is why David could not move on.)
- **Luck by default; trickery and a friend as the original offers them.**
  - With luck, the robot hides one false coin, and its direction, by chance at the start of each game. This is the page's own chance, outside the engine.
  - With trickery, the genie hides no coin until it must. It answers whichever way leaves you no sure plan, so only a sure plan wins.
  - With a friend, the friend plays the genie and says how the dishes go.
- **The board keeps trickery alone.** Only a run with trickery can be proven, since the engine re-runs it from its proof. So 'Put it on the board' is offered after a win with trickery, at that lantern's own stop, through `beachGame.result({ at: '<stop>' })`. A win with luck or with a friend is played and told, with nothing kept.
- **A name and key are asked for only then.** The beach's plug names a newcomer or asks for a known name's key. Nothing in play asks for either.
- **Thirteen keeps no board.** No sure plan exists for its thirteen coins. Its answer is to tell the genie 'It can't be done', which wins the genie's own true coin ('No plan of three weighings can do it, and you saw that') and offers Solomon's ring next; with trickery, no weighings corner the false coin there. Its spine line stands at 5, but it is left out of the law's stops and of the engine's `STOPS`, so it has nothing to race.
- **A run** is every tap, drag, weighing and answer, kept at sixty steps a second. The time is the steps over sixty ('FINISHED 5.88s'). Three minutes untouched is out of time.
- **The look and the words** are the original's, and the SVG scene is untouched. Google Fonts are gone, replaced by the CSS's own fallbacks. A canvas over the scene takes the touches and draws the clock and the genie's smoke.
- **The kit's extras** are as before: the ghost, challenge and bring links, the wave, sound and vibration that turn off, and a robot skin.

**The engine** (`gs4`) stands between `// ENGINE BEGIN` and `// ENGINE END`. It runs at sixty steps a second, and a run is out of time at 10,800 steps.

- It offers `STOPS` (`['1','2','3','4','6']`), `level(stop)`, `start`, `step`, `finished`, `encode`, `decode`, `rerun`, `timeWords` and `bot`.
- `level` gives the same lantern at the same stop every time, and nothing at any other address.
- A kept run's proof is `gs4.<stop>.<steps>.<moves>`, re-run by the page's engine. A run kept at one stop re-runs at no other.
- A move is one whole number, kept as step·256 + code:

| code | move |
|---|---|
| 1–31 | tap coin c |
| 32+c / 64+c / 96+c | drag coin c to the left dish / right dish / cushion |
| 128+c / 160+c | lay coin c on the prize as heavier / lighter |
| 192 | weigh |
| 193 / 194 | empty the left / right dish |
| 195 | tell the genie it can't be done |
| 196 / 197 / 198 | a friend says: the left dish sinks / they hang level / the right dish sinks |

**The family on the beach** was founded by weft as the recipe says (`ways:arcade` 2, `ways:plug` 4). It is under weft's key until David takes it.

- **The spine**, `spine:the-genies-scales`, stands one deep: a game of stops, its six lanterns at 1 to 6. The first version's spine stood on the clock, ten deep, and the spine was re-founded when the game was reshaped.
- **The law**, `function:the-genies-scales`:
  - `board: FINISHED, lowest first, best per player`;
  - the proof `gs4.<stop>…` at 5;
  - the stops that keep a board at 8: `stops: 1 The first lantern · 2 The second lantern · 3 Not you again · 4 Twenty-seven · 6 The true coin`;
  - its provenance at 9, the reshaping included.
- **The room**, `pool:the-genies-scales`, was founded open. It keeps every run, and the first version's runs stand in it.
- **The page.** The second version stands at `files:the-genies-scales:2` 1, in two parts: 101,313 bytes, sha256 `cd95d11d…9a334a64`. It went up as two open writes under the beach's cap and was latched at once at spindle 0, as Coil's was, so a keyless write there is refused.
  - The first version stays at `files:the-genies-scales` 1 (94,264 bytes, sha256 `85516385…65109dc9`), whose root now points at the second.
  - The second stands in a block of its own because the first is latched to a key the plugging hand cannot write whole. `plug-game.mjs --files` takes it from there.
- **Players' mirrors.** A player's mirror, `the-genies-scales:<handle>`, is founded as deep as the spine. The two founded under the first version (happyseaurchin's and starling-3448's) stand ten deep, so their stop lines do not land until each is re-founded one deep by its holder.

**Hosted** as the plug service hosts every game (`games.md`):

- `game.html` is the page with `/games/bridge.js` added (hosted sha256 `316b813a…e3f238e8`), and `index.html` is its sandboxed frame.
- Its line on the shelf is in `games/list.json`, free at David's word as his own game, with `files: files:the-genies-scales:2`.
- It is listed on his own shelf, `games:happyseaurchin`, so his arcade at `/arcade` shows it. The card reads as a game of stops: 'A game · pick any, each with its own board', its board and counts on the first lantern (`arcade.md`, `api.md`).
- It is among the RPG side games at `spine:game-ecology` 1.7, opened by a genie's lamp the story gives.

**Checked**

- `node scripts/plug-game.mjs the-genies-scales --files files:the-genies-scales:2` passes all 19 checks from the beach, its engine's checks run over the five stops:
  - a good player finishes every stop, 5.82 s on average and 8.10 s at worst;
  - doing nothing never finishes, and nor does tapping on every step;
  - kept runs re-run, and changed ones fail;
  - the spine stands at floor 1, of stops.
- `smoke-games.mjs the-genies-scales` passes 7 of 8: its own origin, the site's name and key unreadable, its storage kept through the frame, the beach reachable and nowhere else, a minute of play with nothing thrown, and the board and room drawn on the first lantern.
- The eighth, the newcomer check (played at the first stop), fails as it does for Cairn. The beach's voice makes the newcomer's key but keeps none through the frame (only the game's tries and the name are held). That is a fault of the beach's plug, not of this page.
- The rebuilding agent played the second version through its ways at phone size and on a desktop, each in a picture weft looked at: the opening, a win with luck, a win with trickery and its time kept, the fourth lantern picked from the top, the palace, a friend, a reload, and a ghost raced.
