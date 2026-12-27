/* MicroTwin: board.js
   The circuit board view of Data movement, and Bit view for every instruction that works on bits.
   Pin positions follow the published pinouts of each chip.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const{view,note,owners,gives,shows,chipPort,chipText,isOut,nameOf,caption,idle}=window.microtwinParts;
const onPhone=()=>document.body.classList.contains('ph'),list=t=>t.split(',');

/* ==================== Bit view ==================== */
const RN=['B','C','D','E','H','L','','A'];
/* Where each bit of the answer comes from: a bit number, c for the carry, 0 or 1 */
const turn=(y,a,cin)=>{
  const left=!(y&1),end=left?[7,'c','0','1'][y>>1]:[0,'c',7,'0'][y>>1],from=[];
  for(let i=0;i<8;i++)from.push(left?(i?i-1:end):(i<7?i+1:end));
  const bit=s=>s==='c'?cin:s==='0'?0:s==='1'?1:a>>s&1;
  return{k:'turn',left,y,a,cin,from,q:from.reduce((q,s,i)=>q|bit(s)<<i,0),co:a>>(left?7:0)&1};
};
const work=(R,z)=>{
  if(!R||R.irq||!R.bytes.length)return null;
  const b=R.bytes,o=b[0],s=R.before,cin=s.F&1,y=o>>3&7,k=o&7;
  const mem=()=>{const q=R.acc.find(a=>a.k==='MR');return q?q.d:0},val=i=>i===6?mem():s[RN[i]],name=i=>i===6?'the byte in memory':RN[i];
  const step=(a,up,n,to)=>({k:'step',a,up,q:a+(up?1:-1)&255,n,to}),pair=i=>[s.B<<8|s.C,s.D<<8|s.E,s.H<<8|s.L,s.SP][i];
  if(o<64&&(k===4||k===5))return step(val(y),k===4,name(y),y);
  if(o<32&&k===7)return{...turn(y,s.A,cin),n:'A',to:7};
  if(o===0x2F)return{k:'not',a:s.A,q:s.A^255,n:'A',to:7};
  if((o&0xCF)===9){const a=pair(2),v=pair(o>>4&3);return{k:'wide',a,v,q:a+v&65535,co:a+v>65535?1:0,n:'HL',to:'HL'}}
  if(!z)return null;
  const ix=o===0xDD||o===0xFD,i=o===0xDD?'IX':'IY';
  if(ix&&(b[1]===0x34||b[1]===0x35))return step(mem(),b[1]===0x34,name(6),6);
  if(ix&&(b[1]&0xCF)===9){const a=s[i],p=b[1]>>4&3,v=p===2?a:pair(p);return{k:'wide',a,v,q:a+v&65535,co:a+v>65535?1:0,n:i,to:i}}
  if(o===0xCB||(ix&&b[1]===0xCB)){
    const e=ix?b[3]:b[1],r=ix?6:e&7,a=val(r),t=e>>3&7,x=e>>6,m=1<<t;
    if(x===0)return{...turn(t,a,cin),n:name(r),to:r};
    if(x===1)return{k:'test',a,q:a,bit:t,n:name(r),to:'Z'};
    return{k:x===2?'clear':'set',a,q:x===2?a&~m:a|m,bit:t,n:name(r),to:r};
  }
  return null;
};
window.microtwinAlu=R=>{
  if(R.alu)return h2(R.alu.q&255);
  const w=work(R,cpu.z);
  return!w?'':w.k==='test'?'Test':w.k==='wide'?h4(w.q):h2(w.q);
};

const cell=(x,y,v,on,w)=>`<rect class="n${on?' on':''}" x="${x}" y="${y}" width="${w||26}" height="24" rx="2"/>`
  +`<text x="${x+(w||26)/2}" y="${y+16}" text-anchor="middle">${v}</text>`;
const bitsHTML=(w,R)=>{
  const H=v=>h2(v)+'H',X=b=>44+(7-b)*30,say=(x,y,t,a)=>`<text x="${x}" y="${y}"${a?` text-anchor="${a}"`:''}>${t}</text>`;
  let s='',t='',vb='0 0 300 146';
  if(w.k==='wide'){
    const row=(y,v,l)=>{let o=say(6,y-5,l);for(let b=0;b<16;b++)o+=cell(6+(15-b)*18,y,v>>b&1,false,16);return o};
    s=row(20,w.a,w.n)+row(66,w.v,'Add')+row(112,w.q,'Result');
    vb='0 0 300 142';
    t=`${h4(w.a)}H + ${h4(w.v)}H = ${h4(w.q)}H. ${w.co?'The answer passed FFFFH, so the carry is 1.':'The carry is 0.'}`;
  }else{
    const moved=w.k==='turn',hot=b=>moved?false:w.bit===undefined?(w.a^w.q)>>b&1:b===w.bit;
    for(let b=0;b<8;b++)s+=say(X(b)+13,12,b,'middle')+cell(X(b),18,w.a>>b&1,hot(b))+cell(X(b),w.k==='test'?200:104,w.q>>b&1,hot(b));
    if(moved){
      s+=say(17,12,'C','middle')+cell(4,18,w.cin,false)+cell(4,104,w.co,true);
      const line=(a,b)=>`<path class="s" d="M${a} 43L${b} 101" marker-end="url(#bva)"/>`;
      w.from.forEach((q,b)=>{if(q==='c')s+=line(17,X(b)+13);else if(q!=='0'&&q!=='1')s+=line(X(q)+13,X(b)+13)});
      s+=line(X(w.left?7:0)+13,17);
      const end=w.from[w.left?0:7],side=w.left?'Bit 0':'Bit 7';
      t=`Every bit moves one place ${w.left?'left':'right'}. Bit ${w.left?7:0} goes into the carry. `
        +(end==='c'?`${side} takes the old carry.`:end==='0'||end==='1'?`${side} becomes ${end}.`:end===(w.left?0:7)?`${side} stays the same.`:`${side} takes the old bit ${end}.`);
    }else if(w.k==='test'){
      vb='0 0 300 50';
      const v=w.a>>w.bit&1;
      t=`Bit ${w.bit} of ${w.n} is ${v}, so the Zero flag is ${v?0:1}. ${w.n==='A'?'A':'The value'} does not change.`;
    }else{
      s+=say(44,64,'Before')+say(44,98,'After');
      t=w.k==='step'?`${H(w.a)} ${w.up?'+':'\u2212'} 1 = ${H(w.q)}. The carry does not change.`
        :w.k==='not'?`Every bit of A is turned over. ${H(w.a)} becomes ${H(w.q)}.`
        :`Bit ${w.bit} of ${w.n} becomes ${w.k==='set'?1:0}. ${H(w.a)} becomes ${H(w.q)}.`;
    }
  }
  return`<p>${R===app.last?'':'Last bit work: '}<b class="mono">${esc(R.text)}</b></p>
    <svg viewBox="${vb}" style="display:block;width:100%;max-width:320px" role="img" aria-label="${esc(t)}"><defs><marker id="bva" viewBox="0 0 8 8" refX="7" refY="4"
    markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>${s}</svg><p>${esc(t)}</p>`;
};
const drawBits0=drawBits;
drawBits=function(...a){
  const E=$('#bitv');
  for(let i=cpu.hist.length-1,n=0;E&&i>=0&&n<400;i--,n++){
    const R=cpu.hist[i];
    if(R.alu)break;
    const w=work(R,cpu.z);
    if(w){bitRec=null;E.innerHTML=bitsHTML(w,R);return}
  }
  const r=drawBits0(...a);
  if(E&&/^Step an 8-bit/.test(E.textContent.trim()))
    E.innerHTML=`<p>Step an instruction that works on bits, such as ${cpu.z?'ADD, INC, RLCA or BIT':'ADD, INR, RLC or ANA'}.</p>`;
  return r;
};

/* ==================== The board: chips and wires ==================== */
const W=680,H=468,Q=13.5;
const make=(x,y0,y1,T,B)=>{
  const o={L:[],x:x-10,w:(T.length-1)*Q+20,y0,y1,p:{}},n=T.length+B.length;
  T.forEach((t,i)=>o.L.push({n:t,x:x+i*Q,y:y0-7,up:true,no:n-i}));
  B.forEach((t,i)=>o.L.push({n:t,x:x+i*Q,y:y1+7,up:false,no:i+1}));
  for(const q of o.L)o.p[q.n]=q;
  return o;
};
/* Top row from left to right, then pins 1 onwards along the bottom. The 8085 pins D0 to D7 are AD0 to AD7. */
const PINS={
  z:[list('A10,A9,A8,A7,A6,A5,A4,A3,A2,A1,A0,GND,RFSH,M1,RESET,BUSREQ,WAIT,BUSACK,WR,RD'),
    list('A11,A12,A13,A14,A15,CLK,D4,D3,D5,D6,+5V,D2,D7,D0,D1,INT,NMI,HALT,MREQ,IORQ')],
  i:[list('+5V,HOLD,HLDA,CLKOUT,RESIN,READY,IO/M,S1,RD,WR,ALE,S0,A15,A14,A13,A12,A11,A10,A9,A8'),
    list('X1,X2,RESOUT,SOD,SID,TRAP,RST75,RST65,RST55,INTR,INTA,D0,D1,D2,D3,D4,D5,D6,D7,GND')],
  ram:[list('+5V,A15,CE2,WE,A13,A8,A9,A11,OE,A10,CE,D7,D6,D5,D4,D3'),list('NC,A16,A14,A12,A7,A6,A5,A4,A3,A2,A1,A0,D0,D1,D2,GND')],
  ppi:[list('PA4,PA5,PA6,PA7,WR,RESET,D0,D1,D2,D3,D4,D5,D6,D7,+5V,PB7,PB6,PB5,PB4,PB3'),
    list('PA3,PA2,PA1,PA0,RD,CS,GND,A1,A0,PC7,PC6,PC5,PC4,PC0,PC1,PC2,PC3,PB0,PB1,PB2')],
  pick:[list('+5V,SEL,O8,O7,O6,O5,O4,O3,O2,O1,O0,IO'),list('A0,A1,A2,A3,A4,A5,A6,A7,RD,WR,ACK,GND')],
  low:[list('+5V,Q0,Q1,Q2,Q3,Q4,Q5,Q6,Q7,LE'),list('OE,D0,D1,D2,D3,D4,D5,D6,D7,GND')],
  out:[list('GND,D7,D6,D5,D4,D3,D2,D1,D0,OE'),list('CLK,Q7,Q6,Q5,Q4,Q3,Q2,Q1,Q0,+5V')],
  in:[list('+5V,OE2,D7,D6,D5,D4,D3,D2,D1,D0'),list('OE1,I7,I6,I5,I4,I3,I2,I1,I0,GND')]
};
const LY={SEL:313};
for(let i=0;i<16;i++)LY['A'+i]=34+i*4.4;
for(let i=0;i<8;i++)LY['D'+i]=228+i*5.4;
const CTL={z:['MREQ','IORQ','RD','WR','M1'],i:['ALE','IO/M','RD','WR','INTA']};
for(const k of['z','i'])CTL[k].forEach((n,i)=>{LY[n]=278+i*7});
const stub=(q,y,o)=>{
  const up=y<q.y;
  if(up===q.up)return[[q.x,q.y],[q.x,y]];
  const x=q.x+(up?o||4.5:9);
  return[[q.x,q.y],[x,up?q.y-9:q.y+9],[x,y]];
};
const fromLatch=(q,y)=>[[q.x,q.y],[q.x,q.y-4],[q.x+4.5,q.y-9],[q.x+4.5,y]];
const join=(a,b,y,f,o)=>[...(f||stub)(a,y),...stub(b,y,o).reverse()];
const bitX=b=>472+(8-b)*Q;

const wire=(z,kind,port)=>{
  const C=make(58,140,200,...PINS[z?'z':'i']),M=make(414,140,200,...PINS.ram),G=make(206.5,340,376,...PINS.pick);
  const X=z?null:make(58,340,376,...PINS.low),D=kind?make(kind==='ppi'?387:472,340,376,...PINS[kind]):null,N={},ends=[];
  const low=i=>!z&&i<8;
  for(let i=0;i<16;i++){
    const n='A'+i,y=LY[n],a=low(i)?X.p['Q'+i]:C.p[n],f=low(i)?fromLatch:null;
    N[n]=[join(a,M.p[n],y,f)];
    if(i<8)N[n].push(join(a,G.p[n],y,f));
    if(kind==='ppi'&&i<2)N[n].push(join(a,D.p[n],y,f,6.75));
  }
  for(let i=0;i<8;i++){
    const n='D'+i;
    N[n]=[join(C.p[n],M.p[n],LY[n]),D?join(C.p[n],D.p[n],LY[n]):null,X?join(C.p[n],X.p[n],LY[n]):null];
  }
  const go=(n,from,...to)=>{N[n]=to.map(q=>join(from,q,LY[n]))},ppi=kind==='ppi';
  go('RD',C.p.RD,M.p.OE,G.p.RD,...(ppi?[D.p.RD]:[]));
  go('WR',C.p.WR,M.p.WE,G.p.WR,...(ppi?[D.p.WR]:[]));
  if(z){go('MREQ',C.p.MREQ,M.p.CE);go('IORQ',C.p.IORQ,G.p.IO);go('M1',C.p.M1,G.p.ACK)}
  else{go('ALE',C.p.ALE,X.p.LE);go('IO/M',C.p['IO/M'],M.p.CE,G.p.IO);go('INTA',C.p.INTA,G.p.ACK)}
  if(D)go('SEL',G.p.SEL,D.p[ppi?'CS':kind==='in'?'OE2':'CLK']);
  /* From the port chip to the device */
  if(D&&port!==3)for(let b=0;b<8;b++){
    const q=D.p[ppi?'P'+'ABC'[port]+b:(kind==='in'?'I':'Q')+b];
    ends[b]=ppi?[...stub(q,388+b*2.6),[bitX(b),388+b*2.6],[bitX(b),413]]:[[q.x,q.y],[q.x,413]];
  }
  return{z,kind,port,C,M,G,X,D,N,ends};
};

/* ---------- What the board shows for one cycle ---------- */
const isIO=s=>s.k==='IOR'||s.k==='IOW';
const byMemory=R=>app.cfg.mmio>=0&&!(R.bytes[0]===0xDB||R.bytes[0]===0xD3||(cpu.z&&R.bytes[0]===0xED));
const address=(R,s)=>{
  if(s.a===null)return-1;
  if(!isIO(s))return s.a;
  if(byMemory(R))return app.cfg.mmio+s.a&65535;
  if(!cpu.z)return s.a<<8|s.a;
  const e=R.bytes[1],block=R.bytes[0]===0xED&&(e&0xE4)===0xA0;
  return(R.bytes[0]===0xED?(block&&s.k==='IOW'?R.before.B-1&255:R.before.B):R.before.A)<<8|s.a;
};
const signals=(R,s)=>{
  const io=isIO(s)&&!byMemory(R),rd=s.k!=='MW'&&s.k!=='IOW';
  if(s.k==='INT')return[];
  if(s.k==='INTA')return cpu.z?['M1','IORQ']:['IO/M','INTA'];
  if(cpu.z)return[...(s.k==='M1'?['M1']:[]),io?'IORQ':'MREQ',rd?'RD':'WR'];
  return[...(io?['IO/M']:[]),rd?'RD':'WR'];
};
let known={asm:null,port:null};
const portFor=(S,i)=>{
  if(known.asm!==app.asm){
    known={asm:app.asm,port:null};
    const L=app.asm&&app.asm.lines.find(q=>q.ins&&!q.err&&(q.bytes[0]===0xDB||q.bytes[0]===0xD3));
    if(L)known.port={p:L.bytes[1],read:L.bytes[0]===0xDB};
  }
  const q=S&&(isIO(S[i])?S[i]:S.find(isIO));
  if(q)known.port={p:q.a,read:q.k==='IOR'};
  return known.port;
};

/* ---------- The page parts ---------- */
const css=document.createElement('style');
css.textContent=`
#mvtabs{display:flex;gap:4px;margin-bottom:6px;flex:none}
#mvtabs button[aria-pressed=true],#board button[aria-pressed=true]{background:#3f7d46;color:#fff}
.mvbox{display:flex;flex-direction:column}
#ws-cpu .mvbox>#path{flex:1 1 auto;height:auto;min-height:0}
#ws-cpu .mvbox>#path[hidden]{display:none}
.cpuR.bd{grid-template-rows:minmax(0,2.4fr) minmax(0,1fr)}
#board{display:flex;flex:1 1 auto;flex-direction:column;gap:6px;min-height:0}
#board[hidden]{display:none}
#board .bdr{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:none}
#board .bdv{flex:1 1 auto;min-height:220px;overflow:hidden;background:#1a5a3b}
#board canvas{display:block;width:100%;height:100%;cursor:pointer}
#board p{margin:0;flex:none}
#board .bds{display:flex;flex-wrap:wrap;gap:4px 16px;flex:none}
#board .bds b{display:inline-block;width:20px;height:20px;line-height:20px;margin-right:5px;border-radius:50%;text-align:center;border:1px solid #3f7d46;box-sizing:content-box}
#board .bds .on b{background:#3f7d46;color:#fff}
#board.big{position:fixed;inset:0;z-index:70;padding:10px;background:var(--field);color:var(--ink)}
body.ph #board .bdv{flex:none;height:300px}
body.ph #board.big{overflow:auto}
body.ph #board.big .bdv{flex:1 0 300px;height:auto}
body.ph #board button,body.ph #mvtabs button{min-height:44px}
`;
document.head.appendChild(css);
const host=$('#path').parentElement;
host.classList.add('mvbox');
host.insertAdjacentHTML('afterbegin',`<div id="mvtabs" role="group" aria-label="Data movement view">
  <button type="button" data-act="mvtab:simple">Simple</button><button type="button" data-act="mvtab:board">Board</button></div>`);
host.insertAdjacentHTML('beforeend',`<div id="board" hidden>
  <div class="bdr"><button type="button" id="bdprev" data-act="cyc:-1">Previous</button><button type="button" id="bdplay" data-act="cycplay">Play</button>
    <button type="button" id="bdnext" data-act="cyc:1">Next</button><b id="bdins"></b><span id="bdcyc" class="dim"></span></div>
  <div class="bdr"><button type="button" id="bdx" data-act="bdx">X-ray</button><button type="button" id="bdf" data-act="bdf">Follow the byte</button>
    <button type="button" id="bdbig" data-act="bdbig">Enlarge</button><label>Speed <input type="range" id="bdsp" min="1" max="5" step="1" value="4" style="width:90px"></label>
    <label>Find a wire <select id="bdw"></select></label></div>
  <div class="bdv"><canvas id="bdc" role="img" aria-label="Circuit board"></canvas></div>
  <div class="bds" id="bdsteps"></div><p id="bdcap"></p><p id="bdwire" class="dim"></p></div>`);
const cv=$('#bdc'),g=cv.getContext('2d'),room=cv.parentElement;
let mode='simple',xray=true,follow=onPhone(),big=false,B=null,sig='',raf=0,runRec=null,paintedAt=0;
let cur={i:0,p:1},cam={x:W/2,y:H/2,z:1},eye={x:W/2,y:H/2,f:1};
try{if(localStorage.getItem('microtwin-board')==='1')mode='board'}catch(e){}
const active=()=>mode==='board';

/* ---------- Drawing helpers ---------- */
const clamp=q=>Math.max(0,Math.min(1,q)),ease=q=>q<.5?2*q*q:1-2*(1-q)*(1-q);
const text=(s,x,y,c,al,sz,mono)=>{
  g.fillStyle=c;g.textAlign=al||'left';
  g.font=`${sz||12}px ${mono?'Consolas, "Courier New", monospace':'"Segoe UI", system-ui, sans-serif'}`;
  g.fillText(s,x,y);
};
const rect=(x,y,w,h,f,s,r)=>{
  const q=Math.min(r===undefined?3:r,w/2,h/2);
  g.beginPath();
  g.moveTo(x+q,y);g.arcTo(x+w,y,x+w,y+h,q);g.arcTo(x+w,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+w,y,q);
  g.closePath();
  g.fillStyle=f;g.fill();
  if(s){g.strokeStyle=s;g.lineWidth=1;g.stroke()}
};
const line=(P,c,w)=>{
  g.beginPath();
  P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));
  g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke();
};
const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()};
const fade=(a,b,c,d)=>{const q=g.createLinearGradient(0,a,0,b);q.addColorStop(0,c);q.addColorStop(1,d);return q};
const part=(P,q)=>{
  let d=0;
  for(let i=1;i<P.length;i++)d+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  d*=q;
  const o=[P[0]];
  for(let i=1;i<P.length;i++){
    const k=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    if(d>=k){o.push(P[i]);d-=k;continue}
    const f=k?d/k:0;
    o.push([P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f]);
    break;
  }
  return o;
};
/* A wire filling up behind its bit: 1 is bright, 0 is dim */
const pulse=(P,q,on,c,halo)=>{
  if(!P||q<=0)return;
  const o=part(P,q),e=o[o.length-1];
  if(on){line(o,halo,5.5);line(o,c,2.2)}else line(o,'rgba(255,255,255,.16)',1.3);
  if(q>=1)return;
  if(on){dot(e[0],e[1],7.5,halo);dot(e[0],e[1],4,'#fff')}else dot(e[0],e[1],2.6,'#9fc4b0');
};
const BLUE=['#7cc0ff','rgba(124,192,255,.28)'],GOLD=['#ffd76a','rgba(255,215,106,.28)'],AMBER=['#ff9a5c','rgba(255,154,92,.26)'];
const chip=(K,a,b,hot,turned)=>{
  const{x,w,y0,y1}=K,m=(y0+y1)/2;
  rect(x+3,y0+5,w,y1-y0,'rgba(0,0,0,.3)','',4);
  for(const q of K.L){
    const y=q.up?y0-9:y1,v=q.up?y0-9:y1+9;
    rect(q.x-2.6,y,5.2,9,fade(y,y+9,'#f4f5f7','#8b9097'),'',1);
    dot(q.x,v,3,'#c9b06a');dot(q.x,v,1.3,'#5b4a22');
  }
  rect(x,y0,w,y1-y0,fade(y0,y1,'#3b3f45','#16181b'),hot?'#ffd76a':'#0b0c0e',4);
  line([[x+4,y0+1.8],[x+w-4,y0+1.8]],'rgba(255,255,255,.2)',1);
  g.beginPath();
  if(turned)g.arc(x+w,m,5,Math.PI/2,Math.PI*1.5);else g.arc(x,m,5,-Math.PI/2,Math.PI/2);
  g.fillStyle='#0b0c0e';g.fill();
  if(a){text(a,x+w/2,m-1,'#e9ebee','center',13);text(b,x+w/2,m+13,'#aab0b7','center',10)}
};
const lamp=(x,y,on,c,off)=>{
  if(on){dot(x,y,12,c+'33');dot(x,y,8.5,c+'59')}
  dot(x,y,5.6,on?c:off);dot(x-1.6,y-1.8,1.5,on?'#fff':'rgba(255,255,255,.35)');
};
const SEG=[[4,2,18,2],[20,4,20,15],[20,19,20,30],[4,32,18,32],[2,19,2,30],[2,4,2,15],[4,17,18,17]];
const digit=(x,y,v)=>{
  SEG.forEach((s,i)=>line([[x+s[0],y+s[1]],[x+s[2],y+s[3]]],v>>i&1?'#ff5a46':'#3a2422',3.4));
  dot(x+27,y+32,2.4,v>>7&1?'#ff5a46':'#3a2422');
};
const screen=(a,b)=>{
  rect(452,414,204,42,'#20252a','#0d0f11',5);
  rect(458,419,192,32,'#b9d36c','#7f9443',2);
  text(short(a,30),464,432,'#1d2a10','left',11);text(short(b,32),464,446,'#1d2a10','left',11);
};
const short=(t,n)=>t.length>n?t.slice(0,n-1)+'\u2026':t;
/* The device from the Lab that is on this port */
const gadget=(at,v)=>{
  const k=chipPort(at.p),L=owners(at.p),ok=at.read?gives:shows,d=L.find(q=>ok(q,at.p))||L[0],name=L.map(nameOf).join(' + ');
  if(k===3){screen('Control port',chipText(3,v,at.read).replace('8255: ',''));return}
  if(!d){
    g.setLineDash([5,4]);
    rect(452,414,204,42,'rgba(0,0,0,.18)','#9fc4b0',5);
    g.setLineDash([]);
    text('Port '+h2(at.p)+'H: nothing connected',554,439,'#d6eadf','center',12);
    return;
  }
  const off=at.p-d.p&255,tag=()=>text(short(name,14),596,447,'#d6eadf','left',11);
  if(!ok(d,at.p)){screen(name,note(d,at.p,v,at.read));return}
  if(d.t==='leds'){
    for(let b=0;b<8;b++)lamp(bitX(b),436,v>>b&1,'#ff5a46','#6e2a25');
    text('7',bitX(7)-12,440,'#d6eadf','right',10);tag();
  }else if(d.t==='switches'){
    rect(bitX(7)-10,414,bitX(0)-bitX(7)+20,40,fade(414,454,'#c0392b','#8e2a1f'),'#5c1a12',3);
    for(let b=0;b<8;b++){const on=v>>b&1;rect(bitX(b)-4,419,8,24,'#2b1512','',2);rect(bitX(b)-3.4,on?420:432,6.8,10,'#f2f2f2','',1);text(on,bitX(b),452,'#ffe4df','center',8)}
    tag();
  }else if(d.t==='traffic'){
    rect(bitX(2)-11,418,49,34,'#1d2023','#0b0c0e',5);
    lamp(bitX(0),435,v&1,'#ff5a46','#5e2420');lamp(bitX(1),435,v&2,'#ffb52e','#5e4a1c');lamp(bitX(2),435,v&4,'#43c463','#1e4d2a');tag();
  }else if(d.t==='stepper'){
    for(let b=0;b<4;b++)lamp(bitX(b),436,v>>b&1,'#ffb52e','#5e4a1c');
    dot(500,436,14,'#8f959c');dot(500,436,4,'#2a2e33');text('Coils',596,440,'#d6eadf','left',11);
  }else if(d.t==='seg'||(d.t==='mux'&&!off)){
    rect(508,413,44,42,'#1a1112','#0b0c0e',3);digit(516,417,v);text(short(name,16),562,440,'#d6eadf','left',11);
  }else if(d.t==='mux'){
    for(let b=0;b<4;b++){rect(500+(3-b)*24,416,20,34,v>>b&1?'#5a2420':'#1a1112',v>>b&1?'#ff5a46':'#0b0c0e',2);text(b,510+(3-b)*24,437,'#f0d5d1','center',11)}
    text('Digit choice',600,440,'#d6eadf','left',10);
  }else screen(name,note(d,at.p,v,at.read));
};

/* ---------- One frame ---------- */
const paint=(R,S,i,p)=>{
  const s=S?S[i]:null,z=cpu.z,N=B.N,W0=!!s&&(s.k==='MW'||s.k==='IOW'),a16=s?address(R,s):-1,bus=!!s&&a16>=0&&s.k!=='INT'&&s.k!=='INTA';
  const io=!!s&&isIO(s),on=s?signals(R,s):[],end=!!s&&p>=.86;
  const qa=ease(clamp(p/.36)),qd=ease(clamp((p-(W0?.36:.5))/.36)),sg=!!s&&p>=(W0?.72:.36),dn=bus&&p>(W0?.36:.5),qs=ease(clamp((p-(W0?.72:.36))/.12));
  const at=B.at;
  g.fillStyle=fade(0,H,'#206e48','#134630');
  g.fillRect(-900,-900,W+1800,H+1800);
  for(let x=22;x<W;x+=20)for(let y=120;y<H;y+=20)dot(x,y,.8,'rgba(255,255,255,.06)');
  for(const q of[[15,15],[665,15],[15,453],[665,453]]){dot(q[0],q[1],9,'#c9b06a');dot(q[0],q[1],5.5,'#0f2c1e')}
  /* Copper */
  const all=[];
  for(const n in N)for(const P of N[n])if(P)all.push([n,P]);
  for(const q of all)line(q[1],'#0e3825',3.8);
  for(const P of B.ends)if(P)line(P,'#0e3825',3.8);
  for(const q of all)line(q[1],'#418f68',1.6);
  for(const P of B.ends)if(P)line(P,'#418f68',1.6);
  for(const[n,P]of all)for(const q of P)if(Math.abs(q[1]-LY[n])<.1){dot(q[0],q[1],2.1,'#c9b06a');dot(q[0],q[1],.9,'#0f3b27')}
  /* Bits */
  if(bus){
    for(let b=0;b<16;b++){
      const v=a16>>b&1,n='A'+b;
      if(z||b>7){for(const P of N[n])pulse(P,qa,v,...BLUE);continue}
      if(p>0&&p<.42)pulse(N['D'+b][2],clamp(qa*2),v,...BLUE);
      for(const P of N[n])pulse(P,clamp(qa*2-1),v,...BLUE);
    }
    if(!z&&p>.05&&p<.3)pulse(N.ALE[0],clamp((p-.05)/.1),1,...AMBER);
    if(dn)for(let b=0;b<8;b++){const P=N['D'+b][io?1:0];if(P)pulse(W0?P:P.slice().reverse(),qd,s.d>>b&1,...GOLD)}
  }
  if(sg)for(const n of on)for(const P of N[n])pulse(P,qs,1,...AMBER);
  if(io&&sg&&p>=(W0?.8:.44)&&N.SEL)pulse(N.SEL[0],clamp((p-(W0?.8:.44))/.06),1,...AMBER);
  const old=io&&W0&&!end?R.pw.find(q=>q[0]===s.a):null,held=at?(io&&s.a===at.p?(W0&&!end?(old?old[1]:0):s.d):cpu.ports[at.p]):0;
  for(let b=0;b<8;b++)if(B.ends[b]&&held>>b&1&&owners(at.p).length){line(B.ends[b],GOLD[1],5);line(B.ends[b],GOLD[0],2)}
  const pick=$('#bdw').value;
  if(pick&&N[pick])for(const P of N[pick])if(P){line(P,'#fff',5);line(P,'#e0402f',2.4)}
  /* Labels */
  text('Address bus'+(bus&&p>0?': '+h4(a16):''),370,27,'#cfe6ff','center',12);
  text((z?'Data bus':'Address and data bus')+(dn?': '+h2(s.d):!z&&bus&&p>0&&p<.42?': '+h2(a16&255):''),200,224,'#ffe9ae','center',12);
  for(const n of CTL[z?'z':'i'])text(n,676,LY[n]+2.6,(sg&&on.includes(n))||(n==='ALE'&&bus&&p>.05&&p<.3)?'#ffc29c':'#93c7ac','right',7.5);
  /* CPU */
  const pc=s?(end?s.pc1:s.pc0):cpu.s.PC,A=s?(end?s.A1:s.A0):cpu.s.A,ir=s?(end?s.ir1:s.ir0):-1,dec=s?(end?s.dec1:s.dec0):'--';
  const alu=s&&end&&i===S.length-1?window.microtwinAlu(R):'';
  if(xray){
    chip(B.C,'','',false);
    const I=[['PC',h4(pc),!!s&&s.code&&!end],['IR',ir<0?'--':h2(ir),!!s&&s.k==='M1'&&end],['Decoder',short(dec,14),!!s&&s.code&&end],
      ['ALU',alu||'Idle',!!alu],['A',h2(A),!!s&&end&&s.A1!==s.A0]],w=[46,34,88,38,34];
    let x=57;
    I.forEach((q,k)=>{
      rect(x,149,w[k],42,q[2]?'#5a4c14':'#24303a',q[2]?'#ffd76a':'#4b5a67',3);
      text(q[0],x+w[k]/2,162,'#aebac5','center',9);
      text(q[1],x+w[k]/2,181,'#fff','center',k===2?10.5:12,k!==2);
      x+=w[k]+4.6;
      if(k<4)line([[x-4.6,170],[x,170]],q[2]?'#ffd76a':'#4b5a67',2);
    });
  }else chip(B.C,z?'Z80 CPU':'Intel 8085 CPU',R?short(R.text||'',24):'Ready',end&&!W0);
  /* Other chips */
  const mem=bus&&!io;
  chip(B.M,'Memory, 64 KB',!s||!bus?'Waiting':io?'Not selected':sg?`${h4(a16)}: ${W0&&!end?'waiting':h2(s.d)}`:'Waiting',mem&&sg);
  chip(B.G,'Port decoder',io&&sg?'Port '+h2(s.a)+'H found':'Watching the port number',io&&sg);
  if(B.X)chip(B.X,'Address latch',bus&&p>.15?'Holds '+h2(a16&255):'Waiting for ALE',bus&&p>.12&&p<.4);
  else{
    rect(66,340,26,42,fade(340,382,'#e3e7eb','#8f959c'),'#5b6067',9);
    text('Clock',79,364,'#2a2e33','center',8);
    for(const x of[120,146,172]){dot(x+1,362,9,'rgba(0,0,0,.25)');dot(x,360,9,'#d9893a');dot(x-2,357.6,2.6,'#f3bd80')}
  }
  if(B.D){
    const nm=B.kind==='ppi'?'8255':B.kind==='in'?`Port ${h2(at.p)}H input`:`Port ${h2(at.p)}H output`;
    const st=B.kind==='ppi'?(B.port===3?'Control port':`Port ${'ABC'[B.port]}: ${isOut(cpu.s.cw,B.port)?'output':'input'}`):B.kind==='out'?'Holds '+h2(held):'Passes '+h2(held);
    chip(B.D,nm,st,io&&sg,B.kind==='out');
    gadget(at,held);
  }else text('This program uses no ports',560,400,'rgba(214,234,223,.6)','center',12);
  /* Small screen */
  rect(48,396,320,56,'#20252a','#0d0f11',6);
  rect(58,404,300,40,'#b9d36c','#7f9443',3);
  text(short(R?R.text||'':'Ready',14),68,430,'#1d2a10','left',15,1);
  text(`PC ${h4(pc)} A ${h2(A)}`,348,430,'#1d2a10','right',15,1);
};

/* ---------- Camera and text ---------- */
const show=(i,p,jump)=>{
  const R=app.stale?null:app.last,S=R?view(R,cpu):null;
  if(S)i=Math.max(0,Math.min(S.length-1,i));
  if(!R)p=0;
  cur={i,p};
  const s=S?S[i]:null,at=portFor(S,i),k=at?chipPort(at.p):-1,kind=!at?'':k>=0?'ppi':at.read?'in':'out',key=[cpu.z,kind,k].join();
  if(!B||B.key!==key){
    B=wire(cpu.z,kind,k);
    B.key=key;
    const w=$('#bdw'),was=w.value;
    w.innerHTML='<option value="">None</option>'+Object.keys(B.N).map(n=>`<option value="${n}">${n==='SEL'?'Port select':n}</option>`).join('');
    w.value=B.N[was]?was:'';
  }
  B.at=at;
  const vw=room.clientWidth,vh=room.clientHeight;
  if(vw>20&&vh>20){
    const r=Math.min(2,window.devicePixelRatio||1),pw=Math.round(vw*r),ph=Math.round(vh*r),fit=Math.min(vw/W,vh/H);
    if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
    let t={x:W/2,y:H/2,z:1};
    if(follow&&s){
      const w0=s.k==='MW'||s.k==='IOW',d=ease(clamp((p-(w0?.36:.5))/.36)),z=Math.max(1.7,1.05/fit),far=isIO(s)?[530,340]:[500,170];
      t=s.a===null?{x:190,y:170,z}:p<(w0?.36:.5)?{x:190+310*ease(clamp(p/.36)),y:120,z}
        :w0?{x:200+(far[0]-200)*d,y:220+(far[1]-220)*d,z}:{x:far[0]+(190-far[0])*d,y:far[1]+(200-far[1])*d,z};
    }
    const e=jump||!motion()?1:.1;
    cam.x+=(t.x-cam.x)*e;cam.y+=(t.y-cam.y)*e;cam.z+=(t.z-cam.z)*e;
    const f=fit*cam.z,hold=(c,v,n)=>n*f<=v?n/2:Math.max(v/2/f,Math.min(n-v/2/f,c));
    eye={x:hold(cam.x,vw,W),y:hold(cam.y,vh,H),f};
    g.setTransform(f*r,0,0,f*r,(vw/2-eye.x*f)*r,(vh/2-eye.y*f)*r);
    paint(R,S,i,p);
  }
  words(R,S,i,p);
};
const NAME={M1:'Fetch opcode',MR:'Read memory',MW:'Write memory',IOR:'Read port',IOW:'Write port',INTA:'Accept interrupt',INT:'Work inside'};
const words=(R,S,i,p)=>{
  const s=S?S[i]:null,n=S?S.length:0,W0=!!s&&(s.k==='MW'||s.k==='IOW'),z=cpu.z,pick=$('#bdw').value,fast=app.run&&+$('#speed').value>0;
  const f=s?[p>0,p>=(W0?.36:.5),p>=(W0?.72:.36)]:[],d=s?null:idle();
  const k=[R?R.pc+R.text:d.t+d.b,i,n,f.join(),playing,app.run,pick,xray,follow,big,z].join('|');
  if(k===sig)return;
  const moved=sig.split('|')[1]!==String(i);
  sig=k;
  $('#bdprev').disabled=!s||!i||app.run;
  $('#bdnext').disabled=!s||i>=n-1||app.run;
  const b=$('#bdplay');
  b.disabled=!s||app.run;b.textContent=playing?'Pause':'Play';b.dataset.act=playing?'mvstop':'cycplay';
  $('#bdins').textContent=R?R.text||'':'';
  $('#bdcyc').textContent=s?`Cycle ${i+1} of ${n}: ${s.code&&s.k==='MR'?'Read next byte':NAME[s.k]||s.k}, T-states ${s.t0} to ${s.t1} of ${R.t}`:'';
  const on=s?signals(R,s).filter(q=>q!=='M1').join(' and '):'';
  const L=!s||s.a===null||s.k==='INT'||s.k==='INTA'?[]:W0?[['Address goes out',f[0]],['Byte goes out',f[1]],[`${on} turn on`,f[2]]]
    :[[z?'Address goes out':'Address goes out, and ALE saves its low half',f[0]],[`${on} ${/and/.test(on)?'turn':'turns'} on`,f[2]],['Byte comes back',f[1]]];
  if(W0&&!/and/.test(on)&&L[2])L[2][0]=on+' turns on';
  $('#bdsteps').innerHTML=L.map((q,j)=>`<span class="${q[1]?'on':''}"><b>${j+1}</b>${esc(q[0])}</span>`).join('');
  let t=s?caption(R,S,i):d.t;
  if(s&&isIO(s)&&!byMemory(R))t+=` Memory ignores it, because ${z?'MREQ is off':'IO/M is 1'}.`;
  if(fast)t='Too fast to show every byte. Choose Very slow to watch. This is the latest instruction.';
  $('#bdcap').innerHTML=esc(t)+(d&&d.b?' '+d.b:'');
  const q=pick&&B.C.p[pick],bit=pick.slice(1);
  $('#bdwire').textContent=!pick?'':pick==='SEL'?'This wire tells the port chip that its number was found.'
    :!q?`${pick} comes out of the address latch. The 8085 has no separate pin for it, so it sends it on AD${bit} first.`
    :/^A\d/.test(pick)?`${pick} is pin ${q.no}. It carries bit ${bit} of the address.`
    :/^D\d/.test(pick)?`${z?'':'A'}${pick} is pin ${q.no}. It carries bit ${bit} of the byte${z?'':', after carrying address bit '+bit}.`
    :`${pick} is pin ${q.no}. It is a control signal${pick==='ALE'?', on when its voltage is high':pick==='IO/M'?'. 1 means a port and 0 means memory':', on when its voltage is low'}.`;
  $('#bdx').setAttribute('aria-pressed',xray);$('#bdf').setAttribute('aria-pressed',follow);
  $('#bdbig').setAttribute('aria-pressed',big);$('#bdbig').textContent=big?'Close':'Enlarge';
  if(moved&&s&&!app.run)drawLA(false);
};

/* ---------- Playing ---------- */
const halt=()=>{cancelAnimationFrame(raf);raf=0};
const count=()=>app.last?cycles(app.last,cpu.z).length:0;
const roll=(from,to,ms,done)=>{
  halt();
  let i=from,t0=0;
  const step=t=>{
    if(!active()||app.ws!=='cpu'||!app.last){done();return}
    if(!t0)t0=t;
    const q=(t-t0)/(ms||[9000,6000,4200,2800,1800][$('#bdsp').value-1]);
    show(i,motion()?Math.min(1,q/.9):1,false);
    if(q>=1){
      if(i>=to){done();return}
      i++;t0=0;
      if(!app.run)app.cyc=i;
    }
    raf=requestAnimationFrame(step);
  };
  raf=requestAnimationFrame(step);
};
const finish=()=>{halt();playing=false;if(active())show(app.cyc||0,1,true)};
const path0=drawPath,play0=playCycles,stop0=stopPlay;
stopPlay=function(...a){halt();return stop0(...a)};
playCycles=function(...a){
  if(!active())return play0(...a);
  if(app.ws!=='cpu'||!app.last){stopPlay();return}
  playing=true;
  roll(app.cyc||0,count()-1,0,finish);
};
drawPath=function(anim){
  if(!active())return path0(anim);
  if(!app.last||app.stale){halt();show(0,0,true);return}
  if(app.run){
    if(+$('#speed').value===0&&motion()){
      if(runRec!==app.last){runRec=app.last;roll(0,count()-1,600/count(),halt)}
      return;
    }
    const t=performance.now();
    if(t-paintedAt>80){paintedAt=t;show(count()-1,1,true)}
    return;
  }
  runRec=null;
  if(anim){playing=true;roll(app.cyc||0,app.cyc||0,0,finish);return}
  if(!playing){halt();show(app.cyc||0,1,true)}
};
const mvstop0=ACT.mvstop;
ACT.mvstop=()=>{if(!active())return mvstop0();stopPlay();show(cur.i,cur.p,true)};

/* ---------- Controls ---------- */
const apply=()=>{
  const b=active();
  $('#path').hidden=b;$('#board').hidden=!b;
  const r=host.closest('.cpuR');
  if(r)r.classList.toggle('bd',b);
  for(const q of $$('#mvtabs button'))q.setAttribute('aria-pressed',(q.dataset.act==='mvtab:board')===b);
  sig='';
};
const again=()=>{sig='';if(active()&&!raf)show(cur.i,cur.p,true)};
const enlarge=v=>{big=v;$('#board').classList.toggle('big',v);again()};
ACT.mvtab=m=>{
  stopPlay();
  if(big)enlarge(false);
  mode=m==='board'?'board':'simple';
  try{localStorage.setItem('microtwin-board',mode==='board'?'1':'0')}catch(e){}
  apply();
  drawPath(false);
};
ACT.bdx=()=>{xray=!xray;again()};
ACT.bdf=()=>{follow=!follow;again()};
ACT.bdbig=()=>enlarge(!big);
addEventListener('keydown',e=>{if(e.key==='Escape'&&big){e.preventDefault();e.stopPropagation();enlarge(false)}},true);
$('#bdw').addEventListener('change',again);
cv.addEventListener('click',e=>{
  if(!B)return;
  const r=cv.getBoundingClientRect(),x=eye.x+(e.clientX-r.left-r.width/2)/eye.f,y=eye.y+(e.clientY-r.top-r.height/2)/eye.f;
  let near='',m=Math.max(9,18/eye.f);
  for(const q of B.C.L){const d=Math.hypot(q.x-x,q.y-y);if(d<m&&B.N[q.n]){m=d;near=q.n}}
  $('#bdw').value=near;
  again();
});
if(window.ResizeObserver)new ResizeObserver(()=>{if(active()&&app.ws==='cpu')again()}).observe(room);
apply();

/* ==================== Self-test ==================== */
const wiresOk=z=>['','in','out','ppi'].every(kind=>(kind==='ppi'?[0,1,2,3]:[-1]).every(port=>{
  const b=wire(z,kind,port),need=[...Array(16).keys()].map(i=>'A'+i).concat([...Array(8).keys()].map(i=>'D'+i),CTL[z?'z':'i'],kind?['SEL']:[]);
  const good=P=>P.every(q=>Number.isFinite(q[0])&&Number.isFinite(q[1]));
  return need.every(n=>b.N[n]&&b.N[n][0]&&b.N[n].every(P=>!P||good(P)))&&b.ends.length===(kind&&port!==3?8:0)&&b.ends.every(good);
}));
const pin=(t,want)=>{const c=make(0,0,10,...PINS[t]);return Object.keys(want).every(n=>c.p[n]&&c.p[n].no===want[n])};
const bitsOk=id=>{
  const codes=[[7],[15],[23],[31],[0x2F],[9],[0x19],[0x29],[0x39]];
  for(let r=0;r<8;r++)codes.push([4|r<<3],[5|r<<3]);
  if(id==='z80')for(let e=0;e<256;e++)codes.push([0xCB,e]);
  return codes.every(code=>[0,1].every(cin=>{
    const c=new CPU(id,CFG());
    c.power('zero',0);
    Object.assign(c.s,{A:0x96,B:0xFF,C:0x01,D:0x80,E:0x7F,H:0x40,L:0x00,SP:0xC123,F:cin});
    c.mem[0x4000]=0xA5;
    code.forEach((v,i)=>{c.mem[i]=v});
    const R=c.step(),w=R&&work(R,c.z);
    if(!w)return false;
    if(w.to==='Z')return!!(c.s.F&64)===!(w.a>>w.bit&1);
    if(w.to==='HL')return(c.s.H<<8|c.s.L)===w.q&&(c.s.F&1)===w.co;
    const got=w.to===6?c.mem[0x4000]:c.s[RN[w.to]];
    return got===w.q&&(w.k!=='turn'||(c.s.F&1)===w.co);
  }));
};
const selfTestB=selfTest;
selfTest=function(){
  const r=selfTestB();
  r.push(['Z80 board: every wire reaches its pins',wiresOk(true)]);
  r.push(['8085 board: every wire reaches its pins',wiresOk(false)]);
  r.push(['Board: the chip pins are in their real places',
    pin('z',{A11:1,CLK:6,D4:7,D3:8,D5:9,D7:13,D0:14,MREQ:19,IORQ:20,RD:21,WR:22,M1:27,A0:30,A10:40})
    &&pin('i',{INTR:10,INTA:11,D0:12,D7:19,A8:21,A15:28,ALE:30,WR:31,RD:32,'IO/M':34})
    &&pin('ram',{A16:2,A14:3,D0:13,D3:17,CE:22,OE:24,A13:28,WE:29,CE2:30,A15:31})
    &&pin('ppi',{PA3:1,PA0:4,RD:5,CS:6,A1:8,A0:9,PC7:10,PC0:14,PC3:17,PB0:18,PB7:25,D7:27,D0:34,WR:36,PA7:37,PA4:40})
    &&pin('low',{OE:1,D0:2,D7:9,LE:11,Q7:12,Q0:19})]);
  r.push(['Z80: Bit view matches the CPU for every rotate, shift and bit instruction',bitsOk('z80')]);
  r.push(['8085: Bit view matches the CPU',bitsOk('i8085')]);
  return r;
};
}
/* END OF BOARD.JS */
