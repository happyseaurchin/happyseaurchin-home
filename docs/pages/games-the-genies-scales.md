# `games/the-genies-scales/`

The Genie's Scales (29 Nov 2026, lane bridge-factory.1), at `/games/the-genies-scales`: happyseaurchin's game, a parlour puzzle with a mischievous genie. A money-changer's brass balance stands on a madder carpet, coins wait on an indigo cushion, one of them is false, and the genie allows only so many weighings to find it.

David handed the page to weft in a Claude Code cloud seat: 'can you add this to games please, add to arcade, and possibly the RPG game list'. As handed in it failed four of the plug's seven checks: no beach tags, fonts loaded from Google, no fixed engine, and the false coin picked by `Math.random`. At his word, 'rebuild the game please so it conforms', it was rebuilt the same day by a helper agent of this lane, checked by weft, so it passes every check of `ways:plug` 5.

**What changed in play**

- **One lantern a day, the same for everyone.** The day's address draws one of the original's six prizes (apple, tube, wish, carpet, palace, ring), its number of coins and weighings, and the false coin with its direction: heavier or lighter, told or not, as the prize says.
- **Only a sure plan wins.** Wherever the answers are equally hard, the genie answers as the day's false coin. So a run finishes only when the weighings leave one coin and that coin is laid on the prize; guessing with no weighing won on none of 730 days.
- **A run** is every tap, drag, weighing and answer, kept at sixty steps a second. The time is the steps over sixty ('FINISHED 5.88s'), and three minutes untouched is out of time.
- **Dropped:**
  - 'With luck' and 'a friend plays the genie': neither can be proven or raced.
  - The fixed six-lantern progression, replaced by the lantern of the day.
  - 'It can't be done': an impossible day would be a one-tap race. The palace, which was the impossible thirteen, is now three coins in two weighings, its why and hint written fresh in the game's voice.
- **The look and the words** are the original's, the SVG scene untouched. Google Fonts are gone, replaced by the CSS's own fallbacks. A canvas over the scene takes the touches and draws the clock and the genie's smoke.
- **The kit's extras:** a time kept on the board, the ghost, challenge and bring links, the wave, sound and vibration that turn off, and a robot skin.

**The engine** (`gs3`) stands between `// ENGINE BEGIN` and `// ENGINE END`, at sixty steps a second, out of time at 10,800 steps. It offers `level(day)`, `start`, `step`, `finished`, `encode`, `decode`, `rerun`, `timeWords` and `bot`. A move is one whole number, kept as step·256 + code:

| code | move |
|---|---|
| 1–31 | tap coin c |
| 32+c / 64+c / 96+c | drag coin c to the left dish / right dish / cushion |
| 128+c / 160+c | lay coin c on the prize as heavier / lighter |
| 192 | weigh |
| 193 / 194 | empty the left / right dish |

**The family on the beach**, founded by weft as the recipe says (`ways:arcade` 2, `ways:plug` 4), under weft's key until David takes it:

- `spine:the-genies-scales`, on the clock (floor 10).
- The law, `function:the-genies-scales`: `board: FINISHED, lowest first, best per player`, and the proof `gs3.<day>.<steps>.<moves>`, re-run by the page's engine.
- The room, `pool:the-genies-scales`, founded open.
- The page at `files:the-genies-scales` 1: two parts, 94,264 bytes, sha256 `85516385…65109dc9`. A page that size is more than one write behind no latch may carry, so it went up as two open writes under the beach's cap and was latched at once at spindle 0, as Coil's was. A keyless write there is refused.

**Hosted** as the plug service hosts every game (`games.md`):

- `game.html` is the page with `/games/bridge.js` added (hosted sha256 `d2b7924a…a8f2034`), and `index.html` is its sandboxed frame.
- Its line on the shelf is in `games/list.json`, free at David's word as his own game.
- It is listed on his own shelf, `games:happyseaurchin`, so his arcade at `/arcade` shows it.
- It is added to the RPG side games at `spine:game-ecology` 1.7, opened by a genie's lamp the story gives.

**Checked**

- `node scripts/plug-game.mjs the-genies-scales` passes all 19 checks from the beach. A good player finishes 244 days of 2026–27 in 4.68 s on average and 8.10 s at worst; doing nothing and tapping on every step never finish; kept runs re-run, and changed ones fail.
- `smoke-games.mjs the-genies-scales` passes 7 of 8: its own origin, the site's name and key unreadable, its storage kept through the frame, the beach reachable and nowhere else, a minute of play with nothing thrown, and the board and room drawn.
- The eighth, the newcomer check, fails as it does for Cairn. The beach's voice makes the newcomer's key but keeps none through the frame (only the game's tries and the name are held), a fault of the beach's plug, not of this page. The key's new digits-first shape is taken by the check since this lane.
- The rebuilding agent played every lantern by hand at phone size, and on a desktop with a mouse and reduced motion.
