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
/* Two chips pass a byte and move together as loading finishes */
FACTS[FACTS.length-1]='The bytes moving between the chips in this opening are a real program that adds 08H and 05H.';
{
  const st=document.createElement('style');
  st.textContent=`
.op{width:min(760px,92vw);display:flex;flex-direction:column;align-items:center;text-align:center}
#stage{width:100%;height:auto;overflow:visible}
#stage .c{fill:var(--box);stroke:var(--ink);stroke-width:3}
#stage .p{stroke:var(--ink);stroke-width:3;fill:none}
#stage .b{fill:var(--sel);stroke:none}
#stage text{fill:var(--ink);text-anchor:middle;font:600 24px Consolas,Menlo,monospace}
#stage #byt text{font-size:18px}
.op .nm{font-size:clamp(38px,6vw,58px);font-weight:600;letter-spacing:-1px;line-height:1.1;margin-top:34px}
.op .byl{font-size:16px;color:var(--dim);margin-top:4px}
.op .ln{width:min(320px,70vw);height:3px;background:var(--edge);margin-top:34px}
.op .ln div{height:100%;width:0;background:var(--ink)}
.op .pc{font-size:13px;color:var(--dim);margin-top:8px}
.op .ft{font-size:17px;line-height:1.5;max-width:560px;min-height:78px;margin-top:40px}`;
  document.head.append(st);
}
intro=function(done){
  const E=$('#intro'),still=!openingOn(),LEN=still?6000:10000,HALF=52,JOIN=8400;
  const chip=(id,n,s)=>`<g id="${id}"><path class="p" d="M${s*HALF} -26h${s*12}M${s*HALF} 0h${s*12}M${s*HALF} 26h${s*12}"/><rect class="c" x="-52" y="-52" width="104" height="104" rx="4"/><text y="8">${n}</text></g>`;
  E.innerHTML=`<div class="op"><svg id="stage" viewBox="-380 -75 760 150" aria-hidden="true"><g id="all"><path id="wire" class="p"/><g id="byt"><rect class="b" x="-26" y="-17" width="52" height="34" rx="3"/><text y="6"></text></g>${chip('cA','Z80',-1)}${chip('cB','8085',1)}</g></svg><div class="nm">MicroTwin</div><div class="byl">by Henry Wambua</div><div class="ln"><div></div></div><div class="pc">Loading 0%</div><div class="ft"></div></div><div class="skip">Press any key or click to skip</div>`;
  E.style.display='flex';E.style.opacity=1;
  const q=s=>E.querySelector(s),all=q('#all'),wire=q('#wire'),byt=q('#byt'),label=q('#byt text'),A=q('#cA'),B=q('#cB'),bar=q('.ln div'),pc=q('.pc'),fact=q('.ft'),head=[q('.nm'),q('.byl')];
  fact.innerHTML='<b style="display:block;font-size:13px;color:var(--dim);margin-bottom:4px">Did you know?</b><span></span>';
  fact.lastChild.textContent=nextFact();
  const PROG=['3E','08','06','05','80','76'],hits=[900];
  for(let d=950;hits[hits.length-1]+d<JOIN-100;d=Math.max(420,d*.93))hits.push(hits[hits.length-1]+d);
  const clamp=x=>x<0?0:x>1?1:x,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  let over=false,start=0,raf=0;
  function draw(t){
    const gap=480-410*ease((t-900)/(JOIN-900)),come=1-Math.pow(1-clamp(t/800),3),far=(1-come)*160;
    let j=0;while(j<hits.length-1&&t>=hits[j+1])j++;
    const push=j>0?8*Math.exp(-(t-hits[j])/120):0,right=j%2===1;
    const xa=-(gap/2+HALF)-far-(right?0:push),xb=gap/2+HALF+far+(right?push:0);
    A.setAttribute('transform',`translate(${xa} 0)`);B.setAttribute('transform',`translate(${xb} 0)`);
    wire.setAttribute('d',`M${xa+HALF} 0H${xb-HALF}`);wire.style.opacity=come;A.style.opacity=B.style.opacity=come;
    const moving=t>=hits[0]&&j<hits.length-1;byt.style.opacity=moving?1:0;
    if(moving){
      const u=ease((t-hits[j])/(hits[j+1]-hits[j])),from=right?xb:xa,to=right?xa:xb;
      byt.setAttribute('transform',`translate(${from+(to-from)*u} 0)`);label.textContent=PROG[j%PROG.length];
    }
    all.setAttribute('transform',`scale(${1+.06*Math.sin(Math.PI*clamp((t-JOIN)/500))})`);
    head.forEach((e,i)=>{const u=ease((t-300-i*200)/600);e.style.opacity=u;e.style.transform=`translateY(${(1-u)*12}px)`});
    fact.style.opacity=ease((t-900)/600);
    const p=Math.round(100*clamp((t-300)/(JOIN-300)));bar.style.width=p+'%';pc.textContent=p===100?'Ready':`Loading ${p}%`;
  }
  function loop(now){
    if(over)return;if(!start)start=now;const t=now-start;draw(still?9999:t);
    if(t>=LEN)end();else raf=requestAnimationFrame(loop);
  }
  function end(){
    if(over)return;over=true;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);E.onclick=null;
    const fin=()=>{E.style.display='none';E.innerHTML='';done()};
    if(still||!E.animate){fin();return}
    const a=E.animate([{opacity:1},{opacity:0}],{duration:350,fill:'forwards'});a.onfinish=()=>{fin();a.cancel()};
  }
  function key(e){
    if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key))return;
    e.preventDefault();e.stopPropagation();end();
  }
  addEventListener('keydown',key,true);E.onclick=end;raf=requestAnimationFrame(loop);
};

/* ===== Opening animation setting ===== */
function openingOn(){
  try{return localStorage.getItem('microtwin-opening')!=='off'}catch(e){return true}
}
{
  const optionsBefore=MENU.Options;
  MENU.Options=()=>[...optionsBefore(),['Play opening animation','',()=>{
    const on=!openingOn();
    try{localStorage.setItem('microtwin-opening',on?'on':'off')}catch(e){}
    status(on?'The opening animation will play next time.':'The opening animation is off.');
  },openingOn()]];
}
