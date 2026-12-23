'use strict';
/* MicroTwin lab report and extra slow speed. Copyright (c) 2026 Henry Wambua. MIT licence. */

/* ===== Extra slow ===== */
{
  const pace=[1,3000];
  Object.defineProperty(pace,1,{get:()=>app.ws==='cpu'&&motion()?Math.max(3000,cycles(app.last,cpu.z).length*1350+700):3000});
  SPEED[5]=pace;
}
$('#speed').insertAdjacentHTML('afterbegin','<option value="5">Extra slow</option>');
$('#speed').addEventListener('change',()=>{if(app.run){clearTimeout(app.timer);tick()}});
let slowSeen=null;
const renderSlow=render;
render=function(){
  renderSlow();
  if(!app.run||$('#speed').value!=='5'||!app.last||app.last===slowSeen)return;
  slowSeen=app.last;if(!motion())return;
  $$('#right .fld.chg').forEach(e=>e.animate([{boxShadow:'0 0 0 4px #4a90c8'},{boxShadow:'0 0 0 0 rgba(74,144,200,0)'}],{duration:900,easing:'ease-out'}));
  if(app.ws==='cpu'){app.cyc=0;playCycles();drawLA(true)}
};

/* ===== Saved report details ===== */
function normRep(x){
  if(!x||typeof x!=='object')return null;
  const s=(v,n)=>String(v===undefined||v===null?'':v).trim().slice(0,n);
  const m=(Array.isArray(x.members)?x.members:[]).slice(0,12).map(p=>({n:s(p&&p.n,80),r:s(p&&p.r,40)}));
  return{mode:x.mode==='group'?'group':'single',members:m.length?m:[{n:'',r:''}],inst:s(x.inst,100),dept:s(x.dept,100),course:s(x.course,100),year:s(x.year,30),unit:s(x.unit,100),t:+x.t||0};
}
const normMoreR=normMore,mergeMoreR=mergeMore;
normMore=function(x){const o=normMoreR(x),r=normRep(x&&x.rep);if(r)o.rep=r;return o};
mergeMore=function(a,b){
  const o=mergeMoreR(a,b),r=a.rep&&b.rep?(b.rep.t>a.rep.t?b.rep:a.rep):a.rep||b.rep;
  if(r)o.rep=normRep(r);return o;
};
more=readMore();
const repPeople=r=>r.mode==='group'?r.members.filter(p=>p.n||p.r):r.members.slice(0,1);
const repReady=r=>{if(!r)return false;const p=repPeople(r);return p.length>0&&p.every(q=>q.n&&q.r)};

let repTmp=null,repDraft={};
try{repDraft=JSON.parse(sessionStorage.getItem('microtwin-report'))||{}}catch(e){}
const DETAILS=[['inst','Institution','Optional'],['dept','Department',''],['course','Course','For example, BSc Physics'],['year','Year of study','For example, 4'],['unit','Unit','SPH 2411: Microprocessor-based Systems']];

/* ===== Dialog: details ===== */
function repEdit(keep){
  if(!keep)repTmp=normRep(more.rep||{});
  const r=repTmp,g=r.mode==='group',L=g?r.members:r.members.slice(0,1);
  dialog(`<div class="rep"><h3>Report details</h3><p class="dim">${moreKey===GUEST?'Saved in this browser':'Saved to your account'}, so you only enter them once.</p>
  <div class="row" role="radiogroup" aria-label="Report type"><label><input type="radio" name="rmode" value="single" data-set="repmode" ${g?'':'checked'}> Individual</label><label><input type="radio" name="rmode" value="group" data-set="repmode" ${g?'checked':''}> Group</label></div>
  <div class="rpeople">${L.map((p,i)=>`<div class="rperson"><input class="rn" value="${esc(p.n)}" placeholder="Full name" aria-label="Name ${i+1}"><input class="rr" value="${esc(p.r)}" placeholder="Registration number" aria-label="Registration number ${i+1}">${g?`<button data-act="repdel:${i}" ${L.length<2?'disabled':''}>Remove</button>`:''}</div>`).join('')}</div>
  ${g&&L.length<12?'<button data-act="repadd">Add member</button>':''}
  <div class="rform">${DETAILS.map(([k,n,h])=>`<label for="rd-${k}">${n}</label><input id="rd-${k}" value="${esc(r[k])}" placeholder="${esc(h)}">`).join('')}</div>
  <p id="rmsg" class="bad" role="status"></p><div class="row"><button class="go" data-act="repsave">Save and continue</button>${more.rep?'<button data-act="repclear">Clear details</button>':''}</div></div>`);
}
function repRead(){
  const n=$$('#dlg .rn'),r=$$('#dlg .rr');if(!n.length)return;
  n.forEach((e,i)=>{repTmp.members[i]={n:e.value,r:r[i].value}});
  for(const[k]of DETAILS)repTmp[k]=$('#rd-'+k).value;
}
SET.repmode=v=>{repRead();repTmp.mode=v;if(v==='group'&&repTmp.members.length<2)repTmp.members.push({n:'',r:''});repEdit(true)};
ACT.repadd=()=>{repRead();repTmp.members.push({n:'',r:''});repEdit(true);const n=$$('#dlg .rn');n[n.length-1].focus()};
ACT.repdel=i=>{repRead();repTmp.members.splice(+i,1);repEdit(true)};
ACT.repsave=()=>{
  repRead();const r=normRep(repTmp);
  if(!repReady(r)){$('#rmsg').textContent=r.mode==='group'?'Enter a name and registration number for each member.':'Enter your name and registration number.';return}
  if(r.mode==='group')r.members=repPeople(r);
  r.t=Date.now();more.rep=r;saveMore();repConfirm();
};
ACT.repclear=()=>{if(!confirm('Clear the saved report details?'))return;more.rep=normRep({t:Date.now()});saveMore();repEdit()};
ACT.repedit=()=>{repKeep();repEdit()};

/* ===== Dialog: confirm and print ===== */
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function firstWrite(){
  for(const R of cpu.hist)if(R.ins&&R.w.length&&!/^(PUSH|CALL|RST|C(NZ|Z|NC|C|PO|PE|P|M))$/.test(R.ins.name))return h4(R.w[0][0]&0xFFF0);
  return'2050';
}
function repConfirm(){
  const r=more.rep,s=cpu.s,D=repDraft,note=app.asm.lines.find(L=>!L.text&&L.comment);
  const text=(id,n,h)=>`<label for="rx-${id}">${n}</label><textarea id="rx-${id}" rows="2" placeholder="${h}">${esc(D[id]||'')}</textarea>`;
  dialog(`<div class="rep"><h3>Lab report</h3>
  <div class="rsaved"><div>${repPeople(r).map(p=>`<div><b>${esc(p.n)}</b> <span class="dim">${esc(p.r)}</span></div>`).join('')}<div class="dim">${[r.course,r.year&&'Year '+r.year.replace(/^year\s*/i,''),r.dept,r.unit].filter(Boolean).map(esc).join(', ')}</div></div><button data-act="repedit">Edit details</button></div>
  ${s.N?'':'<p class="row"><span class="bad">The program has not been run, so there are no results yet.</span><button data-act="reprun">Run it now</button></p>'}
  <div class="rform"><label for="rx-title">Title</label><input id="rx-title" value="${esc(D.title||(note?note.comment:''))}" placeholder="Addition of two 8-bit numbers"><label for="rx-date">Date</label><input id="rx-date" type="date" value="${esc(D.date||today())}">
  ${text('aim','Aim','Optional')}${text('disc','Discussion','Optional')}${text('conc','Conclusion','Optional')}
  <label for="rx-mem">Memory from</label><span class="row"><input id="rx-mem" class="short mono" value="${esc(D.mem||firstWrite())}"><label><input type="checkbox" id="rx-sm" ${D.sm===false?'':'checked'}> Include memory</label><label><input type="checkbox" id="rx-fl" ${D.fl===false?'':'checked'}> Include flowchart</label></span></div>
  <p class="dim">In the print window, choose Save as PDF and turn off "Headers and footers".</p><p id="rmsg" class="bad" role="status"></p><div class="row"><button class="go" data-act="repprint">Create PDF</button></div></div>`);
}
function repKeep(){
  if(!$('#rx-title'))return;
  for(const k of['title','date','aim','disc','conc','mem'])repDraft[k]=$('#rx-'+k).value;
  repDraft.sm=$('#rx-sm').checked;repDraft.fl=$('#rx-fl').checked;
  try{sessionStorage.setItem('microtwin-report',JSON.stringify(repDraft))}catch(e){}
}
$('#dlg').addEventListener('input',repKeep);
$('#dlg').addEventListener('change',repKeep);
ACT.reprun=()=>{
  repKeep();if(!ready())return;
  let n=0;while(!cpu.s.halted&&n++<300000&&one());
  report();render();repConfirm();
  if(!cpu.s.halted)$('#rmsg').textContent='The program did not reach '+(cpu.z?'HALT':'HLT')+'. Check it before you print.';
};
labReport=function(){
  pause();render();
  if(app.stale&&!load())return;
  if(!app.asm.at.size){status('Write or open a program first.',true);return}
  if(repReady(more.rep))repConfirm();else repEdit();
};

/* ===== The printed page ===== */
function repPage(r,D){
  const s=cpu.s,z=cpu.z,P=repPeople(r),g=r.mode==='group';let no=0;
  const sec=(t,h,c)=>`<section class="${c||''}"><h2><span>${++no}</span>${t}</h2>${h}</section>`;
  const para=t=>t.trim().split(/\n+/).map(x=>`<p>${esc(x)}</p>`).join('');
  const date=new Date((D.date||today())+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const meta=[...(g?[]:[['Name',P[0].n],['Registration number',P[0].r]]),['Course',r.course],['Year of study',r.year],['Unit',r.unit],['Date',date],['Processor',`${cpu.ch.name} at ${mhz()} MHz`]].filter(x=>x[1]);
  let h=`<header><div>${[r.inst,r.dept].filter(Boolean).map(esc).join('<br>')}</div><div>Laboratory report</div></header><h1>${esc(D.title.trim()||'Laboratory report')}</h1>
  <dl>${meta.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  if(g)h+=`<table class="people"><thead><tr><th>No.</th><th>Group member</th><th>Registration number</th></tr></thead><tbody>${P.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.n)}</td><td>${esc(p.r)}</td></tr>`).join('')}</tbody></table>`;
  if(D.aim&&D.aim.trim())h+=sec('Aim',para(D.aim));
  const lines=app.asm.lines.filter(L=>L.text||L.label),notes=lines.some(L=>L.comment);
  h+=sec('Program',`<table class="prog"><thead><tr><th>Address</th><th>Machine code</th><th>Label</th><th>Instruction</th>${notes?'<th>Comment</th>':''}</tr></thead><tbody>${lines.map(L=>`<tr><td class="m">${L.addr===null?'':h4(L.addr)}</td><td class="m">${L.bytes.map(h2).join(' ')}</td><td class="m">${esc(L.label)}</td><td class="m">${esc(L.text)}</td>${notes?`<td>${esc(L.comment)}</td>`:''}</tr>`).join('')}</tbody></table>`);
  if(D.fl!==false){
    const f=flowchart(app.asm),m=f.match(/^<svg width="(\d+)" height="([\d.]+)"/);
    if(m){const w=Math.min(84,215*m[1]/m[2]);h+=sec('Flowchart',f.replace(/^<svg width="\d+" height="[\d.]+"/,`<svg viewBox="0 0 ${m[1]} ${m[2]}" style="width:${w.toFixed(1)}mm"`).replace('id="ar"','id="arp"').replace(/url\(#ar\)/g,'url(#arp)'),'whole flowc')}
  }
  if(s.N){
    const regs=['A','B','C','D','E','H','L'].map(k=>[k,h2(s[k])]).concat([['SP',h4(s.SP)],['PC',h4(s.PC)]],z&&(s.IX||s.IY)?[['IX',h4(s.IX)],['IY',h4(s.IY)]]:[]);
    const flags=cpu.ch.flags.filter(x=>x[2]!=='Undocumented').map(([b,n])=>[n,s.F>>b&1]);
    const grid=(t,a)=>`<h3>${t}</h3><table class="vals"><tr>${a.map(x=>`<th>${x[0]}</th>`).join('')}</tr><tr>${a.map(x=>`<td class="m">${x[1]}</td>`).join('')}</tr></table>`;
    let q=`<div class="stats"><div><b>${s.halted?'Completed':'Not completed'}</b>Status</div><div><b>${s.N}</b>Instructions run</div><div><b>${s.T}</b>T-states</div><div><b>${timeText(s.T)}</b>Execution time</div></div>${grid('Registers (hex)',regs)}${grid('Flags',flags)}`;
    if(D.sm!==false){
      const a0=Math.min(65472,(hexIn(D.mem||'2050',65535)||0)&0xFFF0);
      q+=`<h3>Memory (hex)</h3><table class="vals memo"><tr><th></th>${[...Array(16)].map((_,i)=>`<th>${i.toString(16).toUpperCase()}</th>`).join('')}</tr>${[0,1,2,3].map(i=>`<tr><th>${h4(a0+i*16)}</th>${[...cpu.mem.slice(a0+i*16,a0+i*16+16)].map(v=>`<td class="m ${v?'':'nil'}">${h2(v)}</td>`).join('')}</tr>`).join('')}</table>`;
    }
    h+=sec('Results',q,'whole');
  }
  if(D.disc&&D.disc.trim())h+=sec('Discussion',para(D.disc));
  if(D.conc&&D.conc.trim())h+=sec('Conclusion',para(D.conc));
  return h+'<footer>Assembled and simulated with MicroTwin, created by Henry Wambua.</footer>';
}
ACT.repprint=()=>{
  repKeep();
  if(!repDraft.title.trim()){$('#rmsg').textContent='Enter a title.';$('#rx-title').focus();return}
  if(repDraft.sm&&hexIn(repDraft.mem,65535)===null){$('#rmsg').textContent='Enter the memory address in hex, such as 2050.';return}
  const old=document.title,who=more.rep.mode==='group'?'Group':repPeople(more.rep)[0].n;
  $('#report').innerHTML=repPage(more.rep,repDraft);$('#dlg').close();
  document.title=`Lab report - ${repDraft.title} - ${who}`.replace(/[\\/:*?"<>|]+/g,' ');
  addEventListener('afterprint',()=>{document.title=old},{once:true});
  setTimeout(()=>window.print(),80);
};

/* ===== Styles ===== */
{
  const st=document.createElement('style');
  st.textContent=`
.rep{display:grid;gap:12px}.rep h3,.rep p{margin:0}
.rpeople{display:grid;gap:5px}
.rperson{display:grid;grid-template-columns:1.4fr 1fr auto;gap:5px}
.rform{display:grid;grid-template-columns:120px 1fr;gap:6px 10px;align-items:center}
.rform textarea{resize:vertical;width:100%}
.rsaved{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;background:var(--field);border:1px solid var(--edge);padding:8px 10px}
.rep .go{background:var(--sel);font-weight:600}
@page{size:A4;margin:18mm 18mm 20mm;@bottom-right{content:"Page " counter(page) " of " counter(pages);font:8.5pt "Segoe UI",Arial,sans-serif;color:#666}}
@media print{
body,body.large{zoom:1!important}
#report{--ink:#111;--dim:#555;--field:#fff;--box:#fff;color:#111!important;font:10.5pt/1.5 "Segoe UI",Calibri,Arial,sans-serif!important}
#report header{display:flex;justify-content:space-between;gap:10mm;font-size:9.5pt;color:#555}
#report header div:last-child{white-space:nowrap}
#report h1{font-size:22pt;font-weight:600;line-height:1.2;letter-spacing:-.2pt;margin:9mm 0 6mm}
#report dl{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm 10mm;margin:0;padding:5mm 0;border-top:1.2pt solid #111;border-bottom:.5pt solid #bbb}
#report dt{font-size:8.5pt;color:#666}#report dd{margin:0}
#report section{margin-top:8mm}
#report .whole{break-inside:avoid}
#report h2{font-size:13pt;font-weight:600;margin:0 0 3mm;break-after:avoid}
#report h2 span{display:inline-block;width:8mm;color:#5f7d52}
#report h3{font-size:9pt;font-weight:600;color:#555;margin:5mm 0 1.5mm;break-after:avoid}
#report p{margin:0 0 2mm;max-width:155mm}
#report table{width:100%;border-collapse:collapse;font-size:9.5pt!important}
#report thead{display:table-header-group}
#report tr{break-inside:avoid}
#report th{font-size:8.5pt;font-weight:600;color:#555!important;padding:1.2mm 2mm 1.2mm 0}
#report td{padding:1.1mm 2mm 1.1mm 0;border-bottom:.4pt solid #ddd;vertical-align:top}
#report thead th{border-bottom:.8pt solid #111}
#report .people{margin-top:6mm}
#report .people th:first-child{width:14mm}
#report .m{font-family:Consolas,Menlo,monospace;font-size:9.5pt}
#report .prog td:nth-child(-n+4){white-space:nowrap}
#report .vals th,#report .vals td{text-align:center;padding:1.1mm 0;border:.4pt solid #ccc}
#report .vals th{background:none}
#report .memo th:first-child{font-family:Consolas,Menlo,monospace}
#report .memo th,#report .memo td{border:0;border-bottom:.4pt solid #ddd}
#report .nil{color:#aaa!important}
#report .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;font-size:8.5pt;color:#666}
#report .stats b{display:block;font-size:13pt;font-weight:600;color:#111}
#report .flowc svg{display:block;margin:0 auto;height:auto}
#report footer{margin-top:10mm;padding-top:2.5mm;border-top:.4pt solid #ccc;font-size:8.5pt;color:#777}
}`;
  document.head.append(st);
}
const selfTestR=selfTest;
selfTest=function(){
  const out=selfTestR(),a=normMore({rep:{members:[{n:'A',r:'1'}],t:1}}),b=normMore({rep:{members:[{n:'B',r:'2'}],t:2}});
  out.push(['Report details: the newest version is kept',mergeMore(a,b).rep.members[0].n==='B'&&mergeMore(b,a).rep.members[0].n==='B']);
  return out;
};
