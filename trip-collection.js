import {routeOutline} from './trip-outline.js?v=20261222-14';
import {tripRegions} from './trip-regions.js?v=20261222-14';
import {enhanceCatalogue} from './trip-catalog.js?v=20261222-14';
import {orderPlaces,coordinate,placeLinks,accessCaption,accessType,roadStopKey,groupRoadStops,kmlFile,listFile,xml} from './trip-collection-model.js?v=20261222-14';
import {collectionTemplate} from './trip-collection-view.js?v=20261222-14';
import {routeTiming,approximateDuration} from './trip-duration.js?v=20261222-14';
import {installMobileTrip} from './phone-trip.js?v=20261222-14';
const region=window.YS_REGION;
if(region?.places?.length)init();
function init(){
 const track=event=>document.dispatchEvent(new CustomEvent('ys:analytics',{detail:{event}}));
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 const all=new Map(region.places.map(p=>[String(p.id),p])),access=structuredClone(region.routeAccess||{});
 const config=tripRegions[region.slug]||{};
 const towns=(config.towns||[]).map(c=>({...c,name:en?c.en:c.ru})),defaultTown=towns[0]?.id;
 // Before the town directory is added, route directly between the selected stops.
 const direct=!towns.length;
 const byName=(a,b)=>a.name.localeCompare(b.name,en?'en':'ru');
 const choices=towns.slice().sort(byName);
 const countryName=c=>c.country==='cl'?t('Чили','Chile'):c.country==='ar'?t('Аргентина','Argentina'):'';
 window.YuraHotelStarts=config.startByPlace||{};
 window.YuraHotelRegions=config.hotelRegions||[];
 window.YuraHotelTowns=choices.map(c=>({...c,group:countryName(c)}));
 document.dispatchEvent(new CustomEvent('ys:hotel-areas'));
 const option=c=>'<option value="'+c.id+'">'+xml(c.name)+'</option>';
 const groups=[...new Set(choices.map(countryName))];
 const townOptions=groups.length>1?groups.map(label=>'<optgroup label="'+xml(label)+'">'+choices.filter(c=>countryName(c)===label).map(option).join('')+'</optgroup>').join(''):choices.map(option).join('');
 const newTrip=()=>({start:defaultTown,end:defaultTown,round:!direct,autoStart:true});
 const validSettings=s=>s&&(direct?(s.start==null&&s.end==null):towns.some(c=>c.id===s.start)&&towns.some(c=>c.id===s.end));
 const key='yuraseek-collection-'+region.slug+'-v1';let state=newTrip();
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(validSettings(saved))state={...state,...saved,autoStart:saved.autoStart===true};
 }catch{}
 for(const f of ['start','end'])if(!towns.some(c=>c.id===state[f]))state[f]=defaultTown;if(state.round)state.end=state.start;
 const town=f=>towns.find(c=>c.id===state[f]),read=()=>[...selected].map(String).filter(id=>all.has(id));
 function suggestStart(){
  if(direct||!state.autoStart||!state.round||!config.startByPlace)return;
  const id=config.startByPlace[read()[0]];
  state.start=state.end=towns.some(c=>c.id===id)?id:defaultTown;
 }
 const count=n=>n+' '+(en?(n===1?'place':'places'):n%100>=11&&n%100<=14?'мест':n%10===1?'место':n%10>=2&&n%10<=4?'места':'мест');
 let ordered=[],undo=null,map=null,markers=[],lines=[],road=null,timing=null,request=0,roadCount=0,busy=false,previous='',lastTrigger,routeNote='',timer;
 const dialog=document.createElement('dialog');dialog.id='ys-collection';dialog.setAttribute('aria-label',t('Моя поездка','My trip'));dialog.innerHTML=collectionTemplate(t);document.body.append(dialog);const q=s=>dialog.querySelector(s);
 if(direct)dialog.classList.add('trip-direct');
 const status=text=>{
  const box=q('.collection-status');
  box.textContent=text;
  if(text&&dialog.open&&!matchMedia('(max-width:700px)').matches) {
   q('.collection-list-panel').scrollTop=0;
   box.scrollIntoView({block:'nearest'});
  }
 };
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{status(t('Не удалось сохранить настройки в браузере.','Could not save settings in this browser.'));}};
 const launch=document.getElementById('ys-trip-open')||document.createElement('button');launch.id='ys-trip-open';launch.className='ys-trip-launch';document.getElementById('copy').before(launch);document.getElementById('selectedCount').hidden=true;
 const only=document.getElementById('only');only.setAttribute('aria-label',t('Только моя поездка','Only my trip'));const label=only.closest('label');if(label)for(const n of label.childNodes)if(n.nodeType===3&&n.textContent.trim())n.textContent=' '+t('Только моя поездка','Only my trip');
 enhanceCatalogue();window.YuraTripPickLabel=on=>on?t('В поездке','In trip'):t('В поездку','Add to trip');document.dispatchEvent(new CustomEvent('ys:trip-target'));
 document.getElementById('copy').hidden=true;launch.after(document.getElementById('clear'));
 const clear=document.getElementById('clear');clear.textContent=t('Очистить мою поездку','Clear my trip');
 const confirmation=document.createElement('dialog');confirmation.id='collection-confirm';confirmation.setAttribute('aria-label',t('Очистить мою поездку','Clear my trip'));confirmation.innerHTML='<h3>'+t('Убрать все выбранные места?','Remove all selected places?')+'</h3><p>'+t('Удаление можно отменить.','You can undo this.')+'</p><div><button data-cancel>'+t('Оставить места','Keep places')+'</button><button data-confirm>'+t('Убрать все','Remove all')+'</button></div>';document.body.append(confirmation);confirmation.querySelector('[data-cancel]').onclick=()=>confirmation.close();confirmation.querySelector('[data-confirm]').onclick=()=>{undo=read();
 if(restart){restartUndo={ids:undo,state:{...state},entries:window.YuraAccess?.reset()};state=newTrip();save();}
 selected.clear();selectionChanged();confirmation.close();notice(t('Все места убраны.','All places removed.'));};clear.onclick=()=>{if(read().length)confirmation.showModal();};
 let restart=false, restartUndo;
 const toast=document.createElement('div');toast.id='collection-toast';toast.hidden=true;toast.innerHTML='<span role="status" aria-live="polite"></span><button>'+t('Отменить','Undo')+'</button>';document.body.append(toast);toast.querySelector('button').onclick=restore;
 function notice(text){q('.collection-undo').hidden=!undo;q('.collection-undo span').textContent=text;toast.hidden=dialog.open||!undo;toast.querySelector('span').textContent=text;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,7000);}
 function selectionChanged(){document.dispatchEvent(new CustomEvent('ys:trip-selection'));sync();}
 function restore(){if(!undo)return;const ids=undo;undo=null;if(restartUndo?.ids===ids){state=restartUndo.state;window.YuraAccess?.restore(restartUndo.entries);save();}restartUndo=null;selected.clear();ids.forEach(id=>selected.add(id));selectionChanged();q('.collection-undo').hidden=true;toast.hidden=true;status(t('Выбор восстановлен.','Selection restored.'));}
 document.addEventListener('click',e=>{const pick=e.target.closest('[data-design-pick]');if(pick){const id=pick.getAttribute('data-design-pick');undo=read();const was=undo.includes(id);(matchMedia('(max-width:700px)').matches ? setTimeout : queueMicrotask)(()=>{if(read().includes(id)===was)return;sync();notice(read().includes(id)?t('Место добавлено в поездку.','Place added to your trip.'):t('Место убрано из поездки.','Place removed from your trip.'));document.dispatchEvent(new CustomEvent('ys:mobile-pick',{detail:{id,added:read().includes(id)}}));});}},true);
 document.addEventListener('change',e=>{const pick=e.target.closest('[data-pick]');if(pick){const id=pick.getAttribute('data-pick');undo=read();const was=undo.includes(id);(matchMedia('(max-width:700px)').matches ? setTimeout : queueMicrotask)(()=>{if(read().includes(id)===was)return;sync();notice(read().includes(id)?t('Место добавлено в поездку.','Place added to your trip.'):t('Место убрано из поездки.','Place removed from your trip.'));document.dispatchEvent(new CustomEvent('ys:mobile-pick',{detail:{id,added:read().includes(id)}}));});}},true);
 new MutationObserver(sync).observe(document.getElementById('selectedCount'),{childList:true,subtree:true,characterData:true});
 window.addEventListener('storage',e=>{if(e.key===region.storageKey||e.key===null){undo=null;restartUndo=null;toast.hidden=true;q('.collection-undo').hidden=true;sync();}if(e.key===key||e.key===null){try{const incoming=e.newValue?JSON.parse(e.newValue):newTrip();if(validSettings(incoming)){state=incoming;suggestStart();if(dialog.open)update();}}catch{}}});
 function sync(){suggestStart();launch.textContent=t('Моя поездка · ','My trip · ')+count(read().length);const mobile=document.querySelector('#country-mobile-nav [data-pane=selected]');if(mobile)mobile.textContent=t('Моя поездка · ','My trip · ')+read().length;const signature=read().sort().join('|');if(signature!==previous){previous=signature;if(dialog.open)update();}}
 function touched(){if(read().length)try{localStorage.setItem('ys-recent:'+region.storageKey,String(Date.now()));}catch{}}
 dialog.addEventListener('ys:restore',()=>open(true));
 dialog.addEventListener('ys:restore-stops',event=>{
  if(!dialog.open)return;
  const points=routePins().filter(p=>event.detail.includes(p.endpoint||String(p.place.id)));
  if(points.length)window.YuraMapPins?.chooseStops(points,selectRoutePin);
 });
 function open(restoring=false){if(read().length)document.dispatchEvent(new CustomEvent('ys:map-needed'));if(restoring!==true)track('open_trip');if(matchMedia('(max-width:700px)').matches)touched();lastTrigger=document.activeElement;dialog.showModal();dialog.scrollTop=0;q('.collection-list-panel').scrollTop=0;document.body.style.overflow='hidden';toast.hidden=true;q('.collection-undo').hidden=true;update(restoring===true);}
 function browsePlaces(){
  lastTrigger=null;
  dialog.close();
  if(only.checked){only.checked=false;only.dispatchEvent(new Event('change',{bubbles:true}));}
  const cards=document.getElementById('cards');
  const show=()=>{
   if(dialog.open)return;
   if(document.dispatchEvent(new CustomEvent('ys:browse-places',{cancelable:true})))cards.scrollIntoView({behavior:'instant',block:'start'});
   cards.tabIndex=-1;
   cards.focus({preventScroll:true});
  };
  if(history.state?.ysPhoneSheet)window.addEventListener('popstate',show,{once:true});
  else show();
 }
 launch.onclick=open;const mobile=document.querySelector('#country-mobile-nav [data-pane=selected]');if(mobile)mobile.onclick=open;
 dialog.addEventListener('close',()=>{if(dialog.open)return;q('.collection-help').open=false;request++;busy=false;document.body.style.overflow='';lastTrigger?.focus({preventScroll:true});});
 dialog.addEventListener('change',e=>{if(e.target.dataset.town){state.autoStart=false;state[e.target.dataset.town]=e.target.value;if(e.target.dataset.town==='end')state.round=state.end===state.start;else if(state.round)state.end=state.start;save();update();}if(e.target.hasAttribute('data-round')){state.autoStart=false;state.round=e.target.checked;if(state.round)state.end=state.start;save();update();}});
 dialog.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.move){const i=ordered.findIndex(p=>String(p.id)===b.dataset.move),j=i+Number(b.dataset.direction);if(j<0||j>=ordered.length)return;[ordered[i],ordered[j]]=[ordered[j],ordered[i]];state.manual=ordered.map(p=>String(p.id));const moved=b.dataset.move,direction=b.dataset.direction;save();update();const target=q('#collection-place-'+moved);if(target){const focus=target.querySelector('[data-direction="'+direction+'"]:not(:disabled)')||target.querySelector('[data-move]:not(:disabled)');focus?.focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:'instant'})}return;}if(b.dataset.remove){undo=read();if(selected.delete(b.dataset.remove))track('remove_place');selectionChanged();notice(t('Место убрано из поездки.','Place removed.'));return;}switch(b.dataset.action){case 'copy':copyList();break;case 'clear':if(read().length)confirmation.showModal();break;case 'auto':state.manual=null;save();update();break;case 'close':dialog.close();break;case 'browse':browsePlaces();break;case 'undo':restore();break;case 'list':download('html',listFile(ordered,town('start'),town('end'),access,en,region.title),'text/html');break;case 'kml':download('kml',kmlFile(ordered,town('start'),town('end'),access,en,region.title),'application/vnd.google-earth.kml+xml');break;}});
 function listText(){return [t('Моя поездка — ','My trip — ')+region.title,...(direct?[]:[t('Начало: ','Start: ')+town('start').name,t('Окончание: ','Finish: ')+town('end').name]),...ordered.map((p,i)=>{const l=placeLinks(p,access);return (i+1)+'. '+p.name+'\n'+(p.desc?.trim()?p.desc.trim()+'\n':'')+t('Место: ','Place: ')+l.place+'\n'+(l.parking?accessCaption(access[p.id],t)+': '+l.parking+(access[p.id]?.partialDrive&&l.note?'\n'+l.note:''):t('Подъезд не указан.','No access point listed.'));})].join('\n\n');}
 async function copyList(){const body=listText();try{await navigator.clipboard.writeText(body);track('copy_list');status(t('Список скопирован. Его можно вставить в сообщение.','List copied. Paste it into a note or message.'));}catch{download('txt',body,'text/plain');status(t('Копирование недоступно — список со ссылками скачан текстовым файлом.','Clipboard unavailable — downloaded the list as a text file.'));}}
 function download(ext,body,type){const blob=new Blob([body],{type:type+';charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='YuraSeek-'+region.slug+'-places.'+ext;a.click();if(ext==='kml')track('download_points');setTimeout(()=>URL.revokeObjectURL(url),30000);status(t('Файл скачан.','File downloaded.'));}
 const routeEntries=window.YuraAccess;
 function tripItem(id){
  const p=all.get(id);
  if(!p||!routeEntries)return p;
  const entry=routeEntries.get(id);
  if(entry)access[id]={...entry,fullNote:routeEntries.note(id)};
  return routeEntries.place(p);
 }
 document.addEventListener('ys:access',e=>{
  if(!dialog.open)return;
  const focus=dialog.querySelector('select[data-entry-for]:focus')?.dataset.entryFor;
  update();
  if(focus)q('select[data-entry-for="'+focus+'"]')?.focus({preventScroll:true});
 });
 // Keep only the route for the current language change, keyed to its actual stops.
 let incomingTrip=null,tripCamera=null;
 const routeKey=items=>JSON.stringify([state.start,state.end,state.round,state.manual||null,
  items.map(p=>[String(p.id),roadStopKey(p,access)])]);
 document.addEventListener('ys:language-save',({detail})=>{
  if(!dialog.open)return;
  const center=map?.getCenter();
  const trip=detail.trip={
   ids:ordered.map(p=>String(p.id)),key:routeKey(ordered),
   scroll:dialog.scrollTop,listScroll:q('.collection-list-panel').scrollTop,
   edit:!!q('.phone-cities')?.open,help:!!q('.collection-help')?.open,
   camera:center&&{lat:center.lat(),lng:center.lng(),zoom:map.getZoom()}
  };
  const path=road?.path||lines[0]?.getPath?.().getArray();
  if(road&&timing&&path?.length){
   trip.path=path.map(p=>typeof p.toJSON==='function'?p.toJSON():p);
   trip.timing=timing;
  }
 });
 document.addEventListener('ys:language-restore',({detail})=>{
  const trip=detail.trip;
  if(!trip||!Array.isArray(trip.ids))return;
  const ids=new Set(read());
  if(trip.ids.length===ids.size&&trip.ids.every(id=>ids.has(id))&&new Set(trip.ids).size===ids.size
    &&routeKey(trip.ids.map(tripItem))===trip.key)incomingTrip=trip;
  open(true);
  if(trip.edit&&q('.phone-cities'))q('.phone-cities').open=true;
  if(trip.help)q('.collection-help').open=true;
  requestAnimationFrame(()=>{
   dialog.scrollTop=trip.scroll||0;
   q('.collection-list-panel').scrollTop=trip.listScroll||0;
  });
 },{once:true});
 function showTransferredRoute(ticket){
  if(ticket!==request||!dialog.open)return;
  if(window.google?.maps?.Map){drawMap();return}
  if(window.YuraMapUnavailable){drawOutline();return}
  let attempts=0;
  const wait=setInterval(()=>{
   if(ticket!==request||!dialog.open){clearInterval(wait);return}
   if(window.google?.maps?.Map||window.YuraMapUnavailable||++attempts>=80){
    clearInterval(wait);drawMap();
   }
  },150);
 }
 function update(restoring=false){
  suggestStart();
  status('');request++;busy=false;road=null;timing=null;const stops=read().map(tripItem);
  ordered=direct ? (stops.length>2?[stops[0],...orderPlaces(stops.slice(1,-1),stops[0],stops.at(-1)),stops.at(-1)]:stops) : orderPlaces(stops,town('start'),town('end'));
  if(Array.isArray(state.manual)){const ids=[...new Set([...state.manual,...ordered.map(p=>String(p.id))])].filter(id=>read().includes(id));ordered=ids.map(tripItem);}
  const transfer=incomingTrip;incomingTrip=null;
  tripCamera=transfer?.camera||null;
  if(transfer)ordered=transfer.ids.map(tripItem);
  const groups=groupRoadStops(ordered,access,!!transfer||Array.isArray(state.manual));
  roadCount=groups.length;
  ordered=groups.flat();
  routeNote=direct&&ordered.length<2?'':t('Пунктир показывает предварительный порядок остановок.','Dashes show the provisional order of stops.');for(const f of ['start','end']){const field=q('[data-town='+f+']');if(!field.options.length)field.innerHTML=townOptions;q('[data-town='+f+']').value=state[f];}q('[data-round]').checked=state.round;
  if(transfer?.path?.length&&transfer.timing&&transfer.path.every(p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lng))){
   road={path:transfer.path};timing=transfer.timing;
   routeNote=roadCaption(Array.isArray(state.manual));
   renderList();showTransferredRoute(request);return;
  }
  busy=roadCount>(direct?1:0)&&!window.YuraMapUnavailable&&roadCount<=25;if(busy)optimize(request,groups,restoring,!!transfer);else renderList();
  drawMap();
 }
 function driveLeg(i){
  if(i>0&&i<ordered.length&&roadStopKey(ordered[i-1],access)===roadStopKey(ordered[i],access)){
   const kind=accessType(access[ordered[i].id]);
   const same=kind==='parking'?t('Та же парковка','Same car park'):kind==='pier'?t('Тот же причал','Same dock'):t('Общий подъезд','Same access point');
   return '<p class="collection-drive-leg collection-shared"><strong>'+same+'</strong></p>';
  }
  if(!timing||!Number.isFinite(timing.legs[i]))return '';
  const from=i?ordered[i-1].shortName||ordered[i-1].name:town('start').name;
  const to=i<ordered.length?ordered[i].shortName||ordered[i].name:town('end').name;
  return '<p class="collection-drive-leg"><span class="trip-sr-only">'+xml(from)+' → '+xml(to)+': </span><i class="trip-drive-icon" aria-hidden="true"></i><strong>'+xml(i===0?t('От старта','From start'):i===ordered.length?t('До финиша','To finish'):i+' → '+(i+1))+' · '+approximateDuration(timing.legs[i],en)+'</strong></p>';
 }
 function renderTiming(){
  const box=q('.collection-drive-summary');box.hidden=!ordered.length||(direct&&roadCount<2);
  const title=busy?t('Считаем время в дороге…','Calculating driving time…'):timing?.total!=null?t('Всего в дороге ','Total driving time ')+approximateDuration(timing.total,en):t('Время в дороге пока недоступно','Driving time is currently unavailable');
  const byBoat=ordered.some(p=>accessType(access[p.id])==='pier');
  const partial=ordered.some(p=>access[p.id]?.partialDrive);
  const note=busy||timing?.total!=null?
   partial?t('Время в пути указано до конца маршрута на карте. Как проехать дальше, читайте в описании остановки.','Driving times cover the mapped part of the route. See the stop description for the rest of the journey.'):
   byBoat?t('После прибытия к причалу добавьте время на переправу или экскурсию.','Allow extra time for boat trips and visits after you reach the dock.'):
    t('Без остановок, осмотра мест и пробок.','Excludes stops, visits and traffic.'):
   roadCount>25?t('Можно рассчитать до 25 остановок на машине. Все места останутся в списке.','Driving estimates cover up to 25 stops. All your places stay on the list.'):t('Можно открыть маршрут к каждой остановке.','You can still get directions to each stop.');
  const html='<strong>'+title+'</strong><small>'+note+'</small>';if(box.innerHTML!==html)box.innerHTML=html;
 }
 function renderList(){dialog.classList.toggle('trip-empty',!ordered.length);dialog.classList.toggle('trip-no-order',ordered.length<2);if(!ordered.length)routeNote='';renderTiming();q('[data-action=auto]').hidden=!Array.isArray(state.manual);q('[data-action=clear]').disabled=!ordered.length;q('.collection-count').textContent=count(ordered.length)+t(' · сохраняется в этом браузере',' · saved in this browser');const stopsHtml=!ordered.length?'<div class="collection-empty">'+t('Выберите места на карте или в карточках. Они появятся здесь.','Choose places on the map or on cards. They will appear here.')+'</div>':(direct?'':'<p class="collection-endpoint">'+t('Старт: ','Start: ')+xml(town('start').name)+'</p>')+ordered.map((p,i)=>{const links=placeLinks(p,access),override=window.YS_CONTENT?.countries?.[region.slug]?.[p.id];return driveLeg(i)+`<article id="collection-place-${p.id}"><div class="collection-place-main"><img loading="lazy" decoding="async" src="${xml(new URL((override?.src||window.displayPhoto?.(p)||p.photo).replace(/-(?:960|1600)\.webp$/,'-480.webp'),location.origin+'/').href)}" alt="" style="object-position:${override?.focusX??p.photoFocusX??50}% ${override?.focusY??p.photoFocusY??50}%"><div><h4>${i+1}. ${xml(p.shortName||p.name)}</h4><p>${xml(p.time)} · ${xml(p.walk)}</p></div><button data-remove="${p.id}" aria-label="${xml(t('Убрать из поездки: ','Remove from trip: ')+p.name)}">×</button></div>${routeEntries?.picker(p.id,routeEntries.key(p.id),'trip')||''}<div class="collection-reorder"><button data-move="${p.id}" data-direction="-1" ${i===0?'disabled':''} aria-label="${xml(t('Выше: ','Move up: ')+p.name)}">↑</button><button data-move="${p.id}" data-direction="1" ${i===ordered.length-1?'disabled':''} aria-label="${xml(t('Ниже: ','Move down: ')+p.name)}">↓</button></div><div class="collection-links"><a href="${xml(links.place)}" target="_blank" rel="noopener">${t('Место в Google Maps','Place in Google Maps')} ↗</a>${links.parking?`<a href="${xml(links.parking)}" target="_blank" rel="noopener">${accessCaption(access[p.id],t)} ↗</a>`:''}</div>${access[p.id]?.partialDrive&&links.note?'<p class="collection-onward">'+xml(links.note)+'</p>':''}${!links.parking?'<small>'+t('Подъезд не указан в карточке.','No access point in this card.')+'</small>':''}</article>`;}).join('')+(direct?'':driveLeg(ordered.length)+'<p class="collection-endpoint">'+t('Финиш: ','Finish: ')+xml(town('end').name)+'</p>');if(q('.collection-stops').innerHTML!==stopsHtml)q('.collection-stops').innerHTML=stopsHtml;q('.collection-route-note').textContent=routeNote;dialog.querySelectorAll('[data-action=list],[data-action=kml],[data-action=copy]').forEach(b=>b.disabled=!ordered.length||busy);dialog.querySelectorAll('button[aria-label]').forEach(b=>{if(!b.title)b.title=b.getAttribute('aria-label')});refreshPhone();}
 function highlightStop(p){
  const card=q('#collection-place-'+p.id);
  if(!card)return;
  card.tabIndex=-1;card.focus({preventScroll:true});
  card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  card.classList.add('collection-highlight');
  setTimeout(()=>card.classList.remove('collection-highlight'),1500);
 }
 function drawOutline(){
  const target=q('#collection-map');map=null;
  routeNote=direct&&ordered.length<2?'':t('На схеме показаны сами места. Пунктир соединяет их в порядке посещения.','The map shows the places themselves. Dashes connect them in visiting order.');
  q('.collection-route-note').textContent=routeNote;
  const helper=window.YuraMapPins;
  const ui=helper?.clusterOnScreen?{
   pins:routePins(),title:routePinTitle,cluster:helper.clusterOnScreen,
   choose:points=>points.length>1?helper.chooseStops(points,open):open(points[0])
  }:null;
  const choose=routeOutline(target,region.outline,ordered,town('start'),town('end'),routeNote,i=>{choose(i);highlightStop(ordered[i])},ui);
  function open(item){choose(item.order-1);selectRoutePin(item);}
 }
 document.addEventListener('ys:map-unavailable',()=>{
  if(!dialog.open||!ordered.length)return;
  request++;busy=false;map=null;
  drawOutline();renderList();
 });
 let tripZoom=null;
 function routePins(){
  const loop=state.start===state.end;
  const point=(place,order,label,endpoint='',caption='')=>({
   lat:place.lat,lon:place.lon,place,order,label,endpoint,caption,name:place.name,radius:label.length>1?18:16
  });
  const result=direct?[]:[point(town('start'),0,loop?'A/B':'A','start',loop?t('Старт и финиш','Start and finish'):t('Старт','Start'))];
  ordered.forEach((p,i)=>result.push(point(p,i+1,String(i+1))));
  if(!direct&&!loop)result.push(point(town('end'),ordered.length+1,'B','end',t('Финиш','Finish')));
  return result;
 }
 async function selectRoutePin(item){
  if(document.fullscreenElement&&dialog.contains(document.fullscreenElement)){
   try{await document.exitFullscreen()}catch{}
  }
  if(!dialog.open)return;
  if(!item.endpoint){highlightStop(item.place);return;}
  const cities=q('.phone-cities'),field=q('[data-town='+item.endpoint+']');
  if(cities)cities.open=true;
  field.focus({preventScroll:true});field.scrollIntoView({block:'nearest'});
 }
 function routePinTitle(points){
   const n=points.length,many=n>1,p=points[0];
   const form=n%100>=11&&n%100<=14?'точек':n%10===1?'точка':n%10>=2&&n%10<=4?'точки':'точек';
   return many?t(n+' '+form+' маршрута рядом',n+' route points nearby'):p.endpoint?p.caption+' · '+p.name:p.label+'. '+p.name;
 }
 function drawRoutePins(){
  if(!map||!dialog.open||!ordered.length)return;
  const zoom=map.getZoom?.()??10;
  if(markers.length&&tripZoom===zoom)return;
  tripZoom=zoom;
  markers.forEach(m=>m.setMap(null));markers=[];
  const pins=routePins(),helper=window.YuraMapPins;
  const sets=helper?helper.cluster(pins,zoom):pins.map(p=>({points:[p]}));
  for(const set of sets){
   const n=set.points.length,many=n>1,p=set.points[0];
   const title=routePinTitle(set.points);
   const position=many?helper.center(set):{lat:p.lat,lng:p.lon};
   const icon=many?{
    url:helper.groupIcon(),scaledSize:new google.maps.Size(46,34),anchor:new google.maps.Point(23,17),labelOrigin:new google.maps.Point(23,17)
   }:{path:google.maps.SymbolPath.CIRCLE,scale:p.radius-1,fillColor:p.endpoint?'#a85943':'#294b5a',fillOpacity:1,strokeColor:'#fff',strokeWeight:2};
   const marker=new google.maps.Marker({map,position,title,icon,label:{text:many?'×'+n:p.label,color:'#fff',fontSize:many?'14px':'12px',fontWeight:'700'}});
   marker.addListener('click',()=>many?helper.chooseStops(set.points,selectRoutePin):selectRoutePin(p));
   markers.push(marker);
  }
 }
  function drawMap(){if(!dialog.open||dialog.classList.contains('phone-no-places')||!ordered.length)return;if(window.YuraMapUnavailable||(!busy&&!road&&!window.google?.maps?.Map)){drawOutline();return;}if(!window.google?.maps?.Map){q('#collection-map').innerHTML='<p class="collection-empty">'+(busy||road?t('Карта загружается…','Loading map…'):t('Карта недоступна. Список и ссылки на маршруты сохранены.','The map is unavailable. You can still use the list and directions.'))+'</p>';return;}if(!map){q('#collection-map').replaceChildren();map=new google.maps.Map(q('#collection-map'),{center:region.center,zoom:10,mapTypeControl:false,streetViewControl:false,fullscreenControl:true,gestureHandling:'cooperative',isFractionalZoomEnabled:false});
 const current=map;
 map.addListener?.('zoom_changed',()=>{if(current===map)drawRoutePins()});
 }
 tripZoom=null;
 lines.forEach(l=>l.setMap(null));lines=[];
 const bounds=new google.maps.LatLngBounds();
 for(const p of routePins())bounds.extend({lat:p.lat,lng:p.lon});
 drawRoutePins();
 if(road){routeNote=roadCaption(Array.isArray(state.manual));const style={strokeColor:'#527281',strokeWeight:4,strokeOpacity:.8};lines=road.createPolylines?road.createPolylines({polylineOptions:style}):[new google.maps.Polyline({...style,path:road.path})];lines.forEach(l=>{l.setMap(map);l.getPath().forEach(p=>bounds.extend(p));});}else if(ordered.length){lines=[new google.maps.Polyline({map,path:(direct?ordered:[town('start'),...ordered,town('end')]).map(p=>({lat:p.lat,lng:p.lon})),strokeOpacity:0,icons:[{icon:{path:'M 0,-1 0,1',strokeOpacity:.65,strokeColor:'#527281',scale:2},offset:'0',repeat:'12px'}]})];}if(tripCamera&&Number.isFinite(tripCamera.zoom)&&Number.isFinite(tripCamera.lat)&&Number.isFinite(tripCamera.lng)){
  const {lat,lng,zoom}=tripCamera;
  map.moveCamera({center:{lat,lng},zoom});
  if(!busy)tripCamera=null;
 }else if(direct&&ordered.length===1){map.setCenter({lat:ordered[0].lat,lng:ordered[0].lon});map.setZoom(12)}else {
  const box=q('#collection-map');
  if(box.clientWidth&&box.clientHeight){
   const compact=box.clientHeight<280;
   map.fitBounds(bounds,{top:compact?26:34,bottom:44,left:32,right:compact?48:45});
  }
 }
 q('.collection-route-note').textContent=routeNote;}
 function roadCaption(manual){return (manual?t('Ваш порядок. ','Your order. '):'')+t('Линия показывает путь на машине. Метки указывают на сами достопримечательности.','The line follows the roads to the access points. Pins mark the places you’ll visit.');}
 async function optimize(ticket,groups,restoring,keepOrder=false){
  const intermediate=direct?groups.slice(1,-1):groups;
  const manual=Array.isArray(state.manual),reorder=!keepOrder&&!manual&&intermediate.length>1;
  routeNote=reorder?t('Подбираем порядок с учётом дорог…','Finding an order using roads…'):t('Рассчитываем маршрут…','Calculating the route…');
  renderList();
  let deadline;
  const active=()=>ticket===request&&dialog.open;
  try{
   for(let i=0;i<48&&active()&&!window.YuraMapUnavailable&&!window.google?.maps?.importLibrary;i++)await new Promise(r=>setTimeout(r,250));
   if(!active())return;
   if(window.YuraMapUnavailable||!window.google?.maps?.importLibrary)throw Error('maps unavailable');
   const {Route}=await google.maps.importLibrary('routes');
   if(!active())return;
   const location=p=>{
    const a=access[String(p.id)];
    if(!a?.query||a.kind==='blocked')return {lat:p.lat,lng:p.lon};
    const c=coordinate(a.query);
    return a.placeId?'places/'+a.placeId:c?{lat:c.lat,lng:c.lon}:a.query;
   };
   const endpoint=c=>coordinate(c.query)?{lat:c.lat,lng:c.lon}:c.query;
   const response=await Promise.race([
    Route.computeRoutes({
     origin:direct?location(groups[0][0]):endpoint(town('start')),destination:direct?location(groups.at(-1)[0]):endpoint(town('end')),
     intermediates:intermediate.map(([p])=>({location:location(p)})),
     travelMode:'DRIVING',routingPreference:'TRAFFIC_UNAWARE',
     optimizeWaypointOrder:reorder,
     fields:['path','durationMillis','legs',...(reorder?['optimizedIntermediateWaypointIndices']:[])],
     language:en?'en':'ru',...(direct?{}:{region:town('start').country||config.country})
    }),
    new Promise((_,reject)=>{deadline=setTimeout(()=>reject(Error('timeout')),20000)})
   ]);
   if(!active())return;
   const result=response.routes?.[0], indices=reorder?result?.optimizedIntermediateWaypointIndices:intermediate.map((_,i)=>i);
   if(!result||!Array.isArray(indices)||indices.length!==intermediate.length||new Set(indices).size!==intermediate.length||indices.some(i=>!Number.isInteger(i)||i<0||i>=intermediate.length))throw Error('invalid order');
   const sorted=indices.map(i=>intermediate[i]);
   if(direct){sorted.unshift(groups[0]);sorted.push(groups.at(-1))}
   ordered=sorted.flat();road=result;
   timing=routeTiming(result,intermediate.length);
   if(timing.legs.length){
    const legs=direct?[null,...timing.legs]:timing.legs;
    timing.legs=sorted.flatMap((group,i)=>group.map((_,k)=>k?null:legs[i]));
    if(!direct)timing.legs.push(legs[sorted.length]);
   }
   if(!restoring)track('route_ready');
   routeNote=roadCaption(manual);
  }catch{
   if(!active())return;
   routeNote=manual?t('Пунктир соединяет места в выбранном вами порядке.','Dashes connect the places in your chosen order.'):t('Пунктир соединяет места в примерном порядке посещения без учёта дорог.','Dashes connect stops in a suggested order based on their locations only.');
  }finally{
   clearTimeout(deadline);
   if(active()){busy=false;renderList();drawMap()}
  }
 }
 const refreshPhone = installMobileTrip({dialog,region,t,accessCaption,town,count,read,listText,touched,redrawDesktop:renderList});
 const resize=new ResizeObserver(()=>{if(dialog.open&&ordered.length){if(map&&window.google?.maps)google.maps.event.trigger(map,'resize');drawMap();}});resize.observe(q('#collection-map'));sync();
 if(location.hash==='#new-trip' && matchMedia('(max-width:700px)').matches){
   history.replaceState(history.state,'',location.pathname+location.search+'#choose');
   const catalogue=document.getElementById('choose');
   catalogue.scrollIntoView({block:'start',behavior:'instant'});
   if(read().length){
     restart=true;
     const heading=confirmation.querySelector('h3'), detail=confirmation.querySelector('p'), button=confirmation.querySelector('[data-confirm]');
     const original=[heading.textContent,detail.textContent,button.textContent];
     heading.textContent=t('Начать поездку заново?','Start a new trip?');
     detail.textContent=region.title+' · '+count(read().length)+'. '+t('Будут очищены места и настройки маршрута только этого региона.','This clears the places and route settings for this region only.');
     button.textContent=t('Начать заново','Start again');
     confirmation.addEventListener('close',()=>{
       restart=false;
       [heading.textContent,detail.textContent,button.textContent]=original;
     },{once:true});
     confirmation.showModal();
   }else{window.YuraAccess?.reset();state=newTrip();save();}
 }
 const earlyTap=mobile?.getAttribute('aria-pressed')==='true';
 if(!history.state?.ysPhoneSheet && (location.hash==='#trip' || earlyTap) && matchMedia('(max-width:700px)').matches){
   history.replaceState(history.state,'',location.pathname+location.search+'#choose');
   if(earlyTap)document.querySelector('#country-mobile-nav [data-pane=list]')?.click();
   if(earlyTap || read().length)open();else document.getElementById('choose').scrollIntoView();
 }
}
