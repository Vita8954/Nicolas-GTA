/* 電線桿和電線、遠山上的燈 */
function setupExtra(scene,city){const T=THREE,C=(s)=>new T.Color(s),out={},FL=[];
 /* ---------- 電線桿：水泥桿、橫擔、變壓器、底下黃黑條 ---------- */
 const H=9.1,L=[[new T.CylinderGeometry(.115,.17,H,8,1,true),'#9d9a92',M4(0,H/2,0)],[new T.BoxGeometry(1.9,.10,.10),'#5d5f60',M4(0,8.55,.08)],[new T.BoxGeometry(1.5,.09,.09),'#5d5f60',M4(0,7.75,.08)]];
 for(let i=0;i<3;i++)L.push([new T.CylinderGeometry(.176-.002*i,.178-.002*i,.20,8,1,true),i%2?'#1c1c1e':'#e3b322',M4(0,.72+i*.20,0)]);for(const x of[-.85,-.05,.85])L.push([new T.CylinderGeometry(.035,.055,.16,5,1,true),'#c9c2b6',M4(x,8.68,.08)]);for(const x of[-.65,.65])L.push([new T.CylinderGeometry(.03,.045,.12,5,1,true),'#c9c2b6',M4(x,7.85,.08)]);
 const gA=merge(L),gB=merge([...L,[new T.CylinderGeometry(.25,.25,.72,10),'#7f868a',M4(.34,7.05,.02)],[new T.CylinderGeometry(.27,.27,.05,10),'#6b7275',M4(.34,7.43,.02)],[new T.BoxGeometry(.42,.06,.1),'#5d5f60',M4(.2,7.0,.02)],[new T.BoxGeometry(.30,.42,.20),'#a9aaa4',M4(0,1.95,.24)]]);out.epG=gA;
 const IT=new Map(),key=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);for(const q of WRK.it){const k=key(q.x,q.z);IT.has(k)?IT.get(k).push(q):IT.set(k,[q])}
 const clear=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of IT.get(key(x+a*16,z+b*16))||[])if(Math.hypot(q.x-x,q.z-z)<1.7)return false;return !solids.some(s=>x>s[0]-.7&&x<s[2]+.7&&z>s[1]-.7&&z<s[3]+.7)&&!doors.some(d=>Math.hypot(d.x+d.nx*.9-x,d.z+d.nz*.9-z)<1.5)&&!onKiosk(x,z)&&deckGap(x,z)>11};
 // 沿著幾條路的同一邊，兩棵樹中間放一根
 const P=[],runs=[],R=i=>i*70-210,run=(ax,c,a,b)=>{let pr=null;const r=[];for(let j=Math.ceil((a-60)/70);j*70+17<b;j++)for(const e of[23,47]){const o=j*70+e;if(o<a||o>b)continue;const x=ax?c:o,z=ax?o:c;if(!clear(x,z))continue;const q={x,z,ax,i:P.length,w:[]};P.push(q);r.push(q)}if(r.length>1)runs.push(r)};
 for(const[i,s]of[[1,1],[3,-1],[5,-1]])run(1,R(i)+s*9.95,R(0)+12,R(6)-12);for(const[j,s]of[[2,1],[4,-1]])run(0,R(j)+s*9.95,R(0)+12,R(6)-12);
 for(const[i,s]of[[-5,1],[-3,-1],[-1,1],[1,-1],[3,1],[6,-1]])run(1,R(i)+s*9.95,362,758);for(const[j,s]of[[10,1],[12,-1]])run(0,R(j)+s*9.95,-628,278);
 const pm=new T.MeshLambertMaterial({vertexColors:true}),pick=k=>P.filter(q=>(q.i%3===1)===k);
 for(const k of[false,true]){const A=pick(k);const o=new InstG(k?gB:gA,pm,A.length,(i,t)=>t.setMatrixAt(i,M4(A[i].x,.1,A[i].z,0,A[i].ax?0:Math.PI/2)),true,0,210);scene.add(o);A.forEach((q,i)=>{q.it={k:'ep',x:q.x,z:q.z,y:.1,s:1,a:q.ax?0:Math.PI/2,r:[o.map[i]],wr:[]};WRK.it.push(q.it)})}
 // 電線：中間會垂下來
 const wm=new T.LineBasicMaterial({color:'#17181b',transparent:true,opacity:.8});
 for(const r of runs){const v=[];const sp=[];for(let n=0;n+1<r.length;n++){const a=r[n],b=r[n+1],d=Math.hypot(a.x-b.x,a.z-b.z);if(d>62||deckGap((a.x+b.x)/2,(a.z+b.z)/2)<11)continue;const s0=v.length/3,N=7;for(const[o,y,g,t]of[[-.85,8.75,.5,0],[-.05,8.75,.55,0],[.85,8.75,.5,0],[-.65,7.9,.7,0],[.65,7.9,.62,0],[.1,6.4,.9,0],[.1,6.25,1.05,0]])for(let k=0;k<N;k++)for(const q of[k,k+1]){const f=q/N,x=a.x+(b.x-a.x)*f+(a.ax?o:0),z=a.z+(b.z-a.z)*f+(a.ax?0:o);v.push(x,y+.1-g*(d/23)*4*f*(1-f)*.75,z)}sp.push([a,b,s0,v.length/3-s0])}
  // 從桿子拉到旁邊房子的線
  for(const q of r)if(q.i%2===0){const s=q.ax?Math.sign(q.x-(Math.round((q.x+210)/70)*70-210)):Math.sign(q.z-(Math.round((q.z+210)/70)*70-210)),bx=q.ax?q.x+s*3.5:q.x+4,bz=q.ax?q.z+4:q.z+s*3.5;if(!solids.some(e=>bx+ (q.ax?s*.4:0)>e[0]&&bx+(q.ax?s*.4:0)<e[2]&&bz+(q.ax?0:s*.4)>e[1]&&bz+(q.ax?0:s*.4)<e[3]&&e[4]>7))continue;const s0=v.length/3;for(let k=0;k<5;k++)for(const e of[k,k+1]){const f=e/5;v.push(q.x+(bx-q.x)*f,6.45-f*.55-.5*4*f*(1-f)*.5,q.z+(bz-q.z)*f)}sp.push([q,q,s0,10])}
  if(!v.length)continue;const g=new T.BufferGeometry(),at=new T.Float32BufferAttribute(v,3);g.setAttribute('position',at);g.computeBoundingSphere();const o=new T.LineSegments(g,wm);scene.add(o);far(o);for(const[a,b,s,n]of sp){a.it.wr.push([at,s,n]);if(b!==a)b.it.wr.push([at,s,n])}}
 /* 太遠就不畫電線 */
 function far(o){FL.push(o)}out.tick=(cam)=>{for(const o of FL){const c=o.geometry.boundingSphere;o.visible=Math.abs(c.center.x-cam.x)<c.radius+230&&Math.abs(c.center.z-cam.z)<c.radius+230&&cam.y<140&&cam.y>-50}};
 /* ---------- 遠山上一點一點的燈 ---------- */
 {const v=[],c=[],col=[C('#ffb35a'),C('#ffd9a0'),C('#fff1d8'),C('#ff8a4a')];let s=91;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let n=0;n<1600&&v.length<1800;n++){const a=R()*6.28318,g=Math.max(0,Math.sin(a*2+2)*.6+.45),h=170*g*(.55+.25*Math.sin(a*9+1)+.14*Math.sin(a*23)+.08*Math.sin(a*51+3));if(h<14)continue;const k=Math.pow(R(),1.3)*.85;v.push(Math.sin(a)*1795,h*k+3,Math.cos(a)*1795+180);const q=col[R()*4|0],l=.45+R()*.75;c.push(q.r*l,q.g*l,q.b*l)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));out.hill=new T.PointsMaterial({map:city.dotT,size:5,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false});const p=new T.Points(g,out.hill);p.frustumCulled=false;scene.add(p);out.hillP=p}
 out.night=n=>{out.hill.opacity=n;out.hillP.visible=n>.02};out.n=P.length;return out}
