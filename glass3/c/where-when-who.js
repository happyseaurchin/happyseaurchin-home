/* component:where-when-who — Where, when, who: slide 3 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:where-when-who on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{cl,sg,ez,lp,C}=glass3.kit;
function sier(h,x,y,s,d,c){if(d===0){const hh=s*.866;h.ln(x,y,x-s/2,y+hh,c,2,x);h.ln(x-s/2,y+hh,x+s/2,y+hh,c,2,y);h.ln(x+s/2,y+hh,x,y,c,2,x+y);return}sier(h,x,y,s/2,d-1,c);sier(h,x-s/4,y+s*.433,s/2,d-1,c);sier(h,x+s/4,y+s*.433,s/2,d-1,c)}
glass3.add("where-when-who",{
sketch:{dur:17,poster:4.8,
 draw(g,s,C,h){const t=s.t,COL=[["where",["this building","the fifth floor","room 3"]],["when",["Friday","the morning","10:04 to 10:22"]],["who",["your community","who runs it","you"]]],f1=1-sg(t,8.6,9.4);
  if(f1>0){COL.forEach(([hd,L],c)=>{const x=54+c*180,a=sg(t,c*.5,c*.5+.6);if(a<=0)return;h.a(f1*a);h.tx(hd,x,52,34,C.red);L.forEach((w,j)=>{h.a(f1*sg(t,.4+c*.5+j*.45,.9+c*.5+j*.45));h.tx(w,x+j*12,98+j*40,25,j===2?C.ink:C.mute)})});
   h.a(f1*sg(t,1.8,2.4));["p2","p1","p0"].forEach((q,j)=>h.tx(q,26,98+j*40,15,C.mute));
   const cv=sg(t,3,4.4);if(cv>0){h.a(f1);COL.forEach((_,c)=>{const sx=54+c*180+60;h.ln(sx,200,lp(sx,300,cv),lp(200,292,cv),C.blue,2.5,c)});h.rc(210,250,180,140,C.ink,3,9);
    const d=sg(t,4.2,4.7);if(d>0){h.a(f1*d);h.ci(300,318,9,C.ink,3,C.green);h.tx("you, room 3, just after ten",300,420,30,C.ink,"center")}
    const d2=sg(t,5.6,6.4);if(d2>0){h.a(f1*d2);h.ci(264,342,9,C.ink,3,C.blue);h.tx("and David: the two of you,",300,460,28,C.ink,"center");h.tx("here, this beat",300,494,28,C.ink,"center")}}
   h.a(1)}
  const gA=sg(t,9.2,9.8)*(1-sg(t,13.2,13.8));
  if(gA>0){h.a(gA);const gx=120,gy=110,cs=120;for(let r=0;r<3;r++)for(let c=0;c<3;c++)h.rc(gx+c*cs,gy+r*cs,cs,cs,C.ink,2.5,r*3+c);
   const P=[[0,0],[1,0],[1,1],[2,1],[2,2],[1,2]],u=cl((t-9.6)/3.2)*(P.length-1),k=Math.min(P.length-2,Math.floor(u)),f=u-k,px=gx+lp(P[k][0],P[k+1][0],ez(f))*cs+cs/2,py=gy+lp(P[k][1],P[k+1][1],ez(f))*cs+cs/2;
   h.ci(px-16,py,9,C.ink,3,C.red);h.ci(px,py+14,9,C.ink,3,C.blue);h.ci(px+16,py,9,C.ink,3,C.green);
   h.ci(520,64,30,C.ink,3);const an=-Math.PI/2+(t-9.2)*2.2;h.ln(520,64,520+Math.cos(an)*22,64+Math.sin(an)*22,C.red,3,11);
   h.tx("room to room, beat to beat: a game",300,520,32,C.ink,"center");h.a(1)}
  const bA=sg(t,13.8,14.6);
  if(bA>0){h.a(bA);sier(h,300,90,300,3,C.blue);const q=sg(t,14.6,15.2);if(q>0){h.a(q);h.ln(300,90,281,122,C.red,3.5,1);h.ln(281,122,319,122,C.red,3.5,2);h.ln(319,122,300,90,C.red,3.5,3);h.tx("crossing the mountains",330,104,24,C.red)}
   h.a(bA);h.tx("a book: nested events",300,470,34,C.ink,"center");h.tx("one line here is a week, one rung up",300,516,26,C.mute,"center");h.a(1)}
 }},
panels:[h=>{h.rc(100,24,200,160,C.ink,2.2,1);h.rc(254,30,36,18,C.mute,1.4,3);h.tx("253",272,39,12,C.mute,"center");h.fig(150,176,C.green,"you");h.clock(252,88,22,C.ink);h.tx("here, now",252,132,19,C.green,"center")},
 h=>{h.rc(16,18,288,168,C.ink,2.2,1);h.ln(108,140,212,140,C.ink,2.6,2);h.ln(118,140,118,172,C.ink,2,3);h.ln(202,140,202,172,C.ink,2,4);h.fig(84,174,C.blue,"David",.85);h.fig(236,174,C.green,"you",.85);h.clock(272,50,16,C.ink);h.tx("10:10",272,78,13,C.mute,"center");h.tx("the two of you, this room, this beat",132,40,15,C.ink,"center");h.tx("2026433448",160,126,12,C.mute,"center")},
 h=>{h.rc(12,40,112,132,C.ink,2.2,1);h.rc(196,40,112,132,C.ink,2.2,2);h.tx("252",68,54,12,C.mute,"center");h.tx("254",252,54,12,C.mute,"center");h.ln(124,100,196,100,C.mute,2,3);h.ln(124,132,196,132,C.mute,2,4);h.fig(68,158,C.red,"Ana",.8);h.fig(252,158,C.ink,"Ben",.8);h.tx("a corridor apart",160,82,16,C.mute,"center")}],
views:[{"top":3,"p":["2","5","3"]},{"top":3,"pre":"2026433","p":["4","4","8"]},{"top":2,"p":["2","2"]}]});
})();
