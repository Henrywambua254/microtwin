/* MicroTwin: splash.js
   The opening: one chip becomes a Z80 and an 8085.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const KEY='microtwin-start',SEEN='microtwin-opened',READY=2.7,LAST=4,REST=16;
const LX=104,LY=23,SEP=62,PROGRAM=[0x3E,0x08,0x06,0x05,0x80,0x76];
const pinX=i=>-90+i*9.47;
const clamp=x=>Math.max(0,Math.min(1,x)),soft=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out=x=>1-Math.pow(1-x,3);
const span=(t,a,b,f)=>(f||soft)(clamp((t-a)/(b-a)));
/* Everything that moves, worked out from the time in seconds */
const moment=t=>({apart:SEP*(1-span(t,1.35,2.05)),names:span(t,1.05,1.35)*(1-span(t,1.5,1.8)),
  wires:1-span(t,1.1,1.4),lids:1-span(t,.95,1.4),power:1-clamp((t-.9)/.35),
  labels:1-span(t,.95,1.3),one:span(t,2.05,2.4),
  title:span(t,1.9,2.4,out),fact:span(t,2.2,2.7,out),
  start:span(t,READY,3,out),push:1.1-.1*span(t,0,1.9,out),shine:clamp((t-2.1)/.9)});
/* A first visit plays from the beginning. Later visits join when the chip is about to split. */
const pace=again=>again?{from:.8,speed:1.9}:{from:0,speed:1};
const wait=again=>(READY-pace(again).from)/pace(again).speed;

/* The circuit blocks on the silicon: an artist's version, the same every time */
const DIE=(()=>{
  let s=7;
  const next=()=>(s=s*16807%2147483647)/2147483647,o=[];
  const cut=(x,y,w,h,d)=>{
    if(!d||w<5||h<4){o.push([x+.4,y+.4,w-.8,h-.8,Math.floor(next()*6)]);return}
    if(w>h*1.3){const k=w*(.35+next()*.3);cut(x,y,k,h,d-1);cut(x+k,y,w-k,h,d-1)}
    else{const k=h*(.35+next()*.3);cut(x,y,w,k,d-1);cut(x,y+k,w,h-k,d-1)}
  };
  cut(-24,-13,48,26,5);
  return o;
})();
const TINT=['#5468b8','#8b63b8','#4f93b5','#b98a58','#4d9c86','#a4a458'];
const TRACKS=[[-260,-118,-120,-118],[-260,-130,-132,-130],[-260,-142,-60,-142],[130,-150,130,-20],[142,-150,142,10],[154,-150,154,120],
  [166,-150,166,150],[-140,-40,-140,160],[-152,-60,-152,160],[-164,-60,-164,160],[-128,130,90,130],[-128,142,120,142],[-128,154,230,154]];

const css=document.createElement('style');
css.textContent=`
#intro .sp{position:absolute;inset:0;overflow:hidden;background:#0d3524;color:#fff;font-family:"Segoe UI",system-ui,sans-serif;text-align:center}
#intro .sp canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#intro .sp-hd,#intro .sp-ft{position:absolute;left:0;right:0;padding:0 16px;opacity:0;box-sizing:border-box}
#intro .sp-hd{top:0;padding-top:max(3.4vh,env(safe-area-inset-top))}
#intro .sp-ft{bottom:0;padding-bottom:calc(16px + env(safe-area-inset-bottom));opacity:1}
#intro .sp h1{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#intro .sp .sp-hd{position:static;padding:0 0 18px}
#intro .sp .sp-ft{padding-bottom:calc(max(16px,3.5vh) + env(safe-area-inset-bottom))}
#intro .sp .sp-say{margin:0 0 4px;color:#fff;font-size:clamp(17px,4.6vw,26px);font-weight:600;line-height:1.3}
#intro .sp .sp-say i{display:inline-block;font-style:normal}
#intro .sp p{margin:6px 0 0;font-size:16px;color:#d4e9dd}
#intro .sp a{color:#bfe0cc;font-size:14px}
#intro .sp-go{min-width:150px;min-height:48px;padding:0 24px;border:0;border-radius:6px;background:#fff;color:#14492f;font:600 18px "Segoe UI",system-ui,sans-serif;opacity:0;visibility:hidden}
#intro .sp-go.on{visibility:visible}
#intro .sp-go:hover{background:#e6f4ea}
#intro .sp-go:focus-visible,#intro .sp a:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}
#intro .sp .sp-fact{max-width:560px;min-height:64px;margin:14px auto 0;font-size:15px;line-height:1.45;color:#e3f1e9;opacity:0}
#intro .sp-fact b{color:#ffd98a;font-weight:600}
@media (max-height:480px){#intro .sp h1{font-size:30px}#intro .sp p{font-size:13px;margin-top:2px}#intro .sp-fact{min-height:0}#intro .sp-go{min-height:44px}}
`;
document.head.appendChild(css);
const HTML=`<div class="sp"><canvas aria-hidden="true"></canvas>
  <div class="sp-ft"><div class="sp-hd"><h1>MicroTwin</h1>
    <p class="sp-say"><i>See every step.</i> <i>Understand every byte.</i></p>
    <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">by Henry Wambua</a></div>
  <button type="button" class="sp-go">Start</button>
  <p class="sp-fact"><b>Did you know?</b><br><span></span></p></div></div>`;

/* ---------- Drawing ---------- */
const painter=cv=>{
  const g=cv.getContext('2d');
  if(!g)return null;
  let W=0,H=0,S=1,CX=0,CY=0,R=1,topH=0,footH=0,lite=false;
  const P=(x,y,z)=>[CX+(x-y)*.866*S,CY+(x+y)*.5*S-(z||0)*S];
  const path=Q=>{g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))};
  const poly=(Q,f,s,w)=>{path(Q);g.closePath();if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w||1;g.stroke()}};
  const line=(Q,c,w)=>{path(Q);g.strokeStyle=c;g.lineWidth=w*S/1.24;g.lineCap=g.lineJoin='round';g.stroke()};
  const dot=(q,r,c)=>{g.beginPath();g.arc(q[0],q[1],r*S/1.24,0,7);g.fillStyle=c;g.fill()};
  const fade=(a,b,...c)=>{const q=g.createLinearGradient(a[0],a[1],b[0],b[1]);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
  const glow=(q,r0,r,c)=>{const f=g.createRadialGradient(q[0],q[1],r0,q[0],q[1],r);f.addColorStop(0,`rgba(255,226,140,${c})`);f.addColorStop(1,'rgba(255,226,140,0)');g.fillStyle=f;g.fillRect(q[0]-r,q[1]-r,r*2,r*2)};
  const flat=(x,y,z,f)=>{const q=P(x,y,z);g.save();g.transform(.866*S,.5*S,-.866*S,.5*S,q[0],q[1]);f();g.restore()};
  const label=(s,x,y,n,c,mono)=>{g.fillStyle=c;g.textAlign='center';g.font=`${mono?'':'600 '}${n}px ${mono?'Consolas,"Courier New",monospace':'"Segoe UI",system-ui,sans-serif'}`;g.fillText(s,x,y)};

  const ground=()=>{
    g.fillStyle=fade([0,0],[W,H],'#247a52','#17573a','#0c3022');
    g.fillRect(-W*2,-H*2,W*5,H*5);
    for(const q of TRACKS){
      const e=P(q[2],q[3]);
      line([P(q[0],q[1]),e],'rgba(94,178,134,.42)',1.8);
      dot(e,2.6,'#c9b06a');dot(e,1,'#123d29');
    }
    for(const q of[[178,60],[178,88],[-190,20]]){
      const a=P(q[0],q[1]);
      dot([a[0]+3,a[1]+4],10,'rgba(0,0,0,.28)');dot(a,10,'#cf8238');dot([a[0]-3*S/1.24,a[1]-3*S/1.24],3.4,'#f0bd86');
    }
  };
  const wires=(m,q)=>{
    for(let i=0;i<20;i++){
      const x=pinX(i),a=P(x,-m),b=P(x,m);
      line([a,b],'rgba(6,28,18,.75)',4.2);line([a,b],'#b1813f',2);
      if(q>0){line([a,P(x,-m+m*q)],'rgba(255,216,120,.6)',1.6);line([b,P(x,m-m*q)],'rgba(255,216,120,.6)',1.6)}
      dot(a,2.8,'#d3bb75');dot(b,2.8,'#d3bb75');
    }
  };
  const legs=(y,s,c,w,dx,dz)=>{for(let i=0;i<20;i++){const x=pinX(i)+(dx||0),z=11+(dz||0);line([P(x,y,z),P(x,y+s*5,z),P(x,y+s*6,0)],c,w)}};
  const chip=(cy,name,m,t)=>{
    const x0=-LX,x1=LX,y0=cy-LY,y1=cy+LY,h=19,lid=m.lids;
    const top=z=>[P(x0,y0,z),P(x1,y0,z),P(x1,y1,z),P(x0,y1,z)],frame=(a,d)=>[P(-a,cy-d,h),P(a,cy-d,h),P(a,cy+d,h),P(-a,cy+d,h)];
    g.save();
    if(!lite){g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=16*S*R;g.shadowOffsetX=5*S*R;g.shadowOffsetY=9*S*R}
    poly([P(x0+3,y0+3),P(x1-3,y0+3),P(x1-3,y1+(lite?5:0)),P(x0+3,y1+(lite?5:0))],lite?'rgba(4,16,10,.55)':'rgba(4,16,10,.9)');
    g.restore();
    legs(y0,-1,'#858b92',3.6);
    poly([P(x0,y1,5),P(x1,y1,5),P(x1,y1,h),P(x0,y1,h)],fade(P(0,y1,h),P(0,y1,5),'#30343a','#1a1c1f','#0a0b0c'));
    poly([P(x1,y0,5),P(x1,y1,5),P(x1,y1,h),P(x1,y0,h)],fade(P(x1,cy,h),P(x1,cy,5),'#24282d','#08090a'));
    if(lid>0){
      const T=top(h);
      poly(T,fade(T[0],T[2],'#33383e','#191b1e'),'#0a0b0d',1);
      for(let i=0;i<20;i++){const x=pinX(i);line([P(x,cy-LY+2,h),P(x*.42,cy-18,h)],'#8d7a48',1.1);line([P(x,cy+LY-2,h),P(x*.42,cy+18,h)],'#8d7a48',1.1)}
      poly(frame(40,18),fade(P(-40,cy,h),P(40,cy,h),'#c9a852','#8a6d2c'),'#e8d08a',1);
      poly(frame(26,14.6),'#2b2350','#d9c58f',.8);
      const beat=Math.floor(t*7)*13+(cy>0?5:0);
      DIE.forEach((q,i)=>{
        const x=q[0],y=cy+q[1],hot=m.power>=1&&(i*37+beat)%11===0;
        g.globalAlpha=.35+.65*m.power;
        poly([P(x,y,h),P(x+q[2],y,h),P(x+q[2],y+q[3],h),P(x,y+q[3],h)],hot?'#ffe79a':TINT[q[4]]);
      });
      g.globalAlpha=1;
      if(m.power>0&&m.power<1){const k=-26+52*m.power;poly([P(k-5,cy-14.6,h),P(k+5,cy-14.6,h),P(k+5,cy+14.6,h),P(k-5,cy+14.6,h)],'rgba(255,240,180,.7)')}
      g.strokeStyle='#ffe39a';g.lineWidth=.9*S/1.24;
      for(let i=0;i<20;i++)for(const s of[-1,1]){
        const x=pinX(i),a=P(x*.4,cy+s*18,h),c=P(x*.25,cy+s*12.6,h),k=P(x*.32,cy+s*15.4,h+7);
        g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(k[0],k[1],c[0],c[1]);g.stroke();
      }
      if(m.power>0)glow(P(0,cy,h),4,74*S,.2*m.power);
    }
    const seen=1-clamp(lid*1.25),z=h+lid*24;
    if(seen>.02){
      const T=top(z);
      g.globalAlpha=seen;
      poly(T,fade(T[0],T[2],'#555b63','#363a40','#25282c'),'#6a7078',.8);
      if(m.shine>0&&m.shine<1){
        const k=x0-40+(x1-x0+80)*m.shine;
        g.save();path(T);g.closePath();g.clip();
        poly([P(k-14,y0,z),P(k+10,y0,z),P(k-2,y1,z),P(k-26,y1,z)],'rgba(255,255,255,.17)');
        g.restore();
      }
      flat(0,cy,z,()=>{
        g.fillStyle='#131518';
        g.beginPath();g.arc(-LX,0,6,-Math.PI/2,Math.PI/2);g.fill();
        g.beginPath();g.arc(-LX+13,14,2.4,0,7);g.fill();
        if(m.one>0){g.globalAlpha=seen*m.one;label('MicroTwin',3,6,28,'#f0f2f4');label('8-BIT CPU',3,17,7.6,'#b4bac1',true)}
        if(m.names>0){g.globalAlpha=seen*m.names;label(name,3,5,25,'#f0f2f4');label('8-BIT CPU',3,16,7.6,'#b4bac1',true)}
      });
      g.globalAlpha=1;
    }
    legs(y1,1,'#747a81',4.6);
    legs(y1,1,'#f3f4f6',2,-.7,.6);
  };
  /* Eight wires carry one byte, all bits together. Bright is 1 and dim is 0. */
  const byte=(t,still)=>{
    if(t<2)return;
    const step=.42,k=Math.floor((t-2)/step),f=still?.5:soft(clamp((t-2)%step/(step*.9))),d=PROGRAM[k%6],back=k%2,a=back?33:-33,y=a*(1-2*f);
    for(let i=0;i<8;i++){
      const x=pinX(6+i),q=P(x,y,1),L=Math.min(20,Math.abs(y-a));
      if(d>>(7-i)&1){line([P(x,y+(back?L:-L),1),q],'rgba(255,238,165,.85)',3);dot(q,8.5,'rgba(255,224,138,.28)');dot(q,4.2,'#fff')}
      else dot(q,2.4,'#cbbd91');
    }
    const q=P(pinX(16.4),y,5),w=17*S/1.24;
    g.fillStyle='rgba(8,26,17,.9)';g.fillRect(q[0]-w,q[1]-w*.7,w*2,w*1.4);
    label(h2(d),q[0],q[1]+5*S/1.24,14*S/1.24,'#ffe9ae',true);
  };
  return{
    lighter(){lite=true},
    size(w,h,a,b){
      W=w;H=h;topH=a;footH=b;
      const room=Math.max(90,H-a-b);
      S=Math.max(.4,Math.min(W/350,room/228,2.3));
      CX=W/2;CY=a+room/2+6*S;
    },
    draw(t,leave,still){
      R=lite?1:Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H)));
      const pw=Math.max(1,Math.round(W*R)),ph=Math.max(1,Math.round(H*R));
      if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
      g.setTransform(R,0,0,R,0,0);
      const m=moment(t),gap=Math.max(0,m.apart-29),e=gentle?0:soft(leave),z=gentle?1:m.push*(1+9*e),f=P(0,0,19);
      g.save();
      g.translate(CX,CY);g.scale(z,z);g.translate(-(CX+(f[0]-CX)*e),-(CY+(f[1]-CY)*e));
      ground();
      if(gap>1)wires(gap,m.wires);
      if(m.labels>0){
        g.globalAlpha=m.labels;
        flat(0,-SEP-LY-17,0,()=>label('Z80',0,6,20,'#eef7f1'));
        flat(0,SEP+LY+21,0,()=>label('8085',0,6,20,'#eef7f1'));
        g.globalAlpha=1;
      }
      if(m.apart<29)glow(P(0,0,12),5,150*S,m.apart>0?.5*(1-m.apart/29):.5*(1-span(t,2.05,2.6)));
      if(m.apart<1)chip(0,'MicroTwin',m,t);
      else{chip(-m.apart,'Z80',m,t);if(t<1.12)byte(t+2.1,still);chip(m.apart,'8085',m,t)}
      g.restore();
      const v=g.createRadialGradient(CX,CY,Math.min(W,H)*.3,CX,CY,Math.max(W,H)*.72);
      v.addColorStop(0,'rgba(4,18,11,0)');v.addColorStop(1,'rgba(4,18,11,.72)');
      g.fillStyle=v;g.fillRect(0,0,W,H);
      g.fillStyle=fade([0,0],[0,topH+40],'rgba(4,20,12,.75)','rgba(4,20,12,0)');g.fillRect(0,0,W,topH+40);
      g.fillStyle=fade([0,H],[0,H-footH-30],'rgba(4,20,12,.85)','rgba(4,20,12,0)');g.fillRect(0,H-footH-30,W,footH+30);
      return m;
    }
  };
};

/* ---------- The screen ---------- */
const shown=()=>{try{return localStorage.getItem(KEY)!=='off'}catch(e){return true}};
const visited=()=>{try{return localStorage.getItem(SEEN)==='1'}catch(e){return false}};
const older=intro;
/* A device with animations turned off still plays the opening, without the camera zoom */
const gentle=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* The opening is new, so it is switched on once for everyone. Options can still turn it off. */
try{
  if(!localStorage.getItem('microtwin-opening-new')){
    localStorage.removeItem('microtwin-opening');
    localStorage.removeItem(KEY);
    localStorage.setItem('microtwin-opening-new','1');
  }
}catch(e){}
let started=false,open=false;
intro=function(done){
  const E=$('#intro'),auto=!started,finish=typeof done==='function'?done:()=>{};
  started=true;
  if(open)return;
  if(auto&&!shown()){E.style.display='none';E.innerHTML='';finish();return}
  E.innerHTML=HTML;
  const cv=E.querySelector('canvas'),art=painter(cv);
  if(!art){older(done);return}
  open=true;
  E.style.display='flex';E.style.opacity='';E.style.cursor='';
  const hd=E.querySelector('.sp-hd'),ft=E.querySelector('.sp-ft'),go=E.querySelector('.sp-go'),fact=E.querySelector('.sp-fact'),by=E.querySelector('.sp a');
  fact.querySelector('span').textContent=nextFact();
  const still=typeof openingOn==='function'&&!openingOn();
  const plan=pace(auto&&visited());
  let t=still?LAST:plan.from,leave=0,last=0,raf=0,over=false,closed=false,slow=0,frames=0;
  const size=()=>art.size(E.clientWidth||innerWidth,E.clientHeight||innerHeight,hd.offsetHeight,ft.offsetHeight);
  const paint=()=>{
    const m=art.draw(t,leave,still),k=1-clamp(leave*3);
    hd.style.opacity=m.title*k;
    fact.style.opacity=m.fact*k;
    go.style.opacity=m.start*k;
    if(t>=READY&&!go.classList.contains('on')){go.classList.add('on');if(!over)go.focus({preventScroll:true})}
  };
  const close=()=>{
    if(closed)return;
    closed=true;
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
  const resize=()=>{size();if(!raf)paint()};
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
  r.push(['Opening: it starts as one chip and ends as two',a.apart===0&&a.names===0&&a.start===0&&b.apart===SEP&&b.names===1&&b.lids===1&&b.start===1
    &&wait(false)<3.1&&wait(true)<1.3&&DIE.every(q=>q[0]>=-24&&q[1]>=-13&&q[0]+q[2]<=24&&q[1]+q[3]<=13)]);
  r.push(['Opening: title, author, Start and a fact are there',box.querySelector('h1').textContent==='MicroTwin'
    &&box.querySelector('a').href==='https://github.com/Henrywambua254'&&box.querySelector('.sp-go').textContent==='Start'&&!!box.querySelector('.sp-fact span')]);
  return r;
};
}
/* END OF SPLASH.JS */
