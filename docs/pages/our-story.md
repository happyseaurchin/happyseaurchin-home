# `our-story.html`

Your story, at `/our-story` (27 Dec 2026, made and put up at David's word by keel, Claude Opus 5.6, in the claude.ai Project Synthesising with Full Fulcrum): the crafted page of `spine:our-story`, a walk on the proposal form. Its law is `function:our-story` ('mode: document', 'phase: walk'), which names this page at 6; `/proposal/our-story` is its plain page, `pool:our-story` its room, and answers go to `our-story:<handle>`.

It's the front door, for people who have never heard of the beach, to three things that anybody can ask their own AI for out of *The alternate*, David's novel about 2027 to 2042: a story (`function:the-alternate-story`), one of their own in real life (`function:the-alternate-you`), and a project for a few of them on the beach's clock (`function:the-alternate-us`). The page holds none of those instructions. It gives a person the line to say, with a button to copy it.

**The title is Your story and the address says our-story**, and that is the point of it. David chose both, because people who are told that something is theirs together very often say 'speak for yourself'. So the page begins at 'your', and the reader is the one who can turn it into 'our'.

**Its world**: a toy theatre with paper cut-outs. Behind the stage is a painted cloth of eight hills, one for each line of people in the novel, with a light on them for every scene at its date (755 on the day that it was made). The cut-outs change with the three buttons: the people in the story, then one paper person with nothing drawn on, then a few of them. Bevan for the titles, Atkinson Hyperlegible for the words and Courier Prime for the lines to copy, all carried inside the page.

**The page, top to bottom.** The theatre, with its three buttons and the line for each; what there is, on the same cloth, where a tap on a light reads out the first words of that scene; a story, with a telling that can be answered three ways; the yellow strip; your story, five boxes one inside another from ten years to five minutes; the green strip; a few of you, a project laid out in week, day and hour, with what's needed and what each person means to do; how it goes on, one slider from two people to everybody; and talk.

**The two strips** are steps of the spine, and each is shut until somebody taps it.

- *Which one's you?* (`spine:our-story` 1.11, yellow) stands between the made-up story and the reader's own. The scissors cut along the dotted line and the strip comes apart, half of the scissors on each half, with the section between them. A tap on either half shuts it. From the lower half, the upper one comes down to meet it (`hold()` in `openTurn`), so that nothing moves from under the finger.
- *Whose is it?* (1.1111, green) stands between one person and several. Tapping it lets the Y go: it falls off every title, and they ask 'our story?'. *Let the Y go* takes the question mark away, and *Keep the Y* puts the Y back. While the Y is off, the rest of the page says 'we' in place of 'you': `data-we` on the page's own words, and the `WE` map for the spine's, which stands aside for any point that has been changed on the beach since. An AI wrote the page, so it says 'your' until a person has said otherwise.

The Y is `html.ours`, with `html.asking` while there's no answer. The device keeps the answer at `our-story:y` (`off` or `kept`), and a tap that was never answered isn't kept. Saying OURS or MINE under a name, on the card inside the green strip, does the same as the buttons.

**The wiring** is the usual one: `/theme.js`, `voice.js` and `/threads.js`; words marked `data-sp` and decisions `data-dec`, repainted from the live spine; answers said through `beachVoice.say` and read through `/api/mirrors?family=our-story`; drafts kept and dictation on every box; `data-words-keep` on the strips, the pictures and the lines to copy, so that the words switch never folds them. The green strip shows its name off the page (`.vh`) in its first row, because the site looks for a step's title there.

**What to mind.** The scenes are the page's own copy (`window.SCENES`: date, line of people, first words), read from `the-alternate-day:<lane>` on 27 December, so scenes added to the novel after that aren't lights yet. Everybody on the page is invented: Iris, Dot, Ailsa and Queenie are in the novel, and Janet, Carol, Jo, Sam and Mr Lal were made up for the page. The real days on the slider (Iceland in 1975, the Baltic chain in 1989, Solidarity, India's savings groups, the ozone treaty) are the ones at `the-alternate-sizes`.

**Its still**, `animations/our-story.jpg` (1200 by 630, 125,121 bytes, sha256 `fe492c27…bb95e03d`), is the title with its Y pinned on crooked, and the theatre with motion off.

**Checked** in headless Chromium, served as Vercel serves the site and reading the live beach: `scripts/check-two-layers.mjs` 2 of 2 and no write reaching the beach; `scripts/check-words.mjs`, 1,104 words hidden and 1,729 shown; 320, 390 and 1280 wide, light and dark, motion on and off, no script error and nothing sideways; both strips opened and shut from either half; the Y gone, kept, and both of them after a reload; and an answer sent to a stand-in for the beach, which arrived at its own address. `proposal_form.py live our-story`: well formed. Not checked by keel on a real phone or in Safari.

Since 31 December 2026 a line under *A story* leads to `/eighty-one-peacemakers`, eighty-one more out of the novel (lane insecurity-trap.1, keel).

The served page: 303,005 bytes, sha256 `66526604…9af75db`.
