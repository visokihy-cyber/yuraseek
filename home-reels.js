(()=>{
'use strict';
const {photos,index,sizes,variants}=window.YS_GALLERY_INITIAL;
const box=document.querySelector('.trip-reels'),strips=[...box.children];
const pause=document.getElementById('gallery-pause'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const en=document.documentElement.lang.startsWith('en');
let count,position=0,frame,last,move,visible=true,paused=motion.matches,refreshing=false;
const sourceSet=p=>[640,1000,1600].map(w=>p.src.replace('.jpg','-'+w+'.webp')+' '+w+'w').join(', ');
function assign(img,p,priority='auto'){
 const optimized=variants[p.src.replace(/^\//,'')],picture=img.parentElement;
 img.alt=p.alt;img.decoding='async';img.fetchPriority=priority;
 if(optimized&&picture.tagName==='PICTURE'){
  let source=picture.querySelector('source');
  if(!source){source=document.createElement('source');source.type='image/avif';picture.prepend(source)}
  source.sizes=sizes;source.srcset=optimized[1];
 }else if(picture.tagName==='PICTURE')picture.querySelector('source')?.remove();
 img.sizes=sizes;img.srcset=sourceSet(p);img.src=p.src.replace('.jpg','-1000.webp');
}

function controls(){
 pause.setAttribute('aria-label',paused?(en?'Resume slideshow':'Продолжить смену фотографий'):(en?'Pause slideshow':'Остановить смену фотографий'));
 pause.querySelector('path').setAttribute('d',paused?'M7 4L20 12L7 20Z':'M8 5v14M16 5v14');
}
function paint(){
 position=(position%count+count)%count;
 strips.forEach((strip,i)=>{
  strip.style.transform='translate3d(0,'+100*(i===1?-position:position-count)+'%,0)';
 });
}
function schedule(){
 cancelAnimationFrame(frame);
 last=null;
 if(count>1&&visible&&!document.hidden&&(!paused||move))frame=requestAnimationFrame(run);
}
function run(now){
 const dt=last===null?0:Math.min(now-last,80);
 last=now;
 if(move){
  move.t=motion.matches?1:Math.min(1,move.t+dt/540);
  position=move.start+move.delta*move.t*move.t*(3-2*move.t);
  if(move.t===1)move=null;
 }else position+=dt/29000;
 paint();
 if(!paused||move)frame=requestAnimationFrame(run);
}
function build(){
 count=Math.ceil(photos.length/3);
 if(!count)return;
 position=0;move=null;
 strips.forEach((strip,i)=>{
  strip.replaceChildren();
  for(let n=0;n<=count;n++){
   const k=i===1?n:count-n;
   const picture=document.createElement('picture'),img=document.createElement('img');
   if(n===count)picture.setAttribute('aria-hidden','true');
   if(k>1&&k<count)img.loading='lazy';
   picture.append(img);
   assign(img,photos[((Math.floor(index/3)+k)%count*3+i)%photos.length],k===0?'high':'low');
   strip.append(picture);
  }
 });
 pause.parentElement.hidden=count<2;
 paint();controls();schedule();
}
function step(dir){
 const target=dir>0?Math.round(position)+1:Math.round(position)-1;
 move={start:position,delta:target-position,t:0};
 schedule();
}
document.getElementById('gallery-prev').onclick=()=>step(-1);
document.getElementById('gallery-next').onclick=()=>step(1);
pause.onclick=()=>{paused=!paused;move=null;controls();schedule()};
motion.onchange=()=>{paused=motion.matches;controls();schedule()};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(box);
document.addEventListener('visibilitychange',schedule);
build();
async function refreshPhotos(){if(refreshing)return;refreshing=true;try{const response=await fetch('/gallery.json?refresh='+Date.now(),{cache:'no-store'});if(!response.ok)return;const latest=await response.json();if(!Array.isArray(latest)||!latest.length||latest.some(p=>typeof p.src!=='string'||!p.src.endsWith('.jpg')||typeof p.alt!=='string'))return;if(en)latest.splice(0,latest.length,...latest.map(window.ysEnglishPhoto));if(JSON.stringify(latest)===JSON.stringify(photos))return;photos.splice(0,photos.length,...latest);build()}catch{}finally{refreshing=false}}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshPhotos()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPhotos()});
})();