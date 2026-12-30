import json,numpy as np,collections,sys,os
def boot(x,g,n=4000):
    d=collections.defaultdict(list)
    for a,b in zip(x,g): d[b].append(a)
    k=list(d); s=np.array([sum(d[i]) for i in k]); c=np.array([len(d[i]) for i in k]); r=np.random.default_rng(0)
    return np.percentile([(lambda j:s[j].sum()/c[j].sum())(r.integers(len(k),size=len(k))) for _ in range(n)],[2.5,97.5])
def run(fn):
    if not os.path.exists(fn): return None
    R=[json.loads(l) for l in open(fn)]
    mf=fn.replace('e1_','e1mix_')
    if os.path.exists(mf):
        mx={json.loads(l)['i']:json.loads(l)['mix'] for l in open(mf)}
        if all(r['i'] in mx for r in R): [r['s'].__setitem__('mix',mx[r['i']]) for r in R]
        else: print('mix so far',len(mx),'of',len(R))
    if not R: return None
    g=[str(r['home'])+(str(r['i']) if 'wn' in fn else '') for r in R]; A=list(R[0]['s']); base=np.array([r['s']['nothing'] for r in R]); D={a:np.array([r['s'][a] for r in R])-base for a in A}; out=dict(n=len(R),groups=len(set(g)),W=float(np.median([r['W'] for r in R])),wp=float(np.median([r['wp'] for r in R])),depth=float(np.median([r['depth'] for r in R])),tokens=float(np.mean([r['n'] for r in R])),base=float(-base.mean()),arms={},walk_over={})
    for a in A:
        if a=='nothing': continue
        c=boot(D[a],g); out['arms'][a]=[float(D[a].mean()),float(c[0]),float(c[1])]
        if a=='mix' or 'mix' not in D: pass
        else: d=D['mix']-D[a]; c2=boot(d,g); out.setdefault('mix_over',{})[a]=[float(d.mean()),float(c2[0]),float(c2[1]),float((d>0).mean())]
        if a!='walk': d=D['walk']-D[a]; c=boot(d,g); out['walk_over'][a]=[float(d.mean()),float(c[0]),float(c[1]),float((d>0).mean())]
    print(fn,{k:(round(v,1) if isinstance(v,float) else v) for k,v in out.items() if k not in('arms','walk_over','mix_over')})
    if 'mix_over' in out: print('   half and half over',{a:[round(x,1) for x in v[:3]] for a,v in out['mix_over'].items()})
    for a,v in sorted(out['arms'].items(),key=lambda x:-x[1][0]): w=out['walk_over'].get(a); print(f"   {a:12s} {v[0]:6.1f} [{v[1]:.1f}, {v[2]:.1f}]"+(f"   the walk over it {w[0]:6.1f} [{w[1]:.1f}, {w[2]:.1f}], ahead in {100*w[3]:.0f} of 100" if w else ''))
    return out
if __name__=='__main__': json.dump({k:run(f'e1_{k}.jsonl') for k in('beach','beach_whole','wn','wn_whole')},open('e1.json','w'),indent=1)
