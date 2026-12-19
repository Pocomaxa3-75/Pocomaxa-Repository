'use strict';
const el=id=>document.getElementById(id), val=id=>el(id).value.trim();
const api='https://api.github.com/repos/pocomaxa3-75/Pocomaxa-Repository';
const file='/contents/collections/catalog.js';
let token='', data, sha;
async function request(path,body){
 const r=await fetch(api+path,{method:body?'PUT':'GET',redirect:'error',cache:'no-store',
 headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},
 body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw Error([409,422].includes(r.status)?'Версия изменилась. Скопируйте черновик и войдите заново.':'GitHub ('+r.status+'). Проверьте токен и права на запись.');
 return r.json();
}
function encode(data){
 const bytes=new TextEncoder().encode('window.CATALOG = '+JSON.stringify(data,null,2)+';\n');
 let raw='';
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(raw);
}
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
 token=val('token');el('token').value='';
 try{
 const repo=await request('');
 if(!repo.permissions?.push)throw Error('Для управления нужна роль с правом записи.');
 const f=await request(file+'?ref=main');
 const src=new TextDecoder().decode(Uint8Array.from(atob(f.content),c=>c.charCodeAt(0)));
 data=JSON.parse(src.replace(/^window\.CATALOG\s*=\s*/,'').trim().replace(/;$/,''));
 sha=f.sha;populate();el('login').hidden=true;el('edit').hidden=false;el('msg').textContent='';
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
 const result=await request(file,{message:'Ros. Collections · '+tab+' #'+x.id,branch:'main',sha,content:encode(next)});
 sha=result.content.sha;data=next;
 el('fresh').querySelectorAll('input,textarea').forEach(i=>i.value='');
 populate(x.id);el('msg').textContent='Сохранено. После публикации GitHub Pages обновите каталог.';
 }catch(e){el('msg').textContent=e.message}
 finally{el('fields').disabled=false}
};
window.addEventListener('pagehide',()=>{token='';el('edit').hidden=true;el('login').hidden=false;el('token').value=''});
