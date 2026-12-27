'use strict';
/* MicroTwin accounts 0.4. Copyright (c) 2026 Henry Wambua. MIT licence. */
const FIREBASE={
  apiKey:'AIzaSyDo6bvHoptT-uy34T2aJT6FryMf4M26xBo',
  authDomain:'microtwin-9ce7b.firebaseapp.com',
  projectId:'microtwin-9ce7b',
  appId:'1:527525259760:web:bf4bee2d0c3209c90cd535'
};
const FB_VERSION='12.19.0';

let fb=null,user=null,syncTimer=0,explicit=false,syncText='',stay=false;
const flag=(s,v)=>{try{if(v===undefined)return s.getItem('microtwin-acc')==='1';if(v)s.setItem('microtwin-acc','1');else s.removeItem('microtwin-acc')}catch(e){}return false};
$('#by').insertAdjacentHTML('beforebegin','<button id="bAcc" data-act="account" style="margin-left:auto">Guest</button>');
$('#by').style.marginLeft='10px';
function label(){$('#bAcc').textContent=user?(user.displayName||user.email||'Account'):'Guest: sign in'}
label();

async function connect(){
  if(fb)return fb;
  const u=`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-`;
  const[a,b,c]=await Promise.all([import(u+'app.js'),import(u+'auth.js'),import(u+'firestore-lite.js')]);
  if(fb)return fb;
  const site=a.initializeApp(FIREBASE);
  fb={b,c,auth:b.getAuth(site),db:c.getFirestore(site)};
  b.onAuthStateChanged(fb.auth,onUser);
  return fb;
}
const REASON={
  'auth/invalid-credential':'The email or password is not correct.',
  'auth/email-already-in-use':'This email cannot be used to create an account. Try signing in, or reset your password.',
  'auth/weak-password':'Use a password of at least 6 characters.',
  'auth/invalid-email':'Enter a valid email address.',
  'auth/missing-password':'Enter your password.',
  'auth/popup-closed-by-user':'The Google window was closed.',
  'auth/popup-blocked':'Your browser blocked the Google window. Allow pop-ups and try again.',
  'auth/network-request-failed':'There is no connection. You can keep working as a guest.',
  'auth/too-many-requests':'Too many attempts. Wait a few minutes and try again.',
  'auth/unauthorized-domain':'This website address has not been added in Firebase.',
  'auth/operation-not-allowed':'This sign-in method is not turned on in Firebase.',
  'permission-denied':'Firebase refused access. Check the database rules.'
};
const reason=e=>REASON[e&&e.code]||(e&&e.m)||'Something went wrong. Try again.';
const say2=(t,isBad)=>{const m=$('#amsg');if(m){m.textContent=t;m.className=isBad?'bad':''}};

async function onUser(u){
  if(u){
    const fresh=explicit,guest=more;explicit=false;user=u;
    useMore(GUEST+':'+u.uid);
    if(fresh&&hasMore(guest)&&confirm('Copy the progress and programs from this browser into your account? Choose Cancel if this is a shared computer.')){more=mergeMore(more,guest);putMore()}
    flag(sessionStorage,true);
    label();await sync();
    if($('#dlg').open&&$('#amsg'))ACT.account();
  }else if(user){
    const old=GUEST+':'+user.uid;user=null;clearTimeout(syncTimer);syncTimer=0;
    try{localStorage.removeItem(old)}catch(e){}
    useMore(GUEST);flag(sessionStorage,false);flag(localStorage,false);label();
  }
}
async function sync(){
  clearTimeout(syncTimer);syncTimer=0;if(!user||!fb)return false;
  const{c,db}=fb,uid=user.uid,ref=c.doc(db,'users',uid);let got=null;
  try{
    await c.runTransaction(db,async t=>{
      const d=await t.get(ref);let cloud=null;
      if(d.exists())try{cloud=normMore(JSON.parse(d.data().data))}catch(e){bad('The copy in your account could not be read, so it was left alone.')}
      got=cloud?mergeMore(more,cloud):more;
      const s=JSON.stringify(got);
      if(s.length>480000)bad('Your account is full. Delete some saved programs.');
      if(!cloud||s!==JSON.stringify(cloud))t.set(ref,{data:s,updated:c.serverTimestamp()});
    });
    if(!user||user.uid!==uid)return false;
    more=mergeMore(more,got);putMore();if(app.ws==='learn')drawLearn();
    syncText='Saved to your account at '+new Date().toLocaleTimeString()+'.';return true;
  }catch(e){syncText='Not synced. '+reason(e);if(user)status(syncText,true);return false}
}
moreHook=()=>{if(!user)return;clearTimeout(syncTimer);syncTimer=setTimeout(sync,3000)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&syncTimer)sync()});

ACT.account=async()=>{
  if(!FIREBASE.apiKey){dialog('<h3>Accounts</h3><p>Accounts are not set up yet. Every feature works in guest mode, and your progress is saved in this browser.</p>');return}
  if(!/^https?:$/.test(location.protocol)){dialog('<h3>Accounts</h3><p>Sign in on the website. This offline copy works in guest mode.</p>');return}
  if(user){
    dialog(`<h3>Your account</h3><p>${esc(user.email||user.displayName||'')}</p><p>${Object.keys(more.les).length} lessons, ${Object.keys(more.chal).length} challenges, ${liveFiles().length} programs</p><p id="amsg" role="status">${esc(syncText)}</p><div class="row"><button data-act="accsync">Sync now</button><button data-act="files">My programs</button><button data-act="accout">Sign out</button><button data-act="accdel">Delete account</button></div>`);
    return;
  }
  dialog(`<h3>Sign in or create an account</h3><p>An account keeps your lesson progress, challenges and saved programs on any computer. You do not need one to use MicroTwin.</p>
  <p><button data-act="accgoogle" class="ab" disabled>Continue with Google</button></p>
  <form id="af" style="display:grid;grid-template-columns:90px 1fr;gap:6px;max-width:380px"><label for="ae">Email</label><input id="ae" type="email" autocomplete="email" required><label for="ap">Password</label><input id="ap" type="password" autocomplete="current-password"><span></span><div class="row"><button class="ab" disabled>Sign in</button><button type="button" data-act="accnew" class="ab" disabled>Create account</button></div></form>
  <p style="margin-top:8px"><label><input type="checkbox" id="astay" ${stay?'checked':''}> Keep me signed in on this computer</label></p>
  <p><button data-act="accreset" class="ab" disabled>Email me a password reset</button></p><p id="amsg" role="status">Connecting...</p>
  <p class="dim">Your email, progress and saved programs are stored in Firebase. Henry Wambua, who runs MicroTwin, can access them. You can delete your account at any time.</p>`);
  $('#af').onsubmit=e=>{e.preventDefault();mail('signInWithEmailAndPassword')};
  $('#astay').onchange=e=>{stay=e.target.checked;keep().catch(x=>say2(reason(x),true))};
  try{await connect();await keep();if(user)return;$$('.ab').forEach(b=>{b.disabled=false});say2('')}
  catch(e){say2('Could not connect. Check your internet, or keep working as a guest.',true)}
};
const keep=()=>fb?fb.b.setPersistence(fb.auth,stay?fb.b.browserLocalPersistence:fb.b.browserSessionPersistence):Promise.resolve();
async function enter(f){
  explicit=true;say2('Please wait...');
  try{await f();flag(localStorage,stay)}catch(e){explicit=false;say2(reason(e),true)}
}
const mail=fn=>enter(()=>fb.b[fn](fb.auth,$('#ae').value.trim(),$('#ap').value));
ACT.accnew=()=>mail('createUserWithEmailAndPassword');
ACT.accgoogle=()=>enter(()=>fb.b.signInWithPopup(fb.auth,new fb.b.GoogleAuthProvider()));
ACT.accreset=async()=>{
  const m=$('#ae').value.trim();if(!m){say2('Enter your email first.',true);return}
  try{await fb.b.sendPasswordResetEmail(fb.auth,m);say2('If that email has an account, a reset message is on its way.')}catch(e){say2(reason(e),true)}
};
ACT.accsync=async()=>{say2('Syncing...');await sync();say2(syncText,syncText.startsWith('Not'))};
ACT.accout=async()=>{
  const ok=await sync();if(!ok&&!confirm('Your latest changes have not been synced and will be lost. Sign out anyway?'))return;
  try{await fb.b.signOut(fb.auth);$('#dlg').close();status('Signed out.')}catch(e){say2(reason(e),true)}
};
ACT.accdel=async()=>{
  if(Date.now()-new Date(user.metadata.lastSignInTime)>240000){say2('For safety, sign out and sign in again before deleting your account.',true);return}
  if(!confirm('Delete your account, progress and saved programs? This cannot be undone.'))return;
  clearTimeout(syncTimer);syncTimer=0;
  try{await fb.c.deleteDoc(fb.c.doc(fb.db,'users',user.uid));await fb.b.deleteUser(user);$('#dlg').close();status('Your account was deleted.')}catch(e){say2(reason(e),true)}
};
if(FIREBASE.apiKey&&/^https?:$/.test(location.protocol)&&(flag(localStorage)||flag(sessionStorage))){stay=flag(localStorage);connect().catch(()=>status('You are offline, so your account is not connected.'))}
