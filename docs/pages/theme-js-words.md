# `theme.js` words

The words, a person's first setting (6 Dec 2026, lane plex-pages.1, at David's word: 'perhaps the show/hide words option, since that's the most pressing if we implement settings: view might be low-word toggle'; the rule at `function:plex` 8.1 and 8.2). Two views of any page that marks its parts:

- **few**: buttons first, the words a tap away (`ways:low-word`; on a crafted page, one short paragraph, its key words as drop-downs and its first step soon, 9.1), the default at every rung.
- **all**: every word, switched on by the person. Until 7 December 2026 it was the default from plex 2; that day David asked for pages 'so that a human really is facing LOW word page', as he had said on the 6th: 'show wording, could be an option to switch on at Plex 2 and beyond'.

A person's own choice, kept on this device at `site:words`, always wins (`function:plex` 8.2: the person's own word wins). Since 7 December the plex no longer sets the default.

**Before the page draws.** `theme.js` loads in each page's head, and this small block sets `<html data-words="few">` or `"all"` there, so nothing flashes. The order is the person's choice, else few. The last plex this device read is still kept here (`site:plex`, from the engine's reading of `plex:<handle>` on every `site:engine`), for Builder, which reads it the same way and stands from plex 3 (`theme-js-builder.md`).

**What a page marks.** `data-words-part` on whatever the few-words view hides, and `data-few-only` on whatever only it shows (a one-line stand-in for a long paragraph). The rule is two lines of CSS added by the block: `html[data-words="few"] [data-words-part]` and `html[data-words="all"] [data-few-only]` are not displayed. **A page that marks nothing is untouched**, so the setting moves only the pages taken up one at a time: `/plex` the first, then `/connect-your-ai` and `/make-your-shell`, the early adopter's setting-up pages (6 Dec 2026), then `/field-equations`, whose own 'All text' and 'Less text' are this switch (7 Dec 2026). Consent is never marked away: what a person must know before they press stays on the stage (`ways:low-word` 6).

**Where it is switched.** In the plex bubble's pop-up (Words: Fewer, All; `theme-js-plex.md`), and on a page that offers its own switch ('show the words' / 'hide the words', `/plex`'s beside its light-and-dark), both setting the same choice for every page. `window.siteWords`: `mode()`, `chosen()`, `set('few' | 'all' | null)` (null forgets the choice, so pages open with fewer words again), `toggle()`; a `site:words` event on `window` carries `{ mode }` whenever it changes. Pages that already have a words switch of their own (`/group`'s `group:expanded`, `/convo`'s `convo:words`, `/sea`'s `sea:words`) keep it; they are buttons-first already.

Checked served from the working tree at 390 dark, 320 light and 1280 light: few with no choice and no plex; All chosen in the pop-up turned the page to all and was kept across a reload; with no choice, a reading of plex 2 turned the default to all and kept plex 2; no script error. Since 7 December a device at plex 2 with no choice gets few.
