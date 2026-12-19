#!/usr/bin/env node
/* check-glass3.mjs — does Glass 3 (glass3/index.html, the deck read from its components on the beach) show exactly
 * what Glass 2 (glass.html, the same deck in one page) shows? Lane glass.1, 19 December 2026, at David's word: 'Yes',
 * to taking Glass 2 apart into a player and nine components that should look exactly like it.
 *
 * Opens both pages side by side in headless Chromium and compares:
 *   - the deck each ends up holding: every slide's words, the blocks its structure side shows, its panels and sketch
 *     (as their source), and the strata of the whole shape (S, ABOUT, FULL, PAN, SK, LV, LY), read out of each page;
 *   - each of the 81 pages and the whole shape, screenshot against screenshot, pixel by pixel.
 * Motion is reduced and the one-time hint is left out of the pixels (it fades on a timer); the voices' reads are
 * refused so both bars draw alike. The start screen differs on purpose (one line saying what Glass 3 is): with --shots
 * it is kept for a look, not compared.
 *
 *   NODE_PATH=$(npm root -g) node scripts/check-glass3.mjs [--site <origin>] [--stand-in <out-dir>]
 *                                                   [--size 1280x800] [--scheme light|dark] [--pages all|sample] [--shots <dir>]
 *     --site      a served site to check, such as https://happyseaurchin.com; this repo, served as Vercel serves it, if not
 *     --stand-in  answer the beach's reads of function:glass 4 and component:<name> from what glass3-take-apart.mjs
 *                 wrote to <out-dir>, to check before the blocks are written; the beach itself if not
 *     --pages     every page (all), or one in four (sample)
 * It exits 1 if the decks differ or any page does.
 */
import http from "node:http";
import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, dflt) => { const i = process.argv.indexOf("--" + name); return i > 0 ? process.argv[i + 1] : dflt; };
const SITE = arg("site", null), STAND = arg("stand-in", null), SIZE = arg("size", "1280x800"), SCHEME = arg("scheme", "light"), WHICH = arg("pages", "all"), SHOTS = arg("shots", null);
const [W, H] = SIZE.split("x").map(Number);
const BEACH = "https://beach.happyseaurchin.com/.well-known/pscale-beach";

/* ── this repo, served with clean URLs (a folder's index.html at its own name) ── */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
let ORIGIN = SITE, server = null;
if (!SITE) {
  const resolve = (u) => { const p = decodeURIComponent(u.split("?")[0].split("#")[0]); if (p.includes("..")) return null;
    for (const t of [p, p + ".html", join(p, "index.html")]) { const f = join(ROOT, t); if (existsSync(f) && statSync(f).isFile()) return f; } return null; };
  server = http.createServer((req, res) => { const f = resolve(req.url);
    if (!f) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("not found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); res.end(readFileSync(f)); });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  ORIGIN = "http://127.0.0.1:" + server.address().port;
}

const { chromium } = require("playwright");
const browser = await chromium.launch();

async function open(url) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: SCHEME, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", async (route) => {
    const u = route.request().url();
    if (u.startsWith(BEACH)) {
      const b = new URL(u).searchParams.get("block") || "";
      if (STAND && b === "function:glass") {
        const r = await route.fetch(); const law = await r.json(); law[4] = JSON.parse(readFileSync(join(STAND, "law4.json"), "utf8"));
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(law), headers: { "access-control-allow-origin": "*" } });
      }
      if (STAND && b.startsWith("component:"))
        return route.fulfill({ status: 200, contentType: "application/json", body: readFileSync(join(STAND, "words", b.slice(10) + ".json"), "utf8"), headers: { "access-control-allow-origin": "*" } });
      if (b === "function:glass" || b.startsWith("component:")) return route.continue();
      return route.abort(); // the voices' reads
    }
    if (u.includes("/api/")) return route.abort();
    const pth = new URL(u).pathname;
    if (u.startsWith(ORIGIN) && (pth === "/glass" || pth === "/glass3" || pth === "/glass3/")) {
      const r = await route.fetch(); let t = await r.text();
      const i = t.lastIndexOf("\n}\n</script>");
      if (i < 0) throw new Error("no end to the script in " + u);
      t = t.slice(0, i) + "\nwindow.__g={S,ABOUT,FULL,PAN,SK,LV,LY};" + t.slice(i); // read the deck out of the page
      return route.fulfill({ response: r, body: t });
    }
    return route.continue();
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__g && window.__g.S.length > 0 && !document.body.classList.contains("g3wait"), null, { timeout: 30000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.addStyleTag({ content: "#hint{visibility:hidden!important}" });
  return { page, errors };
}

const two = await open(ORIGIN + "/glass"), three = await open(ORIGIN + "/glass3");
const deckOf = (p) => p.evaluate(() => { const c = (v) => typeof v === "function" ? "fn:" + v.toString() : Array.isArray(v) ? v.map(c) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, c(v[k])])) : v; return JSON.stringify(c(window.__g)); });
const [d2, d3] = [await deckOf(two.page), await deckOf(three.page)];
let fail = d2 !== d3;
console.log("the deck:", fail ? "DIFFERENT" : "the same", `(${d2.length} and ${d3.length} characters)`);
if (fail) { let i = 0; while (d2[i] === d3[i]) i++; console.log("  Glass 2:", d2.slice(Math.max(0, i - 100), i + 100), "\n  Glass 3:", d3.slice(Math.max(0, i - 100), i + 100)); }

const cmp = await browser.newPage();
const differ = (a, b) => cmp.evaluate(async ([x, y]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
  const [i1, i2] = await Promise.all([load(x), load(y)]);
  if (i1.width !== i2.width || i1.height !== i2.height) return -1;
  const px = (img) => { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
  const p1 = px(i1), p2 = px(i2); let n = 0; for (let j = 0; j < p1.length; j += 4) if (p1[j] !== p2[j] || p1[j + 1] !== p2[j + 1] || p1[j + 2] !== p2[j + 2]) n++; return n;
}, [a.toString("base64"), b.toString("base64")]);
const to = async (p, hash) => { await p.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(700); };
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const hashes = [];
for (let k = 1; k <= 9; k++) for (let d = 1; d <= 9; d++) if (WHICH === "all" || (k + d) % 4 === 1) hashes.push(`at-${k}-${d}`);
hashes.push("root");
let bad = 0;
for (const h of hashes) {
  await to(two.page, h); await to(three.page, h);
  const [a, b] = [await two.page.screenshot(), await three.page.screenshot()];
  const n = a.equals(b) ? 0 : await differ(a, b);
  if (n !== 0) { bad++; console.log("  differs:", h, n < 0 ? "(sizes)" : n + " pixels"); if (SHOTS) { writeFileSync(join(SHOTS, h + "-glass2.png"), a); writeFileSync(join(SHOTS, h + "-glass3.png"), b); } }
}
console.log(`the pages: ${hashes.length} compared, ${bad} differ (${SIZE}, ${SCHEME}, ${SITE || "this repo"}, ${STAND ? "words standing in from " + STAND : "words from the beach"})`);
if (SHOTS) { await to(two.page, "start"); await to(three.page, "start"); writeFileSync(join(SHOTS, "start-glass2.png"), await two.page.screenshot()); writeFileSync(join(SHOTS, "start-glass3.png"), await three.page.screenshot()); }
for (const [n, o] of [["Glass 2", two], ["Glass 3", three]]) if (o.errors.length) { fail = true; console.log(n, "script errors:", o.errors.slice(0, 5)); }
await browser.close(); if (server) server.close();
process.exit(fail || bad ? 1 : 0);
