'use strict';
/* The opening screen: one chip becomes a Z80 and an 8085. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
/* Times are in milliseconds. Start appears at READY, and nothing moves after END. */
const READY=3750,END=4200,SENDS=2050,HOP=280,KEY='microtwin-start';
/* Sizes in the drawing: half a chip, how far each chip travels, and the pin length */
const HALF=54,TRAVEL=134,PIN=14,ROWS=[-32,-16,0,16,32];
/* A real program for both processors: A = 08H, B = 05H, A = A + B, stop */
const BYTES=[0x3E,0x08,0x06,0x05,0x80,0x76];
const clamp=u=>Math.max(0,Math.min(1,u));
/* both: starts and stops gently. slow: only stops gently. */
const both=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u<.5?4*u*u*u:1-Math.pow(2-2*u,3)/2};
const slow=(t,a,b)=>1-Math.pow(1-clamp((t-a)/(b-a)),3);

/* Everything on the screen at time t */
function frame(t){
  const away=both(t,1100,2050)*TRAVEL,k=Math.floor((t-SENDS)/HOP);let byte=null;
  if(t>=SENDS&&k<BYTES.length){
    const u=(t-SENDS)/HOP-k,e=u*u*(3-2*u),end=away-HALF-18,x=-end+2*end*e;
    byte={x:k%2===0?x:-x,text:h2(BYTES[k])};
  }
  return{away,byte,line:both(t,0,850),body:slow(t,450,900),pins:slow(t,700,1100)*PIN,dot:slow(t,800,1100),label:slow(t,1700,2150),
    fact:slow(t,600,1200),name:slow(t,2100,2800),what:slow(t,2500,3000),by:slow(t,2650,3150),start:slow(t,READY,END)};
}

const chip=(id,name)=>`<g id="${id}"><path class="os-pins"/><rect class="os-body" x="-54" y="-54" width="108" height="108"/><rect class="os-line" x="-54" y="-54" width="108" height="108"/><circle cx="-41" cy="-41" r="3.5"/><text y="10">${name}</text></g>`;
const page=()=>`<div class="os">
  <div class="os-main">
    <svg viewBox="-210 -67 420 134" aria-hidden="true"><path id="osWires"/>${chip('osA','Z80')}${chip('osB','8085')}<g id="osByte"><rect x="-17" y="-12" width="34" height="24"/><text y="6"></text></g></svg>
    <h1><span>MicroTwin</span></h1>
    <p class="os-what">Free Z80 and 8085 simulator</p>
    <p class="os-by">by <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">Henry Wambua</a></p>
    <button type="button" class="os-start">Start</button>
  </div>
  <div class="os-foot"><p><b>Did you know?</b> <span></span></p></div>
</div>`;

const shown=()=>{try{return localStorage.getItem(KEY)!=='off'}catch(e){return true}};
let started=false,open=false;

intro=function(done){
  const E=$('#intro'),auto=!started,finish=typeof done==='function'?done:()=>{};
  started=true;
  if(open)return;
  /* Other files wait for this exact value before they show a popup */
  if(auto&&!shown()){E.style.display='none';finish();return}
  open=true;
  const still=!openingOn();
  let over=false,isReady=false,raf=0,backup=0;
  E.innerHTML=page();
  E.setAttribute('aria-label','MicroTwin opening screen');E.tabIndex=-1;
  E.style.opacity='1';E.style.cursor='pointer';E.style.display='flex';E.scrollTop=0;
  const q=s=>E.querySelector(s),A=q('#osA'),B=q('#osB'),wires=q('#osWires'),byt=q('#osByte'),byteText=q('#osByte text');
  const name=q('h1 span'),what=q('.os-what'),by=q('.os-by'),foot=q('.os-foot'),start=q('.os-start');
  q('.os-foot span').textContent=nextFact();
  E.focus({preventScroll:true});

  const appear=(e,u)=>{e.style.opacity=u.toFixed(3);e.style.transform=u<1?`translateY(${(8-8*u).toFixed(1)}px)`:'none'};
  const drawChip=(g,side,f)=>{
    g.setAttribute('transform',`translate(${(side*f.away).toFixed(2)} 0)`);
    /* Only the outer pins. The wires take the place of the inner ones. */
    g.querySelector('.os-pins').setAttribute('d',f.pins>0?ROWS.map(y=>`M${side*HALF} ${y}h${(side*f.pins).toFixed(2)}`).join(''):'');
    g.querySelector('.os-body').style.opacity=f.body;
    const line=g.querySelector('.os-line'),round=HALF*8;
    line.style.strokeDasharray=f.line<1?`${(round*f.line).toFixed(1)} ${round}`:'none';
    g.querySelector('circle').style.opacity=f.dot;
    g.querySelector('text').style.opacity=f.label;
  };
  const draw=t=>{
    const f=frame(t),inner=f.away-HALF;
    drawChip(A,-1,f);drawChip(B,1,f);
    wires.setAttribute('d',inner>0?ROWS.map(y=>`M${(-inner).toFixed(2)} ${y}H${inner.toFixed(2)}`).join(''):'');
    byt.style.display=f.byte?'':'none';
    if(f.byte){byt.setAttribute('transform',`translate(${f.byte.x.toFixed(2)} 0)`);byteText.textContent=f.byte.text}
    name.style.transform=f.name<1?`translateY(${(105-105*f.name).toFixed(1)}%)`:'none';
    appear(what,f.what);appear(by,f.by);appear(start,f.start);
    foot.style.opacity=f.fact.toFixed(3);
  };
  const ready=()=>{
    if(isReady||over)return;
    isReady=true;E.style.cursor='default';start.style.visibility='visible';
  };
  const end=()=>{
    if(over)return;
    over=true;cancelAnimationFrame(raf);clearTimeout(backup);
    window.removeEventListener('keydown',key,true);E.onclick=null;
    const fade=!still&&typeof E.animate==='function';
    if(fade)E.animate([{opacity:1},{opacity:0}],{duration:250,easing:'ease-out'});
    E.style.opacity='0';
    setTimeout(()=>{E.style.display='none';E.innerHTML='';E.style.opacity='1';E.style.cursor='';open=false;finish()},fade?250:0);
  };
  function key(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    /* F5, F11 and F12 still reach the browser, but F8 must not run the program behind this screen */
    e.stopPropagation();
    if(/^F\d+$/.test(e.key))return;
    if(e.key==='Tab'){
      const items=isReady?[by.querySelector('a'),start]:[by.querySelector('a')],i=items.indexOf(document.activeElement),n=items.length;
      e.preventDefault();items[i<0?(e.shiftKey?n-1:0):(i+(e.shiftKey?n-1:1))%n].focus();return;
    }
    if(e.repeat){e.preventDefault();return}
    if(e.key==='Enter'&&document.activeElement&&document.activeElement.closest('#intro a'))return;
    const go=e.key==='Enter'||e.key===' '||e.key==='Escape';
    if(go||!isReady&&e.key.length===1){e.preventDefault();end()}
  }
  /* Before Start appears, a click anywhere skips. After that, only Start closes the screen. */
  E.onclick=e=>{
    if(e.target.closest('a'))return;
    if(!isReady||e.target.closest('.os-start'))end();
  };
  window.addEventListener('keydown',key,true);

  if(still){draw(END);ready();return}
  const began=performance.now();
  const tick=now=>{
    if(over)return;
    const t=Math.max(0,now-began);draw(t);
    if(t>=READY)ready();
    if(t<END)raf=requestAnimationFrame(tick);
  };
  draw(0);raf=requestAnimationFrame(tick);
  /* Start still appears if the browser pauses the animation */
  backup=setTimeout(()=>{if(!over&&!isReady){draw(END);ready()}},END+1500);
};

/* ===== Options ===== */
const optionsP=MENU.Options;
MENU.Options=()=>{
  const a=optionsP(),i=a.findIndex(x=>x&&x[0]==='Play opening animation');
  a.splice(i<0?a.length:i,0,['Show opening screen','',()=>{
    const on=!shown();
    try{localStorage.setItem(KEY,on?'on':'off')}catch(e){status('This browser did not save the setting.',true);return}
    status(on?'The opening screen will show next time.':'The opening screen is off. You can still see it from Help > Show opening.');
  },shown()]);
  return a;
};

/* ===== Layout =====
   Henry's design. The top space keeps the main group at the height he chose:
   its middle is 49.5% down a desktop screen and 45.3% down a phone screen. */
const css=document.createElement('style');
css.textContent=`
#intro{padding:0;gap:0;overflow:auto}#intro:focus,#intro:focus-visible{outline:0}
.os{--o-ink:#1a1a1a;--o-text:#46523f;--o-green:#2f6b3c;--o-button:#2f6b3c;--o-hover:#25562f;--o-press:#1c4324;--o-chip:#e9ebdc;
flex:1 0 auto;width:100%;display:flex;flex-direction:column;text-align:center;color:var(--o-ink)}
[data-theme="dark"] .os{--o-ink:#eef3ea;--o-text:#b9c6b4;--o-green:#93cf9d;--o-button:#37804a;--o-hover:#2b6539;--o-press:#22512e;--o-chip:#2c3a30}
.os .os-main{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;padding-bottom:16px;padding-top:max(16px,calc(49.5vh - 193.5px));padding-top:max(16px,calc(49.5dvh - 193.5px))}
.os svg{display:block;width:min(490px,calc(100% - 40px));height:auto}
.os svg path,.os svg .os-line{fill:none;stroke:var(--o-ink);stroke-width:2.5}
.os svg .os-body{fill:var(--o-chip)}.os svg circle{fill:var(--o-ink)}
.os svg text{font:600 27px Consolas,Menlo,monospace;fill:var(--o-ink);text-anchor:middle}
.os #osByte rect{fill:var(--o-button)}.os #osByte text{font-size:16px;fill:#fff}
.os h1{margin:21px 0 0;overflow:hidden;font-size:64px;font-weight:600;line-height:1.2;letter-spacing:-1.5px}.os h1 span{display:block}
.os p{margin:0;line-height:1.4}.os .os-what{margin-top:2px;font-size:19px}
.os .os-by{margin-top:11px;font-size:15px;color:var(--o-text)}.os a{color:inherit;text-underline-offset:3px}
#intro .os-start{visibility:hidden;width:156px;height:46px;margin-top:26px;padding:0;border:0;border-radius:4px;background:var(--o-button);color:#fff;font-size:17px;font-weight:600;cursor:pointer;transition:background-color .15s}
#intro .os-start:hover{background:var(--o-hover);color:#fff}#intro .os-start:active{background:var(--o-press)}
#intro .os-start:focus-visible{outline:3px solid var(--o-ink);outline-offset:3px}
.os .os-foot{box-sizing:content-box;width:100%;min-height:2.8em;display:flex;align-items:center;justify-content:center;font-size:17px;color:var(--o-text);padding-bottom:max(12px,calc(7.4vh - 24px),calc(8px + env(safe-area-inset-bottom)))}
.os .os-foot p{width:min(1030px,calc(100% - 48px))}.os .os-foot b{font-weight:600;color:var(--o-green)}
@media(max-width:600px){
.os .os-main{padding-top:max(16px,calc(45.3vh - 162px));padding-top:max(16px,calc(45.3dvh - 162px))}
.os svg{width:min(350px,calc(100% - 40px))}.os h1{font-size:44px}
.os .os-what{margin-top:10px;font-size:17px}.os .os-by{margin-top:10px}#intro .os-start{margin-top:27px}
.os .os-foot{min-height:5.6em;font-size:14px;padding-bottom:max(12px,calc(8vh - 39px),calc(8px + env(safe-area-inset-bottom)))}
.os .os-foot p{width:min(340px,calc(100% - 40px))}}
@media(max-height:540px){
.os .os-main{padding-top:10px;padding-bottom:8px}.os svg{width:min(300px,calc(100% - 40px))}.os h1{margin-top:10px;font-size:44px}
.os .os-what{margin-top:2px}.os .os-by{margin-top:4px}#intro .os-start{margin-top:14px}
.os .os-foot{min-height:2.8em;font-size:14px;padding-bottom:max(10px,env(safe-area-inset-bottom))}}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok('Opening: every part arrives, and Start comes last',()=>{
    const parts=['line','body','dot','label','fact','name','what','by','start'];
    for(let t=0;t<=END;t+=10){const f=frame(t);if(!parts.every(k=>f[k]>=0&&f[k]<=1)||f.start>0&&f.by<1)return false}
    const a=frame(0),z=frame(END);
    return parts.every(k=>a[k]===0&&z[k]===1)&&a.away===0&&z.away===TRAVEL&&z.pins===PIN&&!z.byte;
  });
  ok('Opening: the bytes are sent in order and stay between the chips',()=>{
    const seen=[];
    for(let t=0;t<=END;t+=5){
      const f=frame(t);if(!f.byte)continue;
      if(Math.abs(f.byte.x)+17>f.away-HALF)return false;
      const k=Math.floor((t-SENDS)/HOP);if(seen.length===k)seen.push(f.byte.text);
    }
    return seen.join()===BYTES.map(h2).join();
  });
  for(const id of['z80','i8085'])ok(`${CHIPS[id].name}: the program in the opening adds 08H and 05H`,()=>{
    const c=new CPU(id,CFG());BYTES.forEach((b,i)=>{c.mem[i]=b});c.power('zero',0);
    for(let i=0;i<4;i++)c.step();
    return c.s.A===13&&c.s.halted;
  });
  ok('Opening: name, description, author, Start and fun fact are there',()=>{
    const d=document.createElement('div');d.innerHTML=page();const t=s=>d.querySelector(s).textContent.trim();
    return t('h1')==='MicroTwin'&&t('.os-what')==='Free Z80 and 8085 simulator'&&t('.os-by')==='by Henry Wambua'&&t('.os-start')==='Start'&&t('.os-foot')==='Did you know?'&&d.querySelector('a').href==='https://github.com/Henrywambua254';
  });
  ok('Options: both opening settings are there',()=>['Show opening screen','Play opening animation'].every(n=>MENU.Options().filter(x=>x&&x[0]===n).length===1));
  return out;
};
}
/* END OF START.JS */
