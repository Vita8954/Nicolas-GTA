/* 存檔：自動存在這台裝置，也能變成一段代碼帶走。SAVE.get / SAVE.set 給 game.js 的 mem 用 */
const SAVE=(()=>{
 const M={},PRE='city-',SKIP=/^city-(mute|limit)$/;let ok=false,frozen=false,at=0;
 try{localStorage.setItem('city-test','1');ok=localStorage.getItem('city-test')==='1';localStorage.removeItem('city-test');for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE))M[k]=localStorage.getItem(k)}}catch{ok=false}
 const get=k=>k in M?M[k]:null;
 const set=(k,v)=>{if(frozen)return;M[k]=String(v);try{localStorage.setItem(k,M[k]);at=Date.now()}catch{ok=false}};
 const sum=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
 const enc=s=>{let b='';new TextEncoder().encode(s).forEach(c=>b+=String.fromCharCode(c));return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 const dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
 const code=()=>{const o={};for(const k in M)if(!SKIP.test(k))o[k.slice(PRE.length)]=M[k];const b=enc(JSON.stringify(o));return'LRC1.'+b+'.'+sum(b)};
 // 別人給的代碼只當資料看：名字裡的標籤符號拿掉，數字限制範圍
 const clean=v=>typeof v==='string'?v.replace(/[<>&"'`]/g,'').slice(0,60):Array.isArray(v)?v.slice(0,60).map(clean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).slice(0,120).filter(([k])=>/^[\w-]{1,24}$/.test(k)&&k!=='__proto__').map(([k,q])=>[k,clean(q)])):typeof v==='number'?(isFinite(v)?v:0):v;
 const read=t=>{const m=/LRC1\.([\w-]+)\.([a-z0-9]+)/.exec(String(t).replace(/\s+/g,''));if(!m||sum(m[1])!==m[2])return null;try{const o=JSON.parse(dec(m[1])),r={};for(const k in o){if(!/^[a-z]{2,12}$/.test(k)||typeof o[k]!=='string'||o[k].length>20000)continue;let v;try{v=JSON.parse(o[k])}catch{v=o[k]}v=clean(v);if(k==='cash')v=Math.max(0,Math.min(99999999,Math.floor(+v)||0));r[PRE+k]=typeof v==='string'?v:JSON.stringify(v)}return Object.keys(r).length?r:null}catch{return null}};
 const load=r=>{for(const k in M)if(!SKIP.test(k)){delete M[k];try{localStorage.removeItem(k)}catch{}}for(const k in r){M[k]=r[k];try{localStorage.setItem(k,r[k])}catch{ok=false}}frozen=true};
 // iPhone、iPad 和 Mac 的 Safari 會在關掉瀏覽器時，清掉嵌在別的網站裡的頁面存的東西
 const ua=navigator.userAgent,apple=/iP(hone|ad|od)/.test(ua)||/Macintosh/.test(ua)&&(navigator.maxTouchPoints>1||/Safari/.test(ua)&&!/Chrom|Edg|Firefox/.test(ua)),risky=()=>{let f=true;try{f=self!==top}catch{}return apple&&f};
 return{get,set,code,read,load,risky,ok:()=>ok,has:()=>!!(M['city-pos']||M['city-cash']),time:()=>at,frozen:()=>frozen}})();
