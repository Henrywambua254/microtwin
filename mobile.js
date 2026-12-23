'use strict';
/* MicroTwin for phones and tablets. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const B=document.body,IN_APP=!!window.microtwin,WEB=location.protocol==='https:'&&!IN_APP;
const mq=matchMedia('(max-width:920px), (max-height:500px) and (pointer:coarse)');
const ph=()=>mq.matches;
const css=document.createElement('style');
css.textContent=`
#mmenu,#mseg,#mnow,#mkeys{display:none}
@media screen and (min-width:921px) and (max-width:1250px){
#ws-cpu{overflow:auto}#ws-cpu.on{grid-template-columns:220px minmax(0,1fr);grid-template-rows:auto}
.cpuR,.cpuB{display:flex;flex-direction:column}#ws-cpu #path{height:auto}#ws-cpu #path svg{flex:none}}
@media screen{
body.ph{position:fixed;left:0;right:0;top:0;height:100vh;height:var(--vvh,100dvh);min-height:0;overflow:hidden;font-size:15px;overscroll-behavior:none;-webkit-text-size-adjust:100%}
body.ph.large{zoom:1}
body.ph button,body.ph select{min-height:40px;touch-action:manipulation}
body.ph input,body.ph select,body.ph textarea{font-size:16px}
body.ph input:not([type=checkbox]):not([type=radio]):not([type=range]){min-height:38px}
body.ph input[type=checkbox],body.ph input[type=radio]{width:20px;height:20px;vertical-align:-4px}
body.ph .strip{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
body.ph .strip::-webkit-scrollbar,body.ph #tools::-webkit-scrollbar,body.ph #mkeys::-webkit-scrollbar{display:none}
body.ph .strip button{white-space:nowrap;flex:none}
/* header and tools */
body.ph #menubar{order:0;padding:calc(3px + env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) 3px max(8px,env(safe-area-inset-left));gap:4px}
body.ph #menubar [data-menu],body.ph #by{display:none}
body.ph #brand{font-size:17px;padding:0}
body.ph #bAcc{max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.ph #mmenu{display:block;font-weight:600;border:1px solid var(--edge);border-radius:3px;background:var(--lab)}
body.ph #tools{order:1;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left));gap:6px}
body.ph #tools>*{flex:none}body.ph #chips{display:flex}body.ph #tools .gap{width:2px}
body.ph #bRun{background:var(--sel);font-weight:600}
body.ph.nor #tools{overflow:visible}
body.ph #mseg{order:2;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 8px 6px}
body.ph:not([data-ws=code]) #mseg{grid-template-columns:repeat(2,1fr)}
body.ph:not([data-ws=code]) #mseg [data-act="mview:c"]{display:none}
body.ph.nor #mseg{display:none}
body.ph #tl{order:3;padding:0 10px 4px;gap:8px}
body.ph #tl>span:first-child,body.ph #tl [data-act="tl:first"],body.ph #tl [data-act="tl:last"]{display:none}
body.ph #tl .mono{min-width:0;font-size:12px}
body.ph[data-ws=lab] #tl,body.ph[data-m=c] #tl{display:none}
/* main area */
body.ph #work{order:4;flex:1;min-height:0;flex-direction:column;padding:0 max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left));gap:0}
body.ph #left{flex:1;min-height:0}
body.ph .ws{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
body.ph #right{display:none;width:auto;flex:1;min-height:0;gap:8px;overscroll-behavior:contain}
body.ph[data-m=b]:not(.nor) #left{display:none}body.ph[data-m=b]:not(.nor) #right{display:flex}
body.ph #right .fld{min-height:34px;font-size:17px;padding:5px 8px}
body.ph #right .lab{min-height:34px;font-weight:600}
body.ph #right .flagrow .fld{padding:5px 0}
body.ph #right .now{min-height:34px;padding:6px 8px}
body.ph #right #exp{font-size:15px}
/* code */
body.ph #ws-code{gap:6px;overflow:hidden}
body.ph #ws-code #editor{flex:1 1 0;height:auto;min-height:96px}
body.ph #gut{width:78px}
body.ph .g{grid-template-columns:14px 22px 1fr;gap:3px;font-size:13px}
body.ph .g span:nth-child(4),body.ph .g .t{display:none}
body.ph #ws-code #bottom{display:none;flex:1;height:auto;min-height:0}
body.ph[data-m=c] #ws-code #bottom{display:flex}
body.ph[data-m=c] #ws-code #editor,body.ph[data-m=c] #msgs,body.ph[data-m=c] #mnow{display:none!important}
body.ph #msgs{flex:none;font-size:14px}body.ph #msgs div{padding:6px 8px}
body.ph #mnow{display:block;flex:none;background:var(--box);border:1px solid var(--edge);padding:7px 9px}
#mnow .t{display:flex;gap:10px;align-items:baseline;overflow:hidden;white-space:nowrap}#mnow .t code{font-size:15px;font-weight:700}
#mnow p{margin:2px 0 6px;min-height:40px;line-height:20px;font-size:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#mnow .v{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
#mnow .v span{background:var(--field);border:1px solid var(--edge);padding:2px 4px;text-align:center;font-size:12px;color:var(--dim);white-space:nowrap}
#mnow .v b{font:600 15px Consolas,Menlo,monospace;color:var(--ink)}#mnow .v .chg{background:var(--cur)}
body.ph #pane{padding:8px;overscroll-behavior:contain}
body.ph .hex{font-size:15px}
body.ph #pane .hex td,body.ph #pane .hex th{line-height:30px;min-width:32px}
body.ph #pane .hex tr>th:first-child{position:sticky;left:0;background:var(--box);z-index:1}
body.ph .memrow{flex-direction:column;gap:10px}body.ph .key{display:flex;flex-wrap:wrap;gap:6px 14px}
body.ph .m8{width:100%;table-layout:fixed}body.ph .m8 th:first-child{width:46px}
/* inside CPU */
body.ph #ws-cpu.on{display:flex;overflow:auto;gap:8px}
body.ph .cpuR{order:0;flex:none;display:flex;flex-direction:column}body.ph .cpuL{order:1;flex:none}
body.ph .cpuB{display:flex;flex-direction:column}
body.ph .pn,body.ph .cpuL .prog,body.ph .cpuL .flowp{flex:none;max-height:none}
body.ph .pn>h4{padding:6px 10px;font-size:14px}
body.ph .cpuL .prog .pb{max-height:180px}body.ph #flowbox{max-height:62vh}
body.ph #ws-cpu #path{height:auto}body.ph #ws-cpu #path svg{flex:none;max-width:460px;margin:0 auto}
body.ph #ws-cpu #bitv .hex td{height:30px}
/* lab */
body.ph .bench{grid-template-columns:minmax(0,1fr)}
body.ph #ws-lab .plist{max-height:116px}body.ph .plist{font-size:14px;line-height:24px}
body.ph .cards{columns:300px}
body.ph .bits{justify-content:space-between;max-width:330px}
body.ph .led{width:31px;height:31px;font-size:14px}body.ph .tog{width:32px;height:50px;min-height:50px}
body.ph .keys button{min-height:46px;font-size:17px}
body.ph .wideterm .term{grid-template-columns:minmax(0,1fr)}
body.ph .dev pre.con.scr{height:170px}
body.ph .vkb{padding:6px 4px;gap:6px}body.ph .vkb div{gap:4px}
body.ph .vk{height:44px;min-height:44px;font-size:17px}
body.ph .vkb .in1{padding-left:0}body.ph .vkb .in2{padding:0 14px}
body.ph .vk.sym:not([data-b="47"]){display:none}
body.ph .vk.w6{flex-grow:3}
/* learn and compare */
body.ph .co{grid-template-columns:minmax(0,1fr);gap:10px}
body.ph .coside details{display:none}body.ph .coside.open details{display:block}
body.ph .coside details button{min-height:42px;align-items:center}
body.ph #mless{width:100%;margin-top:2px}
body.ph .cohead h2{font-size:21px;flex-basis:100%}
body.ph .cobody.two,body.ph .cobody{grid-template-columns:minmax(0,1fr)}
body.ph .cocol{display:contents}
body.ph .cotext{font-size:16px}
body.ph .cotext table{display:block;overflow-x:auto;max-width:100%}
body.ph .cocard{padding:12px}body.ph .coq button{white-space:normal;text-align:left}
body.ph .colist{display:block;overflow-x:auto}
body.ph .cocard textarea{min-height:220px;font-size:16px}
body.ph .conav{position:sticky;bottom:0;background:var(--bg);padding:8px 0;margin-top:10px;gap:10px}body.ph .conav button{flex:1;min-height:46px}
body.ph #ws-learn>div[style*="display:flex"]{flex-direction:column;align-items:stretch!important}
body.ph #ws-learn .list{width:auto!important}
body.ph .tgrid,body.ph .cols,body.ph .pairsrc{grid-template-columns:minmax(0,1fr)}
body.ph .tbox{padding:10px}
body.ph .pin{grid-template-columns:96px 22px 48px 22px 96px}body.ph .pin button{min-height:30px;height:30px;font-size:13px;padding:0 5px}body.ph .pin span{line-height:30px}
body.ph .code{min-height:180px;font-size:16px;line-height:22px}
body.ph .regbox{gap:3px}body.ph .regbox .fld{min-height:28px;padding:3px 0}
/* status, tabs, helper keys */
body.ph #status{order:5;padding:4px 10px;font-size:13px;gap:8px}body.ph #stinfo{display:none}
body.ph #stmsg{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:18px}
body.ph #tabs{order:6;display:grid;grid-template-columns:repeat(5,1fr);gap:0;border:0;border-top:1px solid var(--edge);background:var(--menu);padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
body.ph #tabs button{min-height:52px;padding:0 2px;margin:0;border:0;border-top:3px solid transparent;border-radius:0;background:none;font-size:13px}
body.ph #tabs button[aria-selected=true]{border-top-color:#5f8a4c;background:var(--box);margin:0;padding:0 2px}
body.ph #mkeys{order:7;gap:5px;padding:5px 6px;overflow-x:auto;background:var(--menu);border-top:1px solid var(--edge);scrollbar-width:none}
body.ph.kb.kt #mkeys{display:flex}
#mkeys button{flex:none;min-width:42px;font:600 15px Consolas,Menlo,monospace}
body.ph.kb #tabs,body.ph.kb #status,body.ph.kb #tl,body.ph.kb #mseg,body.ph.kb #mnow{display:none}
body.ph.kb .conav{position:static}
/* windows */
body.ph dialog{width:calc(100vw - 16px);max-width:none;max-height:calc(var(--vvh,100dvh) - 24px);padding:14px;font-size:15px}
body.ph .rform{grid-template-columns:minmax(0,1fr);gap:4px}body.ph .rform>label{margin-top:6px}
body.ph .rperson{grid-template-columns:minmax(0,1fr) auto}body.ph .rperson .rn{grid-column:1/-1}
body.ph .rsaved{flex-direction:column}body.ph .ritems{overflow-x:auto}
body.ph .snaprow{grid-template-columns:1fr 1fr}body.ph .snaprow input{grid-column:1/-1}
body.ph #tour{left:8px!important;right:8px;top:auto!important;bottom:calc(64px + env(safe-area-inset-bottom));width:auto}
#msheet h3{margin:14px 0 4px;font-size:13px;color:var(--dim)}
#msheet .it{display:grid;grid-template-columns:24px 1fr;width:100%;text-align:left;border:0;border-bottom:1px solid var(--edge);background:none;border-radius:0;min-height:46px;align-items:center;font-size:16px}
#msheet .top{display:flex;justify-content:space-between;align-items:center;position:sticky;top:-14px;background:var(--box);padding:6px 0;margin-top:-6px}
/* landscape phones */
}
@media screen and (max-height:500px){
body.ph #status,body.ph #tl{display:none}
body.ph #tabs button{min-height:38px}body.ph button,body.ph select{min-height:34px}
body.ph #menubar{padding-top:1px;padding-bottom:1px}body.ph #tools{padding-top:3px;padding-bottom:3px}
body.ph:not([data-m=c]) #ws-code.on{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}
body.ph #ws-code #editor{grid-row:1/3;min-height:0}body.ph #mnow{grid-column:2;grid-row:1;overflow:auto}body.ph #msgs{grid-column:2;grid-row:2}
}
#addhome{position:fixed;z-index:15;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:calc(66px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;background:var(--menu);color:var(--ink);border:1px solid var(--edge);border-top:5px solid #7d9a6c;border-radius:8px;box-shadow:0 8px 28px #0005;padding:14px}
#addhome .h{display:flex;gap:12px;align-items:center;margin-right:40px}#addhome svg.i{width:46px;height:46px;flex:none}
#addhome h2{font-size:17px;font-weight:600;margin:0}#addhome p{margin:8px 0 10px;font-size:15px;line-height:1.45}
#addhome ol{margin:6px 0 10px;padding-left:22px;font-size:15px;line-height:1.7}
#addhome .x{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;font-size:24px;padding:0}
#addhome .go{width:100%;min-height:46px;background:var(--sel);font-weight:600;font-size:16px;border-radius:4px}
#addhome .no{border:0;background:none;text-decoration:underline;padding:4px 0}
@media print{#addhome,#getapp{display:none!important}}`;
document.head.append(css);
const vp=$('meta[name=viewport]');if(vp&&!/viewport-fit/.test(vp.content))vp.content+=', viewport-fit=cover';

/* ===== Extra controls ===== */
$('#menubar').insertAdjacentHTML('beforeend','<button id="mmenu" type="button" aria-haspopup="dialog">Menu</button>');
$('#tools').insertAdjacentHTML('afterend','<div id="mseg" role="tablist"><button role="tab" data-act="mview:a">Program</button><button role="tab" data-act="mview:b">Registers</button><button role="tab" data-act="mview:c">Data</button></div>');
$('#msgs').insertAdjacentHTML('afterend','<div id="mnow"></div>');
B.insertAdjacentHTML('beforeend','<div id="mkeys" role="toolbar" aria-label="Coding keys"></div><dialog id="msheet" aria-label="Menu"></dialog>');
const cpuTab=$('#tabs [data-act="ws:cpu"]');
function view(k){
  B.dataset.m=k;$$('#mseg button').forEach(b=>b.setAttribute('aria-selected',b.dataset.act==='mview:'+k));$$('#mseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act==='mview:'+k));
}
ACT.mview=k=>{view(k);if(k==='c')drawPane(true);else if(k==='a'&&app.ws==='code')drawCur()};
const wsM=ACT.ws;
ACT.ws=w=>{B.dataset.ws=w;view('a');wsM(w)};
const sheet=$('#msheet');
$('#mmenu').onclick=()=>{
  const list=[];let h='<div class="top"><b>Menu</b><button type="button" data-x>Close</button></div>';
  for(const n of Object.keys(MENU)){h+=`<h3>${n}</h3>`;for(const m of MENU[n]())if(m){h+=`<button type="button" class="it" data-k="${list.length}"><span>${m[3]?'\u2713':''}</span><span>${esc(m[0])}</span></button>`;list.push(m[2])}}
  sheet.innerHTML=h+'<p style="margin:16px 0 4px">by <a class="me" href="https://github.com/Henrywambua254" target="_blank" rel="noopener">Henry Wambua</a></p>';
  sheet.onclick=e=>{const b=e.target.closest('button');if(e.target===sheet||(b&&'x'in b.dataset))sheet.close();else if(b&&b.dataset.k){sheet.close();list[+b.dataset.k]()}};
  sheet.showModal();
};

/* ===== What just happened, under the program ===== */
function drawNow(){
  const s=cpu.s,R=app.last,P=R?R.before:null,fl=cpu.ch.flags,z=fl.find(f=>f[0]===6),c=fl.find(f=>f[0]===0);
  const cell=(n,v,ch)=>`<span class="${ch?'chg':''}">${n} <b>${v}</b></span>`,reg=k=>cell(k,k==='SP'?h4(s[k]):h2(s[k]),P&&P[k]!==s[k]),flag=f=>cell(f[1],s.F>>f[0]&1,P&&(P.F>>f[0]&1)!==(s.F>>f[0]&1));
  $('#mnow').innerHTML=`<div class="t"><code>${esc(R?R.text:'Ready')}</code><span class="dim mono">${R?R.bytes.map(h2).join(' '):''}</span></div><p>${esc(app.stale?'Correct the line shown above, then press Step.':R?say(R,cpu.z):'Press Step to run one line, or Run for the whole program.')}</p><div class="v">${['A','B','C','D','E','H','L','SP'].map(reg).join('')}${flag(z)}${flag(c)}</div>`;
}
const renderM=render;
render=function(){renderM();if(ph()&&app.ws==='code'&&B.dataset.m==='a')drawNow()};

/* ===== Memory with eight bytes in a row ===== */
const memTableM=memTable;
memTable=function(v){
  if(!ph())return memTableM(v);
  const s=cpu.s,R=app.last,W=new Set(R?R.w.map(w=>w[0]):[]),Q=new Set(R?R.r:[]),base=app.views[v];
  let h=`<div class="row" style="margin-bottom:8px"><label>Address <input class="short mono" data-set="goto:${v}" value="${h4(base)}" autocapitalize="off" autocomplete="off"></label><button data-act="go:prev:${v}">Previous</button><button data-act="go:next:${v}">Next</button><button data-act="go:pc:${v}">PC</button><button data-act="go:sp:${v}">SP</button>${v?'':`<label><input type="checkbox" data-set="follow" ${app.follow?'checked':''}> Follow writes</label>`}</div><table class="hex m8"><tr><th></th>${[0,1,2,3,4,5,6,7].map(i=>`<th>${i}</th>`).join('')}</tr>`;
  for(let r=0;r<32;r++){
    h+=`<tr><th>${h4(base+r*8)}</th>`;
    for(let c=0;c<8;c++){const a=base+r*8+c;h+=`<td data-a="${a}" class="${a<=app.cfg.rom?'rom ':''}${Q.has(a)?'rd ':''}${W.has(a)?'wr ':''}${a===s.PC?'pc ':''}${a===s.SP&&s.spSet?'sp':''}">${h2(cpu.mem[a])}</td>`}
    h+='</tr>';
  }
  return h+'</table>';
};

/* ===== Data movement, drawn tall ===== */
const drawPathM=drawPath;
drawPath=function(anim){
  if(!ph()){drawPathM(anim);return}
  const R=app.last,C=cycles(R,cpu.z),E=$('#path');
  if(!C.length){E.textContent='Press Step to watch an instruction move through the CPU.';return}
  const i=Math.min(app.cyc,C.length-1),c=C[i],s=cpu.s,io=c.k==='IOR'||c.k==='IOW',wr=c.k==='MW'||c.k==='IOW',busy=c.k!=='INT'&&c.k!=='INTA',end=i===C.length-1,adr=busy?(io?h2(c.a):h4(c.a)):'',dat=busy?h2(c.d):'';
  const box=(x,y,n,v,on)=>`<rect class="n ${on?'on':''}" x="${x}" y="${y}" width="104" height="50"/><text x="${x+52}" y="${y+20}" text-anchor="middle">${n}</text><text x="${x+52}" y="${y+40}" text-anchor="middle" class="mono" style="font-size:15px">${v}</text>`;
  const bus=(x,n)=>`<path class="bus ${busy?'on':''}" d="M${x} 188V292"/><text x="${x+12}" y="246">${n}</text>`,tok=(id,x,t)=>t?`<g class="tok" id="${id}"><rect x="${x-28}" y="192" width="56" height="26"/><text x="${x}" y="210" text-anchor="middle" style="font-size:15px">${t}</text></g>`:'';
  const sig=cpu.z?{M1:'M1 MREQ RD',MR:'MREQ RD',MW:'MREQ WR',IOR:'IORQ RD',IOW:'IORQ WR',INTA:'M1 IORQ'}:{M1:'ALE RD',MR:'ALE RD',MW:'ALE WR',IOR:'ALE RD',IOW:'ALE WR',INTA:'INTA'};
  const note={M1:'The opcode is copied into IR and decoded.',MR:c.code?'The next byte is read as an operand.':'A data byte is read from memory.',MW:'The CPU writes a byte to memory.',IOR:'The CPU reads a byte from a port.',IOW:'The CPU sends a byte to a port.',INT:'The CPU works internally. The buses are idle.',INTA:'The CPU accepts the interrupt.'}[c.k];
  E.innerHTML=`<div class="row" style="margin-bottom:6px"><button data-act="cyc:-1" ${i?'':'disabled'}>Previous</button><button data-act="cycplay">Play</button><button data-act="cyc:1" ${end?'disabled':''}>Next</button></div><p style="margin:0 0 6px"><b class="mono">${esc(R.text)}</b><br>Cycle ${i+1} of ${C.length}: ${CYN[c.k]}, ${c.t} T-states</p>
  <svg viewBox="0 0 360 386" role="img" aria-label="${CYN[c.k]}"><rect class="s" x="3" y="3" width="354" height="184"/><text x="14" y="23">${cpu.ch.name} CPU</text>${box(14,34,'PC',h4(c.code?c.a:s.PC),!!c.code)}${box(128,34,'A',h2(s.A),busy&&!wr&&!c.code)}${box(242,34,'ALU',R.alu?h2(R.alu.q):'--',!!R.alu&&end)}${box(14,120,'IR',R.ins?h2(R.ins.op):'--',c.k==='M1')}${box(128,120,'Decoder',R.ins?esc(R.ins.name):'--',c.k==='M1')}${box(242,120,'Flags',h2(s.F),!!R.alu&&end)}
  ${bus(48,'Address')}${bus(160,'Data')}${bus(262,sig[c.k]||'Control')}<rect class="s" x="3" y="293" width="354" height="90"/><text x="14" y="313">${io?'I/O port':'Memory'}</text>${box(96,322,'Address',adr||'--',busy)}${box(222,322,'Value',dat||'--',busy)}${tok('mta',48,adr)}${tok('mtd',160,dat)}</svg><p style="margin:6px 0 0">${note}</p>`;
  const a=$('#mta'),d=$('#mtd'),T='translate(0px,0px)',L='translate(0px,72px)';
  if(a)a.style.transform=L;if(d)d.style.transform=wr?L:T;
  if(anim&&motion()){
    if(a)a.animate([{transform:T},{transform:L}],{duration:480,easing:'ease-in-out'});
    if(d)d.animate([{transform:wr?T:L,opacity:0},{transform:wr?T:L,opacity:1,offset:.12},{transform:wr?L:T,opacity:1}],{duration:540,delay:480,easing:'ease-in-out',fill:'backwards'});
  }
};

/* ===== Learn: fold the list and put the cards in reading order ===== */
let listOpen=false;
const drawLearnM=drawLearn;
drawLearn=function(){
  drawLearnM();if(!ph())return;
  const E=$('#ws-learn'),S=E.querySelector('.coside');if(!S)return;
  S.classList.toggle('open',listOpen);
  S.querySelector('.cobar').insertAdjacentHTML('afterend',`<button id="mless" type="button" data-act="mlist" aria-expanded="${listOpen}">${listOpen?'Hide lessons':'All lessons'}</button>`);
  E.querySelectorAll('.cobody .cocard').forEach(c=>{c.style.order=c.classList.contains('cotext')?1:c.querySelector('.conew')?2:c.querySelector('.colist')?3:c.querySelector('.coq')?4:5});
};
ACT.mlist=()=>{listOpen=!listOpen;drawLearn()};
for(const k of['cogo','cotr']){const f=ACT[k];ACT[k]=(...a)=>{if(k==='cogo')listOpen=false;f(...a)}}

/* ===== Terminal keyboard with ten keys in a row ===== */
const buildLabM=buildLab;
buildLab=function(){
  buildLabM();if(!ph())return;
  $$('#ws-lab .vkb').forEach(k=>{const last=k.lastElementChild,del=k.querySelector('.del'),ent=k.querySelector('.ent'),clr=last.lastElementChild;if(del)last.insertBefore(del,clr);if(ent)last.insertBefore(ent,clr);clr.textContent='Clear'});
};

/* ===== Phone keyboard ===== */
const typing=()=>{const a=document.activeElement;return a&&a.matches&&a.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range])')?a:null};
const KEYS={z80:[',','(',')',':',';','H','LD ','ADD ','INC ','DEC ','CP ','JP ','CALL ','OUT ','HALT'],i8085:[',',':',';','H','MVI ','MOV ','ADD ','INR ','DCR ','CPI ','JNZ ','CALL ','OUT ','HLT']};
function helper(){$('#mkeys').innerHTML=`<button type="button" data-t="        ">Tab</button>${KEYS[app.id].map(k=>`<button type="button" data-t="${k}">${k.trim()}</button>`).join('')}<button type="button" data-done>Done</button>`}
$('#mkeys').addEventListener('mousedown',e=>e.preventDefault());
$('#mkeys').addEventListener('click',e=>{
  const b=e.target.closest('button'),a=typing();if(!b||!a)return;
  if('done'in b.dataset){a.blur();return}
  if(!document.execCommand('insertText',false,b.dataset.t)){a.setRangeText(b.dataset.t,a.selectionStart,a.selectionEnd,'end');a.dispatchEvent(new Event('input',{bubbles:true}))}
});
let tall=0,wide=0,was=false;
function fit(){
  const v=window.visualViewport;
  if(!ph()||!v){B.classList.remove('kb','kt');B.style.removeProperty('--vvh');B.style.top='';return}
  if(v.scale>1.05)return;
  const w=Math.round(v.width);if(w!==wide){wide=w;tall=0}
  tall=Math.max(tall,v.height);
  const a=typing(),kb=!!a&&v.height<tall*.78;
  B.classList.toggle('kb',kb);B.classList.toggle('kt',kb&&a.tagName==='TEXTAREA');
  B.style.setProperty('--vvh',v.height+'px');B.style.top=v.offsetTop+'px';
  if(kb&&!was){
    helper();
    setTimeout(()=>{
      const t=typing();if(!t)return;
      if(t===ta){const y=(ta.value.slice(0,ta.selectionStart).split('\n').length-1)*20;if(y<ta.scrollTop||y>ta.scrollTop+ta.clientHeight-44)ta.scrollTop=Math.max(0,y-40)}
      else t.scrollIntoView({block:'center'});
    },120);
  }
  was=kb;
}
if(window.visualViewport){visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}
document.addEventListener('focusin',()=>setTimeout(fit,60));
document.addEventListener('focusout',()=>setTimeout(fit,60));
$('#tools').addEventListener('click',()=>{if(ph()){const a=typing();if(a===ta)a.blur()}});

/* ===== Tutorial and opening ===== */
const showTourM=showTour;
showTour=function(i){
  if(ph()&&i>=0)view('a');
  showTourM(i);
  if(ph()&&tour>=0&&/regs|right/.test(TOUR[tour].s))$('#mnow').classList.add('lit');
};
const introM=intro;
intro=function(done){introM(done);const s=$('#intro .skip');if(s&&ph())s.textContent='Tap to skip'};

/* ===== Switching between layouts ===== */
function layout(){
  B.classList.toggle('ph',ph());cpuTab.textContent=ph()?'CPU':'Inside CPU';
  B.dataset.ws=app.ws;view('a');fit();
  if(app.ws==='lab')buildLab();
  if(app.ws==='learn')drawLearn();
  drawPane(true);render();
}
mq.addEventListener('change',layout);layout();

/* ===== Offline use and Home Screen ===== */
if(WEB&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),ANDROID=/Android/.test(UA);
const installed=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
let offer=null,queued=false;
addEventListener('beforeinstallprompt',e=>{if(!ANDROID)return;e.preventDefault();offer=e;later()});
addEventListener('appinstalled',()=>{offer=null;const c=$('#addhome');if(c)c.remove();status('MicroTwin was added to your Home Screen.')});
const added=()=>{try{return localStorage.getItem('microtwin-added')==='1'}catch(e){return false}};
const ICON='<svg class="i" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="72" fill="#d7e6cc"/><g fill="#f6f7ef" stroke="#1a1a1a" stroke-width="22"><path d="M206 256h100" fill="none"/><rect x="84" y="150" width="122" height="212" rx="8"/><rect x="306" y="150" width="122" height="212" rx="8"/></g></svg>';
const SHARE='<svg width="17" height="20" viewBox="0 0 17 20" aria-label="Share" style="vertical-align:-4px"><path d="M8.5 13V2M5 5l3.5-3.5L12 5M5 8H2v10.5h13V8h-3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
function card(){
  if($('#addhome')||!ph()||installed())return;
  const inside=/FBAN|FBAV|Instagram|; wv\)/.test(UA);let body='';
  if(offer)body='<p>Add it to your Home Screen. It opens full screen and works without internet.</p><button type="button" class="go">Add to Home Screen</button>';
  else if(inside)body='<p>To install it, open this page in your normal browser first. Use the menu in the corner of this screen.</p>';
  else if(IOS)body=`<p>Add it to your Home Screen:</p><ol><li>Tap Share ${SHARE}. It may be inside the browser menu.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol><button type="button" class="no">I have already added it</button>`;
  else body='<p>Open your browser menu, then choose <b>Install</b> or <b>Add to Home screen</b>.</p><button type="button" class="no">I have already added it</button>';
  const c=document.createElement('aside');c.id='addhome';c.setAttribute('aria-label','Install MicroTwin');
  c.innerHTML=`<button type="button" class="x" aria-label="Close">&times;</button><div class="h">${ICON}<h2>Install MicroTwin</h2></div>${body}`;
  c.querySelector('.x').onclick=()=>c.remove();
  const no=c.querySelector('.no'),go=c.querySelector('.go');
  if(no)no.onclick=()=>{try{localStorage.setItem('microtwin-added','1')}catch(e){}c.remove()};
  if(go)go.onclick=async()=>{const o=offer;offer=null;c.remove();if(o){o.prompt();await o.userChoice.catch(()=>{})}};
  B.append(c);
  if(motion())c.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
}
function later(){
  if(queued||!WEB||installed()||(!offer&&added()))return;
  queued=true;
  const t=setInterval(()=>{
    if($('#intro').style.display!=='none'||tour>=0||$('#dlg').open||sheet.open||B.classList.contains('kb'))return;
    clearInterval(t);card();
  },600);
}
/* Android browsers based on Chrome say when it can be installed. Others need instructions. */
addEventListener('load',()=>{if(IOS||(ANDROID&&!('onbeforeinstallprompt'in window)))later()});

/* ===== Tests ===== */
const selfTestM=selfTest;
selfTest=function(){
  const out=selfTestM();
  out.push(['Phone layout: every control exists',['#mmenu','#mseg','#mnow','#mkeys','#msheet'].every(q=>$(q))]);
  if(ph()){
    const w=app.ws,l=app.learn;
    for(const s of['code','cpu','lab','learn','cmp']){
      if(s==='learn')app.learn='lessons';
      ACT.ws(s);const e=$('#ws-'+s);
      out.push([`Phone layout: no sideways scrolling in ${s}`,e.scrollWidth<=e.clientWidth+2&&document.documentElement.scrollWidth<=innerWidth+2]);
    }
    app.learn=l;ACT.ws(w);
  }
  return out;
};
}
/* END OF MOBILE.JS */
