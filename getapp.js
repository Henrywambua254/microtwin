'use strict';
/* Microsoft Store in the Windows popup. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const STORE='https://apps.microsoft.com/detail/9P8P10MWD9F4?cid=website&mode=direct',BADGE='https://get.microsoft.com/images/en-us%20';

/* Microsoft's own badge. It must not be redrawn or recoloured. */
function storeLink(){
  const a=document.createElement('a'),img=new Image();
  a.className='ga-store';a.href=STORE;a.target='_blank';a.rel='noopener';
  const dark=document.documentElement.dataset.theme==='dark';let tries=0;
  img.alt='Get it from Microsoft Store';
  img.onerror=()=>{
    if(dark&&!tries++){img.src=BADGE+'dark.svg';return}
    img.onerror=null;a.classList.add('ga-text');a.textContent='Get it from Microsoft Store';
  };
  img.src=BADGE+(dark?'light.svg':'dark.svg');
  a.append(img);
  return a;
}
/* Put the badge first, and keep the GitHub download as a smaller link */
function improve(card){
  const go=card.querySelector('a.go');
  if(!go||card.querySelector('.ga-store'))return false;
  const row=go.closest('.row')||go;
  row.before(storeLink());
  go.textContent='Download directly';
  card.classList.add('ga');
  return true;
}
if(!window.microtwin){
  const look=()=>{const c=$('#getapp');if(c)improve(c)};
  new MutationObserver(look).observe(document.body,{childList:true});look();
  /* Help > Get the Windows app opens the Store too */
  const helpP=MENU.Help;
  MENU.Help=()=>helpP().map(x=>x&&x[0]==='Get the Windows app'?[x[0],x[1],()=>window.open(STORE,'_blank','noopener')]:x);
}

const css=document.createElement('style');
css.textContent=`
#getapp .ga-store{display:block;width:190px;min-height:60px;margin:12px 0 14px}
#getapp .ga-store img{display:block;width:190px;height:auto}
#getapp .ga-store:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
#getapp .ga-text{width:max-content;min-height:0;padding:11px 18px;border-radius:4px;background:#1f1f1f;color:#fff;font-weight:600;text-decoration:none}
#getapp.ga a.go,#getapp.ga a.go:hover{background:none;border:0;padding:0;color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px}
`;
document.head.append(css);

/* ===== Self-tests ===== */
const selfTestP=selfTest;
selfTest=function(){
  const out=selfTestP();let r=false;
  try{
    const c=document.createElement('aside');
    c.innerHTML='<p>Text</p><div class="row"><a class="go" href="https://example.com/MicroTwin.exe">Download</a><span>Version</span></div>';
    const first=improve(c),again=improve(c),a=c.querySelectorAll('.ga-store'),go=c.querySelector('a.go');
    r=first&&!again&&a.length===1&&a[0].href.includes('/detail/9P8P10MWD9F4')&&a[0].nextElementSibling===c.querySelector('.row')&&go.href.endsWith('MicroTwin.exe');
  }catch(e){r=false}
  out.push(['Windows popup: the Store comes first, and the direct download is kept',r]);
  return out;
};
}
/* END OF GETAPP.JS */
