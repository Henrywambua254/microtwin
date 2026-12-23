'use strict';
/* MicroTwin layout. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
  const st=document.createElement('style');
  st.textContent=`
body fieldset>legend~*{clear:both}
#right{gap:4px}
#right legend{padding:2px 8px;margin-bottom:6px}
#right fieldset{padding-bottom:6px}
#right #exp{min-height:50px}
#right .fld{min-height:19px;padding-top:0;padding-bottom:0}
#tlr{accent-color:#7d9a6c}
#ws-code #editor{flex:1 1 0}
#ws-code #bottom{flex:0 1 376px}
.pn{display:flex;flex-direction:column;min-width:0;min-height:0;border:1px solid var(--edge);background:var(--box);border-radius:2px}
.pn>h4{margin:0;padding:3px 8px;font-size:12px;font-weight:600;background:var(--lab);border-bottom:1px solid var(--edge);flex:none}
.pb{flex:1;min-height:0;overflow:auto;padding:8px}
#ws-cpu{overflow:hidden}
#ws-cpu.on{display:grid;grid-template-columns:300px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:8px}
.cpuL{display:flex;flex-direction:column;gap:8px;min-height:0}
.cpuL .prog{flex:0 1 auto;max-height:42%}
.cpuL .flowp{flex:1}
.cpuL .pb.flush{padding:0}
.cpuL .plist{border:0;max-height:none;height:100%;padding:4px 0}
#flow svg{width:100%;height:auto;max-height:none;display:block}
.cpuR{display:grid;grid-template-rows:minmax(0,1.1fr) minmax(0,1fr);gap:8px;min-width:0;min-height:0}
.cpuB{display:grid;grid-template-columns:326px minmax(0,1fr);gap:8px;min-height:0}
[data-level="1"] .cpuB{grid-template-columns:minmax(0,1fr)}
#ws-cpu #path{height:100%;display:flex;flex-direction:column}
#ws-cpu #path svg{flex:1;min-height:0;width:100%;height:auto;max-width:none}
#ws-cpu #bitv .hex td{width:22px!important;padding:0 2px}
#ws-cpu #la{margin-top:6px!important}
#ws-cpu #laread{min-height:0;margin:4px 0 0;font-size:12px}
@media(max-width:920px){
#ws-cpu{overflow:visible}
#ws-cpu.on{display:flex}
.cpuL .prog{max-height:none}
.cpuR,.cpuB{display:flex;flex-direction:column}
#ws-cpu #path{height:auto}
#ws-cpu #path svg{flex:none}
#ws-code #bottom{flex:none;height:380px}}`;
  document.head.append(st);
}

/* Inside CPU: everything on one screen */
{
  const la=$('#la'),read=$('#laread');
  $('#ws-cpu').innerHTML=`
  <div class="cpuL">
    <section class="pn prog"><h4>Program</h4><div class="pb flush"><div id="list2" class="plist"></div></div></section>
    <section class="pn flowp"><h4>Flowchart</h4><div class="pb" id="flowbox"><div id="flow"></div></div></section>
  </div>
  <div class="cpuR">
    <section class="pn"><h4>Data movement</h4><div class="pb"><div id="cy" hidden></div><div id="path"></div></div></section>
    <div class="cpuB">
      <section class="pn"><h4>Bit view</h4><div class="pb"><div id="bitv"></div></div></section>
      <section class="pn lv2"><h4>Signals (simplified)</h4><div class="pb" id="sigbox"><div class="row"><label>Show last <select data-set="lan"><option>1</option><option selected>3</option><option>6</option><option>12</option><option>24</option></select></label><label>Zoom <select data-set="law"><option value="fit" selected>Fit</option><option value="16">Medium</option><option value="26">Large</option></select></label></div></div></section>
    </div>
  </div>
  <div id="tim" hidden></div>`;
  $('#sigbox').append(la,read);
}
LA.n=3;LA.fit=true;LA.cur=-1;
const drawLAFit=drawLA;
drawLA=function(end){
  const E=$('#la');if(!E)return;
  if(LA.fit){
    const n=cpu.hist.slice(-LA.n).reduce((a,R)=>a+R.t,0)||1;
    LA.w=Math.max(10,Math.min(26,Math.floor((E.clientWidth-76)/n)));
  }
  drawLAFit(end);
};
SET.law=v=>{LA.fit=v==='fit';if(!LA.fit)LA.w=+v;drawLA(true)};
const drawCpuFit=drawCpu;
drawCpu=function(){
  drawCpuFit();
  const s=$('#flow svg');
  if(s&&!s.hasAttribute('viewBox')){
    const b=s.getBBox();
    if(b.width)s.setAttribute('viewBox',`${b.x-6} ${b.y-4} ${Math.max(250,b.width+12)} ${b.height+10}`);
  }
  const on=$('#flow .n.on'),box=$('#flowbox');
  if(on){
    const a=on.getBoundingClientRect(),c=box.getBoundingClientRect();
    if(a.top<c.top||a.bottom>c.bottom)box.scrollTop+=a.top-c.top-40;
  }
};
let fitTimer=0;
addEventListener('resize',()=>{clearTimeout(fitTimer);fitTimer=setTimeout(()=>{if(app.ws==='cpu')drawLA(true)},150)});

/* Account name */
label=function(){$('#bAcc').textContent=user?'Account: '+(user.displayName||user.email||'signed in').split(/[ @]/)[0]:'Guest: sign in'};
label();
app.flowFor=null;render();
