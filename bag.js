/* 包包：8 格，放外帶的食物和回血瓶。在手機裡打開；吃東西要 2 秒，被打到會中斷；被打倒掉一半，回去撿得到 */
const FOOD={
 noodle:{n:'牛肉麵',c:60,hp:60,v:'吃',i:'bowl',col:'#c8321f'},bento:{n:'招牌便當',c:100,hp:100,v:'吃',i:'box',col:'#d9591b'},rice:{n:'御飯糰',c:50,hp:60,v:'吃',i:'rice',col:'#f3efe6'},
 sushi:{n:'綜合壽司',c:80,hp:50,v:'吃',i:'box',col:'#2c5d63'},steak:{n:'鐵板牛排',c:150,hp:100,v:'吃',i:'bowl',col:'#6a4330'},
 pot:{n:'回血瓶',c:120,hp:50,v:'喝',i:'pot',col:'#e0304a',s:1},aid:{n:'急救包',c:150,hp:100,vest:1,v:'用',i:'aid',col:'#2f8f6b'},vit:{n:'維他命',c:120,hp:100,v:'吃',i:'pot',col:'#f0b23a'},
 tea:{n:'星光奶茶',c:50,fast:40,v:'喝',i:'cup',col:'#e8a11c'},dtea:{n:'珍珠奶茶',c:60,fast:40,v:'喝',i:'cup',col:'#a9744a'},drink:{n:'能量飲料',c:60,fast:40,v:'喝',i:'pot',col:'#1f74c9'},
 coffee:{n:'手沖咖啡',c:70,pow:60,v:'喝',i:'cup',col:'#5a4232'},latte:{n:'拿鐵',c:80,pow:60,v:'喝',i:'cup',col:'#c9a36a'}};
const BAGN=8,SHOPF={0:['noodle'],1:['tea'],4:['coffee'],6:['bento'],7:['pot','aid'],metro:['rice']};
const FICO={bowl:c=>`<path d="M5 19h30a15 13 0 0 1-9 12v3H14v-3A15 13 0 0 1 5 19z" fill="${c}"/><path d="M9 18c2-6 5-3 7-6s5 2 7 0 6 1 8 6z" fill="#f4d9a0"/><path d="M27 4l-6 12M32 6l-8 11" stroke="#fff1dc" stroke-width="2"/>`,
 box:c=>`<rect x="4" y="11" width="32" height="20" rx="4" fill="${c}"/><rect x="7" y="14" width="13" height="14" rx="2" fill="#fbf6ea"/><circle cx="13.500" cy="21" r="2.600" fill="#c8321f"/><rect x="22" y="14" width="11" height="6" rx="2" fill="#8fbf5a"/><rect x="22" y="22" width="11" height="6" rx="2" fill="#f0b23a"/>`,
 rice:c=>`<path d="M20 5c4 0 16 20 15 25-1 4-29 4-30 0C4 25 16 5 20 5z" fill="${c}"/><rect x="13" y="20" width="14" height="13" rx="2" fill="#22302a"/>`,
 cup:c=>`<path d="M10 12h20l-3 23H13z" fill="${c}"/><rect x="8" y="8" width="24" height="5" rx="2.500" fill="#fff1dc"/><path d="M22 8l4-6" stroke="#ff5a36" stroke-width="3"/><path d="M12 20h16l-1 7H13z" fill="#fff1dc" opacity=".85"/>`,
 pot:c=>`<rect x="15" y="3" width="10" height="5" rx="1.500" fill="#fff1dc"/><path d="M16 8h8v4c5 2 7 6 7 10v9a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4v-9c0-4 2-8 7-10z" fill="${c}"/><path d="M18 18h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#fff"/>`,
 aid:c=>`<path d="M14 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" fill="none" stroke="#fff1dc" stroke-width="3"/><rect x="4" y="10" width="32" height="23" rx="4" fill="${c}"/><path d="M17.500 15h5v4.500H27v5h-4.500V29h-5v-4.500H13v-5h4.500z" fill="#fff"/>`};
const ownK=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function setupBag(X){const{S,F,H,HR,mem,pop,blip,hiss,$,scene}=X,yen=n=>n.toLocaleString()+' 元';
 let L=[],sel=0,note='',drop=null,gvT=0;try{const q=JSON.parse(mem.get('city-bag')||'[]');if(Array.isArray(q))L=q.filter(k=>typeof k==='string'&&ownK(FOOD,k)).slice(0,BAGN)}catch{}
 const save=()=>mem.set('city-bag',JSON.stringify(L)),ico=k=>`<svg viewBox="0 0 40 40" aria-hidden="true">${FICO[FOOD[k].i](FOOD[k].col)}</svg>`;
 const desc=k=>{const f=FOOD[k];return f.hp?(f.hp>=100?'生命補滿':'生命補 '+f.hp)+(f.vest&&!X.diff().reserve?'，防彈衣也補滿':''):f.fast?'40 秒跑更快':'60 秒傷害提高'},sec=k=>FOOD[k].s||2;
 function effect(k){const f=FOOD[k];if(f.hp)H.hp=Math.min(100,H.hp+f.hp);if(f.vest&&!X.diff().reserve){H.ar=200;H.vestCd=0}if(f.fast)H.fast=f.fast;if(f.pow)H.pow=f.pow;blip(600,900,.1,.12,'triangle');return f.n+'：'+desc(k)}
 /* 手上拿的東西 */
 const hand=new T.Group(),M=(c,r=.6)=>new T.MeshStandardMaterial({color:c,roughness:r}),prop={};hand.position.set(0,-.09,.05);hand.rotation.x=Math.PI;hand.visible=false;HR.J.handR.add(hand);
 {const a=(k,...m)=>{const g=new T.Group();for(const[q,c,x,y,z]of m){const o=new T.Mesh(q,M(c));o.position.set(x||0,y||0,z||0);g.add(o)}g.visible=false;hand.add(g);prop[k]=g};a('cup',[new T.CylinderGeometry(.042,.032,.13,18),'#c98a4a'],[new T.CylinderGeometry(.045,.045,.014,18),'#fff1dc',0,.07]);a('pot',[new T.CylinderGeometry(.034,.036,.1,16),'#e0304a'],[new T.CylinderGeometry(.014,.02,.05,12),'#fff1dc',0,.07]);a('box',[new T.BoxGeometry(.15,.05,.11),'#d9591b'],[new T.BoxGeometry(.135,.012,.095),'#fbf6ea',0,.028])}
 /* 掉在地上的包包 */
 const bagM=new T.Group();{const o=(g,c,x,y,z)=>{const m=new T.Mesh(g,M(c,.8));m.position.set(x,y,z);m.castShadow=true;bagM.add(m)};o(new T.BoxGeometry(.42,.5,.24),'#c65a2a',0,.27,0);o(new T.BoxGeometry(.32,.22,.08),'#8a3a1c',0,.2,.15);o(new T.BoxGeometry(.44,.12,.26),'#8a3a1c',0,.5,0);o(new T.TorusGeometry(.07,.016,8,16),'#2b1a14',0,.58,0);const b=new T.Mesh(new T.CylinderGeometry(.34,.34,5,20,1,true),new T.MeshBasicMaterial({color:'#ffb35c',transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false,toneMapped:false}));b.position.y=2.5;bagM.add(b);bagM.visible=false;scene.add(bagM)}
 // 被打倒：隨機掉一半（單數多掉一個），放在倒下的地方；在房子裡就放在門口
 function lose(){H.eat=null;const n=Math.ceil(L.length/2);if(!n)return;const it=[];for(let i=0;i<n;i++)it.push(L.splice(Math.random()*L.length|0,1)[0]);sel=0;save();const r=X.room(),sp=X.inSpace()||F.y<-3&&!r;let x=F.x,z=F.z,y=F.y;if(r){const d=r.d;x=d.x+(d.nx||0)*1.6;z=d.z+(d.nz||0)*1.6;y=0}
  if(sp){setTimeout(()=>pop('包包掉了 '+n+' 個東西，撿不回來了'),3000);return}const l=nearLand(x,z,1.2,y);drop={x:l[0],z:l[1],y:X.base(l[0],l[1],y+.6),it,t:300};setTimeout(()=>pop('包包掉了 '+n+' 個東西，5 分鐘內可以回去撿'),3000)}
 const act=()=>drop&&!X.room()&&!X.inSpace()&&Math.hypot(drop.x-H.x,drop.z-H.z)<2.4&&Math.abs(drop.y-H.y)<2.5?{n:'撿包包',f(){let n=0;while(drop.it.length&&L.length<BAGN){L.push(drop.it.pop());n++}save();if(!n)return pop('包包滿了，先吃掉一些');pop('撿回 '+n+' 個東西');blip(660,990,.15,.14,'triangle');if(!drop.it.length)drop=null}}:null;
 /* 吃東西 */
 function start(i){const k=L[i];if(!k||H.dead>0)return;const f=FOOD[k];if(H.eat)return pop('正在'+FOOD[H.eat.k].v+'東西');if(f.hp&&H.hp>=100&&!(f.vest&&!X.diff().reserve&&H.ar<200))return pop('生命是滿的，先留著');H.scope=false;H.eat={k,i,t:sec(k),T:sec(k)};hiss(700,.1,.12)}
 function hit(){if(!H.eat)return;const f=FOOD[H.eat.k];H.eat=null;pop('被打到了，'+f.n+'沒'+f.v+'成。先找地方躲')}
 let uiK=null;function hud(){const e=H.eat,b=$('eat');if((e?e.k:'')!==uiK){uiK=e?e.k:'';b.hidden=!e;if(e)b.firstElementChild.textContent='正在'+FOOD[e.k].v+FOOD[e.k].n;for(const q in prop)prop[q].visible=!!e&&q===({cup:'cup',pot:'pot',aid:'box',box:'box',bowl:'box',rice:'box'})[FOOD[e.k].i]}if(e)b.lastElementChild.firstElementChild.style.width=(1-e.t/e.T)*100+'%';hand.visible=!!e&&/foot|float/.test(X.mode())}
 function update(dt){if(H.dead>0)H.eat=null;const e=H.eat;if(e){e.t-=dt;if(e.t<=0){H.eat=null;let i=L[e.i]===e.k?e.i:L.indexOf(e.k);if(i>=0){L.splice(i,1);if(sel>=L.length)sel=Math.max(0,L.length-1);save();pop(effect(e.k))}}}hud();if(drop&&(drop.t-=dt)<=0)drop=null;bagM.visible=!!drop&&!X.room()&&!X.inSpace()&&Math.hypot(drop.x-F.x,drop.z-F.z)<140;if(bagM.visible){bagM.position.set(drop.x,drop.y,drop.z);bagM.rotation.y+=dt*.9}}
 /* 介面 */
 const btn=(a,s,x='')=>`<button data-a="b-${a}" ${x}>${s}</button>`,mate=()=>{const M_=window.MPX?.on()&&!X.inSpace()?MPX.roomMates():[];return M_.map(m=>({...m,d:Math.hypot(m.x-H.x,m.z-H.z,(m.y-H.y)*2)})).filter(m=>m.d<8).sort((a,b)=>a.d-b.d).slice(0,3)};
 function ui(){const k=L[sel];return`<p class="lead">包包，${L.length}／${BAGN} 格</p><div class="bag">${Array.from({length:BAGN},(_,i)=>L[i]?btn('s'+i,ico(L[i])+FOOD[L[i]].n,`aria-pressed="${i===sel}"`):'<span>空的</span>').join('')}</div>`+(k?`<p class="lead">${FOOD[k].n}</p><p>${desc(k)}，要 ${sec(k)} 秒，被打到會中斷。</p><div class="opts">${btn('u'+sel,FOOD[k].v==='用'?'使用':FOOD[k].v+'掉','class="main"')}${mate().map(m=>btn('g'+m.i+sel,'給 '+X.esc(MPX.who(m.i)))).join('')}${btn('x'+sel,'丟掉')}</div>`:`<p>到有賣吃的店，或百貨 4F、5F、7F、8F，買東西的時候選「放包包」。</p>`)+`<p>隨身急救包 ${H.kit||0} 個，血快沒時自動用，不佔格子。</p><p>被打倒會掉一半，5 分鐘內回到倒下的地方可以撿回來。</p><p role="status">${note}</p>`}
 // 店裡每樣東西的卡片：現在吃，或放包包
 const card=(k,c=FOOD[k].c)=>{const f=FOOD[k],no=S.cash<c;return`<div class="gd">${ico(k)}<div><b>${f.n}</b><small>${yen(c)}，${desc(k)}</small></div><div class="two">${btn('e:'+k,'現在'+f.v,no?'disabled':'')}${btn('p:'+k,L.length>=BAGN?'包包滿了':'放包包',no||L.length>=BAGN?'disabled':'')}</div></div>`};
 let shop=0;function shopUi(){return`<p class="lead">你有 ${yen(S.cash)}，包包 ${L.length}／${BAGN} 格。</p>${SHOPF[shop].map(k=>card(k)).join('')}<p id="umsg" role="status">${note}</p>`}
 function openShop(k){shop=k;X.sheet('shop')}
 function open(k){note='';return k==='shop'?[shop==='metro'?'車站小店':SHOPS[shop][0],shopUi]:['手機',ui]}
 function click(a){const c=a[0];if(c==='s'){sel=+a[1];note='';return 1}if(c==='u'){start(+a[1]);return 0}if(c==='x'){const k=L[+a[1]];L.splice(+a[1],1);sel=Math.max(0,Math.min(sel,L.length-1));save();note=k?FOOD[k].n+'丟掉了。':'';return 1}
  if(c==='g'){const i=+a[1],n=+a[2],k=L[n];if(!k||!window.MPX?.on())return 1;L.splice(n,1);sel=Math.max(0,Math.min(sel,L.length-1));save();MPX.give(i,k);note=FOOD[k].n+'給'+X.esc(MPX.who(i))+'了。';return 1}
  const k=a.slice(2);if((c==='e'||c==='p')&&ownK(FOOD,k)){const f=FOOD[k];if(S.cash<f.c||c==='p'&&L.length>=BAGN)return 1;S.cash-=f.c;mem.set('city-cash',S.cash);if(c==='e')note=effect(k)+'。';else{L.push(k);save();note=f.n+'放進包包了，'+L.length+'／'+BAGN+' 格。';blip(660,990,.12,.12,'triangle')}X.thanks()}return 1}
 // 朋友給的東西；包包滿了就退回去
 function got(k,nm,i,back){if(typeof k!=='string'||!ownK(FOOD,k)||performance.now()-gvT<120)return;gvT=performance.now();if(L.length>=BAGN){if(!back)MPX.give(i,k,1);return}L.push(k);save();pop(back?nm+'的包包滿了，'+FOOD[k].n+'還給你':nm+'給你'+FOOD[k].n+'，放進包包了');blip(660,990,.15,.14,'triangle')}
 return{update,ui,open,click,card,openShop,act,lose,hit,got,sells:k=>ownK(SHOPF,k),note:s=>s===undefined?note:(note=s),drop:()=>drop,list:()=>L,start,dbg:{set:q=>{L=q;save()}}}}
