'use strict';
/* MicroTwin assist: remembers the Lab's settings, explains a slow Lab, and writes instructions in capitals. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const NL=String.fromCharCode(10),phone=()=>document.body.classList.contains('ph');
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const css=document.createElement('style');
css.textContent=`
#slowlab{flex:none;position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:12px;padding:8px 12px;background:var(--peach);color:var(--ink);border:1px solid var(--edge);border-left:4px solid #c77700;border-radius:4px}
#slowlab p{flex:1;min-width:0;margin:0;line-height:1.45}
#slowlab button{flex:none;font-weight:600}
body.ph #slowlab{border-radius:8px}
`;
document.head.append(css);

/* ===== 1. The Lab comes back as it was: speed, clock, 8255, ROM, timer and every device ===== */
const LAB='microtwin-lab',FAST=3,speed=$('#speed'),clock=$('#clock');
const keep=()=>put(LAB,JSON.stringify({speed:speed.value,clock:clock.value,cfg:app.cfg}));
/* Only values of the right kind are used */
function clean(o){
  const d=CFG(),cfg={},s=(o&&o.cfg)||{};
  for(const k in d)cfg[k]=typeof s[k]===typeof d[k]&&(typeof s[k]!=='number'||Number.isFinite(s[k]))?s[k]:d[k];
  return{speed:o&&SPEED[o.speed]?String(o.speed):'',clock:o&&+o.clock>0?String(o.clock):'',cfg};
}
const goodDevice=d=>!!d&&has(DEV,d.t)&&Number.isInteger(d.p)&&d.p>=0&&d.p<256;
const example=()=>EX.find(q=>q[app.id]===ta.value),needs=e=>(e&&window.GUIDES&&window.GUIDES.INFO[e.n])||null;
{
  let last=null;try{last=JSON.parse(get(LAB))}catch(e){}
  const before=JSON.stringify([app.cfg,app.devs]),e=example(),x=needs(e);
  if(last&&typeof last==='object'){
    const c=clean(last);
    Object.assign(app.cfg,c.cfg);
    if(c.speed)speed.value=c.speed;
    if(c.clock)clock.value=c.clock;
    if(e&&e.ppi)app.cfg.ppi=true;
  }else if(e)app.cfg.ppi=!!e.ppi;
  /* An example with a long delay looks stuck at a slow speed */
  if(x&&x.speed>+speed.value)speed.value=String(x.speed);
  /* The first script drops devices that later files add, so read the saved list again now that all are known */
  const all=Array.isArray(saved.devs)?saved.devs.filter(goodDevice):[];
  if(all.length>app.devs.length)app.devs=all.map(d=>({...d}));
  /* Repair an example whose devices were lost by an earlier version */
  if(x&&x.devs&&x.devs.some(d=>['dac','adc','mux','timer'].includes(d.t)&&!app.devs.some(q=>q.t===d.t&&q.p===d.p)))app.devs=x.devs.map(d=>({...d}));
  if(JSON.stringify([app.cfg,app.devs])!==before){store();load()}
  if(app.ws==='lab'){buildLab();drawLab()}
  render();
}
const loadA=load;
load=function(...a){const r=loadA(...a);keep();return r};
speed.addEventListener('change',keep);
clock.addEventListener('change',keep);
document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});
addEventListener('pagehide',keep);
keep();

/* ===== 2. Say so when the Lab only looks stuck =====
   A delay loop can take a minute at a slow speed. After 3 seconds with no output, offer the Fast speed. */
let outs=-1,chip=null,since=0;
function slowLab(){
  const box=$('#slowlab');
  if(app.ws!=='lab'||!app.run||+speed.value>=FAST||!app.devs.length||cpu.s.halted){
    outs=-1;if(box)box.remove();return;
  }
  const n=(cpu.outBase||0)+cpu.outs.length,now=Date.now();
  if(n!==outs||chip!==cpu){outs=n;chip=cpu;since=now;return}
  if(box||now-since<3000)return;
  const name=speed.options[speed.selectedIndex].textContent;
  $('#ws-lab').insertAdjacentHTML('afterbegin',`<div id="slowlab" role="status"><p><b>The program is running, but slowly.</b> At ${esc(name)} speed, a delay can take a minute, so the devices may look stuck.</p><button type="button" data-act="labfast">Run at Fast</button></div>`);
}
ACT.labfast=()=>{
  speed.value=String(FAST);keep();outs=-1;
  const box=$('#slowlab');if(box)box.remove();
  status('Speed set to Fast.');
};
const renderA=render;
render=function(...a){renderA(...a);slowLab()};

/* ===== 3. Instructions, registers and numbers in capitals =====
   Never changed: labels, comments, text in quotes, and any word that is not known for the chosen CPU.
   The length of the text never changes, so the cursor stays where it is. */
const set=s=>new Set(s.split(' '));
const WORDS={
  z80:set('ADC ADD AND BIT CALL CCF CP CPD CPDR CPI CPIR CPL DAA DEC DI DJNZ EI EX EXX HALT IM IN INC IND INDR INI INIR JP JR LD LDD LDDR LDI LDIR NEG NOP OR OTDR OTIR OUT OUTD OUTI POP PUSH RES RET RETI RETN RL RLA RLC RLCA RLD RR RRA RRC RRCA RRD RST SBC SCF SET SLA SLL SRA SRL SUB XOR'),
  i8085:set('ACI ADC ADD ADI ANA ANI CALL CC CM CMA CMC CMP CNC CNZ CP CPE CPI CPO CZ DAA DAD DCR DCX DI EI HLT IN INR INX JC JM JMP JNC JNZ JP JPE JPO JZ LDA LDAX LHLD LXI MOV MVI NOP ORA ORI OUT PCHL POP PUSH RAL RAR RC RET RIM RLC RM RNC RNZ RP RPE RPO RRC RST RZ SBB SBI SHLD SIM SPHL STA STAX STC SUB SUI XCHG XRA XRI XTHL')
};
/* Registers and conditions. None of these can be a label, so they are safe to change. */
const NAMES={
  z80:set('A B C D E H L I R F AF BC DE HL SP IX IY IXH IXL IYH IYL NZ Z NC PO PE P M'),
  i8085:set('A B C D E H L M SP PSW')
};
const DEFINE=set('EQU DB DEFB DW DEFW DS DEFS'),DIRECT=set('EQU DB DEFB DW DEFW DS DEFS ORG END');

/* One line. at = the cursor's place in it: the word there is still being typed, so it is left alone. */
function capitals(s,id,at=-1){
  let out='',i=0,stage='start';
  const fix=w=>at>=i&&at<=i+w.length?w:w.toUpperCase();
  while(i<s.length){
    const ch=s[i];
    if(ch===';')break;
    if(ch==='"'||(ch==="'"&&!/[A-Za-z]/.test(s[i-1]||''))){
      const j=s.indexOf(ch,i+1);if(j<0)break;
      out+=s.slice(i,j+1);i=j+1;continue;
    }
    if(/[A-Za-z_?@.]/.test(ch)){
      const w=/^[\w?@.]+/.exec(s.slice(i))[0],rest=s.slice(i+w.length),U=w.toUpperCase();
      if(stage==='start'){
        const colon=/^\s*:/.exec(rest),next=/^\s+([A-Za-z]+)(?![\w?@.])/.exec(rest);
        if(colon){out+=w+colon[0];i+=w.length+colon[0].length;continue}
        if(next&&DEFINE.has(next[1].toUpperCase())){out+=w;i+=w.length;continue}
        if(WORDS[id].has(U)){out+=fix(w);stage='instruction'}
        else if(DIRECT.has(U)){out+=fix(w);stage='directive'}
        else break;
      }else out+=stage==='instruction'&&NAMES[id].has(U)?fix(w):w;
      i+=w.length;continue;
    }
    if(/\d/.test(ch)){
      const w=/^\w+/.exec(s.slice(i))[0];
      out+=/^(\d[\da-f]*h|[01]+b|\d+d)$/i.test(w)?fix(w):w;
      i+=w.length;continue;
    }
    out+=ch;i++;
  }
  return out+s.slice(i);
}

const ON='microtwin-capitals';
let auto=get(ON)!=='off',busy=false,own=false,composing=false,job=0,edited=null,line=-1;
const cpuFor=t=>!t||t.tagName!=='TEXTAREA'?null:t===ta||t.id==='cosrc'?app.id:t.id==='c-z80'?'z80':t.id==='c-i8085'?'i8085':null;
const lineAt=(t,p)=>t.value.slice(0,p).split(NL).length-1;
/* While a word is being replaced, other parts of the app must not think the program was edited. */
document.addEventListener('input',e=>{if(busy)e.stopImmediatePropagation()},true);

function replace(t,a,b,text){
  const want=t.value.slice(0,a)+text+t.value.slice(b),s=t.selectionStart,e=t.selectionEnd,top=t.scrollTop,left=t.scrollLeft,here=document.activeElement===t;
  busy=true;
  try{
    /* On a computer this keeps Ctrl+Z working */
    if(here&&!phone()){t.setSelectionRange(a,b);document.execCommand('insertText',false,text)}
    if(t.value!==want){
      if(t.value.length===want.length)t.setRangeText(want.slice(a,b),a,b,'preserve');
      if(t.value!==want)t.value=want;
    }
  }catch(x){t.value=want}
  busy=false;
  if(here)t.setSelectionRange(s,e);
  t.scrollTop=top;t.scrollLeft=left;
}
function apply(t,from,to,cursor){
  const id=cpuFor(t);if(!id||!t.isConnected)return 0;
  const L=t.value.split(NL),changed=[];let p=0,a=-1,b=-1;
  for(let n=0;n<L.length;n++){
    const s=L[n],start=p;p+=s.length+1;
    if(n<from||n>to)continue;
    const at=cursor>=start&&cursor<=start+s.length?cursor-start:-1,x=capitals(s,id,at);
    if(x===s||x.length!==s.length)continue;
    L[n]=x;changed.push(n);
    if(a<0)a=start;b=start+s.length;
  }
  if(!changed.length)return 0;
  replace(t,a,b,L.join(NL).slice(a,b));
  if(t===ta){
    /* The machine code is the same, so a program that is part-way through keeps its place. */
    const A=app.asm;
    if(!app.stale&&A)for(const n of changed){
      if(Array.isArray(A.raw)&&n<A.raw.length)A.raw[n]=L[n];
      if(A.lines&&A.lines[n]&&A.lines[n].text)A.lines[n].text=capitals(A.lines[n].text,id);
    }
    store();
  }else{own=true;t.dispatchEvent(new Event('input',{bubbles:true}));own=false}
  return changed.length;
}
function plan(t,all){
  clearTimeout(job);
  job=setTimeout(()=>{
    if(!auto||composing||document.activeElement!==t)return;
    const p=t.selectionStart;if(p!==t.selectionEnd)return;
    const n=lineAt(t,p);
    apply(t,all?0:Math.max(0,n-1),all?Infinity:n,p);
  },0);
}
document.addEventListener('input',e=>{
  const t=e.target;if(own||busy||!auto||!cpuFor(t))return;
  const kind=e.inputType||'';if(/^history/.test(kind))return;
  edited=t;line=lineAt(t,t.selectionStart);
  plan(t,/Paste|Drop/.test(kind));
});
document.addEventListener('compositionstart',()=>{composing=true});
document.addEventListener('compositionend',e=>{composing=false;if(auto&&cpuFor(e.target))plan(e.target,false)});
/* Moving to another line finishes the line that was being typed */
document.addEventListener('selectionchange',()=>{
  const t=document.activeElement;
  if(!auto||composing||busy||!edited||t!==edited||t.selectionStart!==t.selectionEnd)return;
  const n=lineAt(t,t.selectionStart);if(n===line)return;
  const was=line;line=n;apply(t,was,was,-1);
});
/* Leaving the editor finishes the whole program */
document.addEventListener('focusout',e=>{
  const t=e.target;if(t!==edited)return;
  composing=false;edited=null;clearTimeout(job);
  if(auto)apply(t,0,Infinity,-1);
});

const optionsA=MENU.Options;
MENU.Options=()=>[...optionsA(),['Capitalise instructions as I type','',()=>{auto=!auto;put(ON,auto?'on':'off')},auto]];
const fileA=MENU.File;
MENU.File=()=>[...fileA(),['Capitalise this program','',()=>{status(apply(ta,0,Infinity,-1)?'Instructions and registers are now in capitals.':'The capitals are already right.')}]];

/* ===== Tests ===== */
const selfTestA=selfTest;
selfTest=function(){
  const out=selfTestA();
  const T=[
    ['z80','Ld a, b','LD A, B'],
    ['z80','  ld a,05h ; put a in b','  LD A,05H ; put a in b'],
    ['z80','loop: djnz loop','loop: DJNZ loop'],
    ['z80','add: ld a,(ix+5)','add: LD A,(IX+5)'],
    ['z80','jp nz,delay','JP NZ,delay'],
    ['z80',"ex af,af' ; swap a","EX AF,AF' ; swap a"],
    ['z80',"ld a,'a'","LD A,'a'"],
    ['z80','msg db "add a",0ah','msg DB "add a",0AH'],
    ['z80','count equ 1010b','count EQU 1010B'],
    ['z80','; ld a,b','; ld a,b'],
    ['z80','halt','HALT'],
    ['i8085','mvi a,0ffh','MVI A,0FFH'],
    ['i8085','lxi h,table','LXI H,table'],
    ['i8085','push psw','PUSH PSW'],
    ['i8085','ld a,b','ld a,b']
  ];
  out.push(['Capitals: instructions change, labels and comments do not',T.every(([id,a,b])=>capitals(a,id)===b)]);
  out.push(['Capitals: the word being typed is left alone',capitals('ld a','z80',4)==='LD a'&&capitals('ad','z80',2)==='ad']);
  const c=clean({speed:3,clock:4,cfg:{ppi:true,rom:'x'}}),d=clean(null);
  out.push(['Lab: speed and chip settings are kept safely',c.speed==='3'&&c.cfg.ppi===true&&c.cfg.rom===CFG().rom&&d.speed===''&&d.cfg.ppi===false]);
  out.push(['Lab: the devices of every example can be brought back',EX.every(e=>{const x=needs(e);return !x||!x.devs||x.devs.every(goodDevice)})]);
  return out;
};
}
/* END OF ASSIST.JS */
