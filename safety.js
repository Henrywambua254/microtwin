'use strict';
/* MicroTwin safety: a timeline that shows real progress, and a clear message whenever something goes wrong.
   This file must load last. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const B=document.body,NL=String.fromCharCode(10),phone=()=>B.classList.contains('ph');
const num=n=>Number(n).toLocaleString('en');
let quiet=0;   /* above 0 while the self-test runs: nothing may pop up or make a sound */
const css=document.createElement('style');
css.textContent=`
/* timeline: dark green = where you are, light green = already run, pale = still to come */
#tl{--done:#3f7d46;--ran:#a8cf9f;--rest:#fff;--line:#8f9a86}
[data-theme=dark] #tl{--done:#7cc47d;--ran:#3d6a44;--rest:#151a17;--line:#5f6f64}
#tlr{-webkit-appearance:none;appearance:none;height:22px;margin:0;padding:0;border:0;background:none;cursor:pointer;opacity:1}
#tlr:disabled{cursor:default;opacity:1}
#tlr::-webkit-slider-runnable-track{height:10px;border:1px solid var(--line);border-radius:6px;background:linear-gradient(90deg,var(--done) 0 calc(8px + (100% - 16px)*var(--a,0)),var(--ran) 0 calc(8px + (100% - 16px)*var(--b,0)),var(--rest) 0)}
#tlr::-moz-range-track{height:8px;border:1px solid var(--line);border-radius:6px;background:linear-gradient(90deg,var(--done) 0 calc(8px + (100% - 16px)*var(--a,0)),var(--ran) 0 calc(8px + (100% - 16px)*var(--b,0)),var(--rest) 0)}
#tlr::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-4px;border:3px solid var(--done);border-radius:50%;background:#fff}
#tlr::-moz-range-thumb{width:10px;height:10px;border:3px solid var(--done);border-radius:50%;background:#fff}
#tlr:focus-visible{outline:3px solid #2b7bbf;outline-offset:2px}
#tl .mono{color:var(--ink);white-space:nowrap}
/* phones: the same progress as a line above the buttons */
body.ph #pbar{background-image:linear-gradient(var(--acc,#2f6b3c),var(--acc,#2f6b3c));background-repeat:no-repeat;background-position:0 0;background-size:calc(100%*var(--p,0)) 3px}
/* popup */
#note{width:min(460px,calc(100vw - 24px));max-width:none;padding:0;border:1px solid var(--edge);border-radius:8px;background:var(--box);color:var(--ink);box-shadow:0 14px 44px rgba(0,0,0,.32);overflow:hidden}
#note::backdrop{background:rgba(20,28,22,.45)}
#note .nh{display:flex;gap:14px;align-items:flex-start;padding:20px 20px 0}
#note .ni{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#b3392f;color:#fff;font:700 20px/1 Georgia,serif}
#note h3{margin:0;padding:0;border:0;background:none;font-size:18px;line-height:1.3}
#note p{margin:6px 0 0;line-height:1.5}
#note .ncode{margin:14px 20px 0;border:1px solid var(--edge);border-left:4px solid #b3392f;border-radius:4px;background:var(--field);padding:9px 12px;overflow-wrap:anywhere}
#note .ncode code{display:block;font:15px/1.5 Consolas,Menlo,monospace;white-space:pre-wrap}
#note .ncode span{display:block;margin-top:4px;line-height:1.45}
#note .nb{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;padding:18px 20px 18px}
#note .nb button,#wbar .wb button{min-height:36px;padding:0 16px;border:1px solid var(--edge);border-radius:4px;background:var(--lab);color:var(--ink);font:inherit;cursor:pointer}
#note .nb button.main{order:9;background:#3f7d46;border-color:#2f6236;color:#fff;font-weight:600}
#note .nb button.main:hover{background:#2f6236}
/* message that stays until it is closed */
#wbar{position:fixed;right:16px;bottom:48px;z-index:60;width:min(380px,calc(100vw - 32px));padding:14px 16px;background:var(--box);color:var(--ink);border:1px solid var(--edge);border-left:4px solid #c77700;border-radius:6px;box-shadow:0 8px 28px rgba(0,0,0,.24)}
#wbar[hidden]{display:none}
#wbar b{display:block;font-size:15px}#wbar p{margin:4px 0 0;line-height:1.45}
#wbar .wb{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#wbar .wb button.main{font-weight:600;border-color:#2f6236}
/* short message on computers */
#etoast{position:fixed;left:50%;bottom:48px;transform:translateX(-50%);z-index:59;max-width:min(620px,calc(100vw - 40px));padding:10px 16px;border-radius:6px;background:#7d1f1f;color:#fff;line-height:1.45;box-shadow:0 6px 22px rgba(0,0,0,.28);cursor:pointer}
#etoast[hidden],body.ph #etoast{display:none}
.fhint{display:block;color:var(--err,#a40000);font-size:13px;line-height:1.4;margin-top:3px}
body.ph #wbar{position:static;order:1;flex:none;width:auto;margin:6px 10px 0;box-shadow:none}
body.ph.ty #wbar{display:none}
body.ph #note .nb>*{flex:1 1 130px;min-height:46px;border-radius:8px}
body.ph #wbar .wb button{min-height:44px;border-radius:8px}
@media(prefers-reduced-motion:no-preference){#note[open]{animation:notein .14s ease-out}@keyframes notein{from{transform:translateY(8px);opacity:0}}
#tl.run.open #tlr{animation:tlrun 1.2s ease-in-out infinite alternate}@keyframes tlrun{to{opacity:.55}}}
@media print{#note,#wbar,#etoast{display:none!important}}
`;
document.head.append(css);

/* ===== Sounds ===== */
const SND='microtwin-sounds';
let sounds=true,audio=null;try{sounds=localStorage.getItem(SND)!=='off'}catch(e){}
function sound(kind){
  if(!sounds||quiet)return;
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    audio=audio||new C();if(audio.state==='suspended')audio.resume();
    const t0=audio.currentTime+.01;
    for(const[f,at,len,vol]of kind==='stop'?[[311,0,.12,.16],[233,.13,.22,.16]]:[[587,0,.14,.07]]){
      const o=audio.createOscillator(),g=audio.createGain(),t=t0+at;
      o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
      o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len+.02);
    }
  }catch(e){}
}

/* ===== The three kinds of message ===== */
B.insertAdjacentHTML('beforeend','<dialog id="note" aria-labelledby="note-t"></dialog><div id="wbar" role="alert" hidden></div><div id="etoast" hidden></div>');
const note=$('#note'),wbar=$('#wbar'),etoast=$('#etoast');
/* Wait for the opening screen to close */
function later(f){const i=$('#intro');if(i&&i.style.display!=='none')setTimeout(()=>later(f),400);else f()}
function buttons(box,list,close){
  for(const b of list){
    const e=document.createElement('button');e.type='button';e.textContent=b.t;if(b.main)e.className='main';
    e.addEventListener('click',()=>{close();if(b.go)b.go()});box.append(e);
  }
}
/* 1. Something was asked for and cannot be done */
function stop(o){
  if(quiet||note.open)return;
  note.innerHTML=`<div class="nh"><span class="ni" aria-hidden="true">!</span><div><h3 id="note-t">${esc(o.title)}</h3>${o.text?`<p>${esc(o.text)}</p>`:''}</div></div>${o.code||o.why?`<div class="ncode">${o.code?`<code>${esc(o.code)}</code>`:''}${o.why?`<span>${esc(o.why)}</span>`:''}</div>`:''}<div class="nb"></div>`;
  const list=o.buttons||[];
  buttons(note.querySelector('.nb'),[...list,{t:o.close||(list.length?'Close':'OK'),main:!list.some(b=>b.main)}],()=>note.close());
  const p=$('#ptoast');if(p)p.classList.remove('show');
  note.showModal();
  const m=note.querySelector('.main');if(m)m.focus();
  sound('stop');
}
/* 2. Something went wrong, but work can go on. It stays until it is closed. */
let wid='';
function warn(id,o){
  if(quiet)return;
  const again=wid===id&&!wbar.hidden;
  wid=id;wbar.innerHTML=`<b>${esc(o.title)}</b><p>${esc(o.text)}</p><div class="wb"></div>`;
  buttons(wbar.querySelector('.wb'),[...(o.buttons||[]),{t:'Close'}],unwarn);
  wbar.hidden=false;if(!again)sound('warn');
}
function unwarn(id){if(typeof id==='string'&&id!==wid)return;wbar.hidden=true;wid=''}
/* 3. A short message. Phones already have their own. */
let hideE=0;
function brief(t){
  sound('warn');if(phone())return;
  etoast.textContent=t;etoast.hidden=false;clearTimeout(hideE);hideE=setTimeout(()=>{etoast.hidden=true},6000);
}
etoast.addEventListener('click',()=>{etoast.hidden=true});
const reportIt={t:'Report a problem',go:()=>{if(ACT.problem)ACT.problem()}};

/* ===== A program that cannot run ===== */
const errsNow=()=>(app.asm&&app.asm.errs)||[];
const toLine=i=>{if(ACT.errline)ACT.errline(i);else{ACT.ws('code');ta.focus()}};
function refuse(o={}){
  const E=errsNow();
  if(!E.length){
    stop({title:'There is no program to run',text:'Write one in the editor, or open an example first.',buttons:[{t:'Open an example',main:true,go:()=>{if(loadExample(0)!==false)ACT.ws('code')}}]});
    return;
  }
  const e=E[0],lines=new Set(E.map(q=>q.i)).size,list=[{t:'Go to line '+(e.i+1),main:true,go:()=>toLine(e.i)}];
  if(typeof e.fix==='string'&&e.fix&&e.fix.length<28)list.unshift({t:'Change it to '+e.fix,go:()=>{if(app.ws!=='code')ACT.ws('code');ACT.fix(0)}});
  if(o.more)list.unshift(o.more);
  stop({title:o.title||"This program can't run yet",text:lines===1?`Line ${e.i+1} needs correcting.`:`${lines} lines need correcting. Start with line ${e.i+1}.`,code:(ta.value.split(NL)[e.i]||'').trim(),why:e.m,buttons:list});
}
/* Run, Step, Step over, Run to cursor, exports and reports all ask ready() first */
const readyS=ready;
ready=function(...a){const ok=readyS(...a);if(!ok)refuse();return ok};
if(ACT.back){const back=ACT.back;ACT.back=(...a)=>{if(app.stale&&!ready())return;return back(...a)}}
function pastEnd(t){
  const b=app.last&&app.last.before,i=b&&app.asm.at?app.asm.at.get(b.PC):undefined,z=app.id==='z80';
  stop({title:'The program ran past its end',text:`After this line there was no instruction to run. A program usually ends with ${z?'HALT':'HLT'}, and a subroutine with RET.`,code:i===undefined?'':`${i+1}  ${(ta.value.split(NL)[i]||'').trim()}`,why:i===undefined?t:'',buttons:i===undefined?[]:[{t:'Go to line '+(i+1),main:true,go:()=>toLine(i)}]});
}

/* ===== Every message the app gives passes through here ===== */
const plain=t=>typeof t!=='string'?t:t==='Saved to your Downloads folder.'?'Download started. Look for it in your Downloads folder.':t==='Project saved to your Downloads folder.'?'Project download started. Look for it in your Downloads folder.':t;
function kind(t){
  if(!t||/correcting\.$/.test(t)||/^There is no program to run/.test(t))return '';
  if(/^(Correct the program first|There is no program to export|Write or correct the program|Write or open a program first|Correct the errors in the program)/.test(t))return 'refuse';
  if(/^Stopped\. There is no instruction/.test(t))return 'end';
  if(/^This link/.test(t))return 'link';
  if(/^(That file|This file|This HEX|This is not a MicroTwin|The file does not fit|Line \d+ of the HEX)/.test(t))return 'file';
  if(/^Not synced/.test(t))return 'sync';
  return 'brief';
}
let syncBad='',syncTry=0;
const statusS=status;
status=function(t,isBad){
  t=plain(t);
  const k=isBad&&!quiet?kind(String(t||'')):'';
  if(k==='sync'&&t===syncBad)return;
  statusS(t,isBad);
  if(!k)return;
  if(k==='refuse')later(()=>refuse());
  else if(k==='end')pastEnd(t);
  else if(k==='link')later(()=>stop({title:"That link can't be opened",text:t+' Ask the person who sent it for a new one, or for the program as a file.'}));
  else if(k==='file')later(()=>stop({title:"That file can't be opened",text:t}));
  else if(k==='sync')later(()=>notSynced(t));
  else later(()=>brief(t));
};
/* Plain browser messages use the same popup */
window.alert=m=>stop({title:'Please check this',text:String(m)});

/* ===== Syncing: keep trying, and say so until it works ===== */
const hopeless=t=>/full|left alone/.test(t);
function notSynced(t){
  syncBad=t;
  warn('sync',{title:'Your account is not up to date',text:t.replace(/^Not synced\.\s*/,'')+' Your work is still on this device.',buttons:[hopeless(t)?reportIt:{t:'Try again',main:true,go:()=>resync(true)}]});
}
async function resync(asked){
  if(!syncBad||typeof sync!=='function'||(hopeless(syncBad)&&!asked))return;
  const old=syncBad;if(asked)syncBad='';
  try{await sync()}catch(e){}
  if(typeof syncText==='string'&&!/^Not synced/.test(syncText)){syncBad='';unwarn('sync');if(asked)status('Your account is up to date.')}
  else if(!syncBad)notSynced(old);
}
addEventListener('online',()=>setTimeout(resync,1500));
setInterval(()=>{if(syncBad&&navigator.onLine&&!document.hidden&&Date.now()-syncTry>55000){syncTry=Date.now();resync()}},15000);

/* ===== Saving on this device ===== */
let ls=null;try{ls=window.localStorage}catch(e){}
let toldFull=false;
function noRoom(){
  if(toldFull||quiet)return;toldFull=true;
  later(()=>warn('room',{title:'Your work is not being saved',text:'This browser is out of space, or is set to block saving. Save your program as a file so you do not lose it.',buttons:[{t:'Save my program',main:true,go:()=>save()}]}));
}
{
  const P=Storage.prototype,put=P.setItem;
  P.setItem=function(k,v){try{return put.call(this,k,v)}catch(e){if(this===ls&&String(k).startsWith('microtwin'))noRoom();throw e}};
  if(!ls)noRoom();else try{ls.setItem('microtwin-test','1')}catch(e){}
}
/* Saved work that cannot be read is kept, not thrown away */
if(ls){
  let hurt=false;
  for(const k of['microtwin2','microtwin-more','microtwin-work','microtwin-course'])try{
    const raw=ls.getItem(k);if(!raw)continue;
    try{JSON.parse(raw)}catch(e){if(ls.getItem('microtwin-old:'+k)!==raw){ls.setItem('microtwin-old:'+k,raw);hurt=true}}
  }catch(e){}
  if(hurt)later(()=>warn('hurt',{title:'Some saved work could not be read',text:'MicroTwin opened without it and kept a copy on this device. Report the problem before you clear your browser, so it can be looked at.',buttons:[reportIt]}));
}
/* Two tabs: a tab that has not been touched since the other one saved must not write over it */
let elsewhere=false,toldTabs=false;
const storeS=store;
store=function(...a){if(elsewhere)return;return storeS(...a)};
addEventListener('storage',e=>{
  if(e.key!=='microtwin2'||!e.newValue||document.hasFocus())return;
  elsewhere=true;
  if(toldTabs)return;toldTabs=true;
  warn('tabs',{title:'MicroTwin is open in another tab',text:'Use one tab at a time. If you continue here, this tab replaces the program saved from the other one.',buttons:[{t:'Open the newer work',main:true,go:()=>{elsewhere=true;app.dirty=false;location.reload()}}]});
});
for(const n of['pointerdown','keydown'])addEventListener(n,()=>{elsewhere=false},true);

/* ===== Files, printing and reports ===== */
document.addEventListener('change',e=>{
  const t=e.target;if(!t||t.id!=='file'||!t.files||!t.files[0])return;
  const f=t.files[0];
  const why=!f.size?'It is empty.':f.size>2e6?'It is too large to be a program. Programs are usually only a few kilobytes.':/\.(png|jpe?g|gif|webp|heic|pdf|docx?|xlsx?|pptx?|zip|rar|exe|apk|mp[34])$/i.test(f.name)?'It is not a program. Choose a file that ends in .asm, .txt or .json.':'';
  if(!why)return;
  e.stopImmediatePropagation();t.value='';
  stop({title:"That file can't be opened",text:`"${f.name}": ${why}`});
},true);
if(!window.microtwin){
  const print0=window.print,failed=()=>warn('print',{title:'The print window did not open',text:'Some browsers and apps block it. Open MicroTwin in Chrome, Edge or Safari, then create the PDF again. Your report details are kept.'});
  window.print=function(){
    if(typeof print0!=='function'){failed();return}
    let seen=false;const yes=()=>{seen=true};
    addEventListener('beforeprint',yes,{once:true});
    try{print0.call(window)}catch(e){failed();return}
    setTimeout(()=>{removeEventListener('beforeprint',yes);if(!seen)failed()},3000);
  };
}
const labReportS=labReport;
labReport=function(...a){
  if(app.stale)load();
  const saved=typeof work!=='undefined'&&work.items&&work.items.length;
  if(!saved&&errsNow().length){refuse({title:'The report would have no results',more:{t:'Open it anyway',go:()=>labReportS(...a)}});return}
  return labReportS(...a);
};
if(ACT.snap){
  const snap=ACT.snap;
  ACT.snap=(...a)=>{
    if(typeof work!=='undefined'&&work.snaps&&work.snaps.length>=30&&!app.stale&&app.asm.at.size){
      stop({title:'You already have 30 snapshots',text:'That is the most MicroTwin keeps. Taking another one deletes the oldest.',buttons:[{t:'Delete the oldest',main:true,go:()=>snap(...a)}],close:'Cancel'});return;
    }
    return snap(...a);
  };
}

/* ===== Compare and lessons ===== */
let agreed='';
for(const k of['crun','cstep'])if(ACT[k]){
  const old=ACT[k];
  ACT[k]=(...a)=>{
    let hurt=[];try{hurt=['z80','i8085'].filter(id=>CM[id]&&CM[id].a&&CM[id].a.errs.length)}catch(e){}
    const key=hurt.map(id=>id+($('#c-'+id)||{}).value).join();
    if(!hurt.length||key===agreed)return old(...a);
    const id=hurt[0],e=CM[id].a.errs[0],box=$('#c-'+id),name=q=>q==='z80'?'Z80':'8085';
    const list=[{t:'Go to line '+(e.i+1),main:true,go:()=>{
      if(!box)return;const L=box.value.split(NL),at=L.slice(0,e.i).reduce((n,l)=>n+l.length+1,0);
      box.focus();box.setSelectionRange(at,at+(L[e.i]||'').length);
    }}];
    if(hurt.length===1)list.unshift({t:`Run the ${name(id==='z80'?'i8085':'z80')} only`,go:()=>{agreed=key;old(...a)}});
    stop({title:hurt.length===2?'Both programs need correcting':`The ${name(id)} program can't run yet`,text:`Line ${e.i+1} of the ${name(id)} program needs correcting.`,code:box?(box.value.split(NL)[e.i]||'').trim():'',why:e.m,buttons:list});
  };
}
let handled=0;
for(const k of['cocheck','chtest'])if(ACT[k]){
  const old=ACT[k];
  ACT[k]=(...a)=>{
    try{return old(...a)}
    catch(e){
      handled=Date.now();setTimeout(()=>{throw e},0);
      stop({title:'The check could not finish',text:'Your program is still in the editor. Try once more, and report it if it happens again.',buttons:[reportIt]});
    }
  };
}

/* ===== A wrong port number in the Lab ===== */
document.addEventListener('change',e=>{
  const k=e.target&&e.target.dataset&&e.target.dataset.set;
  if(!k||!/^devport:/.test(k)||/^\s*[0-9a-f]{1,2}\s*h?\s*$/i.test(e.target.value))return;
  setTimeout(()=>{
    const n=document.querySelector(`[data-set="${k}"]`);if(!n)return;
    const h=document.createElement('small');h.className='fhint';h.setAttribute('role','alert');h.textContent='Ports go from 00 to FF. The old port was kept.';
    n.after(h);setTimeout(()=>h.remove(),7000);
  },0);
},true);

/* ===== Anything nobody expected ===== */
let lastOops=0;
function oops(){
  if(quiet||Date.now()-lastOops<60000||Date.now()-handled<1500)return;
  lastOops=Date.now();
  later(()=>warn('oops',{title:'The last action did not finish',text:'Your program is still here. If this happens again, please report it.',buttons:[reportIt]}));
}
addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message)&&e.filename&&e.filename.split('/').slice(0,3).join('/')===location.href.split('/').slice(0,3).join('/'))oops()});
addEventListener('unhandledrejection',e=>{if(e.reason instanceof TypeError||e.reason instanceof ReferenceError||e.reason instanceof RangeError)if(!/fetch|network|load|import/i.test(e.reason.message||''))oops()});
/* The self-test window never shows internal details */
const tidyText=h=>typeof h==='string'?h.replace(/The self-test stopped:[^<]*/,'The self-test could not finish. Please report it as problem T1.'):h;
const dialogZ=dialog;
dialog=function(h,...a){return dialogZ(tidyText(h),...a)};

/* ===== Updates in the Windows app ===== */
if(window.microtwin){
  const RELEASE='https://github.com/Henrywambua254/microtwin/releases/latest',busy=()=>{const h=$('#dlg h3');return !!h&&h.textContent==='Installing the update'&&$('#dlg').open};
  let t=0;
  new MutationObserver(()=>{
    clearTimeout(t);
    if(busy())t=setTimeout(()=>{if(busy()){$('#dlg').close();stop({title:'The update did not install',text:'You still have the version you had before, and nothing was lost. You can download the new version and install it yourself.',buttons:[{t:'Open the download page',main:true,go:()=>window.open(RELEASE,'_blank','noopener')}]})}},90000);
  }).observe($('#dlg'),{childList:true});
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('#dlg button');
    if(b&&/^Open Microsoft Store/.test(b.textContent.trim()))setTimeout(()=>{if(document.hasFocus())warn('store',{title:'Did Microsoft Store open?',text:'If not, open it from the Start menu and search for MicroTwin.'})},5000);
  },true);
}

/* ===== Timeline =====
   To show real progress, the length of the program must be known. A second, silent CPU runs ahead from the
   same point and counts the steps to the end. If the program waits for input or never ends, no total is made up. */
let est={state:'idle',total:0},dry=0;
function reads(c,pc,op,z){
  if(op===0xDB)return true;
  if(!z)return op===0x20;
  if(op!==0xED)return false;
  const n=c.mem[pc+1&65535];return (n&0xC7)===0x40||[0xA2,0xAA,0xB2,0xBA].includes(n);
}
/* Runs up to n steps. Gives '' if there is more to do. */
function ahead(c,A,z,n){
  while(n-->0){
    if(c.s.halted)return 'known';
    const pc=c.s.PC,op=c.mem[pc];
    if(!A.at.has(pc))return 'known';
    if((op===0xC3&&(c.mem[pc+1&65535]|c.mem[pc+2&65535]<<8)===pc)||(z&&op===0x18&&c.mem[pc+1&65535]===0xFE))return 'known';
    if(reads(c,pc,op,z))return 'input';
    c.step();
  }
  return '';
}
function guess(){
  clearTimeout(dry);const me=est={state:'idle',total:0},A=app.asm;
  if(!A||!A.at||!A.at.size||app.stale)return;
  const z=app.id==='z80',waits=app.devs.some(d=>d.i)||ta.value.split(NL).some(l=>/^\s*(?:[\w?@.]+\s*:)?\s*EI\b/i.test(l));
  let c,left=6000;
  const end=s=>{me.state=s==='known'&&waits?'input':s;me.total=c?c.s.N:0;c=null;if(est===me)drawTl()};
  try{c=new CPU(app.id,CFG());c.power('zero',A.start);c.mem.set(cpu.mem);c.ports.set(cpu.ports);c.s=structuredClone(cpu.s)}catch(e){end('none');return}
  me.state='counting';
  const go=()=>{
    if(est!==me)return;
    const until=performance.now()+6;
    try{
      do{
        const s=ahead(c,A,z,250);c.hist.length=0;
        if(s){end(s);return}
        if(--left<=0){end('none');return}
      }while(performance.now()<until);
    }catch(e){end('none');return}
    dry=setTimeout(go,20);
  };
  go();
}
const loadS=load;
load=function(...a){
  const ok=loadS(...a);
  clearTimeout(dry);est={state:'idle',total:0};
  if(ok&&!quiet&&!phone())dry=setTimeout(guess,30);
  return ok;
};
/* Where the program is: step N, furthest step already run, and the last step if it is known */
function where(){
  const N=cpu.s.N,run=N+((cpu.redo&&cpu.redo.length)||0);
  if(cpu.s.halted&&run===N&&est.state!=='input')return{N,run,T:N};
  return{N,run,T:est.state==='known'?Math.max(est.total,run):0};
}
let since=0,outsAt=-1,toldLoop=false;
function watchLoop(){
  if(!app.run){since=0;toldLoop=false;unwarn('loop');return}
  const o=(cpu.outBase||0)+cpu.outs.length,now=Date.now();
  if(!since||o!==outsAt){since=now;outsAt=o;return}
  if(toldLoop||est.state!=='none'||+$('#speed').value<3||now-since<12000)return;
  toldLoop=true;
  warn('loop',{title:'The program is still running',text:`It has not reached ${app.id==='z80'?'HALT':'HLT'} and may be repeating the same lines. Pause it, then press Step to see where it goes.`,buttons:[{t:'Pause',main:true,go:()=>{if(app.run)ACT.run()}}]});
}
function paint(){
  const tl=$('#tl'),r=$('#tlr'),t=$('#tlt'),bar=$('#pbar');
  if(est.state==='idle'&&!app.stale&&(cpu.s.N>0||app.run))guess();
  const w=app.stale?{N:0,run:0,T:0}:where(),max=w.T||20*4**Math.max(0,Math.ceil(Math.log((w.run+1)/20)/Math.log(4)));
  if(bar)bar.style.setProperty('--p',app.stale?0:w.T?w.N/w.T:0);
  watchLoop();
  if(!tl||!r||!t)return;
  r.min=0;r.max=max;r.value=w.N;
  r.style.setProperty('--a',w.N/max);r.style.setProperty('--b',w.run/max);
  tl.classList.toggle('run',!!app.run);tl.classList.toggle('open',!w.T);
  const text=app.stale?'Not started':w.T?(w.N===w.T?`Finished, ${num(w.T)} step${w.T===1?'':'s'}`:w.N===0?`Ready, ${num(w.T)} step${w.T===1?'':'s'}`:`Step ${num(w.N)} of ${num(w.T)}`)
    :`Step ${num(w.N)}${est.state==='input'?', waits for input':est.state==='none'?', no end found':''}`;
  if(t.textContent!==text)t.textContent=text;
  r.setAttribute('aria-valuetext',text);
}
const drawTlS=drawTl;
drawTl=function(...a){drawTlS(...a);if(!quiet)paint()};
/* Dragging works in real steps. Only steps that have already run can be shown. */
let tooFar=false;
document.addEventListener('input',e=>{
  if(e.target.id!=='tlr'||quiet)return;
  e.stopImmediatePropagation();
  const v=+e.target.value,H=cpu.hist.length,R=cpu.redo?cpu.redo.length:0,first=cpu.s.N-H;
  tooFar=v>cpu.s.N+R;
  moveTo(Math.max(0,Math.min(H+R,v-first)));
},true);
document.addEventListener('change',e=>{
  if(e.target.id!=='tlr'||!tooFar)return;
  tooFar=false;paint();status('That part has not run yet. Press Step or Run to get there.');
},true);
{
  const b=document.querySelector('#tl [data-act="tl:first"]');
  if(b){b.textContent='Back to start';b.title='Go back to the first step'}
}

const optionsS=MENU.Options;
MENU.Options=()=>[...optionsS(),['Warning sounds','',()=>{sounds=!sounds;try{localStorage.setItem(SND,sounds?'on':'off')}catch(e){}if(sounds)sound('warn')},sounds]];

/* ===== Tests ===== */
const selfTestS=selfTest;
selfTest=function(){
  quiet++;
  try{
    const out=selfTestS();
    const len=(src,id)=>{const A=assemble(src,id),c=new CPU(id,CFG());c.power('zero',A.start);for(const l of A.lines)l.bytes.forEach((b,i)=>{c.mem[l.addr+i]=b});return[ahead(c,A,id==='z80',3000),c.s.N]};
    const a=len(['LD A,08H','LD B,05H','ADD A,B','HALT'].join(NL),'z80'),b=len(['MVI C,03H','again: DCR C','JNZ again','HLT'].join(NL),'i8085'),c=len(['go: NOP','JP go'].join(NL),'z80'),d=len(['IN A,(01H)','HALT'].join(NL),'z80');
    out.push(['Timeline: it counts the steps to the end, and never invents an end',a[0]==='known'&&a[1]===4&&b[0]==='known'&&b[1]===8&&c[0]===''&&d[0]==='input']);
    out.push(['Messages: each problem gets the right kind of message',kind('2 lines need correcting.')===''&&kind('Correct the program first.')==='refuse'&&kind('Stopped. There is no instruction at 0004H.')==='end'&&kind('This link is damaged or incomplete.')==='link'&&kind('This file is empty.')==='file'&&kind('Not synced. Try again.')==='sync'&&kind('Type a value first.')==='brief']);
    out.push(['Messages: no internal details are shown',!/x is not/.test(tidyText('<p>The self-test stopped: x is not a function</p>'))&&/T1/.test(tidyText('<p>The self-test stopped: x</p>'))]);
    out.push(['Messages: the popup, the warning and the timeline exist',['#note','#wbar','#etoast','#tl','#tlr'].every(q=>$(q))]);
    return out;
  }finally{quiet--}
};
render();
}
/* END OF SAFETY.JS */
