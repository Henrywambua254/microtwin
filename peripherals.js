'use strict';
/* DAC with a scope, ADC with a slider, 4-digit display and 8253 timer. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const code=s=>s.slice(1).trimEnd(),H=v=>h2(v&255)+'H',count=n=>Math.round(n).toLocaleString('en-GB');
const NONE=[],labOf=c=>c.lab||(c===cpu?app.devs:NONE);
const volts=v=>(v*5/256).toFixed(2)+' V';
const freq=f=>f>=1e6?(f/1e6).toFixed(2)+' MHz':f>=1000?(f/1000).toFixed(2)+' kHz':f.toFixed(1)+' Hz';

/* ===== ADC: OUT starts it, the next port says when it is ready ===== */
const CONV=400,adcKey=d=>'ad'+d.p;
const adcDone=(c,x)=>!!x&&c.s.T>=x.t+CONV;
function adcStart(c,d){
  const x=c.s[adcKey(d)],old=x?(adcDone(c,x)?x.v:x.old):0;
  c.s[adcKey(d)]={t:c.s.T,v:(d.v||0)&255,old};
}
function adcRead(c,d,q){
  const x=c.s[adcKey(d)],done=adcDone(c,x);
  return q===1?(done?1:0):x?(done?x.v:x.old):0;
}

/* ===== 8253 timer =====
   A counter's state never changes in place, so Step back always works.
   base and t give the clocks since the count was written. The count loads on the first clock. */
const ZERO={set:false,cw:0,m:0,rw:3,bcd:0,g:1,n:0,nn:null,go:false,base:0,t:null,off:0,nx:null,pre:1,lo:null,rf:0,lat:null};
const tmKey=d=>'tm'+d.p,timerOf=(c,d)=>c.s[tmKey(d)]||[ZERO,ZERO,ZERO];
const put=(c,d,i,k)=>{const a=timerOf(c,d).slice();a[i]=k;c.s[tmKey(d)]=a};
const external=(d,i)=>((d.x||0)>>i&1)===1,oneShot=k=>k.m===1||k.m===5,cycles=k=>k.m===2||k.m===3;
const clocks=(k,T)=>k.base+(k.t===null?0:T-k.t);
function place(k,T){
  let e=clocks(k,T)-1,n=k.n,off=k.off;
  if(k.nx&&e>=k.nx.k){e-=k.nx.k;n=k.nx.n;off=k.nx.off}
  return{e,n,off};
}
function level(k,T){
  if(!k.set)return 0;
  if(!k.go)return k.m===0?0:1;
  if(cycles(k)&&!k.g)return 1;
  const{e,n,off}=place(k,T);
  if(e<0)return k.pre;
  if(k.m===0||k.m===1)return e>=n?1:0;
  if(k.m===2)return(e+off)%n===n-1?0:1;
  if(k.m===3)return(e+off)%n<Math.ceil(n/2)?1:0;
  return e===n?0:1;
}
function value(k,T){
  const M=k.bcd?10000:65536,{e,n,off}=place(k,T);let c=n;
  if(k.go&&e>=0){
    const i=(e+off)%n,hi=Math.ceil(n/2);
    if(k.m===2)c=n-i;
    else if(k.m===3){const j=i<hi?i:i-hi;c=n%2===0?n-2*j:j===0?n:i<hi?n+1-2*j:n-1-2*j}
    else c=((n-e)%M+M)%M;
  }
  c%=M;
  return k.bcd?(Math.floor(c/1000)<<12)|(Math.floor(c/100)%10<<8)|(Math.floor(c/10)%10<<4)|c%10:c;
}
/* How many times OUT has gone from 0 to 1 since the count started */
function rises(k,T){
  if(!k.set||!k.go)return 0;
  const{e,n,off}=place(k,T);if(e<0)return 0;
  if(k.m===0||k.m===1)return e>=n?1:0;
  if(k.m>3)return e>n?1:0;
  const now=Math.floor((e+off)/n);
  return k.nx&&clocks(k,T)-1>=k.nx.k?Math.floor((k.nx.k+k.off)/k.n)+now:now;
}
function newCount(c,d,i,k,N){
  const T=c.s.T,t=external(d,i)||!k.g?null:T;
  if(oneShot(k))return k.go?{...k,nn:N}:{...k,n:N,nn:N};
  if(!cycles(k))return{...k,n:N,go:true,base:0,t,off:0,nx:null,pre:k.m===0?0:1};
  if(!k.go)return{...k,n:N,go:true,base:0,t,off:0,nx:null,pre:1};
  if(!k.g)return{...k,n:N,nx:null};
  if(k.nx&&clocks(k,T)-1>=k.nx.k)k={...k,n:k.nx.n,off:k.nx.off,base:k.base-k.nx.k,nx:null};
  const e=clocks(k,T)-1;if(e<0)return{...k,n:N,nx:null};
  /* The present cycle finishes first. Mode 3 changes at the next half. */
  const j=(e+k.off)%k.n,hi=Math.ceil(k.n/2);
  return{...k,nx:k.m===3&&j<hi?{k:e+hi-j,n:N,off:Math.ceil(N/2)}:{k:e+k.n-j,n:N,off:0}};
}
function timerWrite(c,d,a,v){
  if(a===3){
    const i=v>>6,rw=v>>4&3;if(i===3)return;
    const k=timerOf(c,d)[i];
    if(rw===0){if(k.set&&k.lat===null)put(c,d,i,{...k,lat:value(k,c.s.T)});return}
    const m=v>>1&7;put(c,d,i,{...ZERO,g:k.g,set:true,cw:v,m:m>5?m-4:m,rw,bcd:v&1});return;
  }
  const k=timerOf(c,d)[a];if(!k.set)return;
  let raw=k.rw===2?v<<8:v;
  if(k.rw===3){
    if(k.lo===null){put(c,d,a,k.m===0?{...k,lo:v,go:false}:{...k,lo:v});return}
    raw=k.lo|v<<8;
  }
  let N=k.bcd?(raw>>12)*1000+(raw>>8&15)*100+(raw>>4&15)*10+(raw&15):raw;
  if(N===0)N=k.bcd?10000:65536;
  put(c,d,a,newCount(c,d,a,{...k,lo:null},N));
}
function timerRead(c,d,a){
  if(a===3)return 255;
  const k=timerOf(c,d)[a];if(!k.set)return 0;
  const v=k.lat===null?value(k,c.s.T):k.lat;
  if(k.rw!==3){if(k.lat!==null)put(c,d,a,{...k,lat:null});return k.rw===1?v&255:v>>8}
  put(c,d,a,k.rf?{...k,rf:0,lat:null}:{...k,rf:1});
  return k.rf?v>>8:v&255;
}
function setGate(c,d,i,g){
  const k=timerOf(c,d)[i],T=c.s.T,t=external(d,i)?null:T;if(k.g===g)return;
  let x={...k,g};
  if(oneShot(k)){if(g&&k.nn!==null)x={...x,go:true,n:k.nn,base:0,t,off:0,nx:null,pre:k.m===1?level(k,T):1}}
  else if(k.go){
    if(!g)x={...x,base:clocks(k,T),t:null};
    else if(cycles(k))x={...x,n:k.nx?k.nx.n:k.n,base:0,t,off:0,nx:null,pre:1};
    else x={...x,t};
  }
  put(c,d,i,x);
}
function pulse(c,d,i){
  const k=timerOf(c,d)[i],T=c.s.T;if(!external(d,i)||!k.go||!oneShot(k)&&!k.g)return;
  const x={...k,base:k.base+1};put(c,d,i,x);
  if(d.i&&i===0&&rises(x,T)>rises(k,T))c.s.pend|=2;
}
function setClock(c,d,i,ext){
  const k=timerOf(c,d)[i],T=c.s.T,base=clocks(k,T);
  d.x=ext?(d.x||0)|1<<i:(d.x||0)&~(1<<i);
  if(k.go)put(c,d,i,{...k,base,t:ext||!oneShot(k)&&!k.g?null:T});
}

/* ===== Connect the devices to the processor ===== */
const SPAN={dac:1,adc:2,mux:2,timer:4};
const outputP=CPU.prototype.output;
CPU.prototype.output=function(p,v,...a){
  const n=this.outs.length,r=outputP.call(this,p,v,...a),T=this.s.T;
  for(let i=n;i<this.outs.length;i++)this.outs[i].t=T;
  for(const d of labOf(this)){
    const q=p-d.p&255;
    if(d.t==='adc'){if(q===0)adcStart(this,d)}
    else if(d.t==='timer'&&q<4)timerWrite(this,d,q,v&255);
  }
  /* Long runs: forget old outputs that only the scope and the 4-digit display used */
  if(this.outs.length>(this.trimAt||400000)){
    const L=labOf(this),keep=this.outs.length-100000;
    const drop=new Set(L.flatMap(d=>d.t==='dac'?[d.p]:d.t==='mux'?[d.p,d.p+1&255]:[]));
    for(const d of L)if(!SPAN[d.t])for(const q of portsOf(d))drop.delete(q);
    this.outs=this.outs.filter((o,i)=>i>=keep||!drop.has(o[0]));this.trimAt=this.outs.length+300000;
  }
  return r;
};
const inputP=CPU.prototype.input;
CPU.prototype.input=function(p,...a){
  for(const d of labOf(this)){
    const q=p-d.p&255;
    if(d.t==='adc'&&q<2)this.ports[p]=adcRead(this,d,q);
    else if(d.t==='timer'&&q<4)this.ports[p]=timerRead(this,d,q);
  }
  return inputP.call(this,p,...a);
};
/* Interrupts: INT on the Z80, RST 7.5 on the 8085 */
const clockToP=CPU.prototype.clockTo;
CPU.prototype.clockTo=function(...a){
  const T=this.s.T,r=clockToP.apply(this,a),s=this.s;
  for(const d of labOf(this))if(d.i){
    if(d.t==='adc'){const x=s[adcKey(d)];if(x&&x.t+CONV>T&&x.t+CONV<=s.T)s.pend|=2}
    else if(d.t==='timer'){const k=timerOf(this,d)[0];if(k.go&&k.t!==null&&rises(k,s.T)>rises(k,T))s.pend|=2}
  }
  return r;
};
const forwardP=CPU.prototype.forward;
CPU.prototype.forward=function(...a){
  const T=this.s.T,n=this.outs.length,r=forwardP.apply(this,a);
  for(let i=n;i<this.outs.length;i++)this.outs[i].t=T;
  return r;
};

/* ===== What the scope and the 4-digit display show ===== */
function wave(c,p,W){
  const T=c.s.T,from=Math.max(0,T-W),a=[],low=Math.max(0,c.outs.length-20000);let first=null,i=c.outs.length-1;
  for(;i>=low;i--){
    const o=c.outs[i];if(o[0]!==p||o.blocked||o.t===undefined)continue;
    if(o.t<from){first=o[1];break}
    a.push([o.t,o[1]]);
  }
  a.reverse();
  if(first===null)first=low===0?0:a.length?a[0][1]:c.ports[p];
  return{from,to:from+W,end:T,first,a};
}
function measure(w){
  if(w.a.length<3)return null;
  let lo=255,hi=0,prev=w.first;for(const[,v]of w.a){lo=Math.min(lo,v);hi=Math.max(hi,v)}
  if(lo===hi)return null;
  const mid=(lo+hi)/2,up=[];
  for(const[t,v]of w.a){if(prev<mid&&v>=mid)up.push(t);prev=v}
  return{lo,hi,period:up.length>2?(up[up.length-1]-up[0])/(up.length-1):null};
}
function scan(c,p,keep){
  const T=c.s.T,from=T-keep,ev=[];let seg=null,sel=null,left=20000;
  for(let i=c.outs.length-1;i>=0&&left-->0&&(seg===null||sel===null);i--){
    const o=c.outs[i],q=o[0]-p&255;if(q>1||o.blocked||o.t===undefined)continue;
    if(o.t>=from)ev.push([o.t,q,o[1]]);
    else if(q===0){if(seg===null)seg=o[1]}
    else if(sel===null)sel=o[1];
  }
  seg=seg||0;sel=sel||0;ev.reverse();ev.push([T,2,0]);
  const D=[0,1,2,3].map(()=>({v:0,best:-1,end:-1}));let t=Math.max(from,0);
  for(const[x,q,v]of ev){
    if(x>t){
      D.forEach((d,b)=>{
        if(!(sel>>b&1))return;
        if(d.end!==t)d.best=-1;
        if(x-t>d.best){d.best=x-t;d.v=seg}
        d.end=x;
      });
      t=x;
    }
    if(q===0)seg=v;else if(q===1)sel=v;
  }
  return D.map((d,b)=>sel>>b&1?{v:seg,now:true}:{v:d.end<0?0:d.v,now:false});
}

/* ===== The Lab cards ===== */
const colour=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#444';
const SPANS=[2000,5000,20000,50000,200000];
DEV.dac={n:'DAC and scope',
  h:(d,i)=>`<canvas class="scope" width="600" height="260" role="img" aria-label="Output voltage against time"></canvas><p class="pt"></p>
    <div class="row"><label>Time across <select data-set="dacw:${i}">${SPANS.map(w=>`<option value="${w}"${w===(d.w||20000)?' selected':''}>${count(w)} T-states</option>`).join('')}</select></label></div>
    <p class="dim">00H is 0 V. FFH is 4.98 V.</p>`,
  u:(d,e)=>{
    const c=e.querySelector('.scope'),g=c&&c.getContext('2d'),w=wave(cpu,d.p,d.w||20000),m=measure(w);if(!g)return;
    const X=c.width,Y=c.height,x=t=>58+(t-w.from)/(w.to-w.from)*(X-66),y=v=>Y-20-v/256*(Y-40);
    g.clearRect(0,0,X,Y);g.font='20px sans-serif';g.fillStyle=colour('--dim');g.strokeStyle=colour('--edge');g.lineWidth=1;
    for(const[v,n]of[[0,'0 V'],[128,'2.5 V'],[256,'5 V']]){g.beginPath();g.moveTo(58,y(v));g.lineTo(X-8,y(v));g.stroke();g.fillText(n,4,y(v)+6)}
    let v=w.first;g.strokeStyle=colour('--on');g.lineWidth=3;g.beginPath();g.moveTo(x(w.from),y(v));
    for(const[t,n]of w.a){g.lineTo(x(t),y(v));g.lineTo(x(t),y(n));v=n}
    g.lineTo(x(Math.min(w.end,w.to)),y(v));g.stroke();
    e.querySelector('.pt').textContent=`Now ${volts(v)}.`+(m?` From ${volts(m.lo)} to ${volts(m.hi)}.`:'')+(m&&m.period?` One cycle takes ${count(m.period)} T-states, which is ${freq(mhz()*1e6/m.period)}.`:'');
  }};
DEV.adc={n:'ADC with slider',
  h:(d,i)=>`<label>Input voltage <b class="mono av"></b><input type="range" class="ana" min="0" max="255" value="${d.v||0}" data-ana="${i}" data-set="anasave:${i}"></label><p class="pt"></p>
    <label><input type="checkbox" data-set="devirq:${i}"${d.i?' checked':''}> Interrupt when ready</label>
    <p class="dim">OUT to this port starts a conversion. The next port reads 01H when it is ready. Then read this port.</p>`,
  u:(d,e)=>{
    const x=cpu.s[adcKey(d)],v=d.v||0;
    e.querySelector('.av').textContent=`${volts(v)} = ${H(v)}`;
    e.querySelector('.pt').textContent=!x?'Not started.':adcDone(cpu,x)?`Ready. The result is ${H(x.v)}.`:'Converting. It takes 400 T-states.';
  }};
const SEG=['M10 6H30','M33 9V29','M33 35V55','M10 58H30','M7 35V55','M7 9V29','M10 32H30','M42 58h.01'];
DEV.mux={n:'4-digit display',
  h:()=>`<div class="mux">${[3,2,1,0].map(b=>`<svg viewBox="0 0 48 74" data-b="${b}" aria-hidden="true">${SEG.map(p=>`<path d="${p}"/>`).join('')}<circle cx="20" cy="69" r="3"/></svg>`).join('')}</div>
    <p class="dim">This port: segments. Next port: digits, from bit 3 on the left to bit 0 on the right. The dot shows which digit is on now.</p>`,
  u:(d,e)=>{
    const D=scan(cpu,d.p,20000*mhz());
    for(const s of e.querySelectorAll('.mux svg')){
      const x=D[+s.dataset.b];
      s.querySelectorAll('path').forEach((p,b)=>p.classList.toggle('lit7',(x.v>>b&1)===1));
      s.querySelector('circle').classList.toggle('lit7',x.now);
    }
  }};
const RW=['','low byte only','high byte only','low byte then high byte'];
const MODES=['Interrupt at zero','One-shot','Rate generator','Square wave','Strobe after loading','Strobe after GATE'];
DEV.timer={n:'8253 timer',
  h:(d,i)=>[0,1,2].map(c=>`<div class="tmc" data-c="${c}"><b>Counter ${c}</b> <span class="mono to"></span><p class="pt"></p>
    <div class="row"><label>Clock <select data-set="tmclk:${i}.${c}"><option value="0">Processor</option><option value="1"${external(d,c)?' selected':''}>Button</option></select></label>
    <button type="button" data-act="tmgate:${i}:${c}"></button><button type="button" data-act="tmpulse:${i}:${c}">Pulse</button></div></div>`).join('')+
    `<label><input type="checkbox" data-set="devirq:${i}"${d.i?' checked':''}> Interrupt when OUT 0 goes to 1</label>
    <p class="dim">Three ports hold counters 0, 1 and 2. The fourth takes the control word.</p>`,
  u:(d,e)=>{
    const T=cpu.s.T;
    for(const box of e.querySelectorAll('.tmc')){
      const c=+box.dataset.c,k=timerOf(cpu,d)[c],[g,p]=box.querySelectorAll('button'),ext=external(d,c);
      box.querySelector('.to').textContent=k.set?`OUT ${c} = ${level(k,T)}`:'';
      g.textContent=`GATE = ${k.g}`;g.setAttribute('aria-pressed',String(k.g===1));p.hidden=!ext;
      let t='Waiting for a control word.';
      if(k.set){
        const at=place(k,T),now=value(k,T);
        t=`${H(k.cw)}: mode ${k.m}, ${MODES[k.m].toLowerCase()}, ${RW[k.rw]}, ${k.bcd?'BCD':'binary'}. `;
        t+=oneShot(k)&&!k.go?(k.nn===null?'Waiting for a count.':'Waiting for GATE to go from 0 to 1.'):!k.go?'Waiting for a count.':`Count ${count(at.n)}, now ${k.bcd?h4(now)+' in BCD':count(now)}.`;
        if(cycles(k)&&k.go)t+=at.n<2?' A count of 1 is not allowed in this mode.':!k.g?' Stopped by GATE.':ext?'':` Output: ${freq(mhz()*1e6/at.n)}.`;
      }
      box.querySelector('.pt').textContent=t;
    }
  }};

SET.dacw=(v,el,i)=>{app.devs[+i].w=+v;store();drawLab()};
SET.anasave=()=>store();
SET.devirq=(v,el,i)=>{app.devs[+i].i=el.checked?1:0;store()};
SET.tmclk=(v,el,x)=>{const[i,c]=x.split('.').map(Number);setClock(cpu,app.devs[i],c,v==='1');store();drawLab()};
ACT.tmgate=(i,c)=>{const d=app.devs[+i];setGate(cpu,d,+c,timerOf(cpu,d)[+c].g?0:1);drawLab()};
ACT.tmpulse=(i,c)=>{pulse(cpu,app.devs[+i],+c);drawLab()};
document.addEventListener('input',e=>{
  const i=e.target.dataset&&e.target.dataset.ana;if(i===undefined)return;
  const d=app.devs[+i];if(d){d.v=+e.target.value;drawLab()}
});

/* ===== Ports: some of these devices use more than one ===== */
const portsOf=d=>SPAN[d.t]?Array.from({length:SPAN[d.t]},(x,i)=>d.p+i&255):d.t==='console'?[d.p,Number.isInteger(d.q)?d.q:0]:d.t==='lcd'?[d.p,d.p+1&255]:[d.p];
const freePort=(devs,n,taken=[])=>{
  const used=new Set([...taken,...devs.flatMap(portsOf)]);
  for(let p=0;p+n<=256;p++)if(Array.from({length:n},(x,i)=>p+i).every(q=>!used.has(q)))return p;
  return 0;
};
const addP=ACT.devadd;
ACT.devadd=(...a)=>{
  const n=app.devs.length,r=addP(...a),d=app.devs[n];
  if(d&&SPAN[d.t]){
    const b=app.cfg.ppiBase||0;
    d.p=freePort(app.devs.slice(0,n),SPAN[d.t],app.cfg.ppi?[b,b+1,b+2,b+3]:[]);store();buildLab();drawLab();
  }
  return r;
};
const buildLabP=buildLab;
buildLab=function(...a){
  const r=buildLabP(...a);
  for(const f of $$('#ws-lab .dev')){
    const i=+f.dataset.i,d=app.devs[i];if(!d||f.querySelector('.clash'))continue;
    const mine=portsOf(d),same=app.devs.filter((x,j)=>j!==i&&(SPAN[x.t]||SPAN[d.t])&&portsOf(x).some(p=>mine.includes(p)));
    if(same.length)f.insertAdjacentHTML('beforeend',`<p class="clash">Shares a port with ${esc([...new Set(same.map(x=>DEV[x.t].n))].join(' and '))}. Change one of them unless you meant this.</p>`);
  }
  return r;
};

/* ===== One example for each device ===== */
const NEW=[
{n:'Draw waves with a DAC',z80:code(`
; Draw waves with a DAC
; Learn: numbers become voltages, and loops become waves
; Uses: DAC and scope 00H, Switches 01H
        ORG 2000H
start:  LD SP,2200H   ; CALL needs a stack
wave:   IN A,(01H)
        AND 01H       ; look at switch 0 only
        JR NZ,square
        LD A,00H      ; switch off: triangle
up:     OUT (00H),A
        ADD A,05H     ; a little higher
        JR NC,up      ; carry means we passed FFH
        LD A,0FAH
down:   OUT (00H),A
        SUB 05H       ; a little lower
        JR NZ,down
        JR wave
square: LD A,0FFH     ; switch on: square
        OUT (00H),A   ; high
        CALL wait
        XOR A
        OUT (00H),A   ; low
        CALL wait
        JR wave
wait:   LD B,64H      ; a larger number gives a slower wave
hold:   DEC B
        JR NZ,hold
        RET
; Try: make a sawtooth by removing the way down.
`),i8085:code(`
; Draw waves with a DAC
; Learn: numbers become voltages, and loops become waves
; Uses: DAC and scope 00H, Switches 01H
        ORG 2000H
start:  LXI SP,2200H  ; CALL needs a stack
wave:   IN 01H
        ANI 01H       ; look at switch 0 only
        JNZ square
        MVI A,00H     ; switch off: triangle
up:     OUT 00H
        ADI 05H       ; a little higher
        JNC up        ; carry means we passed FFH
        MVI A,0FAH
down:   OUT 00H
        SUI 05H       ; a little lower
        JNZ down
        JMP wave
square: MVI A,0FFH    ; switch on: square
        OUT 00H       ; high
        CALL wait
        XRA A
        OUT 00H       ; low
        CALL wait
        JMP wave
wait:   MVI B,64H     ; a larger number gives a slower wave
hold:   DCR B
        JNZ hold
        RET
; Try: make a sawtooth by removing the way down.
`)},
{n:'Read a sensor with an ADC',z80:code(`
; Read a sensor and warn when it is too high
; Learn: start a conversion, wait for it, then read it
; Uses: ADC 00H and 01H, LEDs 04H, Traffic lights 05H
        ORG 2000H
start:  OUT (00H),A   ; any value starts a conversion
ready:  IN A,(01H)
        AND 01H       ; bit 0 is 1 when it is ready
        JR Z,ready
        IN A,(00H)    ; read the result
        OUT (04H),A   ; show it on the LEDs
        CP 0C0H       ; the limit is 3.75 V
        LD A,04H      ; green, and the flags stay the same
        JR C,light
        LD A,01H      ; red: at the limit or above
light:  OUT (05H),A
        JR start
; Try: light amber between 80H and the limit.
`),i8085:code(`
; Read a sensor and warn when it is too high
; Learn: start a conversion, wait for it, then read it
; Uses: ADC 00H and 01H, LEDs 04H, Traffic lights 05H
        ORG 2000H
start:  OUT 00H       ; any value starts a conversion
ready:  IN 01H
        ANI 01H       ; bit 0 is 1 when it is ready
        JZ ready
        IN 00H        ; read the result
        OUT 04H       ; show it on the LEDs
        CPI 0C0H      ; the limit is 3.75 V
        MVI A,04H     ; green, and the flags stay the same
        JC light
        MVI A,01H     ; red: at the limit or above
light:  OUT 05H
        JMP start
; Try: light amber between 80H and the limit.
`)},
{n:'Show four digits by scanning',z80:code(`
; Show 1234 by lighting one digit at a time
; Learn: scanning a display faster than the eye can see
; Uses: 4-digit display, segments 00H and digits 01H
        ORG 2000H
start:  LD HL,digits  ; the left digit comes first
        LD C,08H      ; bit 3 is the left digit
next:   XOR A
        OUT (01H),A   ; all digits off while we change
        LD A,(HL)
        OUT (00H),A   ; the new pattern
        LD A,C
        OUT (01H),A   ; one digit on
        LD B,40H      ; keep it on for a moment
hold:   DEC B
        JR NZ,hold
        INC HL
        LD A,C
        RRCA          ; move to the next digit
        LD C,A
        JR NC,next    ; carry means all four are done
        JR start
digits: DB 06H,5BH,4FH,66H
; Try: show the year, or count upwards.
`),i8085:code(`
; Show 1234 by lighting one digit at a time
; Learn: scanning a display faster than the eye can see
; Uses: 4-digit display, segments 00H and digits 01H
        ORG 2000H
start:  LXI H,digits  ; the left digit comes first
        MVI C,08H     ; bit 3 is the left digit
next:   XRA A
        OUT 01H       ; all digits off while we change
        MOV A,M
        OUT 00H       ; the new pattern
        MOV A,C
        OUT 01H       ; one digit on
        MVI B,40H     ; keep it on for a moment
hold:   DCR B
        JNZ hold
        INX H
        MOV A,C
        RRC           ; move to the next digit
        MOV C,A
        JNC next      ; carry means all four are done
        JMP start
digits: DB 06H,5BH,4FH,66H
; Try: show the year, or count upwards.
`)},
{n:'Interrupts from an 8253 timer',z80:code(`
; Count with interrupts from an 8253 timer
; Learn: control word, two-byte count and a timed interrupt
; Uses: 8253 timer 00H to 03H, 7-segment display 04H
        ORG 2000H
start:  LD SP,2200H   ; interrupts need a stack
        LD A,36H      ; counter 0, two bytes, mode 3
        OUT (03H),A   ; the control word goes first
        LD A,10H      ; the count is 2710H, or 10,000
        OUT (00H),A   ; low byte
        LD A,27H
        OUT (00H),A   ; high byte starts the counter
        LD C,00H      ; C holds the digit
        IM 1          ; INT goes to 0038H
        EI
wait:   HALT          ; sleep until the timer calls
        JR wait
        ORG 0038H
        LD A,C
        INC A
        CP 0AH
        JR NZ,keep
        XOR A         ; 0 comes after 9
keep:   LD C,A
        LD HL,codes
        LD B,00H
        ADD HL,BC     ; codes + digit
        LD A,(HL)
        OUT (04H),A
        EI            ; allow the next interrupt
        RET
codes:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: change the count to 5,000 and see what happens.
`),i8085:code(`
; Count with interrupts from an 8253 timer
; Learn: control word, two-byte count and a timed interrupt
; Uses: 8253 timer 00H to 03H, 7-segment display 04H
        ORG 2000H
start:  LXI SP,2200H  ; interrupts need a stack
        MVI A,36H     ; counter 0, two bytes, mode 3
        OUT 03H       ; the control word goes first
        MVI A,10H     ; the count is 2710H, or 10,000
        OUT 00H       ; low byte
        MVI A,27H
        OUT 00H       ; high byte starts the counter
        MVI C,00H     ; C holds the digit
        MVI A,1BH     ; allow RST 7.5 only
        SIM
        EI
wait:   HLT           ; sleep until the timer calls
        JMP wait
        ORG 003CH
        MOV A,C
        INR A
        CPI 0AH
        JNZ keep
        XRA A         ; 0 comes after 9
keep:   MOV C,A
        LXI H,codes
        MVI B,00H
        DAD B         ; codes + digit
        MOV A,M
        OUT 04H
        EI            ; allow the next interrupt
        RET
codes:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: change the count to 5,000 and see what happens.
`)}];
if(window.GUIDES){
  const{INFO,G,known,sign}=window.GUIDES,FAST=3;
  /* These go before the last eight examples, because the self-test in guide.js checks those */
  const at=EX.findIndex(e=>e.n==='Largest of five numbers');EX.splice(at<0?EX.length:at,0,...NEW);
  Object.assign(INFO,{
    'Draw waves with a DAC':G('Sends numbers to a DAC so that they draw a wave.','Press Run and watch the triangle. Then press switch 0.','The switch changes the triangle into a square wave. The card shows the frequency. It runs until you press Pause.',[{t:'dac',p:0},{t:'switches',p:1}],FAST),
    'Read a sensor with an ADC':G('Reads a voltage and warns when it is too high.','Press Run, then move the slider slowly to the right.','The LEDs show the reading. The light turns red at 3.75 V, which is C0H. It runs until you press Pause.',[{t:'adc',p:0},{t:'leds',p:4},{t:'traffic',p:5}],FAST),
    'Show four digits by scanning':G('Shows 1234 while lighting only one digit at a time.','Press Run. Then change Speed to Normal and watch the dot.','The dot marks the digit that is really on. Fast scanning makes all four look lit. It runs until you press Pause.',[{t:'mux',p:0}],FAST),
    'Interrupts from an 8253 timer':G('A timer interrupts the processor every 10,000 clocks. Each interrupt adds 1 to the display.','Press Run and watch the digit change.','36H sets counter 0 to mode 3. The main program only sleeps, and the timer wakes it. It runs until you press Pause.',[{t:'timer',p:0,i:1},{t:'seg',p:4}],FAST)
  });
  for(const e of NEW)known.add(sign(INFO[e.n].devs));
}

const css=document.createElement('style');
css.textContent=`
.dev .scope{display:block;width:100%;height:auto;box-sizing:border-box;background:var(--field);border:1px solid var(--edge)}
.dev .pt{margin:6px 0;font-size:13px}.dev .dim{margin:6px 0 0;font-size:12px}
.dev .ana{display:block;width:100%;margin:8px 0}
.mux{display:flex;gap:4px;max-width:260px}.mux svg{flex:1;min-width:0}
.mux path{fill:none;stroke:var(--edge);stroke-opacity:.45;stroke-width:5;stroke-linecap:round}
.mux path.lit7{stroke:#d32f2f;stroke-opacity:1}.mux circle{fill:none}.mux circle.lit7{fill:#d32f2f}
.tmc{padding:6px 0;border-bottom:1px solid var(--edge);margin-bottom:6px}.tmc .to{margin-left:8px}
.tmc [hidden]{display:none}
`;
document.head.append(css);
if(app.ws==='lab'){buildLab();drawLab()}

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  const start=(name,id,lab,ports={})=>{
    const a=assemble(NEW.find(e=>e.n===name)[id],id),c=new CPU(id,CFG());if(a.errs.length)throw new Error(name);
    c.lab=lab;for(const L of a.lines)L.bytes.forEach((b,k)=>{c.mem[L.addr+k]=b});
    c.power('zero',a.start);for(const p in ports)c.ports[p]=ports[p];return c;
  };
  const spin=(c,n)=>{while(n-->0){if(c.s.halted&&!c.irq())c.clockTo(4);else if(!c.step())break}return c};
  const sent=(c,p)=>c.outs.filter(o=>o[0]===p),values=(c,p)=>sent(c,p).map(o=>o[1]);
  const chip=()=>({c:{s:{T:0,pend:0}},d:{t:'timer',p:0,x:0}});
  const load=(c,d,cw,n)=>{timerWrite(c,d,3,cw);timerWrite(c,d,0,n&255);timerWrite(c,d,0,n>>8)};
  const see=(c,d)=>{const k=timerOf(c,d)[0];return[value(k,c.s.T),level(k,c.s.T)]};
  /* A second 8253 that counts one clock at a time */
  const slow=(m,n,len)=>{
    const o=[];let ce=0,q=m===0?0:1,first=true,done=false;
    for(let e=1;e<=len;e++){
      if(e===1){ce=n;if(m===1)q=0}
      else if(m===3){ce-=n%2&&first?(q?1:3):2;first=false;if(ce<=0){q^=1;ce=n;first=true}}
      else if(m===2)ce=ce===1?n:ce-1;
      else ce=ce-1&65535;
      if(m<2&&ce===0)q=1;
      if(m===2)q=ce===1?0:1;
      if(m>3){q=ce===0&&!done?0:1;if(ce===0)done=true}
      o.push([ce,q]);
    }
    return o;
  };
  for(let m=0;m<6;m++)ok(`8253: mode ${m} matches a clock-by-clock model`,()=>{
    for(let n=2;n<=12;n++){
      const{c,d}=chip(),R=slow(m,n,60);let up=0,last=m===0?0:1;
      if(m===1||m===5)setGate(c,d,0,0);
      load(c,d,0x30|m<<1,n);
      if(m===1||m===5)setGate(c,d,0,1);
      for(let e=1;e<=60;e++){
        c.s.T=e;const[v,q]=see(c,d);
        if(v!==R[e-1][0]||q!==R[e-1][1])return false;
        if(q&&!last)up++;last=q;
        if(rises(timerOf(c,d)[0],e)!==up)return false;
      }
    }
    return true;
  });
  ok('8253: a new count waits for the right moment',()=>{
    const a=chip(),b=chip(),p=[],q=[];
    load(a.c,a.d,0x36,4);a.c.s.T=1;timerWrite(a.c,a.d,0,6);timerWrite(a.c,a.d,0,0);
    for(let T=1;T<=11;T++){a.c.s.T=T;p.push(see(a.c,a.d)[1])}
    load(b.c,b.d,0x34,4);b.c.s.T=2;timerWrite(b.c,b.d,0,6);timerWrite(b.c,b.d,0,0);
    for(let T=1;T<=16;T++)if(T>=2){b.c.s.T=T;if(!see(b.c,b.d)[1])q.push(T-1)}
    return p.join('')==='11000111000'&&q.join()==='3,9,15';
  });
  ok('8253: GATE, latch, BCD and button clock work',()=>{
    const a=chip();load(a.c,a.d,0x30,5);a.c.s.T=3;setGate(a.c,a.d,0,0);a.c.s.T=10;const held=see(a.c,a.d).join();setGate(a.c,a.d,0,1);a.c.s.T=13;
    if(held!=='3,0'||see(a.c,a.d).join()!=='0,1')return false;
    const b=chip();load(b.c,b.d,0x30,1000);b.c.s.T=101;timerWrite(b.c,b.d,3,0);b.c.s.T=200;
    if(timerRead(b.c,b.d,0)!==0x84||timerRead(b.c,b.d,0)!==3||timerRead(b.c,b.d,0)!==(801&255))return false;
    const e=chip();load(e.c,e.d,0x31,0x100);e.c.s.T=2;if(see(e.c,e.d)[0]!==0x99)return false;
    const f=chip();f.d.x=1;f.d.i=1;load(f.c,f.d,0x30,3);f.c.s.T=500;
    for(let i=0;i<3;i++)pulse(f.c,f.d,0);
    if(see(f.c,f.d).join()!=='1,0'||f.c.s.pend)return false;
    pulse(f.c,f.d,0);return see(f.c,f.d).join()==='0,1'&&f.c.s.pend===2;
  });
  ok('Lab: new devices get ports that are free',()=>freePort([{t:'leds',p:0},{t:'switches',p:1}],4)===2&&freePort([{t:'timer',p:0},{t:'adc',p:5}],2)===7&&freePort([],4,[0,1,2,3])===4);
  const DIG=[0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F];
  for(const id of['z80','i8085']){
    const n=CHIPS[id].name;
    ok(`${n}: DAC draws the triangle and the square wave`,()=>{
      const a=spin(start('Draw waves with a DAC',id,[{t:'dac',p:0}]),2000),b=spin(start('Draw waves with a DAC',id,[{t:'dac',p:0}],{1:1}),3000);
      const want=[...Array.from({length:52},(x,i)=>i*5),...Array.from({length:50},(x,i)=>250-i*5)],v=values(a,0);
      const t=sent(b,0).filter(o=>o[1]===255).map(o=>o.t),m=measure(wave(b,0,b.s.T));
      return v.length>204&&v.slice(0,204).every((x,i)=>x===want[i%102])&&values(b,0).every((x,i)=>x===(i%2?0:255))&&m.lo===0&&m.hi===255&&m.period===t[1]-t[0];
    });
    ok(`${n}: ADC waits, reads and warns at the limit`,()=>[0,1,191,192,255].every(v=>{
      const c=spin(start('Read a sensor with an ADC',id,[{t:'adc',p:0,v}]),400),a=sent(c,4),b=values(c,5);
      return a.length>2&&a.every(o=>o[1]===v)&&b.every(x=>x===(v<192?4:1))&&a[0].t>=CONV;
    }));
    ok(`${n}: ADC interrupt arrives when the result is ready`,()=>{
      const c=new CPU(id,CFG()),d={t:'adc',p:0,v:77,i:1};c.lab=[d];c.power('zero',0);adcStart(c,d);
      c.clockTo(CONV-1);const early=c.s.pend&2||adcRead(c,d,1);c.clockTo(1);
      return!early&&(c.s.pend&2)===2&&adcRead(c,d,1)===1&&adcRead(c,d,0)===77;
    });
    ok(`${n}: 4-digit display shows 1234, one digit at a time`,()=>{
      const c=spin(start('Show four digits by scanning',id,[{t:'mux',p:0}]),1500),D=scan(c,0,80000);
      return[1,2,3,4].every((x,i)=>D[3-i].v===DIG[x])&&D.filter(x=>x.now).length<2&&values(c,1).every(x=>[0,1,2,4,8].includes(x));
    });
    ok(`${n}: 8253 interrupts every 10,000 clocks`,()=>{
      const c=spin(start('Interrupts from an 8253 timer',id,[{t:'timer',p:0,i:1}]),32000),o=sent(c,4).slice(0,10);
      return o.length===10&&o.every((x,i)=>x[1]===DIG[(i+1)%10]&&(!i||Math.abs(x.t-o[i-1].t-10000)<=24));
    });
    ok(`${n}: Step back and forward keep the new devices correct`,()=>{
      const c=spin(start('Interrupts from an 8253 timer',id,[{t:'timer',p:0,i:1}]),9),look=()=>JSON.stringify([c.s.T,timerOf(c,c.lab[0]),c.outs.map(o=>[o[0],o[1],o.t])]),was=look();
      for(let i=0;i<9;i++)c.back();
      const empty=timerOf(c,c.lab[0]).every(k=>!k.set)&&!c.outs.length;
      for(let i=0;i<9;i++)c.forward();
      return empty&&timerOf(c,c.lab[0])[0].n===10000&&look()===was;
    });
  }
  ok('Examples: the four new devices have examples and guides',()=>!!window.GUIDES&&NEW.every(e=>EX.includes(e)&&window.GUIDES.INFO[e.n]));
  return out;
};
}
/* END OF PERIPHERALS.JS */
