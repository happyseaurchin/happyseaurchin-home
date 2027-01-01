# `alive.js`

Whether a recording somebody left is still there, and still the one they left (1 Jan 2027, lane listening.1, made by keel, at David's question: "Notes of audio/video -- will they show if the attached things are alive/dead, or will this need to be done by some kind of beach crab? Checks is something's have changed?"; the law at `function:voice-note` 3). `window.alive`, a plain `<script>`. Loaded by `/world-premiere`, and by `/sea` at the first voice note it makes or shows.

The beach holds a line and its maker keeps the recording, so the line can outlive it. Nothing goes round to look: a page asks as somebody looks, in two steps.

1. **Its keeper's word**, as a row or a player is drawn: `ask(link)`, from `/api/alive` (`api.md`), which reads headers alone. `here`, `closed`, `gone` or `unknown`, and the size in bytes where the keeper says it. `says(answer, print)` adds `changed`, where that size isn't the line's; `words(…)` puts it plainly ("its sound has gone"). One answer serves everybody for five minutes; `ask(link, true)` asks again now, for somebody who has just shared a file.
2. **The recording itself**, as it's played: `get(answer, print)` takes it straight from its keeper to the listener's device, with no cookie and no referrer, and holds its SHA-256 against the line's. `same` is true, false, or null where the line has no fingerprint. One byte changed is seen, even where the size is the same. Google lets any page read a shared file this way (`access-control-allow-origin` on `drive.usercontent.google.com`, seen live that evening); where a keeper doesn't, `/api/alive` gives no `play` and the page falls back to `frame(link)`, the keeper's own player.

`print(line)` reads `sha256:<hex> · <bytes> bytes · <type>`; `frame(link, seconds)` gives Drive's preview or YouTube's privacy-enhanced embed, and stood in `world-premiere.html` until this day.

**Checked** by `scripts/check-alive.mjs` (the function) and `scripts/smoke-voice-note.mjs` (this module in the sea: there, one byte changed, another size, not shared, gone); `/world-premiere` the same way on keel's machine. On the live beach that evening: David's first look at The sphere of mind is there and its size is its line's; his first look at the Constellation of the maths isn't shared.
