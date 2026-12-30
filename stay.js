/* MicroTwin: stay.js
   On a phone, a tablet or an installed app, people stay signed in until they sign out.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const CHOICE='microtwin-keep';
const get=()=>{try{return localStorage.getItem(CHOICE)}catch(e){return null}};
const put=v=>{try{localStorage.setItem(CHOICE,v)}catch(e){}};
const isApple=(ua,touch)=>/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&touch>1);
const isPersonal=(ua,touch,installed)=>!!installed||/Android/.test(ua)||isApple(ua,touch);
const touch=navigator.maxTouchPoints||0;
const installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;

/* The Windows app already does this. A computer browser may be shared, so it still asks. */
if(!window.microtwin&&isPersonal(navigator.userAgent,touch,installed)){
  if(get()!=='0')stay=true;
  document.addEventListener('change',e=>{
    if(e.target&&e.target.id==='astay')put(e.target.checked?'1':'0');
  },true);

  /* Keep the saved sign-in where a Home Screen app on an iPhone can find it again. */
  if(isApple(navigator.userAgent,touch)&&flag(localStorage)){
    const t=setInterval(()=>{
      if(!fb||!user)return;
      clearInterval(t);
      if(stay)keep().catch(()=>{});
    },1000);
    setTimeout(()=>clearInterval(t),60000);
  }
}

const selfTestS=selfTest;
selfTest=function(){
  const r=selfTestS();
  r.push(['Phones and installed apps stay signed in, shared computers ask',
    isPersonal('Mozilla/5.0 (Linux; Android 14)',5,false)&&isPersonal('Mozilla/5.0 (iPhone)',5,false)
    &&isPersonal('Mozilla/5.0 (Windows NT 10.0)',0,true)&&!isPersonal('Mozilla/5.0 (Windows NT 10.0)',0,false)
    &&!isPersonal('Mozilla/5.0 (Macintosh)',0,false)]);
  return r;
};
}
/* END OF STAY.JS */
