'use strict';
/* MicroTwin extras 0.4. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
  const st=document.createElement('style');
  st.textContent=`
#tl{display:flex;gap:6px;align-items:center;padding:8px 8px 0}
#tl input{flex:1;min-width:120px;padding:0;border:0;background:none}
#tl .mono{min-width:210px;text-align:right;white-space:nowrap}
.nor #tl{display:none}
#wbox table{width:100%}
#wbox td{padding:1px 4px}
tr.wchg td{background:var(--cur);font-weight:700}
.quiz{border-top:1px solid var(--edge);margin-top:12px;padding-top:10px}
.bar2{height:6px;background:var(--field);border:1px solid var(--edge);margin:3px 9px 8px}
.bar2 div{height:100%;background:var(--sel)}
#la svg{cursor:crosshair;display:block}
#la .cut{stroke:var(--on);stroke-width:1.5}
#la .sep{stroke:var(--dim);stroke-dasharray:2 3}
#laread{min-height:38px;margin:6px 0 0}
.files td{padding:4px 8px 4px 0}`;
  document.head.append(st);
}

/* ===== Saved progress and programs ===== */
const GUEST='microtwin-more';
let moreKey=GUEST,moreHook=null;
function normMore(x){
  const o={les:{},chal:{},files:[]};if(!x||typeof x!=='object')return o;
  for(const k of['les','chal'])for(const n of Object.keys(x[k]||{}).sort())if(x[k][n])o[k][n]=1;
  for(const f of Array.isArray(x.files)?x.files:[]){
    if(!f||typeof f.name!=='string'||!has(CHIPS,f.id))continue;
    o.files.push({name:f.name.slice(0,60),id:f.id,code:f.del?'':String(f.code||'').slice(0,100000),t:+f.t||0,del:f.del?1:0});
  }
  o.files.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:a.id<b.id?-1:a.id>b.id?1:0);
  return o;
}
function mergeMore(a,b){
  const m=new Map();
  for(const f of[...a.files,...b.files]){const k=f.id+'|'+f.name,o=m.get(k);if(!o||f.t>o.t)m.set(k,f)}
  return normMore({les:{...a.les,...b.les},chal:{...a.chal,...b.chal},files:[...m.values()]});
}
function readMore(){try{return normMore(JSON.parse(localStorage.getItem(moreKey)))}catch(e){return normMore(null)}}
function putMore(){try{localStorage.setItem(moreKey,JSON.stringify(more));return true}catch(e){return false}}
let more=readMore();
const hasMore=m=>!!(Object.keys(m.les).length||Object.keys(m.chal).length||m.files.some(f=>!f.del));
function saveMore(){if(!putMore())status('This browser could not save your progress. Save a file instead.',true);if(moreHook)moreHook()}
function useMore(key){moreKey=key;more=readMore();if(app.ws==='learn')drawLearn()}

/* ===== Timeline ===== */
const powerX=CPU.prototype.power,stepX=CPU.prototype.step,backX=CPU.prototype.back;
CPU.prototype.power=function(m,p){powerX.call(this,m,p);this.redo=[]};
CPU.prototype.step=function(){const R=stepX.call(this);if(R)this.redo=[];return R};
CPU.prototype.back=function(){
  const R=this.hist[this.hist.length-1];if(!R)return false;
  const e={R,after:this.s,ports:R.pw.map(([p])=>[p,this.ports[p]])};
  backX.call(this);(this.redo=this.redo||[]).push(e);return true;
};
CPU.prototype.forward=function(){
  const e=this.redo&&this.redo.pop();if(!e)return false;
  const R=e.R;
  for(const[a,,v]of R.w)this.mem[a]=v;
  for(const[p,v]of e.ports)this.ports[p]=v;
  for(const[p]of R.q)if(this.queue[p])this.queue[p].shift();
  for(const o of R.io)if(o.d==='out')this.outs.push([o.p,o.v]);
  if(R.ins){this.cnt[R.pc]++;this.tm[R.pc]+=R.t}
  this.s=e.after;this.hist.push(R);return true;
};
$('#tabs').insertAdjacentHTML('afterend','<div id="tl"><span>Timeline</span><button data-act="tl:first">Start</button><input type="range" id="tlr" min="0" max="0" value="0" aria-label="Program history"><button data-act="tl:next">Forward</button><button data-act="tl:last">Latest</button><span class="mono" id="tlt"></span></div>');
function moveTo(n){
  pause();if(app.stale)return;
  while(cpu.hist.length>n&&cpu.back());
  while(cpu.hist.length<n&&cpu.forward());
  app.last=cpu.hist[cpu.hist.length-1]||null;app.cyc=0;app.warn='';
  flashed=app.last;pathRec=app.last;stackSeen=app.last;stopPlay();status('');follow();render();
}
$('#tlr').addEventListener('input',e=>moveTo(+e.target.value));
ACT.tl=k=>moveTo(k==='first'?0:k==='next'?cpu.hist.length+1:cpu.hist.length+(cpu.redo||[]).length);
function drawTl(){
  const r=cpu.redo||[],n=cpu.hist.length,all=n+r.length,e=$('#tlr'),off=app.stale||app.run||!all;
  e.max=all;e.value=n;e.disabled=off;
  $$('#tl button').forEach(b=>{b.disabled=off||(b.dataset.act==='tl:first'?!n:!r.length)});
  $('#tlt').textContent=`Step ${cpu.s.N} of ${r.length?r[0].after.N:cpu.s.N}`;
}
const editX=edit;
edit=function(el,w,val,cb){editX(el,w,val,v=>{cpu.redo=[];cb(v)})};

/* ===== Watch list ===== */
let watch={z80:[],i8085:[]};
try{const w=JSON.parse(localStorage.getItem('microtwin-watch'));for(const k of['z80','i8085'])if(w&&Array.isArray(w[k]))watch[k]=w[k].filter(x=>x&&typeof x.n==='string'&&['reg','mem','port'].includes(x.k))}catch(e){}
const saveWatch=()=>{try{localStorage.setItem('microtwin-watch',JSON.stringify(watch))}catch(e){}};
const WPAIR={BC:['B','C'],DE:['D','E'],HL:['H','L']};
const wreg=(s,n)=>WPAIR[n]?s[WPAIR[n][0]]<<8|s[WPAIR[n][1]]:s[n];
const wval=w=>w.k==='reg'?wreg(cpu.s,w.a):w.k==='port'?cpu.ports[w.a]:w.w===4?cpu.mem[w.a]|cpu.mem[w.a+1&65535]<<8:cpu.mem[w.a];
function wchanged(w){
  const R=app.last;if(!R)return false;
  if(w.k==='reg')return wreg(R.before,w.a)!==wreg(cpu.s,w.a);
  if(w.k==='port')return R.io.some(i=>i.d==='out'&&i.p===w.a);
  return R.w.some(x=>x[0]===w.a||(w.w===4&&x[0]===(w.a+1&65535)));
}
function parseWatch(t,wide){
  const T=t.trim().toUpperCase(),regs=['A','F','B','C','D','E','H','L','BC','DE','HL','SP','PC'].concat(cpu.z?['IX','IY']:[]);
  if(!T)bad('Enter a register, address, label or port.');
  if(regs.includes(T))return{n:T,k:'reg',a:T,w:T.length>1?4:2};
  const m=T.match(/^P(\d[0-9A-F]*H?)$/);
  if(m){const a=num(m[1]);if(a<0||a>255)bad('Ports go from 00H to FFH.');return{n:'Port '+hs(a),k:'port',a,w:2}}
  const a=evalExpr(T,app.asm?app.asm.sym:new Map(),0);
  if(a<0||a>65535)bad('Addresses go from 0000H to FFFFH.');
  return{n:/^\d/.test(T)?hs(a,4):`${T} (${hs(a,4)})`,k:'mem',a,w:wide?4:2};
}
ACT.wadd=()=>{
  try{const w=parseWatch($('#wt').value,$('#ww').checked),L=watch[app.id];if(!L.some(x=>x.k===w.k&&x.a===w.a&&x.w===w.w))L.push(w);saveWatch();status('');drawPane(true);drawWatch();$('#wt').focus()}
  catch(e){if(!e.m)throw e;status(e.m,true)}
};
ACT.wdel=i=>{watch[app.id].splice(+i,1);saveWatch();drawPane(true);drawWatch()};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='wt')ACT.wadd()});
const buildRightX=buildRight;
buildRight=function(){buildRightX();$('#right').firstElementChild.insertAdjacentHTML('afterend','<fieldset id="wbox"><legend>Watch</legend><div id="wlist"></div></fieldset>')};
function drawWatch(){
  const E=$('#wbox');if(!E)return;const L=watch[app.id];E.style.display=L.length?'':'none';
  $('#wlist').innerHTML='<table>'+L.map(w=>{const v=wval(w);return`<tr class="${wchanged(w)?'wchg':''}"><td>${esc(w.n)}</td><td class="mono">${w.w===4?h4(v):h2(v)}H</td><td>${v}</td></tr>`}).join('')+'</table>';
}
PT.splice(1,0,['watch','Watch',1]);
const drawPaneX=drawPane;
drawPane=function(force){
  const P=$('#pane'),a=document.activeElement;
  if(app.tab==='watch'&&!force&&P.contains(a)&&a.tagName==='INPUT'&&a.type!=='checkbox')return;
  drawPaneX(force);if(app.tab!=='watch')return;
  P.innerHTML=`<div class="row"><label>Watch <input id="wt" class="mono" placeholder="A, HL, 2050H, P01H or a label" style="width:240px"></label><label><input type="checkbox" id="ww"> 16-bit value</label><button data-act="wadd">Add</button></div><table style="margin-top:8px"><tr><th>Name</th><th>Hex</th><th>Decimal</th><th>Binary</th><th>Last step</th><th></th></tr>${watch[app.id].map((w,i)=>{const v=wval(w);return`<tr class="${wchanged(w)?'wchg':''}"><td>${esc(w.n)}</td><td class="mono">${w.w===4?h4(v):h2(v)}H</td><td>${v}</td><td class="mono">${v.toString(2).padStart(w.w*4,'0')}</td><td>${wchanged(w)?'Changed':''}</td><td><button data-act="wdel:${i}">Remove</button></td></tr>`}).join('')}</table>${watch[app.id].length?'':'<p style="margin-top:8px">Nothing is being watched yet.</p>'}`;
};

/* ===== Logic analyser ===== */
const LA={n:6,w:16,cur:-1,T:[],I:[]};
$('#ws-cpu .benchr').insertAdjacentHTML('beforeend',`<fieldset class="lv2"><legend>Logic analyser (simplified)</legend><div class="row"><label>Show last <select data-set="lan"><option>3</option><option selected>6</option><option>12</option><option>24</option></select> instructions</label><label>Zoom <select data-set="law"><option value="12">Small</option><option value="16" selected>Medium</option><option value="26">Large</option></select></label></div><div id="la" class="scroll" style="margin-top:8px"></div><p id="laread" class="mono"></p></fieldset>`);
SET.lan=v=>{LA.n=+v;LA.cur=-1;drawLA(true)};
SET.law=v=>{LA.w=+v;drawLA(true)};
function laRows(z){
  const mem=c=>c.k==='M1'||c.k==='MR'||c.k==='MW',io=c=>c.k==='IOR'||c.k==='IOW',rd=c=>c.k==='M1'||c.k==='MR'||c.k==='IOR',wr=c=>c.k==='MW'||c.k==='IOW',L=x=>x?0:1;
  return z?[['M1',(c,j)=>L((c.k==='M1'||c.k==='INTA')&&j<2)],['MREQ',(c,j)=>L(mem(c)&&(j<2||(c.k==='M1'&&j===3)))],['IORQ',(c,j)=>L((io(c)||c.k==='INTA')&&j>0&&j<3)],['RD',(c,j)=>L(rd(c)&&(io(c)?j>0&&j<3:j<2))],['WR',(c,j)=>L(wr(c)&&(io(c)?j>0&&j<3:j===1))]]
    :[['ALE',(c,j)=>c.k!=='INT'&&j===0?1:0],['IO/M',c=>io(c)?1:0],['RD',(c,j)=>L(rd(c)&&(j===1||j===2))],['WR',(c,j)=>L(wr(c)&&(j===1||j===2))],['INTA',(c,j)=>L(c.k==='INTA'&&(j===1||j===2))]];
}
const laBus=(c,k)=>{const v=c[k];return v===null||v===undefined?'':k==='a'&&c.k!=='IOR'&&c.k!=='IOW'?h4(v):h2(v)};
function drawLA(end){
  const E=$('#la');if(!E)return;const H=cpu.hist.slice(-LA.n),T=LA.T=[],I=LA.I=[];
  if(!H.length){E.textContent='Step or run a program to record its signals.';$('#laread').textContent='';return}
  for(const R of H){I.push({x:T.length,t:R.text});for(const c of cycles(R,cpu.z))for(let j=0;j<c.t;j++)T.push([c,j])}
  const X=62,W=LA.w,wide=X+T.length*W+10,rows=laRows(cpu.z);let y=26,h='';
  const name=(n,yy)=>`<text x="4" y="${yy+12}">${n}</text>`;
  h+=name('CLK',y)+`<path class="s" d="M${X} ${y+14}${T.map((_,i)=>`V${y}H${X+i*W+W/2}V${y+14}H${X+(i+1)*W}`).join('')}"/>`;y+=24;
  for(const[n,f]of rows){let d='';T.forEach(([c,j],i)=>{const v=f(c,j)?y:y+14;d+=(i?`V${v}`:`M${X} ${v}`)+`H${X+(i+1)*W}`});h+=name(n,y)+`<path class="s" d="${d}"/>`;y+=23}
  for(const[n,k]of[['Address','a'],['Data','d']]){
    h+=name(n,y);T.forEach(([c,j],i)=>{if(j)return;const t=laBus(c,k);if(t)h+=`<rect class="n" x="${X+i*W+1}" y="${y-2}" width="${c.t*W-2}" height="17"/><text x="${X+(i+c.t/2)*W}" y="${y+11}" text-anchor="middle" style="font-size:11px">${t}</text>`});y+=23;
  }
  I.forEach((q,i)=>{const to=i<I.length-1?I[i+1].x:T.length,room=Math.floor((to-q.x)*W/7);h+=`<path class="sep" d="M${X+q.x*W} 4V${y}"/><text x="${X+q.x*W+4}" y="14" style="font-size:11px">${esc(q.t.length>room?q.t.slice(0,Math.max(1,room-1))+'\u2026':q.t)}</text>`});
  if(LA.cur>=T.length)LA.cur=-1;
  if(LA.cur>=0)h+=`<path class="cut" d="M${X+(LA.cur+.5)*W} 18V${y}"/>`;
  const old=E.scrollLeft;
  E.innerHTML=`<svg width="${wide}" height="${y+4}" data-w="${wide}" role="img" aria-label="Recorded signals">${h}</svg>`;
  E.scrollLeft=end?wide:old;
  if(LA.cur<0){$('#laread').textContent='Click the diagram to read every signal at that moment.';return}
  const[c,j]=T[LA.cur],q=I.filter(x=>x.x<=LA.cur).pop();
  $('#laread').textContent=`${q.t}. ${CYN[c.k]}, T${j+1}. ${rows.map(([n,f])=>`${n}=${f(c,j)}`).join('  ')}  Address=${laBus(c,'a')||'--'}  Data=${laBus(c,'d')||'--'}`;
}
$('#la').addEventListener('click',e=>{
  const s=e.target.closest('svg');if(!s)return;const r=s.getBoundingClientRect(),i=Math.floor(((e.clientX-r.left)/r.width*s.dataset.w-62)/LA.w);
  LA.cur=i>=0&&i<LA.T.length?i:-1;drawLA(false);
});
let laRec=null;
const drawCpuX=drawCpu;
drawCpu=function(){drawCpuX();if(app.run)return;const fresh=app.last!==laRec;if(fresh){laRec=app.last;LA.cur=-1}drawLA(fresh)};

/* ===== Lesson questions and progress ===== */
const QUIZ=[
['In the bytes 3E 91, which one is the opcode?',['91','3E','Both'],1,'3E says "load A with the next byte". 91 is the data.'],
['After the CPU fetches a byte, what does PC do?',['It moves on to the next byte','It stays the same','It returns to 0000H'],0,'PC always moves on, so the next fetch reads the following byte.'],
['You copy B into A. What happens to B?',['It becomes 00H','It swaps with A','It keeps its value'],2,'A data transfer copies the source and leaves it unchanged.'],
['A holds FFH and you add 01H. What is the result?',['A = 00H, carry = 1','A = 00H, carry = 0','A = 100H'],0,'A holds only 8 bits, so the ninth bit goes to the carry flag.'],
['A holds 05H and you compare it with 09H. Which is true?',['Zero = 1','Carry = 1','A becomes FCH'],1,'A is smaller, so the comparison needs a borrow. A does not change.'],
['A loop ends with "jump if not zero". When does it stop?',['When the carry is 1','After 255 passes','When the last result is zero'],2,'The jump depends on the zero flag, usually set by reducing a counter.'],
['SP holds 2100H. What is it after one PUSH?',['20FEH','2102H','20FFH'],0,'PUSH stores two bytes, and SP goes down by 1 for each.'],
['What does CALL save on the stack?',['The start of the subroutine','The address of the next instruction','The contents of A'],1,'RET uses that address to continue after the CALL.'],
['How long do 4 T-states take at 4 MHz?',['4 microseconds','0.25 microseconds','1 microsecond'],2,'One T-state is 0.25 microseconds, so four take 1 microsecond.'],
['Which 8255 control word makes port A an input, and B and C outputs?',['90H','80H','92H'],0,'80H selects simple I/O, and adding 10H makes port A an input.'],
['Which Z80 interrupt cannot be ignored?',['INT in mode 1','NMI','INT in mode 2'],1,'NMI is non-maskable, so DI has no effect on it.'],
['Which method moves data without the CPU copying each byte?',['Polling','Interrupts','DMA'],2,'A DMA controller moves the data while the CPU does other work.'],
['How many memory locations can 16 address lines select?',['65,536','32,768','256'],0,'2 to the power 16 is 65,536, which is 64 KB.'],
['A holds 3CH after adding BCD 15 and 27. What is A after DAA?',['3CH','42H','52H'],1,'DAA adds 6 to correct the lower digit, giving 42H.'],
['IX holds 2050H. Which address does LD A,(IX+5) read?',['2050H','2045H','2055H'],2,'The offset is added to IX, and IX itself does not change.']
];
let qPick=null;
const lessonX=ACT.lesson;
ACT.lesson=i=>{qPick=null;lessonX(i)};
ACT.lq=k=>{qPick=+k;if(qPick===QUIZ[app.les][2]&&!more.les[LESSONS[app.les][0]]){more.les[LESSONS[app.les][0]]=1;saveMore()}drawLearn()};
const chtestX=ACT.chtest;
ACT.chtest=()=>{chtestX();if(app.chMsg==='All tests passed.'&&!more.chal[CHAL[app.ch].t]){more.chal[CHAL[app.ch].t]=1;saveMore();drawLearn()}};
const drawLearnX=drawLearn;
drawLearn=function(){
  drawLearnX();if(app.learn!=='lessons'&&app.learn!=='chal')return;
  const les=app.learn==='lessons',names=les?LESSONS.map(l=>l[0]):CHAL.map(c=>c.t),done=les?more.les:more.chal,L=$('#ws-learn .list'),n=names.filter(x=>done[x]).length;
  [...L.querySelectorAll('button')].forEach((b,i)=>{if(names[i]!==undefined&&done[names[i]])b.textContent='\u2713 '+b.textContent});
  L.insertAdjacentHTML('afterbegin',`<div style="padding:0 9px">${n} of ${names.length} completed</div><div class="bar2"><div style="width:${n*100/names.length}%"></div></div>`);
  if(!les)return;
  const Q=QUIZ[app.les],box=document.createElement('div');box.className='quiz';
  box.innerHTML=`<p><b>Question:</b> ${esc(Q[0])}</p><div class="row">${Q[1].map((o,i)=>`<button data-act="lq:${i}" aria-pressed="${qPick===i}">${esc(o)}</button>`).join('')}</div>${qPick===null?'':`<p style="margin-top:8px" role="status">${qPick===Q[2]?'Correct. '+esc(Q[3]):'Not quite. Read the lesson again and try another answer.'}</p>`}`;
  $('#ws-learn .lesson').lastElementChild.before(box);
};

/* ===== Saved programs ===== */
function openProgram(id,code){
  if(id!==app.id)ACT.chip(id);
  if(!okReplace())return false;
  setCode(code);ACT.ws('code');return true;
}
const liveFiles=()=>more.files.filter(f=>!f.del);
ACT.files=()=>{
  const L=liveFiles();
  dialog(`<h3>My programs</h3><p class="dim">${moreKey===GUEST?'Saved in this browser only.':'Saved to your account.'}</p><div class="row"><input id="fn" maxlength="60" placeholder="Program name" aria-label="Program name"><button data-act="fsave">Save current ${cpu.ch.name} program</button></div><p id="fmsg" class="bad" style="margin:6px 0"></p><table class="files">${L.map((f,i)=>`<tr><td>${esc(f.name)}</td><td>${CHIPS[f.id].name}</td><td class="dim">${new Date(f.t).toLocaleDateString()}</td><td><button data-act="fopen:${i}">Open</button> <button data-act="fdel:${i}">Delete</button></td></tr>`).join('')||'<tr><td>No saved programs yet.</td></tr>'}</table>`);
};
ACT.fsave=()=>{
  const name=$('#fn').value.trim(),old=more.files.find(f=>f.name===name&&f.id===app.id);
  if(!name){$('#fmsg').textContent='Enter a name first.';return}
  if(ta.value.length>100000){$('#fmsg').textContent='This program is too long. Use File > Save program.';return}
  if(!old&&liveFiles().length>=40){$('#fmsg').textContent='You can keep 40 programs. Delete one first.';return}
  if(old&&!old.del&&!confirm(`Replace the saved program "${name}"?`))return;
  more.files=more.files.filter(f=>f!==old);more.files.push({name,id:app.id,code:ta.value,t:Date.now(),del:0});more=normMore(more);app.dirty=false;saveMore();ACT.files();
};
ACT.fopen=i=>{const f=liveFiles()[i];$('#dlg').close();if(f)openProgram(f.id,f.code)};
ACT.fdel=i=>{const f=liveFiles()[i];if(!f||!confirm(`Delete "${f.name}"?`))return;f.del=1;f.code='';f.t=Date.now();saveMore();ACT.files()};

/* ===== Share link ===== */
const b64=u=>{let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const through=async(u,s)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
async function pack(o){
  const u=new TextEncoder().encode(JSON.stringify(o));
  try{return'z'+b64(await through(u,new CompressionStream('deflate-raw')))}catch(e){return'j'+b64(u)}
}
async function unpack(t){
  if(t.length>60000)bad('This link is too long.');
  let u=unb64(t.slice(1));if(t[0]==='z')u=await through(u,new DecompressionStream('deflate-raw'));
  const o=JSON.parse(new TextDecoder().decode(u));
  if(!o||!has(CHIPS,o.id)||typeof o.code!=='string'||o.code.length>100000)bad('This link does not contain a program.');
  return o;
}
ACT.share=async()=>{
  if(!/^https?:$/.test(location.protocol)){dialog('<h3>Share link</h3><p>Links can only be made on the website. From this offline copy, use File > Save program and send the file.</p>');return}
  const url=location.href.split('#')[0]+'#p='+await pack({v:1,id:app.id,code:ta.value,ppi:!!app.cfg.ppi,base:app.cfg.ppiBase,devs:app.devs});
  dialog(`<h3>Share link</h3><p>Anyone with this link can open a copy of your ${cpu.ch.name} program. Later changes are not included.</p><div class="row"><input id="surl" readonly class="mono" style="flex:1" value="${esc(url)}" aria-label="Link"><button data-act="copylink">Copy</button></div><p id="smsg" style="margin:8px 0 0" role="status">${url.length>8000?'This is a long link, and some apps may cut it. Sending the file is safer.':''}</p>`);
  $('#surl').select();
};
ACT.copylink=async()=>{const i=$('#surl');try{await navigator.clipboard.writeText(i.value)}catch(e){i.select();if(!document.execCommand('copy')){$('#smsg').textContent='Press Ctrl+C to copy the selected link.';return}}$('#smsg').textContent='Copied.'};
async function openShared(){
  const m=location.hash.match(/^#p=([zj][\w-]+)$/);if(!m)return;
  history.replaceState(null,'',location.pathname+location.search);
  try{
    const o=await unpack(m[1]);
    if(!openProgram(o.id,o.code))return;
    const devs=(Array.isArray(o.devs)?o.devs:[]).slice(0,20).filter(d=>d&&has(DEV,d.t)&&Number.isInteger(d.p)&&d.p>=0&&d.p<256).map(d=>({t:d.t,p:d.p}));
    if(devs.length)app.devs=devs;
    app.cfg.ppi=!!o.ppi;if(Number.isInteger(o.base)&&o.base>=0&&o.base<253)app.cfg.ppiBase=o.base;
    ACT.reset();store();if(!app.stale)status('Shared program opened.');
  }catch(e){status(e.m||'This link is damaged or incomplete.',true)}
}
addEventListener('hashchange',openShared);
if(/^#p=/.test(location.hash)){
  app.seen=true;
  const w=setInterval(()=>{if($('#intro').style.display==='none'){clearInterval(w);openShared()}},200);
}

/* ===== Menus, tests, start ===== */
const fileX=MENU.File;
MENU.File=()=>{const a=fileX();a.splice(4,0,['My programs...','',ACT.files],['Share link...','',ACT.share]);return a};
const renderX=render;
render=function(){renderX();drawTl();drawWatch()};
const selfTestX=selfTest;
selfTest=function(){
  const out=selfTestX();
  for(const id of['z80','i8085'])for(const i of[4,6,9]){
    const a=assemble(EX[i][id],id),c=runProgram(a,[]),s=JSON.stringify(c.s),m=c.mem.slice(),n=c.hist.length;
    while(c.back());const start=c.s.N===0;while(c.forward());
    out.push([`${CHIPS[id].name}: timeline there and back, ${EX[i].n}`,start&&c.hist.length===n&&JSON.stringify(c.s)===s&&c.mem.every((v,k)=>v===m[k])]);
  }
  const f=(t,del)=>({les:{},chal:{},files:[{name:'x',id:'z80',code:'NOP',t,del}]});
  out.push(['Saved programs: the newest change is kept',mergeMore(normMore(f(1,0)),normMore(f(2,1))).files[0].del===1]);
  out.push(['Every lesson has a question',QUIZ.length===LESSONS.length&&QUIZ.every(q=>q[1][q[2]]!==undefined)]);
  return out;
};
buildRight();render();
/* ===== Unbalanced stack warning ===== */
const oneX=one;
one=function(){
  const calls=cpu.s.calls,R=oneX();
  if(!R||!R.ins||app.warn)return R;
  const s=cpu.s,op=R.ins.op,main=R.ins.tab==='m';
  const ret=(main&&(op===0xC9||(op&0xC7)===0xC0)&&R.taken)||/^RET[IN]$/.test(R.ins.name);
  if(ret&&calls.length&&calls[calls.length-1].ret!==s.PC){
    app.warn=`The return went to ${hs(s.PC,4)} instead of ${hs(calls[calls.length-1].ret,4)}. Check that every PUSH in the subroutine has a POP.`;
  }else if(main&&op===0x76&&!s.iff1&&!s.calls.length){
    for(let i=cpu.hist.length-1;i>=0;i--){
      const h=cpu.hist[i],I=h.ins;
      if(!I||!((I.tab==='m'&&I.op===0x31)||I.name==='SPHL'||/^LD SP,/.test(I.asm)))continue;
      const top=i+1<cpu.hist.length?cpu.hist[i+1].before.SP:s.SP,left=top-s.SP;
      if(left>0)app.warn=`The program ended with ${left} bytes still on the stack. Check that every PUSH has a POP.`;
      break;
    }
  }
  return R;
};
