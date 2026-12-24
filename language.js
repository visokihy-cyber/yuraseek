(()=>{
 const key='ys-language-position';
 const phoneMap=()=>matchMedia('(max-width:700px)').matches&&document.body.dataset.pane==='map';
 const selectors='.trip-start,.home-demo-preview,.home-result-list,.home-result-shot,#destinations,.country[href],#about,#geography,#cards article[id],#insights,#season,#features';
 function capture(){
  const y=scrollY;
  if(y<8||phoneMap())return {y:0};
  const line=innerHeight*.38;
  const nodes=[...document.querySelectorAll(selectors)];
  let best=Infinity,anchor={y};
  for(const node of nodes){
   const rect=node.getBoundingClientRect();
   if(!rect.height||rect.bottom<=0||rect.top>=innerHeight)continue;
   const distance=Math.max(rect.top-line,line-rect.bottom,0);
   if(distance>=best)continue;
   best=distance;
   anchor={y,id:node.id,index:nodes.indexOf(node),top:rect.top};
  }
  return anchor;
 }
 function bindSwitch(a){a.addEventListener('click',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button)return;
  const url=new URL(a.href);
  if(url.origin!==location.origin)return;
  try{localStorage.setItem('yuraseek-language',a.lang)}catch{}
  if(a.lang===document.documentElement.lang||a.getAttribute('aria-current')==='page'){event.preventDefault();return}
  url.hash=phoneMap()?'geography':'';
  try{
   const detail={...capture(),path:url.pathname,time:Date.now()};
   if(window.YS_REGION){
    const get=id=>document.getElementById(id);
    detail.filters={tag:get('tag').selectedIndex,priority:get('priority').value,format:get('format').value,only:get('only').checked};
    document.dispatchEvent(new CustomEvent('ys:language-save',{detail}));
   }
   try{sessionStorage.setItem(key,JSON.stringify(detail))}
   catch(error){
    if(!detail.trip?.path)throw error;
    delete detail.trip.path;
    sessionStorage.setItem(key,JSON.stringify(detail));
   }
  }catch{}
  if(a.closest('#ys-collection'))url.searchParams.set('trip-lang','19');
  a.href=url.href;
 })}
 document.querySelectorAll('.language-switch a').forEach(bindSwitch);
 document.addEventListener('DOMContentLoaded',()=>{
  for(const bar of document.querySelectorAll('#placeDialog .dialog-bar,#ys-collection .collection-head')){
  const alt=document.querySelector('.language-switch a:not([aria-current])');
  if(!bar||!alt)return;
  const link=alt.cloneNode(true);
  link.className='quiet';
  link.setAttribute('aria-label',link.lang==='en'?'English':'Русский');
  link.style.cssText='margin:0 8px 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;border-radius:50%;background:#eef4f5;border:0;color:#294b5a;font-weight:600;flex-shrink:0;text-decoration:none';
  if(bar.classList.contains("collection-head")&&!matchMedia("(max-width:700px)").matches)link.style.margin="0";
  bindSwitch(link);bar.insertBefore(link,bar.querySelector('#closePlaceDialog,[data-action=close]'));
  }
 },{once:true});
 const incomingURL=new URL(location.href);
 if(incomingURL.searchParams.get('trip-lang')==='19'){
  incomingURL.searchParams.delete('trip-lang');
  history.replaceState(history.state,'',incomingURL.href);
 }
 let saved;
 try{
  saved=JSON.parse(sessionStorage.getItem(key));
  sessionStorage.removeItem(key);
 }catch{}
 if(!saved||saved.path!==location.pathname||Date.now()-saved.time>30000)return;
 if(saved.filters&&window.YS_REGION)document.addEventListener('DOMContentLoaded',()=>{
  const get=id=>document.getElementById(id),f=saved.filters;
  if(f.tag>=0&&f.tag<get('tag').options.length)get('tag').selectedIndex=f.tag;
  for(const id of ['priority','format'])if([...get(id).options].some(o=>o.value===f[id]))get(id).value=f[id];
  get('only').checked=!!f.only;
  get('priority').dispatchEvent(new Event('change',{bubbles:true}));
  document.dispatchEvent(new CustomEvent('ys:language-restore',{detail:saved}));
 },{once:true});
 if(location.hash||!saved.y)return;
 const stop=new AbortController();
 const signal=stop.signal;
 for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide'])window.addEventListener(type,()=>stop.abort(),{signal,passive:true});
 function restore(){
  if(signal.aborted)return;
  const node=saved.id?document.getElementById(saved.id):document.querySelectorAll(selectors)[saved.index];
  const rect=node?.getBoundingClientRect();
  const top=rect?.height?scrollY+rect.top-saved.top:saved.y;
  if(Math.abs(scrollY-top)>1)scrollTo({top,behavior:'instant'});
 }
 restore();
 document.addEventListener('DOMContentLoaded',restore,{once:true,signal});
 window.addEventListener('load',()=>requestAnimationFrame(()=>{restore();stop.abort()}),{once:true,signal});
})();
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
