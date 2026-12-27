'use strict';
/* MicroTwin for Windows. Copyright (c) 2026 Henry Wambua. MIT licence. */
const{app,BrowserWindow,Menu,dialog,ipcMain,shell}=require('electron');
require('./guard');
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

/* ===== Sign in with the normal browser ===== */
const http=require('http'),crypto=require('crypto');
require('./update');
const SIGNIN='https://henrywambua254.github.io/microtwin/signin.html';
const DONE=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MicroTwin</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#d7e6cc;color:#1a1a1a;font:17px/1.5 "Segoe UI",Tahoma,sans-serif;text-align:center}h1{font-size:26px;font-weight:600;margin:0 0 6px}</style></head><body><main><h1>MicroTwin</h1><p id="m">Finishing...</p></main><script>
const p=new URLSearchParams(location.hash.slice(1)),m=document.getElementById('m');history.replaceState(null,'','/callback');
fetch('/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:p.get('state'),idToken:p.get('id')})}).then(r=>{if(!r.ok)throw 0;m.textContent='You can close this tab and go back to MicroTwin.'}).catch(()=>{m.textContent='Sign-in did not reach MicroTwin. Start again from the app.'});
</script></body></html>`;
let pending=null;
function finishSignIn(result){
  if(!pending)return;const p=pending;pending=null;
  clearTimeout(p.timer);p.server.close();if(p.server.closeAllConnections)p.server.closeAllConnections();p.resolve(result);
}
const fromApp=e=>!!win&&e.sender===win.webContents;
ipcMain.handle('sign-in',e=>{
  if(!fromApp(e))return{error:'server'};
  finishSignIn({cancelled:true});
  const state=crypto.randomBytes(24).toString('hex');
  return new Promise(resolve=>{
    let host='';
    const server=http.createServer((q,s)=>{
      const send=(code,type,body)=>{s.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',Connection:'close'});s.end(body)};
      if(q.headers.host!==host){send(403,'text/plain','');return}
      if(q.method==='GET'&&q.url.split('?')[0]==='/callback'){send(200,'text/html; charset=utf-8',DONE);return}
      if(q.method!=='POST'||q.url!=='/token'||q.headers.origin!=='http://'+host){send(404,'text/plain','');return}
      let body='';q.setEncoding('utf8');
      q.on('data',d=>{body+=d;if(body.length>20000)q.destroy()});
      q.on('end',()=>{
        let j={};try{j=JSON.parse(body)||{}}catch(x){}
        if(j.state!==state||typeof j.idToken!=='string'||j.idToken.length<100){send(400,'text/plain','');return}
        s.on('finish',()=>{finishSignIn({idToken:j.idToken});if(win){if(win.isMinimized())win.restore();win.show();win.focus()}});
        send(200,'text/plain','ok');
      });
    });
    server.on('error',()=>{if(pending&&pending.server===server)finishSignIn({error:'server'});else resolve({error:'server'})});
    server.listen(0,'127.0.0.1',()=>{
      const port=server.address().port;host='127.0.0.1:'+port;
      pending={server,resolve,timer:setTimeout(()=>finishSignIn({error:'timeout'}),300000)};
      shell.openExternal(`${SIGNIN}#port=${port}&state=${state}`).catch(()=>finishSignIn({error:'browser'}));
    });
  });
});
ipcMain.handle('sign-in-cancel',e=>{if(fromApp(e))finishSignIn({cancelled:true})});
app.on('before-quit',()=>finishSignIn({cancelled:true}));

if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.whenReady().then(()=>{Menu.setApplicationMenu(null);open()});
  app.on('window-all-closed',()=>app.quit());
}
