# (c) of the figure: two other readers' choices at the stores' own forks, by thirds of the cheap reader's margin (likeness to the right arm less likeness to the next best)
import sys; sys.path.insert(0,'/home/claude/ctx/work'); sys.path.insert(0,'/home/claude/ctx/paper')
import json,os,numpy as np
from e3an import third,auc
W='/home/claude/ctx/work/'; R={}
d=json.load(open(W+'forks.json')); F,Q=d['F'],d['Q']; ce={int(k):v for k,v in json.load(open(W+'m3ce.json')).items()}; lm=[json.loads(l) for l in open(W+'m3lm.jsonl') if l.strip()]
need=sorted({t for f in F for t in f['texts']}|{f['ptext'] for f in F if f['ptext']}|{q['text'] for q in Q}); ix={t:i for i,t in enumerate(need)}; X=np.load(W+'weak.npy'); E=lambda t:X[ix[t]]
def marg(q): f=F[q['fork']]; s=[float(E(t)@E(q['text'])) for t in f['texts']]; return s[q['true']]-max(v for j,v in enumerate(s) if j!=q['true'])
I=sorted(ce); R['CR']=third('Commons, cross-encoder',[marg(Q[i]) for i in I],[int(np.argmax(ce[i]))==Q[i]['true'] for i in I],[Q[i]['fork'] for i in I],[len(ce[i]) for i in I])
R['CL']=third('Commons, language model',[marg(Q[r['q']]) for r in lm],[int(np.argmax(r['s']))==r['true'] for r in lm],[Q[r['q']]['fork'] for r in lm],[len(r['s']) for r in lm])
from wn import *
S=load(); ids=json.load(open('wn_ids.json')); at={o:i for i,o in enumerate(ids)}; V=np.load('wn_line.npy',mmap_mode='r'); q=json.load(open('e3_wn_q.json'))
def wm(x): e=np.array(V[at[x['line']]]); s=[float(np.array(V[at[c]])@e) for c in x['opts']]; return s[x['true']]-max(v for j,v in enumerate(s) if j!=x['true'])
for k,fn,nm in (('WR','e3_wn_ce.json','WordNet, cross-encoder'),('WL','e3_wn_lm.json','WordNet, language model')):
    if not os.path.exists(fn): continue
    s=json.load(open(fn)); p=q[:len(s)]; R[k]=third(nm,[wm(x) for x in p],[int(np.argmax(v))==x['true'] for v,x in zip(s,p)],[x['fork'] for x in p],[len(v) for v in s])
    print('   by the step instead:',round(auc([x['m'] for x in p],[int(np.argmax(v))==x['true'] for v,x in zip(s,p)]),3))
json.dump(R,open('thirds.json','w'))
