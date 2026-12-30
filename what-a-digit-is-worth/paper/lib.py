import json,urllib.parse,os,re,glob
B='/home/claude/ctx/blocks/'
def load(n):
    return json.load(open(B+urllib.parse.quote(n,safe='')+'.json'))
def body(d):
    # the beach may wrap the block; find the tree
    if isinstance(d,dict) and 'block' in d and isinstance(d['block'],dict) and '_' in d['block']: return d['block']
    return d
def voice(n):
    while isinstance(n,dict):
        if '_' not in n: return None
        n=n['_']
    return n if isinstance(n,str) else None
def nodes(root):
    out=[]
    def kids(n,p):
        for k in sorted(n):
            if k=='_':
                if isinstance(n['_'],dict): kids(n['_'],p+(0,))
            elif k in '123456789' and len(k)==1: walk(n[k],p+(int(k),))
    def walk(n,p):
        v=voice(n) if isinstance(n,dict) else (n if isinstance(n,str) else None)
        out.append((p,v,isinstance(n,dict)))
        if isinstance(n,dict): kids(n,p)
    walk(root,()); return out
names=json.load(open('/home/claude/ctx/work/names.json'))
