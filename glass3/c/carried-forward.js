/* component:carried-forward — Carried forward: slide 7 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:carried-forward on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{cl,lp,C}=glass3.kit;
const ccx=k=>70+k*92,ccy=k=>230+Math.sin(k*1.1)*18,pulseX=t=>30+((t%7)/7)*540;
function cyAt(x){const k=cl((x-70)/92,0,5),k0=Math.min(4,Math.floor(k));return lp(ccy(k0),ccy(k0+1),k-k0)}
glass3.add("carried-forward",{
sketch:{dur:14,poster:5.2,
 init(s){s.m=[0,0,0,0,0,0]},
 step(s,dt){s.t+=dt;const px=pulseX(s.t);for(let k=0;k<6;k++)if(Math.abs(px-ccx(k))<22)s.m[k]=1},
 draw(g,s,C,h){const t=s.t,px=pulseX(t);h.tx("intention, handed on",300,56,38,C.ink,"center");
  for(let k=0;k<6;k++){const x=ccx(k),y=ccy(k),near=Math.max(0,1-Math.abs(px-x)/70);if(k<5)h.ln(x+34,y,ccx(k+1)-34,ccy(k+1),C.mute,2,k+9);h.ci(x,y,32,C.ink,3,C.card);if(near>0){h.a(near*.55);h.ci(x,y,32,null,0,C.hi);h.a(1)}
   if(s.m[k]){h.ln(x,y+14,x,y-2,C.green,3,k);h.ln(x,y-2,x+11,y-15,C.green,3,k+1);h.a(.45);g.setLineDash([4,5]);h.ln(x,y-2,x-11,y-15,C.ink,2,k+2);g.setLineDash([]);h.a(1)}}
  if(px>24&&px<576){const y=cyAt(px)-54;h.a(.35);h.ln(px-36,y,px-12,y,C.red,5,3);h.a(1);h.ci(px,y,8,null,0,C.red)}
  const by=430;h.ln(30,by,570,by,C.mute,2,77);g.strokeStyle=C.blue;g.lineWidth=3.5;g.beginPath();for(let x=30;x<=570;x+=6){const u=(x-px)/46,yy=by-90/Math.cosh(u)**2;if(x===30)g.moveTo(x,yy);else g.lineTo(x,yy)}g.stroke();
  h.tx("a wave that keeps its form: a soliton",300,482,28,C.blue,"center");h.tx("the choice made here bends what the next one sees",300,548,26,C.ink,"center")}},
panels:[h=>{h.moon(38,38,C.mute);h.tx("Thu 20:00",40,72,12,C.mute,"center");h.fig(86,182,C.blue,"David",.85);h.ln(118,140,304,140,C.ink,2.4,1);h.note(156,62,148,64,"tomorrow:","one round, 24 hours");h.ln(132,124,150,108,C.blue,4,2)},
 h=>{h.sun(40,40,C.hi);h.tx("Fri 07:00",40,80,12,C.mute,"center");h.rc(108,36,152,104,C.ink,2.2,1);h.note(124,52,120,42,"one round, 24 hours");h.ln(128,110,240,110,C.blue,2,2);h.tx("read first",184,124,16,C.blue,"center");h.cup(282,162,C.ink)},
 h=>{h.tower(70,184,C.ink);h.note(140,48,164,62,"one round, 24 hours");h.tx("22 to 28 December",222,126,13,C.mute,"center");h.tx("the line gets there",222,150,18,C.blue,"center");h.tx("before the hand",222,174,18,C.blue,"center")}],
views:[{"top":4,"pre":"202643","p":["3","4","4","8"],"alt":["3385","4"]}],
leg:["var(--blue)"]});
})();
