# every number, table and plot in the paper comes from the results files
import json,sys,os,numpy as np
sys.path.insert(0,'/home/claude/ctx/work'); sys.path.insert(0,'/home/claude/ctx/paper')
W='/home/claude/ctx/work/'; E=json.load(open('e1.json')); M={}
def put(k,v): assert k.isalpha(),k; M[k]=v
f0=lambda x:f'{x:.0f}'.replace('-','$-$') if round(x)!=0 else '0'
f1=lambda x:f'{x:.1f}'.replace('-','$-$')
COL=[('CU','beach_whole'),('CT','beach'),('WU','wn_whole'),('WT','wn')]; ARM=[('other_walk','Other','The walk of a line elsewhere'),('same_random','Rand','Random lines, same block'),('bm25_all','Ba','BM25 by title, whole store'),('dense_all','Da','Embeddings by title, whole store'),('bm25_same','Bs','BM25 by title, same block'),('dense_same','Ds','Embeddings by title, same block'),('walk','Walk',r"\textbf{The line's own walk}"),('mix','Mix','Half the walk, half a search\\textsuperscript{a}'),('seen_all','Seen','Embeddings by the line itself')]
rows=[]
for a,s,name in ARM:
    r=[name]
    for p,k in COL:
        e=E.get(k); v=e and e['arms'].get(a)
        if not v: r.append('--'); continue
        put(p+s,f0(v[0])); put(p+s+'lo',f0(v[1])); put(p+s+'hi',f0(v[2])); t=f0(v[0]) if k.startswith('beach') else f1(v[0]); ci=f'\\ci{{{f0(v[1])}}}{{{f0(v[2])}}}' if k.startswith('beach') else f'\\ci{{{f1(v[1])}}}{{{f1(v[2])}}}'; r.append((f'\\textbf{{{t}}} ' if a=='walk' else t+' ')+ci)
    rows.append(' & '.join(r)+r' \\')
for p,k in COL:
    e=E.get(k)
    if not e: continue
    put(p+'n',str(e['n'])); put(p+'groups',str(e['groups'])); put(p+'W',f0(e['W'])); put(p+'base',f0(e['base'])); put(p+'par',f1(e['arms']['parent'][0])); put(p+'wp',f0(e['wp'])); put(p+'tok',f0(e['tokens']))
    for a,s,_ in ARM:
        v=e['walk_over'].get(a)
        w=e.get('mix_over',{}).get(a)
        if w: put(p+'mixover'+s,f1(w[0])); put(p+'mixover'+s+'lo',f1(w[1])); put(p+'mixover'+s+'hi',f1(w[2]))
        if v: put(p+'over'+s,f1(v[0])); put(p+'over'+s+'lo',f1(v[1])); put(p+'over'+s+'hi',f1(v[2])); put(p+'ahead'+s,f0(100*v[3]))
head=r'''\begin{table*}[t]
\caption{What a context is worth to a 0.6B language model: bits saved in seeing the next tokens of a line come, over having no context. For each line, all contexts are the same length in tokens, that of its own walk (median \CTW{} in \store, \WTW{} in WordNet). In the \emph{title known} columns the reader has the line's title in every row, and the searches use it as their query. The last row's search was shown the line it is being tested on. Ranges are 95\% bootstrap intervals. \textsuperscript{a}The nearest half of the walk, then BM25 in the same block (\store) or embeddings over the whole store (WordNet).}
\label{tab:worth}
\begin{tabular}{@{}lrrrr@{}}
\toprule
 & \multicolumn{2}{c}{\store} & \multicolumn{2}{c}{WordNet nouns} \\
\cmidrule(lr){2-3}\cmidrule(l){4-5}
What stands before the line & line unknown & title known & words unknown & words known \\
\midrule
'''
mid='\n'.join(rows[:-1])+'\n\\midrule\n'+rows[-1]; foot=f"\n\\midrule\nLines tested & \\CUn & \\CTn & \\WUn & \\WTn \\\\\n"+r'''\bottomrule
\end{tabular}
\end{table*}
'''
open('tex/table1.tex','w').write(head+mid+foot)
A=json.load(open(W+'alphaA.json')); B=json.load(open('e2_wn.json')) if os.path.exists('e2_wn.json') else {}
for nm,d in (('C',A),('W',B)):
    for b,w in (('2','Two'),('3','Three'),('5','Five'),('9','Nine'),('17','Seventeen'),('35','Thirtyfive'),('95','Ninetyfive'),('256','Byte'),('1024','Thousand')):
        if b in d: put(nm+'look'+w,f"{d[b]['bits']:.2f}"); put(nm+'right'+w,f0(100*d[b]['right'])); put(nm+'per'+w,f"{d[b]['per1000']:.2f}"); put(nm+'tok'+w,f"{d[b]['tokens']:,.0f}")
T=json.load(open('thirds.json')) if os.path.exists('thirds.json') else {}
for k,v in T.items():
    for i,w in enumerate(('Weak','Mid','Strong')): put(k+w,f0(100*v['thirds'][i])); put(k+'guess'+w,f0(100*v['guess'][i]))
    put(k+'auc',f"{v['auc']:.2f}"); put(k+'auclo',f"{v['lo']:.2f}"); put(k+'auchi',f"{v['hi']:.2f}"); put(k+'n',f"{v['n']:,}"); put(k+'right',f0(100*v['right']))
open('tex/numbers.tex','w').write('\n'.join(f'\\newcommand{{\\{k}}}{{{v}}}' for k,v in M.items())+'\n'); print(len(M),'numbers')
def pts(d,key): return ' '.join(f"({b},{d[b][key]:.3f})" for b in d)
def err(d): return '\n'.join(f"{b} {d[b]['bits']:.3f} {d[b]['hi']-d[b]['bits']:.3f} {d[b]['bits']-d[b]['lo']:.3f}" for b in d)
fig=r'''\begin{figure*}[t]
\centering
\begin{tikzpicture}
\begin{groupplot}[group style={group size=3 by 1, horizontal sep=1.35cm}, height=4.7cm, width=0.335\textwidth, tick label style={font=\footnotesize}, label style={font=\footnotesize}, title style={font=\small, yshift=-1.2ex}, legend style={font=\scriptsize, draw=none, fill=none, cells={anchor=west}}, axis lines=left, axis line style={-}]
\nextgroupplot[title={(a) What one look gives}, xmode=log, log basis x=2, xtick={2,8,32,128,1024}, xticklabels={2,8,32,128,1024}, xmin=1.7, xmax=1300, xlabel={arms at the fork}, ylabel={bits}, ymin=0, ymax=8.4, clip=false]
\addplot[black!55, dashed, domain=2:256, samples=30] {ln(x)/ln(2)};
\addplot[blue!60!black, mark=*, mark size=1.5pt, error bars/.cd, y dir=both, y explicit] table[x index=0, y index=1, y error plus index=2, y error minus index=3] {
ERRA
};
\addplot[orange!85!black, mark=square*, mark size=1.5pt, error bars/.cd, y dir=both, y explicit] table[x index=0, y index=1, y error plus index=2, y error minus index=3] {
ERRB
};
\node[font=\scriptsize, black!70, anchor=east] at (axis cs:92,7.3) {all there is to have};
\node[font=\scriptsize, orange!70!black, anchor=north west] at (axis cs:150,5.75) {WordNet};
\node[font=\scriptsize, blue!60!black, anchor=north west] at (axis cs:100,2.55) {\store};
\nextgroupplot[title={(b) What it gives for the reading}, xmode=log, log basis x=2, xtick={2,8,32,128,1024}, xticklabels={2,8,32,128,1024}, xmin=1.7, xmax=1300, xlabel={arms at the fork}, ylabel={bits per 1,000 tokens}, ymin=0, ymax=7.4]
\addplot[blue!60!black, mark=*, mark size=1.5pt] coordinates {PERA};
\addplot[orange!85!black, mark=square*, mark size=1.5pt] coordinates {PERB};
\node[font=\scriptsize, orange!70!black, anchor=west] at (axis cs:19,5.6) {WordNet};
\node[font=\scriptsize, blue!60!black, anchor=south west] at (axis cs:2.6,2.0) {\store};
\nextgroupplot[title={(c) Where other readers go right}, ybar=0.6pt, bar width=5pt, symbolic x coords={weakest,middle,strongest}, xtick=data, xlabel={third of the lines, by the cheap reader's margin}, ylabel={right in 100}, ymin=0, ymax=168, ytick={0,25,50,75,100}, enlarge x limits=0.25, legend pos=north west, legend image code/.code={\draw[#1] (0cm,-0.08cm) rectangle (0.16cm,0.1cm);}]
BARS
\end{groupplot}
\end{tikzpicture}
\caption{(a) Bits from one look at a fork, by the number of arms, for a bi-encoder that is given a line and must pick the line it hangs from among others drawn from anywhere. Bars are 95\% intervals. (b) The same, for each thousand tokens that have to be read. (c) How often two other readers pick the right arm at the stores' own forks, by thirds of the bi-encoder's margin.}
\Description{Three plots side by side. The first has bits from one look against the number of arms, from two to a thousand, for two stores, with a dashed line for the most there could be. The second has the same bits for each thousand tokens read. The third has bars for how often two other readers choose right, in the weakest, middle and strongest third of the lines.}
\label{fig:looks}
\end{figure*}
'''
bars=''
if T:
    sty={'CR':('fill=blue!60!black, draw=none',r'\store, cross-encoder'),'CL':('fill=blue!30, draw=none',r'\store, language model'),'WR':('fill=orange!85!black, draw=none','WordNet, cross-encoder'),'WL':('fill=orange!40, draw=none','WordNet, language model')}
    for k,(st,lab) in sty.items():
        if k in T: bars+=f"\\addplot[{st}] coordinates {{(weakest,{100*T[k]['thirds'][0]:.1f}) (middle,{100*T[k]['thirds'][1]:.1f}) (strongest,{100*T[k]['thirds'][2]:.1f})}}; \\addlegendentry{{{lab}}}\n"
fig=fig.replace('ERRA',err(A)).replace('ERRB',err(B) if B else '2 0 0 0').replace('PERA',pts(A,'per1000')).replace('PERB',pts(B,'per1000') if B else '(2,0)').replace('BARS',bars or r'\addplot coordinates {(weakest,0) (middle,0) (strongest,0)};')
open('tex/fig1.tex','w').write(fig)
