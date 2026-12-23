(() => {
  const themes={
    christmas:['#08241d','#e5c48b','Рождество','Christmas','Navidad'],
    newyear:['#121929','#efcf96','Новый год','New Year','Año Nuevo'],
    winter:['#10273a','#bcddf6','Зимние праздники','Winter holidays','Fiestas de invierno'],
    pirate:['#092627','#e5bb7a','День пирата','Pirate Day','Día del Pirata'],
    halloween:['#25150f','#eda76b','Хэллоуин','Halloween','Halloween'],
    spring:['#2a1724','#f3c3cf','8 марта','8 March','8 de marzo'],
    valentine:['#310f18','#f7bdac','День влюблённых',"Valentine’s Day",'San Valentín']
  };
  function season(d) {
    const n=(d.getMonth()+1)*100+d.getDate();
    if(n>=1229||n<=102)return 'newyear';
    if(n>=103&&n<=107)return 'winter';
    if(n>=213&&n<=214)return 'valentine';
    if(n>=307&&n<=308)return 'spring';
    if(n===919)return 'pirate';
    if(n>=1025&&n<=1031)return 'halloween';
    if(n>=1218&&n<=1228)return 'christmas';
    return '';
  }
  const preview=new URLSearchParams(location.search).get('holiday');
  const body=document.body;
  const label=document.createElement('div');
  label.className='season-label';
  let timer;
  function update(){
    const now=new Date();
    const key=Object.hasOwn(themes,preview)?preview:season(now);
    if(key){
      const theme=themes[key];
      body.dataset.holiday=key;
      body.style.setProperty('--velvet',theme[0]);
      body.style.setProperty('--foil',theme[1]);
      body.style.setProperty('--portrait','url("assets/season/'+key+'.webp")');
      label.textContent=theme[({ru:2,en:3,es:4})[document.documentElement.lang]||3];
      document.querySelector('.heading-copy').prepend(label);
    }else{
      delete body.dataset.holiday;
      label.remove();
      for(const p of ['--velvet','--foil','--portrait'])body.style.removeProperty(p);
    }
    clearTimeout(timer);
    timer=setTimeout(update,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now+100);
  }
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  update();
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
})();