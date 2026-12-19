'use strict';
const el=id=>document.getElementById(id), val=id=>el(id).value.trim();
let token='',data,version;
async function auth(action,payload){
 if(!rosConfig.apiKey||!rosConfig.adminUid)throw Error('Firebase ещё не настроен.');
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+action+'?key='+encodeURIComponent(rosConfig.apiKey),{
 method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',body:JSON.stringify(payload)});
 if(!r.ok)throw Error(action==='sendOobCode'?'Не удалось запросить письмо. Попробуйте позже.':'Проверьте почту и пароль.');
 return r.json();
}
el('resetPassword').onclick=async()=>{
 if(!el('email').reportValidity())return;
 el('resetPassword').disabled=true;
 try{
 await auth('sendOobCode',{requestType:'PASSWORD_RESET',email:val('email')});
 el('msg').textContent='Если учётная запись существует, письмо придёт на указанную почту.';
 }catch(e){el('msg').textContent=e.message}
 finally{el('resetPassword').disabled=false}
};
const rows=()=>data[val('tab')];
function selectItem(){
 const x=rows().find(x=>x.id===Number(val('item')));
 el('fresh').hidden=el('fresh').disabled=!!x;
 el('status').value=!x||x.owned?'owned':x.retired?'retired':'other';
 el('save').textContent=x?'Обновить статус':'Добавить карточку';
}
function populate(id){
 const knives=val('tab')==='knives';
 el('item').replaceChildren(new Option('＋ Новая карточка',''),...rows().map(x=>new Option('№ '+x.id+' · '+x.title,x.id)));
 el('item').value=id||'';
 el('status').replaceChildren(new Option('В коллекции','owned'),new Option(knives?'Вишлист':'Выбыло','other'));
 if(knives)el('status').add(new Option('Выбыло','retired'));
 el('steelLabel').hidden=!knives;
 for(const [list,k] of [['categories','category'],['brands','brand']])
 el(list).replaceChildren(...[...new Set(rows().map(x=>x[k]).filter(Boolean))].sort().map(s=>new Option(s,s)));
 selectItem();
}
el('login').onsubmit=async e=>{
 e.preventDefault();el('login').querySelector('button').disabled=true;
 const password=el('password').value;el('password').value='';
 try{
 const account=await auth('signInWithPassword',{email:val('email'),password,returnSecureToken:true});
 if(account.localId!==rosConfig.adminUid)throw Error('Нет прав администратора.');
 token=account.idToken;
 const current=await rosCatalog();
 data=current.data;version=current.version;populate();el('login').hidden=true;el('edit').hidden=false;el('msg').textContent='';
 }catch(e){token='';el('msg').textContent=e.message}
 finally{el('login').querySelector('button').disabled=false}
};
el('tab').onchange=()=>populate();
el('item').onchange=selectItem;
el('exit').onclick=()=>location.reload();
el('edit').onsubmit=async e=>{
 e.preventDefault();
 const tab=val('tab'),next=structuredClone(data),list=next[tab];
 let x=list.find(y=>y.id===Number(val('item')));
 try{
 if(!x){
 const photos=[...new Set(val('photos').split(/\s+/).filter(Boolean))];
 if(!photos.length||photos.some(s=>!/^https:\/\//i.test(s)||!URL.canParse(s)||new URL(s).username||new URL(s).password))throw Error('Проверьте HTTPS-ссылки на фотографии.');
 if(!val('title')||!val('category')||!val('brand'))throw Error('Укажите название, категорию и производителя.');
 x={id:Math.max(0,...list.map(y=>y.id))+1,title:val('title'),category:val('category'),brand:val('brand'),note:val('note'),photos,gallery:photos.map(src=>({src,kind:'personal',caption:''}))};
 if(tab==='knives')x.steel=val('steel');
 list.push(x);
 }
 x.owned=val('status')==='owned';
 if(val('status')==='retired')x.retired=true;else delete x.retired;
 if(JSON.stringify(next)===JSON.stringify(data))throw Error('Статус уже установлен.');
 el('fields').disabled=true;el('msg').textContent='Сохранение…';
 const result=await rosCatalog(token,next,version);
 version=result.version;data=next;
 el('fresh').querySelectorAll('input,textarea').forEach(i=>i.value='');
 populate(x.id);el('msg').textContent='Сохранено. Чтобы увидеть изменения, обновите каталог.';
 }catch(e){el('msg').textContent=e.message}
 finally{el('fields').disabled=false}
};
window.addEventListener('pagehide',()=>{token='';el('edit').hidden=true;el('login').hidden=false;el('password').value=''});
