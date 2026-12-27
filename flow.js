/* MicroTwin: flow.js
   Textbook flowcharts for the Z80 and the 8085.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const LIMIT=18,SHARE=4,BW=210,MINUS='\u2212',TO='\u2190',SWAP='\u2194';
const R8=['B','C','D','E','H','L','(HL)','A'];
const cut=(t,n)=>t.length>n?t.slice(0,n-1)+'\u2026':t;

/* ---------- Reading one instruction ---------- */
const split=s=>{
  const out=[];
  let q='',w='';
  for(const c of s){
    if(q){w+=c;if(c===q)q=''}
    else if(c==="'"||c==='"'){q=c;w+=c}
    else if(c===','){out.push(w.trim());w=''}
    else w+=c;
  }
  if(w.trim())out.push(w.trim());
  return out;
};
const NAME=/^\(?\s*(?:[A-EHLMIR]|AF'?|BC|DE|HL|SP|PSW|I[XY][HL]?)\s*\)?$/i;
const parse=L=>{
  const m=/^([A-Za-z]+)\s*([\s\S]*)$/.exec(L.text.trim());
  return m?{m:m[1].toUpperCase(),a:split(m[2]).map(x=>NAME.test(x)?x.toUpperCase():x)}:{m:'',a:[]};
};
const bare=t=>String(t||'').replace(/^\(\s*|\s*\)$/g,'');

/* ---------- The words in a box ---------- */
const alu=(k,s,d)=>{
  if((k==='XOR'||k==='SUB')&&d==='A'&&s==='A')return`A ${TO} 00H`;
  if((k==='AND'||k==='OR')&&s==='A')return'Set the flags from A';
  if(k==='CP')return`Compare A with ${s}`;
  const sign={ADD:'+',ADC:'+',SUB:MINUS,SBC:MINUS}[k]||k;
  return`${d} ${TO} ${d} ${sign} ${s}${k==='ADC'?' + carry':k==='SBC'?` ${MINUS} carry`:''}`;
};
const BOTH={NOP:'No operation',DI:'Interrupts off',EI:'Interrupts on',DAA:'Adjust A to decimal'};
const Z_ONE={...BOTH,RLCA:'Rotate A left',RRCA:'Rotate A right',RLA:'Rotate A left with carry',
  RRA:'Rotate A right with carry',CPL:`A ${TO} NOT A`,SCF:`Carry ${TO} 1`,CCF:`Carry ${TO} NOT carry`,
  NEG:`A ${TO} 0 ${MINUS} A`,EXX:'Swap BC, DE and HL',RLD:'Rotate digits left, A and (HL)',
  RRD:'Rotate digits right, A and (HL)',LDI:'Copy one byte, HL to DE',LDD:'Copy one byte, HL to DE',
  LDIR:'Copy BC bytes, HL to DE',LDDR:'Copy BC bytes, HL to DE',CPI:'Compare A with (HL), move on',
  CPD:'Compare A with (HL), move on',CPIR:'Search BC bytes for A',CPDR:'Search BC bytes for A',
  INI:'Read port (C) into (HL)',IND:'Read port (C) into (HL)',INIR:'Read B bytes from port (C)',
  INDR:'Read B bytes from port (C)',OUTI:'Send (HL) to port (C)',OUTD:'Send (HL) to port (C)',
  OTIR:'Send B bytes to port (C)',OTDR:'Send B bytes to port (C)'};
const I_ONE={...BOTH,RLC:'Rotate A left',RRC:'Rotate A right',RAL:'Rotate A left with carry',
  RAR:'Rotate A right with carry',CMA:`A ${TO} NOT A`,STC:`Carry ${TO} 1`,CMC:`Carry ${TO} NOT carry`,
  XCHG:`DE ${SWAP} HL`,XTHL:`(SP) ${SWAP} HL`,SPHL:`SP ${TO} HL`,
  RIM:'Read interrupt status into A',SIM:'Set interrupt mask from A'};
const ROT={RLC:'Rotate # left',RRC:'Rotate # right',RL:'Rotate # left with carry',RR:'Rotate # right with carry',
  SLA:'Shift # left',SRA:'Shift # right, keep sign',SRL:'Shift # right'};
const I_ALU={ADD:'ADD',ADC:'ADC',SUB:'SUB',SBB:'SBC',ANA:'AND',XRA:'XOR',ORA:'OR',CMP:'CP',
  ADI:'ADD',ACI:'ADC',SUI:'SUB',SBI:'SBC',ANI:'AND',XRI:'XOR',ORI:'OR',CPI:'CP'};
const PAIR85={B:'BC',D:'DE',H:'HL',SP:'SP',PSW:'A and flags'};

const wordsZ80=(m,a)=>{
  const[x,y]=a,n=a.length;
  if(!n)return Z_ONE[m];
  if(m==='LD'&&n===2)return`${x} ${TO} ${y}`;
  if(m==='EX'&&n===2)return`${x} ${SWAP} ${y}`;
  if(m==='PUSH')return`Push ${x} onto the stack`;
  if(m==='POP')return`Pop ${x} from the stack`;
  if(m==='INC')return`${x} ${TO} ${x} + 1`;
  if(m==='DEC')return`${x} ${TO} ${x} ${MINUS} 1`;
  if(['ADD','ADC','SUB','SBC','AND','OR','XOR','CP'].includes(m)&&n<3)return alu(m,a[n-1],n>1?x:'A');
  if(ROT[m]&&n===1)return ROT[m].replace('#',()=>x);
  if(n===2&&m==='SET')return`Bit ${x} of ${y} ${TO} 1`;
  if(n===2&&m==='RES')return`Bit ${x} of ${y} ${TO} 0`;
  if(n===2&&m==='BIT')return`Test bit ${x} of ${y}`;
  if(m==='IN'&&n===2)return`Read port ${/^\(C\)$/i.test(y)?y:bare(y)} into ${x}`;
  if(m==='OUT'&&n===2)return`Send ${y} to port ${/^\(C\)$/i.test(x)?x:bare(x)}`;
  if(m==='IM')return`Interrupt mode ${x}`;
};
const words8085=(m,a)=>{
  const v=a.map(t=>t==='M'?'(HL)':t),[x,y]=v,n=v.length,p=PAIR85[x]||x;
  if(!n)return I_ONE[m];
  if((m==='MOV'||m==='MVI')&&n===2)return`${x} ${TO} ${y}`;
  if(m==='LXI'&&n===2)return`${p} ${TO} ${y}`;
  if(m==='LDA')return`A ${TO} (${x})`;
  if(m==='STA')return`(${x}) ${TO} A`;
  if(m==='LHLD')return`HL ${TO} (${x})`;
  if(m==='SHLD')return`(${x}) ${TO} HL`;
  if(m==='LDAX')return`A ${TO} (${p})`;
  if(m==='STAX')return`(${p}) ${TO} A`;
  if(m==='PUSH')return`Push ${p} onto the stack`;
  if(m==='POP')return`Pop ${p} from the stack`;
  if(m==='INR')return`${x} ${TO} ${x} + 1`;
  if(m==='DCR')return`${x} ${TO} ${x} ${MINUS} 1`;
  if(m==='INX')return`${p} ${TO} ${p} + 1`;
  if(m==='DCX')return`${p} ${TO} ${p} ${MINUS} 1`;
  if(m==='DAD')return`HL ${TO} HL + ${p}`;
  if(I_ALU[m]&&n===1)return alu(I_ALU[m],x,'A');
  if(m==='IN')return`Read port ${x} into A`;
  if(m==='OUT')return`Send A to port ${x}`;
};
const words=(id,L)=>{
  const p=parse(L);
  return(id==='z80'?wordsZ80(p.m,p.a):words8085(p.m,p.a))||L.text;
};

/* ---------- Where an instruction can go next ---------- */
const control=(id,L)=>{
  const b=L.bytes,o=b[0],nn=b[1]|b[2]<<8,rel=L.addr+2+(b[1]>127?b[1]-256:b[1])&0xFFFF,c=o>>3&7;
  if(o===0x76)return{k:'halt'};
  if(o===0xC3)return{k:'jp',to:nn};
  if((o&0xC7)===0xC2)return{k:'jcc',c,to:nn};
  if(o===0xCD)return{k:'call',to:nn};
  if((o&0xC7)===0xC4)return{k:'ccc',c,to:nn};
  if((o&0xC7)===0xC7)return{k:'call',to:o&0x38,rst:1};
  if(o===0xC9)return{k:'ret'};
  if((o&0xC7)===0xC0)return{k:'rcc',c};
  if(o===0xE9)return{k:'far'};
  if(o===0xD3||o===0xDB)return{k:'io'};
  if(id==='z80'){
    if(o===0x18)return{k:'jp',to:rel};
    if(o===0x10)return{k:'djnz',to:rel};
    if((o&0xE7)===0x20)return{k:'jcc',c:o>>3&3,to:rel};
    if((o===0xDD||o===0xFD)&&b[1]===0xE9)return{k:'far'};
    if(o===0xED){
      const e=b[1];
      if((e&0xC7)===0x45)return{k:'ret'};
      if((e>>6===1&&(e&7)<2)||((e&0xE4)===0xA0&&(e&3)>1))return{k:'io'};
    }
  }else if(o===0xDD||o===0xFD)return{k:'jk',yes:o===0xFD,to:nn};
  return{k:'plain'};
};

/* ---------- What each instruction does to the flags ---------- */
/* t: the question, on: the flag value that means Yes, uses: registers the question depends on */
const uses=i=>i===6?[6,4,5]:[i];
const get=(c,i)=>i===6?c.mem[c.s.H<<8|c.s.L]:c.s[R8[i]];
const UNKNOWN={z:'?',c:'?',s:'?',p:'?'};
const RES={t:'Result = 0?',on:1,weak:1,uses:[7],val:c=>c.s.A===0},RES0={t:'Result = 0?',on:1};
const NEG={t:'Result negative?',on:1},CY={t:'Carry = 1?',on:1};
const PAR={t:'Parity even?',on:1},OVF={t:'Overflow?',on:1},BC0={t:'BC = 0?',on:0,uses:['X']};
const zero=(n,i)=>i===undefined?{t:n+' = 0?',on:1,uses:['X']}
  :{t:n+' = 0?',on:1,uses:uses(i),val:c=>get(c,i)===0};
const bit=(n,y,i)=>i===undefined?{t:`Bit ${y} of ${n} = 0?`,on:1,uses:['X']}
  :{t:`Bit ${y} of ${n} = 0?`,on:1,uses:uses(i),val:c=>!(get(c,i)>>y&1)};

const mainFlags=(id,o,b,p,far)=>{
  const x=o>>6,y=o>>3&7,z=o&7,over=id==='z80'?OVF:PAR,last=p.a[p.a.length-1]||'';
  if(x===0){
    if(z===4||z===5)return{z:far?zero(p.a[0]):zero(R8[y],y),s:NEG,p:over};
    if(z===1&&(y&1))return{c:CY};
    if(z===7)return o===0x2F?{}:o===0x27?{z:zero('A',7),c:CY,s:NEG,p:PAR}:{c:CY};
    if(o===0x08)return id==='z80'?UNKNOWN:{z:RES0,c:CY,s:NEG,p:'?'};
    if(id!=='z80'&&(o===0x10||o===0x18))return{c:CY};
    return{};
  }
  if(x===2||(x===3&&z===6)){
    const imm=x===3,n=imm||far?last:R8[z];
    if(y===7){
      const u=far?['X']:imm?[7]:[7,...uses(z)];
      const q=(t,f)=>far?{t,on:1,uses:u}:{t,on:1,uses:u,val:c=>f(c.s.A,imm?b[1]:get(c,z))};
      return{z:q(`A = ${n}?`,(m,k)=>m===k),c:q(`A < ${n}?`,(m,k)=>m<k),s:NEG,p:over};
    }
    const self=!far&&!imm&&z===7&&(y===4||y===6);
    return{z:self?zero('A',7):RES,c:CY,s:NEG,p:y<4?over:PAR};
  }
  return o===0xF1?UNKNOWN:{};
};
const cbFlags=(e,n,i)=>{
  const x=e>>6,y=e>>3&7;
  if(x===0)return{z:zero(n,i),c:CY,s:NEG,p:PAR};
  return x===1?{z:bit(n,y,i),s:'?',p:'?'}:{};
};
const flagsOf=(id,L)=>{
  const b=L.bytes,o=b[0],p=parse(L);
  if(id!=='z80')return mainFlags(id,o,b,p,false);
  if(o===0xCB)return cbFlags(b[1],R8[b[1]&7],b[1]&7);
  if(o===0xDD||o===0xFD){
    if(b[1]===0xCB)return cbFlags(b[3],b[3]>>6===1?p.a[1]:p.a[0]);
    return mainFlags(id,b[1],b,p,true);
  }
  if(o===0xED){
    const e=b[1],y=e>>3&7,z=e&7;
    if(e>>6===1){
      if(z===0)return{z:y===6?RES0:zero(p.a[0]||'Result'),s:NEG,p:PAR};
      if(z===2)return{z:RES0,c:CY,s:NEG,p:OVF};
      if(z===4)return{z:zero('A',7),c:CY,s:NEG,p:OVF};
      if(z===7&&(y===2||y===3))return{z:zero('A',7),s:NEG,p:'?'};
      if(z===7&&(y===4||y===5))return{z:zero('A',7),s:NEG,p:PAR};
      return{};
    }
    if((e&0xE4)===0xA0){
      if((e&3)===0)return{p:BC0};
      if((e&3)===1)return{z:{t:'Match found?',on:1,uses:['X']},s:'?',p:BC0};
      return{z:zero('B'),c:'?',s:'?',p:'?'};
    }
    return{};
  }
  return mainFlags(id,o,b,p,false);
};

/* ---------- Which registers an instruction changes (6 means memory) ---------- */
const ALL=[0,1,2,3,4,5,6,7],PAIR=[[0,1],[2,3],[4,5],[]];
const writes=(id,b)=>{
  const o=b[0],Z=id==='z80',x=o>>6,y=o>>3&7,z=o&7,p=y>>1,q=y&1;
  if(Z&&(o===0xCB||o===0xDD||o===0xED||o===0xFD))return ALL;
  if(x===1)return o===0x76?[]:[y];
  if(x===2)return y===7?[]:[7];
  if(x===0){
    if(z===0){
      if(Z)return o===0x08?[7]:o===0x10?[0]:[];
      return{0x08:[4,5],0x10:[4,5],0x18:[2,3],0x20:[7],0x28:[2,3],0x38:[2,3]}[o]||[];
    }
    if(z===1)return q?[4,5]:PAIR[p];
    if(z===2)return[[6],[7],[6],[7],[6],[4,5],[6],[7]][y];
    if(z===3)return PAIR[p];
    if(z<7)return[y];
    return y<6?[7]:[];
  }
  if(z===6)return y===7?[]:[7];
  if(z===1)return q?(o===0xD9?(Z?ALL:[6]):[]):p===3?[7]:PAIR[p];
  if(z===3)return o===0xDB?[7]:o===0xE3?[4,5,6]:o===0xEB?[2,3,4,5]:[];
  if(z===5)return o===0xED?[4,5]:q?[]:[6];
  return[];
};

/* ---------- Reading the whole program ---------- */
const STRAIGHT=new Set(['plain','io','jcc','djnz','rcc','jk']);
const analyse=a=>{
  const id=a.id,code=a.lines.filter(L=>L.ins&&!L.err&&L.bytes.length),ctl=code.map(L=>control(id,L));
  const at=new Map(),joins=new Set(),called=new Set(),names=new Map();
  code.forEach((L,k)=>{if(!at.has(L.addr))at.set(L.addr,k)});
  const isJp=x=>at.has(x)&&ctl[at.get(x)].k==='jp',goes=x=>ctl[at.get(x)].to;
  const spins=x=>{
    if(!isJp(x))return false;
    const seen=new Set();
    let y=goes(x);
    while(y!==x&&isJp(y)&&!seen.has(y)){seen.add(y);y=goes(y)}
    return y===x;
  };
  const follow=x=>{while(isJp(x)&&!spins(x))x=goes(x);return x};
  code.forEach((L,k)=>{
    const c=ctl[k];
    if(c.to===undefined)return;
    joins.add(c.to);joins.add(follow(c.to));
    if(c.k==='call'||c.k==='ccc'){
      called.add(follow(c.to));
      const p=parse(L);
      if(!c.rst&&p.a.length)names.set(follow(c.to),p.a[p.a.length-1]);
    }
  });
  if(ctl.some(c=>c.k==='far'))for(const L of code)if(L.label)joins.add(L.addr);

  /* Look back for the instruction that really set this flag */
  const ask=(k,c)=>{
    const f='zcps'[c>>1],changed=new Set();
    const plain={t:{z:'Zero flag = 1?',c:'Carry = 1?',p:id==='z80'?'P/V flag = 1?':'Parity flag = 1?',s:'Sign flag = 1?'}[f],on:1};
    for(let i=k;i>0;i--){
      const L=code[i-1];
      if(joins.has(code[i].addr)||L.addr+L.bytes.length!==code[i].addr||!STRAIGHT.has(ctl[i-1].k))return plain;
      const q=flagsOf(id,L)[f];
      if(q==='?')return plain;
      if(q){
        const stale=!!q.uses&&(q.uses.includes('X')?changed.size>0:q.uses.some(u=>changed.has(u)));
        return!stale?q:q.weak?{t:q.t,on:q.on}:plain;
      }
      for(const w of writes(id,L.bytes))changed.add(w);
    }
    return plain;
  };
  const dec=new Map();
  code.forEach((L,k)=>{
    const c=ctl[k],next=L.addr+L.bytes.length&0xFFFF;
    if(c.k==='djnz')dec.set(L.addr,{q:{t:'B = 0?',on:1,val:m=>m.s.B===1},yes:false,to:c.to,next});
    else if(c.k==='jk')dec.set(L.addr,{q:{t:'K flag = 1?',on:1},yes:c.yes,to:c.to,next});
    else if(c.c!==undefined){
      const q=ask(k,c.c);
      /* yes: the jump, call or return happens when the answer is Yes */
      dec.set(L.addr,{q,yes:(c.c&1)===q.on,to:c.to,next});
    }
  });
  const nameOf=x=>{
    const k=at.get(x),L=code[k];
    if(L&&L.label)return L.label;
    if(names.has(x))return names.get(x);
    const q=a.lines.find(m=>m.label&&m.addr===x&&!/\bEQU\b/i.test(m.text));
    return q?q.label:`Address ${h4(x)}H`;
  };
  return{id,start:a.start,code,ctl,joins,called,dec,follow,spins,nameOf,
    waits:code.some(L=>L.bytes[0]===0xFB),has:x=>at.has(x),line:x=>code[at.get(x)]};
};

/* ---------- From instructions to boxes ---------- */
const boxes=(A,each)=>{
  const N=[];
  let open=null;
  const add=(k,t,L,a,o)=>{const n={k,t:[t],l:[L.i],a,next:null,...o};N.push(n);return n};
  A.code.forEach((L,k)=>{
    const c=A.ctl[k],next=L.addr+L.bytes.length&0xFFFF,d=A.dec.get(L.addr);
    if(A.joins.has(L.addr)||L.label)open=null;
    if(c.k==='plain'){
      const t=words(A.id,L);
      if(!each&&open&&open.t.length<SHARE&&open.next===L.addr){open.t.push(t);open.l.push(L.i);open.next=next}
      else open=add('proc',t,L,L.addr,{next});
      return;
    }
    open=null;
    if(c.k==='io')add('io',words(A.id,L),L,L.addr,{next});
    else if(c.k==='jp'){if(A.spins(L.addr))add('proc',c.to===L.addr?'Loop forever':'Repeat',L,L.addr,{next:c.to})}
    else if(c.k==='jcc'||c.k==='jk')add('dec',d.q.t,L,L.addr,{next,alt:c.to,altYes:d.yes});
    else if(c.k==='djnz'){
      add('proc',`B ${TO} B ${MINUS} 1`,L,L.addr,{near:1});
      add('dec',d.q.t,L,null,{next,alt:c.to,altYes:d.yes});
    }else if(c.k==='call'||c.k==='ccc'){
      const p=parse(L),name='Call '+(c.rst?`address ${h4(c.to)}H`:p.a[p.a.length-1]);
      if(c.k==='ccc')add('dec',d.q.t,L,L.addr,{near:1,alt:next,altYes:!d.yes});
      add('sub',name,L,c.k==='ccc'?null:L.addr,{next});
    }else if(c.k==='rcc'){
      add('dec',d.q.t,L,L.addr,{near:1,alt:next,altYes:!d.yes});
      add('end','Return',L,null);
    }else if(c.k==='ret')add('end','Return',L,L.addr);
    else if(c.k==='far')add('proc',`Go to the address in ${bare(parse(L).a[0]||'HL')}`,L,L.addr);
    else if(A.waits&&A.has(next)&&!A.called.has(next)&&!A.line(next).label)add('proc','Wait for an interrupt',L,L.addr,{next});
    else add('end','End',L,L.addr);
  });
  if(!N.length)return[];

  const at=new Map();
  N.forEach((n,i)=>{if(n.a!==null&&!at.has(n.a))at.set(n.a,i)});
  const find=x=>{if(x===null||x===undefined)return-1;const i=at.get(A.follow(x));return i===undefined?-1:i};
  /* A plain jump has no box, so it lights the box it leads to */
  A.code.forEach((L,k)=>{
    if(A.ctl[k].k!=='jp'||A.spins(L.addr))return;
    const i=find(L.addr);
    if(i>=0)N[i].l.push(L.i);
  });
  N.forEach((n,i)=>{n.down=n.near?i+1:find(n.next);n.side=find(n.alt)});
  const first=Math.max(0,find(A.start)),into=new Set([first]);
  N.forEach(n=>{into.add(n.down);into.add(n.side)});

  const out=[{k:'end',t:['Start'],l:[],down:first,side:-1}],pos=[];
  N.forEach((n,i)=>{
    if(n.a!==null&&(A.called.has(n.a)||!into.has(i)))out.push({k:'end',t:[A.nameOf(n.a)],l:[],down:i,side:-1});
    pos[i]=out.length;
    out.push(n);
  });
  for(const n of out){n.down=n.down<0?-1:pos[n.down];n.side=n.side<0?-1:pos[n.side]}
  return out;
};

/* ---------- Drawing ---------- */
const draw=N=>{
  let y=12;
  for(const n of N){
    n.h=n.k==='dec'?52:n.k==='end'?28:14+16*n.t.length;
    n.y=y;
    y+=n.h+(n.k==='dec'?36:26);
  }
  const H=y-12,routes=[];
  N.forEach((n,i)=>{
    const mid=n.y+n.h/2,b=n.y+n.h;
    if(n.down>=0&&n.down!==i+1)routes.push({i,j:n.down,from:b+(n.k==='dec'?17:9),low:1});
    if(n.side>=0)routes.push({i,j:n.side,from:mid,low:0});
  });
  const lanes={L:[],R:[]};
  for(const r of routes){
    r.to=N[r.j].y-9;
    r.s=r.j<=r.i?'L':'R';
    r.a=Math.min(r.from,r.to)-4;r.b=Math.max(r.from,r.to)+4;
  }
  for(const r of routes.slice().sort((p,q)=>(p.b-p.a)-(q.b-q.a))){
    const g=lanes[r.s];
    let k=0;
    while(g[k]&&g[k].some(q=>r.a<q.b&&q.a<r.b))k++;
    (g[k]=g[k]||[]).push(r);
    r.lane=k;
  }
  const room=g=>g.length?28+(g.length-1)*11+8:8,left=room(lanes.L),right=room(lanes.R);
  const W=Math.max(300,left+BW+right),X=left+Math.floor((W-left-right-BW)/2),C=X+BW/2,E=X+BW;
  let s=`<svg width="${W}" height="${H}" role="img" aria-label="Flowchart"><defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4"`
    +` markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>`;
  const arrow=d=>{s+=`<path class="s" d="${d}" marker-end="url(#ar)"/>`};
  const text=(x,ty,t,anchor)=>{s+=`<text x="${x}" y="${ty}" text-anchor="${anchor}">${esc(t)}</text>`};
  N.forEach((n,i)=>{
    const b=n.y+n.h,m=n.y+n.h/2,c=`class="n"${n.l.length?` data-l="${n.l.join(' ')}"`:''}`;
    if(n.k==='dec')s+=`<path ${c} d="M${C} ${n.y}L${E} ${m}L${C} ${b}L${X} ${m}Z"/>`;
    else if(n.k==='io')s+=`<path ${c} d="M${X+13} ${n.y}H${E}L${E-13} ${b}H${X}Z"/>`;
    else if(n.k==='end')s+=`<rect ${c} x="${X+45}" y="${n.y}" width="${BW-90}" height="${n.h}" rx="14"/>`;
    else s+=`<rect ${c} x="${X}" y="${n.y}" width="${BW}" height="${n.h}"/>`;
    if(n.k==='sub')s+=`<path class="s" d="M${X+8} ${n.y}V${b}M${E-8} ${n.y}V${b}"/>`;
    const max=n.k==='dec'?23:n.k==='end'?16:32,top=m-8*n.t.length+12;
    n.t.forEach((t,q)=>text(C,top+16*q,cut(t,max),'middle'));
    if(n.down===i+1)arrow(`M${C} ${b}V${N[i+1].y}`);
    if(n.k==='dec'&&n.down>=0)text(C+7,b+13,n.altYes?'No':'Yes','start');
    if(n.k==='dec'&&n.side>=0){
      const back=n.side<=i;
      text(back?X-4:E+4,m-5,n.altYes?'Yes':'No',back?'end':'start');
    }
  });
  for(const r of routes){
    const n=N[r.i],x=r.s==='L'?X-28-r.lane*11:E+28+r.lane*11;
    const begin=r.low?`M${C} ${n.y+n.h}V${r.from}`:`M${r.s==='L'?X:E} ${r.from}`;
    arrow(`${begin}H${x}V${r.to}H${C}V${N[r.j].y}`);
  }
  return s+'</svg>';
};

flowchart=function(a){
  const A=analyse(a);
  if(!A.code.length)return'No program.';
  let N=boxes(A,true);
  if(N.length>LIMIT)N=boxes(A,false);
  return N.length?draw(N):'No program.';
};

/* Fit the chart to a narrow screen without making the words too small */
const drawCpuF=drawCpu;
drawCpu=function(...a){
  const r=drawCpuF(...a),s=$('#flow svg');
  if(s&&!s.hasAttribute('viewBox')){
    s.setAttribute('viewBox',`0 0 ${s.getAttribute('width')} ${s.getAttribute('height')}`);
    s.style.cssText='display:block;margin:0 auto;max-width:100%;min-width:260px;height:auto';
  }
  return r;
};

/* ---------- Self-test ---------- */
/* Run every example and compare each Yes or No with where the program really went */
const compare=id=>{
  const step0=CPU.prototype.step,wrong=new Set();
  let D=new Map(),name='',seen=0;
  CPU.prototype.step=function(...a){
    const d=D.get(this.s.PC),says=d&&d.q.val?d.q.val(this)===d.yes:null;
    const R=step0.apply(this,a);
    if(says!==null&&R&&!R.irq&&d.to!==d.next){
      seen++;
      const went=d.to===undefined?this.s.PC!==d.next:this.s.PC===d.to;
      if(went!==says)wrong.add(name);
    }
    return R;
  };
  try{
    for(const e of EX){
      if(!e[id])continue;
      const p=assemble(e[id],id);
      if(p.errs.length)continue;
      name=e.n;D=analyse(p).dec;
      runProgram(p,[],5000,e.ppi);
    }
  }finally{CPU.prototype.step=step0}
  return{seen,wrong:[...wrong]};
};
const asks=(id,...t)=>[...analyse(assemble(t.join('\n'),id)).dec.values()].map(d=>d.q.t+(d.yes?' Yes':' No')).join();
const count=n=>flowchart(assemble(Array(n).fill('NOP').join('\n')+'\nHALT','z80')).split('class="n"').length-1;

const selfTestF=selfTest;
selfTest=function(){
  const r=selfTestF();
  for(const id of['z80','i8085']){
    const c=compare(id);
    r.push([`${id==='z80'?'Z80':'8085'}: flowchart answers match the program${c.wrong.length?' ('+c.wrong.join(', ')+')':''}`,
      c.seen>0&&!c.wrong.length]);
  }
  r.push(['Flowchart: it asks textbook questions on both CPUs',
    asks('z80','again: DEC C','JP NZ,again','HALT')==='C = 0? No'
    &&asks('z80','again: CP 05H','JP C,again','HALT')==='A < 05H? Yes'
    &&asks('z80','again: DEC BC','JP NZ,again','HALT')==='Zero flag = 1? No'
    &&asks('i8085','again: DCR C','JNZ again','HLT')==='C = 0? No'
    &&asks('i8085','again: CMP B','JC again','HLT')==='A < B? Yes'
    &&asks('i8085','again: DCX B','JNZ again','HLT')==='Zero flag = 1? No']);
  r.push(['Flowchart: short programs get one step per box, long ones share',count(10)===12&&count(40)===12]);
  return r;
};
}
/* END OF FLOW.JS */
