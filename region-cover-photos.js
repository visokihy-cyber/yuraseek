(function(){
  const sourceList=document.getElementById('ys-cover-sources');
  const sources=new Map(Array.from(sourceList?.children||[],row=>[row.dataset.region,row]));
  function updateSource(link,slug,src,o){
    if(!sourceList||!src)return;
    const photo=src.replace(/^\//,'').replace('-480.webp','-960.webp').replace(/^(destination-(?:new-zealand|costa-rica))\.jpg$/,'$1-960.webp');
    const old=sources.get(slug);sources.delete(slug);
    const name=link.querySelector('h3')?.textContent||'';
    const en=document.documentElement.lang==='en';
    const own=o?.src?(o.creditText||(en?'YuraSeek collection':'Из коллекции YuraSeek')):'';
    const same=old?.dataset.photo===photo&&(!own||old.lastElementChild.textContent===own);
    if(same&&old.firstElementChild.textContent===name)return;
    const title=document.createElement('span'),by=document.createElement('span');
    title.textContent=name;
    if(same){old.firstElementChild.replaceWith(title);return;}
    if(own)by.textContent=own;
    else{
      const meta=window.YS_CONTENT?.carousels?.[slug]?.find(p=>p.src===photo);
      const html=en?meta?.creditHTMLEn:meta?.creditHTML;
      if(html){
        const tpl=document.createElement('template');tpl.innerHTML=html;
        const links=Array.from(tpl.content.querySelectorAll('a')).filter(a=>a.protocol==='https:');
        for(const a of links){
          const ref=document.createElement('a');ref.href=a.href;ref.textContent=a.textContent;ref.target='_blank';ref.rel='noopener';
          if(by.childNodes.length)by.append(' · ');
          by.append(ref);
        }
        if(!by.textContent)by.textContent=tpl.content.textContent;
      }
    }
    if(!by.textContent){old?.remove();return;}
    const row=document.createElement('li');row.dataset.region=slug;row.dataset.photo=photo;row.append(title,by);
    if(old)old.replaceWith(row);else sourceList.append(row);
  }
  for(const link of document.querySelectorAll('a.country')){
    const slug=new URL(link.href).pathname.split('/').pop().replace(/\.html$/,'');
    const o=window.YS_CONTENT?.countries?.[slug]?.cover,img=link.querySelector('.photo img');
    if(!img)continue;
    const src=o?.src?'/'+o.src.replace(/^\//,''):img.getAttribute('src')?.replace(/^\/?(destination-(?:new-zealand|costa-rica))\.jpg$/,'/$1-960.webp');
    if(src&&/-(480|960)\.webp$/.test(src)){
      const small=src.replace('-960.webp','-480.webp'),large=src.replace('-480.webp','-960.webp');
      const picture=img.closest('picture'),same=small===img.getAttribute('src');
      if(picture&&picture.getAttribute('data-small')!==small)picture.querySelectorAll('source').forEach(el=>el.remove());
      if(!same){img.removeAttribute('width');img.removeAttribute('height');}
      const attrs={sizes:'(max-width:700px) 100px, (max-width:1099px) 46vw, 390px',srcset:small+' 480w, '+large+' 960w',src:small};
      for(const [key,value] of Object.entries(attrs))if(img.getAttribute(key)!==value)img.setAttribute(key,value);
    }
    updateSource(link,slug,src,o);
    if(!o)continue;
    if(o.src&&o.alt){
      if(document.documentElement.lang!=='en')img.alt=o.alt;
      else if(o.altEn&&(!o.altSource||o.altSource===o.src))img.alt=o.altEn;
      else if(!/[А-Яа-яЁё]/.test(o.alt))img.alt=o.alt;
      else if(img.closest('picture')?.getAttribute('data-small')!==src.replace('-960.webp','-480.webp'))img.alt=link.querySelector('h3')?.textContent||'';
    }
    img.style.objectPosition=(o.focusX??50)+'% '+(o.focusY??50)+'%';
  }
  for(const row of sources.values())row.remove();
})();
