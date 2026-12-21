(async()=>{
const select=document.getElementById('locale'),valid=s=>['ru','en','es'].includes(s);
let saved;
try{saved=localStorage.getItem('rosLang')}catch{}
const forced=new URLSearchParams(location.search).get('lang');
let lang=valid(forced)?forced:saved;
select.onclick=e=>{
 const choice=e.target.closest('button')?.dataset.lang;
 if(!valid(choice))return;
 try{localStorage.setItem('rosLang',choice)}catch{}
 const url=new URL(location.href);
 url.searchParams.set('lang',choice);
 location.replace(url);
};
if(!valid(lang)){
 try{
 const r=await fetch('https://api.country.is/',{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(1350)});
 const {country:c}=await r.json();
 lang=c==='RU'?'ru':'AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE'.split(' ').includes(c)?'es':'en';
 }catch{lang='en'}
}
function launch(l){
 document.documentElement.lang=l;
 for(const button of select.children)button.setAttribute('aria-pressed',button.dataset.lang===l);
 const script=document.createElement('script');
 script.src=(l==='ru'?'app':'app-'+l)+'.js?v=19.0';
 script.onerror=()=>{if(l!=='ru')launch('ru')};
 document.head.append(script);
}
launch(lang);
})();