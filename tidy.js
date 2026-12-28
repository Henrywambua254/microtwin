/* MicroTwin: tidy.js
   Clearer colours, borders and button sizes. The theme itself does not change.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const css=document.createElement('style');
css.textContent=`
:root{--tgood:#3f7d46;--tbad:#b3392f;--tline:#76816b;--tring:#2b6cb0}
[data-theme=dark]{--tgood:#7cc47d;--tbad:#ff8a7d;--tline:#748378;--tring:#8cc4f5}

/* 1. Lamps: every letter and number can be read */
.led{background:#6b6b6b}
.led.on.amb{color:#1a1a1a}

/* 2. The main button is green everywhere */
#bRun,body.ph #bRun,#addhome .go,.conav .go{
  background:#3f7d46;border-color:#2f6236;color:#fff;font-weight:600}
button[data-act="cocheck"]{background:#3f7d46!important;border-color:#2f6236;color:#fff}
@media (hover:hover){
  #bRun:hover:not(:disabled),#addhome .go:hover:not(:disabled),.conav .go:hover:not(:disabled){background:#2f6236}
  button[data-act="cocheck"]:hover:not(:disabled){background:#2f6236!important}
}

/* 3. Blue always means selected */
#mvtabs button[aria-pressed=true],#board button[aria-pressed=true],
#path .mvp button[aria-pressed=true]{background:var(--sel);color:var(--ink)}

/* 4. Step on a phone no longer looks switched on */
body.ph #pstep{background:var(--field);border:2px solid var(--tgood);color:var(--ink)}

/* 5. The chosen menu item has an outline when you use the keyboard */
#pop button:focus-visible{outline:2px solid var(--tring);outline-offset:-2px}

/* 6. Boxes you type in or choose from have a clear edge */
input,textarea,select{border-color:var(--tline)}

/* 7. Easier to press on a phone. A phone held sideways keeps its smaller buttons. */
@media screen and (min-height:501px){
  body.ph #pcpu button,body.ph #mmenu,body.ph .psteps button,
  body.ph #mnow .links button{min-height:44px}
  body.ph .pin button{min-height:36px;height:36px;line-height:34px}
  body.ph .pin span{line-height:36px}
}

/* 8. Small labels */
#la text[style*="11px"]{font-size:12px!important}
#path svg.mv .ml{font-size:12px}

/* One green for right and finished, one red for wrong */
.cobar i{background:var(--tgood)}
.cores.good{border-color:var(--tgood)}
.cores.no{border-color:var(--tbad)}
.pr li{border-left-color:var(--tgood)}
.pr li.no{border-left-color:var(--tbad)}
body.ph #tabs button[aria-selected=true]{border-top-color:var(--tgood)}
body.ph .psteps button[aria-pressed=true]{border-bottom-color:var(--tgood)}

/* Dark theme: clearer rings, and keyboard keys that are not bright */
[data-theme=dark] .lit{outline-color:#8cc4f5!important}
[data-theme=dark] input.cell,[data-theme=dark] .con:focus,
[data-theme=dark] .dev pre.con.scr:focus{outline-color:#8cc4f5}
[data-theme=dark] .vk{background:#4a5850;color:#e6ebe3;border-color:#6a796e}
[data-theme=dark] .vk.num{background:#34506b}
[data-theme=dark] .vk.sym{background:#66562a}
[data-theme=dark] .vk.act{background:#6b4a30}
[data-theme=dark] .vk.ent{background:#33603a}
[data-theme=dark] .vk.del{background:#6e3b3b}
[data-theme=dark] .vk:hover:not(:disabled){background:#5a6a60;border-color:#8a9a8f}
[data-theme=dark] .vk:active,[data-theme=dark] .vk.hit,
[data-theme=dark] .vk[aria-pressed=true]{background:#2f6390!important}
`;
document.head.appendChild(css);

/* ---------- Self-test ---------- */
const selfTestT=selfTest;
selfTest=function(){
  const r=selfTestT(),box=document.createElement('div');
  box.innerHTML='<span class="led on amb">A</span>';
  document.body.appendChild(box);
  const amber=getComputedStyle(box.firstChild).color;
  box.remove();
  r.push(['Look: the amber lamp has dark text',amber==='rgb(26, 26, 26)']);
  r.push(['Look: Run is the green main button',getComputedStyle($('#bRun')).color==='rgb(255, 255, 255)']);
  return r;
};
}
/* END OF TIDY.JS */
