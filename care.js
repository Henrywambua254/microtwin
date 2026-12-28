/* MicroTwin: care.js
   Shared computers, storage, privacy link, Lab notes and Run warnings.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const PRIVACY='https://henrywambua254.github.io/microtwin/privacy.html';

/* ---------- Signing out on a shared computer ---------- */
const KEEP=new Set(['microtwin-acc','microtwin-update','microtwin-added','microtwin-installed',
  'microtwin-admin','microtwin-day','microtwin-known','microtwin-split','microtwin-test','microtwin-offline',
  'microtwin-usage','microtwin-tried','microtwin-sent-day','microtwin-sent','microtwin-active']);
const isWork=(k,uid)=>k.startsWith('microtwin')&&!KEEP.has(k)
  &&(!k.includes(':')||k.startsWith('microtwin-old:')||!!uid&&k.includes(uid));

const signOut0=ACT.accout;
const signedOut=()=>new Promise(done=>{
  let n=0;
  const t=setInterval(()=>{if(!user||++n>50){clearInterval(t);done(!user)}},100);
});

const clearWork=uid=>{
  pause();
  app.dirty=false;
  /* Stop the open page from saving the old work again */
  const P=Storage.prototype,put=P.setItem;
  P.setItem=function(k,v){if(!String(k).startsWith('microtwin'))put.call(this,k,v)};
  try{
    for(const box of[localStorage,sessionStorage])
      for(const k of Object.keys(box))if(isWork(k,uid))box.removeItem(k);
  }catch(e){
    P.setItem=put;
    status('Your work could not be cleared from this computer.',true);
    return;
  }
  if(!window.microtwin){location.reload();return}
  dialog(`<h2>Your work was cleared</h2>
    <p>Close MicroTwin to finish. Anything you type before closing will not be saved.</p>
    <div class="row"><button class="ab" data-act="outclose">Close MicroTwin</button></div>`);
};

ACT.accout=()=>{
  if(!user)return;
  dialog(`<h2>Sign out</h2>
    <p>Is this a shared computer? Your open program, snapshots, lesson answers and report draft
      stay here unless you clear them.</p>
    <p class="dim">Clearing also removes programs saved on this computer without an account, and your settings.
      It cannot be undone. To keep a copy, cancel and back up your work first.</p>
    <div class="row" style="display:flex;flex-wrap:wrap;gap:8px">
      <button class="ab" data-act="outkeep">Sign out and keep</button>
      <button class="ab" data-act="outclear">Sign out and clear</button>
      <button class="ab" data-act="outcancel">Cancel</button>
    </div>
    <p id="amsg" role="status"></p>`);
};
/* The newest choice wins, so an earlier "clear" can never act later */
let exitChoice=0;
ACT.outkeep=()=>{exitChoice++;return signOut0()};
ACT.outcancel=()=>$('#dlg').close();
ACT.outclose=()=>window.close();
ACT.outclear=async()=>{
  const uid=user&&user.uid;
  if(!uid)return;
  const mine=++exitChoice;
  await signOut0();
  if(await signedOut()&&mine===exitChoice)clearWork(uid);
};

/* ---------- Ask the browser to keep saved work ---------- */
document.addEventListener('input',()=>{
  const s=navigator.storage;
  if(window.microtwin||!s||!s.persist||!s.persisted)return;
  s.persisted().then(yes=>yes||s.persist()).catch(()=>{});
},{once:true,capture:true});

/* ---------- Privacy link in the account window ---------- */
const addLink=()=>{
  const form=$('#dlg #af');
  if(!form||$('#dlg .privacy-link'))return;
  const link=`<a class="privacy-link" href="${PRIVACY}" target="_blank" rel="noopener">Read the privacy page</a>`;
  const note=[...document.querySelectorAll('#dlg p.dim')].find(p=>p.textContent.includes('stored in Firebase'));
  if(note)note.insertAdjacentHTML('beforeend',' '+link);
  else form.insertAdjacentHTML('afterend',`<p class="dim">${link}</p>`);
};
const account0=ACT.account;
ACT.account=(...a)=>{
  const r=account0(...a);
  addLink();
  Promise.resolve(r).then(addLink,()=>{});
  return r;
};

/* ---------- Lab: 32 devices always leave room for a free port ---------- */
const MOST=32,isFull=n=>n>=MOST;
const add0=ACT.devadd;
ACT.devadd=(...a)=>{
  if(isFull(app.devs.length)){
    status('The Lab is full. Remove a device before adding another.',true);
    return;
  }
  return add0(...a);
};

/* ---------- ADC: say when the program reads the result too early ---------- */
const tooSoon=(T,x)=>!!x&&T<x.t+400;
const early={};
const input0=CPU.prototype.input;
CPU.prototype.input=function(p,...a){
  const r=input0.call(this,p,...a);
  if(this===cpu)for(const d of app.devs){
    if(d.t!=='adc'||d.p!==(p&255))continue;
    const x=this.s['ad'+d.p];
    if(tooSoon(this.s.T,x))early[d.p]={cpu:this,asm:app.asm,start:x.t,T:this.s.T};
  }
  return r;
};
const wasEarly=d=>{
  const e=early[d.p],x=cpu.s['ad'+d.p];
  return !!e&&!!x&&e.cpu===cpu&&e.asm===app.asm&&e.start===x.t&&cpu.s.T>=e.T;
};
const adc0=DEV.adc.u;
DEV.adc.u=(d,e)=>{
  adc0(d,e);
  const line=e.querySelector('.pt');
  if(line&&wasEarly(d))line.textContent+=' The program read this port too early and got the old value.'
    +' Wait until the next port reads 01H.';
};

/* ---------- Run: tips never stop the program, serious warnings say they paused ---------- */
const isCarry=t=>/before the program set it/.test(String(t||''));
const isSoft=t=>isCarry(t)||/SP was never set/.test(String(t||''));
const withLine=(t,n)=>!n?t:t.startsWith('This ')?`Line ${n} ${t.slice(5)}`:`Line ${n}: ${t}`;
const pausedAt=(t,n)=>`Paused${n?' at line '+n:''}. ${t} Press Run to continue.`;
const lineOf=pc=>{const i=app.asm.at.get(pc);return i===undefined?0:i+1};
/* Everything starts at 0 unless the student chose other start values */
const strict=()=>app.power!=='zero';
const tipFor=(t,n,id)=>{
  const at=n?'line '+n:'the program',z=id==='z80';
  return isCarry(t)
    ?`Tip: ${at} uses the carry. It starts at 0 here, but a real chip may differ. Clear it first with ${z?'OR A':'ORA A'}.`
    :`Tip: ${at} uses the stack before SP is set. Set it first, for example with ${z?'LD':'LXI'} SP,2100H.`;
};
let noted=null,stepTip='',lastPc=-1;
const remember=(text,red)=>{
  if(!noted||noted.asm!==app.asm||cpu.s.T<noted.T)noted={asm:app.asm,T:cpu.s.T,list:[],red};
  if(!noted.list.includes(text))noted.list.push(text);
};
/* A phone hides ordinary messages quickly, so a tip is shown twice as long */
const calm=t=>{
  status(t);
  if(document.body.classList.contains('ph'))
    setTimeout(()=>{if($('#stmsg').textContent===t)status(t)},2800);
};

const one0=one;
one=function(...a){
  const R=one0(...a);
  if(R)lastPc=R.pc;
  if(!R||!isSoft(app.warn))return R;
  const n=lineOf(R.pc);
  if(!strict()){
    const text=tipFor(app.warn,n,app.id);
    app.warn='';
    if(app.run)remember(text,false);else stepTip=text;
  }else if(app.run){
    const text=withLine(app.warn,n);
    app.warn='';
    remember(text,true);
    status(text,true);
  }
  return R;
};

const report0=report;
report=function(...a){
  if(app.warn&&app.run&&!cpu.s.halted){
    const text=pausedAt(app.warn,lineOf(lastPc));
    app.warn='';
    status(text,true);
    return;
  }
  const tip=stepTip,n=noted;
  stepTip='';
  if(tip&&!app.warn){calm(tip);return}
  if(n&&!app.warn&&cpu.s.halted){
    noted=null;
    if(n.asm===app.asm&&cpu.s.T>=n.T){
      const text='Finished. '+n.list.join(' ');
      if(n.red)status(text,true);else calm(text);
      return;
    }
  }
  return report0(...a);
};

/* ---------- Self-test ---------- */
/* Names of the examples that raise any warning on this CPU */
const noisy=id=>{
  const step0=CPU.prototype.step,found=[];
  let bad=false;
  CPU.prototype.step=function(...a){
    const R=step0.apply(this,a);
    if((R&&R.note)||(!this.s.spSet&&this.s.SP!==0))bad=true;
    return R;
  };
  try{
    for(const e of EX){
      if(!e[id])continue;
      const p=assemble(e[id],id);
      bad=p.errs.length>0;
      if(!bad)runProgram(p,[],5000,e.ppi);
      if(bad)found.push(e.n);
    }
  }finally{CPU.prototype.step=step0}
  return found;
};

const selfTest0=selfTest;
selfTest=function(){
  const r=selfTest0();
  r.push(['Sign-out: only MicroTwin work is cleared',
    isWork('microtwin2')&&isWork('microtwin-more')&&isWork('microtwin-report')
    &&isWork('microtwin-old:microtwin2')&&isWork('microtwin-more:me','me')
    &&!isWork('microtwin-more:other','me')&&!isWork('microtwin-update')&&!isWork('firebase:x')]);
  r.push(['Lab: stops at 32 devices',isFull(32)&&!isFull(31)]);
  r.push(['ADC: an early read is noticed',
    tooSoon(399,{t:0})&&!tooSoon(400,{t:0})&&!tooSoon(5,undefined)]);
  r.push(['Run: tips continue and serious warnings say they paused',
    !isSoft('The program wrote over its own bytes at 0000.')&&!isSoft('')
    &&tipFor('SP was never set.',2,'z80').includes('LD SP,2100H')
    &&tipFor('SP was never set.',2,'i8085').includes('LXI SP,2100H')
    &&pausedAt('Reason.',2)==='Paused at line 2. Reason. Press Run to continue.']);
  for(const id of['z80','i8085']){
    const name=id==='z80'?'Z80':'8085';
    /* 88H adds B and the carry on both CPUs, so this makes the real warning */
    const c=new CPU(id,CFG());
    c.power('zero',0);
    c.mem[0]=0x88;
    const R=c.step();
    r.push([`${name}: the real carry warning becomes a tip`,
      !!R&&isCarry(R.note)&&tipFor(R.note,4,id).startsWith('Tip: line 4 uses the carry.')]);
    const list=noisy(id);
    r.push([`${name}: every example runs without a warning${list.length?' ('+list.join(', ')+')':''}`,!list.length]);
  }
  return r;
};
}
/* ---------- PUSH and then RET, used on purpose as a jump ---------- */
{
const isPush=b=>b.length===1?(b[0]&0xCF)===0xC5
  :b.length===2&&(b[0]===0xDD||b[0]===0xFD)&&b[1]===0xE5;
/* On purpose: the PUSH came just before, and the address is an instruction in this program */
const isJump=(before,pc,known)=>!!before&&before.next===pc&&!!known;
const oneJ=one;
let before=null,told=null;
one=function(...a){
  const R=oneJ(...a);
  if(!R)return R;
  if(/^The return went to/.test(String(app.warn||''))&&isJump(before,R.pc,app.asm.at.has(cpu.s.PC))){
    app.warn='';
    if(told!==app.asm){
      told=app.asm;
      status(`Tip: line ${app.asm.at.get(R.pc)+1} uses RET as a jump. It goes to the address that was just pushed.`);
    }
  }
  before=isPush(R.bytes)?{next:(R.pc+R.bytes.length)&65535}:null;
  return R;
};
const selfTestJ=selfTest;
selfTest=function(){
  const r=selfTestJ();
  r.push(['Stack: PUSH then RET is a jump, but a forgotten POP still pauses',
    isPush([0xC5])&&isPush([0xF5])&&isPush([0xFD,0xE5])&&!isPush([0xC9])&&!isPush([0xC1])
    &&isJump({next:5},5,true)&&!isJump({next:5},5,false)&&!isJump({next:4},5,true)&&!isJump(null,5,true)]);
  return r;
};
}
/* END OF CARE.JS */
