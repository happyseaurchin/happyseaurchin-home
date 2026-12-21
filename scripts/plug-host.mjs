/* scripts/plug-host.mjs — how the plug service hosts a game here (ways:game-plug 4), for the scripts: hostedPage(html), the
 * page with /games/bridge.js added at the top of its head, and framePage({ game, … }), the sandboxed frame it plays in.
 * The code stands in scripts/plug-host.cjs, which api/game.js loads too (a function of the site is compiled to CommonJS
 * and cannot require an ES module; lane plug-and-list.2, 21 Dec 2026). */
import host from './plug-host.cjs';
export const { SITE, BRIDGE, SANDBOX, hostedPage, framePage } = host;
