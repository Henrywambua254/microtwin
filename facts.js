'use strict';
/* More fun facts, shown once each before any repeat.
   Copyright (c) 2026 Henry Wambua. MIT licence. */
{
/* Add new facts at the end only. Each fact is remembered by its position. */
FACTS.push(
/* The Z80: 28 */
"The Z80's data pins are out of order. Going round the chip, they run D4, D3, D5, D6, D2, D7, D0, D1.",
"The Z80's EX DE,HL moves no data. It flips one internal switch that decides which register pair answers to which name.",
"The Z80 has a hidden 16-bit register called WZ. No instruction names it, but BIT n,(HL) lets a little of it leak into the flags.",
"Zilog hid six trap transistors in the Z80 to confuse anyone copying it. An NEC engineer said they cost his team six months.",
"Federico Faggin drew the Z80's layout by hand, working about 80 hours a week for three and a half months.",
"While drawing the Z80, Federico Faggin once erased two weeks of his own work and carried on.",
"Zilog first planned a single-chip microcontroller called the 2001. The Z80 idea replaced it.",
"Before it was called the Z80, the design was known as the Super 80.",
"An oil company helped pay for the Z80. Exxon's investment arm put 500,000 dollars into Zilog in 1975.",
"The first Z80 samples arrived on 9 March 1976, about four months before the chip went on sale.",
"The name Zilog comes from integrated logic. Faggin joked that the Z made it the last word in integrated logic.",
"Only four of the Z80's 256 first bytes are prefixes: CB, DD, ED and FD. They open up hundreds of extra instructions.",
"The Z80's slowest documented instructions take 23 T-states, nearly six times as long as a NOP.",
"In interrupt mode 2, a Z80 can choose between 128 interrupt routines, using a table of addresses in memory.",
"RETI returns just like RET, but Zilog's support chips watch for it on the bus to know that an interrupt has finished.",
"The Z80 remembers whether interrupts were on in a second flip-flop, IFF2, so RETN can put the setting back after an NMI.",
"Only two Z80 load instructions change the flags: LD A,I and LD A,R.",
"If BC is 0000H when LDIR starts, the Z80 copies all 65,536 bytes instead of none.",
"Start B at 00H and DJNZ loops 256 times, not zero, because B is reduced before it is tested.",
"The Z80's OUT (C),r puts all of BC on the address bus, so a machine can use up to 65,536 port addresses.",
"A Z80 program cannot ask which register set is in use. After EXX, only the programmer knows.",
"ADD A,(HL) takes 7 T-states on a Z80. ADD A,(IX+5) takes 19, because of its prefix and the address sum.",
"The Z80's NEG works out 0 minus A. Use it twice and you get back the number you started with.",
"One Z80 instruction, CPIR, can search up to 64 KB of memory for a single byte.",
"The Z80's RLD and RRD move half a byte at a time, which makes them handy for decimal digits.",
"SLL is a real Z80 shift that Zilog never documented. It shifts left and puts a 1 in bit 0.",
"The Z80's R register counts with only seven bits. Bit 7 stays exactly as you set it.",
"The Z80 needs only a 5 V supply. The Intel 8080 before it needed three: +5 V, -5 V and +12 V.",
/* The 8085: 28 */
"The 8085 has two secret flags, V and K. Intel left them out of the manual.",
"The 8085's hidden K flag helps with signed numbers. After a compare, it is 1 when the second value is larger.",
"The 8085's secret flags were revealed in Electronics magazine in January 1979 by two people writing an assembler.",
"The 8085's hidden flags are not an accident. They have their own circuits on the chip.",
"The 8085 was the last 8-bit microprocessor that Intel developed.",
"An 8085 can run too slowly. Below about 500 kHz, its internal latches lose their charge and forget.",
"A version of the 8085 was still being made in Russia in 2016, 40 years after the original.",
"Radiation-hardened 8085s flew in space on NASA and ESA missions, including the Cluster satellites.",
"The 8085's TRAP pin must go high and stay high. That stops a short spike from setting it off by mistake.",
"RST 7.5 has a memory. A quick pulse on that 8085 pin is stored until the chip is ready for it.",
"The odd names RST 5.5, 6.5 and 7.5 are exact. Multiply each by 8 to get its address.",
"TRAP could have been called RST 4.5. Its address, 0024H, is 4.5 times 8.",
"Resetting an 8085 sends it to address 0000H, but it does not clear A, B or the other registers.",
"The 8085 accepts a slow, untidy reset signal, because an input circuit called a Schmitt trigger cleans it up.",
"The 8085's SIM can do two jobs at once: set the interrupt masks and send one bit out of the SOD pin.",
"RIM fills A with eight answers: three masks, three waiting interrupts, the enable bit and the SID pin.",
"The 8085's ALE pin pulses to say that the shared pins are carrying an address, not data.",
"The 8085's slowest documented instructions take 18 T-states. They are the CALL instructions.",
"The 8085 is not simply a faster 8080. Its register moves take fewer T-states, but its PUSH takes one more.",
"On the 8085, DAD H adds HL to itself, so it is also a 16-bit shift left.",
"The block diagram in the 8085 datasheet is not quite right. It leaves out a hidden register called ACT.",
"Intel's 8755 was made to sit beside an 8085. It holds 2 KB of program and has 16 I/O pins.",
"Intel's SDK-85 was a complete 8085 computer on one board, with a keypad for typing machine code.",
"IBM used an 8085 in its System/23 Datamaster, launched shortly before the IBM PC.",
"Many programs still imitate the VT102 terminal. The real one had an 8085 inside.",
"The 8085 has a hidden 16-bit subtraction. DSUB takes BC away from HL, but Intel never documented it.",
"The hidden 8085 instruction RSTV calls address 0040H, but only after a signed overflow.",
"INTR lets an outside device hand the 8085 an instruction to run. It is usually an RST.",
/* How they differ: 16 */
"Opcode 20H reads the interrupt masks on an 8085. On a Z80 the same byte is a jump, JR NZ.",
"Opcode 30H can send a bit out of an 8085. On a Z80 the same byte is a jump, JR NC.",
"Intel writes MOV and Zilog writes LD. Zilog chose new names for the same instructions for legal reasons.",
"Intel's M is not a register. It means the memory byte that HL points to, which Zilog writes as (HL).",
"JP means two things. On a Z80 it is a jump. On an 8085 it means jump if plus.",
"CP compares two numbers on a Z80. On an 8085, CP calls a subroutine if the result was plus.",
"The Z80 uses one flag, P/V, for both parity and overflow. The 8085's documented P flag shows only parity.",
"An AND always sets the half carry flag to 1 on both the 8085 and the Z80.",
"The Z80's N flag remembers a subtraction, so its DAA works after SUB. The 8085's DAA works only after adding.",
"The 8085 makes its own clock from a crystal. The original Z80 has to be given one.",
"The Z80 has separate pins for addresses and data. The 8085 shares eight, which leaves room for more interrupt pins.",
"CALL takes 17 T-states on a Z80 and 18 on an 8085.",
"Each chip has seven instructions that copy a register onto itself, such as LD B,B and MOV B,B.",
"The 8085 uses one pin, IO/M, to choose between memory and ports. The Z80 uses two, MREQ and IORQ.",
"The Z80 has two index registers. The 8085 has none, so its programs point to memory with HL, DE and BC.",
"RST 7 goes to 0038H and RST 7.5 goes to 003CH. The four bytes between them fit a jump and little else.",
/* Tricks: 20 */
"Invert every bit of A, then add 1, and you have its negative. This is called two's complement.",
"AND 0FH keeps the last hex digit of A and clears the first.",
"To see if a number above zero is a power of two, AND it with itself minus one. The answer is zero only if it is.",
"XOR a byte with the same key twice and you get the byte back. Some simple encryption works this way.",
"Add 30H to any digit from 0 to 9 and you get the character that prints it.",
"You can swap two numbers without a spare register by using XOR three times.",
"Counting a register pair down changes no flags, so programs test for zero by combining both halves with OR.",
"INC and INR leave the carry flag alone, so counting does not spoil an addition that spans several bytes.",
"PUSH one register pair and POP a different one, and you have copied it through the stack.",
"JP (HL) does not read memory. Despite the brackets, it jumps straight to the address in HL.",
"Push an address, then use RET, and the program jumps there. RET never checks who put the address on the stack.",
"A jump table lets a program choose one of many routines without testing for each one in turn.",
"To multiply by 10 using only addition: double it, double it again, add the original, then double once more.",
"Rotate A four times with RLCA or RLC and its two hex digits change places.",
"RLA on a Z80 and RAL on an 8085 rotate nine bits, not eight. The ninth is the carry flag.",
"OR A leaves A unchanged but sets the flags, so it is a quick way to test for zero.",
"Take 1 from 00H and an 8-bit register shows FFH. It wraps round like an old car's distance counter.",
"Use OR to set a bit, AND to clear a bit, and XOR to flip a bit.",
"A stack reverses things. Push the letters of a word in order and they come back the other way round.",
"Counting down often needs less code than counting up, because reaching zero sets a flag for you.",
/* Machines and history: 20 */
"The arcade game Galaga, from 1981, used three Z80s at once.",
"The Neo Geo arcade system had a much larger main processor, but still used a Z80 to run its sound.",
"David Horne fitted most of the rules of chess into 672 bytes on a Z80 computer, the ZX81.",
"The ZX81 home computer was built around just four main chips. One was a Z80.",
"In its SLOW mode, the ZX81 gave a program only about a quarter of the time. The rest kept the picture on screen.",
"The TRS-80 Model 100, with an 8085-type chip, ran for up to 20 hours on four AA batteries.",
"The software in the 8085-based Model 100 was the last Microsoft product that Bill Gates developed personally.",
"After the 1989 San Francisco earthquake, reporters used 8085-based Model 100s to help publish an emergency edition.",
"Federico Faggin's last day at Intel was Halloween 1974. He went on to co-found the company that made the Z80.",
"Poland, Romania and Czechoslovakia each made a copy of the Intel 8080, the chip that the 8085 and Z80 grew from.",
"Romania made its own version of the Z80, called the MMN80CPU.",
"The Soviet Union made its own version of the Z80, called the KR1858VM1.",
"In 1978, a maze-solving robot mouse called Moonlight Special had a Z80 for a brain.",
"In 1979, about 500,000 Intel 8080 type chips were reportedly sold every month, for 3 to 4 dollars each.",
"Casio, known for its watches, sold a Z80 games console in 1983 called the PV-1000.",
"The Sega Game Gear, a handheld console with a colour screen, ran on a Z80.",
"The Cambridge Z88, a slim portable computer from the late 1980s, ran on a Z80 and four AA batteries.",
"The Prophet 600, one of the first synthesisers with MIDI, was controlled by a Z80.",
"The DEC Rainbow 100 had two processors, a Z80 and an 8088, so it could run two kinds of software.",
"The Z80's descendant, the eZ80, can address 16 MB. That is 256 times more than the original.",
/* Numbers and scale: 16 */
"A Z80 running only NOPs at 4 MHz goes through all 64 KB of memory about 15 times a second.",
"64 KB holds about 11,000 English words, allowing six characters for each word and its space.",
"In one T-state at 4 MHz, light travels about 75 metres.",
"At 3 MHz, an 8085 can copy one register to another about 750,000 times a second.",
"A 1 GB file would fill the whole memory of a Z80 16,384 times.",
"One second of CD music needs 176,400 bytes, more than twice what a Z80 or 8085 can address.",
"Seven 8-bit registers can hold more than 72 million billion different combinations.",
"There are 65,536 ways to pair two 8-bit numbers. MicroTwin's self-test tries every one of them.",
"INC HL can count through all 65,536 addresses in about a tenth of a second on a 4 MHz Z80.",
"A 4 MHz Z80 can copy 64 KB with LDIR in about a third of a second.",
"FFH is 255 as an ordinary number and -1 as a signed one. The bits are exactly the same.",
"A signed byte can hold -128 but not +128. There is always one more negative number than positive.",
"Any byte fits in two hex digits. In binary, the same byte needs eight.",
"A 16-bit counter that goes up once a second takes over 18 hours to get back to zero.",
"The ZEXALL test runs about 5.8 billion instructions. A real 4 MHz Z80 needs more than three hours to finish it.",
"The first 8085s ran at 3 MHz. A 3 GHz laptop ticks a thousand times faster."
);

/* ===== Choosing a fact ===== */
const KEY='microtwin-facts2',OLD='microtwin-facts',REST=10;
const numbers=a=>[...new Set((Array.isArray(a)?a:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<2000))];
const tidy=x=>({r:x&&Number.isInteger(x.r)&&x.r>0?x.r:1,s:numbers(x&&x.s),l:numbers(x&&x.l).slice(-REST)});
/* Joins two lists of seen facts. A later round replaces an earlier one. */
function join(a,b){
  a=tidy(a);b=tidy(b);
  if(a.r!==b.r)return a.r>b.r?a:b;
  return{r:a.r,s:numbers([...a.s,...b.s]).sort((p,q)=>p-q),l:numbers([...a.l,...b.l]).slice(-REST)};
}
function choose(state,total,random){
  let{r,s,l}=tidy(state);
  const all=Array.from({length:total},(_,i)=>i);const left=all.filter(i=>!s.includes(i));let pool=left.filter(i=>!l.includes(i));if(!pool.length)pool=left;
  if(!pool.length){r++;s=[];pool=all.filter(i=>!l.includes(i));if(!pool.length)pool=all}
  const i=pool[Math.floor(random()*pool.length)];
  return{i,state:{r,s:[...s,i],l:[...l.filter(x=>x!==i),i].slice(-REST)}};
}
function load(){
  try{
    const now=localStorage.getItem(KEY);if(now)return tidy(JSON.parse(now));
    const old=JSON.parse(localStorage.getItem(OLD));
    if(old&&Array.isArray(old.bag))return tidy({r:1,s:Array.from({length:72},(_,i)=>i).filter(i=>!old.bag.includes(i)),l:[old.last]});
  }catch(e){}
  return tidy(null);
}
const save=x=>{try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}};
nextFact=function(){const c=choose(load(),FACTS.length,Math.random);save(c.state);return FACTS[c.i]};

/* ===== Remember seen facts with an account ===== */
const normF=normMore,mergeF=mergeMore,putF=putMore,useF=useMore;
normMore=function(x){const o=normF(x);if(x&&x.facts)o.facts=tidy(x.facts);return o};
mergeMore=function(a,b){const o=mergeF(a,b);if(a&&a.facts||b&&b.facts)o.facts=a&&a.facts&&b&&b.facts?join(a.facts,b.facts):tidy(a&&a.facts||b.facts);return o};
putMore=function(...a){const r=putF(...a);if(moreKey!==GUEST&&more.facts)save(join(load(),more.facts));return r};
useMore=function(...a){const r=useF(...a);if(moreKey!==GUEST){more.facts=join(more.facts,load());putMore()}return r};

/* ===== How it looks ===== */
const css=document.createElement('style');
css.textContent=`
.op .ft{font-size:19px;line-height:1.5;max-width:640px;min-height:92px;margin-top:48px;color:var(--ink)}
.op .ft b{font-size:15px!important;margin-bottom:6px!important;color:var(--ink)!important;color:color-mix(in srgb,#2f8a45 60%,var(--ink))!important}
.op .ft span{display:block;min-height:57px;text-wrap:balance}
#intro .skip{color:var(--ink)}
@media(max-width:600px){.op .ft{font-size:17px;min-height:132px;margin-top:36px}.op .ft span{min-height:102px}}
`;
document.head.append(css);
const introF=intro;
intro=function(...a){
  const r=introF(...a),k=$('#intro .skip');
  if(k&&matchMedia('(pointer:coarse)').matches)k.textContent='Tap to skip';
  return r;
};

/* ===== Self-tests ===== */
const selfTestF=selfTest;
selfTest=function(){
  const out=selfTestF(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok(`Fun facts: ${FACTS.length} facts, all different`,()=>FACTS.length===200&&new Set(FACTS.map(f=>f.toLowerCase())).size===200);
  ok('Fun facts: none is too long to read',()=>FACTS.every(f=>typeof f==='string'&&f.length>19&&f.length<200));
  ok('Fun facts: every fact appears once before any repeat',()=>{
    let state=null,recent=[];
    for(let round=0;round<3;round++){
      const seen=new Set();
      for(let k=0;k<200;k++){
        const c=choose(state,200,Math.random);
        if(seen.has(c.i)||recent.includes(c.i))return false;
        seen.add(c.i);recent=[...recent,c.i].slice(-REST);state=c.state;
      }
      if(seen.size!==200)return false;
    }
    return true;
  });
  ok('Fun facts: seen facts are kept when progress syncs',()=>{
    const a=normMore({facts:{r:1,s:[1,2],l:[2]}}),b=normMore({facts:{r:1,s:[2,9],l:[9]}});
    return mergeMore(a,b).facts.s.join()==='1,2,9'&&join({r:2,s:[4]},{r:1,s:[1,2]}).s.join()==='4';
  });
  return out;
};
}
/* END OF FACTS.JS */
