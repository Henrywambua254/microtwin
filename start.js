'use strict';
/* The opening screen, with a Start button. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
/* LEN: loading time. Each byte takes HOP. Times are in milliseconds. */
const LEN=4000,PULSE=500,FIRST=500,HOP=520,KEY='microtwin-start';
/* A real program for both processors: A = 08H, B = 05H, A = A + B, stop */
const BYTES=[0x3E,0x08,0x06,0x05,0x80,0x76];
const clamp=u=>Math.max(0,Math.min(1,u)),smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
const percent=t=>Math.round(100*clamp(t/LEN));

/* Where everything is at time t */
function frame(t){
  const gap=480-410*smooth(t/LEN),slide=160*(1-smooth(t/700)),half=gap/2,k=Math.floor((t-FIRST)/HOP);
  /* Each chip moves back a little when a byte reaches it */
  const push=side=>{
    let p=0;
    for(let i=side;i<BYTES.length;i+=2){const hit=FIRST+(i+1)*HOP;if(t>=hit)p=8*Math.exp((hit-t)/120)}
    return p;
  };
  const a=-(half+52)-slide-push(1),b=half+52+slide+push(0);
  const s=t>LEN&&t<LEN+PULSE?1+.06*Math.sin(Math.PI*(t-LEN)/PULSE):1;
  let byte=null;
  if(t>=FIRST&&k<BYTES.length){
    const end=half-30,u=smooth((t-FIRST)/HOP-k),x=-end+2*end*u;
    byte={x:k%2===0?x:-x,text:h2(BYTES[k])};
  }
  return{a,b,s,byte,seen:clamp(t/700)};
}

const chip=(id,name,side)=>`<g id="${id}"><rect x="-52" y="-52" width="104" height="104" rx="4"/>${[-28,0,28].map(y=>`<path d="M${side*52} ${y}h${side*12}"/>`).join('')}<text y="8">${name}</text></g>`;
const page=()=>`<div class="os">
  <h1>MicroTwin</h1>
  <p class="os-what">Free Z80 and 8085 simulator</p>
  <p class="os-by">by <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">Henry Wambua</a></p>
  <svg viewBox="-380 -75 760 150" aria-hidden="true"><g id="osAll"><path id="osWire"/>${chip('osA','Z80',-1)}${chip('osB','8085',1)}<g id="osByte"><rect x="-26" y="-17" width="52" height="34" rx="3"/><text y="6"></text></g></g></svg>
  <h2>Did you know?</h2>
  <p class="os-fact"></p>
  <div class="os-go"><div class="os-bar" aria-hidden="true"><i></i></div><span class="os-pc" aria-hidden="true"></span></div>
  <p class="os-hint"></p>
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
  const touch=matchMedia('(pointer:coarse)').matches,still=!openingOn();
  let over=false,isReady=false,raf=0,backup=0;
  E.innerHTML=page();
  E.setAttribute('aria-label','MicroTwin opening screen');
  E.style.opacity='1';E.style.cursor='pointer';E.style.display='flex';E.scrollTop=0;
  const q=s=>E.querySelector(s),go=q('.os-go'),hint=q('.os-hint');
  const all=q('#osAll'),A=q('#osA'),B=q('#osB'),wire=q('#osWire'),byt=q('#osByte'),label=q('#osByte text'),fill=q('.os-bar i'),pc=q('.os-pc');
  q('.os-fact').textContent=nextFact();
  hint.textContent=touch?'Tap to skip':'Press any key or click to skip';

  const draw=t=>{
    const f=frame(t);
    A.setAttribute('transform',`translate(${f.a.toFixed(2)} 0)`);
    B.setAttribute('transform',`translate(${f.b.toFixed(2)} 0)`);
    wire.setAttribute('d',`M${(f.a+52).toFixed(2)} 0H${(f.b-52).toFixed(2)}`);
    all.setAttribute('transform',`scale(${f.s.toFixed(4)})`);
    all.style.opacity=f.seen;
    byt.style.display=f.byte?'':'none';
    if(f.byte){byt.setAttribute('transform',`translate(${f.byte.x.toFixed(2)} 0)`);label.textContent=f.byte.text}
    if(!isReady){const p=percent(t);fill.style.width=p+'%';pc.textContent=`Loading ${p}%`}
  };
  const ready=()=>{
    if(isReady||over)return;
    isReady=true;E.style.cursor='default';
    go.innerHTML='<button type="button" class="os-start">Start</button>';
    hint.textContent=touch?'':'Press Enter to start';
    go.firstChild.focus({preventScroll:true});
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
      const items=[...E.querySelectorAll('a,button')],i=items.indexOf(document.activeElement),n=items.length;
      e.preventDefault();items[i<0?(e.shiftKey?n-1:0):(i+(e.shiftKey?n-1:1))%n].focus();return;
    }
    if(e.repeat){e.preventDefault();return}
    if(e.key==='Enter'&&document.activeElement&&document.activeElement.closest('#intro a'))return;
    const start=e.key==='Enter'||e.key===' '||e.key==='Escape';
    if(start||!isReady&&e.key.length===1){e.preventDefault();end()}
  }
  E.onclick=e=>{
    if(e.target.closest('a'))return;
    if(!isReady||e.target.closest('.os-start'))end();
  };
  window.addEventListener('keydown',key,true);

  if(still){draw(LEN+PULSE);ready();return}
  const began=performance.now();
  const tick=now=>{
    if(over)return;
    const t=Math.max(0,now-began);draw(t);
    if(t>=LEN)ready();
    if(t<LEN+PULSE)raf=requestAnimationFrame(tick);
  };
  draw(0);raf=requestAnimationFrame(tick);
  /* Start still appears if the browser pauses the animation */
  backup=setTimeout(()=>{if(!over&&!isReady){draw(LEN+PULSE);ready()}},LEN+1500);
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

const css=document.createElement('style');
css.textContent=`
#intro{overflow:auto}
.os{margin:auto;width:min(620px,100%);box-sizing:border-box;padding:8px;text-align:center;color:var(--ink)}
.os h1{margin:0;font-size:clamp(38px,6vw,58px);font-weight:600;letter-spacing:-1px;line-height:1.1}
.os p{margin:0}.os .os-what{margin-top:8px;font-size:18px}
.os .os-by{margin-top:4px;font-size:15px;color:var(--dim)}.os .os-by a{color:inherit}
.os svg{display:block;width:100%;height:auto;margin:22px 0}
.os svg rect{fill:var(--box);stroke:var(--ink);stroke-width:3}
.os svg path{fill:none;stroke:var(--ink);stroke-width:3}
.os svg text{font:600 24px Consolas,Menlo,monospace;fill:var(--ink);text-anchor:middle}
.os #osByte rect{fill:var(--sel);stroke:none}.os #osByte text{font-size:18px}
[data-theme="dark"] .os #osByte text{fill:#fff}
.os h2{margin:0 0 6px;font-size:15px;font-weight:600;color:#2f6b3c}[data-theme="dark"] .os h2{color:#a5d6a0}
.os .os-fact{max-width:560px;min-height:78px;margin:0 auto;font-size:17px;line-height:1.5}
.os .os-go{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:52px;margin-top:14px}
.os .os-bar{width:min(320px,70vw);height:4px;background:var(--edge)}.os .os-bar i{display:block;width:0;height:100%;background:var(--ink)}
.os .os-pc{font-size:13px;color:var(--dim)}
.os .os-start{min-width:150px;min-height:46px;padding:10px 32px;border:0;border-radius:4px;background:#2f6b3c;color:#fff;font-size:16px;font-weight:600;cursor:pointer}
.os .os-start:hover{background:#25562f}.os .os-start:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.os .os-hint{min-height:20px;margin-top:8px;font-size:13px;color:var(--dim)}
@media(max-width:600px){.os svg{margin:16px 0}.os .os-what{font-size:16px}.os .os-fact{font-size:16px;min-height:96px}}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok('Opening: loading goes from 0 to 100 without going back',()=>{
    let last=0;
    for(let t=0;t<=LEN;t+=10){const p=percent(t);if(p<last)return false;last=p}
    return percent(0)===0&&percent(LEN/2)===50&&percent(LEN)===100;
  });
  ok('Opening: the bytes are sent in order and stay between the chips',()=>{
    const seen=[];
    for(let t=0;t<=LEN+PULSE;t+=5){
      const f=frame(t);if(![f.a,f.b,f.s,f.seen].every(Number.isFinite))return false;
      if(!f.byte)continue;
      if(f.byte.x-26<f.a+52||f.byte.x+26>f.b-52)return false;
      const k=Math.floor((t-FIRST)/HOP);if(seen.length===k)seen.push(f.byte.text);
    }
    return seen.join()===BYTES.map(h2).join();
  });
  for(const id of['z80','i8085'])ok(`${CHIPS[id].name}: the program in the opening adds 08H and 05H`,()=>{
    const c=new CPU(id,CFG());BYTES.forEach((b,i)=>{c.mem[i]=b});c.power('zero',0);
    for(let i=0;i<4;i++)c.step();
    return c.s.A===13&&c.s.halted;
  });
  ok('Opening: the name, description and author link are there',()=>{
    const d=document.createElement('div');d.innerHTML=page();
    return d.querySelector('h1').textContent==='MicroTwin'&&d.querySelector('.os-what').textContent==='Free Z80 and 8085 simulator'&&d.querySelector('a').href==='https://github.com/Henrywambua254'&&!!d.querySelector('.os-go');
  });
  ok('Options: both opening settings are there',()=>['Show opening screen','Play opening animation'].every(n=>MENU.Options().filter(x=>x&&x[0]===n).length===1));
  return out;
};
}
/* END OF START.JS */
