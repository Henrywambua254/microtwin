'use strict';
/* MicroTwin for Windows: a plain message when the window crashes, freezes or cannot load.
   Copyright (c) 2026 Henry Wambua. MIT licence. */
const{app,BrowserWindow,dialog}=require('electron');
let asking=false;
async function ask(wc,message,detail,wait){
  if(asking||wc.isDestroyed())return;
  asking=true;
  try{
    const win=BrowserWindow.fromWebContents(wc),o={type:wait?'warning':'error',title:'MicroTwin',message,detail,buttons:[wait?'Wait':'Open again',wait?'Open again':'Close'],defaultId:0,cancelId:wait?0:1,noLink:true};
    const r=win&&win.isVisible()?await dialog.showMessageBox(win,o):await dialog.showMessageBox(o);
    if(r.response===(wait?1:0)){if(!wc.isDestroyed()){if(wait)wc.forcefullyCrashRenderer();wc.reload();if(win&&!win.isDestroyed())win.show()}}
    else if(!wait)app.quit();
  }catch(e){}
  /* Closing a frozen page also counts as a crash, so wait a moment before asking again */
  setTimeout(()=>{asking=false},1500);
}
app.on('web-contents-created',(e,wc)=>{
  wc.on('did-fail-load',(ev,code,text,url,main)=>{if(main&&code!==-3)ask(wc,'MicroTwin could not open','Open it again. If that does not help, install MicroTwin again. Your saved programs are kept.')});
  wc.on('render-process-gone',(ev,d)=>{if(d.reason!=='clean-exit')ask(wc,'MicroTwin stopped working','Open it again to continue from your last saved work.')});
  wc.on('unresponsive',()=>ask(wc,'MicroTwin is not responding','A program may be keeping it busy. You can wait, or open MicroTwin again. Changes from the last second or two may be lost.',true));
});
/* Error windows never show folder names or code */
const show=dialog.showErrorBox.bind(dialog);
dialog.showErrorBox=(title,text)=>show(title,title==='The PDF was not saved'?'Close the file if it is already open, or choose another folder, then try again. (Problem P1)':text);
process.on('uncaughtException',()=>show('MicroTwin','Something went wrong. Close MicroTwin and open it again. (Problem W1)'));
process.on('unhandledRejection',()=>{});
