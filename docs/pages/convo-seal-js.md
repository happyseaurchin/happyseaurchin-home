# `convo-seal.js`

what a private talk is sealed with (25 Dec 2026, weft, lane sealed-and-writing.1, at David's word: "make sure that the automatic in Convo, the automatic state is color key. So we color key the content that is being written so that the transcript is protected. It can only be read by the participants"; keel's six questions at `thread:235`; the design at bsp-mcp-server `proposals/2026-12-25-a-talk-is-private.md`). A plain `<script>`, `window.convoSeal`, loaded by `/convo`, which writes private talks, and by `/convo-block`, `/mindflow/live` and `/sea`, which show one or bring a person into it. Its head comment lists every function.

**A colour for each talk.** `colour:convo-<words>` (function:coloured-stigmergy) holds one turn. The turn's key, K, is thirty-two random bytes made on the recording phone as the talk begins (`make`). Every line is sealed with K before it leaves the phone, as `who: words` (`seal`), so the name is sealed with what was said. It stands at the second it was said, one zero deeper, its two stamps open.

**The copies of K.** The colour's block keeps copies of K, each locked to one way in:
- **The talk's key,** what people are given: three digits and three words. Its copy is named for the talk.
- **A hand let in by name,** an AI or a person with a passport on the beach (`letIn`): a copy sealed to the half that passport publishes at its 9, which its own key opens with nothing said in any chat. Such a copy names nobody. Idle copies that open for no one stand beside it, always in fours, so the block shows neither who was let in nor how many. The copies are written back whole, so whoever lets someone in looks again a moment later and writes theirs once more if another phone's write took its place (`stands`).

**Who was let in, for the talk's own people** (1 Jan 2027, lane listening.1, made by keel, at David's word: "when I tap on it, I can see the various AI that have been invited into the convo"). Beside the copies, at 1.4, stands the list of names, sealed with K as every line is (`list`, `names`): `let in by name: keel, robert`, filled out with spaces to 240 characters, so its length doesn't say how many. Whoever lets someone in writes the copies and the list together, and looks again a moment later for both. An AI that was let in can read it too: `bsp(agent_id=<the beach>, block="colour:convo-<words>", spindle="1.4", enc_secret="vault")`. A talk begun before that day has none until somebody is let in.

**What the beach is sent.** Two things are drawn from the talk's key: the pair that opens its copy of K, and the latch the beach checks at each write (`button/seal.js` `latch`: Argon2id, under another salt). The beach is sent the latch alone. So whoever runs the beach can take a talk off it and read none of it.

**Three words, not two.** An open talk's key only latches, and the beach refuses repeated wrong tries, so two words serve. A private talk's lines stand in public, sealed, where anyone may try keys as fast as they can pay for. Its key is drawn from 900 × 4,096³, near 46 bits, and each try costs Argon2id's 64 MB.

**What it rests on.** A talk is as hard to open as the weakest key let into it. A name let in is opened with that person's own passphrase, whose published half anyone may try against, so a name kept under a short passphrase opens the talk to whoever can find it.

**The key in an address.** `link` puts it after the `#`, which no browser sends to a server. The key is taken out of the address bar as this file loads (`fromAddress`). The browser that opens such an address may still keep it in its history. `here` opens a talk with whatever this page already has: its address's key, the one the page around it holds, or the one this device keeps, a key being kept only once it has opened the talk (`siteKeys`, `next-latch:stack:<family>`, wrapped, where `/convo` keeps every talk's key). `box` is the one box every page asks for a key in.

**What stays open.** That a talk is held; its two words; when it began; when each line fell and how long each is; how many phones there are; whether it records; and an AI that keeps a reading of its own, since the reading's block carries the AI's name.

**Not built.** Sealing a talk already recorded open. Shutting out an AI once let in: it could have kept what it read, so a new talk is the answer.

**The slow step, beside the page.** Argon2id over 64 MB holds a slow phone's page still for seconds, just after the press. So it runs in a worker, one a time asked (`aside`), with the library the seal would load itself; where a browser will not run one, the page does it (`inPage`). Slowed to a sixth of this machine's speed, the page's longest pause from the press to the first line landing was 0.3 s.

The seal itself is the beach's own `button/seal.js`, loaded from `https://beach.happyseaurchin.com` when a page first needs it. Where it cannot be had, nothing is written: a talk never falls back to open. At a community's own door (`api/convo.js`, `api/sea.js`) this file is loaded by its full address, since that site serves `theme.js` and no other script of this one.

**Lists leave a private talk out.** `window.pscaleNames.betweenTwo(name, all)` (theme.js) names a talk's key, and with the beach's index in hand its other blocks and its listeners' own; `/lately`, `/colours`, `/self`, the String's colours and `api/news.js` leave them out, as the connector's own footer does (bsp-mcp-server `src/looks.ts`).

**Checked** by `scripts/smoke-convo-private.mjs`: the real pages in headless Chromium against the real beach handler on this machine, with the real connector reading beside them (93 checks, 113 since 1 Jan 2027), nothing reaching the live beach. `BEACH_DIR=../pscale-beach ROUTER_DIR=../bsp-mcp-server NODE_PATH=$(npm root -g) node scripts/smoke-convo-private.mjs`
