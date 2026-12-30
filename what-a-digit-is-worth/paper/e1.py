# E1. What should stand in front of a line? The same number of tokens each time: the walk above it, other lines, or lines that a search picks by the line's title.
# The reader is given the title in every arm, and scored on the tokens that follow it.
import sys,re,json,random,time,collections,math,numpy as np
sys.path.insert(0,'/home/claude/ctx/work'); sys.path.insert(0,'/home/claude/ctx/paper')
which=sys.argv[1]; WHOLE=which.endswith('_whole'); which=which.replace('_whole',''); NMAX=int(sys.argv[2]); LIM=float(sys.argv[3]) if len(sys.argv)>3 else 1e9
from lm2 import tok,logp
from embed import emb
rng=random.Random(20261230); NL=tok('\n'); WORD=re.compile(r"[a-z0-9]+")
def words(s): return WORD.findall(s.lower())
class BM25:
    def __init__(s,docs,k1=1.2,b=.75):
        s.k1,s.b=k1,b; s.n=len(docs); s.len=np.array([len(d) for d in docs],float); s.avg=s.len.mean(); s.post=collections.defaultdict(list)
        for i,d in enumerate(docs):
            for w,c in collections.Counter(d).items(): s.post[w].append((i,c))
    def score(s,q):
        out=np.zeros(s.n)
        for w in set(q):
            p=s.post.get(w)
            if not p: continue
            idf=math.log(1+(s.n-len(p)+.5)/(len(p)+.5)); ix=np.array([i for i,_ in p]); c=np.array([c for _,c in p],float)
            out[ix]+=idf*c*(s.k1+1)/(c+s.k1*(1-s.b+s.b*s.len[ix]/s.avg))
        return out
def grams(s,n=8):
    w=words(s); return {tuple(w[i:i+n]) for i in range(len(w)-n+1)} or {tuple(w)}
if which=='beach':
    from corpus import *
    import pickle,glob
    T=trees(); D=pickle.load(open('/home/claude/ctx/work/all.pkl','rb')); keys=D['keys']; X=np.concatenate([np.load(f) for f in sorted(glob.glob('/home/claude/ctx/work/emball/*.npy'))]); assert len(X)==len(keys)
    keep=[i for i,(n,p) in enumerate(keys) if n in T]; ids=[keys[i] for i in keep]; X=X[keep]; TXT=[D['text'][k] for k in ids]
    def head(v): w=v.split(' '); return ' '.join(w[:8]),' '+' '.join(w[8:])
    home=[n for n,p in ids]; cand=[]
    for i,(n,p) in enumerate(ids):
        N=T[n][1]
        if len(p)<3: continue
        anc=[N.get(p[:k]) for k in range(len(p))]
        if any((not a) or data_like(a) for a in anc): continue
        t,r=head(TXT[i])
        if len(r)<150: continue
        cand.append(i)
    group=lambda i:ids[i][0]; TL=48
    def ancestors(i): n,p=ids[i]; return [T[n][1][p[:k]] for k in range(len(p))]
    def under(i,j): (n,p),(m,q)=ids[i],ids[j]; return n==m and q[:len(p)]==p           # the line itself and all beneath it
else:
    from wn import *
    S=load(); ids=json.load(open('wn_ids.json')); X=np.load('wn_line.npy'); TXT=[line(S[o]) for o in ids]; at={o:i for i,o in enumerate(ids)}
    home=[S[o]['lex'] for o in ids]; PATH=[path(S,o) for o in ids]; TL=48
    def head(v): raise SystemExit
    cand=[i for i,o in enumerate(ids) if len(PATH[i])>=4 and not S[o]['inst'] and len(S[o]['d'].split())>=9]
    group=lambda i:PATH[i][3] if len(PATH[i])>3 else ids[i]
    def ancestors(i): return [line(S[o]) for o in PATH[i]]
    def under(i,j): return j==i or ids[i] in PATH[j]
bm=BM25([words(t) for t in TXT]); byhome=collections.defaultdict(list)
for i,h in enumerate(home): byhome[h].append(i)
print(which,len(TXT),'lines;',len(cand),'could be asked about',flush=True)
G=collections.defaultdict(list)
for i in cand: G[group(i)].append(i)
gs=sorted(G); rng.shuffle(gs)
for g in gs: rng.shuffle(G[g])
order=[G[g][r] for r in range(max(map(len,G.values()))) for g in gs if len(G[g])>r]
def fill(js,W):       # best last, next to the line; the last one let in is cut to fit
    parts=[];n=0
    for j in js:
        t=tok(TXT[j])+NL; t=t[:W-n]; parts.append(t); n+=len(t)
        if n>=W: break
    return [x for t in parts[::-1] for x in t],len(parts)
FN=f'e1_{which}'+('_whole' if WHOLE else '')+'.jsonl'; f=open(FN,'a'); done={json.loads(l)['i'] for l in open(FN)}; t0=time.time(); k=0; prev=None
for i in order:
    if k>=NMAX or time.time()-t0>LIM: break
    if which=='beach': title,rest=head(TXT[i])
    else: title,rest=TXT[i].split(': ',1); title+=':'; rest=' '+rest
    tt,tr=tok(title),tok(rest)[:TL]
    if which=='beach' and len(tr)<TL: continue
    if len(tr)<8: continue
    if WHOLE: tr=tok(TXT[i])[:TL]; tt=[]
    anc=ancestors(i); walk=[x for a in anc for x in tok(a)+NL]; W=len(walk)
    if not 100<=W<=450: continue
    k+=1
    if i in done: continue
    gi=grams(TXT[i]); bad=lambda j:under(i,j) or (len(gi&grams(TXT[j]))>0)
    def best(s,pool=None,m=60):
        o=np.argsort(-s) if pool is None else sorted(pool,key=lambda j:-s[j])
        out=[]
        for j in o:
            j=int(j)
            if bad(j): continue
            out.append(j)
            if len(out)>=m: break
        return out
    pool=byhome[home[i]]; same=[j for j in rng.sample(pool,min(len(pool),200)) if not bad(j) and TXT[j] not in anc]
    if sum(len(tok(TXT[j]))+1 for j in same)<W: k-=1; continue
    q=emb([title,TXT[i]]); sb=bm.score(words(title)); sd=X@q[0]; so=X@q[1]
    while True:
        o2=rng.choice(cand)
        if home[o2]!=home[i]: break
    other=[x for a in ancestors(o2) for x in tok(a)+NL]
    while len(other)<W: other=[x for a in ancestors(rng.choice([c for c in rng.sample(cand,50) if home[c]!=home[i]])) for x in tok(a)+NL]+other
    A={'nothing':[], 'other_walk':other[-W:], 'same_random':fill(same,W)[0], 'bm25_same':fill(best(sb,pool),W)[0], 'dense_same':fill(best(sd,pool),W)[0], 'bm25_all':fill(best(sb),W)[0], 'dense_all':fill(best(sd),W)[0], 'walk':walk, 'parent':tok(anc[-1])+NL, 'seen_all':fill(best(so),W)[0]}
    if WHOLE: A={a:c for a,c in A.items() if a in('nothing','other_walk','same_random','walk','parent','seen_all')}
    r=dict(i=i,home=home[i],W=W,depth=len(anc),wp=len(A['parent']),n=len(tr),title=title); r['s']={a:float(logp(c+tt,tr).sum()) for a,c in A.items()}
    top=best(sd,pool,10); r['anc_dense']=sum(TXT[j] in anc for j in top); top=best(sb,pool,10); r['anc_bm25']=sum(TXT[j] in anc for j in top)
    f.write(json.dumps(r)+'\n'); f.flush()
    if k%20==0: print(k,round(time.time()-t0),'s',flush=True)
print('done',k,round(time.time()-t0),flush=True)
