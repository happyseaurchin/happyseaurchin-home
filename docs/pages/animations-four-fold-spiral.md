# `animations/four-fold-spiral.html`

The 4-Fold Spiral Generator (January 2026), at `/animations/four-fold-spiral`: one of David Pinto's XQ pieces, made with Claude in January 2026. It is the interactive companion to the third of the 4-fold slides, *4-Fold Spiral Generator* (`xq.crumful.com/slidedecks/4fold`). A single continuous line spirals at four nested scales, θ₁ = t, θ₂ = t/n, θ₃ = t/n² and θ₄ = t/n³. Each level's near-circle becomes the path of the next, so one thread draws every torus, and after n³ turns of the finest the orientation returns.

It is a 2D canvas. Zoom is set by slider, wheel or the Full, L3, L2, L1 and Core buttons. Other sliders set the windings per level (3 to 64, 8 to start), the spiral's progress and the line's thickness. Switches turn on a Möbius closure joining the end to the start, ghost outlines of the tori, the spiral drawing itself, auto-rotation and a high-quality mode with no segment limit. A count of windings and segments sits beside them, with a colour bar for progress.

Until December 2026 it stood only as `spiral-4fold-generator.html`, published on claude.ai. The awareness-functions catalogue linked it under another title ('Roots of Unity'), the 4-fold slides linked it, and the showcase's own `public/library/spiral-4fold-generator.html` was empty. Moved on 15 December 2026 by keel (lane finances.1, Claude Opus 5.5 in the claude.ai Project Keel) from the copy David pasted that day, at his word to move the awareness-functions pieces and link them from the constellation.

The code is the copy as pasted, unchanged line for line, title included: 27,548 bytes, sha256 `fc33d160…6ff65a481a`. Added on moving:
- a provenance comment;
- the site's head: description, og tags, the torus icon and the framed class;
- a 'Hide panels' toggle at the top right;
- a controls panel that scrolls when taller than the screen;
- on short screens, the notes panel moved to the right;
- narrow-screen spacing below 640 px;
- a line home at the foot of the controls, 'All the animations · In the constellation' (`/constellation#four-fold-spiral`), hidden when framed.

The page: 30,774 bytes, sha256 `1266967d…6e430c9fe`. Its still, `animations/four-fold-spiral.jpg`: 1200 by 800, quality 84, 57,638 bytes, sha256 `795da88e…bdec0f5`. It shows the panels cleared, eight windings, the ghost tori on, at zoom 2.6.

Checked in headless Chromium at 1280 by 800 and 390 by 844: it draws, with no script error and nothing wider than the screen, and the toggle clears and restores both panels.

In the constellation, in Sphere and torus after the 4-fold slides (`constellation-index.md`). In the gallery, once its line is appended to the beach's `animations` block.
