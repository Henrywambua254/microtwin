'use strict';
/* Runs ZEXDOC, ZEXALL or the 8085 exerciser on MicroTwin's own CPU code.
   Copyright (c) 2026 Henry Wambua. MIT licence.
   Use: node tests/zex.js zexdoc.com quick|full
        node tests/zex.js 8085exm.com quick|full
        node tests/zex.js zexall.com full 6      (one group, can continue later) */
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),crypto=require('crypto');
const{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const NL=String.fromCharCode(10);
const hex=v=>v.toString(16).toUpperCase().padStart(2,'0');
const sha=d=>crypto.createHash('sha256').update(d).digest('hex');
const PER_CASE=3060; /* rough instructions per case, for progress only */

/* Results from real Intel 8085 chips, in test order.
   D8085AH-1: 8080/8085 CPU Exerciser page. P8085AH-2: retro-comp group.
   The third group was measured on the P8085AH-2 only. */
const REAL_8085=[
  ['dad','44331def'],['aluop','98faf22b'],['aluop','0cfd75b5'],['<daa','17cfab99'],['<inr','9ef4ef36'],
  ['<inr','b0afba7d'],['<inx','d38a84e2'],['<inr','d6b4db23'],['<inr','26f7fea2'],['<inx','5b56262e'],
  ['<inr','fc681aae'],['<inr','21f03c14'],['<inx','bb3320ef'],['<inr','cc157a6e'],['<inr','a1abca85'],
  ['<inx','f1682c84'],['lhld','6d1eeb35'],['shld','2c5b71d8'],['lxi','cfdfbbb3'],['ldax','30cdccc6'],
  ['mvi','cc3f3d29'],['mov','e2c0feb3'],['sta','f6187eeb'],['<rlc','7ea730b3'],['stax','b726a433']
];

/* Takes the engine from the real files, so the live code is tested. */
function source(){
  const root=path.join(__dirname,'..');
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const extra=fs.readFileSync(path.join(root,'undocumented.js'),'utf8');
  const end=page.indexOf('/* ===== Explanations ===== */');
  const start=page.lastIndexOf('<script>',end);
  if(end<0||start<0)throw new Error('The CPU code was not found in index.html');
  return [page.slice(start+8,end),extra].join(NL);
}
/* showIns only writes instruction names for the screen, so it is skipped to save time. */
const engine=()=>new vm.Script([source(),"if(typeof showIns==='function')showIns=()=>'';",';({CPU,CFG})'].join(NL),{filename:'microtwin-engine.js'}).runInThisContext();

function tableOf(com){
  for(let i=0;i<com.length-7;i++)
    if(com[i]===0x21&&com[i+3]===0x7E&&com[i+4]===0x23&&com[i+5]===0xB6&&com[i+6]===0xCA)return com[i+1]|com[i+2]<<8;
  throw new Error('The test table was not found in this file');
}
function listTests(com,table){
  const at=a=>com[a-0x100]||0,word=a=>at(a)|at(a+1)<<8,list=[];
  const bits=(a,n)=>{let c=0;for(let i=0;i<n;i++)for(let v=at(a+i);v;v>>=1)c+=v&1;return c};
  for(let p=table;word(p)&&list.length<200;p+=2){
    const d=word(p);let name='';
    for(let a=d+65;at(a)!==0x24&&name.length<60;a++)name+=String.fromCharCode(at(a));
    list.push({i:list.length,address:d,name:name.replace(/\.+\s*$/,'').trim(),cases:2**bits(d+21,20)*(bits(d+41,20)+1)});
  }
  return list;
}

/* Runs one test group on a fresh CPU, with the CP/M print calls it needs. */
function run(E,w,t,progress){
  const{id,com,table,deadline,stamp,keep}=w,c=new E.CPU(id,E.CFG());
  c.power('zero',0x100);
  c.hist={length:0,push(){return 0},pop(){},shift(){}}; /* no undo history needed */
  const m=c.mem,saved=`state-${t.i+1}.json`;
  m.set(com,0x100);
  m[5]=0xC9;m[6]=0x00;m[7]=0xF0;
  m[table]=t.address&255;m[table+1]=t.address>>8;m[table+2]=0;m[table+3]=0;
  let out='',n=0,first=0;
  if(keep&&fs.existsSync(saved)){
    const q=JSON.parse(fs.readFileSync(saved,'utf8'));
    if(q.stamp!==stamp)throw new Error('The saved place belongs to different code');
    c.s=q.s;m.set(Buffer.from(q.mem,'base64'));out=q.out;n=first=q.n;
  }
  const done=(state,note)=>({state,note,n,ran:n-first});
  for(;;){
    const s=c.s,pc=s.PC;
    if(pc===0)break;
    if(pc===5){
      if(s.C===2)out+=String.fromCharCode(s.E);
      else if(s.C===9)for(let a=s.D<<8|s.E,k=0;m[a]!==0x24&&k<500;a=(a+1)&65535,k++)out+=String.fromCharCode(m[a]);
    }
    if(!c.step()){
      const b=[0,1,2,3].map(k=>hex(m[(pc+k)&65535])).join(' ');
      return c.s.halted?done('STOPPED','The CPU halted'):done('MISSING','Instruction not supported: '+b);
    }
    n++;
    if((n&0x3FFFFF)===0){
      if(Date.now()>deadline){
        if(!keep)return done('TIME','Ran out of time');
        fs.writeFileSync(saved,JSON.stringify({stamp,n,out,s:c.s,mem:Buffer.from(m).toString('base64')}));
        return done('TIME','Saved its place, ready to continue');
      }
      if((n&0xFFFFFFF)===0)progress(n);
    }
  }
  if(!out.includes(t.name))return done('UNCLEAR','The wrong test ran');
  if(id==='i8085'){
    const real=REAL_8085[t.i];
    if(!real||!t.name.toLowerCase().startsWith(real[0]))return done('UNCLEAR','The test order is different');
    const f=/(?:found|crc is):\s*([0-9a-f]{8})/i.exec(out);
    if(!f)return done('UNCLEAR','No result was printed');
    const got=f[1].toLowerCase();
    return got===real[1]?done('PASS',''):done('FAIL',`Real 8085 gives ${real[1]}, got ${got}`);
  }
  const e=/expected:\s*([0-9a-f]{8})\s*found:\s*([0-9a-f]{8})/i.exec(out);
  if(/ERROR/.test(out))return done('FAIL',e?`Expected ${e[1]}, got ${e[2]}`:'Result did not match');
  return /\bOK\b/.test(out)?done('PASS',''):done('UNCLEAR','No result was printed');
}

if(!isMainThread){
  const E=engine();
  parentPort.on('message',t=>{
    let r;
    try{r=run(E,workerData,t,n=>parentPort.postMessage({t,n}))}
    catch(e){r={state:'STOPPED',note:String(e&&(e.m||e.message)||e),n:0,ran:0}}
    parentPort.postMessage({t,r});
  });
}else main();

function main(){
  const file=process.argv[2],mode=process.argv[3]==='full'?'full':'quick',only=Number(process.argv[4])||0;
  if(!file){console.error('Use: node tests/zex.js zexdoc.com quick|full [group number]');process.exit(1)}
  const id=/8085/.test(path.basename(file))?'i8085':'z80';
  const com=new Uint8Array(fs.readFileSync(file)),table=tableOf(com),all=listTests(com,table);
  const program=path.basename(file,path.extname(file)).toUpperCase(),codeHash=sha(source()),fileHash=sha(com);
  if(id==='i8085'&&all.length!==REAL_8085.length)throw new Error(`Expected ${REAL_8085.length} groups but found ${all.length}`);
  const chosen=only?all.filter(t=>t.i+1===only):all.filter(t=>mode==='full'||t.cases<=4096);
  const queue=[...chosen].sort((a,b)=>b.cases-a.cases),label=only?`group ${only}`:mode;
  const began=Date.now(),deadline=began+335*60000,results=[];
  const mins=()=>((Date.now()-began)/60000).toFixed(1);
  if(!chosen.length)throw new Error('No tests were found');
  console.log(`${program}, ${label}: running ${chosen.length} of ${all.length} test groups`);
  const shared={id,com,table,deadline,stamp:codeHash+fileHash,keep:only>0};
  const workers=Math.min(os.cpus().length,queue.length);
  for(let k=0;k<workers;k++){
    const w=new Worker(__filename,{workerData:shared});
    const next=()=>{const t=queue.shift();if(t)w.postMessage(t);else w.terminate()};
    w.on('error',e=>{console.error(e);process.exit(1)});
    w.on('message',({t,n,r})=>{
      if(!r){console.log(`  ...     ${t.name}: about ${Math.min(99,Math.round(n/(t.cases*PER_CASE)*100))}% (${mins()} min)`);return}
      results.push({t,r});
      console.log(`${r.state.padEnd(8)}${t.name}${r.note?'  '+r.note:''}  [${results.length}/${chosen.length}, ${mins()} min]`);
      if(results.length===chosen.length)finish();else next();
    });
    next();
  }
  function finish(){
    results.sort((a,b)=>a.t.i-b.t.i);
    const pass=results.filter(x=>x.r.state==='PASS').length,sum=k=>results.reduce((a,x)=>a+x.r[k],0);
    const speed=Math.round(sum('ran')/((Date.now()-began)/1000));
    const again=only>0&&results[0].r.state==='TIME';
    const extra=only?` (group ${only} only, ${all.length} groups in total)`:mode==='quick'?` (quick run, ${all.length} groups in total)`:'';
    const report=[
      `## ${program}: ${pass} of ${chosen.length} passed${extra}`,'',
      `- Instructions run: ${sum('n').toLocaleString('en-GB')}`,
      `- Speed: ${speed.toLocaleString('en-GB')} instructions a second`,
      `- Time for this run: ${mins()} minutes`,
      `- Commit: ${process.env.GITHUB_SHA||'local'}`,
      `- CPU code SHA-256: \`${codeHash}\``,
      `- Test file SHA-256: \`${fileHash}\``,'',
      '| No. | Test group | Result | Detail |','|---|---|---|---|',
      ...results.map(({t,r})=>`| ${t.i+1} | \`${t.name}\` | ${r.state} | ${r.note} |`),''
    ].join(NL);
    fs.writeFileSync(`${program.toLowerCase()}-${only?'group'+only:mode}.md`,report);
    if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,report+NL);
    if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,`again=${again}`+NL);
    console.log(`${program}: ${pass} of ${chosen.length} passed`);
    process.exit(pass===chosen.length||again?0:1);
  }
}
