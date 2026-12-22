export const xml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function distance(a,b){const rad=Math.PI/180,x=(b.lon-a.lon)*rad*Math.cos((a.lat+b.lat)*rad/2),y=(b.lat-a.lat)*rad;return Math.hypot(x,y);}
export function length(points,start,end){return [start,...points,end].slice(1).reduce((s,p,i)=>s+distance([start,...points][i],p),0);}
// Deterministic multi-start nearest-neighbour followed by 2-opt, fixed endpoints.
export function orderPlaces(points,start,end){
 const unique=[...new Map(points.map(p=>[String(p.id),p])).values()].sort((a,b)=>String(a.id).localeCompare(String(b.id),'en',{numeric:true}));if(unique.length<2)return unique;
 let best=null,bestLength=Infinity;
 for(const first of unique){let rest=unique.filter(p=>p!==first),route=[first];while(rest.length){rest.sort((a,b)=>distance(route.at(-1),a)-distance(route.at(-1),b)||String(a.id).localeCompare(String(b.id)));route.push(rest.shift());}
 let changed=true;for(let pass=0;changed&&pass<30;pass++){changed=false;for(let i=0;i<route.length-1;i++)for(let j=i+1;j<route.length;j++){const a=i?route[i-1]:start,b=route[i],c=route[j],d=j===route.length-1?end:route[j+1];if(distance(a,c)+distance(b,d)<distance(a,b)+distance(c,d)-1e-10){route.splice(i,j-i+1,...route.slice(i,j+1).reverse());changed=true;}}}
 const value=length(route,start,end);if(value<bestLength-1e-10){best=route;bestLength=value;}
 }return best;
}
export const coordinate=s=>{const m=String(s||'').match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/);return m?{lat:+m[1],lon:+m[2]}:null;};
export const mapsLink=(query,placeId)=>'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query,...(placeId?{query_place_id:placeId}:{})});
export function accessType(point){
 const label = point?.label || '';
 if (/парковк|парковок|(?:^|\s)(?:авто)?стоянк|\b(?:car parks?|parking|parqueo|park & ride|pull-off)\b/i.test(label))
   return "parking";
 if (/причал|паромно[гм]|пристан[ьи]|\b(?:ferry (?:terminal|port)|marina|jetty|wharf|pier|dock|boat landing|quay)\b/i.test(label))
   return "pier";
 if (/(?:^|\s)ворот|до (?:главного |северного |южного )?въезда|\bgate\b/i.test(label))
   return "gate";
 if (/мест[ау] (?:встречи|сбора|посадки)|пункт[ау] (?:встречи|сбора)|\b(?:meeting point|pick-up point|pick-up location)\b/i.test(label) || /Трансфер для гостей|guest transfer/i.test(point?.option||''))
   return "meeting";
 return 'access';
}
export function accessCaption(point, t, action=false) {
 if(point?.partialDrive) return t(point.partialDrive.ru,point.partialDrive.en);
 const type = accessType(point);
 if (type === 'parking')
   return action ? t('К парковке','Parking') : t('Парковка','Parking');
 if (type === 'pier')
   return action ? t('К причалу','To the dock') : t('Причал','Dock');
 if (type === 'gate')
   return action ? t('К въезду','To the gate') : t('Въезд','Entrance');
 if (type === 'meeting')
   return action ? t('К месту встречи','Meeting point') : t('Место встречи','Meeting point');
 return action ? t('Как доехать','Directions') : t('Как добраться','Getting there');
}

export function roadStopKey(p,access){
 const a=access[String(p.id)];
 if(!a?.query||a.kind==='blocked')return 'place:'+p.id;
 if(a.placeId)return 'id:'+a.placeId;
 const c=coordinate(a.query);
 return c?'geo:'+c.lat+','+c.lon:'address:'+a.query.trim().replace(/\s+/g,' ').toLowerCase();
}

// Automatic order groups places with the same arrival point. In a manual order a later return is a separate drive.
export function groupRoadStops(points,access,manual=false){
 const groups=[],seen=new Map();
 let previous;
 for(const p of points){
  const key=roadStopKey(p,access);
  if(!seen.has(key)||(manual&&key!==previous)){
   const group=[];groups.push(group);seen.set(key,group);
  }
  seen.get(key).push(p);previous=key;
 }
 return groups;
}
export function placeLinks(p,access){const a=access[String(p.id)];return {place:p.map||mapsLink(p.lat+','+p.lon),parking:a?.query&&a.kind!=='blocked'?mapsLink(a.query,a.placeId):null,note:a?.fullNote||[...new Set([a?.label,a?.note].filter(Boolean))].join('. ')};}
export function kmlFile(points,start,end,access,en=false,regionTitle=en?'Madeira':'Мадейра'){
 const t=(a,b)=>en?b:a;
 const marker=(name,point,description,style)=>`<Placemark><name>${xml(name)}</name><description>${xml(description)}</description><styleUrl>#${style}</styleUrl><Point><coordinates>${point.lon},${point.lat},0</coordinates></Point></Placemark>`;
 let content=start?marker(t('Старт · ','Start · ')+start.name,start,'','base'):'';
 points.forEach((p,i)=>{const links=placeLinks(p,access),description=`<p>${xml(p.desc||'')}</p><p><a href="${xml(links.place)}">Google Maps · ${t('место','place')}</a></p>${links.parking?`<p><a href="${xml(links.parking)}">${accessCaption(access[p.id],t)}</a></p>`:''}<p>${xml(links.note)}</p>`;content+=marker(String(i+1).padStart(2,'0')+' · '+p.name,p,description,'place');});
 if(end&&start?.id!==end.id)content+=marker(t('Финиш · ','Finish · ')+end.name,end,'','base');
 return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${t('Моя поездка — ','My trip — ')+xml(regionTitle)}</name><description>${start&&end?xml(start.name+' → '+end.name)+'. ':''}${t('Номера задают порядок посещения. Ссылки на подъезды находятся в описании мест.','Numbers show visit order. Access links are in each description.')}</description><Style id="place"><IconStyle><color>ff5a4b29</color><Icon><href>https://maps.google.com/mapfiles/kml/paddle/blu-circle.png</href></Icon></IconStyle></Style><Style id="base"><IconStyle><Icon><href>https://maps.google.com/mapfiles/kml/paddle/wht-circle.png</href></Icon></IconStyle></Style>${content}</Document></kml>`;
}
export function listFile(points,start,end,access,en=false,regionTitle=en?'Madeira':'Мадейра'){const t=(a,b)=>en?b:a;return `<!doctype html><html lang="${en?'en':'ru'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t('Моя поездка — ','My trip — ')+xml(regionTitle)}</title><style>body{max-width:760px;margin:32px auto;padding:0 18px;font:16px/1.6 Arial;color:#294b5a;background:#fff}h1{font:32px Georgia}article{padding:18px 0;border-top:1px solid #d8e0e2}h2{font-size:20px;margin:0}a{display:inline-block;margin:6px 14px 6px 0;color:#28576b}small{color:#627580}p{margin:8px 0}</style><h1>${t('Моя поездка — ','My trip — ')+xml(regionTitle)}</h1>${start&&end?'<p>'+t('Начало','Start')+': '+xml(start.name)+' · '+t('Окончание','Finish')+': '+xml(end.name)+'</p>':''}<p>${t('Места расположены в предложенном порядке объезда. Для навигации открывайте парковку или подъезд.','Places follow the suggested visiting order. Open parking or access links for navigation.')}</p>${points.map((p,i)=>{const links=placeLinks(p,access);return `<article><h2>${i+1}. ${xml(p.name)}</h2><p>${xml(p.desc)}</p><small>${xml(p.time)} · ${xml(p.walk)}</small><p><a href="${xml(links.place)}">${t('Место в Google Maps','Place in Google Maps')} ↗</a>${links.parking?`<a href="${xml(links.parking)}">${accessCaption(access[p.id],t)} ↗</a>`:`<span>${t('Подъезд не указан в карточке.','No access point in this card.')}</span>`}</p><p>${xml(links.note)}</p></article>`;}).join('')}<footer><small>${t('Список открывается без интернета. Карты и навигация требуют доступа к Google Maps.','This list opens offline. Maps and navigation require access to Google Maps.')}</small></footer></html>`;}
