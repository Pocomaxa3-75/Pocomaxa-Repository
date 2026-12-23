'use strict';
const D=window.CATALOG, $=s=>document.querySelector(s);
const state={tab:location.hash==='#knives'?'knives':'airsoft',status:'all',group:'all',query:'',compact:false};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catalog=$('#catalog'),dialog=$('#detail');let detailItem=null,photoIndex=0;const cardIndexes=new Map();
const key=x=>state.tab+':'+x.id;
const label=x=>x.retired?'Выбыло':x.owned?'В коллекции':'Вишлист';
const statusClass=x=>x.retired?'':x.owned?'current':'wishlist';
const stats=items=>[items.length,items.filter(x=>x.owned).length,items.filter(x=>!x.owned&&!x.retired).length,...(items.some(x=>x.retired)?[items.filter(x=>x.retired).length]:[])];
const groups=items=>[...new Set(items.map(x=>x.category))];
const itemById=id=>D[state.tab].find(x=>x.id===Number(id));

// Shared preview bundles load independently of the catalog.
const tiny=new Map();
const pendingPhotos=new Set(), warmed=new Set();
let activeLoads=0, started=false;
function pump(){
 if(!started)return;
 while(activeLoads<4 && pendingPhotos.size){
  const src=pendingPhotos.values().next().value;
  pendingPhotos.delete(src);
  if(warmed.has(src))continue;
  warmed.add(src);
  activeLoads++;
  const image=new Image();
  image.fetchPriority='low';
  image.onload=image.onerror=()=>{activeLoads--;pump()};
  image.src=src;
 }
}
function prioritize(items){
 const urls=items.flatMap(x=>slides(x).map(p=>p.src));
 for(const src of urls)pendingPhotos.delete(src);
 const rest=[...pendingPhotos];
 pendingPhotos.clear();
 for(const src of [...urls,...rest])if(!warmed.has(src))pendingPhotos.add(src);
 pump();
}
const previewReady=new Set();
function preview(x,p){
 const src=tiny.get(p.src)||(previewReady.has(state.tab)?p.src:'');
 return '<img data-mini="'+esc(p.src)+'" '+(src?'src="'+esc(src)+'"':'')+' alt="'+esc(x.title)+'" draggable="false">';
}
async function loadPreview(tab){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),4500);
 try{
  const response=await fetch('previews-'+tab+'.json?v=18',{signal:controller.signal});
  const data=await response.json();
  for(const [path,b64] of Object.entries(data))tiny.set(path,'data:image/webp;base64,'+b64);
 }catch{}finally{
  clearTimeout(timeout);
  previewReady.add(tab);
  if(state.tab===tab)document.querySelectorAll('[data-mini]').forEach(el=>{
   el.src=tiny.get(el.dataset.mini)||el.dataset.mini;
  });
 }
}
const tabs=Object.keys(D).sort((a,b)=>Number(location.hash.startsWith('#'+b))-Number(location.hash.startsWith('#'+a)));
tabs.forEach(loadPreview);
const registration='serviceWorker' in navigator ? navigator.serviceWorker.register('./photos-sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>{}) : Promise.resolve();
Promise.race([registration,new Promise(resolve=>setTimeout(resolve,1800))]).then(()=>{
 const all=tabs.flatMap(t=>D[t]);
 for(const item of all)pendingPhotos.add(slides(item)[0].src);
 for(const item of all)for(const p of slides(item))pendingPhotos.add(p.src);
 started=true;
 if(detailItem)prioritize([detailItem]);else pump();
});
for(const event of ['pointerover','focusin','touchstart']){
 catalog.addEventListener(event,e=>{
  const card=e.target.closest('.card');
  if(!card || (e.relatedTarget && card.contains(e.relatedTarget)))return;
  const x=itemById(card.querySelector('[data-gallery]')?.dataset.gallery);
  if(x)prioritize([x]);
 },{passive:true});
}

function slides(x){
  return x.gallery?.length ? x.gallery : x.photos.map(src=>({src,kind:'source',tag:'Из архива',caption:'Исходное фото из каталога.'}));
}
const at=(x,i)=>slides(x)[i]||slides(x)[0];
const img=(x,s,extra='')=>`<img src="${esc(s.src)}" alt="${esc(x.title)}" ${extra} draggable="false">`;
function viewAttrs(s){return `data-kind="${s.kind}" data-cut="${s.cutout===true}" data-shadow-lift="${s.shadowLift===true}" style="--origin:${s.origin||'center'};--bg-lift:${s.lift||1}"`}
function buttons(n){return n>1?`<button class="gallery-nav prev" data-step="-1" aria-label="Предыдущее фото">‹</button><button class="gallery-nav next" data-step="1" aria-label="Следующее фото">›</button>`:''}
function dots(n,i){return n>1?`<div class="gallery-dots" aria-label="Изображения">${Array.from({length:n},(_,j)=>`<button data-index="${j}" class="${i===j?'active':''}" aria-label="Изображение ${j+1}" aria-pressed="${i===j}"></button>`).join('')}</div>`:''}
function galleryContents(x,i){const ss=slides(x),s=ss[i];return `<button class="photo" data-detail="${x.id}" ${viewAttrs(s)} aria-label="Открыть галерею: ${esc(x.title)}">${img(x,s,'loading="lazy"')}</button>${buttons(ss.length)}${dots(ss.length,i)}`}
function card(x){const i=cardIndexes.get(key(x))||0;return `<article class="card"><div class="gallery" data-gallery="${x.id}">${galleryContents(x,i)}</div><div class="card-body"><div class="meta"><span>${state.tab==='airsoft'?`№ ${String(x.id).padStart(2,'0')} · ${esc(x.category)}`:esc(x.brand)}</span><span class="status ${statusClass(x)}">${label(x)}</span></div><h3>${esc(x.title)}</h3>${x.steel?`<p class="steel">${esc(x.steel)}</p>`:''}${x.note?`<p class="history">${esc(x.note)}</p>`:''}<button class="details" data-detail="${x.id}">${x.note?'Читать историю':'Подробнее'} →</button>${componentsSection(x,true)}</div></article>`}
function render(){
 document.body.dataset.collection=state.tab; const all=D[state.tab],counts=stats(all),other='Вишлист';
 $('#section-name').textContent=state.tab==='airsoft'?'Хронология коллекции':'Коллекция ножей';
 $('#section-caption').textContent=state.tab==='airsoft'?'От первых приводов до индивидуальных сборок.':'Коллекция и список желаний по производителям.';
 $('#stats').innerHTML=counts.map((n,i)=>`<div class="stat ${i===1?'owned':i===2?'other':'total'}"><strong>${n}</strong><small>${['Всего','В коллекции',other,'Выбыло'][i]}</small></div>`).join('');
 document.querySelectorAll('[data-status=other]').forEach(b=>b.textContent=other);
 document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.tab===state.tab;b.classList.toggle('active',active);b.setAttribute('aria-selected',active)});
 document.querySelectorAll('[data-status]').forEach(b=>{const active=b.dataset.status===state.status;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active)});
 const options=state.tab==='airsoft'?groups(all):[...new Set(all.map(x=>x.brand))];
 $('#group').innerHTML=`<option value="all">${state.tab==='airsoft'?'Все категории':'Все производители'}</option>`+options.map(g=>`<option value="${esc(g)}">${esc(g)}</option>`).join('');$('#group').value=state.group;
 const q=state.query.toLocaleLowerCase('ru').trim();
 const visible=all.filter(x=>(state.status==='all'||state.status===(x.retired?'retired':x.owned?'owned':'other'))&&(state.group==='all'||state.group===(state.tab==='airsoft'?x.category:x.brand))&&(!q||[x.title,x.brand,x.steel,x.note,x.category,...(x.components||[]).flatMap(g=>g.items.map(i=>i.name))].some(s=>String(s??'').toLocaleLowerCase('ru').includes(q))));
 $('#result-count').textContent=`Показано ${visible.length} из ${all.length}`;$('#reset').hidden=!(q||state.group!=='all'||state.status!=='all');
 if(!visible.length)catalog.innerHTML='<div class="empty">Ничего не найдено. Измени параметры поиска.</div>';
 else if(state.tab==='knives')catalog.innerHTML=groups(visible).map(g=>{let items=visible.filter(x=>x.category===g);return `<h3 class="group-head">${esc(g)} <small>${items.filter(x=>x.owned).length} / ${items.length}</small></h3><div class="card-grid">${items.map(card).join('')}</div>`}).join('');
 else {
  const wishes=visible.filter(x=>!x.owned&&!x.retired);
  const historyItems=visible.filter(x=>x.owned||x.retired);
  const grid=items=>items.length?'<div class="card-grid">'+items.map(card).join('')+'</div>':'';
  catalog.innerHTML=grid(historyItems)+(wishes.length?
    '<section id="airsoft-wishlist" aria-labelledby="wish-heading"><h2 id="wish-heading">Вишлист <small>'+wishes.length+'</small></h2>'+grid(wishes)+'</section>':'');
 }
 centerDots(catalog);
 $('#summary').innerHTML=`<h2>Итого: ${counts[1]} / ${counts[0]}</h2><div class="summary-grid">${groups(all).map(g=>{const s=stats(all.filter(x=>x.category===g));return `<div class="summary-row"><span>${esc(g)}</span><span>${s[1]} / ${s[0]}</span></div>`}).join('')}</div>`;
 catalog.classList.toggle('compact',state.compact);
  renderFeatured();
}
function changeTab(t){if(!D[t])return;state.tab=t;state.status='all';state.group='all';state.query='';$('#search').value='';history.replaceState(null,'',location.href.split('#')[0]+'#'+t);render();window.scrollTo({top:0,behavior:'auto'})}
function setCard(g,i,relative=false){const x=itemById(g.dataset.gallery);if(!x)return;const n=slides(x).length;const current=cardIndexes.get(key(x))||0;const index=((relative?current+i:i)+n)%n;cardIndexes.set(key(x),index);const focused=g.contains(document.activeElement);const oldStep=document.activeElement?.dataset?.step;const oldDot=document.activeElement?.dataset?.index;g.innerHTML=galleryContents(x,index);centerDots(g);if(focused){if(oldStep!==undefined)g.querySelector(`[data-step="${oldStep}"]`)?.focus({preventScroll:true});else if(oldDot!==undefined)g.querySelector(`[data-index="${index}"]`)?.focus({preventScroll:true})}}
function detail(id){detailItem=itemById(id);if(!detailItem)return;photoIndex=state.tab==="airsoft" && !detailItem.owned && !detailItem.retired ? 0 : (cardIndexes.get(key(detailItem))||0);showDetail();dialog.showModal();document.body.style.overflow='hidden';followThumb()}
function componentName(item){
 const links=(item.links||[]).filter(u=>typeof u==='string'&&/^https?:\/\//i.test(u));
 if(!links.length)return `<span class="component-name">${esc(item.name)}</span>`;
 return `<span class="component-name"><a class="component-link" href="${esc(links[0])}" target="_blank" rel="noopener noreferrer">${esc(item.name)} <span class="external-link" aria-hidden="true">↗</span></a>${links.slice(1).map((u,i)=>` <a class="component-extra-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="Дополнительная ссылка ${i+2}: ${esc(item.name)}">↗${i+2}</a>`).join('')}</span>`;
}
function componentsSection(x,inline=false){
  if(!x.components?.length)return '';
  return `<details class="components${inline?' inline-components':''}"><summary>Детализация</summary><div class="component-groups">${x.components.map(group=>`<section class="component-group"><h3>${esc(group.category)}</h3><ul>${group.items.map(item=>`<li>${componentName(item)}<small class="component-status ${item.status==='planned'?'planned':''}">${item.status==='planned'?'В планах':'Куплено'}</small></li>`).join('')}</ul></section>`).join('')}</div></details>`;
}
function followThumb(animate=false){
 const strip=dialog.querySelector('.thumbs');
 const active=strip?.querySelector('.active');
 if(!active || strip.scrollWidth<=strip.clientWidth)return;
 const box=strip.getBoundingClientRect(), thumb=active.getBoundingClientRect();
 const left=thumb.left-box.left-strip.clientLeft;
 const delta=left+(thumb.width-strip.clientWidth)/2;
 const target=Math.max(0,Math.min(strip.scrollWidth-strip.clientWidth,strip.scrollLeft+delta));
 strip.scrollTo({left:target,behavior:animate&&!reducedMotion.matches?'smooth':'instant'});
}
function showDetail(){
 prioritize([detailItem]);
 const x=detailItem,ss=slides(x),s=ss[photoIndex];
 const photo=`<div class="detail-photo" ${viewAttrs(s)}>${img(x,s,'id="large-photo" fetchpriority="high"')}${buttons(ss.length)}</div>`;
 const caption=`${ss.length>1||s.caption?`<p class="gallery-caption">${ss.length>1?(photoIndex+1)+' / '+ss.length+(s.caption?' · ':''):''}${s.caption?esc(s.caption):''}${s.licenseUrl&&s.source?` · <a href="${esc(s.source)}" target="_blank" rel="noopener">Источник фото</a> · <a href="${esc(s.licenseUrl)}" target="_blank" rel="noopener">Лицензия</a>`:''}</p>`:''}`;
 const content=$('#detail-content');
 if(dialog.open){
  content.querySelector('.detail-photo').outerHTML=photo;
  content.querySelector('.gallery-caption')?.remove();
  const strip=content.querySelector('.thumbs');
  strip.insertAdjacentHTML('afterend',caption);
  strip.querySelectorAll('[data-photo]').forEach((button,i)=>{
   button.classList.toggle('active',i===photoIndex);
   button.setAttribute('aria-pressed',String(i===photoIndex));
  });
  followThumb(true);
  return;
 }
 content.innerHTML=`${photo}<div class="thumbs">${ss.map((p,i)=>`<button class="${i===photoIndex?'active':''}" ${viewAttrs(p)} data-photo="${i}" aria-label="Изображение ${i+1}" aria-pressed="${i===photoIndex}">${preview(x,p)}</button>`).join('')}</div>${caption}<div class="detail-copy"><div class="meta"><span>${state.tab==='airsoft'?'№ '+x.id+' · ':''}${esc(x.category)}</span><span class="status ${statusClass(x)}">${label(x)}</span></div><h2 id="detail-title">${esc(x.title)}</h2>${x.steel?`<p class="steel">${esc(x.steel)}</p>`:''}${x.note?`<p class="history">${esc(x.note)}</p>`:''}${componentsSection(x)}${copyButton(x)}</div>`}
window.addEventListener('resize',()=>{if(dialog.open)followThumb()});
function step(n){if(!detailItem)return;photoIndex=(photoIndex+n+slides(detailItem).length)%slides(detailItem).length;showDetail()}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>changeTab(b.dataset.tab)));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();changeTab('airsoft')}));
document.querySelectorAll('[data-status]').forEach(b=>b.addEventListener('click',()=>{state.status=b.dataset.status;render()}));
$('#group').addEventListener('change',e=>{state.group=e.target.value;render()});
$('#search').addEventListener('input',e=>{state.query=e.target.value;render()});
$('#reset').addEventListener('click',()=>{state.status=state.group='all';state.query='';$('#search').value='';render()});
$('#toggle-view').addEventListener('click',()=>{state.compact=!state.compact;$('#toggle-view').setAttribute('aria-pressed',state.compact);render()});
let ignoreClickUntil=0;
catalog.addEventListener('click',e=>{if(Date.now()<ignoreClickUntil)return;const g=e.target.closest('[data-gallery]'),stepBtn=e.target.closest('[data-step]'),dot=e.target.closest('[data-index]'),b=e.target.closest('[data-detail]');if(g&&stepBtn)setCard(g,Number(stepBtn.dataset.step),true);else if(g&&dot)setCard(g,Number(dot.dataset.index));else if(b)detail(b.dataset.detail)});
catalog.addEventListener('keydown',e=>{const g=e.target.closest('[data-gallery]');if(g&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setCard(g,e.key==='ArrowLeft'?-1:1,true)}});
$('#detail-content').addEventListener('click',e=>{if(Date.now()<ignoreClickUntil)return;const b=e.target.closest('[data-step]'),thumb=e.target.closest('[data-photo]');if(b)step(Number(b.dataset.step));else if(thumb){photoIndex=Number(thumb.dataset.photo);showDetail()}else if(e.target.id==='large-photo')e.target.classList.toggle('zoomed')});
function addSwipe(el,selector,fn){let start=null;el.addEventListener('touchstart',e=>{const g=e.target.closest(selector);if(g&&e.touches.length===1)start={x:e.touches[0].clientX,y:e.touches[0].clientY,g};else start=null},{passive:true});el.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){ignoreClickUntil=Date.now()+350;fn(start.g,dx<0?1:-1)}start=null},{passive:true});el.addEventListener('touchcancel',()=>start=null)}
addSwipe(catalog,'[data-gallery]',(g,dir)=>setCard(g,dir,true));
addSwipe($('#detail-content'),'.detail-photo',(_g,dir)=>step(dir));
$('#close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.style.overflow=''});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
window.addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(D[t]&&t!==state.tab)changeTab(t)});

// Featured collection: each slide links to an actual owned catalog item.
const featuredData={
  "airsoft": [
    {
      "id": "pistols",
      "group": "Пистолеты",
      "title": "Пистолеты из коллекции",
      "subtitle": "Шесть реплик — разные проекты",
      "src": "assets/personal-pistols-panorama-art.webp",
      "kind": "art-panorama",
      "tone": "steel",
      "position": "center",
      "zoom": "100%",
      "artwork": true
    },
    {
      "id": 20,
      "title": "M4 URGI",
      "subtitle": "Возвращение в страйкбол",
      "src": "assets/hero-v13-urgi.webp",
      "kind": "art-panorama",
      "tone": "steel",
      "position": "center 60%",
      "zoom": "100%",
      "artwork": true
    },
    {
      "id": 10,
      "includeRetired": true, "title": "M60 «Josephine»",
      "subtitle": "A&K",
      "src": "assets/josephine-vietnam.webp",
      "kind": "art-full",
      "tone": "steel",
      "position": "center",
      "zoom": "100%",
      "artwork": true
    },
    {
      "id": 23,
      "title": "Glock 17 Gen5 MOS",
      "subtitle": "Midnight Bronze",
      "src": "assets/hero-v13-glock.webp",
      "kind": "art-full",
      "tone": "steel",
      "position": "center 49%",
      "zoom": "143%",
      "artwork": true
    },
    {
      "id": 14,
      "title": "Mk46 mod 0",
      "subtitle": "RMG «HOUSTON»",
      "src": "assets/houston-forest.webp",
      "kind": "art-panorama",
      "tone": "steel",
      "position": "center 43%",
      "zoom": "100%",
      "artwork": true
    },
    {
      "id": 17,
      "title": "Colt Series 70",
      "subtitle": "Классика вестерна",
      "src": "assets/hero-v13-colt.webp",
      "kind": "art-full",
      "tone": "steel",
      "position": "center 50%",
      "zoom": "175%",
      "artwork": true
    },
    {
      "id": 30,
      "title": "Chris Costa M&P9",
      "subtitle": "Коллекционная версия ATEi",
      "src": "assets/hero-v13-costa.webp",
      "kind": "art-full",
      "tone": "steel",
      "position": "center 52%",
      "zoom": "125%",
      "artwork": true
    }
  ],
  "knives": [
    {
      "id": 2,
      "title": "Дага Кирилла Тундры",
      "subtitle": "Авторская работа и ажурная гарда",
      "src": "assets/hero-v13-daga.webp",
      "kind": "art-full",
      "tone": "bronze",
      "position": "center 50%",
      "zoom": "112%",
      "artwork": true
    },
    {
      "id": 38,
      "title": "Microtech Bounty Hunter",
      "subtitle": "Фактура и цвет",
      "src": "assets/hero-v13-microtech.webp",
      "kind": "art-full",
      "tone": "bronze",
      "position": "center 50%",
      "zoom": "158%",
      "artwork": true
    },
    {
      "id": 5,
      "title": "Cold Steel Frenzy",
      "subtitle": "Три версии",
      "src": "assets/hero-frenzy-stump.jpg",
      "kind": "art-full",
      "tone": "bronze",
      "position": "center 50%",
      "zoom": "100%",
      "artwork": true
    },
    {
      "id": 1,
      "title": "Боуи Кирилла Тундры",
      "subtitle": "Авторский клинок",
      "src": "assets/hero-v13-bowie.webp",
      "kind": "art-panorama",
      "tone": "bronze",
      "position": "center 50%",
      "zoom": "100%",
      "artwork": true
    },
    {
      "id": 41,
      "title": "Leatherman Charge Plus",
      "subtitle": "G10 Orange",
      "src": "assets/hero-v13-leatherman.webp",
      "kind": "art-full",
      "tone": "bronze",
      "position": "center 48%",
      "zoom": "118%",
      "artwork": true
    },
    {
      "id": 44,
      "title": "Buck 110",
      "subtitle": "Справочная фотография модели",
      "src": "assets/hero-v13-buck.webp",
      "kind": "art-full",
      "tone": "bronze",
      "position": "center 50%",
      "zoom": "100%",
      "externalCredit": "James Case",
      "source": "https://commons.wikimedia.org/wiki/File:Buck_110_Folding_Hunter_%284968877927%29.jpg",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "license": "CC BY 2.0"
    }
  ]
};
const featured=$('#featured'), featuredStage=$('#featured-stage'), featuredDots=$('#featured-dots');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)'), mobileFeatured=matchMedia('(max-width:650px)');
let featuredTab=null,featuredIndex=0,featuredTimer=0,featuredHovered=false,featuredFocus=false,featuredVisible=true,featureTouch=null,featureIgnoreClick=0;
const currentFeatures=()=>featuredData[state.tab].filter(p=>p.group?D[state.tab].some(x=>x.category===p.group):D[state.tab].some(x=>x.id===p.id&&(x.owned||p.includeRetired)));
function scheduleFeatured(){
 clearTimeout(featuredTimer);featuredTimer=0;
 if(reducedMotion.matches||featuredHovered||featuredFocus||featureTouch||!featuredVisible||document.hidden||dialog.open||currentFeatures().length<2)return;
 featuredTimer=setTimeout(()=>{showFeatured(featuredIndex+1);},4000);
}
function createFeatureFrame(p){
 const frame=document.createElement('div');frame.className='feature-slide';
 frame.innerHTML=`<button type="button" class="feature-image-wrap" data-art="${p.kind}" style="--art-zoom:${esc(p.zoom||'100%')}" data-feature-detail="${p.id}" aria-label="${p.group?'Показать категорию: '+esc(p.group):'Открыть карточку: '+esc(p.title)}"><span class="feature-backdrop" style="background-image:url('${esc(p.src)}')"></span><img src="${esc(p.src)}" alt="${esc(p.title)}" style="object-position:${esc(p.position||'center')}" draggable="false"><span class="feature-scrim" aria-hidden="true"></span><span class="feature-caption"><strong>${esc(p.title)}</strong><span>${esc(p.subtitle)}</span></span></button>`;
 if(p.source&&p.licenseUrl){const credit=document.createElement('div');credit.className='feature-credit';credit.innerHTML=`<a target="_blank" rel="noopener" href="${esc(p.source)}">Фото: ${esc(p.externalCredit)}</a> · <a target="_blank" rel="noopener" href="${esc(p.licenseUrl)}">${esc(p.license)}</a>`;frame.append(credit);}
 return frame;
}
const wrapFeature=(i,n)=>((i%n)+n)%n;
function featureSlot(j,i,n){
 const r=wrapFeature(j-i,n);
 return r>Math.floor((n-1)/2)?r-n:r;
}
function positionFeature(frame,slot){
 frame.dataset.slot=slot;
 frame.style.setProperty('--feature-x',slot*100+'%');
 frame.style.setProperty('--feature-gap',slot*10+'px');
 frame.classList.toggle('feature-current',slot===0);
 frame.classList.toggle('feature-neighbor',Math.abs(slot)===1);
 frame.setAttribute('aria-hidden',String(slot!==0));
 frame.querySelectorAll('button,a').forEach(b=>b.tabIndex=slot===0?0:-1);
}
function showMobileFeatured(slides,oldIndex){
 let frames=Array.from(featuredStage.querySelectorAll('[data-mobile-index]'));
 const n=slides.length;
 if(frames.length!==n){
  featuredStage.replaceChildren();
  frames=slides.map((p,j)=>{
   const frame=createFeatureFrame(p);frame.dataset.mobileIndex=j;
   frame.classList.add('feature-jump');
   positionFeature(frame,featureSlot(j,featuredIndex,n));
   featuredStage.append(frame);return frame;
  });
  featuredStage.offsetWidth;
  frames.forEach(f=>f.classList.remove('feature-jump'));
  return;
 }
 const delta=featuredIndex===wrapFeature(oldIndex+1,n)?1:featuredIndex===wrapFeature(oldIndex-1,n)?-1:0;
 // Rebase wrapping frames offscreen before animating, never sweep them across the active image.
 const targets=frames.map((f,j)=>featureSlot(j,featuredIndex,n));
 frames.forEach((f,j)=>{
  const old=Number(f.dataset.slot),target=targets[j];
  if(!delta||Math.abs(old-target)>1){
   f.classList.add('feature-jump');
   positionFeature(f,delta&&Math.abs(target)<=1?target+delta:target);
  }
 });
 featuredStage.offsetWidth;
 frames.forEach((f,j)=>{
  f.classList.remove('feature-jump');
  positionFeature(f,targets[j]);
 });
}
function showFeatured(i){
 const slides=currentFeatures();if(!slides.length){featured.hidden=true;return}
 const oldIndex=featuredIndex;
 featured.hidden=false;featuredIndex=wrapFeature(i,slides.length);
 const p=slides[featuredIndex];
 featured.dataset.tone=p.tone;featured.dataset.kind=p.kind;
 if(mobileFeatured.matches){
  showMobileFeatured(slides,oldIndex);
 }else{
  const previous=featuredStage.querySelector('.feature-slide:not(.feature-out)');
  const frame=createFeatureFrame(p);
  if(previous){previous.inert=true;previous.classList.add('feature-out');setTimeout(()=>previous.remove(),380)}
  featuredStage.append(frame);
  requestAnimationFrame(()=>frame.classList.add('feature-in'));
 }
 featuredDots.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('active',j===featuredIndex);b.setAttribute('aria-pressed',String(j===featuredIndex))});
 // Preload the next photo so auto-advance never reveals an empty frame.
 const next=new Image();next.src=slides[(featuredIndex+1)%slides.length].src;
 scheduleFeatured();
}
function renderFeatured(){
 if(featuredTab===state.tab)return;
 featuredTab=state.tab;featuredStage.innerHTML='';featuredIndex=0;
 const slides=currentFeatures();
 featuredDots.innerHTML=slides.map((p,i)=>`<button data-feature-index="${i}" aria-label="${esc(p.title)}" aria-pressed="false"></button>`).join('');
 showFeatured(0)
}
function chooseFeatured(i){showFeatured(i)}
$('#featured-prev').addEventListener('click',()=>chooseFeatured(featuredIndex-1));
$('#featured-next').addEventListener('click',()=>chooseFeatured(featuredIndex+1));
featuredDots.addEventListener('click',e=>{const b=e.target.closest('[data-feature-index]');if(b)chooseFeatured(Number(b.dataset.featureIndex))});
reducedMotion.addEventListener?.('change',scheduleFeatured);
mobileFeatured.addEventListener?.('change',()=>{featuredHovered=false;featuredFocus=false;featuredStage.replaceChildren();showFeatured(featuredIndex)});
featuredStage.addEventListener('click',e=>{
 if(Date.now()<featureIgnoreClick)return;
 const b=e.target.closest('[data-feature-detail]');if(!b)return;
 const frame=b.closest('[data-mobile-index]');
 if(frame&&Number(frame.dataset.mobileIndex)!==featuredIndex){chooseFeatured(Number(frame.dataset.mobileIndex));return}
 const slide=currentFeatures()[featuredIndex];
 if(slide?.group){state.group=slide.group;state.status='all';state.query='';$('#search').value='';render();catalog.scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});}
 else detail(b.dataset.featureDetail);
 scheduleFeatured();
});
featuredStage.addEventListener('touchstart',e=>{
 if(e.touches.length!==1)return;
 featureTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};scheduleFeatured();
},{passive:true});
featuredStage.addEventListener('touchend',e=>{
 if(!featureTouch||!e.changedTouches.length)return;
 const dx=e.changedTouches[0].clientX-featureTouch.x,dy=e.changedTouches[0].clientY-featureTouch.y;
 featureTouch=null;
 if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.4){
  featureIgnoreClick=Date.now()+350;chooseFeatured(featuredIndex+(dx<0?1:-1));
 }else scheduleFeatured();
},{passive:true});
featuredStage.addEventListener('touchcancel',()=>{featureTouch=null;scheduleFeatured()},{passive:true});
featured.addEventListener('mouseenter',()=>{if(!mobileFeatured.matches){featuredHovered=true;scheduleFeatured()}});
featured.addEventListener('mouseleave',()=>{featuredHovered=false;scheduleFeatured()});
featured.addEventListener('focusin',e=>{if(!mobileFeatured.matches||e.target.matches(':focus-visible')){featuredFocus=true;scheduleFeatured()}});
featured.addEventListener('focusout',e=>{if(!featured.contains(e.relatedTarget)){featuredFocus=false;scheduleFeatured()}});
featured.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();chooseFeatured(featuredIndex+(e.key==='ArrowLeft'?-1:1))}});
document.addEventListener('visibilitychange',scheduleFeatured);
dialog.addEventListener('close',scheduleFeatured);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{featuredVisible=entries[0].isIntersecting;scheduleFeatured()},{threshold:.15}).observe(featured);


$('#hero-count').textContent=[...D.airsoft,...D.knives].filter(x=>x.owned).length;render();

// Direction-aware return navigation; original filters stay at the top of the document.
const dock=$('#scroll-dock'), toTop=$('#to-top');
let previousY=Math.max(0,window.scrollY), scrollTick=false, shownDock=false;
function setDock(show){
 if(shownDock===show)return;shownDock=show;dock.classList.toggle('visible',show);
 dock.inert=!show;dock.setAttribute('aria-hidden',String(!show));
}
function updateScrollUI(){
 scrollTick=false;
 const y=Math.max(0,window.scrollY),diff=y-previousY;
 if(y<220)setDock(false);
 else if(diff>8)setDock(false);
 else if(diff< -8)setDock(true);
 if(Math.abs(diff)>8||y<220) previousY=y;
 const floating=y>Math.max(500,window.innerHeight*.8);
 toTop.classList.toggle('visible',floating);toTop.setAttribute('aria-hidden',String(!floating));toTop.tabIndex=floating?0:-1;
}
window.addEventListener('scroll',()=>{if(!scrollTick){scrollTick=true;requestAnimationFrame(updateScrollUI)}},{passive:true});
window.addEventListener('resize',updateScrollUI,{passive:true});
toTop.addEventListener('click',()=>{setDock(false);window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
dock.querySelectorAll('[data-status]').forEach(b=>b.addEventListener('click',()=>window.scrollTo({top:0,behavior:'instant'})));
updateScrollUI();

function copyButton(x){
 return '<button class="copy-link" data-copy="'+state.tab+'/'+x.id+'">Скопировать ссылку</button>';
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-copy]');
 if(!b)return;
 const url=new URL(location.href);
 url.search='';url.hash=b.dataset.copy;
 try{await navigator.clipboard.writeText(url.href);b.textContent='Ссылка скопирована';
 setTimeout(()=>b.textContent='Скопировать ссылку',2000)}
 catch{window.prompt('Скопируйте ссылку',url.href)}
});
function openLinkedCard(){
 const m=/^#(airsoft|knives)\/(\d+)$/.exec(location.hash);
 if(dialog.open)dialog.close();
 if(!m)return;
 if(!D[m[1]].some(x=>x.id===Number(m[2])))return;
 if(state.tab!==m[1]){changeTab(m[1]);history.replaceState(null,'',location.href.split('#')[0]+m[0])}
 detail(Number(m[2]));
}
window.addEventListener('hashchange',openLinkedCard);
dialog.addEventListener('close',()=>{
 if(dialog.open){document.body.style.overflow='hidden';return}
 if(/^#(airsoft|knives)\//.test(location.hash))history.replaceState(null,'',location.href.split('#')[0]+'#'+state.tab);
});
document.querySelectorAll('.tab[data-tab] span').forEach(s=>s.textContent=D[s.parentNode.dataset.tab].length);
openLinkedCard();

function centerDots(root){
 root.querySelectorAll('.gallery-dots .active').forEach(dot=>{
  const row=dot.parentElement;
  row.scrollLeft=dot.offsetLeft+(dot.offsetWidth-row.clientWidth)/2;
 });
}
window.addEventListener('resize',()=>centerDots(catalog));
