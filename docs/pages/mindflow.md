# `mindflow/`

speech-to-structure tools (see below)

### mindflow/ tools

Each subdirectory is a standalone static page; shared walkers live at `mindflow/bsp.js`, `bsp-star.js`, `zand.js`, `pscale-to-gingko.js`. byok and explorer load no `theme.js`, so the Anthropic key a person brings is kept by `mindflow/key.js` (5 Nov 2026): wrapped under the beach's own keeping (`button/seal.js` keep), a key kept plain before wrapped on load and its plain copy gone, as `siteKeys` keeps the site's.

Most ask for their files by bare names, so they hold together only at an address with a slash, `/mindflow/editor/`: `vercel.json` sends `/mindflow` and the nine that need it there (29 Dec 2026), and a new tool like them joins that row. `live` says `<base href>` instead, and `reflection` and `torus` ask for nothing by a bare name.

- **basic** — free word cloud from speech
- **byok** — bring-your-own Anthropic key; LLM concept extraction into the cloud
- **explorer** — navigate pscale block topology; load a block or compile one live from speech
- **editor** — pscale JSON editor; document & column views, star rendering, 0-form toggle for sunztone v5
- **zand-editor** — ztone editor (digit `0` is voicing, the sunztone v5 successor format); floor-aware addresses; walk modes free/spindle/ring/disc/point
- **filmstrip** — kernel API-log viewer (C/B/A loops); includes `producer.js` for capturing LLM I/O as frames
- **zand-filmstrip** — agent-loop wake viewer (γ, edits, currents, faces); sibling of zand-editor
- **filmstrip-3d** — context window as a 3D landscape; renders whole beach surfaces via `/api/beach-relay`; the landing page's "Thornkeep" entry is a bookmark into it with the Thornkeep shelf pre-loaded
- **live** — Mindflow Live, what a talk says as live images behind the speaker: a cloud of the words said, growing with how often and fading with how long ago, each idea in the catalogue (`catalogue.json`) drawn as a motif lifted from the films in `/animations` (`cloud.js`, `motifs/`), the phrase just said as a quiet caption; or, with `?mode=films`, one whole film at a time chosen from the words. `/presentation`'s stage frames it beside each part with `?live=` (L toggles it, presentation.md). It hears from one of three sources. `?source=wss://…` follows the Mac: verso's host hears a phone through whisper, and Haiku composes pictures. `?listen` uses this computer's own microphone (Chrome's recogniser), by keywords alone. Since 11 Dec 2026 (lane convo-view.1, at David's word: "I'm wondering if we could hook that up through the Convo. So you could tap on it and then you can see the presentation"), `?talk=<words>` follows a Convo talk from the beach. It reads every voice's mirror (`function:convo` 5) as the talk's law names them at 1 and 4, so one phone at a table and several, apart or together, are all drawn (`talkCycle`). Each line is heard once, in the order said, with every read a 304 while nothing has changed: every 1.5 s while the talk records, 8 s while it is paused. Arriving, the last two minutes said seed the images quietly; lines that land together are captioned in turn, each held 1.2 s, so every voice is seen. A talk not yet begun is waited for. No microphone is on that screen. A private talk (25 Dec 2026, `convo-seal-js.md`) is opened there with its key: the one `/convo` around the frame holds, the one after the `#` of the address (`/convo`'s own link adds it as it is pressed), or the one typed into the box shown in the images' place; the page keeps none, so opened again it asks again. `&replay` plays a talk from its start at its own pace, a silence kept to six seconds at most (`&speed=N`, N times faster). `&framed` is /convo's frame over the recorder (its 'images', convo.md): it takes each line that phone writes at once (`{convo: 'landed', block}`), and Escape closes it (`{convo: 'images-close'}`). On /presentation's stage the same images take `/presentation?stage&live=%2Fmindflow%2Flive%2F%3Ftalk%3D<words>`.

Foundry → public: tools iterate here; stable versions are mirrored to `pscale-commons/dev-tools`.
