'use strict';
const D=window.CATALOG, $=s=>document.querySelector(s), state={tab:location.hash==='#knives'?'knives':'airsoft',status:'all',group:'all',query:'',compact:false};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catalog=$('#catalog'), dialog=$('#detail');let detailItem=null,photoIndex=0;
const label=(item)=>item.owned?'В коллекции':state.tab==='knives'?'Вишлист':'Выбыло';
const statusClass=(item)=>item.owned?'current':state.tab==='knives'?'wishlist':'';
const stats=(items)=>[items.length,items.filter(x=>x.owned).length,items.filter(x=>!x.owned).length];
const groups=items=>[...new Set(items.map(x=>x.category))];
function card(x){return `<article class="card"><button class="photo" data-detail="${x.id}" aria-label="Открыть фотографии: ${escape(x.title)}"><span class="photo-bg"></span><img src="${x.photos[0]}" loading="lazy" alt="${escape(x.title)}">${x.photos.length>1?`<span class="photo-count">${x.photos.length} фото</span>`:''}</button><div class="card-body"><div class="meta"><span>${state.tab==='airsoft'?`№ ${String(x.id).padStart(2,'0')} · ${escape(x.category)}`:escape(x.brand)}</span><span class="status ${statusClass(x)}">${label(x)}</span></div><h3>${escape(x.title)}</h3>${x.steel?`<p class="steel">${escape(x.steel)}</p>`:''}${x.note?`<p class="history">${escape(x.note)}</p>`:''}<button class="details" data-detail="${x.id}">${x.note?'История и фотографии':'Подробнее'} →</button></div></article>`}
function render(){
const all=D[state.tab],counts=stats(all),other=state.tab==='airsoft'?'Выбыло':'Вишлист';
$('#section-name').textContent=state.tab==='airsoft'?'История страйкбольных реплик':'Коллекция ножей';
$('#section-caption').textContent=state.tab==='airsoft'?'В хронологическом порядке — от первых игр до коллекционных проектов.':'В наличии и в списке желаний, с группировкой по производителям.';
$('#stats').innerHTML=counts.map((n,i)=>`<div class="stat ${i===1?'owned':''}"><strong>${n}</strong><small>${['Всего','В коллекции',other][i]}</small></div>`).join('');
$('#other-label').textContent=other;
document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.tab===state.tab;b.classList.toggle('active',active);b.setAttribute('aria-selected',active)});
document.querySelectorAll('[data-status]').forEach(b=>b.classList.toggle('selected',b.dataset.status===state.status));
const options=state.tab==='airsoft'?groups(all):[...new Set(all.map(x=>x.brand))];
$('#group').innerHTML=`<option value="all">${state.tab==='airsoft'?'Все категории':'Все производители'}</option>`+options.map(g=>`<option value="${escape(g)}">${escape(g)}</option>`).join('');$('#group').value=state.group;
const q=state.query.toLocaleLowerCase('ru').trim();
const visible=all.filter(x=>(state.status==='all'||(state.status==='owned')===x.owned)&&(state.group==='all'||state.group===(state.tab==='airsoft'?x.category:x.brand))&&(!q||[x.title,x.brand,x.steel,x.note,x.category].some(s=>String(s??'').toLocaleLowerCase('ru').includes(q))));
$('#result-count').textContent=`Показано ${visible.length} из ${all.length}`;$('#reset').hidden=!(q||state.group!=='all'||state.status!=='all');
if(!visible.length)catalog.innerHTML='<div class="empty">Ничего не найдено. Измени параметры поиска.</div>';
else if(state.tab==='knives'){catalog.innerHTML=groups(visible).map(g=>{let items=visible.filter(x=>x.category===g);return `<h3 class="group-head">${escape(g)} <small>${items.filter(x=>x.owned).length} / ${items.length}</small></h3><div class="card-grid">${items.map(card).join('')}</div>`}).join('')}
else catalog.innerHTML='<div class="card-grid">'+visible.map(card).join('')+'</div>';
const summaryGroups=state.tab==='airsoft'?groups(all):groups(all);
$('#summary').innerHTML=`<h2>Итого: ${counts[1]} / ${counts[0]}</h2><div class="summary-grid">${summaryGroups.map(g=>{const s=stats(all.filter(x=>x.category===g));return `<div class="summary-row"><span>${escape(g)}</span><span>${s[1]} / ${s[0]}</span></div>`}).join('')}</div>`;
catalog.classList.toggle('compact',state.compact);
}
function changeTab(t){if(!D[t])return;state.tab=t;state.status='all';state.group='all';state.query='';$('#search').value='';history.replaceState(null,'','#'+t);render()}
function detail(id){detailItem=D[state.tab].find(x=>x.id===id);if(!detailItem)return;photoIndex=0;showDetail();dialog.showModal();document.body.style.overflow='hidden'}
function showDetail(){let x=detailItem;$('#detail-content').innerHTML=`<div class="detail-photo"><img id="large-photo" src="${x.photos[photoIndex]}" alt="${escape(x.title)} — фото ${photoIndex+1}">${x.photos.length>1?`<button class="gallery-nav prev" aria-label="Предыдущее фото">‹</button><button class="gallery-nav next" aria-label="Следующее фото">›</button>`:''}</div>${x.photos.length>1?`<div class="thumbs">${x.photos.map((p,i)=>`<button class="${i===photoIndex?'active':''}" data-photo="${i}" aria-label="Фото ${i+1}"><img src="${p}" alt=""></button>`).join('')}</div>`:''}<div class="detail-copy"><div class="meta"><span>${state.tab==='airsoft'?'№ '+x.id+' · ':''}${escape(x.category)}</span><span class="status ${statusClass(x)}">${label(x)}</span></div><h2 id="detail-title">${escape(x.title)}</h2>${x.steel?`<p class="steel">${escape(x.steel)}</p>`:''}${x.note?`<p class="history">${escape(x.note)}</p>`:''}</div>`}
function step(n){photoIndex=(photoIndex+n+detailItem.photos.length)%detailItem.photos.length;showDetail()}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>changeTab(b.dataset.tab)));
document.querySelectorAll('[data-status]').forEach(b=>b.addEventListener('click',()=>{state.status=b.dataset.status;render()}));
$('#group').addEventListener('change',e=>{state.group=e.target.value;render()});
$('#search').addEventListener('input',e=>{state.query=e.target.value;render()});
$('#reset').addEventListener('click',()=>{state.status=state.group='all';state.query='';$('#search').value='';render()});
$('#toggle-view').addEventListener('click',()=>{state.compact=!state.compact;$('#toggle-view').setAttribute('aria-pressed',state.compact);render()});
catalog.addEventListener('click',e=>{let b=e.target.closest('[data-detail]');if(b)detail(Number(b.dataset.detail))});
$('#detail-content').addEventListener('click',e=>{if(e.target.closest('.prev'))step(-1);else if(e.target.closest('.next'))step(1);else if(e.target.closest('[data-photo]')){photoIndex=Number(e.target.closest('[data-photo]').dataset.photo);showDetail()}else if(e.target.id==='large-photo')e.target.classList.toggle('zoomed')});
$('#close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.style.overflow=''});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
$('#hero-count').textContent=D.airsoft.length+D.knives.length;render();
