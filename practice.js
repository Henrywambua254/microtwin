'use strict';
/* Predict mode, five Lab examples and a short guide for every example. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const code=s=>s.slice(1).trimEnd();
const H=v=>h2(v&255)+'H';

/* ===== Five new examples ===== */
const NEW=[
{n:'Digital lock',z80:code(`
; Digital lock. The code is 2 5 8 0
; Learn: reading keys, and checking without giving hints
; Uses: Keypad 00H, LCD 10H and 11H, Traffic lights 02H
        ORG 2000H
start:  LD SP,2200H   ; CALL needs a stack
        LD A,01H
        OUT (11H),A   ; 01H clears the LCD
        OUT (02H),A   ; bit 0 is red: locked
        LD HL,ask
        CALL print
        LD HL,secret  ; HL points to the right code
        LD B,04H      ; four keys to read
        LD C,00H      ; C stays 00H if all are right
key:    IN A,(00H)
        CP 0FFH
        JR Z,key      ; FFH means no key yet
        XOR (HL)      ; 00H only if the key is right
        OR C
        LD C,A        ; remember any mistake
        LD A,2AH      ; 2AH is a star
        OUT (10H),A
        INC HL
        DJNZ key
        LD A,0C0H
        OUT (11H),A   ; go to line 2
        LD A,C
        OR A
        JR NZ,wrong
        LD A,04H
        OUT (02H),A   ; bit 2 is green: open
        LD HL,yes
        CALL print
        HALT
wrong:  LD HL,no
        CALL print
        HALT
print:  LD A,(HL)     ; send letters until 00H
        OR A
        RET Z
        OUT (10H),A
        INC HL
        JR print
secret: DB 02H,05H,08H,00H
ask:    DB "Enter code ",00H
yes:    DB "Open",00H
no:     DB "Wrong code",00H
; Try: change the code, or let the user have three tries.
`),i8085:code(`
; Digital lock. The code is 2 5 8 0
; Learn: reading keys, and checking without giving hints
; Uses: Keypad 00H, LCD 10H and 11H, Traffic lights 02H
        ORG 2000H
start:  LXI SP,2200H  ; CALL needs a stack
        MVI A,01H
        OUT 11H       ; 01H clears the LCD
        OUT 02H       ; bit 0 is red: locked
        LXI H,ask
        CALL print
        LXI H,secret  ; HL points to the right code
        MVI B,04H     ; four keys to read
        MVI C,00H     ; C stays 00H if all are right
key:    IN 00H
        CPI 0FFH
        JZ key        ; FFH means no key yet
        XRA M         ; 00H only if the key is right
        ORA C
        MOV C,A       ; remember any mistake
        MVI A,2AH     ; 2AH is a star
        OUT 10H
        INX H
        DCR B
        JNZ key
        MVI A,0C0H
        OUT 11H       ; go to line 2
        MOV A,C
        ORA A
        JNZ wrong
        MVI A,04H
        OUT 02H       ; bit 2 is green: open
        LXI H,yes
        CALL print
        HLT
wrong:  LXI H,no
        CALL print
        HLT
print:  MOV A,M       ; send letters until 00H
        ORA A
        RZ
        OUT 10H
        INX H
        JMP print
secret: DB 02H,05H,08H,00H
ask:    DB "Enter code ",00H
yes:    DB "Open",00H
no:     DB "Wrong code",00H
; Try: change the code, or let the user have three tries.
`)},
{n:'Traffic lights with a countdown',z80:code(`
; Traffic lights with a countdown
; Learn: one table that controls the whole program
; Uses: Traffic lights 02H, 7-segment display 00H
        ORG 2000H
start:  LD SP,2200H   ; CALL needs a stack
again:  LD HL,plan    ; start of the table
next:   LD A,(HL)     ; which light
        OR A
        JR Z,again    ; 00H marks the end
        OUT (02H),A
        INC HL
        LD B,(HL)     ; how many counts
        INC HL
count:  LD A,B
        CALL digit    ; show the time left
        CALL second
        DJNZ count
        JR next
digit:  PUSH HL       ; keep our place in the table
        LD HL,codes
        LD D,00H
        LD E,A
        ADD HL,DE     ; codes + digit
        LD A,(HL)
        OUT (00H),A
        POP HL
        RET
second: LD E,0CH      ; a larger number waits longer
pause:  LD D,00H      ; 00H counts 256 times
tick:   DEC D
        JR NZ,tick
        DEC E
        JR NZ,pause
        RET
plan:   DB 04H,05H,02H,02H,01H,05H,00H
codes:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: make green last 9 counts by changing one byte.
`),i8085:code(`
; Traffic lights with a countdown
; Learn: one table that controls the whole program
; Uses: Traffic lights 02H, 7-segment display 00H
        ORG 2000H
start:  LXI SP,2200H  ; CALL needs a stack
again:  LXI H,plan    ; start of the table
next:   MOV A,M       ; which light
        ORA A
        JZ again      ; 00H marks the end
        OUT 02H
        INX H
        MOV B,M       ; how many counts
        INX H
count:  MOV A,B
        CALL digit    ; show the time left
        CALL second
        DCR B
        JNZ count
        JMP next
digit:  PUSH H        ; keep our place in the table
        LXI H,codes
        MVI D,00H
        MOV E,A
        DAD D         ; codes + digit
        MOV A,M
        OUT 00H
        POP H
        RET
second: MVI E,0CH     ; a larger number waits longer
pause:  MVI D,00H     ; 00H counts 256 times
tick:   DCR D
        JNZ tick
        DCR E
        JNZ pause
        RET
plan:   DB 04H,05H,02H,02H,01H,05H,00H
codes:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: make green last 9 counts by changing one byte.
`)},
{n:'Count from 00 to 99',z80:code(`
; Count from 00 to 99 on two displays
; Learn: decimal counting with DAA, and splitting a byte
; Uses: 7-segment displays, tens 01H and units 00H
        ORG 2000H
start:  LD SP,2200H   ; CALL and PUSH need a stack
        XOR A         ; A = 00H
count:  PUSH AF       ; keep the number
        CALL show
        CALL wait
        POP AF
        ADD A,01H     ; INC would not set the carry
        DAA           ; keep both digits decimal
        JR NC,count   ; carry means we passed 99
        HALT
show:   LD C,A        ; keep a copy
        AND 0FH       ; the units digit
        CALL look
        OUT (00H),A
        LD A,C
        RRCA          ; move the tens digit down
        RRCA
        RRCA
        RRCA
        AND 0FH
        CALL look
        OUT (01H),A
        RET
look:   LD HL,codes   ; digit in, pattern out
        LD D,00H
        LD E,A
        ADD HL,DE
        LD A,(HL)
        RET
wait:   LD E,02H      ; a larger number waits longer
slow:   LD D,00H
tick:   DEC D
        JR NZ,tick
        DEC E
        JR NZ,slow
        RET
codes:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: stop at 59, like the seconds on a clock.
`),i8085:code(`
; Count from 00 to 99 on two displays
; Learn: decimal counting with DAA, and splitting a byte
; Uses: 7-segment displays, tens 01H and units 00H
        ORG 2000H
start:  LXI SP,2200H  ; CALL and PUSH need a stack
        XRA A         ; A = 00H
count:  PUSH PSW      ; keep the number
        CALL show
        CALL wait
        POP PSW
        ADI 01H       ; INR would not set the carry
        DAA           ; keep both digits decimal
        JNC count     ; carry means we passed 99
        HLT
show:   MOV C,A       ; keep a copy
        ANI 0FH       ; the units digit
        CALL look
        OUT 00H
        MOV A,C
        RRC           ; move the tens digit down
        RRC
        RRC
        RRC
        ANI 0FH
        CALL look
        OUT 01H
        RET
look:   LXI H,codes   ; digit in, pattern out
        MVI D,00H
        MOV E,A
        DAD D
        MOV A,M
        RET
wait:   MVI E,02H     ; a larger number waits longer
slow:   MVI D,00H
tick:   DCR D
        JNZ tick
        DCR E
        JNZ slow
        RET
codes:  DB 3FH,06H,5BH,4FH,66H,6DH,7DH,07H,7FH,6FH
; Try: stop at 59, like the seconds on a clock.
`)},
{n:'Turn a motor both ways',z80:code(`
; Turn a stepper motor either way
; Learn: stepping through a table forwards and backwards
; Uses: Stepper motor 00H, Switches 01H
        ORG 2000H
start:  LD SP,2200H   ; CALL needs a stack
        LD C,00H      ; C is the place in the table
        LD D,30H      ; 48 half steps make one turn
        CALL drive    ; hold the first position
turn:   IN A,(01H)
        AND 01H       ; look at switch 0 only
        JR NZ,back
        INC C         ; switch off: forwards
        JR move
back:   DEC C         ; switch on: backwards
move:   CALL drive
        DEC D
        JR NZ,turn
        HALT
drive:  LD A,C
        AND 07H       ; stay inside the 8 patterns
        LD C,A
        LD B,00H
        LD HL,steps
        ADD HL,BC     ; steps + C
        LD A,(HL)
        OUT (00H),A   ; power the coils
        LD E,02H      ; give the motor time to move
slow:   LD B,00H
wait:   DEC B
        JR NZ,wait
        DEC E
        JR NZ,slow
        RET
steps:  DB 01H,03H,02H,06H,04H,0CH,08H,09H
; Try: make half a turn, then two full turns.
`),i8085:code(`
; Turn a stepper motor either way
; Learn: stepping through a table forwards and backwards
; Uses: Stepper motor 00H, Switches 01H
        ORG 2000H
start:  LXI SP,2200H  ; CALL needs a stack
        MVI C,00H     ; C is the place in the table
        MVI D,30H     ; 48 half steps make one turn
        CALL drive    ; hold the first position
turn:   IN 01H
        ANI 01H       ; look at switch 0 only
        JNZ back
        INR C         ; switch off: forwards
        JMP move
back:   DCR C         ; switch on: backwards
move:   CALL drive
        DCR D
        JNZ turn
        HLT
drive:  MOV A,C
        ANI 07H       ; stay inside the 8 patterns
        MOV C,A
        MVI B,00H
        LXI H,steps
        DAD B         ; steps + C
        MOV A,M
        OUT 00H       ; power the coils
        MVI E,02H     ; give the motor time to move
slow:   MVI B,00H
wait:   DCR B
        JNZ wait
        DCR E
        JNZ slow
        RET
steps:  DB 01H,03H,02H,06H,04H,0CH,08H,09H
; Try: make half a turn, then two full turns.
`)},
{n:'Print a word backwards',z80:code(`
; Print a word backwards
; Learn: a stack gives back the last thing first
; Uses: I/O terminal, screen 02H and keyboard 00H
        ORG 2000H
start:  LD SP,2200H   ; PUSH and POP need a stack
        LD HL,ask
        CALL print
        LD B,00H      ; B counts the letters
read:   IN A,(00H)
        OR A
        JR Z,read     ; 00H means no key yet
        CP 08H
        JR Z,read     ; ignore Backspace
        CP 0DH
        JR Z,done     ; Enter ends the word
        OUT (02H),A   ; show the letter
        PUSH AF       ; and keep it on the stack
        INC B
        LD A,B
        CP 14H
        JR NZ,read    ; 20 letters at most
done:   LD A,0AH
        OUT (02H),A   ; start a new line
        LD A,B
        OR A
        JR Z,finish   ; nothing was typed
undo:   POP AF        ; the last letter comes first
        OUT (02H),A
        DJNZ undo
finish: HALT
print:  LD A,(HL)     ; send letters until 00H
        OR A
        RET Z
        OUT (02H),A
        INC HL
        JR print
ask:    DB "Type a word, then press Enter",0AH,00H
; Try: say whether the word reads the same both ways.
`),i8085:code(`
; Print a word backwards
; Learn: a stack gives back the last thing first
; Uses: I/O terminal, screen 02H and keyboard 00H
        ORG 2000H
start:  LXI SP,2200H  ; PUSH and POP need a stack
        LXI H,ask
        CALL print
        MVI B,00H     ; B counts the letters
read:   IN 00H
        ORA A
        JZ read       ; 00H means no key yet
        CPI 08H
        JZ read       ; ignore Backspace
        CPI 0DH
        JZ done       ; Enter ends the word
        OUT 02H       ; show the letter
        PUSH PSW      ; and keep it on the stack
        INR B
        MOV A,B
        CPI 14H
        JNZ read      ; 20 letters at most
done:   MVI A,0AH
        OUT 02H       ; start a new line
        MOV A,B
        ORA A
        JZ finish     ; nothing was typed
undo:   POP PSW       ; the last letter comes first
        OUT 02H
        DCR B
        JNZ undo
finish: HLT
print:  MOV A,M       ; send letters until 00H
        ORA A
        RZ
        OUT 02H
        INX H
        JMP print
ask:    DB "Type a word, then press Enter",0AH,00H
; Try: say whether the word reads the same both ways.
`)}];
/* These go before the eight examples from guide.js, because its self-test checks the last eight */
{const at=EX.findIndex(e=>e.n==='Largest of five numbers');EX.splice(at<0?EX.length:at,0,...NEW)}

/* ===== A short guide for every example ===== */
/* does, todo, watch, devices, speed (2 Normal, 3 Fast) */
const FAST=3,G=(does,todo,watch,devs,speed)=>({does,todo,watch,devs,speed});
const INFO={
'Add two numbers':G('Adds 08H and 05H.','Press Step and watch register A.','A ends as 0DH, which is 13.'),
'Store and add in memory':G('Stores two numbers in memory, reads them back and adds them.','Press Run, then look at address 2050H in Memory.','45H and 22H are at 2050H and 2052H. Their sum, 67H, is at 2054H.'),
'Add with carry':G('Adds 67H and E5H, then adds 23H together with the carry.','Press Step and watch A and the carry flag.','67H + E5H = 14CH, so A holds 4CH and the carry is 1. Then 4CH + 23H + 1 = 70H.'),
'Subtract with borrow':G('Takes E5H from 67H, then takes away 23H together with the borrow.','Press Step and watch A and the carry flag.','E5H is larger than 67H, so A wraps to 82H and the carry is 1. Then 82H - 23H - 1 = 5EH.'),
'Multiply 9 by 4':G('Multiplies by adding 9 four times.','Press Step and follow the loop.','C counts down from 4 to 0. A ends as 24H, which is 36.'),
'Divide 10 by 2':G('Divides by taking 2 away until nothing is left.','Press Step and watch C go up.','C counts the subtractions. The answer, 05H, is copied to A.'),
'Square root of 16':G('Takes away the odd numbers 1, 3, 5 and 7 until zero is left.','Press Step and watch A, D and E.','It takes four subtractions, so the square root is 4. The answer is in A and at 2051H.'),
'Stack: PUSH and POP':G('Copies BC into HL by using the stack.','Open the Stack tab, then press Step.','SP drops from 2100H to 20FEH, then returns. HL ends as 2233H.'),
'Delay loop and timing':G('Wastes time on purpose by counting down from 255.','Press Run, then read the T-states.',{z80:'B ends as 00H. The program takes 3,581 T-states.',i8085:'B ends as 00H. The program takes 3,579 T-states.'}),
'Subroutine: CALL and RET':G('Calls a short delay, then comes back and carries on.','Open the Stack tab, then press Step.','CALL puts the return address on the stack. RET takes it back. A ends as 2AH.'),
'8255 output':G('Sets up the 8255, then sends a pattern to port A.','Press Step and watch the LEDs.','80H makes every port an output. AAH then lights every second LED.',[{t:'leds',p:0}]),
'Copy a block of text':G('Copies 12 letters to address 2050H.','Press Run, then look at address 2050H in Memory.',{z80:'The Z80 copies the whole block with one instruction, LDIR.',i8085:'The 8085 needs a loop that copies one letter at a time.'}),
'Count interrupts':G('Waits, and adds 1 each time an interrupt arrives.',{z80:'Press Run. Then find Interrupts in the Lab and press INT.',i8085:'Press Run. Then find Interrupts in the Lab and press RST 7.5.'},'The LEDs show the count in binary, and 2050H holds it. The program never finishes, so press Pause to stop.',[{t:'leds',p:0}],2),
'Digital lock':G('Reads four keys and opens only for the code 2 5 8 0.','Press Run, then press 2, 5, 8 and 0 on the keypad.','The light turns green and the LCD shows Open. Press Reset, then Run, and try a wrong code.',[{t:'keypad',p:0},{t:'lcd',p:16},{t:'traffic',p:2}],FAST),
'Traffic lights with a countdown':G('Runs green, amber and red, and shows the time left for each.','Press Run and watch one full cycle.','Green counts from 5, amber from 2 and red from 5. It repeats until you press Pause.',[{t:'traffic',p:2},{t:'seg',p:0}],FAST),
'Count from 00 to 99':G('Counts in decimal on two displays.','Press Run and watch 09 change to 10.','DAA turns 0AH into 10H, so both digits stay decimal. It stops at 99.',[{t:'seg',p:1},{t:'seg',p:0}],FAST),
'Turn a motor both ways':G('Turns the motor in 48 half steps. Switch 0 chooses the direction.','Press Run. While it turns, press switch 0.','With the switch left alone, the motor makes one full turn. Changing it reverses the motor.',[{t:'stepper',p:0},{t:'switches',p:1}],FAST),
'Print a word backwards':G('Reads a word and prints it in reverse.','Press Run, click the terminal, type a word and press Enter.','Each letter is pushed on the stack. The last one in is the first one out.',[{t:'console',p:2,q:0}],FAST),
'Largest of five numbers':G('Finds the largest number in a list.','Press Step and watch A.','A changes only when a larger number is found. The answer, A4H, is stored at 2100H.'),
'Count the odd numbers':G('Counts the odd numbers in a list of six.','Press Step and watch C.','Bit 0 is 1 in every odd number. There are 4, and the count is stored at 2100H.'),
'Count the 1s in a byte':G('Counts how many bits of B6H are 1.','Press Step and watch the carry flag.','Each rotate moves one bit into the carry. The answer, 5, is stored at 2100H.'),
'Decimal addition with DAA':G('Adds 68 and 57 as decimal numbers.','Press Step and watch A before and after DAA.','The addition gives BFH. DAA corrects it to 25H with a carry, which means 125.'),
'Add two 16-bit numbers':G('Adds 1234H and FEDCH.','Press Step and watch HL and the carry flag.','The sum is 11110H. HL keeps 1110H, and the carry holds the extra 1.'),
'Look up a 7-segment code':G('Finds the pattern that draws the digit 5.','Press Step and watch the display.','The table gives 6DH for 5. The display shows it when the program sends it to port 06H.',[{t:'seg',p:6}]),
'Traffic lights with a delay':G('Lights red, amber, then green.','Press Run and watch the lights.','One subroutine is used three times. It stops on green.',[{t:'traffic',p:2}],2),
'Sort five numbers':G('Puts five numbers in order, smallest first.','Press Run, then look at address 2100H in Memory.','Neighbours swap places when they are in the wrong order. The result is 07, 12, 45, 9A, F3.')
};
const pick=v=>typeof v==='string'?v:v[app.id];

/* ===== Lab devices for examples. Your own devices are kept. ===== */
const MINE='microtwin-devices',QUIET='microtwin-guides';
const sign=a=>a.map(d=>[d.t,d.p,Number.isInteger(d.q)?d.q:''].join(':')).sort().join();
const known=new Set([sign([{t:'leds',p:0},{t:'switches',p:1}]),...Object.values(INFO).filter(x=>x.devs).map(x=>sign(x.devs))]);
const saved=()=>{try{const a=JSON.parse(localStorage.getItem(MINE));return Array.isArray(a)&&a.length&&a.every(d=>d&&DEV[d.t])?a:null}catch(e){return null}};
const guides=()=>{try{return localStorage.getItem(QUIET)!=='off'}catch(e){return true}};
function useDevices(list){app.devs=list.map(d=>({...d}));store();ACT.reset()}
function ownDevices(){
  const a=saved();if(!a)return;
  useDevices(a);try{localStorage.removeItem(MINE)}catch(e){}
  if(app.ws==='lab'){buildLab();drawLab()}
  render();status('Your own Lab devices are back.');
}
window.GUIDES={INFO,G,known,sign};
/* ===== The popup ===== */
function box(html){const d=$('#dlg');d.innerHTML=html;if(!d.open)d.showModal();return d}
function guide(i){
  const e=EX[i],x=e&&INFO[e.n];if(!x)return;
  const row=(a,b)=>`<dt>${a}</dt><dd>${b}</dd>`;
  const lab=x.devs?x.devs.map(d=>`${esc(DEV[d.t].n)}: port ${H(d.p)}${d.t==='console'?`, keyboard ${H(d.q)}`:''}`).join('<br>'):'';
  const level=e.n==='Count interrupts'&&app.level===1?' Interrupts are hidden at Beginner level, so choose Student in Options first.':'';
  const d=box(`<div class="pr"><h3>${esc(e.n)}</h3><dl>${row('What it does',esc(pick(x.does)))}${lab?row('Ready in the Lab',lab):''}${row('Try this',esc(pick(x.todo)+level))}${row('Watch for',esc(pick(x.watch)))}</dl>
    <div class="prb"><button type="button" id="prok">OK, got it</button>${x.devs?'':'<button type="button" id="prq">Turn on Predict mode</button>'}</div></div>`);
  $('#prok').onclick=()=>d.close();
  if($('#prq'))$('#prq').onclick=()=>{d.close();predict(true)};
  $('#prok').focus();
}
function begin(i){
  /* The tutorial gives its own instructions */
  if(tour>=0||!EX[i]||ta.value!==EX[i][app.id])return;
  const x=INFO[EX[i].n];if(!x)return;
  if(x.speed!==undefined&&$('#speed'))$('#speed').value=String(x.speed);
  if(x.devs){
    if(!known.has(sign(app.devs)))try{localStorage.setItem(MINE,JSON.stringify(app.devs))}catch(e){}
    useDevices(x.devs);
    if(app.ws!=='lab')ACT.ws('lab');
    buildLab();drawLab();render();
  }
  if(guides())guide(i);
}
let later=0;
const loadExampleP=loadExample;
loadExample=function(i,...a){
  const r=loadExampleP(i,...a);
  if(r!==false){clearTimeout(later);later=setTimeout(()=>begin(+i),60)}
  return r;
};
const current=()=>EX.findIndex(e=>e[app.id]===ta.value);
const examplesP=MENU.Examples;
MENU.Examples=()=>{const a=examplesP();if(saved())a.push(0,['Bring back my Lab devices','',ownDevices]);return a};
const helpP=MENU.Help;
MENU.Help=()=>{const a=helpP(),i=current();if(i>=0&&INFO[EX[i].n])a.push(['About this example','',()=>guide(i)]);return a};

/* ===== Predict mode: which instructions it asks about ===== */
const REG=['B','C','D','E','H','L'];
const NAMES={
  z80:{r:['ADD A,','ADC A,','SUB ','SBC A,','AND ','XOR ','OR ','CP '],n:['ADD A,','ADC A,','SUB ','SBC A,','AND ','XOR ','OR ','CP '],m:'(HL)',rot:['RLCA','RRCA','RLA','RRA'],inc:'INC A',dec:'DEC A'},
  i8085:{r:['ADD ','ADC ','SUB ','SBB ','ANA ','XRA ','ORA ','CMP '],n:['ADI ','ACI ','SUI ','SBI ','ANI ','XRI ','ORI ','CPI '],m:'M',rot:['RLC','RRC','RAL','RAR'],inc:'INR A',dec:'DCR A'}
};
function question(id,s,mem){
  const N=NAMES[id],pc=s.PC,op=mem[pc],d={id,pc,op,a:s.A,v:0,cy:s.F&1,z:s.F>>6&1,h:s.F>>4&1,sub:id==='z80'?s.F>>1&1:0,k:-1,kind:'',text:'',seen:''};
  if(op>=0x80&&op<=0xBF){
    const i=op&7,at=s.H<<8|s.L;d.kind='alu';d.k=op>>3&7;
    d.v=i===6?mem[at]:i===7?s.A:s[REG[i]];d.text=N.r[d.k]+(i===6?N.m:i===7?'A':REG[i]);
    if(i===6)d.seen=`memory at ${h4(at)}H = ${H(d.v)}`;else if(i<6)d.seen=`${REG[i]} = ${H(d.v)}`;
    d.mem=i===6;
  }else if((op&0xC7)===0xC6){
    d.kind='alu';d.k=op>>3&7;d.v=mem[pc+1&65535];d.text=N.n[d.k]+(d.v>0x9F?'0':'')+H(d.v);
  }else if((op&0xE7)===7){d.kind='rot';d.k=op>>3;d.text=N.rot[d.k]}
  else if(op===0x27){d.kind='daa';d.text='DAA';d.seen=(id==='z80'?'half carry':'auxiliary carry')+' = '+d.h+(id==='z80'?`, N = ${d.sub}`:'')}
  else if(op===0x3C||op===0x3D){d.kind='inc';d.k=op===0x3C?1:-1;d.text=d.k>0?N.inc:N.dec}
  else return null;
  return d;
}

/* A separate calculation, used only to explain. The marking uses the simulator. */
function work(d){
  const{a,v,cy,k}=d;let r=a,A=a,CY=cy,Z=d.z;
  if(d.kind==='alu'){
    if(k<2){r=a+v+(k===1?cy:0);CY=r>255?1:0}
    else if(k===2||k===3||k===7){r=a-v-(k===3?cy:0);CY=r<0?1:0}
    else{r=k===4?a&v:k===5?a^v:a|v;CY=0}
    if(k!==7)A=r&255;Z=(r&255)===0?1:0;
  }else if(d.kind==='rot'){
    const left=k===0||k===2,out=left?a>>7:a&1,into=k<2?out:cy;
    A=left?(a<<1&255)|into:(a>>1)|(into<<7);CY=out;
  }else if(d.kind==='inc'){r=a+k;A=r&255;Z=A===0?1:0}
  else return null;
  return{A,CY,Z,r};
}
function reasons(d,t){
  const{a,v,cy,k}=d,zero=t.A===0?'A became 00H, so zero is 1.':'A is not 00H, so zero is 0.';
  if(d.kind==='daa'){
    const gap=(d.sub?a-t.A:t.A-a)&255;
    return{A:gap?`DAA ${d.sub?'took away':'added'} ${H(gap)}, which turns ${H(a)} into ${H(t.A)}.`:'There was nothing to correct, so A stays the same.',
      CY:!t.CY?'The number fits in two decimal digits, so carry is 0.':cy?'Carry was already 1, and DAA keeps it.':'The number was above 99, so carry is 1.',Z:zero};
  }
  const w=work(d);if(!w||w.A!==t.A||w.CY!==t.CY||w.Z!==t.Z)return null;
  const big=n=>n.toString(16).toUpperCase().padStart(2,'0')+'H';
  if(d.kind==='rot'){
    const left=k===0||k===2;
    return{A:`The bits move one place ${left?'left':'right'}. ${k<2?'The bit that moves out':`The old carry, ${cy},`} enters at bit ${left?0:7}. That gives ${H(t.A)}.`,
      CY:`Carry takes the bit that moved out, which was ${t.CY}.`,Z:`${d.text} never changes the zero flag.`};
  }
  if(d.kind==='inc')return{A:`${H(a)} ${k>0?'+':'-'} 1 = ${H(t.A)}.`,CY:`${d.text} never changes the carry.`,Z:zero};
  if(k<2)return{A:`${H(a)} + ${H(v)}${k===1?` + carry ${cy}`:''} = ${big(w.r)}.${w.r>255?` A keeps the last two digits, ${H(t.A)}.`:''}`,
    CY:t.CY?'The answer is above FFH, so carry is 1.':'The answer fits in 8 bits, so carry is 0.',Z:zero};
  if(k===7)return{A:'A compare sets the flags but never changes A.',
    CY:t.CY?`A is smaller than ${H(v)}, so carry is 1.`:`A is not smaller than ${H(v)}, so carry is 0.`,
    Z:t.Z?'The two numbers are equal, so zero is 1.':'The two numbers are different, so zero is 0.'};
  if(k===2||k===3)return{A:`${H(a)} - ${H(v)}${k===3?` - carry ${cy}`:''} = ${H(t.A)}.${w.r<0?' It went below 00H and wrapped round.':''}`,
    CY:t.CY?'It needed a borrow, so carry is 1.':'No borrow was needed, so carry is 0.',Z:zero};
  return{A:`${H(a)} ${['AND','XOR','OR'][k-4]} ${H(v)} = ${H(t.A)}.`,CY:`${d.text.split(' ')[0]} always makes the carry 0.`,Z:zero};
}
const readHex=t=>{const m=/^0?([0-9a-f]{1,2})h?$/i.exec(String(t).trim());return m?parseInt(m[1],16):null};
const mark=(g,t)=>({A:g.A===t.A,CY:g.CY===t.CY,Z:g.Z===t.Z});

/* ===== Predict mode: asking and marking ===== */
let on=false,right=0,total=0;
function predict(v){
  on=v;right=total=0;
  status(on?'Predict mode is on. Press Step, and MicroTwin will ask before it shows a result.':'Predict mode is off.');
}
const optionsP=MENU.Options;
MENU.Options=()=>[...optionsP(),0,['Predict mode','',()=>predict(!on),on],
  ['Show example guides','',()=>{try{localStorage.setItem(QUIET,guides()?'off':'on')}catch(e){}},guides()]];

const stepP=ACT.step,same=(p,q)=>!!q&&['pc','op','a','v','cy','z','h','sub'].every(k=>p[k]===q[k]);
ACT.step=(...a)=>{
  if(!on||tour>=0||app.ws==='learn'||app.ws==='cmp')return stepP(...a);
  pause();if(!ready())return;
  const s=cpu.s;
  if(s.halted||cpu.irq()||!app.asm.at.has(s.PC))return stepP(...a);
  const d=question(app.id,s,cpu.mem);
  if(!d||d.mem&&cpu.cfg&&cpu.cfg.mmio>=0)return stepP(...a);
  askFor(d);
};
function askFor(d){
  const cyn=d.id==='z80'?'C':'CY',count=cpu.s.N;
  const bit=(n,t)=>`<fieldset><legend>${t}</legend><label><input type="radio" name="${n}" value="0"> 0</label><label><input type="radio" name="${n}" value="1"> 1</label></fieldset>`;
  const dlg=box(`<form class="pr" id="prf" autocomplete="off"><h3>Predict the result${total?` <small>${right} of ${total} right</small>`:''}</h3>
    <p class="pri">${esc(d.text)}</p>
    <p>Before: A = ${H(d.a)}${d.seen?', '+esc(d.seen):''}, carry = ${d.cy}, zero = ${d.z}</p>
    <div class="prq"><fieldset><legend>A after, in hex</legend><input type="text" id="pra" maxlength="4" size="5" spellcheck="false" autocapitalize="characters" aria-label="A after, in hex"></fieldset>${bit('prc',`Carry (${cyn}) after`)}${bit('prz','Zero (Z) after')}</div>
    <p class="prm" id="prm" role="status"></p>
    <div class="prb"><button type="submit">Check</button><button type="button" id="prs">Skip</button><button type="button" id="prx">Turn off</button></div></form>`);
  const form=$('#prf'),picked=n=>{const e=form.querySelector(`input[name="${n}"]:checked`);return e?+e.value:null};
  $('#prs').onclick=()=>{dlg.close();stepP()};
  $('#prx').onclick=()=>{dlg.close();predict(false)};
  form.onsubmit=e=>{
    e.preventDefault();
    const g={A:readHex($('#pra').value),CY:picked('prc'),Z:picked('prz')};
    if(g.A===null){$('#prm').textContent='Enter A as one or two hex digits, such as 0DH.';$('#pra').focus();return}
    if(g.CY===null||g.Z===null){$('#prm').textContent='Choose 0 or 1 for both flags.';return}
    if(app.stale||cpu.s.N!==count||!same(d,question(app.id,cpu.s,cpu.mem))){dlg.close();status('The program changed, so that question was not counted. Press Step again.');return}
    stepP();
    const R=app.last,s=cpu.s;
    if(!R||R.pc!==d.pc||R.irq||s.N!==count+1){dlg.close();status('Something else ran first, so that question was not counted.');return}
    result(d,g,{A:s.A,CY:s.F&1,Z:s.F>>6&1},cyn);
  };
  $('#pra').focus();
}
function result(d,g,t,cyn){
  const m=mark(g,t),all=m.A&&m.CY&&m.Z,why=reasons(d,t);total++;if(all)right++;
  const line=(k,n,f)=>`<li class="${m[k]?'yes':'no'}"><b>${n} = ${f(t[k])}</b> ${m[k]?'Correct.':`You chose ${f(g[k])}. ${why?esc(why[k]):''}`}</li>`;
  const dlg=box(`<div class="pr"><h3>${all?'All correct':'Not quite'} <small>${right} of ${total} right</small></h3><p class="pri">${esc(d.text)}</p>
    <ul>${line('A','A',H)}${line('CY',`Carry (${cyn})`,String)}${line('Z','Zero (Z)',String)}</ul>
    <div class="prb"><button type="button" id="prok">OK</button></div></div>`);
  $('#prok').onclick=()=>dlg.close();$('#prok').focus();
}

const css=document.createElement('style');
css.textContent=`
.pr{width:min(460px,calc(100vw - 72px));line-height:1.5}
.pr h3{margin:0 0 10px;font-size:18px}.pr h3 small{font-weight:400;font-size:13px;color:var(--dim);margin-left:8px}
.pr dl{margin:0}.pr dt{font-weight:600;margin-top:10px}.pr dd{margin:2px 0 0}
.pr p{margin:8px 0}.pr .pri{font-family:Consolas,Menlo,monospace;font-size:20px;font-weight:600}
.pr .prq{display:flex;flex-wrap:wrap;gap:10px}.pr .prq fieldset{margin:0;padding:6px 10px}.pr .prq label{margin-right:12px}
.pr .prq input[type=text]{font:inherit;font-family:Consolas,Menlo,monospace;padding:4px 6px}
.pr .prm{min-height:1.5em;color:#b03a2e}[data-theme="dark"] .pr .prm{color:#f0a49b}
.pr ul{list-style:none;margin:0;padding:0}.pr li{margin:8px 0;padding:6px 10px;border-left:4px solid #3f8f4f}.pr li.no{border-color:#c0392b}
.pr .prb{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.pr .prb button{padding:7px 14px}.pr .prb button:first-child{font-weight:600}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestR=selfTest;
selfTest=function(){
  const out=selfTestR(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  const go=(name,id,o={})=>{
    const a=assemble(NEW.find(e=>e.n===name)[id],id),c=new CPU(id,CFG());let left=o.limit||20000;
    if(a.errs.length)throw new Error(name);
    for(const L of a.lines)L.bytes.forEach((b,k)=>{c.mem[L.addr+k]=b});
    c.power('zero',a.start);
    for(const p in o.ports||{})c.ports[p]=o.ports[p];
    for(const p in o.queue||{})c.queue[p]=[...o.queue[p]];
    while(left-->0&&!c.s.halted&&c.step());
    return c;
  };
  const sent=(c,p)=>c.outs.filter(x=>x[0]===p).map(x=>x[1]),text=(c,p)=>String.fromCharCode(...sent(c,p));
  const D=[0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F],P=[1,3,2,6,4,12,8,9];
  for(const id of['z80','i8085']){
    const n=CHIPS[id].name;
    ok(`${n}: Digital lock opens only for the right code`,()=>[[2,5,8,0],[2,5,8,1],[1,5,8,0],[0,8,5,2]].every((keys,i)=>{
      const c=go('Digital lock',id,{ports:{0:255},queue:{0:keys}});
      return c.s.halted&&c.ports[2]===(i?1:4)&&text(c,16)==='Enter code ****'+(i?'Wrong code':'Open');
    }));
    ok(`${n}: Traffic countdown shows the right lights and digits`,()=>{
      const c=go('Traffic lights with a countdown',id,{limit:80000});
      return sent(c,2).slice(0,4).join()==='4,2,1,4'&&sent(c,0).slice(0,12).join()===[5,4,3,2,1,2,1,5,4,3,2,1].map(x=>D[x]).join();
    });
    ok(`${n}: Counter shows every number from 00 to 99`,()=>{
      const c=go('Count from 00 to 99',id,{limit:150000}),u=sent(c,0),t=sent(c,1);
      return c.s.halted&&u.length===100&&t.length===100&&u.every((v,i)=>v===D[i%10]&&t[i]===D[Math.floor(i/10)]);
    });
    ok(`${n}: Motor makes one turn each way`,()=>[0,1].every(sw=>{
      const c=go('Turn a motor both ways',id,{ports:{1:sw},limit:80000}),x=sent(c,0);
      return c.s.halted&&x.length===49&&x.every((v,i)=>v===P[(sw?800-i:i)%8]);
    }));
    ok(`${n}: Word is printed backwards`,()=>['MOON','A',''].every(w=>{
      const c=go('Print a word backwards',id,{queue:{0:[...w].map(x=>x.charCodeAt(0)).concat(13)}}),nl=String.fromCharCode(10);
      return c.s.halted&&c.s.SP===0x2200&&text(c,2).endsWith(nl+w+nl+[...w].reverse().join(''));
    }));
    ok(`${n}: Predict mode names each instruction correctly`,()=>{
      const mem=new Uint8Array(65536),s={A:1,F:0,B:2,C:3,D:4,E:5,H:0x30,L:0,PC:0x2000};let seen=0;
      for(let op=0;op<256;op++){
        mem[0x2000]=op;mem[0x2001]=0xA5;
        const d=question(id,s,mem);if(!d)continue;seen++;
        const a=assemble('        '+d.text,id),b=a.lines.flatMap(L=>L.bytes),imm=(op&0xC7)===0xC6;
        if(a.errs.length||b[0]!==op||b.length!==(imm?2:1)||imm&&b[1]!==0xA5)return false;
      }
      return seen===64+8+4+1+2;
    });
    ok(`${n}: Predict mode explanations agree with the simulator`,()=>{
      const c=new CPU(id,CFG()),V=[0,1,2,9,15,16,37,85,127,128,129,153,154,170,240,254,255];
      const ops=[7,15,23,31,0x3C,0x3D,0x80,0x88,0x90,0x98,0xA0,0xA8,0xB0,0xB8];
      for(const op of ops)for(const a of V)for(const v of V)for(const f of[0,1,0x40,0x41]){
        c.power('zero',0x2000);c.mem[0x2000]=op;c.s.A=a;c.s.B=v;c.s.F=f;
        const w=work(question(id,c.s,c.mem));c.step();
        if(w.A!==c.s.A||w.CY!==(c.s.F&1)||w.Z!==(c.s.F>>6&1))return false;
      }
      return true;
    });
  }
  ok('Predict mode never accepts a wrong answer',()=>{
    for(let a=0;a<256;a++)for(let b=0;b<256;b++)for(let f=0;f<16;f++){
      const m=mark({A:a,CY:f&1,Z:f>>1&1},{A:b,CY:f>>2&1,Z:f>>3&1});
      if(m.A!==(a===b)||m.CY!==((f&1)===(f>>2&1))||m.Z!==((f>>1&1)===(f>>3&1)))return false;
    }
    return readHex('0DH')===13&&readHex('d')===13&&readHex('0FFh')===255&&readHex('0')===0&&[ '','G','1FF','H','-1'].every(x=>readHex(x)===null);
  });
  ok('Examples: each one has a guide and its Lab devices exist',()=>EX.every(e=>{
    const x=INFO[e.n];if(!x)return false;
    const ports=(x.devs||[]).flatMap(d=>d.t==='lcd'?[d.p,d.p+1]:d.t==='console'?[d.p,d.q]:[d.p]);
    return(x.devs||[]).every(d=>DEV[d.t])&&new Set(ports).size===ports.length;
  }));
  return out;
};
}
/* END OF PRACTICE.JS */
