/* /api/alive offline, its two keepers stood in for: what it says of a recording that's there, closed, gone, too big to have been
 * looked through, or whose keeper doesn't answer, and that nobody else is ever asked. Run: node scripts/check-alive.mjs */
const asked = []; let answers = {};
globalThis.fetch = async (u, o) => { asked.push([u, o.method, o.redirect]); const a = answers[Object.keys(answers).find(k => u.includes(k))] || { status: 500 }; if (a.dead) throw new Error('no'); return { status: a.status, headers: new Map(Object.entries(a.h || {})), body: { cancel: async () => {} } }; };
const { default: h, keeper } = await import('../api/alive.js');
const ask = async (u, m = 'GET') => { const out = { h: {} }; const res = { setHeader: (k, v) => { out.h[k] = v; }, status(c) { out.c = c; return res; }, json(b) { out.b = b; return res; }, end() { return res; } }; await h({ method: m, query: { u } }, res); return out; };
const D = 'https://drive.google.com/file/d/1PEcNpQD0TjYK140T39qK8k1blKV-71yX/view', Y = 'https://youtube.com/shorts/BkuQEyCtM-g';
let bad = 0; const say = (n, c) => { console.log(c ? 'ok  ' : 'FAIL', n); if (!c) bad++; };
answers = { usercontent: { status: 200, h: { 'content-type': 'audio/mp4', 'content-length': '323500' } }, oembed: { status: 200 } }; let r = await ask(D); say('a shared file', r.b.state === 'here' && r.b.size === 323500 && r.b.type === 'audio/mp4' && /max-age=300/.test(r.h['Vercel-CDN-Cache-Control'])); say('only its headers, nowhere followed', asked[0][1] === 'HEAD' && asked[0][2] === 'manual');
r = await ask(Y); say('a video', r.b.state === 'here');
answers = { usercontent: { status: 404 }, oembed: { status: 404 } }; say('deleted', (await ask(D)).b.state === 'gone' && (await ask(Y)).b.state === 'gone');
answers = { usercontent: { status: 302, h: { location: 'https://accounts.google.com/v3/signin' } }, oembed: { status: 403 } }; say('no longer shared', (await ask(D)).b.state === 'closed' && (await ask(Y)).b.state === 'closed');
answers = { usercontent: { status: 200, h: { 'content-type': 'text/html; charset=utf-8', 'content-length': '2400' } } }; r = await ask(D); say('too big to have been looked through: there, and no size said', r.b.state === 'here' && !r.b.size);
answers = { usercontent: { dead: 1 } }; r = await ask(D); say('its keeper away', r.b.state === 'unknown' && /max-age=20/.test(r.h['Vercel-CDN-Cache-Control']));
const n = asked.length; for (const u of ['https://example.com/a.mp3', 'http://localhost/x', 'file:///etc/passwd', 'https://drive.google.com/file/d/../../x/view', 'https://evil.com/file/d/1PEcNpQD0TjYK140T39qK8k1blKV-71yX/view', 'https://drive.google.com.evil.com/file/d/1PEcNpQD0TjYK140T39qK8k1blKV-71yX/view']) say('nobody asked about ' + u, (await ask(u)).b.state === 'unknown'); say('and no request made', asked.length === n);
say('GET only', (await ask(D, 'POST')).c === 405); say('the other shapes of a link', keeper('https://drive.google.com/open?id=1PEcNpQD0TjYK140T39qK8k1blKV-71yX').id && keeper('https://youtu.be/BkuQEyCtM-g?t=3').id === 'BkuQEyCtM-g' && keeper('https://www.youtube.com/watch?v=BkuQEyCtM-g&x=1').id === 'BkuQEyCtM-g');
console.log(bad ? `${bad} wrong` : 'all well'); process.exit(bad ? 1 : 0);
