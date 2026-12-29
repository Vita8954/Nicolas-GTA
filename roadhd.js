/* 路上的車精緻版：雕塑車身、透明車窗、內裝、頭尾燈；遠的用同一台車簡化 */
const RSPEC={sedan:{d:[.90,-.17,-1.06],belt:.965,sill:.24,W:.905,wr:.335,F:1.42,R:-1.42,hood:.74,ws:1.20,L:2.38,top:1.47},suv:{d:[.86,-.17,-1.25],belt:1.10,sill:.36,W:.955,wr:.375,F:1.44,R:-1.44,hood:.78,ws:1.20,L:2.36,top:1.77},truck:{d:[2.10,.92,.92],belt:1.16,sill:.40,W:.975,wr:.38,F:1.80,R:-1.58,hood:.70,ws:2.40,L:2.70,top:2.13},swat:{d:[1.12,.16,-.70],belt:1.40,sill:.46,W:1.02,wr:.43,F:1.72,R:-1.62,hood:.80,ws:1.40,L:2.72,top:2.33}};
/* 車窗、車燈、水箱罩的邊界在著色器裡逐像素計算，邊緣永遠是乾淨的 */
const R_DEF=`uniform float uW,uB,uS,uD1,uD2,uD3,uH,uZ,uL,uR,uV,uGw,uTum,uBG,uYO,uK,uLo,uFz,uWr;uniform vec4 uGr,uLw;uniform vec2 uFg;
#ifdef USE_INSTANCING
varying vec2 vLm;
#define uHead vLm.x
#define uTail vLm.y
#else
#define uHead .35
#define uTail .1
#endif
uniform vec2 uG[64];uniform vec2 uSw[3];uniform int uNs;uniform vec2 uGz;uniform vec4 uWs;varying vec3 vCo;
float S_(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float su_(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}float si_(float a,float b,float k){return -su_(-a,-b,k);}
float rb(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 gh(float z){float u=clamp((z-uGz.x)/(uGz.y-uGz.x),0.,1.)*63.;int i=int(min(u,62.));return mix(uG[i],uG[i+1],u-float(i));}
float canT(vec3 p,vec2 g){float u=p.x/uGw;return (p.y-g.x+.035*u*u)/sqrt(1.+g.y*g.y*.95);}
float sideW(vec3 p){return abs(p.x)-(uGw-uTum*max(0.,p.y-uB)-.05*S_(-1.2,-2.2,p.z)*(uBG>.5?.6:1.6)-.04*S_(.5,1.2,p.z));}
vec3 winF(vec3 p){float tn=9.;vec2 g=gh(p.z);float t=canT(p,g),w=sideW(p),x=abs(p.x),tp=w-t,hw=uGw-uTum*max(0.,p.y-uB);
 float fr=max(rb(vec2(x,p.z-(uWs.x+uWs.y)*.5),vec2(hw-.085,(uWs.x-uWs.y)*.5),.05),(tp+.03)*.7),rr=max(rb(vec2(x,p.z-(uWs.z+uWs.w)*.5),vec2(hw-.115,(uWs.z-uWs.w)*.5),.05),(tp+.03)*.7);
 if(uK>1.5)rr=9.;float sd=9.,al=0.,rf=(p.y-g.x+.075)*.85,lo=uB+.036-p.y;
 for(int i=0;i<4;i++){if(i<3&&i>=uNs)continue;vec2 q=i<3?uSw[i]:vec2(uSw[0].x,uSw[uNs-1].y);bool f=i==0||i==3,b=(i==uNs-1||i==3)&&uBG<.5;float e=max(max(p.z-q.x,q.y-p.z),lo);e=si_(e,rf,.03);if(f)e=si_(e,(p.z-(q.x-.02-(p.y-uB)*(uK>2.5?1.:uK>1.5?.86:1.62)))*.55,.02);if(b)e=si_(e,(q.y+.02+(p.y-uB)*.75-p.z)*.75,.02);if(i==3)al=e;else if(uK>2.5&&i>0)tn=min(tn,e);else sd=min(sd,e);}
 float sg=(t-w+.012)*.7;return vec3(min(min(fr,rr),max(sd,sg)),max(al,sg),max(tn,sg));}
vec2 r14(vec2 p){return vec2(.99022*p.x+.13954*p.y,-.13954*p.x+.99022*p.y);}
float hlD(vec3 p,out vec2 o){float yc=uBG>.5?.835+uYO:.690;o=r14(vec2(abs(p.x)-.665,p.y-yc));float hy=uK>2.5?.082:uBG>.5?.064:.053-.014*(1.-S_(-.2,.05,o.x));return max(rb(o,vec2(.205,hy),.026),(uL-.46+(p.y-yc)*.9-p.z)*.8);}
float tlD(vec3 p,out vec2 o,out vec2 h){float x=abs(p.x);if(uBG<.5){o=vec2(x-.70,p.y-.800-(x-.70)*.05);h=vec2(.235,.056);}else if(uK>1.5&&uK<2.5){o=vec2(x-uW+.155,p.y-.62);h=vec2(.115,.062);}else{o=vec2(x-uW+.135-(p.y-.95-uYO*.7)*.10,p.y-.895-uYO*.80);h=vec2(.105,.105);}return max(rb(vec2(uBG>.5?min(o.x,h.x-.034):o.x,o.y),h,.030),(p.z-(-uL+.34-o.y*.25))*.8);}
`;
const R_PAINT=`diffuseColor.rgb*=.8;float dk=vK.r*.08,inn=uLo>.5?0.:smoothstep(.0055,.0075,dk),sd=step(uW*.80,ax),ln=0.,ds=(p.y-uB)*.06;
ln=max(ln,sd*bnd(p.z-uD1-ds*2.,.0030)*ins(uS+.07,uB+.02,p.y));ln=max(ln,sd*bnd(p.z-uD2,.0030)*ins(uS+.07,uB+.03,p.y));ln=max(ln,sd*bnd(p.z-uD3+max(0.,p.y-uB)*.75,.0030)*ins(uS+.30,uB+.02,p.y));ln=max(ln,sd*bnd(p.y-uS-.07,.0030)*ins(uD3+.12,uD1,p.z));
ln=max(ln,bnd(ax-uH+(p.z-uZ)*.06,.0030)*ins(uZ-.02,uL-.20,p.z)*step(.62,p.y));ln=max(ln,bnd(p.z-uL+.20+ax*ax*.16,.0030)*step(ax,uH-.05)*step(.60,p.y));
if(p.z<-uL+.45&&vN0.z<-.25){if(uK>.5&&uK<1.5){ln=max(ln,bnd(rb(vec2(ax,p.y-(uS+.24+uB+.60)*.5),vec2(.80-max(0.,p.y-uB)*.22,(uB+.60-uS-.24)*.5),.06),.0032));}
else if(uK>2.5){float y0=uS+.24,y1=uB+.86;ln=max(ln,bnd(rb(vec2(ax,p.y-(y0+y1)*.5),vec2(.885,(y1-y0)*.5),.07),.0034));ln=max(ln,bnd(ax,.0034)*ins(y0,y1,p.y));}
else ln=max(ln,bnd(p.y-uS-.36,.0030)*step(ax,.95));}
vec2 fc=vec2(p.z-uR-.02,p.y-uB+.10);if(uBG<.5||uK<1.5)ln=max(ln,step(.5,p.x)*bnd(rb(fc,vec2(.062),.018),.0022)*step(.3,vN0.x));
float fd=clamp(1.-length(fwidth(p))*220.,0.,1.);flk=.38*fd*(1.-inn);
if(uV>.5&&uV<1.5){float nv=max(step(p.z,-1.12),step(.96,p.z));float yb=uS+.22;nv=max(nv,1.-ins(yb,9.,p.y));diffuseColor.rgb=mix(vec3(.80,.81,.83),vec3(.012,.035,.16),nv);float st=sd*ins(-1.0,1.0,p.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.60,.04),st*ins(yb,yb+.032,p.y));}
if(uV>1.5){float st=sd*ins(-.99,.99,p.z),ck=st*ins(uB-.27,uB-.18,p.y);vec2 g=floor(vec2(p.z,p.y-uB+.27)/.045);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),ck*step(.5,mod(g.x+g.y,2.)));}
vec3 V=normalize(vViewPosition);float fr=1.-abs(dot(normalize(vNormal),V));diffuseColor.rgb*=1.-.35*pow(fr,2.5);
float bl=max(inn,ln*.9);if(uK>2.5){float bp=1.-smoothstep(.815,.819,p.y+.0*ax);bl=max(bl,bp*.75);}
/* 遠看版的輪拱：逐像素畫正圓，黑色飾邊貼齊 */
if(uLo>.5&&ax>uW-.34){float r=min(length(vec2(p.z-uFz,p.y-uWr)),length(vec2(p.z-uR,p.y-uWr)))-uWr-.05;if(r<0.)discard;float f=fwidth(r)+1e-5;bl=max(bl,step(.3,vN0.x*sign(p.x))*(1.-smoothstep(-f,f,r-(uBG>.5?.05:.012))));}
/* 車窗 */
float al=1.,gw=0.;if(p.y>uB-.05){vec3 w=winF(p);if(uK>2.5){float ft=fwidth(w.z)+1e-5;bl=max(bl,1.-smoothstep(.010-ft,.010+ft,w.z));gw=1.-smoothstep(-ft,ft,w.z);}float f=fwidth(w.x)+1e-5;if(uLo>.5){float g=1.-smoothstep(-f,f,w.x);bl=max(bl,1.-smoothstep(.010-f,.010+f,w.x));float b=(1.-smoothstep(-f,f,w.y));bl=max(bl,b);gw=max(gw,g);}else{al=smoothstep(-f*.7,f*.7,w.x);float gk=1.-smoothstep(.011-f,.011+f,w.x);float b=1.-smoothstep(-fwidth(w.y),fwidth(w.y),w.y);bl=max(bl,max(gk,b));}}
if(uK>2.5&&p.z<-2.3&&vN0.z<-.4){float e=max(rb(vec2(ax-.44,p.y-uB-.44),vec2(.335,.26),.05),-9.),f=fwidth(e)+1e-5;bl=max(bl,1.-smoothstep(.012-f,.012+f,e));gw=max(gw,1.-smoothstep(-f,f,e));}
if(al<.02)discard;diffuseColor.a=al;
/* 前後開口的黑邊；遠看版直接畫上去 */
float FR=step(1.6,p.z)*step(.35,vN0.z),op=9.;if(FR>.5){vec2 g0=uBG>.5?uGr.xy:vec2(.42-.12*clamp((.60-p.y)/.2,0.,1.),.105);float gd=rb(vec2(ax,p.y-uGr.z),g0,.04);op=min(op,gd);op=min(op,rb(vec2(ax,p.y-uLw.z),uLw.xy,.03));op=min(op,rb(vec2(ax,p.y)-uFg,vec2(.075,.055),.03));float fo=fwidth(op)+1e-5;float edge=uLo>.5?0.:.007;bl=max(bl,1.-smoothstep(edge-fo,edge+fo,op));
 if(uLo>.5){float cr=bnd(gd+.006,.007);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6),cr);bl=max(bl*(1.-cr),0.);}}
if(uLo>.5){if(p.z<-1.6&&vN0.z<-.35)bl=max(bl,ins(-9.,0.,rb(vec2(ax,p.y-uS-.055),vec2(.60,.060),.03)));bl=max(bl,sd*ins(uS-.04,uS+.05,p.y)*ins(-.98,.98,p.z));}
/* 車燈：外罩底下有深度的燈組 */
vec3 rd=normalize(p-vCo);if(p.x<0.)rd.x=-rd.x;float lamp=0.,rgh=.6;vec3 lc=vec3(0.),le=vec3(0.);
if(p.z>1.4&&uHead>-1.){vec2 o;float d=hlD(p,o),f=fwidth(d)+1e-5;if(d<.02){lamp=1.-smoothstep(-f,f,d);bl=max(bl,(1.-smoothstep(.0045-f,.0045+f,d)));vec2 q=o+r14(rd.xy)*(.040/max(.35,-rd.z));
 lc=mix(vec3(.05,.055,.065),vec3(.20,.21,.23),S_(-.05,.06,q.y))*(.8+.2*sin(q.x*420.));float e=0.;for(int i=0;i<2;i++){vec2 c=q-vec2(i==0?-.070:.048,.004);float r=length(c)/(i==0?.037:.033);float fw=fwidth(r)+1e-4;lc=mix(lc,vec3(.62,.64,.68),1.-smoothstep(1.-fw,1.+fw,r));lc=mix(lc,vec3(.02),1.-smoothstep(.86-fw,.86+fw,r));vec3 L=mix(vec3(.95,.97,1.),vec3(.16,.24,.38),smoothstep(.0,.72,length(c/.035+vec2(.22,-.25))));lc=mix(lc,L,1.-smoothstep(.70-fw,.70+fw,r));e+=(1.-smoothstep(.0,.72,r))*.9;}
 float am=S_(.128,.134,q.x);lc=mix(lc,vec3(.80,.30,.03)*(.7+.3*sin(q.y*900.)),am);float dl=ins(-.0165,-.0075,d)*(1.-S_(.00,.012,o.y-.0)*(1.-S_(-.135,-.150,o.x)));lc=mix(lc,vec3(.98),dl);e=e+dl*1.5;le=vec3(.93,.96,1.)*e*(.55+uHead);}}
if(p.z<-1.4){vec2 o,h;float d=tlD(p,o,h),f=fwidth(d)+1e-5;if(d<.02){lamp=1.-smoothstep(-f,f,d);bl=max(bl,1.-smoothstep(.0045-f,.0045+f,d));vec2 q=o+rd.xy*(.030/max(.35,rd.z));bool vt=h.y>h.x;float a=vt?o.y/h.y:-o.x/h.x;
 float rv=vt?1.-S_(-.62,-.60,a):S_(.60,.62,a),am=vt?ins(-.58,-.30,a):ins(.34,.58,a);float cell=.72+.28*sin((vt?q.y:q.x)*620.)*sin((vt?q.x:q.y)*620.);lc=vec3(.42,.006,.010)*cell;lc=mix(lc,vec3(.75,.24,.02)*cell,am);lc=mix(lc,vec3(.72,.73,.75)*cell,rv);
 float g=ins(-.022,-.013,d)*(1.-max(rv,am)),g2=ins(-.0035,.0035,vt?o.x:o.y)*(1.-max(rv,am))*step(d,-.03);g=max(g,g2);lc=mix(lc,vec3(.95,.05,.04),g);le=vec3(1.,.03,.02)*((g*1.5+.10*(1.-max(rv,am)))*(.7+uTail*2.));}}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008),bl);if(uK>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085),ln*(p.z<-2.2?1.:.55)*(1.-lamp));if(uK>2.5&&p.z<-2.6&&vN0.z<-.5){float hd=1.-smoothstep(.0,.004,rb(vec2(ax-.055,p.y-1.22),vec2(.016,.075),.012));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45),hd);bl*=1.-hd;}diffuseColor.rgb=mix(diffuseColor.rgb,lc,lamp);bl*=1.-lamp;totalEmissiveRadiance+=le*lamp;metalnessFactor=mix(metalnessFactor,0.,max(bl,lamp));roughnessFactor=mix(roughnessFactor,.32,bl);roughnessFactor=mix(roughnessFactor,.07,gw);roughnessFactor=mix(roughnessFactor,.10,max(lamp,inn>.5?0.:0.));if(inn>.5)roughnessFactor=.8;flk*=(1.-lamp)*(1.-bl);hb-=ln*.0032*(1.-lamp);cc=uLo>.5?1.-.8*gw:1.-inn;`;
function roadPaint(k,liv,lo){const s=RSPEC[k],S=ROAD[k].spec,U=v=>({value:v}),g=[];for(let i=0;i<64;i++)g.push(new T.Vector2(S.gh[i*2],S.gh[i*2+1]));const sw=S.sw.map(a=>new T.Vector2(...a));while(sw.length<3)sw.push(sw[sw.length-1]);
 const un={uW:U(s.W),uB:U(s.belt),uS:U(s.sill),uD1:U(s.d[0]),uD2:U(s.d[1]),uD3:U(s.d[2]),uH:U(s.hood),uZ:U(s.ws),uL:U(s.L),uR:U(s.R),uV:U(liv),uGw:U(S.gw),uTum:U(S.tum),uBG:U(S.BG),uYO:U(S.YO),uK:U({sedan:0,suv:1,truck:2,swat:3}[k]),uLo:U(lo?1:0),uFz:U(s.F),uWr:U(s.wr),uGr:U(new T.Vector4(k==='swat'?.44:.46,k==='swat'?.185:.135,k==='swat'?1:S.BG?.735+S.YO:.555,0)),uLw:U(k==='swat'?new T.Vector4(.64,.085,.675,0):new T.Vector4(.60,.052,s.sill+.075,0)),uFg:U(k==='swat'?new T.Vector2(.815,.675):new T.Vector2(.735,s.sill+.115)),uG:U(g),uSw:U(sw),uNs:U(S.sw.length),uGz:U(new T.Vector2(...S.gz)),uWs:U(new T.Vector4(...S.ws))};
 return c=>{const m=cmat('rbody',{color:c,metalness:liv?.1:.50,roughness:.32,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.15,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor},R_PAINT,un,R_DEF);m.userData.u=un;return m}}
const RM={};
function roadMats(k,liv){const s=RSPEC[k],id=k+liv;if(RM[id])return RM[id];const U=(v)=>({value:v});return RM[id]={paint:roadPaint(k,liv,0),paintLo:roadPaint(k,liv,1), glass:flat({color:'#0b1216',roughness:.03,transparent:true,opacity:.66,envMapIntensity:1.8,clearcoat:1,depthWrite:false}), trim:cmat('rt',{color:'#fff',envMapIntensity:1.0},`diffuseColor.rgb=pow(vK.rgb,vec3(2.2));float ch=step(.68,vK.r)*step(abs(vK.r-vK.b),.06);metalnessFactor=ch*.95;roughnessFactor=mix(.62,.18,ch);if(vK.r<.68&&vK.r>.12&&vK.b<.3){hb+=hn(p*420.)*.0004;roughnessFactor=.85;}ao=vK.a;`),
}}

// 路車輪圈：十幅
function roadRim(wr){const g=[];const L=(pts,s=48)=>{const q=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),s);q.rotateZ(-Math.PI/2);return q},R=.232;g.push([L([[R+.004,-.10],[R-.012,-.09],[R-.018,.02],[R-.008,.085],[R+.004,.098],[R+.012,.092]]),'#c9ccd1']);for(let i=0;i<10;i++){const s=new T.Shape(),a=.016,b=.011;s.moveTo(-a,.045);s.lineTo(a,.045);s.lineTo(b,R-.008);s.lineTo(-b,R-.008);const e=new T.ExtrudeGeometry(s,{depth:.020,bevelEnabled:true,bevelSize:.0035,bevelThickness:.004,bevelSegments:2,steps:1});e.rotateY(Math.PI/2);e.translate(.052,0,0);g.push([e,'#d4d7db',new T.Matrix4().makeRotationX(i*Math.PI/5)])}g.push([L([[.0,.080],[.030,.079],[.050,.070],[.058,.050],[.058,.0]],24),'#b6b9be'],[L([[0,.084],[.024,.083],[.026,.078]],20),'#1a1b1e'],[L([[.02,.0],[.170,.0],[.170,-.016],[.02,-.016]],36),'#6d6f74'],[L([[0,-.05],[R-.012,-.05]],24),'#0b0b0d']);for(let i=0;i<5;i++){const c=new T.CylinderGeometry(.006,.006,.012,6);c.rotateZ(Math.PI/2);const a=i*Math.PI*.4+.3;g.push([c,'#3a3c40',M4(.072,Math.cos(a)*.040,Math.sin(a)*.040)])}return merge(g)}
function roadTyre(){const L=pts=>{const q=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),56);q.rotateZ(-Math.PI/2);return q},r=.335,h=.108,P=[[.236,-h*.9],[.262,-h*1.05],[.300,-h*1.08],[.322,-h*.98],[.331,-h*.82]];for(const x of[-.055,0,.055])P.push([.335,x-.010],[.327,x-.008],[.327,x+.008],[.335,x+.010]);P.push([.331,h*.82],[.322,h*.98],[.300,h*1.08],[.262,h*1.05],[.236,h*.9]);return L(P)}
