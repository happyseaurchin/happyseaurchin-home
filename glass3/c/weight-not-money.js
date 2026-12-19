/* component:weight-not-money — Weight, not money: slide 9 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:weight-not-money on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{sg,lp,R,C}=glass3.kit;

glass3.add("weight-not-money",{
sketch:{dur:15,poster:5.4,
 init(s){const r=R(21);s.n=[];for(let k=0;k<24;k++)s.n.push([60+r()*480,110+r()*270]);s.n[0]=[90,250];s.n[1]=[510,190];s.e=[];s.n.forEach((a,i)=>{const d=s.n.map((b,j)=>[Math.hypot(a[0]-b[0],a[1]-b[1]),j]).sort((p,q)=>p[0]-q[0]);s.e.push([i,d[1][1]],[i,d[2][1]])})},
 draw(g,s,C,h){const t=s.t,fade=1-sg(t,10,10.8);
  if(fade>0){h.a(fade);for(const [i,j] of s.e){const a=s.n[i],b=s.n[j];h.ln(a[0],a[1],b[0],b[1],C.line,1.5,i*31+j)}
   const rr=sg(t,.3,3.8)*560;if(t<4.6){h.a(fade*(1-sg(t,3.2,4.6)));h.ci(s.n[0][0],s.n[0][1],rr,C.blue,2.5)}h.a(fade);
   s.n.forEach(([x,y])=>{const d=Math.hypot(x-s.n[0][0],y-s.n[0][1]),bl=t<4.6?Math.max(0,1-Math.abs(d-rr)/40):0;h.ci(x,y,7+bl*5,C.ink,2,bl>0?C.hi:C.card)});
   const th=sg(t,3.8,6);if(th>0){const a=s.n[0],b=s.n[1];h.ln(a[0],a[1],b[0],b[1],C.red,1+th*7,5);h.ci(a[0],a[1],10,C.ink,3,C.red);h.ci(b[0],b[1],10,C.ink,3,C.red);h.tx("a social neuron",300,lp(a[1],b[1],.5)-30,30,C.red,"center")}
   ["farmer","co-op","roaster","shipper","café","cup"].forEach((w,k)=>{const x=60+k*96,y=470,a=sg(t,6.2+k*.5,6.8+k*.5);if(a<=0)return;h.a(fade*a);if(k)h.ln(x-87,y,x-9,y,C.green,3,k);h.ci(x,y,9,C.green,3,C.card);h.tx(w,x,y+30,26,C.green,"center")});
   h.a(fade*sg(t,.4,1));h.tx("weight, not money",300,52,40,C.ink,"center");h.a(fade*sg(t,8.8,9.4));h.tx("time and attention are the weights",300,560,26,C.ink,"center");h.a(1)}
  const rm=sg(t,10.6,11.4);if(rm>0){h.a(rm);h.rc(170,140,260,230,C.ink,3,3);h.tx("this room",300,120,30,C.mute,"center");const c2=sg(t,11.4,13.6),an=-Math.PI/2+c2*Math.PI*2;h.ci(300,250,62,C.ink,3,C.card);if(c2>0){g.strokeStyle=C.red;g.lineWidth=4;g.beginPath();g.arc(300,250,48,-Math.PI/2,an);g.stroke()}h.ln(300,250,300+Math.cos(an)*40,250+Math.sin(an)*40,C.red,3.5,8);h.tx("24 hours",300,342,30,C.red,"center");
   h.a(sg(t,12,12.8));h.tx("start here: one round, 24 hours",300,440,38,C.red,"center");h.tx("in your own community, beside your usual weeks",300,488,26,C.ink,"center");h.a(1)}
 }},
panels:[h=>{h.fig(68,172,C.red,"Ana",.85);h.fig(252,172,C.ink,"Ben",.85);h.ln(94,112,226,112,C.red,7,1);h.tx("a social neuron",160,82,20,C.red,"center")},
 h=>{["cup","café","roaster","co-op","farm"].forEach((w,k)=>{const x=36+k*62,y=104;if(k)h.ln(x-52,y,x-10,y,C.green,2.4,k);h.ci(x,y,9,C.green,2.4,C.card);h.tx(w,x,y+28,16,C.green,"center")});h.cup(36,58,C.ink);h.tx("traced back to the farm",160,170,18,C.ink,"center")},
 h=>{h.rc(16,18,288,170,C.ink,2.2,1);h.rc(256,26,36,18,C.mute,1.4,3);h.tx("253",274,35,12,C.mute,"center");h.fig(116,174,C.green,"you",.85);h.fig(212,174,C.blue,"David",.85);h.bub(30,30,190,34,C.green,"let's try one round here",15,-1)}],
views:[{"top":2,"p":["4"]},{"top":1,"tags":false,"p":["2","2","1","3"]}]});
})();
