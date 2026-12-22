(()=>{'use strict';
if(window.YS_REGION?.preview||/\/(?:region-preview|region-template)\.html$/.test(location.pathname))return;
const METRICA=113811855,GOOGLE='G-5563LZT5NL',KEY='yuraseek-analytics-consent';let started=false,sessionChoice=null;
const en=document.documentElement.lang==='en',t=(ru,enText)=>en?enText:ru;
const OWNER_KEY='yuraseek-owner-mode';
function isOwner(){try{if(localStorage.getItem(OWNER_KEY)==='1')return true;}catch{}return document.cookie.split(';').some(c=>c.trim()===OWNER_KEY+'=1');}
function stopOwnerTracking(){window['ga-disable-G-5563LZT5NL']=true;if(started&&typeof window.ym==='function')window.ym(METRICA,'destruct');}
const ownerAtStart=isOwner();
function syncSettings(key){
 if(key===OWNER_KEY||key===null){
  if(isOwner()!==ownerAtStart){stopOwnerTracking();location.reload();return;}
 }
 if(ownerAtStart||!(key===KEY||key===null))return;
 sessionChoice=null;const value=choice();
 document.getElementById('ys-consent')?.remove();
 if(value==='yes')start();
 else if(started){stopOwnerTracking();location.reload();}
 else if(value!=='no')show();
}
window.addEventListener('storage',e=>{if(!e.storageArea||e.storageArea===window.localStorage)syncSettings(e.key);});
window.addEventListener('pageshow',e=>{if(e.persisted)syncSettings(null);});
function pageLocation(){const url=new URL(location.origin+location.pathname),source=new URLSearchParams(location.search);for(const key of ['utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content','utm_source_platform','gclid','dclid','gbraid','wbraid','yclid']){const value=source.get(key);if(value)url.searchParams.set(key,value);}return url.href;}

if(ownerAtStart){
 stopOwnerTracking();
 const ownerLink=document.createElement('a');ownerLink.id='ys-owner-status';ownerLink.href='/owner.html';ownerLink.textContent=location.pathname.startsWith('/en/')?'Owner mode: your visits are excluded':'Режим владельца: ваши визиты не учитываются';ownerLink.style.cssText='display:block;text-align:center;margin:12px auto;width:fit-content;max-width:100%;padding:12px;box-sizing:border-box;color:#496270;font:13px/1.5 system-ui;text-underline-offset:3px';document.body.append(ownerLink);
 return;
}

function load(src){const s=document.createElement('script');s.async=true;s.src=src;document.head.append(s);}
function start(){if(isOwner()||started||!['yuraseek.com','www.yuraseek.com'].includes(location.hostname))return;started=true;
 window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};window.ym.l=Date.now();load('https://mc.yandex.ru/metrika/tag.js?id='+METRICA);ym(METRICA,'init',{clickmap:false,webvisor:false,trackLinks:true,accurateTrackBounce:true,referrer:document.referrer,url:pageLocation()});
 if(GOOGLE){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config',GOOGLE,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:pageLocation()});load('https://www.googletagmanager.com/gtag/js?id='+GOOGLE);}}
function choice(){if(sessionChoice!==null)return sessionChoice;try{return localStorage.getItem(KEY);}catch{return null;}}
function choose(value){sessionChoice=value;try{localStorage.setItem(KEY,value);}catch{}document.getElementById('ys-consent')?.remove();if(value==='yes')start();else if(started){stopOwnerTracking();location.reload();}}
function show(){if(document.getElementById('ys-consent'))return;const box=document.createElement('aside');box.id='ys-consent';box.setAttribute('aria-label',t('Cookies для статистики','Analytics cookies'));box.innerHTML="<p>Разрешить cookies для статистики? Они помогают понять, как используют сайт.</p><details><summary>Подробнее</summary><p>С вашего согласия Google Analytics и Яндекс Метрика собирают статистику посещений. Можно отказаться и пользоваться сайтом. Изменить выбор можно в разделе «Настройки cookies» внизу страницы.</p><p><a href=\"https://policies.google.com/privacy?hl=ru\" target=\"_blank\" rel=\"noopener\">Политика Google</a> · <a href=\"https://yandex.ru/legal/confidential/\" target=\"_blank\" rel=\"noopener\">Политика Яндекса</a></p></details><div class=\"ys-consent-actions\"><button type=\"button\" data-consent=\"yes\">Принять</button><button type=\"button\" data-consent=\"no\">Отклонить</button></div>";if(en){box.querySelector('p').textContent='Allow analytics cookies? They help us understand how the site is used.';box.querySelector('summary').textContent='Learn more';box.querySelector('a[href*="google"]').href='https://policies.google.com/privacy?hl=en';box.querySelector('details p').textContent='With your consent, Google Analytics and Yandex Metrica collect usage statistics. You can decline and still use the site. Change your choice using Cookie settings at the bottom of the page.';box.querySelectorAll('details a').forEach(a=>a.textContent=a.href.includes('google')?'Google privacy policy':'Yandex privacy policy');box.querySelector('[data-consent=yes]').textContent='Accept';box.querySelector('[data-consent=no]').textContent='Decline';}box.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.consent));document.body.append(box);}
const style=document.createElement('style');style.textContent="#ys-consent{position:fixed;z-index:10000;bottom:16px;left:16px;box-sizing:border-box;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 110px);overflow:auto;padding:12px 14px;background:#fff;color:#233f50;border:1px solid #dbe3e6;border-radius:10px;box-shadow:0 3px 18px #233f5018;font:13px/1.45 system-ui,sans-serif}#ys-consent p{margin:0 0 8px}#ys-consent details{margin:0 0 10px}#ys-consent summary{width:fit-content;cursor:pointer;text-decoration:underline;text-underline-offset:3px}#ys-consent details p{margin:8px 0 0;color:#526776}#ys-consent a{color:inherit}#ys-consent .ys-consent-actions{display:flex;gap:8px}#ys-consent button{flex:1;min-height:44px;border:1px solid #beced5;border-radius:7px;padding:7px 12px;font:inherit;cursor:pointer;background:#fff;color:#233f50}#ys-consent button:hover{background:#f0f5f6}#ys-consent button:focus-visible,#ys-consent summary:focus-visible{outline:2px solid #b65337;outline-offset:3px}#ys-privacy{display:block;margin:12px auto;min-height:44px;padding:10px 14px;border:0;background:transparent;color:#496270;text-decoration:underline;text-underline-offset:3px;font:13px/1.5 system-ui;cursor:pointer}#ys-privacy:hover{color:#903920}@media(max-width:700px){body.country-page #ys-consent{bottom:82px}}";document.head.append(style);
const settings=document.createElement('button');settings.id='ys-privacy';settings.type='button';settings.textContent=t('Настройки cookies','Cookie settings');settings.onclick=show;document.body.append(settings);if(choice()==='yes')start();else if(choice()!=='no')show();
function track(event){if(!started||isOwner()||choice()!=='yes')return;const params={region:window.YS_REGION?.slug||'home',language:en?'en':'ru'};window.ym?.(METRICA,'reachGoal',event,params);window.gtag?.('event',event,params);}
document.addEventListener('ys:analytics',e=>{if(['copy_list','share_trip','download_points','open_trip','add_place','remove_place','route_ready','hotel_search','open_hotel_provider'].includes(e.detail?.event))track(e.detail.event);});
document.addEventListener('ys:mobile-pick',e=>track(e.detail?.added?'add_place':'remove_place'));
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.href.includes('instagram.com'))track('instagram');else if(a?.href.includes('google.com/maps/'))track('open_google_maps');});
})();
