/* MicroTwin: translate.js
   Translates programs between the Z80 and the 8085, and never hides what it cannot translate.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const FLAGS=/^(NZ|Z|NC|C|PO|PE|P|M)$/;
const ALU={ADD:'ADD',ADC:'ADC',SUB:'SUB',SBC:'SBB',AND:'ANA',XOR:'XRA',OR:'ORA',CP:'CMP'};
const TURN={RLC:['RLC'],RRC:['RRC'],RL:['RAL'],RR:['RAR'],SLA:['ADD A'],SLL:['STC','RAL'],
  SRA:['RLC','RRC','RAR'],SRL:['ORA A','RAR']};
const PAIR={BC:['B','C'],DE:['D','E'],HL:['H','L']};
const hex=(v,n)=>{const s=v.toString(16).toUpperCase().padStart(n,'0');return(/^[A-F]/.test(s)?'0':'')+s+'H'};
const put=(lab,t,c)=>((lab?lab+':':'').padEnd(8)+t.padEnd(c?18:0)+(c?'; '+c:'')).trimEnd();
const partsOf=L=>{
  const m=/^\s*(\S+)\s*(.*)$/.exec(L.text)||['','',''];
  return{op:m[1].toUpperCase(),ops:m[2].trim()?splitOps(m[2]):[]};
};

/* Which flags a Z80 instruction reads and sets: z = zero, sign and parity, c = carry */
const effect=p=>{
  const{op,ops}=p,o=ops[0]||'',E=(use,set)=>({use,set});
  if((/^(JP|JR|CALL)$/.test(op)&&ops.length===2)||(op==='RET'&&ops.length===1))return E(/^N?C$/.test(o)?'c':'z','');
  if(op==='DAA'||(o==='AF'&&(op==='PUSH'||op==='EX')))return E('zc','zc');
  if(op==='POP'&&o==='AF')return E('','zc');
  if(op==='ADC'||op==='SBC'||op==='RL'||op==='RR')return E('c','zc');
  if(op==='ADD')return E('',/^(HL|IX|IY)$/.test(o)?'c':'zc');
  if(/^(SUB|AND|OR|XOR|CP|NEG|RLC|RRC|SLA|SRA|SRL|SLL)$/.test(op))return E('','zc');
  if(/^(RLA|RRA|CCF)$/.test(op))return E('c','c');
  if(/^(RLCA|RRCA|SCF)$/.test(op))return E('','c');
  if(op==='INC'||op==='DEC')return E('',/^(BC|DE|HL|SP|IX|IY)$/.test(o)?'':'z');
  if(op==='BIT'||/^CP[ID]R?$/.test(op)||/^R[LR]D$/.test(op))return E('','z');
  return E('','');
};
const whyNot=(op,ops)=>{
  const all=ops.join(',');
  if(op==='RIM'||op==='SIM')return'The Z80 has no RIM or SIM. Use EI, DI and IM 1 for interrupts.';
  if((op==='IN'||op==='OUT')&&/\(C\)/.test(all))return'The 8085 needs the port number in the instruction, such as IN 10H.';
  if(/^(IN[ID]R?|OUT[ID]|OT[ID]R)$/.test(op))return'Use a loop with IN or OUT, and write the port number in it.';
  if(op==='IM')return'The 8085 has no interrupt modes. Remove this line and use SIM.';
  if(/(^|,)[IR](,|$)/.test(all))return'The 8085 has no I or R register.';
  if(/I[XY][HL]/.test(all))return'The 8085 has no IX or IY halves. Use another register.';
  if(op==='RLD'||op==='RRD')return'Move the digits with four rotates.';
  if(/SP/.test(all))return'Work this out in HL with DAD SP.';
  return'There is no matching instruction. Rewrite this step.';
};

const convert=(src,from)=>{
  const a=assemble(src,from),to=other(from),T=CHIPS[to].T.m,to85=to==='i8085',lines=a.lines;
  const out=[],stop=[],check=[];
  const code=lines.filter(L=>L.ins&&!L.err),P=new Map(code.map(L=>[L.i,partsOf(L)]));
  const place=new Map(code.map((L,k)=>[L.i,k])),isEqu=L=>/^\s*\.?EQU\b/i.test(L.text||'');
  let done=0;

  /* ---------- Names ---------- */
  const taken=new Set([...a.sym.keys()].map(k=>String(k).toUpperCase()));
  const fresh=base=>{
    let n=base,k=1;
    while(taken.has(n))n=base+k++;
    taken.add(n);
    return n;
  };
  /* A label may be an instruction or register name on the other processor */
  const renamed=new Map(),where=new Map();
  for(const L of lines){
    if(!L.label)continue;
    const key=L.label.toUpperCase();
    if(!isEqu(L))where.set(key,L);
    if(!renamed.has(key)&&assemble(L.label+': NOP',to).errs.length)renamed.set(key,fresh(key+'X'));
  }
  const ren=s=>!renamed.size||!s?s:s.replace(/'[^']*'|"[^"]*"|\$?\d\w*|[A-Za-z_?@.][\w?@.]*/g,
    w=>renamed.get(w.toUpperCase())||w);

  /* Jumps to $+4 or 2010H need a label, because the translated code has a different length */
  const extra=new Map(),goes=new Map();
  if(to85)for(const L of code){
    const p=P.get(L.i),x=p.ops[p.ops.length-1]||'';
    if(!/^(JP|JR|CALL|DJNZ)$/.test(p.op)||x[0]==='('||where.has(x)||!a.at.has(L.target))continue;
    const i=a.at.get(L.target);
    if(!lines[i].label&&!extra.has(i))extra.set(i,fresh('HERE'));
    goes.set(L.i,lines[i].label?ren(lines[i].label):extra.get(i));
  }
  const labelOf=L=>ren(L.label)||extra.get(L.i)||'';
  const target=L=>goes.get(L.i)||ren(P.get(L.i).ops.slice(-1)[0]);

  /* ---------- Are these flags used later? ---------- */
  const nextOf=i=>{
    const L=lines[i],{op,ops}=P.get(i),n=code[place.get(i)+1];
    const after=n&&n.addr===L.addr+L.bytes.length?n.i:null,t=a.at.has(L.target)?a.at.get(L.target):null;
    if(op==='JP'||op==='JR'||op==='CALL')return ops.length===2?[t,after]:[/^\(/.test(ops[0])?null:t];
    if(op==='DJNZ')return[t,after];
    if(op==='RET')return ops.length?[null,after]:[null];
    if(/^(RETI|RETN|RST|HALT)$/.test(op))return[null];
    return[after];
  };
  const live=(i,want,careful=true)=>{
    let found='';
    const seen=new Set(),todo=nextOf(i).map(n=>[n,want]);
    while(todo.length){
      if(seen.size>800)return careful?want:found;
      const[n,all]=todo.pop(),need=[...all].filter(k=>!found.includes(k)).join('');
      if(!need)continue;
      if(n===null){if(careful)found+=need;continue}
      if(seen.has(n+need))continue;
      seen.add(n+need);
      const e=effect(P.get(n));
      for(const k of need)if(e.use.includes(k))found+=k;
      const rest=[...need].filter(k=>!e.use.includes(k)&&!e.set.includes(k)).join('');
      if(rest)nextOf(n).forEach(q=>todo.push([q,rest]));
    }
    return found;
  };

  /* ---------- Small helpers added to the end of the program, only when needed ---------- */
  const names=new Map(),use=k=>{if(!names.has(k))names.set(k,fresh(k));return names.get(k)};
  const saved=w=>use('SAVE'+w),adder=w=>{saved(w);return use('ADD'+w)};
  const flagZ=()=>{use('KEEPV');return use('FLAGZ')},flag16=()=>{flagZ();return use('FLAG16')};
  const swapR=()=>{['KEEPHL','ALTBC','ALTDE','ALTHL'].forEach(use);return use('SWAPR')};
  const swapF=()=>{use('ALTAF');return use('SWAPAF')};
  const helpers=()=>{
    const r=[],n=k=>names.get(k),sub=(k,...t)=>{if(names.has(k))t.forEach((s,j)=>Array.isArray(s)
      ?r.push(put(s[0],s[1])):r.push(put(j?'':n(k),s)))};
    for(const w of['IX','IY'])sub('ADD'+w,'PUSH PSW','PUSH D','XCHG','LHLD '+n('SAVE'+w),'DAD D','POP D','POP PSW','RET');
    sub('FLAGZ','PUSH H','LXI H,'+n('KEEPV'),'INR M','DCR M','POP H','RET');
    if(names.has('FLAG16')){
      const l=fresh('F16A');
      sub('FLAG16','PUSH PSW','MOV A,L','ORA A','JZ '+l,'MVI A,1',[l,'ORA H'],'STA '+n('KEEPV'),'POP PSW','JMP '+n('FLAGZ'));
    }
    const kh='KEEPHL';
    if(names.has('SWAPR'))sub('SWAPR','SHLD '+n(kh),'LHLD '+n('ALTHL'),'PUSH H','LHLD '+n(kh),'SHLD '+n('ALTHL'),
      'XCHG','SHLD '+n(kh),'LHLD '+n('ALTDE'),'XCHG','LHLD '+n(kh),'SHLD '+n('ALTDE'),
      'MOV H,B','MOV L,C','SHLD '+n(kh),'LHLD '+n('ALTBC'),'MOV B,H','MOV C,L','LHLD '+n(kh),'SHLD '+n('ALTBC'),'POP H','RET');
    if(names.has('SWAPAF'))sub('SWAPAF','PUSH H','LHLD '+n('ALTAF'),'PUSH H','PUSH PSW','POP H','SHLD '+n('ALTAF'),
      'POP PSW','POP H','RET');
    for(const k of['KEEPA','KEEPV'])if(names.has(k))r.push(put(n(k),'DB 0'));
    for(const k of[kh,'SAVEIX','SAVEIY','ALTAF','ALTBC','ALTDE','ALTHL'])if(names.has(k))r.push(put(n(k),'DW 0'));
    return r.length?['','; ---- Added by the translator. Keep these lines. ----',...r]:[];
  };

  /* ---------- One Z80 instruction as several 8085 instructions ---------- */
  const expand=L=>{
    const{op,ops}=P.get(L.i),x=ops[0]||'',y=ops[1]||'',i=L.i,num=t=>evalExpr(t,a.sym,L.addr);
    const reg=t=>t==='(HL)'?'M':/^[ABCDEHL]$/.test(t)?t:'',wide=t=>/^I[XY]$/.test(t);
    const index=t=>{const m=/^\((IX|IY)(.*)\)$/.exec(t);return m&&{w:m[1],d:hex((m[2]?num('0'+m[2]):0)&65535,4)}};
    const memory=t=>{const m=/^\((.+)\)$/.exec(t);return m&&!/^(HL|BC|DE|SP|C)$/.test(m[1])&&!/^I[XY]([+-]|$)/.test(m[1])?ren(m[1]):''};
    /* HL points at IX+d while the inner lines run. Everything else is kept. */
    const at=(q,inner,hl)=>hl?['PUSH D','XCHG','LXI H,'+q.d,'CALL '+adder(q.w),...inner,'XCHG','POP D']
      :['PUSH H','LXI H,'+q.d,'CALL '+adder(q.w),...inner,'POP H'];
    const turn=r=>{
      const c=[...TURN[op],...(op!=='SLA'&&live(i,'z')?['INR A','DCR A']:[])];
      return r==='A'?c:['STA '+use('KEEPA'),'MOV A,'+r,...c,`MOV ${r},A`,'LDA '+use('KEEPA')];
    };
    const bit=r=>{
      const b=1<<(num(x)&7);
      if(op==='BIT')return['PUSH PSW',...(r==='A'?[]:['MOV A,'+r]),'ANI '+hex(b,2),'STA '+use('KEEPV'),'POP PSW','CALL '+flagZ()];
      const t=op==='SET'?'ORI '+hex(b,2):'ANI '+hex(255^b,2);
      if(r!=='A')return['PUSH PSW','MOV A,'+r,t,`MOV ${r},A`,'POP PSW'];
      return live(i,'zc')?['PUSH H','PUSH PSW','POP H',t,'MOV H,A','PUSH H','POP PSW','POP H']:[t];
    };

    if(op==='DJNZ'){
      if(!live(i,'z',false))return['DCR B','JNZ '+target(L)];
      const l=fresh('SKIP');
      return['PUSH PSW','DCR B','JZ '+l,'POP PSW','JMP '+target(L),[l,'POP PSW']];
    }
    if(op==='EXX')return['CALL '+swapR()];
    if(op==='EX'&&x==='AF')return['CALL '+swapF()];
    if(op==='EX'&&x==='(SP)'&&wide(y))return['XTHL','PUSH D','XCHG','LHLD '+saved(y),'XCHG','SHLD '+saved(y),'XCHG','POP D','XTHL'];
    if(op==='RETI'||op==='RETN')return['RET'];
    if(has(TURN,op)&&ops.length===1){
      const q=index(x);
      return q?at(q,turn('M')):reg(x)?turn(reg(x)):null;
    }
    if(/^(BIT|SET|RES)$/.test(op)&&ops.length===2){
      const q=index(y);
      return q?at(q,bit('M')):reg(y)?bit(reg(y)):null;
    }
    if(op==='LD'){
      const kh=()=>use('KEEPHL');
      if(wide(x)){
        if(/^(BC|DE|HL|SP|IX|IY)$/.test(y))return null;
        return['PUSH H',memory(y)?'LHLD '+memory(y):'LXI H,'+ren(y),'SHLD '+saved(x),'POP H'];
      }
      if(wide(y)){
        if(x==='SP')return['SHLD '+kh(),'LHLD '+saved(y),'SPHL','LHLD '+kh()];
        return memory(x)?['PUSH H','LHLD '+saved(y),'SHLD '+memory(x),'POP H']:null;
      }
      const from1=index(y),to1=index(x),half=t=>t==='H'?'D':'E';
      if(from1)return!/^[ABCDEHL]$/.test(x)?null:/[HL]/.test(x)?at(from1,[`MOV ${half(x)},M`],true):at(from1,[`MOV ${x},M`]);
      if(to1){
        if(/^[ABCDE]$/.test(y))return at(to1,['MOV M,'+y]);
        if(/^[HL]$/.test(y))return at(to1,['MOV M,'+half(y)],true);
        return at(to1,['MVI M,'+ren(y)]);
      }
      const s=memory(y),d=memory(x);
      if(s&&x==='BC')return['PUSH H','LHLD '+s,'MOV B,H','MOV C,L','POP H'];
      if(s&&x==='DE')return['XCHG','LHLD '+s,'XCHG'];
      if(s&&x==='HL')return['LHLD '+s];
      if(s&&x==='SP')return['SHLD '+kh(),'LHLD '+s,'SPHL','LHLD '+kh()];
      if(d&&y==='BC')return['PUSH H','MOV H,B','MOV L,C','SHLD '+d,'POP H'];
      if(d&&y==='DE')return['XCHG','SHLD '+d,'XCHG'];
      if(d&&y==='HL')return['SHLD '+d];
      if(d&&y==='SP')return['PUSH H','PUSH PSW','LXI H,0004H','DAD SP','SHLD '+d,'POP PSW','POP H'];
      return null;
    }
    if(op==='PUSH'&&wide(x))return['PUSH H','LHLD '+saved(x),'XTHL'];
    if(op==='POP'&&wide(x))return['XTHL','SHLD '+saved(x),'POP H'];
    if(op==='INC'||op==='DEC'){
      if(wide(x))return['PUSH H','LHLD '+saved(x),op==='INC'?'INX H':'DCX H','SHLD '+saved(x),'POP H'];
      const q=index(x);
      return q?at(q,[op==='INC'?'INR M':'DCR M']):null;
    }
    if(op==='ADD'&&wide(x)){
      const r=y===x?'H':y==='BC'?'B':y==='DE'?'D':'';
      return r?['PUSH H','LHLD '+saved(x),'DAD '+r,'SHLD '+saved(x),'POP H']:null;
    }
    if((op==='ADC'||op==='SBC')&&x==='HL'){
      const q=has(PAIR,y)&&PAIR[y],w=op==='ADC'?'ADC ':'SBB ';
      return q?['STA '+use('KEEPA'),'MOV A,L',w+q[1],'MOV L,A','MOV A,H',w+q[0],'MOV H,A',
        ...(live(i,'z')?['CALL '+flag16()]:[]),'LDA '+use('KEEPA')]:null;
    }
    if(has(ALU,op)){
      const q=index(ops[ops.length-1]||'');
      return q?at(q,[ALU[op]+' M']):null;
    }
    if(op==='JP'&&/^\(I[XY]\)$/.test(x))return['LHLD '+saved(x.slice(1,3)),'PCHL'];
    if(op==='NEG')return live(i,'c')?['PUSH B','MOV B,A','XRA A','SUB B','POP B']:['CMA','INR A'];
    if(/^LD[ID]R?$/.test(op)){
      const v=op[2]==='I'?['INX H','INX D']:['DCX H','DCX D'];
      if(op.length===3)return['PUSH PSW','MOV A,M','STAX D','POP PSW',...v,'DCX B'];
      const l=fresh('COPY');
      return['PUSH PSW',[l,'MOV A,M'],'STAX D',...v,'DCX B','MOV A,B','ORA C','JNZ '+l,'POP PSW'];
    }
    if(/^CP[ID]R?$/.test(op)){
      const v=op[2]==='I'?'INX H':'DCX H',need=live(i,'zc'),again=op.length===4;
      if(!again&&!need)return[v,'DCX B'];
      const l2=fresh('FOUND');
      if(!again)return['PUSH PSW','CMP M',v,'DCX B','MVI A,0','JZ '+l2,'INR A',[l2,'STA '+use('KEEPV')],'POP PSW','CALL '+flagZ()];
      const l1=fresh('SEEK'),k=use('KEEPA');
      if(!need)return['STA '+k,[l1,'LDA '+k],'CMP M',v,'DCX B','JZ '+l2,'MOV A,B','ORA C','JNZ '+l1,[l2,'LDA '+k]];
      return['PUSH PSW','STA '+k,[l1,'LDA '+k],'CMP M',v,'DCX B','MVI A,0','JZ '+l2,'MOV A,B','ORA C','JNZ '+l1,
        'INR A',[l2,'STA '+use('KEEPV')],'POP PSW','CALL '+flagZ()];
    }
    return null;
  };

  /* ---------- Things that translate, but may not mean the same ---------- */
  const before=(L,test)=>{
    for(let k=place.get(L.i)-1;k>=0;k--){const o=P.get(code[k].i).op;if(test.test(o))return o}
    return'';
  };
  const doubts=L=>{
    const{op,ops}=P.get(L.i),r=[];
    if(to85){
      if(/^(JP|CALL|RET)$/.test(op)&&/^P[OE]$/.test(ops[0]||'')){
        const o=before(L,/^(ADD|ADC|SUB|SBC|AND|OR|XOR|CP|INC|DEC|NEG|DAA|BIT|R[LR]C?|S[LR][AL]|LD[ID]R?|CP[ID]R?|IN)$/);
        if(!/^(AND|OR|XOR|DAA|R[LR]C?|S[LR][AL]|IN)$/.test(o))r.push('Here the Z80 flag does not mean parity. On the 8085 it always does.');
      }
      if(op==='DAA'&&/^(SUB|SBC|DEC|NEG|CP)$/.test(before(L,/^(ADD|ADC|SUB|SBC|INC|DEC|NEG|CP|AND|OR|XOR)$/)))
        r.push('On the 8085, DAA is correct only after an addition.');
      if(op==='JP'&&/^\(I[XY]\)$/.test(ops[0]||''))r.push('This now changes HL.');
    }else if(/^[JCR]P[OE]$/.test(op)){
      const o=before(L,/^(ADD|ADC|SUB|SBB|ANA|ORA|XRA|CMP|ADI|ACI|SUI|SBI|ANI|ORI|XRI|CPI|INR|DCR|DAA)$/);
      if(!/^(ANA|ORA|XRA|ANI|ORI|XRI|DAA)$/.test(o))r.push('After arithmetic, this Z80 flag means overflow, not parity.');
    }
    const v=L.vals&&L.vals.nn||'';
    if(to85&&/[+-]/.test(v)&&(/\$(?![0-9A-F])/i.test(v)||(v.match(/[A-Za-z_?@.][\w?@.]*/g)||[]).some(n=>where.has(n.toUpperCase())&&where.get(n.toUpperCase()).ins))&&!goes.has(L.i))
      r.push('The code has a different length now, so check this address.');
    return r;
  };

  /* ---------- Write the new program ---------- */
  let ended=false;
  for(const L of lines){
    const raw=a.raw[L.i];
    if(!L.ins||L.err){
      if(!ended&&/^\s*\.?END\b/i.test(L.text||'')){ended=true;out.push(...helpers())}
      const[body,note]=cutComment(raw);
      out.push(renamed.size&&body.trim()?ren(body)+(note?'; '+note:''):raw);
      if(/^\s*\.?ORG\b/i.test(L.text||'')){
        let v=-1;
        try{v=evalExpr(partsOf(L).ops[0],a.sym,0)}catch(e){}
        if(!to85&&[0x24,0x2C,0x34,0x3C].includes(v))check.push({n:out.length,src:L.text,why:'The Z80 does not use this address for interrupts.'});
        if(to85&&v===0x66)check.push({n:out.length,src:L.text,why:'This is the Z80 NMI address. The 8085 uses TRAP at 0024H.'});
      }
      continue;
    }
    const I=L.ins,p=P.get(L.i),src=L.text.trim().replace(/\s+/g,' '),lab=labelOf(L),m=I.tab==='m';
    const JR={0x18:0xC3,0x20:0xC2,0x28:0xCA,0x30:0xD2,0x38:0xDA};
    const o=m&&to85&&has(JR,I.op)?JR[I.op]:m&&!DIFF.has(I.op)?I.op:-1,first=out.length+1;
    if(o>=0&&T[o]){
      const v={};
      for(const k in L.vals||{})v[k]=ren(L.vals[k]);
      if(goes.has(L.i)){delete v.n;delete v.e;v.nn=goes.get(L.i)}
      out.push(put(lab,L.rst?T[o].asm:fill(T[o],v),L.comment));
      done++;
    }else{
      let seq=null;
      try{seq=to85?expand(L):null}catch(e){}
      if(seq){
        seq.forEach((s,k)=>{
          const own=Array.isArray(s);
          out.push(put(own?s[0]:k?'':lab,own?s[1]:s,k?'':src+(L.comment?'. '+L.comment:'')));
        });
        done++;
      }else{
        const why=whyNot(p.op,p.ops);
        out.push(put(lab,src,'NEEDS ATTENTION. '+why));
        stop.push({n:first,src,why});
        continue;
      }
    }
    doubts(L).forEach(why=>check.push({n:first,src,why}));
  }
  if(!ended)out.push(...helpers());

  /* Longer code can run into data that has a fixed address */
  const text=out.join('\n'),b=assemble(text,to),seen=new Set();
  for(const L of b.lines){
    if(L.addr===null||L.addr===undefined)continue;
    if(L.bytes.some((q,k)=>seen.has((L.addr+k)&65535))){
      check.push({n:L.i+1,src:(L.text||'').trim(),why:'The program is longer now and runs into this address. Move this ORG.'});
      break;
    }
    L.bytes.forEach((q,k)=>seen.add((L.addr+k)&65535));
  }
  const clash=code.find(L=>{
    const v=L.vals&&L.vals.nn||'',n=L.target&65535;
    return/^(\$?\d|\$[A-F])/i.test(v)&&n>=256&&!a.used.has(n)&&b.used.has(n);
  });
  if(clash)check.push({n:0,src:clash.text.trim(),why:`The program is longer now and covers ${hex(clash.target&65535,4)}. Use a higher address.`});
  return{text,done,total:code.length,stop,check,to};
};

/* ---------- Compare: translate, then say what needs attention ---------- */
let asked='';
const chipName=id=>id==='z80'?'Z80':'8085';
const pickLine=(t,n)=>{
  const all=t.value.split('\n'),from=all.slice(0,n-1).reduce((s,l)=>s+l.length+1,0);
  t.focus();
  t.setSelectionRange(from,from+(all[n-1]||'').length);
  t.scrollTop=Math.max(0,(n-5)*(parseFloat(getComputedStyle(t).lineHeight)||18));
};
const tell=r=>{
  if(!r.stop.length&&!r.check.length){
    status(`All ${r.total} instructions were translated to the ${chipName(r.to)}. Delay loops may take a different time.`);
    return;
  }
  const row=q=>`<li style="margin:0 0 10px">${q.n?`<button type="button" data-act="trgo:${r.to}:${q.n}">Line ${q.n}</button> `:''}<code>${esc(q.src)}</code><br>${esc(q.why)}</li>`;
  const list=(q,name,text)=>q.length?`<h3>${name}</h3><p>${text}</p><ul style="list-style:none;padding:0;margin:0">${q.slice(0,40).map(row).join('')}</ul>${q.length>40?`<p>And ${q.length-40} more.</p>`:''}`:'';
  dialog(`<h2>${r.stop.length?'The translation needs your help':'Translated. Please check a few lines.'}</h2>
    <p>${r.done} of ${r.total} instructions were translated to the ${chipName(r.to)}.</p>
    ${list(r.stop,'Not translated','The program cannot run until you change these lines.')}
    ${list(r.check,'Check these','These lines may not work in the same way.')}`);
};
translate=function(src,from){
  const r=convert(src,from),t=$('#c-'+from);
  if(asked===from&&t&&t.value===src){asked='';setTimeout(()=>tell(r))}
  return r.text;
};
ACT.trgo=(id,n)=>{
  $('#dlg').close();
  const t=$('#c-'+id);
  if(t)pickLine(t,+n);
};
const ctrT=ACT.ctr;
ACT.ctr=id=>{
  const t=$('#c-'+id),a=assemble(t.value,id);
  if(a.errs.length){
    const e=a.errs[0];
    dialog(`<h2>Correct the ${chipName(id)} program first</h2><p>Line ${e.i+1}: ${esc(e.m)}</p>
      <p>A program with mistakes cannot be translated.</p>
      <p><button type="button" data-act="trgo:${id}:${e.i+1}">Show line ${e.i+1}</button></p>`);
    return;
  }
  asked=id;
  return ctrT(id);
};

/* ---------- Self-test: run the same program on both processors ---------- */
const PROOF=`ORG 2000H;XOR A;LD SP,4000H;LD IY,3000H;LD HL,1234H;LD DE,1234H;OR A;SBC HL,DE;CALL SAVE
LD HL,1;INC E;OR A;SBC HL,DE;CALL SAVE;LD A,H;CALL SAVE;LD HL,0FFFFH;LD BC,0;SCF;ADC HL,BC;CALL SAVE
LD A,5;NEG;CALL SAVE;XOR A;NEG;CALL SAVE;LD B,81H;RLC B;CALL SAVE;LD A,B;CALL SAVE;RRC B;CALL SAVE
SCF;LD C,40H;RL C;CALL SAVE;LD A,C;CALL SAVE;LD D,1;RR D;CALL SAVE;LD A,D;CALL SAVE;LD E,80H;SLA E;CALL SAVE
LD H,85H;SRA H;CALL SAVE;LD A,H;CALL SAVE;LD L,1;SRL L;CALL SAVE;LD HL,3200H;LD (HL),0AAH;SRL (HL);CALL SAVE
BIT 0,(HL);CALL SAVE;BIT 1,(HL);CALL SAVE;SET 1,(HL);RES 0,(HL);LD A,(HL);CALL SAVE;LD A,0FFH;RES 0,A;CALL SAVE;SET 0,A;CALL SAVE
LD HL,SRC;LD DE,3210H;LD BC,5;LDIR;LD A,(3214H);CALL SAVE;LD A,C;CALL SAVE
LD HL,SRC+4;LD DE,3224H;LD BC,5;LDDR;LD A,(3220H);CALL SAVE
LD HL,SRC;LD BC,5;LD A,30;CPIR;CALL SAVE;LD A,C;CALL SAVE;LD HL,SRC;LD BC,5;LD A,99;SCF;CPIR;CALL SAVE;LD A,C;CALL SAVE
LD DE,0BEEFH;LD (3230H),DE;LD BC,(3230H);LD (3232H),BC;LD DE,(3232H);LD A,D;CALL SAVE;LD A,E;CALL SAVE
EXX;LD BC,3344H;EXX;LD BC,1122H;LD A,B;CALL SAVE;EXX;LD A,B;CALL SAVE;EXX;LD A,77H;SCF;EX AF,AF';XOR A;EX AF,AF';CALL SAVE
LD IX,3240H;LD (IX+2),5AH;INC (IX+2);LD A,1;ADD A,(IX+2);CALL SAVE;LD L,(IX+2);LD H,(IX+2);LD (IX-1),H;LD A,(323FH);CALL SAVE;LD A,L;CALL SAVE
SET 7,(IX+2);BIT 7,(IX+2);LD A,(IX+2);CALL SAVE;LD DE,5;ADD IX,DE;INC IX;PUSH IX;POP HL;LD A,L;CALL SAVE
LD HL,9977H;PUSH HL;EX (SP),IX;POP HL;LD A,L;CALL SAVE;PUSH IX;POP HL;LD A,H;CALL SAVE
LD HL,4000H;LD (3250H),HL;LD SP,(3250H);LD (3252H),SP;LD A,(3253H);CALL SAVE
LD B,3;LD A,0FFH;AGAIN: INC A;DJNZ AGAIN;CALL SAVE;XOR A;INC A;JR $+4;LD A,0FFH;CALL SAVE;HALT
SAVE: PUSH AF;LD (IY+0),A;INC IY;POP AF;PUSH AF;LD A,0;JR NC,SAVE1;LD A,1;SAVE1: LD (IY+0),A;INC IY;POP AF;PUSH AF
LD A,0;JR NZ,SAVE2;LD A,1;SAVE2: LD (IY+0),A;INC IY;POP AF;RET;SRC: DB 10,20,30,40,50`.split(/[;\n]/).map(l=>/^\w+:/.test(l)?l:' '+l).join('\n');
const selfTestX=selfTest;
selfTest=function(){
  const r=selfTestX();
  const a=assemble(PROOF,'z80'),q=convert(PROOF,'z80'),b=assemble(q.text,'i8085');
  const x=runProgram(a,undefined,60000),y=runProgram(b,undefined,60000);
  let same=!a.errs.length&&!b.errs.length&&!q.stop.length&&x.s.halted&&y.s.halted&&x.mem[0x3000+3*20]!==undefined;
  for(let k=0x3000;same&&k<0x3300;k++)same=x.mem[k]===y.mem[k];
  r.push(['Translator: Z80 instructions the 8085 does not have give the same answers',same]);
  const s=convert(' IM 1\n IN B,(C)\n SUB B\n DAA\n HALT','z80');
  r.push(['Translator: a line it cannot translate stays an error and is never hidden',
    s.stop.length===2&&s.check.length===1&&!/\bNOP\b/.test(s.text)&&assemble(s.text,'i8085').errs.length===2]);
  const u=convert(' LXI SP,4000H\n MVI B,5\n XRA A\nBIT: ADD B\n DCR B\n JNZ BIT\n STA 3000H\n HLT','i8085'),v=assemble(u.text,'z80');
  r.push(['Translator: 8085 programs still work on the Z80',!v.errs.length&&!u.stop.length
    &&runProgram(v,undefined,5000).mem[0x3000]===15&&convert(' RIM\n HLT','i8085').stop.length===1]);
  return r;
};
}
/* END OF TRANSLATE.JS */
