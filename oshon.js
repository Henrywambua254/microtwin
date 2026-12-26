'use strict';
/* MicroTwin and OshonSoft: programs copied from MicroTwin also work in OshonSoft's simulators.
   Some words cannot be label names there, and a few spellings differ.
   This file must load after lessons.js and before course.js.
   Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const NL=String.fromCharCode(10),PAD=' '.repeat(8),set=s=>new Set(s.split(' ')),up=s=>s.toUpperCase();
/* Instructions of each CPU, as MicroTwin knows them */
const INSTR={
  z80:set('ADC ADD AND BIT CALL CCF CP CPD CPDR CPI CPIR CPL DAA DEC DI DJNZ EI EX EXX HALT IM IN INC IND INDR INI INIR JP JR LD LDD LDDR LDI LDIR NEG NOP OR OTDR OTIR OUT OUTD OUTI POP PUSH RES RET RETI RETN RL RLA RLC RLCA RLD RR RRA RRC RRCA RRD RST SBC SCF SET SLA SLL SRA SRL SUB XOR'),
  i8085:set('ACI ADC ADD ADI ANA ANI CALL CC CM CMA CMC CMP CNC CNZ CP CPE CPI CPO CZ DAA DAD DCR DCX DI EI HLT IN INR INX JC JM JMP JNC JNZ JP JPE JPO JZ LDA LDAX LHLD LXI MOV MVI NOP ORA ORI OUT PCHL POP PUSH RAL RAR RC RET RIM RLC RM RNC RNZ RP RPE RPO RRC RST RZ SBB SBI SHLD SIM SPHL STA STAX STC SUB SUI XCHG XRA XRI XTHL')
};
/* Directives MicroTwin accepts */
const DIRECT=set('ORG EQU DB DEFB DW DEFW DS DEFS END');
/* Words that are not safe as label names in OshonSoft */
const TAKEN=new Set([
  ...INSTR.z80,...INSTR.i8085,...DIRECT,
  /* undocumented instructions of both CPUs, with their other names */
  ...set('SLI SLS SL1 DSUB ARHL RDEL LDHI LDSI RSTV SHLX LHLX JNX5 JX5 JNUI JUI JNK JK JNX JX'),
  /* OshonSoft's own directives and symbols */
  ...set('INCLUDE BYTE WORD BLOCK PC HIGH LOW HIGHW LOWW'),
  /* every directive in the TASM manual */
  ...set('ADDINSTR AVSYM BSEG CSEG DSEG NSEG XSEG CHK CODES NOCODES DEFINE DEFCONT ECHO EJECT ELSE ENDIF EXPORT FILL IF IFDEF IFNDEF LIST NOLIST LOCALLABELCHAR LSFIRST MSFIRST MODULE PAGE NOPAGE SYM TEXT TITLE'),
  /* common in other assemblers */
  ...set('UNDEF COMMENTCHAR DEFM DEFL MACRO ENDM EXTERN PUBLIC ALIGN'),
  /* registers and conditions of both CPUs */
  ...set('A B C D E H L M I R F AF BC DE HL SP IX IY IXH IXL IYH IYL HX LX HY LY XH XL YH YL PSW NZ Z NC PO PE P')
]);
/* Clear names for the words used most */
const BETTER={CODES:'table',LIST:'nums',TEXT:'line',END:'done'};
const HEXLIKE=/^[A-F][0-9A-F]*H$/i;
const unsafe=n=>TAKEN.has(up(n))||HEXLIKE.test(n)||/[?@.]|^_/.test(n)||n.length>31;

/* Splits a line into its code and its comment */
function cut(s){
  for(let i=0;i<s.length;i++){
    if(s[i]===';')return[s.slice(0,i),s.slice(i)];
    if(s[i]==='"'){const j=s.indexOf('"',i+1);if(j>0)i=j}
    else if(s[i]==="'"&&s[i+2]==="'")i+=2;
  }
  return[s,''];
}
/* The label at the start of a line, with or without a colon */
function labelOf(code,id){
  let m=/^\s*([A-Za-z_?@.][\w?@.]*)\s*:/.exec(code);if(m)return m[1];
  m=/^\s*([A-Za-z_?@.][\w?@.]*)\s+([A-Za-z]+)(?![\w?@.])/.exec(code);if(!m)return '';
  const word=w=>INSTR[id].has(w)||DIRECT.has(w),a=up(m[1]),b=up(m[2]);
  return word(b)&&(a==='END'||!word(a))?m[1]:'';
}
/* Changes label names in one line. Instructions, text in quotes and numbers keep their meaning. */
function swap(code,names,id){
  let out='',i=0,stage=labelOf(code,id)?'label':'instruction';
  while(i<code.length){
    const ch=code[i],rest=code.slice(i);
    if(ch==='"'){const j=code.indexOf('"',i+1);if(j<0)return out+rest;out+=code.slice(i,j+1);i=j+1;continue}
    if(ch==="'"&&code[i+2]==="'"){out+=code.slice(i,i+3);i+=3;continue}
    if(/[A-Za-z_?@.]/.test(ch)){
      const w=/^[\w?@.]+/.exec(rest)[0];i+=w.length;
      if(stage==='instruction'){out+=w;stage='rest';continue}
      const n=names.get(up(w))||(stage==='rest'&&HEXLIKE.test(w)?'0'+w:w);
      out+=n;
      if(stage==='label'){
        stage='instruction';
        /* Keep the columns lined up */
        const g=/^(\s*:|)( +)/.exec(code.slice(i));
        if(g&&n!==w){out+=g[1]+' '.repeat(Math.max(1,g[2].length+w.length-n.length));i+=g[0].length}
      }
      continue;
    }
    if(/[\d$%]/.test(ch)){const w=/^[$%]?\w*/.exec(rest)[0]||ch;out+=w;i+=w.length;continue}
    out+=ch;i++;
  }
  return out;
}
/* A whole program. sep is what separates its lines. */
function convert(text,sep,id){
  const L=text.split(sep).map(cut),have=new Map();
  for(const[code]of L){const n=labelOf(code,id);if(n&&!have.has(up(n)))have.set(up(n),n)}
  /* Every use of a label is spelled the way the label itself is */
  const used=new Set(have.keys()),names=new Map(have),changed=[];
  for(const[U,name]of have){
    if(!unsafe(name))continue;
    let base=name.replace(/[?@.]/g,'_');if(base[0]==='_')base='L'+base;base=base.slice(0,28);
    const tries=[BETTER[U],base];for(let i=1;i<100;i++)tries.push(base+i);
    let n=tries.find(t=>t&&!used.has(up(t))&&!unsafe(t));
    if(!n)continue;
    if(name.length>1&&name===up(name))n=up(n);
    used.add(up(n));names.set(U,n);changed.push([name,n]);
  }
  const out=L.map(([code,note])=>{
    const c=swap(code,names,id);
    if(c===code||!note||!/ $/.test(code))return c+note;
    const t=c.trimEnd();return t+' '.repeat(Math.max(1,code.length-t.length))+note;
  }).join(sep);
  return{text:out,names:changed};
}

/* ===== The rest of a copy: standard spellings, columns and long DB lines ===== */
function spell(code,id){
  if(id!=='z80')return code;
  return code
    .replace(/^(\s*(?:[\w?@.]+\s*:)?\s*(?:SUB|AND|OR|XOR|CP)\s+)A\s*,\s*(?=\S)/i,'$1')
    .replace(/^(\s*(?:[\w?@.]+\s*:)?\s*(?:ADD|ADC|SBC)\s+)(?=[^,\s][^,]*$)/i,'$1A,');
}
/* Labels start at the left edge, and everything else is moved in */
function columns(code,id){
  if(!code.trim())return code;
  if(labelOf(code,id))return code.replace(/^(\s+)([\w?@.]+(?:\s*:)?)/,'$2$1');
  return /^\S/.test(code)?PAD+code:code;
}
/* Versions of OshonSoft before 11.56 take at most 8 values on one line */
function shortData(code){
  const m=/^(\s*(?:[\w?@.]+(?:\s*:\s*|\s+))?)(DB|DEFB|DW|DEFW)(\s+)(.+)$/i.exec(code);if(!m||m[4].includes('$'))return[code];
  const parts=[];let now='';
  for(let i=0;i<m[4].length;i++){
    const s=m[4],ch=s[i];
    if(ch==='"'){const j=s.indexOf('"',i+1);if(j<0)return[code];now+=s.slice(i,j+1);i=j}
    else if(ch==="'"&&s[i+2]==="'"){now+=s.slice(i,i+3);i+=2}
    else if(ch===','){parts.push(now.trim());now=''}
    else now+=ch;
  }
  parts.push(now.trim());
  if(parts.length<=8)return[code];
  const rows=[];
  for(let i=0;i<parts.length;i+=8)rows.push((i?PAD+m[2]+' ':m[1]+m[2]+m[3])+parts.slice(i,i+8).join(','));
  return rows;
}
function prepare(text,id){
  const r=convert(text,NL,id),jumps=[];
  const L=r.text.split(NL).flatMap((s,n)=>{
    const[code,note]=cut(s);
    if(/^\s*(?:[\w?@.]+\s*:)?\s*(?:JR|DJNZ)\s+(?:(?:NZ|Z|NC|C)\s*,\s*)?[\d$%]/i.test(code))jumps.push(n+1);
    const rows=shortData(columns(spell(code,id),id));
    rows[0]+=note&&rows.length>1?' '+note:note;
    return rows;
  });
  return{text:L.join(NL),names:r.names,jumps};
}
/* Both versions must give exactly the same bytes at the same addresses */
function same(a,b,id){
  const A=assemble(a,id),C=assemble(b,id),image=P=>P.lines.flatMap(l=>l.bytes.map((v,k)=>(l.addr+k)+':'+v)).join();
  return !A.errs.length&&!C.errs.length&&A.start===C.start&&image(A)===image(C);
}

/* ===== Lessons and challenges ===== */
const FIELDS=new Set(['x','a','s','src','z80','i8085']);
const isWord=w=>INSTR.z80.has(w)||INSTR.i8085.has(w)||DIRECT.has(w);
function needs(t){
  const sep=t.includes(NL)?NL:'|';if(!t.includes(sep))return '';
  return t.split(sep).some(l=>{const m=/^\s*([A-Za-z_?@.][\w?@.]*)\s*:\s*([A-Za-z]+)/.exec(l);return m&&unsafe(m[1])&&isWord(up(m[2]))})?sep:'';
}
function walk(o,seen=new WeakSet()){
  if(!o||typeof o!=='object'||seen.has(o))return;
  seen.add(o);
  for(const k of Object.keys(o)){
    const v=o[k];
    if(typeof v==='string'){if(FIELDS.has(k)){const sep=needs(v);if(sep)o[k]=convert(v,sep,k==='i8085'?'i8085':'z80').text}}
    else walk(v,seen);
  }
}
const addMore=window.addLessons;
window.addLessons=(...tracks)=>{
  if(addMore)addMore(...tracks);
  try{tracks.forEach(t=>walk(t))}catch(e){}
};

/* ===== Examples: after every file has added its own ===== */
const IDS=['z80','i8085'];
function examples(){
  const moved=new Map();
  for(const e of EX)for(const id of IDS){
    const old=e[id];if(typeof old!=='string')continue;
    const r=convert(old,NL,id);
    if(r.names.length&&same(old,r.text,id)){e[id]=r.text;moved.set(old,r.text)}
  }
  try{if(typeof CHAL!=='undefined')walk(CHAL)}catch(e){}
  /* Someone who left one of these examples open gets the new names too */
  for(const id of IDS)if(moved.has(app.code[id]))app.code[id]=moved.get(app.code[id]);
  if(moved.has(ta.value)){ta.value=moved.get(ta.value);store();load()}
  const e=EX.find(q=>q[app.id]===ta.value),x=e&&window.GUIDES&&window.GUIDES.INFO[e.n],sp=$('#speed');
  if(x&&sp&&x.speed>+sp.value)sp.value=String(x.speed);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',examples);else examples();

/* ===== File > Copy for OshonSoft ===== */
async function toClipboard(text){
  try{await navigator.clipboard.writeText(text);return true}catch(e){}
  const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';
  document.body.append(t);t.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  t.remove();return ok;
}
async function copyFor(){
  const id=app.id,src=ta.value,A=assemble(src,id);
  if(A.errs.length){status('Correct the errors in the program first, then copy it.',true);return}
  const r=prepare(src,id);
  if(!same(src,r.text,id)){status('This program could not be changed safely, so it was not copied.',true);return}
  const ok=await toClipboard(r.text),tips=[];
  if(r.names.length)tips.push(`These label names are not safe there, so they were changed in the copy: ${r.names.map(([a,b])=>`<b>${esc(a)}</b> to <b>${esc(b)}</b>`).join(', ')}. Your program here is the same as before.`);
  if(A.start)tips.push(`The program starts at <b>${h4(A.start)}H</b>. In OshonSoft, choose <b>Options</b>, then <b>Change Starting Address</b>, and enter that address.`);
  if(r.jumps.length)tips.push(`Line ${r.jumps.join(', ')} jumps to an address written as a number. OshonSoft may read it as a distance, so use a label there instead.`);
  if(id==='z80'&&/\b(SLL|IX[HL]|IY[HL])\b/i.test(src))tips.push('It uses undocumented instructions. In OshonSoft, turn on <b>Enable Unofficial Instructions</b> under <b>Options</b>.');
  if(app.devs.length)tips.push('If it uses displays or switches, open them in OshonSoft and set the same port numbers.');
  dialog(`<h3>${ok?'Copied for OshonSoft':'Copy this program'}</h3><p>${ok?`Paste it into the assembler of OshonSoft's ${id==='z80'?'Z80':'8085'} simulator.`:'It could not be copied for you. Select all of the text below and copy it.'}</p>${ok?'':`<textarea readonly rows="10" aria-label="Program" style="width:100%;font-family:Consolas,Menlo,monospace">${esc(r.text)}</textarea>`}${tips.length?`<ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}`);
}
const fileO=MENU.File;
MENU.File=()=>[...fileO(),['Copy for OshonSoft','',copyFor]];

/* ===== Tests ===== */
const selfTestO=selfTest;
selfTest=function(){
  const out=selfTestO();
  out.push(['OshonSoft: no example uses a label name it refuses',EX.every(e=>IDS.every(id=>typeof e[id]!=='string'||!convert(e[id],NL,id).names.length))]);
  const a=['start:  LD HL,list   ; the list','add:    LD A,(HL)','        ADD A,A','        JP add','end:    HALT','list:   DB 05H,"list"'].join(NL);
  const b=['start:  LD HL,nums   ; the list','add1:   LD A,(HL)','        ADD A,A','        JP add1','done:   HALT','nums:   DB 05H,"list"'].join(NL);
  out.push(['OshonSoft: only label names change in the examples',convert(a,NL,'z80').text===b&&same(a,b,'z80')&&convert(b,NL,'z80').text===b]);
  const c=['Loop: ld a,(hl)','sub a,b','add c','jp LOOP','page: DB 1,2,3,4,5,6,7,8,9,10'].join(NL);
  const d=['Loop: ld a,(hl)','        sub b','        add A,c','        jp Loop','page1: DB 1,2,3,4,5,6,7,8','        DB 9,10'].join(NL);
  out.push(['OshonSoft: a copy uses standard spellings and gives the same bytes',prepare(c,'z80').text===d&&same(c,d,'z80')]);
  out.push(['OshonSoft: every example can be copied without changing its bytes',EX.every(e=>IDS.every(id=>typeof e[id]!=='string'||same(e[id],prepare(e[id],id).text,id)))]);
  return out;
};
}
/* END OF OSHON.JS */
