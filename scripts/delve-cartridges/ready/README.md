# What goes on the beach the day this goes live

David asked to see this version of Delve before it goes live (24 Dec 2026), so what the beach needs for it waits here and not there. `scripts/build-delve.mjs` reads only the `.json` files of the folder above, so nothing here is built into the page. The same day it goes live this folder goes: the beach is where these live.

In this order, as weft, once the merged page is served:

1. `cartridge:moor`, written over with `../moor.json` (the ring of doorstones; the page takes the beach's own, so until this is written there is no ring).
2. `cartridge:saltmine`, `cartridge:clockwork`, `cartridge:winter`, new, latched: `saltmine.json`, `clockwork.json`, `winter.json`.
3. `levels:delve:open`, new and left open: `levels-delve-open.json`. `levels:delve`, written over: `levels-delve.json`.
4. `cups:delve`, new, latched: `cups-delve.json`. `cups:delve:open`, new and left open: `cups-delve-open.json`.
5. `ways:cartridge`, written over: `ways-cartridge.json`; then `node scripts/check-cartridge.mjs --ways`.
6. Lines in blocks that stand: `function:delve` 0, 2 and 3 (the doorstones; a cup, free until the keeper says), `function:delve-plug` 3, `function:cup` 6, and a rung of `spine:delve-plug`.

Then look at it live: the keep, up the stair, a stone, and a cup made and called off.
