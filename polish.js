'use strict';
/* Fixes and additions from testing. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const NL=String.fromCharCode(10);

/* ===== Warn only when a program writes over its instructions, not its data ===== */
const codeBytes=a=>new Set(a.lines.flatMap(L=>L.ins&&L.bytes?L.bytes.map((b,k)=>L.addr+k):[]));
const loadP=load;
load=function(...a){const r=loadP(...a);if(app.asm)app.asm.used=codeBytes(app.asm);return r};
if(app.asm)app.asm.used=codeBytes(app.asm);

/* ===== Listing and binary files ===== */
function listing(a,id){
  const by=new Map(a.lines.map(L=>[L.i,L])),hexes=b=>b.map(h2).join(' ');let count=0;
  const out=[`MicroTwin listing for the ${CHIPS[id].name}`,'','ADDR  BYTES        LINE  SOURCE'];
  a.raw.forEach((src,i)=>{
    const L=by.get(i),b=L&&L.bytes||[],at=L&&Number.isInteger(L.addr)&&(b.length||L.label)?h4(L.addr):'';
    count+=b.length;
    out.push((at.padEnd(6)+hexes(b.slice(0,4)).padEnd(13)+String(i+1).padStart(4)+'  '+src).trimEnd());
    for(let k=4;k<b.length;k+=4)out.push(h4(L.addr+k).padEnd(6)+hexes(b.slice(k,k+4)));
  });
  const names=(a.sym instanceof Map?[...a.sym]:Object.entries(a.sym||{})).filter(x=>Number.isInteger(x[1])).sort((p,q)=>p[0]<q[0]?-1:1);
  if(names.length)out.push('','SYMBOLS',...names.map(([n,v])=>`${n.padEnd(16)} ${h4(v&65535)}H`));
  out.push('',`${count} bytes, ${a.errs.length} errors`);
  return out.join(NL)+NL;
}
function binary(a){
  const all=a.lines.flatMap(L=>(L.bytes||[]).map((b,k)=>[L.addr+k,b]));if(!all.length)return null;
  let lo=65535,hi=0;for(const[p]of all){lo=Math.min(lo,p);hi=Math.max(hi,p)}
  const data=new Uint8Array(hi-lo+1);for(const[p,b]of all)data[p-lo]=b;
  return{lo,data};
}
function give(name,data,type){
  const u=URL.createObjectURL(new Blob([data],{type})),l=document.createElement('a');
  l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
const ready=()=>{
  if(!app.stale&&app.asm&&app.asm.lines.some(L=>L.bytes&&L.bytes.length))return true;
  status(app.stale?'Correct the program first.':'There is no program to export.',true);return false;
};
const fileP=MENU.File;
MENU.File=()=>{
  const a=fileP(),i=a.findIndex(x=>x&&x[0]==='Export Intel HEX'),n=i<0?a.length:i+1;
  a.splice(n,0,
    ['Export binary (.bin)','',()=>{
      if(!ready())return;const b=binary(app.asm);
      give(`program-${app.id}-from-${h4(b.lo)}H.bin`,b.data,'application/octet-stream');
      status(`Exported ${b.data.length} bytes. The first byte belongs at ${h4(b.lo)}H.`);
    }],
    ['Export listing (.lst)','',()=>{if(ready()){give(`program-${app.id}.lst`,listing(app.asm,app.id),'text/plain');status('Exported the listing.')}}]);
  if(last())a.push(['Bring back replaced program','',()=>ACT.unreplace()]);
  return a;
};

/* ===== Replace a program at once, with Undo ===== */
const KEEP='microtwin-replaced';
const last=()=>{try{const x=JSON.parse(localStorage.getItem(KEEP));return x&&CHIPS[x.id]&&typeof x.code==='string'?x:null}catch(e){return null}};
document.body.insertAdjacentHTML('beforeend','<div id="undobar" role="status" hidden><span></span><button type="button" data-act="unreplace">Undo</button><button type="button" data-act="undohide" aria-label="Close">&times;</button></div>');
const bar=$('#undobar');let timer=0;
function offer(text){bar.firstChild.textContent=text;bar.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{bar.hidden=true},15000)}
const ask=window.confirm.bind(window);
window.confirm=function(text){
  if(!/^Replace the program in the editor\?/.test(String(text)))return ask(text);
  /* Keep a copy first. If that fails, ask as before. */
  try{localStorage.setItem(KEEP,JSON.stringify({id:app.id,code:ta.value}))}catch(e){return ask(text)}
  offer('Your program was replaced.');return true;
};
ACT.undohide=()=>{clearTimeout(timer);bar.hidden=true};
ACT.unreplace=()=>{
  const x=last();ACT.undohide();if(!x)return;
  if(app.id!==x.id)ACT.chip(x.id);
  setCode(x.code);if(app.ws!=='code')ACT.ws('code');
  try{localStorage.removeItem(KEEP)}catch(e){}
  status('Your program is back.');
};

/* ===== Explain F when only its undocumented bits change ===== */
const hiddenOnly=(p,q)=>((p^q)&0x28)!==0&&((p^q)&0xD7)===0;
const renderP=render;
render=function(...a){
  const r=renderP(...a),e=$('#exp'),R=app.last;if(!e)return r;
  e.querySelectorAll('.xf').forEach(x=>x.remove());
  if(cpu.z&&R&&R.before&&hiddenOnly(R.before.F,cpu.s.F))
    e.insertAdjacentHTML('beforeend','<div class="xf">F changed, but none of the six flags did. Bits 5 and 3 of F are undocumented. Real Z80s change them too, and you can ignore them.</div>');
  return r;
};

const css=document.createElement('style');
css.textContent=`
#undobar{position:fixed;z-index:17;left:50%;transform:translateX(-50%);bottom:44px;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 10px 8px 16px;background:#1f2a22;color:#fff;border-radius:6px;box-shadow:0 6px 20px #0005;font-size:14px}
#undobar[hidden]{display:none}#undobar button{background:none;border:0;color:#bfe3ad;font-weight:600;padding:6px 10px}
#undobar button:last-child{color:#fff;font-size:18px;line-height:1}
body.ph #undobar{bottom:calc(150px + env(safe-area-inset-bottom))}
#exp .xf{margin-top:6px;font-size:12px;color:var(--dim)}
@media print{#undobar{display:none}}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  const src=['        ORG 2000H','start:  NOP','list:   DB 01H,02H,03H,04H,05H'].join(NL);
  for(const id of['z80','i8085'])ok(`${CHIPS[id].name}: data can be changed without a warning, instructions cannot`,()=>{
    const s=codeBytes(assemble(src,id));return s.has(0x2000)&&!s.has(0x2001)&&s.size===1;
  });
  ok('Export: listing and binary match the program',()=>{
    const a=assemble(src,'z80'),b=binary(a),t=listing(a,'z80');
    return b.lo===0x2000&&[...b.data].join()==='0,1,2,3,4,5'&&/2001\s+01 02 03 04/.test(t)&&/2005\s+05/.test(t)&&t.includes('6 bytes, 0 errors');
  });
  ok('Flags: the note appears only for undocumented bits',()=>hiddenOnly(0,8)&&hiddenOnly(0x20,0)&&!hiddenOnly(0,0x48)&&!hiddenOnly(0,0));
  return out;
};
}
/* END OF POLISH.JS */
