/* MicroTwin: updater.js
   Saves the work and closes the Windows app, so that an update can be installed.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const APP=window.microtwin,wait=ms=>new Promise(r=>setTimeout(r,ms));
const inSeconds=n=>`Your work is saved. MicroTwin will close, update and open again in ${n} ${n===1?'second':'seconds'}.`;

if(APP&&APP.updateStore){
  const dlg=$('#dlg');
  let timer=0;

  const saveAll=async()=>{
    store();
    app.dirty=false;
    if(typeof user!=='undefined'&&user)
      try{await Promise.race([sync(),wait(4000)])}catch(e){}
    app.dirty=false;
  };

  /* The Microsoft Store cannot replace the app while it is open. */
  async function closeForStore(){
    dialog('<h2>Opening the Microsoft Store</h2><p>MicroTwin is saving your work and will close.</p><p>In the Store, press <b>Update</b>. Then open MicroTwin again.</p>');
    await saveAll();
    let ok=true;
    try{ok=await APP.updateStore()!==false}catch(e){ok=false}
    if(!ok){
      dialog('<h2>The Microsoft Store did not open</h2><p>Close MicroTwin, open the Microsoft Store yourself, and update MicroTwin from there.</p>');
      return;
    }
    await wait(1500);
    app.dirty=false;
    window.close();
    await wait(4000);
    dialog('<h2>Close MicroTwin now</h2><p>The update cannot be installed while MicroTwin is open. Close this window, then press <b>Update</b> in the Microsoft Store.</p>');
  }

  function countDown(yes){
    const no=$('#udn'),p=document.createElement('p');
    let n=10;
    store();
    if(no)no.textContent='Not now';
    p.textContent=inSeconds(n);
    const bar=dlg.querySelector('.udb');
    if(bar)bar.before(p);
    timer=setInterval(()=>{
      if(!dlg.open||!yes.isConnected){clearInterval(timer);return}
      n--;
      if(n>0){p.textContent=inSeconds(n);return}
      clearInterval(timer);
      yes.click();
    },1000);
  }

  new MutationObserver(()=>{
    clearInterval(timer);
    const yes=$('#udy');
    if(!yes||!dlg.contains(yes))return;
    const t=yes.textContent.trim();
    if(t==='Restart now'){countDown(yes);return}
    if(t!=='Open Microsoft Store')return;
    yes.textContent='Close and update';
    yes.onclick=closeForStore;
    const p=document.createElement('p'),bar=dlg.querySelector('.udb');
    p.textContent='MicroTwin will save your work and close first, because the Store cannot update it while it is open.';
    if(bar)bar.before(p);
  }).observe(dlg,{childList:true});
}

const selfTestU=selfTest;
selfTest=function(){
  const r=selfTestU();
  r.push(['Update: the countdown reads well',
    inSeconds(10).endsWith('in 10 seconds.')&&inSeconds(1).endsWith('in 1 second.')]);
  return r;
};
}
/* END OF UPDATER.JS */
