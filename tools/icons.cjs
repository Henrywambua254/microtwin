/* MicroTwin: tools/icons.cjs
   Makes the website icons from the two drawings in desktop/.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'icons');
const read=f=>fs.readFileSync(path.join(root,'desktop',f),'utf8');
const swap=(t,a,b)=>{if(!t.includes(a))throw new Error('Not found in the drawing: '+a);return t.replace(a,b)};

const big=read('icon.svg'),small=read('icon-small.svg');
/* Phones cut their own corners, so these two fill the whole square */
const square=swap(big,'rx="112"','rx="0"');
const mask=swap(square,'translate(0 0) scale(1)','translate(30.72 30.72) scale(.88)');
const files=[['icon-16.png',small,16],['icon-32.png',small,32],['icon-192.png',big,192],['icon-512.png',big,512],
  ['maskable-512.png',mask,512],['apple.png',square,180]];

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  for(const[name,svg,size]of files){
    let image=sharp(Buffer.from(svg),{density:144}).resize(size,size);
    if(name==='apple.png')image=image.flatten({background:'#1d7450'});
    await image.png({compressionLevel:9}).toFile(path.join(out,name));
    console.log(`${name}: ${size} x ${size}`);
  }
})().catch(e=>{console.error(e);process.exit(1)});
