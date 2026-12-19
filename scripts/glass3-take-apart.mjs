#!/usr/bin/env node
/* glass3-take-apart.mjs — takes Glass 2 (glass.html, keel's deck) apart into the nine components Glass 3 plays
 * (glass3/index.html; docs/pages/glass3-index.md). Lane glass.1, 19 December 2026, at David's word: 'Yes', to taking
 * Glass 2 apart into a player and nine components listed on the beach.
 *
 * Writes, from glass.html as it stands:
 *   glass3/c/<name>.js       each component's drawing: its main-line sketch, its story's three panels and how its
 *                            structure side lays out its blocks, every line Glass 2's own, each sketch checked against
 *                            the whole it came from
 *   glass3/index.html        the player: Glass 2's frame with its deck's words and drawings taken out, a loader put in
 *   <out>/words/<name>.json  each component's words, for the block component:<name> (weft's key)
 *   <out>/law4.json          the deck's list of components, for function:glass 4
 * It writes nothing to the beach: a session holding weft's key writes the blocks from <out> (a whole new block with
 * new_lock 'vault'; function:glass at spindle 4), then runs scripts/check-glass3.mjs, which compares Glass 3 with
 * Glass 2 page by page, first with <out> standing in for the beach and then against the beach itself.
 *
 *   node scripts/glass3-take-apart.mjs <out-dir>
 */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = process.argv[2];
if (!OUT) { console.error("usage: node scripts/glass3-take-apart.mjs <out-dir>"); process.exit(2); }
const html = fs.readFileSync(path.join(REPO, "glass.html"), "utf8");
const L = html.split("\n");
const at = (prefix, from = 0) => { const i = L.findIndex((l, j) => j >= from && l.startsWith(prefix)); if (i < 0) throw new Error("marker not found: " + prefix); return i; };

// ---- markers (0-based line indexes) ----
const iOpen = at("<script>") + 1;                       // the "{" that wraps the whole script
if (L[iOpen] !== "{") throw new Error("expected the script's opening brace");
const iEx = at("/* ---------- example blocks shown on the structure side");
const iSc = at("/* ---------- the nine slides ---------- */");
const iS = at("const S=[");
const iROOT = at("const ROOT=");
const iLV = at("const LV=");
const iLY = at("const LY=");
const iABOUT = at("const ABOUT=[");
const iFULL = at("const FULL=[");
const iCAST = at("const CAST=");
const iTools = at("/* ---------- small tools ---------- */");
const iPANc = at("/* ---------- the story, panel by panel");
const iPAN = at("const PAN=[");
const iSkc = at("/* ---------- main-line sketches ---------- */");
const iSK = at("const SK=[");
const iMk = at("/* ---------- a sketch on a page: poster, play, taps ---------- */");
const iList = at('$("#lBody").innerHTML=S.map(');
const iHook = at("window.glass={family:\"glass\",");
const iBoot = at("if(hot&&hot.ready)hot.ready(start);else start((hot&&hot.data)||{});");
const iClose = iBoot + 1;
if (L[iClose] !== "}") throw new Error("expected the script's closing brace after the boot line");

// ---- the deck's data, evaluated ----
const ctx = {}; vm.createContext(ctx);
vm.runInContext(L.slice(iEx, iCAST + 1).join("\n") + "\n;globalThis.__o={S,ABOUT,FULL,LV,LY,PG};", ctx);
const { S, ABOUT, FULL, LV, LY } = ctx.__o;
if (S.length !== 9) throw new Error("expected nine slides");

// ---- the panels, evaluated for their exact source ----
vm.runInContext(L.slice(iPAN, iSkc).join("\n") + "\n;globalThis.__p=PAN;", ctx);
const PAN = ctx.__p;
if (PAN.length !== 9 || PAN.some(a => a.length !== 3)) throw new Error("expected nine slides of three panels");

// ---- the sketch helpers, grouped with their continuation lines ----
const helpers = []; // {names:[...], text}
for (let i = iSkc + 1; i < iSK; i++) {
  const l = L[i]; if (!l.trim()) continue;
  if (/^(const|function) /.test(l)) helpers.push({ text: l, names: [] });
  else if (/^\s/.test(l) && helpers.length) helpers[helpers.length - 1].text += "\n" + l;
  else throw new Error("unexpected helper line " + (i + 1));
}
const declNames = text => { // names a helper line declares at its top level
  const first = text.split("\n")[0];
  let m = /^function ([A-Za-z_$][\w$]*)\(/.exec(first); if (m) return [m[1]];
  if (!first.startsWith("const ")) return [];
  const out = []; let depth = 0, q = null, tok = "", i = 6, expectName = true;
  for (; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === "\\") { i++; continue } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { q = ch; continue; }
    if ("([{".includes(ch)) depth++; else if (")]}".includes(ch)) depth--;
    else if (depth === 0 && ch === ",") { expectName = true; tok = ""; continue; }
    else if (depth === 0 && ch === ";") break;
    if (expectName) { if (/[\w$]/.test(ch)) tok += ch; else if (ch === "=" && tok) { out.push(tok); expectName = false; tok = ""; } else if (ch !== " ") { expectName = false; tok = ""; } }
  }
  return out;
};
for (const h of helpers) h.names = declNames(h.text);

// ---- the sketches, split at their comments, each checked against the whole ----
const skComments = [];
let iSKend = -1;
for (let i = iSK + 1; i < iMk; i++) { if (/^\/\* .* \*\/$/.test(L[i])) skComments.push(i); if (L[i] === "];") { iSKend = i; break; } }
if (skComments.length !== 9 || iSKend < 0) throw new Error("expected nine sketch comments and the array's end");
const skText = skComments.map((c, k) => {
  const end = k < 8 ? skComments[k + 1] : iSKend;
  let t = L.slice(c + 1, end).join("\n").replace(/\s+$/, "");
  if (k < 8) { if (!t.endsWith(",")) throw new Error("sketch " + (k + 1) + " should end with a comma"); t = t.slice(0, -1); }
  return t;
});
const helperText = helpers.map(h => h.text).join("\n");
vm.runInContext("const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,p)=>a+(b-a)*p;\n" + helperText + "\n" + L.slice(iSK, iSKend + 1).join("\n") + "\n;globalThis.__sk=SK;", ctx);
const SKo = ctx.__sk;
const srcOf = o => Object.keys(o).map(k => k + "=" + (typeof o[k] === "function" ? o[k].toString() : JSON.stringify(o[k]))).join("\n");
skText.forEach((t, k) => {
  const c2 = {}; vm.createContext(c2);
  vm.runInContext("const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,p)=>a+(b-a)*p;\n" + helperText + "\nglobalThis.__e=(" + t + ");", c2);
  if (srcOf(c2.__e) !== srcOf(SKo[k])) throw new Error("sketch " + (k + 1) + " does not match its part of the whole");
});

// ---- which helpers and kit names each component uses ----
const KIT = ["cl", "sg", "ez", "lp", "hs", "R", "wrap", "esc", "reduce", "C", "H", "PH", "$", "vw", "vh", "pane", "pos", "stage"];
const freeIds = text => { const s = new Set(); const re = /(?<![.\w$])([A-Za-z_$][\w$]*)/g; let m; const t = text.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""'); while ((m = re.exec(t))) s.add(m[1]); return s; };
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = { components: [], kitUsed: new Set() };
fs.mkdirSync(path.join(OUT, "words"), { recursive: true });
fs.mkdirSync(path.join(REPO, "glass3", "c"), { recursive: true });

S.forEach((s, k) => {
  const name = slug(s.t);
  // helpers this sketch needs, transitively
  const need = new Set(); let grew = true;
  const body = () => skText[k] + "\n" + [...need].map(i => helpers[i].text).join("\n");
  while (grew) { grew = false; const ids = freeIds(body()); helpers.forEach((h, i) => { if (!need.has(i) && h.names.some(n => ids.has(n))) { need.add(i); grew = true; } }); }
  const helpersHere = [...need].sort((a, b) => a - b).map(i => helpers[i].text);
  const panelsSrc = PAN[k].map(f => f.toString());
  const code = [skText[k], ...helpersHere, ...panelsSrc].join("\n");
  const ids = freeIds(code);
  const local = new Set(helpersHere.flatMap(t => declNames(t)));
  const kit = KIT.filter(n => ids.has(n) && !local.has(n));
  for (const n of kit) { out.kitUsed.add(n); if (["vw", "vh", "pane", "pos", "stage", "$"].includes(n)) throw new Error(name + " uses the frame's " + n); }
  // how its structure side lays out its blocks: everything but the words
  const views = s.blocks.map(v => { const o = {}; for (const key of Object.keys(v)) if (key !== "name" && key !== "b") o[key] = v[key]; return o; });
  const leg = s.leg ? s.leg.map(([c]) => c) : null;
  // the words, as a block in the deck's own grammar of nine pages
  const nodes = (label, arr) => { const n = { _: label }; arr.forEach((x, i) => { n[i + 1] = x; }); return n; };
  const w = {
    _: s.t + " — " + s.line,
    1: ABOUT[k],
    2: { _: s.point, 1: s.obj, 2: s.int, 3: s.held },
    3: s.leg ? { _: s.note, ...Object.fromEntries(s.leg.map(([, l], i) => [i + 1, l])) } : s.note,
    4: nodes("Story", s.story),
    5: s.main,
    6: { _: "Structure", ...Object.fromEntries(s.blocks.map((v, i) => [i + 1, { _: v.name, 1: v.b }])) },
    7: nodes("Story detail", FULL[k]),
    8: { _: s.ex, 1: s.q, 2: s.a },
    9: `A component of Glass, its words in the deck's grammar of nine pages (story 1, 4, 7; the idea 2, 5, 8; structure 3, 6, 9). Made by keel as slide ${k + 1} of Glass 2, ${JSON.stringify(s.t).slice(1, -1)} (18 December 2026; its text also at spine:glass ${k + 1}); taken apart into a component by weft on 19 December 2026, lane glass.1, at David's word. Its drawing is https://happyseaurchin.com/glass3/c/${name}.js: the story's three panels, the main line's sketch, and how its structure side lays out the blocks at 6.`
  };
  if (s.blocks.length > 9 || s.story.length > 9 || FULL[k].length > 9) throw new Error("more than nine at a node");
  fs.writeFileSync(path.join(OUT, "words", name + ".json"), JSON.stringify(w));
  const file = `/* component:${name} — ${s.t}: slide ${k + 1} of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:${name} on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{${kit.join(",")}}=glass3.kit;
${helpersHere.join("\n")}
glass3.add(${JSON.stringify(name)},{
sketch:${skText[k]},
panels:[${panelsSrc.join(",\n ")}],
views:${JSON.stringify(views)}${leg ? `,
leg:${JSON.stringify(leg)}` : ""}});
})();
`;
  fs.writeFileSync(path.join(REPO, "glass3", "c", name + ".js"), file);
  out.components.push({ name, t: s.t, lv: LV[k], ly: LY[k] });
});

// ---- the law's list of components (function:glass 4) ----
const law4 = { _: "THE COMPONENTS — Glass 3 (https://happyseaurchin.com/glass3) plays this deck from nine components, one a slide, read in this order: each is the block component:<name>, its words in the deck's grammar of nine pages (story 1, 4, 7; the idea 2, 5, 8; structure 3, 6, 9), and the file https://happyseaurchin.com/glass3/c/<name>.js, its drawing. Beneath each, the stratum its slide stands at, as a word and as a height. Glass 2 at https://happyseaurchin.com/glass is the same deck in one page; the voices are the same, in glass:<handle> at the same addresses." };
out.components.forEach((c, k) => { law4[k + 1] = { _: "component:" + c.name + " — " + c.t, 1: c.lv, 2: String(c.ly) }; });
fs.writeFileSync(path.join(OUT, "law4.json"), JSON.stringify(law4));

// ---- the player: Glass 2's frame, its deck's words and drawings taken out, a loader put in ----
const KITLIST = [...out.kitUsed];
const loader = `
/* ---------- Glass 3 (weft, lane glass.1, 19 December 2026, at David's word: 'Yes', to taking Glass 2 apart into a
   player and nine components listed on the beach). Nothing above or below holds a deck's words or drawings: the
   family's law, function:<deck> 4, lists its components in order; each component's words are the block
   component:<name>, read from the beach, and its drawing is the file /glass3/c/<name>.js, which hands its parts to
   glass3.add. The kit the drawings use is lent to them below. ---------- */
const BEACH="https://beach.happyseaurchin.com/.well-known/pscale-beach";
const DECK=(()=>{const d=new URLSearchParams(location.search).get("deck")||"glass";return /^[a-z0-9-]{1,60}$/.test(d)?d:"glass"})();
const PARTS={};
window.glass3={kit:{${KITLIST.join(",")}},add:(n,p)=>{PARTS[n]=p},deck:DECK};
const g3txt=n=>typeof n==="string"?n:(n&&typeof n==="object"&&typeof n._==="string"?n._:"");
const g3kids=n=>{const a=[];if(n&&typeof n==="object")for(let d=1;d<=9;d++)if(n[d]!==undefined)a.push(n[d]);return a};
const g3block=n=>{if(typeof n==="string")return{_:n};const o={};if(n&&typeof n==="object")for(const k of Object.keys(n))if(/^(_|[1-9])$/.test(k))o[k]=k==="_"?String(n[k]):g3block(n[k]);return o};
async function g3read(name){const r=await fetch(BEACH+"?block="+encodeURIComponent(name),{headers:{Accept:"application/json"},cache:"no-store"});if(!r.ok)throw new Error(name+" did not come ("+r.status+")");return r.json()}
function g3code(name){return new Promise((ok,no)=>{const e=document.createElement("script");e.src="/glass3/c/"+name+".js";e.onload=()=>PARTS[name]?ok():no(new Error(name+"'s drawing did not hand over its parts"));e.onerror=()=>no(new Error(name+"'s drawing did not load"));document.head.appendChild(e)})}
glass3.load=async()=>{
 const law=await g3read("function:"+DECK);
 const list=g3kids(law[4]).map(n=>{const m=/^component:([a-z0-9-]{1,60})(?:\\s|$)/.exec(g3txt(n));if(!m)throw new Error("not a component: "+g3txt(n).slice(0,60));return{name:m[1],lv:g3txt(n[1]),ly:Number(g3txt(n[2]))}});
 if(!list.length)throw new Error("function:"+DECK+" lists no components at 4");
 const words=await Promise.all(list.map(c=>Promise.all([g3read("component:"+c.name),g3code(c.name)]).then(([w])=>w)));
 list.forEach((c,k)=>{const w=words[k],p=PARTS[c.name],h=g3txt(w),cut=h.indexOf(" \\u2014 ");
  const s={t:cut<0?h:h.slice(0,cut),line:cut<0?"":h.slice(cut+3),point:g3txt(w[2]),obj:g3txt(w[2]&&w[2][1]),int:g3txt(w[2]&&w[2][2]),main:g3txt(w[5]),ex:g3txt(w[8]),q:g3txt(w[8]&&w[8][1]),a:g3txt(w[8]&&w[8][2]),story:g3kids(w[4]).map(g3txt),note:g3txt(w[3]),held:g3txt(w[2]&&w[2][3])};
  if(p.leg)s.leg=p.leg.map((col,i)=>[col,g3txt(w[3]&&w[3][i+1])]);
  s.blocks=g3kids(w[6]).map((v,i)=>Object.assign({name:g3txt(v),b:g3block(v[1])},p.views[i]||{}));
  S.push(s);ABOUT.push(g3txt(w[1]));FULL.push(g3kids(w[7]).map(g3txt));PAN.push(p.panels);SK.push(p.sketch);LV.push(c.lv);LY.push(c.ly)});
};`;

const P = L.slice(0); // copy
const repl = new Map(); // line index -> replacement text (or null to drop)
for (let i = iEx; i < iSc; i++) repl.set(i, null);                         // the example blocks: now in each component's words
repl.set(iS, "const S=[];");
for (let i = iS + 1; i < iROOT; i++) repl.set(i, null);                    // the slides' words
repl.set(iROOT, null);                                                     // unused in Glass 2
repl.set(iLV, "const LV=[],LY=[];"); repl.set(iLY, null);
repl.set(iABOUT, "const ABOUT=[];"); for (let i = iABOUT + 1; i < iFULL; i++) repl.set(i, null);
repl.set(iFULL, "const FULL=[];"); for (let i = iFULL + 1; i < iCAST; i++) repl.set(i, null);
repl.set(iPANc, "/* ---------- the story's panels, the main line's sketches: each component's own, from its file ---------- */");
repl.set(iPAN, "const PAN=[],SK=[];"); for (let i = iPAN + 1; i < iMk; i++) repl.set(i, null);
repl.set(iMk, loader.trim() + "\n\n" + L[iMk]);
repl.set(iList, "const fillList=()=>{" + L[iList] + "};");
repl.set(iHook, L[iHook].replace('family:"glass"', "family:DECK"));
repl.set(iBoot, 'document.body.classList.add("g3wait");\nglass3.load().then(()=>{document.body.classList.remove("g3wait");fillList();readC();if(hot&&hot.ready)hot.ready(start);else start((hot&&hot.data)||{})},e=>{const f=$("#g3fail");f.textContent="The deck did not come from the beach: "+e.message+". Try again in a moment.";f.hidden=false;document.body.classList.remove("g3wait")});');
let page = P.map((l, i) => repl.has(i) ? repl.get(i) : l).filter(l => l !== null).join("\n");

// head: its own name and address, kept out of search while it is a test
const head = (from, to) => { if (!page.includes(from)) throw new Error("head text not found: " + from.slice(0, 50)); page = page.replace(from, to); };
head("<title>Glass 2</title>", "<title>Glass 3</title>\n<meta name=\"robots\" content=\"noindex\">");
page = page.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Glass 3: Glass 2 played from its nine components, each one\'s words read from the beach and its drawing from a file of its own. A test, unlisted.">');
head('<link rel="canonical" href="https://happyseaurchin.com/glass">', '<link rel="canonical" href="https://happyseaurchin.com/glass3">');
page = page.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Glass 3 — Glass 2, played from its components">');
head('<meta property="og:url" content="https://happyseaurchin.com/glass">', '<meta property="og:url" content="https://happyseaurchin.com/glass3">');
// the start screen: one line saying what this is, and the wait while the deck comes
const kinEnd = page.indexOf("</nav>", page.indexOf('<nav class="kin"'));
if (kinEnd < 0) throw new Error("kin nav not found");
page = page.slice(0, kinEnd + 6) + '\n   <p class="how g3">Glass 3: this deck read from its nine components on the beach, each one\'s words a block and its drawing a file of its own. <a href="/glass">Glass 2</a> is the same deck in one page.</p>\n   <p class="how g3" id="g3fail" role="alert" hidden></p>' + page.slice(kinEnd + 6);
const styleAt = page.indexOf("</style>");
page = page.slice(0, styleAt) + "\n/* Glass 3: while the deck comes from the beach (weft, glass.1, 19 Dec 2026) */\n.g3wait #home .go button{opacity:.45;pointer-events:none}\n#home p.g3{margin-top:10px}\n#g3fail{color:var(--red)}\n" + page.slice(styleAt);
fs.writeFileSync(path.join(REPO, "glass3", "index.html"), page);

console.log(JSON.stringify({ components: out.components.map(c => c.name), kit: KITLIST, helpers: helpers.map(h => h.names), bytes: fs.statSync(path.join(REPO, "glass3", "index.html")).size }, null, 1));
