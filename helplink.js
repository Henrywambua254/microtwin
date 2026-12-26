'use strict';
/* MicroTwin: opens the guide inside the app on every device. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const B=document.body,WIN=!!window.microtwin,WEB_GUIDE='https://henrywambua254.github.io/microtwin/guide';
const css=document.createElement('style');
css.textContent=`
#guidebox{width:min(1080px,96vw);max-width:none;height:92vh;max-height:none;padding:0;overflow:hidden}
#guidebox[open]{display:flex;flex-direction:column}
#guidebox .gbar{flex:none;display:flex;align-items:center;gap:8px;padding:7px 12px;background:var(--menu);border-bottom:1px solid var(--edge)}
#guidebox .gbar b{margin-right:auto;font-size:16px}
#guidebox iframe{flex:1;min-height:0;width:100%;border:0;background:var(--bg)}
body.ph #mguide{display:none}
body.ph #guidebox{inset:0;width:100vw;height:100vh;height:100dvh;margin:0;border:0;border-radius:0;font-size:inherit}
body.ph #guidebox .gbar{padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 6px max(14px,env(safe-area-inset-left))}
body.ph #gnew{display:none}
body.ph #msheet .gitem{font-weight:600}
#addhome .ghow{background:none;border:0;padding:0 4px;min-height:44px;color:inherit;text-decoration:underline}
@media print{#guidebox{display:none!important}}
`;
document.head.append(css);

/* ===== The guide window ===== */
B.insertAdjacentHTML('beforeend',`<dialog id="guidebox" aria-label="MicroTwin guide"><div class="gbar"><b>MicroTwin guide</b><button type="button" id="gnew">${WIN?'Open in browser':'Open in a new tab'}</button><button type="button" id="gclose">Close</button></div></dialog>`);
const box=$('#guidebox');
let frame=null,shown='';
function openGuide(part){
  if(app.run)pause();
  const theme=document.documentElement.dataset.theme==='dark'?'dark':'light';
  if(!frame||shown!==theme||part){
    const src=`guide.html?in=${WIN?'windows':'app'}&theme=${theme}${part?'#'+part:''}`;
    if(!frame){
      frame=document.createElement('iframe');frame.title='MicroTwin guide';frame.allow='clipboard-write; web-share';
      frame.src=src;box.append(frame);
    }else frame.src=src;
    shown=theme;
  }
  if(!box.open)box.showModal();
}
$('#gclose').onclick=()=>box.close();
$('#gnew').onclick=()=>{window.open(WIN?WEB_GUIDE:new URL('guide.html',location.href).href,'_blank','noopener')};
box.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
addEventListener('message',e=>{if(frame&&e.source===frame.contentWindow&&e.data==='microtwin-guide-close')box.close()});
ACT.guide=()=>openGuide();

/* ===== Computer website and Windows app: a button in the top bar, and F1 ===== */
$('#menubar [data-menu=Help]').insertAdjacentHTML('afterend','<button type="button" id="mguide" title="Guide (F1)">Guide</button>');
$('#mguide').onclick=()=>openGuide();
addEventListener('keydown',e=>{
  if(e.key!=='F1'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  const i=$('#intro');
  if((i&&i.style.display!=='none')||document.querySelector('dialog[open]'))return;
  openGuide();
});
const helpG=MENU.Help;
MENU.Help=()=>[['Guide','F1',()=>openGuide()],...helpG()];

/* ===== Phones and tablets: the first item in Menu ===== */
const sheet=$('#msheet');
if(sheet)new MutationObserver(()=>{
  const bar=sheet.querySelector('.top'),h=bar&&bar.querySelector('b');
  if(!h||h.textContent!=='Menu'||sheet.querySelector('.gitem'))return;
  bar.insertAdjacentHTML('afterend','<button type="button" class="it gitem"><span></span><span>Guide</span></button>');
  bar.nextElementSibling.addEventListener('click',()=>{sheet.close();openGuide()});
}).observe(sheet,{childList:true});

/* ===== Add to Home Screen card: straight to the right steps ===== */
function card(){
  const c=$('#addhome');if(!c||!c.firstElementChild||c.querySelector('.ghow'))return;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  c.insertAdjacentHTML('beforeend','<button type="button" class="ghow">Show me how</button>');
  c.querySelector('.ghow').addEventListener('click',()=>openGuide(ios?'iphone':'android'));
}
new MutationObserver(()=>setTimeout(card,0)).observe(B,{childList:true});
card();

const selfTestG=selfTest;
selfTest=function(){
  const out=selfTestG();
  out.push(['Guide: it can be opened on every device',!!$('#mguide')&&!!$('#guidebox')&&MENU.Help().some(m=>m&&m[0]==='Guide')]);
  return out;
};
}
/* END OF HELPLINK.JS */
