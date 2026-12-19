'use strict';
// Public Firebase web app identifiers only. Access is enforced by Firestore rules.
const rosConfig={projectId:'',apiKey:'',adminUid:''};
async function rosCatalog(idToken='',next=null,version=''){
 const {projectId}=rosConfig;
 if(!projectId)throw Error('Firebase ещё не настроен.');
 const url=new URL('https://firestore.googleapis.com/v1/projects/'+projectId+'/databases/(default)/documents/collections/ros');
 const options={cache:'no-store',redirect:'error'};
 if(next){
  if(!idToken)throw Error('Войдите снова.');
  url.searchParams.set(version?'currentDocument.updateTime':'currentDocument.exists',version||'false');
  options.method='PATCH';
  options.headers={Authorization:'Bearer '+idToken,'Content-Type':'application/json'};
  options.body=JSON.stringify({fields:{catalog:{stringValue:JSON.stringify(next)}}});
 }
 const r=await fetch(url,options);
 if(!next&&r.status===404)return {data:window.CATALOG,version:''};
 if(!r.ok)throw Error(r.status===403||r.status===401?'Нет доступа. Войдите снова.':'Ошибка чтения или записи. Сохраните черновик и обновите страницу.');
 const doc=await r.json(),data=JSON.parse(doc.fields.catalog.stringValue);
 if(!Array.isArray(data.knives)||!Array.isArray(data.airsoft))throw Error('Ошибка формата каталога.');
 return {data,version:doc.updateTime};
}
if(document.currentScript.dataset.catalog){
 const app=document.currentScript.dataset.catalog;
 rosCatalog().then(result=>window.CATALOG=result.data).catch(()=>{
  const warning=document.createElement('p');
  warning.textContent='Показана резервная версия каталога. Обновите страницу позже.';
  document.body.prepend(warning);
 }).finally(()=>{const s=document.createElement('script');s.src=app;document.body.append(s)});
}
