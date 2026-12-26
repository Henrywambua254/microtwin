'use strict';
/* MicroTwin website check. Copyright (c) 2026 Henry Wambua. MIT licence.
   Opens the site as a phone and as a computer, runs the self-test and looks for script errors.
   It is started by .github/workflows/check.yml after every change. */
const http=require('http'),fs=require('fs'),path=require('path');
const{chromium}=require('playwright');

const ROOT=path.resolve(__dirname,'..'),BASE='/microtwin/';
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.ico':'image/x-icon'};
const isFile=f=>{try{return fs.statSync(f).isFile()}catch(e){return false}};

/* A small web server for the files in this repository, at the same path as the real site */
const server=http.createServer((req,res)=>{
  let p='';try{p=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch(e){}
  let f=p.startsWith(BASE)?path.join(ROOT,p.slice(BASE.length)||'index.html'):'';
  if(f&&!f.startsWith(ROOT+path.sep))f='';
  if(f&&!isFile(f))f=isFile(f+'.html')?f+'.html':'';
  if(!f){res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');return}
  res.writeHead(200,{'Content-Type':TYPES[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(f).pipe(res);
});

const VIEWS=[
  {name:'Phone',size:'360 x 740',phone:true,opt:{viewport:{width:360,height:740},deviceScaleFactor:2,isMobile:true,hasTouch:true,
    userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'}},
  {name:'Computer',size:'1366 x 768',phone:false,opt:{viewport:{width:1366,height:768}}}
];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const within=(ms,p,what)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error(what+' took too long')),ms))]);
const first=e=>String((e&&e.message)||e).split('\n')[0];
/* The check runs without internet, so these are expected */
const NET=/Failed to fetch|NetworkError|Load failed|dynamically imported module|ERR_/i;

async function context(browser,opt,site){
  const ctx=await browser.newContext({...opt,serviceWorkers:'block',locale:'en-GB'});
  /* No tutorial, and nothing is added to the usage totals */
  await ctx.addInitScript(()=>{try{
    if(!localStorage.getItem('microtwin2'))localStorage.setItem('microtwin2',JSON.stringify({seen:true}));
    localStorage.setItem('microtwin-usage','off');localStorage.setItem('microtwin-admin','1');
  }catch(e){}});
  await ctx.route('**/*',r=>r.request().url().startsWith(site)?r.continue():r.abort());
  return ctx;
}
function watch(page,site,bad,notes){
  page.on('dialog',d=>{d.dismiss().catch(()=>{})});
  page.on('pageerror',e=>{const m=first(e);(NET.test(m)?notes:bad).push('Script error: '+m)});
  page.on('response',r=>{
    if(!r.url().startsWith(site)||r.status()<400)return;
    const name=r.url().slice(site.length).split('?')[0]||'index.html';
    (/\.(js|html)$/.test(name)?bad:notes).push('File not found: '+name);
  });
}
const introOpen=page=>page.evaluate(()=>{const e=document.querySelector('#intro');return !!e&&e.style.display!=='none'});

async function view(browser,v,site){
  const ok=[],bad=[],notes=[];
  const ctx=await context(browser,v.opt,site),page=await ctx.newPage();
  watch(page,site,bad,notes);
  try{
    await page.goto(site,{waitUntil:'load',timeout:60000});
    /* Script tags */
    const src=(await page.evaluate(()=>[...document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')))).filter(s=>!/^https?:/.test(s));
    const vers=[...new Set(src.map(s=>(/\?v=(\d+)$/.exec(s)||[])[1]||'none'))];
    if(src.length<20)bad.push(`Only ${src.length} script tags were found in index.html`);
    else if(vers.length!==1||vers[0]==='none')bad.push('The script tags do not all have the same version number: '+vers.join(', '));
    else ok.push(`${src.length} scripts, all at version ${vers[0]}`);
    /* Opening screen */
    await sleep(500);
    for(let i=0;i<40&&await introOpen(page);i++){await page.keyboard.press('Escape');await sleep(400)}
    if(await introOpen(page))bad.push('The opening screen did not close');else ok.push('The opening screen closes');
    await sleep(1200);
    await page.screenshot({path:`check-${v.name.toLowerCase()}.png`});
    /* Layout */
    const lay=await page.evaluate(()=>({ph:document.body.classList.contains('ph'),wide:document.documentElement.scrollWidth-window.innerWidth}));
    if(lay.ph!==v.phone)bad.push(v.phone?'The phone layout did not turn on':'The phone layout turned on by mistake');
    else ok.push(v.phone?'The phone layout is on':'The computer layout is on');
    if(v.phone&&lay.wide>1)bad.push(`The page is ${lay.wide} pixels wider than the screen`);
    /* Self-test */
    const res=await within(300000,page.evaluate(async()=>{
      if(typeof selfTest!=='function')return null;
      const r=await selfTest();
      return r.map(x=>[String(x[0]),!!x[1]]);
    }),'The self-test');
    if(!res)bad.push('The self-test is missing');
    else{
      const failed=res.filter(x=>!x[1]);
      for(const x of failed)bad.push('Self-test failed: '+x[0]);
      if(res.length<200)bad.push(`Only ${res.length} self-tests ran`);
      else if(!failed.length)ok.push(`Self-test: all ${res.length} passed`);
    }
    /* The guide inside the app */
    if(!await page.evaluate(()=>typeof ACT==='object'&&typeof ACT.guide==='function'))bad.push('The guide cannot be opened from inside the app');
    else{
      await page.evaluate(()=>{ACT.guide()});
      const g=page.frameLocator('#guidebox iframe');
      const up=await g.locator('#start h1').waitFor({state:'visible',timeout:30000}).then(()=>true,()=>false);
      const n=up?await g.locator('.tabs a').count():0;
      if(up&&n===8)ok.push('The guide opens inside the app');else bad.push('The guide did not open inside the app');
      await page.evaluate(()=>{const d=document.querySelector('#guidebox');if(d&&d.open)d.close()});
    }
    await sleep(500);
  }catch(e){bad.push('The check could not finish: '+first(e))}
  await ctx.close();
  return{title:`${v.name} (${v.size})`,ok,bad,notes};
}

async function pages(browser,site){
  const ok=[],bad=[],notes=[];
  const ctx=await context(browser,{viewport:{width:1366,height:768}},site),page=await ctx.newPage();
  watch(page,site,bad,notes);
  try{
    let r=await page.goto(site+'guide',{waitUntil:'load',timeout:60000});
    if(r&&r.status()===200&&await page.locator('.tabs a').count()===8)ok.push('The guide page opens with its 8 tabs');else bad.push('The guide page did not open properly');
    r=await page.goto(site+'privacy.html',{waitUntil:'load',timeout:60000});
    if(r&&r.status()===200&&await page.evaluate(()=>document.body.innerText.length)>300)ok.push('The privacy page opens');else bad.push('The privacy page did not open properly');
    await sleep(300);
  }catch(e){bad.push('The check could not finish: '+first(e))}
  await ctx.close();
  return{title:'Other pages',ok,bad,notes};
}

(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const site=`http://127.0.0.1:${server.address().port}${BASE}`;
  const browser=await chromium.launch();
  const parts=[];
  for(const v of VIEWS)parts.push(await view(browser,v,site));
  parts.push(await pages(browser,site));
  await browser.close();server.close();
  let failed=0;const md=['## MicroTwin website check',''];
  for(const p of parts){
    console.log('\n'+p.title);md.push('### '+p.title,'');
    for(const t of p.ok){console.log('  OK    '+t);md.push('- OK: '+t)}
    for(const t of new Set(p.bad)){failed++;console.log('  FAIL  '+t);md.push('- **FAIL: '+t+'**')}
    for(const t of new Set(p.notes)){console.log('  note  '+t);md.push('- Note, ignored because the check runs without internet: '+t)}
    md.push('');
  }
  const end=failed?`${failed} problem${failed===1?'':'s'} found. The website may be broken for users.`:'Everything passed.';
  console.log('\n'+end);md.push('**'+end+'**');
  if(process.env.GITHUB_STEP_SUMMARY)try{fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,md.join('\n')+'\n')}catch(e){}
  process.exit(failed?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
