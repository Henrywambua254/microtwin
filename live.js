/* MicroTwin: live.js
   Data movement, live signals, Lab hints, switch numbers and the missing HALT helper.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const NL=String.fromCharCode(10);
const hx=v=>h2(v&255)+'H',onPhone=()=>document.body.classList.contains('ph');
const short=(t,n)=>t.length>n?t.slice(0,n-1)+'\u2026':t;
let testing=false;

/* ---------- Lab devices: what is on a port ---------- */
const NAMES={leds:'LEDs',switches:'Switches',seg:'7-segment display',keypad:'Keypad',lcd:'LCD',term:'Output terminal',
  input:'Input terminal',once:'One-shot input',traffic:'Traffic lights',stepper:'Stepper motor',console:'Console',
  dac:'DAC',adc:'ADC',mux:'4-digit display',timer:'8253 timer'};
const nameOf=d=>NAMES[d.t]||'Device';
const SPAN={dac:1,adc:2,mux:2,timer:4,lcd:2};
const keyPort=d=>Number.isInteger(d.q)?d.q:0;
const portsOf=d=>d.t==='console'?[d.p,keyPort(d)]:Array.from({length:SPAN[d.t]||1},(x,i)=>d.p+i&255);
const owners=p=>app.devs.filter(d=>portsOf(d).includes(p));
const gives=(d,p)=>['switches','input','once','keypad','adc','timer'].includes(d.t)||(d.t==='console'&&keyPort(d)===p);
const shows=(d,p)=>['leds','seg','lcd','term','traffic','stepper','dac','mux','adc','timer'].includes(d.t)||(d.t==='console'&&d.p===p);
const chipPort=p=>{const k=p-app.cfg.ppiBase&255;return app.cfg.ppi&&k<4?k:-1};
const isOut=(cw,k)=>k===0?!(cw&16):k===1?!(cw&2):!(cw&9);

/* ---------- The cycles of one instruction ---------- */
const READS=['M1','MR','IOR'],WRITES=['MW','IOW'];
const SIG={z:{M1:'M1, MREQ, RD',MR:'MREQ, RD',MW:'MREQ, WR',IOR:'IORQ, RD',IOW:'IORQ, WR',INTA:'M1, IORQ',INT:'None'},
  i:{M1:'ALE, RD, IO/M = 0',MR:'ALE, RD, IO/M = 0',MW:'ALE, WR, IO/M = 0',IOR:'ALE, RD, IO/M = 1',IOW:'ALE, WR, IO/M = 1',
    INTA:'ALE, INTA',INT:'None'}};
const view=(R,c)=>{
  const C=cycles(R,c.z),last=C.length-1,text=R.text||'',A9=c.s.A;
  /* A changes when its byte arrives, or at the end if the CPU worked it out */
  let when=last;
  if(!R.alu)for(let i=last;i>=0;i--)if((C[i].k==='MR'||C[i].k==='IOR')&&C[i].d===A9){when=i;break}
  let pc=R.pc,A=R.before.A,ir=-1,dec='--',t=0;
  return C.map((q,i)=>{
    const s={k:q.k,a:q.a,d:q.d,t:q.t,code:!!q.code,t0:t+1,pc0:pc,A0:A,ir0:ir,dec0:dec};
    t+=q.t;
    s.t1=t;
    if(q.code)pc=q.a+1&65535;
    if(q.k==='M1')ir=q.d;
    if(q.k==='INTA')dec='Interrupt';
    if(q.code){
      const rest=C.slice(i+1);
      dec=rest.some(x=>x.k==='M1')?'Prefix '+hx(q.d):rest.some(x=>x.code)?text.split(/\s/)[0]+' \u2026':text;
    }
    if(i===when)A=A9;
    if(i===last)pc=c.s.PC;
    s.pc1=pc;s.A1=A;s.ir1=ir;s.dec1=dec;
    return s;
  });
};

/* ---------- Drawing helpers ---------- */
const css=document.createElement('style');
css.textContent=`
#path{--mva:#3b82c4;--mvd:#4b9152}
#path .mvh{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px}
#path .mvt{margin-left:auto;color:var(--dim)}
#path .mvp{display:flex;gap:4px;overflow-x:auto;margin-bottom:4px;flex:none}
#path .mvp button{white-space:nowrap}
#path .mvp button[aria-pressed=true]{background:#3f7d46;color:#fff}
#path svg.mv{display:block;width:100%;flex:1 1 auto;min-height:170px}
#path svg.mv.off{opacity:.5}
#path .mvc{margin:4px 0 0;flex:none}
#path svg.mv .mm{font-family:Consolas,monospace;font-size:14px}
#path svg.mv .ml{font-size:11.5px}
body.ph #path svg.mv{flex:none;height:auto;max-width:380px;margin:0 auto}
#hint{position:fixed;left:12px;bottom:44px;z-index:40;max-width:440px;padding:10px 12px;box-sizing:border-box;
  background:var(--field);color:var(--ink);border:1px solid var(--dim);border-left:5px solid #c9921a}
#hint[hidden]{display:none}
#hint p{margin:0 0 8px}
#hint .row{display:flex;flex-wrap:wrap;gap:8px}
body.ph #hint{left:10px;right:10px;max-width:none;bottom:calc(136px + env(safe-area-inset-bottom))}
body.ph.nor #hint{bottom:calc(74px + env(safe-area-inset-bottom))}
body.ph #hint button{min-height:44px}
`;
document.head.appendChild(css);

const T=(x,y,s,c,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}"${c?` class="${c}"`:''}>${esc(String(s))}</text>`;
const box=(x,y,w,l,v,on)=>`<rect class="n${on?' on':''}" x="${x}" y="${y}" width="${w}" height="50" rx="3"/>`
  +T(x+w/2,y+17,l,'ml')+T(x+w/2,y+38,v,/^[0-9A-F]{2,4}$|^--$/.test(v)?'mm':'');
const tri=(x,y,dir,c)=>`<path fill="${c}" d="${dir==='r'?`M${x-11} ${y-7}L${x-1} ${y}L${x-11} ${y+7}Z`
  :dir==='l'?`M${x+11} ${y-7}L${x+1} ${y}L${x+11} ${y+7}Z`:`M${x-7} ${y-11}L${x} ${y-1}L${x+7} ${y-11}Z`}"/>`;
const num=(x,y,n,on)=>`<circle cx="${x}" cy="${y}" r="9" fill="${on?'#3f7d46':'var(--field)'}" stroke="#3f7d46"/>`
  +`<text x="${x}" y="${y+4}" text-anchor="middle"${on?' style="fill:#fff"':''}>${n}</text>`;
const token=(id,w,c,f,t)=>`<g id="${id}" style="display:none"><rect x="${-w/2}" y="-11" width="${w}" height="22" rx="4" fill="${f}" stroke="${c}" stroke-width="1.5"/>`
  +`<text class="mm" y="5" text-anchor="middle" style="fill:#16301a">${t}</text></g>`;
const lamp=(x,y,on,c)=>`<circle cx="${x}" cy="${y}" r="7" fill="${on?c:'var(--bg,#c5ccb9)'}" stroke="var(--dim)"/>`;

/* A small picture where one is clear, otherwise nothing */
const SEG=['M4 2H18','M20 4V15','M20 19V30','M4 32H18','M2 19V30','M2 4V15','M4 17H18'];
const digit=(x,y,v)=>`<g transform="translate(${x} ${y})">${SEG.map((p,i)=>`<path d="${p}" fill="none" stroke-linecap="round" stroke-width="3.5" stroke="${v>>i&1?'#d8412f':'var(--dim)'}" opacity="${v>>i&1?1:.25}"/>`).join('')}`
  +`<circle cx="26" cy="32" r="2.5" fill="${v>>7&1?'#d8412f':'var(--dim)'}" opacity="${v>>7&1?1:.25}"/></g>`;
const picture=(d,p,v,x,y)=>{
  const off=p-d.p&255,bits=[7,6,5,4,3,2,1,0];
  if(d.t==='leds')return bits.map((b,k)=>lamp(x+8+k*21,y+12,v>>b&1,'#d8412f')).join('');
  if(d.t==='switches')return bits.map((b,k)=>`<rect class="n${v>>b&1?' on':''}" x="${x+k*21}" y="${y+2}" width="18" height="20" rx="2"/>`+T(x+9+k*21,y+16,v>>b&1)).join('');
  if(d.t==='traffic')return lamp(x+10,y+12,v&1,'#d8412f')+lamp(x+34,y+12,v&2,'#e0a100')+lamp(x+58,y+12,v&4,'#3fa34d');
  if(d.t==='seg')return digit(x+4,y-6,v);
  if(d.t==='mux')return off?[3,2,1,0].map((b,k)=>`<rect class="n${v>>b&1?' on':''}" x="${x+k*26}" y="${y}" width="22" height="24" rx="2"/>`).join(''):digit(x+4,y-6,v);
  if(d.t==='stepper')return[3,2,1,0].map((b,k)=>lamp(x+10+k*26,y+12,v>>b&1,'#d8412f')).join('');
  return'';
};
const note=(d,p,v,read)=>{
  const off=p-d.p&255,ch=v>31&&v<127?`, "${String.fromCharCode(v)}"`:'';
  if(read&&!gives(d,p))return`${nameOf(d)} give no value`;
  if(!read&&!shows(d,p))return`${nameOf(d)} cannot show it`;
  if(d.t==='traffic')return'Red, amber, green';
  if(d.t==='stepper')return'Coils 3, 2, 1, 0';
  if(d.t==='mux')return off?`Digit choice ${hx(v)}`:`Segments ${hx(v)}`;
  if(d.t==='lcd')return off?`Command ${hx(v)}`:`Received ${hx(v)}${ch}`;
  if(d.t==='adc')return off?(read?(v&1?'Result is ready':'Not ready yet'):`Received ${hx(v)}`):read?`Result ${hx(v)}`:'Conversion started';
  if(d.t==='dac')return`${(v*5/256).toFixed(2)} V`;
  if(d.t==='timer')return off===3?`Control word ${hx(v)}`:`Counter ${off}: ${hx(v)}`;
  return`${read?'Gives':'Received'} ${hx(v)}${ch}`;
};
const chipText=(k,v,read)=>{
  if(k<3)return'8255 Port '+'ABC'[k];
  if(read)return'8255 control port';
  if(!(v&128))return`8255: C bit ${v>>1&7} = ${v&1}`;
  const w=on=>on?'in':'out',u=v&8,l=v&1;
  return`8255: A ${w(v&16)}, B ${w(v&2)}, C ${!u===!l?w(u):'mixed'}`;
};
/* The words and picture for the device box */
const device=(p,v,read,x,y)=>{
  const k=chipPort(p),L=owners(p),port='port '+hx(p);
  if(k===3)return{title:`8255, ${port}`,pic:'',note:chipText(3,v,read).replace('8255: ','')};
  const via=k<0?'':chipText(k)+', ';
  if(!L.length)return{title:via?`${via}${port}`:port[0].toUpperCase()+port.slice(1),pic:'',note:'Nothing connected'};
  const d=L.find(q=>read?gives(q,p):shows(q,p))||L[0],ok=read?gives(d,p):shows(d,p);
  return{title:`${via}${L.map(nameOf).join(' + ')}`,sub:port,pic:ok?picture(d,p,v,x,y):'',note:note(d,p,v,read)};
};

/* ---------- The picture for a computer ---------- */
const memNow=(R,S,i,done,a)=>{
  if(R)for(let j=i;j<S.length;j++){
    if(S[j].k!=='MW'||S[j].a!==a||(j===i&&done))continue;
    const w=R.w.find(q=>q[0]===a);
    if(w)return w[1];
  }
  return cpu.mem[a];
};
const desk=(R,S,i,f)=>{
  const s=S?S[i]:null,io=!!s&&(s.k==='IOR'||s.k==='IOW'),W=!!s&&WRITES.includes(s.k),bus=!!s&&s.a!==null&&s.k!=='INT'&&s.k!=='INTA';
  const split=!!S&&S.some(q=>q.k==='IOR'||q.k==='IOW'),e=f.end;
  const pc=s?(e?s.pc1:s.pc0):cpu.s.PC,A=s?(e?s.A1:s.A0):cpu.s.A,ir=s?(e?s.ir1:s.ir0):-1,dec=s?(e?s.dec1:s.dec0):'--';
  const alu=R&&e&&i===S.length-1&&window.microtwinAlu?window.microtwinAlu(R):'',newA=!!s&&e&&s.A1!==s.A0,Y=split?[42,78,114]:[58,106,154];
  let o=`<rect class="n" x="10" y="4" width="270" height="228" rx="4"/>`+T(24,26,cpu.z?'Z80 CPU':'8085 CPU','','start')
    +box(24,42,74,'PC',h4(pc),s?!!s.code&&!e:true)+box(108,42,74,'A',h2(A),newA||(W&&io&&f.d&&!e))
    +box(192,42,74,'ALU result',alu||'Not used',!!alu)
    +box(24,142,74,'IR',ir<0?'--':h2(ir),!!s&&s.k==='M1'&&e)+box(128,142,138,'Decoder',short(dec,20),!!s&&s.code&&e)
    +`<path d="M98 167H118" fill="none" stroke="${s&&s.k==='M1'&&e?'var(--mvd)':'var(--dim)'}" stroke-width="2"/>`+tri(128,167,'r',s&&s.k==='M1'&&e?'var(--mvd)':'var(--dim)');
  /* Memory */
  const rows=split?4:8,mh=split?126:228,look=s?(bus&&!io?s.a:s.pc0):cpu.s.PC,from=look&~(rows-1),y0=split?34:38,rh=split?22:23;
  o+=`<rect class="n" x="460" y="4" width="210" height="${mh}" rx="4"/>`+T(474,26,'Memory','','start');
  for(let r=0;r<rows;r++){
    const a=from+r&65535,hit=s?bus&&!io&&f.a&&a===s.a:a===cpu.s.PC,y=y0+r*rh;
    o+=`<rect class="n${hit?' on':''}" x="474" y="${y}" width="182" height="${rh}"/>`+T(488,y+16,h4(a),'mm','start')+T(642,y+16,h2(memNow(R,S,i,e,a)),'mm','end');
  }
  /* Device */
  if(split){
    o+=`<rect class="n${io&&f.a?' on':''}" x="460" y="138" width="210" height="94" rx="4"/>`;
    if(io){
      const old=R.pw.find(q=>q[0]===s.a),v=W&&!e?(old?old[1]:0):s.d,g=device(s.a,v,!W,474,176);
      o+=T(474,155,short(g.title,30),'','start')+(g.sub?T(474,170,g.sub,'ml','start'):'')+g.pic+T(474,223,W&&!e?'Waiting for the byte':short(g.note,32),'ml','start');
    }else o+=T(474,190,'Not used in this cycle','ml','start');
  }
  /* Buses */
  const grey='var(--dim)',ca=f.a&&bus?'var(--mva)':grey,cd=f.d&&bus?'var(--mvd)':grey,cs=f.s?'var(--ink)':grey;
  const pa=io?`M280 ${Y[0]}H434V160H460`:`M280 ${Y[0]}H460`,ps=io?`M280 ${Y[2]}H410V212H460`:`M280 ${Y[2]}H460`;
  const pd=W?(io?`M280 ${Y[1]}H422V186H460`:`M280 ${Y[1]}H460`):(io?`M460 186H422V${Y[1]}H280`:`M460 ${Y[1]}H280`);
  o+=`<path id="mvpa" d="${pa}" fill="none" stroke="${ca}" stroke-width="4"/>`+tri(460,io?160:Y[0],'r',ca)
    +`<path d="${ps}" fill="none" stroke="${cs}" stroke-width="2" stroke-dasharray="6 4"/>`+tri(460,io?212:Y[2],'r',cs)
    +`<path id="mvpd" d="${pd}" fill="none" stroke="${cd}" stroke-width="4"/>`+(W?tri(460,io?186:Y[1],'r',cd):tri(280,Y[1],'l',cd));
  const at=io?h2(s.a):bus?h4(s.a):'';
  o+=T(350,Y[0]-9,'Address bus'+(bus&&f.a?': '+at:''),'ml')+T(350,Y[1]-9,'Data bus'+(bus&&f.d?': '+h2(s.d):''),'ml')
    +T(350,Y[2]-9,s?SIG[cpu.z?'z':'i'][s.k]||'':'Signals','ml');
  if(bus){
    const n=W?[1,2,3]:[1,3,2],words=W?['Address goes out','Byte goes out','Write signal stores it']:['Address goes out','Read signal turns on','Byte comes back'];
    const on=W?[f.a,f.d,f.s]:[f.a,f.s,f.d];
    o+=num(293,Y[0],n[0],f.a)+num(293,Y[1],n[1],f.d)+num(293,Y[2],n[2],f.s);
    words.forEach((w,q)=>{o+=num(24+q*216,258,q+1,on[q])+T(40+q*216,262,w,'','start')});
    o+=token('mvta',io?34:50,'#2b6ca3','#d5e9fa',at)+token('mvtd',34,'#3f7d46','#d9ecd6',h2(s.d));
  }
  return{vb:'0 0 680 276',o};
};

/* ---------- The stacked picture for a phone ---------- */
const stack=(R,S,i,f)=>{
  const s=S?S[i]:null,e=f.end,card=(y,h,a,b,v,on)=>`<rect class="n${on?' on':''}" x="4" y="${y}" width="312" height="${h}" rx="4"/>`
    +T(16,y+21,short(a,34),'','start')+T(16,y+41,short(b,36),'ml','start')+(v?T(304,y+31,v,'mm','end'):'');
  if(!s||s.a===null||s.k==='INT'||s.k==='INTA'){
    const a=cpu.s.PC;
    if(s)return{vb:'0 0 320 60',o:card(3,54,'CPU',s.k==='INTA'?'Accepts the interrupt':'Works inside, buses not used','',true)};
    return{vb:'0 0 320 160',o:card(3,54,'CPU: PC','Where to look next',h4(a),true)
      +`<path d="M160 57V95" stroke="var(--dim)" stroke-width="4"/>`+tri(160,104,'d','var(--dim)')+T(176,82,'Address bus','ml','start')
      +card(104,54,'Memory','Address '+h4(a)+' holds',h2(cpu.mem[a]),false)};
  }
  const io=s.k==='IOR'||s.k==='IOW',W=WRITES.includes(s.k),at=io?h2(s.a):h4(s.a),ca=f.a?'var(--mva)':'var(--dim)',cd=f.d?'var(--mvd)':'var(--dim)';
  const old=io&&W?R.pw.find(q=>q[0]===s.a):null,v=W&&!e?(old?old[1]:0):s.d,g=io?device(s.a,v,!W,16,152):null,h=g&&g.pic?92:54;
  const mid=io?card(104,h,g.title,W&&!e?'Waiting for the byte':g.note,g.pic?'':h2(W&&!e?v:s.d),f.a&&!e)+(g.pic||'')
    :card(104,54,'Memory',`Address ${at} holds`,h2(memNow(R,S,i,e,s.a)),f.a);
  let o=card(3,54,s.code?'CPU: PC':'CPU',s.code?'Where to look':W?'Sends a byte out':'Asks for a byte',W?h2(s.d):at,!e||W),y=104+h;
  const x=W?60:160;
  o+=`<path id="mvpa" d="M${x} 57V95" stroke="${ca}" stroke-width="4"/>`+tri(x,104,'d',ca)+num(x+18,78,1,f.a)+T(x+32,82,(io?'Port ':'Address ')+at,'ml','start');
  if(W)o+=`<path id="mvpd" d="M200 57V95" stroke="${cd}" stroke-width="4"/>`+tri(200,104,'d',cd)+num(218,78,2,f.d)+T(232,82,'Byte '+h2(s.d),'ml','start');
  o+=mid;
  if(!W){
    const to=s.k==='M1'?['CPU: IR','Means '+(e?s.dec1:'\u2026')]:s.A1!==s.A0?['CPU: A','A receives the byte']:['CPU','Keeps the byte'];
    o+=`<path id="mvpd" d="M160 ${y}V${y+38}" stroke="${cd}" stroke-width="4"/>`+tri(160,y+47,'d',cd)+num(178,y+21,3,f.d)+T(192,y+25,'Data bus','ml','start')
      +card(y+47,54,to[0],to[1],e?h2(s.d):'--',e);
    y+=101;
  }
  o+=num(16,y+20,W?3:2,f.s)+T(32,y+24,(W?'Write: ':'Read: ')+SIG[cpu.z?'z':'i'][s.k],'ml','start');
  const dot=(id,c)=>`<circle id="${id}" r="7" fill="${c}" stroke="var(--field)" stroke-width="2" style="display:none"/>`;
  return{vb:`0 0 320 ${y+36}`,o:o+dot('mvta','#3b82c4')+dot('mvtd','#4b9152')};
};

/* ---------- Words ---------- */
const PILL={M1:'Fetch opcode',MR:'Read memory',MW:'Write memory',IOR:'Read port',IOW:'Write port',INTA:'Accept interrupt',INT:'Work inside'};
const caption=(R,S,i)=>{
  const s=S[i],last=i===S.length-1;
  let t=s.k==='M1'?`The CPU asks for address ${h4(s.a)}. Memory sends back ${h2(s.d)}, which goes into IR.`
    :s.k==='MR'?(s.code?`The CPU reads the next byte of the instruction, ${h2(s.d)}, from ${h4(s.a)}.`:`The CPU reads ${h2(s.d)} from address ${h4(s.a)}.`)
    :s.k==='MW'?`The CPU writes ${h2(s.d)} to address ${h4(s.a)}.`
    :s.k==='IOR'?`The CPU reads ${h2(s.d)} from port ${hx(s.a)}.`
    :s.k==='IOW'?`The CPU sends ${h2(s.d)} to port ${hx(s.a)}.`
    :s.k==='INTA'?'The CPU accepts the interrupt.':'The CPU is working inside. The buses are not used.';
  if(s.A1!==s.A0)t+=` A becomes ${h2(s.A1)}.`;
  if(last&&cpu.s.halted)t+=' The CPU has stopped.';
  else if(last&&!R.irq&&cpu.s.PC!==(R.pc+R.bytes.length&65535))t+=` The next instruction is at ${h4(cpu.s.PC)}.`;
  if(last&&R.alu&&cpu.z)t+=' A real Z80 finishes some of this work during the next fetch.';
  return t;
};
const idle=()=>{
  const a=app.asm,E=(a&&a.errs)||[],code=a&&a.lines.some(L=>L.bytes.length);
  if(E.length)return{off:true,t:`Correct line ${E[0].i+1} first.`,b:`<button data-act="mvline">Go to line ${E[0].i+1}</button>`};
  if(!code)return{off:false,t:'Type a program or open an example.',b:''};
  if(app.stale)return{off:true,t:'Reading your changes.',b:''};
  const l=a.at.get(cpu.s.PC);
  if(l===undefined)return{off:false,t:`There is no instruction at ${h4(cpu.s.PC)}.`,b:''};
  return{off:false,t:`Next: ${a.lines[l].text}. The CPU will fetch ${h2(cpu.mem[cpu.s.PC])} from ${h4(cpu.s.PC)}. Press Step.`,b:''};
};
ACT.mvline=()=>{
  const e=app.asm&&app.asm.errs[0];
  if(!e)return;
  ACT.ws('code');
  const at=ta.value.split(NL).slice(0,e.i).join(NL).length+(e.i?1:0);
  ta.focus();
  ta.setSelectionRange(at,at);
};

/* ---------- Showing one moment ---------- */
const mv={raf:0,timer:0,sig:'',run:null},ids=new WeakMap();
let count=0;
const idOf=R=>{if(!ids.has(R))ids.set(R,++count);return ids.get(R)};
const clamp=q=>Math.max(0,Math.min(1,q)),ease=q=>q<.5?2*q*q:1-2*(1-q)*(1-q);
const slide=(id,path,q,show)=>{
  const g=$('#'+id),p=$('#'+path);
  if(!g||!p)return;
  g.style.display=show?'':'none';
  if(!show)return;
  const n=p.getTotalLength(),z=p.getPointAtLength(Math.min(n,8+Math.max(0,n-20)*q));
  g.setAttribute('transform',`translate(${z.x} ${z.y})`);
};
const show=(i,p)=>{
  const E=$('#path'),R=app.last;
  if(!E)return;
  if(!R||app.stale){
    const d=idle(),g=(onPhone()?stack:desk)(null,null,0,{}),sig='idle'+onPhone()+d.t+g.o;
    if(mv.sig===sig&&E.querySelector('svg.mv'))return;
    mv.sig=sig;
    E.innerHTML=`<svg class="mv${d.off?' off':''}" viewBox="${g.vb}" role="img" aria-label="CPU and memory before the next step">${g.o}</svg><p class="mvc">${esc(d.t)} ${d.b}</p>`;
    return;
  }
  const S=view(R,cpu),n=S.length;
  i=Math.max(0,Math.min(n-1,i));
  const s=S[i],W=WRITES.includes(s.k),f={a:p>0,d:W?p>=.36:p>=.5,s:W?p>=.72:p>=.36,end:p>=.86};
  const fast=app.run&&+$('#speed').value>=3,ph=onPhone();
  const sig=[idOf(R),i,f.a,f.d,f.s,f.end,ph,playing,fast,app.run,app.cfg.ppi,app.cfg.ppiBase,app.devs.map(d=>d.t+d.p+'.'+d.q).join()].join('|');
  if(mv.sig!==sig||!E.querySelector('svg.mv')){
    mv.sig=sig;
    const g=(ph?stack:desk)(R,S,i,f),old=E.querySelector('.mvp'),left=old?old.scrollLeft:0,t=caption(R,S,i);
    const none=(s.k==='IOR'||s.k==='IOW')&&chipPort(s.a)!==3&&!owners(s.a).length&&!app.run;
    const dis=app.run?' disabled':'';
    E.innerHTML=`<div class="mvh"><button data-act="cyc:-1"${i&&!app.run?'':' disabled'}>Previous</button>`
      +(playing?'<button data-act="mvstop">Pause</button>':`<button data-act="cycplay"${dis}>Play</button>`)
      +`<button data-act="cyc:1"${i<n-1&&!app.run?'':' disabled'}>Next</button><b>${esc(R.text||'')}</b>`
      +`<span class="mvt">T-states ${s.t0} to ${s.t1} of ${R.t}</span></div>`
      +`<div class="mvp">${S.map((q,j)=>`<button data-act="mvgo:${j}" aria-pressed="${j===i}"${dis}>${j+1} ${q.code&&q.k==='MR'?'Read next byte':PILL[q.k]||q.k}</button>`).join('')}</div>`
      +`<svg class="mv" viewBox="${g.vb}" role="img" aria-label="${esc(t)}">${g.o}</svg>`
      +`<p class="mvc">${esc(fast?'Too fast to show every byte. Choose Slow to watch. This is the latest instruction.':t)}${none?' <button data-act="labsetup">Set it up</button>':''}</p>`;
    const bar=E.querySelector('.mvp');
    if(bar)bar.scrollLeft=left;
    link(S,i);
  }
  slide('mvta','mvpa',ease(clamp(p/.36)),p>0&&p<.4);
  slide('mvtd','mvpd',ease(clamp((p-(W?.36:.5))/.36)),f.d&&p<(W?.72:.86));
};

/* Mark the same cycle in Signals */
const link=(S,i)=>{
  const g=$('#la svg');
  if(!g)return;
  g.querySelectorAll('.lk').forEach(e=>e.remove());
  if(app.run||!app.last||cpu.hist[cpu.hist.length-1]!==app.last)return;
  const all=S.reduce((q,c)=>q+c.t,0),from=LA.T.length-all+S[i].t0-1;
  if(from<0)return;
  const r=document.createElementNS('http://www.w3.org/2000/svg','rect');
  r.setAttribute('class','lk');
  r.setAttribute('x',62+from*LA.w);r.setAttribute('y',0);
  r.setAttribute('width',S[i].t*LA.w);r.setAttribute('height',g.getAttribute('height')||200);
  r.setAttribute('style','fill:var(--cur);opacity:.6');
  g.insertBefore(r,g.firstChild);
};

/* ---------- Playing ---------- */
const halt=()=>{cancelAnimationFrame(mv.raf);clearTimeout(mv.timer);mv.raf=0;mv.timer=0};
const roll=(from,to,ms,done)=>{
  halt();
  let i=from,t0=0;
  const moving=motion();
  const step=t=>{
    if(app.ws!=='cpu'||!app.last){done();return}
    if(!t0)t0=t;
    const q=(t-t0)/ms;
    show(i,moving?Math.min(1,q/.88):1);
    if(q>=1){
      if(i>=to){done();return}
      i++;t0=0;
      if(!app.run)app.cyc=i;
    }
    mv.raf=requestAnimationFrame(step);
  };
  mv.raf=requestAnimationFrame(step);
};
const cyclesNow=()=>app.last?cycles(app.last,cpu.z).length:0;
const finish=()=>{halt();playing=false;show(app.cyc||0,1)};

const stopPlay0=stopPlay;
stopPlay=function(...a){halt();return stopPlay0(...a)};
playCycles=function(){
  if(app.ws!=='cpu'||!app.last){stopPlay();return}
  playing=true;
  roll(app.cyc||0,cyclesNow()-1,2100,finish);
};
drawPath=function(anim){
  const R=app.last;
  if(!R||app.stale){halt();show(0,1);return}
  if(app.run){
    const sp=+$('#speed').value,ms=SPEED[sp]?SPEED[sp][1]:16,n=cyclesNow();
    if(sp<=1&&motion()){
      if(mv.run===R)return;
      mv.run=R;
      roll(0,n-1,ms*.85/n,halt);
    }else show(n-1,1);
    return;
  }
  mv.run=null;
  if(anim){playing=true;roll(app.cyc||0,app.cyc||0,2100,finish);return}
  if(!playing){halt();show(app.cyc||0,1)}
};
ACT.mvstop=()=>{stopPlay();show(app.cyc||0,1)};
ACT.mvgo=j=>{stopPlay();app.cyc=+j;drawPath(true)};

/* ---------- Live signals ---------- */
const drawLAL=drawLA;
drawLA=function(...a){
  const r=drawLAL(...a);
  if(!app.run&&app.last)link(view(app.last,cpu),Math.max(0,Math.min(cyclesNow()-1,app.cyc||0)));
  return r;
};
let drawnAt=0,hadStep=false;
const drawCpuL=drawCpu;
drawCpu=function(...a){
  const r=drawCpuL(...a),now=performance.now();
  if(app.run&&now-drawnAt>90){drawnAt=now;LA.cur=-1;drawLA(true)}
  if(!app.last||app.stale){
    drawPath(false);
    if(hadStep){const b=$('#flowbox');if(b)b.scrollTop=0}
  }
  hadStep=!!app.last;
  return r;
};

/* ---------- A number for the switches ---------- */
const readNum=t=>{
  const s=String(t).trim().toUpperCase();
  if(/^[01]{1,8}B$/.test(s))return parseInt(s,2);
  if(/^0?[0-9A-F]{1,2}H$/.test(s))return parseInt(s,16);
  if(/^0X[0-9A-F]{1,2}$/.test(s))return parseInt(s.slice(2),16);
  if(/^\d{1,3}$/.test(s)&&+s<256)return+s;
  return-1;
};
const swH=DEV.switches.h,swU=DEV.switches.u;
DEV.switches.h=(d,i)=>swH(d,i)+`<div class="row" style="margin-top:6px"><label>Number <input class="short mono" style="width:10ch" data-set="swnum:${i}"`
  +` placeholder="20 or 14H" autocomplete="off" autocapitalize="off" spellcheck="false"></label> <span class="dim swv"></span></div>`;
DEV.switches.u=(d,e)=>{
  swU(d,e);
  const v=cpu.ports[d.p],s=e.querySelector('.swv'),b=e.querySelector('[data-set^="swnum"]');
  if(s)s.textContent=`= ${hx(v)}, ${v}`;
  if(b&&b!==document.activeElement&&b.value&&readNum(b.value)!==v)b.value='';
};
SET.swnum=(v,el,i)=>{
  const d=app.devs[+i],n=readNum(v);
  if(!d||!String(v).trim())return;
  if(n<0){status('Type a number from 0 to 255, such as 20, 14H or 00010100B.',true);return}
  cpu.ports[d.p]=n;
  drawLab();
};

/* ---------- Lab hints ---------- */
const bar=document.createElement('div');
bar.id='hint';
bar.hidden=true;
bar.setAttribute('role','status');
document.body.appendChild(bar);
let P=null,tip=null,closed={key:'',ids:new Set()};
const hide=()=>{bar.hidden=true;tip=null};
const tell=h=>{
  const key=app.id+ta.value;
  if(closed.key!==key)closed={key,ids:new Set()};
  if(closed.ids.has(h.id)||(tip&&tip.rank<=h.rank))return;
  tip=h;
  bar.innerHTML=`<p>${esc(h.text)}</p><div class="row"><button data-act="${h.act}">${h.label}</button><button data-act="hintclose">Close</button></div>`;
  bar.hidden=false;
};
ACT.hintclose=()=>{if(tip)closed.ids.add(tip.id);hide()};
ta.addEventListener('input',hide);

/* Ports written in the program itself, plus any seen while it ran */
const portsUsed=asm=>{
  const u={in:new Set(),out:new Set()};
  for(const L of asm.lines){
    if(!L.ins||L.err)continue;
    if(L.bytes[0]===0xDB)u.in.add(L.bytes[1]);
    if(L.bytes[0]===0xD3)u.out.add(L.bytes[1]);
  }
  if(P&&P.asm===asm)for(const k of P.seen)u[k[0]==='i'?'in':'out'].add(+k.slice(1));
  return u;
};
const judge=(q,R)=>{
  const l=app.asm.at.get(R.pc),line=l===undefined?'The program':'Line '+(l+1),port='port '+hx(q.p),k=chipPort(q.p),L=owners(q.p);
  if(q.d==='in'){
    if(k>=0&&k<3&&P.cw!==undefined&&isOut(P.cw,k)&&!P.wrote.has(q.p)){
      const n='Port '+'ABC'[k],m=app.asm.at.get(P.cwPc);
      return{id:'dir'+k,rank:0,act:'hintfix',label:'Show me the fix',
        text:`${line} reads ${n}, but ${m===undefined?'the control word':'line '+(m+1)} set ${n} as an output, so it got ${hx(q.v)}.`};
    }
    if(k===3||(R.q&&R.q.length)||L.some(d=>gives(d,q.p))||(!L.length&&q.v))return null;
    return{id:'i'+q.p,rank:2,act:'labsetup',label:'Set it up',
      text:L.length?`${line} reads ${port}, but the ${nameOf(L[0])} there give no value. It needs switches.`:`${line} reads ${port}, but nothing in the Lab is on that port.`};
  }
  if(k===3)return null;
  if(!app.cfg.ppi&&q.v&128&&(q.p&3)===3&&!L.length){
    const u=portsUsed(app.asm),n=[q.p-3,q.p-2,q.p-1].filter(x=>u.in.has(x)||u.out.has(x)).length;
    if(n>1)return{id:'chip',rank:1,act:'labsetup',label:'Set it up',base:q.p-3,
      text:`This program seems to use an 8255 on ports ${hx(q.p-3)} to ${hx(q.p)}, but it is not connected in the Lab.`};
  }
  if(L.some(d=>shows(d,q.p)))return null;
  return{id:'o'+q.p,rank:2,act:'labsetup',label:'Set it up',
    text:L.length?`${line} sends to ${port}, but the ${nameOf(L[0])} there cannot show it. It needs LEDs.`:`${line} sends to ${port}, but nothing in the Lab shows it.`};
};
const watch=R=>{
  if(!P||P.asm!==app.asm||cpu.s.N<P.N)P={asm:app.asm,seen:new Set(),wrote:new Set(),cw:undefined,cwPc:-1,N:0};
  P.N=cpu.s.N;
  for(const q of R.io){
    if(q.d!=='in'){
      if(chipPort(q.p)===3&&q.v&128){P.wrote.clear();P.cw=q.v;P.cwPc=R.pc}
      else P.wrote.add(q.p);
    }
    const key=(q.d==='in'?'i':'o')+q.p;
    if(P.seen.has(key))continue;
    P.seen.add(key);
    const h=judge(q,R);
    if(h)tell(h);
  }
};
const oneL=one;
one=function(...a){
  const R=oneL(...a);
  if(R&&R.io&&R.io.length&&!testing)watch(R);
  return R;
};

/* Work out which devices to move or add */
const arrange=(devs,need)=>{
  const D=devs.map(d=>({...d})),on=(d,p,t)=>portsOf(d).includes(p)&&t(d,p);
  const useful=d=>need.in.some(p=>on(d,p,gives))||need.out.some(p=>on(d,p,shows));
  const put=(p,type,test)=>{
    if(D.some(d=>on(d,p,test)))return;
    const d=D.find(q=>q.t===type&&!useful(q));
    if(d)d.p=p;else if(D.length<32)D.push({t:type,p});
  };
  for(const p of need.in)put(p,'switches',gives);
  for(const p of need.out)if(!need.in.includes(p))put(p,'leds',shows);
  return D;
};
ACT.labsetup=()=>{
  const base=tip&&tip.base;
  pause();
  if(base!==undefined&&base!==null){app.cfg.ppi=true;app.cfg.ppiBase=base}
  const u=portsUsed(app.asm),real=p=>chipPort(p)!==3,need={in:[...u.in].filter(real),out:[...u.out].filter(real)};
  const was=new Set(app.devs.filter(d=>d.t==='switches').map(d=>d.p));
  const D=arrange(app.devs,need);
  app.devs.splice(0,app.devs.length,...D);
  for(const d of app.devs)if(d.t==='switches'&&!was.has(d.p))cpu.ports[d.p]=0;
  hide();
  store();
  buildLab();
  ACT.reset();
  ACT.ws('lab');
  drawLab();
  const list=[...need.in,...need.out.filter(p=>!need.in.includes(p))].map(p=>owners(p).map(nameOf).join(' and ')+' on '+hx(p));
  status(`The Lab is ready: ${list.join(', ')}. ${need.in.length?'Set the switches, then press Run.':'Press Run.'}`);
};
const wordFor=(u,B,old)=>128|(old&0x64)|(u.in.has(B)?16:0)|(u.in.has(B+1)?2:0)|(u.in.has(B+2)?9:0);
ACT.hintfix=()=>{
  if(!P||P.cw===undefined)return;
  const u=portsUsed(app.asm),B=app.cfg.ppiBase,v=wordFor(u,B,P.cw),m=app.asm.at.get(P.cwPc);
  const row=(n,k)=>`<tr><td>Port ${n}</td><td>${isOut(P.cw,k)?'Output':'Input'}</td><td>${isOut(v,k)?'Output':'Input'}</td></tr>`;
  const both=[0,1,2].filter(k=>u.in.has(B+k)&&u.out.has(B+k)).map(k=>'Port '+'ABC'[k]);
  pause();
  dialog(`<h2>Change the control word</h2><p>Use <b>${hx(v)}</b> instead of <b>${hx(P.cw)}</b>.${m===undefined?'':` It is sent on line ${m+1}.`}</p>
    <table><tr><th></th><th>Now</th><th>Needed</th></tr>${row('A',0)}${row('B',1)}${row('C',2)}</table>
    <p class="dim">A port that the program reads must be an input.${both.length?' '+both.join(' and ')+' is both read and written, so check that part of the program too.':''}</p>`);
  hide();
};

/* ---------- A program with no HALT ---------- */
const addHalt=i=>{
  const word=cpu.z?'HALT':'HLT',at=ta.value.split(NL).slice(0,i+1).join(NL).length;
  ACT.ws('code');
  ta.setRangeText(NL+'        '+word,at,at,'end');
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  setTimeout(()=>status(`${word} was added after line ${i+1}. Press Run.`),700);
};
ACT.addhalt=i=>{const d=$('#dlg');if(d.open)d.close();addHalt(+i)};
const pastEnd=()=>{
  const R=cpu.hist[cpu.hist.length-1],word=cpu.z?'HALT':'HLT',note=$('#note');
  const falls=!!R&&!R.irq&&(R.pc+R.bytes.length&65535)===cpu.s.PC,i=falls?app.asm.at.get(R.pc):undefined;
  if(note&&note.open&&/past its end/.test(note.textContent)){
    const row=note.querySelector('.nb');
    if(i===undefined||!row)return;
    const b=document.createElement('button');
    b.type='button';
    b.textContent=`Add ${word} after line ${i+1}`;
    b.onclick=()=>{note.close();addHalt(i)};
    row.insertBefore(b,row.firstChild);
    return;
  }
  if(note&&note.open)return;
  dialog(`<h2>The program ran past its end</h2><p>There is no instruction at ${h4(cpu.s.PC)}H, so the ${cpu.z?'Z80':'8085'} was stopped.
    A program should end with ${word}, and a subroutine with RET.</p>
    ${i===undefined?'':`<div class="row"><button class="ab" data-act="addhalt:${i}">Add ${word} after line ${i+1}</button></div>`}`);
};
const statusL=status;
status=function(t,bad,...a){
  const r=statusL(t,bad,...a);
  if(bad&&!testing&&/^Stopped\. There is no instruction/.test(String(t||'')))pastEnd();
  return r;
};
window.microtwinParts={view,note,owners,gives,shows,chipPort,chipText,isOut,nameOf,caption,idle};

/* ---------- Self-test ---------- */
/* Every cycle in the picture must match what the CPU recorded */
const checkMoves=id=>{
  const step0=CPU.prototype.step,wrong=new Set();
  let name='',seen=0;
  CPU.prototype.step=function(...a){
    const R=step0.apply(this,a);
    if(!R)return R;
    seen++;
    const S=view(R,this),n=S.length-1,bus=S.filter(s=>!s.code&&s.k!=='INT'&&s.k!=='INTA');
    const ok=S.reduce((q,s)=>q+s.t,0)===R.t&&S[0].A0===R.before.A&&S[0].pc0===R.pc&&S[n].A1===this.s.A&&S[n].pc1===this.s.PC
      &&S.filter(s=>s.A1!==s.A0).length<2&&S.every((s,i)=>!s.code||(s.a===(R.pc+i&65535)&&s.d===R.bytes[i]))
      &&bus.length===R.acc.length&&bus.every((s,i)=>s.k===R.acc[i].k&&s.a===R.acc[i].a&&s.d===R.acc[i].d);
    if(!ok)wrong.add(name);
    return R;
  };
  try{
    for(const e of EX){
      if(!e[id])continue;
      const p=assemble(e[id],id);
      if(p.errs.length)continue;
      name=e.n;
      runProgram(p,[],1500,e.ppi);
    }
  }finally{CPU.prototype.step=step0}
  return{seen,wrong:[...wrong]};
};
const selfTestL=selfTest;
selfTest=function(){
  testing=true;
  try{
    const r=selfTestL();
    let early=true;
    for(const id of['z80','i8085']){
      const c=checkMoves(id);
      r.push([`${id==='z80'?'Z80':'8085'}: Data movement matches what the CPU did${c.wrong.length?' ('+c.wrong.join(', ')+')':''}`,c.seen>0&&!c.wrong.length]);
      const m=new CPU(id,CFG());
      m.power('zero',0);
      m.mem[0]=0x3E;m.mem[1]=0x90;
      const S=view(m.step(),m);
      early=early&&S.length===2&&S[0].A1===0&&S[0].pc1===1&&S[1].A0===0&&S[1].A1===0x90&&S[1].pc1===2;
    }
    r.push(['Data movement: A changes only when its byte arrives',early]);
    r.push(['Data movement: every Lab device has words',Object.keys(DEV).every(t=>{
      const d={t,p:16,q:16};
      return!!NAMES[t]&&[true,false].every(q=>portsOf(d).every(p=>{const w=note(d,p,0x41,q);return!!w&&!/undefined|NaN/.test(w)}));
    })]);
    const D=arrange([{t:'leds',p:0},{t:'switches',p:1}],{in:[0],out:[1]}),F=arrange([{t:'leds',p:0},{t:'switches',p:1}],{in:[1,2],out:[]});
    r.push(['Lab: Set it up moves and adds the right devices',D.length===2&&D[0].p===1&&D[1].p===0
      &&F.length===3&&F[1].p===1&&F[2].t==='switches'&&F[2].p===2]);
    r.push(['Lab: the 8255 control word is worked out',wordFor({in:new Set([1,2]),out:new Set()},0,0x90)===0x8B
      &&wordFor({in:new Set([0]),out:new Set([1])},0,0x80)===0x90]);
    r.push(['Lab: switches accept decimal, hex and binary',readNum('20')===20&&readNum('14h')===20&&readNum('00010100B')===20
      &&readNum('0FFH')===255&&readNum('256')===-1&&readNum('cat')===-1]);
    return r;
  }finally{testing=false}
};
}
/* END OF LIVE.JS */
