/* games/pack.js — for a game that keeps more than a little (24 Dec 2026, by keel, lane discovery.1). A hosted game's own storage is
 * kept for it by the frame page (games/frame.js): 20,000 characters a value and 200,000 a game at most, and what is longer is
 * let go without a word. A walk in Discovery is a whole valley, a hundred thousand characters and more, so it was never kept.
 *
 * This stands between the game and the storage games/bridge.js gives it. A value past LONG is packed (LZ-string, MIT,
 * /vendor/lz-string.1.5.0.min.js, loaded before this) and laid in parts beside its name, <key>~a0, <key>~a1 …; its name then
 * holds '~packed a 3', which side and how many. The next one goes to the other side and the name is changed last, so a page
 * closed half way through still has the whole of the one before. The game reads and writes as it always did.
 *
 * It also hears the frame page say it is about to go elsewhere (games/versions.js, a tap on another version), and tells the
 * game as a browser tells a page that is closing, so where the player had got to is kept first.
 *
 * Its note: docs/pages/games-pack-js.md. */
(function () {
  'use strict';
  var under, LZ = window.LZString, LONG = 12000, PART = 18000, SHARE = 95000, HEAD = /^~packed ([ab]) (\d+)$/;
  try { under = window.localStorage; under.getItem('-'); } catch (e) { return; }
  window.addEventListener('message', function (e) {
    var m = e.data; if (e.source !== window.parent || window.parent === window || !m || m.bridge !== 'games' || m.op !== 'leave') return;
    window.dispatchEvent(new Event('pagehide'));
  });
  if (!LZ) return;
  var side = function (k) { return HEAD.exec(under.getItem(k) || ''); };
  function drop(k, s) { for (var i = 0; under.getItem(k + '~' + s + i) !== null; i++) under.removeItem(k + '~' + s + i); }
  var mine = {
    getItem: function (k) {
      k = String(k); var h = side(k), t = ''; if (!h) return under.getItem(k);
      for (var i = 0; i < +h[2]; i++) { var p = under.getItem(k + '~' + h[1] + i); if (p === null) return null; t += p; }
      return LZ.decompressFromUTF16(t);
    },
    setItem: function (k, v) {
      k = String(k); v = String(v); var h = side(k), s = h && h[1] === 'a' ? 'b' : 'a';
      if (v.length <= LONG) { under.setItem(k, v); if (h) drop(k, h[1]); return; }
      var t = LZ.compressToUTF16(v), n = Math.ceil(t.length / PART);
      if (t.length > SHARE) throw new Error('more than this page can keep: ' + t.length);   // as a browser refuses what is over its share
      drop(k, s); for (var i = 0; i < n; i++) under.setItem(k + '~' + s + i, t.slice(i * PART, (i + 1) * PART));
      under.setItem(k, '~packed ' + s + ' ' + n); if (h) drop(k, h[1]);
    },
    removeItem: function (k) { k = String(k); var h = side(k); under.removeItem(k); if (h) drop(k, h[1]); },
    clear: function () { under.clear(); },
    key: function (i) { for (var j = 0, n = 0; j < under.length; j++) { var k = under.key(j); if (/~[ab]\d+$/.test(k)) continue; if (n++ === i) return k; } return null; },
    get length() { var n = 0; for (var j = 0; j < under.length; j++) if (!/~[ab]\d+$/.test(under.key(j))) n++; return n; }
  };
  try { Object.defineProperty(window, 'localStorage', { configurable: true, enumerable: true, get: function () { return mine; } }); } catch (e) {}
})();
