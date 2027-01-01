/* 落日城：6×6 街區的海島，道路中心線每 70 公尺一條 */
/* 一大群一樣的東西（樹、路燈…），依位置切成小塊。用起來跟一整塊一樣，但是每小塊自己決定要不要畫 */
const LODG=[];class InstG extends THREE.Group{
 /* 這一塊離鏡頭超過 d 公尺，就換成簡單的樣子 */
 low(g2,d){for(const p of this.subs){const b=new THREE.BufferGeometry();for(const k in g2.attributes)b.setAttribute(k,g2.attributes[k]);b.index=g2.index;b.boundingBox=p.geometry.boundingBox;b.boundingSphere=p.geometry.boundingSphere;LODG.push({p,a:p.geometry,b,d:d+b.boundingSphere.radius*.6})}return this}
 constructor(g,m,n,f,sh=true,ro=0,sz){super();if(!sz){const t=(g.index?g.index.count:g.attributes.position.count)/3;sz=t>=200?70:t>=60?150:300}const T=THREE,q=new T.Matrix4(),c=new T.Color(),M=new Float32Array(n*16);let col=null;const tmp={setMatrixAt:(i,a)=>a.toArray(M,i*16),setColorAt:(i,a)=>{(col||(col=new Float32Array(n*3).fill(1))).set([a.r,a.g,a.b],i*3)}};for(let i=0;i<n;i++)f(i,tmp);
 if(!g.boundingBox)g.computeBoundingBox();const C=new Map(),bb=new T.Box3(),ab=new T.Box3();for(let i=0;i<n;i++){const k=Math.floor(M[i*16+12]/sz)+','+Math.floor(M[i*16+14]/sz);C.has(k)?C.get(k).push(i):C.set(k,[i])}this.map=Array(n);this.subs=[];
 for(const I of C.values()){const b=new T.BufferGeometry();for(const k in g.attributes)b.setAttribute(k,g.attributes[k]);b.index=g.index;const p=new T.InstancedMesh(b,m,I.length);ab.makeEmpty();I.forEach((i,j)=>{q.fromArray(M,i*16);p.setMatrixAt(j,q);if(col)p.setColorAt(j,c.fromArray(col,i*3));this.map[i]=[p,j];ab.union(bb.copy(g.boundingBox).applyMatrix4(q))});b.boundingBox=ab.clone();b.boundingSphere=ab.getBoundingSphere(new T.Sphere());b.boundingSphere.radius+=1;p.frustumCulled=true;p.matrixAutoUpdate=false;p.matrixWorldNeedsUpdate=true;p.castShadow=sh;p.renderOrder=ro;this.add(p);this.subs.push(p)}
 const S=this.subs,nu=a=>({set needsUpdate(v){for(const s of S)if(s[a])s[a].needsUpdate=true}});this.instanceMatrix=nu('instanceMatrix');this.instanceColor=nu('instanceColor');this.count=n}
 setMatrixAt(i,m){const q=this.map[i];q[0].setMatrixAt(q[1],m)}getMatrixAt(i,m){const q=this.map[i];q[0].getMatrixAt(q[1],m)}setColorAt(i,c){const q=this.map[i];q[0].setColorAt(q[1],c)}getColorAt(i,c){const q=this.map[i];q[0].getColorAt(q[1],c)}}
/* 整個城市黏成一塊的大模型：頂點不動，只把三角形依位置分成幾塊。原本那塊留著給砲彈算打到哪裡，但是不畫 */
function splitBig(o,sz){const T=THREE,g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,C=new Map(),at=I?i=>I.getX(i):i=>i;for(let i=0;i<n;i+=3){const a=at(i),b=at(i+1),c=at(i+2),k=Math.floor((P.getX(a)+P.getX(b)+P.getX(c))/3/sz)+','+Math.floor((P.getZ(a)+P.getZ(b)+P.getZ(c))/3/sz);let L=C.get(k);if(!L)C.set(k,L=[]);L.push(a,b,c)}if(C.size<3)return 0;const big=P.count>65535,v=new T.Vector3(),bx=new T.Box3();
 for(const L of C.values()){const b=new T.BufferGeometry();for(const k in g.attributes)b.setAttribute(k,g.attributes[k]);b.setIndex(new T.BufferAttribute(big?new Uint32Array(L):new Uint16Array(L),1));bx.makeEmpty();for(const i of L)bx.expandByPoint(v.fromBufferAttribute(P,i));b.boundingBox=bx.clone();b.boundingSphere=bx.getBoundingSphere(new T.Sphere());b.boundingSphere.radius+=1;const m=new T.Mesh(b,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;o.add(m)}o.layers.set(1);return C.size}
// 不能打壞的特別建築（總統府、警察局…）也記住牆面，窗戶才能做成立體的
const XB=[];function recWall(b,kind){const f=b.box.bind(b);b.box=(...a)=>{if(a[6]===24&&!Bld.mute)XB.push({x0:a[0],z0:a[2],x1:a[3],z1:a[5],h:a[4],y0:a[1],D:{t:3,kind,c:a[8]||[1,1,1],uo:a[10]||0,vo:a[11]||0}});return f(...a)};return b}
const PITCH=70,N=6,HALF=210,RW=9,road=i=>i*PITCH-HALF;
let seed=20261227;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},pick=a=>a[rnd()*a.length|0];
const PLAN=['MMPZMF','MTTMPM','PTLTMM','MMTTSG','MPCTDM','MMMPMM'];
const solids=[],doors=[];
/* 可以打壞的東西：每棟樓記住自己用到哪些頂點，樹、路燈、紅綠燈記住自己是第幾個 */
const WRK={b:[],it:[],tk:[],red:[]};
// 多掛幾支直立招牌，大小不一，不會跟原本的撞在一起
function moreSigns(S,x0,z0,x1,z1,h,fs){if(Bld.mute||h<8)return;let s=(Math.imul(Math.round(x0*7),92821)^Math.imul(Math.round(z0*7),68917))>>>0;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};r();r();for(const f of fs){const L=f[0]?z1-z0:x1-x0,at=BDI.sg.filter(q=>q[2]===f[0]&&q[3]===f[1]).map(q=>f[0]?q[1]-z0:q[0]-x0);for(let i=0,n=L>20?4:2;i<n;i++){if(r()<.25)continue;const a=.7+r()*(L-1.4);if(at.some(b=>Math.abs(b-a)<1.9))continue;at.push(a);const H=2.6+r()*1.9,W=H/4.4,y0=Math.min(4.7+r()*3.5,h-H-.3);if(y0<4.5)continue;const k=r()*12|0,uv=[k/12,0,(k+1)/12,1],px=f[0]?(f[0]>0?x1:x0):x0+a,pz=f[1]?(f[1]>0?z1:z0):z0+a;BDI.sg.push([px,pz,f[0],f[1],y0,H,W]);
  if(f[0]){const p=px+f[0]*.1,q=p+f[0]*W,l=Math.min(p,q),R=Math.max(p,q);S.quad([l,y0,pz+.07],[R,y0,pz+.07],[R,y0+H,pz+.07],[l,y0+H,pz+.07],[0,0,1],uv);S.quad([R,y0,pz-.07],[l,y0,pz-.07],[l,y0+H,pz-.07],[R,y0+H,pz-.07],[0,0,-1],uv)}
  else{const p=pz+f[1]*.1,q=p+f[1]*W,l=Math.min(p,q),R=Math.max(p,q);S.quad([px+.07,y0,R],[px+.07,y0,l],[px+.07,y0+H,l],[px+.07,y0+H,R],[1,0,0],uv);S.quad([px-.07,y0,l],[px-.07,y0,R],[px-.07,y0+H,R],[px-.07,y0+H,l],[-1,0,0],uv)}}}}
let BDI=null;function wreckable(L,x0,z0,x1,z1,h,fn,st){const a=L.map(b=>b.p.length/3);BDI=null;fn();if(Bld.mute)return;WRK.b.push({x0,z0,x1,z1,h,st,s:solids[solids.length-1],parts:L.map((b,i)=>[b,a[i],b.p.length/3]).filter(q=>q[2]>q[1]),hit:0,D:BDI})}
// 每一格店面 8 公尺，門固定在貼圖的同一個位置，所以從外牆就能算出每個門的真實座標
function regDoors(x0,z0,x1,z1,so,faces){if(Bld.mute)return;for(const[nx,nz]of faces){const len=nx?z1-z0:x1-x0;for(let m=0;m<12;m++){const u=(m+.809)/8-so,d=u*64;if(d<.6||d>len-.6)continue;const k=m%8;doors.push(nz>0?{x:x0+d,z:z1+.9,nx,nz,k}:nz<0?{x:x1-d,z:z0-.9,nx,nz,k}:nx>0?{x:x1+.9,z:z1-d,nx,nz,k}:{x:x0-.9,z:z0+d,nx,nz,k})}}}
class Bld{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 quad(a,b,c,d,n,uv,col=[1,1,1]){if(Bld.mute)return;const k=this.p.length/3;this.p.push(...a,...b,...c,...d);for(let i=0;i<4;i++){this.n.push(...n);this.c.push(...col)}this.u.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 // 四面牆（su,sv=貼圖一格代表幾公尺）＋選擇性屋頂
 box(x0,y0,z0,x1,y1,z1,su=1,sv=1,col,topB,uo=0,vo=0,topCol){const W=(x1-x0)/su,D=(z1-z0)/su,v0=vo,v1=vo+(y1-y0)/sv;
  this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[uo,v0,uo+W,v1],col);this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],[uo,v0,uo+W,v1],col);
  this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],[uo,v0,uo+D,v1],col);this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[uo,v0,uo+D,v1],col);
  if(topB)topB.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[0,0,1,1],topCol||[.32,.32,.35])}
 flat(x0,z0,x1,z1,y,col,uv){this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],uv||[0,0,1,1],col)}
 mesh(m,shadow=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const o=new T.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=true;this.o=o;return o}}
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
// 四面牆：[起點x,z, 沿牆方向, 朝外方向, 長度]。順序：南(+z) 北 東(+x) 西
const facesOf=(x0,z0,x1,z1)=>[[x0,z1,1,0,0,1,x1-x0],[x1,z0,-1,0,0,-1,x1-x0],[x1,z1,0,-1,1,0,z1-z0],[x0,z0,0,1,-1,0,z1-z0]];
const hsh=(x,z)=>{let t=(Math.imul(Math.round(x*10)+40013,73856093)^Math.imul(Math.round(z*10)+90001,19349663))>>>0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return(t^t>>>14)>>>0};
// 一面牆。nb 是窗戶格數，0 表示整片沒有窗戶
Bld.prototype.wall=function(f,y0,y1,c,uo=0,vo=0,nb){const[x,z,tx,tz,nx,nz,l]=f;if(nb===undefined)nb=Math.max(1,Math.round(l/3));this.quad([x,y0,z],[x+tx*l,y0,z+tz*l],[x+tx*l,y1,z+tz*l],[x,y1,z],[nx,0,nz],nb?[uo,vo,uo+nb/8,vo+(y1-y0)/28]:[0,-20,l/24,-20+(y1-y0)/28],c)};
Bld.prototype.walls=function(x0,y0,z0,x1,y1,z1,c,topB,uo=0,vo=0,topC,skip=0){const u=uo+hsh(x0,z0)%40;facesOf(x0,z0,x1,z1).forEach((f,i)=>{if(!(skip>>i&1))this.wall(f,y0,y1,c,u+i*9,vo)});if(topB)topB.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[0,0,1,1],topC||[.32,.32,.35])};
/* 一樓：面對馬路的牆分成剛剛好的幾間店，每間都是完整的、門都進得去；其他牆就是牆。lob 有值就在中間留一段大樓大門 */
function groundF(Q,x0,z0,x1,z1,y1,fs,c,so,lob=0){let j=Math.round(so*8);facesOf(x0,z0,x1,z1).forEach(f=>{const[x,z,tx,tz,nx,nz,l]=f;if(!fs.some(q=>q[0]===nx&&q[1]===nz)){Q.wall.wall(f,.15,y1,c,0,0,0);return}
  const seg=[];if(lob){const w=(l-lob)/2;seg.push([0,w],[w+lob,w]);Q.glass.wall([x+tx*w,z+tz*w,tx,tz,nx,nz,lob],.15,y1,lin('#e9eef0'),hsh(x,z)%30,0,2);const g=Q.glass,n=g.u.length;if(!Bld.mute){g.u[n-1]=g.u[n-3]=.125}if(BDI)BDI.lob.push([f,w,lob])}else{const n=Math.max(1,Math.round(l/SHOPW));for(let i=0;i<n;i++)seg.push([l*i/n,l/n])}
  const yt=Math.min(4.4,y1);for(const[a,w]of seg){const du=x+tx*(a+w*.79)+nx*.9,dv=z+tz*(a+w*.79)+nz*.9;if(!Bld.mute)for(let n=0;n<4&&doors.some(d=>d.k===j%8&&Math.abs(d.x-du)<10.5&&Math.abs(d.z-dv)<10.5);n++)j++;const k=j++%8,uv=shopUV(k),p=(u,y)=>[x+tx*u,y,z+tz*u];Q.shops.quad(p(a,.15),p(a+w,.15),p(a+w,yt),p(a,yt),[nx,0,nz],uv);if(y1>yt+.01)Q.wall.wall([x+tx*a,z+tz*a,tx,tz,nx,nz,w],yt,y1,c,0,0,0);if(Bld.mute)continue;if(BDI)BDI.gs.push([f,a,w,k]);const u=a+w*.79;doors.push({x:x+tx*u+nx*.9,z:z+tz*u+nz*.9,nx,nz,k})}});
 Q.plain.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[0,0,1,1],lin('#d8cdbc'))}
/* 高樓：五種形狀。同一個街區的四棟都不一樣 */
function towerKind(cx,cz){const a=Math.round((cx+175)/70),b=Math.round((cz+175)/70);return(hsh(a*70,b*70)%5+(cx>a*70-175?1:0)+(cz>b*70-175?2:0))%5}
function towerGeo(Q,cx,cz,s,h,st,TS,red){const ty=towerKind(cx,cz),H=hsh(cx,cz),P=BDI?BDI.P:[],q=s/2,pl=Q.plain,sw=H>>3&1,pk=(...a)=>lin(a[(H>>>5)%a.length]);h=4.8+3.5*Math.round((h-4.8)/3.5);
 const wl=lin(['#cdb694','#a07f6b','#9aa2a8','#b89a80','#7f8890'][H%5]),GC=lin(['#cfdade','#5f6c7a','#b4ccbc','#8f7660','#cfdade','#6a7f8c'][(H>>>4)%6]),W=lin('#c4c0b6'),G=lin('#8f9498'),D=lin('#3d4248');
 // 一塊：rect 是相對中心的範圍，swap 時 x、z 對調；mask 是不用畫的面
 const box=(k,x0,z0,x1,z1,y0,y1,c,mask=0,top=1)=>{if(sw){[x0,z0,x1,z1]=[z0,x0,z1,x1];mask=(mask&1?4:0)|(mask&2?8:0)|(mask&4?1:0)|(mask&8?2:0)}const a=[cx+x0,cz+z0,cx+x1,cz+z1],u=hsh(a[0]+y0,a[1])%40;facesOf(...a).forEach((f,i)=>{if(mask>>i&1)return;const nb=Math.round(f[6]/3);Q[k].wall(f,y0,y1,c,u+i*9,0,f[6]<2.4?0:nb);P.push([f,y0,y1,f[6]<2.4?0:nb,k])});if(top)pl.quad([a[0],y1,a[3]],[a[2],y1,a[3]],[a[2],y1,a[1]],[a[0],y1,a[1]],[0,1,0],[0,0,1,1],[.42,.42,.44])};
 const pb=(x0,y0,z0,x1,y1,z1,c)=>{if(sw)[x0,z0,x1,z1]=[z0,x0,z1,x1];pl.box(cx+x0,y0,cz+z0,cx+x1,y1,cz+z1,1,1,c,pl,0,0,c);pl.quad([cx+x0,y0,cz+z0],[cx+x1,y0,cz+z0],[cx+x1,y0,cz+z1],[cx+x0,y0,cz+z1],[0,-1,0],[0,0,1,1],c.map(v=>v*.6))};
 const ring=(x0,z0,x1,z1,y,t,w,c)=>{pb(x0,y,z0,x1,y+t,z0+w,c);pb(x0,y,z1-w,x1,y+t,z1,c);pb(x0,y,z0+w,x0+w,y+t,z1-w,c);pb(x1-w,y,z0+w,x1,y+t,z1-w,c)};
 const roofD=(x0,z0,x1,z1,y)=>{ring(x0,z0,x1,z1,y,1,.3,lin('#a9a59c'));const w=x1-x0,d=z1-z0;pb(x0+w*.3,y,z0+d*.3,x0+w*.3+w*.34,y+3,z0+d*.3+d*.36,W);if(BDI){const r=sw?[z0,x0,z1,x1]:[x0,z0,x1,z1],m=sw?[z0+d*.3,x0+w*.3,z0+d*.66,x0+w*.64]:[x0+w*.3,z0+d*.3,x0+w*.64,z0+d*.66];BDI.top=[cx+r[0],cz+r[1],cx+r[2],cz+r[3],y];BDI.rf=[[cx+m[0],cz+m[1],cx+m[2],cz+m[3]]]}};
 const name=(i,y,hh,fs)=>{if(!Q.names||Bld.mute)return;for(const[nx,nz]of fs){const w=hh*.94,o=q+.32,tx=nz,tz=-nx,x=cx+nx*o-tx*w/2,z=cz+nz*o-tz*w/2;Q.names.quad([x,y,z],[x+tx*w,y,z+tz*w],[x+tx*w,y+hh,z+tz*w],[x,y+hh,z],[nx,0,nz],BRDUV(912+i*208,206));const a=q+.06,b=q+.3,hw=w/2+.12,X0=nx?cx+Math.min(nx*a,nx*b):cx-hw,X1=nx?cx+Math.max(nx*a,nx*b):cx+hw,Z0=nz?cz+Math.min(nz*a,nz*b):cz-hw,Z1=nz?cz+Math.max(nz*a,nz*b):cz+hw;pl.box(X0,y-.12,Z0,X1,y+hh+.12,Z1,1,1,D,pl,0,0,D)}};
 if(BDI)BDI.tt=ty;
 if(ty===0){ // 玻璃辦公大樓：一層一層縮，樓頂有大框架
  let y=4.8,e=q;const S=st.map(f=>4.8+3.5*Math.round((h*f-4.8)/3.5));S.forEach((y1,i)=>{TS.push([y1,i*1.7]);box('glass',-e,-e,e,e,y,y1,GC);if(i<S.length-1)ring(-e,-e,e,e,y1,.7,.3,W);y=y1;e-=1.7});e+=1.7;roofD(-e+.3,-e+.3,e-.3,e-.3,h);for(const a of[-1,1])for(const b of[-1,1])pb(a*(e-.35)-.35,h,b*(e-.35)-.35,a*(e-.35)+.35,h+5.5,b*(e-.35)+.35,W);ring(-e,-e,e,e,h+4.9,.7,.7,W);red.push([cx,h+12,cz]);pb(-.15,h+3,-.15,.15,h+12,.15,lin('#c04a3a'))}
 else if(ty===1){ // 磁磚住宅大樓：兩邊凸出來，中間是陽台，樓頂有造型拱架
  const w=Math.round(s*.34/3)*3||6,d=1.9,m=q-w;TS.push([h,0]);const ub=lin(FBASE.tile),c2=pk('#c9b596','#96694f','#8b9398','#a98a70','#7d6257').map((v,i)=>v/ub[i]);box('tile',-q,-q,-m,q,4.8,h,c2,4);box('tile',m,-q,q,q,4.8,h,c2,8);box('balcony',-m,-q+d,m,q-d,4.8,h,W,12);for(const a of[-1,1]){const r=a<0?[-q,-q,-m,q]:[m,-q,q,q],A=sw?[cx+r[1],cz+r[0],cx+r[3],cz+r[2]]:[cx+r[0],cz+r[1],cx+r[2],cz+r[3]];Q.tile.wall(facesOf(...A)[sw?(a<0?0:1):(a<0?2:3)],4.8,h,c2,0,0,0)}
  roofD(-m,-q+d,m,q-d,h);for(const a of[-1,1]){ring(a<0?-q:m,-q,a<0?-m:q,q,h,1.1,.3,c2);const x0=a<0?-q+.5:m+.5,x1=a<0?-m-.5:q-.5;for(const z of[-q+.5,-q*.34,q*.34,q-.5]){pb(x0,h,z-.35,x0+.7,h+5,z+.35,W);pb(x1-.7,h,z-.35,x1,h+5,z+.35,W);pb(x0,h+5,z-.35,x1,h+5.7,z+.35,W)}pb(x0,h+5.7,-q+.15,x0+.7,h+6.2,q-.15,lin('#a8553f'));pb(x1-.7,h+5.7,-q+.15,x1,h+6.2,q-.15,lin('#a8553f'))}pb(-m,h+3.6,-1,m,h+4.3,1,lin('#a8553f'));red.push([cx,h+6.6,cz])}
 else if(ty===2){ // 飯店：下面寬、上面窄，最上面兩層是景觀餐廳，有大名字
  const yp=4.8+3.5*3,yt=h-7;TS.push([yp,0],[h,1.4]);box('strip',-q,-q,q,q,4.8,yp,wl);ring(-q,-q,q,q,yp,1,.3,W);box('strip',-q+2.2,-q+1.2,q-2.2,q-1.2,yp,yt,wl);pb(-q+.9,yt,-q+.3,q-.9,yt+.5,q-.3,W);box('glass',-q+1.3,-q+.7,q-1.3,q-.7,yt+.5,h,lin('#f2ead8'));pb(-q+.3,h,-q-.1,q-.3,h+.55,q+.1,W);roofD(-q+1.6,-q+1,q-1.6,q-1,h+.55);name(H%2,yp-3.1,2.5,Q.out);red.push([cx,h+5,cz])}
 else if(ty===3){ // 切角玻璃大樓：八個面，兩段往上縮，加尖塔
  const oc=(e,y0,y1,c,t)=>{const k=e*.38,p=[[-e+k,e],[e-k,e],[e,e-k],[e,-e+k],[e-k,-e],[-e+k,-e],[-e,-e+k],[-e,e-k]],u=hsh(cx+y0,cz)%40;for(let i=0;i<8;i++){const a=p[i],b=p[(i+1)%8],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,f=[cx+a[0],cz+a[1],tx,tz,-tz,tx,l],nb=Math.max(1,Math.round(l/3));if(t)pl.wall(f,y0,y1,c,0,0,0);else{Q.glass.wall(f,y0,y1,c,u+i*9,0,nb);P.push([f,y0,y1,nb,'glass'])}}for(const[a,b,c_]of[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,6],[0,6,7]]){const A=p[a],B=p[b],C=p[c_];pl.quad([cx+A[0],y1,cz+A[1]],[cx+B[0],y1,cz+B[1]],[cx+C[0],y1,cz+C[1]],[cx+C[0],y1,cz+C[1]],[0,1,0],[0,0,1,1],t?c:[.42,.42,.44])}};
  const y1=4.8+3.5*Math.round((h*.78-4.8)/3.5);TS.push([y1,0],[h,1.8]);oc(q,4.8,y1,GC);oc(q+.35,y1,y1+.9,W,1);oc(q-1.8,y1+.9,h,GC);oc(q-1.45,h,h+.9,W,1);oc(q*.45,h+.9,h+4.4,W,1);if(BDI){BDI.top=null}pb(-.5,h+4.4,-.5,.5,h+9,.5,W);pb(-.16,h+9,-.16,.16,h+17,.16,lin('#c04a3a'));red.push([cx,h+17.2,cz])}
 else{ // 雙塔：中間挖空，用兩段空橋接起來
  const yp=4.8+3.5*2,w=Math.round(s*.35/3)*3||6,m=q-w,b0=4.8+3.5*Math.round((h*.46-4.8)/3.5),t0=h-7;TS.push([h,0]);box('strip',-q,-q,q,q,4.8,yp,wl);ring(-q,-q,q,q,yp,1,.3,W);for(const a of[-1,1]){box('strip',a<0?-q:m,-q,a<0?-m:q,q,yp,h,wl,0);ring(a<0?-q:m,-q,a<0?-m:q,q,h,1,.3,W)}box('glass',-m,-q+1.6,m,q-1.6,b0,b0+7,lin('#e6eef2'),12);pb(-m,b0-.6,-q+1.3,m,b0,q-1.3,W);pb(-m,b0+7,-q+1.3,m,b0+7.5,q-1.3,lin('#6fa152'));box('glass',-m,-q+1,m,q-1,t0,h,lin('#e6eef2'),12);pb(-m,t0-.6,-q+.7,m,t0,q-.7,W);roofD(-q+.3,-q+.3,-m-.3,q-.3,h);pb(-m,h,-1.2,m,h+2.6,1.2,W);name(2,yp-2.9,2.3,Q.out);red.push([cx,h+4,cz])}
 return h}


function facade(kind){const S=512,B=8,F=8,bw=S/B,fh=S/F;
 const day=document.createElement('canvas'),nt=document.createElement('canvas');day.width=day.height=nt.width=nt.height=S;const g=day.getContext('2d'),e=nt.getContext('2d');
 const st={glass:['#7f97a3','#31505f'],balcony:['#d9cdbd','#48525c'],brick:['#a8614a','#3a4148'],strip:['#e6e4de','#3d4c58'],tile:['#c3a98c','#434a50']}[kind];
 g.fillStyle=st[0];g.fillRect(0,0,S,S);e.fillStyle='#000';e.fillRect(0,0,S,S);
 if(kind==='brick'||kind==='tile'){for(let y=0;y<S;y+=6)for(let x=(y/6%2)*6;x<S;x+=12){g.fillStyle=rnd()<.5?'#00000014':'#ffffff10';g.fillRect(x,y,11,5)}}
 for(let f=0;f<F;f++)for(let b=0;b<B;b++){const x=b*bw,y=f*fh,lit=rnd()<(kind==='glass'?.5:.42),lc=pick(['#ffd9a0','#ffc987','#ffe9c8','#ffb870','#d9ecff']);
  let r=[x+11,y+14,bw-22,fh-26];if(kind==='glass')r=[x+2,y+3,bw-4,fh-13];if(kind==='strip')r=[x,y+16,bw,fh-30];if(kind==='balcony')r=[x+7,y+10,bw-14,fh-22];
  const gr=g.createLinearGradient(0,r[1],0,r[1]+r[3]);gr.addColorStop(0,st[1]);gr.addColorStop(1,kind==='glass'?'#7f9fb0':'#75828c');g.fillStyle=gr;g.fillRect(...r);
  if(rnd()<.35&&kind!=='glass'){g.fillStyle='#e9e2d4aa';g.fillRect(r[0],r[1],r[2]*(.25+rnd()*.3),r[3])}
  g.fillStyle='#00000055';g.fillRect(r[0],r[1],r[2],3);g.fillStyle='#1a1e22';if(kind!=='glass')g.fillRect(r[0]+r[2]/2-1.5,r[1],3,r[3]);
  if(kind==='balcony'){g.fillStyle='#f0e7da';g.fillRect(x+2,y+fh-22,bw-4,16);g.fillStyle='#00000040';g.fillRect(x+2,y+fh-6,bw-4,5)}
  if(kind==='brick'){g.fillStyle='#d8c9b4';g.fillRect(r[0]-3,r[1]+r[3],r[2]+6,5)}
  if(lit){e.globalAlpha=.45+rnd()*.55;e.fillStyle=lc;e.fillRect(...r);e.globalAlpha=1;e.fillStyle='#0009';if(kind!=='glass')e.fillRect(r[0]+r[2]/2-1.5,r[1],3,r[3]);if(rnd()<.4)e.fillRect(r[0],r[1],r[2]*.4,r[3])}}
 const mk=(c,s)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
 const o={map:mk(day),emissiveMap:mk(nt),emissive:'#fff',emissiveIntensity:0,vertexColors:true};
 return facMat(kind,o)}

const SHOPS=[['阿海牛肉麵','#c8321f'],['星光茶飲','#e8a11c'],['落日書店','#2c5d63'],['浪花洗衣','#3a86a8'],['轉角咖啡','#6a4330'],['黑潮唱片','#2b2230'],['好日子便當','#d9591b'],['燈塔藥局','#2f8f6b']];
function shopTex(){const W=2048,H=256,w=W/8,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=W;a.height=b.height=H;const g=a.getContext('2d'),e=b.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,W,H);
 SHOPS.forEach(([n,c],i)=>{const x=i*w;g.fillStyle='#4b4642';g.fillRect(x,0,w,H);[g,e].forEach((k,q)=>{k.fillStyle=c;k.globalAlpha=q?.75:1;k.fillRect(x+6,10,w-12,62);k.globalAlpha=1;k.fillStyle='#fff6e3';k.font='900 40px "Noto Sans TC","PingFang TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n,x+w/2,43,w-30);
   const l=k.createLinearGradient(0,96,0,H);l.addColorStop(0,q?'#ffdf9e':'#8fa4ac');l.addColorStop(1,q?'#8a5a2a':'#39454c');k.fillStyle=l;k.fillRect(x+14,104,w-110,H-124);k.fillStyle='#2a2422';for(let s=0;s<3;s++)k.fillRect(x+14,140+s*36,w-110,4);for(let s=0;s<14;s++){k.fillStyle=pick(['#b8482f','#e0b04a','#4c7a74','#efe3cb']);k.fillRect(x+20+rnd()*(w-135),(q?0:0)+122+(rnd()*3|0)*36,10,18)}{const D=DOORS[i],dx=x+w-84;k.fillStyle=q?'#1a120c':D.t==='glass'?D.f:D.w;k.fillRect(dx,104,70,H-108);k.fillStyle=q?'#e6c284':D.g;for(const u of[5,37])k.fillRect(dx+u,111,28,D.t==='wood'?58:D.t==='slide'?104:130);k.fillStyle=q?'#1a120c':D.f;k.fillRect(dx+34,104,2,H-108)}});
  for(let s=0;s<8;s++){g.fillStyle=s%2?'#f3e8d2':c;g.fillRect(x+8+s*(w-16)/8,76,(w-16)/8,24)}});
 const mk=c=>{const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};return new T.MeshLambertMaterial({map:mk(a),emissiveMap:mk(b),emissive:'#fff',emissiveIntensity:.1})}
const SIGNS=['牛肉麵','茶飲','書店','咖啡','唱片','便當','藥局','旅社','電玩','豆花','相館','熱炒'];
function signTex(){return tex(1024,512,(g,W,H)=>{const w=W/12,cs=['#d23a24','#f0a81e','#1f6f78','#7a3f2a','#8e2f5a','#e2661f','#2b8a63','#3557a5','#c22f56','#efe0bd','#4a3a74','#cf2b1c'];SIGNS.forEach((s,i)=>{g.fillStyle=cs[i];g.fillRect(i*w,0,w,H);g.strokeStyle='#fff3da';g.lineWidth=5;g.strokeRect(i*w+7,7,w-14,H-14);g.fillStyle=i===9?'#5a2a1a':'#fff6e3';g.font='900 66px "Noto Sans TC","PingFang TC",sans-serif';g.textAlign='center';g.textBaseline='middle';[...s].forEach((c,k)=>g.fillText(c,i*w+w/2,H/2+(k-(s.length-1)/2)*(s.length>2?140:180)))})})}

function buildCity(scene){
 const kinds=['glass','balcony','brick','strip','tile'],mats=Object.fromEntries(kinds.map(k=>[k,facade(k)])),B=Object.fromEntries(kinds.map(k=>[k,new Bld()]));
 const NI=new T.Group(),NG=new T.Group();NG.add(NI);scene.add(NG);const plain=new Bld(),shops=new Bld(),signs=new Bld(),marks=new Bld(),grass=new Bld(),pave=new Bld(),glow=new Bld();
 const shopM=shopArt(),brdM=signArt(),names=new Bld(),signT=signTex(),signM=new T.MeshLambertMaterial({map:signT,emissiveMap:signT,emissive:'#fff',emissiveIntensity:.05});
 FACU.uRm.value=roomArt();seed=914242023;// 街道的排法跟以前一模一樣
 const trees=[],palms=[],lamps=[];
 const tints=['#ffffff','#f3e2cf','#d9e3e4','#ecd3c4','#dfe2d2','#f4ecd8'].map(lin);
 const solid=(x0,z0,x1,z1,h=6)=>solids.push([x0,z0,x1,z1,h]);
 function roof(x0,z0,x1,z1,y){const w=x1-x0,d=z1-z0,c=lin('#6e6c70');[[x0,z0,x1,z0+.35],[x0,z1-.35,x1,z1],[x0,z0,x0+.35,z1],[x1-.35,z0,x1,z1]].forEach(r=>plain.box(r[0],y,r[1],r[2],y+.9,r[3],1,1,c,plain,0,0,c));
  for(let i=0;i<2+rnd()*3;i++){const a=x0+1.5+rnd()*(w-5),b=z0+1.5+rnd()*(d-5),s=1+rnd()*1.6;const k=pick(['#b9bcc0','#8d9094','#c9c2b4']);plain.box(a,y,b,a+s,y+1+rnd()*1.4,b+s*.8,1,1,lin(k),plain,0,0,lin(k));if(BDI)BDI.rf.push([a,b,a+s,b+s*.8])}
  if(rnd()<.6){const a=x0+w*.3+rnd()*w*.3,b=z0+d*.3+rnd()*d*.3;tanks.push([a,y+2.4,b]);if(BDI)BDI.rf.push([a-1.2,b-1.2,a+1.2,b+1.2])}}
 const tanks=[];
 function building(...a){const[x0,z0,x1,z1,h,kind]=a;wreckable([B[kind],shops,plain,signs],x0,z0,x1,z1,h,()=>building_(...a))}
 function building_(x0,z0,x1,z1,h,kind,faces){const c=pick(tints),b=B[kind],base=4.4,uo=(rnd()*8|0)/8,vo=(rnd()*8|0)/8;
  const so=(rnd()*8|0)/8;BDI={t:0,kind,c,so,f:faces,sg:[],rf:[],gs:[],lob:[]};groundF({shops,wall:b,plain},x0-.12,z0-.12,x1+.12,z1+.12,base,faces,c,so);
  b.walls(x0,base,z0,x1,h,z1,c,plain,uo,vo);roof(x0,z0,x1,z1,h);solid(x0,z0,x1,z1,h);
  // 直式招牌
  if(h>12)for(const f of faces)if(rnd()<.8){const k=rnd()*12|0,y0=5.2+rnd()*2,H=4.6,u=k/12,uv=[u,0,u+1/12,1],o=1.15,W=1.15;const px=f[0]?(f[0]>0?x1:x0):x0+1+rnd()*(x1-x0-2),pz=f[1]?(f[1]>0?z1:z0):z0+1+rnd()*(z1-z0-2);BDI.sg.push([px,pz,f[0],f[1],y0,4.6,1.15]);
   if(f[0]){const a=px+f[0]*.1,b2=a+f[0]*W,l=Math.min(a,b2),r=Math.max(a,b2);signs.quad([l,y0,pz+.08],[r,y0,pz+.08],[r,y0+H,pz+.08],[l,y0+H,pz+.08],[0,0,1],uv);signs.quad([r,y0,pz-.08],[l,y0,pz-.08],[l,y0+H,pz-.08],[r,y0+H,pz-.08],[0,0,-1],uv)}
   else{const a=pz+f[1]*.1,b2=a+f[1]*W,l=Math.min(a,b2),r=Math.max(a,b2);signs.quad([px+.08,y0,r],[px+.08,y0,l],[px+.08,y0+H,l],[px+.08,y0+H,r],[1,0,0],uv);signs.quad([px-.08,y0,l],[px-.08,y0,r],[px-.08,y0+H,r],[px-.08,y0+H,l],[-1,0,0],uv)}}
  moreSigns(signs,x0,z0,x1,z1,h,faces)}
 function tower(cx,cz,s,h,out=[]){const st=[];wreckable([B.glass,B.strip,B.tile,B.balcony,shops,plain,names],cx-s/2,cz-s/2,cx+s/2,cz+s/2,4.8+3.5*Math.round((h-4.8)/3.5),()=>tower_(cx,cz,s,h,out,st),st)}
 function tower_(cx,cz,s,h,out,TS){/* 亂數照以前的順序用掉，街道才不會變 */const m0=Bld.mute,t0=tanks.length;Bld.mute=true;rnd();const c=pick(tints);rnd();const so=(rnd()*8|0)/8,st=rnd()<.6?[.62,.85,1]:[1];roof(cx-s/2,cz-s/2,cx+s/2,cz+s/2,h);Bld.mute=m0;tanks.length=t0;const q=s/2;
  BDI={t:1,c,so,f:out,TS,rf:[],gs:[],lob:[],P:[]};groundF({shops,wall:B.tile,glass:B.glass,plain},cx-q-.1,cz-q-.1,cx+q+.1,cz+q+.1,4.8,out,lin('#d9d2c6'),so,5.6);solid(cx-q,cz-q,cx+q,cz+q,4.8+3.5*Math.round((h-4.8)/3.5));towerGeo({...B,plain,names,out},cx,cz,s,h,st,TS,red)}
 const red=[],ponds=[];let wheelAt,garage;
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const cx=road(c)+35,cz=road(r)+35,k=PLAN[r][c],S=26,I=21.6;
  pave.box(cx-S,0,cz-S,cx+S,.15,cz+S,2,2,lin('#c9c0b4'),pave,0,0);// 人行道
  const n=pave.u.length;pave.u.splice(n-8,8,0,0,26,0,26,26,0,26);pave.c.splice(pave.c.length-12,12,...Array(4).fill(lin('#cfc5b6')).flat());
  const own=k==='Z'||k==='C'||k==='S'||k==='D',n0=solids.length,t0=tanks.length;if(own)Bld.mute=true;
  if(k==='M'||own){const w=I*2/3;for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(i===1&&j===1)continue;const x0=cx-I+i*w+(i?.0:0),z0=cz-I+j*w,f=[];if(i===0)f.push([-1,0]);if(i===2)f.push([1,0]);if(j===0)f.push([0,-1]);if(j===2)f.push([0,1]);building(x0+.05,z0+.05,x0+w-.05,z0+w-.05,4.4+3.5*(2+(rnd()*6|0)),pick(['balcony','brick','strip','tile','balcony']),f)}}
  if(own){Bld.mute=false;solids.length=n0;tanks.length=t0}
  if(k==='T')[-1,1].forEach(i=>[-1,1].forEach(j=>tower(cx+i*11.2,cz+j*11.2,17+rnd()*3,40+rnd()*62,[[i,0],[0,j]])));
  if(k==='P'){grass.flat(cx-I,cz-I,cx+I,cz+I,.2,lin('#6f9a4d'),[0,0,10,10]);plain.flat(cx-1.6,cz-I,cx+1.6,cz+I,.23,lin('#dcc9a6'));plain.flat(cx-I,cz-1.6,cx+I,cz+1.6,.235,lin('#dcc9a6'));for(let i=0;i<20;i++){const x=cx+(rnd()*2-1)*19,z=cz+(rnd()*2-1)*19;if(Math.abs(x-cx)>3.4&&Math.abs(z-cz)>3.4&&Math.hypot(x-cx-9,z-cz-9)>7)trees.push([x,z,1.1+rnd()*.7])}ponds.push([cx+9,cz+9])}
  if(k==='L'){// 地標：落日塔
   let q=13,y=.15;solid(cx-13,cz-13,cx+13,cz+13,135);BDI={gs:[],lob:[]};groundF({shops,wall:B.strip,plain},cx-13.1,cz-13.1,cx+13.1,cz+13.1,5.5,[[1,0],[-1,0],[0,1],[0,-1]],lin('#e6d9c4'),0);if(!Bld.mute)XB.push({x0:cx-13.1,z0:cz-13.1,x1:cx+13.1,z1:cz+13.1,h:5.5,D:{t:4,gs:BDI.gs,lob:[]}});BDI=null;y=5.5;for(let i=0;i<9;i++){const h=14.4;B.glass.box(cx-q+1,y,cz-q+1,cx+q-1,y+h,cz+q-1,24,28,lin('#ffd9b8'),plain,0,0);plain.box(cx-q,y+h-1.1,cz-q,cx+q,y+h,cz+q,1,1,lin('#e9c08a'),plain,0,0,lin('#e9c08a'));glow.box(cx-q-.05,y+h-1.3,cz-q-.05,cx+q+.05,y+h-1.12,cz+q+.05);y+=h;q-=1.05}plain.box(cx-.5,y,cz-.5,cx+.5,y+26,cz+.5,1,1,lin('#e9c08a'));red.push([cx,y+26.4,cz])}
  if(k==='F'){plain.flat(cx-I,cz-I,cx+I,cz+I,.2,lin('#e3cfae'));for(let i=0;i<8;i++)glow.box(cx-20+i*5.5,2.6,cz+18,cx-17+i*5.5,2.75,cz+20);for(let i=0;i<7;i++){const x=cx-20+i*5.8,c2=lin(['#d8452f','#f0b23a','#2f8790'][i%3]);plain.box(x,.2,cz+17,x+4,2.6,cz+20.5,1,1,lin('#f2e6cf'));plain.box(x-.3,2.6,cz+16.2,x+4.3,3,cz+20.9,1,1,c2,plain,0,0,c2);solid(x,cz+17,x+4,cz+20.5)}solid(cx-6,cz-3,cx+6,cz+3,46);wheelAt=[cx,cz]}
  if(k==='G'){building(cx+2,cz-I,cx+I,cz+I,13,'strip',[]);garage=[cx,cz]}
  // 行道樹與路燈
  for(const s of[-1,1])for(let i=-1.5;i<=1.5;i+=1){if(k!=='P'||1){trees.push([cx+i*12,cz+s*24.4,.75+rnd()*.25]);trees.push([cx+s*24.4,cz+i*12,.75+rnd()*.25])}}
  for(const s of[-1,1])for(const i of[-6,18]){lamps.push([cx+i*s,cz+s*25.4,0,s]);lamps.push([cx+s*25.4,cz-i*s,s,0])}
 }
 // 外圈人行道、護欄、棕櫚
 const E=HALF+RW,E2=E+7;[[-E2,-E2,E2,-E],[-E2,E,-149,E2],[-131,E,131,E2],[149,E,E2,E2],[-E2,-E,-E,E],[E,-E,E2,E]].forEach(r=>{pave.box(r[0],-3,r[1],r[2],.15,r[3],2,2,lin('#b7ada0'),pave,0,0,lin('#cfc5b6'))});
 for(let i=-E2;i<E2;i+=2.4)if(Math.abs(i)>9)[-1,1].forEach(s=>{if(s<0||Math.abs(Math.abs(i)-140)>11.4)plain.box(i,.15,s*E2-.08,i+.1,1.15,s*E2+.08,1,1,lin('#eee8dc'));plain.box(s*E2-.08,.15,i,s*E2+.08,1.15,i+.1,1,1,lin('#eee8dc'))});
 [-1,1].forEach(s=>[.6,1.12].forEach(y=>[[-E2,-9],[9,E2]].forEach(([a,b])=>{(s<0?[[a,b]]:a<0?[[-E2,-151.4],[-128.6,-9]]:[[9,128.6],[151.4,E2]]).forEach(([a,b])=>plain.box(a,y,s*E2-.06,b,y+.08,s*E2+.06,1,1,lin('#eee8dc'),plain,0,0,lin('#eee8dc')));plain.box(s*E2-.06,y,a,s*E2+.06,y+.08,b,1,1,lin('#eee8dc'),plain,0,0,lin('#eee8dc'))})));
 for(let i=-E+6;i<E;i+=14)if(Math.abs(i)>11)[-1,1].forEach(s=>{if(s<0||Math.abs(Math.abs(i)-140)>12.5)palms.push([i,s*(E+3)]);palms.push([s*(E+3),i])});
 // 路面標線
 const Y=.03,wh=lin('#e9e6dd'),ye=lin('#e8ae2c');const mk=(ax,c,a0,a1,o0,o1,col)=>ax?marks.flat(c+o0,a0,c+o1,a1,Y,col):marks.flat(a0,c+o0,a1,c+o1,Y,col);
 for(let i=0;i<=N;i++)for(let j=0;j<N;j++)for(const ax of[0,1]){const c=road(i),a=road(j)+RW,b=road(j+1)-RW;
  mk(ax,c,a+5.6,b-5.6,-.28,-.14,ye);mk(ax,c,a+5.6,b-5.6,.14,.28,ye);[-8.5,8.35].forEach(o=>mk(ax,c,a+5,b-5,o,o+.15,wh));
  for(let s=a+7;s<b-8;s+=8)[-4.27,4.12].forEach(o=>mk(ax,c,s,s+3.6,o,o+.15,wh));
  [a+1.2,b-4.2].forEach(s=>{for(let o=-8;o<8;o+=1.15)mk(ax,c,s,s+3,o,o+.6,wh)});
  // 停止線：靠右行駛
  if(ax){mk(ax,c,b-5.3,b-4.9,-8.3,-.3,wh);mk(ax,c,a+4.9,a+5.3,.3,8.3,wh)}else{mk(ax,c,b-5.3,b-4.9,.3,8.3,wh);mk(ax,c,a+4.9,a+5.3,-8.3,-.3,wh)}}
 const out={};
 const asT=tex(512,512,(g,W,H)=>{g.fillStyle='#4a494e';g.fillRect(0,0,W,H);for(let i=0;i<26000;i++){g.fillStyle=pick(['#ffffff12','#00000022','#00000018','#ffffff0a']);g.fillRect(Math.random()*W,Math.random()*H,2,2)}g.strokeStyle='#00000030';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();let x=Math.random()*W,y=Math.random()*H;for(let k=0;k<9;k++){g.lineTo(x,y);x+=Math.random()*50-25;y+=Math.random()*50-20}g.stroke()}},true);asT.repeat.set(44,44);
 const asphM=new T.MeshStandardMaterial({map:asT,color:'#a9a9b0',roughness:.78,metalness:0,envMapIntensity:.5}),asphalt=new T.Mesh(new T.PlaneGeometry(E*2,E*2),asphM);asphalt.rotation.x=-Math.PI/2;asphalt.receiveShadow=true;scene.add(asphalt);
 const paveT=rectTex(128,128,(g,W)=>{g.fillStyle='#fff';g.fillRect(0,0,W,W);g.strokeStyle='#0000002e';g.lineWidth=3;for(let i=0;i<=2;i++){g.strokeRect(i*64,0,64,64);g.strokeRect(i*64-32,64,64,64)}for(let i=0;i<500;i++){g.fillStyle='#0000000d';g.fillRect(Math.random()*W,Math.random()*W,3,3)}},true);
 const grT=rectTex(256,256,(g,W)=>{g.fillStyle='#fff';g.fillRect(0,0,W,W);for(let i=0;i<9000;i++){g.fillStyle=pick(['#00000020','#ffffff40','#5a7a3030']);g.fillRect(Math.random()*W,Math.random()*W,2,5)}},true);
 const paveM=new T.MeshLambertMaterial({vertexColors:true,map:paveT}),grM=new T.MeshLambertMaterial({vertexColors:true,map:grT});kinds.forEach(k=>scene.add(B[k].mesh(mats[k])));scene.add(names.mesh(brdM),shops.mesh(shopM),signs.mesh(signM),plain.mesh(new T.MeshLambertMaterial({vertexColors:true})),grass.mesh(grM,false),pave.mesh(paveM,false),marks.mesh(new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),false));
 const glowM=new T.MeshBasicMaterial({color:'#ffce85',toneMapped:false});scene.add(glow.mesh(glowM,false));
 const inst=(g,m,n,f,sh=true,keep=false,ro=0,ref)=>{const o=new InstG(g,m,n,f,sh,ro);if(ref)for(let i=0;i<n;i++)ref[i]=o.map[i];NI.add(o);return o};
 const vc=o=>new T.MeshLambertMaterial({vertexColors:true,...o});
 // 樹
 const ico=(r,d)=>{const g=new T.IcosahedronGeometry(r,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*6+y*5)*Math.cos(z*6)+.05*Math.sin(y*15+x*11);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<p.count;i++){const x=nn.getX(i)*.35+p.getX(i)/r,y=nn.getY(i)*.35+p.getY(i)/r,z=nn.getZ(i)*.35+p.getZ(i)/r,l=Math.hypot(x,y,z);nn.setXYZ(i,x/l,y/l,z/l)}return g};
 const treeG=merge([[new T.CylinderGeometry(.11,.17,2.6,7),'#6a4a36',M4(0,1.3,0)],[ico(1.35,2),'#4f7f3c',M4(0,3.5,0)],[ico(.95,1),'#5f9247',M4(.8,3.0,.3)],[ico(.9,1),'#457236',M4(-.75,2.95,-.35)],[ico(.8,1),'#6fa152',M4(.1,4.35,-.1)]]);
 const treeL=merge([[new T.CylinderGeometry(.11,.17,2.6,5),'#6a4a36',M4(0,1.3,0)],[ico(1.35,1),'#4f7f3c',M4(0,3.5,0)],[ico(.95,0),'#5f9247',M4(.8,3.0,.3,0,0,0,1.08,1.08,1.08)],[ico(.9,0),'#457236',M4(-.75,2.95,-.35,0,0,0,1.08,1.08,1.08)],[ico(.8,0),'#6fa152',M4(.1,4.35,-.1,0,0,0,1.08,1.08,1.08)]]);
 const TR=[],LR=[],PR_=[],KR=[],KR2=[],QR=[];for(let i=trees.length-1;i>=0;i--)if(onKiosk(trees[i][0],trees[i][1])||trees[i][0]>150&&trees[i][0]<151&&trees[i][1]>16&&trees[i][1]<30)trees.splice(i,1);inst(treeG,vc(),trees.length,(i,o)=>{const[x,z,s]=trees[i];o.setMatrixAt(i,M4(x,.1,z,0,i*2.4,0,s,s,s));o.setColorAt(i,new T.Color().setHSL(.0+.02*(i%5),.15,.86+.06*(i%3)))},true,false,0,TR).low(treeL,110);trees.forEach((q,i)=>WRK.it.push({k:'tree',x:q[0],z:q[1],y:.1,s:q[2],a:i*2.4,r:[TR[i]],q}));
 const leaf=()=>{const g=new T.PlaneGeometry(.62,2.9,2,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=(p.getY(i)+1.45)/2.9,x=p.getX(i)*Math.sin(Math.PI*Math.min(.97,f*.85+.12));p.setXYZ(i,x,.75*Math.sin(f*2.3)-f*f*1.1-Math.abs(x)*.5,f*2.7)}g.computeVertexNormals();return g};
 const pp=[];for(let i=0;i<6;i++)pp.push([new T.CylinderGeometry(.15-.008*i,.17-.008*i,1.25,8),i%2?'#9b7a5c':'#8a6b50',M4(.03*i*i*.5,.6+i*1.2,0,0,0,-.03*i)]);for(let i=0;i<10;i++)pp.push([leaf(),i%2?'#5d8f45':'#4b7d3c',M4(.45,7.1,0,0,i*.628+.1*(i%3))]);
 const palmG=merge(pp),palmM=vc({side:T.DoubleSide});inst(palmG,palmM,palms.length,(i,o)=>{const s=.9+.25*Math.sin(i*5);o.setMatrixAt(i,M4(palms[i][0],.1,palms[i][1],0,i*1.9,0,s,s,s))});
 const tankG=new T.CylinderGeometry(1.1,1.1,1.9,14),tankM=new T.MeshLambertMaterial({color:'#c9ccd0'});inst(tankG,tankM,tanks.length,(i,o)=>o.setMatrixAt(i,M4(...tanks[i])),true,false,0,KR);
 inst(new T.BoxGeometry(1.5,1.4,1.5),new T.MeshLambertMaterial({color:'#77797e'}),tanks.length,(i,o)=>o.setMatrixAt(i,M4(tanks[i][0],tanks[i][1]-1.7,tanks[i][2])),true,false,0,KR2);tanks.forEach((q,i)=>WRK.tk.push({x:q[0],z:q[2],r:[KR[i],KR2[i]]}));
 // 路燈
 const lampG=merge([[new T.CylinderGeometry(.06,.1,7.4,8),'#3b3f44',M4(0,3.7,0)],[new T.CylinderGeometry(.04,.05,2.3,8),'#3b3f44',M4(0,7.5,1.05,Math.PI/2-.12)],[new T.BoxGeometry(.28,.1,.7),'#2c3035',M4(0,7.6,2.2)]]);
 const ang=l=>Math.atan2(l[2],l[3]);inst(lampG,vc(),lamps.length,(i,o)=>o.setMatrixAt(i,M4(lamps[i][0],.1,lamps[i][1],0,ang(lamps[i]))),true,false,0,LR);
 const dotT=softTex(128,128,[255,255,255],(x,y)=>{const r=Math.hypot(x-64,y-64)/64,S=[[0,1],[.25,.565],[.6,.133],[1,0]];for(let i=1;i<4;i++)if(r<S[i][0])return S[i-1][1]+(S[i][1]-S[i-1][1])*(r-S[i-1][0])/(S[i][0]-S[i-1][0]);return 0});
 const poolM=new T.MeshBasicMaterial({map:dotT,color:'#ffb765',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const pl=new T.PlaneGeometry(17,17);pl.rotateX(-Math.PI/2);
 // 路燈照在地上的光：人行道一片、馬路一片，都貼著地面，不會蓋到車子和人的下半部
 const poolS=(()=>{const g=new T.BufferGeometry(),A=8.5,c=-3.6,p=[],u=[];for(const[a,b,y]of[[-A,c,.18],[c,A,.045]])for(const[x,z]of[[-A,a],[-A,b],[A,b],[-A,a],[A,b],[A,a]]){p.push(x,y,z);u.push((x+A)/17,(z+A)/17)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));return g})();
 inst(poolS,poolM,lamps.length,(i,o)=>o.setMatrixAt(i,M4(lamps[i][0]+lamps[i][2]*4.2,0,lamps[i][1]+lamps[i][3]*4.2,0,ang(lamps[i]))),false,false,2,PR_);
 const pts=(arr,col,size)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));const m=new T.PointsMaterial({map:dotT,color:col,size,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0});const p=new T.Points(g,m);p.frustumCulled=false;scene.add(p);m.userData.p=p;return m};
 const lampGlow=pts(lamps.flatMap(l=>[l[0]+l[2]*2.2,7.55,l[1]+l[3]*2.2]),'#ffc987',3.2),redM=pts(red.flat(),'#ff3a2a',7);
 lamps.forEach((l,i)=>WRK.it.push({k:'lamp',x:l[0],z:l[1],y:.1,s:1,a:ang(l),r:[LR[i],PR_[i]],pt:[lampGlow.userData.p,i]}));red.forEach((q,i)=>WRK.red.push({x:q[0],z:q[2],pt:[redM.userData.p,i]}));
 // 摩天輪
 const fw=new T.Group(),cab=[];const[wx,wz]=wheelAt;fw.position.set(wx,25,wz);scene.add(fw);const stl=new T.MeshLambertMaterial({color:'#f2ede2'}),rimM=new T.MeshBasicMaterial({color:'#ffb35c',toneMapped:false}),wheelR=new T.Group();fw.add(wheelR);
 [-1.4,1.4].forEach(z=>{const m=new T.Mesh(new T.TorusGeometry(20,.22,8,80),stl);m.position.z=z;wheelR.add(m);const l=new T.Mesh(new T.TorusGeometry(19.4,.1,6,80),rimM);l.position.z=z*1.1;wheelR.add(l);const sp=[];for(let i=0;i<16;i++)sp.push([new T.CylinderGeometry(.07,.07,20,5),'#fff',new T.Matrix4().makeRotationZ(i*Math.PI/8).multiply(M4(0,10,0))]);const s=new T.Mesh(merge(sp),stl);s.position.z=z;wheelR.add(s)});
 for(let i=0;i<16;i++){const c=new T.Mesh(new T.CapsuleGeometry(1.0,.7,4,12),new T.MeshLambertMaterial({color:['#d8452f','#f0b23a','#2f8790','#f2e6cf'][i%4],emissive:'#ff9a50',emissiveIntensity:0}));fw.add(c);cab.push(c)}
 const legs=[];[-3.4,3.4].forEach(z=>[-1,1].forEach(s=>legs.push([new T.CylinderGeometry(.35,.45,27,8),'#fff',M4(s*5,-12.3,z,0,0,s*.4)])));legs.push([new T.CylinderGeometry(.8,.8,8,16),'#fff',M4(0,0,0,Math.PI/2)]);fw.add(new T.Mesh(merge(legs),stl));fw.traverse(o=>o.castShadow=true);
 // 水池、海、遠山
 const nrm=tex(256,256,(g,W)=>{const d=g.createImageData(W,W),h=(x,y)=>{let v=0;[[1,2,.9],[3,-1,.5],[-2,5,.35],[6,3,.22],[-5,8,.16],[11,-7,.1]].forEach(([a,b,k],i)=>v+=k*Math.sin((a*x+b*y)/W*Math.PI*2+i*1.7));return v};for(let y=0;y<W;y++)for(let x=0;x<W;x++){const a=(h(x+1,y)-h(x-1,y))*5,b=(h(x,y+1)-h(x,y-1))*5,l=Math.hypot(a,b,1),i=(y*W+x)*4;d.data[i]=128-a/l*127;d.data[i+1]=128-b/l*127;d.data[i+2]=128+127/l;d.data[i+3]=255}g.putImageData(d,0,0)},true);nrm.encoding=T.LinearEncoding;nrm.repeat.set(260,260);
 const seaM=new T.MeshStandardMaterial({color:'#1c5b6b',roughness:.16,metalness:.35,side:T.DoubleSide,normalMap:nrm,normalScale:new T.Vector2(.36,.36),envMapIntensity:1.2}),sea=new T.Mesh(new T.CircleGeometry(2600,72),seaM);sea.rotation.x=-Math.PI/2;sea.position.set(0,-2.4,180);scene.add(sea);
 ponds.forEach(([x,z])=>{const m=new T.Mesh(new T.CircleGeometry(5.6,36),new T.MeshStandardMaterial({color:'#2f7f86',roughness:.08,metalness:.3}));m.rotation.x=-Math.PI/2;m.position.set(x,.26,z);scene.add(m);const r=new T.Mesh(new T.TorusGeometry(5.7,.28,6,40),new T.MeshLambertMaterial({color:'#b8ab98'}));r.rotation.x=Math.PI/2;r.position.set(x,.24,z);scene.add(r)});
 const hillM=[];[[2300,300,'#7d8ea6'],[1800,170,'#5f7488']].forEach(([R0,H,c],k)=>{const P=[],I=[],n=180;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,g=Math.max(0,Math.sin(a*2+k*2)*.6+.45),h=H*g*(.55+.25*Math.sin(a*9+k)+.14*Math.sin(a*23)+.08*Math.sin(a*51+k*3));P.push(Math.sin(a)*R0,-4,Math.cos(a)*R0,Math.sin(a)*R0,Math.max(-4,h),Math.cos(a)*R0);if(i<n){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false});{const o=new T.Mesh(g,m);o.position.z=180;scene.add(o)}hillM.push([m,k?.42:.66])});
 // 紅綠燈
 const nodes=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)nodes.push([i,j]);
 const DIR=[[1,0],[0,1],[-1,0],[0,-1]],tl=[];nodes.forEach(([i,j])=>DIR.forEach((d,k)=>{const pi=i-d[0],pj=j-d[1];if(pi<0||pj<0||pi>N||pj>N)return;tl.push([i,j,k])}));
 // 對車流來說，燈在路口對面的右側，面向來車（local -z）
 const tm=tl.map(([i,j,k])=>{const d=DIR[k],rx=-d[1],rz=d[0];return new T.Matrix4().makeRotationY(Math.atan2(d[0],d[1])).setPosition(road(i)+d[0]*10.2+rx*9.9,.1,road(j)+d[1]*10.2+rz*9.9)});
 const pg2=merge([[new T.CylinderGeometry(.09,.13,6.2,8),'#3a3d40',M4(0,3.1,0)],[new T.CylinderGeometry(.06,.08,5.6,8),'#3a3d40',M4(2.8,6,0,0,0,Math.PI/2)],[new T.BoxGeometry(1.75,.62,.3),'#17191b',M4(5,6,0)],[new T.BoxGeometry(1.95,.8,.05),'#e9b93a',M4(5,6,.12)]]);
 inst(pg2,vc(),tl.length,(i,o)=>o.setMatrixAt(i,tm[i]),true,false,0,QR);
 const bulbs=inst(new T.SphereGeometry(.2,9,6),new T.MeshBasicMaterial({toneMapped:false}),tl.length*3,(i,o)=>{o.setMatrixAt(i,tm[i/3|0].clone().multiply(M4(5+(i%3-1)*.55,6,-.13,0,0,0,1,1,.5)));o.setColorAt(i,new T.Color('#222'))},false,true);
 tl.forEach((q,i)=>{const e=tm[i].elements;WRK.it.push({k:'pole',x:e[12],z:e[14],y:.1,s:1,a:Math.atan2(e[8],e[0]),r:[QR[i],[bulbs,i*3],[bulbs,i*3+1],[bulbs,i*3+2]]})});
 const LC=[['r','#ff2a1c','#2c0806'],['y','#ffb31a','#2b2006'],['g','#2cf08c','#06281a']].map(([k,a,b])=>[k,new T.Color(a),new T.Color(b)]);let lastSig='';
 const signal=(i,j,axis,t)=>{if(j===7)return'g';const c=(t+((i+j)%2)*9)%18,a=axis?(c+9)%18:c;return a<7?'g':a<8.4?'y':'r'};
 return{treeG,asphM,paveM,grM,tankG,tankM,lampG,poolG:pl,poolS,poleG:pg2,LC,nightK:0,NI,doors,trees,sea,palmMesh:(n,f)=>{const o=new InstG(palmG,palmM,n,f);scene.add(o);return o},mats,shopM,brdM,signM,poolM,lampGlow,redM,seaM,nrm,hillM,glowM,rimM,cab,garage,dotT,signal,DIR,
  tick(dt,t){wheelR.rotation.z=t*.06;cab.forEach((c,i)=>{const a=t*.06+i*Math.PI/8;c.position.set(Math.cos(a)*20,Math.sin(a)*20-1.3,0)});nrm.offset.set(t*.004,t*.0026);
   const key=signal(0,0,0,t)+signal(0,0,1,t)+signal(0,1,0,t)+signal(0,1,1,t);if(key!==lastSig){lastSig=key;tl.forEach(([i,j,k],n)=>{const s=signal(i,j,k%2,t);LC.forEach(([q,a,b],m)=>bulbs.setColorAt(n*3+m,q===s?a:b))});bulbs.instanceColor.needsUpdate=true}}}
}
