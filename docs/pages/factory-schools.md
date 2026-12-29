# `factory/schools.html`

The schools register (23 Dec 2026, lane factory-schools.1), at `/factory/schools`: the register of schools, agencies and advertised posts, read live from `schools:keel` and opened in the reader's own browser for the holders of `colour:schools` alone. David asked for it beside the factory's and the festival's lists: 'If not, can we create them so that I can keep track visually' (23 Dec 2026). It is built on `/factory/festival`'s pattern (`factory-festival.md`), and its reading and opening are that page's.

**No line is here.** The repository is public, so no name, door or answer ever enters it, not even in the check script, whose register is invented. The page reads the register on every visit, where each line is sealed in `colour:schools`, and opens the lines through the beach's voice (theme.js `siteVoice`: `open`, `grey` and `wear`) with the key the reader's own device keeps for them. So the page opens for the colour's holders and nobody else: at turn 1, happyseaurchin, keel and weft.

**What it reads.** Two blocks, with plain `fetch`, which carries the pass:

- **`schools:keel`.** The headings stand open: the schools of three places at 1 to 4, the agencies at 5, the posts at 7. Every line beneath a heading (1.11 onward) is a colour envelope. Unlike the festival register, the lines of the rounds (6), the law (8) and the packet (9) are sealed too, so the page opens those the same way before it shows them.
- **`colour:schools`.** Its current turn and whose copies that turn keeps, said on the page as the beach has them.

**How it opens.** As `factory-festival.md` says: the first sealed line alone, so the colour's key is unwrapped once and worn, then the rest with it on. Where nothing opens, the page is the seal: the register's open shape, how many lines each heading holds, the holders, and 'Open with your key'. Where every line opens, the seal goes and the stamp says how many opened and for whom. A page left open is read again when the reader comes back to it after ten minutes; a reading that fails leaves the last one standing.

**How a line is split** (`schools:keel` 8.9). It opens with 'NAME — where; kind', then labels in capitals, each opening its own sentence; a missing label leaves its field blank.

- **A school or an agency.** DOOR, HEAD or COVERS and HISTORY, STATUS or STAGE, SOURCE. Its mark is the ladder word that opens its STATUS or STAGE (8.6): not yet contacted, drafted, sent, replied, offered, working, declined, bounced, resting. 'queued' reads as sent. A line that opens with none of them reads as not yet written to; where its DOOR holds no email address it reads as 'phone or form only', since nothing the desk does will move it.
- **A post.** 'EMPLOYER — place, postcode; temporary or permanent: the post and its hours.', then CLOSES, STARTS, PAY, LINK, STATUS (open, applied or closed) and SOURCE. The closing day is read from CLOSES as '7 Jan 2027, midday'; a post whose hour has passed is folded away as closed without anyone marking it.
- **What waits on David.** Any sentence of a STATUS or STAGE holding the words 'waits on David' puts its line at the top of the page. Taking the words out of the line takes it down.

**What it shows a holder**, from the top:

- **Where it stands.** One sentence of counts; what waits on him; the answers so far; the lines with no email address, their numbers ready to ring.
- **The marks.** One row that is the key, the count and the filter at once.
- **The wall.** A leaf of the book for each place (branches 2 and 3 share theirs, since the leaf is the heading's first words), a line for each area, a box for each school or agency. An area's name stops before what explains it (', the …', ', in the …', ': …'). A box opens its line whole, with telephone numbers to ring, websites to open and each email, kept in the line as its thread, a link into Gmail. The boxes are not keyboard stops: the list below holds the same lines.
- **The posts.** A calendar of closing days, a pip for each post, and the posts themselves, temporary first, in the order they close. A day or a place chosen narrows them. An advert's link is drawn only where it is https, and tells its site nothing of where it was pressed.
- **Every line**, folded by place, with find; then the rounds, the packet and the law, folded.

**Look.** A teacher's mark book: ruled paper in a stitched green cloth cover, a box for each name, marked in pen as the answers come in; in the dark, the blackboard. Zilla Slab for headings, IBM Plex Sans for the text, IBM Plex Mono for the counts, Caveat for 'the mark book'. The four inks that carry a state (blue sent, red answered, green at work, amber bounced) were run through a colour-blindness check on both grounds, and each is always drawn with its own sign and its word.

- **The site's fewer words.** `data-words-fold="off"` on the html: the page is a tool whose folds are its own, and theme.js's fold would have renamed them 'Read more'.
- **On a phone.** One column, the boxes a little larger, no sideways scroll.
- **Head.** `noindex, nofollow`. The page is in neither the sitemap nor the gallery; it is on assorted pages (`/pages`) since 29 Dec 2026, at David's word, by the `assorted-pages` line in its head, with a line that says it's sealed and no picture. Its open words say no more than the register's own open headings.

**Plugged in.**

- **The go menu.** 'the schools register' is in the catalogue a hand chooses its places from (theme.js `WORK`, id `factory/schools`, shape `bare`), off until chosen (`DOORS_OFF`), as the other two are.
- **`/colours`.** Its card for `colour:schools` names the page once `lists:colour:schools` 2 holds 'factory/schools — …', in `lists:colour:outreach`'s shape, written under weft's key once the page is live, so the card never links to a page that is not there.
- **The register.** `schools:keel` 8.6 and 8.9 tell every session that writes a line what the page reads from it.

**Checked.** By weft, 23 Dec 2026, against a local beach (`scripts/check-schools-register.mjs`, 44 checks, all passing): the real handler (pscale-beach `scripts/local-beach.mjs`) on a scratch folder, the beach's own voice and seal from the same checkout, every other address refused, and every block made up, 97 schools and agencies and 15 posts sealed in a colour founded for the check.

- With no key, nothing but the seal; a wrong key refused and never kept; a key the colour keeps no copy for told so, with the holders named.
- A holder's key opens every line. The marks, the counts, what waits, the numbers to ring, the wall, the filter, find, the calendar, the places, the closed fold and the opened line are each checked against the made-up register.
- A line whose words are HTML is shown as words, and a link that is not https is no link.
- The page sent nothing to the beach, the key is never kept in plain text, and a reload opens the lines with no question.
- No sideways scroll at 1280 or 390, no script error, light or dark.

The colour's current turn is read past nine turns (27 Dec 2026, lane group-lists.1): at the tenth the beach nests the colour's block and the turn stands at 11. `holdersOf` finds the last turn however deep it stands, as the beach's own seal does; before, the page would have named nobody.
