/**
 * /api/alive — whether a recording somebody left a link to is still where they kept it.
 *
 *   GET /api/alive?u=<the link>      a Google Drive file, or a YouTube video
 *       { state, size, type, play, at }
 *         here     it's there, and anybody with the link can have it
 *         closed   it's there, and no longer shared with everybody
 *         gone     there is nothing at that link any more
 *         unknown  couldn't be told: another kind of link, or its keeper didn't answer
 *       size, in bytes, where the keeper says it, so that a page can see whether the recording is still the one that was
 *       left: the line on the beach holds the size and the fingerprint it had then (function:world-premiere 3.2).
 *       play, where the keeper lets any page read the file: the address of the recording itself, so that a page can play
 *       it in a player of its own, straight from its keeper, and take its fingerprint to hold against the line's.
 *
 * The beach carries no sound and no picture: a voice note or a first look is one line, and the recording stays with its
 * person. So the line outlives the recording, and a page asks here as somebody looks (David, 1 January 2027: 'will they
 * show if the attached things are alive/dead … Checks if something's have changed?'). Nothing is kept, and nothing of the
 * recording is read: its keeper is asked for the headers alone. One answer serves everybody for five minutes.
 *
 * Strictly scoped, NOT an open proxy: GET only, two keepers known by name, the address asked for built here from the
 * file's own id, redirects never followed, six seconds.
 */
const HERE = 'https://happyseaurchin.com';
const DRIVE = /^[A-Za-z0-9_-]{15,120}$/, TUBE = /^[A-Za-z0-9_-]{6,20}$/;

/* which keeper, and the recording's id there */
export function keeper(u) {
  let x; try { x = new URL(String(u)); } catch { return null; }
  if (!/^https?:$/.test(x.protocol)) return null;
  const host = x.hostname.toLowerCase().replace(/^www\.|^m\./, '');
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const id = (/\/file\/d\/([^/]+)/.exec(x.pathname) || [])[1] || x.searchParams.get('id') || '';
    return DRIVE.test(id) ? { at: 'drive', id } : null;
  }
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? x.pathname.slice(1) : x.searchParams.get('v') || (/^\/(?:shorts|embed|live)\/([^/?]+)/.exec(x.pathname) || [])[1] || '';
    return TUBE.test(id) ? { at: 'youtube', id } : null;
  }
  return null;
}

async function ask(url, method) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 6000);
  try {
    const r = await fetch(url, { method, redirect: 'manual', signal: ac.signal, headers: { 'User-Agent': 'happyseaurchin.com/api/alive', Origin: HERE, ...(method === 'GET' ? { Range: 'bytes=0-0' } : {}) } });
    const h = (k) => r.headers.get(k) || '';
    const out = { status: r.status, type: h('content-type').split(';')[0], length: h('content-length'), range: h('content-range'), to: h('location'), lets: h('access-control-allow-origin') };
    try { await r.body?.cancel(); } catch { /* nothing more of it is read */ }
    return out;
  } finally { clearTimeout(t); }
}

/* Drive hands a shared file to anybody, says 404 for one that's deleted, and sends whoever asks for one that isn't shared to
 * its sign-in page. A file too big for it to have looked through is answered with a page of its own, which is there too */
async function drive(id) {
  const direct = `https://drive.usercontent.google.com/download?id=${id}&export=download`;
  let r = await ask(direct, 'HEAD');
  if (r.status === 405 || r.status === 501) r = await ask(direct, 'GET');
  if (r.status === 200 || r.status === 206) {
    const html = /^text\/html/.test(r.type), size = html ? 0 : Number((/\/(\d+)$/.exec(r.range) || [])[1] || (r.status === 200 ? r.length : 0)) || 0;
    const reads = !html && (r.lets === '*' || r.lets === HERE);
    return { state: 'here', size, type: html ? '' : r.type, ...(reads ? { play: direct } : {}) };
  }
  if (r.status === 404 || r.status === 410) return { state: 'gone' };
  if (r.status === 401 || r.status === 403) return { state: 'closed' };
  if (r.status >= 300 && r.status < 400) return { state: /accounts\.google\.com|ServiceLogin|signin/.test(r.to) ? 'closed' : 'here' };
  return { state: 'unknown', status: r.status };
}
/* YouTube's own card for a video: none for one that's deleted, and a refusal for a private one */
async function youtube(id) {
  const r = await ask(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`, 'GET');
  if (r.status === 200 || r.status === 206) return { state: 'here' };
  if (r.status === 404 || r.status === 400) return { state: 'gone' };
  if (r.status === 401 || r.status === 403) return { state: 'closed' };
  return { state: 'unknown', status: r.status };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  const u = String((req.query || {}).u || '').slice(0, 600);
  if (!u) return res.status(400).json({ error: 'u is the link to look at' });
  const k = keeper(u), at = new Date().toISOString();
  if (!k) return res.status(200).json({ state: 'unknown', why: 'only a Google Drive file or a YouTube video can be looked at here', at });
  let out; try { out = k.at === 'drive' ? await drive(k.id) : await youtube(k.id); } catch { out = { state: 'unknown' }; }
  res.setHeader('Vercel-CDN-Cache-Control', out.state === 'unknown' ? 'max-age=20' : 'max-age=300');
  return res.status(200).json({ ...out, at });
}
