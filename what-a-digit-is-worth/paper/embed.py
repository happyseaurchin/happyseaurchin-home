import numpy as np, onnxruntime as ort, time
from tokenizers import Tokenizer
D='/home/claude/ctx/model/emb/x/package/'
tk=Tokenizer.from_file(D+'tokenizer.json'); tk.enable_truncation(256); tk.enable_padding()
so=ort.SessionOptions(); so.intra_op_num_threads=2
S=ort.InferenceSession(D+'model.onnx',so,providers=['CPUExecutionProvider'])
def emb(texts,bs=32,verbose=False):
    order=sorted(range(len(texts)),key=lambda i:len(texts[i])); out=np.zeros((len(texts),384),np.float32); t=time.time()
    for a in range(0,len(order),bs):
        ix=order[a:a+bs]; e=tk.encode_batch([texts[i] for i in ix])
        ids=np.array([x.ids for x in e],np.int64); m=np.array([x.attention_mask for x in e],np.int64)
        feed={'input_ids':ids,'attention_mask':m}
        if any(i.name=='token_type_ids' for i in S.get_inputs()): feed['token_type_ids']=np.zeros_like(ids)
        h=S.run(None,feed)[0]; v=(h*m[...,None]).sum(1)/m.sum(1,keepdims=True); v/=np.linalg.norm(v,axis=1,keepdims=True); out[ix]=v
        if verbose and (a//bs)%100==0: print(a,len(order),round(time.time()-t),flush=True)
    return out
if __name__=='__main__':
    a=emb(["The cat sits outside","A man is playing guitar","The new movie is awesome","The dog plays in the garden","A woman watches TV","The new movie is so great"])
    print(np.round(a[2]@a[5],4),'published for this pair: 0.8939 (sentence-transformers docs)', np.round(a[0]@a[3],4),'published 0.2838')
