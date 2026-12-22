(function(){
  for(const link of document.querySelectorAll('a.country')){
    const slug=new URL(link.href).pathname.split('/').pop().replace(/\.html$/,'');
    const o=window.YS_CONTENT?.countries?.[slug]?.cover,img=link.querySelector('.photo img');
    if(!img)continue;
    const src=o?.src?'/'+o.src.replace(/^\//,''):img.getAttribute('src');
    if(src&&/-(480|960)\.webp$/.test(src)){
      const small=src.replace('-960.webp','-480.webp'),large=src.replace('-480.webp','-960.webp');
      const picture=img.closest('picture'),same=small===img.getAttribute('src');
      if(picture&&picture.getAttribute('data-small')!==small)picture.querySelectorAll('source').forEach(el=>el.remove());
      if(!same){img.removeAttribute('width');img.removeAttribute('height');}
      const attrs={sizes:'(max-width:700px) 100px, (max-width:1099px) 46vw, 390px',srcset:small+' 480w, '+large+' 960w',src:small};
      for(const [key,value] of Object.entries(attrs))if(img.getAttribute(key)!==value)img.setAttribute(key,value);
    }
    if(!o)continue;
    if(o.src&&o.alt){
      if(document.documentElement.lang!=='en')img.alt=o.alt;
      else if(o.altEn&&(!o.altSource||o.altSource===o.src))img.alt=o.altEn;
      else if(img.closest('picture')?.getAttribute('data-small')!==src.replace('-960.webp','-480.webp'))img.alt=link.querySelector('h3')?.textContent||'';
    }
    img.style.objectPosition=(o.focusX??50)+'% '+(o.focusY??50)+'%';
  }
})();
