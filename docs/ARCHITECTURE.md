Z80 and 8085 Learning IDE: architecture

Goal: one offline HTML file that lets a student write, run, see and understand programs for both CPUs.

Rules

Code, CPU state and explanation stay visible together.
Both CPUs use the same interface.
Every view reads the same data, so views never disagree.
Beginners see little, and experts can reveal everything.
1. System layers
INTERFACE   Code | Inside CPU | Lab | Learn | Compare
                          ^
SERVICES    Explain, flowchart, profile, report, checker
                          ^
RECORDER    One record per instruction, plus history
                          ^
ENGINE      Assembler | Debugger | Bus | Devices
                          ^
CHIP PACKS          Z80      |      8085

Each layer depends only on those below it. The engine never touches the screen, so it can be tested by itself.

2. The four key data formats

Instruction (in a chip pack). This drives the assembler, disassembler, timing, help, flowchart and quizzes:

js
{ asm: "JNZ nn", hex: "C2 lo hi", group: "Program flow",
  t: { taken: 10, notTaken: 7 }, flags: "none",
  flow: "branch", say: "Jump if the last result was not zero" }

Execution record (made at every step). This drives Explain, Back, "Why?", profile and marking:

js
{ pc: 0x0006, bytes: [0x88], t: 4,
  changes: [{ what: "A", from: 0x09, to: 0x12 },
            { what: "flag.H", from: 0, to: 1 }],
  reads: [], writes: [], io: [] }

Device. Every device has the same five functions. The last two let Step Back undo hardware too:

js
read(port)  write(port, value)  tick(tStates)  save()  restore(state)

Project file: code, chosen CPU, clock, breakpoints, devices and memory map.

3. Chip packs
	Z80	8085
Registers	A-L, shadow set, IX, IY, I, R	A-L
Common	PC, SP	PC, SP
Flags	S Z H P/V N C	S Z AC P CY
Interrupts	NMI, INT (IM 0/1/2)	TRAP, RST 7.5/6.5/5.5, INTR
Bus signals	MREQ, IORQ, M1, RFSH	ALE, IO/M, shared AD0-AD7
Special	Block, bit, relative jumps	RIM, SIM, SID/SOD
4. Features by workspace
Code (home)
Editor: address, hex and T-states beside each line, plain-English errors, symbol list, undo
Assembler: labels, ORG, EQU, DB, DW, DS; accepts your notes' style, such as E5H
Run controls: Run, Pause, Step, Back, Step over, Run to cursor, Reset, speed slider
State: editable registers and flags, counters and a "Why?" button
Memory: hex and ASCII, read/write highlights, Go to SP/PC, split view
I/O ports: editable 00H-FFH grid with device names
Stack and call stack: stored bytes, current subroutine and its caller
Breakpoints: by line, register value, memory write or port access
Number helper: hex, binary, decimal, signed, BCD, ASCII
Profile: run count and time for each line
Mistake detector: unset SP, overwritten code, unbalanced stack, old carry
Inside CPU
Animated fetch, decode and execute
Buses, control signals and machine-cycle timing
Bit view of carries and borrows
Flowchart: built from the code, with the current box highlighted
Code	Flowchart symbol
Start, HALT / HLT	Terminator
Conditional jump	Decision
CALL	Pre-defined process
IN, OUT	Input/output
Everything else	Process, using your comment as its text
Lab
8255 with control word builder
LEDs, switches, 7-segment, keypad, LCD, timer, traffic lights, stepper motor
Input and output terminals, one-shot inputs and any port address
Interrupt buttons and a memory map designer
Polling, interrupt and DMA comparison
Learn
Course lessons, then advanced ones
Hand-coding, flag prediction and find-the-bug exercises
Automatically marked challenges, with hints
Instruction reference with runnable examples
Lecturer tools: set the start state, expected result and limits, then share as a file
Compare
Z80 and 8085 stepping side by side
Translator that reveals its answer after you try
Small BASIC view: BASIC, then assembly, then hex for both CPUs
5. Across the whole app
Levels: Beginner, Student, Expert
Saving: .asm and project files, autosave, crash recovery and an "unsaved changes" warning. Autosave is only a backup.
Lab report: code, listing, registers, selected memory, timing and flowchart. Long programs may need more than one page.
Power-on values: zero, FFH or random
Classroom mode: large text and simplified panels
Accessibility: full keyboard control, dark mode, and labels or symbols alongside every colour
6. Accuracy tests

Run automatically on every change:

Instructions and flags: each opcode on both CPUs, including edge values
T-states: checked against the Zilog and Intel manuals
Whole Z80: ZEXDOC first, then ZEXALL
Step Back: run forward, go back, and confirm the state is identical
Your notes: every lecture example, including the delay loop (3,581 T on Z80, 3,579 T on 8085)
7. Technology and folders

TypeScript, CodeMirror (editor), Vite (single-file build), Vitest (tests), GitHub Actions (automatic checks), MIT licence.

src/chips/z80/      src/chips/8085/
src/engine/         assembler, debugger, bus, recorder
src/devices/        one file per device
src/services/       explain, flowchart, profile, report
src/ui/             the five workspaces
lessons/  examples/  tests/  docs/
8. Build stages
Stage	Contents	Finished when
1. Foundation	Course instructions for both CPUs, recorder, Code basics, saving, power-on values, dark mode, keyboard control, tests	Every lecture example gives the right result
2. Understanding	Explain, "Why?", stack and call stack, bit view, flowchart, number helper, smart breakpoints, mistake detector, lab report	A classmate can explain a program using only the app
3. Lab	8255, devices, terminals, interrupts, memory map	The 8255 exercises work on both CPUs
4. Teaching	Learn, Compare, profile, classroom and lecturer tools	A lecturer can set a challenge and the app marks it
5. Expert	Full Z80 set, bus animation and timing diagrams, DMA, BASIC view, remaining devices	ZEXDOC and ZEXALL pass
