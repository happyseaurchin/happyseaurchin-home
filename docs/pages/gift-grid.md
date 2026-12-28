# `gift-grid.html`

Gift grid (28 Dec 2026, lane levels.1, made and put up by keel at David's 'I think it's good enough that we put it online as a reference'), at `/gift-grid`: the four colours of his book GIFT as a grid of two edges, and two more grids for when two people meet. It belongs to no family on the beach: nothing on it is answered or kept, and it reads nothing.

**The two edges.** Up the side is experience, the part somebody takes: alone, leading, followed, at home anywhere (Factor, Vector, Tensor, Manifold). Along the bottom is the social side, how many people there are: a few, groups, networks, everybody. A square's colour is the lower of the two, and paler by one step for each step between them. David's words for the side edge, the same evening: 'it's not to do with being an expert at anything. It's the role one takes in a social circumstance'. The first draft had it as skill, and the words about learning and mastery went with that.

**What it's read in.** One tab a reading, and each has its own address: `#plain`, `#gift-2016` (the sixteen headings of his slide 'Pitch & Trajectory', December 2016, as he wrote them), `#silo-busters`, `#therapy`, `#schools`, `#games`, `#music`; then Fulcrum's seven movements, `#women`, `#beautiful-brigade`, `#nomads`, `#elders`, `#indigenous-peoples`, `#youth`, `#peacemakers`, each with the number of people the book starts it at (Volume 0, Network Growth Thresholds; `passages:fulcrum` 1.3224). To add a reading, add an entry to `F` in the script: `id`, `name`, `say`, `who` (four people, for the meetings), `sq` (four rows from alone up, four squares each from a few to everybody), `more` for a link, `mov:1` for the second row of tabs. A square holds about thirty characters.

**Two people meet.** One grid for people who share a network and one for people who don't, chosen by the two tabs over it, with the same black-and-white marker as the first grid. Yellow's row and column are the same in both, since somebody at home in any network has no different one.

**Whose is what.** David's: the grid, its colours, the four figures, the 2016 headings, the movements, the two meeting grids and what tells them apart. keel's, to be tried out: the rule that the colour is the lower of the two, read off the slide's own pixels and true of all sixteen squares; the words in every reading but the 2016 one; the names Work, Follow, Join, Visit and Listen and what each one moves. The 2016 slide itself is left off, because its examples name living people.

**The site's words switch.** The fold (theme.js) works here. `data-words-keep` holds the line under the tabs, the line over the meeting grid and 'This square in every network', which are parts of the instrument.

**Its look.** Flat squares edge to edge, white or near-black paper, one typeface, Archivo, whose labels get wider as the number of people does. Its colours are its own and not `theme.css`'s, so that a square means the same in light and dark.

**Checked** in headless Chromium at 390, 360, 320 and 1280, light and dark, with the site's own scripts: every word fits its square in all fourteen readings and both meeting grids, every sentence the page can make was printed and read, no script error, nothing wider than the screen. Not checked by keel on a real phone.

A copy without the site's bar stands as a private artifact of David's. Its still is `animations/gift-grid.jpg`, 1200 by 630.
