/* MicroTwin: details.js
   Small corrections to messages, spacing and what is shown after an error.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
document.head.insertAdjacentHTML('beforeend',`<style>
#nbar#nbar#nbar{position:sticky;top:auto!important;right:auto;bottom:0;left:auto;flex:none;width:auto;max-width:none!important;margin:0;border-width:1px 0 0 4px;box-shadow:none}
body.ph #nbar#nbar#nbar{order:1;left:auto;right:auto}
#pane.oldmem table{opacity:.45}
#pane .oldnote{margin:0 0 8px;padding:7px 10px;background:var(--field);border:1px solid var(--edge);border-left:4px solid var(--on)}
#dlg .row.withclose{align-items:center}
#dlg .row.withclose form[method=dialog]{margin:0 0 0 auto!important}
</style>`);

/* 1. Messages have their own strip above the status bar, so they cover nothing. */
const strip=$('#nbar'),statusBar=$('#status');
if(strip&&statusBar)statusBar.before(strip);

/* 2. After an error, say that the bytes in memory are from the last working program. */
let worked={};
const worksNow=()=>!app.stale&&app.asm.used.size>0;
function oldBytes(){
  const p=$('#pane');
  if(!p)return;
  const on=app.tab==='mem'&&app.stale&&app.asm.errs.length>0&&!!worked[app.id];
  const note=p.querySelector('.oldnote');
  p.classList.toggle('oldmem',on);
  if(!on){if(note)note.remove();return}
  if(note)return;
  const n=document.createElement('p');
  n.className='oldnote';
  n.textContent='These bytes are from your last working program. Correct the code to update them.';
  p.prepend(n);
}
const drawPaneD=drawPane;
drawPane=function(...a){
  const r=drawPaneD(...a);
  oldBytes();
  return r;
};
const loadD=load;
load=function(...a){
  const ok=loadD(...a);
  if(worksNow())worked[app.id]=true;
  oldBytes();
  return ok;
};
const chipD=ACT.chip;
ACT.chip=function(...a){
  if(a[0]!==app.id)worked={};
  return chipD.apply(this,a);
};

/* 3. A message from a panel goes away when the student opens another tab. */
let inPane=false,paneMessage=false;
document.addEventListener('click',e=>{
  inPane=!!(e.target.closest&&e.target.closest('#pane'));
  setTimeout(()=>{inPane=false},0);
},true);

/* 5. One byte, not "1 bytes". */
const oneByte=t=>t.replace(/^1 bytes\b/,'1 byte');
const statusD=status;
status=function(t,bad,...a){
  const r=statusD(t,bad,...a);
  if(t)paneMessage=!!bad&&inPane;
  const m=$('#stmsg');
  if(m&&/^1 bytes\b/.test(m.textContent))m.textContent=oneByte(m.textContent);
  return r;
};
const tabD=ACT.tab;
ACT.tab=function(...a){
  if(paneMessage){paneMessage=false;status('')}
  return tabD.apply(this,a);
};

/* 4. A line with an error shows no address, bytes or timing. */
const drawGutterD=drawGutter;
drawGutter=function(...a){
  const r=drawGutterD(...a),g=$('#gut');
  for(const e of app.asm.errs){
    const row=g.querySelector(`[data-line="${e.i}"]`);
    if(row)for(const i of[2,3,4])if(row.children[i])row.children[i].textContent='';
  }
  return r;
};

/* 6. Lift the bus names, so the moving value does not cover them. */
function lift(){
  for(const t of document.querySelectorAll('#path svg.mv text.ml[x="350"]')){
    if(t.dataset.up)continue;
    t.dataset.up='1';
    t.setAttribute('y',String(+t.getAttribute('y')-7));
  }
}
const picture=$('#path');
if(picture)new MutationObserver(lift).observe(picture,{childList:true,subtree:true});
lift();

/* 7. In a lesson, line up the Instruction heading with the instructions. */
function indentOf(lines){
  const n=lines.map(s=>/^ +(?=\S)/.exec(s)).filter(Boolean).map(m=>m[0].length);
  return n.length?Math.min(...n):0;
}
function headings(){
  for(const table of document.querySelectorAll('#ws-learn .colist')){
    const h=[...table.querySelectorAll('th,thead td')].find(x=>x.textContent.trim()==='Instruction');
    if(!h||h.dataset.lined)continue;
    const cells=[...table.querySelectorAll('tr')].map(r=>r.lastElementChild).filter(c=>c&&c!==h&&c.tagName==='TD');
    if(!cells.length)continue;
    const c=getComputedStyle(cells[0]);
    h.dataset.lined='1';
    h.style.fontFamily=c.fontFamily;
    h.style.fontSize=c.fontSize;
    h.style.textAlign='left';
    h.style.paddingLeft=`calc(${c.paddingLeft} + ${indentOf(cells.map(x=>x.textContent))}ch)`;
  }
}
const learn=$('#ws-learn');
if(learn)new MutationObserver(headings).observe(learn,{childList:true,subtree:true});

/* 8. In the lab report window, Close sits on the same line as Save. */
const box=$('#dlg');
new MutationObserver(()=>{
  const save=box.querySelector('[data-act="repsave"]'),close=box.querySelector('form[method=dialog]');
  const row=save&&save.closest('.row');
  if(!row||!close||row.contains(close)||close.contains(row))return;
  row.classList.add('withclose');
  row.append(close);
}).observe(box,{childList:true});

if(worksNow())worked[app.id]=true;
drawGutter();

const selfTestD=selfTest;
selfTest=function(){
  const r=selfTestD();
  r.push(['Details: byte counts and headings are right',
    oneByte('1 bytes assembled.')==='1 byte assembled.'&&oneByte('11 bytes assembled.')==='11 bytes assembled.'
    &&indentOf(['        LD A,05H','LOOP:   DEC B','        HALT'])===8&&indentOf(['HALT'])===0]);
  return r;
};
}
/* END OF DETAILS.JS */
