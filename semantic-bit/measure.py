#!/usr/bin/env python3
"""The semantic bit, measured: two of a kind under a heading that doesn't say so, under one that does, and under the wrong one.

    pip install numpy llama-cpp-python
    python3 measure.py path/to/model.gguf [--runs 1,2] [--threads 4] [--gpu 99] [--quick]

It reads nothing from the beach and writes nothing to it. It prints the table that stands at https://happyseaurchin.com/semantic-bit and leaves every
pair in results-<model>.json beside it. The first run is on Qwen3 0.6B (Q4_K_M), 30 December 2026, by keel. The pairs are drawn with fixed seeds, so a
bigger reader sees the same ones and can be set beside the first, line by line."""
import sys,json,random,collections,ctypes,argparse,os,time
import numpy as np, llama_cpp as L
p=argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('--runs',default='1,2'); p.add_argument('--threads',type=int,default=os.cpu_count() or 2); p.add_argument('--gpu',type=int,default=0); p.add_argument('--quick',action='store_true'); A=p.parse_args()

# ---- the reader: how many bits it takes to see one text coming, after another
L.llama_backend_init(); _q=L.llama_log_callback(lambda *a:None); L.llama_log_set(_q,ctypes.c_void_p(0))
mp=L.llama_model_default_params(); mp.n_gpu_layers=A.gpu; model=L.llama_model_load_from_file(A.model.encode(),mp); assert model,'no model there'
cp=L.llama_context_default_params(); cp.n_ctx=1024; cp.n_batch=512; cp.n_threads=cp.n_threads_batch=A.threads; ctx=L.llama_init_from_model(model,cp); vocab=L.llama_model_get_vocab(model); NV=L.llama_vocab_n_tokens(vocab); batch=L.llama_batch_init(512,0,1); held=[]
def tok(s,special=False):
    b=s.encode(); n=len(b)+8; a=(L.llama_token*n)(); k=L.llama_tokenize(vocab,b,len(b),a,n,False,special); return list(a[:k])
START=tok('<|endoftext|>',True); START=START if len(START)==1 else [L.llama_vocab_bos(vocab)]        # the mark for where a document starts: Qwen's, or else the model's own
def bits(context,target):
    global held
    full=START+context+target; first=len(START)+len(context); k=0
    while k<min(len(held),first-1) and held[k]==full[k]: k+=1            # what's in view already needn't be read again
    if k<len(held): L.llama_memory_seq_rm(L.llama_get_memory(ctx),0,k,-1)
    part=full[k:-1]; batch.n_tokens=len(part)
    for i,t in enumerate(part): batch.token[i]=t; batch.pos[i]=k+i; batch.n_seq_id[i]=1; batch.seq_id[i][0]=0; batch.logits[i]=1 if k+i>=first-1 else 0
    assert L.llama_decode(ctx,batch)==0; held=full[:-1]; out=0.
    for i in range(len(part)):
        if k+i>=first-1:
            v=np.ctypeslib.as_array(L.llama_get_logits_ith(ctx,i),shape=(NV,)).astype(np.float64); m=v.max(); out-=(v[full[k+i+1]]-m-np.log(np.exp(v-m).sum()))/np.log(2)
    return out

# ---- the things: forty-eight kinds, six of each, and three short lists that show what a list looks like
RUNS={1:dict(seed=5,says='Some things',lists=['Drinks','tea','coffee','wine','','Some things','chair','table','sofa','','Clothes','shirt','coat','hat',''],kinds={'Cheeses':'Cheddar Stilton Brie Gouda Camembert Parmesan','Rivers':'Thames Danube Nile Rhine Amazon Volga','Birds':'robin sparrow blackbird wren magpie heron','Trees':'oak ash birch willow beech maple','Composers':'Mozart Bach Chopin Vivaldi Handel Brahms','Painters':'Rembrandt Turner Monet Vermeer Goya Titian','Planets':'Mars Venus Jupiter Saturn Neptune Mercury','Metals':'iron copper zinc nickel silver tin','Tools':'hammer chisel saw spanner drill pliers','Fruit':'apple banana peach plum cherry pear','Vegetables':'carrot onion leek cabbage turnip parsnip','Fish':'cod haddock salmon trout herring mackerel','Sports':'cricket rugby tennis hockey golf rowing','Instruments':'violin cello flute trumpet oboe piano','Cities':'Sheffield Birmingham Leeds Bristol Liverpool Norwich','Colours':'red green blue yellow purple orange','Fabrics':'cotton linen silk wool velvet denim','Herbs':'thyme basil parsley sage mint rosemary','Dances':'waltz tango polka rumba foxtrot samba','Languages':'French German Spanish Welsh Polish Greek','Scientists':'Newton Darwin Einstein Faraday Curie Galileo','Shapes':'circle square triangle cube cone sphere','Jobs':'plumber nurse teacher baker lawyer farmer','Gods':'Zeus Apollo Athena Hermes Poseidon Artemis'}),
2:dict(seed=8,says='A few things',lists=['Rooms','kitchen','attic','hall','','A few things','pen','paper','stapler','','Money','pound','dollar','euro',''],kinds={'Flowers':'rose tulip daisy lily orchid violet','Spices':'cinnamon ginger nutmeg paprika cumin clove','Weather':'rain snow fog hail thunder drizzle','Insects':'ant bee wasp beetle moth fly','Buildings':'church castle school hospital library barn','Vehicles':'bus lorry tram bicycle van taxi','Countries':'Spain Kenya Peru Japan Norway Egypt','Poets':'Keats Homer Dante Byron Shelley Virgil','Games':'chess poker bingo dominoes draughts snap','Breads':'bagel baguette ciabatta naan pitta focaccia','Dogs':'poodle beagle spaniel terrier whippet collie','Seas':'Baltic Caspian Adriatic Aegean Caribbean Arctic','Puddings':'trifle custard sorbet pavlova tiramisu cheesecake','Parts of the body':'elbow knee shoulder ankle wrist thumb','Months':'March April July August October May','Islands':'Malta Crete Skye Iceland Jersey Cyprus','Queens':'Victoria Elizabeth Mary Anne Matilda Boudicca','Philosophers':'Plato Kant Hume Nietzsche Socrates Spinoza','Jewels':'diamond ruby emerald sapphire opal pearl','Boats':'canoe yacht ferry kayak dinghy barge','Hats':'bowler beret fez bonnet trilby turban','Cereals':'wheat barley oats rye maize rice','Feelings':'joy anger fear grief envy pride','Pasta':'spaghetti penne lasagne macaroni ravioli linguine'})}
NL=tok('\n'); T=lambda s:tok(s)+NL; R=[]; t0=time.time()
for run in map(int,A.runs.split(',')):
    r=RUNS[run]; K={k:v.split() for k,v in r['kinds'].items()}; ks=list(K); rnd=random.Random(r['seed']); mem={}; pre=[x for v in r['lists'] for x in T(v)]
    def f(c,s):
        if (c,s) not in mem: mem[(c,s)]=bits((pre if c else [])+[x for v in c for x in T(v)],T(s))
        return mem[(c,s)]
    for i,k in enumerate(ks):
        wrong=ks[(i+7)%len(ks)]; pr=[(a,b) for a in K[k] for b in K[k] if a!=b]; rnd.shuffle(pr)
        for a,b in pr[:8]:
            o=rnd.choice([x for q in ks if q!=k for x in K[q]])          # one of some other kind
            if A.quick and i>3: continue
            q=dict(run=run,kind=k,wrong=wrong,a=a,b=b,other=o,alone=f((),b))
            for nm,h in (('nothing said',r['says']),('the kind',k),('the wrong kind',wrong)): q[nm]=dict(under=f((h,),b),after=f((h,a),b),after_other=f((h,o),b),a_under=f((h,),a),a_after=f((h,b),a),other_after=f((h,b),o))
            R.append(q)
name=os.path.basename(A.model).rsplit('.',1)[0]; json.dump(R,open(f'results-{name}.json','w'),indent=0)

# ---- the table: averages over kinds, each counted once; the range is 95 in 100, drawing the kinds again
g=np.random.default_rng(4); G=collections.defaultdict(list); [G[(q['run'],q['kind'])].append(q) for q in R]; ks=list(G)
def ci(h):
    m=np.array([np.mean([h(q) for q in G[k]]) for k in ks]); b=m[g.integers(0,len(m),(5000,len(m)))].mean(1); return '%6.1f [%.1f, %.1f]'%(m.mean(),*np.percentile(b,[2.5,97.5]))
print(name,'|',len(R),'pairs,',len(ks),'kinds,',round(time.time()-t0),'s'); print('a word with nothing in front',ci(lambda q:q['alone']))
for h in ('nothing said','the kind','the wrong kind'):
    print(f'\n{h.upper()}'); print('  said above              ',ci(lambda q:q['alone']-q[h]['under'])); print('  between two of a kind   ',ci(lambda q:q[h]['under']-q[h]['after'])); print('    the other way round   ',ci(lambda q:q[h]['a_under']-q[h]['a_after'])); print('  between a mixed pair    ',ci(lambda q:q[h]['under']-q[h]['after_other'])); print('  its own                 ',ci(lambda q:q[h]['after'])); print('  how far apart: of a kind',ci(lambda q:q[h]['after']+q[h]['a_after']),'  mixed',ci(lambda q:q[h]['after_other']+q[h]['other_after']))
I=lambda q,h:q[h]['under']-q[h]['after']; print('\nwith the kind written over them, what was between them fell in %.0f pairs of 100; with the wrong kind, in %.0f'%tuple(100*np.mean([I(q,h)<I(q,'nothing said') for q in R]) for h in ('the kind','the wrong kind')))
print('how much of it went: %.0f in 100'%(100*(1-np.mean([I(q,'the kind') for q in R])/np.mean([I(q,'nothing said') for q in R]))))
