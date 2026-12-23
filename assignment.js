'use strict';
/* MicroTwin assignment tools. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const st=document.createElement('style');
st.textContent=`
.dev pre.con{min-height:96px;max-height:170px;cursor:text}
.con:focus{outline:2px solid #2b6cb0}.con:focus::after{content:"_"}
.kb{display:grid;gap:3px;margin-top:5px}.kb div{display:flex;gap:3px}
.kb button{flex:1;min-width:0;padding:3px 0;font-size:12px}
.ritems{display:grid;gap:6px;border:1px solid var(--edge);padding:8px 10px}
.ritems table{width:100%}.ritems td{padding:3px 6px 3px 0}.ritems td:last-child{text-align:right;white-space:nowrap}
.snaprow{display:grid;grid-template-columns:1fr auto auto;gap:5px;margin-top:4px}
@media print{
#report .prob+.prob{break-before:page}
#report .part{margin-top:6mm}
#report .part>h3{font-size:11pt;color:#111;margin:0 0 2.5mm}
#report ol{margin:0;padding-left:6mm}#report li{margin:0 0 1mm;padding-left:1mm}
#report .slices{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
#report .slices svg{width:100%;height:auto;break-inside:avoid;display:block}
#report .snap{break-inside:avoid;border:.4pt solid #ccc;padding:3mm;margin:0 0 4mm}
#report .snap h4{font-size:10pt;margin:0 0 2mm;font-weight:600}
#report .snap p{margin:0 0 1mm}
#report .devs{display:flex;flex-wrap:wrap;gap:3mm 7mm;margin-top:2mm;font-size:8.5pt;color:#555}
#report .devs pre{margin:1mm 0 0;padding:2mm;border:.4pt solid #bbb;min-width:55mm;max-width:150mm;white-space:pre-wrap;color:#111;font-size:9.5pt}
#report .bt{display:flex;gap:1mm;margin-top:1mm}
#report .bt i{width:5mm;height:5mm;border:.5pt solid #555;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:7.5pt;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#report .bt i.on{background:#f0a59d;font-weight:700}
}`;
document.head.append(st);

/* ===== Keep long output lists short ===== */
const outputA=CPU.prototype.output,powerA=CPU.prototype.power;
CPU.prototype.power=function(m,p){powerA.call(this,m,p);this.outBase=0};
CPU.prototype.output=function(p,v){
  const n=this.outs.length,note=this.rec.note;outputA.call(this,p,v);
  if(this.rec.note!==note&&this.outs[n])this.outs[n].blocked=true;
  if(this.outs.length>20000){this.outs.splice(0,5000);this.outBase=(this.outBase||0)+5000}
};

/* ===== I/O terminal: screen and keyboard ===== */
const inPort=d=>Number.isInteger(d.q)&&d.q>=0&&d.q<256?d.q:0;
const cleared=new WeakMap();
function screenText(d,c=cpu){
  const k=cleared.get(d),from=k&&k.o===c.outs?Math.max(0,k.a-(c.outBase||0)):0;let t='';
  for(let i=from;i<c.outs.length;i++){
    const o=c.outs[i];if(o[0]!==d.p||o.blocked)continue;const v=o[1];
    if(v===12)t='';else if(v===8)t=t.slice(0,-1);else if(v===10)t+='\n';else if(v!==13)t+=v>31&&v<127?String.fromCharCode(v):'.';
  }
  return t.slice(-4000);
}
const KEYS=['1234567890','qwertyuiop','asdfghjkl','zxcvbnm?!'];
DEV.console={n:'I/O terminal',
  h:(d,i)=>`<div class="row" style="margin-top:5px"><label>Keyboard port <input class="short mono" data-set="devq:${i}" value="${h2(inPort(d))}"></label></div><p class="dim" style="margin:4px 0 0">The first port is the screen. Click the screen and type.</p><pre class="tx con" tabindex="0" data-con="${i}" role="textbox" aria-label="Terminal screen. Type here to send keys."></pre><div class="row" style="margin-top:5px"><button data-act="conclr:${i}">Clear</button><span class="dim qn"></span></div><details style="margin-top:5px"><summary>On-screen keyboard</summary><div class="kb">${KEYS.map(r=>`<div>${[...r].map(c=>`<button data-act="conkey:${i}:${c.charCodeAt(0)}">${c}</button>`).join('')}</div>`).join('')}<div><button data-act="conkey:${i}:32">Space</button><button data-act="conkey:${i}:13">Enter</button></div></div></details>`,
  u:(d,e)=>{const p=e.querySelector('.tx'),t=screenText(d),q=e.querySelector('.qn'),n=(cpu.queue[inPort(d)]||[]).length;if(p.textContent!==t){p.textContent=t;p.scrollTop=p.scrollHeight}q.textContent=n?`${n} ${n===1?'key':'keys'} waiting to be read`:''}
};
ACT.conkey=(i,c)=>{const d=app.devs[i];if(!d)return;const q=inPort(d);(cpu.queue[q]=cpu.queue[q]||[]).push(+c&255);drawLab()};
ACT.conclr=i=>{const d=app.devs[i];if(!d)return;cleared.set(d,{o:cpu.outs,a:(cpu.outBase||0)+cpu.outs.length});cpu.queue[inPort(d)]=[];drawLab()};
SET.devq=(v,e,i)=>{const n=hexIn(v,255);if(n===null)status('Enter a port from 00H to FFH.',true);else app.devs[i].q=n;store();buildLab();drawLab()};
document.addEventListener('keydown',e=>{
  const c=e.target.closest&&e.target.closest('[data-con]');if(!c||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key==='Enter'?13:e.key==='Backspace'?8:e.key.length===1&&e.key.charCodeAt(0)<127?e.key.charCodeAt(0):-1;
  if(k<0)return;e.preventDefault();ACT.conkey(c.dataset.con,k);
});
const okDev=d=>!!d&&has(DEV,d.t)&&Number.isInteger(d.p)&&d.p>=0&&d.p<256;
if(Array.isArray(saved.devs))app.devs=saved.devs.filter(okDev);
const devaddA=ACT.devadd;
ACT.devadd=()=>{const n=app.devs.length;devaddA();const d=app.devs[n];if(d&&d.t==='console'){d.p=2;d.q=0;store();buildLab();drawLab()}};

/* ===== Ready-made lab setups ===== */
const SETUPS={
  basic:{n:'LEDs on 00H, switches on 01H',ppi:false,d:[{t:'leds',p:0},{t:'switches',p:1}]},
  sw:{n:'8255: switches on A, LEDs on B',ppi:true,d:[{t:'switches',p:0},{t:'leds',p:1}]},
  term:{n:'8255: keyboard on A, screen on C',ppi:true,d:[{t:'console',p:2,q:0}]},
  two:{n:'No 8255: switches on 01H and 02H',ppi:false,d:[{t:'switches',p:1},{t:'switches',p:2}]}
};
const buildLabA=buildLab;
buildLab=function(){
  buildLabA();const r=$('#ws-lab .benchr>.row');
  if(r)r.insertAdjacentHTML('beforeend',`<label style="margin-left:14px">Ready-made setup <select data-set="setup"><option value="">Choose...</option>${Object.keys(SETUPS).map(k=>`<option value="${k}">${SETUPS[k].n}</option>`).join('')}</select></label>`);
};
SET.setup=v=>{
  const S=SETUPS[v];if(!S)return;
  app.devs=S.d.map(d=>({...d}));app.cfg.ppi=S.ppi;app.cfg.ppiBase=0;store();buildLab();ACT.reset();
  if(!app.stale)status('Setup changed. The program was reset.');
};

/* ===== Save devices with each program ===== */
function normDev(x){
  if(!x||!Array.isArray(x.d))return null;const c=x.c||{},n=(v,lo,hi,e)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:e;
  return{d:x.d.filter(okDev).slice(0,20).map(d=>d.t==='console'?{t:d.t,p:d.p,q:inPort(d)}:{t:d.t,p:d.p}),
    c:{rom:n(c.rom,-1,65534,-1),mmio:n(c.mmio,-1,65280,-1),ppi:!!c.ppi,ppiBase:n(c.ppiBase,0,252,0),timer:n(c.timer,0,1e9,0)}};
}
const normMoreA=normMore;
normMore=function(x){
  const o=normMoreA(x),src=x&&Array.isArray(x.files)?x.files:[];
  for(const f of o.files){
    const s=src.find(y=>y&&y.id===f.id&&String(y.name).slice(0,60)===f.name&&(+y.t||0)===f.t),d=s&&!f.del?normDev(s.dev):null;
    if(d)f.dev=d;
  }
  return o;
};
more=readMore();
const fsaveA=ACT.fsave,fopenA=ACT.fopen;
ACT.fsave=()=>{
  const name=$('#fn').value.trim(),t0=Date.now();fsaveA();
  const f=more.files.find(y=>y.name===name&&y.id===app.id&&!y.del&&y.t>=t0);
  if(f){f.dev=normDev({d:app.devs,c:app.cfg});saveMore()}
};
ACT.fopen=i=>{
  const f=liveFiles()[i];fopenA(i);
  if(!f||!f.dev||app.id!==f.id||ta.value!==f.code)return;
  app.devs=f.dev.d.map(d=>({...d}));Object.assign(app.cfg,f.dev.c);store();ACT.reset();
  if(!app.stale)status('Program and devices opened.');
};

/* ===== Clean code copied from a PDF ===== */
function tokens(s){
  const out=[];let c='';
  for(let i=0;i<s.length;i++){const j=quoteEnd(s,i);if(j>i){c+=s.slice(i,j+1);i=j}else if(s[i]===' '){if(c)out.push(c);c=''}else c+=s[i]}
  if(c)out.push(c);return out;
}
function cleanCode(text,id){
  const ch=CHIPS[id],ot=CHIPS[other(id)],src=text.replace(/[\u2018\u2019\u201B]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/[\t\u00a0]/g,' ');
  const M='LD|MVI|MOV|OUT|IN|LDA|STA|JP|JMP|JNZ|HALT|HLT|LXI|ADD|DEC|DCR',up=(src.match(new RegExp(`\\b(${M})\\b`,'g'))||[]).length,low=(src.match(new RegExp(`\\b(${M.toLowerCase()})\\b`,'g'))||[]).length,caps=up>0&&up>=low;
  const word=w=>{const u=w.toUpperCase();return(!caps||w===u)&&(has(ch.byName,u)||has(ot.byName,u)||DIR.has(u))};
  const valid=(s,chips=[ch,ot])=>{
    if(/,\s*$/.test(s))return false;
    const m=s.match(/^([A-Za-z]+)\s*,?\s*(.*)$/);
    if(!m||!word(m[1]))return false;
    const mn=m[1].toUpperCase(),ops=m[2]?splitOps(m[2]):[];
    if(DIR.has(mn))return mn==='END'||ops.length>0;
    return chips.some(k=>!!findIns(k,mn,ops));
  };
  const cut=s=>{
    const t=tokens(s);
    /* CPI followed by a number is the 8085 instruction */
    const first=/^CPI$/i.test(t[0]||'')&&/^\d/.test(t[1]||'')?2:1;
    /* Try the chosen processor first, then the other one */
    for(const chips of[[ch],[ot]])for(let n=first;n<=t.length;n++){
      if(!valid(t.slice(0,n).join(' '),chips))continue;
      if(n===1&&t[1]&&CC.includes(t[1])&&valid(t[0]+' '+t[1],chips))n=2;
      while(t[n]&&t[n][0]===','&&t[n+(t[n]===','?1:0)])n+=t[n]===','?2:1;
      while(/^[+-]$/.test(t[n]||'')&&/^\d/.test(t[n+1]||''))n+=2;
      return[t.slice(0,n).join(' '),t.slice(n).join(' ')];
    }
    return null;
  };
  const out=[];let fixed=0;
  for(const raw of src.split(/\r?\n/)){
    const s=raw.trim();
    if(!s){out.push('');continue}
    if(s[0]===';'){out.push(s);continue}
    if(/^(page \d+ of \d+.*|label\s+source code.*|source code( .*)?|sp[hc] \d+:.*|nb:.*)$/i.test(s)){fixed++;continue}
    const[b0,note]=cutComment(s),body=b0.trim();
    let a=body.replace(/^\d{1,3}[.)]?\s+(?=[A-Za-z_])/,'').replace(/^[0-9A-F]{4}\s+(?:[0-9A-F]{2}\s+){0,4}(?=[A-Za-z_])/,'');
    if(a!==body)fixed++;
    let label='',r=null;const m=a.match(/^([A-Za-z_]\w*)\s*:\s*(.*)$/);
    if(m){label=m[1];r=m[2]?cut(m[2]):['','']}
    else{
      r=cut(a);
      if(!r){const t=tokens(a);if(t.length>1&&/^[A-Za-z_]\w*$/.test(t[0])&&word(t[1])){r=cut(t.slice(1).join(' '));label=r?t[0]:''}}
    }
    if(!r){out.push('; '+a+(note?' '+note:''));fixed++;continue}
    if(r[1])fixed++;
    const c=[r[1].replace(/^[-;:\s]+/,''),note].filter(Boolean).join(' '),code=(label?label+':':'').padEnd(8)+r[0];
    out.push((c?code.padEnd(26)+'; '+c:code).trimEnd());
  }
  return{text:out.join('\n'),fixed};
}
function insertText(t){ta.focus();if(!document.execCommand('insertText',false,t)){ta.setRangeText(t,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'))}}
const tidied=n=>setTimeout(()=>{if(!app.stale)status(`${n} ${n===1?'line was':'lines were'} tidied. Press Ctrl+Z to undo.`)},600);
ta.addEventListener('paste',e=>{
  const t=e.clipboardData&&e.clipboardData.getData('text/plain');if(!t||!/\n/.test(t.trim()))return;
  const c=cleanCode(t,app.id);if(c.fixed<2)return;
  e.preventDefault();insertText(c.text);tidied(c.fixed);
});
function cleanAll(){const c=cleanCode(ta.value,app.id);if(!c.fixed){status('Nothing needed tidying.');return}ACT.ws('code');ta.focus();ta.select();insertText(c.text);tidied(c.fixed)}

/* ===== Programs and snapshots for the report ===== */
const WK='microtwin-work',str=(v,n)=>String(v===undefined||v===null?'':v).slice(0,n);
function normWork(x){
  const snap=s=>s&&has(CHIPS,s.id)&&typeof s.code==='string'&&Array.isArray(s.regs)&&Array.isArray(s.flags)&&Array.isArray(s.dev);
  const o={items:[],snaps:[]};if(!x||typeof x!=='object')return o;
  if(Array.isArray(x.snaps))o.snaps=x.snaps.filter(snap).slice(-30);
  if(Array.isArray(x.items))o.items=x.items.filter(i=>i&&has(CHIPS,i.id)&&typeof i.code==='string').slice(0,12).map(i=>({title:str(i.title,120),id:i.id,code:i.code,alg:str(i.alg,6000),note:str(i.note,6000),res:i.res&&Array.isArray(i.res.regs)&&Array.isArray(i.res.flags)&&Array.isArray(i.res.mem)?i.res:null,snaps:(Array.isArray(i.snaps)?i.snaps:[]).filter(snap)}));
  return o;
}
let work;try{work=normWork(JSON.parse(localStorage.getItem(WK)))}catch(e){work=normWork(null)}
const saveWork=()=>{try{localStorage.setItem(WK,JSON.stringify(work));return true}catch(e){status('There is no room to save this. Remove some snapshots or programs.',true);return false}};
const regList=()=>{const s=cpu.s;return['A','B','C','D','E','H','L'].map(k=>[k,h2(s[k])]).concat([['SP',h4(s.SP)],['PC',h4(s.PC)]],cpu.z&&(s.IX||s.IY)?[['IX',h4(s.IX)],['IY',h4(s.IY)]]:[])};
const flagList=()=>cpu.ch.flags.filter(x=>x[2]!=='Undocumented').map(([b,n])=>[n,cpu.s.F>>b&1]);
function results(from){
  const s=cpu.s;if(!s.N)return null;const a0=Math.min(65472,(hexIn(from||firstWrite(),65535)||0)&0xFFF0);
  return{N:s.N,T:s.T,done:s.halted,time:timeText(s.T),mhz:mhz(),regs:regList(),flags:flagList(),mem:[0,1,2,3].map(i=>[h4(a0+i*16),[...cpu.mem.slice(a0+i*16,a0+i*16+16)].map(h2).join(' ')])};
}
function devView(d,i){
  const e=document.createElement('div');e.innerHTML=DEV[d.t].h(d,i);if(DEV[d.t].u)DEV[d.t].u(d,e);
  const t=e.querySelector('.lcd,.tx');return{t:d.t,n:DEV[d.t].n,p:hs(d.p),v:cpu.ports[d.p],x:t?t.textContent:null};
}
const mySnaps=()=>work.snaps.filter(s=>s.id===app.id&&s.code===ta.value);
ACT.snap=()=>{
  if(app.stale||!app.asm.at.size){status('Write or correct the program before taking a snapshot.',true);return}
  const R=app.last;
  work.snaps.push({k:String(Date.now())+Math.floor(Math.random()*1000),id:app.id,code:ta.value,cap:R?`Step ${cpu.s.N}: ${R.text}`:'Before the first step',T:cpu.s.T,regs:regList(),flags:flagList(),dev:app.devs.filter(d=>!['keypad','input','once'].includes(d.t)).map(devView)});
  while(work.snaps.length>30)work.snaps.shift();
  if(saveWork())status(`Snapshot ${mySnaps().length} saved for the lab report.`);
};
$('[data-act="reset"]').insertAdjacentHTML('afterend','<button data-act="snap" title="Save the registers and devices for your lab report">Snapshot</button>');
const findSnap=k=>[...work.snaps,...work.items.flatMap(i=>i.snaps)].find(s=>s.k===k);
SET.snapcap=(v,e,k)=>{const s=findSnap(k);if(s){s.cap=v.slice(0,120);saveWork()}};
const snapRows=L=>L.map(s=>`<div class="snaprow"><input data-set="snapcap:${s.k}" value="${esc(s.cap)}" aria-label="Snapshot caption"><button data-act="snapimg:${s.k}">Save image</button><button data-act="snapdel:${s.k}">Remove</button></div>`).join('');
ACT.snapdel=k=>{
  work.snaps=work.snaps.filter(s=>s.k!==k);for(const i of work.items)i.snaps=i.snaps.filter(s=>s.k!==k);saveWork();
  if($('#it-title')){itRead();itEdit(itNow)}else{repKeep();repConfirm()}
};
ACT.snapimg=k=>{
  const o=findSnap(k);if(!o)return;
  const c=document.createElement('canvas'),g=c.getContext('2d'),W=1000,rows=o.dev.map(d=>d.x===null?null:(d.x||' ').split('\n').flatMap(l=>l.match(/.{1,84}/g)||[' ']).slice(-14)),H=190+o.dev.reduce((n,d,i)=>n+(rows[i]?52+rows[i].length*22:78),0);
  c.width=W*2;c.height=H*2;g.scale(2,2);g.fillStyle='#fff';g.fillRect(0,0,W,H);
  const T=(t,x,y,f,col)=>{g.font=f;g.fillStyle=col||'#111';g.fillText(t,x,y)};
  T(o.cap,30,42,'600 22px "Segoe UI",Arial,sans-serif');T(`${CHIPS[o.id].name}, ${o.T} T-states, ${new Date().toLocaleDateString('en-GB')}`,30,68,'14px "Segoe UI",Arial,sans-serif','#666');
  T(o.regs.map(r=>r.join('=')).join('  '),30,108,'18px Consolas,monospace');T(o.flags.map(r=>r.join('=')).join('  '),30,138,'18px Consolas,monospace');
  let y=170;
  o.dev.forEach((d,i)=>{
    T(`${d.n}, port ${d.p}`,30,y,'600 14px "Segoe UI",Arial,sans-serif','#555');y+=12;
    if(rows[i]){g.strokeStyle='#aaa';g.strokeRect(30,y,W-60,rows[i].length*22+12);rows[i].forEach((l,j)=>T(l,40,y+23+j*22,'17px Consolas,monospace'));y+=rows[i].length*22+40}
    else{for(let b=7;b>=0;b--){const x=46+(7-b)*36,on=d.v>>b&1;g.beginPath();g.arc(x,y+16,13,0,7);g.fillStyle=on?'#d32f2f':'#ddd';g.fill();T(String(on),x-5,y+22,'15px Consolas,monospace',on?'#fff':'#333')}y+=66}
  });
  c.toBlob(b=>{const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='microtwin-snapshot.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)});
};

/* ===== Report dialog ===== */
let itNow=-1;
const repKeepA=repKeep;
repKeep=function(){repKeepA();const a=$('#rx-alg');if(a){repDraft.alg=a.value;try{sessionStorage.setItem('microtwin-report',JSON.stringify(repDraft))}catch(e){}}};
const algBox=(id,v,rows)=>`<textarea id="${id}" rows="${rows}" placeholder="One step on each line. Numbers are added for you.">${esc(v||'')}</textarea>`;
const repConfirmA=repConfirm;
repConfirm=function(){
  repConfirmA();const I=work.items,S=mySnaps();
  $('#dlg .rsaved').insertAdjacentHTML('afterend',`<div class="ritems"><b>Programs in this report</b>${I.length?`<table>${I.map((x,i)=>`<tr><td>${i+1}. ${esc(x.title)}</td><td>${CHIPS[x.id].name}</td><td class="dim">${x.res?`${x.snaps.length} snapshots`:'no results'}</td><td><button data-act="itedit:${i}">Edit</button> <button data-act="itup:${i}" ${i?'':'disabled'}>Up</button> <button data-act="itdel:${i}">Remove</button></td></tr>`).join('')}</table>`:'<span class="dim">The program in the editor is used. To put several programs in one report, add each one here.</span>'}<div class="row"><button data-act="itadd" ${I.length>11||!app.asm.at.size||app.stale?'disabled':''}>Add the program in the editor</button>${I.length?'<button data-act="itclear">Remove all</button>':''}</div></div>`);
  if(I.length){const w=$('#dlg [data-act="reprun"]');if(w)w.closest('p').remove();$('#rx-mem').disabled=true}
  else{
    $('#rx-aim').insertAdjacentHTML('afterend',`<label for="rx-alg">Algorithm</label>${algBox('rx-alg',repDraft.alg,3)}`);
    if(S.length)$('#dlg .ritems').insertAdjacentHTML('afterend',`<div><b>Snapshots</b>${snapRows(S)}</div>`);
  }
};
$('#dlg').addEventListener('input',()=>{if($('#it-title'))itRead();else if($('#rx-title'))repKeep()});
function itEdit(i){
  itNow=+i;const x=work.items[itNow];if(!x){repConfirm();return}
  dialog(`<div class="rep"><h3>Program ${itNow+1}</h3><div class="rform"><label for="it-title">Heading</label><input id="it-title" maxlength="120" value="${esc(x.title)}"><label for="it-alg">Algorithm</label>${algBox('it-alg',x.alg,6)}<label for="it-note">Discussion</label><textarea id="it-note" rows="4" placeholder="What the program does and what you observed">${esc(x.note)}</textarea></div>
  <p class="${x.res?'dim':'bad'}">${x.res?`Results saved after ${x.res.N} instructions, ${x.res.T} T-states.`:'No results yet. Run this program, then choose Update from editor.'}</p>${x.snaps.length?`<div><b>Snapshots</b>${snapRows(x.snaps)}</div>`:''}
  <p id="rmsg" class="bad" role="status"></p><div class="row"><button class="go" data-act="itback">Done</button><button data-act="itrep">Update from editor</button><button data-act="itopen">Open in editor</button></div></div>`);
}
function itRead(){const x=work.items[itNow];if(!x||!$('#it-title'))return;x.title=$('#it-title').value;x.alg=$('#it-alg').value;x.note=$('#it-note').value;saveWork()}
const grab=()=>({id:app.id,code:ta.value,res:results(),snaps:mySnaps().map(s=>JSON.parse(JSON.stringify(s)))});
ACT.itadd=()=>{
  repKeep();const c=app.asm.lines.find(L=>!L.text&&L.comment);
  work.items.push({title:c?c.comment.slice(0,120):`Program ${work.items.length+1}`,alg:repDraft.alg||'',note:'',...grab()});
  repDraft.alg='';if(!saveWork()){work.items.pop();return}itEdit(work.items.length-1);
};
ACT.itedit=i=>{repKeep();itEdit(i)};
ACT.itback=()=>{itRead();repConfirm()};
ACT.itup=i=>{i=+i;repKeep();const L=work.items;if(i>0)[L[i-1],L[i]]=[L[i],L[i-1]];saveWork();repConfirm()};
ACT.itdel=i=>{if(!confirm('Remove this program from the report?'))return;repKeep();work.items.splice(+i,1);saveWork();repConfirm()};
ACT.itclear=()=>{if(!confirm('Remove every program from the report?'))return;repKeep();work.items=[];saveWork();repConfirm()};
ACT.itrep=()=>{
  itRead();const x=work.items[itNow];if(app.stale||!app.asm.at.size){$('#rmsg').textContent='Correct the program in the editor first.';return}
  if((x.id!==app.id||x.code!==ta.value)&&!confirm('The editor holds a different version. Replace the program in the report?'))return;
  Object.assign(x,grab());saveWork();itEdit(itNow);
};
ACT.itopen=()=>{itRead();const x=work.items[itNow];$('#dlg').close();openProgram(x.id,x.code)};
const labReportA=labReport;
labReport=function(){
  if(work.items.length&&(app.stale||!app.asm.at.size)){pause();if(repReady(more.rep))repConfirm();else repEdit();return}
  labReportA();
};

/* ===== Report pages ===== */
function flowPrint(a){
  const f=flowchart(a),m=f.match(/^<svg width="(\d+)" height="([\d.]+)"/);if(!m)return'';
  const body=f.replace('id="ar"','id="arp"').replace(/url\(#ar\)/g,'url(#arp)'),H=+m[2],view=(y,h,style)=>body.replace(/^<svg width="\d+" height="[\d.]+"/,`<svg viewBox="0 ${y} ${m[1]} ${h}" style="${style}"`);
  if(H<=950)return`<div class="flowc whole">${view(0,H,`width:${Math.min(84,215*m[1]/H).toFixed(1)}mm`)}</div>`;
  const ends=[];let q;
  for(const re of[/<rect class="n"[^>]* y="([\d.]+)" width="\d+" height="([\d.]+)"/g,/d="M140 ([\d.]+)L245 [\d.]+L140 ([\d.]+)L35/g,/d="M38 ([\d.]+)H255L242 ([\d.]+)H25Z"/g])while((q=re.exec(body)))ends.push(re.source.startsWith('<rect')?+q[1]+ +q[2]:+q[2]);
  ends.sort((x,y)=>x-y);const cuts=[0];
  while(H-cuts[cuts.length-1]>900){const y=cuts[cuts.length-1],e=ends.filter(v=>v>y+20&&v<=y+888).pop();cuts.push(e?e+12:y+900)}
  cuts.push(H);
  return`<p>Read down each column, then continue at the top of the next one.</p><div class="slices">${cuts.slice(0,-1).map((y,i)=>view(y,cuts[i+1]-y,'')).join('')}</div>`;
}
const SEG=['M12 6H42','M45 9V37','M45 45V73','M12 76H42','M9 45V73','M9 9V37','M12 41H42','M53 76H54'];
function devPrint(d){
  const v=+d.v||0,bits=(L,t)=>`<div class="bt">${L.map((b,i)=>`<i class="${v>>b&1?'on':''}">${t?t[i]:v>>b&1}</i>`).join('')}</div>`;
  const body=d.x!==null&&d.x!==undefined?`<pre class="m">${esc(d.x)||' '}</pre>`:d.t==='traffic'?bits([0,1,2],['R','A','G']):d.t==='seg'?`<svg width="34" height="50" viewBox="0 0 58 84">${SEG.map((p,i)=>`<path d="${p}" stroke-width="6" stroke-linecap="round" stroke="${v>>i&1?'#c62828':'#e2e2e2'}"/>`).join('')}</svg>`:bits([7,6,5,4,3,2,1,0]);
  return`<div>${esc(d.n)}, port ${esc(d.p)}${body}</div>`;
}
function itemParts(x,D){
  const P=[],a=assemble(x.code,x.id),L=a.lines.filter(l=>l.text||l.label),notes=L.some(l=>l.comment),lines=t=>t.split('\n').map(s=>s.trim()).filter(Boolean),text=t=>lines(t).map(s=>`<p>${esc(s)}</p>`).join('');
  if((x.alg||'').trim())P.push(['Algorithm',`<ol>${lines(x.alg).map(s=>`<li>${esc(s.replace(/^(\d+|[ivx]+)[.)]\s*/i,''))}</li>`).join('')}</ol>`]);
  if(D.fl!==false){const f=flowPrint(a);if(f)P.push(['Flowchart',f])}
  P.push(['Program list',`<table class="prog"><thead><tr><th>Label</th><th>Source code</th><th>Address</th><th>Machine code</th>${notes?'<th>Comments</th>':''}</tr></thead><tbody>${L.map(l=>`<tr><td class="m">${esc(l.label)}</td><td class="m">${esc(l.text)}</td><td class="m">${l.addr===null?'':h4(l.addr)}</td><td class="m">${l.bytes.map(h2).join(' ')}</td>${notes?`<td>${esc(l.comment)}</td>`:''}</tr>`).join('')}</tbody></table>`]);
  const r=x.res;
  if(r){
    const grid=(t,q)=>`<h4>${t}</h4><table class="vals"><tr>${q.map(c=>`<th>${esc(c[0])}</th>`).join('')}</tr><tr>${q.map(c=>`<td class="m">${esc(c[1])}</td>`).join('')}</tr></table>`;
    let h=`<div class="stats"><div><b>${r.done?'Completed':'Not completed'}</b>Status</div><div><b>${+r.N}</b>Instructions run</div><div><b>${+r.T}</b>T-states</div><div><b>${esc(r.time)}</b>Time at ${esc(r.mhz)} MHz</div></div>${grid('Registers (hex)',r.regs)}${grid('Flags',r.flags)}`;
    if(D.sm!==false)h+=`<h4>Memory (hex)</h4><table class="vals memo"><tr><th></th>${[...Array(16)].map((_,i)=>`<th>${i.toString(16).toUpperCase()}</th>`).join('')}</tr>${r.mem.map(q=>`<tr><th>${esc(q[0])}</th>${String(q[1]).split(' ').map(v=>`<td class="m ${v==='00'?'nil':''}">${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`;
    P.push(['Results',h,'whole']);
  }
  if(x.snaps&&x.snaps.length)P.push(['Snapshots',x.snaps.map(s=>`<div class="snap"><h4>${esc(s.cap)}</h4><p class="m">${s.regs.map(q=>esc(q.join('='))).join('  ')}</p><p class="m">${s.flags.map(q=>esc(q.join('='))).join('  ')}</p>${s.dev.length?`<div class="devs">${s.dev.map(devPrint).join('')}</div>`:''}</div>`).join('')]);
  if((x.note||'').trim())P.push(['Discussion',text(x.note)]);
  return P;
}
repPage=function(r,D){
  const G=r.mode==='group',P=repPeople(r),many=work.items.length>0,I=many?work.items:[{id:app.id,code:ta.value,alg:D.alg,note:'',res:results(D.mem),snaps:mySnaps()}];let no=0;
  const para=t=>t.trim().split(/\n+/).map(x=>`<p>${esc(x)}</p>`).join(''),sec=(t,h,c)=>`<section class="${c||''}"><h2><span>${++no}</span>${esc(t)}</h2>${h}</section>`;
  const date=new Date((D.date||today())+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const meta=[...(G?[]:[['Name',P[0].n],['Registration number',P[0].r]]),['Course',r.course],['Year of study',r.year],['Unit',r.unit],['Date',date],['Processor',[...new Set(I.map(x=>CHIPS[x.id].name))].join(' and ')]].filter(x=>x[1]);
  let h=`<header><div>${[r.inst,r.dept].filter(Boolean).map(esc).join('<br>')}</div><div>Laboratory report</div></header><h1>${esc(D.title.trim()||'Laboratory report')}</h1><dl>${meta.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  if(G)h+=`<table class="people"><thead><tr><th>No.</th><th>Group member</th><th>Registration number</th></tr></thead><tbody>${P.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.n)}</td><td>${esc(p.r)}</td></tr>`).join('')}</tbody></table>`;
  if((D.aim||'').trim())h+=sec('Aim',para(D.aim));
  if(many)for(const x of I)h+=sec(x.title||'Program',itemParts(x,D).map(([t,b,c])=>`<div class="part ${c||''}"><h3>${t}</h3>${b}</div>`).join(''),'prob');
  else for(const[t,b,c]of itemParts(I[0],D))h+=sec(t,b,c);
  if((D.disc||'').trim())h+=sec(many?'General discussion':'Discussion',para(D.disc));
  if((D.conc||'').trim())h+=sec('Conclusion',para(D.conc));
  return h+'<footer>Assembled and simulated with MicroTwin, created by Henry Wambua.</footer>';
};

/* ===== Menu and tests ===== */
const fileA=MENU.File;
MENU.File=()=>[...fileA(),0,['Clean pasted code','',cleanAll],['Take a snapshot','',ACT.snap]];
const selfTestB=selfTest;
selfTest=function(){
  const out=selfTestB(),ok=(n,f)=>{let v=false,m='';try{v=f()}catch(e){m=' ('+(e.m||e.message)+')'}out.push([n+m,!!v])};
  ok('Clean code: remarks become comments',()=>{const c=cleanCode('Label Source code Remarks\nstart LD A,08H Load the first number\nOUT (02H), A Print it\nand carry on\nHALT Stop','z80'),a=assemble(c.text,'z80');return c.fixed>=4&&!a.errs.length&&a.used.size===5});
  let untidy='';
for(const e of EX)for(const id of['z80','i8085']){
  if(untidy||!cleanCode(e[id],id).fixed)continue;
  const line=e[id].split('\n').find(l=>cleanCode(l,id).fixed);
  untidy=` [${e.n}, ${id}: ${line||'line not found'}]`;
}
ok('Clean code: tidy programs are left alone'+untidy,()=>!untidy);
  ok('Clean code: keeps RET Z, spaced operands and text',()=>{const a=assemble(cleanCode('RET Z leave early\nLD (2050H), A store it\nDB "A B C",0 text','z80').text,'z80');return!a.errs.length&&a.lines[0].bytes[0]===0xC8&&a.lines[1].bytes[0]===0x32&&a.lines[2].bytes.length===6});
  ok('I/O terminal: screen and keyboard',()=>{const a=assemble('IN A,(00H)\nOUT (02H),A\nLD A,21H\nOUT (02H),A\nHALT','z80'),c=new CPU('z80');for(const L of a.lines)L.bytes.forEach((b,k)=>{c.mem[L.addr+k]=b});c.power('zero',0);c.queue[0]=[0x79];while(c.step());return screenText({p:2,q:0},c)==='y!'});
  ok('Saved programs keep their devices',()=>{const m=normMore({files:[{name:'x',id:'z80',code:'NOP',t:5,dev:{d:[{t:'console',p:2,q:0}],c:{ppi:true}}}]}),n=mergeMore(m,normMore(null));return n.files[0].dev.d[0].q===0&&n.files[0].dev.c.ppi});
  ok('Report page is created',()=>{const x={id:'z80',code:EX[4].z80,alg:'1. One\n2. Two',note:'',res:null,snaps:[]},h=itemParts(x,{}).map(p=>p.join('')).join('');return h.includes('<li>One</li>')&&h.includes('Program list')&&h.includes('arp')});
  ok('Long flowcharts are split into columns',()=>flowPrint(assemble(Array(40).fill('LD A,1\nOUT (0),A').join('\n')+'\nHALT','z80')).split('<svg').length>2);
  return out;
};
}
/* ===== Terminal with a visible screen and keyboard ===== */
{
const st=document.createElement('style');
st.textContent=`
.wideterm .term{display:grid;grid-template-columns:minmax(240px,1fr) minmax(410px,1.3fr);gap:12px;margin-top:8px}
.dev pre.con.scr{height:228px;min-height:0;max-height:none;margin:0;padding:9px 11px;background:#12241b;color:#b9f6c6;border:6px solid #39423b;border-radius:5px;font-size:15px;line-height:1.4;overflow:auto;white-space:pre-wrap;cursor:text}
.dev pre.con.scr:empty::before{content:attr(data-ph);color:#7fae8b}
.dev pre.con.scr::after{content:"\\2588";color:#b9f6c6;animation:tblink 1.1s steps(1) infinite}
.dev pre.con.scr:empty::after{content:""}
.dev pre.con.scr:focus{outline:2px solid #2b6cb0;outline-offset:1px}
@keyframes tblink{50%{opacity:0}}
.tbar{display:flex;gap:8px;align-items:center;margin-top:7px}
.tlamp{width:11px;height:11px;border-radius:50%;background:#999;border:1px solid #666;flex:none}
.tlamp.go{background:#3fa34d}.tlamp.end{background:#d98200}
.vkb{display:grid;gap:5px;align-content:start;background:#c9d3c0;border:1px solid var(--edge);border-radius:5px;padding:9px}
[data-theme=dark] .vkb{background:#39453d}
.vkb div{display:flex;gap:4px}
.vkb .in1{padding-left:14px}.vkb .in2{padding-left:24px}
.vk{flex:1 1 0;min-width:0;height:36px;padding:0;font:600 14px "Segoe UI",Tahoma,Arial,sans-serif;color:#1a1a1a;background:#fffdf4;border:1px solid #8f9a86;border-bottom-width:3px;border-radius:4px}
.vk.num{background:#cfe1f7}.vk.sym{background:#f8e7b0}
.vk.act{background:#f7cba9}.vk.ent{background:#b9e0ae}.vk.del{background:#f5bdbd}
.vk.w2{flex-grow:1.9}.vk.w6{flex-grow:7}
.vk:hover:not(:disabled){background:#fff;border-color:#4a5a43}
.vk:active,.vk.hit{transform:translateY(2px);border-bottom-width:1px;background:#91c9f7!important}
.vk[aria-pressed=true]{background:#91c9f7}
@media(max-width:1240px){.wideterm .term{grid-template-columns:minmax(0,1fr)}.dev pre.con.scr{height:150px}}
@media(max-width:520px){.vk{height:32px;font-size:12px}.vkb .in1,.vkb .in2{padding-left:0}}
@media(prefers-reduced-motion:reduce){.dev pre.con.scr::after{animation:none}}`;
document.head.append(st);

const port=d=>Number.isInteger(d.q)&&d.q>=0&&d.q<256?d.q:0;
const wiped=new WeakMap();
function shown(d){
  const o=cpu.outs,w=wiped.get(d);let t='';
  for(let i=w&&w.o===o?Math.max(0,w.a-(cpu.outBase||0)):0;i<o.length;i++){
    if(o[i][0]!==d.p||o[i].blocked)continue;const v=o[i][1];
    if(v===12)t='';else if(v===8)t=t.slice(0,-1);else if(v===10)t+='\n';else if(v!==13)t+=v>31&&v<127?String.fromCharCode(v):'.';
  }
  return t.slice(-4000);
}
const ROWS=[['1234567890-=','!@#$%^&*()_+'],['qwertyuiop[]','QWERTYUIOP{}'],["asdfghjkl;'",'ASDFGHJKL:"'],['zxcvbnm,./','ZXCVBNM<>?']];
let shift=false;
const kind=c=>/\d/.test(c)?'num':/[a-z]/.test(c)?'':'sym';
function keyboard(i){
  const row=r=>[...ROWS[r][0]].map((c,k)=>{const b=c.charCodeAt(0),s=ROWS[r][1].charCodeAt(k);return`<button type="button" class="vk ${kind(c)}" data-act="vkey:${i}:${b}:${s}" data-b="${b}" data-s="${s}">${esc(String.fromCharCode(shift?s:b))}</button>`}).join('');
  const key=(n,code,c)=>`<button type="button" class="vk ${c}" data-act="vkey:${i}:${code}:${code}" data-b="${code}" data-s="${code}" data-fixed>${n}</button>`;
  return`<div class="vkb" aria-label="Keyboard"><div>${row(0)}${key('Delete',8,'del w2')}</div><div class="in1">${row(1)}</div><div class="in2">${row(2)}${key('Enter',13,'ent w2')}</div><div><button type="button" class="vk act w2" data-act="vshift" data-shift aria-pressed="${shift}">Shift</button>${row(3)}</div><div>${key('Space',32,'w6')}<button type="button" class="vk act w2" data-act="conclr:${i}">Clear screen</button></div></div>`;
}
function relabel(){
  $$('.vk[data-b]:not([data-fixed])').forEach(b=>{b.textContent=String.fromCharCode(shift?+b.dataset.s:+b.dataset.b)});
  $$('.vk[data-shift]').forEach(b=>b.setAttribute('aria-pressed',shift));
}
ACT.vshift=()=>{shift=!shift;relabel()};
ACT.vkey=(i,b,s)=>{const c=shift?+s:+b;if(shift){shift=false;relabel()}ACT.conkey(i,c)};
ACT.conkey=(i,c)=>{
  const d=app.devs[i];if(!d)return;const q=port(d);c=+c&255;
  (cpu.queue[q]=cpu.queue[q]||[]).push(c);
  $$(`#ws-lab .dev[data-i="${i}"] .vk[data-b]`).forEach(k=>{if(+k.dataset.b!==c&&+k.dataset.s!==c)return;k.classList.add('hit');setTimeout(()=>k.classList.remove('hit'),140)});
  drawLab();
};
ACT.conclr=i=>{const d=app.devs[i];if(!d)return;wiped.set(d,{o:cpu.outs,a:(cpu.outBase||0)+cpu.outs.length});cpu.queue[port(d)]=[];drawLab()};

DEV.console.h=(d,i)=>`<div class="kport"><label>Keyboard port <input class="short mono" data-set="devq:${i}" value="${h2(port(d))}"></label></div>
<div class="term"><div><pre class="tx con scr" tabindex="0" data-con="${i}" data-ph="" role="textbox" aria-label="Terminal screen"></pre><div class="tbar"><span class="tlamp"></span><span class="tstate"></span><button type="button" class="trun" data-act="run" style="margin-left:auto">Run</button></div></div>${keyboard(i)}</div>`;
DEV.console.u=(d,e)=>{
  const p=e.querySelector('.tx'),t=shown(d),n=(cpu.queue[port(d)]||[]).length,v=$('#speed').value,slow=v==='5'||v==='0';
  if(p.textContent!==t){p.textContent=t;p.scrollTop=p.scrollHeight}
  p.dataset.ph=app.stale?'Correct the program in the Code tab first.':app.run?(slow?'Running slowly. Choose Fast for quicker typing.':'Running. Type on either keyboard.'):cpu.s.halted?'Finished with nothing printed.':'Press Run to start.';
  e.querySelector('.tlamp').className='tlamp '+(app.run?'go':cpu.s.halted?'end':'');
  e.querySelector('.tstate').textContent=(app.run?'Running':cpu.s.halted?'Finished':'Not running')+(n?`, ${n} ${n===1?'key':'keys'} waiting`:'');
  e.querySelector('.trun').textContent=app.run?'Pause':'Run';
};
/* Typing works anywhere in the Lab, except inside a text box */
document.addEventListener('keydown',e=>{
  if(app.ws!=='lab'||$('#dlg').open||$('#intro').style.display==='flex'||$('#pop').style.display==='block'||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;if(!t.closest||t.closest('input,select,textarea,summary,[data-con],.fld'))return;
  const i=app.devs.findIndex(d=>d.t==='console');if(i<0)return;
  const btn=!!t.closest('button'),c=e.key==='Enter'?13:e.key==='Backspace'?8:e.key.length===1&&e.key.charCodeAt(0)<127?e.key.charCodeAt(0):-1;
  if(c<0||(btn&&(c===13||c===32)))return;
  e.preventDefault();ACT.conkey(i,c);
});

/* Setups that stay selected */
const SETS={
  basic:{n:'LEDs on 00H, switches on 01H',ppi:false,d:[{t:'leds',p:0},{t:'switches',p:1}]},
  sw:{n:'8255: switches on A, LEDs on B',ppi:true,d:[{t:'switches',p:0},{t:'leds',p:1}]},
  term:{n:'8255: keyboard on A, screen on C',ppi:true,fast:true,d:[{t:'console',p:2,q:0}]},
  two:{n:'No 8255: switches on 01H and 02H',ppi:false,d:[{t:'switches',p:1},{t:'switches',p:2}]},
  all:{n:'No 8255: LEDs, switches, 7-segment, keypad, terminal',ppi:false,fast:true,d:[{t:'console',p:16,q:17},{t:'leds',p:0},{t:'switches',p:1},{t:'keypad',p:5},{t:'seg',p:6}]}
};
const plain=L=>L.map(d=>[d.t,d.p,d.t==='console'?port(d):''].join()).sort().join(';');
const current=()=>Object.keys(SETS).find(k=>SETS[k].ppi===app.cfg.ppi&&(!SETS[k].ppi||app.cfg.ppiBase===0)&&plain(SETS[k].d)===plain(app.devs))||'';
SET.setup=v=>{
  const S=SETS[v];if(!S)return;
  pause();app.devs=S.d.map(d=>({...d}));app.cfg.ppi=S.ppi;app.cfg.ppiBase=0;
  if(S.ppi)Object.assign(labSet,{pa:'1',pb:'0',pcu:'0',pcl:'0'});
  if(S.fast)$('#speed').value='3';
  store();buildLab();ACT.reset();
  if(!app.stale)status(S.fast?'Setup ready, and the speed is now Fast. Press Run.':'Setup ready. Press Run.');
};
const buildLabK=buildLab;
buildLab=function(){
  buildLabK();
  const s=$('#ws-lab [data-set="setup"]'),now=current();
  if(s)s.innerHTML=`<option value="" ${now?'':'selected'} disabled>Custom</option>`+Object.keys(SETS).map(k=>`<option value="${k}" ${k===now?'selected':''}>${SETS[k].n}</option>`).join('');
  $$('#ws-lab .dev').forEach(f=>{
    const d=app.devs[f.dataset.i];if(!d||d.t!=='console')return;
    const cards=f.parentElement,row=f.querySelector('.row'),k=f.querySelector('.kport');
    f.classList.add('wideterm');row.querySelector('label').firstChild.textContent='Screen port ';
    row.insertBefore(k.firstElementChild,row.querySelector('button'));k.remove();
    cards.before(f);if(!cards.children.length)cards.remove();
  });
};
const drawLabK=drawLab;
drawLab=function(){
  drawLabK();const p=$('#ppist');
  if(p&&app.cfg.ppi&&cpu.s.cw===0x9B)p.textContent='All ports are inputs until the program sends a control word.';
};
const selfTestK=selfTest;
selfTest=function(){
  const out=selfTestK(),codes=new Set(ROWS.flatMap(r=>[...r[0]+r[1]]));
  out.push(['Keyboard: every letter and digit is present',[...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?!'].every(c=>codes.has(c))&&ROWS.every(r=>r[0].length===r[1].length)]);
  return out;
};
if(app.ws==='lab'){buildLab();drawLab()}
}

/* ===== Clearer terminal messages ===== */
{
  const drawTerminal=DEV.console.u;
  const terminalText=(running,ended,errors,keys)=>{
    if(errors)return 'Correct the program in the Code tab first.';
    if(running)return keys>4?`Running, but ${keys} keys are waiting. This program may not be reading the keyboard port.`:'Running';
    if(ended)return 'This program has finished. Press Reset, then Run, to type again.';
    return keys?`Press Run to start. ${keys} ${keys===1?'key is':'keys are'} waiting.`:'Press Run to start.';
  };
  DEV.console.u=function(...a){
    const result=drawTerminal.apply(this,a);
    const card=a.find(x=>x instanceof Element),line=card&&card.querySelector('.tstate');
    if(line){
      const found=/(\d+) keys? waiting/.exec(line.textContent);
      line.textContent=terminalText(app.run,cpu.s.halted,app.stale,found?+found[1]:0);
    }
    return result;
  };
  const selfTestM=selfTest;
  selfTest=function(){
    const out=selfTestM();
    out.push(['Terminal: a finished program says what to do next',
      terminalText(false,true,false,41).includes('Press Reset, then Run')&&
      terminalText(false,false,false,0)==='Press Run to start.'&&
      terminalText(true,false,false,0)==='Running']);
    return out;
  };
}
