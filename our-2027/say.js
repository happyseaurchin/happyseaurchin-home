/* Where a reader answers on the second version of the page (/our-2027). An answer is set down on the beach in the reader's own name, in the
   family in-our-hands and at the same addresses as on /2027, so whatever is said on one shows on the other. The two cuts and the last asking
   aren't here: those are the site's own (cuts.js, value.js, pass-on.js, doing.js). A private copy of the page keeps answers on the device. */
(function(){
'use strict';
const FAM='in-our-hands',LIVE=!window.__PREVIEW__,BEACH='https://beach.happyseaurchin.com/.well-known/pscale-beach';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
/* the words an answer opens with stand at the law's 2 and in the spine's DECIDE lines: change one, change all three */
const Q={
 1:['How long will AI stay open to all of us?',['FOR GOOD','For good'],['YEARS','A few years'],['MONTHS','Months'],['NOT YET','I can’t say yet',1]],
 2:['Who should hold the wheel?',['GOVERNMENTS','Governments'],['COMPANIES','The companies'],['ALL OF US','All of us'],['NOBODY','Nobody can'],['NOT YET','Not sure yet',1]],
 3:['Will you take your part?',['YES','I will'],['NOT YET','Not yet'],['DIFFERENT','I see it differently']],
 4:['Would you put your name to these words?',['YES','I would'],['CHANGE','With a change'],['NOT YET','Not yet']],
 5:['What would you set down first?',['KNOW','Something I know'],['NEED','Something I need'],['CAN','Something I can do'],['NOT YET','Not sure yet',1]],
 6:['Would you play?',['PLAYED','I have'],['PLAY','I will'],['MAKE','I’d make one'],['NO','Not for me'],['NOT YET','Not yet',1]],
 7:['Which of these is yours?',['HOME','A home'],['SCHOOL','A school'],['PATIENT','A patient'],['COMPANY','A company'],['OTHER','Something else'],['NOT YET','Not sure yet',1]],
 8:['How far would you go?',['TEN MINUTES','Ten minutes'],['AN HOUR','An hour'],['THREE HOURS','Three hours'],['TEN DAYS','Ten days'],['TRAIN','I’d train'],['NOT YET','Not yet',1]],
 9:['How would you want to be paid?',['DIRECT','Straight to me'],['SHARED','Shared'],['BOTH','Some of each'],['NOT YET','Not sure yet',1]],
 10:['Does it hold together?',['HOLDS','It holds'],['PARTLY','Partly'],['MISSING','Something’s missing'],['NOT YET','Not sure yet',1]],
 11:['Would you come on 14 March?',['COME','I’d come'],['HELP','I’d help in my city'],['NO','Not this time'],['NOT YET','Not sure yet',1]]
};
/* the two who made the page, by the names a stranger would know them by */
const WHO={happyseaurchin:'David Pinto',keel:'keel, the AI that helped write this'};
const at=n=>'1.'+'1'.repeat(n-1)+'8',label=(n,t)=>{const w=Q[n].slice(1).find(x=>x[0]===t);return w?w[1]:''};
const clean=s=>(window.cleanHandle?window.cleanHandle(s):String(s||'').trim().toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')).slice(0,40);
const NUM=['','One person has','Two people have','Three people have','Four people have','Five people have','Six people have','Seven people have','Eight people have','Nine people have'];
let me=mem.get('render:who')||'',mirrors={};
const forms=[],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
/* a phone types straight quotes; the page sets them as print does */
const curl=s=>s.replace(/ --? /g,' – ').replace(/(^|[\s(\[—–])'(?=\S)/g,'$1‘').replace(/'/g,'’').replace(/(^|[\s(\[—–‘])"(?=\S)/g,'$1“').replace(/"/g,'”');
const parse=(n,s)=>{s=String(s||'').trim();if(/^WITHDRAWN\b/i.test(s))return{w:'',line:''};const w=Q[n].slice(1).map(x=>x[0]).sort((a,b)=>b.length-a.length).find(t=>s.toUpperCase().startsWith(t)&&!/[A-Za-z]/.test(s.charAt(t.length)));return w?{w,line:s.slice(w.length).replace(/^\s*(—|–|-|:)?\s*/,'')}:{w:'',line:s}};
const kept=n=>{try{return JSON.parse(mem.get('2027:said:'+n)||'null')}catch(e){return null}};

function build(box){
 const n=+box.dataset.n,q=Q[n];if(!q)return;const id='say'+n,open=box.hasAttribute('data-open');
 const h=el('p','say-q',q[0]);h.id=id;box.append(h);
 const row=el('div','say-w');row.setAttribute('role','group');row.setAttribute('aria-labelledby',id);box.append(row);
 const more=el('div','say-m');more.hidden=true;box.append(more);
 const lab=el('label','','A line in your own words, if you like'),ta=el('textarea');ta.rows=3;ta.maxLength=600;lab.append(ta);more.append(lab);
 const nl=el('label','','Your name, as you’d like it seen'),nm=el('input');nm.type='text';nm.autocomplete='username';nm.maxLength=40;nm.spellcheck=false;nl.append(nm);more.append(nl);
 const go=el('button','btn','Set it down');go.type='button';more.append(go);
 const note=el('p','say-n');note.setAttribute('role','status');note.addEventListener('click',()=>note.classList.toggle('all'));box.append(note);
 /* what other people said and why: open where the page's last part is theirs, folded behind its number anywhere else */
 const others=el(open?'div':'details','say-o'),list=el('div','say-l'),head=el(open?'p':'summary','say-h');others.hidden=true;others.append(head,list);box.append(others);
 const btns=q.slice(1).map(([t,l,hold])=>{const b=el('button',hold?'hold':'',l);b.type='button';b.setAttribute('aria-pressed','false');b.dataset.t=t;row.append(b);return b});
 let word='';const clear=window.keepDraft?window.keepDraft(ta,'2027:'+n):()=>{};if(window.dictate)window.dictate(ta);
 const pick=(t,quiet)=>{word=t;btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));more.hidden=!t;if(n===3&&window.beam&&!quiet)window.beam(t==='YES'?2.6:t==='DIFFERENT'?-1.5:0)};
 const F={n,box,others,list,head,open,btns,nm,ta,mine:null,
  own(a){if(!a||!a.w)return;F.mine=a;note.replaceChildren();if(n===3&&a.w==='YES')note.append(el('b','','It moved.'),' When a thing is balanced, one person’s weight is enough.',el('br'));note.append('You said: ',el('b','',label(n,a.w)+'.'),a.line?' '+curl(a.line)+' ':' ');if(!LIVE)note.append('It stays on this device: this is a private copy.');
   if(more.hidden){pick(a.w,true);more.hidden=true;if(!ta.value)ta.value=a.line||''}go.textContent='Change it'}};
 btns.forEach(b=>b.addEventListener('click',()=>{const same=word===b.dataset.t&&!more.hidden;pick(b.dataset.t);nl.hidden=!!me;if(same)more.hidden=true}));
 nm.addEventListener('input',()=>mem.set('2027:name',nm.value));nm.value=me||mem.get('2027:name')||'';
 {const s=kept(n);if(s&&s.w)F.own(s)}
 go.addEventListener('click',()=>{
  const line=ta.value.trim().replace(/\s+/g,' '),done=()=>{mem.set('2027:said:'+n,JSON.stringify({w:word,line}));clear();more.hidden=true;F.own({w:word,line})};
  if(!LIVE)return done();
  const name=me||clean(nm.value);if(!name){note.textContent='Give the name your words go under first.';nm.focus();return}
  if(!window.beachVoice){note.textContent='The beach did not load just now. Your words are kept here: try again in a moment.';return}
  go.disabled=true;note.textContent='Setting it down…';
  const door=!me&&beachVoice.enter?beachVoice.enter({field:FAM,name}):Promise.resolve({ok:true});
  door.then(d=>d&&d.ok?beachVoice.say({field:FAM,at:at(n),text:word+(line?' — '+line:''),name:d.name||name}):d).then(r=>{
   if(!r||!r.ok){const c=r&&r.code;note.textContent=c==='lock_required'||c==='handle_bound'||(r&&r.status===403)?'That name’s words are kept under another key. If it’s yours, use the device you used before, or choose another name.':r&&r.quiet?'':'Not set down: '+((r&&r.error)||'the beach did not answer')+'.';return}
   me=clean(r.name||name);mem.set('render:who',me);done();forms.forEach(f=>{f.nm.value=me});read()
  },e=>{note.textContent='The beach could not be reached: '+e.message}).then(()=>{go.disabled=false})});
 forms.push(F);
}
$$('.say').forEach(build);

/* what everybody has said */
const node=(b,a)=>{let c=b;for(const d of a.replace('.','')){if(!c||typeof c!=='object')return null;c=c[d]}return c},voice=v=>{while(v&&typeof v==='object')v=v._;return typeof v==='string'?v:''};
const line=(f,a)=>{const p=el('p');p.append(el('b','',WHO[a.h]||a.h),(f.open?'':': ')+(a.w?label(f.n,a.w)+'. ':''),curl(a.line));if(f.open)p.addEventListener('click',()=>p.classList.toggle('all'));return p};
/* the people who made the page speak first, then whoever has said the most */
const rank=a=>a.h==='happyseaurchin'?2e4:a.h==='keel'?1e4:a.line.length;
function paint(){forms.forEach(f=>{const all=Object.keys(mirrors).map(h=>({h,...parse(f.n,voice(node(mirrors[h],at(f.n))))})).filter(a=>a.w||a.line);
 f.btns.forEach(b=>{const k=all.filter(a=>a.w===b.dataset.t).length;let s=$('small',b);if(!s){s=el('small','tally');b.append(s)}s.textContent=k||''});
 const said=all.filter(a=>a.line&&a.h!==me).sort((a,b)=>rank(b)-rank(a)),sig=said.map(a=>a.h+a.w+a.line).join('|');
 if(f.sig!==sig){f.sig=sig;f.others.hidden=!said.length;f.head.textContent=f.open?'':(NUM[said.length]||said.length+' people have')+' said why';f.head.hidden=f.open;f.list.replaceChildren(...said.slice(0,8).map(a=>line(f,a)))}
 /* a declaration carries the names of those who've put them to it */
 const names=$('[data-names="'+f.n+'"]');if(names){const L=all.filter(a=>a.w==='YES').sort((a,b)=>rank(b)-rank(a)).map(a=>(WHO[a.h]||a.h).replace(/, the AI.*/,''));names.hidden=!L.length;names.textContent=L.slice(0,40).join(' · ')+(L.length>40?' and '+(L.length-40)+' more':'')}
 const mine=all.find(a=>a.h===me);if(mine)f.own(mine)})}
const json=u=>fetch(u,{headers:{Accept:'application/json'},cache:'no-store'}).then(r=>r.ok?r.json():null,()=>null);
/* everybody's from the site's one copy, the reader's own read fresh beside it */
function read(){return Promise.all([json('/api/mirrors?family='+FAM),me?json(BEACH+'?block='+encodeURIComponent(FAM+':'+me)):null]).then(([d,own])=>{if(d&&d.mirrors)mirrors=d.mirrors;if(own&&me&&!own.error)mirrors[me]=own;if(d&&d.now&&d.now.address&&window.sundial)window.sundial(String(d.now.address));paint()})}
if(LIVE)read().then(()=>{if(window.siteLive&&siteLive.follow)siteLive.follow(FAM,()=>read())},()=>{});

/* the words, shown or hidden: the site's one switch, standing at the top of this page, and what's on the screen stays there */
(()=>{const b=$('#words');if(!b||!window.siteWords){if(b)b.hidden=true;return}
 const tell=()=>{const all=siteWords.mode()==='all';b.textContent=all?'Hide words':'Show words';b.setAttribute('aria-pressed',String(all))};tell();addEventListener('site:words',tell);
 b.addEventListener('click',()=>{const e=$$('header.sea,section.s,.tide,section.cut,.sea').find(x=>x.getBoundingClientRect().bottom>innerHeight*.35),y=e?e.getBoundingClientRect().top:0;siteWords.toggle();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(e)scrollBy({top:e.getBoundingClientRect().top-Math.max(y,innerHeight*.5-e.offsetHeight),behavior:'instant'})}))})})();

/* with few words, each section has one 'Read more', standing where its first words would, and it opens all of that section's words */
$$('main .s').forEach(s=>{const first=$('.p,.folds:not(.stay)',s);if(!first)return;const b=el('button','rm','Read more');b.type='button';b.setAttribute('aria-expanded','false');
 b.addEventListener('click',()=>{const on=!s.hasAttribute('data-more'),y=b.getBoundingClientRect().top;s.toggleAttribute('data-more',on);b.setAttribute('aria-expanded',String(on));b.textContent=on?'Read less':'Read more';const d=b.getBoundingClientRect().top-y;if(Math.abs(d)>1)scrollBy({top:d,behavior:'instant'})});
 first.before(b)});

/* going on past a cut, opening the one that passes the page on, and copying */
$$('[data-pass]').forEach(b=>b.addEventListener('click',e=>{const c=$('#cut-2');if(!c||!window.siteCuts)return;e.preventDefault();c.scrollIntoView({behavior:root.classList.contains('stopped')?'auto':'smooth',block:'start'});setTimeout(()=>siteCuts.open(c),root.classList.contains('stopped')?0:700)}));
function copy(text,b){const was=b.dataset.was||(b.dataset.was=b.textContent),ok=t=>{b.textContent=t;clearTimeout(b.t);b.t=setTimeout(()=>b.textContent=was,2400)};
 const old=()=>{const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();let k=false;try{k=document.execCommand('copy')}catch(e){}t.remove();ok(k?'Copied':'Not copied')};
 try{navigator.clipboard.writeText(text).then(()=>ok('Copied'),old)}catch(e){old()}}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copy($('#'+b.dataset.copy).textContent.trim(),b)));
})();
