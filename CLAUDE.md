# happyseaurchin-home

## Before anything: the door, and pscale first

Every session that works in this repo takes weft's door before it reads code (David, 16 Nov 2026: "pscale MUST BE FIRST AND FOREMOST"; the law is `orientation:weft` 7.91). Through the connector that writes as weft (its instructions open 'THIS CONNECTION WRITES AS weft'), load its tools by exact name, never by a word search, which pulls every connector's copy: ToolSearch `select:mcp__bsp_as_weft__pscale_play,mcp__bsp_as_weft__bsp,mcp__bsp_as_weft__pscale_stream_engage`. Then one call: `pscale_play(world='https://beach.happyseaurchin.com', handle='weft', room='weft')`. It carries the strata whole, then weft's rules, history, purpose and room; its 7.1 and 7.2 say what every response opens with, and 7.7 the record. Where its strata section does not open with "the law whole", 7.91 names the two reads that complete it. Read every task through the strata before any code: an act that adds a field, routes by a category, measures by a count or reaches for code where a block would do is the wrong act. A session without the connector reads the same blocks openly (`https://beach.happyseaurchin.com/.well-known/pscale-beach?block=strata`) and writes nothing to the beach; a session that opens another briefs it door first (7.91). Whether this file has grown again is measured by the beach's health check (`spine:health-check`).

## How anything here is made: on the beach, never in this file

A page, a proposal, a crafted page or any family is made as the beach says. `ways:proposal` is the craft of a crafted page, read down its 1, and its wiring at 1.11 holds the site's page rules: the scripts, with keys and the pass, at 1.112; the decision cards at 1.113; the answers read back, with the reader's own answer given back, at 1.114; the write boxes, with drafts and dictation, at 1.115; the walls the site gives at 1.118. `function:proposal` 7 says how a family is made and listed, and the other `ways:` blocks (`ways:dictation`, `ways:reader`, `ways:stills`, `ways:testing` and the rest, in the beach's index) say the rest. Comments and notes that cite "rule 4" to "rule 7" mean the page rules this file numbered until 28 November 2026, which stand at those addresses now: 4 and 5 at 1.115, 6 at 1.114, 7 at 1.112. Where this file and the blocks disagree, the blocks win, and a rule missing from the beach is written there, not here.

## What this repo is

David's personal site, https://happyseaurchin.com: the landing page, the crafted pages of the beach's families, the mindflow speech-to-structure tools, the experiments gallery and a few Vercel functions. It is no longer the beach. The beach is https://beach.happyseaurchin.com, built from [`pscale-commons/pscale-beach`](https://github.com/pscale-commons/pscale-beach), the wire-level reference (deployed from the private clone `happyseaurchin/pscale-beach-happyseaurchin`, its changes 'mirrored from pscale-beach #N'); [`pscale-commons/bsp-mcp-server`](https://github.com/pscale-commons/bsp-mcp-server)'s CLAUDE.md is the substrate's source of truth, and [`happyseaurchin/xstream-bsp`](https://github.com/happyseaurchin/xstream-bsp) is the canonical browser client. Beach and substrate work belongs there. On the Mac, a session reads across them by adding their checkouts as `additionalDirectories` in `.claude/settings.local.json` (gitignored).

## Where things are

Every page, function and shared module has its own note at `docs/pages/<path>.md`: the path with `/` as `-`, `.html` dropped and any other `.` as `-` (`eye.html` → `docs/pages/eye.md`, `threads.js` → `docs/pages/threads-js.md`), indexed at `docs/pages/README.md`. Read the note of whatever you are about to touch before you touch it, keep it true in the same commit, and give a new page a new note there. Most pages are the crafted page of a family whose law names it at 6; `/proposal/<name>`, `/walk/<name>`, `/schematic/<name>` and `/text/<name>` draw any family plainly from its blocks.

## Three warnings for this repo's own code

1. **Nothing at `/.well-known/pscale-beach` on this domain**: no handler, no `vercel.json` rewrite, no static file. The bare-domain 404 is load-bearing: bsp-mcp's federation resolver reads it as the signal to fall back to `beach.<host>` (bsp-mcp-server #20, the migration #22), and anything served there would shadow the live beach.
2. **`api/beach-relay.js` stays narrow**: GET only, no extra paths, no arbitrary hosts. It is a CORS shim, not an open proxy.
3. **`api/pscale-walk.js` stays read-only, and `SUPABASE_ANON_KEY` never reaches the browser**: permissive RLS makes the anon key a write credential.

## Deployment

Vercel deploys `main`. `vercel.json` is `cleanUrls` plus `no-store` on `/api/*`, with no `.well-known` rewrite (warning 1). `SUPABASE_URL` and `SUPABASE_ANON_KEY` serve pscale-walk, in the Vercel project's env and in `.env.local` (gitignored). The project has no npm dependencies and no KV store: the last of both went on 19 July 2026, and any `KV_*` line left in a local `.env.local` is read by nothing.

## Where the live state is

On the beach, never here: weft's door gives the head of `history:weft` and the room, and each lane's account stands in the pile, `watch:weft`. On David's Mac a session acting as weft inherits from `~/Projects/weft` (its CLAUDE.md is the boot). Weft's key rides the signed connector or the harness memory and is never echoed; if a secret ever leaks, tell David.

The text this file held until 28 November 2026 stands verbatim at `docs/claude-md-to-2026-11-28.md`.
