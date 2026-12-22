// Coordinate overview for use when the road map is unavailable.
const NS='http://www.w3.org/2000/svg';
function element(parent,type,attrs,text){
 const node=document.createElementNS(NS,type);
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
 if(text!=null)node.textContent=text;
 parent.append(node);return node;
}
export function routeOutline(host,outline,stops,start,end,title,select,ui){
 const direct=!start||!end,loop=!direct&&start.id===end.id,route=direct?stops:[start,...stops,end];
 const width=Math.max(280,Math.round(host.clientWidth)),height=Math.max(180,Math.round(host.clientHeight));
 const raw=route.map(p=>[p.lon,p.lat]);
 const [x0,x1,y0,y1]=[Math.min(...raw.map(p=>p[0])),Math.max(...raw.map(p=>p[0])),Math.min(...raw.map(p=>p[1])),Math.max(...raw.map(p=>p[1]))];
 const aspect=Math.cos((y0+y1)*Math.PI/360);
 const scale=Math.min((width-(ui?62:78))/Math.max(.015,(x1-x0)*aspect),(height-(ui?52:74))/Math.max(.015,y1-y0));
 const xy=([x,y])=>[+(width/2+(x-(x0+x1)/2)*aspect*scale).toFixed(1),+(height/2+((y0+y1)/2-y)*scale).toFixed(1)];
 const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('class','ys-outline-route');svg.setAttribute('aria-label',title);svg.setAttribute('role','group');
 for(const poly of outline||[])element(svg,'polygon',{points:poly.map(xy).join(' '),fill:'#d5e2cd',stroke:'#9baea0','stroke-width':1});
 // An out-and-back segment is drawn once so the return dashes do not fill its gaps.
 const edges=new Set();
 const line=raw.slice(1).map((point,i)=>{
  const a=xy(raw[i]).join(','),b=xy(point).join(','),key=a<b?a+'|'+b:b+'|'+a;
  if(a===b||edges.has(key))return '';
  edges.add(key);return 'M'+a+'L'+b;
 }).join(' ');
 if(line)element(svg,'path',{d:line,stroke:'#315568','stroke-width':2.3,'stroke-linecap':'round','stroke-dasharray':'4 6',fill:'none'});
 if(ui){
  const groups=ui.cluster(ui.pins.map((p,i)=>{
   const [x,y]=xy(raw[i]);return {x,y,items:[p]};
  }));
  const marks=groups.map(({x,y,points})=>{
   const many=points.length>1,p=points[0],label=ui.title(points);
   const g=element(svg,'g',{transform:'translate('+x+' '+y+')','aria-label':label,tabindex:'0',role:'button'});
   element(g,'title',{},label);
   if(many)element(g,'rect',{x:-22,y:-13,width:44,height:26,rx:7,fill:'#294b5a',stroke:'#fff','stroke-width':2});
   else element(g,'circle',{r:p.radius-1,fill:p.endpoint?'#a34b33':'#264f60',stroke:'#fff','stroke-width':2});
   element(g,'text',{x:0,y:4.7,'text-anchor':'middle',fill:'white','font-size':many?14:12,'font-weight':700},many?'×'+points.length:p.label);
   const activate=()=>ui.choose(points);
   g.addEventListener('click',activate);
   g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}});
   return {g,points};
  });
  host.replaceChildren(svg);
  return i=>marks.forEach(({g,points})=>g.setAttribute('aria-pressed',String(points.some(p=>!p.endpoint&&p.order===i+1))));
 }
 const used=[],stem=element(svg,'g',{}),pins=[];
 route.forEach((p,i)=>{
  if(i===route.length-1&&loop)return;
  const city=!direct&&(!i||i===route.length-1),index=direct?i:i-1,n=city?(i?'B':'A'):String(index+1);
  const [cx,cy]=xy(raw[i]);let x=cx,y=cy;
  for(let k=1;k<300&&used.some(([a,b])=>Math.hypot(x-a,y-b)<36);k++){
   const r=10*Math.sqrt(k),u=cx+Math.cos(k*2.4)*r,v=cy+Math.sin(k*2.4)*r;
   if(u>=19&&v>=19&&u<width-19&&v<height-19){x=u;y=v}
  }
  used.push([x,y]);
  if(x!==cx||y!==cy)element(stem,'line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#597485','stroke-width':1.2});
  const label=n+' · '+(p.shortName||p.name);
  const g=element(svg,'g',{transform:'translate('+x+' '+y+')','aria-label':label});
  element(g,'title',{},label);
  element(g,'circle',{r:16,fill:city?'#a34b33':'#264f60',stroke:'#fff','stroke-width':2});
  element(g,'text',{x:0,y:4.7,'text-anchor':'middle',fill:'white','font-size':14,'font-weight':700},n);
  if(!city){
   pins.push(g);g.setAttribute('tabindex','0');g.setAttribute('role','button');
   g.addEventListener('click',()=>select(index));
   g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(index)}});
  }
 });
 host.replaceChildren(svg);
 return i=>pins.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)));
}
