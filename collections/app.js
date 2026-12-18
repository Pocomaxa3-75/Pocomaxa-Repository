'use strict';
const D=window.CATALOG, $=s=>document.querySelector(s);
const state={tab:location.hash==='#knives'?'knives':'airsoft',status:'all',group:'all',query:'',compact:false};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catalog=$('#catalog'),dialog=$('#detail');let detailItem=null,photoIndex=0;const cardIndexes=new Map();
const key=x=>state.tab+':'+x.id;
const label=x=>x.owned?'В коллекции':state.tab==='knives'?'Вишлист':'Выбыло';
const statusClass=x=>x.owned?'current':state.tab==='knives'?'wishlist':'';
const stats=items=>[items.length,items.filter(x=>x.owned).length,items.filter(x=>!x.owned).length];
const groups=items=>[...new Set(items.map(x=>x.category))];
const itemById=id=>D[state.tab].find(x=>x.id===Number(id));
function slides(x){
  const studio=(x.studio||[]).map(src=>({src,kind:'studio',tag:'ИИ-визуализация',caption:'Иллюстрация модели, созданная ИИ по исходному фото; не документальный снимок экземпляра.'}));
  const source=x.photos.map(src=>({src,kind:'source',tag:'',caption:'Исходное фото из каталога.'}));
  const result=[...studio,...source];
  if(result.length<4&&source.length){
    const angles=['28% 45%','76% 55%'];
    for(let i=0;i<Math.min(2,4-result.length);i++)result.push({src:source[0].src,kind:'detail',tag:'Деталь фото',origin:angles[i],caption:'Увеличенный фрагмент исходного фото, не отдельный ракурс.'});
  }
  return result;
}
const at=(x,i)=>slides(x)[i]||slides(x)[0];
const img=(x,s,extra='')=>`<img src="${esc(s.src)}" alt="${esc(x.title)}" ${extra} draggable="false">`;
function viewAttrs(s){return `data-kind="${s.kind}" style="--origin:${s.origin||'center'}"`}
function buttons(n){return n>1?`<button class="gallery-nav prev" data-step="-1" aria-label="Предыдущее фото">‹</button><button class="gallery-nav next" data-step="1" aria-label="Следующее фото">›</button>`:''}
function dots(n,i){return n>1?`<div class="gallery-dots" aria-label="Изображения">${Array.from({length:n},(_,j)=>`<button data-index="${j}" class="${i===j?'active':''}" aria-label="Изображение ${j+1}" aria-pressed="${i===j}"></button>`).join('')}</div>`:''}
function galleryContents(x,i){const ss=slides(x),s=ss[i];return `<button class="photo" data-detail="${x.id}" ${viewAttrs(s)} aria-label="Открыть галерею: ${esc(x.title)}">${img(x,s,'loading="lazy"')}</button><span class="image-kind">${s.tag}</span><span class="photo-num">${i+1} / ${ss.length}</span>${buttons(ss.length)}${dots(ss.length,i)}`}
function card(x){const i=cardIndexes.get(key(x))||0;return `<article class="card"><div class="gallery" data-gallery="${x.id}">${galleryContents(x,i)}</div><div class="card-body"><div class="meta"><span>${state.tab==='airsoft'?`№ ${String(x.id).padStart(2,'0')} · ${esc(x.category)}`:esc(x.brand)}</span><span class="status ${statusClass(x)}">${label(x)}</span></div><h3>${esc(x.title)}</h3>${x.steel?`<p class="steel">${esc(x.steel)}</p>`:''}${x.note?`<p class="history">${esc(x.note)}</p>`:''}<button class="details" data-detail="${x.id}">${x.note?'Читать историю':'Подробнее'} →</button></div></article>`}
function render(){
 const all=D[state.tab],counts=stats(all),other=state.tab==='airsoft'?'Выбыло':'Вишлист';
 $('#section-name').textContent=state.tab==='airsoft'?'История страйкбола':'Коллекция ножей';
 $('#section-caption').textContent=state.tab==='airsoft'?'От первого привода до коллекционных проектов.':'Коллекция и список желаний по производителям.';
 $('#stats').innerHTML=counts.map((n,i)=>`<div class="stat ${i===1?'owned':''}"><strong>${n}</strong><small>${['Всего','В коллекции',other][i]}</small></div>`).join('');
 $('#other-label').textContent=other;
 document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.tab===state.tab;b.classList.toggle('active',active);b.setAttribute('aria-selected',active)});
 document.querySelectorAll('[data-status]').forEach(b=>{const active=b.dataset.status===state.status;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active)});
 const options=state.tab==='airsoft'?groups(all):[...new Set(all.map(x=>x.brand))];
 $('#group').innerHTML=`<option value="all">${state.tab==='airsoft'?'Все категории':'Все производители'}</option>`+options.map(g=>`<option value="${esc(g)}">${esc(g)}</option>`).join('');$('#group').value=state.group;
 const q=state.query.toLocaleLowerCase('ru').trim();
 const visible=all.filter(x=>(state.status==='all'||(state.status==='owned')===x.owned)&&(state.group==='all'||state.group===(state.tab==='airsoft'?x.category:x.brand))&&(!q||[x.title,x.brand,x.steel,x.note,x.category].some(s=>String(s??'').toLocaleLowerCase('ru').includes(q))));
 $('#result-count').textContent=`Показано ${visible.length} из ${all.length}`;$('#reset').hidden=!(q||state.group!=='all'||state.status!=='all');
 if(!visible.length)catalog.innerHTML='<div class="empty">Ничего не найдено. Измени параметры поиска.</div>';
 else if(state.tab==='knives')catalog.innerHTML=groups(visible).map(g=>{let items=visible.filter(x=>x.category===g);return `<h3 class="group-head">${esc(g)} <small>${items.filter(x=>x.owned).length} / ${items.length}</small></h3><div class="card-grid">${items.map(card).join('')}</div>`}).join('');
 else catalog.innerHTML='<div class="card-grid">'+visible.map(card).join('')+'</div>';
 $('#summary').innerHTML=`<h2>Итого: ${counts[1]} / ${counts[0]}</h2><div class="summary-grid">${groups(all).map(g=>{const s=stats(all.filter(x=>x.category===g));return `<div class="summary-row"><span>${esc(g)}</span><span>${s[1]} / ${s[0]}</span></div>`}).join('')}</div>`;
 catalog.classList.toggle('compact',state.compact);
}
function changeTab(t){if(!D[t])return;state.tab=t;state.status='all';state.group='all';state.query='';$('#search').value='';history.replaceState(null,'','#'+t);render();window.scrollTo({top:0,behavior:'auto'})}
function setCard(g,i,relative=false){const x=itemById(g.dataset.gallery);if(!x)return;const n=slides(x).length;const current=cardIndexes.get(key(x))||0;const index=((relative?current+i:i)+n)%n;cardIndexes.set(key(x),index);const focused=g.contains(document.activeElement);const oldStep=document.activeElement?.dataset?.step;const oldDot=document.activeElement?.dataset?.index;g.innerHTML=galleryContents(x,index);if(focused){if(oldStep!==undefined)g.querySelector(`[data-step="${oldStep}"]`)?.focus({preventScroll:true});else if(oldDot!==undefined)g.querySelector(`[data-index="${index}"]`)?.focus({preventScroll:true})}}
function detail(id){detailItem=itemById(id);if(!detailItem)return;photoIndex=cardIndexes.get(key(detailItem))||0;showDetail();dialog.showModal();document.body.style.overflow='hidden'}
function showDetail(){const x=detailItem,ss=slides(x),s=ss[photoIndex];$('#detail-content').innerHTML=`<div class="detail-photo" ${viewAttrs(s)}>${img(x,s,'id="large-photo"')}<span class="image-kind">${s.tag}</span>${buttons(ss.length)}</div><div class="thumbs">${ss.map((p,i)=>`<button class="${i===photoIndex?'active':''}" ${viewAttrs(p)} data-photo="${i}" aria-label="Изображение ${i+1}" aria-pressed="${i===photoIndex}">${img(x,p,'loading="lazy"')}</button>`).join('')}</div><p class="gallery-caption">${photoIndex+1} / ${ss.length} · ${s.caption}</p><div class="detail-copy"><div class="meta"><span>${state.tab==='airsoft'?'№ '+x.id+' · ':''}${esc(x.category)}</span><span class="status ${statusClass(x)}">${label(x)}</span></div><h2 id="detail-title">${esc(x.title)}</h2>${x.steel?`<p class="steel">${esc(x.steel)}</p>`:''}${x.note?`<p class="history">${esc(x.note)}</p>`:''}</div>`}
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
$('#hero-count').textContent=D.airsoft.length+D.knives.length;render();
