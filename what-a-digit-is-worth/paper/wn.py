# WordNet 3.1 nouns as a tree of lines: every synset has one line ("words: definition") and hangs from its first hypernym
import re, collections
D='/home/claude/ctx/paper/wn/package/dict/data.noun'
def load():
    S={}
    for l in open(D,encoding='utf8'):
        if l.startswith('  '): continue
        head,_,gloss=l.rstrip('\n').partition(' | ')
        f=head.split(' '); off=f[0]; lex=int(f[1]); wc=int(f[3],16); words=[f[4+2*i].replace('_',' ') for i in range(wc)]
        k=4+2*wc; pc=int(f[k]); P=[f[k+1+4*i:k+5+4*i] for i in range(pc)]
        hyp=[p[1] for p in P if p[0] in('@','@i') and p[2]=='n']; inst=any(p[0]=='@i' for p in P)
        g=gloss.strip(); m=re.search(r'; *"',g); d=(g[:m.start()] if m else g).strip().rstrip(';')     # the definition, without its examples
        S[off]=dict(lex=lex,words=words,d=d,up=hyp[0] if hyp else None,inst=inst)
    return S
def title(s): return ', '.join(s['words'][:4])
def line(s): return title(s)+': '+s['d']
def path(S,o):
    out=[]
    while S[o]['up']: o=S[o]['up']; out.append(o)
    return out[::-1]
if __name__=='__main__':
    S=load(); print(len(S),'noun synsets'); K=collections.defaultdict(list)
    for o,s in S.items():
        if s['up']: K[s['up']].append(o)
    print('roots',[line(S[o]) for o in S if not S[o]['up']][:3]); dep=collections.Counter(len(path(S,o)) for o in S); print('depth',sorted(dep.items()))
    print('children',sorted(collections.Counter(min(20,len(v)) for v in K.values()).items()))
    for w in ('sheepdog','violin','Sheffield'):
        o=next(o for o in S if S[o]['words'][0]==w); print([line(S[x])[:70] for x in path(S,o)+[o]])
