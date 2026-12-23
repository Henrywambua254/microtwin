'use strict';
/* MicroTwin for Windows. Copyright (c) 2026 Henry Wambua. MIT licence. */
const{app,BrowserWindow,Menu,dialog,ipcMain,shell}=require('electron');
const path=require('path'),fs=require('fs/promises');
let win=null;

function open(){
  win=new BrowserWindow({
    width:1360,height:860,minWidth:900,minHeight:600,show:false,backgroundColor:'#d7e6cc',title:'MicroTwin',
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  const page=win.webContents;
  win.once('ready-to-show',()=>{win.maximize();win.show()});
  win.on('closed',()=>{win=null});

  /* Ask before closing with unsaved work */
  page.on('will-prevent-unload',e=>{
    const n=dialog.showMessageBoxSync(win,{type:'question',buttons:['Close','Cancel'],defaultId:1,cancelId:1,title:'MicroTwin',message:'Close MicroTwin?',detail:'Your latest changes have not been saved to a file.'});
    if(n===0)e.preventDefault();
  });

  /* Web links open in the normal browser */
  page.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return{action:'deny'}});
  page.on('will-navigate',e=>e.preventDefault());
  page.on('before-input-event',(e,k)=>{if(k.type==='keyDown'&&k.key==='F12')page.toggleDevTools()});

  /* Lab reports are saved straight to a PDF */
  page.on('did-finish-load',()=>page.executeJavaScript(`window.print=async()=>{dispatchEvent(new Event('beforeprint'));try{await window.microtwin.savePdf(document.title)}finally{dispatchEvent(new Event('afterprint'))}};true`));
  win.loadFile(path.join(__dirname,'..','index.html'));
}

ipcMain.handle('save-pdf',async(e,title)=>{
  if(!win||e.sender!==win.webContents)return false;
  const name=String(title||'Lab report').replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,120)||'Lab report';
  const r=await dialog.showSaveDialog(win,{title:'Save lab report',defaultPath:path.join(app.getPath('documents'),name+'.pdf'),filters:[{name:'PDF',extensions:['pdf']}]});
  if(r.canceled||!r.filePath)return false;
  try{
    await fs.writeFile(r.filePath,await win.webContents.printToPDF({printBackground:true,preferCSSPageSize:true}));
    shell.openPath(r.filePath);return true;
  }catch(x){dialog.showErrorBox('The PDF was not saved','Close the file if it is already open, then try again.\n\n'+x.message);return false}
});

if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.whenReady().then(()=>{Menu.setApplicationMenu(null);open()});
  app.on('window-all-closed',()=>app.quit());
}
