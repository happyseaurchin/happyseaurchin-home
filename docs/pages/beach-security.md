# `beach-security.html`

Beach security (12 Oct 2026, lane security.1; made again 2 Jan 2027, lane security-page.1, weft), at `/beach-security`: who can read what you write, asked as a friend asks it. Each part is a question, its answer in one big quoted line, a sentence or two, and a box that says exactly how. It stands in the go menu (`theme.js` `SITE`), `sitemap.xml` and `llms.txt`.

**David's words, 2 January 2027.** 'I don't know if we updated the security page because we've now got the color keys, and so we can also make private beaches … There should be nice, clear language every so often. Just nice, big, quoted, kind of like simple instructions, and then excessive details, if required, on how and why things work, with exactly what the security measures are. And the backups every day, but once we get enough traffic, they'll be done every hour, and then every minute.' With them came the way he explains it to a friend, and the quoted lines are his wherever they hold: 'Nobody can. Only you and me because it was our conversation', 'There's no files or drives', 'You don't need to send it to anyone. Just create a key', 'The data is yours. You share access to it.'

**Where the page says something other than he did,** because the beach does:

- *Locked* and *sealed* are two things. A lock (the edit-latch) stops anyone else changing a page and hides nothing. A seal (gray) hides the words. He had used 'locked under a key' for both.
- A key that is taken back isn't destroyed. The key is changed, and what was already read stays read. A page sealed for a few people (bsp `members`) is the one case where the old lines are sealed again.
- It isn't ready for the NHS or a school, and the last part lists what it would need.

**How the key's journey is said.** The first wording had 'one catch: your key passes through the beach each time you write', and David read it as the key being on show: 'It's not exposed, or on a path that is highly visible.' He's right that it isn't. The beach's server is sent it, as a website is sent a password, and forgets it; that is what the page says now. Don't say 'passes through the beach', which sounds like the open blocks.

**The page before it** never said who could read a private talk, knew nothing of colours, private talks or giving a key and taking it back, called the daily copy nightly, and with the words hidden showed a phone little but headings.

**It lives in the site's code and not on the beach,** on purpose: words that tell people how to stay safe shouldn't stand where a passer-by could change them.

## Where each figure comes from

Check these again before moving the date at the page's foot.

| what the page says | where it's true |
|---|---|
| thirty wrong keys an hour; 200 new pages an hour; thirty lines a minute on an open board; 64 KB in an unlocked write | `settings` 8.1 to 8.4 at beach.happyseaurchin.com, heard while the deploy carries `BEACH_CAPS=on` |
| the scrambled key (SHA-256 with the beach, the block and the place) | pscale-beach `api/pscale-beach.js` `hashOrdinary` |
| nobody else can lock a page under your name | the same file; `npm run smoke:handle-bound` |
| a slip is caught, and not in an open room | pscale-beach `lib/key-guard.js`: it looks for the keys the same request carries, and a room's line carries none |
| an open page that's wiped or replaced, kept thirty days | `LAST_COPY_TTL`; 'The door keeps the last copy' in its README |
| a talk: 256 random bits, 62 trillion keys (900 × 4,096³), Argon2id at 64 MB, the second code the beach is sent, what stays in view | `convo-seal.js` and `convo-seal-js.md`; `function:convo` 5.3, 7, 8 and 9 |
| your own key, a group's key, a letter | pscale-beach `button/seal.js`; bsp-mcp-server `src/keys.ts`, `src/colour.ts` |
| taking a key back: a group's key, and a page sealed for a few people | bsp-mcp-server `src/tools/bsp.ts`, `keepColour` and `applyGroupWrite` |
| a talk's key can't be taken back from one person | `convo-seal-js.md`, 'Not built' |
| talks from before 25 December 2026 are open, unless sealed or deleted since | each `convo:<name>` in the beach's index: a sealed line has 'gray' at its 9. One talk of 24 December was sealed afterwards, by hand |
| no button yet for making or changing a group's key | `colours.html` only reads; `beachVoice` seals and opens and founds no colour |
| the wall: twelve hours, an invitation once and for a week, one refusal, the slips, the letterbox's forty days | pscale-beach `api/pscale-beach.js`, THE MEMBERS' GATE and THE LETTERBOX; its README; SALT's `notice` |
| the AI's sign-in: a day, 180 days, nine | bsp-mcp-server `src/signin.ts` (`ACCESS_MS`, `REFRESH_MS`) |
| what each machine sees, and the stronger way | `spine:security-schematic` 1.12, 1.42 and 7; `spine:host-proof` 1.6 |
| a key is never stored, logged or put in an address | pscale-beach `api/pscale-beach.js`: the key is read from a post's body alone, hashed and compared; the file logs a crash's stack and two warnings, and never a body |
| https, TLS 1.3 or 1.2, and the post-quantum kind for an up-to-date browser | Vercel's own page, https://vercel.com/docs/cdn-security/encryption (X25519MLKEM768 on by default since 7 Nov 2025). The connector's Node, 22.24.0 on 2 Jan 2027, offers it first too, read from the first packet its `fetch` sends |
| the seals aren't post-quantum | pscale-beach `button/seal.js` (X25519); `spine:host-proof` 1.11111 |
| nobody has switched to two keys | every `passport:` read: none of 66 says 'latch: derived' at 9.3 (2 Jan 2027) |
| in London | the second part of a beach read's `x-vercel-id` (`lhr1`), and the store's primary region (`eu-west-2`) |
| once a day; two days missed in sixty; this beach and its worlds | the commits and folders of the private repository the daily copy is pushed to: every day from 3 Nov 2026 to 1 Jan 2027 but 3 and 11 December |
| no health records, even sealed | `notice` 4; `spine:who-answers` 1.5 |
| no security certificate | SALT's `pack` 3 |

'Every hour, and then every minute' is David's word for what comes, not something built.

## How it's made

- **The demo** is a picture of the beach's rules, in the page alone. It reads and writes nothing. It opens on 'me and Sam', where there's most to see, and the markup says the same with no script.
- **Old addresses still land:** `#keeps`, `#open`, `#practice`, `#grades`, `#cover`, `#weather`. An address that names a part opens its box. The beach's refusal of a write that carries its own key sends people to `#practice` (`lib/key-guard.js`), so that must always be the part on looking after a key.
- **The words.** It marks its own (`data-words-part`), so the site's fold stands aside (`theme-js-words.md`). The quoted lines, the cautions and the boxes stand either way.
- **The look** is `theme.css` and the site's bar. Its share picture is `animations/beach-security.jpg`, and the small one for `/pages` is cut from it.

**Checked** 2 Jan 2027, served from the working tree: the demo by touch and by keyboard, every state; eight addresses into its parts; 320, 390, 600, 768 and 1280 wide, light and dark, every box open, with nothing sideways and no text under 4.5 to 1; with no script; every link; nothing sent. 62 checks. Not tried on a real phone.
