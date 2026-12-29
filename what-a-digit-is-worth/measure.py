#!/usr/bin/env python3
"""measure.py: what a walk and a bond are worth to a reader, in bits. Goes with https://happyseaurchin.com/what-a-digit-is-worth

  pip install llama-cpp-python numpy
  python3 measure.py walk --model Qwen3-8B-Q4_K_M.gguf --gpu 99      # the 172 lines, five things in front of each
  python3 measure.py bond --model Qwen3-8B-Q4_K_M.gguf --gpu 99      # the 165 pairs
  python3 measure.py arms --model Qwen3-8B-Q4_K_M.gguf --gpu 99      # what one look tells it, from 2 arms to 35 (--arms 256 for more)

It reads items.json from beside it, and the words from the beach. It reads and never writes to the beach. A line whose words
have changed since 29 December 2026 is left out, and counted. Any Qwen3 has the same tokens as the 0.6B that was used that day,
so its numbers can be laid straight beside the ones in items.json. Another family's can too, but it counts tokens its own way.
"""
import argparse, collections, ctypes, hashlib, json, math, os, random, sys, time, urllib.parse, urllib.request
import numpy as np
A = argparse.ArgumentParser(); A.add_argument('what', choices=['walk', 'bond', 'arms']); A.add_argument('--model', required=True); A.add_argument('--gpu', type=int, default=0); A.add_argument('--threads', type=int, default=os.cpu_count()); A.add_argument('--n', type=int, default=0); A.add_argument('--arms', type=int, default=35); A.add_argument('--out', default=''); a = A.parse_args()
import llama_cpp as L
L.llama_backend_init(); _q = L.llama_log_callback(lambda *x: None); L.llama_log_set(_q, ctypes.c_void_p(0))
mp = L.llama_model_default_params(); mp.n_gpu_layers = a.gpu; M = L.llama_model_load_from_file(a.model.encode(), mp)
cp = L.llama_context_default_params(); cp.n_ctx = 2560; cp.n_batch = 2048; cp.n_ubatch = 512; cp.n_threads = cp.n_threads_batch = a.threads
C = L.llama_init_from_model(M, cp); V = L.llama_model_get_vocab(M); NV = L.llama_vocab_n_tokens(V); MEM = L.llama_get_memory(C); B = L.llama_batch_init(2048, 0, 1); T = 48

def tok(s, special=False):
    b = s.encode(); n = len(b) + 8; arr = (L.llama_token * n)(); k = L.llama_tokenize(V, b, len(b), arr, n, False, special); return list(arr[:k])
START = tok('<|endoftext|>', True); START = START if len(START) == 1 else [L.llama_vocab_bos(V)]
NL = tok('\n'); state = []
def logp(context, target):
    """log2 P(target | context): lists of tokens, with the start of a document put before them"""
    global state
    full = START + context; k = 0
    while k < min(len(full), len(state)) and full[k] == state[k]: k += 1
    k = min(k, len(full) - 1); L.llama_memory_seq_rm(MEM, 0, k, -1); state = state[:k]
    ids = full[k:] + target; first = len(full) - k - 1; out = 0.0; i0 = 0
    while i0 < len(ids):
        part = ids[i0:i0 + 512]; B.n_tokens = len(part)
        for i, t in enumerate(part):
            j = i0 + i; B.token[i] = t; B.pos[i] = len(state) + i; B.n_seq_id[i] = 1; B.seq_id[i][0] = 0; B.logits[i] = 1 if first <= j < first + len(target) else 0
        assert L.llama_decode(C, B) == 0
        for i in range(len(part)):
            j = i0 + i
            if first <= j < first + len(target):
                z = np.ctypeslib.as_array(L.llama_get_logits_ith(C, i), shape=(NV,)).astype(np.float64); m = z.max(); out += (z[target[j - first]] - m - math.log(np.exp(z - m).sum())) / math.log(2)
        state = state + part; i0 += len(part)
    L.llama_memory_seq_rm(MEM, 0, len(full), -1); state = state[:len(full)]; return out

BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach?block='; HELD = {}
def block(name):
    if name not in HELD:
        try: HELD[name] = json.load(urllib.request.urlopen(BEACH + urllib.parse.quote(name, safe=''), timeout=40))
        except Exception as e: HELD[name] = None; print('  not read:', name, e, file=sys.stderr)
        time.sleep(.15)
    return HELD[name]
def words(name, at):
    n = block(name)
    for d in ('' if at == '0' else at): n = n.get(d) if isinstance(n, dict) else None
    while isinstance(n, dict): n = n.get('_')
    return n if isinstance(n, str) else None
h = lambda s: hashlib.sha256(s.encode()).hexdigest()[:10]
above = lambda at: ['0'] + [at[:i] for i in range(1, len(at))]
join = lambda vs: [t for v in vs for t in tok(v) + NL]
def spread(x, g, n=4000):
    d = collections.defaultdict(list)
    for v, k in zip(x, g): d[k].append(v)
    ks = list(d); s = np.array([sum(d[k]) for k in ks]); c = np.array([len(d[k]) for k in ks]); r = np.random.default_rng(0)
    return np.percentile([(lambda i: s[i].sum() / c[i].sum())(r.integers(len(ks), size=len(ks))) for _ in range(n)], [2.5, 97.5]).round(1)

I = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'items.json'))); R = []; gone = 0
if a.what == 'walk':
    for q in I['walks'][:a.n or None]:
        line = words(q['block'], q['at']); anc = [words(q['block'], p) for p in above(q['at'])]
        same = [words(q['block'], p) for p in q['same']]; other = [words(b, p) for b, at in q['other'] for p in above(at)]
        if not line or h(line) != q['line'] or None in anc or h('\n'.join(anc)) != q['walk'] or None in same or None in other: gone += 1; continue
        t = tok(line)[:T]; W = len(join(anc)); none = logp([], t); f = lambda c: round(logp(c, t) - none, 1)
        R.append(dict(block=q['block'], at=q['at'], was=q['bits'], bits=dict(walk=f(join(anc)), above=f(join(anc[:-1])), parent=f(join(anc[-1:])), upside_down=f(join(anc[::-1])), same=f(join(same)[:W]), other=f(join(other)[:W]))))
        if len(R) % 20 == 0: print(len(R), {k: round(float(np.mean([r['bits'][k] for r in R])), 1) for k in R[0]['bits']}, flush=True)
    g = [r['block'] for r in R]
    for k in R[0]['bits']: x = [r['bits'][k] for r in R]; print(f'{k:12s} {np.mean(x):6.1f} {spread(x, g)}' + (f"   the 0.6B, same lines: {np.mean([r['was'][k] for r in R]):.1f}" if k in R[0]['was'] else ''))
    for k in ('same', 'other', 'upside_down'): x = [r['bits']['walk'] - r['bits'][k] for r in R]; print(f'the walk over {k}: {np.mean(x):.1f} {spread(x, g)}, in {100 * np.mean([v > 0 for v in x]):.0f} lines of 100')
elif a.what == 'bond':
    for q in I['bonds'][:a.n or None]:
        fam, hand = q['family'], q['hand']                           # where somebody's name would stand there's a fingerprint, found again among the beach's own names
        if 'sha256:' in fam + hand and not HELD.get(''): HELD[''] = json.load(urllib.request.urlopen(BEACH.split('?')[0], timeout=90))
        if fam.startswith('sha256:'): fam = next((n[6:] for n in HELD['']['blocks'] if n.startswith('spine:') and h(n[6:]) == fam[7:]), '')
        if hand.startswith('sha256:'): hand = next((n[len(fam) + 1:] for n in HELD['']['blocks'] if n.startswith(fam + ':') and h(n[len(fam) + 1:]) == hand[7:]), '')
        line, own, else_ = words(fam + ':' + hand, q['at']), words('spine:' + fam, q['at']), words('spine:' + fam, q['instead'])
        if not line or not own or not else_ or h(line) != q['line']: gone += 1; continue
        t = tok(line)[:T]; s = tok(own)[:160]; o = tok(else_)[:len(s)]; R.append(dict(family=q['family'], hand=q['hand'], at=q['at'], was=q['bits'], bits=round(logp(s + NL, t) - logp(o + NL, t), 1)))
        if len(R) % 20 == 0: print(len(R), round(float(np.mean([r['bits'] for r in R])), 1), flush=True)
    for who in ('all', 'people', 'keel', 'weft'):
        x = [r for r in R if who in ('all', r['hand']) or (who == 'people' and r['hand'] not in ('keel', 'weft'))]
        if x: v = [r['bits'] for r in x]; print(f"{who:15s} {len(x):4d} pairs {np.mean(v):6.1f} bits {spread(v, [r['family'] for r in x])}, there in {100 * np.mean([y > 0 for y in v]):.0f} of 100   the 0.6B, same pairs: {np.mean([r['was'] for r in x]):.1f}")
else:                                                                # which voice does this line stand under? The line's own parent, among others from anywhere
    random.seed(256); pool = [(q['block'], q['at']) for q in I['walks']]; S = []; voices = []
    def forks(n, p=''):                                              # every voice with something beneath it, in the blocks these lines come from
        for d in '123456789':
            if isinstance(n.get(d), dict):
                if any(k != '_' for k in n[d]) and isinstance(n[d].get('_'), str) and len(n[d]['_'].split()) > 4: voices.append(n[d]['_'])
                forks(n[d], p + d)
    for b in sorted({b for b, at in pool}):
        if isinstance(block(b), dict): forks(block(b))
    print(len(voices), 'voices to draw from', flush=True)
    for b, at in random.sample(pool, a.n or 60):
        line, own = words(b, at), words(b, at[:-1])
        if not line or not own: gone += 1; continue
        t = tok(line)[:T]; arms = [own] + random.sample([v for v in voices if v != own], a.arms - 1)
        S.append([logp(tok(v)[:120] + NL, t) for v in arms])
        if len(S) % 10 == 0: print(len(S), flush=True)
    S = np.array(S); fold = np.arange(len(S)) % 2
    def score(x, b, u): z = x[:, :b] / u; m = z.max(1, keepdims=True); return math.log2(b) + z[:, 0] - m[:, 0] - np.log2(np.exp2(z - m).sum(1))
    for b in [b for b in (2, 3, 5, 9, 17, 35, 64, 95, 128, 256, 512) if b <= a.arms]:
        got = np.empty(len(S))
        for f in (0, 1):                                             # one temperature, fitted on the other half
            u = max((1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32), key=lambda u: score(S[fold != f], b, u).mean()); got[fold == f] = score(S[fold == f], b, u)
        lo, hi = spread(got, range(len(got))); print(f'{b:3d} arms: right {100 * np.mean(S[:, :b].argmax(1) == 0):.0f} of 100, {got.mean():.2f} bits [{lo}, {hi}] of {math.log2(b):.2f}'); R.append(dict(arms=b, right=round(float(np.mean(S[:, :b].argmax(1) == 0)), 3), bits=round(float(got.mean()), 2)))
print(len(R), 'measured,', gone, 'left out'); 
if a.out: json.dump(R, open(a.out, 'w'))
