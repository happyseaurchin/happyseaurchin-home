# E2: one look at a post with b arms on WordNet (a line's own parent among other parents, from anywhere). E3: WordNet's own forks, and where another reader goes wrong.
import sys,json,math,collections,random,time,numpy as np
sys.path.insert(0,'/home/claude/ctx/work'); sys.path.insert(0,'/home/claude/ctx/paper')
from scipy.optimize import minimize_scalar
from wn import *
S=load(); ids=json.load(open('wn_ids.json')); X=np.load('wn_line.npy'); at={o:i for i,o in enumerate(ids)}; PATH={o:path(S,o) for o in ids}; K=collections.defaultdict(list)
for o in ids:
    if S[o]['up']: K[S[o]['up']].append(o)
rng=np.random.default_rng(35256); R=random.Random(35256)
grp=lambda o:PATH[o][3] if len(PATH[o])>3 else o
def lsm(s,T): z=s/T; m=z.max(); return z-m-math.log(np.exp(z-m).sum())
def boot(x,g,n=2000):
    d=collections.defaultdict(list)
    for a,b in zip(x,g): d[b].append(a)
    k=list(d); s=np.array([sum(d[i]) for i in k]); c=np.array([len(d[i]) for i in k]); r=np.random.default_rng(0)
    return np.percentile([(lambda j:s[j].sum()/c[j].sum())(r.integers(len(k),size=len(k))) for _ in range(n)],[2.5,97.5])
fit=lambda g:math.exp(minimize_scalar(lambda x:g(math.exp(x)),bounds=(-6,1),method='bounded').x)
ntok=lambda o:len(line(S[o]).split())*1.45       # about as many tokens as Qwen3 makes of a definition; checked below
# E2
par=[o for o in ids if o in K]; P=np.array([at[o] for o in par]); cand=[o for o in ids if len(PATH[o])>=4 and not S[o]['inst'] and len(S[o]['d'].split())>=5]
by=collections.defaultdict(list)
for o in cand: by[grp(o)].append(o)
gs=sorted(by); R.shuffle(gs); [R.shuffle(by[g]) for g in gs]; Q=[by[g][r] for r in range(max(map(len,by.values()))) for g in gs if len(by[g])>r][:1500]; bl=[grp(o) for o in Q]; ub=sorted(set(bl)); fold={b:int(rng.integers(5)) for b in ub}
qe=X[[at[o] for o in Q]]; qt=np.array([at[S[o]['up']] for o in Q]); wl=np.array([ntok(o) for o in ids]); print(len(Q),'lines,',len(ub),'groups,',len(P),'posts to draw from',flush=True); res={}
for b in (2,3,5,9,17,35,64,95,128,256,512,1024):
    A=np.empty((len(Q),b),int); A[:,0]=qt
    for i in range(len(Q)):
        c=rng.permutation(len(P))[:b+1]; A[i,1:]=[P[x] for x in c if P[x]!=qt[i]][:b-1]
    s=np.einsum('ik,ijk->ij',qe,X[A]); out=np.zeros(len(Q))
    for f in range(5):
        tr=[i for i in range(len(Q)) if fold[bl[i]]!=f]; T=fit(lambda t:-np.mean([lsm(s[i],t)[0] for i in tr]))
        for i in range(len(Q)):
            if fold[bl[i]]==f: out[i]=lsm(s[i],T)[0]/math.log(2)+math.log2(b)
    tk=(wl[A].sum(1)+13*b+172).mean(); c=boot(out,bl); res[b]=dict(bits=float(out.mean()),lo=float(c[0]),hi=float(c[1]),H=math.log2(b),right=float((s.argmax(1)==0).mean()),tokens=float(tk),per1000=float(1000*out.mean()/tk))
    print(f"E2 {b:5d} arms: right {100*res[b]['right']:.0f} | {out.mean():.2f} bits [{c[0]:.2f}, {c[1]:.2f}] of {math.log2(b):.2f} | {tk:.0f} tokens | {res[b]['per1000']:.2f} a thousand",flush=True)
json.dump(res,open('e2_wn.json','w'))
# E3
def under(o):
    out=[];st=[o]
    while st:
        x=st.pop()
        for y in K.get(x,[]): out.append(y); st.append(y)
    return out
F=[]
for o in par:
    opts=[c for c in K[o] if K.get(c)]
    if 2<=len(opts)<=9 and len(PATH[o])>=3: F.append((o,opts))
R.shuffle(F); print(len(F),'forks of 2 to 9 arms with something beneath each'); Qs=[]
for k,(o,opts) in enumerate(F[:700]):
    for j,c in enumerate(opts): Qs.append(dict(fork=k,parent=o,opts=opts,true=j,line=R.choice(under(c))))
R.shuffle(Qs); Qs=Qs[:3000]
sc=[]; M=[]
for q in Qs:
    e=X[at[q['line']]]; r=X[at[q['parent']]]; O=X[[at[c] for c in q['opts']]]; sc.append(O@e); st=(O-r)@(e-r); M.append(st[q['true']]-max(v for j,v in enumerate(st) if j!=q['true']))
bl=[grp(q['line']) for q in Qs]; ub=sorted(set(bl)); fold={b:int(rng.integers(5)) for b in ub}; out=np.zeros(len(Qs))
for f in range(5):
    tr=[i for i in range(len(Qs)) if fold[bl[i]]!=f]; T=fit(lambda t:-np.mean([lsm(sc[i],t)[Qs[i]['true']] for i in tr]))
    for i in range(len(Qs)):
        if fold[bl[i]]==f: out[i]=lsm(sc[i],T)[Qs[i]['true']]/math.log(2)+math.log2(len(sc[i]))
H=np.array([math.log2(len(s)) for s in sc]); ok=np.array([s.argmax()==q['true'] for s,q in zip(sc,Qs)]); c=boot(out,bl); print(f'E3 likeness model: {len(Qs)} questions, right {100*ok.mean():.0f}, {out.mean():.2f} bits [{c[0]:.2f}, {c[1]:.2f}] of {H.mean():.2f}',flush=True)
for q,m in zip(Qs,M): q['m']=float(m)
json.dump(Qs,open('e3_wn_q.json','w')); json.dump(dict(n=len(Qs),right=float(ok.mean()),bits=float(out.mean()),lo=float(c[0]),hi=float(c[1]),H=float(H.mean())),open('e3_wn_like.json','w'))
