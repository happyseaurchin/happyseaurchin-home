from lib import *
import collections,statistics as st
LOG=re.compile(r'^(history|stash|pool|now|torus|thread|daily|watch)')
kinds={'proposals':lambda n:n.startswith('spine:') and n not in('spine:thread','spine:temporal','spine:keel','spine:weft','spine:happyseaurchin') ,
 'laws':lambda n:n.startswith('function:'),
 'ways':lambda n:n.startswith('ways:') or n in('strata','whetstone','sunstone','block-conventions','progression','evolution','strata:keel'),
 'minds':lambda n:n.split(':')[0] in('passport','reflexive','purpose','vision','relationships','capabilities','genome') }
def kind(n):
    for k,f in kinds.items():
        if f(n): return k
def data_like(v):
    # leave out sealed lines, addresses, dates and bare data
    if len(v)<25: return True
    if re.search(r'gray|ciphertext|BEGIN PGP|"iv"',v) and len(re.findall(r'[A-Za-z0-9+/=]{60,}',v))>0: return True
    if len(re.findall(r'[A-Za-z0-9+/=_-]{80,}',v))>0: return True
    w=re.findall(r"[A-Za-z']+",v)
    return len(w)<5
def trees():
    T={}
    for n in names:
        k=kind(n)
        if not k: continue
        try: r=body(load(n))
        except Exception: continue
        if not isinstance(r,dict): continue
        N={}
        for p,v,_ in nodes(r):
            if 0 in p: continue
            N[p]=v
        if len(N)>=5: T[n]=(k,N)
    return T
if __name__=='__main__':
    T=trees()
    print(len(T),'trees', collections.Counter(k for k,_ in T.values()))
    allv=[(n,k,p,v) for n,(k,N) in T.items() for p,v in N.items() if v and not data_like(v)]
    print(len(allv),'voices')
    seen=collections.Counter(v for *_,v in allv); print('repeated texts',sum(1 for v in seen.values() if v>1))
