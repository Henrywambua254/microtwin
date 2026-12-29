/* MicroTwin: notices.js
   Says what happened when something stops a program or changes it without being asked.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
document.head.insertAdjacentHTML('beforeend',`<style>
#nbar{position:fixed;z-index:45;right:12px;top:52px;box-sizing:border-box;width:max-content;max-width:min(470px,48vw);display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:9px 8px 9px 12px;background:var(--box);color:var(--ink);border:1px solid var(--edge);border-left:4px solid #4f7396;box-shadow:0 4px 14px rgba(0,0,0,.18);font-size:14px;line-height:1.4}
#nbar[hidden]{display:none}
#nbar.stop{border-left-color:var(--on)}
#nbar p{flex:1 1 200px;min-width:0;margin:0;overflow-wrap:anywhere}
#nbar div{display:flex;flex-wrap:wrap;gap:6px}
#nbar button{font:inherit;min-height:32px;padding:2px 10px}
#nbar .main{background:#3f7d46;border-color:#2f6236;color:#fff}
#nbar .main:hover{background:#2f6236}
body.ph #nbar{left:8px;right:8px;top:58px;width:auto;max-width:none}
body.ph #nbar button{min-height:42px}
#gut .g[data-line]{cursor:pointer}
#gut .g:hover i:empty::before{content:"\\25CB";color:var(--on)}
#gut .g.hasbp{box-shadow:inset 4px 0 0 var(--on)}
#gut .g.hasbp:not(.cur){background:rgba(198,40,40,.15)}
#gut .g.hasbp i{font-size:15px;line-height:1}
#bpn{color:var(--on)}
#bpn[hidden]{display:none}
body.hasbp[data-level="1"] [data-act="tab:brk"]{display:inline-block!important}
</style>`);

/* ---- The message ---- */
const bar=document.createElement('div');
bar.id='nbar';
bar.hidden=true;
bar.setAttribute('role','status');
document.body.append(bar);
let timer=0,life=0,kind='';

function hide(only){
  if(only&&kind!==only)return;
  clearTimeout(timer);
  bar.hidden=true;
  bar.textContent='';
  kind='';
}
function wait(){
  clearTimeout(timer);
  if(life)timer=setTimeout(()=>hide(),life);
}
/* acts is a list of [label, function, main]. A message with stay remains until it is dealt with. */
function say(title,text,acts,o){
  o=o||{};
  clearTimeout(timer);
  kind=o.kind||'info';
  life=o.stay?0:acts&&acts.length?9000:6500;
  bar.hidden=false;
  bar.className=o.kind==='stop'?'stop':'';
  bar.textContent='';
  const p=document.createElement('p'),b=document.createElement('strong'),box=document.createElement('div');
  b.textContent=title;
  p.append(b);
  if(text)p.append(' '+text);
  for(const[label,f,main]of(acts||[]).concat([['Close',()=>{},false]])){
    const x=document.createElement('button');
    x.type='button';
    x.textContent=label;
    if(main)x.className='main';
    x.onclick=()=>{hide();f()};
    box.append(x);
  }
  bar.append(p,box);
  if(!document.body.classList.contains('ph')){
    const t=$('#tools'),r=t?t.getBoundingClientRect():null;
    bar.style.top=(r&&r.height?Math.round(r.top+4):52)+'px';
  }else bar.style.top='';
  wait();
}
bar.addEventListener('mouseenter',()=>clearTimeout(timer));
bar.addEventListener('mouseleave',wait);
bar.addEventListener('focusin',()=>clearTimeout(timer));
bar.addEventListener('focusout',wait);

/* ---- Breakpoints ---- */
const chipName=id=>id==='z80'?'Z80':'8085';
const set=()=>app.bps[app.id];
const total=()=>set().size+app.conds.length;
const hasCode=i=>[...app.asm.at.values()].includes(i);
const count=document.createElement('button');
count.type='button';
count.id='bpn';
count.hidden=true;
count.dataset.act='bpgo';
const resetButton=document.querySelector('#tools [data-act="reset"]');
if(resetButton)resetButton.after(count);

function refresh(){
  const n=total();
  document.body.classList.toggle('hasbp',n>0);
  count.hidden=!n;
  count.textContent=n+(n===1?' breakpoint':' breakpoints');
  count.title='The program pauses here. Click to see where.';
}
function mark(){
  const g=$('#gut');
  for(const i of set()){
    const r=g.querySelector(`[data-line="${i}"]`);
    if(r)r.classList.add('hasbp');
  }
  refresh();
}
const drawGutterL=drawGutter;
drawGutter=function(...a){
  const r=drawGutterL(...a);
  mark();
  return r;
};
$('#gut').addEventListener('mouseover',e=>{
  const g=e.target.closest('[data-line]');
  if(g)$('#gut').title=set().has(+g.dataset.line)?'Breakpoint. Click to remove it.'
    :'Click to set a breakpoint. The program will pause here.';
});

const toggleL=toggleBp;
toggleBp=function(i){
  toggleL(i);
  const n=i+1,undo=['Undo',()=>toggleL(i)];
  if(!set().has(i)){say('Breakpoint removed from line '+n+'.','',[undo]);return}
  if(!app.stale&&!hasCode(i)){
    const next=[...app.asm.at.values()].filter(x=>x>i).sort((a,b)=>a-b)[0];
    say('Line '+n+' has no instruction.','The program cannot pause there.',
      (next===undefined?[]:[['Use line '+(next+1),()=>{toggleL(i);if(!set().has(next))toggleBp(next)},true]]).concat([undo]));
    return;
  }
  const first=!app.stale&&app.asm.at.get(app.asm.start)===i;
  say('Breakpoint set on line '+n+'.',first?'The program starts here, so it pauses only when it comes back to this line.'
    :'The program will pause here each time it gets to this line.',[undo]);
};

ACT.bpgo=()=>{
  const lines=[...set()].sort((a,b)=>a-b);
  if(!lines.length){ACT.tab('brk');return}
  if(app.ws!=='code')ACT.ws('code');
  const here=ta.value.slice(0,ta.selectionStart).split('\n').length-1;
  const i=lines.find(x=>x>here)??lines[0];
  const at=ta.value.split('\n').slice(0,i).join('\n').length+(i?1:0);
  ta.focus();
  ta.setSelectionRange(at,at);
  ta.scrollTop=Math.max(0,(i-4)*(parseFloat(getComputedStyle(ta).lineHeight)||20));
};
for(const n of['addcond','delcond']){
  const f=ACT[n];
  if(typeof f==='function')ACT[n]=function(...a){const r=f.apply(this,a);refresh();return r};
}
const runMenuL=MENU.Run;
MENU.Run=(...a)=>runMenuL(...a).map(e=>{
  if(!Array.isArray(e)||e[0]!=='Clear breakpoints')return e;
  const c=e.slice();
  c[2]=()=>{
    const n=total();
    e[2]();
    refresh();
    say(n?'All breakpoints were removed.':'There are no breakpoints to remove.');
  };
  return c;
});

/* ---- Why the program stopped ---- */
function reason2(s){
  let m;
  if((m=/^Breakpoint on line (\d+)\./.exec(s)))return{line:+m[1]-1,title:'Paused at your breakpoint on line '+m[1]+'.',text:'This line has not run yet.'};
  const num=x=>parseInt(x.replace(/h$/i,''),16),text='You asked for this in the Breakpoints tab.';
  if((m=/^Stopped: port (\S+) was used\.$/.exec(s)))return{k:'port',v:num(m[1]),title:'Paused because port '+m[1]+' was used.',text};
  if((m=/^Stopped: (\S+) was written\.$/.exec(s)))return{k:'mem',v:num(m[1]),title:'Paused because memory '+m[1]+' was written.',text};
  if((m=/^Stopped: (\S+) = (\S+?)\.$/.exec(s)))return{k:'reg',a:m[1],v:num(m[2]),title:'Paused because '+m[1]+' became '+m[2]+'.',text};
  return null;
}
function stopped(s){
  const w=reason2(s);
  if(!w||app.run)return;
  const acts=[['Continue',()=>{if(!app.run)ACT.run()},true]];
  if(w.line!==undefined){
    if(set().has(w.line))acts.push(['Remove breakpoint',()=>{
      if(set().has(w.line))toggleL(w.line);
      say('Breakpoint removed from line '+(w.line+1)+'.','Press Run to carry on.');
    }]);
  }else acts.push(['Remove',()=>{
    const i=app.conds.findIndex(c=>c.k===w.k&&+c.v===w.v&&(w.k!=='reg'||c.a===w.a));
    if(i<0){ACT.tab('brk');return}
    app.conds.splice(i,1);
    render();
    refresh();
    say('The program will not stop for that again.','Press Run to carry on.');
  }]);
  say(w.title,w.text,acts,{kind:'stop',stay:true});
}
const stopHereL=stopHere;
stopHere=function(a,b,c){
  const s=stopHereL(a,b,c);
  if(s&&app.run)setTimeout(stopped,0,s);
  return s;
};

/* ---- Flags ---- */
const FLAGS={z80:{7:'sign',6:'zero',4:'half carry',2:'parity/overflow',1:'add/subtract',0:'carry'},
  i8085:{7:'sign',6:'zero',5:'K',4:'auxiliary carry',2:'parity',1:'V',0:'carry'}};
const flagName=(id,b)=>(FLAGS[id]&&FLAGS[id][b]||'number '+b)+' flag';
const fieldActL=fieldAct;
fieldAct=function(t){
  const f=t.dataset.f,flag=f!==undefined&&!app.run,was=cpu.s.F,c=cpu,n=cpu.s.N;
  const r=fieldActL(t);
  if(flag&&cpu.s.F!==was)
    say('You changed the '+flagName(app.id,+f)+' to '+(cpu.s.F>>+f&1)+'.','This can change what the program does next.',[['Undo',()=>{
      if(cpu!==c||cpu.s.N!==n||app.run){say('The program has moved on, so this cannot be undone.');return}
      cpu.s.F^=1<<+f;
      render();
    }]]);
  return r;
};

/* ---- Values typed into registers and memory ---- */
const typed={};
const mine=()=>typed[app.id]||(typed[app.id]=new Map());
let typedReg=false;
const editL=edit;
edit=function(el,w,val,cb){
  const d=el.dataset||{};
  const r=editL(el,w,val,v=>{
    cb(v);
    if(d.a!==undefined)mine().set(+d.a,v);
    else if(d.r!==undefined)typedReg=true;
  });
  const i=el.querySelector&&el.querySelector('input');
  if(i){
    let done=false;
    const check=()=>{
      if(done)return;
      done=true;
      if(i.value!==''&&!/^[0-9a-f]+$/i.test(i.value))
        say('That value was not used.','Type hexadecimal digits only, such as 3F, without the H.');
    };
    i.addEventListener('keydown',e=>{
      if(e.key==='Escape')done=true;
      else if(e.key==='Enter')check();
    },true);
    i.addEventListener('blur',check,true);
  }
  return r;
};
const inProgram=(lines,a)=>lines.some(L=>L.bytes&&L.bytes.length&&a>=L.addr&&a<L.addr+L.bytes.length);
function putBack(map){
  let n=0;
  for(const[a,v]of map)if(!inProgram(app.asm.lines,a)){cpu.mem[a]=v;n++}
  if(n)render();
  return n;
}

/* ---- Loading, editing, Reset and Run ---- */
const lastCode={};
let typing=false,midway=false,resetting=false,loads=0,kept=0;
ta.addEventListener('input',()=>{
  typing=true;
  if(cpu.s.N>0&&!cpu.s.halted)midway=true;
});
const loadL=load;
load=function(...a){
  const id=app.id,code=ta.value;
  if(!typing&&lastCode[id]!==undefined&&lastCode[id]!==code)mine().clear();
  lastCode[id]=code;
  typing=false;
  const ok=loadL(...a);
  if(app.stale)return ok;
  loads++;
  kept=resetting?0:putBack(mine());
  if(midway){
    midway=false;
    say('You changed the code, so the program is back at the start.',kept?'The memory you typed in was kept.':'');
  }
  return ok;
};
const setCodeL=setCode;
setCode=function(...a){
  midway=false;
  hide();
  return setCodeL.apply(this,a);
};
const resetL=ACT.reset;
ACT.reset=function(...a){
  const old=new Map(mine());
  hide();
  midway=false;
  resetting=true;
  let r;
  try{r=resetL.apply(this,a)}finally{resetting=false}
  mine().clear();
  typedReg=false;
  if(old.size&&!app.stale)
    say('Reset.','The memory you typed in was cleared.',[['Put it back',()=>{
      if(cpu.s.N>0||app.run){say('The program has moved on, so this cannot be undone.');return}
      typed[app.id]=new Map(old);
      putBack(old);
    }]]);
  return r;
};
let toldKept=false;
const runL=ACT.run;
ACT.run=function(...a){
  const starting=!app.run,ended=cpu.s.halted,before=loads,n=cpu.s.N;
  const past=starting&&!app.stale&&!!(cpu.redo&&cpu.redo.length),reg=typedReg;
  if(starting)hide();
  const r=runL.apply(this,a);
  if(!starting)return r;
  if(ended&&loads!==before){
    if(reg)say('Started again from the beginning.','The register values you typed were cleared. To use your own values, press Reset, type them, then press Run.');
    else if(kept&&!toldKept){toldKept=true;say('Started again from the beginning.','The memory you typed in was kept.')}
    else if(app.run)status('Started again from the beginning.');
  }else if(past&&loads===before&&app.run)
    status('Continuing from step '+n.toLocaleString('en-US')+'. The steps after it are worked out again.');
  typedReg=false;
  return r;
};
for(const n of['step','over','back','cursor']){
  const f=ACT[n];
  if(typeof f==='function')ACT[n]=function(...a){hide('stop');return f.apply(this,a)};
}

/* ---- Clearer words ---- */
const statusL=status;
status=function(t,bad,...a){
  if(/^This is the start of the program\.?$/.test(t)&&cpu.s.N>0)
    t='MicroTwin keeps only the latest steps, so it cannot go back further.';
  return statusL(t,bad,...a);
};
const label2=$('#tlt');
if(label2)new MutationObserver(()=>{
  const s=label2.textContent;
  if(s.includes(', no end found'))label2.textContent=s.replace(', no end found',app.run?', still running':'');
}).observe(label2,{childList:true,characterData:true,subtree:true});

document.addEventListener('keydown',e=>{
  if(app.ws==='learn'&&/^F(4|7|8|9|10)$/.test(e.key)&&!$('#dlg').open)
    say('Open Code to run a program.','',[['Open Code',()=>ACT.ws('code'),true]]);
});

let toldChip=false;
const chipL=ACT.chip;
ACT.chip=function(...a){
  const was=app.id;
  hide();
  const r=chipL.apply(this,a);
  refresh();
  if(app.id!==was&&!toldChip){
    toldChip=true;
    say('This is your '+chipName(app.id)+' program.','Your '+chipName(was)+' program is still there. Press '+chipName(was)+' to see it.');
  }
  return r;
};

/* Remember the program that is open now, and show any breakpoints it has. */
lastCode[app.id]=ta.value;
drawGutter();

const selfTestN=selfTest;
selfTest=function(){
  const r=selfTestN();
  const b=reason2('Breakpoint on line 10.'),g=reason2('Stopped: HL = 2050H.'),m=reason2('Stopped: 0FF00H was written.'),p=reason2('Stopped: port 0F0H was used.');
  r.push(['Messages: a breakpoint says where it is',b.line===9&&b.title.endsWith('line 10.')]);
  r.push(['Messages: a stop rule says why',
    g.k==='reg'&&g.a==='HL'&&g.v===0x2050&&m.k==='mem'&&m.v===0xFF00&&p.k==='port'&&p.v===0xF0
    &&reason2('Reached line 4.')===null&&reason2('Stopped. There is no instruction at 0167H.')===null]);
  r.push(['Messages: flags have clear names',flagName('z80',6)==='zero flag'&&flagName('i8085',4)==='auxiliary carry flag']);
  r.push(['Messages: typed memory never replaces the program',
    inProgram([{addr:256,bytes:[1,2,3]}],258)&&!inProgram([{addr:256,bytes:[1,2,3]}],259)]);
  return r;
};
}
/* END OF NOTICES.JS */
