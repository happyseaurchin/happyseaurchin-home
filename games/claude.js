/* games/claude.js — claude.ai's own door, for a page made there and played here (24 Dec 2026, by keel, lane discovery.1). A page
 * made as a Claude artifact asks its viewer's Claude with claude.use('sample'). On this site there is no such viewer, and a
 * hosted game may reach nothing but the beach and this site (vercel.json, never widened). This stands in, inside the game:
 * the question is handed to the frame page around it (games/mind.js), which asks with the player's own key, kept there and
 * never handed in, and hands back what was said as it is written. The page notices nothing.
 *
 *   claude.use('sample')          the asker, where the player has brought a key for this game; null where they have not
 *   claude.use(anything else)     null, as claude.ai answers for what a page may not have
 *   claude.bring()                opens the place on the frame page where a key is brought (nothing on claude.ai: this alone
 *                                 is this site's, and a page that means to run in both asks whether it is there)
 *
 * A page that finds a real window.claude, or stands in no frame of this site's, is left as it is.
 * Its note: docs/pages/games-claude-js.md. */
(function () {
  'use strict';
  if (window.claude || window.parent === window) return;
  var GAME = (/^\/games\/([a-z0-9][a-z0-9-]{0,63})\//.exec(location.pathname) || [])[1], waiting = {}, last = 0, to = '*';
  if (!GAME) return;
  try { to = new URL(location.href).origin; } catch (e) {}
  function tell(o) { o.bridge = 'games'; o.game = GAME; o.op = 'mind'; try { window.parent.postMessage(o, to); } catch (e) {} }
  window.addEventListener('message', function (e) {
    var m = e.data; if (e.source !== window.parent || !m || m.bridge !== 'games' || m.game !== GAME) return;
    var w = waiting[m.id]; if (!w) return;
    if (m.op === 'minding' && w.each) { var t = String(m.text || ''), had = w.had; w.had = t.length; w.each({ text: t, delta: t.slice(had) }); }
    if (m.op === 'minded') { delete waiting[m.id]; if (m.error) { var x = new Error(m.error); x.code = m.code || ''; w.no(x); } else w.ok(m.value); }
  });
  function ask(act, o, each) { return new Promise(function (ok, no) { var id = ++last; waiting[id] = { ok: ok, no: no, each: each, had: 0 }; o.act = act; o.id = id; tell(o); }); }
  function sample(prompt, o) {
    o = o || {}; var said = ask('ask', { prompt: String(prompt), tier: String(o.modelTier || 'default'), stream: !!o.onText }, o.onText).then(function (t) { return { text: String(t) }; });
    if (!o.signal) return said;
    return Promise.race([said, new Promise(function (ok, no) { o.signal.addEventListener('abort', function () { no(new Error('left')); }); })]);
  }
  /* the frame page's side may still be on its way: asked again until it answers, for six seconds */
  function here() {
    return new Promise(function (ok) {
      var done = false, end = function (v) { if (!done) { done = true; ok(v); } };
      [0, 300, 900, 2000, 4000].forEach(function (ms) { setTimeout(function () { if (!done) ask('is', {}).then(end, function () { end(null); }); }, ms); });
      setTimeout(function () { end(null); }, 6000);
    });
  }
  window.claude = {
    use: function (what) { return what === 'sample' ? here().then(function (v) { return v && v.on ? sample : null; }) : Promise.resolve(null); },
    bring: function () { ask('bring', {}); }
  };
})();
