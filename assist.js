'use strict';
/* MicroTwin assist: remembers the Lab's settings, explains a slow Lab, lines up programs as you type,
   and writes instructions in capitals. Copyright (c) 2026 Henry Wambua. MIT licence. */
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
    if(x&&x.devs)for(const d of x.devs)
    if(['dac','adc','mux','timer'].includes(d.t)&&!app.devs.some(q=>q.t===d.t&&q.p===d.p))app.devs.push({...d});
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

/* ===== 3. What the words in a line are ===== */
const set=s=>new Set(s.split(' ')),up=s=>s.toUpperCase();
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
const known=w=>WORDS.z80.has(w)||WORDS.i8085.has(w)||DIRECT.has(w);

/* ===== 4. Lining up: labels at the left edge, instructions 8 spaces in =====
   Only the spaces before and after a label change. Comments, text in quotes and unknown words stay as they are. */
const PAD=' '.repeat(8);
/* Splits a line into its code and its comment */
function cut(s){
  for(let i=0;i<s.length;i++){
    if(s[i]===';')return[s.slice(0,i),s.slice(i)];
    if(s[i]==='"'){const j=s.indexOf('"',i+1);if(j>0)i=j}
    else if(s[i]==="'"&&s[i+2]==="'")i+=2;
  }
  return[s,''];
}
/* The label of a line, with or without a colon, and what follows it */
function parts(code,id){
  let m=/^\s*([A-Za-z_?@.][\w?@.]*)\s*:/.exec(code);
  if(m)return{label:m[1]+':',rest:code.slice(m[0].length)};
  m=/^(\s*)([A-Za-z_?@.][\w?@.]*)\s+([A-Za-z]+)(?![\w?@.])/.exec(code);
  if(m){
    const a=up(m[2]),b=up(m[3]);
    if((WORDS[id].has(b)||DIRECT.has(b))&&(a==='END'||!known(a)))return{label:m[2],rest:code.slice(m[1].length+m[2].length)};
  }
  return{label:'',rest:code};
}
const head=l=>l.length<8?l.padEnd(8):l+' ';
function tidy(s,id){
  const[code,note]=cut(s);if(!code.trim())return s;
  const p=parts(code,id),rest=p.rest.trim();let c;
  if(p.label)c=rest?head(p.label)+rest:p.label;
  else{
    const w=/^[A-Za-z]+(?![\w?@.])/.exec(rest);
    if(!w||!known(up(w[0])))return s;
    c=PAD+rest;
  }
  if(!note)return c;
  /* A comment keeps its own column when there is room */
  return c+(/\s$/.test(code)?' '.repeat(Math.max(1,code.length-c.length)):'')+note;
}
/* Enter was pressed between before and after. Gives the new text, and the cursor's place in it. */
function split(before,after,id,form,caps){
  if(!before.trim())return after.trim()?{text:NL+before+after,caret:1+before.length}:{text:NL+PAD,caret:9};
  let top=tidy(before.trimEnd(),id);if(caps)top=capitals(top,id);
  const rest=after.trimStart();
  let next=PAD+rest,at=8;
  if(rest&&cut(before)[1])next=PAD+(rest[0]===';'?'':'; ')+rest;
  else if(rest&&parts(cut(rest)[0],id).label){next=tidy(rest,id);at=0}
  return{text:top+NL+next,caret:top.length+1+at};
}
/* A label has just been finished with a colon */
function jump(before,after){
  const m=/^\s*([A-Za-z_?@.][\w?@.]*)\s*:\s*$/.exec(before);if(!m)return null;
  const h=head(m[1]+':');
  return{text:h+after.trimStart(),caret:h.length};
}

/* ===== 5. Capitals =====
   Never changed: labels, comments, text in quotes, and any word that is not known for the chosen CPU.
   at = the cursor's place in the line: the word there is still being typed, so it is left alone. */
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

/* ===== 6. Changing the text in an editor ===== */
const ON='microtwin-capitals',FORM='microtwin-lineup';
let auto=get(ON)!=='off',form=get(FORM)!=='off';
let busy=false,own=false,composing=false,down=false,free=false;
let job=0,edited=null,line=-1,want='',from=0,was=null,landed=null;
/* The program editors: Code, the lesson editor, and both sides of Compare. BASIC and the report boxes are left out. */
const cpuFor=t=>!t||t.tagName!=='TEXTAREA'?null:t===ta||t.id==='cosrc'?app.id:t.id==='c-z80'?'z80':t.id==='c-i8085'?'i8085':null;
const lineAt=(t,p)=>t.value.slice(0,p).split(NL).length-1;
/* The line the cursor is in, before and after the cursor */
function around(t){
  const v=t.value,s=t.selectionStart,e=t.selectionEnd,ls=s?v.lastIndexOf(NL,s-1)+1:0,k=v.indexOf(NL,e),le=k<0?v.length:k;
  return{v,s,e,ls,le,before:v.slice(ls,s),after:v.slice(e,le)};
}
/* While a finished line is being changed, other parts of the app must not think the program was edited. */
document.addEventListener('input',e=>{if(busy)e.stopImmediatePropagation()},true);

/* A quiet change: the machine code stays the same */
function replace(t,a,b,text,s=t.selectionStart,e=t.selectionEnd){
  const v=t.value,to=v.slice(0,a)+text+v.slice(b),top=t.scrollTop,left=t.scrollLeft,here=document.activeElement===t;
  busy=true;
  try{
    /* On a computer this keeps Ctrl+Z working */
    if(here&&!phone()){t.setSelectionRange(a,b);document.execCommand('insertText',false,text)}
    if(t.value!==to){
      if(t.value===v)t.setRangeText(text,a,b,'preserve');
      if(t.value!==to)t.value=to;
    }
  }catch(x){t.value=to}
  busy=false;
  if(here)t.setSelectionRange(s,e);
  t.scrollTop=top;t.scrollLeft=left;
}
function settle(t,changed,L,id,caps){
  if(t!==ta){own=true;t.dispatchEvent(new Event('input',{bubbles:true}));own=false;return}
  /* A program that is part-way through keeps its place */
  const A=app.asm;
  if(!app.stale&&A)for(const n of changed){
    if(Array.isArray(A.raw)&&n<A.raw.length)A.raw[n]=L[n];
    if(caps&&A.lines&&A.lines[n]&&A.lines[n].text)A.lines[n].text=capitals(A.lines[n].text,id);
  }
  store();
}
/* Capitals in some lines */
function apply(t,first,last,cursor){
  const id=cpuFor(t);if(!id||!t.isConnected)return 0;
  const L=t.value.split(NL),changed=[];let p=0,a=-1,b=-1;
  for(let n=0;n<L.length;n++){
    const s=L[n],start=p;p+=s.length+1;
    if(n<first||n>last)continue;
    const at=cursor>=start&&cursor<=start+s.length?cursor-start:-1,x=capitals(s,id,at);
    if(x===s||x.length!==s.length)continue;
    L[n]=x;changed.push(n);
    if(a<0)a=start;b=start+s.length;
  }
  if(!changed.length)return 0;
  replace(t,a,b,L.join(NL).slice(a,b));
  settle(t,changed,L,id,true);
  return changed.length;
}
/* Lines up some lines. The cursor stays with the text it was in. */
function lineup(t,first,last){
  const id=cpuFor(t);if(!id||!t.isConnected)return 0;
  const L=t.value.split(NL),changed=[],s0=t.selectionStart,e0=t.selectionEnd;
  let p=0,a=-1,b=-1,s=s0,e=e0;
  for(let n=0;n<L.length;n++){
    const old=L[n],start=p,end=p+old.length;p=end+1;
    if(n<first||n>last)continue;
    const x=tidy(old,id);if(x===old)continue;
    const d=x.length-old.length,move=q=>q>end?d:q>=start?Math.max(d,start-q):0;
    s+=move(s0);e+=move(e0);
    L[n]=x;changed.push(n);
    if(a<0)a=start;b=end;
  }
  if(!changed.length)return 0;
  replace(t,a,b,L.slice(changed[0],changed[changed.length-1]+1).join(NL),s,e);
  settle(t,changed,L,id,false);
  return changed.length;
}
/* A change that is part of typing, so the rest of the app hears about it */
function write(t,a,b,text,caret){
  const v=t.value,to=v.slice(0,a)+text+v.slice(b);
  landed=null;
  if(to!==v){
    own=true;
    try{
      if(!phone()){t.setSelectionRange(a,b);document.execCommand(text?'insertText':'delete',false,text)}
      if(t.value!==to){
        if(t.value===v)t.setRangeText(text,a,b,'end');else t.value=to;
        t.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }catch(x){t.value=to;t.dispatchEvent(new Event('input',{bubbles:true}))}
    own=false;
  }
  t.setSelectionRange(caret,caret);
  edited=t;line=lineAt(t,caret);
}

/* ===== 7. While typing ===== */
function enter(t){
  const q=around(t),r=split(q.before,q.after,cpuFor(t),form,auto);
  clearTimeout(job);want='';
  write(t,q.ls,q.le,r.text,q.ls+r.caret);
  t.scrollLeft=0;
}
function tab(t){
  const q=around(t);
  clearTimeout(job);want='';
  /* Several lines selected: line them all up */
  if(q.v.slice(q.s,q.e).includes(NL)){lineup(t,lineAt(t,q.s),lineAt(t,q.e));return}
  if(!q.before.trim()){write(t,q.ls,q.le,PAD+q.after.trimStart(),q.ls+8);return}
  const j=jump(q.before,q.after);
  if(j){write(t,q.ls,q.le,j.text,q.ls+j.caret);return}
  const n=8-q.before.length%8;
  write(t,q.s,q.e,' '.repeat(n),q.s+n);
}
document.addEventListener('keydown',e=>{
  const t=e.target;
  if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||!cpuFor(t)||t.readOnly)return;
  if(e.key==='Escape'){free=true;return}
  if(e.key==='Tab'){
    /* Shift+Tab, or Esc and then Tab, still leaves the editor for people who use only the keyboard */
    if(e.shiftKey||free){free=false;return}
    e.preventDefault();tab(t);return;
  }
  free=false;
  if(!form||phone())return;
  if(e.key==='Enter'){e.preventDefault();enter(t)}
  else if(e.key==='Backspace'&&!e.shiftKey){
    const q=around(t);
    if(q.s===q.e&&/^ +$/.test(q.before)){e.preventDefault();clearTimeout(job);want='';write(t,q.ls,q.s,'',q.ls)}
  }
});
/* Phone keyboards do not report keys reliably, so there the change is read from the text itself */
document.addEventListener('beforeinput',e=>{
  const t=e.target;if(own||busy||!cpuFor(t))return;
  const q=around(t);was={t,before:q.before,one:q.s===q.e,line:lineAt(t,q.s)};
});
document.addEventListener('input',e=>{
  const t=e.target;if(own||busy||!cpuFor(t))return;
  const kind=e.inputType||'',paste=/Paste|Drop/.test(kind);
  /* Undo and redo are never corrected again */
  if(/^history/.test(kind)){clearTimeout(job);want='';landed=null;edited=null;return}
  if(!auto&&!form)return;
  want='';
  if(form&&kind){
    const q=around(t),c=q.v[q.s-1],mine=was&&was.t===t?was:null,data=e.data||'';
    if(paste||(data.length>1&&data.includes(NL))){
      if(mine&&lineAt(t,q.s)>mine.line){want='paste';from=mine.line}
    }else if(/^insert/.test(kind)&&q.s===q.e){
      if(c===NL)want='enter';
      else if(c===':')want='colon';
      else if(data===PAD)want='tab';
      else if(data===' '&&landed&&landed.t===t&&q.s===landed.pos+1)want='space';
    }else if(kind==='deleteContentBackward'&&mine&&mine.one&&/^ +$/.test(mine.before)&&q.before===mine.before.slice(1))want='back';
  }
  landed=null;
  edited=t;line=lineAt(t,t.selectionStart);
  plan(t,paste);
});
function act(t){
  const w=want;want='';if(!w||!form)return;
  const id=cpuFor(t),q=around(t);if(!id||q.s!==q.e)return;
  if(w==='enter'){
    if(q.v[q.s-1]!==NL)return;
    const end=q.s-1,ps=end?q.v.lastIndexOf(NL,end-1)+1:0,r=split(q.v.slice(ps,end),q.after,id,form,auto);
    write(t,ps,q.le,r.text,ps+r.caret);t.scrollLeft=0;
  }else if(w==='colon'){
    const j=/:$/.test(q.before)&&jump(q.before,q.after);
    if(j){write(t,q.ls,q.le,j.text,q.ls+j.caret);landed={t,pos:q.ls+j.caret}}
  }else if(w==='tab'){
    const j=q.before.trim()?jump(q.before,q.after):{text:PAD+q.after.trimStart(),caret:8};
    if(j)write(t,q.ls,q.le,j.text,q.ls+j.caret);
  }else if(w==='space'){
    /* A space typed out of habit after the colon is not needed */
    if(q.v[q.s-1]===' ')write(t,q.s-1,q.s,'',q.s-1);
  }else if(w==='back'){
    if(/^ +$/.test(q.before))write(t,q.ls,q.s,'',q.ls);
  }else if(w==='paste')lineup(t,from,lineAt(t,q.s));
}
function plan(t,all){
  clearTimeout(job);
  job=setTimeout(()=>{
    if(composing||document.activeElement!==t)return;
    act(t);
    if(!auto)return;
    const p=t.selectionStart;if(p!==t.selectionEnd)return;
    const n=lineAt(t,p);
    apply(t,all?0:Math.max(0,n-1),all?Infinity:n,p);
  },0);
}
document.addEventListener('compositionstart',()=>{composing=true});
document.addEventListener('compositionend',e=>{composing=false;if((auto||form)&&cpuFor(e.target))plan(e.target,false)});
/* Moving to another line finishes the line that was being typed */
function finish(t,n){if(form)lineup(t,n,n);if(auto)apply(t,n,n,-1)}
function moved(){
  const t=document.activeElement;
  if((!auto&&!form)||composing||busy||own||down||!edited||t!==edited||t.selectionStart!==t.selectionEnd)return;
  const n=lineAt(t,t.selectionStart);if(n===line)return;
  const old=line;line=n;finish(t,old);
}
document.addEventListener('selectionchange',moved);
/* Nothing moves while text is being selected with the mouse or a finger */
document.addEventListener('pointerdown',()=>{down=true},true);
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{down=false;setTimeout(moved,0)},true);
/* Leaving the editor finishes the line, and the capitals of the whole program */
document.addEventListener('focusout',e=>{
  const t=e.target;if(t!==edited)return;
  const n=line;
  composing=false;edited=null;want='';landed=null;clearTimeout(job);
  if(form)lineup(t,n,n);
  if(auto)apply(t,0,Infinity,-1);
});

const optionsA=MENU.Options;
MENU.Options=()=>[...optionsA(),
  ['Line up code as I type','',()=>{form=!form;put(FORM,form?'on':'off')},form],
  ['Capitalise instructions as I type','',()=>{auto=!auto;put(ON,auto?'on':'off')},auto]];
const fileA=MENU.File;
MENU.File=()=>[...fileA(),
  ['Tidy this program','',()=>{status(lineup(ta,0,Infinity)?'Labels and instructions are now lined up.':'The program is already lined up.')}],
  ['Capitalise this program','',()=>{status(apply(ta,0,Infinity,-1)?'Instructions and registers are now in capitals.':'The capitals are already right.')}]];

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
  const F=[
    ['i8085','MVI B, 11H','        MVI B, 11H'],
    ['i8085','Again: ADC B','Again:  ADC B'],
    ['i8085','    Again:ADC B ; add','Again:  ADC B   ; add'],
    ['i8085','Again:','Again:'],
    ['z80','pattern: DB 1','pattern: DB 1'],
    ['z80','COUNT EQU 10','COUNT   EQU 10'],
    ['z80','; note: halt','; note: halt'],
    ['z80',"  ld a,':'","        ld a,':'"],
    ['z80','foo','foo']
  ];
  out.push(['Line up: labels go left, instructions go in, the rest stays',F.every(([id,a,b])=>tidy(a,id)===b&&tidy(b,id)===b)]);
  const r1=split('Start: mvi a, 00h','','i8085',true,true),r2=split(PAD,'HALT','z80',true,true),r3=split('LD A,','05H','z80',true,true),r4=split('NOP',' Again: HLT','i8085',true,true),j=jump('    again:','');
  out.push(['Line up: Enter and the colon put the cursor in the right place',
    r1.text==='Start:  MVI A, 00H'+NL+PAD&&r1.caret===r1.text.length&&r2.text===NL+PAD+'HALT'&&r2.caret===9&&r3.text===PAD+'LD A,'+NL+PAD+'05H'
    &&r4.text===PAD+'NOP'+NL+'Again:  HLT'&&r4.caret===PAD.length+4&&j.text==='again:  '&&j.caret===8&&jump("LD A,':",'')===null]);
  const image=(s,id)=>{const A=assemble(s,id);return A.errs.length+'/'+A.lines.map(l=>l.bytes.join()).join('|')};
  out.push(['Line up: tidying never changes the machine code',EX.every(e=>['z80','i8085'].every(id=>{
    const s=e[id];if(typeof s!=='string')return true;
    const flat=s.split(NL).map(l=>/^\s*;/.test(l)?l:l.trimStart()).join(NL),x=flat.split(NL).map(l=>tidy(l,id)).join(NL);
    return image(s,id)===image(x,id);
  }))]);
  return out;
};
}
/* END OF ASSIST.JS */
