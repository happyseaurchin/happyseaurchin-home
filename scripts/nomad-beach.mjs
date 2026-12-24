// nomad-beach.mjs — a small beach in memory for NOMAD's offline checks (check-nomad.mjs, check-nomad-scale.mjs): it keeps the
// wire's rules the engine leans on, append and supernest, one weaving of a window, a latch, and counts what is written where.
import { createRequire } from 'node:module';
const N = createRequire(import.meta.url)('../nomad/engine.js');
export function beach() {
  const B = {}, L = {}, claims = {};
  const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  const K = (base, block) => base + '|' + block;
  return {
    B, L, reads: 0, writes: 0, at: {},
    async read(base, block) { this.reads++; return clone(B[K(base, block)]) ?? null; },
    async write(base, body) {
      this.writes++; this.at[body.block] = (this.at[body.block] || 0) + 1;
      const k = K(base, body.block);
      if (L[k] && L[k] !== body.secret) return { ok: false, status: 403, error: 'secret does not match', code: 'lock_required' };
      if (body.content !== undefined) {
        if (!body.spindle) { if (B[k] && !body.confirm) return { ok: false, status: 400, code: 'confirm_required' }; B[k] = clone(body.content); } else { B[k] = B[k] || { _: body.block }; N.put(B[k], body.spindle, clone(body.content)); }
      }
      if (body.new_lock) L[k] = body.new_lock;
      return { ok: true, status: 200 };
    },
    async append(base, body) {
      this.writes++; this.at[body.block] = (this.at[body.block] || 0) + 1;
      const k = K(base, body.block); let cleared;
      if (L[k] && L[k] !== body.secret) return { ok: false, status: 403, code: 'lock_required' };
      if (body.resolve_window) {
        const lk = K(base, 'liquid:' + body.block), liquid = B[lk] || {};
        if (Object.entries(liquid).some(([d, s]) => d !== '_' && N.isNode(s) && s['6'] && s['6'] > body.resolve_seen)) return { ok: false, status: 409, code: 'window_moved' };
        const c = k + '|' + body.resolve_window;
        if (claims[c]) return { ok: false, status: 409, code: 'window_already_resolved' };
        claims[c] = 1; cleared = clone(liquid); B[lk] = { _: 'the window' };
      }
      const { b, slot, floor } = N.add(B[k] || { _: body.block }, clone(body.content)); B[k] = b;
      return { ok: true, status: 200, slot, floor, ...(cleared ? { cleared } : {}) };
    },
  };
}
