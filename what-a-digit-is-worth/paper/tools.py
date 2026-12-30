import sys,json,re,math,collections,numpy as np
sys.path.insert(0,'/home/claude/ctx/work')
from embed import emb
D='/home/claude/happyseaurchin-home/pscale-lab/tool-tree/'
W=re.compile(r'[a-z0-9]+')
def words(s): return W.findall(re.sub(r'([a-z])([A-Z])',r'\1 \2',s).replace('_',' ').lower())
for tr,ta in (('tree.json','tasks.json'),('tree81.json','tasks.json'),('tree27.json','tasks27.json')):
    t=json.load(open(D+tr)); T=json.load(open(D+ta)); L=[]
    def walk(n,p,up):
        v=n if isinstance(n,str) else n.get('_',''); kids=[k for k in (n if isinstance(n,dict) else {}) if k in '123456789']
        if not kids: L.append((p,v,up)); return
        for k in sorted(kids): walk(n[k],p+k,up+[v] if p else up)
    walk(t.get('block',t),'',[]); name=lambda v:re.split(r'[\s:—(]',v.strip())[0]
    if tr=='tree.json': print(len(L),L[0],L[200])
    names=[name(v) for _,v,_ in L]; miss=[x['id'] for x in T if not any(a in names for a in x['accept'])]; print(tr,len(L),'leaves; tasks with no accepted leaf found',miss[:5])
    for lab,doc in (('leaf line',[v for _,v,_ in L]),('leaf line and the lines above it',[' '.join(u+[v]) for _,v,u in L])):
        X=emb(doc); Q=emb([x['task'] for x in T]); docs=[words(d) for d in doc]; n=len(docs); av=np.mean([len(d) for d in docs]); df=collections.Counter(w for d in docs for w in set(d)); bm=np.zeros((len(T),n))
        for i,x in enumerate(T):
            for j,d in enumerate(docs):
                c=collections.Counter(d); bm[i,j]=sum(math.log(1+(n-df[w]+.5)/(df[w]+.5))*c[w]*2.2/(c[w]+1.2*(.25+.75*len(d)/av)) for w in set(words(x['task'])) if w in c)
        for m,S in (('likeness',Q@X.T),('BM25',bm)):
            r=[min([k for k,j in enumerate(np.argsort(-S[i],kind='stable')) if names[j] in x['accept']] or [999]) for i,x in enumerate(T)]; r=np.array(r)
            print(f'  {lab:34s} {m:9s} right first {int((r==0).sum())} of {len(T)}, in the first three {int((r<3).sum())}, five {int((r<5).sum())}, ten {int((r<10).sum())}')
