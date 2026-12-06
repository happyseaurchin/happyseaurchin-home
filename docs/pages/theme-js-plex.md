# `theme.js` plex bubble

The plex bubble, last in the corner row (6 Dec 2026, at David's word: 'the Plex bubble at every page's foot, which shows the person's rung … looks as if it is the right thing to build', lane field-equations.2, #925; then 'the button should say Plex 0, not just a zero/digit. And it should produce a pop-up and brief explanation and options to move to eg Plex proposal or ticket or settings, or perhaps the show/hide words option', lane plex-pages.1; plex-framework 8.11, where every o-page has bubbles at its foot and the plex is a new one; spine:plex 1.2, 'at its foot the plex button').

**What it is.** A pill after 'with your AI', Share and Builder that says **Plex 0** to **Plex 4**: the rung the person has accepted, from the reading the options menu already shows (`theme-js-sitelive.md`, #924). `/api/engine` reads the acceptances in `plex:<handle>` for the handle this device knows (`render:who`), sets `window.siteEngine` and fires `site:engine`; the pill reads `window.siteEngine.plex` when it is made and updates on every `site:engine`. A visitor with no handle, or a handle that has accepted nothing, is at plex 0.

**What a tap opens.** A small pop-up over the corner (role dialog, focus on its first link, closed by Escape, by a tap outside, or by the pill again, focus returning to the pill):

- the rung's name and one line of plain words, in the register `function:plex` 8 gives each rung. Plex 0 reads 'Plex 0 · visiting — You are visiting: read, look around and play. Nothing is asked of you. The plex is how far into the beach you go, one step at a time.';
- **The plex**, to `/plex`, the rung they are on and the next;
- **Your tickets**, to `/tickets?for=<the thing this page is about>`, else bare `/tickets` (`window.siteEngineThing`): the dashboard, open on 'Tickets you have', whose one button gets a ticket for that thing, else for the beach (6 Dec 2026, lane money-ways.1, at David's word passed by plex-pages.1 at pool:weft 1192; it was 'Your ticket' to `/ticket` before);
- the first setting, **Words: Fewer / All** (`theme-js-words.md`), with a line saying fewer keeps the buttons first and puts the words a tap away on the pages made for it.

Where it stands: `plexPill()` makes it, and the door's `pill()` hands it to `keepClear(b, f, g, p)` as the last of the group, so it moves with the row, steps clear of a page's own fixed bars and rails with it, and never counts its neighbours as obstacles. Its middle sits on the row's middle, 8px after Builder; where the row leaves no room (as on a 320px phone), it stands 8px above the first button instead, and the pop-up opens above it, kept 12px inside the screen. It hides with its neighbours while the door's sheet, a dialog or a page's own sheet is open, steps away with them while a phone's keyboard is up, and neither it nor its pop-up is printed. It is never on `/plex` itself, at a members' door (`data-door` on `<html>`), on a page with no corner row, or where the html or the body says `data-plex="off"`.

In the corner's own look: `#fbfaf7` with a violet edge and `#3d2a96` text in the light, `#201d29` with `#cdbfff` in the dark; the pop-up the same, its two ways as filled and outlined pills.

Checked served from the working tree with the beach read live and every write refused, at 390 dark, 320 light and 1280 light, on `/field-equations`:
- 'Plex 0', in the row at 290 to 357 (390) and 347 to 414 (1280), above the row at 320, overlapping none of its neighbours.
- The pop-up above the pill and inside the screen, its links /plex and /ticket?for=field-equations, Fewer pressed, focus on 'The plex'.
- Escape and a tap outside closed it. A reading of plex 2 turned the pill to 'Plex 2'.
- No script error. `smoke-door.mjs` passes on `/field-equations`, `/xq`, `/sea`, `/proposal/plex`, `/plex`, `/connect-your-ai` and `/make-your-shell`, phone-dark and desktop-light.

**For later, at David's word** (6 Dec 2026, kept at `thread:172.1`): 'We will probably consolidate all these bubble/buttons into one beach-button' ('with your AI', Share, Builder and the plex as one button); and the plex as an icon rather than words, 'eg dot for 0, small circle for 1, two same center circles for 2 etc.'
