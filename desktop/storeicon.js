'use strict';
/* Makes the Microsoft Store icons. Copyright (c) 2026 Henry Wambua. MIT licence. */
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const svg=path.join(__dirname,'icon.svg'),small=path.join(__dirname,'icon-small.svg'),build=path.join(__dirname,'..','build');
const clear={r:0,g:0,b:0,alpha:0};
const files=[
  ['appx/StoreLogo.png',50,50],
  ['appx/Square44x44Logo.png',44,44],
  ['appx/Square150x150Logo.png',150,150],
  ['appx/Wide310x150Logo.png',310,150],
  ['listing/logo-300.png',300,300]
];
/* Taskbar icons for the normal, dark and light themes.
   The unplated ones stop Windows drawing a coloured square behind the icon. */
for(const size of [16,20,24,30,32,36,40,44,48,60,64,72,80,96,256])
  for(const kind of ['','_altform-unplated','_altform-lightunplated'])
    files.push([`appx/Square44x44Logo.targetsize-${size}${kind}.png`,size,size]);
(async()=>{
  for(const[name,w,h]of files){
    const out=path.join(build,name);
    fs.mkdirSync(path.dirname(out),{recursive:true});
    await sharp(w<=32?small:svg,{density:300}).resize(w,h,{fit:'contain',background:clear}).png().toFile(out);
  }
  console.log(`Made ${files.length} icons`);
})().catch(e=>{console.error(e);process.exit(1)});
