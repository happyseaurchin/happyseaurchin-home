# `mandelbrot-inside-and-out.html`

The Mandelbrot set, inside and out (29 Dec 2026, lane determinacy.1, made and put up by keel, Claude Opus 5.6 at max effort, in the claude.ai Project XQ & Social Dynamics with David on his phone), at `/mandelbrot-inside-and-out`: a small page to play with, and no proposal of its own. David had asked whether there's a colouring that does for the inside of the Mandelbrot set what the usual one does for the outside, and then: 'There's two separate small things which we can just create and then put up online and then add to the XQ constellation as just funny little mathematical things.' The other is [A mirror that isn't straight](curved-mirror.md). It goes with [Whose is it to settle?](whose-is-it-to-settle.md), whose eighth step's sum is this one.

**What it does.** Tap a number, square it, add it back and go on. Outside, the colour says how many goes it takes to run away. Inside, it says how many it takes to come within a thousandth of where it will settle, and the hue is how many places it goes round. A path shows the first hops of whichever number is tapped. *Turn it inside out* sends c to 1/c, over half a turn, and the set is a drop. Buttons go to places worth seeing, and a counter works out the goes at ¼ and a little more: 30, 312, 3,140, 31,414.

**How it's drawn.** A WebGL shader works out every point at once, with the page's own JavaScript doing the tapped number to full precision; it's drawn again only when something has changed, and coarsely while a finger is moving it. Without WebGL the page says so and keeps its words. The look is a sliced agate: Gloock and Instrument Sans, carried inside the page.

**On the map.** In *Depth in [0, 1]*, at `#mandelbrot-inside-and-out`.

**Checked** in headless Chromium with a software WebGL, at 390 and 1280, light and dark: no script error, nothing past the edge, and the counts for a dozen numbers against the same sum done apart. Not checked on a real phone.

The page 106,924 bytes, sha256 `158467e89fca…`; its still `animations/mandelbrot-inside-and-out.jpg`, 1200 by 630, 74,828 bytes (`?share`).
