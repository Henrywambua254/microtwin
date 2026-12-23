'use strict';
/* MicroTwin accuracy tests. Copyright (c) 2026 Henry Wambua. MIT licence. */
const ACC_ODD=Array.from({length:256},(_,v)=>[...v.toString(2)].filter(b=>b==='1').length%2);
/* Adds one bit at a time, like the real circuit */
function accAdd(a,b,k,w){
  let q=0,h=0,into=0;
  for(let i=0;i<w;i++){const x=(a>>i&1)+(b>>i&1)+k;q+=(x&1)*2**i;into=k;k=x>>1;if(i===w-5)h=k}
  return{q,h,v:into^k,k};
}
function accRef(y,a,v,cin,z){
  let q,h=0,c=0,p,n=0;
  if(y>3&&y<7){q=y===4?a&v:y===5?a^v:a|v;h=y===4?1:0;p=1-ACC_ODD[q]}
  else{
    const sub=y>1,use=y===1||y===3?cin:0,r=accAdd(a,sub?255-v:v,sub?1-use:use,8);
    q=r.q;c=sub?1-r.k:r.k;h=z&&sub?1-r.h:r.h;p=z?r.v:1-ACC_ODD[q];n=z&&sub?1:0;
  }
  return{A:y===7?a:q,F:(q>127?128:0)|(q?0:64)|h<<4|p<<2|n<<1|c};
}
const ACC_MID='4 4 4 4 4 4 7 4 4 4 4 4 4 4 7 4 ';
const ACC_T={
  z80:('4 10 7 6 4 4 7 4 4 11 7 6 4 4 7 4 8 10 7 6 4 4 7 4 12 11 7 6 4 4 7 4 7 10 16 6 4 4 7 4 7 11 16 6 4 4 7 4 7 10 13 6 11 11 10 4 7 11 13 6 4 4 7 4 '
    +ACC_MID.repeat(3)+'7 7 7 7 7 7 4 7 4 4 4 4 4 4 7 4 '+ACC_MID.repeat(4)
    +'5 10 10 10 10 11 7 11 5 10 10 0 10 17 7 11 5 10 10 11 10 11 7 11 5 4 10 11 10 0 7 11 5 10 10 19 10 11 7 11 5 4 10 4 10 0 7 11 5 10 10 4 10 11 7 11 5 6 10 4 10 0 7 11').split(' ').map(Number),
  i8085:('4 10 7 6 4 4 7 4 0 10 7 6 4 4 7 4 0 10 7 6 4 4 7 4 0 10 7 6 4 4 7 4 4 10 16 6 4 4 7 4 0 10 16 6 4 4 7 4 4 10 13 6 10 10 10 4 0 10 13 6 4 4 7 4 '
    +ACC_MID.repeat(3)+'7 7 7 7 7 7 5 7 4 4 4 4 4 4 7 4 '+ACC_MID.repeat(4)
    +'6 10 7 10 9 12 7 12 6 10 7 0 9 18 7 12 6 10 7 10 9 12 7 12 6 0 7 10 9 0 7 12 6 10 7 16 9 12 7 12 6 6 7 4 9 0 7 12 6 10 7 4 9 12 7 12 6 6 7 4 9 0 7 12').split(' ').map(Number)
};
function accuracyTests(){
  const out=[],NAME=['add','add with carry','subtract','subtract with borrow','AND','XOR','OR','compare'];
  for(const id of['z80','i8085']){
    const c=new CPU(id),z=c.z,nm=c.ch.name,mask=z?0xD7:0xD5,bcd=n=>Math.floor(n/10)*16+n%10;
    const ok=(t,e)=>out.push([`${nm} accuracy: ${t}${e?' ('+e+')':''}`,!e]);
    const set=(a,f)=>{c.s.A=a;c.s.F=f;c.s.cySet=true;c.rec={};c.x=''};
    for(let y=0;y<8;y++){
      let e='';
      for(let a=0;a<256&&!e;a++)for(let v=0;v<256&&!e;v++)for(let k=0;k<2;k++){
        set(a,k);c.alu(y,v);const r=accRef(y,a,v,k,z);
        if(c.s.A!==r.A||(c.s.F&mask)!==r.F){e=`${hs(a)}, ${hs(v)}, carry ${k}: got A=${h2(c.s.A)} F=${h2(c.s.F&mask)}, expected A=${h2(r.A)} F=${h2(r.F)}`;break}
      }
      ok(NAME[y]+', all 131,072 cases',e);
    }
    let e='';
    for(let a=0;a<256&&!e;a++)for(let k=0;k<2&&!e;k++)for(const d of[0,1]){
      set(a,k);c.main(d?0x3D:0x3C,{});const r=accRef(d?2:0,a,1,0,z),f=(r.F&~1)|k;
      if(c.s.A!==r.A||(c.s.F&mask)!==f){e=`${d?'decrease':'increase'} ${hs(a)}`;break}
    }
    ok('increase and decrease',e);e='';
    for(let a=0;a<100&&!e;a++)for(let b=0;b<100&&!e;b++)for(let k=0;k<2;k++){
      set(bcd(a),k);c.alu(1,bcd(b));c.accOp(4);const s=a+b+k;
      if(c.s.A!==bcd(s%100)||(c.s.F&1)!==(s>99?1:0)){e=`${a} + ${b} + ${k}`;break}
      if(z){set(bcd(a),k);c.alu(3,bcd(b));c.accOp(4);const d=a-b-k;if(c.s.A!==bcd((d+100)%100)||(c.s.F&1)!==(d<0?1:0)){e=`${a} - ${b} - ${k}`;break}}
    }
    ok('BCD with DAA',e);
    const wrong=[];for(let i=0;i<256;i++){const I=c.ch.T.m[i],t=I?I.t2:0;if(t!==ACC_T[id][i])wrong.push(`${h2(i)}: ${t}, expected ${ACC_T[id][i]}`)}
    ok('T-states of unprefixed instructions',wrong.slice(0,6).join('; '));
    if(z){
      e='';
      for(let i=0;i<40000&&!e;i++){
        const a=Math.floor(Math.random()*65536),b=Math.floor(Math.random()*65536),k=i&1,sub=!!(i&2);
        set(0,k);c.s.H=a>>8;c.s.L=a&255;c.s.D=b>>8;c.s.E=b&255;c.edOp(sub?0x52:0x5A);
        const r=accAdd(a,sub?65535-b:b,sub?1-k:k,16),f=(r.q>32767?128:0)|(r.q?0:64)|(sub?1-r.h:r.h)<<4|r.v<<2|(sub?2:0)|(sub?1-r.k:r.k);
        if((c.s.H<<8|c.s.L)!==r.q||(c.s.F&mask)!==f)e=`${hs(a,4)} ${sub?'-':'+'} ${hs(b,4)}, carry ${k}`;
      }
      ok('16-bit ADC and SBC, 40,000 random cases',e);
    }
  }
  return out;
}
const selfTestA=selfTest;
selfTest=function(){return selfTestA().concat(accuracyTests())};
