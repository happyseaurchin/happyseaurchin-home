/* /shelf.js — the one list of games live on the beach, read by every page that shows games (spine:plug-and-list 1.1111,
 * David's GO at 1.11118; ways:game-plug 4.5; lane plug-and-list.2, 21 Dec 2026), in place of games/list.json, the lines
 * in each maker's own games:<handle> and a page's hand-made tabs.
 *
 * The block `shelf` on the beach holds a row a game, in the order they went live: its line '<game> — what it is · where
 * it plays' (the line a maker's own list keeps, ways:game-plug 1.46) and beneath it, a line each, 'title: …', 'by: …' (the
 * makers its own law names), 'made for: <challenge>' where its law names one, 'version: …' (here, this site's
 * repository; beach, its page kept at files:<game> and served at one sha256; own, its maker's own page), 'state: live
 * since <day>' and 'family: …'. The plug's checker writes it under its own key; a game taken down leaves it. Nothing here
 * writes, and a page that cannot read the shelf keeps what it drew first.
 *
 *   <script src="/shelf.js"></script>
 *   beachShelf()             a Promise of the rows, one read a page however often it is asked:
 *                            [{ game, title, what, page, by: [handle …], madeFor, version, files, sha256, since, law, room, thread }]
 *   beachShelf.rows(block)   the same rows from a block already in hand (a page's own snapshot)                      */
(function () {
  'use strict';
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
  var LINE = /^([a-z0-9][a-z0-9-]{0,63}) — ([\s\S]*?) · (https?:\/\/\S+)\s*$/;
  function text(n) { return typeof n === 'string' ? n : n && typeof n === 'object' && typeof n._ === 'string' ? n._ : ''; }
  function first(re, s) { var m = re.exec(s || ''); return m ? (m[1] != null ? m[1] : m[0]) : ''; }
  function rows(block) {
    var out = [], seen = {};
    (function walk(n) {
      if (!n || typeof n !== 'object') return;
      var m = LINE.exec(text(n).trim());
      if (m) {
        if (seen[m[1]]) return;
        seen[m[1]] = 1;
        var f = {};
        for (var i = 1; i <= 9; i++) {
          var l = /^\s*([a-z][a-z ]*?)\s*:\s*([\s\S]+)$/i.exec(text(n[String(i)]));
          if (l && !(l[1].toLowerCase() in f)) f[l[1].toLowerCase()] = l[2].trim();
        }
        var v = f.version || '', fam = f.family || '';
        out.push({
          game: m[1], what: m[2], page: m[3], title: f.title || m[1],
          by: (f.by || '').split(/\s*,\s*/).filter(Boolean),
          madeFor: first(/^([a-z0-9][a-z0-9-]*)/i, f['made for']).toLowerCase(),
          version: first(/^(here|beach|own)\b/i, v).toLowerCase(),
          files: first(/\b(files:[a-z0-9][a-z0-9:-]*)/i, v), sha256: first(/\bsha256\s+([0-9a-f]{64})\b/i, v),
          since: first(/\b(\d{4}-\d\d-\d\d)\b/, f.state),
          law: first(/\b((?:function|game):[a-z0-9-]+)/, fam), room: first(/\b(pool:[a-z0-9-]+)/, fam), thread: first(/\b(spine:[a-z0-9-]+-plug)\b/, fam)
        });
        return;
      }
      if (n._ && typeof n._ === 'object') walk(n._);   // a list nested past nine keeps its earlier rows beneath its underscore
      for (var k = 1; k <= 9; k++) walk(n[String(k)]);
    })(block);
    return out;
  }
  var once = null;
  function beachShelf() {
    if (!once) once = fetch(BEACH + '?block=shelf', { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('the shelf answered ' + r.status); return r.json(); })
      .then(rows, function (e) { once = null; throw e; });
    return once;
  }
  beachShelf.rows = rows;
  window.beachShelf = beachShelf;
})();
