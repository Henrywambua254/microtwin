'use strict';
/* MicroTwin anonymous usage totals. Copyright (c) 2026 Henry Wambua. MIT licence. */
let usageOn=true;
try{usageOn=localStorage.getItem('microtwin-usage')!=='off'}catch(e){}
const USED=new Set(['visits']),SENT=new Set();

/* Totals are kept apart by place: d = website on a computer, m = website on a phone or tablet, w = Windows app.
   x holds the kind of device and the time of day. No name, email or ID is ever sent. */
const USAGE=(()=>{
  const ua=navigator.userAgent,hint=navigator.userAgentData;
  const mobile=!!(hint&&hint.mobile)||/Android|iPhone|iPad|iPod|Mobile/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
  const sGet=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},sSet=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}};
  const day=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
  return{
    place:window.microtwin?'w':mobile?'m':'d',
    os:/Android/i.test(ua)?'android':/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'ios':/Windows/.test(ua)?'win':/Macintosh/.test(ua)?'mac':'other',
    home:!window.microtwin&&(matchMedia('(display-mode:standalone)').matches||navigator.standalone===true),
    old:new Set(['visits','app','install','popup','download','run','cpu','lab','learn','cmp','challenge','report','share','account','z80','i8085']),
    split:new Set(['visits','run','cpu','lab','learn','cmp','challenge','report','share','account','z80','i8085','example','lesson','quiz','tutorial','error']),
    get,set,sGet,sSet,day,today:day(),stores:set('microtwin-test','1'),
    active:0,moved:Date.now(),off:false
  };
})();
/* What this tab has already sent today */
if((USAGE.sGet('microtwin-sent-day')||USAGE.today)===USAGE.today){
  try{for(const k of JSON.parse(USAGE.sGet('microtwin-sent'))||[])SENT.add(k)}catch(e){}
  USAGE.active=+USAGE.sGet('microtwin-active')||0;
}
function countable(){
  if(!usageOn||!FIREBASE.apiKey||!/^https?:$/.test(location.protocol)||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return false;
  try{return localStorage.getItem('microtwin-admin')!=='1'}catch(e){return true}
}
function splitKeys(){
  const U=USAGE,p=U.place+'.',out=[],h=new Date().getHours();
  for(const k of USED){const n=k==='app'?'visits':k;if(U.split.has(n))out.push(p+n)}
  if(U.stores){
    if(U.get('microtwin-day')!==U.day())out.push(p+'people');
    if(U.get('microtwin-known')!=='1')out.push(p+'new');
  }
  for(const[s,n]of[[60,'t1'],[300,'t5'],[900,'t15'],[1800,'t30']])if(U.active>=s)out.push(p+n);
  if(!['night','morning','afternoon','evening'].some(k=>SENT.has('x.'+k)))out.push('x.'+(h<6?'night':h<12?'morning':h<17?'afternoon':'evening'));
  out.push('x.'+U.os);
  if(U.home)out.push('x.home');
  return out;
}
function saveSent(){USAGE.sSet('microtwin-sent',JSON.stringify([...SENT]));USAGE.sSet('microtwin-sent-day',USAGE.today)}
function postUsage(keys){
  if(!keys.length)return;
  const dotted=keys.some(k=>k.includes('.')),day=USAGE.day();
  keys.forEach(k=>SENT.add(k));saveSent();
  const base=`projects/${FIREBASE.projectId}/databases/(default)/documents`;
  fetch(`https://firestore.googleapis.com/v1/${base}:commit?key=${FIREBASE.apiKey}`,{
    method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},
    body:JSON.stringify({writes:[{update:{name:`${base}/usage/${new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}`,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:keys.map(k=>({fieldPath:k,increment:{integerValue:'1'}}))}]})
  }).then(r=>{
    if(!r.ok)throw r.status;
    if(!dotted)return;
    USAGE.set('microtwin-split','ok');
    if(keys.some(k=>k.endsWith('.people')))USAGE.set('microtwin-day',day);
    if(keys.some(k=>k.endsWith('.new')))USAGE.set('microtwin-known','1');
  }).catch(e=>{
    keys.forEach(k=>SENT.delete(k));saveSent();
    /* The rules do not allow the split counters yet: keep the older totals working. */
    if(dotted&&(e===403||e===400)){
      USAGE.off=true;USAGE.set('microtwin-split','');
      if(keys.some(k=>!k.includes('.')))setTimeout(sendUsage,1000);
    }
  });
}
function sendUsage(){
  if(!countable())return;
  if(user)USED.add('account');
  const old=[...USED].filter(k=>USAGE.old.has(k)&&!SENT.has(k)),more=USAGE.off?[]:splitKeys().filter(k=>!SENT.has(k));
  if(USAGE.get('microtwin-split')==='ok')postUsage([...old,...more]);
  else{postUsage(old);postUsage(more)}
}
function countOn(name,f){const old=ACT[name];if(!old)return;ACT[name]=(...a)=>{f(...a);return old(...a)}}
const ran=()=>{if(app.ws!=='learn'){USED.add('run');USED.add(app.id)}};
countOn('run',ran);countOn('step',ran);
countOn('ws',w=>{if(['cpu','lab','learn','cmp'].includes(w))USED.add(w)});
countOn('share',()=>USED.add('share'));
countOn('chtest',()=>USED.add('challenge'));
/* These parts are defined in files that load later. */
addEventListener('load',()=>{
  countOn('cocheck',()=>USED.add('lesson'));
  countOn('coq',()=>USED.add('quiz'));
  countOn('gmove',()=>USED.add('tutorial'));
  const loadU=loadExample;
  loadExample=function(...a){const r=loadU(...a);if(r!==false)USED.add('example');return r};
});
addEventListener('beforeprint',()=>{if($('#report').innerHTML)USED.add('report')});
addEventListener('error',e=>{if(e.message&&e.filename&&e.filename.startsWith(location.origin))USED.add('error')});
/* Time in use: only while the page is visible and was touched in the last two minutes */
for(const n of['pointerdown','keydown','scroll'])addEventListener(n,()=>{USAGE.moved=Date.now()},{capture:true,passive:true});
setInterval(()=>{
  if(document.hidden||Date.now()-USAGE.moved>120000)return;
  USAGE.active+=15;USAGE.sSet('microtwin-active',USAGE.active);
},15000);
setTimeout(sendUsage,15000+Math.random()*60000);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){sendUsage();return}
  USAGE.moved=Date.now();
  if(USAGE.today===USAGE.day())return;
  /* Left open overnight: count the new day */
  const install=USED.has('install')&&!SENT.has('install');
  USAGE.today=USAGE.day();USAGE.active=0;USAGE.sSet('microtwin-active',0);
  SENT.clear();USED.clear();USED.add(window.microtwin?'app':'visits');if(install)USED.add('install');
  saveSent();setTimeout(sendUsage,20000);
});
const optionsU=MENU.Options;
MENU.Options=()=>[...optionsU(),['Share anonymous usage totals','',()=>{usageOn=!usageOn;try{localStorage.setItem('microtwin-usage',usageOn?'on':'off')}catch(e){}},usageOn]];
/* END OF USAGE.JS */
