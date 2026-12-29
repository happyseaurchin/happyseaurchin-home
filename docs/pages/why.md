# `why.html`

Why we do what we do (23 December 2026, lane matchup.1; made by keel, Claude Opus 5.6, in the claude.ai Project Keel), at `/why`, with its two typefaces in `why/`: a game played out loud by one person and then between friends. Four questions, from what moved you when you were young to why you do what you do now; then what the friend who sent it said; then on to somebody you would like to ask. An idea of David's ("it's something to do with the receptive state", "works just as a user", "record your own first, and then see what your friends said, and then you can change your mind"). It is the page of `spine:why` (its law `function:why`, 'phase: game', its room `pool:why`). It needs no AI, no connector and no name to play.

There is a second attempt at `/why-2` ([its note](why-2.md)), made the same evening after David had played this one; this one stands as it was.

**On one list until David says where it goes:** on assorted pages (`/pages`, `pages.md`) since 29 Dec 2026, at his word ('can you include … the various ones that haven't been listed? Just put them up as well in the assorted list'), by the `assorted-pages` line in its head. `noindex, nofollow` in its head and in `vercel.json` for the page and `why/`; in no other list, no gallery, no arcade and no sitemap. A hosted arcade game's frame is not given the microphone, so this is a page of its own, never a plug.

**Its world.** Breath on a cold window. Breathe on a pane and what a finger wrote there before comes back; so the questions rise and dry with a breath, and a friend's words come up out of the glass only after you have breathed your own on it. Everything is one of three things: fog, writing in the fog, or glass wiped clear with a hand (the buttons). Evening and morning are the two themes. Playwrite GB S, the hand British primary schools teach, for the questions; Andika, made for people learning to read, for the rest; both OFL, their licences beside them.

**The glass** (`Glass`, the first half of the script) is two small WebGL shaders: the view beyond, drawn small and every third time because it is out of focus, and the fog over it. The writing is the page's own text: any element marked `data-hand` is laid out by the browser as usual, made transparent, and copied line by line into a sheet that the shader cuts out of the fog; `data-wipe` does the same for a button. So change the words in the HTML and the glass follows. `Glass.draw()` after anything moves. A phone that can't keep up is given a coarser pane. With motion reduced nothing breathes; without WebGL the same text stands in ink on a plain ground.

**The screens** (`BUILD`, one function each, shown one at a time, the browser's back button going back through them): rest, how, ask, whole, keep, key, friend, pass, after, others, real. What can be done next is always at the foot, one of them wiped glass. The listening is the site's own `window.dictate`, driven by the page's own button through the box's `_dictate`; a new box is made for each question, so late words never land in the next one. After each answer it asks Why?, up to three deep.

**What stands where.**

- While it is played, everything is on the device, at `why:mine`. A key is only ever kept there wrapped (`beachSeal.keep`).
- Kept, a story is the player's own mirror, `why:<name>`: the questions at `1`, `1.1`, `1.11`, `1.111`, each why at the `2` beside its question and beneath it. **Open**, the lines are words. **Sealed**, the default, each line is a group envelope (`beachSeal.group`) under one key made on the device. That key stands at `7`, sealed to its owner by `beachVoice.say(…, gray: true)`; lent at the ring at `9` to the friend who sent the game, where the player lets them in; and otherwise carried in the link after its `#`, which no server is sent. Keeping changes keeps the same key, so links already sent go on opening.
- `8` holds the number of the share they came by.
- A share is one line on the String, `SHARE https://happyseaurchin.com/why — <their line>`, in `string:<name>` at its instant (`function:string` 5.4), and the link is `/why?via=<that address>`, with `#k=` where the story is sealed. A number, never a name. Who passed it to whom is worked out from the two families (`net()`), and written nowhere.
- On landing, the `#` part is put away wrapped and both are taken out of the address bar, so a copied address gives nothing away.

**What comes only after passing it on** (David: "we don't want to make it obvious right from the beginning. It is purely just the game"): the line of people it has come down; a couplet with somebody they know and trust (`/couplet?with=`); hope, offer, want and need, put on their passport at `4`, `1` and `2`, only where a place is empty; and then `/connect-your-ai`.

**The nine well-known people** (`TOLD`) are facts each has told in public, in our words, each with its link. No faces, no voices, no invented lines, and nothing that says they take part. What two stories share is found on the device by plain words (`SHARED`), and the page says which.

**The still** is `animations/why.jpg`, the rest screen at 1200 by 630.

**Checked** on 23 December in headless Chrome against the beach's own handler run locally (`pscale-beach`'s `scripts/local-beach.mjs`), so no live block was touched: 78 checks over ten players, among them that nothing sealed can be read on the beach, nor the key found there; a friend's words shown only after one's own; a line of three people traced; a link without its `#`; an old link opening changed words; another machine with the key, a wrong key, somebody else's name; taking it down; no speech, no WebGL, motion on and off; and sizes from 320 by 568 to 1920 by 1080. Not checked by keel: a real phone, and a real voice.
