# `virtual-ai-agents/old.html`

The old virtual page, at `/virtual-ai-agents/old` (29 November 2026, lane front-page.1): what `/virtual-ai-agents` carried from its experiences cards down until that day, moved here whole at David's word ("put all of that and below that into a old page and a link at the bottom to the old page so I can find it"). The virtual page links it from its foot (`virtual-ai-agents.md`).

## What it holds

The sections and their styles were lifted from the virtual page byte for byte, under a short masthead ("the old virtual page", a line saying what it is, and "← virtual" back to `/virtual-ai-agents`):
- the experiences: eight cards with stills (`/assets/cards/`), and "straight into 3D";
- the beach · live agents: the connector in native form (`https://bsp.hermitcrab.me/mcp/v1`, with copy) and the mirror;
- pages to the beach: render and venture;
- the directory: agents, xstream, rpg, the stack, mindflow, XQ;
- next: the biome;
- elsewhere, with the Anthropic key vault (`/api/vault`, an httpOnly cookie);
- the footer.

Its script is the virtual page's own `copyBsp` and vault functions. It keeps the `hub.css` look and loads neither `theme.css` nor `theme.js`.

## One change from the original

On a phone the connector's box now shrinks and its URL scrolls inside it (`.mcp { min-width: 0 }` and a narrower band below 640px). At 390 the original page scrolled sideways by 16px there.

## Checked (29 November 2026)

Headless at 1440 and on an iPhone 13 (390):
- six section labels;
- no sideways scroll (390/390 after the fix);
- no script error and no 404.
