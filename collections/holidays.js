(() => {
  const themes = {
    pirate: ['#f3cb82','#21bbae','<path d="M12 0L15 9L24 12L15 15L12 24L9 15L0 12L9 9Z"/><circle cx="12" cy="12" r="3" fill="#143340"/>'],
    valentine: ['#ff8499','#ffc5a7','<path d="M12 21C-9 7 7-2 12 7C17-2 33 7 12 21"/>'],
    spring: ['#ffaac9','#ffe1a0',Array.from({length:5},(_,i)=>'<ellipse cx="12" cy="6" rx="4" ry="5" transform="rotate('+72*i+' 12 12)"/>').join('')+'<circle cx="12" cy="12" r="3" fill="#ffe09a"/>'],
    halloween: ['#ff8c32','#c39bff','<path fill="#adbc70" d="M10 7Q14 5 10 1L14 1L14 8Z"/><rect x="1" y="6" width="22" height="15" rx="7"/><ellipse cx="12" cy="13" rx="6" ry="8" fill="#ffad39"/><path fill="#351936" d="M4 13L7 9L10 13ZM14 13L17 9L20 13ZM6 15L10 16L12 15L14 16L18 15Q12 23 6 15"/>'],
    christmas: ['#ffca69','#ec6554','<path fill="#60cfaa" d="M12 2L5 11H8L2 19H22L16 11H19Z"/><path d="M10 19H14V23H10Z"/><circle cx="12" cy="4" r="2.4"/><circle cx="9" cy="13" r="1.7" fill="#ef6a52"/>'],
    newyear: ['#ffdc82','#96e7ff','<g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 1V7M12 17V23M1 12H7M17 12H23M4 4L8 8M16 16L20 20M4 20L8 16M16 8L20 4"/></g><circle cx="12" cy="12" r="2"/>'],
    winter: ['#c3efff','#80d4ee',Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 12 12)" stroke="currentColor" fill="none" stroke-width="1.6" d="M12 12V1M8 4L12 8L16 4"/>').join('')]
  };
  function illustration(key,a,b,icon){
    const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const stamp=(x,y,size,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size/24}) translate(-12 -12)">${icon}</g>`;
    const stars=series(36,i=>`<circle cx="${12+i*73%375}" cy="${8+i*i*17%150}" r="${.5+i%3*.5}" opacity=".6"/>`);
    let art='';
    if(key==='pirate'){
      art=`<g stroke="${a}" fill="none">
      <circle cx="115" cy="90" r="64"/><circle cx="115" cy="90" r="58" stroke-width="5" stroke-dasharray="1 4"/>
      ${series(8,i=>`<g transform="translate(115 90) rotate(${i*45})"><path opacity=".22" d="M0 0V-170"/><path d="M-8 -8L0 -${i%2?42:76}L8 -8L0 0Z"/><path fill="${a}" d="M-8 -8L0 -${i%2?42:76}V0Z"/></g>`)}
      <path stroke-width="2" stroke-dasharray="5 6" d="M16 141C85 165 204 165 216 79S364 26 364 68"/>
      <path stroke="#ff855d" stroke-width="4" d="M354 64l19 18m-19 0l19 -18"/>
      <path d="M230 134Q277 148 345 130M241 144Q284 156 331 141M286 120V35M256 117V60M313 115V59"/>
      </g><path d="M221 109Q276 126 346 105L321 129H247Z M280 49Q253 80 269 105L281 106Z M291 46Q317 70 304 104L291 106Z M251 65L224 104L251 108Z M318 68L343 99L318 104Z"/>
      <path fill="#131a21" d="M286 34q19 -13 42 0q-18 -1 -42 16Z"/><circle cx="300" cy="36" r="4"/>`;
    }else if(key==='halloween'){
      art='<circle cx="228" cy="80" r="65" fill="url(#moon)"/><path fill="#241933" d="M80 142Q156 102 227 125T358 122L325 147Z"/>'+
      series(5,i=>`<path transform="translate(${86+i*48} ${40+i*37%62}) scale(${.5+i%3*.3})" fill="#100e21" d="M-24 -8Q-10 -10 0 0Q10 -10 24 -8L16 2Q6 0 0 10Q-6 0 -16 2Z"/>`)+stamp(150,115,76,-8)+stamp(201,131,45,9);
    }else if(key==='spring'){
      art='<path fill="none" stroke="#a5d6b2" stroke-width="3" d="M32 158Q152 132 226 64L365 22M146 120L143 44M212 78L313 107"/>'+
      [[78,146,30],[137,106,55],[143,55,38],[202,85,68],[268,51,45],[298,102,37],[335,30,25]].map(([x,y,s])=>stamp(x,y,s,x)).join('');
    }else if(key==='newyear'){
      art=[[119,93,49],[227,76,72],[319,108,36]].map(([x,y,r],j)=>series(32,i=>`<path transform="translate(${x} ${y}) rotate(${i*11.25})" stroke="${j===1?a:b}" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5 16 4 2 8" fill="none" d="M0 9Q-3 23 0 ${r*(i%2?.73:1)}"/>`)).join('');
    }else if(key==='valentine'){
      art=series(2,i=>`<path transform="translate(${163+i*78} 85) rotate(${i?14:-14})" fill="none" stroke="${i?a:b}" stroke-width="3" d="M0 59C-140 -29 -29 -83 0 -30C29 -83 140 -29 0 59Z"/>`)+stamp(315,46,26,12)+stamp(81,107,19,-20);
    }else{
      art='<circle cx="245" cy="67" r="49" fill="url(#moon)"/><path fill="#adcada" opacity=".54" d="M28 138L128 59L181 110L219 78L288 121L340 79L395 146Z"/>'+
      series(16,i=>`<path transform="translate(${60+18*i} 146) scale(${.35+i*13%9/14})" fill="#0c3135" d="M0 -86L-16 -47H-10L-24 -21H-16L-31 0H31L16 -21H24L10 -47H16Z"/>`)+
      (key==='christmas'?stamp(176,96,123)+stamp(112,117,72):stamp(154,63,66)+stamp(299,39,36));
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180" color="${a}" fill="${a}"><defs><linearGradient id="moon" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity=".15"/></linearGradient></defs>${stars}${art}</svg>`;
  }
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
  .season-scene[data-season] .section-header{position:relative;isolation:isolate}
  .season-scene[data-season] .section-header::before{
    content:"";position:absolute;inset:18px 3% auto auto;z-index:-1;pointer-events:none;
    width:43%;height:calc(100% - 116px);max-height:200px;min-height:88px;
    background:var(--decoration) center / contain no-repeat;
    opacity:.93;filter:drop-shadow(0 3px 12px #0003);
  }
  .season-scene[data-season] .stats{ text-shadow:0 2px 6px #06101a }
  @media(min-width:1001px){
    .season-scene[data-season] .featured{border-color:var(--holiday-edge);box-shadow:0 12px 40px #0006,0 0 38px var(--holiday-a)}
  }
  @media(max-width:1000px){
    .season-scene[data-season] .section-header::before{right:0;width:40%;opacity:.65;min-height:70px}
  }
  @media(max-width:650px){
    .season-scene[data-season] .section-header::before{width:56%;top:16px;right:-8px;height:88px;opacity:.46;mask-image:linear-gradient(90deg,transparent,#000 48%)}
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
        const motif=illustration(key,a,b,icon);
        scene.dataset.season=key;
        scene.style.setProperty('--decoration','url("data:image/svg+xml,'+encodeURIComponent(motif)+'")');
        scene.style.setProperty('--holiday-a',a+'52');
        scene.style.setProperty('--holiday-b',b+'58');
        scene.style.setProperty('--holiday-edge',a+'aa');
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