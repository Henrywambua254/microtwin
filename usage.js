'use strict';
/* MicroTwin anonymous usage totals. Copyright (c) 2026 Henry Wambua. MIT licence. */
let usageOn=true;
try{usageOn=localStorage.getItem('microtwin-usage')!=='off'}catch(e){}
const USED=new Set(['visits']),SENT=new Set();
try{for(const k of JSON.parse(sessionStorage.getItem('microtwin-sent'))||[])SENT.add(k)}catch(e){}
function countable(){
  if(!usageOn||!FIREBASE.apiKey||!/^https?:$/.test(location.protocol)||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return false;
  try{return localStorage.getItem('microtwin-admin')!=='1'}catch(e){return true}
}
function sendUsage(){
  if(!countable())return;
  if(user)USED.add('account');
  const keys=[...USED].filter(k=>!SENT.has(k));if(!keys.length)return;
  const keepSent=()=>{try{sessionStorage.setItem('microtwin-sent',JSON.stringify([...SENT]))}catch(e){}};
  keys.forEach(k=>SENT.add(k));keepSent();
  const base=`projects/${FIREBASE.projectId}/databases/(default)/documents`;
  fetch(`https://firestore.googleapis.com/v1/${base}:commit?key=${FIREBASE.apiKey}`,{
    method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},
    body:JSON.stringify({writes:[{update:{name:`${base}/usage/${today()}`,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:keys.map(k=>({fieldPath:k,increment:{integerValue:'1'}}))}]})
  }).then(r=>{if(!r.ok)throw 0}).catch(()=>{keys.forEach(k=>SENT.delete(k));keepSent()});
}
function countOn(name,f){const old=ACT[name];ACT[name]=(...a)=>{f(...a);return old(...a)}}
const ran=()=>{if(app.ws!=='learn'){USED.add('run');USED.add(app.id)}};
countOn('run',ran);countOn('step',ran);
countOn('ws',w=>{if(['cpu','lab','learn','cmp'].includes(w))USED.add(w)});
countOn('share',()=>USED.add('share'));
countOn('chtest',()=>USED.add('challenge'));
addEventListener('beforeprint',()=>{if($('#report').innerHTML)USED.add('report')});
setTimeout(sendUsage,15000+Math.random()*60000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sendUsage()});
const optionsU=MENU.Options;
MENU.Options=()=>[...optionsU(),['Share anonymous usage totals','',()=>{usageOn=!usageOn;try{localStorage.setItem('microtwin-usage',usageOn?'on':'off')}catch(e){}},usageOn]];
