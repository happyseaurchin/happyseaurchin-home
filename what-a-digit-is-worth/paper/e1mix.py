# Half and half: the nearest half of the walk, then what a search by title finds in the same block (WordNet: in the whole store), on the lines already tested, at the same length
import sys,json,re
src=open('/home/claude/ctx/paper/e1.py').read(); head_,tail_=src.split("FN=f'e1_{which}'"); sys.argv=[sys.argv[0],sys.argv[1],'0']; exec(head_)
R=[json.loads(l) for l in open(f'e1_{which}.jsonl')]; FN=f'e1mix_{which}.jsonl'; have={json.loads(l)['i'] for l in open(FN)} if __import__('os').path.exists(FN) else set(); f=open(FN,'a'); t0=time.time()
for r in R:
    i=r['i']
    if i in have: continue
    if which=='beach': title,rest=head(TXT[i])
    else: title,rest=TXT[i].split(': ',1); title+=':'; rest=' '+rest
    assert title==r['title']; tt,tr=tok(title),tok(rest)[:TL]; anc=ancestors(i); walk=[x for a in anc for x in tok(a)+NL]; W=len(walk); assert W==r['W']; gi=grams(TXT[i]); bad=lambda j:under(i,j) or (len(gi&grams(TXT[j]))>0) or TXT[j] in anc
    q=emb([title])[0]; s=bm.score(words(title)) if which=='beach' else X@q; pool=byhome[home[i]] if which=='beach' else None
    o=sorted(pool,key=lambda j:-s[j]) if pool is not None else [int(j) for j in np.argsort(-s)[:3000]]; js=[]
    for j in o:
        if bad(j): continue
        js.append(j)
        if len(js)>=60: break
    h=W//2; found=fill(js,W-h)[0]; m=dict(i=i,mix=float(logp(walk[-h:]+found+tt,tr).sum())); f.write(json.dumps(m)+'\n'); f.flush()
print('done',len(R),round(time.time()-t0))
