'use strict';
/* MicroTwin support: report a problem, back up and restore your work, the real version in About,
   and Memory tabs that work while a program runs. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const B=document.body,NL=String.fromCharCode(10),CR=String.fromCharCode(13),WIN=!!window.microtwin;
const MAIL='henrywambuajnr@gmail.com',WA='254715709676';
const phone=()=>B.classList.contains('ph');
const FILES=((document.currentScript&&/[?&]v=(\d+)/.exec(document.currentScript.src||''))||[])[1]||'';
let winVersion='';
if(WIN&&window.microtwin.updateInfo)Promise.resolve().then(()=>window.microtwin.updateInfo()).then(i=>{winVersion=(i&&i.version)||''}).catch(()=>{});
const css=document.createElement('style');
css.textContent=`
#dlg .sup{max-width:560px}
#dlg .sup label{display:block;margin:10px 0 4px}
#dlg .sup label.schk{display:flex;align-items:center;gap:8px}
#dlg .sup textarea{display:block;width:100%;min-height:96px;resize:vertical;font:inherit;padding:6px 8px;border:1px solid var(--edge);border-radius:2px;background:var(--field);color:var(--ink)}
#dlg .sup pre{margin:8px 0;padding:8px 10px;max-height:150px;overflow:auto;background:var(--field);border:1px solid var(--edge);font:12px/1.5 Consolas,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
#dlg .srow{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}
#dlg .sgo,#dlg .slink{display:inline-flex;align-items:center;justify-content:center;padding:5px 14px;border-radius:2px;font:inherit;text-decoration:none;cursor:pointer}
#dlg .sgo{border:1px solid #2f6236;background:#3f7d46;color:#fff;font-weight:600}
#dlg .sgo:hover{background:#2f6236}
#dlg .slink{border:1px solid var(--edge);background:var(--lab);color:var(--ink)}
#dlg .slink:hover{background:var(--hover)}
#dlg .shide{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
body.ph #dlg .sup textarea{font-size:16px}
body.ph #dlg .srow>*{flex:1 1 140px;min-height:44px;border-radius:8px}
body.ph #dlg .srow>.swide{flex-basis:100%;min-height:48px;font-size:16px}
`;
document.head.append(css);

/* ===== 1. Report a problem ===== */
const errors=[];
function note(m,at){
  m=String(m||'').slice(0,160);if(!m||/ResizeObserver/.test(m))return;
  errors.push({m,at});if(errors.length>3)errors.shift();
}
addEventListener('error',e=>{
  if(e.message&&e.filename&&e.filename.startsWith(location.origin))note(e.message,e.filename.split('/').pop().split('?')[0]+', line '+e.lineno);
});
addEventListener('unhandledrejection',e=>{const r=e.reason;note((r&&r.message)||r,'a background task')});

function browserName(ua){
  for(const[k,n]of[['Edg','Edge'],['OPR','Opera'],['SamsungBrowser','Samsung Internet'],['Firefox','Firefox'],['FxiOS','Firefox'],['CriOS','Chrome'],['Chrome','Chrome']]){
    const m=new RegExp(k+'/(\\d+)').exec(ua);if(m)return n+' '+m[1];
  }
  const s=/Version\/(\d+)[.\d]* .*Safari/.exec(ua);
  return s?'Safari '+s[1]:'Not recognised';
}
function deviceName(ua,touch){
  if(/Android/i.test(ua))return /Mobile/i.test(ua)?'Android phone':'Android tablet';
  if(/iPhone|iPod/.test(ua))return 'iPhone';
  if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&touch>1))return 'iPad';
  if(/Windows/.test(ua))return 'Windows computer';
  if(/Macintosh/.test(ua))return 'Mac';
  if(/CrOS/.test(ua))return 'Chromebook';
  if(/Linux/.test(ua))return 'Linux computer';
  return 'Not recognised';
}
const SCREENS={code:'Code',cpu:'Inside CPU',lab:'Lab',learn:'Learn',cmp:'Compare'};
function facts(){
  const ua=navigator.userAgent,home=!WIN&&(matchMedia('(display-mode:standalone)').matches||navigator.standalone===true);
  const sp=$('#speed'),e=errors[errors.length-1];
  return{
    app:WIN?`Windows app ${winVersion||'(version not known)'}, files ${FILES||'not known'}`:`website, version ${FILES||'not known'}`,
    device:deviceName(ua,navigator.maxTouchPoints||0),browser:browserName(ua),
    screen:`${innerWidth} x ${innerHeight}, ${phone()?'phone':'computer'} layout`,
    from:WIN?'the Windows app':home?'its own icon':'a browser',
    use:`${app.id==='z80'?'Z80':'8085'}, ${SCREENS[app.ws]||app.ws} screen, speed ${sp&&sp.selectedIndex>=0?sp.options[sp.selectedIndex].textContent:'not known'}`,
    net:navigator.onLine?'connected':'not connected',
    error:e?`${e.m} (${e.at})`:'none',
    ua
  };
}
/* The report as plain text. full adds the browser's own description, which is too long for a link. */
function report(text,f,code,full){
  const L=['What happened:',text.trim()||'(nothing written)','','Details','MicroTwin: '+f.app,'Device: '+f.device,'Browser: '+f.browser,'Screen: '+f.screen,'Opened from: '+f.from,'In use: '+f.use,'Internet: '+f.net,'Last error: '+f.error];
  if(full)L.push('Browser details: '+f.ua);
  if(code!==null)L.push('','Program:',code);
  return L.join(NL);
}
const enc=s=>{try{return encodeURIComponent(s)}catch(e){return encodeURIComponent(s.replace(/[\ud800-\udfff]/g,''))}};
/* WhatsApp and email links must stay short, so a long program is cut. Copy the report sends all of it. */
function link(text,f,code,wa){
  const first=text.trim().split(NL)[0].slice(0,50),subject='MicroTwin problem'+(first?': '+first:'');
  let c=code,n=code===null?0:code.length;
  for(;;){
    const body=report(text.trim().slice(0,500),f,c,false);
    const url=wa?`https://wa.me/${WA}?text=${enc('MicroTwin problem report'+NL+NL+body)}`
      :WIN?`https://mail.google.com/mail/?view=cm&fs=1&to=${enc(MAIL)}&su=${enc(subject)}&body=${enc(body)}`
      :`mailto:${MAIL}?subject=${enc(subject)}&body=${enc(body.split(NL).join(CR+NL))}`;
    if(url.length<=1900||c===null||n<=0)return url;
    n=Math.max(0,n-300);
    c=code.slice(0,n)+(n?NL:'')+'[Program shortened. Choose Copy the report to send all of it.]';
  }
}
const program=()=>{const l=$('#cosrc');return app.ws==='learn'&&l?l.value:ta.value};
let shown=null;
function fill(){
  const t=$('#rp-text'),c=$('#rp-code'),w=$('#rp-wa'),a=$('#rp-mail'),p=$('#rp-info');if(!t||!c||!w||!a||!p||!shown)return;
  const code=c.checked?program():null;
  p.textContent=report('',shown,null,false).split(NL).slice(4).join(NL);
  w.href=link(t.value,shown,code,true);
  a.href=link(t.value,shown,code,false);
}
function problem(){
  shown=facts();
  dialog(`<div class="sup"><h3>Report a problem</h3>
<p>Say what you did and what went wrong. The details below are added for you. Nothing is sent until you send the message yourself.</p>
<label for="rp-text">What happened?</label><textarea id="rp-text" rows="4" maxlength="2000"></textarea>
<label class="schk"><input type="checkbox" id="rp-code" checked> Include my program</label>
<pre id="rp-info" aria-label="Details that are added"></pre>
<div class="srow"><a id="rp-wa" class="sgo swide" href="#" target="_blank" rel="noopener">Open WhatsApp</a><a id="rp-mail" class="slink" href="#"${WIN?' target="_blank" rel="noopener"':''}>${WIN?'Open Gmail':'Open email'}</a><button type="button" id="rp-copy" data-act="rpcopy">Copy the report</button></div>
<p class="dim">WhatsApp and email open with the report already written. Add a screenshot before you send it, because it helps a lot.</p></div>`);
  fill();
}
document.addEventListener('input',e=>{if(e.target.id==='rp-text'||e.target.id==='rp-code')fill()});
document.addEventListener('change',e=>{if(e.target.id==='rp-code')fill()});
/* Opening the email app must not ask "Leave site?" */
document.addEventListener('click',e=>{
  if(!e.target.closest||!e.target.closest('#rp-mail'))return;
  const d=app.dirty;app.dirty=false;setTimeout(()=>{app.dirty=d},1500);
},true);
async function copy(text){
  try{await navigator.clipboard.writeText(text);return true}catch(e){}
  const t=document.createElement('textarea');t.value=text;t.className='shide';$('#dlg').append(t);t.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  t.remove();return ok;
}
ACT.rpcopy=async()=>{
  const t=$('#rp-text'),c=$('#rp-code'),b=$('#rp-copy');if(!t||!c||!b||!shown)return;
  const ok=await copy(report(t.value,shown,c.checked?program():null,true));
  b.textContent=ok?'Copied':'Not copied';
  setTimeout(()=>{if(b.isConnected)b.textContent='Copy the report'},2500);
};
ACT.problem=problem;

/* ===== 2. Back up and restore =====
   A backup holds what MicroTwin keeps on this device. It never holds sign-in details or another person's account. */
const MORE='microtwin-more';
const SKIP=new Set(['microtwin-acc','microtwin-update','microtwin-added','microtwin-installed','microtwin-admin','microtwin-day','microtwin-known','microtwin-split','microtwin-test','microtwin-offline']);
const mine=k=>k.startsWith('microtwin')&&!SKIP.has(k)&&!k.includes(':');
/* Signed in, progress and saved programs are kept under the account's own name */
const activeKey=()=>{try{return typeof user!=='undefined'&&user&&user.uid?MORE+':'+user.uid:MORE}catch(e){return MORE}};
function readAll(){
  const all={};
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);all[k]=localStorage.getItem(k)}}catch(e){}
  return all;
}
function pack(all,active,made,from){
  const keys={};
  for(const k of Object.keys(all))if(mine(k)&&typeof all[k]==='string')keys[k]=all[k];
  if(active!==MORE){delete keys[MORE];if(typeof all[active]==='string')keys[MORE]=all[active]}
  return JSON.stringify({app:'MicroTwin',kind:'backup',made,from,keys});
}
function unpack(text){
  let o=null;try{o=JSON.parse(text)}catch(e){}
  if(!o||o.app!=='MicroTwin'||o.kind!=='backup'||!o.keys||typeof o.keys!=='object')throw new Error('This file is not a MicroTwin backup. To open a program or a project, use Open.');
  const keys={};
  for(const k of Object.keys(o.keys))if(mine(k)&&typeof o.keys[k]==='string')keys[k]=o.keys[k];
  if(!Object.keys(keys).length)throw new Error('This backup is empty.');
  return{made:typeof o.made==='string'?o.made:'',keys};
}
let pending=null,frozen=false;
function say(t,bad){const m=$('#bk-msg');if(m){m.textContent=t;m.className=bad?'bad':''}}
function backup(){
  pending=null;
  const signed=activeKey()!==MORE;
  dialog(`<div class="sup"><h3>Back up my work</h3>
<p>A backup is one file with everything MicroTwin keeps on this device: your program, saved programs, course progress, lab report work and settings.</p>
<div class="srow"><button type="button" class="sgo" data-act="bksave">Save a backup file</button><button type="button" data-act="bkpick">Restore from a backup file</button></div>
<input type="file" id="bk-file" class="shide" tabindex="-1" aria-hidden="true">
<p id="bk-msg" role="status"></p>
<p class="dim">The file can include names and registration numbers from your lab reports, so keep it private.${signed?' Your account already keeps your progress and saved programs.':' Without an account, this file is the only copy outside this device.'}</p></div>`);
}
ACT.backup=backup;
ACT.bksave=()=>{
  if(typeof download!=='function'){say('This version cannot save files.',true);return}
  try{store()}catch(e){}
  const d=new Date(),day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  download(`microtwin-backup-${day}.json`,pack(readAll(),activeKey(),d.toISOString(),facts().app));
  say('Backup saved. Look in your Downloads folder, then keep a copy somewhere safe, such as Google Drive or an email to yourself.');
};
ACT.bkpick=()=>{const i=$('#bk-file');if(i){i.value='';i.click()}};
document.addEventListener('change',e=>{
  const i=e.target;if(i.id!=='bk-file'||!i.files||!i.files[0])return;
  const file=i.files[0];
  if(file.size>8e6){say('This file is too large to be a MicroTwin backup.',true);return}
  const r=new FileReader();
  r.onload=()=>{try{pending=unpack(String(r.result));confirmRestore()}catch(x){say(x.message,true)}};
  r.onerror=()=>say('The file could not be read.',true);
  r.readAsText(file);
});
function confirmRestore(){
  const d=new Date(pending.made),when=isNaN(d)?'':` made on ${d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`;
  dialog(`<div class="sup"><h3>Restore this backup?</h3><p>This is a MicroTwin backup${when}.</p>
<p><b>It replaces the work on this device.</b> Programs and progress that are only on this device will be lost. If you need them, go back and save a backup of this device first.</p>
<div class="srow"><button type="button" class="sgo" data-act="bkdo">Replace my work with this backup</button><button type="button" data-act="backup">Go back</button></div></div>`);
}
ACT.bkdo=()=>{
  if(!pending)return;
  const active=activeKey(),old={},done=[];
  try{
    for(const k of Object.keys(pending.keys)){
      const to=k===MORE?active:k;
      old[to]=localStorage.getItem(to);
      localStorage.setItem(to,pending.keys[k]);done.push(to);
    }
  }catch(e){
    for(const k of done)try{if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k])}catch(x){}
    backup();say('This device could not store the backup. Free some space and try again.',true);return;
  }
  pending=null;finish();
};
function restored(stuck){
  dialog(`<div class="sup"><h3>Your work is back</h3><p>${stuck?'Close MicroTwin and open it again to see it.':'MicroTwin is starting again.'}</p>${stuck&&WIN?'<div class="srow"><button type="button" class="sgo" data-act="bkquit">Close MicroTwin</button></div>':''}</div>`);
}
function finish(){
  /* Nothing may overwrite the restored work before MicroTwin starts again */
  const P=Storage.prototype,set=P.setItem,del=P.removeItem;
  P.setItem=function(k,v){if(!String(k).startsWith('microtwin'))return set.call(this,k,v)};
  P.removeItem=function(k){if(!String(k).startsWith('microtwin'))return del.call(this,k)};
  frozen=true;pause();app.dirty=false;
  restored(false);
  setTimeout(()=>{try{location.reload()}catch(e){}},600);
  /* The Windows app does not start again by itself */
  setTimeout(()=>restored(true),3000);
}
ACT.bkquit=()=>window.close();
$('#dlg').addEventListener('close',()=>{if(frozen)setTimeout(()=>restored(true),0)});

/* ===== 3. Menus ===== */
const fileS=MENU.File;
MENU.File=()=>{const a=[...fileS()],i=a.findIndex(x=>x&&/^My programs/.test(x[0]));a.splice(i<0?a.length:i+1,0,['Back up my work...','',backup]);return a};
const helpS=MENU.Help;
MENU.Help=()=>{const a=[...helpS()],i=a.findIndex(x=>x&&x[0]==='About');a.splice(i<0?a.length:i,0,['Report a problem...','',problem]);return a};
/* Phone menu */
const sheet=$('#msheet');
if(sheet)new MutationObserver(()=>{
  const h=sheet.querySelector('.top b');if(!h||h.textContent!=='Menu'||sheet.querySelector('.sitem'))return;
  const items=[...sheet.querySelectorAll('.it')],find=t=>items.find(b=>b.textContent.trim().replace(/\.+$/,'')===t);
  const add=(after,label,f)=>{
    const b=document.createElement('button');b.type='button';b.className='it sitem';b.innerHTML=`<span></span><span>${label}</span>`;
    b.addEventListener('click',()=>{sheet.close();f()});
    if(after)after.after(b);else sheet.append(b);
  };
  add(find('Lab report'),'Back up my work...',backup);
  add(find('About'),'Report a problem...',problem);
}).observe(sheet,{childList:true});
/* About shows the version people really have */
const dialogS=dialog;
dialog=function(h,...a){
  if(!WIN&&typeof h==='string'&&h.includes('<h3>MicroTwin 0.2</h3>'))
    h=h.replace('<h3>MicroTwin 0.2</h3>','<h3>MicroTwin</h3>')
      .replace('Work is backed up in this browser. Save a file to keep it.',`Your work is kept in this browser. To keep a copy, choose Back up my work in the ${phone()?'Menu':'File menu'}.`)
      +`<p class="dim">Website version ${FILES||'not known'}.</p>`;
  return dialogS(h,...a);
};

/* ===== 4. Memory tabs and their buttons work while a program runs =====
   The area is drawn again many times a second. A button could be replaced between the press and the release, so the press was lost. */
const HTML=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),steadied=new WeakSet();
/* The tab strip is only drawn again when it would look different */
function steady(e){
  if(!e||!HTML||steadied.has(e))return;
  let last=null,made='';
  Object.defineProperty(e,'innerHTML',{configurable:true,get(){return HTML.get.call(this)},set(v){
    v=String(v);
    if(v===last&&HTML.get.call(this)===made)return;
    HTML.set.call(this,v);last=v;made=HTML.get.call(this);
  }});
  steadied.add(e);
}
const drawPaneS=drawPane;
drawPane=function(...a){steady($('#ptabs'));return drawPaneS(...a)};
/* If a button was still replaced under the finger, finish the press on the button that took its place */
const PRESS='#ptabs [data-act],#pane button[data-act]';
let press=null;
document.addEventListener('pointerdown',e=>{
  press=null;
  if(!app.run||e.button>0||!e.target.closest)return;
  const b=e.target.closest(PRESS);
  if(b)press={b,act:b.dataset.act,x:e.clientX,y:e.clientY,t:Date.now()};
},true);
document.addEventListener('pointerup',e=>{
  const p=press;press=null;
  if(!p||p.b.isConnected||Date.now()-p.t>800||Math.abs(e.clientX-p.x)>10||Math.abs(e.clientY-p.y)>10)return;
  const now=document.elementFromPoint(e.clientX,e.clientY),b=now&&now.closest(PRESS);
  if(!b||b.dataset.act!==p.act)return;
  const[k,...a]=p.act.split(':');
  if(ACT[k])ACT[k](...a);
},true);
document.addEventListener('pointercancel',()=>{press=null},true);
drawPane(true);

/* ===== Tests ===== */
const selfTestS=selfTest;
selfTest=function(){
  const out=selfTestS();
  const all={'microtwin2':'a','microtwin-more':'guest','microtwin-more:u1':'mine','microtwin-more:u2':'other','microtwin-acc':'1','microtwin-admin':'1','firebase:authUser:x':'secret','microtwin-course':'c'};
  const g=unpack(pack(all,MORE,'2026-12-26T00:00:00.000Z','test')).keys,s=unpack(pack(all,MORE+':u1','','test')).keys;
  let refused=false;try{unpack('{"cfg":{}}')}catch(e){refused=true}
  out.push(['Backup: keeps your work and leaves out sign-in details',g.microtwin2==='a'&&g[MORE]==='guest'&&g['microtwin-course']==='c'&&Object.keys(g).length===3&&s[MORE]==='mine'&&Object.keys(s).length===3&&refused]);
  const f={app:'website, version 1',device:'Android phone',browser:'Chrome 1',screen:'360 x 740, phone layout',from:'a browser',use:'Z80, Code screen, speed Normal',net:'connected',error:'none',ua:'UA'};
  const long=('LD A,05H'+NL).repeat(600),mail=link('It stopped',f,long,false),wa=link('It stopped',f,long,true),full=report('It stopped',f,long,true);
  out.push(['Report a problem: details are added and the WhatsApp and email links stay short',mail.length<=1900&&wa.length<=1900&&wa.startsWith('https://wa.me/'+WA+'?text=')&&mail.includes('Program%20shortened')&&wa.includes('Program%20shortened')&&full.includes(long)&&full.includes('MicroTwin: website, version 1')&&report('',f,null,false).includes('(nothing written)')]);
  const t=$('#ptabs');let same=false;
  if(t){drawPane(true);const b=t.firstElementChild;drawPane(true);same=!!b&&b===t.firstElementChild}
  out.push(['Memory tabs: they can be changed while a program runs',same]);
  return out;
};
}
/* END OF SUPPORT.JS */
