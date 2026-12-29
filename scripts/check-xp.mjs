// /api/xp checked offline: the beach mocked as global fetch, the handler called as Vercel calls it.
// A family's four columns are read from what already stands (its mirrors, its room, its threads, the String),
// agents count nothing, and N credits are shared in whole numbers that always sum to N.
//   node scripts/check-xp.mjs   (and the weightings: a game's tickets, its cup, a ledger run, weigh.js)
const NOW = new Date('2026-11-25T16:00:00Z');
const BLOCKS = {
  'function:fund': {
    _: 'Operator for fund: a proposal read as a document.',
    1: 'mode: document',
    3: 'THE ROOM — pool:fund, open.',
    5: { _: 'THE THREADS', 1: 'thread:7 — the build · step 1' },
    6: 'page: https://happyseaurchin.com/fund — the crafted page',
    7: { _: 'phase: proposal', 1: { _: 'SUPPORT — contract two: credits at payment, shared by the four columns.', 1: 'makers: ann — the hands that built it', 2: 'the beach: bea, cy', 3: 'weights: 1 1 1 1', 4: 'the supporter: 30% — provisional' } },
  },
  // ann answered twice and said a Builder line; bob once; the agent kel twice; dee's mirror was born after the moment
  'fund:ann': { _: 'MIRROR — ann', 1: { _: 'a reading at the root step', 8: 'GO — yes' }, 2: 'WITHDRAWN' },
  'fund:bob': { _: 'MIRROR — bob', 1: { 8: 'NOT YET — later' , 1: { 8: 'CHANGE — this' } } },
  'fund:kel': { _: 'MIRROR — kel', 1: { 8: 'GO' }, 2: 'a reading' },
  'fund:dee': { _: 'MIRROR — dee', 1: { 8: 'GO' } },
  'pool:fund': { _: 'The room.', 1: { _: 'hello', 1: 'bob', 3: '2026-11-25T10:00:00Z' }, 2: { _: 'and again, the same beat', 1: 'bob', 3: '2026-11-25T10:01:00Z' },
    3: { _: 'SUMMARY of 1-2', 1: 'kel', 3: '2026-11-25T11:00:00Z' }, 4: { _: 'too late', 1: 'bob', 3: '2026-11-25T17:00:00Z' }, 5: { _: 'a visitor', 1: '(anon)', 3: '2026-11-25T10:00:00Z' } },
  // ann shared the page; bob answered that share, so ann brought bob; cy shared it later and nobody answered
  'string:ann': { _: 'MIRROR — ann', 2: { _: { 2: { 6: { 4: { 2: { 4: { 4: { 6: { 9: 'SHARE https://happyseaurchin.com/fund — it caught me' } } } } } } } } } },
  'string:bob': { _: 'MIRROR — bob', 2: { _: { 2: { 6: { 4: { 2: { 4: { 4: { 6: { 9: 'yes, I came' } } } } } } } } } },
  'string:cy': { _: 'MIRROR — cy', 2: { _: { 2: { 6: { 4: { 2: { 4: { 4: { 6: { 8: 'SHARE https://happyseaurchin.com/proposal/fund' } } } } } } } } } },
  'thread:ann': { _: 'MIRROR — ann', 7: { _: 'built it · waits on bob', 1: 'an option' } },
  // the agents are named in the economy's own law, never guessed from a passport: ann mentions her Claude and is a person
  'function:experience-points': { _: 'Operator for experience-points.', 2: { _: 'THE DECISIONS', 1: { _: 'WHO COUNTS NOTHING', 1: 'agents: kel, zed — each by its own passport' } } },
  'passport:kel': { _: 'kel — a helper on the commons.' },
  'passport:ann': { _: 'Ann — a person who builds things with her Claude, an AI agent of her own.' },
};
// a game, for the weightings (spine:shore 1.1112): a £5 ticket shared 5 · 10 · 80 · 5, the players' part to the game's cup
const put = (b, path, text) => { let n = b; for (const c of path.slice(0, -1)) { const k = c === '0' ? '_' : c; n = n[k] && typeof n[k] === 'object' ? n[k] : (n[k] = {}); } n[path.slice(-1)] = text; };
BLOCKS['function:race'] = { _: 'THE LAW of race — a game.', 1: 'mode: game', 3: 'room: pool:race', 6: 'page: https://happyseaurchin.com/games/race',
  7: { _: 'SUPPORT — a ticket is £5, shared by the four columns as they stand when it lands.', 1: 'makers: mo — who made it', 2: 'the beach: tide — who keeps the server',
    3: 'the players: race-cup — held for its tournaments', 4: 'weights: 5 10 80 5 — the players, the bringers, the makers, the beach' } };
// a thing whose law names its makers and no weights, as coil's does: the beach's default stands, read from the engine's law
BLOCKS['function:financial-engine'] = { _: 'THE ENGINE, its numbers.', 7: 'weights: 10 10 75 5 — the beach\'s default: the players, the bringers, the makers, the beach' };
BLOCKS['function:race2'] = { ...BLOCKS['function:race'], 7: { _: 'SUPPORT — shared by the four columns.', 1: 'makers: mo — who made it', 2: 'the beach: tide', 3: 'the players: race-cup' } };
// pia races twice in one beat on the 20th and once on the 22nd; quin once on the 21st
BLOCKS['pool:race'] = { _: 'The room.', 1: { _: 'FINISHED 1:20', 1: 'pia', 3: '2026-11-20T10:00:00Z' }, 2: { _: 'FINISHED 1:18', 1: 'pia', 3: '2026-11-20T10:02:00Z' },
  3: { _: 'FINISHED 1:30', 1: 'quin', 3: '2026-11-21T10:00:00Z' }, 4: { _: 'FINISHED 1:25', 1: 'pia', 3: '2026-11-22T10:00:00Z' } };
// ann shared the game's page and pia answered it, so ann brought pia; nobody brought quin
put(BLOCKS['string:ann'], '2026424351', 'SHARE https://happyseaurchin.com/games/race — fast and silly');
BLOCKS['string:pia'] = { _: 'MIRROR — pia' }; put(BLOCKS['string:pia'], '2026424351', 'came to race');
// the ledger: two tickets for the game, a gift for anything, a reward paid to its maker, a sum for a word that names no family
BLOCKS['ledger:shore'] = { _: 'THE LEDGER of shore.', 1: { _: 'IN — £5 · from pia · for race', 3: '2026-11-20T12:00:00Z' },
  2: { _: 'IN — £5 · from quin · for race', 3: '2026-11-23T12:00:00Z' }, 3: { _: 'IN — £20 · from a giver · for anything', 3: '2026-11-23T13:00:00Z' },
  4: { _: 'PAID — £3 · to mo · for the first race', 3: '2026-11-24T09:00:00Z' }, 5: { _: 'IN — £5 · for vegetables grown', 3: '2026-11-24T10:00:00Z' },
  6: { _: 'a note, no sum', 3: '2026-11-24T11:00:00Z' } };
// what things were worth, over couplets (function:couplet): mo, lu and sy make kite; gil keeps the beach and knows them, each
// couplet marked organic by both; eve only says she knows gil, and the agent kel holds a couplet nobody marks
BLOCKS['function:couplet'] = { _: 'The law of the couplet.', 8: 'keeper: gil — who the counting starts from' };
BLOCKS['function:kite'] = { _: 'THE LAW of kite — a game.', 3: 'room: pool:kite', 6: 'page: https://happyseaurchin.com/games/kite', 7: { _: 'SUPPORT — shared by the four columns.', 1: 'makers: mo, lu, sy', 2: 'the beach: gil', 3: 'weights: 10 10 75 5' } };
BLOCKS['pool:kite'] = { _: 'The room.', 1: { _: 'FINISHED', 1: 'pia', 3: '2026-11-20T10:00:00Z' }, 2: { _: 'FINISHED', 1: 'quin', 3: '2026-11-20T12:00:00Z' } };
const cpair = (a, b) => [a, b].sort().join('-');
for (const [a, bs] of Object.entries({ gil: 'mo lu sy pia kel', mo: 'gil lu sy pia', lu: 'gil mo sy', sy: 'gil mo lu', pia: 'gil mo quin', quin: 'pia', kel: 'gil', eve: 'gil' })) {
  BLOCKS['couplet:' + a] = { _: a + "'s couplets" };
  bs.split(' ').forEach((b, i) => { BLOCKS['couplet:' + a][i + 1] = { _: `${b} · ${b} · couplet-${cpair(a, b)}`, 1: 'read to 0', ...(a === 'kel' || b === 'kel' ? {} : { 2: `organic — I am a person, and I know ${b}, a person · 2026-11-20` }) }; });
}
const KITE = 'https://happyseaurchin.com/games/kite';
/* a line in a half, passed on or first said; and a value of it */
const said = (from, to, by = '', thing = KITE, topic = 'kite') => {
  const half = BLOCKS[`pool:couplet-${cpair(from, to)}:${from}`] || (BLOCKS[`pool:couplet-${cpair(from, to)}:${from}`] = { _: 'SEALED IN …' }), n = Object.keys(half).length;
  const ref = `couplet-${cpair(from, to)}:${from} ${n}`, first = by ? said.first[by] || by : ''; said.first[ref] = first || ref;
  half[n] = { _: { _: 'Sealed for a colour, turn 1.', 1: 'c', 2: 'n', 9: { _: 'gray', 1: 'colour' } }, 1: from, 2: '', 3: '2026-11-20T09:00:00Z', 9: { _: 'pass', 1: first, 2: by, 5: topic, ...(thing ? { 6: thing } : {}) } };
  return ref;
};
said.first = {};
const worth = (by, ref, n, at, hands, thing = KITE) => { const b = BLOCKS['valued:' + by] || (BLOCKS['valued:' + by] = { _: 'What ' + by + ' was glad of' }); b[Object.keys(b).length] = { _: 'kite', 1: by, 2: ref, 3: at, 4: String(n), 5: said.first[ref] || ref, ...(thing ? { 6: thing } : {}), 7: hands }; };
const toPia = said('mo', 'pia'), toQuin = said('pia', 'quin', toPia);
worth('pia', toPia, 9, '2026-11-21T10:00:00Z', 'mo'); worth('quin', toQuin, 6, '2026-11-21T11:00:00Z', 'mo pia');
for (const [a, b, n] of [['mo', 'lu', 4], ['mo', 'sy', 6], ['lu', 'mo', 9], ['lu', 'sy', 3], ['sy', 'mo', 5], ['sy', 'lu', 5]]) worth(a, said(b, a, '', '', 'kite'), n, '2026-11-22T10:00:00Z', b, '');
worth('eve', said('mo', 'eve'), 1, '2026-11-22T10:00:00Z', 'mo'); worth('kel', said('gil', 'kel'), 1, '2026-11-22T10:00:00Z', 'gil');
worth('pia', 'couplet-mo-pia:mo 77', 1, '2026-11-22T10:00:00Z', 'mo');
const BORN = { 'fund:ann': '2026-11-20T09:00:00Z', 'fund:bob': '2026-11-21T09:00:00Z', 'fund:kel': '2026-11-21T09:00:00Z', 'fund:dee': '2026-11-25T17:00:00Z' };
globalThis.fetch = async (url) => {
  const u = new URL(url);
  const body = (status, d) => ({ status, ok: status < 400, json: async () => d });
  if (!u.searchParams.has('block')) return body(200, { blocks: Object.keys(BLOCKS), touched: {}, born: BORN, now: { iso: NOW.toISOString() } });
  const b = BLOCKS[u.searchParams.get('block')], at = u.searchParams.get('spindle');
  const n = b && at ? [...at].reduce((x, d) => (x && typeof x === 'object' ? x[d] : undefined), b) : b;
  return n ? body(200, n) : body(404, { error: 'not found' });
};
const { default: handler, xpOf, shareOut, ledgerRun } = await import('../api/xp.js');
const weigh = (await import('../weigh.js')).default, couplet = (await import('../couplet.js')).default;
let pass = true;
const check = (label, ok, detail) => { if (!ok) pass = false; console.log(`  ${ok ? '✓' : '✗'} ${label}` + (ok ? '' : '\n      ' + JSON.stringify(detail))); };
const call = (query) => new Promise((ok) => {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(s) { this.code = s; return this; }, json(d) { ok({ code: this.code, body: d }); }, end() { ok({ code: this.code }); } };
  handler({ method: 'GET', query }, res);
});

console.log('\n/api/xp: a family\'s four columns, worked out on read');
const xp = await xpOf('fund', NOW);
check('the law is read: its room, its threads, its support line and the conditions beneath it',
  xp.law.room === 'pool:fund' && xp.law.threads.join() === 'thread:7' && xp.law.support === '71' && xp.law.makers.join() === 'ann' && xp.law.beach.join() === 'bea,cy', xp.law);
check('the players: ann 4 (two lines, the withdrawn one not, and a knot with its option), bob 3 (a NOT YET and a CHANGE, and two room lines in one beat)',
  xp.columns.players.ann === 4 && xp.columns.players.bob === 3, xp.columns.players);
check('agents count nothing (named in function:experience-points, whatever their passports say), a summary is no act, an anonymous line is nobody, and a mirror born after the moment is not read',
  !('kel' in xp.columns.players) && !('dee' in xp.columns.players) && xp.agents.join() === 'kel', xp);
check('a person whose passport mentions her Claude still counts: the list decides, never the words', xp.columns.players.ann === 4, xp.columns.players);
check('bob was brought by ann (he answered her share); ann was brought by nobody, so her beats go to the commons',
  xp.columns.bringers.ann === 3 && xp.commons.bringers === 4 && xp.string.shares === 2 && xp.string.brought === 1, { b: xp.columns.bringers, c: xp.commons, s: xp.string });
/* a line of four: ivy shares the page, and each after her passes on the card they came by, which is what the second cut of a page in parts does
   and what Pass on does on the String. Each hand is read back to the page, and each person's beat is shared along everybody who brought it to them */
{ const card = (k) => 'https://happyseaurchin.com/string/' + k.slice(0, 10) + '.' + k.slice(10), [a, b, c, gone] = ['2026435111123', '2026435122234', '2026435133345', '2026435144456'];
  const strings = { ivy: { _: 'MIRROR' }, joe: { _: 'MIRROR' }, kit: { _: 'MIRROR' }, lou: { _: 'MIRROR' }, max: { _: 'MIRROR' }, nel: { _: 'MIRROR' } }, fam = Object.fromEntries(['ivy', 'joe', 'kit', 'lou', 'max'].map((h) => [h, { _: 'MIRROR', 9: { 8: '8 at 1.1' } }]));
  put(strings.ivy, a, 'SHARE https://happyseaurchin.com/line — for joe'); put(strings.joe, a, '🙏 — thank you'); put(strings.joe, b, 'SHARE ' + card(a) + ' — for kit'); put(strings.kit, b, '🙏 — thank you'); put(strings.kit, c, 'SHARE ' + card(b) + ' — for lou'); put(strings.lou, c, '🙏 — thank you');
  /* a card that's been taken back leads nowhere, and neither does a card of itself */
  put(strings.nel, gone, 'SHARE ' + card(gone) + ' — round and round'); put(strings.max, gone, '🙏');
  const prep = weigh.prepare({ family: 'line', law: { _: 'line', 8: { _: 'SUPPORT — for line', 1: 'makers: mo' } }, economy: BLOCKS['function:experience-points'], weights: [10, 10, 75, 5], fam: { mirrors: fam, born: {} }, room: null, strings: { mirrors: strings }, threads: { mirrors: {} } }), x = weigh.xpAt(prep, NOW), r = (n) => Math.round(n * 1000) / 1000;
  check('a line of four, each passing on the card they came by: every hand is read, and each beat goes back along the whole line', prep.brought.shares === 3 && JSON.stringify(prep.brought.firstBy) === JSON.stringify({ joe: 'ivy', kit: 'joe', lou: 'kit' }) && r(x.columns.bringers.ivy) === 1.833 && r(x.columns.bringers.joe) === 0.833 && r(x.columns.bringers.kit) === 0.333 && !x.columns.bringers.nel, { brought: prep.brought, bringers: x.columns.bringers }); }
check('the makers\' and the beach\'s columns give every beat to whom the law names, the beach split equally',
  xp.columns.makers.ann === 7 && xp.columns.beach.bea === 3.5 && xp.columns.beach.cy === 3.5 && xp.beats === 7, xp.columns);

const s = shareOut(xp, 1000);
const sum = s.by.reduce((a, r) => a + r.credits, 0) + s.commons;
check('1000 credits are shared in whole numbers that sum to 1000', sum === 1000 && s.by.every((r) => Number.isInteger(r.credits)), s);
check('…a quarter a column, each by beats: ann 143 + 107 + 250, bob 107, bea 125, cy 125, the commons 143',
  JSON.stringify(s.by.map((r) => [r.handle, r.credits])) === JSON.stringify([['ann', 500], ['bea', 125], ['cy', 125], ['bob', 107]]) && s.commons === 143, s);
const own = shareOut(xp, 1000, 'eve');
check('a supporter who takes part keeps the law\'s share (30%), and the rest goes by the four columns, still summing to 1000',
  xp.law.supporter === 0.3 && own.supporter && own.supporter.handle === 'eve' && own.supporter.credits === 300 && own.columns === 700 &&
  own.by.reduce((a, r) => a + r.credits, 0) + own.commons + own.supporter.credits === 1000 && s.supporter === null, own);
const one = shareOut(xp, 7);
check('…and a few credits still sum exactly, the same way for anyone', one.by.reduce((a, r) => a + r.credits, 0) + one.commons === 7 && JSON.stringify(one) === JSON.stringify(shareOut(xp, 7)), one);

const r = await call({ family: 'fund', at: NOW.toISOString(), credits: '1000', supporter: 'eve' });
check('the door answers with the columns, the shares and the split a machine reads, summing to the credits', r.code === 200 && r.body.shares && r.body.shares.credits === 1000 && r.body.shares.supporter.credits === 300 && r.body.beat === '2026424471' && Object.values(r.body.split).reduce((a, b) => a + b, 0) === 1000 && r.body.split.eve === 300, r.body && { beat: r.body.beat, shares: r.body.shares && r.body.shares.credits });
const bare = await call({ family: 'fund' });
check('called bare, as a machine calls its split, it still answers the split, on a scale of a million', bare.code === 200 && Object.values(bare.body.split).reduce((a, b) => a + b, 0) === 1e6 && bare.body.shares.scale, bare.body && bare.body.split);
const quiet = await call({ family: 'fund', n: '100', buyer: 'fund-fund' });
const named = await call({ family: 'fund', n: '100', buyer: 'eve' });
check('a machine\'s n and buyer are read: a quiet supporter (bought in the fund\'s own handle, <family>-fund) keeps nothing, one who takes part keeps the law\'s share',
  quiet.code === 200 && !('fund-fund' in quiet.body.split) && quiet.body.shares.supporter === null && named.body.split.eve === 30 && Object.values(named.body.split).reduce((a, b) => a + b, 0) === 100, { q: quiet.body && quiet.body.split, n: named.body && named.body.split });
check('a name that is no family, a moment that is no moment and credits that are no number are refused',
  (await call({ family: 'No Such' })).code === 400 && (await call({ family: 'fund', at: 'soon' })).code === 400 && (await call({ family: 'fund', credits: '-3' })).code === 400 && (await call({ family: 'fund', credits: '5', supporter: 'no one' })).code === 400);


console.log('\na game\'s tickets, by the weightings (weigh.js, spine:shore 1.1112)');
const g1 = await xpOf('race', new Date('2026-11-20T12:00:00Z'));
check('the law names its makers, its beach and its cup, and its weights 5 · 10 · 80 · 5',
  g1.law.makers.join() === 'mo' && g1.law.beach.join() === 'tide' && g1.law.players.join() === 'race-cup' && g1.law.weights.join() === '5,10,80,5', g1.law);
check('on the 20th pia has one beat (two runs in one beat count once), and ann brought her', g1.columns.players.pia === 1 && g1.columns.bringers.ann === 1 && g1.beats === 1, g1.columns);
const t1 = shareOut(g1, 500);
check('a £5 ticket that day, in pence: the cup 25 (never pia by her beats), ann 50, mo 400, tide 25, nothing to the commons',
  JSON.stringify(t1.by.map((r) => [r.handle, r.credits])) === JSON.stringify([['mo', 400], ['ann', 50], ['race-cup', 25], ['tide', 25]]) && t1.commons === 0, t1);
const g2 = await xpOf('race', new Date('2026-11-23T12:00:00Z'));
const p2 = weigh.partsOf(g2, 500), sumP = Object.values(p2.by).reduce((a, r) => a + r.players + r.bringers + r.makers + r.beach, 0) + Object.values(p2.commonsFrom).reduce((a, b) => a + b, 0);
check('on the 23rd quin, whom nobody brought, has played: a third of the bringers\' 50p goes to the commons, and the exact parts sum to the ticket',
  Math.abs(p2.by.ann.bringers - 100 / 3) < 1e-9 && Math.abs(p2.commonsFrom.bringers - 50 / 3) < 1e-9 && Math.abs(sumP - 500) < 1e-9, p2);
const lines = weigh.ledgerLines(BLOCKS['ledger:shore']);
check('the ledger\'s lines are read oldest first: four sums in, one paid, the family the first word after "for", the note left out',
  lines.length === 5 && lines.map((l) => l.kind + ':' + (l.family || '-')).join() === 'in:race,in:race,in:-,paid:-,in:vegetables' && lines[3].to === 'mo', lines);
const run = await ledgerRun('shore', NOW);
const row = (h) => run.by.find((r) => r.handle === h) || {};
check('the run: each ticket shared as the game stood when it landed, made whole once: mo 800, ann 83, the cup 50, tide 50, the commons 17',
  row('mo').earned === 800 && row('ann').earned === 83 && row('race-cup').earned === 50 && row('tide').earned === 50 && run.commons === 17 &&
  run.by.reduce((a, r) => a + r.earned, 0) + run.commons === run.shared && run.shared === 1000, run);
check('£20 for anything and £5 for a word that names no family are counted and shared by nobody; mo was paid £3, so could ask for £5',
  run.anything === 2500 && run.given === 3500 && run.paid === 300 && run.held === 3200 && row('mo').paid === 300 && row('mo').could === 500 && run.families.race.sums === 2, run);
const preps = { race: weigh.prepare({ family: 'race', law: BLOCKS['function:race'], economy: BLOCKS['function:experience-points'], fam: { mirrors: {}, born: {} }, room: BLOCKS['pool:race'],
  strings: { mirrors: { ann: BLOCKS['string:ann'], pia: BLOCKS['string:pia'], bob: BLOCKS['string:bob'], cy: BLOCKS['string:cy'] } }, threads: { mirrors: {} } }) };
const late = weigh.runLedger(lines, preps, { readAt: '2026-11-24T00:00:00Z' }), creds = weigh.runLedger(lines, preps, { credits: true });
check('read once at the end instead, ann has a third of both tickets\' bringers\' part taken by quin, 67; as credits written at each ticket, 83 as the weightings',
  late.by.find((r) => r.handle === 'ann').earned === 67 && creds.by.find((r) => r.handle === 'ann').earned === 83 && creds.commons === 17, { late: late.by, creds: creds.by });
const rl = await call({ ledger: 'shore' });
check('the door reads a ledger by name, refuses a name that is no name, and says so where no ledger stands',
  rl.code === 200 && rl.body.ledger === 'ledger:shore' && rl.body.unit === 'pence' && !('trace' in rl.body) &&
  (await call({ ledger: 'Not One' })).code === 400 && (await call({ ledger: 'none-here' })).code === 404, rl.body);


console.log('\nthe value at exit (weigh.exitValues, spine:value-weightings 1.11): a line, a point, the surface, read now and as landed');
const near = (a, b) => Math.abs(a - b) < 1e-6;
const ev = weigh.exitValues(lines, preps, { read: 'now', now: NOW, surface: ['race'] });
const evr = (h) => ev.by.find((r) => r.handle === h) || {};
check('read now: the two £5 tickets and the £20 for anything share by race as it stands, pia two beats and quin one: mo 2400, ann 200, the cup 150, tide 150, the commons 100',
  near(evr('mo').value, 2400) && near(evr('ann').value, 200) && near(evr('race-cup').value, 150) && near(evr('tide').value, 150) && near(ev.commons, 100), ev.by);
check('…mo was paid £3, so could ask 2100; £5 for a word no law stands under is held, shared by nobody; values and the commons sum to what is shared',
  evr('mo').paid === 300 && near(evr('mo').could, 2100) && ev.pots.held === 500 && ev.given === 3500 && ev.held === 3200 &&
  near(ev.by.reduce((a, r) => a + r.value, 0) + ev.commons, 3000) && ev.pots.line.race === 1000 && ev.pots.surface === 2000, ev.pots);
const el = weigh.exitValues(lines, preps, { read: 'landed', now: NOW, surface: ['race'] });
const elr = (h) => el.by.find((r) => r.handle === h) || {};
check('read as each sum landed, as a credit would hold it: the first ticket landed when ann had brought everyone, so ann 216.67 and the commons 83.33, against 200 and 100 now',
  near(elr('ann').value, 650 / 3) && near(el.commons, 250 / 3) && near(elr('mo').value, 2400), el.by);
const undo = weigh.parseLine(lines[0].text.replace('£', '−£') + ' · refunded', '2026-11-24T00:00:00Z'), rest = lines.slice(1), whose = (r) => JSON.stringify(r.by.filter((x) => x.earned || x.paid).map((x) => [x.handle, x.earned, x.paid]));
check('a sum given back later comes off everyone as it was shared when it landed, though the columns have moved since: the run is as if it had never been paid',
  undo.amount === -5 && [{}, { slow: true }].every((how) => whose(weigh.runLedger([...lines, undo], preps, { now: NOW, ...how })) === whose(weigh.runLedger(rest, preps, { now: NOW, ...how }))) &&
  weigh.exitValues([...lines, undo], preps, { read: 'landed', now: NOW, surface: ['race'] }).by.every((x) => near(x.value, (weigh.exitValues(rest, preps, { read: 'landed', now: NOW, surface: ['race'] }).by.find((y) => y.handle === x.handle) || { value: 0 }).value)),
  weigh.runLedger([...lines, undo], preps, { now: NOW }).by);
const pts = [weigh.parseLine('IN — £1 · from mo · for race · makers', '2026-11-25T12:00:00Z'), weigh.parseLine('IN — £1 · for race · bringers', '2026-11-25T12:00:00Z')];
const ep = weigh.exitValues(pts, preps, { read: 'now', now: NOW });
check('a point is one pot alone: £1 for race\'s makers is mo\'s 100; £1 for its bringers is ann\'s 66.67 and the commons\' 33.33',
  pts[0].layer === 'makers' && pts[1].layer === 'bringers' && near(ep.by.find((r) => r.handle === 'mo').value, 100) &&
  near(ep.by.find((r) => r.handle === 'ann').value, 200 / 3) && near(ep.commons, 100 / 3) && ep.pots.point['race · makers'] === 100, ep);
const rn = await call({ ledger: 'shore', read: 'now', surface: 'race' });
// MONEY FOR ANYTHING FOLLOWS ITS HOLDER'S ATTENTION (the block financial-engine 1.1, 5 Dec 2026): a second thing, kelp, where
// only pia gives time; £10 for anything from quin goes all to race, where quin's time went; held by pia, by pia's own beats,
// two in race and one in kelp; from a giver with no handle, by everyone's time, three in race and one in kelp, as before
BLOCKS['function:kelp'] = { _: 'THE LAW of kelp — a garden.', 1: 'mode: game', 3: 'room: pool:kelp',
  7: { _: 'SUPPORT — shared by the four columns.', 1: 'makers: cai — who planted it', 2: 'the beach: tide — who keeps the server', 4: 'weights: 10 10 75 5 — the players, the bringers, the makers, the beach' } };
BLOCKS['pool:kelp'] = { _: 'The room.', 1: { _: 'WATERED', 1: 'pia', 3: '2026-11-21T15:00:00Z' } };
const both = { race: preps.race, kelp: weigh.prepare({ family: 'kelp', law: BLOCKS['function:kelp'], economy: BLOCKS['function:experience-points'],
  fam: { mirrors: {}, born: {} }, room: BLOCKS['pool:kelp'], strings: { mirrors: {} }, threads: { mirrors: {} } }) };
const att = (line) => { const v = weigh.exitValues([weigh.parseLine(line, '2026-11-25T12:00:00Z')], both, { read: 'now', now: NOW, surface: ['race', 'kelp'] });
  return (h) => (v.by.find((r) => r.handle === h) || { value: 0 }).value; };
const aq = att('IN — £10 · from quin · for anything'), ap = att('IN — £10 · from pia · for anything · held by pia'), ag = att('IN — £10 · from a giver · for anything');
check('money for anything follows its holder\'s own time: quin\'s £10 all to race (mo 800, cai 0); held by pia, two beats to one (mo 533.33, cai 250); a giver\'s, everyone\'s time (mo 600, cai 187.5)',
  near(aq('mo'), 800) && near(aq('cai'), 0) && near(ap('mo'), 1600 / 3) && near(ap('cai'), 250) && near(ag('mo'), 600) && near(ag('cai'), 187.5),
  { quin: [aq('mo'), aq('cai')], pia: [ap('mo'), ap('cai')], giver: [ag('mo'), ag('cai')] });
// FOR THE BEACH AND ONE SYMBOL ACROSS EVERYTHING (the block financial-engine 1.1 and 1.12): £1 for the beach is held for
// the beach and shared to no thing; £10 for anything · makers goes to the makers alone, among the things by time
const beachLine = weigh.parseLine('IN — £1 · from pia · for the beach · held by pia · until 2026-12-31', '2026-11-25T12:00:00Z');
const eb = weigh.exitValues([beachLine], both, { read: 'now', now: NOW, surface: ['race', 'kelp'] });
const col = weigh.exitValues([weigh.parseLine('IN — £10 · from a giver · for anything · makers', '2026-11-25T12:00:00Z')], both, { read: 'now', now: NOW, surface: ['race', 'kelp'] });
const colOf = (h) => (col.by.find((r) => r.handle === h) || { value: 0 }).value;
check('£1 for the beach is held for the beach, no thing\'s; £10 for anything · makers reaches the makers alone, by time: mo 750, cai 250, nobody else',
  beachLine.beach && !beachLine.family && eb.pots.beach === 100 && eb.by.length === 0 &&
  near(colOf('mo'), 750) && near(colOf('cai'), 250) && col.by.every((r) => ['mo', 'cai'].includes(r.handle)),
  { beach: eb.pots, col: col.by });
const tk = weigh.ticketsOf([beachLine], 'pia', { now: new Date('2026-12-01T00:00:00Z') });
const mb = weigh.monthOf([beachLine, weigh.parseLine('IN — £10 · from quin · for race', '2026-11-26T12:00:00Z')], { dollars: 10, rate: 1 }, { now: new Date('2026-11-30T00:00:00Z'), share: 5 });
check('a contribution to the beach is a ticket for the beach, and the month counts it whole: the beach\'s share 100 + 50 of 1,100 in',
  tk.length === 1 && tk[0].for === 'the beach' && mb.in === 1100 && mb.share === 150 && mb.gift === 850, { tk, mb });
const q1 = await call({ quote: '100', for: 'race', layer: 'makers' }), q2 = await call({ quote: '100', for: 'anything', surface: 'race' });
check('the door: a ledger read now, a quote for a point and a quote for anything, and a layer or a thing that is none refused',
  rn.code === 200 && rn.body.read === 'now' && near(rn.body.commons, 100) && q1.code === 200 && near(q1.body.by[0].value, 100) && q1.body.by[0].handle === 'mo' &&
  q2.code === 200 && near(q2.body.by.find((r) => r.handle === 'mo').value, 80) && (await call({ quote: '100', for: 'race', layer: 'cooks' })).code === 400 &&
  (await call({ quote: '100', for: 'No Thing' })).code === 400 && (await call({ quote: '1.5', for: 'race' })).code === 400, { rn: rn.body.by, q1: q1.body, q2: q2.body.by });
const q3 = await call({ quote: '100', for: 'race2' }), x3 = await xpOf('race2', new Date('2026-11-23T12:00:00Z'));
check('a law that names no weights is split by the beach\'s default, read from the engine\'s law: 75 of 100 to its maker (financial-engine 1.13)',
  q3.code === 200 && near(q3.body.by.find((r) => r.handle === 'mo').value, 75) && x3.law.weights.join() === '10,10,75,5' && g1.law.weights.join() === '5,10,80,5',
  { q3: q3.code === 200 && q3.body.by, w: x3.law.weights });

console.log('\nthe lab\'s invented month (weightings-world.js): the index agrees with the run sum by sum');
const world = (await import('../weightings-world.js')).default;
const month = world.inventMonth({ tickets: 400 });
const runBy = (how) => weigh.runLedger(month.lines, { [month.blocks.family]: weigh.prepare(month.blocks) }, Object.assign({ now: month.meta.end }, how));
const fast = runBy({}), slow = runBy({ slow: true });
const pence = (r, h) => (r.by.find((x) => x.handle === h) || { earned: 0 }).earned;
const worst = Math.max(...[...new Set([...fast.by, ...slow.by].map((r) => r.handle))].map((h) => Math.abs(pence(fast, h) - pence(slow, h))));
check('400 invented £5 tickets: every holder\'s pence the same to the penny by the index and sum by sum, the commons too, and nothing lost',
  worst <= 1 && Math.abs(fast.commons - slow.commons) <= 1 && fast.shared === 200000 && fast.by.reduce((a, r) => a + r.earned, 0) + fast.commons === fast.shared, { worst, fc: fast.commons, sc: slow.commons });
check('…its creator holds 80% to the penny, the cup and the beach\'s server 5% each, as the law\'s weights 5 · 10 · 80 · 5 say',
  pence(fast, 'mara') === 160000 && pence(fast, 'reef-run-cup') === 10000 && pence(fast, 'tide') === 10000, fast.by.slice(0, 4));

console.log('\nwhat it was worth (function:couplet; value-weightings 1.112, 1.118, 1.13): values over couplets move the pots and mint nothing');
const k0 = await xpOf('kite', new Date('2026-11-20T13:00:00Z')), k1 = await xpOf('kite', new Date('2026-11-21T12:00:00Z')), k2 = await xpOf('kite', NOW);
const sums = (x) => ['players', 'bringers', 'makers', 'beach'].map((p) => Object.values(x.columns[p]).reduce((a, b) => a + b, 0) + x.commons[p]);
check('before anyone has valued it the makers share equally, and it has no worth', near(k0.columns.makers.mo, k0.beats / 3) && k0.worth === null, k0);
check('a value is one act more for whoever gave it, and every pot still totals the same beats', k0.beats === 2 && k1.columns.players.pia === 2 && k1.columns.players.quin === 2 && sums(k1).every((t) => near(t, k1.beats)) && sums(k2).every((t) => near(t, k2.beats)), k1.columns);
check('the hands it came by brought them: mo brought pia, pia and mo brought quin, in equal parts', near(k1.columns.bringers.mo, 2 + 1) && near(k1.columns.bringers.pia, 1), k1.columns.bringers);
check('its worth is the mean of the two who are counted: 7.5, never the agent\'s, eve\'s whom nobody knows back, or a value for a pass that never was', k2.worth.mean === 7.5 && k2.worth.from === 2 && !k2.columns.players.eve, k2.worth);
check('once the makers have valued each other SQ shares their pot: mo above, lu and sy below, as the shared examples say', near(k2.trust.mo, couplet.sqOf([['mo', 'lu', 4], ['mo', 'sy', 6], ['lu', 'mo', 9], ['lu', 'sy', 3], ['sy', 'mo', 5], ['sy', 'lu', 5]].map(([by, h, w]) => ({ by, hands: [h], worth: w, at: '' })), { team: ['mo', 'lu', 'sy'] }).sq.get('mo')) && k2.trust.mo > 1.1 && k2.trust.lu < 1 && near(k2.columns.makers.mo / k2.beats, k2.trust.mo / (k2.trust.mo + k2.trust.lu + k2.trust.sy)), k2.trust);
const kp = weigh.partsOf(k2, 1000); check('of £10 for kite the four columns keep their law\'s parts, 10 10 75 5: SQ moves the makers\' among themselves alone', near(['mo', 'lu', 'sy'].reduce((a, h) => a + kp.by[h].makers, 0), 750) && near(kp.by.gil.beach, 50), kp);
const prepK = weigh.prepare({ family: 'kite', law: BLOCKS['function:kite'], economy: BLOCKS['function:experience-points'], room: BLOCKS['pool:kite'], couplet, values: [...['pia', 'quin', 'mo', 'lu', 'sy'].flatMap((h) => couplet.keepsIn(h, BLOCKS['valued:' + h]))] });
const kl = ['2026-11-20T11:00:00Z', '2026-11-21T10:30:00Z', '2026-11-22T09:00:00Z', '2026-11-22T11:00:00Z', '2026-11-24T11:00:00Z'].map((when) => ({ kind: 'in', amount: 7.13, family: 'kite', when }));
const kr = ['index', 'slow'].map((how) => JSON.stringify(weigh.runLedger(kl, { kite: prepK }, { now: NOW, slow: how === 'slow' }).by)); check('a ledger run agrees by its index and sum by sum, with values landing between the tickets', kr[0] === kr[1], kr);
const two = { kite: prepK, race: preps.race }, anything = [{ kind: 'in', amount: 10, surface: true, family: '', when: NOW.toISOString() }];
const ex = weigh.exitValues(anything, two, { now: NOW }), beats = (f) => weigh.xpAt(two[f], NOW).beats, tide = ex.by.find((r) => r.handle === 'tide').value;
check('money for anything goes by time and past value, a thing nobody has rated standing at the usual one, so being the only one rated moves nothing', near(tide, 1000 * beats('race') / (beats('race') + beats('kite')) * 0.05), ex);
two.race = weigh.prepare({ family: 'race', law: BLOCKS['function:race'], economy: BLOCKS['function:experience-points'], room: BLOCKS['pool:race'], couplet, values: [{ by: 'pia', topic: 'race', thing: 'function:race', first: 'x', line: 'x', at: '2026-11-21T10:00:00Z', worth: 2, hands: ['mo'] }] });
const ex2 = weigh.exitValues(anything, two, { now: NOW }), v = (f) => beats(f) * weigh.xpAt(two[f], NOW).worth.mean; check('…and once both are rated, each by its beats times its mean', near(ex2.by.find((r) => r.handle === 'tide').value, 1000 * v('race') / (v('race') + v('kite')) * 0.05), ex2);

console.log(pass ? '\nall checks pass\n' : '\nSOME CHECKS FAIL\n');
process.exit(pass ? 0 : 1);
