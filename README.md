<p align="center"><img src="docs/logo.svg" alt="MicroTwin" width="440"></p>

<p align="center">
Learn, write and run Z80 and 8085 assembly on any computer or phone.<br>
<b>See every step. Understand every byte.</b>
</p>

<p align="center">
<a href="https://henrywambua254.github.io/microtwin/"><b>Open MicroTwin</b></a>
&nbsp;|&nbsp;
<a href="https://apps.microsoft.com/detail/9P8P10MWD9F4"><b>Get it from Microsoft Store</b></a>
</p>

<p align="center">
<a href="#accuracy"><img src="https://img.shields.io/badge/ZEXDOC-67%2F67_passed-2f6b3c" alt="ZEXDOC: 67 of 67 passed"></a>
<a href="#accuracy"><img src="https://img.shields.io/badge/ZEXALL-67%2F67_passed-2f6b3c" alt="ZEXALL: 67 of 67 passed"></a>
<a href="#accuracy"><img src="https://img.shields.io/badge/8085EXM-25%2F25_passed-2f6b3c" alt="8085EXM: 25 of 25 passed"></a>
</p>

<p align="center">
<img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
<img src="https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white" alt="CSS">
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
<img src="https://img.shields.io/badge/SVG-FFB13B?logo=svg&logoColor=black" alt="SVG">
<img src="https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white" alt="Progressive web app">
<img src="https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white" alt="Firebase">
<img src="https://img.shields.io/badge/Google_sign--in-4285F4?logo=google&logoColor=white" alt="Google sign-in">
<br>
<img src="https://img.shields.io/badge/Electron-47848F?logo=electron&logoColor=white" alt="Electron">
<img src="https://img.shields.io/badge/electron--builder-2B2E3A?logo=electronbuilder&logoColor=white" alt="electron-builder">
<img src="https://img.shields.io/badge/electron--updater-2B2E3A?logo=electronbuilder&logoColor=white" alt="electron-updater">
<img src="https://img.shields.io/badge/Microsoft_Store-0078D4" alt="Microsoft Store">
<img src="https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/npm-CB3837?logo=npm&logoColor=white" alt="npm">
<img src="https://img.shields.io/badge/sharp-99CC00?logo=sharp&logoColor=black" alt="sharp">
<br>
<img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="GitHub">
<img src="https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white" alt="GitHub Actions">
<img src="https://img.shields.io/badge/GitHub_Pages-222222?logo=githubpages&logoColor=white" alt="GitHub Pages">
<img src="https://img.shields.io/badge/Licence-MIT-3d7a3d?logo=opensourceinitiative&logoColor=white" alt="MIT licence">
</p>

<p align="center"><img src="docs/screenshot.png" alt="MicroTwin running a Z80 program" width="820"></p>

<p align="center">
<b>159 of 159 accuracy test groups passed.</b><br>
More than 14 billion instructions, on both processors, without one wrong answer.<br>
<a href="#accuracy">See the results</a>
</p>

## About

MicroTwin is a free simulator, assembler, debugger and course for two classic microprocessors: the Zilog Z80 and the Intel 8085. Write a program, run it one instruction at a time, and see what happens to the registers, flags, memory and buses.

It is made for students, including complete beginners. Use it in your browser, on your phone or as a Windows app. You do not need an account.

## Get MicroTwin

| Where | How |
|---|---|
| **Any browser** | [Open the website](https://henrywambua254.github.io/microtwin/) |
| **Windows 10 and 11** | [Get it from Microsoft Store](https://apps.microsoft.com/detail/9P8P10MWD9F4) |
| **Windows, without the Store** | [Download the 64-bit installer](https://github.com/Henrywambua254/microtwin/releases/latest) |
| **Android** | Open the website in Chrome, then choose **Add to Home Screen** |
| **iPhone and iPad** | Open the website, tap **Share**, then **Add to Home Screen** |

On Windows, Microsoft Store is the easiest choice. The installer from GitHub is not digitally signed, so Windows may show a warning. Download it only from this repository.

### Updates

New features reach the website first, and the Windows app in its next version.

- **From Microsoft Store:** the Store keeps MicroTwin up to date.
- **From GitHub:** the app checks for a new version each time it opens. When there is one, choose **Update now** or **Remind me later**. Your programs are kept. Version 1.2.4 and earlier cannot update themselves, so install the latest version once by hand.

## Start here

**New to assembly?** Open **Help > Tutorial** for a quick start, then open **Learn** and begin with lesson 1. No experience is needed.

**Know the basics?**

1. Choose **Z80** or **8085**.
2. Pick a program from **Examples**. A short guide tells you what to do and what to watch for.
3. Press **Step** and read what changed.

| Z80 | 8085 | Machine code |
|---|---|---|
| `LD A,08H` | `MVI A,08H` | `3E 08` |
| `LD B,05H` | `MVI B,05H` | `06 05` |
| `ADD A,B` | `ADD B` | `80` |
| `HALT` | `HLT` | `76` |

The names differ, but the machine code is the same.

## Accuracy

**MicroTwin passes every group of ZEXDOC, ZEXALL and 8085EXM.**

A simulator is only useful if its answers are right. These instruction exercisers are the hard way to find out. They run each group of instructions with a huge number of different values, then compare the outcome with results from real chips. One wrong bit anywhere in a group makes that group fail.

| Test | What it checks | Groups passed | Instructions run |
|---|---|---|---|
| **ZEXDOC** | Z80, documented behaviour | **67 of 67** | 5,764,172,052 |
| **ZEXALL** | Z80, including undocumented flags | **67 of 67** | More than 5.4 billion |
| **8085EXM** | 8085, compared with real Intel chips | **25 of 25** | 2,919,051,329 |
| **Total** | Both processors | **159 of 159** | **More than 14 billion** |

ZEXALL is the strictest of the three, because it also checks the flag bits that Zilog never documented. Its largest group ran 2,461,064,641 instructions by itself and took almost five hours. It passed.

### Timing and interrupts

T-states matter when you work out a delay loop, so they are tested too.

| Test | What it checks | Passed |
|---|---|---|
| **Z80 timing** | T-states in the FUSE emulator's test suite | **886 of 886** |
| **8085 timing** | T-states of all 246 documented opcodes, with conditions true and false | **270 of 270** |
| **Z80 interrupts** | NMI, INT modes 0 to 2, `EI`, `HALT` and `RETN` | **7 of 7** |
| **8085 interrupts** | All five interrupts, priority, `SIM`, `RIM`, `EI` and `HLT` | **8 of 8** |

FUSE has 1,356 tests. The 886 above are the ones that use instructions MicroTwin includes. The other 470 need undocumented instruction codes, so they were not run.

### Check it yourself

The tests run in public on GitHub:

- [Z80: ZEXDOC and ZEXALL](https://github.com/Henrywambua254/microtwin/actions/runs/51429391548)
- [Z80: the largest ZEXALL group](https://github.com/Henrywambua254/microtwin/actions/runs/51525494155), which needed more time than the first run allowed
- [8085: 8085EXM](https://github.com/Henrywambua254/microtwin/actions/workflows/accuracy-8085.yml)
- [Timing and interrupts, both processors](https://github.com/Henrywambua254/microtwin/actions/workflows/accuracy-timing.yml)

You can also choose **Help > Run self-test**. It checks instructions, flags, T-states, stepping back, Lab devices, the examples and the course programs. Addition, subtraction, logic and comparison are checked with every pair of 8-bit values. All six modes of the 8253 are compared with a second model that counts one clock at a time.

### Known limits

- The Z80 includes `IXH`, `IXL`, `IYH`, `IYL` and `SLL`, but not every undocumented instruction.
- After `INI`, `IND`, `OUTI`, `OUTD` and their repeating forms, the flags follow Zilog's manual. Real chips also change some flags that the manual calls unknown or unaffected. This accounts for 31 differences in the FUSE results.
- After `SCF` and `CCF`, the unused bits 5 and 3 of F can differ from a real chip. This accounts for 2 more.
- The 8085's undocumented instructions and flags are not included.
- The 8255 supports simple input and output (mode 0).
- The 8253 does not include the read-back command, which only the 8254 has.
- The ADC is a simple teaching version. Every conversion takes 400 T-states.
- WAIT, bus request and hold signals are not simulated.
- Z80 interrupt mode 0 and 8085 INTR always use address 0038H.
- Signal diagrams are simplified for teaching.

Found a wrong result? Please [open an issue](https://github.com/Henrywambua254/microtwin/issues) with your program, the result you got and the result you expected.

## Features

| Area | What you can do |
|---|---|
| **Code** | Assemble as you type, step forwards and back, drag the timeline, set breakpoints, watch values, and find and replace text |
| **Predict mode** | Work out A, carry and zero before each result appears, then see why you were right or wrong |
| **Disassembly** | See memory as instructions, with the meaning of every byte |
| **Inside CPU** | Follow bytes along the buses, see carries bit by bit, and view flowcharts and signals |
| **Lab** | Connect devices, set up an 8255 or an 8253, send interrupts and change the memory map |
| **Learn** | Follow the course, use the tools, practise, and solve challenges that are marked for you |
| **Compare** | Run both CPUs side by side, translate between them, and see BASIC become machine code |

### The course

| Track | Contents |
|---|---|
| **Programming** | 43 lessons in 9 units, from your first instruction to a final project |
| **Theory** | 35 lessons in 6 units, from bits and logic gates to microcontrollers |

Programming lessons have a short explanation, questions, and usually a program to run and one to write. MicroTwin checks your program and gives hints. Every programming lesson works for both CPUs.

The course also teaches you to plan a program, with an algorithm, a flowchart and a program list.

### Tutorial and examples

The tutorial has seven short chapters, from running your first program to making a lab report. You can do them in any order.

There are 30 example programs for each CPU. They cover loops, arithmetic, the stack, tables, ports, delays, sorting, interrupts and real devices. Examples that use Lab devices set them up for you.

### Lab devices

| Kind | Devices |
|---|---|
| **Input** | Switches, keypad, input terminal, one-shot input, and an ADC with a voltage slider |
| **Output** | LEDs, 7-segment display, 4-digit display, LCD, traffic lights, stepper motor, and a DAC with a scope |
| **Both** | I/O terminal with its own keyboard and screen |
| **Support chips** | 8255 for input and output, and an 8253 timer with three counters |

The ADC and the 8253 can also send interrupts. MicroTwin warns you when two devices share a port.

On a computer, you can drag and resize the devices and panels. The layout returns to normal the next time you open MicroTwin.

### Learning tools

Number system converter, memory calculator, programmer's models, pinouts, and a logic playground with gates, flip-flops, registers and counters.

### Lab reports

Create a clean PDF for one student or a group. A report can hold several programs, each with its algorithm, flowchart, program list, results and snapshots.

### Machine code files

Open HEX and BIN files of up to 16 KB as programs you can run, step through and edit. Machine code does not keep label names or comments, so MicroTwin creates new labels.

You can export a program as Intel HEX, as a binary file, or as a listing that shows every address and byte.

### Also included

- Explanations of each instruction in plain English
- Error messages that take you to the line, with a fix for many common mistakes
- Fixes for code written for the other CPU
- Clean-up of code pasted from a PDF
- Warnings for common mistakes, such as a `PUSH` without a `POP`
- Undo when a program is replaced or a device is removed
- Share links and saved programs
- Optional accounts that keep your progress on every device
- 200 fun facts about the Z80, the 8085 and the machines that used them
- Dark theme and large text for projectors

## Keyboard

| Key | Action |
|---|---|
| F8 | Run or pause |
| F10 | Step |
| F9 | Step back |
| F6 | Step over a subroutine |
| F4 | Run to cursor |
| F7 | Add or remove a breakpoint |
| Ctrl+F | Find and replace |
| Ctrl+S | Save the program |
| Ctrl+O | Open a program |
| Ctrl+P | Create a lab report |

## Use it offline

MicroTwin works without internet after your first visit or installation. You need internet only to sign in, sync, update or make a share link. Share links can only be made on the website.

## Privacy

- **Guests:** your work stays on your device. On a shared computer, clear your report details and remove saved programs when you finish.
- **Accounts:** your email, course progress, saved programs, lab report details and which fun facts you have seen are stored in Firebase, where the project owner can access them. Report details may include the names and registration numbers of group members. You can delete your account at any time.
- **Usage totals:** the website and Windows app count anonymous daily totals, such as visits, app opens, first installs and which tabs were used. They do not record who you are. You can turn this off under **Options**.
- **Updates:** the Windows app contacts GitHub to look for a new version. It does not send your programs or account details.

Read the full [privacy policy](https://henrywambua254.github.io/microtwin/privacy.html).

## Built with

| Technology | Used for |
|---|---|
| HTML, CSS and JavaScript | The whole application, with no framework |
| SVG and Canvas | Diagrams, animation, the scope and snapshot images |
| Progressive web app | Offline use and installing on phones |
| Firebase Authentication | Optional accounts, with Google or email |
| Cloud Firestore | Syncing accounts, and anonymous usage totals |
| Electron and electron-builder | The Windows app and its installers |
| electron-updater | Updates for the Windows app from GitHub |
| Microsoft Store | Installing and updating the Windows app |
| Node.js and npm | Running the accuracy tests and building the apps |
| sharp | Making the app icons |
| GitHub and GitHub Actions | Source code, automatic builds and accuracy tests |
| GitHub Pages | Hosting the website |

## Files

| File | Contents |
|---|---|
| `index.html` | The simulator |
| `undocumented.js` | Undocumented Z80 instructions and flags |
| `extras.js` | Timeline, watch list, logic analyser, saved programs and share links |
| `opening.js` | The first fun facts and the animation setting |
| `facts.js` | More fun facts, shown once each before any repeat |
| `accuracy.js` | Accuracy checks used by the self-test |
| `report.js` | Lab reports and extra slow speed |
| `assignment.js` | Terminal, pasted code clean-up, snapshots and reports with several programs |
| `topics.js` | Number tools, memory calculator, models, pinouts and logic playground |
| `lessons.js` | More lessons, placed inside the course units |
| `course.js` | Programming and theory courses |
| `account.js` | Optional accounts |
| `layout.js` | Screen layout for computers |
| `usage.js` | Anonymous usage totals |
| `windows.js` | Windows app sign-in and download popup |
| `mobile.js` | Screen layout for phones and tablets |
| `phone.js` | Simple phone controls and step-by-step lessons |
| `editor-tools.js` | Find and replace, HEX and BIN files, and disassembly |
| `arrange.js` | Moving and resizing panels |
| `guide.js` | Tutorial chapters and more examples |
| `polish.js` | Exports, undo, error links and port warnings |
| `practice.js` | Predict mode, Lab examples and a guide for every example |
| `peripherals.js` | DAC and scope, ADC, 4-digit display and 8253 timer |
| `start.js` | The opening screen |
| `update.js` | Update checks and messages |
| `store.json` | The newest version in Microsoft Store, for the update message |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline use and Home Screen icons |
| `signin.html` | Browser sign-in for the Windows app |
| `privacy.html` | Privacy policy |
| `admin.html` | Usage figures for the project owner |
| `desktop/`, `package.json` | The Windows app and its updater |
| `tests/` | Runners for ZEXDOC, ZEXALL, 8085EXM, and the timing and interrupt tests |
| `.github/workflows/` | Automatic builds and accuracy tests |
| `docs/` | Architecture, logo and screenshot |

## Contributing

Corrections, lessons, examples and translations are welcome.

1. Make your change.
2. If you edited a script listed at the end of `index.html`, raise the version number in all of those links.
3. Run **Help > Run self-test** on a computer and a phone, and check that everything passes.
4. If you changed how a CPU works, run the accuracy tests in **Actions** too.
5. Send a pull request that explains what you changed.

Please contribute only work you wrote yourself or have permission to share.

## Thanks

- Frank Cringle wrote the original Z80 instruction exerciser.
- Ian Bartholomew adapted it for the 8080 and 8085.
- The people who ran it on real Intel 8085 chips and published their results.
- The FUSE emulator project wrote the Z80 timing tests.

The test programs are downloaded when the tests run. They are not part of this repository.

## Author

Created by **Henry Wambua** ([@Henrywambua254](https://github.com/Henrywambua254)).

## Licence

Released under the [MIT Licence](LICENSE).

MicroTwin is an independent project. It is not connected with Zilog, Intel, Microsoft or OshonSoft. Product names belong to their owners.
