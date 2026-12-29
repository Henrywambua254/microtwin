/* MicroTwin: members.js
   Keeps the name and email of each signed-in account in the list that only the admin can read.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const LISTED='microtwin-listed';
const get=()=>{try{return localStorage.getItem(LISTED)}catch(e){return null}};
const put=v=>{try{if(v)localStorage.setItem(LISTED,v);else localStorage.removeItem(LISTED)}catch(e){}};
const dayOf=d=>isNaN(d)?'':d.toISOString().slice(0,10);
const details=u=>({
  email:String(u.email||''),
  name:String(u.displayName||'').trim().slice(0,100),
  joined:dayOf(new Date(u.metadata&&u.metadata.creationTime)),
  via:(u.providerData||[]).some(p=>p&&p.providerId==='google.com')?'Google':'Email'
});
let writing=null,wait=0,leaving='',told='';

async function list(){
  if(writing||!user||!fb||!user.email||user.uid===leaving||Date.now()<wait)return;
  const u=user,mark=u.uid+' '+dayOf(new Date());
  if(told===mark||get()===mark)return;
  writing=fb.c.setDoc(fb.c.doc(fb.db,'people',u.uid),{...details(u),seen:fb.c.serverTimestamp()});
  try{await writing;told=mark;put(mark)}
  catch(e){wait=Date.now()+1800000}
  finally{writing=null}
}
setInterval(list,20000);

/* Deleting an account removes this entry too. */
const accdelM=ACT.accdel;
ACT.accdel=async function(...a){
  const u=user;
  if(!u||!fb||Date.now()-new Date(u.metadata.lastSignInTime)>240000)return accdelM.apply(this,a);
  leaving=u.uid;
  if(writing)await writing.catch(()=>{});
  try{await fb.c.deleteDoc(fb.c.doc(fb.db,'people',u.uid))}
  catch(e){
    if(!/permission-denied/.test(String(e&&e.code))){
      leaving='';
      say2('Could not reach your account. Check your connection and try again.',true);
      return;
    }
  }
  told='';
  put('');
  try{return await accdelM.apply(this,a)}
  finally{if(fb.auth.currentUser&&fb.auth.currentUser.uid===u.uid)leaving=''}
};

const selfTestM=selfTest;
selfTest=function(){
  const r=selfTestM(),d=details({email:'a@b.c',displayName:' Ann ',metadata:{creationTime:'Tue, 29 Dec 2026 10:00:00 GMT'},providerData:[{providerId:'google.com'}]});
  r.push(['Account details are listed correctly',d.email==='a@b.c'&&d.name==='Ann'&&d.joined==='2026-12-29'&&d.via==='Google']);
  return r;
};
}
/* END OF MEMBERS.JS */
