/* alive.js — whether a recording somebody left is still there, and still the one they left (1 Jan 2027, lane listening.1, at
 * David's question: 'will they show if the attached things are alive/dead, or will this need to be done by some kind of beach
 * crab? Checks is something's have changed?'; function:voice-note 3).
 *
 * The beach holds a line for a voice note or a first look, and whoever made it keeps the recording. So a line can outlive its
 * recording, and a page that shows one asks here, as somebody looks:
 *
 *   alive.ask(link, fresh)      → { state, size, type, play }: 'here', 'closed', 'gone' or 'unknown', as /api/alive answers.
 *                                 fresh: asked again now, past the five minutes one answer serves everybody
 *   alive.print(line)           → { hex, size, type }, from the line beside the link: 'sha256:<hex> · <bytes> bytes · <type>'
 *   alive.says(answer, print)   → the same four, or 'changed' where its keeper gives a size that isn't the line's
 *   alive.words(says, thing)    → that in plain words, '' where there is nothing to tell. thing: 'sound' (so said), 'recording'
 *   alive.get(answer, print)    → { blob, same }: the recording, straight from its keeper to this device, and whether it is the
 *                                 very one that was left, its fingerprint taken here: true, false, or null where none stands
 *   alive.frame(link, seconds)  → the address of its keeper's own player, for a frame: Google Drive's, YouTube's; '' for others
 *
 * Nothing is asked until a page asks, and nothing passes through this site: /api/alive reads headers, and the sound goes from
 * its maker's own Drive to the listener. */
(function () {
  'use strict';
  if (window.alive) return;
  var HERE = /(^|\.)happyseaurchin\.com$|^localhost$|^127\.|\.vercel\.app$/.test(location.hostname) ? '' : 'https://happyseaurchin.com';
  var FIVE = 5 * 60000, asked = {};
  function ask(link, fresh) {
    var u = String(link || '').trim(), was = asked[u];
    if (!fresh && was && Date.now() - was.at < FIVE) return was.p;
    var p = fetch(HERE + '/api/alive?u=' + encodeURIComponent(u) + (fresh ? '&t=' + Date.now() : ''), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d && d.state ? d : { state: 'unknown' }; }, function () { delete asked[u]; return { state: 'unknown' }; });
    asked[u] = { at: Date.now(), p: p };
    return p;
  }
  function print(line) {
    var s = String(line || ''), h = /^sha256:([0-9a-f]{64})/i.exec(s), n = /(\d+) bytes/.exec(s), t = /·\s*([a-z]+\/[\w.+-]+)\s*$/i.exec(s);
    return { hex: h ? h[1].toLowerCase() : '', size: n ? +n[1] : 0, type: t ? t[1] : '' };
  }
  function says(a, p) {
    if (!a || !a.state) return 'unknown';
    return a.state === 'here' && p && p.size && a.size && a.size !== p.size ? 'changed' : a.state;
  }
  function words(w, thing) {
    thing = thing || 'sound';
    return w === 'gone' ? 'its ' + thing + ' has gone' : w === 'closed' ? 'its ' + thing + ' isn’t shared any more' : w === 'changed' ? 'its ' + thing + ' has been changed since it was left' : '';
  }
  function hexOf(blob) {
    if (!(window.crypto && crypto.subtle)) return Promise.resolve('');
    return blob.arrayBuffer().then(function (b) { return crypto.subtle.digest('SHA-256', b); })
      .then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }, function () { return ''; });
  }
  function get(a, p) {
    if (!a || !a.play) return Promise.reject(new Error('its keeper lets no page play it'));
    return fetch(a.play, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) {
      if (!r.ok) throw new Error('its keeper answered ' + r.status);
      return r.blob();
    }).then(function (b) {
      var blob = new Blob([b], { type: (p && p.type) || a.type || b.type });
      return p && p.hex ? hexOf(b).then(function (h) { return { blob: blob, same: h ? h === p.hex : null }; }) : { blob: blob, same: null };
    });
  }
  function frame(link, t) {
    try {
      var x = new URL(link), id = '';
      if (!/^https?:$/.test(x.protocol)) return '';
      if (/(^|\.)drive\.google\.com$/.test(x.hostname)) { id = (/\/file\/d\/([^/]+)/.exec(x.pathname) || [])[1] || x.searchParams.get('id') || ''; return id ? 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview' : ''; }
      if (/(^|\.)youtube\.com$/.test(x.hostname)) id = x.searchParams.get('v') || (/^\/(?:shorts|embed|live)\/([^/?]+)/.exec(x.pathname) || [])[1] || '';
      else if (x.hostname === 'youtu.be') id = x.pathname.slice(1).split('/')[0];
      return id ? 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + (t ? '?start=' + t : '') : '';
    } catch (e) { return ''; }
  }
  window.alive = { ask: ask, print: print, says: says, words: words, get: get, frame: frame };
})();
