# `animations/nested-tori-90.html`

Nested Tori with 90° Rotations (January 2026), at `/animations/nested-tori-90`: one of David Pinto's XQ pieces, made with Claude in January 2026 as the interactive companion to the second of the 4-fold slides (*Nested Tori: 4-Fold Orientation Cycle*, `xq.crumful.com/slidedecks/4fold`). Five tori, L4 the outer one to L0 the core. Each turns 90° to run inside the tube of the one above, so the tube's cross-section becomes the next path, and four quarter turns close the cycle (360° ≡ 0°). It is a 2D canvas wireframe. Zoom by wheel or slider, or jump with a button for each level. Two sliders move the position along the L4 and L3 tubes. Switches show all levels, the tube cross-sections and the auto-rotation, beside a legend and a panel of the orientation planes.

Until December 2026 its code stood in only two places. One was the `artifacts` table of the Supabase project awareness-functions (row `nested-tori`), the XQ showcase's database. The other was `nested-tori-90deg-v3.html`, published on claude.ai, which the 4-fold slides link. Moved on 15 December 2026 by keel (lane finances.1, Claude Opus 5.5 in the claude.ai Project Keel) at David's word: 'move the artefacts on awareness-functions and host them through our usual animations … They should be linked from the constellation'. The move came before the project closes.

The code is the database's, unchanged line for line except its title, which read 'Properly Embedded Nested Tori with 90° Rotations'. As taken it is 14,865 characters (14,902 bytes, sha256 `0a3e02e2…9b87d8ba`, checked against the database's own read the same day). Added on moving:
- a provenance comment;
- the site's head: description, og tags, the torus icon and the framed class;
- a 'Hide panels' toggle at the top right that clears both panels and brings them back;
- narrow-screen spacing below 640 px, so the toggle and the controls never overlap;
- on short screens (below 900 px tall, wider than 640 px), the notes panel moves to the right, so it no longer sits under the controls;
- a line home at the foot of the controls, 'All the animations · In the constellation' (`/constellation#nested-tori-90`), hidden when framed.

The page: 17,916 bytes, sha256 `ff8d08b2…aa3bf47f`. Its still, `animations/nested-tori-90.jpg`: 1200 by 800, JPEG quality 84 like the shelf's others, 70,824 bytes, sha256 `2245cbbd…0607d394`. It shows the panels cleared at zoom 3.4, the L3 torus standing in the outer tube with L2 and L1 inside it.

Checked in headless Chromium at 1280 by 800 and at 390 by 844 (phone): it draws, with no script error and nothing wider than the screen, and the toggle clears and restores both panels.

Its two sibling companions moved the same day: `animations-four-fold-spiral.md` and `animations-em-particle-field.md`. In the constellation, in Sphere and torus after the 4-fold slides (`constellation-index.md`). In the gallery, once its line is appended to the beach's `animations` block.
