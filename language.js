document.querySelectorAll('.language-switch a').forEach(a=>{a.addEventListener('click',()=>{try{const u=new URL(a.href);u.hash=location.hash;a.href=u.href;localStorage.setItem('yuraseek-language',a.lang);}catch{}});});
(()=>{
 const heading=document.querySelector('.country-brand h1');
 if(!heading)return;
 const en=document.documentElement.lang==='en',home=en?'/en/':'/';
 const picker=heading.closest('.region-picker')||document.createElement('details');
 picker.className='region-picker';
 const summary=heading.closest('summary')||document.createElement('summary');
 summary.setAttribute('aria-label',en?'Choose region':'Выбрать регион');
 if(!picker.contains(heading)){heading.replaceWith(picker);summary.append(heading);picker.append(summary);}
 const list=picker.querySelector('.region-picker-list')||document.createElement('nav');
 list.className='region-picker-list';list.setAttribute('aria-label',en?'Regions':'Регионы');
 if(!list.parentNode)picker.append(list);
 const slug=path=>path.split('/').pop().replace(/\.html$/,'');
 const known=new Set(Array.from(list.querySelectorAll('a'),a=>slug(a.pathname)));
 let loaded=known.size>0&&Object.keys(window.YS_CONTENT?.countries||{}).every(s=>known.has(s)),loading=false;
 function updateLinks(){
  for(const a of list.querySelectorAll('a'))a.hash=location.hash==='#geography'?'#geography':'';
 }
 async function load(){
  if(loaded||loading)return;
  loading=true;
  if(!known.size)list.textContent=en?'Loading…':'Загрузка…';
  try{
   const response=await fetch(home);if(!response.ok)throw Error();
   const doc=new DOMParser().parseFromString(await response.text(),'text/html'),items=[];
   for(const source of doc.querySelectorAll('a.country')){
    const url=new URL(source.getAttribute('href'),location.origin+home);
    if(url.origin!==location.origin)continue;
    const link=document.createElement('a');link.href=url.pathname;
    link.textContent=source.querySelector('h3')?.textContent||source.textContent;
    if(slug(url.pathname)===slug(location.pathname))link.setAttribute('aria-current','page');
    items.push(link);
   }
   if(!items.length)throw Error();
   const active=list.contains(document.activeElement)?document.activeElement.pathname:'';
   list.replaceChildren(...items);loaded=true;updateLinks();
   if(active&&picker.open)items.find(a=>a.pathname===active)?.focus({preventScroll:true});
  }catch{
   if(known.size)return;
   const retry=document.createElement('button');retry.type='button';
   retry.textContent=en?'Try again':'Повторить загрузку';retry.onclick=load;list.replaceChildren(retry);
  }finally{loading=false}
 }
 picker.addEventListener('toggle',()=>{if(picker.open){updateLinks();load()}});
 document.addEventListener('click',e=>{if(!picker.contains(e.target))picker.open=false;});
 picker.addEventListener('focusout',e=>{if(e.relatedTarget&&!picker.contains(e.relatedTarget))picker.open=false});
 picker.addEventListener('keydown',e=>{
  if(e.key==='Escape'){picker.open=false;summary.focus();return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  if(!picker.open&&e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();picker.open=true;updateLinks();load();
  const links=[...list.querySelectorAll('a')],n=links.length;
  if(!n)return;
  const i=links.indexOf(document.activeElement);
  const position=e.key==='Home'?0:e.key==='End'?n-1:e.key==='ArrowDown'?(i+1)%n:(i<0?n-1:(i+n-1)%n);
  links[position].focus();
 });
})();
