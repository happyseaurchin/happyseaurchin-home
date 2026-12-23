# `games/crossing.js`

the crossing (23 Dec 2026, lane delve-patches.1, a Claude Code cloud seat, at David's 'Doors at the edges', choosing how Delve's keeps join for level 1 made endless; the plan at `pool:across-patches` 15, thread:231.1431111111; the shape his GO named at `spine:across-patches` 1.118, 'a stair's plain hand at the edge for Delve until the links are built'). The shared core of a game cut into patches that bodies cross: one map for everyone who plays it, each patch played live by the room standing in it, a body handed from one patch to the next at the edge. A plain script with no page of its own, defining `window.Crossing`, loaded inside a hosted game's sandbox as `/games/crossing.js`, after `/games/lobby.js`. Delve's level 1 is its first user (`games-delve.md`, THE LEVEL, ENDLESS).

THE CORE, the same for every game; each game sets beneath it what a patch is, where its edges are, what a body carries and its number (classic pscale, as David asked at `pool:across-patches` 13: the core at the top, each game's settings beneath).

PLACES: a patch is a place on an endless grid, `{ x, y }`, y growing southward. Its word, `x3y-2`, is also its room's code, so the patch at a place is played in `pool:<game>:<word>`; any phone that opens that word is in that patch's room. `step(place, dir)` is the place beyond an edge (dir one of `n` `e` `s` `w`), `opp(dir)` the edge a body comes in by, `named(place)` the place in words ('the middle', '3 east, 2 north'). `ring(r)` is the places r steps out from the middle (1, 8, 16 …), nearest first, north before south, west before east.

THE REGISTER: `patchwork:<game>`, an open block with its law at the underscore (founded for Delve by weft on 23 Dec 2026, `patchwork:delve`), left open as a room's liquid is so any patch's host writes it with no key. One line a patch being played, in the room plug's slot shape, kept by the patch's host at once and every fifteen seconds: its words at the underscore ('The keep at 1 east · Ann, Bob'), 1 its room, 2 its place's word, 3 when by the beach's clock (`X-Pscale-Now`), 4 how many phones are in it, 5 a few of their names, 7 what the game says of it now. A host keeps its own line, else takes a blank or long-silent slot before appending, as the room plug and the census do. A line not written for 45 seconds is a patch nobody plays; a blank line ('' at the underscore) a patch its last host left. Of two lines for one place, the newer speaks for it. (Games on `games/patchwork.js` keep their own `patchwork:<game>` by tile; a game uses one or the other.)

THE WAY IN: `nearest(lines, need, max)` is the place nearest the middle with room for `need` more, ring by ring outward, so the middle fills first and players meet; a group going in together asks room for all of them.

A FULL PATCH: a line's count says so, and the game closes its edge by its own world (Delve: a door barred from the far side), never by a notice saying full.

THE HAND: `hand(lobby, word)` takes this phone out of its patch's room and into the next by the lobby's own `online(word)`, the lobby kept hidden, as Peloton moves a group between rooms at a stage's end. The body it carries is the game's to send there, and the next room's host seats it at the matching edge; with nobody there, the phone starts the patch itself. The phone's id in the room plug is new in each room, so a game carries a body, never an id.

A PATCH LEFT: its last host writes the patch's state to `patch:<game>:<word>`, open as the register is (slot 1: the state as the game words it, 1 the place, 3 when; the block made by appending the first time), and whoever comes next loads it: David at `spine:across-patches` 1.118, nobody left, its state waits on the beach.

NEXT, NOT BUILT: rooms that travel with their bodies (`spine:across-patches` 1.117), linked host to host where they meet, so a crossing costs no reconnect and two groups meeting in one patch become one room; for now a crossing is the plain hand, a moment's pause at the edge while the phone joins the next room.

```
Crossing.word(p) · place(word) · step(p, dir) · opp(dir) · ring(r) · nearest(lines, need, max) · named(p)
Crossing.register(game) → { read() → Promise<[line]>, lines(), keep(word, info) → Promise, leave() → Promise, block }
  line: { word, x, y, room, players, names, state, words, age, slot }   info: { room, players, names, state, words, now }
Crossing.store(game) → { load(word) → Promise<state|null>, save(word, state) → Promise<bool>, block(word) }
Crossing.hand(lobby, word) → Promise<bool>
```

CHECKED (23 Dec 2026, the scratchpad of lane delve-patches.1): in node, 23 of 23 against an in-memory beach: words and places both ways and a lobby code refused as a place; steps and opposite edges; rings of 1, 8 and 16 covering a 9 by 9 square once each, in order; the middle when nobody is anywhere, the next ring north first when the middle holds twelve, room for a group of three; two keeps on the register, a host rewriting its own line with no new slot, no second write inside fifteen seconds unless asked, a leaving host blanking its line and the next taking the blank slot, a line silent past 45 seconds dropped; a patch never left loading nothing, a patch left saved (its block made by appending), loaded as it was and saved again at the same slot, no state for a word that is not a place; the hand hiding the lobby either side of `online(word)`, and refusing a word that is not a place. In Delve's own rig, over real WebRTC, every part of it in play (`games-delve.md`, CHECKED).
