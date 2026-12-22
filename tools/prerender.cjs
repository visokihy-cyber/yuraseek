const fs=require('node:fs'),path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
async function build(file){
 const source=fs.readFileSync(path.join(root,file),'utf8');
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(source,{url:'https://yuraseek.com/'+file,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});const w=dom.window;
 // A rebuild must be independent of earlier generated content.
 w.document.getElementById('cards').replaceChildren();
 w.YS_BUILD=true;
 w.document.querySelector('.country-side-gallery')?.remove();
 w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.ResizeObserver=w.IntersectionObserver=class{observe(){} disconnect(){}};w.scrollTo=()=>{};w.fetch=()=>Promise.reject(new Error('Offline build'));w.setInterval=()=>0;
 for(const s of [...w.document.scripts]){if(s.type==='module')continue;const src=s.getAttribute('src');if(src&&/analytics|language/.test(src))continue;try{const code=src?fs.readFileSync(path.join(root,new URL(src,w.location.href).pathname),'utf8'):s.textContent;require('node:vm').runInContext(code,dom.getInternalVMContext());}catch(e){errors.push((src||'inline')+': '+e.message);}}
 require('node:vm').runInContext(fs.readFileSync(path.join(root,'trip-catalog.js'),'utf8').replace('export function','function')+';enhanceCatalogue();',dom.getInternalVMContext());
 await new Promise(r=>setTimeout(r,20));
 const cards=w.document.getElementById('cards'); const count=cards?.querySelectorAll('.card').length;if(errors.length||!count)throw Error(file+': '+errors.join(';'));
 let output=source.replace(/<main id="cards"[^>]*>[\s\S]*?<\/main>/,cards.outerHTML).replace('class="country-page"','class="country-page trip-pilot"');
 const $=id=>w.document.getElementById(id),en=w.document.documentElement.lang==='en',t=(ru,eng)=>en?eng:ru;
 const home=new JSDOM(fs.readFileSync(path.join(root,en?'en/index.html':'index.html'),'utf8'),{url:'https://yuraseek.com/'});
 const destinations=w.document.createElement('nav');
 destinations.className='region-picker-list';destinations.setAttribute('aria-label',t('Регионы','Regions'));
 for(const card of home.window.document.querySelectorAll('a.country')){
  const link=w.document.createElement('a');link.href=card.pathname;link.textContent=card.querySelector('h3')?.textContent.trim();
  if(card.pathname==='/'+file)link.setAttribute('aria-current','page');
  destinations.append(link);
 }
 if(!destinations.querySelector('[aria-current]'))throw Error(file+': home link missing');
 home.window.close();
 output=output.replace(/(<details class="region-picker"><summary[^>]*><h1>.*?<\/h1><\/summary>)[\s\S]*?<\/details>/,(_,summary)=>summary+destinations.outerHTML+'</details>');
 const choose=$('choose'), intro=$('mapIntro');
 choose.querySelectorAll('p.muted,.resultbar .muted,#active-filters,#country-filter-toggle,.phone-region-count,#ys-trip-open').forEach(el=>el.remove());
 $('search').placeholder=t('Поиск мест','Search places');
 for(const id of ['copy','clear','selectedCount'])$(id).hidden=true;
 $('copy').insertAdjacentHTML('beforebegin','<button type="button" class="ys-trip-launch" id="ys-trip-open">'+t('Моя поездка','My trip')+'</button>');
 $('ys-trip-open').after($('clear'));
 const badge=w.document.createElement('span');badge.className='phone-region-count';badge.textContent=w.placeCount(count);choose.prepend(badge);
 const frame=w.document.querySelector('.mapframe'),nav=$('country-mobile-nav');
 nav.querySelector('[data-pane=selected]').textContent=t('Моя поездка','My trip');
 const controls=['.trip-catalog-legend','.map-tools','#map-message'].map(q=>frame.querySelector(q).outerHTML.replace(/<!---->/g,'')).join('');
 output=output.replace(/<div class="section resultbar">[\s\S]*?<\/div>/g,'')
  .replace(/<section id="choose"[^>]*>[\s\S]*?<\/section>/,()=>choose.outerHTML)
  .replace(/<div class="mapintro" id="mapIntro"[^>]*>[\s\S]*?<section id="mapDetail"/,()=>intro.outerHTML+'<section id="mapDetail"')
  .replace(/<div class="mapframe"[^>]*>[\s\S]*?<svg id="map"/,()=>'<div class="mapframe" data-layer="google">'+controls+'<svg id="map"')
  .replace(/<nav id="country-mobile-nav"[^>]*>[\s\S]*?<\/nav>/g,'')
  .replace(/<script data-initial-pane>[\s\S]*?<\/script>/g,'')
  .replace(/<body[^>]*>/,m=>m+'<script data-initial-pane>if(location.hash==="#geography"&&matchMedia("(max-width:700px)").matches){document.body.dataset.pane="map";document.body.classList.add("country-map-mode")}</script>')
  .replace('<main id="cards"',()=>nav.outerHTML+'<main id="cards"');
 if(!output.includes('href="/trip-collection.css'))output=output.replace('</head>','<link rel="stylesheet" href="/trip-collection.css?v=20261222-14"></head>');
 fs.writeFileSync(path.join(root,file),output);console.log(file,count);
 dom.window.close();
}
function photoSources(doc,db,sample,content,english){
 const panel=doc.getElementById('ys-photo-sources');
 if(!panel)throw Error('Missing photo sources section');
 const t=(ru,en)=>english?en:ru,make=(tag,txt)=>{const node=doc.createElement(tag);node.textContent=txt;return node};
 const base={
  'destination-new-zealand-960.webp':'[Krzysztof Golik](https://commons.wikimedia.org/wiki/File:Milford_Sound_in_Fiordland_National_Park_12.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)',
  'destination-costa-rica-960.webp':'[Rhododendrites](https://commons.wikimedia.org/wiki/File:Arenal_volcano_(70785p)_(cropped).jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)'
 };
 const reference=(name,href)=>{
  if(new URL(href).protocol!=='https:')throw Error('Invalid photo source');
  const a=make('a',name);a.href=href;a.target='_blank';a.rel='noopener';return a;
 };
 const photoName=src=>src.replace(/^\//,'').replace('-480.webp','-960.webp').replace(/^(destination-(?:new-zealand|costa-rica))\.jpg$/,'$1-960.webp');
 const credit=(name,photo,links,uploaded)=>{
  const li=make('li',''),title=make('span',name),by=make('span','');
  li.dataset.photo=photoName(photo);
  if(uploaded){
   by.textContent=links||t('Из коллекции YuraSeek','YuraSeek collection');
  }else{
   const tags=Array.from((links||'').matchAll(/\[([^\]]+)\]\((https:\/\/.+?)\)(?=\s*·|\s*$)/g));
   if(tags.length<2)throw Error('Review credit and licence for '+photo);
   by.append(reference(tags[0][1],tags[0][2]),' · ',reference(tags[1][1],tags[1][2]));
  }
  li.append(title,by);return li;
 };
 const covers=make('ul',''),example=make('ul','');
 covers.id='ys-cover-sources';
 for(const link of doc.querySelectorAll('a.country')){
  const id=link.pathname.split('/').pop().replace(/\.html$/,''),r=db.regions.find(x=>x.slug===id);
  if(!r)throw Error('Missing region '+id);
  const own=content.countries[id]?.cover;
  const img=link.querySelector('img'),photo=photoName(own?.src||r.home.image);
  if(photoName(img.getAttribute('src')||'')!==photo)throw Error('Review home cover for '+id);
  const links=own?.src?own.creditText:base[photo]||r.places.find(p=>p.photo===photo)?.creditText||r.home.creditText;
  const li=credit(link.querySelector('h3').textContent,photo,links,!!own?.src);li.dataset.region=id;
  covers.append(li);
 }
 const madeira=db.regions.find(x=>x.slug==='madeira');
 for(const p of sample.points){
  const origin=madeira.places.find(x=>x.photo===p.photo&&x.id===p.id);
  example.append(credit(p.shortName||p.name,p.photo,origin?.creditText,false));
 }
 const geo=make('p',t('Координаты городов предоставлены ','Town coordinates from '));
 geo.append(reference('GeoNames','https://www.geonames.org/'),' · ',reference('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'));
 panel.replaceChildren(
  make('p',t('Снимки в верхней галерее — из личного архива Юрия. Фотографии на странице уменьшены и кадрированы.','The opening gallery features photographs from Yury’s personal collection. Photos on this page have been resized and cropped.')),
  make('h3',t('Обложки регионов','Destination covers')),covers,
  make('h3',t('Поездка по Мадейре','Madeira trip')),example,geo
 );
 return panel.outerHTML;
}
function buildHomeExample(){
 const db=JSON.parse(fs.readFileSync(path.join(root,'regions.json'),'utf8'));
 const region=db.regions.find(r=>r.slug==='madeira');
 const examplePath=path.join(root,'home-example-data.json');
 const previous=JSON.parse(fs.readFileSync(examplePath,'utf8'));
 const example={config:previous.config,languages:{}};
 const files=[];
 for(const lang of ['ru','en']){
  const english=lang==='en',src=english?region.en:region;
  const sample=example.languages[lang]={points:[],access:{}};
  for(const id of [7,23,11]){
   const place=region.places.find(p=>p.id===id),local=english?src.places[id]:place,entry=region.routeAccess[id],localEntry=src.routeAccess[id];
   if(!place?.map||!entry?.query||!local?.name||!place?.photo||!localEntry?.label)throw new Error('Review homepage example stop '+id);
   const {lat,lon,map,photo,photoFocusX,photoFocusY}=place;
   const {name,shortName,time,walk,desc}=local;
   sample.points.push({id,name,shortName,lat,lon,time,walk,desc,map,photo,photoFocusX,photoFocusY});
   const {query,kind,placeId}=entry;
   const {label,note}=localEntry;
   const fullNote=((english||!/^До /.test(label))?label:label.replace(/^До /,'Проезд до ')).replace(/([^.?!])$/,'$1.')+(note?' '+note:'');
   sample.access[id]={query,kind,placeId,label,note,fullNote};
  }
  const file=path.join(root,english?'en/index.html':'index.html');
  let source=fs.readFileSync(file,'utf8').replace(/<script type="application\/json" id="home-demo-data">[\s\S]*?<\/script>/,'');
  const dom=new JSDOM(source,{url:'https://yuraseek.com/',runScripts:'outside-only'});
  dom.window.YS_BUILD=true;
  const run=script=>require('node:vm').runInContext(script,dom.getInternalVMContext());
  const read=f=>fs.readFileSync(path.join(root,f),'utf8');
  run(read('trip-collection-model.js').replace(/^export /gm,''));
  run(read('home-example.js').replace(/^import .*?;[\r\n]*/gm,''));
  const payload=JSON.stringify({...sample,config:example.config}).replace(/</g,'\\u003c');
  run('data=JSON.parse('+JSON.stringify(payload)+');shortNames=data.points.map(p=>p.shortName||p.name);showExample()');
  const doc=dom.window.document;
  const content=JSON.parse(read('site-content.json'));
  dom.window.YS_CONTENT=content;
  run(read('region-cover-photos.js'));
  const directory=doc.getElementById('dest-list');
  const destinations=Array.from(doc.querySelectorAll('#destination-cards a.country'),card=>{
   const id=card.pathname.split('/').pop().replace(/\.html$/,''),r=db.regions.find(x=>x.slug===id);
   if(!r)throw Error('Unknown region '+id);
   const item=doc.createElement('a');
   item.dataset.tripKey=r.storageKey||id+'-selection-v1';
   item.href=card.pathname+'#choose';
   item.textContent=card.querySelector('h3').textContent.trim();
   return item;
  });
  if(!directory||!destinations.length)throw Error('Missing destinations');
  directory.replaceChildren(...destinations);
  source=source.replace(/<div class="home-dest-links" id="dest-list">[\s\S]*?<\/div>/,()=>directory.outerHTML);
  const pictures=Array.from(doc.querySelectorAll('#destination-cards a.country .photo'),el=>el.innerHTML);
  let index=0;
  source=source.replace(/(<a class="country" href="[^"]+"><div class="photo">)[\s\S]*?(<\/div>)/g,(_,open,close)=>open+pictures[index++]+close);
  if(index!==destinations.length||!source.includes(directory.outerHTML))throw Error('Check home page navigation and covers');
  const credits=photoSources(doc,db,sample,content,english);
  source=source.replace(/<div id="ys-photo-sources">[\s\S]*?<\/div>/,()=>credits);
  if(doc.querySelectorAll('#home-demo-places a').length!==6||doc.querySelectorAll('#home-text-example a').length!==6)throw Error('Missing example links');
  const seed='<script type="application/json" id="home-demo-data">'+payload+'</script>';
  source=source.replace(/<div class="home-text-example" id="home-text-example">[\s\S]*?<\/div><\/figure>/,()=>doc.getElementById('home-text-example').outerHTML+'</figure>')
    .replace(/<ol class="home-demo-places" id="home-demo-places">[\s\S]*?<\/ol>/,()=>doc.getElementById('home-demo-places').outerHTML+seed);
  if(!source.includes('id="home-demo-data"')||!source.includes('class="home-chat-body"'))throw Error('Homepage example markup changed');
  files.push([file,source]);dom.window.close();
 }
 files.push([examplePath,JSON.stringify(example)+'\n']);
 for(const [f,s] of files)if(fs.readFileSync(f,'utf8')!==s)fs.writeFileSync(f,s);
}
(async()=>{if(!process.argv[2]||/madeira/.test(process.argv[2]))buildHomeExample();const urls=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>https:\/\/yuraseek.com\/(.*?\.html)<\/loc>/g)].map(m=>m[1]);for(const f of (process.argv[2]?[process.argv[2]]:urls))await build(f);})();

