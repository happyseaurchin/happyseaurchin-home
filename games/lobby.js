/* games/lobby.js — PLAY TOGETHER IN THREE PHASES: online, invite, play (7 Dec 2026, lane multiplayer-flow.1, at David's
 * word: 'Phase should be: online, invite, play … Dispense with words like room, and code words … when someone taps on the
 * URL, they go into the game, online, invite and into the play phase immediately. Clear delineation of players present.').
 * One way in for every live game hosted at /games/<game>, so a player always knows which of the three they are in and
 * friends always end up in the same game. A plain script loaded inside the game's sandbox as /games/lobby.js (the header's
 * script-src 'self', as /games/world.js is), defining window.GameLobby; it speaks only through the beach's room plug
 * (window.beachRoom, button/room.js), which it needs loaded first.
 *
 *   ONLINE   the front screen's one big button, 'Play online': the player is put straight into a game of their own (a
 *            fresh code, the room plug's pool:<game>:<code>, a room by link that is never split), and its address is
 *            the game's own with ?with=<code> (the site's frame is told, so a reload, a link copied from the address bar
 *            or the drawer's Send the link all land in the same game).
 *   INVITE   the lobby: Invite (the phone's share sheet, else the link copied), Code (the code shown to copy or say, and
 *            a box for a friend's), who is here (each player by name and colour, ● ready, ◌ still connecting, grouped by
 *            what they play: Tank's tanks), the game's own settings as buttons that cycle (shared by everyone here, the
 *            last change winning), the hidden ones under 'more', the player's own name and their group's name to edit in
 *            place, Join (an open game with whoever drops in: the room plug's pool:<game>, a full one seating the
 *            next in :2, :3), and Play.
 *   PLAY     Play starts the round on every phone at once (the game's own start, carried by beachRoom.start), with
 *            everyone here; a player still connecting is waited for a few seconds and then left to the next round.
 *
 * A LINK LANDS IN THE GAME: a page opened at ?with=<code> goes online into that game at once, never through the front
 * screen; ?join=1 into an open game. The number of players is never a setting: it is whoever turns up.
 *
 *   const lobby = GameLobby.make({
 *     game, title, thing,                 the game's name (pool:<game>), its title, what one plays ('tank', 'bird')
 *     play: 'Play',                       the main act's word
 *     max: 12,                            an open game holds this many; the next is opened beside it
 *     settings: [{ id, label, choices: [[value, label], …], def, note, hidden, show(settings, players), any(value) }],
 *                                              any: a value another phone here has set and this one has no choice for yet, taken all the same where it says
 *                                              so (a level of Delve's this phone has still to learn, 24 Dec 2026), never dropped for this phone's own
 *     groups(players, settings) → [{ key, team, name, color, ids }],   who plays with whom (optional)
 *     pick: true,                         a tap on a group moves you into it (when groups()); a group marked
 *                                         full (one place, taken) is not offered, and one marked watch is drawn dim
 *     nameGroups: true,                   a group's name is edited in place, for everyone
 *     needReady: true,                    Play waits for everyone to be joined directly
 *     onPlay({ players, settings, groups }),   the game starts its round (and calls beachRoom.start)
 *     status() → { line, play },          the game's word on the lobby (a round on, a sky flying)
 *     onLeave(), onChange(), front: { into: element, extras: [{ label, small, act, pressed }] }, theme: { … }
 *     join: { label, small, words, act() },   what Join does from a game of one's own, where it is not the drop-in
 *                                         (Migration: everyone here into the open world together)
 *   });
 *   lobby.online(code?) · lobby.dropIn(op?) · lobby.leave() · lobby.show() · lobby.hide() · lobby.phase(p)
 *   (dropIn({ group: true }): a group going into an open game together, on any one of its players' tickets)
 *   lobby.players() · lobby.settings() · lobby.name() · lobby.nameOf(id) · lobby.float(text) · lobby.drawFront()
 *
 * THE TEAM STEP (8 Dec 2026, lane football.1, at David's word on hosting Football: 'because we're dealing with teams,
 * you may have to introduce a step into that process … 2 or 3 or 4 players gather together as a team, and then they go
 * online and play against another team … Either deciding to play in a team, or they are competing against each other').
 * A game played side against side says so (teams: { sides, side: [{ name, color }], alone, register }) and the lobby
 * gains a fourth step between Invite and Play, Teams, and one choice for everyone here, two plates:
 *   EACH OTHER   everyone here split into sides (the game's own, Football's Sun and Sky), seated in turn by id, a tap on a
 *                side moving you into it and nobody else; each side's name edited in place.
 *   ONE TEAM     everyone here is one team (named from the game's code, 'Cranes', edited in place), playing the computer
 *                ('alone'), or another team: Find a team lists this team on the beach (games/teams.js, teams:<game>) for
 *                every team to see, and a team listed there shows here with Play them, which takes every phone of this
 *                team into that team's game as the side against them (each phone carrying its team's name and home in
 *                its hello, tm). There Play starts the match team against team; Home takes the visitors back to their
 *                own game together. Of two teams arriving at once, the one that set off first plays and the other is
 *                sent home. In One team, a friend's code in the Code box takes the whole team there too.
 *
 * THE TICKET FOR OPEN PLAY (10 Dec 2026, lane delve.1, at David's 'let's enable the ticket system. How about £1 ticket for
 * playing in the open world? The Join and Open Game option online (or create)'): where the game's law says its ticket
 * opens open play (ways:tickets 2.17, '… · opens open play'), Join (an open game), the world (Create or Join world) and
 * the list of teams (Find a team, and Play them on a team listed there) ask for one, through games/ticket.js, which the
 * lobby loads itself. A ticket is always one player's, held by their name here, never a team's: Join, one player's own
 * move, asks the tapper's; the world and the list of teams, which take everyone here, go on any one of their players'
 * tickets, the lobby asking the engine of each name here (David, 10 Dec 2026: 'we keep it as the team if the mechanism
 * for tracking all the individuals is easy enough; if it tracks teams then it will be problematic for subsequent
 * games'), so a team may re-form at any time and nothing is kept of it. A game of friends by its link, and play alone,
 * stay free. While the beach's money is a test the ticket is
 * complimentary, one tap (Take it, free); once it is real, Get a ticket opens its page. A game whose law asks no ticket,
 * or an engine out of reach, asks nothing. A game may turn the ask off with ticket: false.
 *
 * Its words go behind 'more ▾ → show the words' (ways:low-word): with them closed the lobby is buttons, a name and the
 * players, one screen; open, a line under each says what it does. Its own note is docs/pages/games-lobby-js.md. */
(function () {
  'use strict';
  if (window.GameLobby) return;
  var CODE_OK = /^[a-z0-9][a-z0-9-]{0,31}$/;
  var A = ['amber', 'brisk', 'calm', 'dusk', 'early', 'fern', 'gold', 'high', 'iron', 'jade', 'kind', 'late', 'misty', 'north', 'oak', 'quiet'];
  var B = ['heron', 'wren', 'finch', 'kite', 'rook', 'swift', 'tern', 'owl', 'crane', 'lark', 'plover', 'curlew', 'dunlin', 'merlin', 'raven', 'swallow'];
  var pickOf = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  function makeCode() { return pickOf(A) + '-' + pickOf(B) + '-' + (10 + Math.floor(Math.random() * 90)); }
  function makeName() { return cap(pickOf(A)) + ' ' + cap(pickOf(B)); }
  /* a team's name, made from its game's code: the bird in calm-crane-12 is the Cranes (any other code, the code's first word) */
  function teamNameOf(code) {
    var w = String(code || '').split('-'), bird = w.filter(function (x) { return B.indexOf(x) >= 0; })[0];
    if (bird) return cap(bird) + (/(ch|sh|s|x)$/.test(bird) ? 'es' : 's');
    return w[0] && /^[a-z]+$/.test(w[0]) ? cap(w[0]) : 'Our team';
  }
  function codeOf(v) { v = String(v || '').trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-+/, '').slice(0, 32).replace(/-+$/, ''); return CODE_OK.test(v) ? v : ''; }
  function nameOk(v) { return String(v || '').replace(/[^a-z0-9_\s-]/gi, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function groupNameOk(v) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private, or past the game's share */ } return null; }
  var QS = (function () { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  var WITH_AT_LOAD = codeOf(QS.get('with'));   // the room plug reads ?with once, as it loads: a page opened at one can only leave it for an open game by a reload
  var FRAMED = (function () { try { return window.parent !== window; } catch (e) { return true; } })();
  var TO = (function () { try { return new URL(location.href).origin; } catch (e) { return '*'; } })();

  var CSS = [
    '.lb,.lb-front,.lb-float{--lb-bg:rgba(11,17,32,.97);--lb-ink:#eef2fb;--lb-mute:#a9b6d6;--lb-line:rgba(169,182,214,.24);--lb-chip:rgba(255,255,255,.06);--lb-accent:#ffcf7a;--lb-on:#1d1404;--lb-disp:"Josefin Sans",Inter,system-ui,sans-serif;--lb-font:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
    '.lb{position:fixed;left:0;right:0;bottom:0;z-index:30;max-height:94vh;max-height:94dvh;overflow:auto;box-sizing:border-box;background:var(--lb-bg);color:var(--lb-ink);font:15px/1.4 var(--lb-font);border-top:1px solid var(--lb-line);border-radius:22px 22px 0 0;padding:14px max(16px,env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));transition:transform .28s ease,opacity .28s ease;touch-action:pan-y;-webkit-user-select:none;user-select:none}',
    '.lb *,.lb-front *{box-sizing:border-box}',
    '.lb [hidden]{display:none!important}',
    '.lb.lb-off{transform:translateY(105%);opacity:0;pointer-events:none}',
    '@media (max-width:759px){.lb{padding-left:max(30px,env(safe-area-inset-left))}}',
    '@media (min-width:760px){.lb{left:50%;right:auto;width:600px;margin-left:-300px;bottom:24px;border-radius:22px;border:1px solid var(--lb-line)}}',
    '.lb button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.lb button:focus-visible,.lb-front button:focus-visible{outline:2px solid var(--lb-accent);outline-offset:2px}',
    '.lb-bar{display:flex;align-items:center;gap:8px}',
    '.lb-bar h2{flex:1 1 auto;margin:0;font:600 26px/1.05 var(--lb-disp);letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.lb-sm{min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid var(--lb-line);background:transparent;font-size:14px;flex:none}',
    '.lb-x{width:40px;height:40px;border-radius:50%;border:1px solid var(--lb-line);background:transparent;font-size:20px;line-height:1;flex:none;display:grid;place-items:center;padding:0}',
    '.lb-steps{display:flex;gap:6px;list-style:none;margin:10px 0 12px;padding:0;counter-reset:lbs}',
    '.lb-steps li{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;line-height:1.1;color:var(--lb-mute);padding:6px 4px;border-radius:999px;border:1px solid var(--lb-line);white-space:nowrap}',
    '.lb-steps li::before{counter-increment:lbs;content:counter(lbs);display:grid;place-items:center;width:18px;height:18px;border-radius:50%;border:1px solid currentColor;font-size:11px;flex:none}',
    '.lb-steps li.lb-done{color:var(--lb-ink)}',
    '.lb-steps li.lb-done::before{content:"\\2713";background:var(--lb-accent);color:var(--lb-on);border-color:transparent;font-weight:700}',
    '.lb-steps li.lb-now{background:var(--lb-accent);color:var(--lb-on);border-color:transparent;font-weight:600}',
    '.lb-row{display:grid;gap:8px;margin-top:8px}',
    '.lb-row.lb-two{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}',
    '.lb-row.lb-three{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)}',
    '.lb-world{margin-top:8px}',
    '.lb-wline{font-size:12.5px;line-height:1.35;color:var(--lb-mute);margin:0 2px 5px}',
    '.lb-plate{min-height:58px;border-radius:16px;border:1px solid var(--lb-line);background:var(--lb-chip);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:7px 10px;text-align:center;width:100%}',
    '.lb-plate b{font:600 19px/1.1 var(--lb-disp);letter-spacing:-.01em}',
    '.lb-plate small{font-size:12.5px;line-height:1.25;color:var(--lb-mute);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.lb-plate.lb-hi{border:2px solid var(--lb-accent)}',
    '.lb-plate.lb-hi b{color:var(--lb-accent)}',
    '.lb-plate.lb-main{background:var(--lb-accent);color:var(--lb-on);border-color:transparent;min-height:64px}',
    '.lb-plate.lb-main b{font-size:22px}',
    '.lb-plate.lb-main small{color:inherit;opacity:.78}',
    '.lb-plate[disabled]{opacity:.5;cursor:default}',
    '.lb-plate[aria-pressed=true]{border-color:var(--lb-accent)}',
    '.lb-box{margin-top:8px;padding:10px 12px;border-radius:14px;border:1px solid var(--lb-line);background:rgba(255,255,255,.03)}',
    '.lb-code{font:600 24px/1.2 var(--lb-disp);letter-spacing:.02em;margin:0;text-align:center;-webkit-user-select:all;user-select:all;overflow-wrap:anywhere}',
    '.lb-form{display:flex;gap:6px;margin-top:8px}',
    '.lb-in{flex:1 1 auto;min-width:0;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid var(--lb-line);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px;-webkit-user-select:text;user-select:text;touch-action:manipulation}',
    '.lb-btn{min-height:42px;padding:8px 14px;border-radius:12px;border:1px solid var(--lb-line);background:var(--lb-chip);flex:none}',
    '.lb-btn.lb-main{background:var(--lb-accent);color:var(--lb-on);border-color:transparent;font-weight:600}',
    '.lb-here{margin-top:10px}',
    '.lb-count{display:flex;align-items:baseline;gap:8px;margin:0 0 6px;font-size:13px;color:var(--lb-mute)}',
    '.lb-count b{font:600 20px/1 var(--lb-disp);color:var(--lb-ink)}',
    '.lb-groups{display:grid;gap:6px}',
    '.lb-g{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;align-items:center;padding:8px 10px;border-radius:14px;border:1px solid var(--lb-line);background:var(--lb-chip);text-align:left;width:100%}',
    '.lb-g.lb-mine{border-color:var(--c)}',
    '.lb-g>i{grid-row:1/3;width:16px;height:16px;border-radius:50%;background:var(--c);display:block}',
    '.lb-gname{font-weight:600;font-size:15px;line-height:1.2;color:var(--c);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    'input.lb-gname{background:transparent;border:0;border-bottom:1px dashed var(--lb-line);padding:0 0 1px;margin:0;font:inherit;font-weight:600;color:var(--c);flex:1 1 auto;min-width:0;-webkit-user-select:text;user-select:text;touch-action:manipulation}',
    '.lb-gwrap{display:flex;align-items:center;gap:6px;min-width:0}',
    '.lb-pen{font-style:normal;font-size:13px;color:var(--lb-mute);flex:none}',
    '.lb-who{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:14px;line-height:1.35}',
    '.lb-p{white-space:nowrap;display:inline-flex;align-items:center;gap:5px}',
    '.lb-p::before{content:"";width:7px;height:7px;border-radius:50%;background:#7fd88f;flex:none}',
    '.lb-p.lb-wait{color:var(--lb-mute)}',
    '.lb-p.lb-wait::before{background:transparent;border:1.5px solid var(--lb-mute);width:5px;height:5px}',
    '.lb-p.lb-self{font-weight:600}',
    'input.lb-me{background:transparent;border:0;border-bottom:1px dashed var(--lb-mute);color:inherit;font:inherit;font-weight:600;padding:0 0 1px;margin:0;width:9.5em;max-width:60vw;-webkit-user-select:text;user-select:text;touch-action:manipulation}',
    '.lb-tap{font-size:12px;color:var(--lb-mute);margin:2px 0 0}',
    '.lb-sets{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.lb-set{flex:1 1 0;min-width:0;min-height:46px;border-radius:14px;border:1px solid var(--lb-line);background:var(--lb-chip);padding:6px 10px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:600}',
    '.lb-set span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.lb-set i{font-style:normal;color:var(--lb-accent);font-size:16px;flex:none}',
    '.lb-set small{display:block;font-weight:400;font-size:11.5px;color:var(--lb-mute)}',
    '.lb-more{display:grid;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--lb-line)}',
    '.lb-more .lb-set{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;text-align:left}',
    '.lb-more .lb-set>span{white-space:normal}',
    '.lb-more .lb-set>span:last-child{white-space:nowrap;text-align:right}',
    '.lb-more .lb-set small{display:none}',
    '.lb.lb-words .lb-more .lb-set small{display:block}',
    '.lb-w{display:none;margin:4px 2px 0;font-size:12.5px;line-height:1.4;color:var(--lb-mute)}',
    '.lb.lb-words .lb-w{display:block}',
    '.lb-vs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin:0 0 8px;border:1px solid var(--lb-line);border-radius:14px;overflow:hidden}',
    '.lb-vs button{min-height:46px;border:0;background:var(--lb-chip);padding:5px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-weight:600;font-size:15.5px;line-height:1.15}',
    '.lb-vs button+button{border-left:1px solid var(--lb-line)}',
    '.lb-vs button small{font-weight:400;font-size:11.5px;color:var(--lb-mute)}',
    '.lb-vs button[aria-pressed=true]{background:var(--lb-accent);color:var(--lb-on)}',
    '.lb-vs button[aria-pressed=true] small{color:inherit;opacity:.78}',
    '.lb-teams{display:grid;gap:6px;margin-top:8px}',
    '.lb-teams>p{margin:0 2px;font-size:12.5px;line-height:1.35;color:var(--lb-mute)}',
    '.lb-team{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:1px 10px;align-items:center;padding:8px 10px;border-radius:14px;border:1px solid var(--lb-line);background:var(--lb-chip);text-align:left;width:100%}',
    '.lb-team>i{grid-row:1/3;width:12px;height:12px;border-radius:50%;border:2px solid var(--lb-accent);display:block}',
    '.lb-team b{font-weight:600;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.lb-team span{grid-column:2;font-size:12.5px;color:var(--lb-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.lb-team em{grid-row:1/3;grid-column:3;font-style:normal;font-weight:600;font-size:14px;color:var(--lb-accent);white-space:nowrap}',
    '.lb-g.lb-gwait{opacity:.6}',
    '.lb-ticket{margin-top:8px;padding:10px 12px;border-radius:14px;border:2px solid var(--lb-accent);background:rgba(255,255,255,.04)}',
    '.lb-ticket>b{display:block;font:600 19px/1.15 var(--lb-disp);color:var(--lb-accent)}',
    '.lb-ticket>small{display:block;font-size:13px;line-height:1.3;color:var(--lb-mute);margin-top:2px;overflow-wrap:anywhere}',
    '.lb-ticket .lb-form{margin-top:8px}',
    '.lb-ticket .lb-btn{flex:1 1 0}',
    '.lb-float{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translate(-50%,-8px);z-index:60;max-width:min(92vw,520px);padding:10px 16px;border-radius:14px;background:var(--lb-bg);color:var(--lb-ink);border:1px solid var(--lb-accent);font:15px/1.35 var(--lb-font);text-align:center;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;box-shadow:0 8px 30px rgba(0,0,0,.45)}',
    '.lb-float.lb-show{opacity:1;transform:translate(-50%,0)}',
    '.lb-front{margin:0 0 6px}',
    '.lb-front .lb-steps{margin:0 0 10px}',
    '.lb-front .lb-plate{color:inherit;font:inherit}',
    '.lb-front .lb-plate.lb-main{color:var(--lb-on)}',
    '.lb-front .lb-row{margin-top:8px}',
    '.lb-front .lb-row.lb-extras{grid-template-columns:repeat(auto-fit,minmax(0,1fr))}',
    '.lb-front .lb-plate:not(.lb-main){min-height:50px}',
    '.lb-front .lb-plate:not(.lb-main) b{font-size:17px}'
  ].join('\n');

  function make(cfg) {
    cfg = cfg || {};
    var R = function () { return window.beachRoom || null; };
    /* the room plug may load after this page's own script (a deferred tag, as Migration's): wait for it, ten seconds */
    function whenRoom() {
      if (R()) return Promise.resolve(R());
      return new Promise(function (ok) {
        var t0 = Date.now();
        (function look() { if (R()) { ok(R()); drawFront(); return; } if (Date.now() - t0 > 10000) { ok(null); return; } setTimeout(look, 100); })();
      });
    }
    var GAME = String(cfg.game || (R() && R().game) || 'game');
    var TITLE = cfg.title || GAME, THING = cfg.thing || 'player', PLAY = cfg.play || 'Play', MAX = cfg.max > 1 ? Math.floor(cfg.max) : 12;
    var DEFS = (cfg.settings || []).filter(Boolean);
    var K = 'lobby.';   // inside the game's storage, which the site's frame keeps as games:<game>:lobby.*
    /* THE TEAM STEP, where the game is played side against side (cfg.teams): Each other, or One team */
    var TEAMS = cfg.teams ? Object.assign({ sides: 2, side: [], alone: 'against the computer', register: true }, cfg.teams) : null;
    if (TEAMS) TEAMS.sides = Math.max(2, Math.min(4, Math.floor(+TEAMS.sides) || 2));
    var ORDER = TEAMS ? ['online', 'invite', 'teams', 'play'] : ['online', 'invite', 'play'];
    var STEP_WORDS = { online: 'Online', invite: 'Invite', teams: 'Teams', play: 'Play' };

    /* ---------- state ---------- */
    var S = {
      phase: 'front', kind: '', code: '', room: '', me: null, joined: false, joining: false, failed: '',
      name: nameOk(store(K + 'name')) || '', names: {}, picks: {}, pick: null,
      sets: {}, v: 0, words: store(K + 'words') === '1', more: false, codeOpen: false, waiting: null, arrived: false, lastCount: 0,
      world: { n: 0, w: 1, h: 1, groups: [], tile: -1, read: false }, waitTile: 0,
      /* the team step: each phone's team tag (tm: { n its team's name, h its home game, at when it set off }) where it
         has come with its team to play this game's own; what each phone says of itself (x, the game's own, cfg.mine);
         this phone's own tag while it visits; its home game's settings, kept for the way back; the register as read */
      tags: {}, extra: {}, visit: null, homeSets: null, reg: { teams: [], read: false, at: 0, failed: false }, sendHome: 0,
      /* the ticket for open play: the one this phone holds (by the name it was taken under), and the ask standing */
      tk: { name: '', held: false, until: null, busy: false }, ask: null, tks: {}
    };
    if (!S.name) {
      var voiced = '';
      try { voiced = nameOk((window.beachGame && window.beachGame.name && window.beachGame.name()) || (window.beachVoice && window.beachVoice.name && window.beachVoice.name()) || ''); } catch (e) { voiced = ''; }
      S.name = voiced && !/^guest-\d+$/i.test(voiced) ? voiced : makeName();
      store(K + 'name', S.name);
    }
    var saved = {}; try { saved = JSON.parse(store(K + 'sets') || '{}') || {}; } catch (e) { saved = {}; }
    DEFS.forEach(function (d) { var ok = d.choices.some(function (c) { return c[0] === saved[d.id]; }); S.sets[d.id] = ok ? saved[d.id] : d.def; });
    S.sets.names = {}; S.sets.place = 'own';
    if (TEAMS) { S.sets.vs = store(K + 'vs') === 'team' ? 'team' : 'each'; S.sets.find = 0; }

    /* ---------- the sheet ---------- */
    if (!document.getElementById('lb-style')) { var st = document.createElement('style'); st.id = 'lb-style'; st.textContent = CSS; document.head.appendChild(st); }
    var el = document.createElement('div');
    el.className = 'lb lb-off'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', TITLE + ': play online');
    el.innerHTML = '<div class="lb-bar"><h2></h2><button type="button" class="lb-sm" data-a="more" aria-expanded="false">more ▾</button><button type="button" class="lb-x" data-a="leave" aria-label="Leave, back to the start">×</button></div>'
      + '<ol class="lb-steps" aria-label="Where you are">' + ORDER.map(function (s) { return '<li data-s="' + s + '">' + STEP_WORDS[s] + '</li>'; }).join('') + '</ol>'
      + '<div class="lb-more" hidden></div>'
      + '<div class="lb-row lb-two"><button type="button" class="lb-plate lb-hi" data-a="invite"><b>Invite</b><small></small></button><button type="button" class="lb-plate" data-a="code" aria-expanded="false"><b>Code</b><small></small></button></div>'
      + '<p class="lb-w" data-w="invite"></p>'
      + '<div class="lb-box lb-codebox" hidden><p class="lb-code"></p><div class="lb-form"><button type="button" class="lb-btn" data-a="copy">Copy the link</button></div><div class="lb-form"><input class="lb-in" data-in="code" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="a friend’s code" aria-label="A friend’s code"><button type="button" class="lb-btn lb-main" data-a="go">Go</button></div></div>'
      + '<div class="lb-here"><p class="lb-count" aria-live="polite"></p>'
      + (TEAMS ? '<div class="lb-vs" role="group" aria-label="How you play"><button type="button" data-a="vs-each" aria-pressed="false"><span>Each other</span><small>sides here</small></button><button type="button" data-a="vs-team" aria-pressed="false"><span>One team</span><small></small></button></div><p class="lb-w" data-w="vs"></p>' : '')
      + '<div class="lb-groups"></div><p class="lb-w" data-w="here"></p>'
      + (TEAMS ? '<div class="lb-teams" hidden></div>' : '')
      + '<div class="lb-world" hidden><p class="lb-wline" aria-live="polite"></p><div class="lb-map"></div></div></div>'
      + '<div class="lb-sets"></div><p class="lb-w" data-w="sets"></p>'
      + '<div class="lb-row ' + (cfg.world ? 'lb-three' : 'lb-two') + '"><button type="button" class="lb-plate lb-main" data-a="play"><b></b><small></small></button><button type="button" class="lb-plate" data-a="join"><b></b><small></small></button>'
      + (cfg.world ? '<button type="button" class="lb-plate" data-a="world"><b></b><small></small></button>' : '') + '</div>'
      + '<div class="lb-ticket" hidden role="group" aria-label="A ticket"><b></b><small></small><div class="lb-form"><button type="button" class="lb-btn lb-main" data-a="tk-take"></button><button type="button" class="lb-btn" data-a="tk-no">Not now</button></div><p class="lb-w" data-w="ticket"></p></div>'
      + '<p class="lb-w" data-w="play"></p>';
    document.body.appendChild(el);
    var fl = document.createElement('div'); fl.className = 'lb-float'; fl.setAttribute('aria-live', 'polite'); document.body.appendChild(fl);
    var q = function (s) { return el.querySelector(s); };
    q('h2').textContent = TITLE;
    if (cfg.theme) Object.keys(cfg.theme).forEach(function (k) { [el, fl].forEach(function (x) { x.style.setProperty(k, cfg.theme[k]); }); });
    if (S.words) el.classList.add('lb-words');
    /* the game's own keys never take a letter typed here (Tank's Q, A, P, L …) */
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { el.addEventListener(t, function (e) { if (e.target && e.target.tagName === 'INPUT') e.stopPropagation(); }); });

    function float(t, ms) {
      float.n = (float.n || 0) + 1;
      fl.textContent = t || ''; fl.classList.toggle('lb-show', !!t);
      clearTimeout(float.t); if (t) float.t = setTimeout(function () { fl.classList.remove('lb-show'); }, ms || 3200);
    }

    /* ---------- the address: the site's frame keeps ?with=<code> (or ?join=1) on the game's address ---------- */
    function tellFrame() {
      if (!FRAMED) return;
      var m = { bridge: 'games', game: GAME, op: 'with', value: S.kind === 'bubble' ? S.code : '', join: S.kind === 'drop' };
      try { window.parent.postMessage(m, TO); } catch (e) { /* not framed by the site */ }
    }
    function linkNow() {
      var h = R(); if (!h || !h.link) return '';
      if (S.kind === 'bubble') return h.link(S.code);
      try { var u = new URL(h.link('x')); u.searchParams.delete('with'); u.searchParams.set('join', '1'); return u.toString(); } catch (e) { return ''; }
    }

    /* ---------- who is here ---------- */
    function mine() { if (!cfg.mine) return undefined; try { return cfg.mine(); } catch (e) { return undefined; } }
    function players() {
      var h = R(), out = [];
      if (S.joined && S.me) out.push({ id: S.me, name: S.name, me: true, ready: true, pick: S.pick, tm: S.visit, x: mine() });
      if (h && S.joined) h.peers().forEach(function (p) {
        if (p.status === 'gone') return;
        out.push({ id: p.id, name: nameOk(S.names[p.id]) || nameOk(p.name) || 'someone', me: false, ready: !!p.direct, pick: S.picks[p.id] == null ? null : S.picks[p.id], tm: S.tags[p.id] || null, x: S.extra[p.id] });
      });
      return out;
    }
    function nameOf(id) { if (id === S.me) return S.name; var p = players().filter(function (x) { return x.id === id; })[0]; return p ? p.name : 'someone'; }
    function groups(ps) { ps = ps || players(); if (S.match) return matchGroups(ps); if (TEAMS) return teamGroups(ps); return cfg.groups ? cfg.groups(ps, settings()) : null; }
    function canPick() { if (S.match) return false; if (TEAMS) return S.sets.vs !== 'team'; try { return typeof cfg.pick === 'function' ? !!cfg.pick(settings()) : !!cfg.pick; } catch (e) { return false; } }
    function settings() { var o = {}; Object.keys(S.sets).forEach(function (k) { o[k] = k === 'names' ? Object.assign({}, S.sets.names) : S.sets[k]; }); return o; }

    /* ---------- THE TEAM STEP: the sides here, or this game's team and a team come to play it ---------- */
    var byId = function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; };
    function sideOf(i) { var d = (TEAMS && TEAMS.side && TEAMS.side[i]) || {}; return { name: d.name || 'Side ' + (i + 1), color: d.color || null }; }
    function homeCode() { return S.visit ? S.visit.h : S.code; }
    function ourName() { return S.visit ? S.visit.n : ((S.sets.names || {}).team || teamNameOf(S.code)); }
    function tagOk(t) {
      if (!t || typeof t !== 'object') return null;
      var h = codeOf(t.h); if (!h) return null;
      return { n: groupNameOk(t.n) || teamNameOf(h), h: h, at: Math.max(0, +t.at || 0) };
    }
    function teamGroups(ps) {
      var names = S.sets.names || {}, n = TEAMS.sides, sorted = ps.slice().sort(byId), i;
      if (S.sets.vs !== 'team') {   // EACH OTHER: everyone seated in turn round the sides, by id, the same on every phone; then a tap on a side moves you into it, and nobody else moves (Tank's rule)
        var at = {};
        sorted.forEach(function (p, k) { at[p.id] = k % n; });
        sorted.forEach(function (p) { var m = /^s(\d)$/.exec(String(p.pick == null ? '' : p.pick)); if (m && +m[1] < n) at[p.id] = +m[1]; });
        var sides = []; for (i = 0; i < n; i++) sides.push({ key: 's' + i, side: i, team: i, name: names['s' + i] || sideOf(i).name, color: sideOf(i).color, ids: sorted.filter(function (p) { return at[p.id] === i; }).map(function (p) { return p.id; }) });
        return sides;
      }
      /* ONE TEAM: this game's own players are its team; a team come to play it stands against it, the first to set off */
      var away = {};
      sorted.forEach(function (p) { if (p.tm) (away[p.tm.h] = away[p.tm.h] || { tag: p.tm, ids: [] }).ids.push(p.id); });
      var came = Object.keys(away).map(function (k) { return away[k]; }).sort(function (a, b) { return (a.tag.at || 0) - (b.tag.at || 0) || (a.tag.h < b.tag.h ? -1 : 1); });
      var out = [{ key: 'team', side: 0, team: 0, home: true, name: names.team || teamNameOf(S.code), color: sideOf(0).color, ids: sorted.filter(function (p) { return !p.tm; }).map(function (p) { return p.id; }) }];
      came.forEach(function (t, k) { out.push({ key: 'v:' + t.tag.h, side: k === 0 ? 1 : null, team: k === 0 ? 1 : null, from: t.tag.h, at: t.tag.at, name: t.tag.n, color: k === 0 ? sideOf(1).color : null, ids: t.ids }); });
      return out;
    }
    function rival(gs) {   // the side against mine: a team come to play us, or, visiting, the game's own team
      gs = gs || groups() || []; var g = myGroup(gs); if (!g || g.side == null) return null;
      return gs.filter(function (x) { return x.side === 1 - g.side && x.ids.length; })[0] || null;
    }
    /* ---------- A CUP'S MATCH (games/cup.js): its two teams by the names they registered, everyone else watching ---------- */
    var low = function (v) { return String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); };
    function matchGroups(ps) {
      var M = S.match, sorted = ps.slice().sort(byId);
      if (M.race) {   // A RACE (19 Dec 2026, lane peloton.1): every registered rider here rides, on one side; everyone else watches
        var reg = {}; (M.race.riders || []).forEach(function (r) { (r.names || []).forEach(function (n) { reg[n] = r; }); });
        var gr = [{ key: 'c0', side: 0, team: 0, name: M.name || 'The race', color: null, ids: sorted.filter(function (p) { return reg[low(p.name)]; }).map(function (p) { return p.id; }) }];
        var wr = sorted.filter(function (p) { return !reg[low(p.name)]; });
        if (wr.length) gr.push({ key: 'w', side: null, team: null, name: 'Watching', color: null, watch: true, ids: wr.map(function (p) { return p.id; }) });
        return gr;
      }
      var sideOfP = function (p) { var n = low(p.name); return M.a && M.a.names.indexOf(n) >= 0 ? 0 : M.b && M.b.names.indexOf(n) >= 0 ? 1 : -1; };
      var col = function (i) { return TEAMS ? sideOf(i).color : null; };
      var g = [M.a, M.b].map(function (t, i) { return { key: 'c' + i, side: i, team: i, name: t ? t.name : '?', color: col(i), ids: sorted.filter(function (p) { return sideOfP(p) === i; }).map(function (p) { return p.id; }) }; });
      var w = sorted.filter(function (p) { return sideOfP(p) < 0; });
      if (w.length) g.push({ key: 'w', side: null, team: null, name: 'Watching', color: null, watch: true, ids: w.map(function (p) { return p.id; }) });
      return g;
    }
    function cupMatch(m) { S.match = m ? Object.assign({ started: 0, endedAt: 0, reported: false }, m) : null; }
    function matchMine() { var g = S.match ? myGroup() : null; return g && g.side != null ? g.side : -1; }
    function matchResult(side, score) {   // the host's phone, at full time: the winners and the score go to the cup
      var M = S.match; if (!M || M.reported || (side !== 0 && side !== 1)) return;
      var t = side === 0 ? M.a : M.b; if (!t) return;
      M.reported = true;
      if (M.report) M.report(M.code, t, score);
      float(t.name + ' go through', 4000);
    }
    function matchDrawn() { var M = S.match; if (!M) return; M.started = 0; M.endedAt = Date.now(); float('A draw: Again plays it again', 6000); }
    /* a race's end: the order its registered riders finished in, by the codes they entered under, the winner first; written
       to the cup once, by the race's host */
    function raceOrder(codes) {
      var M = S.match; if (!M || !M.race || M.reported || !Array.isArray(codes)) return;
      var by = {}; (M.race.riders || []).forEach(function (r) { by[r.code] = r; });
      var ord = codes.filter(function (c, i) { return by[c] && codes.indexOf(c) === i; }); if (!ord.length) return;
      M.reported = true;
      if (M.report) M.report(M.code, by[ord[0]], ord.join(' '));
      float(by[ord[0]].name + ' won', 4000);
    }
    function tendMatch() {   // at its time, the lowest id among the registered players here kicks it off once both teams are here
      var M = S.match; if (!M || !S.joined || S.moving || S.phase !== 'invite' || S.waiting || M.reported) return;
      var gs = groups(), ps = players(), byIdMap = {}; ps.forEach(function (p) { byIdMap[p.id] = p; });
      var here = function (g) { return !!(g && g.ids.some(function (id) { return byIdMap[id] && byIdMap[id].ready; })); };
      var regs = ps.filter(function (p) { return gs.some(function (g) { return g.side != null && g.ids.indexOf(p.id) >= 0; }); }).sort(byId);
      if (!regs[0] || !regs[0].me) return;
      var t = beachNow(), st = cfg.status ? cfg.status() || {} : {};
      if (M.race) {   // a race starts by itself at its time with whoever of its riders is here; nobody here, it isn't ridden
        if (t >= M.time && here(gs[0]) && !M.started && !st.busy) { M.started = Date.now(); float(PLAY + ': ' + (M.name || 'the race'), 3000); play(); }
        return;
      }
      if (t >= M.time && here(gs[0]) && here(gs[1]) && !M.started && Date.now() - M.endedAt > 15000 && !st.busy) { M.started = Date.now(); float(PLAY + ': ' + gs[0].name + ' v ' + gs[1].name, 3000); play(); return; }   // the game's own word for it: Football's Kick off, Riposte's Fight
      if (t >= M.time + 300000 && !M.started && here(gs[0]) !== here(gs[1])) matchResult(here(gs[0]) ? 0 : 1, 'w/o');   // nobody of the other team five minutes on: a walkover
    }
    function myGroup(gs) { return (gs || groups() || []).filter(function (g) { return g.ids.indexOf(S.me) >= 0; })[0] || null; }
    function teammates() {   // everyone here who came with me: this game's own players when I am one of them, else my visiting team
      return players().filter(function (p) { return !p.me && (S.visit ? (p.tm && p.tm.h === S.visit.h) : !p.tm); });
    }

    /* ---------- what each phone tells the others: its name, its pick, and the game's settings ---------- */
    function hello(to) {
      var h = R(); if (!h || !S.joined) return;
      var body = { nm: S.name, pk: S.pick, v: S.v, s: settings() };
      if (cfg.world && keep && keep.tile() >= 0) body.tl = keep.tile();
      if (S.visit) body.tm = S.visit;
      var x = mine(); if (x !== undefined) body.x = x;
      var tku = myTicket(); if (tku) body.tk = tku;   // this phone's own ticket for open play, said so a group can go on it
      try { h.send('lb', body, to ? { to: to } : {}); } catch (e) { /* gone */ }
    }
    function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
    function heard(m) {
      if (!m || !m.body || m.from === S.me) return;
      if (m.kind === 'lb-go') { goWith(m.from, m.body); return; }
      if (m.kind !== 'lb') return;
      var b = m.body, was = players().length;
      if (b.nm != null) S.names[m.from] = nameOk(b.nm);
      if (due[m.from]) said(m.from);
      S.picks[m.from] = b.pk == null ? null : String(b.pk);
      if (TEAMS) {
        var tg = tagOk(b.tm); if (tg) S.tags[m.from] = tg; else delete S.tags[m.from];
        S.told = S.told || {};
        if (tg && !S.visit && !S.told[tg.h] && S.phase === 'invite') { S.told[tg.h] = 1; float(tg.n + ' are here to play you'); }
      }
      if (b.x !== undefined) S.extra[m.from] = b.x;
      if (typeof b.tk === 'string' && Date.parse(b.tk) > Date.now()) S.tks[m.from] = b.tk; else delete S.tks[m.from];
      if (b.s && typeof b.v === 'number') {
        var newer = b.v > S.v || (b.v === S.v && String(m.from) < String(S.me) && !same(b.s, settings()));
        if (newer) adopt(b.s, b.v);
      }
      if (cfg.world && typeof b.tl === 'number' && b.tl >= 0 && b.tl < 400 && !keep) S.world.tile = Math.floor(b.tl);   // the tile the group's host keeps
      if (players().length !== was) S.lastCount = 0;
      draw();
    }
    function adopt(s, v) {
      DEFS.forEach(function (d) { var v1 = s[d.id]; if (v1 != null && (d.choices.some(function (c) { return c[0] === v1; }) || (typeof d.any === 'function' && d.any(v1)))) S.sets[d.id] = v1; });
      S.sets.names = {}; if (s.names && typeof s.names === 'object') Object.keys(s.names).slice(0, 12).forEach(function (k) { var n = groupNameOk(s.names[k]); if (n) S.sets.names[k] = n; });
      if (s.place === 'world' || s.place === 'own') S.sets.place = s.place;
      if (TEAMS) { if (s.vs === 'each' || s.vs === 'team') S.sets.vs = s.vs; S.sets.find = s.find ? 1 : 0; }
      S.v = v; changed();
    }
    function setSetting(id, value) {
      S.sets[id] = value; S.v = Math.max(S.v, 0) + 1;
      var keep = {}; DEFS.forEach(function (d) { keep[d.id] = S.sets[d.id]; }); store(K + 'sets', JSON.stringify(keep));
      if (id === 'vs') store(K + 'vs', value);
      hello(); changed(); draw();
    }
    function changed() { if (cfg.onChange) { try { cfg.onChange(); } catch (e) { /* the game's */ } } }

    /* ---------- THE WORLD, where the game has one (games/patchwork.js): one shared world, a tile for each group in it,
       growing 1×1, 2×1, 2×2 … as groups come. Whether this group plays there is a setting like the others, shared by
       everyone here (place: own or world); its host (the room's lowest id) keeps its tile in the world's register while it
       is there, and everyone reads the register to draw the map. A group that leaves the world leaves its tile. ---------- */
    var WG = cfg.world ? String(cfg.world.game || GAME) : '', keep = null, lastRead = 0;
    var PW = function () { return window.Patchwork || null; };
    function inWorld() { return !!cfg.world && S.sets.place === 'world'; }
    function amHost() { var h = R(), x = null; try { x = h && h.host && h.host(); } catch (e) { x = null; } return !!(x && x.me) || (S.joined && !players().some(function (p) { return !p.me; })); }
    function worldInfo() {
      var ps = players(), st = '';
      try { st = (cfg.world.state && cfg.world.state()) || ''; } catch (e) { st = ''; }
      if (!st) st = S.phase === 'play' ? 'playing' : 'waiting';
      var names = ps.slice(0, 5).map(function (p) { return p.name; }).join(', ');
      return { room: S.room, players: ps.length, names: names, state: st, words: names + ' · ' + st };
    }
    function readWorld(force) {
      if (!cfg.world || !PW() || (!force && Date.now() - lastRead < 8000)) return;
      lastRead = Date.now();
      PW().read(WG).then(function (w) {
        S.world.n = w.groups.length; S.world.w = w.w; S.world.h = w.h; S.world.groups = w.groups; S.world.read = !w.failed;
        var own = S.room ? w.groups.filter(function (g) { return g.room === S.room; })[0] : null;
        if (own && !keep) S.world.tile = own.tile;
        draw();
      });
    }
    function tend() {
      if (!cfg.world || !PW()) return;
      var on = inWorld() && S.joined;
      if (on && amHost()) {
        if (!keep) { keep = PW().keeper(WG); keep.first = true; }
        if (keep.first) {
          keep.first = false;
          keep.claim(worldInfo()).then(function (t) {
            if (t >= 0) { S.world.tile = t; hello(); } readWorld(true);
            setTimeout(function () { if (keep) keep.claim(worldInfo()).then(function (t2) { if (t2 >= 0 && t2 !== S.world.tile) { S.world.tile = t2; hello(); } readWorld(true); }); }, 3000);   // two groups claiming one tile in the same moments settle at the second look
          });
        } else {
          keep.put(worldInfo());   // every fifteen seconds, the register read again as it is written
          if (keep.tile() >= 0 && keep.tile() !== S.world.tile) { S.world.tile = keep.tile(); hello(); draw(); }
        }
      } else if (keep && !on) { leaveWorld(); }
      else if (keep && !amHost()) { keep = null; }   // another phone of this group keeps the tile now
    }
    function leaveWorld() {   // the tile given up where this phone keeps it alone; with others here, the next host takes it up
      if (!keep) return;
      var alone = !players().some(function (p) { return !p.me; });
      if (!inWorld() || alone || !S.joined) keep.leave();
      keep = null;
    }
    function worldNow() { return { on: inWorld(), tile: S.world.tile, n: S.world.n, w: S.world.w, h: S.world.h, groups: S.world.groups.slice(), game: WG }; }
    function drawWorld() {
      if (!cfg.world) return;
      var wb = q('[data-a=world]'), on = inWorld(), n = S.world.n;
      var others = S.world.groups.filter(function (g) { return g.room !== S.room; }).length;
      setText(wb.querySelector('b'), on ? 'In the world' : n ? 'Join world' : 'Create world');
      setText(wb.querySelector('small'), on ? 'leave it' : n ? n + (n === 1 ? ' group' : ' groups') : 'be the first');
      wb.setAttribute('aria-pressed', String(on)); wb.disabled = !S.joined;
      var box = q('.lb-world'); box.hidden = !on;
      if (!on) return;
      var t = S.world.tile, d = PW() ? PW().dims(Math.max(1, (S.world.groups.reduce(function (m, g) { return Math.max(m, g.tile); }, -1) + 1), t + 1)) : { w: 1, h: 1 };
      setText(q('.lb-wline'), t < 0 ? 'Finding your tile in the world…' : 'The world, ' + d.w + '×' + d.h + ': you play tile ' + (t + 1) + (others ? ', ' + others + (others === 1 ? ' other group' : ' other groups') + ' beside you' : ', the first here: groups who join take the tiles beside yours') + '.');
      if (PW()) { var world = { w: d.w, h: d.h, groups: S.world.groups.filter(function (g) { return g.room !== S.room; }).concat(t >= 0 ? [{ room: S.room, tile: t, players: players().length, names: players().map(function (p) { return p.name; }).join(', '), state: worldInfo().state, claimed: 0 }] : []) }; PW().style(); PW().drawMap(q('.lb-map'), world, t); }
    }

    /* ---------- THE TICKET FOR OPEN PLAY (games/ticket.js; ways:tickets 2.17): where the game's law says its ticket
       opens open play, the open game, the world and the list of teams are played with one, held by the name of the
       player who taps; a game of friends by its link stays free. Complimentary while the beach's money is a test, one
       tap; once it is real, its page. Nothing is asked where the law asks nothing, or the engine cannot be read. ---------- */
    var TKT = function () { return window.GameTicket || null; };
    if (cfg.ticket !== false && !TKT() && !document.getElementById('lb-ticket-js')) {
      try { var tks = document.createElement('script'); tks.id = 'lb-ticket-js'; tks.src = '/games/ticket.js'; tks.async = true; document.head.appendChild(tks); } catch (e) { /* no gate here */ }
    }
    function whenTicket() {   // the gate's script, up to three seconds
      if (TKT() || cfg.ticket === false) return Promise.resolve(TKT());
      return new Promise(function (ok) { var t0 = Date.now(); (function look() { if (TKT()) { ok(TKT()); return; } if (Date.now() - t0 > 3000) { ok(null); return; } setTimeout(look, 100); })(); });
    }
    function dayWords(iso) { try { return new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'long' }); } catch (e) { return String(iso || '').slice(0, 10); } }
    function pounds(p) { p = +p || 0; return '£' + (p % 100 ? (p / 100).toFixed(2) : String(p / 100)); }
    function keptTicket(who) {   // a ticket taken on this phone, kept in the game's storage while the engine's reading catches up
      var v = String(store(K + 'ticket') || '').split('|');
      return v[0] && v[0] === who && Date.parse(v[1]) > Date.now() ? v[1] : '';
    }
    function openGate(what, then, cancel) {
      if (cfg.ticket === false) { then(); return; }
      if (S.tk.busy) return;
      S.tk.busy = true;
      var slow = setTimeout(function () { if (S.tk.busy) float('A moment…', 1500); }, 450);
      whenTicket().then(function (T) {
        var who = T ? T.holder(S.name) : '';
        if (!T || !who) { S.tk.busy = false; clearTimeout(slow); then(); return; }   // no gate here: play goes on
        if ((S.tk.held && S.tk.name === who) || keptTicket(who)) { S.tk.busy = false; clearTimeout(slow); then(); return; }
        T.check({ game: GAME, name: who, kind: 'open' }).then(function (k) {
          if (!k.ok || !k.gated) { S.tk.busy = false; clearTimeout(slow); then(); return; }   // asked for nothing, or the engine out of reach: play goes on
          if (k.held) { S.tk = { name: who, held: true, until: k.until, busy: false }; clearTimeout(slow); hello(); then(); return; }
          /* A GROUP GOES IN ON ANY ONE OF ITS PLAYERS' TICKETS: the world, the list of teams and Play them take everyone
             here, so each name here is asked of the engine, and the first who holds one carries the group; Join is the
             tapper's own move and asks of the tapper alone. Nothing is kept of the group: every ticket is one player's */
          return heldAmong(T, what === 'join' ? [] : what === 'world' ? players() : teammates()).then(function (h) {
            S.tk.busy = false; clearTimeout(slow);
            if (h) {   // the act's own words, then whose ticket it went on
              var n0 = float.n; then();
              if (float.n !== n0 && fl.textContent) float(fl.textContent + ' · on ' + h + '’s ticket', 4500); else float('On ' + h + '’s ticket', 3500);
              return;
            }
            S.ask = { what: what, then: then, cancel: cancel || null, k: k, name: who };
            if (S.phase !== 'invite' || el.__hidden) { el.__hidden = false; phase('invite'); }
            draw();
            try { q('.lb-ticket').scrollIntoView({ block: 'nearest' }); } catch (e) { /* drawn where it fits */ }
          });
        });
      });
    }
    /* the first of these players (others here) who holds a live ticket for open play, by the name they play under */
    function myTicket() {   // this phone's own live ticket for open play, as it last read or took it
      var T = TKT(), who = T ? T.holder(S.name) : ''; if (!who) return '';
      if (S.tk.held && S.tk.name === who && S.tk.until && Date.parse(S.tk.until) > Date.now()) return S.tk.until;
      return keptTicket(who) || '';
    }
    function heldAmong(T, ps) {
      var said = (ps || []).filter(function (p) { return p && !p.me && S.tks[p.id] && Date.parse(S.tks[p.id]) > Date.now(); })[0];
      if (said) return Promise.resolve(said.name);   // a phone here said it holds one: no reading needed
      var seen = {}, names = [];
      (ps || []).forEach(function (p) { if (p && !p.me) { var h = T.holder(p.name); if (h && !seen[h]) { seen[h] = p.name; names.push(h); } } });
      if (!names.length) return Promise.resolve(null);
      return Promise.all(names.map(function (h) { return T.check({ game: GAME, name: h, kind: 'open' }).then(function (k) { return k && k.ok && k.held ? h : null; }, function () { return null; }); }))
        .then(function (r) { var h = r.filter(Boolean)[0]; return h ? seen[h] : null; });
    }
    function takeTicket() {
      var A = S.ask, T = TKT(); if (!A || !T || S.tk.busy) return;
      if (!A.k.free) { try { window.open(A.k.door, '_blank', 'noopener'); } catch (e) { float('Its page: ' + A.k.door, 8000); } S.ask = null; draw(); return; }
      S.tk.busy = true; draw();
      T.take({ game: GAME, name: A.name, kind: 'open' }).then(function (r) {
        S.tk.busy = false;
        if (!r.ok) { float('The ticket didn’t land: ' + (r.error || 'try again'), 5000); draw(); return; }
        S.tk = { name: A.name, held: true, until: r.until, busy: false }; store(K + 'ticket', A.name + '|' + r.until);
        S.ask = null; hello(); draw();
        float('Your ticket: open games until ' + dayWords(r.until), 4000);
        A.then();
      });
    }
    function noTicket() {
      var A = S.ask; S.ask = null;
      if (A && A.cancel) { try { A.cancel(); } catch (e) { /* the caller's */ } }
      if (A && !S.joined && !S.joining) phase('front');
      draw();
    }
    function drawTicket() {
      var tb = q('.lb-ticket'), A = S.ask; if (!tb) return;
      tb.hidden = !A; if (!A) return;
      var k = A.k, pr = k.price ? pounds(k.price) : 'free', days = k.days || 30;
      setText(tb.querySelector('b'), A.what === 'world' ? 'The world: a ticket' : A.what === 'join' ? 'Open games: a ticket' : 'Other teams: a ticket');
      setText(tb.querySelector('small'), pr + ' for ' + days + ' days' + (k.free ? ' · free for now' : '') + ' · ' + A.name);
      var tk = q('[data-a=tk-take]'); setText(tk, S.tk.busy ? 'Taking it…' : k.free ? 'Take it, free' : 'Get a ticket ›'); tk.disabled = !!S.tk.busy;
      /* the world and the list of teams named only where this game has them */
      var also = (cfg.world || A.what === 'world' ? ['the world'] : []).concat(TEAMS ? ['the list of teams'] : []);
      setText(q('[data-w=ticket]'), (also[1] ? 'Open games, the world and the list of teams' : ['Open games'].concat(also).join(' and ')) + ' are played with a ticket for ' + TITLE + ', set by its maker: ' + pr + ' for ' + days + ' days, held by your name here, ' + A.name + '. '
        + (k.free ? 'While the beach’s money is a test it is complimentary: one tap, nothing charged.' : 'Get a ticket opens its page; once you hold one, tap again.')
        + ' A ticket is always one player’s' + (also.length ? ': a group goes into ' + also.join(' or ') + ' on any one of its players’ tickets, and Join on your own' : '') + '. Playing with friends by your link, and alone, stays free.');
    }

    /* ---------- THE TEAM STEP's acts: the choice, Find a team, Play them, Home ---------- */
    var TR = function () { return window.TeamRegister || null; }, tkeep = null;
    function beachNow() { try { return window.GameCup && window.GameCup.now ? window.GameCup.now() : TR() && TR().now ? TR().now() : Date.now(); } catch (e) { return Date.now(); } }
    function choose(vs) {
      if (!TEAMS || S.sets.vs === vs) return;
      if (vs === 'each' && S.sets.find) S.sets.find = 0;
      setSetting('vs', vs);
      if (vs === 'team') readTeams(true);
    }
    function opponents(gs) { return (gs || groups() || []).filter(function (g) { return g.side === 1 && g.from; })[0] || null; }
    function findTeam() {   // FIND A TEAM: this team listed on the beach for every team to see, or no longer
      if (!TEAMS || !S.joined || S.visit) return;
      if (S.kind !== 'bubble') { float('A team is found in a game of your own: tap × and Play online, then One team.', 5000); return; }
      if (!S.sets.find) { openGate('find', listed); return; }   // listing the team plays strangers: the ticket for open play
      listed();
    }
    function listed() {
      if (!TEAMS || !S.joined || S.visit) return;
      setSetting('find', S.sets.find ? 0 : 1);
      float(S.sets.find ? 'Listed as ' + ourName() + ': a team that wants a game sees you and can play you' : 'No longer listed', 4500);
      readTeams(true); tendTeams();
    }
    /* a team moves together: every teammate told first, and this phone goes once they have gone (each leaves as it hears
       it), else after four seconds, the word said again at two; leaving at once would drop a word still waiting to be
       relayed through the beach to a teammate not yet joined directly */
    function moveTeam(body, go) {
      var h = R(), mates = teammates().map(function (p) { return p.id; }), t0 = Date.now(), again = false;
      S.moving = true;
      mates.forEach(function (id) { try { h.send('lb-go', body, { to: id }); } catch (e) { /* gone */ } });
      (function look() {
        var here = players().map(function (p) { return p.id; }), left = mates.filter(function (id) { return here.indexOf(id) >= 0; });
        if (!left.length || Date.now() - t0 > 4000) { go(); return; }
        if (!again && Date.now() - t0 > 2000) { again = true; left.forEach(function (id) { try { h.send('lb-go', body, { to: id }); } catch (e) { /* gone */ } }); }
        setTimeout(look, 150);
      })();
    }
    function challenge(t) {   // PLAY THEM: every phone of this team to that team's game, as the side against it
      if (!TEAMS || !S.joined || S.moving || !t || !t.code) return;
      if (t.code === S.code || t.code === homeCode()) { float('That’s your own game'); return; }
      var tag = { n: ourName(), h: homeCode(), at: beachNow() };
      float('Off to play ' + (t.team || 'them') + ', as ' + tag.n, 4000);
      moveTeam({ c: t.code, n: tag.n, h: tag.h, at: tag.at, them: t.team || '' }, function () { visit(t.code, tag, t.team); });
    }
    function goWith(from, b) {   // a teammate moved the team: everyone in it goes together
      if (!TEAMS || !b || !teammates().some(function (p) { return p.id === from; })) return;
      if (b.home) { if (S.visit && codeOf(b.h) === S.visit.h) goHome(false); return; }
      var c = codeOf(b.c); if (!c || c === S.code) return;
      visit(c, { n: groupNameOk(b.n) || teamNameOf(codeOf(b.h)), h: codeOf(b.h) || homeCode(), at: +b.at || beachNow() }, groupNameOk(b.them));
    }
    function visit(code, tag, them) {
      if (!S.visit) S.homeSets = settings();   // the team's own game as it was set, for the way home
      S.visit = tag; S.moving = true;
      float('Off to play ' + (them || 'them') + ', as ' + tag.n, 3500);   // said again on the way, for the phones that follow
      return online(code, { keepVisit: true }).then(function (ok) { S.moving = false; draw(); return ok; });
    }
    function goHome(tell) {   // HOME: the visiting team back to its own game, together
      var v = S.visit; if (!v) return Promise.resolve(false);
      if (tell && S.moving) return Promise.resolve(false);
      function go() {
        var back = S.homeSets; S.visit = null; S.homeSets = null; S.moving = true;
        return online(v.h, { home: true, sets: back }).then(function (ok) { S.moving = false; draw(); return ok; });
      }
      if (!tell) return go();
      return new Promise(function (ok) { moveTeam({ home: 1, h: v.h }, function () { go().then(ok); }); });
    }
    function readTeams(force) {
      if (!TEAMS || !TEAMS.register || !TR() || (!force && Date.now() - S.reg.at < 8000)) return;
      S.reg.at = Date.now();
      TR().read(GAME).then(function (r) { S.reg.teams = r.teams || []; S.reg.read = !r.failed; S.reg.failed = !!r.failed; draw(); });
    }
    function leaveTeams() { if (tkeep) { var k = tkeep; tkeep = null; k.leave(); } }
    function amKeeper() {   // the lowest id among this game's own players here keeps its line
      if (S.visit) return false;
      var home = players().filter(function (p) { return !p.tm; }).sort(byId);
      return !!(home[0] && home[0].me);
    }
    function echoNow() { try { return TEAMS.echo ? String(TEAMS.echo(settings()) || '') : ''; } catch (e) { return ''; } }
    function tendTeams() {
      if (!TEAMS) return;
      var on = S.joined && !S.moving && TEAMS.register && !!TR() && S.sets.vs === 'team' && !!S.sets.find && !S.visit && S.kind === 'bubble';
      if (on && amKeeper()) {
        if (!tkeep) tkeep = TR().keeper(GAME);
        var gs = groups(), them = opponents(gs), ps = players().filter(function (p) { return !p.tm; });
        tkeep.put({ room: S.room, code: S.code, team: ourName(), state: them ? 'playing ' + them.name : S.phase === 'play' ? 'playing' : 'looking',
          players: ps.length, names: ps.slice(0, 5).map(function (p) { return p.name; }).join(', '), echo: echoNow() });
      } else if (tkeep && !on) leaveTeams();
      else if (tkeep && !amKeeper()) tkeep = null;   // another phone of this team keeps its line now
      /* of two teams come to play this game's own, the one that set off first plays; the other goes home */
      if (S.visit && S.joined && !S.moving) {
        var g = myGroup();
        if (g && g.side == null && S.sets.vs === 'team') {
          if (!S.sendHome) S.sendHome = Date.now();
          else if (Date.now() - S.sendHome > 2500) {
            S.sendHome = 0;
            var first = opponents();
            float((first ? first.name : 'Another team') + ' got here first: back to your own game', 5000);
            goHome(false);
          }
        } else S.sendHome = 0;
      }
    }

    var wired = false;
    function wire() {
      var h = R(); if (!h || wired) return; wired = true;
      h.on('peer', function (p) { hello(p.id); arriving(p); draw(); });
      h.on('direct', function (p) { if (p && p.direct) hello(p.id); draw(); });
      h.on('gone', function (p) { if (p) { var n = nameOk(S.names[p.id]) || nameOk(p.name); delete S.names[p.id]; delete S.picks[p.id]; delete S.tags[p.id]; delete S.extra[p.id]; delete S.tks[p.id]; if (n && S.phase === 'invite') float(n + ' left'); } draw(); });
      h.on('message', heard);
      h.on('host', function () { draw(); });
    }
    var due = {};   // arrivals not yet said: said once their phone gives its name, or after three seconds by the name they joined with
    function arriving(p) {
      if (!p || !p.id) return;
      due[p.id] = { name: nameOk(p.name), t: setTimeout(function () { said(p.id); }, 3000) };
    }
    function said(id) {
      var d = due[id]; if (!d) return;
      clearTimeout(d.t); delete due[id];
      if (S.phase === 'invite' && !el.classList.contains('lb-off')) float((nameOk(S.names[id]) || d.name || 'Someone') + ' is here');
    }

    /* ---------- the three phases ---------- */
    function joinWith(op, kind, code) {
      S.joining = true; S.kind = kind; S.code = code || ''; phase('invite'); draw();
      return whenRoom().then(function (h) {
        if (!h) { S.joining = false; S.failed = 'The game can’t go online from here just now.'; draw(); float(S.failed); return false; }
        return joinRoom(h, op, kind, code);
      });
    }
    function joinRoom(h, op, kind, code) {
      leaveWorld(); S.sets.place = 'own'; S.world.tile = -1;
      leaveTeams();
      S.joining = true; S.joined = false; S.me = null; S.failed = ''; S.kind = kind; S.code = code || ''; S.names = {}; S.picks = {}; S.pick = null; S.waiting = null;
      S.tags = {}; S.extra = {}; S.told = {}; S.sendHome = 0; S.tks = {};
      /* the settings of a game one makes are one's own (version 0); arriving in a game others hold, theirs are taken
         (version -1 yields to any), until one is changed here; two arrivals meeting keep the lower id's. A team on its
         way home takes its own game's settings back as they were when it set off (version 0, the same on every phone) */
      S.v = kind === 'bubble' && op.create ? 0 : -1;
      if (op.sets) { adopt(op.sets, 0); }
      else if (TEAMS && S.visit) S.sets.find = 0;   // a team visiting is never listed from another's game
      phase('invite'); draw();
      var leaving = h.joined && h.joined() ? Promise.resolve(h.leave()).catch(function () {}) : Promise.resolve();
      return leaving.then(function () {
        S.joined = false; S.me = null;
        var j = { name: S.name }; if (op['with']) j['with'] = op['with']; if (op.max) j.max = op.max;
        if (op.room) j.room = op.room;
        return Promise.race([Promise.resolve(h.join(j)), new Promise(function (ok) { setTimeout(function () { ok(null); }, 15000); })]);
      }).then(function (r) {
        S.joining = false;
        if (!r || !r.ok) { S.failed = 'Couldn’t go online: ' + ((r && r.error) || 'the beach did not answer') + '.'; draw(); float(S.failed, 5000); return false; }
        S.joined = true; S.me = String(r.id); S.room = r.room || '';
        wire(); tellFrame(); hello(); draw(); changed();
        return true;
      }, function () { S.joining = false; S.failed = 'Couldn’t go online: the beach did not answer.'; draw(); return false; });
    }
    function online(code, op) {   // ONLINE: into a game of one's own, or the one a code names (op.home: a team's way back)
      op = op || {};
      var c = codeOf(code);
      S.arrived = !!c && !op.home;
      if (!op.keepVisit && !op.home) { S.visit = null; S.homeSets = null; }
      if (!op.keepMatch) S.match = null;
      if (c) return joinWith({ 'with': c, create: !!op.home, sets: op.sets || null }, 'bubble', c);
      var fresh = makeCode();
      return joinWith({ 'with': fresh, create: true }, 'bubble', fresh);
    }
    function dropIn(op) {   // JOIN: an open game with whoever drops in, with the ticket for open play where the game asks one;
      /* a group going in together (op.group, Migration's open world) goes in on any one of its players' tickets, as the world does */
      return new Promise(function (ok) { openGate(op && op.group ? 'world' : 'join', function () { ok(dropInNow()); }, function () { ok(false); }); });
    }
    function dropInNow() {
      if (WITH_AT_LOAD) {   // the room plug keeps the address's own code: an open game is reached by opening the address afresh
        /* the gate already passed here (a group on any one of its players' tickets, while they were still together) is
           not asked again on the other side of the reload, where this phone stands alone (22 Dec 2026, lane
           delve-patches.1: a friend who came by the link was asked a ticket of their own) */
        store(K + 'passed', String(Date.now()));
        var url = ''; try { var u = new URL(R().link('x')); u.searchParams.delete('with'); u.searchParams.set('join', '1'); url = u.toString(); } catch (e) { url = ''; }
        if (url) { var moved = false; try { window.top.location.href = url; moved = true; } catch (e) { moved = false; } if (!moved) { try { var me = new URL(location.href); me.searchParams.delete('with'); me.searchParams.set('join', '1'); location.href = me.toString(); } catch (e) { /* stays */ } } return Promise.resolve(true); }
      }
      S.visit = null; S.homeSets = null;
      return joinWith({ max: MAX }, 'drop', '');
    }
    function leave() {
      var h = R();
      leaveTeams();
      if (h && h.joined && h.joined()) { try { h.leave(); } catch (e) { /* gone already */ } }
      leaveWorld(); S.sets.place = 'own'; S.world.tile = -1;
      S.joined = false; S.joining = false; S.me = null; S.kind = ''; S.code = ''; S.names = {}; S.picks = {}; S.waiting = null; S.codeOpen = false; S.more = false;
      S.visit = null; S.homeSets = null; S.tags = {}; S.extra = {}; if (TEAMS) S.sets.find = 0; S.match = null; S.ask = null;
      tellFrame(); phase('front'); draw(); changed();
      if (cfg.onLeave) { try { cfg.onLeave(); } catch (e) { /* the game's */ } }
    }
    function phase(p) {
      var was = S.phase;
      if (p) S.phase = p;
      el.classList.toggle('lb-off', S.phase !== 'invite' || !!el.__hidden);
      drawFront();
      if (p && p !== was && cfg.onPhase) { try { cfg.onPhase(S.phase, was); } catch (e) { /* the game's */ } }
      return S.phase;
    }
    function show() { el.__hidden = false; phase('invite'); draw(); }
    function hide() { el.__hidden = true; el.classList.add('lb-off'); }

    /* ---------- PLAY: everyone here, a player still connecting waited for a few seconds ---------- */
    function play() {
      if (!S.joined) { if (!S.joining) online(); return; }
      if (S.waiting) return;
      var st = cfg.status ? cfg.status() || {} : {};
      if (st.busy) { float(st.busy); return; }
      if (inWorld() && S.world.tile < 0) {   // in the world, a game plays on its tile: wait a few seconds for the host to hold one
        if (!S.waitTile) { S.waitTile = Date.now(); float('Finding your tile in the world…'); tend(); }
        if (Date.now() - S.waitTile < 7000) { setTimeout(play, 300); return; }
        S.waitTile = 0; float('The world can’t be reached just now: try again, or play your own game.', 5000); return;
      }
      S.waitTile = 0;
      var ps = players(), slow = ps.filter(function (p) { return !p.ready; });
      if (cfg.needReady === false || !slow.length) { go(ps); return; }
      S.waiting = { until: Date.now() + 8000 }; draw();
      (function wait() {
        if (!S.waiting) return;
        var now = players(), still = now.filter(function (p) { return !p.ready; });
        if (!still.length || Date.now() > S.waiting.until) {
          S.waiting = null;
          if (still.length) float(still.map(function (p) { return p.name; }).join(', ') + (still.length === 1 ? ' is' : ' are') + ' still connecting: in the next round.', 5000);
          go(now.filter(function (p) { return p.ready; }));
          return;
        }
        draw(); setTimeout(wait, 300);
      })();
    }
    function go(ps) {
      draw();
      if (cfg.onPlay) { try { cfg.onPlay({ players: ps, settings: settings(), groups: groups(ps), world: worldNow() }); } catch (e) { float('That didn’t start: ' + ((e && e.message) || e)); } }
    }

    /* ---------- drawing ---------- */
    function steps(ol, at) {
      var order = ORDER, i = order.indexOf(at);
      Array.prototype.forEach.call(ol.children, function (li, k) { li.className = k < i ? 'lb-done' : k === i ? 'lb-now' : ''; li.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    }
    function setText(node, t) { if (node && node.textContent !== t) node.textContent = t; }
    function editing() { var a = document.activeElement; return !!(a && el.contains(a) && a.tagName === 'INPUT'); }
    function draw() {
      if (S.phase === 'front') { drawFront(); return; }
      var ps = players(), n = ps.length, st = cfg.status ? cfg.status() || {} : {};
      /* the steps: Online until in a game; Invite while it is just you; Teams once others are here or a team is chosen */
      steps(q('.lb-steps'), !S.joined ? 'online' : S.match ? 'play' : TEAMS && (n > 1 || S.sets.vs === 'team' || S.visit) ? 'teams' : 'invite');
      // invite and code
      setText(q('[data-a=invite] small'), S.joined ? (S.kind === 'drop' ? 'bring a friend here' : 'send the link') : S.joining ? 'going online…' : 'not online');
      q('[data-a=invite]').disabled = !S.joined;
      var codeBtn = q('[data-a=code]');
      codeBtn.disabled = !S.joined; codeBtn.setAttribute('aria-expanded', String(S.codeOpen));
      setText(q('[data-a=code] small'), S.kind === 'drop' ? 'an open game' : S.codeOpen ? 'hide' : 'show it');
      var box = q('.lb-codebox'); box.hidden = !S.codeOpen || !S.joined;
      setText(q('.lb-code'), S.kind === 'drop' ? 'An open game' : S.code);
      // who is here
      var count = q('.lb-count');
      var lead = S.joining ? 'Going online…' : S.failed ? S.failed : !S.joined ? 'Not online' : n === 1 ? (S.arrived ? 'Just you, so far: whoever sent the link will appear here' : S.kind === 'drop' ? 'Just you, so far: whoever drops in appears here' : 'Just you, so far') : '';
      count.innerHTML = S.joined && n > 1 ? '<b>' + n + '</b> here' + (st.line ? ' · ' + esc(st.line) : '') : esc(lead) + (S.joined && n === 1 && st.line ? ' · ' + esc(st.line) : '');
      var gs = (TEAMS || S.match) && S.joined ? groups(ps) : null, team = TEAMS && !S.match && S.sets.vs === 'team', them = team ? opponents(gs) : null;
      if (TEAMS || S.match) drawTeams(ps, gs, them);
      if (!editing()) drawGroups(ps);
      // settings
      drawSets(ps);
      // play and join
      var pb = q('[data-a=play]');
      setText(pb.querySelector('b'), S.waiting ? 'Waiting…' : st.play || PLAY);
      var slow = ps.filter(function (p) { return !p.ready; }).map(function (p) { return p.name; });
      var teamLine = !TEAMS || !gs ? '' : team ? (them ? gs[0].name + ' v ' + them.name : (TEAMS.vsAlone || 'v the computer'))
        : n === 1 ? 'just you' : gs.filter(function (g) { return g.side != null; }).map(function (g) { return g.name + ' ' + g.ids.length; }).join(' · ');
      setText(pb.querySelector('small'), S.waiting ? 'for ' + slow.join(', ') : !S.joined ? '' : st.playLine || teamLine || (n === 1 ? (cfg.world ? 'just you' : 'on your own, for now') : 'all ' + n + ' of you'));
      pb.disabled = !S.joined || !!S.waiting;
      if (S.match && S.joined) {   // a cup's match: its two teams play, everyone else watches; it kicks off by itself at its time
        var M = S.match, watching = matchMine() < 0, tnow = beachNow();
        setText(pb.querySelector('small'), watching ? 'you’re watching' : tnow < M.time ? 'by itself at ' + new Date(M.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : M.race ? (M.name || 'the race') : (M.a ? M.a.name : '?') + ' v ' + (M.b ? M.b.name : '?'));
        pb.disabled = pb.disabled || watching || M.reported;
      }
      drawWorld();
      drawTicket();
      var jb = q('[data-a=join]');
      if (S.match) {   // back to the cup's page
        jb.removeAttribute('aria-pressed'); setText(jb.querySelector('b'), 'Cup'); setText(jb.querySelector('small'), 'the draw'); jb.disabled = S.joining;
      } else if (team) {   // ONE TEAM: the second plate finds a team, or takes a visiting team home
        setText(jb.querySelector('b'), S.visit ? 'Home' : them ? 'Playing' : S.sets.find ? 'Looking…' : 'Find a team');
        setText(jb.querySelector('small'), S.visit ? 'your game' : them ? them.name : S.sets.find ? 'tap to stop' : S.kind === 'bubble' ? 'be listed' : 'in your game');
        jb.setAttribute('aria-pressed', String(!!S.sets.find && !S.visit && !them));
        jb.disabled = S.joining || !S.joined || (!S.visit && !!them);
      } else {
        jb.removeAttribute('aria-pressed');
        var J = S.kind !== 'drop' && cfg.join ? cfg.join : null;   // a game may say what its Join does from a game of its own (Migration: the whole group into the open world)
        setText(jb.querySelector('b'), S.kind === 'drop' ? 'Own game' : (J && J.label) || 'Join');
        setText(jb.querySelector('small'), S.kind === 'drop' ? 'friends only' : (J && J.small) || (cfg.world ? 'open game' : 'an open game'));
        jb.disabled = S.joining;
      }
      // the words, shown
      setText(q('[data-w=invite]'), S.kind === 'drop' ? 'Invite sends a link to this open game. Code: this is an open game, so there is none to give; a friend’s code takes you to their game.' : 'Invite sends this game’s link: whoever opens it comes straight here, online. Code shows the same game as a few words to copy or say, and takes a friend’s code to go to their game.');
      setText(q('[data-w=here]'), 'Everyone in this game now, by name. ● ready; ◌ still connecting. Your own name is yours to change'
        + (TEAMS ? (team ? '; so is your team’s name. A team come to play you stands as the other side.' : '; so is the name of your side, and a tap on the other side moves you into it.')
          : cfg.groups ? '; so is the name of your ' + THING + (canPick() ? ', and a tap on another ' + THING + ' moves you into it.' : '.') : '.') + ' How many play is whoever is here.');
      var shown = DEFS.filter(function (d) { return !d.hidden && visible(d, ps); });
      setText(q('[data-w=sets]'), shown.map(function (d) { var c = (d.choices.filter(function (x) { return x[0] === S.sets[d.id]; })[0] || [])[1]; return c + ': ' + (typeof d.note === 'function' ? d.note(S.sets[d.id]) : d.note || ''); }).join(' ') + (shown.length ? ' Tap to change it, for everyone here.' : ''));
      setText(q('[data-w=play]'), (st.play || PLAY) + ' starts the round on every phone here at once. '
        + (team ? (S.visit ? 'Home takes your whole team back to your own game.' : 'Find a team lists your team on the beach, by its name and your first names, for any team to see and come to play you; tap it again to stop.')
          : S.kind !== 'drop' && cfg.join && cfg.join.words ? cfg.join.words : 'Join leaves this game for an open one, with whoever drops in' + (S.kind === 'drop' ? '; Own game makes you a game of your own again.' : '.'))
        + (cfg.world ? ' World takes all of you into the shared world: one world for everyone who plays ' + TITLE + ' there, a tile for each group, growing as groups come (1×1, 2×1, 2×2, 3×2 …); you play your own tile and see the others on its map. Created by the first group in it, joined by the rest.' : ''));
      drawMore(ps);
      if (n !== S.lastCount) { S.lastCount = n; changed(); }
    }
    /* the team step drawn: the two plates, and in One team the teams looking for a game, each with Play them */
    function drawTeams(ps, gs, them) {
      var vsBox = q('.lb-vs'); if (vsBox) vsBox.hidden = !!S.match;
      if (S.match) { var tb = q('.lb-teams'); if (tb) { tb.hidden = true; tb.__sig = ''; } return; }
      var team = S.sets.vs === 'team', each = q('[data-a=vs-each]'), one = q('[data-a=vs-team]');
      each.setAttribute('aria-pressed', String(!team)); one.setAttribute('aria-pressed', String(team));
      each.disabled = one.disabled = !S.joined;
      var r = team ? rival(gs) : null;
      setText(one.querySelector('small'), !team ? 'all of you' : r ? 'v ' + r.name : (TEAMS.vsAlone || 'v the computer'));
      setText(q('[data-w=vs]'), 'Each other: everyone here is split into ' + TEAMS.sides + ' sides, seated in turn; tap a side to move into it (nobody else moves), and rename your own. One team: all of you are one team, playing ' + (TEAMS.alone || 'the computer') + ', or another team: Find a team lists you for other teams to see, and Play them, on a team that is looking, takes your whole team to play them.');
      var box = q('.lb-teams'), show = team && S.joined && !S.visit && !them && !!TEAMS.register;
      box.hidden = !show;
      if (!show) { box.__sig = ''; return; }
      var others = (S.reg.teams || []).filter(function (t) { return t.code !== S.code; });
      var looking = others.filter(function (t) { return t.state === 'looking'; }), playing = others.length - looking.length;
      var sig = JSON.stringify([looking.map(function (t) { return [t.code, t.team, t.names, t.players, t.echo]; }), playing, S.reg.read, S.reg.failed, !!S.sets.find]);
      if (box.__sig === sig) return; box.__sig = sig; box.innerHTML = '';
      if (!S.reg.read && !S.reg.failed) { box.innerHTML = '<p>Looking for teams…</p>'; return; }
      if (S.reg.failed && !looking.length) { box.innerHTML = '<p>The teams can’t be read just now: a game against the computer still plays.</p>'; return; }
      looking.slice(0, 3).forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-team'; b.setAttribute('data-a', 'challenge'); b.setAttribute('data-code', t.code);
        b.setAttribute('aria-label', 'Play ' + (t.team || 'them') + ': ' + (t.names || '') + ', your whole team goes to their game');
        b.innerHTML = '<i aria-hidden="true"></i><b></b><span></span><em>Play them ›</em>';
        b.querySelector('b').textContent = t.team || 'A team';
        b.querySelector('span').textContent = [t.names, t.echo].filter(Boolean).join(' · ');
        box.appendChild(b);
      });
      var more = looking.length > 3 ? looking.length - 3 : 0;
      var line = !looking.length ? (S.sets.find ? 'No other team is looking yet. You’re listed: the next team to look sees you.' : 'No team is looking for a game just now. Find a team lists yours.')
        : more ? 'and ' + more + ' more looking' : '';
      if (playing) line += (line ? ' · ' : '') + playing + (playing === 1 ? ' team playing now' : ' teams playing now');
      if (line) { var p = document.createElement('p'); p.textContent = line; box.appendChild(p); }
    }
    function teamByCode(c) { return (S.reg.teams || []).filter(function (t) { return t.code === c; })[0] || null; }
    function visible(d, ps) { try { return !d.show || d.show(settings(), ps); } catch (e) { return true; } }
    function choiceLabel(d) { var c = d.choices.filter(function (x) { return x[0] === S.sets[d.id]; })[0]; return c ? c[1] : String(S.sets[d.id]); }
    function cycle(d) { var i = d.choices.findIndex(function (x) { return x[0] === S.sets[d.id]; }); setSetting(d.id, d.choices[(i + 1) % d.choices.length][0]); }
    function drawSets(ps) {
      var box = q('.lb-sets'), shown = S.match ? [] : DEFS.filter(function (d) { return !d.hidden && visible(d, ps); });   // a cup's match plays the cup's own terms
      var sig = shown.map(function (d) { return d.id + '=' + S.sets[d.id]; }).join('&');
      if (box.__sig === sig) return; box.__sig = sig; box.innerHTML = '';
      box.hidden = !shown.length;
      shown.forEach(function (d) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-set';
        b.setAttribute('aria-label', (d.label ? d.label + ': ' : '') + choiceLabel(d) + ', tap to change');
        b.innerHTML = '<span>' + esc(choiceLabel(d)) + '</span><i aria-hidden="true">⟳</i>';
        b.addEventListener('click', function () { cycle(d); });
        box.appendChild(b);
      });
    }
    function drawMore(ps) {
      var box = q('.lb-more'); box.hidden = !S.more; q('[data-a=more]').setAttribute('aria-expanded', String(S.more));
      setText(q('[data-a=more]'), S.more ? 'more ▴' : 'more ▾');
      if (!S.more) { box.__sig = ''; return; }
      var hid = DEFS.filter(function (d) { return d.hidden && visible(d, ps); });
      var sig = hid.map(function (d) { return d.id + '=' + S.sets[d.id]; }).join('&') + '|' + S.words;
      if (box.__sig === sig) return; box.__sig = sig; box.innerHTML = '';
      hid.forEach(function (d) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-set';
        b.innerHTML = '<span>' + esc(d.label || d.id) + (d.note ? '<small>' + esc(typeof d.note === 'function' ? d.note(S.sets[d.id]) : d.note) + '</small>' : '') + '</span><span>' + esc(choiceLabel(d)) + ' <i aria-hidden="true">⟳</i></span>';
        b.addEventListener('click', function () { cycle(d); });
        box.appendChild(b);
      });
      var w = document.createElement('button'); w.type = 'button'; w.className = 'lb-set'; w.setAttribute('aria-pressed', String(S.words));
      w.innerHTML = '<span>' + (S.words ? 'Hide the words' : 'Show the words') + '</span>';
      w.addEventListener('click', function () { S.words = !S.words; store(K + 'words', S.words ? '1' : '0'); el.classList.toggle('lb-words', S.words); draw(); });
      box.appendChild(w);
      var l = document.createElement('button'); l.type = 'button'; l.className = 'lb-set';
      l.innerHTML = '<span>Leave this game</span><span aria-hidden="true">×</span>';
      l.addEventListener('click', leave);
      box.appendChild(l);
    }
    function drawGroups(ps) {
      var box = q('.lb-groups'), gs = groups(ps), me = S.me;
      var sig = JSON.stringify([gs, ps.map(function (p) { return [p.id, p.name, p.ready]; }), S.joined, me, canPick()]);
      if (box.__sig === sig) return; box.__sig = sig; box.innerHTML = '';
      if (!S.joined) return;
      var byId = {}; ps.forEach(function (p) { byId[p.id] = p; });
      function who(ids, wrap) {
        ids.slice().sort(function (a, b) { return (b === me) - (a === me); }).forEach(function (id) {
          var p = byId[id]; if (!p) return;
          var s = document.createElement('span'); s.className = 'lb-p' + (p.ready ? '' : ' lb-wait') + (p.me ? ' lb-self' : '');
          if (p.me && !S.match) {
            var inp = document.createElement('input'); inp.className = 'lb-me'; inp.value = S.name; inp.maxLength = 24; inp.setAttribute('aria-label', 'Your name'); inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('enterkeyhint', 'done');
            inp.addEventListener('click', function (e) { e.stopPropagation(); });
            inp.addEventListener('change', function () { rename(inp.value); });
            inp.addEventListener('blur', function () { rename(inp.value); });
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
            s.appendChild(inp);
            var pen = document.createElement('i'); pen.className = 'lb-pen'; pen.setAttribute('aria-hidden', 'true'); pen.textContent = '✎'; s.appendChild(pen);
            var y = document.createElement('small'); y.textContent = 'you'; y.style.color = 'var(--lb-mute)'; s.appendChild(y);
          } else s.textContent = p.name + (p.ready ? '' : ' · connecting');
          wrap.appendChild(s);
        });
      }
      if (!gs) {
        var g = document.createElement('div'); g.className = 'lb-who'; who(ps.map(function (p) { return p.id; }), g); box.appendChild(g); return;
      }
      gs.forEach(function (gr) {
        var mine = gr.ids.indexOf(me) >= 0;
        /* a group that holds one player and is held (gr.full: Delve's hero, lane delve.1) is no place to move to, so it is no button */
        var row = document.createElement(canPick() && !mine && !gr.full ? 'button' : 'div'); if (row.tagName === 'BUTTON') { row.type = 'button'; row.setAttribute('aria-label', 'Move to ' + gr.name); }
        row.className = 'lb-g' + (mine ? ' lb-mine' : '') + ((TEAMS && gr.side == null) || gr.watch ? ' lb-gwait' : ''); row.style.setProperty('--c', gr.color || (TEAMS ? 'var(--lb-mute)' : 'var(--lb-accent)'));
        row.innerHTML = '<i aria-hidden="true"></i>';
        var nm;
        if (mine && !S.match && (TEAMS ? !gr.from : cfg.nameGroups)) {
          nm = document.createElement('input'); nm.className = 'lb-gname'; nm.value = gr.name; nm.maxLength = 24; nm.setAttribute('aria-label', 'The name of your ' + THING); nm.autocomplete = 'off'; nm.spellcheck = false;
          nm.addEventListener('change', function () { nameGroup(gr.key, nm.value); });
          nm.addEventListener('blur', function () { nameGroup(gr.key, nm.value); });
          nm.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); nm.blur(); } });
        } else { nm = document.createElement('span'); nm.className = 'lb-gname'; nm.textContent = gr.name; }
        if (nm.tagName === 'INPUT') { var gw = document.createElement('span'); gw.className = 'lb-gwrap'; gw.appendChild(nm); var gp = document.createElement('i'); gp.className = 'lb-pen'; gp.setAttribute('aria-hidden', 'true'); gp.textContent = '✎'; gw.appendChild(gp); row.appendChild(gw); }
        else row.appendChild(nm);
        var w = document.createElement('div'); w.className = 'lb-who';
        if (gr.ids.length) who(gr.ids, w); else { var e = document.createElement('span'); e.className = 'lb-tap'; e.textContent = canPick() ? 'nobody yet · tap to move here' : TEAMS && gr.home ? 'nobody of this game’s own here now' : 'nobody yet'; w.appendChild(e); }
        if (TEAMS && gr.side == null && gr.from) { var wt = document.createElement('span'); wt.className = 'lb-tap'; wt.textContent = 'came second: another team is playing here'; w.appendChild(wt); }
        row.appendChild(w);
        if (row.tagName === 'BUTTON') row.addEventListener('click', function () { S.pick = gr.key; hello(); draw(); changed(); });
        box.appendChild(row);
      });
    }
    function rename(v) {
      var n = nameOk(v);
      if (!n || n === S.name) { if (!n) draw(); return; }
      S.name = n; store(K + 'name', n); hello(); changed();
      q('.lb-groups').__sig = ''; setTimeout(draw, 0);
    }
    function nameGroup(key, v) {
      var n = groupNameOk(v), cur = (S.sets.names || {})[key] || '';
      if (n === cur) return;
      S.sets.names = Object.assign({}, S.sets.names); if (n) S.sets.names[key] = n; else delete S.sets.names[key];
      S.v = Math.max(S.v, 0) + 1; hello(); changed();
      q('.lb-groups').__sig = ''; setTimeout(draw, 0);
    }

    /* ---------- the front screen: the first phase's one button ---------- */
    var front = null;
    function mountFront() {
      var into = cfg.front && cfg.front.into; if (!into) return;
      front = document.createElement('div'); front.className = 'lb-front';
      var ft = Object.assign({}, cfg.theme || {}, cfg.front.theme || {});
      Object.keys(ft).forEach(function (k) { front.style.setProperty(k, ft[k]); });
      front.innerHTML = '<ol class="lb-steps" aria-label="' + (ORDER.length === 4 ? 'Four' : 'Three') + ' steps to play with friends">' + ORDER.map(function (s) { return '<li>' + STEP_WORDS[s] + '</li>'; }).join('') + '</ol>'
        + '<button type="button" class="lb-plate lb-main" data-a="online"><b>' + esc(cfg.front.label || 'Play online') + '</b><small>' + esc(cfg.front.small || 'with friends, each on your own phone') + '</small></button>'
        + '<div class="lb-row lb-extras"></div>';
      into.insertBefore(front, into.firstChild);
      front.querySelector('[data-a=online]').addEventListener('click', function () { online(); });
      var ex = front.querySelector('.lb-extras');
      (cfg.front.extras || []).forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-plate';
        b.innerHTML = '<b>' + esc(x.label) + '</b>' + (x.small ? '<small>' + esc(x.small) + '</small>' : '');
        b.addEventListener('click', function () { x.act(b); drawFront(); });
        b.__x = x; ex.appendChild(b);
      });
      ex.hidden = !ex.children.length;
      drawFront();
    }
    function drawFront() {
      if (!front) return;
      steps(front.querySelector('.lb-steps'), 'online');
      Array.prototype.forEach.call(front.querySelectorAll('.lb-extras .lb-plate'), function (b) { if (b.__x && b.__x.pressed) b.setAttribute('aria-pressed', String(!!b.__x.pressed())); });
      if (S.failed && S.phase === 'front') setText(front.querySelector('[data-a=online] small'), 'can’t go online just now: try again');
    }

    /* ---------- the acts ---------- */
    function copy(text, said) {
      var done = function () { float(said); };
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(done, function () { S.codeOpen = true; draw(); float('Copy the link from here: ' + text, 7000); });
      S.codeOpen = true; draw(); float('Copy the link from here: ' + text, 7000);
      return Promise.resolve();
    }
    function invite() {
      var url = linkNow(); if (!url) return;
      var text = cfg.inviteText || ('Play ' + TITLE + ' with me');
      if (navigator.share) {
        navigator.share({ title: TITLE, text: text, url: url }).then(function () { float('Sent. Whoever opens it comes straight here.'); }, function (e) { if (e && e.name === 'AbortError') return; copy(url, 'Link copied: send it to a friend, and they come straight here.'); });
        return;
      }
      copy(url, 'Link copied: send it to a friend, and they come straight here.');
    }
    function goCode() {
      var inp = q('[data-in=code]'), c = codeOf(inp.value);
      if (!c) { float('A code is a few words joined by dashes, like ' + makeCode()); return; }
      if (c === S.code && S.kind === 'bubble') { float('That’s this game'); return; }
      inp.value = ''; S.codeOpen = false;
      /* in One team a code takes the whole team there, as the side against that game's own; home again, it is just home */
      if (TEAMS && S.joined && S.sets.vs === 'team') { if (S.visit && c === S.visit.h) { goHome(true); return; } challenge({ code: c, team: '' }); return; }
      online(c);
    }
    el.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-a]') : null; if (!t || !el.contains(t)) return;
      var a = t.getAttribute('data-a');
      if (a === 'leave') leave();
      else if (a === 'more') { S.more = !S.more; draw(); }
      else if (a === 'invite') invite();
      else if (a === 'code') { S.codeOpen = !S.codeOpen; draw(); }
      else if (a === 'copy') copy(linkNow(), 'Link copied');
      else if (a === 'go') goCode();
      else if (a === 'play') play();
      else if (a === 'join') {
        if (S.match) { var back = S.match.back; leave(); if (back) back(); }
        else if (TEAMS && S.sets.vs === 'team') { if (S.visit) goHome(true); else findTeam(); }
        else if (S.kind === 'drop') online(); else if (cfg.join && typeof cfg.join.act === 'function') cfg.join.act(); else dropIn();
      }
      else if (a === 'world') { if (inWorld()) { setSetting('place', 'own'); readWorld(true); tend(); } else openGate('world', function () { setSetting('place', 'world'); readWorld(true); tend(); }); }
      else if (a === 'tk-take') takeTicket();
      else if (a === 'tk-no') noTicket();
      else if (a === 'vs-each') choose('each');
      else if (a === 'vs-team') choose('team');
      else if (a === 'challenge') { var t2 = teamByCode(t.getAttribute('data-code')); if (t2) openGate('them', function () { challenge(t2); }); }
    });
    q('[data-in=code]').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); goCode(); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
    setInterval(function () {
      if (S.phase === 'invite' && !el.classList.contains('lb-off')) draw();
      if (cfg.world && S.joined) { tend(); if (S.phase === 'invite') readWorld(); }
      if (TEAMS && S.joined && !S.match) { tendTeams(); if (S.phase === 'invite' && S.sets.vs === 'team' && !S.visit && !el.classList.contains('lb-off')) readTeams(); }
      if (S.match) tendMatch();
    }, 1000);

    mountFront();
    var lobby = {
      online: online, dropIn: dropIn, leave: leave, show: show, hide: hide, play: play, float: float, rename: rename,
      phase: function (p) { if (p === 'invite') el.__hidden = false; return phase(p); },
      players: players, settings: settings, groups: groups, nameOf: nameOf, drawFront: drawFront, draw: draw,
      name: function () { return S.name; }, me: function () { return S.me; }, joined: function () { return S.joined; },
      kind: function () { return S.kind; }, code: function () { return S.code; }, link: linkNow, world: worldNow, readWorld: readWorld,
      /* the team step: say this phone again (its own word changed), the choice, the team acts, and who stands where */
      tell: function () { hello(); draw(); }, choose: choose, findTeam: findTeam, challenge: challenge, home: function () { return goHome(true); },
      visiting: function () { return S.visit ? { n: S.visit.n, h: S.visit.h } : null; }, teamName: ourName, readTeams: readTeams,
      /* a cup's match (games/cup.js): set it before online(code, { keepMatch: true }); the game reports its end */
      cupMatch: cupMatch, match: function () { return S.match; }, matchMine: matchMine, matchResult: matchResult, matchDrawn: matchDrawn, raceOrder: raceOrder,
      /* the ticket for open play: what this phone holds, and the gate itself, for a game's own open door */
      ticket: function () { return { held: S.tk.held, until: S.tk.until, name: S.tk.name, asking: !!S.ask }; }, gate: openGate,
      state: S
    };
    /* A LINK LANDS IN THE GAME: ?with=<code> goes online into that game at once, ?join=1 into an open one */
    if (cfg.auto !== false) {
      var w = codeOf(QS.get('with'));
      if (w) setTimeout(function () { online(w); }, 0);
      else if (QS.get('join') === '1') setTimeout(function () { var p = +(store(K + 'passed') || 0); store(K + 'passed', null); if (Date.now() - p < 60000) dropInNow(); else dropIn(); }, 0);
    }
    return lobby;
  }

  window.GameLobby = { make: make, code: makeCode, name: makeName };
})();
