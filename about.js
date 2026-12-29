/* MicroTwin: about.js
   The About window, and the way to the About and What's new pages.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const SITE='https://henrywambua254.github.io/microtwin/',CODE='https://github.com/Henrywambua254/microtwin';
const APP=window.microtwin||null;
const own=(/[?&]v=(\d+)/.exec(document.currentScript.src)||[])[1]||'';
const page=n=>SITE+n+'?theme='+(app.theme==='dark'?'dark':'light');

document.head.insertAdjacentHTML('beforeend',`<style>
#dlg .abx{width:460px;max-width:100%;text-align:left}
.abx *{box-sizing:border-box}
.abx p{margin:0}
.abx .top{display:flex;align-items:center;gap:16px;margin-bottom:16px}
.abx .top svg{width:60px;height:60px;flex:none}
.abx h2{margin:0 0 2px;font-size:22px;line-height:1.2}
.abx .dim{color:var(--dim);font-size:14px}
.abx .nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 14px;background:var(--field);border:1px solid var(--edge)}
.abx .nums div{padding:9px 12px;border-left:1px solid var(--edge)}
.abx .nums div:first-child{border-left:0}
.abx .nums b{display:block;font-size:18px;line-height:1.3}
.abx .nums span{display:block;font-size:13px;line-height:1.3;color:var(--dim)}
.abx .links{border:1px solid var(--edge);margin-bottom:14px}
.abx .links a{display:flex;align-items:center;gap:12px;min-height:48px;padding:6px 12px;color:var(--ink);background:var(--box);text-decoration:none}
.abx .links a+a{border-top:1px solid var(--edge)}
.abx .links a:hover{background:var(--bg)}
.abx .links span{flex:1}
.abx .links small{display:block;color:var(--dim);font-size:13px}
.abx .links svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.abx .do{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.abx .do button{min-height:36px}
.abx .fine a{color:inherit}
body.ph .abx .do button{flex:1 1 100%;min-height:44px}
</style>`);

const row=(href,title,text)=>`<a href="${href}" target="_blank" rel="noopener"><span>${title}<small>${text}</small></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h7v7M13 3L4 12"/></svg></a>`;
const helpItem=name=>MENU.Help().find(e=>Array.isArray(e)&&e[0]===name);

function html(version){
  return`<div class="abx"><div class="top"><div><h2>MicroTwin</h2>
    <p>Z80 and 8085 simulator, assembler and course</p><p class="dim">${esc(version)}</p></div></div>
    <div class="nums"><div><b>2</b><span>processors</span></div><div><b>78</b><span>lessons</span></div><div><b>159 of 159</b><span>accuracy tests passed</span></div></div>
    <div class="links">
      ${row(page('about.html'),'About MicroTwin','What it does and how it was tested')}
      ${row(page('whatsnew.html'),"What's new",'Changes in each version')}
      ${row(page('guide.html'),'Guide','Help with writing, running and saving')}
      ${row(CODE,'Code on GitHub','Open source, MIT licence')}</div>
    <div class="do">${helpItem('Check for updates')?'<button type="button" data-act="abdo:update">Check for updates</button>':''}
      <button type="button" data-act="abdo:backup">Back up my work</button>
      <button type="button" data-act="abdo:problem">Report a problem</button></div>
    <p class="dim fine">Made by <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">Henry Wambua</a>. Free for everyone. Not affiliated with Zilog or Intel.</p></div>`;
}

async function about(){
  let version=own?'Website version '+own:'Website version';
  if(APP){
    version='Windows app';
    try{
      const i=await APP.updateInfo();
      if(i&&i.version)version='Version '+i.version+(i.store?', from the Microsoft Store':', for Windows');
    }catch(e){}
  }
  dialog(html(version));
  const logo=document.querySelector('#brand svg'),top=$('#dlg .abx .top');
  if(logo&&top){
    const c=logo.cloneNode(true);
    c.setAttribute('aria-hidden','true');
    top.prepend(c);
  }
}

ACT.abdo=n=>{
  $('#dlg').close();
  if(n==='backup')ACT.backup();
  else if(n==='problem')ACT.problem();
  else{
    const e=helpItem('Check for updates');
    if(e)e[2]();
  }
};

const helpL=MENU.Help;
MENU.Help=(...a)=>{
  const list=helpL(...a).slice(),i=list.findIndex(e=>Array.isArray(e)&&e[0]==='About');
  const mine=[["What's new",'',()=>window.open(page('whatsnew.html'),'_blank','noopener')],['About','',about]];
  if(i<0)list.push(...mine);else list.splice(i,1,...mine);
  return list;
};

const selfTestA=selfTest;
selfTest=function(){
  const r=selfTestA(),names=MENU.Help().filter(Array.isArray).map(e=>e[0]),h=html('Test');
  r.push(['About: the window and the Help menu are complete',
    names.filter(n=>n==='About').length===1&&names.includes("What's new")
    &&h.includes('about.html')&&h.includes('whatsnew.html')&&!h.includes('undefined')]);
  return r;
};
}
/* END OF ABOUT.JS */
