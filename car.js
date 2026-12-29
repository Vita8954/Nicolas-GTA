/* 夜鷺 GT：車身由一片片橫切面放樣而成，細節（進氣口、門縫、頭燈）在著色器裡用車身座標畫上去 */
const T=THREE;
T.ColorManagement.legacyMode=false;
// 查表並平滑內插：tab=[[z,值],...] 由小到大
function curve(tab){return z=>{let i=0;while(i<tab.length-2&&z>tab[i+1][0])i++;const a=tab[Math.max(0,i-1)],b=tab[i],c=tab[i+1],d=tab[Math.min(tab.length-1,i+2)];
 const t=Math.max(0,Math.min(1,(z-b[0])/(c[0]-b[0]))),L=c[0]-b[0],m1=i?(c[1]-a[1])/(c[0]-a[0])*L:c[1]-b[1],m2=i<tab.length-2?(d[1]-b[1])/(d[0]-b[0])*L:c[1]-b[1],t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[1]+(t3-t2)*m2}}
function loft({z0,z1,nz,nv,w,h,b,n,bend}){const P=[],A=[],I=[],q=[0,0,0];
 for(let i=0;i<=nz;i++){const z=z0+(z1-z0)*i/nz,W=w(z),H=h(z),B=b(z);
  for(let j=0;j<=nv;j++){const t=j/nv*2-1,a=t*Math.PI/2,s=Math.sin(a),c=Math.cos(a),r=(Math.abs(s)**n+Math.abs(c)**n)**(-1/n);q[0]=W*r*s;q[1]=B+(H-B)*r*c;q[2]=z;bend&&bend(q,t);P.push(...q);A.push(t)}}
 for(let i=0;i<nz;i++)for(let j=0;j<nv;j++){const k=i*(nv+1)+j,l=k+nv+1;I.push(k,l,k+1,l,l+1,k+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aT',new T.Float32BufferAttribute(A,1));g.setIndex(I);g.computeVertexNormals();return g}
// 合併多個幾何體，順便上頂點色
function merge(list){const P=[],N=[],U=[],C=[],c=new T.Color();
 for(const[g0,col,mx]of list){const g=g0.index?g0.toNonIndexed():g0.clone();if(mx)g.applyMatrix4(mx);const n=g.attributes.position.count;col&&c.set(col);const vc=col?null:g.attributes.color;
  for(const[k,arr]of[['position',P],['normal',N]]){const a=g.attributes[k].array;for(let i=0;i<a.length;i++)arr.push(a[i])}
  const u=g.attributes.uv;for(let i=0;i<n;i++){U.push(u?u.getX(i):0,u?u.getY(i):0);vc?C.push(vc.getX(i),vc.getY(i),vc.getZ(i)):C.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]].forEach(([k,a,s])=>g.setAttribute(k,new T.Float32BufferAttribute(a,s)));return g}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
function tex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const g2=(x,s)=>Math.exp(-(x*x)/(s*s)),sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const FZ=1.36,RZ=-1.3,WR=.335;

