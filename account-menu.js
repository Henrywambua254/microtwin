/* MicroTwin: account-menu.js
   The account button and its menu, on a computer and on a phone, and Google sign-in in the same tab.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const PRIVATE='https://henrywambua254.github.io/microtwin/privacy.html';
const IN_WINDOWS=!!(window.microtwin&&window.microtwin.signIn);
const canSignIn=(protocol,app)=>app||/^https?:$/.test(protocol);
const SHAPE={
  files:'M2.5 5.5h5l2 2h8v8.5h-15z',
  book:'M10 5.5C8 4.2 5 4 2.5 4.5v11C5 15 8 15.2 10 16.5 12 15.2 15 15 17.5 15.5v-11C15 4 12 4.2 10 5.5zM10 5.5v11',
  page:'M5 2.5h7L15.5 6v11.5H5zM12 2.5V6h3.5M7.5 10h5.5M7.5 13h5.5',
  person:'M10 10a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3.5 17c.6-3.4 3.2-5 6.5-5s5.9 1.6 6.5 5',
  disk:'M3 3h11.5L17 5.5V17H3zM6.5 3v4.5h6V3M6 17v-6h8v6',
  look:'M10 2.8a7.2 7.2 0 1 0 0 14.4zM10 2.8a7.2 7.2 0 0 1 0 14.4',
  lock:'M4.5 9h11v8h-11zM6.8 9V6.5a3.2 3.2 0 0 1 6.4 0V9',
  next:'M8 5l5 5-5 5',back:'M12 5l-5 5 5 5',shut:'M5 5l10 10M15 5L5 15'
};
const icon=n=>`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${SHAPE[n]}"/></svg>`;
const PERSON=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23000' stroke-width='1.6'%3E%3Cpath d='${SHAPE.person}'/%3E%3C/svg%3E")`;

document.head.insertAdjacentHTML('beforeend',`<style>
#bAcc{display:inline-flex;align-items:center;gap:8px;background:var(--box);border:1px solid var(--edge);border-radius:2px;padding:3px 10px;margin-right:6px;color:var(--ink);cursor:pointer}
#bAcc:hover,#bAcc[aria-expanded=true]{background:var(--lab)}
#bAcc::before{content:"";width:16px;height:16px;background:currentColor;-webkit-mask:${PERSON} center/contain no-repeat;mask:${PERSON} center/contain no-repeat}
#bAcc::after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
#bAcc[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
#pacc{display:none}
body.ph #pacc{display:grid;place-items:center;flex:none;width:38px;height:38px;min-height:38px;padding:0;border:1px solid var(--edge);border-radius:50%;background:var(--box);color:var(--ink);font-size:15px;font-weight:600}
body.ph #pacc.in{background:#3f7d46;border-color:#2f6236;color:#fff}
body.ph #menubar{flex-wrap:nowrap}
body.ph #brand{flex:0 1 auto;min-width:0;overflow:hidden;white-space:nowrap}
body.ph #brand svg,body.ph #pcpu,body.ph #mmenu{flex:none}
#msheet .pme{display:flex;align-items:center;gap:12px;box-sizing:border-box;width:100%;min-height:58px;margin:8px 0 4px;padding:8px 12px;text-align:left;font:inherit;background:var(--field);color:var(--ink);border:1px solid var(--edge);border-radius:2px}
#msheet .pme span{flex:1;min-width:0;overflow-wrap:anywhere}
#msheet .pme strong,#msheet .pme small{display:block}
#msheet .pme small{color:var(--dim);font-size:13px}
#pacc svg,#msheet .pme svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
#am{position:fixed;z-index:40;box-sizing:border-box;overflow:auto;background:var(--box);color:var(--ink);border:1px solid var(--edge);box-shadow:0 6px 18px rgba(0,0,0,.18);outline:0}
#am[hidden]{display:none}
.amx{--amred:#93302a;--amgreen:#3f7d46;--amwait:#4f7396;--amwarn:#a87614;font-size:14px;line-height:1.45;text-align:left}
[data-theme=dark] .amx{--amred:#f2aaa2;--amgreen:#8cc795;--amwait:#8cc4f5;--amwarn:#e2b75c}
#dlg .amx{width:360px;max-width:100%;border:1px solid var(--edge)}
.amx *{box-sizing:border-box}
.amx p{margin:0}
.amx .s{color:var(--dim);font-size:13px}
.amx button{font:inherit;min-height:36px}
.amx button:disabled{opacity:.6;cursor:default}
.amx svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.amx .t{display:flex;align-items:center;gap:6px;min-height:38px;padding:0 4px 0 12px;background:var(--lab);border-bottom:1px solid var(--edge)}
.amx .t h2{flex:1;margin:0;font-size:14px;font-weight:600}
.amx .t button{display:grid;place-items:center;min-width:36px;padding:0;background:none;border-color:transparent}
.amx .p{display:grid;gap:12px;padding:12px}
.amx .r{display:flex;align-items:center;gap:10px}
.amx .r>div{flex:1;min-width:0;overflow-wrap:anywhere}
.amx .f{padding:8px 10px;background:var(--field);border:1px solid var(--edge)}
.amx .g{padding:10px 12px 2px;border-top:1px solid var(--edge);color:var(--dim);font-size:13px;font-weight:600}
.amx .it{display:flex;align-items:center;gap:12px;width:100%;min-height:42px;padding:3px 12px;background:none;border-color:transparent;text-align:left}
.amx .it:hover,.amx .t button:hover{background:var(--bg)}
.amx .it span{flex:1}
.amx .it b{font-weight:400;color:var(--dim)}
.amx .end{justify-content:space-between;margin-top:6px;padding:10px 12px;border-top:1px solid var(--edge)}
.amx label{display:grid;gap:4px}
.amx label.r{display:flex}
.amx input:not([type=checkbox]){width:100%;min-height:36px;padding:4px 8px;font:inherit;color:var(--ink);background:var(--field);border:1px solid var(--edge);border-radius:2px}
.amx input[type=checkbox]{flex:none;width:20px;height:20px;margin:0;accent-color:#3f7d46}
.amx .go{background:#3f7d46;border-color:#2f6236;color:#fff}
.amx .go:hover{background:#2f6236}
.amx .red,.amx .bad{color:var(--amred)}
.amx a{color:inherit}
.amx #amsg:empty{display:none}
.amx .k-ok{border-left:4px solid var(--amgreen)}
.amx .k-wait{border-left:4px solid var(--amwait)}
.amx .k-bad{border-left:4px solid var(--amwarn)}
body.ph .amx button{min-height:44px}
body.ph .amx input:not([type=checkbox]){min-height:44px;font-size:16px}
</style>`);

let host=null,page='',uid='',seen='',busy=false,timer=0,shown=[];
const panel=document.createElement('div');
panel.id='am';
panel.className='amx';
panel.hidden=true;
panel.tabIndex=-1;
panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','Account');
document.body.prepend(panel);

const me=()=>user||{};
const nameOf=u=>String(u.displayName||u.email||'Signed in');
const live=()=>more.files.filter(f=>!f.del);
const count=o=>Object.keys(o||{}).length;
const MSG='<p id="amsg" role="status"></p>';
const LINK=`<a class="privacy-link" href="${PRIVATE}" target="_blank" rel="noopener">Read the privacy page</a>`;
const item=(p,i,t,n)=>`<button type="button" class="it" data-act="${p}">${icon(i)}<span>${t}</span><b>${n===undefined?'':n}</b>${icon('next')}</button>`;
const row=(a,b,c)=>`<div class="r f"><div><p>${a}</p><p class="s">${b}</p></div>${c||''}</div>`;

/* Turn the last saving message into a short heading and one line of detail. */
function saveState(t,working){
  if(working)return['wait','Saving online','This takes a few seconds.'];
  if(t.startsWith('Not synced'))
    return['bad','Not online yet',t.replace(/^Not synced\.?\s*/,'')||'MicroTwin will try again.'];
  if(t.startsWith('Saved on this device'))
    return['wait','Saved on this device','It goes online within 5 minutes, or when you leave.'];
  if(t.startsWith('Saved to your account')){
    const m=/ at (.+?)\.?$/.exec(t);
    return['ok','Your work is saved','On this device and online'+(m?', at '+m[1]:'')+'.'];
  }
  return['wait','Checking your account','This takes a few seconds.'];
}
function box(){
  const[k,a,b]=saveState(String(syncText||''),busy);
  return`<div class="r f k-${k}"><div><p><strong>${a}</strong></p><p class="s">${esc(b)}</p></div>
    <button type="button" data-act="amsync">${k==='bad'?'Try again':'Sync now'}</button></div>`;
}
const saving=()=>`<div class="am-live" aria-live="polite">${box()}</div>`;

const LOOK=[
  ['Dark theme','Easier on the eyes at night.'],
  ['Large text for projectors','Bigger text for a classroom screen.'],
  ['Colour the code','Colours for instructions, numbers and comments.']
];
function option(name){
  try{return MENU.Options().find(e=>Array.isArray(e)&&e[0]===name)}
  catch(e){return undefined}
}

/* Each page returns its title and its contents. */
const P={
  main(){
    const u=me(),name=nameOf(u);
    return['Your account',`<div class="p"><div><p><strong>${esc(name)}</strong></p>
      ${u.email&&u.email!==name?`<p class="s">${esc(u.email)}</p>`:''}</div>${saving()}</div>
      <p class="g">Your work</p>
      ${item('amgo:prog','files','My programs',live().length)}
      ${item('amgo:les','book','Lessons and progress')}
      ${item('amrun:rep','page','Lab report details')}
      <p class="g">Settings</p>
      ${item('amgo:me','person','Name and sign-in')}
      ${item('amgo:save','disk','Saving and backup')}
      ${item('amgo:look','look','Appearance')}
      ${item('amgo:priv','lock','Privacy')}
      <div class="r end"><button type="button" data-act="amgo:exit">Sign out</button>
      <button type="button" class="red" data-act="amgo:del">Delete account</button></div>`];
  },
  prog(){
    const list=live().sort((a,b)=>b.t-a.t);
    shown=list.map(f=>f.id+'|'+f.name);
    const when=t=>new Date(t).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    return['My programs',`<div class="p">
      ${list.map((f,i)=>row(esc(f.name),(f.id==='z80'?'Z80':'8085')+', '+esc(when(f.t)),
        `<button type="button" data-act="amopen:${i}" aria-label="Open ${i+1}">Open</button>`)).join('')
        ||'<p>No saved programs yet. What you type in Code is added here by itself.</p>'}
      <button type="button" class="go" data-act="amrun:files">Save or delete programs</button></div>`];
  },
  les(){
    const a=count(more.les),b=count(more.chal);
    return['Lessons and progress',`<div class="p">
      ${row('Lessons and reviews finished',a?'Keep going where you left off.':'Your first one takes a few minutes.',`<strong>${a}</strong>`)}
      ${row('Challenges passed','Short programs that MicroTwin checks for you.',`<strong>${b}</strong>`)}
      <button type="button" class="go" data-act="amlearn:lessons">${a?'Continue learning':'Start your first lesson'}</button>
      <button type="button" data-act="amlearn:chal">Try a challenge</button></div>`];
  },
  me(){
    const u=me(),own=(u.providerData||[]).some(p=>p&&p.providerId==='password');
    return['Name and sign-in',`<div class="p">
      <label>Name shown in MicroTwin<input id="amname" maxlength="40" autocomplete="name"></label>
      <button type="button" class="go" data-act="amname">Save name</button>${MSG}
      ${row('Email',esc(u.email||'Not given'))}
      ${own?row('Password','We email you a link to change it.','<button type="button" data-act="ampass">Change</button>')
        :row('Password','You sign in with Google, so Google keeps your password.')}</div>`];
  },
  save(){
    return['Saving and backup',`<div class="p">${saving()}
      <p class="s">What you type in Code is saved on this device straight away. It goes online every 5 minutes, and when you leave.</p>
      ${row('Backup file','Keep a copy of your work, or bring one back.','<button type="button" data-act="amrun:backup">Open</button>')}</div>`];
  },
  look(){
    return['Appearance',`<div class="p">${LOOK.map(([n,s],i)=>{
      const o=option(n);
      return o?`<label class="r"><div><p>${n}</p><p class="s">${s}</p></div>
        <input type="checkbox" data-look="${i}"${o[3]?' checked':''}></label>`:'';
    }).join('')}</div>`];
  },
  priv(){
    return['Privacy',`<div class="p"><p>Your account keeps your email, programs, progress and lab report details.</p>
      <p class="s">Henry Wambua runs MicroTwin and can also access what is stored.</p><p>${LINK}</p></div>`];
  },
  exit(){
    return['Sign out',`<div class="p">
      ${row('Sign out and keep','Work done here without an account stays on this device.','<button type="button" class="go" data-act="outkeep">Sign out</button>')}
      ${row('Sign out and clear','Also removes MicroTwin work from this device. Best on a shared computer.','<button type="button" data-act="outclear">Clear</button>')}
      ${MSG}<button type="button" data-act="amgo:main">Cancel</button></div>`];
  },
  del(){
    return['Delete account',`<div class="p"><p><strong>This cannot be undone.</strong></p>
      <p>Your account, progress and saved programs will be deleted. Make a backup file first if you want a copy.</p>${MSG}
      <div class="r"><button type="button" data-act="amgo:main">Cancel</button>
      <button type="button" class="red" data-act="accdel">Delete account</button></div></div>`];
  },
  in(){
    if(!FIREBASE.apiKey||!canSignIn(location.protocol,IN_WINDOWS))
      return['Sign in',`<div class="p"><p>Accounts are not available in this copy. Your work is saved on this device.</p><p>${LINK}</p></div>`];
    return['Sign in',`<div class="p">
      <p>Open your programs on any device. You can keep working without an account.</p>
      <button type="button" class="go ab" data-act="amgoogle"${IN_WINDOWS?' data-wait disabled':''}>Continue with Google</button>
      ${IN_WINDOWS?'<button type="button" id="astop" data-act="accstop" hidden>Cancel</button>':''}
      <form id="af" class="p" style="padding:0" novalidate>
        <label>Email<input id="ae" type="email" autocomplete="email"></label>
        <label>Password<input id="ap" type="password" autocomplete="current-password"></label>
        <div class="r"><button class="ab" data-wait disabled>Sign in</button>
        <button type="button" class="ab" data-act="amnew" data-wait disabled>Create account</button></div>
      </form>
      <p id="amsg" role="status">Connecting...</p>
      <label class="r"><div>Keep me signed in on this device</div><input id="astay" type="checkbox"></label>
      <button type="button" class="ab" data-act="accreset" data-wait disabled>Email me a password reset</button>
      <p class="s">Henry Wambua runs MicroTwin and can access what is stored. ${LINK}</p></div>`];
  }
};

function filled(){
  if(!$('#ae').value.includes('@')){say2('Enter your email address.',true);$('#ae').focus();return false}
  if(!$('#ap').value){say2('Enter your password.',true);$('#ap').focus();return false}
  return true;
}

async function ready(){
  const h=host;
  try{
    await connect();
    await keep();
    if(user||h!==host||page!=='in')return;
    h.querySelectorAll('[data-wait]').forEach(b=>{b.disabled=false});
    say2('');
  }catch(e){
    if(h===host&&page==='in')
      say2(e&&(e.code||e.m)?reason(e):'Could not connect. Check your internet connection, then open this again.',true);
  }
}

function go(p){
  if(!host)return;
  page=!user?'in':P[p]&&p!=='in'?p:'main';
  const home=page==='main'||page==='in',[title,html]=P[page]();
  uid=user?user.uid:'';
  seen=busy+'|'+syncText;
  host.innerHTML=`<div class="t">${home?'':`<button type="button" data-act="amgo:main" aria-label="Back">${icon('back')}</button>`}
    <h2>${title}</h2>${host===panel?`<button type="button" data-act="amclose" aria-label="Close">${icon('shut')}</button>`:''}</div>${html}`;
  host.scrollTop=0;
  if(page==='me')$('#amname').value=user.displayName||'';
  if(page==='in'&&$('#af')){
    $('#af').onsubmit=e=>{e.preventDefault();if(filled())mail('signInWithEmailAndPassword')};
    $('#astay').checked=stay;
    $('#astay').onchange=e=>{
      stay=e.target.checked;
      if(fb)keep().catch(x=>say2(reason(x),true));
    };
    ready();
  }
  const b=host.querySelector('.t [aria-label=Back]');
  if(b)b.focus();
  else if(host===panel)panel.focus();
}

function place(){
  const r=$('#bAcc').getBoundingClientRect();
  if(!r.width){closePanel();return}
  const w=Math.min(370,innerWidth-12),top=Math.round(r.bottom+4);
  panel.style.width=w+'px';
  panel.style.left=Math.max(6,Math.min(innerWidth-w-6,r.right-w))+'px';
  panel.style.top=top+'px';
  panel.style.maxHeight=Math.max(200,innerHeight-top-8)+'px';
}
function watch(){clearInterval(timer);timer=setInterval(tick,600)}
function closePanel(){
  const stop=panel.querySelector('#astop');
  if(stop&&!stop.hidden&&!user)ACT.accstop();
  panel.hidden=true;
  panel.innerHTML='';
  if(host===panel)host=null;
  $('#bAcc').setAttribute('aria-expanded','false');
}
function openPanel(){
  const d=$('#dlg');
  if(!d.open&&d.querySelector('#af,.amx'))d.innerHTML='';
  host=panel;
  panel.hidden=false;
  $('#bAcc').setAttribute('aria-expanded','true');
  place();
  go('');
  watch();
}
function closeAll(){
  if(host===panel)closePanel();
  else if(host&&host.isConnected&&$('#dlg').open)$('#dlg').close();
  host=null;
}

/* Keep the open menu up to date when saving or sign-in changes. */
function tick(){
  if(!host||!host.isConnected||(host!==panel&&!$('#dlg').open)){
    clearInterval(timer);
    if(host!==panel)host=null;
    return;
  }
  const id=user?user.uid:'';
  if(id!==uid){
    const left=uid&&!id;
    uid=id;
    if(left)closeAll();else go('');
    return;
  }
  const s=busy+'|'+syncText;
  if(s===seen)return;
  seen=s;
  const b=host.querySelector('.am-live');
  if(!b)return;
  const held=b.contains(document.activeElement);
  b.innerHTML=box();
  if(held)b.querySelector('button').focus();
}

ACT.amenu=()=>{if(panel.hidden)openPanel();else closePanel()};
ACT.amclose=()=>{closePanel();$('#bAcc').focus()};
ACT.amgo=p=>go(p);
ACT.account=()=>{
  closePanel();
  dialog('<div class="amx"></div>');
  host=$('#dlg .amx');
  go('');
  watch();
};
ACT.amrun=n=>{
  closeAll();
  if(n==='files')ACT.files();
  else if(n==='backup')ACT.backup();
  else if(n==='rep')repEdit();
};
ACT.amopen=n=>{
  const i=live().findIndex(f=>f.id+'|'+f.name===shown[+n]);
  if(i<0){go('prog');return}
  closeAll();
  ACT.fopen(String(i));
};
ACT.amlearn=t=>{closeAll();ACT.ws('learn');ACT.learn(t)};
ACT.amnew=()=>{if(filled())ACT.accnew()};
ACT.amsync=async()=>{
  if(busy)return;
  busy=true;
  tick();
  try{await ACT.accsync()}catch(e){}
  busy=false;
  tick();
};
ACT.amname=async()=>{
  const v=$('#amname').value.trim().slice(0,40);
  if(!v){say2('Enter a name.',true);return}
  try{await fb.b.updateProfile(user,{displayName:v});label();say2('Your name was saved.')}
  catch(e){say2(reason(e),true)}
};
ACT.ampass=async()=>{
  try{
    await fb.b.sendPasswordResetEmail(fb.auth,user.email);
    say2('We sent a link to '+user.email+'. Check your spam folder too.');
  }catch(e){say2(reason(e),true)}
};

/* Google. The Windows app uses the browser. The website uses this same tab. */
ACT.amgoogle=()=>{
  if(IN_WINDOWS){ACT.accgoogle();return}
  if(navigator.onLine===false){say2('Connect to the internet, then try again.',true);return}
  store();
  app.dirty=false;
  try{sessionStorage.setItem('microtwin-stay',stay?'1':'0')}catch(e){}
  location.href='signin.html#web=1';
};
const opened=()=>new Promise(done=>{
  const t0=Date.now(),t=setInterval(()=>{
    const i=$('#intro');
    if(i&&i.style.display!=='none'&&Date.now()-t0<20000)return;
    clearInterval(t);
    done();
  },300);
});
async function finishGoogle(){
  let d=null;
  try{
    d=JSON.parse(sessionStorage.getItem('microtwin-google'));
    sessionStorage.removeItem('microtwin-google');
    stay=d?sessionStorage.getItem('microtwin-stay')==='1':stay;
  }catch(e){}
  if(!d||typeof d.id!=='string'||IN_WINDOWS)return;
  if(!(Date.now()-d.at<240000)){status('Sign-in took too long. Please try again.',true);return}
  try{
    await connect();
    await opened();
    await keep();
    explicit=true;
    status('Signing you in...');
    await fb.b.signInWithCredential(fb.auth,fb.b.GoogleAuthProvider.credential(d.id));
    flag(localStorage,stay);
    status('You are signed in.');
  }catch(e){
    explicit=false;
    status('Sign-in did not finish. '+(e&&(e.code||e.m)?reason(e):'Check your internet connection and try again.'),true);
  }
}

document.addEventListener('change',e=>{
  const i=e.target&&e.target.dataset?e.target.dataset.look:undefined;
  if(i===undefined)return;
  const name=LOOK[+i][0],o=option(name);
  if(o)o[2]();
  const n=option(name);
  if(n)e.target.checked=!!n[3];
});
document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!$('#bAcc').contains(e.target))closePanel();
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||panel.hidden||$('#dlg').open)return;
  e.stopPropagation();
  ACT.amclose();
},true);
addEventListener('resize',()=>{if(!panel.hidden)place()});

/* Phone: a round button in the top bar, and the first row of the Menu. */
const small=document.createElement('button'),mmenu=$('#mmenu'),sheet=$('#msheet');
small.type='button';
small.id='pacc';
small.dataset.act='account';
if(mmenu)mmenu.before(small);
function card(){
  const top=sheet.querySelector('.top'),b=top&&top.querySelector('b');
  if(!b||b.textContent!=='Menu'||sheet.querySelector('.pme'))return;
  for(const x of sheet.querySelectorAll('.it')){
    const s=x.textContent.trim();
    if(s==='Account'||s==='Sign in or create an account')x.remove();
  }
  const c=document.createElement('button');
  c.type='button';
  c.className='pme';
  c.innerHTML=icon('person')+(user?`<span><strong>${esc(nameOf(user))}</strong><small>${saveState(String(syncText||''),false)[1]}</small></span>`
    :'<span><strong>Sign in or create an account</strong><small>Open your programs on any device</small></span>')+icon('next');
  c.addEventListener('click',e=>{e.stopPropagation();sheet.close();ACT.account()});
  top.after(c);
}
if(sheet)new MutationObserver(card).observe(sheet,{childList:true});

label=function(){
  const b=$('#bAcc'),t=user?nameOf(user).split(/[ @]/)[0]:'Sign in',say=user?'Account: '+t:'Sign in or create an account';
  b.textContent=t;
  b.setAttribute('aria-label',say);
  small.classList.toggle('in',!!user);
  if(user)small.textContent=(nameOf(user).trim()[0]||'A').toUpperCase();
  else small.innerHTML=icon('person');
  small.setAttribute('aria-label',say);
};
label();
$('#bAcc').dataset.act='amenu';
$('#bAcc').setAttribute('aria-haspopup','dialog');
$('#bAcc').setAttribute('aria-expanded','false');
finishGoogle();

const selfTestM=selfTest;
selfTest=function(){
  const r=selfTestM();
  r.push(['Account menu: every page can be drawn',
    Object.keys(P).every(k=>{const[t,h]=P[k]();return!!t&&h.length>40&&!h.includes('>undefined<')})]);
  r.push(['Account menu: the saving message is clear',
    saveState('Saved to your account at 04:04.',false)[0]==='ok'
    &&saveState('Saved on this device. It goes online later.',false)[1]==='Saved on this device'
    &&saveState('Not synced. Test.',false)[2]==='Test.'
    &&saveState('',true)[1]==='Saving online']);
  r.push(['Account menu: signing in works on the website and in the Windows app',
    canSignIn('https:',false)&&canSignIn('file:',true)&&!canSignIn('file:',false)]);
  return r;
};
}
/* END OF ACCOUNT-MENU.JS */
