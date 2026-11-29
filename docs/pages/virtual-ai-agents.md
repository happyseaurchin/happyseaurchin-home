# `virtual-ai-agents/index.html`

The virtual page, at `/virtual-ai-agents`: the hub behind the front page's "virtual" panel, in the site's torus palette (`style/hub.css`, dark only). It reads no family on the beach; the pages it frames do. It loads neither `theme.css` nor `theme.js`.

## What it carries, top to bottom (since 29 November 2026)

1. The masthead: the torus, happyseaurchin, the wisdom of not knowing, and "organic →". It is short (34vh on a laptop, fitted to its content on a phone), so the AI wave shows in the first screen.
2. **The AI wave**, framed and playing (`/the-ai-wave`).
3. The fork: the explanation (`/pscale-ecology/`) beside the experience (`/experiences`).
4. **Nearly Here**, framed and playing (`/nearly-here`).
5. Weave with us, or face Machus alone (fund the social weave, `/services`): the card read as "the card to do with what we're doing".
6. **The garden**, framed and playing (`/garden`).
7. The bands that stood after the fork before 29 November, in their old order: Animations (`/animations`, its stage playing `/animations/nine-hands?solo=seaglass`), The beach, right now (the census read live, to `/dashboard`) and The web keeps building walls (`/open-commons`).
8. The old page, one dashed band linking `/virtual-ai-agents/old` (`virtual-ai-agents-old.md`).
9. The footer.

## David's word (29 November 2026, in chat to weft, lane front-page.1)

- "most of the content below the first sections, I think when it starts showing the different cards, I would like to put all of that and below that into a old page and a link at the bottom to the old page so I can find it." Read as: from the experiences cards down (the experiences, the beach's connector, the pages to the beach, the directory, the biome, elsewhere and the key vault), moved whole to the old page; the bands above the cards stay.
- "after the first choice of experience or explanation, I would like to put in the nearly here page, and then the card to do with what we're doing, and then the garden page, so it plays, and then within the frame each of those it plays, it shows the page, but there's a link top right of it as usual to view it in its own page."
- "we start off the page with the AI wave before the choice of the left and right of experience explanation."
- Two readings were weft's and were put to David with the build: where the cards begin (the experiences grid, so the four bands stayed), and which card is "the card to do with what we're doing" (the weave). If he names others, the bands are self-contained sections and move as wholes.

## The frames

Each framed page is a `section.framed-page` (up to 1200px wide, wider than the hub's 960 so the page has room):
- **The head.** The eyebrow on its own line ("what is happening", "where the beach stands", "what grows on the beach"), then the title and, at the right of the same row, "open full ↗", the pscale ecology's link (its `.e-open`) as David's "as usual", opening the page in a new tab.
- **The still.** `.fp-frame` shows the page's own share still (`--still`: `/animations/the-ai-wave.jpg`, `/animations/nearly-here.jpg`, `/animations/garden.jpg`) until the iframe's `load`, then the page fades in over it. The `js` class on `<html>` gates the fade, so without scripts the frames still show.
- **Loading.** The AI wave's iframe has its `src` from the start. Nearly Here's and the garden's have `data-src`, set by an IntersectionObserver 300px before they reach the screen, so each starts playing as the reader comes to it.
- **The size.** On a laptop (900px and up) the frame is `min(84vh, 860px)` tall and the iframe is laid out at 125% and shown at `scale(0.8)`, so the page lays out at its own laptop width and more of it plays in view (the AI wave's chart, the garden's plate). Below 900px it is shown at full size, in the page's phone layout, 70vh tall.
- **The cover.** A transparent button over the frame keeps the iframe from taking the pointer, so the wheel and a swipe scroll this page past it.
  - A click or a tap steps in (`.active`): the iframe takes the pointer and its focus, and "done ×" shows at the frame's foot. The cover is a button named "Step into <the page> in its frame" for a screen reader.
  - With a mouse, the click that steps in is passed on to whatever it was aimed at inside the frame (`elementFromPoint` at the click, scaled by the frame's factor), so nothing is clicked twice. A tap only steps in.
  - The cover comes back at done, when a mouse leaves the frame, and when the frame leaves the screen.
  - The hint ("click to explore it here" with a mouse, "tap to explore it here" on a touch screen) shows while a mouse is over a covered frame, and stays on a touch screen.
- **Off screen.** `.fp-frame` carries `content-visibility: auto`, so a frame off screen is not drawn; at worst a reader sees its still for a moment. A full-page capture shows the stills in place of the pages; to take a still of this page, capture the viewport, or set `.fp-frame { content-visibility: visible }` first.
- **Inside a frame.** `theme.js` puts no corner pills (with your AI, Share, Builder), AI door or beach button in a framed page (`window.top !== window`), and Nearly Here adds its `framed` class (hiding its ◐ and its Create your own). Nothing in the three pages scrolls or focuses on load, so this page stays put while they load.

## Checked (29 November 2026)

Headless from the branch at 1440 by 900 and on an iPhone 13 (390):
- The order as above; no sideways scroll; no script error; `scrollY` 0 while the AI wave loads.
- Nearly Here and the garden loaded only as they were reached; all three played (the AI wave's chart, Nearly Here's birds, the garden's plate growing).
- At 1440: the hint showed on hover and not before. A click on "an investor" inside the covered AI wave stepped in and pressed that lens. Leaving the frame covered it again, and the wheel over a covered frame scrolled this page.
- At 390: a tap stepped in without acting, and done stepped out.
- The only 404s were the local server's lack of `/api/mirrors` and the three families' unwritten folds on the beach (`the-ai-wave`, `nearly-here`, `garden`), as before.
