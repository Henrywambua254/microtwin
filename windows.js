'use strict';
/* MicroTwin Windows features. Copyright (c) 2026 Henry Wambua. MIT licence. */
{
const DESKTOP=!!(window.microtwin&&window.microtwin.signIn),IN_APP=!!window.microtwin;
const ME='<a class="me" href="https://github.com/Henrywambua254" target="_blank" rel="noopener">Henry Wambua</a>';
const RELEASES='https://github.com/henrywambua254/microtwin/releases/latest';
const css=document.createElement('style');
css.textContent=`
a.me{color:inherit;text-decoration:underline;text-underline-offset:3px}a.me:hover{color:#2b6cb0}
[data-theme=dark] a.me:hover{color:#8cc4f5}
#getapp{position:fixed;left:14px;bottom:42px;z-index:15;width:min(330px,calc(100vw - 28px));background:var(--menu);color:var(--ink);border:1px solid var(--edge);border-left:5px solid #7d9a6c;border-radius:4px;box-shadow:0 6px 22px #0004;padding:13px 14px}
#getapp h2{font-size:15px;font-weight:600;margin:0 34px 4px 0}
#getapp p{margin:0 0 10px;line-height:1.45}
#getapp .x{position:absolute;top:5px;right:5px;width:32px;height:32px;padding:0;border:0;background:none;font-size:20px;line-height:1}
#getapp .x:hover{background:var(--hover)}
#getapp a.go{display:inline-block;background:var(--sel);color:var(--ink);border:1px solid var(--edge);border-radius:3px;padding:6px 16px;font-weight:600;text-decoration:none}
#getapp a.go:hover{filter:brightness(1.06)}
#getapp .row{gap:12px}`;
document.head.append(css);

/* ===== Name links ===== */
$('#by').innerHTML='by '+ME;
const dialogW=dialog;
dialog=function(h){dialogW(h.replace('Created by Henry Wambua.',`Created by ${ME}.`))};
const introW=intro;
intro=function(done){
  introW(done);const b=$('#intro .byl');if(!b)return;
  b.innerHTML='by '+ME;b.querySelector('a').addEventListener('click',e=>e.stopPropagation());
};

/* ===== Popup on the website, Windows only ===== */
const onWindows=()=>{const p=navigator.userAgentData&&navigator.userAgentData.platform;return p?p==='Windows':/Windows NT/.test(navigator.userAgent)};
const wanted=()=>!IN_APP&&/^https?:$/.test(location.protocol)&&onWindows()&&!matchMedia('(display-mode:standalone)').matches;
async function release(){
  try{
    const r=await fetch('https://api.github.com/repos/henrywambua254/microtwin/releases/latest');
    if(r.status===404)return null;if(!r.ok)throw 0;
    const j=await r.json(),a=(j.assets||[]).find(x=>/\.exe$/i.test(x.name)&&String(x.browser_download_url).startsWith('https://github.com/'));
    return a?{url:a.browser_download_url,note:`Version ${String(j.tag_name).replace(/^v/,'')}, ${Math.round(a.size/1048576)} MB`}:null;
  }catch(e){return{url:RELEASES,note:'Opens the download page'}}
}
function showCard(r){
  if($('#getapp'))return;
  const c=document.createElement('aside');c.id='getapp';c.setAttribute('aria-label','MicroTwin for Windows');
  c.innerHTML=`<button type="button" class="x" aria-label="Close">&times;</button><h2>MicroTwin for Windows</h2><p>Install it once and use it without internet. You can still sign in to keep your progress.</p><div class="row"><a class="go" href="${esc(r.url)}" ${r.url===RELEASES?'target="_blank" rel="noopener"':''}>Download</a><span class="dim">${esc(r.note)}</span></div>`;
  c.querySelector('.x').onclick=()=>c.remove();
  c.querySelector('.go').addEventListener('click',()=>{c.querySelector('p').textContent='When the download finishes, open it. If Windows shows a warning, choose More info, then Run anyway.'});
  document.body.append(c);
  if(motion())c.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
}
if(wanted())addEventListener('load',()=>{
  const t=setInterval(()=>{
    if($('#intro').style.display!=='none'||tour>=0||$('#dlg').open)return;
    clearInterval(t);release().then(r=>{if(r)showCard(r)});
  },500);
});

/* ===== Accounts in the Windows app ===== */
if(DESKTOP&&FIREBASE.apiKey){
  stay=true;
  const WHY={timeout:'Sign-in took too long. Try again.',browser:'Your browser could not be opened.',server:'Sign-in could not start. Try again.'};
  const signedIn=()=>dialog(`<h3>Your account</h3><p>${esc(user.email||user.displayName||'')}</p><p>${Object.keys(more.les).length} lessons, ${Object.keys(more.chal).length} challenges, ${liveFiles().length} programs</p><p id="amsg" role="status">${esc(syncText)}</p><div class="row"><button data-act="accsync">Sync now</button><button data-act="files">My programs</button><button data-act="accout">Sign out</button><button data-act="accdel">Delete account</button></div>`);
  ACT.account=async()=>{
    if(user){signedIn();return}
    dialog(`<h3>Sign in or create an account</h3><p>Your course progress and saved programs will be the same here and on the website. You do not need an account to use MicroTwin.</p>
    <p><button data-act="accgoogle" class="ab" disabled style="font-weight:600;background:var(--sel)">Continue with Google in your browser</button> <button id="astop" data-act="accstop" hidden>Cancel</button></p>
    <p class="dim">Or use an email and password here:</p>
    <form id="af" style="display:grid;grid-template-columns:90px 1fr;gap:6px;max-width:380px"><label for="ae">Email</label><input id="ae" type="email" autocomplete="email" required><label for="ap">Password</label><input id="ap" type="password" autocomplete="current-password"><span></span><div class="row"><button class="ab" disabled>Sign in</button><button type="button" data-act="accnew" class="ab" disabled>Create account</button></div></form>
    <p style="margin-top:8px"><button data-act="accreset" class="ab" disabled>Email me a password reset</button></p><p id="amsg" role="status">Connecting...</p>
    <p class="dim">You stay signed in on this computer until you sign out. Your email, progress, saved programs and lab report details are stored in Firebase. Henry Wambua, who runs MicroTwin, can access them. You can delete your account at any time.</p>`);
    $('#af').onsubmit=e=>{e.preventDefault();mail('signInWithEmailAndPassword')};
    try{await connect();await keep();if(user)return;$$('.ab').forEach(b=>{b.disabled=false});say2('')}
    catch(e){say2('Could not connect. Check your internet, or keep working as a guest.',true)}
  };
  const waiting=on=>{const c=$('#astop');if(c)c.hidden=!on;$$('.ab').forEach(b=>{b.disabled=on})};
  ACT.accgoogle=async()=>{
    waiting(true);say2('Finish signing in with your browser. This window will update by itself.');
    let r;try{r=await window.microtwin.signIn()}catch(e){r={error:'server'}}
    waiting(false);
    if(!r||r.cancelled){say2('Sign-in was cancelled.');return}
    if(!r.idToken){say2(WHY[r.error]||'Sign-in did not finish. Try again.',true);return}
    await enter(()=>fb.b.signInWithCredential(fb.auth,fb.b.GoogleAuthProvider.credential(r.idToken)));
  };
  ACT.accstop=()=>window.microtwin.cancelSignIn();
  $('#dlg').addEventListener('close',()=>window.microtwin.cancelSignIn());
  if(flag(localStorage))connect().catch(()=>status('You are offline, so your account is not connected.'));
}

/* ===== Tests ===== */
const selfTestW=selfTest;
selfTest=function(){
  const out=selfTestW(),a=$('#by a');
  out.push(['Your name links to GitHub',!!a&&a.href==='https://github.com/Henrywambua254']);
  out.push(['Download popup never shows in the Windows app',!IN_APP||!wanted()]);
  if(IN_APP)out.push(['Windows app: browser sign-in is available',DESKTOP]);
  return out;
};
}
