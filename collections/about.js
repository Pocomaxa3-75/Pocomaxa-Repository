(()=>{
const copy={
ru:['Обо мне','Юрий Кувшинов','Позывной Ros · Новосибирск','Ножами и оружием меня ещё в детстве увлёк отец. А со страйкболом я познакомился уже гораздо позже.',
'Страйкбол','В страйкбол я пришёл в 2011 году. Всё это время играл в одной команде — 3d Ranger Battalion, 75th Ranger Regiment. Сначала мы моделировали рейнджеров образца 2001 года. К 2019-му бо́льшая часть команды ушла «на пенсию», а те, кто остался, перешли на снаряжение образца 2014 года и новее.',
'С 2013 года я командовал сначала нашей командой, потом тактической группой, которая объединяла рейнджеров со всей Сибири.',
'Все эти годы я пулемётил. Играл с M249, M60 и Mk46 — все три от Техаса.',
'Снова в игре','В начале 2021 года я уехал из России по работе и на несколько лет выпал из страйкбола. Коллекцию при этом продолжал собирать. Летом 2025-го приехал в Новосибирск и решил заодно вернуться в игру. На этот раз — с газухой.',
'В GBBR (Gas Blowback Rifle) меня зацепила механика. Чувствуешь отдачу, слышишь, как ходит затвор. После сезона 2025 года я решил перейти на ABBR (Air Blowback Rifle). По сути, это та же газуха, только на сжатом воздухе. Вся механика на месте, а проблем с газом на сибирском холоде нет.',
'Ножи','А с ножами всё просто. Нравятся — вот и собираю.',
'Зачем этот сайт','Сначала у меня была заметка в айфоне. Я записывал туда, что у меня уже есть, что было раньше и что ещё хочется купить. А когда кто-то из друзей спрашивал, что я собираю, хотелось показать и фотографии. Теперь просто отправляю ссылку.'],
en:['About me','Yuri Kuvshinov','Call sign Ros · Novosibirsk','My dad got me interested in knives and firearms when I was a kid. These days I collect knives and airsoft replicas.',
'Airsoft','I started playing airsoft in 2011 and stayed with the same team, 3d Ranger Battalion, 75th Ranger Regiment. We started out recreating the Rangers’ 2001 kit. By 2019 most of the team had “retired” and the rest switched to gear from 2014 onwards.',
'In 2013 I started leading our team. Later I led a task group that brought together Ranger teams from across Siberia.',
'I played as a machine gunner the whole time. My M249, M60 and Mk46 were all built by Texas.',
'Back in the game','In early 2021 I left Russia for work. I stopped playing for a few years but kept collecting. When I came back to Novosibirsk for the summer in 2025, I decided to play again, this time with gas blowback rifles.',
'What hooked me on GBBRs (Gas Blowback Rifles) was the feel of the recoil and the sound of the bolt cycling. After the 2025 season I decided to switch to an ABBR (Air Blowback Rifle). Same mechanics, but it runs on compressed air, so I can skip the hassle of using gas in the Siberian cold.',
'Knives','Knives are simple. I like them, so I collect them.',
'Why this site?','It started as a note on my iPhone. I kept track of what I had, what I used to own and what I wanted to buy. When friends asked what I collected, I wanted to show them the photos too. Now I just send a link.'],
es:['Sobre mí','Yuri Kuvshinov','Indicativo Ros · Novosibirsk','Mi padre me contagió la afición por los cuchillos y las armas cuando era niño. Hoy colecciono cuchillos y réplicas de airsoft.',
'Airsoft','Empecé a jugar al airsoft en 2011 y siempre jugué en el mismo equipo, 3d Ranger Battalion, 75th Ranger Regiment. Al principio recreábamos el equipamiento de los Rangers de 2001. Para 2019, la mayoría del equipo ya se había «jubilado» y los que quedaron pasaron a usar equipo de 2014 en adelante.',
'En 2013 empecé a dirigir el equipo. Más tarde estuve al frente de un grupo táctico que reunía a los equipos de Rangers de toda Siberia.',
'Siempre jugué de ametrallador. Usé una M249, una M60 y una Mk46, las tres preparadas por Texas.',
'De vuelta al juego','A principios de 2021 me fui de Rusia por trabajo. Dejé de jugar unos años, pero seguí coleccionando. En el verano de 2025 volví a Novosibirsk y decidí aprovechar para volver al airsoft, esta vez con réplicas de gas.',
'Lo que me enganchó de los GBBR (Gas Blowback Rifle) fue sentir el retroceso y oír el cerrojo en cada disparo. Tras la temporada de 2025 decidí pasarme al ABBR (Air Blowback Rifle). Mantiene toda la mecánica, pero funciona con aire comprimido y me ahorra los problemas del gas con el frío de Siberia.',
'Cuchillos','Lo de los cuchillos es sencillo. Me gustan y los colecciono.',
'¿Por qué esta página?','Todo empezó con una nota en el iPhone. Apuntaba lo que tenía, lo que había tenido y lo que quería comprar. Cuando mis amigos me preguntaban qué coleccionaba, también quería enseñarles las fotos. Ahora solo les mando un enlace.']
};
const main=document.querySelector('main'),page=document.createElement('main'),tab=document.createElement('a');
page.className='wrap bio';page.hidden=true;main.after(page);
tab.href=location.href.split('#')[0]+'#about';tab.className='bio-tab';
document.querySelector('.topbar .tabs').append(tab);
const link=(k,t)=>'<a href="'+location.href.split('#')[0].replaceAll('&','&amp;').replaceAll('"','&quot;')+'#'+k+'">'+t+' →</a>';
function render(){
const eventName=({ru:'Пограничный конфликт 13',es:'Conflicto fronterizo 13'})[document.documentElement.lang]||'Border Conflict 13';
const c=copy[document.documentElement.lang]||copy.en;
tab.textContent=c[0];
if(page.hidden)return;
const intro=c===copy.ru?'А заодно, раз уж вы здесь, представлюсь. Меня зовут Юрий Кувшинов, я из Новосибирска. В страйкболе меня знают как Ros.':c===copy.es?'Ya que estás aquí, me presento. Soy Yuri Kuvshinov, de Novosibirsk. En el airsoft me conocen como Ros.':'Since you’re here, let me introduce myself. I’m Yuri Kuvshinov from Novosibirsk. My airsoft friends know me as Ros.';
page.innerHTML=`<header><h1>${c[13]}</h1><p>${c[14]}</p></header>
<section><img src="assets/bio/early.webp" width="1200" height="800" alt="${c[1]} · Ros"><div><p>${intro}</p><p>${c[3]}</p></div></section>
<section class="squad"><h2>${c[4]}</h2>
<figure><a href="assets/bio/friends.webp" target="_blank" rel="noopener"><img src="assets/bio/friends.webp" width="1824" height="620" loading="lazy" alt="3d Ranger Battalion · ${eventName}"></a><figcaption>${eventName}</figcaption></figure>
<div><p>${c[5]}</p><p>${c[6]}</p><p>${c[7]}</p></div>
<a href="assets/bio/later.webp" target="_blank" rel="noopener"><img src="assets/bio/later.webp" width="1600" height="760" loading="lazy" alt="3d Ranger Battalion · 2014+"></a></section>
<section><img class="field" src="assets/bio/field.webp" width="860" height="1290" loading="lazy" alt="Ros · © Elena Zakharova"><div><h2>${c[8]}</h2><p>${c[9]}</p><p>${c[10]}</p>${link('airsoft',c[4])}</div></section>
<section><img class="evening" src="assets/bio/evening.webp" width="960" height="1280" alt="${c[1]}"><div><h2>${c[11]}</h2><p>${c[12]}</p>${link('knives',c[11])}</div></section>`;
}
function sync(){
const active=location.hash==='#about';
main.hidden=active;page.hidden=!active;
document.body.classList.toggle('on-bio',active);
if(active)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
render();if(active)window.scrollTo(0,0);
}
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.addEventListener('hashchange',sync);
document.addEventListener('click',e=>{
const b=e.target.closest('[data-tab],[data-home]');
if(!page.hidden&&b){location.hash=b.dataset.tab||'airsoft';sync()}
});
sync();
})();