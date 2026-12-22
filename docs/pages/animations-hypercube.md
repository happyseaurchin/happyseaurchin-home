# `animations/hypercube.html`

The hypercube (22 Dec 2026, lane salt-tools.2, at David's word: 'I want to upload that specific stance window target, but I think it should just be uploaded as a hypercube, and added to just a page, and then linked into the XQ constellation, about maths, because it's just an interesting object'), at `/animations/hypercube`: the 8-cell seen from the cell you stand in. It was made first as a claude.ai artifact on thread 16.31, SALT's build, where David gave the tesseract its own way to move: the cell you are in is the stance, the central cell the target, and the six round it are windows, one of them facing you. This page is that artifact's second version with SALT's names taken out.

**What it draws.** The tesseract in central projection, from four dimensions to three (the eye at w = −2.7) and again to the screen (the eye at 3.8). The stance, the cell nearest the four-dimensional eye, is never drawn as an object: it is all the space round the drawing, a faint warm ground. The other seven cells sit a shade lighter inside the outer cube's outline. The places keep their colours while the frames move through them:
- the target, the inner cube, red;
- the window, the four walls of the cell between you and the target, turquoise, as strong as that cell faces you squarely.

Each edge is tinted by the place it is passing through.

**How it moves.**
- *Drag* turns the drawing in three dimensions. The window is whichever of the six side cells comes nearest you.
- *The arrows* turn it a quarter at a time. They first square it up to the nearest of the cube's 24 resting turns, kept nearly head on (a tilt of 0.2 and −0.14 radians, so the inner and outer edges don't lie on top of each other).
- *Move* turns the tesseract a quarter turn in the plane of the window's direction and the fourth. The window becomes the target, the target goes behind, the stance becomes the window you came through, and the cell behind becomes the stance. The four side cells turn in place, and four moves the same way bring you home.
- *Step back* undoes the last turn or move.
- *Spin* moves on and on until pressed again, then finishes its quarter and rests.
- *Depth* fades the far edges; without it the lines can flip like a Necker cube.
- *Corners* names the sixteen vertices by the figure's addresses: w y z x, with 0 on the target's side, 1 up, 1 behind and 1 right.

The cells are named A to H or by their addresses (the choice kept on the device as `hypercube:names`). Each name rides with its cell, placed between its cell's centre and the places it is passing:
- the target's at the centre;
- the window's at the tunnel's lower right;
- the behind's at the upper left;
- the stance's at the corner, under 'you stand in'.

So no name jumps. A name longer than seven letters with a space sits on two lines. Keys: arrows turn, Enter moves, Backspace steps back. With reduced motion every turn and move lands at once, and spin is off.

**Its look.** Fraunces and Inter from Google Fonts, on a cream ground (#f4f1e9) or a night one, the stance #fcf3d0 by day. It fits one screen (the app at 100svh), the panel beside the drawing on a laptop, where the panel scrolls on its own. Under it is the home line, 'All the animations · The constellation of the maths' (to `/constellation#hypercube`), hidden when the page is framed. It loads no `theme.js` and reads nothing from the beach. Its 'how it moves' links `/quarter-turn` and `/animations/coil-and-the-hypercube`, whose last pair draws the two rings of four cells and the sixteen squares where they meet.

**Its still**, `animations/hypercube.jpg` (1200 by 800, 60,574 bytes, `c809bf4e…d4855596`): the page as it opens at 1200 by 800 by day, its words folded, cut down from device scale 2.

**Where it is listed.** In the constellation's Sphere and torus, after *Coil and the hypercube* (`constellation-index.md`), and in the sitemap. It is not yet in the gallery: the `animations` block is the beach's, and is appended to once the page is served.

**Checked** in headless Chromium, served as Vercel serves the site, at 390 by 844 and 360 by 640 by day and at 1280 by 800 by day and by night:
- one screen, nothing wider than it, no script error, no failed request;
- a move from H, B, A (stance, window, target) gives G, H, B;
- a drag turns the window;
- its four links resolve.

The artifact before it was checked frame by frame: no name moves more than 14 px in a frame on a phone.
