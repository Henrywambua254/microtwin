'use strict';
/* MicroTwin simple phone layout. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const B=document.body,on=()=>B.classList.contains('ph'),sheet=$('#msheet');
const css=document.createElement('style');
css.textContent=`
#pcpu,#phead,#pbar,#ltop,#ptoast,.pi{display:none}
@media screen{
body.ph #tools,body.ph #mseg,body.ph #tl,body.ph #status,body.ph #bAcc{display:none!important}
body.ph #menubar{padding-bottom:6px;gap:8px}
body.ph #brand{margin-right:auto;font-size:18px}
body.ph #pcpu{display:flex}
body.ph #pcpu button{min-height:38px;padding:0 13px;font-weight:600;border:1px solid var(--edge);background:var(--field);border-radius:0}
body.ph #pcpu button:first-child{border-radius:20px 0 0 20px;border-right:0}body.ph #pcpu button:last-child{border-radius:0 20px 20px 0}
body.ph #pcpu button[aria-pressed=true]{background:var(--sel)}
body.ph #mmenu{min-height:38px;border-radius:20px;padding:0 14px}
body.ph #work{padding-top:8px}
/* title bar for registers and data */
body.ph[data-m=b]:not(.nor) #phead,body.ph[data-m=c]:not(.nor) #phead{order:2;display:flex;align-items:center;gap:12px;padding:6px 10px 0}
#phead b{font-size:17px}#phead button{padding:0 16px}
/* main buttons */
body.ph:not(.nor) #pbar{order:5;display:grid;grid-template-columns:1fr 1.2fr 1.2fr;gap:8px;padding:8px 10px;background:var(--menu);border-top:1px solid var(--edge)}
body.ph #pbar button{min-height:50px;font-size:17px;font-weight:600;border-radius:8px}
body.ph #prun{background:#3f7d46;border-color:#2f6236;color:#fff}body.ph #prun.on{background:#a65a14;border-color:#87480f}
body.ph #pstep{background:var(--sel)}
body.ph.kb #pbar,body.ph.kb #phead{display:none!important}
/* result card */
body.ph #mnow{border-radius:8px;padding:10px 12px}
body.ph #mnow p{font-size:15px;line-height:21px;min-height:21px;margin:4px 0 8px;-webkit-line-clamp:3}
#mnow .diff{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}#mnow .diff span{background:var(--cur);border-radius:14px;padding:3px 11px;font:600 14px Consolas,Menlo,monospace}
#mnow .links{display:grid;grid-template-columns:1fr 1fr;gap:8px}#mnow .links button{min-height:38px;border-radius:8px;background:var(--field)}
body.ph #editor{border-radius:8px}
/* tabs */
body.ph #tabs{grid-template-columns:repeat(4,1fr)}
body.ph #tabs [data-act="ws:cmp"]{display:none}
body.ph #tabs button{display:grid;justify-items:center;align-content:center;gap:2px;min-height:56px}
body.ph .pi{display:block;width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
/* inside CPU */
body.ph #ws-cpu .pn{border-radius:8px;overflow:hidden}
body.ph #ws-cpu .pn>h4{display:flex;justify-content:space-between;align-items:center;min-height:46px;font-size:15px;cursor:pointer}
body.ph #ws-cpu .pn>h4::after{content:"\\2212";font-size:22px;font-weight:400}
body.ph #ws-cpu .pn.shut>h4::after{content:"+"}
body.ph #ws-cpu .pn.shut>.pb{height:0;min-height:0;max-height:0;padding-top:0;padding-bottom:0;overflow:hidden}
/* lab */
body.ph #ws-lab .bench>fieldset{display:none}
body.ph #ws-lab .benchr>.row{flex-wrap:wrap}
body.ph #ws-lab .benchr>.row label{margin:0!important;flex:1;min-width:0;font-size:13px;color:var(--dim)}
body.ph #ws-lab .benchr>.row [data-set=setup]{width:100%;color:var(--ink)}
body.ph #ped{align-self:flex-end}
body.ph:not([data-ed="1"]) #ws-lab .benchr>.row .sect,body.ph:not([data-ed="1"]) #newdev,body.ph:not([data-ed="1"]) #ws-lab [data-act=devadd],body.ph:not([data-ed="1"]) #ws-lab .dev>legend+.row{display:none}
body.ph #ws-lab .benchr>.sect{display:flex;justify-content:space-between;align-items:center;min-height:48px;padding:0 14px;background:var(--box);border:1px solid var(--edge);border-radius:8px;cursor:pointer;font-size:15px}
body.ph #ws-lab .benchr>.sect::after{content:"+";font-size:22px;font-weight:400}
body.ph[data-sys="1"] #ws-lab .benchr>.sect::after{content:"\\2212"}
body.ph:not([data-sys="1"]) #ws-lab .benchr>.sect+.cards{display:none}
body.ph #ws-lab fieldset{border-radius:8px}
/* learn */
body.ph #ltop{display:grid;grid-template-columns:1fr auto;gap:8px;flex:none}
body.ph #ltop select{width:100%;font-weight:600;border-radius:8px}body.ph #ltop button{border-radius:8px;padding:0 16px}
body.ph .coside{display:none;border-radius:8px}body.ph .coside.open{display:block}body.ph .coside.open+div{display:none}
body.ph #mless{display:none}
body.ph .cohead{margin-bottom:8px;gap:2px 10px}body.ph .cohead h2{font-size:22px}
body.ph .cocard{border-radius:8px;padding:14px}
.psteps{display:none}
body.ph .psteps{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px;margin:0 0 10px}
body.ph .psteps button{min-height:40px;padding:0;border:0;border-bottom:4px solid var(--edge);border-radius:0;background:none;font-size:14px}
body.ph .psteps button[aria-pressed=true]{border-bottom-color:#5f8a4c;font-weight:700}
body.ph .cocard.off{display:none}
body.ph .conav button{min-height:50px;border-radius:8px;font-size:16px}
/* message, menu, popup */
#ptoast{position:fixed;z-index:18;left:12px;right:12px;bottom:calc(136px + env(safe-area-inset-bottom));margin:0 auto;max-width:460px;background:#1f2a22;color:#fff;border-radius:8px;padding:12px 16px;font-size:15px;box-shadow:0 6px 20px #0005}
#ptoast.show{display:block}#ptoast.bad{background:#7d1f1f}body.nor #ptoast{bottom:calc(74px + env(safe-area-inset-bottom))}
body.ph #addhome{bottom:calc(136px + env(safe-area-inset-bottom))}body.ph.nor #addhome{bottom:calc(74px + env(safe-area-inset-bottom))}
#msheet .sp{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;padding:8px 0;font-size:16px}
}
@media screen and (max-height:500px){
body.ph #pbar{padding:4px 8px!important}body.ph #pbar button{min-height:36px}
body.ph #tabs button{min-height:34px}body.ph .pi{display:none}
body.ph #mnow .links button{min-height:32px}#ptoast,body.ph #addhome{bottom:88px}
}`;
document.head.append(css);

/* ===== New controls ===== */
$('#mmenu').insertAdjacentHTML('beforebegin','<div id="pcpu" role="group" aria-label="CPU"><button type="button" data-act="chip:z80">Z80</button><button type="button" data-act="chip:i8085">8085</button></div>');
$('#work').insertAdjacentHTML('beforebegin','<div id="phead"><button type="button" data-act="mview:a">Done</button><b></b></div>');
$('#work').insertAdjacentHTML('afterend','<div id="pbar"><button type="button" id="pback" data-act="back">Back</button><button type="button" id="pstep" data-act="step">Step</button><button type="button" id="prun" data-act="run">Run</button></div><div id="ptoast" role="status"></div>');
$('#pbar').addEventListener('click',()=>{if(document.activeElement===ta)ta.blur()});
const ICONS={code:'M8 7l-5 5 5 5M16 7l5 5-5 5',cpu:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',lab:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.8.8 1 1.500 1 2.500h6c0-1 .2-1.700 1-2.500A6 6 0 0 0 12 3z',learn:'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z'};
function icons(){for(const k in ICONS){const b=$(`#tabs [data-act="ws:${k}"]`);if(b&&!b.querySelector('.pi'))b.insertAdjacentHTML('afterbegin',`<svg class="pi" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`)}}

/* ===== Short messages ===== */
let hide=0;
const toast=$('#ptoast');toast.onclick=()=>toast.classList.remove('show');
const status0=status;
status=function(t,isBad){
  status0(t,isBad);
  if(!on()||!t||/^\d+ bytes assembled|^Running|^Ran |^Went back|^No program|need(s)? correcting/.test(t))return;
  toast.textContent=t;toast.className='show'+(isBad?' bad':'');clearTimeout(hide);hide=setTimeout(()=>toast.classList.remove('show'),isBad?6000:3000);
};

/* ===== Result: only what changed ===== */
function result(){
  const s=cpu.s,R=app.last,P=R&&R.before,d=[];
  if(R){
    for(const k of['A','B','C','D','E','H','L'])if(P[k]!==s[k])d.push(`${k}: ${h2(P[k])} \u2192 ${h2(s[k])}`);
    if(P.SP!==s.SP)d.push(`SP: ${h4(P.SP)} \u2192 ${h4(s.SP)}`);
    for(const w of R.w.slice(0,2))d.push(`${h4(w[0])}H = ${h2(w[2])}`);
    for(const i of R.io.slice(0,1))d.push(`Port ${h2(i.p)}H = ${h2(i.v)}`);
    for(const[b,,t]of cpu.ch.flags)if((b===6||b===0)&&(P.F>>b&1)!==(s.F>>b&1))d.push(`${t} = ${s.F>>b&1}`);
  }
  $('#mnow').innerHTML=`<div class="t"><code>${esc(R?R.text:'Ready')}</code><span class="dim mono">${R?R.bytes.map(h2).join(' '):''}</span></div><p>${esc(app.stale?'Correct the line shown above, then press Step.':R?say(R,cpu.z):'Press Step to run one line, or Run for the whole program.')}</p>${d.length?`<div class="diff">${d.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}<div class="links"><button type="button" data-act="mview:b">Registers</button><button type="button" data-act="mview:c">Memory</button></div>`;
}
const render0P=render;
render=function(){
  render0P();if(!on())return;
  $('#pback').disabled=!cpu.hist.length||app.stale;
  const r=$('#prun');r.textContent=app.run?'Pause':'Run';r.classList.toggle('on',app.run);
  $$('#pcpu button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act==='chip:'+app.id));
  if(app.ws==='code'&&B.dataset.m==='a')result();
};
const mviewP=ACT.mview;
ACT.mview=k=>{$('#phead b').textContent=k==='b'?'Registers':'Memory and data';mviewP(k);if(k==='a')render()};
ACT.pdata=()=>{if(app.ws!=='code')ACT.ws('code');ACT.mview('c')};

/* ===== Inside CPU: open one part at a time ===== */
$$('#ws-cpu .pn').forEach(p=>{
  const h=p.querySelector('h4');p.classList.toggle('shut',!p.querySelector('#path'));
  const flip=()=>{if(!on())return;p.classList.toggle('shut');h.setAttribute('aria-expanded',!p.classList.contains('shut'));render();if(!p.classList.contains('shut')){drawLA(true);p.scrollIntoView({block:'nearest'})}};
  h.addEventListener('click',flip);h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
});
function heads(){$$('#ws-cpu .pn>h4').forEach(h=>{if(on()){h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',!h.parentNode.classList.contains('shut'))}else{h.removeAttribute('role');h.removeAttribute('tabindex');h.removeAttribute('aria-expanded')}})}

/* ===== Lab: devices first ===== */
const buildLabP=buildLab;
buildLab=function(){
  buildLabP();if(!on())return;
  const r=$('#ws-lab .benchr>.row'),s=$('#ws-lab .benchr>.sect');
  if(r)r.insertAdjacentHTML('beforeend',`<button type="button" id="ped" data-act="ped" aria-pressed="${B.dataset.ed==='1'}">${B.dataset.ed==='1'?'Done':'Edit'}</button>`);
  $$('#ws-lab .dev').forEach(f=>{const d=app.devs[f.dataset.i];if(!d)return;const q=Number.isInteger(d.q)?d.q:0;f.querySelector('legend').textContent=d.t==='console'?`Terminal: screen ${hs(d.p)}, keys ${hs(q)}`:`${DEV[d.t].n}, port ${hs(d.p)}`});
  if(s){s.textContent='System settings';s.setAttribute('role','button');s.tabIndex=0;s.onclick=()=>{B.dataset.sys=B.dataset.sys==='1'?'0':'1'};s.onkeydown=e=>{if(e.key==='Enter')s.onclick()}}
};
ACT.ped=()=>{B.dataset.ed=B.dataset.ed==='1'?'0':'1';buildLab();drawLab()};

/* ===== Learn: one part at a time ===== */
let part=0,parts=1,index=0;
const PARTS={1:'Read',3:'Watch',4:'Check',5:'Write'};
const kindOf=c=>c.classList.contains('cotext')||c.querySelector('.conew')?1:c.querySelector('.colist')?3:c.querySelector('.coq')?4:5;
const drawLearnP=drawLearn;
drawLearn=function(){
  drawLearnP();if(!on())return;
  const E=$('#ws-learn'),st=E.querySelector('.strip');
  if(st){
    const o=[...st.querySelectorAll('button')].map(b=>[b.dataset.act.split(':')[1],b.textContent]);
    st.style.display='none';
    st.insertAdjacentHTML('beforebegin',`<div id="ltop"><select data-set="lsec" aria-label="Section">${o.map(([k,n])=>`<option value="${k}" ${k===app.learn?'selected':''}>${esc(n)}</option>`).join('')}</select>${app.learn==='lessons'?`<button type="button" data-act="mlist">${E.querySelector('.coside.open')?'Close list':'All lessons'}</button>`:''}</div>`);
  }
  const nav=E.querySelector('.conav');if(!nav)return;
  const info=E.querySelector('.cohead span');if(info)info.textContent=info.textContent.split('.')[0]+(/Complete$/.test(info.textContent)?', complete':'');
  const body=E.querySelector('.cobody');if(!body)return;
  const cards=[...body.querySelectorAll('.cocard')],kinds=[...new Set(cards.map(kindOf))].sort();
  parts=kinds.length;part=Math.max(0,Math.min(part,parts-1));
  cards.forEach(c=>c.classList.toggle('off',kindOf(c)!==kinds[part]));
  body.insertAdjacentHTML('beforebegin',`<div class="psteps">${kinds.map((k,i)=>`<button type="button" data-act="lpart:${i}" aria-pressed="${i===part}">${PARTS[k]}</button>`).join('')}</div>`);
  const next=nav.lastElementChild;index=+next.dataset.act.split(':')[1]-1;
  const last=part===parts-1;
  nav.innerHTML=`<button type="button" data-act="lback" ${index||part?'':'disabled'}>Back</button><button type="button" class="go" data-act="lnext" ${last&&next.disabled?'disabled':''}>${last?'Next lesson':'Continue'}</button>`;
};
const top=()=>{$('#ws-learn').scrollTop=0};
ACT.lpart=i=>{part=+i;drawLearn();top()};
ACT.lnext=()=>{if(part<parts-1){part++;drawLearn();top()}else ACT.cogo(index+1)};
ACT.lback=()=>{if(part>0){part--;drawLearn();top()}else ACT.cogo(index-1)};
SET.lsec=v=>{ACT.learn(v);top()};
for(const k of['cogo','cotr']){const f=ACT[k];ACT[k]=(...a)=>{part=0;f(...a)}}

/* ===== Menu ===== */
const everything=$('#mmenu').onclick;
const item=(m,t)=>{const x=MENU[m]().find(q=>q&&q[0].startsWith(t));return x?[t.replace(/\.+$/,''),x[2],x[3]]:null};
function menu(title,groups,back){
  const run=[];let h=`<div class="top"><b>${title}</b><button type="button" data-x>${back?'Back':'Close'}</button></div>`;
  for(const[g,list,extra]of groups){
    if(g)h+=`<h3>${g}</h3>`;h+=extra||'';
    for(const x of list)if(x){h+=`<button type="button" class="it" data-k="${run.length}"><span>${x[2]?'\u2713':''}</span><span>${esc(x[0])}</span></button>`;run.push(x[1])}
  }
  sheet.innerHTML=h;sheet.scrollTop=0;
  sheet.onclick=e=>{
    const b=e.target.closest('button');if(e.target===sheet){sheet.close();return}if(!b)return;
    if('x'in b.dataset){sheet.close();if(back)back();return}
    if(b.dataset.k){sheet.close();run[+b.dataset.k]()}
  };
  const sp=sheet.querySelector('#pspeed');if(sp){sp.value=$('#speed').value;sp.onchange=()=>{$('#speed').value=sp.value;$('#speed').dispatchEvent(new Event('change',{bubbles:true}))}}
  if(!sheet.open)sheet.showModal();
}
const examples=()=>menu('Examples',[['',EX.map((e,i)=>[e.n,()=>{if(loadExample(i)&&app.ws!=='lab')ACT.ws('code')}])]],home);
function home(){
  const account=typeof user!=='undefined'&&user?'Account':'Sign in or create an account';
  menu('Menu',[
    ['Programs',[['Examples',examples],item('File','New'),item('File','My programs...'),item('File','Open...'),item('File','Save program'),item('File','Share link...'),item('File','Lab report...')]],
    ['Running',[['Step over a subroutine',()=>ACT.over()],['Reset',()=>ACT.reset()],['Take a snapshot',()=>ACT.snap()],['Registers',()=>{if(B.classList.contains('nor'))ACT.ws('code');ACT.mview('b')}],['Memory, stack and ports',()=>ACT.pdata()]],`<label class="sp">Speed <select id="pspeed">${$('#speed').innerHTML}</select></label>`],
    ['More',[['Compare both CPUs',()=>ACT.ws('cmp')],[account,()=>ACT.account()],item('Options','Dark theme'),item('Help','Tutorial'),item('Help','Run self-test'),item('Help','About'),['All settings and tools',()=>everything()]]]
  ]);
}
$('#mmenu').onclick=()=>{if(on())home();else everything()};

/* ===== Tutorial points at the phone buttons ===== */
const SPOT={'#chips':'#pcpu','#bStep':'#pstep','#bBack':'#pback','#bRun':'#prun','#regs':'#mnow','#right':'#mnow'};
const showTourP=showTour;
showTour=function(i){
  showTourP(i);if(!on()||tour<0)return;
  const e=$(SPOT[TOUR[tour].s]||TOUR[tour].s);if(e)e.classList.add('lit');
  $('#tour').style.bottom=Math.max(70,innerHeight-$('#mnow').getBoundingClientRect().top+8)+'px';
};

/* ===== Start and tests ===== */
function refresh(){icons();heads();if(app.ws==='lab'){buildLab();drawLab()}if(app.ws==='learn')drawLearn();render()}
matchMedia('(max-width:920px), (max-height:500px) and (pointer:coarse)').addEventListener('change',()=>setTimeout(refresh,0));
refresh();
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP();
  out.push(['Simple phone layout: controls exist',['#pcpu','#phead','#pbar','#ptoast'].every(q=>$(q))&&Object.keys(ICONS).every(k=>$(`#tabs [data-act="ws:${k}"] .pi`))]);
  if(on()){
    const w=app.ws,l=app.learn;app.learn='lessons';ACT.ws('learn');
    const E=$('#ws-learn'),n=E.querySelectorAll('.psteps button').length;
    out.push(['Simple phone layout: lessons show one part at a time',!n||E.querySelectorAll('.cocard:not(.off)').length<E.querySelectorAll('.cocard').length]);
    app.learn=l;ACT.ws(w);
  }
  return out;
};
}
/* END OF PHONE.JS */
