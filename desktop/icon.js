'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const out=path.join(__dirname,'..','build');
fs.mkdirSync(out,{recursive:true});
sharp(path.join(__dirname,'icon.svg')).resize(512,512).png().toFile(path.join(out,'icon.png')).then(()=>console.log('Icon created')).catch(e=>{console.error(e);process.exit(1)});
