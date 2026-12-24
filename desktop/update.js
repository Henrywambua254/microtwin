'use strict';
/* Updates for the Windows app. Copyright (c) 2026 Henry Wambua. MIT licence. */
const{app,BrowserWindow,ipcMain,session,shell}=require('electron');
const STORE=!!process.windowsStore,LIVE=app.isPackaged&&!STORE;
let updater=null,found='',size=0,job=null,done=false;
const fromApp=e=>!!e.senderFrame&&e.senderFrame.url.startsWith('file:');
const newer=(a,b)=>{
  const p=String(a).split('.').map(Number),q=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){const d=(p[i]||0)-(q[i]||0);if(d)return d>0}
  return false;
};
function get(){
  if(updater)return updater;
  updater=require('electron-updater').autoUpdater;
  updater.autoDownload=false;updater.autoInstallOnAppQuit=true;updater.allowDowngrade=false;updater.logger=null;
  updater.on('error',()=>{});
  updater.on('download-progress',p=>{for(const w of BrowserWindow.getAllWindows())w.webContents.send('update-progress',Math.round(p.percent||0))});
  return updater;
}
async function check(){
  if(!LIVE)return'';
  if(job||done)return found;
  const r=await get().checkForUpdates(),u=r&&r.updateInfo,v=u?String(u.version):'';
  found=newer(v,app.getVersion())?v:'';
  size=found&&u.files&&u.files[0]&&Number(u.files[0].size)||0;
  return found;
}
ipcMain.handle('update-info',e=>fromApp(e)?{version:app.getVersion(),store:STORE}:null);
ipcMain.handle('update-check',async e=>{
  if(!fromApp(e))return{ok:false,version:'',size:0};
  try{const version=await check();return{ok:true,version,size}}catch(err){return{ok:false,version:'',size:0}}
});
ipcMain.handle('update-download',async e=>{
  if(!fromApp(e)||!LIVE)return false;
  if(done)return true;
  if(!job)job=(async()=>{if(!found&&!await check())throw new Error('No update');await get().downloadUpdate();done=true})();
  try{await job;return true}catch(err){return false}finally{job=null}
});
ipcMain.handle('update-install',e=>{
  if(!fromApp(e)||!done)return false;
  /* The page has already saved the program. Write it to disk before closing. */
  session.defaultSession.flushStorageData();
  setImmediate(()=>{get().quitAndInstall(true,true);for(const w of BrowserWindow.getAllWindows())w.destroy()});
  return true;
});
ipcMain.handle('update-store',e=>{if(fromApp(e))shell.openExternal('ms-windows-store://pdp/?ProductId=9P8P10MWD9F4')});
