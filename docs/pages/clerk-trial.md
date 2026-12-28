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

- periwinkle, the beach's hermitcrab, by default. This came on 1 Dec 2026 at David's word ('can I make use of … periwinkle the hermitcrab?', lane clerk-pages.1), and replaced keel's site relay, which was never built.
  - The page sends the clerk's instruction and every staged line as one visitor's voice to periwinkle's own door: `POST https://www.hermitcrab.me/api/door {act: 'say', name: 'periwinkle', words, by}`.
  - periwinkle answers in its room, `pool:periwinkle`, on its own key and within its dial at `wake:periwinkle` (a daily cap and a cooldown per ringer). It answers a visitor on Haiku (`invocation:periwinkle` 1.1).
  - The page tidies the answer into the tree and says it into the presser's own mirror as `clerk: periwinkle, the beach’s hermitcrab (<model>)`.
  - A long room's lines are cut evenly, so the voice stays within 3,500 characters.
  - Where the door does not answer, the page gives its reason and offers the other two choices.
- The presser's own key (Haiku 5.5 by default, or Sonnet 5.5), kept wrapped, called from the browser and paid by that key alone.
- A line to paste into the presser's own Claude with the beach connected, whose snapshot lands in their own mirror.

The live letters travel on the beach's room plug, `https://beach.happyseaurchin.com/button/room.js`, the relay its games play on. This came on 1 Dec 2026 at David's word ('there's a relay in games … why can't we use that'), and replaced keel's `window.CLERK_VAPOUR` Supabase channel. No key and no realtime project are needed.

- Everyone on the page is in one room, `pool:clerk-trial`.
- The room's people are introduced over the beach: its liquid, `liquid:pool:clerk-trial`, one slot a person. The beach could instead name a realtime wire at its `settings` 1.3 and 1.4, but it does not yet.
- After that they send to each other directly, through the beach's TURN (`settings` 1.5) where a pair cannot meet otherwise, or else carried by the wire.
- Each message says its rung: `here` carries who it is and the rung, `vapour` the letters, and `stir` follows a line, a snapshot or a like. So a rung keeps its own letters, and who is here is read per rung.
- Through the wire, letters go at most every second and a half; directly, at typing speed.
- Nothing that crosses the room is kept, and the plug blanks a person's slot when their page leaves.

Wiring: it loads `theme.js` (its own ◐ at `#btn-theme`, and `siteKeys`), the beach's `voice.js` (`beachVoice.enter` for a name, `beachVoice.say` for every line, snapshot and like) and its `room.js` (the live letters). It follows its family (`siteLive.follow`, `theme-js-sitelive.md`; every eight seconds until 28 Dec 2026), so a line shows within a couple of seconds while the page is shown.

Checked by weft (lane clerk-pages.1), served from the working tree. `smoke-door` passed 4 of 4 at a phone in the dark and a desktop in the light. End to end in Chromium at 390 dark, with `voice.js` stubbed, `/api/mirrors` a fixture and the Anthropic call answered locally, so nothing was written to the beach:

- come in with a name;
- give a key, kept wrapped (92 characters in `localStorage`, never the key itself), the box showing dots;
- press snapshot through that key, and see it said into the presser's own mirror at 1.21;
- reload, and see the key read back and reach the clerk again;
- Forget, and see the key removed.

There was no script error (the only failed reads were the made-up name's own mirror, which the beach rightly answers 404) and no sideways scroll.

Checked again for the room plug and periwinkle (the same lane, the same day). First, two browsers on the real room plug against the live beach, with `voice.js` stubbed:

- they came into one room and each saw who was on its rung;
- letters passed between them in about three seconds, through the wire, because a direct pair cannot open inside the test's container;
- a rung kept its own letters;
- the only beach writes were the room's liquid, and the test's two slots were cleared afterwards.

Then with periwinkle's door stubbed, so nothing was spent:

- periwinkle was the default clerk, asked as a visitor with every staged line;
- its answer was said into the presser's mirror at 1.21 as the snapshot;
- a door that would not answer gave its reason;
- a room of 21 was kept to 3,245 characters with every name in it.

`smoke-door` passed 4 of 4 with the room plug on the page.
