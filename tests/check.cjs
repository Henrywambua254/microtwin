/* MicroTwin: tests/check.cjs
   Opens MicroTwin as a phone and as a computer, then uses it like a student.
   Copyright (c) 2026 Henry Wambua. MIT License. */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const{chromium}=require('playwright');

/* Raise these when self-tests are added. A lower count means a file was lost. */
const EXPECT={Phone:312,Computer:307};
const SCRIPTS=41;

const ROOT=path.resolve(__dirname,'..'),BASE='/microtwin/';
const NET=/Failed to fetch|NetworkError|Load failed|dynamically imported module|ERR_/i;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};

const VIEWS=[
  {name:'Phone',size:'360 x 740',options:{viewport:{width:360,height:740},deviceScaleFactor:2,isMobile:true,hasTouch:true,
    userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'}},
  {name:'Computer',size:'1366 x 768',options:{viewport:{width:1366,height:768}}}
];

const lines=(...a)=>a.map(t=>/^\w+:/.test(t)?t:'        '+t).join('\n');
const PROGRAMS={
  z80:{name:'Z80',
    wrong:lines('LD A,05H','LODE B,05H','HALT'),
    loop:lines('LD A,00H','LD B,11H','LD C,05H','AGAIN: ADC A,B','DEC C','JP NZ,AGAIN','HALT'),
    own:lines('LD A,00H','LD (0000H),A','HALT'),
    stack:lines('LD B,05H','PUSH BC','POP BC','HALT')},
  i8085:{name:'8085',
    wrong:lines('MVI A,05H','LODE B,05H','HLT'),
    loop:lines('MVI A,00H','MVI B,11H','MVI C,05H','AGAIN: ADC B','DCR C','JNZ AGAIN','HLT'),
    own:lines('MVI A,00H','STA 0000H','HLT'),
    stack:lines('MVI B,05H','PUSH B','POP B','HLT')}
};

/* ---------- A small copy of the website ---------- */
const isFile=f=>{try{return fs.statSync(f).isFile()}catch(e){return false}};
const server=http.createServer((q,s)=>{
  let p='',f='';
  try{p=decodeURIComponent(new URL(q.url,'http://localhost').pathname)}catch(e){}
  if(p.startsWith(BASE)){
    f=path.join(ROOT,p.slice(BASE.length)||'index.html');
    if(!f.startsWith(ROOT+path.sep))f='';
  }
  if(f&&!isFile(f))f=isFile(f+'.html')?f+'.html':'';
  if(!f){s.writeHead(404);s.end();return}
  s.writeHead(200,{'content-type':TYPES[path.extname(f).toLowerCase()]||'application/octet-stream'});
  fs.createReadStream(f).pipe(s);
});

/* ---------- Report ---------- */
const md=['# MicroTwin website check'];
let failed=0;
const title=t=>{md.push('','## '+t,'');console.log('\n'+t)};
const say=(ok,text)=>{
  if(!ok)failed++;
  const t=`${ok?'OK':'FAIL'}: ${text}`;
  md.push('* '+t);console.log('  '+t);
};

/* ---------- Things a student does ---------- */
const introOpen=page=>page.evaluate(()=>{
  const e=document.getElementById('intro');
  return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;
});
const closeIntro=async page=>{
  await sleep(500);
  for(let i=0;i<40&&await introOpen(page);i++){await page.keyboard.press('Escape');await sleep(400)}
  return !await introOpen(page);
};
const press=(page,act)=>page.evaluate(a=>{
  const b=[...document.querySelectorAll('[data-act]')]
    .find(x=>x.dataset.act===a&&!x.disabled&&x.getClientRects().length>0);
  if(b)b.click();
  return !!b;
},act);
const type=async(page,id,code)=>{
  await page.evaluate(q=>{
    if(app.id!==q.id)ACT.chip(q.id);
    ta.value=q.code;
    ta.dispatchEvent(new Event('input',{bubbles:true}));
  },{id,code});
  await sleep(800);
};
const until=(page,fn)=>page.waitForFunction(fn,null,{timeout:20000}).then(()=>true,()=>false);
const state=page=>page.evaluate(()=>({n:cpu.s.N,a:cpu.s.A,halted:!!cpu.s.halted,
  green:parseFloat(document.getElementById('tlr').style.getPropertyValue('--a'))||0}));

const student=async(page,id)=>{
  const P=PROGRAMS[id],n=P.name;

  await type(page,id,P.wrong);
  let ran=await press(page,'run');
  const popup=await until(page,()=>{const d=document.getElementById('note');return !!d&&d.open});
  const text=popup?await page.evaluate(()=>document.getElementById('note').textContent):'';
  say(ran&&popup&&/line 2/i.test(text),`${n}: Run with a mistake shows a message that names line 2`);
  await page.evaluate(()=>{const d=document.getElementById('note');if(d&&d.open)d.close()});

  await type(page,id,P.loop);
  const got=[];
  let pressed=true;
  for(const b of['step','step','step','back']){
    pressed=await press(page,b)&&pressed;
    await sleep(300);
    got.push(await state(page));
  }
  say(pressed&&got[0].n===1&&got[2].n===3&&got[3].n===2,`${n}: Step and Back move one instruction at a time`);
  say(got[2].green>got[0].green&&got[3].green<got[2].green,`${n}: the green on the timeline moves forward and back`);

  ran=await press(page,'run');
  const done=await until(page,()=>cpu.s.halted&&!app.run);
  const end=await state(page);
  say(ran&&done&&end.a===0x55&&end.n===19,`${n}: Run reaches the end with A = 55H`);
  say(end.green===1,`${n}: the timeline is full at the end`);
     const tip=await page.evaluate(()=>{
    const e=document.getElementById('stmsg');
    return e.textContent.includes('Tip: line 4 uses the carry')&&e.className!=='bad';
  });
  say(tip,`${n}: the carry note is a calm tip`);
  const chart=await page.evaluate(()=>flowchart(app.asm));
  say(chart.includes('C = 0?')&&chart.includes('A \u2190 A + B + carry'),`${n}: the flowchart follows the textbook`);

  await type(page,id,P.own);
  ran=await press(page,'run');
  await until(page,()=>!app.run&&cpu.s.N>0);
  const paused=await page.evaluate(()=>document.body.textContent.includes('Paused at line 2.'));
  const again=await press(page,'run');
  const finished=await until(page,()=>cpu.s.halted&&!app.run);
  say(ran&&paused&&again&&finished,`${n}: a serious warning says where it paused, and Run continues`);

  await type(page,id,P.stack);
  ran=await press(page,'run');
  say(ran&&await until(page,()=>cpu.s.halted&&!app.run),`${n}: a harmless stack warning does not stop Run`);
   
  /* A program with no HALT */
  const z=id==='z80',word=z?'HALT':'HLT';
  await type(page,id,z?lines('LD A,05H','INC A'):lines('MVI A,05H','INR A'));
  ran=await press(page,'run');
  const warned=await until(page,()=>['note','dlg'].some(q=>{
    const d=document.getElementById(q);
    return !!d&&d.open&&d.textContent.includes('past its end');
  }));
  say(ran&&warned,`${n}: a program with no ${word} shows a clear warning`);
  const added=await clickText(page,'Add '+word);
  await sleep(1000);
  await press(page,'run');
  say(added&&await until(page,()=>cpu.s.halted&&!app.run),`${n}: the Add ${word} button fixes it`);

  /* A program that needs the Lab */
  await page.evaluate(()=>{
    app.cfg.ppi=false;
    app.devs.splice(0,app.devs.length,{t:'leds',p:0},{t:'switches',p:1});
    buildLab();
  });
  await type(page,id,z?lines('LD A,90H','OUT (03H),A','J1: IN A,(00H)','OUT (01H),A','JP J1')
    :lines('MVI A,90H','OUT 03H','J1: IN 00H','OUT 01H','JMP J1'));
  await press(page,'run');
  const hinted=await until(page,()=>{const h=document.getElementById('hint');return !!h&&!h.hidden&&h.textContent.includes('8255')});
  say(hinted,`${n}: a program that needs the Lab gives a hint`);
  await page.evaluate(()=>{ACT.labsetup()});
  await sleep(500);
  const ready=await page.evaluate(()=>{
    const ok=app.cfg.ppi&&!app.run&&app.devs.some(d=>d.t==='switches'&&d.p===0)&&app.devs.some(d=>d.t==='leds'&&d.p===1);
    SET.swnum('20',null,String(app.devs.findIndex(d=>d.t==='switches'&&d.p===0)));
    ACT.ws('code');
    return ok;
  });
  await press(page,'run');
  const lit=await until(page,()=>cpu.ports[1]===20);
  await page.evaluate(()=>{pause()});
  say(ready&&lit,`${n}: Set it up connects the Lab, and the switches reach the LEDs`);

  /* The picture inside the CPU */
  await type(page,id,P.loop);
  const drawn=await page.evaluate(()=>{
    ACT.ws('cpu');
    const e=document.getElementById('path');
    return !!e.querySelector('svg.mv')&&e.textContent.includes('Press Step');
  });
  say(drawn,`${n}: Data movement is there before the first step`);
  await page.evaluate(()=>{ACT.step()});
  await sleep(600);
  const moved=await page.evaluate(()=>{
    const e=document.getElementById('path');
    return !!e.querySelector('svg.mv')&&e.textContent.includes('Fetch opcode')&&!/undefined|NaN/.test(e.textContent);
  });
  say(moved,`${n}: Data movement shows the step`);
   
  /* The circuit board and Bit view */
  await type(page,id,z?lines('LD A,05H','INC A','OUT (01H),A','HALT'):lines('MVI A,05H','INR A','OUT 01H','HLT'));
  await page.evaluate(()=>{ACT.ws('cpu');ACT.mvtab('board');ACT.step()});
  await sleep(500);
  await page.evaluate(()=>{ACT.step()});
  await sleep(300);
  const bits=await page.evaluate(()=>document.getElementById('bitv').textContent);
  say(bits.includes('05H + 1 = 06H'),`${n}: Bit view shows an increment`);
  await page.evaluate(()=>{ACT.step();ACT.mvgo(2)});
  await sleep(500);
  const board=await page.evaluate(()=>{
    const c=document.getElementById('bdc'),t=document.getElementById('board').textContent;
    return c.width>100&&c.height>100&&t.includes('to port 01H')&&t.includes('Address goes out')&&!/undefined|NaN/.test(t);
  });
  say(board,`${n}: the board shows a byte going to a port`);
  await page.evaluate(()=>{ACT.bdf();ACT.bdx();ACT.bdbig()});
  await sleep(300);
  await page.evaluate(()=>{ACT.bdbig();ACT.bdx();ACT.bdf();ACT.mvtab('simple')});
  await page.evaluate(()=>{pause();ACT.ws('code')});
};

/* On a phone, Compare opens from the Menu */
const clickText=(page,t)=>page.evaluate(q=>{
  const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim().startsWith(q));
  if(b)b.click();
  return !!b;
},t);
const openCompare=async page=>{
  await page.evaluate(()=>{const b=document.getElementById('mmenu');if(b)b.click()});
  await sleep(400);
  if(await clickText(page,'Compare both CPUs'))return true;
  await clickText(page,'More');
  await sleep(400);
  return clickText(page,'Compare both CPUs');
};
/* ---------- One screen size ---------- */
const newContext=async(browser,origin,options)=>{
  const c=await browser.newContext(options);
  await c.route(u=>/^https?:$/.test(u.protocol)&&u.origin!==origin,r=>r.abort());
  return c;
};

const checkView=async(browser,origin,v)=>{
  title(`${v.name} (${v.size})`);
  const context=await newContext(browser,origin,v.options);
  const page=await context.newPage(),errors=new Set();
  page.on('dialog',d=>d.dismiss().catch(()=>{}));
  page.on('pageerror',e=>{const m=String(e&&e.message||e);if(!NET.test(m))errors.add('Script error: '+m)});
  page.on('response',r=>{
    if(r.status()>=400&&r.url().startsWith(origin)&&/\.(js|html)(\?|$)/.test(r.url()))
      errors.add('Missing file: '+r.url().slice(origin.length));
  });
  try{
    await page.goto(origin+BASE,{waitUntil:'load',timeout:60000});
    const tags=await page.evaluate(()=>[...document.querySelectorAll('script[src]')]
      .map(s=>(s.getAttribute('src').match(/\?v=(\d+)$/)||[])[1]||'none'));
    const versions=[...new Set(tags)];
    say(tags.length>=SCRIPTS&&versions.length===1&&versions[0]!=='none',
      `${tags.length} scripts, version ${versions.join(' and ')}`);
      const ready=await page.waitForFunction(()=>{
      const b=document.querySelector('#intro .sp-go');
      return !!b&&b.classList.contains('on');
    },null,{timeout:20000}).then(()=>true,()=>false);
    const fact=await page.evaluate(()=>{
      const e=document.querySelector('#intro .sp-fact span');
      return !!e&&e.textContent.length>10&&document.querySelector('#intro .sp').scrollWidth<=innerWidth;
    });
    say(ready&&fact,'The opening shows Start and a fun fact');
    await page.screenshot({path:`check-opening-${v.name.toLowerCase()}.png`}).catch(()=>{});
    if(ready)await page.evaluate(()=>{document.querySelector('#intro .sp-go').click()});
    await sleep(2500);
    say(ready&&!await introOpen(page),'Start opens the app');
    say(await closeIntro(page),'The opening screen closes');

    const phone=v.name==='Phone';
    const layout=await page.evaluate(()=>({ph:document.body.classList.contains('ph'),
      wide:document.documentElement.scrollWidth>innerWidth+1}));
    say(layout.ph===phone&&!(phone&&layout.wide),`The ${v.name.toLowerCase()} layout is on`);

    const tests=await page.evaluate(()=>selfTest().map(t=>[String(t[0]),!!t[1]]));
    const wrong=tests.filter(t=>!t[1]).map(t=>t[0]);
    say(!wrong.length,wrong.length?'Self-test failed: '+wrong.join('; '):`Self-test: all ${tests.length} passed`);
    say(tests.length>=EXPECT[v.name],`Self-test count is ${tests.length}, and at least ${EXPECT[v.name]} are expected`);

    await page.evaluate(()=>{ACT.guide()});
    const g=page.frameLocator('#guidebox iframe');
    const heading=await g.locator('#start h1').waitFor({state:'visible',timeout:20000}).then(()=>true,()=>false);
    say(heading&&await g.locator('.tabs a').count()===8,'The guide opens inside the app');
    await page.evaluate(()=>{
      const d=document.getElementById('guidebox');
      if(d&&d.open)d.close();
      /* End the first-visit tutorial, as a student would */
      const b=[...document.querySelectorAll('#tour button')].find(x=>/skip|close|end/i.test(x.textContent));
      if(b)b.click();
    });

    for(const id of['z80','i8085'])await student(page,id);

    for(const w of['cpu','lab','learn','cmp','code']){
      const ok=w==='cmp'&&phone?await openCompare(page):await press(page,'ws:'+w);
      await sleep(400);
      say(ok&&await page.evaluate(q=>app.ws===q,w),`The ${{cpu:'Inside CPU',lab:'Lab',learn:'Learn',cmp:'Compare',code:'Code'}[w]} tab opens`);
      if(w!=='lab')continue;
      const lab=await page.evaluate(()=>{
        const s=document.getElementById('newdev');
        if(!s)return{kinds:0,added:0};
        const kinds=[...s.options].map(o=>o.value).filter(Boolean),n=app.devs.length;
        for(const k of kinds){document.getElementById('newdev').value=k;ACT.devadd()}
        return{kinds:kinds.length,added:app.devs.length-n};
      });
      await sleep(400);
      say(lab.added>0,`Lab: ${lab.added} of ${lab.kinds} kinds of device were added`);
    }

    await page.evaluate(()=>{ACT.account()});
    await sleep(1000);
    const account=await page.evaluate(()=>{
      const d=document.getElementById('dlg');
      const r={open:!!d&&d.open,form:!!document.querySelector('#dlg #af'),link:!!document.querySelector('#dlg .privacy-link')};
      if(d&&d.open)d.close();
      return r;
    });
    say(account.open&&account.form&&account.link,'The sign-in window opens with its privacy link');
  }catch(e){
    say(false,'The check could not finish: '+String(e.message||e).split('\n')[0]);
  }
  await page.screenshot({path:`check-${v.name.toLowerCase()}.png`}).catch(()=>{});
  if(errors.size)for(const m of errors)say(false,m);
  else say(true,'No script errors');
  await context.close();
};

/* ---------- Other pages ---------- */
const checkPages=async(browser,origin)=>{
  title('Other pages');
  const context=await newContext(browser,origin,{});
  try{
    const page=await context.newPage();
    await page.goto(origin+BASE+'guide',{waitUntil:'load',timeout:60000});
    say(await page.locator('.tabs a').count()===8,'The guide page opens with its 8 tabs');
    await page.goto(origin+BASE+'privacy.html',{waitUntil:'load',timeout:60000});
    say(await page.locator('h1').count()>0,'The privacy page opens');
  }catch(e){
    say(false,'A page could not be opened: '+String(e.message||e).split('\n')[0]);
  }
  await context.close();

  const broken=await newContext(browser,origin,{});
  try{
    const page=await broken.newPage();
    await page.route(u=>u.pathname.endsWith('/getapp.js'),
      r=>r.fulfill({contentType:'text/javascript',body:"throw new Error('check')"}));
    await page.goto(origin+BASE,{waitUntil:'load',timeout:60000});
    const told=await page.waitForSelector('#partload',{state:'attached',timeout:10000}).then(()=>true,()=>false);
    say(told,'A script that stops half-way is reported to the student');
  }catch(e){
    say(false,'The broken script test could not finish: '+String(e.message||e).split('\n')[0]);
  }
  await broken.close();
   
  const quiet=await newContext(browser,origin,{reducedMotion:'reduce'});
  try{
    const page=await quiet.newPage();
    await page.goto(origin+BASE,{waitUntil:'load',timeout:60000});
    const on=()=>{const b=document.querySelector('#intro .sp-go');return !!b&&b.classList.contains('on')};
    const early=await page.evaluate(on);
    const later=await page.waitForFunction(on,null,{timeout:20000}).then(()=>true,()=>false);
    say(!early&&later,'The opening plays on a device with animations turned off');
  }catch(e){
    say(false,'The opening test could not finish: '+String(e.message||e).split('\n')[0]);
  }
  await quiet.close();
};

(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch();
  for(const v of VIEWS)await checkView(browser,origin,v);
  await checkPages(browser,origin);
  await browser.close();
  md.push('',failed?`${failed} problem${failed>1?'s':''} found. This version should not be published.`:'Everything passed.');
  console.log('\n'+md[md.length-1]);
  if(process.env.GITHUB_STEP_SUMMARY)try{fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,md.join('\n')+'\n')}catch(e){}
  process.exit(failed?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
