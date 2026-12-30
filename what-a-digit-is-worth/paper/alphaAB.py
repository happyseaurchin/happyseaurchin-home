import pickle,numpy as np,glob,math,json,collections
from scipy.optimize import minimize_scalar
D=pickle.load(open('prep.pkl','rb')); need=D['need']; E=np.concatenate([np.load(f) for f in sorted(glob.glob('embp/*.npy'))]); at={x:i for i,x in enumerate(need)}; assert len(E)==len(need)
wl=np.array([max(1,len(D['text'][x].split())) for x in need])*68/47; rng=np.random.default_rng(35256)
def lsm(S,Te): z=S/Te; m=z.max(); return z-m-math.log(np.exp(z-m).sum())
def boot(x,g,n=2000):
    d=collections.defaultdict(list)
    for a,b in zip(x,g): d[b].append(a)
    k=list(d); s=np.array([sum(d[i]) for i in k]); c=np.array([len(d[i]) for i in k]); r=np.random.default_rng(0)
    return np.percentile([(lambda j:s[j].sum()/c[j].sum())(r.integers(len(k),size=len(k))) for _ in range(n)],[2.5,97.5])
fit=lambda g:math.exp(minimize_scalar(lambda x:g(math.exp(x)),bounds=(-6,1),method='bounded').x)
P=np.array([at[x] for x in D['par']]); res={}
QA=D['QA']; bl=[q[0] for q in QA]; ub=sorted(set(bl)); fold={b:int(rng.integers(5)) for b in ub}
qa_t=np.array([at[(n,p[:-1])] if (n,p[:-1]) in at else -1 for n,p in QA]); keep=qa_t>=0; QA=[q for q,k in zip(QA,keep) if k]; bl=[b for b,k in zip(bl,keep) if k]; qa_t=qa_t[keep]; qa_e=E[[at[q] for q in QA]]; print(len(QA),'lines asked about, in',len(set(bl)),'blocks;',len(P),'signposts to draw arms from')
for b in (2,3,5,9,17,35,64,95,128,256,512,1024):
    A=np.empty((len(QA),b),int); A[:,0]=qa_t
    for i in range(len(QA)):
        c=rng.permutation(len(P))[:b+1]; c=[P[x] for x in c if P[x]!=qa_t[i]][:b-1]; A[i,1:]=c
    S=np.einsum('ik,ijk->ij',qa_e,E[A]); out=np.zeros(len(QA))
    for f in range(5):
        tr=[i for i in range(len(QA)) if fold[bl[i]]!=f]; Te=fit(lambda t:-np.mean([lsm(S[i],t)[0] for i in tr]))
        for i in range(len(QA)):
            if fold[bl[i]]==f: out[i]=lsm(S[i],Te)[0]/math.log(2)+math.log2(b)
    ok=(S.argmax(1)==0).mean(); tk=(wl[A].sum(1)+13*b+172).mean(); c=boot(out,bl); res[b]=dict(bits=float(out.mean()),lo=float(c[0]),hi=float(c[1]),H=math.log2(b),right=float(ok),tokens=float(tk),per1000=float(1000*out.mean()/tk))
    print(f'A {b:5d} arms: right {100*ok:.0f} in 100 | {out.mean():.2f} bits [{c[0]:.2f}, {c[1]:.2f}] of {math.log2(b):.2f} | reads {tk:.0f} tokens | {1000*out.mean()/tk:.2f} bits a thousand tokens',flush=True)
json.dump(res,open('alphaA.json','w'))
QB=D['QB']; items=[]
for n,p,c,g,q,ch,gr in QB:
    e=E[at[(n,q)]]; mine=[y for x,y in gr if x==c]
    items.append(dict(b=n,top=E[[at[(n,x)] for x in ch]]@e,tt=ch.index(c),sub=E[[at[(n,y)] for y in mine]]@e,st=mine.index(g),flat=E[[at[(n,y)] for _,y in gr]]@e,ft=[y for _,y in gr].index(g),m=len(gr),
      tw=wl[[at[(n,x)] for x in ch]].sum()+13*len(ch)+172+wl[[at[(n,y)] for y in mine]].sum()+13*len(mine)+172, tf=wl[[at[(n,y)] for _,y in gr]].sum()+13*len(gr)+172))
bl=[i['b'] for i in items]; ub=sorted(set(bl)); fold={b:int(rng.integers(5)) for b in ub}; W=np.zeros(len(items));F=np.zeros(len(items))
for f in range(5):
    tr=[i for i in items if fold[i['b']]!=f]
    T1=fit(lambda t:-np.mean([lsm(i['top'],t)[i['tt']] for i in tr])); T2=fit(lambda t:-np.mean([lsm(i['sub'],t)[i['st']] for i in tr])); Tf=fit(lambda t:-np.mean([lsm(i['flat'],t)[i['ft']] for i in tr]))
    for k,i in enumerate(items):
        if fold[i['b']]==f: W[k]=(lsm(i['top'],T1)[i['tt']]+lsm(i['sub'],T2)[i['st']])/math.log(2)+math.log2(i['m']); F[k]=lsm(i['flat'],Tf)[i['ft']]/math.log(2)+math.log2(i['m'])
wr=np.array([i['top'].argmax()==i['tt'] and i['sub'].argmax()==i['st'] for i in items]); fr=np.array([i['flat'].argmax()==i['ft'] for i in items]); tw=np.array([i['tw'] for i in items]); tf=np.array([i['tf'] for i in items]); M=np.array([i['m'] for i in items]); o={}
print(len(items),'questions in',len(ub),'blocks; the big post has',np.median(M),'arms in the middle and',M.max(),'at the most')
for name,m in [('all',M>0),('4 to 9',M<=9),('10 to 27',(M>9)&(M<=27)),('28 and up',M>27)]:
    if m.sum()<20: continue
    g=[b for b,x in zip(bl,m) if x]; cw,cf,cd=boot(W[m],g),boot(F[m],g),boot((F-W)[m],g)
    o[name]=dict(n=int(m.sum()),arms=float(np.median(M[m])),H=float(np.log2(M[m]).mean()),two=float(W[m].mean()),one=float(F[m].mean()),wr=float(wr[m].mean()),fr=float(fr[m].mean()),tw=float(tw[m].mean()),tf=float(tf[m].mean()),d=[float(x) for x in cd])
    print(f"B {name}: n {m.sum()}, {np.median(M[m]):.0f} arms, {np.log2(M[m]).mean():.2f} to be had | two looks {W[m].mean():.2f} {cw.round(2)}, right {100*wr[m].mean():.0f}, {tw[m].mean():.0f} tokens | one big look {F[m].mean():.2f} {cf.round(2)}, right {100*fr[m].mean():.0f}, {tf[m].mean():.0f} tokens | difference {(F-W)[m].mean():.2f} {cd.round(2)}")
json.dump(o,open('alphaB.json','w'))
