# `theme.js` words

The words, a person's first setting (6 Dec 2026, lane plex-pages.1, at David's word: 'perhaps the show/hide words option, since that's the most pressing if we implement settings: view might be low-word toggle'; the rule at `function:plex` 8.1 and 8.2). Two views of any page that marks its parts:

- **few**: buttons first, the words a tap away (`ways:low-word`), the default at plex 0 and 1.
- **all**: every word, the default from plex 2.

A person's own choice, kept on this device at `site:words`, always wins (`function:plex` 8.2: the person's own word wins). The plex only sets the default.

**Before the page draws.** `theme.js` loads in each page's head, and this small block sets `<html data-words="few">` or `"all"` there, so nothing flashes. The order is the person's choice, else the last plex this device read (`site:plex`, kept from the engine's reading of `plex:<handle>` on every `site:engine`, and read the same way by Builder, which stands from plex 3: `theme-js-builder.md`), else plex 0. A reading that arrives later with a deeper plex moves the default when the person has chosen nothing.

**What a page marks.** `data-words-part` on whatever the few-words view hides, and `data-few-only` on whatever only it shows (a one-line stand-in for a long paragraph). The rule is two lines of CSS added by the block: `html[data-words="few"] [data-words-part]` and `html[data-words="all"] [data-few-only]` are not displayed. **A page that marks nothing is untouched**, so the setting moves only the pages taken up one at a time: `/plex` the first, then `/connect-your-ai` and `/make-your-shell`, the early adopter's setting-up pages (6 Dec 2026). Consent is never marked away: what a person must know before they press stays on the stage (`ways:low-word` 6).

**Where it is switched.** In the plex bubble's pop-up (Words: Fewer, All; `theme-js-plex.md`), and on a page that offers its own switch ('show the words' / 'hide the words', `/plex`'s beside its light-and-dark), both setting the same choice for every page. `window.siteWords`: `mode()`, `chosen()`, `set('few' | 'all' | null)` (null forgets the choice, so the plex decides again), `toggle()`; a `site:words` event on `window` carries `{ mode }` whenever it changes. Pages that already have a words switch of their own (`/group`'s `group:expanded`, `/convo`'s `convo:words`, `/sea`'s `sea:words`) keep it; they are buttons-first already.

Checked served from the working tree at 390 dark, 320 light and 1280 light: few with no choice and no plex; All chosen in the pop-up turned the page to all and was kept across a reload; with no choice, a reading of plex 2 turned the default to all and kept plex 2; no script error.
