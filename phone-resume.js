// The directory links supply the localized region names and the exact selection keys.
const nav=document.querySelector('.home-dest-nav');
const phone=matchMedia('(max-width:700px)');
// Region publications update the cards even if the directory has not been rebuilt yet.
const directory=nav.querySelector('.home-dest-links');
const byPath=new Map(Array.from(directory.querySelectorAll('a[data-trip-key]'),a=>[a.pathname,a]));
const regions=Array.from(document.querySelectorAll('#destination-cards a.country'),a=>{
  const id=a.pathname.split('/').pop().replace(/\.html$/,'');
  const label=a.querySelector('h3')?.textContent.trim();
  if(!id||!label||a.origin!==location.origin)return null;
  let link=byPath.get(a.pathname);
  if(!link){
    link=document.createElement('a');link.href=a.pathname+'#choose';
    link.dataset.tripKey=id+'-selection-v1';
  }
  if(link.textContent!==label)link.textContent=label;
  return link;
}).filter(Boolean);
const visible=Array.from(directory.querySelectorAll('a[data-trip-key]'));
if(regions.length&&(visible.length!==regions.length||regions.some((link,i)=>link!==visible[i])))directory.replaceChildren(...regions);
const picker=nav.querySelector('.dest-picker');
if(picker){
  const destinations=nav.querySelectorAll('[data-trip-key]');
  const setDestination=()=>destinations.forEach(a=>a.hash=phone.matches?'geography':'choose');setDestination();phone.addEventListener('change',setDestination);
  const close=()=>picker.setAttribute('aria-expanded','false');
  picker.addEventListener('click',()=>picker.setAttribute('aria-expanded',String(picker.getAttribute('aria-expanded')!=='true')));
  nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&picker.getAttribute('aria-expanded')==='true'){close();picker.focus()}});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  document.addEventListener('click',e=>{if(!nav.contains(e.target))close()});
  phone.addEventListener('change',close);
}
const section=document.createElement('section');
section.className='phone-resume';section.hidden=true;nav.after(section);
const en=document.documentElement.lang==='en',t=(ru,eng)=>en?eng:ru;
section.setAttribute('aria-label',t('Сохранённые поездки','Saved trips'));
const plural=new Intl.PluralRules(en?'en':'ru');
const make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
function refresh(){
  section.hidden=true;section.replaceChildren();
  if(!phone.matches)return;
  const saved=[];
  for(const a of nav.querySelectorAll('[data-trip-key]')){
    try{
      const ids=JSON.parse(localStorage.getItem(a.dataset.tripKey)||'[]');
      if(!Array.isArray(ids))continue;
      const n=new Set(ids.map(String).filter(s=>/^\d+$/.test(s))).size;
      if(!n)continue;
      const url=new URL(a.href);url.hash='trip';
      const unit=en?(n===1?'place':'places'):({one:'место',few:'места'}[plural.select(n)]||'мест');
      saved.push({title:a.textContent.trim()+' · '+n+' '+unit,url,at:Number(localStorage.getItem('ys-recent:'+a.dataset.tripKey))||0});
    }catch{}
  }
  if(!saved.length)return;
  section.setAttribute('aria-label',t('Сохранённые поездки','Saved trips'));
  saved.sort((a,b)=>b.at-a.at);
  const first=saved.shift(),link=make('a','');
  link.href=first.url;link.className='phone-resume-main';
  link.append(make('strong',t('Продолжить поездку','Continue your trip')),make('span',first.title));
  const arrow=make('b','');arrow.setAttribute('aria-hidden','true');link.append(arrow);section.append(link);
  const start=make('details','');
  start.className='phone-new-trip';
  start.append(make('summary',t('Новая поездка','New trip')));
  const choices=make('nav','');
  choices.setAttribute('aria-label',t('Направление новой поездки','New trip destination'));
  for(const region of nav.querySelectorAll('[data-trip-key]')){
    const destination=make('a',region.textContent.trim());
    const url=new URL(region.href);url.hash='new-trip';destination.href=url;
    choices.append(destination);
  }
  start.append(choices);section.append(start);
  if(saved.length){
    const d=make('details','');d.append(make('summary',t('Другие поездки','Other trips')+' · '+saved.length));
    for(const item of saved){const a=make('a',item.title);a.href=item.url;d.append(a)}
    section.append(d);
  }
  section.hidden=false;
}
phone.addEventListener('change',refresh);window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('storage',e=>{if(!e.key||nav.querySelectorAll('[data-trip-key]').length&&[...nav.querySelectorAll('[data-trip-key]')].some(a=>e.key===a.dataset.tripKey||e.key==='ys-recent:'+a.dataset.tripKey))refresh()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});refresh();