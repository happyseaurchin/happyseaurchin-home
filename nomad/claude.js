/* claude.js — NOMAD's doors inside a Claude artifact, where every player is on their own Claude plan: nobody holds a key and
 * nobody is billed for anybody else. A page there may reach no other site, so the beach's part is played by the artifact's own
 * shared store (db), the phone-to-phone room by its live room (room), and the mind is the viewer's own Claude (sample, through
 * doors.js mind 'claude'). The world comes with the page, as the blocks it was built from (scripts/build-nomad-artifact.mjs).
 *
 *   NomadClaude.wire(world, home)   read, write, append as doors.js has them; one hand at a time on a block, by a short lease,
 *                                   which is also how one weaving of a window is claimed. Where the store will not take a
 *                                   viewer's writes (somebody outside the owner's organization) the table is theirs alone,
 *                                   for as long as the page is open.
 *   NomadClaude.people(on)          the others here now, a named room a place
 *
 * What the artifact must declare: { sample: {}, db: {}, room: { topics: { nomad: 'interact' } } }. */
(function (root) {
  'use strict';
  const N = root.Nomad, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), copy = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  const name = (block) => 'blocks/' + encodeURIComponent(block).replace(/%/g, '~');

  function wire(world, home) {
    const alone = new Map(), holder = Math.random().toString(36).slice(2); let store;
    /** The shared store, tried once with a write of my own: a viewer it refuses plays on this page alone. */
    const shared = () => store || (store = (async () => {
      const db = root.claude && await Promise.race([root.claude.use('db'), wait(9000).then(() => null)]); if (!db) return null;
      return db.doc('open/' + holder).set({ at: Date.now() }).then(() => { db.doc('open/' + holder).delete().catch(() => {}); return db; }, () => null);
    })());
    const load = async (block) => { const db = await shared(); if (!db) return copy(alone.get(block)) || null; const s = await db.doc(name(block)).get(); return s.exists ? JSON.parse(s.data().json) : null; };
    const save = async (block, x) => { const db = await shared(); if (!db) { alone.set(block, copy(x)); return; } await db.doc(name(block)).set({ json: JSON.stringify(x), at: Date.now() }); };
    /** Hold the blocks, one hand at a time, for the length of one change. */
    async function hold(blocks, change) {
      const db = await shared();
      if (db) for (const b of blocks) for (let i = 0; ; i++) { const r = await db.doc(name(b)).acquire({ holder, ttlMs: 2500 }); if (r.acquired) break; if (i > 14) return { ok: false, error: 'somebody else is writing here' }; await wait(200 + Math.random() * 250); }
      try { return await change(); } catch (e) { return { ok: false, error: (e && e.message) || 'the table did not take it' }; }
    }
    // a stored block is { b: the block, k: a print of the key that latches it, w: the windows already woven }. Whoever can open the
    // page can read its store, so a key itself is never kept there; a table begun before this was so is put right as it is written.
    const print = async (block, key) => 'p' + [...new Uint8Array(await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${block}\n${key}`)))].map((n) => n.toString(16).padStart(2, '0')).join('');
    const mine = async (x, block, secret) => { if (!x || !x.k) return true; if (!secret) return false; const p = await print(block, secret); if (x.k === secret) x.k = p; return x.k === p; };
    return {
      async read(base, block) { if (base !== home) return copy(world[`${base}|${block}`]) || null; const x = await load(block); return x ? x.b : null; },
      write: (base, body) => hold([body.block], async () => {
        const x = await load(body.block);
        if (!(await mine(x, body.block, body.secret))) return { ok: false, error: 'that key does not open it', code: 'lock_required' };
        if (x && !body.spindle && !body.confirm) return { ok: false, error: 'it stands already', code: 'confirm_required' };
        const y = x || { b: { _: '' } };
        if (body.content !== undefined) { if (body.spindle) N.put(y.b, body.spindle, body.content); else y.b = body.content; }
        if (body.new_lock) y.k = await print(body.block, body.new_lock);
        await save(body.block, y); return { ok: true };
      }),
      append: (base, body) => { const liquid = 'liquid:' + body.block, claim = body.resolve_window; return hold(claim ? [body.block, liquid] : [body.block], async () => {
        const x = (await load(body.block)) || { b: { _: body.block } };
        if (!(await mine(x, body.block, body.secret))) return { ok: false, error: 'that key does not open it', code: 'lock_required' };
        let cleared;
        if (claim) {
          if ((x.w || []).includes(claim)) return { ok: false, code: 'window_already_resolved' };
          const l = await load(liquid);
          if (l && N.entries(l.b).some((e) => e.e['6'] && e.e['6'] > body.resolve_seen)) return { ok: false, code: 'window_moved' };
          x.w = [...(x.w || []), claim].slice(-40); cleared = l ? l.b : {};
        }
        const r = N.add(x.b, body.content); x.b = r.b;
        await save(body.block, x); if (claim) await save(liquid, { b: { _: 'the window' } });
        // a document here holds about 250 KB, so a record is called full well before a beach's would be
        return { ok: true, slot: r.slot, floor: JSON.stringify(x).length > 180000 ? 4 : r.floor, ...(cleared ? { cleared } : {}) };
      }); },
    };
  }

  function people(on) {
    let room = null, turn = 0; const here = {}, me = () => ((room && room.peers().find((p) => p.sameTab)) || {}).peer || null;
    return {
      async join(word) {
        const n = ++turn, lobby = root.claude && await root.claude.use('room'); if (!lobby || n !== turn) return { ok: false };
        await this.leave(); const r = await lobby.join(word).catch(() => null); if (!r || n !== turn) return { ok: false }; room = r;
        r.on('nomad', (m) => { if (m.sameTab) return; const d = m.data || {}; if (!d.kind || (d.to && d.to !== me())) return; if (d.kind === 'hello-nomad') here[m.peer] = { ...d.body, id: m.peer }; on(d.kind, d.body, { id: m.peer, name: (here[m.peer] || {}).as || '' }); }, () => {});
        r.onPeers((c) => { c.left.forEach((p) => { const was = here[p.peer]; delete here[p.peer]; on('gone', was || {}); }); if (c.joined.some((p) => !p.sameTab)) on('peer', {}); }, () => {});
        return { ok: true };
      },
      async leave() { const r = room; room = null; Object.keys(here).forEach((k) => delete here[k]); if (r) await r.leave().catch(() => {}); },
      /** One message here holds 4 KB: a longer moment is announced, and read from the table. */
      send(kind, body, o) { if (!room) return; const d = { kind, body, ...(o && o.to ? { to: o.to } : {}) }; room.emit('nomad', JSON.stringify(d).length > 3600 && kind === 'landed' ? { kind, body: { slot: body.slot, place: body.place } } : d).catch(() => {}); },
      here: () => { const ids = new Set(room ? room.peers().map((p) => p.peer) : []); return Object.values(here).filter((p) => ids.has(p.id)); },
      id: me,
    };
  }
  root.NomadClaude = { wire, people };
})(typeof globalThis !== 'undefined' ? globalThis : this);
