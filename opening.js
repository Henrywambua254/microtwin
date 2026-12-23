'use strict';
/* MicroTwin opening. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
  const st=document.createElement('style');
  st.textContent=`
#intro{gap:14px;padding:16px}
#bootc{width:min(960px,96vw);aspect-ratio:960/420;display:block}
.ld{width:min(520px,86vw)}
.ld>div:first-child{display:flex;justify-content:space-between;font-weight:600;margin-bottom:4px}
.ldb{height:10px;border:1px solid var(--edge);background:var(--field)}
.ldb div{height:100%;width:0;background:var(--sel)}
#fact{width:min(620px,88vw);min-height:78px;text-align:center;font-size:15px;line-height:1.5}
#fact b{display:block;font-size:12px;color:var(--dim)}`;
  document.head.append(st);
}
const FACTS=[
'The Intel 8085 and the Zilog Z80 both came out in 1976.',
'Federico Faggin led the Z80 design after leaving Intel, where he had worked on the 4004 and 8080.',
'Masatoshi Shima worked on the Intel 4004, the Intel 8080 and the Zilog Z80.',
'The 5 in 8085 points to its single +5 V supply. The older 8080 needed three different voltages.',
'The Z80 was designed to run machine code written for the Intel 8080.',
'The Z80 has about 8,500 transistors and the 8085 about 6,500. A modern processor has billions.',
'The Sinclair ZX Spectrum of 1982 used a Z80 running at 3.5 MHz.',
'The Sinclair ZX80 and ZX81 home computers both used Z80 processors.',
'The original Pac-Man arcade machine ran on a Z80 at about 3 MHz.',
'The Game Boy processor resembles both the 8080 and the Z80, but it is not exactly either one.',
'The TI-83 and TI-84 Plus graphing calculators use Z80 processors.',
'In 2024 Zilog announced the end of its original 40-pin Z80, after nearly 48 years.',
'The TRS-80 Model I, one of the first popular home computers, used a Z80.',
'MSX home computers from many different companies were all built around the Z80.',
'The Sega Master System used a Z80 as its main processor.',
'The Sega Mega Drive had a Z80 as a second processor, mainly for sound.',
'The CP/M operating system could run on the 8080, the 8085 and the Z80.',
'Sojourner, the rover that landed on Mars in 1997, used an 80C85 processor.',
'The TRS-80 Model 100, an early portable computer, used an 80C85.',
'NOP is 00 on both CPUs, so a run of empty memory acts as a long list of NOPs.',
'76H is HALT. By the pattern of the opcodes, it would have been LD (HL),(HL).',
'The 8085 sends data and the low half of the address through the same eight pins. ALE says which is which.',
'The Z80 and the 8085 both come in 40-pin packages.',
'Sixteen address lines can select 65,536 locations, which is exactly 64 KB.',
'One LDIR instruction on the Z80 can copy up to 64 KB of memory.',
'LDIR takes 21 T-states for each byte it copies, except the last, which takes 16.',
'The Z80 has a register called R that helps refresh dynamic memory.',
'Some Z80 games read the R register to get a number that looks random.',
'EXX swaps six Z80 registers with their alternate set in only 4 T-states.',
'Officially, the 8085 added just two instructions to the 8080: RIM and SIM.',
'The 8085 has its own serial pins, SID and SOD, for sending data one bit at a time.',
'The 8085 has ten working opcodes that Intel left out of its official documentation.',
'The arithmetic unit inside the Z80 is only 4 bits wide. It handles each byte in two halves.',
'XOR A clears A using one byte and 4 T-states. LD A,00H needs two bytes and 7 T-states.',
'ADD A,A doubles the accumulator, which is the same as shifting it left by one bit.',
'RST is a subroutine call that fits in a single byte.',
'The 8255 interface chip has 40 pins, the same number as the Z80 and the 8085.',
'The Altair 8800, which helped start the home computer era, used the Intel 8080.',
'The Intel 8086 was planned so that 8080 and 8085 assembly programs could be translated to it.',
'The Intel 4004 of 1971 had about 2,300 transistors.',
'At 4 MHz, one NOP on the Z80 takes exactly one microsecond.',
'The 8085 divides its crystal frequency by two, so a 6 MHz crystal gives a 3 MHz clock.',
'Both CPUs store 16-bit numbers with the low byte first. This order is called little-endian.',
'In 1947, engineers taped a real moth into the logbook of the Harvard Mark II computer after it caused a fault.',
'Space Invaders, released in 1978, ran on an Intel 8080.',
'The original Donkey Kong arcade machine used a Z80.',
'The Osborne 1, an early portable computer from 1981, used a Z80.',
'The Commodore 128 included a Z80 so that it could run CP/M.',
'Microsoft once sold a Z80 card that let the Apple II run CP/M.',
'The Amstrad CPC family of home computers used the Z80.',
'East Germany made its own version of the Z80, called the U880.',
'The Prophet-5 synthesiser used a Z80 to control its sounds.',
'The ColecoVision game console used a Z80.',
'The 8080 needed a two-phase clock. The Z80 works with a single clock signal.',
'7FH + 01H = 80H. In signed arithmetic, that turns +127 into -128.',
'On the Z80, JR takes 12 T-states when it jumps. JP always takes 10, but uses one more byte.',
'DJNZ does the work of DEC B and JP NZ in two bytes instead of four.',
'NMI on the Z80 always jumps to address 0066H.',
'The 8085 has five hardware interrupt inputs: TRAP, RST 7.5, RST 6.5, RST 5.5 and INTR.',
'TRAP is the 8085 interrupt that a program cannot turn off.',
'In ASCII, adding 20H to a capital letter gives the small letter. A is 41H and a is 61H.',
'While the Z80 is halted, it keeps running NOPs inside so that memory refresh continues.',
'One phone photo is often more than 30 times larger than all the memory a Z80 can address.',
'3E 08 loads A with 08H on both CPUs. Only the assembly names differ.',
'IX and IY can each be used as two 8-bit registers, although the early manuals did not say so.',
'The Intel 8155 put RAM, I/O ports and a timer into one chip for 8085 systems.',
'Federico Faggin placed his initials, F.F., on the Intel 4004 chip.',
'Zilog was founded in 1974 by Federico Faggin and Ralph Ungermann.',
'The stack grows downwards on both CPUs, so SP gets smaller with every PUSH.',
'DAA lets a CPU that counts in binary give correct decimal answers.',
'The Intel 8080 came out in 1974, two years before the 8085 and the Z80.',
'Each letter in this opening is drawn from real bytes. 7FH lights all seven dots in a column.'
];
function nextFact(){
  let s={};try{s=JSON.parse(localStorage.getItem('microtwin-facts'))||{}}catch(e){}
  let bag=s.n===FACTS.length&&Array.isArray(s.bag)?s.bag.filter(i=>Number.isInteger(i)&&FACTS[i]):[];
  if(!bag.length){
    bag=FACTS.map((_,i)=>i);
    for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
    if(bag[bag.length-1]===s.last)bag.unshift(bag.pop());
  }
  const i=bag.pop();
  try{localStorage.setItem('microtwin-facts',JSON.stringify({n:FACTS.length,bag,last:i}))}catch(e){}
  return FACTS[i];
}
/* Each byte is one column of dots. The top dot is bit 0. */
const LOGO=[[0x7F,2,12,2,0x7F],[0x41,0x7F,0x41],[0x3E,0x41,0x41,0x41,0x22],[0x7F,9,0x19,0x29,0x46],[0x3E,0x41,0x41,0x41,0x3E],[1,1,0x7F,1,1],[0x3F,0x40,0x38,0x40,0x3F],[0x41,0x7F,0x41],[0x7F,4,8,16,0x7F]]
  .reduce((a,l,i)=>a.concat(i?[0]:[],l),[]);

intro=function(done){
  const E=$('#intro'),still=reduced(),W=960,H=420,LEN=still?6000:10000,T0=700,STEP=155,UP=340,HOLD=140,FLY=380,LAND=UP+HOLD+FLY;
  const root=getComputedStyle(document.documentElement),col=n=>root.getPropertyValue('--'+n).trim(),dark=app.theme==='dark';
  const C={ink:col('ink'),dim:col('dim'),edge:col('edge'),field:col('field'),box:col('box'),lab:col('lab'),sel:col('sel'),cur:col('cur')},TWO=dark?['#7fb8ea','#f0a662']:['#2f6390','#a8551a'];
  E.innerHTML='<canvas id="bootc" aria-hidden="true"></canvas><div class="ld"><div><span id="ldn">Loading</span><span id="ldp">0%</span></div><div class="ldb"><div></div></div></div><div id="fact"><b>Did you know?</b><span></span></div><div class="skip">Press any key or click to skip</div>';
  E.style.display='flex';E.style.opacity=1;
  const cv=$('#bootc'),g=cv.getContext('2d'),bar=E.querySelector('.ldb div'),fact=E.querySelector('#fact span');
  let over=false,start=0,raf=0,shown=0,scale=1;
  const size=()=>{const r=Math.min(devicePixelRatio||1,2);cv.width=Math.max(1,Math.round(cv.clientWidth*r));cv.height=Math.round(cv.width*H/W);scale=cv.width/W};
  const clamp=x=>x<0?0:x>1?1:x,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const text=(s,x,y,f,c,a)=>{g.font=f;g.fillStyle=c;g.textAlign=a||'center';g.fillText(s,x,y)};
  const line=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
  const box=(x,y,w,h,f,s,lw)=>{g.fillStyle=f;g.fillRect(x,y,w,h);g.strokeStyle=s;g.lineWidth=lw||1;g.strokeRect(x,y,w,h)};
  function along(p,u){
    const L=[];let sum=0;for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);L.push(d);sum+=d}
    let d=u*sum;for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const k=L[i]?d/L[i]:0;return[p[i][0]+(p[i+1][0]-p[i][0])*k,p[i][1]+(p[i+1][1]-p[i][1])*k]}d-=L[i]}
    return p[0];
  }
  const MONO='Consolas,Menlo,monospace',CX=[270,690],X0=88,Y0=18,D=16,TAPE=338;
  const path=k=>[[480,TAPE-6],[480,312],[CX[k],312],[CX[k],286]];
  function draw(t){
    g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,W,H);g.globalAlpha=clamp(t/400);
    /* display */
    box(X0-12,Y0-10,LOGO.length*D+24,7*D+20,C.box,C.edge,1);
    LOGO.forEach((b,i)=>{
      const land=T0+i*STEP+LAND,on=t>=land,pop=1+.6*(1-clamp((t-land)/200)),wave=9050+i*9,merged=t>wave,lift=merged?-7*Math.sin(Math.PI*clamp((t-wave)/300)):0;
      for(let r=0;r<7;r++){
        const lit=on&&b>>r&1;
        g.fillStyle=lit?(merged?C.ink:TWO[i%2]):C.lab;g.beginPath();
        g.arc(X0+i*D+D/2,Y0+r*D+D/2+(lit?lift:0),lit?6*pop:4.5,0,Math.PI*2);g.fill();
      }
    });
    if(t>9100){g.globalAlpha=ease((t-9100)/400);text('by Henry Wambua',480,172,'20px "Segoe UI",Tahoma,Arial,sans-serif',C.ink);g.globalAlpha=1}
    /* buses and chips */
    for(const k of[0,1])line(path(k),C.edge,6);
    const flow=-(t/14)%16;g.setLineDash([4,12]);g.lineDashOffset=flow;for(const k of[0,1])line(path(k),TWO[k],2);g.setLineDash([]);
    const n=(t-T0)/STEP;
    for(const k of[0,1]){
      let busy=false,last=null;
      LOGO.forEach((b,i)=>{if(i%2!==k)return;const a=t-(T0+i*STEP);if(a>=UP)last=b;if(a>=UP-40&&a<UP+HOLD)busy=true});
      const x=CX[k]-80,y=196+(busy?1.5:0);
      for(let p=0;p<8;p++){const px=x+13+p*19,hot=busy&&(Math.floor(t/45)+p)%3===0;line([[px,y-9],[px,y]],hot?TWO[k]:C.dim,3);line([[px,y+90],[px,y+99]],hot?TWO[k]:C.dim,3)}
      box(x,y,160,90,busy?C.cur:C.field,TWO[k],3);
      text(k?'8085':'Z80',CX[k],y+42,'600 28px '+MONO,C.ink);
      text(last===null?'waiting':'read '+h2(last)+'H',CX[k],y+70,'15px '+MONO,C.dim);
    }
    /* memory strip */
    text('Memory',12,TAPE+4,'13px "Segoe UI",Tahoma,sans-serif',C.dim,'left');
    g.save();g.beginPath();g.rect(72,TAPE-24,W-84,64);g.clip();
    for(let i=-14;i<LOGO.length+14;i++){
      const x=480+(i-n)*50;if(x<20||x>W+30)continue;
      const real=i>=0&&i<LOGO.length;
      box(x-25,TAPE-16,50,30,real&&i>n?C.field:C.box,C.edge,1);
      text(real?h2(LOGO[i]):'00',x,TAPE+5,'16px '+MONO,real&&i>n?C.ink:C.dim);
      text(h4(0x2050+i),x,TAPE+30,'11px '+MONO,C.dim);
    }
    g.restore();
    g.strokeStyle=C.ink;g.lineWidth=2.5;g.strokeRect(453,TAPE-19,54,36);
    /* clock */
    text('Clock',12,404,'13px "Segoe UI",Tahoma,sans-serif',C.dim,'left');
    g.save();g.beginPath();g.rect(72,384,W-84,30);g.clip();
    const q=[];for(let x=40-(t/16)%40;x<W+40;x+=40)q.push([x,408],[x,390],[x+20,390],[x+20,408]);
    line(q,C.dim,2);g.restore();
    /* bytes on the move */
    LOGO.forEach((b,i)=>{
      const a=t-(T0+i*STEP),k=i%2;if(a<0||a>LAND||(a>=UP&&a<UP+HOLD))return;
      let x,y,w=38,h=22;
      if(a<UP)[x,y]=along(path(k),ease(a/UP));
      else{const u=ease((a-UP-HOLD)/FLY);x=CX[k]+(X0+i*D+D/2-CX[k])*u;y=186+(Y0+3.5*D-186)*u;w=38-26*u;h=22+66*u*u}
      box(x-w/2,y-h/2,w,h,TWO[k],C.field,1);
      if(w>28)text(h2(b),x,y+5,'600 14px '+MONO,dark?'#1a201c':'#fff');
    });
    g.globalAlpha=1;
  }
  function info(t){
    const got=still?LOGO.length:LOGO.filter((_,i)=>t>=T0+i*STEP+LAND).length,p=Math.round(got*100/LOGO.length);
    bar.style.width=p+'%';$('#ldp').textContent=p+'%';$('#ldn').textContent=p===100?'Ready':'Loading';
    const want=t>=5000&&!still?2:1;
    if(shown<want){shown=want;fact.textContent=nextFact();if(!still&&fact.parentNode.animate)fact.parentNode.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})}
  }
  function loop(now){
    if(over)return;if(!start)start=now;const t=now-start;
    draw(still?9999:t);info(t);
    if(t>=LEN)end();else raf=requestAnimationFrame(loop);
  }
  function end(){
    if(over)return;over=true;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);removeEventListener('resize',size);E.onclick=null;
    const fin=()=>{E.style.display='none';E.innerHTML='';done()};
    if(still||!E.animate){fin();return}
    const a=E.animate([{opacity:1},{opacity:0}],{duration:350,fill:'forwards'});a.onfinish=()=>{fin();a.cancel()};
  }
  function key(e){
    if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key))return;
    e.preventDefault();e.stopPropagation();end();
  }
  addEventListener('keydown',key,true);addEventListener('resize',size);E.onclick=end;
  size();raf=requestAnimationFrame(loop);
};
