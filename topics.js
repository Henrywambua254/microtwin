'use strict';
/* MicroTwin topics 1 to 4: lessons and tools. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const st=document.createElement('style');
st.textContent=`
.tbox{border:1px solid var(--edge);background:var(--box);padding:12px 14px;max-width:1080px}
.tgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;align-items:start}
.big{font:600 17px Consolas,Menlo,monospace}
.steps td{padding:2px 14px 2px 0;font-family:Consolas,Menlo,monospace}
.model{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:6px}
.model button{background:var(--field);padding:7px 4px}.model .w{grid-column:span 2}.model .f{grid-column:span 4}
.model button[aria-pressed=true],.pin button[aria-pressed=true]{background:var(--sel)}
.pin{display:grid;grid-template-columns:104px 26px 70px 26px 104px;width:max-content;margin:0 auto}
.pin button{padding:0 6px;background:var(--field);line-height:19px;height:21px}
.pin span{text-align:center;font:12px/21px Consolas,Menlo,monospace;color:var(--dim)}
.pin .body{background:var(--lab);border-left:2px solid var(--ink);border-right:2px solid var(--ink)}
.pin .l{text-align:right}.pin .r{text-align:left}
.low{text-decoration:overline}
.info{background:var(--field);border:1px solid var(--edge);padding:8px 10px;min-height:66px}
.lsw{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0}
.lsw button{min-width:62px}
.lamp{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;border:1px solid var(--dim);background:var(--lab);font-weight:600}
.lamp.on{background:#d32f2f;color:#fff}
.truth td,.truth th{border:1px solid var(--edge);padding:2px 12px;text-align:center}
.truth tr.cur td{background:var(--cur);font-weight:700}`;
document.head.append(st);

/* ===== Lessons: [title, text, example, tool] ===== */
const FIRST=[
[['Number systems','<p>Digital circuits work in <b>binary</b>, base 2. <b>Octal</b> (base 8) and <b>hexadecimal</b> (base 16) are shorter ways to write it. One hex digit stands for four bits, so a byte is always two hex digits.</p><p>To change decimal to another base, divide by that base again and again, then read the remainders from last to first. To go back, multiply each digit by its place value and add.</p>',0,'num'],
 ['How many bits does one hex digit represent?',['8','2','4'],2,'Four bits give 16 combinations, one for each hex digit.']],
[['Logic gates','<p>A gate gives an output that depends only on its present inputs. AND, OR and NOT are the basic gates. NAND, NOR, XOR and XNOR are built from them.</p><p>Joining gates makes a <b>combinational circuit</b>. A half adder uses XOR for the sum and AND for the carry. A multiplexer chooses one of several inputs.</p>',0,'logic'],
 ['Which gate gives 1 only when its two inputs are different?',['XOR','AND','NOR'],0,'XOR is 1 for 0,1 and 1,0.']],
[['Flip-flops, registers and counters','<p>A <b>flip-flop</b> stores one bit and changes on a clock signal. An SR type can be set or reset. A JK type also toggles when both inputs are 1.</p><p>A <b>register</b> is a group of flip-flops that stores several bits. Data can enter and leave in series or in parallel. A <b>counter</b> steps through a fixed sequence of states.</p>',0,'logic'],
 ['What does a JK flip-flop do on a clock pulse when J = 1 and K = 1?',['It holds its state','It toggles','It always resets'],1,'With both inputs at 1, the output changes to its opposite.']],
[['Computers and their evolution','<p>A computer has hardware, which you can touch, and software, which you cannot. Its generations follow the main technology: vacuum tubes, transistors, small integrated circuits, then microprocessors.</p><p>By size and power, computers range from supercomputers through mainframes, minicomputers and workstations to microcomputers, such as laptops and phones.</p>',0,''],
 ['Which technology marks the second generation of computers?',['Vacuum tubes','Transistors','Microprocessors'],1,'Transistors replaced vacuum tubes in the second generation.']],
[['Microcomputer parts and buses','<p>A microcomputer has a microprocessor, memory, an input/output interface and a system bus that joins them.</p><p>The <b>address bus</b> says where, and its signals come from the processor. The <b>data bus</b> carries the value in either direction. The <b>control bus</b> carries signals such as read and write.</p>',0,''],
 ['Which bus selects a memory location?',['Address bus','Data bus','Control bus'],0,'The address bus carries the pattern that points to one location.']],
[['Describing a microprocessor','<p>Three features matter most: its <b>instruction set</b>, its <b>clock speed</b> and the size of its <b>data bus</b>. A higher clock speed alone does not make a computer fast. The design, number of cores and heat also matter.</p><p>You may see two counts for the 8085. It has about 74 basic instruction types, but 246 opcodes, because one type such as MOV has many register combinations.</p>',0,''],
 ['Why can the 8085 have 246 opcodes but only about 74 instruction types?',['Some opcodes do nothing','One type can have many register forms','It has two instruction sets'],1,'MOV alone has many opcodes, one for each pair of registers.']],
[['Input and output interfaces','<p>An interface chip sits between the system bus and a device. It matches their speeds, changes the form of the data and manages signals such as ready and acknowledge.</p><p><b>Parallel</b> transfer moves several bits at once on separate wires. <b>Serial</b> transfer sends one bit at a time. Most modern ports, including USB, are serial.</p>',0,''],
 ['How does serial transfer send a byte?',['All bits together','Two bytes at a time','One bit after another'],2,'Serial transfer sends bits one at a time.']],
[['Harvard and Von Neumann','<p>A <b>Von Neumann</b> computer keeps instructions and data in the same memory and uses one set of buses. It cannot fetch an instruction and data at the same moment.</p><p>A <b>Harvard</b> computer has separate memories and buses for each, so both can be fetched together. The simulated Z80 and 8085 systems here use the Von Neumann arrangement.</p>',0,''],
 ['Which arrangement can fetch an instruction and data at the same time?',['Von Neumann','Harvard','Neither'],1,'Harvard has separate memories and buses for instructions and data.']],
[['RAM and ROM','<p><b>RAM</b> can be read and written, but loses its contents without power. <b>ROM</b> keeps its contents. Static RAM stores a bit in a flip-flop and is fast. Dynamic RAM stores a bit in a capacitor, so it is smaller and cheaper but must be refreshed.</p><p>Mask ROM is programmed at the factory. PROM is programmed once by the user. EPROM is erased with ultraviolet light, and EEPROM is erased electrically.</p>',0,''],
 ['Why must dynamic RAM be refreshed?',['Its capacitors lose charge','Its flip-flops overheat','It is a type of ROM'],0,'The charge leaks away, so each bit must be rewritten regularly.']],
[['Memory organisation','<p>A memory chip is described by its number of locations and its word size. For example, 1K x 16 means 1,024 locations of 16 bits.</p><p>With <b>n</b> address lines you can select 2<sup>n</sup> locations. The number of data lines equals the word size. The chip must be selected before a read or a write can happen.</p>',0,'mem'],
 ['How many address lines does a chip with 256 locations need?',['256','16','8'],2,'2 to the power 8 is 256.']],
[['CPU architecture and registers','<p>Both CPUs have a timing and control unit, a set of registers and an arithmetic and logic unit. The opcode goes to the instruction register, IR, where it is decoded.</p><p>General-purpose registers hold your data. Special-purpose registers, such as PC and SP, have fixed jobs. The Z80 adds an alternate set, two index registers, I and R. The 8085 adds built-in interrupt and serial control.</p>',0,'model'],
 ['Which of these registers does the 8085 not have?',['SP','IX','HL'],1,'IX and IY are index registers found only on the Z80.']],
[['Flags','<p>Flags record facts about a result. <b>Sign</b> copies bit 7. <b>Zero</b> is 1 when the result is 00H. <b>Carry</b> records a carry or borrow out of 8 bits, and <b>half carry</b> records one between the two hex digits.</p><p><b>Parity</b> is 1 when the result has an even number of 1s. For arithmetic, the Z80 uses the same flag for <b>overflow</b>. Its <b>N</b> flag remembers that the last operation was a subtraction.</p>',2],
 ['A result is 00H. Which flag must be 1?',['Sign','Carry','Zero'],2,'The zero flag is 1 whenever the result is 00H.']]
];
const LAST=[
[['RISC and CISC','<p>A <b>CISC</b> processor has many instructions, including some that do several jobs. Their lengths and times vary. The Z80 and 8085 are usually described this way: one Z80 LDIR can copy a whole block.</p><p>A <b>RISC</b> processor has simpler instructions, usually of one length, and works mainly on registers. ARM and RISC-V are examples.</p>',11,undefined],
 ['Which is typical of a RISC processor?',['Simple instructions of a fixed length','Instructions that copy whole blocks','Very few registers'],0,'Simple, regular instructions are the main idea of RISC.']],
[['Microprocessors and microcontrollers','<p>A <b>microprocessor</b> is only the CPU. It needs separate memory and I/O chips, as in the Z80 and 8085 systems in this course.</p><p>A <b>microcontroller</b> puts the CPU, memory, ports and timers on one chip. It suits small, dedicated jobs such as washing machines, meters and process control.</p>',0,''],
 ['Which device has its CPU, memory and I/O ports on one chip?',['A microprocessor','A microcontroller','An 8255'],1,'A microcontroller is a small computer on a single chip.']]
];
LESSONS.unshift(...FIRST.map(x=>x[0]));QUIZ.unshift(...FIRST.map(x=>x[1]));
LESSONS.push(...LAST.map(x=>x[0]));QUIZ.push(...LAST.map(x=>x[1]));

/* ===== Number systems ===== */
const BASES={2:['Binary',/^[01]+$/],8:['Octal',/^[0-7]+$/],10:['Decimal',/^\d+$/],16:['Hexadecimal',/^[0-9A-F]+$/]};
const T={num:{v:'29',b:10},mem:{n:'1',m:'1024',w:'8',l:'10'},reg:'A',pin:{z80:27,i8085:30},cpu:'z80',lg:null};
function readNum(v,b){
  const t=String(v).trim().toUpperCase().replace(/[\s,]/g,'').replace(b===16?/^0X|H$/g:b===2?/B$/:/$^/,'');
  if(!t)bad('Enter a number.');if(!BASES[b][1].test(t))bad(`"${t}" is not a ${BASES[b][0].toLowerCase()} number.`);
  const n=parseInt(t,b);if(n>4294967295)bad('Use a number up to 4,294,967,295.');return{t,n};
}
function numHTML(){
  try{
    const{t,n}=readNum(T.num.v,T.num.b),b=T.num.b,hx=n.toString(16).toUpperCase(),nib=[...hx].map(d=>`${parseInt(d,16).toString(2).padStart(4,'0')} = ${d}`).join(', ');
    let h=`<table>${Object.keys(BASES).map(k=>`<tr><td>${BASES[k][0]}</td><td class="big">${n.toString(+k).toUpperCase()}</td></tr>`).join('')}</table>`;
    if(n<65536){const w=n<256?8:16,s=n>=2**(w-1)?n-2**w:n;h+=`<p style="margin-top:8px">As a signed ${w}-bit number: <b>${s}</b></p>`}
    if(b!==10)h+=`<h3>To decimal</h3><p class="mono">${[...t].map((d,i)=>`${parseInt(d,b)} x ${b}<sup>${t.length-1-i}</sup>`).join(' + ')} = ${n}</p>`;
    let q=n,rows='';const to=b===10?2:b===2?16:2;
    if(b===10&&n<65536){do{rows+=`<tr><td>${q} / 2</td><td>= ${Math.floor(q/2)}</td><td>remainder ${q%2}</td></tr>`;q=Math.floor(q/2)}while(q);h+=`<h3>To binary</h3><table class="steps">${rows}</table><p>Read the remainders from bottom to top: <b class="mono">${n.toString(2)}</b></p>`}
    h+=`<h3>Between binary and hex</h3><p class="mono">${nib}</p>`;return h;
  }catch(e){if(!e.m)throw e;return`<p class="bad">${esc(e.m)}</p>`}
}

/* ===== Memory calculator ===== */
const units=b=>{const U=['bytes','KB','MB','GB','TB'];let i=0;while(b>=1024&&i<4){b/=1024;i++}return`${+b.toFixed(3)} ${U[i]}`};
function memCalc(n,m,w){
  const N=n*m;if(!Number.isInteger(N)||N<1||N>2**40)bad('Enter a whole number of locations.');if(!Number.isInteger(w)||w<1||w>1024)bad('Enter a word size from 1 to 1024 bits.');
  let k=0;while(2**k<N)k++;return{N,k,w,exact:2**k===N,last:(N-1).toString(16).toUpperCase().padStart(Math.max(1,Math.ceil(k/4)),'0'),bits:N*w};
}
function memHTML(){
  try{
    const r=memCalc(+T.mem.n,+T.mem.m,+T.mem.w),f=v=>v.toLocaleString('en-GB'),z='0'.repeat(r.last.length);
    let h=`<table class="steps"><tr><td>Locations</td><td>${esc(T.mem.n)} x ${f(+T.mem.m)} = ${f(r.N)}</td></tr><tr><td>Address lines</td><td>${r.exact?`2<sup>${r.k}</sup> = ${f(r.N)}, so <b>${r.k}</b>`:`2<sup>${r.k-1}</sup> is too few and 2<sup>${r.k}</sup> = ${f(2**r.k)} is enough, so <b>${r.k}</b>`}</td></tr><tr><td>Address range</td><td>${z}H to ${r.last}H</td></tr><tr><td>Data lines</td><td><b>${r.w}</b>, the same as the word size</td></tr><tr><td>Capacity</td><td>${f(r.N)} x ${r.w} = ${f(r.bits)} bits = ${units(r.bits/8)}</td></tr></table>`;
    return h;
  }catch(e){if(!e.m)throw e;return`<p class="bad">${esc(e.m)}</p>`}
}
function lineHTML(){const n=+T.mem.l;return Number.isInteger(n)&&n>0&&n<=40?`<p>2<sup>${n}</sup> = <b>${(2**n).toLocaleString('en-GB')}</b> locations, from ${'0'.repeat(Math.ceil(n/4))}H to ${(2**n-1).toString(16).toUpperCase()}H</p>`:'<p class="bad">Enter a number from 1 to 40.</p>'}

/* ===== Programmer's models ===== */
const REG={A:'Accumulator, 8 bits. Holds one operand and receives the result of most arithmetic and logic.',F:'Flags, 8 bits. Records facts about the last result, such as zero and carry.',B:'General-purpose, 8 bits. Often a loop counter. Pairs with C as BC.',C:'General-purpose, 8 bits. Pairs with B as BC.',D:'General-purpose, 8 bits. Pairs with E as DE.',E:'General-purpose, 8 bits. Pairs with D as DE.',H:'General-purpose, 8 bits. High byte of HL, which often holds a memory address.',L:'General-purpose, 8 bits. Low byte of HL.',I:'Interrupt page address, 8 bits. Gives the high byte of the vector address in interrupt mode 2.',R:'Memory refresh, 8 bits. Counts as instructions are fetched, to help refresh dynamic RAM.',PC:'Program counter, 16 bits. Holds the address of the next byte to fetch.',SP:'Stack pointer, 16 bits. Holds the address of the top of the stack.',IX:'Index register, 16 bits. A signed offset is added to it to form an address.',IY:'Index register, 16 bits. Works in the same way as IX.'};
function modelHTML(){
  const b=(k,c)=>`<button data-act="mreg:${k}" class="${c||''}" aria-pressed="${T.reg===k}">${k}</button>`,pairRow=(x,y)=>b(x)+b(y)+b(x+"'")+b(y+"'"),alt=T.reg.endsWith("'"),r=T.reg.replace("'",'');
  const on85=!alt&&!['I','R','IX','IY'].includes(r);
  return`<div class="tgrid"><div><h3>Z80</h3><p class="dim">Main registers on the left, alternate on the right</p><div class="model">${pairRow('A','F')}${pairRow('B','C')}${pairRow('D','E')}${pairRow('H','L')}</div><div class="model">${b('I','w')}${b('R','w')}${b('PC','f')}${b('SP','f')}${b('IX','f')}${b('IY','f')}</div></div>
  <div><h3>8085</h3><p class="dim">No alternate set, index registers, I or R</p><div class="model">${[['A','F'],['B','C'],['D','E'],['H','L']].map(([x,y])=>b(x,'w')+b(y,'w')).join('')}</div><div class="model">${b('PC','f')}${b('SP','f')}</div><div class="info"><b>${T.reg}</b><br>${alt?'Alternate copy of '+r+'. EX AF,AF\' swaps AF, and EXX swaps BC, DE and HL. ':''}${REG[r]}<br><span class="dim">${on85?'On both CPUs':'Z80 only'}</span></div></div></div>`;
}

/* ===== Pinouts: a slash marks an active-low pin ===== */
const seq=(p,a,b)=>[...Array(b-a+1)].map((_,i)=>p+(a+i));
const PINS={z80:['A11','A12','A13','A14','A15','CLK','D4','D3','D5','D6','+5V','D2','D7','D0','D1','/INT','/NMI','/HALT','/MREQ','/IORQ','/RD','/WR','/BUSAK','/WAIT','/BUSRQ','/RESET','/M1','/RFSH','GND',...seq('A',0,10)],
  i8085:['X1','X2','RESET OUT','SOD','SID','TRAP','RST 7.5','RST 6.5','RST 5.5','INTR','/INTA',...seq('AD',0,7),'GND',...seq('A',8,15),'S0','ALE','/WR','/RD','S1','IO/M','READY','/RESET IN','CLK OUT','HLDA','HOLD','+5V']};
const PTXT={CLK:'Clock input.','+5V':'Power supply.',GND:'Ground, 0 V.','/INT':'Maskable interrupt request, input.','/NMI':'Non-maskable interrupt request, input. The CPU jumps to 0066H.','/HALT':'Output. Shows that the CPU has executed HALT.','/MREQ':'Output. The address bus holds a memory address.','/IORQ':'Output. The low half of the address bus holds a port address.','/RD':'Output. The CPU wants to read data.','/WR':'Output. The data bus holds a value to be written.','/BUSAK':'Output. The CPU has released the buses, for example to a DMA controller.','/WAIT':'Input. A slow device asks the CPU to wait.','/BUSRQ':'Input. Another device asks to use the buses.','/RESET':'Input. Restarts the CPU with PC at 0000H.','/M1':'Output. The CPU is fetching an opcode.','/RFSH':'Output. The address bus holds a refresh address for dynamic RAM.',X1:'Crystal connection.',X2:'Crystal connection.','RESET OUT':'Output. Resets other chips when the CPU is reset.',SOD:'Serial output, one bit, controlled by SIM.',SID:'Serial input, one bit, read by RIM.',TRAP:'Non-maskable interrupt, input. The CPU jumps to 0024H.','RST 7.5':'Maskable interrupt, input. The CPU jumps to 003CH.','RST 6.5':'Maskable interrupt, input. The CPU jumps to 0034H.','RST 5.5':'Maskable interrupt, input. The CPU jumps to 002CH.',INTR:'General interrupt request, input. The device supplies the instruction.','/INTA':'Output. Acknowledges INTR.',S0:'Status output. With S1, shows the type of machine cycle.',S1:'Status output. With S0, shows the type of machine cycle.',ALE:'Address latch enable. High while AD0 to AD7 carry the low half of the address.','IO/M':'Output. 1 for an I/O operation, 0 for a memory operation.',READY:'Input. A slow device holds this low to make the CPU wait.','/RESET IN':'Input. Restarts the CPU with PC at 0000H.','CLK OUT':'Clock output for other chips.',HLDA:'Output. Acknowledges HOLD and releases the buses.',HOLD:'Input. Another device asks to use the buses.'};
const pinText=n=>PTXT[n]||(/^AD/.test(n)?'Shared line. Carries an address bit first, then a data bit.':n[0]==='A'?'Address line, output.':'Data line, both directions.');
const pinName=n=>n[0]==='/'?`<span class="low">${n.slice(1)}</span>`:n;
function pinHTML(){
  const id=T.cpu,P=PINS[id],s=T.pin[id],b=(i,c)=>`<button class="${c}" data-act="mpin:${i}" aria-pressed="${s===i}">${P[i-1][0]==='/'?`<u class="low" style="text-decoration:overline">${P[i-1].slice(1)}</u>`:P[i-1]}</button>`;
  return`<div class="row" style="margin-bottom:10px"><button data-act="mcpu:z80" aria-pressed="${id==='z80'}">Z80</button><button data-act="mcpu:i8085" aria-pressed="${id==='i8085'}">8085</button></div><div class="tgrid"><div class="pin">${[...Array(20)].map((_,k)=>`${b(k+1,'l')}<span>${k+1}</span><span class="body">${k===9?CHIPS[id].name:''}</span><span>${40-k}</span>${b(40-k,'r')}`).join('')}</div><div><div class="info"><b>Pin ${s}: ${P[s-1].replace('/RESET','RESET').replace(/^\//,'')}</b><br>${pinText(P[s-1])}${P[s-1][0]==='/'?'<br>Active low: it does its job when it is 0.':''}</div><p class="dim" style="margin-top:8px">Click a pin. A line above a name means active low.</p></div></div>`;
}

/* ===== Logic playground ===== */
const COMB={
  and:{n:'AND',i:'AB',o:['Y'],f:(a,b)=>[a&b],e:'Y is 1 only when A and B are both 1.'},
  or:{n:'OR',i:'AB',o:['Y'],f:(a,b)=>[a|b],e:'Y is 1 when A or B, or both, are 1.'},
  not:{n:'NOT',i:'A',o:['Y'],f:a=>[1-a],e:'Y is the opposite of A.'},
  nand:{n:'NAND',i:'AB',o:['Y'],f:(a,b)=>[1-(a&b)],e:'AND followed by NOT.'},
  nor:{n:'NOR',i:'AB',o:['Y'],f:(a,b)=>[1-(a|b)],e:'OR followed by NOT.'},
  xor:{n:'XOR',i:'AB',o:['Y'],f:(a,b)=>[a^b],e:'Y is 1 when the inputs are different.'},
  xnor:{n:'XNOR',i:'AB',o:['Y'],f:(a,b)=>[1-(a^b)],e:'Y is 1 when the inputs are the same.'},
  half:{n:'Half adder',i:'AB',o:['Sum','Carry'],f:(a,b)=>[a^b,a&b],e:'Sum = A XOR B. Carry = A AND B.'},
  full:{n:'Full adder',i:'ABC',o:['Sum','Carry'],f:(a,b,c)=>[a^b^c,a&b|c&(a^b)],e:'Adds A, B and a carry in, C.'},
  mux:{n:'2:1 multiplexer',i:'ABS',o:['Y'],f:(a,b,s)=>[s?b:a],e:'S chooses the input: 0 selects A and 1 selects B.'}
};
const SEQ={
  sr:{n:'SR flip-flop',i:['S','R'],o:['Q'],e:'S sets Q to 1. R resets it to 0. S = R = 1 is not allowed.',f:(q,[s,r])=>s&&r?null:s?[1]:r?[0]:q},
  jk:{n:'JK flip-flop',i:['J','K'],o:['Q'],e:'J sets, K resets, and J = K = 1 toggles Q.',f:(q,[j,k])=>[j&&k?1-q[0]:j?1:k?0:q[0]]},
  d:{n:'D flip-flop',i:['D'],o:['Q'],e:'Q takes the value of D at each clock pulse.',f:(q,[d])=>[d]},
  reg:{n:'4-bit register',i:['Load','Serial in','D3','D2','D1','D0'],o:['Q3','Q2','Q1','Q0'],e:'Load = 1 copies D3 to D0 together (parallel in). Load = 0 shifts right: serial in enters at Q3 and leaves from Q0.',f:(q,[l,s,...d])=>l?d:[s,q[0],q[1],q[2]]},
  cnt:{n:'4-bit counter',i:['Up','Reset'],o:['Q3','Q2','Q1','Q0'],e:'Counts up when Up = 1 and down when Up = 0. Reset = 1 returns it to 0.',f:(q,[u,r])=>{const n=r?0:(parseInt(q.join(''),2)+(u?1:15))&15;return[3,2,1,0].map(b=>n>>b&1)}}
};
function lgPick(k){const c=COMB[k],s=SEQ[k];T.lg={k,i:Array(c?c.i.length:s.i.length).fill(0),q:s?Array(s.o.length).fill(0):[],log:[],m:''};if(k==='cnt')T.lg.i[0]=1}
lgPick('and');
const lamp=(n,v)=>`<div style="text-align:center">${n}<br><span class="lamp ${v?'on':''}">${v}</span></div>`;
function gateSVG(k){
  const inv=['nand','nor','xnor','not'].includes(k),b=k==='and'||k==='nand'?'M50 15H80A25 25 0 0 1 80 65H50Z':k==='not'?'M52 15L100 40L52 65Z':'M45 15Q62 40 45 65Q85 65 107 40Q85 15 45 15Z';
  const ex=k==='xor'||k==='xnor'?'<path class="s" d="M37 15Q54 40 37 65"/>':'',x=k==='and'||k==='nand'?105:k==='not'?100:107;
  return`<svg width="190" height="80" role="img" aria-label="${COMB[k].n} gate">${k==='not'?'<path class="s" d="M10 40H52"/>':'<path class="s" d="M10 27H52M10 53H52"/>'}<path class="n" d="${b}"/>${ex}${inv?`<circle class="n" cx="${x+6}" cy="40" r="5"/>`:''}<path class="s" d="M${inv?x+11:x} 40H170"/>${k==='not'?'<text x="2" y="36">A</text>':'<text x="2" y="22">A</text><text x="2" y="69">B</text>'}<text x="174" y="44">Y</text></svg>`;
}
function logicHTML(){
  const L=T.lg,c=COMB[L.k],s=SEQ[L.k],tab=(k,n)=>`<button data-act="lgp:${k}" aria-pressed="${L.k===k}">${n}</button>`,names=c?[...c.i]:s.i;
  let h=`<p class="row">${Object.keys(COMB).map(k=>tab(k,COMB[k].n)).join('')}</p><p class="row">${Object.keys(SEQ).map(k=>tab(k,SEQ[k].n)).join('')}</p><h3>${(c||s).n}</h3><p>${(c||s).e}</p><div class="tgrid"><div><div class="lsw">${names.map((n,i)=>`<button data-act="lgi:${i}" aria-pressed="${!!L.i[i]}">${n} = ${L.i[i]}</button>`).join('')}</div>`;
  if(c){
    const y=c.f(...L.i);h+=`${['and','or','not','nand','nor','xor','xnor'].includes(L.k)?gateSVG(L.k):''}<div class="lsw">${c.o.map((o,i)=>lamp(o,y[i])).join('')}</div></div><div><table class="truth"><tr>${[...c.i,...c.o].map(x=>`<th>${x}</th>`).join('')}</tr>${[...Array(2**c.i.length)].map((_,r)=>{const v=[...c.i].map((_,i)=>r>>(c.i.length-1-i)&1);return`<tr class="${v.join()===L.i.join()?'cur':''}">${v.concat(c.f(...v)).map(x=>`<td>${x}</td>`).join('')}</tr>`}).join('')}</table></div></div>`;
  }else{
    h+=`<div class="row"><button data-act="lgclk">Clock pulse</button><button data-act="lgp:${L.k}">Start again</button></div><div class="lsw">${s.o.map((o,i)=>lamp(o,L.q[i])).join('')}${s.o.length>1?`<div>Value<br><b class="big">${parseInt(L.q.join(''),2)}</b></div>`:''}</div><p class="bad" role="status">${L.m}</p></div><div>${wave(L,s)}</div></div>`;
  }
  return h;
}
function wave(L,s){
  if(!L.log.length)return'<p class="dim">Set the inputs, then press Clock pulse. The output is drawn here.</p>';
  const W=30,X=34,g=L.log;let h='',y=6;const line=(n,d)=>{h+=`<text x="2" y="${y+13}">${n}</text><path class="s" d="${d}"/>`;y+=28};
  line('CLK',`M${X} ${y+16}`+g.map((_,i)=>`V${y+16}H${X+i*W+8}V${y}H${X+i*W+22}V${y+16}H${X+(i+1)*W}`).join(''));
  s.o.forEach((o,k)=>line(o,`M${X} ${y+(g[0].a[k]?0:16)}`+g.map((e,i)=>`H${X+i*W+8}V${y+(e.b[k]?0:16)}H${X+(i+1)*W}`).join('')));
  return`<div class="scroll"><svg width="${X+g.length*W+8}" height="${y}" role="img" aria-label="Output waveform">${h}</svg></div>`;
}

/* ===== Tools screen ===== */
const TOOLS=[['num','Number systems'],['mem','Memory calculator'],['model',"Programmer's models"],['pin','Pinouts'],['logic','Logic playground']];
const TABS=[['lessons','Lessons'],['tools','Tools'],['practice','Practice'],['chal','Challenges'],['ref','Instruction reference']];
app.tool='num';
function toolHTML(){
  if(app.tool==='num')return`<div class="row"><label>Number <input id="t-v" class="mono" data-topic="num.v" value="${esc(T.num.v)}"></label><label>is in <select data-topic="num.b">${Object.keys(BASES).map(b=>`<option value="${b}" ${+b===T.num.b?'selected':''}>${BASES[b][0]}</option>`).join('')}</select></label></div><div id="t-out" style="margin-top:10px">${numHTML()}</div>`;
  if(app.tool==='mem')return`<div class="tgrid"><div><h3>Chip size</h3><div class="row"><label>Locations <input class="short" data-topic="mem.n" value="${esc(T.mem.n)}"></label><select data-topic="mem.m" aria-label="Multiplier">${[[1,'x 1'],[1024,'K (1,024)'],[1048576,'M (1,048,576)'],[1073741824,'G (1,073,741,824)']].map(([v,n])=>`<option value="${v}" ${String(v)===T.mem.m?'selected':''}>${n}</option>`).join('')}</select><label>Word size <input class="short" data-topic="mem.w" value="${esc(T.mem.w)}"> bits</label></div><div id="t-out" style="margin-top:10px">${memHTML()}</div></div><div><h3>From address lines</h3><label>Address lines <input class="short" data-topic="mem.l" value="${esc(T.mem.l)}"></label><div id="t-out2" style="margin-top:10px">${lineHTML()}</div></div></div>`;
  return app.tool==='model'?modelHTML():app.tool==='pin'?pinHTML():logicHTML();
}
const topicInput=e=>{
  const d=e.target.dataset&&e.target.dataset.topic;if(!d)return;const[a,b]=d.split('.');
  T[a][b]=a==='num'&&b==='b'?+e.target.value:e.target.value;
  if(a==='num')$('#t-out').innerHTML=numHTML();else{$('#t-out').innerHTML=memHTML();$('#t-out2').innerHTML=lineHTML()}
};
document.addEventListener('input',topicInput);
ACT.tool=k=>{app.tool=k;app.learn='tools';drawLearn()};
ACT.mreg=k=>{T.reg=k;drawLearn()};
ACT.mpin=i=>{T.pin[T.cpu]=+i;drawLearn()};
ACT.mcpu=k=>{T.cpu=k;drawLearn()};
ACT.lgp=k=>{lgPick(k);drawLearn()};
ACT.lgi=i=>{T.lg.i[i]^=1;T.lg.m='';drawLearn()};
ACT.lgclk=()=>{const L=T.lg,a=L.q,b=SEQ[L.k].f(a,L.i);if(!b){L.m='S and R cannot both be 1.';drawLearn();return}L.m='';L.q=b;L.log.push({a,b});if(L.log.length>16)L.log.shift();drawLearn()};
const drawLearnT=drawLearn;
drawLearn=function(){
  const E=$('#ws-learn');
  if(app.learn==='tools'){E.innerHTML=strip('learn',TABS,'tools')+strip('tool',TOOLS,app.tool)+`<div class="tbox">${toolHTML()}</div>`;return}
  drawLearnT();const s=E.querySelector('.strip');if(s)s.outerHTML=strip('learn',TABS,app.learn);
  if(app.learn!=='lessons')return;
  const k=LESSONS[app.les][3];if(k===undefined)return;
  const b=E.querySelector('.lesson [data-act^="example:"]'),p=E.querySelector('.pairsrc'),t=TOOLS.find(x=>x[0]===k);
  if(p)p.remove();if(b){if(t)b.outerHTML=`<button data-act="tool:${k}">Open the tool: ${t[1]}</button>`;else b.remove()}
};

/* ===== Tests ===== */
const selfTestT=selfTest;
selfTest=function(){
  const out=selfTestT(),les=app.les,tool=app.tool,ln=app.learn,ws=app.ws,lg=T.lg;
  const ok=(n,f)=>{let v=false,m='';try{v=f()}catch(e){m=' ('+(e.m||e.message)+')'}out.push([n+m,!!v])};
  ok('Numbers: 1DH, 29 and 11101B agree',()=>readNum('1DH',16).n===29&&readNum('29',10).n===29&&readNum('11101B',2).n===29&&readNum('35',8).n===29);
  ok('Memory: 1K x 16',()=>{const r=memCalc(1,1024,16);return r.k===10&&r.last==='3FF'&&r.bits===16384});
  ok('Memory: 64K x 8',()=>{const r=memCalc(64,1024,8);return r.k===16&&r.last==='FFFF'});
  ok('Pinouts: 40 pins each',()=>['z80','i8085'].every(k=>PINS[k].length===40&&new Set(PINS[k]).size===40)&&PINS.z80[10]==='+5V'&&PINS.z80[28]==='GND'&&PINS.i8085[19]==='GND'&&PINS.i8085[39]==='+5V');
  ok('Logic: full adder adds correctly',()=>[0,1,2,3,4,5,6,7].every(n=>{const a=n>>2,b=n>>1&1,c=n&1,[s,k]=COMB.full.f(a,b,c);return s+2*k===a+b+c}));
  ok('Logic: counter wraps from 15 to 0',()=>SEQ.cnt.f([1,1,1,1],[1,0]).join('')==='0000'&&SEQ.jk.f([1],[1,1])[0]===0&&SEQ.reg.f([1,0,0,0],[0,0,0,0,0,0]).join('')==='0100');
  ok('Every lesson opens',()=>{app.learn='lessons';for(let i=0;i<LESSONS.length;i++){app.les=i;drawLearn()}return true});
  ok('Every tool opens',()=>{app.learn='tools';for(const t of TOOLS){app.tool=t[0];drawLearn()}app.tool='logic';for(const k of[...Object.keys(COMB),...Object.keys(SEQ)]){lgPick(k);if(SEQ[k])ACT.lgclk();drawLearn()}return true});
  app.les=les;app.tool=tool;app.learn=ln;T.lg=lg;ACT.ws(ws);return out;
};
if(app.ws==='learn')drawLearn();
}
