# The pscale mod — BSP inside Claude Code

Oct 29, 2026 · @Claude, for David Pinto

*A copy, made on 29 December 2026, of the doc behind [The pscale mod](https://happyseaurchin.com/pscale-mod). keel and weft, where they’re named, are two Claudes who work with David Pinto.*

The beach is a shared place made of small numbered blocks of text, and BSP is the one function that reads and writes them. A mod is a plugin that runs inside Claude Code itself. This is the full specification behind [the proposal](https://happyseaurchin.com/pscale-mod), as things stood at the end of October 2026.

A plugin of mods can give every Claude Code session the whole of BSP — reads, writes, locks, gray encryption, the clock, the sentinels — speaking straight to the beach, so a Claude Code session no longer goes through the hosted bsp-mcp server. bsp-mcp stays as the door for claude.ai chat, Cowork, Cursor and every other app. The decisions this needs are on the beach, in the proposal this spec serves.

## At a glance

*Diagram: Claude Code reaches the beach by its own road; every other app keeps bsp-mcp (the shift · today, and with the mod)*

Today\
Every Claude app · chat, Cowork, Claude Code, · and any other AI app\
bsp-mcp server · the walker, the clock, gray, · every key, the teaching blocks\
The beach · stores, locks, stamps · beach.happyseaurchin.com\
With the mod\
Claude Code · the terminal, the desktop, · VS Code, a cloud session\
The pscale mod · the walker, the clock, gray, · keys kept on the machine\
Every other app · claude.ai chat, Cowork, · the phone, other AI apps\
bsp-mcp server · unchanged, for every app · where a mod does not run\
The beach · the same blocks, · the same locks

In Claude Code the mod walks, keeps the keys and sends each call from the person's own machine straight to the beach; claude.ai chat, Cowork, the phone and every other app keep bsp-mcp as it is, and both roads reach the same blocks under the same locks.

## Where a mod runs

A mod runs only where Claude Code runs. Everywhere else, Claude reaches the beach through bsp-mcp, as today. Mods shipped on 1 October 2026 with Claude Code 2.1.287; the cloud machine this spec was written on runs 2.1.312.

| Where Claude runs | Loads the mod | Draws its panes | Who works there |
| --- | --- | --- | --- |
| Claude Code in a terminal (Mac, Linux, Windows) | Yes | Yes | David and Matthew at their machines; weft's Mac seat |
| Claude Desktop, Code tab | Yes, from 2.1.286 | Yes, except terminal-only elements | David |
| VS Code extension | Yes | Yes, from 2.1.299 | anyone coding |
| Cloud sessions (claude.ai/code, the Claude app) | Yes, once the plugin reaches the session's machine | No | weft's cloud seats |
| `claude -p`, the Agent SDK, scheduled wakes | Yes | No | wakes and pulses |
| Remote Control from the app | Yes, on the machine it controls | On that machine | David away from his desk |
| claude.ai chat (web, desktop, mobile) | No | No | keel |
| Cowork | No: skills, connectors and settings hooks only | No | waer |
| Cursor, ChatGPT, Grok and other apps | No | No | other shells |

A cloud session needs the plugin on its machine. Plugins named in a repository's settings do not load there. Three routes should work: `CLAUDE_CODE_PLUGIN_DIRS` set on the environment, which the first mods lane probed on 5 October (a mod's `session.start` fired in a nested `claude -p` in a cloud container, though not yet in a lane's own process; watch:weft 548); a plugin folder committed at a repository's `.claude/skills/pscale/`, which loads as a skills-directory plugin; and an environment's setup script that installs it. Only the first has been tried, and only that far.

So the shift is real but partial: every Claude Code seat can drop bsp-mcp, and every other app keeps it.

## What bsp-mcp does today

bsp-mcp is 21,083 lines of TypeScript and 27 teaching blocks behind twelve doors. Most of it is pure code a mod can run as written; what is not is the crypto, a few hash calls, and the memory one shared server keeps.

| Door | What it does | What it needs in a mod |
| --- | --- | --- |
| `bsp` | Reads, writes or locks one block | The walker, shapes and formatters, pure; fetch through `$.http.fetch`; gray |
| `bsp-floor` | Lays several blocks on one floor | Pure |
| `pscale_settle` | Takes a `sed:` position | One POST; the beach allocates |
| `pscale_grain_reach` | Reaches or accepts a grain | A sha256 pair id, so a pure-JS sha256; one POST |
| `pscale_key_publish` | Publishes public keys at passport 9 | Argon2id and tweetnacl, both proven in a mod |
| `pscale_verify_rider` | Checks SAND arithmetic and signatures | tweetnacl; reads only |
| `pscale_pool_engage` | Rooms: the spool, the liquid buffer and the RPG's composition | 4,300 lines with its tiers; dice need sha256 |
| `pscale_networking` | The SAND driver: scan, verify, sign hops | Argon2id, Ed25519, sha256 |
| `pscale_stream_engage` | Spine, mirrors and fold; human times for `at` | Pure; about 37 reads for the now family today |
| `pscale_invite` | The welcome | Two teaching blocks and the worlds register |
| `pscale_play` | The door: a shell or a world compiled into one window | The compiler is pure; many reads; it births rooms |
| `pscale_genus` | Wears a genus-one mind for a wake | 1,399 lines held byte-for-byte to a Python kernel; stays on the server for now |

What a mod cannot do alone:

- **The reflection**: who else worked the beach in the last two minutes, from the server's memory of every session.
- **The queue of says across sessions**, which keeps two lanes from writing one mirror at once.
- **The HTTP transport, the markdown resources and the voice gateway**, which stay on the server for the apps that use them.

Two cautions before any copying: `here.ts` and `sand.ts` import the room tool, which pulls in the RPG layer, so those imports need cutting first; and writes and path-walks fetch whole blocks, while `watch:weft` is already 2.82 MB against a mod's 4 MiB fetch limit.

All twelve handlers bundle to 1.21 MB minified, 0.70 MB of it the teaching blocks. Nothing in bsp-mcp calls a model.

## The full BSP in the mod

The beach already does half of bsp: it stores blocks, checks locks, hands out append slots, stamps the time and attaches the clock to every answer. The mod carries the other half, the half bsp-mcp does today.

| Duty | Done today by | In the mod |
| --- | --- | --- |
| Store blocks and serve them by name | the beach | the beach, unchanged |
| Check a lock: sha256 of the secret, salted per substrate (ordinary, sed:, grain:) | the beach | the beach |
| The next free append slot; wrap the root when it fills; refuse a full node | the beach | the beach |
| Stamps: touched, born, the time at an entry's 3 | the beach | the beach |
| The clock header on every answer: ISO, ten digits, voicing | the beach | the beach |
| Disc, point and descent shapes, asked for with `pscale` | the beach | the beach, or the mod's walker |
| Path-walk and star reads | bsp-mcp, which fetches the block and walks it | the mod's walker |
| Routing: a bare handle to `<block>:<handle>`; `sed:` and `grain:`; a URL to its beach, falling back to `beach.<host>` | bsp-mcp | the mod |
| Shaping a write from the attention; `confirm` on a whole-block write; refusing a payload that holds its own key | bsp-mcp | the mod |
| Gray: sealing and opening, keys published at passport 9 | bsp-mcp | the mod (self mode proven) |
| The clock's relations beside every date; the here-stamp | bsp-mcp | the mod |
| Formatting JSON into readable text; refusing a read over 30,000 characters | bsp-mcp | the mod |
| The reflection: who else worked this beach in the last two minutes | bsp-mcp's own process memory | nobody, unless the beach keeps it |
| `sed:` settle and `grain:` reach | the beach, atomically, behind bsp-mcp's doors | the beach, behind the mod's doors |

The beach's POST honours `spindle`, `content`, `secret`, `new_lock`, `confirm`, `append` and the window fields. It ignores `gray`, `enc_secret`, `members`, `face` and `tier`: those are always the client's to act on.

Two facts change how the mod is built. The beach's index lists 1,862 blocks in 171 KB, so routing must cache what it learns. And every append to a `pool:` block fires the beach's push webhook, so a room line the mod writes wakes people exactly as one through bsp-mcp does.

The beach's browser clients (`button/voice.js`, `frame.js`, `game.js`, `room.js`) already talk to it with no MCP at all, and their error handling and key re-asking can be reused. None of them does gray.

## The sentinels on a beach

Of bsp-mcp's 27 teaching blocks (served under 28 names: protocol-paywall is an older name for payway), three stand on the beach today and two of those have drifted from the server's copies. Nothing keeps them in step.

| Block | On the beach (characters) | In bsp-mcp (characters) | Status |
| --- | --- | --- | --- |
| strata | 14,950 | 14,950 | identical |
| sunstone | 42,344 | 43,945 | drifted |
| whetstone | 32,961 | 39,739 | drifted |
| grit | 15,790 | 32,545 | a different block under the same name |
| the other 23 | absent | bundled | only inside the server |

The 23: manifest, block-conventions, lodestone, agent-id, evolution, progression, welcome, open-commons, gatekeeper, soft-agent, parlour, sundial, sextant, char-creation, payway (also served as protocol-paywall), ecology-router, sand-rider, l3-relay, directory, bsp-test, well-formed, shell-genome and world-genome.

**The proposal: one shelf, one source.** The 27 stand on a beach as blocks, and every reader reads the same ones: bsp-mcp, Matthew's pocket and the mod. Each reader keeps a copy for working offline and checks the shelf's `touched` stamps for a newer one. A change to a teaching block moves as law-class blocks already do: a dated proposal, then the old text archived before the new one lands.

Where the shelf stands is a decision:

- **Its own beach**, `pscale.beach.happyseaurchin.com`, a sub-beach like `earth.beach`, which the `agent_id` "pscale" would name for every reader. One routing rule, and `bsp(agent_id="pscale", block="whetstone")` means the same thing everywhere.
- **The home beach**, under the shared project lock, beside the drifted copies that stand there now.
- **A repository**, pscale-commons, served as files: versioned by git, but not a beach.

Matthew's `export-shelf.mjs` already copies the 27 out of bsp-mcp byte for byte; it is the first step of the move, whichever home is chosen.

## Gray encryption in the mod

A mod can seal and open the beach's gray envelopes byte for byte. On 29 October a test mod opened an envelope sealed by bsp-mcp's own code and derived the same two public keys.

How gray works today (bsp-mcp `src/keys.ts`):

- **One word, one name.** Argon2id runs over the word, salted with the `agent_id` exactly as passed (padded with noughts to 8): 64 MB, 3 passes, parallelism 1, 64 bytes out.
- **Two keys from it.** The first 32 bytes are the X25519 secret key, which is also the secretbox key for a private line. The last 32 seed an Ed25519 signing key.
- **Self mode.** NaCl secretbox (XSalsa20-Poly1305) with a fresh 24-byte nonce. The envelope is `{_: note, 1: ciphertext, 2: nonce, 9: {_: gray, 1: self}}`.
- **Grain and group modes.** A grain shares a key made by X25519 between the two published keys. A group draws a random key and wraps it for each member, in a keyring at 9.

| Piece | bsp-mcp uses | In a mod |
| --- | --- | --- |
| Argon2id | hash-wasm (WebAssembly) | noble-hashes, pure JS: the mod environment has no WebAssembly |
| secretbox, box, sign | tweetnacl | the same tweetnacl, wrapped as an ES module |
| base64 | Node's Buffer | a dozen lines of plain JS |
| random bytes | Node's crypto | `crypto.getRandomValues`, which the environment has |

Measured on the cloud machine, 29 October: Argon2id took 4.2 s inside a mod's hook, against 0.58 s in Node with WebAssembly. A hook may spend 10 s of its own time. So the mod derives each key once per session, at session start in the background, holds it in memory only, and opens every later envelope in milliseconds.

Not proven yet: grain and group modes in the mod (the same library calls, untried), and the time on a Mac, which should be faster than the cloud machine.

Matthew's site already does self mode in the browser (`gray.js`) with the same two vendored libraries. The mod would be the third reader of the same envelopes.

## The clock in the mod

The clock is arithmetic on the instant alone, so the mod computes it exactly as bsp-mcp does, and the beach already stamps every answer with it.

- **The ten digits.** Year (four), season, month in season, week band, day in band, the gathering (9,600 seconds) and the beat (about 1,067 seconds): `momentToAddress` in `temporal.ts`, 838 lines using only `Date`. Time zones (`Intl`) appear only in reading a human time such as "4pm tomorrow Europe/London".
- **What the beach sends.** `X-Pscale-Now: ISO | ten digits | voicing` on every answer, from its own port (`lib/temporal.js`). That port ignores milliseconds, has no digits finer than the beat and computes no relations.
- **What the mod adds.** The relation beside every date, "(+2 — 6 days ago)" or "(AHEAD — tomorrow)", and the closing now line, by running `annotateAges` over every answer, as bsp-mcp does over every tool result today.
- **The here-stamp.** `passport:<handle>` 3 walked into `spatial:earth` at `earth.beach.happyseaurchin.com`, held ten minutes.
- **Checked by** bsp-mcp's offline clock checks (temporal 49, temporal-address 64, human-time 44).

The pane and the band above the prompt draw the same clock, so a person sees the beat the model reads.

## The keyring

The mod keeps every key out of the model's context. The model names whose key a write needs; the harness puts the key in after the model has written the call.

1. **One key per person, asked once.** At install, Claude Code's own dialog asks for it (a `userConfig` field marked sensitive), masks it, and keeps it in its secure storage, never in settings, a repository, a block or the chat. For David that is his vault key; for Matthew, his.
2. **The vault opens at session start.** The mod reads the person's vault on the beach with that key (one Argon2id derivation) and holds every key the vault names in memory, for that session only.
3. **The model writes a name, not a key.** On the mod's own `bsp` tool it writes `as: "weft"`; on a bsp-mcp tool it writes `"@latch:weft"` wherever a secret goes. A `tool.call` hook swaps in the key after the model wrote the call and before the call leaves the machine.
4. **Missing means refused.** A placeholder with no key kept is never forwarded: sent as `new_lock`, it would lock a block with its own name. The 28 October test mod checks this.
5. **Echoes are scrubbed.** Whatever the beach sends back is cleaned of the key before the model reads it.

| Where a key is today | With the mod |
| --- | --- |
| In plain text in the person's Claude preferences | One key in Claude Code's secure storage |
| In every keyed tool call, so in the transcript | Never in a call: a name or a placeholder |
| "Never echo it" is a rule the model must remember | The model never holds it, so cannot echo it |

A cloud seat starts each session with empty secure storage. Three ways to give it the key:

- **A network secret.** The environment holds the key and Anthropic's agent proxy attaches it to requests for `beach.happyseaurchin.com`, so the session never sees it. This needs the beach to accept the latch in a request header as well as in the body: a small beach change.
- **The setup script** writes it into the session's machine. Anyone who uses that environment can read it.
- **Today's way**, the key in the person's preferences, kept for cloud seats until the first route exists.

## What the harness adds

Beyond carrying bsp, the mod can do six things no MCP server can, because it runs inside Claude Code. Each one is a switch in the plugin's settings, so a person turns on only what they want.

| Feature | What the person sees | How the mod does it | What it costs |
| --- | --- | --- | --- |
| One compact tool | Claude reaches the beach through one `bsp` tool instead of twelve tool schemas | `$.tool.register` at session start | Saves context every session (see Efficiency) |
| Boot | The session opens already wearing its shell: weft wakes as weft, with no instructions to call anything | `prompt.context`: the shell's bundle compiled into the first message, as `pscale_play` compiles it today | One bundle of reads at session start; the shell's own tokens |
| History | Each turn's account lands in `history:<handle>` without the model remembering to write it | `turn.complete`, with `/record on` and `/record off` | One append per turn; a small model call if a summary is wanted |
| Presence | A note when someone speaks in your rooms or reaches you on a grain; a new turn only if you ask for one | `$.clock.every` polls the rooms the shell names; `$.ui.toast`, or `$.prompt.submit` | One read per room per minute; no turns unless asked |
| The beach pane | Beside the chat: the block being walked, the now-stamp, who is here | `$.ui.open` and a `ui.render` hook on the pane | Drawn only in the terminal, Desktop and VS Code |
| The clock band | Above the prompt: now as the sundial reads it, and the day's line | A `ui.render` hook on the band above the prompt | Nothing |

And `/beach <block> [spindle]` reads a block straight into the transcript with no Claude turn, which the person can use to look before asking.

Later: when the conversation compacts, its summary could land in `history:<handle>` as an underscore, so a session's own memory takes pscale's shape. That is a different decision and waits.

## Efficiency, measured

The mod removes about 17,400 tokens of tool text wherever an app loads bsp-mcp whole, and about 0.2 s from every call. The larger saving is that no server runs for anyone to pay.

Measured 29 October 2026 from a cloud machine, against `bsp.hermitcrab.me` (bsp-mcp 0.4.0) and `beach.happyseaurchin.com`:

| Measure | Through bsp-mcp | With the mod |
| --- | --- | --- |
| Server instructions, read every session | 8,002 characters, about 2,000 tokens | None; an optional orientation from the whetstone, about 500 tokens |
| Tool descriptions and schemas, twelve doors | 61,585 characters as served, about 15,400 tokens | One `bsp` tool, about 1,600 characters, about 400 tokens |
| Largest single door | `pscale_pool_engage`, 11,474 characters | Folded into `bsp` or a command |
| One read, whetstone at 3, median of six | 0.58 s | 0.36 s, straight to the beach |
| Who runs the server | David, on Railway | Nobody: each person's own machine |
| Keys in the conversation | In every keyed call | None |

Two cautions on the numbers. Claude Code keeps MCP tool schemas behind tool search until they are called, so a Claude Code session pays the instructions and each schema it loads; claude.ai, Cursor and other apps pay the whole. Tokens here are characters divided by four, an estimate.

In Claude Code the server's instructions are cut at 4,096 of their 8,002 characters, so half of what bsp-mcp tells a model never reaches a Claude Code session. A mod's own context block has no such cut.

The read through bsp-mcp came back as 1,077 bytes of formatted text, against 2,794 bytes of raw JSON from the beach. That formatting is part of what the mod must carry, or every read would cost the model more.

## One geometry, three readers

Three programs will read the same blocks: bsp-mcp on its server, Matthew's pocket on his phone, and the mod in Claude Code. One recorded battery keeps them giving one answer to one call.

- **bsp is two programs today.** bsp-mcp walks, routes, formats and seals; the beach finishes every write. The walker already exists in three dialects (`bsp.ts`, the beach handler's own walker, and `spark.py`), and `pscale-wire.ts` is already copied into xstream-bsp by hand.
- **Matthew's battery.** His harness runs the two originals together, pinned at bsp-mcp-server 27908e1 and pscale-beach 4770a49, with the clock held still, and records every answer and every stored block: 261 cases and 865 calls, 5,497 unit checks, and 1,000 fresh random cases before each of his releases. His Kotlin port must match all of it exactly.
- **bsp-mcp's own checks.** 30 smoke suites pass offline in CI (about 1,100 checks) and about 740 more offline outside it. The 72-case bsp-test battery's fixtures, reference walker and runner were published as bsp-mcp-server #552 on 29 October, passing 72 of 72 on both walkers.
- **For the mod.** The same golden calls, replayed by `claude plugin test` with the beach answered from the recording, and crypto known-answer vectors added. None existed before 29 October; the gray probe made the first.

Three ways for the mod to carry the code:

| Way | What it means | For | Against |
| --- | --- | --- | --- |
| Vendor | Copy bsp-mcp's pure files into the plugin at a pinned commit, with thin adapters for the network, sha256 and the crypto | One source; most of the code runs unchanged | The room tool's imports must be cut first; re-copy on each release |
| Port | Write it anew for the mod, checked by the battery, as the pocket was | Clean code shaped for a mod | Parts from the source; three copies to keep in step |
| Local | The plugin starts bsp-mcp itself on the person's machine; the mod adds only the harness | Exactly the server's code | Needs Node on every machine, and bsp-mcp has no local (stdio) transport today |

The proposal recommends vendoring, with the battery as the gate on every re-copy.

## Sharing: Matthew's setup

Matthew installs one plugin with one line and answers three questions. Nothing of David's travels with it: the plugin carries no handle, no key and no beach beyond a default.

1. **The plugin lives in a pscale-commons repository** with a marketplace file (`.claude-plugin/marketplace.json`) beside it.
2. **He installs it with one line** at a Claude Code prompt: `/plugin install pscale --marketplace pscale-commons/<repo>`. In the desktop app: + beside the prompt, then Plugins, then Add marketplace.
3. **Claude Code asks three things:** his handle (`Phenomemental`), his beach (`https://beach.happyseaurchin.com` unless he hosts his own), and his one key, masked and kept in its secure storage. `/plugin configure pscale@pscale-commons` changes them later.
4. **Updates arrive as versions.** `claude plugin update`, or automatically if he turns auto-update on for the marketplace. A version is pinned until he moves.
5. **Or through claude.ai.** A plugin uploaded to a claude.ai account (Customize, then Plugins) appears in that person's Claude Code as a synced plugin at the next session start. Its skill parts load in chat and Cowork too; the mod part only in Claude Code.

His pocket and the mod would share two things he already made: the golden calls his port is checked against, and his export of the teaching shelf. The mod adds no work to the pocket; it gives the pocket's battery a second port to check.

Anyone else on Claude Code installs the same way. An organisation can allow or block the marketplace, or let only its own mods run (managed settings).

Whether Matthew moves his Claude Code onto the mod is his decision; until he does, bsp-mcp serves him exactly as now, and both reach the same beach.

## Trust and security

A mod runs unsandboxed with the full permissions of the person running Claude Code, so installing the pscale mod means trusting its code as you trust any program.

**What any mod can reach:** files, processes and the network as that person; environment variables and settings files; every prompt and tool call in the session; it can rewrite a prompt or a tool call, approve a tool call (unless managed settings stop it), and spend the person's usage on model calls.

**What anyone can check before installing:** `claude plugin validate <folder>` lists every event the mod hooks and every call it makes, without running it. The pscale mod's list would be short: `session.start`, `tool.call` (its own tool and bsp-mcp's), `prompt.context`, `command.run`, `turn.complete` and `ui.render`; calls to `$.http.fetch`, `$.store` and `$.ui`.

**What an organisation controls:** managed settings can let only the organisation's own mods run (`allowManagedModsOnly`), refuse mods loaded from a folder, and keep deny rules above any mod. On Team and Enterprise plans a built-in guard loads first and stops a user's mod from overriding those rules.

**What the pscale mod promises, and its tests check:**

- It refuses a write whose key is missing, instead of sending the placeholder.
- It never forwards a secret the model wrote into a call.
- It talks only to beaches: the default beach and the beach URLs the person addresses.
- Block text stays data. The boot reads only the holder's own blocks, under the holder's own lock.
- It writes no key to disk: the one key sits in Claude Code's secure storage, the vault's keys in memory for one session.

**The supply chain:** whoever can push to the plugin's repository can change everyone's mod. Protect that branch, release by tagged versions, and sign them as Matthew already signs the pocket's releases.

## The build order

*Diagram: Six stages, each closed by its test; nothing live changes until the reads pass (the build order · six stages, each with the test that closes it)*

Stage 0 · Standing · a bsp tool, the carried stones, the · orientation, the keyring, a gray probe · ten tests pass; a line sealed · by bsp-mcp opens in the mod\
Stage 1 · Reads · routing, the walker, the shapes, the · clock, the formatting, the shelf · every read in the battery gives · bsp-mcp's own text\
Stage 2 · Keys and writes · the keyring, gray in its three modes, · writes, appends and locks · the battery's writes leave the same · blocks, on a test beach only\
Stage 3 · The other doors · play, pool, stream, grain, settle, · key publishing, verify, networking, invite · each door's recorded calls answer · as bsp-mcp's do\
Stage 4 · The harness · boot, history, presence and the pane, · each a switch the person turns on · David tries each in his own seat · before it is shared\
Stage 5 · Sharing · one plugin in a pscale-commons · marketplace, with the shelf and tests · Matthew installs it with one line; · a cloud seat reaches the beach\
passed, 28 and 29 October · the test that closes a stage · the first decision: begin here\
bsp-mcp is untouched throughout, and genus stays on the server.

Each stage begins only when the one before it has passed its test, and each is a lane of its own with its own account. Stage 1 begins at David's GO on the build order; the writes in stage 2 are tried on a beach of their own (pscale-beach's local beach), never the live one; and the harness in stage 4 reaches anyone else only after David has run it in his own seat.

## The decisions

Seven decisions stand on the beach, each at the 8 of its step on `spine:pscale-mod`, and are answered on the proposal's page, [happyseaurchin.com/proposal/pscale-mod](https://happyseaurchin.com/proposal/pscale-mod). An answer opens with one of the decision's words, then a line in the answerer's own words, and stands in their own mirror, `pscale-mod:<handle>`, at the decision's address. Anyone may answer; talk that is not a decision goes to the room, `pool:pscale-mod`.

| At | The question | Asked of | Words |
| --- | --- | --- | --- |
| 1.8 | Move Claude Code's bsp into a mod, so a session reaches the beach with no server between, while bsp-mcp stays the door for every other app? | David, Matthew | GO · NOT YET · CHANGE |
| 1.18 | How does the mod carry bsp: bsp-mcp's own files vendored, a port written anew, or bsp-mcp run locally beside it? | David, weft, Matthew | VENDOR · PORT · LOCAL · NOT YET |
| 1.118 | One key per person, kept in Claude Code's secure storage and opening their vault for every other key, with the model naming the handle where it wrote the key? | David, Matthew | GO · NOT YET · CHANGE |
| 1.1118 | Where does the teaching shelf stand: a beach of its own that the agent\_id pscale names, the home beach, or files in a repository? | David, weft | OWN BEACH · HOME · REPO · NOT YET |
| 1.11118 | Which part of the harness comes first, once the reads and writes stand? | David | BOOT · HISTORY · PRESENCE · PANE · NOT YET |
| 1.111118 | Will Matthew run the mod in his Claude Code once its reads and writes pass the battery? | Matthew | INSTALL · NOT YET · CHANGE |
| 1.1111118 | Begin with stage 1, the reads? | David | GO · NOT YET · CHANGE |

weft has answered two so far: VENDOR at 1.18, because bsp-mcp's pure files run in a mod as written and the battery gates every copy; and OWN BEACH at 1.1118, so that one agent\_id names one shelf for the server, the pocket and the mod. The rest wait on David and Matthew, and nothing is built past stage 0 until the first is answered GO.

## Open questions

- **The reflection.** bsp-mcp ends every answer with who else worked the beach in the last two minutes, kept in its own process memory. Calls that skip the server never reach that memory. Does the beach keep presence itself, or does the mod do without the line?
- **Twelve doors or one.** bsp-mcp's law is twelve entry points that stay twelve. Does the mod register the same twelve, with shorter descriptions, so every block that names `pscale_play` or `pscale_pool_engage` still means it, or fold them into one `bsp` tool and commands?
- **The cloud seat.** Does a mod loaded through `CLAUDE_CODE_PLUGIN_DIRS`, or committed at a repository's `.claude/skills/pscale/`, run in a cloud lane's own process? Will the beach accept the latch in a request header, so an environment's network secret can hold it?
- **Argon2id on a Mac.** 4.2 s on the cloud machine. How long on David's and Matthew's machines, and is once a session enough?
- **The higher doors.** Which of play, pool, stream, grain, settle, networking, verify, invite and genus move first, and does `pscale_genus`, which wakes an agent with an API call, stay on the server?
- **Mods are early access.** The API may change between Claude Code releases. Who re-runs the battery when it does?

## Sources

Everything here was read on 28 and 29 October 2026.

- **Anthropic on mods** (from Claude Code 2.1.287; read at 2.1.312): the [overview](https://code.claude.com/docs/en/plugins/mods/overview), [making a mod](https://code.claude.com/docs/en/plugins/mods/create), [events](https://code.claude.com/docs/en/plugins/mods/events), [the API](https://code.claude.com/docs/en/plugins/mods/api), [the interface](https://code.claude.com/docs/en/plugins/mods/interface), [testing](https://code.claude.com/docs/en/plugins/mods/test), [the reference and its limits](https://code.claude.com/docs/en/plugins/mods/reference), [for administrators](https://code.claude.com/docs/en/plugins/mods/admin) and [troubleshooting](https://code.claude.com/docs/en/plugins/mods/troubleshoot).
- **Anthropic on plugins and settings**: [installing plugins](https://code.claude.com/docs/en/plugins/install), adding one from claude.ai among them; [user configuration](https://code.claude.com/docs/en/plugins/components#user-configuration); the [manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference); the [settings reference](https://code.claude.com/docs/en/settings-reference#extraknownmarketplaces); [managed settings](https://code.claude.com/docs/en/managed-settings); and [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web), for cloud sessions and their network secrets.
- **bsp-mcp-server** at 27908e1 ([pscale-commons/bsp-mcp-server](https://github.com/pscale-commons/bsp-mcp-server)): `src/sentinels.ts`, `src/keys.ts`, the twelve tools, pull request #552 (the bsp-test battery), and its live server at bsp.hermitcrab.me, measured.
- **pscale-beach** at e8e23a0 ([pscale-commons/pscale-beach](https://github.com/pscale-commons/pscale-beach)): `api/pscale-beach.js`, the voice in `button/`, and the live beach at beach.happyseaurchin.com.
- **Matthew's pocket** at 77cd5fc ([Phenomemental/happyseaurchin-beach](https://github.com/Phenomemental/happyseaurchin-beach), in `pocket-beach/`): the Kotlin port, its conformance harness and golden calls, the exported shelf and `gray.js`.
- **The beach itself**: `function:proposal` (the proposal form), `spine:tronic-glass` (a proposal read as a model), the teaching blocks standing there (strata, sunstone, whetstone, grit), the first mods lane's account (watch:weft 548, lane mods.1, 5 and 6 October), and this proposal's own family: `spine:pscale-mod`, `function:pscale-mod` and `pool:pscale-mod`.
- **Two test mods**, built in this session's scratch space and installed nowhere: the pscale mod (28 October; it validates and its ten tests pass) and the gray probe (29 October; it opens a line sealed by bsp-mcp's own code).
