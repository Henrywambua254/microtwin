'use strict';
/* Checks for a newer MicroTwin. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const REPO='https://github.com/Henrywambua254/microtwin',RELEASE=REPO+'/releases/latest',STORE_FILE='https://henrywambua254.github.io/microtwin/store.json';
const KEY='microtwin-update',TRIED='microtwin-tried',HOUR=3600000;
const BRIDGE=window.microtwin||null,APP=BRIDGE&&BRIDGE.updateCheck?BRIDGE:null;
const own=(()=>{const m=/[?&]v=(\d+)/.exec(document.currentScript?document.currentScript.src:'');return m?+m[1]:0})();
/* state: checking, current, offline, found, loading, failed or ready */
let info=null,latest='',size=0,state='checking',percent=0,lastCheck=0,timer=0;

const newer=(a,b)=>{
  const p=String(a).split('.').map(Number),q=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){const d=(p[i]||0)-(q[i]||0);if(d)return d>0}
  return false;
};
const siteVersion=html=>Math.max(0,...[...html.matchAll(/\.js\?v=(\d+)/g)].map(m=>+m[1]));
const isNew=v=>APP?!!info&&newer(v,info.version):+v>own;
const inStore=()=>!!info&&info.store,mine=()=>info?info.version:'';
const read=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return''}};
const keep=v=>{try{if(v)localStorage.setItem(KEY,v);else localStorage.removeItem(KEY)}catch(e){}};

/* Returns the newer version, or nothing. Fails only when the check itself fails. */
async function find(){
  lastCheck=Date.now();let v='';
  if(APP){
    if(!info)info=await APP.updateInfo();
    if(info.store){
      const r=await fetch(STORE_FILE,{cache:'no-store'});if(!r.ok)throw new Error('store.json');
      v=String((await r.json()).version||'');
    }else{const r=await APP.updateCheck();if(!r.ok)throw new Error('GitHub');v=r.version;size=Number(r.size)||0}
  }else if(!BRIDGE&&own&&/^https?:$/.test(location.protocol)){
    const r=await fetch('index.html?latest',{cache:'no-store'});if(!r.ok)throw new Error('index.html');
    v=String(siteVersion(await r.text()));
  }
  latest=v&&isNew(v)?v:'';keep(latest);
  return latest;
}
/* Wait until nothing else needs the screen */
function whenFree(f){
  clearInterval(timer);
  timer=setInterval(()=>{
    if($('#intro').style.display!=='none'||tour>=0||$('#dlg').open||app.run)return;
    clearInterval(timer);f();
  },400);
}
const visit=u=>window.open(u,'_blank','noopener');
const box=html=>{const d=$('#dlg');d.innerHTML=html;if(!d.open)d.showModal();return d};

/* ===== Words shown for each state ===== */
const barText=()=>`MicroTwin ${mine()}. `+({checking:'Checking for updates',current:'Up to date',offline:'Could not check for updates',found:`Version ${latest} is ready`,loading:`Downloading the update: ${percent}%`,failed:`Version ${latest} is ready`,ready:'Update ready to install'})[state];
const topText=()=>({found:`Update to ${latest}`,failed:`Update to ${latest}`,loading:`Updating: ${percent}%`,ready:'Restart to update'})[state]||'';
const aboutText=()=>({checking:'Checking for updates.',current:'This is the newest version.',offline:'Could not check for updates. You may be offline.',found:`Version ${latest} is ready.`,failed:`Version ${latest} is ready.`,loading:`Downloading version ${latest}: ${percent}%`,ready:`Version ${latest} is ready to install.`})[state];
const aboutHtml=()=>`<div class="ud"><h3>MicroTwin for Windows</h3><p>Z80 and 8085 simulator, assembler and debugger.</p>
  <div class="udv"><b>Version ${esc(mine())}</b><span id="uda" role="status"></span></div>
  <p>Created by <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">Henry Wambua</a>. Free and open source under the MIT licence.</p>
  <p>Your work is saved on this computer as you type. Press Ctrl+S to keep a copy as a file.</p>
  <div class="udb"><button type="button" id="udy"></button><button type="button" id="udn">Close</button></div></div>`;

/* ===== Windows app ===== */
function draw(){
  if(!APP)return;
  const ver=$('#ver'),top=$('#upTop'),a=$('#uda'),t=topText();
  if(ver)ver.textContent=info?barText():'';
  if(top){top.textContent=t;top.hidden=!t}
  if(a){
    a.textContent=aboutText();a.className=state==='current'?'good':'';
    $('#udy').textContent=t||'Check for updates';
  }
  const fill=$('#udf'),n=$('#udt');
  if(fill)fill.style.width=percent+'%';
  if(n)n.textContent=`${percent}% finished`;
}
async function check(){
  if(state==='loading'||state==='ready')return;
  if(!latest)state='checking';
  draw();
  try{state=await find()?'found':'current'}catch(e){state=latest?'found':'offline'}
  draw();
}
function popup(){
  const v=esc(latest),win=(title,text,yes,no)=>`<div class="ud"><h3>${title}</h3>${text}<div class="udb">${yes?`<button type="button" id="udy">${yes}</button>`:''}${no?`<button type="button" id="udn">${no}</button>`:''}</div></div>`;
  let html='',act=null;
  if(state==='found'&&inStore()){
    html=win('Update available',`<p><b>MicroTwin ${v}</b> is ready. You have ${esc(mine())}.</p><p>Microsoft Store will install it for you.</p>`,'Open Microsoft Store','Remind me later');
    act=()=>{$('#dlg').close();APP.updateStore()};
  }else if(state==='found'){
    html=win('Update available',`<p><b>MicroTwin ${v}</b> is ready. You have ${esc(mine())}.</p><p>Your programs are kept.${size?` The download is up to ${Math.ceil(size/1e6)} MB.`:''}</p>`,'Update now','Remind me later');
    act=download;
  }else if(state==='loading')html=win(`Downloading MicroTwin ${v}`,'<div class="udp"><i id="udf"></i></div><p id="udt"></p>','','Keep working');
  else if(state==='failed'){
    html=win('The download did not finish','<p>Nothing was changed. Check your internet connection, then try again.</p>','Try again','Remind me later');
    act=download;
  }else if(state==='ready'){
    html=win('Update ready',`<p>MicroTwin will close, install version ${v} and open again. Your program is saved.</p><p>If you choose Later, it installs when you close MicroTwin.</p>`,'Restart now','Later');
    act=install;
  }else return;
  const d=box(html);
  if(act)$('#udy').onclick=act;
  if($('#udn'))$('#udn').onclick=()=>d.close();
  draw();
}
async function download(){
  state='loading';percent=0;popup();
  let ok=false;try{ok=await APP.updateDownload()}catch(e){}
  state=ok?'ready':'failed';draw();
  /* Replace the progress popup at once. If it was closed, wait for a good moment. */
  if($('#dlg').open&&$('#udf'))popup();else whenFree(popup);
}
function install(){
  store();app.dirty=false;
  box('<div class="ud"><h3>Installing the update</h3><p>MicroTwin will open again by itself. This can take a minute.</p></div>');
  APP.updateInstall();
}
function about(){
  const d=box(aboutHtml());
  $('#udy').onclick=async()=>{if(topText())popup();else{await check();draw()}};
  $('#udn').onclick=()=>d.close();
  draw();
}
async function again(){
  const had=latest;await check();
  if(state==='found'&&latest!==had)whenFree(popup);
}
if(APP){
  $('#status').insertAdjacentHTML('beforeend','<button type="button" id="ver" title="Check for updates"></button>');
  ($('#bAcc')||$('#by')).insertAdjacentHTML($('#bAcc')?'afterend':'beforebegin','<button type="button" id="upTop" hidden></button>');
  $('#upTop').onclick=popup;
  $('#ver').onclick=()=>{if(topText())popup();else check()};
  APP.onUpdateProgress(p=>{if(state==='loading'){percent=Math.max(percent,Math.min(100,p));draw()}});
  addEventListener('load',async()=>{
    try{info=await APP.updateInfo()}catch(e){}
    /* An update found last time shows without waiting for the internet */
    const v=read();if(v&&isNew(v)){latest=v;state='found';whenFree(popup)}
    draw();
    await check();
    if(state==='found'){if(!$('#udy'))whenFree(popup)}else if(state==='current')clearInterval(timer);
  });
  addEventListener('online',()=>{if(state==='offline')again()});
  setInterval(()=>{if(state==='offline'||Date.now()-lastCheck>6*HOUR)again()},HOUR/6);
}

/* ===== Website: a small message, only when a tab has been open for a long time ===== */
if(!BRIDGE){
  document.body.insertAdjacentHTML('beforeend','<div id="upd" role="status" hidden><span>A newer version of MicroTwin is ready.</span><button type="button" class="go">Refresh</button><button type="button" class="no">Later</button></div>');
  const bar=$('#upd'),tried=v=>{try{return sessionStorage.getItem(TRIED)===v}catch(e){return false}};
  bar.querySelector('.no').onclick=()=>{bar.hidden=true};
  bar.querySelector('.go').onclick=()=>{
    try{sessionStorage.setItem(TRIED,latest)}catch(e){}
    store();app.dirty=false;location.reload();
  };
  const quiet=async()=>{try{const v=await find();if(v&&!tried(v))whenFree(()=>{bar.hidden=false})}catch(e){}};
  addEventListener('load',quiet);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastCheck>HOUR)quiet()});
}
async function manual(){
  if(APP){await check();if(topText())popup();else about();return}
  status('Checking for updates.');
  try{if(await find()){status('');$('#upd').hidden=false}else status('You have the newest version.')}
  catch(e){status('Could not check for updates. Make sure you are online, then try again.',true)}
}

/* ===== Help ===== */
function aboutSite(){
  const d=$('#dlg'),f=d.querySelector('form'),h=d.querySelector('h3');if(!f||!h)return;
  h.textContent='MicroTwin';
  f.insertAdjacentHTML('beforebegin',`<p>${own?`Website version ${own}. `:''}<a href="${REPO}" target="_blank" rel="noopener">Code on GitHub</a> &middot; <a href="${RELEASE}" target="_blank" rel="noopener">Windows app</a></p>`);
}
const helpP=MENU.Help;
MENU.Help=()=>{
  const a=helpP().map(x=>x&&x[0]==='About'?[x[0],x[1],APP?about:()=>{x[2]();if(!BRIDGE)aboutSite()}]:x),i=a.findIndex(x=>x&&x[0]==='About');
  const site=[['Get the Windows app','',()=>visit(RELEASE)],['Code on GitHub','',()=>visit(REPO)]];
  a.splice(i<0?a.length:i,0,...(BRIDGE&&!APP?[]:[['Check for updates','',manual]]),...(BRIDGE?[]:site));
  return a;
};

const css=document.createElement('style');
css.textContent=`
.ud{width:min(430px,calc(100vw - 72px));line-height:1.5}.ud h3{margin:0 0 10px;font-size:19px}.ud p{margin:8px 0}
.ud .udb{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.ud .udb button{padding:9px 16px}
.ud #udy{background:#2f6b3c;color:#fff;border:0;border-radius:3px;font-weight:600}.ud #udy:hover{background:#25562f}
.ud .udv{margin:12px 0;padding:10px 14px;background:var(--field);border:1px solid var(--edge);border-left:4px solid #2f6b3c}
.ud .udv b{display:block;font-size:16px}.ud .good{color:#2f6b3c;font-weight:600}[data-theme="dark"] .ud .good{color:#93cf9d}
.ud .udp{height:10px;margin:14px 0 6px;background:var(--field);border:1px solid var(--edge)}.ud .udp i{display:block;width:0;height:100%;background:#2f6b3c}
#status #ver{background:none;border:0;padding:0 2px;color:var(--dim);white-space:nowrap}#status #ver:hover{color:var(--ink);text-decoration:underline}
#menubar #upTop{margin:2px 4px;padding:4px 12px;border-radius:3px;background:#2f6b3c;color:#fff;font-weight:600;white-space:nowrap}#menubar #upTop:hover{background:#25562f}
#upd{position:fixed;z-index:16;top:12px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100vw - 20px);box-sizing:border-box;padding:7px 8px 7px 16px;background:var(--box);color:var(--ink);border:1px solid var(--edge);border-radius:4px;font-size:14px}
#upd .go{background:#2f6b3c;color:#fff;border:0;border-radius:3px;padding:7px 14px;font-weight:600}#upd .go:hover{background:#25562f}#upd .no{padding:7px 12px}
#upd[hidden],#menubar #upTop[hidden]{display:none}
@media print{#upd{display:none}}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok('Updates: version numbers are compared correctly',()=>newer('1.3.1','1.3.0')&&newer('1.10.0','1.9.9')&&newer('2.0.0','1.9.9')&&!newer('1.2.5','1.3.0')&&!newer('1.3.0','1.3.0')&&!newer('','1.0.0'));
  ok('Updates: the website version is read correctly',()=>siteVersion('<script src="a.js?v=9"></'+'script><script src="b.js?v=31"></'+'script>')===31&&siteVersion('')===0);
  ok('Help: the right entries are there',()=>{
    const n=t=>MENU.Help().filter(x=>x&&x[0]===t).length,site=BRIDGE?0:1;
    return n('About')===1&&n('Check for updates')===(BRIDGE&&!APP?0:1)&&n('Code on GitHub')===site&&n('Get the Windows app')===site;
  });
  ok('Windows app: About does not mention a browser or the code link',()=>!/browser|Code on GitHub/i.test(aboutHtml()));
  if(BRIDGE)ok('Windows app: version and update button are in place',()=>!!APP&&!!$('#ver')&&!!$('#upTop')&&$('#ver').textContent.includes(mine()));
  return out;
};
}
/* END OF UPDATE.JS */
