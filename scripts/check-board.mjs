// /api/board checked offline: the beach and the fold mocked as global fetch, the handler called as Vercel
// calls it. A plugged game's board is the fold of its players' mirrors at the day, the family its law's room
// names (a page of another family's game, as Fotronic 3D is Fotronic's, reads that family's board); a game with
// no mirror at the day falls back to its room as Matthew's pages keep a run; a game with no law is not on the shelf.
//   node scripts/check-board.mjs
const BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach';
const DAY = '2026414500', NOW = new Date('2026-10-26T20:30:00Z');
const nested = (line, floor) => { let n = line; for (let i = 0; i < floor; i++) n = { _: n }; return n; };
// a line said at the day in a mirror founded ten deep, as the beach lands it: 2026414500 is 2 _ 2 6 4 1 4 5
const mirror = (who, line) => { const m = nested('MIRROR — ' + who, 10); let n = m; for (const d of '2_26414') { if (!n[d] || typeof n[d] !== 'object') n[d] = {}; n = n[d]; } n['5'] = line; return m; };
const BLOCKS = {
  'function:wire': { _: 'THE LAW of wire.', 1: 'mode: game', 3: 'room: pool:wire', 4: 'board: FINISHED, lowest first, best per player', 6: 'page: https://example.org/wire.html' },
  'wire:ann': mirror('ann', 'FINISHED 1.90s · proof pool:wire 4'),
  'wire:bob': mirror('bob', 'FINISHED 0.50s · proof pool:wire 5'),
  'wire:cat': mirror('cat', 'FINISHED 2.38s · proof pool:wire 1'),
  'wire:old': mirror('old', 'FINISHED 0.10s'),
  'function:bats': { _: 'THE LAW of bats.', 1: 'mode: game', 4: 'board: CAUGHT, highest first, best per player', 6: 'page: https://example.org/bats.html' },
  'pool:bats': { _: 'The room of bats.', 1: { _: 'CAUGHT 14 bats', 1: 'ann, a visitor', 2: DAY, 3: '2026-10-26T10:00:00Z', 7: 'bats1.x' }, 2: { _: 'CAUGHT 9 bats', 1: 'bob, a visitor', 2: DAY, 3: '2026-10-26T11:00:00Z', 7: 'bats1.y' }, 3: { _: 'CAUGHT 20 bats', 1: 'ann, a visitor', 2: '2026414400', 3: '2026-10-25T11:00:00Z', 7: 'bats1.z' } },
  'game:ghost-wire': { _: 'GAME:GHOST-WIRE — trace a neon wire. Played at https://phenomemental.github.io/happyseaurchin-beach/ghost-wire.html; kept runs and notes live in pool:ghost-wire.' },
  'game:alley': { _: 'GAME:ALLEY — squash rats. Played at https://example.org/alley.html; kept runs and notes live in pool:alley.', 4: "SCORE LAW — as in game:ghost-wire 4, counting rats instead of time. The board is each player's best in an alley, most rats then fewest swings, among runs that re-run; the top five." },
  'pool:alley': { _: 'The room of alley.', 1: { _: '29 rats squashed in the alley of Monday', 1: 'Julie J, a visitor', 2: DAY, 3: '2026-10-26T10:00:00Z', 7: 'ra1.' + DAY + '.29.31.x' }, 2: { _: '11 rats squashed in the alley of Monday', 1: 'Phenomemental, a visitor', 2: DAY, 3: '2026-10-26T10:05:00Z', 7: 'ra1.' + DAY + '.11.40.y' }, 3: { _: 'fun but my thumb hurts', 1: 'Stacey, a visitor', 2: DAY, 3: '2026-10-26T10:06:00Z' } },
  'pool:sky': { _: 'The room of sky.', 1: { _: '12 bats in the sky of Monday', 1: 'Phenomemental, a visitor', 2: DAY, 3: '2026-10-26T09:00:00Z', 7: 'bs3.' + DAY + '.12.x' }, 2: { _: '14 bats in the sky of Monday', 1: 'Phenomemental, a visitor', 2: DAY, 3: '2026-10-26T09:10:00Z', 7: 'bs3.' + DAY + '.14.y' }, 3: { _: '9 bats in the sky of Sunday', 1: 'Soraya, a visitor', 2: '2026414400', 3: '2026-10-25T09:10:00Z', 7: 'bs3.2026414400.9.z' } },
  'pool:chat': { _: 'A parlour.', 1: { _: 'hello', 1: 'someone', 3: '2026-10-26T09:00:00Z' } },
  // a law that rides no ghost, its line beneath the board line as the beach subnests one (Coil's, 24 Nov 2026)
  'function:ride': { _: 'THE LAW of ride.', 1: 'mode: game', 3: 'room: pool:ride', 4: { _: 'board: RODE, highest first, best per player', 1: 'ghost: none — the page rides no ghost and reads no ?ghost=' }, 6: 'page: https://example.org/ride' },
  // a game of stops (The Genie's Scales' shape, 29 Nov 2026): its mirrors one deep as its spine, its law naming the stops that keep a board
  'function:coins': { _: 'THE LAW of coins.', 1: 'mode: game', 3: 'room: pool:coins', 4: 'board: FINISHED, lowest first, best per player', 6: 'page: https://example.org/coins', 8: 'stops: 1 The first lantern · 2 The second lantern · 4 Twenty-seven' },
  'coins:ann': { _: 'MIRROR — ann', 1: 'FINISHED 7.87s · proof pool:coins 3', 2: 'FINISHED 3.00s · proof pool:coins 4' },
  'coins:bob': { _: 'MIRROR — bob', 1: 'FINISHED 5.10s · proof pool:coins 5' },
  'pool:coins': { _: 'The room of coins.' },
  // a page of another family's game (Fotronic 3D's shape, 1 Dec 2026): its law's room is the family's, so its board is the family's fold
  'function:fotron': { _: 'THE LAW of fotron.', 1: 'mode: game', 3: 'room: pool:fotron', 4: 'board: SCORED, highest first, best per player', 6: 'page: https://example.org/fotron', 8: 'ghost: none' },
  'function:fotron-3d': { _: 'THE LAW of fotron-3d.', 1: 'mode: game', 3: 'room: pool:fotron', 4: 'board: SCORED, highest first, best per player', 6: 'page: https://example.org/fotron-3d', 7: 'title: Fotron 3D', 8: 'ghost: none' },
  'fotron:ann': mirror('ann', 'SCORED 14 · FOTRONIC local · BLUE 100 – GOLD 72 · rounds 6–3 · ann K3 D2 C2 · proof pool:fotron 1'),
  'fotron:bob': mirror('bob', 'SCORED 22 · FOTRONIC online-x · BLUE 64 – GOLD 100 · rounds 3–6 · bob K5 D1 C3 · proof pool:fotron 2'),
  'fotron-3d:zed': mirror('zed', 'SCORED 99 · a mirror under the page\'s own name, which keeps no board'),
  'pool:fotron': { _: 'The room of fotron.' },
  'pool:ride': { _: 'The room of ride.', 1: { _: 'RODE 42 · 0:07 · tube 2.4 s', 1: 'ann, a visitor', 2: DAY, 3: '2026-10-26T10:00:00Z', 7: 'co1.x' }, 2: { _: 'RODE 17 · 0:04', 1: 'bob, a visitor', 2: DAY, 3: '2026-10-26T10:05:00Z', 7: 'co1.y' } },
  'pool:ghost-wire': { _: 'The room.', 1: { _: '2.62 s on the wire', 1: 'Darcy, a visitor', 2: DAY, 3: '2026-10-26T09:45:10Z', 7: 'gw1.' + DAY + '.157.AAA', 8: '32' }, 2: { _: '2.03 s', 1: 'Guest 4821', 2: DAY, 3: '2026-10-26T09:50:00Z', 7: 'gw1.' + DAY + '.122.AAA' }, 3: { _: '2.50 s', 1: 'Phenomemental, a visitor', 2: DAY, 3: '2026-10-26T10:00:00Z', 5: 'Guest 4821', 7: 'gw1.' + DAY + '.150.AAA' }, 4: { _: 'a note', 1: 'Jenna, a visitor', 2: DAY, 3: '2026-10-26T10:01:00Z' } }
};
// a game whose law was founded for its tickets alone keeps no board (lane delve.1, 10 Dec 2026)
BLOCKS['function:quiet'] = { _: 'THE LAW of quiet — a game with a ticket and no board.', 1: 'mode: game', 3: 'room: pool:quiet', 4: 'board: none — which board it keeps is its maker\'s to choose', 7: { _: 'SUPPORT — share what is paid for quiet', 1: 'makers: ann', 2: 'ticket: 30 days · £1 · opens open play' } };
// 'old' wrote at the week's address, which the day's board does not gather upward; cat's line stands only at the day
delete BLOCKS['wire:old'];
// how much a game is played (lane arcade-sort.1, 19 Dec 2026): a family whose mirrors keep runs on several days, one player
// within the week, one before it, a mirror touched with no run; its law and room born on the index
BLOCKS['function:spin'] = { _: 'THE LAW of spin.', 1: 'mode: game', 3: 'room: pool:spin', 4: 'board: SPUN, highest first, best per player', 6: 'page: https://example.org/spin' };
BLOCKS['spin:ann'] = { _: 'MIRROR — ann', 1: 'SPUN 10', 2: { _: 'SPUN 12', 1: 'a note beneath, no run' } };
BLOCKS['spin:bob'] = { _: 'MIRROR — bob', 1: 'SPUN 7' };
BLOCKS['spin:cat'] = { _: 'MIRROR — cat', 1: 'a line that is no run' };
BLOCKS['pool:spin'] = { _: 'The room of spin.' };
const BORN = { 'wire:ann': '2026-10-26T08:00:00Z', 'wire:bob': '2026-10-26T08:05:00Z', 'wire:cat': '2026-10-26T09:00:00Z', 'coins:ann': '2026-10-26T08:00:00Z', 'coins:bob': '2026-10-26T08:10:00Z',
  'function:spin': '2026-09-01T00:00:00Z', 'pool:spin': '2026-09-02T00:00:00Z' };
// a live game's tables stand on the index as liquid:pool:<room>:<table>: two of spin's, one touched in the week; two of
// quiet's, a game whose law keeps no board; and the room's own buffer, liquid:pool:spin, which is no table
BLOCKS['liquid:pool:spin:calm-kite-52'] = { _: 'a table' };
BLOCKS['liquid:pool:spin:north-finch-61'] = { _: 'a table' };
BLOCKS['liquid:pool:spin'] = { _: 'the room\'s own buffer' };
BLOCKS['liquid:pool:quiet:oak-swift-71'] = { _: 'a table' };
BLOCKS['liquid:pool:quiet:fern-kite-34'] = { _: 'a table' };
const TOUCHED = { 'spin:ann': '2026-10-25T10:00:00Z', 'spin:bob': '2026-10-01T10:00:00Z', 'spin:cat': '2026-10-26T12:00:00Z',
  'liquid:pool:spin:calm-kite-52': '2026-10-24T09:00:00Z', 'liquid:pool:spin:north-finch-61': '2026-10-02T09:00:00Z', 'liquid:pool:spin': '2026-10-26T20:00:00Z',
  'liquid:pool:quiet:oak-swift-71': '2026-10-26T19:00:00Z', 'liquid:pool:quiet:fern-kite-34': '2026-10-12T19:00:00Z' };
let reads = [];
globalThis.fetch = async (url) => {
  const u = new URL(url); reads.push(u.searchParams.get('block') || 'index');
  const body = (status, d) => ({ status, ok: status < 400, json: async () => d });
  if (!u.searchParams.has('block')) return body(200, { blocks: Object.keys(BLOCKS), touched: TOUCHED, born: BORN, now: { iso: NOW.toISOString() } });
  const b = BLOCKS[u.searchParams.get('block')];
  return b ? body(200, b) : body(404, { error: 'not found' });
};
const { default: handler, boardOf } = await import('../api/board.js');
let pass = true;
const check = (label, ok, detail) => { if (!ok) pass = false; console.log(`  ${ok ? '✓' : '✗'} ${label}` + (ok ? '' : '\n      ' + JSON.stringify(detail))); };
function call(query) {
  return new Promise((ok) => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(s) { this.code = s; return this; }, json(d) { ok({ code: this.code, headers: this.headers, body: d }); }, end() { ok({ code: this.code, headers: this.headers }); } };
    handler({ method: 'GET', query }, res);
  });
}

console.log('\n/api/board as the fold of a plugged game\'s mirrors');
let b = await boardOf('wire', NOW);
check('the law is read from function:wire: its page, room and board line', b && b.page === 'https://example.org/wire.html' && b.room === 'pool:wire' && b.law === 'function:wire' && b.board === 'FINISHED, lowest first, best per player', b);
check('the board is each player\'s line at the day in their own mirror, lowest first, the proof\'s slot named apart', b.source === 'mirrors' && b.top.map((r) => r.name + ' ' + r.line + ' ' + r.slot).join('|') === 'bob FINISHED 0.50s 5|ann FINISHED 1.90s 4|cat FINISHED 2.38s 1' && b.players === 3, b.top);
check('…read through the beach\'s index and each mirror once, the room once for its last lines', reads.filter((x) => x === 'index').length === 1 && reads.filter((x) => x === 'wire:ann').length === 1 && reads.filter((x) => x === 'pool:wire').length === 1, reads);
check('…its runs and players counted at the day', b.runs === 3 && b.players === 3 && b.ranked === true && Array.isArray(b.recent), b);
check('the day is the beach\'s clock\'s, as the door shows it', b.day === DAY && /^Monday,? 26 October 2026$/.test(b.date) && b.asKept === true, b);

console.log('\n…falling back to the room where no mirror holds a line at the day');
reads = [];
b = await boardOf('bats', NOW);
check('a highest-first game with no mirrors reads its room: each player\'s best today, the other day\'s line left out', b.source === 'room' && b.top.map((r) => r.name + ' ' + r.score).join('|') === 'ann 14|bob 9' && b.runs === 2 && b.players === 2, b);
reads = [];
b = await boardOf('ghost-wire', NOW);
check('Ghost Wire, its law at game:ghost-wire naming its page and room in its words, reads its room as before', b.source === 'room' && b.law === 'game:ghost-wire' && b.page === 'https://phenomemental.github.io/happyseaurchin-beach/ghost-wire.html' && b.room === 'pool:ghost-wire' && b.title === 'Ghost Wire', b);
check('…a run\'s time as the law reads it (steps over sixty), a guest as the name it later took, each player\'s fastest, the note passed by', b.top.map((r) => r.name + ' ' + r.time + ' ' + r.slot + (r.tries ? ' ' + r.tries : '')).join('|') === 'Phenomemental 2.03 2|Darcy 2.62 1 32' && b.runs === 3 && b.players === 2, b.top);
check('…and the room\'s last three lines ride the answer, newest first, the note among them', b.recent.map((x) => x.name + ' ' + x.slot + (x.run ? ' run' : '')).join('|') === 'Jenna 4|Phenomemental 3 run|Guest 4821 2 run' && b.recent[0].text === 'a note', b.recent);

console.log('\na law with no board line, and a room with no law');
b = await boardOf('alley', NOW);
check('a law with no board line is ordered by its score law\'s words: most rats first, the score the line\'s first number', b.ranked && /highest first/.test(b.board) && b.top.map((r) => r.name + ' ' + r.score).join('|') === 'Julie J 29|Phenomemental 11' && b.runs === 2 && b.players === 2, b);
b = await boardOf('sky', NOW);
check('a room of runs whose law does not stand is answered unranked: no order, the day\'s runs and players counted, its lines', b && b.ranked === false && b.law === null && b.top.length === 0 && b.runs === 2 && b.players === 1 && b.recent.length === 3 && b.room === 'pool:sky', b);
b = await boardOf('chat', NOW);
check('a room that keeps no runs, and no law, is no game\'s', b === null, b);

console.log('\na law that rides no ghost');
b = await boardOf('ride', NOW);
check('a law saying \'ghost: none\' beneath its board line is answered ghost: false, its board line read as ever', b && b.ghost === false && b.board === 'RODE, highest first, best per player' && b.source === 'room' && b.top.map((r) => r.name + ' ' + r.score + ' ' + r.slot).join('|') === 'ann 42 1|bob 17 2', b);
check('…and a law that says nothing of a ghost is answered ghost: true, the room\'s runs raced as ways:game-plug 1.34 says', (await boardOf('bats', NOW)).ghost === true && (await boardOf('ghost-wire', NOW)).ghost === true, null);

console.log('\na game of stops');
b = await boardOf('coins', NOW);
check('a law naming its stops is read at its first stop, answered with stop and stops, the day that stop\'s address', b && b.stop && b.stop.at === '1' && b.stop.name === 'The first lantern' && b.stops.map((s) => s.at).join('') === '124' && b.day === '1', b);
check('…its board each player\'s line at that stop in their own mirror, one deep, another stop\'s line left out', b && b.source === 'mirrors' && b.top.map((r) => r.name + ' ' + r.score).join('|') === 'bob 5.1|ann 7.87' && b.runs === 2 && b.players === 2, b && b.top);
check('…and a daily game\'s answer names no stop', !('stop' in (await boardOf('wire', NOW))), null);

console.log('\na page of another family\'s game');
reads = [];
b = await boardOf('fotron-3d', NOW);
check('a law whose room is another family\'s (room: pool:fotron) folds that family\'s mirrors: its board is fotron\'s, highest first', b && b.source === 'mirrors' && b.top.map((r) => r.name + ' ' + r.score).join('|') === 'bob 22|ann 14' && b.players === 2, b && b.top);
check('…answered under its own name, title and page, with the room and the board line its law gives', b && b.game === 'fotron-3d' && b.title === 'Fotron 3D' && b.page === 'https://example.org/fotron-3d' && b.law === 'function:fotron-3d' && b.room === 'pool:fotron' && b.board === 'SCORED, highest first, best per player' && b.ghost === false, b);
check('…a mirror under the page\'s own name read by no board, the family\'s mirrors each read once', !b.top.some((r) => r.name === 'zed') && !reads.includes('fotron-3d:zed') && reads.filter((x) => x === 'fotron:ann').length === 1, reads);
const flat = await boardOf('fotron', NOW);
check('…and the family\'s own name answers the same board', flat && flat.top.map((r) => r.name + ' ' + r.score).join('|') === 'bob 22|ann 14' && flat.room === 'pool:fotron', flat && flat.top);

console.log('\nhow much a game is played: pop and since, for the arcade\'s sorts');
b = await boardOf('spin', NOW);
check('a plugged game counts from its mirrors: every player who ever kept a run, every run at any address, a line that is no run left out', b && b.pop && b.pop.players === 2 && b.pop.runs === 3, b && b.pop);
check('…the week\'s players by their mirror\'s touched stamp, seven days to now', b.pop.week === 1, b.pop);
check('…its tables counted from the index, the room\'s own buffer no table, one of the two in the week', b.pop.tables === 2 && b.pop.tablesWeek === 1, b.pop);
check('…and last the latest of a run and a table: ann\'s run on the 25th, after the table of the 24th', Date.parse(b.pop.last) === Date.parse('2026-10-25T10:00:00Z'), b.pop);
check('…and since is when its law first stood, from the same index read', b.since === '2026-09-01T00:00:00Z', b.since);
b = await boardOf('bats', NOW);
const batRuns = Object.values(BLOCKS['pool:bats']).filter((x) => x && typeof x === 'object' && typeof x['7'] === 'string');
const batNames = new Set(batRuns.map((x) => String(x['1']).replace(/,\s*a (visitor|player)\s*$/i, '').trim()));
const batLast = batRuns.map((x) => x['3']).sort().pop();
check('a game whose mirrors keep no run counts from its room: its run makers, every run, the last run\'s time', b && b.pop && b.pop.players === batNames.size && b.pop.runs === batRuns.length && Date.parse(b.pop.last) === Date.parse(batLast) && b.pop.week <= b.pop.players && b.pop.tables === 0, b && b.pop);
b = await boardOf('sky', NOW);
check('a room with no law is counted from its room too, and names no since', b && b.pop && b.pop.players >= 1 && b.pop.runs >= 2 && b.since === '', b && b.pop);
BLOCKS['pool:junk'] = { _: 'A room whose third field keeps other things.', 1: { _: 'a turn', 1: 'zed, a visitor', 3: 'ffaab8b153414c8c', 7: 'zz1.x' } };
BLOCKS['function:junk'] = { _: 'THE LAW of junk.', 1: 'mode: game', 3: 'room: pool:junk', 4: 'board: TURNS, highest first, best per player', 6: 'page: https://example.org/junk' };
b = await boardOf('junk', NOW);
check('a field that holds no time is passed by: the run counted, its last left empty, never a hash', b && b.pop && b.pop.runs === 1 && b.pop.last === '', b && b.pop);
b = await boardOf('quiet', NOW);
check('a law that keeps no board is still counted for the shelf: its tables, two, one in the week', b && b.none === true && b.pop && b.pop.tables === 2 && b.pop.tablesWeek === 1, b);
const { mirrorsOf } = await import('../api/mirrors.js');
const plain = await mirrorsOf('wire');
check('/api/mirrors\' own answer is as it was: no bornOf unless a caller names blocks', plain && !('bornOf' in plain), plain && Object.keys(plain));

console.log('\nthe door');
let r = await call({ game: 'wire' });
check('GET ?game=wire answers the board, cached for the crowd', r.code === 200 && r.body.game === 'wire' && /max-age=15/.test(r.headers['Vercel-CDN-Cache-Control']), r);
r = await call({ game: 'quiet' });
check('a law that says board: none keeps no board: answered as a game with no law is, 404, with its counts for the shelf', r.code === 404 && r.body.none === true && /keeps no board/.test(r.body.error) && r.body.pop && r.body.pop.tables === 2, r);
r = await call({ game: 'no-such-game' });
check('a game with no law on the beach is not on the shelf', r.code === 404 && /no law for no-such-game/.test(r.body.error), r);
r = await call({ game: 'Wire', extra: '1' });
check('one address per game: anything else is sent back to it', r.code === 308 && r.headers.Location === '/api/board?game=wire', r);
r = await call({ game: 'pool:x' });
check('a name that is not a game\'s is refused', r.code === 400, r);
console.log(pass ? '\ncheck-board passed' : '\ncheck-board FAILED');
process.exit(pass ? 0 : 1);
