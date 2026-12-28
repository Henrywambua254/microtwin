/* MicroTwin: splash.js
   The opening: a Z80 and an 8085 become one chip named MicroTwin.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const KEY='microtwin-start',SEEN='microtwin-opened',READY=2.7,LAST=4,REST=4.5;
const LX=104,LY=23,TOP=19,SEP=62,PROGRAM=[0x3E,0x08,0x06,0x05,0x80,0x76];
const pinX=i=>-90+i*9.47;
const clamp=x=>Math.max(0,Math.min(1,x)),soft=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3);
const span=(t,a,b,f)=>(f||soft)(clamp((t-a)/(b-a)));

/* A device with animations turned off still plays the opening, without the camera zoom */
const gentle=matchMedia('(prefers-reduced-motion:reduce)').matches;
const older=intro;
let started=false,open=false;

try{
  if(!localStorage.getItem('microtwin-opening-new')){
    localStorage.removeItem('microtwin-opening');
    localStorage.removeItem(KEY);
    localStorage.setItem('microtwin-opening-new','1');
  }
}catch(e){}

const shown=()=>{try{return localStorage.getItem(KEY)!=='off'}catch(e){return true}};
const visited=()=>{try{return localStorage.getItem(SEEN)==='1'}catch(e){return false}};

/* ---------- Timing, in seconds ---------- */
const moment=t=>({
  apart:SEP*(1-span(t,1.35,2.05)),
  names:span(t,1.05,1.35)*(1-span(t,1.5,1.8)),
  one:span(t,2.05,2.4),
  wires:1-span(t,1.1,1.4),
  lids:1-span(t,.95,1.4),
  power:1-clamp((t-.9)/.35),
  labels:1-span(t,.95,1.3),
  title:span(t,1.9,2.4,out),
  fact:span(t,2.2,2.7,out),
  start:span(t,READY,3,out),
  push:1.1-.1*span(t,0,1.9,out),
  shine:clamp((t-2.1)/.9)
});
/* The first visit plays in full. Later visits are shorter. */
const pace=again=>again?{from:.8,speed:1.9}:{from:0,speed:1};
const wait=again=>(READY-pace(again).from)/pace(again).speed;

/* ---------- The silicon, an artist's drawing ---------- */
const TINT=['#5468b8','#8b63b8','#4f93b5','#b98a58','#4d9c86','#a4a458'],DIE=[];
{
  let s=7;
  const next=()=>(s=s*16807%2147483647)/2147483647;
  const cut=(x,y,w,h,n)=>{
    if(!n){DIE.push([x,y,w,h,TINT[Math.floor(next()*TINT.length)]]);return}
    const k=.35+next()*.3;
    if(w>h){cut(x,y,w*k,h,n-1);cut(x+w*k,y,w*(1-k),h,n-1)}
    else{cut(x,y,w,h*k,n-1);cut(x,y+h*k,w,h*(1-k),n-1)}
  };
  cut(-24,-13,48,26,5);
}

/* ---------- The board: lines from x0,y0 to x1,y1 ---------- */
const TRACKS=[
  [-210,-120,-120,-120],[-120,-120,-120,-150],[-230,10,-150,10],[-190,60,-190,130],
  [140,-90,220,-90],[150,-30,230,-30],[150,30,190,30],[190,30,190,110],
  [-60,130,40,130],[40,130,40,180],[-40,-140,60,-140],[60,-140,60,-190],
  [-160,-60,-240,-60],[110,130,180,130],
  [240,-130,240,-210],[240,-210,340,-210],[280,-160,360,-160],[170,-170,170,-260],
  [-150,170,-150,270],[-150,270,-60,270],[-220,180,-220,260],[-260,130,-340,130],
  [-220,-180,-220,-260],[-130,-200,-130,-290],[120,190,120,270],[210,160,210,240]
];
const PADS=[[178,60],[178,88],[-190,20]];

const HTML=`<div class="sp"><canvas aria-hidden="true"></canvas>
  <div class="sp-ft"><div class="sp-hd"><h1>MicroTwin</h1>
    <p class="sp-say"><i>See every step.</i> <i>Understand every byte.</i></p>
    <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">by Henry Wambua</a></div>
  <button type="button" class="sp-go">Start</button>
  <p class="sp-fact"><b>Did you know?</b><br><span></span></p></div></div>`;

const css=document.createElement('style');
css.textContent=`
#intro .sp{position:absolute;inset:0;overflow:hidden;background:#0d3524;color:#fff;
  font-family:"Segoe UI",system-ui,sans-serif;text-align:center}
#intro .sp canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#intro .sp-ft{position:absolute;left:0;right:0;bottom:0;box-sizing:border-box;
  padding:0 16px calc(max(16px,3.5vh) + env(safe-area-inset-bottom))}
#intro .sp-hd{opacity:0;padding-bottom:18px}
#intro .sp h1{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;
  clip-path:inset(50%);white-space:nowrap}
#intro .sp .sp-say{margin:0 0 4px;color:#fff;font-size:clamp(17px,4.6vw,26px);font-weight:600;line-height:1.3}
#intro .sp-say i{display:inline-block;font-style:normal}
#intro .sp a{color:#bfe0cc;font-size:14px}
#intro .sp-go{min-width:168px;min-height:48px;padding:0 24px;border:0;border-radius:6px;
  background:#fff;color:#14492f;font:600 18px "Segoe UI",system-ui,sans-serif;
  cursor:pointer;opacity:0;visibility:hidden}
#intro .sp-go.on{visibility:visible}
#intro .sp-go:hover{background:#e6f4ea}
#intro .sp-go:focus-visible,#intro .sp a:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}
#intro .sp .sp-fact{max-width:560px;min-height:64px;margin:16px auto 0;font-size:15px;
  line-height:1.45;color:#e3f1e9;opacity:0}
#intro .sp-fact b{color:#ffd98a;font-size:13px;font-weight:600}
@media (max-height:480px){
  #intro .sp .sp-say{font-size:17px;margin-bottom:2px}
  #intro .sp-hd{padding-bottom:10px}
  #intro .sp-go{min-height:44px}
  #intro .sp .sp-fact{min-height:0;margin-top:8px;font-size:14px}
}`;
document.head.appendChild(css);

/* ---------- Drawing ---------- */
const painter=cv=>{
  const g=cv.getContext('2d');
  if(!g)return null;
  let W=0,H=0,S=1,CX=0,CY=0,R=1,footH=0,lite=false;

  /* Board position x,y and height z become a point on the screen */
  const P=(x,y,z)=>[CX+(x-y)*.866*S,CY+(x+y)*.5*S-(z||0)*S];
  const trace=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))};
  const poly=(p,f)=>{trace(p);g.closePath();g.fillStyle=f;g.fill()};
  const line=(p,c,w)=>{
    trace(p);g.strokeStyle=c;g.lineWidth=w*S;g.lineCap='round';g.lineJoin='round';g.stroke();
  };
  const dot=(p,r,c)=>{g.beginPath();g.arc(p[0],p[1],r*S,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const fade=(a,b,...c)=>{
    const f=g.createLinearGradient(a[0],a[1],b[0],b[1]);
    c.forEach((k,i)=>f.addColorStop(i/(c.length-1),k));
    return f;
  };
  const glow=(p,r,a)=>{
    if(a<.004)return;
    const f=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r*S);
    f.addColorStop(0,`rgba(255,226,140,${a.toFixed(3)})`);f.addColorStop(1,'rgba(255,226,140,0)');
    g.fillStyle=f;g.fillRect(p[0]-r*S,p[1]-r*S,2*r*S,2*r*S);
  };
  /* Draw on a level surface at y and height z */
  const flat=(y,z,draw)=>{
    const o=P(0,y,z);
    g.save();g.transform(.866*S,.5*S,-.866*S,.5*S,o[0],o[1]);draw();g.restore();
  };
  const label=(s,x,y,n,c,mono)=>{
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
    g.font=mono?`${n}px Consolas,"Courier New",monospace`:`600 ${n}px "Segoe UI",system-ui,sans-serif`;
    g.fillText(s,x,y);
  };

  const ground=()=>{
    for(const q of TRACKS)line([P(q[0],q[1]),P(q[2],q[3])],'rgba(94,178,134,.42)',1.8);
    for(const q of TRACKS)for(const p of[P(q[0],q[1]),P(q[2],q[3])]){dot(p,2.6,'#c9b06a');dot(p,1,'#123d29')}
    for(const q of PADS){
      const p=P(q[0],q[1]);
      dot([p[0]+3*S,p[1]+4*S],10,'rgba(4,20,12,.45)');dot(p,10,'#cf8238');
      dot([p[0]-3*S,p[1]-3*S],3,'#f0bd86');
    }
  };

  const legs=(cy,side)=>{
    const a=cy+side*LY,b=cy+side*(LY+6);
    for(let i=0;i<20;i++){
      const x=pinX(i);
      line([P(x,a,10),P(x,b,9),P(x,b+side,0)],'#747a81',3.4);
      if(!lite)line([P(x-.6,a,10.6),P(x-.6,b,9.6)],'#f3f4f6',1.1);
    }
  };

  const chip=(cy,name,seenName,m,t)=>{
    const y0=cy-LY,y1=cy+LY,lid=m.lids;
    const top=z=>[P(-LX,y0,z),P(LX,y0,z),P(LX,y1,z),P(-LX,y1,z)];
    const shade=(n,a)=>poly([P(-LX-n,y0-n),P(LX+7+n,y0-n),P(LX+7+n,y1+9+n),P(-LX-n,y1+9+n)],`rgba(2,14,9,${a})`);
    shade(0,.3);if(!lite)shade(4,.16);
    legs(cy,-1);
    poly([P(-LX,y1,2),P(LX,y1,2),P(LX,y1,TOP),P(-LX,y1,TOP)],
      fade(P(0,y1,TOP),P(0,y1,2),'#30343a','#1a1c1f','#0a0b0c'));
    poly([P(LX,y0,2),P(LX,y1,2),P(LX,y1,TOP),P(LX,y0,TOP)],fade(P(LX,cy,TOP),P(LX,cy,2),'#24282d','#08090a'));
    legs(cy,1);

    if(lid>0){
      poly(top(TOP),'#191b1e');
      flat(cy,TOP,()=>{
        g.fillStyle='#c9a852';g.fillRect(-36,-18.5,72,37);
        g.fillStyle='#8a6d2c';g.fillRect(-33.5,-16.5,67,33);
        g.fillStyle='#2b2350';g.fillRect(-31,-15,62,30);
        g.strokeStyle='#ffe39a';g.lineWidth=.6;
        for(let i=0;i<20;i++)for(const s of[-1,1]){
          const x=pinX(i);
          g.beginPath();g.moveTo(x,s*21.5);g.quadraticCurveTo(x*.55,s*20,x*.25,s*13);g.stroke();
        }
        const beat=Math.floor(t*7)*13;
        g.globalAlpha=.35+.65*m.power;
        DIE.forEach((q,i)=>{
          g.fillStyle=m.power>=1&&(i*37+beat)%11===0?'#ffe79a':q[4];
          g.fillRect(q[0]+.4,q[1]+.4,Math.max(.4,q[2]-.8),Math.max(.4,q[3]-.8));
        });
      });
      glow(P(0,cy,TOP),74,.2*m.power);
    }

    if(lid<1){
      const z=TOP+lid*24,seen=1-lid;
      g.save();g.globalAlpha=seen;
      poly(top(z),fade(P(-LX,cy,z),P(LX,cy,z),'#6a7078','#363a40','#25282c'));
      if(name==='MicroTwin'&&m.shine>0&&m.shine<1){
        const x=-LX-30+m.shine*(2*LX+60);
        g.save();trace(top(z));g.closePath();g.clip();
        poly([P(x-14,y0,z),P(x+6,y0,z),P(x+14,y1,z),P(x-6,y1,z)],'rgba(255,255,255,.2)');
        g.restore();
      }
      flat(cy,z,()=>{
        g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1;g.strokeRect(-LX+1,-LY+1,2*LX-2,2*LY-2);
        g.fillStyle='#131518';
        g.beginPath();g.arc(-LX,0,6,-Math.PI/2,Math.PI/2);g.fill();
        g.beginPath();g.arc(-LX+13,14,2.4,0,Math.PI*2);g.fill();
        if(seenName>0){
          g.globalAlpha=seen*seenName;
          label(name,3,-3,28,'#f0f2f4');label('8-BIT CPU',3,16,8,'#b4bac1',true);
        }
      });
      g.restore();
    }
  };

  const wires=(gap,q)=>{
    for(let i=0;i<20;i++){
      const w=[P(pinX(i),-gap),P(pinX(i),gap)];
      line(w,'rgba(6,28,18,.75)',4.2);line(w,'#b1813f',2);
      if(q>.01)line(w,`rgba(255,216,120,${(.5*q).toFixed(3)})`,1.4);
    }
  };

  /* Eight wires carry one byte, all bits together. Bright is 1 and dim is 0. */
  const byte=(t,gap)=>{
    const step=.42,u=t+.1,k=Math.floor(u/step),f=soft(clamp((u-k*step)/(step*.9)));
    const v=PROGRAM[k%PROGRAM.length],a=k%2?gap:-gap,y=a*(1-2*f);
    for(let i=0;i<8;i++){
      const x=pinX(6+i),p=P(x,y,2);
      if(v>>(7-i)&1){
        line([P(x,-gap),P(x,gap)],'rgba(255,238,165,.85)',3);
        glow(p,9,.5);dot(p,4.2,'#fff');
      }else dot(p,2.4,'#cbbd91');
    }
  };

  return{
    lighter(){lite=true},
    /* The chips fill the space above the words, on every screen */
    size(w,h,foot){
      W=w;H=h;footH=foot;
      const above=H*.05,room=Math.max(90,H-above-foot);
      S=Math.max(.4,Math.min(W/350,room/228,2.3));
      CX=W/2;CY=above+room/2+6*S;
    },
    draw(t,leave){
      R=lite?1:Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H)));
      const pw=Math.max(1,Math.round(W*R)),ph=Math.max(1,Math.round(H*R));
      if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
      g.setTransform(R,0,0,R,0,0);g.globalAlpha=1;
      g.fillStyle=fade([0,0],[W,H],'#247a52','#17573a','#0c3022');g.fillRect(0,0,W,H);

      const m=moment(t),gap=Math.max(0,m.apart-29),e=gentle?0:soft(leave),
        z=gentle?1:m.push*(1+9*e),f=P(0,0,TOP);
      g.save();
      g.translate(f[0],f[1]);g.scale(z,z);g.translate(-f[0],-f[1]);
      ground();
      if(m.apart<1){
        glow(P(0,0,12),150,.5*(1-span(t,2.05,2.6)));
        chip(0,'MicroTwin',m.one,m,t);
      }else{
        chip(-m.apart,'Z80',m.names,m,t);
        if(gap>1){wires(gap,m.wires);if(t<1.12)byte(t,gap)}
        chip(m.apart,'8085',m.names,m,t);
        if(m.labels>0){
          g.globalAlpha=m.labels;
          flat(0,0,()=>{
            label('Z80',0,-SEP-LY-17,18,'#eef7f1');label('8085',0,SEP+LY+21,18,'#eef7f1');
          });
          g.globalAlpha=1;
        }
        if(m.apart<29)glow(P(0,0,12),150,.5*(1-m.apart/29));
      }
      g.restore();

      const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.72);
      v.addColorStop(0,'rgba(4,18,11,0)');v.addColorStop(1,'rgba(4,18,11,.72)');
      g.fillStyle=v;g.fillRect(0,0,W,H);
      const low=footH+30;
      g.fillStyle=fade([0,H],[0,H-low],'rgba(4,20,12,.85)','rgba(4,20,12,0)');g.fillRect(0,H-low,W,low);
      return m;
    }
  };
};

/* ---------- The opening ---------- */
intro=function(done){
  const E=$('#intro'),auto=!started,finish=typeof done==='function'?done:()=>{};
  started=true;
  if(open)return;
  if(auto&&!shown()){E.style.display='none';E.innerHTML='';finish();return}
  E.innerHTML=HTML;
  const cv=E.querySelector('canvas'),art=painter(cv);
  /* A browser that cannot draw gets the simple start screen */
  if(!art){E.innerHTML='';older(done);return}
  open=true;
  E.style.display='flex';E.style.opacity='';E.style.cursor='';
  const hd=E.querySelector('.sp-hd'),ft=E.querySelector('.sp-ft'),go=E.querySelector('.sp-go'),
    fact=E.querySelector('.sp-fact'),by=E.querySelector('.sp a');
  fact.querySelector('span').textContent=nextFact();

  const still=typeof openingOn==='function'&&!openingOn();
  const plan=pace(auto&&visited());
  let t=still?LAST:plan.from,leave=0,last=0,raf=0,over=false,closed=false,slow=0,frames=0;

  const size=()=>art.size(E.clientWidth||innerWidth,E.clientHeight||innerHeight,ft.offsetHeight);
  const paint=()=>{
    const m=art.draw(t,leave),k=1-clamp(leave*3);
    hd.style.opacity=m.title*k;
    fact.style.opacity=m.fact*k;
    go.style.opacity=m.start*k;
    if(t>=READY&&!go.classList.contains('on')){go.classList.add('on');if(!over)go.focus({preventScroll:true})}
  };
  const resize=()=>{size();if(!raf)paint()};

  const close=()=>{
    if(closed)return;
    closed=true;
    clearTimeout(spare);
    cancelAnimationFrame(raf);
    removeEventListener('resize',resize);
    E.style.display='none';E.innerHTML='';
    E.style.opacity='';E.style.pointerEvents='';E.style.cursor='';
    open=false;
    try{localStorage.setItem(SEEN,'1')}catch(e){}
    finish();
  };

  const frame=now=>{
    raf=0;
    if(closed)return;
    const ms=last?now-last:0;
    last=now;
    /* A slow phone gets a simpler drawing */
    if(ms&&frames<14){frames++;slow+=ms;if(frames===14&&slow/14>34)art.lighter()}
    const d=Math.min(100,ms)/1000;
    if(over){
      leave=Math.min(1,leave+d/.7);
      E.style.opacity=1-clamp((leave-.5)/.5);
      if(leave>=1){close();return}
    }else t+=d*plan.speed;
    paint();
    if(over||t<REST)raf=requestAnimationFrame(frame);
  };

  const end=enter=>{
    if(over)return;
    over=true;
    clearTimeout(spare);
    removeEventListener('keydown',key,true);
    E.onclick=null;
    E.style.pointerEvents='none';
    if(still){close();return}
    setTimeout(close,1400);
    if(enter){last=0;if(!raf)raf=requestAnimationFrame(frame);return}
    cancelAnimationFrame(raf);raf=0;
    if(!E.animate){close();return}
    E.animate([{opacity:1},{opacity:0}],{duration:250,fill:'none'}).onfinish=close;
  };

  const key=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key))return;
    e.stopPropagation();
    const ready=go.classList.contains('on');
    if(e.key==='Tab'){
      e.preventDefault();
      if(ready)(document.activeElement===go?by:go).focus({preventScroll:true});
      return;
    }
    if(e.repeat){e.preventDefault();return}
    if(e.key==='Enter'&&document.activeElement===by)return;
    if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();end(ready&&e.key!=='Escape')}
    else if(!ready&&e.key.length===1){e.preventDefault();end(false)}
  };
  E.onclick=e=>{
    if(e.target.closest('a'))return;
    if(e.target.closest('.sp-go'))end(true);
    else if(!go.classList.contains('on'))end(false);
  };
  addEventListener('keydown',key,true);
  addEventListener('resize',resize);

  /* If the page is in the background, frames stop. Start must still appear. */
  const spare=setTimeout(()=>{if(!over&&t<READY){t=LAST;paint()}},5000);
  size();paint();
  if(!still)raf=requestAnimationFrame(frame);
};

/* ---------- Self-test ---------- */
const selfTestS=selfTest;
selfTest=function(){
  const r=selfTestS(),a=moment(0),b=moment(LAST);
  const box=document.createElement('div');
  box.innerHTML=HTML;
  r.push(['Opening: it starts as two chips and ends as one',a.apart===SEP&&a.lids===1&&a.one===0&&a.start===0
    &&b.apart===0&&b.lids===0&&b.names===0&&b.one===1&&b.start===1
    &&wait(false)<3.1&&wait(true)<1.3
    &&DIE.every(q=>q[0]>=-24.01&&q[1]>=-13.01&&q[0]+q[2]<=24.01&&q[1]+q[3]<=13.01)]);
  r.push(['Opening: title, author, Start and a fact are there',box.querySelector('h1').textContent==='MicroTwin'
    &&box.querySelector('a').href==='https://github.com/Henrywambua254'
    &&box.querySelector('.sp-go').textContent==='Start'&&!!box.querySelector('.sp-fact span')]);
  return r;
};
}
/* END OF SPLASH.JS */
