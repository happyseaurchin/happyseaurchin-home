#!/usr/bin/env node
// check-convo-door.mjs — Convo at a community's own door (api/convo.js and convo.html's THE DOOR), offline.
//   node scripts/check-convo-door.mjs
// Proves: at SALT's door every change to the page's head and bar lands once (data-door, the door's voice right after
// theme.js, its icon, its mark beside the recording light, its name in the bar, a title of its own) and nothing of the
// open voice or torus stays; an unknown door is a 404 and the function only answers GET; convo.html picks its beach by
// the door, says where a talk was written by the door, asks a crystal before recording or joining and only the pass
// before deleting, keeps the summaries off at a door, stands down what reaches beyond the door's beach, and gives go the
// door's pages and the reader's rung; and the open page, served as it is, carries none of the door.
import { readFileSync } from 'node:fs';
import handler, { atDoor } from '../api/convo.js';
import { DOORS } from '../api/string.js';

let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const once = (s, x) => s.split(x).length - 1 === 1;

const page = readFileSync(new URL('../convo.html', import.meta.url), 'utf8');
const salt = DOORS.salt, door = atDoor(page, 'salt');

ok(!!salt && salt.beach === 'https://beach.bringingtheflavour.com' && salt.mark && salt.icon, 'the doors are the String’s, SALT’s among them');
ok(once(door, '<html lang="en" class="no-js" data-door="salt">'), 'the page is told its door');
ok(once(door, '<script src="/theme.js"></script>\n<script id="voice" src="https://beach.bringingtheflavour.com/button/voice.js"></script>'), 'the door’s own voice loads in the head, right after theme.js');
ok(once(page, '<script src="/convo-seal.js"></script>') && once(door, '<script src="https://happyseaurchin.com/convo-seal.js"></script>') && !door.includes('src="/convo-seal.js"'), 'what seals a private talk comes from this site by its full address, since the door’s own site serves only theme.js');
ok(once(door, '<link rel="icon" href="https://www.bringingtheflavour.com/favicon.svg" type="image/svg+xml">') && !door.includes('/assets/torus.png'), 'the door’s icon, and no torus');
ok(once(door, salt.mark + '<span class="dot" id="dot"></span>'), 'the door’s mark stands beside the recording light, the light kept');
ok(once(door, '<span class="where">SALT · convo · '), 'the bar opens with the door’s name');
ok(/<title>SALT — convo/.test(door) && /<meta property="og:title" content="SALT — convo/.test(door), 'a title of the door’s own');

function call(query, method = 'GET') {
  return new Promise((done) => {
    const out = { status: 0, headers: {}, body: '' };
    const res = { setHeader(k, v) { out.headers[k.toLowerCase()] = v; }, status(n) { out.status = n; return res; }, send(b) { out.body = b; done(out); return res; }, json(b) { out.body = b; done(out); return res; } };
    handler({ method, query, headers: {} }, res);
  });
}
const served = await call({ door: 'salt' });
ok(served.status === 200 && served.body.includes('data-door="salt"') && /max-age=300/.test(served.headers['vercel-cdn-cache-control'] || ''), 'GET ?door=salt serves the page at SALT’s door, cached five minutes');
ok((await call({ door: 'nowhere' })).status === 404 && (await call({})).status === 404, 'an unknown door, or none, is a 404');
ok((await call({ door: 'salt' }, 'POST')).status === 405, 'GET only');

ok(/const DOOR = DOORS\[document\.documentElement\.getAttribute\('data-door'\) \|\| ''\] \|\| null;/.test(page)
  && /const BEACH = DOOR \? DOOR\.beach : 'https:\/\/beach\.happyseaurchin\.com', WIRE = BEACH \+ '\/\.well-known\/pscale-beach';/.test(page), 'the beach is the door’s, else the open beach');
ok(!/[^'"]happyseaurchin\.com\/convo/.test(page.replace("'happyseaurchin.com/convo'", '')) && page.split("' + WHERE + '").length - 1 >= 12, 'every line saying where a talk was written says the door’s address');
ok(/\$\('go'\)\.onclick = async \(\) => \{\s*if \(REC\)\{ pause\(\); return; \}\s*if \(DOOR && !\(await crystal\(\)\)\) return;/.test(page), 'at a door the button records only for a crystal');
ok(/\$\('join'\)\.onclick = async \(\) => \{ if \(DOOR && !\(await crystal\(\)\)\) return; openJoin\(\); \};/.test(page), 'and a talk is joined only by a crystal');
ok(/\$\('del-go'\)\.onclick = \(\) => \{ if \(keyedIn\(\)\) deleteTalk\(\); \};/.test(page) && /\$\('wd-go'\)\.onclick = \(\) => \{ if \(keyedIn\(\)\) withdrawAll\(\); \};/.test(page), 'deleting and withdrawing ask only the pass');
ok(/const told = r => r\.ticket === false && res\.some\(taken\)/.test(page) && /return w\.ticket === false \? wipe\(block, OWNKEY\) : w;/.test(page)
  && /if \(tree === undefined\) return post\(\{ block, spindle: l\.addr, content: '', secret: OWNKEY \}\);/.test(page), 'a member whose month has stopped still takes a line, their words or a talk away, and is told what the beach did');
ok(/if \(r\.status === 401 && DOOR\)\{ if \(!quiet\) shutOut\(\); throw/.test(page) && /function shutOut\(\)\{ const p = passHere\(\); doorSheet\(p \? 'month' : 'in'/.test(page), 'a refused read tells a member of their month, and anyone else the way in');
ok(/async function crystal\(\)\{[\s\S]{0,260}await askMonth\(\);\s*if \(memberRung\(\) < 1\)\{ doorSheet\('month', p\.name\); return false; \}/.test(page), 'a crystal is a month that runs, asked of the door’s beach');
ok(/let SUMS = !DOOR && store\.get\(SUMKEY\) === 'on';/.test(page) && /function sumsFor\(\)\{ SUMS = !DOOR && /.test(page), 'no summaries on this site’s key at a door');
ok(/html\[data-door\] #ai-open, html\[data-door\] #c-inst,[\s\S]{0,400}\{display:none !important\}/.test(page), 'what reaches beyond the door’s beach stands down, the button and the words that bring an AI in among it');
ok(/\$\('set-ai'\)\.onclick = \(\) => \{ closeSettings\(\); openAis\(\); \};/.test(page) && /DOOR \? 'An AI reads ' \+ DOOR\.name \+ '’s beach only as a member\. '/.test(page), 'and an AI that is a member there is let in from settings');
ok(/siteDoors\(DOOR\s*\? \{ here: 'convo', door: \{ name: DOOR\.name, beach: DOOR\.beach,[\s\S]{0,120}rung: memberRung,/.test(page), 'go is the door’s, with the reader’s rung');
ok(!page.includes('data-door="') && page.includes('<span class="dot" id="dot"></span>') && page.includes('<span class="tag shut" id="go-tag">private</span>'), 'the open page carries none of the door, and its button says private');
ok(/tag\.textContent = shut \? 'private' : DOOR \? DOOR\.name : 'public';/.test(page) && /const privateTalk = words => Object\.assign\(blankTalk\(words\), \{ sealed: true \}\);/.test(page)
  && (page.match(/T = privateTalk\(newWords\(\)\);/g) || []).length === 2 && !/T = blankTalk\(newWords\(\)\)/.test(page), 'every new talk begins private, at a door as in the open, and an open one says whose it is');

console.log(fails ? `\n${fails} FAILED` : '\nall well');
process.exit(fails ? 1 : 0);
