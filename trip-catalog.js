export function enhanceCatalogue(){
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 document.body.classList.add('trip-pilot');
 const choose=document.getElementById('choose'),atlas=choose.closest('.atlas-workspace');
 if(atlas)atlas.before(choose);
 const toggle=choose.querySelector('.region-filter-toggle')||document.createElement('button');toggle.type='button';toggle.className='region-filter-toggle';
 const filterGrid=choose.querySelector('.filters');filterGrid.prepend(toggle);toggle.setAttribute('aria-expanded','false');
 const filterLabel=()=>{const n=['priority','tag','format'].filter(id=>document.getElementById(id)?.value).length+(document.getElementById('only').checked?1:0);toggle.textContent=(choose.classList.contains('filters-open')?t('Готово','Done'):t('Фильтры','Filters')+(n?' · '+n:''));};
 const expand=open=>{choose.classList.toggle('filters-open',open);toggle.setAttribute('aria-expanded',String(open));filterLabel();};
 toggle.onclick=()=>expand(!choose.classList.contains('filters-open'));
 const closeFilters=()=>{if(choose.classList.contains('filters-open'))expand(false);};
 document.addEventListener('pointerdown',e=>{if(!choose.contains(e.target))closeFilters()});
 document.addEventListener('yura:pane',closeFilters);
 document.addEventListener('focusin',e=>{if(!choose.contains(e.target))closeFilters()});
 choose.addEventListener('change',filterLabel);choose.addEventListener('keydown',e=>{if(e.key==='Escape'&&choose.classList.contains('filters-open')){expand(false);toggle.focus({preventScroll:true});}});filterLabel();
 let fromList=false;
 const cards=document.getElementById('cards'),empty=document.getElementById('empty');
 const afterFilter=()=>{
  if(!fromList&&(!empty||empty.hidden))return;
  fromList=false;requestAnimationFrame(()=>{
   if(document.body.classList.contains('country-map-mode')||document.querySelector('dialog[open]'))return;
   const desktop=!matchMedia('(max-width:700px)').matches;
   if(desktop&&cards.children.length)cards.scrollIntoView({block:'start',behavior:'instant'});
   else window.scrollTo({top:0,behavior:'instant'});
  });
 };
 const noteFilterStart=e=>{
  if(!e.target.closest('select,#only,#trip-highlights,#resetFilters'))return;
  const listRect=cards.getBoundingClientRect();
  fromList=listRect.height>0&&listRect.top<=choose.getBoundingClientRect().bottom+12&&!document.body.classList.contains('country-map-mode');
 };
 choose.addEventListener('change',noteFilterStart,true);
 choose.addEventListener('change',afterFilter);
 choose.addEventListener('click',e=>{if(e.target.closest('#resetFilters'))noteFilterStart(e)},true);
 choose.addEventListener('click',e=>{if(e.target.closest('#resetFilters'))afterFilter()});
 const measure=()=>{if(choose.classList.contains('filters-open')&&matchMedia('(max-width:700px)').matches)return;
  document.documentElement.style.setProperty('--ys-filters-height',choose.getBoundingClientRect().height+'px');};
 new ResizeObserver(measure).observe(choose);measure();

 for(const span of document.querySelectorAll('.maplegend span'))if(/выбрано|saved/i.test(span.textContent))span.innerHTML='<i style="background:#087d66;border-radius:50%;color:white;font-style:normal;padding:0 4px">✓</i> '+t('В поездке','In trip');
 const priority=document.getElementById('priority'),label=priority.closest('label');label.hidden=true;
 const button=document.getElementById('trip-highlights')||document.createElement('button');button.id='trip-highlights';button.type='button';button.textContent=t('Главное в регионе','Highlights');label.after(button);
 button.onclick=()=>{priority.value=priority.value==='1'?'':'1';priority.dispatchEvent(new Event('change',{bubbles:true}));};
 function update(){button.setAttribute('aria-pressed',String(priority.value==='1'));for(const el of document.querySelectorAll('[data-design-pick],.visit-add,.visit-added')){const on=el.matches('.visit-added')||el.getAttribute('aria-pressed')==='true',text=window.YuraTripPickLabel?window.YuraTripPickLabel(on):on?t('В поездке','In trip'):t('В поездку','Add to trip');if(el.textContent!==text)el.textContent=text;if(el.hasAttribute('title'))el.removeAttribute('title');}
  for(const c of document.querySelectorAll('#cards .card')){const pick=c.querySelector('[data-design-pick]'),actions=c.querySelector('.preview-actions');if(pick&&actions&&pick.parentElement!==actions)actions.append(pick);}
  for(const c of document.querySelectorAll('#mapDetailBody .card,#placeDialogBody .card')){if(!c.querySelector('.trip-card-toolbar')){const id=c.querySelector('[data-pick]')?.dataset.pick||c.dataset.placeId||c.dataset.id||c.id.replace(/^map-place-|^place-/,'');if(window.YS_REGION.places.some(p=>String(p.id)===String(id))){const bar=document.createElement('div');bar.className='trip-card-toolbar';const pick=document.createElement('button');pick.type='button';pick.dataset.designPick=id;const source=document.querySelector('#cards [data-design-pick="'+id+'"]');pick.textContent=source?.textContent||t('В поездку','Add to trip');pick.setAttribute('aria-pressed',source?.getAttribute('aria-pressed')||'false');const category=c.querySelector('.categorylabel');if(category){const labels=document.createElement('div');labels.className='trip-card-labels';const badge=category.nextElementSibling?.matches('.badge')?category.nextElementSibling:null;category.before(bar);labels.append(category);if(badge)labels.append(badge);bar.append(labels,pick);}}}}
  for(const c of document.querySelectorAll('#mapDetailBody .card,#placeDialogBody .card')){const body=c.querySelector('.cardbody'),heading=body?.querySelector(':scope>h3'),intro=body?.querySelector(':scope>p'),details=body?.querySelector(':scope>details'),footer=c.querySelector('.card-footer');if(heading&&intro&&heading.nextElementSibling!==intro)heading.after(intro);if(details&&footer&&footer.parentElement!==details)details.append(footer);}
  for(const b of document.querySelectorAll('.trip-card-toolbar [data-design-pick]')){const source=document.querySelector('#cards [data-design-pick="'+b.dataset.designPick+'"]');if(source){if(b.textContent!==source.textContent)b.textContent=source.textContent;b.setAttribute('aria-pressed',source.getAttribute('aria-pressed'));}}
  for(const p of window.YS_REGION.places){const c=document.getElementById('place-'+p.id);if(c){c.classList.toggle('trip-recommended',p.priority===1);if(p.priority===1&&!c.querySelector('.trip-recommend-badge')){const b=document.createElement('span');b.className='trip-recommend-badge';b.textContent=t('Главное в регионе','Highlight');c.querySelector('.photo')?.append(b);}}}
 }
 const obs=new MutationObserver(records=>{if(records.some(r=>r.target.id==='selectedCount'||r.target.id==='cards'||r.target.id==='mapDetailBody'||r.target.id==='placeDialogBody'||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.preview-body,.card,#detail-dock,[data-design-pick]')||n.querySelector('[data-design-pick],.card')))))update()});for(const el of [document.getElementById('cards'),document.getElementById('placeDialog'),document.getElementById('mapDetail'),document.getElementById('selectedCount')])if(el)obs.observe(el,{childList:true,subtree:true,characterData:true});
 document.addEventListener('ys:trip-target',update);priority.addEventListener('change',update);document.getElementById('resetFilters').addEventListener('click',()=>queueMicrotask(()=>{filterLabel();update()}));document.getElementById('clear').textContent=t('Очистить выбор','Clear selection');
 const legend=document.querySelector('.trip-catalog-legend')||document.createElement('p');
 legend.className='trip-catalog-legend';
 if(!legend.querySelector('.phone-group-key')){
  const entries=[['pin','7',t('Карточка','Place card')],['group','×3',t('Рядом','Nearby')],['saved','✓',t('В поездке','In trip')],['highlight','',t('Главное','Highlight')]];
  legend.replaceChildren(...entries.map(([key,icon,label])=>{
   const item=document.createElement('span'),mark=document.createElement('i');
   mark.className='phone-'+key+'-key';mark.setAttribute('aria-hidden','true');mark.textContent=icon;
   item.append(mark,label);return item;
  }));
 }
 const frame=document.querySelector('#geography .mapframe');
 if(legend.parentElement!==frame)frame?.prepend(legend);
 const noMatches=document.createElement('div'),clearMapFilters=document.createElement('button');
 noMatches.className='map-no-matches';noMatches.hidden=true;
 const noMatchesText=document.createElement('span');
 noMatchesText.setAttribute('role','status');
 noMatchesText.textContent=t('Нет подходящих мест','No places match these filters');
 clearMapFilters.type='button';
 clearMapFilters.textContent=t('Показать все места','Show all places');
 noMatches.append(noMatchesText,clearMapFilters);
 legend.after(noMatches);
 function showNoMatches(){
  if(!empty)return;
  noMatches.hidden=empty.hidden;
 }
 if(empty){
  new MutationObserver(showNoMatches).observe(empty,{attributes:true,attributeFilter:['hidden']});
  showNoMatches();
 }
 clearMapFilters.onclick=()=>{
  closeFilters();
  document.getElementById('resetFilters').click();
  document.getElementById('map-reset')?.focus({preventScroll:true});
 };


document.addEventListener('click',e=>{if(e.target.closest('[data-design-pick]'))finishSelection();});document.addEventListener('change',e=>{if(e.target.matches('[data-pick]'))finishSelection();},true);
 function finishSelection(){queueMicrotask(()=>{document.dispatchEvent(new CustomEvent('yura:clear-map-point'));if(matchMedia('(max-width:700px)').matches&&document.getElementById('placeDialog')?.open)document.getElementById('placeDialog').close();document.getElementById('closeMapDetail')?.click();document.querySelector('.preview-close')?.click();update();});}
 document.addEventListener('ys:trip-selection',finishSelection);update();
}
