<p align="center"><img src="docs/logo.svg" alt="MicroTwin" width="440"></p>

<p align="center">
A free Z80 and 8085 simulator, assembler and debugger that runs in your browser.<br>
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

MicroTwin helps students learn two classic microprocessors, the Zilog Z80 and the Intel 8085, in one program. Write assembly, run it one instruction at a time, and see what happens to the registers, flags, memory and buses.

There is nothing to install, and no account is needed.

## Features

| Area | What you can do |
|---|---|
| **Code** | Assemble as you type, step forwards and back, drag the timeline, set breakpoints, watch values |
| **Inside CPU** | Follow bytes along the buses, see carries bit by bit, view flowcharts and signal timing |
| **Lab** | Use LEDs, switches, displays, a keypad, an LCD, a stepper motor, an 8255 and interrupts |
| **Learn** | Read lessons, answer questions, practise hand coding and solve marked challenges |
| **Compare** | Run Z80 and 8085 programs side by side, translate between them, and see BASIC become machine code |

You can also print lab reports, share a program with a link, and export Intel HEX files.

## Quick start

1. [Open MicroTwin](https://henrywambua254.github.io/microtwin/) and choose **Z80** or **8085**.
2. Pick a program from **Examples**.
3. Press **Step** and read what changed.

| Z80 | 8085 | Machine code |
|---|---|---|
| `LD A,08H` | `MVI A,08H` | `3E 08` |
| `LD B,05H` | `MVI B,05H` | `06 05` |
| `ADD A,B` | `ADD B` | `80` |
| `HALT` | `HLT` | `76` |

The names differ, but the machine code is the same.

### Keyboard

| Key | Action |
|---|---|
| F8 | Run or pause |
| F10 | Step |
| F9 | Step back |
| F4 | Run to cursor |
| F7 | Add or remove a breakpoint |
| Ctrl+S | Save |

## Use it offline

[Download the ZIP](https://github.com/henrywambua254/microtwin/archive/refs/heads/main.zip), extract it, and open `index.html`. Accounts and share links need the website.

## Built with

| Technology | Used for |
|---|---|
| HTML, CSS and JavaScript | The whole application, with no framework or build step |
| SVG and Canvas | Diagrams and animation |
| Firebase Authentication | Optional accounts |
| Cloud Firestore | Syncing progress and saved programs |
| GitHub Pages | Hosting |

## Files

| File | Contents |
|---|---|
| `index.html` | The simulator |
| `extras.js` | Timeline, watch list, logic analyser, lesson questions, sharing |
| `accuracy.js` | Accuracy tests |
| `opening.js` | Opening animation and facts |
| `account.js` | Optional accounts |
| `docs/` | Architecture and logo |

## Accuracy

Choose **Help > Run self-test** to check instructions, flags, T-states and examples on both CPUs.

Known limits:

- Only documented instructions are supported.
- The 8255 supports simple input and output (mode 0).
- Signal diagrams are simplified for teaching.
- Z80 interrupt mode 0 and 8085 INTR always use address 0038H.

Found a wrong result? Please [open an issue](https://github.com/henrywambua254/microtwin/issues) with your program, the result you got and the result you expected.

## Privacy

Guest work stays in your browser. If you create an account, your email, progress and saved programs are stored in Firebase, where the project owner can access them. You can delete your account at any time.

## Contributing

Corrections, lessons, examples and translations are welcome. Run the self-test before sending a pull request.

## Author

Created by **Henry Wambua** ([@henrywambua254](https://github.com/henrywambua254)).

## Licence

Released under the [MIT Licence](LICENSE).

MicroTwin is an independent project. It is not connected with Zilog, Intel or OshonSoft. Product names belong to their owners.
