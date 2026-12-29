/* 賽車場：開進發光格子報名，跟五台電腦車手跑三圈 */
function setupRace(X){
const{scene,F,H,P,S,pop,blip,hiss,talk,earn,W,mem,fleet,hud}=X,R=Math.random,L=TRK.L,n=TRK.n,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),damp=(k,dt)=>1-Math.exp(-k*dt),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const DRV=[['小鷹','#1f74c9'],['火花','#f0b23a'],['黑豹','#1b1d24'],['阿風','#3f9a63'],['紫電','#7a3fd0']],LAPS=3,PRIZE=[1500,800,400,0,0,0],LV=[{g:11.5,v:44,a:7.5},{g:14,v:51,a:8.8},{g:16.5,v:58,a:10}],trk=X.trk,ord=i=>'第 '+i+' 名',fmt=s=>s.toFixed(1)+' 秒';
let st='',cd=0,time=0,me=null,cars=[],best=+mem.get('city-lap')||0,asked=0,off=0,wt=0,bt=0,V=[],scale=1;
// 每個難度先算好每一點的最快速度：彎道看抓地力，直線看煞車距離
function plan(d,k){const q=LV[d],v=TRK.P.map(p=>Math.min(q.v*k,Math.sqrt(q.g/Math.max(.0012,Math.abs(p.k)))*Math.sqrt(k)));const ds=L/n;for(let r=0;r<2;r++)for(let i=n-1;i>=0;i--){const m=v[(i+1)%n];v[i]=Math.min(v[i],Math.sqrt(m*m+2*13*ds))}return v}
const g=new T.Group();{const e=(w,d,x,z)=>[new T.BoxGeometry(w,.05,d),'#fff',M4(x,.03,z)];const m=new T.Mesh(merge([e(5,.25,0,-4),e(5,.25,0,4),e(.25,8.2,-2.5,0),e(.25,8.2,2.5,0)]),new T.MeshBasicMaterial({color:'#ffb35c',toneMapped:false}));const c=new T.Mesh(new T.CylinderGeometry(3.4,3.4,7,32,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(1.,.62,.2,pow(1.-y,2.4)*.6);}'}));c.position.y=3.5;g.add(m,c);g.position.set(trk.box.x,.16,trk.box.z);scene.add(g);X.world.push(g)}
function ask(){asked=1;P.vx=P.vz=0;if(W.lv)return pop('先甩掉警察，才能比賽');talk('比賽主任',['歡迎來到落日賽車場！跑 '+LAPS+' 圈，對手有 5 台。','第一名獎金 '+Math.round(PRIZE[0]*X.diff().money).toLocaleString()+' 元，第二名 '+Math.round(PRIZE[1]*X.diff().money).toLocaleString()+' 元，第三名 '+Math.round(PRIZE[2]*X.diff().money).toLocaleString()+' 元。'+(best?'你的最快單圈是 '+fmt(best)+'。':'')],[['開始比賽',start],['先看看',()=>{}]])}
function start(){scale=P.kind==='hero'?1:.74;V=plan(X.dk(),scale);cars=DRV.map(([nm,c],i)=>{const o={nm,color:c,race:1,s:-9-i*8,l:i%2?-3:3,tl:i%2?-3:3,v:0,x:0,z:0,h:0,ox:0,oz:0,tr:0,y:.155,sk:1.03-i*.028+(R()-.5)*.02,wreck:0,fin:0,ph:R()*9,stp:0,brk:false};put(o);return o});
 const p=trackPos(-9-40,-3);Object.assign(P,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,w:0,y:.155,vy:0});me={s:-49,lap:0,t0:0,last:0,best:0,pos:6};st='count';cd=5.6;time=0;off=wt=0;trk.live=1;X.snap();X.clearNav()}
function put(o){const p=trackPos(o.s,o.l);o.x=p.x;o.z=p.z;o.h=p.h}
function stop(msg){st='';cars=[];trk.live=0;trk.lamps.forEach(m=>m.color.set('#2a0806'));trk.board(['落日賽車場','把車停進發光的格子','就能報名比賽',best?'最快單圈 '+fmt(best):'']);if(msg)pop(msg)}
function finish(){const place=1+cars.filter(c=>c.fin&&c.fin<=time).length,rec=me.best&&(!best||me.best<best);if(rec){best=me.best;mem.set('city-lap',best)}const p=PRIZE[place-1]?earn(PRIZE[place-1]):0,nm=place===1?null:cars.filter(c=>c.fin).sort((a,b)=>a.fin-b.fin)[0];st='done';blip(660,990,.15,.14,'triangle');blip(990,1320,.25,.14,'triangle',.15);
 const again=()=>{stop();start()},end=()=>stop(p?'比賽獎金 +'+p.toLocaleString()+' 元':'');talk('比賽主任',[(place===1?'冠軍！你是今天最快的車手！':ord(place)+'！'+(place<4?'站上頒獎台了！':'這次差一點，'+(nm?nm.nm+'跑得最快。':'再試一次吧。'))),'總時間 '+fmt(time)+'，最快單圈 '+fmt(me.best)+(rec?'，新紀錄！':'。')],[[p?'收下 '+p.toLocaleString()+' 元':'知道了',end],['再比一場',again]])}
function update(dt){const car=X.mode()==='car',d=Math.hypot(P.x-trk.box.x,P.z-trk.box.z);g.visible=!st;g.children[1].visible=d>9||!car;
 if(!st){if(car&&d<4&&Math.hypot(P.vx,P.vz)<2.2){if(!asked)ask()}else if(d>8)asked=0;return}
 if(!car||H.dead>0||X.inSpace())return stop('離開賽車，比賽取消');
 if(st==='count'){const b=cd;cd-=dt;const p=trackPos(-49,-3);Object.assign(P,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,w:0,vf:0});const k=Math.min(5,Math.floor(5.6-cd));trk.lamps.forEach((m,i)=>m.color.set(i<k&&cd>0?'#ff2a1c':'#2a0806'));if(Math.floor(5.6-b)<k)blip(440,440,.18,.2,'square');if(cd<=0){st='go';pop('出發！');blip(880,880,.5,.24,'square')}return}
 if(st==='done')return;time+=dt;
 // 我的進度：只算沿著賽道前進的距離，抄近路不算
 const q=trackAt(P.x,P.z);let ds=q.s-((me.s%L)+L)%L;if(ds>L/2)ds-=L;if(ds<-L/2)ds+=L;if(q.d<16&&Math.abs(ds)<45)me.s+=ds;off=q.d>22?off+dt:0;const f=Math.sin(P.h)*q.p.tx+Math.cos(P.h)*q.p.tz;wt=f<-.4&&P.vf>6?wt+dt:0;if(off>14)return stop('離開賽道太久，比賽取消');
 const lap=Math.floor(me.s/L);if(me.s>0&&!me.on){me.on=1;me.t0=time}if(me.on&&lap>me.lap){const t=time-me.t0;me.t0=time;me.lap=lap;me.last=t;if(!me.best||t<me.best)me.best=t;if(lap>=LAPS)return finish();pop(lap===LAPS-1?'最後一圈！ '+fmt(t):'第 '+lap+' 圈 '+fmt(t));blip(700,1050,.14,.12,'triangle')}
 // 電腦車手
 for(const c of cars){if(c.wreck>0){c.wreck-=dt;c.v*=Math.exp(-dt*2.5);if(c.wreck<=0)c.hop=0}
  // 被撞到：把推力換成賽道座標
  const p=trackPos(c.s,c.l),tx=Math.sin(p.h),tz=Math.cos(p.h);if(c.ox||c.oz){c.s+=c.ox*tx+c.oz*tz;c.l+=-c.ox*tz+c.oz*tx;c.ox*=Math.exp(-dt*5);c.oz*=Math.exp(-dt*5);if(Math.abs(c.ox)+Math.abs(c.oz)<.002)c.ox=c.oz=0}
  const i=((Math.floor(c.s/L*n)%n)+n)%n,ah=TRK.P[(i+5)%n].k,line=clamp(ah*170,-4.4,4.4)+Math.sin(c.ph+c.s*.01)*.8;let want=V[i]*c.sk*(1+clamp((me.s-c.s)/900,-.06,.07)),tl=line;
  for(const o of[...cars,me]){if(o===c)continue;const ol=o===me?q.l:o.l,ov=o===me?P.vf:o.v,g=o.s-c.s;if(g>0&&g<16&&Math.abs(ol-c.l)<2.3){tl=ol+(ol>0?-3.4:3.4);if(g<6.5)want=Math.min(want,Math.max(6,ov-1))}else if(Math.abs(g)<5.5&&Math.abs(ol-c.l)<3)tl=c.l+(c.l>=ol?2:-2)}
  if(c.wreck>0)want=0;if(c.fin)want=Math.min(want,24);c.brk=want<c.v-1;c.v+=clamp(want-c.v,-15*dt,LV[X.dk()].a*scale*(c.v>34?.62:1)*dt);c.v=Math.max(0,c.v);tl=clamp(tl,-5.3,5.3);const lv=clamp((tl-c.l)*1.4,-4.6,4.6)*Math.min(1,c.v/8);c.l=clamp(c.l+lv*dt,-6.4,6.4);c.stp+=(clamp(lv*.05-p.k*4,-.4,.4)-c.stp)*damp(8,dt);c.s+=c.v*dt/(1-clamp(p.k*c.l,-.4,.4));c.tr+=c.v*dt;put(c);c.h-=Math.atan2(lv,Math.max(8,c.v));if(!c.fin&&c.s>=L*LAPS)c.fin=time}
 me.pos=1+cars.filter(c=>c.s>me.s).length;if((bt-=dt)<0){bt=.5;trk.board([ '第 '+clamp(me.lap+1,1,LAPS)+' 圈，共 '+LAPS+' 圈',...[...cars.map(c=>[c.nm,c.s]),['你',me.s]].sort((a,b)=>b[1]-a[1]).slice(0,3).map((c,i)=>(i+1)+'  '+c[0])])}}
function reset(){if(st!=='go')return false;const p=trackPos(me.s,0);Object.assign(P,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,w:0,y:.155});return true}
const text=()=>st==='count'?'比賽快開始了':st==='go'?ord(me.pos)+'，第 '+clamp(me.lap+1,1,LAPS)+'/'+LAPS+' 圈，'+fmt(me.on?time-me.t0:0):'',warn=()=>st==='go'?off>.8?'快回到賽道上':wt>.8?'方向錯了，掉頭':'':'';
return{update,cars:()=>cars,on:()=>!!st,text,warn,reset,start,me:()=>me,state:()=>st,draw(){for(const c of cars)fleet.put('gt',c.x,c.y+Math.sin(Math.min(1,(c.hop||0)/7)*Math.PI)*2,c.z,c.h,c.color,{brk:c.brk,spin:c.tr,drv:true,st:c.stp})}}}
