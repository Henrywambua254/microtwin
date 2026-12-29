/* MicroTwin: finish.js
   Marks old instructions in Disassembly, shows full names in Signals, and tidies two rows.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const css=document.createElement('style');
css.textContent=`
#pane.olddis .distab,#pane.olddis .dishow{opacity:.45}
#pane .disnote{margin:0 0 8px;padding:7px 10px;background:var(--field);border:1px solid var(--edge);border-left:4px solid var(--on)}
#la text[data-full]{cursor:help}
body:not(.ph) .row>[data-act="coclear"]{margin-left:auto}
body:not(.ph) .rperson>.rr:last-child{grid-column:2/-1}`;
document.head.append(css);

/* ---- Disassembly: say when the instructions are from an earlier program ---- */
const isOld=(tab,stale,errors,worked)=>tab==='dis'&&!!stale&&errors>0&&!!worked;
const worksNow=()=>!app.stale&&!!app.asm&&app.asm.used.size>0;
let worked={};
if(worksNow())worked[app.id]=true;
function oldList(){
  const p=$('#pane');
  if(!p)return;
  const on=isOld(app.tab,app.stale,app.asm?app.asm.errs.length:0,worked[app.id]);
  p.querySelectorAll('.disnote').forEach(n=>n.remove());
  p.classList.toggle('olddis',on);
  if(!on)return;
  const n=document.createElement('p');
  n.className='disnote';
  n.textContent='These instructions are from your last working program. Correct the code to update them.';
  p.prepend(n);
}
const drawPaneF=drawPane;
drawPane=function(...a){const r=drawPaneF.apply(this,a);oldList();return r};
const loadF=load;
load=function(...a){
  const r=loadF.apply(this,a);
  if(worksNow())worked[app.id]=true;
  oldList();
  return r;
};
const chipF=ACT.chip;
ACT.chip=function(...a){if(a[0]!==app.id)worked={};return chipF.apply(this,a)};

/* ---- Signals: point at or tap a shortened name to see all of it ---- */
const fullNames=(shown,items)=>shown.map((s,i)=>shown.length===items.length&&s.endsWith('\u2026')?String(items[i].t):'');
if(typeof drawLA==='function'&&typeof LA!=='undefined'){
  const drawLAF=drawLA;
  drawLA=function(...a){
    const r=drawLAF.apply(this,a),la=$('#la');
    if(la){
      const t=[...la.querySelectorAll('svg text[y="14"]')].filter(x=>(x.getAttribute('style')||'').includes('11px'));
      fullNames(t.map(x=>x.textContent),LA.I||[]).forEach((name,i)=>{
        if(!name)return;
        const tip=document.createElementNS('http://www.w3.org/2000/svg','title');
        tip.textContent=name;
        t[i].dataset.full=name;
        t[i].append(tip);
      });
    }
    return r;
  };
  document.addEventListener('click',e=>{
    const t=e.target&&e.target.closest?e.target.closest('#la text[data-full]'):null;
    if(t)status('Instruction: '+t.dataset.full);
  },true);
}

const selfTestF=selfTest;
selfTest=function(){
  const r=selfTestF();
  r.push(['Disassembly marks instructions from an earlier program',isOld('dis',true,1,true)&&!isOld('dis',false,0,true)&&!isOld('dis',true,1,false)&&!isOld('mem',true,1,true)]);
  const n=fullNames(['ADD A\u2026','HLT'],[{t:'ADD A,B'},{t:'HLT'}]);
  r.push(['Signals can show a full instruction name',n[0]==='ADD A,B'&&n[1]==='']);
  return r;
};
}
/* END OF FINISH.JS */
