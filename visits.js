/* MicroTwin: visits.js
   Daily totals for the website: pages, sources, devices and installs. No names, emails or IDs.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
{
const KEY='AIzaSyDo6bvHoptT-uy34T2aJT6FryMf4M26xBo',BASE='projects/microtwin-9ce7b/databases/(default)/documents';
const HOST='henrywambua254.github.io',MOST=40,UA=navigator.userAgent;
const own=document.currentScript&&document.currentScript.dataset.page;
const box={
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
  drop(k){try{localStorage.removeItem(k)}catch(e){}}
};
const two=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())};
const clean=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20);

const ZONES='KE Africa/Nairobi|UG Africa/Kampala|TZ Africa/Dar_es_Salaam|RW Africa/Kigali|BI Africa/Bujumbura|ET Africa/Addis_Ababa|SO Africa/Mogadishu|SS Africa/Juba|SD Africa/Khartoum|CD Africa/Kinshasa Africa/Lubumbashi|NG Africa/Lagos|GH Africa/Accra|ZA Africa/Johannesburg|ZM Africa/Lusaka|ZW Africa/Harare|MW Africa/Blantyre|MZ Africa/Maputo|BW Africa/Gaborone|NA Africa/Windhoek|AO Africa/Luanda|CM Africa/Douala|SN Africa/Dakar|CI Africa/Abidjan|EG Africa/Cairo|MA Africa/Casablanca|DZ Africa/Algiers|TN Africa/Tunis|MG Indian/Antananarivo|MU Indian/Mauritius|IN Asia/Kolkata Asia/Calcutta|PK Asia/Karachi|BD Asia/Dhaka|LK Asia/Colombo|NP Asia/Kathmandu Asia/Katmandu|CN Asia/Shanghai|JP Asia/Tokyo|KR Asia/Seoul|ID Asia/Jakarta|PH Asia/Manila|VN Asia/Ho_Chi_Minh Asia/Saigon|TH Asia/Bangkok|MY Asia/Kuala_Lumpur|SG Asia/Singapore|AE Asia/Dubai|SA Asia/Riyadh|QA Asia/Qatar|IQ Asia/Baghdad|IR Asia/Tehran|IL Asia/Jerusalem|TR Europe/Istanbul|GB Europe/London|IE Europe/Dublin|DE Europe/Berlin|FR Europe/Paris|ES Europe/Madrid|PT Europe/Lisbon|IT Europe/Rome|NL Europe/Amsterdam|BE Europe/Brussels|CH Europe/Zurich|AT Europe/Vienna|PL Europe/Warsaw|CZ Europe/Prague|HU Europe/Budapest|RO Europe/Bucharest|GR Europe/Athens|SE Europe/Stockholm|NO Europe/Oslo|DK Europe/Copenhagen|FI Europe/Helsinki|UA Europe/Kyiv Europe/Kiev|RU Europe/Moscow|US America/New_York America/Chicago America/Denver America/Los_Angeles America/Phoenix America/Detroit|CA America/Toronto America/Vancouver America/Edmonton America/Winnipeg America/Halifax|MX America/Mexico_City|BR America/Sao_Paulo|AR America/Argentina/Buenos_Aires America/Buenos_Aires|CL America/Santiago|CO America/Bogota|PE America/Lima|AU Australia/Sydney Australia/Melbourne Australia/Brisbane Australia/Perth Australia/Adelaide|NZ Pacific/Auckland';
const countryOf=zone=>{
  for(const row of ZONES.split('|')){const p=row.split(' ');if(p.indexOf(zone,1)>0)return p[0]}
  return 'other';
};
const systemOf=(ua,touch)=>/Android/.test(ua)?'android':/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&touch>1)?'ios'
  :/Windows/.test(ua)?'windows':/CrOS/.test(ua)?'chromebook':/Macintosh/.test(ua)?'mac':/Linux/.test(ua)?'linux':'other';
const browserOf=ua=>/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua)?'inapp':/SamsungBrowser/.test(ua)?'samsung'
  :/Edg(e|A|iOS)?\//.test(ua)?'edge':/OPR\/|OPT\/|Opera/.test(ua)?'opera':/Firefox|FxiOS/.test(ua)?'firefox'
  :/Chrome|CriOS/.test(ua)?'chrome':/Safari/.test(ua)?'safari':'other';
const SITES=[[/whatsapp|^wa\.me$|wl\.co$/,'whatsapp'],[/^mail\.google\.|android\.gm$/,'gmail'],[/(^|\.)google\./,'google'],
  [/(^|\.)bing\.com$/,'bing'],[/duckduckgo/,'duckduckgo'],[/(^|\.)github\.(com|io)$/,'github'],[/(^|\.)microsoft\.com$/,'microsoft'],
  [/facebook|(^|\.)fb\./,'facebook'],[/instagram/,'instagram'],[/^t\.co$|twitter\.|^x\.com$/,'x'],[/youtube|youtu\.be/,'youtube'],
  [/telegram|^t\.me$/,'telegram'],[/linkedin|lnkd\.in/,'linkedin'],[/tiktok/,'tiktok'],[/chatgpt|openai/,'chatgpt'],[/claude\.ai/,'claude']];
/* Returns '' for a link inside MicroTwin. */
const sourceOf=(label,from,ua)=>{
  if(clean(label))return clean(label);
  if(!from)return/Instagram/.test(ua)?'instagram':/FBAN|FBAV/.test(ua)?'facebook':'direct';
  let host='';
  try{host=new URL(from).hostname.toLowerCase()}catch(e){return 'other'}
  if(host===HOST)return '';
  const hit=SITES.find(([r])=>r.test(host));
  return hit?hit[1]:'other';
};
const pageOf=path=>{
  const name=(path.split('/').pop()||'index').replace(/\.html$/,'');
  return {index:'app',home:'home',guide:'guide',about:'about',whatsnew:'whatsnew',privacy:'privacy'}[name]||'';
};

const PAGE=own||pageOf(location.pathname),SYSTEM=systemOf(UA,navigator.maxTouchPoints||0);
const standalone=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const allowed=()=>location.hostname===HOST&&!window.microtwin&&!!PAGE&&!navigator.webdriver
  &&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'
  &&box.get('microtwin-usage')!=='off'&&box.get('microtwin-admin')!=='1'
  &&!/bot|crawl|spider|headless|lighthouse|preview/i.test(UA);

function send(last){
  const day=today(),used=(box.get('microtwin-sends')||'').split(' '),n=used[0]===day?Number(used[1])||0:0;
  if(n>=MOST)return Promise.resolve(false);
  box.set('microtwin-sends',day+' '+(n+1));
  const fields={},ups=[];
  for(const g of Object.keys(last)){
    fields[g]={stringValue:last[g]};
    ups.push({fieldPath:g+'.`'+last[g]+'`',increment:{integerValue:'1'}});
  }
  return fetch('https://firestore.googleapis.com/v1/'+BASE+':commit?key='+KEY,{
    method:'POST',keepalive:true,credentials:'omit',headers:{'Content-Type':'text/plain'},
    body:JSON.stringify({writes:[{update:{name:BASE+'/traffic/'+day,fields:{last:{mapValue:{fields}}}},
      updateMask:{fieldPaths:['last']},updateTransforms:ups}]})
  }).then(r=>r.ok,()=>false);
}

/* Install steps are counted once on each device. */
const steps=new Set((box.get('microtwin-steps')||'').split(',').filter(Boolean));
const keepSteps=()=>box.set('microtwin-steps',[...steps].join(','));
function mark(step,way){
  if(!allowed())return;
  const out={},added=[];
  if(step&&steps.has('seen')&&!steps.has(step)&&(step!=='run'||steps.has('done'))){out.i=step;added.push(step)}
  if(way&&!steps.has(way)){out.w=way;added.push(way)}
  if(!added.length)return;
  added.forEach(k=>steps.add(k));
  keepSteps();
  send(out).then(ok=>{if(!ok){added.forEach(k=>steps.delete(k));keepSteps()}});
}

function view(){
  if(!allowed())return;
  const day=today(),seen=box.get('microtwin-seen');
  if(!box.set('microtwin-seen',day))return;
  const out={p:PAGE,t:'h'+new Date().getHours(),v:seen===day?'more':!seen&&box.get('microtwin-known')!=='1'?'new':'first'};
  if(out.v!=='more'){
    let zone='';
    try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
    out.s=SYSTEM;
    out.b=browserOf(UA);
    out.c=countryOf(zone);
    out.k=/iPad|Tablet/i.test(UA)||(SYSTEM==='android'&&!/Mobile/.test(UA))||(SYSTEM==='ios'&&!/iPhone|iPod/.test(UA))?'tablet'
      :SYSTEM==='android'||SYSTEM==='ios'?'phone':'computer';
  }
  let begun=false;
  try{begun=sessionStorage.getItem('microtwin-from')==='1';sessionStorage.setItem('microtwin-from','1')}catch(e){}
  if(!begun){
    const q=new URLSearchParams(location.search),from=sourceOf(q.get('from')||q.get('utm_source'),document.referrer,UA);
    if(from)out.f=from;
  }
  if(PAGE==='notfound'){
    const from=sourceOf('',document.referrer,'');
    out.x=from===''?'site':from==='direct'?'typed':'other';
  }
  const landed=PAGE==='home'&&!standalone&&!steps.has('seen');
  if(landed){out.i='seen';steps.add('seen');keepSteps()}
  send(out).then(ok=>{
    if(ok)return;
    if(seen===null)box.drop('microtwin-seen');else box.set('microtwin-seen',seen);
    if(landed){steps.delete('seen');keepSteps()}
  });
  if(PAGE==='app'&&SYSTEM==='ios'&&standalone)mark('','iosopened');
}

addEventListener('click',e=>{
  const el=e.target&&e.target.closest?e.target.closest('a,button'):null;
  if(!el)return;
  const href=el.href||'',text=el.textContent.trim();
  if(/apps\.microsoft\.com|^ms-windows-store:/.test(href))mark('press','storepress');
  else if(/github\.com\/henrywambua254\/microtwin\/releases\/(latest|download)/i.test(href)){mark('press','directpress');mark('done')}
  else if(SYSTEM==='ios'&&el.dataset.do==='ios')mark('press','iospress');
  else if(SYSTEM==='android'&&/^(Install|Open in Chrome)/.test(text))mark('press','androidpress');
  else if(PAGE==='app'&&/^(run|step)$/.test(el.dataset.act||''))mark('run');
},true);
addEventListener('appinstalled',()=>{mark('press');mark('done',SYSTEM==='android'?'androiddone':'computerdone')});

if(document.prerendering)document.addEventListener('prerenderingchange',view,{once:true});
else view();

if(typeof selfTest==='function'){
  const selfTestV=selfTest;
  selfTest=function(){
    const r=selfTestV();
    r.push(['Website totals sort visits correctly',countryOf('Africa/Nairobi')==='KE'&&countryOf('Mars/Base')==='other'
      &&sourceOf('','https://www.google.com/','')==='google'&&sourceOf('','https://'+HOST+'/microtwin/','')===''
      &&sourceOf('SPH 2411','','')==='sph2411'&&sourceOf('','','')==='direct'
      &&systemOf('Mozilla/5.0 (Linux; Android 14)',5)==='android'&&browserOf('Chrome/130 Safari/537 Edg/130')==='edge'
      &&pageOf('/microtwin/')==='app'&&pageOf('/microtwin/home')==='home']);
    return r;
  };
}
}
/* END OF VISITS.JS */
