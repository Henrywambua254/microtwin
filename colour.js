/* MicroTwin: colour.js
   Colours the code in every program editor. The program itself is never changed.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const KEY='microtwin-colours';
/* The Code tab, the lesson editor, both sides of Compare, and BASIC */
const EDITORS=['ta','cosrc','c-z80','c-i8085','bas'];
const kindOf=id=>id==='bas'?'basic':id==='c-z80'?'z80':id==='c-i8085'?'i8085':app.id;

const list=s=>new Set(s.split(' '));
const OPS={
  z80:list('ADC ADD AND BIT CALL CCF CP CPD CPDR CPI CPIR CPL DAA DEC DI DJNZ EI EX EXX HALT IM IN INC IND '
    +'INDR INI INIR JP JR LD LDD LDDR LDI LDIR NEG NOP OR OTDR OTIR OUT OUTD OUTI POP PUSH RES RET RETI RETN RL '
    +'RLA RLC RLCA RLD RR RRA RRC RRCA RRD RST SBC SCF SET SLA SLL SRA SRL SUB XOR'),
  i8085:list('ACI ADC ADD ADI ANA ANI CALL CC CM CMA CMC CMP CNC CNZ CP CPE CPI CPO CZ DAA DAD DCR DCX DI EI '
    +'HLT IN INR INX JC JM JMP JNC JNZ JP JPE JPO JZ LDA LDAX LHLD LXI MOV MVI NOP ORA ORI OUT PCHL POP PUSH RAL '
    +'RAR RC RET RIM RLC RM RNC RNZ RP RPE RPO RRC RST RZ SBB SBI SHLD SIM SPHL STA STAX STC SUB SUI XCHG XRA '
    +'XRI XTHL'),
  basic:list('AND DATA DIM DO ELSE END ENDIF FOR GOSUB GOTO IF INP INPUT LET LOOP MOD NEXT NOT OR OUT PEEK POKE '
    +'PRINT READ RESTORE RETURN STEP STOP THEN TO UNTIL WAIT WEND WHILE XOR')
};
const DIRS=list('ORG EQU DB DW DS DEFB DEFW DEFS DEFM END');
const PARTS=/;.*|AF'(?!\w)|'[^']*'?|"[^"]*"?|[A-Za-z_?@.][\w?@.]*|\$[0-9A-Fa-f]+|\d\w*/gi;
const WORDS=/"[^"]*"?|'.*|\bREM\b.*|&H[0-9A-F]+|[A-Za-z_]\w*\$?|\d\w*/gi;
const NAMES=/^[ \t]*([A-Za-z_?@.][\w?@.]*)(?=[ \t]*:|[ \t]+\.?EQU\b)/gim;

const safe=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const wrap=(kind,w)=>kind?`<i class="k${kind}">${safe(w)}</i>`:safe(w);
const bare=w=>w.toUpperCase().replace(/^\./,'');
const namesIn=text=>new Set([...text.matchAll(NAMES)].map(m=>m[1].toUpperCase()));

const colourBasic=line=>{
  let out='',end=0;
  for(const m of line.matchAll(WORDS)){
    const w=m[0],first=w[0];
    let kind='';
    if(first==='"')kind='s';
    else if(first==="'"||/^REM\b/i.test(w))kind='c';
    else if(first==='&'||/\d/.test(first))kind='n';
    else if(OPS.basic.has(w.toUpperCase()))kind='o';
    out+=safe(line.slice(end,m.index))+wrap(kind,w);
    end=m.index+w.length;
  }
  return out+safe(line.slice(end));
};
/* One line of code becomes coloured text. A word MicroTwin does not know stays plain. */
const colour=(line,id,names)=>{
  if(id==='basic')return colourBasic(line);
  const ops=OPS[id]||OPS.z80,known=w=>ops.has(w.toUpperCase())||DIRS.has(bare(w));
  let out='',end=0,found=false;
  for(const m of line.matchAll(PARTS)){
    const w=m[0],first=w[0],rest=line.slice(m.index+w.length);
    let kind='';
    if(first===';')kind='c';
    else if(first==='"'||first==="'")kind='s';
    else if(first==='$'||/\d/.test(first))kind='n';
    else if(found)kind=names.has(w.toUpperCase())?'l':'';
    else if(/^\s*:/.test(rest))kind='l';
    else if(ops.has(w.toUpperCase())){kind='o';found=true}
    else if(DIRS.has(bare(w))){kind='s';found=true}
    else{
      const next=(rest.match(/^\s+(\.?[A-Za-z]+)/)||[])[1]||'';
      if(names.has(w.toUpperCase())||(m.index===0&&next&&known(next)))kind='l';
      else found=true;
    }
    out+=safe(line.slice(end,m.index))+wrap(kind,w);
    end=m.index+w.length;
  }
  return out+safe(line.slice(end));
};

const css=document.createElement('style');
css.textContent=`
:root{--ko:#2a6b38;--kn:#1d5fa8;--kl:#8a4b00;--ks:#6a4a9c;--kc:#5f665c;--kpick:#b9dcfb}
[data-theme=dark]{--ko:#9fdcae;--kn:#a9d2fb;--kl:#f5cb8a;--ks:#d9bdf5;--kc:#bcc7b9;--kpick:#2f5f8a}
.tint{position:absolute;left:0;top:0;overflow:hidden;pointer-events:none;user-select:none;color:var(--ink)}
.tint[hidden]{display:none}
.tint.fix{position:fixed;z-index:15;visibility:visible}
.tint>code.tin{position:absolute;left:0;top:0;display:block;margin:0;padding:0;border:0;background:none;
  color:inherit;white-space:pre;font-variant-ligatures:none}
.tin i{font-style:normal}
.tin .ko{color:var(--ko)}
.tin .kn{color:var(--kn)}
.tin .kl{color:var(--kl)}
.tin .ks{color:var(--ks)}
.tin .kc{color:var(--kc)}
textarea.tinted{-webkit-text-fill-color:transparent;caret-color:var(--ink);font-variant-ligatures:none}
textarea.tinted::placeholder{-webkit-text-fill-color:var(--dim)}
textarea.tinted::selection{background:var(--kpick)}
@media (forced-colors:active){
  .tint{display:none}
  textarea.tinted{-webkit-text-fill-color:currentColor}
}`;
document.head.appendChild(css);

let on=true;
try{on=localStorage.getItem(KEY)!=='off'}catch(e){}
const live=new Map();

const plain=e=>{e.layer.hidden=true;e.drawn='';e.t.classList.remove('tinted')};
const draw=e=>{
  const{t,layer,inner}=e;
  if(!t.isConnected||!t.offsetWidth)return;
  const c=getComputedStyle(t),high=parseFloat(c.lineHeight)||(parseFloat(c.fontSize)||14)*1.4;
  const look=[c.fontFamily,c.fontSize,c.fontWeight,c.letterSpacing,c.tabSize,high].join('|');
  if(look!==e.look){
    e.look=look;
    Object.assign(inner.style,{fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,
      letterSpacing:c.letterSpacing,tabSize:c.tabSize,lineHeight:high+'px'});
  }

  /* Put the layer exactly over the text, wherever the editor is */
  layer.hidden=false;
  layer.classList.toggle('fix',c.position==='fixed');
  layer.style.width=t.clientWidth+'px';
  layer.style.height=t.clientHeight+'px';
  const a=t.getBoundingClientRect(),b=layer.getBoundingClientRect(),zoom=a.width/t.offsetWidth||1;
  const dx=(a.left-b.left)/zoom+t.clientLeft,dy=(a.top-b.top)/zoom+t.clientTop;
  if(Math.abs(dx)>.1||Math.abs(dy)>.1){
    e.x+=dx;e.y+=dy;
    layer.style.left=e.x+'px';layer.style.top=e.y+'px';
  }

  if(t.value!==e.text){e.text=t.value;e.lines=e.text.split('\n');e.names=namesIn(e.text);e.drawn=''}
  /* Only the lines on the screen are coloured, so long programs stay fast */
  const above=parseFloat(c.paddingTop)||0,before=parseFloat(c.paddingLeft)||0,id=kindOf(t.id);
  const from=Math.min(Math.max(0,e.lines.length-1),Math.max(0,Math.floor((t.scrollTop-above)/high)-5));
  const to=Math.min(e.lines.length,from+Math.ceil(t.clientHeight/high)+12),mark=[id,from,to].join('|');
  if(mark!==e.drawn){
    e.drawn=mark;
    inner.innerHTML=e.lines.slice(from,to).map(l=>colour(l,id,e.names)).join('\n');
  }
  inner.style.transform=`translate(${before-t.scrollLeft}px,${above+from*high-t.scrollTop}px)`;
  if(!t.classList.contains('tinted'))t.classList.add('tinted');
};

/* If the colours ever fail, the normal text comes back */
const fail=()=>{on=false;live.forEach(plain)};
const tint=e=>{if(on)try{draw(e)}catch(x){fail()}};
const soon=e=>{
  tint(e);
  if(!e.wait)e.wait=requestAnimationFrame(()=>{e.wait=0;tint(e)});
};
const all=()=>live.forEach(soon);

const attach=t=>{
  const layer=document.createElement('div'),inner=document.createElement('code');
  layer.className='tint';layer.hidden=true;layer.setAttribute('aria-hidden','true');
  inner.className='tin';
  layer.appendChild(inner);
  const box=t.parentElement;
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  t.after(layer);
  const e={t,layer,inner,text:null,lines:[],names:new Set(),drawn:'',look:'',x:0,y:0,wait:0,eyes:[]};
  live.set(t,e);
  t.addEventListener('input',()=>tint(e));
  t.addEventListener('scroll',()=>tint(e));
  t.addEventListener('focus',()=>soon(e));
  /* The editor moves and changes size when you type on a phone */
  const seen=new MutationObserver(()=>soon(e));
  seen.observe(t,{attributes:true,attributeFilter:['class','style']});
  e.eyes.push(seen);
  if(window.ResizeObserver){
    const size=new ResizeObserver(()=>soon(e));
    size.observe(t);size.observe(box);
    e.eyes.push(size);
  }
  /* Examples, saved programs and corrections change the code without typing */
  const own=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value'),range=t.setRangeText;
  Object.defineProperty(t,'value',{configurable:true,enumerable:true,
    get(){return own.get.call(this)},
    set(v){own.set.call(this,v);soon(e)}});
  t.setRangeText=function(...q){range.apply(this,q);soon(e)};
  soon(e);
};
/* Lessons and Compare build a new editor each time they open */
const find=()=>{
  try{
    live.forEach((e,t)=>{if(!t.isConnected){e.eyes.forEach(o=>o.disconnect());live.delete(t)}});
    for(const id of EDITORS){
      const t=document.getElementById(id);
      if(t&&t.tagName==='TEXTAREA'&&!live.has(t))attach(t);
    }
  }catch(x){fail()}
};
let later=0;
const watch=new MutationObserver(()=>{
  find();
  if(!later)later=requestAnimationFrame(()=>{later=0;live.forEach((e,t)=>{if(t!==ta)tint(e)})});
});
for(const id of['ws-learn','ws-cmp']){
  const w=document.getElementById(id);
  if(w)watch.observe(w,{childList:true,subtree:true});
}
addEventListener('resize',all);
find();

const optionsK=MENU.Options;
MENU.Options=()=>[...optionsK(),['Colour the code','',()=>{
  on=!on;
  try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}
  if(on){find();all()}else live.forEach(plain);
  status(on?'Code colours are on.':'Code colours are off.');
},on]];

/* ---------- Self-test ---------- */
const selfTestK=selfTest;
selfTest=function(){
  const r=selfTestK(),box=document.createElement('div');
  const same=(code,id)=>{
    const n=namesIn(code);
    return code.split('\n').every(l=>{box.innerHTML=colour(l,id,n);return box.textContent===l});
  };
  r.push(['Code colours: no character is lost or changed',
    EX.every(e=>['z80','i8085'].every(id=>typeof e[id]!=='string'||same(e[id],id)))
    &&same("EX AF,AF' ; <b>a & b</b>\nM: DB 'A;B',\"C\",0FFH",'z80')
    &&same('10 PRINT "A<B" : REM x & y\n20 IF A>5 THEN GOTO 10','basic')]);
  const n=namesIn('LOOP: DEC B\nMAX EQU 9'),t=(l,id)=>colour(l,id,n);
  r.push(['Code colours: each part gets the right colour, in every editor',
    t('LOOP: DEC B','z80').startsWith('<i class="kl">LOOP</i>: <i class="ko">DEC</i>')
    &&t('JP NZ,LOOP','z80')==='<i class="ko">JP</i> NZ,<i class="kl">LOOP</i>'
    &&t('MVI A,05H ; x','i8085')==='<i class="ko">MVI</i> A,<i class="kn">05H</i> <i class="kc">; x</i>'
    &&t('ADDD A,B','z80')==='ADDD A,B'&&t('MVI A,B','z80')==='MVI A,B'
    &&t("DB 'A;B'",'z80')==='<i class="ks">DB</i> <i class="ks">\'A;B\'</i>'
    &&t('MAX EQU 9','z80')==='<i class="kl">MAX</i> <i class="ks">EQU</i> <i class="kn">9</i>'
    &&t('LET A=5','basic')==='<i class="ko">LET</i> A=<i class="kn">5</i>'
    &&kindOf('cosrc')===app.id&&kindOf('c-i8085')==='i8085'&&kindOf('bas')==='basic']);
  return r;
};
}
/* END OF COLOUR.JS */
