/* 十大要犯：在城市裡閒晃，打到投降、上銬、押上車、交給警察 */
const WANTED=[
 {n:'夜帝',b:15000,hp:1200,g:5,gren:1,d:'金色皇冠、紅披風、黑長大衣',l:{shirt:'#15151b',pants:'#0f0f14',shoe:'#0a0a0c',hair:'#e8e4dc',skin:'#e3ab84',gun:1,gunC:'#d8b04a',size:1.08},o:{dmg:5,mg:1}},
 {n:'鐵面金剛',b:10000,hp:900,g:3,gren:1,d:'鐵面具、身上纏鐵鍊、特別高大',l:{shirt:'#4a5058',pants:'#5a3a22',shoe:'#1c1712',skin:'#b97c55',gun:1,size:1.24},o:{dmg:8}},
 {n:'銀狐夫人',b:8000,hp:780,g:2,gren:1,d:'銀色長髮、墨鏡、白外套、狐毛圍領',l:{hair1:1,shirt:'#f4f5f8',pants:'#f0f1f4',shoe:'#8a1f3a',hair:'#dfe4ea',skin:'#f0c9a8',gun:1,gunC:'#e6e9ee',size:1.0},o:{dmg:8}},
 {n:'火哥',b:6000,hp:650,g:2,gren:1,d:'火焰安全帽、橘黑皮衣、肩膀有刺',l:{shirt:'#1b1c21',pants:'#17181c',shoe:'#ff7a1a',skin:'#d79b72',gun:1,size:1.06},o:{dmg:7}},
 {n:'小丑阿樂',b:4500,hp:500,d:'彩色爆炸頭、紅鼻子',l:{shirt:'#f0b23a',pants:'#7a3fd0',shoe:'#e0352f',skin:'#zc',gun:1,size:1.0},o:{dmg:7}},
 {n:'魔術師空空',b:3500,hp:420,d:'高禮帽、紫色披風',l:{shirt:'#2a1a3f',pants:'#15131c',shoe:'#0c0c10',hair:'#17131c',skin:'#f0c9a8',gun:1,size:1.04},o:{dmg:6}},
 {n:'牛仔老六',b:2500,hp:350,d:'牛仔帽、紅圍巾蒙面、皮背心',l:{shirt:'#c9a876',pants:'#3f5f86',shoe:'#6b4322',hair:'#8a4a22',skin:'#d79b72',gun:1,gunC:'#8a5528',size:1.02},o:{dmg:6}},
 {n:'廚師阿鬼',b:2000,hp:250,d:'白色廚師服、高帽子、紅領巾',l:{shirt:'#f6f4ee',pants:'#3a3d44',shoe:'#22252d',skin:'#e3ab84',pist:1,size:1.03},o:{dmg:6}},
 {n:'粉紅金姐',b:1500,hp:180,d:'粉紅毛圍巾、粉紅短髮、金項鍊',l:{hair1:1,shirt:'#ff4f9a',pants:'#7a1f5a',shoe:'#f2b632',hair:'#ff6ab0',skin:'#f0c9a8',pist:1,gunC:'#f2b632',size:.97},o:{dmg:5}},
 {n:'滑板阿飛',b:1000,hp:150,d:'綠色刺蝟頭、耳機、背著滑板',l:{shirt:'#f2d32a',pants:'#2f8790',shoe:'#e0489a',hair:'#3fd05a',skin:'#e3ab84',bat:1,size:.95},o:{dmg:6}}];
WANTED.forEach((w,i)=>{w.i=i;w.l={long:1,hair0:w.l.hair1?0:1,...w.l,wan:[10,9,8,7,6,5,4,3,2,1][i]}});SKT['#zc']='#ffffff';
function setupWant(X){const{scene,F,H,P,S,W,ents,spawn,drop,LK,mem,pop,blip,hiss,$,say,goTo,mv,room,pk,COP,story}=X,R=Math.random,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),damp=(k,dt)=>1-Math.exp(-k*dt),DAY=420;
 // 每個人一個固定的活動範圍，過一陣子會換地方
 const AREA=[['總統府附近',[2,0],[3,0]],['東邊老街',[4,2],[5,1]],['西邊公園',[0,2],[1,2]],['購物街',[4,3],[4,4]],['警察局後街',[1,5],[3,5]],['西公園旁',[1,4],[0,4]],['南岸西區',[-3,0,1],[-5,1,1]],['南岸市中心',[0,2,1],[2,1,1]],['南岸東區',[4,1,1],[5,3,1]],['南岸住宅區',[-4,4,1],[1,4,1]],['北邊大樓區',[1,1],[2,1]],['南岸公園',[-2,3,1],[3,3,1]]];
 const spot=a=>{const q=AREA[a][1+(R()*2|0)],[c,r,s]=q;return s?[road(c)+35,road(r+8)+35]:[road(c)+35,road(r)+35]};
 let T0=0,all=0;const ST=WANTED.map(()=>({s:0,u:0,n:0,a:-1}));try{const q=JSON.parse(mem.get('city-want')||'null');if(q&&Array.isArray(q.w)){T0=+q.t||0;all=q.all?1:0;q.w.slice(0,10).forEach((v,i)=>Object.assign(ST[i],{s:v.s|0,u:+v.u||0,n:v.n|0}))}}catch{}
 const save=()=>mem.set('city-want',JSON.stringify({t:Math.round(T0),all,w:ST.map(q=>({s:q.s,u:Math.round(q.u),n:q.n}))}));
 const used=new Set();function place(i){let a;do a=R()*AREA.length|0;while(used.has(a)&&used.size<AREA.length);used.delete(ST[i].a);used.add(a);const[x,z]=spot(a);Object.assign(ST[i],{a,cx:x,cz:z,p:R()*4,mv:300+R()*240,e:null})}WANTED.forEach((_,i)=>place(i));
 const pay=i=>Math.round(WANTED[i].b*(ST[i].n>0?.5:1)),at=q=>{const u=(q.p-(q.p|0))*2-1,E=[[u,-1,QX],[1,u,0],[-u,1,-QX],[-1,-u,Math.PI]][q.p|0];return[q.cx+E[0]*23.1,q.cz+E[1]*23.1,E[2]]};
 const mine=()=>ents.filter(e=>e.want),near=(r,f)=>{let b=null,bd=r;for(const e of mine())if(f(e)){const d=Math.hypot(e.x-H.x,e.z-H.z);if(d<bd&&Math.abs(e.y-H.y)<2.5){bd=d;b=e}}return b};
 /* 頭上的名字 */
 const tags=Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=384;c.height=96;const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;const m=new T.Sprite(new T.SpriteMaterial({map:x,transparent:true,depthWrite:false,toneMapped:false}));m.scale.set(1.9,.475,1);m.renderOrder=19;m.visible=false;scene.add(m);return{c,x,m,s:''}});
 function tag(k,x,y,z,s,col,sc=1){const t=tags[k];if(!t)return;if(t.s!==s+col){t.s=s+col;const g=t.c.getContext('2d');g.clearRect(0,0,384,96);g.font='900 44px "Noto Sans TC","PingFang TC",sans-serif';g.textAlign='center';g.textBaseline='middle';const w=Math.min(376,g.measureText(s).width+40);g.fillStyle=col;g.beginPath();g.roundRect(192-w/2,14,w,68,18);g.fill();g.fillStyle='#fff';g.fillText(s,192,50);t.x.needsUpdate=true}t.m.position.set(x,y,z);t.m.scale.set(1.5*sc,.375*sc,1);t.m.visible=true}
 function drawTags(){let k=0;const L=[];if(!X.inSpace()&&S.mode!=='menu'){for(const e of mine())if((e.in||null)===X.here()&&!(e.hp<=0&&e.gone>4))L.push([e,e.want-1,e.sur>0?'投降 '+Math.ceil(e.sur):'']);if(window.MPX?.on())for(const e of MPX.wantEnts())L.push([e,10-e.look.wan,e.anim==='kneel'?'投降':''])}for(const[e,i,s]of L){const d=Math.hypot(e.x-F.x,e.z-F.z);if(d>75||!WANTED[i])continue;tag(k++,e.x,e.y+2.38*(e.look.size||1)+(e.anim==='kneel'?-.4:0),e.z,s||WANTED[i].n,s?'#0f6f68':e.jail?'#4a5058':'#b3201a',1+Math.max(0,d-9)*.035)}for(;k<tags.length;k++)tags[k].m.visible=false}
 /* 出場、離場 */
 let cuffed=null,pris=null,warnT=0,resT=0;
 function show(i,x,z,h,o={}){const w=WANTED[i],e=spawn('foe',{...w.l},x,z,{hp:w.hp,want:i+1,calm:1,gang:w.n,ini:0,...w.o,...o});if(!e)return null;e.h=h;e.max=w.hp;if(w.l.bat)e.melee=true;return e}
 function gangUp(e){const w=WANTED[e.want-1];e.calm=0;e.hunt=0;say(e,pk(['你敢動我？','想抓我？做夢！','兄弟們，上！']));for(let k=0;k<(w.g||0);k++){const a=R()*7,q=nearLand(e.x+Math.sin(a)*4.5,e.z+Math.cos(a)*4.5,1.2);spawn('foe',{...LK.foe(w.l.shirt),gun:k%2,pist:k%2?0:1,bat:0},q[0],q[1],{hp:85,dmg:4,gang:w.n,wg:e.want,hunt:1})}if(w.g)pop(w.n+'叫了 '+w.g+' 個手下！')}
 // 傷害：剩一點血就投降，不會直接被打死
 function hit(o,d,stun){if(o.cuff||o.jail)return true;if(o.calm)gangUp(o);if(o.sur>0)return false;if(o.hp-d>o.max*.15)return false;o.hp=o.max*.15;o.bar=5;o.hurt=1;o.sur=10;o.inv=1.5;o.stun=0;o.kt=0;o.ky=0;o.wp0=[o.look.gun,o.look.pist,o.look.bat];o.look.gun=o.look.pist=o.look.bat=0;X.crowd.dress(o.i,o.look);say(o,pk(['別打了，我投降！','好好好，我認輸！']));pop(WANTED[o.want-1].n+'投降了！10 秒內去上銬');blip(520,1040,.2,.13,'triangle');return true}
 /* 每個要犯自己的動作，回傳 true 代表這一格由這裡控制 */
 function ai(e,dt){if(e.inv>0)e.inv-=dt;const d=Math.hypot(e.x-H.x,e.z-H.z);if(e.jail){e.sp=0;e.anim=d<6?'wave':e.i%2?'sit':'';if(e.anim==='sit')e.anim='';e.h+=wrap((d<8?Math.atan2(H.x-e.x,H.z-e.z):e.h)-e.h)*damp(4,dt);return true}
  if(e.cuff){e.anim='cuff';if(d>2.1){const a=mv(e,H.x,H.z,Math.min(7.6,1.4+(d-1.8)*2),dt);e.h+=wrap(a-e.h)*damp(8,dt)}else e.sp*=.8;if(d>40){e.cuff=0;cuffed=null;e.hp=e.max*.4;e.st='';pop(WANTED[e.want-1].n+'趁機逃跑了！')}return true}
  if(e.sur>0){e.sur-=dt;e.sp=0;e.anim='kneel';e.stun=0;e.h+=wrap(Math.atan2(H.x-e.x,H.z-e.z)-e.h)*damp(4,dt);if(e.sur<=0){e.sur=0;e.hp=Math.max(e.hp,e.max*.42);e.run=7;if(e.wp0){[e.look.gun,e.look.pist,e.look.bat]=e.wp0;X.crowd.dress(e.i,e.look)}pop(WANTED[e.want-1].n+'爬起來逃跑了！')}return true}
  if(e.stun>0)return false;if(e.run>0){e.run-=dt;const a=mv(e,2*e.x-F.x,2*e.z-F.z,6.4,dt);e.h+=wrap(a-e.h)*damp(8,dt);e.anim='panic';return true}
  if(e.calm){const q=ST[e.want-1];if(d<13&&H.wep&&X.mode()==='foot'&&H.dead<=0&&e.los!==false&&!room()){e.ini+=dt;if(e.ini>1)gangUp(e)}q.p=(q.p+1.25*dt/46.2)%4;const[x,z,h]=at(q);e.x=x;e.z=z;e.sp=1.25;e.h+=wrap(h-e.h)*damp(6,dt);return true}
  // 後面幾名會丟手榴彈
  const w=WANTED[e.want-1];if(w.gren&&d>9&&d<30&&X.mode()==='foot'&&H.dead<=0&&!room()){e.gt=(e.gt??5)-dt;if(e.gt<0){e.gt=6+R()*3;say(e,'接好！');story.lob(e,F.x+(R()-.5)*3,F.z+(R()-.5)*3,5.5,55)}}if(w.o.mg&&e.cd>.22)e.cd=.16+R()*.1;return false}
 const carNear=()=>Math.hypot(P.x-H.x,P.z-H.z)<4.4;
 function cuff(e){cuffed=e;Object.assign(e,{cuff:1,sur:0,stun:0,calm:0,hp:Math.max(e.hp,20),inv:0});e.look.gun=e.look.pist=e.look.bat=0;X.crowd.dress(e.i,e.look);hiss(2400,.1,.2,2);blip(900,1300,.08,.14,'square');pop('抓到'+WANTED[e.want-1].n+'了！帶他到車子旁邊')}
 const doorD=()=>Math.hypot(COP.x-H.x,COP.z-H.z);
 function deliver(i){const w=WANTED[i],q=ST[i],m=pay(i);q.s=1;q.n++;q.u=T0+DAY*3;q.e=null;S.cash+=m;mem.set('city-cash',S.cash);save();blip(660,990,.15,.15,'triangle');blip(990,1480,.3,.15,'triangle',.15);window.MPX?.tell({a:'wd',w:i,x:Math.round(H.x),z:Math.round(H.z)});const first=ST.every(q=>q.n>0)&&!all;if(first){all=1;save();S.cash+=30000;mem.set('city-cash',S.cash)}story.talk('值班警察',[w.n+'！我們找他很久了，做得好！','這是你的賞金，'+m.toLocaleString()+' 元。',...(first?['十大要犯全部抓到過一次了，市長再送你 30,000 元！']:['他會關三天，要是越獄了，再麻煩你。'])],[['收下',()=>pop('賞金 +'+m.toLocaleString()+' 元')]])}
 function act(){if(H.dead>0||X.mode()!=='foot')return null;const s=!room()&&H.y<3?doorD():99;
  if(s<9){if(pris&&Math.hypot(P.x-COP.x,P.z-COP.z)<34)return{n:'交給警察',f(){if(W.lv)return pop('你被通緝了，先甩掉警察');const i=pris.i;pris=null;deliver(i)}};if(cuffed&&ents.includes(cuffed)&&Math.hypot(cuffed.x-H.x,cuffed.z-H.z)<10)return{n:'交給警察',f(){if(W.lv)return pop('你被通緝了，先甩掉警察');const i=cuffed.want-1;drop(cuffed);cuffed=null;deliver(i)}}}
  if(cuffed&&carNear())return{n:'押上車',f(){if(pris)return pop('車上已經有一個犯人了');pris={i:cuffed.want-1};drop(cuffed);cuffed=null;resT=14+R()*10;hiss(300,.15,.25);pop('押上車了，開去警察局');goTo(COP.x,COP.z+8,'警察局')}};
  if(!cuffed){const e=near(2.4,e=>!e.jail&&e.hp>0&&(e.sur>0||e.stun>0&&!e.calm));if(e)return{n:'上銬',f(){cuff(e)}};if(window.MPX?.on()){const r=MPX.wantEnts().find(e=>e.anim==='kneel'&&Math.hypot(e.x-H.x,e.z-H.z)<2.4);if(r)return{n:'上銬',f(){MPX.tell({a:'wc',to:r.own,id:r.id})}}}}return null}
 // 撞得太兇，犯人會跳車
 function bump(k){if(pris&&k>.62&&R()<.4)escape('撞得太兇，')}
 function escape(s=''){if(!pris)return;const i=pris.i;pris=null;const q=nearLand(P.x+Math.cos(P.h)*2.6,P.z-Math.sin(P.h)*2.6,1),e=show(i,q[0],q[1],P.h,{hp:WANTED[i].hp*.4});if(e){e.calm=0;e.run=8;ST[i].e=e}pop(s+WANTED[i].n+'跳車逃走了！')}
 let syT=5;function update(dt){T0+=dt;if(window.MPX?.on()&&NET.me===0&&(syT-=dt)<0){syT=8;MPX.tell({a:'wp',s:ST.map(q=>[q.a,q.cx,q.cz,Math.round(q.p*1e3)/1e3,Math.round(q.mv)])})}if((warnT-=dt)<0){warnT=1;for(let i=0;i<10;i++){const q=ST[i];if(q.s&&T0>=q.u){const was=q.s;q.s=0;place(i);save();if(was===1)pop(WANTED[i].n+'越獄了！賞金剩 '+pay(i).toLocaleString()+' 元')}}if((T0|0)%30===0)save()}
  if(cuffed&&!ents.includes(cuffed))cuffed=null;const guest=window.MPX?.guest(),out=!room()&&!X.inSpace()&&F.y<45&&F.y>-5;
  for(let i=0;i<10;i++){const q=ST[i],e=q.e;if(e&&!ents.includes(e)){if(e.hp<=0&&!e.paid)killed(i);q.e=null}if(e&&e.hp<=0&&!e.paid)killed(i,e);if(q.s||q.e||pris&&pris.i===i||cuffed&&cuffed.want===i+1){continue}q.p=(q.p+1.25*dt/46.2)%4;if((q.mv-=dt)<0)place(i);if(!out||guest)continue;const[x,z,h]=at(q),d=Math.hypot(x-F.x,z-F.z);if(d<125&&d>(q.new_?0:38)&&!X.race.on())q.e=show(i,x,z,h)}
  for(let i=0;i<10;i++){const e=ST[i].e;if(!e||e.cuff)continue;const d=Math.hypot(e.x-F.x,e.z-F.z);if(e.calm&&(guest||d>165||!out&&!room())){drop(e);ST[i].e=null}else if(!e.calm&&d>190){drop(e);ST[i].e=null;ents.filter(q=>q.wg===i+1).forEach(drop)}}
  if(pris&&X.mode()==='car'&&WANTED[pris.i].g&&resT>0&&Math.hypot(P.vx,P.vz)>8&&!W.lv&&Math.hypot(P.x-COP.x,P.z-COP.z)>70&&(resT-=dt)<=0){const w=WANTED[pris.i],a=[P.x+Math.sin(P.h)*44,P.z+Math.cos(P.h)*44];for(let k=0;k<Math.min(4,w.g+1);k++){const q=nearLand(a[0]+(k-1)*2.6,a[1]+(k%2)*2.4,1.4);spawn('foe',{...LK.foe(w.l.shirt),gun:k%2,pist:k%2?0:1,bat:0},q[0],q[1],{hp:80,dmg:5,gang:w.n,hunt:1})}pop(w.n+'的手下來搶人了！')}
  drawTags()}
 function killed(i,e){if(e)e.paid=1;const q=ST[i],m=Math.round(pay(i)*.3);q.s=2;q.u=T0+DAY;q.e=null;S.cash+=m;mem.set('city-cash',S.cash);save();pop(WANTED[i].n+'被打倒了，只拿到三成，'+m.toLocaleString()+' 元')}
 function reset(){if(pris){const i=pris.i;pris=null;place(i)}for(const e of mine())if(!e.jail)drop(e);ents.filter(e=>e.wg).forEach(drop);cuffed=null;for(const q of ST)q.e=null}
 // 關在警察局的人
 const jailed=()=>WANTED.filter((_,i)=>ST[i].s===1);
 function cells(room,A){jailed().slice(0,8).forEach((w,k)=>{const[x,z]=[[-9,-5.6],[-9.1,-1.8],[-10.6,-5.9],[-10.6,-1.6],[-8.5,-6.8],[-8.5,-.6],[-9.9,-6.8],[-10,-.6]][k],e=spawn('civ',{...w.l,gun:0,pist:0,bat:0},room.x+x,room.z+z,{hp:999,in:'cop',jail:1,want:w.i+1,h:QX});if(e)e.max=999})}
 function text(){if(pris)return'把'+WANTED[pris.i].n+'押到警察局';if(cuffed)return carNear()?'按「押上車」':'帶'+WANTED[cuffed.want-1].n+'到車子旁邊';const e=mine().find(e=>e.sur>0);return e?'快去上銬，剩 '+Math.ceil(e.sur)+' 秒':''}
 function ui(btn,esc){return`<p class="lead">十大槍擊要犯</p><p>打到投降、上銬、押上車，交給警察就能領賞金。電擊棒電暈也能直接上銬。打死只有三成。</p><div class="wl">${WANTED.map((w,i)=>{const q=ST[i],st=q.s===1?'關在警察局，再 '+Math.max(1,Math.ceil((q.u-T0)/DAY))+' 天可能越獄':q.s===2?'受傷躲起來了，明天才會出現':pris&&pris.i===i?'在你車上':'最後出現在'+AREA[q.a][0];return`<div class="wi${q.s?' off':''}"><b>${i+1}</b><div><strong>${w.n}</strong><span>${pay(i).toLocaleString()} 元${q.n?'（抓過 '+q.n+' 次）':''}</span><small>${w.d}</small><small class="ar">${st}</small></div></div>`}).join('')}</div>${all?'<p>十個都抓過了，你是傳奇賞金獵人！</p>':'<p>十個都抓過一次，再送 30,000 元。</p>'}`}
 return{ai,hit,act,bump,escape,update,reset,cells,text,ui,ST,show,place,cuff,WANTED,AREA,deliver,pris:()=>pris,setPris:i=>pris={i},cuffed:()=>cuffed,add:d=>{T0+=d},at,
  sync(s){if(!Array.isArray(s)||s.length!==10)return;s.forEach((v,i)=>{const q=ST[i];if(q.e||!Array.isArray(v)||!v.every(Number.isFinite)||!AREA[v[0]|0]||Math.abs(v[1])>3000||Math.abs(v[2])>3000)return;Object.assign(q,{a:v[0]|0,cx:v[1],cz:v[2],p:((v[3]%4)+4)%4,mv:Math.max(20,v[4])})})},
  // 連線：朋友幫我上銬、朋友交人
  give(e,to){const i=e.want-1;ST[i].e=null;drop(e);MPX.tell({a:'wg',to,w:i,x:Math.round(e.x*10)/10,z:Math.round(e.z*10)/10})},take(i,x,z){if(!WANTED[i]||cuffed)return;const e=show(i,x,z,0);if(e){ST[i].e=e;cuff(e)}},shared(i,far){const q=ST[i];if(!q)return;if(q.e&&ents.includes(q.e))drop(q.e);q.e=null;if(!far){const m=pay(i);S.cash+=m;mem.set('city-cash',S.cash);pop('隊友交出'+WANTED[i].n+'，你也拿到 '+m.toLocaleString()+' 元')}q.s=1;q.n++;q.u=T0+DAY*3;save()}}}
