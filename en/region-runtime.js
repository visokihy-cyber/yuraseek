function placeCount(n){const lang=window.YS_REGION?.lang||document.documentElement.lang; if(lang==='en')return `${n} ${n===1?'place':'places'}`;const mod10=n%10,mod100=n%100;return `${n} ${mod10===1&&mod100!==11?'\u043c\u0435\u0441\u0442\u043e':mod10>=2&&mod10<=4&&(mod100<12||mod100>14)?'\u043c\u0435\u0441\u0442\u0430':'\u043c\u0435\u0441\u0442'}`;}
const places=window.YS_REGION.places;

places.forEach((p,i)=>{if(window.YS_REGION.preview)return;const o=window.YS_CONTENT?.countries?.[window.YS_REGION.slug]?.[String(p.id??i+1)];if(!o)return;const safe=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));p.photoFocusX=o.focusX??(o.src?50:p.photoFocusX);p.photoFocusY=o.focusY??(o.src?50:p.photoFocusY);if(!o.src)return;p.photo=(o.src.startsWith('/')||o.src.startsWith('http'))?o.src:'/'+o.src;p.photoAlt=o.altSource===o.src&&o.altEn||(/[А-Яа-яЁё]/.test(o.alt||'')?p.name:o.alt||p.name);p.credit=safe(o.creditText||'Original photograph');});





const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let selected=new Set(),island='',activeMapId=null;try{const saved=JSON.parse(localStorage.getItem(window.YS_REGION.storageKey)||'[]');if(Array.isArray(saved)) selected=new Set(saved.map(String).filter(x=>places.some(p=>String(p.id)===x)))}catch{}

const priority={1:'Highlight',3:'Worth a stop',4:'Complex logistics'};

const markerColors={"Culture and heritage": "#91548d", "Mountains and lakes": "#456bb2", "Forests and waterfalls": "#2e7d4b", "Birds and wildlife": "#a85c35", "Geothermal sites and caves": "#b2484e", "Coast and islands": "#177f89"};

function yuraExpandedDetails(country,p){
 const text=v=>String(v||'').trim();
 const paragraphs=Array.from(new Set([p.detail,p.hike,p.access].map(text).filter(v=>v&&v!==text(p.desc)&&v!==text(p.tickets))));
 const body=paragraphs.map(v=>'<p>'+esc(v)+'</p>').join('');
 return body+(text(p.tickets)?'<h4>Tickets and reservations</h4><p>'+esc(text(p.tickets))+'</p>':'');
}
function placeLocator(p){
 const cfg=window.YS_REGION, polygons=cfg.outline||[], pairs=polygons.flat();
 const bounds=cfg.bounds||(pairs.length?[Math.min(...pairs.map(c=>c[0])),Math.min(...pairs.map(c=>c[1])),Math.max(...pairs.map(c=>c[0])),Math.max(...pairs.map(c=>c[1]))]:null);
 if(!bounds||!pairs.length)return p.photo||'madeira-photo-pending.svg';
 const [w,s,e,n]=bounds, cos=Math.cos((n+s)*Math.PI/360), scale=Math.min(515/((e-w)*cos),318/(n-s));
 const xy=([lon,lat])=>[Math.round(400+(lon-(w+e)/2)*cos*scale), Math.round(200+((s+n)/2-lat)*scale)];
 const [x,y]=xy([p.lon,p.lat]);
 const line=polygons.map(points=>'M'+points.map(pt=>xy(pt).join(',')).join('L')+'Z').join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><path d="'+line+'" fill="#d2dfc9" stroke="#799787" stroke-width="2.4" stroke-linejoin="round"/><g transform="translate('+x+' '+y+')"><circle r="33" fill="#b34b2c" fill-opacity=".16"/><circle r="18" stroke-width="5" stroke="white" fill="#b34b2c"/></g></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function displayPhoto(p){return !p.photo||/pending|placeholder/.test(p.photo) ? placeLocator(p):p.photo}
function card(p, view = 'detail'){
  const missing=!p.photo||/pending|placeholder/.test(p.photo), fullPhoto=esc(displayPhoto(p));
  const cachedPreview = view === 'detail' ? document.querySelector('#place-' + p.id + ' .photo img') : null;
  const imagePosition = [p.photoFocusX,p.photoFocusY].map(n=>(Number.isFinite(n)?Math.max(0,Math.min(100,n)):50)+'%').join(' ');
  const fallbackImage = cachedPreview?.complete && cachedPreview.naturalWidth && cachedPreview.currentSrc !== cachedPreview.src && /^[-a-zA-Z0-9_/.]+-960\.webp$/.test(p.photo) ? ' style="background-image:url('+esc(p.photo.replace('-960.webp','-480.webp'))+');background-position:'+imagePosition+'"' : '';
  const imagePriority = view==='preview' ? 'loading="lazy"' : 'loading="eager" fetchpriority="high"';
  const previewPhoto = missing ? '' : esc(p.photo.replace('-960.webp', '-480.webp'));
  const compactSource = view === 'preview' && !missing
    ? `<source media="(max-width: 480px), (min-width: 701px) and (max-width: 1440px)" srcset="${previewPhoto}">`
    : '';
  const heading=`<article class="card ${selected.has(String(p.id))?'selected':''}" id="place-${p.id}" tabindex="-1"><div class="photo${missing?' place-locator':''}"${fallbackImage}><picture style="display:contents">${compactSource}<img ${imagePriority} decoding="async" style="object-position:${imagePosition}" src="${fullPhoto}" alt="${esc(missing ? "Location on the map of "+window.YS_REGION.title : p.photoAlt||p.name)}"></picture>${view==='detail'&&!missing?`<button class="photo-open ys-photo-view" type="button" data-open-place="${p.id}" aria-haspopup="dialog" aria-label="View full photo"></button>`:`<button class="photo-open" type="button" data-open-place="${p.id}" aria-label="Open place card: ${esc(p.name)}"></button>`}<span class="num">${p.id}</span></div>${missing ? '' : '<div class="credit">'+p.credit+'</div>'}`;
  if(view==='preview')return heading+'</article>';
  return heading+`<div class="cardbody"><div class="regionlabel">${esc(p.region)}</div><h3>${esc(p.name)}</h3><div class="categorylabel"><i style="background:${window.YuraExperiences?YuraExperiences.background(p):markerColors[p.tags[0]]}"></i>${esc(p.tags.join(" · "))}</div><span class="badge p${p.priority}">${priority[p.priority]}</span><p>${esc(p.desc)}</p><div class="facts"><div><b>Time needed</b>${esc(p.time)}</div><div><b>Physical effort</b>${esc(p.walk)}</div></div><details><summary>Details</summary>${yuraExpandedDetails(window.YS_REGION.slug,p)}</details><div class="cardactions"><label class="check"><input type="checkbox" data-pick="${p.id}" ${selected.has(String(p.id))?'checked':''}><span class="visit-add">Save +</span><span class="visit-added">Saved ✓</span></label><a href="${esc(p.map)}" target="_blank" rel="noopener">Google Maps&nbsp;↗</a></div>${p.visitorInfo?`<p class="additional-info"><a href="${esc(p.visitorInfo)}" target="_blank" rel="noopener">Additional information&nbsp;↗</a></p>`:""}</div></article>`}

function filtered(){const q=$('search').value.toLocaleLowerCase().trim();return places.filter(p=>(!island||p.island===island)&&(!$('region').value||p.region===$('region').value)&&(!$('tag').value||p.tags.includes($('tag').value))&&['walk','format','priority'].every(k=>!$(k).value||String(p[k])===$(k).value)&&(!$('only').checked||selected.has(String(p.id)))&&(!q||[p.name,p.desc,p.region,p.access,p.hike,...p.tags].join(' ').toLocaleLowerCase().includes(q)))}

// Reuse the initial cards only when the catalogue and editor overrides still match.
function previewRevision(){
 const source=JSON.stringify(places);let key=2166136261;
 for(let i=0;i<source.length;i++)key=Math.imul(key^source.charCodeAt(i),16777619);
 return source.length.toString(36)+'-'+(key>>>0).toString(36);
}
const initialCards=$('cards'),revision=previewRevision();
let catalogKey=initialCards.dataset.revision===revision&&initialCards.querySelectorAll('.card').length===places.length?places.map(p=>p.id).join(','):null;
initialCards.dataset.revision=revision;
if($('ys-trip-open'))$('ys-trip-open').textContent=(document.documentElement.lang==='en'?'My trip · ':'Моя поездка · ')+placeCount(selected.size);
function render(){const only=$('only');only.disabled=selected.size===0;if(only.disabled)only.checked=false;const visible=filtered(),nextKey=visible.map(p=>p.id).join(',');if(catalogKey!==nextKey){catalogKey=nextKey;$('cards').innerHTML=[...new Set(visible.map(p=>p.region))].map(r=>`<div class="regiontitle"><h2>${esc(r)}</h2><span>${placeCount(visible.filter(p=>p.region===r).length)}</span></div><div class="grid">${visible.filter(p=>p.region===r).map(p => card(p, 'preview')).join('')}</div>`).join('');}else{for(const box of $('cards').querySelectorAll('[data-pick]')){const on=selected.has(box.dataset.pick);box.checked=on;box.closest('.card')?.classList.toggle('selected',on)}}$('selectedCount').textContent='Saved: '+selected.size;$('shownCount').textContent=`Showing ${visible.length} of ${placeCount(places.length)}`;$('empty').hidden=visible.length>0;drawMap(visible);syncMapDetail(visible);document.querySelectorAll('.photo img').forEach(img=>img.onerror=()=>{img.outerHTML=`<div class="placeholder">${esc(img.alt)}<small>Photo temporarily unavailable</small></div>`})}

function save(){try{localStorage.setItem(window.YS_REGION.storageKey,JSON.stringify([...selected]))}catch{$('status').textContent='Your browser could not save the selection. Copy the list to keep it.'}}

function changePick(e){const id=e.target.dataset.pick;if(!id)return;const inPanel=!!e.target.closest('#mapDetail');e.target.checked?selected.add(id):selected.delete(id);save();render();const root=inPanel?$('mapDetailBody'):$('cards');const el=root.querySelector(`[data-pick="${id}"]`);if(el)el.focus({preventScroll:true})}

$('cards').addEventListener('change',changePick);$('mapDetailBody').addEventListener('change',changePick);

function syncMapDetail(visible){if(activeMapId&&!visible.some(p=>String(p.id)===activeMapId))activeMapId=null;$('mapIntro').hidden=!!activeMapId;$('mapDetail').hidden=!activeMapId;if(!activeMapId){$('mapDetailBody').innerHTML='';delete $('mapDetailBody').dataset.place;return}const p=places.find(p=>String(p.id)===activeMapId);const body=$('mapDetailBody');if(body.dataset.place!==activeMapId){body.innerHTML=card(p).replace(`id="place-${p.id}"`,`id="map-place-${p.id}"`);body.dataset.place=activeMapId;body.scrollTop=0;const img=body.querySelector('img');img.loading='eager';img.onerror=()=>{img.outerHTML=`<div class="placeholder">${esc(p.name)}<small>Photo temporarily unavailable</small></div>`}}body.querySelector('[data-pick]').checked=selected.has(activeMapId);body.querySelector('.card').classList.toggle('selected',selected.has(activeMapId))}

function closeMapDetail(){const previous=activeMapId;activeMapId=null;syncMapDetail(filtered());const marker=document.querySelector(`[data-map="${previous}"]`);if(marker)marker.focus({preventScroll:true})}

$('closeMapDetail').onclick=closeMapDetail;$('geography').addEventListener('keydown',e=>{if(e.key==='Escape'&&activeMapId){e.preventDefault();closeMapDetail()}});



['search','region','tag','walk','format','priority','only'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));

document.querySelectorAll('[data-island]').forEach(b=>b.onclick=()=>{island=b.dataset.island;document.querySelectorAll('[data-island]').forEach(x=>x.classList.toggle('active',x===b));render()});

function reset(){['search','region','tag','walk','format','priority'].forEach(id=>$(id).value='');$('only').checked=false;island='';document.querySelectorAll('[data-island]').forEach(b=>b.classList.toggle('active',!b.dataset.island));render()}

$('resetFilters').onclick=reset;$('allMap').onclick=()=>drawMap(filtered(),true);$('clear').onclick=()=>{selected.clear();save();reset();render();$('status').textContent='Selection cleared.'};

$('copy').onclick=async()=>{const list=places.filter(p=>selected.has(String(p.id)));if(!list.length){$('status').textContent='Save some places first.';return}const text=window.YS_REGION.title+' — saved places\n\n'+list.map(p=>`${p.id}. ${p.name}\n${p.region} · ${esc(p.time)}\n${p.map}`).join('\n\n');try{await navigator.clipboard.writeText(text);$('status').textContent='Your saved places have been copied.'}catch{$('copyText').value=text;$('copyDialog').showModal();$('copyText').select()}};$('closeDialog').onclick=()=>$('copyDialog').close();

function drawMap(list,full=false){if($('map').hasAttribute('hidden'))return;const cfg=window.YS_REGION; $('map').setAttribute('aria-label',(cfg.lang==='en'?'Overview map: ':'Схема: ')+cfg.title);const coast=cfg.outline||[],points=places.flatMap(p=>[[p.lon,p.lat],...(p.extra||[]).map(e=>[e.lon,e.lat])]),all=[...points,...coast.flat()];const b=cfg.bounds||[Math.min(...all.map(p=>p[0]))-.2,Math.min(...all.map(p=>p[1]))-.2,Math.max(...all.map(p=>p[0]))+.2,Math.max(...all.map(p=>p[1]))+.2];const [minX,minY,maxX,maxY]=b,aspect=Math.cos((minY+maxY)/2*Math.PI/180),scale=Math.min(820/((maxX-minX)*aspect),520/(maxY-minY)),ox=(900-(maxX-minX)*aspect*scale)/2,oy=(620-(maxY-minY)*scale)/2,xy=(lon,lat)=>[ox+(lon-minX)*aspect*scale,oy+(maxY-lat)*scale];
 $('map').ysProjection={
  xy, scale, contains:(lat,lng)=>lng>=minX&&lng<=maxX&&lat>=minY&&lat<=maxY,
  coords:(x,y)=>({lat:maxY-(y-oy)/scale,lng:minX+(x-ox)/(aspect*scale)})
 };
 let svg='<rect width="900" height="620" fill="#e1eef0"/><text x="25" y="35" fill="#527c83" font-size="14">NORTH ↑</text>';for(const poly of coast)svg+='<polygon points="'+poly.map(c=>xy(...c).join(',')).join(' ')+'" fill="#d4dfc6" stroke="#a3b89d" stroke-width="1.5"/>';for(const p of list)for(const [j,e] of [p,...(p.extra||[])].entries()){const[a,b]=xy(e.lon,e.lat),label=String(p.id)+(j?String.fromCharCode(96+j):'');svg+='<g class="mapmark" data-map="'+p.id+'" tabindex="0" role="button" aria-label="'+esc(e.name)+'"><title>'+esc(e.name)+'</title><circle class="marker-dot" cx="'+a+'" cy="'+b+'" r="12" fill="'+markerColors[p.tags[0]]+'" style="stroke:'+(String(p.priority)==='1'?'#d8ad38':'#fff')+';stroke-width:2"/><text x="'+a+'" y="'+(b+3.5)+'" text-anchor="middle">'+label+'</text></g>';}$('map').innerHTML=svg;}

function go(id){activeMapId=String(id);syncMapDetail(filtered());$('closeMapDetail').focus({preventScroll:true});if(matchMedia('(max-width:700px)').matches)$('mapDetail').scrollIntoView({behavior:'auto',block:'nearest'})}$('map').addEventListener('click',e=>{const m=e.target.closest('[data-map]');if(m)go(m.dataset.map)});$('map').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const m=e.target.closest('[data-map]');if(m){e.preventDefault();go(m.dataset.map)}}});render();

// Trip collection: synchronize the planner with the existing selection.
if(Boolean(window.YS_REGION?.slug)){
 document.addEventListener('ys:trip-selection',()=>{save();render();});
 window.addEventListener('storage',e=>{if(e.key!==window.YS_REGION.storageKey&&e.key!==null)return;try{const ids=JSON.parse(e.newValue||'[]');if(!Array.isArray(ids))return;selected=new Set(ids.map(String).filter(id=>places.some(p=>String(p.id)===id)));render();document.dispatchEvent(new CustomEvent('ys:selection-sync'));}catch{}});
}

