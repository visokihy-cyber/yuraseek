(function(){
  for(const link of document.querySelectorAll('a.country')){
    const slug=new URL(link.href).pathname.split('/').pop().replace(/\.html$/,'');
    const o=window.YS_CONTENT?.countries?.[slug]?.cover,img=link.querySelector('.photo img');
    if(!img)continue;
    const src=o?.src?'/'+o.src.replace(/^\//,''):img.getAttribute('src');
    if(src&&/-(480|960)\.webp$/.test(src)){
      const small=src.replace('-960.webp','-480.webp'),large=src.replace('-480.webp','-960.webp');
      const attrs={sizes:'(max-width:700px) 30vw, (max-width:1100px) 46vw, 390px',srcset:small+' 480w, '+large+' 960w',src:small};
      for(const [key,value] of Object.entries(attrs))if(img.getAttribute(key)!==value)img.setAttribute(key,value);
    }
    if(!o)continue;
    if(o.src&&o.alt&&document.documentElement.lang!=='en')img.alt=o.alt;
    img.style.objectPosition=(o.focusX??50)+'% '+(o.focusY??50)+'%';
  }
})();
