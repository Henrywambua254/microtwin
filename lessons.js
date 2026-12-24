'use strict';
/* More lessons, placed inside the units of the course. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const table=(h,...r)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(q=>`<tr>${q.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const steps=(...a)=>`<div><ol>${a.map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
const shape=d=>`<svg viewBox="0 0 90 40" width="90" height="40" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
const flowchart=`<div><svg viewBox="0 0 430 442" role="img" aria-label="Flowchart: get the temperature, ask if it is lower than 20, choose 1 or 0, give the answer, end" style="display:block;width:100%;max-width:430px;height:auto;font-size:14px">
<g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="100" y="10" width="120" height="34" rx="17"/><path d="M160 44V70M75 70H255L240 110H65ZM160 110V136M160 136L265 186L160 236L55 186ZM160 236V266M265 186H345V266M160 302V336M345 302V319H160M75 336H255L240 376H65ZM160 376V402"/><rect x="85" y="266" width="150" height="36"/><rect x="275" y="266" width="140" height="36"/><rect x="100" y="402" width="120" height="34" rx="17"/></g>
<g fill="currentColor">${[[160,70],[160,136],[160,266],[345,266],[160,336],[160,402]].map(([x,y])=>`<path d="M${x-5} ${y-8}h10l-5 8z"/>`).join('')}</g>
<g fill="currentColor" text-anchor="middle"><text x="160" y="32">Start</text><text x="160" y="95">Get the temperature</text><text x="160" y="191">Lower than 20?</text><text x="160" y="289">Answer = 0</text><text x="345" y="289">Answer = 1</text><text x="160" y="361">Give the answer</text><text x="160" y="424">End</text><text x="300" y="178">Yes</text><text x="180" y="256">No</text></g></svg></div>`;

const ADD=[
/* ===== Programming ===== */
{track:'prog',after:'When a number is too big',L:{t:'Subtracting with a borrow',b:[
"When you take a larger number from a smaller one, the CPU has to <b>borrow</b>. It sets the carry flag to 1 so that it can remember.",
"[[SUB B]] ignores any earlier borrow. [[SBC A,B|SBB B]] pays it back: it takes away B, and then takes away 1 more if the carry flag is 1.",
"<b>Why is that useful?</b> One register can't hold more than FFH. To subtract larger numbers, you work in two halves, just as you do the units and then the tens on paper. If the low half had to borrow, the high half must give up 1.",
"Here is 0320H - 0145H, done in two halves:",
table(['Half','Sum','Answer','Borrow?'],['Low','20H - 45H','DBH','Yes, so carry = 1'],['High','03H - 01H - 1','01H','No, so carry = 0']),
"Put the halves together and the answer is <b>01DBH</b>.",
"Use the plain subtraction for the <b>low</b> half, because nothing came before it. Use the one with borrow for the <b>high</b> half."],
n:[['borrow','Taking 1 from the next higher part, because this part is too small'],['low half','The last two hex digits of a four-digit number'],['high half','The first two hex digits of a four-digit number']],
x:{z80:'LD A,20H;low half of 0320H|SUB 45H;nothing to pay back yet|LD C,A;keep the low answer, DBH|LD A,03H;high half of 0320H|SBC A,01H;takes 1 more for the borrow|HALT;the answer is 01DBH',i8085:'MVI A,20H;low half of 0320H|SUI 45H;nothing to pay back yet|MOV C,A;keep the low answer, DBH|MVI A,03H;high half of 0320H|SBI 01H;takes 1 more for the borrow|HLT;the answer is 01DBH'},
w:['A','C','fC'],
q:[['A = 09H, B = 02H and the carry flag is 1. What does [[SBC A,B|SBB B]] leave in A?',['07H','06H','0AH'],1,'9 - 2 - 1 = 6. The extra 1 pays back the borrow.'],
['Which subtraction belongs with the low halves?',['The plain one, because there is no earlier borrow','The one with borrow, because it is safer','Either one, because the answer never changes'],0,'Nothing came before the low halves, so there is no borrow to pay back.']],
k:{d:'Work out 0510H - 0230H in two halves. Leave the low half of the answer in C and the high half in A.',c:[['','A=02H, C=0E0H']],h:'Subtract 30H from 10H first and copy the answer to C. Then subtract 02H from 05H, with the borrow.',
a:{z80:'LD A,10H|SUB 30H|LD C,A|LD A,05H|SBC A,02H|HALT',i8085:'MVI A,10H|SUI 30H|MOV C,A|MVI A,05H|SBI 02H|HLT'}}}},

{track:'prog',after:'Larger or smaller',L:{t:'Plan before you code',b:[
"Good programmers plan before they type. A mistake is much easier to fix in a plan than in a finished program. There are four stages:",
table(['Stage','What you make'],['1. Algorithm','The steps in plain English, in order'],['2. Flowchart','The same steps as a picture'],['3. Source code','The steps written as instructions'],['4. Machine code','The bytes that the CPU runs']),
"Let's plan a heater. It should be on when the room is colder than 20 degrees. The answer is 1 for on and 0 for off.",
"<b>Stage 1: the algorithm.</b> There are no instructions here, only clear steps:",
steps('Get the temperature.','Compare it with 20.','If it is lower, the answer is 1.','If it is not, the answer is 0.','Store the answer.','Stop.'),
"<b>Stage 2: the flowchart.</b> Each shape has its own meaning:",
table(['Shape','Meaning'],[shape('M18 6H72A14 14 0 0 1 72 34H18A14 14 0 0 1 18 6Z'),'Start or end'],[shape('M18 6H86L72 34H4Z'),'Input or output'],[shape('M6 6H84V34H6Z'),'A process, such as an addition'],[shape('M45 3L86 20L45 37L4 20Z'),'A decision, with two ways out'],[shape('M6 6H84V34H6ZM16 6V34M74 6V34'),'A subroutine, explained somewhere else'],[shape('M6 20H76M66 12L78 20L66 28'),'The direction to follow']),
"Follow the arrows from top to bottom. The diamond is the only place where the path splits:",
flowchart,
"<b>Stages 3 and 4: the program list.</b> It puts the source code, addresses, machine code and comments side by side:",
table(['Label','Source code','Address','Machine code','Comment'],
['','[[LD A,(2050H)|LDA 2050H]]','0000','3A 50 20','Get the temperature'],
['','[[CP 14H|CPI 14H]]','0003','FE 14','Compare with 20'],
['','[[JP C,cold|JC cold]]','0005','DA 0D 00','Lower? Go to cold'],
['','[[LD A,00H|MVI A,00H]]','0008','3E 00','Heater off'],
['','[[JP save|JMP save]]','000A','C3 0F 00','Skip the next line'],
['cold:','[[LD A,01H|MVI A,01H]]','000D','3E 01','Heater on'],
['save:','[[LD (2051H),A|STA 2051H]]','000F','32 51 20','Store the answer'],
['','[[HALT|HLT]]','0012','76','Stop']),
"<b>How do you find the addresses?</b> Each one is the address before it, plus the number of bytes in that instruction. The first instruction has 3 bytes, so the next one starts at 0003H.",
"MicroTwin can draw the flowchart in <b>Inside CPU</b>, and it puts the program list in your lab report. Plan by hand first, then use them to check yourself."],
n:[['algorithm','The steps that solve a problem, in order and in plain words'],['flowchart','A picture of an algorithm, made of shapes and arrows'],['program list','A table with the label, source code, address, machine code and comment of each line']],
x:'LD A,(2050H);get the temperature|CP 14H;compare with 20|JP C,cold;lower than 20?|LD A,00H;heater off|JP save|cold:LD A,01H;heater on|save:LD (2051H),A;store the answer|HALT',
set:'[2050H]=12H',w:['A','fC','2051H'],
q:[['Which shape asks a question with a yes or no answer?',['Rectangle','Diamond','Rounded box'],1,'A diamond is a decision. It has one way in and two ways out.'],
['An instruction starts at 0005H and is 3 bytes long. Where does the next one start?',['0006H','0007H','0008H'],2,'5 + 3 = 8, so the next instruction starts at 0008H.']],
k:{d:'Plan this on paper first. A test mark is at 2050H. If it is 32H (50) or more, store 01H at 2051H for a pass. If it is lower, store 00H.',c:[['[2050H]=32H','[2051H]=1'],['[2050H]=31H','[2051H]=0'],['[2050H]=50H','[2051H]=1']],h:'Compare the mark with 32H. The carry flag is 1 only when the mark is lower.',
a:'LD A,(2050H)|CP 32H|JP C,fail|LD A,01H|JP save|fail:LD A,00H|save:LD (2051H),A|HALT'}}},

{track:'prog',after:'A decision inside a loop',L:{t:'Multiplying by adding',b:[
"The Z80 and the 8085 have no multiply instruction. You build one from additions, because <b>6 x 3 means 6 + 6 + 6</b>.",
"You need three things: a <b>total</b> that starts at 0, the <b>number</b> to add, and a <b>counter</b> that says how many times to add it.",
"Follow 6 x 3 through the loop. A is the total, B is 6 and C is the counter:",
table(['Time round the loop','A after adding','C after counting'],['1','06H (6)','2'],['2','0CH (12)','1'],['3','12H (18)','0, so stop']),
"<b>Clear A first.</b> If something is already in A, it becomes part of the answer.",
"<b>Watch the size.</b> If the answer is larger than FFH, it doesn't fit in A, and the carry flag is set on the way.",
"<b>Be careful with 0.</b> If the counter starts at 0, taking 1 away gives FFH, and the loop runs 256 times. When the counter could be 0, check for it before the loop."],
n:[['total','The answer so far, which grows each time round the loop']],
x:'LD A,00H;the total starts at 0|LD B,06H;the number to add|LD C,03H;how many times|again:ADD A,B;add it once more|DEC C;one less to go|JP NZ,again;not finished yet|HALT;A = 12H, which is 18',
w:['A','B','C','fZ'],
q:[['What must the total be before the loop starts?',['The first number','0','1'],1,'Anything else would be added to the answer.'],
['You work out 7 x 5 by adding 7 again and again. How many times does the loop run?',['5','7','35'],0,'The counter starts at 5, so 7 is added five times.']],
k:{d:'Multiply the byte at 2050H by the byte at 2051H, and store the answer at 2052H. The byte at 2051H is never 0.',c:[['[2050H]=7, [2051H]=5','[2052H]=23H'],['[2050H]=0CH, [2051H]=4','[2052H]=30H'],['[2050H]=9, [2051H]=1','[2052H]=9']],h:'Copy the two bytes to B and C. Then clear A, and use the loop from the example.',
a:'LD A,(2050H)|LD B,A|LD A,(2051H)|LD C,A|LD A,00H|again:ADD A,B|DEC C|JP NZ,again|LD (2052H),A|HALT'}}},

{track:'prog',after:'Multiplying by adding',L:{t:'Dividing and square roots',b:[
"There's no divide instruction either. Dividing asks <b>how many times one number fits inside another</b>, so you subtract and count.",
"Here is 17 divided by 5:",
table(['Step','A','Count'],['Start','17','0'],['Take away 5','12','1'],['Take away 5','7','2'],['Take away 5','2','3'],['5 no longer fits','2 left over','3 is the answer']),
"Before each subtraction, compare. If A is smaller than the number, the carry flag is 1 and you stop. <b>What is left in A is the remainder.</b>",
"Never divide by 0. Taking away 0 changes nothing, so the loop would never end.",
"<b>Square roots</b> use a neat pattern. When you add odd numbers in order, you always reach a perfect square:",
table(['Odd numbers added','Total','How many'],['1','1','1'],['1 + 3','4','2'],['1 + 3 + 5','9','3'],['1 + 3 + 5 + 7','16','4']),
"So work backwards. Take away 1, then 3, then 5, and so on until nothing is left. <b>The number of subtractions is the square root.</b> For 25, you take away 1, 3, 5, 7 and 9. That's five subtractions, so the root is 5.",
"This simple method works only for perfect squares. With any other number, it never lands exactly on 0."],
n:[['remainder','What is left over after dividing'],['perfect square','A whole number times itself, such as 9, 16 or 25']],
x:'LD A,11H;17|LD B,05H;divide by 5|LD C,00H;the count starts at 0|again:CP B;does 5 still fit?|JP C,done;no, so stop|SUB B;take 5 away|INC C;count it|JP again|done:HALT;C = 3 and A = 2 left over',
w:['A','B','C','fC'],
q:[['14 is divided by 4 this way. What is left in A at the end?',['2','3','4'],0,'4 fits three times, which makes 12. That leaves 2.'],
['Taking away 1, 3, 5 and then 7 leaves exactly 0. What is the square root of the starting number?',['4','7','16'],0,'There were four subtractions. The starting number was 16.']],
k:{d:'A perfect square, never 0, is at 2050H. Find its square root and store it at 2051H.',c:[['[2050H]=31H','[2051H]=7'],['[2050H]=9','[2051H]=3'],['[2050H]=1','[2051H]=1']],h:'Keep the odd number in D, starting at 1, and the count in E. After each subtraction, count it and add 2 to D. Then compare A with 0.',
a:'LD A,(2050H)|LD D,01H|LD E,00H|again:SUB D|INC E|INC D|INC D|CP 00H|JP NZ,again|LD A,E|LD (2051H),A|HALT'}}},

{track:'prog',after:'Subroutines',L:{t:'Calls that depend on a flag',b:[
"A jump can depend on a flag, and so can a call or a return. If the condition is true, it happens. If it's false, the CPU simply moves on to the next instruction.",
"You already know zero and carry. The sign and parity flags work in the same way:",
table(['Happens when','Flag','Jump','Call','Return'],
['zero','Z = 1','((JP Z|JZ))','((CALL Z|CZ))','((RET Z|RZ))'],['not zero','Z = 0','((JP NZ|JNZ))','((CALL NZ|CNZ))','((RET NZ|RNZ))'],
['carry','C = 1','((JP C|JC))','((CALL C|CC))','((RET C|RC))'],['no carry','C = 0','((JP NC|JNC))','((CALL NC|CNC))','((RET NC|RNC))'],
['minus','S = 1','((JP M|JM))','((CALL M|CM))','((RET M|RM))'],['plus','S = 0','((JP P|JP))','((CALL P|CP))','((RET P|RP))'],
['even parity','P = 1','((JP PE|JPE))','((CALL PE|CPE))','((RET PE|RPE))'],['odd parity','P = 0','((JP PO|JPO))','((CALL PO|CPO))','((RET PO|RPO))']),
"<b>Minus</b> means that bit 7 of the result is 1. <b>Plus</b> means that it's 0, so zero counts as plus.",
"<b>Parity</b> counts the 1s in the result. Two, four or six 1s are even. One, three or five are odd. ((On the Z80, this flag shows parity after AND, OR and XOR, but overflow after adding and subtracting.|On the 8085, this flag shows parity after both logic and arithmetic.))",
"Loading A doesn't change the flags. [[OR A]] is a handy trick: it leaves A as it is, but sets the flags to describe it.",
"The example removes a minus sign. FBH is -5 as a signed number. The subroutine flips every bit and adds 1, which gives 5. If A had been positive, the call would not have happened."],
n:[['condition','A test of one flag, which decides if something happens'],['parity','Whether the number of 1s in a byte is even or odd']],
x:{z80:'LD SP,2100H;calls need a stack|LD A,0FBH;-5 as a signed number|OR A;set the flags from A|CALL M,negate;only if A is minus|HALT;A = 05H|negate:CPL;flip every bit|INC A;add 1|RET',i8085:'LXI SP,2100H;calls need a stack|MVI A,0FBH;-5 as a signed number|ORA A;set the flags from A|CM negate;only if A is minus|HLT;A = 05H|negate:CMA;flip every bit|INR A;add 1|RET'},
w:['A','SP','PC','fS'],
q:[['A holds 00H and [[OR A]] has just run. Which call would happen?',['Call if zero','Call if not zero','Call if minus'],0,'The result is 00H, so the zero flag is 1 and the sign flag is 0.'],
['B6H is 1011 0110 in binary. What is its parity?',['Even, because B6H is an even number','Odd, because it has five 1s','Even, because it has eight bits'],1,'Parity counts the 1s. It does not matter if the number itself is even.']],
k:{d:'Load the byte at 2050H and call a subroutine named limit. If A is 64H or less, limit returns at once. If it is more, limit changes A to 64H. Store A at 2051H afterwards.',c:[['[2050H]=20H','[2051H]=20H'],['[2050H]=64H','[2051H]=64H'],['[2050H]=0C8H','[2051H]=64H']],h:'In the subroutine, compare A with 65H. The carry flag is then 1 for 64H or less, so return if carry.',
a:{z80:'LD SP,2100H|LD A,(2050H)|CALL limit|LD (2051H),A|HALT|limit:CP 65H|RET C|LD A,64H|RET',i8085:'LXI SP,2100H|LDA 2050H|CALL limit|STA 2051H|HLT|limit:CPI 65H|RC|MVI A,64H|RET'}}}},

{track:'prog',after:'Ports',L:{t:'Letters are numbers too',b:[
"The CPU knows only numbers. To show a letter, you send the number that stands for it. The usual list of these numbers is called <b>ASCII</b>, said \"as-key\".",
table(['Character','Code','Pattern'],['0 to 9','30H to 39H','The digit plus 30H'],['A to Z','41H to 5AH','A is 41H, B is 42H, and so on'],['a to z','61H to 7AH','The capital plus 20H'],['space','20H',''],['! and ?','21H and 3FH','']),
"<b>The digit 7 and the character 7 are different.</b> The digit is 07H, which you can add and subtract. The character is 37H, which a screen can show. Add 30H to go from the digit to the character.",
"The example sends three characters to port 02H, one at a time.",
"To read them as text, copy the program to the editor and add an <b>I/O terminal</b> in the Lab. Its screen normally uses port 02H."],
n:[['ASCII','The standard list of numbers for letters, digits and signs'],['character','One letter, digit, sign or space']],
x:'LD A,48H;H|OUT (02H),A|LD A,69H;i|OUT (02H),A|LD A,21H;exclamation mark|OUT (02H),A|HALT',
w:['A','P02H'],
q:[['A holds a digit from 0 to 9. What turns it into a character for the screen?',['Add 30H','Add 41H','Nothing, it is ready to send'],0,'0 becomes 30H, 1 becomes 31H, and so on up to 39H.'],
['The code for A is 41H. What is the code for C?',['42H','43H','63H'],1,'The capitals are in order: A is 41H, B is 42H and C is 43H.']],
k:{d:'A digit from 0 to 9 is at 2050H. Send its ASCII code to port 02H.',c:[['[2050H]=7','P02H=37H'],['[2050H]=0','P02H=30H']],h:'Load the digit, add 30H, then send it.',a:'LD A,(2050H)|ADD A,30H|OUT (02H),A|HALT'}}},

{track:'prog',after:'The 8255 port chip',L:{t:'The control word, bit by bit',b:[
"You can build an 8255 control word by adding values. But it helps to know what each bit does, because then you can work out any setting, or read one that somebody else wrote.",
table(['Bit','What it sets','Simple use'],['D7','1 means this byte sets up the ports','1'],['D6, D5','Mode for port A and upper C','00'],['D4','Port A','1 = input, 0 = output'],['D3','Upper half of port C','1 = input, 0 = output'],['D2','Mode for port B and lower C','0'],['D1','Port B','1 = input, 0 = output'],['D0','Lower half of port C','1 = input, 0 = output']),
"<b>A way to remember it:</b> 1 looks like I, for input. 0 looks like O, for output.",
"Let's make A an input, B an output, upper C an output and lower C an input:",
table(['D7','D6','D5','D4','D3','D2','D1','D0'],['1','0','0','1','0','0','0','1']),
"Split it into two groups of four: 1001 0001. That's <b>91H</b>.",
"If D7 is 0, the byte does a different job: it sets or clears one single bit of port C.",
"<b>Reading one switch.</b> A port gives you eight bits at once, but you often want only one. ((The Z80 can test a bit directly. BIT 2,A looks at bit 2, sets the zero flag if it is 0, and leaves A alone.|The 8085 uses a mask. ANI 04H keeps only bit 2 and clears the others. The result is zero if bit 2 was 0. It changes A, so keep a copy if you need the other bits.))",
"The example is a door alarm. Port B is the input, and its bit 2 is 1 when the door is open. The alarm light is on port A. Loading a new value into A doesn't change the flags, so the jump still knows the result of the test."],
n:[['control word','The byte that tells the 8255 which ports are inputs and which are outputs'],['mask','A value that keeps the bits you want and clears the others']],
x:{z80:'LD A,82H;1000 0010: B in, A and C out|OUT (03H),A;set up the ports|IN A,(01H);read port B|BIT 2,A;is the door open?|LD A,01H;alarm on|JP NZ,show;yes, it is open|LD A,00H;alarm off|show:OUT (00H),A;send it to port A|HALT',i8085:'MVI A,82H;1000 0010: B in, A and C out|OUT 03H;set up the ports|IN 01H;read port B|ANI 04H;is the door open?|MVI A,01H;alarm on|JNZ show;yes, it is open|MVI A,00H;alarm off|show:OUT 00H;send it to port A|HLT'},
set:'P01H=04H',w:['A','P01H','P00H','fZ'],
q:[['Port A is an input and everything else is an output. Which bits are 1?',['D7 and D4','D4 only','D7 and D0'],0,'D7 is always 1 for setting up the ports, and D4 makes port A an input. The byte is 90H.'],
['The control word is 1000 0010. Which port is an input?',['Port A','Port B','Port C'],1,'D1 is 1, and D1 belongs to port B.']],
k:{ppi:true,d:'Make ports A and B inputs, and all of port C an output. Read A and B, add them, and send the total to port C.',c:[['P00H=12H, P01H=30H','P02H=42H'],['P00H=5, P01H=6','P02H=0BH']],h:'D7, D4 and D1 are 1. Read port A and copy it to B before you read port B.',
a:'LD A,92H|OUT (03H),A|IN A,(00H)|LD B,A|IN A,(01H)|ADD A,B|OUT (02H),A|HALT'}}},

/* ===== Theory ===== */
{track:'theory',after:'Circuits that remember',L:{t:'Four ways to move bits',tool:'logic',b:[
"A register is a row of flip-flops. Bits can go in and come out in two ways. <b>Serial</b> means one at a time on one wire. <b>Parallel</b> means all together, with a wire for each bit.",
"That gives four kinds of register:",
table(['Kind','Bits go in','Bits come out','Good for'],['SISO','one at a time','one at a time','Delaying a signal'],['SIPO','one at a time','all together','Receiving serial data'],['PISO','all together','one at a time','Sending serial data'],['PIPO','all together','all together','Holding a byte']),
"The letters make the names easy: <b>S</b>erial or <b>P</b>arallel, <b>I</b>n and <b>O</b>ut.",
"<b>Follow a byte along a cable.</b> The sender has all 8 bits at once, but there's only one data wire. A PISO register sends them one by one. At the other end, a SIPO register collects them until the whole byte is ready.",
"Each clock pulse moves one bit. So an 8-bit byte needs 8 pulses to enter a serial register, but only 1 pulse to enter a parallel one.",
"Try the 4-bit register in the logic playground. Shift a bit in, and watch it move one place with each clock pulse."],
q:[['Bits arrive one at a time, but the CPU needs a whole byte. Which register helps?',['SIPO','PISO','PIPO'],0,'Serial in collects the bits. Parallel out gives the CPU all of them together.'],
['How many clock pulses put 4 bits into a serial-in register?',['1','4','8'],1,'One bit enters with each pulse, so 4 bits need 4 pulses.']]}},

{track:'theory',after:'What is inside',L:{t:'From English to machine code',b:[
"A CPU understands only bytes. People prefer words. Programming languages fill the space between them.",
table(['Level','Language','Example','Good to know'],['Low','Machine code','3E 05','The CPU runs it directly, but it is hard to read'],['Low','Assembly','[[LD A,05H]]','Short words for machine code'],['High','Python, C, BASIC','A = 5','Easy to read, and not tied to one CPU']),
"<b>Low level</b> means close to the hardware. You choose the registers and addresses yourself, so you must know the CPU. The program works only on that family of CPU.",
"<b>High level</b> means closer to the way people think. The same program can run on many kinds of computer, but you see less of what the CPU does.",
"<b>Source code</b> is what a person writes. <b>Object code</b> is the machine code made from it. Three kinds of tool do the translating:",
table(['Tool','What it translates','How it works'],['Assembler','Assembly','Usually one instruction at a time into one machine instruction'],['Compiler','A high-level language','The whole program, before it runs'],['Interpreter','A high-level language','As the program runs, step by step']),
"A compiler is like translating a whole book before anyone reads it. An interpreter is like a person translating a speech while it's being given.",
"MicroTwin's editor uses an assembler. Open <b>Compare</b> to see lines of BASIC become machine code."],
q:[['Which tool turns assembly language into machine code?',['An assembler','A compiler','An interpreter'],0,'Compilers and interpreters work with high-level languages.'],
['Why can one Python program run on many kinds of computer?',['It is not written for one particular CPU','Every CPU understands Python directly','It does not need translating'],0,'Each computer has its own tool that translates Python for its CPU.']]}},

{track:'theory',after:'From room-sized to pocket-sized',L:{t:'Computers, large and small',b:[
"Computers are often grouped by size, power, and how many people use them at once:",
table(['Kind','Users','Typical work'],['Supercomputer','Many teams','Weather, science and huge calculations'],['Mainframe','Thousands','Banks, airlines and governments'],['Minicomputer','Tens to hundreds','One factory, department or laboratory'],['Workstation','One','Design, engineering and film effects'],['Microcomputer','One','Laptops, desktops, tablets and phones']),
"The word \"mini\" is about its time. A minicomputer was small next to a mainframe, but it could still be as large as a cupboard.",
"<b>What made computers shrink?</b> Engineers learned to put more and more transistors on one chip:",
table(['Name','Meaning','Transistors on a chip, roughly'],['SSI','Small-scale integration','Up to about a hundred'],['MSI','Medium-scale integration','Hundreds'],['LSI','Large-scale integration','Thousands'],['VLSI','Very-large-scale integration','Tens of thousands and more']),
"Books don't all draw the lines in the same place, so remember the order more than the exact numbers.",
"The Z80 and the 8085 are LSI chips. Each has only a few thousand transistors. A modern processor has billions."],
q:[['Which computer suits a bank with thousands of users at the same time?',['A workstation','A mainframe','A microcomputer'],1,'Mainframes are built to serve many users and handle many records reliably.'],
['Which list goes from the fewest transistors to the most?',['SSI, MSI, LSI, VLSI','VLSI, LSI, MSI, SSI','LSI, SSI, VLSI, MSI'],0,'Small, medium, large, then very large.']]}},

{track:'theory',after:'Reading, writing and storing',L:{t:'Main memory, cache and virtual memory',b:[
"Fast memory is expensive, so computers use a little fast memory and a lot of slow memory. Think of cooking a meal:",
table(['Memory','In the kitchen','Speed','Size'],['Registers','In your hands','Fastest','Tiny'],['Cache','On the worktop','Very fast','Small'],['Main memory','In the cupboard','Fast','Large'],['Storage','At the shop','Slow','Huge']),
"<b>Primary memory</b> is another name for the memory that the CPU can reach directly, such as RAM and ROM.",
"<b>Secondary memory</b> means storage, such as an SSD or a flash drive. The CPU can't run a program from there. The program must first be copied to RAM.",
"<b>Cache</b> is a small, fast memory between the CPU and RAM. It keeps copies of things used a moment ago, because programs often need them again. It is usually made of static RAM.",
"<b>Virtual memory</b> uses part of the storage as if it were extra RAM. When RAM is full, the system moves parts that aren't being used to the SSD or disk, and brings them back when they're needed. More programs can stay open, but the computer slows down if it swaps too often.",
"<b>DDR</b> is the dynamic RAM in most modern computers. The letters mean double data rate, because it moves data twice in every clock cycle. DDR5 is newer and faster than DDR4.",
"The Z80 and the 8085 have no cache and no virtual memory. Their programs use registers and main memory directly, which makes them easier to learn from."],
q:[['What does cache do?',['Keeps copies of recently used data close to the CPU','Keeps files when the power is off','Makes the storage larger'],0,'It saves the CPU from waiting for main memory every time.'],
['A laptop has many programs open and its RAM is full. What lets it carry on?',['Virtual memory','ROM','A register'],0,'It moves parts that are not being used to storage. This is slower, but it works.']]}},

{track:'theory',after:'Fetch, decode, execute',L:{t:'Five groups of instructions',b:[
"The CPU has a lot of instructions, but almost all of them belong to one of five groups. When you meet a new one, ask which group it's in.",
table(['Group','What it does','Examples'],['Data transfer','Copies a value from one place to another','[[LD A,B]], [[IN A,(00H)]]'],['Arithmetic','Adds, subtracts, or counts by 1','[[ADD A,B]], [[INC A]]'],['Logic','Works on the separate bits','[[AND B]], [[CPL]]'],['Program flow','Changes which instruction runs next','[[JP 2050H]], [[CALL 2050H]]'],['Machine control','Controls the CPU itself','[[HALT]], [[NOP]], [[EI]]']),
"<b>Transfer really means copy.</b> After [[LD A,B]], B still holds its value.",
"Compare instructions sit between two groups. They subtract in secret, so some books list them with arithmetic and others with logic.",
"An instruction can have two parts. The <b>opcode</b> says what to do. The <b>operand</b> is the value or address to use.",
table(['Instruction','Bytes','Parts'],['[[HALT]]','76','Opcode only'],['[[LD A,05H]]','3E 05','Opcode, then a value'],['[[JP 2050H]]','C3 50 20','Opcode, then an address']),
"Look at the last one. The address 2050H is stored as 50 20, with the <b>low byte first</b>. Both CPUs do this with every 16-bit value."],
q:[['Which group does [[CALL 2050H]] belong to?',['Data transfer','Program flow','Machine control'],1,'It changes which instruction runs next.'],
['B holds 07H, and [[LD A,B]] has just run. What is in B now?',['07H','00H','The old value of A'],0,'The value was copied, not moved.']]}},

{track:'theory',after:'Addressing modes',L:{t:'The other addressing modes',b:[
"The last lesson covered the modes you'll use every day. These are the rest. Some exist only on the Z80.",
table(['Mode','Where the data or address is','Example','CPU'],
['Immediate extended','A 16-bit value inside the instruction','[[LD HL,2050H]]','Both'],
['Extended','A full 16-bit address inside the instruction','[[LD A,(2050H)]]','Both'],
['Relative','A distance from the next instruction','<code>JR Z,05H</code>','Z80'],
['Indexed','IX or IY plus a small distance','<code>LD A,(IX+05H)</code>','Z80'],
['Modified page zero','One of eight fixed addresses','((<code>RST 28H</code>|<code>RST 5</code>))','Both']),
"<b>Immediate or immediate extended?</b> Count the bits. An 8-bit value is immediate. A 16-bit value is immediate extended.",
"<b>Extended</b> is the Z80 name. Books about the 8085 usually call the same idea <b>direct</b>.",
"<b>Relative.</b> A normal jump gives the full address and needs 3 bytes. A relative jump gives only a distance, so it needs 2. Suppose one starts at 0010H with a distance of 05H. The next instruction is at 0012H, so it lands at 0012H + 5 = <b>0017H</b>. It can go back 128 bytes or forward 127, counted from the next instruction. In the editor you normally write a label, and the assembler works out the distance.",
"<b>Indexed.</b> If IX holds 2050H, then (IX+05H) means address 2055H, and IX itself doesn't change. This is useful for records. If each student's record starts with a name and the mark is always at byte 5, then +05H always finds the mark.",
"<b>Modified page zero.</b> RST is a one-byte call to 0000H, 0008H, 0010H and so on, up to 0038H. These addresses begin with 00, which is called page zero. The Z80 writes the address, as in RST 28H. The 8085 writes a number from 0 to 7, and the address is that number times 8. So RST 5 goes to 0028H as well."],
q:[['IX holds 2100H. Which address does <code>LD A,(IX+08H)</code> read?',['2100H','2108H','0008H'],1,'2100H + 08H = 2108H.'],
['How does RST fit into only one byte?',['It can reach only eight fixed addresses','It does not use the stack','It is not really a call'],0,'Three bits are enough to choose one of eight addresses. It still saves the return address, just as a call does.']]}},

{track:'theory',after:'Memory maps',L:{t:'Memory or port?',b:[
"Memory address 02H and port 02H are different places, but the CPU uses the same address wires for both. So how does the right one answer? <b>The control signals decide.</b>",
"((The Z80 has one signal for memory, MREQ, and another for ports, IORQ. Two more, RD and WR, say if it is reading or writing.|The 8085 has one signal called IO/M. It is 0 for memory and 1 for a port. Two more, RD and WR, say if it is reading or writing.))",
table(['The CPU wants to','((Active signals|IO/M))','((Example|Active signal))'],
['read memory','((MREQ and RD|0))','(([[LD A,(2050H)]]|RD))'],['write to memory','((MREQ and WR|0))','(([[LD (2050H),A]]|WR))'],['read a port','((IORQ and RD|1))','(([[IN A,(02H)]]|RD))'],['write to a port','((IORQ and WR|1))','(([[OUT (02H),A]]|WR))']),
"((All four signals are active low.|RD and WR are active low.)) This means that they do their job when they are 0. On a pinout, a line above the name shows this.",
"<b>The simplest case is a [[NOP]].</b> It does nothing. The CPU fetches it from memory, which takes 4 T-states, and moves on.",
"That makes NOP useful for a tiny delay. At 4 MHz, one T-state lasts 0.25 microseconds. So one NOP takes 4 x 0.25 = <b>1 microsecond</b>, and ten take 10. For a longer delay, use a loop.",
"Open <b>Inside CPU</b> and step through a program with a port instruction. Watch the signals change when it moves from memory to the port."],
q:[['The CPU runs [[OUT (02H),A]]. How does memory know that the byte is not for it?',['The control signals say it is a port write','Port numbers are always larger','The byte goes along different data wires'],0,'The address and data wires are shared, so the control signals make the difference.'],
['A CPU runs at 2 MHz. How long does one [[NOP]] take?',['1 microsecond','2 microseconds','4 microseconds'],1,'One T-state lasts 0.5 microseconds, and 4 x 0.5 = 2.']]}},

{track:'theory',after:'Polling, interrupts and DMA',L:{t:'Kinds of interrupt',b:[
"An interrupt makes the CPU pause its work, deal with something else, and then carry on. There are two questions to ask about any interrupt.",
"<b>1. Where did it come from?</b>",
table(['Kind','Cause','Example'],['Hardware','A signal on a pin of the CPU','A key is pressed, or a timer finishes'],['Software','An instruction in the program','RST']),
"A hardware interrupt can arrive at any moment. A software interrupt happens only where the programmer put it.",
"<b>2. Can the program refuse it?</b>",
table(['Kind','Can it be turned off?','On the ((Z80|8085))'],['Maskable','Yes. The CPU ignores it after [[DI]]','((INT|RST 7.5, RST 6.5, RST 5.5 and INTR))'],['Non-maskable','No. The CPU always accepts it','((NMI|TRAP))']),
"Think of a phone. A maskable interrupt is a call that you can silence. A non-maskable interrupt is a fire alarm. It's kept for urgent things, such as the power failing.",
"<b>What happens when a hardware interrupt is accepted?</b>",
steps('The CPU finishes the instruction it is running.','It turns off maskable interrupts, so that it is not interrupted again.','It saves the return address on the stack.','It jumps to the service routine, which does the work.','The routine turns interrupts on again with [[EI]], and returns.'),
"The return address is on the stack, so the main program continues from exactly where it stopped. This is also why you must set SP before you allow interrupts."],
q:[['[[DI]] has run. Which interrupt can still get through?',['A non-maskable one','A maskable one','None of them'],0,'That is what non-maskable means: the program cannot refuse it.'],
['Which of these is a software interrupt?',['A timer pulls an interrupt pin low','The program runs an RST instruction','A key press sends a signal to the CPU'],1,'It comes from an instruction, not from a signal on a pin.']]}}
];

/* ===== Put them into the course. course.js calls this before it numbers the lessons. ===== */
let placed=0;const lost=[];
window.addLessons=(PROG,THEORY)=>{
  const units={prog:PROG,theory:THEORY},names={prog:'Programming',theory:'Theory'};
  const keys=t=>units[t].flatMap(u=>[...u.l.map(L=>`${names[t]}: ${L.t}`),`${names[t]} review: ${u.t}`]);
  const before={prog:keys('prog'),theory:keys('theory')};
  for(const a of ADD){
    const u=units[a.track].find(u=>u.l.some(L=>L.t===a.after));
    if(!u){lost.push(a.L.t);continue}
    u.l.splice(u.l.findIndex(L=>L.t===a.after)+1,0,a.L);placed++;
  }
  /* Once only: keep each student at the lesson they had reached */
  try{
    const CK='microtwin-course',VK='microtwin-course-version';
    if(localStorage.getItem(VK)==='2')return;
    const x=JSON.parse(localStorage.getItem(CK));
    if(x&&x.at){
      for(const t in units){const i=keys(t).indexOf(before[t][+x.at[t]||0]);if(i>=0)x.at[t]=i}
      localStorage.setItem(CK,JSON.stringify(x));
    }
    localStorage.setItem(VK,'2');
  }catch(e){}
};

const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP();
  out.push([`Course: the ${ADD.length} added lessons are in place`+(lost.length?' (missing: '+lost.join(', ')+')':''),placed===ADD.length&&!lost.length]);
  return out;
};
}
/* END OF LESSONS.JS */
