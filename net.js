/* 連線：一個人開房間當房主，其他人用 6 碼房號加入，最多 4 人。
   房主把收到的資料轉給所有人。畫面上的位置用 state（一直更新、舊的就丟掉），重要的事用 event（一定送到）。 */
const NET=(()=>{
 const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='nicolas-gta-v1-',MAX=4,L={};
 const o={room:'',me:-1,host:false,players:new Map(),on:(k,f)=>{(L[k]=L[k]||[]).push(f)},opts:{}};
 const fire=(k,...a)=>(L[k]||[]).forEach(f=>f(...a));
 let peer=null,links=new Map(),up=null,seq=0,beat=0,closed=false,kicked=new Set();
 const code=()=>{const r=crypto.getRandomValues(new Uint32Array(6));return[...r].map(v=>ABC[v%ABC.length]).join('')};
 const why=e=>({'peer-unavailable':'找不到這個房間。檢查房號，或請房主確認房間還開著。','unavailable-id':'房號剛好重複了，請再按一次。','browser-incompatible':'這個瀏覽器不支援連線，請換 Safari 或 Chrome。',network:'連不到配對伺服器，請檢查網路。','server-error':'配對伺服器暫時沒有回應，等一下再試。','socket-error':'連不到配對伺服器，請檢查網路。','socket-closed':'和配對伺服器斷線了。'})[e&&e.type]||'連線出錯了，請再試一次。';
 const start=id=>new Promise((ok,no)=>{let done=false;peer=id?new Peer(id,o.opts):new Peer(o.opts);const t=setTimeout(()=>{if(!done){done=true;no({type:'network'})}},15000);peer.on('open',()=>{if(!done){done=true;clearTimeout(t);ok()}});peer.on('error',e=>{if(!done){done=true;clearTimeout(t);no(e)}else if(e.type==='peer-unavailable')fire('fail',why(e))});peer.on('disconnected',()=>{if(!closed&&!peer.destroyed)setTimeout(()=>{try{!closed&&peer.disconnected&&!peer.destroyed&&peer.reconnect()}catch{}},2000)})});
 // 收到的東西都是別人傳來的，先檢查格式和大小
 const ok=m=>m&&typeof m==='object'&&typeof m.k==='string'&&m.k.length<16;
 const put=(c,m)=>{try{c&&c.open&&c.send(m)}catch{}};
 const roster=()=>{const p=[...o.players].map(([i,q])=>[i,q.at]);links.forEach(l=>put(l.c,{k:'who',p,you:l.i}));fire('players')};
 const drop=c=>{const l=links.get(c.peer);if(!l||l.c!==c)return;links.delete(c.peer);o.players.delete(l.i);fire('left',l.i);roster()};
 const got=(m,from)=>{if(m.k==='s'){const p=o.players.get(from);if(!p||!(m.n>(p.n||0)))return;p.n=m.n;p.lost=(p.lost||0);p.st=m.d;p.at=Date.now();fire('state',from,m.d)}else if(m.k==='e')fire('event',from,m.d)};
 function accept(c){c.on('open',()=>{if(kicked.has(c.peer)||o.players.size>=MAX){put(c,{k:'no',r:kicked.has(c.peer)?'房主請你離開了。':'房間滿了，最多 4 個人。'});return setTimeout(()=>c.close(),400)}let i=1;while(o.players.has(i))i++;links.set(c.peer,{c,i,t:Date.now()});o.players.set(i,{at:Date.now(),n:0});fire('joined',i);roster()});
  c.on('data',m=>{const l=links.get(c.peer);if(!l||!ok(m))return;l.t=Date.now();if(m.k==='ping')return put(c,{k:'pong',t:m.t});if(m.k==='s'||m.k==='e'){got(m,l.i);links.forEach(q=>q!==l&&put(q.c,{k:m.k,n:m.n,d:m.d,f:l.i}))}});c.on('close',()=>drop(c));c.on('error',()=>drop(c))}
 o.create=async()=>{o.leave();closed=false;kicked=new Set();for(let i=0;;i++){o.room=code();try{await start(PRE+o.room);break}catch(e){try{peer.destroy()}catch{}if(e.type==='unavailable-id'&&i<3)continue;throw why(e)}}o.host=true;o.me=0;o.players.set(0,{at:Date.now(),n:0});peer.on('connection',accept);beat=setInterval(()=>{const n=Date.now();links.forEach(l=>{if(n-l.t>12000){try{l.c.close()}catch{}drop(l.c)}})},2000);fire('players');return o.room};
 o.join=async r=>{o.leave();closed=false;r=String(r).toUpperCase().replace(/[^A-Z0-9]/g,'');if(r.length!==6)throw'房號是 6 個英文字或數字。';try{await start()}catch(e){throw why(e)}o.room=r;o.host=false;return new Promise((yes,no)=>{const c=up=peer.connect(PRE+r,{reliable:false,serialization:'json'});let done=false;const bad=s=>{if(!done){done=true;clearTimeout(t);o.leave();no(s)}},t=setTimeout(()=>bad('找到了房間，但你們的網路連不起來。兩邊都換成 WiFi 再試一次。'),20000);L.fail=[bad];
   c.on('data',m=>{if(!ok(m))return;if(m.k==='no'){const w=String(m.r).slice(0,40);if(!done)return bad(w);o.leave();return fire('closed',w)}if(m.k==='pong'){o.ping=Math.round(performance.now()-m.t);o.seen=Date.now();return}if(m.k==='who'&&Array.isArray(m.p)){o.me=m.you;const now=new Set(m.p.map(q=>q[0]));now.forEach(i=>o.players.has(i)||(o.players.set(i,{at:Date.now(),n:0}),done&&fire('joined',i)));[...o.players.keys()].forEach(i=>now.has(i)||(o.players.delete(i),fire('left',i)));if(!done){done=true;clearTimeout(t);o.seen=Date.now();beat=setInterval(()=>{put(c,{k:'ping',t:performance.now()});if(Date.now()-o.seen>12000){o.leave();fire('closed','和房主斷線了。')}},1000);yes(r)}fire('players');return}got(m,m.f??0)});
   c.on('close',()=>{if(!done)return bad('房間關掉了。');if(!closed){o.leave();fire('closed','房主離開了，房間關掉了。')}});c.on('error',()=>bad('連線中斷了，請再試一次。'))})};
 const all=m=>o.host?links.forEach(l=>put(l.c,{...m,f:0})):put(up,m);
 o.state=d=>all({k:'s',n:++seq,d});o.event=d=>all({k:'e',d});
 o.kick=i=>{if(o.host)links.forEach((l,id)=>{if(l.i===i){kicked.add(id);put(l.c,{k:'no',r:'房主請你離開了。'});setTimeout(()=>{try{l.c.close()}catch{}drop(l.c)},300)}})};
 // 直接連線還是經過轉送
 o.route=async()=>{const c=o.host?[...links.values()][0]?.c:up,pc=c&&c.peerConnection;if(!pc)return'';const s=await pc.getStats();let r='';s.forEach(v=>{if(v.type==='candidate-pair'&&v.state==='succeeded'&&(v.nominated||v.selected)){const a=s.get(v.localCandidateId),b=s.get(v.remoteCandidateId);r=[a,b].some(q=>q&&q.candidateType==='relay')?'轉送':'直接'}});return r};
 o.leave=()=>{closed=true;clearInterval(beat);links.forEach(l=>{try{l.c.close()}catch{}});links.clear();try{up&&up.close()}catch{}up=null;try{peer&&peer.destroy()}catch{}peer=null;o.players.clear();o.me=-1;o.host=false;o.room='';o.ping=undefined;seq=0};
 return o})();
