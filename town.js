/* 河對岸：南岸市區、河濱公園、高架橋、賽車場。舊城市的格線往南延伸，所以路口編號接得起來 */
const TX0=-6,TX1=7,TZ0=8,TZ1=14,PARKR=[-6,-4,-2,1,3,5],WLD={z:180,r:1150};
const PLAN2=['AAMTTAPATTMAM','HHMMTTMTTPMMA','HPHMMTTTMMHMM','HHHMPOMMMPHHO','MHHMMMPMMMHPH','HHPHMMMMAHHHX'];
const LT=LANDS.length;LANDS.push([-646,296,646,786],[-151.5,212,-128.5,310],[128.5,212,151.5,310],[-6,-268,30,-256]);
MARKS.push({n:'賽車場',x:352,z:636,c:'#f0b23a',node:null},{n:'河濱公園',x:-40,z:318,c:'#6fb56a',node:null},{n:'高架橋',x:-160,z:325,c:'#8fb4d8',node:null},{n:'南岸市區',x:0,z:455,c:'#c98ad0',node:null});
const validN=(i,j)=>(i>=0&&i<=N&&j>=0&&j<=N)||(i>=TX0&&i<=TX1&&j>=TZ0&&j<=TZ1)||(j===7&&(i===1||i===5));
const NODES=[];for(let i=TX0;i<=TX1;i++)for(let j=0;j<=TZ1;j++)if(validN(i,j)&&j!==7)NODES.push([i,j]);
const inTown=(x,z)=>x>-639&&x<289&&z>341&&z<779;
/* 走路的路線：每個街區一圈，加上河邊步道和賽車場 */
const HOMES=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)HOMES.push([road(c)+35,road(r)+35,23.1,23.1]);for(let r=0;r<6;r++)for(let c=0;c<13;c++)HOMES.push([road(c-6)+35,road(r+8)+35,23.1,23.1]);
for(let x=-600;x<270;x+=62)HOMES.push([x,298.6,26,1.3]);for(const x of[-560,-420,-60,60,210])HOMES.push([x,333,24,3.5]);HOMES.push([346,640,16,46],[346,540,16,30],[346,720,14,24]);

/* ---------- 高架橋：環線和四個匝道，每 5 公尺一個取樣點 ---------- */
const DKY=8.4,DECKS=[],DKH=new Map(),dkKey=(a,b)=>a*4096+b;
function addDeck(pts,hw,yf,ring){const P=[],n=pts.length;let s=0;for(let i=0;i<n;i++){const a=pts[ring?(i-1+n)%n:Math.max(0,i-1)],b=pts[ring?(i+1)%n:Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(i)s+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);P.push({x:pts[i][0],z:pts[i][1],tx:(b[0]-a[0])/L,tz:(b[1]-a[1])/L,s,hw,ring,i})}
 for(const p of P)p.y=yf(p.s,s,p);P.forEach((p,i)=>{const a=P[ring?i:Math.max(0,i-1)],b=P[ring?i:Math.min(n-1,i+1)];p.g=ring?0:(b.y-a.y)/Math.max(.1,b.s-a.s);const cx=Math.floor(p.x/20),cz=Math.floor(p.z/20);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const k=dkKey(cx+u,cz+v);let l=DKH.get(k);if(!l)DKH.set(k,l=[]);l.push(p)}});
 const D={P,L:s,hw,ring};P.forEach(p=>p.D=D);DECKS.push(D);return D}
const poly=(q,st=5)=>{const o=[];for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/st));for(let k=i>1?1:0;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
{const R=46,X=280,Z0=-280,Z1=630,q=[],arc=(cx,cz,a0)=>{for(let k=0;k<=9;k++){const a=a0+k/9*Math.PI/2;q.push([cx+Math.cos(a)*R,cz+Math.sin(a)*R])}};
 // 順時針（從上往下看）：北段往東、東段往南、南段往西、西段往北
 arc(X-R,Z0+R,-Math.PI/2);arc(X-R,Z1-R,0);arc(-X+R,Z1-R,Math.PI/2);arc(-X+R,Z0+R,Math.PI);q.push(q[0]);const c=poly(q);c.pop();addDeck(c,8,()=>DKY,true);DECKS[0].L=c.reduce((s,p,i)=>s+Math.hypot(p[0]-c[(i+1)%c.length][0],p[1]-c[(i+1)%c.length][1]),0);
 const sm3=t=>t<=0?0:t>=1?1:t*t*(3-2*t)*.45+t*.55,rp=(pts,a,b)=>addDeck(poly(pts),5.2,(s,L)=>DKY+(.03-DKY)*sm3((s-a)/(L-a-b)),false);
 rp([[-277,325],[-166,325]],10,0);rp([[277,325],[166,325]],10,0);rp([[176,-279],[156,-274],[138,-266],[122,-262],[12,-262]],52,0);rp([[281,572],[285,552],[293,534],[299,518],[299,404]],52,0)}
const RING=DECKS[0];
function deckAt(x,z,y){const l=DKH.get(dkKey(Math.floor(x/20),Math.floor(z/20)));if(!l)return null;let b=null,bs=-9;for(const p of l){const dx=x-p.x,dz=z-p.z,a=dx*p.tx+dz*p.tz;if(a>3.2||a<-3.2)continue;const t=dx*p.tz-dz*p.tx,m=p.hw-Math.abs(t);if(m<-1.5)continue;const h=p.y+p.g*a;if(y!==undefined&&(y<h-.5))continue;if(m>bs){bs=m;b={p,lat:t,m,y:h}}}return b}
const onDeck=(x,z,y)=>{if(!(y>.6))return null;const d=deckAt(x,z,y);return d&&y<d.y+3?d:null};
const deckGap=(x,z)=>{const l=DKH.get(dkKey(Math.floor(x/20),Math.floor(z/20)));let g=99;if(l)for(const p of l){const dx=x-p.x,dz=z-p.z,a=dx*p.tx+dz*p.tz;if(Math.abs(a)<4)g=Math.min(g,Math.abs(dx*p.tz-dz*p.tx)-p.hw)}return g};
// 護欄：把東西留在橋面上，回傳 [x,z,推了多遠]
function railAt(x,z,r,d){if(d.y<.7||d.m>=r)return[x,z,0];const k=(r-d.m)*Math.sign(d.lat||1);return[x-k*d.p.tz,z+k*d.p.tx,r-d.m]}
const nearLand0=nearLand;nearLand=function(x,z,m,y){if(y!==undefined){const d=onDeck(x,z,y);if(d)return railAt(x,z,m,d)}return nearLand0(x,z,m)};
/* 地面高度：路面 0、人行道和草地 0.15 */
// 比較高的平台：[x0,z0,x1,z1,高度]
const PADH=[[-192,369,-158,401.2,.65],[-183,368.4,-167,369,.47],[-184,367.3,-166,368.4,.32],[227,722.5,263,752.5,.35],[27,-168,43,-164,.32]];
function groundY(x,z){for(const p of PADH)if(x>p[0]&&x<p[2]&&z>p[1]&&z<p[3])return p[4];if(z<-420&&z>-460){const d=Math.hypot(x,z+440);if(d<16)return d<15?.65:.65-(d-15)*.48}return gY0(x,z)}
function gY0(x,z){if(Math.abs(x)<=226&&Math.abs(z)<=226&&!(z>219&&Math.abs(Math.abs(x)-140)<9)){const m=v=>{const q=((v+HALF)%PITCH+PITCH)%PITCH;return Math.min(q,PITCH-q)};return Math.min(m(x),m(z))>RW||Math.abs(x)>HALF+RW||Math.abs(z)>HALF+RW?.15:0}
 if(z<=226)return .17;const ax=Math.abs(Math.abs(x)-140);if(z<341)return ax<9||(z>301&&z<313&&x>-639&&x<330)||(z>320&&z<330&&Math.abs(x)>140&&Math.abs(x)<168)||(z>=313&&PARKR.some(i=>Math.abs(x-road(i))<9))?0:.15;
 if(!inTown(x,z))return .15;const m=v=>{const q=((v+HALF)%PITCH+PITCH)%PITCH;return Math.min(q,PITCH-q)};return Math.min(m(x),m(z))>RW?.15:0}
const surf=(x,z,y)=>{if(y>-.5){const d=deckAt(x,z,y);if(d)return d.y}return landAt(x,z)?groundY(x,z):-3.5};

/* ---------- 賽道 ---------- */
const TRK=(()=>{const c=new T.CatmullRomCurve3([[405,600],[405,540],[405,480],[407,425],[422,370],[468,340],[540,337],[602,352],[624,395],[602,437],[548,452],[506,478],[508,520],[556,540],[612,560],[628,612],[604,658],[556,668],[522,700],[498,744],[450,756],[414,730],[405,670]].map(p=>new T.Vector3(p[0],0,p[1])),true,'centripetal'),L=c.getLength(),n=Math.round(L/4),P=[];c.arcLengthDivisions=1200;c.updateArcLengths();for(let i=0;i<n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);P.push({x:p.x,z:p.z,tx:t.x,tz:t.z,s:i*L/n,i})}for(let i=0;i<n;i++){const a=P[(i-2+n)%n],b=P[(i+2)%n];P[i].k=Math.asin(Math.max(-1,Math.min(1,a.tx*b.tz-a.tz*b.tx)))/(4*L/n)}return{P,L,n,hw:7}})();
// 賽道座標：s 沿著賽道的距離，l 離中線多遠（右邊是正的）
function trackAt(x,z){let b=null,bd=1e9;for(const p of TRK.P){const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=p}}const dx=x-b.x,dz=z-b.z;return{p:b,s:b.s+dx*b.tx+dz*b.tz,l:-dx*b.tz+dz*b.tx,d:Math.sqrt(bd)}}
function trackPos(s,l){const u=((s%TRK.L)+TRK.L)%TRK.L/TRK.L*TRK.n,i=Math.floor(u)%TRK.n,f=u-Math.floor(u),a=TRK.P[i],b=TRK.P[(i+1)%TRK.n],tx=a.tx+(b.tx-a.tx)*f,tz=a.tz+(b.tz-a.tz)*f;return{x:a.x+(b.x-a.x)*f-tz*l,z:a.z+(b.z-a.z)*f+tx*l,h:Math.atan2(tx,tz),k:a.k+(b.k-a.k)*f}}
const inTrack=(x,z)=>x>386&&z>318&&z<776;
const offRoad=(x,z,y)=>{if(y>.6)return false;if(x>289&&z>296)return x>386&&trackAt(x,z).d>TRK.hw+1.3;return landAt(x,z)&&(Math.abs(x)<226&&Math.abs(z)<226||z>226)&&groundY(x,z)>.1};

function buildTown(scene,city){
 let sd=9173;const r=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},pk=a=>a[r()*a.length|0],G=new T.Group();scene.add(G);
 const PM=LKA.wallAO(new T.MeshLambertMaterial({vertexColors:true})),MKM=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),far=[],solid=(a,b,c,d,h=6)=>solids.push([a,b,c,d,h]);
 const W=lin('#f3efe6'),C=lin('#c3bfb6'),K=lin('#2b2e34'),HOT=lin('#ff5a36'),YE=lin('#e8ae2c'),AS=lin('#56565c'),GR=lin('#6f9a4d'),wh=lin('#e9e6dd'),tints=['#ffffff','#f3e2cf','#d9e3e4','#ecd3c4','#dfe2d2','#f4ecd8'].map(lin);
 const small=(o,x,z,d)=>{const g=new T.Group();g.add(o);G.add(g);far.push([o,x,z,d]);return o};
 // 會依照面的方向自動排好頂點順序的四邊形
 const q3=(b,p,n,col,uv)=>{const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]],d=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];const q=d>=0?p:[p[1],p[0],p[3],p[2]];b.quad(...q,n,uv||[0,0,1,1],col)};
 const inst=(g,m,L,f,vis=420,sh=true)=>{if(!L.length)return;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of L){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const o=new InstG(g,m,L.length,(i,o)=>f(L[i],i,o),sh);small(o,(x0+x1)/2,(z0+z1)/2,vis+Math.hypot(x1-x0,z1-z0)/2);return o};
 const label=(s,x,y,z,w,h,ry,bg,fg,em=.35)=>{const t=tex(128*Math.max(2,[...s].length),150,(g,Q,H)=>{g.fillStyle=bg;g.fillRect(0,0,Q,H);g.fillStyle=fg;g.font='900 100px "Noto Sans TC","PingFang TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,Q/2,H/2+6)}),m=new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:em});sg.push(m);const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;G.add(o);return o},sg=[];

 /* ---------- 地面、河岸 ---------- */
 const land=new Bld();land.box(-646,-46,296,646,-1,786,1,1,lin('#9b8f80'),land);G.add(land.mesh(PM,false));
 const asph=(x0,z0,x1,z1,y=0)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*(x1-x0)/438,u.getY(i)*(z1-z0)/438);const m=new T.Mesh(g,city.asphM);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;G.add(m)};asph(-646,296,336,786);
 const base=new Bld(),grs=new Bld(),lit=new Bld(),mk=new Bld(),pl=new Bld(),box=(a,b,c,d,e,f,col,top)=>pl.box(a,b,c,d,e,f,1,1,col,pl,0,0,top||col),cb=(x,y,z,w,h,d,col,top)=>box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,col,top),flat=(b,x0,z0,x1,z1,y,col,u=1)=>b.flat(x0,z0,x1,z1,y,col,[0,0,(x1-x0)/u,(z1-z0)/u]);
 const slab=(x0,z0,x1,z1,col,y0=-3)=>base.box(x0,y0,z0,x1,.15,z1,2,2,col,base,0,0,lin('#cfc5b6'));
 slab(-646,341,-639,786,lin('#b7ada0'));slab(-639,779,289,786,lin('#b7ada0'));slab(289,341,296,786,lin('#b7ada0'));slab(-646,301,-639,341,lin('#b7ada0'));slab(289,313,296,341,lin('#b7ada0'));
 const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/2.6);for(let i=0;i<=n;i++)cb(x0+(x1-x0)*i/n,.15,z0+(z1-z0)*i/n,.1,1,.1,W);for(const y of[.6,1.12])box(Math.min(x0,x1)-.05,y,Math.min(z0,z1)-.05,Math.max(x0,x1)+.05,y+.08,Math.max(z0,z1)+.05,W)};
 rail(-645.8,297,-645.8,785.8);rail(-645.8,785.8,645.8,785.8);rail(645.8,785.8,645.8,297);

 /* ---------- 兩座跨河大橋：紅色拱橋 ---------- */
 const rib=(bx,x)=>{for(let i=0;i<22;i++){const z0=226+i*3.4,z1=z0+3.4,h=z=>13*Math.sin((z-226)/74.8*Math.PI)+.4,a=h(z0),b=h(z1);for(const[dx,n]of[[-.45,[-1,0,0]],[.45,[1,0,0]]])q3(pl,[[x+dx,a,z0],[x+dx,b,z1],[x+dx,b+.9,z1],[x+dx,a+.9,z0]],n,HOT);q3(pl,[[x-.45,a+.9,z0],[x+.45,a+.9,z0],[x+.45,b+.9,z1],[x-.45,b+.9,z1]],[0,1,0],HOT);q3(pl,[[x-.45,a,z0],[x+.45,a,z0],[x+.45,b,z1],[x-.45,b,z1]],[0,-1,0],HOT);if(i%2&&a>2)cb(x,.9,z0,.12,a-.8,.12,W)}};
 for(const bx of[-140,140]){asph(bx-9,219,bx+9,296);box(bx-11.5,-1.6,225.9,bx+11.5,-.02,296.1,C);for(const s of[-1,1]){const a=bx+s*9,b=bx+s*11.5;box(Math.min(a,b),-.02,226,Math.max(a,b),.15,297,C,lin('#cfc5b6'));cb(bx+s*11.3,.15,261,.3,1,70,W);rib(bx,bx+s*10.9);solid(bx+s*11.3-.2,226,bx+s*11.3+.2,296,1.1);for(const z of[240,261,282]){cb(bx+s*7,-46,z,2,44.6,2,C)}for(let z=232;z<296;z+=9)lit.box(bx+s*11.12-.05,.75,z,bx+s*11.12+.05,.85,z+5)}for(const z of[250,261,272])cb(bx,13.1,z,22,.7,.7,HOT);
  for(const o of[-.28,.14])flat(mk,bx+o,226,bx+o+.14,296,.03,YE);for(let z=228;z<295;z+=8)for(const o of[-4.27,4.12])flat(mk,bx+o,z,bx+o+.15,z+3.6,.03,wh);for(const o of[-8.6,8.45])flat(mk,bx+o,222,bx+o+.15,296,.03,wh)}

 /* ---------- 南岸街區 ---------- */
 const trees=[],lamps=[],red=[],CH=[],mkCh=(x,z)=>({x,z,B:Object.fromEntries(Object.keys(city.mats).map(k=>[k,new Bld()])),shops:new Bld(),names:new Bld(),signs:new Bld(),plain:new Bld(),glow:new Bld(),grass:new Bld(),pave:new Bld(),tanks:[]});
 for(let a=0;a<4;a++)for(let b=0;b<2;b++)CH.push(mkCh([-525,-315,-105,140][a],455+b*210));
 function roof(q,x0,z0,x1,z1,y){const w=x1-x0,d=z1-z0,c=lin('#6e6c70');[[x0,z0,x1,z0+.35],[x0,z1-.35,x1,z1],[x0,z0,x0+.35,z1],[x1-.35,z0,x1,z1]].forEach(e=>q.plain.box(e[0],y,e[1],e[2],y+.9,e[3],1,1,c,q.plain,0,0,c));for(let i=0;i<2+r()*2;i++){const a=x0+1.5+r()*(w-5),b=z0+1.5+r()*(d-5),s=1+r()*1.6,k=lin(pk(['#b9bcc0','#8d9094','#c9c2b4']));q.plain.box(a,y,b,a+s,y+1+r()*1.4,b+s*.8,1,1,k,q.plain,0,0,k);if(BDI)BDI.rf.push([a,b,a+s,b+s*.8])}if(r()<.5){const e=[x0+w*.3+r()*w*.3,z0+d*.3+r()*d*.3,y+2.4];q.tanks.push(e);if(BDI)BDI.rf.push([e[0]-1.2,e[1]-1.2,e[0]+1.2,e[1]+1.2])}}
 function building(q,...a){const[x0,z0,x1,z1,h,kind]=a;wreckable([q.B[kind],q.shops,q.plain,q.signs],x0,z0,x1,z1,h,()=>building_(q,...a))}
 function building_(q,x0,z0,x1,z1,h,kind,faces){const c=pk(tints),uo=(r()*8|0)/8,vo=(r()*8|0)/8,so=(r()*8|0)/8;BDI={t:0,kind,c,so,f:faces,sg:[],rf:[],gs:[],lob:[]};groundF({shops:q.shops,wall:q.B[kind],plain:q.plain},x0-.12,z0-.12,x1+.12,z1+.12,4.4,faces,c,so);q.B[kind].walls(x0,4.4,z0,x1,h,z1,c,q.plain,uo,vo);roof(q,x0,z0,x1,z1,h);solid(x0,z0,x1,z1,h);
  if(h>12)for(const f of faces)if(r()<.75){const k=r()*12|0,y0=5.2+r()*2,H=4.6,uv=[k/12,0,(k+1)/12,1],px=f[0]?(f[0]>0?x1:x0):x0+1+r()*(x1-x0-2),pz=f[1]?(f[1]>0?z1:z0):z0+1+r()*(z1-z0-2);BDI.sg.push([px,pz,f[0],f[1],y0,4.6,1.15]);
   if(f[0]){const a=px+f[0]*.1,b2=a+f[0]*1.15,l=Math.min(a,b2),R=Math.max(a,b2);q.signs.quad([l,y0,pz+.08],[R,y0,pz+.08],[R,y0+H,pz+.08],[l,y0+H,pz+.08],[0,0,1],uv);q.signs.quad([R,y0,pz-.08],[l,y0,pz-.08],[l,y0+H,pz-.08],[R,y0+H,pz-.08],[0,0,-1],uv)}
   else{const a=pz+f[1]*.1,b2=a+f[1]*1.15,l=Math.min(a,b2),R=Math.max(a,b2);q.signs.quad([px+.08,y0,R],[px+.08,y0,l],[px+.08,y0+H,l],[px+.08,y0+H,R],[1,0,0],uv);q.signs.quad([px-.08,y0,l],[px-.08,y0,R],[px-.08,y0+H,R],[px-.08,y0+H,l],[-1,0,0],uv)}}
  moreSigns(q.signs,x0,z0,x1,z1,h,faces)}
 function tower(q,cx,cz,s,h,out){const st=[];wreckable([q.B.glass,q.B.strip,q.B.tile,q.B.balcony,q.shops,q.plain,q.names],cx-s/2,cz-s/2,cx+s/2,cz+s/2,4.8+3.5*Math.round((h-4.8)/3.5),()=>tower_(q,cx,cz,s,h,out,st),st)}
 function tower_(q,cx,cz,s,h,out,TS){const m0=Bld.mute,t0=q.tanks.length;Bld.mute=true;r();const c=pk(tints);r();const so=(r()*8|0)/8,st=r()<.6?[.62,.85,1]:[1];roof(q,cx-s/2,cz-s/2,cx+s/2,cz+s/2,h);Bld.mute=m0;q.tanks.length=t0;const w=s/2;
  BDI={t:1,c,so,f:out,TS,rf:[],gs:[],lob:[],P:[]};groundF({shops:q.shops,wall:q.B.tile,glass:q.B.glass,plain:q.plain},cx-w-.1,cz-w-.1,cx+w+.1,cz+w+.1,4.8,out,lin('#d9d2c6'),so,5.6);solid(cx-w,cz-w,cx+w,cz+w,4.8+3.5*Math.round((h-4.8)/3.5));towerGeo({...q.B,plain:q.plain,names:q.names,out},cx,cz,s,h,st,TS,red)}
 // 獨棟房子：斜屋頂、院子、圍牆、車庫
 function house(q,x,z,w,d,face){wreckable([q.B.tile,q.plain,q.glow],x-w/2,z-d/2,x+w/2,z+d/2,7,()=>house_(q,x,z,w,d,face))}
 function house_(q,x,z,w,d,face){const h=6.4+r()*1.2,c=lin(pk(['#f3e8d6','#e9d3bd','#dfe6e2','#f0ddc8','#d9c7b4'])),rc=lin(pk(['#b5523f','#7c4a3c','#5f6b74','#8a5a44','#3f5a5f'])),x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,b=q.plain;BDI={t:2,kind:'tile',c,rc,h,fc:face};q.B.tile.walls(x0,.15,z0,x1,h,z1,c,b,(r()*8|0)/8,.125);solid(x0,z0,x1,z1,h+1);const e=.6,rt=h+2.6;
  q3(b,[[x0-e,h-.2,z0-e],[x1+e,h-.2,z0-e],[x1+e,rt,z],[x0-e,rt,z]],[0,.8,-.6],rc);q3(b,[[x0-e,h-.2,z1+e],[x1+e,h-.2,z1+e],[x1+e,rt,z],[x0-e,rt,z]],[0,.8,.6],rc);for(const s of[-1,1]){const X=s<0?x0:x1;q3(b,[[X,h-.1,z0],[X,h-.1,z1],[X,rt-.1,z],[X,rt-.1,z]],[s,0,0],c)}
  b.box(x0+w*.2,h+.4,z-.5,x0+w*.2+.8,rt+.9,z+.5,1,1,lin('#8d7a6c'),b,0,0,K);const dz=face>0?z1:z0;b.box(x-.6,.15,dz-.08,x+.6,2.5,dz+.08,1,1,lin('#4a3022'));b.box(x-1.3,2.7,Math.min(dz,dz+face*1.3),x+1.3,2.9,Math.max(dz,dz+face*1.3),1,1,W,b,0,0,rc);q.glow.box(x-.2,2.55,dz+face*.5-.1,x+.2,2.68,dz+face*.5+.1)}
 for(let R=0;R<6;R++)for(let c=0;c<13;c++){const q=CH[Math.min(3,c/3|0)*2+(R/3|0)],cx=road(c-6)+35,cz=road(R+8)+35,k=PLAN2[R][c],S=26,I=21.6,bk_=cx===-175&&cz===385;q.pave.box(cx-S,0,cz-S,cx+S,.15,cz+S,2,2,lin('#c9c0b4'),q.pave,0,0);{const n=q.pave.u.length;q.pave.u.splice(n-8,8,0,0,26,0,26,26,0,26);q.pave.c.splice(q.pave.c.length-12,12,...Array(4).fill(lin('#cfc5b6')).flat())}
  if(k==='M'){const w=I*2/3;for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(i===1&&j===1)continue;const x0=cx-I+i*w,z0=cz-I+j*w,f=[];if(i===0)f.push([-1,0]);if(i===2)f.push([1,0]);if(j===0)f.push([0,-1]);if(j===2)f.push([0,1]);building(q,x0+.05,z0+.05,x0+w-.05,z0+w-.05,4.4+3.5*(2+(r()*7|0)),pk(['balcony','brick','strip','tile','balcony']),f)}}
  if(k==='T')[-1,1].forEach(i=>[-1,1].forEach(j=>tower(q,cx+i*11.2,cz+j*11.2,17+r()*3,42+r()*68,[[i,0],[0,j]])));
  if(k==='A'){const h=4.4+3.5*(6+(r()*5|0)),kd=pk(['balcony','tile','brick']);building(q,cx-I,cz-I,cx+I,cz-I+13,h,kd,[[0,-1],[-1,0],[1,0]]);building(q,cx-I,cz+I-13,cx+I,cz+I,h-7,kd,[[0,1],[-1,0],[1,0]]);flat(q.grass,cx-I,cz-8,cx+I,cz+8,.2,GR,4);flat(q.plain,cx-I,cz-1,cx+I,cz+1,.22,lin('#dcc9a6'));for(let i=0;i<6;i++)trees.push([cx-18+i*7.2,cz+(i%2?5:-5),1+r()*.4]);q.plain.box(cx-3,.2,cz+3,cx+3,.5,cz+6,1,1,lin('#c9a36a'),q.plain,0,0,lin('#e8d9a8'))}
  if(k==='H'){flat(q.grass,cx-I,cz-I,cx+I,cz+I,.19,lin(pk(['#78a052','#6f9a4d','#82a65c'])),4);for(let i=0;i<3;i++)for(const s of[-1,1]){const x=cx-14.4+i*14.4,z=cz+s*11,w=9.4+r()*1.6,d=9+r()*1.8;house(q,x+1,z,w,d,s);flat(q.plain,x+.2,s>0?z+d/2:cz-I,x+1.8,s>0?cz+I:z-d/2,.215,lin('#cfc5b6'));if(r()<.7)trees.push([x-5.2,z+s*7.4,.6+r()*.3]);const hd=lin('#4f7f3c');for(const e of[-1,1])q.plain.box(x+1+e*1.6+(e<0?-4:0),.19,cz+s*(I-.6)-.3,x+1+e*1.6+(e<0?0:4),1.1,cz+s*(I-.6)+.3,1,1,hd,q.plain,0,0,lin('#6fa152'))}q.plain.box(cx-I,.19,cz-.12,cx+I,1.6,cz+.12,1,1,W,q.plain,0,0,W);solid(cx-I,cz-.2,cx+I,cz+.2,1.6)}
  if(k==='P'||k==='O'){flat(q.grass,cx-I,cz-I,cx+I,cz+I,.2,GR,4);for(const e of[0,1])e?flat(q.plain,cx-I,cz-1.7,cx+I,cz+1.7,.23,lin('#dcc9a6')):flat(q.plain,cx-1.7,cz-I,cx+1.7,cz+I,.225,lin('#dcc9a6'));if(k==='P')for(let i=0;i<20;i++){const x=cx+(r()*2-1)*19,z=cz+(r()*2-1)*19;if(Math.abs(x-cx)>3.4&&Math.abs(z-cz)>3.4){const s=1.1+r()*.6;if(!(cx===-175&&cz===385&&Math.abs(x-cx)<19&&z>366))trees.push([x,z,s])}}
   if(!bk_){q.plain.box(cx-3.4,.2,cz-3.4,cx+3.4,.8,cz+3.4,1,1,W,q.plain,0,0,lin('#4fb0bd'));q.plain.box(cx-.5,.8,cz-.5,cx+.5,2.6,cz+.5,1,1,W,q.plain,0,0,W);solid(cx-3.4,cz-3.4,cx+3.4,cz+3.4,1)}for(const a of[-1,1])for(const b of[-1,1])if(k==='O'&&deckGap(cx+a*12,cz+b*12)>3)for(let i=0;i<4;i++)q.plain.box(cx+a*(8+i*3)-.9,.2,cz+b*10-.9,cx+a*(8+i*3)+.9,.75,cz+b*10+.9,1,1,lin(['#d8452f','#f0b23a','#e0489a','#8a6ad8'][i]),q.plain)}
  for(const s of[-1,1])for(let i=-1.5;i<=1.5;i++){for(const p of[[cx+i*12,cz+s*24.4],[cx+s*24.4,cz+i*12]])if(deckGap(...p)>2.6)trees.push([...p,.75+r()*.25])}
  for(const s of[-1,1])for(const i of[-6,18]){for(const p of[[cx+i*s,cz+s*25.4,0,s],[cx+s*25.4,cz-i*s,s,0]])if(deckGap(p[0],p[1])>3.2)lamps.push(p)}}
 for(const q of CH){for(const k in q.B)if(q.B[k].i.length)G.add(q.B[k].mesh(city.mats[k]));G.add(q.shops.mesh(city.shopM),q.plain.mesh(PM));if(q.names.i.length)G.add(q.names.mesh(city.brdM));small(q.signs.mesh(city.signM),q.x,q.z,460);small(q.pave.mesh(city.paveM,false),q.x,q.z,700);if(q.grass.i.length)small(q.grass.mesh(city.grM,false),q.x,q.z,700);if(q.glow.i.length)small(q.glow.mesh(city.glowM,false),q.x,q.z,400);const TKO=inst(city.tankG,city.tankM,q.tanks,(p,i,o)=>o.setMatrixAt(i,M4(p[0],p[2],p[1])),380);q.tanks.forEach((p,i)=>WRK.tk.push({x:p[0],z:p[1],r:[[TKO,i]]}))}
 // 標線
 {const m=new Bld(),Y=.03,M=(ax,c,a0,a1,o0,o1,col)=>ax?m.flat(c+o0,a0,c+o1,a1,Y,col):m.flat(a0,c+o0,a1,c+o1,Y,col);const seg=(ax,c,a,b)=>{const u=ax?deckGap(c,(a+b)/2)<-4:deckGap((a+b)/2,c)<-4;if(!u){M(ax,c,a+5.6,b-5.6,-.28,-.14,YE);M(ax,c,a+5.6,b-5.6,.14,.28,YE)}else for(let s=a+6;s<b-6;s+=2.4)M(ax,c,s,s+1.2,-1,1,YE);[-8.5,8.35].forEach(o=>M(ax,c,a+5,b-5,o,o+.15,wh));for(let s=a+7;s<b-8;s+=8)[-4.27,4.12].forEach(o=>M(ax,c,s,s+3.6,o,o+.15,wh));[a+1.2,b-4.2].forEach(s=>{for(let o=-8;o<8;o+=1.15)M(ax,c,s,s+3,o,o+.6,wh)});if(ax){M(ax,c,b-5.3,b-4.9,-8.3,-1.2,wh);M(ax,c,a+4.9,a+5.3,1.2,8.3,wh)}else{M(ax,c,b-5.3,b-4.9,1.2,8.3,wh);M(ax,c,a+4.9,a+5.3,-8.3,-1.2,wh)}};
  for(let i=TX0;i<=TX1;i++)for(let j=TZ0;j<TZ1;j++)seg(1,road(i),road(j)+RW,road(j+1)-RW);for(let j=TZ0;j<=TZ1;j++)for(let i=TX0;i<TX1;i++)seg(0,road(j),road(i)+RW,road(i+1)-RW);small(m.mesh(MKM,false),-175,560,900)}

 /* ---------- 河濱公園 ---------- */
 const wood=lin('#a9764a'),bench=[],flw=[],xs=[-639,...PARKR.flatMap(i=>[road(i)-9,road(i)+9]).filter(x=>x>-639),289];
 {// 木棧步道和河邊護欄（橋的位置留空）
  for(const[a,b]of[[-646,-149],[-131,131],[149,296]]){base.box(a,-3,296,b,.15,301,2,2,lin('#b7ada0'),base,0,0,wood);for(let x=a+2;x<b;x+=1.6)flat(mk,x,296.3,x+.07,300.8,.165,lin('#7a5030'));rail(a,296.6,b,296.6)}
  base.box(296,-3,296,646,.15,301,2,2,lin('#b7ada0'),base,0,0,lin('#cfc5b6'));rail(296,296.6,645.8,296.6);
  for(let i=0;i<xs.length-1;i+=1){const a=xs[i],b=xs[i+1];if(b-a<20)continue;const rs=[[a,b]];for(const[p,q]of rs){const cut=(z0,z1)=>{let L=[[p,q]];if(z0<330&&z1>320)L=L.flatMap(([u,v])=>{const o=[];for(const[s,t]of[[-168,-149],[149,168]]){if(s<v&&t>u){if(s>u)o.push([u,s]);u=Math.max(u,t)}}if(v>u)o.push([u,v]);return o});for(const[u,v]of L)grs.box(u,0,z0,v,.15,z1,3,3,lin('#cfc5b6'),grs,0,0,GR)};for(const[z0,z1]of[[313,320],[320,330],[330,341]])cut(z0,z1);
    const n=grs.u.length}}
  // 草地貼圖比例修正
  for(let i=0;i<grs.p.length/3;i++){grs.u[i*2]=grs.p[i*3]/4;grs.u[i*2+1]=grs.p[i*3+2]/4}
  // 河濱快速道路：直直一條 900 公尺
  for(let x=-630;x<300;x+=9){if(Math.abs(Math.abs(x)-140)<12)continue;flat(mk,x,306.9,x+4,307.1,.03,YE)}for(const z of[301.4,312.4])for(const[a,b]of[[-639,-149],[-131,131],[149,320]])flat(mk,a,z,b,z+.15,.03,wh);
  // 腳踏車道
  for(const[a,b]of xs.slice(0,-1).map((x,i)=>[x,xs[i+1]]).filter(q=>q[1]-q[0]>20)){for(const[u,v]of a<0&&b===-149?[[a,-149]]:[[a,b]])flat(mk,u,336.5,v,339.5,.17,lin('#b5614a'));for(let x=a+3;x<b-4;x+=7)flat(mk,x,337.9,x+3,338.05,.18,wh)}
  for(let x=-630;x<285;x+=11){if(deckGap(x,317)>3&&!PARKR.some(i=>Math.abs(x-road(i))<13)&&(Math.abs(x)<150||Math.abs(x)>285))trees.push([x,316.5+r()*2,.9+r()*.3]);if(!PARKR.some(i=>Math.abs(x-road(i))<13)&&deckGap(x,333)>3)trees.push([x+5,334,.8+r()*.4]);if((x/11|0)%2===0&&Math.abs(Math.abs(x)-140)>14)bench.push([x,299.8,Math.PI])}
  for(let x=-625;x<290;x+=24)if(!PARKR.some(i=>Math.abs(x-road(i))<11)&&deckGap(x,300)>1)lamps.push([x,300.6,0,1]);
  const beds=['#e0489a','#f0b23a','#ff5a36','#8a6ad8','#fff1dc'];for(let k=0;k<5;k++)for(let i=0;i<90;i++){const cx=[-560,-420,-80,70,215][k],a=r()*7,d=Math.sqrt(r());flw.push([cx+Math.cos(a)*d*9,325+Math.sin(a)*d*3.6,beds[(k+(i%3?0:2))%5]])}
  // 籃球場
  {const x=-30,z=327;flat(mk,x-15,z-7,x+15,z+7,.175,lin('#3f6f8a'));for(const q of[[-15,-7,15,-6.85],[-15,6.85,15,7],[-15,-7,-14.85,7],[14.85,-7,15,7],[-.07,-7,.07,7]])flat(mk,x+q[0],z+q[1],x+q[2],z+q[3],.19,wh);for(const s of[-1,1]){flat(mk,x+s*12-3,z-2.4,x+s*12+3,z+2.4,.185,lin('#d9774a'));cb(x+s*15.6,.15,z,.25,3.9,.25,K);cb(x+s*15,3.2,z,.08,1.1,1.8,W);cb(x+s*15.3,3.8,z,.7,.12,.12,K);const o=new T.Mesh(new T.TorusGeometry(.23,.025,8,24),new T.MeshLambertMaterial({color:'#ff5a36'}));o.rotation.x=Math.PI/2;o.position.set(x+s*14.7,3.05,z);G.add(o)}}
  // 遊戲場、涼亭、碗公溜冰場
  {const x=40,z=326;flat(mk,x-11,z-6,x+11,z+6,.175,lin('#e3cfae'));for(const s of[-1,1])cb(x-6+s*1.1,.15,z,.18,3,.18,lin('#2f8790'));cb(x-6,2.6,z,3,.2,1.8,lin('#f0b23a'));q3(pl,[[x-4.6,2.5,z-.6],[x-4.6,2.5,z+.6],[x-.6,.25,z+.6],[x-.6,.25,z-.6]],[.5,.8,0],lin('#ff5a36'));for(const s of[-1,1])cb(x+5+s*2.2,.15,z,.14,2.8,.14,lin('#d8452f'));cb(x+5,2.85,z,4.6,.14,.14,lin('#d8452f'));for(const s of[-1,1]){cb(x+5+s,.8,z,.7,.08,.3,K);for(const e of[-.3,.3])cb(x+5+s+e,.85,z,.03,2,.03,C)}solid(x-7.5,z-1,x-4.4,z+1,2.8)}
  for(const x of[-520,-385,110,230]){const z=326;for(const a of[-1,1])for(const b of[-1,1])cb(x+a*2.6,.15,z+b*2.6,.25,2.9,.25,wood);const t=5.2;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])q3(pl,a?[[x+a*3.6,3,z-3.6],[x+a*3.6,3,z+3.6],[x,t,z],[x,t,z]]:[[x-3.6,3,z+b*3.6],[x+3.6,3,z+b*3.6],[x,t,z],[x,t,z]],[a*.5,.8,b*.5],lin('#b5523f'));cb(x,.15,z,1.6,.75,1.6,wood);lit.box(x-.2,2.8,z-.2,x+.2,2.95,z+.2)}
  // 河上的小船
  for(const[x,z,c]of[[-250,283,'#d8452f'],[-70,285,'#2f8790'],[60,284,'#f0b23a'],[230,285,'#fff1dc'],[-420,280,'#51406f']]){const o=new T.Mesh(merge([[hullZ([[-4,.9,.5],[-2,1.3,.7],[2,1.2,.7],[4.4,.1,.5,.4]],18,2.4),c],[Bx(1.7,1.1,2.6),'#f3efe6',M4(0,1,-.6)],[Bx(1.74,.5,1.6),'#22303a',M4(0,1.2,-.3)],[Bx(2,.1,3),c,M4(0,1.6,-.6)]]),vmat({roughness:.5}));o.position.set(x,-2.1,z);o.rotation.y=Math.PI/2;boats.push(o);G.add(o)}
  label('河濱公園',-131+18,3.4,320,6,1.9,Math.PI*0,'#2f6a45','#fff1dc');cb(-131+15.4,0,319.9,.2,4.4,.2,K);cb(-131+20.6,0,319.9,.2,4.4,.2,K)}

 /* ---------- 高架橋 ---------- */
 {const cn=new Bld(),rd=new Bld(),CC=lin('#d5cfc3'),CD=lin('#a59f94'),at=(p,o,y)=>[p.x+p.tz*o,p.y+y,p.z-p.tx*o];
  for(const D of DECKS){const P=D.P,n=P.length,hw=D.hw;for(let i=0;i<(D.ring?n:n-1);i++){const a=P[i],b=P[(i+1)%n],th=Math.min(1.1,a.y+.1),tb=Math.min(1.1,b.y+.1),dup=!D.ring&&RING.P.some(p=>Math.hypot(p.x-a.x,p.z-a.z)<7&&Math.abs((a.x-p.x)*p.tz-(a.z-p.z)*p.tx)<3.4),Y=D.ring?0:-.012;
    q3(rd,[at(a,-hw,Y),at(a,hw,Y),at(b,hw,Y),at(b,-hw,Y)],[0,1,0],AS,[0,0,0,0]);{const u=rd.u,k=u.length-8;for(let j=0;j<4;j++){const v=rd.p.length-12+j*3;u[k+j*2]=rd.p[v]/438;u[k+j*2+1]=rd.p[v+2]/438}}if(!dup)q3(cn,[at(a,-hw,-th),at(a,hw,-th),at(b,hw,-tb),at(b,-hw,-tb)],[0,-1,0],CD);
    for(const s of[-1,1]){const mid=[(a.x+b.x)/2+(a.tz+b.tz)/2*s*(hw+.02),(a.z+b.z)/2-(a.tx+b.tx)/2*s*(hw+.02)];let open=false;for(const E of DECKS)if(E!==D)for(const p of E.P){const dx=mid[0]-p.x,dz=mid[1]-p.z;if(Math.abs(dx*p.tx+dz*p.tz)<2.7&&Math.abs(dx*p.tz-dz*p.tx)<p.hw-.15&&Math.abs(p.y-a.y)<1.2)open=true}
     const nx=a.tz*s,nz=-a.tx*s,o=hw*s,oi=(hw-.35)*s;if(!open&&a.y>.55){q3(cn,[at(a,o,-th),at(b,o,-tb),at(b,o,.85),at(a,o,.85)],[nx,0,nz],CC);q3(cn,[at(a,oi,0),at(b,oi,0),at(b,oi,.85),at(a,oi,.85)],[-nx,0,-nz],CC);q3(cn,[at(a,oi,.85),at(b,oi,.85),at(b,o,.85),at(a,o,.85)],[0,1,0],HOT);q3(lit,[at(a,o+.03*s,-.35),at(b,o+.03*s,-.35),at(b,o+.03*s,-.22),at(a,o+.03*s,-.22)],[nx,0,nz],[1,1,1]);if(i%2)cb(a.x+a.tz*o*.99,a.y+.85,a.z-a.tx*o*.99,.08,.45,.08,C)}else if(!open)q3(cn,[at(a,o,-th-.3),at(b,o,-tb-.3),at(b,o,0),at(a,o,0)],[nx,0,nz],CC);
     if(!open)q3(mk,[at(a,(hw-.75)*s,.02),at(b,(hw-.75)*s,.02),at(b,(hw-.6)*s,.02),at(a,(hw-.6)*s,.02)],[0,1,0],wh)}
    if(D.ring){for(const o of[-.28,.14])q3(mk,[at(a,o,.02),at(b,o,.02),at(b,o+.14,.02),at(a,o+.14,.02)],[0,1,0],YE);if(i%2)for(const o of[-4.1,3.95])q3(mk,[at(a,o,.02),at(b,o,.02),at(b,o+.15,.02),at(a,o+.15,.02)],[0,1,0],wh)}else if(i%2&&!dup)q3(mk,[at(a,-.1,.02),at(b,-.1,.02),at(b,.1,.02),at(a,.1,.02)],[0,1,0],YE);
    if(D.ring&&i%7===0){const s=(i/7|0)%2?1:-1;if(DECKS.every(E=>E===D||E.P.every(p=>Math.hypot(p.x-a.x-a.tz*8*s,p.z-a.z+a.tx*8*s)>7)))dl.push([a.x+a.tz*7.8*s,a.z-a.tx*7.8*s,-a.tz*s,a.tx*s])}}
   // 匝道下半段是實心的，從地面不能穿過去
   if(!D.ring)for(let i=0;i<n-1;i++){const a=P[i],b=P[i+1],lo=Math.min(a.y,b.y);if(lo>.75&&Math.max(a.y,b.y)<5.6){const e=Math.abs(a.tx)>.9;solid(Math.min(a.x,b.x)-(e?0:hw),Math.min(a.z,b.z)-(e?hw:0),Math.max(a.x,b.x)+(e?0:hw),Math.max(a.z,b.z)+(e?hw:0),lo);for(const s of[-1,1])q3(cn,[[a.x+a.tz*(hw-.06)*s,0,a.z-a.tx*(hw-.06)*s],[b.x+b.tz*(hw-.06)*s,0,b.z-b.tx*(hw-.06)*s],at(b,(hw-.06)*s,-.2),at(a,(hw-.06)*s,-.2)],[a.tz*s,0,-a.tx*s],CD)}if(Math.max(a.y,b.y)>=5.6&&Math.min(a.y,b.y)<5.6)q3(cn,[[a.x+a.tz*hw,0,a.z-a.tx*hw],[a.x-a.tz*hw,0,a.z+a.tx*hw],at(a,-hw,-.3),at(a,hw,-.3)],[-a.tx,0,-a.tz],CD)}}
  // 橋墩：都避開路口
  const pil=(x,z,ax)=>{const w=landAt(x,z),y0=w?0:-46;cn.box(x-.85,y0,z-.85,x+.85,6.6,z+.85,1,1,CC,cn);const a=ax?6.5:1,b=ax?1:6.5;cn.box(x-a,6.4,z-b,x+a,7.35,z+b,1,1,CC,cn);if(w){solid(x-.85,z-.85,x+.85,z+.85,7);for(const y of[.5,1.1])pl.box(x-.87,y,z-.87,x+.87,y+.3,z+.87,1,1,YE)}lit.box(x-(ax?5:.5),6.28,z-(ax?.5:5),x-(ax?4:-.5),6.4,z-(ax?-.5:4));lit.box(x+(ax?4:-.5),6.28,z+(ax?-.5:4),x+(ax?5:.5),6.4,z+(ax?.5:5))};
  for(let z=-227.5;z<585;z+=35)for(const x of[-280,280])pil(x,z,1);for(let x=-227.5;x<235;x+=35)for(const z of[-280,630])pil(x,z,0);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])pil(a*(234+32.5),b<0?-234-32.5:584+32.5,0);
  const ap=D=>{const a=D.P.find(p=>p.y<6.8&&p.y>5.6)||D.P[8];cn.box(a.x-.6,landAt(a.x,a.z)?0:-46,a.z-.6,a.x+.6,a.y-.8,a.z+.6,1,1,CC,cn)};DECKS.slice(1).forEach(ap);
  const dm=new T.MeshLambertMaterial({vertexColors:true});const o1=cn.mesh(dm),o2=rd.mesh(city.asphM);G.add(o1,o2);
  // 路標
  const gan=(p,s,txt,bg)=>{const h=Math.atan2(p.tx,p.tz)+(s>0?Math.PI:0);for(const e of[-1,1])cb(p.x+p.tz*e*8.2,p.y-.6,p.z-p.tx*e*8.2,.35,7.4,.35,C);const ax=Math.abs(p.tx)>.7;cb(p.x,p.y+6.3,p.z,ax?.4:16.8,.4,ax?16.8:.4,C);label(txt,p.x+Math.sin(h)*.4,p.y+5.1,p.z+Math.cos(h)*.4,11,2.1,h,bg||'#0f5f58','#fff1dc',.5)},near=(x,z)=>RING.P.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);
  gan(near(-280,372),-1,'河濱公園 往左','');gan(near(-280,280),1,'河濱公園 往左','');gan(near(280,372),1,'河濱公園 往左','');gan(near(280,280),1,'河濱公園 往右','');gan(near(210,-280),1,'火箭發射台 靠右','');gan(near(280,500),1,'賽車場 靠左','');
  for(const[x,z,h]of[[-160,331.5,Math.PI/2],[160,331.5,-Math.PI/2],[306,400,Math.PI],[18,-255.3,-Math.PI/2]]){cb(x,0,z,.2,4.2,.2,K);label('高架橋',x+Math.sin(h)*.15,3.6,z+Math.cos(h)*.15,4,1.4,h,'#0f5f58','#fff1dc',.5)}}

 /* ---------- 賽車場 ---------- */
 const tyres=[],crowd_=[],trk={};
 {const P=TRK.P,n=TRK.n,rd=new Bld(),at=(p,o,y)=>[p.x-p.tz*o,y,p.z+p.tx*o],hw=TRK.hw,dT=(x,z)=>trackAt(x,z).d;
  flat(grs,296,313,646,786,.13,lin('#7d9b52'),4);flat(grs,330,301,646,313,.13,lin('#7d9b52'),4);flat(mk,296,313,386,776,.145,lin('#5b5b61'));
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],a2=[...at(a,0,0)],m=(o0,o1,y,col,bl=mk)=>q3(bl,[at(a,o0,y),at(a,o1,y),at(b,o1,y),at(b,o0,y)],[0,1,0],col);
   m(-hw,hw,.155,wh,rd);{const u=rd.u,k=u.length-8;for(let j=0;j<4;j++){const v=rd.p.length-12+j*3;u[k+j*2]=rd.p[v]/438;u[k+j*2+1]=rd.p[v+2]/438}}for(const s of[-1,1]){m(s*(hw-.05),s*(hw-.3),.17,wh);const cur=Math.max(Math.abs(a.k),Math.abs(P[(i+5)%n].k),Math.abs(P[(i-5+n)%n].k));if(cur>.006)m(s*(hw+1.25),s*(hw-.05),.168,i%2?wh:lin('#d8302f'));if(a.k*s<-.012)m(s*(hw+7.5),s*(hw+1.3),.15,lin('#d6c08d'))}
   // 彎道外側的輪胎牆
   if(Math.abs(a.k)>.011){const s=-Math.sign(a.k);for(const f of[0,.5]){const o=s*(hw+9),x=a.x+(b.x-a.x)*f-a.tz*o,z=a.z+(b.z-a.z)*f+a.tx*o;if(dT(x,z)>hw+7&&x<643&&z<783&&z>303&&!(x>418&&x<436&&z>480&&z<650)){tyres.push([x,z,i]);if(!f)solid(x-1.1,z-1.1,x+1.1,z+1.1,1.4)}}}}
  G.add(rd.mesh(LKA.ground(Object.assign(city.asphM.clone(),{color:new T.Color('#c9c9d2'),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),'asph'),false));
  // 起跑線與格位
  for(let i=0;i<14;i++)for(let j=0;j<3;j++)flat(mk,398+i,600+j*.8,399+i,600.8+j*.8,.175,(i+j)%2?wh:K);for(let i=0;i<6;i++){const p=trackPos(-9-i*8,i%2?-3:3);for(const q of[[-1.4,2.6,1.4,2.75],[-1.4,.8,-1.25,2.75],[1.25,.8,1.4,2.75]])flat(mk,p.x+q[0],p.z-q[3],p.x+q[2],p.z-q[1],.175,wh)}
  // 龍門架和五組紅燈
  for(const s of[-1,1]){cb(405+s*9.4,.13,603,.7,8.4,.7,K);solid(405+s*9.4-.5,602.4,405+s*9.4+.5,603.6,8)}cb(405,7.4,603,19.6,1.5,.9,K);label('落日賽車場',405,8.15,603.5,11,1.35,0,'#ff5a36','#26151c',.5);const bg=new T.CircleGeometry(.36,20);trk.lamps=[];for(let i=0;i<5;i++){const m=new T.MeshBasicMaterial({color:'#2a0806',toneMapped:false}),o=new T.Mesh(bg,m);o.position.set(401+i*2,6.9,603.52);G.add(o);cb(401+i*2,6.4,603.2,1,1,.55,lin('#0c0d10'));trk.lamps.push(m)}
  // 維修區：車房、指揮塔、維修道
  flat(mk,386,460,397,740,.146,lin('#515157'));for(let z=462;z<738;z+=6)flat(mk,396.6,z,396.8,z+3.5,.175,wh);box(367,.13,512,381,5.4,672,W,lin('#8a8d92'));solid(367,512,381,672,8);box(366.5,5.4,511,382.6,6.1,673,HOT,lin('#c9ccd0'));for(let z=520;z<670;z+=14)if(z<556||z>628)box(371,6.1,z,376,7.1,z+5,lin('#9a9da2'));for(let i=0;i<16;i++){const z=517+i*10;box(380.9,.2,z-3.6,381.08,4.2,z+3.6,lin(i%2?'#26282e':'#33363d'));lit.box(381.02,4.4,z-3,381.12,4.55,z+3);cb(381.1,4.75,z,.1,.55,2,lin(['#d8302f','#f0b23a','#2f8790','#51406f'][i%4]))}
  box(368,6.1,560,380,9.6,624,lin('#dfe3e6'),lin('#8a8d92'));box(379.9,6.8,561,380.1,9,623,lin('#24323c'));box(370,9.6,588,379,17,598,W);box(369.4,17,587.4,379.6,20.4,598.6,lin('#24323c'),HOT);box(369,20.4,587,380,20.9,599,HOT);
  // 停車場（送貨車、觀眾的車）
  for(let k=0;k<2;k++)for(let i=0;i<22;i++)flat(mk,314+k*24,540+i*8,320+k*24,540.14+i*8,.175,wh);for(let k=0;k<2;k++)flat(mk,k?344:314,540,k?344.14:314.14,708,.175,wh);
  // 主看台：在賽道內側，九排座位和遮棚
  {const x0=420,z0=498,z1=642;for(let i=0;i<9;i++){box(x0+i*1.3,.13,z0,x0+13,1.3+i*.62,z1,lin(i%2?'#c9c4ba':'#d8d3c8'))}for(let i=0;i<9;i++)for(let z=z0+1;z<z1-1;z+=.92)if(r()<.62)crowd_.push([x0+.55+i*1.3,z+r()*.2,1.3+i*.62]);solid(x0,z0,x0+13,z1,7);for(let z=z0+2;z<z1;z+=17.4){cb(x0+12.4,.13,z,.5,11.4,.5,K)}q3(pl,[[x0-1.5,10.2,z0-1],[x0-1.5,10.2,z1+1],[x0+14,11.9,z1+1],[x0+14,11.9,z0-1]],[0,1,0],HOT);q3(pl,[[x0-1.5,10.1,z0-1],[x0-1.5,10.1,z1+1],[x0+14,11.8,z1+1],[x0+14,11.8,z0-1]],[0,-1,0],W);for(let z=z0+6;z<z1;z+=12)lit.box(x0-1,9.95,z,x0-.6,10.08,z+5);box(x0-1.2,.13,z0,x0-.9,1.2,z1,W);for(let i=0;i<8;i++){box(x0-1.26,.3,z0+4+i*18,x0-1.21,1.1,z0+18+i*18,lin(['#ff5a36','#2f8790','#26151c','#f0b23a'][i%4]))}}
  // 小看台兩座
  for(const[x,z,w,d]of[[520,318,60,9],[560,752,54,10]]){const nn=z<400;for(let i=0;i<5;i++){const a=nn?z:z+i*1.7,b=nn?z+d-i*1.7:z+d;box(x-w/2,.13,a,x+w/2,1.1+i*.6,b,lin(i%2?'#c9c4ba':'#d8d3c8'))}for(let i=0;i<5;i++)for(let a=x-w/2+1;a<x+w/2-1;a+=.95)if(r()<.5)crowd_.push([a,nn?z+d-.7-i*1.7:z+.7+i*1.7,1.1+i*.6]);solid(x-w/2,z,x+w/2,z+d,4)}
  // 大螢幕
  cb(462,.13,560,1,9,1,K);cb(462,.13,580,1,9,1,K);box(461.4,8,556,462.6,18,584,K);const cv=document.createElement('canvas');cv.width=512;cv.height=184;const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;const sc=new T.Mesh(new T.PlaneGeometry(27,9.4),new T.MeshBasicMaterial({map:tx,toneMapped:false}));sc.position.set(461.3,13,570);sc.rotation.y=-Math.PI/2;G.add(sc);solid(460.5,556,463,584,18);
  trk.board=L=>{const g=cv.getContext('2d');g.fillStyle='#160d12';g.fillRect(0,0,512,184);g.font='900 40px "Noto Sans TC","PingFang TC",sans-serif';g.textBaseline='middle';L.slice(0,4).forEach((s,i)=>{g.fillStyle=i?'#fff1dc':'#ff8a5a';g.fillText(s,20,26+i*44)});tx.needsUpdate=true};trk.board(['落日賽車場','把車停進發光的格子','就能報名比賽']);
  // 高燈柱、廣告板、旗子
  for(const[x,z]of[[390,480],[390,700],[440,400],[470,700],[560,395],[640,500],[570,500],[580,610],[640,700],[500,600]]){if(dT(x,z)<hw+4)continue;cb(x,.13,z,.5,20,.5,K);cb(x,19.6,z,3.4,1.6,.6,K);lit.box(x-1.5,19.8,z-.36,x+1.5,21,z-.3);lit.box(x-1.5,19.8,z+.3,x+1.5,21,z+.36);solid(x-.4,z-.4,x+.4,z+.4,20)}
  for(let i=0;i<n;i+=6){const p=P[i];if(Math.abs(p.k)>.006)continue;for(const s of[-1,1]){const x=p.x-p.tz*s*(hw+5),z=p.z+p.tx*s*(hw+5);if(dT(x,z)<hw+4||x>400&&x<436&&z>470&&z<660||x<398&&z>440)continue;const h=Math.atan2(p.tz*s,-p.tx*s);const o=new T.Mesh(ab||(ab=new T.BoxGeometry(6,1.1,.14)),am[(i/6|0)%4]);o.position.set(x,.75,z);o.rotation.y=h;o.castShadow=true;small(o,x,z,300)}}
  for(let i=0;i<9;i++){const z=500+i*22;cb(384,5.9,z,.12,5,.12,W)}
  for(let i=0;i<70;i++){const x=440+r()*196,z=312+r()*462;if(dT(x,z)>hw+13&&!(x<470&&z>540&&z<600))trees.push([x,z,.9+r()*.7])}
  // 圍欄和三個入口
  for(const[z0,z1]of[[341,398],[430,545],[575,778]]){box(296,.13,z0,296.15,2.4,z1,C);for(let z=z0;z<=z1;z+=6)cb(296.1,.13,z,.16,2.6,.16,K);solid(295.9,z0,296.3,z1,2.4)}for(const z of[545,575])cb(296.1,.13,z,.8,5.4,.8,K);cb(296.1,5.4,560,.8,1.6,31,K);label('落日賽車場',295.6,6.2,560,13,1.4,-Math.PI/2,'#ff5a36','#26151c',.5);
  trk.box={x:352,z:636};{const L=[];for(let i=0;i<n;i+=7)L.push([P[i].x,P[i].z]);inst(city.poolG,city.poolM,L,(p,i,o)=>o.setMatrixAt(i,M4(p[0],.19,p[1],0,0,0,1.7,1,1.7)),600,false)}}

 /* ---------- 重複的小東西 ---------- */
 const tg=LKA.treeG,tm=LKA.leafA,tmN=new T.MeshLambertMaterial({vertexColors:true});
 const cells=(L,s=150)=>{const m=new Map();for(const p of L){const k=Math.floor(p[0]/s)+','+Math.floor(p[1]/s);m.has(k)?m.get(k).push(p):m.set(k,[p])}return[...m.values()]};
 for(let i=trees.length-1;i>=0;i--)if(onKiosk(trees[i][0],trees[i][1]))trees.splice(i,1);for(const L of cells(trees)){const o=inst(tg,tm,L,([x,z,s],i,o)=>{o.setMatrixAt(i,M4(x,.1,z,0,i*2.4,0,s,s,s));o.setColorAt(i,new T.Color().setHSL(.02*(i%5),.15,.86+.06*(i%3)))},280);LKA.leafy(o).low(LKA.treeL,42);L.forEach((q,i)=>WRK.it.push({k:'tree',x:q[0],z:q[1],y:.1,s:q[2],a:i*2.4,r:[[o,i]],q}))}
 const PTS=[],LI=[];
 for(const L of cells(lamps)){const an=p=>Math.atan2(p[2],p[3]);const u=inst(city.lampG,tmN,L,(p,i,o)=>o.setMatrixAt(i,M4(p[0],.1,p[1],0,an(p)))),w=inst(city.poolS,city.poolM,L,(p,i,o)=>o.setMatrixAt(i,M4(p[0]+p[2]*4.2,0,p[1]+p[3]*4.2,0,an(p))),300,false);L.forEach((p,i)=>LI.push({k:'lamp',x:p[0],z:p[1],y:.1,s:1,a:an(p),r:[[u,i],[w,i]],pi:lamps.indexOf(p)}))}
 for(const L of cells(dl)){const u=inst(city.lampG,tmN,L,(p,i,o)=>o.setMatrixAt(i,M4(p[0],DKY,p[1],0,Math.atan2(p[2],p[3])))),w=inst(city.poolG,city.poolM,L,(p,i,o)=>o.setMatrixAt(i,M4(p[0]+p[2]*5,DKY+.05,p[1]+p[3]*5,0,0,0,.8,1,.8)),300,false);L.forEach((p,i)=>LI.push({k:'lamp',x:p[0],z:p[1],y:DKY,s:1,a:Math.atan2(p[2],p[3]),r:[[u,i],[w,i]],pi:lamps.length+dl.indexOf(p)}))}
 {const g=new T.BufferGeometry(),a=[...lamps.map(l=>[l[0]+l[2]*2.2,7.55,l[1]+l[3]*2.2]),...dl.map(l=>[l[0]+l[2]*2.2,7.45+DKY,l[1]+l[3]*2.2])].flat();g.setAttribute('position',new T.Float32BufferAttribute(a,3));const LP=new T.Points(g,city.lampGlow);LP.frustumCulled=false;G.add(LP);for(const q of LI){q.pt=[LP,q.pi];WRK.it.push(q)}const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(red.flat(),3));const RP=new T.Points(h,city.redM);G.add(RP);red.forEach((q,i)=>WRK.red.push({x:q[0],z:q[2],pt:[RP,i]}))}
 const bg_=merge([[Bx(1.9,.09,.5),'#a9764a',M4(0,.5,0)],[Bx(1.9,.5,.08),'#a9764a',M4(0,.85,-.24,-.15)],...[-.8,.8].map(q=>[Bx(.09,.5,.45),'#2b2e34',M4(q,.25,0)])]);for(const L of cells(bench,300))inst(bg_,tmN,L,(p,i,o)=>o.setMatrixAt(i,M4(p[0],.15,p[1],0,p[2])),160);
 const fg=merge([[Cy(.02,.03,.35,4),'#4f7f3c',M4(0,.17,0)],[Sp(.13,6,4),'#ffffff',M4(0,.4,0)]]);for(const L of cells(flw,120))inst(fg,tm,L,(p,i,o)=>{o.setMatrixAt(i,M4(p[0],.15,p[1],0,i,0,1.4,1.2+(i%3)*.2,1.4));o.setColorAt(i,new T.Color(p[2]))},130,false);
 const ty=merge([0,1,2].map(i=>[new T.TorusGeometry(.42,.2,6,12),'#fff',M4(0,.2+i*.38,0,Math.PI/2)]));for(const L of cells(tyres,160))inst(ty,tm,L,(p,i,o)=>{for(;;){o.setMatrixAt(i,M4(p[0],.13,p[1],0,0,0,1.15,1,1.15));o.setColorAt(i,new T.Color(p[2]%6<3?'#d8302f':'#f3efe6'));break}},260);
 const pg=merge([[Bx(.4,.55,.28),'#fff',M4(0,.75,0)],[Sp(.13,8,6),'#d9a27c',M4(0,1.2,0)],[Bx(.38,.2,.45),'#35506e',M4(0,.42,.1)]]),pm=new T.MeshLambertMaterial({vertexColors:true});trk.wave={value:0};pm.onBeforeCompile=s=>{s.uniforms.uW=trk.wave;s.vertexShader='uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=max(0.,sin(uW+instanceMatrix[3].z*.35+instanceMatrix[3].x*.7))*.22;')};for(const L of cells(crowd_,90))inst(pg,pm,L,(p,i,o)=>{o.setMatrixAt(i,M4(p[0],p[2]-.12,p[1],0,p[0]<500&&p[1]>480&&p[1]<660?-Math.PI/2:p[1]<400?0:Math.PI));o.setColorAt(i,new T.Color(['#d8452f','#f0b23a','#2f8790','#f2e6cf','#7a4fd0','#e88b9a','#40618c'][(i*7+p[0]|0)%7]))},280,false);
 // 紅綠燈
 const DIR=city.DIR,tl=[[1,6,3],[5,6,3]];for(let i=TX0;i<=TX1;i++)for(let j=TZ0;j<=TZ1;j++)DIR.forEach((d,k)=>{if(validN(i-d[0],j-d[1]))tl.push([i,j,k])});const tmx=tl.map(([i,j,k])=>{const d=DIR[k],rx=-d[1],rz=d[0];return new T.Matrix4().makeRotationY(Math.atan2(d[0],d[1])).setPosition(road(i)+d[0]*10.2+rx*9.9,.1,road(j)+d[1]*10.2+rz*9.9)}),tp=new InstG(city.poleG,tmN,tl.length,(i,o)=>o.setMatrixAt(i,tmx[i]),false);small(tp,-175,520,760);
 const bgm=new T.CircleGeometry(.2,10);bgm.rotateY(Math.PI);const bu=new InstG(bgm,new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide}),tl.length*3,(i,o)=>{o.setMatrixAt(i,tmx[i/3|0].clone().multiply(M4(5+(i%3-1)*.55,6,-.17)));o.setColorAt(i,new T.Color('#222'))},false);small(bu,-175,520,760);tl.forEach((q,i)=>{const e=tmx[i].elements;WRK.it.push({k:'pole',x:e[12],z:e[14],y:.1,s:1,a:Math.atan2(e[8],e[0]),r:[[tp,i],[bu,i*3],[bu,i*3+1],[bu,i*3+2]]})});let sig='';
 G.add(pl.mesh(PM),base.mesh(city.paveM,false),grs.mesh(city.grM,false),mk.mesh(MKM,false),lit.mesh(city.glowM,false));
 return{G,trk,trees,red,tick(dt,t,cx,cz){for(const[o,x,z,d]of far)o.visible=(x-cx)**2+(z-cz)**2<d*d;boats.forEach((b,i)=>{b.position.y=-2.1+Math.sin(t*.8+i)*.12;b.rotation.z=Math.sin(t*.7+i*2)*.03});sg.forEach(m=>m.emissiveIntensity=.25+city.nightK*.75);trk.wave.value=t*(trk.live?7:2.2);
   const key=city.signal(0,8,0,t)+city.signal(0,8,1,t)+city.signal(1,8,0,t)+city.signal(1,8,1,t);if(key!==sig){sig=key;tl.forEach(([i,j,k],n)=>{const s=city.signal(i,j,k%2,t);city.LC.forEach(([q,a,b],m)=>bu.setColorAt(n*3+m,q===s?a:b))});bu.instanceColor.needsUpdate=true}}}}
const boats=[],dl=[];let ab=null;const am=['#ff5a36','#2f8790','#fff1dc','#26151c'].map(c=>new T.MeshLambertMaterial({color:c}));
