/* Where a reader answers. On happyseaurchin.com an answer is set down on the beach, in the reader's own name, in the family in-our-hands; anywhere else it stays on this device. */
(function(){
'use strict';
const FAM='in-our-hands',LIVE=/(^|\.)happyseaurchin\.com$/.test(location.hostname),HOME='https://happyseaurchin.com/2027';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const Q={
 1:['How long do you think the rest of us will have it?',['FOR GOOD','For good'],['YEARS','A few years'],['MONTHS','Months'],['NOT YET','I can’t say yet',1]],
 2:['Who should hold the wheel?',['GOVERNMENTS','Governments'],['COMPANIES','The companies'],['ALL OF US','All of us'],['NOBODY','Nobody can'],['NOT YET','Not sure yet',1]],
 3:['Will you take your part?',['YES','I will'],['NOT YET','Not yet'],['DIFFERENT','I see it differently']],
 4:['Would you put your name to it?',['YES','I would'],['CHANGE','With a change'],['NOT YET','Not yet']],
 5:['What would you set down first?',['KNOW','Something I know'],['NEED','Something I need'],['CAN','Something I can do'],['NOT YET','Not sure yet',1]],
 6:['Would you play?',['PLAYED','I have'],['PLAY','I will'],['MAKE','I’d make one'],['NO','Not for me'],['NOT YET','Not yet',1]],
 7:['Which of these is yours?',['HOME','A home'],['SCHOOL','A school'],['PATIENT','A patient'],['COMPANY','A company'],['OTHER','Something else'],['NOT YET','Not sure yet',1]],
 8:['How far would you go?',['TEN MINUTES','Ten minutes'],['AN HOUR','An hour'],['THREE HOURS','Three hours'],['TEN DAYS','Ten days'],['TRAIN','I’d train'],['NOT YET','Not yet',1]],
 9:['How would you want to be paid?',['DIRECT','Straight to me'],['SHARED','Shared'],['BOTH','Some of each'],['NOT YET','Not sure yet',1]],
 10:['Does it hold together?',['HOLDS','It holds'],['PARTLY','Partly'],['MISSING','Something’s missing'],['NOT YET','Not sure yet',1]],
 11:['Would you come on 14 March?',['COME','I’d come'],['HELP','I’d help in my city'],['NO','Not this time'],['NOT YET','Not sure yet',1]],
 12:['What will you do first?',['PASS','Pass it on'],['PLAY','Play'],['PLUG','Plug in my AI'],['ASK','Ask you to show me'],['ELSE','Something else'],['NOT YET','Nothing yet',1]]
};
const at=n=>'1.'+'1'.repeat(n-1)+'8',label=(n,t)=>{const w=Q[n].slice(1).find(x=>x[0]===t);return w?w[1]:''};
const clean=s=>String(s||'').trim().toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
let me=mem.get('render:who')||'',mirrors={},tag='',here=Date.now();
const forms=[];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
/* a phone types straight quotes; the page sets them as print does */
const curl=s=>s.replace(/(^|[\s(\[—–])'(?=\S)/g,'$1‘').replace(/'/g,'’').replace(/(^|[\s(\[—–‘])"(?=\S)/g,'$1“').replace(/"/g,'”');
const parse=(n,s)=>{s=String(s||'').trim();const w=Q[n].slice(1).map(x=>x[0]).sort((a,b)=>b.length-a.length).find(t=>s.toUpperCase().startsWith(t)&&!/[A-Za-z]/.test(s.charAt(t.length)));return w?{w,line:s.slice(w.length).replace(/^\s*(—|–|-|:)?\s*/,'')}:{w:'',line:s}};

/* speaking instead of typing: the browser's own speech, only on the site itself. What is heard is rebuilt from everything the engine holds, never added on, because a phone hands each revision of a phrase back as another result */
const Ear=LIVE&&(window.SpeechRecognition||window.webkitSpeechRecognition);let ear=null;
const heard=rs=>{const runs=[],n=s=>s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'');for(const r of rs){const t=r[0].transcript.trim(),l=runs[runs.length-1];if(!t)continue;if(l!==undefined&&(n(t).startsWith(n(l))||n(l).startsWith(n(t)))){if(t.length>=l.length)runs[runs.length-1]=t}else runs.push(t)}return runs.join(' ')};
function speak(ta,b){
 b.addEventListener('click',()=>{if(ear&&ear.of===b){ear.stop();return}if(ear)ear.stop();
  const r=new Ear(),base=ta.value.trim();r.of=b;r.lang='en-GB';r.continuous=true;r.interimResults=true;
  r.onresult=e=>{const t=heard(e.results);ta.value=(base?base+' ':'')+t.charAt(0).toUpperCase()+t.slice(1);ta.dispatchEvent(new Event('input'))};
  r.onerror=e=>{if(/not-allowed|service/.test(e.error)){b.textContent='The microphone was refused';b.disabled=true}};
  r.onend=()=>{if(ear===r)ear=null;if(!b.disabled)b.textContent='Speak it';b.setAttribute('aria-pressed','false')};
  try{r.start();ear=r;b.textContent='Listening. Tap to stop';b.setAttribute('aria-pressed','true')}catch(x){}});
}
function build(box){
 const n=+box.dataset.n,q=Q[n];if(!q)return;const id='say'+n;
 const h=el('p','say-q',q[0]);h.id=id;box.append(h);
 const row=el('div','say-w');row.setAttribute('role','group');row.setAttribute('aria-labelledby',id);box.append(row);
 const more=el('div','say-m');more.hidden=true;box.append(more);
 const lab=el('label','','A line in your own words, if you like'),ta=el('textarea');ta.rows=3;ta.maxLength=600;lab.append(ta);more.append(lab);
 if(Ear){const sp=el('button','say-e','Speak it');sp.type='button';sp.title='Your browser turns what you say into text. Some browsers send the sound to their own service to do it.';sp.setAttribute('aria-pressed','false');more.append(sp);speak(ta,sp)}
 const who=el('div'),nl=el('label','','Your name, as you’d like it seen'),nm=el('input');nm.type='text';nm.autocomplete='nickname';nm.maxLength=40;nl.append(nm);who.append(nl);more.append(who);
 const go=el('button','btn','Set it down');go.type='button';more.append(go);
 const note=el('p','say-n');note.setAttribute('role','status');box.append(note);
 const others=el('div','say-o');box.append(others);
 const btns=q.slice(1).map(([t,l,hold])=>{const b=el('button',hold?'hold':'',l);b.type='button';b.setAttribute('aria-pressed','false');b.dataset.t=t;row.append(b);return b});
 let word='';
 const pick=(t,quiet)=>{word=t;btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));more.hidden=!t;if(n===3&&window.beam&&!quiet)window.beam(t==='YES'?2.6:t==='DIFFERENT'?-1.5:0)};
 const keep=()=>mem.set('2027:draft:'+n,JSON.stringify({w:word,l:ta.value}));
 const F={n,box,note,others,btns,nm,
  own(a){if(!a||!a.w)return;note.replaceChildren();if(n===3&&a.w==='YES')note.append(el('b','','It moved.'),' When a thing is balanced, one person’s weight is enough.',el('br'));note.append('You said: ',el('b','',label(n,a.w)+'.'),a.line?' '+curl(a.line)+' ':' ');if(!LIVE)note.append('It stays on this device: this is a preview.')}};
 btns.forEach(b=>b.addEventListener('click',()=>{const same=word===b.dataset.t&&!more.hidden;pick(b.dataset.t);if(same){more.hidden=true}keep()}));
 ta.addEventListener('input',keep);nm.addEventListener('input',()=>mem.set('2027:name',nm.value));
 nm.value=me||mem.get('2027:name')||'';
 try{const d=JSON.parse(mem.get('2027:draft:'+n)||'null'),s=JSON.parse(mem.get('2027:said:'+n)||'null');if(s&&s.w){ta.value=s.line||'';pick(s.w,true);more.hidden=true;F.own(s);go.textContent='Change it'}else if(d&&d.w){ta.value=d.l||'';pick(d.w,true)}}catch(e){}
 go.addEventListener('click',()=>{
  if(ear)ear.stop();
  const line=ta.value.trim().replace(/\s+/g,' ');
  if(!LIVE){mem.set('2027:said:'+n,JSON.stringify({w:word,line}));mem.del('2027:draft:'+n);more.hidden=true;F.own({w:word,line});go.textContent='Change it';return}
  const name=me||clean(nm.value);if(!name){note.textContent='Give the name your words go under first.';nm.focus();return}
  if(!window.beachVoice){note.textContent='The beach did not load just now. Your words are kept here: try again in a moment.';return}
  go.disabled=true;note.textContent='Setting it down…';
  const door=!me&&beachVoice.enter?beachVoice.enter({field:FAM,name}):Promise.resolve({ok:true});
  door.then(d=>d&&d.ok?beachVoice.say({field:FAM,at:at(n),text:word+(line?' — '+line:''),name}):d).then(r=>{
   if(!r||!r.ok){const c=r&&r.code;note.textContent=c==='lock_required'||c==='handle_bound'||(r&&r.status===403)?'That name’s words are kept under another key. If it’s yours, use the device you used before, or choose another name.':r&&r.quiet?'':'Not set down: '+((r&&r.error)||'the beach did not answer')+'.';return}
   me=clean(r.name||name);mem.set('render:who',me);mem.set('2027:said:'+n,JSON.stringify({w:word,line}));mem.del('2027:draft:'+n);more.hidden=true;F.own({w:word,line});go.textContent='Change it';forms.forEach(f=>f.nm.value=me);read()
  },e=>{note.textContent='The beach could not be reached: '+e.message}).then(()=>{go.disabled=false})});
 forms.push(F);
}
$$('.say').forEach(build);

/* what everybody has said, when the page stands on its own site */
const node=(b,a)=>{let c=b;for(const d of a.replace('.','')){if(!c||typeof c!=='object')return null;c=c[d]}return c},voice=v=>{while(v&&typeof v==='object')v=v._;return typeof v==='string'?v:''};
function paint(){forms.forEach(f=>{const all=Object.keys(mirrors).map(h=>({h,...parse(f.n,voice(node(mirrors[h],at(f.n))))})).filter(a=>a.w||a.line);
 f.btns.forEach(b=>{const k=all.filter(a=>a.w===b.dataset.t).length;let s=$('small',b);if(!s){s=el('small');b.append(s)}s.textContent=k||''});
 f.others.replaceChildren(...all.filter(a=>a.line&&a.h!==me).slice(0,6).map(a=>{const p=el('p');p.append(el('b','',a.h),a.w?' · '+label(f.n,a.w)+'. ':' · ',curl(a.line));return p}));
 const mine=all.find(a=>a.h===me);if(mine)f.own(mine)})}
function read(){return fetch('/api/mirrors?family='+FAM,{headers:{Accept:'application/json'},cache:'no-store'}).then(r=>{if(r.ok)tag=r.headers.get('ETag')||'';return r.ok?r.json():null}).then(d=>{mirrors=(d&&d.mirrors)||{};if(d&&d.now&&window.sundial)window.sundial(String(d.now.address));paint()},()=>{})}
if(LIVE){const s=document.createElement('script');s.src='https://beach.happyseaurchin.com/button/voice.js';s.defer=true;document.head.append(s);read();
 /* a line shows as it is said: every three seconds, while the page is in sight and somebody has touched it within ten minutes, asked with the tag held (/api/mirrors), and read again only where something is new; what theme.js's siteLive.follow does on every page that carries it */
 ['pointermove','pointerdown','keydown','wheel','touchstart'].forEach(t=>addEventListener(t,()=>{here=Date.now()},{capture:true,passive:true}));
 setInterval(()=>{if(document.hidden||!tag||Date.now()-here>6e5)return;fetch('/api/mirrors?family='+FAM,{headers:{Accept:'application/json','If-None-Match':tag},cache:'no-store'}).then(r=>{if(r.status===200&&r.headers.get('ETag')!==tag)read()},()=>{})},3000);
 const l=$('#live-links');if(l)l.insertAdjacentHTML('beforeend',' · <a href="/proposal/'+FAM+'">Every point, and what people have said</a> · <a href="https://mirror.onen.ai/?pool='+FAM+'">Talk about it together</a>')}

/* copying, and passing on */
function copy(text,b,said){const was=b.dataset.was||(b.dataset.was=b.textContent),ok=t=>{b.textContent=t;clearTimeout(b.t);b.t=setTimeout(()=>b.textContent=was,2400)};
 const old=()=>{const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();let k=false;try{k=document.execCommand('copy')}catch(e){}t.remove();ok(k?said:'Not copied')};
 try{navigator.clipboard.writeText(text).then(()=>ok(said),old)}catch(e){old()}}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copy($('#'+b.dataset.copy).textContent.trim(),b,'Copied')));
$$('[data-share]').forEach(sh=>{const url=LIVE?location.origin+location.pathname:HOME;sh.addEventListener('click',()=>{if(LIVE&&navigator.share)navigator.share({title:document.title,url}).catch(()=>{});else copy(url,sh,'Link copied')})});
})();
