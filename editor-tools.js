'use strict';
/* Find and replace, machine code files and disassembly.
   Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const NL=String.fromCharCode(10);
const css=document.createElement('style');
css.textContent=`
#findbar{position:fixed;z-index:16;display:grid;gap:6px;width:min(440px,calc(100vw - 24px));padding:10px;background:var(--box);border:1px solid var(--edge);border-radius:6px;box-shadow:0 4px 16px #0003;font-size:14px}
#findbar[hidden],#findmark[hidden]{display:none}
#findbar .fr{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#findbar input[type=text]{flex:1;min-width:120px;font:14px Consolas,Menlo,monospace}
#findbar .fn{flex:1;color:var(--dim)}
#findmark{position:fixed;z-index:5;pointer-events:none;background:#ffb30055;outline:2px solid #b87400;border-radius:2px}
.disbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}
.dishow{border:1px solid var(--edge);background:var(--field);padding:8px 10px;margin-bottom:8px;font-size:13px}
.dishow b{font:600 15px Consolas,Menlo,monospace}.dishow td{padding:2px 12px 2px 0;vertical-align:top}
.distab{border-collapse:collapse;width:100%;font:13px Consolas,Menlo,monospace}
.distab th{text-align:left;font-weight:600;padding:3px 8px}.distab td{padding:1px 8px;white-space:nowrap}
.distab button{font:inherit;padding:1px 6px}.distab tr.now{background:var(--cur)}.distab tr.pick td{font-weight:700}
.hxform{display:grid;grid-template-columns:auto 1fr;gap:10px 14px;align-items:center;margin:12px 0}
`;
document.head.append(css);

/* ===== Find and replace ===== */
document.body.insertAdjacentHTML('beforeend',`<div id="findmark" hidden></div>
<div id="findbar" role="search" aria-label="Find and replace" hidden>
<div class="fr"><input type="text" id="fq" placeholder="Find" aria-label="Find" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" data-f="prev">Previous</button><button type="button" data-f="next">Next</button></div>
<div class="fr"><input type="text" id="fw" placeholder="Replace with" aria-label="Replace with" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" data-f="one">Replace</button><button type="button" data-f="all">Replace all</button></div>
<div class="fr"><label><input type="checkbox" id="fo"> Whole word</label><label><input type="checkbox" id="fc"> Match case</label><span class="fn" role="status"></span><button type="button" data-f="close">Close</button></div>
</div>`);
const bar=$('#findbar'),mark=$('#findmark'),fq=$('#fq'),fw=$('#fw'),fo=$('#fo'),fc=$('#fc'),fn=bar.querySelector('.fn');
const pen=document.createElement('canvas').getContext('2d');
let hits=[],hit=-1;
function pattern(q,whole,exact){
  if(!q)return null;
  let s=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(whole)s='(?<![A-Za-z0-9_])'+s+'(?![A-Za-z0-9_])';
  return new RegExp(s,exact?'g':'gi');
}
const findAll=(text,re)=>re?[...text.matchAll(re)].map(m=>[m.index,m.index+m[0].length]):[];
function scan(){hits=findAll(ta.value,pattern(fq.value,fo.checked,fc.checked));if(hit>=hits.length)hit=hits.length-1}
function place(y){
  const r=$('#editor').getBoundingClientRect(),top=y!==undefined&&y>r.top+r.height/2;
  bar.style.left=Math.max(12,Math.min(innerWidth-bar.offsetWidth-12,r.right-bar.offsetWidth-22))+'px';
  bar.style.top=Math.max(8,top?r.top+8:r.bottom-bar.offsetHeight-8)+'px';
}
function paint(){
  const m=hits[hit],r=ta.getBoundingClientRect();
  if(bar.hidden||!m||!r.width){mark.hidden=true;return}
  const cs=getComputedStyle(ta),lh=parseFloat(cs.lineHeight)||20,head=ta.value.slice(0,m[0]);
  const line=head.split(NL).length-1,col=head.length-head.lastIndexOf(NL)-1;
  pen.font=`${cs.fontSize} ${cs.fontFamily}`;
  const cw=pen.measureText('0').width;
  const y=r.top+ta.clientTop+parseFloat(cs.paddingTop)+line*lh-ta.scrollTop;
  const x=r.left+ta.clientLeft+parseFloat(cs.paddingLeft)+col*cw-ta.scrollLeft;
  mark.hidden=y<r.top-2||y+lh>r.bottom+2||x<r.left||x>r.right;
  Object.assign(mark.style,{top:y+'px',left:x+'px',width:Math.max(4,(m[1]-m[0])*cw)+'px',height:lh+'px'});
  return y;
}
function show(message){
  const m=hits[hit];
  if(m){
    const lh=parseFloat(getComputedStyle(ta).lineHeight)||20,line=ta.value.slice(0,m[0]).split(NL).length-1,y=line*lh-ta.scrollTop;
    if(y<lh||y>ta.clientHeight-3*lh)ta.scrollTop=Math.max(0,line*lh-ta.clientHeight/2);
    fn.textContent=message||`${hit+1} of ${hits.length}, line ${line+1}`;
  }else fn.textContent=message||(fq.value?'No matches':'');
  place(paint());
}
const nearest=p=>{const i=hits.findIndex(h=>h[0]>=p);return i<0?(hits.length?0:-1):i};
function move(d){scan();if(hits.length)hit=(hit+d+hits.length)%hits.length;show()}
function edit(a,b,t){
  const back=document.activeElement;
  ta.focus();ta.setSelectionRange(a,b);
  if(!document.execCommand(t?'insertText':'delete',false,t)){ta.setRangeText(t,a,b,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))}
  if(back&&back!==ta&&back.focus)back.focus();
}
function replaceOne(){
  scan();const m=hits[hit];if(!m){show();return}
  edit(m[0],m[1],fw.value);scan();hit=nearest(m[0]+fw.value.length);show();
}
function replaceEvery(){
  scan();const n=hits.length;if(!n){show();return}
  edit(0,ta.value.length,ta.value.replace(pattern(fq.value,fo.checked,fc.checked),()=>fw.value));
  scan();hit=nearest(0);show(`Replaced ${n}`);
}
function closeFind(focus){
  if(bar.hidden)return;
  const m=hits[hit];bar.hidden=true;mark.hidden=true;
  if(focus){ta.focus();if(m)ta.setSelectionRange(m[0],m[1])}
}
ACT.find=()=>{
  if(app.ws!=='code')ACT.ws('code');
  if(document.body.classList.contains('ph')&&ACT.mview)ACT.mview('a');
  const s=ta.value.slice(ta.selectionStart,ta.selectionEnd);
  if(s&&!s.includes(NL))fq.value=s;
  bar.hidden=false;scan();hit=nearest(ta.selectionStart);show();fq.focus();fq.select();
};
bar.addEventListener('click',e=>{
  const b=e.target.closest('[data-f]');if(!b)return;
  ({prev:()=>move(-1),next:()=>move(1),one:replaceOne,all:replaceEvery,close:()=>closeFind(true)})[b.dataset.f]();
});
bar.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closeFind(true)}
  else if(e.key==='Enter'&&e.target===fq){e.preventDefault();move(e.shiftKey?-1:1)}
  else if(e.key==='Enter'&&e.target===fw){e.preventDefault();replaceOne()}
});
fq.addEventListener('input',()=>{scan();hit=nearest(ta.selectionStart);show()});
for(const c of[fo,fc])c.addEventListener('change',()=>{scan();hit=nearest(ta.selectionStart);show()});
ta.addEventListener('scroll',()=>{if(!bar.hidden)paint()});
ta.addEventListener('input',()=>{if(!bar.hidden){scan();paint()}});
addEventListener('resize',()=>{if(!bar.hidden)place(paint())});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='f'&&app.ws==='code'&&!$('#dlg').open){e.preventDefault();ACT.find()}
});
for(const k of['ws','mview'])if(ACT[k]){const f=ACT[k];ACT[k]=(...a)=>{if(a[0]!==(k==='ws'?'code':'a'))closeFind(false);return f(...a)}}

/* ===== Reading machine code files ===== */
function parseHex(text){
  const mem=new Uint8Array(65536),has=new Uint8Array(65536);let count=0,ended=false;
  text.split(NL).forEach((raw,i)=>{
    const l=raw.trim();if(!l||ended)return;
    const where=`Line ${i+1} of the HEX file `;
    if(!/^:(?:[0-9A-Fa-f]{2}){5,}$/.test(l))bad(where+'is not a HEX record.');
    const b=l.slice(1).match(/../g).map(x=>parseInt(x,16));
    if(b.length!==b[0]+5)bad(where+'has the wrong length.');
    if(b.reduce((s,x)=>s+x,0)&255)bad(where+'has a checksum error, so the file may be damaged.');
    const from=b[1]<<8|b[2],type=b[3];
    if(type===0)for(let k=0;k<b[0];k++){
      const a=from+k;if(a>65535)bad(where+'goes past address FFFFH.');
      if(!has[a])count++;
      has[a]=1;mem[a]=b[4+k];
    }
    else if(type===1)ended=true;
    else if(type===2||type===4){if(b[4]||b[5])bad(where+'uses addresses above FFFFH.')}
    else if(type!==3&&type!==5)bad(where+'has an unknown record type.');
  });
  if(!count)bad('This HEX file has no program bytes.');
  return{mem,has,count};
}
function place16(data,at){
  if(at+data.length>65536)bad('The file does not fit in memory from that address.');
  const mem=new Uint8Array(65536),has=new Uint8Array(65536);
  mem.set(data,at);has.fill(1,at,at+data.length);
  return{mem,has,count:data.length};
}

/* Where an instruction can go next */
function flow(ins,mem,a){
  const op=ins.op,v=argsOf(ins,mem,a);
  if(ins.tab==='m'){
    if(op===0xC3)return{to:v.nn,stop:true};
    if(op===0xCD||(op&0xC7)===0xC2||(op&0xC7)===0xC4)return{to:v.nn};
    if((op&0xC7)===0xC7)return{to:op&0x38};
    if(ins.args.includes('e'))return{to:v.e,stop:op===0x18};
    if(op===0xC9||op===0xE9||op===0x76)return{stop:true};
  }else if((ins.tab==='dd'||ins.tab==='fd')&&op===0xE9)return{stop:true};
  else if(ins.tab==='ed'&&(op===0x45||op===0x4D))return{stop:true};
  return{};
}

/* Turns bytes into a program that assembles back to the same bytes */
function toSource(mem,has,id,title,follow){
  const ch=CHIPS[id],code=new Map(),owned=new Uint8Array(65536),labels=new Set(),asData=new Set();
  const free=(a,n)=>{for(let k=0;k<n;k++)if(a+k>65535||!has[a+k]||owned[a+k])return false;return true};
  const take=a=>{
    const ins=decode(ch,mem,a);if(!ins||!free(a,ins.len))return null;
    owned.fill(1,a,a+ins.len);code.set(a,ins);
    const f=flow(ins,mem,a);if(f.to!==undefined)labels.add(f.to);
    return{ins,f};
  };
  if(follow){
    const todo=[];for(let a=65535;a>=0;a--)if(has[a]&&(!a||!has[a-1]))todo.push(a);
    while(todo.length){
      let a=todo.pop();
      while(a<65536&&has[a]&&!code.has(a)){
        const t=take(a);if(!t)break;
        if(t.f.to!==undefined)todo.push(t.f.to);
        if(t.f.stop)break;
        a+=t.ins.len;
      }
    }
  }else for(let a=0;a<65536;){const t=has[a]?take(a):null;a+=t?t.ins.len:1}
  const isCode=a=>code.has(a)&&!asData.has(a),name=a=>'L'+h4(a);
  const build=()=>{
    const rows=[{text:'; Opened from '+title}];
    for(let a=0;a<65536;){
      if(!has[a]){a++;continue}
      if(!a||!has[a-1])rows.push({text:'        ORG '+hs(a,4)});
      if(isCode(a)){
        const ins=code.get(a),to=flow(ins,mem,a).to;let t=showIns(ins,argsOf(ins,mem,a));
        if(to!==undefined&&isCode(to))t=t.replace(hs(to,4),name(to));
        rows.push({a,n:ins.len,text:(labels.has(a)?name(a)+':':'').padEnd(8)+t});a+=ins.len;
      }else{
        const b=[],from=a;
        while(b.length<8&&a<65536&&has[a]&&(a===from||!isCode(a)))b.push(mem[a++]);
        const seen=b.every(x=>x>=32&&x<127)&&b.length>2?'   ; '+String.fromCharCode(...b):'';
        rows.push({text:'        DB '+b.map(x=>hs(x)).join(',')+seen});
      }
    }
    return rows;
  };
  for(let pass=0;pass<8;pass++){
    if(pass===7)for(const a of code.keys())asData.add(a);
    const rows=build(),text=rows.map(r=>r.text).join(NL),r=assemble(text,id),by=new Map(r.lines.map(L=>[L.i,L]));
    const size=[],value=[];
    rows.forEach((w,i)=>{
      if(w.a===undefined)return;
      const b=(by.get(i)||{}).bytes||[];
      if(b.length!==w.n)size.push(w.a);
      else if(b.some((x,k)=>x!==mem[w.a+k]))value.push(w.a);
    });
    const wrong=size.length?size:value;
    if(!wrong.length)return text;
    wrong.forEach(a=>asData.add(a));
  }
  bad('This file could not be turned into a program.');
}

/* ===== Open machine code ===== */
let waiting=null;
const hexAddress=t=>{const m=/^\s*([0-9A-Fa-f]{1,5})\s*[Hh]?\s*$/.exec(t),v=m?parseInt(m[1],16):NaN;if(!(v>=0&&v<65536))bad('Type an address from 0000 to FFFF.');return v};
const complain=e=>status(e&&e.m||'This file could not be opened.',true);
function chooseCode(){
  const i=document.createElement('input');i.type='file';i.style.display='none';
  if(!document.body.classList.contains('ph'))i.accept='.hex,.ihx,.ihex,.bin,.com,.obj';
  i.onchange=async()=>{
    const f=i.files[0];i.remove();if(!f)return;
    try{
      if(f.size>200000)bad('This file is too large. MicroTwin can open up to 16 KB of machine code.');
      const data=new Uint8Array(await f.arrayBuffer()),text=new TextDecoder().decode(data);
      const isHex=/^\s*:[0-9A-Fa-f]{10}/.test(text);
      if(!data.length)bad('This file is empty.');
      waiting={name:f.name,...(isHex?parseHex(text):{raw:data,count:data.length})};
      if(waiting.count>16384)bad('This file is too large. MicroTwin can open up to 16 KB of machine code.');
      askCode();
    }catch(e){waiting=null;complain(e)}
  };
  document.body.append(i);i.click();
}
function askCode(){
  const w=waiting,first=w.has?w.has.indexOf(1):0,last=w.has?w.has.lastIndexOf(1):0;
  dialog(`<h3>Open machine code</h3><p><b>${esc(w.name)}</b>: ${w.count} bytes${w.has?`, from ${h4(first)}H to ${h4(last)}H`:''}</p>
<div class="hxform"><label for="hxid">Written for</label><select id="hxid"><option value="z80" ${app.id==='z80'?'selected':''}>Z80</option><option value="i8085" ${app.id==='i8085'?'selected':''}>8085</option></select>
${w.raw?`<label for="hxat">Start address (hex)</label><input id="hxat" value="${/\.com$/i.test(w.name)?'0100':'0000'}" size="6" spellcheck="false">`:''}
<label for="hxhow">Show as</label><select id="hxhow"><option value="1">Instructions the program can reach, and data</option><option value="0">Instructions wherever possible</option></select></div>
<p class="dim">The file stays on this device. It becomes a program you can run, step through and edit.</p>
<button type="button" data-act="codeopen">Open in the editor</button>`);
}
ACT.codeopen=()=>{
  const w=waiting;if(!w)return;
  try{
    const id=$('#hxid').value,follow=$('#hxhow').value==='1';
    const d=w.raw?place16(w.raw,hexAddress($('#hxat').value)):w;
    const src=toSource(d.mem,d.has,id,w.name.replace(/[^ -~]/g,'_'),follow);
    $('#dlg').close();
    if(app.id!==id)ACT.chip(id);
    if(!okReplace())return;
    setCode(src);ACT.ws('code');waiting=null;
    status(`Opened ${w.name}: ${w.count} bytes.`);
  }catch(e){complain(e);if(e&&e.m&&$('#dlg').open)alert(e.m)}
};
const fileT=MENU.File;
MENU.File=()=>{
  const a=fileT(),i=a.findIndex(x=>x&&x[0].startsWith('Open'));
  a.splice(i<0?a.length:i+1,0,['Open machine code...','',chooseCode],['Find and replace...','Ctrl+F',ACT.find]);
  return a;
};

/* ===== Disassembly tab ===== */
PT.push(['dis','Disassembly',1]);
const PREFIX={0xCB:'Prefix for bit, rotate and shift instructions',0xED:'Prefix for extra Z80 instructions',0xDD:'Prefix that selects IX',0xFD:'Prefix that selects IY'};
let from=0,hold=false,trail=[],picked=null,known=null,lastPC=-1,shown=[];
function byteParts(ins,a,mem){
  const v=argsOf(ins,mem,a),out=[],late=ins.tab==='ddcb'||ins.tab==='fdcb';let k=0;
  const add=t=>{out.push([mem[(a+k)&65535],t]);k++},sign=n=>(n<0?'':'+')+n;
  for(const p of ins.pre)add(PREFIX[p]||'Prefix');
  if(!late)add('Opcode for '+ins.asm);
  for(const x of ins.args){
    if(x==='nn'){add('Low byte of '+hs(v.nn,4));add('High byte of '+hs(v.nn,4))}
    else if(x==='n')add(`Value ${hs(v.n)}, which is ${v.n} in decimal`);
    else if(x==='d')add('Offset '+sign(v.d));
    else if(x==='e')add(`Jump ${sign(mem[(a+k)&65535]<<24>>24)} from the next instruction, to ${hs(v.e,4)}`);
  }
  if(late)add('Opcode for '+ins.asm);
  return out;
}
function listFrom(a,count){
  const out=[],data=new Set(),names=new Map();
  if(!app.stale&&app.asm)for(const L of app.asm.lines){
    if(!L.bytes||!L.bytes.length)continue;
    if(L.label)names.set(L.addr,L.label);
    if(!L.ins)L.bytes.forEach((b,k)=>data.add(L.addr+k));
  }
  while(out.length<count&&a<65536){
    let ins=data.has(a)?null:decode(cpu.ch,cpu.mem,a);
    if(ins&&a+ins.len>65536)ins=null;
    out.push({a,ins,n:ins?ins.len:1,label:names.get(a),data:data.has(a)});
    a+=ins?ins.len:1;
  }
  return out;
}
const lineText=r=>r.ins?showIns(r.ins,argsOf(r.ins,cpu.mem,r.a)):'DB '+hs(cpu.mem[r.a]);
const drawPaneT=drawPane;
drawPane=function(force){
  const P=$('#pane'),y=P?P.scrollTop:0,f=document.activeElement;
  if(app.tab==='dis'&&!force&&f&&f.id==='disat')return;
  drawPaneT(force);
  if(app.tab!=='dis'||!P)return;
  const pc=cpu.s.PC;
  if(known!==app.asm){known=app.asm;from=pc;hold=false;trail=[];picked=null}
  shown=listFrom(from,40);
  if(!hold&&!shown.some(r=>r.a===pc)){from=pc;trail=[];shown=listFrom(from,40)}
  const sel=shown.find(r=>r.a===picked)||shown.find(r=>r.a===pc)||shown[0];
  const c=cpu.mem[sel.a],ins=sel.ins;
  const card=ins?`<b>${esc(lineText(sel))}</b> <span class="dim">${ins.len} byte${ins.len>1?'s':''}, ${ins.t}${ins.t2!==ins.t?' or '+ins.t2:''} T-states</span><table>${byteParts(ins,sel.a,cpu.mem).map(([b,t])=>`<tr><td class="mono">${h2(b)}</td><td class="mono">${b8(b)}</td><td>${esc(t)}</td></tr>`).join('')}</table>`
    :`<b>${h2(c)}</b> <span class="dim">${b8(c)}${c>=32&&c<127?`, the character ${esc(String.fromCharCode(c))}`:''}</span><div>${sel.data?'This is data in your program, not an instruction.':`This byte is not an instruction MicroTwin knows for the ${esc(cpu.ch.name)}.`}</div>`;
  P.innerHTML=`<div class="disbar"><label>From <input id="disat" data-set="disat" value="${h4(from)}" size="6" spellcheck="false" aria-label="Start address in hex"></label><button type="button" data-act="dispc">Go to PC</button><button type="button" data-act="disback" ${trail.length?'':'disabled'}>Previous</button><button type="button" data-act="disnext">Next</button></div>
<div class="dishow">${card}</div>
<table class="distab"><thead><tr><th>Address</th><th>Bytes</th><th>Instruction</th></tr></thead><tbody>${shown.map(r=>`<tr class="${r.a===pc?'now ':''}${r===sel?'pick':''}"><td><button type="button" data-act="disrow:${r.a}" aria-label="Explain ${h4(r.a)}">${h4(r.a)}</button></td><td>${[...cpu.mem.slice(r.a,r.a+r.n)].map(h2).join(' ')}</td><td>${r.label?esc(r.label)+': ':''}${esc(lineText(r))}</td></tr>`).join('')}</tbody></table>`;
  P.scrollTop=y;
  if(pc!==lastPC){
    lastPC=pc;const row=P.querySelector('tr.now');
    if(row){const a=row.getBoundingClientRect(),b=P.getBoundingClientRect();if(a.bottom>b.bottom)P.scrollTop+=a.bottom-b.bottom+40}
  }
};
ACT.disrow=a=>{picked=+a;drawPane(true)};
ACT.dispc=()=>{hold=false;picked=null;trail=[];from=cpu.s.PC;drawPane(true)};
ACT.disnext=()=>{const r=shown[shown.length-1];if(!r||r.a+r.n>65535)return;trail.push(from);from=r.a+r.n;hold=true;picked=null;drawPane(true);$('#pane').scrollTop=0};
ACT.disback=()=>{if(!trail.length)return;from=trail.pop();hold=true;picked=null;drawPane(true);$('#pane').scrollTop=0};
SET.disat=v=>{try{from=hexAddress(v);hold=true;picked=null;trail=[]}catch(e){complain(e)}drawPane(true)};

/* ===== Self-tests ===== */
const selfTestT=selfTest;
selfTest=function(){
  const out=selfTestT(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok('Find and replace: whole words only',()=>{
    const s='LD A,B'+NL+'ADD A,ALPHA',re=()=>pattern('a',true,false);
    return findAll(s,re()).length===2&&s.replace(re(),()=>'C')==='LD C,B'+NL+'ADD C,ALPHA';
  });
  ok('HEX files: a good file opens and a damaged one is refused',()=>{
    const d=parseHex([':03200000 3E 05 76 24'.replace(/ /g,''),':00000001FF'].join(NL));
    let refused=false;try{parseHex(':032000003E057625')}catch(e){refused=true}
    return d.count===3&&d.mem[0x2000]===0x3E&&d.mem[0x2002]===0x76&&refused;
  });
  const collect=r=>{const mem=new Uint8Array(65536),has=new Uint8Array(65536);for(const L of r.lines)(L.bytes||[]).forEach((b,k)=>{mem[L.addr+k]=b;has[L.addr+k]=1});return{mem,has}};
  for(const id of['z80','i8085'])ok(`Machine code to program and back: every ${CHIPS[id].name} example`,()=>EX.every(e=>[true,false].every(follow=>{
    const a=collect(assemble(e[id],id)),r=assemble(toSource(a.mem,a.has,id,'test',follow),id),b=collect(r);
    return !r.errs.length&&a.mem.every((x,i)=>x===b.mem[i])&&a.has.every((x,i)=>x===b.has[i]);
  })));
  ok('Disassembly: every byte is explained',()=>['z80','i8085'].every(id=>CHIPS[id].all.every(ins=>{
    const mem=new Uint8Array(65536),b=ins.pre.length===2?[...ins.pre,0,ins.op]:[...ins.pre,ins.op];mem.set(b,0);
    return byteParts(ins,0,mem).length===ins.len;
  })));
  return out;
};
}
/* END OF EDITOR-TOOLS.JS */
