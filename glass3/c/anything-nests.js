/* component:anything-nests — Anything nests: slide 2 of Glass 2, made by keel (18 December 2026), taken apart for Glass 3
   by weft (19 December 2026, lane glass.1). Its words are the block component:anything-nests on the beach; this file holds
   only its drawing: the main line's sketch, the story's three panels, and how its structure side lays out its blocks.
   The words drawn inside the pictures still live here. Every line below is Glass 2's own, unchanged. */
(()=>{const{sg,C}=glass3.kit;
const SETS=[["a place",["this building","the fifth floor","room 3","the whiteboard","the blue pen"]],["a book",["part two","chapter five","scene three","its first paragraph","the sixth line"]],["a wood",["the north wood","the fifth clearing","the third oak","its lowest branch","the sixth leaf"]],["a website",["the work section","the fifth project","its third page","the opening paragraph","the sixth link"]],["a car park",["level two","row five","bay three","its engine","the sixth cylinder"]],["a company",["the second division","the fifth team","the third person","their first project","its sixth task"]]];
glass3.add("anything-nests",{
sketch:{dur:17,poster:1.2,
 init(s){s.k=0;s.sw=0},
 step(s,dt){s.t+=dt;if(s.t-s.sw>2.7){s.k=(s.k+1)%SETS.length;s.sw=s.t}},
 draw(g,s,C,h){const [nm,W]=SETS[s.k],a=sg(s.t-s.sw,0,.45),D="25316",P=["p2","p1","p0","p\u22121","p\u22122"],y0=126,dy=60,ly=y0+2.5*dy;
  h.a(a);h.tx(nm,300,60,40,C.red,"center");h.a(1);
  g.setLineDash([4,9]);h.ln(30,ly,570,ly,C.mute,1.6,77);g.setLineDash([]);h.tx("the point",556,ly-14,18,C.mute,"right");
  W.forEach((w,j)=>{const x=100+j*30,y=y0+j*dy;h.tx(P[j],40,y,18,C.mute);h.tx(D[j],x,y,38,j<4?C.green:C.red);h.a(a);h.tx(w,x+30,y,32,C.ink);h.a(1)});
  h.num("253.16",300,462,56);h.tx("the same number in every block",300,512,26,C.mute,"center");h.tx("the block says what it is",300,552,32,C.green,"center")},
 tap(s,x,y,live){s.k=(s.k+1)%SETS.length;s.sw=live?s.t:s.t-1}},
panels:[h=>{h.rc(84,10,152,180,C.ink,2.4,1);h.ln(146,22,174,22,C.ink,2,2);h.tx("this week",98,50,18,C.ink);h.tx("Friday",112,78,18,C.ink);h.tx("the morning",126,106,18,C.ink);h.tx("ten o'clock",140,134,18,C.blue);h.tx("meet you",140,160,18,C.green)},
 h=>{h.plane(64,56,C.blue);h.tx("France, next week",196,50,20,C.ink,"center");for(let d=0;d<7;d++)h.rc(36+d*36,104,36,30,C.mute,1.5,d);h.rc(30,98,264,42,C.red,2.8,9);h.tx("22",54,150,12,C.mute,"center");h.tx("28",270,150,12,C.mute,"center");h.tx("book the week",162,172,20,C.red,"center")},
 h=>{h.rc(40,52,190,130,C.ink,2.4,1);h.rc(110,36,50,16,C.ink,2.2,2);h.rc(66,82,138,82,C.blue,2.2,3);h.rc(104,104,60,40,C.red,2.2,4);h.tx("bag",252,62,18,C.ink);h.tx("pocket",252,98,18,C.blue);h.tx("passport",246,134,18,C.red);h.ln(232,62,246,62,C.ink,1.6,5);h.ln(206,98,246,98,C.blue,1.6,6);h.ln(166,128,240,134,C.red,1.6,7)}],
views:[{"top":3,"p":["2","5","3","1","6"]},{"top":3,"p":["2","5","3","1","6"]}]});
})();
