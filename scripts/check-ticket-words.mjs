/* check-ticket-words.mjs — every kind of thing a ticket opens has words, on every page that words it (27 Dec 2026, lane
 * ticket-door.1, thread:238). Until that day /ticket told a buyer, just above 'pay £1', that Football's ticket 'opens
 * colour:undefined’s key, once its keeper lets you in': the engine had gained a fourth kind, open play, and the pages knew
 * three. The kinds are read here from the engine's own code (api/engine.js opensOf), so a kind added there without words,
 * without a button on the maker's side, or whose line would not read back as itself, fails. Offline; nothing is written.
 *   node scripts/check-ticket-words.mjs */
import { readFileSync } from 'node:fs';
import { opensOf, ticketTerms } from '../api/engine.js';

const at = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let bad = 0;
const ok = (what, yes, seen) => { console.log(`  ${yes ? '✓' : '✗'} ${what}` + (yes ? '' : '\n      ' + JSON.stringify(seen))); if (!yes) bad++; };
/* a function, or a constant's value, lifted out of a page as it stands there */
function lift(page, opening, ends = '}') {
  const s = at(page), i = s.indexOf(opening);
  if (i < 0) throw new Error(`${page} no longer holds "${opening}": this check reads it there`);
  let j = s.indexOf('{', i), deep = 0;
  do { if (s[j] === '{') deep++; else if (s[j] === '}') deep--; j++; } while (deep);
  return new Function(`return (${s.slice(ends === '}' ? i : s.indexOf('{', i), j)})`)();
}

/* what a law writes after 'opens' for each kind the engine knows */
const SAMPLE = { live: 'its pages and live play', open: 'open play', seat: 'a seat', colour: 'colour:blue' };
const kinds = [...new Set([...opensOf.toString().matchAll(/kind:\s*'([a-z]+)'/g)].map((m) => m[1]))];
ok('the engine’s kinds are read from its code', kinds.length >= 4, kinds);
ok('this check has a sample of each', kinds.every((k) => SAMPLE[k] && opensOf(SAMPLE[k]).kind === k), kinds);

const door = lift('ticket.html', 'function opensLine(o)'), dash = lift('tickets.html', 'function opensWords(o)');
const law = lift('ticket.html', 'function opensFor(kind, colour, was)'), walk = lift('make-ticket-flow.html', 'OP = {', 'value');
const whole = (t) => typeof t === 'string' && /^opens \S/.test(t) && !/undefined|null|\[object/.test(t);
for (const [page, say] of [['/ticket', door], ['/tickets', dash]]) {
  const said = kinds.map((k) => say(opensOf(SAMPLE[k])));
  ok(`${page} has words for ${kinds.join(', ')}`, said.every(whole), said);
  ok('…and different ones for each', new Set(said).size === kinds.length, said);
  ok('…none of them a colour’s but the colour’s', kinds.every((k, i) => /colour:/.test(said[i]) === (k === 'colour')), said);
  ok('…and for a kind nobody has worded, the law’s own words', say({ kind: 'later', words: 'a boat' }) === 'opens a boat' && whole(say({ kind: 'later' })), say({ kind: 'later' }));
  ok('…and for no ticket line at all, the beach’s', say(null) === 'opens its pages and live play', say(null));
}
ok('/ticket tells a buyer of open play what stays free', /with friends/.test(door(opensOf('open play'))) && /free/.test(door(opensOf('open play'))), door(opensOf('open play')));

/* the maker's side: a button for each kind, and a line that reads back as what was chosen */
const buttons = [...at('ticket.html').matchAll(/data-opens="([a-z]+)"/g)].map((m) => m[1]);
ok('the maker’s side of /ticket offers each kind', kinds.every((k) => buttons.includes(k)), buttons);
ok('…and writes each as a line the engine reads back as it', kinds.every((k) => ticketTerms(`30 days · £1 · opens ${law(k, 'blue')}`).opens.kind === k), kinds.map((k) => law(k, 'blue')));
ok('…keeping the law’s own words where what it opens is not changed', law('live', '', opensOf('him live')) === 'him live' && law('open', '', opensOf('open play and its cups')) === 'open play and its cups' && law('seat', '', opensOf('open play')) === 'a seat', law('live', '', opensOf('him live')));
ok('/make-ticket-flow shows a line for each, and each reads back as it', kinds.every((k) => walk[k] && walk[k][0] && ticketTerms('30 days · £1 · ' + walk[k][1].replace('<yours>', 'blue')).opens.kind === k), walk);

console.log(bad ? `\ncheck-ticket-words: ${bad} failed` : '\ncheck-ticket-words passed');
process.exit(bad ? 1 : 0);
