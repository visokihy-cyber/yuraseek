(()=>{
const footerStyle=document.createElement('style');footerStyle.textContent="\nbody.country-page :is(#mapDetail,#placeDialog) .card .card-footer{display:block!important;padding:16px 0 18px!important;border-top:1px solid #dce3d8;margin:0 18px 0;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .card-footer>.muted{margin:0 0 16px;font-size:14px;line-height:1.6;color:#526774;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .card-footer .footer-grid{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px 16px;margin:0;padding:0;border:0;align-items:stretch;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .footer-grid>.footer-info{grid-column:1;grid-row:1;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .footer-grid>.footer-google{grid-column:2;grid-row:1;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .footer-grid>a:not(.route-link){display:flex;align-items:flex-end;background:none;border:0;border-radius:0;padding:0;font:400 13px/1.5 system-ui;color:#294f60!important;text-decoration:underline;text-underline-offset:3px;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .footer-grid>.check{grid-column:1;grid-row:2;min-width:0;width:100%;min-height:44px;box-sizing:border-box;white-space:normal;text-align:center;font:500 14px/1.4 system-ui;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .footer-grid>.route-link{grid-column:2;grid-row:2;min-width:0;width:100%;min-height:44px;box-sizing:border-box;margin:0;padding:9px 10px;background:#fff;color:#294f60!important;border:1px solid #ccd9df;font:500 14px/1.4 system-ui;text-align:center;white-space:normal;text-decoration:none;}\nbody.country-page :is(#mapDetail,#placeDialog) .card .footer-grid>.route-link:hover{background:#eef4f6;}\nbody.country-page #cards .card-footer{display:none!important;}\nbody.country-page #placeDialog .card-footer{display:block!important;}\nbody.country-page #detail-dock [data-design-pick],body.country-page #detail-dock [data-design-route]{display:none!important;}\n@media(max-width:700px){body.country-page :is(#mapDetail,#placeDialog) .card .card-footer{margin:0 18px;padding:14px 0 16px!important;}body.country-page :is(#mapDetail,#placeDialog) .card .card-footer .footer-grid{gap:12px;}}\n";document.head.append(footerStyle);
const regionConfig=window.YS_REGION, nz=regionConfig?.schema==='nz'||document.title.includes('Зеландия'), all=nz?places:data;
const get=id=>document.getElementById(id), visible=()=>nz?filtered():current();
const normalized=(source=visible())=>source.flatMap(p=>[{id:p.id,lat:p.lat,lon:p.lon,name:p.name,label:String(p.id),category:nz?p.tags[0]:p.category,priority:p.priority},...(p.extra||[]).map((e,i)=>({id:p.id,lat:e.lat,lon:e.lon,name:e.name,label:p.id+String.fromCharCode(97+i),category:nz?p.tags[0]:p.category,priority:p.priority}))]).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));
const isPicked=id=>selected.has(nz?String(id):Number(id));
const frame=document.querySelector('.mapframe'), schema=get('map');
if(!frame.querySelector('.map-tools'))frame.insertAdjacentHTML('afterbegin','<div class="map-tools"><label>Слой <select id="map-layer" aria-label="Слой карты"><option value="google">Google Maps</option><option value="scheme">Схема</option></select></label><button type="button" class="quiet" id="map-zoom-in" aria-label="Приблизить карту" title="Приблизить">+</button><button type="button" class="quiet" id="map-zoom-out" aria-label="Отдалить карту" title="Отдалить">−</button><button type="button" class="quiet" id="map-locate" aria-label="Показать моё местоположение">Где я</button><button type="button" class="quiet" id="map-route">Маршрут</button><button type="button" class="quiet" id="map-hotels">Отели здесь</button><button type="button" class="quiet" id="map-fit">Все видимые места</button><button type="button" class="quiet" id="map-fullscreen" aria-label="На весь экран" title="На весь экран"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg></button></div><p class="map-message" id="map-message" role="status" hidden></p>');
frame.insertAdjacentHTML('beforeend','<div id="google-map" class="atlas-map" aria-label="Интерактивная карта Google" hidden></div><section class="google-place-panel" id="google-place-panel" aria-label="Информация Google о месте" hidden><button type="button" id="close-google-place" aria-label="Закрыть карточку Google">×</button><div class="google-place-body" id="google-place-body"></div></section>');
const select=get('map-layer');let activeMapLabel=null;let googleMap,googleMarkers=[],revision=0,lastPoints='',view=null,sdk,googlePlaceRevision=0;
const message=text=>{get('map-message').textContent=text;get('map-message').hidden=!text;};
function load(src){return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=fail;s.async=true;document.head.append(s);});}
function openPoint(id,key=String(id)){if(routePicking){finishRoutePick(key);return;}activeRoutePoint=key;activeMapLabel=key;setRouteEndpoint('destination',key);get('map-route').classList.add('route-suggested');get('google-place-panel').hidden=true;sync(false);if(mobileLayout.matches||frame.classList.contains('map-expanded')||document.fullscreenElement)openPhoto(id,key);else{originalOpen(nz?String(id):Number(id));const card=get('mapDetailBody').querySelector('.card');if(card){card.dataset.pointKey=key;decorateRoutes();}alignPickingMap();}}
function setViewFromActive(){if(select.dataset.active==='google'&&googleMap&&!pendingGoogleFit){const p=googleMap.getCenter();if(p)view={lat:p.lat(),lng:p.lng(),zoom:googleMap.getZoom(),bounds:googleMap.getBounds()?.toJSON()};}}
const schemeBase=schema.getAttribute('viewBox').split(/\s+/).map(Number);
let initialScheme=true,layoutFrame=0;
const schemeGroups=new WeakMap();
function schemeSearch(){
 if(select.dataset.active!=='scheme'||initialScheme||!schema.ysProjection)return null;
 const [x,y,w,h]=schema.getAttribute('viewBox').split(/\s+/).map(Number);
 const p=schema.ysProjection,center=p.coords(x+w/2,y+h/2);
 if(!p.contains(center.lat,center.lng))return null;
 return {center,contains(point){
  const [a,b]=p.xy(point.lng,point.lat);
  const margin=9/(schema.getScreenCTM()?.a||1);
  return x-margin<=a&&a<=x+w+margin&&y-margin<=b&&b<=y+h+margin;
 }};
}
// Keep a selected pin separate from neighbouring pins after “On the map”.
function zoomForPoint(key,start=11){
 const points=normalized();
 if(!points.some(p=>p.label===key))return start;
 const limit=Math.max(start,17);
 for(let zoom=start;zoom<limit;zoom++){
  const group=clusterPoints(points,zoom).find(g=>g.points.some(p=>p.label===key));
  if(!group||group.points.length===1)return zoom;
 }
 return limit;
}
function focusSchemePlace(point){
 const proj=schema.ysProjection;
 if(!proj)return false;
 const [x,y]=proj.xy(point.lon,point.lat);
 let distance=Infinity;
 for(const other of normalized()){
  if(other.label===point.key)continue;
  const [a,b]=proj.xy(other.lon,other.lat);
  distance=Math.min(distance,Math.hypot(a-x,b-y));
 }
 const width=distance*schema.clientWidth/46;
 return focusScheme(point.lat,point.lon,22,width);
}
function focusScheme(lat,lng,km=22,pinWidth=Infinity){
 const p=schema.ysProjection;
 if(!p||!p.contains(lat,lng))return false;
 const [x,y]=p.xy(lng,lat),aspect=schema.clientHeight/Math.max(schema.clientWidth,1);
 if(!aspect)return false;
 const overviewWidth=Number(schema.dataset.overviewWidth)*.75||schemeBase[2]/3;
 const normal=Math.max(schemeBase[2]/32,Math.min(p.scale*km/111,overviewWidth));
 const w=Math.max(schemeBase[2]/256,Math.min(pinWidth,normal));
 const h=w*aspect;
 setSchemeBox([x-w/2,y-h/2,w,h]);
 return true;
}
function drawSchemePosition(matrix){
 const p=schema.ysProjection,here=devicePosition;
 let g=schema.querySelector('.scheme-location');
 if(!here||!p?.contains(here.lat,here.lng)){g?.remove();return}
 if(!g){
  g=document.createElementNS(schema.namespaceURI,'g');
  g.setAttribute('class','scheme-location');g.setAttribute('pointer-events','none');g.setAttribute('role','img');
  g.innerHTML='<circle fill="#1973ca" fill-opacity=".12" stroke="#1973ca" stroke-opacity=".5" stroke-width="1"/><circle fill="#136dc3" r="7" stroke="white" stroke-width="3"/>';
  schema.append(g);
 }
 const [x,y]=p.xy(here.lng,here.lat);
 g.setAttribute('transform','translate('+x+' '+y+') scale('+(1/matrix.a)+')');
 g.setAttribute('aria-label',ht('Вы здесь','You are here'));
 g.firstElementChild.setAttribute('r',Math.max(10,here.accuracy*p.scale*matrix.a/111000));
}
function schemeFit(){
 if(select.value!=='scheme'||!schema.clientWidth||!schema.clientHeight)return;
 const places=[...schema.querySelectorAll('.mapmark .marker-dot')];
 if(!places.length){
  schema.setAttribute('viewBox',schemeBase.join(' '));
  schema.dataset.overviewWidth=String(schemeBase[2]);
  schema.classList.remove('scheme-zoomed');schema.style.touchAction='pan-y';
  get('map-zoom-out').disabled=true;get('map-zoom-in').disabled=false;
  return;
 }
 const coords=axis=>places.map(p=>Number(p.getAttribute(axis))),xx=coords('cx'),yy=coords('cy');
 const x0=Math.min(...xx),x1=Math.max(...xx),y0=Math.min(...yy),y1=Math.max(...yy);
 const w=schema.clientWidth,h=schema.clientHeight;
 const scale=Math.min((w-58)/Math.max(x1-x0,58),(h-58)/Math.max(y1-y0,58));
 if(scale<=0)return;
 const width=w/scale,height=h/scale;
 schema.dataset.overviewWidth=String(width);schema.setAttribute('viewBox',[(x0+x1-width)/2,(y0+y1-height)/2,width,height].join(' '));
 schema.classList.remove('scheme-zoomed');schema.style.touchAction='pan-y';
 get('map-zoom-out').disabled=true;get('map-zoom-in').disabled=false;
}
function sizeSchemeMarkers(){
 if(select.value!=='scheme'||!schema.clientWidth||!schema.clientHeight)return;
 if(initialScheme)schemeFit();
 const m=schema.getScreenCTM();if(!m||!m.a)return;
 drawSchemePosition(m);
 const small=matchMedia('(max-width:700px)').matches,scale=(small?1.32:1.18)/m.a;
 const points=new Map(normalized().map(p=>[p.label,p])),clusters=[];
 for(const mark of schema.querySelectorAll('.mapmark')){
  const dot=mark.querySelector('.marker-dot'),text=mark.querySelector('text');if(!dot||!text)continue;
  const label=mark.dataset.key||(mark.dataset.key=text.textContent.trim()),point=points.get(label);if(!point)continue;
  const x=Number(dot.getAttribute('cx')),y=Number(dot.getAttribute('cy'));
  clusters.push({x,y,items:[{x,y,mark,dot,text,point,label}]});
 }
 const diameter=26*scale;
 mergeMapCollisions(clusters,(a,b,dx,dy)=>dx*dx+dy*dy<diameter*diameter);
 for(const a of clusters){
const many=a.items.length>1;
  const group={points:a.items.map(item=>item.point)};
  for(let j=0;j<a.items.length;j++){
   const {mark,dot,text,x,y,label,point}=a.items[j];mark.style.display=j?'none':'';
   if(j)continue;
   const picked=group.points.some(p=>isPicked(p.id)),active=group.points.some(p=>p.label===activeMapLabel);
   mark.setAttribute('transform','translate('+a.x+' '+a.y+') scale('+scale+') translate('+(-x)+' '+(-y)+')');
   mark.setAttribute('aria-label',many?clusterTitle(group):label+' · '+point.name);
   if(mark.querySelector('g')){if(many||picked){dot.style.removeProperty('fill')}else dot.style.setProperty('fill','none','important')}
   mark.classList.toggle('scheme-cluster',many);mark.classList.toggle('scheme-saved',picked);mark.classList.toggle('scheme-active',active);
   const name=many?'×'+group.points.length:picked?'✓':label;const ring=mark.querySelector('.selection-ring');if(many&&active&&!ring){const outline=document.createElementNS('http://www.w3.org/2000/svg','circle');outline.setAttribute('class','selection-ring');outline.setAttribute('pointer-events','none');outline.setAttribute('fill','none');for(const attr of ['cx','cy'])outline.setAttribute(attr,dot.getAttribute(attr));outline.setAttribute('r',String(Number(dot.getAttribute('r'))+3));mark.append(outline)}
   if(text.firstChild&&text.firstChild.nodeValue!==name)text.firstChild.nodeValue=name;
   text.style.fontSize=name.length>2?'9px':'11px';
   schemeGroups.set(mark,group);
  }
 }
}
function queueScheme(){if(!layoutFrame)layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;sizeSchemeMarkers()})}
new MutationObserver(queueScheme).observe(schema,{childList:true});
new ResizeObserver(queueScheme).observe(schema);
schema.setAttribute('role','group');
function chooseScheme(e){
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 const mark=e.target.closest('.mapmark'),group=schemeGroups.get(mark);if(!group)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(typeof suppressSchemeClickUntil!=='undefined'&&performance.now()<suppressSchemeClickUntil)return;
 if(group.points.length>1)nearbyPlaces(group);else openPoint(group.points[0].id,group.points[0].label);
}
schema.addEventListener('keydown',chooseScheme,true);schema.addEventListener('click',chooseScheme,true);
function setSchemeBox(box,reset=false){
 initialScheme=reset;
 if(reset){schema.setAttribute('viewBox',schemeBase.join(' '));sizeSchemeMarkers();return}
 const [bx,by,bw,bh]=schemeBase;
 const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
 box[0]=box[2]>=bw?(bw-box[2])/2:limit(box[0],bx-22,bx+bw-box[2]+22);
 box[1]=box[3]>=bh?(bh-box[3])/2:limit(box[1],by-22,by+bh-box[3]+22);
 schema.setAttribute('viewBox',box.join(' '));schema.classList.add('scheme-zoomed');schema.style.touchAction='none';sizeSchemeMarkers();
 get('map-zoom-out').disabled=false;get('map-zoom-in').disabled=box[2]<=schemeBase[2]/256+.01;
}
function scaleScheme(box,factor,point){
 const zoom=Number(schema.dataset.overviewWidth)||schemeBase[2];
 if(factor>1&&box[2]*factor>=zoom-.01){setSchemeBox([...schemeBase],true);return}
 const w=Math.max(schemeBase[2]/256,box[2]*factor),ratio=w/box[2];
 setSchemeBox([point.x-(point.x-box[0])*ratio,point.y-(point.y-box[1])*ratio,w,box[3]*ratio]);
}
schema.setAttribute('tabindex','0');
let schemeDrag=null,suppressSchemeClickUntil=0;
function zoomSchemeAt(factor,x,y){const box=schema.getAttribute('viewBox').split(/\s+/).map(Number),matrix=schema.getScreenCTM();if(!matrix||(initialScheme&&factor>1))return;scaleScheme(box,factor,new DOMPoint(x,y).matrixTransform(matrix.inverse()));}
schema.addEventListener('wheel',e=>{if(select.value!=='scheme'||!e.ctrlKey)return;e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?schema.clientHeight:1);zoomSchemeAt(Math.exp(Math.max(-1,Math.min(1,delta*.01))),e.clientX,e.clientY);},{passive:false});

schema.addEventListener('pointerdown',e=>{if(select.value!=='scheme'||e.button!==0||!e.isPrimary)return;const box=schema.getAttribute('viewBox').split(/\s+/).map(Number);if(initialScheme)return;const matrix=schema.getScreenCTM();if(!matrix)return;schemeDrag={id:e.pointerId,x:e.clientX,y:e.clientY,box,inverse:matrix.inverse(),moved:false};});
schema.addEventListener('pointermove',e=>{const d=schemeDrag;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<5)return;if(!d.moved){d.moved=true;schema.setPointerCapture(e.pointerId);schema.classList.add('scheme-dragging');}e.preventDefault();const m=d.inverse;setSchemeBox([d.box[0]-m.a*dx-m.c*dy,d.box[1]-m.b*dx-m.d*dy,d.box[2],d.box[3]]);});
function finishSchemeDrag(e){if(!schemeDrag||e.pointerId!==schemeDrag.id)return;if(schemeDrag.moved)suppressSchemeClickUntil=performance.now()+400;schemeDrag=null;schema.classList.remove('scheme-dragging');if(schema.hasPointerCapture(e.pointerId))schema.releasePointerCapture(e.pointerId);}
schema.addEventListener('pointerup',finishSchemeDrag);schema.addEventListener('pointercancel',finishSchemeDrag);schema.addEventListener('lostpointercapture',()=>{schemeDrag=null;schema.classList.remove('scheme-dragging');});
schema.addEventListener('click',e=>{if(performance.now()<suppressSchemeClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
schema.addEventListener('keydown',e=>{if(e.target!==schema||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;const b=schema.getAttribute('viewBox').split(/\s+/).map(Number);if(initialScheme)return;e.preventDefault();const step=b[2]*.12;if(e.key==='ArrowLeft')b[0]-=step;if(e.key==='ArrowRight')b[0]+=step;if(e.key==='ArrowUp')b[1]-=step;if(e.key==='ArrowDown')b[1]+=step;setSchemeBox(b);});

function zoomMap(delta){
 if(select.value==='google'&&googleMap){
  const point=activeMapLabel&&normalized().find(p=>p.label===activeMapLabel);
  const target=point&&{lat:point.lat,lng:point.lon};
  const keep=delta>0&&target&&googleMap.getBounds()?.contains(target);
  releaseOverview();
  if(keep)googleMap.moveCamera({center:target,zoom:googleMap.getZoom()+delta});
  else googleMap.setZoom(googleMap.getZoom()+delta);
  return;
 }if(select.value==='scheme'){const box=schema.getAttribute('viewBox').split(/\s+/).map(Number);scaleScheme(box,delta>0 ? .75 : 4/3,{x:box[0]+box[2]/2,y:box[1]+box[3]/2});}}
get('map-zoom-in').onclick=()=>zoomMap(1);get('map-zoom-out').onclick=()=>zoomMap(-1);
function resetMap(){
 restoredGooglePoint=null;activeMapId=null;activeMapLabel=null;activeRoutePoint=null;routePicking=null;endMapPick();
 pickedGoogleMarker?.setMap(null);pickedGoogleMarker=null;syncMapDetail(visible());
 get('google-place-panel').hidden=true;++googlePlaceRevision;
 get('map-route').classList.remove('route-suggested');message('');
 document.dispatchEvent(new CustomEvent('yura:preview-close'));
 view=null;setSchemeBox([...schemeBase],true);sync(false);
 fit();
}
document.addEventListener('yura:reset-map',resetMap);get('allMap').onclick=resetMap;
get('resetFilters').addEventListener('click',()=>queueMicrotask(resetMap));
let pendingGoogleFit=null, fittedSize=null, resizeFitFrame=0;
function releaseOverview(){
 fittedSize=null;
 if(resizeFitFrame){cancelAnimationFrame(resizeFitFrame);resizeFitFrame=0}
}
function fitWhenVisible(){
 if(pendingGoogleFit){applyPendingGoogleFit();return}
 if(!fittedSize||!googleMap||select.value!=='google')return;
 const el=get('google-map'),w=el.clientWidth,h=el.clientHeight;
 if(w<100||h<100||(mobileLayout.matches&&document.body.dataset.pane!=='map'))return;
 if(Math.abs(w-fittedSize.width)<20&&Math.abs(h-fittedSize.height)<20)return;
 if(resizeFitFrame)cancelAnimationFrame(resizeFitFrame);
 resizeFitFrame=requestAnimationFrame(()=>{
  resizeFitFrame=0;
  if(fittedSize&&select.value==='google')fit();
 });
}
function applyPendingGoogleFit(){
 if(!pendingGoogleFit||!googleMap||select.value!=='google')return;
 const el=get('google-map'),rect=el.getBoundingClientRect();
 if(el.hidden||rect.width<100||rect.height<100||(matchMedia('(max-width:700px)').matches&&document.body.dataset.pane!=='map'))return;
 const pts=pendingGoogleFit;pendingGoogleFit=null;fittedSize={width:el.clientWidth,height:el.clientHeight};
 google.maps.event.trigger(googleMap,'resize');
 const bounds=new google.maps.LatLngBounds();pts.forEach(p=>bounds.extend({lat:p.lat,lng:p.lon}));
 if(pts.length===1){googleMap.moveCamera({center:{lat:pts[0].lat,lng:pts[0].lon},zoom:13});return;}
 googleMap.fitBounds(bounds,32);
}
const googleCanvas=get('google-map');
new ResizeObserver(fitWhenVisible).observe(googleCanvas);
for(const event of ['wheel','dblclick'])googleCanvas.addEventListener(event,releaseOverview,{passive:true,capture:true});
googleCanvas.addEventListener('touchstart',event=>{if(event.touches.length>1)releaseOverview()},{passive:true,capture:true});
googleCanvas.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','-','='].includes(event.key))releaseOverview()},{capture:true});
function fit(source=visible()){const pts=normalized(source.length?source:all);if(!pts.length)return;if(select.value==='google'){pendingGoogleFit=pts;applyPendingGoogleFit();}else if(select.value==='scheme'){pendingGoogleFit=null;setSchemeBox([...schemeBase],true);originalDraw(visible(),true);}}

function mergeMapCollisions(groups,overlap){
 while(groups.length>1){
  let pair=null,best=Infinity;
  for(let i=0;i<groups.length-1;i++){
   const a=groups[i];
   for(let j=i+1;j<groups.length;j++){
    const b=groups[j],dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
    const dist=dx*dx+dy*dy;
    if(dist<best&&overlap(a,b,dx,dy)){best=dist;pair=[i,j]}
   }
  }
  if(!pair)break;
  const [i,j]=pair,a=groups[i],b=groups[j],mix=b.items.length/(a.items.length+b.items.length);
  a.x+=(b.x-a.x)*mix;a.y+=(b.y-a.y)*mix;a.items.push(...b.items);groups.splice(j,1);
 }
 return groups;
}
function clusterPoints(points,zoom){
 const scale=256*Math.pow(2,zoom??5);
 const groups=points.map(p=>{
  const sin=Math.sin(p.lat*Math.PI/180);
  return {x:(p.lon+180)/360*scale,y:(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*scale,scale,items:[p]};
 });
 return clusterOnScreen(groups,scale);
}
function clusterOnScreen(groups,scale){
 if(regionConfig?.slug)mergeMapCollisions(groups,(a,b,dx,dy)=>{
  const left=a.items.length>1,right=b.items.length>1;
  const radius=t=>t.items[0].radius??(t.items[0].label===activeMapLabel?23:18);
  if(left&&right)return dx<46&&dy<34;
  if(left||right){
   const r=radius(left?b:a);
   return Math.max(0,dx-23)**2+Math.max(0,dy-17)**2<r*r;
  }
  return dx*dx+dy*dy<(radius(a)+radius(b))**2;
 });
 return groups.map(({x,y,items})=>({x,y,scale,points:items}));
}
function groupCenter(group){return {lat:Math.atan(Math.sinh(Math.PI*(1-2*group.y/group.scale)))*180/Math.PI,lng:group.x/group.scale*360-180};}
function clusterTitle(group) {
 const n=group.points.length;
 if(new Set(group.points.map(p=>String(p.id))).size===n)return ht('Места рядом: ','Places nearby: ')+placeCount(n);
 const last=n%10,teens=n%100>=11&&n%100<=14;
 const unit=teens?'точек':last===1?'точка':last>=2&&last<=4?'точки':'точек';
 return ht(n+' '+unit+' рядом',n+' nearby map points');
}
const nearby=get('trip-nearby')||document.createElement('dialog');
 nearby.id='trip-nearby';nearby.setAttribute('aria-labelledby','nearby-heading');
 if(!nearby.isConnected)document.body.append(nearby);
 nearby.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))alignPickingMap()});
 nearby.addEventListener('click',e=>{
  if(e.target!==nearby)return;
  const r=nearby.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)nearby.close();
 });
 function nearbyHeader(title){
 const panel=document.createElement('header'),head=document.createElement('h3'),close=document.createElement('button');
 head.id='nearby-heading';head.textContent=title;
 close.type='button';close.setAttribute('aria-label',ht('Вернуться к карте','Back to map'));close.title=close.getAttribute('aria-label');close.onclick=()=>nearby.close();
 panel.append(head,close);nearby.replaceChildren(panel);
}
function nearbyPhoto(button,original){
 const override=window.YS_CONTENT?.countries?.[regionConfig.slug]?.[original?.id];
 const file=override?.src||original?.photo;
 if(!file&&!original)return;
 const image=document.createElement('img');
 image.src=!file||/pending|placeholder/.test(file)?placeLocator(original):new URL(file.replace(/-(?:960|1600)\.webp$/,'-480.webp'),location.origin+'/').href;
 image.style.objectPosition=(override?.focusX??original?.photoFocusX??50)+'% '+(override?.focusY??original?.photoFocusY??50)+'%';
 image.decoding='async';image.alt='';image.loading='lazy';button.append(image);
}
let nearbyList;
nearby.addEventListener('ys:capture',event=>{event.detail.list=nearbyList;if(nearbyList?.places)event.detail.map=searchMapState()});
nearby.addEventListener('ys:restore',({detail})=>{
 const list=detail.list;
 if(!list)return;
 if(list.stops){
  get('ys-collection')?.dispatchEvent(new CustomEvent('ys:restore-stops',{detail:list.stops}));
 }else if(list.places){
  if(detail.map)restoreSearchMap(detail);
  const points=normalized(all).filter(p=>list.places.includes(p.label));
  if(points.length)nearbyPlaces({points});
 }
});
function nearbyStops(points,select){
 nearbyList={stops:points.map(p=>p.endpoint||String(p.place.id))};
 nearbyHeader(ht('Точки маршрута','Route stops'));
 for(const item of points.slice().sort((a,b)=>a.order-b.order)){
  const box=document.createElement('div'),b=document.createElement('button'),name=document.createElement('span'),meta=document.createElement('small');
  box.className='nearby-entry';b.className='trip-nearby-place';b.type='button';
  if(item.endpoint){
   const badge=document.createElement('strong');badge.className='nearby-endpoint';badge.textContent=item.label;
   b.append(badge);name.textContent=item.name;meta.textContent=item.caption;
  }else{
   nearbyPhoto(b,item.place);
   name.textContent=item.label+' · '+(item.place.shortName||item.name);
   meta.textContent=[item.place.time,item.place.walk].filter(Boolean).join(' · ');
  }
  name.append(meta);b.append(name);box.append(b);nearby.append(box);
  b.onclick=()=>{nearby.close();select(item)};
 }
 nearby.showModal();nearby.scrollTop=0;
}
function nearbyPlaces(group){
 nearbyList={places:group.points.map(p=>p.label)};
 const dlg=nearby;
 nearbyHeader(ht('Выберите место','Choose a place'));
 const byPlace=new Map();
 for(const p of [...group.points].sort((a,b)=>a.id-b.id||a.label.localeCompare(b.label))){
  const key=String(p.id);if(!byPlace.has(key))byPlace.set(key,[]);
  byPlace.get(key).push(p);
 }
 for(const [id,locations] of byPlace){
  const p=locations.find(x=>x.label===id)||locations[0],original=regionConfig.places.find(item=>String(item.id)===id);
  const box=document.createElement('div'),b=document.createElement('button');b.type='button';b.className='trip-nearby-place';box.className='nearby-entry';
  nearbyPhoto(b,original);
  const text=document.createElement('span');
  const num=p.label;
 const highlighted=String(p.priority)==='1',saved=isPicked(id);
 text.textContent=(saved?'✓ ':highlighted?'★ ':'')+num+' · '+(original?.shortName||p.name);
 if(original){
  const meta=document.createElement('small');
  const target=p.label!==id?p.name:original.extra?.length?routeAccess[id]?.option:'';
  meta.textContent=target||[original.time,original.walk].filter(Boolean).join(' · ');
  text.append(meta);
 }
b.append(text);b.onclick=()=>{dlg.close();openPoint(p.id,p.label)};box.append(b);
  for(const other of locations.filter(x=>x.label!==p.label)){
   const a=document.createElement('button');a.type='button';a.className='nearby-option';a.textContent=other.label+' · '+other.name;
   a.onclick=()=>{dlg.close();openPoint(other.id,other.label)};box.append(a);
  }
  dlg.append(box);
 }
 dlg.showModal();dlg.scrollTop=0;
}
function tripMarker(p,picked,many,active){
 if(many){
  const ring=active?'<rect x="1.5" y="1.5" width="43" height="31" rx="8" fill="none" stroke="#173b4c" stroke-dasharray="4.3 3.55" stroke-width="2.6"/>':'';
  return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 34">'+ring+'<rect x="'+(active?4:1)+'" y="4" width="'+(active?38:44)+'" height="26" rx="7" fill="'+(picked?'#126552':'#294b5a')+'" stroke="white" stroke-width="2"/></svg>');
 }
const top=String(p.priority)==='1';return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="'+(active?'-5 -5 50 50':'0 0 40 40')+'">'+(active?'<circle cx="20" cy="20" r="22.5" stroke="white" fill="none" stroke-width="4"/><circle cx="20" cy="20" r="22.5" stroke="#173b4c" stroke-dasharray="4.3 3.55" stroke-width="2.6" fill="none"/>':'')+(picked?'<circle cx="20" cy="20" r="17" fill="#087d66"/>':YuraExperiences.sectors(p,20,20,17))+'<circle cx="20" cy="20" r="17" fill="none" stroke="'+(top?'#ffce32':'#ffffff')+'" stroke-width="'+(top?5:3)+'"/></svg>');}
window.YuraMapPins={cluster:clusterPoints,clusterOnScreen,center:groupCenter,chooseStops:nearbyStops,groupIcon:()=>tripMarker(null,false,true,false)};
let renderedMap='',renderedOn=null;
function drawGoogle(){if(!googleMap)return;const markersToDraw=normalized();const key=googleMap.getZoom()+'|'+activeMapLabel+'|'+markersToDraw.map(p=>p.label+':'+Number(isPicked(p.id))).join(',');if(renderedOn===googleMap&&renderedMap===key&&googleMarkers.length)return;renderedOn=googleMap;renderedMap=key;googleMarkers.forEach(m=>m.setMap(null));googleMarkers=[];for(const group of clusterPoints(markersToDraw,googleMap.getZoom())){const many=group.points.length>1,p=group.points[0],active=group.points.some(q=>q.label===activeMapLabel),picked=group.points.some(p=>isPicked(p.id));const marker=new google.maps.Marker({map:googleMap,position:groupCenter(group),title:many?clusterTitle(group):p.label+' · '+p.name,opacity:Boolean(regionConfig?.slug)?1:activeMapLabel&&!active&&!many ? .65 : 1,zIndex:active?10000:undefined,label:{text:String(many?'×'+group.points.length:(Boolean(regionConfig?.slug)&&picked?'✓':p.label)),color:'#fff',fontSize:many?'14px':'12px',fontWeight:'700'},icon:{url:Boolean(regionConfig?.slug)?tripMarker(p,picked,many,active):YuraExperiences.icon(p,String(p.priority)==='1'?'#d8ad38':'#fff',2,active||picked),scaledSize:many?new google.maps.Size(46,34):active?new google.maps.Size(46,46):new google.maps.Size(36,36),anchor:many?new google.maps.Point(23,17):active?new google.maps.Point(23,23):new google.maps.Point(18,18),labelOrigin:many?new google.maps.Point(23,17):active?new google.maps.Point(23,23):new google.maps.Point(18,18)}});marker.addListener('click',()=>{if(many&&regionConfig?.slug){nearbyPlaces(group);}else if(many){const b=new google.maps.LatLngBounds();group.points.forEach(p=>b.extend({lat:p.lat,lng:p.lon}));googleMap.fitBounds(b,70);}else openPoint(p.id,p.label);});googleMarkers.push(marker);}}
function syncSchemeSelection(){for(const mark of schema.querySelectorAll('.mapmark')){const dot=mark.querySelector('.marker-dot');if(!dot)continue;const id=mark.dataset.map||mark.dataset.id,label=mark.dataset.key||mark.querySelector('text')?.textContent.trim()||String(id),chosen=activeMapLabel===label||isPicked(id);let ring=mark.querySelector('.selection-ring');if(!chosen){ring?.remove();continue;}if(!ring){ring=document.createElementNS('http://www.w3.org/2000/svg','circle');ring.setAttribute('class','selection-ring');ring.setAttribute('fill','none');ring.setAttribute('stroke','#254d45');ring.setAttribute('stroke-width','2');ring.setAttribute('stroke-dasharray','3 2');ring.setAttribute('pointer-events','none');ring.setAttribute('cx',dot.getAttribute('cx'));ring.setAttribute('cy',dot.getAttribute('cy'));ring.setAttribute('r',String(Number(dot.getAttribute('r'))+3));mark.append(ring);}}}
function sync(fitChanged=true){syncSchemeSelection();if(select.value==='scheme')queueScheme();const pts=normalized(),signature=pts.map(p=>p.label).join(',');if(activeMapLabel&&!pts.some(p=>p.label===activeMapLabel)){activeMapLabel=null;activeRoutePoint=null;document.dispatchEvent(new CustomEvent('yura:preview-close'));}
 drawGoogle();
 if(fitChanged&&signature!==lastPoints){
  fit();
 }
 lastPoints=signature;
 if(get('placeDialog').open){const card=get('placeDialogBody').querySelector('.card'),id=card?.dataset.placeId;if(id){document.dispatchEvent(new CustomEvent('yura:selection'));const checkbox=card.querySelector('input[type=checkbox]');if(checkbox)checkbox.checked=isPicked(id);}}
}


frame.insertAdjacentHTML('beforeend',`<dialog id="hotelDialog" aria-labelledby="hotelTitle"><form id="hotelSearch" action="https://www.booking.com/searchresults.html" method="get" target="_blank" rel="noopener"><div class="hotel-head"><h2 id="hotelTitle"></h2><button type="button" class="quiet" id="hotelClose" aria-label="Закрыть поиск отелей">×</button></div><p>Выберите даты поездки и состав гостей.</p><div class="hotel-dates"><div class="hotel-date-field"><span id="hotelStartLabel">Заезд</span><button type="button" id="hotelStartButton" aria-labelledby="hotelStartLabel hotelStartButton" aria-expanded="false" aria-controls="hotelCalendar"></button><input id="hotelCheckin" name="checkin" type="hidden"></div><div class="hotel-date-field"><span id="hotelEndLabel">Выезд</span><button type="button" id="hotelEndButton" aria-labelledby="hotelEndLabel hotelEndButton" aria-expanded="false" aria-controls="hotelCalendar"></button><input id="hotelCheckout" name="checkout" type="hidden"></div></div><section id="hotelCalendar" aria-label="Выбор дат проживания" hidden><div class="hotel-calendar-head"><button type="button" id="hotelPrevMonth" aria-label="Предыдущий месяц">‹</button><strong id="hotelCalendarMonth"></strong><button type="button" id="hotelNextMonth" aria-label="Следующий месяц">›</button></div><p id="hotelCalendarHint" aria-live="polite"></p><div class="hotel-weekdays" aria-hidden="true"><span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span></div><div id="hotelCalendarDays"></div></section><div class="hotel-guests"><label>Взрослые<input name="group_adults" type="number" min="1" max="30" value="2" required></label><label>Дети<select id="hotelChildren" name="group_children">${[0,1,2,3,4].map(n=>`<option>${n}</option>`).join('')}</select></label><label>Номера<input name="no_rooms" type="number" min="1" max="30" value="1" required></label></div><div id="hotelAges" class="hotel-dates"></div><input type="hidden" name="selected_currency" value="USD"><input type="hidden" name="ss" disabled><input type="hidden" name="dest_type" disabled><input type="hidden" name="dest_id" disabled><input type="hidden" name="latitude"><input type="hidden" name="longitude"><input type="hidden" name="map" value="1"><input type="hidden" name="lang" value="ru"><button class="hotel-submit" type="submit"></button><p class="dialog-footnote"></p></form></dialog>`);
const hotelDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hotelZones={'new-zealand':'Pacific/Auckland','costa-rica':'America/Costa_Rica',madeira:'Atlantic/Madeira',iceland:'Atlantic/Reykjavik',namibia:'Africa/Windhoek','south-africa':'Africa/Johannesburg','faroe-islands':'Atlantic/Faroe',lofoten:'Europe/Oslo',patagonia:'America/Argentina/Buenos_Aires','basque-country':'Europe/Madrid'};
function hotelToday(now=new Date()){
 const slug=regionConfig?.slug;
 let timeZone=hotelZones[slug];
 if(slug==='patagonia'){
  const key=hotelContext()?.key||'';
  const point=key.startsWith('point:')?parseInt(key.slice(6),10):0;
  if(point===19||point===20||['town:puerto-montt','town:chaiten','town:futaleufu','region:15146'].includes(key))timeZone='America/Santiago';
  else if(point>=21||['town:puerto-natales','town:punta-arenas','town:puyuhuapi','town:coyhaique','town:puerto-rio-tranquilo','town:cochrane'].includes(key))timeZone='America/Punta_Arenas';
 }
 if(!timeZone)return hotelDay(now);
 try{
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
 }catch{return hotelDay(now)}
}
function syncHotelDates(){const a=get('hotelCheckin'),b=get('hotelCheckout');a.min=hotelToday();const next=new Date((a.value||a.min)+'T12:00:00');next.setDate(next.getDate()+1);b.min=hotelDay(next);if(!b.value||b.value<b.min)b.value=b.min;}
let hotelDatePart='start',hotelCalendarMonth=new Date();
const hotelDateLabel=value=>new Date(value+'T12:00:00').toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'});
function refreshHotelDateFields(){get('hotelStartButton').textContent=hotelDateLabel(get('hotelCheckin').value);get('hotelEndButton').textContent=hotelDateLabel(get('hotelCheckout').value);}
function closeHotelCalendar(){get('hotelCalendar').hidden=true;for(const id of ['hotelStartButton','hotelEndButton'])get(id).setAttribute('aria-expanded','false');}
function renderHotelCalendar(){const month=hotelCalendarMonth,y=month.getFullYear(),m=month.getMonth(),today=hotelToday(),start=get('hotelCheckin').value,end=get('hotelCheckout').value;get('hotelCalendarMonth').textContent=month.toLocaleDateString('ru-RU',{month:'long',year:'numeric'});get('hotelCalendarHint').textContent=hotelDatePart==='start'?'Выберите дату заезда':'Теперь выберите дату выезда';const minimumMonth=(hotelDatePart==='end'?get('hotelCheckout').min:today).slice(0,7);get('hotelPrevMonth').disabled=hotelDay(new Date(y,m,1)).slice(0,7)<=minimumMonth;const offset=(new Date(y,m,1).getDay()+6)%7;let html='<span></span>'.repeat(offset);for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const date=new Date(y,m,d),value=hotelDay(date),disabled=value<today||(hotelDatePart==='end'&&value<=start),selected=value===start||value===end;html+='<button type="button" data-hotel-day="'+value+'" aria-label="'+date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})+'" aria-pressed="'+selected+'" class="'+(selected?'endpoint ':value>start&&value<end?'in-range ':'')+'" '+(disabled?'disabled':'')+'>'+d+'</button>';}get('hotelCalendarDays').innerHTML=html;get('hotelCalendarMonth').setAttribute('aria-live','polite');const days=get('hotelCalendarDays'),tab=days.querySelector('button.endpoint:not(:disabled)')||days.querySelector('button:not(:disabled)');for(const day of days.querySelectorAll('button'))day.tabIndex=day===tab?0:-1;revealDates();for(const [id,part] of [['hotelStartButton','start'],['hotelEndButton','end']])get(id).setAttribute('aria-expanded',String(hotelDatePart===part));changedSheet();}
function revealDates(){
 const calendar=get('hotelCalendar'),dialog=get('hotelDialog');
 if(calendar.hidden||!dialog.open)return;
 const rect=calendar.getBoundingClientRect(),box=dialog.getBoundingClientRect();
 const full=rect.bottom-box.bottom+dialog.scrollTop+14;
 const top=rect.top-box.top+dialog.scrollTop-10;
 dialog.scrollTop=Math.max(0,Math.min(full,top));
}
function focusHotelDay(value){
 const days=get('hotelCalendarDays');
 const target=days.querySelector('[data-hotel-day="'+value+'"]:not(:disabled)')||days.querySelector('button:not(:disabled)');
 if(!target)return;
 for(const d of days.querySelectorAll('button'))d.tabIndex=d===target?0:-1;
 target.focus({preventScroll:true});revealDates();
}
function openHotelCalendar(part){if(!get('hotelCalendar').hidden&&hotelDatePart===part){closeHotelCalendar();return}hotelDatePart=part;hotelCalendarMonth=new Date(get(part==='start'?'hotelCheckin':'hotelCheckout').value+'T12:00:00');hotelCalendarMonth.setDate(1);get('hotelCalendar').hidden=false;renderHotelCalendar();focusHotelDay(get(part==='start'?'hotelCheckin':'hotelCheckout').value);}
get('hotelStartButton').onclick=()=>openHotelCalendar('start');get('hotelEndButton').onclick=()=>openHotelCalendar('end');
get('hotelPrevMonth').onclick=()=>{hotelCalendarMonth.setMonth(hotelCalendarMonth.getMonth()-1);renderHotelCalendar();};get('hotelNextMonth').onclick=()=>{hotelCalendarMonth.setMonth(hotelCalendarMonth.getMonth()+1);renderHotelCalendar();};
get('hotelCalendarDays').onclick=e=>{const button=e.target.closest('[data-hotel-day]');if(!button||button.disabled)return;const value=button.dataset.hotelDay;if(hotelDatePart==='start'){get('hotelCheckin').value=value;syncHotelDates();hotelDatePart='end';refreshHotelDateFields();
 const firstDeparture=get('hotelCheckout').min;
 hotelCalendarMonth=new Date(firstDeparture.slice(0,7)+'-01T12:00:00');renderHotelCalendar();focusHotelDay(firstDeparture);
 }else{get('hotelCheckout').value=value;refreshHotelDateFields();closeHotelCalendar();get('hotelEndButton').focus({preventScroll:true});get('hotelDialog').scrollTop=0;}};
get('hotelCalendarDays').addEventListener('keydown',e=>{
 const item=e.target.closest('[data-hotel-day]');if(!item)return;
 const date=new Date(item.dataset.hotelDay+'T12:00:00'),week=(date.getDay()+6)%7;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-week,End:6-week}[e.key];
 if(step===undefined&&!['PageUp','PageDown'].includes(e.key))return;
 e.preventDefault();
 if(step!==undefined)date.setDate(date.getDate()+step);
 else{const current=date.getDate();date.setDate(1);date.setMonth(date.getMonth()+(e.key==='PageUp'?-1:1));date.setDate(Math.min(current,new Date(date.getFullYear(),date.getMonth()+1,0).getDate()))}
 const min=get(hotelDatePart==='start'?'hotelCheckin':'hotelCheckout').min;
 const next=hotelDay(date)<min?min:hotelDay(date);
 if(next.slice(0,7)!==item.dataset.hotelDay.slice(0,7)){hotelCalendarMonth=new Date(next.slice(0,7)+'-01T12:00:00');renderHotelCalendar()}
 focusHotelDay(next);
 get('hotelCalendarDays').querySelector(':focus')?.scrollIntoView?.({block:'nearest'});
});
const dismissHotelCalendar=()=>{
 closeHotelCalendar();
 if(get('hotelDialog').open)get(hotelDatePart==='start'?'hotelStartButton':'hotelEndButton').focus({preventScroll:true});
};
get('hotelDialog').addEventListener('keydown',e=>{if(e.key==='Escape'&&!get('hotelCalendar').hidden){e.preventDefault();e.stopPropagation();dismissHotelCalendar();}});
get('hotelDialog').addEventListener('cancel',e=>{if(!get('hotelCalendar').hidden){e.preventDefault();dismissHotelCalendar();}});
get('hotelCalendar').addEventListener('ys:dismiss',dismissHotelCalendar);
get('hotelDialog').addEventListener('close',()=>{if(!get('hotelDialog').open)closeHotelCalendar()});
get('hotelDialog').addEventListener('ys:capture',({detail})=>{
 const area=hotelContext();if(!area)return;
 detail.key=area.key;detail.map=searchMapState();
 if(['area','google'].includes(area.key))detail.center={lat:area.center.lat,lng:area.center.lng};
 for(const k of ['checkin','checkout','group_adults','no_rooms'])detail[k]=hotelFields[k].value;
 detail.ages=hotelAges();
});
get('hotelDialog').addEventListener('ys:restore',({detail})=>openHotelSearch(detail));
get('hotelCalendar').addEventListener('ys:capture',({detail})=>{
 detail.part=hotelDatePart;detail.month=hotelDay(hotelCalendarMonth);
});
get('hotelCalendar').addEventListener('ys:restore',({detail})=>{
 if(!get('hotelDialog').open)return;
 openHotelCalendar(detail.part==='end'?'end':'start');
 const minimum=hotelDatePart==='end'?get('hotelCheckout').min:hotelToday();
 if(/^\d{4}-\d{2}-01$/.test(detail.month)&&detail.month.slice(0,7)>=minimum.slice(0,7)&&detail.month!==hotelDay(hotelCalendarMonth)){
  hotelCalendarMonth=new Date(detail.month+'T12:00:00');
  renderHotelCalendar();focusHotelDay(detail.month);
 }
});
get('hotelDialog').addEventListener('click',e=>{if(!e.target.closest('#hotelCalendar,.hotel-dates')&&!e.target.matches('[data-hotel-day]'))closeHotelCalendar()});
const hotelEn=document.documentElement.lang==='en',ht=(ru,en)=>hotelEn?en:ru;
const hotelForm=get('hotelSearch'),hotelFields=hotelForm.elements;
function changedSheet(){document.dispatchEvent(new Event('ys:sheet-change'))}
hotelForm.addEventListener('input',changedSheet);
hotelForm.addEventListener('change',changedSheet);
const hotelArea=document.createElement('select'),areaLabel=document.createElement('label');
hotelArea.id='hotelArea';areaLabel.className='hotel-area';areaLabel.append(ht('Где искать','Where to stay'),hotelArea);
hotelForm.querySelector('.hotel-head + p').replaceWith(areaLabel);
for(const key of ['group_adults','no_rooms'])hotelFields[key].inputMode='numeric';
const hotelNote=hotelForm.querySelector('.dialog-footnote'),hotelSubmit=hotelForm.querySelector('.hotel-submit');
hotelSubmit.textContent=ht('Открыть карту Booking.com ↗','Open map on Booking.com ↗');
hotelFields.lang.value=ht('ru','en-gb');
get('hotelTitle').textContent=ht('Поиск жилья','Find a stay');
let hotelPlaces=[],restoredGooglePoint=null;
function availableHotelAreas(){
 const areas=[],points=normalized();
 const point=points.find(p=>p.label===activeMapLabel)||(!activeMapLabel&&points.length===1?points[0]:null);
 const mapCenter=select.dataset.active==='google'&&googleMap?.getCenter();
 const scheme=schemeSearch(),focus=scheme?.center||(mapCenter?{lat:mapCenter.lat(),lng:mapCenter.lng(),zoom:googleMap.getZoom()}:select.value==='google'?view:null);
 const towns=window.YuraHotelTowns||[];
 let base=null;
 const googlePick=(!get('google-place-panel').hidden||activeRoutePoint===restoredGooglePoint)&&routePoints.find(p=>p.key===activeRoutePoint&&p.key.startsWith('google:'));
 const coords=googlePick?.query?.split(',').map(Number);
 if(coords?.length===2&&coords.every(Number.isFinite)){
  areas.push({key:'google',title:ht('Точка на Google Картах','Selected Google Maps location'),center:{lat:coords[0],lng:coords[1]}});
 }else if(point){
  const item=regionConfig?.places?.find(p=>String(p.id)===point.label);
  const title=item?.shortName||point.name;
  areas.push({key:'point:'+point.label,title,center:{lat:point.lat,lng:point.lon}});
  base=towns.find(t=>t.id===window.YuraHotelStarts?.[point.id]&&t.name!==title);
 }
 const first=areas[0]?.center;
 if(focus&&(scheme||(!pendingGoogleFit&&focus.zoom>=7&&(!fittedSize||(points.length>0&&points.length<all.length))))&&(!first||Math.abs(first.lat-focus.lat)+Math.abs(first.lng-focus.lng)>.01)){
  const area={key:'area',title:ht('Центр выбранной области','Map centre'),center:focus};
  if(first&&(scheme?!scheme.contains(first):!fittedSize&&googleMap?.getBounds()?.contains({lat:first.lat,lng:first.lng})===false))areas.unshift(area);else areas.push(area);
 }
 function addTown(town,suggested=false){
  const name=town.group?town.name+', '+town.group:town.name;
  const title=areas.some(a=>a.title===name)?name+ht(' · центр',' · town centre'):name;
  areas.push({key:'town:'+town.id,title,suggested,center:{lat:town.lat,lng:town.lon}});
 }
 if(base)addTown(base,true);
 const title=regionConfig?.title||document.title;
 const destinations=window.YuraHotelRegions?.length?window.YuraHotelRegions:[{search:title}];
 destinations.forEach((dest,i)=>{
  const name=dest[hotelEn?'en':'ru']||(mobileLayout.matches?title:ht('Весь регион — ','Entire region — ')+title);
  areas.push({key:i?'region:'+dest.id:'region',title:name,search:dest.search,regionId:dest.id,regionType:dest.type});
 });
 for(const town of towns)if(town.id!==base?.id)addTown(town);
 return areas;
}
function hotelContext(){return hotelPlaces.find(p=>p.key===hotelArea.value)||hotelPlaces[0];}
function prepareHotelSearch(){
 const context=hotelContext();if(!context)return false;
 const broad=!context.center;
 for(const field of ['latitude','longitude'])hotelFields[field].disabled=broad;
 const destination=hotelFields.ss;
 destination.disabled=!broad;destination.value=context.search||'';
 for(const [key,value] of [['dest_type',context.regionType],['dest_id',context.regionId]]){
  const field=hotelFields[key];field.value=value||'';field.disabled=!broad||!value;
 }
 if(!broad){hotelFields.latitude.value=context.center.lat.toFixed(6);hotelFields.longitude.value=context.center.lng.toFixed(6);}
 hotelNote.textContent=ht('Карта с ценами в долларах США откроется в новой вкладке.','The map will open in a new tab with prices in USD.');
 hotelFields.no_rooms.setCustomValidity(Number(hotelFields.no_rooms.value)>Number(hotelFields.group_adults.value)?ht('В каждом номере должен быть хотя бы один взрослый.','Select at least one adult per room.'):'');
 return true;
}
function ensureHotelRange(){
 const checkin=hotelFields.checkin,today=hotelToday();
 if(!checkin.value||checkin.value<today)checkin.value=today;
 syncHotelDates();refreshHotelDateFields();
}
hotelArea.onchange=()=>{closeHotelCalendar();ensureHotelRange();prepareHotelSearch()};
for(const el of [hotelFields.no_rooms,hotelFields.group_adults])el.addEventListener('input',prepareHotelSearch);
function hotelEvent(event){document.dispatchEvent(new CustomEvent('ys:analytics',{detail:{event}}));}
const hotelDatesKey='ys-stay-dates:'+regionConfig?.slug;
function loadHotelDates(){
 try{
  const stay=JSON.parse(sessionStorage.getItem(hotelDatesKey));
  if(!stay||stay.checkin<hotelToday()||stay.checkout<=stay.checkin)return;
  for(const key of ['checkin','checkout'])if(!/^\d{4}-\d{2}-\d{2}$/.test(stay[key])||hotelDay(new Date(stay[key]+'T12:00:00'))!==stay[key])return;
  for(const key of ['group_adults','no_rooms'])if(!Number.isInteger(+stay[key])||+stay[key]<1||+stay[key]>30)return;
  if(+stay.no_rooms>+stay.group_adults)return;
  for(const key of ['checkin','checkout','group_adults','no_rooms'])hotelFields[key].value=stay[key];
  if(Array.isArray(stay.ages)&&stay.ages.length<=4&&stay.ages.every(age=>/^(?:[0-9]|1[0-7])$/.test(age))){
   hotelFields.group_children.value=String(stay.ages.length);renderChildAges(stay.ages);
  }
  if(stay.origin===hotelPlaces[0].key&&hotelPlaces.some(x=>x.key===stay.destination&&x.key!=='area'&&x.key!=='google'))hotelArea.value=stay.destination;
 }catch{}
}
let hotelOrigin='';
function refreshHotelAreas(){
 setViewFromActive();
 const previous=hotelArea.value,priorOrigin=hotelOrigin;
 hotelPlaces=availableHotelAreas();
 const first=hotelPlaces[0];
 hotelOrigin=first.center?first.key+'@'+first.center.lat.toFixed(5)+','+first.center.lng.toFixed(5):first.key;
 hotelArea.replaceChildren(...hotelPlaces.map(p=>{
  const option=new Option(p.title,p.key);
  if(!p.suggested)return option;
  const group=document.createElement('optgroup');group.label=ht('Удобная отправная точка','Suggested starting point');group.append(option);return group;
 }));
 if(priorOrigin===hotelOrigin&&hotelPlaces.some(x=>x.key===previous))hotelArea.value=previous;
 prepareHotelSearch();
}
document.addEventListener('ys:hotel-areas',()=>{if(get('hotelDialog').open)refreshHotelAreas()});
function searchMapState(){
 if(document.body.dataset.pane!=='map')return;
 const state={layer:select.value,label:activeMapLabel,preview:get('map-preview')?.hidden===false};
 if(select.value==='scheme'){
  if(!initialScheme)state.box=schema.getAttribute('viewBox').split(/\s+/).map(Number);
 }else if(!pendingGoogleFit&&!fittedSize){
  const center=googleMap?.getCenter();
  if(center)state.camera={lat:center.lat(),lng:center.lng(),zoom:googleMap.getZoom()};
  else if(view)state.camera={lat:view.lat,lng:view.lng,zoom:view.zoom};
 }
 return state;
}
const validMapCentre=p=>Number.isFinite(p?.lat)&&Math.abs(p.lat)<=90&&Number.isFinite(p?.lng)&&Math.abs(p.lng)<=180;
function restoreSearchMap(stay){
 if(document.body.dataset.pane!=='map')return;
 const state=stay.map||{};
 const label=state.label||(stay.key?.startsWith('point:')&&stay.key.slice(6));
 const point=routePoints.find(p=>p.id!=null&&p.key===label);
 if(point){
  activeMapLabel=activeRoutePoint=point.key;
  setRouteEndpoint('destination',point.key);
  get('map-route').classList.add('route-suggested');
  sync(false);
  if(mobileLayout.matches&&state.preview)document.dispatchEvent(new CustomEvent('yura:map-point',{detail:{id:point.id,key:point.key,directions:directionsURL(null,point,'driving')}}));
 }
 const camera=state.camera||stay.center||(point&&{lat:point.lat,lng:point.lon});
 if(stay.key==='google'&&validMapCentre(stay.center)&&get('google-place-panel').hidden){
  activeRoutePoint=restoredGooglePoint=registerMapPoint(stay.center.lat,stay.center.lng);
  setRouteEndpoint('destination',activeRoutePoint);
  get('map-route').classList.add('route-suggested');
  if(googleMap)showMapPoint(restoredGooglePoint);
 }
 if(state.layer==='scheme'&&select.value!=='scheme'){
  select.value='scheme';switchLayer();
 }
 if(select.value==='scheme'&&Array.isArray(state.box)&&state.box.length===4&&state.box.every(Number.isFinite)&&state.box[2]>0&&state.box[3]>0){
  setSchemeBox(state.box.slice());return;
 }
 if(!validMapCentre(camera))return;
 const {lat,lng}=camera,zoom=Number.isFinite(camera.zoom)?Math.max(1,Math.min(22,camera.zoom)):11;
 pendingGoogleFit=null;releaseOverview();
 view={lat,lng,zoom};
 if(select.value==='scheme'){if(point)focusSchemePlace(point);else focusScheme(lat,lng);}
 else if(googleMap)googleMap.moveCamera({center:{lat,lng},zoom});
}
function restoreHotelArea(stay){
 if(!stay.key)return;
 let choice=hotelPlaces.find(a=>a.key===stay.key);
 const point=normalized(all).find(p=>stay.key==='point:'+p.label);
 if(!choice&&point){
  const original=all.find(p=>String(p.id)===String(point.id));
  choice={key:stay.key,title:original?.shortName||point.name,center:{lat:point.lat,lng:point.lon}};
 }
 const p=stay.center;
 if(['area','google'].includes(stay.key)&&validMapCentre(p)){
  if(choice)choice.center=p;
  else choice={key:stay.key,title:stay.key==='area'?ht('Центр выбранной области','Map centre'):ht('Точка на Google Картах','Selected Google Maps location'),center:p};
 }
 if(choice){
  if(!hotelPlaces.includes(choice)){
   hotelPlaces.unshift(choice);
   hotelArea.prepend(new Option(choice.title,choice.key));
  }
  hotelArea.value=choice.key;
 }
 if(stay.checkin>=hotelToday()&&stay.checkout>stay.checkin){
  for(const k of ['checkin','checkout'])hotelFields[k].value=stay[k];
 }
 for(const k of ['group_adults','no_rooms'])if(stay[k]!=null)hotelFields[k].value=stay[k];
 if(Array.isArray(stay.ages)&&stay.ages.length<=4){
  hotelFields.group_children.value=String(stay.ages.length);renderChildAges(stay.ages);
 }
}
function openHotelSearch(restoring=null){
 if(restoring)restoreSearchMap(restoring);
 refreshHotelAreas();
 if(restoring?.key)restoreHotelArea(restoring);
 else if(!hotelFields.checkin.value)loadHotelDates();
 ensureHotelRange();closeHotelCalendar();prepareHotelSearch();
 get('hotelDialog').showModal();get('hotelDialog').scrollTop=0;
 if(!restoring)hotelEvent('hotel_search');
}
function hotelButton(){
 const button=get('map-hotels');
 const caption=ht('Отели здесь','Hotels here');
 button.textContent=mobileLayout.matches?ht('Отели','Hotels'):caption;
 button.title=ht('Найти жильё на карте','Find accommodation on the map');
 button.setAttribute('aria-label',caption);
 button.setAttribute('aria-haspopup','dialog');
}
get('map-hotels').onclick=()=>{
 if(routePicking){routePicking=null;endMapPick()}
 openHotelSearch();
};
get('hotelClose').onclick=()=>get('hotelDialog').close();
get('hotelCheckin').onchange=syncHotelDates;
function renderChildAges(ages){
 const count=Number(hotelFields.group_children.value),holder=get('hotelAges');
 holder.replaceChildren();
 for(let i=0;i<count;i++){
  const label=document.createElement('label'),child=document.createElement('select');
  label.textContent=count===1?ht('Возраст ребёнка','Child’s age'):ht('Возраст ребёнка № '+(i+1),'Age of child '+(i+1));
  child.name='age';child.required=true;child.add(new Option(ht('Выберите','Choose'),''));
  for(let n=0;n<18;n++)child.add(new Option(String(n),String(n)));
  child.value=ages[i]??'';label.append(child);holder.append(label);
 }
}
const hotelAges=()=>Array.from(get('hotelAges').querySelectorAll('select'),el=>el.value);
get('hotelChildren').onchange=()=>{renderChildAges(hotelAges());prepareHotelSearch();};
hotelForm.onsubmit=e=>{
 const today=hotelToday();
 if(!hotelFields.checkin.value||hotelFields.checkin.value<today){
  e.preventDefault();closeHotelCalendar();ensureHotelRange();openHotelCalendar('start');return;
 }
 syncHotelDates();
 if(!prepareHotelSearch()||!hotelForm.reportValidity()){e.preventDefault();return;}
 const stay=Object.fromEntries(['checkin','checkout','group_adults','no_rooms'].map(k=>[k,hotelFields[k].value]));
 try{sessionStorage.setItem(hotelDatesKey,JSON.stringify({...stay,ages:hotelAges(),origin:hotelOrigin.startsWith('point:')||hotelOrigin==='region'?hotelPlaces[0].key:'',destination:hotelArea.value}))}catch{}
 hotelEvent('open_hotel_provider');
};
const originalDraw=drawMap;drawMap=function(...args){originalDraw(...args);sync();};
function googleFallback(){
 window.YuraMapUnavailable=true;document.dispatchEvent(new CustomEvent('ys:map-unavailable'));
 if(select.value!=='google')return;
 select.value='scheme';switchLayer(true);
 if(view&&!fittedSize&&initialScheme){
  const point=activeMapLabel&&routePoints.find(p=>p.key===activeMapLabel);
  if(point)focusSchemePlace(point);else focusScheme(view.lat,view.lng);
 }
 message(ht('Google Карты недоступны. Открыта схема региона.','Google Maps is unavailable. Showing the regional overview.'));
}
async function initGoogle(){if(googleMap)return;if(window.YuraAuthFailed)throw Error('auth');const cfg={"enabled": true, "apiKey": "AIzaSyAG5KwxKLbS-38EQCg11jM-vSl8PVGfqtc", "quotaVerified": false, "trialApproved": true, "trialExpiresAt": "2027-01-20T00:00:00Z"};if(!cfg.enabled||Date.now()>=Date.parse(cfg.trialExpiresAt))throw Error('expired');window.gm_authFailure=()=>{window.YuraAuthFailed=true;googleMap=null;googleFallback();};if(!sdk){sdk=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('timeout')),9000);window.yuraGoogleReady=()=>{clearTimeout(timer);resolve()};const params=new URLSearchParams({key:cfg.apiKey,callback:'yuraGoogleReady',loading:'async',v:'weekly',language:'ru'});load('https://maps.googleapis.com/maps/api/js?'+params).catch(error=>{clearTimeout(timer);reject(error)});});}try{await sdk;}catch(error){sdk=null;throw error;}if(googleMap)return;
 if(window.YuraAuthFailed)throw Error('auth');window.YuraMapUnavailable=false;
 let renderingType=google.maps.RenderingType.RASTER;
 if(typeof WebGL2RenderingContext!=='undefined'){
  try{
   const probe=document.createElement('canvas');
   probe.width=probe.height=1;
   const gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true});
   if(gl){renderingType=google.maps.RenderingType.VECTOR;gl.getExtension('WEBGL_lose_context')?.loseContext();}
  }catch{}
 }
 mapWait(false);
 googleMap=new google.maps.Map(get('google-map'),{center:regionConfig?.center||(nz?{lat:-41,lng:173}:{lat:9.7,lng:-84}),zoom:regionConfig?.zoom||(nz?5:7),mapTypeId:'roadmap',renderingType,isFractionalZoomEnabled:false,tilt:0,heading:0,tiltInteractionEnabled:false,headingInteractionEnabled:false,mapTypeControl:!regionConfig?.slug,streetViewControl:true,fullscreenControl:false,gestureHandling:'greedy',clickableIcons:true});if(Boolean(regionConfig?.slug)){const switcher=document.createElement('div');switcher.className='ys-map-style';switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Вид карты');const labels=['Карта','Спутник'];['roadmap','hybrid'].forEach((type,i)=>{const button=document.createElement('button');button.type='button';button.textContent=labels[i];button.setAttribute('aria-pressed',String(i===0));button.onclick=()=>googleMap.setMapTypeId(type);switcher.append(button);});googleMap.controls[google.maps.ControlPosition.TOP_LEFT].push(switcher);googleMap.addListener('maptypeid_changed',()=>{[...switcher.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(googleMap.getMapTypeId()===(i?'hybrid':'roadmap'))));});} googleMap.addListener('zoom_changed',drawGoogle);googleMap.addListener('dragstart',releaseOverview);googleMap.addListener('click',async e=>{const ticket=++googlePlaceRevision;get('google-place-panel').hidden=true;if(routePicking&&e.latLng){e.stop?.();const key=addGoogleRoutePoint(e);finishRoutePick(key);return;}if(!e.placeId)return;e.stop();const key='google:'+e.placeId;if(!routePoints.some(p=>p.key===key)){routePoints.push({key,name:'Место на Google-карте',query:e.latLng?e.latLng.lat()+','+e.latLng.lng():'place',placeId:e.placeId});document.querySelectorAll('#routeDialog .route-field select').forEach(el=>el.add(new Option('Место на Google-карте',key)));}if(routePicking){finishRoutePick(key);return;}activeRoutePoint=key;setRouteEndpoint('destination',key);get('map-route').classList.add('route-suggested');const body=get('google-place-body');get('google-place-panel').hidden=false;activeMapLabel=null;document.dispatchEvent(new CustomEvent('yura:preview-close'));body.textContent='Загружаем информацию о месте…';try{await google.maps.importLibrary('places');if(ticket!==googlePlaceRevision||select.value!=='google')return;const details=document.createElement('gmp-place-details'),request=document.createElement('gmp-place-details-place-request');request.place=e.placeId;details.append(request,document.createElement('gmp-place-all-content'));const fallback=()=>{body.textContent='Не удалось загрузить сведения. ';const a=document.createElement('a');a.textContent='Открыть в Google Maps ↗';a.href='https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:'place',query_place_id:e.placeId});a.target='_blank';a.rel='noopener';body.append(a);};details.addEventListener('gmp-error',fallback);const routeLink=document.createElement('a');routeLink.className='route-link';routeLink.textContent='Маршрут сюда ↗';routeLink.href=directionsURL(null,{query:e.latLng?e.latLng.lat()+','+e.latLng.lng():'place',placeId:e.placeId},'driving');routeLink.target='_blank';routeLink.rel='noopener';body.replaceChildren(routeLink,details);}catch{body.textContent='Сведения временно недоступны.'}});
}

function mapWait(active){
 const box=googleCanvas.querySelector('.ys-map-wait');
 if(!active){box?.remove();googleCanvas.removeAttribute('aria-busy');return;}
 if(box||googleMap)return;
 const p=document.createElement('div'),b=document.createElement('button'),label=document.createElement('span');
 p.className='ys-map-wait';label.setAttribute('role','status');
 label.textContent=ht('Загружаем карту…','Loading map…');
 b.type='button';b.className='quiet';b.textContent=ht('Открыть схему','Use overview');
 b.onclick=()=>{select.value='scheme';switchLayer();select.focus({preventScroll:true})};
 googleCanvas.setAttribute('aria-busy','true');p.append(label,b);googleCanvas.append(p);
}
let languageSatellite=false;
async function switchLayer(keepMessage=false){
 setViewFromActive();
 const ticket=++revision,mode=select.value;
 if(!keepMessage)message('');
 get('google-place-panel').hidden=true;++googlePlaceRevision;
 schema.toggleAttribute('hidden',mode!=='scheme');get('google-map').hidden=mode!=='google';
 frame.dataset.layer=select.dataset.active=mode;hotelButton();mapWait(mode==='google');
 if(mode==='scheme'){originalDraw(visible(),true);syncSchemeSelection();sizeSchemeMarkers();return;}get('map-zoom-out').disabled=false;get('map-zoom-in').disabled=false;
 try{
  await initGoogle();if(ticket!==revision)return;
  if(languageSatellite){googleMap.setMapTypeId('hybrid');languageSatellite=false}
  sync(false);drawLocation();
  if(restoredGooglePoint&&activeRoutePoint===restoredGooglePoint)showMapPoint(restoredGooglePoint);
  if(pendingGoogleFit)applyPendingGoogleFit();
  else if(view&&!fittedSize)googleMap.moveCamera({center:{lat:view.lat,lng:view.lng},zoom:view.zoom});
  else fit();
 }catch{if(ticket===revision)googleFallback();}
}
select.onchange=()=>switchLayer();
if(get('map-fit'))get('map-fit').onclick=()=>{view=null;fit();};get('close-google-place').onclick=()=>{++googlePlaceRevision;get('google-place-panel').hidden=true;};const syncFullscreen=()=>{const b=get('map-fullscreen'),expanded=!!document.fullscreenElement||frame.classList.contains('map-expanded');b.setAttribute('aria-label',expanded?'Выйти из полноэкранного режима':'На весь экран');b.title=b.getAttribute('aria-label');b.querySelector('path').setAttribute('d',expanded?'M3 8h5V3m8 0v5h5M8 21v-5H3m13 5v-5h5':'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5');setTimeout(()=>{if(googleMap)google.maps.event.trigger(googleMap,'resize');applyPendingGoogleFit();},100);};get('map-fullscreen').onclick=async()=>{if(frame.classList.contains('map-expanded')){frame.classList.remove('map-expanded');}else if(document.fullscreenElement){await document.exitFullscreen();}else if(frame.requestFullscreen){try{await frame.requestFullscreen();}catch{frame.classList.add('map-expanded');}}else{frame.classList.add('map-expanded');}syncFullscreen();};document.addEventListener('fullscreenchange',syncFullscreen);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('map-expanded')&&!document.querySelector('dialog[open]')){frame.classList.remove('map-expanded');syncFullscreen();}});
document.body.insertAdjacentHTML('beforeend','<dialog id="placeDialog" aria-label="Подробная карточка места"><div class="dialog-bar"><span>МЕСТО ДЛЯ ПУТЕШЕСТВИЯ</span><button id="closePlaceDialog" type="button" class="quiet">Закрыть ×</button></div><div id="placeDialogBody"></div></dialog>');
document.body.insertAdjacentHTML('beforeend','<dialog id="ys-photo-viewer" aria-labelledby="ys-photo-title"><div class="ys-photo-bar"><span id="ys-photo-title"></span><button type="button" aria-label="'+ht('Закрыть фото','Close photo')+'" autofocus></button></div><div class="ys-photo-stage"></div><div class="ys-photo-credit"></div></dialog>');
const photoViewer=get('ys-photo-viewer');
const photoStage=photoViewer.querySelector('.ys-photo-stage');
const photoCredit=photoViewer.querySelector('.ys-photo-credit');
let lastPhotoButton;
get('placeDialog').addEventListener('ys:capture',event=>{
 const card=get('placeDialogBody').querySelector('.card');
 if(!card)return;
 event.detail.id=card.dataset.placeId;
 event.detail.key=card.dataset.pointKey;
 event.detail.onMap=activeMapLabel===event.detail.key;
 if(event.detail.onMap)event.detail.map=searchMapState();
});
get('placeDialog').addEventListener('ys:restore',({detail})=>{
 const point=routePoints.find(p=>String(p.id)===detail.id&&p.key===detail.key)||homePoint(detail.id);
 if(!point)return;
 if(detail.onMap)restoreSearchMap({key:'point:'+point.key,map:detail.map});
 openPhoto(point.id,point.key);
});
photoViewer.addEventListener('ys:capture',event=>{event.detail.id=lastPhotoButton?.dataset.openPlace});
photoViewer.addEventListener('ys:restore',({detail})=>{
 const button=get('placeDialog').open?get('placeDialogBody').querySelector('.ys-photo-view'):lastPhotoButton;
 if(button?.isConnected&&button.dataset.openPlace===detail.id)viewFullPhoto(button);
});
function viewFullPhoto(button){
 const card=button.closest('.card'), source=card.querySelector('.photo img');
 if(!source || photoViewer.open)return;
 lastPhotoButton=button;
 const item=all.find(p=>String(p.id)===button.dataset.openPlace);
 get('ys-photo-title').textContent=item?.shortName||card.querySelector('h3')?.textContent||source.alt;
 const image=new Image();
 image.alt=source.alt;
 image.onerror=()=>{if(image.parentNode===photoStage)photoStage.textContent=ht('Не удалось загрузить фото. Закройте окно и попробуйте ещё раз.','The photo could not be loaded. Close the viewer and try again.')};
 photoStage.replaceChildren(image);
 image.src=source.src;
 const credit=card.querySelector('.credit');
 photoCredit.replaceChildren(...Array.from(credit?.childNodes||[],n=>n.cloneNode(true)));
 const suffix=photoCredit.lastChild;
 if(suffix?.nodeType===Node.TEXT_NODE)suffix.textContent=suffix.textContent.replace(/\s*·\s*(?:кадрирование|cropped)\s*$/i,'');
 photoViewer.showModal();
}
photoViewer.addEventListener('click',e=>{if(e.target.closest('button,.ys-photo-stage')||e.target===photoViewer)photoViewer.close()});
photoViewer.addEventListener('close',()=>{if(!photoViewer.open){photoStage.replaceChildren();photoCredit.replaceChildren()}});
function openPhoto(id,key){activeRoutePoint=key||savedPoint(id);const p=all.find(p=>String(p.id)===String(id));if(!p)return;const body=get('placeDialogBody');body.innerHTML=(nz?card(p):cardHTML(p)).replace(`id="place-${p.id}"`,`id="dialog-place-${p.id}"`);body.querySelector('.card').dataset.placeId=String(id);body.querySelector('.card').dataset.pointKey=activeRoutePoint;body.querySelectorAll('details').forEach(d=>d.open=false);body.scrollTop=0;const image=body.querySelector('img');if(image)image.loading='eager';get('placeDialog').showModal();get('placeDialog').scrollTop=0;body.scrollTop=0;}
document.addEventListener('click',e=>{const b=e.target.closest('.photo-open');if(b){e.preventDefault();if(b.classList.contains('ys-photo-view'))viewFullPhoto(b);else openPhoto(b.dataset.openPlace,b.closest('.card')?.dataset.pointKey);}});get('closeMapDetail').addEventListener('click',()=>{activeMapLabel=null;sync(false);});get('closePlaceDialog').setAttribute('aria-label',ht('Закрыть карточку','Close place details'));
get('closePlaceDialog').onclick=()=>get('placeDialog').close();get('placeDialog').addEventListener('click',e=>{if(e.target===get('placeDialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});get('placeDialogBody').addEventListener('change',e=>{if(!e.target.matches('input[type=checkbox]'))return;const raw=e.target.dataset.pick||e.target.dataset.id,id=nz?String(raw):Number(raw);e.target.checked?selected.add(id):selected.delete(id);save();nz?render():apply();});
const intro=get('mapIntro');const paras=intro.querySelectorAll(':scope>p');if(paras[0])paras[0].textContent='Нажмите метку, чтобы открыть карточку места рядом с картой. Переключайте слои: схема, Google Maps с объектами и их описаниями. Все слои учитывают фильтры каталога.';if(paras[1])paras[1].textContent='Приближайте карту кнопками + / −, колёсиком или жестом двумя пальцами. Метки каталога — обзорные ориентиры мест и районов; они не всегда совпадают с точкой входа или началом тропы.';if(paras[2])paras[2].textContent='Схема и каталог доступны без интернета. Подробные карты и фотографии требуют подключения.';

// Location is requested only by a deliberate button click; never stored.
let devicePosition=null,googleLocationDot,googleLocationCircle;
function drawLocation(){if(!devicePosition)return;const {lat,lng,accuracy}=devicePosition;
 if(googleMap){googleLocationDot?.setMap(null);googleLocationCircle?.setMap(null);googleLocationCircle=new google.maps.Circle({map:googleMap,center:{lat,lng},radius:accuracy,strokeColor:'#1676df',strokeWeight:1,fillColor:'#1676df',fillOpacity:.12,clickable:false});googleLocationDot=new google.maps.Marker({map:googleMap,position:{lat,lng},title:'Вы здесь · точность около '+Math.round(accuracy)+' м',zIndex:99999,icon:{path:google.maps.SymbolPath.CIRCLE,scale:8,fillColor:'#1676df',fillOpacity:1,strokeColor:'#fff',strokeWeight:3}});}
}
const locate=get('map-locate');locate.onclick=()=>{
 if(!window.isSecureContext||!navigator.geolocation){message('Местоположение доступно при открытии сайта по HTTPS в браузере с геолокацией.');return;}
 locate.disabled=true;locate.setAttribute('aria-busy','true');message('Определяем местоположение… Разрешите доступ, если браузер спросит.');
 const finish=()=>{locate.disabled=false;locate.removeAttribute('aria-busy');};
 navigator.geolocation.getCurrentPosition(async position=>{try{const {latitude,longitude,accuracy}=position.coords;
 const positionInRegion=schema.ysProjection?.contains(latitude,longitude);
 if(select.value==='scheme'&&!positionInRegion){
  message(ht('Вы за пределами этой схемы. Чтобы увидеть своё местоположение, откройте Google Карты.','You are outside this overview. Open Google Maps to see your location.'));return;
 }
 devicePosition={lat:latitude,lng:longitude,accuracy};activeMapLabel=null;activeMapId=null;activeRoutePoint=null;
 syncMapDetail(visible());get('google-place-panel').hidden=true;++googlePlaceRevision;
 get('map-route').classList.remove('route-suggested');document.dispatchEvent(new CustomEvent('yura:preview-close'));
 const zoom=accuracy>1000?12:16;pendingGoogleFit=null;releaseOverview();
 view={lat:latitude,lng:longitude,zoom};
 if(select.value==='scheme'){
  sync(false);
  if(!focusScheme(latitude,longitude,Math.max(5,accuracy*.006))){message(ht('Не удалось показать местоположение на схеме.','Your location could not be shown on the overview.'));return;}
 }else if(googleMap){
  drawLocation();googleMap.setCenter({lat:latitude,lng:longitude});googleMap.setZoom(zoom);
 }else{
  message(ht('Карта загружается. Попробуйте ещё раз через несколько секунд.','The map is loading. Try again in a few seconds.'));return;
 }
 const meters=Math.max(1,Math.round(accuracy));
 message(ht('Синяя точка — ваше местоположение. Точность около '+meters+' м.','The blue dot marks your location. Accuracy is about '+meters+' m.'));
 }catch{message('Не удалось показать местоположение. Попробуйте ещё раз.');}finally{finish();}},error=>{finish();message(error.code===1?'Доступ к местоположению запрещён. Разрешите его для сайта в настройках браузера и нажмите «Где я» снова.':error.code===3?'Не удалось определить местоположение за 20 секунд. Попробуйте ещё раз на открытом месте.':'Местоположение недоступно. Проверьте геолокацию устройства и попробуйте снова.');},{enableHighAccuracy:true,timeout:20000,maximumAge:30000});
};
// Mobile navigation follows the Alps atlas: list / map / selection, folded filters, modal details.
const mobileLayout=matchMedia('(max-width:700px)');
hotelButton();mobileLayout.addEventListener('change',hotelButton);
if(!get('country-mobile-nav'))document.body.insertAdjacentHTML('beforeend','<nav id="country-mobile-nav" aria-label="Разделы каталога"><button type="button" data-pane="list" class="active" aria-pressed="true">Места</button><button type="button" data-pane="map" aria-pressed="false">Карта</button><button type="button" data-pane="selected" aria-pressed="false">Выбрано</button></nav>');
function setPaneAddress(pane){
 const hash=pane==='map'?'#geography':'#choose';
 if(history.state?.ysPhoneSheet){
  window.addEventListener('popstate',()=>{if(document.body.dataset.pane===pane&&location.hash!==hash)history.replaceState(history.state,'',hash)},{once:true});
 }else if(location.hash!==hash)history.replaceState(history.state,'',hash);
}
function reflectMapPane(pane){
 document.body.dataset.pane=pane;
 document.querySelectorAll('#country-mobile-nav button').forEach(button=>{
  const active=button.dataset.pane===pane;
  button.classList.toggle('active',active);
  button.setAttribute('aria-pressed',String(active));
 });
}
function showAddressedMap(){
 if(location.hash!=='#geography'||document.querySelector('dialog[open]'))return;
 if(mobileLayout.matches){
  if(document.body.dataset.pane!=='map')mobilePane('map',get('choose'),false);
 }else{
  reflectMapPane('map');
  const r=frame.getBoundingClientRect(),edge=get('choose').getBoundingClientRect().bottom;
  if(r.top<edge||r.top>edge+45)frame.scrollIntoView({block:'start',behavior:'instant'});
 }
}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#geography')showAddressedMap();
 else if(mobileLayout.matches&&document.body.dataset.pane==='map')mobilePane('list',get(location.hash.slice(1))||get('choose'),false);
 else if(!mobileLayout.matches)reflectMapPane('list');
});
function mobilePane(pane, scrollTarget=get('choose'),changeAddress=true){if(changeAddress&&pane!=='selected'&&scrollTarget===get('choose'))setPaneAddress(pane);reflectMapPane(pane);document.dispatchEvent(new CustomEvent('yura:pane',{detail:pane}));document.body.classList.toggle('country-map-mode',pane==='map'&&mobileLayout.matches);if(pane!=='map'){if(pane==='selected')get('only').checked=true;nz?render():apply();requestAnimationFrame(()=>{
    if(document.body.dataset.pane!==pane)return;
    if(scrollTarget===get('choose'))window.scrollTo({top:0,behavior:'instant'});
    else scrollTarget.scrollIntoView({behavior:'instant',block:'start'});
   });}else{if(select.value==='google'&&!googleMap&&!sdk)switchLayer();if(!mobileLayout.matches)document.querySelector('#geography .mapframe').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});requestAnimationFrame(()=>{if(googleMap)google.maps.event.trigger(googleMap,'resize');applyPendingGoogleFit();});}}
document.querySelectorAll('#country-mobile-nav button').forEach(b=>b.onclick=()=>mobilePane(b.dataset.pane));
document.querySelector('.country-header .nav')?.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!link||link.hash==='#geography'||!mobileLayout.matches||!document.body.classList.contains('country-map-mode'))return;
 const section=document.getElementById(link.hash.slice(1));
 if(!section)return;
 event.preventDefault();
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 mobilePane('list',section);
});
document.querySelectorAll('a[href="#geography"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();mobilePane('map');}));
mobileLayout.addEventListener('change',()=>{
 if(location.hash==='#geography')reflectMapPane('map');
 if(mobileLayout.matches&&document.body.dataset.pane==='map')mobilePane('map',get('choose'),false);
 else document.body.classList.remove('country-map-mode');if(!mobileLayout.matches&&select.value==='google'&&!googleMap&&!sdk)switchLayer();if(!mobileLayout.matches&&document.body.dataset.pane==='map'&&!document.querySelector('dialog[open]'))requestAnimationFrame(()=>frame.scrollIntoView({block:'start',behavior:'instant'}));if(googleMap)drawGoogle();requestAnimationFrame(()=>{if(googleMap)google.maps.event.trigger(googleMap,'resize');applyPendingGoogleFit();});});
const originalOpen=nz?go:openMapDetail;if(nz){go=function(id){if(mobileLayout.matches)openPhoto(id);else originalOpen(id);};}else{openMapDetail=function(id){if(mobileLayout.matches)openPhoto(id);else originalOpen(id);};}



let googleActionPending=false,pickedGoogleMarker=null;
async function ensureGoogle(){
 if(googleActionPending)return false;
 if(select.value==='google'&&googleMap)return true;
 googleActionPending=true;
 try{select.value='google';await switchLayer();return !!googleMap&&select.value==='google';}
 finally{googleActionPending=false;}
}
frame.insertAdjacentHTML('beforeend','<div id="map-pick-bar" hidden><span>Нажмите на нужное место или парковку</span><button type="button" class="quiet" id="map-pick-cancel">Отмена</button></div>');
const pickPanel=get('map-pick-bar'),pickCancel=get('map-pick-cancel'),zoomControls=[get('map-zoom-in'),get('map-zoom-out')];
 const zoomAnchors=zoomControls.map(control=>{const anchor=document.createComment('');control.before(anchor);return anchor});
 pickPanel.querySelector('span').setAttribute('role','status');
 function alignPickingMap(){
  if(mobileLayout.matches||frame.classList.contains('map-expanded')||document.fullscreenElement)return;
  const r=frame.getBoundingClientRect(),edge=get('choose').getBoundingClientRect().bottom;
  if(r.top<edge||r.top>edge+45)frame.scrollIntoView({block:'start',behavior:'instant'});
 }
 function endMapPick(){
  if(!pickPanel.hidden)zoomControls.forEach((b,i)=>zoomAnchors[i].after(b));
  pickPanel.hidden=true;if(googleMap)googleMap.setOptions({draggableCursor:null});}
function resumeRoute(target){
  if(!mobileLayout.matches)get('map-route').focus({preventScroll:true});
  alignPickingMap();
  routeDialog.showModal();
  const field=target&&get('route-'+target);
  if(field){field.focus({preventScroll:true});const pane=routeDialog.getBoundingClientRect(),r=field.getBoundingClientRect();
   if(r.top<pane.top+72||r.bottom>pane.bottom-12)routeDialog.scrollTop+=r.top-pane.top-94;
  }
  requestAnimationFrame(()=>{if(routeDialog.open)alignPickingMap()});
 }
 function finishRoutePick(key){const target=routePicking;routePicking=null;endMapPick();if(target&&get('route-'+target))setRouteEndpoint(target,key);message('');resumeRoute(target);}
pickCancel.onclick=()=>{const target=routePicking;routePicking=null;endMapPick();resumeRoute(target);};
function registerMapPoint(lat,lon,placeId){const query=lat.toFixed(6)+','+lon.toFixed(6),key='google:'+(placeId||query);let p=routePoints.find(p=>p.key===key);if(!p){p={key,name:'Точка на карте · '+lat.toFixed(4)+', '+lon.toFixed(4),query,placeId};routePoints.push(p);document.querySelectorAll('#routeDialog .route-field select').forEach(el=>el.add(new Option(p.name,key)));}return key;}
function showMapPoint(key){
 const p=routePoints.find(point=>point.key===key);
 if(!p||!googleMap)return;
 const [lat,lng]=p.query.split(',').map(Number);
 pickedGoogleMarker?.setMap(null);
 pickedGoogleMarker=new google.maps.Marker({map:googleMap,position:{lat,lng},title:p.name,zIndex:100000});
}
function addGoogleRoutePoint(e){
 const key=registerMapPoint(e.latLng.lat(),e.latLng.lng(),e.placeId);
 restoredGooglePoint=null;showMapPoint(key);return key;
}

let routePicking=null,activeRoutePoint=null;
const routePoints=all.flatMap(p=>[{key:String(p.id),id:p.id,name:p.name,lat:p.lat,lon:p.lon},...(p.extra||[]).map((e,i)=>({key:p.id+String.fromCharCode(97+i),id:p.id,name:e.name,lat:e.lat,lon:e.lon}))]).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));
const routeAccess=regionConfig?.routeAccess||(window.YS_ROUTE_ACCESS||{})[regionConfig?.slug||(nz?'new-zealand':'costa-rica')]||{};
const accessStore=regionConfig?.storageKey+'-entries-v1';
const hasOptions=all.some(p=>p.extra?.length||routeAccess[p.id]?.alternatives?.length);
const accessChoices=Object.create(null),savedKeys=Object.create(null);
const homePoint=id=>routePoints.find(p=>p.key===String(id));
function readAccess(raw){
 for(const id of Object.keys(savedKeys))delete savedKeys[id];
 for(const key of Object.keys(accessChoices))delete accessChoices[key];
 try{
  const value=JSON.parse(raw||'{}');
  for(const [id,key] of Object.entries(value.points||{})){
   if(routePoints.some(p=>String(p.id)===id&&p.key===key)&&routeAccess[key])savedKeys[id]=key;
  }
  for(const [key,i] of Object.entries(value.options||{})){
   if(Number.isInteger(i)&&i>=0&&routeAccess[key]?.alternatives?.[i])accessChoices[key]=i;
  }
 }catch{}
}
if(hasOptions)try{readAccess(localStorage.getItem(accessStore))}catch{}
function savedPoint(id){return savedKeys[id]||String(id)}
function chosenAccess(key){const a=routeAccess[key];return a?.alternatives?.[accessChoices[key]||0]||a;}
function placeMap(key){
 const item=routePoints.find(p=>p.key===key),id=String(item?.id),p=all.find(p=>String(p.id)===id);
 if(!p)return '';
 if(key===id&&p.map)return p.map;
 const opt=p.extra?.[key.charCodeAt(id.length)-97];
 return 'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:opt?.query||item.lat+','+item.lon});
}
function accessOptions(id){
 const base=all.find(p=>String(p.id)===String(id)), choices=[];
 if(!base)return choices;
 for (const pt of routePoints.filter(p=>String(p.id)===String(id))){
  const a=routeAccess[pt.key];if(!a||a.kind==='blocked')continue;
  const list=a.alternatives?.length?a.alternatives:[a];
  list.forEach((v,index)=>{
   const label=v.option||(pt.key===String(id)?(base.shortName||base.name):pt.name);
   choices.push({key:pt.key,index,label,selected:(accessChoices[pt.key]||0)===index});
  });
 }
 return choices;
}
function persistAccess(id,entry,keyIndex,savePoint=true){
 id=String(id);if(!hasOptions||!routePoints.some(p=>p.key===entry&&String(p.id)===id)||!routeAccess[entry])return;
 if(savePoint){if(entry===id)delete savedKeys[id];else savedKeys[id]=entry;}
 if(Number.isInteger(keyIndex)&&routeAccess[entry].alternatives?.[keyIndex])accessChoices[entry]=keyIndex;
 try{
  if(!Object.keys(savedKeys).length&&!Object.keys(accessChoices).length)localStorage.removeItem(accessStore);
  else localStorage.setItem(accessStore,JSON.stringify({points:savedKeys,options:accessChoices}));
 }catch{}
 document.dispatchEvent(new CustomEvent('ys:access',{detail:{id,key:entry}}));
}
function selectedPlace(p){
 const key=savedPoint(p.id),pt=routePoints.find(m=>m.key===key);
 return !pt||key===String(p.id)?p:{...p,lat:pt.lat,lon:pt.lon,name:(p.shortName||p.name)+' · '+pt.name,map:placeMap(key)};
}
function capturePick(e){
 const b=e.target.closest('[data-design-pick],[data-pick]');if(!b)return;
 const id=b.dataset.designPick||b.dataset.pick;
 if(!homePoint(id)||isPicked(id))return;
 const panel=b.closest('#mapDetailBody,#placeDialog,#map-preview');
 const key=panel?.dataset.pointKey||panel?.querySelector('.card')?.dataset.pointKey||savedPoint(id);
 if(key!==savedPoint(id))persistAccess(id,key);
}
if(hasOptions){
 document.addEventListener('click',capturePick,true);document.addEventListener('change',capturePick,true);
 window.addEventListener('storage',e=>{if(e.key!==accessStore&&e.key!==null)return;readAccess(e.newValue);document.dispatchEvent(new CustomEvent('ys:access',{detail:{external:true}}));});
}
function resetAccess(raw){
 if(!hasOptions)return;
 const snapshot=JSON.stringify({points:savedKeys,options:accessChoices});
 readAccess(raw);try{if(raw)localStorage.setItem(accessStore,raw);else localStorage.removeItem(accessStore)}catch{}
 document.dispatchEvent(new CustomEvent('ys:access',{detail:{external:true}}));return snapshot;
}
window.YuraAccess={
 reset:()=>resetAccess(null),restore:resetAccess,
 key:savedPoint, options:accessOptions, place:selectedPlace, set:persistAccess,
 get:id=>chosenAccess(savedPoint(id)),
 note:id=>roadAccessNote([routePoints.find(p=>p.key===savedPoint(id))],'driving')
};
function roadAccess(p,mode){if(!p)return p;const access=chosenAccess(p.key);if(!access)return p.key&&!p.key.startsWith('google:')?null:p;if(access.kind==='blocked'||!access.query)return null;return {...p,query:access.query,placeId:access.placeId};}
function roadAccessNote(points,mode){
 const en=window.YS_REGION?.lang==='en'||document.documentElement.lang==='en';
 const normalize=s=>String(s||'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
 return [...new Set(points.filter(Boolean).map(p=>{
  const a=chosenAccess(p.key);if(!a)return '';if(a.kind==='blocked')return p.name+': '+a.note;
  let label=String(a.label||'').trim(),note=String(a.note||'').trim();
  // A complete access sentence already names the destination; do not repeat its label.
  if(/^(?:Проезд(?:\s|:)|Driving access(?:\s|:)|Drive\b|First drive\b|Take the ferry\b|Leave\b)/iu.test(note)&&!/^Drive\b/iu.test(label))return note;
  const destination=s=>normalize(s.replace(/парковк[аиу]/giu,'парковка').replace(/стоянк[аиу]/giu,'стоянка').replace(/^(?:Проезд\s*:?\s*|Driving access:\s*|Drive\s+|Continue\s+)?(?:до\s+|to\s+)?/iu,''));
  if(destination(note)===destination(label))note='';
  else {const first=note.match(/^([^.!?]+)[.!?](?:\s+|$)/);if(first&&(destination(first[1])===destination(label)||(/(?:парков|стоянк)/iu.test(label)&&/^(?:до\s+)?(?:парковки|стоянки)$/iu.test(first[1].trim()))))note=note.slice(first[0].length).trim();}
  if(mode==='driving'){
   if(en){if(!/^(?:Driving (?:access|directions):|Drive\b|First drive\b|Route\b|Use\b)/i.test(label))label='Driving access: '+label;}
   else if(!/^Проезд(?:\s|:|$)/iu.test(label)){
    if(/^До\s/u.test(label))label='Проезд '+label[0].toLocaleLowerCase()+label.slice(1);
    else if(/^Парковка(?:\s|$)/u.test(label))label='Проезд до парковки'+label.slice(8);
    else if(/^Главная парковка/u.test(label))label=label.replace(/^Главная парковка/u,'Проезд до главной парковки');
    else if(/^Общественная парковка/u.test(label))label=label.replace(/^Общественная парковка/u,'Проезд до общественной парковки');
    else label='Проезд: '+label;
   }
  }
  return label+(note?(/[.!?]$/.test(label)?' ':'. ')+note:'');
 }).filter(Boolean))].join('\n');
}
function directionsURL(origin,destination,mode,stops=[]){const input=[origin,...stops,destination].filter(Boolean);if(input.some(p=>!roadAccess(p,mode)))return '';origin=roadAccess(origin,mode);destination=roadAccess(destination,mode);stops=stops.map(p=>roadAccess(p,mode));const q=new URLSearchParams({api:'1',destination:destination.query||destination.lat+','+destination.lon,travelmode:mode});if(origin){q.set('origin',origin.query||origin.lat+','+origin.lon);if(origin.placeId)q.set('origin_place_id',origin.placeId);}if(destination.placeId)q.set('destination_place_id',destination.placeId);if(stops.length){q.set('waypoints',stops.map(p=>p.query||p.lat+','+p.lon).join('|'));if(stops.every(p=>p.placeId))q.set('waypoint_place_ids',stops.map(p=>p.placeId).join('|'));}return 'https://www.google.com/maps/dir/?'+q;}
const options=routePoints.map(p=>`<option value="${p.key}">${esc(p.key+' · '+p.name)}</option>`).join('');
frame.insertAdjacentHTML('beforeend',`<dialog id="routeDialog" aria-labelledby="route-title"><div class="dialog-bar"><h2 id="route-title">Построить маршрут</h2><button type="button" class="quiet" id="route-close" aria-label="Закрыть маршрут">×</button></div><div class="route-content"><div class="route-point-row"><label for="route-origin">Откуда</label><div class="route-field"><button class="quiet route-drag" type="button" aria-label="Переместить точку отправления" title="Перетащить точку">⠿</button><select id="route-origin"><option value="">Моё местоположение</option>${options}</select><button type="button" class="quiet" data-route-pick="origin">На карте</button></div></div><button type="button" id="route-swap" class="quiet" aria-label="Поменять начало и конец маршрута">⇅</button><div id="route-stops"></div><div class="route-point-row"><label for="route-destination">Куда</label><div class="route-field"><button class="quiet route-drag" type="button" aria-label="Переместить конечную точку" title="Перетащить точку">⠿</button><select id="route-destination"><option value="">Выберите место</option>${options}</select><button type="button" class="quiet" data-route-pick="destination">На карте</button></div></div><button type="button" class="quiet" id="route-add">+ Добавить точку</button><label for="route-mode">Как добраться</label><select id="route-mode"><option value="driving">На машине</option><option value="walking">Пешком</option><option value="transit">Общественный транспорт</option></select><p id="route-summary" role="status"></p><a id="route-launch" class="route-link" target="_blank" rel="noopener">Построить в Google Maps ↗</a><p class="dialog-footnote">Автомаршрут ведёт до парковки или места посадки. Дальнейший путь указан у каждой остановки.</p></div></dialog>`);
const routeDialog=get('routeDialog'),swap=get('route-swap'),routeAdd=get('route-add');
 get('route-close').before(swap);
 const swapLabel=swap.getAttribute('aria-label');
 get('map-route').title=get('map-route').textContent;
 routeAdd.textContent=ht('Добавить остановку','Add a stop');
 routeAdd.title=ht('Добавить промежуточную остановку','Add a stop before the destination');
 const routeMobile=matchMedia('(max-width:700px), (pointer:coarse)');
 const routeLimit=()=>routeMobile.matches?3:9;
 routeMobile.addEventListener('change',()=>{if(routeDialog.open)updateRoute()});
 const routeRows=()=>[...routeDialog.querySelectorAll('.route-point-row')];
 function updateRouteControls(){
  const rows=routeRows();
  routeDialog.classList.toggle('has-stops',rows.length>2);
  const automaticStart=!get('route-origin').value;
  swap.disabled=automaticStart||!get('route-destination').value;
  swap.title=swap.disabled?ht('Для разворота выберите начальную и конечную точки','Choose a start and a destination to reverse the route'):swapLabel;
  for(const [index,row] of rows.entries()){
   const label=row.querySelector('label'),select=row.querySelector('select'),drag=row.querySelector('.route-drag'),pick=row.querySelector('[data-route-pick]');
   const remove=row.querySelector('[data-remove-stop]');
   if(remove){
    label.textContent=ht('Остановка ','Stop ')+index;
    remove.setAttribute('aria-label',ht('Удалить остановку ','Remove stop ')+index);
    remove.title=remove.getAttribute('aria-label');
   }
   const point=routePoints.find(p=>p.key===select.value);
   const fullName=select.selectedOptions[0]?.textContent||'';
   const description=label.textContent.toLowerCase();
   pick.title=ht('Выбрать на карте','Choose on map')+' · '+description;
   pick.setAttribute('aria-label',pick.title);
   if(!select.parentNode.classList.contains('route-value')){
    const field=document.createElement('div'),text=document.createElement('span');
    field.className='route-value';text.setAttribute('aria-hidden','true');
    select.before(field);field.append(select,text);
   }
   const displayed=point&&point.key===String(point.id)?regionConfig?.places?.find(p=>String(p.id)===point.key)?.shortName:'';
   select.nextElementSibling.textContent=displayed?point.key+' · '+displayed:fullName;
   select.title=fullName;
   drag.hidden=rows.length===2||(index===0&&automaticStart);
   drag.title=ht('Перетащите или нажмите для перемещения','Drag or click to move this stop');
   drag.setAttribute('aria-label',ht('Переместить','Move')+' · '+fullName);
   drag.setAttribute('aria-expanded','false');
   drag.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');
   row.querySelector('.route-moves')?.remove();
  }
  routeDialog.querySelector('.dialog-footnote').hidden=get('route-mode').value!=='driving';
 }
 function setRouteEndpoint(which,key){get('route-'+which).value=key;updateRoute();}
let stopSerial=0;
function updateRoute(){updateRouteControls();const origin=routePoints.find(p=>p.key===get('route-origin').value),destination=routePoints.find(p=>p.key===get('route-destination').value),fields=[...document.querySelectorAll('#route-stops select')],stops=fields.map(el=>routePoints.find(p=>p.key===el.value)),link=get('route-launch'),mode=get('route-mode').value;const limit=routeLimit();routeAdd.disabled=fields.length>=limit||mode==='transit';routeAdd.title=mode==='transit'?ht('Остановки доступны для пешего и автомобильного маршрутов','Add stops when walking or driving'):fields.length>=limit?ht('Максимум остановок для Google Maps — ','Maximum number of stops for Google Maps: ')+limit:ht('Добавить промежуточную остановку','Add a stop before the destination');const complete=stops.every(Boolean),sequence=[origin,...stops,destination].filter(Boolean),repeated=sequence.some((p,i)=>i&&p.key===sequence[i-1].key),sameAccess=sequence.some((p,i)=>{if(!i)return false;const a=roadAccess(p,mode),b=roadAccess(sequence[i-1],mode);return a&&b&&((a.placeId&&a.placeId===b.placeId)||(a.query&&a.query===b.query));}),url=destination&&complete?directionsURL(origin,destination,mode,stops):'',valid=!!url&&url.length<=2048&&fields.length<=limit&&!repeated&&!sameAccess&&!(mode==='transit'&&stops.length);if(valid){link.href=url;link.removeAttribute('aria-disabled');link.tabIndex=0;}else{link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.tabIndex=-1;}get('route-summary').textContent=fields.length>limit?ht('В мобильном браузере Google Maps поддерживает до трёх промежуточных остановок. Удалите лишние.','Google Maps accepts up to three stops in a mobile browser. Remove extra stops to continue.'):url.length>2048?ht('Ссылка слишком длинная для Google Maps. Сократите маршрут.','The link is too long for Google Maps. Remove a stop to shorten it.'):mode==='transit'&&stops.length?'С промежуточными остановками можно проложить маршрут на машине или пешком.':!complete?'Выберите промежуточные точки.':repeated?'Соседние точки совпадают.':sameAccess?'У соседних мест одна точка подъезда. Оставьте её в маршруте один раз.':!destination?'Выберите пункт назначения.':!url?'Для отмеченных мест сначала выберите подтверждённую точку подъезда на Google-карте.':'';get('route-summary').hidden=!get('route-summary').textContent;document.querySelectorAll('#routeDialog .route-point-row').forEach(row=>{let note=row.querySelector('.route-access-note');if(!note){note=document.createElement('p');note.className='route-access-note muted';row.append(note);}const p=routePoints.find(p=>p.key===row.querySelector('select').value);note.textContent=roadAccessNote([p],mode);note.hidden=!note.textContent;let choices=row.querySelector('.route-access-choices');choices?.remove();const alternatives=routeAccess[p?.key]?.alternatives;if(alternatives?.length){choices=document.createElement('div');choices.className='route-access-choices';alternatives.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.textContent=a.option;b.setAttribute('aria-pressed',String((accessChoices[p.key]||0)===i));b.onclick=()=>{persistAccess(p.id,p.key,i);row.querySelector('.route-access-choices [aria-pressed=true]')?.focus({preventScroll:true});};choices.append(b);});row.append(choices);}});if(routeDialog.open)changedSheet();}
function addStop(interactive=true){const id='stop-'+(++stopSerial),row=document.createElement('div');row.className='route-stop route-point-row';row.innerHTML=`<label for="route-${id}">Через</label><div class="route-field"><button class="quiet route-drag" type="button" aria-label="Переместить промежуточную точку" title="Перетащить точку">⠿</button><select id="route-${id}"><option value="">Выберите место</option>${routePoints.map(p=>`<option value="${esc(p.key)}">${esc(p.id?p.key+" · "+p.name:p.name)}</option>`).join('')}</select><button class="quiet" type="button" data-route-pick="${id}">На карте</button><button class="quiet" type="button" data-remove-stop aria-label="Удалить точку">×</button></div>`;get('route-stops').append(row);row.querySelector('select').value='';row.querySelector('select').onchange=updateRoute;row.querySelector('[data-remove-stop]').onclick=()=>{const next=row.nextElementSibling?.querySelector('select')||get('route-destination');row.remove();updateRoute();next.focus();};if(interactive){updateRoute();row.querySelector('select').focus()}}
get('route-add').onclick=()=>{if(!routeAdd.disabled)addStop()};
routeDialog.addEventListener('ys:capture',({detail})=>{
 detail.mode=get('route-mode').value;
 detail.points=routeRows().map(row=>{
  const key=row.querySelector('select').value;
  if(!key.startsWith('google:'))return key;
  const point=routePoints.find(p=>p.key===key);
  return point?{query:point.query,placeId:point.placeId}:'';
 });
});
routeDialog.addEventListener('ys:restore',({detail})=>{
 if(Array.isArray(detail.points)&&detail.points.length>=2&&detail.points.length<=11){
  const keys=detail.points.map(point=>{
   if(typeof point==='string')return point;
   if(!point||!/^[-\d.]+,[-\d.]+$/.test(point.query))return '';
   const [lat,lon]=point.query.split(',').map(Number);
   return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?registerMapPoint(lat,lon,point.placeId):'';
  });
  const mode=get('route-mode');
  mode.value='driving';get('route-stops').replaceChildren();updateRoute();
  for(let i=2;i<keys.length;i++)addStop(false);
  routeRows().forEach((row,i)=>row.querySelector('select').value=keys[i]);
  if([...mode.options].some(o=>o.value===detail.mode))mode.value=detail.mode;
 }
 routePicking=null;endMapPick();updateRoute();routeDialog.showModal();routeDialog.scrollTop=0;
});
function moveRoutePoint(from,to){const fields=[...document.querySelectorAll('#routeDialog .route-point-row select')];if(from===to||from<0||to<0||to>=fields.length||(!fields[0].value&&(from===0||to===0)))return;const values=fields.map(el=>el.value);values.splice(to,0,values.splice(from,1)[0]);fields.forEach((el,i)=>el.value=values[i]);updateRoute();fields[to].closest('.route-point-row').querySelector('.route-drag').focus();}
let routeDrag=null,ignoreRouteClick=false;
 routeDialog.addEventListener('click',e=>{
  const handle=e.target.closest('.route-drag');if(!handle)return;
  if(ignoreRouteClick&&e.detail){ignoreRouteClick=false;return}
  const row=handle.closest('.route-point-row'),rows=routeRows(),i=rows.indexOf(row);
  const wasOpen=!!row.querySelector('.route-moves');
  routeDialog.querySelectorAll('.route-moves').forEach(el=>el.remove());
  routeDialog.querySelectorAll('.route-drag').forEach(el=>el.setAttribute('aria-expanded','false'));
  if(wasOpen)return;
  const actions=document.createElement('div');actions.className='route-moves';
  for(const [target,label] of [[i-1,ht('Выше','Move up')],[i+1,ht('Ниже','Move down')]]){
   if(target<0||target>=rows.length||(target===0&&!get('route-origin').value))continue;
   const move=document.createElement('button');move.type='button';move.className='quiet';move.dataset.step=target<i?'up':'down';move.textContent=label;
   move.onclick=()=>moveRoutePoint(i,target);actions.append(move);
  }
  handle.setAttribute('aria-expanded','true');row.querySelector('.route-field').after(actions);
  if(!e.detail)actions.querySelector('button')?.focus();
 });
get('routeDialog').addEventListener('pointerdown',e=>{const handle=e.target.closest('.route-drag');if(!handle||e.button!==0)return;const rows=[...document.querySelectorAll('#routeDialog .route-point-row')],row=handle.closest('.route-point-row');ignoreRouteClick=false;routeDrag={from:rows.indexOf(row),to:rows.indexOf(row),handle,id:e.pointerId};handle.setPointerCapture(e.pointerId);row.classList.add('route-dragging');e.preventDefault();});
get('routeDialog').addEventListener('pointermove',e=>{if(!routeDrag||routeDrag.id!==e.pointerId)return;const rows=[...document.querySelectorAll('#routeDialog .route-point-row')],target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.route-point-row');rows.forEach(row=>row.classList.remove('route-drop-target'));routeDrag.to=routeDrag.from;if(target&&!target.querySelector('.route-drag').hidden){routeDrag.to=rows.indexOf(target);if(routeDrag.to!==routeDrag.from)target.classList.add('route-drop-target');}});
function finishRouteDrag(e){if(!routeDrag||routeDrag.id!==e.pointerId)return;const drag=routeDrag;routeDrag=null;document.querySelectorAll('#routeDialog .route-point-row').forEach(row=>row.classList.remove('route-dragging','route-drop-target'));if(drag.handle.hasPointerCapture(e.pointerId))drag.handle.releasePointerCapture(e.pointerId);if(e.type==='pointerup'&&drag.from!==drag.to){ignoreRouteClick=true;moveRoutePoint(drag.from,drag.to);}}
get('routeDialog').addEventListener('pointerup',finishRouteDrag);get('routeDialog').addEventListener('pointercancel',finishRouteDrag);
get('routeDialog').addEventListener('keydown',e=>{const handle=e.target.closest('.route-drag');if(!handle||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const rows=[...document.querySelectorAll('#routeDialog .route-point-row')],from=rows.indexOf(handle.closest('.route-point-row'));moveRoutePoint(from,from+(e.key==='ArrowUp'?-1:1));});
get('map-route').onclick=async()=>{get('map-route').classList.remove('route-suggested');routePicking=null;endMapPick();updateRoute();get('routeDialog').showModal();get('routeDialog').scrollTop=0;};get('route-close').onclick=()=>{routePicking=null;get('routeDialog').close();};get('routeDialog').addEventListener('cancel',()=>routePicking=null);
['origin','destination','mode'].forEach(k=>get('route-'+k).onchange=updateRoute);
get('route-swap').onclick=()=>{if(swap.disabled)return;const a=get('route-origin').value;get('route-origin').value=get('route-destination').value;get('route-destination').value=a;get('route-stops').append(...[...get('route-stops').children].reverse());updateRoute();};
get('route-launch').addEventListener('click',e=>{if(!get('route-launch').hasAttribute('href'))e.preventDefault();});
get('routeDialog').addEventListener('click',async e=>{const b=e.target.closest('[data-route-pick]');if(!b)return;
 if(select.value!=='scheme'&&!await ensureGoogle()&&select.value!=='scheme')return;
 if(!routeDialog.open)return;
 routePicking=b.dataset.routePick;routeDialog.close();if(mobileLayout.matches)mobilePane('map');else{setPaneAddress('map');reflectMapPane('map')}
 get('map-pick-bar').querySelector('span').textContent=select.value==='scheme'?ht('Выберите метку','Choose a marker'):routePicking==='origin'?ht('Откуда ехать?','Choose a start'):routePicking==='destination'?ht('Куда ехать?','Choose a destination'):ht('Где остановиться?','Choose a stop');
 pickCancel.before(...zoomControls);pickPanel.hidden=false;
 pickCancel.focus({preventScroll:true});requestAnimationFrame(()=>{if(routePicking)alignPickingMap()});
 if(googleMap&&select.value==='google')googleMap.setOptions({draggableCursor:'crosshair'});message('');});
function routeActions(p,key=String(p.id)){const point=routePoints.find(x=>x.key===key&&String(x.id)===String(p.id))||routePoints.find(x=>String(x.id)===String(p.id)),url=directionsURL(null,point,'driving'),note=roadAccessNote([point],'driving');return `<div class="route-card-actions">${note?`<p class="muted">${esc(note)}</p>`:''}${url?`<a class="route-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(chosenAccess(point.key)?.partialDrive?.ru||'Маршрут сюда')} ↗</a>`:`<button type="button" class="route-link" data-route-to="${point.key}">Уточнить точку подъезда</button>`}<div><button class="quiet" type="button" data-route-from="${point.key}">Отсюда</button><button class="quiet" type="button" data-route-to="${point.key}">Сюда</button></div></div>`;}
function arrangeCardFooter(c){const footer=c.querySelector('.route-card-actions');if(!footer)return;footer.classList.add('card-footer');let grid=footer.querySelector('.footer-grid');if(!grid){grid=document.createElement('div');grid.className='cardactions footer-grid';footer.append(grid);}const old=c.querySelector('.cardbody>.cardactions'),info=c.querySelector('.additional-info'),route=footer.querySelector(':scope>.route-link');if(info){const link=info.querySelector('a');if(link){link.classList.add('footer-info');grid.append(link);}info.remove();}if(old){const google=old.querySelector('a'),pick=old.querySelector('.check');if(google){google.classList.add('footer-google');grid.append(google);}if(pick)grid.append(pick);old.remove();}if(route)grid.append(route);
 const panel=c.closest('#mapDetail,#placeDialog');
 const heading=panel?.querySelector('.mapdetailbar span,.dialog-bar span');
 const area=c.querySelector('.regionlabel');
 if(heading&&area?.textContent.trim()){
   const value=area.textContent.trim();if(heading.textContent!==value)heading.textContent=value;
   area.hidden=true;
 }
}
function removeRepeatedCardInfo(c){arrangeCardFooter(c);const normalize=s=>s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,''),route=normalize(c.querySelector('.route-card-actions p')?.textContent||''),seen=new Set();for(const p of c.querySelectorAll('details p')){if(p.closest('.card-footer'))continue;const text=normalize(p.textContent);if(!text){p.remove();continue;}if((text.length>=14&&route.includes(text)&&!p.previousElementSibling?.matches("h4"))||seen.has(text)){p.remove();}else seen.add(text);}for(const h of c.querySelectorAll('details h4')){let next=h.nextElementSibling;if(!next||/^H[1-6]$/.test(next.tagName))h.remove();}}
function entryPicker(id,key,location){
 const options=accessOptions(id);
 if(options.length<2)return '';
 const kind=routeAccess[key]?.choiceType;
 const name=kind==='terminal'?ht('Станция отправления','Departure terminal'):kind==='entrance'?ht('Въезд в парк','Park entrance'):kind==='bank'?ht('Берег каньона','Canyon bank'):kind==='approach'?ht('Как добраться','Getting there'):kind==='meeting'?ht('Место встречи','Meeting point'):kind==='season'?ht('Период поездки','Travel dates'):ht('Пункт назначения','Destination');
 const place=all.find(p=>String(p.id)===String(id));
 return '<label class="ys-entry-label">'+name+'<select data-entry-for="'+id+'" data-entry-on="'+location+'" aria-label="'+esc(name+' · '+(place?.shortName||place?.name))+'">'+options.map(o=>'<option value="'+o.key+'#'+o.index+'"'+(key===o.key&&o.selected?' selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label>';
}
window.YuraAccess.picker=entryPicker;
function decorateRoutes(){
 document.querySelectorAll('#mapDetailBody .card,#placeDialogBody .card').forEach(c=>{
  const id=c.id.match(/place-(\d+)/)?.[1];if(!id)return;
  const p=all.find(p=>String(p.id)===id);if(!p)return;
  const key=c.dataset.pointKey||activeRoutePoint||savedPoint(id);
  const point=routePoints.find(x=>x.key===key&&String(x.id)===id)||homePoint(id);
  if(!point)return;
  const old=c.querySelector('.route-card-actions'),token=point.key+'#'+(accessChoices[point.key]||0);
  c.dataset.pointKey=point.key;
  if(old?.dataset.entry===token){removeRepeatedCardInfo(c);return;}
  const focus=old?.querySelector('select')===document.activeElement;
 const pane=old?.closest('#placeDialogBody,#mapDetailBody');
 const keepFoot=pane&&pane.scrollHeight-pane.scrollTop-pane.clientHeight<=2&&pane.scrollTop>0;
  const savedGrid=old?.querySelector('.footer-grid');old?.remove();
  c.insertAdjacentHTML('beforeend',routeActions(p,point.key));
  const footer=c.querySelector('.route-card-actions');
  footer.dataset.entry=token;
  footer.insertAdjacentHTML('afterbegin',entryPicker(id,point.key,'card'));
  if(savedGrid){savedGrid.querySelector('.route-link')?.remove();footer.append(savedGrid);}
  removeRepeatedCardInfo(c);
  const google=footer.querySelector('.footer-google');
  if(google)google.href=placeMap(point.key);
  const info=footer.querySelector('.footer-info'), target=chosenAccess(point.key)?.visitorInfo||p.visitorInfo;
  if(info&&target&&/^https:\/\//i.test(target))info.href=target;
  if(focus)footer.querySelector('select')?.focus({preventScroll:true});
 if(keepFoot){
  const space=pane.clientHeight-footer.offsetHeight-12;
  if(space>=0)pane.scrollTop=pane.scrollHeight;
  else if(focus){
   const field=footer.querySelector('select');
   const d=field.getBoundingClientRect().top-pane.getBoundingClientRect().top-10;
   if(d<0)pane.scrollTop+=d;
  }
 }
 });
}
document.addEventListener('change',e=>{
 const field=e.target.closest('select[data-entry-for]');if(!field)return;
 const [key,num]=field.value.split('#'),id=field.dataset.entryFor;
 const point=routePoints.find(x=>x.key===key&&String(x.id)===id);if(!point)return;
 const card=field.closest('.card');
 if(card){
  card.dataset.pointKey=key;activeRoutePoint=key;
  if(card.closest('#mapDetailBody')){
   activeMapLabel=key;sync(false);
   if(select.value==='google'&&googleMap&&!googleMap.getBounds()?.contains({lat:point.lat,lng:point.lon})){releaseOverview();googleMap.panTo({lat:point.lat,lng:point.lon})}
  }
  setRouteEndpoint('destination',key);
 }
 persistAccess(id,key,+num);
});
document.addEventListener('ys:access',e=>{
 const {id,key,external}=e.detail;
 for(const c of document.querySelectorAll('#mapDetailBody .card,#placeDialogBody .card')){
  const who=c.id.match(/place-(\d+)/)?.[1];if(who&&(external||id===who))c.dataset.pointKey=savedPoint(who);
 }
 decorateRoutes();
 const mini=get('map-preview');
 if(mini&&!mini.hidden){
  const who=mini.querySelector('[data-design-pick]')?.dataset.designPick;
  if(who&&(external||id===who)){
   const pt=routePoints.find(x=>x.key===savedPoint(who));
   if(pt)document.dispatchEvent(new CustomEvent('yura:map-point',{detail:{id:pt.id,key:pt.key,directions:directionsURL(null,pt,'driving')}}));
  }
 }
 if(get('routeDialog').open)updateRoute();
 if(get('placeDialog').open)changedSheet();
});
const routeObserver=new MutationObserver(decorateRoutes);['mapDetailBody','placeDialogBody'].forEach(id=>routeObserver.observe(get(id),{childList:true,subtree:true}));decorateRoutes();
document.addEventListener('click',e=>{const b=e.target.closest('[data-route-from],[data-route-to]');if(!b)return;const which=b.dataset.routeFrom?'origin':'destination',key=b.dataset.routeFrom||b.dataset.routeTo;setRouteEndpoint(which,key);if(get('placeDialog').open)get('placeDialog').close();get('routeDialog').showModal();});
// Scheme markers use the same endpoint picking workflow.
const routingOpen=nz?go:openMapDetail;if(nz){go=function(id){if(routePicking){finishRoutePick(String(id));return;}activeRoutePoint=String(id);openPoint(id);};}else{openMapDetail=function(id){if(routePicking){finishRoutePick(String(id));return;}activeRoutePoint=String(id);openPoint(id);decorateRoutes();};}
updateRoute();

async function showCatalogPlace(id,fromDialog=false){
const p=all.find(p=>String(p.id)===String(id));if(!p)return;
const key=fromDialog?get('placeDialogBody').querySelector('.card')?.dataset.pointKey:savedPoint(p.id);const point=routePoints.find(r=>r.key===key&&String(r.id)===String(p.id))||{...p,key:String(p.id)};
if(get('placeDialog').open)get('placeDialog').close();
routePicking=null;endMapPick();
if(select.value!=='scheme'&&!await ensureGoogle()&&select.value!=='scheme')return;
mobilePane('map');
await new Promise(resolve=>requestAnimationFrame(resolve));
pendingGoogleFit=null;releaseOverview();
 activeMapLabel=activeRoutePoint=point.key;
 const center={lat:point.lat,lng:point.lon};
 const keepZoom=fromDialog&&get('map-preview')?.hidden===false&&get('map-preview').dataset.pointKey===point.key;
 const zoom=zoomForPoint(point.key,keepZoom?Math.max(11,googleMap?.getZoom()||0):11);
 view={...center,zoom};
 if(googleMap&&select.value==='google')googleMap.moveCamera({center,zoom});
 else if(select.value==='scheme'&&!focusSchemePlace(point))setSchemeBox([...schemeBase],true);
setRouteEndpoint('destination',point.key);get('map-route').classList.add('route-suggested');
sync(false);if(!mobileLayout.matches){originalOpen(nz?String(p.id):Number(p.id));const card=get('mapDetailBody').querySelector('.card');if(card){card.dataset.pointKey=point.key;decorateRoutes();}}
get('mapDetailBody').querySelectorAll('details').forEach(d=>d.open=false);
if(mobileLayout.matches)document.dispatchEvent(new CustomEvent('yura:map-point',{detail:{id:p.id,key:point.key,directions:directionsURL(null,point,'driving')}}));
else frame.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-show-place]');if(!b)return;e.preventDefault();showCatalogPlace(b.dataset.showPlace,!!b.closest('#placeDialog'));});
document.addEventListener('yura:open',e=>openPhoto(e.detail.id,e.detail.key));
document.addEventListener('yura:pane',e=>{if(routePicking&&e.detail!=='map'){routePicking=null;endMapPick()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&routePicking&&!document.querySelector('dialog[open]')){e.preventDefault();get('map-pick-cancel').click()}});

document.addEventListener('yura:clear-map-point',()=>{activeMapLabel=null;sync(false);});
document.addEventListener('yura:show-pane',e=>mobilePane(e.detail));
document.addEventListener('ys:browse-places',event=>{
 event.preventDefault();
 setPaneAddress('list');
 mobilePane('list',get('cards'),false);
});
document.addEventListener('yura:route-to',e=>{setRouteEndpoint('destination',String(e.detail.key||e.detail.id));if(get('placeDialog').open)get('placeDialog').close();get('routeDialog').showModal();});
document.addEventListener('yura:route-from',e=>{setRouteEndpoint('origin',String(e.detail.key||e.detail.id));if(get('placeDialog').open)get('placeDialog').close();get('routeDialog').showModal();});
sync(false);
// Transfer the map and its visible place independently of browser history.
document.addEventListener('ys:language-save',({detail})=>{
 const dialog=get('placeDialog'),modal=dialog.open;
 const body=get(modal?'placeDialogBody':'mapDetailBody');
 const card=body.querySelector('.card');
 const panel=modal||!get('mapDetail').hidden;
 const point=routePoints.find(p=>p.key===activeMapLabel&&p.id!=null);
 const camera=googleMap?.getCenter();
 const state={layer:select.value,label:point?.key,preview:get('map-preview')?.hidden===false};
 if(select.value==='scheme'){
  if(!initialScheme)state.box=schema.getAttribute('viewBox').split(/\s+/).map(Number);
 }else if(camera&&(!mobileLayout.matches||document.body.dataset.pane==='map'||!fittedSize)){
  state.camera={lat:camera.lat(),lng:camera.lng(),zoom:googleMap.getZoom()};
  state.satellite=googleMap.getMapTypeId()==='hybrid';
 }
 detail.map=state;
 if(panel&&card)detail.place={
  id:modal?card.dataset.placeId:body.dataset.place||activeMapId,
  key:card.dataset.pointKey,modal,expanded:!!card.querySelector('details[open]'),
  scroll:body.scrollTop,dialogScroll:modal?dialog.scrollTop:0
 };
});
document.addEventListener('ys:language-restore',({detail})=>{
 const {place,map:state}=detail;
 if(!state)return;
 const point=routePoints.find(p=>p.id!=null&&p.key===state.label);
 if(point){
  activeMapLabel=activeRoutePoint=point.key;
  setRouteEndpoint('destination',point.key);
  get('map-route').classList.add('route-suggested');
  sync(false);
  if(mobileLayout.matches&&state.preview)document.dispatchEvent(new CustomEvent('yura:map-point',{detail:{id:point.id,key:point.key,directions:directionsURL(null,point,'driving')}}));
 }
 if(state.layer==='scheme'){
  if(select.value!=='scheme'){select.value='scheme';switchLayer()}
  if(Array.isArray(state.box)&&state.box.length===4&&state.box.every(Number.isFinite)&&state.box[2]>0&&state.box[3]>0)setSchemeBox(state.box.slice());
 }else if(validMapCentre(state.camera)&&Number.isFinite(state.camera.zoom)){
  const {lat,lng,zoom}=state.camera;
  pendingGoogleFit=null;releaseOverview();
  view={lat,lng,zoom};
  if(googleMap)googleMap.moveCamera({center:{lat,lng},zoom});
  if(state.satellite)languageSatellite=true;
  if(googleMap&&languageSatellite){googleMap.setMapTypeId('hybrid');languageSatellite=false}
 }
 if(!place||!all.some(p=>String(p.id)===String(place.id)))return;
 const modal=place.modal||mobileLayout.matches;
 if(modal)openPhoto(place.id,place.key);
 else originalOpen(nz?String(place.id):Number(place.id));
 const body=get(modal?'placeDialogBody':'mapDetailBody'),card=body.querySelector('.card');
 if(!card)return;
 if(place.key)card.dataset.pointKey=place.key;
 decorateRoutes();
 const details=card.querySelector('details');
 if(details)details.open=place.expanded;
 const restoreCard=()=>{
  if(!card.isConnected)return;
  body.scrollTop=place.scroll;
  if(modal)get('placeDialog').scrollTop=place.dialogScroll;
 };
 restoreCard();requestAnimationFrame(restoreCard);
},{once:true});
const resumedLayer=history.state?.ysSheetData;
const useOverview=location.hash==='#geography'&&(resumedLayer?.hotelDialog?.map||resumedLayer?.placeDialog?.map||resumedLayer?.['trip-nearby']?.map)?.layer==='scheme';
select.value=select.dataset.active=frame.dataset.layer=useOverview?'scheme':'google';
if(useOverview&&mobileLayout.matches)switchLayer();
document.addEventListener('ys:map-needed',()=>{if(!googleMap&&!window.YuraAuthFailed){if(select.value==='google'&&!sdk)switchLayer();else if(!sdk)initGoogle().catch(googleFallback);}});
if(location.hash==='#geography')reflectMapPane('map');
if(location.hash==='#geography'&&mobileLayout.matches)mobilePane('map',get('choose'),false);else if(!mobileLayout.matches||document.body.dataset.pane==='map')switchLayer();
if(location.hash==='#geography'||location.hash==='#choose'){
 const stop=new AbortController();for(const evt of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(evt,()=>stop.abort(),{once:true,passive:true,signal:stop.signal});
 window.addEventListener('load',()=>requestAnimationFrame(()=>{if(!stop.signal.aborted&&!mobileLayout.matches){const top=frame.getBoundingClientRect().top,edge=get('choose').getBoundingClientRect().bottom;if(location.hash==='#geography')showAddressedMap();else if(location.hash==='#choose'&&top>0&&top<edge)frame.scrollIntoView({block:'start',behavior:'instant'})}stop.abort()}),{once:true});
}
})();
