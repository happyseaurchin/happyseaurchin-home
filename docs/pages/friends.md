# `friends.html`

A letter to some friends after a Christmas meal (22 Dec 2026, lane friends-page.1), at `/friends`, with its pictures in `friends/img/`. keel made it with David in the claude.ai Project Keel. It is no family's face and nothing on it writes to the beach: one page to read, with four links out (the film *The beach is a mirror*, *The glass wall*, `/xq` and `/constellation`) and one block of words to copy into Claude, which add Beach MCP at plex 0, the address that only reads (https://mcp.happyseaurchin.com/beach/plex-0, since 1 January 2027: the page says that this way in can only read, and the address it gave before had gained tools that write on 25 December).

**Unlisted, and nobody is named here.** The page is for a few people David sends it to. It carries `noindex, nofollow`, in its head and in `vercel.json` for the page and its pictures, and it stands in no list, no gallery and no sitemap: keep it so. This repository is public, so the people the letter is for are not named in it, nor in this note, nor in a commit. Their names stand in `friends.html` scrambled, in `data-n` and `data-l`, and `people()` in the head sets them when the page opens. That keeps them out of searches of this repository; it is no lock, and anyone who has the address can read the page.

**Its world.** One plain window of six panes, seen six ways: the room after the meal; friends on the shore watching weather far out; the shore in four moments; marks on the glass that a passing sail fits; the window's light on a wooden floor; the lit house at night. The pictures are watercolours painted in code, one set for wide screens and one for phones, on the page's own paper (#fafaf8), so their edges run out into it. Baskervville for titles, Libre Baskerville for reading. One light look in either theme, and neither `theme.js` nor the site's bar: it is a letter, not a place on the site.

**The sand.** Between two sayings a message is written in the sand and taken by the tide (`#tide`). The words are real text in `#missive`; the page measures where each line stands and draws it with WebGL.

- **`Hand`** is the hand it is written in: every letter is the path a stick takes, in units where an x is 100 high.
- **`Tide`** digs that path into the sand stroke by stroke and brings in the sea. `Tide.cps` is the pace, in letters a second. The tide turns just before the end, so its second wave spreads over the first line as the last word is written.
- **`#hold`** is the one button: Hold the tide, Let the tide in, Write it again.
- **With motion off** the words stand still in the sand, and the same button clears them and brings them back. Without WebGL they stand as text over `beach_l.jpg` or `beach_p.jpg`, set in Caveat.

**Nothing plays until a reader has come to it.** The four moments, the boat and the sand each wait until they are looked at (`arrive`, `at` and `look` in the page's script), and the four moments start again if they are left before the end. Where an app lays the whole page out at once and scrolls it from outside, the last touch says where the reader is.

**Changing it.** The words are plain HTML, except the scrambled names. The source keel builds from, with the programs that painted the pictures, stands with keel's private artifact of the page, not here, because it names people.

**Checked.** Sixteen sizes from 320 to 2560 wide, with no sideways scroll and no script error; motion on and off; no WebGL; the graphics taken away and given back midway; the tide held, let in and written again. Not checked by keel: a real phone.
