// Observe the catalogue itself so that filtering and mobile tab changes also work.
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!window.IntersectionObserver||!Element.prototype.animate)return;
 const cards='#destination-cards .country,#cards article.card';
 const targets=cards+',#how-it-works :is(.home-preview-heading,#home-route-map,.home-route-caption,#results-title,.home-result-list,.home-result-shot,.home-map-help,.home-demo-places,.home-demo-exports)';
 const catalogue=document.getElementById('cards');
 const active=new Map(),shown=new WeakSet();
 let observer,reset;
 function reveal(entries){
  let order=0;
  for(const entry of entries){
   const el=entry.target;
   if(!entry.isIntersecting||!entry.boundingClientRect.height||shown.has(el)||!el.isConnected||motion.matches)continue;
   shown.add(el);
   if(entry.boundingClientRect.top<0||el.matches(':focus-within,:target'))continue;
   const card=el.matches(cards);
   const fromRight=el.matches('.home-result-shot,.home-map-help,.home-demo-places,.home-demo-exports');
   const offset=(fromRight?1:-1)*Math.min(190,innerWidth*.19);
   const shift=card?'0 '+Math.min(76,innerHeight*.085)+'px':offset+'px 0';
   const animation=el.animate([
    {opacity:.04,translate:shift,scale:card?'.955':'1'},
    {opacity:1,translate:'0 0',scale:'1'}
   ],{duration:card?920:1100,delay:card?100+Math.min(order++,3)*135:120,
      easing:'cubic-bezier(.22,.62,.27,1)',fill:'backwards'});
   active.set(el,animation);
   const done=()=>{if(active.get(el)===animation)active.delete(el)};
   animation.onfinish=animation.oncancel=done;
  }
 }
 function watch(el){
  if(!observer)return;
  observer.observe(el);reset.observe(el);
 }
 function setup(){
  observer?.disconnect();reset?.disconnect();
  for(const anim of active.values())anim.cancel();
  observer=null;
  if(motion.matches)return;
  observer=new IntersectionObserver(reveal);
  // Rearm after scrolling well above a section, never on a small reverse scroll.
  reset=new IntersectionObserver(entries=>{
   for(const {target,boundingClientRect:r,isIntersecting} of entries){
    if(!isIntersecting&&(!r.height||r.top>innerHeight)){
     shown.delete(target);active.get(target)?.cancel();
    }
   }
  },{rootMargin:'0px 0px 100px 0px'});
  document.querySelectorAll(targets).forEach(watch);
 }
 if(catalogue)new MutationObserver(records=>{
  for(const record of records){
   for(const tree of record.removedNodes){
    if(tree.nodeType!==1)continue;
    for(const card of tree.matches('article.card')?[tree]:tree.querySelectorAll('article.card')){
     observer?.unobserve(card);reset?.unobserve(card);active.get(card)?.cancel();
    }
   }
   for(const tree of record.addedNodes){
    if(tree.nodeType!==1)continue;
    if(tree.matches('article.card'))watch(tree);
    else tree.querySelectorAll('article.card').forEach(watch);
   }
  }
 }).observe(catalogue,{childList:true,subtree:true});
 function finish(event){
  const el=event.target.closest?.(targets);
  if(el){shown.add(el);active.get(el)?.cancel()}
 }
 document.addEventListener('focusin',finish);
 document.addEventListener('pointerdown',finish,true);
 motion.addEventListener('change',setup);
 setup();
})();
