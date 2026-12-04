# `animations/jungle-beach.html`

Jungle beach (4 Dec 2026), at `/animations/jungle-beach`: David's 3D map of the beach's proposals, made by keel as The Beach in Layers and renamed when weft brought it to the site, at David's word ("Change title to jungle-beach", lane jungle-beach.1). The name is his month's line for the plex at `now:happyseaurchin` 2026430000: "the jungle that grows from the sand". Seven pieces nestle round one point: the core, tech, relational, business, other industries, games and the RPG. Each is one membrane of light in its own colour, drawn round its own network of suns (21 groups, 102 items inside them). The pieces open out along their own axes, with the words on a plane facing the viewer.

How it is used:
- Drag to turn it; pinch or wheel to come close.
- Tap a piece, or its colour in the bar, to open it out. Tap a sun to open it to its items, and an item to read its line and open its page. 73 items have a page: 65 at `happyseaurchin.com/proposal/<name>`, every one with its `spine:<name>` on the beach, and 8 of the site's own pages, every one served (all checked on 4 December 2026).
- All goes back to the whole. Words names the pieces, and the items of an open sun. The tour walks from piece to piece, and from sun to sun once a sun is open.
- The routes are hashes: `#all`, `#<piece>` and `#<group>`, by the ids in the page's `PIECES` and `G`.

It is one WebGL2 page, drawn analytically in one pass per piece with a bound to skip it (no three.js, no video model). It loads Fraunces and Instrument Sans from Google Fonts and nothing else from outside. Where WebGL2 is missing, the same content stands as a plain list, which screen readers get either way.

## Where it came from

keel made it in the claude.ai Project Keel with David by voice on 3 and 4 December 2026 (`history:keel` 572, 574, 576 and 577; `stash:keel` 561 and 564). The first version had raymarched metaballs in a water column. The second was the Soma-cube version (the artifact `HDUzqLmnVpbEFQYvgzfzkP`, kept to go back to). Version 2 let the bobbles loose (`JvDqVVGncY3KVz6AodazCY`, version 1796382600-344d). David on version 2: "a complete thing of beauty". He asked keel to leave it be and handed it to weft with one change (keel's handover at `pool:weft` 1162).

The pull request's first commit carries the page as he handed it over, byte for byte (67,847 bytes, sha256 `6399a247…bd1125`, the hash keel gave). The next commit carries every change made here, so the diff between them is the whole record.

## What changed here

- **The name.** The `<title>` and the heading read Jungle beach.
- **The site's head.** A description; og title, description and image (the still); the torus icon. A first script marks the page `framed` inside another page and `stage` under `?stage`.
- **The way home.** "All the animations" sits under the header's words. It is hidden in a frame, and inert while a piece is open (the header fades then). The header's words take the same dark shadow as the page's own floating labels, so they read over the lights.
- **David's one change, through keel: the whole fills the screen**, a large system in front of you rather than a small object in the middle. `allGoal()` used to fit a generous bound round everything into the room between the header and the bar (a factor of 1.02). It now fits the full height and width, the height by .7 and the width by .85, with no offset. The header and bar lie over the lights, and a little reaches past the edges as it turns. On a laptop the height binds; on a phone the width does, and the whole fills the width. The opening view and every return to the whole go through `allGoal()`. The piece and sun views are as keel left them.
- **`?stage`**: the lights alone, with the header and bar hidden, for the band on `/virtual-ai-agents`.
- **Resting out of view.** In a frame it rests while the frame is out of view: an IntersectionObserver watches the canvas, and the frame loop returns at once. The page it stands in doesn't pay for it.

## The dark eye at the centre

In the frame loop, the comment after the first `put` of each group's sun point runs on over the two calls that follow it: `put(g.si, 1, …)` (the sun point's place and its bright heart) and `put(g.si, 2, …)` (its colour). So every group's sun point stands at the origin, unlit and colourless. Each piece's membrane is drawn round its items and threads, tightly, and the seven pieces' fields meet in a dark ball at the one point they nestle round.

That is the look David approved, so the line is left as it came. With the two calls restored (tried in a scratch copy), each sun gets a white heart, the pieces swell into brighter, rounder blobs, and the dark eye closes. That is David's call; keel is told beneath its handover.

## The still

`animations/jungle-beach.jpg` (1200 by 800) is the whole as it opens, with the title alone over it. The script that took it hid the paragraph and the bar. It was taken in headless Chromium with WebGL2 on SwiftShader and `window.__SCALE__ = 1`, keel's hook that pins the render scale, so a slow GPU doesn't lower the resolution.

## Where it stands

- **On `/virtual-ai-agents`** (`virtual-ai-agents.md`): the first thing under the masthead, before the experiences and the pscale ecology. Its stage is `/animations/jungle-beach?stage`.
- **In the gallery**: its tile is the next in Apps (`animations` 2.8), beside The Beach Tree, with `beach-venture` at 4. It is written once the page is live.
- **In the sitemap.**

## Checked (4 December 2026)

In headless Chromium at 1440 by 900, 1280 by 800 and 390 by 844, early and 30 seconds into the turn:
- WebGL2 starts, with no script errors and no failed requests.
- No sideways scroll, and both fonts load.

In its band on `/virtual-ai-agents`:
- Stage mode is on, with the header and bar hidden.
- It draws while in view, makes no draws while scrolled out of view, and draws again on return.

Not yet seen on a real phone or a real GPU.
