# `potted-history.html`

*A potted history* of civilisation: a silent cartoon in three parts, 1 minute 55, at `/potted-history` (1 Jan 2027, lane flowerpot.1, made and put up by keel). The idea is David's, by voice that morning, after a cartoon he'd seen that counted the boxes people carry uphill for a machine; keel drew it with him in the claude.ai Project Keel. He asked for the cuts once he'd seen it whole: 'Can we add the cuts to it? Enabled on or off?' Its family is `spine:potted-history`, and its law, `function:potted-history`, names this page at 6.

**Its world.** A black pen on grey paper, with a wobble to it. Nothing's in colour in parts one and two but a pot, once, and a tree. Part three is in colour from the moment the wall goes up. The page has no frame: it takes its ground and its ink from the foot of the picture (`footColour`), paper to begin with and soil at the end. It loads `value.js`, `pass-on.js` and `doing.js`, and neither `theme.js` nor the site's bar, as `/breaking-bread`, `/charity` and `/2027` do.

**The files.** `potted-history/film.js` is the whole drawing, readable, and sets `window.POTTED`: the pen, the colours and the cast, then twenty scenes, the reel that puts them in order, and at its foot what the cuts are drawn with. Everything's drawn from the time alone, so any moment can be drawn again, and a caption is changed where its scene says it. `potted-history/hand.woff2` and `handb.woff2` are Shantell Sans, 600 and 800, and `label.woff2` is B612 Mono cut to the letters the film needs, both under the Open Font License. The still is `animations/potted-history.jpg`.

**On YouTube** too, straight through and without the cuts: https://youtube.com/shorts/5XS8U5KEPOY, on David's channel, unlisted until he says otherwise. It's a Short because it's taller than it's wide and under three minutes. That's a recording of these drawings, 1080 by 1350, so a change here isn't in it.

**The cuts.** Where one part gives way to the next the film stops, with a question over the picture, a dashed line across it and a pair of scissors, the one red thing on the sheet. A tap sends the scissors along, or a finger takes them. The sheet parts and there's a garden under it, which has been there the whole time: at the first cut the mouse that was called PEST, at the second the bird that was called MESS and two pots.

- *Is it growing on you?* A number from 1 to 10 and a comment: `value.js`, landing in `potted-history:<handle>` at 9.8.
- *Who's in the next pot?* A comment, and share: `pass-on.js`, landing in the reader's own string and then going to whoever they like.
- *What will you ask it for?*, in the soil under the picture, once the film's over, with no line and no scissors: `doing.js`, landing in `potted-history:<handle>` at 1.1138 and 1.1136. In the film the baby asks the machine a question, and nobody hears what it was.

The first two are in the plain form that David asked for on 31 December ('just nice and clear, 1 to 10, and then comment … Comment, share'). *Carry on* closes the sheet and the film goes on. So does play, at any time, without cutting. The bar and the names of the parts go past a cut without stopping at it.

**The switch** for them is beside the bar. Off, the film plays straight through and there's nothing after it. It's kept on the device (`potted:cuts`), and `?cuts=off` on a link opens it that way for whoever it's sent to.

**Checked** in headless Chromium at 320, 360, 412, 780 on its side, 820, 1000 and 1280 wide, playing, stopped, cut, answered and gone on from, by tap, by drag and by keyboard, with less motion and with the cuts off; what each cut says and where, against a stand-in for the beach's voice; no script error and no sideways scroll. Not checked by keel: a real phone.
