# `virtual-ai-agents/index.html`

The virtual page, at `/virtual-ai-agents`: the hub behind the front page's "virtual" panel, in the site's torus palette (`style/hub.css`, dark only). It reads no family on the beach apart from the census in its stats band; the pages it leads to do. It loads neither `theme.css` nor `theme.js`. The pscale ecology's top bar (and its older sibling `/walkthrough`'s) leads back here as "← home".

## What it carries, top to bottom (since 29 November 2026; the trajectory added 2 December)

1. The masthead: the torus, happyseaurchin, the wisdom of not knowing, and "organic →". It is short (34vh on a laptop, fitted to its content on a phone).
2. The fork: **the experiences** (`/experiences`) on the left, **the pscale ecology** (`/pscale-ecology/`) on the right. On a phone the experiences come first.
3. **Three pages side by side**, each its own hero (the page's share still) with its title beneath, each opening its page:
   - The AI wave (`/the-ai-wave`, `/animations/the-ai-wave.jpg`);
   - Nearly Here (`/nearly-here`, `/animations/nearly-here.jpg`);
   - The garden (`/garden`, `/animations/garden.jpg`).
4. Weave with us, or face Machus alone (fund the social weave, `/services`).
5. Animations (`/animations`), its stage playing `/animations/nine-hands?solo=seaglass`.
6. The web keeps building walls. We built none. (`/open-commons`.)
7. The beach, from blocks to tables (since 2 December 2026): the beach's trajectory playing in its own stage, `/animations/beach-trajectory?stage&theme=light` (the canvas alone, opening on the record and replaying; see `animations-beach-trajectory.md`), its words beneath, the whole band opening `/animations/beach-trajectory`. It wears the animations band's form (`.an-stage`, `.an-text`, `.an-cover`, the stage `aria-hidden` and its frame lazy and out of the tab order) in an accent of its own, bronze sand `#d09a5c`, with the chart's sand and sea behind the frame until it paints (`.tr-stage`).
8. The beach, right now: the stats, the census read live from the beach, to `/dashboard`.
9. The old page, one dashed band linking `/virtual-ai-agents/old` (`virtual-ai-agents-old.md`).
10. The footer.

The bands' markup and styles are the page's own from before 29 November, moved as wholes.

## David's word (29 November 2026, in chat to weft, lane front-page.1)

- First: "most of the content below the first sections, I think when it starts showing the different cards, I would like to put all of that and below that into a old page and a link at the bottom to the old page so I can find it." From the experiences cards down went to the old page.
- First, too: Nearly Here, "the card to do with what we're doing" and the garden after the fork, each playing in a frame with "a link top right of it as usual", and the AI wave before the fork. That cut, live pages in frames with a cover over each, stood on the branch for under an hour.
- Then: "Okay, that doesn't work. Let's put the three pages side by side and just take an image from each of the pages. The primary image, the hero, I guess, and just a title maybe below them, so that a person has a choice of the three side by side."
- "The animations goes just above the old page, so it's at the bottom but before the old page."
- "we have to put experiences on the left and explanation on the right … it should show the experiences on a phone above the explanation card."
- His order: "experiences first, and then the three kind of visuals to look at, and then the blurb, the next card, and then … maybe the stats, and then the card, and then the animations, and then the old page." Read as: the weave, the beach right now, the open commons.
- Then, of that order: "swap the stats with the animation", so the animations follow the weave and the stats stand last before the old page.
- On the pscale ecology's top-bar "cards" button: "It shouldn't say the word cards … You could call it the home page, and it goes back to the main page … the virtual AI agents page." It reads "← home" and links `/virtual-ai-agents`, as does `/walkthrough`'s.

## David's word (2 December 2026, in chat to weft, lane trajectory.1)

- "And also add it to above the dashboard card on the happyseaurchin virtual ai page please because it's pretty cool", of the beach trajectory once it was carried to December. It stands between the open commons and the beach, right now: the beach's history just above its present.

## The three pages side by side

- `.looks` is a three-column grid at every width. Each `a.look` is an image and an `h3`.
- The image is the page's share still (1200 by 630): whole on a laptop (`aspect-ratio: 40 / 21`, about 287px wide in the 960px column). On a phone (640px and below) it is cropped square from its left edge (`object-position: left center`), where each page's own title stands, about 104px a side.
- The images carry `alt=""`; the title names the link.
- Hover or focus lifts the image and rings it; reduced motion keeps the ring and drops the lift.
- The width and height attributes keep the layout steady while the stills load, and `height: auto` lets the aspect ratio rule apply.

## Checked (29 November 2026, the second cut)

Headless from the branch at 1440 by 900 and on an iPhone 13 (390):
- The order as above, the experiences above the pscale ecology on a phone.
- The three stills loaded, at 287×151 on a laptop and 104×104 on a phone.
- No sideways scroll, no script error.
- The pscale ecology's top bar reads ⊞ map, ☀ light, text ↗, ← home, the last linking `/virtual-ai-agents`.
- The census read live (2,641 blocks) and the fonts loaded (Cormorant Garamond, JetBrains Mono), with no failed request. A headless check here must take its proxy from `HTTPS_PROXY` at the time it runs: the sandbox's proxy changed port mid-session, and a stale port reads as dashes and fallback fonts.

## Checked (2 December 2026, the trajectory band)

Headless from the branch through a static server with Vercel's clean URLs, at 1440 by 900 and 390 by 844: the band between the open commons and the beach, right now; its frame in stage mode (controls hidden, light, 904 by 376 on a laptop and 334 by 208 on a phone), the river growing fifteen seconds after the band came into view; no script error.
