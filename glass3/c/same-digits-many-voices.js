/* component:same-digits-many-voices — Same digits, many voices: slide 4 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:same-digits-many-voices on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{sg,C}=glass3.kit;
function bubble(h,x,y,w,hh,c,flip){h.rc(x,y,w,hh,c,2.5,x);const t=flip?x+w-30:x+30;h.ln(t,y+hh,t+(flip?14:-14),y+hh+16,c,2.5,x+1)}
glass3.add("same-digits-many-voices",{
sketch:{dur:11,poster:9.6,
 draw(g,s,C,h){const t=s.t;h.a(sg(t,0,.8));h.tx("2",40,54,38,C.blue);h.tx("this building",70,54,36,C.ink);h.tx("200",560,54,22,C.mute,"right");
  const fig=(x,y,c)=>{h.ci(x,y,12,c,3);h.ln(x,y+12,x,y+48,c,3,x);h.ln(x,y+24,x-16,y+38,c,3,x+1);h.ln(x,y+24,x+16,y+38,c,3,x+2);h.ln(x,y+48,x-12,y+70,c,3,x+3);h.ln(x,y+48,x+12,y+70,c,3,x+4)};
  h.a(sg(t,.6,1.2));fig(46,104,C.blue);fig(554,104,C.green);
  const b1=sg(t,1.2,2);if(b1>0){h.a(b1);bubble(h,80,90,204,48,C.blue);h.tx("neat and clean",182,114,26,C.blue,"center")}
  const b2=sg(t,2,2.8);if(b2>0){h.a(b2);bubble(h,316,90,204,48,C.green,1);h.tx("it's where I work",418,114,26,C.green,"center")}
  const RW=["today · p2","this year · p6","this decade · p7","a life · p8"],M=["meet you","show the beach","change how we meet","leave it better"],Y=["meet David","grow the community","a self-funding community","raise them well"];
  h.a(sg(t,3,3.6));h.tx("David",160,226,30,C.blue,"center");h.tx("you",440,226,30,C.green,"center");
  RW.forEach((r,j)=>{const y=264+j*60;h.a(sg(t,3.4+j*.9,3.9+j*.9));h.tx(r,300,y,22,C.mute,"center");h.tx(M[j],160,y+26,24,C.blue,"center");h.a(sg(t,3.8+j*.9,4.3+j*.9));h.tx(Y[j],440,y+26,24,C.green,"center")});
  h.a(sg(t,8.2,9));h.tx("same addresses, many voices:",300,532,28,C.ink,"center");h.tx("compared, never merged",300,566,28,C.ink,"center");h.a(1)}},
panels:[h=>{h.bld(124,64,72,118,C.ink);h.tx("2",160,148,12,C.mute,"center");h.fig(50,182,C.green,"you",.85);h.fig(272,182,C.blue,"David",.85);h.bub(6,18,128,36,C.green,"it's where I work",16,-1);h.bub(190,18,124,36,C.blue,"neat and clean",16,1)},
 h=>{h.tx("this year",160,22,22,C.ink,"center");h.ln(40,42,280,42,C.mute,2,1);h.tx("you",82,68,19,C.green,"center");h.tx("David",240,68,19,C.blue,"center");h.tx("grow the",82,104,19,C.green,"center");h.tx("community",82,128,19,C.green,"center");h.tx("show the",240,104,19,C.blue,"center");h.tx("beach",240,128,19,C.blue,"center");h.tx("same address: 2026",160,176,19,C.red,"center")},
 h=>{h.fig(62,182,C.red,"Ana",.8);h.fig(258,182,C.ink,"Ben",.8);h.bub(6,16,148,50,C.red,"a co-founder\nwho can build",16,-1);h.bub(166,16,148,50,C.ink,"something\nworth building",16,1);h.a(.5);h.ln(92,140,228,140,C.green,2,9);h.a(1)}],
views:[{"top":3,"p":["2"],"col":0},{"top":3,"p":["2"],"col":0},{"top":3,"p":["2"],"col":0},{"top":7,"pre":"202","p":["6"],"col":1},{"top":7,"pre":"202","p":["6"],"col":1},{"top":7,"pre":"202","p":["6"],"col":1},{"top":7,"pre":"202","p":["6"],"col":1},{"top":7,"pre":"202","p":["6"],"col":1}]});
})();
