/* The moving pictures of the second version of "2027, in our hands" (/our-2027). They are the first version's (/2027/pictures.js) with the words
   beneath them saying AI where they said "it", the words switch left to the site, and the line at the top marked where the two cuts are.
   The films, the lights, the stars, the sand and the games stay in /2027/, one copy for both. Each picture draws only while it is on the
   screen, and stands still when movement is off. */
(function(){
'use strict';
const OWN='/2027/';  // the films and the games are the first version's
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],TAU=Math.PI*2;
const root=document.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)');
const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let stopped=rm.matches||mem.get('2027:still')==='1';
root.classList.toggle('stopped',stopped);
const loops=[],turns=[],nudges=[];
/* Where is the reader? Usually the window says. Some apps lay the whole page out at once and scroll it from outside: there the last touch says. */
let touch=null;const deep=()=>screen.height||800,tall=()=>innerHeight>1.7*deep();
const view=()=>!tall()?[0,innerHeight]:touch===null?[0,deep()]:[touch-scrollY-.7*deep(),touch-scrollY+.3*deep()];
const seen=(el,m)=>{const v=view(),r=el.getBoundingClientRect();return r.top<v[1]+m&&r.bottom>v[0]-m};
['touchstart','touchmove'].forEach(n=>addEventListener(n,e=>{if(e.touches[0])touch=e.touches[0].clientY+scrollY},{passive:true}));
const laid=()=>root.classList.toggle('laid',tall());laid();addEventListener('resize',laid);
setInterval(()=>{if(document.hidden)return;loops.forEach(l=>l.go());nudges.forEach(f=>f())},300);
/* draw(t,dt) is called while el is near the screen; with movement off it is called once, and again whenever something is changed */
function loop(el,draw){
 let raf=0,io=false,last=0,t=0,drawn=false;
 const on=()=>io&&(!tall()||seen(el,.45*deep()));
 const f=now=>{raf=0;drawn=true;const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;t+=stopped?0:dt;draw(t,stopped?0:dt);if(!stopped&&!document.hidden&&on())raf=requestAnimationFrame(f)};
 const L={go(){if(!raf&&!stopped&&on()){last=0;raf=requestAnimationFrame(f)}},one(){if(!raf){last=0;raf=requestAnimationFrame(f)}}};
 new IntersectionObserver(e=>{io=e[e.length-1].isIntersecting;if(io&&!drawn)L.one();else L.go()},{rootMargin:'60px'}).observe(el);
 let rw=0;new ResizeObserver(()=>{if(el.clientWidth!==rw){rw=el.clientWidth;L.one()}}).observe(el);
 loops.push(L);return L;
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loops.forEach(l=>l.go())});
function fit(c){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight,W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H;c.fresh=true}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return[g,w,h]}
const ease=(a,b,dt,k)=>stopped||!dt?b:a+(b-a)*(1-Math.exp(-dt*k));
const mix=(a,b,m)=>a+(b-a)*m,clamp=(x,a,b)=>x<a?a:x>b?b:x,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const rnd=s=>()=>{s=s*16807%2147483647;return(s-1)/2147483646};
const say=(el,t)=>{if(el&&el.textContent!==t)el.textContent=t};
/* two buttons, one picture */
function pair(id,fn){const b=$$('#'+id+' button');b.forEach((x,i)=>x.addEventListener('click',()=>{b.forEach((y,k)=>y.setAttribute('aria-pressed',String(k===i)));fn(i,x)}));return i=>b[i]&&b[i].click()}
/* once, when something first comes into view */
function first(el,fn,at){if(!el)return;const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn()}},{rootMargin:'0px 0px '+(at||'-28%')+' 0px'});o.observe(el)}

/* ── the year, behind the sea. Three quarters of it stand above the horizon as 2027 begins, and it climbs a little every month. edge.js knows where the top of the sea is in every frame of the film, so a wave that comes in front of the year covers it ── */
const shape=()=>innerWidth>innerHeight?'l':'p';
const year=(()=>{const h=$('#hero'),y=$('.year'),g=$('.glint'),v=$('#hero .v'),E=window.EDGE,rows={};let T=0,K=shape(),R=.75,G=null;
 const rise=k=>{if(rows[k])return rows[k];const e=E[k],a=new Float32Array(e.w*e.n);let i=0,f=0;for(let j=0;j<e.n;j++){let r=f+=e.d.charCodeAt(i)-79;a[i++]=r;for(let c=1;c<e.w;c++){r+=e.d.charCodeAt(i)-79;a[i++]=r}}return rows[k]=a};
 /* the film fills its box as a cover does, its horizon held at e.y of the way down; everything here is measured from the year's own corner */
 const measure=()=>{const o=h.getBoundingClientRect(),b=y.getBoundingClientRect(),e=E[K],W=v.clientWidth,H=v.clientHeight,fw=K==='l'?16/9:9/16,s=Math.max(W/fw,H);
  G={w:b.width,x:(W-fw*s)/2-(b.left-o.left),st:fw*s*e.u,y:v.offsetTop+H*e.y-(b.top-o.top),q:e.q*s,full:b.width*.366*R}};
 const cut=t=>{T=t;if(!E)return;if(!G)measure();const e=E[K],a=rise(K),j=t*e.n/12%e.n,j0=Math.floor(j),A=j0*e.w,B=(j0+1)%e.n*e.w,p=[];let up=0,n=0;
  for(let c=Math.max(0,Math.floor(-G.x/G.st)-1);c<e.w;c++){const x=G.x+(c+.31)*G.st,q=G.y-mix(a[A+c],a[B+c],j-j0)*G.q;p.push(x.toFixed(1)+'px '+(q+.6).toFixed(1)+'px');up+=clamp(q/G.full,0,1);n++;if(x>G.w)break}
  y.style.clipPath='polygon(-2px -2px,'+(G.w+2).toFixed(0)+'px -2px,'+p.reverse().join(',')+')';g.style.opacity=(.32*(up/n)**3).toFixed(3)};
 const fresh=(k=K,t=T)=>{K=k;G=null;cut(t)};
 /* the sundial's own year, season and month: 2026 4 3 is December */
 const climb=a=>{const m=(+a.slice(0,4)-2027)*12+(+a[4]-1)*3+ +a[5];if(!(m>-1e4))return;R=.75+.25*clamp(m/12,0,1);h.style.setProperty('--r',R.toFixed(3));$('#dawn').setAttribute('y2',(372*R).toFixed(0));fresh()};
 const on=/[?&]on=(\d{4})-(\d\d)/.exec(location.search),d=on?new Date(+on[1],+on[2]-1,1):new Date();climb(''+d.getFullYear()+(Math.floor(d.getMonth()/3)+1)+(d.getMonth()%3+1));
 addEventListener('resize',()=>fresh());if(!on)window.sundial=climb;return{cut,fresh}})();

/* ── the sea: a still at once, the film when it can play ── */
$$('[data-sea]').forEach(v=>{
 const name=v.dataset.sea;let film=null,k='';
 const make=()=>{if(film||stopped)return;const c=navigator.connection;if(c&&c.saveData)return;
  film=document.createElement('video');film.muted=true;film.loop=true;film.playsInline=true;film.setAttribute('playsinline','');film.setAttribute('aria-hidden','true');film.preload='auto';film.tabIndex=-1;
  k=shape();film.src=OWN+(name==='night'&&window.EDGE?EDGE[k].f:name+'_'+k+'.mp4');film.addEventListener('playing',()=>film&&film.classList.add('on'));v.append(film);
  if(name==='night'){const f=film,own=!!f.requestVideoFrameCallback,step=own?(_,m)=>{if(f===film){year.cut(m.mediaTime);f.requestVideoFrameCallback(step)}}:()=>{if(f===film){if(!f.paused)year.cut(f.currentTime);requestAnimationFrame(step)}};year.fresh(k,0);own?f.requestVideoFrameCallback(step):step()}};
 addEventListener('resize',()=>{if(k&&k!==shape()){k=shape();if(film){film.remove();film=null}if(name==='night')year.fresh(k,0);was=false;play()}});
 let io=false,was=false;const play=()=>{const near=io&&(!tall()||seen(v,name==='day'?.6*deep():0))&&!stopped;if(near){make();if(film&&film.paused){const p=film.play();if(p)p.catch(()=>{})}}else if(was&&film)film.pause();was=near};
 new IntersectionObserver(e=>{io=e[e.length-1].isIntersecting;play()},{rootMargin:name==='day'?'900px':'60px'}).observe(v);turns.push(play);nudges.push(()=>{if(tall())play()});
});

/* ── who it is addressed to: a light goes down the list ── */
(()=>{const li=$$('.to li');let i=0,h=0,on=false;const step=()=>{li.forEach((l,k)=>l.classList.toggle('lit',k===i));i=(i+1)%li.length};
 const go=()=>{clearInterval(h);if(stopped){li.forEach(l=>l.classList.add('lit'));return}if(on){step();h=setInterval(step,2100)}};
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;on?go():clearInterval(h)}).observe($('.to'));turns.push(go)})();

/* ── the Earth, a light for every million people ── */
(()=>{const c=$('#globe'),cap=$('#globe-c');if(!c||!window.PEOPLE)return;
 const b=atob(window.PEOPLE),n=b.length/4,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n),i16=k=>{const v=b.charCodeAt(k)|b.charCodeAt(k+1)<<8;return v>32767?v-65536:v},r=rnd(2027);
 for(let i=0;i<n;i++){const la=i16(i*4)/100*Math.PI/180,lo=i16(i*4+2)/100*Math.PI/180;X[i]=Math.cos(la)*Math.sin(lo);Y[i]=Math.sin(la);Z[i]=Math.cos(la)*Math.cos(lo);A[i]=r();B[i]=.045+.05*r()}
 const words={1945:'The atomic bomb, in 1945. Eight people sat on the committee that advised how to use it, and the rest of the world was not asked.',now:'AI, now. Each light is a million people, near where they live. At any moment about 1,200 of the 8,300 shine: as many as use one AI, ChatGPT, in a week. Which ones is chance, and keeps changing.',shut:'AI, if it were kept for chosen organisations. Nobody knows how few they would be, or where, so this is only a picture.'};
 let mode='now',spin=-1.35,tilt=.42,lit=1,eight=0,few=0;const S=.1446,W=[38.9*Math.PI/180,-77*Math.PI/180];
 const draw=(t,dt)=>{const[g,w,h]=fit(c),R=Math.min(w,h)*.485,cx=w/2,cy=h/2;g.clearRect(0,0,w,h);
  lit=ease(lit,mode==='now'?1:0,dt,2.2);eight=ease(eight,mode==='1945'?1:0,dt,2.6);few=ease(few,mode==='shut'?1:0,dt,2.2);
  if(mode==='1945'){const to=-W[1];let d=(to-spin)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;spin=stopped||!dt?spin+d:spin+d*(1-Math.exp(-dt*2.4));tilt=ease(tilt,.60,dt,2)}else{spin+=dt*.075;tilt=ease(tilt,.36,dt,2)}
  if(stopped&&mode!=='1945')spin=-.62;
  const ca=Math.cos(spin),sa=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
  // the edge of the world, with the light coming round it from the right
  let q=g.createRadialGradient(cx,cy,R*.2,cx,cy,R);q.addColorStop(0,'rgba(22,42,52,.9)');q.addColorStop(1,'rgba(12,25,31,.95)');g.fillStyle=q;g.beginPath();g.arc(cx,cy,R,0,TAU);g.fill();
  q=g.createLinearGradient(cx-R*.2,cy+R*.4,cx+R,cy-R*.3);q.addColorStop(0,'rgba(255,184,147,0)');q.addColorStop(1,'rgba(255,184,147,.95)');g.strokeStyle=q;g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,R,-1.25,.95);g.stroke();
  const s=clamp(R/210,.95,1.75),dim=[[],[],[]],hot=[];
  for(let i=0;i<n;i++){const x=X[i]*ca+Z[i]*sa,z0=-X[i]*sa+Z[i]*ca,y=Y[i]*ct-z0*st,z=Y[i]*st+z0*ct;if(z<.02)continue;const px=cx+x*R,py=cy-y*R;
   dim[z<.3?0:z<.65?1:2].push(px,py);
   let k=0;if(lit>.01){const f=(A[i]+t*B[i])%1;if(f<S)k=lit*smooth(Math.min(f,S-f)/.02)*Math.min(1,z*2.2)}
   if(few>.01&&i<46)k=Math.max(k,few*Math.min(1,z*2.2));
   if(k>.03)hot.push(px,py,k)}
  const base=[.26,.42,.58];for(let k=0;k<3;k++){g.fillStyle='rgba(196,214,220,'+(base[k]*mix(.5,1,lit)).toFixed(3)+')';g.beginPath();const a=dim[k];for(let i=0;i<a.length;i+=2)g.rect(a[i]-s/2,a[i+1]-s/2,s,s);g.fill()}
  g.globalCompositeOperation='lighter';
  for(let i=0;i<hot.length;i+=3){const k=hot[i+2];g.globalAlpha=k*.20;g.fillStyle='#ffb27f';g.beginPath();g.arc(hot[i],hot[i+1],s*3.1,0,TAU);g.fill();g.globalAlpha=k;g.fillStyle='#ffe2c4';g.beginPath();g.arc(hot[i],hot[i+1],s*.95,0,TAU);g.fill()}
  g.globalAlpha=1;
  if(eight>.01){const la=W[0],lo=W[1],vx=Math.cos(la)*Math.sin(lo),vy=Math.sin(la),vz=Math.cos(la)*Math.cos(lo),x=vx*ca+vz*sa,z0=-vx*sa+vz*ca,y=vy*ct-z0*st,z=vy*st+z0*ct;
   if(z>0)for(let k=0;k<8;k++){const a=k/8*TAU,px=cx+x*R+Math.cos(a)*R*.045,py=cy-y*R+Math.sin(a)*R*.045;g.globalAlpha=eight*.25;g.fillStyle='#ff9a66';g.beginPath();g.arc(px,py,s*6,0,TAU);g.fill();g.globalAlpha=eight;g.fillStyle='#fff0e0';g.beginPath();g.arc(px,py,s*1.9,0,TAU);g.fill()}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'};
 const L=loop(c,draw);
 $$('#globe-b button').forEach(x=>x.addEventListener('click',()=>{$$('#globe-b button').forEach(y=>y.setAttribute('aria-pressed',String(y===x)));mode=x.dataset.m;say(cap,words[mode]);L.one()}));
})();

/* ── the year 2026, as a line ── */
(()=>{const el=$('#line');if(!el)return;let done=false;
 const draw=()=>{const w=el.clientWidth;if(!w)return;const wide=w>720,H=wide?250:290,y=wide?160:178,x=d=>w*d/455,a=x(163),b=x(182),c=x(355),e=w,f=wide?17:15,k=done||stopped?'':' style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2.6s cubic-bezier(.5,.1,.2,1) forwards"',
   T=(px,py,s,an,q)=>'<text x="'+px+'" y="'+py+'" text-anchor="'+(an||'start')+'" style="font-size:'+f+'px"'+(q?' class="q"':'')+'>'+s+'</text>';
  const up=y-(wide?92:104),dash='<line x1="'+c+'" x2="'+e+'" y1="'+y+'" y2="'+y+'" stroke="#f1efe9" stroke-width="3" stroke-dasharray="3 9"/>';
  el.innerHTML='<svg height="'+H+'" viewBox="0 0 '+w+' '+H+'" aria-hidden="true"><style>@keyframes draw{to{stroke-dashoffset:0}}</style>'+
   '<path pathLength="1" d="M0 '+y+'H'+a+'"'+' stroke="#f1efe9" stroke-width="3" fill="none"'+k+'/><path pathLength="1" d="M'+b+' '+y+'H'+c+'" stroke="#f1efe9" stroke-width="3" fill="none"'+k+'/>'+dash+
   '<path pathLength="1" d="M'+c+' '+y+'C'+(c+(e-c)*.32)+' '+y+' '+(c+(e-c)*.36)+' '+up+' '+(c+(e-c)*.78)+' '+up+'H'+e+'" stroke="#ff8d5e" stroke-width="3" fill="none"'+k+'/>'+
   '<circle cx="'+a+'" cy="'+y+'" r="5" fill="#ff8d5e"/><circle cx="'+b+'" cy="'+y+'" r="5" fill="#f1efe9"/><circle cx="'+c+'" cy="'+y+'" r="5" fill="#ff8d5e"/>'+
   T(0,y-20,'open to anyone')+T(a,y+(wide?34:32),wide?'12 June, switched off':'12 June, off','end')+T(b,y+(wide?34:32),wide?'1 July, back on':'1 July, on')+
   T(wide?c-14:c,y+(wide?34:62),'21 December',wide?'end':'middle')+T(e,up-18,'for chosen partners','end')+T(e,y+(wide?34:32),wide?'for the rest of us':'the rest of us','end')+
   T(0,H-6,'January 2026','start',1)+T(e,H-6,'March 2027','end',1)+'</svg>'};
 let rw=0;new ResizeObserver(()=>{if(el.clientWidth!==rw){rw=el.clientWidth;draw()}}).observe(el);first(el,()=>{done=false;draw();done=true});
})();

/* ── the current: whoever holds the wheel is carried round ── */
(()=>{const c=$('#gyre'),cap=$('#gyre-c'),bt=$('#gyre-b');if(!c)return;
 const who=['the companies','governments','generals','one world body'],
  line=['The companies are steering AI. They can’t slow down, because the others won’t.','Governments are steering AI. They can’t slow down either, because other countries won’t.','Generals are steering AI. They can’t slow down, and now AI is armed.','One world body is steering AI: a few people again, in the same water.','Nobody has the wheel. Enough people turn a little, and the water itself goes another way.'],
  next=['Hand AI to governments','Hand AI to generals','Hand AI to one world body','Everyone, turn a little','Start again'];
 let st=0,m=0,a=2.2,rr=.72,P=null,pw=0;const r=rnd(77);
 const born=(p,w,h,any)=>{if(m>.5||any===2){p.x=any?r()*w:-8;p.y=r()*h}else{const R=Math.hypot(w,h)*.56*(any?Math.sqrt(r()):.72+.28*r()),q=r()*TAU;p.x=w/2+Math.cos(q)*R;p.y=h/2+Math.sin(q)*R*.72}p.u=p.x;p.v=p.y;p.l=.3+r()*.7;p.s=.75+r()*.6};
 const vel=(x,y,w,h,t)=>{const dx=x-w/2,dy=(y-h/2)/.72,d=Math.hypot(dx,dy)+1,R=Math.min(w,h/.72)*.5,k=clamp(d/R,.05,1.6),sp=78*Math.pow(k,-.45);
  const vx=(-dy/d)*sp-dx/d*13,vy=((dx/d)*sp-dy/d*13)*.72,ux=86+16*Math.sin(y*.013+t*.4),uy=15*Math.sin(x*.0085+t*.55+y*.01);return[mix(vx,ux,m),mix(vy,uy,m)]};
 const L=loop(c,(t,dt)=>{const[g,w,h]=fit(c);
  if(!P||pw!==w){pw=w;P=[];const N=Math.round(clamp(w*h/330,420,1150));for(let i=0;i<N;i++){const p={};born(p,w,h,1);P.push(p)}c.fresh=true}
  if(c.fresh){g.clearRect(0,0,w,h);c.fresh=false}
  m=ease(m,st===4?1:0,dt,1.1);
  const step=(dt,fade)=>{if(fade){g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,'+fade+')';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}g.lineCap='round';
   for(const q of[0,1,2]){g.strokeStyle=['rgba(150,178,186,.34)','rgba(190,210,214,.5)','rgba(241,239,233,.78)'][q];g.lineWidth=[1,1.2,1.5][q];g.beginPath();
    for(let i=q;i<P.length;i+=3){const p=P[i],[vx,vy]=vel(p.x,p.y,w,h,t);p.u=p.x;p.v=p.y;p.x+=vx*dt*p.s;p.y+=vy*dt*p.s;p.l-=dt*.06;
     const dd=Math.hypot(p.x-w/2,(p.y-h/2)/.72);if(p.l<0||p.x>w+12||(m<.5&&dd<Math.min(w,h)*.055)||p.x<-40||p.y<-40||p.y>h+40){born(p,w,h,p.l<0?(m>.5?2:1):0);continue}
     g.moveTo(p.u,p.v);g.lineTo(p.x,p.y)}g.stroke()}};
  if(stopped||!dt){g.clearRect(0,0,w,h);for(let i=0;i<46;i++)step(.03,0)}else step(dt,clamp(dt*2.6,.02,.12));
  // the one who holds it
  const out=1-smooth(m*1.6);a+=dt*(1.02-.16*st);rr=ease(rr,[.74,.58,.42,.27,.27][st],dt,1.2);if(out>.02){const R=Math.min(w*.5,h*.5/.72)*rr,x=w/2+Math.cos(a)*R,y=h/2+Math.sin(a)*R*.72;
   g.globalAlpha=out;g.fillStyle='rgba(14,28,34,.86)';g.font='600 17px "Hanken Grotesk",system-ui,sans-serif';const s=who[Math.min(st,3)],tw=g.measureText(s).width,left=x+tw+34>w*.84,bx=left?x-tw-30:x+14;g.fillRect(bx-2,y-15,tw+20,30);
   g.fillStyle='#ff8d5e';g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(s,bx+8,y+1);g.globalAlpha=1}
 });
 bt.addEventListener('click',()=>{st=(st+1)%5;say(cap,line[st]);bt.textContent=next[st];L.one()});
})();

/* ── the turning point: the horizon is the beam ── */
(()=>{const el=$('#turn');if(!el)return;let tilt=0,to=0,v=0,since=9;
 const L=loop(el,(t,dt)=>{since+=dt;if(stopped||!dt){el.style.setProperty('--tilt',to.toFixed(2)+'deg');return}
  const rest=to+Math.sin(t*.55)*.42*(since<4?.3:1);v+=((rest-tilt)*9-v*2.1)*dt;tilt+=v*dt;el.style.setProperty('--tilt',tilt.toFixed(3)+'deg')});
 window.beam=x=>{to=x;since=0;if(!stopped)v+=x>0?3.4:x<0?-1.6:1.2;L.one()};
})();

/* ── the declaration, written in sand, and the tide ── */
(()=>{const sand=$('#tide'),miss=$('#missive'),hold=$('#hold');if(!sand||typeof Tide==='undefined')return;
 let sea=null,st='wait',T=0,P=0,tau=-1,turned=false,held=false,rub=true,damp=0,raf=0,last=0,drawn=0,slow=0,woke=false,on=false;
 const at=e=>{const v=view(),b=e.getBoundingClientRect(),h=v[1]-v[0];return{top:(b.top-v[0])/h,bottom:(b.bottom-v[0])/h}};
 const label=s=>{hold.hidden=!s;if(s)hold.textContent=s};
 const paint=()=>{const l=st==='write'&&!turned&&sea.s?sea.s.lap(P):0;damp=Math.max(l,damp);sea.draw(T,P,tau,rub,l,damp)};
 const frame=now=>{raf=0;if(!sea||stopped)return;const p=at(sand);if(p.top>1.02||p.bottom<-.02||document.hidden){last=0;return}
  raf=requestAnimationFrame(frame);const gap=last?now-last:16;last=now;const dt=Math.min(.1,gap/1000),S=sea.s,near=p.top<.64&&p.bottom>.30;T+=dt;damp=Math.max(0,damp-dt*4);
  if(st==='wait'&&at(miss.firstElementChild).top<.66&&p.bottom>.35)start();
  if(st==='write'){
   if(near&&P<S.write+9)P+=dt;
   if(!turned&&!held&&P>=S.turn){turned=true;tau=0;rub=true}
   else if(!turned&&tau>=0)tau+=dt;
   else if(turned&&held&&tau<=S.brink)tau=Math.min(S.brink,tau+dt);
   else if(turned&&(near||tau>S.brink)){tau+=dt;if(tau>S.brink+.1&&!hold.hidden)label('');if(tau>S.end){st='blank';label('Write it again')}}
  }else if(tau>=0)tau+=dt;
  if(now-drawn<(st==='write'?12:30))return;drawn=now;paint();
  if(gap>45&&gap<400){if(++slow>40&&S.s>.8){slow=-1e9;sea.coarse=.62;sea.layout();paint()}}else if(slow>0)slow--};
 const run=()=>{if(sea&&!raf&&!stopped&&on){last=0;raf=requestAnimationFrame(frame)}};
 const start=()=>{st='write';P=0;turned=false;held=false;label('Hold the tide')};
 const whole=()=>{if(sea&&sea.s){st='still';P=1e4;tau=-1;turned=false;rub=false;damp=0;paint();label('Let the tide in')}};   // no movement: the words stand
 hold.addEventListener('click',()=>{
  if(!sea){const g=sand.classList.toggle('gone');label(g?'Write it again':'Let the tide in');return}
  if(stopped){const g=P>0;P=g?0:1e4;tau=-1;label(g?'Write it again':'Let the tide in');sea.draw(T,P,tau,false,0,0);return}
  if(st==='blank'||st==='still'){rub=false;start();tau=-1;const p=at(sand);if(p.top<-.12||p.top>.4)sand.scrollIntoView({behavior:'smooth',block:'start'});run();return}
  held=!held;label(held?'Let the tide in':'Hold the tide')});
 const plain=()=>{sea=null;sand.classList.remove('on');label(sand.classList.contains('gone')?'Write it again':'Let the tide in')};
 const begin=()=>{const make=()=>{try{sea=Tide.make(sand)}catch(e){sea=null}return!!sea};if(!make()){plain();return}
  const lay=()=>{if(!sea)return;if(sea.layout()){if(stopped)whole();else paint();sand.classList.add('on')}};lay();
  let w=sand.clientWidth,h=sand.clientHeight,q=0;new ResizeObserver(()=>{if(!sea||(sand.clientWidth===w&&Math.abs(sand.clientHeight-h)<2))return;w=sand.clientWidth;h=sand.clientHeight;clearTimeout(q);q=setTimeout(lay,140)}).observe(sand);
  sea.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();plain()});
  sea.cv.addEventListener('webglcontextrestored',()=>{if(!make())return;sand.classList.remove('gone');lay();run()});
  document.addEventListener('visibilitychange',()=>{if(sea&&!document.hidden){paint();run()}});
  run()};
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;run()}).observe(sand);nudges.push(()=>{if(tall()){wake();const p=at(sand);if(p.top<1.02&&p.bottom>-.02)run()}});
 let by=false;new IntersectionObserver(e=>{by=e[e.length-1].isIntersecting;wake()},{rootMargin:'1800px'}).observe(sand);
 const wake=()=>{if(by&&!woke&&(!tall()||seen(sand,1.5*deep()))){woke=true;Promise.race([document.fonts.load('400 20px "Libre Caslon Text"','Read').then(()=>document.fonts.ready),new Promise(k=>setTimeout(k,2500))]).then(begin,begin)}};
 turns.push(()=>{if(!sea)return;if(stopped)whole();else{if(st==='still'){st='wait';P=0;tau=-1;rub=false}run()}});
})();

/* ── the site where answers used to be kept ── */
first($('#bars'),()=>$('#bars').classList.remove('go0'),'-12%');

/* ── five sheets on one ground ── */
(()=>{const box=$('#sheets'),bs=$$('#lay button');if(!box)return;const col=['#1c39c9','#2b8f78','#e0a800','#e4552d','#8a4fc0'],E=.866,F=.5,S=236;
 const iso=(x,y,u)=>[(320+(x-y)*E).toFixed(1),(u+(x+y)*F).toFixed(1)],pt=(a,u)=>a.map(p=>iso(p[0],p[1],u).join(',')).join(' ');
 const L=(a,u,c,w,d)=>'<polyline points="'+pt(a,u)+'" fill="none" stroke="'+c+'" stroke-width="'+(w||2)+'"'+(d?' stroke-dasharray="'+d+'"':'')+' stroke-linecap="round" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,u,c,k)=>L([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],u,c,k);
 const inner=[
  (u,c)=>rect(24,24,188,188,u,c,1.6)+rect(24,24,94,94,u,c,1.6)+rect(118,118,94,94,u,c,1.6)+rect(118,118,47,47,u,c,1.6)+'<polygon points="'+pt([[141,118],[165,118],[165,142],[141,142]],u)+'" fill="'+c+'"/>',
  (u,c)=>[34,62,90,118,146,174,202].map((y,i)=>L([[30,y],[[190,150,204,120,176,206,96][i],y]],u,c,i===3?4:1.8)).join(''),
  (u,c)=>[44,98,152].map((y,i)=>'<polygon points="'+pt([[30,y],[56,y],[56,y+26],[30,y+26]],u)+'" fill="'+c+'"/>'+L([[76,y+13],[[186,150,200][i],y+13]],u,c,2)).join(''),
  (u,c)=>{const n=[[44,60],[104,36],[182,58],[72,132],[140,118],[202,140],[96,198],[168,196]],e=[[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[4,7],[6,7]];return e.map(([a,b])=>L([n[a],n[b]],u,c,1.6)).join('')+n.map(p=>{const q=iso(p[0],p[1],u);return'<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="6.4" ry="3.8" fill="'+c+'"/>'}).join('')},
  (u,c)=>[[64,64,34],[160,70,20],[76,164,20],[166,166,30]].map(([x,y,r])=>{const q=iso(x,y,u);return'<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+r*1.22+'" ry="'+r*.71+'" fill="none" stroke="'+c+'" stroke-width="2"/><ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+r*.5+'" ry="'+r*.29+'" fill="'+c+'"/>'}).join('')];
 const top=[318,244,170,96,22];
 let s='<svg viewBox="96 0 448 600" role="img" aria-label="Five sheets lying one above another, with one line passing through all of them"><g>';
 for(let i=0;i<5;i++){const u=top[i];s+='<g class="sheet" data-i="'+i+'"><polygon points="'+pt([[0,0],[S,0],[S,S],[0,S]],u)+'" fill="#fff" fill-opacity=".97" stroke="'+col[i]+'" stroke-width="2.4"/>'+inner[i](u,col[i])+'</g>'}
 const a=iso(152,130,top[4]),z=iso(152,130,top[0]);
 box.innerHTML=s+'</g><line x1="'+a[0]+'" y1="'+(a[1]-34)+'" x2="'+z[0]+'" y2="'+(+z[1]+4)+'" stroke="#14212a" stroke-width="1.6" stroke-dasharray="2 6"/><circle cx="'+a[0]+'" cy="'+(a[1]-34)+'" r="5" fill="#14212a"/></svg>';
 const sh=$$('.sheet',box);let on=-1;const set=i=>{on=on===i?-1:i;bs.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===on)));sh.forEach((g,k)=>{g.style.translate=on<0?'0 0':k>on?'0 -34px':k<on?'0 30px':'0 0';g.style.opacity=on<0||k===on?1:.32})};
 bs.forEach((b,i)=>b.addEventListener('click',()=>set(i)));sh.forEach((g,i)=>g.addEventListener('click',()=>set(i)));
})();

/* ── the flock: with movement off, a tap jumps five seconds on ── */
(()=>{const c=$('#flock'),out=$('#flock-n');if(!c)return;const r=rnd(9),N=innerWidth<700?74:120;let B=null,bw=0,aim=null,free=0,shown=-1,look=0,w=0,h=0,clock=0;
 const move=dt=>{clock+=dt;const t=clock,V=w<700?96:128,Z=w<700?46:58;
  for(let i=0;i<B.length;i++){const p=B[i];let ax=0,ay=0,cx=0,cy=0,sx=0,sy=0,n=0;
   for(let j=0;j<B.length;j++){if(i===j)continue;const o=B[j],dx=o.x-p.x,dy=o.y-p.y,d=dx*dx+dy*dy;if(d<Z*Z*(j?2.56:12.96)){const k=j?1:24;ax+=o.a*k;ay+=o.b*k;cx+=dx*k*(j?1:1.2);cy+=dy*k*(j?1:1.2);n+=k;if(d<330){const f=1/(Math.sqrt(d)+1);sx-=dx*f*f*2.2;sy-=dy*f*f*2.2}}}
   let vx=p.a,vy=p.b;
   if(i===0){free+=dt;let tx,ty;if(aim&&free<9){tx=aim.x+Math.cos(t*1.2)*84;ty=aim.y+Math.sin(t*1.2)*84}else{tx=w*(.5+.36*Math.sin(t*.31));ty=h*(.5+.34*Math.sin(t*.47+1))}const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)+1;vx+=dx/d*dt*2.1;vy+=dy/d*dt*2.1}
   else{if(n){const la=Math.hypot(ax,ay)+.01,lc=Math.hypot(cx,cy)+.01;vx+=(ax/la*2.7+cx/lc*1.1)*dt;vy+=(ay/la*2.7+cy/lc*1.1)*dt}vx+=sx*dt*30;vy+=sy*dt*30;vx+=Math.sin(t*.7+p.p)*dt*.5;vy+=Math.cos(t*.6+p.p*2)*dt*.5;
    const e=54;if(p.x<e)vx+=dt*3;if(p.x>w-e)vx-=dt*3;if(p.y<e)vy+=dt*3;if(p.y>h-e)vy-=dt*3}
   const l=Math.hypot(vx,vy)+.001;p.a=vx/l;p.b=vy/l;const sp=V*(i?p.q:.84);p.x=clamp(p.x+p.a*sp*dt,-6,w+6);p.y=clamp(p.y+p.b*sp*dt,-6,h+6)}};
 const count=()=>{const Z=w<700?46:58,f=[0],seen=new Set(f);while(f.length){const p=B[f.pop()];for(let j=1;j<B.length;j++)if(!seen.has(j)){const o=B[j];if(Math.hypot(o.x-p.x,o.y-p.y)<Z*.8){seen.add(j);f.push(j)}}}const n=seen.size-1;if(n!==shown){shown=n;out.textContent=n===0?'Nobody with you yet.':n===1?'One is with you.':n+' are with you.'}};
 const L=loop(c,(t,dt)=>{let g;[g,w,h]=fit(c);
  if(!B||bw!==w){bw=w;B=[];for(let i=0;i<=N;i++){const a=r()*TAU;B.push({x:r()*w,y:r()*h,a:Math.cos(a),b:Math.sin(a),p:r()*TAU,q:.9+r()*.25})}B[0].x=w*.5;B[0].y=h*.5;for(let k=0;k<(stopped?240:90);k++)move(1/60);shown=-1}
  if(dt)move(dt);
  g.clearRect(0,0,w,h);const z=w<700?7.5:9.5,bird=(p,k,q)=>{const f=stopped?.6+.4*Math.sin(p.p):.62+.38*Math.sin(t*11*q+p.p),x=p.x,y=p.y,a=p.a,b=p.b,W=z*k;g.moveTo(x+a*W,y+b*W);g.lineTo(x-a*W*.5-b*W*1.05*f,y-b*W*.5+a*W*1.05*f);g.lineTo(x-a*W*.15,y-b*W*.15);g.lineTo(x-a*W*.5+b*W*1.05*f,y-b*W*.5-a*W*1.05*f);g.closePath()};
  g.fillStyle='#14212a';g.beginPath();for(let i=1;i<B.length;i++)bird(B[i],1,B[i].q);g.fill();
  if(aim&&free<1.4){g.strokeStyle='rgba(216,64,26,'+(1-free/1.4)+')';g.lineWidth=2;g.beginPath();g.arc(aim.x,aim.y,8+free*34,0,TAU);g.stroke()}
  g.fillStyle='#d8301a';g.beginPath();bird(B[0],1.5,1);g.fill();
  look+=dt;if(look>.7||shown<0||stopped){look=0;count()}});
 c.addEventListener('click',e=>{const b=c.getBoundingClientRect();aim={x:e.clientX-b.left,y:e.clientY-b.top};free=0;after()});
 const after=()=>{if(stopped&&B)for(let k=0;k<300;k++)move(1/60);L.one()};
 c.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!B)return;e.preventDefault();aim={x:clamp(B[0].x+d[0]*170,40,w-40),y:clamp(B[0].y+d[1]*170,40,h-40)};free=0;after()});
})();

/* ── the shelf ── */
(()=>{const s=$('#shelf');if(!s)return;const G=[['delta','Delta: hold the river mouth together'],['peloton','Peloton: ride in the bunch and pick your moment'],['forage','Forage: leave the flock to feed, and get back'],['sleigh-run','Sleigh Run: drop the presents down the chimneys'],['octopus','Octopus: one body, eight arms, an arm each'],['coil','Coil: snake in three dimensions'],['the-genies-scales','The Genie’s Scales: find the false coin'],['ghost-ski','Ghost Ski: race the runs of those before you'],['football','Football: decide when and where to run'],['carry','Carry: each of you an ant'],['migration','Migration: bring as many home as you can']];
 s.innerHTML=G.map(([n,t])=>'<a href="https://happyseaurchin.com/games/'+n+'"><img loading="lazy" decoding="async" width="640" height="422" src="'+OWN+'games/'+n+'.webp" alt="'+t+'"></a>').join('')+'<a class="mine" href="https://happyseaurchin.com/make-plug-play">yours</a>'})();

/* ── a chain of four houses ── */
(()=>{const c=$('#chain'),cap=$('#chain-c');if(!c)return;let on=0,m=0,go=0;const news=['survey back','mortgage agreed','searches in','dates agreed'];
 const L=loop(c,(t,dt)=>{const[g,w,h]=fit(c),small=w<560,W=w/4,base=h*(small?.56:.60),hw=W*.60,hh=hw*(small?.86:.70);g.clearRect(0,0,w,h);m=ease(m,on,dt,3);go=on?go+dt:0;const T=stopped?99:go;
  g.lineJoin='round';g.lineCap='round';const line='#fdeedd',warm='#ffcf6b';
  g.strokeStyle=line;g.lineWidth=2;g.beginPath();g.moveTo(0,base);g.lineTo(w,base);g.stroke();
  for(let i=0;i<4;i++){const x=W*i+W/2,lit=m*smooth((T-.35-i*.55)/.5),l=x-hw/2,r=x+hw/2,k=[1,1.12,.92,1.05][i],H=hh*k;
   g.fillStyle='#8e3a22';g.strokeStyle=line;g.lineWidth=2.2;g.beginPath();g.moveTo(l,base);g.lineTo(l,base-H);g.lineTo(x,base-H-hw*.36);g.lineTo(r,base-H);g.lineTo(r,base);g.closePath();g.fill();g.stroke();
   g.beginPath();g.moveTo(r-hw*.24,base-H-hw*.18);g.lineTo(r-hw*.24,base-H-hw*.42);g.lineTo(r-hw*.10,base-H-hw*.42);g.lineTo(r-hw*.10,base-H-hw*.075);g.stroke();
   for(const u of[-.24,.14]){g.fillStyle=warm;g.globalAlpha=lit;g.fillRect(x+u*hw-hw*.05,base-H*.82,hw*.2,H*.26);g.globalAlpha=1;g.strokeRect(x+u*hw-hw*.05,base-H*.82,hw*.2,H*.26)}
   g.strokeRect(x-hw*.085,base-H*.40,hw*.17,H*.40)}
  // by message: letters over the roofs, each going to the next desk and waiting there
  if(m<.98){g.globalAlpha=1-m;const top=base-hh*1.12-hw*.45;for(let k=0;k<9;k++){const a=k%4,b=(a+1+(k*2)%3)%4,x1=W*a+W/2,x2=W*b+W/2,u=(t*.115*(1+.22*(k%3))+k*.137)%1,f=smooth(clamp(u*1.7,0,1)),hi=top-(h*.10+h*.055*(k%3)),X=mix(x1,x2,f),Y=mix(mix(base-hh,hi,Math.min(1,f*2)),base-hh,Math.max(0,f*2-1)),q=f<.5?smooth(f*2):smooth(2-f*2),yy=mix(base-hh*1.2,Math.max(16,hi),q),s=small?10:13;
     g.setLineDash([2,7]);g.strokeStyle='rgba(253,238,221,.4)';g.lineWidth=1.3;g.beginPath();for(let i=0;i<=24;i++){const e=i/24,qq=e<.5?smooth(e*2):smooth(2-e*2);g.lineTo(mix(x1,x2,e),mix(base-hh*1.2,Math.max(16,hi),qq))}g.stroke();g.setLineDash([]);
     g.fillStyle=line;g.fillRect(X-s,yy-s*.68,s*2,s*1.36);g.strokeStyle='#8e3a22';g.lineWidth=1.5;g.beginPath();g.moveTo(X-s,yy-s*.68);g.lineTo(X,yy+s*.12);g.lineTo(X+s,yy-s*.68);g.stroke()}
   g.fillStyle=line;g.font='700 '+(small?18:22)+'px "Big Shoulders Display","Hanken Grotesk",sans-serif';g.textAlign='center';for(let i=0;i<4;i++)g.fillText('waiting',W*i+W/2,base+34)}
  // on common ground: each house lays its news on one line under all of them
  if(m>.02){g.globalAlpha=m;const y=base+h*(small?.15:.13),X=smooth((T-.1)/2.3);g.strokeStyle=warm;g.lineWidth=4;g.beginPath();g.moveTo(0,y);g.lineTo(w*X,y);g.stroke();g.font='700 '+(small?17.5:23)+'px "Big Shoulders Display","Hanken Grotesk",sans-serif';g.textAlign='center';
   for(let i=0;i<4;i++){const k=smooth((T-.35-i*.55)/.5),x=W*i+W/2;if(!k)continue;g.globalAlpha=m*k;g.strokeStyle=warm;g.lineWidth=2;g.beginPath();g.moveTo(x,base);g.lineTo(x,y);g.stroke();g.fillStyle=warm;g.beginPath();g.arc(x,y,7,0,TAU);g.fill();g.fillStyle=line;const p=news[i].split(' ');g.fillText(p[0],x,y+30);g.fillText(p[1],x,y+(small?49:54))}}
  g.globalAlpha=1});
 pair('chain-b',i=>{on=i;go=0;say(cap,i?'The same four sales. Each household’s news is laid down once, and everyone in the chain can see it.':'Each office writes to the next, and waits. Nobody can see the whole chain.');L.one()});
})();

/* ── what each teacher learnt ── */
pair('notes-b',i=>{$('#notes').classList.toggle('with',!!i);say($('#notes-c'),i?'What each teacher learnt goes on with her, and she can read it too.':'Each school learns her, writes it down, and files it.')});

/* ── one patient ── */
(()=>{const c=$('#pulse'),cap=$('#recs-c'),rows=$$('#recs b'),was=rows.map(b=>b.textContent);if(!c)return;let on=0,m=0;
 const beat=x=>{x=(x%1+1)%1;const g=(a,s,k)=>k*Math.exp(-(x-a)*(x-a)/(2*s*s));return g(.18,.022,.12)-g(.265,.008,.16)+g(.285,.0085,1)-g(.31,.010,.30)+g(.47,.036,.22)};
 const L=loop(c,(t,dt)=>{const[g,w,h]=fit(c);g.clearRect(0,0,w,h);m=ease(m,on,dt,3.4);const S=w/5,sp=stopped?.62:(t*.20)%1.25;g.lineWidth=2.6;g.lineJoin='round';g.strokeStyle='#d5192f';
  for(let k=0;k<5;k++){const x0=S*k+(k?mix(9,0,m):0),x1=S*(k+1)-(k<4?mix(9,0,m):0),off=[0,.31,.62,.17,.48][k]*(1-m),y=h*.62+[0,-7,6,-4,8][k]*(1-m);g.globalAlpha=1;g.beginPath();for(let x=x0;x<=x1;x+=1.5){const v=beat(x/S+off);g.lineTo(x,y-v*h*.52*mix([1,.6,.85,.45,.7][k],1,m))}g.stroke()}
  g.globalAlpha=1;const X=sp*w;if(!stopped&&X<w+20){const q=g.createLinearGradient(X-70,0,X+8,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.86,'rgba(255,255,255,.92)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(X-2,0,46,h)}});
 pair('recs-b',i=>{on=i;rows.forEach((b,k)=>{b.textContent=i?'allergic to penicillin':was[k];b.style.color=i?'#d5192f':''});say(cap,i?'One record, which she holds. The ambulance crew opened it at 02:14, and she can see that they did.':'An invented example. Five places, five answers to the same question.');L.one()});
})();

/* ── the chart, and who people turn to ── */
(()=>{const c=$('#firm'),cap=$('#firm-c');if(!c)return;let on=0,m=0;const r=rnd(31),N=[];
 const col=[4,3,5,4,3];N.push({x:.5,y:.07,p:-1});for(let i=0;i<4;i++)N.push({x:[.11,.37,.63,.89][i],y:.36,p:0});let k=5;for(let i=0;i<4;i++){const n=[5,5,5,4][i];for(let j=0;j<n;j++)N.push({x:[.11,.37,.63,.89][i]+(j-(n-1)/2)*.044,y:.70+(j%2)*.13,p:1+i})}
 const hub=[7,13,20];N.forEach((n,i)=>{const a=i*2.399+.6,q=.13+.34*Math.sqrt((i+1)/N.length);n.X=.5+Math.cos(a)*q*1.02;n.Y=.5+Math.sin(a)*q*1.06});
 [[7,.27,.36],[13,.63,.27],[20,.56,.71]].forEach(([i,x,y])=>{N[i].X=x;N[i].Y=y});N[0].X=.93;N[0].Y=.12;
 const E=[];N.forEach((n,i)=>{if(hub.includes(i))return;const d=hub.map(h=>[Math.hypot(N[h].X-n.X,N[h].Y-n.Y),h]).sort((a,b)=>a[0]-b[0]);E.push([i,d[0][1]]);if(r()<.52)E.push([i,d[1][1]]);if(r()<.18)E.push([i,(i+3)%N.length])});E.push([7,13],[13,20],[7,20]);
 const L=loop(c,(t,dt)=>{const[g,w,h]=fit(c);g.clearRect(0,0,w,h);m=ease(m,on,dt,2.6);const M=smooth(m),s=clamp(w/640,.62,1.1),P=N.map((n,i)=>[mix(n.x,n.X,M)*w,mix(n.y,n.Y,M)*h+(stopped?0:M*Math.sin(t*.8+i)*2.4)]);
  g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,'+(.62*(1-M)).toFixed(3)+')';g.beginPath();N.forEach((n,i)=>{if(n.p<0)return;const a=P[i],b=P[n.p],y=b[1]+h*(1-M)*.15+(a[1]-b[1])*.5*M;g.moveTo(a[0],a[1]);g.lineTo(a[0],y);g.lineTo(b[0],y);g.lineTo(b[0],b[1])});g.stroke();
  if(M>.02)E.forEach(([a,b])=>{const A=P[a],B=P[b],h2=hub.includes(b);g.strokeStyle=h2?'rgba(255,225,74,'+(.62*M)+')':'rgba(255,255,255,'+(.3*M)+')';g.lineWidth=h2?1.7:1;g.beginPath();g.moveTo(A[0],A[1]);g.quadraticCurveTo((A[0]+B[0])/2+(B[1]-A[1])*.12,(A[1]+B[1])/2-(B[0]-A[0])*.12,B[0],B[1]);g.stroke()});
  N.forEach((n,i)=>{const H=hub.includes(i),R=s*mix(i===0?19:n.p===0?14:8.5,H?25:i===0?9:8.5,M);g.fillStyle='#0b0b0b';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();const q=mix(0,R,M);if(g.roundRect)g.roundRect(P[i][0]-R,P[i][1]-R,R*2,R*2,q);else g.arc(P[i][0],P[i][1],R,0,TAU);g.fill();g.stroke();if(H&&M>.02){g.globalAlpha=M;g.fillStyle='#ffe14a';g.fill();g.globalAlpha=1}else if(n.p===0||i===0){g.globalAlpha=1-M;g.fillStyle='#fff';g.fill();g.globalAlpha=1}})});
 pair('firm-b',i=>{on=i;say(cap,i?'The same twenty-four people. The three in yellow are the ones the rest turn to, and none of them is a manager.':'An invented example. The chart says who reports to whom.');L.one()});
})();

/* ── what it could save ── */
(()=>{const r=[1,2,3].map(i=>$('#r'+i));if(!r[0])return;const f=()=>{const[b,h,w]=r.map(x=>+x.value),T=(b+h*w)*.5*.6;$('#o1').textContent='£'+b+' a month';$('#o2').textContent=h+' hours a month';$('#o3').textContent='£'+w;$('#f1').textContent='£'+b;$('#f2').textContent=h;$('#f3').textContent='£'+w;[.15,.5,.9].forEach((k,i)=>{$('#s'+(i+1)).textContent='£'+Math.round(T*k).toLocaleString('en-GB')})};r.forEach(x=>x.addEventListener('input',f));f()})();

/* ── write up your objectives: the now, the walk and recency, drawn small from the reader's own date. The same span is lit in all three at once, from a lifetime down to today ── */
(()=>{const box=$('#trio');if(!box)return;const pic=$$('svg',box),at=/[?&]on=(\d{4})-(\d\d)/.exec(location.search),d=at?new Date(+at[1],+at[2]-1,1):new Date();
 const y=d.getFullYear(),m=d.getMonth(),q=Math.floor(m/3),days=i=>new Date(y,i+1,0).getDate(),D=d.getDate()-1,w=Math.floor(D/7),weeks=i=>Math.ceil(days(i)/7),Y=k=>30.5+k*17.4,r=rnd(27);
 const top='<path class="ln" d="M0 16.5H120"/><circle class="dot" cx="9.5" cy="8.5" r="2.5"/><path class="tx" d="M16.5 8.5h17M97 8.5h13"/>';
 /* the now: words in a column, and what somebody wrote beside each */
 const ink=(x,y,n)=>{let s='';for(let k=0;k<n&&x<104;k++){s+='M'+x.toFixed(1)+' '+y;for(let i=0,l=3+Math.floor(r()*4),u=1;i<l&&x<110;i++,u=-u){const h=(1.6+r()*3)*u;s+='q'+(1.3).toFixed(1)+' '+(-h).toFixed(1)+' 2.6 0';x+=2.6}x+=3.6}return s};
 pic[0].innerHTML=top+['Lifetime','Decade','Year','Season','Month','Week','Today'].map((t,k)=>'<g class="k'+k+'"><text x="9" y="'+(Y(k)+4).toFixed(1)+'">'+t+'</text><path class="hand" d="'+ink(64,(Y(k)+.5).toFixed(1),3)+'"/></g>').join('');
 /* the walk: a row of cards for each span, now in the middle, with the one before and the one after where there is one */
 const card=(x,k,c)=>'<g class="card '+c+'"><rect x="'+x+'" y="'+(Y(k)-6.6).toFixed(1)+'" width="50" height="13.2" rx="3.2"/><path d="M'+(x+6.5)+' '+(Y(k)-1.9).toFixed(1)+'h'+[24,18,14,22,21,17,19][k]+'M'+(x+6.5)+' '+(Y(k)+2.5).toFixed(1)+'h'+[31,33,28,36,30,34,26][k]+'"/></g>';
 pic[1].innerHTML=top+[[0,0],[1,1],[1,1],[q>0,q<3],[m%3>0,m%3<2],[w>0,w<weeks(m)-1],[D%7>0,D%7<6&&D<days(m)-1]].map((s,k)=>(s[0]?card(-21,k,'by'):'')+(s[1]?card(91,k,'by'):'')+card(35,k,'k'+k)).join('');
 /* recency: the year at the middle, its seasons, months and weeks around it, and a hand at today. Within the year, the decade and the lifetime: a tap on the middle steps out to them */
 const pt=(R,a)=>(60+R*Math.sin(a)).toFixed(2)+' '+(83-R*Math.cos(a)).toFixed(2),seg=(a,b,i,n,o,z,c)=>{const s=o+(z-o)*i/n,e=o+(z-o)*(i+1)/n;return'<path class="'+c+'" d="M'+pt(a,s)+'L'+pt(b,s)+'A'+b+' '+b+' 0 0 1 '+pt(b,e)+'L'+pt(a,e)+'A'+a+' '+a+' 0 0 0 '+pt(a,s)+'Z"/>'},c=(i,n,k)=>i<n?'was':i>n?'yet':'is k'+k;
 let s='';for(let i=0;i<4;i++)s+=seg(15,28,i,4,0,TAU,c(i,q,3));
 for(let i=0;i<12;i++){s+=seg(28,41,i,12,0,TAU,c(i,m,4));const a=TAU*i/12,n=weeks(i);for(let j=0;j<n;j++)s+=seg(41,52,j,n,a,a+TAU/12,c(i*9+j,m*9+w,5))}
 const n=weeks(m),now=TAU/12*(m+(w+(D%7+.5)/Math.min(7,days(m)-w*7))/n);
 pic[2].innerHTML=top+s+[[15,2],[10,1],[5,0]].map(v=>'<circle class="is k'+v[1]+'" cx="60" cy="83" r="'+v[0]+'"/>').join('')+'<g class="k6"><path class="day" d="M'+pt(15,now)+'L'+pt(54,now)+'"/><circle class="tip" cx="'+pt(55,now).replace(' ','" cy="')+'" r="3"/></g>';
 const span=[0,1,2,3,4,5,6].map(k=>$$('.k'+k,box));let i=2,h=0,on=false;const show=()=>span.forEach((g,k)=>g.forEach(e=>e.classList.toggle('lit',k===i)));show();
 const go=()=>{clearInterval(h);if(stopped){i=2;show();return}if(on)h=setInterval(()=>{i=(i+1)%7;show()},1500)};
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;on?go():clearInterval(h)}).observe(box);turns.push(go)})();

/* ── widening suns ── */
(()=>{const box=$('#suns'),d=$$('#stages details');if(!box)return;const R=[60,128,206,292,392];
 box.innerHTML='<svg viewBox="0 0 640 420"><clipPath id="over"><rect x="-60" y="-60" width="760" height="444"/></clipPath><g clip-path="url(#over)">'+R.slice().reverse().map((q,i)=>'<circle cx="320" cy="384" r="'+q+'" data-i="'+(4-i)+'"/>').join('')+'</g><line x1="-40" x2="680" y1="384" y2="384" stroke="#14212a" stroke-width="2.4"/></svg>';
 const cs=$$('circle',box).reverse(),tone=['#fff3d6','#ffe08a','#ffc55c','#ffa764','#ff9266'];
 const paint=()=>{let k=0;d.forEach((x,i)=>{if(x.open)k=i+1});cs.forEach((c,i)=>{c.style.fill=i<=k?tone[i]:'transparent'})};d.forEach((x,i)=>x.addEventListener('toggle',()=>{if(x.open&&d.some(y=>y!==x&&y.open)){const at=x.getBoundingClientRect().top;d.forEach(y=>{if(y!==x)y.open=false});requestAnimationFrame(()=>{const by=x.getBoundingClientRect().top-at;if(Math.abs(by)>1)scrollBy({top:by,behavior:'instant'})})}paint()}));paint();
})();

/* ── one ticket ── */
(()=>{const tk=$('#tk'),ul=$('#split');if(!tk)return;const p=[...tk.children],C=['#f7b32b','#f58a5c','#7fb7e6','#fff'];
 const set=i=>{const S=i?[75,10,10,5]:[95,0,0,5];tk.classList.toggle('shared',!!i);p.forEach((x,k)=>{x.style.setProperty('--s',S[k]);});$('b',tk).textContent=i?'£7.50':'£9.50';
  ul.innerHTML=(i?[[0,'£7.50','to the people who made it'],[1,'£1','to those who took part'],[2,'£1','to those who brought people'],[3,'50p','to the beach, to keep it running']]:[[0,'£9.50','to you, less the card company’s fee'],[3,'50p','to the beach, to keep it running']]).map(x=>'<li><i style="--c:'+C[x[0]]+'"></i><b>'+x[1]+'</b><span>'+x[2]+'</span></li>').join('')};
 pair('tk-b',set);set(0);
})();

/* ── what we see, and where it comes from ── */
(()=>{const box=$('#roots'),cap=$('#roots-c');if(!box)return;const see=$$('.see li',box),bs=$$('.from button',box),svg=$('svg',box),was=bs.map(b=>b.textContent),
  then=['What we know is set down where everyone can read it.','The people it touches make the decision.','The money goes to those who did the work.','We meet, and listen.'],J=[[0,1,2,3],[1,2,3],[0,1,2],[0,2],[0,1],[0,1,3],[1,2]],off=[0,0,0,0];
 const draw=()=>{const o=box.getBoundingClientRect();if(!o.width)return;let s='';J.forEach((js,i)=>{const a=see[i].getBoundingClientRect(),x1=a.right-o.left+8,y1=a.top+a.height/2-o.top;js.forEach((j,n)=>{const b=bs[j].getBoundingClientRect(),x2=b.left-o.left,y2=b.top-o.top+b.height*(i+1)/8,k=(x2-x1)*.5;s+='<path d="M'+x1+' '+y1+'C'+(x1+k)+' '+y1+' '+(x2-k)+' '+y2+' '+x2+' '+y2+'" fill="none" stroke="'+(off[j]?'#8fd0b6':'#ff8d5e')+'" stroke-width="'+(off[j]?1:o.width<600?1.4:2)+'" stroke-dasharray="'+(off[j]?'1 8':'none')+'" stroke-linecap="round" opacity="'+(off[j]?.55:.9)+'"/>'})});svg.setAttribute('viewBox','0 0 '+o.width+' '+o.height);svg.innerHTML=s;
  see.forEach((l,i)=>{const n=J[i].filter(j=>!off[j]).length;l.style.opacity=n?mix(.72,1,n/J[i].length):.2;l.style.textDecoration=n?'none':'line-through'})};
 bs.forEach((b,i)=>b.addEventListener('click',()=>{off[i]=1-off[i];b.setAttribute('aria-pressed',String(!!off[i]));b.textContent=off[i]?then[i]:was[i];draw();const n=off.reduce((a,x)=>a+x,0),left=J.filter(js=>js.some(j=>!off[j])).length;say(cap,n===0?'What we see, and where it comes from. Tap a cause to change it.':n===4?'All four, and there is nothing left holding any of them up.':(n===1?'One':n===2?'Two':'Three')+' changed. The others still hold up '+(left===7?'every one of the seven.':left===1?'one of the seven.':['','','two','three','four','five','six'][left]+' of the seven.'))}));
 new ResizeObserver(draw).observe(box);document.fonts&&document.fonts.ready.then(draw);
})();

/* ── everything, and how it joins up ── */
(()=>{const c=$('#stars'),cap=$('#stars-c'),D=window.STARS;if(!c||!D)return;let a=.4,pick=-1,Q=[];const n=D.n,e=D.e,J=n.map(()=>[]);for(let i=0;i<e.length;i+=2){J[e[i]].push(e[i+1]);J[e[i+1]].push(e[i])}
 const L=loop(c,(t,dt)=>{const[g,w,h]=fit(c);g.clearRect(0,0,w,h);a+=dt*(pick<0?.05:.016);const R=Math.min(w*(w<700?.62:.46),h*.86),ca=Math.cos(a),sa=Math.sin(a),K=.34;
  Q=n.map(q=>{const x=q[0]/1000*ca+q[2]/1000*sa,z=-q[0]/1000*sa+q[2]/1000*ca,y=q[1]/1000,yy=y*Math.cos(K)-z*Math.sin(K),zz=y*Math.sin(K)+z*Math.cos(K),f=1/(1-zz*.26);return[w/2+x*R*f,h/2+yy*R*f*.92,zz]});
  g.lineWidth=1;g.strokeStyle=pick<0?'rgba(166,190,198,.15)':'rgba(166,190,198,.07)';g.beginPath();for(let i=0;i<e.length;i+=2){const p=Q[e[i]],q=Q[e[i+1]];g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke();
  if(pick>=0){g.strokeStyle=D.col[n[pick][3]];g.globalAlpha=.75;g.lineWidth=1.3;g.beginPath();for(const j of J[pick]){g.moveTo(Q[pick][0],Q[pick][1]);g.lineTo(Q[j][0],Q[j][1])}g.stroke();g.globalAlpha=1}
  for(let i=0;i<n.length;i++){const q=Q[i],near=pick<0||i===pick||J[pick].includes(i),r=[1.9,3,4.4][n[i][4]]*(w<700?.85:1.15)*(1+q[2]*.35);g.globalAlpha=(near?1:.24)*(.55+.45*smooth(q[2]*.6+.6));g.fillStyle=D.col[n[i][3]];g.beginPath();g.arc(q[0],q[1],r,0,TAU);g.fill();if(n[i][4]===2||i===pick){g.globalAlpha*=.2;g.beginPath();g.arc(q[0],q[1],r*3,0,TAU);g.fill()}}
  g.globalAlpha=1;if(pick>=0){const q=Q[pick];g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.arc(q[0],q[1],11,0,TAU);g.stroke()}});
 c.addEventListener('click',ev=>{const b=c.getBoundingClientRect(),x=ev.clientX-b.left,y=ev.clientY-b.top;let k=-1,d=34;Q.forEach((q,i)=>{const f=Math.hypot(q[0]-x,q[1]-y)-q[2]*4;if(f<d){d=f;k=i}});pick=k===pick?-1:k;cap.textContent='';if(pick<0){cap.textContent='Everything we’re making, and how it joins up: 195 things in seven colours. Tap a star.'}else{const s=n[pick],bb=document.createElement('b');bb.textContent=s[5]+'. ';cap.append(bb,s[6]+' ');if(s[7]){const l=document.createElement('a');l.href=(s[7][0]==='/'?'https://happyseaurchin.com':'')+s[7];l.textContent='Open it';cap.append(l)}}L.one()});
})();

/* ── ten who would come ── */
(()=>{const b=$('#dial'),cap=$('#dial-c');if(!b)return;const c=$('canvas',b),C=['#ffd21f','#ff7f5c','#7ff0c8','#ffffff','#ff9fd0','#9fe0ff','#ffd21f','#ff7f5c','#7ff0c8','#ffffff'],NUM=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];let n=0,pop=0,bits=[];const r=rnd(5);
 const shape=(g,k,s)=>{g.beginPath();if(k===0)g.arc(0,0,s,0,TAU);else if(k===1)g.rect(-s,-s,s*2,s*2);else{const m=k===2?3:k===3?6:5;for(let i=0;i<m;i++){const a=i/m*TAU-Math.PI/2;g.lineTo(Math.cos(a)*s*1.25,Math.sin(a)*s*1.25)}g.closePath()}};
 const L=loop(c,(t,dt)=>{const[g,w,h]=fit(c),U=w/1.7,R=U*.39,cx=w/2,cy=h/2;g.clearRect(0,0,w,h);pop=ease(pop,0,dt,5);
  const done=n===10,turn=stopped?0:t*(done?.35:.05);
  for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2+turn,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,s=U*.043;g.save();g.translate(x,y);g.rotate(a);if(i<n){g.fillStyle=C[i];shape(g,i%5,s*(1+(i===n-1?pop*.9:0)));g.fill()}else{g.strokeStyle='rgba(255,255,255,.62)';g.lineWidth=1.8;shape(g,i%5,s*.8);g.stroke()}g.restore()}
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='400 '+(U*(.34+pop*.05)).toFixed(1)+'px "Libre Caslon Display",Georgia,serif';g.fillText(String(n),cx,cy+U*.012);
  bits=bits.filter(q=>q.l>0);for(const q of bits){q.l-=dt*.42;q.x+=q.u*dt;q.y+=q.v*dt;q.v+=90*dt;q.u*=1-dt*.6;q.a+=q.w*dt;g.save();g.translate(q.x,q.y);g.rotate(q.a);g.globalAlpha=clamp(q.l*2.4,0,1);g.fillStyle=q.c;if(q.d){g.font='700 '+q.s*3.2+'px "Hanken Grotesk",sans-serif';g.fillText(q.d,0,0)}else{shape(g,q.k,q.s);g.fill()}g.restore()}g.globalAlpha=1});
 b.addEventListener('click',()=>{const w=c.clientWidth/1.7,o=c.clientWidth/2;if(n===10){n=0;say(cap,'Ten people in one city call the gathering. Tap ten times to see. This one’s for practice.');b.setAttribute('aria-label','Say you’d come');L.one();return}
  n++;pop=1;const a=(n-1)/10*TAU-Math.PI/2,many=n===10?150:14,x=o+(n===10?0:Math.cos(a)*w*.39),y=o+(n===10?0:Math.sin(a)*w*.39);if(!stopped)for(let i=0;i<many;i++){const q=r()*TAU,v=(n===10?w*(.18+.62*r()):40+130*r());bits.push({x,y,u:Math.cos(q)*v,v:Math.sin(q)*v-(n===10?w*.12:20),l:.7+r()*.5,a:r()*6,w:(r()-.5)*7,s:(n===10?w*.011:w*.008)*(.6+r()),k:Math.floor(r()*5),c:C[Math.floor(r()*10)],d:n===10&&r()<.34?String(Math.floor(r()*10)):''})}
  say(cap,n===10?'Ten. That calls the gathering.':NUM[n]+'. '+NUM[10-n]+' more, and it’s called.');b.setAttribute('aria-label',n===10?'Ten have said they’d come. Start again':n+' would come. Add another');L.one()});
})();

/* ── the switches at the top, and how far you have read: the line fills as you go, the triangle stands at the turning point, and there's a gap in the line at each cut ── */
(()=>{const mv=$('#move'),top=$('#top'),line=$('#beam'),bar=$('#beam i'),tri=$('#beam b'),gaps=$$('#beam u'),turn=$('#turn'),cuts=[$('#cut-1'),$('#cut-2')];
 mv.addEventListener('click',()=>{stopped=!stopped;mem.set('2027:still',stopped?'1':'0');flip()});
 const flip=()=>{root.classList.toggle('stopped',stopped);mv.setAttribute('aria-label',stopped?'Start the movement':'Stop the movement');loops.forEach(l=>{l.one();l.go()});turns.forEach(f=>f())};
 mv.setAttribute('aria-label',stopped?'Start the movement':'Stop the movement');
 rm.addEventListener&&rm.addEventListener('change',e=>{stopped=e.matches;flip()});
 let was=0,tick=0;const far=e=>{const H=root.scrollHeight-innerHeight;return H>0&&e?clamp((e.getBoundingClientRect().top+scrollY)/H*100,1,99).toFixed(2)+'%':'-9%'};
 const mark=()=>{tri.style.left=far(turn);gaps.forEach((g,i)=>{g.style.left=far(cuts[i])})};
 const on=()=>{tick=0;const y=scrollY,H=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(H>0?clamp(y/H,0,1):0).toFixed(4)+')';if(Math.abs(y-was)>10){top.classList.toggle('away',y>was&&y>260);was=y}};
 addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(on)},{passive:true});top.addEventListener('focusin',()=>top.classList.remove('away'));
 new ResizeObserver(()=>{mark();on()}).observe(document.body);mark();on();
})();
window.page2027={still:()=>stopped};

/* ── a link to one part of the page (/our-2027#aims): the answers arrive a moment later and lengthen what is above it, so keep to the place until the reader moves ── */
(()=>{const el=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(!el)return;const o=new ResizeObserver(()=>el.scrollIntoView({behavior:'instant',block:'start'})),off=()=>o.disconnect();o.observe(document.body);
 ['wheel','touchstart','pointerdown','keydown','hashchange'].forEach(n=>addEventListener(n,off,{once:true,passive:true}));setTimeout(off,9000)})();
})();
