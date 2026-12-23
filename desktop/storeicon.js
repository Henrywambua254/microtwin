'use strict';
/* Makes the Microsoft Store icons. Copyright (c) 2026 Henry Wambua. MIT licence. */
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const svg=path.join(__dirname,'icon.svg'),build=path.join(__dirname,'..','build');
const clear={r:0,g:0,b:0,alpha:0};
const files=[
  ['appx/StoreLogo.png',50,50],
  ['appx/Square44x44Logo.png',44,44],
  ['appx/Square150x150Logo.png',150,150],
  ['appx/Wide310x150Logo.png',310,150],
  ['listing/logo-300.png',300,300]
];
(async()=>{
  for(const[name,w,h]of files){
    const out=path.join(build,name);
    fs.mkdirSync(path.dirname(out),{recursive:true});
    await sharp(svg).resize(w,h,{fit:'contain',background:clear}).png().toFile(out);
  }
})().catch(e=>{console.error(e);process.exit(1)});
