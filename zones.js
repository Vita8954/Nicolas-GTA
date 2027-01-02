/* 進到新的區域，跳出地名和路名 */
function setupZones(F,ok){const el=document.getElementById('zone'),A=el.firstElementChild,B=el.lastElementChild;
 const NA=[['北門老街','北門老街','總統府前','總統府前','北門老街','摩天輪廣場'],['北門老街','北邊大樓區','北邊大樓區','落日塔商圈','東公園','東邊老街'],['西邊公園','落日塔商圈','落日塔商圈','落日塔商圈','東邊老街','東邊老街'],['西邊公園','西門巷','落日塔商圈','落日塔商圈','購物街','購物街'],['西公園','西公園','警察局前','警察局前','購物街','購物街'],['河岸老街','河岸老街','河岸老街','河岸公園','河岸老街','河岸老街']];
 const NS={'-9':'石橋路','-8':'石橋路','-7':'風車路','-6':'竹林路','-5':'果園路','-4':'風車路','-3':'竹林路','-2':'銀行路','-1':'果園路',0:'西環路',1:'海風路',2:'燈塔路',3:'落日大道',4:'星光路',5:'浪花路',6:'東環路',7:'賽車路'},EW={0:'北環路',1:'總統府路',2:'紅磚街',3:'中央路',4:'咖啡街',5:'市場街',6:'河岸路',8:'南岸一路',9:'南岸二路',10:'南岸三路',11:'南岸四路',12:'南岸五路',13:'南岸六路',14:'南岸七路'};
 const area=(x,z,y)=>{if(y<-60||y>90)return'';if(Math.hypot(x-LAB.x,z-LAB.z)<46)return'廢棄研究所';if(Math.hypot(x-BANK.x,z-BANK.z)<48)return'落日銀行前';if(x>296&&z>296)return'落日賽車場';if(z<-330&&Math.abs(x)<120)return'火箭發射台';if(x<-300&&x>-420&&Math.abs(z)<70)return'我的家';if(x>236&&x<440&&Math.abs(z)<150)return'軍隊基地';
  if(Math.abs(x)<=221&&Math.abs(z)<=221){const c=Math.max(0,Math.min(5,Math.floor((x+210)/70))),r=Math.max(0,Math.min(5,Math.floor((z+210)/70)));return NA[r][c]}
  if(z>221&&z<=300)return Math.min(Math.abs(x-140),Math.abs(x+140))<13&&y>-2?'落日河紅橋':'落日河';if(z>300&&z<341&&x>-646&&x<296)return'河濱公園';
  if(z>=341&&z<790&&x>-646&&x<=296)return z>690&&x<160?'南岸住宅區':x<-300?'南岸西區':x>130?'南岸東區':z>600?'南岸公園':'南岸市中心';return'外海'};
 const street=(x,z,y)=>{if(y>3&&y<12&&deckGap(x,z)<9)return'高架環線';const i=Math.round((x+210)/70),j=Math.round((z+210)/70),dx=Math.abs(x-(i*70-210)),dz=Math.abs(z-(j*70-210)),n=Math.abs(x)<221&&Math.abs(z)<221||x>-646&&x<292&&z>341&&z<782;if(!n)return'';if(dx<13.5&&dx<=dz)return NS[i]||'';if(dz<13.5)return EW[j]||'';return''};
 let a0='',s0='',an='',sn='',at=0,st=0,show=0,acc=0;return dt=>{acc+=dt;if(show>0&&(show-=dt)<=0)el.classList.remove('on');if(acc<.2)return;const d=acc;acc=0;if(!ok()){a0=an='';if(show>0){show=0;el.classList.remove('on')}return}
  const a=area(F.x,F.z,F.y),s=street(F.x,F.z,F.y);if(a!==an){an=a;at=0}else at+=d;if(s!==sn){sn=s;st=0}else st+=d;
  const na=a&&a!==a0&&at>.7&&a!=='外海',ns=s&&s!==s0&&st>.9;if(a==='外海'&&at>.7)a0=a;if(!na&&!ns)return;A.textContent=na?a:'';A.hidden=!na;B.textContent=s;B.hidden=!s;if(na)a0=a;s0=s;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');show=na?3.6:2.2}}
