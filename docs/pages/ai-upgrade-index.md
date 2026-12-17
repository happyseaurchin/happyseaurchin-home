# `ai-upgrade/index.html`

The AI Upgrade (17 Dec 2026, lane engage.1), at `/ai-upgrade`: four ways onto the beach in one place, pages David and anyone else can send people. Asked for by David in chat with weft, first as a map ('Do I have a url page which packages each of the stages … Can you separate out these tasks'), then as a build: 'the one-hour engagement is a proper meeting -- set up in advance … what we leave them with: company demo app, llm-app hooked up and passport and perhaps 24 hour response in operation, sonar-blip to do, and workshop page-offer (o-page and/or A4). And the workshop is 3 hours, a double-decker if they want the full ten-day challenge … Intro page (and A4 one-pager support), actual workshop package, after-workshop. Implementer's network needs fleshing out … intro-page (A4 one-pager support), actual programme/procedure (eg do the training in parallel, get "certified"), network-member benefits … I'm going to get confused if we create this as a proposal. Let's just build please.' So these are plain site pages, like `/3-step-startup`: no family on the beach, nothing read from it or written to it.

The name is a working one, taken from the jungle beach's piece AI Upgrade ('what the beach adds to an AI, above the base', `animations-jungle-beach.md`); `/engage` was already another page. Renaming is moving one folder and its links.

## The set

| page | stage | what it is |
|---|---|---|
| `/ai-upgrade` | the hub | four cards, each its stage, its length, what one leaves with; 'What the beach adds' under them |
| `/ai-upgrade/twenty-minutes` | 1 · in person | the first twenty minutes as a run sheet, host and newcomer side by side, then 'at twenty minutes' (carry on into a meeting, or part) and afterwards ([note](ai-upgrade-twenty-minutes.md)) |
| `/ai-upgrade/the-hour` | 2 · a meeting | the same, booked ahead and for a business: the note to send before, the hour in four parts, what they leave with, the host's list ([note](ai-upgrade-the-hour.md)) |
| `/ai-upgrade/workshop` | 3 · your team | the intro, the three hours, after the workshop, the double-decker with the ten-day challenge and its four counts, to book ([note](ai-upgrade-workshop.md)) |
| `/ai-upgrade/implementers` | 4 · the network | the intro, what an implementer does, the programme in four steps, membership, where it stands ([note](ai-upgrade-implementers.md)) |
| `/ai-upgrade/a4/workshop.pdf`, `/ai-upgrade/a4/implementers.pdf` | A4 | one printed sheet each, made from `a4/workshop.html` and `a4/implementers.html` ([note](ai-upgrade-a4-workshop.md), [note](ai-upgrade-a4-implementers.md)) |

## Where the words come from

Nothing on the pages is claimed that the beach or the site does not already say, except where David's own words set it:
- **The first twenty minutes** is the first four steps of `spine:meet-scan-talk` (1 to 1.111: meet, dive in, your AI joins, a footprint), and its afterwards the spine's 1.11111 and 1.111111 (four hours, a day). The meeting that closes at forty to fifty minutes (1.1111) is 'carry on into a meeting', at David's 'shorten the first in-person at 20 mins and then do afterwards … it still can -- after 20 mins -- continue with meeting'. `/meet-scan-talk` itself is unchanged and is linked as the whole journey.
- **The hour** is David's (a proper meeting set up in advance, the same covered differently, what they leave with); its talk is `/the-ai-wave` and `/ai-churn`; the sonar blip's words are `spine:sonar-blip`'s root.
- **The workshop**'s problem is `spine:ai-inoculation` 1 and 1.1; its first hour joins Silo Buster's walk-in hour and AI inoculation's workshop door (1.11113); its third hour is Silo Buster's action cycle; the reading after it, the ten days, the four counts and 'a loss included' are `/silo-buster`'s. The three hours as a whole, and the double-decker read as two workshops with the ten working days between them, are weft's reading of David's words, for him to correct.
- **The implementers**' case (Twitter twenty years ago, Oliver's friend paid a few hundred pounds, certification, training in parallel) is David's; 'a share to whoever brings someone in' is the money law's bringers (`financial-engine` 1.13, the default split 75 · 10 · 10 · 5), and 'payouts start once those rules are signed off' is its 5.1 (a lawyer reads it before the first reward). Membership as tickets, not plex rungs, follows 'money follows the ticket, never the plex'.

No prices are on any page: the ones proposed for the two-pagers (watch:weft 1331, 1331.4) wait on David, so each page says the price is agreed with the person. No one is named, and there is no contact route of the site's own: each page says to reply to whoever sent it.

## The look and the wiring

One look across the set (`upgrade.css`, [note](ai-upgrade-upgrade-css.md)): each stage a ring further out from a point on the shore, at ln(1 + minutes) of the widest as `/meet-scan-talk`'s rings stand, so twenty minutes, an hour, three hours and ten days keep the clock's own gaps, and the network a dotted ring beyond; the hub lights all four in their colours (sea-glass, gold, coral, violet), each stage page its own. Syne, Newsreader and Space Mono, the theme's own colours in either theme. `upgrade.js` ([note](ai-upgrade-upgrade-js.md)) draws the rings, wires the copy button and calls `siteDoors({ handle: null, here: 'ai-upgrade', site: true })` for the bar.

The words: each page makes its own cut, so the site's fold leaves it alone (`theme-js-words.md`): the line under each step and every card stand with the words hidden; the longer explanations carry `data-words-part`, and the hub's and the workshop's long paragraphs a one-line `data-few-only` stand-in.

In the go menu after the 3-step startup, from `standard` (`theme-js-site-pages.md`); `site:happyseaurchin.com` takes the same rung once the page is served. In the sitemap, the five pages.

## The stills

`animations/ai-upgrade.jpg` and `animations/ai-upgrade-<page>.jpg`, 1200 by 630, each page's opening alone on the dark theme (`html.share`, which `upgrade.css` uses to set aside the bar, the buttons, everything below the opening and the site's corner), taken in headless Chromium with motion reduced, so the rings stand drawn.

## Checked (17 Dec 2026)

Served from the working tree, in headless Chromium at 1280 dark and 390 light: no script error, nothing past the edge (the implementers' title was once one word too wide on a phone, mended by `minmax(0,1fr)` and a smaller floor to the title's size), the rings drawn, the bar's go menu present. The A4 sheets fill one page each, both fonts loaded, the PDFs one page.

## Open, for David

The name; the prices; a contact or booking route, if 'reply to whoever sent you this page' is not enough; whether the double-decker is two workshops either side of the ten days; whether the implementers' network stands within SALT's at bringingtheflavour.com (David's 'it might be part of the SALT bringingtheflavour.com network', left off the page until he says); the sonar blip's crafted page, waiting at `files:sonar-blip` for his word (`spine:sonar-blip` 2), which the hour would then link.
