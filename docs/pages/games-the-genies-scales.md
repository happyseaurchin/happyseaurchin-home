# `games/the-genies-scales/`

The Genie's Scales (29 Nov 2026, lane bridge-factory.1), at `/games/the-genies-scales`: happyseaurchin's game, a parlour puzzle with a mischievous genie. A money-changer's brass balance stands on a madder carpet, coins wait on an indigo cushion, one of them is false, and the genie allows only so many weighings to find it.

David handed the page to weft in a Claude Code cloud seat: 'can you add this to games please, add to arcade, and possibly the RPG game list'. As handed in it failed four of the plug's seven checks: no beach tags, fonts loaded from Google, no fixed engine, and the false coin picked by `Math.random`. At his word, 'rebuild the game please so it conforms', a helper agent of this lane rebuilt it the same day and weft checked it, so it passed every check of `ways:plug` 5.

It went through three versions that day:

1. **`gs3`, a daily game.** The day's address drew one lantern, the same for everyone. David played it that afternoon and was held to the one lantern: 'I definitely need to be able to go through the different puzzles'.
2. **`gs4`, a game of stops.** His six lanterns to pick, luck to play, and a win with trickery put on that lantern's own board by a button after the win. Before testing it, David saw what was wrong with a board of best times for a puzzle: playing a lantern you have solved again only measures memory. 'The first time a person faces the problem, you ask them, do you want to Premiere this and put your score on the board? … Otherwise, we don't actually have to have a timer at all … the default is the tricky. And the robot is the kind of the dumber version.'
3. **`gs5`, a game of premieres.** It plays as below. David said go to weft's four suggestions:
   - just play passes a lantern's premiere by, on that phone;
   - a lost premiere is spent, and noted in the player's mirror;
   - Thirteen keeps a board of premieres too;
   - his own mirror was remade one deep for the lanterns.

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

  A newcomer opens on the first lantern, a returning player on the lantern they left, and a link with `?track=<stop>` on that one. A win offers the next, and any lantern is picked from the lanterns at the top.
- **The first time a lantern is met, the genie offers a choice** before its challenge is heard and before anything is touched. A touch on the scene brings the offer back rather than starting anything.
  - **Premiere:** one go against the genie's trickery, timed from the moment it begins, with the won time going on that lantern's board.
  - **Just play:** no clock and nothing kept. Choosing it passes that lantern's premiere by, on that phone.
- **A premiere asks for the name first.**
  - The box holds the name this phone's copy of the game plays under. A phone with none gets a made-up starling name proposed, and the player can type their own.
  - Begin goes through `beachVoice.enter`. That founds the player's mirror (a name the beach already knows is asked for its key) or hands back the one that stands.
  - If that mirror already holds a line at this lantern, the premiere was had, on whatever phone. The player is told so and just plays.
- **The clock runs from Begin**, so reading the genie's challenge is part of the time. That is what lets Thirteen's board mean something: how long it took to see it can't be done. A premiere is out of time half an hour after it begins. The lantern's best premiere runs beside it as a ghost ('racing … one of three weighed'), and so does the run a challenge link names.
- **A premiere won** shows its time ('FINISHED 10.08s') and goes straight onto the board through `beachGame.result({ at: '<stop>', name })`. There is no button; a Try again appears only if the beach did not answer. A name made for a newcomer is told with its key.
- **A premiere lost, or left,** is spent.
  - The player's mirror is noted 'MET <date> — a premiere the genie won' through `beachVoice.say`, a line with no time, so no board counts it.
  - The lanterns button and the reset, tapped during a premiere, ask first ('Your premiere is running … Leave it now and it is spent').
- **Just play, and every go after a premiere,** has no clock and no limit, and writes nothing.
  - Trickery is the default; luck (the robot) is the easier way; a friend can play the genie.
  - The line under the scales says where the lantern's premiere stands ('Your premiere here: FINISHED 10.08s. Every go now is just play, with no clock.').
- **This phone remembers** each lantern met (won with its time, spent, or passed by) in `genie-scales-3`, a fresh store, so plays of the earlier versions block no premiere.
- **The look and the words** are the original's, and the SVG scene is untouched. Google Fonts are gone, replaced by the CSS's own fallbacks. A canvas over the scene takes the touches and draws the clock and the genie's smoke.
- **The kit's extras:** the board per lantern, the ghost, challenge and bring links, the wave, sound and vibration that turn off, and a robot skin.

**The engine** (`gs5`) stands between `// ENGINE BEGIN` and `// ENGINE END`, at sixty steps a second.

- It offers:
  - `STOPS`: `['1','2','3','4','5','6']`, every lantern keeping a board;
  - `PREMIERE`: `true`, a game of premieres;
  - `LIMIT`: 108,000 steps, the genie's patience of half an hour, which the plug allows a game of premieres;
  - `level(stop)`, `start`, `step`, `finished`, `encode`, `decode`, `rerun`, `timeWords` and `bot`.
- `level` gives the same lantern at the same stop every time, and nothing at any other address.
- A kept run's proof is `gs5.<stop>.<steps>.<moves>`, re-run by the page's engine. A run kept at one stop re-runs at no other.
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

- **The spine**, `spine:the-genies-scales`, stands one deep: a game of stops, its six lanterns at 1 to 6. Its root says how premieres and just play go, and 5 says what Thirteen's board keeps.
- **The law**, `function:the-genies-scales`:
  - `board: FINISHED, lowest first, best per player`, with how a premiere is kept beneath it at 4.1 (`premiere: …`). There is one premiere each, so a player's best is their premiere.
  - the proof `gs5.<stop>…` at 5;
  - every lantern at 8: `stops: 1 The first lantern · 2 The second lantern · 3 Not you again · 4 Twenty-seven · 5 Thirteen · 6 The true coin`;
  - its provenance at 9, every version included.
- **The room**, `pool:the-genies-scales`, was founded open. It keeps every run, and the first version's runs stand in it.
- **The pages**, one block each, each in two parts latched at spindle 0 after open writes under the beach's cap:
  - the third, as it plays now, at `files:the-genies-scales:3` 1 (113,564 bytes, sha256 `4e47c4a6…ca217c3`);
  - the second at `files:the-genies-scales:2` 1 (sha256 `cd95d11d…9a334a64`);
  - the first at `files:the-genies-scales` 1 (sha256 `85516385…65109dc9`), whose root points at the rest.

  `plug-game.mjs --files` takes a later version from its own block.
- **Players' mirrors.** A player's mirror, `the-genies-scales:<handle>`, is founded as deep as the spine. happyseaurchin's was remade one deep, and empty, at his word on 29 Nov 2026; this morning's daily line left it, and the run stays in the room. starling-3448's, founded under the first version, still stands ten deep; its key is on the device that made it.

**Hosted** as the plug service hosts every game (`games.md`):

- `game.html` is the page with `/games/bridge.js` added (hosted sha256 `df644439…d995e2c1`), and `index.html` is its sandboxed frame.
- Its line on the shelf is in `games/list.json`, free at David's word as his own game, with `files: files:the-genies-scales:3`.
- It is listed on his own shelf, `games:happyseaurchin`, so his arcade at `/arcade` shows it. The card reads as a game of stops: 'A game · pick any, each with its own board', its board and counts on the first lantern (`arcade.md`, `api.md`).
- It is among the RPG side games at `spine:game-ecology` 1.7, opened by a genie's lamp the story gives.
- Since 1 Dec 2026 (lane game.3) the keep row of a won premiere ends with `<beach-claim passport="https://happyseaurchin.com/passport/{name}"></beach-claim>`, after its made line and share note: the plug's ready-made element (`button/game.js`), which shows nothing until a premiere is kept through `beachGame.result()`, then the name and key the phone made, with Copy and the advice to take a screenshot since they are shown once, and an offer to make the name one's own on the beach by founding its passport, the page's own made words going quiet while it stands; until the plug carries it (pscale-commons/pscale-beach) nothing defines the element and it shows nothing (the made line here asks the voice itself, `beachVoice.made`, where the premiere named a newcomer, so the plug's quieting of `beachGame.made()` alone may leave both speaking); nothing else of the game changed, and the hosted sha256 is now `c6d38e51…8bc24562`.

**Checked**

- `node scripts/plug-game.mjs the-genies-scales --files files:the-genies-scales:3` passes all 19 checks from the beach, its engine's checks run over the six stops:
  - a good player finishes every stop, 4.95 s on average and 8.10 s at worst;
  - doing nothing never finishes, and nor does tapping on every step;
  - kept runs re-run, and changed ones fail;
  - the spine stands at floor 1, of stops, and the law names the engine's stops and says how a premiere is kept.
- **A premiere played through by hand** in the plug's sandboxed frame, with every write held back (25 of 25 at phone size with touch, and 25 of 25 on a desktop with a mouse, nothing thrown), took in:
  - the offer before the challenge, and a touch bringing it back;
  - the name step with a made-up name proposed;
  - a premiere won and kept under the name given, its made key told;
  - just play on lantern 2, untimed and writing nothing, then no offer;
  - a premiere lost on lantern 3, spent and noted;
  - Thirteen premiered by telling the genie;
  - a premiere left on lantern 4 only after asking;
  - a reload remembering every lantern;
  - a name whose mirror already held lantern 6, told so.
- `smoke-games.mjs the-genies-scales` passes 7 of 8: its own origin, the site's name and key unreadable, its storage kept through the frame, the beach reachable and nowhere else, a minute with nothing thrown, and the board and room drawn on the first lantern. Mended on 21 December 2026 for every hosted game (`games.md`, the frame page keeping the voice's wrapped key; faults 15): eight of eight.
- The eighth check, the newcomer check (played at the first stop), fails as it does for Cairn. The beach's voice makes a newcomer's key but keeps none through the frame across a reload (only the game's tries and the name are held). That is a fault of the beach's plug, not of this page. Within one visit the key is held, and a premiere tells a made name its key.
