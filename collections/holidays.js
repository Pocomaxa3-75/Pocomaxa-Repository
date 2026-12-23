(() => {
  const themes = {
    valentine: ['#ff8499','#ffc5a7','<path d="M12 21C-9 7 7-2 12 7C17-2 33 7 12 21"/>'],
    spring: ['#ffaac9','#ffe1a0',Array.from({length:5},(_,i)=>'<ellipse cx="12" cy="6" rx="4" ry="5" transform="rotate('+72*i+' 12 12)"/>').join('')+'<circle cx="12" cy="12" r="3" fill="#ffe09a"/>'],
    halloween: ['#ff8c32','#c39bff','<path fill="#adbc70" d="M10 7Q14 5 10 1L14 1L14 8Z"/><rect x="1" y="6" width="22" height="15" rx="7"/><ellipse cx="12" cy="13" rx="6" ry="8" fill="#ffad39"/><path fill="#351936" d="M4 13L7 9L10 13ZM14 13L17 9L20 13ZM6 15L10 16L12 15L14 16L18 15Q12 23 6 15"/>'],
    christmas: ['#ffca69','#ec6554','<path fill="#60cfaa" d="M12 2L5 11H8L2 19H22L16 11H19Z"/><path d="M10 19H14V23H10Z"/><circle cx="12" cy="4" r="2.4"/><circle cx="9" cy="13" r="1.7" fill="#ef6a52"/>'],
    newyear: ['#ffdc82','#96e7ff','<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 1V7M12 17V23M1 12H7M17 12H23M4 4L8 8M16 16L20 20M4 20L8 16M16 8L20 4"/></g><circle cx="12" cy="12" r="2"/>'],
    winter: ['#c3efff','#80d4ee',Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 12 12)" stroke="currentColor" fill="none" stroke-width="1.6" d="M12 12V1M8 4L12 8L16 4"/>').join('')]
  };
  function season(d) {
    const n=(d.getMonth()+1)*100+d.getDate();
    if(n>=1229||n<=102)return 'newyear';
    if(n>=103&&n<=107)return 'winter';
    if(n>=213&&n<=214)return 'valentine';
    if(n>=307&&n<=308)return 'spring';
    if(n>=1025&&n<=1031)return 'halloween';
    if(n>=1218&&n<=1228)return 'christmas';
    return '';
  }
  const bar=document.querySelector('.topbar');
  if(!bar)return;
  const preview=new URLSearchParams(location.search).get('holiday');
  const trim=document.createElement('div');
  trim.setAttribute('aria-hidden','true');
  trim.style.cssText='height:20px;margin-bottom:-20px;pointer-events:none;position:relative;z-index:1;background-position:center top;background-repeat:repeat-x';
  const hat=document.createElement('span');
  hat.setAttribute('aria-hidden','true');
  hat.style.cssText='position:absolute;left:-.24em;top:max(-.55em,-15px);width:1em;pointer-events:none;transform:rotate(-15deg)';
  hat.innerHTML='<svg viewBox="0 0 36 25" style="display:block;width:100%"><path fill="#db4048" d="M3 19Q14 -12 33 12Q24 7 27 19Z"/><circle cx="32" cy="13" r="4" fill="#fff"/><rect y="17" width="30" height="7" rx="3.5" fill="#fff"/></svg>';
  const logo=bar.querySelector('.wordmark');
  const scene=document.querySelector('.season-scene');
  const style=document.createElement('style');
  style.textContent=`
  .season-scene[data-season]{position:relative;isolation:isolate}
  .season-scene[data-season]::before{
    content:"";position:absolute;inset:0 min(0px,calc((100% - 100vw + 20px)/2)) -16px;z-index:-1;pointer-events:none;
    background:radial-gradient(ellipse 55% 75% at 98% 12%,var(--holiday-b),transparent),
      radial-gradient(ellipse 55% 100% at 0% 50%,var(--holiday-a),transparent),
      radial-gradient(ellipse 60% 40% at 65% 88%,var(--holiday-a),transparent);
    mask-image:linear-gradient(black 75%,transparent);
  }
  .season-scene[data-season]::after{
    content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
    background:var(--decoration) 61% 18%/76px no-repeat,var(--decoration) 55% 8%/26px no-repeat,var(--decoration) 68% 6%/40px no-repeat;
    opacity:.32;
  }
  @media(min-width:1001px){
    .season-scene[data-season] .featured{border-color:var(--holiday-edge);box-shadow:0 12px 40px #0005,0 0 34px var(--holiday-a)}
  }
  @media(max-width:1000px){
    .season-scene[data-season]::after{background:var(--decoration) right 0 top 24px/46px no-repeat,var(--decoration) right 54px top 30px/17px no-repeat;opacity:.18}
  }`;
  document.head.append(style);
  let last, timer;
  function update(){
    const now=new Date();
    const key=Object.prototype.hasOwnProperty.call(themes,preview)?preview:season(now);
    if(last!==key){
      last=key;
      trim.remove();
      scene.removeAttribute('data-season');
      hat.remove();
      if(logo && (key==='christmas'||key==='newyear')){
        logo.style.position='relative';
        logo.append(hat);
      }
      if(key){
        const [a,b,icon]=themes[key];
        const motif='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="'+a+'" color="'+a+'">'+icon+'</svg>';
        scene.dataset.season=key;
        scene.style.setProperty('--decoration','url("data:image/svg+xml,'+encodeURIComponent(motif)+'")');
        scene.style.setProperty('--holiday-a',a+'38');
        scene.style.setProperty('--holiday-b',b+'36');
        scene.style.setProperty('--holiday-edge',a+'80');
        const lights=Array.from({length:6},(_,i)=>{
          const x=20+i*40,y=2+24*(x/240)*(1-x/240);
          return '<g fill="'+(i%2?a:b)+'" transform="translate('+x+' '+y+')"><circle r="5" opacity=".12"/><circle r="2"/><circle r=".8" fill="white"/></g>';
        }).join('');
        const svg='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="20" color="'+a+'" fill="'+a+'"><path d="M0 1Q120 13 240 1" fill="none" stroke="'+a+'" opacity=".48"/>'+lights+'<g transform="translate(112 3) scale(.68)">'+icon+'</g></svg>';
        trim.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
        bar.after(trim);
      }
    }
    clearTimeout(timer);
    timer=setTimeout(update,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now+100);
  }
  update();
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
})();