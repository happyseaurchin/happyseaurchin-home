import json,sys,numpy as np,collections
sys.path.insert(0,'/home/claude/ctx/paper')
nr=np.random.default_rng(3)
def auc(s,y): s=np.array(s);y=np.array(y,bool); a,b=s[y],s[~y]; return float(np.mean([(b<u).mean()+.5*(b==u).mean() for u in a]))
def third(nm,M,Y,G,B):
    M=np.array(M);Y=np.array(Y,bool);G=np.array(G);W=1/np.array(B,float); o=np.argsort(M,kind='stable'); t=len(o)//3; T=[o[:t],o[t:-t],o[-t:]]; a=auc(M,Y); u=sorted(set(G)); g={f:np.where(G==f)[0] for f in u}; bs=[]
    for _ in range(400):
        z=np.concatenate([g[u[k]] for k in nr.integers(0,len(u),len(u))])
        if 0<Y[z].sum()<len(z): bs.append(auc(M[z],Y[z]))
    print(f'{nm}: {len(M)} choices, right {100*Y.mean():.0f}; AUC {a:.2f} [{np.percentile(bs,2.5):.2f}, {np.percentile(bs,97.5):.2f}]; thirds {[round(100*Y[x].mean()) for x in T]} guessing {[round(100*W[x].mean()) for x in T]}')
    return dict(n=len(M),right=float(Y.mean()),auc=a,lo=float(np.percentile(bs,2.5)),hi=float(np.percentile(bs,97.5)),thirds=[float(Y[x].mean()) for x in T],guess=[float(W[x].mean()) for x in T])
if __name__=='__main__':
    Q=json.load(open('e3_wn_q.json')); R={}
    for w in ('ce','lm'):
        try: s=json.load(open(f'e3_wn_{w}.json'))
        except Exception as e: print(w,'not yet'); continue
        q=Q[:len(s)]; R[w]=third('WordNet '+w,[x['m'] for x in q],[int(np.argmax(v))==x['true'] for v,x in zip(s,q)],[x['fork'] for x in q],[len(v) for v in s])
    json.dump(R,open('e3_wn.json','w'))
