/* MicroTwin: saver.js
   Keeps the latest program of a signed-in student in their account, with few online saves.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const LATEST='Latest program',EARLIER='Earlier program',AUTO=new Set([LATEST,EARLIER]);
const QUICK=3000,SLOW=5*60000,PAUSE=15*60000,WAIT=25000,MAX=480000,MARK='microtwin-latest';
const BUSY='Online saving is busy today. Your work is safe on this device.';
const LOST='The connection was lost or is too slow. Your work is safe on this device.';

let edit={uid:''},mine={},changes=0,sent=0,dirty=false,misses=0,paused=0,hold=false;
let quick=0,slow=0,running=null,next=null;
try{
  const m=JSON.parse(localStorage.getItem(MARK));
  if(m&&typeof m==='object')mine=m;
}catch(e){}

/* Put a program into the saved list. A program that came from another device
   is kept as the earlier program, so it is never lost. */
function place(data,id,code,own,now,dev){
  const out=normMore(data),find=n=>out.files.find(f=>f.id===id&&f.name===n);
  const put=(name,text,d)=>{
    const old=find(name),t=Math.max(now,old?old.t+1:0),f={name,id,code:text,t,del:0};
    if(d)f.dev=d;
    out.files=out.files.filter(x=>x!==old);
    out.files.push(f);
    return t;
  };
  const old=find(LATEST);
  if(old&&!old.del&&old.code===code)return{data:out,t:old.t,changed:false};
  if(old&&!old.del&&old.code.trim()&&old.t!==own)put(EARLIER,old.code,old.dev);
  const t=put(LATEST,code,dev);
  return{data:normMore(out),t,changed:true};
}

function devices(){
  try{return typeof normDev==='function'?normDev({d:app.devs,c:app.cfg}):null}
  catch(e){return null}
}

/* Copy what the student typed into the account's copy on this device. */
function take(){
  if(!user||hold||edit.uid!==user.uid||moreKey!==GUEST+':'+user.uid)return;
  let seen=false,hit=false;
  for(const id of Object.keys(CHIPS)){
    if(!edit[id])continue;
    edit[id]=false;
    const code=String((id===app.id?ta.value:app.code[id])||'');
    if(!code.trim()||code.length>100000)continue;
    const r=place(mergeMore(more,readMore()),id,code,mine[id],Date.now(),devices());
    more=r.data;
    mine[id]=r.t;
    seen=true;
    if(r.changed)hit=true;
  }
  if(!seen)return;
  try{localStorage.setItem(MARK,JSON.stringify(mine))}catch(e){}
  if(!hit)return;
  putMore();
  changed(false);
  if(!syncText.startsWith('Not'))
    syncText='Saved on this device. It goes online within 5 minutes, or when you leave.';
}

/* Lessons and named programs go online quickly. Typing waits five minutes,
   counted from the first change that is not online yet. */
function changed(fast){
  changes++;
  dirty=true;
  if(fast){
    clearTimeout(quick);
    quick=setTimeout(()=>{quick=0;auto()},QUICK);
  }else if(!slow)slow=setTimeout(()=>{slow=0;auto()},SLOW);
}

function auto(){
  if(!user||!dirty||(running&&sent===changes))return;
  sync();
}

function limit(p){
  let timer=0;
  const late=new Promise((yes,no)=>{timer=setTimeout(()=>no({late:true}),WAIT)});
  return Promise.race([p,late]).finally(()=>clearTimeout(timer));
}

const weak=e=>!!e&&(e.late===true||e.code==='unavailable');
const why=e=>e&&e.code==='resource-exhausted'?BUSY:weak(e)?LOST:reason(e);
const live=m=>m.files.filter(f=>!f.del).map(f=>f.id+'|'+f.name).join('\n');
const marks=m=>JSON.stringify([m.les,m.chal]);

async function once(){
  if(!user||!fb||hold)return false;
  const uid=user.uid;
  try{
    take();
    clearTimeout(quick);clearTimeout(slow);clearTimeout(syncTimer);
    quick=slow=syncTimer=0;
    if(Date.now()<paused){syncText='Not synced. '+BUSY;return false}
    sent=changes;
    if(navigator.onLine===false)throw{late:true};
    const{c,db}=fb,ref=c.doc(db,'users',uid);
    let got=null;
    await limit(c.runTransaction(db,async t=>{
      const d=await t.get(ref);
      if(!user||user.uid!==uid||hold)throw{m:'Saving was stopped.'};
      let cloud=null;
      if(d.exists()){
        try{cloud=normMore(JSON.parse(d.data().data))}
        catch(e){bad('Your account copy could not be read, so it was left alone.')}
      }
      got=cloud?mergeMore(more,cloud):normMore(more);
      let s=JSON.stringify(got);
      if(s.length>MAX)s=JSON.stringify({...got,files:got.files.filter(f=>!AUTO.has(f.name))});
      if(s.length>MAX)bad('Your account is full. Delete some saved programs.');
      if(!cloud||s!==JSON.stringify(cloud))t.set(ref,{data:s,updated:c.serverTimestamp()});
    },{maxAttempts:3}));
    if(!user||user.uid!==uid)return false;
    misses=0;
    paused=0;
    if(changes===sent)dirty=false;
    const all=mergeMore(more,got);
    if($('#dlg').open&&$('#fmsg')&&live(all)!==live(more)){
      /* My programs is open. Changing the list now could move its buttons. */
      changed(false);
    }else{
      const old=marks(more);
      more=all;
      putMore();
      if(app.ws==='learn'&&marks(more)!==old)drawLearn();
    }
    syncText='Saved to your account at '
      +new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'.';
    return true;
  }catch(e){
    dirty=true;
    if(e&&e.code==='resource-exhausted')paused=Date.now()+PAUSE;
    syncText='Not synced. '+why(e);
    if(!user||user.uid!==uid||hold)return false;
    if(weak(e)&&misses++===0){setTimeout(auto,2500);return false}
    status(syncText,true);
    return false;
  }
}

function start(){
  const p=once(),clear=()=>{if(running===p)running=null};
  running=p;
  p.then(clear,clear);
  return p;
}

/* Only one save runs at a time. A request made during a save waits for it. */
sync=function(){
  if(next)return next;
  if(running){
    const go=()=>{next=null;return start()};
    next=running.then(go,go);
    return next;
  }
  return start();
};

moreHook=()=>{if(user)changed(true)};

ta.addEventListener('input',()=>{
  if(!user)return;
  if(edit.uid!==user.uid)edit={uid:user.uid};
  edit[app.id]=true;
});

const storeL=store;
store=function(...a){
  const r=storeL(...a);
  try{take()}catch(e){}
  return r;
};

function leave(){
  try{take()}catch(e){}
  auto();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
addEventListener('pagehide',leave);

/* The list must be up to date before it is drawn. */
const filesL=ACT.files;
ACT.files=function(...a){
  try{take()}catch(e){}
  return filesL.apply(this,a);
};

/* When the student asks, try even if saving was paused. */
for(const n of['accsync','accout','outkeep','outclear']){
  const f=ACT[n];
  if(typeof f==='function')ACT[n]=function(...a){paused=0;return f.apply(this,a)};
}

/* Nothing may be saved online while the account is being deleted. */
const deleteL=ACT.accdel;
if(typeof deleteL==='function')ACT.accdel=async function(...a){
  hold=true;
  try{
    if(running)await running;
    return await deleteL.apply(this,a);
  }finally{
    hold=false;
    if(user&&dirty)changed(false);
  }
};

const selfTestL=selfTest;
selfTest=function(){
  const r=selfTestL();
  const get=(d,n,id)=>d.files.find(f=>f.name===n&&f.id===id);
  const a=place(normMore(null),'z80',' NOP',undefined,1000);
  const b=place(a.data,'z80',' HALT',a.t,900);
  const c=place(b.data,'z80',' RET',5,2000);
  const d=place(c.data,'z80',' RET',c.t,3000);
  const e=place(d.data,'i8085',' HLT',undefined,4000);
  r.push(['Latest program: the newest typing is kept',
    a.changed&&b.t===1001&&b.data.files.length===1&&get(b.data,LATEST,'z80').code===' HALT'
    &&get(mergeMore(b.data,a.data),LATEST,'z80').code===' HALT']);
  r.push(['Latest program: work from another device is kept',
    get(c.data,EARLIER,'z80').code===' HALT'&&get(c.data,LATEST,'z80').code===' RET']);
  r.push(['Latest program: no repeat saves, and one for each processor',
    !d.changed&&e.data.files.length===3&&get(e.data,LATEST,'i8085').code===' HLT'
    &&get(e.data,LATEST,'z80').code===' RET']);
  return r;
};
}
/* END OF SAVER.JS */
