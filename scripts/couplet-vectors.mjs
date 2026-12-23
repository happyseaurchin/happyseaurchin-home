/** The couplet's readings run over scripts/fixtures/couplet-vectors.json: `kit` is src/couplet.ts here and couplet.js on
 *  the site, so the connector, the pages and the weightings can never read one network three ways. A copy of this file
 *  and its fixture stands in happyseaurchin-home. */
const plain = (v) => (v instanceof Map ? Object.fromEntries([...v].map(([k, x]) => [k, plain(x)])) : Array.isArray(v) ? v.map(plain)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, plain(x)])) : typeof v === 'number' ? +v.toFixed(6) : v);
export const RUN = {
  pair: (K, [a, b]) => K.pairOf(a, b),
  other: (K, [pair, hand]) => K.otherOf(pair, hand),
  line: (K, [ref]) => K.readLineAddress(ref),
  topic: (K, [said]) => K.topicOf(said),
  halves: (K, [names]) => K.halvesIn(names).map((h) => [h.hand, h.other]),
  lines: (K, [block]) => K.linesOf(block).map((l) => [l.slot, typeof l.node._ === 'string' ? l.node._ : 'sealed', K.labelOf(l.node)]),
  list: (K, [block]) => K.heldIn(block).map((h) => [h.slot, h.name, h.them, h.pair, h.organic, h.aside]),
  links: (K, [block]) => K.linksIn(block).map((l) => [l.slot, l.mark, l.ai, l.day, l.done]),
  link: async (K, [key, who, from]) => { const k = Uint8Array.from(key), at = K.linkTo(from, k); return [await K.linkMark(k), await K.linkProof(k, who, from), at, K.readLink(`see ${at} and tell me`).from, [...K.readLink(at).K].join() === key.join(), K.readLink(at.slice(0, -1))]; },
  ai: (K, [lists]) => lists.map((l) => K.saysAi(l)),
  counted: (K, [lists, keeper, organic, agents]) => K.countedFrom(new Map(Object.entries(lists).map(([h, b]) => [h, K.heldIn(b)])), keeper, organic, new Set(agents)),
  keeps: (K, [hand, block]) => K.keepsIn(hand, block),
  worth: (K, [keeps]) => K.worthOf(keeps),
  sq: (K, [keeps, among]) => K.sqOf(keeps, among ? { among: new Set(among) } : {}).sq,
  team: (K, [keeps, team]) => K.sqOf(keeps, { team }).sq,
};
export const answer = async (K, v) => plain(await RUN[v.fn](K, v.args));
export const same = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-5
  : a && b && typeof a === 'object' && typeof b === 'object' ? Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => same(a[k], b[k])) : a === b;
export async function check(K, vectors, say) {
  for (const v of vectors) { const got = await answer(K, v); say(v.name, same(got, v.want), `want ${JSON.stringify(v.want)}\n      got  ${JSON.stringify(got)}`); }
}
