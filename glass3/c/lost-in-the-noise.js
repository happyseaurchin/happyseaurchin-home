/* component:lost-in-the-noise — Lost in the noise: slide 5 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:lost-in-the-noise on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{sg,ez,hs,R,C}=glass3.kit;

glass3.add("lost-in-the-noise",{
sketch:{dur:13,poster:2.9,
 init(s){const r=R(11);s.b=[];for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++)s.b.push([i*56+(i||j?(r()-.5)*14:0),j*56+(i||j?(r()-.5)*14:0),i||j?r():0]);s.p=[];for(let k=0;k<14;k++)s.p.push({x:(r()-.5)*700,y:(r()-.5)*640,a:r()*6.3,v:34+r()*30,c:k%7})},
 step(s,dt){s.t+=dt;if(s.t>6)for(const o of s.p){o.a+=(hs(o.x*.01+s.t)-.5)*dt*2.4;o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt;if(Math.abs(o.x)>370){o.a=Math.PI-o.a;o.x=Math.sign(o.x)*370}if(Math.abs(o.y)>330){o.a=-o.a;o.y=Math.sign(o.y)*330}}},
 draw(g,s,C,h){const t=s.t,p=ez(sg(t,.4,5.2)),z=4*Math.pow(.07,p),X=x=>300+x*z,Y=y=>300+y*z,bs=34*z;
  for(const [bx,by,k] of s.b){const x=X(bx)-bs/2,y=Y(by)-bs/2;if(x>600||y>600||x+bs<0||y+bs<0)continue;g.strokeStyle=C.mute;g.lineWidth=Math.max(1,1.6*Math.min(z,2));g.strokeRect(x,y,bs,bs);
   if(bs>14){g.beginPath();g.moveTo(x+bs*.2,y+bs*.35);g.lineTo(x+bs*.8,y+bs*.35);g.moveTo(x+bs*.2,y+bs*.6);g.lineTo(x+bs*.6,y+bs*.6);g.stroke()}
   if(k>.82){h.a(.5+.5*Math.sin(t*9+k*40));g.strokeStyle=C.red;g.lineWidth=1.4;g.beginPath();for(let q=0;q<4;q++){const an=q*1.57+.78;g.moveTo(x+bs/2+Math.cos(an)*bs*.62,y+bs/2+Math.sin(an)*bs*.62);g.lineTo(x+bs/2+Math.cos(an)*bs*.86,y+bs/2+Math.sin(an)*bs*.86)}g.stroke();h.a(1)}}
  const oa=1-sg(t,2.6,4.6);if(oa>0){h.a(oa);h.rc(300-bs/2-4,300-bs/2-4,bs+8,bs+8,C.blue,3.5,1);h.a(1)}
  const la=sg(t,1.8,2.3)*(1-sg(t,3.6,4.1));if(la>0){h.a(la);for(const [w,i,j] of [["robots",-3,-3],["an app",3,-2],["a new model",-2,3],["a marketplace",3,3],["a platform",-4,0],["a chatbot",0,-2]])h.tx(w,X(i*56),Y(j*56)-bs/2-14,24,C.ink,"center");h.a(1)}
  h.a(sg(t,.6,1.4)*(1-sg(t,5.8,6.4)));h.fr(130,22,340,46,C.card,12);h.tx("a billion boxes, all brilliant",300,46,30,C.ink,"center");h.a(1);
  const pa=sg(t,6,6.8);if(pa>0){const cols=[C.blue,C.red,C.green,C.ink],Q=x=>300+x*.74;
   for(let i=0;i<s.p.length;i++)for(let j=i+1;j<s.p.length;j++){const A=s.p[i],B=s.p[j];if(A.c!==B.c)continue;const d=Math.hypot(A.x-B.x,A.y-B.y);if(d<180){h.a(pa*(1-d/180)*(.5+.5*Math.sin(t*14)));g.setLineDash([6,8]);h.ln(Q(A.x),Q(A.y),Q(B.x),Q(B.y),cols[A.c%4],2.2,i+j);g.setLineDash([])}}
   for(const o of s.p){h.a(pa);h.ci(Q(o.x),Q(o.y),7,C.card,2,cols[o.c%4])}
   h.a(sg(t,7,7.6));h.fr(64,538,472,48,C.card,12);h.tx("people who need each other, passing within reach",300,562,26,C.ink,"center");h.a(1)}
 }},
panels:[h=>{h.ln(36,148,284,148,C.ink,2.6,1);h.ln(56,148,56,186,C.ink,2,2);h.ln(264,148,264,186,C.ink,2,3);h.rc(150,66,110,78,C.ink,2.2,4);for(let k=0;k<4;k++)h.ln(162,84+k*14,248,84+k*14,C.mute,1.6,k+5);h.ci(258,66,18,C.red,2,C.red);h.tx("147",258,67,16,"#ffffff","center");h.fig(96,148,C.green,"you",.72)},
 h=>{h.rc(72,14,176,176,C.ink,2.2,1);h.a(.35);h.bub(86,20,148,34,C.red,"Ana: who can build?",15,-1);h.a(1);for(let k=0;k<5;k++){h.fr(86+(k%2)*40,76+k*22,108,14,C.line,6)}h.tx("an hour later",160,186,16,C.mute,"center")},
 h=>{h.ln(8,152,312,152,C.mute,2,1);h.ln(8,56,312,56,C.mute,2,2);h.tx("252",60,44,12,C.mute,"center");h.tx("254",260,44,12,C.mute,"center");h.fig(132,150,C.red,"Ana",.75);h.fig(190,150,C.ink,"Ben",.75);h.ln(110,128,90,128,C.red,2,3);h.ln(212,128,232,128,C.ink,2,4);h.tx("?",161,88,34,C.mute,"center")}],
views:[{"top":0,"tags":false,"p":[]},{"top":0,"tags":false,"p":[]},{"top":0,"tags":false,"p":[]},{"top":0,"tags":false,"p":[],"mark":1},{"top":0,"tags":false,"p":[],"mark":1},{"top":0,"tags":false,"p":[]}],
leg:["var(--red)"]});
})();
