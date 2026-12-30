{
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const mem={get:SAVE.get,set:SAVE.set};
const COLORS=[['熔岩紅','#c90c14'],['落日橙','#f0500a'],['香檳金','#c9a36a'],['冰川藍','#1f74c9'],['深海綠','#0b5145'],['珍珠白','#e9e7e2'],['午夜黑','#0c0d12']];
let muted=mem.get('city-mute')==='1';

/* ---------- 音效 ---------- */
let A=null;
function wake(){try{if(!A){const c=new (window.AudioContext||webkitAudioContext)(),out=c.createGain();out.gain.value=0;out.connect(c.destination);
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=2;const sh=c.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*3);sh.curve=cv;const eg=c.createGain();eg.gain.value=.16;sh.connect(lp).connect(eg).connect(out);
 const os=[['sawtooth',1,.34],['sawtooth',1.006,.3],['square',.5,.26],['triangle',2,.14]].map(([t,m,g])=>{const o=c.createOscillator(),k=c.createGain();o.type=t;k.gain.value=g;o.connect(k).connect(sh);o.start();return[o,m]});
 const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const nz=(f,q,ty='bandpass')=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;fl.type=ty;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(out);s.start();return[g,fl]};
 A={c,out,lp,os,eg,wind:nz(500,.5),sq:nz(1500,7),nos:nz(2600,.8),b}}A.c.resume()}catch{A=null}}
function blip(f,f2,len,v,type='sine',at=0){if(!A||muted)return;const c=A.c,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(c.destination);o.start(t);o.stop(t+len)}

function hiss(f,len,v,q=.7){if(!A||muted)return;const c=A.c,t=c.currentTime,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=A.b;fl.type='bandpass';fl.frequency.setValueAtTime(f*1.6,t);fl.frequency.exponentialRampToValueAtTime(f*.5,t+len);fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(fl).connect(g).connect(c.destination);s.start(t,Math.random(),len+.02)}
function fail(){$('msg').textContent='3D 畫面沒有載入成功。請檢查網路後重新整理，或換一個瀏覽器再試。';$('go').disabled=false;$('go').textContent='重新整理';$('go').onclick=()=>location.reload()}
function boot(saved){
if(!window.THREE||!window.WebGLRenderingContext)return fail();
let ren;try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch{return fail()}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.25,4300);let dpr=Math.min(devicePixelRatio||1,2);ren.setPixelRatio(dpr);
ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;

/* ---------- 天空與一天的光線 ---------- */
// [時, 天頂, 中段, 地平線, 陽光色, 陽光強度, 環境光, 夜晚程度]
const KEY=[[0,'#050a1c','#0f1836','#2a2f52','#8fa8e8',.55,.95,1],[5,'#0b1535','#2a3260','#6b5578','#8fa8e8',.55,.95,1],[6.3,'#3f6aa6','#e0a08a','#ffd2a0','#ffb27a',1.4,.7,.25],[9,'#2f7fcf','#8ec4ea','#dcecf2','#fff1da',2.6,1.0,0],[15,'#2f7fcf','#8ec4ea','#e4ebe6','#fff0d6',2.6,1.0,0],[17.3,'#35548f','#e8956c','#ffc78a','#ffa257',2.5,.8,.12],[18.3,'#2b2f63','#c85f62','#ff9d62','#ff8447',1.5,.58,.6],[19.3,'#101638','#4a3566','#a85a6a','#9a9de0',.55,.9,1],[24,'#050a1c','#0f1836','#2a2f52','#8fa8e8',.55,.95,1]].map(k=>k.map((v,i)=>typeof v==='string'?new T.Color(v):v));
const sky={top:new T.Color(),mid:new T.Color(),hor:new T.Color(),sun:new T.Color(),si:1,hi:1,night:0};
function sample(h){let i=0;while(h>=KEY[i+1][0]&&i<KEY.length-2)i++;const a=KEY[i],b=KEY[i+1],t=(h-a[0])/(b[0]-a[0]);['top','mid','hor','sun'].forEach((k,j)=>sky[k].copy(a[j+1]).lerp(b[j+1],t));sky.si=mix(a[5],b[5],t);sky.hi=mix(a[6],b[6],t);sky.night=mix(a[7],b[7],t)}
const U={top:{value:sky.top},mid:{value:sky.mid},hor:{value:sky.hor},sunC:{value:sky.sun},sunD:{value:new T.Vector3(0,1,0)},night:{value:0},t:{value:0},space:{value:0}};
const skyM=new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sunC,sunD;uniform float night,t,space;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*N(p);p=p*2.03+7.;a*=.5;}return v;}
void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.14,.75,y));
float s=max(dot(n,sunD),0.);c+=sunC*(pow(s,7.)*.28+pow(s,60.)*.45)*(1.-night*.85);
vec2 q=n.xz/(y+.16);float cl=smoothstep(.5,.82,F(q*vec2(.9,1.7)+t*.004))*smoothstep(.02,.16,y);vec3 cc=mix(mix(mid,vec3(1.),.45),sunC,.35+.4*pow(s,3.))*(1.-night*.82);c=mix(c,cc,cl*.72);
c+=sunC*smoothstep(.9991,.9995,s)*mix(5.,1.2,night);
vec3 g=floor(n*190.);float st=step(.9975,H(g.xy+g.z*17.));c+=st*night*smoothstep(.05,.3,y)*(1.-cl)*.8;
if(space>0.){vec3 s2=floor(n*230.);float h2=H(s2.xy+s2.z*31.);float bd=exp(-pow(dot(n,normalize(vec3(.3,.8,.5)))*3.2,2.));vec3 sc=vec3(.003,.004,.011)+bd*vec3(.05,.035,.075)*F(n.xz*4.+n.y*3.)+step(.9965-bd*.004,h2)*mix(vec3(.7,.85,1.),vec3(1.,.85,.65),fract(h2*917.))*(.5+.9*fract(h2*331.));c=mix(c,sc,space);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
const dome=new T.Mesh(new T.SphereGeometry(2000,40,24),skyM);dome.renderOrder=-1;dome.frustumCulled=false;scene.add(dome);
scene.fog=new T.Fog('#ffffff',120,900);
const hemi=new T.HemisphereLight('#ffffff','#8a7468',1),sun=new T.DirectionalLight('#ffffff',2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:10,far:420});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(hemi,sun,sun.target);

const city=buildCity(scene),places=buildPlaces(scene,city),town=buildTown(scene,city);buildMall(scene,city);buildUnder(scene,city);buildBank(scene,[]);buildLabOut(scene,[]);const shopDoors=setupDoors(scene,city);
/* ---------- 車漆反射用的環境，一天分成十二張 ---------- */
const pm=new T.PMREMGenerator(ren),envS=new T.Scene();{const d=new T.Mesh(new T.SphereGeometry(50,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,vertexShader:skyM.vertexShader,fragmentShader:skyM.fragmentShader.replace('#include <tonemapping_fragment>','').replace('#include <encodings_fragment>','')}));envS.add(d)}
const gm=new T.MeshBasicMaterial({color:'#3a3436'}),gd=new T.Mesh(new T.CircleGeometry(49,32),gm);gd.rotation.x=-Math.PI/2;gd.position.y=-1.2;envS.add(gd);
const bm=new T.MeshBasicMaterial({color:'#444'}),wm=new T.MeshBasicMaterial({color:'#ffb060'});for(let i=0;i<22;i++){const a=i/22*Math.PI*2,h=4+((i*7)%5)*2.2;if(i%11===3||i%11===4)continue;const m=new T.Mesh(new T.BoxGeometry(4.4,h,2),bm);m.position.set(Math.sin(a)*26,h/2-1.2,Math.cos(a)*26);m.lookAt(0,h/2-1.2,0);envS.add(m);for(let k=0;k<3;k++){const w=new T.Mesh(new T.PlaneGeometry(3,.35),wm);w.position.set(Math.sin(a)*24.8,k*1.5,Math.cos(a)*24.8);w.lookAt(0,k*1.5,0);envS.add(w)}}
const envs=[];
function sunDir(h,out){const a=(h-6)/12*Math.PI,day=h>5.6&&h<18.9,e=day?Math.max(.035,Math.sin(a)*.95):.75;return out.set(day?-Math.cos(a)*.9:.45,e,day?.55:-.5).normalize()}
[0,5,6.3,7.5,10,13,16,17.2,18,18.7,19.4,21].forEach(h=>{sample(h);sunDir(h,U.sunD.value);U.night.value=sky.night;gm.color.copy(sky.hor).multiplyScalar(.16+.1*(1-sky.night));bm.color.copy(sky.mid).multiplyScalar(.30);wm.color.set('#ffb060').multiplyScalar(.1+5*sky.night);envs.push([h,pm.fromScene(envS,.012,.1,100).texture])});

/* ---------- 主角車 ---------- */
let colorIx=clamp(+(mem.get('city-color')??0)||0,0,COLORS.length-1);
const hero=buildCar(COLORS[colorIx][1]);scene.add(hero.car);
const beam=new T.SpotLight('#fff2d8',0,75,.62,.7,1.1);beam.position.set(0,.8,2);beam.target.position.set(0,-.5,20);const lampG=new T.Group();scene.add(lampG);lampG.add(beam,beam.target);
const tailGlow=new T.Mesh(new T.PlaneGeometry(4.6,3.4),new T.MeshBasicMaterial({map:city.dotT,color:'#ff1a14',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));tailGlow.rotation.x=-Math.PI/2;tailGlow.position.set(0,.07,-2.7);hero.car.add(tailGlow);
const P={x:0,z:0,y:0,vy:0,sl:0,h:0,vx:0,vz:0,w:0,st:0,rpm:1000,g:0,shift:0,nos:1,roll:0,pitch:0,slip:0,vf:0};
const F={x:0,y:0,z:0,h:0,mode:'car'};let ACT=null;
const G=[16,27,39,52,66,82],ACC=[11.5,9.4,7.6,6,4.7,3.6];

/* ---------- 車流 ---------- */
const fleet=new Fleet(scene),NC=42,NR=8,cars=[],TK=['sedan','taxi','suv','sedan','truck','sedan','suv','taxi'],tint=['#e8e6e1','#24262b','#a7abb0','#2f6b5c','#7d1f24','#28527a','#d8752a','#c9bda5','#3f5f4b'];
const D=city.DIR,rightOf=d=>[-D[d][1],D[d][0]],valid=validN;
// 車流跟著玩家走：太遠的車換到附近看不到的路口
function recar(c,a,b){for(let k=0;k<24;k++){if(c.rg){const u=Math.random()*RING.P.length,q=RING.P[u|0],d=Math.hypot(q.x-F.x,q.z-F.z);if(d<a||d>b)continue;Object.assign(c,{u,v:15,ox:0,oz:0,wreck:0,x:q.x,z:q.z});return}const[i,j]=NODES[Math.random()*NODES.length|0],d=Math.random()*4|0;if(!valid(i+D[d][0],j+D[d][1]))continue;const s=20+Math.random()*25,q=Math.hypot(road(i)+D[d][0]*s-F.x,road(j)+D[d][1]*s-F.z);if(q<a||q>b)continue;Object.assign(c,{i,j,d,s,turn:null,v:8,ox:0,oz:0,wreck:0,x:road(i),z:road(j)});return}}
// 高架橋上的車
function cruiseOn(c,dt){if(c.wreck>0){c.wreck-=dt;c.v=0;c.brk=true;c.x+=c.ox*dt*6;c.z+=c.oz*dt*6;c.ox*=Math.exp(-dt*2);c.oz*=Math.exp(-dt*2);return}const A=RING.P,n=A.length;let want=c.lane?18:24;const fx=Math.sin(c.h),fz=Math.cos(c.h),see=(x,z,y)=>{if(!(y>4))return;const dx=x-c.x,dz=z-c.z,a=dx*fx+dz*fz;if(a>0&&a<26&&Math.abs(dx*fz-dz*fx)<1.9)want=Math.min(want,Math.max(0,(a-7)*1.1))};for(const o of cars)if(o!==c)see(o.x,o.z,o.y);for(const o of ACT.L.cruisers)see(o.x,o.z,o.y);see(F.x,F.z,F.y);if(F.mode!=='car')see(P.x,P.z,P.y);
 c.brk=want<c.v-.5;c.v=Math.max(0,c.v+clamp(want-c.v,-13*dt,4.5*dt));const i=c.u|0,a=A[i],b=A[(i+1)%n],L=Math.hypot(b.x-a.x,b.z-a.z);c.u=(c.u+c.dr*c.v*dt/L+n)%n;const f=c.u-(c.u|0),p=A[c.u|0],q=A[((c.u|0)+1)%n],hx=(p.tx+(q.tx-p.tx)*f)*c.dr,hz=(p.tz+(q.tz-p.tz)*f)*c.dr,off=c.lane?5.8:2.1;c.x=p.x+(q.x-p.x)*f-hz*off;c.z=p.z+(q.z-p.z)*f+hx*off;c.h=Math.atan2(hx,hz);c.y=DKY;c.ox*=Math.exp(-dt*.8);c.oz*=Math.exp(-dt*.8);c.x+=c.ox;c.z+=c.oz}
for(let i=0;i<NC;i++){let a,b,d;do{a=Math.random()*(N+1)|0;b=Math.random()*(N+1)|0;d=Math.random()*4|0}while(!valid(a+D[d][0],b+D[d][1])||b+D[d][1]>N);cars.push({k:TK[i%8],tr:0,i:a,j:b,d,lane:i%2,s:14+Math.random()*36,v:8,x:0,z:0,h:0,ox:0,oz:0,turn:null,wait:0,ghost:0});if(i<NR)Object.assign(cars[i],{rg:1,u:Math.random()*RING.P.length,dr:i%2?1:-1,lane:(i>>1)%2,x:999});cars[i].tint=TK[i%8]==='truck'?['#e8e6e1','#a7abb0','#c9bda5'][i%3]:tint[i%tint.length]}
const LANE=[2.2,6.2],EXIT=11.5;
function follow(c,dt,t){c.hop=Math.max(0,(c.hop||0)-dt*9);if(c.rg)return cruiseOn(c,dt);c.y=0;for(const o of ACT.L.lot)if(o.loose&&Math.abs(o.x-c.x)<18&&Math.abs(o.z-c.z)<18)c.blk=1;if(c.wreck>0){c.wreck-=dt;c.v=0;c.brk=true;c.x+=c.ox*dt*6;c.z+=c.oz*dt*6;c.ox*=Math.exp(-dt*2);c.oz*=Math.exp(-dt*2);return}const f=D[c.d],r=rightOf(c.d),off=LANE[c.lane];let want=c.lane?10:12.5;
 if(!c.turn){const stop=PITCH-RW-6.6-c.s;const sig=city.signal(c.i+f[0],c.j+f[1],c.d%2,t);if(stop>-1.5&&stop<26&&(sig==='r'||(sig==='y'&&stop>7)))want=Math.min(want,Math.max(0,stop*.9))}
 else want=Math.min(want,c.turn.g===c.d?11:6.5);
 const fx=Math.sin(c.h),fz=Math.cos(c.h),see=(x,z,l)=>{const dx=x-c.x,dz=z-c.z,a=dx*fx+dz*fz;if(a>0&&a<17&&Math.abs(dx*fz-dz*fx)<l)want=Math.min(want,Math.max(0,(a-6.4)*1.1))};
 if(c.ghost<=0)for(const o of cars)if(o!==c&&!o.rg)see(o.x,o.z,1.7);if(c.blk){c.blk=0;if(c.ghost<=0)for(const o of ACT.L.lot)if(o.loose)see(o.x,o.z,1.7)}if(c.ghost<=0)for(const o of ACT.L.cruisers)if(!(o.y>4))see(o.x,o.z,1.7);if(P.y<4)see(P.x,P.z,1.9);if(F.mode!=='car'&&F.y<4)see(F.x,F.z,F.mode==='tank'?2.8:1.4);
 const red=want<.5&&!c.turn;if(c.v<.4&&!red)c.wait+=dt;else if(c.v>2)c.wait=0;if(c.wait>5){c.ghost=2.5;c.wait=0}c.ghost-=dt;
 c.v+=clamp(want-c.v,-13*dt,4.5*dt);c.v=Math.max(0,c.v);c.brk=want<c.v-.5||c.v<.3;c.s+=c.v*dt;
 if(!c.turn){if(c.s>=PITCH-EXIT){const ni=c.i+f[0],nj=c.j+f[1],o=[];const L=(c.d+3)%4,R=(c.d+1)%4;for(const g of c.lane?[c.d,c.d,R]:[c.d,c.d,L])if(valid(ni+D[g][0],nj+D[g][1]))o.push(g);if(!o.length)for(const g of[L,R,c.d])if(valid(ni+D[g][0],nj+D[g][1]))o.push(g);
   const g=o[Math.random()*o.length|0],gf=D[g],gr=rightOf(g),X=road(ni),Z=road(nj),a=[X-f[0]*EXIT+r[0]*off,Z-f[1]*EXIT+r[1]*off],b=[X+gf[0]*EXIT+gr[0]*off,Z+gf[1]*EXIT+gr[1]*off],m=g===c.d?[(a[0]+b[0])/2,(a[1]+b[1])/2]:(f[0]?[b[0],a[1]]:[a[0],b[1]]);
   c.turn={g,a,b,m,len:g===c.d?EXIT*2:Math.hypot(m[0]-a[0],m[1]-a[1])+Math.hypot(b[0]-m[0],b[1]-m[1])*.8,ni,nj};c.s-=PITCH-EXIT}
  else{c.x=road(c.i)+f[0]*c.s+r[0]*off;c.z=road(c.j)+f[1]*c.s+r[1]*off;c.h=Math.atan2(f[0],f[1])}}
 if(c.turn){const q=c.turn,u=Math.min(1,c.s/q.len),w=1-u;c.x=w*w*q.a[0]+2*w*u*q.m[0]+u*u*q.b[0];c.z=w*w*q.a[1]+2*w*u*q.m[1]+u*u*q.b[1];const tx=w*(q.m[0]-q.a[0])+u*(q.b[0]-q.m[0]),tz=w*(q.m[1]-q.a[1])+u*(q.b[1]-q.m[1]);c.h=Math.atan2(tx,tz);if(u>=1){c.i=q.ni;c.j=q.nj;c.d=q.g;c.s=EXIT;c.turn=null}}
 c.ox*=Math.exp(-dt*.8);c.oz*=Math.exp(-dt*.8);c.x+=c.ox;c.z+=c.oz}

/* ---------- 胎痕、煙、光圈 ---------- */
const SK=700,skP=new Float32Array(SK*12),skG=new T.BufferGeometry();skG.setAttribute('position',new T.BufferAttribute(skP,3));{const I=[];for(let i=0;i<SK;i++)I.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3);skG.setIndex(I)}const sk=new T.Mesh(skG,new T.MeshBasicMaterial({color:'#0c0b0d',transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5}));sk.frustumCulled=false;scene.add(sk);let ski=0;const skL=[null,null];
function skid(n,x,z){const a=skL[n],px=Math.cos(P.h)*.13,pz=-Math.sin(P.h)*.13,q=[x-px,z-pz,x+px,z+pz,P.y+.045];if(a){skP.set([a[0],a[4],a[1],a[2],a[4],a[3],q[0],q[4],q[1],q[2],q[4],q[3]],ski*12);ski=(ski+1)%SK;skG.attributes.position.needsUpdate=true}skL[n]=q}
const smoke=Array.from({length:44},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:city.dotT,color:'#d9d2cf',transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);return{m,l:0,vx:0,vz:0}});let smi=0;
function puff(x,z){const s=smoke[smi++%44];s.l=1;s.m.visible=true;s.m.position.set(x,P.y+.3,z);s.vx=(Math.random()-.5)*1.5;s.vz=(Math.random()-.5)*1.5}
const bc=new T.Group();{const g=new T.CylinderGeometry(4.6,4.6,46,48,1,true);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color('#ff7a3c')}},vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 c;void main(){gl_FragColor=vec4(c,pow(1.-y,3.)*.75);}'});const o=new T.Mesh(g,m);o.position.y=23;bc.add(o);bc.userData=m;const r=new T.Mesh(new T.RingGeometry(4,4.6,48),new T.MeshBasicMaterial({color:'#ffd9a8',transparent:true,opacity:.9,toneMapped:false,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.09;bc.add(r)}scene.add(bc);

/* ---------- 任務 ---------- */
let S={mode:'menu',cash:0,hour:17.45,view:0,job:null,done:0},drift=0,driftT=0;
function pop(s){const e=$('pop');e.textContent=s;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}

/* ---------- 操作 ---------- */
const K={},T_={st:0,jy:0,gas:0,brake:0,drift:0,nos:0};
const map={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'h',ShiftLeft:'n',ShiftRight:'n',KeyF:'fire',KeyJ:'fire',KeyZ:'dn',ControlLeft:'dn',KeyX:'mis',KeyN:'mg'};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)&&e.code!=='Escape')return;if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;const k=map[e.code];if(k&&S.mode==='play'){K[k]=1;e.preventDefault()}if(e.repeat||S.mode==='menu')return;if(e.code==='KeyC')view();if(e.code==='KeyL'&&S.mode==='play')toggleCity();if(e.code==='KeyT')skip();if(S.mode==='play'){if(e.code==='KeyR'&&ACT.mode()==='car')reset();if(e.code==='KeyR'&&/foot|float/.test(ACT.mode()))ACT.reload();if(e.code==='KeyE')ACT.tap('use');if(e.code==='KeyQ')ACT.tap('wep');if(e.code==='KeyV')ACT.tap('vest');if(e.code==='Enter')ACT.tap('launch');if(/^Digit[1-9]$/.test(e.code)&&/foot|float/.test(ACT.mode()))ACT.setWep(+e.code[5]-1);if(e.code==='KeyM')return sheet('map');if(e.code==='KeyG')return sheet('pick');if(e.code==='KeyB')return sheet('phone')}else if(S.mode==='sheet'&&(e.code==='Escape'||/KeyM|KeyG|KeyB/.test(e.code)&&e.target.tagName!=='INPUT'))return shut();if(e.code==='Escape'||e.code==='KeyP')S.mode==='play'?pause():S.mode==='pause'&&go()});
addEventListener('keyup',e=>{const k=map[e.code];if(k)K[k]=0});const drop=()=>{for(const k in K)K[k]=0;for(const k in T_)T_[k]=0;document.querySelectorAll('#pad .on').forEach(b=>b.classList.remove('on'));$('knob').style.transform=''};addEventListener('blur',drop);
[0,1,2,3,4].forEach(i=>{const b=$('b'+i);let k=null;const off=()=>{if(k)T_[k]=0;k=null;b.classList.remove('on')};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}k=ACT.key(i);b.classList.add('on');if(k){T_[k]=1;ACT.tap(k)}});['pointerup','pointercancel','lostpointercapture'].forEach(q=>b.addEventListener(q,off));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const q=ACT.key(i);if(q){T_[q]=1;ACT.tap(q)}}});b.addEventListener('keyup',()=>{const q=ACT.key(i);if(q)T_[q]=0})});
{const b=$('steer');let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=b.getBoundingClientRect();const R=r.width/2-26;let x=(e.clientX-r.left-r.width/2)/R,y=-(e.clientY-r.top-r.height/2)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}T_.st=x;T_.jy=y;$('knob').style.transform=`translate(${x*R}px,${-y*R}px)`},up=e=>{if(e.pointerId===id){id=null;T_.st=T_.jy=0;$('knob').style.transform=''}};b.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{b.setPointerCapture(id)}catch{}mv(e)});b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}
addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});document.addEventListener('contextmenu',e=>e.preventDefault());
const orb={y:0,p:0,on:null,idle:9};{const c=$('c');c.addEventListener('pointerdown',e=>{orb.on=[e.pointerId,e.clientX,e.clientY];try{c.setPointerCapture(e.pointerId)}catch{}});c.addEventListener('pointermove',e=>{if(orb.on&&orb.on[0]===e.pointerId){if(ACT.lookBy(e.clientX-orb.on[1],e.clientY-orb.on[2])){orb.on[1]=e.clientX;orb.on[2]=e.clientY;orb.mv=1;return}orb.y-=(e.clientX-orb.on[1])*.008;orb.p=clamp(orb.p+(e.clientY-orb.on[2])*.004,-.22,.9);orb.on[1]=e.clientX;orb.on[2]=e.clientY;orb.idle=0}});['pointerup','pointercancel'].forEach(q=>c.addEventListener(q,e=>{if(q==='pointerup'&&e.pointerType==='mouse'&&orb.on&&!orb.mv&&S.mode==='play'){T_.fire=1;setTimeout(()=>T_.fire=0,70)}orb.on=null;orb.mv=0}))}
function view(){S.view=(S.view+1)%4;pop(['追車視角','貼近視角','引擎蓋視角','空拍視角'][S.view])}
function skip(){const o=[['清晨',6.6],['白天',11],['黃昏',17.45],['夜晚',20.5]],n=o.find(q=>q[1]>S.hour+.4)||o[0];S.hour=n[1];pop(n[0])}
function reset(){Object.assign(P,{vx:0,vz:0,w:0,vy:0});if(ACT&&ACT.L.race.reset())return;const dk=onDeck(P.x,P.z,P.y);
 if(dk){const q=dk.p,s=Math.sin(P.h)*q.tx+Math.cos(P.h)*q.tz<0?-1:1,o=q.ring?4*s:0;Object.assign(P,{x:q.x-q.tz*o,z:q.z+q.tx*o,y:q.y,h:Math.atan2(q.tx*s,q.tz*s)});orb.y=orb.p=0;return}
 if(P.z>226&&P.z<341&&P.x<289){if(P.z<296){P.x=(P.x<0?-140:140)-2.2;P.h=0}else{const e=Math.sin(P.h)<0;P.z=e?304:310;P.h=e?-Math.PI/2:Math.PI/2}P.y=0;orb.y=orb.p=0;return}
 if(P.z>296&&P.x>289){if(P.x>386){const q=trackPos(trackAt(P.x,P.z).s,0);P.x=q.x;P.z=q.z;P.h=q.h}orb.y=orb.p=0;return}
 P.y=0;const so=P.z>296,n=[clamp(Math.round((P.x+HALF)/PITCH),so?TX0:0,so?TX1:N),clamp(Math.round((P.z+HALF)/PITCH),so?TZ0:0,so?TZ1:N)];if(Math.abs(P.x-road(n[0]))<Math.abs(P.z-road(n[1]))){P.x=road(n[0])-2.2;P.h=0}else{P.z=road(n[1])+2.2;P.h=Math.PI/2}orb.y=orb.p=0}
$('bc').onclick=view;$('bt').onclick=skip;$('bp').onclick=pause;$('bs').onclick=()=>{muted=!muted;mem.set('city-mute',muted?1:0);wake();mu()};const mu=()=>{$('wave').style.display=muted?'none':'';$('bs').setAttribute('aria-pressed',muted)};mu();
$('cols').innerHTML=COLORS.map(([n,c],i)=>`<button id="col${i}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('');
const paintCol=()=>COLORS.forEach((c,i)=>$('col'+i).setAttribute('aria-pressed',i===colorIx&&!(ACT&&ACT.L.mall.paint()>=0)));COLORS.forEach((c,i)=>$('col'+i).onclick=()=>setCol(i));const setCol=i=>{colorIx=i;hero.setColor(COLORS[i][1]);mem.set('city-color',i);ACT.L.mall.resetPaint();paintCol()};paintCol();
function go(){wake();S.mode='play';$('panel').hidden=true;$('hud').hidden=false;orb.y=orb.p=0;ACT.btns();if(!S.job||!S.job.v)ACT.L.story.newJob();$('c').focus({preventScroll:true});if(!ACT.L.gang())sheet('found')}
/* ---------- 存檔 ---------- */
let keepT=4;function keep(){keepT=4;if(!ACT||S.mode==='menu')return;mem.set('city-cash',S.cash);mem.set('city-pos',JSON.stringify({P:{x:+P.x.toFixed(2),z:+P.z.toFixed(2),h:+P.h.toFixed(3),y:+P.y.toFixed(2)},S:{hour:+S.hour.toFixed(2),view:S.view,done:S.done,job:S.job}}))}
function saveUI(){const n=SAVE.ok()?SAVE.risky()?'會自動存檔，但這台關掉瀏覽器後可能會被清掉。離開前請先複製代碼。':'已自動存在這台裝置。想換裝置或留備份，就複製代碼。':'這個瀏覽器不能存檔，離開前請先複製代碼。';$('svs').textContent=n;$('sv').classList.toggle('warn',!SAVE.ok()||SAVE.risky())}
let svA=0;$('svc').onclick=async()=>{keep();const c=SAVE.code();$('svb').hidden=false;$('svt').value=c;$('svg').hidden=true;try{await navigator.clipboard.writeText(c);$('svs').textContent='複製好了！貼到備忘錄或傳給自己，下次按「貼上代碼」就能接著玩。'}catch{$('svt').focus();$('svt').select();$('svs').textContent='請長按下面那串字，全選後複製。'}};
$('svi').onclick=()=>{$('svb').hidden=false;$('svg').hidden=false;$('svg').textContent='讀取這份存檔';svA=0;$('svt').value='';$('svt').focus();$('svs').textContent='把存檔代碼貼在下面。'};
$('svg').onclick=()=>{const r=SAVE.read($('svt').value);if(!r){svA=0;$('svg').textContent='讀取這份存檔';return $('svs').textContent='這段代碼不完整或打錯了，請整段重新貼上。'}if(!svA&&SAVE.has()){svA=1;$('svs').textContent='這會蓋掉這台現在的進度。確定的話再按一次。';return $('svg').textContent='確定蓋掉'}SAVE.load(r);$('svs').textContent='讀取成功！正在重新整理。沒有動的話，請自己重新整理這一頁。';$('go').disabled=true;setTimeout(()=>location.reload(),500)};
let shT='',lifeF=null,LOOK=false;function lifeUI(){$('lifev').innerHTML=lifeF();ACT.L.drawDef()}
function sheet(k){if(S.mode!=='play'||ACT.H.dead>0)return;if(k==='map'&&ACT.inSpace())return pop('在外太空沒有地圖');if(/phone|def/.test(k)&&ACT.inSpace())return pop('在外太空沒有訊號');drop();S.mode='sheet';shT=k;LOOK=/^(cars|cloth|shoe)$/.test(k)&&!(k==='cars'&&!ACT.L.room());$('sheet').classList.toggle('look',LOOK);if(LOOK)first=true;$('sheet').hidden=false;$('hud').hidden=true;$('mapv').hidden=k!=='map';$('pickv').hidden=k!=='pick';const li=k!=='map'&&k!=='pick';$('lifev').hidden=!li;$('sh').textContent=k==='map'?'地圖與導航':'切換載具';if(li){const[n,f]=ACT.L.open(k);$('sh').textContent=n;lifeF=f;lifeUI();$('lifev').scrollTop=0}if(k==='pick')for(const k in CARS){$('v-c'+k).hidden=!ACT.L.mall.canCar(k)}for(const q of['tank','jet','heli'])$('v-'+q).classList.toggle('no',!ACT.L.can(q));if(k==='map'){const c=$('big');Object.assign(ACT.MV,{x:F.x,z:F.z,k:Math.max(.42,Math.min(c.clientWidth/900,c.clientHeight/900))});$('stopnav').hidden=!ACT.dest();ACT.drawBig()}$('sx').hidden=k==='found';if(k!=='found')$('sx').focus({preventScroll:true})}
function shut(){if(S.mode!=='sheet'||shT==='found'&&!ACT.L.gang())return;S.mode='play';if(LOOK){LOOK=false;first=true}ACT.L.mall.close();$('sheet').hidden=true;$('hud').hidden=false;$('c').focus({preventScroll:true})}
function pause(){if(S.mode==='sheet')shut();if(S.mode!=='play')return;S.mode='pause';drop();$('panel').hidden=false;paintDiff();$('hud').hidden=true;$('h').textContent='暫停中';$('msg').textContent=`目前 ${S.cash} 元，送完 ${S.done} 單。可以在這裡換車色。`;$('go').textContent='繼續開';keep();saveUI()}
$('ammo').addEventListener('pointerdown',e=>{e.preventDefault();ACT.reload()});
const paintDiff=()=>{[1,2].forEach(i=>$('df'+i).setAttribute('aria-pressed',i===ACT.dk()));$('dfd').textContent=ACT.diff().d};$('diff').innerHTML=['普通','困難'].map((n,i)=>`<button id="df${i+1}">${n}</button>`).join('');[1,2].forEach(i=>$('df'+i).onclick=()=>{if(i!==ACT.dk()&&(ACT.L.W.lv||ACT.L.raid()))return $('dfd').textContent='被通緝或家裡被襲擊時，不能換難度';ACT.setDiff(i);paintDiff()});
$('go').onclick=go;$('sx').onclick=shut;$('bph').onclick=()=>sheet('phone');$('lifev').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const y=$('lifev').scrollTop;const q=ACT.L.click(b.dataset.a);if(q){if(q!==2)lifeUI();$('lifev').scrollTop=y}else shut()});
{let tm=0;const b=$('b3');b.addEventListener('pointerdown',()=>{if(/foot|float/.test(ACT.mode()))tm=setTimeout(()=>{ACT.L.click('t-wep');sheet('phone')},420)});['pointerup','pointercancel'].forEach(q=>b.addEventListener(q,()=>clearTimeout(tm)))}
$('bv').onclick=()=>sheet('pick');$('map').onclick=()=>sheet('map');
$('pickv').innerHTML=[['foot','走路','下車，用走的、跑的、跳的'],['car','跑車','夜鷺 GT'],['tank','坦克','主砲和機槍'],['heli','直升機','能停在屋頂，機槍和火箭彈'],['jet','戰鬥機','直接升空，機砲和飛彈'],['sub','潛水艇','潛到海底，發射魚雷'],['rocket','火箭','到發射台，飛上外太空'],...Object.keys(CARS).map(k=>['c'+k,CARS[k][0],'我的車，'+CARS[k][2]])].map(([k,n,d])=>`<button id="v-${k}">${n}</button>`).join('');for(const k in CARS)$('v-c'+k).onclick=()=>{shut();ACT.L.mall.call(k)};['foot','car','tank','heli','jet','sub','rocket'].forEach(k=>$('v-'+k).onclick=()=>{shut();ACT.summon(k)});
$('chips').innerHTML=MARKS.map((m,i)=>`<button id="mk${i}">${m.n}</button>`).join('');MARKS.forEach((m,i)=>$('mk'+i).onclick=()=>{ACT.goTo(m.x,m.z,m.n);{const c=$('big');Object.assign(ACT.MV,{x:(F.x+m.x)/2,z:(F.z+m.z)/2,k:clamp(Math.min(c.clientWidth/(Math.abs(F.x-m.x)+130),c.clientHeight/(Math.abs(F.z-m.z)+130)),.2,1.5)})}$('stopnav').hidden=false;ACT.drawBig()});$('stopnav').onclick=()=>{ACT.clear();$('stopnav').hidden=true;ACT.drawBig()};
const zoom=k=>{ACT.MV.k=clamp(ACT.MV.k*k,.2,3);ACT.drawBig()};$('zi').onclick=()=>zoom(1.4);$('zo').onclick=()=>zoom(1/1.4);$('zc').onclick=()=>{Object.assign(ACT.MV,{x:F.x,z:F.z,k:Math.max(ACT.MV.k,.8)});ACT.drawBig()};
{const c=$('big'),pt=new Map();let mv=0,pd=0;c.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);mv=pt.size>1?99:0;pd=0;try{c.setPointerCapture(e.pointerId)}catch{}});c.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const V=ACT.MV;if(pt.size===1){V.x-=(e.clientX-a[0])/V.k;V.z-=(e.clientY-a[1])/V.k;mv+=Math.abs(e.clientX-a[0])+Math.abs(e.clientY-a[1])}pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const[p,q]=[...pt.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pd)V.k=clamp(V.k*d/pd,.2,3);pd=d}ACT.drawBig()});const up=e=>{if(pt.delete(e.pointerId)&&e.type==='pointerup'&&mv<8&&!pt.size){const r=c.getBoundingClientRect(),V=ACT.MV,x=V.x+(e.clientX-r.left-r.width/2)/V.k,z=V.z+(e.clientY-r.top-r.height/2)/V.k,md=m=>Math.hypot(m.px-(e.clientX-r.left),m.py-(e.clientY-r.top)),m=[...V.m].sort((a,b)=>md(a)-md(b)).find(m=>md(m)<22),l=nearLand(x,z,2);m?ACT.goTo(m.x,m.z,m.n):ACT.goTo(l[0],l[1]);$('stopnav').hidden=false;ACT.drawBig()}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)},{passive:false})}
addEventListener('visibilitychange',()=>{if(document.hidden){pause();keep()}});addEventListener('pagehide',()=>keep());

/* ---------- 開車物理 ---------- */
let hitN=[0,1];function hitBox(ox,oz,r){let hit=0;const x=P.x+ox,z=P.z+oz;const push=(nx,nz,d)=>{P.x+=nx*d;P.z+=nz*d;const v=P.vx*nx+P.vz*nz;if(v<0){const s0=Math.hypot(P.vx,P.vz)||1;P.vx-=nx*v;P.vz-=nz*v;const k=Math.min(1,-v/s0),f=1-.92*k*k;P.vx*=f;P.vz*=f;P.w*=1-.7*k;if(-v>hit){hit=-v;hitN=[nx,nz]}}};
 for(const s of solids){if(P.y>s[4]-.7)continue;const cx=clamp(x,s[0],s[2]),cz=clamp(z,s[1],s[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d<r&&d>1e-5)push(dx/d,dz/d,r-d);else if(d<=1e-5){const q=[[x-s[0],-1,0],[s[2]-x,1,0],[z-s[1],0,-1],[s[3]-z,0,1]].sort((a,b)=>a[0]-b[0])[0];push(q[1],q[2],q[0]+r)}}
 const q=nearLand(x,z,r+(P.y>.6?.3:0),P.y);if(q[2]>1e-4)push((q[0]-x)/q[2],(q[1]-z)/q[2],q[2]);return hit}
/* 市區速度：跑車專用，限速 70，過彎和煞車都更穩。比賽時不限速 */
const CITY=19.5;let cityOn=mem.get('city-limit')==='1';const canCity=()=>F.mode==='car'&&!ACT.L.race.on(),cityMode=()=>cityOn&&canCity();
function toggleCity(){if(!canCity())return;cityOn=!cityOn;mem.set('city-limit',cityOn?1:0);spdUI();pop(cityOn?'市區速度':'不限速');blip(cityOn?520:700,cityOn?400:980,.08,.1,'triangle')}const spdUI=()=>{const b=$('spd');b.textContent=cityOn?'市區 70':'不限速';b.setAttribute('aria-pressed',cityOn)};$('spd').onclick=toggleCity;spdUI();
function drive(dt){const gas=K.u||T_.gas?1:0,brk=K.d||T_.brake?1:0,hb=K.h||T_.drift?1:0,want=clamp((K.l?1:0)-(K.r?1:0)-T_.st,-1,1);
 let fx=Math.sin(P.h),fz=Math.cos(P.h),vf=P.vx*fx+P.vz*fz,vs=P.vx*fz-P.vz*fx;const sp=Math.abs(vf);
 P.st+=clamp(want-P.st,-dt*(want?4.5:7),dt*(want?4.5:7));
 const nos=(K.n||T_.nos)&&gas&&P.nos>0&&vf>4;P.nos=clamp(P.nos+(nos?-dt/2.6:dt/9*(P.nk||1)),0,1);if(P.nos<=0)T_.nos=K.n=0;P.nosOn=nos;
 // 換檔與轉速
 P.shift-=dt;const top=G[P.g];if(vf>top*.94&&P.g<5&&gas){P.g++;P.shift=.13;blip(150,70,.09,.12,'square')}else if(P.g&&vf<G[P.g-1]*.62)P.g--;
 const tr=vf<-.5?1500+sp*350:clamp(1050+sp/G[P.g]*7300,1050,8500);P.rpm+=((gas&&sp<2?3800:tr)-P.rpm)*Math.min(1,dt*9);
 const[mu_,cap0]=ACT.L.spec().map(v=>v*WK.power()),cty=cityMode(),cap_=cty?Math.min(CITY,cap0):cap0;let a=0;if(cty&&vf>cap_+.4&&!nos)a-=Math.min(14,(vf-cap_)*3);if(gas)a+=vf<-.5?16:vf>cap_?0:mu_*ACC[P.g]*(P.shift>0?.25:1)*(hb?.8:1);if(nos&&vf<cap_*1.25)a+=9*mu_;if(brk)a+=vf>.6?(cty?-27:-21):(vf>-9?-6:0);a-=Math.sign(vf)*(gas?0:1.6)*Math.min(1,sp)+vf*sp*.00062+vf*.012;if(hb&&!gas)a-=Math.sign(vf)*6;
 const off=offRoad(P.x,P.z,P.y);if(off)a-=vf*.10;
 vf+=a*dt;if(!gas&&!brk&&Math.abs(vf)<.08)vf=0;
 // 轉向與抓地力
 const drifting=hb||Math.abs(vs)>6,ang=P.st*(.62/(1+sp*(hb?.05:.038))),lim=(hb?25:drifting?23:cty?34:30)/Math.max(sp,3);let w=clamp(vf*Math.tan(ang)/2.66,-lim,lim);if(hb&&sp>6)w*=1.35;P.w+=(w-P.w)*Math.min(1,dt*(hb?5:13));P.h+=P.w*dt;
 const X=fx*vf+fz*vs,Z=fz*vf-fx*vs;fx=Math.sin(P.h);fz=Math.cos(P.h);vf=X*fx+Z*fz;vs=X*fz-Z*fx;const o=Math.abs(vs),nv=vs*Math.exp(-dt*(hb?1.1:drifting&&gas?8:26));vf+=Math.sign(vf)*(o-Math.abs(nv))*(gas?.55:.1);vs=nv;
 P.vx=fx*vf+fz*vs;P.vz=fz*vf-fx*vs;P.x+=P.vx*dt;P.z+=P.vz*dt;P.vf=vf;{const g=Math.max(0,surf(P.x,P.z,P.y+.05));if(P.y-g>.6||P.vy<0){P.vy-=20*dt;P.y+=P.vy*dt;if(P.y<=g){if(P.vy<-6)shake=.35;P.y=g;P.vy=0}}else P.y+=(g-P.y)*Math.min(1,dt*28);const d=P.y>.05?deckAt(P.x,P.z,P.y):null,s=d?Math.atan(d.p.g*(Math.sin(P.h)*d.p.tx+Math.cos(P.h)*d.p.tz)):0;P.sl+=(s-P.sl)*Math.min(1,dt*8)}P.slip=Math.abs(vs);P.brk=brk&&vf>.3||hb;
 let hit=0;for(const k of[1.35,0,-1.3])hit=Math.max(hit,hitBox(fx*k,fz*k,1.02));
 for(const c of ACT.phys())for(const k of[1.3,-1.3])for(const q of[1.2,-1.2]){const dx=P.x+fx*k-c.x-Math.sin(c.h)*q,dz=P.z+fz*k-c.z-Math.cos(c.h)*q,d=Math.hypot(dx,dz);if(d<2&&d>.01){const nx=dx/d,nz=dz/d,g=2-d,v=(P.vx-Math.sin(c.h)*c.v)*nx+(P.vz-Math.cos(c.h)*c.v)*nz;P.x+=nx*g*.6;P.z+=nz*g*.6;c.ox-=nx*g*.4;c.oz-=nz*g*.4;if(v<0){if(-v>hit)hitN=[nx,nz];P.vx-=nx*v*.75;P.vz-=nz*v*.75;c.ox-=-nx*v*.02;c.oz-=-nz*v*.02;c.v*=.5;hit=Math.max(hit,-v)}}}
 if(hit>2.5){WK.crash(hit,hitN);ACT.L.story.bump(hit);blip(120,45,.22,Math.min(.4,hit*.03),'square');shake=Math.min(.5,hit*.03);if(hit>5)drift=0}
 // 甩尾計分
 const slide=P.slip>3.2&&sp>7;if(slide){drift+=P.slip*dt*6;driftT=.7;const bx=P.x-fx*1.3,bz=P.z-fz*1.3;[1,-1].forEach((s,i)=>{skid(i,bx+fz*s*.86,bz-fx*s*.86);if(Math.random()<dt*22)puff(bx+fz*s*.86,bz-fx*s*.86)})}else{skL[0]=skL[1]=null;if((driftT-=dt)<0&&drift){if(drift>45){const m=ACT.L.earn(Math.round(drift/10)*5);pop('甩尾 +'+m+' 元');blip(700,1050,.12,.1,'triangle')}drift=0}}
 P.roll+=(clamp(-P.w*vf*.0030,-.05,.05)-P.roll)*Math.min(1,dt*7);P.pitch+=(clamp(-a*.0016,-.022,.03)-P.pitch)*Math.min(1,dt*7);
}

const curb=(x,z)=>groundY(x,z)>.1;
let shake=0;

/* ---------- 小地圖 ---------- */
const mx=$('map').getContext('2d');
function drawMap(){const h=ACT.mode()==='foot'||ACT.mode()==='float'||ACT.mode()==='tank'?ACT.yaw():F.h,fx=Math.sin(h),fz=Math.cos(h),k=F.y>60?.95:1.72,W=244;mx.setTransform(1,0,0,1,0,0);mx.save();mx.beginPath();mx.arc(W/2,W/2,W/2,0,7);mx.clip();const sp=ACT.inSpace();mx.fillStyle=sp?'#0c0a16':'#2b6d7a';mx.fillRect(0,0,W,W);
 const at=(x,z)=>{const dx=(x-F.x)*k,dz=(z-F.z)*k;return[-fz*dx+fx*dz,-fx*dx-fz*dz+W*.1]},dot=(x,z,c,r,edge)=>{let[a,b]=at(x,z);const d=Math.hypot(a,b),m=W/2-17;if(d>m){if(!edge)return;a*=m/d;b*=m/d}mx.fillStyle=c;mx.strokeStyle='#fff1dc';mx.lineWidth=r>8?5:2;mx.beginPath();mx.arc(W/2+a,W/2+b,r,0,7);mx.fill();if(r>5)mx.stroke()};
 if(sp){mx.strokeStyle='#ffffff26';mx.lineWidth=2;for(const r of[40,80,118]){mx.beginPath();mx.arc(W/2,W*.6,r,0,7);mx.stroke()}for(const a of ACT.radar())dot(a.x,a.z,a.kind==='ufo'?'#ff5a9a':'#8ff06a',a.kind==='ufo'?8:5)}
 else{const M=ACT.MP;mx.setTransform(-fz*k,-fx*k,fx*k,-fz*k,W/2,W*.6);mx.drawImage(ACT.mapC,M.x-F.x,M.z-F.z,M.w,M.h);mx.fillStyle='#26151c';for(const c of cars)mx.fillRect(c.x-F.x-2,c.z-F.z-2,4,4);
  const p=ACT.path();if(p.length>1){mx.strokeStyle='#12a598';mx.lineWidth=5;mx.lineJoin=mx.lineCap='round';mx.beginPath();p.forEach(q=>mx.lineTo(q[0]-F.x,q[1]-F.z));mx.stroke()}mx.setTransform(1,0,0,1,0,0);for(const m of MARKS)dot(m.x,m.z,m.c,7);for(const g of ACT.guards)if(g.hp>0&&ACT.heat[g.zone].on)dot(g.x,g.z,'#ff2a2a',5);for(const g of ACT.L.ents)if(g.hp>0&&!g.in&&!g.ride&&!g.calm&&/cop|foe|ally/.test(g.team))dot(g.x,g.z,{cop:'#2a6bff',foe:'#ff2a2a',ally:'#6fd67a'}[g.team],5);for(const c of ACT.L.cruisers)dot(c.x,c.z,'#2a6bff',8);for(const a of ACT.L.hunt.air())dot(a.x,a.z,a.kind==='heli'?'#ffd36a':'#ff2a2a',9,true);{const w=ACT.L.story.where(),w1=ACT.L.main();if(w)dot(w.x,w.z,'#a06be8',10,true);if(w1)dot(w1.x,w1.z,'#ffd23a',11,true)}if(S.job)dot(S.job.x,S.job.z,'#ff5a36',12,true);window.MPX?.map(dot);const bd=ACT.L.bag.drop();if(bd)dot(bd.x,bd.z,'#ffb35c',9,true);const d=ACT.dest();if(d)dot(d.x,d.z,'#3fe0d0',11,true)}
 mx.setTransform(1,0,0,1,0,0);mx.translate(W/2,W*.6);mx.rotate(h-F.h);mx.fillStyle='#26151c';mx.strokeStyle='#fff1dc';mx.lineWidth=4;mx.beginPath();mx.moveTo(0,-17);mx.lineTo(12,13);mx.lineTo(0,6);mx.lineTo(-12,13);mx.closePath();mx.fill();mx.stroke();mx.restore()}

/* ---------- 每一格 ---------- */
const v1=new T.Vector3(),v2=new T.Vector3(),cp=new T.Vector3(),cl=new T.Vector3(),mt=new T.Matrix4(),sd=new T.Vector3();let W=0,H=0,clock=0,envI=-1,first=true,hudT=0,ch=0;
function light(dt){if(S.mode==='play')S.hour=(S.hour+dt*24/420)%24;sample(S.hour);sunDir(S.hour,sd);U.sunD.value.copy(sd);U.night.value=sky.night;U.t.value=clock;const n=sky.night;
 sun.color.copy(sky.sun);sun.intensity=sky.si;hemi.intensity=sky.hi*.85;hemi.color.copy(sky.mid).lerp(v0,.45-.1*sky.night);scene.fog.color.copy(sky.hor).lerp(sky.mid,.3);
 v1.copy(sd);v1.y=Math.max(v1.y,.27);v1.normalize();const s=62*2/2048*4,ax=Math.round(F.x/s)*s,az=Math.round(F.z/s)*s;sun.target.position.set(ax,0,az);sun.position.set(ax,0,az).addScaledVector(v1,210);
 let b=0;envs.forEach((e,i)=>{if(Math.abs(e[0]-S.hour)<Math.abs(envs[b][0]-S.hour))b=i});if(S.hour>22.5)b=0;if(b!==envI){envI=b;scene.environment=envs[b][1]}
 for(const k in city.mats)city.mats[k].emissiveIntensity=n*(k==='glass'?1.0:1.15);city.shopM.emissiveIntensity=.12+n*1.25;shopDoors.night=n;city.signM.emissiveIntensity=.12+n*1.2;city.poolM.opacity=n*.75;city.lampGlow.opacity=n;city.redM.opacity=n*(.45+.45*Math.sin(clock*2.4));city.hillM.forEach(([m,k])=>m.color.copy(sky.hor).lerp(sky.top,k));city.glowM.color.set('#ffce85').multiplyScalar(.5+n*1.3);city.rimM.color.set('#ffb35c').multiplyScalar(.5+n*1.4);city.cab.forEach(c=>c.material.emissiveIntensity=n*.7);
 beam.intensity=n*3.2;hero.lamp.value=1.2+n*2.6;hero.tail.emissiveIntensity=P.brk?3.6:1.1+n*.5;tailGlow.material.opacity=(P.brk?.7:.2)*n;ren.toneMappingExposure=mix(.92,1.2,n)}
const v0=new T.Color('#ffffff');
function pose(dt){const Q=ACT.L.heroPos(),me=Q===P,TN=ACT.L.mall.turn();if(TN){hero.car.position.set(...TN);hero.car.rotation.set(0,clock*.25,0);hero.body.rotation.set(0,0,0);hero.flames.visible=false;return}hero.car.position.set(Q.x,me?P.y:Math.max(0,surf(Q.x,Q.z,Q.y)),Q.z);hero.car.rotation.set(me?-P.sl:0,Q.h,0,'YXZ');lampG.position.set(P.x,P.y,P.z);lampG.rotation.set(-P.sl,P.h,0,'YXZ');if(!me){hero.body.rotation.set(0,0,0);hero.flames.visible=false;return}hero.body.rotation.set(P.pitch,0,P.roll);hero.wheels.forEach(w=>{if(w.front)w.st.rotation.y=P.st*.46;w.sp.rotation.x+=w.s*P.vf*dt/WR});hero.flames.visible=!!P.nosOn;if(P.nosOn)hero.flames.children.forEach(f=>f.scale.set(1,1,.7+Math.random()*.7).setScalar(.8+Math.random()*.5))}
// 每種車自己的鏡頭：高的車拉高拉遠，越過車頂看得到路。h 是引擎蓋視角的位置
const VW={hero:{r:6.1,y:1.95,l:3.2,ly:1,h:[.62,1.24]},gt:{r:6.1,y:1.95,l:3.2,ly:1,h:[.62,1.24]},sedan:{r:6.6,y:2.5,l:5,ly:1,h:[1.0,1.24]},suv:{r:7.1,y:3.1,l:6.5,ly:1,h:[1.0,1.42]},truck:{r:10,y:5.7,l:14,ly:.5,h:[2.35,1.72]},swat:{r:9.2,y:4.9,l:11,ly:.6,h:[1.3,1.72]}};
function camera(dt){const C=VW[P.kind]||VW.sedan,fx=Math.sin(P.h),fz=Math.cos(P.h),sp=Math.hypot(P.vx,P.vz),por=W<H;orb.idle+=dt;if(!orb.on&&orb.idle>1.6&&S.mode==='play'){orb.y*=Math.exp(-dt*3);orb.p*=Math.exp(-dt*3)}
 let fov=por?64:54;const cw=S.mode==='play'?ACT.combat():0;
 const own=S.mode==='menu'||(S.mode==='pause'&&F.mode==='car')?0:ACT.camera(dt,v1,v2);if(own){cp.copy(v1);cl.copy(v2);fov=own}
 else if(S.mode==='menu'||S.mode==='pause'){const a=P.h+2.62+Math.sin(clock*.13)*.55+orb.y+(S.mode==='menu'?-2.05:0),r=por?10.4:6.2;v1.set(P.x+Math.sin(a)*r,1.05+Math.max(0,orb.p)*4,P.z+Math.cos(a)*r);v2.set(P.x,.62,P.z);fov=por?48:38}
 else if(S.view===2){v1.set(P.x+fx*C.h[0],C.h[1],P.z+fz*C.h[0]);v2.set(P.x+fx*20,.2+P.sl*20,P.z+fz*20);fov+=por?22:18;cp.copy(v1).setY(v1.y+P.y);cl.copy(v2).setY(v2.y+P.y)}
 else if(S.view===3){const n=17+Math.min(16,sp*.45);v1.set(P.x-fx*9,31,P.z-fz*9);v2.set(P.x+fx*n,0,P.z+fz*n)}
 else{const near=S.view===1,r=C.r*(near?.78:1)*(1+.24*cw)+sp*.018,la=Math.atan2(P.vx,P.vz),k=sp>5&&P.vf>0?clamp(Math.atan2(Math.sin(la-P.h),Math.cos(la-P.h)),-.6,.6)*.55:0,a=P.h+k+orb.y,y=C.y*(near?.76:1)*(1+.22*cw)+orb.p*5;v1.set(P.x-Math.sin(a)*r*Math.cos(orb.p),Math.max(.5,y),P.z-Math.cos(a)*r*Math.cos(orb.p));v2.set(P.x+Math.sin(a)*C.l*Math.cos(orb.y),C.ly,P.z+Math.cos(a)*C.l*Math.cos(orb.y))}
 if(!own&&S.mode==='play'&&S.view!==2)for(const s of solids)if(s[4]>P.y+.7&&v1.x>s[0]-.4&&v1.x<s[2]+.4&&v1.z>s[1]-.4&&v1.z<s[3]+.4&&v1.y<14){for(let i=0;i<12&&v1.x>s[0]-.4&&v1.x<s[2]+.4&&v1.z>s[1]-.4&&v1.z<s[3]+.4;i++){v1.x=mix(v1.x,P.x,.12);v1.z=mix(v1.z,P.z,.12)}}
 if(!own){v1.y+=P.y;v2.y+=P.y;if(P.y<4&&v1.y>6&&v1.y<40&&deckGap(P.x,P.z)<2)v1.y=6}const e=first?1:1-Math.exp(-dt*(S.mode==='play'?11:4));if(own||S.view===2&&S.mode==='play'){}else{// 位置跟著車移動，只平滑相對偏移
  cp.x+=P.vx*dt*(S.mode==='play'?1:0);cp.z+=P.vz*dt*(S.mode==='play'?1:0);cl.x+=P.vx*dt*(S.mode==='play'?1:0);cl.z+=P.vz*dt*(S.mode==='play'?1:0);cp.lerp(v1,e);cl.lerp(v2,e)}
 cam.position.copy(cp);if(shake>0){shake-=dt;cam.position.y+=Math.sin(clock*70)*shake*.25}cam.lookAt(cl);fov+=clamp(sp*.24,0,16)+(P.nosOn?5:0)+(own?0:9*cw);cam.fov=first?fov:cam.fov+(fov-cam.fov)*Math.min(1,dt*5);
 const ph=$('panel').hidden?0:$('panel').offsetHeight;if(LOOK&&S.mode==='sheet')por?cam.setViewOffset(W,H,0,H*.25,W,H):cam.setViewOffset(W,H,W*.23,0,W,H);else if(ph)cam.setViewOffset(W,H,0,ph*.5,W,H);else if(por&&(own||S.view!==2))cam.setViewOffset(W,H,0,H*.07,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();dome.position.set(cam.position.x,cam.position.y*U.space.value,cam.position.z);first=false}
let rci=0;function world(dt){city.tick(dt,clock);city.nightK=sky.night;const ex=Math.max(0,Math.abs(cam.position.x)-226),ez=Math.max(0,Math.abs(cam.position.z)-226);city.NI.visible=ex*ex+ez*ez<67600;town.tick(dt,clock,cam.position.x,cam.position.z);for(let k=0;k<3;k++){const c=cars[rci=(rci+1)%cars.length];if(Math.hypot(c.x-F.x,c.z-F.z)>310&&S.mode!=='menu'&&F.y<700)recar(c,222,300)}fleet.night=sky.night;fleet.begin(cam.position.x,cam.position.z,clock);cars.forEach(c=>{follow(c,dt,clock);c.tr+=c.v*dt;if(S.mode==='menu'&&Math.hypot(c.x-P.x,c.z-P.z)<14)return;fleet.put(c.k,c.x,(c.y||0)+Math.sin(Math.min(1,(c.hop||0)/7)*Math.PI)*2.2,c.z,c.h,c.tint,{brk:c.brk,spin:c.tr,drv:!(c.wreck>0),st:c.turn&&c.turn.g!==c.d?((c.turn.g-c.d+4)%4===1?-.4:.4):0})});if(ACT.L.room())fleet.begin(cam.position.x,cam.position.z,clock);if(!ACT.L.room())ACT.L.drawLot();else ACT.L.mall.draw(fleet);fleet.flush();
 smoke.forEach(s=>{if(s.l>0){s.l-=dt*.9;s.m.position.x+=s.vx*dt;s.m.position.z+=s.vz*dt;s.m.position.y+=dt*.9;s.m.scale.setScalar(1.3+(1-s.l)*3.4);s.m.material.opacity=Math.max(0,s.l)*.4;s.m.visible=s.l>0}});
 bc.visible=!!S.job&&S.mode!=='menu';if(S.job){const bd=Math.hypot(S.job.x-F.x,S.job.z-F.z);bc.scale.set(clamp((bd-7)/16,.001,1),1,clamp((bd-7)/16,.001,1));if(bd<7.5||F.y<-50)bc.visible=false;bc.position.set(S.job.x,0,S.job.z);bc.userData.uniforms.c.value.set(S.job.st?'#ff6a30':'#4fc9d8')}}
function hud(dt){if(F.mode==='car'){const k=Math.round(Math.abs(P.vf)*3.6);$('kmh').textContent=k;$('rpm').firstElementChild.style.width=clamp((P.rpm-800)/7700,0,1)*100+'%';$('nosbar').style.width=P.nos*100+'%'}if((hudT-=dt)>0)return;hudT=.1;drawMap();ACT.hud();$('spd').hidden=!canCity();if(F.mode==='car')$('gear').textContent=P.vf<-.5?'倒車':P.g+1+' 檔';$('rpm').classList.toggle('red',F.mode==='car'&&P.rpm>7600);$('cash').textContent=S.cash+' 元';{const q=ACT.L.story.jobText();$('jt').textContent=q[0];$('js').textContent=q[1]}}
function sound(){if(!A)return;const t=A.c.currentTime,on=!muted&&S.mode==='play',s=(p,v,k=.05)=>p.setTargetAtTime(v,t,k);s(A.out.gain,on?1:0,.08);const md=F.mode,V=ACT.V,big=md==='jet'?.2:md==='rocket'&&V.rocket.st!=='pad'?(ACT.inSpace()?.05:.32):0;s(A.eg.gain,md==='car'?.16:md==='tank'?.2:0);const f=md==='tank'?26+Math.abs(V.tank.v)*3:P.rpm/60*2.1;A.os.forEach(([o,m])=>s(o.frequency,f*m,.03));s(A.lp.frequency,350+P.rpm*.22+(K.u||T_.gas?900:0));const v=Math.abs(P.vf);s(A.wind[0].gain,big||Math.min(.12,v*v*.00004));s(A.sq[0].gain,P.slip>3&&v>6?Math.min(.13,P.slip*.013):0);s(A.nos[0].gain,P.nosOn?.09:0)}
function size(){const w=ren.domElement.clientWidth||innerWidth,h=ren.domElement.clientHeight||innerHeight;if(w===W&&h===H)return;W=w;H=h;ren.setSize(W,H,false);cam.aspect=W/H;first=true}
/* 畫質只有一種：主角和跑車最細，路人和路上的車遠了就簡化 */
dpr=Math.min(devicePixelRatio||1,1.3);ren.setPixelRatio(dpr);W=0;fleet.far=0;sun.shadow.mapSize.set(1024,1024);
let slow=0,seen=0,fc=0;ren.shadowMap.autoUpdate=false; // 影子隔一格更新，省一半
function tick(dt){size();clock+=dt;const mp=window.MPX?.on(),live=S.mode==='play'||S.mode!=='menu'&&mp;if(!mp&&ACT.H.dead>2.3)dt*=.4;if(live){if(ACT.mode()==='car'){const n=Math.ceil(dt/.0125);for(let i=0;i<n;i++)drive(dt/n)}ACT.update(dt)}if(S.mode!=='pause'&&S.mode!=='sheet'||!LOOK&&window.MPX?.on())world(dt);else if(LOOK&&shT==='cars'){fleet.begin(cam.position.x,cam.position.z,clock);ACT.L.mall.draw(fleet);fleet.flush()}pose(S.mode==='play'?dt:0);ACT.pose(dt);light(dt);camera(dt);WK.update(dt,live);ACT.env({U,fog:scene.fog,sun,hemi,dome,night:sky.night});places.tick(clock,sky.night);shopDoors.update(cam.position.x,cam.position.z,dt,shopDoors.night||0);window.MPX?.tick(dt);if(S.mode==='play'){hud(dt);if((keepT-=dt)<0)keep()}sound()}
let last=0;function frame(t){const raw=(t-last)/1000||0;last=t;tick(Math.min(.05,raw));ren.shadowMap.needsUpdate=(++fc%3===1);ren.render(scene,cam);
 // 跑不動就自動降解析度
 if(raw>0&&raw<.3){slow=slow*.96+raw*.04;if(++seen>90&&slow>.024&&dpr>.7){dpr=Math.max(.7,dpr*.82);ren.setPixelRatio(dpr);W=0;seen=0}}
 requestAnimationFrame(frame)}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();S.mode='menu';$('hud').hidden=true;$('sheet').hidden=$('talk').hidden=true;$('panel').hidden=false;fail()});
S.cash=+mem.get('city-cash')||0;P.x=road(5)-2.2;P.z=road(3)+35;P.h=0;
// 沒有熱更新資料時，讀這台裝置上次存的位置、時間和送貨進度
if(!(saved&&saved.P)){try{const q=JSON.parse(mem.get('city-pos')||'null');if(q&&q.P&&['x','z','h','y'].every(k=>Number.isFinite(q.P[k]))&&Math.abs(q.P.x)<900&&Math.abs(q.P.z)<1000){saved={P:q.P,S:{cash:S.cash,hour:clamp(+q.S.hour||10,0,24),view:clamp(q.S.view|0,0,3),done:Math.max(0,q.S.done|0)}};if(q.S.job&&Number.isFinite(q.S.job.x)&&Number.isFinite(q.S.job.z))saved.S.job=q.S.job}}catch{}}
if(saved&&saved.P){Object.assign(P,saved.P,{vx:0,vz:0,w:0});Object.assign(S,saved.S,{mode:'menu'})}
const isL=o=>o.isLight||o===dome||o===hero.car||o===lampG,wld=scene.children.filter(o=>!isL(o));
ACT=setupAction({scene,city,places,P,S,F,K,T_,cars,pop,blip,hiss,$,cam,orb,curb,mem,fleet,recar,trk:town.trk,lampG,beam,drop:()=>drop(),night:()=>sky.night,world:wld,envDay:()=>envs[4][1],sheet:k=>sheet(k),refresh:()=>lifeUI(),heroCar:hero.car,hero,colors:COLORS,colorIx:()=>colorIx,setCol:i=>setCol(i),reset,snap:()=>{first=true},shake:v=>{shake=Math.max(shake,v)}});const WK=setupWreck({scene,P,S,F,ACT,hero,fleet,pop,blip,hiss,$,mem,shake:v=>{shake=Math.max(shake,v)},cam});ACT.wk=WK;ACT.setMode('car');paintDiff();paintCol();
window.claude?.hot?.snapshot?.(()=>({P:{x:P.x,z:P.z,h:P.h,y:P.y},S:{cash:S.cash,hour:S.hour,view:S.view,job:S.job,done:S.done}}));
if(SAVE.has())$('msg').textContent=`歡迎回來！讀到你的存檔：${S.cash.toLocaleString()} 元，送完 ${S.done} 單。`;saveUI();window.MPX?.init({S,P,F,ACT,fleet,scene,cam,pop,blip,hiss,$,go,reset,shut,drop:()=>drop(),snap:()=>{first=true},focus:()=>$('c').focus({preventScroll:true}),heroCol:()=>'#'+hero.body.children[0].material.color.getHexString()});$('go').disabled=false;$('go').textContent=SAVE.has()?'繼續玩':'上路';requestAnimationFrame(frame)}
const start=d=>setTimeout(()=>{try{boot(d)}catch(e){console.error(e);fail()}},60);
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
}
