import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
const app=initializeApp({apiKey:'AIzaSyB_qbc-48j9DEcSARzxlGVYdYkgA7ZXl6Y',authDomain:'english-quest-9092e.firebaseapp.com',projectId:'english-quest-9092e',storageBucket:'english-quest-9092e.firebasestorage.app',messagingSenderId:'191317523076',appId:'1:191317523076:web:db161918e0483f72e620d1'});
import { getFirestore, doc, getDocFromServer, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const db=getFirestore(app);
const auth=getAuth(app);let user=null,ready=false;
function paint(){const panel=document.getElementById('eq-auth-panel');if(!panel)return;panel.replaceChildren();const h=document.createElement('h3');h.textContent='アカウント';panel.append(h);const p=document.createElement('p');p.textContent=!ready?'認証を確認中…':user?'Googleログイン済み':'Googleアカウントでログインできます。';panel.append(p);if(!ready)return;function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{try{await fn()}catch(e){alert('操作できませんでした: '+(e.code||e.message))}};panel.append(b)}if(user){const uid=document.createElement('p');uid.textContent='UID: '+user.uid;uid.style.overflowWrap='anywhere';panel.append(uid);button('UIDをコピー',()=>navigator.clipboard.writeText(user.uid));button('ログアウト',()=>signOut(auth));addAdmin(panel,user);}else button('Googleでログイン',()=>signInWithPopup(auth,new GoogleAuthProvider()));}
onAuthStateChanged(auth,u=>{user=u;ready=true;paint()});
new MutationObserver(()=>{const p=document.getElementById('eq-auth-panel');if(p&&!p.firstChild)paint()}).observe(document.getElementById('main'),{childList:true});paint();

async function addAdmin(panel,account){
  const ref=doc(db,'admin','access');
  try{await getDocFromServer(ref)}catch(e){return}
  if(user!==account||!panel.isConnected)return;
  const h=document.createElement('h3');h.textContent='管理者専用・テスト用付与';panel.append(h);
  const select=document.createElement('select');
  for(const [v,l] of [['coins','コイン'],['stones','クリスタル'],['tickets','召喚チケット']]){const o=document.createElement('option');o.value=v;o.textContent=l;select.append(o)}
  const n=document.createElement('input');n.type='number';n.min='1';n.max='100000';n.value='100';
  const b=document.createElement('button');b.textContent='付与する';
  const msg=document.createElement('p');panel.append(select,n,b,msg);
  b.onclick=async()=>{
    const amount=Number(n.value),kind=select.value;
    if(!Number.isSafeInteger(amount)||amount<1||amount>100000){msg.textContent='1〜100000の整数を入力してください';return}
    if(user!==account)return;
    if(!confirm(select.selectedOptions[0].textContent+'を'+amount+'個付与しますか？'))return;
    b.disabled=true;
    try{
      const id=crypto.randomUUID();
      await setDoc(doc(db,'admin','grant-'+id),{uid:account.uid,kind,amount,createdAt:serverTimestamp()});
      if(user!==account)throw Error('認証が変更されました');
      window.eqApplyAdminGrant(id,kind,amount);
      alert('付与しました');
    }catch(e){msg.textContent='付与できませんでした: '+(e.code||e.message)}
    finally{b.disabled=false}
  };
}
