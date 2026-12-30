#!/usr/bin/env node
// build-doc-copies.js — render the site's public read-only copies of David's Claude Docs, kept at /read with
// the other pieces to read and linked from the animations they go with. A Claude Doc opens only to people
// signed in to Claude whom it is shared with, so the site carries a copy anyone can read:
//
//   node scripts/build-doc-copies.js
//
// Each .md is its doc's own Markdown export, unedited. To refresh one, export the doc's tab again (Docs
// connector: create a blob {from: the tab's file, format: markdown}, then read that asset to disk), replace
// the .md, set its copied date below, and rerun. The doc is canonical; never hand-edit an .html.
//
// The export leaves a placeholder line where the doc embeds a chart or a diagram. A diagram whose embed is a
// static SVG (the embed node's code returns one) is kept beside the .md as read/<slug>.<name>.svg, rendered once
// from that code, and inlined here by its caption, coloured by the page's own palette through the doc's
// --cds-* names. Any other embed gets a line saying what the doc draws there.
//
// Handles exactly the constructs the exports use: # to #### headings, the byline (an author before its date or not), paragraphs, "- ", "* "
// and "1. " lists, nested by indent, "- [ ]" tasks, pipe tables, > quotes, ``` fences, `code`, **bold**, *em*, [text](url) and [text](<url>),
// [^1] footnotes, backslash and &#91; escapes, a backslash at a line's end for a break, and the embed placeholders.
//
// THE LONG READS (29 Dec 2026) are the docs behind the proposals, a row each in scripts/long-reads.js, which says what they are and how
// to add one. Their .md is an edition: the doc's words, made for anybody to read, so never export over one without reading it through
// again. In them a drawing is '*Diagram: title (caption)*' or '*Chart: …*' with the drawing's own words under it; the page shows the
// picture, read/img/<slug>-<n>.png in order, with those words as its alt text, and the .md keeps the words for a reader with no eyes. A
// ```latex fence is set from read/maths.json, its MathML made once with KaTeX (scripts/set-maths.js), so this script needs nothing
// installed. The run also writes read/for.json, which proposal gives a proposal's long read, and the cards on read/index.html.

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const { FAMILIES, LOOKS, LONG, EARLIER } = require('./long-reads');
const MATHS = JSON.parse(fs.readFileSync(path.join(root, 'read', 'maths.json'), 'utf8'));

const DOCS = [
  {
    slug: 'the-package-and-the-machine',
    title: 'The Package and the Machine',
    doc: 'https://claude.ai/artifact/VQGG6rLZX7Vrn9FJu5oLAL',
    copied: '14 October 2026',
    living: 'The living doc, where it is revised and commented on, opens to anyone signed in to Claude',
    description: 'Every technology that outgrew the people who already trusted each other got, or waited for, an economic package, and the AI era does not have one yet: eleven packages from the ledger to the pitch, and a proposal for the gap.',
    embed: (caption) => '<p class="note">The doc draws the waits as a chart here (' + inline(caption) + '). The same waits are drawn in ' +
      '<a href="/animations/front-wheel-drive">Front-wheel drive</a> and tested across thirty-one technologies in ' +
      '<a href="/animations/tech-finance-evolution">Tech-finance evolution</a>.</p>',
    home: '<a href="/read">Everything to read</a> · <a href="/animations/front-wheel-drive">Front-wheel drive, the pitch</a> · ' +
      '<a href="/animations/tech-finance-evolution">Tech-finance evolution, the evidence</a>',
    // Front-wheel drive's palette and type, the pitch this doc argues
    fonts: 'family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400',
    light: '--page:#F3EEE3;--ink:#1B2521;--ink-soft:#56615C;--rule:#D9D0BE;--link:#7A5A1E;--accent:#9A7432;--card:#FBF8F1;' +
      '--display:"Bodoni Moda","Didot",Georgia,serif;--body:"Newsreader","Iowan Old Style",Georgia,serif;--size:19px',
    dark: '--page:#090E0D;--ink:#E9E2D2;--ink-soft:#A49D8A;--rule:#26302D;--link:#E2C27E;--accent:#D2AE66;--card:#0E1513',
  },
  {
    slug: 'ai-in-the-room',
    title: 'AI in the Room',
    doc: 'https://claude.ai/artifact/JeX4iUC98ePnqpKYLP8FfK',
    copied: '15 October 2026',
    living: 'The living doc, where it is revised, is kept in Claude for those it is shared with',
    description: 'A few labs hold the core of AI and everyone else works downstream. The alternative gives each person a persistent AI shell on a shared surface, where people leave traces instead of sending messages, and AI reflects the group back to itself: MAGI rather than Machus.',
    figures: {
      'four loci of agency · two held by the labs, two by people': 'loci',
      'direct messages beside stigmergy · the same four people': 'stigmergy',
    },
    home: '<a href="/read">Everything to read</a> · <a href="/animations/reflexive-cba">Reflexive CBA, the room’s app</a> · ' +
      '<a href="/read/the-two-turns">The Two Turns</a>',
    // The Two Turns' palette and type, the family Reflexive CBA links it from
    fonts: 'family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600',
    light: '--page:#F3F6F5;--ink:#16212B;--ink-soft:#4E5B66;--rule:#B4C0C5;--link:#176A5C;--accent:#C27D0E;--card:#E7EDEB;' +
      '--display:"Newsreader",Georgia,serif;--body:"Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",sans-serif;--size:18px;' +
      '--cds-text-primary:var(--ink);--cds-text-secondary:var(--ink-soft);--cds-chart-axis:#7F8D95;--cds-chart-grid:var(--rule);' +
      '--cds-chart-categorical-1:#1E7D6C;--cds-chart-reference-tint:var(--card)',
    dark: '--page:#0D1316;--ink:#E3EAEC;--ink-soft:#9EAEB6;--rule:#36464E;--link:#6FD3BC;--accent:#E6A63C;--card:#16201F;' +
      '--cds-chart-axis:#6B7C85;--cds-chart-categorical-1:#4FC3A9',
  },
  {
    slug: 'the-bond-table',
    for: ['two-spines'],
    title: 'The bond table, and two spines for one niche',
    doc: 'https://claude.ai/artifact/CsKKvPufjbsvs17H2WsYaD',
    copied: '26 October 2026',
    living: 'The living doc, where it is revised, is kept in Claude for those it is shared with',
    description: 'How blocks attach, in six bonds and two ways of gathering that are not bonds, each named by what joins it, what breaks it and whose write can; why a reader\u2019s zero can never re-address a block; and how two minds or two people with different spines for one niche can bond instead of merging or splitting.',
    embed: (caption) => '<p class="note">The doc draws today\u2019s fit here (' + inline(caption) + '). The same fit is sewn, a stitch at a time, on ' +
      '<a href="/two-spines">Two spines, one niche</a>.</p>',
    home: '<a href="/read">Everything to read</a> \u00b7 <a href="/two-spines">Two spines, one niche, the proposal</a> \u00b7 ' +
      '<a href="/time-nesting">Time Nesting, where it grew</a>',
    // Two spines, one niche's boro: indigo cloth, beni red and kihada gold
    fonts: 'family=IBM+Plex+Mono:wght@400;500&family=Shippori+Mincho+B1:wght@700;800&family=Zen+Kaku+Gothic+New:wght@400;700',
    light: '--page:#EEF2F8;--ink:#0F1A33;--ink-soft:#4A5877;--rule:#C4CFE2;--link:#B3322B;--accent:#8C6A0E;--card:#F8FAFD;' +
      '--display:"Shippori Mincho B1",Georgia,serif;--body:"Zen Kaku Gothic New",system-ui,-apple-system,"Segoe UI",sans-serif;--size:18px',
    dark: '--page:#070C1C;--ink:#E8EDF8;--ink-soft:#9EADD0;--rule:#1E2B55;--link:#F0716A;--accent:#E9C46A;--card:#0C1430',
  },
  {
    slug: 'coloured-stigmergy',
    for: ['coloured-stigmergy'],
    title: 'Coloured stigmergy — sealing on the beach',
    doc: 'https://claude.ai/artifact/S4FFrAen89bpekwtMd7bfg',
    copied: '26 October 2026',
    living: 'The living doc, where it is revised and where weft\u2019s evaluation is to be written, is kept in Claude for those it is shared with',
    description: 'On the beach a seal belongs to the line, not the block: how sealing works now, and four moves that build on it \u2014 pages that seal, a private sed-chat, lines anywhere that only one colour can read, and sealed rooms that grow past nine.',
    embed: (caption) => '<p class="note">The doc draws ' + inline(caption) + ' here. The proposal\u2019s page draws the same live, as a shore of sea glass: ' +
      '<a href="/coloured-stigmergy">Coloured stigmergy</a>.</p>',
    home: '<a href="/read">Everything to read</a> \u00b7 <a href="/coloured-stigmergy">Coloured stigmergy, the proposal</a> \u00b7 ' +
      '<a href="/social-brain">The social brain, where the gap was found</a>',
    // Coloured stigmergy's sea glass: frosted and clear glass on wet sand, teal for the accent
    fonts: 'family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,300..800&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,400',
    light: '--page:#eef2ef;--ink:#1b2a2d;--ink-soft:#536467;--rule:#cbd6d2;--link:#2b7a71;--accent:#a8722a;--card:#f8fbf9;' +
      '--display:"Bricolage Grotesque",system-ui,sans-serif;--body:"Newsreader","Iowan Old Style",Georgia,serif;--size:19px',
    dark: '--page:#081517;--ink:#e2ebe7;--ink-soft:#98aeaa;--rule:#1d3436;--link:#7cc7bb;--accent:#e3b062;--card:#0e2022',
  },
];

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MONTHS = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June',
  Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };

// Escaped characters and link targets are stashed behind NUL-framed indices
// (a NUL never occurs in the export) so the bold and em rules cannot reach them.
function inline(s) {
  const stash = [];
  const keep = (html) => { stash.push(html); return '\u0000' + (stash.length - 1) + '\u0000'; };
  s = s.replace(/`([^`]+)`/g, (_, c) => keep('<code>' + esc(c.replace(/\\\|/g, '|')) + '</code>'));
  s = s.replace(/\[\^(\d+)\]/g, (_, n) => keep('<sup class="fn"><a id="r' + n + '" href="#n' + n + '" aria-label="note ' + n + '">' + n + '</a></sup>'));
  s = s.replace(/&#91;/g, '[').replace(/&#93;/g, ']');
  s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|<>])/g, (_, c) => keep(esc(c)));
  s = s.replace(/\[([^\]]+)\]\((?:<([^>]+)>|([^)\s]+))\)/g, (_, text, angled, plain) => {
    const href = angled || plain;
    if (!/^(https?:\/\/|\/|#)/.test(href)) return text;
    return keep('<a href="' + esc(href) + '">') + text + keep('</a>');
  });
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[+i]);
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());

function embed(d, caption) {
  const fig = d.figures && d.figures[caption];
  if (fig) {
    const svg = fs.readFileSync(path.join(root, 'read', d.slug + '.' + fig + '.svg'), 'utf8').trim();
    return '<figure class="fig"><div class="figbox">' + svg + '</div><figcaption>' + inline(caption) + '</figcaption></figure>';
  }
  return d.embed ? d.embed(caption) : '<p class="note">The doc draws a diagram here (' + inline(caption) + ').</p>';
}

const MARK = /^( *)([-*]|\d+\.) +(.*)$/;
const indentOf = (l) => l.match(/^ */)[0].length;

/* the versions of what a long read is behind, the one you're on marked */
function waysHTML(d) {
  return (d.for || []).map((f) => {
    const [name, pageOf, plain] = FAMILIES[f];
    return '<p class="ways">' + (d.for.length > 1 ? '<span class="of">' + esc(name) + '</span> ' : '') + (pageOf ? '<a href="' + pageOf + '">Snazzy</a> ' : '') +
      (plain === false ? '' : '<a href="/proposal/' + f + '">Plain</a> ') + '<b aria-current="page">Long read</b></p>';
  }).join('\n');
}

/* a drawing, in order: its picture, with the drawing's own words for whoever can't see it */
function drawing(d, n, head, words) {
  const m = head.match(/^(.*?) \((.*)\)$/), title = m ? m[1] : head, cap = m ? m[2] : head, file = 'read/img/' + d.slug + '-' + n + '.png';
  const b = fs.readFileSync(path.join(root, file)), alt = title.replace(/\.$/, '') + '. ' + words.map((w) => w.replace(/\\(.)/g, '$1').replace(/\\$/, '').replace(/ · /g, ', ')).join('; ');
  return '<figure class="fig"><div class="figbox"><a href="/' + file + '"><img src="/' + file + '" width="' + b.readUInt32BE(16) / 2 + '" height="' + b.readUInt32BE(20) / 2 + '"' + (d.figs[n - 1] ? ' style="min-width:' + d.figs[n - 1] + 'px"' : '') +
    ' loading="lazy" decoding="async" alt="' + esc(alt.trim()) + '"></a></div><figcaption>' + inline(cap.charAt(0).toUpperCase() + cap.slice(1)) + '</figcaption></figure>';
}

function render(md, d) {
  const lines = md.split('\n');
  const out = [], notes = [];
  let i = 0, drawn = 0;
  const run = (test) => { const buf = []; while (i < lines.length && test(lines[i])) buf.push(lines[i++]); return buf; };
  /* a paragraph's lines, a backslash at a line's end being a break */
  const para = (ls) => ls.map((l) => /\\$/.test(l) ? inline(l.slice(0, -1)) + '<br>' : inline(l)).join(' ').replace(/<br> /g, '<br>');
  /* a list and whatever is nested in its items: a deeper list, or a paragraph of an item's own */
  function list(ind) {
    const first = lines[i].match(MARK), numbered = /\d/.test(first[2]), items = [];
    const same = (l) => { const m = l.match(MARK); return m && m[1].length === ind && /\d/.test(m[2]) === numbered && !/^\[[ x]\] /.test(m[3]) ? m : null; };
    const ahead = () => { let j = i; while (j < lines.length && !lines[j].trim()) j++; return j; };
    for (let m; i < lines.length && (m = same(lines[i]));) {
      i++;
      let inner = '';
      for (let j; (j = ahead()) < lines.length && indentOf(lines[j]) > ind;) {
        i = j;
        if (MARK.test(lines[i])) inner += '\n' + list(indentOf(lines[i])) + '\n';
        else inner += '<p>' + para(run((l) => l.trim() && indentOf(l) > ind && !MARK.test(l)).map((l) => l.trim())) + '</p>';
      }
      items.push('<li>' + inline(m[3]) + inner + '</li>');
      const j = ahead();
      if (j < lines.length && j > i && same(lines[j]) && (!numbered || !/^\s*1\./.test(lines[j]))) i = j;
    }
    const from = numbered ? parseInt(first[2], 10) : 1;
    return (numbered ? '<ol' + (from === 1 ? '' : ' start="' + from + '"') + '>\n' : '<ul>\n') + items.join('\n') + (numbered ? '\n</ol>' : '\n</ul>');
  }
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if (line.startsWith('# ')) { out.push('<h1>' + inline(line.slice(2)) + '</h1>'); i++; continue; }
    if ((m = line.match(/^(#{2,4}) (.*)$/))) { const h = 'h' + m[1].length; out.push('<' + h + ' id="' + slug(m[2]) + '">' + inline(m[2]) + '</' + h + '>'); i++; continue; }
    if ((m = line.match(/^(?:(.+?) · )?([A-Z][a-z]{2}) (\d{1,2}), (\d{4}) · @(.+)$/))) {
      out.push('<p class="byline">' + (m[1] ? esc(m[1]) + ' · ' : '') + m[3] + ' ' + MONTHS[m[2]] + ' ' + m[4] + ' · ' + esc(m[5]) + '</p>');
      if (d.for) out.push(waysHTML(d));
      i++;
      if (d.doc) out.push('<p class="copynote">A copy of the doc as it stood on ' + d.copied + ', to read without signing in. ' +
        d.living + (d.doc === true ? '' : ': <a href="' + d.doc + '">claude.ai</a>') + '.</p>');
      else {   /* a long read says at its head what it is a copy of, in its own words */
        while (!lines[i].trim()) i++;
        if (!/^\*A copy/.test(lines[i])) throw new Error(d.slug + ': the line after the byline must say what this is a copy of');
        out.push('<p class="copynote">' + inline(lines[i++].replace(/^\*|\*$/g, '')) + '</p>');
      }
      continue;
    }
    if ((m = line.match(/^&#91;embedded content: (.*)\\\]$/))) {
      out.push(embed(d, m[1])); i++;
      /* the drawing's own words under it, one label to a line, which the line above already stands for */
      let j = i; while (j < lines.length && !lines[j].trim()) j++;
      if (/\\$/.test(lines[j] || '')) { i = j; run((l) => l.trim()); }
      continue;
    }
    if (d.figs && (m = line.match(/^\*(?:Diagram|Chart|Figure): (.+)\*$/))) {
      i++;
      let j = i; while (j < lines.length && !lines[j].trim()) j++;
      let k = j; while (k < lines.length && lines[k].trim()) k++;
      const words = lines.slice(j, k), its = words.some((l) => /\\$/.test(l));   /* the drawing's words, one label to a line */
      if (its) i = k;
      out.push(drawing(d, ++drawn, m[1], its ? words : []));
      continue;
    }
    if ((m = line.match(/^```(\w*)$/))) {
      i++;
      const code = run((l) => l !== '```').join('\n'); i++;
      if (m[1] === 'latex' && !MATHS[code]) throw new Error(d.slug + ': no MathML for a formula; run node scripts/set-maths.js (' + code.slice(0, 60) + ')');
      out.push(m[1] === 'latex' ? '<div class="maths">' + MATHS[code] + '</div>' : '<pre><code>' + esc(code) + '</code></pre>');
      continue;
    }
    if ((m = line.match(/^\[\^(\d+)\]: (.*)$/))) {
      notes.push('<li id="n' + m[1] + '" value="' + m[1] + '">' + inline(m[2]) + ' <a class="back" href="#r' + m[1] + '" aria-label="back to where note ' + m[1] + ' was called">↩</a></li>'); i++; continue;
    }
    if (line.startsWith('>')) { out.push('<blockquote><p>' + para(run((l) => l.startsWith('>')).map((l) => l.replace(/^> ?/, ''))) + '</p></blockquote>'); continue; }
    if (line.startsWith('|')) {
      const rows = run((l) => l.startsWith('|')).map(cells);
      const head = rows[0], body = rows.slice(2), wide = head.length >= 4;
      const said = body.some((r) => r.some((c) => c.replace(/\]\([^)]*\)/g, '').length > 60)), stack = !wide || said;
      // on a phone a table stacks each row under its column's labels, except one of four columns or more with nothing
      // longer than 60 characters in it, which is there to be compared down its columns and scrolls sideways
      const label = (j) => !stack ? '' : ' data-label="' + inline(head[j] || '').replace(/<[^>]+>/g, '') + '"';
      out.push('<div class="tablebox' + (stack ? ' stack' : '') + '"><table' + (wide ? ' class="wide"' : '') + '>\n<thead><tr>' +
        head.map((c) => '<th>' + inline(c) + '</th>').join('') + '</tr></thead>\n<tbody>\n' +
        body.map((r) => '<tr>' + r.map((c, j) => '<td' + label(j) + '>' + inline(c) + '</td>').join('') + '</tr>').join('\n') +
        '\n</tbody></table></div>');
      continue;
    }
    if (line.startsWith('- [ ] ')) {
      const items = run((l) => l.startsWith('- [ ] ')).map((l) => l.slice(6));
      out.push('<ul class="tasks">\n' + items.map((t) => '<li><span class="box" aria-hidden="true"></span>' + inline(t) + '</li>').join('\n') + '\n</ul>');
      continue;
    }
    if (MARK.test(line)) { out.push(list(indentOf(line))); continue; }
    const buf = [lines[i++]].concat(run((l) => l.trim() && !/^(#|[-*] |\||\d+\. |>|```|\[\^\d+\]: |&#91;embedded content: )/.test(l)));
    out.push('<p>' + para(buf) + '</p>');
  }
  if (notes.length) out.push('<h2 id="notes">Notes</h2>\n<ol class="notes">\n' + notes.join('\n') + '\n</ol>');
  if (d.figs && drawn !== d.figs.length) throw new Error(d.slug + ': ' + drawn + ' drawings in the text, ' + d.figs.length + ' in the table');
  return out;
}

const page = (d, out) => {
  const URL = 'https://happyseaurchin.com/read/' + d.slug;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.description)}">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.description)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${URL}">${share(d) ? '\n<meta property="og:image" content="https://happyseaurchin.com' + share(d) + '">\n<meta name="twitter:card" content="summary_large_image">' : ''}
<link rel="canonical" href="${URL}">
<link rel="alternate" type="text/markdown" href="${URL}.md" title="raw markdown">
<link rel="icon" href="/assets/torus.png" type="image/png">
<script>if(window.self!==window.top)document.documentElement.classList.add('framed');</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${d.fonts}&display=swap">
<style>
:root{--mono:"IBM Plex Mono",ui-monospace,monospace;--hw:500;--h1:1;--pic:none;--mix:multiply;color-scheme:light;${d.light}}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--pic:invert(1) hue-rotate(180deg);--mix:screen;color-scheme:dark;${d.dark}}}
:root[data-theme="dark"]{--pic:invert(1) hue-rotate(180deg);--mix:screen;color-scheme:dark;${d.dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--page);color:var(--ink);font:var(--size)/1.62 var(--body);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.wrap{max-width:760px;margin:0 auto;padding:40px 16px 8px}
h1,h2,h3,h4{font-family:var(--display);font-weight:var(--hw);letter-spacing:-.005em;text-wrap:balance}
h1{font-size:calc(clamp(38px,7vw,60px)*var(--h1));line-height:1.06;margin:0 0 .35em${d.slant ? ';font-style:italic' : ''}}
h2{font-size:calc(clamp(26px,4vw,34px)*var(--h1));line-height:1.12;margin:1.9em 0 .5em}
h3{font-size:23px;line-height:1.2;margin:1.6em 0 .45em}
h4{font-size:19px;line-height:1.25;margin:1.4em 0 .35em}
p{margin:0 0 1em}
a{color:var(--link);text-underline-offset:2px}
strong{font-weight:600}
ul,ol{padding-left:1.2em;margin:0 0 1.1em}
li{margin:.45em 0;line-height:1.55}
li p{margin:.4em 0}
li ul,li ol{margin:.3em 0 .5em}
.byline{font:500 12px/1.5 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ink-soft);margin:0 0 1.1em}
.copynote{font-size:16px;line-height:1.5;color:var(--ink-soft);padding:10px 14px;border:1px solid var(--rule);border-radius:8px;background:var(--card);margin:0 0 1.6em}
.eyebrow{font:500 12px/1.5 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ink-soft);margin:0 0 1.2em}
.ways{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 1em;font-size:15.5px;line-height:1.3}
.ways .of{flex:1 0 100%;color:var(--ink-soft)}
.ways a,.ways b{padding:8px 15px;border:1px solid var(--rule);border-radius:99px;text-decoration:none;font-weight:600}
.ways a:hover{border-color:currentColor}
.ways b{background:var(--ink);border-color:var(--ink);color:var(--page)}
.note{font-size:17px;font-style:italic;color:var(--ink-soft);border-left:2px solid var(--accent);padding:.2em 0 .2em 1em;margin:1.2em 0 1.4em}
.fig{margin:1.4em 0 1.2em}
.figbox{overflow-x:auto}
.figbox svg{display:block;width:100%;height:auto;min-width:600px}
.fig figcaption{font:500 11px/1.5 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft);margin-top:.6em}
.figbox img{display:block;width:100%;height:auto;filter:var(--pic);mix-blend-mode:var(--mix)}
code{font-family:var(--mono);font-size:.86em;overflow-wrap:anywhere}
pre{overflow-x:auto;margin:.4em 0 1.4em;padding:12px 14px;border:1px solid var(--rule);border-radius:8px;background:var(--card);font-size:15px;line-height:1.5}
pre code{overflow-wrap:normal}
.maths{overflow-x:auto;overflow-y:hidden;margin:1.1em 0 1.3em;font-size:1.1em;line-height:1.3}
.maths math{font-family:"STIX Two Math","Cambria Math",math}
blockquote{margin:1.1em 0;padding:0 0 0 1em;border-left:2px solid var(--accent)}
sup.fn{font-size:.7em;line-height:0}
sup.fn a{padding:0 .15em;text-decoration:none}
.notes{font-size:.88em;color:var(--ink-soft)}
.notes .back{text-decoration:none}
.tablebox{overflow-x:auto;margin:.4em 0 1.4em}
table{border-collapse:collapse;width:100%;font-size:16px;line-height:1.45}
table.wide{min-width:620px}
th,td{text-align:left;vertical-align:top;padding:9px 12px 9px 0;border-bottom:1px solid var(--rule)}
th{font:500 11px/1.4 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft)}
@media (max-width:560px){
.stack table,.stack tbody,.stack tr,.stack td{display:block}
.stack thead,.stack td:empty{display:none}
.stack table.wide{min-width:0}
.stack tr{padding:12px 0;border-bottom:1px solid var(--rule)}
.stack td{padding:0;border:0}
.stack td:first-child{font-weight:600}
.stack td+td::before{content:attr(data-label);display:block;margin-top:8px;font:500 10.5px/1.4 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink-soft)}
}
.tasks{list-style:none;padding-left:0}
.tasks li{position:relative;padding-left:1.7em}
.tasks .box{position:absolute;left:0;top:.3em;width:1em;height:1em;border:1.5px solid var(--ink-soft);border-radius:3px}
.home{max-width:760px;margin:48px auto;padding:14px 16px 0;border-top:1px solid var(--rule);font:500 11.5px/1.4 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ink-soft)}
.home a{color:var(--link)}
.framed .home{display:none}
</style>
</head>
<body>
<main class="wrap">
${d.for ? '<p class="eyebrow"><a href="/read">Long read</a> · ' + d.min + ' minutes</p>\n' : ''}${out.join('\n')}
</main>
<p class="home">${d.home}</p>
</body>
</html>
`;
};

/* a long read's row made into what the page takes: its title from its own first line, its look from its proposal's */
const tokens = (c) => ['page', 'ink', 'ink-soft', 'rule', 'link', 'accent', 'card'].map((k, i) => '--' + k + ':' + c[i]).join(';');
function pageOf(L) {
  const k = LOOKS[L.look], md = read(L.slug), others = LONG.filter((o) => o !== L && o.for.some((f) => L.for.includes(f)));
  const face = (f) => '"' + f + '"', serif = /Newsreader|Bodoni|Cormorant|Fell|Fraunces/;
  return Object.assign({}, L, {
    title: md.match(/^# (.*)$/m)[1], description: L.say, fonts: 'family=' + k.fonts, slant: k.slant,
    light: tokens(k.day) + ';--display:' + face(k.head) + (serif.test(k.head) ? ',Georgia,serif' : ',system-ui,sans-serif') + ';--body:' + face(k.body) +
      (serif.test(k.body) ? ',"Iowan Old Style",Georgia,serif' : ',system-ui,-apple-system,"Segoe UI",sans-serif') + (k.mono ? ';--mono:' + face(k.mono) + ',ui-monospace,monospace' : '') +
      ';--size:' + k.size + 'px;--hw:' + k.weight + (k.h1 ? ';--h1:' + k.h1 : ''),
    dark: tokens(k.night),
    home: '<a href="/read">All the long reads</a>' + others.map((o) => ' · <a href="/read/' + o.slug + '">' + inline(read(o.slug).match(/^# (.*)$/m)[1]) + '</a>').join('') +
      ' · <a href="/read/' + L.slug + '.md">These words as text</a>',
  });
}
const read = (slug) => fs.readFileSync(path.join(root, 'read', slug + '.md'), 'utf8');
/* minutes to read it, at 230 words a minute, links' addresses and drawings' words left out */
const minutes = (text) => Math.max(1, Math.round(text.replace(/\]\([^)]*\)/g, ']').replace(/^.*\\$/gm, '').split(/\s+/).filter((w) => /\w/.test(w)).length / 230));
/* the picture a shared link shows: its proposal's own still, or the one the entry names */
function share(d) { if (d.still) return d.still; const f = (d.for || [])[0], at = f && FAMILIES[f][1] && '/animations' + FAMILIES[f][1].replace(/^\/animations/, '') + '.jpg'; return at && fs.existsSync(path.join(root, at)) ? at : ''; }

const FOR = {};
for (const d of DOCS.concat(LONG.map(pageOf))) {
  const src = 'read/' + d.slug + '.md', dest = 'read/' + d.slug + '.html', md = read(d.slug);
  d.min = minutes(md);
  const out = render(md, d);
  fs.writeFileSync(path.join(root, dest), page(d, out));
  (d.for || []).forEach((f) => { (FOR[f] = FOR[f] || []).push({ slug: d.slug, title: d.title, min: d.min }); });
  console.log(dest + ' written (' + out.length + ' blocks from ' + src + ')');
}
fs.writeFileSync(path.join(root, 'read', 'for.json'), '{\n' + Object.keys(FOR).sort().map((f) => JSON.stringify(f) + ': ' + JSON.stringify(FOR[f])).join(',\n') + '\n}\n');

/* the list on /read, newest first, drawn between its two marks */
const whenOf = (t) => new Date(t + ' UTC').getTime();
const cards = LONG.map((L) => {
  const md = read(L.slug), b = md.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4}) · @(.+)$/m);
  return { slug: L.slug, title: md.match(/^# (.*)$/m)[1], date: b[2] + ' ' + MONTHS[b[1]] + ' ' + b[3], by: b[4].replace(/, from his .*$/, ''), min: minutes(md), say: L.say,
    with: 'The long read of ' + L.for.map((f) => '<a href="' + (FAMILIES[f][1] || '/proposal/' + f) + '">' + esc(FAMILIES[f][0]) + '</a>').join(' and ') + '.' };
}).concat(EARLIER.map((e) => {
  const md = path.join(root, 'read', e.slug + '.md');
  const text = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : fs.readFileSync(path.join(root, 'read', e.slug + '.html'), 'utf8').replace(/<(style|script|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  return Object.assign({ min: minutes(text) }, e);
})).sort((a, b) => whenOf(b.date) - whenOf(a.date));
const index = path.join(root, 'read', 'index.html'), was = fs.readFileSync(index, 'utf8');
const marked = /(<!-- pieces: [^>]*-->\n)[\s\S]*?( {4}<!-- \/pieces -->)/;
if (!marked.test(was)) throw new Error('read/index.html has lost its two marks');
fs.writeFileSync(index, was.replace(marked, (_, a, z) => a + cards.map((c) =>
  `    <article class="piece">
      <p class="piece__meta">${c.date} · ${esc(c.by)} · ${c.min} min</p>
      <h2><a href="/read/${c.slug}">${inline(c.title)}</a></h2>
      <p>${esc(c.say)}</p>
      <p class="with">${c.with}</p>
    </article>`).join('\n') + '\n' + z));
console.log('read/index.html: ' + cards.length + ' pieces; read/for.json: ' + Object.keys(FOR).length + ' proposals');
