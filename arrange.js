'use strict';
/* Move and resize panels. The layout is not saved.
   Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const GAP=8,NEAR=4,PULL=10,root=document.body,boards=[];
const desk=()=>!root.classList.contains('ph')&&innerWidth>920;
const clamp=(lo,hi,v)=>Math.max(lo,Math.min(hi,v));
let job=null,frame=0,tick=0,progW=0,progRight=false,told=false,lastDevs=[];

const css=document.createElement('style');
css.textContent=`
@media screen and (min-width:921px){
body:not(.ph) .benchr fieldset>legend,body:not(.ph) .bench>fieldset>legend,body:not(.ph) #right>fieldset>legend,body:not(.ph) #ws-cpu .pn>h4{cursor:grab;touch-action:none;user-select:none}
body:not(.ph) .benchr .bare>legend{cursor:auto}
body:not(.ph) .benchr>fieldset,body:not(.ph) .benchr>.cards>fieldset,body:not(.ph) #right>fieldset{background-image:linear-gradient(135deg,transparent 0 45%,var(--edge) 45% 55%,transparent 55% 70%,var(--edge) 70% 80%,transparent 80%);background-repeat:no-repeat;background-size:11px 11px;background-position:right 2px bottom 2px}
.benchr.arr{display:block!important;position:relative!important}
.benchr.arr>.cards{display:block!important;columns:auto!important;position:static!important;margin:0!important;padding:0!important}
.benchr.arr>.sect{display:none!important}
body:not(.nor) #right.arr{display:block!important;position:relative!important}
#ws-cpu.on.arr{display:block!important;position:relative!important}
.benchr.arr>fieldset,.benchr.arr>.cards>fieldset,#right.arr>fieldset,#ws-cpu.arr .pn{position:absolute!important;margin:0!important;box-sizing:border-box!important;overflow:auto;min-width:0!important;max-width:none!important;max-height:none!important;transition:left .14s,top .14s}
#ws-cpu.arr .pn{overflow:hidden!important}
.arr .held{z-index:4;transition:none!important;box-shadow:0 8px 22px #0004;outline:2px solid #2b6cb0}
.arr .wideterm.narrow .term{grid-template-columns:minmax(0,1fr)!important}
body.arranging,body.arranging *{user-select:none!important}
body.arranging[data-grab=move] *{cursor:grabbing!important}
body.arranging[data-grab=e] *{cursor:ew-resize!important}
body.arranging[data-grab=s] *{cursor:ns-resize!important}
body.arranging[data-grab=se] *{cursor:nwse-resize!important}
.divide{flex:none;z-index:3;touch-action:none}
.divide:hover,.divide.on{background:#2b6cb055}
#dvR{width:8px;margin:0 -8px;cursor:ew-resize}
#dvB{height:8px;margin:-8px 0;cursor:ns-resize}
}
@media(max-width:920px){.divide{display:none}}
body.ph .divide,body.nor #dvR,#arrback[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){.arr fieldset,.arr .pn{transition:none!important}}
`;
document.head.append(css);

/* ===== Placing cards without overlaps ===== */
const near=(a,b)=>a.x<b.x+b.w+NEAR&&b.x<a.x+a.w+NEAR&&a.y<b.y+b.h+NEAR&&b.y<a.y+a.h+NEAR;
function settle(items,held){
  const done=held?[held]:[];
  for(const i of items.filter(i=>i!==held).sort((a,b)=>a.y-b.y||a.x-b.x)){
    for(;;){const c=done.find(d=>near(i,d));if(!c)break;i.y=c.y+c.h+GAP}
    done.push(i);
  }
}
function freeSpot(w,h,placed,W,top){
  const up=(a,b)=>a-b,xs=[0,...placed.map(p=>p.x+p.w+GAP)].sort(up),ys=[top,...placed.map(p=>p.y+p.h+GAP)].sort(up);
  for(const y of ys)for(const x of xs)if(x+w<=W+1&&!placed.some(p=>near({x,y,w,h},p)))return{x,y};
  return{x:0,y:ys[ys.length-1]};
}
function pull(v,marks){
  let best=Math.round(v/GAP)*GAP,far=PULL;
  for(const m of marks){const d=Math.abs(m-v);if(d<far){far=d;best=m}}
  return best;
}

class Board{
  constructor(o){Object.assign(this,o);this.map=null;this.ref=1;this.top=0;boards.push(this)}
  get host(){const h=$(this.box);return h&&h.clientWidth?h:null}
  get cards(){return $$(this.list).filter(c=>c.getClientRects().length)}
  point(x,y){const h=this.host,r=h.getBoundingClientRect();return{x:x-r.left-h.clientLeft+h.scrollLeft,y:y-r.top-h.clientTop+h.scrollTop}}
  /* Keeps every card exactly where it is, then lets it move */
  freeze(){
    const h=this.host;if(!h)return false;
    const list=this.cards.map(c=>{const r=c.getBoundingClientRect(),p=this.point(r.left,r.top);return[this.key(c),{x:p.x,y:p.y,w:r.width,h:this.fixed?r.height:null}]});
    if(!list.length)return false;
    this.ref=h.clientWidth;this.map=new Map(list);this.top=Math.min(...list.map(([,p])=>p.y));
    this.apply();return true;
  }
  size(i){
    const c=i.c,t=c.querySelector('pre.scr');
    c.style.width=i.w+'px';
    if(t){c.classList.toggle('narrow',i.w<700);t.style.height=''}
    c.style.height=i.set&&!t?i.set+'px':'auto';
    i.h=c.offsetHeight;
    if(t&&i.set)for(let k=0;k<2&&Math.abs(i.set-i.h)>1;k++){t.style.height=Math.max(90,t.offsetHeight+i.set-i.h)+'px';i.h=c.offsetHeight}
  }
  items(){
    const W=this.host.clientWidth,f=W/this.ref;
    return this.cards.map(c=>{
      const p=this.map.get(this.key(c)),i={c,fresh:!p,set:p?p.h:this.fixed?220:null};
      i.w=Math.min(W,Math.max(this.least(c),p?p.w*f:this.newW));
      i.x=p?clamp(0,Math.max(0,W-i.w),p.x*f):0;i.y=p?p.y:0;
      this.size(i);return i;
    });
  }
  apply(){
    const h=this.host;if(!this.map||!h||!desk())return null;
    h.classList.add('arr');
    const W=h.clientWidth,f=W/this.ref,items=this.items(),placed=items.filter(i=>!i.fresh);
    settle(placed,null);
    for(const i of items)if(i.fresh){
      Object.assign(i,freeSpot(i.w,i.h,placed,W,this.top));placed.push(i);
      this.map.set(this.key(i.c),{x:i.x/f,y:i.y,w:i.w/f,h:i.set});i.fresh=false;
    }
    this.paint(items,0);return items;
  }
  paint(items,extra){
    const h=this.host;let low=0,end=h.querySelector(':scope>.arrend');
    for(const i of items){i.c.style.left=i.x+'px';i.c.style.top=i.y+'px';low=Math.max(low,i.y+i.h)}
    if(!end){end=document.createElement('div');end.className='arrend';h.append(end)}
    end.style.height=Math.max(0,low+GAP+extra-end.offsetTop)+'px';
  }
  keep(items){this.ref=this.host.clientWidth;for(const i of items)this.map.set(this.key(i.c),{x:i.x,y:i.y,w:i.w,h:i.set})}
  reset(){
    this.map=null;const h=$(this.box);if(!h)return;
    h.classList.remove('arr');h.querySelectorAll(':scope>.arrend').forEach(e=>e.remove());
    for(const c of $$(this.list)){
      for(const k of['left','top','width','height','cursor'])c.style[k]='';
      c.classList.remove('narrow','held');const t=c.querySelector('pre.scr');if(t)t.style.height='';
    }
    if(this.after)this.after();
  }
}
const nameOf=c=>{const l=c.querySelector('legend');return 'card '+(l?l.textContent.trim():'')};
const lab=new Board({box:'#ws-lab .benchr',list:'#ws-lab .benchr>fieldset,#ws-lab .benchr>.cards>fieldset',title:'legend',newW:270,
  key:c=>c.dataset.i!==undefined&&app.devs[+c.dataset.i]||nameOf(c),least:c=>c.classList.contains('wideterm')?330:170});
const side=new Board({box:'#right',list:'#right>fieldset',title:'legend',newW:330,key:c=>'side '+$$('#right>fieldset').indexOf(c),least:()=>140});
const inside=new Board({box:'#ws-cpu',list:'#ws-cpu .pn',title:'h4',fixed:true,newW:300,key:c=>'cpu '+$$('#ws-cpu .pn').indexOf(c),least:()=>180,
  after(){if(app.ws==='cpu')drawLA(true)}});

/* ===== Which part of a card is under the pointer ===== */
const CONTROL='button,input,select,textarea,a,summary,[data-con],.fld';
function onBar(e){
  for(let t=e.target;t&&t!==root;t=t.parentElement){
    const r=t.getBoundingClientRect();
    if(t.scrollHeight>t.clientHeight+1&&t.offsetWidth-t.clientWidth>6&&e.clientX>=r.left+t.clientLeft+t.clientWidth)return true;
    if(t.scrollWidth>t.clientWidth+1&&t.offsetHeight-t.clientHeight>6&&e.clientY>=r.top+t.clientTop+t.clientHeight)return true;
  }
  return false;
}
function edge(c,e){
  if(e.target.closest(CONTROL))return '';
  const r=c.getBoundingClientRect(),dx=r.right-e.clientX,dy=r.bottom-e.clientY;
  if(dx<0||dy<0)return '';
  if(dx<14&&dy<14)return 'se';
  if(onBar(e))return '';
  return dx<7?'e':dy<7?'s':'';
}
function under(e){
  if(!(e.target instanceof Element))return null;
  for(const b of boards){
    const c=e.target.closest(b.list);if(!c)continue;
    const t=e.target.closest(b.title),mode=t&&t.parentElement===c?'move':edge(c,e);
    return{b,c,mode};
  }
  return null;
}

/* ===== Dragging ===== */
function wake(){
  const b=job.b;
  if(!b.map&&!b.freeze()){job=null;return false}
  const items=b.apply(),a=items&&items.find(i=>i.c===job.c);
  if(!a){job=null;return false}
  b.keep(items);items.forEach(i=>{i.by=i.y});
  const p=b.point(job.x0,job.y0);
  Object.assign(job,{items,a,from:{x:a.x,y:a.y,w:a.w,h:a.h,set:a.set},px:p.x,py:p.y,live:true});
  a.c.classList.add('held');grab(job.mode);return true;
}
function grab(mode){root.classList.toggle('arranging',!!mode);if(mode)root.dataset.grab=mode;else delete root.dataset.grab}
function update(){
  const{b,a,from,items,mode}=job,h=b.host;
  if(!h||!a.c.isConnected){job=null;grab('');return}
  const p=b.point(job.x,job.y),dx=p.x-job.px,dy=p.y-job.py,W=h.clientWidth,rest=items.filter(i=>i!==a);
  for(const i of rest)i.y=i.by;
  if(mode==='move'){
    const right=Math.max(0,W-a.w);
    a.x=clamp(0,right,pull(from.x+dx,[0,right,...rest.flatMap(i=>[i.x,i.x+i.w+GAP,i.x+i.w-a.w,i.x-a.w-GAP])]));
    a.y=Math.max(b.top,pull(from.y+dy,[b.top,...rest.flatMap(i=>[i.by,i.by+i.h+GAP])]));
  }else{
    if(mode.includes('e'))a.w=Math.max(b.least(a.c),Math.min(W-a.x,pull(a.x+from.w+dx,[W,...rest.flatMap(i=>[i.x+i.w,i.x-GAP])])-a.x));
    if(mode.includes('s'))a.set=Math.max(64,pull(a.y+from.h+dy,rest.flatMap(i=>[i.by+i.h,i.by-GAP]))-a.y);
    b.size(a);
  }
  settle(items,a);b.paint(items,160);
}
function scroller(h){
  for(let s=h;s&&s!==root;s=s.parentElement){
    const o=getComputedStyle(s).overflowY;
    if((o==='auto'||o==='scroll')&&s.scrollHeight>s.clientHeight+1)return s;
  }
  return h;
}
function run(){
  frame=0;if(!job||!job.live)return;
  const h=job.b.host;let again=false;
  if(h){
    const s=scroller(h),r=s.getBoundingClientRect(),v=job.y<r.top+36?-12:job.y>Math.min(r.bottom,innerHeight)-36?12:0,old=s.scrollTop;
    if(v){s.scrollTop+=v;again=s.scrollTop!==old}
  }
  update();
  if(again&&job)frame=requestAnimationFrame(run);
}
function finish(ok){
  const j=job;job=null;cancelAnimationFrame(frame);frame=0;grab('');
  $$('.divide.on').forEach(d=>d.classList.remove('on'));
  if(!j||!j.live){mark();return}
  const{b,a,from,items}=j;a.c.classList.remove('held');
  if(!b.host||!a.c.isConnected){b.apply();mark();return}
  if(!ok){Object.assign(a,{x:from.x,y:from.y,w:from.w,set:from.set});b.size(a);for(const i of items)if(i!==a)i.y=i.by;settle(items,null)}
  b.paint(items,0);b.keep(items);if(b.after)b.after();mark();
  if(ok&&!told){told=true;status('Layout changed until you close MicroTwin. To undo it, choose Options, Reset layout.')}
}

/* ===== Program list, side panel and lower panel ===== */
const program=()=>$('#ws-lab .bench>fieldset');
function setProgram(){
  const b=$('#ws-lab .bench'),p=program();if(!b||!p)return;
  const on=desk()&&(progW||progRight),w=(progW||250)+'px';
  p.style.order=on&&progRight?'2':'';
  b.style.gridTemplateColumns=on?(progRight?`minmax(0,1fr) ${w}`:`${w} minmax(0,1fr)`):'';
}
function programPart(e){
  const p=program();if(!p||!p.contains(e.target))return '';
  const l=e.target.closest('legend');if(l&&l.parentElement===p)return 'move';
  const r=p.getBoundingClientRect(),d=progRight?e.clientX-r.left:r.right-e.clientX;
  return d>=0&&d<7&&!e.target.closest(CONTROL)?'e':'';
}
$('#right').insertAdjacentHTML('beforebegin','<div class="divide" id="dvR" title="Drag to change the width"></div>');
$('#bottom').insertAdjacentHTML('beforebegin','<div class="divide" id="dvB" title="Drag to change the height"></div>');

addEventListener('pointerdown',e=>{
  if(e.button!==0||job||!desk()||!(e.target instanceof Element)||$('#dlg').open)return;
  const x=e.clientX,y=e.clientY,go=(mode,move)=>{e.preventDefault();job={move};grab(mode)};
  if(e.target.id==='dvR'){
    const w=$('#right').offsetWidth;e.target.classList.add('on');
    go('e',m=>{$('#right').style.width=clamp(240,Math.min(760,innerWidth*0.6),w+x-m.clientX)+'px'});return;
  }
  if(e.target.id==='dvB'){
    const b=$('#bottom'),h=b.offsetHeight,most=Math.max(120,$('#ws-code').clientHeight-150);e.target.classList.add('on');
    go('s',m=>{b.style.flex='none';b.style.minHeight='0';b.style.height=clamp(90,most,h+y-m.clientY)+'px'});return;
  }
  const part=programPart(e);
  if(part==='move'){
    go('move',m=>{
      const r=$('#ws-lab .bench').getBoundingClientRect(),right=m.clientX>r.left+r.width/2;
      if(right!==progRight){progRight=right;setProgram()}
    });return;
  }
  if(part){
    const w=program().offsetWidth,most=$('#ws-lab .bench').clientWidth*0.5;
    go('e',m=>{progW=clamp(160,most,w+(progRight?x-m.clientX:m.clientX-x));setProgram()});return;
  }
  const u=under(e);if(!u||!u.mode)return;
  e.preventDefault();
  job={b:u.b,c:u.c,mode:u.mode,x0:x,y0:y,x,y,live:false};
  try{u.c.setPointerCapture(e.pointerId)}catch(err){}
});
let lit=null;
addEventListener('pointermove',e=>{
  if(!job){
    const u=desk()?under(e):null,p=desk()&&!u?programPart(e):'';
    if(lit&&(!u||lit!==u.c)){lit.style.cursor='';lit=null}
    if(u){lit=u.c;lit.style.cursor={e:'ew-resize',s:'ns-resize',se:'nwse-resize'}[u.mode]||''}
    const f=program();if(f)f.style.cursor=p==='e'?'ew-resize':'';
    return;
  }
  if(job.move){job.move(e);return}
  job.x=e.clientX;job.y=e.clientY;
  if(!job.live&&(Math.hypot(job.x-job.x0,job.y-job.y0)<4||!wake()))return;
  if(!frame)frame=requestAnimationFrame(run);
});
addEventListener('pointerup',()=>{if(!job)return;if(job.live){cancelAnimationFrame(frame);frame=0;update()}finish(true)});
addEventListener('pointercancel',()=>{if(job)finish(false)});
addEventListener('blur',()=>{if(job)finish(false)});

/* Arrow keys move a card, Shift and arrow keys resize it */
addEventListener('keydown',e=>{
  if(job&&e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(false);return}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!d||job||!desk()||!(e.target instanceof Element))return;
  const u=under(e);if(!u||u.mode!=='move'||!e.target.matches(u.b.title))return;
  e.preventDefault();e.stopPropagation();
  const b=u.b;if(!b.map&&!b.freeze())return;
  const items=b.apply(),a=items&&items.find(i=>i.c===u.c);if(!a)return;
  const W=b.host.clientWidth;
  if(e.shiftKey){
    if(d[0])a.w=Math.max(b.least(a.c),Math.min(W-a.x,a.w+d[0]*16));
    if(d[1])a.set=Math.max(64,(a.set||a.h)+d[1]*16);
    b.size(a);
  }else{a.x=clamp(0,Math.max(0,W-a.w),a.x+d[0]*16);a.y=Math.max(b.top,a.y+d[1]*16)}
  settle(items,a);b.paint(items,0);b.keep(items);if(b.after)b.after();mark();
  a.c.scrollIntoView({block:'nearest'});
},true);

/* ===== Reset ===== */
const changed=()=>boards.some(b=>b.map)||progW>0||progRight||!!$('#right').style.width||!!$('#bottom').style.height;
function mark(){const b=$('#arrback');if(b)b.hidden=!changed()}
function resetAll(){
  boards.forEach(b=>b.reset());progW=0;progRight=false;setProgram();
  $('#right').style.width='';for(const k of['flex','minHeight','height'])$('#bottom').style[k]='';
  mark();
}
ACT.layreset=()=>{resetAll();status('The layout is back to normal.')};
const optionsA=MENU.Options;
MENU.Options=()=>[...optionsA(),['Reset layout','',ACT.layreset]];

/* ===== Keep the layout when a panel is redrawn ===== */
const watch=new ResizeObserver(()=>{if(job)return;cancelAnimationFrame(tick);tick=requestAnimationFrame(()=>{if(!job)boards.forEach(b=>b.apply())})});
function dress(){
  if(!desk())return;
  const r=$('#ws-lab .benchr>.row');
  if(r&&!$('#arrback'))r.insertAdjacentHTML('beforeend','<button type="button" id="arrback" data-act="layreset" hidden>Reset layout</button>');
  const tip='Drag to move. Drag an edge to resize. With the keyboard, use the arrow keys, and Shift to resize.';
  for(const b of boards)for(const c of $$(b.list)){
    const t=[...c.children].find(x=>x.matches(b.title));
    if(t&&!t.title){t.tabIndex=0;t.title=tip}
  }
  setProgram();boards.forEach(b=>b.apply());mark();
  watch.disconnect();
  for(const b of boards){const h=$(b.box);if(h)watch.observe(h);$$(b.list).forEach(c=>watch.observe(c))}
}
const buildLabA=buildLab;
buildLab=function(...a){
  const o=$('#ws-lab .benchr'),y=o?o.scrollTop:0,z=$('#ws-lab').scrollTop;
  if(job){job=null;grab('')}
  buildLabA(...a);
  if(lab.map){
    const now=app.devs,m=lab.map,had=lastDevs.some(d=>m.has(d));
    if(now.length===lastDevs.length)now.forEach((d,i)=>{const q=lastDevs[i];if(!m.has(d)&&m.has(q)&&q.t===d.t)m.set(d,m.get(q))});
    if(now.length&&had&&!now.some(d=>m.has(d)))lab.reset(); /* a different setup was chosen */
  }
  lastDevs=[...app.devs];
  if(!desk())return;
  dress();
  const n=$('#ws-lab .benchr');if(n)n.scrollTop=y;$('#ws-lab').scrollTop=z;
};
const buildRightA=buildRight;
buildRight=function(...a){buildRightA(...a);dress()};
let later=0;
addEventListener('resize',()=>{clearTimeout(later);later=setTimeout(()=>{if(desk())dress();else if(changed())resetAll()},200)});
lastDevs=[...app.devs];dress();

/* ===== Self-tests ===== */
const selfTestA2=selfTest;
selfTest=function(){
  const out=selfTestA2(),ok=(name,f)=>{let r=false;try{r=!!f()}catch(e){r=false}out.push([name,r])};
  ok('Layout: moved cards never overlap',()=>{
    let s=7;const n=k=>{s=(s*1103515245+12345)%2147483648;return s%k};
    for(let t=0;t<200;t++){
      const list=Array.from({length:9},()=>({x:n(500),y:n(400),w:80+n(200),h:40+n(150)})),a=list[n(9)],x=a.x,y=a.y;
      settle(list,a);
      if(a.x!==x||a.y!==y||list.some((p,i)=>list.some((q,j)=>i<j&&near(p,q))))return false;
    }
    return true;
  });
  if(desk()&&!lab.map)ok('Layout: Lab cards stay in place when picked up, then reset',()=>{
    const w=app.ws;if(w!=='lab')ACT.ws('lab');
    const at=()=>lab.cards.map(c=>c.getBoundingClientRect()),same=(p,q)=>p.length===q.length&&p.every((r,i)=>Math.abs(r.left-q[i].left)<20&&Math.abs(r.top-q[i].top)<12);
    const a=at();lab.freeze();const b=at();lab.reset();const c=at();
    if(w!=='lab')ACT.ws(w);
    return a.length>0&&same(a,b)&&same(a,c);
  });
  return out;
};
}
/* END OF ARRANGE.JS */
