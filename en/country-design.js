(()=>{'use strict';
const stickyHeader=document.querySelector('.country-header');
if(stickyHeader)new ResizeObserver(()=>document.documentElement.style.setProperty('--country-header-height',stickyHeader.getBoundingClientRect().height+'px')).observe(stickyHeader);

const regionConfig=window.YS_REGION, nz=regionConfig?.schema==='nz'||document.title.includes('Zealand'),catalog=nz?places:data,$=id=>document.getElementById(id),escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),picked=id=>selected.has(nz?String(id):Number(id)),emit=(name,detail)=>document.dispatchEvent(new CustomEvent('yura:'+name,{detail}));

const titles=['Cape Reinga','Bay of Islands','Waitangi Treaty Grounds','Tāne Mahuta','Waiheke Island','Piha Beach','Cathedral Cove','Hot Water Beach','Waitomo Glowworm Caves','Hobbiton','Wai-O-Tapu','Waimangu Volcanic Valley','Te Puia','Redwoods Forest','Huka Falls and Taupō','Tongariro','Taranaki','Te Papa','Marlborough Sounds','Abel Tasman','Wharariki and Golden Bay','Kaikōura','Pancake Rocks','Hokitika Gorge','Arthur’s Pass','Castle Hill','Franz Josef and Fox Glaciers','Lake Matheson','Haast Pass','Wānaka and Diamond Lake','Roys Peak','Rob Roy Glacier','Queenstown','Glenorchy','Arrowtown','Milford Sound','Key Summit','Doubtful Sound','Aoraki / Mount Cook','Tasman Glacier Viewpoint','Lake Pukaki','Lake Tekapo','Clay Cliffs','Akaroa','Otago Peninsula','Moeraki Boulders','The Catlins','Rakiura / Stewart Island'];

const title=p=>regionConfig?(p.shortName||p.name):nz?(titles[p.id-1]||p.name):p.name.split(':')[0],photo=p=>nz&&typeof displayPhoto==='function'?displayPhoto(p):nz?p.photo:p.photo?.url,short=p=>{const raw=(p.desc||'').replace(/<[^>]+>/g,'');const first=raw.match(/^.*?[.!?](?:\s|$)/)?.[0]||raw;return first.length>170?first.slice(0,167).replace(/\s+\S*$/,'')+'…':first;};

const nav=$('country-mobile-nav');

const filters=document.querySelector('.filters');

$('search').closest('label').hidden=true;$('search').value='';

for(const el of [...$('choose').children])if(el.matches('.eyebrow,h2,p,.island-switch'))el.hidden=true;

document.querySelector('.opening')?.remove();

$('country-filter-toggle')?.remove();

for(const id of ['priority','tag','format','walk','region'])filters.append($(id).closest('label'));

const options=(el,items)=>{el.replaceChildren(...items.map(([value,label])=>new Option(label,value)));};

options($('priority'),[["", "All"], ["1", "Regional highlights"], ["3", "Worth a stop"], ["4", "Complex logistics"]]);

options($('format'),[["", "All"], ["short", "Quick stop"], ["hours", "A few hours"], ["half", "Half a day"], ["day", "Full day"], ["multi", "Several days"]]);



for(const [id,text] of Object.entries({"priority": "Visit priority", "tag": "Things to do", "format": "Time needed"})){const label=$(id).closest('label');for(const n of label.childNodes)if(n.nodeType===3)n.textContent=text;}

for(const n of $('only').closest('label').childNodes)if(n.nodeType===3)n.textContent=" Only my trip";

const regionGroups=nz?[['north-top','North Island — north'],['north-center','North Island — centre and south'],['south-top','South Island — north'],['south-bottom','South Island — south and Rakiura']]:[['inland','Central and northern inland areas'],['pacific-north','Pacific coast — north'],['pacific-south','Pacific coast — centre and south'],['caribbean','Caribbean coast']];

options($('region'),[['','Whole country'],...regionGroups]);

for(const id of ['region','walk']){$(id).value='';$(id).disabled=true;$(id).closest('label').hidden=true;}

for(const id of ['priority','tag','format','walk','region']){const allOption=[...$(id).options].find(o=>o.value==='');if(allOption)allOption.textContent='All';}

function regionMatch(p,r){if(!r)return true;if(nz){if(r==='north-top')return p.id<=8;if(r==='north-center')return p.id>=9&&p.id<=18;if(r==='south-top')return p.id>=19&&p.id<=29;if(r==='south-bottom')return p.id>=30;return false;}const regions={'inland':['Central Valley and volcanoes','Talamanca Mountains','North: Arenal and rivers','Monteverde'],'pacific-north':['Guanacaste','Southern Nicoya Peninsula'],'pacific-south':['Central Pacific','Osa and the southern Pacific'],'caribbean':['Caribbean coast']};return regions[r]?.includes(p.region);}

const formatGroup=p=>({"Quick stop": "short", "A few hours": "hours", "Half day": "half", "Full day": "day", "Day": "day", "Several days": "multi", "Several nights": "multi"})[p.format]||"";

const durations=new Set(catalog.map(formatGroup));
for(const option of [...$('format').options])if(option.value&&!durations.has(option.value))option.remove();
function filteredPlaces(){return catalog.filter(p=>(!$('tag').value||p.experiences.includes($('tag').value))&&(!$('format').value||formatGroup(p)===$('format').value)&&(!$('priority').value||String(p.priority)===$('priority').value)&&(!$('only').checked||picked(p.id)));}

if(nz)filtered=filteredPlaces;else current=filteredPlaces;

const chips=document.createElement('div');chips.id='active-filters';chips.setAttribute('aria-label','Active filters');filters.after(chips);

const result=document.querySelector('.resultbar');

const toolbar=document.querySelector('.toolbar');toolbar.classList.add('simple-toolbar');$('resetFilters').classList.add('filter-reset');

if(!$('geography').closest('.atlas-workspace')){
 const atlas=document.createElement('div');atlas.className='atlas-workspace';
 $('choose').after(atlas);atlas.append($('geography'));
}
if(!toolbar.contains(result))toolbar.append(result);
$('clear').textContent='Reset';$('copy').textContent='Copy list';filters.append($('clear'),$('copy'));if($('ys-trip-open'))$('clear').before($('ys-trip-open'));$('mapIntro').querySelector('h2')?.remove();$('mapIntro').querySelector('.eyebrow')?.remove();

const mapIntro=$('mapIntro');mapIntro.querySelectorAll(':scope > p').forEach(p=>p.remove());

const countryBrief=mapIntro.querySelector('.country-map-brief')||document.createElement('div');countryBrief.className='country-map-brief';

countryBrief.innerHTML=regionConfig?.brief|| (nz?'<p>New Zealand draws visitors for landscapes that change with every drive: volcanoes and geysers, fiords, glaciers, turquoise lakes and ocean shores.</p><p>The North Island brings geothermal valleys, Māori culture and green hills. The South Island offers mountain scenery, trails, lakes and fiords. One trip can combine roadside viewpoints, gentle walks and longer hikes.</p>':'<p>Costa Rica draws visitors into tropical nature: spotting sloths and toucans, walking through cloud forest, swimming near waterfalls and watching the sun set over the ocean.</p><p>The interior has volcanoes, hot springs and mountain forests. The Pacific coast brings beaches, surfing and national parks; the Caribbean has humid jungle and a different rhythm of life. Wildlife watching, walks and time beside the water fit naturally together.</p>');

mapIntro.prepend(countryBrief);

const savedSlides=window.YS_CONTENT?.carousels?.[regionConfig?.slug];
const countrySlides=(Array.isArray(savedSlides)?savedSlides.map(p=>({photo:p.src,photoAlt:document.documentElement.lang==='en'?(p.altSource===p.src&&p.altEn||regionConfig.title):p.alt,name:regionConfig.title,credit:p.creditHTMLEn||p.creditHTML||'',photoFocusX:p.focusX,photoFocusY:p.focusY,slideKey:p.id})):(regionConfig?.slides||(nz?[36,11,41,22,7]:[8,13,38,27,33])).slice(0,5).map(id=>{const p=catalog.find(p=>Number(p.id)===id);return p?{...p,slideKey:'slide-'+id}:null;})).map(p=>{if(!p)return p;const o=window.YS_CONTENT?.countries?.[regionConfig?.slug]?.[p.slideKey];const src=o?.src||p.photo;return {...p,photo:src&&/^(https?:|\/)/.test(src)?src:src?'/'+src:src,photoAlt:o?.src?(document.documentElement.lang==='en'?(o.altSource===o.src&&o.altEn||regionConfig.title):o.alt||regionConfig.title):p.photoAlt,credit:o?.src?escape(o.creditText||''):p.credit,photoFocusX:o?.focusX??(o?.src?50:p.photoFocusX),photoFocusY:o?.focusY??(o?.src?50:p.photoFocusY)};}).filter(p=>p&&photo(p));

const gallery=mapIntro.querySelector('.country-side-gallery')||document.createElement('section');gallery.className='country-side-gallery';gallery.setAttribute('aria-label',(document.documentElement.lang==='en'?'Photos of ':'Фотографии — ')+(regionConfig?.title||regionConfig?.name||document.title));

if(!gallery.querySelector("img"))gallery.innerHTML='<img alt="" decoding="async"><div class="side-gallery-controls"><button type="button" aria-label="Previous photo">‹</button><button type="button" aria-label="Pause slideshow">Ⅱ</button><button type="button" aria-label="Next photo">›</button></div><div class="side-gallery-credit"></div>';

countryBrief.after(gallery);let slideIndex=0,slideRevision=0,slidePaused=matchMedia('(prefers-reduced-motion: reduce)').matches;

const slideImage=gallery.querySelector('img'),slideCredit=gallery.querySelector('.side-gallery-credit'),slideButtons=gallery.querySelectorAll('button');

if(countrySlides.length){const p=countrySlides[0];
 const initial=gallery.dataset.first;
 if(initial&&initial!==photo(p)){slideImage.removeAttribute('srcset');slideImage.removeAttribute('src');slideCredit.replaceChildren();}
 gallery.dataset.first=photo(p);
 if(!slideImage.getAttribute('src')&&window.YS_BUILD){slideImage.loading='lazy';slideImage.sizes='(max-width:1000px) 94vw, (max-width:1530px) 33vw, 540px';slideImage.srcset=photo(p).replace('-960.webp','-480.webp')+' 480w, '+photo(p)+' 960w';slideImage.src=photo(p);slideImage.alt=p.photoAlt||p.name;slideImage.style.objectPosition=(Number.isFinite(p.photoFocusX)?Math.max(0,Math.min(100,p.photoFocusX)):50)+"% "+(Number.isFinite(p.photoFocusY)?Math.max(0,Math.min(100,p.photoFocusY)):50)+"%";slideCredit.innerHTML=nz?p.credit:p.photo.customCredit?escape(p.photo.customCredit):`Photo: ${escape(p.photo.author)} · <a href="${escape(p.photo.licenseUrl)}" target="_blank" rel="noopener">${escape(p.photo.license)}</a> · <a href="${escape(p.photo.page)}" target="_blank" rel="noopener">source</a>`;}
}else{gallery.hidden=true}
function showCountrySlide(index){if(!countrySlides.length){gallery.hidden=true;return;}const revision=++slideRevision;slideIndex=(index+countrySlides.length)%countrySlides.length;const p=countrySlides[slideIndex],next=new Image();next.onerror=()=>{if(revision!==slideRevision)return;const fallback=countrySlides.findIndex(item=>!item.unavailable&&item!==p);p.unavailable=true;if(fallback>=0)showCountrySlide(fallback);else gallery.hidden=true;};next.onload=()=>{if(revision!==slideRevision)return;slideImage.sizes=next.sizes;slideImage.srcset=next.srcset;slideImage.src=next.src;slideImage.alt=p.photoAlt||p.name;slideImage.style.objectPosition=(Number.isFinite(p.photoFocusX)?Math.max(0,Math.min(100,p.photoFocusX)):50)+"% "+(Number.isFinite(p.photoFocusY)?Math.max(0,Math.min(100,p.photoFocusY)):50)+"%";slideCredit.innerHTML=nz?p.credit:p.photo.customCredit?escape(p.photo.customCredit):`Photo: ${escape(p.photo.author)} · <a href="${escape(p.photo.licenseUrl)}" target="_blank" rel="noopener">${escape(p.photo.license)}</a> · <a href="${escape(p.photo.page)}" target="_blank" rel="noopener">source</a>`;};next.sizes='(max-width:1000px) 94vw, (max-width:1530px) 33vw, 540px';next.srcset=photo(p).replace('-960.webp','-480.webp')+' 480w, '+photo(p)+' 960w';next.src=photo(p);}

function updateSlidePause(){slideButtons[1].setAttribute('aria-pressed',String(slidePaused));slideButtons[1].textContent=slidePaused?'▶':'Ⅱ';slideButtons[1].setAttribute('aria-label',slidePaused?'Resume slideshow':'Pause slideshow');}

slideButtons[0].onclick=()=>showCountrySlide(slideIndex-1);slideButtons[2].onclick=()=>showCountrySlide(slideIndex+1);slideButtons[1].onclick=()=>{slidePaused=!slidePaused;updateSlidePause();};

let galleryVisible=false,galleryStarted=false;new IntersectionObserver(entries=>{galleryVisible=entries[0].isIntersecting;if(galleryVisible&&!galleryStarted){galleryStarted=true;showCountrySlide(0);}}).observe(gallery);

let slideTimer;
function resumeSlides(){clearInterval(slideTimer);if(!slidePaused&&countrySlides.length>1)slideTimer=setInterval(()=>{if(galleryVisible&&!slidePaused&&!document.hidden&&!mapIntro.hidden&&!gallery.querySelector(':focus-visible')&&!gallery.matches(':hover')&&gallery.getBoundingClientRect().height>0)showCountrySlide(slideIndex+1);},10000)}
gallery.addEventListener('click',resumeSlides);gallery.querySelector('.side-gallery-controls').hidden=countrySlides.length<2;
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){slidePaused=true;updateSlidePause();resumeSlides()}});resumeSlides();updateSlidePause();





$('empty').innerHTML='<h3>No places match these filters</h3><button type="button" class="quiet" id="design-reset">Show all places</button>';$('design-reset').onclick=()=>{$('resetFilters').click();emit('show-pane','list');};

for(const a of document.querySelectorAll('a[href="#choose"]'))a.addEventListener('click',e=>{e.preventDefault();emit('show-pane','list');});

$('map-fit')?.remove();
const mapReset=$('map-reset')||document.createElement('button');mapReset.type='button';mapReset.id='map-reset';mapReset.className='quiet';mapReset.textContent='Reset';mapReset.setAttribute('aria-label','Reset map view');mapReset.title=mapReset.getAttribute('aria-label');document.querySelector('.map-tools').insertBefore(mapReset,$('map-fullscreen'));

mapReset.onclick=()=>{emit('reset-map');};


const mini=document.createElement('section');mini.id='map-preview';mini.hidden=true;mini.setAttribute('aria-label','Selected place on the map');document.querySelector('.mapframe').append(mini);let miniPoint=null;

function miniView(){if(!miniPoint)return;const p=catalog.find(p=>String(p.id)===String(miniPoint.id));if(!p)return;const spot=p.extra?.[miniPoint.key?.charCodeAt(String(p.id).length)-97];mini.dataset.pointKey=miniPoint.key;mini.dataset.directions=miniPoint.directions||'';mini.innerHTML=`<button class="preview-close quiet" type="button" aria-label="Close selected place">×</button><img style="object-position:${Number.isFinite(p.photoFocusX)?Math.max(0,Math.min(100,p.photoFocusX)):50}% ${Number.isFinite(p.photoFocusY)?Math.max(0,Math.min(100,p.photoFocusY)):50}%" src="${escape(photo(p))}" alt="${escape(title(p))}"><div class="mini-copy"><strong>${escape(spot?.name||title(p))}</strong><span>${escape(p.time||'')} · ${escape(p.walk||'')}</span><div><button class="quiet" data-design-open="${p.id}">Details</button><button data-design-pick="${p.id}" title="Save places to copy your complete list and share it in a message." aria-pressed="${picked(p.id)}">${picked(p.id)?(Boolean(regionConfig?.slug)?'In trip':'Saved ✓'):(Boolean(regionConfig?.slug)?(window.YuraTripPickLabel?.(false)||'Add to trip'):'Save +')}</button></div></div>`;mini.hidden=false;mini.querySelector('.preview-close').onclick=()=>{mini.hidden=true;miniPoint=null;emit('clear-map-point');};}

document.addEventListener('yura:preview-close',()=>{mini.hidden=true;miniPoint=null;});
document.addEventListener('yura:map-point',e=>{miniPoint=e.detail;miniView();});document.addEventListener('yura:pane',()=>{mini.hidden=true;});

function enhanceCards(){for(const c of document.querySelectorAll('#cards .card')){const id=c.dataset.id||c.id.replace('place-',''),p=catalog.find(p=>String(p.id)===String(id));if(!p)continue;if(!c.querySelector('.preview-body')){const div=document.createElement('div');div.className='preview-body';div.innerHTML=`<div class="preview-region">${escape(p.region)}</div><h3>${escape(title(p))}</h3>${nz&&p.name.split(' — ')[0]!==title(p)?`<div class="preview-original">${escape(p.name.split(' — ')[0])}</div>`:''}<p class="preview-summary">${escape(short(p))}</p><div class="preview-facts"><span><small>Time needed</small>${escape(p.time||p.format||'See details')}</span><span><small>Effort</small>${escape(p.walk||'See details')}</span></div><div class="preview-actions"><button type="button" class="quiet" data-design-open="${p.id}">Details</button><button type="button" class="quiet" data-show-place="${p.id}">On the map</button><button type="button" data-design-pick="${p.id}" title="Save places to copy your complete list and share it in a message."></button></div>`;c.append(div);}

 const b=c.querySelector('[data-design-pick]'),label=picked(p.id)?(Boolean(regionConfig?.slug)?'In trip':'Saved ✓'):(Boolean(regionConfig?.slug)?(window.YuraTripPickLabel?.(false)||'Add to trip'):'Save +');if(b.textContent!==label)b.textContent=label;b.setAttribute('aria-pressed',String(picked(p.id)));c.classList.toggle('selected',picked(p.id));}}

let detailId=null;

function enhanceDetail(){const c=$('placeDialogBody').querySelector('.card');if(!c)return;const id=c.dataset.placeId||c.dataset.id,p=catalog.find(p=>String(p.id)===String(id));if(!p)return;detailId=p.id;

 let dock=$('detail-dock');if(!dock){dock=document.createElement('div');dock.id='detail-dock';$('placeDialog').append(dock);}if(dock.dataset.id!==String(p.id)){dock.dataset.id=String(p.id);dock.innerHTML=`<button data-design-pick="${p.id}" title="Save places to copy your complete list and share it in a message."></button><button class="quiet" data-show-place="${p.id}">On the map</button><button class="quiet" data-design-route="${p.id}">Route →</button>`;}const b=dock.querySelector('[data-design-pick]'),label=picked(p.id)?(Boolean(regionConfig?.slug)?'In trip':'Saved ✓'):(Boolean(regionConfig?.slug)?(window.YuraTripPickLabel?.(false)||'Add to trip'):'Save +');if(b.textContent!==label)b.textContent=label;b.setAttribute('aria-pressed',String(picked(p.id)));}

function updateState(){const selectedLabel=(Boolean(regionConfig?.slug)?'My trip · ':'Saved · ')+selected.size;const b=nav.querySelector('[data-pane="selected"]');if(b.textContent!==selectedLabel)b.textContent=selectedLabel;const active=[];for(const id of ['search','region','tag','walk','format','priority']){const el=$(id);if(el.value)active.push({id,label:id==='search'?'Search: '+el.value:el.options[el.selectedIndex].text});}const markup=active.filter(x=>!['tag','format','priority'].includes(x.id)).map(x=>`<button type="button" class="filter-chip" data-remove-filter="${x.id}">${escape(x.label)} ×</button>`).join('');if(chips.innerHTML!==markup)chips.innerHTML=markup;const reset=$('resetFilters');reset.hidden=!active.length&&!$('only').checked;document.body.classList.toggle('has-selection',selected.size>0);if(miniPoint){const b=mini.querySelector('[data-design-pick]');if(b){b.textContent=picked(miniPoint.id)?(Boolean(regionConfig?.slug)?'In trip':'Saved ✓'):(Boolean(regionConfig?.slug)?(window.YuraTripPickLabel?.(false)||'Add to trip'):'Save +');b.setAttribute('aria-pressed',String(picked(miniPoint.id)));}}}

let queued=false;function refresh(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;enhanceCards();enhanceDetail();updateState();});}

document.addEventListener('ys:selection-sync',refresh);document.addEventListener('ys:trip-selection',refresh);new MutationObserver(refresh).observe($('cards'),{childList:true,subtree:true});new MutationObserver(refresh).observe($('placeDialogBody'),{childList:true,subtree:true});

const originalRefresh=nz?render:apply;if(nz){render=function(...args){originalRefresh(...args);refresh();};}else{apply=function(...args){originalRefresh(...args);refresh();};}

document.addEventListener('yura:selection',refresh);document.addEventListener('yura:pane',refresh);

document.addEventListener('click',e=>{const pick=e.target.closest('[data-design-pick]');if(pick){const id=nz?String(pick.dataset.designPick):Number(pick.dataset.designPick);selected.has(id)?selected.delete(id):selected.add(id);save();nz?render():apply();refresh();queueMicrotask(()=>{const b=pick.isConnected?pick:$('cards').querySelector('[data-design-pick="'+id+'"]');if(!b)return;const wasKeyboard=pick.matches(':focus-visible');if(wasKeyboard)b.focus({preventScroll:true});if(!matchMedia('(prefers-reduced-motion: reduce)').matches){b.classList.remove('just-picked');requestAnimationFrame(()=>{if(!b.isConnected)return;b.classList.add('just-picked');b.addEventListener('animationend',()=>b.classList.remove('just-picked'),{once:true})})}});return;}const open=e.target.closest('[data-design-open]');if(open){emit('open',{id:open.dataset.designOpen,key:open.closest('#map-preview')?.dataset.pointKey});return;}const route=e.target.closest('[data-design-route]');if(route){emit('route-to',{id:route.dataset.designRoute,key:route.closest('#placeDialog')?.querySelector('.card')?.dataset.pointKey||route.closest('#map-preview')?.dataset.pointKey||window.YuraAccess?.key(route.dataset.designRoute)||route.dataset.designRoute});return;}const remove=e.target.closest('[data-remove-filter]');if(remove){const el=$(remove.dataset.removeFilter);el.value='';el.dispatchEvent(new Event(el.id==='search'?'input':'change',{bubbles:true}));refresh();}});

// Route endpoint actions are kept inside the route planner.

const endpointLinks=document.createElement('p');endpointLinks.className='route-endpoint-help';endpointLinks.textContent='Choose your starting point and destination from the list, or select them on the map.';$('routeDialog').querySelector('.route-content').prepend(endpointLinks);

const oldNote=[...document.querySelectorAll('#choose .muted')];for(const p of oldNote)if(true)p.hidden=true;

nz?render():apply();refresh();

const backTop=document.createElement('button');backTop.type='button';backTop.className='back-to-top';backTop.hidden=true;backTop.setAttribute('aria-label','Back to top');backTop.innerHTML='<span aria-hidden="true">↑</span> Top';
const backPhone=matchMedia('(max-width:700px)');
function placeBackTop(){const parent=backPhone.matches?$('choose'):document.body;if(backTop.parentElement!==parent)parent.append(backTop);}
placeBackTop();backPhone.addEventListener('change',placeBackTop);


const updateBackTop=()=>{backTop.hidden=window.scrollY<600||document.body.classList.contains('country-map-mode');};

window.addEventListener('scroll',updateBackTop,{passive:true});document.addEventListener('yura:pane',()=>requestAnimationFrame(updateBackTop));

backTop.onclick=()=>{if(location.hash!=='#choose')history.replaceState(history.state,'','#choose');window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};updateBackTop();

})();
