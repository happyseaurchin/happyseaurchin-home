# `animations/jungle-beach.html`

Jungle beach (4 Dec 2026), at `/animations/jungle-beach`: David's 3D map of the beach's proposals, made by keel as The Beach in Layers and renamed when weft brought it to the site, at David's word ("Change title to jungle-beach", lane jungle-beach.1). The name is his month's line for the plex at `now:happyseaurchin` 2026430000: "the jungle that grows from the sand". Seven pieces: six nestle round one point, the core, the AI Upgrade (until 14 December 2026, Tech), relational, business, other industries, and games with the RPG; the seventh, since 12 December 2026, is the maths, one sun at that point, in the middle cell the six leave free (below). Until then the games and the RPG were two pieces, and seven nestled round the point. Each is one membrane of light in its own colour, drawn round its own network of suns (22 groups and 111 items since 28 December 2026; 21 groups, 106 items with the maths, 102 before it). The pieces open out along their own axes, with the words on a plane facing the viewer. The back fades and is veiled behind the front.

How it is used:
- Drag to turn it; pinch or wheel to come close.
- Tap a piece, or its colour in the bar, to open it out. Tap a sun to open it to its items, and an item to read its line and open its page. 78 items have a page, each opened in a new tab, every one served (73 checked on 4 December 2026, the 17 in the maths and in Verso and Convo again on 12 December):
  - 65 open their own page: a proposal's snazzy view, where its plain page's Snazzy button goes, or a page such as `/listening`. One of them, LEROs on the Commons, stands on another site.
  - 8 open a proposal's plain page at `/proposal/<name>`. These proposals have no page of their own.
  - 5 open the site's other pages: `/minimal`, `/globe` and `/fotronic`, and since 12 December `/constellation` and the first XQ film, `/animations/the-glass-wall`, which leads to the other three.
- A piece's card ends its first line with *Two-pager ↗*, the PDF David made for that piece, opened in a new tab (15 December 2026, below).
- All goes back to the whole. Words puts the names in the scene: the pieces in the whole, the suns of an open piece, and in an open sun its items and the suns beside it. With Words off the scene carries no names, and the card names what is open. The tour walks from piece to piece, and from sun to sun once a sun is open. `?words` opens the page with Words on (5 December), and pressing Words writes or drops it, as Ready does `?ready`.
- Ready shows what is ripe now. The ripe suns and their glow burn brighter, a sun with only some of it ripe burns at half, and the rest fall back. Each card, the colours in the bar and the names in the scene dim to match, and the tour stops only where something is ripe. `?ready` opens the page with it on. Ready is a toggle like Words, right of it on the buttons' line.
- The routes are hashes: `#all`, `#<piece>` and `#<group>`, by the ids in the page's `PIECES` and `G`. The maths is `#maths`, its one sun `#xq`. The games and the RPG are `#games`; `#rpg`, the RPG's own piece until 12 December, opens them too.

It is one WebGL2 page, drawn analytically in one pass per piece with a bound to skip it (no three.js, no video model). It loads Fraunces and Instrument Sans from Google Fonts and nothing else from outside. Where WebGL2 is missing, the same content stands as a plain list, which screen readers get either way.

## Where it came from

keel made it in the claude.ai Project Keel with David by voice on 3 and 4 December 2026 (`history:keel` 572, 574, 576 and 577; `stash:keel` 561 and 564). The first version had raymarched metaballs in a water column. The second was the Soma-cube version (the artifact `HDUzqLmnVpbEFQYvgzfzkP`, kept to go back to). Version 2 let the bobbles loose (`JvDqVVGncY3KVz6AodazCY`, version 1796382600-344d). David on version 2: "a complete thing of beauty". He asked keel to leave it be and handed it to weft with one change (keel's handover at `pool:weft` 1162).

The pull request's first commit carries the page as he handed it over, byte for byte (67,847 bytes, sha256 `6399a247…bd1125`, the hash keel gave). The next commit carries every change made here, so the diff between them is the whole record.

## What changed here

- **The name.** The `<title>` and the heading read Jungle beach.
- **The site's head.** A description; og title, description and image (the still); the torus icon. A first script marks the page `framed` inside another page and `stage` under `?stage`.
- **The way home.** "All the animations" sits under the header's words. It is hidden in a frame, and inert while a piece is open (the header fades then). The header's words take the same dark shadow as the page's own floating labels, so they read over the lights.
- **David's one change, through keel: the whole fills the screen**, a large system in front of you rather than a small object in the middle. `allGoal()` used to fit a generous bound round everything into the room between the header and the bar (a factor of 1.02). It now fits the full height and width, the height by .7 and the width by .85, with no offset. The header and bar lie over the lights, and a little reaches past the edges as it turns. On a laptop the height binds; on a phone the width does, and the whole fills the width. The opening view and every return to the whole go through `allGoal()`. The piece and sun views are as keel left them.
- **`?stage`**: the lights alone, with the header and bar hidden, for the band on `/virtual-ai-agents`.
- **Resting out of view.** In a frame it rests while the frame is out of view: an IntersectionObserver watches the canvas, and the frame loop returns at once. The page it stands in doesn't pay for it.

## The suns, lit (4 December 2026, at David's word)

As handed over and as first merged (#891), the comment after the first `put` of each group's sun point ran on over the two calls that follow it in the frame loop:
- `put(g.si, 1, …)`, the sun point's place and the radius of its bright heart;
- `put(g.si, 2, …)`, its colour.

So every group's sun point stood at the origin, unlit and colourless. Its share of its piece's glow was drawn there in black, and the seven pieces' fields met in a dark ball at the one point they nestle round.

Shown that the same afternoon, David said: "I think we should get rid of the black sphere". He asked to see first what the suns would look like. He was shown three versions, as stills and in one preview page with a switch:
1. as it was, with the dark ball;
2. the two calls restored, with the heart's light left off: the ball gone, the glow alone;
3. the two calls restored as keel wrote them.

He chose the third: "Deeper and 3" (with the depth below).

The two calls now stand on their own line. So each of the 21 groups' sun points stands at its group's place, in its colour, with its bright heart, at the hub where the group's threads meet. The heart is a small star whose middle is its colour mixed half with white, bright enough to read as white, with a soft halo of its colour round it. Each piece's glow is drawn round its suns as well as its items, so the pieces are rounder and fuller, and overlap more. Nothing dark stands at the centre. Opened, a piece shows its suns brightest; an opened sun becomes a sun of its own, as before.

## The depth (4 December 2026, at David's word)

With the suns lit, the pieces overlap more. David asked: "Can we fade the background through the images because they're transparent right now, but the back images are kind of interfering with the front images? … Is there a way of doing some kind of effect so that the front is more obvious than the back?"

Two things were added to the shader. Both are measured from the point looked at, the camera's distance to its target, so they follow the view as it turns and as a piece or a sun opens.
- **The back recedes.** Behind that point, every light, thread and membrane fades with its depth and softens: its light spreads wider and dimmer. In front of it, a piece lifts a little.
- **Each piece veils what lies behind it**, like frosted glass. Where a piece's glow covers a pixel, the pieces behind it there are seen through it, dimmed. The order is taken at each pixel by depth and turns over softly, so nothing pops as the whole turns. Where no veil lies, the light adds up as before.

He was shown three strengths, as stills and then in the preview with the suns, and chose the strongest, Deeper. Its numbers stand in the page's script: `DEP` (the back fades 1.8, softens 2.2, the front lifts .35) and `VEIL` (a piece veils .65 of what lies behind it, and the order turns over within .08 of the distance looked at). With every one of them at zero it draws as it did before, to the pixel.

The preview was a private claude.ai artifact (Jungle beach preview), its switches in a panel at the top, after David could not find them in the bar on his phone.

## The card waits for its view (4 December 2026, at David's word)

As handed over, a tap on a piece's button, the tour's next or a sun put the new words into the card at once, while the card still stood in view. So the card showed the next title, faded out, and faded back in with it once the view had turned. David: "the card gets replaced immediately with the next one … it's either fading away, or it just cuts, gone. And then it moves around, and then it fades, emerges into view. So that's the first time you see the new card."

Now `cardOut()` runs before the card is filled, in `showPiece()` and `showGroup()`:
- The old card fades away as it did, in a copy that keeps its own words. The copy is hidden from screen readers, cannot be focused, and is removed after .6 s.
- The card itself goes at once (`.p3.cut` turns its fade off for that moment). It takes the new words out of sight, where it is still measured for the framing.
- It fades in as before, once the view is six tenths of the way round.

Going back to the whole is unchanged: no new words are put in, so the card fades away with its own.

## The card takes every tap, and a name opens its proposal's own page (4 December 2026, at David's word)

David, on the live page: the sea, on Power-with's card, "doesn't go to the proposal". A tap on it went to Silo Buster.

The cause was the card itself. It scrolled when its words ran long (`overflow: auto`), laid on its plane in the scene. In some views Chromium's hit test misses a box like that, which clips what it holds, and a tap on it falls through to the canvas. There the nearest sun under the finger opens, and under the sea's name that was Silo Buster. The share of the card that took a tap, before:
- **None.** All of Power-with's card at 390 by 844 and at 1440 by 900; Silo Buster, Flock World and Coil–Fotronic at 390 by 844; Meeting at 1440 by 900.
- **Part.** Open KV beach (61% at 390 by 844, 1% at 1440 by 900), First contact (51% at 1440 by 900) and Pscale blocks (84% at 390 by 844).

`overflow: hidden`, `overflow: clip` and `clip-path` on the card missed alike. With nothing clipping the card, it took every tap.

Now the card is a frame: its border, rounding, background and shadow, with nothing clipped. The box inside it (`#card > .in`) holds the words and scrolls. It takes the height the card had, less the frame's two border pixels. The fading copy keeps that box's scroll.

Each item's link is now its proposal's own page wherever it has one: 57 links moved there from the plain page, the sea's to `/the-sea`. The names, their lines and their order are unchanged.

A version listing each sun's proposals as rows on its card, each with its page, was set aside at David's word. The links were already there, behind each name.

## Words governs every name in the scene (4 December 2026, at David's word)

As handed over, an open piece named its suns in the scene whether Words was on or off. Only the whole and an open sun waited for Words. David: "Get rid of the intermediary big titles on the blob, because they should only appear if words is actually highlighted … They should only appear if the tab button toggle for words is on. Otherwise, they shouldn't be visible."

Now a sun's title stands in the scene only with Words on, in an open piece as in an open sun. A piece's card still lists its suns, and a sun still opens from its light or its row on the card.

## Ready shows what is ripe now (5 December 2026, at David's word)

David, on 5 December: the map was "just another navigation method", and it should show the business gap: "what's the thing that we should be working on", what is ripe to invest in now. He asked how to show it: "Maybe we have to dim the rest and show the brightness … including the entire blob … So we toggle on the button and it shows what is ready. Is that beside words, for example?" Colour "might interfere".

What is ripe, at his word, stands in the page's `RIPE`:
- **The core, whole**: pscale blocks, coloured stigmergy and the open KV beach ("the three things combined … is investable").
- **First contact and the health check**, with kin and threads ("upgrades and LLM's memory and so on").
- **Verso and Convo**; **the magic mirror, the globe and the string** in Small products; **the sea** ("We have that as an app") and **the mind meld** in Power-with.
- **All of Silo Buster and open business** ("The entire silo buster and open business constellation is ripe"), and **Making a meeting** and **the garden**, each whole.
- **The RC app and LERO**; **Flock World, Migration and Forage**; **Coil, Fotronic 3D, Fotronic and Tronic Glass**.
- Not yet: pocket beach ("We haven't created the Pocket Beach yet, but that's the one that we'd like to invest in as timing"), the RPG ("not quite ready yet"), and everything he did not name.

The mind meld, the garden, the magic mirror, Making a meeting and Tronic Glass came with his answers later that day, when asked: "Pocket Beach is not ready. Mind Meld is ready. The garden is ready. The magic mirror is ready. Making a meeting is ready. Tronic glass is ready." He named the garden and Making a meeting by their suns' titles, so each is ripe whole.

A sun given `true` in `RIPE` is ripe whole; a sun given names is ripe in those alone. A sun burns full when all its main items (size 3) are ripe, and at half when some of what it holds is ripe (Power-with, for the sea and the mind meld). A piece holding nothing ripe (the RPG) falls back whole. Since 12 December the RPG's two suns are in Games and the RPG, where they fall back as suns while Flock World and Coil and Fotronic burn, and the maths, holding nothing ripe, falls back whole.

How it shows:
- **In the scene.** With Ready on, a ripe sun's share of its piece's glow and its heart burn at 1.3 times the view's own level, a half-ripe sun at .7 and the rest at .4. A ripe item burns at 1.4 and the rest at .45, and a thread between two suns takes the lower of the two. So the core's whole blob burns and the RPG's sits at about mid, still in sight. The three steps are even, each about 1.8 times the next. No colour changes. The view's own brightening and dimming (the whole, an open piece, an open sun) stand as they were; Ready scales them.
- **On the cards and in the bar.** A ripe sun's row and a ripe item's chip take a border and a soft glow in their own colour. What holds nothing ripe falls to 60%, including the RPG's colour in the bar. The names in the scene, with Words on, fall to 55%.
- **How far the rest falls**, at David's word once it was live (5 December): "A little less faded, please … so that we can see the highlighted ones, and then the other ones is kind of mid-level. You've faded it so completely it's almost invisible, which is not the point … the brightness is correct in terms of ready, and the fadedness is too much. It just needs to be put back just one level as opposed to the 2 levels that you've created." The first cut, live in #901, had the rest at .07 (items .1), the half-ripe at .5, and on the cards and bar 40%, with the names at 30%. The ripe kept their brightness, and the level was chosen by eye at 390 wide from .3, .4 and .5.
- **The header** says what Ready does while it is on. With `?stage` the header and bar are hidden, so `?stage&ready` would put the ripe view in a band.
- **The tour** skips what holds nothing ripe: from the whole it walks the core, the AI Upgrade, relational, business, other industries and games, then back to all. Within Business, Silo Buster goes on to Making a meeting, Power-with and the garden, past Passing it on.
- **The address** keeps it: pressing Ready writes `?ready`, so a link carries the ripe view. Words does the same with `?words` (5 December, at David's word), both through one `keep()`, and the band on `/virtual-ai-agents` opens the page as `?ready&words`.
- **Screen readers.** The list marks each ripe item "Ripe now." while Ready is on.
- **Where the button sits**, at David's word (5 December: "You have to put it to the right of words … it's just another toggle"): right of Words on the buttons' line, at every width, and the colours' line is left whole. A first cut put it at the end of the colours' line on a phone, and he set that aside: it interfered with the row of section buttons. On a phone the buttons' line was already full (All, Words, back, Next), so the tour's button gives way. Its name is cut short with an ellipsis rather than the line breaking. At 480 wide or less the buttons' padding goes from 15 to 12 and the gap between them from 8 to 6. The tour's button drops its "Next:" there, reading "Business ›", and screen readers still hear "Next: Business ›". On a tablet, and at 1280 when the Next label is long, the colours take one more line than before.

## The maths at the heart, and the games and the RPG as one (12 December 2026, at David's word)

David, on 12 December, in chat to weft (lane jungle-maths.1), after keel's constellation of the maths went up at `/constellation`: "I'm looking at Jungle Beach, and I'm wondering if we could add another section to do with maths … it is the underlying mathematics that plug into the generation of the Convo, or effectively the Verso app. So it is all about the maths." He named what it should gather: the main film of what XQ is and the films that derive it ("the reflexive side of maths, the mind doing the maths"), the constellation itself, the decision block, the run-up and the middle point that will make Verso, the six jumps, and three uses: education and therapy, the field equations for 2033, and better AI through the Convo. And where: "Or we put it in the middle, actually, because there is a space in the middle. So we could have it in the middle, which is quite an interesting place for it."

**The space in the middle.** The pieces' 21 suns stand in 21 of the cube's 27 cells (`cell` in `G`). Six are free: the middle, (0, 0, 0); the three above and in front of it, (0, 1, 0), (0, 1, 1) and (1, 1, 1), which make a twisted four-cube chain like one of the Soma cube's two screw pieces; and two bottom corners at the back. The middle's neighbours are the core below, Verso and Convo in front, Education behind, Silo Buster on one side, Flock World on the other, and the free cell above. It is where the dark ball stood before the suns were lit (above).

**The first cut, the same afternoon** (commit `f5e0533` on the branch): an eighth piece of five suns, XQ at the middle and four in a level ring round it, each beside the piece it feeds (the six jumps by the games, education and therapy by Education, field equations for minds by Business, the maths of the Convo by Verso and Convo), 38 items, the ring blooming out as the seven drew back. David, seeing it: "The maths is too large. I think it should be one, with a few around it -- conflate the five down to one, and lose the detailed resolution of each perhaps? That should make it tidier." And: "Perhaps merge RPG with games to form a block of four, an L?"

**What the maths holds**: one piece, Maths, "at the heart", in glass (`#9fe6ff`), with one sun, *XQ: the mind doing the maths*, and twelve items round it, every line the constellation's or keel's:
- its two main ones, the glass wall (film one of four, which leads to the other three) and the constellation;
- the headline of each of the first cut's other suns: the six jumps, field equations ("by 2033?"), How are you listening? (for education and therapy) and the decision block (for the Convo);
- and small, keel's own from Relational's maths sun: XQ by trying it, water geometry, pscale lab, receptive affinity (no line or page), sticky maths and negative space.

The detail the first cut added (films two to four, the initial mapping, the thirty integrals, the state stack, keel's synthesis, the us–them separator and the rest) is in the constellation, a tap away.

**What moved.** Relational's sun *The maths around it* became the maths' one sun, keeping its place in `G`. The decision block went from Verso and Convo to it, with its page and line (Verso and Convo had held it bare); Verso and Convo keeps the middle point, the run-up and determinacy, and its words say the decision block they walk stands in the maths at the heart. Relational keeps two suns, its words ending "and the maths it is built on at the heart".

**The games and the RPG, one piece.** The RPG's two suns, Onen RPG and Game ecology, joined the games' piece in its blue, as *Games and the RPG*, "the other side", its words both pieces' words. The four suns already stood in four cells making a square on the cube's side, (1, 0, 0), (1, 1, 0), (1, 0, −1) and (1, 1, −1), so merged as they stand they are a square block of four, joined in a ring, not an L. An L wants one sun moved: Flock World up into the free corner (1, 1, 1) makes three in a row with Onen RPG turned down at the end. The preview offered both, with a switch, and David chose the square: "Square then pr and merge" (12 December 2026). With Ready on, the RPG's two suns fall back and the piece stays lit for Flock World and Coil and Fotronic.

**How it is drawn.**
- **It stands, and the six settle round it.** The one sun is set at the very middle, not settled, and the six are kept a little closer to it than to each other (`HNEAR` 1.12 against 1.35). The whole grows about 2% (the bound round everything from 5.40 to 5.52).
- **Everything else draws as before.** XQ's sun keeps the old maths sun's place in `G`, and its random draws for a jitter are taken though not used, so every other sun's draws are as they were. The opening view is chosen from the six alone, so the page opens on the side it always has, the games and the RPG where the RPG's pink was.
- **It has no axis.** Every other piece opens out along the line from the middle through its own centre; the maths has none (`u` is zero). Opened, it stays where it is, the six draw back further (`HB`, .6 more), and it is looked into from above, the side the cube leaves open, leaning a little (`HTILT` .45) towards wherever the viewer already is. Its sun is looked at from the same side.
- **Its light shows through.** Each piece veils what lies behind it; the heart, inside them all, is veiled at .4 of the rest (`HVEIL`, the shader's `uHt` and `uHv`), so in the whole its one sun shows as a small glass light at the middle.
- **A tap on that light opens it.** In the whole, a tap within three quarters of its sun's room opens the maths, though the pieces round it stand nearer; elsewhere a tap opens the nearest sun's piece, as before.
- **Its words.** The header, the description and the screen readers' label say six pieces nestle round the maths at their heart; the bar names seven pieces.

**Ready.** Nothing in the maths is in `RIPE`: David named none of it on 5 December. So with Ready on it falls back, the tour skips it, and the 51 ripe items are as they were. Which of it is ripe is his word to give.

**The tour** walks the core, the AI Upgrade, relational, business, other industries, the games and the RPG, and the maths last.

**The bar** has seven colours again. Measured against the page as it was at 23 widths from 320 to 1440, it is the same everywhere but two narrow ranges, where the longer name *Games and the RPG* takes the colours to a second line: in the whole at about 1190 to 1220 wide, and with a piece open at about 1260 to 1280. At 360 with a piece open the tour's name is no longer cut short.

**The gallery's words** on the beach were brought to it as it went live (12 December 2026, beach-log, lane jungle-maths.1): `animations` 2.8 and the Apps summary at 2 say six pieces of light round the maths at their heart, and the provenance at 2.85 names the change.

## AI Upgrade (14 December 2026, at David's word)

Tech, the piece above the base, is AI Upgrade, at David's word in keel's chat that morning ("this might be better in the tech -- which should be changed to AI Upgrade"), handed to weft at `pool:weft` 1261 and done by lane parlour-sweep.1. Its title in `PIECES` reads AI Upgrade, and its card opens "What the beach adds to an AI, above the base" where it read "The tech above the base". Relational's tag reads "Off the AI Upgrade", the Shore's card opens "The economic part of the AI Upgrade", and the page's description, `/virtual-ai-agents` and the gallery's words at `animations` 2.8 name it so. Its id stays `tech`, so `#tech` still opens it. David also wondered whether the maths items that improve AI (meaning held in coordinates, Bayes from inside, self-composing intention, A2A) belong in it. That is not ruled, so the suns stay where they are until he says. The still names no piece, so it stands as it was.

## The two-pagers (15 December 2026, at David's word)

David made a two-pager for each piece, PDFs in his Drive's Beach 2-pagers folder (14 December), and asked weft in chat (lane jungle-links.1): "there are no links to them from each blob, core, AI Upgrade etc. Can you please add them discretely?"

Each sheet prints this page at its own piece's hash under ECOSYSTEM, and that is the pairing:
- the core (`#core`): *The pscale block and the beach*;
- AI Upgrade (`#tech`): *Your AI, upgraded*;
- Relational (`#relational`): *Convo*;
- Business (`#business`): *Silo Buster*;
- Other industries (`#industries`): *The RC app*;
- Games and the RPG (`#games`): *The arcade*;
- Maths (`#maths`): *XQ Maths*.

Each piece in `PIECES` carries `two`, its sheet's title and Drive file id. The piece's card ends its first line, where the piece sits ("The base"), with *Two-pager ↗* at the right, in the card's muted grey, faintly underlined, brightening on hover. It opens the sheet in Drive's viewer (`drive.google.com/file/d/<id>/view`, as `/funnel-and-door` links its one-pagers) in a new tab, and the page stays on the piece. Screen readers hear the sheet named ("Two-pager: The pscale block and the beach, a PDF on Google Drive"), and a pointer resting on it shows the sheet's title.
- **Why the first line.** On a phone five of the seven cards scroll (all but Relational and Maths), so their foot is out of sight until scrolled; the first line is always in view. The link takes no line of its own, so no card changes size. Its padding gives a finger room to tap it, about 92 by 33, without moving the line.
- **A sun's card** names its piece and carries no link: the two-pager belongs to the piece.
- **The list**, for screen readers and devices without WebGL2, has each piece's link under its words, in the green of the cards' links.
- **The sheets are open to anyone with the link**: the folder is shared so, and each sheet with it (read 15 December). A new version uploaded to the same file in Drive (Manage versions) keeps its link. Since 18 December 2026 a new file put in under the old name is found by its name in the next-phase folder, and the page needs nothing (below).

## The next-phase set, and the whole (16 December 2026, at David's word)

Since 16 December 2026 each piece's *Two-pager ↗* opens its sheet in the next-phase set, at David's word in chat with weft (lane two-pager-growth.1): "Go for it". Each of the seven now shows what it grows into: a next-phase card under the ask on its front, and the return a month by adoption on its back. They are new files in Drive's *Beach 2-pagers, next phase*, made from a new Design canvas beside the first, and each is open to anyone with the link, as the first seven are. The first seven still stand in *Beach 2-pagers* with their own links, unchanged. The new ids are in `PIECES`, where the old ones were.

**The whole.** With All in view and the zoom at either end (wheel or pinch out to 90, or in to 2), a quiet *the whole* fades in at the top right, in the title's Fraunces at 14px and the cards' muted grey. It fades out as soon as the zoom leaves the end or a piece opens, and never shows in `?stage` or where WebGL2 is missing. It opens a further sheet in Drive, kept in a private folder of its own that inherits no sharing, so only those David shares it with can read it; anyone else is asked by Drive to sign in. The check runs once a frame (`atEdge` in `frame()`), so the wheel and a pinch both reach it.
- **Where it sits.** Top 10px, right 16px. On a phone it stands to the right of *Jungle beach*, above the paragraph, clear of the title's words at 390 wide.

## Real estate's own two-pagers (17 December 2026, at David's word)

The Real estate sun, in Other industries, has two-pagers of its own since 17 December 2026, at David's word in chat with weft (lane two-pager-growth.1): "Yes, link them on jungle-beach, PR and merge". *Sundial House* is for construction, and *The house chain*, Common Ground's home sale, is for estate agents and conveyancers. Both are in the next-phase set in Drive, open to anyone with the link.
- **The sun's card** names both at the end of its first line, *Sundial House ↗* and *House chain ↗*, in the quiet grey of the piece card's *Two-pager ↗*. Where the card is too narrow to hold the piece's name and both, as on a phone, the two take a second line at the right, and the piece's name keeps its own.
- **Each item's note** carries its own sheet. *Sundial House* gives its line and *Two-pager ↗*; *Common Ground* gives its line, *Open its page ↗* and *Two-pager ↗*, which opens The house chain. An item's sheet is the fifth field of its row in the group's `it`, and a sun's sheets are `two` on the group.
- **The list** for screen readers carries both under the sun's words.
- The piece's own card is unchanged: its *Two-pager ↗* still opens The RC app.

## New versions of two sheets, and the colour keys (18 December 2026, at David's word)

Two sheets have new versions since 18 December 2026, at David's word in chat with weft (lane jungle-pdfs.1): "Some of them have been moved to the archive, and new versions have been put into that same folder. So if you could redo that, please". Each new file stands in *Beach 2-pagers, next phase* under the old name, open to anyone with the link. Each old one is in the folder's *Archive*, renamed ", earlier", and still opens. The new ids are in `PIECES`, where the old ones were:
- **The core**: *The pscale block and the beach*, its colour-key wording tightened, made by keel from the canvas *Jungle Beach two-pagers, next phase* (`pool:weft` 1317).
- **Other industries**: *The RC app*, rewritten around people, the LEROs and Community Recovery's own app. The earlier one was framed around Common Ground.

The other five pieces, Real estate's two sheets and *the whole* still open the files they opened before.

**The colour keys.** At David's word through keel the same morning (`pool:weft` 1317), the page says what the core sheet says: *colour key* is the noun and *seal* the verb.
- The core's words: "a colour key that decides who can read each line (coloured stigmergy)".
- Coloured stigmergy's line, on the core's card: "Colour keys that decide who can read each line, and the beach's promises."
- Its words open "Cryptographic access control on an open server: a line sealed in a colour is read only by those who hold its key, and the server stores what it cannot read. Pages that seal, a private chat." The sentence after them is unchanged.
- Its item's note: "A line sealed in a colour is read only by those who hold its key, never by the server: pages that seal, a private chat."
- Host-proof's note ends "what the latch and the colour keys add."

## The sheets found by name (18 December 2026, at David's word)

Since 18 December 2026 the page finds each sheet in its Drive folder by the file's name. David asked weft in chat (lane jungle-pdfs.1): "whenever I do any changes now to the PDFs, I then have to, it has to signal to you, and then you need to do these changes. Is there a way we can make this a bit more efficient?" Then: "Yes, build the folder lookup".

**How a sheet is changed now.** Put the new PDF in *Beach 2-pagers, next phase* under exactly the old file's name. Then move the old one to the folder's *Archive*, or give it another name. The page opens the new one within a minute or two, and nobody needs to tell weft. Uploading by hand under the same name, Drive offers *Replace existing file*, which keeps the old link and needs nothing either.

**How it works.**
- On load the page asks `/api/two-pagers` (`api.md`), which reads the folder's own list from Google. Its answer names each PDF standing directly in the folder, by its key, with its id.
- A key is a name in lower case, with ".pdf" and a copy mark such as " (1)" dropped, and anything but letters and digits made a single space. Each sheet's title, on a piece, on a sun and on an item, is keyed the same way (`sheetKey`, kept the same in both files). So *Your AI, upgraded* finds "Your AI upgraded.pdf".
- Every sheet whose key the folder holds takes that file's id: in the data, in the list, and on any card or note already open. A file renamed "(superseded)" or ", earlier", or moved into the Archive, stops counting. Where two PDFs share a key, the one changed most recently wins.
- **The ids in `PIECES` stay as the fallback.** They stand until the answer comes, and wherever the folder can't be read or holds no such sheet. Keeping them current is still good, but nothing breaks while they lag.
- *The whole* is in the private folder, which the list can't read, so its link stays as it is. A sheet given a new name needs its title changed here, since the title is how it is found.
- `?stage` doesn't ask, since the band shows no links.

**The one risk.** The list is Google's embeddable view of a shared folder, a page Google doesn't document. If it changes, the function answers 502 and the page quietly keeps the ids it carries. A sheet changed after that day would then open its old version until someone looks. `https://happyseaurchin.com/api/two-pagers` shows at once whether the folder reads.

## The pscale beach, and Nomad RPG (18 December 2026, at David's word)

Four sheets have new versions since the afternoon of 18 December 2026, and the RPG has a sheet of its own, at David's word in chat with weft (lane two-pager-growth.1): "add Matthew Bushell as individual to core (pscale block etc -- i think it should be renamed to pscale beach), convo, arcade, you AI upgraded", "a separate two-pager on Nomad RPG", and "Yes to rename the core card on the beach and add links to Nomad RPG and you may have to change some other text which emphasised Onen."

**The sheets.** Each new file stands in *Beach 2-pagers, next phase* under its name, open to anyone with the link, and each old one is in the folder's *Archive*, renamed ", earlier" (the core's "The pscale block and the beach, 18 December"), and still opens. The ids in `PIECES` are today's files:
- **The core**: its sheet renamed *The pscale beach*, with Matthew Bushell among the key people. A sheet is found by its title, so the core's `two` carries the new title; the piece itself is still *The core*.
- **AI Upgrade**: *Your AI, upgraded*; **Relational**: *Convo*. Each with Matthew Bushell among the key people, its back column compressed.
- **Games and the RPG**: *The arcade*, now led by its own games (Delve, lobbies, teams and cups, chess next), the RPG handed to its own sheet.

**Nomad RPG.** A new sheet in the same folder: Onen, played in words in David's world of Urb, run by the Nomad system, its doors (mirror.onen.ai and the pages), Orik's Backpack as the socket for small games, pictures of play, and what it can grow into.
- **The RPG's two suns** each name *Nomad RPG ↗* at the end of their card's first line, as Real estate names its two: Onen RPG and Game ecology.
- **Three notes** carry it as *Two-pager ↗*: *Onen RPG* and *Nomad* on Onen's card, and *game ecology*, after its *Open its page ↗*. The sheet is the fifth field of each item's row, and `two` on each group.
- **The list** carries it under both suns' words. The piece's own card still opens *The arcade*.

**The words that leaned on Onen.** With the arcade led by its own games and the RPG on a sheet of its own, the page no longer calls Onen the world everything plugs into, and Nomad is its rules: the socket is the game ecology's, where what a character carries opens a game.
- The games' words were "The arcade, where any game made with an AI plugs into the beach: Flock World for groups playing live, and the light-cycle family of Coil and Fotronic. Beside them the RPG: Onen, the world everything can plug into, with its drop-in and voice play, and the game ecology of small games played inside the story." They are "The arcade, where any game made with an AI plugs into the beach and plays on phones, with lobbies, teams and cups: Delve, Riposte, Football and Tank among eighteen, Flock World for groups playing live, and the light-cycle family of Coil and Fotronic. Beside them the RPG, with a sheet of its own: Onen, played in words and resolved by Nomad, and the game ecology of small games played inside the story."
- Onen's line was "The world everything plugs into."; it is "Onen in Urb, played in words."
- Onen's words were "Onen, the role-playing world everything can plug into. A drop-in link lands a newcomer in a scene already under way with a ready-made character, voice play lets people play by speaking, and Nomad is the socket the smaller games plug in through." They are "Onen, the role-playing game played in words in David's world of Urb, at mirror.onen.ai or through any AI. A drop-in link lands a newcomer in a scene already under way, voice play lets people play by speaking, and Nomad decides what happens from a character's force, the place and luck."
- Nomad's line was "The socket the smaller games plug into the RPG through."; it is "The rules that decide what happens: a character's force, the place and luck, read into seven bands."

## Pscale Beach (18 December 2026, at David's word)

The base piece is named *Pscale Beach* since the evening of 18 December 2026, at David's word in chat with weft (lane two-pager-growth.1): "Rename the core to Pscale Beach." Its sheet had been renamed *The pscale beach* that afternoon (above), and the piece now carries the name too: on the bar, its card, the list, the tour and the page's description ("nestled round the maths at their heart: Pscale Beach, the AI Upgrade, …"). It still sits at "The base".
- **The id stays `core`**, so `#core`, the ecosystem's links to it and the *jungle-beach#core* printed on the sheets all still land.
- **The ecosystem constellation** reads its pieces from this page, and its `data.json` was read again the same evening, so it names Pscale Beach too (`ecosystem-index.md`).
- **The sheet** is titled *Pscale Beach* too since later that evening, at David's word: "Yes, retitle the sheet Pscale Beach too." Its new file, *Pscale Beach.pdf*, stands in the folder, and *The pscale beach* is in its Archive, renamed ", earlier". A sheet is found by its title, so the core's `two` carries *Pscale Beach* and the new file's id.
- The canvas the sheets are made in names its page *Pscale Beach*.

## Glass 2, and Find (18 December 2026, at David's word)

At David's word in chat with weft (lane glass.1): "add glass to the jungle beach … and yes add find please".

**Glass 2** (`glass.md`), keel's walkable nine-slide talk, stands in Relational's sun *Small products* right after Iris, the eye it goes alongside: size 1, as Iris is, opening `/glass`, and not on the ripe list (an experiment). Its line: "A talk walked the way a block is walked: nine slides of nine pages each, laid out like a keypad and wrapping like a torus." So the sun says "Around it: Iris, Glass 2, earth beach", and the page holds 107 items, 79 with a page. The ecosystem constellation reads its card from here now (`ecosystem-index.md`).

**Find.** A round button at the top right, a magnifier with *Find* beside it on a laptop and the magnifier alone on a phone, and the / key, open a sheet over the lights with a word box. Typed words find every piece, sun and item whose name, line or place holds each of them, each word matched from its start, the closest first: a name that begins with the words, then names that hold them all, then the rest, pieces before suns before items where they tie. Each row shows its colour, its name, where it stands (*a piece*, *a sun in Relational*, *Small products · Relational*) and its line. A tap, or Enter for the first, opens it as the scene does: a piece or a sun opened out, an item opened in its sun with its line and its page on the card. Escape or × closes it. Accents and apostrophes are folded away for the matching only.
- The code stands inside the scene's own run, so it is there only when the lights draw; without WebGL the page is its list already.
- While the sheet is open, the arrows and Escape leave the tour alone.
- *The whole* steps left of the button (104 from the right on a laptop, 66 on a phone), and on a phone the header is narrowed to clear it.
- The `?stage` band hides the button, as it hides the bar.

Checked in headless Chromium with WebGL on SwiftShader at 1280 by 800 and 390 by 844: 'glass' brings Glass 2 first of four and Enter opens Small products with its line and *Open its page ↗* to `/glass`; 'verso' brings the sun Verso and Convo, then the item Verso, then the piece Relational; the arrows do not move the tour while the sheet is open; / opens it and Escape closes it; no script error (the one failed request is `/api/two-pagers`, a Vercel function the local server does not run). `jungle-beach.html` 95,964 bytes, `2953af52…57b7c30d`, with the base's sheet titled Pscale Beach beside it (#1086).

## Tidied, one way to change a sheet (18 December 2026, at David's word)

That evening every sheet in the set had a new version (the *Built on* line of nine naming Pscale Beach), and David, of the file ids: "Do what is necessary please to tidy things up." Since then:
- **The ids the page carries are today's files**, all of them: the seven pieces, Real estate's two and Nomad RPG on the RPG's suns and items. They are only the fallback; the folder lookup decides.
- **The ecosystem constellation finds its sheets by name too** (`ecosystem-index.md`), so neither page needs a change when a sheet changes. Its own fallback ids, in `ecosystem/data.json`, were made today's the same evening, and no archived id stands anywhere in the site.
- **The one way to change a sheet**, for anyone: put the new PDF in *Beach 2-pagers, next phase* under exactly the old file's name, and move the old one into the folder's *Archive*. Both pages open the new one within a minute or two. A sheet given a new *name* is the one case that needs its title changed here, since the name is how it is found.

## The whole, in line with the ten sheets (19 December 2026, at David's word)

David, the next morning: "Just update the whole sheet, please, to get in line with all the sheets that we've got so far." The private sheet behind *the whole* was made on 16 December over the first seven; it now names Pscale Beach, lists all ten sheets (Sundial House, The house chain and Nomad RPG added), counts their next phase together at about £27m a month (it was £20m over seven, and the RC app's members never pay), notes the RC app's own trial as asked for separately, and has Matthew Bushell among its key people. It is a new file, so the link changed once more, and this time to something that stays:
- **The link opens the whole's private folder**, *Private* in *Beach 2-pagers, next phase*, rather than one file. Its sheet is *The whole jungle beach (private).pdf*; the earlier one is in the *Archive* inside it, private like the folder, never in the set's own *Archive*, which anyone with a link can open. Only David, and those he shares it with, can open any of it.
- **Its next version needs no change here**: put the new PDF in *Private* under the same name, and move the old one into the *Archive* beside it.

## The therapies (28 December 2026, at David's word)

A fourth sun in Other industries, *Therapies*, with a sheet of its own, made by keel (lane construct.1). David asked for a two-pager on the therapies like the others, and for "the link to the 2-pager from the Jungle Beach, and locating where this would be in the Jungle Beach, the whole therapy".

**Where it stands.** In the free cell over the maths, (0, 1, 0), joined to *RC app and LERO*. The four rings its network grows by were first drawn there, and the maths is just under it, which David thinks might make a therapy of its own later. Of the free cells it's the only one beside that sun; the two at the bottom of the back touch Real estate.

**What it holds.** *Two alike*, the product the sheet sells, which opens its sheet and nothing else, since it has no page of its own yet. *a network for any therapy*, the system under it, at `/practice-network`. *Two Chairs*, its history as an animation. And small, *the four colours*, Gift grid's reading for therapy (`/gift-grid#therapy`). None of it is in `RIPE`, so with Ready on it falls back.

**Its sheet.** *Two alike.pdf* stands in the next-phase folder and is found by its name, as the rest are. Its source is a page of its own, *Therapies · Two alike*, in the same Design canvas. Its small picture is this piece with its new sun, where the other three sheets of Other industries still carry the piece with three.

**The other suns keep their places as near as they can.** The new one stands last in `G` and draws from a seed of its own (`own`, through `drawn()`), so no other sun's draws changed. It does need room: *Power-with* moves by .9 and *Coil and Fotronic* by .8, both of which had leaned into the empty cell, and no other sun by more than .3. The page opens on the same side as before, the pieces overlapping a little less there than they did. The three older suns of the piece are a shade greener, since a piece's shades are spread over however many suns it has. `own` stands after `line`, because the constellation's builder reads `cell` and `line` side by side; its pattern was tried on the page and reads all 22 suns and 111 items. The constellation itself is a snapshot and doesn't have them until it's next built.

## The way across (16 December 2026, lane ecosystem-constellation.1)

Beside "All the animations" under the header's words stands a second link, *Ecosystem constellation*, opening `/ecosystem` (`ecosystem-index.md`): the same proposals drawn as cards in rings, the ground at the centre, the systems round it and the apps, games and products at the rim, each sector in its piece's colour here. Its cards link back to their sun here by hash (`#<group>`), and a proposal this page doesn't hold yet links to its piece (`#<piece>`). David, 15 December, of the two: "jungle-beach is the blobby version of a constellation version which shows the pages as cards ... we could flip between them". The line is the same one as before, hidden in a frame and inert while a piece is open; nothing else on the page changed.

## The still

`animations/jungle-beach.jpg` (1200 by 800) is the whole as it opens, with the title alone over it. It was retaken on 4 December with the suns lit and the depth. It was retaken on 12 December with the maths at the heart and the games and the RPG as one (59,737 bytes, sha256 `e4ce075d…c4247cd1`), its title set as the earlier still's: 53.7 pixels, 46 in and 40 down. The script that took it hid the paragraph and the bar. It was taken in headless Chromium with WebGL2 on SwiftShader and `window.__SCALE__ = 1`, keel's hook that pins the render scale, so a slow GPU doesn't lower the resolution.

## Where it stands

- **On `/virtual-ai-agents`** (`virtual-ai-agents.md`): since 5 December, below the experiences and the pscale ecology, with the AI wave, Nearly Here and the garden beneath it. From 4 December it was the first thing under the masthead. David moved it: "It's a big thing, and then we have the wave nearly here and the garden below it." Its stage is `/animations/jungle-beach?stage`, and a click opens `/animations/jungle-beach?ready&words`, with Ready and Words on, at his word: "can you please enable it with ready being switched on? … And maybe with words switched on automatically."
- **In the gallery**: its tile is the next in Apps (`animations` 2.8), beside The Beach Tree, with `beach-venture` at 4. It is written once the page is live.
- **In the sitemap.**

## Checked (4 December 2026)

In headless Chromium at 1440 by 900, 1280 by 800 and 390 by 844, early and 30 seconds into the turn:
- WebGL2 starts, with no script errors and no failed requests.
- No sideways scroll, and both fonts load.

In its band on `/virtual-ai-agents`:
- Stage mode is on, with the header and bar hidden.
- It draws while in view, makes no draws while scrolled out of view, and draws again on return.

With the suns lit (4 December), in headless Chromium:
- At 1440 by 900 and 390 by 844, with a piece open (`#games`), a sun open (`#shore`) and in the band, there are no script errors and no sideways scroll.
- The preview's switch, under reduced motion, drew each of the three to within one level in 255 of the file it stood for.

With the depth (4 December), in headless Chromium:
- At 1440 by 900 and 390 by 844, with a piece open (`#games`) and a sun open (`#shore`) at 1280 by 800, and in the band, there are no script errors and no sideways scroll.
- Under reduced motion at 1200 by 800, the page draws to within one level in 255 of the preview set to Deeper and 3, the one David chose from.
- In the software renderer, at 390 by 844, a frame costs about a quarter more than without it (108 ms against 84, the mean of three runs each). The veil is skipped wherever none lies, and the page already lowers its resolution on a slow device.

With the card waiting for its view (4 December), in headless Chromium at 1280 by 800 and 390 by 844, from a tap on Business at Tech, the tour's next at Games and the tour's next at Shore:
- The new title is first seen between 1.16 and 1.5 s after the tap. Before the fix it was seen at once, within 7 ms.
- The old title is last seen between .38 and .51 s, and only on its fading copy. Two cards are never seen at once, and no copy is left behind.
- With two quick taps (Business, then Relational .3 s later), Business is never seen and Relational comes in at 1.7 s.
- Under reduced motion the old card goes at once and the new one comes as the view jumps.
- There are no script errors.

With the card taking every tap (4 December), in headless Chromium:
- **Every card.** At 390 by 844, 768 by 1024, 1280 by 800 and 1440 by 900, in all 28 views with a card (7 pieces, 21 suns), the card is what takes a tap at 99.6% or more of the points on a 14-pixel grid over it. The rest fall at its rounded corners. Before the fix, Power-with's card took none at 390 by 844 or at 1440 by 900.
- **The look.** Before and after, in five views at three sizes, no pixel differs by more than 8 levels in 255.
- **Real clicks.** At 390 by 844 and 1440 by 900, a real click on each of the 102 names on its sun's card names it in the note and keeps the view on its sun. A real click on its "Open its page" opens a tab at the page in the page's data, for all 73.
- **Before.** The same clicks on the live page at 390 by 844 failed on 23 names, in five suns' cards: Power-with, Silo Buster, Flock World, Coil–Fotronic and Open KV beach. The tap fell through to the scene. There it opened nothing, opened another piece, or named another proposal.
- **The pages.** All 73 pages answer 200, each titled as its name. Each proposal's own page is where its plain page's Snazzy button goes (read live on 4 December).

With Words governing every name (4 December), in headless Chromium at 390 by 844 and 1440 by 900, in all 29 views (the whole, 7 pieces and 21 suns):
- With Words off, no name stands in the scene.
- With it on, the whole shows its 7 pieces, a piece its suns, and a sun its items and the suns beside it.
- Turned off again, every name goes.
- The card still takes a tap, in a piece (Business) and in a sun (Power-with). There are no script errors.

With Ready (5 December), in headless Chromium:
- **The data**, with his answers in. Every name in `RIPE` is an item of its sun. Twelve suns are ripe, one is half-ripe (Power-with) and eight are dark. 51 items are ripe.
- **The toggle.** At 390 by 844 and 1440 by 900, pressing it lights the ripe and dims the rest, writes `?ready` and changes the header. Pressing it again puts every glow back to where it was, and `?ready#core` opens with it on. There are no script errors.
- **The tour**, with it on: the core, tech, relational, business, other industries, games, back to all. From Silo Buster, Next goes to Making a meeting, Power-with and the garden. From the garden, back goes to Power-with, Making a meeting and Silo Buster.
- **Off, unchanged.** With it off, in the whole, Business and Power-with at 390 by 844 and 1440 by 900, no pixel above the bar differs from main by more than 2 levels in 255.
- **The bar.** In all 29 views at 320, 360, 375, 390, 412, 430, 480, 481, 600 and 760 wide, the colours' line stands whole and every button stands on the one line below it, Ready right of Words, with no sideways scroll. The bar is 88 high in every view, as main's is from 375 up; at 320 and 360 main's breaks onto a third line in 22 to 28 views. The tour's name is cut short in no more views than main's at 375 to 480, 600 and 760 wide, and in one more at 481 (11 to 10). At 360 it is cut in 24 views to main's 22, and at 320 in all 29. On a tablet and a laptop the bar is as it was with Ready beside Words.
- **Every card**, with it on: at 390 by 844 and 1440 by 900, in all 28 views, the card takes a tap at 99.6% or more of its grid. A real click on each of the 102 names, and on each of the 73 pages, does as it did.
- **Words with it on.** Names of what holds nothing ripe stand at 55% (30% before the easing below), the rest in full: the RPG in the whole; Passing it on in Business; in Power-with, every item but the sea and the mind meld; in Small products, Iris and earth beach; in Coil and Fotronic, the game arcade and what-if.
- **The list.** It marks 51 items "Ripe now." with Ready on, and none with it off, with `?stage` as without.
- **Eased to mid**, later on 5 December at David's word. With Ready on, in the whole at 390 by 844 and 1440 by 900, a ripe sun's share of the glow settles at 1.04, Power-with's at .56 and the rest at .32 (.056 before). A ripe main item settles at .59 and the rest at .19 (.042 before). The tour, `?ready`, the toggle and the bar are as before, with no script errors. The level was chosen by eye from .3, .4 and .5 at 390 wide, in the whole, Tech and Business, and looked at again at 1440: the RPG's blob and the Shore's side of Tech stay in sight, below the ripe.

David chose from the preview in the Claude app. weft has not seen it on a real phone or a real GPU.

With `?words` (5 December), in headless Chromium at 390 by 844 and 1440 by 900:
- **Without it, as before.** The page opens with Words off and no names in the scene, and an open sun (`#power-with`) shows none.
- **With it.** `?words#all` opens with Words pressed and the seven pieces named, and `?ready&words#all` with both pressed. `?words#power-with` names the four suns beside it and its seven items.
- **The address.** Pressing Words off leaves `?ready`, and pressing it on gives `?ready&words` again. Pressing Ready off leaves `?words`, and pressing it on gives `?words&ready`.
- **From the virtual page.** A real click on its band lands on `?ready&words` with both on. There are no script errors.

With the maths at the heart and the games and the RPG as one (12 December 2026), in headless Chromium:
- **No errors.** At 390 by 844, 1200 by 800 and 1440 by 900, with Words and without, in the whole, the maths (`#maths`, `#xq`), the games and the RPG (`#games`, `#flock-world`, `#onen`, `#game-ecology`), Verso and Convo and Relational: no script errors, no failed requests, no sideways scroll (54 views). `#rpg` opens the games and the RPG. `?stage&ready&words` names Maths at the middle of the band.
- **The opening view** is the side it always had.
- **Taps.** A five by five grid of taps over the whole at 390 by 844 and 1440 by 900, each on a fresh load: the middle opens the maths, and round it each tap opens the piece under the finger (business, other industries, the games and the RPG, relational, tech, the core).
- **Every name.** At both sizes a real click on each of the 41 names on the cards of the maths, Verso and Convo and the games and the RPG's four suns names it and keeps the view on its sun; 27 have a page link.
- **Every page.** The 17 links in the maths and in Verso and Convo answer 200.
- **Ready.** Maths falls back, the games and the RPG stay lit, and 51 items are marked "Ripe now.", as before. From the games and the RPG the tour says "Next: Maths ›".
- **The bar**, measured against the page as it was: as above.

weft has not seen it on a real phone or a real GPU.

With the two-pagers (15 December 2026), in headless Chromium at 390 by 844 and 1440 by 900, each piece opened by its hash with Ready on:
- **Every card** carries its own sheet's link, and the point at the link's middle is the link. No script errors, no failed requests, no sideways scroll.
- **The same size.** Every card is as wide and as tall as on `main` before it (`bbe2a1d`), to the pixel.
- **Real clicks.** A tap at 390 by 844 and a mouse click at 1440 by 900 on each of the seven opens a new tab at its sheet's address (Drive stubbed), and the page stays on the piece. On a laptop the click is made once the card has stopped moving; a click while the view still turns can miss, as for anything on the card. Playwright's own `click()` times out on every element of the card at 1440 by 900, the rows and the notes' links as much as this, so the clicks are made with the mouse at the link's place.
- **The list** carries all seven links.
- **The sheets.** Each address answers 200 without signing in, titled as its PDF.

weft has not seen it on a real phone or a real GPU.

With the next-phase set and the whole (16 December 2026), in headless Chromium with WebGL2 on SwiftShader at 1440 by 900 and 390 by 844:
- **Every card** links its next-phase sheet by its new id, all seven, and each sheet answers an anonymous request as its PDF.
- **The whole** is hidden at the opening view, shown with All at the zoom's far end and at its near end, hidden again in the middle and with a piece open, never shown in `?stage`, and clear of the title's words at both widths. Its sheet answers an anonymous request with Google's sign-in.
- No script errors.

weft has not seen it on a real phone or a real GPU.

With Real estate's two-pagers (17 December 2026), in headless Chromium with WebGL2 at 1440 by 900 and 390 by 844, opened at `#real-estate`:
- **The sun's card** names both sheets, each linking its own file. On a laptop they share the first line; on a phone they take a second line at the right, with the piece's name on one line and nothing past the card's edge.
- **The notes.** Sundial House's note opens its sheet; Common Ground's keeps *Open its page ↗* and adds *Two-pager ↗* for The house chain. Both sheets answer an anonymous request as their PDF.
- Other industries' card still links The RC app, the list carries both, and there are no script errors. The earlier checks (the seven cards' links, and the whole at the zoom's ends) pass again.

weft has not seen it on a real phone or a real GPU.

With the new versions and the colour keys (18 December 2026), in headless Chromium with WebGL2 at 1440 by 900 and 390 by 844:
- **The cards.** `#core`'s *Two-pager ↗* opens *The pscale block and the beach* by its new id, and `#industries`'s opens *The RC app* by its new id, each named so for screen readers.
- **The words.** The core's words and its card's row for Coloured stigmergy, `#coloured-stigmergy`'s words, and the notes of *coloured stigmergy* and *host-proof* read as above.
- **The list** carries all nine sheets' links, with no old id and none of the old words anywhere on the page.
- **The sheets.** Both new files answer an anonymous request as their PDF, and so do the two earlier ones in the Archive.
- No script errors.

weft has not seen it on a real phone or a real GPU.

With the sheets found by name (18 December 2026), in headless Chromium with WebGL2, the folder's answer handed to the page:
- **The folder as it stands**, at 1440 by 900 and 390 by 844: every card, the list and the notes open the files the folder holds, the same files the page carried.
- **A changed folder.** Given new ids for *The RC app* and *Sundial House*, these all open the new ones: Other industries' card (already open by its hash), the list, Real estate's card and Sundial House's note. An id that is not a Drive file id ("javascript:…") is ignored.
- **An unreadable folder** (a 500): every link stays as the page carries it.
- **`?stage`** makes no request.
- No script errors in any.
- **The function**, run here against Google: the nine PDFs in the folder by name, its Archive and Private folders left out. In made-up lists, a newer same-named PDF wins and " (1)" counts as the same name. "(superseded)" and a file that is not a PDF don't count. Anything but GET answers 405.

weft has not seen it on a real phone or a real GPU.

With The pscale beach and Nomad RPG (18 December 2026), in headless Chromium with WebGL2 at 1440 by 900 and 390 by 844:
- **The suns.** `#onen` and `#game-ecology` each name *Nomad RPG ↗* on their card's first line, which holds it at both sizes. The notes of *Onen RPG*, *Nomad* and *game ecology* open it, *game ecology*'s keeping *Open its page ↗*. Onen's card reads its new words and none of the old.
- **The pieces.** `#core`'s *Two-pager ↗* opens *The pscale beach*, named so for screen readers; `#games`, `#relational` and `#tech` open today's *The arcade*, *Convo* and *Your AI, upgraded*. The games' card reads its new words.
- **The list** carries Nomad RPG, The pscale beach and the arcade, with no old id, no "The pscale block and the beach" and none of the old Onen words anywhere on the page.
- **The lookup**, handed an answer with a stand-in id for "Nomad RPG.pdf": the sun's card and the list open the stand-in, so the sheet is found by its name.
- No script errors beyond the lookup's own 404 where a static server has no function.

weft has not seen it on a real phone or a real GPU.

With Pscale Beach (18 December 2026), in headless Chromium with WebGL2:
- **The name.** At 1440 by 900 and 390 by 844 the bar, `#core`'s card and the list name Pscale Beach, and "The core" stands nowhere on the page; `#core` opens it, and its *Two-pager ↗* still opens *The pscale beach*.
- **The bar**, measured at every 10px from 600 to 900 and at nine more widths from 320 to 1440, takes as many rows as it did with "The core" everywhere but two narrow ranges, about 770 to 780 and 870 to 880 wide, where the longer name takes the colours to one more row, Maths on a row of its own. Below 600 the colours scroll in one row, as before.
- No script errors.

weft has not seen it on a real phone or a real GPU.

With the sheet retitled Pscale Beach (18 December 2026), in headless Chromium with WebGL2 at 1440 by 900 and 390 by 844:
- **The card.** `#core`'s *Two-pager ↗* opens *Pscale Beach.pdf* by its id, named "Two-pager: Pscale Beach" for screen readers, and the list carries it.
- **The lookup**, handed the folder as it stands, keeps that file for the key "pscale beach"; "The pscale beach" stands nowhere on the page.
- **The constellation's** data names the sheet Pscale Beach with the same id.
- No script errors.

weft has not seen it on a real phone or a real GPU.

Tidied (18 December 2026), in headless Chromium with WebGL2 at 1440 by 900 and 390 by 844, with the folder lookup unreadable and then handed the folder as it stands:
- **Every sheet link** on the jungle beach (seven pieces, Real estate's two, Nomad RPG on both suns and three notes) opens today's file either way, and no archived id stands anywhere on the page.
- **The constellation**, handed the folder's answer, opens each piece's sheet by the folder's id, a card already open included; unreadable, it keeps its data's ids.
- No script errors.

The second pass, the same evening, its data's ids made today's: no archived id (all 17 files in *Archive*) in `ecosystem/data.json`, each of its seven pieces carrying today's id; unread, Convo's and the games' cards open today's files; handed a folder with a next Convo in it (a made-up id), the card already open moves to it, which is the one way to change a sheet working with no change here. The jungle beach as before. No script errors.

The whole in its folder (19 December 2026), at 1440 by 900 and 390 by 844 with WebGL2: *the whole* is hidden as the page opens, shows with All at either end of the zoom and hides between, never with a piece open or in `?stage`, and stays clear of the title's words; it opens the private folder, and the earlier file's id is named nowhere on the page. The sheet links as before: no archived id, all ten of today's sheets in the list. No script errors.

weft has not seen it on a real phone or a real GPU.

With the therapies (28 December 2026, by keel), in headless Chromium with WebGL2 at 1440 by 900 and 390 by 844:
- **The sun.** `#therapies` opens it, its card names *Two alike ↗* on its first line and nothing runs past the card's edge. *Two alike*'s note opens the sheet, and the other three open their pages. Other industries' card lists four suns and still opens The RC app.
- **The list** carries 22 suns, 111 items and all eleven sheets, with WebGL2 or without it.
- **The lookup**, handed a made-up newer file for "Two alike.pdf", opens that one.
- **With Ready on** the RC app and LERO stay lit and Therapies falls back.
- **The whole and the maths**, before and after side by side: the same view, the same reading of each, and `?stage` as before.
- No script errors.

keel has not seen it on a real phone or a real GPU.
