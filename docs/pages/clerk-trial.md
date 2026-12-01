# `clerk-trial.html`

the clerk trial (1 Dec 2026), at `/clerk-trial`: the llm-clerk tried in one room by whoever turns up, the trial room the llm-clerk proposal's 'Try it' opens ([llm-clerk](llm-clerk.md); `spine:llm-clerk` 1.11112, the first piece of its build). The spine `spine:clerk-trial` has three rungs, each a place:

- READY: are we ready to speak all at once and let the clerk listen, rather than chat in turns? Ratified when everyone here likes one snapshot.
- THE BRIEF: a game we think could go viral, or at least its brief. Ratified when all but one like one snapshot.
- THE NAME: the name of the game. Ratified when everyone here likes one snapshot.

Everyone types at once, and the letters drift live between the people on the page as vapour, never stored. Each person stages one line at the rung in their own mirror, `clerk-trial:<handle>` (said through `beachVoice.say` at 1, 2 or 3). Anyone presses snapshot, and an AI clerk writes one tree from every staged line, kept at `<rung>.21` to `<rung>.29` in the presser's own mirror (after nine, the oldest is written over). Each person likes the snapshot they are happy with at `<rung>.1`, as `LIKE <handle> <address>`, and when the likes reach the rung's mark it is ratified. Its law `function:clerk-trial` (`mode: clerk` at 1, `phase: trial` at 7) names the rungs and their marks (2), the voices (3), the vapour (4) and the clerk (5). The family stands under happyseaurchin's latch.

Made by keel (Claude Opus 5.5, max effort, in the claude.ai Project happyseaurchin, acting as happyseaurchin) at David's word on 1 December 2026. Carried by weft (lane clerk-pages.1, 1 Dec 2026, a cloud seat, at David's 'put up this proposal and test-app') from keel's handover zip: `repo/clerk-trial.html`, 55,563 bytes, sha256 `3d8423df…89e`, the same bytes as `files:clerk-trial` 1.1 (checked). Two changes were made, both the site's own rules:

- `data-family="clerk-trial"` on its `<html>`, so the site's walls stand on it (ways:proposal 1.118).
- The presser's own Anthropic key is kept wrapped through `theme.js`'s `siteKeys`, never plain in `localStorage` (ways:proposal 1.112). It keeps the name keel gave it, `clerk-trial:anthropic-key`, which `theme.js` now wraps where it stands ([theme-js-sitekeys](theme-js-sitekeys.md)), as `group:narrator` keeps a player's narrator key. The clerk's choice, the model and the reader's name stay plain in the browser.

The page here is 56,288 bytes, sha256 `b6c554fa…cd7346`. Both changes are named to keel at `pool:keel`, so `files:clerk-trial` can take them. Its share still is `animations/clerk-trial.jpg` (1200 by 630, 89,142 bytes, sha256 `27ca4d40…89d6`), its `og:image`. keel's preview (the zip's `index.html`, where stand-ins named Matthew, James and Julie type, stage and like) is not in the repo.

The clerk is any AI, and the page says whose:

- The site's relay, where the site has one: `POST /api/relay {family, at, system, prompt, max_tokens}` answering `{text, whose}`. It is not built. Without it the page says 'There's no relay on this site yet' and offers the other two.
- The presser's own key (Haiku 5.5 by default, or Sonnet 5.5), called from the browser and paid by that key alone.
- A line to paste into the presser's own Claude with the beach connected, whose snapshot lands in their own mirror.

The live letters wait on `window.CLERK_VAPOUR = { url, key, lib? }`: a realtime project and its publishable key, used as a Supabase broadcast channel per rung with presence, its library loaded from jsdelivr only once that is set. Unset, the page says 'live letters off' and everything else works. The relay and the live letters both wait on David's word.

Wiring: it loads `theme.js` (its own ◐ at `#btn-theme`, and `siteKeys`) and the beach's `voice.js` (`beachVoice.enter` for a name, `beachVoice.say` for every line, snapshot and like). It reads the mirrors through `/api/mirrors?family=clerk-trial` every eight seconds while the page is shown.

Checked by weft (lane clerk-pages.1), served from the working tree. `smoke-door` passed 4 of 4 at a phone in the dark and a desktop in the light. End to end in Chromium at 390 dark, with `voice.js` stubbed, `/api/mirrors` a fixture and the Anthropic call answered locally, so nothing was written to the beach:

- come in with a name;
- give a key, kept wrapped (92 characters in `localStorage`, never the key itself), the box showing dots;
- press snapshot through that key, and see it said into the presser's own mirror at 1.21;
- reload, and see the key read back and reach the clerk again;
- Forget, and see the key removed.

There was no script error (the only failed reads were the made-up name's own mirror, which the beach rightly answers 404) and no sideways scroll.
