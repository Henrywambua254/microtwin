'use strict';
/* Undocumented Z80 instructions and flag bits. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const Z=CHIPS.z80,T=Z.T,P=CPU.prototype;
const list=e=>{Z.all.push(e);(Z.byName[e.name]=Z.byName[e.name]||[]).push(e)};

/* IXH, IXL, IYH and IYL: copies of the H and L instructions with a prefix */
for(const[tab,X]of[['dd','IX'],['fd','IY']]){
  const swap=t=>t.replace(/\bH\b/g,X+'H').replace(/\bL\b/g,X+'L');
  Z.reserved.add(X+'H');Z.reserved.add(X+'L');
  for(let op=0;op<256;op++){
    const b=T.m[op];
    if(!b||T[tab][op])continue;
    const e={...b,tab,pre:PRE[tab],t:b.t+4,t2:b.t2+4,len:b.len+1};
    if(/\b[HL]\b/.test(b.asm)){
      Object.assign(e,{asm:swap(b.asm),ops:b.ops.map(swap),x:X,half:true});
      T[tab][op]=e;list(e);
    }else if(op>=0x40&&op<0xC0&&op!==0x76){
      e.alt=true;T[tab][op]=e; /* the prefix has no effect here */
    }
  }
}

/* SLL: shift left and set bit 0 */
for(const[tab,first,last]of[['cb',0x30,0x37],['ddcb',0x36,0x36],['fdcb',0x36,0x36]])
  for(let op=first;op<=last;op++){
    const b=T[tab][op+8];
    if(!b||T[tab][op])continue;
    const e={...b,op,name:'SLL',asm:b.asm.replace('SRL','SLL')};
    T[tab][op]=e;list(e);
  }

/* Read and write half of IX or IY */
const readReg=P.g,writeReg=P.p;
P.g=function(i){
  if(this.half&&(i===4||i===5)){const v=this.s[this.x];return i===4?v>>8:v&255}
  return readReg.call(this,i);
};
P.p=function(i,v){
  if(this.half&&(i===4||i===5)){
    const s=this.s,w=s[this.x];
    s[this.x]=i===4?(v&255)<<8|(w&255):(w&0xFF00)|(v&255);
    return;
  }
  return writeReg.call(this,i,v);
};

/* The Z80's hidden address register, often called WZ or MEMPTR */
function hidden(R,s,ea){
  const b=R.before,old=b.WZ|0,I=R.ins;
  if(R.irq||!I)return s.PC;
  const op=I.op,v=R.v||{},tab=I.tab;
  const BC=b.B<<8|b.C,DE=b.D<<8|b.E,HL=I.x?b[I.x]:b.H<<8|b.L;
  if(tab==='ddcb'||tab==='fdcb')return ea;
  if(tab==='cb')return old;
  if(tab==='ed'){
    const again=s.PC===R.pc;
    switch(op){
      case 0x67:case 0x6F:return HL+1&65535;
      case 0xB0:case 0xB8:return again?R.pc+1&65535:old;
      case 0xA1:return old+1&65535;
      case 0xA9:return old-1&65535;
      case 0xB1:return(again?R.pc+1:old+1)&65535;
      case 0xB9:return(again?R.pc+1:old-1)&65535;
      case 0xA2:case 0xB2:return BC+1&65535;
      case 0xAA:case 0xBA:return BC-1&65535;
      case 0xA3:case 0xB3:return(s.B<<8|s.C)+1&65535;
      case 0xAB:case 0xBB:return(s.B<<8|s.C)-1&65535;
    }
    if(op>=0x40&&op<0x80)switch(op&7){
      case 0:case 1:return BC+1&65535;
      case 2:return HL+1&65535;
      case 3:return v.nn+1&65535;
      case 5:return s.PC;
    }
    return old;
  }
  if(I.args.includes('d'))return ea;
  switch(op){
    case 0x02:return b.A<<8|(BC+1&255);
    case 0x12:return b.A<<8|(DE+1&255);
    case 0x0A:return BC+1&65535;
    case 0x1A:return DE+1&65535;
    case 0x22:case 0x2A:case 0x3A:return v.nn+1&65535;
    case 0x32:return b.A<<8|(v.nn+1&255);
    case 0x09:case 0x19:case 0x29:case 0x39:return HL+1&65535;
    case 0x10:case 0x18:case 0x20:case 0x28:case 0x30:case 0x38:return R.taken?s.PC:old;
    case 0xC3:case 0xCD:return v.nn;
    case 0xC9:return s.PC;
    case 0xD3:return b.A<<8|(v.n+1&255);
    case 0xDB:return(b.A<<8|v.n)+1&65535;
    case 0xE3:return I.x?s[I.x]:s.H<<8|s.L;
  }
  if(op>=0xC0)switch(op&7){
    case 0:return R.taken?s.PC:old;
    case 2:case 4:return v.nn;
    case 7:return s.PC;
  }
  return old;
}

const power0=P.power;
P.power=function(mode,pc){const r=power0.call(this,mode,pc);if(this.z)this.s.WZ=0;return r};

const step0=P.step;
P.step=function(){
  if(!this.z)return step0.call(this);
  const m=this.mem,pc=this.s.PC,o=m[pc];
  this.half=false;
  if(o===0xDD||o===0xFD){const I=T[o===0xDD?'dd':'fd'][m[pc+1&65535]];this.half=!!(I&&I.half)}
  const R=step0.call(this);
  this.half=false;
  if(R)this.s.WZ=hidden(R,this.s,this.ea);
  return R;
};

/* BIT on memory takes flag bits 3 and 5 from the address */
const cb0=P.cbOp;
P.cbOp=function(op){
  const r=cb0.call(this,op);
  if(this.z&&op>>6===1&&(this.x||(op&7)===6)){
    const high=(this.x?this.ea:this.s.WZ|0)>>8;
    this.s.F=(this.s.F&0xD7)|(high&0x28);
  }
  return r;
};
}
/* Check the open program again now that these instructions exist */
if(typeof app!=='undefined'&&app.stale&&typeof load==='function'){load();render()}
/* END OF UNDOCUMENTED.JS */
