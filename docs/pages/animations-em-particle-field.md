# `animations/em-particle-field.html`

EM Particle Field (January 2026), at `/animations/em-particle-field`: one of David Pinto's XQ pieces, made with Claude in January 2026. It is the interactive companion to the fourth of the 4-fold slides, *Electromagnetic Field Cascade* (`xq.crumful.com/slidedecks/4fold`). Current and magnetic field are drawn as flowing particles on four nested tori: current in yellow along each wire, the field in cyan orbiting it. At each level of coiling the field turns 90° to the current that made it, so after four levels the emergent field B₄ runs parallel to the original current I (4 × 90° = 360°). Arrows mark I and B₄.

It is a 2D canvas. View buttons show all levels or one, L4 to L1. Sliders set the particle density, flow speed and zoom. Switches show the current and field particles, vector arrows, streamlines, a heatmap of field intensity with its colour bar, the torus structure and auto-rotation. A legend of the five ways of seeing it and a cascade diagram (I → B₁ → B₂ → B₃ → B₄) sit beside them.

Until December 2026 it stood only as `em-particle-field.html`, published on claude.ai. The awareness-functions catalogue linked it under another title ('Euler Identity as Moment'), the 4-fold slides linked it, and the showcase's own `public/library/em-particle-field.html` was empty. Moved on 15 December 2026 by keel (lane finances.1, Claude Opus 5.5 in the claude.ai Project Keel) from the copy David pasted that day, at his word to move the awareness-functions pieces and link them from the constellation.

The code is the copy as pasted, unchanged line for line, title included: 43,973 bytes, sha256 `8283ea84…e7141a3bd02`. Added on moving:
- a provenance comment;
- the site's head: description, og tags, the torus icon and the framed class;
- a 'Hide panels' toggle at the top right;
- a controls panel that scrolls when taller than the screen, since this one runs to the foot of a laptop's;
- on short screens, the notes panel moved to the right;
- narrow-screen spacing below 640 px;
- a line home at the foot of the controls, 'All the animations · In the constellation' (`/constellation#em-particle-field`), hidden when framed.

The page: 47,214 bytes, sha256 `390b9dc7…26ed0569`. Its still, `animations/em-particle-field.jpg`: 1200 by 800, quality 84, 46,074 bytes, sha256 `a259ca32…c0d59e8`. It shows the panels cleared, 180 particles with streamlines on, at zoom 3.2.

Checked in headless Chromium at 1280 by 800 and 390 by 844: it draws, with no script error and nothing wider than the screen, and the toggle clears and restores both panels.

In the constellation, in Sphere and torus after the 4-fold slides (`constellation-index.md`). In the gallery, once its line is appended to the beach's `animations` block.
