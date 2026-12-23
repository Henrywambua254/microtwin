<p align="center"><img src="docs/logo.svg" alt="MicroTwin" width="440"></p>

<p align="center">
Learn, write and run Z80 and 8085 assembly in your browser.<br>
<b>See every step. Understand every byte.</b>
</p>

<p align="center"><a href="https://henrywambua254.github.io/microtwin/"><b>Open MicroTwin</b></a></p>

<p align="center">
<img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
<img src="https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white" alt="CSS">
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
<img src="https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white" alt="Firebase">
<img src="https://img.shields.io/badge/GitHub_Pages-222222?logo=githubpages&logoColor=white" alt="GitHub Pages">
<img src="https://img.shields.io/badge/Licence-MIT-3d7a3d" alt="MIT licence">
</p>

## About

MicroTwin is a free simulator, assembler, debugger and course for two classic microprocessors: the Zilog Z80 and the Intel 8085. Write a program, run it one instruction at a time, and see what happens to the registers, flags, memory and buses.

It is made for students, including complete beginners. There is nothing to install, and you do not need an account.

## Start here

**New to assembly?** Open **Learn** and begin with lesson 1. No experience is needed.

**Know the basics?**

1. [Open MicroTwin](https://henrywambua254.github.io/microtwin/) and choose **Z80** or **8085**.
2. Pick a program from **Examples**.
3. Press **Step** and read what changed.

<p align="center"><img src="docs/screenshot.png" alt="MicroTwin running a Z80 program" width="820"></p>

| Z80 | 8085 | Machine code |
|---|---|---|
| `LD A,08H` | `MVI A,08H` | `3E 08` |
| `LD B,05H` | `MVI B,05H` | `06 05` |
| `ADD A,B` | `ADD B` | `80` |
| `HALT` | `HLT` | `76` |

The names differ, but the machine code is the same.

## Features

| Area | What you can do |
|---|---|
| **Code** | Assemble as you type, step forwards and back, drag the timeline, set breakpoints and watch values |
| **Inside CPU** | Follow bytes along the buses, see carries bit by bit, and view flowcharts and signals |
| **Lab** | Connect devices, set up an 8255, send interrupts and change the memory map |
| **Learn** | Follow the course, use the tools, practise, and solve challenges that are marked for you |
| **Compare** | Run both CPUs side by side, translate between them, and see BASIC become machine code |

### The course

| Track | Contents |
|---|---|
| **Programming** | 36 lessons in 9 units, from your first instruction to a final project |
| **Theory** | 27 lessons in 6 units, from bits and logic gates to microcontrollers |

Programming lessons have a short explanation, questions, and usually a program to run and one to write. MicroTwin checks your program and gives hints. Every programming lesson works for both CPUs.

### Lab devices

LEDs, switches, 7-segment display, keypad, LCD, traffic lights, stepper motor, and a terminal with its own keyboard and screen.

### Learning tools

Number system converter, memory calculator, programmer's models, pinouts, and a logic playground with gates, flip-flops, registers and counters.

### Lab reports

Create a clean PDF for one student or a group. A report can hold several programs, each with its algorithm, flowchart, program list, results and snapshots.

### Also included

- Explanations of each instruction in plain English
- Fixes for code written for the other CPU
- Clean-up of code pasted from a PDF
- Share links, saved programs and Intel HEX export
- Dark theme and large text for projectors

## Keyboard

| Key | Action |
|---|---|
| F8 | Run or pause |
| F10 | Step |
| F9 | Step back |
| F4 | Run to cursor |
| F7 | Add or remove a breakpoint |
| Ctrl+S | Save the program |
| Ctrl+O | Open a program |
| Ctrl+P | Create a lab report |

## Use it offline

[Download the ZIP](https://github.com/henrywambua254/microtwin/archive/refs/heads/main.zip), extract it, and open `index.html`. Keep all the files in the same folder. Accounts and share links need the website.

## Accuracy

Choose **Help > Run self-test** to check both CPUs. It covers instructions, flags, T-states, stepping back, the examples and the course programs. Addition, subtraction, logic and comparison are checked with every pair of 8-bit values.

Known limits:

- Only documented instructions are supported.
- The 8255 supports simple input and output (mode 0).
- WAIT, bus request and hold signals are not simulated.
- Z80 interrupt mode 0 and 8085 INTR always use address 0038H.
- Signal diagrams are simplified for teaching.

Found a wrong result? Please [open an issue](https://github.com/henrywambua254/microtwin/issues) with your program, the result you got and the result you expected.

## Privacy

- **Guests:** your work stays in your browser. On a shared computer, clear your report details and remove saved programs when you finish.
- **Accounts:** your email, course progress, saved programs and lab report details are stored in Firebase, where the project owner can access them. Report details may include the names and registration numbers of group members. You can delete your account at any time.
- **Usage totals:** MicroTwin counts anonymous daily totals, such as visits and which tabs were used. It does not record who visited. You can turn this off under **Options**.

## Built with

| Technology | Used for |
|---|---|
| HTML, CSS and JavaScript | The whole application, with no framework or build step |
| SVG and Canvas | Diagrams, animation and snapshot images |
| Firebase Authentication | Optional accounts |
| Cloud Firestore | Syncing accounts, and anonymous usage totals |
| GitHub Pages | Hosting |

## Files

| File | Contents |
|---|---|
| `index.html` | The simulator |
| `extras.js` | Timeline, watch list, logic analyser, saved programs and share links |
| `opening.js` | Opening animation and facts |
| `accuracy.js` | Accuracy tests |
| `report.js` | Lab reports and extra slow speed |
| `assignment.js` | Terminal, pasted code clean-up, snapshots and reports with several programs |
| `topics.js` | Number tools, memory calculator, models, pinouts and logic playground |
| `course.js` | Programming and theory courses |
| `account.js` | Optional accounts |
| `layout.js` | Screen layout |
| `usage.js` | Anonymous usage totals |
| `admin.html` | Usage figures for the project owner |
| `docs/` | Architecture and logo |

## Contributing

Corrections, lessons, examples and translations are welcome.

1. Make your change.
2. If you edited a `.js` file, raise the version number in the script links at the end of `index.html`.
3. Run **Help > Run self-test** and check that everything passes.
4. Send a pull request that explains what you changed.

Please contribute only work you wrote yourself or have permission to share.

## Author

Created by **Henry Wambua** ([@henrywambua254](https://github.com/henrywambua254)).

## Licence

Released under the [MIT Licence](LICENSE).

MicroTwin is an independent project. It is not connected with Zilog, Intel or OshonSoft. Product names belong to their owners.
