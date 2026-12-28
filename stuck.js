/* MicroTwin: stuck.js
   Finds a loop that can never end, stops the program and explains it.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
/* If every register is the same again, and no memory, port or interrupt has changed
   anything, the program must repeat for ever. This is certain, not a guess. */
const makeWatch=()=>{
  let snap=null,power=1,steps=0,last=-1,flat=null,deep=null;
  const clear=()=>{snap=null;power=1;steps=0;last=-1};
  const same=s=>flat.every((k,i)=>s[k]===snap.f[i])&&deep.every((k,i)=>JSON.stringify(s[k])===snap.d[i]);
  return{clear,see(R,s){
    if(!flat){
      const keys=Object.keys(s).filter(k=>!/^(N|T|R|calls)$/.test(k));
      flat=keys.filter(k=>s[k]===null||typeof s[k]!=='object');
      deep=keys.filter(k=>s[k]!==null&&typeof s[k]==='object');
    }
    const b=R.bytes||[],gap=last>=0&&s.N!==last+1;
    last=s.N;
    if(gap||s.iff1||R.irq||(R.io&&R.io.length)||(R.w&&R.w.some(w=>w[1]!==w[2]))
      ||(b[0]===0xED&&b[1]===0x5F)||(b.length===1&&b[0]===0x20)){snap=null;power=1;steps=0;return 0}
    if(s.PC>R.pc)return 0;
    if(snap&&same(s))return s.N-snap.n;
    if(!snap||++steps===power){
      if(snap)power*=2;
      steps=0;
      snap={n:s.N,f:flat.map(k=>s[k]),d:deep.map(k=>JSON.stringify(s[k]))};
    }
    return 0;
  }};
};

let watch=makeWatch(),chip=null,why=null;
const lineAt=pc=>{const i=app.asm.at.get(pc);return i===undefined?0:i+1};
const explain=(R,n)=>{
  const past=(cpu.hist||[]).slice(-Math.min(n,3000)).filter(q=>q&&q.pc!==undefined);
  if(!past.length)past.push(R);
  const rows=[...new Set(past.map(q=>lineAt(q.pc)))].filter(Boolean).sort((a,b)=>a-b);
  const none=[...new Set(past.filter(q=>q.bytes&&q.bytes.length===1&&q.bytes[0]===0).map(q=>lineAt(q.pc)))].filter(Boolean);
  const from=rows[0]||0,to=rows[rows.length-1]||0,jump=lineAt(R.pc);
  return{from,to,jump,text:jump?app.asm.lines[jump-1].text.trim():'',none:none.sort((a,b)=>a-b)};
};
const show=w=>{
  const place=!w.from?'The same instructions':w.from===w.to?`Line ${w.from}`:`Lines ${w.from} to ${w.to}`,one=w.from&&w.from===w.to;
  status(`The program is stuck. ${place} ${one?'repeats':'repeat'} for ever.`,true);
  dialog(`<h2>The program is stuck</h2>
    <p><b>${place} ${one?'repeats':'repeat'} for ever.</b> Nothing changes inside the loop, so the program can never leave it.</p>
    ${w.jump?`<p>Line ${w.jump} goes back each time: <code>${esc(w.text)}</code></p>`:''}
    <p>Something in the loop must change, such as a counter: <code>${app.id==='z80'?'DEC B':'DCR B'}</code>.</p>
    ${w.none.length?`<p>Line ${w.none[0]} is <code>NOP</code>, which does nothing. An instruction may be missing there.</p>`:''}
    ${w.from?`<p><button type="button" class="ab" data-act="stuckgo:${w.from}">Show line ${w.from}</button></p>`:''}`);
};
ACT.stuckgo=n=>{
  $('#dlg').close();
  ACT.ws('code');
  const all=ta.value.split('\n'),at=all.slice(0,n-1).reduce((s,l)=>s+l.length+1,0);
  ta.focus();
  ta.setSelectionRange(at,at+(all[n-1]||'').length);
  ta.scrollTop=Math.max(0,(n-6)*(parseFloat(getComputedStyle(ta).lineHeight)||20));
};

const oneV=one;
one=function(...a){
  const R=oneV(...a);
  if(!R||!app.run||app.cfg.mmio>=0)return R;
  try{
    if(chip!==cpu){chip=cpu;watch=makeWatch()}
    const n=watch.see(R,cpu.s);
    if(n){
      why=explain(R,n);
      watch.clear();
      app.warn='The program is stuck in a loop.';
    }
  }catch(e){}
  return R;
};
const reportV=report;
report=function(...a){
  if(!why)return reportV(...a);
  const w=why;
  why=null;
  app.warn='';
  show(w);
};
const runV=ACT.run;
ACT.run=(...a)=>{watch.clear();why=null;return runV(...a)};

/* ---------- Self-test ---------- */
const selfTestV=selfTest;
selfTest=function(){
  const r=selfTestV();
  const finds=(code,id)=>{
    const a=assemble(code,id),c=new CPU(id,CFG()),w=makeWatch();
    a.lines.forEach(L=>{if(L.bytes.length)L.bytes.forEach((b,k)=>{c.mem[(L.addr+k)&65535]=b})});
    c.s.PC=a.start;
    for(let i=0;i<4000&&!c.s.halted;i++){
      const R=c.step();
      if(!R)break;
      if(w.see(R,c.s))return true;
    }
    return false;
  };
  r.push(['Stuck loops are found, and working loops are left alone',
    finds(' ORG 2000H\n MVI A,9\nBACK: ORA A\n NOP\n JNC BACK\n HLT','i8085')
    &&finds(' ORG 2000H\n LD A,1\nBACK: CP 2\n JR NZ,BACK\n HALT','z80')
    &&!finds(' ORG 2000H\n MVI B,200\nBACK: DCR B\n JNZ BACK\n HLT','i8085')
    &&!finds(' ORG 2000H\n LD BC,300\nBACK: DEC BC\n LD A,B\n OR C\n JR NZ,BACK\n HALT','z80')
    &&!finds(' ORG 2000H\n LXI H,3000H\nBACK: INR M\n JNZ BACK\n HLT','i8085')]);
  return r;
};
}
/* END OF STUCK.JS */
