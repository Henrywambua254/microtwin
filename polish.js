'use strict';
/* Fixes and additions from testing. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const NL=String.fromCharCode(10),count=n=>Number(n).toLocaleString('en-GB');
const phone=()=>document.body.classList.contains('ph');

/* ===== A line with an error shows no machine code ===== */
const clearBad=a=>{for(const L of a.lines)if(L.err)L.bytes=[];return a};
const assembleP=assemble;
assemble=function(...a){return clearBad(assembleP(...a))};

/* ===== Warn only when a program writes over its instructions, not its data ===== */
const codeBytes=a=>new Set(a.lines.flatMap(L=>L.ins&&L.bytes?L.bytes.map((b,k)=>L.addr+k):[]));
const loadP=load;
load=function(...a){const r=loadP(...a);if(app.asm)app.asm.used=codeBytes(app.asm);return r};
if(app.asm){clearBad(app.asm);app.asm.used=codeBytes(app.asm)}

/* ===== Undo bar ===== */
document.body.insertAdjacentHTML('beforeend','<div id="undobar" role="status" hidden><span></span><button type="button" data-act="undodo">Undo</button><button type="button" data-act="undohide" aria-label="Close">&times;</button></div>');
const bar=$('#undobar');let timer=0,undo=null;
function offer(text,action){
  bar.firstChild.textContent=text;undo=action;bar.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>ACT.undohide(),15000);
}
ACT.undohide=()=>{clearTimeout(timer);bar.hidden=true;undo=null};
ACT.undodo=()=>{const f=undo;ACT.undohide();if(f)f()};

/* ===== Replace a program at once, with Undo ===== */
const KEEP='microtwin-replaced';
const last=()=>{try{const x=JSON.parse(localStorage.getItem(KEEP));return x&&CHIPS[x.id]&&typeof x.code==='string'?x:null}catch(e){return null}};
const ask=window.confirm.bind(window);
window.confirm=function(text){
  if(!/^Replace the program in the editor\?/.test(String(text)))return ask(text);
  /* Keep a copy first. If that fails, ask as before. */
  try{localStorage.setItem(KEEP,JSON.stringify({id:app.id,code:ta.value}))}catch(e){return ask(text)}
  offer('Your program was replaced.',ACT.unreplace);return true;
};
ACT.unreplace=()=>{
  const x=last();if(!x)return;
  if(app.id!==x.id)ACT.chip(x.id);
  setCode(x.code);if(app.ws!=='code')ACT.ws('code');
  try{localStorage.removeItem(KEEP)}catch(e){}
  status('Your program is back.');
};

/* ===== Listing and binary files ===== */
function listing(a,id){
  const by=new Map(a.lines.map(L=>[L.i,L])),hexes=b=>b.map(h2).join(' ');let total=0;
  const out=[`MicroTwin listing for the ${CHIPS[id].name}`,'','ADDR  BYTES        LINE  SOURCE'];
  a.raw.forEach((src,i)=>{
    const L=by.get(i),b=L&&L.bytes||[],at=L&&Number.isInteger(L.addr)&&(b.length||L.label)?h4(L.addr):'';
    total+=b.length;
    out.push((at.padEnd(6)+hexes(b.slice(0,4)).padEnd(13)+String(i+1).padStart(4)+'  '+src).trimEnd());
    for(let k=4;k<b.length;k+=4)out.push(h4(L.addr+k).padEnd(6)+hexes(b.slice(k,k+4)));
  });
  const names=(a.sym instanceof Map?[...a.sym]:Object.entries(a.sym||{})).filter(x=>Number.isInteger(x[1])).sort((p,q)=>p[0]<q[0]?-1:1);
  if(names.length)out.push('','SYMBOLS',...names.map(([n,v])=>`${n.padEnd(16)} ${h4(v&65535)}H`));
  out.push('',`${total} bytes, ${a.errs.length} errors`);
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
      status(`Exported ${count(b.data.length)} bytes. The first byte belongs at ${h4(b.lo)}H.`);
    }],
    ['Export listing (.lst)','',()=>{if(ready()){give(`program-${app.id}.lst`,listing(app.asm,app.id),'text/plain');status('Exported the listing.')}}]);
  if(last())a.push(['Bring back replaced program','',()=>ACT.unreplace()]);
  return a;
};

/* ===== Errors: go to the line ===== */
function lineRange(text,i){
  const all=text.split(NL);if(i<0||i>=all.length)return null;
  let a=0;for(let k=0;k<i;k++)a+=all[k].length+1;
  return[a,a+all[i].length];
}
ACT.errline=i=>{
  if(app.ws!=='code')ACT.ws('code');
  if(phone()&&ACT.mview)ACT.mview('a');
  const r=lineRange(ta.value,+i);if(!r)return;
  ta.focus();ta.setSelectionRange(r[0],r[1]);
  ta.scrollTop=Math.max(0,+i*(parseFloat(getComputedStyle(ta).lineHeight)||20)-ta.clientHeight/2);
};
function linkErrors(){
  for(const d of $$('#msgs .bad'))if(!d.querySelector('.errgo'))
    d.innerHTML=d.innerHTML.replace(/^\s*Line (\d+):/,(m,n)=>`<button type="button" class="errgo" data-act="errline:${n-1}">Line ${n}</button>`);
}
new MutationObserver(linkErrors).observe($('#msgs'),{childList:true,subtree:true});linkErrors();

/* ===== Lab: mark errors, shared ports and wrong port numbers ===== */
const drawListP=drawList;
drawList=function(...a){
  const r=drawListP(...a);
  if(a[0]==='#list1'){
    const bad=new Map(app.stale&&app.asm?app.asm.errs.map(e=>[e.i,e.m]):[]);
    for(const d of $$('#list1 [data-l]')){const m=bad.get(+d.dataset.l);d.classList.toggle('lerr',!!m);if(m)d.title=m;else d.removeAttribute('title')}
  }
  return r;
};
const portsOf=d=>d.t==='console'?[d.p,Number.isInteger(d.q)?d.q:0]:DEV[d.t].n.startsWith('LCD')?[d.p,(d.p+1)&255]:[d.p];
const sharing=(devs,i)=>devs.filter((e,j)=>j!==i&&portsOf(e).some(p=>portsOf(devs[i]).includes(p)));
const buildLabP=buildLab;
buildLab=function(...a){
  const r=buildLabP(...a);
  for(const f of $$('#ws-lab .dev')){
    const i=+f.dataset.i,d=app.devs[i];if(!d)continue;
    if(!phone())for(const x of f.querySelectorAll('legend+.row input'))x.insertAdjacentHTML('afterend','<span class="hx">H</span>');
    const same=sharing(app.devs,i);
    if(same.length)f.insertAdjacentHTML('beforeend',`<p class="clash">Shares a port with ${esc([...new Set(same.map(e=>DEV[e.t].n))].join(' and '))}. Change one of them unless you meant this.</p>`);
  }
  return r;
};
const portP=SET.devport;
SET.devport=(v,...a)=>{const bad=hexIn(v,255)===null,r=portP(v,...a);if(bad)status('Enter a port from 00H to FFH.',true);return r};
const removeP=ACT.devdel;
ACT.devdel=i=>{
  const at=+i,d=app.devs[at],r=removeP(i);
  if(d)offer(`${DEV[d.t].n} removed.`,()=>{app.devs.splice(Math.min(at,app.devs.length),0,d);store();buildLab();drawLab()});
  return r;
};

/* ===== Say what happens when the processor changes ===== */
const chipP=ACT.chip;
ACT.chip=(id,...a)=>{
  const from=app.id,ran=cpu.s.N>0,r=chipP(id,...a);
  if(ran&&app.id!==from)status(`Now using the ${CHIPS[app.id].name}. Your ${CHIPS[from].name} program is kept, and will start from the beginning when you return.`);
  return r;
};

/* ===== Timeline: say when old steps were dropped ===== */
const drawTlP=drawTl;
drawTl=function(...a){
  const r=drawTlP(...a),e=$('#tlt');if(!e)return r;
  const redo=cpu.redo||[],first=cpu.hist.length?cpu.hist[0]:redo[redo.length-1];
  const end=redo.length?redo[0].after.N:cpu.s.N,from=first&&first.before?first.before.N:0;
  e.textContent=`Step ${count(cpu.s.N)} of ${count(end)}`;
  e.title=from>0&&cpu.hist.length?`Goes back to step ${count(from)}. Older steps were dropped to save memory.`:'';
  return r;
};
const tlP=ACT.tl;
ACT.tl=(k,...a)=>{
  const from=k==='first'&&cpu.hist.length?cpu.hist[0].before.N:0,r=tlP(k,...a);
  if(from>0)status(`This is the oldest step kept. MicroTwin keeps up to 25,000 steps, so the first ${count(from)} were dropped.`);
  return r;
};

/* ===== Numbers, hints and the F register ===== */
const hiddenOnly=(p,q)=>((p^q)&0x28)!==0&&((p^q)&0xD7)===0;
const renderP=render;
render=function(...a){
  const r=renderP(...a),e=$('#exp'),R=app.last,s=cpu.s,info=$('#stinfo');
  if(info)info.innerHTML=`<span>${count(s.N)} instruction${s.N===1?'':'s'}</span><span>${count(s.T)} T-states</span><span>${timeText(s.T)}</span>`;
  if(!e)return r;
  e.querySelectorAll('.xf').forEach(x=>x.remove());
  if(e.textContent.trim()==='Press Step to run one instruction.'){
    const next=$('#nnext');
    if(!app.asm||!app.asm.lines.some(L=>L.ins))e.textContent='There is no program yet. Type one, or choose an example.';
    else if(next&&/^No instruction/.test(next.textContent))e.textContent='There is no instruction at this address. Press Reset to start again.';
    else if((cpu.redo||[]).length)e.textContent='Press Step or Forward to continue from here.';
  }
  if(cpu.z&&R&&R.before&&hiddenOnly(R.before.F,s.F))
    e.insertAdjacentHTML('beforeend','<div class="xf">F changed, but none of the six flags did. Bits 5 and 3 of F are undocumented. Real Z80s change them too, and you can ignore them.</div>');
  return r;
};

/* ===== F6 steps over a subroutine ===== */
document.addEventListener('keydown',e=>{
  if(e.key!=='F6'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||$('#dlg').open)return;
  e.preventDefault();if(!e.repeat)ACT.over();
});
const runP=MENU.Run;
MENU.Run=()=>{const a=runP(),x=a.find(r=>r&&r[0]==='Step over');if(x)x[1]='F6';return a};
for(const b of $$('[data-act="over"]'))b.title='Run a subroutine as one step (F6)';

const css=document.createElement('style');
css.textContent=`
#undobar{position:fixed;z-index:17;left:50%;transform:translateX(-50%);bottom:44px;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 10px 8px 16px;background:#1f2a22;color:#fff;border-radius:6px;box-shadow:0 6px 20px #0005;font-size:14px}
#undobar[hidden]{display:none}#undobar button{background:none;border:0;color:#bfe3ad;font-weight:600;padding:6px 10px}
#undobar button:last-child{color:#fff;font-size:18px;line-height:1}
body.ph #undobar{bottom:calc(150px + env(safe-area-inset-bottom))}
#exp .xf{margin-top:6px;font-size:12px;color:var(--dim)}
#msgs{max-height:132px!important}
#msgs .errgo{font:inherit;font-weight:600;color:inherit;background:none;border:0;padding:0 6px 0 0;min-height:0;text-decoration:underline;cursor:pointer}
#list1 .lerr{box-shadow:inset 4px 0 #c0392b;background:#c0392b26}
.dev .hx{margin-left:3px}
.dev .clash{margin:8px 0 0;padding:6px 8px;border-left:4px solid #b87400;background:#ffb30026;font-size:13px}
@media print{#undobar{display:none}}
`;
document.head.append(css);

/* Draw again, so changes made by this file show at once */
if(app.ws==='lab'){buildLab();drawLab()}
drawGutter();drawPane(true);render();

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  const src=['        ORG 2000H','start:  NOP','list:   DB 01H,02H,03H,04H,05H'].join(NL);
  for(const id of['z80','i8085']){
    ok(`${CHIPS[id].name}: data can be changed without a warning, instructions cannot`,()=>{
      const s=codeBytes(assemble(src,id));return s.has(0x2000)&&!s.has(0x2001)&&s.size===1;
    });
    ok(`${CHIPS[id].name}: a line with an error shows no machine code`,()=>{
      const op=id==='z80'?'LD A,':'MVI A,';
      return['ZZZ','1FFH'].every(v=>{const a=assemble('        '+op+v,id);return a.errs.length===1&&a.lines.every(L=>!L.bytes.length)});
    });
  }
  ok('Export: listing and binary match the program',()=>{
    const a=assemble(src,'z80'),b=binary(a),t=listing(a,'z80');
    return b.lo===0x2000&&[...b.data].join()==='0,1,2,3,4,5'&&/2001\s+01 02 03 04/.test(t)&&/2005\s+05/.test(t)&&t.includes('6 bytes, 0 errors');
  });
  ok('Flags: the note appears only for undocumented bits',()=>hiddenOnly(0,8)&&hiddenOnly(0x20,0)&&!hiddenOnly(0,0x48)&&!hiddenOnly(0,0));
  ok('Errors: a line number finds the right text',()=>{
    const t=['NOP','BAD LINE','HALT'].join(NL),r=lineRange(t,1);
    return t.slice(r[0],r[1])==='BAD LINE'&&lineRange(t,3)===null;
  });
  ok('Lab: devices that share a port are found',()=>{
    const d=[{t:'lcd',p:0x20},{t:'leds',p:0x21},{t:'leds',p:0},{t:'console',p:0x10,q:0x11}];
    return sharing(d,0).length===1&&sharing(d,1).length===1&&sharing(d,2).length===0&&sharing(d,3).length===0;
  });
  ok('Disassembly tab is shown',()=>!!$('#ptabs [data-act="tab:dis"]'));
  ok('Run menu shows F6 for Step over',()=>MENU.Run().some(r=>r&&r[0]==='Step over'&&r[1]==='F6'));
  return out;
};
}
/* END OF POLISH.JS */
