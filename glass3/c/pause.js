/* component:pause — Pause: slide 1 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:pause on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{cl,sg,ez,lp,R,C}=glass3.kit;
const DAY=["9:00 stand-up","reply to Sam","prep for 3pm","school run","presents!","invoice","dentist 2:15","Mum's birthday","12 new emails","pitch deck","call back?","parking","insurance","team lunch","quick question","Christmas do","read this","sign here","budget","check-in","meeting moved","deadline","WhatsApp (8)","one more thing","approve?","the plumber"];
function add1(s){const r=s.r,side=Math.floor(r()*4);let sx,sy;if(side===0){sx=r()*560;sy=-30}else if(side===1){sx=640;sy=r()*600}else if(side===2){sx=r()*560;sy=640}else{sx=-160;sy=r()*600}
 s.it.push({s:DAY[s.n++%DAY.length],sx,sy,tx:30+r()*400,ty:110+r()*380,p:0,c:Math.floor(r()*4),fs:22+r()*8,ph:r()*6,w:0})}
const GZ=[[72,506],[318,506],[72,560],[318,560]];
glass3.add("pause",{
sketch:{dur:s=>s.end||1e9,poster:5,replay:1,hold:0,
 init(s){s.r=R(7);s.it=[];s.nx=.2;s.n=0;s.pz=-1;s.auto=0;s.g=-1;s.gt=0;s.w=0;s.end=0},
 step(s,dt){
  if(s.pz<0){s.t+=dt;s.nx-=dt;const gap=.8-cl(s.t/8)*.62;while(s.nx<=0&&s.it.length<44){add1(s);s.nx+=gap}for(const o of s.it)o.p=Math.min(1,o.p+dt*1.3);if(s.t>=11){s.pz=s.t;s.auto=1}return}
  const rel=s.t-s.pz;if(rel>9&&s.g<0&&s.w<6){s.w+=dt;return}
  s.t+=dt;const rs=s.g>=0?s.gt+.7:s.pz+9;if(!s.end&&s.t>rs+2.4)s.end=s.t+2.8},
 draw(g,s,C,h){const t=s.t,pz=s.pz,rel=pz<0?-1:t-pz,fade=pz<0?1:1-sg(rel,.2,1.4),cols=[C.ink,C.blue,C.red,C.green],tj=pz<0?t:pz;
  if(fade>0){h.a(fade);h.rc(16,16,568,568,C.ink,3,1);h.tx("Friday",36,56,46,C.ink);
   const ring=pz<0&&((t>3&&t<4.4)||(t>7&&t<8.4)||(t>9.6&&t<10.3)),px=548+(ring?Math.sin(t*60)*3:0);h.rc(px-14,32,28,48,C.red,3,5);h.ln(px-6,72,px+6,72,C.red,3,6);
   for(const o of s.it){if(!o.w)o.w=h.tw(o.s,o.fs);const e=ez(o.p),j=cl(tj/10)*1.6,x=lp(o.sx,o.tx,e)+Math.sin(tj*7+o.ph)*j,y=lp(o.sy,o.ty,e)+Math.cos(tj*6+o.ph)*j,c=cols[o.c];h.fr(x-8,y-18,o.w+16,36,C.card,8);h.rc(x-8,y-18,o.w+16,36,c,2.5,o.ph*10);h.tx(o.s,x,y+1,o.fs,c)}
   if(ring){h.fr(100,96,400,42,C.card,10);h.tx("if they call, everything stops",300,117,26,C.red,"center")}
   if(pz<0&&t>2&&!s.poster){h.a(sg(t,2,2.6));h.fr(208,271,184,58,C.ink,29);g.fillStyle=C.card;g.fillRect(244,286,8,28);g.fillRect(258,286,8,28);h.tx("pause",318,301,32,C.card,"center")}
   h.a(1)}
  if(pz>=0){const L=["this building","the fifth floor","this room","the whiteboard","the blue pen"],D="25316",x0=48,y0=96,dx=34,dy=60;
   if(s.auto){h.a(1-sg(rel,1,2.4));h.tx("paused for you",300,560,30,C.mute,"center");h.a(1)}
   const rs=s.g>=0?s.gt-pz+.7:(s.w>=6?9:99),rp=sg(rel,rs,rs+1.8),qa=1-sg(rel,rs,rs+.6);
   L.forEach((w,j)=>{const a=1.6+j*1.1,p=sg(rel,a,a+1);if(p<=0)return;const x=x0+j*dx,y=y0+j*dy;h.tx(D[j],x,y,40,rp>.3?(j<4?C.green:C.red):C.blue);const n=Math.round(w.length*sg(p,.2,1));h.tx(w.slice(0,n),x+30,y,36,C.ink);if(p<1){const cw=h.tw(w.slice(0,n),36),qx=x+36+cw,qy=y+12;h.ln(qx,qy,qx+22,qy-28,C.ink,6,j);h.ln(qx+22,qy-28,qx+30,qy-38,C.blue,9,j+1)}});
   if(rp>0){for(let k=0;k<5;k++){const q=sg(rp,k*.12,k*.12+.45);if(q<=0)continue;h.a(q);const x=x0-16+k*dx,y=y0-32+k*dy,b=y0+4*dy+30+(4-k)*9,r=572-k*8;h.rc(x,y,r-x,b-y,k<4?C.green:C.red,2.5,k*3)}
    const na=sg(rp,.55,1);if(na>0){h.a(na);h.num("253.16",300,462,60);h.tx("the blue pen beside the whiteboard",300,514,28,C.ink,"center");h.tx("the point goes after the room",300,552,26,C.mute,"center")}h.a(1)}
   if(rel>7&&qa>0){h.a(sg(rel,7,7.6)*qa);h.tx("what do you see?",300,452,42,C.red,"center");["a list","an address","a family tree","a folder"].forEach((q,k)=>{const [gx,gy]=GZ[k],a=sg(rel,7.8+k*.15,8.3+k*.15);if(a<=0)return;h.a(a*qa);h.fr(gx,gy-22,210,44,C.card,10);h.rc(gx,gy-22,210,44,s.g===k?C.green:C.ink,s.g===k?3.5:2.5,k*7);h.tx(q,gx+105,gy,30,s.g===k?C.green:C.ink,"center")});h.a(1)}}
 },
 tap(s,x,y){if(s.pz<0){if(s.t>2&&x>200&&x<400&&y>262&&y<338){s.pz=s.t;return}for(let k=s.it.length-1;k>=0;k--){const o=s.it[k],e=ez(o.p),ox=lp(o.sx,o.tx,e),oy=lp(o.sy,o.ty,e);if(x>ox-10&&x<ox+o.w+10&&y>oy-20&&y<oy+20){s.it.splice(k,1);add1(s);add1(s);return}}return}
  if(s.t-s.pz<7.8||s.g>=0)return;GZ.forEach(([gx,gy],k)=>{if(x>gx&&x<gx+210&&y>gy-24&&y<gy+24){s.g=k;s.gt=s.t}})}},
panels:[h=>{h.rc(18,112,192,58,C.mute,2.2,1);[38,90,142].forEach((x,i)=>h.rc(x,124,38,24,C.mute,1.6,i+2));h.ci(56,176,9,C.mute,2);h.ci(176,176,9,C.mute,2);h.ln(8,188,312,188,C.mute,2,9);h.fig(258,180,C.blue,"David");h.cloud(150,46,210,70,C.blue,248,112);h.tx("deadline · call?",150,36,18,C.ink,"center");h.tx("Christmas · family",150,58,18,C.red,"center")},
 h=>{h.bld(22,40,98,140,C.ink);h.tx("this building",71,26,18,C.ink,"center");h.tx("2",71,145,13,C.blue,"center");h.ln(130,110,168,110,C.mute,2,1);h.ln(160,103,168,110,C.mute,2,2);h.ln(160,117,168,110,C.mute,2,3);h.rc(178,64,126,116,C.ink,2.2,4);h.tx("the fifth floor",241,50,18,C.ink,"center");h.rc(186,74,18,18,C.mute,1.6,6);h.tx("5",195,84,13,C.mute,"center");h.rc(226,108,32,72,C.blue,2.2,5);h.tx("253",242,121,12,C.blue,"center");h.ci(250,146,2.5,C.blue,2,C.blue);h.tx("room 3",242,94,16,C.blue,"center")},
 h=>{h.rc(26,44,62,136,C.ink,2.2,1);h.tx("253",57,58,12,C.mute,"center");h.fig(128,180,C.blue,"David");h.tx("…",148,96,32,C.blue);h.rc(188,36,124,92,C.ink,2.2,2);h.tx("2 this building",196,58,15,C.ink);h.tx("5 fifth floor",206,80,15,C.ink);h.tx("3 this room",216,102,15,C.ink);h.ln(206,128,200,176,C.ink,2,3);h.ln(294,128,300,176,C.ink,2,4);h.ln(244,160,262,138,C.blue,5,5)}],
views:[{"top":3,"p":["2","5","3","1","6"]}]});
})();
