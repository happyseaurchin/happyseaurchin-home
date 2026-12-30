# the language model, asked for scores only where they're needed
import ctypes, numpy as np, math, time
import llama_cpp as L
L.llama_backend_init()
_cb=L.llama_log_callback(lambda *a: None); L.llama_log_set(_cb,ctypes.c_void_p(0))
mp=L.llama_model_default_params(); mp.n_gpu_layers=0
model=L.llama_model_load_from_file(b'/home/claude/ctx/model/qwen3-0.6b-q4km.gguf',mp)
cp=L.llama_context_default_params(); cp.n_ctx=2560; cp.n_batch=2048; cp.n_ubatch=512; cp.n_threads=2; cp.n_threads_batch=2; cp.n_seq_max=2
ctx=L.llama_init_from_model(model,cp); vocab=L.llama_model_get_vocab(model); NV=L.llama_vocab_n_tokens(vocab); mem=L.llama_get_memory(ctx)
batch=L.llama_batch_init(2048,0,1)
def tok(s,special=False):
    b=s.encode('utf-8'); n=len(b)+8; arr=(L.llama_token*n)(); k=L.llama_tokenize(vocab,b,len(b),arr,n,False,special); return list(arr[:k])
def detok(ids):
    out=b''
    for i in ids:
        buf=ctypes.create_string_buffer(128); k=L.llama_token_to_piece(vocab,i,buf,128,0,True); out+=buf.raw[:k]
    return out.decode('utf-8','replace')
START=tok('<|endoftext|>',True)
state=[]            # what the memory holds
def feed(ids,want): # want: positions (in ids) whose next-token scores are needed
    global state
    a=0; res={}
    while a<len(ids):
        part=ids[a:a+512]; batch.n_tokens=len(part)
        for i,t in enumerate(part):
            batch.token[i]=t; batch.pos[i]=len(state)+i; batch.n_seq_id[i]=1; batch.seq_id[i][0]=0; batch.logits[i]=1 if (a+i) in want else 0
        if not any((a+i) in want for i in range(len(part))): batch.logits[len(part)-1]=1
        r=L.llama_decode(ctx,batch); assert r==0,r
        for i in range(len(part)):
            if (a+i) in want: res[a+i]=np.ctypeslib.as_array(L.llama_get_logits_ith(ctx,i),shape=(NV,)).astype(np.float64)
        state=state+part; a+=len(part)
    return res
def rewind(n):
    global state
    if n<len(state): L.llama_memory_seq_rm(mem,0,n,-1); state=state[:n]
def logp(context,target):
    """log2 P(target | context), token by token; context is a list of tokens, a document start is put before it"""
    full=START+context; k=0
    while k<min(len(full),len(state)) and full[k]==state[k]: k+=1
    if k==len(full): k=len(full)-1          # the last context token must be read again to give a score
    rewind(k); ids=full[k:]+target
    first=len(full)-k-1; want={first+i for i in range(len(target))}
    R=feed(ids,want); out=[]
    for i,t in enumerate(target):
        z=R[first+i]; m=z.max(); out.append((z[t]-m-math.log(np.exp(z-m).sum()))/math.log(2))
    rewind(len(full)); return np.array(out)
if __name__=='__main__':
    c=tok('The capital of France is')
    for w in [' Paris',' London',' banana']: print(w,round(logp(c,tok(w)).sum(),2),'bits')
    s=tok('Shannon set meaning aside, and by doing so he could measure how much a message says. '*6)
    t=time.time(); lp=logp([],s); print(len(s),'tokens',round(time.time()-t,2),'s'); print(round(-lp[:18].mean(),2),round(-lp[72:90].mean(),2))
    big=tok(open('/home/claude/ctx/work/predictions.md').read()); t=time.time(); lp=logp(big[:450],big[450:500]); dt=time.time()-t; print(500/dt,'tok/s with scores for 50 only')
    t=time.time(); lp2=logp(big[:450],big[500:550]); print('second reading after the same context',round(time.time()-t,2),'s')
