'use strict';
/* Tutorial chapters and more examples. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
/* ===== More examples ===== */
const code=s=>s.slice(1).trimEnd();
EX.push(
{n:'Largest of five numbers',want:{A:0xA4,B:0,mem:{0x2100:0xA4}},z80:code(`
; Find the largest number in a list
; Learn: pointers, counting loops, and comparing without changing A
        ORG 2000H
start:  LD HL,list    ; HL points to the first number
        LD B,05H      ; five numbers to check
        LD A,00H      ; the largest so far
next:   CP (HL)       ; compare, only the flags change
        JR NC,keep    ; no borrow means A is still the largest
        LD A,(HL)     ; a larger number was found
keep:   INC HL        ; point to the next number
        DJNZ next     ; B = B - 1, repeat until zero
        LD (2100H),A  ; store the answer
        HALT
list:   DB 23H,5FH,12H,0A4H,3CH
; Try: find the smallest. Start A at FFH and change the jump.
`),i8085:code(`
; Find the largest number in a list
; Learn: pointers, counting loops, and comparing without changing A
        ORG 2000H
start:  LXI H,list    ; HL points to the first number
        MVI B,05H     ; five numbers to check
        MVI A,00H     ; the largest so far
next:   CMP M         ; compare, only the flags change
        JNC keep      ; no borrow means A is still the largest
        MOV A,M       ; a larger number was found
keep:   INX H         ; point to the next number
        DCR B         ; count down
        JNZ next      ; repeat until B is zero
        STA 2100H     ; store the answer
        HLT
list:   DB 23H,5FH,12H,0A4H,3CH
; Try: find the smallest. Start A at FFH and change the jump.
`)},
{n:'Count the odd numbers',want:{B:0,C:4,mem:{0x2100:4}},z80:code(`
; Count how many numbers in a list are odd
; Learn: AND can test one bit. Bit 0 is 1 in every odd number
        ORG 2000H
start:  LD HL,list    ; HL points to the list
        LD B,06H      ; six numbers
        LD C,00H      ; count of odd numbers
next:   LD A,(HL)     ; get a number
        AND 01H       ; keep only bit 0
        JR Z,even     ; zero means the number is even
        INC C         ; odd, so count it
even:   INC HL
        DJNZ next
        LD A,C
        LD (2100H),A  ; store the count
        HALT
list:   DB 11H,22H,35H,40H,57H,09H
; Try: count the negative numbers. Test bit 7 with 80H.
`),i8085:code(`
; Count how many numbers in a list are odd
; Learn: ANI can test one bit. Bit 0 is 1 in every odd number
        ORG 2000H
start:  LXI H,list    ; HL points to the list
        MVI B,06H     ; six numbers
        MVI C,00H     ; count of odd numbers
next:   MOV A,M       ; get a number
        ANI 01H       ; keep only bit 0
        JZ even       ; zero means the number is even
        INR C         ; odd, so count it
even:   INX H
        DCR B
        JNZ next
        MOV A,C
        STA 2100H     ; store the count
        HLT
list:   DB 11H,22H,35H,40H,57H,09H
; Try: count the negative numbers. Test bit 7 with 80H.
`)},
{n:'Count the 1s in a byte',want:{B:0,C:5,mem:{0x2100:5}},z80:code(`
; Count the bits that are 1 in B6H, which is 10110110
; Learn: a rotate moves one bit into the carry flag
        ORG 2000H
start:  LD A,0B6H     ; the byte to check
        LD B,08H      ; eight bits
        LD C,00H      ; count of 1s
next:   RRCA          ; bit 0 goes into carry
        JR NC,zero    ; carry is 0, so do not count it
        INC C
zero:   DJNZ next
        LD A,C
        LD (2100H),A  ; store the count
        HALT
; Try: an odd count means odd parity. Compare it with the P/V flag.
`),i8085:code(`
; Count the bits that are 1 in B6H, which is 10110110
; Learn: a rotate moves one bit into the carry flag
        ORG 2000H
start:  MVI A,0B6H    ; the byte to check
        MVI B,08H     ; eight bits
        MVI C,00H     ; count of 1s
next:   RRC           ; bit 0 goes into carry
        JNC zero      ; carry is 0, so do not count it
        INR C
zero:   DCR B
        JNZ next
        MOV A,C
        STA 2100H     ; store the count
        HLT
; Try: an odd count means odd parity. Compare it with the P flag.
`)},
{n:'Decimal addition with DAA',want:{A:1,mem:{0x2100:0x25,0x2101:1}},z80:code(`
; Add 68 and 57 as decimal digits. The answer is 125
; Learn: DAA corrects A after adding packed BCD numbers
        ORG 2000H
start:  LD A,68H      ; 68 in BCD
        ADD A,57H     ; A = BFH, which is not BCD
        DAA           ; A = 25H, and carry holds the hundred
        LD (2100H),A  ; store 25
        LD A,00H      ; loading does not change carry
        ADC A,00H     ; A = carry
        LD (2101H),A  ; store 01
        HALT
; Try: remove DAA and explain the wrong answer.
`),i8085:code(`
; Add 68 and 57 as decimal digits. The answer is 125
; Learn: DAA corrects A after adding packed BCD numbers
        ORG 2000H
start:  MVI A,68H     ; 68 in BCD
        ADI 57H       ; A = BFH, which is not BCD
        DAA           ; A = 25H, and carry holds the hundred
        STA 2100H     ; store 25
        MVI A,00H     ; loading does not change carry
        ACI 00H       ; A = carry
        STA 2101H     ; store 01
        HLT
; Try: remove DAA and explain the wrong answer.
`)},
{n:'Add two 16-bit numbers',want:{H:0x11,L:0x10,A:1,mem:{0x2100:0x10,0x2101:0x11,0x2102:1}},z80:code(`
; Add 1234H and FEDCH. The answer is 11110H
; Learn: register pairs, and storing the low byte first
        ORG 2000H
start:  LD HL,1234H
        LD DE,0FEDCH
        ADD HL,DE     ; HL = 1110H, carry = 1
        LD (2100H),HL ; L goes to 2100H, H goes to 2101H
        LD A,00H
        ADC A,00H     ; A = carry
        LD (2102H),A  ; the third byte of the answer
        HALT
; Try: choose two numbers that give no carry.
`),i8085:code(`
; Add 1234H and FEDCH. The answer is 11110H
; Learn: register pairs, and storing the low byte first
        ORG 2000H
start:  LXI H,1234H
        LXI D,0FEDCH
        DAD D         ; HL = 1110H, carry = 1
        SHLD 2100H    ; L goes to 2100H, H goes to 2101H
        MVI A,00H
        ACI 00H       ; A = carry
        STA 2102H     ; the third byte of the answer
        HLT
; Try: choose two numbers that give no carry.
`)},
{n:'Look up a 7-segment code',want:{A:0x6D,port:{6:0x6D}},z80:code(`
; Show the digit 5 on a 7-segment display
; Learn: a table turns a number into a code
; In the Lab, add a 7-segment display on port 06H
        ORG 2000H
start:  LD A,05H      ; the digit to show, 0 to 9
        LD HL,table   ; start of the table
        LD E,A
        LD D,00H      ; DE = digit
        ADD HL,DE     ; HL = table + digit
        LD A,(HL)     ; get the code
        OUT (06H),A   ; light the segments
        HALT
table:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: show another digit, then count from 0 to 9.
`),i8085:code(`
; Show the digit 5 on a 7-segment display
; Learn: a table turns a number into a code
; In the Lab, add a 7-segment display on port 06H
        ORG 2000H
start:  MVI A,05H     ; the digit to show, 0 to 9
        LXI H,table   ; start of the table
        MOV E,A
        MVI D,00H     ; DE = digit
        DAD D         ; HL = table + digit
        MOV A,M       ; get the code
        OUT 06H       ; light the segments
        HLT
table:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: show another digit, then count from 0 to 9.
`)},
{n:'Traffic lights with a delay',want:{C:0,SP:0x2200,port:{2:4}},z80:code(`
; Light red, amber, then green
; Learn: output ports, and one subroutine used three times
; In the Lab, add Traffic lights on port 02H
        ORG 2000H
start:  LD SP,2200H   ; CALL needs a stack
        LD A,01H      ; bit 0 is red
        CALL show
        LD A,02H      ; bit 1 is amber
        CALL show
        LD A,04H      ; bit 2 is green
        CALL show
        HALT
show:   OUT (02H),A   ; send the pattern
        LD C,20H      ; a larger number waits longer
wait:   DEC C
        JR NZ,wait
        RET
; Try: work out the delay in T-states, then make it repeat for ever.
`),i8085:code(`
; Light red, amber, then green
; Learn: output ports, and one subroutine used three times
; In the Lab, add Traffic lights on port 02H
        ORG 2000H
start:  LXI SP,2200H  ; CALL needs a stack
        MVI A,01H     ; bit 0 is red
        CALL show
        MVI A,02H     ; bit 1 is amber
        CALL show
        MVI A,04H     ; bit 2 is green
        CALL show
        HLT
show:   OUT 02H       ; send the pattern
        MVI C,20H     ; a larger number waits longer
wait:   DCR C
        JNZ wait
        RET
; Try: work out the delay in T-states, then make it repeat for ever.
`)},
{n:'Sort five numbers',want:{C:0,mem:{0x2100:0x07,0x2101:0x12,0x2102:0x45,0x2103:0x9A,0x2104:0xF3}},z80:code(`
; Sort five numbers from smallest to largest
; Learn: a loop inside a loop, and swapping two bytes in memory
        ORG 2000H
start:  LD DE,list    ; copy the list to 2100H first
        LD HL,2100H
        LD B,05H
copy:   LD A,(DE)
        LD (HL),A
        INC DE
        INC HL
        DJNZ copy
        LD C,04H      ; four passes for five numbers
pass:   LD HL,2100H   ; start of the list
        LD B,C        ; pairs to compare in this pass
check:  LD A,(HL)     ; first number of the pair
        INC HL        ; point to the second
        CP (HL)
        JR C,inord    ; first is smaller, so leave them
        LD D,(HL)     ; swap the two numbers
        LD (HL),A
        DEC HL
        LD (HL),D
        INC HL
inord:  DJNZ check    ; next pair
        DEC C
        JR NZ,pass    ; next pass
        HALT
list:   DB 45H,12H,0F3H,07H,9AH
; Try: sort from largest to smallest.
`),i8085:code(`
; Sort five numbers from smallest to largest
; Learn: a loop inside a loop, and swapping two bytes in memory
        ORG 2000H
start:  LXI D,list    ; copy the list to 2100H first
        LXI H,2100H
        MVI B,05H
copy:   LDAX D
        MOV M,A
        INX D
        INX H
        DCR B
        JNZ copy
        MVI C,04H     ; four passes for five numbers
pass:   LXI H,2100H   ; start of the list
        MOV B,C       ; pairs to compare in this pass
check:  MOV A,M       ; first number of the pair
        INX H         ; point to the second
        CMP M
        JC inord      ; first is smaller, so leave them
        MOV D,M       ; swap the two numbers
        MOV M,A
        DCX H
        MOV M,D
        INX H
inord:  DCR B
        JNZ check     ; next pair
        DCR C
        JNZ pass      ; next pass
        HLT
list:   DB 45H,12H,0F3H,07H,9AH
; Try: sort from largest to smallest.
`)}
);

/* ===== Tutorial chapters ===== */
const z80=()=>app.id==='z80';
const CH=[
{n:'Quick start',d:'Run your first program',ex:0,steps:[
 {ws:'code',s:'#brand',h:'Welcome to MicroTwin',t:'You will run a real program one instruction at a time. You can stop at any point and come back through Help, Tutorial.'},
 {ws:'code',s:'#chips',p:'#pcpu',h:'Choose your processor',t:'Pick Z80 or 8085. This program does the same job on both, so choose the one you are studying.'},
 {ws:'code',s:'#editor',fresh:true,h:'Read the program',t:'It adds 08H and 05H. The H means hexadecimal. Beside each line you can see its address and its machine code.'},
 {ws:'code',s:'#bStep',p:'#pstep',on:'step',h:'Run one instruction',t:'Press Step. The highlighted line runs, and the highlight moves to the next one.'},
 {ws:'code',s:'#regs',p:'#mnow',on:'step',h:'See what changed',t:'A now holds 08H. MicroTwin marks every value that changes. Press Step again to load B.'},
 {ws:'code',s:'#right',p:'#mnow',h:'Predict before you look',t:'The next line adds B to A. What is 8 + 5 in hexadecimal?',quiz:['13H','0DH','85H'],a:'0DH',hint:'8 + 5 is 13 in decimal. After 9, hexadecimal counts A, B, C, D.'},
 {ws:'code',s:'#bStep',p:'#pstep',on:'step',h:'Check your answer',t:'Correct: 13 in decimal is 0DH. Press Step to see it happen.'},
 {ws:'code',s:'#bBack',p:'#pback',on:'back',h:'Go back in time',t:'Press Back to undo that instruction. Use it whenever you miss something.'},
 {ws:'code',s:'#editor',on:'edit',when:()=>!app.stale&&/\b0?3H\b/i.test(ta.value),h:'Change the program',t:'In the program, change 05H to 03H. MicroTwin assembles it as you type.'},
 {ws:'code',s:'#bRun',p:'#prun',on:'done',h:'Run it all',t:'Press Run. This time A should finish as 0BH, because 8 + 3 is 11.'},
 {ws:'code',s:'#tabs',h:'That is the method',t:'Read a line, predict what it does, press Step, then check. It is also the best way to practise tracing programs for an exam.'}]},
{n:'Write programs',d:'Typing, errors, examples and files',ex:0,steps:[
 {ws:'code',s:'#editor',h:'One instruction per line',t:'Put a colon after a label, such as start:. Put a semicolon before a comment. Hexadecimal numbers end in H, and start with 0 if the first character is a letter, such as 0FFH.'},
 {ws:'code',s:'#editor',h:'Mistakes are explained',t:'If a line is wrong, the message below the program tells you why. MicroTwin also recognises code written for the other processor and offers a fix.'},
 {ws:'code',s:'#menubar',p:'#mmenu',h:'Start from an example',t:()=>`Open Examples to load one of ${EX.length} short programs. The newer ones say what to learn and suggest a change to try.`},
 {ws:'code',s:'#editor',h:'Paste from your notes',t:'Code pasted from a PDF often has line numbers or broken spacing. MicroTwin tidies it and tells you. Always check the result.'},
 {ws:'code',s:'#editor',h:'Find and replace',desk:true,t:'Press Ctrl and F. Tick Whole word when you change a label or a register, so only exact matches change.'},
 {ws:'code',s:'#menubar',p:'#mmenu',h:'Save and open',t:'The File menu saves programs, opens assembly files, and opens HEX or BIN machine code as a program you can step through.'}]},
{n:'Check and debug',d:'Memory, breakpoints and finding mistakes',ex:4,steps:[
 {ws:'code',s:'#editor',h:'A program with a loop',t:'This one multiplies 9 by 4 by adding 9 four times. Loops are where most mistakes hide.'},
 {ws:'code',s:'#bStep',p:'#pstep',on:'step',h:'Follow the loop',t:'Press Step a few times and watch the counter go down.'},
 {ws:'code',s:'#tl',desk:true,h:'Drag the timeline',t:'Drag the slider to move through everything that has run so far.'},
 {ws:'code',s:'#editor',desk:true,h:'Stop at a line',t:'Click a line and press F7 to add a breakpoint. Run then stops there. The Breakpoints tab can also stop when a register, address or port changes.'},
 {ws:'code',m:'c',s:'#ptabs',on:'tab:dis',h:'See bytes as instructions',t:'Open the Disassembly tab. It is at the end of this row.'},
 {ws:'code',m:'c',s:'#pane',h:'What each byte means',t:'Choose an address to see its opcode, its values and its T-states. Machine code questions become much easier.'},
 {ws:'code',m:'c',s:'#ptabs',on:'tab:stack',h:'Look at the stack',t:'Open the Stack tab. Use it with PUSH, POP, CALL and RET to see which address or value comes off next.'},
 {ws:'code',m:'b',s:'#right',h:'Ask what changed a register',t:'Choose the name of a register, such as A, to see which instruction last changed it.'},
 {ws:'code',s:'#right',p:'#mnow',h:'Quick check',t:'A subtraction leaves 00H in A. Which flag must be 1?',quiz:['Sign','Zero','Carry'],a:'Zero',hint:'This flag tells you that a result was 00H.'}]},
{n:'Inside the CPU',d:'Buses, carries, flowcharts and signals',ex:0,steps:[
 {ws:'cpu',s:'#path',on:'step',h:'Watch bytes move',t:'Press Step. The picture shows the address going out, the opcode coming in, and the registers being used.'},
 {ws:'cpu',s:'#bitv',h:'Carries, bit by bit',t:'For an addition or subtraction, this shows each bit and where a carry or borrow goes. It explains the C and half carry flags.'},
 {ws:'cpu',s:'#flowbox',h:'Your program as a flowchart',t:'MicroTwin draws the flowchart from your code and highlights the current box. Compare it with one you draw yourself.'},
 {ws:'cpu',s:'#la',h:'Signals',t:()=>`This shows control signals such as ${z80()?'M1, MREQ, RD and WR':'ALE, RD, WR and IO/M'} as the program runs. The drawings are simplified for teaching.`},
 {ws:'cpu',s:'#path',h:'Quick check',t:'Which bus tells memory which location to use?',quiz:['Data bus','Address bus','Control bus'],a:'Address bus',hint:'A location in memory has a number. What do we call that number?'}]},
{n:'The Lab',d:'Devices, ports, the 8255 and interrupts',steps:[
 {ws:'lab',s:'#ws-lab .benchr>.row',h:'Connect devices',t:'Choose a ready-made setup, or add LEDs, switches, displays, motors and a terminal one at a time.'},
 {ws:'lab',s:'#ws-lab .dev',h:'Every device has a port',t:()=>`Your program talks to a device through its port number. ${z80()?'OUT (00H),A':'OUT 00H'} sends A to port 00H, and ${z80()?'IN A,(01H)':'IN 01H'} reads port 01H.`},
 {ws:'lab',s:'#ws-lab .dev',h:'Quick check',t:'LEDs show bit 7 on the left and bit 0 on the right. Which LEDs light for 05H?',quiz:['5 and 0','2 and 0','3 and 1'],a:'2 and 0',hint:'Write 05H in binary: 00000101. The right-hand digit is bit 0.'},
 {ws:'lab',s:'#ws-lab .benchr>.row',h:'Keyboard and screen',t:'Choose a setup with a terminal for programs that read keys and print text. Press Run first, then click its screen and type.'},
 {ws:'lab',s:'#ws-lab .benchr>.sect',h:'System settings',t:'Below the devices you can send interrupts, set up an 8255 and see its control word, change the memory map, and compare polling, interrupts and DMA.'},
 {ws:'lab',s:'#ws-lab .benchr>.row',desk:true,h:'Arrange your bench',t:'Drag a card by its title to move it, or by its edge to resize it. The layout returns to normal the next time you open MicroTwin.'}]},
{n:'Learn and Compare',d:'Lessons, practice and both processors',steps:[
 {ws:'learn',s:'#ws-learn',h:'Follow the course',t:'Lessons start from your very first instruction. Each one explains an idea, then asks questions, and most give you a program to run or write.'},
 {ws:'learn',s:'#ws-learn',h:'Theory and tools',t:'The theory lessons cover number systems, memory, ports, interrupts and microcontrollers. The tools include a number converter, a memory calculator, pinouts and logic gates.'},
 {ws:'learn',s:'#ws-learn',h:'Practise for the exam',t:'Challenges check your program for you. Try one on paper first, then type it in and step through it to find any mistakes.'},
 {ws:'cmp',s:'#ws-cmp',h:'See both processors',t:'Compare runs a Z80 and an 8085 program side by side, translates between them, and shows simple BASIC becoming machine code.'}]},
{n:'Save, share and report',d:'Lab reports, accounts and settings',steps:[
 {ws:'code',s:'#menubar',p:'#mmenu',h:'Make a lab report',t:'Take a snapshot when the result is on screen, then choose Lab report. You get a clean PDF with your program, flowchart and results, for one student or a group.'},
 {ws:'code',s:'#menubar',p:'#mmenu',h:'Share a program',t:'Share link makes a web address that opens your program for someone else. You can make one on the website.'},
 {ws:'code',s:'#bAcc',p:'#mmenu',h:'Keep your work',t:'You do not need an account. If you sign in, your progress and saved programs follow you to other devices.'},
 {ws:'code',s:'#menubar',p:'#mmenu',h:'Make it comfortable',t:'Options has the dark theme, larger text and other settings. Help has this tutorial and a self-test that checks both processors.'}]}
];

const css=document.createElement('style');
css.textContent=`
#tour.guide{position:fixed;width:min(370px,calc(100vw - 20px));max-width:none;box-sizing:border-box;padding:14px 16px;right:auto;bottom:auto;transform:none}
.guide .gtop{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12px;color:var(--dim)}
.guide .gtop button{border:0;background:none;font-size:20px;line-height:1;padding:4px 8px;min-height:0}
.guide h3{margin:4px 0 6px;font-size:17px}.guide p{margin:0 0 12px;font-size:14px;line-height:1.5}
.guide .gline{height:4px;background:var(--edge);border-radius:2px;margin-bottom:12px;overflow:hidden}.guide .gline i{display:block;height:100%;background:#5f8a4c}
.guide .gq{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.guide .gnav{display:flex;gap:8px}.guide .gnav .go{margin-left:auto;font-weight:600}
.guide .gch{display:grid;gap:6px;margin-bottom:12px;max-height:min(420px,55vh);overflow:auto}
.guide .gch button{display:grid;grid-template-columns:22px 1fr;gap:0 8px;text-align:left;padding:8px 10px}.guide .gch small{grid-column:2;color:var(--dim)}
.lit{outline:3px solid #c77700!important;outline-offset:2px}
`;
document.head.append(css);

const card=$('#tour'),phone=()=>document.body.classList.contains('ph'),oldTour=showTour;
let chap=-1,busy=false,timer=0,done=[];
try{done=JSON.parse(localStorage.getItem('microtwin-guide'))||[]}catch(e){}
if(!Array.isArray(done))done=[];
const stepsOf=c=>CH[c].steps.filter(T=>!(T.desk&&phone()));
const words=t=>esc(typeof t==='function'?t():t);
const clear=()=>$$('.lit').forEach(e=>e.classList.remove('lit'));
function target(T){
  const e=T&&$(phone()&&T.p||T.s);if(!e)return null;
  const shut=e.closest('.pn.shut');if(shut&&phone())shut.classList.remove('shut');
  return e.getClientRects().length?e:null;
}
function place(){
  if(tour<0)return;
  const e=$('.lit'),w=card.offsetWidth,h=card.offsetHeight,W=innerWidth,H=innerHeight,gap=14;
  const fit=(v,most)=>Math.max(8,Math.min(Math.max(8,most),v));
  const box=q=>{const r=q.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom}};
  const cover=(x,y,b)=>Math.max(0,Math.min(x+w,b.r)-Math.max(x,b.l))*Math.max(0,Math.min(y+h,b.b)-Math.max(y,b.t));
  let x=(W-w)/2,y=(H-h)/2;
  if(e&&phone()){
    const r=e.getBoundingClientRect();
    y=r.top+Math.min(r.height,H)/2<H/2?H-h-150:64;
  }else if(e){
    const t=box(e),keep=['#menubar','#tools','#tabs','#ptabs'].map(q=>$(q)).filter(k=>k&&k!==e&&k.getClientRects().length).map(box);
    const under=Math.max(t.b,...keep.filter(k=>k.b<H/2).map(k=>k.b))+gap;
    const spots=[[t.r+gap,t.t],[t.l-gap-w,t.t],[t.l,t.b+gap],[t.l,t.t-gap-h],[t.l,under],[W-w-12,under],[W-w-12,H-h-44],[12,H-h-44],[t.r-w-20,t.b-h-20]];
    let best=Infinity;
    /* Choose the nearest place that hides neither the target nor the menus and tabs */
    for(const[p,q]of spots){
      const a=fit(p,W-w-8),b=fit(q,H-h-8);
      const far=Math.hypot(a+w/2-(t.l+t.r)/2,b+h/2-(t.t+t.b)/2);
      const score=cover(a,b,t)*10+keep.reduce((n,k)=>n+cover(a,b,k)*4,0)+far;
      if(score<best){best=score;x=a;y=b}
    }
  }
  Object.assign(card.style,{left:fit(x,W-w-8)+'px',top:fit(y,H-h-8)+'px',right:'auto',bottom:'auto'});
}
function open(html){
  card.classList.add('guide');card.hidden=false;card.style.display='block';card.innerHTML=html;
  place();clearTimeout(timer);timer=setTimeout(place,260);
}
function close(){clear();busy=true;try{oldTour(-1)}finally{busy=false}tour=-1;chap=-1;card.style.display='none'}
function chapters(){
  clear();chap=-1;tour=0;
  open(`<div class="gtop"><span>Tutorial</span><button type="button" data-act="gclose" aria-label="Close tutorial">&times;</button></div>
<h3>Choose a chapter</h3><div class="gch">${CH.map((c,i)=>`<button type="button" data-act="gopen:${i}"><span>${done.includes(i)?'&#10003;':i+1}</span><b>${esc(c.n)}</b><small>${esc(c.d)}</small></button>`).join('')}</div>`);
}
/* Loads the example a chapter needs, and asks first if work would be lost */
function ready(c){
  const x=CH[c].ex;if(x===undefined)return true;
  if(ta.value===EX[x][app.id]){ACT.reset();return true}
  return loadExample(x)!==false&&ta.value===EX[x][app.id];
}
function begin(c){
  busy=true;let ok=false;
  try{if(app.ws!=='code'&&CH[c].ex!==undefined)ACT.ws('code');ok=ready(c)}finally{busy=false}
  if(!ok){chapters();return}
  chap=c;go(0);
}
function go(i){
  const list=stepsOf(chap);if(i<0)i=0;
  if(i>=list.length){finished();return}
  const T=list[i];tour=i;busy=true;
  try{
    if(app.ws!==T.ws)ACT.ws(T.ws);
    if(phone()&&T.ws==='code'&&ACT.mview)ACT.mview(T.m||'a');
    if(T.fresh)ready(chap);
  }finally{busy=false}
  clear();
  const e=target(T);if(e){e.classList.add('lit');e.scrollIntoView({block:'nearest',inline:'nearest'})}
  const last=i===list.length-1;
  open(`<div class="gtop"><span>${esc(CH[chap].n)}, ${i+1} of ${list.length}</span><button type="button" data-act="gclose" aria-label="Close tutorial">&times;</button></div>
<div class="gline"><i style="width:${Math.round((i+1)/list.length*100)}%"></i></div>
<h3>${esc(T.h)}</h3><p id="tt" aria-live="polite">${words(T.t)}</p>
${T.quiz?`<div class="gq">${T.quiz.map((q,k)=>`<button type="button" data-act="gquiz:${k}">${esc(q)}</button>`).join('')}</div>`:''}
<div class="gnav"><button type="button" data-act="gmove:-1" ${i?'':'disabled'}>Back</button><button type="button" data-act="gchap">Chapters</button><button type="button" class="go" data-act="gmove:1">${T.on||T.quiz?'Skip':last?'Finish':'Next'}</button></div>`);
}
function finished(){
  const c=chap,n=CH[c+1];clear();
  if(!done.includes(c)){done.push(c);try{localStorage.setItem('microtwin-guide',JSON.stringify(done))}catch(e){}}
  app.seen=true;store();
  open(`<div class="gtop"><span>${esc(CH[c].n)}</span><button type="button" data-act="gclose" aria-label="Close tutorial">&times;</button></div>
<h3>Chapter finished</h3><p>${n?`Next is ${esc(n.n)}: ${esc(n.d.toLowerCase())}. You can also stop here and come back through Help, Tutorial.`:'You have seen everything. Open Learn and start with lesson 1, or load an example and step through it.'}</p>
<div class="gnav"><button type="button" data-act="gchap">Chapters</button>${n?`<button type="button" class="go" data-act="gopen:${c+1}">Next chapter</button>`:'<button type="button" class="go" data-act="gclose">Finish</button>'}</div>`);
}
ACT.gclose=close;ACT.gchap=chapters;ACT.gopen=c=>begin(+c);
ACT.gmove=d=>{if(chap>=0)go(tour+ +d)};
ACT.gquiz=k=>{
  const T=chap>=0&&stepsOf(chap)[tour];if(!T||!T.quiz)return;
  if(T.quiz[+k]===T.a){go(tour+1);return}
  $('#tt').textContent='Not quite. '+(T.hint||'Have another look.');
};
/* Other files start and close the tutorial through these */
showTour=function(i){if(i<0)close();else if(chap<0)begin(0);else go(i)};
emit=function(ev){
  if(busy||tour<0||chap<0)return;
  const c=chap,i=tour,T=stepsOf(c)[i];
  if(!T||T.on!==ev||(T.when&&!T.when()))return;
  requestAnimationFrame(()=>{if(chap===c&&tour===i)go(i+1)});
};
const tabG=ACT.tab;ACT.tab=(...a)=>{const r=tabG(...a);emit('tab:'+a[0]);return r};
TOUR.splice(0,TOUR.length,...CH[0].steps);
const helpG=MENU.Help;
MENU.Help=()=>helpG().map(x=>x&&x[0]==='Tutorial'?[x[0],x[1],chapters]:x);
addEventListener('resize',()=>{if(tour>=0)place()});

/* ===== Self-tests ===== */
const selfTestG=selfTest;
selfTest=function(){
  const out=selfTestG(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  const fresh=EX.slice(-8);
  for(const id of['z80','i8085'])ok(`${CHIPS[id].name}: the eight new examples give the right results`,()=>fresh.every(e=>{
    const a=assemble(e[id],id);if(a.errs.length)return false;
    const c=runProgram(a,[],20000,false);
    return c.s.halted&&Object.keys(e.want).every(k=>k==='mem'?Object.keys(e.want.mem).every(m=>c.mem[m]===e.want.mem[m]):k==='port'?Object.keys(e.want.port).every(p=>c.ports[p]===e.want.port[p]):c.s[k]===e.want[k]);
  }));
  ok('Tutorial: every step has a title, text and a valid answer',()=>CH.every(c=>c.steps.length>0&&c.steps.every(T=>{
    document.querySelector(T.s);
    return T.h&&words(T.t)&&(!T.quiz||(T.quiz.includes(T.a)&&T.hint));
  })));
  return out;
};
}
/* END OF GUIDE.JS */
