'use strict';
/* MicroTwin touch: typing on a phone, live values, Lab guide line, phone finish. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const B=document.body,ROOT=document.documentElement,NL=String.fromCharCode(10);
const on=()=>B.classList.contains('ph'),INFO=(window.GUIDES&&window.GUIDES.INFO)||{};
const css=document.createElement('style');
css.textContent=`
:root{color-scheme:light;--acc:#2f6b3c}
[data-theme=dark]{color-scheme:dark;scrollbar-color:#66766b #1f2622;--acc:#a5d391}
#tybar,#cmphead{display:none}
#dlg:focus,#msheet:focus{outline:0}
/* long windows: title and Close stay at the top */
#dlg .dtop{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;background:var(--box);border-bottom:1px solid var(--edge)}
#dlg .dtop>:first-child{flex:1;min-width:0;margin:0}
#dlg .dtop button{flex:none}
#spnote,#pfnote{margin:0 0 10px;padding:8px 10px;border-radius:4px;line-height:1.45}
#spnote{background:var(--peach)}#pfnote{margin:0;padding:4px 0}
#pane .prof .tot td{border-top:1px solid var(--edge);padding-top:6px;font-weight:600}
/* lesson table headings */
#ws-learn .colist th{padding:4px 8px;font-size:12px;border-bottom:1px solid var(--edge);white-space:nowrap}
/* quiz answers: the tick is drawn, so it does not depend on the phone's fonts */
#ws-learn .coq button.right{background:#d3edc8;color:#143018;border-color:#3f7d46;font-weight:600}
#ws-learn .coq button.wrong{background:#f8d0d0;color:#4a0f0f;border-color:#a33a3a;font-weight:600}
[data-theme=dark] #ws-learn .coq button.right{background:#24512c;color:#e3f5df;border-color:#6fb57c}
[data-theme=dark] #ws-learn .coq button.wrong{background:#5e2626;color:#ffe3e3;border-color:#c97070}
#ws-learn .coq button.right::before{content:"";display:inline-block;width:5px;height:11px;margin:0 11px 1px 4px;border:solid currentColor;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}
#ws-learn .coq button.wrong::before{content:"\\00d7";display:inline-block;width:20px;font-size:19px;line-height:1;font-weight:700}
/* Lab guide line */
#gline{flex:none;display:flex;align-items:center;gap:12px;padding:8px 12px;background:var(--box);border:1px solid var(--edge);border-left:4px solid var(--acc);border-radius:4px}
#gline p{flex:1;min-width:0;margin:0;line-height:1.45}
#gline button{flex:none}
@media print{#gline{display:none}}
@media screen{
/* the page itself keeps one column, whatever opens or closes */
body.ph{display:flex!important;flex-direction:column;margin:0!important;gap:0!important}
/* typing view */
body.ph.ty #tybar{display:block;order:-1;flex:none;width:100%;max-width:100vw;background:var(--menu);border-bottom:1px solid var(--edge);padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 6px max(12px,env(safe-area-inset-left))}
#tybar .r{display:flex;align-items:center;gap:8px}
#tyline{flex:1;min-width:0;font-size:15px;line-height:19px;font-weight:600;max-height:38px;overflow:hidden}
#tyline.bad{color:var(--err)}
body.ph #tybar .r button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;font-size:15px;font-weight:600}
body.ph #tycheck{background:#3f7d46;border-color:#2f6236;color:#fff}
body.ph #tytask{display:block;position:relative;width:100%;min-height:0;margin-top:4px;padding:5px 0;border:0;border-radius:0;background:none;text-align:left;font-size:14px;font-weight:400;line-height:19px;max-height:67px;overflow:hidden;white-space:normal;overflow-wrap:break-word}
#tytask.more::after{content:"Show all";position:absolute;right:0;bottom:5px;padding-left:30px;background:linear-gradient(90deg,transparent,var(--menu) 24px);color:var(--acc);font-weight:600;text-decoration:underline}
body.ph #tytask[aria-expanded=true]{max-height:30vh;overflow:auto}
#tytask.more[aria-expanded=true]::after{content:"Show less";position:static;margin-left:8px;padding:0;background:none}
body.ph #tycheck[hidden],body.ph #tytask[hidden],body.ph.tylow #tytask{display:none}
body.ph.ty #menubar,body.ph.ty #msgs,body.ph.ty #pbar,body.ph.ty #phead,body.ph.ty #addhome,body.ph.ty #undobar,body.ph.ty #findbar{display:none!important}
body.ph.ty #work{padding:0!important;gap:0!important}
body.ph.ty #ws-code{gap:0!important}
body.ph.ty #ws-code.on{display:flex!important;flex-direction:column}
body.ph.ty #ws-code #editor{flex:1 1 0!important;width:100%;min-height:0!important;border-width:0;border-radius:0}
body.ph.tv #work{visibility:hidden}
body.ph.tv textarea.tyf{visibility:visible;position:fixed!important;z-index:14;left:0!important;right:0!important;top:var(--tyt)!important;width:100%!important;height:var(--tyh)!important;min-height:0!important;max-height:none!important;margin:0!important;padding:8px 12px!important;border:0!important;border-radius:0!important;outline:0;box-sizing:border-box;resize:none!important;background:var(--field);color:var(--ink);font-size:16px!important;line-height:24px!important}
/* coding keys: all of them in view, two rows of eight */
body.ph.ty #mkeys{display:grid!important;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;flex:none;padding:5px 6px;overflow:visible}
body.ph.ty #mkeys button{width:100%;min-width:0;min-height:40px;height:40px;padding:0;border-radius:7px;font-size:14px}
body.ph.ty #mkeys [data-done]{display:none}
/* buttons, header, tabs */
body.ph button{-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
body.ph button:active:not(:disabled){filter:brightness(.92)}
body.ph #pcpu button,body.ph #mmenu,body.ph #mnow .links button{min-height:44px}
body.ph:not(.nor) #pbar{grid-template-columns:1fr 1fr 1.15fr 1.25fr}
body.ph #pbar button{min-width:0;padding:0 4px;font-size:16px}
body.ph #preset{background:none}
body.ph #tabs button[aria-selected=true]{color:var(--acc);border-top-color:var(--acc);font-weight:700}
/* short messages sit over the title bar, never over the work */
body.ph #ptoast{top:calc(8px + env(safe-area-inset-top));bottom:auto}
body.ph.ty #ptoast{top:calc(var(--mbh,56px) + 8px)}
/* Undo has its own row, so it covers nothing */
body.ph #undobar{position:static;order:1;flex:none;transform:none;max-width:none;margin:6px 10px 0}
body.ph #undobar span{flex:1;min-width:0}
body.ph #msgs .errgo{min-height:44px;padding:0 12px 0 0}
/* live values */
body.ph #mnow .live{display:grid;grid-template-columns:1fr 1fr 1.5fr repeat(4,.8fr);margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid var(--edge);text-align:center}
#mnow .live span{display:grid;border-radius:6px}
#mnow .live small{font-size:12px;line-height:16px;color:var(--dim)}
#mnow .live b{font:600 16px/20px Consolas,Menlo,monospace}
#mnow .live .chg{background:var(--cur)}
/* memory tabs: two rows, all of them in view */
body.ph #ptabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;overflow:visible;border-bottom:0;padding-bottom:6px;flex:none}
body.ph #ptabs button{min-width:0;padding:0 2px;font-size:13px;border:1px solid var(--edge);border-radius:8px}
body.ph #pane{border-top:1px solid var(--edge);border-radius:8px}
body.ph #pane label{display:inline-flex;align-items:center;gap:8px;min-height:44px}
body.ph #pane input[type=checkbox]{width:22px;height:22px;margin:0}
body.ph #pane button{min-width:44px}
body.ph #pane .m8 th:first-child{width:44px;padding:0 2px}
body.ph #pane .prof{width:100%}
body.ph #pane .prof .mono{overflow-wrap:anywhere}
/* Lab */
body.ph #gline{border-radius:8px}
body.ph #ws-lab .bits.touch{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 6px}
body.ph #ws-lab .bits.touch .bit{display:grid;justify-items:stretch;text-align:center;width:auto;margin:0}
body.ph #ws-lab .bits.touch .tog{width:100%;min-width:44px;min-height:44px;height:auto;border-radius:8px;font-size:17px}
/* Lab, Edit: the setup list and Done on one row, adding a device on the next */
body.ph[data-ed="1"] #ws-lab .benchr>.row{align-items:flex-end;gap:8px 6px}
body.ph[data-ed="1"] #ws-lab .benchr>.row>*{order:5}
body.ph[data-ed="1"] #ws-lab .benchr>.row>.sect{display:none}
body.ph[data-ed="1"] #ws-lab .benchr>.row>label{order:1;display:block;flex:1 1 calc(100% - 96px)}
body.ph[data-ed="1"] #ws-lab .benchr>.row>label select{display:block;margin-top:2px}
body.ph[data-ed="1"] #ws-lab .benchr>.row>#ped{order:2;flex:0 0 84px;padding:0 6px}
body.ph[data-ed="1"] #ws-lab .benchr>.row>#newdev{order:3;flex:1 1 0;min-width:140px}
body.ph[data-ed="1"] #ws-lab .benchr>.row>[data-act=devadd]{order:4;flex:none}
/* lessons: the highlight fills the row, and the buttons line up */
body.ph .colist tbody{display:table;width:100%}
body.ph .colist td:last-child,body.ph .colist th:last-child{width:100%}
body.ph #ws-learn .cobtns{display:grid;grid-template-columns:1fr 1fr;gap:8px}
body.ph #ws-learn .cobtns button{min-width:0;margin:0;padding:0 6px;border-radius:8px}
body.ph #ws-learn .cobtns [data-act=cocheck]{grid-column:1/-1;min-height:48px;font-size:16px;font-weight:600}
/* Lab report: every box has the same width */
body.ph .rperson>:last-child:not(button){grid-column:1/-1}
/* Tutorial: always fits, with its buttons in view */
body.ph #tour.guide{max-height:62vh;overflow:auto;overscroll-behavior:contain;border-radius:12px}
body.ph #tour.guide .gnav{position:sticky;bottom:0;background:var(--menu);padding:8px 0 2px}
/* Compare */
body.ph #cmphead{display:flex;flex:none;align-items:center;justify-content:space-between;gap:12px}
#cmphead b{font-size:17px}
/* menu slides up from the bottom */
body.ph #msheet{left:0;right:0;width:100%;max-width:640px;margin:auto auto 0;border-width:1px 0 0;border-radius:16px 16px 0 0;max-height:calc(var(--vvh,100dvh) - 36px);padding-bottom:calc(16px + env(safe-area-inset-bottom));overscroll-behavior:contain}
}
@media screen and (min-height:501px){body.ph button,body.ph select{min-height:44px}}
@media screen and (max-height:500px){
body.ph #pcpu button,body.ph #mmenu,body.ph #mnow .links button{min-height:36px}
}
/* sideways phones: the coding keys fit in one row */
@media screen and (min-width:560px){
body.ph.ty #mkeys{grid-template-columns:repeat(16,minmax(0,1fr))}
body.ph.ty #mkeys button{font-size:13px;min-height:36px;height:36px}
body.ph #tybar .r button{min-height:38px}
}
@media screen and (max-width:380px){
body.ph #pcpu button{padding:0 10px}body.ph #mmenu{padding:0 12px}
body.ph #pane .m8{font-size:14px}
body.ph #pane .prof td,body.ph #pane .prof th{padding-left:3px;padding-right:3px;font-size:13px}
}
@media screen and (max-width:350px){
body.ph #brand svg{display:none}body.ph #ptabs button{font-size:12px}
body.ph.ty #mkeys button{font-size:13px}
}
@media (prefers-reduced-motion:no-preference){
body.ph #msheet[open]{animation:tyup .18s ease-out}
@keyframes tyup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
}`;
document.head.append(css);

/* Remove older rules that break phones:
   .kb        an unused terminal style with the same name as the "keyboard is open" mark on the page
   button:hover  colours that stay after a tap on a touch screen
   #tour      a phone rule that stopped the Tutorial from placing its own box */
const touchOnly=matchMedia('(hover:none)').matches;
function drop(list){
  for(let i=list.cssRules.length-1;i>=0;i--){
    const r=list.cssRules[i],s=r.selectorText;
    if(s!==undefined){if(/^\.kb(?![\w-])/.test(s)||s==='body.ph #tour'||(touchOnly&&/^button:hover/.test(s)))list.deleteRule(i)}
    else if(r.cssRules&&r.deleteRule)drop(r);
  }
}
for(const s of document.styleSheets){try{drop(s)}catch(e){}}

/* ===== Parts added to the page ===== */
B.insertAdjacentHTML('afterbegin','<div id="tybar"><div class="r"><span id="tyline"></span><button type="button" id="tycheck" hidden>Check</button><button type="button" id="tydone">Done</button></div><button type="button" id="tytask" aria-expanded="false" hidden></button></div>');
$('#pbar').insertAdjacentHTML('afterbegin','<button type="button" id="preset" data-act="reset">Reset</button>');

/* ===== Typing view: the line being typed always stays in view ===== */
const bar=$('#tybar'),lineBox=$('#tyline'),taskBox=$('#tytask'),checkBtn=$('#tycheck'),view=window.visualViewport;
let field=null,box=null,boxTop=0,idle=0,frame=0;
const typingIn=()=>{
  const a=document.activeElement;
  return on()&&B.classList.contains('kb')&&a&&a.tagName==='TEXTAREA'&&!a.readOnly&&!a.closest('dialog')?a:null;
};
const caretAt=t=>t.selectionDirection==='backward'?t.selectionStart:t.selectionEnd;
/* The new scroll position that shows a line of size s at p, in a box of size h scrolled to top. */
function seek(top,h,p,s,pad){
  if(p<top+pad)return Math.max(0,p-pad);
  if(p+s>top+h-pad)return p+s+pad-h;
  return top;
}
/* Browsers can push fixed parts out of place when the keyboard opens. Put them back. */
function settle(t){
  const d=document.scrollingElement;if(d&&d.scrollTop)d.scrollTop=0;
  for(let p=t.parentElement;p&&p!==ROOT;p=p.parentElement){
    if(!p.scrollTop&&!p.scrollLeft)continue;
    const c=getComputedStyle(p);
    if(p.scrollTop&&/hidden|clip/.test(c.overflowY))p.scrollTop=0;
    if(p.scrollLeft&&/hidden|clip/.test(c.overflowX))p.scrollLeft=0;
  }
}
function tops(){
  const y=$('#work').getBoundingClientRect().top-B.getBoundingClientRect().top;
  B.style.setProperty('--mbh',Math.max(0,Math.round(y))+'px');
}
const pen=document.createElement('canvas').getContext('2d');
function caret(){
  const t=field;if(!t||t.selectionStart!==t.selectionEnd)return;
  const c=getComputedStyle(t);if(!/^(pre|nowrap)$/.test(c.whiteSpace))return;
  const size=parseFloat(c.fontSize)||16,lh=parseFloat(c.lineHeight)||size*1.4;
  const before=t.value.slice(0,caretAt(t)).split(NL),h=t.clientHeight,w=t.clientWidth;
  const y=(parseFloat(c.paddingTop)||0)+(before.length-1)*lh;
  const top=seek(t.scrollTop,h,y,lh,Math.max(0,Math.min(lh,(h-lh)/2)));
  if(Math.abs(top-t.scrollTop)>1)t.scrollTop=top;
  if(!pen)return;
  const ts=parseInt(c.tabSize,10)||8;let col='';
  for(const ch of before[before.length-1])col+=ch==='\t'?' '.repeat(ts-col.length%ts):ch;
  pen.font=c.fontSize+' '+c.fontFamily;
  const cw=pen.measureText('0').width||size*.6,x=(parseFloat(c.paddingLeft)||0)+pen.measureText(col).width;
  const left=seek(t.scrollLeft,w,x,cw,Math.max(0,Math.min(cw*3,(w-cw)/2)));
  if(Math.abs(left-t.scrollLeft)>1)t.scrollLeft=left;
}
function lineText(){
  const t=field;if(!t)return;
  const n=t.value.slice(0,caretAt(t)).split(NL).length,all=t.value.split(NL).length;
  const name=t===ta||t.id==='cosrc'?'':(t.getAttribute('aria-label')||'').trim();
  lineBox.className='';lineBox.textContent=(name?name+', line ':'Line ')+n+' of '+all;
  clearTimeout(idle);
  if(t===ta)idle=setTimeout(()=>{
    const E=(app.asm&&app.asm.errs)||[];if(field!==ta||!E.length)return;
    const e=E.find(q=>q.i===n-1)||E[0];
    lineBox.className='bad';lineBox.textContent=`Line ${e.i+1}: ${e.m}`;
  },900);
}
/* A long task shows three lines and "Show all". */
function longTask(){
  if(taskBox.hidden||taskBox.getAttribute('aria-expanded')==='true')return;
  const more=taskBox.scrollHeight>taskBox.clientHeight+2;
  if(taskBox.classList.contains('more')!==more)taskBox.classList.toggle('more',more);
}
function place(){
  const t=field;if(!t)return;
  const low=!!view&&view.height<270;
  if(B.classList.contains('tylow')!==low)B.classList.toggle('tylow',low);
  longTask();
  if(t!==ta){
    const y=bar.getBoundingClientRect().bottom,k=$('#mkeys').getBoundingClientRect(),end=k.height?k.top:B.getBoundingClientRect().bottom;
    t.style.setProperty('--tyt',y+'px');t.style.setProperty('--tyh',Math.max(60,end-y)+'px');
  }
  settle(t);caret();
}
function enter(t){
  field=t;box=null;
  for(const a of['autocapitalize','autocorrect','autocomplete'])t.setAttribute(a,'off');
  const lesson=t.id==='cosrc',card=lesson&&t.closest('.cocard'),p=card&&card.querySelector('p');
  checkBtn.hidden=!lesson;
  taskBox.hidden=!p;taskBox.textContent=p?p.textContent:'';taskBox.className='';taskBox.setAttribute('aria-expanded','false');
  if(t!==ta){box=t.closest('.ws');boxTop=box?box.scrollTop:0;t.classList.add('tyf');B.classList.add('tv')}
  B.classList.add('ty');
  lineText();place();tops();
}
function leave(){
  const t=field,b=box;field=null;box=null;clearTimeout(idle);
  t.classList.remove('tyf');t.style.removeProperty('--tyt');t.style.removeProperty('--tyh');
  B.classList.remove('ty','tv','tylow');
  if(b&&b.isConnected)b.scrollTop=boxTop;
  for(const ms of[0,120,400])setTimeout(()=>{if(!field){settle(t.isConnected?t:ta);tops()}},ms);
}
function sync(){
  const t=typingIn();if(t===field)return;
  if(field)leave();
  if(t)enter(t);
}
const soon=()=>{if(field&&!frame)frame=requestAnimationFrame(()=>{frame=0;caret();lineText()})};
for(const n of['input','keyup','selectionchange'])document.addEventListener(n,soon);
for(const n of['focusin','focusout'])document.addEventListener(n,()=>{setTimeout(sync,0);setTimeout(sync,140)});
new MutationObserver(()=>{if(typingIn()!==field)sync()}).observe(B,{attributes:true,attributeFilter:['class']});
const moved=()=>requestAnimationFrame(()=>{sync();place()});
if(view){view.addEventListener('resize',moved);view.addEventListener('scroll',moved)}
addEventListener('resize',()=>setTimeout(tops,80));
bar.addEventListener('mousedown',e=>e.preventDefault());
$('#tydone').onclick=()=>{if(field){field.blur();sync()}};
taskBox.onclick=()=>{taskBox.setAttribute('aria-expanded',taskBox.getAttribute('aria-expanded')!=='true');taskBox.scrollTop=0;place()};
checkBtn.onclick=()=>{
  if(!field)return;
  field.blur();sync();ACT.cocheck();
  setTimeout(()=>{
    const E=$('#ws-learn'),r=E.querySelector('.cores[role=status]');
    if(r)E.scrollTop+=r.getBoundingClientRect().top-E.getBoundingClientRect().top-E.clientHeight/3;
  },450);
};

/* ===== Messages: one at a time, in plain words ===== */
const toast=$('#ptoast'),undo=$('#undobar');
const statusT=status;
status=function(t,isBad){statusT(t==='A value is missing.'?'Type a value first, for example 05H or 2000H.':t,isBad)};
if(undo){
  const one=()=>{if(on()&&!undo.hidden&&toast.classList.contains('show')&&!toast.classList.contains('bad'))toast.classList.remove('show')};
  new MutationObserver(one).observe(undo,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(one).observe(toast,{attributes:true,attributeFilter:['class']});
}
/* The message names the whole word that was typed (BAD1, not BAD) and says "an 8085". */
const assembleT=assemble;
assemble=function(...a){
  const A=assembleT(...a);
  for(const e of(A&&A.errs)||[]){
    const m=/^"([^"]+)" is not a (\S+) instruction\.$/.exec(e.m||'');if(!m)continue;
    const text=String(e.text||'').replace(/;.*$/,'').replace(/^\s*[\w.$?@]+\s*:/,''),w=/^\s*([A-Za-z][\w.]*)/.exec(text);
    const word=w&&w[1].toUpperCase().startsWith(m[1])?w[1].toUpperCase():m[1];
    e.m=`"${word}" is not ${m[2][0]==='8'?'an':'a'} ${m[2]} instruction.`;
  }
  return A;
};

/* ===== A, B, PC and flags under the editor ===== */
function live(){
  const m=$('#mnow');if(!on()||!m||!m.firstElementChild)return;
  let e=m.querySelector('.live');
  if(!e){m.insertAdjacentHTML('afterbegin','<div class="live"></div>');e=m.firstElementChild}
  const s=cpu.s,P=app.last&&app.last.before,z=app.id==='z80',cell=(n,v,c)=>`<span${c?' class="chg"':''}><small>${n}</small><b>${v}</b></span>`;
  e.innerHTML=cell('A',h2(s.A),P&&P.A!==s.A)+cell('B',h2(s.B),P&&P.B!==s.B)+cell('PC',h4(s.PC))
    +[[7,'S'],[6,'Z'],[2,z?'P/V':'P'],[0,z?'C':'CY']].map(([b,n])=>cell(n,s.F>>b&1,P&&(P.F>>b&1)!==(s.F>>b&1))).join('');
}

/* ===== Lab guide line ===== */
const PHONE={
  'Stack: PUSH and POP':'Tap Memory, then Stack. Press Step and watch it change.',
  'Subroutine: CALL and RET':'Tap Memory, then Stack. Press Step and watch it change.',
  'Count interrupts':{z80:'Press Run. Open System settings at the bottom of the Lab, then tap INT.',i8085:'Press Run. Open System settings at the bottom of the Lab, then tap RST 7.5.'}
};
for(const n in PHONE){
  const x=INFO[n];if(!x)continue;
  const desktop=x.todo;
  Object.defineProperty(x,'todo',{configurable:true,enumerable:true,get:()=>on()?PHONE[n]:desktop});
}
const todo=(x,id)=>typeof x.todo==='string'?x.todo:(x.todo||{})[id]||'';
function guideLine(){
  const L=$('#ws-lab');if(!L||!L.firstElementChild)return;
  const code=ta.value,e=EX.find(q=>q[app.id]===code),x=e&&INFO[e.n],g=$('#gline');
  if(!x||!x.devs||!x.devs.length){if(g)g.remove();return}
  const key=[e.n,app.id,on()].join('|');if(g&&g.dataset.k===key)return;
  if(g)g.remove();
  L.insertAdjacentHTML('afterbegin',`<div id="gline"><p><b>${esc(e.n)}.</b> ${esc(todo(x,app.id))}</p><button type="button" data-act="gshow">Guide</button></div>`);
  $('#gline').dataset.k=key;words($('#gline'));
}
const about=()=>MENU.Help().find(q=>q&&/^About this example/.test(q[0]));
ACT.gshow=()=>{const m=about();if(m)m[2]()};
const buildLabT=buildLab;
buildLab=function(){
  buildLabT();
  $$('#ws-lab .bits').forEach(b=>{if(b.querySelector('.tog'))b.classList.add('touch')});
  guideLine();
};

/* ===== Wording: Tap on phones, a useful empty Labels tab ===== */
function words(r){
  if(!r||!/lick|No labels\./.test(r.textContent))return;
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
    if(n.parentElement.closest('pre,code,textarea'))continue;
    let t=n.nodeValue;
    if(t.trim()==='No labels.')t='No labels yet. Start a line with a name and a colon, such as LOOP:, and it will be listed here.';
    if(on())t=t.replace(/(^|[^-\w])([Cc])lick(ing|ed|s)?\b/g,(m,p,c,e)=>p+(c==='C'?'T':'t')+({ing:'apping',ed:'apped',s:'aps'}[e]||'ap'));
    if(t!==n.nodeValue)n.nodeValue=t;
  }
}
for(const q of['#pane','#right','#dlg','#laread','#ws-learn','#ws-cmp','#tour']){
  const e=$(q);if(!e)continue;
  words(e);
  new MutationObserver(()=>{words(e);if(q==='#tour'&&on())e.scrollTop=0}).observe(e,{childList:true,subtree:true});
}

/* ===== Memory screen ===== */
const mviewT=ACT.mview;
ACT.mview=k=>{mviewT(k);tops()};
/* I/O ports: eight in a row on phones, the same as Memory */
function ports8(){
  const first=$('#pane td[data-p]'),t=first&&first.closest('table');if(!t||t.classList.contains('m8'))return;
  const cells=[...t.querySelectorAll('td[data-p]')],q=document.createElement('table');
  q.className='hex m8';
  q.innerHTML='<tr><th></th>'+[0,1,2,3,4,5,6,7].map(i=>`<th>${i}</th>`).join('')+'</tr>';
  const body=q.tBodies[0]||q;
  for(let i=0;i<cells.length;i+=8){
    const r=document.createElement('tr');r.innerHTML=`<th>${h2(+cells[i].dataset.p)}H</th>`;
    r.append(...cells.slice(i,i+8));body.append(r);
  }
  t.replaceWith(q);
}
/* Profile: a total row, or one clear sentence before anything has run */
function profile(){
  const t=$('#pane table');if(!t||t.classList.contains('prof'))return;
  let runs=0,time=0;
  for(const L of app.asm.lines)if(L.ins){runs+=cpu.cnt[L.addr]||0;time+=cpu.tm[L.addr]||0}
  if(!runs){t.insertAdjacentHTML('beforebegin','<p id="pfnote">Run the program to see how often each line runs and how long it takes.</p>');t.remove();return}
  t.classList.add('prof');
  (t.tBodies[0]||t).insertAdjacentHTML('beforeend',`<tr class="tot"><td></td><td>Total</td><td>${runs}</td><td>${time}</td><td>100%</td></tr>`);
}
function finish(){
  if(app.tab==='stack'&&cpu.s.SP===0&&!$('#spnote'))
    $('#pane').insertAdjacentHTML('afterbegin',`<p id="spnote">SP is 0000H. Set it before you use PUSH or CALL, for example ${app.id==='z80'?'LD':'LXI'} SP,2100H.</p>`);
  if(app.tab==='prof'&&app.asm&&app.asm.lines)profile();
  if(!on())return;
  if(app.tab==='ports')ports8();
  const w=$('#wt');if(w)w.placeholder='A, HL or 2050H';
}
/* Disassembly: show the program again once it has stopped */
let auto=false;
const ended=()=>{const A=app.asm;return !!(app.last&&A&&A.at&&Number.isInteger(A.start)&&!app.run&&(cpu.s.halted||!A.at.has(cpu.s.PC)))};
const drawPaneT=drawPane;
drawPane=function(force){
  if(app.tab==='dis'&&SET.disat&&ACT.dispc){
    if(!auto&&ended()){auto=true;drawPaneT(true);SET.disat(h4(app.asm.start));return}
    if(auto&&!ended()){auto=false;ACT.dispc();return}
  }
  drawPaneT(force);finish();
};

/* ===== Compare: a way back ===== */
function cmpHead(){
  const c=$('#ws-cmp');
  if(c&&c.firstElementChild&&!$('#cmphead'))c.insertAdjacentHTML('afterbegin','<div id="cmphead"><b>Compare both CPUs</b><button type="button" data-act="ws:code">Close</button></div>');
}
const buildCmpT=buildCmp;
buildCmp=function(...a){buildCmpT(...a);cmpHead()};
const wsT=ACT.ws;
ACT.ws=(...a)=>{
  wsT(...a);
  if(app.ws==='cmp')cmpHead();
  if(app.ws==='lab')guideLine();
  if(app.ws==='cpu')words($('#ws-cpu'));
  tops();
};

/* ===== Lessons: counts, table headings and button layout ===== */
const drawLearnT=drawLearn;
drawLearn=function(){
  drawLearnT();
  $$('#ws-learn .coside details').forEach(d=>{
    const s=[...d.querySelectorAll('summary .dim')].find(e=>/^\d+\/\d+$/.test(e.textContent.trim()));if(!s)return;
    const[done,all]=s.textContent.trim().split('/').map(Number),b=[...d.querySelectorAll('button')].pop();
    const r=b&&/review/i.test(b.textContent)?1:0,n=all-r;
    s.textContent=`${n} lesson${n===1?'':'s'}${r?' + review':''}${done?`, ${done} done`:''}`;
  });
  $$('#ws-learn table.colist').forEach(t=>{
    if(t.rows.length&&!t.querySelector('th'))t.rows[0].insertAdjacentHTML('beforebegin','<tr><th scope="col">Machine code</th><th scope="col">Instruction</th></tr>');
  });
  const c=$('#ws-learn [data-act=cocheck]');if(c)c.parentElement.classList.add('cobtns');
};

/* ===== Windows open at the top, and long ones keep Close in view ===== */
function closeTop(){
  const d=$('#dlg'),f=d.lastElementChild;
  if(!d.open||d.querySelector('.dtop')||!f||f.tagName!=='FORM'||f.getAttribute('method')!=='dialog'||f.textContent.trim()!=='Close')return;
  if(d.scrollHeight<=d.clientHeight+4)return;
  const c=getComputedStyle(d),h=d.firstElementChild,t=document.createElement('div');
  t.className='dtop';t.innerHTML='<span></span><button type="button">Close</button>';
  t.style.margin=`-${c.paddingTop} -${c.paddingRight} 10px -${c.paddingLeft}`;
  t.style.padding=`8px ${c.paddingRight} 8px ${c.paddingLeft}`;
  t.lastElementChild.onclick=()=>d.close();
  d.prepend(t);
  if(/^H[1-4]$/.test(h.tagName))t.firstElementChild.replaceWith(h);
  f.style.display='none';d.scrollTop=0;
}
const dialogT=dialog;
dialog=function(...a){const r=dialogT(...a);queueMicrotask(closeTop);return r};
function extra(){
  const h=$('#msheet .top b');if(!on()||!h||h.textContent!=='Menu'||!about())return;
  if(!EX.some(e=>e[app.id]===ta.value&&INFO[e.n]))return;
  const b=$$('#msheet .it').find(q=>/Examples$/.test(q.textContent.trim()));if(!b)return;
  b.insertAdjacentHTML('afterend','<button type="button" class="it"><span></span><span>About this example</span></button>');
  b.nextElementSibling.addEventListener('click',()=>{$('#msheet').close();ACT.gshow()});
}
for(const q of['#dlg','#msheet']){
  const d=$(q);if(!d)continue;
  const open=d.showModal.bind(d);
  d.showModal=()=>{
    open();if(q==='#msheet')extra();
    const a=document.activeElement;
    if(a&&a.tagName==='BUTTON'&&d.contains(a)&&d.scrollHeight>d.clientHeight+4){d.tabIndex=-1;d.focus({preventScroll:true})}
    d.scrollTop=0;
  };
}

/* ===== Phone status bar matches the app ===== */
const tone=$('meta[name=theme-color]'),tone0=tone&&tone.content;
function tint(){if(tone)tone.content=on()?getComputedStyle(ROOT).getPropertyValue('--menu').trim()||tone0:tone0}
new MutationObserver(tint).observe(ROOT,{attributes:true,attributeFilter:['data-theme']});

/* ===== Say once that offline use is ready ===== */
if('serviceWorker'in navigator&&'caches'in window&&/^https?:$/.test(location.protocol)){
  const KEY='microtwin-offline';let told=false;
  try{told=!!localStorage.getItem(KEY)}catch(e){}
  if(!told){
    let n=0;
    const look=setInterval(async()=>{
      if(told||++n>90){clearInterval(look);return}
      const i=$('#intro');if(i&&i.style.display!=='none')return;
      let ok=false;try{ok=!!(await caches.match(new URL('offline-ready',location.href).href))}catch(e){}
      if(!ok||told)return;
      told=true;clearInterval(look);try{localStorage.setItem(KEY,'1')}catch(e){}
      status('Ready. MicroTwin now works without internet.');
    },2000);
  }
}

/* ===== Start and tests ===== */
const renderT=render;
render=function(){
  renderT();
  if(app.ws==='code')live();else if(app.ws==='lab'&&!app.run)guideLine();
};
matchMedia('(max-width:920px), (max-height:500px) and (pointer:coarse)').addEventListener('change',()=>setTimeout(()=>{sync();tint();tops();drawPane(true)},60));
if(app.ws==='lab'){buildLab();drawLab()}
if(app.ws==='learn')drawLearn();
if(app.ws==='cmp')cmpHead();
render();drawPane(true);tint();tops();

/* Marks the page as "keyboard open" for a moment and checks that no part changes its layout. */
function keyboardIsQuiet(){
  const parts=[$('#gut'),...$$('#left>.ws')],look=()=>parts.map(e=>getComputedStyle(e).display).join();
  const had=B.classList.contains('kb');B.classList.remove('kb');
  const before=look();B.classList.add('kb');
  const after=look();if(!had)B.classList.remove('kb');
  return before===after;
}
const selfTestT=selfTest;
selfTest=function(){
  const out=selfTestT();
  out.push(['Phone typing: the typed line stays in view',[[0,0],[0,200],[300,200],[180,200]].every(([t,y])=>{const n=seek(t,100,y,20,20);return y>=n&&y+20<=n+100})]);
  out.push(['Phone typing: opening the keyboard does not break the layout',keyboardIsQuiet()]);
  out.push(['Phone finish: typing bar and Reset exist',['#tybar','#tyline','#tycheck','#tydone','#preset'].every(q=>$(q))]);
  out.push(['Lab guide line: every Lab example says what to do',EX.every(e=>{const x=INFO[e.n];return !x||!x.devs||!x.devs.length||['z80','i8085'].every(k=>todo(x,k))})]);
  out.push(['Unknown instruction: the message names the whole word',[['i8085','an 8085'],['z80','a Z80']].every(([id,n])=>assemble('BAD1',id).errs.some(e=>e.m===`"BAD1" is not ${n} instruction.`))]);
  return out;
};
}
/* END OF TOUCH.JS */
