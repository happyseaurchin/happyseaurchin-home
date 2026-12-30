from corpus import *
import random, json
random.seed(20261229)
T=trees()
F=[]   # forks: node with >=2 voiced children that each have something voiced beneath
for n,(k,N) in T.items():
    kids=collections.defaultdict(list)
    for p in N:
        if p: kids[p[:-1]].append(p)
    desc=collections.defaultdict(list)
    for p,v in N.items():
        if not v or data_like(v): continue
        for d in range(1,len(p)): desc[p[:d]].append(p)
    for par,ch in kids.items():
        opts=[c for c in sorted(ch) if N[c] and not data_like(N[c]) and desc.get(c)]
        if len(opts)<2: continue
        F.append(dict(block=n,kind=k,parent=par,opts=opts,ptext=N.get(par),texts=[N[c] for c in opts],desc=[desc[c] for c in opts]))
print(len(F),'forks', collections.Counter(f['kind'] for f in F)); print('options per fork',collections.Counter(len(f['opts']) for f in F).most_common())
# one question per option: a random voice from beneath it
Q=[]
for i,f in enumerate(F):
    N=T[f['block']][1]
    for j,c in enumerate(f['opts']):
        p=random.choice(f['desc'][j]); Q.append(dict(fork=i,true=j,path=p,text=N[p],gap=len(p)-len(c)))
print(len(Q),'questions; mean log2 b per question', sum(math.log2(len(F[q['fork']]['opts'])) for q in Q)/len(Q) if False else '')
json.dump(dict(F=F,Q=Q),open('forks.json','w'))
# all branching, whatever has beneath
br=collections.Counter(); 
for n,(k,N) in T.items():
    kids=collections.Counter(p[:-1] for p in N if p)
    for c in kids.values(): br[c]+=1
print('children per position that has any:',sorted(br.items())); 
tot=sum(br.values()); print('mean',sum(a*b for a,b in br.items())/tot)
dep=collections.Counter(max(len(p) for p in N) for k,N in T.values()); print('greatest depth per block',sorted(dep.items()))
