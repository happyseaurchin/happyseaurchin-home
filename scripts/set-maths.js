#!/usr/bin/env node
// set-maths.js — set every ```latex fence in read/*.md as MathML, into read/maths.json, keyed by the TeX itself, so that
// build-doc-copies.js can draw the sums with nothing installed. Run it when a doc brings a formula that isn't there yet:
//
//   npm i --no-save katex && node scripts/set-maths.js
//
// KaTeX turns TeX into MathML, which every browser now draws by itself, and keeps the TeX inside it for a reader that is an AI.
const fs = require('fs'), path = require('path');
const katex = require(process.env.KATEX || 'katex');
const dir = path.join(__dirname, '..', 'read'), out = {};
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.md')).sort())
  for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^```latex\n([\s\S]*?)\n```$/gm))
    out[m[1]] = katex.renderToString(m[1], { output: 'mathml', displayMode: true, throwOnError: true }).match(/<math[\s\S]*<\/math>/)[0];
fs.writeFileSync(path.join(dir, 'maths.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length + ' formulas set in read/maths.json');
