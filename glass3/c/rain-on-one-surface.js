/* component:rain-on-one-surface — Rain on one surface: slide 8 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:rain-on-one-surface on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{sg,R,C}=glass3.kit;
function dropAt(s,x,y,c){const o={x,y,c,t0:s.t};for(let k=s.d.length-1;k>=0;k--){const p=s.d[k];if(p.c===c&&!p.lk&&s.t-p.t0<3&&Math.hypot(p.x-x,p.y-y)<270){s.l.push({x1:p.x,y1:p.y,x2:x,y2:y,c,t0:s.t+.25});p.lk=o.lk=1;break}}s.d.push(o);if(s.l.length>14)s.l.shift()}
glass3.add("rain-on-one-surface",{
sketch:{dur:16,poster:7,replay:1,
 init(s){s.r=R(3);s.d=[];s.l=[];s.nx=0},
 step(s,dt){s.t+=dt;s.nx-=dt;if(s.nx<=0&&s.t<14){dropAt(s,70+s.r()*460,160+s.r()*360,Math.floor(s.r()*4));s.nx=.32+s.r()*.25}s.d=s.d.filter(o=>s.t-o.t0<3.4)},
 draw(g,s,C,h){const t=s.t,cols=[C.blue,C.red,C.green,C.ink];
  h.rc(36,120,528,430,C.mute,2,5);g.strokeStyle=C.line;g.lineWidth=1;g.beginPath();for(let x=76;x<564;x+=40){g.moveTo(x,122);g.lineTo(x,548)}for(let y=160;y<550;y+=40){g.moveTo(38,y);g.lineTo(562,y)}g.stroke();
  for(const L of s.l){const q=sg(t-L.t0,0,.8);if(t<L.t0)continue;h.a(.9);if(q<1)g.setLineDash([8,8]);h.ln(L.x1,L.y1,L.x2,L.y2,cols[L.c],3+q,L.x1);g.setLineDash([]);const sb=1-sg(t-L.t0,0,.7);if(sb>0){h.a(sb);const an=Math.atan2(L.y2-L.y1,L.x2-L.x1);for(const [x,y,a0] of [[L.x1,L.y1,an],[L.x2,L.y2,an+Math.PI]]){g.beginPath();g.arc(x,y,22,a0-.5,a0+.5);g.strokeStyle=cols[L.c];g.lineWidth=2.5;g.stroke()}}h.a(1)}
  g.save();g.beginPath();g.rect(36,120,528,430);g.clip();
  for(const o of s.d){const age=t-o.t0,c=cols[o.c];if(age<.25){const f=age/.25;h.ln(o.x,o.y-60+f*50,o.x,o.y-48+f*48,c,2,o.x)}else{for(let k=0;k<3;k++){const ra=(age-.25-k*.22)*64;if(ra<=0)continue;h.a(Math.max(0,1-(age-.25)/3)*(1-k*.25));h.ci(o.x,o.y,ra,c,2)}h.a(1);h.ci(o.x,o.y,4,null,0,c)}}
  g.restore();
  h.fr(70,40,460,50,C.card,12);h.tx(t<5?"people and their AIs, landing like rain":t<10?"who else is looking, and why":"two who should meet, meet: within a day",300,66,30,C.ink,"center");
  h.tx("tap the surface to add a drop",300,580,22,C.mute,"center")},
 tap(s,x,y){if(y>120&&y<550&&x>36&&x<564)dropAt(s,x,y,Math.floor(s.r()*4))}},
panels:[h=>{h.surf(C.mute);h.drop(108,132,C.red,2);h.tx("Ana's AI",108,188,16,C.red,"center");h.bub(26,14,200,36,C.red,"a co-founder who can build",15,-1);h.tx("Fri 19:20",304,190,12,C.mute,"right")},
 h=>{h.surf(C.mute);h.drop(108,132,C.red,3);h.drop(214,142,C.ink,3);h.a(.9);h.ln(108,132,214,142,C.green,2.6,1);h.a(1);h.tx("Ben's AI sees it, and why",160,26,18,C.ink,"center")},
 h=>{h.ln(96,140,224,140,C.ink,2.6,1);h.ln(160,140,160,180,C.ink,2,2);h.cup(134,124,C.red);h.cup(186,124,C.ink);h.fig(62,182,C.red,"Ana",.8);h.fig(258,182,C.ink,"Ben",.8);h.clock(160,40,20,C.green);h.tx("under 24 hours",160,80,16,C.green,"center")}],
views:[{"top":3,"pre":"2026433","p":["4","8","3"]},{"top":3,"pre":"2026433","p":["4","8","3"]},{"top":3,"pre":"2026433","p":["4","8","3"]},{"top":3,"pre":"2026433","p":["4","8","3"],"quiet":1},{"top":3,"pre":"2026433","p":["4","8","3"],"quiet":1}],
leg:["var(--qtbg)"]});
})();
