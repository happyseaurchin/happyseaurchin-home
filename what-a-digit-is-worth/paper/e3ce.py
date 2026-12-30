# E3: the relevance model and the language model choose at WordNet's forks; the likeness model's step says beforehand which they'll get wrong
import sys,json,time,math,numpy as np
sys.path.insert(0,'/home/claude/ctx/work'); sys.path.insert(0,'/home/claude/ctx/paper')
from wn import *
S=load(); Q=json.load(open('e3_wn_q.json')); which=sys.argv[1]; n=int(sys.argv[2]); Q=Q[:n]; t=time.time(); res=[]
if which=='ce':
    import onnxruntime as ort
    from tokenizers import Tokenizer
    D='/home/claude/ctx/model/rr/x/package/models/Xenova/ms-marco-MiniLM-L-6-v2/'
    tk=Tokenizer.from_file(D+'tokenizer.json'); tk.enable_truncation(320); tk.enable_padding(); so=ort.SessionOptions(); so.intra_op_num_threads=2; M=ort.InferenceSession(D+'onnx/model.onnx',so,providers=['CPUExecutionProvider'])
    P=[(line(S[c]),line(S[q['line']])) for q in Q for c in q['opts']]; own=[i for i,q in enumerate(Q) for c in q['opts']]; order=sorted(range(len(P)),key=lambda k:len(P[k][0])+len(P[k][1])); out=np.zeros(len(P))
    for a in range(0,len(order),64):
        ix=order[a:a+64]; e=tk.encode_batch([P[k] for k in ix]); f={'input_ids':np.array([x.ids for x in e],np.int64),'attention_mask':np.array([x.attention_mask for x in e],np.int64),'token_type_ids':np.array([x.type_ids for x in e],np.int64)}
        out[ix]=M.run(None,{i.name:f[i.name] for i in M.get_inputs()})[0].reshape(-1)
    s=[[] for _ in Q]; [s[i].append(float(v)) for i,v in zip(own,out)]
else:
    from lm2 import tok,logp
    NL=tok('\n'); s=[]
    for q in Q: tgt=tok(line(S[q['line']]))[:48]; s.append([float(logp(tok(line(S[c]))[:110]+NL,tgt).sum()) for c in q['opts']])
json.dump(s,open(f'e3_wn_{which}.json','w')); print('done',len(Q),round(time.time()-t))
