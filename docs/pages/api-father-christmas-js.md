# `api/father-christmas.js`

Father Christmas, live, and the elf's pen, for a grown-up who holds a £1 ticket (24 Dec 2026, lane father-christmas.1, made by keel), called by `/father-christmas` (`father-christmas.md`) and nothing else. No child is spoken to from here.

**Shut until its owner sets both** `MIND_KEY`, an Anthropic key with its own monthly limit set at Anthropic, and `MIND_SECRET`, any long random words, on the Vercel project: the same two that open `api/mind.js` for Nomad, so one key serves both. `GET` says `open` only once the key has really answered, asked again every ten minutes, so no ticket is offered on a key that has run dry. `FC_CALLS` is what a ticket holds, 200 unless set. On sale only while `function:father-christmas` on the beach carries a `ticket:` line, whose price and days it reads through `/api/engine`.

**Who is asking** is a word made on the phone; the ticket is held by a print of it, so the open ledger names nobody. A pass lasts twelve hours. **What a ticket has spent** is one latched block at `/w/father-christmas`, a line a go, the beach's own numbering being the count, as `api/mind.js` keeps it. Twenty goes at once are still twenty.

**He plays by rules put together here**, from `father-christmas/engine.js` (`himPrompt`, `elfPrompt`), so a page can neither leave them out nor add to them. He is never told the present. The elf's pen is told it, for that one request. Nothing here keeps what is said.

**What it can cost.** Claude Haiku 5.5, $0.10 a million tokens in and $0.50 out in December 2026. A talk of 200 answers is about 5p by reckoning, not yet by measure; the clamps (1,500 tokens an answer, 5,000 for a whole part) hold the worst a ticket can do to about 40p. Of each £1 about 73p is left after the card fee (1.5% and 20p) and the beach's 5%.

**For a child to talk to him live** it would need what Anthropic asks of anybody serving children: to say plainly that it is a computer, and safeguards, an age check, moderation and the law on children's data (support.claude.com, article 9307344). That is not here. Do not open it to children by changing the words on the page.

**Checked** by `scripts/check-father-christmas-live.mjs`. Never yet run against a real key.
