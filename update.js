'use strict';
/* Checks for a newer MicroTwin. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const REPO='https://github.com/Henrywambua254/microtwin',RELEASE=REPO+'/releases/latest',STORE_FILE='https://henrywambua254.github.io/microtwin/store.json';
const KEY='microtwin-update',TRIED='microtwin-tried',HOUR=3600000;
const BRIDGE=window.microtwin||null,APP=BRIDGE&&BRIDGE.updateCheck?BRIDGE:null;
const own=(()=>{const m=/[?&]v=(\d+)/.exec(document.currentScript?document.currentScript.src:'');return m?+m[1]:0})();
let info=null,latest='',busy=false,ready=false,atOpening=false,lastCheck=0,action=null;

const newer=(a,b)=>{
  const p=String(a).split('.').map(Number),q=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){const d=(p[i]||0)-(q[i]||0);if(d)return d>0}
  return false;
};
const siteVersion=html=>Math.max(0,...[...html.matchAll(/\.js\?v=(\d+)/g)].map(m=>+m[1]));
const kind=()=>APP?(info&&info.store?'store':'app'):'web';
const isNew=v=>APP?!!info&&newer(v,info.version):+v>own;
const read=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return''}};
const keep=v=>{try{if(v)localStorage.setItem(KEY,v);else localStorage.removeItem(KEY)}catch(e){}};
const tried=v=>{try{return sessionStorage.getItem(TRIED)===v}catch(e){return false}};
const openingOff=()=>{try{return localStorage.getItem('microtwin-start')==='off'}catch(e){return false}};
const visit=u=>window.open(u,'_blank','noopener');

/* Returns the newer version, or nothing. Fails only when the check itself fails. */
async function find(){
  lastCheck=Date.now();let v='';
  if(APP){
    if(!info)info=await APP.updateInfo();
    if(info.store){
      const r=await fetch(STORE_FILE,{cache:'no-store'});if(!r.ok)throw new Error('store.json');
      v=String((await r.json()).version||'');
    }else{const r=await APP.updateCheck();if(!r.ok)throw new Error('GitHub');v=r.version}
  }else if(!BRIDGE&&own&&/^https?:$/.test(location.protocol)){
    const r=await fetch('index.html?latest',{cache:'no-store'});if(!r.ok)throw new Error('index.html');
    v=String(siteVersion(await r.text()));
  }
  latest=v&&isNew(v)?v:'';keep(latest);
  return latest;
}

/* ===== The message ===== */
document.body.insertAdjacentHTML('beforeend','<div id="upd" role="status" hidden><span></span><button type="button" class="go"></button><button type="button" class="no" aria-label="Close">&times;</button></div>');
const bar=$('#upd'),say=bar.querySelector('span'),go=bar.querySelector('.go');
const show=(text,label,f)=>{say.textContent=text;go.textContent=label||'';go.hidden=!label;action=f||null;bar.hidden=false};
go.onclick=()=>{if(action)action()};
bar.querySelector('.no').onclick=()=>{bar.hidden=true};
function offer(){
  if(busy)return;
  if(ready)show('The update is ready. Your program is saved.','Restart now',install);
  else if(!latest)return;
  else if(kind()==='web')show('A newer version of MicroTwin is ready.','Refresh',refresh);
  else if(kind()==='store')show(`MicroTwin ${latest} is ready.`,'Open Microsoft Store',()=>{bar.hidden=true;APP.updateStore()});
  else show(`MicroTwin ${latest} is ready.`,'Update',download);
}
function refresh(){
  try{sessionStorage.setItem(TRIED,latest)}catch(e){}
  store();app.dirty=false;location.reload();
}
async function download(){
  busy=true;show('Downloading the update: 0%');
  let ok=false;try{ok=await APP.updateDownload()}catch(e){}
  busy=false;
  if(ok){ready=true;offer()}
  else show('The download did not finish. Nothing was changed.','Get it from GitHub',()=>visit(RELEASE));
}
function install(){
  store();app.dirty=false;
  show('Installing. MicroTwin will open again by itself.');
  APP.updateInstall();
}
if(APP)APP.onUpdateProgress(p=>{if(busy&&p%5===0)say.textContent=`Downloading the update: ${p}%`});

/* ===== When to check ===== */
const introP=intro;
intro=function(done){
  introP(()=>{
    atOpening=false;if(!busy&&!ready)bar.hidden=true;
    if(typeof done==='function')done();
  });
  atOpening=$('#intro').style.display!=='none';
  if(atOpening&&latest&&!(kind()==='web'&&tried(latest)))offer();
};
async function quiet(always){
  let v='';try{v=await find()}catch(e){return}
  if(!v){if(!busy&&!ready)bar.hidden=true;return}
  if(kind()==='web'&&tried(v))return;
  if(always||atOpening||openingOff())offer();
}
addEventListener('load',async()=>{
  try{
    if(APP)info=await APP.updateInfo();
    /* An update found last time shows at once */
    const v=read();if(v&&isNew(v)){latest=v;if(atOpening&&!(kind()==='web'&&tried(v)))offer()}
  }catch(e){}
  quiet(false);
});
if(APP)setInterval(()=>quiet(false),6*HOUR);
else document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastCheck>HOUR)quiet(true)});

/* ===== Help ===== */
async function manual(){
  status('Checking for updates.');
  try{if(await find()){status('');offer()}else status('You have the latest version.')}
  catch(e){status('Could not check for updates. Make sure you are online, then try again.',true)}
}
function aboutMore(){
  const d=$('#dlg'),f=d.querySelector('form'),h=d.querySelector('h3');if(!f||!h)return;
  h.textContent='MicroTwin';
  const v=APP&&info?`Windows app ${info.version}`:own&&!BRIDGE?`Website version ${own}`:'';
  f.insertAdjacentHTML('beforebegin',`<p>${v?esc(v)+'. ':''}<a href="${REPO}" target="_blank" rel="noopener">Code on GitHub</a>${BRIDGE?'':` &middot; <a href="${RELEASE}" target="_blank" rel="noopener">Windows app</a>`}</p>`);
}
const helpP=MENU.Help;
MENU.Help=()=>{
  const a=helpP().map(x=>x&&x[0]==='About'?[x[0],x[1],()=>{x[2]();aboutMore()}]:x),i=a.findIndex(x=>x&&x[0]==='About');
  a.splice(i<0?a.length:i,0,['Check for updates','',manual],...(BRIDGE?[]:[['Get the Windows app','',()=>visit(RELEASE)]]),['Code on GitHub','',()=>visit(REPO)]);
  return a;
};

const css=document.createElement('style');
css.textContent=`
#upd{position:fixed;z-index:60;top:12px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100vw - 20px);box-sizing:border-box;padding:7px 8px 7px 16px;background:var(--box);color:var(--ink);border:1px solid var(--edge);border-radius:4px;font-size:14px}
#upd[hidden],#upd [hidden]{display:none}
#upd .go{background:#2f6b3c;color:#fff;border:0;border-radius:3px;padding:7px 14px;font-weight:600;white-space:nowrap}
#upd .go:hover{background:#25562f}#upd .no{background:none;border:0;padding:4px 9px;font-size:18px;line-height:1}
@media print{#upd{display:none}}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok('Updates: version numbers are compared correctly',()=>newer('1.3.0','1.2.4')&&newer('1.10.0','1.9.9')&&newer('2.0.0','1.9.9')&&!newer('1.2.4','1.2.4')&&!newer('1.2.0','1.2.4')&&!newer('','1.0.0'));
  ok('Updates: the website version is read correctly',()=>siteVersion('<script src="a.js?v=9"></'+'script><script src="b.js?v=31"></'+'script>')===31&&siteVersion('')===0);
  ok('Help: update and GitHub links are there',()=>['Check for updates','Code on GitHub','About'].every(n=>MENU.Help().filter(x=>x&&x[0]===n).length===1));
  if(BRIDGE)ok('Windows app: update check is available',()=>!!APP);
  return out;
};
}
/* END OF UPDATE.JS */
