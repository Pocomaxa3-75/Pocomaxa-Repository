(async()=>{
const select=document.getElementById('locale'),valid=s=>['ru','en','es'].includes(s);
let saved;
try{saved=localStorage.getItem('rosLang')}catch{}
const forced=new URLSearchParams(location.search).get('lang');
let lang=valid(forced)?forced:saved;
select.onchange=()=>{
 const url=new URL(location.href);
 try{localStorage.removeItem('rosLang');if(valid(select.value))localStorage.setItem('rosLang',select.value)}catch{}
 url.searchParams.delete('lang');
 if(valid(select.value))url.searchParams.set('lang',select.value);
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
 document.documentElement.lang=select.value=l;
 const script=document.createElement('script');
 script.src=(l==='ru'?'app':'app-'+l)+'.js?v=19.0';
 script.onerror=()=>{if(l!=='ru')launch('ru')};
 document.head.append(script);
}
launch(lang);
})();