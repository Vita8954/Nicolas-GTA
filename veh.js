/* 機車和新車的外觀：雕塑模型＋一個共用的材質。頂點顏色裡藏著代號：洋紅是烤漆、全白是車燈、純紅是尾燈，透明度的高半段代表金屬 */
const VEHU={uVn:{value:0}},F_VEH=`vec3 k=vK.rgb;float met=step(.5,vK.a);ao=met>.5?(vK.a-.5)*2.:min(1.,vK.a*2.02);bool pt=k.r>.96&&k.b>.96&&k.g<.965,led=min(k.r,min(k.g,k.b))>.985,tl=k.r>.96&&k.g<.04&&k.b<.04,gn=k.g>.985&&k.r<.04&&k.b<.04;
vec3 V=normalize(vViewPosition),N=normalize(vNormal);if(!gl_FrontFacing)N=-N;vec3 U_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float up=dot(reflect(-V,N),U_),fr=1.-abs(dot(N,V));float sky=smoothstep(-.02,.30,up)*.55+smoothstep(.55,.95,up)*.45;
if(pt){float inn=smoothstep(.0055,.0075,k.g*k.g*.0889);diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.30,.36),pow(fr,2.4)*.7)*.80;LINES diffuseColor.rgb=mix(diffuseColor.rgb+vec3(.028,.032,.038)*sky*(1.-uVn*.72),vec3(.006,.006,.0075),max(inn,min(1.,ln)));}
else if(led){diffuseColor.rgb=vec3(.9);totalEmissiveRadiance+=vec3(.93,.97,1.)*(.55+uVn*1.5);}else if(tl){diffuseColor.rgb=vec3(.42,.004,.006);totalEmissiveRadiance+=vec3(1.,.03,.02)*(.35+uVn*.9);}
else if(gn){diffuseColor.rgb=vec3(.05,.5,.2);totalEmissiveRadiance+=vec3(.04,.80,.28)*.9;}
else{vec3 c=k*k;if(met>.5)c*=.30+1.25*sky*(1.-uVn*.45)+.22*smoothstep(-.35,-.9,up);diffuseColor.rgb=c;if(met<.5)diffuseColor.rgb+=vec3(.018)*pow(fr,3.)*(1.-uVn*.6);}`;
const VLINE={// 各車自己的板金縫和塗裝
 moto:`{float g=p.y-(.30+.55*max(0.,p.z+.28)*.55),b=1.-smoothstep(-.003,.003,g);float s=ins(.012,.024,g);float q=p.y-(.985+(p.z+.93)*.29);float t=(1.-smoothstep(-.0025,.0025,q+.055))*step(p.z,-.17)*step(.70,p.y);ln=max(ln,b*step(p.y,.70));ln=max(ln,t);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62),s*step(p.y,.72)*(1.-ln));}`,
 dirt:`{float g=p.y-(.86+.55*(p.z-.30)),s=ins(-.030,-.008,g)+ins(.004,.012,g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),min(1.,s)*step(.0,p.z)*step(p.y,.93)*step(.10,ax));}`,
 sup:`{float g=min(abs(p.z-.70+.20*(p.y-.5)-.10*smoothstep(.62,.80,p.y))+step(p.y,.24)+step(.80,p.y),abs(p.z+.46-.34*(p.y-.5))+step(p.y,.24)+step(.79,p.y));g=min(g,abs(p.y-.245)+step(.69,p.z)+step(p.z,-.55));g=min(g,abs(ax-.50-.10*smoothstep(1.9,1.0,p.z))+step(p.z,1.0)+step(p.y,.58));g=min(g,abs(p.z+1.86)+step(p.y,.80)+step(.72,ax));ln=1.-smoothstep(.0026,.0042,g);}`,
 limo:`{float g=min(min(abs(p.z-1.22+.0*p.y),abs(p.z-.195)),abs(p.z+1.065)+step(p.y,.62))+step(p.y,.32)+step(1.44,p.y)+step(ax,.60);g=min(g,abs(p.y-.33)+step(1.22,p.z)+step(p.z,-1.065)+step(ax,.6));g=min(g,abs(ax-.80)+step(p.z,1.42)+step(p.y,.80));g=min(g,abs(p.z-1.42)+step(.80,ax)+step(p.y,.80));g=min(g,abs(p.z+2.28)+step(.80,ax)+step(p.y,.80));ln=1.-smoothstep(.0030,.0048,g);}`,
 gwag:`{float g=min(min(abs(p.z-.83),abs(p.z+.185)),abs(p.z+1.115)+step(p.y,.92))+step(p.y,.60)+step(1.86,p.y)+step(ax,.70);g=min(g,abs(p.y-.60)+step(.83,p.z)+step(p.z,-.90)+step(ax,.70));g=min(g,abs(p.y-1.165)+step(p.z,.99));g=min(g,abs(ax-.80)+step(-2.15,p.z)+step(1.80,p.y)+step(p.y,.78));ln=1.-smoothstep(.0030,.0048,g);}`,
 plain:`{float g=abs(p.y-.80+.12*(p.z-.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55),ins(.006,.014,g)*step(-.08,p.z)*step(p.z,.36)*step(.07,ax)*step(.7,p.y));}`};
const VMAT={};function vehMat(k){const q=VLINE[k]||'';return VMAT[k]||(VMAT[k]=(()=>{const m=cmat('veh'+(q?k:''),{color:'#fff',side:T.DoubleSide},F_VEH.replace('LINES','float ln=0.;'+q),VEHU);return m})())}
const VG={};function vehGeo(k,p){const id=k+p;return VG[id]||(VG[id]=cgeo(VEH[k][p],!!(VC[k]&&VC[k].half.includes(p))))}
/* 機車的尺寸：F R 前後輪位置、rf rr 輪半徑、hy hz 龍頭、seat 座墊、gr 握把、pg 腳踏、bend 上身前傾、lean 最大傾斜、wb 軸距 */
const BIKES={
 plain:{F:.66,R:-.62,rf:.300,rr:.300,hy:.87,hz:.44,seat:[.80,-.26],gr:[.285,.988,.300],pg:[.17,.35,.00],bend:.16,lean:.60},
 scoot:{F:.62,R:-.60,rf:.238,rr:.238,hy:.98,hz:.335,seat:[.80,-.24],gr:[.285,1.018,.258],pg:[.12,.315,.12],bend:.04,lean:.55},
 dirt:{F:.80,R:-.70,rf:.352,rr:.335,hy:1.005,hz:.49,seat:[.945,-.16],gr:[.345,1.135,.375],pg:[.20,.40,-.06],bend:.24,lean:.66},
 moto:{F:.76,R:-.70,rf:.318,rr:.325,hy:.875,hz:.50,seat:[.885,-.36],gr:[.285,.900,.400],pg:[.205,.455,-.33],bend:.78,lean:.80}};
/* 新車的尺寸 */
const VC={sup:{F:1.36,R:-1.30,wr:.335,wx:.850,W:.97,L:2.28,half:['body','glass']},gwag:{F:1.40,R:-1.36,wr:.405,wx:.850,W:.95,L:2.25,half:['body','glass']},limo:{F:1.86,R:-1.80,wr:.365,wx:.845,W:.96,L:2.9,half:['body','glass']}};

/* ---------- 載入：遊戲開始後才在背景載，不拖慢開場 ---------- */
const VKIND={plain:1,scoot:1,dirt:1,moto:1,gwag:2,sup:2,limo:2},isBike=k=>VKIND[k]===1,vehOK=()=>typeof VEH!=='undefined';
let VLD=0;function vehLoad(){if(VLD||vehOK())return;VLD=1;const s=document.createElement('script');s.src='veh_data.js'+((document.querySelector('script[src*="veh.js?"]')||{}).src||'').replace(/^[^?]*/,'');s.async=true;s.onerror=()=>{s.remove();VLD=0;setTimeout(vehLoad,5000)};document.head.appendChild(s)}
/* ---------- 畫在路上 ---------- */
Fleet.prototype.vm=function(id){const V=this.vv||(this.vv={});if(V[id])return V[id];const k=id.replace('_',''),b=isBike(k),n=id==='plain'?9:id==='plain_'?44:b?6:5,mt=vehMat(k),im=(p,c,sh,m=mt)=>{const o=new T.InstancedMesh(vehGeo(id,p),m,c);o.frustumCulled=false;o.castShadow=sh;for(let i=0;i<c;i++)o.setColorAt(i,this.W);o.count=0;this.g.add(o);return o};
 if(b)return V[id]={body:im('body',n,id!=='plain_'),fork:im('fork',n,id!=='plain_'),wf:im('wf',n,id!=='plain_'),wr:im('wr',n,id!=='plain_')};
 const gl=this.vgl||(this.vgl=new T.MeshLambertMaterial({color:'#0a1218',transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false})),q={body:im('body',n,true),glass:im('glass',n,false,gl),w:im('w',n*4,true)};q.glass.renderOrder=3;return V[id]=q};
const bikeE=new T.Euler(0,0,0,'YXZ'),bikeV=new T.Vector3(),bikeM=[0,1,2,3].map(()=>new T.Matrix4());
// 車身矩陣：先繞後輪抬頭（翹孤輪），再往旁邊傾斜
function bikeMat(M,B,x,y,z,h,pt,ln,tip){bikeE.set(-pt,h,-ln);const a=B.rr,c=Math.cos(pt),s=Math.sin(pt),oy=a-(a*c+B.R*s),oz=B.R-(B.R*c-a*s);if(tip){bikeE.set(0,h,-tip*1.32)}M.makeRotationFromEuler(bikeE);const uy=tip?.16:oy,uz=tip?0:oz;M.setPosition(x+Math.sin(h)*uz,y+uy,z+Math.cos(h)*uz);return M}
Fleet.prototype.veh=function(k,x,y,z,h,col,o,d2){if(!vehOK())return;VEHU.uVn.value=this.night;const c=this.C.set(col||'#fff'),M=this.M;
 if(isBike(k)){const lo=k==='plain'&&!o.me&&(d2>330||this.vm('plain').body.count>=9),q=this.vm(lo?'plain_':k),B=BIKES[k],[A,Q,X,Y]=bikeM;bikeMat(M,B,x,y,z,h,o.pt||0,o.ln||0,o.tip||0);this.add(q.body,M,c);
  bikeV.set(0,B.hy-B.rf,B.hz-B.F).normalize();A.makeRotationAxis(bikeV,o.tip?.5:o.st||0);Q.makeTranslation(0,-B.rf,-B.F);X.multiplyMatrices(A,Q);X.elements[13]+=B.rf;X.elements[14]+=B.F;Y.multiplyMatrices(M,X);this.add(q.fork,Y,c);
  A.setPosition(0,B.rf,B.F);Q.makeRotationX((o.spin||0)/B.rf);X.multiplyMatrices(A,Q);Y.multiplyMatrices(M,X);this.add(q.wf,Y,this.W);Q.makeRotationX((o.spin||0)/B.rr);Q.setPosition(0,B.rr,B.R);Y.multiplyMatrices(M,Q);this.add(q.wr,Y,this.W);return}
 const q=this.vm(k),s=VC[k];if(o.me&&o.dn&&o.dn.length){const D=this.vd||(this.vd={});let l=D[k];if(!l){const g=vehGeo(k,'body').clone(),m=new T.InstancedMesh(g,q.body.material,1);m.frustumCulled=false;m.castShadow=true;m.setColorAt(0,this.W);m.count=0;this.g.add(m);l=D[k]={n:0,m}}if(l.n!==o.dn.length){DENT([l.m.geometry],o.dn,s.W,s.L);l.n=o.dn.length}this.add(l.m,M,c)}else this.add(q.body,M,c);
 this.add(q.glass,M,this.W);for(const e of[1,-1])for(const f of[1,0]){this.A.makeRotationY((e<0?Math.PI:0)+(f?o.st||0:0));this.B.makeRotationX((o.spin||0)*e/s.wr);this.A.multiply(this.B);this.A.setPosition(e*s.wx,s.wr,f?s.F:s.R);this.B.multiplyMatrices(M,this.A);this.add(q.w,this.B,this.W)}};
/* ---------- 騎車的姿勢：手抓龍頭、腳踩踏板，兩段骨頭自己算角度 ---------- */
const ikA=new T.Vector3(),ikB=new T.Vector3(),ikC=new T.Vector3(),ikX=new T.Vector3(),ikM=new T.Matrix4(),ikN=new T.Matrix4(),ikQ=new T.Quaternion();
// 根節點座標的目標點 g，pole 是手肘／膝蓋要朝的方向，s 是彎的方向
function limb2(J,par,up,lo,l1,l2,g,pole,s){const P=J[par];ikM.copy(J.hips.matrix);if(par==='torso')ikM.multiply(J.torso.matrix);ikN.copy(ikM).invert();ikA.set(g[0],g[1],g[2]).applyMatrix4(ikN).sub(J[up].position);const d=Math.min(l1+l2-.004,Math.max(.12,ikA.length()));ikA.normalize();const b=Math.acos(Math.max(-1,Math.min(1,(d*d-l1*l1-l2*l2)/(2*l1*l2))));
 J[lo].rotation.set(s*b,0,0);ikB.set(0,-l1-l2*Math.cos(b),-l2*Math.sin(s*b)).normalize();ikC.set(pole[0],pole[1],pole[2]).transformDirection(ikN);ikX.crossVectors(ikC,ikA).multiplyScalar(s<0?-1:1);if(ikX.lengthSq()<1e-6)ikX.set(1,0,0);ikX.normalize();
 const X=ikX,D=ikA,Zx=X.y*D.z-X.z*D.y,Zy=X.z*D.x-X.x*D.z,Zz=X.x*D.y-X.y*D.x;ikM.set(X.x,D.x,Zx,0,X.y,D.y,Zy,0,X.z,D.z,Zz,0,0,0,0,1);const e=ikB;ikN.set(1,0,0,0,0,e.y,e.z,0,0,-e.z,e.y,0,0,0,0,1);
 // 局部座標：X 軸、手臂方向 e、第三軸
 ikN.set(1,0,0,0,0,e.y,e.z,0,0,-e.z,e.y,0,0,0,0,1);ikM.multiply(ikN);J[up].quaternion.setFromRotationMatrix(ikM)}
function ridePose(J,k,p={}){const B=BIKES[k],w=Math.min(1,p.wh||0),st=p.st||0,by=.95,sy=B.seat[0]+.085,sz=B.seat[1]-w*.10;for(const n in J)J[n].rotation.set(0,0,0);J.torso.scale.y=1;J.hips.position.set(0,by,0);J.torso.rotation.set(B.bend*(p.tuck??1)+w*.22,(p.st||0)*.12,0);J.hips.rotation.x=.06+B.bend*.12;J.hips.updateMatrix();J.torso.updateMatrix();J.head.rotation.set(-(B.bend*(p.tuck??1)+w*.22)*.82-.06+(p.nod||0),(p.st||0)*.45,(p.ln||0)*.35);
 const oy=by-sy,ax=[0,B.hy-B.rf,B.hz-B.F],al=Math.hypot(ax[1],ax[2]);bikeV.set(0,ax[1]/al,ax[2]/al);for(const[q,n]of[[1,'L'],[-1,'R']]){ikA.set(q*B.gr[0],B.gr[1]-B.rf,B.gr[2]-B.F).applyAxisAngle(bikeV,st);const g=[ikA.x,ikA.y+B.rf+oy+.03,ikA.z+B.F-sz-.075];limb2(J,'torso','arm'+n,'fore'+n,.29,.27,g,[q*.75,-.55,-.25],-1);const f=p.foot&&p.foot===q?[q*.30,.09+oy,-.02-sz]:[q*B.pg[0],B.pg[1]+.085+oy,B.pg[2]-.07-sz];limb2(J,'hips','leg'+n,'shin'+n,.45,.43,f,[q*.30,.35,1],1);J['foot'+n].rotation.x=k==='moto'?.45:.12}return[sy-by,sz]}
