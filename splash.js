/* MicroTwin: splash.js
   The opening: bits move between a Z80 and an 8085, then the two become one chip.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
/* READY: Start can be pressed. LAST: the picture is complete. REST: the last quiet pulse. */
const KEY='microtwin-start',SEEN='microtwin-opened',READY=2.9,LAST=4.2,HIT=2.35,REST=16;
const LX=104,LY=23,TOP=19,SEP=62,PROGRAM=[0x3E,0x08,0x80];
const pinX=i=>-90+i*9.47;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
const soft=x=>x*x*(3-2*x),silk=x=>x*x*x*(x*(6*x-15)+10),out=x=>1-Math.pow(1-x,3);
const span=(t,a,b,f)=>(f||soft)(clamp((t-a)/(b-a)));

/* A device with animations turned off still plays the opening, without camera moves or sparks */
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
  camera:gentle?1:silk(clamp(t/2.3)),
  apart:SEP*(1-span(t,1.6,2.2,silk)),
  names:span(t,1.4,1.65)*(1-span(t,1.8,2)),
  one:clamp((t-2.45)/.55),
  wires:1-span(t,1.26,1.5),
  lids:1-span(t,1.22,1.62),
  power:1-clamp((t-1.18)/.35),
  labels:1-span(t,1.3,1.6),
  say:span(t,2.55,3.05,out),
  by:span(t,2.68,3.15,out),
  start:span(t,READY,3.3,out),
  fact:span(t,2.95,3.45,out)
});
/* The first visit plays in full. Later visits join partway and run faster. */
const pace=again=>again?{from:1.2,speed:1.7}:{from:0,speed:1};
const wait=again=>(READY-pace(again).from)/pace(again).speed;

/* ---------- The silicon (an artist's drawing) and the sparks ---------- */
const TINT=['#5468b8','#8b63b8','#4f93b5','#b98a58','#4d9c86','#a4a458'],DIE=[],SPARKS=[];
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
  /* x, y, how far it flies in x and y, how high, how long it lives */
  for(let i=0;i<30;i++){
    const d=i%2?1:-1,x=(next()*2-1)*LX;
    SPARKS.push([x,d*LY,x*.35+(next()-.5)*50,d*(34+next()*62),16+next()*30,.7+next()*.8]);
  }
}

/* ---------- The copper tracks, starting at the chip's own pins ---------- */
const ROUTES=[],STUBS=[];
for(let i=0;i<20;i++){
  const x=pinX(i),o=(i%2)*9;
  if(i<7){
    const a=104+3.9*i,b=100+3.9*i;
    ROUTES.push([[x,31],[x,a],[x-56,a+56],[x-56,440]]);
    ROUTES.push([[x,-31],[x,-b],[x-50,-b-50],[x-50,-440]]);
  }else if(i<13){
    STUBS.push([[x,31],[x,52+o]]);
    STUBS.push([[x,-31],[x,-52-o]]);
  }else{
    /* These stop early, so no track runs behind the words */
    const b=100+3.9*(19-i);
    STUBS.push([[x,31],[x,Math.max(41+o*.7,Math.min(70,112-x)-o)]]);
    ROUTES.push([[x,-31],[x,-b],[x+50,-b-50],[x+50,-440]]);
  }
}
for(const y of[-13.5,-4.5,4.5,13.5]){
  ROUTES.push([[-122,y],[-460,y]]);
  ROUTES.push([[122,y],[460,y]]);
}
const PATHS=ROUTES.map(pts=>{
  const len=[0];
  for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return{pts,len};
});
const along=(path,d)=>{
  const{pts,len}=path;
  let i=1;
  while(i<len.length-1&&len[i]<d)i++;
  const k=clamp((d-len[i-1])/(len[i]-len[i-1])),a=pts[i-1],b=pts[i];
  return[mix(a[0],b[0],k),mix(a[1],b[1],k)];
};
const part=(path,a,b)=>[along(path,a),...path.pts.filter((v,i)=>path.len[i]>a&&path.len[i]<b),along(path,b)];

const HTML=`<div class="sp"><canvas aria-hidden="true"></canvas>
  <div class="sp-wd"><h1>MicroTwin</h1>
    <p class="sp-say"><i>See every step.</i> <i>Understand every byte.</i></p>
    <a href="https://github.com/Henrywambua254" target="_blank" rel="noopener">by Henry Wambua</a>
    <div><button type="button" class="sp-go">Start</button></div></div>
  <p class="sp-fact"><b>Did you know?</b><br><span></span></p></div>`;

const css=document.createElement('style');
css.textContent=`
#intro .sp{position:absolute;inset:0;overflow:hidden;background:#0d3524;color:#fff;
  font-family:"Segoe UI",system-ui,sans-serif;text-align:center}
#intro .sp canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#intro .sp-wd{position:absolute;left:0;right:0;top:60%;box-sizing:border-box;padding:0 16px}
#intro .sp h1{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;
  clip-path:inset(50%);white-space:nowrap}
#intro .sp .sp-say{margin:0 0 4px;color:#fff;font-size:clamp(17px,4.6vw,28px);font-weight:600;
  line-height:1.3;letter-spacing:-.2px;opacity:0}
#intro .sp-say i{display:inline-block;font-style:normal}
#intro .sp a{display:inline-block;color:#cfe8da;font-size:14px;line-height:1.5;
  text-underline-offset:3px;opacity:0}
#intro .sp-go{margin-top:20px;min-width:172px;min-height:50px;padding:0 24px;border:0;border-radius:8px;
  background:#fff;color:#14492f;font:600 18px "Segoe UI",system-ui,sans-serif;
  cursor:pointer;opacity:0;visibility:hidden}
#intro .sp-go.on{visibility:visible}
#intro .sp-go:hover{background:#e6f4ea}
#intro .sp-go:focus-visible,#intro .sp a:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}
#intro .sp .sp-fact{position:absolute;left:0;right:0;
  bottom:calc(max(16px,3.5vh) + env(safe-area-inset-bottom));box-sizing:border-box;
  max-width:592px;min-height:64px;margin:0 auto;padding:0 16px;font-size:15px;line-height:1.45;
  color:#e3f1e9;text-wrap:balance;opacity:0}
#intro .sp-fact b{color:#ffd98a;font-size:13px;font-weight:600}
@media (max-height:480px){
  #intro .sp .sp-say{font-size:17px;margin-bottom:0}
  #intro .sp-go{min-height:44px;margin-top:8px}
  #intro .sp .sp-fact{min-height:0;font-size:14px;bottom:calc(10px + env(safe-area-inset-bottom))}
}`;
document.head.appendChild(css);

/* ---------- Drawing ---------- */
const painter=cv=>{
  const main=cv.getContext('2d'),store=document.createElement('canvas'),back=store.getContext('2d');
  if(!main||!back)return null;
  let g=main,W=0,H=0,R=1,CX=0,CY=0,low=0,lite=false,stale=true;
  /* S0 is the resting scale and S the scale now. UP lifts whatever is being drawn. */
  let S0=1,S=1,UP=0,FX=0,OY=0,cosA=.866,sinA=.866,sinB=.577,cosB=1;

  /* The camera: 0 is close and from above, 1 is the resting view */
  const camera=k=>{
    const a=mix(12,45,k)*Math.PI/180,b=mix(62,35.264,k)*Math.PI/180;
    cosA=Math.cos(a)*1.2247;sinA=Math.sin(a)*1.2247;
    sinB=Math.sin(b);cosB=Math.cos(b)*1.2247;
    S=S0*Math.pow(2.35,1-k);
    FX=mix(-12,0,k);OY=mix(H*.48,CY,k);
  };
  /* Board position x,y and height z become a point on the screen */
  const P=(x,y,z)=>[CX+((x-FX)*cosA-y*sinA)*S,
    OY+(((x-FX)*sinA+y*cosA)*sinB-((z||0)+UP)*cosB)*S];

  const trace=l=>{g.beginPath();l.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]))};
  const poly=(l,f)=>{trace(l);g.closePath();g.fillStyle=f;g.fill()};
  const line=(l,f,w)=>{
    trace(l);g.strokeStyle=f;g.lineWidth=w*S;g.lineCap='round';g.lineJoin='round';g.stroke();
  };
  const disc=(x,y,r,f,z)=>{
    const v=P(x,y,z),q=r*1.2247*S;
    g.beginPath();g.ellipse(v[0],v[1],q,q*sinB,0,0,Math.PI*2);g.fillStyle=f;g.fill();
  };
  const fade=(a,b,...l)=>{
    const f=g.createLinearGradient(a[0],a[1],b[0],b[1]);
    l.forEach((k,i)=>f.addColorStop(i/(l.length-1),k));
    return f;
  };
  const glow=(v,r,a,rgb)=>{
    if(a<.004)return;
    const k=rgb||'255,226,140',q=r*S,f=g.createRadialGradient(v[0],v[1],0,v[0],v[1],q);
    f.addColorStop(0,`rgba(${k},${a.toFixed(3)})`);
    f.addColorStop(.45,`rgba(${k},${(a*.32).toFixed(3)})`);
    f.addColorStop(1,`rgba(${k},0)`);
    g.fillStyle=f;g.fillRect(v[0]-q,v[1]-q,2*q,2*q);
  };
  /* Draw on a level surface, using board units */
  const flat=(x,y,z,draw)=>{
    const o=P(x,y,z);
    g.save();
    g.transform(cosA*S,sinA*sinB*S,-sinA*S,cosA*sinB*S,o[0],o[1]);
    draw();
    g.restore();
  };
  const label=(s,x,y,size,f,mono)=>{
    g.fillStyle=f;g.textAlign='center';g.textBaseline='middle';
    g.font=mono?`600 ${size}px Consolas,"Courier New",monospace`:`600 ${size}px "Segoe UI",system-ui,sans-serif`;
    g.fillText(s,x,y);
  };
  /* A soft shadow, built from a few faint layers */
  const shade=(x0,y0,x1,y1,dx,dy,a,w)=>{
    const n=lite?2:5,q=lite?a*2.3:a;
    for(let i=0;i<n;i++){
      const k=(i-1)*w*(lite?2:1);
      poly([P(x0-k,y0-k),P(x1+dx+k,y0-k),P(x1+dx+k,y1+dy+k),P(x0-k,y1+dy+k)],`rgba(1,14,9,${q.toFixed(3)})`);
    }
  };
  const block=(x,y,w,d,h,top,left,right)=>{
    const a=x-w/2,b=x+w/2,e=y-d/2,f=y+d/2;
    poly([P(a,f,0),P(b,f,0),P(b,f,h),P(a,f,h)],left);
    poly([P(b,e,0),P(b,f,0),P(b,f,h),P(b,e,h)],right);
    poly([P(a,e,h),P(b,e,h),P(b,f,h),P(a,f,h)],top);
    if(!lite)line([P(a,f,h),P(b,f,h),P(b,e,h)],'rgba(255,255,255,.28)',.6);
  };

  /* ---------- Parts on the board ---------- */
  const tag=(s,x,y)=>flat(x,y,0,()=>label(s,0,0,6,'rgba(230,244,235,.5)'));
  const metal=['#e6e9ec','#a9afb5','#8b9197'];
  const capacitor=(x,y,s)=>{
    shade(x-11,y-6,x+11,y+6,3,4,.1,1.2);
    block(x-10.5,y,3,9,5,...metal);
    block(x,y,19,12,10,'#f2a640','#cf7c22','#a85f16');
    flat(x,y,10,()=>{g.fillStyle='#8c4a0e';g.fillRect(-8.5,-6,3,12)});
    block(x+10.5,y,3,9,5,...metal);
    tag(s,x,y+14);
  };
  const resistor=(x,y,s)=>{
    shade(x-8,y-4,x+8,y+4,2,3,.09,1);
    block(x-6.5,y,4,8,4,...metal);
    block(x,y,9,8,4.4,'#2b2f34','#17191c','#0e1012');
    block(x+6.5,y,4,8,4,...metal);
    tag(s,x,y+11);
  };
  const smallChip=(x,y)=>{
    shade(x-26,y-13,x+26,y+13,4,6,.09,1.6);
    for(let i=0;i<7;i++)for(const d of[-1,1]){
      const v=x-20+i*6.67;
      line([P(v,y+d*12,3),P(v,y+d*17,.5)],'#aeb4ba',2);
    }
    block(x,y,50,24,8,'#2c3035','#17191c','#0d0f11');
    flat(x,y,8,()=>{g.fillStyle='#0f1113';g.beginPath();g.arc(-20,7,1.8,0,Math.PI*2);g.fill()});
  };
  const crystal=()=>{
    shade(-206,-73,-174,-55,3,5,.09,1.3);
    block(-190,-64,32,15,8,'#dfe3e7','#9aa1a8','#7b8289');
    flat(-190,-64,8,()=>label('4.000',0,0,6.5,'#6d747b'));
    tag('Y1',-190,-49);
  };
  const light=on=>{
    if(on>0){
      block(-150,-66,12,7,4,'#c9ffdc','#5fdc92','#46b877');
      glow(P(-150,-66,4),46,.75*on,'120,255,175');
    }else block(-150,-66,12,7,4,'#5f8f74','#3d6a52','#315845');
  };
  const via=(x,y)=>{
    disc(x,y,3.6,'#d9bd72');
    if(!lite)disc(x,y,2.5,'#a9873f');
    disc(x,y,1.6,'#0a271a');
  };

  const board=()=>{
    UP=0;
    g.fillStyle=fade([0,0],[W,H],'#1f7350','#17593c','#10422d');g.fillRect(0,0,W,H);
    glow(P(0,0),330,.2,'120,226,170');
    for(const l of ROUTES.concat(STUBS)){
      const v=l.map(q=>P(q[0],q[1]));
      if(!lite)line(v,'rgba(5,34,21,.5)',4.4);
      line(v,'#3a9a6b',2.6);
      if(!lite)line(v,'rgba(170,240,205,.2)',.8);
    }
    for(const l of STUBS)via(l[1][0],l[1][1]);
    for(const x of[-122,122])for(const y of[-13.5,-4.5,4.5,13.5])via(x,y);
    for(let i=0;i<20;i++)for(const d of[-1,1])disc(pinX(i),d*30,3.4,'#d8c07c');
    line([P(-112,-40),P(112,-40),P(112,40),P(-112,40),P(-112,-40)],'rgba(232,245,238,.28)',.8);
    smallChip(-235,105);smallChip(215,-112);
    crystal();
    light(0);tag('PWR',-150,-55);
    capacitor(-150,-34,'C1');capacitor(-150,36,'C2');
    resistor(-150,68,'R1');resistor(152,-68,'R2');
    capacitor(150,-36,'C3');
    const v=g.createRadialGradient(W/2,H*.45,Math.min(W,H)*.35,W/2,H*.45,Math.max(W,H)*.72);
    v.addColorStop(0,'rgba(4,18,11,0)');v.addColorStop(1,'rgba(4,18,11,.6)');
    g.fillStyle=v;g.fillRect(0,0,W,H);
  };

  /* ---------- One chip ---------- */
  const legs=(cy,d)=>{
    const a=cy+d*LY,b=cy+d*(LY+6);
    for(let i=0;i<20;i++){
      const x=pinX(i);
      poly([P(x-2.7,b,10),P(x+2.7,b,10),P(x+2.7,b,6.4),P(x+1.4,b,4.4),
        P(x+1.4,b,0),P(x-1.4,b,0),P(x-1.4,b,4.4),P(x-2.7,b,6.4)],d>0?'#9aa0a7':'#5e646b');
      poly([P(x-2.7,a,10),P(x+2.7,a,10),P(x+2.7,b,10),P(x-2.7,b,10)],'#dde1e5');
      if(d>0&&!lite)line([P(x-2.4,b,9.6),P(x-2.4,b,6.6)],'rgba(255,255,255,.75)',.7);
    }
  };
  /* Inside the chip: gold frame, bond wires and silicon */
  const inside=(m,t)=>{
    g.fillStyle='#d9b862';g.fillRect(-36,-18.5,72,37);
    g.fillStyle='#8a6d2c';g.fillRect(-33.5,-16.5,67,33);
    g.fillStyle='#241d45';g.fillRect(-31,-15,62,30);
    g.strokeStyle='rgba(255,227,154,.85)';g.lineWidth=.6;
    for(let i=0;i<20;i++)for(const d of[-1,1]){
      const x=pinX(i);
      g.beginPath();g.moveTo(x,d*21.5);g.quadraticCurveTo(x*.55,d*20,x*.25,d*13);g.stroke();
    }
    const beat=Math.floor(t*7)*13;
    g.globalAlpha=.35+.65*m.power;
    DIE.forEach((v,i)=>{
      g.fillStyle=m.power>=1&&(i*37+beat)%11===0?'#ffe79a':v[4];
      g.fillRect(v[0]+.35,v[1]+.35,Math.max(.4,v[2]-.7),Math.max(.4,v[3]-.7));
    });
    if(!lite){
      g.globalAlpha=.16;g.strokeStyle='#fff';g.lineWidth=.18;
      DIE.forEach((v,i)=>{
        if(i%2)for(let k=1;k<4;k++){
          const y=v[1]+v[3]*k/4;
          g.beginPath();g.moveTo(v[0]+.8,y);g.lineTo(v[0]+v[2]-.8,y);g.stroke();
        }
      });
    }
    g.globalAlpha=1;
    /* Light moving over the silicon */
    const k=(t*26)%90-45;
    g.save();
    g.beginPath();g.rect(-24,-13,48,26);g.clip();
    g.fillStyle='rgba(255,255,255,.13)';
    g.beginPath();g.moveTo(k,-13);g.lineTo(k+16,-13);g.lineTo(k,13);g.lineTo(k-16,13);g.fill();
    g.restore();
  };
  const chip=(cy,name,sub,seenName,m,up,t)=>{
    const y0=cy-LY,y1=cy+LY,lid=m.lids,one=name==='MicroTwin';
    const top=z=>[P(-LX,y0,z),P(LX,y0,z),P(LX,y1,z),P(-LX,y1,z)];
    UP=0;
    shade(-LX,y0,LX,y1,7+up*.6,9+up*.8,Math.max(.05,.13-up*.004),2+up*.2);
    UP=up;
    legs(cy,-1);
    poly([P(-LX,y1,2),P(LX,y1,2),P(LX,y1,TOP),P(-LX,y1,TOP)],
      fade(P(-LX,y1,10),P(LX,y1,10),'#3a3f46','#24272c','#17191c'));
    poly([P(-LX,y1,2),P(LX,y1,2),P(LX,y1,9),P(-LX,y1,9)],'rgba(0,0,0,.34)');
    poly([P(LX,y0,2),P(LX,y1,2),P(LX,y1,TOP),P(LX,y0,TOP)],
      fade(P(LX,y1,10),P(LX,y0,10),'#1c1f23','#0c0d0f'));
    line([P(-LX,y1,9),P(LX,y1,9),P(LX,y0,9)],'rgba(255,255,255,.07)',.6);
    legs(cy,1);

    if(lid>0){
      poly(top(TOP),'#1a1c20');
      flat(0,cy,TOP,()=>inside(m,t));
      glow(P(0,cy,TOP),84,.3*m.power);
    }
    if(lid<1){
      const z=TOP+lid*30,seen=1-lid,edge=-LX+2*LX*seenName;
      g.save();g.globalAlpha=seen;
      poly(top(z),fade(P(-LX,cy,z),P(LX,cy,z),'#5d636b','#3a3f45','#2b2e33','#23262a'));
      line([P(-LX,y0,z),P(-LX,y1,z),P(LX,y1,z),P(LX,y0,z)],'rgba(255,255,255,.26)',.9);
      flat(0,cy,z,()=>{
        g.fillStyle=fade([0,-LY],[0,LY],'rgba(255,255,255,.07)','rgba(255,255,255,0)','rgba(0,0,0,.12)');
        g.fillRect(-LX,-LY,2*LX,2*LY);
        g.fillStyle='#121417';
        g.beginPath();g.arc(-LX,0,6.5,-Math.PI/2,Math.PI/2);g.fill();
        g.beginPath();g.arc(-LX+13,14,2.4,0,Math.PI*2);g.fill();
        g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=.8;
        g.beginPath();g.arc(-LX,0,6.5,0,Math.PI/2);g.stroke();
        if(seenName>0){
          g.save();
          g.beginPath();g.rect(-LX,-LY,one?2*LX*seenName:2*LX,2*LY);g.clip();
          if(!one)g.globalAlpha=seen*seenName;
          label(name,3,-3.5,28,'#f4f6f8');
          label(sub,3,15.5,9,'#cdd3d9',true);
          if(one&&seenName<1){
            g.fillStyle=fade([edge-46,0],[edge,0],'rgba(255,214,112,0)','rgba(255,240,196,.6)');
            g.fillRect(edge-46,-LY,46,2*LY);
          }
          g.restore();
        }
      });
      /* The line of light that etches the name */
      if(one&&seenName>0&&seenName<1){
        line([P(edge,y0,z),P(edge,y1,z)],'rgba(255,250,228,.95)',1.1);
        glow(P(edge,cy,z),42,.7);
      }
      g.restore();
    }
    UP=0;
  };

  /* ---------- Bits, pulses and sparks ---------- */
  const bits=(t,gap,seen)=>{
    g.save();g.globalAlpha=seen;
    for(let i=0;i<20;i++){
      const w=[P(pinX(i),-gap),P(pinX(i),gap)];
      line(w,'rgba(3,18,12,.8)',4.4);line(w,'#c08d45',2.2);
      if(!lite)line(w,'rgba(255,232,170,.5)',.7);
    }
    /* Eight wires carry one byte, all bits together */
    const step=.42,u=Math.min(t,step*PROGRAM.length-.001),k=Math.floor(u/step),
      f=silk(clamp((u-k*step)/(step*.93))),v=PROGRAM[k],d=k%2?1:-1,from=d*gap,y=from*(1-2*f);
    for(let i=0;i<8;i++){
      const x=pinX(6+i),on=v>>(7-i)&1;
      if(on){
        line([P(x,y+d*Math.min(22,Math.abs(from-y)),2),P(x,y,2)],'rgba(255,226,130,.75)',4.6);
        glow(P(x,y,2),15,.7);
        disc(x,y,4.5,'#fffdf2',2.5);
      }else disc(x,y,4.1,'#8d7a48',2.5);
      flat(x,y,2.6,()=>label(on?'1':'0',0,.4,6.4,on?'#6a4a06':'#f3e7c0',true));
    }
    g.restore();
  };
  const pulse=(path,u,far,a)=>{
    if(u<=0||u>=1)return;
    const h=out(u)*far,k=Math.min(1,(1-u)*1.6)*a,
      w=part(path,Math.max(0,h-58),h+.1).map(q=>P(q[0],q[1]));
    if(!lite)line(w,`rgba(255,214,112,${(.3*k).toFixed(3)})`,5.4);
    line(w,`rgba(255,242,198,${(.95*k).toFixed(3)})`,1.8);
    glow(w[w.length-1],12,.65*k);
  };
  const sparks=since=>{
    for(const v of SPARKS){
      const u=since/.75/v[5];
      if(u>=1)continue;
      const spot=q=>P(v[0]+v[2]*out(q),v[1]+v[3]*out(q),Math.max(0,6+v[4]*4*q*(1-q)));
      line([spot(Math.max(0,u-.07)),spot(u)],`rgba(255,232,160,${(1-u).toFixed(3)})`,1.3*(1-u)+.3);
    }
  };

  /* Match the canvas to the screen. The finished board is drawn once and kept. */
  const fit=()=>{
    R=lite?1:Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,W*H)));
    const pw=Math.max(1,Math.round(W*R)),ph=Math.max(1,Math.round(H*R));
    if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;stale=true}
  };
  const keep=()=>{
    store.width=cv.width;store.height=cv.height;
    g=back;
    g.setTransform(R,0,0,R,0,0);g.globalAlpha=1;
    board();
    g=main;stale=false;
  };

  return{
    lighter(){lite=true;stale=true},
    /* The chips fill the space above the words. Returns where the words begin. */
    size(w,h,foot,factHeight){
      W=w;H=h;low=factHeight+74;
      const above=H*.05,room=Math.max(90,H-above-foot);
      S0=Math.max(.4,Math.min(W/350,room/228,2.3));
      CX=W/2;CY=above+room/2+6*S0;
      stale=true;
      return Math.min(H-foot,CY+72*S0+Math.max(18,Math.min(36,H*.035)));
    },
    draw(t,leave){
      fit();
      const m=moment(t),since=t-HIT,gap=Math.max(0,m.apart-29),e=gentle?0:soft(leave),z=1+9*e;
      const drop=clamp((t-2.12)/(HIT-2.12));
      const up=gentle?0:14*span(t,1.45,1.8)*(1-drop*drop)
        +(since>0&&since<.3?1.6*Math.sin(since/.3*Math.PI):0);
      const flash=since>0?Math.exp(-since*5):span(t,1.95,HIT)*.35,
        dark=.6*(1-span(t,HIT-.04,HIT+.3));

      camera(m.camera);
      const still=m.camera>=1;
      if(still&&stale)keep();
      g.setTransform(R,0,0,R,0,0);g.globalAlpha=1;
      const f=P(0,0,TOP);
      g.save();
      g.translate(f[0],f[1]);g.scale(z,z);g.translate(-f[0],-f[1]);
      if(still)g.drawImage(store,0,0,W,H);else board();

      /* The board is dim until the chips land */
      if(dark>.003){g.fillStyle=`rgba(2,14,10,${dark.toFixed(3)})`;g.fillRect(0,0,W,H)}
      if(m.lids>0){
        for(const y of[-m.apart,m.apart])glow(P(0,y),150,.26*m.power,'150,190,255');
        glow(P(0,0),110,.3*m.wires);
      }
      if(since>0){
        light(span(t,HIT,HIT+.25));
        if(since<1.5)PATHS.forEach((v,i)=>pulse(v,(since-(i%5)*.03)/1.1,320,1));
        if(!gentle&&since<.8){
          const u=since/.8;
          flat(0,0,0,()=>{
            g.beginPath();g.arc(0,0,60+230*out(u),0,Math.PI*2);
            g.strokeStyle=`rgba(255,236,176,${(.42*(1-u)*(1-u)).toFixed(3)})`;
            g.lineWidth=7*(1-u)+.6;g.stroke();
          });
        }
      }
      /* Afterwards, a few quiet pulses */
      if(!gentle&&t>LAST){
        const u=(t-LAST)/1.9,i=Math.floor(u),k=(u-i)*1.25;
        for(const n of[i*7+2,i*11+9,i*5+17])pulse(PATHS[n%PATHS.length],k,330,.7);
      }
      glow(P(0,0),230,.7*flash);

      if(m.apart<1)chip(0,'MicroTwin','Z80 + 8085',m.one,m,up,t);
      else{
        chip(-m.apart,'Z80','8-BIT CPU',m.names,m,up,t);
        if(gap>1&&m.wires>0)bits(t,gap,m.wires);
        chip(m.apart,'8085','8-BIT CPU',m.names,m,up,t);
        if(m.labels>0){
          g.save();g.globalAlpha=m.labels;
          flat(0,0,0,()=>{
            label('Z80',0,-SEP-LY-18,18,'#f1f9f4');
            label('8085',0,SEP+LY+22,18,'#f1f9f4');
          });
          g.restore();
        }
      }
      if(!gentle&&!lite&&since>0&&since<1.2)sparks(since);
      glow(P(0,0,12),150,.42*flash);
      g.restore();

      g.fillStyle=fade([0,H],[0,H-low],'rgba(4,20,12,.72)','rgba(4,20,12,0)');
      g.fillRect(0,H-low,W,low);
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
  const words=E.querySelector('.sp-wd'),say=E.querySelector('.sp-say'),by=E.querySelector('.sp a'),
    go=E.querySelector('.sp-go'),fact=E.querySelector('.sp-fact');
  fact.querySelector('span').textContent=nextFact();

  const still=typeof openingOn==='function'&&!openingOn();
  const plan=pace(auto&&visited()),stop=gentle?LAST:REST;
  let t=still?LAST:plan.from,leave=0,last=0,raf=0,over=false,closed=false,slow=0,frames=0;

  const size=()=>{
    const w=E.clientWidth||innerWidth,h=E.clientHeight||innerHeight,under=h-fact.offsetTop;
    words.style.top=Math.round(art.size(w,h,words.offsetHeight+16+under,under))+'px';
  };
  const reveal=(el,v,k)=>{
    el.style.opacity=v*k;
    el.style.transform=gentle||v>=1?'':`translateY(${(14*(1-v)).toFixed(2)}px)`;
  };
  const paint=()=>{
    const m=art.draw(t,leave),k=1-clamp(leave*3);
    reveal(say,m.say,k);reveal(by,m.by,k);reveal(go,m.start,k);reveal(fact,m.fact,k);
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
    }else t+=d*(t<LAST?plan.speed:1);
    paint();
    if(over||t<stop)raf=requestAnimationFrame(frame);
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
    &&b.apart===0&&b.lids===0&&b.names===0&&b.one===1&&b.start===1&&b.fact===1
    &&wait(false)<3.1&&wait(true)<1.3
    &&DIE.every(q=>q[0]>=-24.01&&q[1]>=-13.01&&q[0]+q[2]<=24.01&&q[1]+q[3]<=13.01)]);
  r.push(['Opening: title, author, Start and a fact are there',box.querySelector('h1').textContent==='MicroTwin'
    &&box.querySelector('a').href==='https://github.com/Henrywambua254'
    &&box.querySelector('.sp-go').textContent==='Start'&&!!box.querySelector('.sp-fact span')]);
  return r;
};
}
/* END OF SPLASH.JS */
