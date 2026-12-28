/* MicroTwin: chart.js
   A large flowchart window, and a small flowchart that stays readable.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
/* The small chart never shrinks its text below this size. It scrolls sideways instead. */
const LEAST=.92;
const phone=()=>document.body.classList.contains('ph');

const css=document.createElement('style');
css.textContent=`
.flowp{position:relative}
#flow svg{width:var(--fw,100%)!important;max-width:none!important;min-width:0!important;cursor:zoom-in}
#fopen{position:absolute;right:4px;top:2px;z-index:1;padding:0 8px;font-size:12px;line-height:17px}
body.ph #fopen{position:static;align-self:stretch;margin:8px 8px 0;min-height:44px;font-size:15px}
body.ph .pn.shut>#fopen{display:none}
#fbig{box-sizing:border-box;width:min(1040px,80vw);height:84vh;min-width:320px;min-height:300px;max-width:98vw;
  max-height:98vh;padding:0;overflow:hidden;resize:both;right:auto;bottom:auto;margin:0;
  border:1px solid var(--tline,var(--edge));border-radius:6px}
#fbig[open]{display:flex;flex-direction:column}
body.large #fbig{width:calc(80vw / 1.3);height:calc(84vh / 1.3);max-width:calc(98vw / 1.3);max-height:calc(98vh / 1.3)}
#fbig .fh{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px 7px 14px;
  background:var(--lab);border-bottom:1px solid var(--edge);font-size:15px;cursor:move;touch-action:none;user-select:none}
#fbig .fb{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding:9px 14px;border-bottom:1px solid var(--edge)}
#fbig .fb>span{display:flex;align-items:center;gap:6px}
#fbig .fb select{max-width:210px}
#fbig .fb>.fr{margin-left:auto}
#fbig #fpc{min-width:44px;text-align:center}
#fbig #fbrun{min-width:64px;background:#3f7d46;border-color:#2f6236;color:#fff;font-weight:600}
#fbig .fs{flex:1;min-height:0;overflow:auto;padding:14px;background:var(--field);outline-offset:-2px;cursor:grab}
#fbig .fs.hold{cursor:grabbing;user-select:none}
#fbig .fs svg{display:block;margin:0 auto}
#fbig .n.seek{stroke:var(--tring,#2b6cb0);stroke-width:3}
#fbig .fw{margin:0;padding:8px 26px 8px 14px;border-top:1px solid var(--edge);overflow-wrap:anywhere}
body.ph #fbig{left:0!important;top:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;
  max-width:none;max-height:none;border:0;border-radius:0;resize:none}
body.ph #fbig .fh{cursor:default;padding:8px 12px;font-size:17px}
body.ph #fbig .fb{gap:8px;padding:8px 12px}
body.ph #fbig .fb>span,body.ph #fbig .fb>.fr{margin:0;width:100%}
body.ph #fbig .fb select{flex:1;max-width:none}
body.ph #fbig .fb button{flex:1;min-height:44px;padding:0 8px}
@media screen and (max-height:500px){
  body.ph #fbig .fb>span,body.ph #fbig .fb>.fr{width:auto}
  body.ph #fbig .fb button{min-height:36px}
  body.ph #fbig .fw{display:none}
}`;
document.head.appendChild(css);

/* ---------- Reading the chart ---------- */
/* Line number of the program -> the boxes that show it */
const boxesOf=root=>{
  const m=new Map();
  root.querySelectorAll('[data-l]').forEach(n=>n.dataset.l.split(' ').forEach(k=>{
    if(!m.has(k))m.set(k,[]);
    m.get(k).push(n);
  }));
  return m;
};
/* Every label that leads to an instruction in the chart */
const placesIn=(a,boxes)=>{
  const called=new Set(),list=[];
  for(const L of a.lines){
    const m=L.ins&&/^\s*C(?:ALL|NZ|NC|PO|PE|Z|C|P|M)\b.*?([A-Za-z_?@.][\w?@.]*)\s*$/i.exec(L.text);
    if(m)called.add(m[1].toUpperCase());
  }
  for(const L of a.lines){
    if(!L.label)continue;
    for(let i=L.i;i<a.lines.length;i++){
      const q=a.lines[i];
      if(q.ins){
        if(boxes.has(String(q.i)))list.push({name:L.label,line:String(q.i),sub:called.has(L.label.toUpperCase())});
        break;
      }
      if(q.data||/^\s*\.?(?:EQU|DB|DW|DS|DEFB|DEFW|DEFS|DEFM|END)\b/i.test(q.text))break;
    }
  }
  return list;
};

/* ---------- The small chart ---------- */
let seen=null,wide=0;
const small=()=>{
  const s=$('#flow svg'),b=$('#flowbox');
  if(!s||!b)return;
  const room=b.clientWidth-16;
  if(room<60||(s===seen&&Math.abs(room-wide)<2))return;
  const full=s.viewBox.baseVal&&s.viewBox.baseVal.width||+s.getAttribute('width');
  if(!full)return;
  const fresh=s!==seen,w=Math.max(full*LEAST,Math.min(room,full*1.8));
  seen=s;wide=room;
  $('#flow').style.setProperty('--fw',Math.round(w)+'px');
  /* Begin with the boxes in view, not the jump lines beside them */
  if(fresh){
    const n=s.querySelector('.n'),q=n&&n.getBBox();
    b.scrollLeft=q&&w>room?(q.x+q.width/2)*w/full-room/2:0;
  }
};

/* ---------- The window ---------- */
const D=document.createElement('dialog');
D.id='fbig';D.setAttribute('aria-label','Flowchart');
document.body.appendChild(D);
const part=q=>D.querySelector(q);
let shown=null,chart=null,boxes=new Map(),lit=[],line=null,zoom=1,full=1,tall=1,x=0,y=0,flash=0;

/* Large text uses page zoom, so screen distances are turned back into page distances */
const scale=e=>e.getBoundingClientRect().width/e.offsetWidth||1;
const move=(a,b)=>{
  const k=scale(D),w=innerWidth/k,h=innerHeight/k;
  x=Math.max(60-D.offsetWidth,Math.min(w-60,a));
  y=Math.max(0,Math.min(h-40,b));
  D.style.left=x+'px';D.style.top=y+'px';
};
const centre=()=>{
  if(phone())return;
  const k=scale(D);
  move(Math.max(0,(innerWidth/k-D.offsetWidth)/2),Math.max(0,(innerHeight/k-D.offsetHeight)/2));
};

const setZoom=v=>{
  const b=part('.fs'),old=zoom;
  if(!b||!chart)return;
  const mx=(b.scrollLeft+b.clientWidth/2)/old,my=(b.scrollTop+b.clientHeight/2)/old;
  zoom=Math.max(.4,Math.min(3,v));
  chart.setAttribute('width',Math.round(full*zoom));
  chart.setAttribute('height',Math.round(tall*zoom));
  b.scrollLeft=mx*zoom-b.clientWidth/2;
  b.scrollTop=my*zoom-b.clientHeight/2;
  part('#fpc').textContent=Math.round(zoom*100)+'%';
};
const bring=(n,always)=>{
  const b=part('.fs');
  if(!n||!b)return;
  const a=n.getBoundingClientRect(),c=b.getBoundingClientRect(),k=scale(b);
  if(!always&&a.top>=c.top+12&&a.bottom<=c.bottom-12&&a.left>=c.left&&a.right<=c.right)return;
  b.scrollTop+=(a.top-c.top)/k-b.clientHeight*.3;
  b.scrollLeft+=(a.left+a.width/2-c.left-c.width/2)/k;
};
const goTo=l=>{
  const n=(boxes.get(l)||[])[0];
  if(!n)return;
  bring(n,true);
  clearTimeout(flash);
  D.querySelectorAll('.seek').forEach(e=>e.classList.remove('seek'));
  n.classList.add('seek');
  flash=setTimeout(()=>n.classList.remove('seek'),1500);
};

const build=()=>{
  const s=$('#flow svg'),b=part('.fs'),pick=part('#fgoto');
  shown=s;chart=null;lit=[];line=null;boxes=new Map();
  if(!s){
    b.textContent='Correct the program to see its flowchart.';
    pick.innerHTML='<option value="">No labels</option>';
    return false;
  }
  full=+s.getAttribute('width')||s.viewBox.baseVal.width;
  tall=+s.getAttribute('height')||s.viewBox.baseVal.height;
  b.innerHTML=s.outerHTML.replace(/id="ar"/g,'id="arbig"').replace(/#ar(?=["')&])/g,'#arbig');
  chart=b.querySelector('svg');
  chart.removeAttribute('style');
  if(!chart.hasAttribute('viewBox'))chart.setAttribute('viewBox',`0 0 ${full} ${tall}`);
  chart.querySelectorAll('.on').forEach(n=>n.classList.remove('on'));
  boxes=boxesOf(chart);
  const all=placesIn(app.asm,boxes),group=(name,q)=>q.length
    ?`<optgroup label="${name}">${q.map(p=>`<option value="${p.line}">${esc(p.name)}</option>`).join('')}</optgroup>`:'';
  pick.innerHTML='<option value="">Choose a label</option><option value="now">Current instruction</option>'
    +group('Subroutines',all.filter(p=>p.sub))+group('Other labels',all.filter(p=>!p.sub));
  return true;
};
/* Keep the window in step with the program */
const sync=()=>{
  if(!D.open||!part('.fs'))return;
  if($('#flow svg')!==shown&&build())setZoom(zoom);
  part('#fbrun').textContent=app.run?'Pause':'Run';
  const l=cpu.s.halted||app.stale?undefined:app.asm.at.get(cpu.s.PC);
  if(l===line)return;
  line=l;
  lit.forEach(n=>n.classList.remove('on'));
  lit=l===undefined?[]:boxes.get(String(l))||[];
  lit.forEach(n=>n.classList.add('on'));
  bring(lit[0]);
  part('.fw').textContent=cpu.s.halted?'The program has stopped.'
    :l===undefined?'':`Next: ${app.asm.lines[l].text.trim()} (line ${l+1})`;
};

ACT.flowbig=()=>{
  if(D.open)return;
  if(app.stale||!$('#flow svg')){status('Correct the program to see its flowchart.',true);return}
  D.innerHTML=`<div class="fh"><b>Flowchart</b><button type="button" data-f="close">Close</button></div>
    <div class="fb"><span><label for="fgoto">Go to</label><select id="fgoto"></select></span>
      <span><button type="button" data-f="out" aria-label="Zoom out">\u2212</button><output id="fpc"></output>
        <button type="button" data-f="in" aria-label="Zoom in">+</button>
        <button type="button" data-f="fit">Fit width</button></span>
      <span class="fr"><button type="button" data-act="back">Back</button>
        <button type="button" data-act="step">Step</button>
        <button type="button" id="fbrun" data-act="run">Run</button></span></div>
    <div class="fs" tabindex="0" role="region" aria-label="Flowchart. Scroll to see more."></div><p class="fw"></p>`;
  D.showModal();
  centre();
  shown=null;zoom=1;
  build();
  const b=part('.fs'),first=[...boxes.keys()][0];
  setZoom(Math.max(1.15,Math.min(1.6,(b.clientWidth-28)/full)));
  bring((boxes.get(first)||[])[0],true);
  b.scrollTop=0;
  sync();
  b.focus({preventScroll:true});
};
D.addEventListener('close',()=>{clearTimeout(flash);D.innerHTML='';shown=chart=null;lit=[];boxes=new Map()});

let outside=false;
const isOut=e=>{
  const r=D.getBoundingClientRect();
  return e.target===D&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
};
D.addEventListener('click',e=>{
  if(outside&&isOut(e)){D.close();return}
  const f=e.target.closest('[data-f]');
  if(f){
    const k=f.dataset.f;
    if(k==='close')D.close();
    else if(k==='in')setZoom(zoom*1.2);
    else if(k==='out')setZoom(zoom/1.2);
    else setZoom((part('.fs').clientWidth-28)/full);
  }else if(e.target.closest('[data-act]'))requestAnimationFrame(sync);
});
D.addEventListener('change',e=>{
  if(e.target.id!=='fgoto')return;
  const v=e.target.value;
  if(v==='now'){if(line!==null&&line!==undefined)goTo(String(line))}
  else if(v)goTo(v);
});
D.addEventListener('wheel',e=>{
  if(!e.ctrlKey||!e.target.closest('.fs'))return;
  e.preventDefault();
  setZoom(zoom*(e.deltaY<0?1.1:1/1.1));
},{passive:false});

/* Drag the title to move the window, or drag the chart to look around it */
let grab=null;
D.addEventListener('pointerdown',e=>{
  outside=isOut(e);
  if(e.button||e.target.closest('button,select'))return;
  const head=e.target.closest('.fh'),b=e.target.closest('.fs');
  if(head&&!phone())grab={head,k:scale(D),px:e.clientX,py:e.clientY,x,y};
  else if(b&&e.pointerType==='mouse'){
    const r=b.getBoundingClientRect(),k=scale(b);
    if((e.clientX-r.left)/k>b.clientWidth||(e.clientY-r.top)/k>b.clientHeight)return;
    grab={b,k,px:e.clientX,py:e.clientY,x:b.scrollLeft,y:b.scrollTop};
    b.classList.add('hold');
  }
  if(grab)(grab.head||grab.b).setPointerCapture(e.pointerId);
});
D.addEventListener('pointermove',e=>{
  if(!grab)return;
  const dx=(e.clientX-grab.px)/grab.k,dy=(e.clientY-grab.py)/grab.k;
  if(grab.head)move(grab.x+dx,grab.y+dy);
  else{grab.b.scrollLeft=grab.x-dx;grab.b.scrollTop=grab.y-dy}
});
const drop=()=>{if(grab&&grab.b)grab.b.classList.remove('hold');grab=null};
D.addEventListener('pointerup',drop);
D.addEventListener('pointercancel',drop);
addEventListener('resize',()=>{if(D.open&&!phone())move(x,y)});

/* ---------- Ways to open it ---------- */
const box=$('#flowbox'),panel=box&&box.closest('.pn'),title=panel&&panel.querySelector('h4');
if(title)title.insertAdjacentHTML('afterend','<button type="button" id="fopen" data-act="flowbig">Enlarge</button>');
if(box){
  let px=0,py=0;
  box.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY});
  box.addEventListener('click',e=>{
    if(e.target.closest('#flow svg')&&Math.hypot(e.clientX-px,e.clientY-py)<6)ACT.flowbig();
  });
}
const drawCpuW=drawCpu;
drawCpu=function(...a){
  const r=drawCpuW(...a);
  small();
  sync();
  return r;
};

/* ---------- Self-test ---------- */
const selfTestW=selfTest;
selfTest=function(){
  const r=selfTestW(),host=document.createElement('div');
  const a=assemble('BEGIN: LD B,2\nAGAIN: DEC B\n JP NZ,AGAIN\n CALL HELP1\n HALT\nHELP1: RET\nMAX EQU 5\nLIST1: DB 1,2','z80');
  host.innerHTML=flowchart(a);
  const p=placesIn(a,boxesOf(host));
  r.push(['Flowchart window: every label leads to its box',
    p.map(q=>q.name.toUpperCase()).join()==='BEGIN,AGAIN,HELP1'&&p.map(q=>q.line).join()==='0,1,5'
    &&p[2].sub&&!p[0].sub&&!p[1].sub]);
  r.push(['Flowchart window: it can be opened',!!$('#fopen')&&typeof ACT.flowbig==='function'&&!D.open]);
  return r;
};
}
/* END OF CHART.JS */
