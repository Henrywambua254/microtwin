'use strict';
/* Timing and interrupt tests for MicroTwin. Copyright (c) 2026 Henry Wambua. MIT licence.
   Use: node tests/timing.js tests.in tests.expected
   The two FUSE files are downloaded when the test runs. They are not part of this repository. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const NL=String.fromCharCode(10),sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const hex=(v,n)=>(v>>>0).toString(16).toUpperCase().padStart(n,'0');

/* The same processor code as the ZEXDOC, ZEXALL and 8085EXM tests */
function source(){
  const root=path.join(__dirname,'..');
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8'),extra=fs.readFileSync(path.join(root,'undocumented.js'),'utf8');
  const end=page.indexOf('/* ===== Explanations ===== */'),start=page.lastIndexOf('<script>',end);
  if(end<0||start<0)throw new Error('The processor code was not found in index.html.');
  return[page.slice(start+8,end),extra].join(NL);
}
const code=source();
const E=new vm.Script([code,"if(typeof showIns==='function')showIns=()=>'';",';({CPU,CFG})'].join(NL),{filename:'microtwin-engine.js'}).runInThisContext();

/* ===== Read the FUSE files ===== */
const lines=t=>t.split(NL).map(x=>x.trimEnd()),words=t=>t.trim().split(/\s+/);
const EVENT=/^\s*(\d+)\s+(MR|MW|MC|PR|PW|PC)\s+([0-9a-f]{4})(?:\s+([0-9a-f]{2}))?\s*$/i;
function memory(line){
  const w=words(line),at=parseInt(w[0],16),b=w.slice(1);
  if(b.pop()!=='-1')throw new Error('Unexpected memory line: '+line);
  return b.map((x,i)=>[at+i&65535,parseInt(x,16)]);
}
function state(regs,line){
  const r=words(regs).map(x=>parseInt(x,16)),w=words(line);
  if(r.length<12||r.some(Number.isNaN)||w.length!==7)throw new Error('Unexpected state: '+regs+' / '+line);
  return{r,I:parseInt(w[0],16),R:parseInt(w[1],16),iff1:+w[2],iff2:+w[3],im:+w[4],halted:+w[5],T:+w[6]};
}
function readIn(text){
  const L=lines(text),out=[];let i=0;
  while(i<L.length){
    if(!L[i].trim()){i++;continue}
    const t={name:L[i++].trim()};t.start=state(L[i++],L[i++]);t.mem=[];
    while(i<L.length&&L[i].trim()!=='-1')t.mem.push(...memory(L[i++]));
    i++;out.push(t);
  }
  return out;
}
function readExpected(text){
  const L=lines(text),out=new Map();let i=0;
  while(i<L.length){
    if(!L[i].trim()){i++;continue}
    const name=L[i++].trim(),events=[];let m;
    while(i<L.length&&(m=EVENT.exec(L[i]))){events.push({type:m[2].toUpperCase(),at:parseInt(m[3],16),v:m[4]===undefined?0:parseInt(m[4],16)});i++}
    const end=state(L[i++],L[i++]),mem=[];
    while(i<L.length&&L[i].trim())mem.push(...memory(L[i++]));
    out.set(name,{events,end,mem});
  }
  return out;
}

/* ===== Run one FUSE test ===== */
const PAIRS=[['A','F'],['B','C'],['D','E'],['H','L'],['A2','F2'],['B2','C2'],['D2','E2'],['H2','L2']];
const NAMES=['AF','BC','DE','HL',"AF'","BC'","DE'","HL'",'IX','IY','SP','PC'];
function runFuse(t,want){
  const c=new E.CPU('z80',E.CFG()),a=t.start;
  c.power('zero',a.r[11]);
  /* FUSE fills unused memory with this pattern. Values it read are then put in place. */
  for(let i=0;i<65536;i++)c.mem[i]=[0xDE,0xAD,0xBE,0xEF][i&3];
  const seen=new Set();
  for(const e of want.events){
    if(e.type==='MR'&&!seen.has(e.at))c.mem[e.at]=e.v;
    if(e.type==='MR'||e.type==='MW')seen.add(e.at);
    if(e.type==='PR')(c.queue[e.at&255]=c.queue[e.at&255]||[]).push(e.v);
  }
  for(const[p,v]of t.mem)c.mem[p]=v;
  const s=c.s;
  PAIRS.forEach(([h,l],i)=>{s[h]=a.r[i]>>8;s[l]=a.r[i]&255});
  s.IX=a.r[8];s.IY=a.r[9];s.SP=a.r[10];s.PC=a.r[11];if(a.r.length>12)s.WZ=a.r[12];
  s.I=a.I;s.R=a.R;s.iff1=a.iff1;s.iff2=a.iff2;s.im=a.im;s.halted=!!a.halted;s.T=0;
  const right=Uint8Array.from(c.mem);for(const[p,v]of want.mem)right[p]=v;
  for(let n=0;c.s.T<a.T&&n<100000;n++){
    if(c.s.halted){c.s.T+=4;c.s.R=(c.s.R&128)|(c.s.R+1&127);continue}
    if(!c.step()){if(c.s.halted)continue;return{missing:true}}
  }
  const z=c.s,e=want.end,bad=[],time=z.T===e.T?'':`${z.T} T-states, should be ${e.T}`;
  const got=[...PAIRS.map(([h,l])=>z[h]<<8|z[l]),z.IX,z.IY,z.SP,z.halted?z.PC-1&65535:z.PC];
  got.forEach((v,i)=>{if(v!==e.r[i])bad.push(`${NAMES[i]} is ${hex(v,4)}, should be ${hex(e.r[i],4)}`)});
  if(z.I!==e.I)bad.push(`I is ${hex(z.I,2)}, should be ${hex(e.I,2)}`);
  if(z.R!==e.R)bad.push(`R is ${hex(z.R,2)}, should be ${hex(e.R,2)}`);
  for(const k of['iff1','iff2','im'])if(Number(z[k])!==e[k])bad.push(`${k.toUpperCase()} is ${Number(z[k])}, should be ${e[k]}`);
  if(Number(!!z.halted)!==e.halted)bad.push(e.halted?'should have halted':'should not have halted');
  let wrong=0;for(let p=0;p<65536;p++)if(c.mem[p]!==right[p]&&wrong++<3)bad.push(`memory ${hex(p,4)} is ${hex(c.mem[p],2)}, should be ${hex(right[p],2)}`);
  const sent=c.outs.map(o=>o[0]+':'+o[1]).join(),meant=want.events.filter(x=>x.type==='PW').map(x=>(x.at&255)+':'+x.v).join();
  if(sent!==meant)bad.push('port output is different');
  return{time,bad};
}

/* ===== 8085 T-states, from Intel's instruction set ===== */
const HIDDEN=[0x08,0x10,0x18,0x28,0x38,0xCB,0xD9,0xDD,0xED,0xFD];
function states8085(op,taken){
  const x=op>>6,y=op>>3&7,z=op&7;
  if(op===0x76)return 5;
  if(x===1)return y===6||z===6?7:4;
  if(x===2)return z===6?7:4;
  if(x===0){
    if(z===0||z===7)return 4;
    if(z===1)return 10;
    if(z===2)return y<4||y===4&&false?7:y===4||y===5?16:13;
    if(z===3)return 6;
    if(z===6)return y===6?10:7;
    return y===6?10:4;
  }
  if(z===0)return taken?12:6;
  if(z===1)return op===0xE9||op===0xF9?6:10;
  if(z===2)return taken?10:7;
  if(z===3)return op===0xE3?16:op===0xEB||op===0xF3||op===0xFB?4:10;
  if(z===4)return taken?18:9;
  if(z===5)return op===0xCD?18:12;
  return z===6?7:12;
}
function timing8085(){
  const bad=[];let runs=0,opcodes=0;
  for(let op=0;op<256;op++){
    if(HIDDEN.includes(op))continue;opcodes++;
    const y=op>>3&7,cond=op>>6===3&&[0,2,4].includes(op&7),bit=[0x40,1,4,0x80][y>>1];
    for(const taken of cond?[true,false]:[true]){
      const c=new E.CPU('i8085',E.CFG());c.power('zero',0x2000);
      c.mem[0x2000]=op;c.mem[0x2001]=0x34;c.mem[0x2002]=0x30;
      Object.assign(c.s,{SP:0x4000,H:0x50,L:0,F:cond&&(y&1)===(taken?1:0)?bit:0,T:0});
      const ok=c.step(),want=states8085(op,taken);runs++;
      if(!ok)bad.push(`${hex(op,2)}H did not run`);
      else if(c.s.T!==want)bad.push(`${hex(op,2)}H${cond?taken?' (taken)':' (not taken)':''}: ${c.s.T} T-states, should be ${want}`);
    }
  }
  return{bad,runs,opcodes};
}

/* ===== Interrupts ===== */
function interrupts(){
  const out=[],test=(cpu,name,f)=>{let r='';try{r=f()===true?'':'Failed'}catch(e){r='Error: '+e.message}out.push([cpu,name,r])};
  const make=(id,bytes,set={},cfg={})=>{
    const c=new E.CPU(id,{...E.CFG(),...cfg});c.power('zero',0x2000);
    bytes.forEach((b,i)=>{c.mem[0x2000+i]=b});
    Object.assign(c.s,{SP:0x5000,iff1:1,iff2:1,ei:0,pend:0,T:0},id==='i8085'?{masks:0}:{im:1},set);return c;
  };
  const back=c=>c.mem[0x4FFE]|c.mem[0x4FFF]<<8;
  const FIVE=[[1,0x24],[2,0x3C],[4,0x34],[8,0x2C],[16,0x38]];
  test('8085','Each interrupt goes to its address in 12 T-states',()=>FIVE.every(([bit,to])=>{
    const c=make('i8085',[],{pend:bit});c.step();
    return c.s.PC===to&&c.s.T===12&&back(c)===0x2000&&c.s.pend===0&&!c.s.iff1;
  }));
  test('8085','TRAP works after DI, and the others wait',()=>FIVE.every(([bit,to])=>{
    const c=make('i8085',[],{pend:bit,iff1:0,iff2:0});c.step();return c.s.PC===(bit===1?to:0x2001);
  }));
  test('8085','The order is TRAP, 7.5, 6.5, 5.5, INTR',()=>{
    const c=make('i8085',[],{pend:31}),seen=[];
    for(let i=0;i<5;i++){c.s.iff1=1;c.step();seen.push(c.s.PC)}
    return seen.join()===FIVE.map(x=>x[1]).join();
  });
  test('8085','SIM masks the right interrupts',()=>{
    for(let m=0;m<8;m++)for(const[bit,to,mask]of[[8,0x2C,1],[4,0x34,2],[2,0x3C,4]]){
      const c=make('i8085',[0x3E,8|m,0x30],{masks:~m&7});c.step();c.step();c.s.pend=bit;c.step();
      if(c.s.PC!==(m&mask?0x2004:to))return false;
    }
    return true;
  });
  test('8085','SIM clears a waiting RST 7.5 and sets SOD',()=>{
    const a=make('i8085',[0x30],{A:0x10,pend:2,masks:7}),b=make('i8085',[0x30],{A:0xC0}),d=make('i8085',[0x30],{A:0x40,sod:1});
    a.step();b.step();d.step();return!(a.s.pend&2)&&a.s.masks===7&&Number(b.s.sod)===1&&Number(d.s.sod)===0;
  });
  test('8085','RIM reads the masks, enable flag and waiting interrupts',()=>{
    const c=make('i8085',[0x20],{masks:5,pend:10});c.step();return c.s.A===0x5D;
  });
  test('8085','EI takes effect after the next instruction',()=>{
    const c=make('i8085',[0xFB],{iff1:0,iff2:0,pend:4});c.step();c.step();const wait=c.s.PC===0x2002;c.step();
    return wait&&c.s.PC===0x34&&back(c)===0x2002;
  });
  test('8085','An interrupt wakes HLT',()=>{
    const c=make('i8085',[0x76]);c.step();const slept=c.s.halted&&c.s.T===5;c.s.pend=2;c.step();
    return slept&&!c.s.halted&&c.s.PC===0x3C&&back(c)===0x2001&&c.s.T===17;
  });
  test('Z80','NMI goes to 0066H in 11 T-states, even after DI',()=>[0,1].every(f=>{
    const c=make('z80',[],{pend:1,iff1:f,iff2:f});c.step();
    return c.s.PC===0x66&&c.s.T===11&&back(c)===0x2000&&!c.s.iff1&&Number(c.s.iff2)===f;
  }));
  test('Z80','INT modes 0 and 1 go to 0038H in 13 T-states',()=>[0,1].every(im=>{
    const c=make('z80',[],{pend:2,im});c.step();return c.s.PC===0x38&&c.s.T===13&&back(c)===0x2000&&!c.s.iff1&&!c.s.iff2;
  }));
  test('Z80','INT mode 2 uses the address table in 19 T-states',()=>{
    const c=make('z80',[],{pend:2,im:2,I:0x40},{vec:0x10});c.mem[0x4010]=0x34;c.mem[0x4011]=0x12;c.step();
    return c.s.PC===0x1234&&c.s.T===19&&back(c)===0x2000;
  });
  test('Z80','INT waits after DI',()=>{const c=make('z80',[],{pend:2,iff1:0,iff2:0});c.step();return c.s.PC===0x2001});
  test('Z80','EI takes effect after the next instruction',()=>{
    const c=make('z80',[0xFB],{iff1:0,iff2:0,pend:2});c.step();c.step();const wait=c.s.PC===0x2002;c.step();
    return wait&&c.s.PC===0x38&&back(c)===0x2002;
  });
  test('Z80','An interrupt wakes HALT',()=>{
    const c=make('z80',[0x76]);c.step();const slept=c.s.halted&&c.s.T===4;c.s.pend=2;c.step();
    return slept&&!c.s.halted&&c.s.PC===0x38&&back(c)===0x2001&&c.s.T===17;
  });
  test('Z80','RETN returns and restores the enable flag',()=>{
    const c=make('z80',[0xED,0x45],{SP:0x4FFE,iff1:0,iff2:1});c.mem[0x4FFE]=0x78;c.mem[0x4FFF]=0x56;c.step();
    return c.s.PC===0x5678&&c.s.SP===0x5000&&Number(c.s.iff1)===1&&c.s.T===14;
  });
  return out;
}

/* ===== Run everything and write the report ===== */
const[inFile,wantFile]=process.argv.slice(2);
if(!inFile||!wantFile){console.error('Use: node tests/timing.js tests.in tests.expected');process.exit(2)}
const inText=fs.readFileSync(inFile,'utf8'),wantText=fs.readFileSync(wantFile,'utf8');
const tests=readIn(inText),expected=readExpected(wantText);
if(tests.length<1000||tests.length!==expected.size)throw new Error(`The FUSE files do not match: ${tests.length} tests and ${expected.size} results.`);
const missing=[],late=[],wrong=[];let ran=0;
for(const t of tests){
  const want=expected.get(t.name);if(!want)throw new Error('No result for '+t.name);
  const r=runFuse(t,want);
  if(r.missing){missing.push(t.name);continue}
  ran++;if(r.time)late.push([t.name,r.time]);if(r.bad.length)wrong.push([t.name,r.bad.join('; ')]);
}
const i8085=timing8085(),ints=interrupts(),intBad=ints.filter(x=>x[2]);
const count=(cpu)=>{const a=ints.filter(x=>x[0]===cpu);return`${a.filter(x=>!x[2]).length} of ${a.length}`};
const cell=t=>String(t).split('|').join('/'),list=(title,rows)=>rows.length?['',`### ${title}`,'','| Test | Detail |','|---|---|',...rows.slice(0,150).map(([n,d])=>`| ${cell(n)} | ${cell(d)} |`),...(rows.length>150?['',`${rows.length-150} more are not shown.`]:[])]:[];
/* Block input and output follow Zilog's manual, and SCF and CCF differ only in bits 5 and 3. Only the F register may differ. */
const KNOWN=/^(37_1|3f|ed(a2|a3|aa|ab|b2|b3|ba|bb)(_\d+)?)$/,ONLY_F=/^AF is ([0-9A-F]{2})[0-9A-F]{2}, should be \1[0-9A-F]{2}$/;
const fresh=wrong.filter(([n,d])=>!KNOWN.test(n)||!ONLY_F.test(d));
const ok=!late.length&&!fresh.length&&!i8085.bad.length&&!intBad.length;
const report=[
  '## Timing and interrupt tests','',
  '| Test | Passed |','|---|---|',
  `| Z80 timing (FUSE) | ${ran-late.length} of ${ran} |`,
  `| Z80 results (FUSE) | ${ran-wrong.length} of ${ran} |`,
  `| Z80 interrupts | ${count('Z80')} |`,
  `| 8085 timing, ${i8085.opcodes} opcodes | ${i8085.runs-i8085.bad.length} of ${i8085.runs} |`,
  `| 8085 interrupts | ${count('8085')} |`,'',
  `**${ok?(wrong.length?wrong.length+' known flag differences, and nothing else. See Known limits in the README.':'Everything that ran has passed.'):'Differences were found. See the lists below.'}**`,'',
  `FUSE has ${tests.length} tests. ${missing.length} use undocumented instructions that MicroTwin does not include, so they were not run.`,
  ...list('Z80 timing differences',late),...list('Z80 result differences',wrong),
  ...list('8085 timing differences',i8085.bad.map((x,i)=>[i+1,x])),
  ...list('Interrupt differences',intBad.map(x=>[x[0],x[1]+': '+x[2]])),
  ...(missing.length?['','### Not run','',missing.join(', ')]:[]),
  '',`Commit: ${process.env.GITHUB_SHA||'local'}`,`<br>CPU code SHA-256: ${sha(code)}`,`<br>tests.in SHA-256: ${sha(inText)}`,`<br>tests.expected SHA-256: ${sha(wantText)}`,''
].join(NL);
console.log(report);
fs.writeFileSync('timing.md',report);
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,report);
process.exitCode=ok?0:1;
