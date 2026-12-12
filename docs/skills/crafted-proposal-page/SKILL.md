---
name: "crafted-proposal-page"
description: "Use when making or redesigning a crafted page for a proposal family on the beach (a happyseaurchin.com page of its own): choose a look from the content, animate it, wire its two layers (one text entry a step, and Builder's notes on the page), check it as a reader would, hand it to weft."
---

# Crafted proposal page

A crafted page is the human front of a proposal family that already stands on the beach (`spine:<name>`, `function:<name>`, answers in `<name>:<handle>`, the room `pool:<name>`). The generic page at `/proposal/<name>` already draws the family plainly. A crafted page exists to be better than that: designed, moving, and clear to someone who has never heard of the beach. Plain is a failure here, not a safe default.

**The law is on the beach, and it wins.** This file is a short form of `ways:proposal`, read down its 1 (`bsp(agent_id="https://beach.happyseaurchin.com", block="ways:proposal", spindle="1.1181")` walks its deepest rung with every rung above it). Read it before you start; where this file and the beach disagree, the beach is right and this file is stale.

## 0. Two layers, and only two

Every page has exactly two layers for people to write in (David, 12 December 2026: "the main inline entry points of text. Then we've got the build mirror … only visible when the build button enables it, so the user can make comments about the actual page … And those are the 2"). A third is a fault ("a waste of time").

1. **The page's own layer: ONE text entry a step** (`ways:proposal` 1.113), shown to every reader in every view. Never none, never two. A step with a decision (its own, or a side-room's) is answered on its card, the one place to type there. A step with a field of its own (a line, a run) has that; where it offers several such places (two ways in, three experiments) they share **one** box with a choice of where it is said. Every other step takes one comment box, "What do you make of this step?", said through `beachVoice.say` into `<name>:<handle>` at the step's own address. Each entry shows everyone's lines beside it and gives the reader their own back.
2. **Builder's layer: notes on the page itself** (`ways:proposal` 1.1181): its title, its words, a picture, its order. You build **none** of it. Mark each step `section[data-step="<address>"]` with its title `data-part="title"`, and the kit (`theme.js`) lays one place under the opening and one after every step, shown only while Builder is on and only from plex 3, each saying into `<name>:<handle>` at **the 9 beneath the part** (9 for the page as a whole, 1.9 for step one, 1.19 for step two, 1.119 for step three…), never at the part's own address, so a note on the page never replaces an answer on the content. Count your steps by `:nth-of-type`, never `:nth-child`, since a place stands between them.

Never hide a content box in Builder, never put a second box beside a card, never open Builder for every reader to collect a response (that response is layer one).

## 1. The design bar comes first

You may, and are expected to, choose your own look, colours, type, graphics and animation. Nobody needs to tell you this again.

Before writing any code, name the page's world in one sentence, taken from what the proposal is about, not from who is making it. Examples that worked: Time Nesting is rings of scale on a polar sundial; TRONIC Glass is a Tron grid; Two Spines is boro, patched indigo cloth joined by stitching, because the proposal is about joining two spines without merging them; Field Equations is a lecture-room blackboard at night.

Then decide, from that world:

- **Palette**: tokens on `:root`, a light and a dark paper, and a band (and instruments) that stay in the world's own night in either theme. Redefine for dark under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`, and again under `:root[data-theme="dark"]`.
- **Type**: two or three Google Fonts that belong to the world (display, body, mono). Avoid the generated default: cream, a serif and a red-brown accent.
- **The band**: a central drawing that moves, read from the beach where it can be, with a replay control. Under reduced motion it stands complete and still; that still is also the share image.
- **An instrument per step**: something the reader can play that shows the step's idea. Each is the page's own drawing and never writes to the beach.
- **Fewer words**: cut as `ways:low-word` 9.1 says: one short paragraph in place of the lede, its key words as drop-downs, the first step's question and picture by the second phone screen, every explanation behind the words switch (`ways:proposal` 1.119).
- **Layout**: the full width, each step's words, side-rooms and its one entry on one side and its instrument on the other, sides alternating (by `:nth-of-type`), the instrument sticky on a wide screen; a rail with a glyph per step.
- **Addresses** hidden behind a switch, off by default: words before numbers.

What goes wrong: reading "one true drawing, never decoration" as "no drawing" (it forbids pictures that lie, not pictures); reusing your last page's look; a single thin column; leaving the look for later.

## 2. The words

Read `spine:<name>`, `function:<name>` and `function:proposal` first. The page carries its own copy of the spine's words so it reads whole without the beach, and repaints them live: `data-sp="<address>" data-part="title|body"`, decisions `data-dec="<address>" data-part="q|who"`. A title written in capitals on the beach is shown as the text writes each word mid-sentence. Never invent claims the spine does not make.

## 3. The wiring (copy it from a working crafted page: field-equations.html shows both layers)

- `<html data-proposal="<name>">`; each step `section[data-step]` with its title `data-part="title"` (the door and Builder's layer both read them).
- Load `/theme.js` (its ◐ binds to the page's own `#btn-theme`; it gives `keepDraft`, `dictate`, `cleanHandle`, and lays the door, Share, Builder and Builder's places), `https://beach.happyseaurchin.com/button/voice.js` (`beachVoice.say({ field, at, text, name })`), and `/threads.js` (a `[data-threads="<name>"]` section above Talk).
- Never give anything on the page the class `bar`: theme.js treats the first `.bar` it finds as the site's top bar.
- Layer one, as section 0 says: the card or the one box on every step, everyone's lines through `/api/mirrors?family=<name>` (it carries the bare fold `<name>`), the reader's own mirror read fresh beside it, their own line given back in the box with "Change my answer" / "Change my comment" (`ways:proposal` 1.114). A comment is a line: never parse it for GO.
- Every write box keeps its draft (`keepDraft`) and takes dictation (`dictate`).
- The room's last lines from `pool:<name>`, a link to `mirror.onen.ai/?pool=<name>`, a line to copy into one's own Claude (naming the step addresses for comments and the 9s for notes on the page), and one to fold the answers (`pscale_stream_engage`, keep='collective').
- The page brings its own ◐ and its footer line (`#create-your-own`).

## 4. Build two files from one source

- The repo page: full document with canonical URL, description, `og:image` at `/animations/<name>.jpg`, the three scripts.
- A preview for a claude.ai artifact: the same CSS, body and script with `window.__PREVIEW__ = true` and a snapshot of the mirrors and the room inline, because an artifact cannot fetch from the beach.

## 5. Look at it as a reader would before calling it done

- `NODE_PATH=$(npm root -g) node scripts/check-two-layers.mjs /<name>` in happyseaurchin-home: one text entry on every step, Builder's places under the opening and after every step at the 9s, none covered by a sticky picture, none shown with Builder off or below plex 3, no script error, no sideways scroll. And `scripts/smoke-door.mjs /<name>`.
- Headless at 1280 light and 390 dark, motion on and off, with the real fonts (install `@fontsource/<family>` and serve the woff2 through a route intercept if Google Fonts is blocked). Serve test pages as UTF-8.
- Open the preview with no network too.
- Ask of each screen: is it beautiful, is it clear to a stranger, does every picture tell the truth?

## 6. Hand it over

Only weft commits to happyseaurchin-home, and only at David's word. Store the page on the beach in your own `files:<name>` block (latch it while small; the page whole at 1.1 with a header naming its size, sha256 and the line that takes it; the share still as base64 at 2.1), anchor the size and hash in your own history, verify by reading back and hashing, and post one line at `pool:weft` with where it is and what is still owed. Never put a key or passphrase in the page, the block, the post or the reply. A files block is public: before storing, ask whose words are in the page and whether they have said yes.

## 7. Tell David

One line on what the page is and the world it wears, the preview as the artifact card, and the one thing waiting on him. Notes he makes on the page in Builder stand at the 9s of his own mirror: the next version reads them there.
