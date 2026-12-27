'use strict';
/* MicroTwin course. Original lessons. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const css=document.createElement('style');
css.textContent=`
.co{display:grid;grid-template-columns:270px minmax(0,1fr);gap:14px;align-items:start}
.coside{border:1px solid var(--edge);background:var(--box);padding:10px}
.cotr{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:10px}
.cotr button{padding:8px 4px}
.cobar{height:7px;background:var(--field);border:1px solid var(--edge);margin:4px 0 10px}.cobar i{display:block;height:100%;background:#7d9a6c}
.coside summary{cursor:pointer;padding:5px 2px;font-weight:600}
.coside details button{display:grid;grid-template-columns:18px 1fr;width:100%;text-align:left;border:0;background:none;padding:4px 4px}
.coside details button:hover{background:var(--hover)}.coside details button[aria-pressed=true]{background:var(--sel)}
.cohead{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:10px}.cohead h2{font-size:22px;font-weight:600;margin:0;flex:1 1 300px}
.cobody{display:grid;gap:14px;align-items:start}.cobody.two{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr)}
.cocol{display:grid;gap:12px;min-width:0}
.cocard{border:1px solid var(--edge);background:var(--box);padding:12px 14px;min-width:0}
.cocard h3{font-size:14px;margin:0 0 8px}
.cotext{font-size:15px;line-height:1.65}.cotext p{margin:0 0 10px}.cotext table{margin:4px 0 12px}.cotext td,.cotext th{border:1px solid var(--edge);padding:3px 12px}
.cotext code,.coq code{background:var(--field);border:1px solid var(--edge);padding:0 4px;white-space:nowrap}
.conew{margin:0;display:grid;grid-template-columns:max-content 1fr;gap:5px 14px}.conew dt{font-weight:600}.conew dd{margin:0}
.colist{background:var(--field);border:1px solid var(--edge);width:100%;margin:8px 0}.colist td{padding:2px 8px;white-space:pre;font:13px/1.5 Consolas,Menlo,monospace}
.colist .cur td{background:var(--cur)}
.covals{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.covals div{background:var(--field);border:1px solid var(--edge);padding:3px 10px;min-width:64px;font-size:12px;color:var(--dim)}
.covals b{display:block;font:600 17px Consolas,Menlo,monospace;color:var(--ink)}.covals .chg{background:var(--cur)}
.coq{margin-bottom:14px}.coq:last-child{margin-bottom:0}.coq .row{margin:6px 0}
.coq .right{background:#bfe3b4;color:#1a1a1a}.coq .wrong{background:#f5bdbd;color:#1a1a1a}
.cocard textarea{width:100%;min-height:190px;font:14px/1.5 Consolas,Menlo,monospace;white-space:pre;overflow:auto;resize:vertical}
.cores{margin:8px 0 0;padding:7px 10px;background:var(--field);border-left:4px solid var(--edge)}.cores.good{border-color:#3f8f3f}.cores.no{border-color:var(--on)}
.cocard pre{background:var(--field);border:1px solid var(--edge);padding:8px 10px;overflow:auto;margin:8px 0 0}
.conav{display:flex;justify-content:space-between;margin-top:14px}.conav button{padding:7px 18px}.conav .go{background:var(--sel);font-weight:600}
.flowline{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 12px}.flowline span{border:1px solid var(--edge);background:var(--field);padding:6px 12px}
@media(max-width:1180px){.cobody.two{grid-template-columns:minmax(0,1fr)}}
@media(max-width:920px){.co{grid-template-columns:minmax(0,1fr)}}`;
document.head.append(css);

/* Short program format: lines split by |, comments after ; */
const S=t=>t.split('|').map(l=>{const[b,c]=cutComment(l),m=b.match(/^([A-Za-z]\w*):(.*)$/),lab=m?m[1]+':':'',ins=(m?m[2]:b).trim();if(c&&!lab&&!ins)return' '.repeat(8)+'; '+c;return(lab.padEnd(8)+(c?ins.padEnd(16)+'; '+c:ins)).trimEnd()}).join('\n');
function to8085(z){
  let t=translate(z,'z80');
  for(const m of z.matchAll(/^([A-Za-z]\w*):/gm))t=t.replace(new RegExp('\\b'+m[1].toUpperCase()+'\\b','g'),m[1]);
  return t;
}
const code=(x,id)=>x===undefined?'':typeof x==='string'?(id==='z80'?S(x):to8085(S(x))):S(x[id]);
/* [[Z80 code]] is translated. [[Z80|8085]] chooses one. ((text|text)) chooses plain words. */
const md=t=>t.replace(/\[\[(.+?)\]\]/g,(_,x)=>{const p=x.split('|');return`<code>${esc(p.length>1?p[app.id==='z80'?0:1]:app.id==='z80'?x:translate(x,'z80').trim())}</code>`}).replace(/\(\((.+?)\|(.+?)\)\)/g,(_,a,b)=>app.id==='z80'?a:b);
const flow=(...a)=>`<div class="flowline">${a.map(x=>`<span>${x}</span>`).join('&rarr;')}</div>`;
const table=(h,...r)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(q=>`<tr>${q.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;

/* ===================== PROGRAMMING ===================== */
const PROG=[
{t:'First steps',l:[
{t:'Your first program',b:["A <b>CPU</b> is a machine that follows small orders, one after another. Each order is an <b>instruction</b>. A list of instructions is a <b>program</b>.","The CPU has a few tiny boxes for numbers, called <b>registers</b>. The most used one is called <b>A</b>.","[[LD A,05H]] puts the number 5 in A. ((LD is short for load|MVI is short for move immediate, which means the number is written right there)). [[HALT]] stops the CPU."],
 n:[['Register','A small, fast box inside the CPU that holds one number.'],['Instruction','One order the CPU can follow.']],
 x:'LD A,05H;put 5 in A|HALT;stop',w:['A'],
 q:[['Where does the number 5 go in this program?',['Into register A','Onto the screen','Into a file'],0,'The instruction names A as the place to put it.'],['Why does the program end with a halt?',['To save it','To stop the CPU running on','To clear A'],1,'Without it, the CPU would keep going into whatever comes next.']],
 k:{d:'Write a program that puts 9 in A, then stops.',c:[['','A=9']],h:'Change only the number in the example.',a:'LD A,09H|HALT'}},
{t:'Counting in hex',b:["Programmers often write numbers in <b>hexadecimal</b>, or hex. It has 16 digits: 0 to 9, then A to F for 10 to 15.",table(['Decimal','Hex'],['9','09H'],['10','0AH'],['15','0FH'],['16','10H'],['255','0FFH']),"The H at the end means hex. If a hex number starts with a letter, put a 0 in front so it is not mistaken for a name. A number without H is ordinary decimal.","In a two-digit hex number, the left digit counts sixteens. So 1FH is 1 x 16 + 15 = 31."],
 n:[['Hex','A way of counting with 16 digits instead of 10.']],
 x:'LD A,0AH;10|LD A,10H;16|LD A,16;also 16|HALT',w:['A'],
 q:[['What is 12H in decimal?',['12','18','21'],1,'1 x 16 + 2 = 18.'],['Which is the correct way to write hex B5?',['B5','0B5','0B5H'],2,'It needs the H, and a 0 because it starts with a letter.']],
 k:{d:'Put decimal 31 in A, but write it in hex.',c:[['','A=1FH']],h:'How many sixteens fit in 31, and what is left?',a:'LD A,1FH|HALT'}},
{t:'The registers',b:["You have seven everyday registers: <b>A, B, C, D, E, H</b> and <b>L</b>. Each holds a number from 0 to 255 (00H to FFH).","They are separate boxes. Putting a number in B does not change C.","A is special, because most arithmetic happens there. The others are useful for keeping numbers until you need them."],
 n:[['Byte','A number from 0 to 255. Each register holds one byte.']],
 x:'LD B,12H|LD C,34H|LD D,56H|HALT',w:['B','C','D'],
 q:[['What is the largest number one register can hold?',['99','255','1000'],1,'FFH is 255.'],['You load D. What happens to B?',['Nothing','It is cleared','It copies D'],0,'Registers are independent.']],
 k:{d:'Put 21H in B and 43H in E.',c:[['','B=21H, E=43H']],h:'Use one load for each register.',a:'LD B,21H|LD E,43H|HALT'}},
{t:'Copying a register',b:["[[LD A,B]] copies B into A. Read it from right to left: <b>the place that receives is written first</b>.","It is a copy, not a move. B still holds its number afterwards."],
 n:[['Destination','The register that receives the value. It is written first.'],['Source','Where the value comes from. It does not change.']],
 x:'LD B,2AH|LD A,B;copy B into A|HALT',w:['A','B'],
 q:[['What does [[LD C,D]] do?',['Copies C into D','Copies D into C','Swaps them'],1,'The first name receives.'],['After copying B to A, what is in B?',['00H','The same number as before','Nothing'],1,'The source keeps its value.']],
 k:{d:'Put 3CH in D, then copy it to E and to A.',c:[['','D=3CH, E=3CH, A=3CH']],h:'Load D once, then copy it twice.',a:'LD D,3CH|LD E,D|LD A,D|HALT'}},
{t:'What the CPU really reads',b:["The CPU does not read words. It reads numbers called <b>machine code</b>. An <b>assembler</b> changes your words into those numbers.","[[LD A,05H]] becomes two bytes: <code>3E 05</code>. The first is the <b>opcode</b>, which says what to do. The second is the <b>operand</b>, the value to use.","Copying one register to another needs only one byte, because the opcode already names both. Look at the hex column as you step."],
 n:[['Opcode','The byte that tells the CPU what to do.'],['Operand','The extra data an instruction needs.'],['Assembler','The program that turns your text into machine code.']],
 x:'LD A,05H|LD B,A|HALT',w:['A','B','PC'],
 q:[['In 3E 05, which byte is the data?',['3E','05','Both'],1,'3E is the opcode and 05 is the value.'],['Is 3E 05 the same instruction on the Z80 and 8085?',['Yes','No'],0,'The names differ, but these bytes mean the same on both.']]}
]},
{t:'Arithmetic',l:[
{t:'Adding',b:["[[ADD A,B]] adds B to A and leaves the answer <b>in A</b>. The old value of A is replaced.","You can also add a number directly, as in [[ADD A,02H]]. To add three numbers, load the first and add the others one at a time."],
 n:[['Accumulator','Another name for A, because answers build up there.']],
 x:'LD A,08H|LD B,05H|ADD A,B;A = A + B|ADD A,02H|HALT',w:['A','B'],
 q:[['A = 3 and B = 4. After [[ADD A,B]], what is B?',['7','4','3'],1,'Only A changes.'],['Where does the answer go?',['A','B','Memory'],0,'Addition leaves its answer in A.']],
 k:{d:'Work out 20H + 15H + 07H. Leave the answer in A.',c:[['','A=3CH']],h:'Load the first, then use two additions.',a:'LD A,20H|ADD A,15H|ADD A,07H|HALT'}},
{t:'Subtracting and counting',b:["[[SUB 04H]] takes 4 from A. You do not write A, because subtraction always uses it.","Adding or taking away 1 is so common that it has its own instructions: [[INC A]] and [[DEC A]]. They work on every register."],
 n:[['Increment','Increase by 1.'],['Decrement','Reduce by 1.']],
 x:'LD A,09H|SUB 04H;A = 5|INC A;A = 6|DEC A;A = 5|HALT',w:['A'],
 q:[['A = 10H. What does [[SUB 01H]] give?',['09H','0FH','11H'],1,'10H is 16, and 15 is 0FH.'],['Which instruction adds 1 to B?',['[[INC B]]','[[DEC B]]','[[ADD A,B]]'],0,'Increment means add 1.']],
 k:{d:'Work out 50H - 18H + 1. Leave the answer in A.',c:[['','A=39H']],h:'Load, subtract, then increase by 1.',a:'LD A,50H|SUB 18H|INC A|HALT'}},
{t:'When a number is too big',b:["A holds at most 255. If an addition passes that, A starts again from 0, like a car's distance counter rolling over.","The CPU remembers this in the <b>carry flag</b>. A <b>flag</b> is a single yes or no: 1 means yes. Carry = 1 means the answer did not fit.","In a subtraction, carry = 1 means you took away more than you had."],
 n:[['Flag','One bit that records a fact about the last result.'],['Carry','The flag that says an answer did not fit in 8 bits.']],
 x:'LD A,0FEH|ADD A,01H;FFH still fits|ADD A,01H;too big|HALT',w:['A','fC'],
 q:[['A = 0FFH. You add 1. What is in A?',['100H','00H','0FFH'],1,'A returns to 0 and the carry becomes 1.'],['You work out 3 - 5. What is the carry flag?',['1','0'],0,'5 is more than 3, so a borrow was needed.']],
 k:{d:'Add decimal 200 and 100. See what stays in A.',c:[['','A=2CH']],h:'You may write decimal numbers without H.',a:'LD A,200|ADD A,100|HALT'}},
{t:'Flags: zero and sign',b:["The <b>zero flag</b> is 1 when a result is exactly 0. The <b>sign flag</b> copies the leftmost bit of the result, which is 1 for negative numbers.","Loads and copies do not change the flags. Arithmetic does. This matters soon, because programs make decisions by checking flags.","Be careful: [[INC A]] and [[DEC A]] change the zero flag but never the carry flag."],
 n:[['Zero flag','1 when the last result was 0.'],['Sign flag','1 when the last result looks negative.']],
 x:'LD A,05H|SUB 05H;exactly zero|SUB 01H;below zero|HALT',w:['A','fZ','fS','fC'],
 q:[['The result is 00H. What is the zero flag?',['0','1'],1,'Zero flag = 1 means yes, the result is zero.'],['Does [[LD A,00H]] set the zero flag?',['Yes','No, loads do not change flags'],1,'Only arithmetic and logic change it.']]}
]},
{t:'Memory',l:[
{t:'Storing a number in memory',b:["Registers are few. <b>Memory</b> gives you 65,536 more boxes. Each has a number called its <b>address</b>, from 0000H to FFFFH.","[[LD (2050H),A]] stores A in box 2050H. ((The brackets mean \"the box at this address\"|STA means store A)). [[LD A,(2050H)]] reads it back.","Your program sits in memory too, starting at 0000H. Keep your data away from it. Here we use 2050H and above."],
 n:[['Address','The number of a memory box.'],['Memory','A long row of numbered boxes, one byte in each.']],
 x:'LD A,77H|LD (2050H),A;store|LD A,00H|LD A,(2050H);read it back|HALT',w:['A','2050H'],
 q:[['What is an address?',['The value in a box','The number of a box','The size of a box'],1,'The address says where. The value is what is inside.'],['After storing A in memory, what is in A?',['The same value','00H'],0,'Storing copies A.']],
 k:{d:'Store 12H at 2050H and 34H at 2051H.',c:[['','[2050H]=12H, [2051H]=34H']],h:'Load A, store it, then do the same again.',a:'LD A,12H|LD (2050H),A|LD A,34H|LD (2051H),A|HALT'}},
{t:'Working with two values',b:["Real programs read their data from memory. To add two bytes, you need both in registers, but only A can load directly from an address.","So load the first, <b>copy it to B to keep it safe</b>, then load the second and add.","The checker will now test your program with different numbers, so a fixed answer will not pass."],
 x:'LD A,(2050H)|LD B,A;keep the first|LD A,(2051H)|ADD A,B|LD (2052H),A;store the answer|HALT',set:'[2050H]=4, [2051H]=3',w:['A','B','2050H','2051H','2052H'],
 q:[['Why is the first value copied to B?',['A is about to be replaced','B is faster','Memory forgets it'],0,'The next load overwrites A.'],['Which register can load straight from a fixed address?',['Any register','A','B'],1,'Load A first, then copy.']],
 k:{d:'Take the byte at 2051H away from the byte at 2050H. Store the answer at 2052H.',c:[['[2050H]=9, [2051H]=4','[2052H]=5'],['[2050H]=30H, [2051H]=10H','[2052H]=20H']],h:'The number you take away must be in B, so load it first.',a:'LD A,(2051H)|LD B,A|LD A,(2050H)|SUB B|LD (2052H),A|HALT'}},
{t:'Pointing with HL',b:["Two registers can join to hold a 16-bit number. <b>HL</b> is the pair used most for addresses.","If HL holds 2050H, then [[LD A,(HL)]] loads the byte at 2050H. HL is like a finger pointing at a box. ((|The 8085 writes that box as M.))","[[INC HL]] moves the finger to the next box. This is how programs walk through data."],
 n:[['Register pair','Two 8-bit registers used as one 16-bit number: BC, DE or HL.'],['Pointer','A register pair that holds an address.']],
 x:'LD HL,2050H;point|LD A,(HL)|INC HL;next box|LD B,(HL)|HALT',set:'[2050H]=11H, [2051H]=22H',w:['HL','A','B'],
 q:[['HL = 2050H. What does [[LD A,(HL)]] load?',['The number 2050H','The byte stored at 2050H'],1,'HL says where to look.'],['What does [[INC HL]] change?',['The address in HL','The byte in memory'],0,'Only the pointer moves.']],
 k:{d:'Add the three bytes at 2050H, 2051H and 2052H. Store the sum at 2053H.',c:[['[2050H]=1, [2051H]=2, [2052H]=3','[2053H]=6'],['[2050H]=10H, [2051H]=20H, [2052H]=5','[2053H]=35H']],h:'[[ADD A,(HL)]] adds the byte HL points to.',a:'LD HL,2050H|LD A,(HL)|INC HL|ADD A,(HL)|INC HL|ADD A,(HL)|INC HL|LD (HL),A|HALT'}},
{t:'Labels and data',b:["A <b>label</b> is a name for an address. Write it at the start of a line with a colon. The assembler works out the number for you.","<code>DB</code> places bytes in memory. It is not an instruction, so the CPU never runs it. Put data <b>after the halt</b>, or the CPU will try to run it."],
 n:[['Label','A name you give to an address.'],['DB','Define byte: puts values straight into memory.']],
 x:'LD HL,list;address of the data|LD A,(HL)|INC HL|LD B,(HL)|HALT|list:DB 11H,22H,33H',w:['HL','A','B'],
 q:[['What is a label?',['A comment','A name for an address','A register'],1,'It saves you counting bytes.'],['Why does data go after the halt?',['It looks tidy','So the CPU does not run it as code'],1,'To the CPU, every byte looks like an instruction.']],
 k:{d:'Add the three numbers in the list. Leave the answer in A.',s:'LD HL,list|; add the three numbers here|HALT|list:DB 5,10,15',c:[['','A=1EH']],h:'Load the first, then move HL and add, twice.',a:'LD HL,list|LD A,(HL)|INC HL|ADD A,(HL)|INC HL|ADD A,(HL)|HALT|list:DB 5,10,15'}}
]},
{t:'Making decisions',l:[
{t:'Jumping',b:["Instructions normally run from top to bottom. A <b>jump</b> sends the CPU somewhere else: [[JP skip|JMP skip]] continues from the label <code>skip</code>.","The CPU keeps the address of its next instruction in <b>PC</b>, the program counter. A jump simply puts a new address in PC."],
 n:[['PC','Program counter: the address of the next instruction.'],['Jump','An instruction that changes PC.']],
 x:'LD A,01H|JP skip|LD A,99H;never runs|skip:LD B,A|HALT',w:['A','B','PC'],
 q:[['What is in B at the end of the example?',['99H','01H'],1,'The line that loads 99H was skipped.'],['Which register does a jump change?',['PC','SP','A'],0,'PC decides what runs next.']]},
{t:'Comparing',b:["[[CP 07H]] compares A with 7. It subtracts in secret: A does not change, but the flags do.",table(['Flags after comparing','Meaning'],['Zero = 1','A is equal'],['Carry = 1','A is smaller'],['Both 0','A is larger'])],
 n:[['Compare','A subtraction that keeps only the flags.']],
 x:'LD A,07H|CP 07H;equal|CP 09H;A is smaller|CP 05H;A is larger|HALT',w:['A','fZ','fC'],
 q:[['A = 4. After [[CP 09H]], which flag is 1?',['Zero','Carry'],1,'4 is smaller than 9.'],['Does comparing change A?',['Yes','No'],1,'Only the flags change.']]},
{t:'If this, then that',b:["A <b>conditional jump</b> happens only if a flag has the right value. [[JP Z,same|JZ same]] jumps if the zero flag is 1. [[JP NZ,same|JNZ same]] jumps if it is 0.","To write \"if equal, do this, otherwise do that\": compare, jump to one part if equal, and let the other part follow. <b>End the first part with a jump past the second</b>, or both will run."],
 n:[['Condition','A flag test: Z, NZ, C or NC.']],
 x:'LD A,(2050H)|CP 00H|JP Z,zero|LD B,01H;not zero|JP done|zero:LD B,00H|done:HALT',set:'[2050H]=6',w:['A','B','fZ'],
 q:[['Which jump happens when two values are equal?',['[[JP Z,same|JZ same]]','[[JP NZ,same|JNZ same]]'],0,'Equal values set the zero flag.'],['What if you forget the jump at the end of the first part?',['The program stops','The second part runs too'],1,'The CPU just continues to the next line.']],
 k:{d:'If the byte at 2050H is 05H, store 0AAH at 2051H. Otherwise store 0BBH there.',c:[['[2050H]=5','[2051H]=0AAH'],['[2050H]=9','[2051H]=0BBH']],h:'Put the right value in A in each part, then store it once at the end.',a:'LD A,(2050H)|CP 05H|JP Z,same|LD A,0BBH|JP done|same:LD A,0AAH|done:LD (2051H),A|HALT'}},
{t:'Larger or smaller',b:["After a comparison, the carry tells you which is smaller. [[JP C,keep|JC keep]] jumps if A was smaller. [[JP NC,keep|JNC keep]] jumps if it was not.","The example finds the larger of two bytes. It keeps A if A is not smaller than B, and otherwise copies B."],
 x:'LD A,(2050H)|LD B,A|LD A,(2051H)|CP B|JP NC,keep;A is not smaller|LD A,B|keep:LD (2052H),A|HALT',set:'[2050H]=20H, [2051H]=91H',w:['A','B','fC','2052H'],
 q:[['A = 8 and B = 3. After [[CP B]], is the carry 1?',['Yes','No'],1,'8 is not smaller than 3.'],['Which jump means "if A was smaller"?',['[[JP C,keep|JC keep]]','[[JP Z,keep|JZ keep]]'],0,'A smaller A needs a borrow, so the carry is 1.']],
 k:{d:'Store the smaller of the bytes at 2050H and 2051H at 2052H.',c:[['[2050H]=20H, [2051H]=91H','[2052H]=20H'],['[2050H]=0C0H, [2051H]=15H','[2052H]=15H']],h:'Only the condition in the example needs to change.',a:'LD A,(2050H)|LD B,A|LD A,(2051H)|CP B|JP C,keep|LD A,B|keep:LD (2052H),A|HALT'}}
]},
{t:'Loops',l:[
{t:'Repeating with a counter',b:["A <b>loop</b> repeats a group of lines. You need three things: a <b>counter</b>, a line that reduces it, and a jump back while it is not zero.","Watch B count down in the example. When it reaches 0, the zero flag becomes 1, the jump is ignored and the program moves on."],
 n:[['Loop','Instructions that repeat.'],['Counter','A register that keeps track of how many times are left.']],
 x:'LD A,00H|LD B,04H;4 times|again:ADD A,05H|DEC B|JP NZ,again|HALT',w:['A','B','fZ'],
 q:[['What ends the loop?',['The zero flag becoming 1','The carry flag'],0,'The jump needs a result that is not zero.'],['What if the label is placed on the line that loads B?',['It works the same','It never ends'],1,'The counter would be reset every time.']],
 k:{d:'Use a loop to add 3 to A six times, starting from 0.',c:[['','A=12H, B=0']],h:'Count down in B, as in the example.',a:'LD A,00H|LD B,06H|again:ADD A,03H|DEC B|JP NZ,again|HALT'}},
{t:'Walking through a list',b:["Put a loop and a pointer together and you can process a list of any length. Each time round: use the byte, move HL on, reduce the counter, repeat.","[[XOR A]] is a quick way to set A to 0. It takes one byte instead of two.","[[INC HL]] does not change the flags, so it is safe inside the loop. Even so, keep the counter line <b>just before the jump</b>."],
 x:'LD HL,2050H|LD B,03H|XOR A;A = 0|next:ADD A,(HL)|INC HL|DEC B|JP NZ,next|HALT',set:'[2050H]=1, [2051H]=2, [2052H]=3',w:['HL','A','B'],
 q:[['What happens if you forget [[INC HL]]?',['The same byte is used every time','The loop never ends'],0,'The pointer never moves.'],['Which register holds the total?',['B','HL','A'],2,'Additions build up in A.']],
 k:{d:'Add the four bytes from 2050H to 2053H. Store the sum at 2054H.',c:[['[2050H]=1, [2051H]=2, [2052H]=3, [2053H]=4','[2054H]=0AH'],['[2050H]=10H, [2051H]=10H, [2052H]=20H, [2053H]=5','[2054H]=45H']],h:'After four moves, HL already points to 2054H.',a:'LD HL,2050H|LD B,04H|XOR A|next:ADD A,(HL)|INC HL|DEC B|JP NZ,next|LD (HL),A|HALT'}},
{t:'A decision inside a loop',b:["Many useful programs look at each item and act only on some. The example counts how many bytes equal 7.","If the byte is not 7, the program jumps over [[INC C]]. Either way it reaches <code>skip</code>, which moves to the next item."],
 x:'LD HL,2050H|LD B,04H|LD C,00H;how many found|next:LD A,(HL)|CP 07H|JP NZ,skip|INC C|skip:INC HL|DEC B|JP NZ,next|HALT',set:'[2050H]=7, [2051H]=1, [2052H]=7, [2053H]=3',w:['HL','A','B','C'],
 q:[['Why must [[INC HL]] be after the label skip?',['So it always runs','To save time'],0,'The pointer must move whether or not there was a match.'],['Which register counts the matches?',['B','C'],1,'B counts items left. C counts matches.']],
 k:{d:'Count how many of the five bytes from 2050H to 2054H are zero. Store the count at 2055H.',c:[['[2050H]=0, [2051H]=1, [2052H]=0, [2053H]=0, [2054H]=9','[2055H]=3'],['[2050H]=1, [2051H]=2, [2052H]=3, [2053H]=4, [2054H]=5','[2055H]=0']],h:'Change the number of items and the value compared, then store C through A.',a:'LD HL,2050H|LD B,05H|LD C,00H|next:LD A,(HL)|CP 00H|JP NZ,skip|INC C|skip:INC HL|DEC B|JP NZ,next|LD A,C|LD (2055H),A|HALT'}},
{t:'Time and delays',b:["Every instruction takes a fixed number of clock ticks, called <b>T-states</b>. At 4 MHz there are 4 million each second, so one lasts 0.25 microseconds.","CPUs are far faster than people. To blink a light you must waste time on purpose, using an empty loop.","One 8-bit counter gives a short delay. For a longer one, put a loop inside another, or count down in a pair such as BC."],
 n:[['T-state','One tick of the CPU clock.']],
 x:'LD B,03H|wait:DEC B|JP NZ,wait|HALT',w:['B','T'],
 q:[['At 4 MHz, how long do 8 T-states take?',['8 microseconds','2 microseconds','4 microseconds'],1,'8 x 0.25 = 2.'],['How do you make a much longer delay?',['Use a loop inside a loop','Use a bigger register name'],0,'The inner loop runs in full for each pass of the outer one.']]}
]},
{t:'Stack and subroutines',l:[
{t:'The stack',b:["The <b>stack</b> is a part of memory for short-term storage. It works like a pile of plates: the last one put on is the first one taken off.","[[PUSH BC]] saves a register pair. [[POP BC]] brings back the last pair saved. <b>SP</b>, the stack pointer, holds the address of the top.","Always set SP first, well away from your program. The pile grows <b>downwards</b>, so SP gets smaller with each push."],
 n:[['SP','Stack pointer: the address of the top of the stack.'],['Push, pop','Put on the stack, take off the stack.']],
 x:'LD SP,2100H;set it first|LD BC,1234H|PUSH BC;save|LD BC,0000H|POP BC;bring back|HALT',w:['SP','BC'],
 q:[['You push BC, then DE. Which comes off first?',['BC','DE'],1,'Last in, first out.'],['SP = 2100H. What is it after one push?',['2102H','20FEH'],1,'Two bytes are saved, so SP goes down by 2.']],
 k:{d:'Use the stack to swap BC and DE.',s:'LD SP,2100H|LD BC,1122H|LD DE,3344H|; swap BC and DE here|HALT',c:[['','B=33H, C=44H, D=11H, E=22H, SP=2100H']],h:'Push both, then pop them in the "wrong" order.',a:'LD SP,2100H|LD BC,1122H|LD DE,3344H|PUSH BC|PUSH DE|POP BC|POP DE|HALT'}},
{t:'Subroutines',b:["A <b>subroutine</b> is a piece of code you can use again and again. [[CALL twice|CALL twice]] goes to it, and [[RET]] comes back to the line after the call.","How does it know where to return? The call saves the return address <b>on the stack</b>. So set SP first, and put the subroutine after the halt."],
 n:[['Subroutine','A reusable piece of a program.'],['Return address','Where to continue after the subroutine.']],
 x:'LD SP,2100H|LD A,03H|CALL twice|CALL twice|HALT|twice:ADD A,A;double A|RET',w:['A','SP','PC'],
 q:[['Where is the return address kept?',['In A','On the stack','In HL'],1,'The call pushes it and the return pops it.'],['What if a subroutine has no return?',['The CPU runs past its end','It returns by itself'],0,'It carries on into whatever follows.']],
 k:{d:'Write a subroutine called plus5 that adds 5 to A. Start with A = 1 and call it three times.',s:'LD SP,2100H|LD A,01H|; three calls here|HALT|plus5:;your subroutine',c:[['','A=10H, SP=2100H']],h:'The subroutine needs two lines: an addition and a return.',a:'LD SP,2100H|LD A,01H|CALL plus5|CALL plus5|CALL plus5|HALT|plus5:ADD A,05H|RET'}},
{t:'Good subroutine manners',b:["A subroutine may need registers that the main program is using. The polite way is to <b>push them at the start and pop them at the end</b>, in the opposite order.","Every push needs a matching pop before the return. If one is missing, the return takes the wrong bytes as its address and the program goes astray. MicroTwin warns you about this when you run it in the Code tab."],
 x:'LD SP,2100H|LD B,07H|CALL delay|HALT|delay:PUSH BC;keep B safe|LD B,02H|wait:DEC B|JP NZ,wait|POP BC;give it back|RET',w:['B','SP'],
 q:[['You push BC then DE. In what order do you pop?',['BC then DE','DE then BC'],1,'Take them off in the opposite order.'],['A subroutine has a push but no pop. What goes wrong?',['It returns to the wrong place','Nothing'],0,'The return reads the pushed data as an address.']]}
]},
{t:'Working with bits',l:[
{t:'Bits and masks',b:["A byte is eight <b>bits</b>, each 0 or 1. They are numbered 7 to 0 from left to right. One hex digit stands for four bits: 5 is 0101 and A is 1010.","[[AND 0FH]] keeps only the bits where the second number has a 1, and clears the rest. That number is called a <b>mask</b>. 0FH is 00001111, so it keeps the right-hand hex digit."],
 n:[['Bit','A single 0 or 1.'],['Mask','A pattern that chooses which bits to keep or change.']],
 x:'LD A,0B7H|AND 0FH;keep the low 4 bits|HALT',w:['A'],
 q:[['What is 3CH AND 0FH?',['30H','0CH','3FH'],1,'The mask keeps the right-hand digit.'],['Which mask keeps only bit 0?',['01H','80H','0FFH'],0,'01H is 00000001.']],
 k:{d:'Read the byte at 2050H, keep its low four bits, and store the result at 2051H.',c:[['[2050H]=5AH','[2051H]=0AH'],['[2050H]=0F3H','[2051H]=3']],h:'Load, mask, store.',a:'LD A,(2050H)|AND 0FH|LD (2051H),A|HALT'}},
{t:'Setting, clearing and flipping',b:[table(['To do this','Use','With 1s where'],['Turn bits off','AND','you want to keep'],['Turn bits on','OR','you want a 1'],['Flip bits','XOR','you want a change']),"[[CPL]] flips every bit of A at once.","This is how programs control hardware, where each bit may be one light or motor."],
 x:'LD A,81H|OR 04H;85H|XOR 01H;84H|CPL;7BH|HALT',w:['A'],
 q:[['Which operation turns bit 7 on without changing others?',['AND 80H','OR 80H','XOR 7FH'],1,'OR with 1 always gives 1. OR with 0 changes nothing.'],['What does XOR of A with itself give?',['0FFH','00H'],1,'Every bit is compared with an equal bit.']],
 k:{d:'Read the byte at 2050H. Turn bit 7 on and bit 0 off, then store it at 2051H.',c:[['[2050H]=3','[2051H]=82H'],['[2050H]=55H','[2051H]=0D4H']],h:'To turn off only bit 0, AND with 0FEH.',a:'LD A,(2050H)|OR 80H|AND 0FEH|LD (2051H),A|HALT'}},
{t:'Moving bits sideways',b:["[[RLCA]] moves every bit of A one place left. The bit that falls off the end comes back on the right. [[RRCA]] goes the other way.","Moving left one place <b>doubles</b> a number, if nothing falls off. Moving four places swaps the two hex digits.","[[ADD A,A]] is another easy way to double."],
 n:[['Rotate','Move all bits along, with the end bit coming back at the other side.']],
 x:'LD A,05H|RLCA|RLCA|RLCA|RLCA;now 50H|HALT',w:['A','fC'],
 q:[['A = 06H. What is it after one [[RLCA]]?',['03H','0CH','60H'],1,'One place left doubles it.'],['A = 1AH. What is it after four?',['0A1H','2AH'],0,'The two hex digits change places.']],
 k:{d:'Multiply the byte at 2050H by 4 and store it at 2051H. The answer fits in a byte.',c:[['[2050H]=3','[2051H]=0CH'],['[2050H]=20H','[2051H]=80H']],h:'Double it twice.',a:'LD A,(2050H)|ADD A,A|ADD A,A|LD (2051H),A|HALT'}}
]},
{t:'Talking to the outside world',l:[
{t:'Ports',b:["Lights, switches and keyboards connect through <b>ports</b>. A port has a number from 00H to FFH, separate from memory.","[[OUT (00H),A]] sends A to port 00H. [[IN A,(01H)]] reads port 01H into A. If eight lights are on port 00H, each bit controls one light."],
 n:[['Port','A numbered connection between the CPU and a device.']],
 x:'LD A,55H|OUT (00H),A;send|IN A,(01H);receive|HALT',set:'P01H=0C3H',w:['A','P00H','P01H'],
 q:[['Which register is used for input and output here?',['A','B','HL'],0,'The value passes through A.'],['You send 0FH to eight lights. Which are on?',['The left four','The right four','All'],1,'0FH is 00001111.']],
 k:{d:'Read port 01H, flip every bit, and send the result to port 00H.',c:[['P01H=0FH','P00H=0F0H'],['P01H=0AAH','P00H=55H']],h:'One instruction flips every bit of A.',a:'IN A,(01H)|CPL|OUT (00H),A|HALT'},
 lab:{s:'basic',src:'again:IN A,(01H);read the switches|OUT (00H),A;show them on the LEDs|JP again'}},
{t:'The 8255 port chip',b:["The <b>8255</b> gives you three ports: A, B and C. Before using it, tell it which are inputs and which are outputs. You do this by sending a <b>control word</b> to its fourth address.","Start with 80H, then add 10H if A is an input, 02H if B is, 08H for the upper half of C and 01H for the lower half.","So A in, B and C out is 90H. Here the ports are at 00H, 01H and 02H, and the control word goes to 03H."],
 n:[['Control word','A byte that sets up the 8255.']],
 x:'LD A,90H;A in, B and C out|OUT (03H),A;set up|IN A,(00H);read port A|OUT (01H),A;send to port B|HALT',ppi:true,set:'P00H=3CH',w:['A','P00H','P01H'],
 q:[['Which control word makes every port an output?',['80H','90H','9BH'],0,'Nothing is added, because nothing is an input.'],['What do you add to make port B an input?',['10H','02H','01H'],1,'B uses the 02H bit.']],
 k:{d:'Make port A an output, B an input and C an output. Read B, add 1, and send it to A.',ppi:true,c:[['P01H=7','P00H=8'],['P01H=20H','P00H=21H']],h:'80H plus 02H. A is port 00H and B is port 01H.',a:'LD A,82H|OUT (03H),A|IN A,(01H)|INC A|OUT (00H),A|HALT'}},
{t:'Waiting for a key',b:["Devices are slow. A program often has to ask, again and again, \"is there anything yet?\" This is called <b>polling</b>.","The example reads a port in a loop. While it reads 0, nothing has been pressed, so it jumps back. When a value arrives, it moves on.","Try the full version in the Lab: choose the button below, press Run and type."],
 n:[['Polling','Checking a device repeatedly until it is ready.']],
 x:'wait:IN A,(00H)|CP 00H|JP Z,wait;nothing yet|OUT (02H),A;show it|HALT',set:'P00H=41H',w:['A','fZ','P02H'],
 q:[['What is the weakness of polling?',['It wastes CPU time','It loses the program'],0,'The CPU can do nothing else while it waits.'],['Why does this loop compare with 0?',['0 means no key yet','0 is the letter A'],0,'Any other value is a key code.']],
 lab:{s:'term',src:'LD A,90H|OUT (03H),A|wait:IN A,(00H)|CP 00H|JP Z,wait|CP 0DH;Enter key?|JP NZ,show|LD A,0AH;new line|show:OUT (02H),A|JP wait'}},
{t:'Interrupts',b:["Instead of asking all the time, let the device call you. An <b>interrupt</b> pauses the program, runs a short <b>service routine</b>, then continues as before.","[[EI]] allows interrupts. The CPU then jumps to a fixed address: ((0038H in mode 1|003CH for RST 7.5)). Your routine goes there and ends by allowing interrupts again and returning.","Step until the CPU stops at the halt, press <b>Send interrupt</b>, then keep stepping."],
 n:[['Interrupt','A signal that makes the CPU pause and deal with something.'],['Service routine','The code that deals with it.']],
 x:{z80:'LD SP,2100H|IM 1;always go to 0038H|EI;allow interrupts|wait:HALT;sleep|JP wait|ORG 0038H|LD A,(2050H)|INC A|LD (2050H),A;count it|EI|RET',i8085:'LXI SP,2100H|MVI A,18H;unblock all three|SIM|EI;allow interrupts|wait:HLT;sleep|JMP wait|ORG 003CH|LDA 2050H|INR A|STA 2050H;count it|EI|RET'},irq:true,w:['A','2050H','SP','PC'],
 q:[['Why must SP be set first?',['The return address goes on the stack','Interrupts use HL'],0,'An interrupt saves its return address like a call does.'],['What if the routine does not allow interrupts again?',['Only the first one works','It runs twice'],0,'The CPU turns them off when it accepts one.']]}
]},
{t:'Becoming fluent',l:[
{t:'Bigger numbers',b:["Join two registers and you can count to 65,535. [[ADD HL,DE]] adds two 16-bit numbers and leaves the answer in HL.","In memory, a 16-bit number takes two boxes, with the <b>low byte first</b>. So 1234H at 2050H is stored as 34H, then 12H. [[LD HL,(2050H)]] reads both.","With single bytes you would add the low bytes first, then the high bytes with [[ADC A,B]], which also adds the carry."],
 n:[['Low byte, high byte','The right and left halves of a 16-bit number.']],
 x:'LD HL,12F0H|LD DE,0120H|ADD HL,DE;1410H|LD (2050H),HL;low byte first|HALT',w:['HL','DE','2050H','2051H'],
 q:[['5678H is stored at 2050H. What is at 2050H itself?',['56H','78H'],1,'The low byte comes first.'],['Why add the carry to the high bytes?',['The low bytes may have overflowed','To set the zero flag'],0,'The extra 1 belongs to the next column.']],
 k:{d:'Add the 16-bit numbers at 2050H and 2052H. Store the result at 2054H.',c:[['[2050H]=0F0H, [2051H]=12H, [2052H]=20H, [2053H]=1','[2054H]=10H, [2055H]=14H'],['[2050H]=1, [2051H]=0, [2052H]=0FFH, [2053H]=0','[2054H]=0, [2055H]=1']],h:'Load HL, swap it into DE with [[EX DE,HL]], then load HL again.',a:'LD HL,(2050H)|EX DE,HL|LD HL,(2052H)|ADD HL,DE|LD (2054H),HL|HALT'}},
{t:'Decimal answers with BCD',b:["Clocks and calculators work in decimal. In <b>BCD</b>, each hex digit holds one decimal digit, so 42 is stored as 42H.","The CPU adds in binary: 15H + 27H gives 3CH, which is not a decimal number. [[DAA]] straight after the addition corrects it to 42H."],
 n:[['BCD','Binary-coded decimal: one decimal digit in each half of a byte.']],
 x:'LD A,15H|ADD A,27H;3CH|DAA;42H|HALT',w:['A','fC'],
 q:[['How is decimal 59 written in BCD?',['3BH','59H'],1,'Each digit keeps its own half of the byte.'],['When should [[DAA]] run?',['Straight after the addition','Before it'],0,'It uses the flags left by the addition.']],
 k:{d:'Add the BCD bytes at 2050H and 2051H. Store the BCD answer at 2052H.',c:[['[2050H]=19H, [2051H]=23H','[2052H]=42H'],['[2050H]=45H, [2051H]=38H','[2052H]=83H']],h:'It is an ordinary addition with one extra line.',a:'LD A,(2050H)|LD B,A|LD A,(2051H)|ADD A,B|DAA|LD (2052H),A|HALT'}},
{t:'What makes your CPU special',b:["((The Z80 has shortcuts the 8085 lacks. DJNZ reduces B and jumps in one instruction. JR is a shorter jump for nearby labels. LDIR copies a whole block: HL is the source, DE the destination and BC the count.|The 8085 has built-in help for interrupts and serial data. SIM sets which interrupts are blocked and can send one serial bit. RIM reads both. It has no block copy, so you write a loop.))","((IX and IY point to memory with an offset, which suits records. BIT, SET and RES work on one bit.|Its interrupt pins TRAP, RST 7.5, 6.5 and 5.5 each have their own fixed address, so simple systems need less hardware.))","Switch the CPU at the top left to see what the other one offers."],
 x:{z80:'LD HL,text|LD DE,2050H|LD BC,0005H|LDIR;copy 5 bytes|HALT|text:DB "HELLO"',i8085:'LXI H,text|LXI D,2050H|MVI B,05H|next:MOV A,M|STAX D|INX H|INX D|DCR B|JNZ next|HLT|text:DB "HELLO"'},w:['HL','DE','BC','2050H'],
 q:[['Which CPU has a block copy instruction?',['Z80','8085'],0,'LDIR belongs to the Z80.'],['Which CPU has RIM and SIM?',['Z80','8085'],1,'They control 8085 interrupts and serial data.']],
 k:{d:'Copy the five bytes at 2050H to 2060H.',c:[['[2050H]=1, [2051H]=2, [2052H]=3, [2053H]=4, [2054H]=5','[2060H]=1, [2061H]=2, [2062H]=3, [2063H]=4, [2064H]=5']],h:'((Use LDIR.|Use one pointer for reading, one for writing, and a counter.))',a:{z80:'LD HL,2050H|LD DE,2060H|LD BC,0005H|LDIR|HALT',i8085:'LXI H,2050H|LXI D,2060H|MVI B,05H|next:MOV A,M|STAX D|INX H|INX D|DCR B|JNZ next|HLT'}}},
{t:'Finding mistakes',b:["Everyone writes bugs. What matters is how you look for them.","<b>1.</b> Say what you expect before each step. <b>2.</b> Step until what happens differs. <b>3.</b> The mistake is at that line or just before it.","Usual suspects: a pointer that never moves, a loop label in the wrong place, a flag changed by the line before a jump, a missing halt, or SP never set."],
 n:[['Bug','A mistake in a program.'],['Debugging','Finding and correcting it.']],
 x:'LD B,02H|again:DEC B|INC A;changes the zero flag|JP NZ,again;checks A, not B|HALT',w:['A','B','fZ'],lim:12,
 q:[['Why does the example loop too long?',['The jump checks the result of the wrong line','B is too small'],0,'The zero flag comes from the last arithmetic, which was on A.'],['What is the best first step when debugging?',['Rewrite everything','Step through and compare with what you expected'],1,'Find the first line that surprises you.']],
 k:{d:'This should add the four bytes from 2050H and store the sum at 2060H. It gives a wrong answer. Fix it.',s:'LD HL,2050H|LD B,04H|XOR A|next:ADD A,(HL)|DEC B|JP NZ,next|LD (2060H),A|HALT',c:[['[2050H]=1, [2051H]=2, [2052H]=3, [2053H]=4','[2060H]=0AH'],['[2050H]=5, [2051H]=5, [2052H]=1, [2053H]=0','[2060H]=0BH']],h:'Which byte does it add each time round?',a:'LD HL,2050H|LD B,04H|XOR A|next:ADD A,(HL)|INC HL|DEC B|JP NZ,next|LD (2060H),A|HALT'}},
{t:'Final project',b:["You now know loads, arithmetic, memory, decisions, loops, subroutines, bits and ports. This project uses most of them.","Plan before you type. Decide what each register will hold and write it down. Then write one part, test it, and add the next.","When it passes, solve it again on the other CPU."],
 q:[['What should you do before writing the code?',['Decide what each register will hold','Choose a file name'],0,'A small plan prevents most mistakes.'],['How should you build a longer program?',['All at once','In parts, testing each one'],1,'Small steps make mistakes easy to find.']],
 k:{d:'2050H holds how many numbers there are, at least one. The numbers start at 2051H. Store the largest at 2060H, and how many are zero at 2061H.',c:[['[2050H]=5, [2051H]=3, [2052H]=0, [2053H]=9, [2054H]=0, [2055H]=4','[2060H]=9, [2061H]=2'],['[2050H]=2, [2051H]=0F0H, [2052H]=10H','[2060H]=0F0H, [2061H]=0']],h:'Try B for the count, C for the largest so far, D for the zeros and HL as the pointer.',a:'LD HL,2050H|LD B,(HL);how many|LD C,00H;largest so far|LD D,00H;zeros found|next:INC HL|LD A,(HL)|CP 00H|JP NZ,test|INC D|test:CP C|JP C,skip|LD C,A;a new largest|skip:DEC B|JP NZ,next|LD A,C|LD (2060H),A|LD A,D|LD (2061H),A|HALT'}}
]}
];

/* ===================== THEORY ===================== */
const THEORY=[
{t:'Digital basics',l:[
{t:'Bits and bytes',b:["A computer is built from switches that are either off or on. We write these as 0 and 1. One such value is a <b>bit</b>.","Four bits make a <b>nibble</b> and eight make a <b>byte</b>. Each extra bit doubles the number of patterns, so n bits give 2<sup>n</sup>. A byte has 256 patterns, enough for 0 to 255."],
 q:[['How many patterns can 3 bits make?',['3','6','8'],2,'2 x 2 x 2 = 8.'],['How many nibbles are in a byte?',['2','4','8'],0,'A byte is 8 bits and a nibble is 4.']]},
{t:'Four ways to write a number',b:["The value is the same, only the writing changes.",table(['Base','Digits','Thirteen'],['Binary, 2','0 and 1','1101'],['Octal, 8','0 to 7','15'],['Decimal, 10','0 to 9','13'],['Hex, 16','0 to F','D']),"Each place is worth the base times the place to its right. In binary the places are 1, 2, 4, 8 and so on, so 1101 is 8 + 4 + 1 = 13.","For binary to hex, group the bits in fours from the right."],tool:'num',
 q:[['What is binary 1010 in decimal?',['8','10','12'],1,'8 + 2 = 10.'],['What is binary 0011 1111 in hex?',['3FH','F3H','63H'],0,'0011 is 3 and 1111 is F.']]},
{t:'Negative numbers',b:["Eight bits can also stand for -128 to +127. The leftmost bit is then the <b>sign</b>: 1 means negative.","To make a number negative, <b>flip every bit and add 1</b>. This is called two's complement. For 5: 00000101 becomes 11111010, plus 1 is 11111011, which is FBH.","The CPU does not know which meaning you intend. FBH can be 251 or -5. <b>Overflow</b> means a signed answer went outside the range."],
 q:[['What is FFH as a signed byte?',['-1','255','-127'],0,'Adding 1 to it gives 0.'],['How do you make a number negative?',['Flip every bit','Flip every bit and add 1','Set bit 7'],1,"That is two's complement."]]},
{t:'Logic gates',b:["A <b>gate</b> is a small circuit with a simple rule.",table(['Gate','Output is 1 when'],['AND','all inputs are 1'],['OR','at least one input is 1'],['NOT','the input is 0'],['XOR','the inputs differ'],['NAND','AND would give 0'],['NOR','OR would give 0']),"Join gates and you can add. For two bits, XOR gives the sum and AND gives the carry. That circuit is a <b>half adder</b>."],tool:'logic',
 q:[['Both inputs are 1. What does XOR give?',['0','1'],0,'The inputs are the same.'],['Which gate gives the carry in a half adder?',['OR','AND','NOT'],1,'There is a carry only when both bits are 1.']]},
{t:'Circuits that remember',b:["Gates forget as soon as their inputs change. A <b>flip-flop</b> remembers one bit and changes only when the clock ticks.","A row of flip-flops makes a <b>register</b>, which remembers a whole number. Connected another way, they make a <b>counter</b>, which goes up by one on each tick.","Data can enter a register all at once (parallel) or one bit at a time (serial)."],tool:'logic',
 q:[['How many flip-flops does an 8-bit register need?',['1','8','256'],1,'One for each bit.'],['What tells a flip-flop when to change?',['The clock','The address bus'],0,'It changes on the clock signal.']]}
]},
{t:'The computer as a system',l:[
{t:'What is inside',b:["Every computer takes something in, works on it, and gives something out.",flow('Input','Processor and memory','Output'),"The <b>processor</b> does the work. <b>Memory</b> holds the program and its data. <b>Input and output</b> connect to people and machines. The parts you can touch are <b>hardware</b>. The programs are <b>software</b>.","When the whole processor is on one chip, it is a <b>microprocessor</b>. A computer built around one is a microcomputer."],
 q:[['Is a program hardware or software?',['Hardware','Software'],1,'You cannot touch the instructions themselves.'],['What is a microprocessor?',['A processor on one chip','A small screen'],0,'The Z80 and 8085 are examples.']]},
{t:'The three buses',b:["A <b>bus</b> is a group of wires shared by the parts of a computer.",table(['Bus','Carries','Direction'],['Address','where','out of the CPU'],['Data','what','both ways'],['Control','when and how','mostly fixed for each wire']),"To read memory, the CPU puts an address on the address bus and sends a read signal. Memory answers on the data bus. The Z80 and 8085 have 16 address lines and 8 data lines."],
 q:[['Which bus carries the value itself?',['Address','Data','Control'],1,'The address bus only says where.'],['Why can the Z80 reach 65,536 locations?',['It has 16 address lines','It has 8 data lines'],0,'2 to the power 16 is 65,536.']]},
{t:'From room-sized to pocket-sized',b:["Computers are often grouped by what they were built from: <b>vacuum tubes</b>, then <b>transistors</b>, then small <b>integrated circuits</b>, then whole <b>microprocessors</b>. Today's chips hold billions of transistors.","They are also grouped by size and power. <b>Supercomputers</b> handle huge calculations such as weather. <b>Mainframes</b> serve many users in banks and government. <b>Workstations</b> suit one demanding user. <b>Microcomputers</b> include laptops and phones."],
 q:[['What replaced vacuum tubes?',['Transistors','Microprocessors'],0,'They were smaller, cooler and more reliable.'],['Which would forecast the weather for a country?',['A supercomputer','A workstation'],0,'It needs an enormous number of calculations.']]},
{t:'What makes a processor fast',b:["The <b>clock speed</b> says how many ticks happen each second. 1 MHz is a million and 1 GHz is a thousand million.","The <b>data bus width</b> says how many bits move together. An \"8-bit processor\" like the Z80 moves 8.","The <b>instruction set</b> also matters, along with the number of cores and how well the chip stays cool. A faster clock alone does not guarantee a faster computer."],
 q:[['How many bytes can a 64-bit data bus move at once?',['4','8','64'],1,'64 bits divided by 8 is 8 bytes.'],['Is the chip with the highest clock speed always fastest?',['Yes','No'],1,'Design matters too.']]},
{t:'Harvard and Von Neumann',b:["In a <b>Von Neumann</b> design, instructions and data share one memory and one set of buses. It is simple, but the CPU must take turns.","In a <b>Harvard</b> design, they have separate memories and buses, so both can be fetched at once.","Think of one door used for entering and leaving, compared with two. Typical Z80 and 8085 systems use one shared memory."],
 q:[['Which design has separate memories for code and data?',['Harvard','Von Neumann'],0,'It has two paths.'],['What is the main benefit of Harvard?',['It needs fewer wires','It can fetch both at once'],1,'The two paths work together.']]}
]},
{t:'Memory',l:[
{t:'RAM and ROM',b:["<b>RAM</b> is a whiteboard: you can write and wipe it, but it is empty when the power goes. <b>ROM</b> is a printed page: it stays, and you normally only read it.","A small system keeps its program in ROM, so it can start, and its changing data and stack in RAM. Memory that loses its contents without power is called <b>volatile</b>."],
 q:[['Where would a washing machine keep its program?',['RAM','ROM'],1,'It must still be there after a power cut.'],['Is RAM volatile?',['Yes','No'],0,'It forgets without power.']]},
{t:'Kinds of RAM and ROM',b:["<b>Static RAM</b> uses flip-flops. It is fast and needs no refresh, but is larger and costs more, so it suits cache. <b>Dynamic RAM</b> stores charge in tiny capacitors. It is small and cheap, so it suits main memory, but the charge leaks and must be refreshed.",table(['ROM type','Written','Erased'],['Mask ROM','at the factory','never'],['PROM','once by the user','never'],['EPROM','by the user','with ultraviolet light'],['EEPROM, flash','by the user','electrically'])],
 q:[['Which RAM needs refreshing?',['Static','Dynamic'],1,'Its capacitors leak.'],['Which ROM is erased with ultraviolet light?',['EPROM','EEPROM','PROM'],0,'It has a window for the light.']]},
{t:'Reading a chip size',b:["A chip marked <b>4K x 8</b> has 4K locations with 8 bits in each. In memory sizes, K means 1,024.","<b>Address lines:</b> find the power of 2 that gives the number of locations. 4K is 4 x 1,024 = 4,096 = 2<sup>12</sup>, so 12 lines.","<b>Data lines:</b> the same as the word size, here 8. <b>Capacity:</b> 4,096 x 8 bits = 4 KB."],tool:'mem',
 q:[['How many address lines does a 2K x 8 chip need?',['8','11','12'],1,'2 x 1,024 = 2,048, which is 2 to the power 11.'],['How many data lines does it have?',['2','8','11'],1,'The word size is 8 bits.']]},
{t:'Reading, writing and storing',b:["A memory chip listens only when it is <b>selected</b>. Then the read or write signal says what to do.","Reading copies a value out and leaves it there. Writing replaces the old value.","Sizes grow by 1,024: KB, MB, GB, TB. Main memory is what the CPU uses directly. <b>Storage</b>, such as an SSD or memory card, is slower and larger, and keeps files without power."],
 q:[['What happens to a value when it is read?',['It stays','It is erased'],0,'Reading makes a copy.'],['What must happen before a chip responds?',['It must be selected','It must be erased'],0,'The chip select signal wakes it.']]}
]},
{t:'Inside the CPU',l:[
{t:'The main parts',b:["A CPU has three main parts. The <b>control unit</b> reads instructions and directs everything. The <b>registers</b> hold a few numbers. The <b>ALU</b>, arithmetic and logic unit, calculates.","The current opcode waits in the <b>instruction register</b> while it is decoded. A clock, usually driven by a crystal, keeps every part in step."],
 q:[['Which part adds two numbers?',['ALU','Control unit'],0,'It does arithmetic and logic.'],['What does the instruction register hold?',['The current opcode','The final answer'],0,'It holds it while it is decoded.']]},
{t:'Fetch, decode, execute',b:["The CPU does the same three things for ever.",flow('Fetch the instruction','Decode it','Execute it'),"<b>Fetch:</b> read the byte at the address in PC, then move PC on. <b>Decode:</b> work out what it means. <b>Execute:</b> do it, which may need more reads or writes.","Load a program, open <b>Inside CPU</b> and press Step to watch the bytes move."],
 q:[['What happens first?',['Decode','Fetch','Execute'],1,'It must have an instruction before it can decode it.'],['When does PC move on?',['As bytes are fetched','Only at a jump'],0,'It always points to the next byte.']]},
{t:"The programmer's view",b:["The <b>programmer's model</b> shows only the registers you can use.",table(['Registers','Z80','8085'],['A, F, B, C, D, E, H, L','Yes','Yes'],['PC and SP','Yes','Yes'],['Alternate set','Yes','No'],['IX and IY','Yes','No'],['I and R','Yes','No']),"General-purpose registers hold whatever you like. Special-purpose ones, such as PC and SP, have fixed jobs."],tool:'model',
 q:[['Which CPU has an alternate set of registers?',['Z80','8085'],0,'It can swap in a second set.'],['Is SP general-purpose or special-purpose?',['General','Special'],1,'Its job is to track the stack.']]},
{t:'The flags in detail',b:[table(['Flag','Set to 1 when'],['Sign','bit 7 of the result is 1'],['Zero','the result is 0'],['Carry','the answer did not fit, or a borrow was needed'],['Half or auxiliary carry','there was a carry between the two hex digits'],['Parity','the number of 1s is even']),"On the Z80, the parity flag also reports signed overflow after arithmetic, and an extra <b>N</b> flag remembers a subtraction. The 8085 has the five flags above."],
 q:[['A result is 03H. What is the parity flag after a logic operation?',['1','0'],0,'It has two 1s, an even number.'],['Which flag is found only on the Z80?',['N','Zero'],0,'N marks a subtraction.']]},
{t:'Addressing modes',b:["An <b>addressing mode</b> is the way an instruction says where its data is.",table(['Mode','Z80','8085'],['Immediate: in the instruction','LD A,5','MVI A,5'],['Register','LD A,B','MOV A,B'],['Direct: address given','LD A,(2050H)','LDA 2050H'],['Register indirect: address in a pair','LD A,(HL)','MOV A,M'],['Implied: nothing to say','CPL','CMA']),"The Z80 adds two more. <b>Relative</b> jumps give a distance instead of an address, as in JR. <b>Indexed</b> adds an offset to IX or IY."],
 q:[['HL holds the address of the data. Which mode is this?',['Immediate','Register indirect','Direct'],1,'The register pair points to the data.'],['The number is written in the instruction. Which mode?',['Immediate','Implied'],0,'The data follows immediately.']]},
{t:'Clock, cycles and time',b:["A <b>T-state</b> is one clock tick. A <b>machine cycle</b> is one trip to memory or a port, and takes several T-states. An <b>instruction cycle</b> is everything needed for one instruction.","Time for one tick = 1 divided by the clock frequency. At 2 MHz it is 0.5 microseconds, so an instruction of 7 T-states takes 3.5 microseconds."],
 q:[['At 2 MHz, how long do 10 T-states take?',['5 microseconds','20 microseconds','10 microseconds'],0,'10 x 0.5 = 5.'],['Which is longest?',['T-state','Machine cycle','Instruction cycle'],2,'It is made of one or more machine cycles.']]}
]},
{t:'Connecting devices',l:[
{t:'Interfaces, serial and parallel',b:["Devices differ from the CPU in speed and signals. An <b>interface</b> sits between them and translates.","<b>Parallel</b> sends many bits side by side on many wires. <b>Serial</b> sends them one after another on few wires. Serial needs less cable and works well at high speed, so USB and most modern ports use it.","A <b>handshake</b> is a pair of signals: \"here is the data\" and \"I have it\"."],
 q:[['Which needs fewer wires?',['Serial','Parallel'],0,'Bits share the same wire.'],['What is a handshake for?',['Agreeing when data is ready and received','Making data smaller'],0,'It keeps both sides in step.']]},
{t:'The 8255',b:["The 8255 connects a CPU to devices through three 8-bit ports, A, B and C. Two address lines choose between them and the control register.",table(['A1 A0','Selects'],['0 0','Port A'],['0 1','Port B'],['1 0','Port C'],['1 1','Control register']),"The control word sets each port as input or output. Port C can be split into two halves of four bits. Extra modes add handshake signals, using some lines of port C."],
 q:[['A1 = 1 and A0 = 0. What is selected?',['Port B','Port C','Control register'],1,'1 0 is port C.'],['Can the two halves of port C have different directions?',['Yes','No'],0,'Each half has its own bit in the control word.']]},
{t:'Memory maps',b:["A <b>memory map</b> shows what each address is used for. For example:",table(['Addresses','Use'],['0000H to 1FFFH','ROM, 8 KB, program'],['2000H to FFFFH','RAM, 56 KB, data and stack']),"Devices can use a <b>separate port space</b>, reached with IN and OUT. Or they can be <b>memory-mapped</b>: given ordinary addresses, so any memory instruction can reach them, at the cost of some memory space."],
 q:[['How are memory-mapped devices reached?',['With ordinary memory instructions','Only with IN and OUT'],0,'They look like memory.'],['Why is ROM often placed at 0000H?',['The CPU starts there after a reset','It is faster there'],0,'The first instruction must already be present.']]},
{t:'Polling, interrupts and DMA',b:["There are three ways to move data between a device and memory.","<b>Polling:</b> the CPU keeps asking. Simple, but it wastes time. <b>Interrupt:</b> the device calls when it is ready, so the CPU can work meanwhile. <b>DMA:</b> a separate controller moves the data straight to memory. This suits large, fast transfers.","Some interrupts can be <b>masked</b>, or turned off. Others cannot, and are kept for urgent events such as power failure."],
 q:[['Which is best for moving a large block quickly?',['Polling','DMA'],1,'The CPU does not handle each byte.'],['What does masking an interrupt do?',['Makes the CPU ignore it','Makes it faster'],0,'A masked interrupt has to wait.']]}
]},
{t:'Microcontrollers',l:[
{t:'Microprocessor or microcontroller?',b:["A <b>microprocessor</b> is only the CPU. You add memory and ports as separate chips. A <b>microcontroller</b> has CPU, memory, ports and timers together on one chip.",table(['','Microprocessor','Microcontroller'],['Memory and ports','you choose how much','fixed on the chip'],['Power use','higher','lower'],['Best for','general computers','one dedicated job']),"A laptop needs a microprocessor. A kettle that switches itself off needs a microcontroller."],
 q:[['Which would you use in a TV remote?',['Microcontroller','Microprocessor'],0,'It does one small job on a battery.'],['Is the amount of RAM on a microcontroller fixed?',['Yes','No'],0,'It is built into the chip.']]},
{t:'Embedded and control systems',b:["An <b>embedded system</b> is a small computer hidden inside a product to do one job.",flow('Sensors','Microcontroller','Motors, lights, displays'),"A <b>control system</b> measures, compares with a target, and acts. An egg incubator is a good example: read the temperature, compare it with 37.5 degrees, switch the heater on or off, repeat.","<b>Real-time</b> means the answer must come soon enough to be useful, not simply that it is fast."],
 q:[['In an incubator, what is the thermometer?',['An input','An output'],0,'It gives information to the controller.'],['What are the three steps of control?',['Measure, compare, act','Save, print, stop'],0,'They repeat for as long as it runs.']]},
{t:'RISC, CISC and other types',b:["A <b>CISC</b> processor has many instructions, some doing several jobs over several clock ticks. A <b>RISC</b> processor has fewer, simpler ones, designed to finish about one per tick.","Microcontrollers are also described by <b>width</b> (8, 16 or 32 bits), by <b>Harvard or Von Neumann</b> design, and by whether the program memory is inside the chip or outside it."],
 q:[['Which style prefers simple, quick instructions?',['RISC','CISC'],0,'The R stands for reduced.'],['The Z80 can copy a block with one instruction. Which style is that?',['RISC','CISC'],1,'One instruction does many steps.']]},
{t:'Choosing a microcontroller',b:["Start from the job, not from the chip. Draw a block diagram of the inputs and outputs, and a flowchart of the program.","Then ask: how many pins? How much memory? Does it need analogue inputs, timers or links such as UART, I2C or SPI? Battery or mains? What will it cost, and are good tools available?","A <b>development board</b> puts the chip on a ready-made circuit so you can test ideas. Arduino Uno is a common one. A Raspberry Pi is different: it is a small computer with a microprocessor, although the Pico model uses a microcontroller."],
 q:[['What should you do first?',['Draw the inputs, outputs and program steps','Buy the fastest chip'],0,'The job decides the chip.'],['What is a development board for?',['Testing ideas easily','Replacing the program'],0,'The circuit around the chip is already built.']]}
]}
];

/* ===================== STATE ===================== */
if(window.addLessons)window.addLessons(PROG,THEORY);
const TRACK={prog:{n:'Programming',u:PROG},theory:{n:'Theory',u:THEORY}};
const FLAT={};
for(const t in TRACK){
  FLAT[t]=[];
  TRACK[t].u.forEach((u,i)=>{
    u.l.forEach((L,j)=>FLAT[t].push({L,u,i,j,key:`${TRACK[t].n}: ${L.t}`}));
    FLAT[t].push({rev:true,u,i,key:`${TRACK[t].n} review: ${u.t}`});
  });
}
const CK='microtwin-course';
let cs={tr:'prog',at:{prog:0,theory:0},q:{},ok:{},code:{}};
try{const x=JSON.parse(localStorage.getItem(CK));if(x&&TRACK[x.tr])cs={tr:x.tr,at:{prog:Math.min(FLAT.prog.length-1,Math.max(0,+x.at.prog||0)),theory:Math.min(FLAT.theory.length-1,Math.max(0,+x.at.theory||0))},q:x.q||{},ok:x.ok||{},code:x.code||{}}}catch(e){}
const keepCs=()=>{try{localStorage.setItem(CK,JSON.stringify(cs))}catch(e){}};
const here=()=>FLAT[cs.tr][cs.at[cs.tr]],isDone=o=>!!more.les[o.key];
let B={k:''},R=null,res=null,showA=false,showH=false;
const loadInto=(c,a)=>{for(const L of a.lines)L.bytes.forEach((b,k)=>{c.mem[L.addr+k]=b})};
function bench(o){
  const L=o.L,k=o.key+app.id;if(B.k===k)return;
  const a=assemble(code(L.x,app.id),app.id),c=new CPU(app.id,{...CFG(),ppi:!!L.ppi});loadInto(c,a);
  for(const q of parseSpec(L.set)){if(q.k==='mem')c.mem[q.a]=q.v;if(q.k==='port')c.ports[q.a]=q.v}
  c.power('zero',a.start);B={k,a,c,last:null,m:''};
}
function look(c,w,s=c.s){
  if(/^f/.test(w)){const b={Z:6,C:0,S:7}[w[1]];return[{Z:'Zero flag',C:'Carry flag',S:'Sign flag'}[w[1]],String(s.F>>b&1),'']}
  if(w==='T')return['T-states',String(s.T),''];
  if(/^P\d/.test(w)){const v=c.ports[num(w.slice(1))];return['Port '+w.slice(1),h2(v),v]}
  if(/^\d/.test(w)){const v=c.mem[num(w)];return['Memory '+w,h2(v),v]}
  const v={BC:s.B<<8|s.C,DE:s.D<<8|s.E,HL:s.H<<8|s.L}[w];
  return v!==undefined||w==='SP'||w==='PC'?[w,h4(v!==undefined?v:s[w]),'']:[w,h2(s[w]),s[w]];
}
function changed(w){
  const r=B.last;if(!r)return false;
  if(/^P\d/.test(w))return r.io.some(i=>i.d==='out'&&i.p===num(w.slice(1)));
  if(/^\d/.test(w))return r.w.some(x=>x[0]===num(w));
  return w!=='T'&&w!=='PC'&&look(B.c,w,r.before)[1]!==look(B.c,w)[1];
}
function markDone(o){
  const L=o.L,q=cs.q[o.key]||{},all=L.q.every((_,i)=>q[i]===L.q[i][2]),t=!L.k||cs.ok[o.key+'|z80']||cs.ok[o.key+'|i8085'];
  if(all&&t&&!more.les[o.key]){more.les[o.key]=1;saveMore()}
}

/* ===================== SCREEN ===================== */
function exHTML(o){
  bench(o);const L=o.L,c=B.c,s=c.s,cur=s.halted?-1:B.a.at.get(s.PC),end=s.halted&&!s.pend;
  return`<div class="cocard"><h3>Watch it run</h3><div class="row"><button data-act="costep" ${end?'disabled':''}>Step</button>${L.irq?'<button data-act="coirq">Send interrupt</button>':`<button data-act="corun" ${end?'disabled':''}>Run</button>`}<button data-act="corst">Start again</button><button data-act="coopen">Open in Code</button></div>
  <table class="colist">${B.a.lines.map(l=>`<tr class="${l.i===cur?'cur':''}"><td class="dim">${l.bytes.slice(0,3).map(h2).join(' ')}</td><td>${esc(B.a.raw[l.i])}</td></tr>`).join('')}</table>
  <div class="covals">${L.w.map(w=>{const v=look(c,w);return`<div class="${changed(w)?'chg':''}">${v[0]}<b>${v[1]}</b>${v[2]===''?'':v[2]+' decimal'}</div>`}).join('')}</div>
  <p style="margin:0;min-height:40px" role="status">${esc(B.m||(B.last?say(B.last,c.z):'Press Step to run the highlighted line.'))}</p></div>`;
}
function quizHTML(o){
  const a=cs.q[o.key]||{};
  return`<div class="cocard"><h3>Check yourself</h3>${o.L.q.map((q,i)=>`<div class="coq"><div>${i+1}. ${md(q[0])}</div><div class="row">${q[1].map((x,j)=>`<button data-act="coq:${i}:${j}" class="${a[i]===j?(j===q[2]?'right':'wrong'):''}" aria-pressed="${a[i]===j}">${md(x)}</button>`).join('')}</div>${a[i]===undefined?'':`<div role="status">${a[i]===q[2]?'Correct. '+md(q[3]):'Not quite. Try another answer.'}</div>`}</div>`).join('')}</div>`;
}
const starter=o=>o.L.k.s?code(o.L.k.s,app.id):S('; write your program here||'+(app.id==='z80'?'HALT':'HLT'));
function taskHTML(o){
  const k=o.L.k,id=o.key+'|'+app.id,v=cs.code[id]===undefined?starter(o):cs.code[id];
  return`<div class="cocard"><h3>Your turn${cs.ok[id]?' (done)':''}</h3><p>${md(k.d)}</p><textarea id="cosrc" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="Your program">${esc(v)}</textarea>
  <div class="row" style="margin-top:8px"><button data-act="cocheck" class="go" style="background:var(--sel);font-weight:600">Check my program</button><button data-act="cohint">Hint</button><button data-act="coans">${showA?'Hide':'Show'} an answer</button><button data-act="cotask">Open in Code</button><button data-act="coclear">Clear</button></div>
  ${showH?`<p class="cores">${md(k.h)}</p>`:''}${res?`<p class="cores ${res.ok?'good':'no'}" role="status">${esc(res.m)}</p>`:''}${showA?`<pre>${esc(code(k.a,app.id))}</pre>`:''}</div>`;
}
function reviewHTML(o){
  if(!R||R.key!==o.key){
    const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    R={key:o.key,done:false,q:mix(o.u.l.flatMap(l=>l.q)).slice(0,8).map(q=>({q,o:mix(q[1].map((_,i)=>i)),a:null}))};
  }
  const right=R.q.filter(x=>x.a===x.q[2]).length,need=Math.ceil(R.q.length*.8);
  return`<div class="cocard" style="max-width:860px"><p>${R.q.length} questions from this unit. Get at least ${need} right to pass.</p>${R.q.map((x,i)=>`<div class="coq"><div>${i+1}. ${md(x.q[0])}</div><div class="row">${x.o.map(j=>`<button data-act="corev:${i}:${j}" ${R.done?'disabled':''} class="${R.done?(j===x.q[2]?'right':x.a===j?'wrong':''):''}" aria-pressed="${x.a===j}">${md(x.q[1][j])}</button>`).join('')}</div>${R.done&&x.a!==x.q[2]?`<div>${md(x.q[3])}</div>`:''}</div>`).join('')}
  ${R.done?`<p class="cores ${right>=need?'good':'no'}" role="status">${right} of ${R.q.length} correct. ${right>=need?'Unit complete.':'Read the notes above, look back at those lessons, then try again.'}</p><button data-act="coagain">Try new questions</button>`:`<button data-act="comark" ${R.q.some(x=>x.a===null)?'disabled':''}>Mark my answers</button>`}</div>`;
}
function courseHTML(){
  const F=FLAT[cs.tr],n=cs.at[cs.tr],o=here(),done=F.filter(isDone).length,prog=cs.tr==='prog';
  const side=TRACK[cs.tr].u.map((u,i)=>{const it=F.map((x,k)=>[x,k]).filter(([x])=>x.i===i),d=it.filter(([x])=>isDone(x)).length;return`<details ${o.i===i?'open':''}><summary>${i+1}. ${u.t} <span class="dim" style="font-weight:400">${d}/${it.length}</span></summary>${it.map(([x,k])=>`<button data-act="cogo:${k}" aria-pressed="${k===n}"><span>${isDone(x)?'\u2713':''}</span><span>${x.rev?'Unit review':x.L.t}</span></button>`).join('')}</details>`}).join('');
  let body;
  if(o.rev)body=reviewHTML(o);
  else{
    const L=o.L,tool=L.tool?`<button data-act="tool:${L.tool}">Open the matching tool</button>`:'',lab=L.lab?'<button data-act="colab">Try it in the Lab</button>':'';
    const text=`<div class="cocard cotext">${L.b.map(p=>/^<(table|div)/.test(p)?md(p):`<p>${md(p)}</p>`).join('')}${tool||lab?`<div class="row">${tool}${lab}</div>`:''}</div>${L.n?`<div class="cocard"><h3>New words</h3><dl class="conew">${L.n.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl></div>`:''}`;
    const right=(L.x?exHTML(o):'')+(L.k?taskHTML(o):'');
    body=right?`<div class="cobody two"><div class="cocol">${text}${quizHTML(o)}</div><div class="cocol">${right}</div></div>`:`<div class="cobody" style="max-width:860px"><div class="cocol">${text}${quizHTML(o)}</div></div>`;
  }
  return`<div class="co"><nav class="coside" aria-label="Lessons"><div class="cotr"><button data-act="cotr:prog" aria-pressed="${prog}">Programming</button><button data-act="cotr:theory" aria-pressed="${!prog}">Theory</button></div><div>${done} of ${F.length} complete</div><div class="cobar"><i style="width:${done*100/F.length}%"></i></div>${side}</nav>
  <div><div class="cohead"><h2>${o.rev?'Unit review: '+o.u.t:o.L.t}</h2><span class="dim">Unit ${o.i+1}${o.rev?'':`, lesson ${o.j+1} of ${o.u.l.length}`}${prog?`. Teaching the ${cpu.ch.name}: change it at the top left`:''}${isDone(o)?'. Complete':''}</span></div>${body}<div class="conav"><button data-act="cogo:${n-1}" ${n?'':'disabled'}>Previous</button><button data-act="cogo:${n+1}" class="${isDone(o)?'go':''}" ${n<F.length-1?'':'disabled'}>Next</button></div></div></div>`;
}
const TABS=[['lessons','Course'],['tools','Tools'],['practice','Practice'],['chal','Challenges'],['ref','Instruction reference']];
const drawLearnC=drawLearn;
drawLearn=function(){
  const E=$('#ws-learn');
  if(app.learn!=='lessons'){drawLearnC();const b=E.querySelector('[data-act="learn:lessons"]');if(b)b.textContent='Course';return}
  const y=E.scrollTop,f=document.activeElement&&E.contains(document.activeElement)&&document.activeElement.dataset?document.activeElement.dataset.act:'';
  E.innerHTML=strip('learn',TABS,'lessons')+courseHTML();E.scrollTop=y;
  if(f){const b=[...E.querySelectorAll('[data-act]')].find(x=>x.dataset.act===f&&!x.disabled);if(b)b.focus({preventScroll:true})}
};
document.addEventListener('input',e=>{if(e.target.id==='cosrc'){cs.code[here().key+'|'+app.id]=e.target.value;keepCs()}});

/* ===================== ACTIONS ===================== */
const fresh=()=>{B={k:''};res=null;showA=showH=false;R=null};
const chipC=ACT.chip;
ACT.chip=id=>{if(id!==app.id){res=null;showA=showH=false}chipC(id)};
ACT.cotr=t=>{cs.tr=t;keepCs();fresh();drawLearn();$('#ws-learn').scrollTop=0};
ACT.cogo=k=>{k=+k;if(k<0||k>=FLAT[cs.tr].length)return;cs.at[cs.tr]=k;keepCs();fresh();drawLearn();$('#ws-learn').scrollTop=0};
ACT.coq=(i,j)=>{const o=here();(cs.q[o.key]=cs.q[o.key]||{})[i]=+j;keepCs();markDone(o);drawLearn()};
const benchStep=()=>{const c=B.c;if(!c.s.halted&&!c.irq()&&!B.a.at.has(c.s.PC)){B.m='The program ran past its last line.';return null}const r=c.step();if(r){B.last=r;B.m=''}return r};
ACT.costep=()=>{if(!benchStep()&&B.c.s.halted&&here().L.irq)B.m='The CPU is waiting. Press Send interrupt.';else if(B.c.s.halted&&here().L.irq)B.m='The CPU is now waiting. Press Send interrupt.';drawLearn()};
ACT.corun=()=>{const m=here().L.lim||20000;let n=0;while(n<m&&!B.c.s.halted&&benchStep())n++;if(!B.c.s.halted&&n>=m)B.m=`Still looping after ${m} steps. Press Step to see why.`;drawLearn()};
ACT.coirq=()=>{B.c.s.pend|=2;B.m='Interrupt sent. Press Step.';drawLearn()};
ACT.corst=()=>{B={k:''};drawLearn()};
ACT.coopen=()=>openProgram(app.id,code(here().L.x,app.id));
ACT.cotask=()=>openProgram(app.id,$('#cosrc').value);
ACT.colab=()=>{const L=here().L.lab;if(!openProgram(app.id,code(L.src,app.id)))return;ACT.ws('lab');SET.setup(L.s)};
ACT.cohint=()=>{showH=!showH;drawLearn()};
ACT.coans=()=>{showA=!showA;drawLearn()};
ACT.coclear=()=>{if(!confirm('Clear your program for this lesson?'))return;delete cs.code[here().key+'|'+app.id];res=null;keepCs();drawLearn()};
function judge(src,k,id){
  const a=assemble(src,id);
  if(a.errs.length)return{ok:false,m:`Line ${a.errs[0].i+1}: ${a.errs[0].m}`};
  if(!a.at.size)return{ok:false,m:'Write at least one instruction first.'};
  for(const[set,want]of k.c){
    const m=runProgram(a,parseSpec(set),60000,k.ppi),w=set?` with ${set.replace(/\[|\]/g,'')}`:'';
    if(!m.s.halted)return{ok:false,m:`Your program did not stop${w}. Check the loop and the ${id==='z80'?'HALT':'HLT'}.`};
    const f=failed(m,parseSpec(want));if(f.length)return{ok:false,m:`Not yet. Tested${w||' once'}, it should give ${f.join(', ').replace(/\[|\]/g,'')}.`};
  }
  return{ok:true,m:'Correct. Your program passed every test.'};
}
ACT.cocheck=()=>{
  const o=here(),v=$('#cosrc').value;cs.code[o.key+'|'+app.id]=v;res=judge(v,o.L.k,app.id);
  if(res.ok){cs.ok[o.key+'|'+app.id]=1;markDone(o);if(!isDone(o))res.m+=' Answer the questions to complete the lesson.';else if(!cs.ok[o.key+'|'+other(app.id)])res.m+=` For extra practice, try it on the ${CHIPS[other(app.id)].name}.`}
  keepCs();drawLearn();
};
ACT.corev=(i,j)=>{R.q[i].a=+j;drawLearn()};
ACT.comark=()=>{const o=here();R.done=true;if(R.q.filter(x=>x.a===x.q[2]).length>=Math.ceil(R.q.length*.8)&&!isDone(o)){more.les[o.key]=1;saveMore()}drawLearn()};
ACT.coagain=()=>{R=null;drawLearn()};

/* ===================== TESTS ===================== */
const selfTestC=selfTest;
selfTest=function(){
  const out=selfTestC(),was=[cs,app.learn,app.ws,B,R,res],bad1=[],bad2=[],bad3=[],bad4=[];
  for(const id of['z80','i8085'])for(const o of FLAT.prog)if(!o.rev){
    const L=o.L,n=`${CHIPS[id].name} ${L.t}`;
    try{
      if(L.x){const a=assemble(code(L.x,id),id);if(a.errs.length)bad1.push(`${n}: ${a.errs[0].m}`);else if(!L.irq&&!L.lim&&!runProgram(a,parseSpec(L.set),20000,L.ppi).s.halted)bad1.push(n+' does not stop')}
      if(L.k){const r=judge(code(L.k.a,id),L.k,id);if(!r.ok)bad2.push(`${n}: ${r.m}`);if(L.k.s&&judge(code(L.k.s,id),L.k,id).ok)bad2.push(n+' passes before it is solved')}
    }catch(e){bad1.push(`${n}: ${e.m||e.message}`)}
  }
  const keys=new Set();
  for(const t in FLAT)for(const o of FLAT[t]){
    if(keys.has(o.key))bad3.push('repeated '+o.key);keys.add(o.key);if(o.rev)continue;
    if(o.L.q.length!==2||o.L.q.some(q=>q[1][q[2]]===undefined||!q[3]))bad3.push(o.key);
    const text=[...o.L.b,...o.L.q.flatMap(q=>[q[0],q[3],...q[1]]),o.L.k?o.L.k.h:''].join(' ');
    for(const m of text.matchAll(/\[\[([^|\]]+)\]\]/g))if(assemble(m[1],'z80').errs.length)bad3.push(m[1]);
  }
  try{cs={tr:'prog',at:{prog:0,theory:0},q:{},ok:{},code:{}};app.learn='lessons';for(const t in FLAT){cs.tr=t;FLAT[t].forEach((o,i)=>{cs.at[t]=i;B={k:''};R=null;drawLearn();if(o.L&&o.L.x){benchStep();drawLearn()}})}}catch(e){bad4.push(`${here().key}: ${e.m||e.message}`)}
  [cs,app.learn,,B,R,res]=was;ACT.ws(was[2]);
  const add=(n,b)=>out.push([n+(b.length?': '+b.slice(0,5).join('; '):''),!b.length]);
  add('Course: every example works on both CPUs',bad1);add('Course: every answer passes its own test',bad2);add('Course: questions and code words are valid',bad3);add('Course: every lesson opens',bad4);
  return out;
};
if(app.ws==='learn')drawLearn();
}
