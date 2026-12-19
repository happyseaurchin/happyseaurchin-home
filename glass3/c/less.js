/* component:less — Less: slide 6 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:less on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{sg,lp,R,C}=glass3.kit;

glass3.add("less",{
sketch:{dur:12,poster:10,
 init(s){const r=R(5);s.b=[];for(let k=0;k<44;k++)s.b.push([40+r()*520,50+r()*500,r()*3.2]);s.gh=[1e9,1e9]},
 draw(g,s,C,h){const t=s.t;
  for(const [x,y,d] of s.b){const a=1-sg(t,d,d+.5);if(a<=0)continue;h.a(a*.9);h.rc(x-17,y-17,34,34,C.mute,2,x)}h.a(1);
  const N=[300,110],B=[[130,300,"1.11"],[300,320,"1.12"],[470,300,"1.13"]],sel=sg(t,6,7);
  const fa=sg(t,3.4,4);if(fa>0){h.a(fa);h.ci(N[0],N[1],18,C.ink,3,C.card);h.tx("1.1",N[0],N[1]-36,30,C.ink,"center");h.a(1)}
  B.forEach(([x,y,l],k)=>{const p=sg(t,3.8+k*.3,4.8+k*.3);if(p<=0)return;const ch=k===1,held=ch?0:sel;h.a(1-held*.62);if(held>0)g.setLineDash([7,9]);
   h.ln(N[0],N[1]+18,lp(N[0],x,p),lp(N[1]+18,y-16,p),ch&&sel>0?C.green:C.ink,ch?3+sel*3:3,k);g.setLineDash([]);
   if(p>=1){h.ci(x,y,15,ch&&sel>0?C.green:C.ink,ch?3+sel*2:3,C.card);h.tx(l,x,y+38,28,ch&&sel>0?C.green:C.ink,"center")}h.a(1);
   const gq=sg(t-s.gh[k===0?0:1],0,.8);if(!ch&&gq>0){h.a(.45*gq);g.setLineDash([5,8]);h.ln(x,y+15,x-44,440,C.ink,2,k+20);h.ln(x,y+15,x+44,446,C.ink,2,k+21);g.setLineDash([]);h.tx("would have gone here",x,472,22,C.mute,"center");h.a(1)}});
  const la=sg(t,7,7.6);if(la>0){h.a(la);h.tx("chosen",300,392,28,C.green,"center");h.tx("held, not deleted",130,370,24,C.mute,"center");h.tx("held, not deleted",470,370,24,C.mute,"center")}
  h.a(sg(t,8.4,9));h.tx("1 − j: what wasn't said",300,506,32,C.red,"center");h.a(sg(t,9.4,10));h.tx("what we let go is the work",300,560,34,C.green,"center");h.a(1)},
 tap(s,x,y,live){if(s.t<7)return;[[130,300],[470,300]].forEach(([bx,by],k)=>{if(Math.hypot(x-bx,y-by)<60)s.gh[k]=live?s.t:s.t-1})}},
panels:[h=>{["London","France","a workshop"].forEach((w,k)=>{const x=16+k*102;h.rc(x,56,88,62,k===1?C.green:C.mute,k===1?3:2,k);h.tx(w,x+44,87,17,k===1?C.green:C.mute,"center")});h.tx("yes to one",160,156,22,C.green,"center")},
 h=>{h.a(.45);h.rc(18,36,94,60,C.mute,2,1);h.tx("London",65,66,17,C.mute,"center");h.rc(18,116,94,60,C.mute,2,2);h.tx("a workshop",65,146,17,C.mute,"center");h.a(1);h.note(150,60,152,84,"held, not deleted","after France")},
 h=>{h.plane(64,46,C.blue);for(let d=0;d<7;d++)h.rc(26+d*38,96,38,34,C.mute,1.5,d);h.rc(20,90,278,46,C.red,2.8,9);h.tx("22",45,146,12,C.mute,"center");h.tx("28",273,146,12,C.mute,"center");h.tx("the week booked",160,166,19,C.red,"center");h.tx("the days left open",160,188,17,C.mute,"center")}],
views:[{"top":1,"tags":false,"p":["2","1"],"held":["1","3","22"]}],
leg:["var(--line)"]});
})();
