/* 手機、平板：不讓瀏覽器把整個畫面放大。萬一還是被放大，自動縮回來 */
const ZOOM=(()=>{const vv=window.visualViewport,meta=document.querySelector('meta[name=viewport]'),A='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no',B='width=device-width,initial-scale=1.0,minimum-scale=1,maximum-scale=1,user-scalable=no';let on=false,tm=0,flip=0,last=null;
 if(meta)meta.content=A;const no=e=>{if(e.cancelable)e.preventDefault()},o={passive:false};
 for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,no,o);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale!==undefined&&e.scale!==1)no(e)},o);
 // 連點兩下空白的地方也不放大；按鈕和輸入框照常
 document.addEventListener('touchend',e=>{const t=e.changedTouches[0],n=e.timeStamp;if(!t)return;if(last&&n-last[0]<350&&!(e.target.closest&&e.target.closest('button,input,textarea,select,a,label,[onclick],[data-a]')))no(e);last=[n]},o);
 document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!a||!/INPUT|TEXTAREA/.test(a.tagName))scrollTo(0,0)},60));
 // 縮不回去的話，就把畫面反方向縮小，讓所有按鈕都在看得到的範圍裡
 function fit(){const b=document.body;if(!b||!vv)return;const s=vv.scale;if(s<=1.01){if(on){on=false;b.style.transform=b.style.transformOrigin=''}return}on=true;b.style.transformOrigin='0 0';b.style.transform=`translate(${vv.pageLeft}px,${vv.pageTop}px) scale(${1/s})`}
 function check(){if(!vv)return;if(vv.scale<=1.01)return fit();if(on)return fit();clearTimeout(tm);if(meta){flip^=1;meta.content=flip?B:A}tm=setTimeout(fit,260)}
 if(vv){vv.addEventListener('resize',check);vv.addEventListener('scroll',check);setInterval(()=>{if(vv.scale>1.01||on)check()},1500)}
 return{check,fit,on:()=>on}})();
