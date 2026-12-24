// Words written in sand with a stick, and the tide that takes them, lit for the hour before sunrise.
// A hand for writing in sand: every letter is the path a stick takes, not an outline. Units: 100 = the height of an x; y goes up.
// Strokes are split by "/" (the stick is lifted) and "|" (a sharp turn, stick still down).
const Hand={
 G:{                                                                      // a plain italic, the kind taught with a pen: narrow, springing from the stem
a:'61,91 41,99 20,86 7,51 11,16 27,3 43,18 58,58|62,97 60,44 62,12 74,8',
b:'9,169 8,84 8,8|8,34 18,74 39,98 57,93 64,61 55,21 32,1 9,11',
c:'58,86 41,99 20,86 7,50 12,13 31,1 58,16',
d:'61,91 41,99 20,86 7,51 11,16 27,3 43,18 58,58/63,170 61,96 60,44 62,12 74,8',
e:'9,46 34,53 56,70 53,92 37,99 18,85 7,49 14,12 33,1 60,17',
f:'66,151 51,168 35,154 29,108 28,50 27,0/6,93 30,97 58,102',
g:'61,91 41,99 20,86 7,51 11,16 27,3 43,18 58,58|62,97 61,20 57,-34 38,-59 9,-53',
h:'9,169 8,84 8,2|8,32 17,68 37,96 54,97 61,80 60,42 61,3',
i:'9,97 8,50 9,3/13,136 14,132',
j:'22,97 21,14 17,-34 0,-58/26,136 27,132',
k:'9,169 8,84 8,2/58,97 34,68 10,51|10,51 32,32 64,3',
l:'9,169 8,84 9,26 16,6 28,9',
m:'9,97 8,50 8,2|8,34 16,70 33,96 47,97 53,80 52,42 53,3|53,34 61,70 79,96 94,97 101,80 100,42 101,3',
n:'9,97 8,50 8,2|8,32 17,68 37,96 54,97 61,80 60,42 61,3',
o:'42,99 20,86 7,50 13,13 32,1 54,16 66,52 58,86 38,99',
p:'9,97 8,20 7,-62|8,40 18,76 39,98 57,93 64,61 55,21 32,1 9,13',
q:'61,91 41,99 20,86 7,51 11,16 27,3 43,18 58,58|62,97 61,18 60,-62',
r:'9,97 8,50 8,2|8,34 15,68 31,94 50,93',
s:'54,87 36,99 17,89 17,68 37,51 54,33 49,9 28,0 5,12',
t:'29,139 27,80 27,22 37,3 54,11/4,93 28,97 56,102',
u:'9,97 8,40 13,9 28,3 46,22 60,62|63,97 61,44 62,12 74,8',
v:'4,97 17,50 30,3|30,3 45,48 61,101',
w:'4,97 14,50 26,3|26,3 39,44 50,84|50,84 60,44 73,3|73,3 87,48 101,101',
x:'6,97 34,50 64,2/62,99 34,51 3,1',
y:'9,97 8,40 13,9 28,3 46,22 60,62|63,97 62,20 58,-34 39,-59 10,-53',
z:'6,95 34,97 62,99|62,99 33,50 4,3|4,3 34,4 66,3',
A:'3,0 26,80 47,158|47,158 66,82 88,1/19,54 46,57 77,59',
B:'11,156 10,78 10,1/7,153 42,157 64,136 58,102 34,84 12,81|12,81 48,81 73,56 66,17 38,0 9,2',
C:'86,134 64,156 35,150 10,112 6,62 21,16 50,0 86,20',
D:'11,156 10,78 10,1/6,153 46,157 80,130 93,84 82,34 48,3 7,1',
E:'11,156 10,78 10,2|10,2 42,2 74,5/10,156 42,157 72,160/10,82 36,83 62,85',
F:'11,156 10,78 10,0/9,154 42,156 78,161/11,82 38,84 66,87',
G:'88,134 66,156 35,150 10,112 6,60 22,14 53,0 82,18 90,63|90,63 70,64 52,62',
H:'11,156 10,78 10,1/84,158 83,78 83,1/10,79 47,81 83,82',
I:'5,153 28,155 52,158/29,156 28,78 28,2/4,1 28,2 54,3',
J:'54,156 54,40 40,3 17,0 3,22/30,154 54,156 78,159',
K:'11,156 10,78 10,1/75,158 43,106 12,73|12,73 45,39 81,1',
L:'11,156 10,78 10,2|10,2 42,2 74,5',
M:'6,0 14,78 21,156|21,156 38,94 55,34|55,34 74,94 93,158|93,158 98,78 104,1',
N:'10,1 10,78 12,156|12,156 46,80 82,3|82,3 82,79 84,158',
O:'54,157 24,144 6,96 9,38 35,1 69,8 93,52 94,104 76,146 48,158',
P:'11,156 10,78 10,1/7,153 46,157 72,134 68,94 40,74 12,73',
Q:'54,157 24,144 6,96 9,38 35,1 69,8 93,52 94,104 76,146 48,158/62,36 80,12 100,-12',
R:'11,156 10,78 10,1/7,153 46,157 70,136 65,99 38,80 12,78|34,80 56,42 82,1',
S:'73,133 50,157 22,149 13,117 33,90 61,70 74,39 58,7 31,-1 5,19',
T:'3,153 45,156 90,161/48,156 46,78 46,0',
U:'9,156 8,60 21,13 46,0 70,16 82,62 83,157',
V:'3,156 24,78 45,2|45,2 66,78 89,158',
W:'3,156 17,79 33,3|33,3 51,66 67,122|67,122 84,60 101,3|101,3 119,80 135,159',
X:'6,156 44,82 84,1/83,158 44,78 3,1',
Y:'4,156 24,112 44,74/87,158 66,116 44,74|44,74 43,36 43,0',
Z:'7,153 44,156 82,158|82,158 44,80 5,3|5,3 45,4 88,3',
0:'42,151 15,132 5,78 14,18 40,0 66,20 76,76 66,130 39,151',
1:'7,120 24,138 36,154|36,154 35,78 35,1',
2:'7,118 23,149 50,149 64,118 50,74 27,34 5,3|5,3 38,4 72,4',
3:'8,138 34,153 60,136 54,100 29,83|29,83 58,73 66,37 45,3 21,0 3,18',
4:'50,154 27,98 5,48|5,48 40,49 78,52/58,96 56,48 56,0',
5:'64,154 38,152 16,151|16,151 14,118 12,86|12,86 40,96 66,72 64,28 38,0 5,10',
6:'60,148 29,118 8,66 11,18 37,0 62,20 62,58 40,78 16,60',
7:'5,150 37,151 70,154|70,154 48,78 29,0',
8:'60,134 37,153 14,135 19,101 43,80 64,48 56,10 32,0 10,16 13,50 37,80 60,105 58,135',
9:'62,113 48,148 21,143 8,109 21,79 45,79 62,111|62,111 61,54 46,2',
'.':'9,6 11,3',',':'12,8 11,-8 3,-26',':':'9,72 11,68/9,6 11,3',';':'11,72 13,68/12,8 11,-8 3,-26',
'!':'13,156 12,96 11,46/10,6 12,3','?':'5,126 20,154 45,152 55,124 39,92 27,66 27,46/26,6 28,3',
'’':'13,160 12,144 5,128',"'":'13,160 12,144 5,128','“':'9,160 4,144 9,130/28,160 23,144 28,130','”':'11,160 10,144 4,130/30,160 29,144 23,130',
'-':'5,53 23,54 42,56','–':'5,53 36,54 68,56','—':'5,53 50,54 96,56','(':'28,168 10,112 8,50 26,-20',')':'7,168 25,112 27,50 9,-20','&':'78,40 54,6 25,0 5,26 17,62 43,92 47,130 29,148 15,124 28,78 54,34 82,1'},
 c:{},
 // smooth paths through a letter's points, and how far it reaches left and right at each height
 shape(ch){if(this.c[ch])return this.c[ch];const src=this.G[ch]||this.G['.'],S=[];
  for(const lift of src.split('/')){const line=[];for(const part of lift.split('|')){const p=part.split(' ').map(q=>q.split(',').map(Number)),n=p.length,Q=[[2*p[0][0]-p[1][0],2*p[0][1]-p[1][1]],...p,[2*p[n-1][0]-p[n-2][0],2*p[n-1][1]-p[n-2][1]]];
    for(let i=1;i<n;i++){const[a,b,c,d]=[Q[i-1],Q[i],Q[i+1],Q[i+2]],m=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/9));for(let k=line.length&&i===1?0:i===1?0:1;k<=m;k++){const t=k/m,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);line.push([f(0),f(1)])}}}
   S.push(line)}
  const L=[],R=[];for(let y=-60;y<=170;y+=10){let l=1e3,r=-1e3;for(const s of S)for(const q of s)if(Math.abs(q[1]-y)<9){l=Math.min(l,q[0]);r=Math.max(r,q[0])}L.push(l);R.push(r)}
  return this.c[ch]={S,L,R,r:Math.max(...S.flat().map(q=>q[0])),l:Math.min(...S.flat().map(q=>q[0]))}},
 // how far apart two letters stand: even to the eye, not to the ruler
 gap(a,b){const k=a+b;if(this.c[k]!==undefined&&k.length===2)return this.c[k];const A=this.shape(a),B=this.shape(b);let sh=A.r-B.l+4;
  const mean=s=>{let t=0,n=0,mn=1e3;for(let i=0;i<A.L.length;i++){const y=-60+i*10,w=y>=0&&y<=100?1:.22;let l=1e3,r=-1e3;for(let j=-1;j<2;j++){l=Math.min(l,B.L[i+j]??1e3);r=Math.max(r,A.R[i+j]??-1e3)}const g=r<-500||l>500?62:s+l-r;if(r>-500&&l<500)mn=Math.min(mn,g);t+=w*Math.min(62,g);n+=w}return[t/n,mn]};
  for(let i=0;i<40;i++){const[m,mn]=mean(sh);const e=Math.max(38-m,25-mn);if(Math.abs(e)<.4)break;sh+=e*.7}
  if('.,:;!?’\''.includes(b))sh=Math.max(sh,A.r-B.l+(b==='’'||b==="'"?-14:9));
  return this.c[k]=sh},
 width(w){let x=0;for(let i=0;i<w.length;i++)x+=i<w.length-1?this.gap(w[i],w[i+1]):this.shape(w[i]).r-this.shape(w[0]).l;return x},
};
// The page's own words, written where they stand and taken by the tide.
// make(fig) reads where every line stands on the page and draws it in the hand above, so the writing follows any screen and any later change of wording.
const Tide={
 cps:16.5,                                                                // letters a second: about the pace of someone speaking
 make(fig){
  const cv=fig.querySelector('canvas'),words=fig.querySelector('.missive'),g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!g)return null;
  const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;
uniform vec2 R;uniform float px,T,P,tau,sea,tot,hw,lap,dmp;uniform vec4 box,wv[4];uniform float wk[4];
uniform sampler2D txt,ord,noi;
vec4 N(vec2 p){return texture2D(noi,p);}
float h1(float x){return fract(sin(x*12.9898)*43758.5453);}
float lobes(float x,float s){                                              // tongues of water: broad, uneven, rounded towards the land
 float m=-1.,i=floor(x);for(int j=-1;j<2;j++){float c=i+float(j),q=x-c-.5-.55*(h1(c+s)-.5),v=.62+.38*h1(c*1.7+s+9.)-q*q*1.15,k=clamp(.5+.5*(v-m)/.16,0.,1.);m=mix(m,v,k)+.16*k*(1.-k);}
 return clamp(m,0.,1.);}
float lace(vec2 p,float c){float a=N(p/(8.*c)).r,b=N(p.yx/(4.4*c)+.37).r;return mix(a,b,.34);}
vec2 turn(vec2 p){return vec2(p.x*.80-p.y*.60,p.x*.60+p.y*.80);}
float land(vec2 p){                                                       // how high the sand stands: ripples in patches, and small unevenness
 vec2 q=turn(p);float w=N(p/1130.).g,a=smoothstep(.44,.70,N(q/1370.+.31).a),f=p.y*.135+19.*w+3.6*N(q/530.).a+p.x*.012;
 float r=.5+.5*sin(f);return (r*r*(1.6-.6*r))*2.2*a+(N(q/470.).g-.5)*5.2+(N(p/283.+.2).a-.5)*3.0+(N(q/97.).g-.5)*.62;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,0.)/px;p.y=R.y-gl_FragCoord.y/px;
 vec4 n1=N(p/610.+.13),n2=N(p/170.),gr=N(p*px/256.);
 float grain=gr.b-.5;
 // where the water stands: a resting sea that laps, and four waves
 float wd=R.x>820.?1.:.0,lw=mix(215.,330.,wd);
 float n5=N(p/54.).g-.5,ly=p.y+15.*(1.-lobes(p.x/(lw*.62)+.4+T*.006,.7))+6.*(n2.g-.5)*2.+4.*n5;
 float d0=sea+lap+3.*sin(T*.62)+2.5*sin(T*1.13+1.+p.x*.004)-ly,d=d0,fy=sea+lap*.8+2.5*sin(T*.62)-p.y,fo=0.,fall=0.,E=0.,wet=0.,mark=0.,rest=1.;
 for(int i=0;i<4;i++){
  vec4 w=wv[i];float s=float(i)*3.7+.3,A=12.+.055*(w.w-sea),y=p.y+A*(1.-lobes(p.x/lw+s,s))+7.*(n2.g-.5)*2.+4.*n5;
  float q=clamp((y-sea)/(w.w-sea),0.,1.),tc=w.x+w.y*(1.-sqrt(1.-q)),tu=w.x+w.y+w.z*sqrt(1.-q);
  if(tau<w.x)continue;
  float in1=step(q,.9999);
  E+=wk[i]*in1*smoothstep(.1,1.5,min(tau,tu)-tc);
  if(tau>tc)wet=max(wet,in1*exp(-max(0.,tau-tu)/11.));
  mark=max(mark,in1*step(tc,tau)*max(exp(-max(0.,tau-tu)/6.),i==3?.34:0.)*smoothstep(6.,1.,abs((w.w-y)-4.)));
  float a=(tau-w.x)/w.y,b=(tau-w.x-w.y)/w.z;if(b>1.)continue;
  float S=sea+(w.w-sea)*(a<1.?1.-(1.-a)*(1.-a):1.-b*b),e=S-y;
  if(e>d){d=e;fall=clamp(b,0.,1.);float S2=a<1.?S:w.w+.30*(S-w.w);fy=S2-mix(y,p.y+A*.5,smoothstep(8.,120.,e));fo=1.;}
  rest=a<1.?1.-smoothstep(0.,.3,a):smoothstep(.93,1.,b);
 }
 E=min(E,1.);
 wet=max(wet,max(smoothstep(-70.,-2.,d),smoothstep(-34.,6.,sea+dmp-ly))*.92);
 float film=smoothstep(-.6,.6,d);
 // the sand, in a low light from beyond the sea
 vec2 bend=film*min(d/50.,1.)*(N(p/74.+vec2(0.,T*.045)).ga-.5)*7.,z=p+bend;
 float h=land(z),hx=land(z+vec2(1.6,0.))-h,hy=land(z+vec2(0.,1.6))-h;
 vec3 n3=normalize(vec3(-hx*.62*(1.-.45*wet),-hy*.62*(1.-.45*wet),1.));vec3 l=normalize(vec3(-.42,-.78,.50));
 float dif=clamp(dot(n3,l)/l.z,0.,2.2),far=clamp(p.y/R.y,0.,1.);
 float speck=smoothstep(.80,.93,N(z/64.).b)*smoothstep(.40,.75,n1.a);
 vec3 alb=mix(vec3(.500,.446,.402),vec3(.590,.535,.486),n1.g)*(1.+grain*.27-speck*.17);
 vec3 c=alb*(vec3(.395,.445,.505)+vec3(.735,.620,.520)*pow(dif,1.35))*mix(1.05,.95,far);
 vec3 sky=mix(vec3(.90,.665,.53),vec3(.47,.555,.64),smoothstep(-.05,.55,far+.22*(n1.a-.5)));
 c=mix(c,c*vec3(.44,.45,.485)+sky*(.23+.13*(dif-1.)),wet*.94);
 // the writing: how far this grain is from the stick's path (in half-widths), which side of it, and when the stick came by
 vec2 uv=(z-box.xy)/box.zw;
 if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.&&P>0.){
  vec4 t=texture2D(txt,uv),o=texture2D(ord,uv);float e=t.r*2.8;
  if(e<2.75){
   float age=(P-(o.r*65280.+o.g*255.)/65535.)*tot,D=smoothstep(-.01,.07,age)*(1.-E);
   if(D>0.||age>-.035){
    vec2 n=t.gb*2.-1.;float cr=(N(z/(hw*92.)).b-.5)*smoothstep(1.5,4.,hw*px),lo=N(z/(hw*120.)).a-.5;
    float f=e+cr*.62+lo*.34,side=dot(n,vec2(.47,.88)),c1=side*min(e,1.15),fresh=1.-smoothstep(.2,5.,age);
    float groove=1.-smoothstep(.84-.1*E,1.14+.5*E,f),crest=smoothstep(.95,1.35,f)*(1.-smoothstep(1.35,2.60,f)),outer=smoothstep(1.12,1.55,f),heap=clamp(.55+lo*1.7+cr*1.5,0.,1.2)*crest*D*mix(side,-side,outer),c2=c1+cr*.55;
    c=mix(c,vec3(1.,.865,.745),max(heap,0.)*.56)*(1.-max(-heap,0.)*.34);                        // sand pushed up on both sides, uneven, catching the light
    vec3 ink=mix(c*vec3(.130,.115,.125),c*vec3(.385,.345,.335),smoothstep(-.62,.34,c2));         // the near wall in shadow, damp sand on the floor
    ink=mix(ink,c*vec3(1.05,.88,.76),smoothstep(.56,1.02,c2)*.74)*(1.+cr*.36+grain*.14)*(1.-.16*fresh);   // the far wall in the light
    c=mix(c,ink,groove*D*mix(1.,.58,E));
    c*=1.+.10*step(age,0.)*smoothstep(-.035,0.,age)*(1.-smoothstep(.5,1.6,e));                  // the little heap ahead of the stick
   }
  }
 }
 c=mix(c,vec3(.93,.89,.85),mark*(1.-film)*.42*(.4+.6*smoothstep(.35,.6,gr.b)));
 // the water
 c*=1.-.24*smoothstep(-9.,-.5,d)*(1.-film)*(1.-.6*fall);
 if(d>-1.){
  float deep=smoothstep(0.,230.,d),up=smoothstep(sea+78.,sea-40.,p.y);
  float a=film*(.16+.46*deep*(1.-.45*fall)+1.15*up);
  float net=1.-smoothstep(.0,.24,lace(p+bend*2.+vec2(T*3.,-T*5.),19.));
  c=c*exp(-vec3(1.55,.86,.70)*a*(1.+.32*(n2.g-.5)+.10*grain))+film*(1.-exp(-a*1.5))*vec3(.040,.078,.092);
  c+=film*net*vec3(.050,.043,.038)*(1.-up*.6);
  c+=film*sky*.10*smoothstep(.52,.80,N(vec2(p.x/190.+T*.004,p.y/46.-T*.018)).g)*(1.-up);            // the sky lying on it in streaks
  float den=fall>0.?(.50*exp(-d/46.)+.42*exp(-d/230.)+.05)*pow(1.-fall,.75):.85*exp(-d/16.)+.56*exp(-d/110.)+.11,cl=17.+5.*wd,q=.72+.56*n2.a;
  vec2 f=vec2(p.x+12.*(n2.g-.5)*2.,fy*(1.+.35*fall)),h2=vec2(f.x+40.,(sea+lap*.8+2.5*sin(T*.62)-p.y)*1.1);
  float dr=max(0.,d0),w=den*fo*q*.74,wr=(.42*exp(-dr/13.)+.17*exp(-dr/60.)+.035)*rest*smoothstep(-5.,3.,d0)*q*.74,L=lace(f,cl);
  #define F(v,k) ((1.-smoothstep((k)*.55,(k)+.028,v))*smoothstep(.055,.135,k))
  float foam=max(F(L,w),F(lace(h2,cl),wr)),fs=max(F(lace(f-vec2(1.4,2.9),cl),w),F(lace(h2-vec2(1.4,2.9),cl),wr));
  float rimw=3.4+4.6*n2.b+3.*fo,rim=smoothstep(rimw,rimw*.35,d+grain*3.);foam=max(foam,rim*max((1.-.62*fall)*fo,rest*.92));
  foam*=film*(1.-.75*smoothstep(sea*.55,0.,p.y));fs*=film;
  c*=1.-.22*clamp(fs-foam,0.,1.);
  float bub=smoothstep(.10,.34,lace(f*1.9+3.,cl*.5));c=mix(c,mix(vec3(.965,.925,.890),vec3(.660,.705,.740),(bub*.55+.45*n2.a)*smoothstep(0.,26.,d))*(1.-.04*gr.b),foam*.93);
 }
 c=mix(c,vec3(.0549,.1098,.1333),smoothstep(sea*.95,0.,p.y));                                     // the open sea, up where the page above left it
 c=mix(c,vec3(1.),smoothstep(0.,1.,smoothstep(R.y-min(150.,R.y*.16),R.y-2.,p.y+14.*(n2.g-.5)*smoothstep(R.y,R.y-60.,p.y))));  // and the white of the page below
 gl_FragColor=vec4(c,1.);
}`;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(o));return o};
  const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error('link');g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'a');g.vertexAttribPointer(g.getAttribLocation(pr,'a'),2,g.FLOAT,false,0,0);
  const U=n=>g.getUniformLocation(pr,n),un={};for(const n of['R','px','T','P','tau','sea','tot','hw','lap','dmp','box','wv','wk'])un[n]=U(n);
  const tex=(i,n,w,h,data,lin,rep)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);const f=lin?g.LINEAR:g.NEAREST,r=rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,r);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,r);
   w?g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,data):g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,data);g.uniform1i(U(n),i);return t};
  tex(3,'noi',256,256,Tide.noise(),true,true);
  let old=[],S=null;const api={coarse:1,get s(){return S}};
  const layout=()=>{
   const W=cv.clientWidth,H=cv.clientHeight,o=cv.getBoundingClientRect(),cs=getComputedStyle(words),size=parseFloat(cs.fontSize),dpr=Math.min(devicePixelRatio||1,W>900?1.7:2.4);
   const s=Math.min(dpr,Math.sqrt(2.7e6/(W*H)))*api.coarse;cv.width=Math.round(W*s);cv.height=Math.round(H*s);
   // every line: where it stands on the page
   const lines=[],r=document.createRange(),tw=document.createTreeWalker(words,NodeFilter.SHOW_TEXT);let node;
   while(node=tw.nextNode()){const re=/\S+/g;let m;while(m=re.exec(node.data)){r.setStart(node,m.index);r.setEnd(node,m.index+m[0].length);const b=r.getBoundingClientRect();if(!b.width)continue;
     const y=b.top-o.top+b.height*.5,p=node.parentNode.closest('p');let l=lines[lines.length-1];if(!l||l.p!==p||Math.abs(l.y-y)>size*.5)lines.push(l={p,y,x0:1e9,x1:-1e9,w:[]});l.w.push(m[0]);l.x0=Math.min(l.x0,b.left-o.left);l.x1=Math.max(l.x1,b.right-o.left)}}
   if(!lines.length)return null;
   const pitch=parseFloat(cs.lineHeight),WG=82,room=W-(W>820?200:42),gapW=w=>w.reduce((a,b)=>a+Hand.width(b),0)+(w.length-1)*WG,widest=Math.max(...lines.map(l=>gapW(l.w))),xh=Math.min(pitch*.47,room/widest*100),hw=xh*.136,u=xh/100,wide=Math.min(1.14,room/(widest*u));
   const pad=xh*1.2,x0=Math.floor(Math.min(...lines.map(l=>(l.x0+l.x1)/2-gapW(l.w)*u*wide/2))-pad),x1=Math.ceil(Math.max(...lines.map(l=>(l.x0+l.x1)/2+gapW(l.w)*u*wide/2))+pad*1.3),y0=Math.floor(lines[0].y-xh*1.7-pad),y1=Math.ceil(lines[lines.length-1].y+xh*1.3+pad),bw=x1-x0,bh=y1-y0;
   const k=Math.min(Math.max(s,2),3000/bw,3000/bh),tw2=Math.round(bw*k),th=Math.round(bh*k),segs=[];
   // the stick's path: every letter a little different, no line quite straight
   let t=0,sd=77,last=null;const R=()=>(sd=(sd*16807)%2147483647)/2147483647-.5;
   for(const l of lines){if(last&&l.p!==last.p)t+=.8;last=l;const slot=1/Tide.cps,tilt=R()*.012,bow=R()*.05,mid=(l.x0+l.x1)/2;let X=-gapW(l.w)/2;
    for(const w of l.w){const lift=R()*5;X-=Hand.shape(w[0]).l;
     for(let i=0;i<w.length;i++){const sh=Hand.shape(w[i]),ang=R()*.075,sx=1+R()*.10,sy=1+R()*.09,dy=lift+R()*5,ph=R()*20,wd=1+R()*.14,ox=X;
      const at=q=>{const a=q[0]*sx+2.6*Math.sin(q[1]*.045+ph),b=q[1]*sy+2.2*Math.sin(q[0]*.05+ph*1.7),v=ox+a+b*.13+b*ang,n=b-a*ang*.6+dy;return[mid+v*u*wide,l.y+xh*.42-n*u+(v*u)*tilt+bow*xh*Math.cos(v*.004)]};
      const S2=sh.S.map(q=>q.map(at));let len=0,pv=null;for(const q of S2){if(pv)len+=Math.hypot(q[0][0]-pv[0],q[0][1]-pv[1])*.5;for(let j=1;j<q.length;j++)len+=Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1]);pv=q[q.length-1]}
      const v=1.9*slot/Math.max(len,.1);let d=0;pv=null;for(const q of S2){if(pv)d+=Math.hypot(q[0][0]-pv[0],q[0][1]-pv[1])*.5;let run=0;for(let j=1;j<q.length;j++){const g=Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1]);segs.push([q[j-1][0],q[j-1][1],q[j][0],q[j][1],t+d*v,t+(d+g)*v,hw*wd*(1+.16*Math.exp(-run/xh*5))]);d+=g;run+=g}pv=q[q.length-1]}
      t+=slot;X+=i<w.length-1?Hand.gap(w[i],w[i+1]):sh.r}
     X+=WG;const e=w[w.length-1];t+=slot+(/[.?!]/.test(e)?.42:/[,;:]/.test(e)?.16:0)}}
   const tot=t+.2,n=tw2*th,DD=new Float32Array(n).fill(9),NX=new Float32Array(n),NY=new Float32Array(n),TG=new Float32Array(n).fill(1e9),TR=new Float32Array(n).fill(1e9);
   for(const[a,b,c,d,ta,tb,hh]of segs){const ax=(a-x0)*k,ay=(b-y0)*k,ex=(c-a)*k,ey=(d-b)*k,ll=ex*ex+ey*ey||1e-6,H=hh*k,rr=H*2.8,xa=Math.max(0,Math.floor(Math.min(ax,ax+ex)-rr)),xb=Math.min(tw2-1,Math.ceil(Math.max(ax,ax+ex)+rr)),ya=Math.max(0,Math.floor(Math.min(ay,ay+ey)-rr)),yb=Math.min(th-1,Math.ceil(Math.max(ay,ay+ey)+rr));
    for(let Y=ya;Y<=yb;Y++)for(let X=xa,i=Y*tw2+xa;X<=xb;X++,i++){const px=X+.5-ax,py=Y+.5-ay;let q=(px*ex+py*ey)/ll;q=q<0?0:q>1?1:q;const vx=px-q*ex,vy=py-q*ey,dd=vx*vx+vy*vy;if(dd>rr*rr)continue;const D=Math.sqrt(dd),e=D/H,tm=ta+q*(tb-ta);if(e<DD[i]){DD[i]=e;NX[i]=vx/(D+1e-4);NY[i]=vy/(D+1e-4)}if(e<1.1){if(tm<TG[i])TG[i]=tm}else if(tm<TR[i])TR[i]=tm}}
   const px=new Uint8Array(n*4),od=new Uint8Array(n*4);for(let i=0;i<n;i++){const j=i*4,v=TG[i]<1e8?TG[i]:TR[i],q=v<1e8?Math.max(0,Math.min(65000,Math.round(v/tot*65000))):65535,s=Math.min(1,DD[i]*1.6);px[j]=Math.min(255,DD[i]/2.8*255);px[j+1]=127.5+NX[i]*s*127;px[j+2]=127.5+NY[i]*s*127;px[j+3]=255;od[j]=q>>8;od[j+1]=q&255}
   old.forEach(q=>g.deleteTexture(q));g.pixelStorei(g.UNPACK_ALIGNMENT,1);old=[tex(1,'txt',tw2,th,px,true,false),tex(2,'ord',tw2,th,od,false,false)];
   const top=lines[0].y-xh*1.25,bot=lines[lines.length-1].y+xh*.95,l2=bot-top,sea=Math.max(44,Math.min(92,top*.66)),far=Math.min(H+60,(bot+22-.055*sea)/.945),none=0;
   const w2=[3.1,1.6,2.0,top+l2*.15],reach=w2[0]+w2[1]*(1-Math.sqrt(1-Math.min(1,(top+xh*.6-sea)/(w2[3]-sea))));
   S={W,H,s,sea,tot,write:t,box:[x0,y0,bw,bh],hw,xh,top,bot,
    // the tide turns before the writing ends: its second wave spreads over the first line as the last word is written, and the great one follows
    turn:Math.max(1,t-reach-.15),waves:[[0,1.3,1.8,top-xh*.2],w2,[6.6,2.8,4.6,far],[13.9,2.6,4.7,far-6]],kill:[0,.30,.82,1.25],brink:6.5,end:21.3};
   // small waves while it is being written, each a little nearer
   S.lap=P=>{const per=6.1,K=Math.max(1,Math.floor((S.turn-1)/per)),i=Math.floor((P-1)/per);if(P<1||i>=K)return 0;const a=P-1-i*per,q=a<1.3?1-(1-a/1.3)**2:a<3.7?1-((a-1.3)/2.4)**2:0,room=top-sea-xh*.35;return q*room*(.22+.70*((i+1)/K)**1.3)};
   return S};
  const draw=(T,P,tau,rub=true,lap=0,dmp=0)=>{if(!S||g.isContextLost())return;g.viewport(0,0,cv.width,cv.height);g.uniform2f(un.R,S.W,S.H);g.uniform1f(un.px,S.s);g.uniform1f(un.T,T);g.uniform1f(un.P,P/S.tot);g.uniform1f(un.tau,tau);g.uniform1f(un.sea,S.sea);g.uniform1f(un.tot,S.tot);g.uniform1f(un.hw,S.hw);g.uniform1f(un.lap,lap);g.uniform1f(un.dmp,dmp);g.uniform4fv(un.box,S.box);g.uniform4fv(un.wv,S.waves.flat());g.uniform1fv(un.wk,rub?S.kill:[0,0,0,0]);g.drawArrays(g.TRIANGLES,0,3)};
  Object.assign(api,{layout,draw,cv,g});return api;
 },
 // one tile of chance: foam cells, slow swells, grain, more swells
 noise(){let sd=20261222;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},Z=256,o=new Uint8Array(Z*Z*4),C=8,pt=[];for(let i=0;i<C*C;i++)pt.push([R(),R()]);
  const val=c=>{const G=[];for(let i=0;i<c*c;i++)G.push(R());return(x,y)=>{const u=x*c/Z,v=y*c/Z,i=Math.floor(u),j=Math.floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(I,J)=>G[(J%c)*c+I%c];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}};
  const f=[4,8,16,32].map(val),h=[3,7,14,28].map(val);
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const u=x*C/Z,v=y*C/Z,ci=Math.floor(u),cj=Math.floor(v);let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=pt[((cj+j+C)%C)*C+(ci+i+C)%C],dx=ci+i+q[0]-u,dy=cj+j+q[1]-v,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
   const k=(y*Z+x)*4,mix=F=>(F[0](x,y)*8+F[1](x,y)*4+F[2](x,y)*2+F[3](x,y))/15,st=v=>Math.max(0,Math.min(255,(v-.5)*1.75*255+127.5));o[k]=Math.min(255,(d2-d1)*255);o[k+1]=st(mix(f));o[k+2]=(R()+R())*127.5;o[k+3]=st(mix(h))}
  return o}
};
