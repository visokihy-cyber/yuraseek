// Reveal each part once. Keep the page readable before JS and on restored scroll positions.
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches || !window.IntersectionObserver || !Element.prototype.animate)return;
 const active=new Map();
 const observer=new IntersectionObserver(entries=>{
  let order=0;
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   observer.unobserve(el);
   if(motion.matches || entry.boundingClientRect.top<0 || el.matches(':focus-within'))continue;
   const card=el.matches('.country');
   const side=el.matches('.home-result-shot,.home-map-help,.home-demo-places,.home-demo-exports')?1:-1;
   const offset=side*Math.min(86,innerWidth*.075);
   const anim=el.animate([
    {opacity:0,translate:card?'0 24px':offset+'px 0'},
    {opacity:1,translate:'0 0'}
   ],{duration:card?580:720,delay:card?Math.min(order++,3)*90:0,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});
   active.set(el,anim);
   anim.onfinish=anim.oncancel=()=>active.delete(el);
  }
 },{threshold:0});
 document.querySelectorAll('#how-it-works :is(.home-preview-heading,#home-route-map,.home-route-caption,#results-title,.home-result-list,.home-result-shot,.home-map-help,.home-demo-places,.home-demo-exports),#destination-cards .country').forEach(el=>{
  if(el.getBoundingClientRect().top>=innerHeight-12)observer.observe(el);
 });
 function finish(event){
  for(const [el,anim] of active)if(el.contains(event.target))anim.cancel();
 }
 document.addEventListener('focusin',finish);
 document.addEventListener('pointerdown',finish,true);
 motion.addEventListener('change',()=>{
  if(motion.matches){
   observer.disconnect();
   for(const anim of active.values())anim.cancel();
  }
 });
})();
