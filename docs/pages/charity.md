# `charity.html`

*Give, and pass it on*: one page for raising money for a charity (24 Dec 2026, lane charity.1), at `/charity`, and at a person's own address, `/charity/<name>`, with its parts in `charity/`. keel made it with David in the claude.ai Project Keel. Its law is `function:charity`.

**Its world.** A paper chain. Every gift is a strip of paper looped through the one before, from David to whoever sent you the page, then you, then the charity. Your strip is open until you give, and then it closes. Each charity has a sheet of sugar paper for its ground (the `data-c` colours at the top of the page). Young Serif, Atkinson Hyperlegible Next, and Shantell Sans for anything written on the paper. One look in either theme. It loads neither `theme.js` nor the site's bar. The still behind *Why now* is `/2027`'s (`2027/day_p.jpg`, `2027/day_l.jpg`): whoever renames those changes them here too.

**The time of year** comes off the beach's clock: the season is pscale 5 and the month pscale 4. `charity/words.js` holds a headline and a sentence for each charity at each season's digit, and at both digits where a month has words of its own (`43`, December). `SEASONS` there also picks the chain's colours, what falls past it, and the street (`things.js`).

**Where the money goes** is one of three for each charity, at `function:charity` 1:

- `straight`: to the charity, on JustGiving, with the amount already filled in. Nothing passes through David. This is what stands when the block or the line is missing.
- `ticket`: to David, by the beach's own ticket for `charity-<id>`. **Shut**, and it needs all three of these before a line may say `ticket`: Stripe's yes to raising money for charity on David's account (its rules want approval first, and don't allow taking donations for somebody else); a ticket law for each `charity-<id>` with many prices; and a way for a thing's law to say the beach takes nothing, since the page promises that (`law.directShare: 0` from `api/engine.js`, which the machine already reads).
- `theirs`: to the charity, by its own ticket. It needs a named person and an https address to pay at, on that charity's line at `function:charity` 2, or the page falls back to `straight`.

**The open count** (*Who answers for this*) reads `ledger:shore-tickets` for tickets sold and `ledger:charity` for money handed on, one line each: `HANDED — £58.69 · to assist · taken by <who> · <the day>`. A ticket given back stands in that ledger again with a minus sum, and neither line is counted (27 December 2026, thread:238). It is read only while some charity is on `ticket`.

**People.** `charity/line.js` holds the shape of `charity:<name>` and the walk back to David; the page and `api/charity.js` both use it. A name is founded by the person's own browser under their own passphrase, which stays on their device wrapped by the beach's `seal.js`. The page offers one ready made, two words and three digits run together (David, 25 December 2026: four words were too many, and gaps confuse people), and reads whatever is typed without its gaps or capitals; it tries it exactly as written too, since a passport's own passphrase may have both. The photo is cut to 176 pixels in the browser and kept in the block as a small JPEG, so there is no other store. The whole way back is written in each block, so one person taking theirs down never breaks the chain for the next. Nobody is counted. A name to take down goes on its own line at `function:charity` 3 (`ana: taken down, 3 January 2027`), and it, its words and its photo stop showing.

**Its write boxes** follow `ways:proposal` 1.115 in the page's own kit: the name and words keep a draft on the device until the link is made (never the passphrase), and the words can be spoken where the browser has speech, rebuilt as `ways:dictation` 2 says.

**The front door and David's own link** are one page: the chain starts with him, so `/charity` and `/charity/happyseaurchin` both open on him. They differ in a message: the front door's preview says *for charity*, his own link's names the charity. On a device that signs on the site as him (`render:who`) what he sends goes out as his own link; from anyone else's, a link with no name on it adds `?by=`.

**The preview.** `/charity/<name>` is served by `api/charity.js` (`api-charity-js.md`) with that person's title, words and card in the page as served, because WhatsApp reads nothing else; `?photo=<name>` gives their picture. These addresses are `noindex`. The cards are `charity/card-<id>.jpg`, and `-43` for December.

**The rules it keeps.** It says it is David's own page, in aid of the charity, with the charity's full name and number, and that the charity hasn't asked for it. What an amount pays for is the charity's own example. No logo, and never a red cross or crescent, which the law protects. The sources stand at the foot and in `words.js`.

**What will date first**: the numbers in `does` and what each amount pays for (checked 24 December 2026), the two fees in `CARD`, and JustGiving's address for a gift.

**Checked.** 320 to 1920 wide, every charity on every route, no sideways scroll, no script error; less motion; no WebGL (the same chain stands in, drawn flat by `paperRings`, with the names and the amount on it). Against the beach's own handler run locally: a name founded, a second person with the same name, the same person on another phone, a change, a take-down, a name taken down by the keeper, words with code in them, any amount, the way back from JustGiving, a draft kept over a reload, and speech through a stand-in for the browser's. The five JustGiving addresses were opened and are the right charities'. Not checked by keel: a real gift, and a real phone.
