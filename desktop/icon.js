/* MicroTwin: icon.js
   Makes the app icon and the side picture for the Windows installer.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const out=path.join(__dirname,'..','build'),logo=path.join(__dirname,'icon.svg');
const W=164,H=314;

const wires=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#0d3524"/>
<g fill="none" stroke="#b98a4e" stroke-width="2.5">
<path d="M58 0V66L70 78V120M82 0V120M106 0V66L94 78V120"/>
<path d="M70 190V232L46 256V314M82 190V314M94 190V232L118 256V314"/>
<path d="M46 146H22L0 168M46 157H28L0 185M46 168H34L0 202"/>
<path d="M118 146H142L164 168M118 157H136L164 185M118 168H130L164 202"/>
</g></svg>`;

/* The installer needs an uncompressed 24-bit BMP. */
function bmp(pixels){
  const row=Math.ceil(W*3/4)*4,file=Buffer.alloc(54+row*H);
  file.write('BM',0,'ascii');
  file.writeUInt32LE(file.length,2);
  file.writeUInt32LE(54,10);
  file.writeUInt32LE(40,14);
  file.writeInt32LE(W,18);
  file.writeInt32LE(H,22);
  file.writeUInt16LE(1,26);
  file.writeUInt16LE(24,28);
  file.writeUInt32LE(row*H,34);
  file.writeInt32LE(2835,38);
  file.writeInt32LE(2835,42);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const from=(y*W+x)*3,to=54+(H-1-y)*row+x*3;
    file[to]=pixels[from+2];
    file[to+1]=pixels[from+1];
    file[to+2]=pixels[from];
  }
  return file;
}

async function make(){
  fs.mkdirSync(out,{recursive:true});
  await sharp(logo).resize(512,512).png().toFile(path.join(out,'icon.png'));
  const mark=await sharp(logo).resize(92,92).png().toBuffer();
  const side=await sharp(Buffer.from(wires)).resize(W,H).composite([{input:mark,left:36,top:111}]).png().toBuffer();
  const {data,info}=await sharp(side).flatten({background:'#0d3524'}).toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
  if(info.width!==W||info.height!==H||info.channels!==3)throw new Error('The installer picture has the wrong size');
  fs.writeFileSync(path.join(out,'installerSidebar.bmp'),bmp(data));
}

make().then(()=>console.log('Icon and installer picture created')).catch(e=>{console.error(e);process.exit(1)});
